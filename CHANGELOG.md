# Changelog / Änderungsprotokoll

## 4.0.0 – 02.01.2027

### Neu
- **Countdown-Karte „Familienplaner – Countdown“** (`custom:familienkalender-countdown-card`): Im Termin „⏳ Als Countdown anzeigen“ einschalten – die Karte zählt die Tage bis dahin („Skiurlaub · 40 Tage“, am Tag selbst „Heute! 🎉“). Bei Serien zählt der nächste Termin, auf Wunsch auch die nächsten Geburts- & Festtage. Personen, Anzahl (1–10) und Ziel beim Antippen im visuellen Editor.
- **Packliste:** In den Stundenplan-Einstellungen gibt es „Mitbringen (je Wochentag)“, z. B. freitags Bücherei-Bücher. Zusammen mit den Hinweisen der Fächer ergibt das die Packliste – im Abend-Hinweis und neu auch in den Karten „Stundenplan“ (Ansicht Heute) und „Heute & Morgen“. Fällt eine Stunde aus, fällt auch ihr Hinweis weg; in Ferien, an Feiertagen und nach Schulschluss wird nichts angezeigt. Abschaltbar mit `show_packing: false`.
- **Zusammen mit HA Chat:** Ist die Integration HA Chat installiert, lässt sich bei jeder Person ein Empfänger in HA Chat wählen. Erinnerungen, Hinweise auf neue und geänderte Termine und der Abend-Hinweis zum Stundenplan kommen dann als Nachricht in HA Chat – zusätzlich oder mit „Nur über HA Chat“ statt der Push. In den Termin-Details teilt „💬 In HA Chat teilen“ einen Termin im Kanal „Home“. Ohne HA Chat ändert sich nichts.
- **Handbücher:** Countdown, Packliste und HA Chat in allen sechs Handbüchern beschrieben.

### English
- **Countdown card “Family planner – Countdown”** (`custom:familienkalender-countdown-card`): switch on “⏳ Show as countdown” in an event – the card counts the days until then (“Ski trip · 40 days”, “Today! 🎉” on the day itself). For recurring events the next occurrence counts; optionally the next birthdays & occasions too. People, number (1–10) and tap target in the visual editor.
- **Packing list:** the timetable settings have “Bring along (per weekday)”, e.g. library books on Fridays. Together with the subjects' notes this makes the packing list – in the evening notice and now also in the “Timetable” (today view) and “Today & tomorrow” cards. If a lesson is cancelled its note is left out; nothing is shown during holidays, on public holidays or after school. Can be switched off with `show_packing: false`.
- **Together with HA Chat:** if the HA Chat integration is installed, each person can get a recipient in HA Chat. Reminders, notices about new and changed events and the evening timetable notice then arrive as a message in HA Chat – in addition to the push, or instead of it with “Only via HA Chat”. In the event details, “💬 Share in HA Chat” posts an event to the “Home” channel. Without HA Chat nothing changes.
- **Manuals:** countdown, packing list and HA Chat described in all six manuals.

## 3.9.1 – 02.01.2027

### Behoben
- **Editor „Heute & Morgen“:** In der Personenauswahl stand ein Kästchen ohne Beschriftung. Jetzt erscheinen dort „Haushalt“ und „🎂 Geburts- & Festtage“ und lassen sich gezielt auswählen.
- **Karte „Heute & Morgen“:** Bei Haushaltsterminen fehlte der Name neben dem Farbpunkt, bei Geburtstagen stand ein leerer Punkt. Jetzt steht dort „Haushalt“, Geburtstage zeigen nur 🎂 und das Alter.
- **Stundenplan-Karte:** Eine ausfallende Stunde wird nicht mehr als „läuft gerade“ hervorgehoben. In langen Ferien (z. B. Sommerferien) zeigen „Heute“ und „Jetzt“ den ersten Schultag danach statt „Schule aus“.
- **Beide Editoren:** Leere Einträge in der Personen- bzw. Kinderauswahl werden nicht mehr gespeichert.

### English
- **“Today & tomorrow” editor:** the people list showed a checkbox without a label. It now lists “Household” and “🎂 Birthdays & occasions”, which can be selected.
- **“Today & tomorrow” card:** household events showed a colour dot without a name, birthdays an empty dot. Household events now say “Household”, birthdays show just 🎂 and the age.
- **Timetable card:** a cancelled lesson is no longer highlighted as running. During long holidays (e.g. summer) “today” and “now” show the first school day afterwards instead of “School's out”.
- **Both editors:** empty entries in the people/children list are no longer saved.

## 3.9.0 – 02.01.2027

### Neu
- **Stundenplan-Karte „Familienplaner – Stundenplan“** (`custom:familienkalender-timetable-card`) mit drei Ansichten: **Woche** (Raster in Fachfarben, heute und laufende Stunde hervorgehoben, A/B-Woche und Ferien als Hinweis), **Heute** (Liste mit Pausen, Ausfällen und Vertretungen; nach Schulschluss, am Wochenende und in den Ferien automatisch der nächste Schultag) und **Jetzt** (eine Zeile pro Kind: „jetzt Mathe bis 09:35 · danach Deutsch“, in der Pause „Pause · dann …“). Für ein oder mehrere Kinder, Raum und Lehrkraft ein-/ausblendbar.
- **Visueller Editor** für die Karten „Heute & Morgen“ und „Stundenplan“ – alle Einstellungen per Klick, Personen bzw. Kinder aus einer Auswahlliste.
- **Karte „Heute & Morgen“:** neue Einstellungen „Vergangene Termine ausblenden“, „Ort anzeigen“, „Namen anzeigen“ (sonst nur Farbpunkte vor dem Titel), „Nur Beginn-Uhrzeit“.
- **Beide Karten:** „Antippen öffnet“ ein Dashboard deiner Wahl, z. B. den großen Familienplaner.
- **Handbücher:** beide Karten in allen sechs Handbüchern beschrieben (Kapitel 5 und 12).

### English
- **Timetable card “Family planner – Timetable”** (`custom:familienkalender-timetable-card`) with three views: **week** (grid in subject colours, today and the current period highlighted, week A/B and holidays shown), **today** (list with breaks, cancellations and substitutions; after school, at weekends and in the holidays it switches to the next school day) and **now** (one line per child: “now Maths until 09:35 · next German”, during breaks “Break · then …”). For one or more children, room and teacher can be shown or hidden.
- **Visual editor** for the “Today & tomorrow” and “Timetable” cards – all settings by click, people/children from a list.
- **“Today & tomorrow” card:** new settings “hide past events”, “show location”, “show names” (otherwise colour dots before the title), “start time only”.
- **Both cards:** “tap opens” a dashboard of your choice, e.g. the full family planner.
- **Manuals:** both cards described in all six manuals (chapters 5 and 12).

## 3.8.0 – 02.01.2027

### Neu
- **Kleine Karte „Familienplaner – Heute & Morgen“** (`custom:familienkalender-today-card`): zeigt kompakt die Termine von heute und morgen mit Uhrzeit, Personen (Farbbalken und -punkte) und Ort, dazu Feiertage und Schulferien. Ganztägige Termine und Geburtstage (🎂 mit Alter) stehen oben, vergangene Termine werden abgeblendet, laufende hervorgehoben. Aktualisiert sich bei jeder Änderung und um Mitternacht von selbst, passt sich hell/dunkel an und ist in allen sechs Sprachen verfügbar. Optionen: `days` (1–7), `persons`, `title`, `show_holidays`.
- **Handbücher:** die neue Karte ist in allen sechs Handbüchern beschrieben (Kapitel 5).

### English
- **Small card “Family planner – Today & tomorrow”** (`custom:familienkalender-today-card`): a compact list of today's and tomorrow's events with time, people (colour bars and dots) and location, plus public and school holidays. All-day events and birthdays (🎂 with age) come first, past events are dimmed, running ones highlighted. Updates itself on every change and at midnight, follows light/dark mode and is available in all six languages. Options: `days` (1–7), `persons`, `title`, `show_holidays`.
- **Manuals:** the new card is described in all six manuals (chapter 5).

## 3.7.1 – 28.12.2026

### Behoben
- Beim Antippen von Personen (und anderen Auswahlen) in einem geöffneten Dialog flackerte das Fenster kurz. Der Dialog blendet jetzt nur noch beim Öffnen weich ein.

### English
- **Fixed:** dialogs briefly flickered when tapping people (or other choices) inside them. The fade-in now only runs when a dialog opens.

## 3.7.0 – 23.12.2026

### Neu
- **🎓 Stundenplan in DIN A5 drucken:** Im Druckdialog des Stundenplans gibt es jetzt die Formatwahl „A4 quer“ oder „A5 (halbe A4-Seite)“. Bei A5 wird der Stundenplan auf die obere Hälfte eines A4-Blatts (Hochformat) gedruckt, mit gestrichelter Schnittlinie in der Mitte. Bei mehreren Kindern kommen zwei Stundenpläne auf ein Blatt. Gilt für „Drucken“ und „PDF erstellen“; die Auswahl wird pro Gerät gemerkt.

### English
- **🎓 Print the timetable in A5:** the timetable print dialog now offers “A4 landscape” or “A5 (half an A4 page)”. With A5 the timetable is printed on the top half of an A4 sheet (portrait) with a dashed cutting line in the middle; with several children two timetables share one sheet. Works for “Print” and “Create PDF”; the choice is remembered per device.

## 3.6.0 – 15.12.2026

### Neu
- **🐰 Ostern:** Von Karfreitag bis Ostermontag hoppelt beim Öffnen des Kalenders ein Osterhase durchs Bild, setzt sich kurz und schaut sich um – dazu ein Regen aus bunten Ostereiern und Kirschblüten und der Gruß „Frohe Ostern“.
- **Kartenoption `animation_speed: slow | normal | fast`:** Tempo von Weihnachtsmann, Osterhase und Feuerwerk. Standard ist `slow` (langsamer als bisher).

### Geändert
- **🎅 Weihnachtsmann neu gestaltet:** Er fliegt mit Schlitten und zwei Rentieren in einem Bogen über den Bildschirm, winkt und zieht eine goldene Funkenspur hinter sich her; dazu Schneefall und der Gruß „Frohe Weihnachten“.
- Die Grüße erscheinen in der Sprache des Geräts.
- Wie bisher: bei jedem Öffnen, höchstens alle 2 Minuten, nicht nachts auf dem Wandtablet, die Bedienung bleibt möglich; abschalten mit `seasonal: false`.

### English
- **🐰 Easter:** from Good Friday to Easter Monday an Easter bunny hops across the screen when the calendar opens, sits down and looks around – with a shower of colourful eggs and cherry blossoms and an Easter greeting.
- **Card option `animation_speed: slow | normal | fast`:** speed of Santa, the Easter bunny and the fireworks. Default is `slow` (slower than before).
- **🎅 Santa redesigned:** he flies across the screen with sleigh and two reindeer, waves and leaves a golden sparkle trail; with snowfall and a Christmas greeting.
- Greetings appear in the device language. As before: each time the calendar opens, at most every 2 minutes, not at night on the wall tablet; switch off with `seasonal: false`.

## 3.5.0 – 15.12.2026

### Geändert
- **🎅🎆 Weihnachtsmann und Feuerwerk** erscheinen jetzt auch, wenn im Betriebssystem oder Browser „Bewegung reduzieren“ eingestellt ist. Das ist z. B. in Chrome unter Windows der Fall, wenn die Animationseffekte ausgeschaltet sind – bisher blieben beide dann unsichtbar. Wer das alte Verhalten möchte, setzt die Kartenoption `reduce_motion: true`. `seasonal: false` schaltet beide wie bisher ganz ab.
- Der Windows-Installer (`setup.cmd`) entfällt. Installiert und aktualisiert wird über den Home Assistant Marketplace.
- Programmcode aufgeräumt: Kommentare entfernt, die Karte lädt dadurch etwas schneller. Die Funktion ist unverändert.

### English
- **🎅🎆 Santa and the fireworks** now also appear when “Reduce motion” is set in the operating system or browser (e.g. Chrome on Windows with animation effects switched off – until now both stayed invisible there). For the previous behaviour, set the card option `reduce_motion: true`. `seasonal: false` still switches both off completely.
- The Windows installer (`setup.cmd`) has been dropped. Install and update via the Home Assistant Marketplace.
- Code cleanup: comments removed, so the card loads a little faster. No functional change.

## 3.4.0 – 13.12.2026

### Neu
- **📅 Abo aus einem Home-Assistant-Kalender:** Termine eines anderen Kalenders aus Home Assistant erscheinen im Familienplaner – z. B. Klassenarbeiten und Schultermine aus *Schulmanager Online*, ein Google-Kalender oder die Müllabfuhr aus *Waste Collection Schedule*. Auswahl unter *Konfigurieren → Kalender abonnieren → Neues Abo → Kalender aus Home Assistant*; Person, Erinnerung und Häufigkeit wie bei Link-Abos. Die Termine sind nur lesbar.
- **📄 Abo aus einer ICS-Datei:** Für Kalender, die sich nicht abonnieren lassen (z. B. Müllkalender zum Herunterladen): Datei im Einstellungsdialog hochladen (gespeichert unter `/config/familienkalender_abos/`) oder den Pfad einer Datei unter `/config`, `/share` oder `/media` angeben. Ändert sich die Datei, werden die Termine innerhalb von 15 Minuten aktualisiert; für ein neues Jahr einfach die neue Datei hochladen.
- Neue Abos fragen zuerst nach der Quelle: Link, Kalender aus Home Assistant oder ICS-Datei. Bestehende Abos bleiben unverändert.

### English
- **📅 Subscribe to a Home Assistant calendar:** events from another calendar in Home Assistant appear in the family planner – e.g. tests and school events from *Schulmanager Online*, a Google calendar or waste collection from *Waste Collection Schedule*. Read-only, with person, reminder and refresh interval like link subscriptions.
- **📄 Subscribe to an ICS file:** for calendars that cannot be subscribed to (e.g. a downloadable waste collection calendar): upload the file in the settings dialog (stored in `/config/familienkalender_abos/`) or enter the path of a file in `/config`, `/share` or `/media`. Changes to the file are picked up within 15 minutes.
- New subscriptions first ask for the source: link, Home Assistant calendar or ICS file. Existing subscriptions are unchanged.

## 3.3.0 – 12.12.2026

### Neu
- **🎆 Silvester und Neujahr:** Am 31. Dezember und 1. Januar gibt es beim Öffnen des Kalenders ein kurzes Feuerwerk mit dem Schriftzug „Happy New Year“ und dem neuen Jahr – auf Handy, PC und Wandtablet. Auf dem Wandtablet zusätzlich genau um Mitternacht (auch wenn es gerade gedimmt ist). Die Bedienung wird dabei nicht blockiert; bei „Bewegung reduzieren“ im Betriebssystem erscheint es nicht.

### Geändert
- **🎅 Weihnachtsmann:** erscheint vom 1. bis 26. Dezember jetzt bei jedem Öffnen des Kalenders statt nur einmal am Tag.
- Beide Animationen kommen höchstens alle 2 Minuten (z. B. beim schnellen Hin- und Herwechseln zwischen Apps). Abschalten wie bisher mit der Kartenoption `seasonal: false`.

### English
- **🎆 New Year's Eve and New Year's Day:** on 31 December and 1 January, a short firework display with “Happy New Year” and the new year appears when the calendar opens – on phone, PC and wall tablet. On the wall tablet also exactly at midnight (even when dimmed). It never blocks the calendar and is skipped when “reduce motion” is enabled.
- **🎅 Santa** now appears each time the calendar opens (1–26 December) instead of once a day.
- Both animations appear at most every 2 minutes. Switch off with the card option `seasonal: false`.

## 3.2.0 – 12.12.2026

### Neu
- **🎅 Weihnachtszeit:** Vom 1. bis 26. Dezember läuft beim Öffnen des Kalenders einmal am Tag der Weihnachtsmann mit seinem Sack durchs Bild, dazu ein paar Schneeflocken – auf Handy, PC und Wandtablet (dort nicht nachts). Die Bedienung wird dabei nicht blockiert. Bei „Bewegung reduzieren“ im Betriebssystem erscheint er nicht. Abschalten mit der Kartenoption `seasonal: false`.

### English
- **🎅 Christmas season:** from 1 to 26 December, Santa with his sack walks across the screen once a day when the calendar opens, with a few snowflakes – on phone, PC and wall tablet (not at night). It never blocks the calendar and is skipped when “reduce motion” is enabled. Switch off with the card option `seasonal: false`.

## 3.1.0 – 12.12.2026

### Neu
- **Österreich und Schweiz:** Feiertage für alle neun Bundesländer und alle 26 Kantone (offline berechnet) sowie Schulferien für Österreich und die Schweizer Kantone mit kantonsweit einheitlichen Ferien (BL, GE, GL, JU, LU, NE, NW, OW, SH, TI, UR, VD, ZG). Auswahl unter *Konfigurieren → Feiertage & Schulferien* („Land / Bundesland / Kanton“).
- **Push bei neuen und geänderten Terminen:** Trägt jemand anderes über die Karte einen Termin für dich ein oder ändert ihn, kommt eine Nachricht aufs Handy – „📅 Neu: Zahnarzt“ bzw. „✏️ Geändert: Zahnarzt“ mit Zeit, Personen und wer es war; bei verschobenen Terminen auch die alte Zeit. Mehrere Änderungen kurz hintereinander ergeben eine Nachricht. Wer selbst einträgt, bekommt nichts. Pro Person abschaltbar (*Konfigurieren → Personen*).
- **Kalender aufs Handy (Abo-Link):** Termine einer Person – oder aller – als Kalender-Abo im iPhone-, Google-/Android- oder Outlook-Kalender, nur zum Ansehen. Aus, bis du ihn unter *Konfigurieren → Kalender aufs Handy* einschaltest. Jeder Link enthält einen geheimen Schlüssel, lässt sich jederzeit erneuern oder abschalten und zeigt nur die Termine dieser Person (plus Haushalt und Geburtstage). Für unterwegs muss Home Assistant von außen erreichbar sein (z. B. Home Assistant Cloud).

### Hinweis zur Schweiz
- In der Schweiz legen manche Bezirke und Gemeinden zusätzliche oder andere Feiertage fest (z. B. katholische Gemeinden im Aargau, Bucheggberg SO, Le Landeron NE). Der Familienplaner zeigt die **Hauptregel des Kantons** nach der Übersicht des Bundesamts für Justiz – für einzelne Gemeinden kann ein Tag fehlen oder zu viel sein. Solche Tage am besten als jährlichen Termin eintragen.
- Schulferien gibt es nur für Kantone, deren Ferien im ganzen Kanton gleich sind. In den übrigen Kantonen (u. a. Zürich, Bern, Aargau, St. Gallen) legen Gemeinden oder Regionen die Ferien fest – dort werden keine Schulferien angezeigt.

### English
- **Austria and Switzerland:** public holidays for all nine Austrian states and all 26 Swiss cantons (calculated offline), plus school holidays for Austria and the Swiss cantons with canton-wide school holidays (BL, GE, GL, JU, LU, NE, NW, OW, SH, TI, UR, VD, ZG).
- **Push for new and changed events:** when someone else adds or changes an event for you on the card, you get “📅 New: Dentist” / “✏️ Changed: Dentist” with time, people and who did it. Can be switched off per person.
- **Calendar on your phone (subscription link):** a person's events – or everyone's – as a read-only subscription in the iPhone, Google/Android or Outlook calendar. Off until you switch it on; secret link per person that can be renewed or switched off at any time.
- **Note on Switzerland:** some districts and municipalities have additional or different public holidays. The calendar shows the canton's main rule (Federal Office of Justice overview); individual days may differ for some municipalities. Cantons where municipalities set the school holidays (e.g. Zurich, Bern, Aargau, St. Gallen) show no school holidays.

## 3.0.0 – 11.12.2026

### Neu
- **Drei neue Sprachen: Spanisch, Französisch und Italienisch** – in der Karte, in den Einstellungen, in Push-Nachrichten, Sprachansagen, der Stundenplan-Erinnerung, der Schnell-Eingabe und bei Fragen an den Sprachassistenten (Assist). Damit gibt es sechs Sprachen.
- **Feiertage für Spanien, Frankreich, Italien und Ungarn** (landesweite gesetzliche Feiertage, offline berechnet). Auswahl unter *Konfigurieren → Feiertage & Schulferien* („Land / Bundesland“). Schulferien gibt es weiterhin nur für deutsche Bundesländer.
- **Bedienungsanleitung in sechs Sprachen** (`docs/`), jeweils mit Bildern in der Sprache.
- Schnell-Eingabe: Zeitspannen wie „17-18:30“ ohne „Uhr“ und Zeiträume mit Monatsnamen auf Englisch und Ungarisch („Dec 24 - Jan 2“).
- Assist versteht mehr Formulierungen mit Tagesangabe („Wann beginnt morgen die Schule für Lena?“, „What does Lena have tomorrow?“).

### Geändert
- Geräte mit einer nicht unterstützten Sprache zeigen die Karte auf Englisch statt auf Deutsch.

### Behoben
- Schnell-Eingabe: „Volleyball Lena Di 17-18:30“ wurde als „Volleyball 17“ mit 18:30–19:30 Uhr erkannt.
- Assist: einige Fragen mit Tagesangabe am Ende wurden nicht erkannt.

### English
- **Three new languages: Spanish, French and Italian** – card, settings, push notifications, voice announcements, timetable reminder, quick add and Assist questions. Six languages in total.
- **Public holidays for Spain, France, Italy and Hungary** (national holidays, calculated offline). School holidays remain available for German federal states only.
- **User manuals in six languages** (`docs/`).
- Quick add: ranges like “17-18:30” and month-name date ranges in English and Hungarian (“Dec 24 - Jan 2”).
- Assist understands more phrasings with a day at the end; unsupported device languages now fall back to English.

## 2.6.0 – 11.12.2026

### Neu
- **Alle Treffer löschen:** Ab zwei Treffern zeigt die Suche den Knopf „Alle … löschen“ – z. B. um einen importierten Müllkalender auf einmal zu entfernen. Mit Sicherheitsabfrage (Suchbegriff, Zeitraum). Wiederkehrende Termine werden ganz gelöscht, Termine aus Kalender-Abos bleiben. „Rückgängig“ holt alles auf einmal zurück. Nur für Konten mit Löschrecht.

## 2.5.2 – 07.12.2026

### Behoben
- Nach dem Ändern einer Einstellung unter „Konfigurieren“ reagierte die Integration nicht mehr, bis Home Assistant neu gestartet wurde (Fehler seit 2.3.0: die Sensoren meldeten sich beim Neuladen falsch ab). Termine und Einstellungen waren nicht betroffen.
- Diagnose herunterladen funktioniert jetzt auch, wenn die Integration nicht geladen ist.

### Neu – Schutz vor Folgefehlern
- Fehler in Nebenfunktionen (Abos, Assist, Erinnerungen, Sicherung, Schulferien, Sensoren) legen den Kalender nicht mehr lahm – weder beim Start noch beim Neuladen. Termine und Stundenplan laufen weiter, der Fehler steht im Protokoll.
- Die Karte verbindet sich nach einem Neuladen der Integration oder einem Neustart von Home Assistant von selbst wieder.
- Neue automatische Prüfungen (Ordner `test/`, Workflow „Tests“): Einrichten, Neuladen mit jeder Einstellung und Entladen werden wie in Home Assistant durchgespielt; alle genutzten Home-Assistant-Schnittstellen werden mit dem Quellcode der neuesten Home-Assistant-Version abgeglichen – bei jeder Änderung und jede Woche.

## 2.5.1 – 06.12.2026

### Behoben
- 2.5.0 ließ sich in Home Assistant nicht laden („Invalid config“ / „Unable to import component“). Ursache war ein Programmierfehler in der Datenverwaltung. Termine und Einstellungen waren davon nicht betroffen.

## 2.5.0 – 06.12.2026

### Geändert
- Schulzeit in Wochen- und Tagesansicht als schmaler Streifen in der Farbe des Kindes am Rand der Tagesspalte statt als schraffierte Fläche – Termine bleiben voll lesbar. Am PC zeigt das Darüberfahren mit der Maus die genaue Zeit.
- Weniger Rechenlast: Kalender-Entitäten und Erinnerungen rechnen nur noch bei Änderungen bzw. einmal am Tag neu statt jede Minute (spürbar mit großen Abos).

### Neu
- Diagnose herunterladen (Geräte & Dienste → Familienplaner → ⋮) für Fehlermeldungen – nur technische Angaben, keine Termin-Inhalte, Namen oder Links.
- Hinweise unter Einstellungen → Reparaturen, wenn ein Kalender-Abo mehrmals nicht geladen werden kann oder die Schulferien seit über einer Woche nicht aktualisiert wurden.

## 2.4.1 – 06.12.2026

### Geändert
- Jedes Release enthält jetzt die Datei `familienkalender.zip`. Der Marketplace installiert daraus und kann so anzeigen, wie oft der Kalender heruntergeladen wurde. Am Kalender selbst ändert sich nichts.

## 2.4.0 – 01.12.2026

### Geändert
- Neuer Name: „Familienplaner – Kalender & Stundenplan“ (vorher „Familienkalender & Stundenplan“). Termine, Entitäten, Gerät und Einstellungen bleiben unverändert.

### Neu
- Warnung bei Überschneidungen: Hat eine der gewählten Personen zur selben Zeit schon einen Termin, erscheint beim Speichern ein Hinweis („Zurück“ / „Trotzdem speichern“). Serien werden ein Jahr im Voraus geprüft, Termine aus Abos zählen mit; ganztägige Termine lösen keine Warnung aus.

### Behoben
- Serien mit ausgewählten Wochentagen (z. B. „alle 2 Wochen Di und Do“, Schnell-Eingabe „jeden Di und Do“) konnten in Home Assistant nicht gespeichert werden („Speichern fehlgeschlagen“). Betraf die Versionen 2.1.0 bis 2.3.0.

## 2.3.0 – 01.12.2026

### Neu
- Schnell-Eingabe: Termine in einer Zeile eintragen, z. B. „Zahnarzt Max Di 15 Uhr“ oder „Volleyball Lena jeden Di und Do 17–18:30 Uhr @ Sporthalle“. Personen, Tag, Datum, Uhrzeit, Dauer, Wiederholung und Ort werden erkannt (Deutsch, Englisch, Ungarisch); die Vorschau zeigt das Ergebnis, das Formular ist danach ausgefüllt.
- Kalender abonnieren (Konfigurieren → Kalender abonnieren): fremde Kalender über ihren Link einbinden – Müllabfuhr, Schule, Verein, Google/iCloud. Nur lesend, automatisch aktualisiert, mit eigener Erinnerung je Abo; Serien vollständig aufgelöst (auch „jeden 2. Dienstag“); offline bleiben die letzten Termine sichtbar.
- Sensoren für Automationen: nächster Termin je Person, Termine heute/morgen, Schulbeginn und Schulschluss heute/morgen je Kind mit Stundenplan.
- Sprachassistent (Assist): Fragen wie „Was steht morgen an?“, „Wann hat Lena morgen Schluss?“, „Wann ist der nächste Elternabend?“ (de/en/hu).

### Behoben
- Stundenplan: Nach einer Hinweis-Meldung (z. B. „Verschoben – Rückgängig“) meldete der Kalender beim Klick auf 🎓 „Noch kein Stundenplan angelegt“, bis die Seite neu geladen wurde. Auch die Schulzeit-Blöcke verschwanden dann.
- Serie „jede Woche Di und Do“: Beim Bearbeiten stand „alle 2 Wochen“ im Formular – Speichern machte daraus ungewollt eine 14-tägige Serie.

## 2.2.1 – 29.11.2026

### Geändert
- Termin-Formular: Wird der Beginn geändert, springt das Ende mit – bei einem neuen Termin auf eine Stunde später, bei eigener Dauer (oder beim Bearbeiten) bleibt die Dauer erhalten. Auch das Enddatum zieht mit (z. B. über Mitternacht).

## 2.2.0 – 28.11.2026

### Neu
- Kernzeit: Wochen- und Tagesansicht zeigen standardmäßig 6–20 Uhr und passen ohne Scrollen auf den Bildschirm. Frühere oder spätere Termine erweitern die Ansicht automatisch. Einstellbar unter Konfigurieren → Ansicht (Kernzeit) oder pro Karte mit `day_start` / `day_end`.
- Monatsansicht: Termine (mit Uhrzeit, ganztägig, mehrtägig) per Ziehen auf einen anderen Tag verschieben – mit der Maus oder (Tablet/Handy) kurz gedrückt halten. Bei Serien wird gefragt: nur dieser Termin oder die ganze Serie.
- Wochen-/Tagesansicht: ganztägige Termine in der Zeile „ganzt.“ per Ziehen auf einen anderen Tag verschieben.

### Geändert
- Die Kartenoption `first_hour` entfällt (ersetzt durch die Kernzeit).

## 2.1.0 – 28.11.2026

### Neu
- Benutzerdefinierte Wiederholungen: „Alle 2 Wochen“ direkt wählbar, dazu „Benutzerdefiniert …“ mit „Alle [n] Tage/Wochen/Monate/Jahre“ und – bei Wochen – bestimmten Wochentagen (z. B. alle 2 Wochen Di + Do). Anzeige im Klartext.
- Neue Kategorie „🎂 Geburts- & Festtage“ (wie Haushalt): eigene Farbe, Filter, Kalender-Entität, Push-Empfänger und Sprachansage. Neue Termine darin werden automatisch ganztägig und jährlich; Tortensymbol vor dem Titel.
- ICS-Import/-Export mit Wochentagen (BYDAY): importierte Serien „Mo und Mi“ bleiben eine Serie.

### Behoben
- Beim Bearbeiten einer Serie „alle 2 Wochen“ (z. B. aus einem ICS-Import) ging der Abstand verloren und die Serie wurde wöchentlich.

## 2.0.1 – 27.11.2026

### Behoben
- Das Stundenplan-Symbol 🎓 fehlte im Wandtablet-Modus und bei aufgeklappter Seitenleiste. Es wird jetzt immer angezeigt; dafür rücken die Symbole in der Kopfzeile bei wenig Platz etwas zusammen.

## 2.0.0 – 26.11.2026 – Kalender und Stundenplan in einem

### Neu: Stundenplan
- Für jedes Kind (jede Person) ein eigener Stundenplan – frei einrichtbar direkt in der Karte (Symbol 🎓 bzw. Menü ⋮ → Stundenplan): Bezeichnung, eigenes Stundenraster (Uhrzeiten, Anzahl der Stunden, „Wie bei …“ für Geschwister), A/B-Wochen, Samstag.
- Fächer mit Farbe, Kürzel und Hinweis (z. B. „Sportsachen einpacken“); beim ersten Plan wird eine Liste üblicher Fächer in der eigenen Sprache angelegt.
- Stunden mit Raum und Lehrkraft; Pausen erscheinen automatisch.
- Ausfall und Vertretung für einzelne Tage, ohne den Plan zu ändern.
- Ferien und Feiertage erkennt der Plan selbst („unterrichtsfrei“).
- Schulzeit der Kinder als dezenter Block in der Wochen- und Tagesansicht (abschaltbar).
- Erinnerung am Vorabend per Push: Unterrichtszeit, Ausfälle, Hinweise der Fächer – Empfänger je Plan, Uhrzeit unter Konfigurieren → Stundenplan.
- Stundenplan drucken oder als PDF (bei A/B-Wochen beide Wochen auf einem Blatt, mehrere Kinder = mehrseitiges PDF).
- Neue Kartenoptionen `initial_view: timetable` und `timetable_person` für ein eigenes Stundenplan-Dashboard.
- Neuer Bereich „Stundenplan“ unter Konfigurieren. Alles auf Deutsch, Ungarisch, Englisch.

### Geändert
- Neuer Name: „Familienkalender & Stundenplan“. Bestehende Termine, Entitäten und Einstellungen bleiben unverändert.
- PDF-Dateien können jetzt mehrere Seiten haben.

## 1.8.0 – 26.11.2026

### Neu
- Kalenderblatt drucken oder als PDF (Menü ⋮ → „Drucken / PDF“): Monat oder Woche auf A4 quer, mit Personen-Legende, Feiertagen, Ferien, mehrtägigen Terminen als Balken und in der Wochenansicht Linien für Notizen. Personen wählbar, farbig oder schwarz-weiß (dann mit Kürzeln), Vorschau im Dialog.
- „Drucken“ öffnet im Browser am PC/Mac/iPad den Druckdialog mit den Netzwerkdruckern.
- „PDF erstellen“ funktioniert auch in der Handy-App und am Wandtablet: Das PDF wird in Home Assistant unter Medien › Familienkalender gespeichert (die letzten 10 bleiben), lässt sich öffnen oder per Push aufs Handy schicken (Link 24 Stunden gültig).
- Alles auf Deutsch, Ungarisch und Englisch; die Blätter entstehen ohne Internet.

## 1.7.2 – 24.11.2026

### Geändert
- Transparenz zum Internetzugriff: Der Kalender lädt nur die Schulferien aus dem Internet (OpenHolidays API, einmal täglich, übermittelt wird nur das Bundesland). Hinweis direkt am Schalter „Schulferien anzeigen“ (Einrichtung und Einstellungen), neuer Abschnitt „Datenschutz & Internetzugriff“ in README und Anleitung. Ausgeschaltet greift der Kalender selbst nicht auf das Internet zu.
- Formulierung „komplett lokal“ präzisiert: Termine bleiben in Home Assistant.

## 1.7.1 – 20.11.2026

### Neu
- Übersicht: Mülleimer rechts neben jedem Termin zum direkten Löschen – mit Sicherheitsabfrage (Titel, Datum und Uhrzeit; bei Serien „Nur diesen“ oder „Ganze Serie“) und „Rückgängig“. Nur für Konten mit Löschrecht sichtbar.
- Löschabfrage zeigt jetzt auch Datum und Uhrzeit des Termins.

### Geändert
- README: Installation über „Über Link hinzufügen“ im Marketplace.

## 1.7.0 – 20.11.2026

### Neu
- Bereit für den Home Assistant Marketplace (ab Home Assistant 2026.11): Installation und Updates direkt unter Einstellungen → Marketplace. Quelle: https://github.com/uh-si/familienkalender
- Manifest mit Dokumentation, Fehlermeldungen (Issue-Tracker), Verantwortlichem und Kategorie „Productivity & information → Calendars & todos“.

### Geändert
- Einstellungen → Bundesland: interne Auswahlwerte klein geschrieben (Vorgabe von Home Assistant für Übersetzungen). Gespeicherte Einstellungen bleiben gültig.
- Anleitung (PDF/TXT): Installation, Update und Deinstallation über den Marketplace; der Windows-Installer bleibt als Alternative.

## 1.6.2 – 20.11.2026

### Behoben
- Wandtablet-Modus: Bei ca. 1280 Pixel Breite (z. B. Lenovo Tab M11 quer) wurde der Knopf „Übersicht“ abgeschnitten. Die Uhr bleibt mittig; wird es eng, behalten die Knöpfe ihre volle Breite und die Uhr rückt etwas zur Seite.
- Tablets im Hochformat (normaler Modus): Der Titel schob sich unter die Ansichtsknöpfe. Er wird jetzt notfalls mit „…“ gekürzt, nichts überlappt mehr.

### Geändert
- Kopfzeile passt sich der Breite stufenweise an: „+ Termin“ wird zum runden „+“, Ansichtsknöpfe werden schmaler, der Monat wird abgekürzt („Nov. 2026“).
- Uhr im Wandtablet-Modus: zwischen ca. 1150 und 1500 Pixel Breite kurzes Datum neben der Uhr („Mo, 16. Nov.“), darüber wie bisher das lange Datum.
- Übersicht: Titel ohne Wochentag („16. Nov. 2026 – 15. Feb. 2027“), auf schmaleren Tablets zweizeilig.

## 1.6.1 – 20.11.2026

### Geändert
- Die Startdatei des Installers heißt jetzt „setup.cmd“ (bisher „Installieren.cmd“). Installation, Update und Deinstallation funktionieren unverändert per Doppelklick.
- Anleitung (PDF/TXT) entsprechend angepasst.

## 1.6.0 – 20.11.2026

### Neu
- Terminübersicht: neuer Knopf „Übersicht“ neben Monat/Woche/Tag. Liste aller Termine ab heute, nach Monaten und Tagen gruppiert. Zeitraum wählbar: 1 Monat, 3 Monate (Standard), 6 Monate oder 1 Jahr (maximal); mit ‹ › blättern, „Heute“ springt zurück. Personenfilter gelten, Antippen öffnet den Termin, Schulferien als grüne Zeile.
- Suche: Lupe in der Kopfzeile öffnet ein Suchfeld. Durchsucht Titel, Ort, Notiz und Personennamen, 12 Monate zurück und voraus. Treffer erscheinen beim Tippen (ab 2 Zeichen), getrennt nach kommenden und vergangenen Terminen, mit hervorgehobenem Suchbegriff. Unabhängig von Groß-/Kleinschreibung und Akzenten („fussball“ findet „Fußballtraining“). Serien erscheinen einmal mit dem nächsten Termin. Mehrere Wörter grenzen ein. Schließen mit ✕ oder Esc.
- Smartphone: Übersichts-Titel kompakt auf zwei Zeilen.
- Texte auf Deutsch, Ungarisch und Englisch.
- Anleitung (PDF/TXT): neue Abschnitte „Terminübersicht“ und „Termine suchen“.

## 1.5.0 – 19.11.2026

### Neu
- Mehrere aufeinanderfolgende Tage markieren, um einen mehrtägigen Termin anzulegen: PC: klicken und über die Tage ziehen oder Umschalt + Klick; Tablet/Smartphone: kurz gedrückt halten, dann ziehen (Wischen scrollt weiterhin). Funktioniert in der Monatsansicht (auch Smartphone) und über die Tagesköpfe der Wochenansicht. Anzeige „N Tage markiert ✕“ in der Personenleiste.
- „+ Termin“ übernimmt die Markierung: Formular ganztägig vom ersten bis zum letzten markierten Tag vorausgefüllt. Nach dem Speichern wird die Markierung aufgehoben.
- Texte auf Deutsch, Ungarisch und Englisch. Konten mit „Nur lesen“ markieren nicht.
- Anleitung (PDF/TXT): neuer Abschnitt „Mehrere Tage markieren“.

## 1.4.3 – 17.11.2026
Behoben (Ungarisch vollständig, keine deutschen Reste mehr)
- Kalender-Entitäten in Home Assistant: „Feiertage“, „Schulferien“, „Haushalt“ und der Gerätename werden jetzt übersetzt (Ünnepnapok, Iskolai szünetek, Háztartás, Családi naptár). Maßgeblich ist die Systemsprache von Home Assistant.
- Feiertags- und Ferien-Namen im HA-Kalender werden übersetzt; unbekannte Ferien-Namen der Ferien-Datenquelle erhalten in der Karte einen allgemeinen Namen statt Deutsch.
- Einstellungen: Bundesländer, Sprachnamen, Haushalt-Eintrag, Titel der Integration und Personen-Felder auf Ungarisch (bzw. Englisch).
- Erinnerungen/Sprachansagen auf Ungarisch: richtige Datumsendungen (1-jén, 2-án, 12-én, 18-án …), Uhrzeit gut vorlesbar („15 órakor“), Datum „nov. 20., szombat“.
- Karte: Erinnerungen in der Terminansicht grammatisch korrekt („30 perccel előtte“), Enddatum von Serien („2026. december 31-ig“), ungarische Anführungszeichen „…”, Wortwahl („Duplikálás“), Name in der Kartenauswahl („Családi naptár“).
- ICS-Export: Kalendername in der gewählten Sprache.
- Deutsch: Erinnerungen in der Terminansicht jetzt „zu Beginn, 30 Min. vorher“.

## 1.4.2 – 17.11.2026

### Geändert
- Aussehen wieder wie bis 1.4.0: Die Karte nutzt wieder die Farben des Home-Assistant-Themes einschließlich durchscheinender Hintergründe.
- Die deckende Darstellung aus 1.4.1 ist jetzt ein Schalter: Integration konfigurieren → Wandtablet-Modus → „Deckende Farben (gegen Grafikfehler)“. Standard: aus. Wirkt nur für Konten im Wandtablet-Modus.
- Erhalten bleiben aus 1.4.1: durchgehende Balken für mehrtägige Termine und Ferien, keine Grafikfilter beim Antippen auf Touch-Geräten, filterfreie Nachtabdunklung, Uhr zeichnet nur beim Minutenwechsel neu.

## 1.4.1 – 17.11.2026

### Behoben
- Wandtablets (z. B. Lenovo Tab M11 im Fully Kiosk Browser): hellere Kästchen bzw. Grafikfehler in allen Ansichten. Ursache sind Grafiktreiber mancher Android-Chips (Mali), die halbtransparente Flächen beim teilweisen Neuzeichnen doppelt auftragen. Die Karte rechnet jetzt alle Farben – auch die des Home-Assistant-Themes (Kartenhintergrund, Trennlinien, Zweit-Hintergrund) – beim Laden in deckende Farben um, verzichtet auf Grafikfilter und Deckkraft-Effekte und dunkelt nachts über eine einfache Fläche ab. Die Uhr im Wandtablet-Modus zeichnet nur noch beim Minutenwechsel neu.

### Geändert
- Mehrtägige und ganztägige Termine sowie Ferien werden in Monats- und Wochenansicht als durchgehende Balken über die Woche gezeichnet (statt Stück für Stück pro Tag).
- Anleitung (PDF/TXT): neuer Eintrag zu Grafikfehlern auf Wandtablets.

## 1.4.0 – 16.11.2026

### Neu
- Sprachansagen: Erinnerungen zusätzlich auf Lautsprechern (Mediaplayer, über die Sprachausgabe von Home Assistant) oder auf Alexa ansagen lassen (Integration „Alexa Devices“ mit „… Announce“-Entität sowie „Alexa Media Player“). Geräte pro Person wählbar, Sprache je Person (de/hu/en), einstellbare Ruhezeit, Testansage in den Einstellungen.
- Installer im Windows-11-Stil (abgerundete Ecken, Akzentfarbe, Statuszeile).
- Installer schließt sich nach erfolgreicher Installation, Aktualisierung oder Deinstallation automatisch (Meldung mit „OK“ bestätigen).
- Ausführliche Bedienungsanleitung als PDF (Familienkalender-Anleitung.pdf).
- Dieses Änderungsprotokoll liegt ab jetzt jedem Paket bei.

## 1.3.1 – 16.11.2026

### Neu
- Sprung-Kalender („Heute ▾“): roter Punkt an Tagen mit Terminen.

## 1.3.0 – 16.11.2026

### Neu
- Einzelnen Termin einer Serie ändern („Nur diesen Termin“ / „Ganze Serie“).
- Termine in Wochen-/Tagesansicht per Ziehen verschieben, Dauer am unteren Rand ändern (Raster 15 Minuten; auf Tablet/Handy kurz gedrückt halten).
- „Duplizieren“ im Termin.
- „Rückgängig“ nach Löschen und Verschieben.
- Geburtstage mit Alter (Geburtsjahr bei jährlichen Terminen).
- 🏠 Haushalt für Termine ohne bestimmte Person.
- Wandtablet-Modus pro Home-Assistant-Konto: Uhr und Datum mittig in der Kopfzeile, automatische Rückkehr zu „Heute“, nachts abgedunkelt (nicht auf dem Smartphone).
- Wöchentliche automatische ICS-Sicherung nach /config/familienkalender_backup/ics/.
Verbessert
- „Konfigurationsfehler“ beim Laden des Dashboards wird automatisch behoben.
- Code-Prüfung: Kleinere Fehler behoben (u. a. „Uhr“ bei mehrtägigen Terminen in Englisch/Ungarisch, Serien-Verknüpfung nach Neustart).

## 1.2.0 – 16.11.2026

### Neu
- Klick auf „Heute ▾“ öffnet einen Kalender zum Springen zu einem beliebigen Datum.

## 1.1.3 – 16.11.2026

### Geändert
- Kürzel der Personen mit zwei Buchstaben (z. B. „Pa“, „Ma“).

## 1.1.2 – 16.11.2026

### Behoben
- Karte wurde in der Kartenauswahl teils nicht gefunden: Sie wird jetzt automatisch als Dashboard-Ressource eingetragen.

## 1.1.1 – 16.11.2026

### Behoben
- Installer: Windows-Fehler 1219 („Mehrfache Verbindungen …“) bei bestehender Netzwerkverbindung zu Home Assistant.

## 1.1.0 – 16.11.2026

### Neu
- Dreisprachig: Deutsch, Ungarisch, Englisch – automatisch nach Gerätesprache.
- Karte für vorhandene Dashboards optimiert (eigenes Dashboard nur noch optional).

## 1.0.0 – 16.11.2026
- Erste Version: Monats-/Wochen-/Tagesansicht, bis zu 10 Personen mit Farben, gemeinsame Termine, Wiederholungen, Push-Erinnerungen, Feiertage und Schulferien, ICS-Import/-Export, Berechtigungen pro Konto, Windows-Installer.
