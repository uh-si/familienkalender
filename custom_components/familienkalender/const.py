"""Konstanten für den Familienkalender."""
from __future__ import annotations

DOMAIN = "familienkalender"
VERSION = "3.1.0"
MAX_USERS = 10

URL_BASE = "/familienkalender_static"
CARD_FILE = "familienkalender-card.js"

STORAGE_KEY_EVENTS = "familienkalender.termine"
STORAGE_VERSION_EVENTS = 1
STORAGE_MINOR_EVENTS = 1
STORAGE_KEY_SCHOOL = "familienkalender.schulferien"

SIGNAL_CHANGED = "familienkalender_changed"

# Optionen
OPT_STATE = "state"
OPT_SHOW_HOLIDAYS = "show_holidays"
OPT_SHOW_SCHOOL = "show_school_holidays"
OPT_ASSUMPTION_BY = "assumption_by"
OPT_USERS = "users"
OPT_PERMISSIONS = "permissions"
OPT_DEFAULT_PERMISSION = "default_permission"
OPT_DEFAULT_REMINDERS = "default_reminders"
OPT_ALLDAY_TIME = "allday_reminder_time"
OPT_KIOSK = "kiosk_users"            # {ha_user_id: True}
OPT_KIOSK_TIMEOUT = "kiosk_timeout"  # Minuten bis zur Rückkehr zu „Heute“
OPT_KIOSK_NIGHT = "kiosk_night"      # nachts abdunkeln
OPT_KIOSK_NIGHT_START = "kiosk_night_start"
OPT_KIOSK_NIGHT_END = "kiosk_night_end"
OPT_KIOSK_SOLID = "kiosk_solid"      # deckende Farben (gegen Grafikfehler mancher Android-Tablets)
OPT_TTS_ENGINE = "tts_engine"         # Sprachausgabe für Lautsprecher-Ansagen
OPT_QUIET_START = "quiet_start"      # Ruhezeit: keine Sprachansagen
OPT_QUIET_END = "quiet_end"
OPT_BACKUP = "ics_backup"            # wöchentliche ICS-Sicherung
OPT_BACKUP_KEEP = "ics_backup_keep"
OPT_DAY_START = "day_start"           # Kernzeit Wochen-/Tagesansicht (Stunde)
OPT_DAY_END = "day_end"
OPT_TT = "timetable"                 # Stundenplan-Funktion anzeigen
OPT_TT_BLOCKS = "timetable_blocks"   # Schulzeit in Wochen-/Tagesansicht zeigen
OPT_TT_REMIND = "timetable_remind_time"  # Uhrzeit der Erinnerung am Vorabend
OPT_SUBS = "subscriptions"           # abonnierte Kalender (ICS-Links)
OPT_FEEDS = "feeds"                  # Abo-Links für Handy-Kalender {person_id|"all": geheimer Schlüssel}
OPT_ASSIST = "assist"                # Fragen über Assist beantworten

HOUSEHOLD_ID = "hh"
HOUSEHOLD_COLOR = "#78909c"
HOUSEHOLD_NAMES = {"de": "Haushalt", "en": "Household", "hu": "Háztartás", "es": "Hogar", "fr": "Foyer", "it": "Casa"}
CELEBRATION_ID = "fe"
CELEBRATION_COLOR = "#fbc02d"
CELEBRATION_NAMES = {"de": "Geburts- & Festtage", "en": "Birthdays & occasions", "hu": "Születésnapok és ünnepek",
                     "es": "Cumpleaños y celebraciones", "fr": "Anniversaires et fêtes", "it": "Compleanni e ricorrenze"}

PERM_READ = "read"
PERM_WRITE = "write"
PERM_FULL = "full"
LANGUAGES = ("de", "hu", "en", "es", "fr", "it")

PERMISSION_LABELS = {
    PERM_READ: "Nur lesen",
    PERM_WRITE: "Schreiben (anlegen & bearbeiten)",
    PERM_FULL: "Schreiben + Löschen",
}

DEFAULT_COLORS = [
    "#1e88e5", "#e53980", "#8e44ad", "#f39c12", "#16a085",
    "#e74c3c", "#3949ab", "#6d4c41", "#00acc1", "#7cb342",
]

REMINDER_CHOICES = {
    0: "Zum Beginn / am Tag",
    5: "5 Minuten vorher",
    15: "15 Minuten vorher",
    30: "30 Minuten vorher",
    60: "1 Stunde vorher",
    120: "2 Stunden vorher",
    1440: "1 Tag vorher",
    2880: "2 Tage vorher",
    10080: "1 Woche vorher",
}


def default_users() -> list[dict]:
    users = [
        {"id": f"u{i + 1}", "name": "", "color": DEFAULT_COLORS[i], "active": False, "notify": [], "lang": "de",
         "speak_media": [], "speak_alexa": []}
        for i in range(MAX_USERS)
    ]
    # Platz für Termine ohne bestimmte Person (z. B. Müll, Handwerker)
    users.append({"id": HOUSEHOLD_ID, "name": "", "color": HOUSEHOLD_COLOR, "active": True, "notify": [], "lang": "de",
                  "speak_media": [], "speak_alexa": [], "household": True})
    # Eigene Kategorie für Geburtstage, Jahrestage und Festtage
    users.append({"id": CELEBRATION_ID, "name": "", "color": CELEBRATION_COLOR, "active": True, "notify": [], "lang": "de",
                  "speak_media": [], "speak_alexa": [], "household": False, "celebration": True})
    return users
