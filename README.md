# Familienplaner – Kalender & Stundenplan

[![Downloads](https://img.shields.io/github/downloads/uh-si/familienkalender/total?label=Downloads&color=0288d1)](https://github.com/uh-si/familienkalender/releases) [![Version](https://img.shields.io/github/v/release/uh-si/familienkalender?label=Version&color=43a047)](https://github.com/uh-si/familienkalender/releases/latest)

[![Buy me a coffee](https://img.shields.io/badge/Buy%20me%20a%20coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/uhsi)

**Ein gemeinsamer Familienkalender mit Stundenplan für Home Assistant – fürs Wandtablet, Smartphone und den PC. Deine Termine bleiben in Home Assistant – kein Cloud-Konto nötig.**

**[➜ In deinem Home Assistant Marketplace öffnen](https://my.home-assistant.io/redirect/marketplace_repository/?owner=uh-si&repository=familienkalender&category=integration)**

![Familienplaner – Kalender & Stundenplan auf Tablet und Handy](https://raw.githubusercontent.com/uh-si/familienkalender/main/images/overview.png)

*[English](#english) · [Español](#español) · [Français](#français) · [Italiano](#italiano) · [Magyar](#magyar)*

## Funktionen

![Neu in 3.1: Österreich und Schweiz, Push bei Änderungen, Kalender aufs Handy](https://raw.githubusercontent.com/uh-si/familienkalender/main/images/whats-new.png)

- Bis zu **10 Personen** mit eigener Farbe, dazu **Haushalt** für Termine ohne bestimmte Person und die Kategorie **🎂 Geburts- & Festtage** (automatisch ganztägig und jährlich, mit Alter).
- Neuer Termin in Sekunden: **+** → **Für wen?** → fertig – oder in einer Zeile: *„Zahnarzt Max Di 15 Uhr“*, *„Volleyball Lena jeden Di und Do 17–18:30 Uhr @ Sporthalle“*. Gemeinsame Termine erscheinen mehrfarbig.
- **Monat, Woche, Tag und Übersicht** (bis zu einem Jahr) sowie eine **Suche** – alle Treffer lassen sich auf einmal löschen (mit Sicherheitsabfrage und Rückgängig). Woche und Tag zeigen eine einstellbare **Kernzeit** (Standard 6–20 Uhr) ohne Scrollen; frühere oder spätere Termine erweitern sie automatisch.
- **Warnung bei Überschneidungen:** beim Speichern ein Hinweis, wenn eine der Personen zur selben Zeit schon einen Termin hat (auch bei Serien und Abo-Terminen).
- **Mehrere Tage markieren** und daraus einen mehrtägigen Termin anlegen.
- Wiederholungen – auch alle 2 Wochen oder benutzerdefiniert (z. B. alle 2 Wochen Di + Do) –, einzelne Termine einer Serie ändern, Verschieben per Ziehen – auch in der Monatsansicht und in der Ganztags-Zeile auf einen anderen Tag –, Rückgängig, Geburtstage mit Alter.
- **Erinnerungen** per Push und **Sprachansage** (Lautsprecher oder Alexa), mit Ruhezeit.
- **Push bei neuen und geänderten Terminen:** Trägt jemand anderes einen Termin für dich ein oder verschiebt ihn, kommt „📅 Neu: …“ bzw. „✏️ Geändert: …“ aufs Handy – pro Person abschaltbar.
- **Kalender aufs Handy:** Abo-Link pro Person für den Kalender von iPhone, Android/Google oder Outlook – nur lesen, jederzeit erneuer- und abschaltbar.
- **Feiertage** für jedes deutsche und österreichische Bundesland, jeden **Schweizer Kanton** sowie für **Spanien, Frankreich, Italien und Ungarn** (offline berechnet) und **Schulferien** für Deutschland, Österreich und die Kantone mit einheitlichen Ferien (von der OpenHolidays API, siehe unten). In der Schweiz gilt die Hauptregel des Kantons; einzelne Gemeinden können abweichen.
- **Rechte pro Benutzer:** nur lesen, schreiben oder auch löschen.
- **Wandtablet-Modus** mit Uhr, Nachtabdunklung und automatischer Rückkehr zu heute.
- **Hell- und Dunkelmodus** passend zum Theme.
- 🎅 **In der Weihnachtszeit** (1.–26. Dezember) fliegt bei jedem Öffnen der Weihnachtsmann mit Schlitten und Rentieren übers Bild, 🐰 **an Ostern** (Karfreitag bis Ostermontag) hoppelt der Osterhase durch einen Eier- und Blütenregen, 🎆 **an Silvester und Neujahr** gibt es ein Feuerwerk mit „Happy New Year“ – Tempo einstellbar, abschaltbar.
- **Drucken oder PDF:** Monat oder Woche als A4-Kalenderblatt (farbig oder schwarz-weiß). Drucken im Browser oder auf jedem Gerät ein PDF erstellen – es liegt unter *Medien › Familienkalender* und lässt sich per Push aufs Handy schicken.
- **ICS-Import/-Export** und wöchentliche Sicherung.
- **Kalender abonnieren** (nur lesen): Müllabfuhr, Schul- oder Vereinskalender, freigegebene Google- oder iCloud-Kalender über ihren ICS-/webcal-Link, **andere Kalender aus Home Assistant** (z. B. Klassenarbeiten aus *Schulmanager Online*, Google, *Waste Collection Schedule*) oder eine **ICS-Datei** (hochladen oder unter `/config`, `/share`, `/media` ablegen) – automatisch aktuell, mit eigener Erinnerung.
- **Kleine Karte „Heute & Morgen“:** zeigt kompakt nur die Termine von heute und morgen – ideal für schmale Spalten oder das Handy-Dashboard.
- **Stundenplan-Karte:** nur der Stundenplan eines oder mehrerer Kinder – als Woche, als Liste für heute oder in einer Zeile „jetzt … danach …“.
- **Countdown-Karte:** „Skiurlaub · noch 40 Tage“ – zählt die Tage bis zu Terminen, bei denen „Als Countdown anzeigen“ eingeschaltet ist, auf Wunsch auch bis zu den nächsten Geburtstagen.
- **Visueller Editor** für alle kleinen Karten – alle Einstellungen per Klick, ohne YAML.
- **Zusammen mit [HA Chat](https://github.com/uh-si/ha-chat):** Erinnerungen, Hinweise auf neue und geänderte Termine und der Abend-Hinweis zum Stundenplan kommen auf Wunsch als Nachricht in HA Chat – zusätzlich oder statt der Push. Termine lassen sich mit einem Tipp im Kanal „Home“ teilen.
- **Sensoren für Automationen:** nächster Termin je Person, Termine heute/morgen, Schulbeginn und Schulschluss heute/morgen je Kind.
- **Sprachassistent (Assist):** *„Was steht morgen an?“*, *„Wann hat Lena morgen Schluss?“*, *„Wann ist der nächste Elternabend?“* – in allen sechs Sprachen.
- **Sechs Sprachen:** Deutsch, Englisch, Ungarisch, Spanisch, Französisch und Italienisch – automatisch je Gerät; Push-Nachrichten und Ansagen je Person.

![Schnell-Eingabe, Sprachassistent, Kalender-Abos und Sensoren](https://raw.githubusercontent.com/uh-si/familienkalender/main/images/quick-add.png)

### Stundenplan

- **Für jedes Kind ein eigener Stundenplan** – komplett in der Karte einrichtbar (Symbol 🎓): eigenes Stundenraster (Uhrzeiten, Anzahl der Stunden oder „wie bei …“), auf Wunsch **A/B-Wochen** und Samstag.
- **Fächer** mit Farbe, Kürzel, Raum, Lehrkraft und Hinweis wie *„Sportsachen einpacken“*; beim ersten Plan wird eine Liste üblicher Fächer in deiner Sprache angelegt.
- **Ausfall und Vertretung** für einzelne Tage, ohne den Plan zu ändern.
- **Ferien und Feiertage** erkennt der Plan automatisch.
- **Schulzeit im Kalender** als dezenter Streifen in Wochen- und Tagesansicht.
- **Erinnerung am Vorabend** per Push (oder in HA Chat) mit Unterrichtszeit, Ausfällen und **Packliste**.
- **Packliste:** die Hinweise der Fächer plus „Mitbringen“ je Wochentag (z. B. freitags Bücherei-Bücher); fällt eine Stunde aus, fällt auch ihr Hinweis weg. Sie steht auch in den Karten „Stundenplan“ und „Heute & Morgen“.
- **Drucken oder PDF** – A/B-Wochen nebeneinander auf einem A4-Blatt, mehrere Kinder in einem PDF. Wahlweise in **DIN A5** auf einer halben A4-Seite (zwei Stundenpläne pro Blatt, mit Schnittlinie).
- Kartenoptionen `initial_view: timetable` und `timetable_person: <Name>` für ein eigenes Stundenplan-Dashboard.

![Stundenplan](https://raw.githubusercontent.com/uh-si/familienkalender/main/images/timetable.png)

![Funktionen](https://raw.githubusercontent.com/uh-si/familienkalender/main/images/features.png)

![Wandtablet-Modus](https://raw.githubusercontent.com/uh-si/familienkalender/main/images/wall-tablet.png)

## Installation

Voraussetzung: Home Assistant 2025.1 oder neuer. Ab Home Assistant 2026.11 ist der Marketplace eingebaut.

1. Den Link oben verwenden oder **Einstellungen → Marketplace → Über Link hinzufügen** wählen und `https://github.com/uh-si/familienkalender` eingeben, dann **Installieren**.
2. **Einstellungen → Geräte & Dienste → Integration hinzufügen → Familienplaner – Kalender & Stundenplan**: Land, Bundesland oder Kanton wählen und die Namen der Familienmitglieder eintragen.
3. Dashboard bearbeiten → **Karte hinzufügen** → **Familienplaner**. Stundenpläne legst du direkt in der Karte an (Symbol 🎓). Die Karte trägt sich selbst als Dashboard-Ressource ein.

Alle Einstellungen (Personen, Berechtigungen, Stundenplan, Kalender-Abos, Kalender aufs Handy, Wandtablet-Modus, Feiertage, Erinnerungen, Sprachansage, Sicherung) findest du unter **Einstellungen → Geräte & Dienste → Familienplaner → Konfigurieren**.

**Bedienungsanleitungen:** [Deutsch](docs/Familienkalender-Anleitung.pdf) · [English](docs/Familienkalender-Manual-EN.pdf) · [Español](docs/Familienkalender-Manual-ES.pdf) · [Français](docs/Familienkalender-Manuel-FR.pdf) · [Italiano](docs/Familienkalender-Manuale-IT.pdf) · [Magyar](docs/Familienkalender-Utmutato-HU.pdf)

### Kartenoptionen (YAML, alle optional)

```yaml
type: custom:familienkalender-card
initial_view: month     # month | week | day | timetable
timetable_person: Lena  # mit initial_view: timetable – Stundenplan dieser Person zuerst
day_start: 6            # Kernzeit in Woche/Tag (Standard: Konfigurieren → Ansicht)
day_end: 20
week_numbers: true
language: de            # de | en | hu | es | fr | it (Standard: Sprache des Geräts)
seasonal: false         # Weihnachtsmann (1.–26.12.), Osterhase und Feuerwerk (31.12./1.1.) ausschalten
reduce_motion: true     # Animationen aus, wenn im System „Bewegung reduzieren“ eingestellt ist
animation_speed: slow   # Tempo der Animationen: slow (Standard) | normal | fast
```

### Kleine Karte „Heute & Morgen“
Im Dashboard über **Karte hinzufügen** → *Familienplaner – Heute & Morgen*. Sie zeigt die Termine von heute und morgen mit Uhrzeit, Personen und Ort, dazu Feiertage und Ferien; vergangene Termine werden abgeblendet, laufende hervorgehoben. Alle Einstellungen gibt es im visuellen Editor der Karte, oder per YAML:

```yaml
type: custom:familienkalender-today-card
days: 3                  # Anzahl Tage (1–7, Standard 2)
persons: [Lena, Max]     # nur Termine dieser Personen
title: Familie           # Überschrift
show_holidays: false     # Feiertage/Ferien ausblenden
hide_past: true          # vergangene Termine von heute ausblenden
show_location: false     # Ort ausblenden
show_names: false        # nur Farbpunkte statt Namen
start_only: true         # nur Beginn-Uhrzeit
show_packing: false      # Packliste aus dem Stundenplan ausblenden
navigation_path: /familie  # Antippen öffnet dieses Dashboard
```

### Stundenplan-Karte
Im Dashboard über **Karte hinzufügen** → *Familienplaner – Stundenplan*. Drei Ansichten: **Woche** (Raster in Fachfarben), **Heute** (Liste mit Pausen, Ausfällen und Vertretungen; nach Schulschluss automatisch der nächste Schultag) und **Jetzt** (eine Zeile pro Kind: „jetzt Mathe bis 09:35 · danach Deutsch“). Einstellbar im visuellen Editor oder per YAML:

```yaml
type: custom:familienkalender-timetable-card
view: week               # week | today (Standard) | now
persons: [Lena, Max]     # Kinder (leer = alle mit Stundenplan)
title: Stundenplan       # Überschrift
show_room: false         # Raum ausblenden
show_teacher: true       # Lehrkraft anzeigen
show_packing: false      # Packliste ausblenden (Ansicht Heute)
navigation_path: /familie  # Antippen öffnet dieses Dashboard
```

### Countdown-Karte
Im Termin „⏳ Als Countdown anzeigen“ einschalten, dann im Dashboard über **Karte hinzufügen** → *Familienplaner – Countdown*. Die Karte zeigt die nächsten Countdowns mit der Zahl der Tage („Heute!“ am Tag selbst); bei Serien zählt der nächste Termin. Einstellbar im visuellen Editor oder per YAML:

```yaml
type: custom:familienkalender-countdown-card
max: 5                   # höchstens so viele Countdowns (1–10, Standard 3)
persons: [Lena, Max]     # nur Termine dieser Personen
birthdays: true          # auch die nächsten Geburts- & Festtage
title: Wie lange noch?   # Überschrift
navigation_path: /familie  # Antippen öffnet dieses Dashboard
```

### Zusammen mit HA Chat
Ist [HA Chat](https://github.com/uh-si/ha-chat) installiert, gibt es unter **Konfigurieren → Personen** bei jeder Person das Feld *Nachrichten in HA Chat an* (ihr Eintrag unter *Personen* in Home Assistant) und den Schalter *Nur über HA Chat (keine Push)*. Erinnerungen, Hinweise auf neue und geänderte Termine und der Abend-Hinweis zum Stundenplan kommen dann als Nachricht in ihren HA-Chat-Kanal. In den Termin-Details teilt **💬 In HA Chat teilen** einen Termin im Kanal „Home“. Ohne HA Chat ändert sich nichts.

## Datenschutz & Internetzugriff

Termine, Personen und Einstellungen bleiben ausschließlich in deinem Home Assistant. Ins Internet geht der Kalender – abgesehen von Kalendern, die du selbst abonnierst – **nur für die Schulferien** (Deutschland, Österreich und die Schweizer Kantone mit einheitlichen Ferien): Ist *Schulferien anzeigen* eingeschaltet, lädt er sie einmal täglich (und nach einem Neustart) von der öffentlichen [OpenHolidays API](https://www.openholidaysapi.org/) – für das laufende und die zwei folgenden Jahre. Übermittelt wird nur das Bundesland bzw. der Kanton (z. B. `DE-BY`, `AT-WI`, `CH-LU`), keine Termine oder Namen. Die Daten werden zwischengespeichert; fehlt das Internet, bleiben die Ferien sichtbar. Feiertage werden immer offline berechnet. Wer ganz ohne Internet arbeiten möchte, schaltet *Schulferien anzeigen* unter **Einstellungen → Geräte & Dienste → Familienplaner → Konfigurieren → Feiertage & Schulferien** aus. Push-Nachrichten und Sprachansagen laufen über die in Home Assistant gewählten Dienste.

**Kalender aufs Handy (Abo-Link):** standardmäßig aus. Schaltest du ihn für eine Person ein, ruft ihr Handy – bei Google-Kalender die Google-Server – die Termine dieser Person über den geheimen Link direkt von deinem Home Assistant ab und speichert sie dort als Kalender-Abo. Wer den Link kennt, kann diese Termine ohne Anmeldung lesen; gib ihn deshalb nicht weiter. Ein neuer Link macht den alten sofort ungültig.

## Updates und deine Daten

Updates erscheinen unter **Einstellungen → Updates**. Termine und Stundenpläne liegen in Home Assistant (`.storage/familienkalender.termine`, `.storage/familienkalender.stundenplan`) und bleiben bei jedem Update erhalten. Wöchentliche ICS-Sicherungen landen in `/config/familienkalender_backup/`.

## Deinstallieren

1. **Einstellungen → Geräte & Dienste → Familienplaner → Löschen** (entfernt auch die Karten-Ressource; die Termine bleiben in `.storage` und in den Sicherungen).
2. Im **Marketplace** den Familienplaner öffnen und **Entfernen** wählen.

## Hilfe

Probleme und Ideen bitte im [Issue-Tracker](https://github.com/uh-si/familienkalender/issues) melden. Bei Problemen bitte die Diagnose-Datei anhängen (*Einstellungen → Geräte & Dienste → Familienplaner → ⋮ → Diagnose herunterladen*) – sie enthält nur technische Angaben, keine Termine, Namen oder Links.

Der Familienplaner ist kostenlos. Wenn er dir den Alltag erleichtert, freue ich mich über einen [Kaffee ☕](https://buymeacoffee.com/uhsi) – das hilft, ihn weiter zu pflegen.

Dies ist ein Community-Projekt. Es wird nicht vom Home-Assistant-Projekt erstellt, getestet oder unterstützt.

---

## English

**A shared family calendar and school timetable for Home Assistant – for the wall tablet, the phone and the PC. Your events stay in Home Assistant – no cloud account needed.**

![Family Planner on tablet and phone](https://raw.githubusercontent.com/uh-si/familienkalender/main/images/en/overview.png)

### Features

![New in 3.1: Austria and Switzerland, push for changes, calendar on your phone](https://raw.githubusercontent.com/uh-si/familienkalender/main/images/en/whats-new.png)

- **Up to 10 people**, each with their own colour, plus a *Household* entry for events that belong to nobody in particular and a *🎂 Birthdays & occasions* category (all-day and yearly by default, with age). Only active people are shown.
- **New event in seconds:** tap **+** → *Who is it for?* → done – or type it in one line: *“Dentist Max Tue 3pm”*, *“Volleyball Lena every Tuesday and Thursday 5–6:30pm @ Gym”*. Shared events for several people are shown in several colours.
- **Month, week, day and overview** (up to one year) and a **search** across title, location, notes and people. Delete all matches in one go (with confirmation and undo) – handy for an imported waste calendar. Week and day view show **core hours** (default 6–20, adjustable) that fit the screen without scrolling; earlier or later events extend the range automatically.
- **Overlap warning:** when saving, the calendar warns if one of the people already has an event at that time (also for recurring events and subscribed calendars).
- **Select several days** (drag with the mouse, or long-press and drag on touch screens) to create a multi-day event.
- **Recurring events** (daily, weekly, every 2 weeks, monthly, yearly or custom – e.g. every 2 weeks on Tue and Thu), change a single occurrence, drag & drop to move or resize – also to another day in the month view and in the all-day row – undo, birthdays with age.
- **Reminders** as push notifications and as **voice announcements** on speakers (TTS) or Alexa devices, with quiet hours.
- **Push for new and changed events:** when someone else adds or moves an event for you, you get “📅 New: …” or “✏️ Changed: …” on your phone – can be switched off per person.
- **Calendar on your phone:** a subscription link per person for the iPhone, Android/Google or Outlook calendar – read only, can be renewed or switched off at any time.
- **Public holidays** for every German and Austrian state, every **Swiss canton** and for **Spain, France, Italy and Hungary** (calculated offline), and **school holidays** for Germany, Austria and the Swiss cantons with canton-wide school holidays (downloaded from the OpenHolidays API, see [Privacy & internet access](#privacy--internet-access)). In Switzerland the canton's main rule applies; individual municipalities may differ.
- **Permissions per Home Assistant user:** read only, write, or write and delete.
- **Wall tablet mode** per user: clock and date in the header, dims at night, returns to today after inactivity.
- **Light and dark mode** – follows your Home Assistant theme.
- 🎅 **Christmas season** (1–26 December): Santa flies across the screen with sleigh and reindeer each time the calendar opens, 🐰 **Easter** (Good Friday to Easter Monday): the Easter bunny hops through a shower of eggs and blossoms, 🎆 **New Year's Eve and New Year's Day** bring fireworks with “Happy New Year” – adjustable speed, can be switched off.
- **Print or PDF:** a month or week as an A4 calendar sheet (colour or black & white). Print from the browser, or create a PDF on any device – it is stored under *Media › Familienkalender* and can be sent to a phone as a push notification.
- **ICS import and export**, automatic weekly ICS backup.
- **Subscribe to calendars** (read-only): waste collection, school or club calendars, shared Google or iCloud calendars via their ICS/webcal link, **other calendars in Home Assistant** (e.g. tests from *Schulmanager Online*, Google, *Waste Collection Schedule*) or an **ICS file** (upload it or place it in `/config`, `/share`, `/media`) – refreshed automatically, with their own reminder.
- **Small “Today & tomorrow” card:** a compact list of just today's and tomorrow's events – ideal for narrow columns or the phone dashboard.
- **Timetable card:** just the timetable of one or more children – as a week, as a list for today or in one line “now … next …”.
- **Countdown card:** “Ski trip · 40 days to go” – counts the days until events with “Show as countdown” switched on, optionally also until the next birthdays.
- **Visual editor** for all small cards – all settings by click, no YAML.
- **Together with [HA Chat](https://github.com/uh-si/ha-chat):** reminders, notices about new and changed events and the evening timetable notice can arrive as a message in HA Chat – in addition to or instead of the push. Events can be shared to the “Home” channel with one tap.
- **Sensors for automations:** next event per person, events today/tomorrow, school start and end today/tomorrow per child.
- **Voice assistant (Assist):** *“What's on tomorrow?”*, *“When does Lena finish school?”*, *“When is the next parents' evening?”* – in all six languages.
- **Six languages:** English, German, Hungarian, Spanish, French and Italian – chosen automatically per device; push notifications and announcements per person.

![Quick add, voice assistant, calendar subscriptions and sensors](https://raw.githubusercontent.com/uh-si/familienkalender/main/images/en/quick-add.png)

#### Timetable

- **One timetable per child** – set up entirely in the card (🎓 icon): own bell schedule (times and number of periods, or copy a sibling's), optional **A/B weeks** and Saturday lessons.
- **Subjects** with colour, short name, room, teacher and a note such as *“Bring PE kit”*. A list of common subjects in your language is created for the first timetable.
- **Cancelled lessons and substitutes** for a single day, without changing the timetable.
- **School and public holidays** are recognised automatically.
- **School hours in the calendar:** a subtle stripe per child in week and day view.
- **Evening reminder** by push notification (or in HA Chat): school hours, cancellations and the **packing list** for the next day.
- **Packing list:** the subjects' notes plus “bring along” per weekday (e.g. library books on Fridays); if a lesson is cancelled, its note is left out. It is also shown in the “Timetable” and “Today & tomorrow” cards.
- **Print or PDF** – A/B weeks side by side on one A4 sheet, several children in one PDF. Optionally in **A5** on half an A4 page (two timetables per sheet, with a cutting line).
- Card options `initial_view: timetable` and `timetable_person: <name>` for a dedicated timetable dashboard.

![Timetable](https://raw.githubusercontent.com/uh-si/familienkalender/main/images/en/timetable.png)

![Features](https://raw.githubusercontent.com/uh-si/familienkalender/main/images/en/features.png)

![Wall tablet mode](https://raw.githubusercontent.com/uh-si/familienkalender/main/images/en/wall-tablet.png)

### Installation

Requires Home Assistant 2025.1 or newer. On Home Assistant 2026.11 and newer the Marketplace is built in.

1. Use the link at the top, or open **Settings → Marketplace**, choose **Add from link** and enter `https://github.com/uh-si/familienkalender`. Then select **Install**.
2. Go to **Settings → Devices & services → Add integration** and choose **Familienplaner – Kalender & Stundenplan**. Select your country, state or canton and enter the names of your family members.
3. Edit a dashboard, select **Add card** and search for **Family planner**. Timetables are created in the card itself (🎓 icon). The card registers itself as a dashboard resource – nothing else to configure.

All settings (people, permissions, timetable, calendar subscriptions, calendar on your phone, wall tablet mode, holidays, reminders, voice announcements, backup) are under **Settings → Devices & services → Family planner → Configure**.

**User manuals:** [English](docs/Familienkalender-Manual-EN.pdf) · [Deutsch](docs/Familienkalender-Anleitung.pdf) · [Español](docs/Familienkalender-Manual-ES.pdf) · [Français](docs/Familienkalender-Manuel-FR.pdf) · [Italiano](docs/Familienkalender-Manuale-IT.pdf) · [Magyar](docs/Familienkalender-Utmutato-HU.pdf)

#### Card options (YAML, all optional)

```yaml
type: custom:familienkalender-card
initial_view: month     # month | week | day | timetable
timetable_person: Lena  # with initial_view: timetable – show this person's timetable first
day_start: 6            # core hours in week/day view (default: Configure → View)
day_end: 20
week_numbers: true
language: en            # de | en | hu | es | fr | it (default: device language)
seasonal: false         # switch off Santa (1–26 Dec), the Easter bunny and the fireworks (31 Dec / 1 Jan)
reduce_motion: true     # hide the animations when “Reduce motion” is set in the system
animation_speed: slow   # animation speed: slow (default) | normal | fast
```

#### Small “Today & tomorrow” card
In the dashboard via **Add card** → *Family planner – Today & tomorrow*. It lists today's and tomorrow's events with time, people and location, plus holidays and school holidays; past events are dimmed, running ones highlighted. All settings are available in the card's visual editor, or via YAML:

```yaml
type: custom:familienkalender-today-card
days: 3                  # number of days (1–7, default 2)
persons: [Lena, Max]     # only events of these people
title: Family            # heading
show_holidays: false     # hide public/school holidays
hide_past: true          # hide today's past events
show_location: false     # hide location
show_names: false        # colour dots only, no names
start_only: true         # start time only
show_packing: false      # hide the packing list from the timetable
navigation_path: /family   # tap opens this dashboard
```

#### Timetable card
In the dashboard via **Add card** → *Family planner – Timetable*. Three views: **week** (grid in subject colours), **today** (list with breaks, cancellations and substitutions; after school it switches to the next school day) and **now** (one line per child: “now Maths until 09:35 · next German”). Set in the visual editor or via YAML:

```yaml
type: custom:familienkalender-timetable-card
view: week               # week | today (default) | now
persons: [Lena, Max]     # children (empty = all with a timetable)
title: Timetable         # heading
show_room: false         # hide room
show_teacher: true       # show teacher
show_packing: false      # hide the packing list (today view)
navigation_path: /family   # tap opens this dashboard
```

#### Countdown card
Switch on “⏳ Show as countdown” in an event, then add **Add card** → *Family planner – Countdown* to a dashboard. The card shows the next countdowns with the number of days (“Today!” on the day itself); for recurring events the next occurrence counts. Set in the visual editor or via YAML:

```yaml
type: custom:familienkalender-countdown-card
max: 5                   # show at most this many countdowns (1–10, default 3)
persons: [Lena, Max]     # only events of these people
birthdays: true          # include the next birthdays & occasions
title: How long to go?   # heading
navigation_path: /family   # tap opens this dashboard
```

#### Together with HA Chat
If [HA Chat](https://github.com/uh-si/ha-chat) is installed, **Configure → People** offers the field *Messages in HA Chat to* (the person's entry under *People* in Home Assistant) and the switch *Only via HA Chat (no push)* for each person. Reminders, notices about new and changed events and the evening timetable notice then arrive as a message in their HA Chat channel. In the event details, **💬 Share in HA Chat** posts an event to the “Home” channel. Without HA Chat nothing changes.

### Privacy & internet access

Your events, people and settings are stored only in your Home Assistant and are never sent anywhere.

Apart from calendars you subscribe to yourself (downloaded from the link you enter), the calendar uses the internet for **one thing only: school holidays** (Germany, Austria and the Swiss cantons with canton-wide school holidays). When *Show school holidays* is enabled, it downloads them once a day (and after a restart) from the public [OpenHolidays API](https://www.openholidaysapi.org/) for the current and the next two years. The request contains only the country and state or canton code (e.g. `DE-BY`, `AT-WI`, `CH-LU`) – no events, names or other personal data. The holidays are cached, so the calendar keeps showing them when the internet is unavailable.

- Public holidays are always calculated offline – no internet needed.
- To use the calendar **without any internet access**, switch off *Show school holidays* under **Settings → Devices & services → Family planner → Configure → Public & school holidays**. With Spain, France, Italy or Hungary selected, the calendar does not go online at all.
- Push notifications and voice announcements use the notification and TTS services you choose in Home Assistant; whether those need the internet depends on the service.
- **Calendar on your phone (subscription link):** off by default. If you switch it on for a person, their phone – or, for Google Calendar, Google's servers – fetches that person's events from your Home Assistant via the secret link and keeps them as a calendar subscription. Anyone who knows the link can read these events without signing in, so don't share it. A new link immediately invalidates the old one.

### Updates and your data

Updates are offered under **Settings → Updates**. Your events and timetables are stored in Home Assistant (`.storage/familienkalender.termine`, `.storage/familienkalender.stundenplan`) and are kept on every update. Weekly ICS backups are written to `/config/familienkalender_backup/`.

### Uninstall

1. **Settings → Devices & services → Family planner → Delete** (removes the card resource as well; your events stay in `.storage` and in the backups).
2. In the **Marketplace**, open Familienplaner and select **Remove**.

### Support

Please report problems and ideas in the [issue tracker](https://github.com/uh-si/familienkalender/issues). For problems, please attach the diagnostics file (*Settings → Devices & services → Family planner → ⋮ → Download diagnostics*) – it contains only technical information, no events, names or links.

Family Planner is free. If it makes your day easier, I'd appreciate a [coffee ☕](https://buymeacoffee.com/uhsi) – it helps me keep improving it.

This is a community project. It is not made, tested or supported by the Home Assistant project.

---

## Español

**Un calendario familiar compartido con horario escolar para Home Assistant: para la tableta de pared, el móvil y el PC. Tus eventos se quedan en Home Assistant, sin cuenta en la nube.**

- Hasta **10 personas** con su propio color, además de **Hogar** y **🎂 Cumpleaños y celebraciones**.
- Vistas de **mes, semana, día y resumen**, búsqueda, eventos periódicos, recordatorios push y **avisos por voz** (altavoces o Alexa).
- **Entrada rápida** en una línea: *«Dentista Max el martes a las 15»*.
- **Días festivos nacionales de España** (también de Francia, Italia, Hungría, de cada estado federado alemán y austriaco y de cada cantón suizo), calculados sin conexión.
- **Push al añadir o cambiar eventos** y **calendario en el móvil** mediante un enlace de suscripción por persona (solo lectura).
- **Horario escolar** para cada niño, con semanas A/B, clases suprimidas, sustituciones y recordatorio la tarde anterior.
- **Asistente de voz (Assist):** *«¿Qué hay mañana?»*, *«¿A qué hora sale Lena del colegio?»*.
- Modo tableta de pared, permisos por cuenta, importación y exportación ICS, impresión y PDF, suscripción a calendarios (enlace, archivo ICS u otro calendario de Home Assistant), sensores y tarjetas pequeñas **«Hoy y mañana»**, **«Horario escolar»** y **«Cuenta atrás»** con editor visual. Lista de cosas que llevar en el horario y mensajes en **HA Chat**.

Instalación: **Ajustes → Marketplace** (o el enlace de arriba) → *Familienplaner* → **Descargar**; después **Ajustes → Dispositivos y servicios → Añadir integración → Planificador familiar**.

**Manual de usuario:** [Familienkalender-Manual-ES.pdf](docs/Familienkalender-Manual-ES.pdf)

---

## Français

**Un calendrier familial partagé avec emploi du temps pour Home Assistant – pour la tablette murale, le téléphone et le PC. Vos événements restent dans Home Assistant, sans compte cloud.**

- Jusqu'à **10 personnes** avec leur propre couleur, plus **Foyer** et **🎂 Anniversaires et fêtes**.
- Vues **mois, semaine, jour et planning**, recherche, événements récurrents, rappels push et **annonces vocales** (enceintes ou Alexa).
- **Saisie rapide** sur une ligne : *« Dentiste Max mardi 15h »*.
- **Jours fériés de la France** (ainsi que de l'Espagne, de l'Italie, de la Hongrie, de chaque Land allemand et autrichien et de chaque canton suisse), calculés hors ligne.
- **Push lors d'un ajout ou d'une modification** et **calendrier sur le téléphone** grâce à un lien d'abonnement par personne (lecture seule).
- **Emploi du temps** pour chaque enfant, avec semaines A/B, cours annulés, remplacements et rappel la veille au soir.
- **Assistant vocal (Assist) :** *« Qu'est-ce qu'on a demain ? »*, *« À quelle heure Lena finit l'école ? »*.
- Mode tablette murale, autorisations par compte, import et export ICS, impression et PDF, abonnement à des calendriers (lien, fichier ICS ou autre calendrier de Home Assistant), capteurs et les petites cartes **« Aujourd'hui et demain »**, **« Emploi du temps »** et **« Compte à rebours »** avec éditeur visuel. Liste des affaires à prendre et messages dans **HA Chat**.

Installation : **Paramètres → Marketplace** (ou le lien ci-dessus) → *Familienplaner* → **Télécharger** ; ensuite **Paramètres → Appareils et services → Ajouter une intégration → Planificateur familial**.

**Mode d'emploi :** [Familienkalender-Manuel-FR.pdf](docs/Familienkalender-Manuel-FR.pdf)

---

## Italiano

**Un calendario di famiglia condiviso con orario scolastico per Home Assistant – per il tablet a parete, il telefono e il PC. I tuoi eventi restano in Home Assistant, senza account cloud.**

- Fino a **10 persone** con il proprio colore, più **Casa** e **🎂 Compleanni e ricorrenze**.
- Viste **mese, settimana, giorno e agenda**, ricerca, eventi ricorrenti, promemoria push e **annunci vocali** (altoparlanti o Alexa).
- **Inserimento rapido** in una riga: *«Dentista Max martedì alle 15»*.
- **Festività nazionali italiane** (anche di Spagna, Francia, Ungheria, di ogni Land tedesco e austriaco e di ogni cantone svizzero), calcolate offline.
- **Push per eventi nuovi o modificati** e **calendario sul telefono** con un link di abbonamento per persona (solo lettura).
- **Orario scolastico** per ogni bambino, con settimane A/B, lezioni annullate, supplenze e promemoria la sera prima.
- **Assistente vocale (Assist):** *«Cosa c'è domani?»*, *«A che ora esce Lena da scuola?»*.
- Modalità tablet a parete, autorizzazioni per account, importazione ed esportazione ICS, stampa e PDF, abbonamento a calendari (link, file ICS o un altro calendario di Home Assistant), sensori e le piccole schede **«Oggi e domani»**, **«Orario scolastico»** e **«Conto alla rovescia»** con editor visuale. Lista delle cose da portare e messaggi in **HA Chat**.

Installazione: **Impostazioni → Marketplace** (o il link in alto) → *Familienplaner* → **Scarica**; poi **Impostazioni → Dispositivi e servizi → Aggiungi integrazione → Pianificatore familiare**.

**Manuale d'uso:** [Familienkalender-Manuale-IT.pdf](docs/Familienkalender-Manuale-IT.pdf)

---

## Magyar

**Közös családi naptár órarenddel a Home Assistanthez – fali tabletre, telefonra és PC-re. Az eseményeid a Home Assistantben maradnak, felhőfiók nélkül.**

- Legfeljebb **10 személy** saját színnel, valamint **Háztartás** és **🎂 Születésnapok és ünnepek**.
- **Havi, heti, napi nézet és áttekintés**, keresés, ismétlődő események, push-emlékeztetők és **hangos bejelentés** (hangszórók vagy Alexa).
- **Gyors bevitel** egy sorban: *„Fogorvos Max holnap 15 órakor”*.
- **Magyarország ünnepnapjai** (valamint Spanyolország, Franciaország, Olaszország, a német és osztrák tartományok és a svájci kantonok ünnepei), offline számolva.
- **Push új vagy módosított eseményeknél** és **naptár a telefonon** személyenkénti feliratkozási linkkel (csak olvasható).
- **Órarend** minden gyereknek A/B hetekkel, elmaradó órákkal, helyettesítéssel és előző esti emlékeztetővel.
- **Hangasszisztens (Assist):** *„Mi a program holnap?”*, *„Mikor végez Lena holnap az iskolában?”*.
- Fali tablet mód, fiókonkénti jogosultságok, ICS importálás és exportálás, nyomtatás és PDF, naptár-előfizetés (link, ICS-fájl vagy másik Home Assistant-naptár), szenzorok, valamint a kis **„Ma és holnap”**, **„Órarend”** és **„Visszaszámlálás”** kártya vizuális szerkesztővel. Csomagolási lista az órarendben és üzenetek a **HA Chatben**.

Telepítés: **Beállítások → Marketplace** (vagy a fenti link) → *Familienplaner* → **Letöltés**; utána **Beállítások → Eszközök és szolgáltatások → Integráció hozzáadása → Családi tervező**.

**Felhasználói útmutató:** [Familienkalender-Utmutato-HU.pdf](docs/Familienkalender-Utmutato-HU.pdf)

---

## Lizenz / License

[MIT](LICENSE) – © 2026 U. Hartung
