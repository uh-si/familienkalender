# Familienplaner – Kalender & Stundenplan

**A shared family calendar and school timetable for Home Assistant – for the wall tablet, the phone and the PC. Your events stay in Home Assistant – no cloud account needed.**

**[➜ Open in your Home Assistant Marketplace](https://my.home-assistant.io/redirect/marketplace_repository/?owner=uh-si&repository=familienkalender&category=integration)**

![Familienplaner – Kalender & Stundenplan on tablet and phone](https://raw.githubusercontent.com/uh-si/familienkalender/main/images/overview.png)

*Deutsche Beschreibung weiter unten.*

## Features

![New in 2.3: quick add, voice assistant, calendar subscriptions, sensors](https://raw.githubusercontent.com/uh-si/familienkalender/main/images/whats-new.png)

- **Up to 10 people**, each with their own colour, plus a *Household* entry for events that belong to nobody in particular and a *🎂 Birthdays & occasions* category (all-day and yearly by default, with age). Only active people are shown.
- **New event in seconds:** tap **+** → *For whom?* → done – or type it in one line: *“Dentist Max Tue 3pm”*, *“Volleyball Lena every Tuesday and Thursday 5–6:30pm @ Gym”*. Shared events for several people are shown in several colours.
- **Month, week, day and agenda view** (agenda up to one year) and a **search** across title, location, notes and people. Delete all matches in one go (with confirmation and undo) – handy for an imported waste calendar. Week and day view show **core hours** (default 6–20, adjustable) that fit the screen without scrolling; earlier or later events extend the range automatically.
- **Overlap warning:** when saving, the calendar warns if one of the people already has an event at that time (also for recurring events and subscribed calendars).
- **Select several days** (drag with the mouse, or long-press and drag on touch screens) to create a multi-day event.
- **Recurring events** (daily, weekly, every 2 weeks, monthly, yearly or custom – e.g. every 2 weeks on Tue and Thu), change a single occurrence, drag & drop to move or resize – also to another day in the month view and in the all-day row – undo, birthdays with age.
- **Reminders** as push notifications and as **voice announcements** on speakers (TTS) or Alexa devices, with quiet hours.
- **Public holidays and school holidays** for every German state. Public holidays are calculated offline; school holidays are downloaded from the OpenHolidays API (see [Privacy & internet access](#privacy--internet-access)).
- **Permissions per Home Assistant user:** read only, write, or write and delete.
- **Wall tablet mode** per user: clock and date in the header, dims at night, returns to today after inactivity.
- **Light and dark mode** – follows your Home Assistant theme.
- **Print or PDF:** a month or week as an A4 calendar sheet (colour or black & white). Print from the browser, or create a PDF on any device – it is stored under *Media › Familienkalender* and can be sent to a phone as a push notification.
- **ICS import and export**, automatic weekly ICS backup.
- **Subscribe to calendars** (read-only): waste collection, school or club calendars, shared Google or iCloud calendars via their ICS/webcal link – refreshed automatically, with their own reminder.
- **Sensors for automations:** next event per person, events today/tomorrow, school start and end today/tomorrow per child.
- **Voice assistant (Assist):** *“What's on tomorrow?”*, *“When does Lena finish school?”*, *“When is the next parents' evening?”* – in German, English and Hungarian.
- **Languages:** German, Hungarian and English – chosen automatically per device.

### Timetable (new in 2.0)

- **One timetable per child** – set up entirely in the card (🎓 icon): own bell schedule (times and number of periods, or copy a sibling's), optional **A/B weeks** and Saturday lessons.
- **Subjects** with colour, short name, room, teacher and a note such as *"Bring PE kit"*. A list of common subjects in your language is created for the first timetable.
- **Cancelled lessons and substitutes** for a single day, without changing the timetable.
- **School and public holidays** are recognised automatically.
- **School hours in the calendar:** a subtle block per child in week and day view.
- **Evening reminder** by push notification: school hours, cancellations and the subjects' notes for the next day.
- **Print or PDF** – A/B weeks side by side on one A4 sheet, several children in one PDF.
- Card options `initial_view: timetable` and `timetable_person: <name>` for a dedicated timetable dashboard.

![Timetable](https://raw.githubusercontent.com/uh-si/familienkalender/main/images/timetable.png)

![Features](https://raw.githubusercontent.com/uh-si/familienkalender/main/images/features.png)

![Wall tablet mode](https://raw.githubusercontent.com/uh-si/familienkalender/main/images/wall-tablet.png)

## Installation

Requires Home Assistant 2025.1 or newer. On Home Assistant 2026.11 and newer the Marketplace is built in.

1. Use the link at the top, or open **Settings → Marketplace**, choose **Add from link** and enter `https://github.com/uh-si/familienkalender`. Then select **Install**.
2. Go to **Settings → Devices & services → Add integration** and choose **Familienplaner – Kalender & Stundenplan**. Select your state and enter the names of your family members.
3. Edit a dashboard, select **Add card** and search for **Familienplaner**. Timetables are created in the card itself (🎓 icon). The card registers itself as a dashboard resource – nothing else to configure.

All settings (people, permissions, timetable, wall tablet mode, holidays, reminders, voice announcements, backup) are under **Settings → Devices & services → Familienplaner → Configure**.

A detailed user guide (German) is in [`docs/Familienkalender-Anleitung.pdf`](docs/Familienkalender-Anleitung.pdf).

### Card options (YAML, all optional)

```yaml
type: custom:familienkalender-card
initial_view: month   # month | week | day | timetable
timetable_person: Lena  # with initial_view: timetable – show this person's timetable first
day_start: 6          # core hours in week/day view (default: Configure → View)
day_end: 20
week_numbers: true
language: de          # de | hu | en (default: device language)
```

## Privacy & internet access

Your events, people and settings are stored only in your Home Assistant and are never sent anywhere.

Apart from calendars you subscribe to yourself (downloaded from the link you enter), the calendar uses the internet for **one thing only: school holidays**. When *Show school holidays* is enabled, it downloads them once a day (and after a restart) from the public [OpenHolidays API](https://www.openholidaysapi.org/) for the current and the next two years. The request contains only the country and state code (e.g. `DE-BY`) – no events, names or other personal data. The holidays are cached, so the calendar keeps showing them when the internet is unavailable.

- Public holidays are calculated offline – no internet needed.
- To use the calendar **without any internet access**, switch off *Show school holidays* under **Settings → Devices & services → Familienplaner → Configure → Holidays & school holidays**.
- Push notifications and voice announcements use the notification and TTS services you choose in Home Assistant; whether those need the internet depends on the service.

## Updates and your data

Updates are offered under **Settings → Updates**. Your events and timetables are stored in Home Assistant (`.storage/familienkalender.termine`, `.storage/familienkalender.stundenplan`) and are kept on every update. Weekly ICS backups are written to `/config/familienkalender_backup/`.

## Uninstall

1. **Settings → Devices & services → Familienplaner → Delete** (removes the card resource as well; your events stay in `.storage` and in the backups).
2. In the **Marketplace**, open Familienplaner and select **Remove**.

## Support

Please report problems and ideas in the [issue tracker](https://github.com/uh-si/familienkalender/issues). For problems, please attach the diagnostics file (*Settings → Devices & services → Familienplaner → ⋮ → Download diagnostics*) – it contains only technical information, no events, names or links.

This is a community project. It is not made, tested or supported by the Home Assistant project.

---

## Deutsch

**Ein gemeinsamer Familienkalender mit Stundenplan für Home Assistant – fürs Wandtablet, Smartphone und den PC. Deine Termine bleiben in Home Assistant – kein Cloud-Konto nötig.**

- Bis zu **10 Personen** mit eigener Farbe, dazu **Haushalt** für Termine ohne bestimmte Person und die Kategorie **🎂 Geburts- & Festtage** (automatisch ganztägig und jährlich, mit Alter).
- Neuer Termin in Sekunden: **+** → **Für wen?** → fertig – oder in einer Zeile: *„Zahnarzt Max Di 15 Uhr“*, *„Volleyball Lena jeden Di und Do 17–18:30 Uhr @ Sporthalle“*. Gemeinsame Termine erscheinen mehrfarbig.
- **Monat, Woche, Tag und Übersicht** (bis zu einem Jahr) sowie eine **Suche** – alle Treffer lassen sich auf einmal löschen (mit Sicherheitsabfrage und Rückgängig). Woche und Tag zeigen eine einstellbare **Kernzeit** (Standard 6–20 Uhr) ohne Scrollen; frühere oder spätere Termine erweitern sie automatisch.
- **Warnung bei Überschneidungen:** beim Speichern ein Hinweis, wenn eine der Personen zur selben Zeit schon einen Termin hat (auch bei Serien und Abo-Terminen).
- **Mehrere Tage markieren** und daraus einen mehrtägigen Termin anlegen.
- Wiederholungen – auch alle 2 Wochen oder benutzerdefiniert (z. B. alle 2 Wochen Di + Do) –, einzelne Termine einer Serie ändern, Verschieben per Ziehen – auch in der Monatsansicht und in der Ganztags-Zeile auf einen anderen Tag –, Rückgängig, Geburtstage mit Alter.
- **Erinnerungen** per Push und **Sprachansage** (Lautsprecher oder Alexa), mit Ruhezeit.
- **Feiertage und Schulferien** für jedes Bundesland. Feiertage werden offline berechnet, Schulferien von der OpenHolidays API geladen (siehe unten).
- **Rechte pro Benutzer:** nur lesen, schreiben oder auch löschen.
- **Wandtablet-Modus** mit Uhr, Nachtabdunklung und automatischer Rückkehr zu heute.
- **Hell- und Dunkelmodus** passend zum Theme.
- **Drucken oder PDF:** Monat oder Woche als A4-Kalenderblatt (farbig oder schwarz-weiß). Drucken im Browser oder auf jedem Gerät ein PDF erstellen – es liegt unter *Medien › Familienkalender* und lässt sich per Push aufs Handy schicken.
- **ICS-Import/-Export** und wöchentliche Sicherung.
- **Kalender abonnieren** (nur lesen): Müllabfuhr, Schul- oder Vereinskalender, freigegebene Google- oder iCloud-Kalender über ihren ICS-/webcal-Link – automatisch aktuell, mit eigener Erinnerung.
- **Sensoren für Automationen:** nächster Termin je Person, Termine heute/morgen, Schulbeginn und Schulschluss heute/morgen je Kind.
- **Sprachassistent (Assist):** *„Was steht morgen an?“*, *„Wann hat Lena morgen Schluss?“*, *„Wann ist der nächste Elternabend?“* – auf Deutsch, Englisch und Ungarisch.
- Sprachen: **Deutsch, Ungarisch, Englisch** – automatisch je Gerät.

### Stundenplan (neu in 2.0)

- **Für jedes Kind ein eigener Stundenplan** – komplett in der Karte einrichtbar (Symbol 🎓): eigenes Stundenraster (Uhrzeiten, Anzahl der Stunden oder „wie bei …“), auf Wunsch **A/B-Wochen** und Samstag.
- **Fächer** mit Farbe, Kürzel, Raum, Lehrkraft und Hinweis wie *„Sportsachen einpacken“*; beim ersten Plan wird eine Liste üblicher Fächer angelegt.
- **Ausfall und Vertretung** für einzelne Tage, ohne den Plan zu ändern.
- **Ferien und Feiertage** erkennt der Plan automatisch.
- **Schulzeit im Kalender** als dezenter Block in Wochen- und Tagesansicht.
- **Erinnerung am Vorabend** per Push mit Unterrichtszeit, Ausfällen und Hinweisen.
- **Drucken oder PDF** – A/B-Wochen nebeneinander auf einem A4-Blatt, mehrere Kinder in einem PDF.

### Installation

1. Den Link oben verwenden oder **Einstellungen → Marketplace → Über Link hinzufügen** wählen und `https://github.com/uh-si/familienkalender` eingeben, dann **Installieren**.
2. **Einstellungen → Geräte & Dienste → Integration hinzufügen → Familienplaner – Kalender & Stundenplan**: Bundesland wählen und die Namen der Familienmitglieder eintragen.
3. Dashboard bearbeiten → **Karte hinzufügen** → **Familienplaner**. Stundenpläne legst du direkt in der Karte an (Symbol 🎓).

### Datenschutz & Internetzugriff

Termine, Personen und Einstellungen bleiben ausschließlich in deinem Home Assistant. Ins Internet geht der Kalender – abgesehen von Kalendern, die du selbst abonnierst – **nur für die Schulferien**: Ist *Schulferien anzeigen* eingeschaltet, lädt er sie einmal täglich (und nach einem Neustart) von der öffentlichen [OpenHolidays API](https://www.openholidaysapi.org/) – für das laufende und die zwei folgenden Jahre. Übermittelt wird nur das Bundesland (z. B. `DE-BY`), keine Termine oder Namen. Die Daten werden zwischengespeichert, fehlt das Internet, bleiben die Ferien sichtbar. Feiertage werden offline berechnet. Wer ganz ohne Internet arbeiten möchte, schaltet *Schulferien anzeigen* unter **Einstellungen → Geräte & Dienste → Familienplaner → Konfigurieren → Feiertage & Schulferien** aus. Push-Nachrichten und Sprachansagen laufen über die in Home Assistant gewählten Dienste.

Die ausführliche Bedienungsanleitung liegt unter [`docs/Familienkalender-Anleitung.pdf`](docs/Familienkalender-Anleitung.pdf).

## License

[MIT](LICENSE) – (c) U. Hartung
