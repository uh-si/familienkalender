import sys, types, asyncio
from datetime import datetime, timezone, timedelta, time
from zoneinfo import ZoneInfo
TZ = ZoneInfo("Europe/Berlin")
def mod(name, **kw):
    m = types.ModuleType(name); m.__dict__.update(kw); sys.modules[name] = m
    parent, _, child = name.rpartition(".")
    if parent: setattr(sys.modules[parent], child, m)
    return m
mod("homeassistant"); mod("homeassistant.helpers"); mod("homeassistant.components")
def _slugify(text, *, separator="_"):
    # wie homeassistant.util.slugify (python-slugify): Umlaute → ae/oe/ue nicht, sondern a/o/u
    import unicodedata, re as _re
    t = unicodedata.normalize("NFKD", str(text)).encode("ascii", "ignore").decode().lower()
    return _re.sub(r"[^a-z0-9]+", separator, t).strip(separator) or "unknown"
mod("homeassistant.util", slugify=_slugify)
class HomeAssistant: pass
def _cb(f):
    # wie in HA: setzt ein Attribut – scheitert z. B. an property-Objekten
    setattr(f, "_hass_callback", True); return f
mod("homeassistant.core", HomeAssistant=HomeAssistant, callback=_cb)
SIG = {}
def send(hass, sig, payload): [f(payload) for f in list(SIG.get(sig, []))]
def connect(hass, sig, f):
    SIG.setdefault(sig, []).append(f); return lambda: SIG[sig].remove(f)
mod("homeassistant.helpers.dispatcher", async_dispatcher_send=send, async_dispatcher_connect=connect)
DISK = {}
class Store:
    def __init__(self, hass, version, key, private=False, *, atomic_writes=False, encoder=None, minor_version=1, read_only=False):
        self.key = key
    async def async_load(self): return DISK.get(self.key)
    async def async_save(self, data): DISK[self.key] = __import__("json").loads(__import__("json").dumps(data))
    def async_delay_save(self, fn, delay=0): DISK[self.key] = __import__("json").loads(__import__("json").dumps(fn()))
mod("homeassistant.helpers.storage", Store=Store)
NOW = [datetime(2026, 11, 16, 10, 0, tzinfo=TZ)]
def start_of_local_day(d): return datetime.combine(d, time(), tzinfo=TZ)
mod("homeassistant.util.dt", get_default_time_zone=lambda: TZ, now=lambda: NOW[0], utcnow=lambda: NOW[0].astimezone(timezone.utc),
    start_of_local_day=start_of_local_day, as_local=lambda d: d.astimezone(TZ))
CMDS = []
def websocket_command(schema):
    def deco(f): f.schema = schema; return f
    return deco
mod("homeassistant.components.websocket_api", websocket_command=websocket_command, async_response=lambda f: f,
    async_register_command=lambda hass, f: CMDS.append(f), ActiveConnection=object, event_message=lambda i, p: {"id": i, "event": p})
import enum
class ConfigEntryState(enum.Enum): LOADED = 1; NOT_LOADED = 2
class ConfigFlow:
    def __init_subclass__(cls, **kw): pass
class OptionsFlow: pass
mod("homeassistant.config_entries", ConfigEntryState=ConfigEntryState, ConfigEntry=object, ConfigFlow=ConfigFlow, OptionsFlow=OptionsFlow, ConfigFlowResult=dict)
mod("homeassistant.helpers.event", async_track_time_change=lambda *a, **k: (lambda: None), async_track_time_interval=lambda *a, **k: (lambda: None), async_call_later=lambda *a, **k: (lambda: None))
mod("homeassistant.helpers.aiohttp_client", async_get_clientsession=lambda h: None)
class _Any:
    def __init__(self, *a, **k): self.a, self.k = a, k
    def __call__(self, *a, **k): return _Any()
    def __getattr__(self, n): return _Any()
sel = mod("homeassistant.helpers.selector")
sel.__getattr__ = lambda n: (dict if n == "SelectOptionDict" else _Any())
mod("homeassistant.helpers.config_validation", config_entry_only_config_schema=lambda d: None)
mod("homeassistant.helpers.typing", ConfigType=dict)
STARTED=[]
def async_at_started(hass, cb): STARTED.append(cb); return lambda: None
mod("homeassistant.helpers.start", async_at_started=async_at_started)
mod("homeassistant.helpers.entity_platform", AddEntitiesCallback=object)
class DeviceEntryType: SERVICE = "service"
mod("homeassistant.helpers.device_registry", DeviceInfo=dict, DeviceEntryType=DeviceEntryType)
class CalendarEntity:
    async def async_added_to_hass(self): pass
    def async_on_remove(self, f): pass
    def async_write_ha_state(self): pass
class CalendarEvent:
    def __init__(self, start, end, summary, description=None, location=None, uid=None, recurrence_id=None):
        self.start, self.end, self.summary, self.uid = start, end, summary, uid
    def __eq__(self, o): return isinstance(o, CalendarEvent) and (self.uid, self.start) == (o.uid, o.start)
mod("homeassistant.components.calendar", CalendarEntity=CalendarEntity, CalendarEvent=CalendarEvent)
mod("homeassistant.components.frontend", add_extra_js_url=lambda h, u: None)
mod("homeassistant.components.http", StaticPathConfig=lambda *a: a, HomeAssistantView=object)
SIGNED = []
def async_sign_path(hass, path, exp, *, refresh_token_id=None, use_content_user=False):
    SIGNED.append((path, exp, refresh_token_id)); return path + "?authSig=SIG"
mod("homeassistant.components.http.auth", async_sign_path=async_sign_path)
class NoURLAvailableError(Exception): pass
EXT_URL = ["https://haus.example"]
INTERNAL_ONLY = [False]  # True: nur interne Adresse (http://homeassistant.local:8123) vorhanden
def get_url(hass, prefer_external=False, allow_internal=True, **k):
    if INTERNAL_ONLY[0]:
        if not allow_internal: raise NoURLAvailableError()
        return "http://homeassistant.local:8123"
    if not EXT_URL[0]: raise NoURLAvailableError()
    return EXT_URL[0]
mod("homeassistant.helpers.network", get_url=get_url, NoURLAvailableError=NoURLAvailableError)
class Platform: CALENDAR = "calendar"
mod("homeassistant.const", Platform=Platform)
class _V:
    def __init__(self, *a, **k): self.a = a
    def __call__(self, *a, **k): return a[0] if a else None
    def __hash__(self): return id(self)
vol = mod("voluptuous", Schema=_V, Required=lambda k, **kw: k, Optional=lambda k, **kw: k, All=_V, Length=_V, Any=_V, In=_V, Range=_V)
class ClientError(Exception): pass
mod("aiohttp", ClientError=ClientError)
class _Resp:
    def __init__(self, *a, status=200, text="", headers=None, body=None, content_type=None, charset=None):
        self.a, self.status, self.headers = a, status, headers or {}
        self.text, self.body, self.content_type, self.charset = text, body, content_type, charset
mod("aiohttp.web", Response=_Resp, FileResponse=_Resp)
# --- Sensor-Plattform und Assist (für 2.3.0)
Platform.SENSOR = "sensor"
class SensorDeviceClass: TIMESTAMP = "timestamp"
class SensorEntity:
    hass = None
    async def async_added_to_hass(self): pass
    def async_on_remove(self, f): pass
    def async_write_ha_state(self): self._writes = getattr(self, "_writes", 0) + 1
mod("homeassistant.components.sensor", SensorEntity=SensorEntity, SensorDeviceClass=SensorDeviceClass)
TRIGGERS = []
class _AgentManager:
    def register_trigger(self, sentences, trigger_callback):
        TRIGGERS.append((sentences, trigger_callback)); return lambda: TRIGGERS.remove((sentences, trigger_callback))
mod("homeassistant.components.conversation")
mod("homeassistant.components.conversation.agent_manager", get_agent_manager=lambda hass: _AgentManager())
# --- Reparaturen (issue_registry) und Version (für 2.5.0)
import types as _types
ISSUES = {}
class _IssueSeverity: WARNING = "warning"; ERROR = "error"
class _IssueReg:
    @property
    def issues(self): return {k: v for k, v in ISSUES.items()}
def _create_issue(hass, domain, issue_id, **kw): ISSUES[(domain, issue_id)] = kw
def _delete_issue(hass, domain, issue_id): ISSUES.pop((domain, issue_id), None)
_ir = mod("homeassistant.helpers.issue_registry", IssueSeverity=_IssueSeverity, async_create_issue=_create_issue,
          async_delete_issue=_delete_issue, async_get=lambda hass: _IssueReg())
sys.modules["homeassistant.helpers"].issue_registry = _ir
sys.modules["homeassistant.const"].__version__ = "2026.11.3"
from datetime import timezone as _tz
sys.modules["homeassistant.util.dt"].as_utc = lambda d: d.astimezone(_tz.utc)
# --- Abo aus Home-Assistant-Kalender und ICS-Datei (3.4.0)
REG_ENTRIES = []  # [types.SimpleNamespace(entity_id=…, config_entry_id=…)]
def _entries_for_config_entry(reg, entry_id): return [e for e in REG_ENTRIES if e.config_entry_id == entry_id]
_er = mod("homeassistant.helpers.entity_registry", async_get=lambda hass: object(),
          async_entries_for_config_entry=_entries_for_config_entry)
sys.modules["homeassistant.helpers"].entity_registry = _er
UPLOADS = {}  # file_id → Pfad einer Datei (wie file_upload: wird nach dem Lesen entfernt)
import contextlib as _cl
@_cl.contextmanager
def process_uploaded_file(hass, file_id):
    if file_id not in UPLOADS: raise ValueError("File does not exist")
    try: yield __import__("pathlib").Path(UPLOADS[file_id])
    finally: UPLOADS.pop(file_id, None)
mod("homeassistant.components.file_upload", process_uploaded_file=process_uploaded_file)
