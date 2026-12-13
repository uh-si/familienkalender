"""Einrichtung und Einstellungen des Familienkalenders."""
from __future__ import annotations

import secrets
from datetime import datetime
from typing import Any

import voluptuous as vol

from homeassistant.config_entries import ConfigEntry, ConfigFlow, ConfigFlowResult, OptionsFlow
from homeassistant.core import callback
from homeassistant.helpers import entity_registry as er, selector as sel
from homeassistant.util import dt as dt_util

from .const import (
    CELEBRATION_NAMES,
    HOUSEHOLD_NAMES,
    DEFAULT_COLORS,
    DOMAIN,
    LANGUAGES,
    MAX_USERS,
    OPT_ALLDAY_TIME,
    OPT_ASSIST,
    OPT_SUBS,
    OPT_FEEDS,
    OPT_BACKUP,
    OPT_BACKUP_KEEP,
    OPT_KIOSK,
    OPT_KIOSK_NIGHT,
    OPT_KIOSK_NIGHT_END,
    OPT_KIOSK_NIGHT_START,
    OPT_KIOSK_SOLID,
    OPT_KIOSK_TIMEOUT,
    OPT_ASSUMPTION_BY,
    OPT_DEFAULT_PERMISSION,
    OPT_DEFAULT_REMINDERS,
    OPT_PERMISSIONS,
    OPT_QUIET_END,
    OPT_QUIET_START,
    OPT_TTS_ENGINE,
    OPT_SHOW_HOLIDAYS,
    OPT_SHOW_SCHOOL,
    OPT_STATE,
    OPT_DAY_END,
    OPT_DAY_START,
    OPT_TT,
    OPT_TT_BLOCKS,
    OPT_TT_REMIND,
    OPT_USERS,
    PERM_WRITE,
    PERMISSION_LABELS,
    REMINDER_CHOICES,
)
from .announce import Announcer
from .data import normalize_users
from .subs import (
    HOURS, SubError, async_fetch, async_fetch_entity, expand_feed, normalize_subs, normalize_url, read_file,
    read_upload, remove_upload, resolve_path, write_upload,
)
from .ics import IcsError
from .holidays_de import AT_STATES, CH_CANTONS, COUNTRIES, STATES
from .i18n import CALENDAR_NAME
from .feed import ALL, ALL_NAME, links_text, new_token, normalize_feeds


def _state_selector() -> sel.SelectSelector:
    return sel.SelectSelector(sel.SelectSelectorConfig(
        # Werte klein (Übersetzungsschlüssel erlauben nur a-z/0-9), gespeichert wird groß („BY“)
        # Erst die deutschen und österreichischen Bundesländer, dann die Schweizer Kantone,
        # dann die Länder mit landesweiten Feiertagen
        options=[sel.SelectOptionDict(value=k.lower(), label=v) for k, v in sorted(STATES.items(), key=lambda x: x[1])]
        + [sel.SelectOptionDict(value=k.lower(), label=v[0]) for k, v in sorted(AT_STATES.items(), key=lambda x: x[1][0])]
        + [sel.SelectOptionDict(value=k.lower(), label=v) for k, v in sorted(CH_CANTONS.items(), key=lambda x: x[1])]
        + [sel.SelectOptionDict(value=k.lower(), label=v) for k, v in COUNTRIES.items()],
        translation_key="state", mode=sel.SelectSelectorMode.DROPDOWN,
    ))


def _reminder_selector() -> sel.SelectSelector:
    return sel.SelectSelector(sel.SelectSelectorConfig(
        options=[str(k) for k in REMINDER_CHOICES], translation_key="reminder",
        multiple=True, mode=sel.SelectSelectorMode.LIST,
    ))


def _hex_to_rgb(h: str) -> list[int]:
    h = h.lstrip("#")
    return [int(h[i:i + 2], 16) for i in (0, 2, 4)]


def _rgb_to_hex(rgb: Any) -> str:
    try:
        r, g, b = (max(0, min(255, int(x))) for x in rgb)
        return f"#{r:02x}{g:02x}{b:02x}"
    except (TypeError, ValueError):
        return DEFAULT_COLORS[0]


class FamilienkalenderConfigFlow(ConfigFlow, domain=DOMAIN):
    VERSION = 1
    MINOR_VERSION = 1

    def __init__(self) -> None:
        self._opts: dict[str, Any] = {}

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        return FamilienkalenderOptionsFlow()

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        if user_input is not None:
            self._opts = {
                OPT_STATE: str(user_input[OPT_STATE]).upper(),
                OPT_SHOW_HOLIDAYS: user_input[OPT_SHOW_HOLIDAYS],
                OPT_SHOW_SCHOOL: user_input[OPT_SHOW_SCHOOL],
                OPT_ASSUMPTION_BY: True,
            }
            return await self.async_step_personen()
        return self.async_show_form(step_id="user", data_schema=vol.Schema({
            vol.Required(OPT_STATE, default="by"): _state_selector(),
            vol.Required(OPT_SHOW_HOLIDAYS, default=True): sel.BooleanSelector(),
            vol.Required(OPT_SHOW_SCHOOL, default=True): sel.BooleanSelector(),
        }))

    async def async_step_personen(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        errors: dict[str, str] = {}
        if user_input is not None:
            names = [str(user_input.get(f"name_{i + 1}") or "").strip() for i in range(MAX_USERS)]
            if not any(names):
                errors["base"] = "keine_person"
            else:
                users = normalize_users([
                    {"id": f"u{i + 1}", "name": n, "color": DEFAULT_COLORS[i], "active": bool(n)}
                    for i, n in enumerate(names)
                ] + [{"id": "hh", "active": True}])
                opts = {**self._opts, OPT_USERS: users, OPT_PERMISSIONS: {}, OPT_DEFAULT_PERMISSION: PERM_WRITE,
                        OPT_DEFAULT_REMINDERS: [30], OPT_ALLDAY_TIME: "08:00"}
                return self.async_create_entry(title=CALENDAR_NAME.get((self.hass.config.language or "de")[:2], CALENDAR_NAME["de"]),
                                              data={}, options=opts)
        schema = {vol.Optional(f"name_{i + 1}"): sel.TextSelector() for i in range(MAX_USERS)}
        return self.async_show_form(step_id="personen", data_schema=vol.Schema(schema), errors=errors)


class FamilienkalenderOptionsFlow(OptionsFlow):
    def __init__(self) -> None:
        self._slot: str | None = None
        self._abo: str | None = None
        self._feeds: dict[str, str] | None = None

    @property
    def _o(self) -> dict[str, Any]:
        return dict(self.config_entry.options)

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        return self.async_show_menu(step_id="init",
                                    menu_options=["personen", "berechtigungen", "ansicht", "stundenplan", "abos", "handy_abo", "wandtablet",
                                                  "feiertage", "erinnerungen", "sprachansage", "sicherung"])

    # ----------------------------------------------------- Personen
    async def async_step_personen(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        users = normalize_users(self._o.get(OPT_USERS))
        if user_input is not None:
            slot = user_input["slot"]
            self._slot = "hh" if slot.startswith("hh") else ("fe" if slot.startswith("fe") else slot)
            return await self.async_step_person()
        # Beschriftung: ✓ = aktiv, ✗ = inaktiv, — = frei. Der Haushalt ohne eigenen Namen wird über
        # die Übersetzung beschriftet (Werte „hh_on“/„hh_off“ → „🏠 Háztartás ✓“ usw.).
        options = []
        for i, u in enumerate(users):
            mark = "✓" if u["active"] else "✗"
            if u.get("household"):
                value = "hh_named" if u["name"] else ("hh_on" if u["active"] else "hh_off")
                options.append(sel.SelectOptionDict(value=value, label=f"🏠 {u['name'] or 'Haushalt'} {mark}"))
            elif u.get("celebration"):
                value = "fe_named" if u["name"] else ("fe_on" if u["active"] else "fe_off")
                options.append(sel.SelectOptionDict(value=value, label=f"🎂 {u['name'] or 'Geburts- & Festtage'} {mark}"))
            else:
                options.append(sel.SelectOptionDict(value=u["id"], label=f"{i + 1} · " + (f"{u['name']} {mark}" if u["name"] else "—")))
        return self.async_show_form(step_id="personen", data_schema=vol.Schema({
            vol.Required("slot"): sel.SelectSelector(sel.SelectSelectorConfig(
                options=options, translation_key="slot", mode=sel.SelectSelectorMode.LIST)),
        }))

    async def async_step_person(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        users = normalize_users(self._o.get(OPT_USERS))
        u = next(x for x in users if x["id"] == self._slot)
        errors: dict[str, str] = {}
        if user_input is not None:
            name = str(user_input.get("name") or "").strip()
            active = bool(user_input.get("active"))
            if active and not name and not u.get("household") and not u.get("celebration"):
                errors["name"] = "name_fehlt"
            else:
                u.update({"name": name, "color": _rgb_to_hex(user_input.get("color")), "active": active,
                          "notify": list(user_input.get("notify") or []), "lang": user_input.get("lang", "de"),
                          "notify_changes": bool(user_input.get("notify_changes", True)),
                          "speak_media": list(user_input.get("speak_media") or []),
                          "speak_alexa": list(user_input.get("speak_alexa") or [])})
                return self.async_create_entry(data={**self._o, OPT_USERS: normalize_users(users)})
        notify = sorted(f"notify.{s}" for s in self.hass.services.async_services_for_domain("notify")
                        if s not in ("send_message", "persistent_notification"))
        # Alexa-Ziele: Notify-Entitäten der Integration „Alexa Devices“ (…_announce zuerst)
        # sowie Dienste der Community-Integration „Alexa Media Player“ (notify.alexa_media_…)
        ents = sorted(st.entity_id for st in self.hass.states.async_all("notify"))
        alexa = [e for e in ents if e.endswith("_announce")] + [e for e in ents if not e.endswith("_announce")]
        alexa += [n for n in notify if n.startswith("notify.alexa_media")]
        alexa = list(dict.fromkeys(alexa + list(u.get("speak_alexa", []))))
        return self.async_show_form(step_id="person", data_schema=vol.Schema({
            vol.Optional("name", description={"suggested_value": u["name"]}): sel.TextSelector(),
            vol.Required("color", default=_hex_to_rgb(u["color"])): sel.ColorRGBSelector(),
            vol.Required("active", default=u["active"] or not u["name"]): sel.BooleanSelector(),
            vol.Optional("notify", default=[n for n in u["notify"] if n in notify] or []): sel.SelectSelector(
                sel.SelectSelectorConfig(options=notify, multiple=True, custom_value=True,
                                         mode=sel.SelectSelectorMode.DROPDOWN)),
            vol.Required("notify_changes", default=u.get("notify_changes", True)): sel.BooleanSelector(),
            vol.Required("lang", default=u.get("lang", "de")): sel.SelectSelector(sel.SelectSelectorConfig(
                options=list(LANGUAGES), translation_key="language", mode=sel.SelectSelectorMode.DROPDOWN)),
            vol.Optional("speak_media", default=u.get("speak_media", [])): sel.EntitySelector(
                sel.EntitySelectorConfig(domain="media_player", multiple=True)),
            vol.Optional("speak_alexa", default=[a for a in u.get("speak_alexa", []) if a in alexa] or []): sel.SelectSelector(
                sel.SelectSelectorConfig(options=alexa, multiple=True, custom_value=True, mode=sel.SelectSelectorMode.DROPDOWN)),
        }), errors=errors, description_placeholders={"slot": "🏠" if u.get("household") else ("🎂" if u.get("celebration") else self._slot[1:])})

    # ----------------------------------------------------- Wandtablet-Modus
    async def async_step_wandtablet(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        accounts = [u for u in await self.hass.auth.async_get_users() if not u.system_generated and u.is_active]
        keys: dict[str, str] = {}
        for acc in sorted(accounts, key=lambda a: (a.name or "").lower()):
            label = acc.name or acc.id[:8]
            while label in keys or label in ("kiosk_timeout", "kiosk_night", "kiosk_night_start", "kiosk_night_end"):
                label += " "
            keys[label] = acc.id
        o = self._o
        current = o.get(OPT_KIOSK) or {}
        if user_input is not None:
            return self.async_create_entry(data={
                **o,
                OPT_KIOSK: {uid: True for label, uid in keys.items() if user_input.get(label)},
                OPT_KIOSK_TIMEOUT: int(user_input.get(OPT_KIOSK_TIMEOUT, 5)),
                OPT_KIOSK_NIGHT: bool(user_input.get(OPT_KIOSK_NIGHT)),
                OPT_KIOSK_NIGHT_START: str(user_input.get(OPT_KIOSK_NIGHT_START) or "22:00")[:5],
                OPT_KIOSK_NIGHT_END: str(user_input.get(OPT_KIOSK_NIGHT_END) or "06:00")[:5],
                OPT_KIOSK_SOLID: bool(user_input.get(OPT_KIOSK_SOLID)),
            })
        schema: dict = {}
        for label, uid in keys.items():
            schema[vol.Required(label, default=bool(current.get(uid)))] = sel.BooleanSelector()
        schema[vol.Required(OPT_KIOSK_TIMEOUT, default=int(o.get(OPT_KIOSK_TIMEOUT, 5)))] = sel.NumberSelector(
            sel.NumberSelectorConfig(min=1, max=60, step=1, mode=sel.NumberSelectorMode.BOX, unit_of_measurement="min"))
        schema[vol.Required(OPT_KIOSK_NIGHT, default=bool(o.get(OPT_KIOSK_NIGHT, True)))] = sel.BooleanSelector()
        schema[vol.Required(OPT_KIOSK_NIGHT_START, default=(o.get(OPT_KIOSK_NIGHT_START, "22:00") + ":00")[:8])] = sel.TimeSelector()
        schema[vol.Required(OPT_KIOSK_NIGHT_END, default=(o.get(OPT_KIOSK_NIGHT_END, "06:00") + ":00")[:8])] = sel.TimeSelector()
        schema[vol.Required(OPT_KIOSK_SOLID, default=bool(o.get(OPT_KIOSK_SOLID, False)))] = sel.BooleanSelector()
        return self.async_show_form(step_id="wandtablet", data_schema=vol.Schema(schema))

    # ----------------------------------------------------- Sprachansage
    async def async_step_sprachansage(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        o = self._o
        if user_input is not None:
            new = {**o, OPT_TTS_ENGINE: user_input.get(OPT_TTS_ENGINE) or None, OPT_ASSIST: bool(user_input.get(OPT_ASSIST, True)),
                   OPT_QUIET_START: str(user_input.get(OPT_QUIET_START) or "21:00")[:5],
                   OPT_QUIET_END: str(user_input.get(OPT_QUIET_END) or "07:00")[:5]}
            if user_input.get("test"):
                # Testansage an alle eingerichteten Lautsprecher/Echos (ohne Ruhezeit)
                users = [u for u in normalize_users(o.get(OPT_USERS)) if u["active"]]
                texts = {"de": "Das ist eine Testansage vom Familienkalender.",
                         "en": "This is a test announcement from the family calendar.",
                         "hu": "Ez a családi naptár próbabejelentése.",
                         "es": "Este es un anuncio de prueba del calendario familiar.",
                         "fr": "Ceci est une annonce de test du calendrier familial.",
                         "it": "Questo è un annuncio di prova del calendario di famiglia."}
                self.hass.async_create_task(Announcer(self.hass, new).async_announce(users, texts, respect_quiet=False))
            return self.async_create_entry(data=new)
        schema: dict = {}
        schema[vol.Optional(OPT_TTS_ENGINE, description={"suggested_value": o.get(OPT_TTS_ENGINE)})] = sel.EntitySelector(
            sel.EntitySelectorConfig(domain="tts"))
        schema[vol.Required(OPT_QUIET_START, default=(o.get(OPT_QUIET_START, "21:00") + ":00")[:8])] = sel.TimeSelector()
        schema[vol.Required(OPT_QUIET_END, default=(o.get(OPT_QUIET_END, "07:00") + ":00")[:8])] = sel.TimeSelector()
        schema[vol.Optional("test", default=False)] = sel.BooleanSelector()
        schema[vol.Required(OPT_ASSIST, default=bool(o.get(OPT_ASSIST, True)))] = sel.BooleanSelector()
        return self.async_show_form(step_id="sprachansage", data_schema=vol.Schema(schema))

    # ----------------------------------------------------- Kalender abonnieren
    def _user_options(self) -> list:
        lang = (self.hass.config.language or "de")[:2]
        users = normalize_users(self._o.get(OPT_USERS))
        names = {u["id"]: u["name"] for u in users}
        special = {"hh": {k: f"🏠 {v}" for k, v in HOUSEHOLD_NAMES.items()},
                   "fe": {k: f"🎂 {v}" for k, v in CELEBRATION_NAMES.items()}}
        return [sel.SelectOptionDict(value=u["id"], label=names[u["id"]] or special.get(u["id"], {}).get(lang, special.get(u["id"], {}).get("de", u["id"])))
                for u in users if u["active"]]

    def _status_text(self) -> str:
        lang = (self.hass.config.language or "de")[:2]
        rt = getattr(self.config_entry, "runtime_data", None)
        subs = getattr(rt, "subs", None)
        if not subs or not subs.subs:
            return {"de": "Noch kein Kalender abonniert.", "en": "No calendar subscribed yet.", "hu": "Még nincs előfizetett naptár.",
                    "es": "Todavía no hay ningún calendario suscrito.", "fr": "Aucun calendrier abonné pour l'instant.",
                    "it": "Ancora nessun calendario in abbonamento."}.get(lang, "—")
        lines = []
        for st in subs.status():
            try:
                when = f"{dt_util.as_local(datetime.fromisoformat(st['fetched'])):%d.%m. %H:%M}"
            except (TypeError, ValueError):
                when = "—"
            n = st["count"]
            count = {"de": f"{n} Termin" if n == 1 else f"{n} Termine", "en": f"{n} event" if n == 1 else f"{n} events",
                     "hu": f"{n} esemény", "es": f"{n} evento" if n == 1 else f"{n} eventos",
                     "fr": f"{n} événement" if n < 2 else f"{n} événements",
                     "it": f"{n} evento" if n == 1 else f"{n} eventi"}.get(lang, str(n))
            if not st["active"]:
                state = {"de": "aus", "en": "off", "hu": "ki", "es": "desactivado", "fr": "désactivé", "it": "disattivato"}.get(lang, "off")
            elif st["ok"] is False:
                state = {"de": "Abruf fehlgeschlagen – ", "en": "download failed – ", "hu": "letöltési hiba – ",
                         "es": "error de descarga – ", "fr": "échec du téléchargement – ", "it": "download non riuscito – "}.get(lang, "") + count
            else:
                state = count
            icon = {"entity": "📅", "file": "📄"}.get(st.get("kind"), "🔗")
            lines.append(f"• {icon} {st['name']}: {state} ({when})")
        return "\n".join(lines)

    async def async_step_abos(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        subs = normalize_subs(self._o.get(OPT_SUBS), {u["id"] for u in normalize_users(self._o.get(OPT_USERS))})
        if user_input is not None:
            choice = user_input["abo"]
            cur = next((s for s in subs if s["id"] == choice), None)
            self._abo = cur["id"] if cur else None
            if not cur:
                return await self.async_step_abo_neu()
            return await {"entity": self.async_step_abo_kalender, "file": self.async_step_abo_datei}.get(cur["kind"], self.async_step_abo)()
        icon = {"url": "🔗", "entity": "📅", "file": "📄"}
        options = [sel.SelectOptionDict(value=s["id"], label=f"{icon[s['kind']]} {s['name']} {'✓' if s['active'] else '✗'}") for s in subs]
        if len(subs) < 10:
            options.append(sel.SelectOptionDict(value="new", label="+"))
        return self.async_show_form(step_id="abos", data_schema=vol.Schema({
            vol.Required("abo"): sel.SelectSelector(sel.SelectSelectorConfig(
                options=options, translation_key="abo", mode=sel.SelectSelectorMode.LIST)),
        }), description_placeholders={"status": self._status_text()})

    async def async_step_abo(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        user_ids = {u["id"] for u in normalize_users(self._o.get(OPT_USERS))}
        subs = normalize_subs(self._o.get(OPT_SUBS), user_ids)
        cur = next((s for s in subs if s["id"] == self._abo and s["kind"] == "url"), None)
        errors: dict[str, str] = {}
        if user_input is not None:
            if cur and user_input.get("delete"):
                return self.async_create_entry(data={**self._o, OPT_SUBS: [s for s in subs if s["id"] != cur["id"]]})
            sub = {"id": cur["id"] if cur else secrets.token_hex(4), "name": str(user_input.get("name") or "").strip()[:60],
                   "kind": "url", "url": str(user_input.get("url") or "").strip(), "user": user_input.get("user"),
                   "hours": int(user_input.get("hours") or 6), "active": bool(user_input.get("active", True)),
                   "reminders": [int(x) for x in user_input.get("reminders") or []]}
            try:
                sub["url"] = normalize_url(sub["url"])
                if sub["active"] and (not cur or cur["url"] != sub["url"]):
                    # Probe-Abruf: Adresse erreichbar und wirklich ein Kalender?
                    text = await async_fetch(self.hass, sub["url"])
                    await self.hass.async_add_executor_job(expand_feed, text, dt_util.get_default_time_zone(),
                                                           {**sub, "user": sub["user"] or "hh"}, dt_util.now().date())
            except SubError as err:
                errors["url"] = err.code
            except (IcsError, ValueError):
                errors["url"] = "abo_ics"
            if not sub["name"]:
                errors["name"] = "abo_name"
            if not errors:
                new = [s for s in subs if s["id"] != sub["id"]] + [sub]
                return self.async_create_entry(data={**self._o, OPT_SUBS: normalize_subs(new, user_ids)})
        d = cur or {"name": "", "url": "", "user": "hh", "hours": 6, "active": True, "reminders": []}
        if user_input:
            d = {**d, **{k: v for k, v in user_input.items() if k in d}}
        schema: dict = {
            vol.Required("name", default=d["name"]): sel.TextSelector(),
            vol.Required("url", default=d["url"]): sel.TextSelector(sel.TextSelectorConfig(type=sel.TextSelectorType.URL)),
            vol.Required("user", default=d["user"]): sel.SelectSelector(sel.SelectSelectorConfig(
                options=self._user_options(), mode=sel.SelectSelectorMode.DROPDOWN)),
            vol.Required("hours", default=str(d["hours"])): sel.SelectSelector(sel.SelectSelectorConfig(
                options=[str(h) for h in HOURS], translation_key="abo_hours", mode=sel.SelectSelectorMode.DROPDOWN)),
            vol.Optional("reminders", default=[str(x) for x in d["reminders"]]): _reminder_selector(),
            vol.Required("active", default=bool(d["active"])): sel.BooleanSelector(),
        }
        if cur:
            schema[vol.Optional("delete", default=False)] = sel.BooleanSelector()
        return self.async_show_form(step_id="abo", data_schema=vol.Schema(schema), errors=errors)

    async def async_step_abo_neu(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Art des neuen Abos wählen: Link, Home-Assistant-Kalender oder ICS-Datei."""
        self._abo = None
        return self.async_show_menu(step_id="abo_neu", menu_options=["abo", "abo_kalender", "abo_datei"])

    def _sub_common(self, d: dict, hours: bool) -> dict:
        schema: dict = {
            vol.Required("user", default=d["user"]): sel.SelectSelector(sel.SelectSelectorConfig(
                options=self._user_options(), mode=sel.SelectSelectorMode.DROPDOWN)),
        }
        if hours:
            schema[vol.Required("hours", default=str(d["hours"]))] = sel.SelectSelector(sel.SelectSelectorConfig(
                options=[str(h) for h in HOURS], translation_key="abo_hours", mode=sel.SelectSelectorMode.DROPDOWN))
        schema[vol.Optional("reminders", default=[str(x) for x in d["reminders"]])] = _reminder_selector()
        schema[vol.Required("active", default=bool(d["active"]))] = sel.BooleanSelector()
        return schema

    def _own_calendars(self) -> list[str]:
        try:
            reg = er.async_get(self.hass)
            return sorted(e.entity_id for e in er.async_entries_for_config_entry(reg, self.config_entry.entry_id)
                          if e.entity_id.startswith("calendar."))
        except (AttributeError, KeyError):
            return []

    async def async_step_abo_kalender(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Abo aus einem anderen Kalender in Home Assistant (calendar.*)."""
        user_ids = {u["id"] for u in normalize_users(self._o.get(OPT_USERS))}
        subs = normalize_subs(self._o.get(OPT_SUBS), user_ids)
        cur = next((s for s in subs if s["id"] == self._abo and s["kind"] == "entity"), None)
        own = self._own_calendars()
        errors: dict[str, str] = {}
        if user_input is not None:
            if cur and user_input.get("delete"):
                return self.async_create_entry(data={**self._o, OPT_SUBS: [s for s in subs if s["id"] != cur["id"]]})
            ent = str(user_input.get("entity") or "").strip()
            st = self.hass.states.get(ent) if ent.startswith("calendar.") else None
            name = str(user_input.get("name") or "").strip()[:60]
            if not name and st is not None:
                name = str(st.attributes.get("friendly_name") or ent)[:60]
            sub = {"id": cur["id"] if cur else secrets.token_hex(4), "name": name, "kind": "entity", "entity": ent,
                   "user": user_input.get("user"), "hours": int(user_input.get("hours") or 1),
                   "active": bool(user_input.get("active", True)),
                   "reminders": [int(x) for x in user_input.get("reminders") or []]}
            if st is None:
                errors["entity"] = "abo_entity_missing"
            elif ent in own:
                errors["entity"] = "abo_own"
            elif sub["active"] and (not cur or cur["entity"] != ent):
                try:  # Probe: liefert der Kalender Termine?
                    await async_fetch_entity(self.hass, ent, dt_util.get_default_time_zone(),
                                             {**sub, "user": sub["user"] or "hh"}, dt_util.now().date())
                except SubError as err:
                    errors["entity"] = err.code
            if not errors:
                new = [s for s in subs if s["id"] != sub["id"]] + [sub]
                return self.async_create_entry(data={**self._o, OPT_SUBS: normalize_subs(new, user_ids)})
        d = cur or {"name": "", "entity": None, "user": "hh", "hours": 1, "active": True, "reminders": []}
        if user_input:
            d = {**d, **{k: v for k, v in user_input.items() if k in d}}
        schema: dict = {
            vol.Required("entity", **({"default": d["entity"]} if d.get("entity") else {})): sel.EntitySelector(
                sel.EntitySelectorConfig(domain="calendar", exclude_entities=own)),
            vol.Optional("name", default=d["name"] or ""): sel.TextSelector(),
            **self._sub_common(d, hours=True),
        }
        if cur:
            schema[vol.Optional("delete", default=False)] = sel.BooleanSelector()
        return self.async_show_form(step_id="abo_kalender", data_schema=vol.Schema(schema), errors=errors)

    async def async_step_abo_datei(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Abo aus einer ICS-Datei: hochladen oder Pfad unter /config, /share oder /media."""
        user_ids = {u["id"] for u in normalize_users(self._o.get(OPT_USERS))}
        subs = normalize_subs(self._o.get(OPT_SUBS), user_ids)
        cur = next((s for s in subs if s["id"] == self._abo and s["kind"] == "file"), None)
        errors: dict[str, str] = {}
        if user_input is not None:
            if cur and user_input.get("delete"):
                await self.hass.async_add_executor_job(remove_upload, self.hass, cur["path"])
                return self.async_create_entry(data={**self._o, OPT_SUBS: [s for s in subs if s["id"] != cur["id"]]})
            sid = cur["id"] if cur else secrets.token_hex(4)
            upload = user_input.get("upload")
            path = str(user_input.get("path") or "").strip()
            name = str(user_input.get("name") or "").strip()[:60]
            sub = {"id": sid, "name": name, "kind": "file", "path": path, "user": user_input.get("user"),
                   "hours": 6, "active": bool(user_input.get("active", True)),
                   "reminders": [int(x) for x in user_input.get("reminders") or []]}
            field = "upload" if upload else "path"
            data: bytes | None = None
            try:
                if upload:
                    data, stem = await self.hass.async_add_executor_job(read_upload, self.hass, upload)
                    text = data.decode("utf-8-sig", errors="replace")
                    sub["name"] = sub["name"] or stem[:60]
                else:
                    if not path:
                        raise SubError("Keine Datei angegeben.", "abo_file_missing")
                    real = await self.hass.async_add_executor_job(resolve_path, self.hass, path)
                    sub["path"] = str(real)
                    sub["name"] = sub["name"] or real.stem[:60]
                    text = None
                    if sub["active"]:
                        text, _stamp = await self.hass.async_add_executor_job(read_file, self.hass, sub["path"])
                if text is not None:
                    await self.hass.async_add_executor_job(expand_feed, text, dt_util.get_default_time_zone(),
                                                           {**sub, "user": sub["user"] or "hh"}, dt_util.now().date())
                if data is not None:
                    sub["path"] = await self.hass.async_add_executor_job(write_upload, self.hass, sid, data)
            except SubError as err:
                errors[field] = "abo_file_ics" if err.code == "abo_ics" else err.code
            except (IcsError, ValueError):
                errors[field] = "abo_file_ics"
            if not errors:
                if cur and cur["path"] != sub["path"]:
                    await self.hass.async_add_executor_job(remove_upload, self.hass, cur["path"])
                new = [s for s in subs if s["id"] != sub["id"]] + [sub]
                return self.async_create_entry(data={**self._o, OPT_SUBS: normalize_subs(new, user_ids)})
        d = cur or {"name": "", "path": "", "user": "hh", "hours": 6, "active": True, "reminders": []}
        if user_input:
            d = {**d, **{k: v for k, v in user_input.items() if k in d}}
        schema: dict = {
            vol.Optional("upload"): sel.FileSelector(sel.FileSelectorConfig(accept=".ics,text/calendar")),
            vol.Optional("path", default=d["path"] or ""): sel.TextSelector(),
            vol.Optional("name", default=d["name"] or ""): sel.TextSelector(),
            **self._sub_common(d, hours=False),
        }
        if cur:
            schema[vol.Optional("delete", default=False)] = sel.BooleanSelector()
        return self.async_show_form(step_id="abo_datei", data_schema=vol.Schema(schema), errors=errors,
                                    description_placeholders={"folder": self.hass.config.path("familienkalender_abos")})

    # ----------------------------------------------------- Abo-Link für Handy-Kalender
    def _feed_people(self) -> list[dict[str, Any]]:
        return [u for u in normalize_users(self._o.get(OPT_USERS))
                if u["active"] and u["name"] and not u.get("household") and not u.get("celebration")]

    def _feed_links(self, feeds: dict[str, str]) -> str:
        lang = (self.hass.config.language or "de")[:2]
        if not feeds:
            return {"de": "Zurzeit ist kein Abo-Link eingeschaltet.", "en": "No subscription link is switched on at the moment.",
                    "hu": "Jelenleg nincs bekapcsolt feliratkozási link.", "es": "Ahora mismo no hay ningún enlace de suscripción activado.",
                    "fr": "Aucun lien d'abonnement n'est activé pour le moment.",
                    "it": "Al momento non è attivo alcun link di abbonamento."}.get(lang, "—")
        text, external = links_text(self.hass, feeds, normalize_users(self._o.get(OPT_USERS)), lang)
        if not external:
            text += "\n\n" + {
                "de": "⚠️ In Home Assistant ist keine Adresse für den Zugriff von außen eingerichtet (z. B. Home Assistant Cloud). "
                      "Der Link funktioniert deshalb nur im Heimnetz.",
                "en": "⚠️ Home Assistant has no address for access from outside (e.g. Home Assistant Cloud). "
                      "The link therefore only works on your home network.",
                "hu": "⚠️ A Home Assistantban nincs beállítva külső elérési cím (pl. Home Assistant Cloud). "
                      "A link ezért csak az otthoni hálózaton működik.",
                "es": "⚠️ Home Assistant no tiene configurada una dirección para el acceso desde fuera (p. ej., Home Assistant Cloud). "
                      "Por eso el enlace solo funciona en la red de casa.",
                "fr": "⚠️ Home Assistant n'a pas d'adresse pour l'accès depuis l'extérieur (p.\u00a0ex. Home Assistant Cloud). "
                      "Le lien ne fonctionne donc que sur le réseau de la maison.",
                "it": "⚠️ In Home Assistant non è configurato un indirizzo per l'accesso dall'esterno (ad es. Home Assistant Cloud). "
                      "Per questo il link funziona solo nella rete di casa.",
            }.get(lang, "")
        return text

    async def async_step_handy_abo(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        lang = (self.hass.config.language or "de")[:2]
        people = self._feed_people()
        allowed = {u["id"] for u in people} | {ALL}
        current = {k: v for k, v in normalize_feeds(self._o.get(OPT_FEEDS), allowed).items()}
        if user_input is not None:
            chosen = [k for k in user_input.get("feeds") or [] if k in allowed]
            renew = set(user_input.get("renew") or [])
            self._feeds = {k: (current[k] if k in current and k not in renew else new_token()) for k in chosen}
            return await self.async_step_handy_abo_links()
        options = [sel.SelectOptionDict(value=u["id"], label=u["name"]) for u in people]
        options.append(sel.SelectOptionDict(value=ALL, label=ALL_NAME.get(lang, ALL_NAME["en"])))
        return self.async_show_form(step_id="handy_abo", data_schema=vol.Schema({
            vol.Optional("feeds", default=list(current)): sel.SelectSelector(sel.SelectSelectorConfig(
                options=options, multiple=True, mode=sel.SelectSelectorMode.LIST)),
            vol.Optional("renew", default=[]): sel.SelectSelector(sel.SelectSelectorConfig(
                options=options, multiple=True, mode=sel.SelectSelectorMode.LIST)),
        }), description_placeholders={"links": self._feed_links(current)})

    async def async_step_handy_abo_links(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        feeds = self._feeds or {}
        if user_input is not None:
            return self.async_create_entry(data={**self._o, OPT_FEEDS: feeds})
        return self.async_show_form(step_id="handy_abo_links", data_schema=vol.Schema({}),
                                    description_placeholders={"links": self._feed_links(feeds)})

    # ----------------------------------------------------- ICS-Sicherung
    async def async_step_sicherung(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        o = self._o
        if user_input is not None:
            return self.async_create_entry(data={**o, OPT_BACKUP: bool(user_input.get(OPT_BACKUP)),
                                                 OPT_BACKUP_KEEP: int(user_input.get(OPT_BACKUP_KEEP, 8))})
        return self.async_show_form(step_id="sicherung", data_schema=vol.Schema({
            vol.Required(OPT_BACKUP, default=bool(o.get(OPT_BACKUP, True))): sel.BooleanSelector(),
            vol.Required(OPT_BACKUP_KEEP, default=int(o.get(OPT_BACKUP_KEEP, 8))): sel.NumberSelector(
                sel.NumberSelectorConfig(min=1, max=52, step=1, mode=sel.NumberSelectorMode.BOX)),
        }))

    # ----------------------------------------------------- Berechtigungen
    async def async_step_berechtigungen(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        accounts = [u for u in await self.hass.auth.async_get_users()
                    if not u.system_generated and u.is_active and not u.is_admin]
        # Feldnamen = Anzeigename (eindeutig gemacht)
        keys: dict[str, str] = {}
        for acc in sorted(accounts, key=lambda a: (a.name or "").lower()):
            label = acc.name or acc.id[:8]
            while label in keys:
                label += " "
            keys[label] = acc.id
        perms = dict(self._o.get(OPT_PERMISSIONS) or {})
        default = self._o.get(OPT_DEFAULT_PERMISSION, PERM_WRITE)
        if user_input is not None:
            new = {uid: user_input[label] for label, uid in keys.items() if label in user_input}
            return self.async_create_entry(data={**self._o, OPT_PERMISSIONS: new,
                                                 OPT_DEFAULT_PERMISSION: user_input[OPT_DEFAULT_PERMISSION]})
        level = sel.SelectSelector(sel.SelectSelectorConfig(
            options=list(PERMISSION_LABELS), translation_key="permission",
            mode=sel.SelectSelectorMode.DROPDOWN))
        schema: dict = {vol.Required(OPT_DEFAULT_PERMISSION, default=default): level}
        for label, uid in keys.items():
            schema[vol.Required(label, default=perms.get(uid, default))] = level
        return self.async_show_form(step_id="berechtigungen", data_schema=vol.Schema(schema),
                                    description_placeholders={"count": str(len(keys))})

    # ----------------------------------------------------- Feiertage
    async def async_step_feiertage(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        o = self._o
        if user_input is not None:
            return self.async_create_entry(data={**o, **user_input, OPT_STATE: str(user_input[OPT_STATE]).upper()})
        return self.async_show_form(step_id="feiertage", data_schema=vol.Schema({
            vol.Required(OPT_STATE, default=str(o.get(OPT_STATE, "BY")).lower()): _state_selector(),
            vol.Required(OPT_SHOW_HOLIDAYS, default=o.get(OPT_SHOW_HOLIDAYS, True)): sel.BooleanSelector(),
            vol.Required(OPT_SHOW_SCHOOL, default=o.get(OPT_SHOW_SCHOOL, True)): sel.BooleanSelector(),
            vol.Required(OPT_ASSUMPTION_BY, default=o.get(OPT_ASSUMPTION_BY, True)): sel.BooleanSelector(),
        }))

    # ----------------------------------------------------- Erinnerungen
    async def async_step_erinnerungen(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        o = self._o
        if user_input is not None:
            return self.async_create_entry(data={
                **o,
                OPT_DEFAULT_REMINDERS: sorted(int(x) for x in user_input.get(OPT_DEFAULT_REMINDERS) or []),
                OPT_ALLDAY_TIME: str(user_input.get(OPT_ALLDAY_TIME) or "08:00")[:5],
            })
        return self.async_show_form(step_id="erinnerungen", data_schema=vol.Schema({
            vol.Optional(OPT_DEFAULT_REMINDERS, default=[str(x) for x in o.get(OPT_DEFAULT_REMINDERS, [30])]):
                _reminder_selector(),
            vol.Required(OPT_ALLDAY_TIME, default=(o.get(OPT_ALLDAY_TIME, "08:00") + ":00")[:8]): sel.TimeSelector(),
        }))

    # ----------------------------------------------------- Stundenplan
    async def async_step_stundenplan(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        o = self._o
        if user_input is not None:
            return self.async_create_entry(data={
                **o,
                OPT_TT: bool(user_input.get(OPT_TT)),
                OPT_TT_BLOCKS: bool(user_input.get(OPT_TT_BLOCKS)),
                OPT_TT_REMIND: str(user_input.get(OPT_TT_REMIND) or "19:00")[:5],
            })
        return self.async_show_form(step_id="stundenplan", data_schema=vol.Schema({
            vol.Required(OPT_TT, default=bool(o.get(OPT_TT, True))): sel.BooleanSelector(),
            vol.Required(OPT_TT_BLOCKS, default=bool(o.get(OPT_TT_BLOCKS, True))): sel.BooleanSelector(),
            vol.Required(OPT_TT_REMIND, default=(o.get(OPT_TT_REMIND, "19:00") + ":00")[:8]): sel.TimeSelector(),
        }))

    # ----------------------------------------------------- Ansicht (Kernzeit)
    async def async_step_ansicht(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        o = self._o
        errors: dict[str, str] = {}
        if user_input is not None:
            a, b = int(user_input.get(OPT_DAY_START, 6)), int(user_input.get(OPT_DAY_END, 20))
            if not 0 <= a < b <= 24:
                errors["base"] = "day_range"
            else:
                return self.async_create_entry(data={**o, OPT_DAY_START: a, OPT_DAY_END: b})
        num = lambda lo, hi: sel.NumberSelector(sel.NumberSelectorConfig(min=lo, max=hi, step=1, mode=sel.NumberSelectorMode.BOX))
        return self.async_show_form(step_id="ansicht", errors=errors, data_schema=vol.Schema({
            vol.Required(OPT_DAY_START, default=int(o.get(OPT_DAY_START, 6))): num(0, 23),
            vol.Required(OPT_DAY_END, default=int(o.get(OPT_DAY_END, 20))): num(1, 24),
        }))
