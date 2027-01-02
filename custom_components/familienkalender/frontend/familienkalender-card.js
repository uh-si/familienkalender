(() => {
const FK_CARD_VERSION = "4.0.0";

const cap1 = (x) => String(x).charAt(0).toLocaleUpperCase() + String(x).slice(1);
const frDay = (d) => (d === 1 ? "1er" : String(d));
const itDay = (d) => (d === 1 ? "1º" : String(d));
const itAl = (d) => (d === 8 || d === 11 ? "all'" : "al ");
const I18N = {
  de: {
    wd: ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"],
    wdLong: ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"],
    months: ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"],
    monthsShort: ["Jan.", "Feb.", "März", "Apr.", "Mai", "Juni", "Juli", "Aug.", "Sep.", "Okt.", "Nov.", "Dez."],
    monthTitle: (m, y) => `${m} ${y}`,
    longDate: (wd, d, m, y) => `${wd}, ${d}. ${m} ${y}`,
    shortDate: (wd, d, ms) => `${wd}, ${d}. ${ms}`,
    dayTitle: (d, m) => `${d}. ${m}`,
    span: (a, b, y) => `${a} – ${b} ${y}`,
    kw: (n) => `KW ${n}`,
    list: "Übersicht", listMonths: ["1 Monat", "3 Monate", "6 Monate", "1 Jahr"], listEmpty: "Keine Termine in diesem Zeitraum.",
    nEvents: (n) => n === 1 ? "1 Termin" : `${n} Termine`, listUntil: (d) => `bis ${d.getDate()}.${d.getMonth() + 1}.`,
    search: "Suchen", searchPh: "Termine suchen …", searchClose: "Suche schließen", searchMin: "Mindestens 2 Zeichen eingeben.",
    searchScope: "Durchsucht Titel, Ort, Notiz und Personen – 12 Monate zurück und voraus.",
    upcoming: "Kommende Termine", past: "Vergangene Termine", noHits: "Keine Treffer.", searching: "Suche …",
    rangeN: (n) => n === 1 ? "1 Tag markiert" : `${n} Tage markiert`, rangeClear: "Markierung aufheben",
    uhr: " Uhr", locale: "de-DE", q: (t) => `„${t}“`,
    household: "Haushalt", celebration: "Geburts- & Festtage", editQ: "Was möchtest du ändern?", editOnly: "Nur diesen Termin", editSeries: "Ganze Serie",
    occNote: "Nur dieser eine Termin wird geändert – die übrige Serie bleibt unverändert.", duplicate: "Duplizieren",
    undo: "Rückgängig", restored: "Wiederhergestellt", moved: "Termin verschoben", moveQ: "Wiederkehrenden Termin verschieben?",
    birthYear: "Geburtsjahr (optional – zeigt das Alter an)", cdShow: "Als Countdown anzeigen", cdShown: "Wird als Countdown angezeigt", cdHint: "Erscheint in der Countdown-Karte („Noch 12 Tage“).", chatShare: "In HA Chat teilen", chatShared: "In HA Chat geteilt", ttBring: "Mitbringen (je Wochentag)", ttBringPh: "z. B. Bücherei-Bücher", ttBringHint: "Kommt zusammen mit den Hinweisen der Fächer in die Packliste – am Vorabend und in den kleinen Karten, nur an Schultagen.", pack: "Packliste", turns: (n) => `wird ${n}`, dragHint: "Zum Verschieben gedrückt halten und ziehen", dragDayHint: "zum Verschieben auf einen anderen Tag ziehen",
    subFrom: (n) => `Aus dem abonnierten Kalender „${n}“`, subRo: "Nur lesen – Änderungen bitte im Original-Kalender.", subTip: (n) => `Abo „${n}“ – nur lesen`,
    today: "Heute", agTomorrow: "Morgen", agAllDay: "ganztags", jumpTitle: "Zu Datum springen", enterDate: "oder Datum eingeben:", month: "Monat", week: "Woche", day: "Tag", event: "Termin", newEvent: "Neuer Termin", editEvent: "Termin bearbeiten",
    prev: "Zurück", next: "Weiter", more: "Mehr", show: "Einblenden", hide: "Ausblenden",
    holidays: "Feiertage", ferien: "Ferien", readOnly: "Nur lesen", readOnlyTip: "Du kannst Termine ansehen, aber nicht ändern.",
    moreN: (n) => `+${n} weitere`, alldayShort: "ganzt.", alldayAgenda: "ganzer<br>Tag", alldayDetail: "ganztägig",
    noEvents: "Keine Termine", noEventsAdd: "Keine Termine – tippe auf ＋ für einen neuen.", recurring: "Wiederkehrend",
    confOne: (who, day, t, title, span, sub) => `<b>Überschneidung:</b> ${who.length ? who.join(" und ") + (who.length > 1 ? " haben" : " hat") : "Es gibt"} am ${day} um ${t} Uhr schon „${title}“ (${span} Uhr${sub ? `, Abo „${sub}“` : ""}).`,
    confMore: (n) => n === 1 ? "Dazu 1 weitere Überschneidung in der Serie." : `Dazu ${n} weitere Überschneidungen in der Serie.`,
    confN: (n) => `${n} Überschneidungen mit anderen Terminen.`, confBack: "Zurück", confSave: "Trotzdem speichern",
    whoTitle: "Für wen ist der Termin?", whoHint: "Tippe eine oder mehrere Personen an.", everyone: "Alle",
    qaPh: "Schnell eintragen, z. B. Zahnarzt Max Di 15 Uhr", qaLabel: "Schnell-Eingabe", qaGo: "Übernehmen und prüfen",
    qaOr: "oder Personen antippen", qaNoTitle: "Titel fehlt", qaNoWho: "Person wählen",
    qaEx: "Beispiele: „Zahnarzt Max Di 15 Uhr“ · „Volleyball Lena jeden Di und Do 17–18:30 Uhr“ · „Oma Geburtstag 12.3.“ · „Gelber Sack alle 2 Wochen Fr Haushalt“ · „Elternabend Papa Mama 8.12. 19:30 @ Schule“",
    cancel: "Abbrechen", cont: "Weiter", save: "Speichern", del: "Löschen", edit: "Bearbeiten", close: "Schließen",
    seriesNote: "↻ Wiederkehrender Termin – Änderungen gelten für die ganze Serie.", titlePh: "Titel, z. B. Zahnarzt",
    forWho: "Für", allDay: "Ganztägig", start: "Beginn", end: "Ende", repeat: "Wiederholung",
    untilTip: "Endet am (leer = unbegrenzt)", untilHint: "Rechts: Wiederholung endet am (leer = unbegrenzt)",
    freqs: ["Keine", "Täglich", "Wöchentlich", "Monatlich", "Jährlich"],
    rmodes: ["Keine", "Täglich", "Wöchentlich", "Alle 2 Wochen", "Monatlich", "Jährlich", "Benutzerdefiniert …"],
    everyPre: "Alle", units: { daily: "Tage", weekly: "Wochen", monthly: "Monate", yearly: "Jahre" },
    every: (n, f) => `Alle ${n} ${({ daily: "Tage", weekly: "Wochen", monthly: "Monate", yearly: "Jahre" })[f]}`, onDays: "An diesen Wochentagen",
    reminder: "Erinnerung (Push)", rem: ["Zum Beginn", "5 Min.", "15 Min.", "30 Min.", "1 Std.", "2 Std.", "1 Tag", "2 Tage", "1 Woche"], remOnDay: "Am Tag",
    remList: ["zu Beginn", "5 Min. vorher", "15 Min. vorher", "30 Min. vorher", "1 Std. vorher", "2 Std. vorher", "1 Tag vorher", "2 Tage vorher", "1 Woche vorher"], remListDay: "am Tag",
    until: (d) => `bis ${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}`,
    location: "Ort", notes: "Notiz", optional: "optional",
    bulkBtn: (n) => `Alle ${n} löschen`, bulkHits: (n) => n === 1 ? "1 Treffer" : `${n} Treffer`, bulkQ: (n) => `${n} Termine löschen?`,
    bulkInfo: (q) => `Alle Treffer der Suche „${q}“ werden gelöscht.`, bulkRange: (a, b) => `Zeitraum: ${a} – ${b}`,
    bulkSeries: (n) => n === 1 ? "Darunter 1 wiederkehrender Termin – er wird mit allen Wiederholungen gelöscht." : `Darunter ${n} wiederkehrende Termine – sie werden mit allen Wiederholungen gelöscht.`,
    bulkSkip: (n) => n === 1 ? "1 Abo-Termin bleibt erhalten (nur lesen)." : `${n} Abo-Termine bleiben erhalten (nur lesen).`,
    bulkUndoHint: "Direkt danach lässt sich alles mit „Rückgängig“ zurückholen.", bulkDo: (n) => `${n} Termine löschen`,
    bulkDone: (n) => n === 1 ? "1 Termin gelöscht" : `${n} Termine gelöscht`,
    delQ: "Termin löschen?", delRec: (t) => `„${t}“ ist ein wiederkehrender Termin.`, delFinal: (t) => `„${t}“ wird endgültig gelöscht.`,
    onlyThis: "Nur diesen", wholeSeries: "Ganze Serie",
    importTitle: "Termine importieren", importHint: "Wähle eine .ics-Datei (z. B. aus Google, Outlook oder Apple Kalender) und für wen die Termine eingetragen werden.",
    importBtn: "Importieren", importing: "Importiere…", importMenu: "Termine importieren (ICS)", exportMenu: "Termine exportieren (ICS)",
    exportTitle: "Termine exportieren", exportHint: "Erstellt eine .ics-Datei, die du in andere Kalender importieren kannst.", exportFrom: "Termine von", download: "Herunterladen",
    printMenu: "Drucken / PDF", printTitle: "Kalenderblatt drucken", printPeople: "Personen", printColor: "Farbe",
    printColors: ["Farbig", "Schwarz-weiß"], printFormat: "Format", printFormats: ["A4 quer", "A5 (halbe A4-Seite)"], printBtn: "Drucken", pdfBtn: "PDF erstellen", pdfBusy: "Erstelle PDF …",
    printLoading: "Vorschau wird erstellt …", pdfDone: "PDF gespeichert", pdfOpen: "PDF öffnen", pdfAgain: "Anderes Blatt",
    pdfSendTo: (n) => `An ${n} senden`, pdfSent: (n) => `An ${n} gesendet`, pdfNoPush: "Zum Versenden aufs Handy in den Einstellungen bei einer Person einen Benachrichtigungsdienst eintragen.",
    pdfStored: "Gespeichert in Home Assistant unter Medien › Familienkalender. Die letzten 10 Blätter bleiben erhalten.",
    pdfFail: "PDF konnte nicht erstellt werden", sendFail: "Senden fehlgeschlagen", printedOn: (d) => `Gedruckt am ${d}`,
    sheetWeek: (s, e) => s.getFullYear() !== e.getFullYear() ? `${s.getDate()}. ${I18N.de.months[s.getMonth()]} ${s.getFullYear()} – ${e.getDate()}. ${I18N.de.months[e.getMonth()]} ${e.getFullYear()}`
      : s.getMonth() !== e.getMonth() ? `${s.getDate()}. ${I18N.de.months[s.getMonth()]} – ${e.getDate()}. ${I18N.de.months[e.getMonth()]} ${e.getFullYear()}`
      : `${s.getDate()}.–${e.getDate()}. ${I18N.de.months[e.getMonth()]} ${e.getFullYear()}`,
    sheetDay: (d) => `${d.getDate()}.${d.getMonth() + 1}.`,
    tt: "Stundenplan", ttEmpty: "Noch kein Stundenplan angelegt.", ttEmptyHint: "Lege für jedes Kind einen eigenen Stundenplan an – mit eigenem Stundenraster und auf Wunsch mit A/B-Wochen. Ferien und Feiertage erkennt der Plan automatisch.",
    ttCreate: "Stundenplan anlegen", ttEdit: "Bearbeiten", ttDone: "Fertig", ttSettings: "Raster & Einstellungen", ttSubjects: "Fächer",
    ttEditHint: "Tippe auf eine Stunde, um sie zu ändern.", ttWeekN: (k) => `${k}-Woche`, ttBreak: (m) => `Pause · ${m} Min.`, ttFree: "unterrichtsfrei",
    ttCancel: "entfällt", ttSub: "Vertretung", ttSchoolLbl: "Schule", ttNewTitle: "Neuer Stundenplan", ttFor: "Für wen?",
    ttLabel: "Bezeichnung (optional)", ttLabelPh: "z. B. Klasse 7b · Goethe-Gymnasium", ttGrid: "Stundenraster",
    ttGridStd: "Übliches Raster (ab 8:00 Uhr, 45 Minuten)", ttGridCopy: (n) => `Wie bei ${n}`, ttGridHint: "Uhrzeiten und Anzahl der Stunden kannst du danach unter „Raster & Einstellungen“ anpassen.",
    ttAB: "A/B-Wochen (Unterricht wechselt wöchentlich)", ttSat: "Unterricht auch samstags",
    ttCellTitle: (wd, n, w) => `${wd}, ${n}. Stunde${w ? ` · ${w}` : ""}`, ttSubjName: "Fach", ttNone: "Kein Unterricht",
    ttEditSubjects: "Fächer bearbeiten", ttRoom: "Raum", ttTeacher: "Lehrkraft", ttBoth: "In A- und B-Woche gleich", ttPeriod: (n) => `${n}. Stunde`,
    ttAsPlanned: "Wie geplant", ttSetCancel: "Fällt aus", ttSetSub: "Vertretung / anderes Fach", ttChangeHint: "Gilt nur für diesen einen Tag – der Stundenplan selbst bleibt unverändert.",
    ttSubjHint: "Farbe, Name, Kürzel und ein Hinweis für die Erinnerung am Vorabend (z. B. „Sportsachen einpacken“).", ttColor: "Farbe",
    ttSubjShort: "Kürzel", ttSubjNotePh: "Hinweis (optional)", ttAddSubj: "Fach hinzufügen", ttAddPeriod: "Stunde hinzufügen", ttThisWeek: "Diese Woche ist eine",
    ttRemind: "Erinnerung am Vorabend an", ttRemindHint: "Push-Nachricht (oder Nachricht in HA Chat) am Abend vor jedem Schultag mit Unterrichtszeit, Ausfällen und der Packliste. Die Uhrzeit stellst du unter Konfigurieren → Stundenplan ein.",
    ttDelete: "Stundenplan löschen", ttDeleteQ: "Wirklich löschen? Nochmal tippen", ttSaveFail: "Speichern fehlgeschlagen", ttCreated: "Stundenplan angelegt – jetzt die Stunden eintragen",
    ttDeleted: "Stundenplan gelöscht", ttSheetTitle: (n) => `Stundenplan ${n}`, ttSlug: "Stundenplan", ttMoreSheets: (n) => `+ ${n} weiteres Blatt`, ttPrintWho: "Stundenpläne",
    ttDefaultSubjects: [["Deutsch", "D", "#e53935"], ["Mathematik", "M", "#1e88e5"], ["Englisch", "E", "#8e24aa"], ["Sport", "Sp", "#43a047", "Sportsachen einpacken"],
      ["Kunst", "Ku", "#fb8c00"], ["Musik", "Mu", "#f06292"], ["Sachunterricht", "SU", "#00897b"], ["Biologie", "Bio", "#7cb342"], ["Geschichte", "G", "#8d6e63"],
      ["Erdkunde", "Ek", "#26a69a"], ["Religion / Ethik", "Rel", "#5c6bc0"], ["Physik", "Ph", "#00acc1"], ["Chemie", "Ch", "#f9a825"], ["Französisch", "F", "#3949ab"],
      ["Latein", "L", "#6d4c41"], ["Informatik", "Inf", "#546e7a"]],
    errTitle: "Bitte einen Titel eingeben.", errPerson: "Bitte mindestens eine Person wählen.", errDate: "Bitte ein Datum wählen.", errFile: "Bitte eine Datei wählen.",
    created: "Termin erstellt", saved: "Termin gespeichert", deleted: "Termin gelöscht", imported: (n) => `${n} Termin(e) importiert`,
    loadFail: "Termine konnten nicht geladen werden", saveFail: "Speichern fehlgeschlagen", deleteFail: "Löschen fehlgeschlagen",
    importFail: "Import fehlgeschlagen", exportFail: "Export fehlgeschlagen",
    notSetup: "Die Integration „Familienkalender“ ist nicht eingerichtet oder nicht erreichbar.",
    srv: {
      unauthorized: "Dafür hast du keine Berechtigung. Bitte wende dich an den Admin.", title: "Bitte einen Titel angeben.",
      person: "Bitte mindestens eine Person wählen.", date: "Ungültiges Datum oder ungültige Uhrzeit.", recurrence: "Ungültige Wiederholung.",
      recurrence_end: "Die Wiederholung endet vor dem ersten Termin.", gone: "Der Termin existiert nicht mehr.", range: "Ungültiger Zeitraum.",
      not_setup: "Der Familienkalender ist nicht eingerichtet.", ics_invalid: "Das ist keine gültige ICS-Datei.",
      ics_too_big: "Die Datei ist zu groß (max. 3 MB).", ics_too_many: "Die Datei enthält zu viele Termine.", invalid: "Ungültige Eingabe.",
      birth_year: "Ungültiges Geburtsjahr.", chat: "HA Chat ist nicht erreichbar.",
      tt_invalid: "Ungültige Eingabe im Stundenplan.", tt_time: "Bitte das Stundenraster prüfen: Jede Stunde braucht Beginn und Ende, ohne Überschneidung.", tt_exists: "Für diese Person gibt es schon einen Stundenplan.",
      pdf_invalid: "Das PDF ist ungültig.", pdf_too_big: "Das PDF ist zu groß.", pdf_gone: "Das Kalenderblatt gibt es nicht mehr – bitte neu erstellen.",
      no_push: "Für diese Person ist keine Push-Benachrichtigung eingerichtet.", push_failed: "Senden fehlgeschlagen – ist die Companion-App eingerichtet?",
    },
  },
  en: {
    wd: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    wdLong: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    monthsShort: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    monthTitle: (m, y) => `${m} ${y}`,
    longDate: (wd, d, m, y) => `${wd}, ${d} ${m} ${y}`,
    shortDate: (wd, d, ms) => `${wd}, ${d} ${ms}`,
    dayTitle: (d, m) => `${d} ${m}`,
    span: (a, b, y) => `${a} – ${b} ${y}`,
    kw: (n) => `Week ${n}`,
    list: "Overview", listMonths: ["1 month", "3 months", "6 months", "1 year"], listEmpty: "No events in this period.",
    nEvents: (n) => n === 1 ? "1 event" : `${n} events`, listUntil: (d) => `until ${d.getDate()} ${I18N.en.monthsShort[d.getMonth()]}`,
    search: "Search", searchPh: "Search events …", searchClose: "Close search", searchMin: "Type at least 2 characters.",
    searchScope: "Searches title, location, notes and people – 12 months back and ahead.",
    upcoming: "Upcoming", past: "Past", noHits: "No matches.", searching: "Searching …",
    rangeN: (n) => n === 1 ? "1 day selected" : `${n} days selected`, rangeClear: "Clear selection",
    uhr: "", locale: "en-GB", q: (t) => `“${t}”`,
    household: "Household", celebration: "Birthdays & occasions", editQ: "What would you like to change?", editOnly: "Only this event", editSeries: "Whole series",
    occNote: "Only this one event will be changed – the rest of the series stays as it is.", duplicate: "Duplicate",
    undo: "Undo", restored: "Restored", moved: "Event moved", moveQ: "Move recurring event?",
    birthYear: "Year of birth (optional – shows the age)", cdShow: "Show as countdown", cdShown: "Shown as a countdown", cdHint: "Appears in the countdown card (“12 days to go”).", chatShare: "Share in HA Chat", chatShared: "Shared in HA Chat", ttBring: "Bring along (per weekday)", ttBringPh: "e.g. library books", ttBringHint: "Goes into the packing list together with the subjects' notes – the evening before and in the small cards, on school days only.", pack: "Packing list", turns: (n) => `turns ${n}`, dragHint: "Press and hold, then drag to move", dragDayHint: "drag to another day to move",
    subFrom: (n) => `From the subscribed calendar “${n}”`, subRo: "Read-only – please change it in the original calendar.", subTip: (n) => `Subscription “${n}” – read-only`,
    today: "Today", agTomorrow: "Tomorrow", agAllDay: "all day", jumpTitle: "Go to date", enterDate: "or enter a date:", month: "Month", week: "Week", day: "Day", event: "Event", newEvent: "New event", editEvent: "Edit event",
    prev: "Previous", next: "Next", more: "More", show: "Show", hide: "Hide",
    holidays: "Holidays", ferien: "School holidays", readOnly: "Read only", readOnlyTip: "You can view events but not change them.",
    moreN: (n) => `+${n} more`, alldayShort: "all day", alldayAgenda: "all<br>day", alldayDetail: "all day",
    noEvents: "No events", noEventsAdd: "No events – tap ＋ to add one.", recurring: "Recurring",
    confOne: (who, day, t, title, span, sub) => `<b>Overlap:</b> ${who.length ? who.join(" and ") + (who.length > 1 ? " already have" : " already has") : "There is already"} “${title}” on ${day} at ${t} (${span}${sub ? `, subscription “${sub}”` : ""}).`,
    confMore: (n) => n === 1 ? "Plus 1 more overlap in the series." : `Plus ${n} more overlaps in the series.`,
    confN: (n) => `${n} overlaps with other events.`, confBack: "Back", confSave: "Save anyway",
    whoTitle: "Who is this event for?", whoHint: "Tap one or more people.", everyone: "Everyone",
    qaPh: "Quick add, e.g. Dentist Max Tue 3pm", qaLabel: "Quick add", qaGo: "Apply and check",
    qaOr: "or tap people", qaNoTitle: "Title missing", qaNoWho: "Choose a person",
    qaEx: "Examples: “Dentist Max Tue 3pm” · “Volleyball Lena every Tuesday and Thursday 5–6:30pm” · “Grandma birthday March 12” · “Bins every other week Friday household” · “Parents evening Papa Mama Dec 8 7:30pm @ School”",
    cancel: "Cancel", cont: "Next", save: "Save", del: "Delete", edit: "Edit", close: "Close",
    seriesNote: "↻ Recurring event – changes apply to the whole series.", titlePh: "Title, e.g. Dentist",
    forWho: "For", allDay: "All day", start: "Start", end: "End", repeat: "Repeat",
    untilTip: "Ends on (empty = forever)", untilHint: "Right: repeat ends on (empty = forever)",
    freqs: ["None", "Daily", "Weekly", "Monthly", "Yearly"],
    rmodes: ["None", "Daily", "Weekly", "Every 2 weeks", "Monthly", "Yearly", "Custom …"],
    everyPre: "Every", units: { daily: "days", weekly: "weeks", monthly: "months", yearly: "years" },
    every: (n, f) => `Every ${n} ${({ daily: "days", weekly: "weeks", monthly: "months", yearly: "years" })[f]}`, onDays: "On these days",
    reminder: "Reminder (push)", rem: ["At start", "5 min", "15 min", "30 min", "1 hour", "2 hours", "1 day", "2 days", "1 week"], remOnDay: "On the day",
    remList: ["at start", "5 min before", "15 min before", "30 min before", "1 hour before", "2 hours before", "1 day before", "2 days before", "1 week before"], remListDay: "on the day",
    until: (d) => `until ${d.getDate()} ${I18N.en.months[d.getMonth()]} ${d.getFullYear()}`,
    location: "Location", notes: "Notes", optional: "optional",
    bulkBtn: (n) => `Delete all ${n}`, bulkHits: (n) => n === 1 ? "1 match" : `${n} matches`, bulkQ: (n) => `Delete ${n} events?`,
    bulkInfo: (q) => `All matches for “${q}” will be deleted.`, bulkRange: (a, b) => `Period: ${a} – ${b}`,
    bulkSeries: (n) => n === 1 ? "Includes 1 recurring event – it will be deleted with all its repeats." : `Includes ${n} recurring events – they will be deleted with all their repeats.`,
    bulkSkip: (n) => n === 1 ? "1 subscribed event stays (read-only)." : `${n} subscribed events stay (read-only).`,
    bulkUndoHint: "Right afterwards you can bring everything back with “Undo”.", bulkDo: (n) => `Delete ${n} events`,
    bulkDone: (n) => n === 1 ? "1 event deleted" : `${n} events deleted`,
    delQ: "Delete event?", delRec: (t) => `“${t}” is a recurring event.`, delFinal: (t) => `“${t}” will be permanently deleted.`,
    onlyThis: "Only this one", wholeSeries: "Whole series",
    importTitle: "Import events", importHint: "Choose an .ics file (e.g. from Google, Outlook or Apple Calendar) and who the events are for.",
    importBtn: "Import", importing: "Importing…", importMenu: "Import events (ICS)", exportMenu: "Export events (ICS)",
    exportTitle: "Export events", exportHint: "Creates an .ics file you can import into other calendars.", exportFrom: "Events of", download: "Download",
    printMenu: "Print / PDF", printTitle: "Print calendar sheet", printPeople: "People", printColor: "Colour",
    printColors: ["Colour", "Black & white"], printFormat: "Size", printFormats: ["A4 landscape", "A5 (half an A4 page)"], printBtn: "Print", pdfBtn: "Create PDF", pdfBusy: "Creating PDF …",
    printLoading: "Creating preview …", pdfDone: "PDF saved", pdfOpen: "Open PDF", pdfAgain: "Another sheet",
    pdfSendTo: (n) => `Send to ${n}`, pdfSent: (n) => `Sent to ${n}`, pdfNoPush: "To send it to a phone, add a notification service for a person in the settings.",
    pdfStored: "Saved in Home Assistant under Media › Familienkalender. The last 10 sheets are kept.",
    pdfFail: "Could not create the PDF", sendFail: "Sending failed", printedOn: (d) => `Printed on ${d}`,
    sheetWeek: (s, e) => s.getFullYear() !== e.getFullYear() ? `${s.getDate()} ${I18N.en.months[s.getMonth()]} ${s.getFullYear()} – ${e.getDate()} ${I18N.en.months[e.getMonth()]} ${e.getFullYear()}`
      : s.getMonth() !== e.getMonth() ? `${s.getDate()} ${I18N.en.months[s.getMonth()]} – ${e.getDate()} ${I18N.en.months[e.getMonth()]} ${e.getFullYear()}`
      : `${s.getDate()}–${e.getDate()} ${I18N.en.months[e.getMonth()]} ${e.getFullYear()}`,
    sheetDay: (d) => `${d.getDate()} ${I18N.en.monthsShort[d.getMonth()]}`,
    tt: "Timetable", ttEmpty: "No timetable yet.", ttEmptyHint: "Create a timetable for each child – with its own bell schedule and, if needed, A/B weeks. School and public holidays are recognised automatically.",
    ttCreate: "Create timetable", ttEdit: "Edit", ttDone: "Done", ttSettings: "Schedule & settings", ttSubjects: "Subjects",
    ttEditHint: "Tap a period to change it.", ttWeekN: (k) => `Week ${k}`, ttBreak: (m) => `Break · ${m} min`, ttFree: "no school",
    ttCancel: "cancelled", ttSub: "Substitute", ttSchoolLbl: "school", ttNewTitle: "New timetable", ttFor: "For whom?",
    ttLabel: "Label (optional)", ttLabelPh: "e.g. Year 7 · Hillside School", ttGrid: "Bell schedule",
    ttGridStd: "Typical schedule (from 8:00, 45 minutes)", ttGridCopy: (n) => `Same as ${n}`, ttGridHint: "You can adjust times and number of periods later under “Schedule & settings”.",
    ttAB: "A/B weeks (lessons alternate weekly)", ttSat: "Lessons on Saturdays too",
    ttCellTitle: (wd, n, w) => `${wd}, period ${n}${w ? ` · ${w}` : ""}`, ttSubjName: "Subject", ttNone: "No lesson",
    ttEditSubjects: "Edit subjects", ttRoom: "Room", ttTeacher: "Teacher", ttBoth: "Same in week A and B", ttPeriod: (n) => `Period ${n}`,
    ttAsPlanned: "As planned", ttSetCancel: "Cancelled", ttSetSub: "Substitute / other subject", ttChangeHint: "Applies to this one day only – the timetable itself stays the same.",
    ttSubjHint: "Colour, name, short name and a note for the evening reminder (e.g. “Bring PE kit”).", ttColor: "Colour",
    ttSubjShort: "Short", ttSubjNotePh: "Note (optional)", ttAddSubj: "Add subject", ttAddPeriod: "Add period", ttThisWeek: "This week is",
    ttRemind: "Evening reminder to", ttRemindHint: "Push notification (or HA Chat message) the evening before each school day with school hours, cancellations and the packing list. Set the time under Configure → Timetable.",
    ttDelete: "Delete timetable", ttDeleteQ: "Really delete? Tap again", ttSaveFail: "Saving failed", ttCreated: "Timetable created – now add the lessons",
    ttDeleted: "Timetable deleted", ttSheetTitle: (n) => `Timetable ${n}`, ttSlug: "Timetable", ttMoreSheets: (n) => `+ ${n} more sheet${n > 1 ? "s" : ""}`, ttPrintWho: "Timetables",
    ttDefaultSubjects: [["English", "En", "#e53935"], ["Maths", "Ma", "#1e88e5"], ["Science", "Sc", "#7cb342"], ["PE", "PE", "#43a047", "Bring PE kit"],
      ["Art", "Ar", "#fb8c00"], ["Music", "Mu", "#f06292"], ["History", "Hi", "#8d6e63"], ["Geography", "Gg", "#26a69a"], ["Religious Education", "RE", "#5c6bc0"],
      ["Computing", "Co", "#546e7a"], ["French", "Fr", "#3949ab"], ["Spanish", "Sp", "#f9a825"], ["German", "Ge", "#8e24aa"], ["Biology", "Bi", "#00897b"],
      ["Chemistry", "Ch", "#00acc1"], ["Physics", "Ph", "#6d4c41"]],
    errTitle: "Please enter a title.", errPerson: "Please choose at least one person.", errDate: "Please choose a date.", errFile: "Please choose a file.",
    created: "Event created", saved: "Event saved", deleted: "Event deleted", imported: (n) => `${n} event(s) imported`,
    loadFail: "Could not load events", saveFail: "Saving failed", deleteFail: "Deleting failed", importFail: "Import failed", exportFail: "Export failed",
    notSetup: "The “Family calendar” integration is not set up or not reachable.",
    srv: {
      unauthorized: "You don't have permission for this. Please contact the admin.", title: "Please enter a title.",
      person: "Please choose at least one person.", date: "Invalid date or time.", recurrence: "Invalid repeat setting.",
      recurrence_end: "The repeat ends before the first event.", gone: "This event no longer exists.", range: "Invalid time range.",
      not_setup: "The family calendar is not set up.", ics_invalid: "This is not a valid ICS file.",
      ics_too_big: "The file is too large (max. 3 MB).", ics_too_many: "The file contains too many events.", invalid: "Invalid input.",
      birth_year: "Invalid year of birth.", chat: "HA Chat is not available.",
      tt_invalid: "Invalid timetable input.", tt_time: "Please check the bell schedule: every period needs a start and an end, without overlaps.", tt_exists: "This person already has a timetable.",
      pdf_invalid: "The PDF is invalid.", pdf_too_big: "The PDF is too large.", pdf_gone: "This sheet no longer exists – please create it again.",
      no_push: "No push notification is set up for this person.", push_failed: "Sending failed – is the companion app set up?",
    },
  },
  hu: {
    wd: ["H", "K", "Sze", "Cs", "P", "Szo", "V"],
    wdLong: ["hétfő", "kedd", "szerda", "csütörtök", "péntek", "szombat", "vasárnap"],
    months: ["január", "február", "március", "április", "május", "június", "július", "augusztus", "szeptember", "október", "november", "december"],
    monthsShort: ["jan.", "febr.", "márc.", "ápr.", "máj.", "jún.", "júl.", "aug.", "szept.", "okt.", "nov.", "dec."],
    monthTitle: (m, y) => `${y}. ${m}`,
    longDate: (wd, d, m, y) => `${y}. ${m} ${d}., ${wd}`,
    shortDate: (wd, d, ms) => `${ms} ${d}., ${wd}`,
    dayTitle: (d, m) => `${m} ${d}.`,
    span: (a, b, y) => `${y}. ${a} – ${b}`,
    kw: (n) => `${n}. hét`,
    list: "Áttekintés", listMonths: ["1 hónap", "3 hónap", "6 hónap", "1 év"], listEmpty: "Ebben az időszakban nincs esemény.",
    nEvents: (n) => `${n} esemény`, listUntil: (d) => `${I18N.hu.monthsShort[d.getMonth()]} ${d.getDate()}-ig`,
    search: "Keresés", searchPh: "Események keresése …", searchClose: "Keresés bezárása", searchMin: "Írj be legalább 2 karaktert.",
    searchScope: "Cím, helyszín, megjegyzés és személyek – 12 hónapra visszamenőleg és előre.",
    upcoming: "Közelgő események", past: "Korábbi események", noHits: "Nincs találat.", searching: "Keresés …",
    rangeN: (n) => `${n} nap kijelölve`, rangeClear: "Kijelölés megszüntetése",
    uhr: "", locale: "hu-HU", q: (t) => `„${t}”`,
    household: "Háztartás", celebration: "Születésnapok és ünnepek", editQ: "Mit szeretnél módosítani?", editOnly: "Csak ezt az eseményt", editSeries: "Teljes sorozat",
    occNote: "Csak ez az egy esemény módosul – a sorozat többi része változatlan marad.", duplicate: "Duplikálás",
    undo: "Visszavonás", restored: "Visszaállítva", moved: "Esemény áthelyezve", moveQ: "Áthelyezed az ismétlődő eseményt?",
    birthYear: "Születési év (nem kötelező – mutatja az életkort)", cdShow: "Visszaszámlálásként mutatva", cdShown: "Visszaszámlálásként jelenik meg", cdHint: "Megjelenik a visszaszámláló kártyán („Még 12 nap”).", chatShare: "Megosztás a HA Chatben", chatShared: "Megosztva a HA Chatben", ttBring: "Vinni kell (naponként)", ttBringPh: "pl. könyvtári könyvek", ttBringHint: "A tantárgyak megjegyzéseivel együtt bekerül a csomagolási listába – előző este és a kis kártyákon, csak tanítási napokon.", pack: "Csomagolási lista", turns: (n) => `${n} éves lesz`, dragHint: "Tartsd lenyomva, majd húzd az áthelyezéshez", dragDayHint: "húzd egy másik napra az áthelyezéshez",
    subFrom: (n) => `Az előfizetett „${n}” naptárból`, subRo: "Csak olvasható – a módosítást az eredeti naptárban végezd.", subTip: (n) => `„${n}” előfizetés – csak olvasható`,
    today: "Ma", agTomorrow: "Holnap", agAllDay: "egész nap", jumpTitle: "Ugrás dátumra", enterDate: "vagy add meg a dátumot:", month: "Hónap", week: "Hét", day: "Nap", event: "Esemény", newEvent: "Új esemény", editEvent: "Esemény szerkesztése",
    prev: "Előző", next: "Következő", more: "Továbbiak", show: "Megjelenítés", hide: "Elrejtés",
    holidays: "Ünnepnapok", ferien: "Iskolai szünet", readOnly: "Csak olvasás", readOnlyTip: "Az eseményeket megtekintheted, de nem módosíthatod.",
    moreN: (n) => `+${n} további`, alldayShort: "egész nap", alldayAgenda: "egész<br>nap", alldayDetail: "egész napos",
    noEvents: "Nincs esemény", noEventsAdd: "Nincs esemény – koppints a ＋ gombra új hozzáadásához.", recurring: "Ismétlődő",
    confOne: (who, day, t, title, span, sub) => `<b>Ütközés:</b> ${who.length ? who.join(" és ") + " számára" : ""} ${day} ${t}-kor már van egy esemény: „${title}” (${span}${sub ? `, „${sub}” előfizetés` : ""}).`,
    confMore: (n) => `A sorozatban további ${n} ütközés van.`,
    confN: (n) => `${n} ütközés más eseményekkel.`, confBack: "Vissza", confSave: "Mentés mégis",
    whoTitle: "Kinek szól az esemény?", whoHint: "Válassz ki egy vagy több személyt.", everyone: "Mindenki",
    qaPh: "Gyors bevitel, pl. Fogorvos Max holnap 15 órakor", qaLabel: "Gyors bevitel", qaGo: "Átvétel és ellenőrzés",
    qaOr: "vagy koppints a személyekre", qaNoTitle: "Hiányzik a cím", qaNoWho: "Válassz személyt",
    qaEx: "Példák: „Fogorvos Max holnap 15 órakor” · „Röplabda Lena minden kedden és csütörtökön 17–18 óra” · „Nagyi születésnapja március 12” · „Szemét kéthetente pénteken Háztartás” · „Szülői értekezlet Papa Mama dec. 8 19:30 @ Iskola”",
    cancel: "Mégse", cont: "Tovább", save: "Mentés", del: "Törlés", edit: "Szerkesztés", close: "Bezárás",
    seriesNote: "↻ Ismétlődő esemény – a módosítások az egész sorozatra vonatkoznak.", titlePh: "Cím, pl. Fogorvos",
    forWho: "Kinek", allDay: "Egész napos", start: "Kezdés", end: "Befejezés", repeat: "Ismétlés",
    untilTip: "Vége (üres = korlátlan)", untilHint: "Jobb oldalt: az ismétlés vége (üres = korlátlan)",
    freqs: ["Nincs", "Naponta", "Hetente", "Havonta", "Évente"],
    rmodes: ["Nincs", "Naponta", "Hetente", "Kéthetente", "Havonta", "Évente", "Egyéni …"],
    everyPre: "", units: { daily: "naponta", weekly: "hetente", monthly: "havonta", yearly: "évente" },
    every: (n, f) => `${n} ${({ daily: "naponta", weekly: "hetente", monthly: "havonta", yearly: "évente" })[f]}`, onDays: "Ezeken a napokon",
    reminder: "Emlékeztető (push)", rem: ["Kezdéskor", "5 perc", "15 perc", "30 perc", "1 óra", "2 óra", "1 nap", "2 nap", "1 hét"], remOnDay: "Az adott napon",
    remList: ["kezdéskor", "5 perccel előtte", "15 perccel előtte", "30 perccel előtte", "1 órával előtte", "2 órával előtte", "1 nappal előtte", "2 nappal előtte", "1 héttel előtte"], remListDay: "az adott napon",
    until: (d) => `${d.getFullYear()}. ${I18N.hu.months[d.getMonth()]} ${d.getDate()}-ig`,
    location: "Helyszín", notes: "Megjegyzés", optional: "nem kötelező",
    bulkBtn: (n) => `Összes törlése (${n})`, bulkHits: (n) => `${n} találat`, bulkQ: (n) => `${n} esemény törlése?`,
    bulkInfo: (q) => `Minden találat törlődik ehhez a kereséshez: „${q}”.`, bulkRange: (a, b) => `Időszak: ${a} – ${b}`,
    bulkSeries: (n) => `Ebből ${n} ismétlődő esemény – minden ismétlésével együtt törlődik.`,
    bulkSkip: (n) => `${n} előfizetett esemény megmarad (csak olvasható).`,
    bulkUndoHint: "Közvetlenül utána minden visszaállítható a „Visszavonás” gombbal.", bulkDo: (n) => `${n} esemény törlése`,
    bulkDone: (n) => `${n} esemény törölve`,
    delQ: "Törlöd az eseményt?", delRec: (t) => `„${t}” egy ismétlődő esemény.`, delFinal: (t) => `„${t}” véglegesen törlődik.`,
    onlyThis: "Csak ezt", wholeSeries: "Teljes sorozat",
    importTitle: "Események importálása", importHint: "Válassz egy .ics fájlt (pl. Google, Outlook vagy Apple Naptárból), és add meg, kinek szólnak az események.",
    importBtn: "Importálás", importing: "Importálás…", importMenu: "Események importálása (ICS)", exportMenu: "Események exportálása (ICS)",
    exportTitle: "Események exportálása", exportHint: "Létrehoz egy .ics fájlt, amelyet más naptárakba importálhatsz.", exportFrom: "Kinek az eseményei", download: "Letöltés",
    printMenu: "Nyomtatás / PDF", printTitle: "Naptárlap nyomtatása", printPeople: "Személyek", printColor: "Szín",
    printColors: ["Színes", "Fekete-fehér"], printFormat: "Formátum", printFormats: ["A4 fekvő", "A5 (fél A4-es oldal)"], printBtn: "Nyomtatás", pdfBtn: "PDF készítése", pdfBusy: "PDF készül …",
    printLoading: "Előnézet készül …", pdfDone: "PDF elmentve", pdfOpen: "PDF megnyitása", pdfAgain: "Másik lap",
    pdfSendTo: (n) => `Küldés neki: ${n}`, pdfSent: (n) => `Elküldve neki: ${n}`, pdfNoPush: "Ha telefonra szeretnéd küldeni, a beállításokban adj meg egy értesítési szolgáltatást valamelyik személynél.",
    pdfStored: "Elmentve a Home Assistantban: Média › Familienkalender. Az utolsó 10 lap megmarad.",
    pdfFail: "Nem sikerült a PDF-et elkészíteni", sendFail: "A küldés nem sikerült", printedOn: (d) => `Nyomtatva: ${d}`,
    sheetWeek: (s, e) => s.getFullYear() !== e.getFullYear() ? `${s.getFullYear()}. ${I18N.hu.months[s.getMonth()]} ${s.getDate()}. – ${e.getFullYear()}. ${I18N.hu.months[e.getMonth()]} ${e.getDate()}.`
      : s.getMonth() !== e.getMonth() ? `${s.getFullYear()}. ${I18N.hu.months[s.getMonth()]} ${s.getDate()}. – ${I18N.hu.months[e.getMonth()]} ${e.getDate()}.`
      : `${s.getFullYear()}. ${I18N.hu.months[s.getMonth()]} ${s.getDate()}–${e.getDate()}.`,
    sheetDay: (d) => `${I18N.hu.monthsShort[d.getMonth()]} ${d.getDate()}.`,
    tt: "Órarend", ttEmpty: "Még nincs órarend.", ttEmptyHint: "Hozz létre minden gyereknek saját órarendet – saját csengetési renddel, igény szerint A/B hetekkel. A szüneteket és ünnepnapokat az órarend magától felismeri.",
    ttCreate: "Órarend létrehozása", ttEdit: "Szerkesztés", ttDone: "Kész", ttSettings: "Csengetési rend és beállítások", ttSubjects: "Tantárgyak",
    ttEditHint: "Koppints egy órára a módosításhoz.", ttWeekN: (k) => `${k}-hét`, ttBreak: (m) => `Szünet · ${m} perc`, ttFree: "tanítási szünet",
    ttCancel: "elmarad", ttSub: "Helyettesítés", ttSchoolLbl: "iskola", ttNewTitle: "Új órarend", ttFor: "Kinek?",
    ttLabel: "Megnevezés (nem kötelező)", ttLabelPh: "pl. 7.b · Petőfi Gimnázium", ttGrid: "Csengetési rend",
    ttGridStd: "Szokásos rend (8:00-tól, 45 perc)", ttGridCopy: (n) => `Mint ${n} órarendje`, ttGridHint: "Az időpontokat és az órák számát később a „Csengetési rend és beállítások” alatt módosíthatod.",
    ttAB: "A/B hetek (hetente váltakozó órák)", ttSat: "Szombaton is van tanítás",
    ttCellTitle: (wd, n, w) => `${wd}, ${n}. óra${w ? ` · ${w}` : ""}`, ttSubjName: "Tantárgy", ttNone: "Nincs óra",
    ttEditSubjects: "Tantárgyak szerkesztése", ttRoom: "Terem", ttTeacher: "Tanár", ttBoth: "A és B héten ugyanaz", ttPeriod: (n) => `${n}. óra`,
    ttAsPlanned: "A terv szerint", ttSetCancel: "Elmarad", ttSetSub: "Helyettesítés / más tantárgy", ttChangeHint: "Csak erre az egy napra vonatkozik – maga az órarend nem változik.",
    ttSubjHint: "Szín, név, rövidítés és egy megjegyzés az előző esti emlékeztetőhöz (pl. „Tornafelszerelés bepakolása”).", ttColor: "Szín",
    ttSubjShort: "Rövidítés", ttSubjNotePh: "Megjegyzés (nem kötelező)", ttAddSubj: "Tantárgy hozzáadása", ttAddPeriod: "Óra hozzáadása", ttThisWeek: "Ez a hét:",
    ttRemind: "Előző esti emlékeztető címzettjei", ttRemindHint: "Push-értesítés (vagy HA Chat üzenet) minden tanítási nap előtti estén a tanítási idővel, elmaradó órákkal és a csomagolási listával. Az időpontot a Konfigurálás → Órarend alatt állíthatod be.",
    ttDelete: "Órarend törlése", ttDeleteQ: "Biztosan törlöd? Koppints újra", ttSaveFail: "A mentés nem sikerült", ttCreated: "Órarend létrehozva – most add meg az órákat",
    ttDeleted: "Órarend törölve", ttSheetTitle: (n) => `${n} órarendje`, ttSlug: "Orarend", ttMoreSheets: (n) => `+ ${n} további lap`, ttPrintWho: "Órarendek",
    ttDefaultSubjects: [["Magyar nyelv és irodalom", "Magyar", "#e53935"], ["Matematika", "Mat", "#1e88e5"], ["Angol", "Ang", "#8e24aa"], ["Testnevelés", "Tesi", "#43a047", "Tornafelszerelés bepakolása"],
      ["Rajz és vizuális kultúra", "Rajz", "#fb8c00"], ["Ének-zene", "Ének", "#f06292"], ["Környezetismeret", "Körny", "#00897b"], ["Biológia", "Bio", "#7cb342"], ["Történelem", "Tört", "#8d6e63"],
      ["Földrajz", "Föld", "#26a69a"], ["Hit- és erkölcstan / Etika", "Etika", "#5c6bc0"], ["Fizika", "Fiz", "#00acc1"], ["Kémia", "Kém", "#f9a825"], ["Német", "Német", "#3949ab"],
      ["Digitális kultúra", "Digi", "#546e7a"], ["Technika", "Tech", "#6d4c41"]],
    errTitle: "Adj meg egy címet.", errPerson: "Válassz ki legalább egy személyt.", errDate: "Válassz dátumot.", errFile: "Válassz egy fájlt.",
    created: "Esemény létrehozva", saved: "Esemény mentve", deleted: "Esemény törölve", imported: (n) => `${n} esemény importálva`,
    loadFail: "Az eseményeket nem sikerült betölteni", saveFail: "A mentés nem sikerült", deleteFail: "A törlés nem sikerült",
    importFail: "Az importálás nem sikerült", exportFail: "Az exportálás nem sikerült",
    notSetup: "A „Családi naptár” integráció nincs beállítva vagy nem érhető el.",
    srv: {
      unauthorized: "Ehhez nincs jogosultságod. Fordulj az adminisztrátorhoz.", title: "Adj meg egy címet.",
      person: "Válassz ki legalább egy személyt.", date: "Érvénytelen dátum vagy időpont.", recurrence: "Érvénytelen ismétlés.",
      recurrence_end: "Az ismétlés az első esemény előtt ér véget.", gone: "Ez az esemény már nem létezik.", range: "Érvénytelen időszak.",
      not_setup: "A családi naptár nincs beállítva.", ics_invalid: "Ez nem érvényes ICS fájl.",
      ics_too_big: "A fájl túl nagy (max. 3 MB).", ics_too_many: "A fájl túl sok eseményt tartalmaz.", invalid: "Érvénytelen adat.",
      birth_year: "Érvénytelen születési év.", chat: "A HA Chat nem érhető el.",
      tt_invalid: "Érvénytelen adat az órarendben.", tt_time: "Ellenőrizd a csengetési rendet: minden órának legyen kezdete és vége, átfedés nélkül.", tt_exists: "Ennek a személynek már van órarendje.",
      pdf_invalid: "A PDF érvénytelen.", pdf_too_big: "A PDF túl nagy.", pdf_gone: "Ez a naptárlap már nem létezik – készítsd el újra.",
      no_push: "Ennél a személynél nincs beállítva push-értesítés.", push_failed: "A küldés nem sikerült – be van állítva a társalkalmazás?",
    },
  },
  es: {
    wd: ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"],
    wdLong: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"],
    months: ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"],
    monthsShort: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sept", "oct", "nov", "dic"],
    monthTitle: (m, y) => `${cap1(m)} de ${y}`,
    longDate: (wd, d, m, y) => `${wd}, ${d} de ${m} de ${y}`,
    shortDate: (wd, d, ms) => `${wd} ${d} ${ms}`,
    dayTitle: (d, m) => `${d} de ${m}`,
    span: (a, b, y) => `${cap1(a)} – ${b} ${y}`,
    kw: (n) => `Sem. ${n}`,
    list: "Resumen", listMonths: ["1 mes", "3 meses", "6 meses", "1 año"], listEmpty: "No hay eventos en este periodo.",
    nEvents: (n) => n === 1 ? "1 evento" : `${n} eventos`, listUntil: (d) => `hasta el ${d.getDate()} ${I18N.es.monthsShort[d.getMonth()]}`,
    search: "Buscar", searchPh: "Buscar eventos…", searchClose: "Cerrar búsqueda", searchMin: "Escribe al menos 2 caracteres.",
    searchScope: "Busca en el título, el lugar, las notas y las personas, 12 meses hacia atrás y hacia delante.",
    upcoming: "Próximos eventos", past: "Eventos pasados", noHits: "No hay resultados.", searching: "Buscando…",
    rangeN: (n) => n === 1 ? "1 día seleccionado" : `${n} días seleccionados`, rangeClear: "Quitar selección",
    uhr: "", locale: "es-ES", q: (t) => `«${t}»`,
    household: "Hogar", celebration: "Cumpleaños y celebraciones", editQ: "¿Qué quieres modificar?", editOnly: "Solo este evento", editSeries: "Toda la serie",
    occNote: "Solo se modificará este evento; el resto de la serie no cambia.", duplicate: "Duplicar",
    undo: "Deshacer", restored: "Restaurado", moved: "Evento movido", moveQ: "¿Mover el evento periódico?",
    birthYear: "Año de nacimiento (opcional; muestra la edad)", cdShow: "Mostrar como cuenta atrás", cdShown: "Se muestra como cuenta atrás", cdHint: "Aparece en la tarjeta de cuenta atrás («Faltan 12 días»).", chatShare: "Compartir en HA Chat", chatShared: "Compartido en HA Chat", ttBring: "Llevar (por día de la semana)", ttBringPh: "p. ej. libros de la biblioteca", ttBringHint: "Se añade a la lista de cosas que llevar junto con las notas de las asignaturas: la tarde anterior y en las tarjetas pequeñas, solo en días de clase.", pack: "Cosas que llevar", turns: (n) => n === 1 ? "cumple 1 año" : `cumple ${n} años`, dragHint: "Mantén pulsado y arrastra para mover", dragDayHint: "arrastra a otro día para mover",
    subFrom: (n) => `Del calendario suscrito «${n}»`, subRo: "Solo lectura: haz los cambios en el calendario original.", subTip: (n) => `Suscripción «${n}», solo lectura`,
    today: "Hoy", agTomorrow: "Mañana", agAllDay: "todo el día", jumpTitle: "Ir a una fecha", enterDate: "o introduce una fecha:", month: "Mes", week: "Semana", day: "Día", event: "Evento", newEvent: "Nuevo evento", editEvent: "Editar evento",
    prev: "Anterior", next: "Siguiente", more: "Más", show: "Mostrar", hide: "Ocultar",
    holidays: "Festivos", ferien: "Vacaciones escolares", readOnly: "Solo lectura", readOnlyTip: "Puedes ver los eventos, pero no modificarlos.",
    moreN: (n) => `+${n} más`, alldayShort: "todo el día", alldayAgenda: "todo<br>el día", alldayDetail: "todo el día",
    noEvents: "No hay eventos", noEventsAdd: "No hay eventos: toca ＋ para añadir uno.", recurring: "Periódico",
    confOne: (who, day, t, title, span, sub) => `<b>Coincidencia:</b> ${who.length ? who.join(" y ") + (who.length > 1 ? " ya tienen" : " ya tiene") : "Ya hay"} «${title}» el ${day.toLowerCase()} a las ${t} (${span}${sub ? `, suscripción «${sub}»` : ""}).`,
    confMore: (n) => n === 1 ? "Además, 1 coincidencia más en la serie." : `Además, ${n} coincidencias más en la serie.`,
    confN: (n) => `${n} coincidencias con otros eventos.`, confBack: "Volver", confSave: "Guardar de todos modos",
    whoTitle: "¿Para quién es el evento?", whoHint: "Toca una o varias personas.", everyone: "Todos",
    qaPh: "Entrada rápida, p. ej. Dentista Max martes 15:00", qaLabel: "Entrada rápida", qaGo: "Aplicar y revisar",
    qaOr: "o toca las personas", qaNoTitle: "Falta el título", qaNoWho: "Elige una persona",
    qaEx: "Ejemplos: «Dentista Max martes a las 15» · «Voleibol Lena todos los martes y jueves de 17 a 18:30» · «Cumpleaños de la abuela 12 de marzo» · «Basura cada dos semanas el viernes Hogar» · «Reunión de padres Papá Mamá 8 de diciembre a las 19:30 @ Colegio»",
    cancel: "Cancelar", cont: "Siguiente", save: "Guardar", del: "Eliminar", edit: "Editar", close: "Cerrar",
    seriesNote: "↻ Evento periódico: los cambios se aplican a toda la serie.", titlePh: "Título, p. ej. Dentista",
    forWho: "Para", allDay: "Todo el día", start: "Inicio", end: "Fin", repeat: "Repetir",
    untilTip: "Termina el (vacío = sin fin)", untilHint: "A la derecha: la repetición termina el (vacío = sin fin)",
    freqs: ["Nunca", "Cada día", "Cada semana", "Cada mes", "Cada año"],
    rmodes: ["Nunca", "Cada día", "Cada semana", "Cada 2 semanas", "Cada mes", "Cada año", "Personalizado…"],
    everyPre: "Cada", units: { daily: "días", weekly: "semanas", monthly: "meses", yearly: "años" },
    every: (n, f) => `Cada ${n} ${({ daily: "días", weekly: "semanas", monthly: "meses", yearly: "años" })[f]}`, onDays: "Estos días",
    reminder: "Recordatorio (push)", rem: ["Al empezar", "5 min", "15 min", "30 min", "1 hora", "2 horas", "1 día", "2 días", "1 semana"], remOnDay: "El mismo día",
    remList: ["al empezar", "5 min antes", "15 min antes", "30 min antes", "1 hora antes", "2 horas antes", "1 día antes", "2 días antes", "1 semana antes"], remListDay: "el mismo día",
    until: (d) => `hasta el ${d.getDate()} de ${I18N.es.months[d.getMonth()]} de ${d.getFullYear()}`,
    location: "Lugar", notes: "Notas", optional: "opcional",
    bulkBtn: (n) => `Eliminar los ${n}`, bulkHits: (n) => n === 1 ? "1 resultado" : `${n} resultados`, bulkQ: (n) => `¿Eliminar ${n} eventos?`,
    bulkInfo: (q) => `Se eliminarán todos los resultados de la búsqueda «${q}».`, bulkRange: (a, b) => `Periodo: ${a} – ${b}`,
    bulkSeries: (n) => n === 1 ? "Incluye 1 evento periódico: se eliminará con todas sus repeticiones." : `Incluye ${n} eventos periódicos: se eliminarán con todas sus repeticiones.`,
    bulkSkip: (n) => n === 1 ? "1 evento suscrito se mantiene (solo lectura)." : `${n} eventos suscritos se mantienen (solo lectura).`,
    bulkUndoHint: "Justo después puedes recuperarlo todo con «Deshacer».", bulkDo: (n) => `Eliminar ${n} eventos`,
    bulkDone: (n) => n === 1 ? "1 evento eliminado" : `${n} eventos eliminados`,
    delQ: "¿Eliminar el evento?", delRec: (t) => `«${t}» es un evento periódico.`, delFinal: (t) => `«${t}» se eliminará definitivamente.`,
    onlyThis: "Solo este", wholeSeries: "Toda la serie",
    importTitle: "Importar eventos", importHint: "Elige un archivo .ics (p. ej., de Google, Outlook o Calendario de Apple) y para quién son los eventos.",
    importBtn: "Importar", importing: "Importando…", importMenu: "Importar eventos (ICS)", exportMenu: "Exportar eventos (ICS)",
    exportTitle: "Exportar eventos", exportHint: "Crea un archivo .ics que puedes importar en otros calendarios.", exportFrom: "Eventos de", download: "Descargar",
    printMenu: "Imprimir / PDF", printTitle: "Imprimir hoja de calendario", printPeople: "Personas", printColor: "Color",
    printColors: ["Color", "Blanco y negro"], printFormat: "Formato", printFormats: ["A4 horizontal", "A5 (media hoja A4)"], printBtn: "Imprimir", pdfBtn: "Crear PDF", pdfBusy: "Creando PDF…",
    printLoading: "Creando vista previa…", pdfDone: "PDF guardado", pdfOpen: "Abrir PDF", pdfAgain: "Otra hoja",
    pdfSendTo: (n) => `Enviar a ${n}`, pdfSent: (n) => `Enviado a ${n}`, pdfNoPush: "Para enviarlo a un móvil, configura un servicio de notificaciones para una persona en los ajustes.",
    pdfStored: "Guardado en Home Assistant en Multimedia › Familienkalender. Se conservan las 10 últimas hojas.",
    pdfFail: "No se ha podido crear el PDF", sendFail: "Error al enviar", printedOn: (d) => `Impreso el ${d}`,
    sheetWeek: (s, e) => s.getFullYear() !== e.getFullYear() ? `${s.getDate()} de ${I18N.es.months[s.getMonth()]} de ${s.getFullYear()} – ${e.getDate()} de ${I18N.es.months[e.getMonth()]} de ${e.getFullYear()}`
      : s.getMonth() !== e.getMonth() ? `${s.getDate()} de ${I18N.es.months[s.getMonth()]} – ${e.getDate()} de ${I18N.es.months[e.getMonth()]} de ${e.getFullYear()}`
      : `${s.getDate()}–${e.getDate()} de ${I18N.es.months[e.getMonth()]} de ${e.getFullYear()}`,
    sheetDay: (d) => `${d.getDate()} ${I18N.es.monthsShort[d.getMonth()]}`,
    tt: "Horario", ttEmpty: "Todavía no hay ningún horario.", ttEmptyHint: "Crea un horario para cada niño, con sus propias horas de clase y, si hace falta, semanas A/B. Las vacaciones escolares y los festivos se reconocen automáticamente.",
    ttCreate: "Crear horario", ttEdit: "Editar", ttDone: "Listo", ttSettings: "Horas y ajustes", ttSubjects: "Asignaturas",
    ttEditHint: "Toca una clase para modificarla.", ttWeekN: (k) => `Semana ${k}`, ttBreak: (m) => `Recreo · ${m} min`, ttFree: "sin clase",
    ttCancel: "no hay clase", ttSub: "Sustitución", ttSchoolLbl: "colegio", ttNewTitle: "Nuevo horario", ttFor: "¿Para quién?",
    ttLabel: "Etiqueta (opcional)", ttLabelPh: "p. ej. 1.º ESO · Colegio San José", ttGrid: "Horas de clase",
    ttGridStd: "Horario habitual (desde las 8:00, 45 minutos)", ttGridCopy: (n) => `Igual que ${n}`, ttGridHint: "Las horas y el número de clases se pueden ajustar después en «Horas y ajustes».",
    ttAB: "Semanas A/B (las clases cambian cada semana)", ttSat: "También hay clase los sábados",
    ttCellTitle: (wd, n, w) => `${wd}, ${n}.ª hora${w ? ` · ${w}` : ""}`, ttSubjName: "Asignatura", ttNone: "Sin clase",
    ttEditSubjects: "Editar asignaturas", ttRoom: "Aula", ttTeacher: "Profesor/a", ttBoth: "Igual en las semanas A y B", ttPeriod: (n) => `${n}.ª hora`,
    ttAsPlanned: "Según el horario", ttSetCancel: "No hay clase", ttSetSub: "Sustitución / otra asignatura", ttChangeHint: "Solo se aplica a este día; el horario no cambia.",
    ttSubjHint: "Color, nombre, abreviatura y una nota para el recordatorio de la tarde anterior (p. ej., «Traer la ropa de deporte»).", ttColor: "Color",
    ttSubjShort: "Abrev.", ttSubjNotePh: "Nota (opcional)", ttAddSubj: "Añadir asignatura", ttAddPeriod: "Añadir clase", ttThisWeek: "Semana actual",
    ttRemind: "Recordatorio de la tarde anterior para", ttRemindHint: "Notificación push (o mensaje en HA Chat) la tarde antes de cada día de clase con el horario, las clases canceladas y las cosas que llevar. La hora se define en Configurar → Horario escolar.",
    ttDelete: "Eliminar horario", ttDeleteQ: "¿Seguro? Vuelve a tocar", ttSaveFail: "Error al guardar", ttCreated: "Horario creado: ahora añade las clases",
    ttDeleted: "Horario eliminado", ttSheetTitle: (n) => `Horario de ${n}`, ttSlug: "Horario", ttMoreSheets: (n) => n === 1 ? "+ 1 hoja más" : `+ ${n} hojas más`, ttPrintWho: "Horarios",
    ttDefaultSubjects: [["Lengua", "Len", "#e53935"], ["Matemáticas", "Mat", "#1e88e5"], ["Inglés", "Ing", "#8e24aa"], ["Educación Física", "EF", "#43a047", "Traer la ropa de deporte"],
      ["Ciencias Naturales", "CN", "#7cb342"], ["Ciencias Sociales", "CS", "#8d6e63"], ["Plástica", "Plá", "#fb8c00"], ["Música", "Mús", "#f06292"], ["Religión / Valores", "Rel", "#5c6bc0"],
      ["Tecnología", "Tec", "#546e7a"], ["Francés", "Fra", "#3949ab"], ["Alemán", "Ale", "#f9a825"], ["Biología y Geología", "ByG", "#00897b"],
      ["Física y Química", "FyQ", "#00acc1"], ["Geografía e Historia", "GeH", "#26a69a"], ["Informática", "Inf", "#6d4c41"]],
    errTitle: "Introduce un título.", errPerson: "Elige al menos una persona.", errDate: "Elige una fecha.", errFile: "Elige un archivo.",
    created: "Evento creado", saved: "Evento guardado", deleted: "Evento eliminado", imported: (n) => n === 1 ? "1 evento importado" : `${n} eventos importados`,
    loadFail: "No se han podido cargar los eventos", saveFail: "Error al guardar", deleteFail: "Error al eliminar", importFail: "Error al importar", exportFail: "Error al exportar",
    notSetup: "La integración «Familienkalender» no está configurada o no está disponible.",
    srv: {
      unauthorized: "No tienes permiso para hacer esto. Ponte en contacto con el administrador.", title: "Introduce un título.",
      person: "Elige al menos una persona.", date: "Fecha u hora no válida.", recurrence: "Ajuste de repetición no válido.",
      recurrence_end: "La repetición termina antes del primer evento.", gone: "Este evento ya no existe.", range: "Intervalo de tiempo no válido.",
      not_setup: "El calendario familiar no está configurado.", ics_invalid: "No es un archivo ICS válido.",
      ics_too_big: "El archivo es demasiado grande (máx. 3 MB).", ics_too_many: "El archivo contiene demasiados eventos.", invalid: "Entrada no válida.",
      birth_year: "Año de nacimiento no válido.", chat: "HA Chat no está disponible.",
      tt_invalid: "Datos del horario no válidos.", tt_time: "Revisa las horas de clase: cada clase necesita inicio y fin, sin solaparse.", tt_exists: "Esta persona ya tiene un horario.",
      pdf_invalid: "El PDF no es válido.", pdf_too_big: "El PDF es demasiado grande.", pdf_gone: "Esta hoja ya no existe: vuelve a crearla.",
      no_push: "No hay ninguna notificación push configurada para esta persona.", push_failed: "Error al enviar: ¿está configurada la aplicación complementaria?",
    },
  },
  fr: {
    wd: ["Lun.", "Mar.", "Mer.", "Jeu.", "Ven.", "Sam.", "Dim."],
    wdLong: ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"],
    months: ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"],
    monthsShort: ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."],
    monthTitle: (m, y) => `${cap1(m)} ${y}`,
    longDate: (wd, d, m, y) => `${wd} ${frDay(d)} ${m} ${y}`,
    shortDate: (wd, d, ms) => `${wd} ${frDay(d)} ${ms}`,
    dayTitle: (d, m) => `${frDay(d)} ${m}`,
    span: (a, b, y) => `${cap1(a)} – ${b} ${y}`,
    kw: (n) => `Sem. ${n}`,
    list: "Planning", listMonths: ["1 mois", "3 mois", "6 mois", "1 an"], listEmpty: "Aucun événement sur cette période.",
    nEvents: (n) => n < 2 ? `${n} événement` : `${n} événements`, listUntil: (d) => `jusqu'au ${frDay(d.getDate())} ${I18N.fr.monthsShort[d.getMonth()]}`,
    search: "Rechercher", searchPh: "Rechercher des événements…", searchClose: "Fermer la recherche", searchMin: "Saisissez au moins 2 caractères.",
    searchScope: "Recherche dans le titre, le lieu, les notes et les personnes, 12 mois en arrière et en avant.",
    upcoming: "Événements à venir", past: "Événements passés", noHits: "Aucun résultat.", searching: "Recherche…",
    rangeN: (n) => n < 2 ? `${n} jour sélectionné` : `${n} jours sélectionnés`, rangeClear: "Annuler la sélection",
    uhr: "", locale: "fr-FR", q: (t) => `« ${t} »`,
    household: "Foyer", celebration: "Anniversaires et fêtes", editQ: "Que voulez-vous modifier ?", editOnly: "Cet événement uniquement", editSeries: "Toute la série",
    occNote: "Seul cet événement sera modifié ; le reste de la série ne change pas.", duplicate: "Dupliquer",
    undo: "Annuler", restored: "Restauré", moved: "Événement déplacé", moveQ: "Déplacer l'événement récurrent ?",
    birthYear: "Année de naissance (facultatif, affiche l'âge)", cdShow: "Afficher en compte à rebours", cdShown: "Affiché en compte à rebours", cdHint: "Apparaît dans la carte compte à rebours (« Encore 12 jours »).", chatShare: "Partager dans HA Chat", chatShared: "Partagé dans HA Chat", ttBring: "À apporter (par jour)", ttBringPh: "p. ex. livres de la bibliothèque", ttBringHint: "S'ajoute à la liste des affaires avec les notes des matières – la veille et dans les petites cartes, uniquement les jours d'école.", pack: "Affaires à prendre", turns: (n) => n < 2 ? `aura ${n} an` : `aura ${n} ans`, dragHint: "Maintenez appuyé puis faites glisser pour déplacer", dragDayHint: "faites glisser vers un autre jour pour déplacer",
    subFrom: (n) => `Du calendrier abonné « ${n} »`, subRo: "Lecture seule : modifiez-le dans le calendrier d'origine.", subTip: (n) => `Abonnement « ${n} » – lecture seule`,
    today: "Aujourd'hui", agTomorrow: "Demain", agAllDay: "journée", jumpTitle: "Aller à une date", enterDate: "ou saisissez une date :", month: "Mois", week: "Semaine", day: "Jour", event: "Événement", newEvent: "Nouvel événement", editEvent: "Modifier l'événement",
    prev: "Précédent", next: "Suivant", more: "Plus", show: "Afficher", hide: "Masquer",
    holidays: "Jours fériés", ferien: "Vacances scolaires", readOnly: "Lecture seule", readOnlyTip: "Vous pouvez voir les événements, mais pas les modifier.",
    moreN: (n) => `+${n} autre${n > 1 ? "s" : ""}`, alldayShort: "journée", alldayAgenda: "toute la<br>journée", alldayDetail: "toute la journée",
    noEvents: "Aucun événement", noEventsAdd: "Aucun événement – touchez ＋ pour en ajouter un.", recurring: "Récurrent",
    confOne: (who, day, t, title, span, sub) => `<b>Chevauchement :</b> ${who.length ? who.join(" et ") + (who.length > 1 ? " ont déjà" : " a déjà") : "Il y a déjà"} « ${title} » le ${day.toLowerCase()} à ${t} (${span}${sub ? `, abonnement « ${sub} »` : ""}).`,
    confMore: (n) => n === 1 ? "Et 1 autre chevauchement dans la série." : `Et ${n} autres chevauchements dans la série.`,
    confN: (n) => `${n} chevauchements avec d'autres événements.`, confBack: "Retour", confSave: "Enregistrer quand même",
    whoTitle: "Pour qui est cet événement ?", whoHint: "Touchez une ou plusieurs personnes.", everyone: "Tout le monde",
    qaPh: "Saisie rapide, p. ex. Dentiste Max mardi 15h", qaLabel: "Saisie rapide", qaGo: "Appliquer et vérifier",
    qaOr: "ou touchez les personnes", qaNoTitle: "Titre manquant", qaNoWho: "Choisissez une personne",
    qaEx: "Exemples : « Dentiste Max mardi 15h » · « Volley Lena tous les mardis et jeudis de 17h à 18h30 » · « Anniversaire de Mamie 12 mars » · « Poubelles toutes les deux semaines vendredi Foyer » · « Réunion parents Papa Maman 8 décembre 19h30 @ École »",
    cancel: "Annuler", cont: "Suivant", save: "Enregistrer", del: "Supprimer", edit: "Modifier", close: "Fermer",
    seriesNote: "↻ Événement récurrent : les modifications s'appliquent à toute la série.", titlePh: "Titre, p. ex. Dentiste",
    forWho: "Pour", allDay: "Toute la journée", start: "Début", end: "Fin", repeat: "Répéter",
    untilTip: "Se termine le (vide = sans fin)", untilHint: "À droite : la répétition se termine le (vide = sans fin)",
    freqs: ["Jamais", "Tous les jours", "Toutes les semaines", "Tous les mois", "Tous les ans"],
    rmodes: ["Jamais", "Tous les jours", "Toutes les semaines", "Toutes les 2 semaines", "Tous les mois", "Tous les ans", "Personnalisé…"],
    everyPre: "Tous les", units: { daily: "jours", weekly: "semaines", monthly: "mois", yearly: "ans" },
    every: (n, f) => f === "weekly" ? `Toutes les ${n} semaines` : `Tous les ${n} ${({ daily: "jours", monthly: "mois", yearly: "ans" })[f]}`, onDays: "Ces jours-là",
    reminder: "Rappel (push)", rem: ["Au début", "5 min", "15 min", "30 min", "1 heure", "2 heures", "1 jour", "2 jours", "1 semaine"], remOnDay: "Le jour même",
    remList: ["au début", "5 min avant", "15 min avant", "30 min avant", "1 heure avant", "2 heures avant", "1 jour avant", "2 jours avant", "1 semaine avant"], remListDay: "le jour même",
    until: (d) => `jusqu'au ${frDay(d.getDate())} ${I18N.fr.months[d.getMonth()]} ${d.getFullYear()}`,
    location: "Lieu", notes: "Notes", optional: "facultatif",
    bulkBtn: (n) => `Supprimer les ${n}`, bulkHits: (n) => n < 2 ? `${n} résultat` : `${n} résultats`, bulkQ: (n) => `Supprimer ${n} événements ?`,
    bulkInfo: (q) => `Tous les résultats de la recherche « ${q} » seront supprimés.`, bulkRange: (a, b) => `Période : ${a} – ${b}`,
    bulkSeries: (n) => n === 1 ? "Dont 1 événement récurrent : il sera supprimé avec toutes ses répétitions." : `Dont ${n} événements récurrents : ils seront supprimés avec toutes leurs répétitions.`,
    bulkSkip: (n) => n === 1 ? "1 événement d'abonnement est conservé (lecture seule)." : `${n} événements d'abonnement sont conservés (lecture seule).`,
    bulkUndoHint: "Juste après, vous pouvez tout récupérer avec « Annuler ».", bulkDo: (n) => `Supprimer ${n} événements`,
    bulkDone: (n) => n < 2 ? `${n} événement supprimé` : `${n} événements supprimés`,
    delQ: "Supprimer l'événement ?", delRec: (t) => `« ${t} » est un événement récurrent.`, delFinal: (t) => `« ${t} » sera supprimé définitivement.`,
    onlyThis: "Celui-ci uniquement", wholeSeries: "Toute la série",
    importTitle: "Importer des événements", importHint: "Choisissez un fichier .ics (p. ex. de Google, Outlook ou Calendrier Apple) et pour qui sont les événements.",
    importBtn: "Importer", importing: "Importation…", importMenu: "Importer des événements (ICS)", exportMenu: "Exporter des événements (ICS)",
    exportTitle: "Exporter des événements", exportHint: "Crée un fichier .ics que vous pouvez importer dans d'autres calendriers.", exportFrom: "Événements de", download: "Télécharger",
    printMenu: "Imprimer / PDF", printTitle: "Imprimer une feuille de calendrier", printPeople: "Personnes", printColor: "Couleur",
    printColors: ["Couleur", "Noir et blanc"], printFormat: "Format", printFormats: ["A4 paysage", "A5 (demi-page A4)"], printBtn: "Imprimer", pdfBtn: "Créer un PDF", pdfBusy: "Création du PDF…",
    printLoading: "Création de l'aperçu…", pdfDone: "PDF enregistré", pdfOpen: "Ouvrir le PDF", pdfAgain: "Une autre feuille",
    pdfSendTo: (n) => `Envoyer à ${n}`, pdfSent: (n) => `Envoyé à ${n}`, pdfNoPush: "Pour l'envoyer sur un téléphone, définissez un service de notification pour une personne dans les paramètres.",
    pdfStored: "Enregistré dans Home Assistant sous Médias › Familienkalender. Les 10 dernières feuilles sont conservées.",
    pdfFail: "Impossible de créer le PDF", sendFail: "Échec de l'envoi", printedOn: (d) => `Imprimé le ${d}`,
    sheetWeek: (s, e) => s.getFullYear() !== e.getFullYear() ? `${frDay(s.getDate())} ${I18N.fr.months[s.getMonth()]} ${s.getFullYear()} – ${frDay(e.getDate())} ${I18N.fr.months[e.getMonth()]} ${e.getFullYear()}`
      : s.getMonth() !== e.getMonth() ? `${frDay(s.getDate())} ${I18N.fr.months[s.getMonth()]} – ${frDay(e.getDate())} ${I18N.fr.months[e.getMonth()]} ${e.getFullYear()}`
      : `${frDay(s.getDate())}–${e.getDate()} ${I18N.fr.months[e.getMonth()]} ${e.getFullYear()}`,
    sheetDay: (d) => `${frDay(d.getDate())} ${I18N.fr.monthsShort[d.getMonth()]}`,
    tt: "Emploi du temps", ttEmpty: "Pas encore d'emploi du temps.", ttEmptyHint: "Créez un emploi du temps pour chaque enfant, avec ses propres horaires et, si besoin, des semaines A/B. Les vacances scolaires et les jours fériés sont reconnus automatiquement.",
    ttCreate: "Créer un emploi du temps", ttEdit: "Modifier", ttDone: "Terminé", ttSettings: "Horaires et réglages", ttSubjects: "Matières",
    ttEditHint: "Touchez un cours pour le modifier.", ttWeekN: (k) => `Semaine ${k}`, ttBreak: (m) => `Récréation · ${m} min`, ttFree: "pas de cours",
    ttCancel: "annulé", ttSub: "Remplacement", ttSchoolLbl: "école", ttNewTitle: "Nouvel emploi du temps", ttFor: "Pour qui ?",
    ttLabel: "Libellé (facultatif)", ttLabelPh: "p. ex. 6e B · Collège Jean-Moulin", ttGrid: "Horaires des cours",
    ttGridStd: "Horaires habituels (à partir de 8 h, 45 minutes)", ttGridCopy: (n) => `Comme ${n}`, ttGridHint: "Vous pourrez ajuster les horaires et le nombre de cours plus tard sous « Horaires et réglages ».",
    ttAB: "Semaines A/B (les cours changent chaque semaine)", ttSat: "Cours aussi le samedi",
    ttCellTitle: (wd, n, w) => `${wd}, ${n === 1 ? "1re" : `${n}e`} heure${w ? ` · ${w}` : ""}`, ttSubjName: "Matière", ttNone: "Pas de cours",
    ttEditSubjects: "Modifier les matières", ttRoom: "Salle", ttTeacher: "Enseignant", ttBoth: "Identique en semaines A et B", ttPeriod: (n) => `${n === 1 ? "1re" : `${n}e`} heure`,
    ttAsPlanned: "Comme prévu", ttSetCancel: "Annulé", ttSetSub: "Remplacement / autre matière", ttChangeHint: "S'applique uniquement à ce jour ; l'emploi du temps lui-même ne change pas.".replace(" ;", " ;"),
    ttSubjHint: "Couleur, nom, abréviation et une note pour le rappel de la veille (p. ex. « Prendre ses affaires de sport »).", ttColor: "Couleur",
    ttSubjShort: "Abrév.", ttSubjNotePh: "Note (facultatif)", ttAddSubj: "Ajouter une matière", ttAddPeriod: "Ajouter un cours", ttThisWeek: "Semaine en cours",
    ttRemind: "Rappel de la veille pour", ttRemindHint: "Notification push (ou message HA Chat) la veille de chaque jour d'école avec les horaires, les cours annulés et les affaires à prendre. L'heure se règle sous Configurer → Emploi du temps.",
    ttDelete: "Supprimer l'emploi du temps", ttDeleteQ: "Vraiment supprimer ? Touchez à nouveau", ttSaveFail: "Échec de l'enregistrement", ttCreated: "Emploi du temps créé – ajoutez maintenant les cours",
    ttDeleted: "Emploi du temps supprimé", ttSheetTitle: (n) => `Emploi du temps de ${n}`, ttSlug: "Emploi-du-temps", ttMoreSheets: (n) => n === 1 ? "+ 1 autre feuille" : `+ ${n} autres feuilles`, ttPrintWho: "Emplois du temps",
    ttDefaultSubjects: [["Français", "Fr", "#e53935"], ["Mathématiques", "Ma", "#1e88e5"], ["Anglais", "An", "#8e24aa"], ["EPS", "EPS", "#43a047", "Prendre ses affaires de sport"],
      ["SVT", "SVT", "#7cb342"], ["Histoire-géographie", "HG", "#8d6e63"], ["Arts plastiques", "AP", "#fb8c00"], ["Éducation musicale", "Mu", "#f06292"], ["EMC", "EMC", "#5c6bc0"],
      ["Technologie", "Te", "#546e7a"], ["Espagnol", "Es", "#3949ab"], ["Allemand", "Al", "#f9a825"], ["Physique-chimie", "PC", "#00897b"],
      ["Sciences", "Sc", "#00acc1"], ["Latin", "La", "#26a69a"], ["Informatique", "In", "#6d4c41"]],
    errTitle: "Veuillez saisir un titre.", errPerson: "Veuillez choisir au moins une personne.", errDate: "Veuillez choisir une date.", errFile: "Veuillez choisir un fichier.",
    created: "Événement créé", saved: "Événement enregistré", deleted: "Événement supprimé", imported: (n) => n < 2 ? `${n} événement importé` : `${n} événements importés`,
    loadFail: "Impossible de charger les événements", saveFail: "Échec de l'enregistrement", deleteFail: "Échec de la suppression", importFail: "Échec de l'importation", exportFail: "Échec de l'exportation",
    notSetup: "L'intégration « Familienkalender » n'est pas configurée ou n'est pas accessible.",
    srv: {
      unauthorized: "Vous n'avez pas l'autorisation de faire cela. Contactez l'administrateur.", title: "Veuillez saisir un titre.",
      person: "Veuillez choisir au moins une personne.", date: "Date ou heure non valide.", recurrence: "Réglage de répétition non valide.",
      recurrence_end: "La répétition se termine avant le premier événement.", gone: "Cet événement n'existe plus.", range: "Période non valide.",
      not_setup: "Le calendrier familial n'est pas configuré.", ics_invalid: "Ce n'est pas un fichier ICS valide.",
      ics_too_big: "Le fichier est trop volumineux (3 Mo max.).", ics_too_many: "Le fichier contient trop d'événements.", invalid: "Saisie non valide.",
      birth_year: "Année de naissance non valide.", chat: "HA Chat n'est pas disponible.",
      tt_invalid: "Données d'emploi du temps non valides.", tt_time: "Vérifiez les horaires : chaque cours doit avoir un début et une fin, sans chevauchement.", tt_exists: "Cette personne a déjà un emploi du temps.",
      pdf_invalid: "Le PDF n'est pas valide.", pdf_too_big: "Le PDF est trop volumineux.", pdf_gone: "Cette feuille n'existe plus – veuillez la recréer.",
      no_push: "Aucune notification push n'est définie pour cette personne.", push_failed: "Échec de l'envoi – l'application compagnon est-elle configurée ?",
    },
  },
  it: {
    wd: ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"],
    wdLong: ["Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato", "Domenica"],
    months: ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"],
    monthsShort: ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"],
    monthTitle: (m, y) => `${cap1(m)} ${y}`,
    longDate: (wd, d, m, y) => `${wd} ${itDay(d)} ${m} ${y}`,
    shortDate: (wd, d, ms) => `${wd} ${d} ${ms}`,
    dayTitle: (d, m) => `${itDay(d)} ${m}`,
    span: (a, b, y) => `${cap1(a)} – ${b} ${y}`,
    kw: (n) => `Sett. ${n}`,
    list: "Agenda", listMonths: ["1 mese", "3 mesi", "6 mesi", "1 anno"], listEmpty: "Nessun evento in questo periodo.",
    nEvents: (n) => n === 1 ? "1 evento" : `${n} eventi`, listUntil: (d) => `fino ${itAl(d.getDate())}${d.getDate()} ${I18N.it.monthsShort[d.getMonth()]}`,
    search: "Cerca", searchPh: "Cerca eventi…", searchClose: "Chiudi la ricerca", searchMin: "Inserisci almeno 2 caratteri.",
    searchScope: "Cerca nel titolo, nel luogo, nelle note e nelle persone, 12 mesi indietro e avanti.",
    upcoming: "Prossimi eventi", past: "Eventi passati", noHits: "Nessun risultato.", searching: "Ricerca in corso…",
    rangeN: (n) => n === 1 ? "1 giorno selezionato" : `${n} giorni selezionati`, rangeClear: "Annulla selezione",
    uhr: "", locale: "it-IT", q: (t) => `«${t}»`,
    household: "Casa", celebration: "Compleanni e ricorrenze", editQ: "Cosa vuoi modificare?", editOnly: "Solo questo evento", editSeries: "Tutta la serie",
    occNote: "Verrà modificato solo questo evento; il resto della serie resta invariato.", duplicate: "Duplica",
    undo: "Annulla", restored: "Ripristinato", moved: "Evento spostato", moveQ: "Spostare l'evento ricorrente?",
    birthYear: "Anno di nascita (facoltativo, mostra l'età)", cdShow: "Mostra come conto alla rovescia", cdShown: "Mostrato come conto alla rovescia", cdHint: "Compare nella scheda conto alla rovescia («Mancano 12 giorni»).", chatShare: "Condividi in HA Chat", chatShared: "Condiviso in HA Chat", ttBring: "Da portare (per giorno)", ttBringPh: "es. libri della biblioteca", ttBringHint: "Finisce nella lista delle cose da portare insieme alle note delle materie: la sera prima e nelle schede piccole, solo nei giorni di scuola.", pack: "Cose da portare", turns: (n) => n === 1 ? "compie 1 anno" : `compie ${n} anni`, dragHint: "Tieni premuto e trascina per spostare", dragDayHint: "trascina su un altro giorno per spostare",
    subFrom: (n) => `Dal calendario in abbonamento «${n}»`, subRo: "Sola lettura: modificalo nel calendario originale.", subTip: (n) => `Abbonamento «${n}», sola lettura`,
    today: "Oggi", agTomorrow: "Domani", agAllDay: "tutto il giorno", jumpTitle: "Vai a una data", enterDate: "oppure inserisci una data:", month: "Mese", week: "Settimana", day: "Giorno", event: "Evento", newEvent: "Nuovo evento", editEvent: "Modifica evento",
    prev: "Indietro", next: "Avanti", more: "Altro", show: "Mostra", hide: "Nascondi",
    holidays: "Festività", ferien: "Vacanze scolastiche", readOnly: "Sola lettura", readOnlyTip: "Puoi vedere gli eventi, ma non modificarli.",
    moreN: (n) => n === 1 ? "+1 altro" : `+${n} altri`, alldayShort: "tutto il giorno", alldayAgenda: "tutto il<br>giorno", alldayDetail: "tutto il giorno",
    noEvents: "Nessun evento", noEventsAdd: "Nessun evento: tocca ＋ per aggiungerne uno.", recurring: "Ricorrente",
    confOne: (who, day, t, title, span, sub) => `<b>Sovrapposizione:</b> ${who.length ? who.join(" e ") + (who.length > 1 ? " hanno già" : " ha già") : "C'è già"} «${title}» ${day.toLowerCase()} alle ${t} (${span}${sub ? `, abbonamento «${sub}»` : ""}).`,
    confMore: (n) => n === 1 ? "Inoltre 1 altra sovrapposizione nella serie." : `Inoltre altre ${n} sovrapposizioni nella serie.`,
    confN: (n) => `${n} sovrapposizioni con altri eventi.`, confBack: "Indietro", confSave: "Salva comunque",
    whoTitle: "Per chi è questo evento?", whoHint: "Tocca una o più persone.", everyone: "Tutti",
    qaPh: "Inserimento rapido, ad es. Dentista Max martedì alle 15", qaLabel: "Inserimento rapido", qaGo: "Applica e controlla",
    qaOr: "oppure tocca le persone", qaNoTitle: "Manca il titolo", qaNoWho: "Scegli una persona",
    qaEx: "Esempi: «Dentista Max martedì alle 15» · «Pallavolo Lena ogni martedì e giovedì dalle 17 alle 18:30» · «Compleanno della nonna 12 marzo» · «Rifiuti ogni due settimane venerdì Casa» · «Colloqui Papà Mamma 8 dicembre alle 19:30 @ Scuola»",
    cancel: "Annulla", cont: "Avanti", save: "Salva", del: "Elimina", edit: "Modifica", close: "Chiudi",
    seriesNote: "↻ Evento ricorrente: le modifiche valgono per tutta la serie.", titlePh: "Titolo, ad es. Dentista",
    forWho: "Per", allDay: "Tutto il giorno", start: "Inizio", end: "Fine", repeat: "Ripeti",
    untilTip: "Termina il (vuoto = per sempre)", untilHint: "A destra: la ripetizione termina il (vuoto = per sempre)",
    freqs: ["Mai", "Ogni giorno", "Ogni settimana", "Ogni mese", "Ogni anno"],
    rmodes: ["Mai", "Ogni giorno", "Ogni settimana", "Ogni 2 settimane", "Ogni mese", "Ogni anno", "Personalizzata…"],
    everyPre: "Ogni", units: { daily: "giorni", weekly: "settimane", monthly: "mesi", yearly: "anni" },
    every: (n, f) => `Ogni ${n} ${({ daily: "giorni", weekly: "settimane", monthly: "mesi", yearly: "anni" })[f]}`, onDays: "In questi giorni",
    reminder: "Promemoria (push)", rem: ["All'inizio", "5 min", "15 min", "30 min", "1 ora", "2 ore", "1 giorno", "2 giorni", "1 settimana"], remOnDay: "Il giorno stesso",
    remList: ["all'inizio", "5 min prima", "15 min prima", "30 min prima", "1 ora prima", "2 ore prima", "1 giorno prima", "2 giorni prima", "1 settimana prima"], remListDay: "il giorno stesso",
    until: (d) => `fino ${itAl(d.getDate())}${itDay(d.getDate())} ${I18N.it.months[d.getMonth()]} ${d.getFullYear()}`,
    location: "Luogo", notes: "Note", optional: "facoltativo",
    bulkBtn: (n) => `Elimina tutti (${n})`, bulkHits: (n) => n === 1 ? "1 risultato" : `${n} risultati`, bulkQ: (n) => `Eliminare ${n} eventi?`,
    bulkInfo: (q) => `Verranno eliminati tutti i risultati della ricerca «${q}».`, bulkRange: (a, b) => `Periodo: ${a} – ${b}`,
    bulkSeries: (n) => n === 1 ? "Include 1 evento ricorrente: verrà eliminato con tutte le sue ripetizioni." : `Include ${n} eventi ricorrenti: verranno eliminati con tutte le loro ripetizioni.`,
    bulkSkip: (n) => n === 1 ? "1 evento in abbonamento resta (sola lettura)." : `${n} eventi in abbonamento restano (sola lettura).`,
    bulkUndoHint: "Subito dopo puoi recuperare tutto con «Annulla».", bulkDo: (n) => `Elimina ${n} eventi`,
    bulkDone: (n) => n === 1 ? "1 evento eliminato" : `${n} eventi eliminati`,
    delQ: "Eliminare l'evento?", delRec: (t) => `«${t}» è un evento ricorrente.`, delFinal: (t) => `«${t}» verrà eliminato definitivamente.`,
    onlyThis: "Solo questo", wholeSeries: "Tutta la serie",
    importTitle: "Importa eventi", importHint: "Scegli un file .ics (ad es. da Google, Outlook o Calendario di Apple) e per chi sono gli eventi.",
    importBtn: "Importa", importing: "Importazione…", importMenu: "Importa eventi (ICS)", exportMenu: "Esporta eventi (ICS)",
    exportTitle: "Esporta eventi", exportHint: "Crea un file .ics che puoi importare in altri calendari.", exportFrom: "Eventi di", download: "Scarica",
    printMenu: "Stampa / PDF", printTitle: "Stampa un foglio del calendario", printPeople: "Persone", printColor: "Colore",
    printColors: ["Colori", "Bianco e nero"], printFormat: "Formato", printFormats: ["A4 orizzontale", "A5 (mezza pagina A4)"], printBtn: "Stampa", pdfBtn: "Crea PDF", pdfBusy: "Creazione del PDF…",
    printLoading: "Creazione dell'anteprima…", pdfDone: "PDF salvato", pdfOpen: "Apri il PDF", pdfAgain: "Un altro foglio",
    pdfSendTo: (n) => `Invia a ${n}`, pdfSent: (n) => `Inviato a ${n}`, pdfNoPush: "Per inviarlo a un telefono, imposta un servizio di notifica per una persona nelle impostazioni.",
    pdfStored: "Salvato in Home Assistant in Media › Familienkalender. Vengono conservati gli ultimi 10 fogli.",
    pdfFail: "Impossibile creare il PDF", sendFail: "Invio non riuscito", printedOn: (d) => `Stampato: ${d}`,
    sheetWeek: (s, e) => s.getFullYear() !== e.getFullYear() ? `${s.getDate()} ${I18N.it.months[s.getMonth()]} ${s.getFullYear()} – ${e.getDate()} ${I18N.it.months[e.getMonth()]} ${e.getFullYear()}`
      : s.getMonth() !== e.getMonth() ? `${s.getDate()} ${I18N.it.months[s.getMonth()]} – ${e.getDate()} ${I18N.it.months[e.getMonth()]} ${e.getFullYear()}`
      : `${s.getDate()}–${e.getDate()} ${I18N.it.months[e.getMonth()]} ${e.getFullYear()}`,
    sheetDay: (d) => `${d.getDate()} ${I18N.it.monthsShort[d.getMonth()]}`,
    tt: "Orario", ttEmpty: "Non c'è ancora nessun orario.", ttEmptyHint: "Crea un orario per ogni bambino, con le sue ore di lezione e, se serve, settimane A/B. Vacanze scolastiche e giorni festivi vengono riconosciuti automaticamente.",
    ttCreate: "Crea orario", ttEdit: "Modifica", ttDone: "Fatto", ttSettings: "Orari e impostazioni", ttSubjects: "Materie",
    ttEditHint: "Tocca un'ora per modificarla.", ttWeekN: (k) => `Settimana ${k}`, ttBreak: (m) => `Intervallo · ${m} min`, ttFree: "niente scuola",
    ttCancel: "annullata", ttSub: "Supplenza", ttSchoolLbl: "scuola", ttNewTitle: "Nuovo orario", ttFor: "Per chi?",
    ttLabel: "Etichetta (facoltativa)", ttLabelPh: "ad es. 1ª media · Scuola Manzoni", ttGrid: "Ore di lezione",
    ttGridStd: "Orario tipico (dalle 8:00, 45 minuti)", ttGridCopy: (n) => `Come ${n}`, ttGridHint: "Orari e numero di ore si possono modificare in seguito in «Orari e impostazioni».",
    ttAB: "Settimane A/B (le lezioni cambiano ogni settimana)", ttSat: "Lezioni anche il sabato",
    ttCellTitle: (wd, n, w) => `${wd}, ${n}ª ora${w ? ` · ${w}` : ""}`, ttSubjName: "Materia", ttNone: "Nessuna lezione",
    ttEditSubjects: "Modifica materie", ttRoom: "Aula", ttTeacher: "Insegnante", ttBoth: "Uguale nelle settimane A e B", ttPeriod: (n) => `${n}ª ora`,
    ttAsPlanned: "Come da orario", ttSetCancel: "Annullata", ttSetSub: "Supplenza / altra materia", ttChangeHint: "Vale solo per questo giorno; l'orario stesso non cambia.",
    ttSubjHint: "Colore, nome, abbreviazione e una nota per il promemoria della sera prima (ad es. «Portare la tuta da ginnastica»).", ttColor: "Colore",
    ttSubjShort: "Abbr.", ttSubjNotePh: "Nota (facoltativa)", ttAddSubj: "Aggiungi materia", ttAddPeriod: "Aggiungi ora", ttThisWeek: "Settimana corrente",
    ttRemind: "Promemoria della sera prima a", ttRemindHint: "Notifica push (o messaggio HA Chat) la sera prima di ogni giorno di scuola con orario, lezioni annullate e cose da portare. L'ora si imposta in Configura → Orario scolastico.",
    ttDelete: "Elimina orario", ttDeleteQ: "Eliminare davvero? Tocca di nuovo", ttSaveFail: "Salvataggio non riuscito", ttCreated: "Orario creato: ora aggiungi le lezioni",
    ttDeleted: "Orario eliminato", ttSheetTitle: (n) => `Orario di ${n}`, ttSlug: "Orario", ttMoreSheets: (n) => n === 1 ? "+ 1 altro foglio" : `+ altri ${n} fogli`, ttPrintWho: "Orari",
    ttDefaultSubjects: [["Italiano", "Ita", "#e53935"], ["Matematica", "Mat", "#1e88e5"], ["Inglese", "Ing", "#8e24aa"], ["Educazione fisica", "EF", "#43a047", "Portare la tuta da ginnastica"],
      ["Scienze", "Sci", "#7cb342"], ["Storia", "Sto", "#8d6e63"], ["Arte e immagine", "Art", "#fb8c00"], ["Musica", "Mus", "#f06292"], ["Religione", "Rel", "#5c6bc0"],
      ["Tecnologia", "Tec", "#546e7a"], ["Francese", "Fra", "#3949ab"], ["Spagnolo", "Spa", "#f9a825"], ["Tedesco", "Ted", "#00897b"],
      ["Geografia", "Geo", "#26a69a"], ["Educazione civica", "EC", "#00acc1"], ["Informatica", "Inf", "#6d4c41"]],
    errTitle: "Inserisci un titolo.", errPerson: "Scegli almeno una persona.", errDate: "Scegli una data.", errFile: "Scegli un file.",
    created: "Evento creato", saved: "Evento salvato", deleted: "Evento eliminato", imported: (n) => n === 1 ? "1 evento importato" : `${n} eventi importati`,
    loadFail: "Impossibile caricare gli eventi", saveFail: "Salvataggio non riuscito", deleteFail: "Eliminazione non riuscita", importFail: "Importazione non riuscita", exportFail: "Esportazione non riuscita",
    notSetup: "L'integrazione «Familienkalender» non è configurata o non è raggiungibile.",
    srv: {
      unauthorized: "Non hai l'autorizzazione per farlo. Contatta l'amministratore.", title: "Inserisci un titolo.",
      person: "Scegli almeno una persona.", date: "Data o ora non valida.", recurrence: "Impostazione di ripetizione non valida.",
      recurrence_end: "La ripetizione termina prima del primo evento.", gone: "Questo evento non esiste più.", range: "Intervallo di tempo non valido.",
      not_setup: "Il calendario di famiglia non è configurato.", ics_invalid: "Non è un file ICS valido.",
      ics_too_big: "Il file è troppo grande (max 3 MB).", ics_too_many: "Il file contiene troppi eventi.", invalid: "Dati non validi.",
      birth_year: "Anno di nascita non valido.", chat: "HA Chat non è raggiungibile.",
      tt_invalid: "Dati dell'orario non validi.", tt_time: "Controlla le ore di lezione: ogni ora deve avere un inizio e una fine, senza sovrapposizioni.", tt_exists: "Questa persona ha già un orario.",
      pdf_invalid: "Il PDF non è valido.", pdf_too_big: "Il PDF è troppo grande.", pdf_gone: "Questo foglio non esiste più: crealo di nuovo.",
      no_push: "Per questa persona non è impostata nessuna notifica push.", push_failed: "Invio non riuscito: l'app companion è configurata?",
    },
  },
};

const HOLIDAY_NAMES = {
  "Neujahr": {"en": "New Year's Day", "hu": "Újév", "es": "Año Nuevo", "fr": "Jour de l'an", "it": "Capodanno"},
  "Heilige Drei Könige": {"en": "Epiphany", "hu": "Vízkereszt", "es": "Epifanía del Señor", "fr": "Épiphanie", "it": "Epifania"},
  "Internationaler Frauentag": {"en": "International Women's Day", "hu": "Nemzetközi nőnap", "es": "Día Internacional de la Mujer", "fr": "Journée internationale des droits des femmes", "it": "Giornata internazionale della donna"},
  "Karfreitag": {"en": "Good Friday", "hu": "Nagypéntek", "es": "Viernes Santo", "fr": "Vendredi saint", "it": "Venerdì santo"},
  "Ostersonntag": {"en": "Easter Sunday", "hu": "Húsvétvasárnap", "es": "Domingo de Resurrección", "fr": "Dimanche de Pâques", "it": "Pasqua"},
  "Ostermontag": {"en": "Easter Monday", "hu": "Húsvéthétfő", "es": "Lunes de Pascua", "fr": "Lundi de Pâques", "it": "Lunedì dell'Angelo"},
  "Tag der Arbeit": {"en": "Labour Day", "hu": "A munka ünnepe", "es": "Fiesta del Trabajo", "fr": "Fête du travail", "it": "Festa del Lavoro"},
  "Christi Himmelfahrt": {"en": "Ascension Day", "hu": "Áldozócsütörtök", "es": "Ascensión del Señor", "fr": "Ascension", "it": "Ascensione"},
  "Pfingstsonntag": {"en": "Whit Sunday", "hu": "Pünkösdvasárnap", "es": "Domingo de Pentecostés", "fr": "Dimanche de Pentecôte", "it": "Pentecoste"},
  "Pfingstmontag": {"en": "Whit Monday", "hu": "Pünkösdhétfő", "es": "Lunes de Pentecostés", "fr": "Lundi de Pentecôte", "it": "Lunedì di Pentecoste"},
  "Fronleichnam": {"en": "Corpus Christi", "hu": "Úrnapja", "es": "Corpus Christi", "fr": "Fête-Dieu", "it": "Corpus Domini"},
  "Mariä Himmelfahrt": {"en": "Assumption Day", "hu": "Nagyboldogasszony", "es": "Asunción de la Virgen", "fr": "Assomption", "it": "Ferragosto (Assunzione)"},
  "Weltkindertag": {"en": "World Children's Day", "hu": "Gyermekek világnapja", "es": "Día Mundial de la Infancia", "fr": "Journée mondiale de l'enfance", "it": "Giornata mondiale dell'infanzia"},
  "Tag der Deutschen Einheit": {"en": "German Unity Day", "hu": "A német egység napja", "es": "Día de la Unidad Alemana", "fr": "Jour de l'Unité allemande", "it": "Giorno dell'Unità tedesca"},
  "Reformationstag": {"en": "Reformation Day", "hu": "A reformáció napja", "es": "Día de la Reforma", "fr": "Fête de la Réformation", "it": "Festa della Riforma"},
  "Allerheiligen": {"en": "All Saints' Day", "hu": "Mindenszentek", "es": "Todos los Santos", "fr": "Toussaint", "it": "Ognissanti"},
  "Buß- und Bettag": {"en": "Day of Repentance and Prayer", "hu": "A bűnbánat és imádság napja", "es": "Día de Penitencia y Oración", "fr": "Jour de pénitence et de prière", "it": "Giorno di penitenza e preghiera"},
  "Heiligabend": {"en": "Christmas Eve", "hu": "Szenteste", "es": "Nochebuena", "fr": "Veille de Noël", "it": "Vigilia di Natale"},
  "1. Weihnachtsfeiertag": {"en": "Christmas Day", "hu": "Karácsony", "es": "Navidad", "fr": "Noël", "it": "Natale"},
  "2. Weihnachtsfeiertag": {"en": "Boxing Day", "hu": "Karácsony másnapja", "es": "San Esteban", "fr": "Saint-Étienne", "it": "Santo Stefano"},
  "Spanischer Nationalfeiertag": {"en": "National Day of Spain", "hu": "Spanyolország nemzeti ünnepe", "es": "Fiesta Nacional de España", "fr": "Fête nationale espagnole", "it": "Festa nazionale spagnola"},
  "Tag der Verfassung (Spanien)": {"en": "Constitution Day (Spain)", "hu": "A spanyol alkotmány napja", "es": "Día de la Constitución Española", "fr": "Jour de la Constitution espagnole", "it": "Giorno della Costituzione spagnola"},
  "Mariä Empfängnis": {"en": "Immaculate Conception", "hu": "Szeplőtelen fogantatás", "es": "Inmaculada Concepción", "fr": "Immaculée Conception", "it": "Immacolata Concezione"},
  "Tag des Sieges 1945": {"en": "Victory in Europe Day", "hu": "A győzelem napja (1945)", "es": "Día de la Victoria de 1945", "fr": "Victoire 1945", "it": "Anniversario della vittoria del 1945"},
  "Französischer Nationalfeiertag": {"en": "Bastille Day", "hu": "Francia nemzeti ünnep", "es": "Fiesta Nacional de Francia", "fr": "Fête nationale", "it": "Festa nazionale francese"},
  "Waffenstillstand 1918": {"en": "Armistice Day", "hu": "Az 1918-as fegyverszünet napja", "es": "Armisticio de 1918", "fr": "Armistice 1918", "it": "Armistizio del 1918"},
  "Tag der Befreiung (Italien)": {"en": "Liberation Day (Italy)", "hu": "Az olasz felszabadulás ünnepe", "es": "Día de la Liberación (Italia)", "fr": "Fête de la Libération (Italie)", "it": "Festa della Liberazione"},
  "Tag der Republik (Italien)": {"en": "Republic Day (Italy)", "hu": "Az Olasz Köztársaság ünnepe", "es": "Fiesta de la República (Italia)", "fr": "Fête de la République (Italie)", "it": "Festa della Repubblica"},
  "Franz von Assisi": {"en": "St Francis of Assisi", "hu": "Assisi Szent Ferenc ünnepe", "es": "San Francisco de Asís", "fr": "Saint François d'Assise", "it": "San Francesco d'Assisi"},
  "Ungarischer Nationalfeiertag (15. März)": {"en": "National Day (15 March)", "hu": "Nemzeti ünnep (március 15.)", "es": "Fiesta nacional húngara (15 de marzo)", "fr": "Fête nationale hongroise (15 mars)", "it": "Festa nazionale ungherese (15 marzo)"},
  "Staatsgründungsfeiertag (Ungarn)": {"en": "State Foundation Day (Hungary)", "hu": "Az államalapítás ünnepe", "es": "Fiesta de la Fundación del Estado (Hungría)", "fr": "Fête de la fondation de l'État hongrois", "it": "Festa della fondazione dello Stato ungherese"},
  "Ungarischer Nationalfeiertag (23. Oktober)": {"en": "National Day (23 October)", "hu": "Nemzeti ünnep (október 23.)", "es": "Fiesta nacional húngara (23 de octubre)", "fr": "Fête nationale hongroise (23 octobre)", "it": "Festa nazionale ungherese (23 ottobre)"},
  "Staatsfeiertag": {"en": "Labour Day", "hu": "A munka ünnepe", "es": "Fiesta del Trabajo", "fr": "Fête du travail", "it": "Festa del Lavoro"},
  "Nationalfeiertag": {"en": "Austrian National Day", "hu": "Ausztria nemzeti ünnepe", "es": "Fiesta Nacional de Austria", "fr": "Fête nationale autrichienne", "it": "Festa nazionale austriaca"},
  "Christtag": {"en": "Christmas Day", "hu": "Karácsony", "es": "Navidad", "fr": "Noël", "it": "Natale"},
  "Stefanitag": {"en": "St Stephen's Day", "hu": "Karácsony másnapja", "es": "San Esteban", "fr": "Saint-Étienne", "it": "Santo Stefano"},
  "Berchtoldstag": {"en": "Berchtold's Day", "hu": "Berchtold-nap", "es": "San Bertoldo", "fr": "Saint-Berchtold", "it": "San Bertoldo"},
  "Josefstag": {"en": "St Joseph's Day", "hu": "Szent József napja", "es": "San José", "fr": "Saint-Joseph", "it": "San Giuseppe"},
  "Auffahrt": {"en": "Ascension Day", "hu": "Áldozócsütörtök", "es": "Ascensión del Señor", "fr": "Ascension", "it": "Ascensione"},
  "Bundesfeiertag": {"en": "Swiss National Day", "hu": "Svájci nemzeti ünnep", "es": "Fiesta Nacional de Suiza", "fr": "Fête nationale suisse", "it": "Festa nazionale svizzera"},
  "Weihnachtstag": {"en": "Christmas Day", "hu": "Karácsony", "es": "Navidad", "fr": "Noël", "it": "Natale"},
  "Stephanstag": {"en": "St Stephen's Day", "hu": "Karácsony másnapja", "es": "San Esteban", "fr": "Saint-Étienne", "it": "Santo Stefano"},
  "Näfelser Fahrt": {"en": "Näfels Pilgrimage", "hu": "Näfelsi zarándoklat", "es": "Peregrinación de Näfels", "fr": "Pèlerinage de Näfels", "it": "Pellegrinaggio di Näfels"},
  "Bruder-Klausen-Fest": {"en": "St Nicholas of Flüe", "hu": "Flüei Szent Miklós ünnepe", "es": "San Nicolás de Flüe", "fr": "Saint Nicolas de Flue", "it": "San Nicolao della Flüe"},
  "Mauritiustag": {"en": "St Maurice's Day", "hu": "Szent Móric napja", "es": "San Mauricio", "fr": "Saint-Maurice", "it": "San Maurizio"},
  "Peter und Paul": {"en": "Saints Peter and Paul", "hu": "Szent Péter és Pál", "es": "San Pedro y San Pablo", "fr": "Saints Pierre et Paul", "it": "Santi Pietro e Paolo"},
  "Bettagsmontag": {"en": "Federal Fast Monday", "hu": "A szövetségi hálaadó nap hétfője", "es": "Lunes del Ayuno Federal", "fr": "Lundi du Jeûne fédéral", "it": "Lunedì del Digiuno federale"},
  "Genfer Bettag": {"en": "Geneva Fast", "hu": "Genfi böjtnap", "es": "Ayuno ginebrino", "fr": "Jeûne genevois", "it": "Digiuno ginevrino"},
  "Wiederherstellung der Republik (Genf)": {"en": "Restoration of the Republic (Geneva)", "hu": "A Genfi Köztársaság helyreállítása", "es": "Restauración de la República (Ginebra)", "fr": "Restauration de la République", "it": "Restaurazione della Repubblica (Ginevra)"},
  "Ausrufung der Republik (Neuenburg)": {"en": "Proclamation of the Republic (Neuchâtel)", "hu": "A Neuchâteli Köztársaság kikiáltása", "es": "Proclamación de la República (Neuchâtel)", "fr": "Instauration de la République", "it": "Proclamazione della Repubblica (Neuchâtel)"},
  "Fest der Unabhängigkeit (Jura)": {"en": "Jura Independence Day", "hu": "A jurai függetlenség ünnepe", "es": "Fiesta de la Independencia del Jura", "fr": "Fête de l'Indépendance jurassienne", "it": "Festa dell'Indipendenza giurassiana"},
  "Winterferien": {"en": "Winter holidays", "hu": "Téli szünet", "es": "Vacaciones de invierno", "fr": "Vacances d'hiver", "it": "Vacanze invernali"},
  "Frühjahrsferien": {"en": "Spring holidays", "hu": "Tavaszi szünet", "es": "Vacaciones de primavera", "fr": "Vacances de printemps", "it": "Vacanze di primavera"},
  "Faschingsferien": {"en": "Carnival holidays", "hu": "Farsangi szünet", "es": "Vacaciones de Carnaval", "fr": "Vacances de carnaval", "it": "Vacanze di Carnevale"},
  "Fastnachtsferien": {"en": "Carnival holidays", "hu": "Farsangi szünet", "es": "Vacaciones de Carnaval", "fr": "Vacances de carnaval", "it": "Vacanze di Carnevale"},
  "Osterferien": {"en": "Easter holidays", "hu": "Tavaszi (húsvéti) szünet", "es": "Vacaciones de Semana Santa", "fr": "Vacances de Pâques", "it": "Vacanze di Pasqua"},
  "Pfingstferien": {"en": "Whitsun holidays", "hu": "Pünkösdi szünet", "es": "Vacaciones de Pentecostés", "fr": "Vacances de Pentecôte", "it": "Vacanze di Pentecoste"},
  "Himmelfahrtsferien": {"en": "Ascension holidays", "hu": "Áldozócsütörtöki szünet", "es": "Vacaciones de la Ascensión", "fr": "Vacances de l'Ascension", "it": "Vacanze dell'Ascensione"},
  "Sommerferien": {"en": "Summer holidays", "hu": "Nyári szünet", "es": "Vacaciones de verano", "fr": "Vacances d'été", "it": "Vacanze estive"},
  "Herbstferien": {"en": "Autumn holidays", "hu": "Őszi szünet", "es": "Vacaciones de otoño", "fr": "Vacances d'automne", "it": "Vacanze autunnali"},
  "Weihnachtsferien": {"en": "Christmas holidays", "hu": "Téli (karácsonyi) szünet", "es": "Vacaciones de Navidad", "fr": "Vacances de Noël", "it": "Vacanze di Natale"},
  "Beweglicher Ferientag": {"en": "Flexible school holiday", "hu": "Változó szünnap", "es": "Día no lectivo variable", "fr": "Jour de congé mobile", "it": "Giorno di vacanza mobile"},
  "Bewegliche Ferientage": {"en": "Flexible school holidays", "hu": "Változó szünnapok", "es": "Días no lectivos variables", "fr": "Jours de congé mobiles", "it": "Giorni di vacanza mobili"},
  "Unterrichtsfreier Tag": {"en": "No-school day", "hu": "Tanítási szünnap", "es": "Día sin clases", "fr": "Jour sans classe", "it": "Giorno senza lezioni"},
  "Brückentag": {"en": "Bridge day", "hu": "Hídnap", "es": "Día puente", "fr": "Jour de pont", "it": "Giorno di ponte"},
  "Himmelfahrt": {"en": "Ascension Day", "hu": "Áldozócsütörtök", "es": "Ascensión del Señor", "fr": "Ascension", "it": "Ascensione"},
  "Semesterferien": {"en": "Semester break", "hu": "Félévi szünet", "es": "Vacaciones semestrales", "fr": "Vacances semestrielles", "it": "Vacanze di fine semestre"},
  "Sportferien": {"en": "Sports holidays", "hu": "Síszünet", "es": "Vacaciones de deportes de invierno", "fr": "Vacances de sport", "it": "Vacanze sportive"},
  "Fasnachtsferien": {"en": "Carnival holidays", "hu": "Farsangi szünet", "es": "Vacaciones de Carnaval", "fr": "Vacances de carnaval", "it": "Vacanze di Carnevale"},
  "Februarferien": {"en": "February holidays", "hu": "Februári szünet", "es": "Vacaciones de febrero", "fr": "Vacances de février", "it": "Vacanze di febbraio"},
  "Frühlingsferien": {"en": "Spring holidays", "hu": "Tavaszi szünet", "es": "Vacaciones de primavera", "fr": "Vacances de printemps", "it": "Vacanze di primavera"},
  "Auffahrtsferien": {"en": "Ascension holidays", "hu": "Áldozócsütörtöki szünet", "es": "Vacaciones de la Ascensión", "fr": "Vacances de l'Ascension", "it": "Vacanze dell'Ascensione"},
  "Auffahrtsbrücke": {"en": "Ascension bridge day", "hu": "Áldozócsütörtöki hídnap", "es": "Puente de la Ascensión", "fr": "Pont de l'Ascension", "it": "Ponte dell'Ascensione"},
  "Allerseelen": {"en": "All Souls' Day", "hu": "Halottak napja", "es": "Día de los Fieles Difuntos", "fr": "Jour des morts", "it": "Commemorazione dei defunti"},
  "St. Josef": {"en": "St Joseph's Day", "hu": "Szent József napja", "es": "San José", "fr": "Saint-Joseph", "it": "San Giuseppe"},
  "St. Florian": {"en": "St Florian's Day", "hu": "Szent Flórián napja", "es": "San Florián", "fr": "Saint-Florian", "it": "San Floriano"},
  "St. Rupert": {"en": "St Rupert's Day", "hu": "Szent Rupert napja", "es": "San Ruperto", "fr": "Saint-Rupert", "it": "San Ruperto"},
  "St. Martin": {"en": "St Martin's Day", "hu": "Szent Márton napja", "es": "San Martín", "fr": "Saint-Martin", "it": "San Martino"},
  "St. Leopold": {"en": "St Leopold's Day", "hu": "Szent Lipót napja", "es": "San Leopoldo", "fr": "Saint-Léopold", "it": "San Leopoldo"},
  "Ferien": {"en": "School holidays", "hu": "Iskolai szünet", "es": "Vacaciones escolares", "fr": "Vacances scolaires", "it": "Vacanze scolastiche"},
};

let LANG = "de";
let T = I18N.de;
const pickLang = (cfgLang, hass) => {
  const cands = [cfgLang, hass?.locale?.language, hass?.language, hass?.selectedLanguage, navigator.language];
  for (const c of cands) {
    const k = String(c || "").toLowerCase().slice(0, 2);
    if (I18N[k]) return k;
    if (c) break;
  }
  return "en";
};
const setLang = (l) => { LANG = I18N[l] ? l : "en"; T = I18N[LANG]; };
const trName = (n) => {
  if (LANG === "de" || !n) return n;
  if (HOLIDAY_NAMES[n]) return HOLIDAY_NAMES[n][LANG] || n;
  const keys = Object.keys(HOLIDAY_NAMES).sort((a, b) => b.length - a.length);
  for (const k of keys) if (n.startsWith(k)) return (HOLIDAY_NAMES[k][LANG] || k) + n.slice(k.length);
  const low = n.toLowerCase();
  if (low.includes("ferientag")) return HOLIDAY_NAMES["Beweglicher Ferientag"][LANG];
  if (low.includes("ferien")) return HOLIDAY_NAMES["Ferien"][LANG];
  if (low.includes("unterrichtsfrei")) return HOLIDAY_NAMES["Unterrichtsfreier Tag"][LANG];
  return n;
};
const REMINDER_MIN = [0, 5, 15, 30, 60, 120, 1440, 2880, 10080];
const FREQ_KEYS = ["", "daily", "weekly", "monthly", "yearly"];
const FE_ID = "fe";
const fkUName = (u) => (u ? (u.name || (u.celebration ? T.celebration : (u.household ? T.household : "?"))) : "?");
const RMODES = ["", "daily", "weekly", "biweekly", "monthly", "yearly", "custom"];
const recLabel = (rec) => {
  if (!rec || !rec.freq) return "";
  const n = Number(rec.interval) || 1;
  const base = n > 1 ? T.every(n, rec.freq) : T.freqs[Math.max(0, FREQ_KEYS.indexOf(rec.freq))];
  return rec.byday && rec.byday.length ? `${base}: ${rec.byday.map((d) => T.wd[d]).join(", ")}` : base;
};
const recMode = (rec, startYmd) => {
  if (!rec || !rec.freq) return "";
  const n = Number(rec.interval) || 1, bd = rec.byday || [];
  const wd = startYmd ? (parseYmd(startYmd).getDay() + 6) % 7 : -1;
  if (bd.length > 1 || (bd.length === 1 && bd[0] !== wd)) return "custom";
  if (n === 1) return rec.freq;
  if (rec.freq === "weekly" && n === 2) return "biweekly";
  return "custom";
};

const initials = (name) => {
  const ch = Array.from(String(name || "?").trim().replace(/\s+/g, ""));
  return (ch[0] || "?").toLocaleUpperCase() + (ch[1] || "").toLocaleLowerCase();
};
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pad = (n) => String(n).padStart(2, "0");
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseYmd = (s) => { const [y, m, d] = s.slice(0, 10).split("-").map(Number); return new Date(y, m - 1, d); };
const sod = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const sow = (d) => addDays(sod(d), -((d.getDay() + 6) % 7));
const hm = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

const QB = "(?<![\\p{L}\\p{N}])", QE = "(?![\\p{L}\\p{N}])";
const QA = {
  de: {
    wd: [["montags", "montag", "mo"], ["dienstags", "dienstag", "di"], ["mittwochs", "mittwoch", "mi"], ["donnerstags", "donnerstag", "do"],
      ["freitags", "freitag", "fr"], ["samstags", "samstag", "sonnabend", "sa"], ["sonntags", "sonntag", "so\\."]],
    rel: [["übermorgen", 2], ["heute", 0], ["morgen", 1]],
    mon: ["jan(?:uar)?", "feb(?:ruar)?", "m(?:ä|ae)rz?", "apr(?:il)?", "mai", "jun(?:i)?", "jul(?:i)?", "aug(?:ust)?", "sep(?:t(?:ember)?)?", "okt(?:ober)?", "nov(?:ember)?", "dez(?:ember)?"],
    next: "(?:nächste[nrms]?|kommende[nrms]?)\\s+", on: "(?:am\\s+|ab\\s+)?",
    rec: [["(?:alle\\s+(?:zwei|2)\\s+wochen|14-?tägig|zweiwöchentlich|jede\\s+zweite\\s+woche)", "weekly", 2], ["(?:täglich|jeden\\s+tag)", "daily", 1],
      ["(?:wöchentlich|jede\\s+woche)", "weekly", 1], ["(?:monatlich|jeden\\s+monat)", "monthly", 1], ["(?:jährlich|jedes\\s+jahr)", "yearly", 1]],
    recN: "alle\\s+(\\d{1,2})\\s+(tage?|wochen?|monate?|jahre?)", units: { t: "daily", w: "weekly", m: "monthly", j: "yearly" },
    every: "(?:jeden|immer)\\s+", and: "(?:\\s*(?:,|und|&|\\+)\\s*)",
    time: ["(?:um|ab|gegen|von)\\s+(\\d{1,2})(?:[:.](\\d{2}))?(?:\\s*uhr)?", "(\\d{1,2}):(\\d{2})(?:\\s*uhr)?", "(\\d{1,2})\\.(\\d{2})\\s*uhr", "(\\d{1,2})\\s*uhr"],
    range: "(?:von\\s+|um\\s+)?(\\d{1,2})(?:[:.](\\d{2}))?\\s*(?:uhr\\s*)?(?:-|–|bis)\\s*(\\d{1,2})(?:[:.](\\d{2}))?\\s*uhr",
    range2: "(?:von\\s+)?(\\d{1,2}):(\\d{2})\\s*(?:-|–|bis)\\s*(\\d{1,2}):(\\d{2})(?:\\s*uhr)?",
    dur: [["(?:für\\s+)?(\\d+(?:[.,]\\d)?)\\s*(?:std\\.?|stunden?|h)", 60], ["(?:für\\s+)?(\\d+)\\s*min(?:\\.|uten)?", 1]],
    all: "(?:alle|familie|alle\\s+zusammen)", glue: ["am", "um", "für", "von", "bis", "ab", "im", "an", "jeden", "und", "mit", "bei", "-", "–", ",", "·"],
    bday: /geburtstag/i,
  },
  en: {
    wd: [["mondays", "monday", "mon"], ["tuesdays", "tuesday", "tues?"], ["wednesdays", "wednesday", "wed"], ["thursdays", "thursday", "thu(?:rs?)?"],
      ["fridays", "friday", "fri"], ["saturdays", "saturday", "sat"], ["sundays", "sunday", "sun"]],
    rel: [["day after tomorrow", 2], ["today", 0], ["tonight", 0], ["tomorrow", 1]],
    mon: ["jan(?:uary)?", "feb(?:ruary)?", "mar(?:ch)?", "apr(?:il)?", "may", "june?", "july?", "aug(?:ust)?", "sep(?:t(?:ember)?)?", "oct(?:ober)?", "nov(?:ember)?", "dec(?:ember)?"],
    next: "next\\s+", on: "(?:on\\s+)?",
    rec: [["(?:every\\s+(?:other|2|two)\\s+weeks?|biweekly|fortnightly)", "weekly", 2], ["(?:daily|every\\s+day)", "daily", 1],
      ["(?:weekly|every\\s+week)", "weekly", 1], ["(?:monthly|every\\s+month)", "monthly", 1], ["(?:yearly|annually|every\\s+year)", "yearly", 1]],
    recN: "every\\s+(\\d{1,2})\\s+(days?|weeks?|months?|years?)", units: { d: "daily", w: "weekly", m: "monthly", y: "yearly" },
    every: "(?:every|each)\\s+", and: "(?:\\s*(?:,|and|&|\\+)\\s*)",
    time: ["(\\d{1,2})(?::(\\d{2}))?\\s*(am|pm)", "(?:at|from)\\s+(\\d{1,2})(?::(\\d{2}))?", "(\\d{1,2}):(\\d{2})"],
    range: "(?:from\\s+)?(\\d{1,2})(?::(\\d{2}))?\\s*(am|pm)?\\s*(?:-|–|to|until)\\s*(\\d{1,2})(?::(\\d{2}))?\\s*(am|pm)",
    range2: "(?:from\\s+)?(\\d{1,2}):(\\d{2})\\s*(?:-|–|to|until)\\s*(\\d{1,2}):(\\d{2})",
    dur: [["(?:for\\s+)?(\\d+(?:\\.\\d)?)\\s*(?:hours?|hrs?|h)", 60], ["(?:for\\s+)?(\\d+)\\s*min(?:s|utes)?", 1]],
    all: "(?:everyone|everybody|family|all\\s+of\\s+us)", glue: ["on", "at", "for", "from", "to", "in", "every", "and", "with", "-", "–", ",", "·"],
    bday: /birthday/i,
  },
  hu: {
    wd: [["hétfőn", "hétfő"], ["kedden", "kedd"], ["szerdán", "szerda"], ["csütörtökön", "csütörtök"], ["pénteken", "péntek"], ["szombaton", "szombat"], ["vasárnap"]],
    rel: [["holnapután", 2], ["holnap", 1], ["ma", 0]],
    mon: ["jan(?:uár)?", "feb(?:ruár)?", "márc(?:ius)?", "ápr(?:ilis)?", "máj(?:us)?", "jún(?:ius)?", "júl(?:ius)?", "aug(?:usztus)?", "szept(?:ember)?", "okt(?:óber)?", "nov(?:ember)?", "dec(?:ember)?"],
    next: "jövő\\s+", on: "",
    rec: [["(?:kéthetente|kéthetenként|2\\s+hetente|minden\\s+második\\s+héten)", "weekly", 2], ["(?:naponta|minden\\s+nap(?:on)?)", "daily", 1],
      ["(?:hetente|minden\\s+héten)", "weekly", 1], ["(?:havonta|minden\\s+hónapban)", "monthly", 1], ["(?:évente|minden\\s+évben)", "yearly", 1]],
    recN: "(\\d{1,2})\\s+(naponta|hetente|havonta|évente)", units: { n: "daily", h: "weekly", e: "yearly" },
    every: "minden\\s+", and: "(?:\\s*(?:,|és|&|\\+)\\s*)",
    time: ["(\\d{1,2})(?::(\\d{2}))?\\s*(?:órakor|óra|-kor|kor)", "(\\d{1,2}):(\\d{2})(?:-kor|-tól|-től)?"],
    range: "(\\d{1,2})(?::(\\d{2}))?\\s*(?:-|–)\\s*(\\d{1,2})(?::(\\d{2}))?\\s*(?:óra|óráig|-ig)",
    range2: "(\\d{1,2}):(\\d{2})\\s*(?:-|–)\\s*(\\d{1,2}):(\\d{2})",
    dur: [["(\\d+(?:[.,]\\d)?)\\s*(?:órán\\s+át|órás|óra\\s+hosszat)", 60], ["(\\d+)\\s*perc(?:ig|es|en\\s+át)?", 1]],
    all: "(?:mindenki|család|mindannyian)", glue: ["a", "az", "-", "–", ",", "·", "és"],
    bday: /születésnap/i, plural: false,
  },
  es: {
    wd: [["lunes"], ["martes"], ["miércoles", "miercoles"], ["jueves"], ["viernes"], ["sábados", "sabados", "sábado", "sabado"], ["domingos", "domingo"]],
    rel: [["pasado\\s+mañana", 2], ["pasado\\s+manana", 2], ["hoy", 0], ["esta\\s+noche", 0], ["mañana", 1], ["manana", 1]],
    mon: ["ene(?:ro)?", "feb(?:rero)?", "mar(?:zo)?", "abr(?:il)?", "may(?:o)?", "jun(?:io)?", "jul(?:io)?", "ago(?:sto)?", "sep(?:tiembre)?|set(?:iembre)?", "oct(?:ubre)?", "nov(?:iembre)?", "dic(?:iembre)?"],
    next: "(?:pr[oó]xim[oa]\\s+)", on: "(?:el\\s+)?", nextAfter: "(?:que\\s+viene|pr[oó]xim[oa])", monFirst: false, dmy: true, plural: false,
    rng: { from: "(?:del\\s+|desde\\s+el\\s+)?", to: "(?:-|–|al|hasta\\s+el)" },
    rec: [["(?:cada\\s+(?:dos|2)\\s+semanas|quincenal(?:mente)?)", "weekly", 2], ["(?:a\\s+diario|diariamente|cada\\s+d[ií]a|todos\\s+los\\s+d[ií]as)", "daily", 1],
      ["(?:semanalmente|cada\\s+semana|todas\\s+las\\s+semanas)", "weekly", 1], ["(?:mensualmente|cada\\s+mes|todos\\s+los\\s+meses)", "monthly", 1],
      ["(?:anualmente|cada\\s+año|todos\\s+los\\s+años)", "yearly", 1]],
    recN: "cada\\s+(\\d{1,2})\\s+(d[ií]as?|semanas?|mes(?:es)?|años?)", units: { d: "daily", s: "weekly", m: "monthly", a: "yearly" },
    every: "(?:cada|todos\\s+los)\\s+", and: "(?:\\s*[,&+]\\s*|\\s+(?:y|e)\\s+)",
    time: ["(?:a\\s+las?|desde\\s+las?)\\s+(\\d{1,2})(?:[:.](\\d{2}))?(?:\\s*h)?(?:\\s+(de\\s+la\\s+(?:mañana|tarde|noche)))?", "(\\d{1,2}):(\\d{2})(?:\\s*h)?"],
    range: "(?:de|desde\\s+las?)\\s+(\\d{1,2})(?:[:.](\\d{2}))?\\s*(?:-|–|a|hasta\\s+las?)\\s*(\\d{1,2})(?:[:.](\\d{2}))?(?:\\s*h)?",
    range2: "(\\d{1,2}):(\\d{2})\\s*(?:-|–|a)\\s*(\\d{1,2}):(\\d{2})(?:\\s*h)?",
    dur: [["(?:durante\\s+)?(\\d+(?:[.,]\\d)?)\\s*(?:horas?|h)(?![\\p{L}])", 60], ["(?:durante\\s+)?(\\d+)\\s*min(?:utos?)?", 1]],
    all: "(?:toda\\s+la\\s+familia|la\\s+familia|todos)", glue: ["el", "la", "las", "los", "a", "de", "del", "para", "con", "y", "en", "-", "–", ",", "·"],
    bday: /cumpleaños|cumpleanos|cumple(?![\p{L}])/iu, forWho: "para",
  },
  fr: {
    wd: [["lundis", "lundi"], ["mardis", "mardi"], ["mercredis", "mercredi"], ["jeudis", "jeudi"], ["vendredis", "vendredi"], ["samedis", "samedi"], ["dimanches", "dimanche"]],
    rel: [["apr[eè]s[-\\s]demain", 2], ["aujourd['’]hui", 0], ["ce\\s+soir", 0], ["demain", 1]],
    mon: ["janv(?:ier)?", "févr(?:ier)?|fevr(?:ier)?", "mars", "avr(?:il)?", "mai", "juin", "juil(?:let)?", "août|aout", "sept(?:embre)?", "oct(?:obre)?", "nov(?:embre)?", "déc(?:embre)?|dec(?:embre)?"],
    next: "(?:prochain\\s+)", on: "(?:le\\s+)?", nextAfter: "(?:prochain)", monFirst: false, dmy: true, plural: false,
    rng: { from: "(?:du\\s+)?", to: "(?:-|–|au)" },
    rec: [["(?:toutes\\s+les\\s+(?:deux|2)\\s+semaines|une\\s+semaine\\s+sur\\s+deux)", "weekly", 2], ["(?:tous\\s+les\\s+jours|chaque\\s+jour|quotidiennement)", "daily", 1],
      ["(?:toutes\\s+les\\s+semaines|chaque\\s+semaine|hebdomadaire)", "weekly", 1], ["(?:tous\\s+les\\s+mois|chaque\\s+mois|mensuel(?:lement)?)", "monthly", 1],
      ["(?:tous\\s+les\\s+ans|chaque\\s+année|chaque\\s+annee|annuel(?:lement)?)", "yearly", 1]],
    recN: "tou(?:te)?s\\s+les\\s+(\\d{1,2})\\s+(jours|semaines|mois|ans)", units: { j: "daily", s: "weekly", m: "monthly", a: "yearly" },
    every: "(?:chaque|tous\\s+les)\\s+", and: "(?:\\s*[,&+]\\s*|\\s+et\\s+)",
    time: ["(?:à|a|vers|de)\\s+(\\d{1,2})\\s*(?:h|heures?)(?:\\s*(\\d{2}))?", "(\\d{1,2})\\s*h\\s*(\\d{2})?", "(?:à\\s+)?(\\d{1,2}):(\\d{2})"],
    range: "(?:de\\s+)?(\\d{1,2})\\s*h\\s*(\\d{2})?\\s*(?:-|–|à)\\s*(\\d{1,2})\\s*h\\s*(\\d{2})?",
    range2: "(?:de\\s+)?(\\d{1,2}):(\\d{2})\\s*(?:-|–|à)\\s*(\\d{1,2}):(\\d{2})",
    dur: [["pendant\\s+(\\d+(?:[.,]\\d)?)\\s*(?:heures?|h)(?![\\p{L}])", 60], ["(\\d+(?:[.,]\\d)?)\\s*heures?", 60], ["(?:pendant\\s+)?(\\d+)\\s*min(?:utes?)?", 1]],
    all: "(?:toute\\s+la\\s+famille|tout\\s+le\\s+monde|la\\s+famille|tous)", glue: ["le", "la", "les", "l'", "à", "a", "de", "du", "pour", "avec", "et", "en", "-", "–", ",", "·"],
    bday: /anniversaire|anniv(?![\p{L}])/iu, forWho: "pour", durFirst: true,
  },
  it: {
    wd: [["lunedì", "lunedi"], ["martedì", "martedi"], ["mercoledì", "mercoledi"], ["giovedì", "giovedi"], ["venerdì", "venerdi"], ["sabati", "sabato"], ["domeniche", "domenica"]],
    rel: [["dopodomani", 2], ["oggi", 0], ["stasera", 0], ["domani", 1]],
    mon: ["genn(?:aio)?|gen", "febb(?:raio)?|feb", "mar(?:zo)?", "apr(?:ile)?", "magg(?:io)?|mag", "giu(?:gno)?", "lug(?:lio)?", "ago(?:sto)?", "sett(?:embre)?|set", "ott(?:obre)?", "nov(?:embre)?", "dic(?:embre)?"],
    next: "(?:prossim[oa]\\s+)", on: "(?:il\\s+|la\\s+|l['’]\\s*)?", nextAfter: "(?:prossim[oa])", monFirst: false, dmy: true, plural: false,
    rng: { from: "(?:dal\\s+|dall['’]\\s*)?", to: "(?:-|–|al|all['’])" },
    rec: [["(?:ogni\\s+(?:due|2)\\s+settimane|a\\s+settimane\\s+alterne|quindicinale)", "weekly", 2], ["(?:ogni\\s+giorno|tutti\\s+i\\s+giorni|quotidianamente)", "daily", 1],
      ["(?:ogni\\s+settimana|tutte\\s+le\\s+settimane|settimanalmente)", "weekly", 1], ["(?:ogni\\s+mese|tutti\\s+i\\s+mesi|mensilmente)", "monthly", 1],
      ["(?:ogni\\s+anno|tutti\\s+gli\\s+anni|annualmente)", "yearly", 1]],
    recN: "ogni\\s+(\\d{1,2})\\s+(giorni|settimane|mesi|anni)", units: { g: "daily", s: "weekly", m: "monthly", a: "yearly" },
    every: "(?:ogni|tutti\\s+i|tutte\\s+le)\\s+", and: "(?:\\s*[,&+]\\s*|\\s+(?:e|ed)\\s+)",
    time: ["(?:alle|all['’]|dalle|ore)\\s*(\\d{1,2})(?:[:.](\\d{2}))?", "(\\d{1,2}):(\\d{2})"],
    range: "(?:dalle\\s+(?:ore\\s+)?|dall['’]\\s*)(\\d{1,2})(?:[:.](\\d{2}))?\\s*(?:-|–|alle|all['’])\\s*(\\d{1,2})(?:[:.](\\d{2}))?",
    range2: "(\\d{1,2}):(\\d{2})\\s*(?:-|–)\\s*(\\d{1,2}):(\\d{2})",
    dur: [["(?:per\\s+)?(\\d+(?:[.,]\\d)?)\\s*(?:ore|ora|h)(?![\\p{L}])", 60], ["(?:per\\s+)?(\\d+)\\s*min(?:uti)?", 1]],
    all: "(?:tutta\\s+la\\s+famiglia|la\\s+famiglia|tutti)", glue: ["il", "lo", "la", "l'", "alle", "a", "di", "del", "per", "con", "e", "in", "-", "–", ",", "·"],
    bday: /compleanno/iu, forWho: "per",
  },
};

function fkQuick(text, lang, users, uname, now = new Date()) {
  const L = QA[lang] || QA.de;
  const today = sod(now);
  let w = " " + String(text || "").replace(/\s+/g, " ") + " ";
  const res = { users: [], all_day: false, date: null, date2: null, time: null, end: null, dur: null, rec: null, location: "" };
  const take = (re, fn) => {
    const rx = new RegExp(re, "iu");
    const m = w.match(rx);
    if (!m) return false;
    if (fn(m) === false) return false;
    w = w.slice(0, m.index) + " " + w.slice(m.index + m[0].length);
    return true;
  };
  const wdRe = (i) => L.wd[i].join("|");
  const allWd = L.wd.map((_, i) => `(?:${wdRe(i)})`).join("|");
  const wdIdx = (str) => L.wd.findIndex((names) => new RegExp(`^(?:${names.join("|")})\\.?$`, "iu").test(str.trim()));
  const nextWd = (i, force) => { let diff = (i - ((today.getDay() + 6) % 7) + 7) % 7; if (force && diff === 0) diff = 7; return addDays(today, diff); };
  const fixYear = (d, explicit) => (!explicit && d < addDays(today, -1) ? new Date(d.getFullYear() + 1, d.getMonth(), d.getDate()) : d);
  take("\\s@\\s*([^@]+?)\\s*$", (m) => { res.location = m[1].trim(); });
  for (const [re, freq, n] of L.rec) if (take(QB + re + QE, () => { res.rec = { freq, interval: n }; })) break;
  if (!res.rec) take(QB + L.recN + QE, (m) => {
    const u = Object.entries(L.units).find(([k]) => m[2].toLowerCase().startsWith(k));
    res.rec = { freq: u ? u[1] : "weekly", interval: Math.max(1, Math.min(99, +m[1])) };
  });
  const byRe = `${QB}${L.every}((?:${allWd})\\.?(?:${L.and}(?:${allWd})\\.?)*)${QE}`;
  const plural = L.plural === false ? null : `${QB}((?:${L.wd.map((n) => n[0]).join("|")})(?:${L.and}(?:${L.wd.map((n) => n[0]).join("|")}))*)${QE}`;
  const byday = (str) => str.split(new RegExp(L.and, "iu")).map(wdIdx).filter((i) => i >= 0);
  if (!take(byRe, (m) => { const b = byday(m[1]); if (!b.length) return false; res.rec = { freq: "weekly", interval: res.rec?.interval || 1, byday: b }; })) {
    if (plural) take(plural, (m) => { const b = byday(m[1]); if (!b.length) return false; res.rec = { freq: "weekly", interval: res.rec?.interval || 1, byday: b }; });
  }
  const ymdOk = (y, mo, d) => { const x = new Date(y, mo - 1, d); return x.getMonth() === mo - 1 && x.getDate() === d ? x : null; };
  if (lang !== "hu") take(QB + "(\\d{1,2})\\.(\\d{1,2})\\.\\s*(?:-|–|bis)\\s*(\\d{1,2})\\.(\\d{1,2})\\.(\\d{2,4})?" + "(?![\\p{N}])", (m) => {
    const y2 = m[5] ? (+m[5] < 100 ? 2000 + +m[5] : +m[5]) : null;
    let a = ymdOk(y2 && +m[2] > +m[4] ? y2 - 1 : (y2 || today.getFullYear()), +m[2], +m[1]);
    if (!a) return false;
    a = fixYear(a, !!y2);
    let b = ymdOk(a.getFullYear(), +m[4], +m[3]);
    if (b && b < a) b = ymdOk(a.getFullYear() + 1, +m[4], +m[3]);
    if (!b) return false;
    res.date = a; res.date2 = b;
  });
  if (!res.date && lang !== "hu") take(QB + "(\\d{1,2})\\.?\\s*(?:-|–|bis)\\s*(\\d{1,2})\\.(\\d{1,2})\\.(\\d{2,4})?" + "(?![\\p{N}])", (m) => {
    const y = m[4] ? (+m[4] < 100 ? 2000 + +m[4] : +m[4]) : today.getFullYear();
    const a = ymdOk(y, +m[3], +m[1]), b = ymdOk(y, +m[3], +m[2]); if (!a || !b || b < a) return false;
    res.date = fixYear(a, !!m[4]); res.date2 = addDays(res.date, Math.round((b - a) / 864e5));
  });
  const monRe = L.mon.map((x) => `(?:${x})`).join("|");
  const monIdx = (str) => L.mon.findIndex((x) => new RegExp(`^(?:${x})$`, "iu").test(str)) + 1;
  if (!res.date && L.rng) {
    const D = "(\\d{1,2})(?:er|º)?", DE = "\\s+(?:de\\s+)?", END = "(?![\\p{L}\\p{N}])";
    const span = (a, b) => { if (!a || !b) return false; a = fixYear(a, false); if (b < a) b = new Date(b.getFullYear() + 1, b.getMonth(), b.getDate()); if (b < a) return false; res.date = a; res.date2 = b; };
    const y = today.getFullYear();
    take(QB + L.rng.from + D + DE + `(${monRe})\\.?\\s*` + L.rng.to + "\\s*" + D + DE + `(${monRe})\\.?` + END,
      (m) => span(ymdOk(y, monIdx(m[2]), +m[1]), ymdOk(y, monIdx(m[4]), +m[3])));
    if (!res.date) take(QB + L.rng.from + D + "\\s*" + L.rng.to + "\\s*" + D + DE + `(${monRe})\\.?` + END, (m) => {
      const mo = monIdx(m[3]); const a = ymdOk(y, mo, +m[1]), b = ymdOk(y, mo, +m[2]);
      return a && b && b >= a ? span(a, b) : false;
    });
    if (!res.date) take(QB + L.rng.from + "(\\d{1,2})/(\\d{1,2})\\s*" + L.rng.to + "\\s*(\\d{1,2})/(\\d{1,2})(?:/(\\d{2,4}))?" + END, (m) => {
      const y2 = m[5] ? (+m[5] < 100 ? 2000 + +m[5] : +m[5]) : null;
      const a = ymdOk(y2 && +m[2] > +m[4] ? y2 - 1 : (y2 || y), +m[2], +m[1]); if (!a) return false;
      let b = ymdOk(a.getFullYear(), +m[4], +m[3]); if (b && b < a) b = ymdOk(a.getFullYear() + 1, +m[4], +m[3]);
      if (!b) return false; res.date = y2 ? a : fixYear(a, false); res.date2 = y2 ? b : (res.date > a ? new Date(b.getFullYear() + 1, b.getMonth(), b.getDate()) : b);
    });
  }
  if (!res.date && (lang === "en" || lang === "hu")) {
    const y = today.getFullYear(), END = "(?![\\p{L}\\p{N}])";
    const M = `(${monRe})\\.?\\s*`, D = lang === "hu" ? "(\\d{1,2})\\.?(?:-?(?:[aáeé]?t[óő]l|j[eé]t[óő]l|[aáeé]?ig|j[eé]ig))?" : "(\\d{1,2})(?:st|nd|rd|th)?";
    const TO = lang === "hu" ? "\\s*(?:-|–)?\\s*" : "\\s*(?:-|–|to|until|till)\\s*", FROM = lang === "en" ? "(?:from\\s+)?" : "";
    const span = (a, b) => { if (!a || !b) return false; a = fixYear(a, false); if (b < a) b = new Date(b.getFullYear() + 1, b.getMonth(), b.getDate()); if (b < a) return false; res.date = a; res.date2 = b; };
    take(QB + FROM + M + D + TO + M + D + END, (m) => span(ymdOk(y, monIdx(m[1]), +m[2]), ymdOk(y, monIdx(m[3]), +m[4])));
    if (!res.date && lang === "en") take(QB + FROM + D + "\\s+" + M + TO + D + "\\s+" + M.replace("\\s*", "") + END, (m) => span(ymdOk(y, monIdx(m[2]), +m[1]), ymdOk(y, monIdx(m[4]), +m[3])));
    const D2 = lang === "hu" ? "(\\d{1,2})\\.?(?:-?(?:[aáeé]?t[óő]l|j[eé]t[óő]l)\\s+|\\s*(?:-|–)\\s*)(\\d{1,2})\\.?(?:-?(?:[aáeé]?ig|j[eé]ig))?" : D + TO + D;
    if (!res.date) take(QB + FROM + M + D2 + END, (m) => {
      const mo = monIdx(m[1]); const a = ymdOk(y, mo, +m[2]), b = ymdOk(y, mo, +m[3]);
      return a && b && b >= a ? span(a, b) : false;
    });
  }
  if (!res.date) {
    const pats = lang === "hu"
      ? [["(\\d{4})\\.\\s?(\\d{1,2})\\.\\s?(\\d{1,2})\\.?", (m) => ymdOk(+m[1], +m[2], +m[3]), true],
        ["(\\d{1,2})\\.\\s?(\\d{1,2})\\.", (m) => ymdOk(today.getFullYear(), +m[1], +m[2]), false],
        [`(${monRe})\\.?\\s*(\\d{1,2})\\.?(?:-?(?:[áé]n|jén|i))?`, (m) => ymdOk(today.getFullYear(), L.mon.findIndex((x) => new RegExp(`^(?:${x})$`, "iu").test(m[1])) + 1, +m[2]), false]]
      : [["(\\d{1,2})\\.(\\d{1,2})\\.(\\d{2,4})?", (m) => ymdOk(m[3] ? (+m[3] < 100 ? 2000 + +m[3] : +m[3]) : today.getFullYear(), +m[2], +m[1]), null],
        [`(\\d{1,2})(?:\\.|st|nd|rd|th|er|º)?\\s+(?:de\\s+)?(${monRe})\\.?`, (m) => ymdOk(today.getFullYear(), monIdx(m[2]), +m[1]), false],
        ...(L.monFirst === false ? [] : [[`(${monRe})\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?`, (m) => ymdOk(today.getFullYear(), monIdx(m[1]), +m[2]), false]]),
        ...(L.dmy ? [["(\\d{1,2})/(\\d{1,2})(?:/(\\d{2,4}))?", (m) => ymdOk(m[3] ? (+m[3] < 100 ? 2000 + +m[3] : +m[3]) : today.getFullYear(), +m[2], +m[1]), null]] : []),
        ...(lang === "en" ? [["(\\d{1,2})/(\\d{1,2})(?:/(\\d{2,4}))?", (m) => ymdOk(m[3] ? (+m[3] < 100 ? 2000 + +m[3] : +m[3]) : today.getFullYear(), +m[1], +m[2]), null]] : [])];
    for (const [re, fn, explicit] of pats) {
      if (take(QB + L.on + re + "(?![\\p{L}\\p{N}])", (m) => { const d = fn(m); if (!d) return false; res.date = fixYear(d, explicit === null ? !!m[3] : explicit); })) break;
    }
  }
  if (!res.date) for (const [word, off] of L.rel) if (take(QB + word + QE, () => { res.date = addDays(today, off); })) break;
  if (!res.date) take(`${QB}(?:(${L.next})${L.on}|${L.on}(${L.next})?)(${allWd})\\.?(?:\\s+(${L.nextAfter || "(?!)"}))?${QE}`, (m) => {
    const i = wdIdx(m[3]); if (i < 0) return false; res.date = nextWd(i, !!(m[1] || m[2] || m[4]));
  });
  const toMin = (h, m, ap) => {
    let H = +h;
    if (ap) { ap = ap.toLowerCase(); const pm = ap === "pm" || /tarde|noche/.test(ap); if (pm && H < 12) H += 12; if (ap === "am" && H === 12) H = 0; }
    return H <= 24 && +(m || 0) < 60 ? H * 60 + +(m || 0) : null;
  };
  const okRange = (a, b) => a !== null && b !== null && b > a;
  const takeDur = () => { for (const [re, f] of L.dur) if (take(QB + re + QE, (m) => { const v = parseFloat(m[1].replace(",", ".")) * f; if (!(v > 0 && v <= 24 * 60)) return false; res.dur = Math.round(v); })) break; };
  if (L.durFirst) takeDur();
  if (lang === "en") {
    take(QB + L.range + QE, (m) => { const ap2 = m[6], ap1 = m[3] || ap2; const a = toMin(m[1], m[2], ap1), b = toMin(m[4], m[5], ap2); if (!okRange(a, b)) return false; res.time = a; res.end = b; });
  } else {
    take(QB + L.range + QE, (m) => { const a = toMin(m[1], m[2]), b = toMin(m[3], m[4]); if (!okRange(a, b)) return false; res.time = a; res.end = b; });
  }
  if (res.time === null) take(QB + L.range2 + QE, (m) => { const a = toMin(m[1], m[2]), b = toMin(m[3], m[4]); if (!okRange(a, b)) return false; res.time = a; res.end = b; });
  if (res.time === null) take(QB + "(\\d{1,2})(?::(\\d{2}))?\\s*[-–]\\s*(\\d{1,2}):(\\d{2})" + QE, (m) => { const a = toMin(m[1], m[2]), b = toMin(m[3], m[4]); if (!okRange(a, b)) return false; res.time = a; res.end = b; });
  if (res.time === null) take(QB + "(\\d{1,2}):(\\d{2})\\s*[-–]\\s*(\\d{1,2})(?![:.]?\\d)" + QE, (m) => { const a = toMin(m[1], m[2]), b = toMin(m[3], null); if (!okRange(a, b)) return false; res.time = a; res.end = b; });
  if (res.time === null) for (const re of L.time) if (take(QB + re + QE, (m) => { const t = toMin(m[1], m[2], lang === "en" || lang === "es" ? m[3] : null); if (t === null || t >= 1440) return false; res.time = t; })) break;
  if (!L.durFirst) takeDur();
  if (take(QB + L.all + QE, () => { res.users = users.filter((u) => !u.household && !u.celebration).map((u) => u.id); })) {}
  const words = () => w.split(/[\s,;:!?()]+/).filter(Boolean);
  for (const u of users) {
    const name = String(uname(u) || "").trim();
    if (!name || res.users.includes(u.id)) continue;
    const fold = (x) => x.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
    if (!u.name && (u.household || u.celebration) && /\s/.test(name)) {
      const esc = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
      if (take(QB + esc + QE, () => {})) res.users.push(u.id);
      continue;
    }
    const first = fold(name.split(/\s+/)[0]);
    const word = words().find((x) => { const lx = fold(x); return lx === first || (first.length >= 3 && lx.startsWith(first) && lx.length - first.length <= 4); });
    if (word) {
      res.users.push(u.id);
      w = w.replace(new RegExp(`${QB}(?:für\\s+|for\\s+|bei\\s+${L.forWho ? `|${L.forWho}\\s+` : ""})?${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}${QE}`, "iu"), " ");
    }
  }
  let t = w.replace(/\s+/g, " ").trim();
  const glue = new RegExp(`^(?:(?:${L.glue.map((g) => g.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?:\\s+|$))+|(?:\\s+(?:${L.glue.map((g) => g.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")}))+$`, "iu");
  for (let i = 0; i < 3; i++) t = t.replace(glue, "").trim();
  t = t.replace(/^[,;·\-–\s]+|[,;·\-–\s]+$/g, "");
  res.title = t ? t.charAt(0).toUpperCase() + t.slice(1) : "";
  if (res.rec && res.rec.byday && !res.date) res.date = nextWd(res.rec.byday[0], false);
  const birthday = L.bday.test(res.title) || res.users.includes("fe");
  if (birthday && !res.rec) res.rec = { freq: "yearly", interval: 1 };
  const out = { title: res.title, users: res.users, location: res.location, rec: res.rec, found: { date: !!res.date, time: res.time !== null } };
  const day = res.date || null;
  if (res.time === null && (day || birthday)) {
    out.all_day = true; out.sd = day ? ymd(day) : null; out.ed = day ? ymd(res.date2 || day) : null;
  } else {
    out.all_day = false;
    if (res.time !== null) {
      const base = day || today;
      const s = new Date(base); s.setHours(0, res.time, 0, 0);
      const e = res.end !== null ? new Date(new Date(base).setHours(0, res.end, 0, 0)) : new Date(s.getTime() + (res.dur || 60) * 60000);
      out.sd = ymd(s); out.st = hm(s); out.ed = ymd(e); out.et = hm(e);
    } else {
      out.sd = null; out.dur = res.dur;
    }
  }
  return out;
}
const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const isoWeek = (d) => {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((t - y0) / 86400000 + 1) / 7);
};
const localIso = (d) => {
  const off = -d.getTimezoneOffset();
  const s = off >= 0 ? "+" : "-";
  return `${ymd(d)}T${hm(d)}:00${s}${pad(Math.floor(Math.abs(off) / 60))}:${pad(Math.abs(off) % 60)}`;
};
const hexRgb = (hex) => {
  const h = (hex || "#888888").replace("#", "");
  const v = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  return [parseInt(v.slice(0, 2), 16), parseInt(v.slice(2, 4), 16), parseInt(v.slice(4, 6), 16)];
};
let _fkCtx = null;
const flatten = (fg, bg) => {
  try {
    if (!_fkCtx) { const c = document.createElement("canvas"); c.width = c.height = 1; _fkCtx = c.getContext("2d", { willReadFrequently: true }); }
    const x = _fkCtx; x.globalAlpha = 1; x.clearRect(0, 0, 1, 1);
    x.fillStyle = "#fff"; x.fillStyle = bg || "#fff"; x.fillRect(0, 0, 1, 1);
    if (fg) { x.fillStyle = "rgba(0,0,0,0)"; x.fillStyle = fg; x.fillRect(0, 0, 1, 1); }
    const d = x.getImageData(0, 0, 1, 1).data;
    return `rgb(${d[0]},${d[1]},${d[2]})`;
  } catch (e) { return bg || "#fff"; }
};
const mixOn = (hex, a, base) => {
  const [r, g, b] = hexRgb(hex);
  const m = /(\d+)\D+(\d+)\D+(\d+)/.exec(base || "") || [0, 255, 255, 255];
  return `rgb(${Math.round(r * a + m[1] * (1 - a))},${Math.round(g * a + m[2] * (1 - a))},${Math.round(b * a + m[3] * (1 - a))})`;
};
const rgba = (hex, a) => { const [r, g, b] = hexRgb(hex); return `rgba(${r},${g},${b},${a})`; };
const textOn = (hex) => {
  const [r, g, b] = hexRgb(hex).map((c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.45 ? "#1c1c1c" : "#ffffff";
};
const longDate = (d) => T.longDate(T.wdLong[(d.getDay() + 6) % 7], d.getDate(), T.months[d.getMonth()], d.getFullYear());

const STYLE = `
:host { display:block; --fk-radius:12px; --fk-hour:52px; --fk-red:#d93025; --fk-ferien-strong:#2e9e5a;
    --fk-ferien:rgba(46,160,90,.09); --fk-ferien-other:rgba(46,160,90,.09); --fk-band:rgba(46,158,90,.55); --fk-dim:var(--secondary-text-color,#9e9e9e); }

* { box-sizing:border-box; }
.card { overflow:clip; }
.card { background:var(--fk-bg, var(--ha-card-background, var(--card-background-color, #fff))); color:var(--primary-text-color, #212121);
  border-radius:var(--ha-card-border-radius, 12px); box-shadow:var(--ha-card-box-shadow, none);
  border:var(--ha-card-border-width,1px) solid var(--ha-card-border-color, var(--fk-line, var(--divider-color,#e0e0e0)));
  font-family:var(--paper-font-body1_-_font-family, var(--ha-font-family-body, Roboto, "Segoe UI", sans-serif)); position:relative; }
button { font:inherit; color:inherit; cursor:pointer; }
.top { display:flex; align-items:center; gap:12px; padding:14px 16px 8px; flex-wrap:wrap; }
.nav { display:flex; align-items:center; gap:4px; }
.icon-btn { width:38px; height:38px; border-radius:50%; border:none; background:transparent; display:inline-flex; align-items:center; justify-content:center; }
.icon-btn:hover { background:var(--fk-bg2, var(--secondary-background-color,#f2f2f2)); }
.icon-btn svg { width:22px; height:22px; fill:currentColor; }
.today-btn { border:1px solid var(--fk-line, var(--divider-color,#ddd)); background:transparent; border-radius:20px; padding:6px 14px; font-size:14px; }
.today-btn:hover { background:var(--fk-bg2, var(--secondary-background-color,#f2f2f2)); }
.title { font-size:22px; font-weight:500; flex:1; min-width:0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.title .tshort { display:none; }
.top.tfit1 .title .tlong { display:none; } .top.tfit1 .title .tshort { display:inline; } .top.tfit1 .title small { display:none; }
.top.tfit2 .title { font-size:15px !important; }
.top.tfit3 .seg button { padding:6px 7px !important; font-size:12.5px !important; } .top.tfit3 .today-btn { padding:5px 7px !important; }
.top.tfit3 .today-btn svg { display:none; } .top.tfit3 .clockbox { padding:3px 8px !important; } .top.tfit3 .clockbox .clk { font-size:19px !important; }
.title small { color:var(--secondary-text-color,#727272); font-size:14px; font-weight:400; margin-left:8px; }
.seg { display:inline-flex; border:1px solid var(--fk-line, var(--divider-color,#ddd)); border-radius:20px; overflow:hidden; }
.seg button { border:none; background:transparent; padding:7px 16px; font-size:14px; }
.seg button + button { border-left:1px solid var(--fk-line, var(--divider-color,#ddd)); }
.seg button.on { background:var(--primary-color,#03a9f4); color:var(--text-primary-color,#fff); }
.add-top { border:none; background:var(--primary-color,#03a9f4); color:var(--text-primary-color,#fff); border-radius:20px; padding:8px 16px 8px 12px; font-size:14px; font-weight:500; display:inline-flex; align-items:center; gap:6px; }
.ro { display:inline-flex; align-items:center; gap:6px; font-size:13px; color:var(--secondary-text-color,#777); padding:6px 12px; border-radius:16px; background:var(--fk-bg2, var(--secondary-background-color,#f2f2f2)); }
.ro svg { width:16px; height:16px; fill:currentColor; }
.narrow .ro { order:2; padding:8px; }
.narrow .ro span { display:none; }
.add-top svg { width:20px; height:20px; fill:currentColor; }
.chips { display:flex; gap:8px; padding:4px 16px 12px; overflow-x:auto; scrollbar-width:none; }
.chips::-webkit-scrollbar { display:none; }
.chip { display:inline-flex; align-items:center; gap:7px; padding:5px 12px 5px 6px; border-radius:18px; font-size:14px; white-space:nowrap;
  border:1px solid var(--fk-line, var(--divider-color,#ddd)); background:transparent; }
.chip .dot { min-width:24px; height:20px; padding:0 4px; border-radius:10px; display:inline-flex; align-items:center; justify-content:center; font-size:11px; font-weight:600; letter-spacing:.02em; }
.chip.off { opacity:.45; }
.solid .tev .t, .solid .age { opacity:1; }
.solid .chip.off { opacity:1; color:var(--secondary-text-color,#888); border-style:dashed; }
.chip.off .dot { background:transparent !important; border:2px solid currentColor; color:inherit !important; }
.chip.extra .dot { border-radius:5px; }
.month { display:grid; border-top:1px solid var(--fk-line, var(--divider-color,#e0e0e0)); }
.month.wk { grid-template-columns:34px repeat(7, 1fr); }
.month.nowk { grid-template-columns:repeat(7, 1fr); }
.mh { text-align:center; font-size:12px; font-weight:500; color:var(--secondary-text-color,#727272); padding:8px 0 6px; text-transform:uppercase; letter-spacing:.04em; }
.kw { font-size:11px; color:var(--secondary-text-color,#999); text-align:center; padding-top:9px; border-bottom:1px solid var(--fk-line, var(--divider-color,#e0e0e0)); }
.cell { min-height:118px; border-left:1px solid var(--fk-line, var(--divider-color,#e0e0e0)); border-bottom:1px solid var(--fk-line, var(--divider-color,#e0e0e0)); padding:4px 4px 6px; cursor:pointer; min-width:0; position:relative; }
.month.nowk .cell:nth-child(7n+8) { border-left:none; }
.cell.other { background:var(--fk-bg2, var(--secondary-background-color, rgba(0,0,0,.025))); }
.cell.other .dnum { opacity:.45; }
.solid .cell.other .dnum { opacity:1; color:var(--fk-dim); }
.cell.ferien { background-image:linear-gradient(var(--fk-ferien), var(--fk-ferien)); }
.solid .cell.other.ferien { background-image:linear-gradient(var(--fk-ferien-other), var(--fk-ferien-other)); }
.cell.sel { box-shadow:inset 0 0 0 2px var(--primary-color,#03a9f4); }
[data-rd] { -webkit-user-select:none; user-select:none; -webkit-touch-callout:none; }
.cell.rng::after, .tg-head .rng::after { content:""; position:absolute; inset:0; background:var(--primary-color,#03a9f4); opacity:.14; pointer-events:none; }
.tg-head > div { position:relative; }
.cell.rng.rs { box-shadow:inset 3px 0 0 var(--primary-color,#03a9f4); }
.cell.rng.re { box-shadow:inset -3px 0 0 var(--primary-color,#03a9f4); }
.cell.rng.rs.re { box-shadow:inset 3px 0 0 var(--primary-color,#03a9f4), inset -3px 0 0 var(--primary-color,#03a9f4); }
.rngbar { display:inline-flex; align-items:center; gap:4px; flex:none; padding:0 4px 0 12px; height:32px; border-radius:16px; font-size:13.5px; font-weight:500;
  background:var(--primary-color,#03a9f4); color:var(--text-primary-color,#fff); white-space:nowrap; }
.rngbar button { all:unset; cursor:pointer; width:26px; height:26px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:15px; }
.rngbar button:hover { background:rgba(255,255,255,.2); }
.chead { display:flex; align-items:center; gap:4px; min-height:26px; }
.dnum { width:26px; height:26px; border-radius:50%; display:inline-flex; align-items:center; justify-content:center; font-size:13px; font-weight:500; flex:none; }
.cell.we .dnum { color:var(--secondary-text-color,#727272); }
.cell.hol .dnum { color:var(--fk-red); }
.cell.today .dnum { background:var(--primary-color,#03a9f4); color:var(--text-primary-color,#fff); }
.hname { font-size:11px; color:var(--fk-red); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.flabel.in { margin:0 0 0 2px !important; }
.month.mw { display:block; }
.mrow { display:grid; position:relative; }
.mw.wk .mrow { grid-template-columns:34px repeat(7, minmax(0, 1fr)); }
.mw.nowk .mrow { grid-template-columns:repeat(7, minmax(0, 1fr)); }
.mw.nowk .mrow > .cell:first-child { border-left:none; }
.mrow .bars { position:absolute; left:0; right:0; top:31px; display:grid; grid-template-columns:inherit; grid-auto-rows:20px; row-gap:2px; pointer-events:none; z-index:1; }
.mrow .fbands, .tg-all .fbands { position:absolute; left:0; right:0; top:0; height:3px; display:grid; grid-template-columns:inherit; pointer-events:none; }
.fband { background:var(--fk-band); }
.bar { pointer-events:auto; margin:0 4px; border-radius:6px; padding:0 7px; font-size:12.5px; font-weight:500; line-height:20px; height:20px;
  white-space:nowrap; overflow:hidden; text-overflow:ellipsis; cursor:pointer; }
.bar.cl { margin-left:0; border-top-left-radius:0; border-bottom-left-radius:0; }
.bar.cr { margin-right:0; border-top-right-radius:0; border-bottom-right-radius:0; }
.tg-all { position:relative; }
.tg-all .bars { position:absolute; left:0; right:0; top:3px; display:grid; grid-template-columns:inherit; grid-auto-rows:20px; row-gap:2px; pointer-events:none; }
.flabel { font-size:10.5px; color:var(--fk-ferien-strong); font-weight:500; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; margin:-2px 0 2px 4px; }
.ev { display:flex; align-items:center; gap:5px; font-size:12.5px; line-height:1.25; padding:2px 6px; border-radius:6px; margin-top:2px; white-space:nowrap; overflow:hidden; cursor:pointer; }
@media (hover:hover) and (pointer:fine) { .ev:hover, .bar:hover { filter:brightness(.96); } }
.ev .t { font-variant-numeric:tabular-nums; color:var(--secondary-text-color,#666); flex:none; }
.ev .n { overflow:hidden; text-overflow:ellipsis; }
.ev.timed:hover { background:var(--fk-bg2, var(--secondary-background-color,#f2f2f2)); }
.ev.allday { font-weight:500; }
.ev.cont-l { border-top-left-radius:0; border-bottom-left-radius:0; margin-left:-5px; padding-left:11px; }
.ev.cont-r { border-top-right-radius:0; border-bottom-right-radius:0; margin-right:-5px; }
.ev.cont-r { overflow:visible; }
.ev.cont-r .n { position:relative; z-index:2; overflow:visible; }
.dots { display:inline-flex; gap:2px; flex:none; }
.dots i { width:8px; height:8px; border-radius:50%; display:block; }
.more { font-size:12px; color:var(--secondary-text-color,#666); padding:2px 6px; font-weight:500; }
.more:hover { text-decoration:underline; }
.narrow .cell { min-height:56px; padding:3px 1px; text-align:center; }
.narrow .chead { justify-content:center; }
.narrow .mdots { display:flex; justify-content:center; gap:3px; flex-wrap:wrap; padding:0 2px; }
.narrow .mdots i { width:7px; height:7px; border-radius:50%; display:block; }
.narrow .mdots b { font-size:9px; color:var(--secondary-text-color,#888); line-height:7px; }
.agenda { padding:6px 12px 90px; }
.ag-day { padding:14px 4px 4px; font-size:13px; font-weight:600; color:var(--secondary-text-color,#666); display:flex; gap:8px; align-items:baseline; flex-wrap:wrap; }
.ag-day.today { color:var(--primary-color,#03a9f4); }
.ag-day .hn { color:var(--fk-red); font-weight:500; }
.ag-day .fn { color:var(--fk-ferien-strong); font-weight:500; }
.ag-item { display:flex; gap:12px; align-items:stretch; padding:10px 12px; border-radius:var(--fk-radius); margin-top:6px; cursor:pointer;
  background:var(--fk-bg2, var(--secondary-background-color,#f6f6f6)); }
.ag-item .bar { width:5px; border-radius:3px; flex:none; }
.ag-item .when { width:52px; flex:none; font-size:13px; font-variant-numeric:tabular-nums; color:var(--secondary-text-color,#666); line-height:1.35; }
.ag-item .what { flex:1; min-width:0; }
.ag-del { all:unset; box-sizing:border-box; flex:none; align-self:center; width:38px; height:38px; margin:-4px -4px -4px 0; border-radius:50%;
  display:flex; align-items:center; justify-content:center; cursor:pointer; color:var(--secondary-text-color,#777); }
.ag-del svg { width:21px; height:21px; fill:currentColor; }
.ag-del:hover, .ag-del:focus-visible { color:var(--fk-red); background:rgba(217,48,37,.1); }
.ag-item .what .n { font-size:15px; font-weight:500; overflow:hidden; text-overflow:ellipsis; }
.ag-item .what .m { font-size:12.5px; color:var(--secondary-text-color,#777); margin-top:3px; display:flex; gap:5px; flex-wrap:wrap; align-items:center; }
.tag { display:inline-flex; align-items:center; gap:4px; font-size:11.5px; padding:1px 8px 1px 3px; border-radius:10px; background:var(--fk-bg, var(--card-background-color,#fff)); }
.tag i { width:10px; height:10px; border-radius:50%; display:block; }
.empty { padding:18px 6px; color:var(--secondary-text-color,#888); font-size:14px; }
.tg { border-top:1px solid var(--fk-line, var(--divider-color,#e0e0e0)); }
.tg-head, .tg-all, .tg-body { display:grid; }
.tg-head > div { text-align:center; padding:8px 2px 6px; min-width:0; }
.tg-head .wd { font-size:12px; text-transform:uppercase; letter-spacing:.04em; color:var(--secondary-text-color,#727272); font-weight:500; }
.tg-head .dn { font-size:22px; font-weight:400; width:40px; height:40px; line-height:40px; border-radius:50%; margin:2px auto 0; cursor:pointer; }
.tg-head .today .dn { background:var(--primary-color,#03a9f4); color:var(--text-primary-color,#fff); }
.tg-head .today .wd { color:var(--primary-color,#03a9f4); }
.tg-head .hol .dn, .tg-head .hol .wd { color:var(--fk-red); }
.tg-head .hn { font-size:10.5px; color:var(--fk-red); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; padding:0 2px; }
.tg-head .fn { font-size:10.5px; color:var(--fk-ferien-strong); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.tg-all { border-bottom:1px solid var(--fk-line, var(--divider-color,#e0e0e0)); }
.tg-all > div { padding:2px 2px 4px; min-width:0; border-left:1px solid var(--fk-line, var(--divider-color,#e0e0e0)); }
.tg-all > .bars, .tg-all > .fbands { padding:0; border-left:none; min-width:0; }
.tg-all .lbl { border-left:none; font-size:10px; color:var(--secondary-text-color,#999); text-align:right; padding:6px 6px 0 0; }
.tg-scroll { overflow-y:auto; position:relative; background:var(--fk-bg, transparent); }
.tg-body { position:relative; }
.tg-hours div.h0 { top:1px; }
.tg-hours div { height:var(--fk-hour); font-size:11px; color:var(--secondary-text-color,#999); text-align:right; padding-right:6px; position:relative; top:-7px; }
.tg-col { position:relative; border-left:1px solid var(--fk-line, var(--divider-color,#e0e0e0)); cursor:pointer;
  background-image:repeating-linear-gradient(to bottom, var(--fk-line, var(--divider-color,#e8e8e8)) 0, var(--fk-line, var(--divider-color,#e8e8e8)) 1px, transparent 1px, transparent var(--fk-hour)); }
.tg-col.ferien { background-color:var(--fk-ferien); }
.tg-col.we { background-color:var(--fk-bg2, var(--secondary-background-color,rgba(0,0,0,.02))); }
.tev { position:absolute; border-radius:8px; padding:3px 6px 3px 9px; font-size:12px; overflow:hidden; cursor:pointer; line-height:1.25; border:1px solid var(--fk-bg, var(--card-background-color,#fff)); }
.tev .stripe { position:absolute; left:0; top:0; bottom:0; width:4px; }
.tev .n { font-weight:600; }
.tev .t { opacity:.8; font-variant-numeric:tabular-nums; }
.now { position:absolute; left:-1px; right:0; height:2px; background:var(--fk-red); z-index:3; pointer-events:none; }
.now::before { content:""; position:absolute; left:-5px; top:-4px; width:10px; height:10px; border-radius:50%; background:var(--fk-red); }
.wide .fab-wrap { display:none; }
.tev { user-select:none; -webkit-user-select:none; -webkit-touch-callout:none; }
.tev .rs { position:absolute; left:0; right:0; bottom:0; height:8px; cursor:ns-resize; }
.tev.dragging { opacity:.85; box-shadow:0 6px 18px rgba(0,0,0,.25); z-index:4; transition:none; }
.tev.armed { outline:2px solid var(--primary-color,#03a9f4); }
.tev.ghost { opacity:.35; }
.toast { display:flex; align-items:center; gap:14px; }
.toast button { border:none; background:transparent; color:#8ad4ff; font-weight:600; font-size:14px; padding:2px 4px; cursor:pointer; text-transform:uppercase; }
.tl, .tr { display:flex; align-items:center; gap:12px; min-width:0; }
.tl { flex:1; }
.tr { flex:none; }
.top.kiosk { display:grid; grid-template-columns:minmax(0,1fr) auto minmax(max-content,1fr); }
.top.kiosk .tr { justify-content:flex-end; }
.top.kiosk .title { min-width:0; overflow:hidden; text-overflow:ellipsis; }
.clockbox { display:flex; align-items:baseline; gap:12px; padding:5px 18px 6px; border:1px solid var(--fk-line, var(--divider-color,#ddd));
  border-radius:16px; background:var(--fk-bg2, var(--secondary-background-color,rgba(0,0,0,.03))); white-space:nowrap; justify-self:center; }
.clockbox .clk { font-size:28px; font-weight:400; line-height:1.1; font-variant-numeric:tabular-nums; letter-spacing:-.01em; }
.clockbox .kdate { font-size:14.5px; color:var(--secondary-text-color,#666); }
.narrow .tl, .narrow .tr { display:contents; }
.card { container-type:inline-size; }
@container (max-width: 1450px) {
  .top.kiosk .icon-btn { width:34px; }
  .top.kiosk [data-a=search], .top.kiosk [data-a=menu] { margin-left:-6px; }
  .top.kiosk .today-btn { padding:6px 10px; }
  .top.kiosk .title small { display:none; }
}
@container (max-width: 1120px) {
  .wide .top:not(.kiosk) .icon-btn { width:34px; }
  .wide .top:not(.kiosk) [data-a=search], .wide .top:not(.kiosk) [data-a=menu] { margin-left:-8px; }
  .wide .top:not(.kiosk) .today-btn { padding:6px 10px; }
}
@container (max-width: 900px) {
  .top.kiosk .icon-btn, .wide .top:not(.kiosk) .icon-btn { width:30px; }
  .top.kiosk [data-a=search], .top.kiosk [data-a=menu] { margin-left:-4px; }
}
.clockbox .kd-s { display:none; }
@container (max-width: 1500px) { .top.kiosk .clockbox .kd-l { display:none; } .top.kiosk .clockbox .kd-s { display:inline; } }
@container (max-width: 1150px) { .top.kiosk .clockbox .kd-s { display:none; } }
@container (max-width: 1120px) { .wide .top:not(.kiosk) .add-top { padding:8px; border-radius:50%; font-size:0; gap:0; } .wide .top:not(.kiosk) .seg button { padding:7px 12px; } .wide .top:not(.kiosk) .title small { display:none; } }
@container (max-width: 1300px) { .top.kiosk .title .ovt { display:block; font-size:16px; line-height:1.2; white-space:normal; } .top.kiosk .title .ovt > span { display:inline-block; white-space:nowrap; } }
@container (max-width: 1150px) { .wide .top .title .ovt { display:block; font-size:16px; line-height:1.2; white-space:normal; } .wide .top .title .ovt > span { display:inline-block; white-space:nowrap; } }
@container (max-width: 860px) { .top.kiosk .title .tlong { display:none; } .top.kiosk .title .tshort { display:inline; } }
@container (max-width: 760px) { .wide .top .title .tlong { display:none; } .wide .top .title .tshort { display:inline; } }
@container (max-width: 900px) { .top.kiosk .seg button { padding:6px 8px; font-size:13px; } .top.kiosk .clockbox { padding:3px 10px; } .top.kiosk .clockbox .clk { font-size:21px; }
  .top.kiosk .title { font-size:16px; } .top.kiosk .title .ovt { font-size:14px; } .top.kiosk .nav .today-btn { padding:5px 8px; } .top.kiosk .tr { gap:4px; } }
@container (max-width: 900px) { .wide .top:not(.kiosk) .title { font-size:18px; } .wide .top:not(.kiosk) .seg button { padding:6px 9px; font-size:13px; } .wide .top:not(.kiosk) { gap:8px; } }
@container (max-width: 1300px) { .top.kiosk .add-top { padding:8px; border-radius:50%; font-size:0; gap:0; } .top.kiosk .seg button { padding:7px 12px; } }
@container (max-width: 800px) { .top.kiosk .title { font-size:16px; } .top.kiosk .today-btn svg { display:none; } .top.kiosk .today-btn { padding:6px 10px; } }
@container (max-width: 980px) {
  .top.kiosk .title { font-size:18px; }
  .top.kiosk .title small { display:none; }
  .top.kiosk .seg button { padding:7px 11px; }
  .top.kiosk .add-top { padding:8px; border-radius:50%; font-size:0; gap:0; }
  .top.kiosk, .top.kiosk .tl, .top.kiosk .tr { gap:8px; }
  .top.kiosk .clockbox { padding:4px 12px; }
  .top.kiosk .clockbox .clk { font-size:24px; }
  .top.kiosk .nav { gap:0; }
}
.narrow .clockbox .clk { font-size:19px; }
.narrow .clockbox .kdate { display:none; }
.nightveil { position:absolute; inset:0; background-color:rgba(0,0,0,0); pointer-events:none; transition:background-color 1.5s; z-index:8; border-radius:inherit; }
.card.night .nightveil { background-color:rgba(0,0,0,.62); }
.scope { display:flex; flex-direction:column; gap:10px; }
.scope .btn { text-align:left; border:1px solid var(--fk-line, var(--divider-color,#ddd)); border-radius:12px; padding:14px 16px; color:var(--primary-text-color,#212121); }
.age { display:inline-block; margin-left:4px; opacity:.85; font-weight:500; }
.fab-wrap { position:sticky; bottom:16px; height:0; display:flex; justify-content:flex-end; align-items:flex-end; padding-right:16px; pointer-events:none; z-index:5; }
.fab { position:relative; pointer-events:auto; width:60px; height:60px; border-radius:18px; border:none; z-index:5;
  background:var(--primary-color,#03a9f4); color:var(--text-primary-color,#fff); box-shadow:0 4px 14px rgba(0,0,0,.25); display:flex; align-items:center; justify-content:center; }
.fab svg { width:30px; height:30px; fill:currentColor; }
.ovl { position:fixed; inset:0; background:rgba(0,0,0,.45); z-index:20; display:flex; align-items:center; justify-content:center; padding:16px; animation:fade .15s; }
@keyframes fade { from { opacity:0; } }
.still .ovl { animation:none; }
.dlg { background:var(--fk-bg, var(--card-background-color,#fff)); color:var(--primary-text-color,#212121); border-radius:20px; width:min(560px, 100%); max-height:92vh; display:flex; flex-direction:column; box-shadow:0 12px 40px rgba(0,0,0,.3); }
.dlg-h { display:flex; align-items:center; gap:8px; padding:16px 16px 8px 22px; }
.dlg-h h2 { margin:0; font-size:20px; font-weight:500; flex:1; }
.dlg-b { padding:8px 22px 8px; overflow-y:auto; }
.dlg-f { display:flex; gap:10px; padding:14px 22px 18px; justify-content:flex-end; align-items:center; }
.dlg-f .sp { flex:1; }
.dlg-f:has(.conf) { flex-wrap:wrap; }
.conf { flex:1 0 100%; display:flex; gap:10px; align-items:flex-start; background:#fff4e0; color:#6b4300; border-left:4px solid #f39c12; border-radius:10px; padding:10px 12px; font-size:14px; line-height:1.45; }
.conf svg { width:22px; height:22px; fill:#f39c12; flex:none; margin-top:1px; }
.conf .hint { color:#8a6420; font-size:13px; }
.btn.pri.warnb { background:#f39c12; }
.btn { border:none; border-radius:20px; padding:10px 20px; font-size:14.5px; font-weight:500; background:transparent; color:var(--primary-color,#03a9f4); }
.btn:hover { background:var(--fk-bg2, var(--secondary-background-color,#f2f2f2)); }
.btn.pri { background:var(--primary-color,#03a9f4); color:var(--text-primary-color,#fff); }
.btn.pri:disabled { opacity:.4; cursor:default; }
.btn.del { color:var(--fk-red); }
.sbulk { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:6px 4px 10px; color:var(--secondary-text-color,#777); font-size:13px; }
.sbulk .btn { display:inline-flex; align-items:center; gap:6px; padding:6px 12px; border:1px solid var(--fk-line, var(--divider-color,#ddd)); border-radius:16px; }
.sbulk .btn svg { width:16px; height:16px; fill:currentColor; }
.hint { font-size:14px; color:var(--secondary-text-color,#666); margin:0 0 14px; }
.qa { margin:-2px 0 14px; }
.qa-row { display:flex; gap:8px; }
.qa-row .inp { flex:1; font-size:16px; }
.qa-go { padding:0 14px; min-width:46px; }
.qa-go svg { width:22px; height:22px; fill:currentColor; }
.qa-prev { display:flex; flex-wrap:wrap; gap:6px; align-items:center; margin-top:8px; min-height:26px; font-size:13px; }
.qa-prev .qt { font-size:14px; margin-right:4px; }
.qa-prev .qc { display:inline-flex; align-items:center; gap:5px; padding:3px 9px; border-radius:12px; background:var(--fk-bg2, var(--secondary-background-color,#f1f1f1)); }
.qa-prev .qc svg { width:14px; height:14px; fill:currentColor; opacity:.75; }
.qa-prev .qc i { width:10px; height:10px; border-radius:50%; display:inline-block; }
.qa-prev .qc.warn { color:var(--warning-color,#b26a00); }
.qa-prev .qc.soft { opacity:.75; }
.qa-ex { color:var(--secondary-text-color,#777); line-height:1.5; }
.qa-or { display:flex; align-items:center; gap:10px; color:var(--secondary-text-color,#777); font-size:13px; margin:4px 0 10px; }
.qa-or::before, .qa-or::after { content:""; flex:1; height:1px; background:var(--divider-color,#e0e0e0); }
.detail .r.sub { color:var(--secondary-text-color,#666); }
.who { display:grid; grid-template-columns:repeat(auto-fill, minmax(140px,1fr)); gap:10px; }
.who button { border:2px solid transparent; border-radius:16px; padding:16px 12px; display:flex; flex-direction:column; align-items:center; gap:8px; font-size:15px; font-weight:500;
  background:var(--fk-bg2, var(--secondary-background-color,#f4f4f4)); position:relative; }
.who .av { width:48px; height:48px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:20px; font-weight:600; }
.who button.on { border-color:currentColor; }
.who .ck { position:absolute; top:8px; right:8px; width:22px; height:22px; border-radius:50%; display:none; align-items:center; justify-content:center; color:#fff; }
.who button.on .ck { display:flex; }
.who .ck svg { width:16px; height:16px; fill:currentColor; }
.who .all .av { background:conic-gradient(var(--fk-all)); }
.fld { margin-bottom:14px; }
.fld > label, .lbl2 { display:block; font-size:12.5px; color:var(--secondary-text-color,#666); margin-bottom:5px; font-weight:500; }
.inp { width:100%; border:1px solid var(--fk-line, var(--divider-color,#ccc)); border-radius:10px; padding:11px 12px; font:inherit; font-size:15px; background:var(--fk-bg, var(--card-background-color,#fff)); color:inherit; }
.inp:focus { outline:2px solid var(--primary-color,#03a9f4); outline-offset:-1px; border-color:transparent; }
.inp.big { font-size:18px; }
.row { display:flex; gap:10px; }
.row > * { flex:1; min-width:0; }
.row .tm { flex:0 0 112px; }
.sw { display:flex; align-items:center; justify-content:space-between; padding:6px 0 12px; font-size:15px; }
.toggle { width:44px; height:26px; border-radius:13px; background:var(--fk-line, var(--divider-color,#ccc)); position:relative; border:none; flex:none; }
.toggle::after { content:""; position:absolute; top:3px; left:3px; width:20px; height:20px; border-radius:50%; background:#fff; transition:left .15s; box-shadow:0 1px 3px rgba(0,0,0,.3); }
.toggle.on { background:var(--primary-color,#03a9f4); }
.toggle.on::after { left:21px; }
.pills { display:flex; flex-wrap:wrap; gap:6px; }
.pill { border:1px solid var(--fk-line, var(--divider-color,#ccc)); background:transparent; border-radius:16px; padding:6px 12px; font-size:13.5px; display:inline-flex; align-items:center; gap:6px; }
.pill.on { background:var(--primary-color,#03a9f4); border-color:transparent; color:var(--text-primary-color,#fff); }
.pill i { width:12px; height:12px; border-radius:50%; display:block; }
.upill.on { color:#fff; }
.note { font-size:12.5px; color:var(--secondary-text-color,#777); background:var(--fk-bg2, var(--secondary-background-color,#f4f4f4)); padding:8px 12px; border-radius:10px; margin-bottom:12px; }
.err { color:var(--fk-red); font-size:13px; margin-right:auto; }
.detail .n { font-size:22px; font-weight:500; margin:0 0 6px; }
.detail .r { display:flex; gap:12px; align-items:flex-start; padding:8px 0; font-size:15px; }
.detail .r svg { width:20px; height:20px; fill:var(--secondary-text-color,#777); flex:none; margin-top:1px; }
.detail .r .emo { width:20px; flex:none; text-align:center; font-size:16px; line-height:20px; }
.detail .chat-row { padding-top:10px; }
.cd-sw span { display:flex; flex-direction:column; gap:2px; }
.cd-sw small { font-size:12px; }
.tt-bring { display:grid; gap:6px; }
.tt-brow { display:grid; grid-template-columns:34px 1fr; align-items:center; gap:8px; }
.today-btn { display:inline-flex; align-items:center; gap:2px; }
.today-btn svg { width:18px; height:18px; fill:currentColor; margin-right:-6px; opacity:.7; }
.solid .today-btn svg { fill:var(--secondary-text-color,#777); opacity:1; }
.today-btn.open { background:var(--fk-bg2, var(--secondary-background-color,#f2f2f2)); }
.jump { position:absolute; left:12px; top:58px; z-index:11; width:320px; background:var(--fk-bg, var(--card-background-color,#fff)); color:var(--primary-text-color,#212121);
  border-radius:16px; box-shadow:0 8px 28px rgba(0,0,0,.22); padding:12px; }
.narrow .jump { left:8px; right:8px; width:auto; top:52px; }
.jump .jt { font-size:12.5px; font-weight:500; color:var(--secondary-text-color,#777); margin:2px 4px 8px; }
.jump .today-big { width:100%; border:none; border-radius:12px; padding:10px; font-size:14px; font-weight:500; margin-bottom:10px;
  background:var(--primary-color,#03a9f4); color:var(--text-primary-color,#fff); }
.jump .jh { display:flex; align-items:center; justify-content:space-between; margin-bottom:4px; }
.jump .jh b { font-size:15px; font-weight:500; }
.jump .jh .icon-btn { width:34px; height:34px; }
.jump .jg { display:grid; grid-template-columns:repeat(7, 1fr); gap:2px; text-align:center; }
.jump .jg .w { font-size:11px; color:var(--secondary-text-color,#888); padding:4px 0; text-transform:uppercase; }
.jump .jg button { border:none; background:transparent; width:36px; height:36px; margin:0 auto; border-radius:50%; font-size:14px; padding:0; }
.jump .jg button:hover { background:var(--fk-bg2, var(--secondary-background-color,#f0f0f0)); }
.jump .jg button.o { opacity:.4; }
.jump .jg button.we { color:var(--secondary-text-color,#777); }
.jump .jg button.hol { color:var(--fk-red); }
.jump .jg button.t { box-shadow:inset 0 0 0 2px var(--primary-color,#03a9f4); font-weight:600; }
.jump .jg button.s { background:var(--primary-color,#03a9f4); color:var(--text-primary-color,#fff); }
.jump .jg button { position:relative; display:flex; align-items:center; justify-content:center; }
.jump .jg button.ev::after { content:""; position:absolute; left:50%; bottom:3px; width:5px; height:5px; margin-left:-2.5px; border-radius:50%; background:var(--fk-red); }
.jump .jg button.s.ev::after { background:var(--text-primary-color,#fff); }
.jump .jg button.o.ev::after { opacity:.6; }
.jump .jd { display:flex; align-items:center; gap:8px; margin-top:10px; font-size:13px; color:var(--secondary-text-color,#777); flex-wrap:wrap; }
.jump .jd input { flex:1; min-width:140px; padding:7px 10px; font-size:14px; }
.tg-head .selday .dn { box-shadow:0 0 0 2px var(--primary-color,#03a9f4); }
.ag-day.selday { color:var(--primary-color,#03a9f4); }
.menu { position:absolute; right:12px; top:56px; background:var(--fk-bg, var(--card-background-color,#fff)); border-radius:12px; box-shadow:0 6px 24px rgba(0,0,0,.2); z-index:10; padding:6px 0; min-width:210px; }
.menu button { display:flex; gap:12px; align-items:center; width:100%; text-align:left; border:none; background:transparent; padding:11px 16px; font-size:14.5px; }
.menu button:hover { background:var(--fk-bg2, var(--secondary-background-color,#f2f2f2)); }
.menu svg { width:20px; height:20px; fill:var(--secondary-text-color,#666); }
.toast { position:fixed; left:50%; bottom:100px; transform:translateX(-50%); background:#323232; color:#fff; padding:10px 18px; border-radius:10px; font-size:14px; z-index:30; }
.loading { position:absolute; top:0; left:0; right:0; height:3px; background:linear-gradient(90deg, transparent, var(--primary-color,#03a9f4), transparent); background-size:50% 100%; animation:ld 1s linear infinite; }
@keyframes ld { from { background-position:-50% 0; } to { background-position:150% 0; } }
.narrow .top { padding:10px 10px 6px; gap:6px; }
.narrow .title { font-size:19px; order:1; min-width:0; flex:1 1 0; overflow:hidden; text-overflow:ellipsis; }
.narrow .title small { display:none; }
.narrow .icon-btn { width:34px; height:34px; }
.narrow .today-btn { padding:5px 11px; }
.narrow .top { flex-wrap:wrap; }
.narrow .nav { order:2; }
.narrow .top [data-a=menu] { order:2; margin-left:-4px; }
.narrow .top [data-a=search] { order:2; margin-left:-6px; }
.icon-btn.on { background:var(--primary-color,#03a9f4); color:var(--text-primary-color,#fff); }
.narrow .title .ovt { display:block; font-size:16px; line-height:1.2; white-space:normal; }
.narrow .title .ovt > span { display:inline-block; white-space:nowrap; }
.ovbar { display:flex; align-items:center; gap:6px; flex-wrap:wrap; padding:4px 16px 10px; }
.narrow .ovbar { padding:4px 10px 8px; }
.ovbar .seg button { padding:5px 12px; font-size:13px; }
.ovbar .cnt { margin-left:auto; color:var(--secondary-text-color,#777); font-size:13px; }
.ov-month { font-size:15px; font-weight:600; padding:16px 16px 4px; color:var(--primary-color,#03a9f4); }
.narrow .ov-month { padding:14px 10px 2px; }
.ag-item .when small { display:block; font-size:11.5px; color:var(--secondary-text-color,#777); white-space:nowrap; }
.ov-fer { display:flex; align-items:center; gap:8px; margin:2px 16px; padding:6px 10px; border-radius:8px; font-size:13px; color:var(--fk-ferien-strong); background:var(--fk-ferien); }
.narrow .ov-fer { margin:2px 10px; }
.sbar { display:flex; align-items:center; gap:8px; margin:0 16px 10px; padding:0 6px 0 12px; height:42px; border-radius:21px;
  border:2px solid var(--primary-color,#03a9f4); background:var(--fk-bg, var(--card-background-color,#fff)); }
.narrow .sbar { margin:0 10px 8px; }
.sbar svg { width:20px; height:20px; fill:var(--secondary-text-color,#777); flex:none; }
.sbar input::-webkit-search-cancel-button, .sbar input::-webkit-search-decoration { -webkit-appearance:none; appearance:none; display:none; }
.sbar input::-ms-clear { display:none; }
.sbar input { flex:1; min-width:0; border:none; outline:none; background:transparent; font:inherit; font-size:16px; color:var(--primary-text-color,#212121); }
.sbar button { all:unset; cursor:pointer; width:32px; height:32px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:16px; color:var(--secondary-text-color,#777); }
.sbar button:hover { background:var(--fk-bg2, var(--secondary-background-color,#f0f0f0)); }
.sres .shint { padding:14px 18px; color:var(--secondary-text-color,#777); font-size:14px; }
.sres mark { background:rgba(255,193,7,.45); color:inherit; border-radius:3px; padding:0 1px; }
.sres .ag-item .when { min-width:86px; }
.narrow .seg { order:3; width:100%; }
.narrow .seg button { flex:1; padding:8px 0; }
.narrow .chips { padding:4px 10px 10px; }
.narrow .add-top { display:none; }
.narrow .tg-head .dn { font-size:17px; width:32px; height:32px; line-height:32px; }
.cel { margin-right:3px; }
.mw .ev[data-k], .mrow .bar[data-k], .tg-all .bar[data-k] { touch-action:pan-y; }
.ddghost { position:fixed !important; z-index:60; pointer-events:none !important; opacity:.92; margin:0 !important; box-shadow:0 8px 20px rgba(0,0,0,.35); transform:rotate(-1.5deg); grid-column:auto !important; grid-row:auto !important; }
.ddsrc { opacity:.35; }
.ddover { box-shadow:inset 0 0 0 2px var(--primary-color,#03a9f4) !important; background-color:${"rgba(3,169,244,.10)"} !important; }
.row.rec-custom { margin-top:10px; display:flex; align-items:center; justify-content:flex-start; gap:8px; }
.row.rec-custom > * { flex:none; }
.row.rec-custom > span { flex:none; width:auto; }
.row.rec-custom select { flex:0 1 200px; width:auto; min-width:120px; }
.rec-custom > span { font-size:14px; color:var(--secondary-text-color,#666); }
.row.rec-custom .rec-n { width:76px; }
.rec-days { margin-top:8px; } .rec-days .pills { margin-top:4px; } .rec-days .pill { min-width:40px; justify-content:center; }
.dlg-print { width:min(720px, 100%); }
.prow { display:flex; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:10px; }
.pnav { display:flex; align-items:center; gap:2px; margin-left:auto; }
.narrow .pnav { margin:0 auto; }
.pnav span { min-width:150px; text-align:center; font-weight:600; font-size:15px; line-height:1.15; }
.pnav small { display:block; font-weight:400; font-size:12px; color:var(--secondary-text-color,#777); }
.ppv { background:var(--fk-bg2, var(--secondary-background-color,#f0f0f0)); border-radius:10px; padding:10px; margin-bottom:12px; display:flex; justify-content:center; }
.ppv img { width:100%; max-width:620px; aspect-ratio:297/210; display:block; box-shadow:0 1px 6px rgba(0,0,0,.25); background:#fff; }
.ppv img.ppv-a5 { width:auto; height:min(440px, 62vh); max-width:100%; aspect-ratio:210/297; }
.ppv-empty { width:100%; aspect-ratio:297/210; max-height:260px; display:flex; align-items:center; justify-content:center; color:var(--secondary-text-color,#777); font-size:14px; }
.pseg { display:inline-flex; }
.dlg-f .btn svg, .pacts .btn svg { width:18px; height:18px; fill:currentColor; vertical-align:-4px; margin-right:6px; }
.pdone { display:flex; gap:12px; align-items:center; margin:4px 0 14px; }
.pdone > svg { width:34px; height:34px; padding:7px; border-radius:50%; background:#2e7d32; fill:#fff; flex:none; box-sizing:border-box; }
.pdone b { display:block; font-size:16px; } .pdone span { color:var(--secondary-text-color,#777); font-size:14px; }
.pacts { display:flex; flex-direction:column; gap:8px; margin-bottom:12px; }
.pacts .btn { text-decoration:none; text-align:left; display:flex; align-items:center; justify-content:flex-start; }
.pacts .btn:not(.pri) { border:1px solid var(--fk-line, var(--divider-color,#ddd)); }
.pacts .btn.ok { color:#2e7d32; border-color:#2e7d32; }
.tt { padding:0 16px 16px; }
.narrow .tt { padding:0 10px 12px; }
.ttbar { display:flex; align-items:center; gap:10px; flex-wrap:wrap; padding:2px 0 12px; }
.tt-kids { display:flex; gap:6px; flex-wrap:wrap; }
.chip.tt-kid.on { border-color:var(--c); box-shadow:inset 0 0 0 1px var(--c); font-weight:600; }
.chip.tt-kid:not(.on) { opacity:.7; }
.chip.tt-add { padding:5px 8px; } .chip.tt-add svg { width:18px; height:18px; fill:currentColor; }
.tt-meta { display:flex; gap:8px; align-items:center; flex-wrap:wrap; color:var(--secondary-text-color,#777); font-size:14px; }
.abtag { background:var(--primary-color,#03a9f4); color:var(--text-primary-color,#fff); border-radius:10px; padding:2px 9px; font-size:12.5px; font-weight:600; }
.edtag { font-size:13px; font-style:italic; }
.tt-tools { display:flex; gap:6px; align-items:center; margin-left:auto; flex-wrap:wrap; }
.tt-tb { display:inline-flex; align-items:center; gap:6px; border:1px solid var(--fk-line, var(--divider-color,#ddd)); padding:7px 14px; }
.tt-tb.pri { border-color:transparent; }
.tt-tb svg { width:18px; height:18px; fill:currentColor; }
.tt-ew button { padding:6px 12px; font-size:13px; }
.tt-grid { display:grid; gap:4px; position:relative; }
.tt-h { text-align:center; font-size:13px; font-weight:600; padding:6px 2px; border-radius:8px; color:var(--secondary-text-color,#666); }
.tt-h span { display:block; text-transform:capitalize; } .tt-h small { display:block; font-weight:400; font-size:12px; }
.tt-h.today { background:var(--primary-color,#03a9f4); color:var(--text-primary-color,#fff); }
.tt-t { grid-column:1; display:flex; flex-direction:column; justify-content:center; padding:0 4px 0 6px; font-size:11.5px; white-space:nowrap; color:var(--secondary-text-color,#777); line-height:1.25; }
.tt-t b { font-size:15px; color:var(--primary-text-color,#222); }
.tt-pause { grid-column:1 / -1; font-size:11.5px; color:var(--secondary-text-color,#888); text-align:left; padding:1px 6px; white-space:nowrap; border-top:1px dashed var(--fk-line, var(--divider-color,#ddd)); }
.tt-cw { min-width:0; }
.tt-c { height:100%; min-height:50px; box-sizing:border-box; border-radius:8px; padding:6px 8px 6px 11px; position:relative; overflow:hidden; display:flex; flex-direction:column; justify-content:center; gap:1px; }
.tt-c.has::before { content:""; position:absolute; left:0; top:0; bottom:0; width:4px; background:var(--c); }
.tt-c b { font-size:14px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.tt-c small { font-size:12px; color:var(--secondary-text-color,#777); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.tt-c.empty { border:1px dashed transparent; }
.tt-c[data-a] { cursor:pointer; }
.tt-c.empty.ed { border-color:var(--fk-line, var(--divider-color,#ddd)); align-items:center; }
.tt-c.empty.ed svg { width:18px; height:18px; fill:var(--secondary-text-color,#aaa); }
.tt-c.cancel b { text-decoration:line-through; opacity:.6; }
.tt-tag { font-style:normal; font-size:11px; font-weight:700; border-radius:6px; padding:1px 6px; align-self:flex-start; margin-top:2px; }
.tt-tag.x { background:var(--fk-red,#d32f2f); color:#fff; } .tt-tag.s { background:#ef6c00; color:#fff; }
.tt-free { z-index:1; border-radius:10px; background:linear-gradient(var(--fk-ferien), var(--fk-ferien)), var(--fk-bg, var(--card-background-color,#fff)); color:var(--fk-ferien-strong); display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; gap:4px; padding:8px; font-weight:600; font-size:14px; }
.tt-free span { display:flex; flex-direction:column; align-items:center; gap:6px; } .tt-free svg { width:28px; height:28px; fill:currentColor; opacity:.7; }
.tt-free small { font-weight:400; font-size:12px; opacity:.85; }
.tt-tabs { display:flex; gap:4px; margin-bottom:8px; }
.tt-tabs button { flex:1; border:none; background:transparent; border-radius:10px; padding:6px 0; display:flex; flex-direction:column; align-items:center; font-size:13px; color:var(--secondary-text-color,#777); }
.tt-tabs button small { font-size:12px; }
.tt-tabs button.today { color:var(--primary-color,#03a9f4); font-weight:600; }
.tt-tabs button.free { color:var(--fk-ferien-strong); }
.tt-tabs button.on { background:var(--primary-color,#03a9f4); color:var(--text-primary-color,#fff); }
.tt-lr { display:grid; grid-template-columns:62px minmax(0,1fr); gap:6px; margin-bottom:5px; }
.tt-lr .tt-c { min-height:46px; }
.tt-lp { font-size:11.5px; color:var(--secondary-text-color,#888); text-align:center; margin:2px 0 6px; border-top:1px dashed var(--fk-line, var(--divider-color,#ddd)); }
.tt-freebox { border-radius:12px; background:var(--fk-ferien); color:var(--fk-ferien-strong); padding:28px 12px; display:flex; flex-direction:column; align-items:center; gap:6px; }
.tt-freebox svg { width:34px; height:34px; fill:currentColor; opacity:.7; }
.tt-empty { text-align:center; padding:28px 20px 34px; color:var(--secondary-text-color,#666); }
.tt-empty > svg { width:56px; height:56px; fill:var(--primary-color,#03a9f4); opacity:.85; }
.tt-empty h3 { color:var(--primary-text-color,#222); margin:8px 0 6px; font-size:19px; }
.tt-empty p { max-width:460px; margin:0 auto 16px; line-height:1.45; }
.tt-empty .btn svg { width:18px; height:18px; fill:currentColor; vertical-align:-4px; margin-right:6px; }
.ttstripe { position:absolute; width:4px; border-radius:2px; opacity:.7; }
.ttstripe::after { content:""; position:absolute; top:0; bottom:0; left:-2px; right:-2px; }
.dlg-wide { width:min(680px, 100%); }
.tt-link { padding:8px 4px; display:inline-flex; align-items:center; gap:6px; margin-top:4px; }
.tt-link svg { width:18px; height:18px; fill:currentColor; }
.row2 { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
.tt-kinds { display:grid; gap:8px; margin:8px 0 12px; }
.tt-kinds .btn { display:flex; align-items:center; gap:10px; }
.tt-kinds .btn svg { width:18px; height:18px; fill:currentColor; }
.tt-kinds .btn.on { border-color:var(--primary-color,#03a9f4); box-shadow:inset 0 0 0 1px var(--primary-color,#03a9f4); color:var(--primary-color,#03a9f4); font-weight:600; }
.tt-subjs { display:flex; flex-direction:column; gap:6px; max-height:46vh; overflow:auto; padding:2px; }
.tt-srow { display:grid; grid-template-columns:40px minmax(0,1.4fr) 70px minmax(0,1.6fr) 36px; gap:6px; align-items:center; }
.tt-srow input[type=color] { width:38px; height:38px; border:none; padding:0; background:none; cursor:pointer; }
.tt-srow .inp { padding:8px 10px; font-size:14px; }
.tt-pers { display:flex; flex-direction:column; gap:6px; }
.tt-prow { display:flex; align-items:center; gap:8px; } .tt-prow b { width:24px; text-align:right; } .tt-prow .inp.tm { width:auto; flex:1; max-width:150px; padding:8px 10px; }
.pill svg { width:16px; height:16px; fill:currentColor; }
.ppv { position:relative; } .ppv-more { position:absolute; right:18px; bottom:16px; background:rgba(0,0,0,.65); color:#fff; border-radius:10px; padding:3px 10px; font-size:12.5px; }
.del svg { width:18px; height:18px; fill:currentColor; vertical-align:-4px; margin-right:6px; }
.narrow .top [data-a=school] { order:2; margin-left:-6px; }
@media (max-width: 600px) { .tt-srow { grid-template-columns:36px minmax(0,1fr) 58px 34px; } .tt-srow .sh { grid-column:2 / 4; grid-row:2; } .row2 { grid-template-columns:1fr; } }
@media (max-width: 600px) { .ovl { padding:0; align-items:flex-end; } .dlg { border-radius:20px 20px 0 0; max-height:94vh; width:100%; } }
`;

const ICON = {
  trash: "M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM8 9h8v10H8V9zm7.5-5-1-1h-5l-1 1H5v2h14V4h-3.5z",
  search: "M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z",
  prev: "M15.41,16.58L10.83,12L15.41,7.41L14,6L8,12L14,18L15.41,16.58Z",
  next: "M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z",
  plus: "M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",
  close: "M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",
  check: "M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z",
  dots: "M12,16A2,2 0 0,1 14,18A2,2 0 0,1 12,20A2,2 0 0,1 10,18A2,2 0 0,1 12,16M12,10A2,2 0 0,1 14,12A2,2 0 0,1 12,14A2,2 0 0,1 10,12A2,2 0 0,1 12,10M12,4A2,2 0 0,1 14,6A2,2 0 0,1 12,8A2,2 0 0,1 10,6A2,2 0 0,1 12,4Z",
  clock: "M12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22C6.47,22 2,17.5 2,12A10,10 0 0,1 12,2M12.5,7V12.25L17,14.92L16.25,16.15L11,13V7H12.5Z",
  people: "M16,13C15.71,13 15.38,13 15.03,13.05C16.19,13.89 17,15 17,16.5V19H23V16.5C23,14.17 18.33,13 16,13M8,13C5.67,13 1,14.17 1,16.5V19H15V16.5C15,14.17 10.33,13 8,13M8,11A3,3 0 0,0 11,8A3,3 0 0,0 8,5A3,3 0 0,0 5,8A3,3 0 0,0 8,11M16,11A3,3 0 0,0 19,8A3,3 0 0,0 16,5A3,3 0 0,0 13,8A3,3 0 0,0 16,11Z",
  repeat: "M17,17H7V14L3,18L7,22V19H19V13H17M7,7H17V10L21,6L17,2V5H5V11H7V7Z",
  bell: "M21,19V20H3V19L5,17V11C5,7.9 7.03,5.17 10,4.29C10,4.19 10,4.1 10,4A2,2 0 0,1 12,2A2,2 0 0,1 14,4C14,4.1 14,4.19 14,4.29C16.97,5.17 19,7.9 19,11V17L21,19M14,21A2,2 0 0,1 12,23A2,2 0 0,1 10,21",
  place: "M12,11.5A2.5,2.5 0 0,1 9.5,9A2.5,2.5 0 0,1 12,6.5A2.5,2.5 0 0,1 14.5,9A2.5,2.5 0 0,1 12,11.5M12,2A7,7 0 0,0 5,9C5,14.25 12,22 12,22C12,22 19,14.25 19,9A7,7 0 0,0 12,2Z",
  note: "M14,10H19.5L14,4.5V10M5,3H15L21,9V19A2,2 0 0,1 19,21H5C3.89,21 3,20.1 3,19V5C3,3.89 3.89,3 5,3M5,12V14H19V12H5M5,16V18H14V16H5Z",
  imp: "M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M13.5,16V19H10.5V16H8L12,12L16,16H13.5M13,9V3.5L18.5,9H13Z",
  exp: "M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M12,19L8,15H10.5V12H13.5V15H16L12,19M13,9V3.5L18.5,9H13Z",
  down: "M7,10L12,15L17,10H7Z",
  home: "M10,20V14H14V20H19V12H22L12,3L2,12H5V20H10Z",
  copy: "M19,21H8V7H19M19,5H8A2,2 0 0,0 6,7V21A2,2 0 0,0 8,23H19A2,2 0 0,0 21,21V7A2,2 0 0,0 19,5M16,1H4A2,2 0 0,0 2,3V17H4V3H16V1Z",
  cake: "M12,6C13.11,6 14,5.1 14,4C14,3.62 13.9,3.27 13.71,2.97L12,0L10.29,2.97C10.1,3.27 10,3.62 10,4A2,2 0 0,0 12,6M16.6,16L15.53,14.92L14.45,16C13.15,17.29 10.87,17.3 9.56,16L8.5,14.92L7.4,16C6.75,16.64 5.88,17 4.96,17C4.23,17 3.56,16.77 3,16.39V21A1,1 0 0,0 4,22H20A1,1 0 0,0 21,21V16.39C20.44,16.77 19.77,17 19.04,17C18.12,17 17.25,16.64 16.6,16M18,9H13V7H11V9H6A3,3 0 0,0 3,12V13.54C3,14.62 3.88,15.5 4.96,15.5C5.5,15.5 6,15.3 6.34,14.93L8.5,12.8L10.61,14.93C11.35,15.67 12.64,15.67 13.38,14.93L15.5,12.8L17.65,14.93C18,15.3 18.5,15.5 19.03,15.5C20.12,15.5 21,14.62 21,13.54V12A3,3 0 0,0 18,9Z",
  lock: "M12,17A2,2 0 0,0 14,15C14,13.89 13.1,13 12,13A2,2 0 0,0 10,15A2,2 0 0,0 12,17M18,8A2,2 0 0,1 20,10V20A2,2 0 0,1 18,22H6A2,2 0 0,1 4,20V10C4,8.89 4.9,8 6,8H7V6A5,5 0 0,1 12,1A5,5 0 0,1 17,6V8H18M12,3A3,3 0 0,0 9,6V8H15V6A3,3 0 0,0 12,3Z",
  school: "M12,3L1,9L12,15L21,10.09V17H23V9M5,13.18V17.18L12,21L19,17.18V13.18L12,17L5,13.18Z",
  print: "M18,3H6V7H18M19,12A1,1 0 0,1 18,11A1,1 0 0,1 19,10A1,1 0 0,1 20,11A1,1 0 0,1 19,12M16,19H8V14H16M19,8H5A3,3 0 0,0 2,11V17H6V21H18V17H22V11A3,3 0 0,0 19,8Z",
  send: "M2,21L23,12L2,3V10L17,12L2,14V21Z",
  pdf: "M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20M10.92,12.31C10.68,11.54 10.15,9.08 11.55,9.04C12.95,9 12.03,12.16 12.03,12.16C12.42,13.65 14.05,14.72 14.05,14.72C14.55,14.57 17.4,14.24 17,15.72C16.57,17.2 13.5,15.81 13.5,15.81C11.55,15.95 10.09,16.47 10.09,16.47C8.96,18.58 7.64,19.5 7.1,18.61C6.43,17.5 9.23,16.07 9.23,16.07C10.68,13.72 10.9,12.35 10.92,12.31Z",
  open: "M14,3V5H17.59L7.76,14.83L9.17,16.24L19,6.41V10H21V3M19,19H5V5H12V3H5C3.89,3 3,3.9 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V12H19V19Z",
  warn: "M12,2L1,21H23M12,6L19.53,19H4.47M11,10V14H13V10M11,16V18H13V16",
  link: "M3.9,12C3.9,10.29 5.29,8.9 7,8.9H11V7H7A5,5 0 0,0 2,12A5,5 0 0,0 7,17H11V15.1H7C5.29,15.1 3.9,13.71 3.9,12M8,13H16V11H8V13M17,7H13V8.9H17C18.71,8.9 20.1,10.29 20.1,12C20.1,13.71 18.71,15.1 17,15.1H13V17H17A5,5 0 0,0 22,12A5,5 0 0,0 17,7Z",
  edit: "M20.71,7.04C21.1,6.65 21.1,6 20.71,5.63L18.37,3.29C18,2.9 17.35,2.9 16.96,3.29L15.12,5.12L18.87,8.87M3,17.25V21H6.75L17.81,9.93L14.06,6.18L3,17.25Z",
};
const svg = (p) => `<svg viewBox="0 0 24 24"><path d="${p}"/></svg>`;

const FK_FONT = '"Segoe UI", Roboto, "Helvetica Neue", Arial, "DejaVu Sans", sans-serif';
const FK_PAGE = { w: 297, h: 210 };
const FK_DPI300 = 300 / 25.4;

const fkSheet = (m) => {
  const S = m.scale || FK_DPI300;
  const W = FK_PAGE.w, H = FK_PAGE.h, M = 10;
  const cv = document.createElement("canvas");
  cv.width = Math.round(W * S); cv.height = Math.round(H * S);
  const x = cv.getContext("2d");
  x.scale(S, S);
  const bw = !!m.bw;
  const C = {
    ink: "#1f2328", sub: "#6b7280", line: "#c9ced6", faint: "#e6e9ee", rule: "#e3e6eb",
    red: bw ? "#1f2328" : "#d32f2f", we: "#f6f7f9", fer: bw ? "#eeeeee" : "#e2f3e5", ferInk: bw ? "#4b5563" : "#2e7d32",
    other: "#b6bcc5", barBw: "#e4e4e4",
  };
  x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
  const font = (sz, w = 400) => { x.font = `${w} ${sz}px ${FK_FONT}`; };
  const fit = (t, w) => {
    t = String(t || "");
    if (w <= 0) return "";
    if (x.measureText(t).width <= w) return t;
    let lo = 0, hi = t.length;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (x.measureText(t.slice(0, mid) + "…").width <= w) lo = mid; else hi = mid - 1; }
    return lo ? t.slice(0, lo).trimEnd() + "…" : "";
  };
  const wrap = (t, w, max) => {
    const words = String(t || "").split(/\s+/).filter(Boolean), lines = [];
    let cur = "";
    for (let i = 0; i < words.length; i++) {
      const tryL = cur ? cur + " " + words[i] : words[i];
      if (x.measureText(tryL).width <= w) { cur = tryL; continue; }
      if (cur) lines.push(cur);
      cur = words[i];
      if (lines.length === max - 1) { lines.push(fit(words.slice(i).join(" "), w)); return lines; }
    }
    if (cur) lines.push(fit(cur, w));
    return lines.slice(0, max);
  };
  const rr = (X, Y, w, h, r) => { x.beginPath(); if (x.roundRect) x.roundRect(X, Y, w, h, r); else x.rect(X, Y, w, h); };
  const line = (x1, y1, x2, y2, col, lw = 0.2) => { x.strokeStyle = col; x.lineWidth = lw; x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke(); };

  const sel = new Set(m.users.map((u) => u.id));
  const uOf = (ev) => (ev.users || []).map((id) => m.users.find((u) => u.id === id)).filter(Boolean);
  const colsOf = (ev) => { const c = uOf(ev).map((u) => u.color); return c.length ? c : ["#888888"]; };
  const iniMap = new Map();
  m.users.forEach((u) => {
    const nm = fkUName(u), i2 = initials(nm);
    const dup = m.users.some((v) => v !== u && initials(fkUName(v)) === i2);
    const ch = Array.from(nm.replace(/\s+/g, ""));
    iniMap.set(u.id, dup ? (ch[0] || "?").toLocaleUpperCase() + ch.slice(1, 3).join("").toLocaleLowerCase() : i2);
  });
  const ini = (ev) => uOf(ev).map((u) => iniMap.get(u.id)).join("·");
  const evs = m.events.filter((ev) => (ev.users || []).some((id) => sel.has(id)));
  const isBar = (ev) => ev.all_day || ev._e - ev._s >= 86400000;
  const title = (ev) => ((ev.users || []).includes(FE_ID) ? "🎂 " : "") + ev.title + (ev.age ? ` (${ev.age})` : "");
  const holOn = (d) => m.holidays.get(ymd(d)) || null;
  const ferOn = (d) => { const t = sod(d); return m.ferien.find((f) => f._s <= t && f._e > t) || null; };
  const red = (d) => d.getDay() === 0 || !!holOn(d);

  const lanesFor = (ws, n) => {
    const we = addDays(ws, n);
    const list = evs.filter((ev) => isBar(ev) && ev._s < we && ev._e > ws).map((ev) => {
      const a = Math.max(0, Math.round((sod(ev._s) - ws) / 86400000));
      const b = Math.min(n - 1, Math.round((sod(new Date(ev._e.getTime() - 1)) - ws) / 86400000));
      return { ev, a, b, cl: ev._s < ws, cr: ev._e > we };
    }).sort((p, q) => p.a - q.a || (q.b - q.a) - (p.b - p.a) || p.ev._s - q.ev._s);
    const lanes = [];
    for (const it of list) { let l = lanes.findIndex((e) => e < it.a); if (l < 0) { l = lanes.length; lanes.push(-1); } lanes[l] = it.b; it.lane = l; }
    return { list, n: lanes.length };
  };
  const timedOn = (d) => { const s = sod(d), e = addDays(s, 1); return evs.filter((ev) => !isBar(ev) && ev._s < e && ev._e > s).sort((p, q) => p._s - q._s); };

  const bar = (X, Y, w, h, it, fs) => {
    const cols = colsOf(it.ev);
    rr(X, Y, w, h, [it.cl ? 0 : 1, it.cr ? 0 : 1, it.cr ? 0 : 1, it.cl ? 0 : 1]);
    x.save(); x.clip();
    if (bw) { x.fillStyle = C.barBw; x.fillRect(X, Y, w, h); }
    else cols.forEach((c, i) => { x.fillStyle = c; x.fillRect(X + (w * i) / cols.length, Y, w / cols.length + 0.05, h); });
    x.restore();
    if (bw) { rr(X, Y, w, h, [it.cl ? 0 : 1, it.cr ? 0 : 1, it.cr ? 0 : 1, it.cl ? 0 : 1]); x.strokeStyle = "#8a8f98"; x.lineWidth = 0.2; x.stroke(); }
    font(fs, 600);
    x.fillStyle = bw ? C.ink : (cols.length === 1 ? textOn(cols[0]) : "#fff");
    if (!bw && cols.length > 1) { x.shadowColor = "rgba(0,0,0,.45)"; x.shadowBlur = 0.6; }
    const label = (bw ? ini(it.ev) + "  " : "") + title(it.ev);
    x.fillText(fit(label, w - 2), X + 1, Y + h / 2 + fs * 0.36);
    x.shadowColor = "transparent"; x.shadowBlur = 0;
  };
  const dots = (X, yMid, ev, r) => {
    const cols = colsOf(ev);
    cols.forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.arc(X + r + i * (r * 2 + 0.35), yMid, r, 0, Math.PI * 2); x.fill(); });
    return cols.length * (r * 2 + 0.35) + 0.6;
  };

  font(9, 700); x.fillStyle = C.ink; x.fillText(m.title, M, 18.5);
  let tx = M + x.measureText(m.title).width;
  if (m.subtitle) { font(4.2, 500); x.fillStyle = C.sub; x.fillText(m.subtitle, tx + 4, 18.5); }
  font(3.3, 500);
  let lx = W - M;
  [...m.users].reverse().forEach((u) => {
    const name = fkUName(u);
    const tw = x.measureText(name).width;
    lx -= tw; x.fillStyle = C.ink; x.fillText(name, lx, 17.8);
    if (bw) {
      font(2.3, 700); const it = iniMap.get(u.id); const iw = Math.max(4.4, x.measureText(it).width + 1.6);
      lx -= iw + 1.2; rr(lx, 14.4, iw, 4.4, 2.2); x.strokeStyle = C.ink; x.lineWidth = 0.25; x.stroke();
      x.fillStyle = C.ink; x.fillText(it, lx + (iw - x.measureText(it).width) / 2, 17.4); font(3.3, 500);
    } else { lx -= 4.6; x.fillStyle = u.color; x.beginPath(); x.arc(lx + 1.8, 16.6, 1.8, 0, Math.PI * 2); x.fill(); }
    lx -= 4.5;
  });
  font(2.6); x.fillStyle = C.sub;
  x.fillText("Familienkalender", M, H - 4.5);
  const pr = T.printedOn(new Date().toLocaleDateString(T.locale, { day: "numeric", month: "long", year: "numeric" }));
  x.fillText(pr, W - M - x.measureText(pr).width, H - 4.5);

  const top = 24, bottom = H - 9;
  if (m.kind === "month") {
    const kwW = m.weekNumbers ? 6 : 0;
    const first = new Date(m.anchor.getFullYear(), m.anchor.getMonth(), 1);
    const last = new Date(first.getFullYear(), first.getMonth() + 1, 0);
    const s = sow(first);
    const weeks = Math.ceil(((last - s) / 86400000 + 1) / 7);
    const gx = M + kwW, cw = (W - 2 * M - kwW) / 7, hh = 6.5, rh = (bottom - top - hh) / weeks;
    font(3.2, 600);
    T.wdLong.forEach((wdn, i) => {
      x.fillStyle = i === 6 ? C.red : C.sub;
      x.fillText(fit(wdn.charAt(0).toLocaleUpperCase() + wdn.slice(1), cw - 3), gx + i * cw + 1.8, top + 4.6);
    });
    for (let w = 0; w < weeks; w++) {
      const ws = addDays(s, w * 7), y0 = top + hh + w * rh;
      for (let i = 0; i < 7; i++) {
        const d = addDays(ws, i), X = gx + i * cw;
        const fer = ferOn(d);
        x.fillStyle = fer ? C.fer : (i >= 5 ? C.we : "#fff");
        if (d.getMonth() === first.getMonth() || fer) x.fillRect(X, y0, cw, rh);
      }
      if (kwW) { font(2.5, 500); x.fillStyle = C.sub; const k = String(isoWeek(ws)); x.fillText(k, M + (kwW - x.measureText(k).width) / 2 - 0.6, y0 + 4.8); }
      const L = lanesFor(ws, 7), LH = 4.3, BT = 6.6;
      const space = rh - BT - 1;
      const maxL = Math.max(0, Math.min(L.n, Math.floor((space - 3.9) / LH), 4));
      const hiddenBars = Array(7).fill(0);
      L.list.forEach((it) => { if (it.lane >= maxL) for (let k = it.a; k <= it.b; k++) hiddenBars[k]++; });
      for (let i = 0; i < 7; i++) {
        const d = addDays(ws, i), X = gx + i * cw, other = d.getMonth() !== first.getMonth();
        x.globalAlpha = other ? 0.45 : 1;
        font(4.2, 700); x.fillStyle = other ? C.other : (red(d) ? C.red : C.ink);
        const num = String(d.getDate()); x.fillText(num, X + 1.6, y0 + 5);
        const nw = x.measureText(num).width;
        const hol = holOn(d), fer = ferOn(d);
        font(2.45, 600);
        if (hol) { x.fillStyle = C.red; x.fillText(fit(trName(hol), cw - nw - 4.2), X + 2.9 + nw, y0 + 4.8); }
        else if (fer && (sameDay(fer._s, d) || i === 0 || d.getDate() === 1)) { x.fillStyle = C.ferInk; x.fillText(fit(trName(fer.name), cw - nw - 4.2), X + 2.9 + nw, y0 + 4.8); }
        const TL = 3.85, ty0 = y0 + BT + maxL * LH;
        const room = Math.max(0, Math.floor((y0 + rh - 0.8 - ty0) / TL));
        const items = timedOn(d), total = items.length + hiddenBars[i];
        const shown = total <= room ? items : items.slice(0, Math.max(0, room - 1));
        shown.forEach((ev, k) => {
          const yy = ty0 + k * TL + 2.9;
          let cx = X + 1.4;
          if (bw) { font(2.3, 700); x.fillStyle = C.sub; const t = ini(ev); x.fillText(t, cx, yy); cx += x.measureText(t).width + 0.9; }
          else cx += dots(cx, yy - 0.95, ev, 0.8);
          font(2.65, 700); x.fillStyle = C.ink; const t = hm(ev._s); x.fillText(t, cx, yy); cx += x.measureText(t).width + 0.9;
          font(2.65, 400); x.fillText(fit(title(ev), X + cw - 1 - cx), cx, yy);
        });
        if (total > shown.length) { font(2.4, 600); x.fillStyle = C.sub; x.fillText(T.moreN(total - shown.length), X + 1.6, ty0 + shown.length * TL + 2.9); }
        x.globalAlpha = 1;
      }
      L.list.filter((it) => it.lane < maxL).forEach((it) => {
        const other = addDays(ws, it.a).getMonth() !== first.getMonth() && addDays(ws, it.b).getMonth() !== first.getMonth();
        x.globalAlpha = other ? 0.45 : 1;
        bar(gx + it.a * cw + (it.cl ? 0 : 0.7), y0 + BT + it.lane * LH, (it.b - it.a + 1) * cw - (it.cl ? 0 : 0.7) - (it.cr ? 0 : 0.7), LH - 0.7, it, 2.65);
        x.globalAlpha = 1;
      });
    }
    for (let w = 0; w <= weeks; w++) line(M, top + hh + w * rh, W - M, top + hh + w * rh, C.line, w === 0 || w === weeks ? 0.35 : 0.2);
    for (let i = 0; i <= 7; i++) line(gx + i * cw, top + hh, gx + i * cw, bottom, C.line, i === 0 || i === 7 ? 0.35 : 0.2);
    if (kwW) line(M, top + hh, M, bottom, C.line, 0.35);
  } else {
    const ws = sow(m.anchor), cw = (W - 2 * M) / 7, hh = 11;
    for (let i = 0; i < 7; i++) {
      const d = addDays(ws, i), X = M + i * cw, fer = ferOn(d);
      if (fer) { x.fillStyle = C.fer; x.fillRect(X, top, cw, bottom - top); }
      else if (i >= 5) { x.fillStyle = C.we; x.fillRect(X, top, cw, bottom - top); }
      font(3.6, 700); x.fillStyle = red(d) ? C.red : C.ink;
      const wd = T.wdLong[i].charAt(0).toLocaleUpperCase() + T.wdLong[i].slice(1);
      x.fillText(fit(wd, cw - 3), X + 1.8, top + 4.6);
      font(3.1, 500); x.fillStyle = red(d) ? C.red : C.sub; x.fillText(T.sheetDay(d), X + 1.8, top + 8.6);
      const dw = x.measureText(T.sheetDay(d)).width, hol = holOn(d);
      font(2.45, 600);
      if (hol) { x.fillStyle = C.red; x.fillText(fit(trName(hol), cw - dw - 5.4), X + 3.6 + dw, top + 8.5); }
      else if (fer) { x.fillStyle = C.ferInk; x.fillText(fit(trName(fer.name), cw - dw - 5.4), X + 3.6 + dw, top + 8.5); }
    }
    const L = lanesFor(ws, 7), LH = 5.2, bt = top + hh + 1.2;
    const maxL = Math.min(L.n, 5);
    L.list.filter((it) => it.lane < maxL).forEach((it) => bar(M + it.a * cw + (it.cl ? 0 : 0.8), bt + it.lane * LH, (it.b - it.a + 1) * cw - (it.cl ? 0 : 0.8) - (it.cr ? 0 : 0.8), LH - 0.9, it, 2.9));
    const hiddenBars = Array(7).fill(0);
    L.list.forEach((it) => { if (it.lane >= maxL) for (let k = it.a; k <= it.b; k++) hiddenBars[k]++; });
    const listTop = bt + maxL * LH + (maxL ? 1.5 : 0.5);
    const RULE = 6.5;
    for (let i = 0; i < 7; i++) {
      const d = addDays(ws, i), X = M + i * cw, iw = cw - 3.4;
      let y = listTop;
      const items = timedOn(d);
      let k = 0;
      for (; k < items.length; k++) {
        const ev = items[k];
        font(3.15, 600); const tl = wrap(title(ev), iw - 1.6, 2);
        const h = 3.6 + tl.length * 3.7 + (ev.location ? 3.3 : 0) + 1.2;
        if (y + h > bottom - 1 - (k < items.length - 1 ? 4 : 0)) break;
        const cols = colsOf(ev);
        if (bw) { x.fillStyle = "#9aa0a8"; x.fillRect(X + 1.4, y + 0.3, 0.8, h - 1.4); }
        else cols.forEach((c, j) => { x.fillStyle = c; x.fillRect(X + 1.4, y + 0.3 + ((h - 1.4) * j) / cols.length, 0.9, (h - 1.4) / cols.length + 0.02); });
        const tx2 = X + 3.2;
        font(2.6, 700); x.fillStyle = C.sub;
        const sameD = sameDay(ev._s, d) && sameDay(new Date(ev._e.getTime() - 1), d);
        const when = sameD ? `${hm(ev._s)} – ${hm(ev._e)}` : (sameDay(ev._s, d) ? `${hm(ev._s)} →` : `→ ${hm(ev._e)}`);
        x.fillText(fit(when + (bw ? "  " + ini(ev) : ""), iw - 1.6), tx2, y + 2.6);
        font(3.15, 600); x.fillStyle = C.ink;
        tl.forEach((t, j) => x.fillText(t, tx2, y + 6.2 + j * 3.7));
        if (ev.location) { font(2.5, 400); x.fillStyle = C.sub; x.fillText(fit(ev.location, iw - 1.6), tx2, y + 5.6 + tl.length * 3.7); }
        y += h + 0.6;
      }
      const more = items.length - k + hiddenBars[i];
      if (more > 0) { font(2.5, 600); x.fillStyle = C.sub; x.fillText(T.moreN(more), X + 3.2, y + 2.6); y += 4; }
      for (let ry = Math.max(y + 3, listTop + RULE) ; ry < bottom - 1; ry += RULE) line(X + 2, ry, X + cw - 2, ry, C.rule, 0.18);
    }
    line(M, top, W - M, top, C.line, 0.35); line(M, top + hh, W - M, top + hh, C.line, 0.25); line(M, bottom, W - M, bottom, C.line, 0.35);
    for (let i = 0; i <= 7; i++) line(M + i * cw, top, M + i * cw, bottom, C.line, i === 0 || i === 7 ? 0.35 : 0.2);
  }
  return cv;
};

const fkPdf = async (cvs, title) => {
  const pages = Array.isArray(cvs) ? cvs : [cvs];
  const imgs = [];
  for (const cv of pages) {
    const w = cv.width, h = cv.height;
    let img = null, filter = "";
    if (typeof CompressionStream === "function") {
      try {
        const d = cv.getContext("2d").getImageData(0, 0, w, h).data;
        const rgb = new Uint8Array(w * h * 3);
        for (let i = 0, j = 0; i < d.length; i += 4) { rgb[j++] = d[i]; rgb[j++] = d[i + 1]; rgb[j++] = d[i + 2]; }
        img = new Uint8Array(await new Response(new Blob([rgb]).stream().pipeThrough(new CompressionStream("deflate"))).arrayBuffer());
        filter = "/FlateDecode";
      } catch (e) { img = null; }
    }
    if (!img) {
      const b = await new Promise((r) => cv.toBlob(r, "image/jpeg", 0.92));
      img = new Uint8Array(await b.arrayBuffer()); filter = "/DCTDecode";
    }
    imgs.push({ w, h, img, filter });
  }
  const enc = new TextEncoder(), parts = [], offs = [];
  let len = 0;
  const put = (v) => { const b = typeof v === "string" ? enc.encode(v) : v; parts.push(b); len += b.length; };
  const obj = (n, fn) => { offs[n] = len; put(`${n} 0 obj\n`); fn(); put("\nendobj\n"); };
  const u16 = (s) => "<FEFF" + Array.from(String(s)).map((ch) => {
    const c = ch.codePointAt(0);
    if (c < 0x10000) return c.toString(16).padStart(4, "0");
    const v = c - 0x10000;
    return (0xd800 + (v >> 10)).toString(16) + (0xdc00 + (v & 0x3ff)).toString(16);
  }).join("").toUpperCase() + ">";
  const dims = (im) => im.h > im.w ? [595.28, 841.89] : [841.89, 595.28];
  const n = new Date(), stamp = `${n.getFullYear()}${pad(n.getMonth() + 1)}${pad(n.getDate())}${pad(n.getHours())}${pad(n.getMinutes())}${pad(n.getSeconds())}`;
  const pageNo = (k) => 3 + k * 3, info = 3 + imgs.length * 3;
  put("%PDF-1.4\n%âãÏÓ\n");
  obj(1, () => put("<< /Type /Catalog /Pages 2 0 R >>"));
  obj(2, () => put(`<< /Type /Pages /Kids [${imgs.map((_, k) => `${pageNo(k)} 0 R`).join(" ")}] /Count ${imgs.length} >>`));
  imgs.forEach((im, k) => {
    const pg = pageNo(k);
    const [pw, ph] = dims(im), content = `q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q`;
    obj(pg, () => put(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 ${pg + 2} 0 R >> >> /Contents ${pg + 1} 0 R >>`));
    obj(pg + 1, () => put(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`));
    obj(pg + 2, () => { put(`<< /Type /XObject /Subtype /Image /Width ${im.w} /Height ${im.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter ${im.filter} /Length ${im.img.length} >>\nstream\n`); put(im.img); put("\nendstream"); });
  });
  obj(info, () => put(`<< /Title ${u16(title)} /Creator (Familienkalender) /Producer (Familienkalender ${FK_CARD_VERSION}) /CreationDate (D:${stamp}) >>`));
  const xref = len;
  put(`xref\n0 ${info + 1}\n0000000000 65535 f \n${offs.slice(1).map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("")}`);
  put(`trailer\n<< /Size ${info + 1} /Root 1 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parts, { type: "application/pdf" });
};

const fkPrint = async (cvs) => {
  const pages = Array.isArray(cvs) ? cvs : [cvs];
  const urls = await Promise.all(pages.map((cv) => new Promise((r) => cv.toBlob((b) => r(URL.createObjectURL(b)), "image/png"))));
  return new Promise((resolve) => {
    const f = document.createElement("iframe");
    f.setAttribute("aria-hidden", "true");
    f.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;opacity:0;pointer-events:none";
    const port = pages[0].height > pages[0].width;
    f.srcdoc = `<!DOCTYPE html><html><head><title>Familienkalender</title><style>@page{size:A4 ${port ? "portrait" : "landscape"};margin:0}html,body{margin:0;padding:0}img{display:block;width:${port ? "210mm;height:296mm" : "297mm;height:209mm"};object-fit:contain;break-after:page;page-break-after:always}img:last-child{break-after:auto;page-break-after:auto}</style></head><body>${urls.map((u) => `<img src="${u}">`).join("")}</body></html>`;
    f.onload = () => {
      const imgs = f.contentDocument ? [...f.contentDocument.querySelectorAll("img")] : [];
      Promise.all(imgs.map((i) => i.complete ? null : new Promise((r) => { i.onload = r; i.onerror = r; }))).then(() => {
        try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) {  }
        setTimeout(() => { f.remove(); urls.forEach((u) => URL.revokeObjectURL(u)); }, 60000);
        resolve();
      });
    };
    document.body.appendChild(f);
  });
};

const fkCanPrint = () => typeof window.print === "function" && !/Home ?Assistant\/|; wv\)|Fully ?Kiosk/i.test(navigator.userAgent || "");

const fkB64 = (u8) => {
  let s = "";
  for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
  return btoa(s);
};

const ttWeekType = (plan, day) => {
  if (!plan || !plan.ab || !plan.ab_ref) return "A";
  const diff = Math.round((sow(day) - parseYmd(plan.ab_ref)) / 604800000);
  return ((diff % 2) + 2) % 2 === 0 ? "A" : "B";
};
const TT_DEFAULT_PERIODS = [["08:00", "08:45"], ["08:50", "09:35"], ["09:55", "10:40"], ["10:45", "11:30"],
  ["11:45", "12:30"], ["12:35", "13:20"], ["13:30", "14:15"], ["14:15", "15:00"]].map(([start, end]) => ({ start, end }));
const ttMin = (t) => { const [h, m] = String(t || "0:0").split(":").map(Number); return h * 60 + m; };
const ttHm = (m) => `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`;
const TT_COLORS = ["#e53935", "#1e88e5", "#8e24aa", "#43a047", "#fb8c00", "#f06292", "#7cb342", "#8d6e63", "#26a69a", "#5c6bc0", "#00acc1", "#f9a825", "#3949ab", "#6d4c41", "#546e7a", "#00897b"];

const fkTtSheet = (m) => {
  const S = m.scale || FK_DPI300;
  const W = FK_PAGE.w, H = FK_PAGE.h, M = 10;
  const cv = document.createElement("canvas");
  cv.width = Math.round(W * S); cv.height = Math.round(H * S);
  const x = cv.getContext("2d");
  x.scale(S, S);
  const bw = !!m.bw, plan = m.plan;
  const C = { ink: "#1f2328", sub: "#6b7280", line: "#c9ced6", head: "#f3f4f6" };
  x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
  const font = (sz, w = 400) => { x.font = `${w} ${sz}px ${FK_FONT}`; };
  const fit = (t, w) => {
    t = String(t || ""); if (w <= 0) return "";
    if (x.measureText(t).width <= w) return t;
    let lo = 0, hi = t.length;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (x.measureText(t.slice(0, mid) + "…").width <= w) lo = mid; else hi = mid - 1; }
    return lo ? t.slice(0, lo).trimEnd() + "…" : "";
  };
  const rr = (X, Y, w, h, r) => { x.beginPath(); if (x.roundRect) x.roundRect(X, Y, w, h, r); else x.rect(X, Y, w, h); };
  const line = (x1, y1, x2, y2, col, lw = 0.2) => { x.strokeStyle = col; x.lineWidth = lw; x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke(); };
  const subj = new Map((m.subjects || []).map((s) => [s.id, s]));

  const name = fkUName(m.user);
  const title = T.ttSheetTitle(name);
  font(9, 700); x.fillStyle = C.ink; x.fillText(title, M, 18.5);
  if (plan.label) { const tw = x.measureText(title).width; font(4.2, 500); x.fillStyle = C.sub; x.fillText(fit(plan.label, W - 2 * M - tw - 6), M + tw + 4, 18.5); }
  if (!bw && m.user) { x.fillStyle = m.user.color; rr(M, 21.2, 22, 1.2, 0.6); x.fill(); }
  font(2.6); x.fillStyle = C.sub;
  x.fillText("Familienkalender", M, H - 4.5);
  const pr = T.printedOn(new Date().toLocaleDateString(T.locale, { day: "numeric", month: "long", year: "numeric" }));
  x.fillText(pr, W - M - x.measureText(pr).width, H - 4.5);

  const weeks = plan.ab ? ["A", "B"] : ["A"];
  const gap = 8, top = 27, bottom = H - 9;
  const tw = (W - 2 * M - gap * (weeks.length - 1)) / weeks.length;
  const rows = [];
  plan.periods.forEach((p, i) => {
    if (i) { const g = ttMin(p.start) - ttMin(plan.periods[i - 1].end); if (g >= 10) rows.push({ pause: g }); }
    rows.push({ p: i, ...p });
  });
  weeks.forEach((wk, wi) => {
    const X0 = M + wi * (tw + gap);
    let y0 = top;
    if (plan.ab) { font(4, 700); x.fillStyle = C.ink; x.fillText(T.ttWeekN(wk), X0, top + 3.6); y0 = top + 6.5; }
    const timeW = plan.ab ? 15 : 19, hh = 7, PH = 3.4;
    const dw = (tw - timeW) / plan.days;
    const nP = rows.filter((r) => !r.pause).length, nB = rows.length - nP;
    const ph = Math.min(22, (bottom - y0 - hh - nB * PH) / nP);
    x.fillStyle = bw ? "#fff" : C.head; x.fillRect(X0, y0, tw, hh);
    for (let d = 0; d < plan.days; d++) {
      const label = T.wdLong[d].charAt(0).toLocaleUpperCase() + T.wdLong[d].slice(1);
      font(3.3, 700); x.fillStyle = C.ink;
      let t = label; if (x.measureText(t).width > dw - 2.4) t = T.wd[d];
      x.fillText(t, X0 + timeW + d * dw + (dw - x.measureText(t).width) / 2, y0 + 4.8);
    }
    const tw2 = dw - 1.6 - (bw ? 2.8 : 4);
    const base = Math.min(3.6, Math.max(2.6, (ph - 1.6) * 0.32));
    let fsU = base;
    Object.values(plan.lessons[wk] || {}).forEach((c) => { const s = subj.get(c.s); if (!s) return; font(base, 700); const wN = x.measureText(s.name).width; const f = base * tw2 / wN; if (wN > tw2 && f >= 2.9) fsU = Math.min(fsU, f); });
    let y = y0 + hh;
    rows.forEach((r) => {
      if (r.pause) {
        font(2.4, 500); x.fillStyle = C.sub;
        const t = T.ttBreak(r.pause);
        x.fillText(t, X0 + timeW + (tw - timeW - x.measureText(t).width) / 2, y + PH / 2 + 0.85);
        line(X0, y, X0 + tw, y, C.line, 0.2);
        y += PH; return;
      }
      line(X0, y, X0 + tw, y, C.line, 0.2);
      font(3.5, 700); x.fillStyle = C.ink; x.fillText(`${r.p + 1}.`, X0 + 1.8, y + Math.min(ph / 2, 5.2));
      font(2.45, 400); x.fillStyle = C.sub;
      if (ph >= 9) { x.fillText(r.start, X0 + 1.8, y + Math.min(ph / 2, 5.2) + 3.2); x.fillText(`– ${r.end}`, X0 + 1.8, y + Math.min(ph / 2, 5.2) + 6); }
      else x.fillText(`${r.start}–${r.end}`, X0 + 6.5, y + Math.min(ph / 2, 5.2));
      for (let d = 0; d < plan.days; d++) {
        const cell = (plan.lessons[wk] || {})[`${d}-${r.p}`];
        const s = cell && subj.get(cell.s);
        if (!s) continue;
        const cx = X0 + timeW + d * dw + 0.8, cy = y + 0.8, cw = dw - 1.6, ch = ph - 1.6;
        rr(cx, cy, cw, ch, 1.2);
        if (bw) { x.strokeStyle = "#9aa0a8"; x.lineWidth = 0.25; x.stroke(); }
        else { x.fillStyle = mixOn(s.color, 0.2, "rgb(255,255,255)"); x.fill(); x.fillStyle = s.color; rr(cx, cy, 1.4, ch, [1.2, 0, 0, 1.2]); x.fill(); }
        const fs = fsU;
        const tx = cx + (bw ? 1.6 : 2.8);
        const extra = [cell.r, cell.t].filter(Boolean).join(" · ");
        const ty = extra && ch >= 7.5 ? cy + ch / 2 - 0.3 : cy + ch / 2 + fs * 0.36;
        font(fs, 700); x.fillStyle = C.ink;
        const nm = x.measureText(s.name).width <= tw2 + 0.05 ? s.name : (s.short || s.name);
        x.fillText(fit(nm, tw2), tx, ty);
        if (extra && ch >= 7.5) { font(Math.min(2.6, fs * 0.8), 400); x.fillStyle = C.sub; x.fillText(fit(extra, tw2), tx, ty + fs * 0.95 + 0.2); }
      }
      y += ph;
    });
    line(X0, y, X0 + tw, y, C.line, 0.35);
    x.strokeStyle = C.line; x.lineWidth = 0.35; x.strokeRect(X0, y0, tw, y - y0);
    line(X0, y0 + hh, X0 + tw, y0 + hh, C.line, 0.3);
    for (let d = 0; d <= plan.days; d++) line(X0 + timeW + d * dw, y0, X0 + timeW + d * dw, y, C.line, d === 0 ? 0.3 : 0.2);
  });
  return cv;
};

const fkHalfA4 = (sheets) => {
  const out = [];
  for (let i = 0; i < sheets.length; i += 2) {
    const S = sheets[i].width / FK_PAGE.w;
    const cv = document.createElement("canvas");
    cv.width = Math.round(FK_PAGE.h * S); cv.height = Math.round(FK_PAGE.w * S);
    const x = cv.getContext("2d");
    x.fillStyle = "#fff"; x.fillRect(0, 0, cv.width, cv.height);
    const hw = cv.width, hh = cv.height / 2;
    x.drawImage(sheets[i], 0, 0, hw, hh);
    if (sheets[i + 1]) x.drawImage(sheets[i + 1], 0, hh, hw, hh);
    x.save(); x.scale(S, S);
    x.strokeStyle = "#b8bec6"; x.lineWidth = 0.25; x.setLineDash([2, 1.5]);
    x.beginPath(); x.moveTo(0, FK_PAGE.w / 2); x.lineTo(FK_PAGE.h, FK_PAGE.w / 2); x.stroke();
    x.restore();
    out.push(cv);
  }
  return out;
};

const fkNow = () => (window.__fkNow ? new Date(window.__fkNow) : new Date());
const FK_SEASONAL_GAP = 120000;
const FK_SANTA = { last: 0, host: null };
const FK_DUR = { santa: { slow: 12000, normal: 8500, fast: 6000 }, bunny: { slow: 12000, normal: 8500, fast: 6000 }, fw: { slow: 8000, normal: 5500, fast: 4500 } };
const FK_GREET = {
  xmas: { de: "Frohe Weihnachten", en: "Merry Christmas", hu: "Boldog karácsonyt", es: "Feliz Navidad", fr: "Joyeux Noël", it: "Buon Natale" },
  easter: { de: "Frohe Ostern", en: "Happy Easter", hu: "Boldog húsvétot", es: "Felices Pascuas", fr: "Joyeuses Pâques", it: "Buona Pasqua" },
};
function fkEaster(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(y, mo - 1, da);
}
function fkIsEaster(now) {
  const e = fkEaster(now.getFullYear()), t = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diff = Math.round((t - e) / 86400000);
  return diff >= -2 && diff <= 1;
}
const FK_SEASON_CSS = `
:host { all: initial; }
.wrap { position: fixed; inset: 0; pointer-events: none; z-index: 10000; overflow: hidden; }
.fig { position: absolute; left: 0; top: 0; will-change: transform; }
.fig svg { display: block; width: 100%; height: auto; overflow: visible; }
.p { position: absolute; left: 0; top: 0; will-change: transform, opacity; }
.p svg { display: block; width: 100%; height: auto; }
.flake { position: absolute; left: 0; top: 0; border-radius: 50%; background: #fff; box-shadow: 0 0 0 1px rgba(120,160,200,.35), 0 0 6px rgba(120,160,200,.6); }
.spark { position: absolute; left: 0; top: 0; width: 7px; height: 7px; border-radius: 50%; background: #fff8c4; box-shadow: 0 0 6px 2px rgba(255,215,64,.9); }
.title { position: absolute; left: 4vw; right: 4vw; top: 30%; text-align: center; font-family: "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  font-weight: 800; font-size: clamp(32px, 7vw, 88px); line-height: 1.1; -webkit-background-clip: text; background-clip: text; color: transparent; opacity: 0;
  filter: drop-shadow(0 2px 2px rgba(0,0,0,.45)) drop-shadow(0 0 10px rgba(255,255,255,.85)); }
`;
const FK_BUNNY_SVG = `<svg viewBox="0 -14 220 176" xmlns="http://www.w3.org/2000/svg">
<defs>
 <radialGradient id="bf" cx=".45" cy=".35" r=".75"><stop offset="0" stop-color="#c39d76"/><stop offset=".6" stop-color="#9f7a56"/><stop offset="1" stop-color="#7a5a3c"/></radialGradient>
 <radialGradient id="bh" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#b48d67"/><stop offset="1" stop-color="#6f5036"/></radialGradient>
 <radialGradient id="bb" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#f6ecdd"/><stop offset="1" stop-color="#d8c2a2"/></radialGradient>
 <radialGradient id="be" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#5b3a22"/><stop offset=".55" stop-color="#2a170b"/><stop offset="1" stop-color="#120802"/></radialGradient>
 <linearGradient id="bea" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a88360"/><stop offset="1" stop-color="#7d5c3f"/></linearGradient>
</defs>
<ellipse cx="110" cy="160" rx="80" ry="7" fill="rgba(0,0,0,.18)" class="b-shadow"/>
<g class="b-all">
 <g class="b-ear2" style="transform-origin:166px 60px"><path d="M156 62 C140 26 138 -4 150 -10 C162 -12 170 20 170 60Z" fill="#7a5a3c"/><path d="M158 56 C147 28 146 2 152 -3 C159 -2 163 24 165 56Z" fill="#c99590" opacity=".7"/></g>
 <circle cx="40" cy="112" r="15" fill="#fbf7f0"/><circle cx="44" cy="116" r="9" fill="#eee5d8"/>
 <g class="b-hind" style="transform-origin:80px 128px"><path d="M50 150 C58 141 102 140 114 147 C119 152 112 159 101 159 L57 159 C48 159 45 155 50 150Z" fill="#7d5c3f"/>
  <path d="M60 156 C75 152 95 152 108 155" stroke="#c9ad8a" stroke-width="3" stroke-linecap="round" fill="none" opacity=".7"/></g>
 <path d="M48 118 C44 80 80 60 122 64 C152 67 170 84 171 106 C172 130 150 148 118 149 L70 149 C55 147 48 134 48 118Z" fill="url(#bf)"/>
 <ellipse cx="80" cy="118" rx="35" ry="29" fill="url(#bh)"/>
 <path d="M60 104 C70 96 90 94 104 102" stroke="#c9a681" stroke-width="2.5" fill="none" opacity=".55" stroke-linecap="round"/>
 <path d="M70 80 C86 72 104 70 118 72" stroke="#c9a681" stroke-width="2" fill="none" opacity=".4" stroke-linecap="round"/>
 <path d="M138 98 C157 102 168 120 160 138 C152 149 136 149 131 141 C127 124 129 108 138 98Z" fill="url(#bb)"/>
 <g class="b-fore" style="transform-origin:150px 122px"><path d="M144 124 C148 138 150 149 148 158 L162 158 C164 149 160 135 156 122Z" fill="#9a7553"/><ellipse cx="157" cy="158" rx="10" ry="4.5" fill="#efe3d2"/></g>
 <g class="b-head" style="transform-origin:160px 92px">
  <g class="b-ear" style="transform-origin:168px 58px"><path d="M160 60 C148 22 152 -10 168 -12 C182 -10 182 22 175 60Z" fill="url(#bea)"/>
   <path d="M163 54 C155 24 158 -2 168 -4 C177 -2 176 26 170 54Z" fill="#e7b4ab"/></g>
  <ellipse cx="174" cy="80" rx="31" ry="26" fill="url(#bf)"/>
  <ellipse cx="190" cy="92" rx="17" ry="12" fill="url(#bb)"/>
  <ellipse cx="184" cy="73" rx="7.5" ry="8" fill="url(#be)"/><circle cx="186.5" cy="70" r="2.3" fill="#fff"/><circle cx="182" cy="77" r="1" fill="#fff" opacity=".6"/>
  <path class="b-lid" d="M176 65 C180 63 189 63 192 66 L192 66 C189 66 180 66 176 65Z" fill="#9f7a56" style="transform-origin:184px 65px"/>
  <path d="M176 66 C180 63 188 63 191 67" stroke="#5b3d26" stroke-width="1.4" fill="none" opacity=".5"/>
  <g class="b-nose" style="transform-origin:203px 86px"><path d="M201 84 C203 82 207 83 206 86 C205 89 201 89 200 87Z" fill="#d98c8c"/>
   <g stroke="#f4ede2" stroke-width=".9" opacity=".85" stroke-linecap="round"><path d="M200 90 L222 86"/><path d="M200 92 L223 94"/><path d="M199 94 L218 101"/></g></g>
  <path d="M203 89 C203 93 199 95 196 94" stroke="#6b4a33" stroke-width="1.3" fill="none"/>
 </g>
</g></svg>`;
const FK_EGG_COLORS = [["#ef5350", "#ffeb3b"], ["#42a5f5", "#ffffff"], ["#66bb6a", "#fff176"], ["#ab47bc", "#f8bbd0"], ["#ffa726", "#4fc3f7"], ["#ec407a", "#b2ff59"], ["#26c6da", "#fff59d"]];
function fkEgg(i) {
  const [a, b] = FK_EGG_COLORS[i % FK_EGG_COLORS.length], id = "eg" + i;
  const deco = i % 3 === 0 ? `<path d="M0 20 q4 -4 8 0 q4 4 8 0 q4 -4 8 0 q4 4 8 0" stroke="${b}" stroke-width="3" fill="none"/>`
    : i % 3 === 1 ? `<circle cx="10" cy="14" r="2.6" fill="${b}"/><circle cx="20" cy="17" r="2.6" fill="${b}"/><circle cx="14" cy="26" r="2.6" fill="${b}"/><circle cx="23" cy="28" r="2" fill="${b}"/>`
    : `<rect x="0" y="16" width="30" height="4" fill="${b}"/><rect x="0" y="24" width="30" height="2.5" fill="${b}" opacity=".8"/>`;
  const P = "M15 1 C27 1 29 22 29 26 C29 33 23 37 15 37 C7 37 1 33 1 26 C1 22 3 1 15 1z";
  return `<svg viewBox="0 0 30 38" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="${id}"><path d="${P}"/></clipPath><radialGradient id="${id}s" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></radialGradient></defs><g clip-path="url(#${id})"><rect width="30" height="38" fill="${a}"/>${deco}<rect width="30" height="38" fill="url(#${id}s)"/></g></svg>`;
}
const FK_BLOSSOM = (c) => `<svg viewBox="-12 -12 24 24" xmlns="http://www.w3.org/2000/svg">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-6" rx="4.2" ry="6.5" fill="${c}" transform="rotate(${a})"/>`).join("")}<circle r="2.6" fill="#ffd54f"/></svg>`;
const FK_SLEIGH_SVG = `<svg viewBox="0 0 640 230" xmlns="http://www.w3.org/2000/svg">
<defs>
 <linearGradient id="sl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e53935"/><stop offset="1" stop-color="#8e1414"/></linearGradient>
 <linearGradient id="dr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a87050"/><stop offset="1" stop-color="#6d4429"/></linearGradient>
 <radialGradient id="sk" cx=".6" cy=".4" r=".7"><stop offset="0" stop-color="#ffdcc4"/><stop offset="1" stop-color="#e8a98a"/></radialGradient>
 <linearGradient id="gd" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffe082"/><stop offset=".5" stop-color="#ffb300"/><stop offset="1" stop-color="#ffe082"/></linearGradient>
</defs>
${[0, 1].map((i) => {
  const x = 350 + i * 132;
  return `<g class="deer d${i}" style="transform-origin:${x + 40}px 120px">
  <g class="lb" style="transform-origin:${x + 10}px 122px"><path d="M${x + 12} 118 L${x + 2} 146" stroke="#5d3a22" stroke-width="7" stroke-linecap="round"/><g class="lb2" style="transform-origin:${x + 2}px 146px"><path d="M${x + 2} 146 L${x + 8} 170" stroke="#5d3a22" stroke-width="5" stroke-linecap="round"/><path d="M${x + 5} 170 h7 v4 h-8z" fill="#2b1a10"/></g></g>
  <g class="lf" style="transform-origin:${x + 66}px 120px"><path d="M${x + 66} 116 L${x + 76} 144" stroke="#5d3a22" stroke-width="6" stroke-linecap="round"/><g class="lf2" style="transform-origin:${x + 76}px 144px"><path d="M${x + 76} 144 L${x + 70} 168" stroke="#5d3a22" stroke-width="5" stroke-linecap="round"/><path d="M${x + 66} 168 h7 v4 h-8z" fill="#2b1a10"/></g></g>
  <path d="M${x - 6} 104 C${x - 8} 86 ${x + 30} 80 ${x + 62} 86 C${x + 80} 90 ${x + 86} 106 ${x + 76} 118 C${x + 64} 130 ${x + 20} 132 ${x + 4} 124 C${x - 4} 120 ${x - 6} 112 ${x - 6} 104Z" fill="url(#dr)"/>
  <path d="M${x + 6} 120 C${x + 26} 126 ${x + 56} 126 ${x + 72} 116" stroke="#e8d3b8" stroke-width="5" fill="none" opacity=".7" stroke-linecap="round"/>
  <path d="M${x - 6} 100 C${x - 14} 96 ${x - 16} 90 ${x - 10} 88 C${x - 6} 92 ${x - 4} 96 ${x - 2} 98Z" fill="#f5f0e6"/>
  <path d="M${x + 60} 92 C${x + 66} 74 ${x + 74} 60 ${x + 82} 52 L${x + 94} 58 C${x + 88} 68 ${x + 82} 84 ${x + 80} 100Z" fill="url(#dr)"/>
  <path d="M${x + 80} 50 C${x + 92} 44 ${x + 106} 50 ${x + 112} 60 C${x + 114} 66 ${x + 108} 68 ${x + 100} 66 C${x + 92} 64 ${x + 84} 62 ${x + 80} 58Z" fill="#9c6644"/>
  <path d="M${x + 82} 48 c-4 -6 -2 -12 4 -10 c2 4 0 8 -4 10z" fill="#7a4a2e"/>
  <circle cx="${x + 96}" cy="54" r="2.4" fill="#1a0f08"/><circle cx="${x + 96.8}" cy="53.2" r=".8" fill="#fff"/>
  ${i === 1 ? `<circle cx="${x + 113}" cy="62" r="5.5" fill="#ff1744"/><circle class="glow" cx="${x + 113}" cy="62" r="12" fill="#ff5252" opacity=".35" style="transform-origin:${x + 113}px 62px"/>` : `<ellipse cx="${x + 112}" cy="62" rx="3.4" ry="3" fill="#2b1a10"/>`}
  <g stroke="#8a6a4a" stroke-width="3" fill="none" stroke-linecap="round"><path d="M${x + 86} 46 C${x + 80} 30 ${x + 70} 22 ${x + 60} 20 M${x + 78} 32 L${x + 82} 18 M${x + 70} 24 L${x + 70} 12"/><path d="M${x + 92} 46 C${x + 92} 30 ${x + 98} 20 ${x + 108} 16 M${x + 95} 30 L${x + 106} 28 M${x + 98} 22 L${x + 98} 10"/></g>
  <path d="M${x + 76} 72 C${x + 82} 78 ${x + 90} 80 ${x + 96} 76" stroke="#c62828" stroke-width="4" fill="none"/><circle cx="${x + 86}" cy="80" r="3" fill="url(#gd)"/>
  <path d="M${x - 2} 102 C${x + 30} 96 ${x + 60} 96 ${x + 76} 104" stroke="#b71c1c" stroke-width="5" fill="none"/>
  </g>`;
}).join("")}
<path d="M230 96 C280 92 330 98 348 104 M424 104 C440 100 460 100 480 104" stroke="#4e342e" stroke-width="2.2" fill="none"/>
<path d="M196 92 C240 88 300 90 352 100" stroke="#3e2723" stroke-width="1.6" fill="none"/>
<g class="sleigh">
 <path d="M26 176 C10 176 4 160 16 154 M16 154 C40 166 220 168 268 160 C286 156 296 144 288 132 C284 126 276 128 278 136" stroke="url(#gd)" stroke-width="6" fill="none" stroke-linecap="round"/>
 <path d="M70 160 v-20 M140 162 v-22 M214 160 v-22" stroke="#bf9a3a" stroke-width="5" stroke-linecap="round"/>
 <path d="M30 140 C20 140 14 112 34 104 C40 102 48 104 54 108 L60 64 C62 54 72 48 84 50 C140 56 200 58 240 70 C266 78 270 110 254 132 C246 142 232 144 220 144 Z" fill="url(#sl)"/>
 <path d="M58 108 C100 104 190 106 260 118" stroke="url(#gd)" stroke-width="4" fill="none"/>
 <path d="M64 66 C110 60 190 64 240 74" stroke="url(#gd)" stroke-width="3" fill="none"/>
 <path d="M34 104 C26 96 24 84 34 78 C42 74 50 80 46 88" stroke="url(#gd)" stroke-width="4" fill="none" stroke-linecap="round"/>
 <path d="M60 60 C46 22 90 10 116 34 C126 44 122 60 112 62 Z" fill="#8d6e63"/><path d="M76 30 C84 24 96 24 104 30" stroke="#5d4037" stroke-width="2" fill="none"/>
 <rect x="68" y="14" width="22" height="20" rx="2" fill="#1e88e5" transform="rotate(-10 79 24)"/><rect x="77" y="13" width="3" height="22" fill="#fdd835" transform="rotate(-10 79 24)"/>
 <rect x="92" y="22" width="20" height="18" rx="2" fill="#43a047" transform="rotate(8 102 31)"/><rect x="100" y="21" width="3" height="20" fill="#e53935" transform="rotate(8 102 31)"/>
 <rect x="56" y="30" width="16" height="16" rx="2" fill="#fdd835" transform="rotate(-20 64 38)"/>
 <g class="santa">
  <path d="M136 70 C136 46 150 36 168 36 C188 36 200 50 200 72 Z" fill="#c62828"/>
  <path d="M136 70 C150 74 186 74 200 70" stroke="#fafafa" stroke-width="6" fill="none"/>
  <g class="wave" style="transform-origin:150px 50px"><path d="M150 50 C140 40 134 26 132 14" stroke="#c62828" stroke-width="11" stroke-linecap="round" fill="none"/><path d="M130 22 h8" stroke="#fafafa" stroke-width="5" stroke-linecap="round"/><ellipse cx="131" cy="10" rx="7" ry="8" fill="#2e7d32"/></g>
  <circle cx="176" cy="20" r="15" fill="url(#sk)"/>
  <path d="M160 22 C156 40 166 54 178 56 C192 54 198 40 194 24 C190 30 184 32 178 32 C170 32 164 28 160 22Z" fill="#fafafa"/>
  <path d="M170 31 C176 27 184 27 190 31 C184 34 176 34 170 31Z" fill="#f2f2f2"/>
  <circle cx="190" cy="24" r="3.6" fill="#f08080"/><ellipse cx="185" cy="16" rx="1.8" ry="2.2" fill="#3e2723"/>
  <path d="M180 11 C183 9 188 9 190 11" stroke="#f5f5f5" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <path d="M160 12 C160 -4 178 -10 192 0 C196 4 196 8 194 10Z" fill="#c62828"/><path d="M164 0 C154 -10 140 -6 136 4" stroke="#c62828" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="135" cy="7" r="6" fill="#fafafa"/>
  <rect x="158" y="6" width="38" height="8" rx="4" fill="#fafafa"/>
  <path d="M190 56 C204 60 214 70 226 80" stroke="#c62828" stroke-width="10" stroke-linecap="round" fill="none"/><ellipse cx="228" cy="82" rx="7" ry="6" fill="#2e7d32"/>
 </g>
 <path d="M228 82 C280 86 320 94 352 102" stroke="#3e2723" stroke-width="1.6" fill="none"/>
</g></svg>`;
const fkAnim = (el, k, o) => { try { return el.animate(k, o); } catch (_) { return null; } };
function fkLayer(duration) {
  if (!document.body) return null;
  const host = document.createElement("div"), root = host.attachShadow({ mode: "open" });
  root.innerHTML = `<style>${FK_SEASON_CSS}</style><div class="wrap" aria-hidden="true"></div>`;
  document.body.appendChild(host);
  setTimeout(() => host.remove(), duration + 400);
  const wrap = root.querySelector(".wrap");
  const add = (cls, html, style) => { const e = document.createElement("div"); e.className = cls; if (html) e.innerHTML = html; if (style) Object.assign(e.style, style); wrap.appendChild(e); return e; };
  return { host, add, W: Math.max(320, window.innerWidth || 1000), H: Math.max(320, window.innerHeight || 700) };
}
function fkTitle(L, text, grad, t0, dur) {
  const t = L.add("title", "", { backgroundImage: grad });
  t.textContent = text;
  fkAnim(t, [{ opacity: 0, transform: "scale(.6)" }, { opacity: 1, transform: "scale(1.05)", offset: 0.15 }, { opacity: 1, transform: "scale(1)", offset: 0.25 }, { opacity: 1, transform: "scale(1)", offset: 0.85 }, { opacity: 0, transform: "scale(1.02)" }], { duration: dur, delay: t0, fill: "both", easing: "ease-out" });
}
function fkSanta(duration = 12000) {
  const L = fkLayer(duration);
  if (!L) return null;
  const { W, H, add } = L, D = duration;
  for (let i = 0; i < 70; i++) {
    const s = 3 + Math.random() * 6, f = add("flake", "", { width: s + "px", height: s + "px" }), x = Math.random() * W, dx = (Math.random() * 14 - 7) * W / 100;
    fkAnim(f, [{ transform: `translate(${x}px,-12px)`, opacity: 0 }, { opacity: 0.95, offset: 0.1 }, { opacity: 0.95, offset: 0.88 }, { transform: `translate(${x + dx}px,${H + 20}px)`, opacity: 0 }], { duration: D * (0.55 + Math.random() * 0.4), delay: Math.random() * D * 0.5, fill: "both", easing: "linear" });
  }
  const SW = Math.min(Math.max(W * 0.55, Math.min(W * 0.92, 340)), 680, H * 1.3), SH = SW * 230 / 640, F = D * 0.86;
  const yB = Math.max(H * 0.1, H * 0.7 - SH), yT = H * 0.05;
  const path = (p) => [-SW + (W + SW * 1.15) * p, yB - Math.sin(Math.PI * Math.min(1, p * 1.1)) * (yB - yT) * 0.9 - p * (yB - yT) * 0.25 + Math.sin(p * 14) * H * 0.01];
  for (let i = 0; i < 70; i++) {
    const p = i / 70, [x, y] = path(p), s = add("spark", "", {}), t = p * F;
    fkAnim(s, [{ transform: `translate(${x + SW * 0.06}px,${y + SH * 0.72}px) scale(1)`, opacity: 0 }, { opacity: 1, offset: 0.08 }, { transform: `translate(${x + SW * 0.06 - 30 - Math.random() * 50}px,${y + SH * 0.72 + 20 + Math.random() * 50}px) scale(.2)`, opacity: 0 }], { duration: 1600, delay: t, fill: "both", easing: "ease-out" });
  }
  const fig = add("fig santa", FK_SLEIGH_SVG, { width: SW + "px" }), fr = [];
  for (let i = 0; i <= 60; i++) {
    const p = i / 60, [x, y] = path(p), [x2, y2] = path(Math.min(1, p + 0.01)), r = Math.atan2(y2 - y, x2 - x) * 180 / Math.PI * 0.6;
    fr.push({ transform: `translate(${x}px,${y}px) rotate(${r.toFixed(2)}deg)`, offset: p });
  }
  fkAnim(fig, fr, { duration: F, fill: "both", easing: "linear" });
  const G = 520, it = Math.ceil(D / G);
  fig.querySelectorAll(".deer").forEach((d, i) => {
    const o = { duration: G, iterations: it, delay: -i * 160, easing: "ease-in-out" };
    fkAnim(d, [{ transform: "translateY(0) rotate(0)" }, { transform: "translateY(-6px) rotate(-3deg)", offset: 0.5 }, { transform: "translateY(0) rotate(0)" }], o);
    fkAnim(d.querySelector(".lf"), [{ transform: "rotate(-40deg)" }, { transform: "rotate(25deg)", offset: 0.5 }, { transform: "rotate(-40deg)" }], o);
    fkAnim(d.querySelector(".lf2"), [{ transform: "rotate(10deg)" }, { transform: "rotate(-70deg)", offset: 0.5 }, { transform: "rotate(10deg)" }], o);
    fkAnim(d.querySelector(".lb"), [{ transform: "rotate(35deg)" }, { transform: "rotate(-30deg)", offset: 0.5 }, { transform: "rotate(35deg)" }], o);
    fkAnim(d.querySelector(".lb2"), [{ transform: "rotate(50deg)" }, { transform: "rotate(0deg)", offset: 0.5 }, { transform: "rotate(50deg)" }], o);
    const g = d.querySelector(".glow");
    if (g) fkAnim(g, [{ transform: "scale(.8)", opacity: 0.25 }, { transform: "scale(1.25)", opacity: 0.55 }, { transform: "scale(.8)", opacity: 0.25 }], { duration: 900, iterations: Math.ceil(D / 900) });
  });
  fkAnim(fig.querySelector(".sleigh"), [{ transform: "translateY(0) rotate(0)" }, { transform: "translateY(4px) rotate(1deg)", offset: 0.5 }, { transform: "translateY(0) rotate(0)" }], { duration: G * 2, iterations: Math.ceil(D / G / 2), easing: "ease-in-out" });
  const wv = fig.querySelector(".wave");
  fkAnim(wv, [{ transform: "rotate(0)" }, { transform: "rotate(0)", offset: 0.25 }, { transform: "rotate(-28deg)", offset: 0.32 }, { transform: "rotate(6deg)", offset: 0.39 }, { transform: "rotate(-28deg)", offset: 0.46 }, { transform: "rotate(6deg)", offset: 0.53 }, { transform: "rotate(-28deg)", offset: 0.6 }, { transform: "rotate(0)", offset: 0.68 }, { transform: "rotate(0)" }], { duration: D, fill: "both" });
  fkTitle(L, FK_GREET.xmas[LANG] || FK_GREET.xmas.en, "linear-gradient(180deg,#fff3c4 0%,#ffc107 42%,#c62828 100%)", D * 0.3, D * 0.62);
  return L.host;
}
function fkBunny(duration = 12000) {
  const L = fkLayer(duration);
  if (!L) return null;
  const { W, H, add } = L, D = duration;
  const BL = ["#f8bbd0", "#fce4ec", "#ffffff", "#f48fb1", "#fff59d"];
  for (let i = 0; i < 34; i++) {
    const s = 12 + Math.random() * 12, e = add("p", FK_BLOSSOM(BL[i % BL.length]), { width: s + "px" }), x = Math.random() * W, sw = 20 + Math.random() * 50, fr = [];
    for (let k = 0; k <= 8; k++) { const p = k / 8; fr.push({ transform: `translate(${x + Math.sin(p * 6 + i) * sw}px,${-30 + (H + 60) * p}px) rotate(${p * (200 + i * 13)}deg)`, opacity: p === 0 || p === 1 ? 0 : 0.95, offset: p }); }
    fkAnim(e, fr, { duration: D * (0.5 + Math.random() * 0.4), delay: Math.random() * D * 0.5, fill: "both", easing: "linear" });
  }
  for (let i = 0; i < 20; i++) {
    const sz = 0.75 + Math.random() * 0.6, e = add("p", fkEgg(i), { width: `clamp(${18 * sz}px,${2.5 * sz}vw,${36 * sz}px)` }), x = Math.random() * W, sw = 15 + Math.random() * 35, fr = [];
    for (let k = 0; k <= 8; k++) { const p = k / 8; fr.push({ transform: `translate(${x + Math.sin(p * 5 + i) * sw}px,${-60 + (H + 120) * p}px) rotate(${Math.sin(p * 5 + i * 2) * 28}deg)`, opacity: p === 0 || p === 1 ? 0 : 1, offset: p }); }
    fkAnim(e, fr, { duration: D * (0.5 + Math.random() * 0.3), delay: Math.random() * D * 0.45, fill: "both", easing: "linear" });
  }
  const BW = Math.min(240, Math.max(130, Math.min(W * 0.18, H * 0.3))), BH = BW * 176 / 220, GY = H * 0.95 - BH;
  const fig = add("fig bunny", FK_BUNNY_SVG, { width: BW + "px" });
  const sitX = Math.min(W * 0.6, W - BW * 1.6), outX = W + BW * 0.2, hh = Math.min(H * 0.16, BH * 1.1);
  const segs = [[0.0, 0.33, -BW, sitX, 3], [0.68, 0.94, sitX, outX, 3]], fr = [];
  const push = (p, x, y, r) => fr.push({ transform: `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${r.toFixed(1)}deg)`, offset: p });
  push(0, -BW, GY, 0);
  segs.forEach(([a, b, x0, x1, n], si) => {
    for (let h = 0; h < n; h++) {
      for (let k = 1; k <= 8; k++) {
        const q = (h + k / 8) / n, p = a + (b - a) * q, u = k / 8, x = x0 + (x1 - x0) * q, y = GY - Math.sin(Math.PI * u) * hh, r = u < 0.5 ? -14 * Math.sin(Math.PI * u * 2) : 10 * Math.sin(Math.PI * (u - 0.5) * 2);
        push(p, x, y, r);
      }
    }
    if (si === 0) push(0.68, sitX, GY, 0);
  });
  fkAnim(fig, fr, { duration: D, fill: "both", easing: "linear" });
  const hopMs = (D * 0.33) / 3, hopMs2 = (D * 0.26) / 3;
  [[0, hopMs], [D * 0.68, hopMs2]].forEach(([dl, ms]) => {
    const o = { duration: ms, delay: dl, iterations: 3, easing: "ease-in-out" };
    fkAnim(fig.querySelector(".b-hind"), [{ transform: "rotate(0)" }, { transform: "rotate(-38deg) translateX(-8px)", offset: 0.4 }, { transform: "rotate(-8deg)", offset: 0.75 }, { transform: "rotate(0)" }], o);
    fkAnim(fig.querySelector(".b-fore"), [{ transform: "rotate(0)" }, { transform: "rotate(-25deg)", offset: 0.3 }, { transform: "rotate(38deg)", offset: 0.7 }, { transform: "rotate(0)" }], o);
    fkAnim(fig.querySelector(".b-ear"), [{ transform: "rotate(0)" }, { transform: "rotate(-24deg)", offset: 0.45 }, { transform: "rotate(-6deg)", offset: 0.8 }, { transform: "rotate(0)" }], o);
    fkAnim(fig.querySelector(".b-ear2"), [{ transform: "rotate(0)" }, { transform: "rotate(-28deg)", offset: 0.45 }, { transform: "rotate(-6deg)", offset: 0.8 }, { transform: "rotate(0)" }], o);
    fkAnim(fig.querySelector(".b-shadow"), [{ transform: "scaleX(1)", opacity: 1 }, { transform: "scaleX(.6)", opacity: 0.4, offset: 0.5 }, { transform: "scaleX(1)", opacity: 1 }], { ...o, easing: "ease-in-out" });
  });
  const sit = { duration: D * 0.35, delay: D * 0.33, fill: "none", easing: "ease-in-out" };
  fkAnim(fig.querySelector(".b-head"), [{ transform: "rotate(0)" }, { transform: "rotate(-14deg)", offset: 0.15 }, { transform: "rotate(-14deg)", offset: 0.4 }, { transform: "rotate(6deg)", offset: 0.55 }, { transform: "rotate(6deg)", offset: 0.75 }, { transform: "rotate(0)" }], sit);
  fkAnim(fig.querySelector(".b-ear"), [{ transform: "rotate(0)" }, { transform: "rotate(-16deg)", offset: 0.2 }, { transform: "rotate(4deg)", offset: 0.3 }, { transform: "rotate(-16deg)", offset: 0.6 }, { transform: "rotate(2deg)", offset: 0.7 }, { transform: "rotate(0)" }], sit);
  fkAnim(fig.querySelector(".b-ear2"), [{ transform: "rotate(0)" }, { transform: "rotate(10deg)", offset: 0.45 }, { transform: "rotate(-4deg)", offset: 0.55 }, { transform: "rotate(0)" }], sit);
  fkAnim(fig.querySelector(".b-nose"), [{ transform: "translate(0,0)" }, { transform: "translate(-1px,-1.5px)", offset: 0.5 }, { transform: "translate(0,0)" }], { duration: 260, iterations: Math.ceil(D / 260), easing: "ease-in-out" });
  fkAnim(fig.querySelector(".b-lid"), [{ transform: "scaleY(1)" }, { transform: "scaleY(1)", offset: 0.4 }, { transform: "scaleY(14)", offset: 0.45 }, { transform: "scaleY(1)", offset: 0.5 }, { transform: "scaleY(1)" }], { duration: D * 0.35, delay: D * 0.33 });
  fkTitle(L, FK_GREET.easter[LANG] || FK_GREET.easter.en, "linear-gradient(180deg,#fff59d 0%,#ffa726 42%,#d81b60 100%)", D * 0.3, D * 0.62);
  return L.host;
}
const FK_FW = { last: 0, midnight: null, host: null };
const FK_FW_CSS = `
:host { all: initial; }
.wrap { position: fixed; inset: 0; pointer-events: none; z-index: 10000; overflow: hidden;
  animation: fk-veil var(--d) ease-in-out forwards; background: radial-gradient(ellipse at 50% 40%, rgba(16,22,58,.80), rgba(4,6,20,.90)); }
canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.txt { position: absolute; left: 0; right: 0; top: 50%; transform: translateY(-50%); text-align: center;
  font-family: "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; animation: fk-txt var(--d) ease-out forwards; opacity: 0; }
.t1 { font-size: clamp(34px, 8vw, 96px); font-weight: 800; letter-spacing: .01em; line-height: 1.05;
  background: linear-gradient(180deg, #fff6d5 0%, #ffd54f 45%, #ffb300 100%); -webkit-background-clip: text; background-clip: text; color: transparent;
  filter: drop-shadow(0 0 18px rgba(255,200,80,.55)) drop-shadow(0 4px 10px rgba(0,0,0,.5)); }
.t2 { margin-top: .25em; font-size: clamp(22px, 4.5vw, 52px); font-weight: 700; color: #fff; letter-spacing: .35em; padding-left: .35em;
  text-shadow: 0 0 14px rgba(255,255,255,.6), 0 2px 8px rgba(0,0,0,.6); }
@keyframes fk-veil { 0% { opacity: 0; } 8% { opacity: 1; } 86% { opacity: 1; } 100% { opacity: 0; } }
@keyframes fk-txt { 0% { opacity: 0; transform: translateY(-50%) scale(.6); } 18% { opacity: 0; transform: translateY(-50%) scale(.6); }
  30% { opacity: 1; transform: translateY(-50%) scale(1.06); } 38% { transform: translateY(-50%) scale(1); } 84% { opacity: 1; transform: translateY(-50%) scale(1.02); }
  100% { opacity: 0; transform: translateY(-50%) scale(1.04); } }
`;
function fkRand(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const FK_FW_COLORS = [["#ff5252", "#ffb3b3"], ["#ffd740", "#fff3b0"], ["#69f0ae", "#c8ffe4"], ["#40c4ff", "#b8ecff"], ["#e040fb", "#f6c1ff"], ["#ffffff", "#ffe9a8"], ["#ff9100", "#ffd3a0"]];
function fkFireworksPlan(seed, sc = 1) {
  const r = fkRand(seed), bursts = [];
  const times = [0.1, 0.35, 0.6, 0.6, 0.95, 1.2, 1.45, 1.45, 1.8, 2.05, 2.3, 2.3, 2.6, 2.85, 3.1, 3.1, 3.4, 3.65];
  times.forEach((t0, i) => {
    const n = 60 + Math.floor(r() * 36), parts = [];
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + r() * 0.15, sp = 0.55 + r() * 0.45;
      parts.push({ a, sp, tw: r() });
    }
    bursts.push({ t0: t0 * sc, x: (i % 2 ? 0.08 + r() * 0.4 : 0.52 + r() * 0.4), y: 0.12 + r() * 0.36, rise: 0.75 + r() * 0.25, size: 0.2 + r() * 0.14,
      col: FK_FW_COLORS[Math.floor(r() * FK_FW_COLORS.length)], ring: i % 4 === 3, parts });
  });
  return bursts;
}
function fkFireworksDraw(ctx, W, H, t, plan) {
  ctx.clearRect(0, 0, W, H);
  ctx.globalCompositeOperation = "lighter";
  const S = Math.min(W, H);
  for (const b of plan) {
    const dt = t - b.t0;
    if (dt < 0) continue;
    const bx = b.x * W, by = b.y * H;
    if (dt < b.rise) {
      const p = dt / b.rise, e = 1 - Math.pow(1 - p, 2.2);
      const y = H + 10 - (H + 10 - by) * e, x = bx + Math.sin(p * 9) * 2;
      const g = ctx.createLinearGradient(x, y, x, y + 46);
      g.addColorStop(0, "rgba(255,240,200,.95)"); g.addColorStop(1, "rgba(255,180,80,0)");
      ctx.strokeStyle = g; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 46); ctx.stroke();
      ctx.fillStyle = "#fff6dc"; ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 7); ctx.fill();
      continue;
    }
    const et = dt - b.rise, life = 1.5;
    if (et > life) continue;
    if (et < 0.12) {
      const fa = 1 - et / 0.12;
      const g = ctx.createRadialGradient(bx, by, 0, bx, by, S * 0.12);
      g.addColorStop(0, `rgba(255,255,255,${0.55 * fa})`); g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(bx, by, S * 0.12, 0, 7); ctx.fill();
    }
    const R = b.size * S, k = 2.6, grav = 0.16 * S;
    const pos = (u, p) => { const d = (1 - Math.exp(-k * u)) / k * R * 2.4 * p.sp * (b.ring ? 1 : 1);
      return [bx + Math.cos(p.a) * d, by + Math.sin(p.a) * d + 0.5 * grav * u * u]; };
    const fade = Math.max(0, 1 - et / life);
    for (const p of b.parts) {
      const [x, y] = pos(et, p), [x0, y0] = pos(Math.max(0, et - 0.09), p);
      const tw = 0.65 + 0.35 * Math.sin(et * 28 + p.tw * 9);
      const al = fade * fade * tw;
      ctx.strokeStyle = b.col[0]; ctx.globalAlpha = al; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke();
      ctx.fillStyle = b.col[1]; ctx.beginPath(); ctx.arc(x, y, 2, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  ctx.globalCompositeOperation = "source-over";
}
function fkFireworks(year, duration = 5500) {
  if (!document.body) return null;
  const host = document.createElement("div"), root = host.attachShadow({ mode: "open" });
  root.innerHTML = `<style>${FK_FW_CSS}</style><div class="wrap" aria-hidden="true" style="--d:${duration}ms"><canvas></canvas>
    <div class="txt"><div class="t1">Happy New Year</div><div class="t2">${year}</div></div></div>`;
  document.body.appendChild(host);
  const cv = root.querySelector("canvas"), ctx = cv.getContext("2d"), plan = fkFireworksPlan(Date.now() & 0xffff, Math.max(1, (duration - 1900) / 3600));
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const size = () => { cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr); };
  size();
  const start = performance.now();
  host._fkFrame = (t) => { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); fkFireworksDraw(ctx, innerWidth, innerHeight, t, plan); };
  const step = (now) => {
    if (!host.isConnected || host._fkManual) return;
    host._fkFrame((now - start) / 1000);
    if (now - start < duration) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
  setTimeout(() => host.remove(), duration + 200);
  return host;
}

class FamilienkalenderCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._cfg = {};
    this._users = [];
    this._events = [];
    this._holidays = new Map();
    this._ferien = [];
    this._hidden = new Set();
    this._showHol = true;
    this._showFer = true;
    this._view = "month";
    this._date = sod(new Date());
    this._sel = sod(new Date());
    this._narrow = false;
    this._dlg = null;
    this._menu = false;
    this._loading = false;
    this._loaded = false;
    this._perm = { write: false, delete: false };
    this._tt = null;
    this._ttCfg = null;
    try { this._ttKid = localStorage.getItem("familienkalender-tt") || null; } catch (e) { this._ttKid = null; }
  }

  static getStubConfig() { return { initial_view: "month" }; }
  setConfig(config) {
    this._cfg = { initial_view: "month", week_numbers: true, ...config };
    this._view = ["month", "week", "day"].includes(this._cfg.initial_view) ? this._cfg.initial_view : "month";
    if (this._cfg.initial_view === "timetable") { this._view = "school"; this._date = this._ttStartDate(); }
    if (this._cfg.timetable_person) this._ttKidCfg = this._cfg.timetable_person;
    try {
      const st = JSON.parse(localStorage.getItem("familienkalender-filter") || "{}");
      this._hidden = new Set(st.hidden || []);
      if (st.hol === false) this._showHol = false;
      if (st.fer === false) this._showFer = false;
    } catch (e) {  }
  }
  getCardSize() { return 12; }
  getGridOptions() { return { columns: 12, min_columns: 6, rows: "auto" }; }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    const lang = pickLang(this._cfg.language, hass);
    if (lang !== LANG) { setLang(lang); if (!first) this._render(); }
    if (first) this._init();
    if (!first && hass.themes !== this._themesRef) { requestAnimationFrame(() => { if (this.isConnected && this._flattenTheme() && this._loaded) this._render(); }); }
    this._themesRef = hass.themes;
  }

  connectedCallback() {
    if (!this._ro) {
      this._ro = new ResizeObserver(() => {
        const n = this.clientWidth > 0 && this.clientWidth < 700;
        if (n !== this._narrow) { this._narrow = n; this._render(); }
        else if (this._loaded && (this._view === "week" || this._view === "day")) {
          const sc = this.shadowRoot.querySelector(".tg-scroll"), mh = sc ? parseFloat(getComputedStyle(sc).maxHeight) : 0;
          if (mh > 0 && Math.abs(mh - (this._tgAvail || 0)) > 4) { this._tgAvail = mh; this._render(); }
        }
        this._fitTitle();
      });
    }
    this._ro.observe(this);
    if (this._hass && this._loaded && !this._unsub) this._subscribe();
    if (this._loaded) { this._kioskSetup(); this._render(); this._maybeSanta(); this._maybeNewYear(); }
    else if (this._hass && this._error) { this._retries = 0; this._init(); }
    if (!this._visFn) { this._visFn = () => { this._maybeSanta(); this._maybeNewYear(); }; document.addEventListener("visibilitychange", this._visFn); }
  }
  disconnectedCallback() {
    this._ro && this._ro.disconnect();
    if (this._portalHost) { this._portalHost.remove(); this._portalHost = null; this._portalRoot = null; }
    this._kioskStop();
    if (this._touchBlock) { window.removeEventListener("touchmove", this._touchBlock); this._touchBlock = null; }
    if (this._outside) { window.removeEventListener("click", this._outside, true); this._outside = null; }
    if (this._unsub) { this._unsub.then((u) => u && u()).catch(() => {}); this._unsub = null; }
    clearTimeout(this._retryT);
    clearTimeout(this._santaT); this._santaT = null;
    clearTimeout(this._fwT); this._fwT = null;
    if (this._visFn) { document.removeEventListener("visibilitychange", this._visFn); this._visFn = null; }
  }

  async _init() {
    this._render();
    try {
      const cfg = await this._hass.callWS({ type: "familienkalender/config" });
      this._users = cfg.users.filter((u) => u.active);
      this._chat = !!cfg.chat;
      this._defaults = cfg.defaults || {};
      this._perm = cfg.permissions || { write: true, delete: true };
      this._kiosk = cfg.kiosk || null;
      this._ttCfg = cfg.timetable || { enabled: true, blocks: true };
      this._hasSchool = cfg.school !== false;
      this._viewCfg = cfg.view || null;
      if (this._view === "school" && this._ttCfg.enabled === false) this._view = "month";
      this._kioskSetup();
    } catch (e) {
      this._error = "notSetup";
      this._render();
      clearTimeout(this._retryT);
      this._retries = (this._retries || 0) + 1;
      this._retryT = setTimeout(() => { if (this.isConnected && !this._loaded) this._init(); }, Math.min(30000, 2000 * this._retries));
      return;
    }
    clearTimeout(this._retryT);
    this._retries = 0;
    this._error = null;
    this._loaded = true;
    this._ttLoad();
    this._subscribe();
    await this._load();
    this._maybeSanta();
    this._maybeNewYear();
  }

  _motionOff() {
    if (this._cfg.reduce_motion !== true) return false;
    try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (_) { return false; }
  }

  _speed() {
    const v = String(this._cfg.animation_speed || "slow").toLowerCase();
    return v === "normal" || v === "fast" ? v : "slow";
  }

  _maybeNewYear(midnight = false) {
    if (this._cfg.seasonal === false || !this._loaded || !this.isConnected) return;
    const now = fkNow(), m = now.getMonth(), d = now.getDate();
    if (!((m === 11 && d === 31) || (m === 0 && d === 1))) return;
    if (document.visibilityState === "hidden" || !this.clientWidth || this._fwT) return;
    if (this._motionOff()) return;
    const year = m === 11 ? now.getFullYear() + 1 : now.getFullYear();
    if (FK_FW.host && FK_FW.host.isConnected) return;
    if (midnight) {
      if (!(m === 0 && d === 1 && now.getHours() === 0 && now.getMinutes() === 0) || FK_FW.midnight === year) return;
      FK_FW.midnight = year;
    } else if (Date.now() - FK_FW.last < FK_SEASONAL_GAP) return;
    this._fwT = setTimeout(() => {
      this._fwT = null;
      if (!this.isConnected || document.visibilityState === "hidden") return;
      if (FK_FW.host && FK_FW.host.isConnected) return;
      if (!midnight && Date.now() - FK_FW.last < FK_SEASONAL_GAP) return;
      FK_FW.last = Date.now();
      FK_FW.host = fkFireworks(year, FK_DUR.fw[this._speed()]);
    }, midnight ? 0 : 700);
  }

  _maybeSanta() {
    if (this._cfg.seasonal === false || !this._loaded || !this.isConnected) return;
    const now = fkNow(), xmas = now.getMonth() === 11 && now.getDate() <= 26, easter = !xmas && fkIsEaster(now);
    if (!xmas && !easter) return;
    if (document.visibilityState === "hidden" || this._night || this._inNight(now) || !this.clientWidth) return;
    if (this._motionOff()) return;
    if (this._santaT || (FK_SANTA.host && FK_SANTA.host.isConnected) || Date.now() - FK_SANTA.last < FK_SEASONAL_GAP) return;
    this._santaT = setTimeout(() => {
      this._santaT = null;
      if (!this.isConnected || document.visibilityState === "hidden") return;
      if ((FK_SANTA.host && FK_SANTA.host.isConnected) || Date.now() - FK_SANTA.last < FK_SEASONAL_GAP) return;
      FK_SANTA.last = Date.now();
      FK_SANTA.host = xmas ? fkSanta(FK_DUR.santa[this._speed()]) : fkBunny(FK_DUR.bunny[this._speed()]);
    }, 900);
  }

  _subscribe() {
    try {
      this._unsub = this._hass.connection.subscribeMessage((msg) => {
        if (msg && msg.config_changed) {
          this._hass.callWS({ type: "familienkalender/config" }).then((cfg) => { this._users = cfg.users.filter((u) => u.active); this._chat = !!cfg.chat; this._defaults = cfg.defaults || {}; this._perm = cfg.permissions || this._perm; this._kiosk = cfg.kiosk || null; this._ttCfg = cfg.timetable || this._ttCfg; this._viewCfg = cfg.view || this._viewCfg; this._kioskStop(); this._kioskSetup(); this._load(); this._ttLoad(); });
        } else if (msg && msg.tt) this._ttLoad();
        else this._load();
      }, { type: "familienkalender/subscribe" });
    } catch (e) { this._unsub = null; }
  }

  _range() {
    if (this._view === "month") {
      const first = new Date(this._date.getFullYear(), this._date.getMonth(), 1);
      const s = sow(first);
      return [s, addDays(s, 42)];
    }
    if (this._view === "week" || this._view === "school") { const s = sow(this._date); return [s, addDays(s, 7)]; }
    if (this._view === "list") {
      const s = sod(this._date);
      const e = new Date(s.getFullYear(), s.getMonth() + this._listMonths(), s.getDate());
      return [s, e > addDays(s, 366) ? addDays(s, 366) : e];
    }
    return [sod(this._date), addDays(sod(this._date), 1)];
  }

  async _load() {
    if (!this._loaded) return;
    const [s, e] = this._range();
    const token = (this._tok = (this._tok || 0) + 1);
    this._jumpCache = {};
    if (this._jump) this._jumpLoad();
    this._loading = true;
    this._renderSoon();
    try {
      const res = await this._hass.callWS({ type: "familienkalender/events", start: ymd(s), end: ymd(e) });
      if (token !== this._tok) return;
      this._events = res.events.map((ev) => this._norm(ev)).sort((a, b) => (b.all_day - a.all_day) || (a._s - b._s) || (b._e - b._s) - (a._e - a._s));
      this._holidays = new Map((res.holidays || []).map((h) => [h.date, h.name]));
      this._ferien = (res.school_holidays || []).map((f) => ({ ...f, _s: parseYmd(f.start), _e: addDays(parseYmd(f.end), 1) }));
      if (this._search && this._search.data) this._searchLoad(true);
    } catch (err) {
      this._toast(T.loadFail);
    }
    this._loading = false;
    this._render();
  }

  _norm(ev) {
    const o = { ...ev };
    if (ev.all_day) { o._s = parseYmd(ev.start); o._e = parseYmd(ev.end); }
    else { o._s = new Date(ev.start); o._e = new Date(ev.end); }
    if (o._e <= o._s) o._e = new Date(o._s.getTime() + (ev.all_day ? 86400000 : 1));
    return o;
  }

  _uname(u) { return fkUName(u); }
  _avatar(u, size = 16) {
    if (u && u.celebration) return svg(ICON.cake).replace("<svg", `<svg style="width:${size}px;height:${size}px;fill:currentColor"`);
    return u && u.household ? svg(ICON.home).replace("<svg", `<svg style="width:${size}px;height:${size}px;fill:currentColor"`) : esc(initials(this._uname(u)));
  }
  _persons() { return this._users.filter((u) => !u.household && !u.celebration); }
  _title(ev) { return ((ev.users || []).includes(FE_ID) ? `<span class="cel">🎂</span>` : "") + esc(ev.title) + (ev.age ? `<span class="age">(${ev.age})</span>` : ""); }
  _user(id) { return this._users.find((u) => u.id === id); }
  _evUsers(ev) { return (ev.users || []).map((id) => this._user(id)).filter(Boolean); }
  _visible(ev) { return this._evUsers(ev).some((u) => !this._hidden.has(u.id)); }
  _colors(ev) { const us = this._evUsers(ev).filter((u) => !this._hidden.has(u.id)); return us.length ? us.map((u) => u.color) : ["#888888"]; }
  _gradient(cols, dir = "90deg") {
    if (cols.length === 1) return cols[0];
    const step = 100 / cols.length;
    return `linear-gradient(${dir}, ${cols.map((c, i) => `${c} ${i * step}% ${(i + 1) * step}%`).join(", ")})`;
  }
  _eventsOn(day) {
    const s = sod(day), e = addDays(s, 1);
    return this._events.filter((ev) => this._visible(ev) && ev._s < e && ev._e > s);
  }
  _ferienOn(day) { if (!this._showFer) return null; const t = sod(day); return this._ferien.find((f) => f._s <= t && f._e > t) || null; }
  _holOn(day) { return this._showHol ? this._holidays.get(ymd(day)) || null : null; }

  _renderSoon() { if (this._raf) return; this._raf = requestAnimationFrame(() => { this._raf = null; this._render(); }); }

  _pr() {
    if (!this._portalHost || !this._portalHost.isConnected) {
      this._portalHost = document.createElement("div");
      this._portalHost.setAttribute("data-familienkalender", "");
      this._portalHost.style.cssText = "position:relative;z-index:9999";
      document.body.appendChild(this._portalHost);
      this._portalRoot = this._portalHost.attachShadow({ mode: "open" });
    }
    return this._portalRoot;
  }

  _render() {
    if (this.isConnected) this._flattenTheme();
    this._sync();
    this._ttDlgSync();
    const root = this.shadowRoot;
    const scroller = root.querySelector(".tg-scroll");
    const keepScroll = scroller ? scroller.scrollTop : null;
    let body;
    if (this._error) body = `<div class="empty" style="padding:24px">${esc(T[this._error] || this._error)}</div>`;
    else if (this._view === "month") body = this._narrow ? this._monthNarrow() : this._monthWide();
    else if (this._view === "week") body = this._narrow ? this._agenda(sow(this._date), 7) : this._timeGrid(sow(this._date), 7);
    else if (this._view === "list") body = this._listView();
    else if (this._view === "school") body = this._ttView();
    else body = this._timeGrid(sod(this._date), 1);
    if (this._search && this._search.q.trim().length >= 1) body = `<div class="sres">${this._searchHtml()}</div>`;

    root.innerHTML = `<style>${STYLE}</style>
      <div class="card ${this._narrow ? "narrow" : "wide"} ${this._night ? "night" : ""} ${this._bg ? "solid" : ""}" style="--fk-all:${this._users.filter((u) => !u.household && !u.celebration).map((u) => u.color).join(",") || "#888,#888"}">
        ${this._loading ? '<div class="loading"></div>' : ""}
        <div class="nightveil"></div>
        ${this._header()}
        ${this._view === "school" ? "" : this._chips()}
        ${body}
        ${this._menu ? this._menuHtml() : ""}
        ${this._jump ? this._jumpHtml() : ""}
        ${this._loaded && this._perm.write && this._view !== "school" ? `<div class="fab-wrap"><button class="fab" data-a="add" title="${T.newEvent}">${svg(ICON.plus)}</button></div>` : ""}
      </div>`;
    const still = !!(this._dlg && this._dlgShown);
    this._dlgShown = !!this._dlg;
    if (this._dlg || this._toastMsg || this._portalHost) {
      const pr = this._pr();
      pr.innerHTML = (this._dlg || this._toastMsg) ? `<style>${STYLE}</style>
        <div class="${this._narrow ? "narrow" : "wide"}${still ? " still" : ""}" style="--fk-all:${this._users.map((u) => u.color).join(",") || "#888,#888"};font-family:var(--paper-font-body1_-_font-family, var(--ha-font-family-body, Roboto, 'Segoe UI', sans-serif));color:var(--primary-text-color,#212121)">
          ${this._dlg ? this._dialog() : ""}
          ${this._toastMsg ? `<div class="toast"><span>${esc(this._toastMsg)}</span>${this._toastAct ? `<button data-a="toast-act">${esc(this._toastAct.label)}</button>` : ""}</div>` : ""}
        </div>` : "";
    }
    this._bind();
    this._bindSearch();
    const sc = root.querySelector(".tg-scroll");
    if (sc) {
      if (keepScroll !== null && !this._resetScroll) sc.scrollTop = keepScroll;
      else sc.scrollTop = 0;
      this._resetScroll = false;
      const mh = parseFloat(getComputedStyle(sc).maxHeight);
      if (mh > 0 && Math.abs(mh - (this._tgAvail || 0)) > 4 && !this._tgMeasuring) {
        this._tgAvail = mh; this._tgMeasuring = true;
        requestAnimationFrame(() => { this._render(); this._tgMeasuring = false; });
      }
    }
    const focus = this._portalRoot && this._portalRoot.querySelector("[data-autofocus]");
    if (focus && this._focusNext) { focus.focus(); this._focusNext = false; }
    this._fitTitle();
  }

  _fitTitle() {
    const top = this.shadowRoot && this.shadowRoot.querySelector(".top");
    const title = top && top.querySelector(".title");
    if (!title) return;
    top.classList.remove("tfit1", "tfit2", "tfit3");
    const over = () => title.scrollWidth > title.clientWidth + 1;
    if (!over()) return;
    top.classList.add("tfit1");
    if (over()) top.classList.add("tfit2");
    if (over()) top.classList.add("tfit3");
  }

  _hourPx() {
    const n = Math.max(1, (this._tgB ?? 24) - (this._tgA ?? 0));
    const avail = this._tgAvail || Math.max(380, (window.innerHeight || 800) - 290);
    return Math.max(30, Math.min(96, Math.floor((avail - 2) / n)));
  }

  _core() {
    const v = this._viewCfg || {};
    let a = Number(this._cfg.day_start ?? v.day_start ?? 6), b = Number(this._cfg.day_end ?? v.day_end ?? 20);
    if (!(a >= 0 && a <= 23)) a = 6;
    if (!(b >= 1 && b <= 24) || b <= a) b = Math.max(a + 1, 20);
    return [a, b];
  }

  _header() {
    let title;
    const d = this._date;
    if (this._view === "month") title = `<span class="tlong">${T.monthTitle(T.months[d.getMonth()], d.getFullYear())}</span><span class="tshort">${T.monthTitle(T.monthsShort[d.getMonth()], d.getFullYear())}</span>`;
    else if (this._view === "week") {
      const s = sow(d), e = addDays(s, 6);
      const span = s.getMonth() === e.getMonth() ? T.monthTitle(T.months[s.getMonth()], s.getFullYear()) : T.span(T.monthsShort[s.getMonth()], T.monthsShort[e.getMonth()], e.getFullYear());
      title = `${span}<small>${T.kw(isoWeek(s))}</small>`;
    } else if (this._view === "list") {
      const [ls, le] = this._range(), last = addDays(le, -1);
      const yr = (x) => (x.getFullYear() !== new Date().getFullYear() || ls.getFullYear() !== last.getFullYear());
      const fs = (x, withYear) => (withYear && LANG === "hu" ? `${x.getFullYear()}. ` : "") + T.dayTitle(x.getDate(), T.monthsShort[x.getMonth()]) + (withYear && LANG !== "hu" ? ` ${x.getFullYear()}` : "");
      const f = (x) => fs(x, yr(x));
      if (this._narrow) { title = `<span class="ovt"><span>${fs(ls, false)} –</span> <span>${fs(last, last.getFullYear() !== new Date().getFullYear())}</span></span>`; }
      else title = `<span class="ovt"><span>${f(ls)} –</span> <span>${f(last)}</span></span>`;
    } else if (this._view === "school") {
      const s = sow(d), e = addDays(s, 4);
      title = `${T.tt}<small>${this._narrow ? T.kw(isoWeek(s)) : `${T.kw(isoWeek(s))} · ${T.sheetDay(s)} – ${T.sheetDay(e)}`}</small>`;
    } else title = this._narrow ? T.dayTitle(d.getDate(), T.months[d.getMonth()]) : longDate(d);
    const kiosk = this._kiosk && this._kiosk.enabled && !this._narrow;
    return `<div class="top ${kiosk ? "kiosk" : ""}">
      <div class="tl">
      <div class="nav">
        <button class="icon-btn" data-a="prev" title="${T.prev}">${svg(ICON.prev)}</button>
        <button class="today-btn ${this._jump ? "open" : ""}" data-a="jump-open" title="${T.jumpTitle}">${T.today}${svg(ICON.down)}</button>
        <button class="icon-btn" data-a="next" title="${T.next}">${svg(ICON.next)}</button>
      </div>
      <div class="title">${title}</div>
      </div>
      ${kiosk ? this._clockHtml() : ""}
      <div class="tr">
      <div class="seg">
        ${[["month", T.month], ["week", T.week], ["day", T.day], ["list", T.list]].map(([k, l]) => `<button data-a="view" data-v="${k}" class="${this._view === k ? "on" : ""}">${l}</button>`).join("")}
      </div>
      ${this._perm.write ? `<button class="add-top" data-a="add">${svg(ICON.plus)}${T.event}</button>` : `<span class="ro" title="${T.readOnlyTip}">${svg(ICON.lock)}<span>${T.readOnly}</span></span>`}
      ${this._ttOn() ? `<button class="icon-btn ${this._view === "school" ? "on" : ""}" data-a="school" title="${T.tt}" aria-label="${T.tt}">${svg(ICON.school)}</button>` : ""}
      <button class="icon-btn ${this._search ? "on" : ""}" data-a="search" title="${T.search}" aria-label="${T.search}">${svg(ICON.search)}</button>
      <button class="icon-btn" data-a="menu" title="${T.more}">${svg(ICON.dots)}</button>
      </div>
    </div>${this._search ? `<div class="sbar">${svg(ICON.search)}<input id="fk-search" type="search" enterkeyhint="search" autocomplete="off" placeholder="${T.searchPh}" value="${esc(this._search.q)}"><button data-a="search-close" title="${T.searchClose}" aria-label="${T.searchClose}">✕</button></div>` : ""}`;
  }

  _chips() {
    if (!this._users.length) return "";
    const u = this._users.map((x) => {
      const off = this._hidden.has(x.id);
      return `<button class="chip ${off ? "off" : ""}" data-a="toggle-user" data-id="${esc(x.id)}" title="${off ? T.show : T.hide}">
        <span class="dot" style="background:${x.color};color:${textOn(x.color)}">${this._avatar(x, 13)}</span>${esc(this._uname(x))}</button>`;
    }).join("");
    const extra = `
      <button class="chip extra ${this._showHol ? "" : "off"}" data-a="toggle-hol"><span class="dot" style="background:var(--fk-red)"></span>${T.holidays}</button>
      ${this._hasSchool === false ? "" : `<button class="chip extra ${this._showFer ? "" : "off"}" data-a="toggle-fer"><span class="dot" style="background:var(--fk-ferien-strong)"></span>${T.ferien}</button>`}`;
    const r = this._rangeDays();
    const bar = r ? `<span class="rngbar">${T.rangeN(r.n)}<button data-a="range-clear" title="${T.rangeClear}" aria-label="${T.rangeClear}">✕</button></span>` : "";
    return `<div class="chips">${bar}${u}${extra}</div>`;
  }

  _evChipMonth(ev, day, weekStart) {
    const cols = this._colors(ev);
    if (ev.all_day || (ev._e - ev._s) >= 86400000) {
      const bg = this._gradient(cols);
      const fg = cols.length === 1 ? textOn(cols[0]) : "#fff";
      const startsBefore = ev._s < sod(day) && !sameDay(day, weekStart);
      const contL = ev._s < sod(day);
      const contR = ev._e > addDays(sod(day), 1);
      const showName = !contL || sameDay(day, weekStart);
      return `<div class="ev allday ${contL ? "cont-l" : ""} ${contR ? "cont-r" : ""}" data-a="open" data-k="${esc(ev.key)}"
        style="background:${bg};color:${fg};${cols.length > 1 ? "text-shadow:0 1px 2px rgba(0,0,0,.45);" : ""}"
        title="${esc(ev.title)}"><span class="n">${showName || !startsBefore ? this._title(ev) : "&nbsp;"}</span></div>`;
    }
    return `<div class="ev timed" data-a="open" data-k="${esc(ev.key)}" title="${esc(ev.title)}">
      <span class="dots">${cols.map((c) => `<i style="background:${c}"></i>`).join("")}</span>
      <span class="t">${hm(ev._s)}</span><span class="n">${this._title(ev)}</span></div>`;
  }

  _weekBars(ws, n, maxLanes) {
    const we = addDays(ws, n);
    const list = this._events.filter((ev) => this._visible(ev) && (ev.all_day || ev._e - ev._s >= 86400000) && ev._s < we && ev._e > ws)
      .map((ev) => {
        const a = Math.max(0, Math.round((sod(ev._s) - ws) / 86400000));
        const lastDay = sod(new Date(ev._e.getTime() - 1));
        const b = Math.min(n - 1, Math.round((lastDay - ws) / 86400000));
        return { ev, a, b, cl: ev._s < ws, cr: ev._e > we };
      })
      .sort((x, y) => x.a - y.a || (y.b - y.a) - (x.b - x.a) || x.ev._s - y.ev._s);
    const lanes = [];
    for (const it of list) {
      let l = lanes.findIndex((end) => end < it.a);
      if (l < 0) { l = lanes.length; lanes.push(-1); }
      lanes[l] = it.b; it.lane = l;
    }
    const hidden = Array(n).fill(0);
    list.forEach((it) => { if (it.lane >= maxLanes) for (let d = it.a; d <= it.b; d++) hidden[d]++; });
    return { bars: list.filter((it) => it.lane < maxLanes), lanes: Math.min(lanes.length, maxLanes), hidden };
  }

  _barHtml(it, colOffset) {
    const cols = this._colors(it.ev);
    const bg = this._gradient(cols);
    const fg = cols.length === 1 ? textOn(cols[0]) : "#fff";
    return `<div class="bar ${it.cl ? "cl" : ""} ${it.cr ? "cr" : ""}" data-a="open" data-k="${esc(it.ev.key)}" title="${esc(it.ev.title)}${it.ev.sub ? " – " + esc(T.subTip(it.ev.sub_name)) : this._perm.write ? " – " + esc(T.dragDayHint) : ""}"
      style="grid-column:${it.a + 1 + colOffset} / span ${it.b - it.a + 1};grid-row:${it.lane + 1};background:${bg};color:${fg};${cols.length > 1 ? "text-shadow:0 1px 2px rgba(0,0,0,.45);" : ""}">${this._title(it.ev)}</div>`;
  }

  _ferienBands(ws, n, colOffset) {
    let h = "", start = -1;
    for (let i = 0; i <= n; i++) {
      const on = i < n && this._ferienOn(addDays(ws, i));
      if (on && start < 0) start = i;
      if (!on && start >= 0) { h += `<div class="fband" style="grid-column:${start + 1 + colOffset} / span ${i - start}"></div>`; start = -1; }
    }
    return h ? `<div class="fbands">${h}</div>` : "";
  }

  _monthWide() {
    const wk = this._cfg.week_numbers !== false;
    const off = wk ? 1 : 0;
    const [s] = this._range();
    const month = this._date.getMonth();
    const today = sod(new Date());
    const last = new Date(this._date.getFullYear(), month + 1, 0);
    const weeks = Math.ceil((((last.getDay() + 6) % 7) + 1 + (last - s) / 86400000) / 7);
    const MAX = 4, MAXL = 3;
    let h = `<div class="month mw ${wk ? "wk" : "nowk"}"><div class="mrow">${wk ? '<div class="mh"></div>' : ""}${T.wd.map((w) => `<div class="mh">${w}</div>`).join("")}</div>`;
    for (let w = 0; w < weeks; w++) {
      const ws = addDays(s, w * 7);
      const wb = this._weekBars(ws, 7, MAXL);
      h += `<div class="mrow">${wk ? `<div class="kw">${isoWeek(ws)}</div>` : ""}`;
      for (let i = 0; i < 7; i++) {
        const day = addDays(ws, i);
        const hol = this._holOn(day), fer = this._ferienOn(day);
        const timed = this._eventsOn(day).filter((ev) => !(ev.all_day || ev._e - ev._s >= 86400000));
        const cls = ["cell", day.getMonth() !== month && "other", i >= 5 && "we", hol && "hol", fer && "ferien", sameDay(day, today) && "today", sameDay(day, this._sel) && this._selShown && "sel"].filter(Boolean).join(" ");
        const label = hol ? `<span class="hname">${esc(trName(hol))}</span>`
          : (fer && (sameDay(fer._s, day) || i === 0) ? `<span class="flabel in">${esc(trName(fer.name))}</span>` : "");
        const room = Math.max(0, MAX - wb.lanes);
        const total = timed.length + wb.hidden[i];
        const shown = total <= room ? timed : timed.slice(0, Math.max(0, room - 1));
        const more = total - shown.length;
        h += `<div class="${cls}${this._rngCls(day)}" data-a="day" data-d="${ymd(day)}" data-rd="${ymd(day)}" data-dd="${ymd(day)}">
          <div class="chead"><span class="dnum" data-a="goto-day" data-d="${ymd(day)}">${day.getDate()}</span>${label}</div>
          ${wb.lanes ? `<div style="height:${wb.lanes * 22}px"></div>` : ""}
          ${shown.map((ev) => this._evChipMonth(ev, day, ws)).join("")}
          ${more > 0 ? `<div class="more" data-a="goto-day" data-d="${ymd(day)}">${T.moreN(more)}</div>` : ""}
        </div>`;
      }
      h += this._ferienBands(ws, 7, off);
      if (wb.bars.length) h += `<div class="bars">${wb.bars.map((it) => this._barHtml(it, off)).join("")}</div>`;
      h += `</div>`;
    }
    return h + `</div>`;
  }

  _monthNarrow() {
    const [s] = this._range();
    const month = this._date.getMonth();
    const today = sod(new Date());
    const last = new Date(this._date.getFullYear(), month + 1, 0);
    const weeks = Math.ceil((((last.getDay() + 6) % 7) + 1 + (last - s) / 86400000) / 7);
    let h = `<div class="month nowk">` + T.wd.map((w) => `<div class="mh">${w}</div>`).join("");
    for (let w = 0; w < weeks; w++) {
      for (let i = 0; i < 7; i++) {
        const day = addDays(s, w * 7 + i);
        const hol = this._holOn(day), fer = this._ferienOn(day);
        const evs = this._eventsOn(day);
        const cls = ["cell", day.getMonth() !== month && "other", i >= 5 && "we", hol && "hol", fer && "ferien", sameDay(day, today) && "today", sameDay(day, this._sel) && "sel"].filter(Boolean).join(" ");
        const dots = evs.slice(0, 4).map((ev) => `<i style="background:${this._gradient(this._colors(ev))}"></i>`).join("") + (evs.length > 4 ? "<b>+</b>" : "");
        h += `<div class="${cls}${this._rngCls(day)}" data-a="select" data-d="${ymd(day)}" data-rd="${ymd(day)}"><div class="chead"><span class="dnum">${day.getDate()}</span></div><div class="mdots">${dots}</div></div>`;
      }
    }
    h += `</div>`;
    return h + this._agenda(this._sel, 1, true);
  }

  _agenda(start, days, single = false) {
    const today = sod(new Date());
    let h = `<div class="agenda">`;
    for (let i = 0; i < days; i++) {
      const day = addDays(start, i);
      const evs = this._eventsOn(day);
      const hol = this._holOn(day), fer = this._ferienOn(day);
      h += `<div class="ag-day ${sameDay(day, today) ? "today" : ""} ${!single && this._selShown && sameDay(day, this._sel) ? "selday" : ""}"><span>${single ? longDate(day) : T.shortDate(T.wdLong[(day.getDay() + 6) % 7], day.getDate(), T.monthsShort[day.getMonth()])}</span>
        ${hol ? `<span class="hn">${esc(trName(hol))}</span>` : ""}${fer ? `<span class="fn">${esc(trName(fer.name))}</span>` : ""}</div>`;
      if (!evs.length) h += `<div class="empty" data-a="add-on" data-d="${ymd(day)}">${single && this._perm.write ? T.noEventsAdd : T.noEvents}</div>`;
      h += evs.map((ev) => this._agItem(ev, day)).join("");
    }
    return h + `</div>`;
  }

  _listMonths() {
    if (!this._lm) { let v = 3; try { v = +localStorage.getItem("familienkalender-list-months") || 3; } catch (_) {} this._lm = [1, 3, 6, 12].includes(v) ? v : 3; }
    return this._lm;
  }

  _setListMonths(n) {
    this._lm = [1, 3, 6, 12].includes(n) ? n : 3;
    try { localStorage.setItem("familienkalender-list-months", String(this._lm)); } catch (_) {}
  }

  _listView() {
    const [s, e] = this._range();
    const today = sod(new Date());
    const byDay = new Map();
    const add = (d, item) => { const k = ymd(d); if (!byDay.has(k)) byDay.set(k, []); byDay.get(k).push(item); };
    const evs = this._events.filter((ev) => this._visible(ev) && ev._e > s && ev._s < e);
    evs.forEach((ev) => add(ev._s < s ? s : sod(ev._s), { ev }));
    if (this._showFer) this._ferien.filter((f) => f._e > s && f._s < e).forEach((f) => add(f._s < s ? s : f._s, { fer: f }));
    if (this._showHol) this._holidays.forEach((name, k) => { const d = parseYmd(k); if (d >= s && d < e && !byDay.has(k)) byDay.set(k, []); });
    const keys = [...byDay.keys()].sort();
    const n = this._listMonths();
    let h = `<div class="ovbar"><div class="seg">${[1, 3, 6, 12].map((m, i) => `<button data-a="list-n" data-n="${m}" class="${n === m ? "on" : ""}">${T.listMonths[i]}</button>`).join("")}</div>
      <span class="cnt">${T.nEvents(evs.length)}</span></div><div class="agenda ov">`;
    if (!keys.length) return h + `<div class="empty" style="padding:22px 18px">${T.listEmpty}</div></div>`;
    let month = -1;
    for (const k of keys) {
      const day = parseYmd(k);
      const mk = day.getFullYear() * 12 + day.getMonth();
      if (mk !== month) { month = mk; h += `<div class="ov-month">${T.monthTitle(T.months[day.getMonth()], day.getFullYear())}</div>`; }
      const hol = this._showHol ? this._holOn(day) : null;
      h += `<div class="ag-day ${sameDay(day, today) ? "today" : ""}"><span>${T.shortDate(T.wdLong[(day.getDay() + 6) % 7], day.getDate(), T.monthsShort[day.getMonth()])}</span>
        ${hol ? `<span class="hn">${esc(trName(hol))}</span>` : ""}</div>`;
      for (const it of byDay.get(k)) {
        if (it.fer) { h += `<div class="ov-fer"><b>${esc(trName(it.fer.name))}</b><span>${T.listUntil(addDays(it.fer._e, -1))}</span></div>`; continue; }
        h += this._agItem(it.ev, day, this._whenList(it.ev, day), null, true);
      }
    }
    return h + `</div>`;
  }

  _whenList(ev, day) {
    const last = ev.all_day ? addDays(ev._e, -1) : ev._e;
    const multi = !sameDay(sod(ev._s), sod(ev.all_day ? last : new Date(ev._e.getTime() - 1)));
    const until = multi ? `<small>${T.listUntil(ev.all_day ? last : new Date(ev._e.getTime() - 1))}</small>` : "";
    if (ev.all_day) return `${T.alldayAgenda}${until}`;
    const st = ev._s < sod(day) ? "" : hm(ev._s);
    return multi ? `${st || T.alldayAgenda}${until}` : `${hm(ev._s)}<br>${hm(ev._e)}`;
  }

  async _searchLoad(refresh = false) {
    const se = this._search; if (!se) return;
    const today = sod(new Date());
    try {
      const [a, b] = await Promise.all([
        this._hass.callWS({ type: "familienkalender/events", start: ymd(addDays(today, -365)), end: ymd(today) }),
        this._hass.callWS({ type: "familienkalender/events", start: ymd(today), end: ymd(addDays(today, 366)) }),
      ]);
      if (this._search !== se) return;
      const seen = new Set();
      se.data = [...a.events, ...b.events].filter((ev) => { const k = ev.key; if (seen.has(k)) return false; seen.add(k); return true; }).map((ev) => this._norm(ev));
    } catch (_) { if (this._search === se) se.data = []; }
    if (this._search === se) this._searchUpdate(refresh);
  }

  _fold(t) {
    return String(t || "").toLowerCase().replace(/ß/g, "ss").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }

  _hl(text, words) {
    const t = String(text || "");
    if (!words.length) return esc(t);
    const f = this._fold(t);
    if (f.length !== t.length) return esc(t);
    const marks = new Array(t.length).fill(false);
    words.forEach((w) => { let i = f.indexOf(w); while (i >= 0) { for (let j = i; j < i + w.length; j++) marks[j] = true; i = f.indexOf(w, i + 1); } });
    let out = "", open = false;
    for (let i = 0; i < t.length; i++) {
      if (marks[i] && !open) { out += "<mark>"; open = true; }
      if (!marks[i] && open) { out += "</mark>"; open = false; }
      out += esc(t[i]);
    }
    return out + (open ? "</mark>" : "");
  }

  _searchHtml() {
    const se = this._search;
    const q = se.q.trim();
    if (q.length < 2) return `<div class="shint">${T.searchMin}<br><small>${T.searchScope}</small></div>`;
    if (!se.data) return `<div class="shint">${T.searching}</div>`;
    const words = this._fold(q).split(/\s+/).filter(Boolean);
    const now = new Date();
    const hits = se.data.filter((ev) => {
      if (!this._visible(ev)) return false;
      const hay = this._fold([ev.title, ev.location, ev.description, ...this._evUsers(ev).map((u) => this._uname(u))].join(" \n "));
      return words.every((w) => hay.includes(w));
    });
    const groups = new Map();
    hits.forEach((ev) => {
      const g = ev.recurrence ? `s:${ev.uid}` : `e:${ev.key}`;
      if (!groups.has(g)) groups.set(g, []); groups.get(g).push(ev);
    });
    const up = [], past = [];
    groups.forEach((list) => {
      list.sort((x, y) => x._s - y._s);
      const next = list.find((x) => x._e > now);
      if (next) up.push(next); else past.push(list[list.length - 1]);
    });
    up.sort((x, y) => x._s - y._s); past.sort((x, y) => y._s - x._s);
    if (!up.length && !past.length) return `<div class="shint">${T.noHits}</div>`;
    const all = [...up, ...past], del = all.filter((ev) => !ev.sub && ev.uid);
    se.bulk = { q, uids: del.map((ev) => ev.uid), series: del.filter((ev) => ev.recurrence).length, skip: all.length - del.length,
      first: del.length ? new Date(Math.min(...del.map((ev) => ev._s))) : null, last: del.length ? new Date(Math.max(...del.map((ev) => ev._s))) : null };
    const row = (ev) => {
      const d = sod(ev._s), y = d.getFullYear() !== now.getFullYear() ? ` ${d.getFullYear()}` : "";
      const when = `${T.shortDate(T.wd[(d.getDay() + 6) % 7], d.getDate(), T.monthsShort[d.getMonth()])}${y}<small>${ev.all_day ? T.alldayAgenda : hm(ev._s)}</small>`;
      return this._agItem(ev, d, when, words);
    };
    let h = `<div class="agenda">`;
    if (this._perm.delete && del.length >= 2) h += `<div class="sbulk"><span>${T.bulkHits(all.length)}</span><button class="btn del" data-a="s-delall">${svg(ICON.trash)}${T.bulkBtn(del.length)}</button></div>`;
    if (up.length) h += `<div class="ov-month">${T.upcoming} (${up.length})</div>` + up.map(row).join("");
    if (past.length) h += `<div class="ov-month">${T.past} (${past.length})</div>` + past.map(row).join("");
    return h + `</div>`;
  }

  _bindSearch() {
    const inp = this.shadowRoot.getElementById("fk-search");
    if (!inp) return;
    inp.addEventListener("input", () => {
      this._search.q = inp.value;
      clearTimeout(this._searchT);
      this._searchT = setTimeout(() => this._searchUpdate(), 120);
    });
    inp.addEventListener("keydown", (e) => { if (e.key === "Escape") { this._search = null; this._render(); } });
    if (this._searchFocus) { this._searchFocus = false; setTimeout(() => inp.focus(), 30); }
  }

  _searchUpdate() {
    if (!this._search) return;
    const root = this.shadowRoot;
    let box = root.querySelector(".sres");
    const want = this._search.q.trim().length >= 1;
    if (!want) { if (box) this._renderKeepSearch(); return; }
    if (!box) return this._renderKeepSearch();
    box.innerHTML = this._searchHtml();
    box.querySelectorAll("[data-a]").forEach((el) => el.addEventListener("click", (e) => this._click(e, el)));
  }

  _renderKeepSearch() {
    const old = this.shadowRoot.getElementById("fk-search");
    const pos = old ? old.selectionStart : null;
    const had = old && this.shadowRoot.activeElement === old;
    this._render();
    const inp = this.shadowRoot.getElementById("fk-search");
    if (inp && had) { inp.focus(); if (pos !== null) try { inp.setSelectionRange(pos, pos); } catch (_) {} }
  }

  _agItem(ev, day, whenOverride, words, trash) {
    const cols = this._colors(ev);
    let when;
    if (ev.all_day) when = T.alldayAgenda;
    else {
      const s = ev._s < sod(day) ? "00:00" : hm(ev._s);
      const e = ev._e > addDays(sod(day), 1) ? "24:00" : hm(ev._e);
      when = `${s}<br>${e}`;
    }
    if (whenOverride) when = whenOverride;
    const W = words || [];
    const tags = this._evUsers(ev).map((u) => `<span class="tag"><i style="background:${u.color}"></i>${this._hl(this._uname(u), W)}</span>`).join("");
    const title = W.length ? ((ev.users || []).includes(FE_ID) ? `<span class="cel">🎂</span>` : "") + this._hl(ev.title, W) + (ev.age ? ` <span class="age">(${ev.age})</span>` : "") : this._title(ev);
    const rec = ev.recurrence ? `<span title="${esc(recLabel(ev.recurrence))}">↻${W.length ? " " + esc(recLabel(ev.recurrence)) : ""}</span>` : "";
    return `<div class="ag-item" data-a="open" data-k="${esc(ev.key)}">
      <div class="bar" style="background:${this._gradient(cols, "180deg")}"></div>
      <div class="when">${when}</div>
      <div class="what"><div class="n">${title}</div>
        <div class="m">${tags}${ev.location ? `<span>· ${this._hl(ev.location, W)}</span>` : ""}${rec}</div></div>
      ${trash && this._perm.delete && !ev.sub ? `<button class="ag-del" data-a="ov-del" data-k="${esc(ev.key)}" title="${esc(T.del)}" aria-label="${esc(T.del)}">${svg(ICON.trash)}</button>` : ""}
    </div>`;
  }

  _layout(evs) {
    const items = evs.map((ev) => ({ ev, s: ev._s.getTime(), e: Math.max(ev._e.getTime(), ev._s.getTime() + 30 * 60000) })).sort((a, b) => a.s - b.s || b.e - a.e);
    const out = [];
    let cluster = [], cEnd = -1;
    const flush = () => {
      const cols = [];
      cluster.forEach((it) => {
        let c = cols.findIndex((end) => end <= it.s);
        if (c < 0) { c = cols.length; cols.push(0); }
        cols[c] = it.e; it.col = c;
      });
      cluster.forEach((it) => { it.n = cols.length; out.push(it); });
      cluster = [];
    };
    items.forEach((it) => { if (it.s >= cEnd && cluster.length) flush(); cluster.push(it); cEnd = Math.max(cEnd, it.e); });
    if (cluster.length) flush();
    return out;
  }

  _timeGrid(start, days) {
    const today = sod(new Date());
    let [A, B] = this._core();
    for (let i = 0; i < days; i++) {
      const day = addDays(start, i), ds0 = sod(day).getTime(), de0 = addDays(sod(day), 1).getTime();
      this._eventsOn(day).filter((ev) => !(ev.all_day || ev._e - ev._s >= 86400000)).forEach((ev) => {
        const s0 = Math.max(ev._s.getTime(), ds0), e0 = Math.min(ev._e.getTime(), de0);
        A = Math.min(A, Math.floor((s0 - ds0) / 3600000));
        B = Math.max(B, Math.ceil((e0 - ds0) / 3600000));
      });
    }
    this._tgA = A; this._tgB = B;
    const H = this._hourPx(), off = A * H;
    const cols = `52px repeat(${days}, 1fr)`;
    let head = `<div class="tg-head" style="grid-template-columns:${cols}"><div></div>`;
    let all = `<div class="tg-all" style="grid-template-columns:${cols}"><div class="lbl">${T.alldayShort}</div>`;
    let body = `<div class="tg-body" style="grid-template-columns:${cols}"><div class="tg-hours">${Array.from({ length: B - A }, (_, i) => `<div class="${i ? "" : "h0"}" style="height:${H}px">${pad(i + A)}:00</div>`).join("")}</div>`;
    for (let i = 0; i < days; i++) {
      const day = addDays(start, i);
      const hol = this._holOn(day), fer = this._ferienOn(day);
      const dayEvs = this._eventsOn(day);
      const allEvs = dayEvs.filter((ev) => ev.all_day || ev._e - ev._s >= 86400000);
      const timed = dayEvs.filter((ev) => !allEvs.includes(ev));
      const wd = (day.getDay() + 6) % 7;
      head += `<div class="${sameDay(day, today) ? "today" : ""} ${hol ? "hol" : ""} ${this._selShown && sameDay(day, this._sel) && days > 1 ? "selday" : ""}${days > 1 ? this._rngCls(day) : ""}" ${days > 1 ? `data-rd="${ymd(day)}"` : ""}>
        <div class="wd">${days === 1 ? T.wdLong[wd] : T.wd[wd]}</div><div class="dn" data-a="goto-day" data-d="${ymd(day)}">${day.getDate()}</div>
        ${hol ? `<div class="hn">${esc(trName(hol))}</div>` : ""}${fer && !hol ? `<div class="fn">${esc(trName(fer.name))}</div>` : ""}</div>`;
      all += `<div data-dd="${ymd(day)}"></div>`;
      const ds = sod(day).getTime(), de = addDays(sod(day), 1).getTime();
      const blocks = this._layout(timed).map((it) => {
        const s = Math.max(it.s, ds), e = Math.min(it.e, de);
        const top = ((s - ds) / 3600000) * H - off;
        const height = Math.max(((e - s) / 3600000) * H - 2, 22);
        const c = this._colors(it.ev);
        const main = c[0];
        const short = height < 40;
        const mv = this._perm.write && !it.ev.sub;
        return `<div class="tev" data-a="open" data-drag="${mv ? 1 : 0}" data-k="${esc(it.ev.key)}" title="${mv ? esc(T.dragHint) : (it.ev.sub ? esc(T.subTip(it.ev.sub_name)) : "")}" style="top:${top}px;height:${height}px;left:calc(var(--ttg, 0px) + (100% - var(--ttg, 0px)) * ${it.col / it.n} + 2px);width:calc((100% - var(--ttg, 0px)) / ${it.n} - 4px);background:${this._bg ? mixOn(main, 0.2, this._bg) : rgba(main, 0.2)};color:var(--primary-text-color)">
          <div class="stripe" style="background:${this._gradient(c, "180deg")}"></div>
          ${short ? `<span class="n">${this._title(it.ev)}</span> <span class="t">${hm(it.ev._s)}</span>` : `<div class="n">${this._title(it.ev)}</div><div class="t">${hm(it.ev._s)} – ${hm(it.ev._e)}</div>${it.ev.location ? `<div class="t">${esc(it.ev.location)}</div>` : ""}`}
          ${mv && !it.ev.all_day ? '<div class="rs" data-rs="1"></div>' : ""}
        </div>`;
      }).join("");
      const nowH = (Date.now() - ds) / 3600000;
      const now = sameDay(day, today) && nowH >= A && nowH <= B ? `<div class="now" style="top:${nowH * H - off}px"></div>` : "";
      const sp = this._ttSpans(day);
      body += `<div class="tg-col ${fer ? "ferien" : ""} ${wd >= 5 ? "we" : ""}" data-a="slot" data-d="${ymd(day)}" style="height:${(B - A) * H}px;--ttg:${sp.length ? sp.length * 6 + 2 : 0}px;${this._perm.write ? "" : "cursor:default"}">${this._ttBlocks(day, sp)}${blocks}${now}</div>`;
    }
    const ab = this._weekBars(start, days, 6);
    all = all.replace('<div class="tg-all" style="', `<div class="tg-all" style="min-height:${Math.max(28, ab.lanes * 22 + 8)}px;`);
    if (ab.bars.length) all += `<div class="bars">${ab.bars.map((it) => this._barHtml(it, 1)).join("")}</div>`;
    head += `</div>`; all += `</div>`; body += `</div>`;
    const maxH = this._cfg.grid_height || "calc(100vh - 290px)";
    return `<div class="tg" style="--fk-hour:${H}px">${head}${all}<div class="tg-scroll" style="max-height:max(380px, ${maxH})">${body}</div></div>`;
  }

  _jumpHtml() {
    const m = this._jump.month, today = sod(new Date());
    const start = sow(m);
    const selected = this._view === "month" ? this._sel : this._date;
    let g = T.wd.map((w) => `<div class="w">${w}</div>`).join("");
    for (let i = 0; i < 42; i++) {
      const d = addDays(start, i);
      const cls = [d.getMonth() !== m.getMonth() && "o", i % 7 >= 5 && "we", this._showHol && this._holidays.has(ymd(d)) && "hol",
        sameDay(d, today) && "t", sameDay(d, selected) && "s", this._jumpDays(m).has(ymd(d)) && "ev"].filter(Boolean).join(" ");
      g += `<button class="${cls}" data-a="jump-day" data-d="${ymd(d)}">${d.getDate()}</button>`;
    }
    return `<div class="jump" data-pop="jump">
      <div class="jt">${T.jumpTitle}</div>
      <button class="today-big" data-a="jump-today">${T.today} · ${esc(longDate(today))}</button>
      <div class="jh"><button class="icon-btn" data-a="jump-prev" title="${T.prev}">${svg(ICON.prev)}</button>
        <b>${T.monthTitle(T.months[m.getMonth()], m.getFullYear())}</b>
        <button class="icon-btn" data-a="jump-next" title="${T.next}">${svg(ICON.next)}</button></div>
      <div class="jg">${g}</div>
      <div class="jd"><span>${T.enterDate}</span><input class="inp" type="date" id="jump-input" value="${ymd(selected)}"></div>
    </div>`;
  }

  _jumpDays(month) {
    const key = ymd(sow(month));
    return (this._jumpCache && this._jumpCache[key] && this._jumpCache[key].days) || new Set();
  }

  async _jumpLoad() {
    if (!this._jump || !this._loaded) return;
    const month = this._jump.month;
    const start = sow(month), end = addDays(start, 42), key = ymd(start);
    this._jumpCache = this._jumpCache || {};
    if (this._jumpCache[key]) return;
    this._jumpCache[key] = { days: new Set() };
    try {
      const res = await this._hass.callWS({ type: "familienkalender/events", start: key, end: ymd(end) });
      const days = new Set();
      for (const raw of res.events || []) {
        const ev = this._norm(raw);
        if (!this._visible(ev)) continue;
        for (let d = sod(ev._s > start ? ev._s : start); d < ev._e && d < end; d = addDays(d, 1)) days.add(ymd(d));
      }
      this._jumpCache[key] = { days };
      if (this._jump && ymd(sow(this._jump.month)) === key) this._render();
    } catch (e) { delete this._jumpCache[key]; }
  }

  _jumpTo(day) {
    this._jump = null;
    this._sel = sod(day);
    this._selShown = !sameDay(day, new Date());
    this._date = this._view === "month" ? new Date(day.getFullYear(), day.getMonth(), 1) : sod(day);
    this._resetScroll = true;
    return this._load();
  }

  _menuHtml() {
    return `<div class="menu">
      ${this._ttOn() ? `<button data-a="school">${svg(ICON.school)}${T.tt}</button>` : ""}
      <button data-a="print">${svg(ICON.print)}${T.printMenu}</button>
      ${this._perm.write ? `<button data-a="import">${svg(ICON.imp)}${T.importMenu}</button>` : ""}
      <button data-a="export">${svg(ICON.exp)}${T.exportMenu}</button>
    </div>`;
  }

  _dialog() {
    const d = this._dlg;
    let title = "", body = "", foot = "";
    const close = `<button class="icon-btn" data-a="close">${svg(ICON.close)}</button>`;
    if (d.mode === "who") {
      title = T.whoTitle;
      const persons = this._persons();
      const allOn = persons.length > 1 && persons.every((u) => d.users.includes(u.id));
      const fine = window.matchMedia && window.matchMedia("(pointer: fine)").matches;
      const qaUsers = d.qa && d.qa.trim() ? fkQuick(d.qa, LANG, this._users, (u) => this._uname(u)).users : [];
      body = `<div class="qa"><div class="qa-row"><input class="inp" id="qa" value="${esc(d.qa || "")}" placeholder="${esc(T.qaPh)}" autocomplete="off" enterkeyhint="go" ${fine ? "data-autofocus" : ""} aria-label="${esc(T.qaLabel)}">
        <button class="btn pri qa-go" data-a="qa-go" ${d.qa && d.qa.trim() ? "" : "disabled"} title="${esc(T.qaGo)}" aria-label="${esc(T.qaGo)}">${svg(ICON.next)}</button></div>
        <div class="qa-prev" id="qa-prev">${this._qaPreview(d.qa)}</div></div>
        <div class="qa-or"><span>${T.qaOr}</span></div><div class="who">
        ${this._users.map((u) => `<button class="${d.users.includes(u.id) || qaUsers.includes(u.id) ? "on" : ""}" style="color:${u.color}" data-a="pick" data-id="${esc(u.id)}">
          <span class="ck" style="background:${u.color}">${svg(ICON.check)}</span>
          <span class="av" style="background:${u.color};color:${textOn(u.color)}">${this._avatar(u, 26)}</span>
          <span style="color:var(--primary-text-color)">${esc(this._uname(u))}</span></button>`).join("")}
        ${persons.length > 1 ? `<button class="all ${allOn ? "on" : ""}" style="color:var(--primary-text-color)" data-a="pick-all">
          <span class="ck" style="background:var(--primary-color)">${svg(ICON.check)}</span>
          <span class="av" style="color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.5)">${svg(ICON.people).replace("<svg", '<svg style="width:26px;height:26px;fill:#fff"')}</span><span>${T.everyone}</span></button>` : ""}
      </div>`;
      foot = `<span class="sp"></span><button class="btn" data-a="close">${T.cancel}</button><button class="btn pri" data-a="who-next" ${d.users.length || (d.qa && d.qa.trim()) ? "" : "disabled"}>${T.cont}</button>`;
    } else if (d.mode === "form") {
      const x = d.draft;
      title = d.uid ? T.editEvent : T.newEvent;
      body = `
        ${d.occ ? `<div class="note">${T.occNote}</div>` : (d.uid && x.freq ? `<div class="note">${T.seriesNote}</div>` : "")}
        <div class="fld"><input class="inp big" id="f-title" placeholder="${T.titlePh}" value="${esc(x.title)}" data-autofocus autocomplete="off"></div>
        <div class="fld"><span class="lbl2">${T.forWho}</span><div class="pills">
          ${this._users.map((u) => { const on = x.users.includes(u.id); return `<button class="pill upill ${on ? "on" : ""}" data-a="f-user" data-id="${esc(u.id)}" style="${on ? `background:${u.color};color:${textOn(u.color)}` : ""}"><i style="background:${on ? textOn(u.color) : u.color}"></i>${esc(this._uname(u))}</button>`; }).join("")}
        </div></div>
        <div class="sw"><span>${T.allDay}</span><button class="toggle ${x.all_day ? "on" : ""}" data-a="f-allday"></button></div>
        <div class="fld"><label>${T.start}</label><div class="row"><input class="inp" type="date" id="f-sd" value="${x.sd}">${x.all_day ? "" : `<input class="inp tm" type="time" id="f-st" value="${x.st}">`}</div></div>
        <div class="fld"><label>${T.end}</label><div class="row"><input class="inp" type="date" id="f-ed" value="${x.ed}">${x.all_day ? "" : `<input class="inp tm" type="time" id="f-et" value="${x.et}">`}</div></div>
        ${d.occ ? "" : `<div class="fld"><label>${T.repeat}</label><div class="row">
          <select class="inp" id="f-freq">${RMODES.map((k, i) => `<option value="${k}" ${(x.rmode || "") === k ? "selected" : ""}>${T.rmodes[i]}</option>`).join("")}</select>
          ${x.freq ? `<input class="inp" type="date" id="f-until" value="${x.until || ""}" title="${T.untilTip}">` : ""}
        </div>
        ${x.freq ? `<div style="font-size:12px;color:var(--secondary-text-color);margin-top:4px">${T.untilHint}</div>` : ""}
        ${x.rmode === "custom" ? `<div class="row rec-custom">${T.everyPre ? `<span>${T.everyPre}</span>` : ""}
          <input class="inp rec-n" type="number" inputmode="numeric" id="f-int" min="1" max="99" value="${esc(x.interval)}">
          <select class="inp" id="f-unit">${FREQ_KEYS.slice(1).map((k) => `<option value="${k}" ${x.unit === k ? "selected" : ""}>${T.units[k]}</option>`).join("")}</select></div>
          ${x.unit === "weekly" ? `<div class="rec-days"><span class="lbl2">${T.onDays}</span><div class="pills">${T.wd.map((w, i) => `<button class="pill ${x.byday.includes(i) ? "on" : ""}" data-a="f-wd" data-i="${i}">${w}</button>`).join("")}</div></div>` : ""}` : ""}</div>`}
        ${!d.occ && x.freq === "yearly" ? `<div class="fld"><label>${T.birthYear}</label><input class="inp" type="number" inputmode="numeric" id="f-by" min="1850" max="${new Date().getFullYear()}" placeholder="1985" value="${esc(x.birth_year || "")}"></div>` : ""}
        <div class="fld"><span class="lbl2">${T.reminder}</span><div class="pills">
          ${REMINDER_MIN.map((m, i) => (x.all_day && m > 0 && m < 1440) ? "" : `<button class="pill ${x.reminders.includes(m) ? "on" : ""}" data-a="f-rem" data-m="${m}">${x.all_day && m === 0 ? T.remOnDay : T.rem[i]}</button>`).join("")}
        </div></div>
        <div class="fld"><label>${T.location}</label><input class="inp" id="f-loc" value="${esc(x.location)}" placeholder="${T.optional}"></div>
        <div class="fld"><label>${T.notes}</label><textarea class="inp" id="f-desc" rows="2" placeholder="${T.optional}">${esc(x.description)}</textarea></div>
        <div class="sw cd-sw"><span>⏳ ${T.cdShow}<small class="hint">${T.cdHint}</small></span><button class="toggle ${x.countdown ? "on" : ""}" data-a="f-cd" aria-pressed="${x.countdown ? "true" : "false"}" aria-label="${T.cdShow}"></button></div>`;
      foot = d.conflict
        ? `<div class="conf" role="alert">${svg(ICON.warn)}<div>${this._conflictText(d.conflict)}</div></div>
           <span class="sp"></span><button class="btn" data-a="conf-back">${T.confBack}</button><button class="btn pri warnb" data-a="save-force">${T.confSave}</button>`
        : `${d.err ? `<span class="err">${esc(d.err)}</span>` : '<span class="sp"></span>'}<button class="btn" data-a="close">${T.cancel}</button><button class="btn pri" data-a="save">${T.save}</button>`;
    } else if (d.mode === "detail") {
      const ev = d.ev;
      title = "";
      const cols = this._colors(ev);
      let when;
      if (ev.all_day) {
        const last = addDays(ev._e, -1);
        when = sameDay(ev._s, last) ? longDate(ev._s) : `${longDate(ev._s)} –<br>${longDate(last)}`;
        when += ` · ${T.alldayDetail}`;
      } else when = sameDay(ev._s, ev._e) ? `${longDate(ev._s)}<br>${hm(ev._s)} – ${hm(ev._e)}${T.uhr}` : `${longDate(ev._s)}, ${hm(ev._s)} –<br>${longDate(ev._e)}, ${hm(ev._e)}${T.uhr}`;
      const freqName = ev.recurrence ? esc(recLabel(ev.recurrence)) : "";
      body = `<div class="detail">
        <div style="height:6px;border-radius:3px;background:${this._gradient(cols)};margin-bottom:14px"></div>
        <div class="n">${esc(ev.title)}</div>
        <div class="r">${svg(ICON.clock)}<div>${when}</div></div>
        ${ev.age ? `<div class="r">${svg(ICON.cake)}<div>${T.turns(ev.age)}</div></div>` : ""}
        <div class="r">${svg(ICON.people)}<div class="pills">${this._evUsers(ev).map((u) => `<span class="tag" style="background:${rgba(u.color, 0.15)};font-size:13.5px;padding:3px 10px 3px 4px"><i style="background:${u.color};width:14px;height:14px"></i>${esc(this._uname(u))}</span>`).join("")}</div></div>
        ${ev.recurrence ? `<div class="r">${svg(ICON.repeat)}<div>${freqName}${ev.recurrence.until ? " " + T.until(parseYmd(ev.recurrence.until)) : ""}</div></div>` : ""}
        ${ev.reminders && ev.reminders.length ? `<div class="r">${svg(ICON.bell)}<div>${ev.reminders.map((m) => (ev.all_day && m === 0) ? T.remListDay : (T.remList[REMINDER_MIN.indexOf(m)] || `${m} min`)).join(", ")}</div></div>` : ""}
        ${ev.location ? `<div class="r">${svg(ICON.place)}<div>${esc(ev.location)}</div></div>` : ""}
        ${ev.description ? `<div class="r">${svg(ICON.note)}<div style="white-space:pre-wrap">${esc(ev.description)}</div></div>` : ""}
        ${ev.countdown ? `<div class="r"><span class="emo">⏳</span><div>${T.cdShown}</div></div>` : ""}
        ${ev.sub ? `<div class="r sub">${svg(ICON.link)}<div>${T.subFrom(esc(ev.sub_name || ""))}<br><span class="hint">${T.subRo}</span></div></div>` : ""}
        ${this._chat ? `<div class="chat-row"><button class="pill" data-a="chat-share" ${d.sharing ? "disabled" : ""}>💬 ${T.chatShare}</button></div>` : ""}
      </div>`;
      foot = ev.sub
        ? `<span class="sp"></span>${this._perm.write ? `<button class="btn" data-a="dup">${T.duplicate}</button>` : ""}<button class="btn pri" data-a="close">${T.close}</button>`
        : `${this._perm.delete ? `<button class="btn del" data-a="del">${T.del}</button>` : ""}<span class="sp"></span>${this._perm.write ? `<button class="btn" data-a="dup">${T.duplicate}</button><button class="btn pri" data-a="edit">${T.edit}</button>` : `<button class="btn" data-a="close">${T.close}</button>`}`;
    } else if (d.mode === "scope") {
      title = d.drag ? T.moveQ : T.editQ;
      body = `<p class="hint">${T.q(esc(d.ev.title))} · ${esc(longDate(d.ev._s))}</p><div class="scope">
        <button class="btn" data-a="scope-one">${T.editOnly}</button>
        <button class="btn" data-a="scope-all">${T.editSeries}</button></div>`;
      foot = `<span class="sp"></span><button class="btn" data-a="scope-cancel">${T.cancel}</button>`;
    } else if (d.mode === "del") {
      title = T.delQ;
      body = (d.ev.recurrence ? `<p class="hint">${T.delRec(esc(d.ev.title))}</p>` : `<p class="hint">${T.delFinal(esc(d.ev.title))}</p>`)
        + `<p class="hint" style="margin-top:4px">${esc(longDate(d.ev._s))}${d.ev.all_day ? "" : ` · ${hm(d.ev._s)}${T.uhr}`}</p>`;
      foot = d.ev.recurrence
        ? `<button class="btn" data-a="close">${T.cancel}</button><span class="sp"></span><button class="btn del" data-a="del-one">${T.onlyThis}</button><button class="btn pri" style="background:var(--fk-red)" data-a="del-all">${T.wholeSeries}</button>`
        : `<span class="sp"></span><button class="btn" data-a="close">${T.cancel}</button><button class="btn pri" style="background:var(--fk-red)" data-a="del-all">${T.del}</button>`;
    } else if (d.mode === "delmany") {
      const b = d.bulk, f = (x) => x.toLocaleDateString(T.locale, { day: "numeric", month: "short", year: "numeric" });
      title = T.bulkQ(b.uids.length);
      body = `<p class="hint">${T.bulkInfo(esc(b.q))}</p>`
        + (b.first ? `<p class="hint" style="margin-top:4px">${T.bulkRange(f(b.first), f(b.last))}</p>` : "")
        + (b.series ? `<p class="hint" style="margin-top:8px">${T.bulkSeries(b.series)}</p>` : "")
        + (b.skip ? `<p class="hint" style="margin-top:8px">${T.bulkSkip(b.skip)}</p>` : "")
        + `<p class="hint" style="margin-top:8px">${T.bulkUndoHint}</p>`;
      foot = `<span class="sp"></span><button class="btn" data-a="close">${T.cancel}</button><button class="btn pri" style="background:var(--fk-red)" data-a="s-delall-go"${d.busy ? " disabled" : ""}>${T.bulkDo(b.uids.length)}</button>`;
    } else if (d.mode === "import") {
      title = T.importTitle;
      body = `<p class="hint">${T.importHint}</p>
        <div class="fld"><input class="inp" type="file" id="f-file" accept=".ics,text/calendar"></div>
        <div class="fld"><span class="lbl2">${T.forWho}</span><div class="pills">
        ${this._users.map((u) => { const on = d.users.includes(u.id); return `<button class="pill upill ${on ? "on" : ""}" data-a="i-user" data-id="${esc(u.id)}" style="${on ? `background:${u.color};color:${textOn(u.color)}` : ""}"><i style="background:${on ? textOn(u.color) : u.color}"></i>${esc(this._uname(u))}</button>`; }).join("")}</div></div>`;
      foot = `${d.err ? `<span class="err">${esc(d.err)}</span>` : '<span class="sp"></span>'}<button class="btn" data-a="close">${T.cancel}</button><button class="btn pri" data-a="do-import" ${d.busy ? "disabled" : ""}>${d.busy ? T.importing : T.importBtn}</button>`;
    } else if (d.mode === "export") {
      title = T.exportTitle;
      body = `<p class="hint">${T.exportHint}</p>
        <div class="fld"><span class="lbl2">${T.exportFrom}</span><div class="pills">
        ${this._users.map((u) => { const on = d.users.includes(u.id); return `<button class="pill upill ${on ? "on" : ""}" data-a="i-user" data-id="${esc(u.id)}" style="${on ? `background:${u.color};color:${textOn(u.color)}` : ""}"><i style="background:${on ? textOn(u.color) : u.color}"></i>${esc(this._uname(u))}</button>`; }).join("")}</div></div>`;
      foot = `<span class="sp"></span><button class="btn" data-a="close">${T.cancel}</button><button class="btn pri" data-a="do-export" ${d.users.length ? "" : "disabled"}>${T.download}</button>`;
    } else if (d.mode === "print") {
      title = T.printTitle;
      ({ body, foot } = this._printDlg(d));
    } else if (String(d.mode).startsWith("tt-")) {
      ({ title, body, foot } = this._ttDlg(d));
    }
    return `<div class="ovl" data-a="ovl"><div class="dlg ${d.mode === "print" ? "dlg-print" : ""} ${d.mode === "tt-subjects" || d.mode === "tt-settings" ? "dlg-wide" : ""}" role="dialog">
      <div class="dlg-h"><h2>${title}</h2>${close}</div>
      <div class="dlg-b">${body}</div>
      <div class="dlg-f">${foot}</div></div></div>`;
  }

  _ttOn() { return !!(this._loaded && this._ttCfg && this._ttCfg.enabled !== false); }

  async _ttLoad() {
    if (!this._ttOn()) return;
    try {
      const tt = await this._hass.callWS({ type: "familienkalender/tt_get" });
      this._tt = tt && Array.isArray(tt.plans) ? tt : { subjects: [], changes: [], ...(tt || {}), plans: [] };
      if (this._ttKidCfg) {
        const want = String(this._ttKidCfg).toLowerCase();
        const u = this._users.find((x) => x.id === this._ttKidCfg || String(x.name || "").toLowerCase() === want);
        if (u) this._ttKid = u.id;
        this._ttKidCfg = null;
      }
    } catch (err) { this._tt = this._tt || { plans: [], subjects: [], changes: [] } }
    this._render();
  }

  _ttSubj() { return new Map(((this._tt && this._tt.subjects) || []).map((s) => [s.id, s])); }
  _ttPlans() {
    const plans = (this._tt && this._tt.plans) || [];
    return this._users.filter((u) => u.active).map((u) => plans.find((p) => p.user === u.id)).filter(Boolean);
  }
  _ttPlan() { const ps = this._ttPlans(); return ps.find((p) => p.user === this._ttKid) || ps[0] || null; }
  _ttStartDate() { const t = sod(new Date()), wd = (t.getDay() + 6) % 7; return wd >= 5 ? addDays(sow(t), 7) : t; }
  _ttFree(day) {
    const h = this._holidays.get(ymd(day));
    if (h) return trName(h);
    const t = sod(day), f = this._ferien.find((x) => x._s <= t && x._e > t);
    return f ? trName(f.name) : null;
  }

  _ttLessons(plan, day, week) {
    const wd = (day.getDay() + 6) % 7;
    if (!plan || wd >= plan.days) return [];
    const subj = this._ttSubj(), cells = plan.lessons[week || ttWeekType(plan, day)] || {}, key = ymd(day), ch = {};
    if (!week) ((this._tt && this._tt.changes) || []).forEach((c) => { if (c.plan === plan.id && c.date === key) ch[c.p] = c; });
    return plan.periods.map((per, i) => {
      const cell = cells[`${wd}-${i}`], c = ch[i], sub = c && c.kind === "sub";
      if (!cell && !sub) return null;
      return { p: i, start: per.start, end: per.end, subject: subj.get(sub && c.s ? c.s : cell && cell.s) || null,
        room: (sub && c.r) || (cell && cell.r) || "", teacher: (cell && cell.t) || "", kind: c ? c.kind : null,
        orig: cell ? subj.get(cell.s) || null : null, change: c || null, text: c ? c.text || "" : "" };
    }).filter(Boolean);
  }

  _ttRows(plan) {
    const rows = [];
    plan.periods.forEach((p, i) => {
      if (i) { const g = ttMin(p.start) - ttMin(plan.periods[i - 1].end); if (g >= 10) rows.push({ pause: g }); }
      rows.push({ p: i, ...p });
    });
    return rows;
  }

  _ttCellHtml(plan, l, d, i, edit) {
    const w = this._perm.write;
    const act = edit ? `data-a="tt-cell" data-d="${d}" data-p="${i}"` : (w ? `data-a="tt-day" data-d="${d}" data-p="${i}"` : "");
    if (!l || !l.subject) return `<div class="tt-c empty ${edit ? "ed" : ""}" ${act}>${edit ? svg(ICON.plus) : ""}</div>`;
    const s = l.subject, kind = l.kind;
    const meta = [l.room, l.teacher].filter(Boolean).map(esc).join(" · ");
    const tag = kind === "cancel" ? `<em class="tt-tag x">${T.ttCancel}</em>` : (kind === "sub" ? `<em class="tt-tag s">${T.ttSub}</em>` : "");
    const name = kind === "cancel" ? (l.orig || s).name : s.name;
    return `<div class="tt-c has ${kind || ""}" ${act} style="--c:${s.color};background:${this._bg ? mixOn(s.color, 0.18, this._bg) : rgba(s.color, 0.18)}" title="${esc(name)}">
      <b>${esc(name)}</b>${meta ? `<small>${meta}</small>` : ""}${tag}</div>`;
  }

  _ttView() {
    if (!this._tt) return `<div class="empty" style="padding:24px">${T.printLoading}</div>`;
    const plans = this._ttPlans(), plan = this._ttPlan(), w = this._perm.write;
    if (!plans.length) {
      return `<div class="tt-empty">${svg(ICON.school)}<h3>${T.ttEmpty}</h3><p>${T.ttEmptyHint}</p>
        ${w ? `<button class="btn pri" data-a="tt-new">${svg(ICON.plus)}${T.ttCreate}</button>` : ""}</div>`;
    }
    this._ttKid = plan.user;
    const edit = this._ttEdit && w;
    const ws = sow(this._date), wk = edit ? (this._ttEW || "A") : ttWeekType(plan, ws);
    const free = this._persons().filter((u) => !plans.some((p) => p.user === u.id));
    const kids = plans.map((p) => {
      const u = this._user(p.user);
      return `<button class="chip tt-kid ${p === plan ? "on" : ""}" data-a="tt-kid" data-id="${esc(p.user)}" style="--c:${u.color}">
        <span class="dot" style="background:${u.color};color:${textOn(u.color)}">${this._avatar(u, 13)}</span>${esc(this._uname(u))}</button>`;
    }).join("");
    const tools = edit
      ? `${plan.ab ? `<div class="seg tt-ew">${["A", "B"].map((k) => `<button data-a="tt-ew" data-v="${k}" class="${wk === k ? "on" : ""}">${T.ttWeekN(k)}</button>`).join("")}</div>` : ""}
         <button class="btn tt-tb" data-a="tt-settings">${svg(ICON.clock)}<span>${T.ttSettings}</span></button>
         <button class="btn tt-tb" data-a="tt-subjects">${svg(ICON.note)}<span>${T.ttSubjects}</span></button>
         <button class="btn pri tt-tb" data-a="tt-done">${svg(ICON.check)}<span>${T.ttDone}</span></button>`
      : `${w ? `<button class="btn tt-tb" data-a="tt-edit">${svg(ICON.edit)}<span>${T.ttEdit}</span></button>` : ""}
         <button class="icon-btn" data-a="tt-print" title="${T.printBtn}" aria-label="${T.printBtn}">${svg(ICON.print)}</button>`;
    const bar = `<div class="ttbar"><div class="tt-kids">${kids}${w && free.length && !edit ? `<button class="chip tt-add" data-a="tt-new" title="${T.ttCreate}">${svg(ICON.plus)}</button>` : ""}</div>
      <div class="tt-meta">${plan.label ? `<span>${esc(plan.label)}</span>` : ""}${plan.ab ? `<span class="abtag">${T.ttWeekN(wk)}</span>` : ""}${edit ? `<span class="edtag">${T.ttEditHint}</span>` : ""}</div>
      <div class="tt-tools">${tools}</div></div>`;
    return `<div class="tt">${bar}${this._narrow ? this._ttList(plan, ws, edit, wk) : this._ttGrid(plan, ws, edit, wk)}</div>`;
  }

  _ttGrid(plan, ws, edit, wk) {
    const today = sod(new Date()), rows = this._ttRows(plan);
    let h = `<div class="tt-grid" style="grid-template-columns:78px repeat(${plan.days}, minmax(0,1fr))"><div class="tt-h"></div>`;
    const dayLs = [];
    for (let d = 0; d < plan.days; d++) {
      const day = addDays(ws, d), isToday = !edit && sameDay(day, today);
      h += `<div class="tt-h ${isToday ? "today" : ""}"><span>${T.wdLong[d]}</span>${edit ? "" : `<small>${T.sheetDay(day)}</small>`}</div>`;
      dayLs.push(edit ? this._ttLessons(plan, day, wk) : this._ttLessons(plan, day));
    }
    let r = 2;
    rows.forEach((row) => {
      if (row.pause) { h += `<div class="tt-pause" style="grid-row:${r}">${T.ttBreak(row.pause)}</div>`; r++; return; }
      h += `<div class="tt-t" style="grid-row:${r}"><b>${row.p + 1}.</b><span>${row.start}–${row.end}</span></div>`;
      for (let d = 0; d < plan.days; d++) {
        const l = dayLs[d].find((x) => x.p === row.p);
        h += `<div class="tt-cw" style="grid-row:${r};grid-column:${d + 2}">${this._ttCellHtml(plan, l, d, row.p, edit)}</div>`;
      }
      r++;
    });
    if (!edit) {
      for (let d = 0; d < plan.days; d++) {
        const lbl = this._ttFree(addDays(ws, d));
        if (lbl) h += `<div class="tt-free" style="grid-column:${d + 2};grid-row:2 / ${r}"><span>${svg(ICON.school)}${esc(lbl)}</span><small>${T.ttFree}</small></div>`;
      }
    }
    return h + `</div>`;
  }

  _ttList(plan, ws, edit, wk) {
    const today = sod(new Date());
    let sel = this._ttDay;
    if (sel === undefined || sel >= plan.days) { const t = (today.getDay() + 6) % 7; sel = sow(today).getTime() === ws.getTime() && t < plan.days ? t : 0; }
    const tabs = Array.from({ length: plan.days }, (_, d) => {
      const day = addDays(ws, d);
      return `<button class="${d === sel ? "on" : ""} ${!edit && sameDay(day, today) ? "today" : ""} ${!edit && this._ttFree(day) ? "free" : ""}" data-a="tt-dsel" data-i="${d}"><span>${T.wd[d]}</span>${edit ? "" : `<small>${day.getDate()}.</small>`}</button>`;
    }).join("");
    const day = addDays(ws, sel), lbl = edit ? null : this._ttFree(day);
    let list;
    if (lbl) list = `<div class="tt-freebox">${svg(ICON.school)}<b>${esc(lbl)}</b><span>${T.ttFree}</span></div>`;
    else {
      const ls = edit ? this._ttLessons(plan, day, wk) : this._ttLessons(plan, day);
      list = this._ttRows(plan).map((row) => row.pause ? `<div class="tt-lp">${T.ttBreak(row.pause)}</div>`
        : `<div class="tt-lr"><div class="tt-t"><b>${row.p + 1}.</b><span>${row.start}<br>${row.end}</span></div>${this._ttCellHtml(plan, ls.find((x) => x.p === row.p), sel, row.p, edit)}</div>`).join("");
    }
    return `<div class="tt-tabs">${tabs}</div><div class="tt-list">${list}</div>`;
  }

  _ttSpans(day) {
    if (!this._ttOn() || !this._ttCfg.blocks || !this._tt || this._ttFree(day)) return [];
    return this._ttPlans().filter((p) => !this._hidden.has(p.user)).map((p) => {
      const ls = this._ttLessons(p, day).filter((l) => l.kind !== "cancel");
      return ls.length ? { u: this._user(p.user), a: ttMin(ls[0].start), b: ttMin(ls[ls.length - 1].end) } : null;
    }).filter(Boolean);
  }

  _ttBlocks(day, spans = this._ttSpans(day)) {
    const H = this._hourPx(), off = (this._tgA || 0) * H;
    return spans.map((s, i) => `<div class="ttstripe" title="${esc(this._uname(s.u))} · ${T.ttSchoolLbl} ${ttHm(s.a)}–${ttHm(s.b)}" style="top:${(s.a / 60) * H - off}px;height:${((s.b - s.a) / 60) * H}px;left:${2 + i * 6}px;background:${s.u.color}"></div>`).join("");
  }

  _ttEnter() {
    this._prevView = this._view === "school" ? this._prevView : this._view;
    this._view = "school"; this._menu = false; this._jump = null; this._search = null; this._ttEdit = false;
    this._date = this._ttStartDate(); this._ttDay = undefined;
    this._ttLoad();
    return this._load();
  }

  async _ttSavePlan(plan) {
    try {
      const r = await this._hass.callWS({ type: "familienkalender/tt_plan_save", plan });
      const ps = this._tt.plans, i = ps.findIndex((p) => p.id === r.plan.id);
      if (i >= 0) ps[i] = r.plan; else ps.push(r.plan);
      return r.plan;
    } catch (err) { this._toast(this._err(err, T.ttSaveFail)); return null; }
  }

  _ttDlgSync() {
    const d = this._dlg, r = this._portalRoot;
    if (!d || !r || !String(d.mode).startsWith("tt-")) return;
    const v = (id) => r.getElementById(id);
    if (d.mode === "tt-new" && v("tt-label")) d.label = v("tt-label").value;
    if (d.mode === "tt-cell") { if (v("tt-room")) d.r = v("tt-room").value; if (v("tt-teacher")) d.t = v("tt-teacher").value; }
    if (d.mode === "tt-day") { if (v("tt-room")) d.r = v("tt-room").value; if (v("tt-text")) d.text = v("tt-text").value; }
    if (d.mode === "tt-subjects") d.list.forEach((s, i) => {
      if (v(`ts-n${i}`)) s.name = v(`ts-n${i}`).value;
      if (v(`ts-k${i}`)) s.short = v(`ts-k${i}`).value;
      if (v(`ts-c${i}`)) s.color = v(`ts-c${i}`).value;
      if (v(`ts-h${i}`)) s.note = v(`ts-h${i}`).value;
    });
    if (d.mode === "tt-settings") {
      if (v("tt-label")) d.plan.label = v("tt-label").value;
      d.plan.periods.forEach((p, i) => { if (v(`tp-s${i}`)) p.start = v(`tp-s${i}`).value; if (v(`tp-e${i}`)) p.end = v(`tp-e${i}`).value; });
      const bring = { ...(d.plan.bring || {}) };
      for (let i = 0; i < 6; i++) { const el = v(`tb-${i}`); if (el) { const t = el.value.trim(); if (t) bring[i] = t; else delete bring[i]; } }
      d.plan.bring = bring;
    }
  }

  _ttPills(list, sel, act, single) {
    return `<div class="pills">${list.map((u) => { const on = single ? sel === u.id : sel.includes(u.id); return `<button class="pill upill ${on ? "on" : ""}" data-a="${act}" data-id="${esc(u.id)}" style="${on ? `background:${u.color};color:${textOn(u.color)}` : ""}"><i style="background:${on ? textOn(u.color) : u.color}"></i>${esc(this._uname(u))}</button>`; }).join("")}</div>`;
  }

  _ttSubjPills(sel, act, noneLabel) {
    const subj = (this._tt && this._tt.subjects) || [];
    return `<div class="pills tt-sp">${noneLabel ? `<button class="pill ${!sel ? "on" : ""}" data-a="${act}" data-id="">${noneLabel}</button>` : ""}
      ${subj.map((s) => { const on = sel === s.id; return `<button class="pill ${on ? "on" : ""}" data-a="${act}" data-id="${esc(s.id)}" style="${on ? `background:${s.color};color:${textOn(s.color)}` : ""}"><i style="background:${on ? textOn(s.color) : s.color}"></i>${esc(s.name)}</button>`; }).join("")}</div>`;
  }

  _ttDlg(d) {
    let title = "", body = "", foot = "";
    const cancel = `<button class="btn" data-a="close">${T.cancel}</button>`;
    const plan = (this._tt && this._tt.plans || []).find((p) => p.id === d.plan) || null;
    if (d.mode === "tt-new") {
      title = T.ttNewTitle;
      const free = this._persons().filter((u) => !this._ttPlans().some((p) => p.user === u.id));
      const others = this._ttPlans();
      body = `<div class="fld"><span class="lbl2">${T.ttFor}</span>${this._ttPills(free, d.user, "tt-n-user", true)}</div>
        <div class="fld"><label>${T.ttLabel}</label><input class="inp" id="tt-label" value="${esc(d.label)}" placeholder="${T.ttLabelPh}"></div>
        <div class="fld"><span class="lbl2">${T.ttGrid}</span><div class="pills">
          <button class="pill ${d.src === "std" ? "on" : ""}" data-a="tt-n-src" data-id="std">${T.ttGridStd}</button>
          ${others.map((p) => `<button class="pill ${d.src === p.id ? "on" : ""}" data-a="tt-n-src" data-id="${esc(p.id)}">${T.ttGridCopy(esc(this._uname(this._user(p.user))))}</button>`).join("")}
        </div><div class="hint" style="margin-top:6px">${T.ttGridHint}</div></div>
        <div class="sw"><span>${T.ttAB}</span><button class="toggle ${d.ab ? "on" : ""}" data-a="tt-n-ab"></button></div>
        <div class="sw"><span>${T.ttSat}</span><button class="toggle ${d.sat ? "on" : ""}" data-a="tt-n-sat"></button></div>`;
      foot = `${d.err ? `<span class="err">${esc(d.err)}</span>` : '<span class="sp"></span>'}${cancel}<button class="btn pri" data-a="tt-n-save" ${d.user && !d.busy ? "" : "disabled"}>${T.ttCreate}</button>`;
    } else if (d.mode === "tt-cell") {
      title = T.ttCellTitle(T.wdLong[d.day], d.p + 1, plan && plan.ab ? T.ttWeekN(d.week) : "");
      const per = plan.periods[d.p];
      body = `<p class="hint">${per.start} – ${per.end}${T.uhr}</p>
        <div class="fld"><span class="lbl2">${T.ttSubjName}</span>${this._ttSubjPills(d.s, "tt-c-s", T.ttNone)}
          <button class="btn tt-link" data-a="tt-subjects">${svg(ICON.edit)}${T.ttEditSubjects}</button></div>
        <div class="row2"><div class="fld"><label>${T.ttRoom}</label><input class="inp" id="tt-room" value="${esc(d.r)}" placeholder="${T.optional}"></div>
        <div class="fld"><label>${T.ttTeacher}</label><input class="inp" id="tt-teacher" value="${esc(d.t)}" placeholder="${T.optional}"></div></div>
        ${plan.ab ? `<div class="sw"><span>${T.ttBoth}</span><button class="toggle ${d.both ? "on" : ""}" data-a="tt-c-both"></button></div>` : ""}`;
      foot = `<span class="sp"></span>${cancel}<button class="btn pri" data-a="tt-c-save">${T.save}</button>`;
    } else if (d.mode === "tt-day") {
      const day = parseYmd(d.date), per = plan.periods[d.p];
      title = `${longDate(day)}`;
      const l = this._ttLessons(plan, day).find((x) => x.p === d.p);
      const base = this._ttLessons(plan, day, ttWeekType(plan, day)).find((x) => x.p === d.p);
      body = `<p class="hint">${T.ttPeriod(d.p + 1)} · ${per.start} – ${per.end}${T.uhr}${base && base.subject ? ` · <b>${esc(base.subject.name)}</b>` : ""}${base && base.room ? ` · ${esc(base.room)}` : ""}</p>
        <div class="scope tt-kinds">
          <button class="btn ${!d.kind ? "on" : ""}" data-a="tt-d-kind" data-v="">${svg(ICON.check)}${T.ttAsPlanned}</button>
          ${base && base.subject ? `<button class="btn ${d.kind === "cancel" ? "on" : ""}" data-a="tt-d-kind" data-v="cancel">${svg(ICON.close)}${T.ttSetCancel}</button>` : ""}
          <button class="btn ${d.kind === "sub" ? "on" : ""}" data-a="tt-d-kind" data-v="sub">${svg(ICON.repeat)}${T.ttSetSub}</button>
        </div>
        ${d.kind === "sub" ? `<div class="fld"><span class="lbl2">${T.ttSubjName}</span>${this._ttSubjPills(d.s, "tt-d-s")}</div>
          <div class="fld"><label>${T.ttRoom}</label><input class="inp" id="tt-room" value="${esc(d.r)}" placeholder="${T.optional}"></div>` : ""}
        ${d.kind ? `<div class="fld"><label>${T.notes}</label><input class="inp" id="tt-text" value="${esc(d.text)}" placeholder="${T.optional}"></div>` : ""}
        <p class="hint">${T.ttChangeHint}</p>${l && l.change && !d.kind ? "" : ""}`;
      foot = `<span class="sp"></span>${cancel}<button class="btn pri" data-a="tt-d-save" ${d.kind === "sub" && !d.s ? "disabled" : ""}>${T.save}</button>`;
    } else if (d.mode === "tt-subjects") {
      title = T.ttSubjects;
      body = `<p class="hint">${T.ttSubjHint}</p><div class="tt-subjs">
        ${d.list.map((s, i) => `<div class="tt-srow">
          <input type="color" id="ts-c${i}" value="${esc(s.color)}" title="${T.ttColor}">
          <input class="inp" id="ts-n${i}" value="${esc(s.name)}" placeholder="${T.ttSubjName}">
          <input class="inp sk" id="ts-k${i}" value="${esc(s.short)}" placeholder="${T.ttSubjShort}" maxlength="6">
          <input class="inp sh" id="ts-h${i}" value="${esc(s.note)}" placeholder="${T.ttSubjNotePh}">
          <button class="icon-btn" data-a="ts-del" data-i="${i}" title="${T.del}">${svg(ICON.trash)}</button></div>`).join("")}
        </div><button class="btn tt-link" data-a="ts-add">${svg(ICON.plus)}${T.ttAddSubj}</button>`;
      foot = `${d.err ? `<span class="err">${esc(d.err)}</span>` : '<span class="sp"></span>'}${cancel}<button class="btn pri" data-a="ts-save" ${d.busy ? "disabled" : ""}>${T.save}</button>`;
    } else if (d.mode === "tt-settings") {
      const p = d.plan, u = this._user(p.user);
      title = `${T.ttSettings} · ${esc(this._uname(u))}`;
      const pushers = this._users.filter((x) => x.active && (x.push || x.chat));
      const others = this._ttPlans().filter((x) => x.id !== p.id);
      body = `<div class="fld"><label>${T.ttLabel}</label><input class="inp" id="tt-label" value="${esc(p.label)}" placeholder="${T.ttLabelPh}"></div>
        <div class="fld"><span class="lbl2">${T.ttGrid}</span><div class="tt-pers">
          ${p.periods.map((x, i) => `<div class="tt-prow"><b>${i + 1}.</b><input class="inp tm" type="time" id="tp-s${i}" value="${x.start}"><span>–</span><input class="inp tm" type="time" id="tp-e${i}" value="${x.end}">
            <button class="icon-btn" data-a="tp-del" data-i="${i}" title="${T.del}" ${p.periods.length < 2 ? "disabled" : ""}>${svg(ICON.close)}</button></div>`).join("")}
          </div><div class="pills" style="margin-top:6px"><button class="pill" data-a="tp-add">${svg(ICON.plus)}${T.ttAddPeriod}</button>
          ${others.map((o) => `<button class="pill" data-a="tp-copy" data-id="${esc(o.id)}">${T.ttGridCopy(esc(this._uname(this._user(o.user))))}</button>`).join("")}</div></div>
        <div class="sw"><span>${T.ttSat}</span><button class="toggle ${p.days === 6 ? "on" : ""}" data-a="tt-s-sat"></button></div>
        <div class="sw"><span>${T.ttAB}</span><button class="toggle ${p.ab ? "on" : ""}" data-a="tt-s-ab"></button></div>
        ${p.ab ? `<div class="fld"><span class="lbl2">${T.ttThisWeek}</span><div class="seg">${["A", "B"].map((k) => `<button data-a="tt-s-now" data-v="${k}" class="${d.now === k ? "on" : ""}">${T.ttWeekN(k)}</button>`).join("")}</div></div>` : ""}
        <div class="fld"><span class="lbl2">${T.ttBring}</span><div class="tt-bring">${Array.from({ length: p.days }, (_, i) => `<div class="tt-brow"><b>${T.wd[i]}</b><input class="inp" id="tb-${i}" maxlength="120" value="${esc((p.bring || {})[i] || "")}" placeholder="${T.ttBringPh}"></div>`).join("")}</div>
          <div class="hint" style="margin-top:6px">${T.ttBringHint}</div></div>
        <div class="fld"><span class="lbl2">${T.ttRemind}</span>${pushers.length ? this._ttPills(pushers, p.notify || [], "tt-s-notify") : `<p class="hint">${T.pdfNoPush}</p>`}
          <div class="hint" style="margin-top:6px">${T.ttRemindHint}</div></div>
        ${this._perm.delete ? `<button class="btn del" data-a="tt-s-del">${svg(ICON.trash)}${d.confirmDel ? T.ttDeleteQ : T.ttDelete}</button>` : ""}`;
      foot = `${d.err ? `<span class="err">${esc(d.err)}</span>` : '<span class="sp"></span>'}${cancel}<button class="btn pri" data-a="tt-s-save" ${d.busy ? "disabled" : ""}>${T.save}</button>`;
    }
    return { title, body, foot };
  }

  async _ttClick(a, el) {
    const d = this._dlg;
    const plan = d && d.plan && typeof d.plan === "string" ? (this._tt.plans || []).find((p) => p.id === d.plan) : null;
    this._ttDlgSync();
    switch (a) {
      case "school": if (this._view === "school") { this._view = this._prevView || "month"; this._date = sod(new Date()); return this._load(); } return this._ttEnter();
      case "tt-kid": this._ttKid = el.dataset.id; this._ttEdit = false; try { localStorage.setItem("familienkalender-tt", el.dataset.id); } catch (e) {  } return this._render();
      case "tt-dsel": this._ttDay = +el.dataset.i; return this._render();
      case "tt-edit": this._ttEdit = true; this._ttEW = ttWeekType(this._ttPlan(), sow(this._date)); return this._render();
      case "tt-done": this._ttEdit = false; return this._render();
      case "tt-ew": this._ttEW = el.dataset.v; return this._render();
      case "tt-print": this._printOpen(); return;
      case "tt-new": {
        const free = this._persons().filter((u) => !this._ttPlans().some((p) => p.user === u.id));
        this._dlg = { mode: "tt-new", user: free[0] ? free[0].id : null, label: "", src: "std", ab: false, sat: false }; return this._render();
      }
      case "tt-n-user": d.user = el.dataset.id; return this._render();
      case "tt-n-src": d.src = el.dataset.id; { const o = this._tt.plans.find((p) => p.id === d.src); if (o) { d.ab = o.ab; d.sat = o.days === 6; } } return this._render();
      case "tt-n-ab": d.ab = !d.ab; return this._render();
      case "tt-n-sat": d.sat = !d.sat; return this._render();
      case "tt-n-save": {
        if (!d.user) return;
        d.busy = true; this._render();
        if (!this._tt.subjects.length) {
          try { this._tt.subjects = (await this._hass.callWS({ type: "familienkalender/tt_subjects_save", subjects: T.ttDefaultSubjects.map(([name, short, color, note]) => ({ name, short, color, note: note || "" })) })).subjects; } catch (err) {  }
        }
        const src = this._tt.plans.find((p) => p.id === d.src);
        const monday = sow(new Date());
        const res = await this._ttSavePlan({ user: d.user, label: d.label, days: d.sat ? 6 : 5, ab: d.ab,
          ab_ref: src && src.ab ? src.ab_ref : ymd(monday), periods: (src ? src.periods : TT_DEFAULT_PERIODS).map((p) => ({ ...p })), lessons: {}, notify: [] });
        d.busy = false;
        if (!res) return this._render();
        this._ttKid = res.user; this._ttEdit = true; this._ttEW = "A"; this._dlg = null; this._toast(T.ttCreated);
        return;
      }
      case "tt-cell": {
        const p = this._ttPlan(), wk = this._ttEW || "A", day = +el.dataset.d, i = +el.dataset.p, key = `${day}-${i}`;
        const cell = (p.lessons[wk] || {})[key] || null, other = p.ab ? (p.lessons[wk === "A" ? "B" : "A"] || {})[key] || null : null;
        const same = !other || (cell && other.s === cell.s && (other.r || "") === (cell.r || ""));
        this._dlg = { mode: "tt-cell", plan: p.id, day, p: i, week: wk, s: cell ? cell.s : "", r: cell ? cell.r || "" : "", t: cell ? cell.t || "" : "", both: same };
        return this._render();
      }
      case "tt-c-s": d.s = el.dataset.id; return this._render();
      case "tt-c-both": d.both = !d.both; return this._render();
      case "tt-c-save": {
        const p = JSON.parse(JSON.stringify(plan)), key = `${d.day}-${d.p}`;
        const weeks = p.ab && d.both ? ["A", "B"] : [d.week];
        weeks.forEach((wk) => { p.lessons[wk] = p.lessons[wk] || {}; if (d.s) p.lessons[wk][key] = { s: d.s, r: d.r.trim(), t: d.t.trim() }; else delete p.lessons[wk][key]; });
        this._dlg = null; this._render();
        await this._ttSavePlan(p); return this._render();
      }
      case "tt-day": {
        const p = this._ttPlan(), day = addDays(sow(this._date), +el.dataset.d), i = +el.dataset.p;
        if (this._ttFree(day)) return;
        const c = (this._tt.changes || []).find((x) => x.plan === p.id && x.date === ymd(day) && x.p === i);
        this._dlg = { mode: "tt-day", plan: p.id, date: ymd(day), p: i, kind: c ? c.kind : "", s: c && c.s ? c.s : "", r: c && c.r ? c.r : "", text: c ? c.text || "" : "" };
        return this._render();
      }
      case "tt-d-kind": d.kind = el.dataset.v; return this._render();
      case "tt-d-s": d.s = el.dataset.id; return this._render();
      case "tt-d-save": {
        const change = d.kind ? { kind: d.kind, s: d.s, r: (d.r || "").trim(), text: (d.text || "").trim() } : null;
        this._dlg = null; this._render();
        try { await this._hass.callWS({ type: "familienkalender/tt_change", plan: d.plan, date: d.date, p: d.p, change }); await this._ttLoad(); }
        catch (err) { this._toast(this._err(err, T.ttSaveFail)); }
        return;
      }
      case "tt-subjects": this._dlg = { mode: "tt-subjects", list: JSON.parse(JSON.stringify(this._tt.subjects || [])) }; return this._render();
      case "ts-add": d.list.push({ name: "", short: "", color: TT_COLORS[d.list.length % TT_COLORS.length], note: "" }); this._focusTs = d.list.length - 1; return this._render();
      case "ts-del": d.list.splice(+el.dataset.i, 1); return this._render();
      case "ts-save": {
        const list = d.list.filter((s) => s.name.trim());
        d.busy = true; d.err = null; this._render();
        try {
          const r = await this._hass.callWS({ type: "familienkalender/tt_subjects_save", subjects: list });
          this._tt.subjects = r.subjects; this._dlg = null; await this._ttLoad();
        } catch (err) { d.busy = false; d.err = this._err(err, T.ttSaveFail); this._render(); }
        return;
      }
      case "tt-settings": {
        const p = this._ttPlan();
        this._dlg = { mode: "tt-settings", plan: JSON.parse(JSON.stringify(p)), now: ttWeekType(p, sow(new Date())) };
        return this._render();
      }
      case "tp-add": {
        const ps = d.plan.periods, last = ps[ps.length - 1];
        const s = last ? ttMin(last.end) + 5 : 480;
        if (ps.length < 14 && s + 45 < 24 * 60) ps.push({ start: ttHm(s), end: ttHm(s + 45) });
        return this._render();
      }
      case "tp-del": if (d.plan.periods.length > 1) d.plan.periods.splice(+el.dataset.i, 1); return this._render();
      case "tp-copy": { const o = this._tt.plans.find((p) => p.id === el.dataset.id); if (o) d.plan.periods = o.periods.map((p) => ({ ...p })); return this._render(); }
      case "tt-s-sat": d.plan.days = d.plan.days === 6 ? 5 : 6; return this._render();
      case "tt-s-ab": d.plan.ab = !d.plan.ab; if (d.plan.ab) d.now = d.now || "A"; return this._render();
      case "tt-s-now": d.now = el.dataset.v; return this._render();
      case "tt-s-notify": { const id = el.dataset.id, n = d.plan.notify || []; d.plan.notify = n.includes(id) ? n.filter((x) => x !== id) : [...n, id]; return this._render(); }
      case "tt-s-del": {
        if (!d.confirmDel) { d.confirmDel = true; return this._render(); }
        try { await this._hass.callWS({ type: "familienkalender/tt_plan_delete", id: d.plan.id }); this._dlg = null; this._ttEdit = false; this._toast(T.ttDeleted); await this._ttLoad(); }
        catch (err) { d.err = this._err(err, T.deleteFail); this._render(); }
        return;
      }
      case "tt-s-save": {
        const p = d.plan;
        const bad = p.periods.some((x, i) => !x.start || !x.end || x.end <= x.start || (i && x.start < p.periods[i - 1].end));
        if (bad) { d.err = T.srv.tt_time; return this._render(); }
        if (p.ab) { const m = sow(new Date()); p.ab_ref = ymd(d.now === "B" ? addDays(m, -7) : m); }
        d.busy = true; d.err = null; this._render();
        const r = await this._ttSavePlan(p);
        d.busy = false;
        if (r) { this._dlg = null; if (r.ab) this._ttEW = this._ttEW || "A"; }
        return this._render();
      }
      default:
    }
  }

  _printOpen() {
    const base = this._view === "list" ? sod(new Date()) : (this._view === "month" ? this._date : this._sel);
    const plans = this._ttOn() ? this._ttPlans() : [];
    const kind = this._view === "school" && plans.length ? "school" : (this._view === "week" || this._view === "day" ? "week" : "month");
    const b = this._view === "school" ? sod(new Date()) : base;
    this._dlg = {
      mode: "print", kind, anchor: kind === "week" ? sow(b) : new Date(b.getFullYear(), b.getMonth(), 1),
      users: this._users.filter((u) => !this._hidden.has(u.id)).map((u) => u.id), bw: false, cache: {}, sent: {}, a5: this._ttA5Pref(),
      tt: this._view === "school" && this._ttPlan() ? [this._ttPlan().user] : plans.map((p) => p.user),
    };
    if (!this._dlg.users.length) this._dlg.users = this._users.map((u) => u.id);
    return this._printLoad();
  }

  _ttA5Pref() { try { return localStorage.getItem("familienkalender-tt-a5") === "1"; } catch (_) { return false; } }

  _printRange(d) {
    if (d.kind === "month") { const s = sow(new Date(d.anchor.getFullYear(), d.anchor.getMonth(), 1)); return [s, addDays(s, 42)]; }
    const s = sow(d.anchor); return [s, addDays(s, 7)];
  }

  async _printLoad() {
    const d = this._dlg;
    if (d.kind === "school") { d.key = "school"; d.cache.school = {}; return this._printPreview(); }
    if (d.kind === "month") d.anchor = new Date(d.anchor.getFullYear(), d.anchor.getMonth(), 1);
    const [s, e] = this._printRange(d), key = ymd(s) + ymd(e);
    d.key = key; d.preview = null;
    if (!d.cache[key]) {
      this._render();
      try {
        const res = await this._hass.callWS({ type: "familienkalender/events", start: ymd(s), end: ymd(e) });
        d.cache[key] = {
          events: res.events.map((ev) => this._norm(ev)),
          holidays: new Map((res.holidays || []).map((h) => [h.date, h.name])),
          ferien: (res.school_holidays || []).map((f) => ({ ...f, _s: parseYmd(f.start), _e: addDays(parseYmd(f.end), 1) })),
        };
      } catch (err) { this._toast(this._err(err, T.loadFail)); return; }
      if (this._dlg !== d || d.key !== key) return;
    }
    return this._printPreview();
  }

  _printLabel(d) {
    if (d.kind === "school") {
      const names = d.tt.map((id) => this._uname(this._user(id))).join(", ");
      return { title: T.ttSheetTitle(names), sub: "", slug: d.a5 ? `${T.ttSlug}-A5` : T.ttSlug };
    }
    if (d.kind === "month") return { title: T.monthTitle(T.months[d.anchor.getMonth()], d.anchor.getFullYear()), sub: "",
      slug: `${d.anchor.getFullYear()}-${pad(d.anchor.getMonth() + 1)}` };
    const s = sow(d.anchor), e = addDays(s, 6), th = addDays(s, 3);
    return { title: T.sheetWeek(s, e), sub: T.kw(isoWeek(s)), slug: `${th.getFullYear()}-KW${pad(isoWeek(s))}` };
  }

  _printModel(d, scale) {
    const data = d.cache[d.key], lb = this._printLabel(d);
    return {
      kind: d.kind, anchor: d.anchor, scale, bw: d.bw, weekNumbers: this._cfg.week_numbers !== false,
      title: lb.title, subtitle: lb.sub,
      users: this._users.filter((u) => d.users.includes(u.id)),
      events: data.events,
      holidays: this._showHol ? data.holidays : new Map(),
      ferien: this._showFer ? data.ferien : [],
    };
  }

  _printSheets(d, scale) {
    if (d.kind === "school") {
      const plans = this._ttPlans();
      const sheets = d.tt.map((id) => plans.find((p) => p.user === id)).filter(Boolean)
        .map((plan) => fkTtSheet({ plan, user: this._user(plan.user), subjects: this._tt.subjects, bw: d.bw, scale }));
      return d.a5 ? fkHalfA4(sheets) : sheets;
    }
    return [fkSheet(this._printModel(d, scale))];
  }

  _printReady(d) { return !!(d.cache[d.key] && (d.kind === "school" ? d.tt.length : d.users.length)); }

  _printPreview() {
    const d = this._dlg;
    if (!d || !d.cache[d.key]) return this._render();
    try { const cv = this._printReady(d) ? this._printSheets(d, 2.2) : []; d.preview = cv.length ? cv[0].toDataURL("image/png") : null; d.more = Math.max(0, cv.length - 1); }
    catch (e) { d.preview = null; }
    return this._render();
  }

  _printDlg(d) {
    let body, foot;
    if (d.res) {
      const pushers = this._users.filter((u) => u.push && u.active);
      const href = new URL(d.res.url, location.href).href;
      body = `<div class="pdone">${svg(ICON.check)}<div><b>${T.pdfDone}</b><span>${esc(d.res.label)}</span></div></div>
        <div class="pacts">
          <a class="btn pri" href="${esc(href)}" target="_blank" rel="noopener">${svg(ICON.open)}${T.pdfOpen}</a>
          ${pushers.map((u) => `<button class="btn ${d.sent[u.id] ? "ok" : ""}" data-a="p-send" data-id="${esc(u.id)}" ${d.sending ? "disabled" : ""}>
            ${svg(d.sent[u.id] ? ICON.check : ICON.send)}${esc(d.sent[u.id] ? T.pdfSent(this._uname(u)) : T.pdfSendTo(this._uname(u)))}</button>`).join("")}
        </div>
        ${pushers.length ? "" : `<p class="hint">${T.pdfNoPush}</p>`}
        <p class="hint">${T.pdfStored}</p>`;
      foot = `<button class="btn" data-a="p-again">${T.pdfAgain}</button><span class="sp"></span><button class="btn" data-a="close">${T.close}</button>`;
      return { body, foot };
    }
    const lb = this._printLabel(d);
    const busy = !!d.busy, ready = this._printReady(d), school = d.kind === "school";
    const plans = this._ttOn() ? this._ttPlans() : [];
    body = `<div class="prow">
        <div class="seg">${[["month", T.month], ["week", T.week], ...(plans.length ? [["school", T.tt]] : [])].map(([k, l]) => `<button data-a="p-kind" data-v="${k}" class="${d.kind === k ? "on" : ""}">${l}</button>`).join("")}</div>
        ${school ? "" : `<div class="pnav"><button class="icon-btn" data-a="p-prev" title="${T.prev}">${svg(ICON.prev)}</button>
          <span>${esc(lb.title)}${lb.sub ? `<small>${esc(lb.sub)}</small>` : ""}</span>
          <button class="icon-btn" data-a="p-next" title="${T.next}">${svg(ICON.next)}</button></div>`}
      </div>
      <div class="ppv">${d.preview ? `<img src="${d.preview}" alt=""${school && d.a5 ? ` class="ppv-a5"` : ""}>${d.more ? `<span class="ppv-more">${T.ttMoreSheets(d.more)}</span>` : ""}` : `<div class="ppv-empty">${(school ? d.tt.length : d.users.length) ? T.printLoading : T.errPerson}</div>`}</div>
      <div class="fld"><span class="lbl2">${school ? T.ttPrintWho : T.printPeople}</span>
        ${school ? this._ttPills(plans.map((p) => this._user(p.user)), d.tt, "p-tt") : `<div class="pills">
        ${this._users.map((u) => { const on = d.users.includes(u.id); return `<button class="pill upill ${on ? "on" : ""}" data-a="p-user" data-id="${esc(u.id)}" style="${on ? `background:${u.color};color:${textOn(u.color)}` : ""}"><i style="background:${on ? textOn(u.color) : u.color}"></i>${esc(this._uname(u))}</button>`; }).join("")}
      </div>`}</div>
      ${school ? `<div class="fld"><span class="lbl2">${T.printFormat}</span><div class="seg pseg">
        ${T.printFormats.map((l, i) => `<button data-a="p-a5" data-v="${i}" class="${(d.a5 ? 1 : 0) === i ? "on" : ""}">${l}</button>`).join("")}
      </div></div>` : ""}
      <div class="fld"><span class="lbl2">${T.printColor}</span><div class="seg pseg">
        ${T.printColors.map((l, i) => `<button data-a="p-bw" data-v="${i}" class="${(d.bw ? 1 : 0) === i ? "on" : ""}">${l}</button>`).join("")}
      </div></div>`;
    foot = `<button class="btn" data-a="close">${T.cancel}</button><span class="sp"></span>
      ${fkCanPrint() ? `<button class="btn" data-a="p-print" ${ready && !busy ? "" : "disabled"}>${svg(ICON.print)}${T.printBtn}</button>` : ""}
      <button class="btn pri" data-a="p-pdf" ${ready && !busy ? "" : "disabled"}>${svg(ICON.pdf)}${busy ? T.pdfBusy : T.pdfBtn}</button>`;
    return { body, foot };
  }

  async _printDo(what) {
    const d = this._dlg;
    if (!d || !this._printReady(d) || d.busy) return;
    if (what === "print") { try { await fkPrint(this._printSheets(d, FK_DPI300)); } catch (e) { this._toast(T.pdfFail); } return; }
    d.busy = true; this._render();
    const lb = this._printLabel(d);
    const label = lb.sub ? `${lb.sub} · ${lb.title}` : lb.title;
    try {
      let blob = null;
      for (const dpi of [300, 220, 160, 120]) {
        blob = await fkPdf(this._printSheets(d, dpi / 25.4), `Familienkalender – ${label}`);
        if (blob.size <= 2.6 * 1024 * 1024) break;
      }
      const data = fkB64(new Uint8Array(await blob.arrayBuffer()));
      const res = await this._hass.callWS({ type: "familienkalender/pdf_save", slug: lb.slug, data });
      if (this._dlg !== d) return;
      d.res = { ...res, label }; d.sent = {};
    } catch (err) { this._toast(this._err(err, T.pdfFail)); }
    d.busy = false; this._render();
  }

  async _printSend(id) {
    const d = this._dlg;
    if (!d || !d.res || d.sending) return;
    d.sending = true; this._render();
    try {
      await this._hass.callWS({ type: "familienkalender/pdf_send", file: d.res.file, user: id, label: d.res.label });
      d.sent[id] = true;
    } catch (err) { this._toast(this._err(err, T.sendFail)); }
    d.sending = false; this._render();
  }

  _qaPreview(text) {
    if (!text || !text.trim()) return `<span class="qa-ex">${T.qaEx}</span>`;
    const r = fkQuick(text, LANG, this._users, (u) => this._uname(u));
    const d = this._dlg || {};
    const ids = [...new Set([...(r.users || []), ...(d.users || [])])];
    const chip = (ic, txt, cls = "") => `<span class="qc ${cls}">${ic ? svg(ic) : ""}${txt}</span>`;
    const out = [r.title ? `<b class="qt">${esc(r.title)}</b>` : chip(null, T.qaNoTitle, "warn")];
    const us = this._users.filter((u) => ids.includes(u.id));
    out.push(us.length ? us.map((u) => `<span class="qc"><i style="background:${u.color}"></i>${esc(this._uname(u))}</span>`).join("") : chip(ICON.people, T.qaNoWho, "warn"));
    const base = d.draft || this._newDraft();
    const sd = r.sd || base.sd, day = parseYmd(sd);
    const dtxt = T.shortDate(T.wd[(day.getDay() + 6) % 7], day.getDate(), T.monthsShort[day.getMonth()]);
    if (r.all_day) {
      const last = r.ed && r.ed !== sd ? parseYmd(r.ed) : null;
      out.push(chip(ICON.clock, `${dtxt}${last ? " – " + T.shortDate(T.wd[(last.getDay() + 6) % 7], last.getDate(), T.monthsShort[last.getMonth()]) : ""} · ${T.alldayDetail}`));
    } else {
      const st = r.st || base.st, et = r.et || (r.dur ? hm(new Date(new Date(`${sd}T${st}`).getTime() + r.dur * 60000)) : base.et);
      out.push(chip(ICON.clock, `${dtxt}, ${st}–${et}${T.uhr}`, r.sd ? "" : "soft"));
    }
    if (r.rec) out.push(chip(ICON.repeat, esc(recLabel({ ...r.rec, until: null }))));
    if (r.location) out.push(chip(ICON.place, esc(r.location)));
    return out.join("");
  }

  _qaApply() {
    const d = this._dlg;
    if (!d || d.mode !== "who") return;
    const inp = this._portalRoot && this._portalRoot.getElementById("qa");
    const text = ((inp ? inp.value : d.qa) || "").trim();
    if (!text) return;
    const r = fkQuick(text, LANG, this._users, (u) => this._uname(u));
    const x = d.draft;
    x.title = r.title || x.title;
    x.users = [...new Set([...(r.users || []), ...d.users])];
    if (r.location) x.location = r.location;
    if (r.all_day) {
      x.all_day = true;
      if (r.sd) { x.sd = r.sd; x.ed = r.ed || r.sd; } else x.ed = x.sd;
    } else if (r.sd) {
      Object.assign(x, { all_day: false, sd: r.sd, st: r.st, ed: r.ed, et: r.et });
    } else if (r.dur) {
      const e = new Date(new Date(`${x.sd}T${x.st}`).getTime() + r.dur * 60000);
      x.ed = ymd(e); x.et = hm(e);
    }
    if (r.rec) { x.freq = r.rec.freq; x.until = ""; Object.assign(x, this._recDraft({ ...r.rec, until: null }, x.sd)); }
    if (x.users.includes(FE_ID) && !x.rmode) Object.assign(x, { all_day: true, rmode: "yearly", freq: "yearly", ed: x.sd });
    this._dlg = { mode: "form", draft: x, quick: true }; this._focusNext = true;
    return this._render();
  }

  _newDraft(day, hour) {
    const r = day === undefined ? this._rangeDays() : null;
    if (r) {
      return { title: "", users: [], all_day: true, sd: ymd(r.a), st: "09:00", ed: ymd(r.b), et: "10:00", freq: "", until: "", rmode: "", interval: 2, unit: "weekly", byday: [],
        reminders: [...(this._defaults?.reminders || [])], location: "", description: "", birth_year: "", countdown: false };
    }
    const base = day ? sod(day) : sod(this._view === "month" ? this._sel : this._date);
    let s;
    if (hour !== undefined) { s = new Date(base); s.setHours(hour, 0, 0, 0); }
    else {
      const now = new Date();
      s = new Date(base); s.setHours(sameDay(base, now) ? Math.min(now.getHours() + 1, 23) : 9, 0, 0, 0);
    }
    const e = new Date(s.getTime() + 3600000);
    return { title: "", users: [], all_day: false, sd: ymd(s), st: hm(s), ed: ymd(e), et: hm(e), freq: "", until: "", rmode: "", interval: 2, unit: "weekly", byday: [], reminders: [...(this._defaults?.reminders || [])], location: "", description: "", birth_year: "", countdown: false };
  }

  _draftFromEvent(ev, occurrence = false) {
    const s = ev.all_day ? parseYmd(occurrence ? ev.start : (ev.series_start || ev.start)) : new Date(occurrence ? ev.start : (ev.series_start || ev.start));
    const e = ev.all_day ? addDays(parseYmd(occurrence ? ev.end : (ev.series_end || ev.end)), -1) : new Date(occurrence ? ev.end : (ev.series_end || ev.end));
    return {
      birth_year: ev.birth_year || "", countdown: !!ev.countdown,
      title: ev.title, users: [...ev.users], all_day: !!ev.all_day, sd: ymd(s), st: ev.all_day ? "09:00" : hm(s), ed: ymd(e), et: ev.all_day ? "10:00" : hm(e),
      freq: ev.recurrence ? ev.recurrence.freq : "", until: ev.recurrence?.until || "", reminders: [...(ev.reminders || [])], location: ev.location || "", description: ev.description || "",
      ...this._recDraft(ev.recurrence, ymd(s)),
    };
  }

  _recDraft(rec, sd) {
    const mode = recMode(rec, sd);
    const n = rec ? Number(rec.interval) || 1 : 2;
    return { rmode: mode, interval: mode === "custom" ? n : (n > 1 ? n : 2), unit: rec ? rec.freq : "weekly",
      byday: rec && rec.byday && rec.byday.length ? [...rec.byday] : [] };
  }

  _recFromDraft(x) {
    const m = x.rmode || "";
    if (!m) return null;
    if (m === "custom") {
      const n = Math.min(99, Math.max(1, parseInt(x.interval, 10) || 1));
      const r = { freq: x.unit || "weekly", interval: n, until: x.until || null };
      if (r.freq === "weekly" && x.byday && x.byday.length) r.byday = [...new Set(x.byday)].sort((a, b) => a - b);
      return r;
    }
    if (m === "biweekly") return { freq: "weekly", interval: 2, until: x.until || null };
    return { freq: m, interval: 1, until: x.until || null };
  }

  _sync() {
    const d = this._dlg; if (!d || d.mode !== "form") return;
    const r = this._portalRoot; if (!r) return;
    const v = (id) => r.getElementById(id);
    const x = d.draft;
    if (v("f-title")) x.title = v("f-title").value;
    if (v("f-sd")) x.sd = v("f-sd").value;
    if (v("f-ed")) x.ed = v("f-ed").value;
    if (v("f-st")) x.st = v("f-st").value;
    if (v("f-et")) x.et = v("f-et").value;
    if (v("f-freq")) x.rmode = v("f-freq").value;
    if (v("f-int")) x.interval = v("f-int").value;
    if (v("f-unit")) x.unit = v("f-unit").value;
    if (x.rmode !== undefined) {
      if (x.rmode === "custom" && x.unit === "weekly" && !(x.byday || []).length && x.sd) x.byday = [(parseYmd(x.sd).getDay() + 6) % 7];
      x.freq = x.rmode === "custom" ? x.unit : (x.rmode === "biweekly" ? "weekly" : x.rmode);
    }
    if (v("f-until")) x.until = v("f-until").value;
    if (v("f-loc")) x.location = v("f-loc").value;
    if (v("f-desc")) x.description = v("f-desc").value;
    if (v("f-by")) x.birth_year = v("f-by").value;
  }

  async _save() {
    this._sync();
    const d = this._dlg, x = d.draft;
    const fail = (m) => { d.err = m; this._render(); };
    if (!x.title.trim()) return fail(T.errTitle);
    if (!x.users.length) return fail(T.errPerson);
    if (!x.sd) return fail(T.errDate);
    let start, end;
    if (x.all_day) {
      const s = parseYmd(x.sd); let e = parseYmd(x.ed || x.sd);
      if (e < s) e = s;
      start = ymd(s); end = ymd(addDays(e, 1));
    } else {
      const s = new Date(`${x.sd}T${x.st || "09:00"}`); let e = new Date(`${x.ed || x.sd}T${x.et || x.st}`);
      if (e <= s) e = new Date(s.getTime() + 3600000);
      start = localIso(s); end = localIso(e);
    }
    const event = {
      title: x.title.trim(), users: x.users, all_day: x.all_day, start, end,
      recurrence: this._recFromDraft(x),
      reminders: x.all_day ? [...new Set(x.reminders.map((m) => (m < 1440 ? 0 : m)))] : x.reminders,
      location: x.location.trim(), description: x.description.trim(),
      birth_year: !d.occ && x.freq === "yearly" && String(x.birth_year || "").trim() ? Number(x.birth_year) : null,
      countdown: !!x.countdown,
    };
    if (d.occ) event.recurrence = null;
    if (!event.all_day && !d.force) {
      try {
        const c = await this._hass.callWS({ type: "familienkalender/conflicts", event, ...(d.uid ? { uid: d.uid } : {}) });
        if (c && c.count > 0) { d.conflict = c; d.err = null; return this._render(); }
      } catch (err) {  }
    }
    d.force = false; d.conflict = null;
    try {
      if (d.uid) await this._hass.callWS({ type: "familienkalender/update", uid: d.uid, event, ...(d.occ ? { occurrence: d.occ } : {}) });
      else await this._hass.callWS({ type: "familienkalender/create", event });
      this._dlg = null;
      if (!d.uid) this._rsel = null;
      this._toast(d.uid ? T.saved : T.created);
      await this._load();
    } catch (err) { fail(this._err(err, T.saveFail)); }
  }

  _conflictText(c) {
    const it = (c.items || [])[0];
    if (!it) return esc(T.confN(c.count));
    const s = new Date(it.start), e = new Date(it.end);
    const who = (it.users || []).map((id) => { const u = this._users.find((x) => x.id === id); return u ? esc(this._uname(u)) : ""; }).filter(Boolean);
    const day = T.shortDate(T.wd[(s.getDay() + 6) % 7], s.getDate(), T.monthsShort[s.getMonth()]);
    let t = T.confOne(who, day, hm(s), esc(it.title), `${hm(s)}–${hm(e)}`, it.sub_name ? esc(it.sub_name) : "");
    if (c.count > 1) t += `<br><span class="hint">${T.confMore(c.count - 1)}</span>`;
    return t;
  }

  async _delete(one) {
    const ev = this._dlg.ev;
    try {
      const res = await this._hass.callWS({ type: "familienkalender/delete", uid: ev.uid, ...(one ? { occurrence: ymd(ev._s) } : {}) });
      this._dlg = null;
      this._toast(T.deleted, res && res.restore ? { label: T.undo, fn: async () => {
        try { await this._hass.callWS({ type: "familienkalender/restore", event: res.restore }); this._toast(T.restored); this._load(); }
        catch (err) { this._toast(this._err(err, T.saveFail)); }
      } } : null);
      await this._load();
    } catch (err) { this._toast(this._err(err, T.deleteFail)); }
  }

  async _deleteMany() {
    const d = this._dlg; if (!d || d.busy) return;
    d.busy = true; this._render();
    try {
      const res = await this._hass.callWS({ type: "familienkalender/delete_many", uids: d.bulk.uids });
      this._dlg = null;
      const snaps = (res && res.restore) || [];
      this._toast(T.bulkDone(res.deleted), snaps.length ? { label: T.undo, fn: async () => {
        try {
          await this._hass.callWS({ type: "familienkalender/restore_many", events: snaps });
          this._toast(T.restored); await this._load(); if (this._search) this._searchLoad(true);
        } catch (err) { this._toast(this._err(err, T.saveFail)); }
      } } : null);
      await this._load();
      if (this._search) this._searchLoad(true);
    } catch (err) { d.busy = false; this._dlg = null; this._render(); this._toast(this._err(err, T.deleteFail)); }
  }

  async _import() {
    const d = this._dlg;
    const f = this._portalRoot && this._portalRoot.getElementById("f-file");
    if (!f || !f.files.length) { d.err = T.errFile; return this._render(); }
    if (!d.users.length) { d.err = T.errPerson; return this._render(); }
    d.busy = true; d.err = null; this._render();
    try {
      const text = await f.files[0].text();
      const res = await this._hass.callWS({ type: "familienkalender/import", ics: text, users: d.users });
      this._dlg = null;
      this._toast(T.imported(res.imported));
      await this._load();
    } catch (err) { d.busy = false; d.err = this._err(err, T.importFail); this._render(); }
  }

  async _export() {
    try {
      const res = await this._hass.callWS({ type: "familienkalender/export", users: this._dlg.users, lang: LANG });
      const blob = new Blob([res.ics], { type: "text/calendar;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `familienkalender-${ymd(new Date())}.ics`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      this._dlg = null; this._render();
    } catch (err) { this._toast(this._err(err, T.exportFail)); }
  }

  _rangeDays() {
    if (!this._rsel || !this._perm.write) return null;
    let a = sod(this._rsel.a), b = sod(this._rsel.b);
    if (b < a) [a, b] = [b, a];
    return { a, b, n: Math.round((b - a) / 86400000) + 1 };
  }

  _rngCls(day) {
    const r = this._rangeDays();
    if (!r || day < r.a || day > r.b) return "";
    return " rng" + (sameDay(day, r.a) ? " rs" : "") + (sameDay(day, r.b) ? " re" : "");
  }

  _paintRange() {
    this.shadowRoot.querySelectorAll("[data-rd]").forEach((el) => {
      const c = this._rngCls(parseYmd(el.dataset.rd)).trim().split(" ").filter(Boolean);
      el.classList.remove("rng", "rs", "re"); c.forEach((x) => el.classList.add(x));
    });
  }

  _bindRange() {
    if (!this._perm.write) return;
    this.shadowRoot.querySelectorAll("[data-rd]").forEach((el) => {
      el.addEventListener("pointerdown", (e) => this._rngDown(e, el));
      el.addEventListener("contextmenu", (e) => { if (this._rs && this._rs.armed) e.preventDefault(); });
    });
  }

  _rngDown(e, el) {
    if (e.button !== undefined && e.button !== 0) return;
    if (e.shiftKey) return;
    if (e.composedPath().some((n) => n && n.classList && (n.classList.contains("ev") || n.classList.contains("bar") || n.classList.contains("more") || n.classList.contains("dnum") || n.classList.contains("dn")))) return;
    const touch = e.pointerType !== "mouse";
    const st = this._rs = { day: parseYmd(el.dataset.rd), x: e.clientX, y: e.clientY, armed: !touch, moved: false, id: e.pointerId };
    const dayAt = (ev) => {
      const list = this.shadowRoot.elementsFromPoint ? this.shadowRoot.elementsFromPoint(ev.clientX, ev.clientY) : [];
      for (const t of list) { const c = t.closest && t.closest("[data-rd]"); if (c) return parseYmd(c.dataset.rd); }
      return null;
    };
    const move = (ev) => {
      if (ev.pointerId !== st.id) return;
      if (!st.armed) {
        if (Math.hypot(ev.clientX - st.x, ev.clientY - st.y) > 8) cleanup();
        return;
      }
      const d = dayAt(ev);
      if (!d) return;
      if (!st.moved && sameDay(d, st.day) && touch === false) return;
      if (!st.moved) { st.moved = true; this._rsel = { a: st.day, b: st.day }; }
      if (!sameDay(d, this._rsel.b)) { this._rsel.b = d; this._paintRange(); this._rngBarUpdate(); }
      ev.preventDefault();
    };
    const up = (ev) => {
      if (ev.pointerId !== st.id) return;
      const done = st.moved;
      cleanup();
      if (done) {
        this._sel = sod(this._rsel.b); this._selShown = false;
        this._rngJustSet = true; setTimeout(() => { this._rngJustSet = false; }, 350);
        this._render();
      }
    };
    const cleanup = () => {
      clearTimeout(st.timer); this._rs = null;
      window.removeEventListener("pointermove", move, true); window.removeEventListener("pointerup", up, true); window.removeEventListener("pointercancel", up, true);
    };
    if (touch) {
      st.timer = setTimeout(() => {
        st.armed = true; st.moved = true; this._rsel = { a: st.day, b: st.day };
        try { navigator.vibrate && navigator.vibrate(15); } catch (_) {}
        this._paintRange(); this._rngBarUpdate();
      }, 450);
    }
    window.addEventListener("pointermove", move, true); window.addEventListener("pointerup", up, true); window.addEventListener("pointercancel", up, true);
  }

  _rngBarUpdate() {
    const chips = this.shadowRoot.querySelector(".chips"); if (!chips) return;
    const r = this._rangeDays();
    let bar = chips.querySelector(".rngbar");
    if (!r) { if (bar) bar.remove(); return; }
    if (!bar) { bar = document.createElement("span"); bar.className = "rngbar"; chips.prepend(bar); }
    bar.innerHTML = `${T.rangeN(r.n)}<button data-a="range-clear" title="${T.rangeClear}" aria-label="${T.rangeClear}">✕</button>`;
    bar.querySelector("button").addEventListener("click", (e) => this._click(e, e.currentTarget));
  }

  _bindDrag() {
    if (!this._perm.write) return;
    this.shadowRoot.querySelectorAll('.tev[data-drag="1"]').forEach((el) => {
      el.addEventListener("pointerdown", (e) => this._dragDown(e, el));
    });
    this.shadowRoot.querySelectorAll(".mw .ev[data-k], .mrow .bar[data-k], .tg-all .bar[data-k]").forEach((el) => {
      el.addEventListener("pointerdown", (e) => this._ddDown(e, el));
    });
    if (!this._touchBlock) {
      this._touchBlock = (e) => { if ((this._drag && this._drag.armed) || (this._dd && this._dd.armed) || (this._rs && this._rs.armed)) e.preventDefault(); };
      window.addEventListener("touchmove", this._touchBlock, { passive: false });
    }
  }

  _dragDown(e, el) {
    if (e.button !== undefined && e.button !== 0) return;
    const ev = this._events.find((x) => x.key === el.dataset.k);
    if (!ev || ev.all_day || ev.sub) return;
    const col = el.closest(".tg-col");
    const rect = col.getBoundingClientRect();
    const H = this._hourPx();
    const mode = e.target && e.target.dataset && e.target.dataset.rs ? "resize" : "move";
    const pointerMin = ((e.clientY - rect.top) / H) * 60 + (this._tgA || 0) * 60;
    const dayStart = parseYmd(col.dataset.d);
    this._drag = {
      ev, el, mode, x0: e.clientX, y0: e.clientY, touch: e.pointerType === "touch", armed: e.pointerType !== "touch",
      grab: pointerMin - (ev._s - dayStart) / 60000, s: ev._s, e: ev._e, moved: false,
    };
    if (this._drag.touch) {
      this._drag.timer = setTimeout(() => { if (this._drag) { this._drag.armed = true; el.classList.add("armed"); if (navigator.vibrate) navigator.vibrate(15); } }, 350);
    }
    const move = (m) => this._dragMove(m);
    const up = (u) => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); this._dragUp(u); };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  }

  _dragMove(e) {
    const g = this._drag; if (!g) return;
    const dist = Math.hypot(e.clientX - g.x0, e.clientY - g.y0);
    if (!g.armed) { if (dist > 8) { clearTimeout(g.timer); this._drag = null; } return; }
    if (!g.moved && dist < 4) return;
    g.moved = true;
    e.preventDefault();
    const H = this._hourPx();
    const snap = (min) => Math.round(min / 15) * 15;
    let col = null;
    if (g.mode === "move") {
      const hit = this.shadowRoot.elementsFromPoint ? this.shadowRoot.elementsFromPoint(e.clientX, e.clientY) : [];
      col = hit.find((n) => n.classList && n.classList.contains("tg-col")) || g.el.closest(".tg-col");
    } else col = g.el.closest(".tg-col");
    const rect = col.getBoundingClientRect();
    const dayStart = parseYmd(col.dataset.d);
    const pMin = ((e.clientY - rect.top) / H) * 60 + (this._tgA || 0) * 60;
    const dur = g.ev._e - g.ev._s;
    if (g.mode === "move") {
      const startMin = Math.max((this._tgA || 0) * 60, Math.min((this._tgB || 24) * 60 - 15, snap(pMin - g.grab)));
      g.s = new Date(dayStart.getTime() + startMin * 60000);
      g.e = new Date(g.s.getTime() + dur);
    } else {
      const sDay = sod(g.ev._s);
      const endMin = Math.max(snap(pMin), (g.ev._s - sDay) / 60000 + 15);
      g.s = g.ev._s;
      g.e = new Date(sDay.getTime() + Math.min(endMin, 24 * 60) * 60000);
    }
    const el = g.el;
    el.classList.add("dragging"); el.classList.remove("armed");
    if (el.parentElement !== col) { col.appendChild(el); el.style.left = "2px"; el.style.width = "calc(100% - 4px)"; }
    const ds = sod(g.s);
    el.style.top = `${((g.s - ds) / 3600000) * H - (this._tgA || 0) * H}px`;
    el.style.height = `${Math.max(((g.e - g.s) / 3600000) * H - 2, 22)}px`;
    const t = el.querySelector(".t");
    if (t) t.textContent = `${hm(g.s)} – ${hm(g.e)}`;
  }

  _dragUp() {
    const g = this._drag; this._drag = null;
    if (!g) return;
    clearTimeout(g.timer);
    g.el.classList.remove("armed");
    if (!g.moved) return;
    this._suppressClick = true; setTimeout(() => { this._suppressClick = false; }, 400);
    if (g.s.getTime() === g.ev._s.getTime() && g.e.getTime() === g.ev._e.getTime()) { this._render(); return; }
    if (g.ev.recurrence) { this._dlg = { mode: "scope", ev: g.ev, drag: g }; this._render(); return; }
    this._applyDrag(g, "single");
  }

  _ddDayAt(x, y) {
    const list = this.shadowRoot.elementsFromPoint ? this.shadowRoot.elementsFromPoint(x, y) : [];
    for (const t of list) { const c = t.closest && t.closest("[data-dd]"); if (c) return parseYmd(c.dataset.dd); }
    return null;
  }

  _ddDown(e, el) {
    if (e.button !== undefined && e.button !== 0) return;
    const ev = this._events.find((x) => x.key === el.dataset.k);
    if (ev && ev.sub) return;
    const from = ev && this._ddDayAt(e.clientX, e.clientY);
    if (!from) return;
    const touch = e.pointerType === "touch";
    const g = this._dd = { ev, el, from, to: from, x0: e.clientX, y0: e.clientY, touch, armed: !touch, moved: false, ghost: null };
    if (touch) g.timer = setTimeout(() => { if (this._dd === g) { g.armed = true; el.classList.add("armed"); if (navigator.vibrate) navigator.vibrate(15); } }, 350);
    const move = (m) => this._ddMove(m);
    const up = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); this._ddUp(); };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  }

  _ddMove(e) {
    const g = this._dd; if (!g) return;
    const dist = Math.hypot(e.clientX - g.x0, e.clientY - g.y0);
    if (!g.armed) { if (dist > 8) { clearTimeout(g.timer); this._dd = null; } return; }
    if (!g.moved && dist < 5) return;
    e.preventDefault();
    if (!g.moved) {
      g.moved = true;
      const r = g.el.getBoundingClientRect();
      g.ghost = g.el.cloneNode(true);
      g.ghost.classList.add("ddghost");
      g.ghost.style.width = `${Math.min(r.width, 240)}px`;
      g.dx = Math.min(e.clientX - r.left, 40); g.dy = e.clientY - r.top;
      (g.el.parentElement || this.shadowRoot).appendChild(g.ghost);
      g.el.classList.add("ddsrc");
    }
    g.ghost.style.left = `${e.clientX - g.dx}px`; g.ghost.style.top = `${e.clientY - g.dy}px`;
    const d = this._ddDayAt(e.clientX, e.clientY);
    if (d && !sameDay(d, g.to)) { g.to = d; this._ddMark(); }
  }

  _ddMark() {
    const g = this._dd;
    this.shadowRoot.querySelectorAll(".ddover").forEach((n) => n.classList.remove("ddover"));
    if (!g) return;
    const delta = Math.round((sod(g.to) - sod(g.from)) / 86400000);
    const s = addDays(sod(g.ev._s), delta), last = sod(new Date(g.ev._e.getTime() - 1));
    const n = Math.max(1, Math.round((last - sod(g.ev._s)) / 86400000) + 1);
    for (let i = 0; i < Math.min(n, 42); i++) {
      this.shadowRoot.querySelectorAll(`[data-dd="${ymd(addDays(s, i))}"]`).forEach((c) => c.classList.add("ddover"));
    }
  }

  _ddUp() {
    const g = this._dd; this._dd = null;
    if (!g) return;
    clearTimeout(g.timer);
    g.el.classList.remove("armed", "ddsrc");
    if (g.ghost) g.ghost.remove();
    this.shadowRoot.querySelectorAll(".ddover").forEach((n) => n.classList.remove("ddover"));
    if (!g.moved) return;
    this._suppressClick = true; setTimeout(() => { this._suppressClick = false; }, 400);
    const delta = Math.round((sod(g.to) - sod(g.from)) / 86400000);
    if (!delta) return;
    const shift = (d) => { const x = new Date(d); x.setDate(x.getDate() + delta); return x; };
    const drag = { ev: g.ev, s: shift(g.ev._s), e: shift(g.ev._e), days: delta };
    if (g.ev.recurrence) { this._dlg = { mode: "scope", ev: g.ev, drag }; this._render(); return; }
    this._applyDrag(drag, "single");
  }

  _payload(ev, s, e) {
    const ad = !!ev.all_day;
    return {
      title: ev.title, users: ev.users, all_day: ad, start: ad ? ymd(s) : localIso(s), end: ad ? ymd(e) : localIso(e),
      recurrence: ev.recurrence || null, reminders: ev.reminders || [], location: ev.location || "",
      description: ev.description || "", birth_year: ev.birth_year || null, countdown: !!ev.countdown,
    };
  }

  async _applyDrag(g, scope) {
    const ev = g.ev;
    this._dlg = null;
    try {
      if (scope === "one") {
        await this._hass.callWS({ type: "familienkalender/update", uid: ev.uid, occurrence: ymd(ev._s), event: { ...this._payload(ev, g.s, g.e), recurrence: null } });
        this._toast(T.moved);
      } else if (scope === "all") {
        const ds = g.s - ev._s, de = g.e - ev._e;
        let ss = new Date(new Date(ev.series_start).getTime() + ds), se = new Date(new Date(ev.series_end).getTime() + de);
        if (ev.all_day) { const k = Math.round((sod(g.s) - sod(ev._s)) / 86400000); ss = addDays(parseYmd(ev.series_start), k); se = addDays(parseYmd(ev.series_end), k); }
        const payload = this._payload(ev, ss, se);
        if (ev.recurrence && ev.recurrence.byday && ev.recurrence.byday.length) {
          const shift = Math.round((sod(g.s) - sod(ev._s)) / 86400000);
          payload.recurrence = { ...ev.recurrence, byday: [...new Set(ev.recurrence.byday.map((k) => (((k + shift) % 7) + 7) % 7))].sort((a, b) => a - b) };
        }
        await this._hass.callWS({ type: "familienkalender/update", uid: ev.uid, event: payload });
        this._toast(T.moved);
      } else {
        await this._hass.callWS({ type: "familienkalender/update", uid: ev.uid, event: this._payload(ev, g.s, g.e) });
        const old = this._payload(ev, ev._s, ev._e);
        this._toast(T.moved, { label: T.undo, fn: async () => {
          try { await this._hass.callWS({ type: "familienkalender/update", uid: ev.uid, event: old }); this._load(); } catch (err) { this._toast(this._err(err, T.saveFail)); }
        } });
      }
    } catch (err) { this._toast(this._err(err, T.saveFail)); }
    await this._load();
  }

  _kioskSetup() {
    const k = this._kiosk;
    if (!k || !k.enabled || this._kioskTimer) return;
    this._lastAct = Date.now();
    this._actFn = () => { this._lastAct = Date.now(); if (this._night) { this._night = false; this._applyNight(); } };
    ["pointerdown", "keydown", "wheel", "touchstart"].forEach((t) => window.addEventListener(t, this._actFn, { passive: true, capture: true }));
    this._kioskTimer = setInterval(() => this._kioskTick(), 15000);
    this._clockTimer = setInterval(() => this._updateClock(), 10000);
  }

  _kioskStop() {
    clearInterval(this._kioskTimer); clearInterval(this._clockTimer); this._kioskTimer = null; this._clockTimer = null;
    if (this._actFn) ["pointerdown", "keydown", "wheel", "touchstart"].forEach((t) => window.removeEventListener(t, this._actFn, { capture: true }));
    this._actFn = null;
  }

  _inNight(now) {
    const k = this._kiosk; if (!k || !k.night) return false;
    const toMin = (s) => { const [h, m] = String(s || "0:0").split(":").map(Number); return (h || 0) * 60 + (m || 0); };
    const n = now.getHours() * 60 + now.getMinutes(), a = toMin(k.night_start), b = toMin(k.night_end);
    return a <= b ? n >= a && n < b : n >= a || n < b;
  }

  _kioskTick() {
    const k = this._kiosk; if (!k || !k.enabled) return;
    const idle = Date.now() - this._lastAct;
    if (idle > (k.timeout || 5) * 60000) {
      const today = sod(new Date());
      const initial = ["month", "week", "day"].includes(this._cfg.initial_view) ? this._cfg.initial_view : "month";
      const atHome = this._view === initial && sameDay(this._sel, today) && (initial === "month" ? this._date.getMonth() === today.getMonth() && this._date.getFullYear() === today.getFullYear() : sameDay(this._date, today));
      if (!atHome || this._dlg || this._jump || this._menu || this._search) {
        this._dlg = null; this._jump = null; this._menu = false; this._selShown = false; this._search = null;
        this._view = initial; this._sel = today; this._date = initial === "month" ? new Date(today.getFullYear(), today.getMonth(), 1) : today;
        this._resetScroll = true; this._load();
      }
    }
    const night = this._inNight(new Date()) && idle > 60000;
    if (night !== !!this._night) { this._night = night; this._applyNight(); }
    this._maybeSanta();
    this._maybeNewYear(true);
  }

  _flattenTheme() {
    const st = this.style;
    const solid = !!(this._kiosk && this._kiosk.enabled && this._kiosk.solid);
    if (!solid) {
      if (this._themeKey === "") return false;
      this._themeKey = ""; this._bg = null;
      ["--fk-bg", "--fk-line", "--fk-bg2", "--fk-ferien", "--fk-ferien-other", "--fk-band", "--fk-dim"].forEach((n) => st.removeProperty(n));
      return true;
    }
    const cs = getComputedStyle(this);
    const v = (n) => cs.getPropertyValue(n).trim();
    const key = ["--primary-background-color", "--ha-card-background", "--card-background-color", "--divider-color", "--secondary-background-color", "--primary-text-color"].map(v).join("|");
    if (key === this._themeKey) return false;
    this._themeKey = key;
    const page = flatten(v("--primary-background-color") || "#fafafa", "#fff");
    const bg = flatten(v("--ha-card-background") || v("--card-background-color") || "#fff", page);
    const line = flatten(v("--divider-color") || "rgba(0,0,0,.12)", bg);
    const bg2 = flatten(v("--secondary-background-color") || "#f6f6f6", bg);
    const txt = flatten(v("--primary-text-color") || "#212121", bg);
    this._bg = bg;
    st.setProperty("--fk-bg", bg); st.setProperty("--fk-line", line); st.setProperty("--fk-bg2", bg2);
    st.setProperty("--fk-ferien", mixOn("#2ea05a", 0.09, bg));
    st.setProperty("--fk-ferien-other", mixOn("#2ea05a", 0.09, bg2));
    st.setProperty("--fk-band", mixOn("#2e9e5a", 0.55, bg));
    const t = /(\d+)\D+(\d+)\D+(\d+)/.exec(txt);
    if (t) st.setProperty("--fk-dim", mixOn("#" + [t[1], t[2], t[3]].map((x) => (+x).toString(16).padStart(2, "0")).join(""), 0.42, bg2));
    return true;
  }

  _applyNight() { const c = this.shadowRoot.querySelector(".card"); if (c) c.classList.toggle("night", !!this._night); }

  _clockHtml() {
    if (!this._kiosk || !this._kiosk.enabled) return "";
    const now = new Date();
    return `<div class="clockbox"><span class="clk">${hm(now)}</span><span class="kdate kd-l">${esc(longDate(now))}</span><span class="kdate kd-s">${esc(this._shortClockDate(now))}</span></div>`;
  }

  _shortClockDate(d) {
    return T.shortDate(T.wd[(d.getDay() + 6) % 7], d.getDate(), T.monthsShort[d.getMonth()]);
  }

  _updateClock() {
    const c = this.shadowRoot.querySelector(".clockbox .clk");
    const dl = this.shadowRoot.querySelector(".clockbox .kd-l"), ds = this.shadowRoot.querySelector(".clockbox .kd-s");
    const now = new Date();
    const t1 = hm(now), t2 = longDate(now), t3 = this._shortClockDate(now);
    if (c && c.textContent !== t1) c.textContent = t1;
    if (dl && dl.textContent !== t2) dl.textContent = t2;
    if (ds && ds.textContent !== t3) ds.textContent = t3;
  }

  _err(err, fallback) {
    const code = String(err?.code || "").replace(/^fk_/, "");
    return T.srv[code] || (code === "unauthorized" ? T.srv.unauthorized : null) || fallback;
  }

  _toast(msg, action = null) {
    this._toastMsg = msg; this._toastAct = action; this._render();
    clearTimeout(this._toastT);
    this._toastT = setTimeout(() => { this._toastMsg = null; this._toastAct = null; this._render(); }, action ? 7000 : 2600);
  }

  _saveFilter() {
    try { localStorage.setItem("familienkalender-filter", JSON.stringify({ hidden: [...this._hidden], hol: this._showHol, fer: this._showFer })); } catch (e) {  }
  }

  _move(dir) {
    const d = this._date;
    if (this._view === "month") { this._date = new Date(d.getFullYear(), d.getMonth() + dir, 1); this._sel = sameDay(new Date(this._date.getFullYear(), this._date.getMonth(), 1), new Date(new Date().getFullYear(), new Date().getMonth(), 1)) ? sod(new Date()) : this._date; }
    else if (this._view === "list") this._date = new Date(d.getFullYear(), d.getMonth() + dir * this._listMonths(), d.getDate());
    else this._date = addDays(d, dir * (this._view === "week" || this._view === "school" ? 7 : 1));
    this._load();
  }

  _bind() {
    this.shadowRoot.querySelectorAll("[data-a]").forEach((el) => el.addEventListener("click", (e) => this._click(e, el)));
    this._bindDrag();
    this._bindRange();
    const ji = this.shadowRoot.getElementById("jump-input");
    if (ji) ji.addEventListener("change", () => { if (ji.value) this._jumpTo(parseYmd(ji.value)); });
    if ((this._jump || this._menu) && !this._outside) {
      this._outside = (e) => {
        const path = e.composedPath();
        if (path.some((n) => n && n.classList && (n.classList.contains("jump") || n.classList.contains("menu") || n.classList.contains("today-btn") || n.dataset?.a === "menu"))) return;
        this._jump = null; this._menu = false;
        window.removeEventListener("click", this._outside, true); this._outside = null;
        this._render();
      };
      window.addEventListener("click", this._outside, true);
    } else if (!this._jump && !this._menu && this._outside) {
      window.removeEventListener("click", this._outside, true); this._outside = null;
    }
    const root = this._portalRoot;
    if (!root) return;
    root.querySelectorAll("[data-a]").forEach((el) => el.addEventListener("click", (e) => this._click(e, el)));
    const qa = root.getElementById("qa");
    if (qa) {
      qa.addEventListener("input", () => {
        const d = this._dlg; if (!d) return;
        d.qa = qa.value;
        const pv = root.getElementById("qa-prev"); if (pv) pv.innerHTML = this._qaPreview(d.qa);
        const go = root.querySelector(".qa-go"); if (go) go.disabled = !d.qa.trim();
        const nx = root.querySelector('[data-a="who-next"]'); if (nx) nx.disabled = !d.qa.trim() && !d.users.length;
        const found = d.qa.trim() ? fkQuick(d.qa, LANG, this._users, (u) => this._uname(u)).users : [];
        root.querySelectorAll('.who [data-a="pick"]').forEach((b) => b.classList.toggle("on", d.users.includes(b.dataset.id) || found.includes(b.dataset.id)));
      });
      qa.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); this._qaApply(); } });
    }
    const freq = root.getElementById("f-freq");
    if (freq) freq.addEventListener("change", () => {
      const x = this._dlg && this._dlg.draft, prev = x ? x.freq : "", prevMode = x ? x.rmode : "";
      this._sync();
      if (x && x.rmode === "custom" && prevMode !== "custom" && prev) { x.unit = prev; x.freq = prev; if (prev !== "weekly") x.byday = []; }
      this._render();
    });
    const unit = root.getElementById("f-unit");
    if (unit) unit.addEventListener("change", () => { this._sync(); this._render(); });
    const sd = root.getElementById("f-sd"), st = root.getElementById("f-st");
    const ed = root.getElementById("f-ed"), et = root.getElementById("f-et");
    const at = (dv, tv) => (dv ? new Date(`${dv}T${tv || "00:00"}`) : null);
    let prevStart = sd ? at(sd.value, st && st.value) : null;
    const onStart = () => {
      const ns = at(sd.value, st && st.value);
      if (!ns || isNaN(ns)) return;
      if (ed) {
        const oe = at(ed.value, et && et.value);
        let dur = prevStart && oe && !isNaN(oe) && !isNaN(prevStart) ? oe - prevStart : 0;
        if (dur <= 0) dur = st ? 3600000 : 0;
        const ne = st ? new Date(ns.getTime() + dur) : new Date(ns.getFullYear(), ns.getMonth(), ns.getDate() + Math.round(dur / 86400000));
        ed.value = ymd(ne);
        if (et) et.value = hm(ne);
      }
      prevStart = ns;
      this._sync();
    };
    if (sd) sd.addEventListener("change", onStart);
    if (st) st.addEventListener("change", onStart);
    const t = root.getElementById("f-title");
    if (t) t.addEventListener("keydown", (e) => { if (e.key === "Enter") this._save(); });
  }

  _click(e, el) {
    const a = el.dataset.a;
    if (a === "ovl") { if (e.target === el) { this._dlg = null; this._render(); } return; }
    e.stopPropagation();
    const d = this._dlg;
    if (this._suppressClick && (a === "open" || a === "slot")) return;
    if (a === "school" || /^(tt|ts|tp)-/.test(a)) { this._ttClick(a, el); return; }
    const W = ["add", "add-on", "slot", "save", "edit", "dup", "scope-one", "scope-all", "import", "do-import", "pick", "pick-all", "who-next"];
    if (W.includes(a) && !this._perm.write) return;
    if (["del", "del-one", "del-all", "ov-del", "s-delall", "s-delall-go"].includes(a) && !this._perm.delete) { if (a === "ov-del") e.stopPropagation(); return; }
    switch (a) {
      case "prev": return this._move(-1);
      case "next": return this._move(1);
      case "today": this._date = this._view === "school" ? this._ttStartDate() : sod(new Date()); this._sel = sod(new Date()); this._resetScroll = true; return this._load();
      case "jump-open":
        this._menu = false;
        this._jump = this._jump ? null : { month: new Date((this._view === "month" ? this._sel : this._date).getFullYear(), (this._view === "month" ? this._sel : this._date).getMonth(), 1) };
        this._jumpLoad();
        return this._render();
      case "jump-prev": this._jump.month = new Date(this._jump.month.getFullYear(), this._jump.month.getMonth() - 1, 1); this._jumpLoad(); return this._render();
      case "jump-next": this._jump.month = new Date(this._jump.month.getFullYear(), this._jump.month.getMonth() + 1, 1); this._jumpLoad(); return this._render();
      case "jump-today": return this._jumpTo(sod(new Date()));
      case "jump-day": return this._jumpTo(parseYmd(el.dataset.d));
      case "view":
        this._view = el.dataset.v; this._ttEdit = false;
        if (this._view === "list") this._date = sod(new Date());
        else if (this._view !== "month") this._date = sod(this._sel);
        else this._date = new Date(this._sel.getFullYear(), this._sel.getMonth(), 1);
        this._resetScroll = true; return this._load();
      case "menu": this._jump = null; this._menu = !this._menu; return this._render();
      case "toggle-user": { const id = el.dataset.id; this._hidden.has(id) ? this._hidden.delete(id) : this._hidden.add(id); this._saveFilter(); this._jumpCache = {}; this._jumpLoad(); return this._render(); }
      case "toggle-hol": this._showHol = !this._showHol; this._saveFilter(); return this._render();
      case "toggle-fer": this._showFer = !this._showFer; this._saveFilter(); return this._render();
      case "day": case "select": {
        if (this._rngJustSet) return;
        const day = parseYmd(el.dataset.d);
        if (e.shiftKey && this._perm.write) { this._rsel = { a: sod(this._sel), b: day }; this._sel = day; if (a === "day") this._selShown = true; return this._render(); }
        this._rsel = null; this._sel = day; if (a === "day") this._selShown = true; return this._render();
      }
      case "range-clear": this._rsel = null; return this._render();
      case "list-n": this._setListMonths(+el.dataset.n); return this._load();
      case "search":
        if (this._search) { this._search = null; return this._render(); }
        this._menu = false; this._jump = null;
        this._search = { q: "", data: null }; this._searchFocus = true; this._searchLoad(); return this._render();
      case "search-close": this._search = null; return this._render();
      case "goto-day": this._date = parseYmd(el.dataset.d); this._sel = this._date; this._view = "day"; this._resetScroll = true; return this._load();
      case "add": { this._menu = false; this._jump = null; const ps = this._persons(); this._dlg = { mode: "who", users: ps.length === 1 ? [ps[0].id] : [], draft: this._newDraft() }; return this._render(); }
      case "add-on": this._dlg = { mode: "who", users: [], draft: this._newDraft(parseYmd(el.dataset.d)) }; return this._render();
      case "slot": {
        const rect = el.getBoundingClientRect();
        const hour = Math.max(0, Math.min(23, (this._tgA || 0) + Math.floor((e.clientY - rect.top) / this._hourPx())));
        this._dlg = { mode: "who", users: [], draft: this._newDraft(parseYmd(el.dataset.d), hour) };
        return this._render();
      }
      case "pick": { const id = el.dataset.id; d.users = d.users.includes(id) ? d.users.filter((x) => x !== id) : [...d.users, id]; return this._render(); }
      case "pick-all": { const ps = this._persons(); d.users = ps.every((u) => d.users.includes(u.id)) ? d.users.filter((id) => !ps.some((u) => u.id === id)) : [...new Set([...d.users, ...ps.map((u) => u.id)])]; return this._render(); }
      case "qa-go": return this._qaApply();
      case "who-next": {
        if (d.qa && d.qa.trim()) return this._qaApply();
        d.draft.users = [...d.users];
        if (d.users.includes(FE_ID) && !d.draft.rmode) { Object.assign(d.draft, { all_day: true, rmode: "yearly", freq: "yearly", ed: d.draft.sd }); }
        this._dlg = { mode: "form", draft: d.draft }; this._focusNext = true; return this._render();
      }
      case "f-user": {
        this._sync(); const x = d.draft, id = el.dataset.id, add = !x.users.includes(id);
        x.users = add ? [...x.users, id] : x.users.filter((u) => u !== id);
        if (add && id === FE_ID && !d.uid && !d.occ && !x.rmode) { x.all_day = true; x.rmode = "yearly"; x.freq = "yearly"; x.ed = x.sd; }
        return this._render();
      }
      case "f-allday": this._sync(); d.draft.all_day = !d.draft.all_day; return this._render();
      case "f-wd": { this._sync(); const i = +el.dataset.i, x = d.draft; x.byday = x.byday.includes(i) ? x.byday.filter((k) => k !== i) : [...x.byday, i].sort((a, b) => a - b); return this._render(); }
      case "f-cd": { this._sync(); d.draft.countdown = !d.draft.countdown; return this._render(); }
      case "chat-share": {
        if (d.sharing) return;
        d.sharing = true; this._render();
        this._hass.callWS({ type: "familienkalender/chat_share", uid: d.ev.uid, day: ymd(d.ev._s) })
          .then(() => { d.sharing = false; this._toast(T.chatShared); })
          .catch((err) => { d.sharing = false; this._toast(this._err(err, T.srv.chat)); });
        return;
      }
      case "f-rem": { this._sync(); const m = Number(el.dataset.m), x = d.draft; x.reminders = x.reminders.includes(m) ? x.reminders.filter((r) => r !== m) : [...x.reminders, m].sort((p, q) => p - q); return this._render(); }
      case "save": return this._save();
      case "save-force": d.force = true; return this._save();
      case "conf-back": d.conflict = null; d.force = false; return this._render();
      case "open": {
        const ev = this._events.find((x) => x.key === el.dataset.k) || (this._search && this._search.data || []).find((x) => x.key === el.dataset.k);
        if (ev) { this._dlg = { mode: "detail", ev }; this._render(); }
        return;
      }
      case "edit":
        if (d.ev.recurrence) { this._dlg = { mode: "scope", ev: d.ev }; return this._render(); }
        this._dlg = { mode: "form", uid: d.ev.uid, draft: this._draftFromEvent(d.ev) }; return this._render();
      case "scope-one":
        if (d.drag) return this._applyDrag(d.drag, "one");
        this._dlg = { mode: "form", uid: d.ev.uid, occ: ymd(d.ev._s), draft: { ...this._draftFromEvent(d.ev, true), freq: "", until: "", rmode: "" } }; return this._render();
      case "scope-all":
        if (d.drag) return this._applyDrag(d.drag, "all");
        this._dlg = { mode: "form", uid: d.ev.uid, draft: this._draftFromEvent(d.ev) }; return this._render();
      case "scope-cancel": this._dlg = null; return this._render();
      case "dup": {
        const dr = this._draftFromEvent(d.ev, true);
        dr.freq = d.ev.recurrence ? d.ev.recurrence.freq : ""; dr.until = d.ev.recurrence?.until || "";
        Object.assign(dr, this._recDraft(d.ev.recurrence, dr.sd));
        this._dlg = { mode: "form", draft: dr }; this._focusNext = true; return this._render();
      }
      case "toast-act": { const act = this._toastAct; this._toastMsg = null; this._toastAct = null; clearTimeout(this._toastT); this._render(); if (act) act.fn(); return; }
      case "del": this._dlg = { mode: "del", ev: d.ev }; return this._render();
      case "ov-del": {
        e.stopPropagation();
        const ev = this._events.find((x) => x.key === el.dataset.k);
        if (ev) { this._dlg = { mode: "del", ev, from: "list" }; this._render(); }
        return;
      }
      case "s-delall": {
        const b = this._search && this._search.bulk;
        if (b && b.uids.length) { this._dlg = { mode: "delmany", bulk: b }; this._render(); }
        return;
      }
      case "s-delall-go": return this._deleteMany();
      case "del-one": return this._delete(true);
      case "del-all": return this._delete(false);
      case "import": this._menu = false; this._dlg = { mode: "import", users: [] }; return this._render();
      case "export": this._menu = false; this._dlg = { mode: "export", users: this._users.map((u) => u.id) }; return this._render();
      case "i-user": { const id = el.dataset.id; d.users = d.users.includes(id) ? d.users.filter((x) => x !== id) : [...d.users, id]; return this._render(); }
      case "do-import": return this._import();
      case "do-export": return this._export();
      case "print": this._menu = false; this._jump = null; return this._printOpen();
      case "p-kind": {
        if (d.kind === el.dataset.v) return;
        const was = d.kind;
        d.kind = el.dataset.v;
        if (d.kind === "school") return this._printLoad();
        if (was === "school") { d.anchor = d.kind === "week" ? sow(new Date()) : new Date(new Date().getFullYear(), new Date().getMonth(), 1); return this._printLoad(); }
        const today = sod(new Date());
        if (d.kind === "week") d.anchor = (today.getFullYear() === d.anchor.getFullYear() && today.getMonth() === d.anchor.getMonth()) ? sow(today) : sow(d.anchor.getDay() === 1 ? d.anchor : addDays(d.anchor, 7 - ((d.anchor.getDay() + 6) % 7)));
        else { const th = addDays(sow(d.anchor), 3); d.anchor = new Date(th.getFullYear(), th.getMonth(), 1); }
        return this._printLoad();
      }
      case "p-prev": case "p-next": {
        const k = a === "p-next" ? 1 : -1;
        d.anchor = d.kind === "month" ? new Date(d.anchor.getFullYear(), d.anchor.getMonth() + k, 1) : addDays(sow(d.anchor), 7 * k);
        return this._printLoad();
      }
      case "p-tt": { const id = el.dataset.id; d.tt = d.tt.includes(id) ? d.tt.filter((x) => x !== id) : this._ttPlans().map((p) => p.user).filter((x) => x === id || d.tt.includes(x)); return this._printPreview(); }
      case "p-user": { const id = el.dataset.id; d.users = d.users.includes(id) ? d.users.filter((x) => x !== id) : [...d.users, id]; return this._printPreview(); }
      case "p-bw": d.bw = el.dataset.v === "1"; return this._printPreview();
      case "p-a5": d.a5 = el.dataset.v === "1"; try { localStorage.setItem("familienkalender-tt-a5", d.a5 ? "1" : "0"); } catch (_) {} return this._printPreview();
      case "p-print": return this._printDo("print");
      case "p-pdf": return this._printDo("pdf");
      case "p-send": return this._printSend(el.dataset.id);
      case "p-again": d.res = null; d.sent = {}; return this._printPreview();
      case "close": this._dlg = null; return this._render();
      default:
    }
  }
}

const fkDefine = () => {
  const reg = window.customElements;
  if (!reg || reg.get("familienkalender-card")) return;
  try { reg.define("familienkalender-card", class extends FamilienkalenderCard {}); } catch (e) {  }
};
fkDefine();
try { window.customElements.whenDefined("home-assistant").then(fkDefine); } catch (e) {  }
{
  let n = 0;
  const t = setInterval(() => { fkDefine(); if (++n > 60) clearInterval(t); }, 250);
}
window.addEventListener("load", fkDefine);

const FK_TYPE = "custom:familienkalender-card";
const fkIsOurError = (el) => {
  const tag = el.localName || "";
  if (!tag.includes("error-card") && tag !== "hui-error-card") return false;
  const cfgs = [el._config, el.config, el._origConfig, el.origConfig, el._config && el._config.origConfig, el.config && el.config.origConfig];
  if (cfgs.some((c) => c && c.type === FK_TYPE)) return true;
  try { return ((el.shadowRoot && el.shadowRoot.textContent) || el.textContent || "").includes("familienkalender-card"); } catch (e) { return false; }
};
const fkHeal = () => {
  fkDefine();
  if (!window.customElements || !window.customElements.get("familienkalender-card")) return 0;
  let fixed = 0, seen = 0;
  const stack = [document.documentElement];
  while (stack.length && seen < 20000) {
    const node = stack.pop(); seen++;
    if (node.nodeType === 1 && fkIsOurError(node)) {
      node.dispatchEvent(new Event("ll-rebuild", { bubbles: true, composed: true }));
      fixed++;
    }
    if (node.shadowRoot) stack.push(node.shadowRoot);
    for (let c = node.firstElementChild; c; c = c.nextElementSibling) stack.push(c);
  }
  if (fixed) console.info(`Familienkalender: ${fixed} Karte(n) automatisch neu aufgebaut`);
  return fixed;
};
const fkHealSoon = () => [500, 1500, 3500, 7000, 12000].forEach((ms) => setTimeout(fkHeal, ms));
fkHealSoon();
window.addEventListener("location-changed", fkHealSoon);
window.addEventListener("popstate", fkHealSoon);
document.addEventListener("visibilitychange", () => { if (!document.hidden) fkHealSoon(); });
const FK_AG_CSS = `
:host { display:block; }
ha-card { padding:12px 14px 10px; overflow:hidden; }
.ttl { font-size:1.05rem; font-weight:600; color:var(--primary-text-color); margin:0 0 6px; }
.day + .day { margin-top:10px; padding-top:10px; border-top:1px solid var(--divider-color, rgba(127,127,127,.25)); }
.dh { display:flex; align-items:baseline; flex-wrap:wrap; gap:4px 8px; margin-bottom:6px; }
.dn { font-weight:700; font-size:.95rem; color:var(--primary-text-color); }
.dd { font-size:.85rem; color:var(--secondary-text-color); }
.chip { font-size:.72rem; line-height:1.5; padding:0 7px; border-radius:9px; background:rgba(229,57,53,.14); color:var(--error-color, #c62828); white-space:nowrap; }
.chip.fe { background:rgba(67,160,71,.15); color:var(--success-color, #2e7d32); }
.ev { display:flex; gap:9px; align-items:stretch; padding:4px 0; }
.ev.past { opacity:.45; }
.bar { width:4px; border-radius:2px; flex:none; }
.tm { width:48px; flex:none; font-size:.8rem; line-height:1.25; color:var(--secondary-text-color); font-variant-numeric:tabular-nums; padding-top:1px; }
.tm b { display:block; font-weight:600; color:var(--primary-text-color); }
.tm .ad { display:block; font-size:.72rem; line-height:1.2; color:var(--primary-text-color); padding-top:2px; }
.ev.now .tm b { color:var(--primary-color); }
.tx { min-width:0; flex:1; }
.ti { font-size:.92rem; color:var(--primary-text-color); line-height:1.3; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.who { font-size:.76rem; color:var(--secondary-text-color); line-height:1.3; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; margin-top:1px; }
.dot { display:inline-block; width:7px; height:7px; border-radius:50%; margin-right:3px; vertical-align:1px; }
.ti .dot { width:8px; height:8px; margin-right:4px; vertical-align:2px; }
.empty { font-size:.85rem; color:var(--secondary-text-color); padding:2px 0 2px 13px; }
.pk { display:flex; flex-wrap:wrap; gap:2px 8px; align-items:baseline; font-size:.85rem; margin:0 0 6px; padding:5px 9px; border-radius:8px; background:var(--secondary-background-color, rgba(127,127,127,.1)); color:var(--primary-text-color); }
.pkw { font-weight:600; white-space:nowrap; }
.pki { color:var(--secondary-text-color); overflow-wrap:anywhere; }
.err { font-size:.85rem; color:var(--error-color, #c62828); }
ha-card.nav { cursor:pointer; }
`;

class FamilienkalenderTodayCard extends HTMLElement {
  static getStubConfig() { return {}; }
  static getConfigElement() { return document.createElement("familienkalender-today-card-editor"); }
  setConfig(cfg) {
    this._cfg = { ...(cfg || {}) };
    this._days = Math.min(7, Math.max(1, parseInt(this._cfg.days, 10) || 2));
    if (this._hass) this._load();
  }
  getCardSize() { return 1 + this._days * 2; }
  getGridOptions() { return { columns: 6, min_columns: 3, rows: "auto" }; }
  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    const lang = pickLang(this._cfg && this._cfg.language, hass);
    if (lang !== LANG) setLang(lang);
    if (first) { this._init(); }
  }
  connectedCallback() {
    if (this._hass && !this._unsub) this._init();
  }
  disconnectedCallback() {
    if (this._unsub) { try { Promise.resolve(this._unsub).then((u) => typeof u === "function" && u()); } catch (_) {} this._unsub = null; }
    clearInterval(this._tick); this._tick = null;
  }
  async _init() {
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    if (this._unsub || !this._hass) return;
    try {
      this._unsub = this._hass.connection.subscribeMessage((msg) => {
        if (msg && msg.config_changed) this._users = null;
        if (!msg || !msg.tt || this._cfg.show_packing !== false) this._load();
      }, { type: "familienkalender/subscribe" });
    } catch (_) { this._unsub = null; }
    clearInterval(this._tick);
    this._tick = setInterval(() => {
      if (ymd(fkNow()) !== this._dayKey) this._load(); else this._render();
    }, 60000);
    this._load();
  }
  async _load() {
    if (!this._hass || !this.shadowRoot) return;
    const token = (this._tok = (this._tok || 0) + 1);
    const s = sod(fkNow()), e = addDays(s, this._days);
    try {
      if (!this._users) {
        const cfg = await this._hass.callWS({ type: "familienkalender/config" });
        this._users = cfg.users || [];
        this._ttOn = !(cfg.timetable && cfg.timetable.enabled === false);
      }
      const pack = this._cfg.show_packing !== false && this._ttOn !== false;
      const [res, tt] = await Promise.all([
        this._hass.callWS({ type: "familienkalender/events", start: ymd(s), end: ymd(e) }),
        pack ? this._hass.callWS({ type: "familienkalender/tt_get" }).catch(() => null) : Promise.resolve(null),
      ]);
      if (token !== this._tok) return;
      this._tt = tt && Array.isArray(tt.plans) ? tt : null;
      this._dayKey = ymd(s);
      this._events = (res.events || []).map((ev) => ({ ...ev, _s: ev.all_day ? parseYmd(ev.start) : new Date(ev.start), _e: ev.all_day ? parseYmd(ev.end) : new Date(ev.end) }));
      this._holidays = new Map((res.holidays || []).map((h) => [h.date, h.name]));
      this._ferien = (res.school_holidays || []).map((f) => ({ ...f, _s: parseYmd(f.start), _e: addDays(parseYmd(f.end), 1) }));
      this._error = null;
    } catch (err) {
      if (token !== this._tok) return;
      this._error = T.loadFail;
    }
    this._render();
  }
  _packRows(d, i, now) {
    if (this._cfg.show_packing === false || !this._tt || !this._tt.plans.length) return "";
    if (this._holidays.get(ymd(d)) || this._ferien.find((x) => x._s <= d && x._e > d)) return "";
    const want = [].concat(this._cfg.persons || []).filter((w) => w != null && String(w).trim()).map((w) => String(w).toLowerCase());
    const subj = new Map((this._tt.subjects || []).map((x) => [x.id, x])), nowM = now.getHours() * 60 + now.getMinutes();
    let html = "";
    for (const plan of this._tt.plans) {
      const u = (this._users || []).find((x) => x.id === plan.user);
      if (!u || u.active === false) continue;
      if (want.length && !want.includes(String(u.name).toLowerCase()) && !want.includes(String(u.id).toLowerCase())) continue;
      if (i === 0) {
        const held = fkTcDay(plan, d, subj, this._tt.changes).filter((l) => l.kind !== "cancel");
        if (held.length && ttMin(held[held.length - 1].end) <= nowM) continue;
      }
      const items = fkPack(plan, d, subj, this._tt.changes);
      if (items.length) html += `<div class="pk" title="${esc(T.pack)}"><span class="pkw"><span class="dot" style="background:${esc(u.color)}"></span>${esc(fkUName(u))}</span><span class="pki">🎒 ${items.map(esc).join(" · ")}</span></div>`;
    }
    return html;
  }
  _match(ev) {
    const want = [].concat(this._cfg.persons || []).filter((w) => w != null && String(w).trim());
    if (!want.length) return true;
    const ids = new Set(this._users.filter((u) => want.some((w) => String(w).toLowerCase() === String(u.name).toLowerCase() || w === u.id)).map((u) => u.id));
    return ev.users.some((u) => ids.has(u));
  }
  _render() {
    if (!this.shadowRoot) return;
    const now = fkNow(), base = sod(now);
    const uMap = new Map((this._users || []).map((u) => [u.id, u]));
    const loc = { de: "de-DE", en: "en-GB", hu: "hu-HU", es: "es-ES", fr: "fr-FR", it: "it-IT" }[LANG] || "en-GB";
    const fmt = new Intl.DateTimeFormat(loc, { weekday: "short", day: "numeric", month: "short" });
    const wdLong = new Intl.DateTimeFormat(loc, { weekday: "long" });
    const showHol = this._cfg.show_holidays !== false;
    let html = this._cfg.title ? `<div class="ttl">${esc(this._cfg.title)}</div>` : "";
    if (this._error) html += `<div class="err">${esc(this._error)}</div>`;
    else if (this._events) {
      for (let i = 0; i < this._days; i++) {
        const d = addDays(base, i), dEnd = addDays(d, 1), key = ymd(d);
        const name = i === 0 ? T.today : i === 1 ? T.agTomorrow : wdLong.format(d);
        let chips = "";
        if (showHol) {
          const h = this._holidays.get(key);
          if (h) chips += `<span class="chip">${esc(trName(h))}</span>`;
          const f = this._ferien.find((x) => x._s <= d && x._e > d);
          if (f) chips += `<span class="chip fe">${esc(trName(f.name || "Ferien"))}</span>`;
        }
        const hidePast = this._cfg.hide_past === true;
        const list = this._events.filter((ev) => ev._s < dEnd && ev._e > d && this._match(ev) && !(hidePast && i === 0 && !ev.all_day && ev._e <= now))
          .sort((a, b) => (b.all_day - a.all_day) || (a._s - b._s) || String(a.title).localeCompare(String(b.title)));
        html += `<div class="day"><div class="dh"><span class="dn">${esc(name)}</span><span class="dd">${esc(fmt.format(d))}</span>${chips}</div>`;
        html += this._packRows(d, i, now);
        if (!list.length) html += `<div class="empty">${esc(T.noEvents)}</div>`;
        for (const ev of list) {
          const us = ev.users.map((u) => uMap.get(u)).filter(Boolean);
          const cols = us.length ? us.map((u) => u.color) : ["var(--primary-color)"];
          const bar = cols.length > 1 ? `linear-gradient(${cols.map((c, k) => `${c} ${Math.round(k * 100 / cols.length)}% ${Math.round((k + 1) * 100 / cols.length)}%`).join(",")})` : cols[0];
          let tm;
          if (ev.all_day) tm = `<span class="ad">${esc(T.agAllDay)}</span>`;
          else {
            const a = ev._s < d ? "…" : hm(ev._s), b = ev._e > dEnd ? "…" : hm(ev._e);
            tm = this._cfg.start_only === true ? `<b>${a}</b>` : `<b>${a}</b>${b}`;
          }
          const past = i === 0 && !ev.all_day && ev._e <= now;
          const running = i === 0 && !ev.all_day && ev._s <= now && ev._e > now;
          const title = (ev.birth_year ? "🎂 " : "") + ev.title + (ev.age != null && ev.birth_year ? ` (${ev.age})` : "");
          const names = this._cfg.show_names !== false;
          const dots = us.map((u) => `<span class="dot" style="background:${esc(u.color)}"></span>`).join("");
          const who = names ? us.filter((u) => !u.celebration).map((u) => `<span class="dot" style="background:${esc(u.color)}"></span>${esc(fkUName(u))}`).join("&nbsp; ") : "";
          const extra = ev.location && this._cfg.show_location !== false ? `${who ? " · " : ""}${esc(ev.location)}` : "";
          html += `<div class="ev${past ? " past" : ""}${running ? " now" : ""}"><span class="bar" style="background:${bar}"></span><span class="tm">${tm}</span><div class="tx"><div class="ti">${names ? "" : dots}${esc(title)}</div>${who || extra ? `<div class="who">${who}${extra}</div>` : ""}</div></div>`;
        }
        html += `</div>`;
      }
    }
    const nav = String(this._cfg.navigation_path || "").trim();
    this.shadowRoot.innerHTML = `<style>${FK_AG_CSS}</style><ha-card class="${nav ? "nav" : ""}">${html}</ha-card>`;
    if (nav) this.shadowRoot.querySelector("ha-card").addEventListener("click", () => {
      try { history.pushState(null, "", nav); } catch (_) { location.assign(nav); return; }
      window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
    });
  }
}
if (!customElements.get("familienkalender-today-card")) customElements.define("familienkalender-today-card", FamilienkalenderTodayCard);
const FK_AG_LABELS = {"de": {"title": "Titel (optional)", "days": "Anzahl Tage", "persons": "Nur diese Personen (leer = alle)", "show_holidays": "Feiertage und Ferien anzeigen", "hide_past": "Vergangene Termine von heute ausblenden", "show_location": "Ort anzeigen", "show_names": "Namen der Personen anzeigen", "start_only": "Nur Beginn-Uhrzeit anzeigen", "show_packing": "Packliste aus dem Stundenplan anzeigen", "navigation_path": "Antippen öffnet (Dashboard-Pfad, z. B. /familie)"}, "en": {"title": "Title (optional)", "days": "Number of days", "persons": "Only these people (empty = all)", "show_holidays": "Show public and school holidays", "hide_past": "Hide today's past events", "show_location": "Show location", "show_names": "Show people's names", "start_only": "Show start time only", "show_packing": "Show packing list from the timetable", "navigation_path": "Tap opens (dashboard path, e.g. /family)"}, "hu": {"title": "Cím (nem kötelező)", "days": "Napok száma", "persons": "Csak ezek a személyek (üres = mind)", "show_holidays": "Ünnepnapok és iskolai szünetek mutatása", "hide_past": "A mai elmúlt események elrejtése", "show_location": "Helyszín mutatása", "show_names": "Személyek nevének mutatása", "start_only": "Csak a kezdési időpont", "show_packing": "Csomagolási lista mutatása az órarendből", "navigation_path": "Koppintásra megnyílik (irányítópult útvonala, pl. /csalad)"}, "es": {"title": "Título (opcional)", "days": "Número de días", "persons": "Solo estas personas (vacío = todas)", "show_holidays": "Mostrar festivos y vacaciones escolares", "hide_past": "Ocultar los eventos ya pasados de hoy", "show_location": "Mostrar lugar", "show_names": "Mostrar nombres de las personas", "start_only": "Mostrar solo la hora de inicio", "show_packing": "Mostrar las cosas que llevar del horario", "navigation_path": "Al tocar se abre (ruta del panel, p. ej. /familia)"}, "fr": {"title": "Titre (facultatif)", "days": "Nombre de jours", "persons": "Uniquement ces personnes (vide = toutes)", "show_holidays": "Afficher jours fériés et vacances scolaires", "hide_past": "Masquer les événements déjà passés aujourd'hui", "show_location": "Afficher le lieu", "show_names": "Afficher le nom des personnes", "start_only": "Afficher seulement l'heure de début", "show_packing": "Afficher les affaires à prendre (emploi du temps)", "navigation_path": "Un appui ouvre (chemin du tableau de bord, p. ex. /famille)"}, "it": {"title": "Titolo (facoltativo)", "days": "Numero di giorni", "persons": "Solo queste persone (vuoto = tutte)", "show_holidays": "Mostra festività e vacanze scolastiche", "hide_past": "Nascondi gli eventi già passati di oggi", "show_location": "Mostra luogo", "show_names": "Mostra i nomi delle persone", "start_only": "Mostra solo l'ora di inizio", "show_packing": "Mostra le cose da portare dall'orario", "navigation_path": "Il tocco apre (percorso della plancia, es. /famiglia)"}};
const FK_AG_DEFAULTS = { days: 2, show_holidays: true, hide_past: false, show_location: true, show_names: true, start_only: false, show_packing: true };

const fkPersonOptions = (users, S, persons) => {
  const opts = [];
  const add = (value, label) => { if (value && !opts.some((o) => o.value === value)) opts.push({ value, label }); };
  for (const u of users || []) add(u.name || u.id, u.name || (u.celebration ? "🎂 " + S.celebration : u.household ? S.household : u.id));
  for (const w of [].concat(persons || [])) add(String(w == null ? "" : w).trim(), String(w == null ? "" : w).trim());
  return opts;
};
class FamilienkalenderTodayCardEditor extends HTMLElement {
  setConfig(cfg) {
    this._cfg = { ...(cfg || {}) };
    this._render();
  }
  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (this._form) this._form.hass = hass;
    if (first) this._loadUsers();
  }
  async _loadUsers() {
    try {
      const cfg = await this._hass.callWS({ type: "familienkalender/config" });
      this._users = (cfg.users || []).filter((u) => u.active !== false);
    } catch (_) { this._users = []; }
    this._render();
  }
  _schema() {
    const opts = fkPersonOptions(this._users, I18N[pickLang(this._cfg.language, this._hass)] || I18N.en, this._cfg.persons);
    return [
      { name: "title", selector: { text: {} } },
      { name: "days", selector: { number: { min: 1, max: 7, step: 1, mode: "slider" } } },
      { name: "persons", selector: { select: { multiple: true, mode: "list", options: opts } } },
      { name: "show_holidays", selector: { boolean: {} } },
      { name: "hide_past", selector: { boolean: {} } },
      { name: "show_location", selector: { boolean: {} } },
      { name: "show_names", selector: { boolean: {} } },
      { name: "start_only", selector: { boolean: {} } },
      { name: "show_packing", selector: { boolean: {} } },
      { name: "navigation_path", selector: { navigation: {} } },
    ];
  }
  async _render() {
    if (!this._cfg) return;
    if (!customElements.get("ha-form")) {
      try { if (window.loadCardHelpers) await window.loadCardHelpers(); } catch (_) {}
      try { await Promise.race([customElements.whenDefined("ha-form"), new Promise((r) => setTimeout(r, 3000))]); } catch (_) {}
    }
    if (!this._form) {
      this._form = document.createElement("ha-form");
      this._form.addEventListener("value-changed", (ev) => this._changed(ev.detail.value || {}));
      this.appendChild(this._form);
    }
    const lang = pickLang(this._cfg.language, this._hass);
    const labels = FK_AG_LABELS[lang] || FK_AG_LABELS.en;
    this._form.hass = this._hass;
    this._form.schema = this._schema();
    this._form.computeLabel = (s) => labels[s.name] || s.name;
    this._form.data = { ...FK_AG_DEFAULTS, ...this._cfg, persons: [].concat(this._cfg.persons || []).filter((w) => w != null && String(w).trim()) };
  }
  _changed(v) {
    const out = { ...this._cfg };
    for (const k of Object.keys(v)) out[k] = v[k];
    for (const [k, d] of Object.entries(FK_AG_DEFAULTS)) if (out[k] === d) delete out[k];
    if (out.days != null) out.days = Math.min(7, Math.max(1, parseInt(out.days, 10) || 2));
    if (out.days === 2) delete out.days;
    for (const k of ["title", "navigation_path"]) if (out[k] != null && !String(out[k]).trim()) delete out[k];
    if (Array.isArray(out.persons)) out.persons = out.persons.filter((w) => w != null && String(w).trim());
    if (Array.isArray(out.persons) && !out.persons.length) delete out.persons;
    this._cfg = out;
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: out }, bubbles: true, composed: true }));
  }
}
if (!customElements.get("familienkalender-today-card-editor")) customElements.define("familienkalender-today-card-editor", FamilienkalenderTodayCardEditor);
const FK_TC_TX = {"de": {"now": "jetzt", "next": "danach", "until": "bis", "from": "ab", "brk": "Pause", "then": "dann", "out": "Schule aus", "none": "Kein Stundenplan angelegt", "name": "Familienplaner – Stundenplan", "desc": "Stundenplan eines oder mehrerer Kinder: Woche, heute oder jetzt", "views": {"week": "Woche (Raster)", "today": "Heute (Liste)", "now": "Jetzt (eine Zeile)"}, "lbl": {"title": "Titel (optional)", "view": "Ansicht", "persons": "Kinder (leer = alle mit Stundenplan)", "show_room": "Raum anzeigen", "show_teacher": "Lehrkraft anzeigen", "show_packing": "Packliste anzeigen (Ansicht Heute)", "navigation_path": "Antippen öffnet (Dashboard-Pfad, z. B. /familie)"}}, "en": {"now": "now", "next": "next", "until": "until", "from": "from", "brk": "Break", "then": "then", "out": "School's out", "none": "No timetable set up", "name": "Family planner – Timetable", "desc": "Timetable of one or more children: week, today or now", "views": {"week": "Week (grid)", "today": "Today (list)", "now": "Now (one line)"}, "lbl": {"title": "Title (optional)", "view": "View", "persons": "Children (empty = all with a timetable)", "show_room": "Show room", "show_teacher": "Show teacher", "show_packing": "Show packing list (today view)", "navigation_path": "Tap opens (dashboard path, e.g. /family)"}}, "hu": {"now": "most", "next": "utána", "until": "eddig:", "from": "ettől:", "brk": "Szünet", "then": "aztán", "out": "Vége a tanításnak", "none": "Nincs órarend", "name": "Családi tervező – Órarend", "desc": "Egy vagy több gyerek órarendje: hét, ma vagy most", "views": {"week": "Hét (rács)", "today": "Ma (lista)", "now": "Most (egy sor)"}, "lbl": {"title": "Cím (nem kötelező)", "view": "Nézet", "persons": "Gyerekek (üres = mindenki, akinek van órarendje)", "show_room": "Terem mutatása", "show_teacher": "Tanár mutatása", "show_packing": "Csomagolási lista mutatása (Ma nézet)", "navigation_path": "Koppintásra megnyílik (irányítópult útvonala, pl. /csalad)"}}, "es": {"now": "ahora", "next": "después", "until": "hasta", "from": "desde", "brk": "Recreo", "then": "luego", "out": "Fin de las clases", "none": "No hay horario creado", "name": "Planificador familiar – Horario escolar", "desc": "Horario de uno o varios niños: semana, hoy o ahora", "views": {"week": "Semana (cuadrícula)", "today": "Hoy (lista)", "now": "Ahora (una línea)"}, "lbl": {"title": "Título (opcional)", "view": "Vista", "persons": "Niños (vacío = todos con horario)", "show_room": "Mostrar aula", "show_teacher": "Mostrar profesor/a", "show_packing": "Mostrar cosas que llevar (vista Hoy)", "navigation_path": "Al tocar se abre (ruta del panel, p. ej. /familia)"}}, "fr": {"now": "maintenant", "next": "ensuite", "until": "jusqu'à", "from": "dès", "brk": "Récréation", "then": "puis", "out": "Fin des cours", "none": "Aucun emploi du temps", "name": "Planificateur familial – Emploi du temps", "desc": "Emploi du temps d'un ou plusieurs enfants : semaine, aujourd'hui ou maintenant", "views": {"week": "Semaine (grille)", "today": "Aujourd'hui (liste)", "now": "Maintenant (une ligne)"}, "lbl": {"title": "Titre (facultatif)", "view": "Vue", "persons": "Enfants (vide = tous ceux qui ont un emploi du temps)", "show_room": "Afficher la salle", "show_teacher": "Afficher l'enseignant", "show_packing": "Afficher les affaires à prendre (vue Aujourd'hui)", "navigation_path": "Un appui ouvre (chemin du tableau de bord, p. ex. /famille)"}}, "it": {"now": "ora", "next": "poi", "until": "fino alle", "from": "dalle", "brk": "Intervallo", "then": "poi", "out": "Scuola finita", "none": "Nessun orario creato", "name": "Pianificatore familiare – Orario scolastico", "desc": "Orario di uno o più bambini: settimana, oggi o adesso", "views": {"week": "Settimana (griglia)", "today": "Oggi (elenco)", "now": "Adesso (una riga)"}, "lbl": {"title": "Titolo (facoltativo)", "view": "Vista", "persons": "Bambini (vuoto = tutti con un orario)", "show_room": "Mostra aula", "show_teacher": "Mostra insegnante", "show_packing": "Mostra cose da portare (vista Oggi)", "navigation_path": "Il tocco apre (percorso della plancia, es. /famiglia)"}}};
const fkTcTx = () => FK_TC_TX[LANG] || FK_TC_TX.en;
const FK_TC_CSS = `
:host { display:block; }
ha-card { padding:12px 14px 10px; overflow:hidden; }
ha-card.nav { cursor:pointer; }
.ttl { font-size:1.05rem; font-weight:600; color:var(--primary-text-color); margin:0 0 8px; }
.kid + .kid { margin-top:12px; padding-top:10px; border-top:1px solid var(--divider-color, rgba(127,127,127,.25)); }
.kh { display:flex; align-items:baseline; flex-wrap:wrap; gap:4px 8px; margin-bottom:6px; }
.kn { font-weight:700; font-size:.95rem; color:var(--primary-text-color); display:inline-flex; align-items:center; gap:6px; }
.kn i { width:9px; height:9px; border-radius:50%; display:inline-block; }
.kd { font-size:.85rem; color:var(--secondary-text-color); }
.pk { font-size:.85rem; margin:0 0 6px; padding:5px 9px; border-radius:8px; background:var(--secondary-background-color, rgba(127,127,127,.1)); color:var(--secondary-text-color); overflow-wrap:anywhere; }
.chip { font-size:.72rem; line-height:1.5; padding:0 7px; border-radius:9px; background:rgba(127,127,127,.15); color:var(--secondary-text-color); white-space:nowrap; }
.chip.free { background:rgba(67,160,71,.15); color:var(--success-color, #2e7d32); }
.grid { display:grid; gap:3px; font-size:.78rem; }
.gh { text-align:center; font-weight:600; color:var(--secondary-text-color); padding:2px 0; border-radius:6px; }
.gh.today { color:var(--primary-color); background:rgba(3,169,244,.12); }
.gp { color:var(--secondary-text-color); font-size:.7rem; line-height:1.15; padding:3px 2px 0 0; text-align:right; font-variant-numeric:tabular-nums; }
.gp b { display:block; color:var(--primary-text-color); font-size:.78rem; }
.c { border-radius:6px; padding:3px 5px; min-height:30px; overflow:hidden; border-left:3px solid transparent; }
.c.has { background:var(--bg); border-left-color:var(--c); }
.c b { display:block; font-weight:600; color:var(--primary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.c small { display:block; color:var(--secondary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; font-size:.68rem; }
.c.cancel b { text-decoration:line-through; opacity:.6; }
.c.now { box-shadow:0 0 0 2px var(--primary-color); }
.c.free { background:rgba(67,160,71,.08); }
.tag { display:inline-block; font-style:normal; font-size:.64rem; font-weight:600; padding:0 5px; border-radius:7px; margin-top:1px; }
.tag.x { background:rgba(229,57,53,.15); color:var(--error-color, #c62828); }
.tag.s { background:rgba(251,140,0,.18); color:#e65100; }
.cols { display:grid; grid-template-columns:repeat(auto-fit, minmax(190px, 1fr)); gap:10px 16px; }
.cols .kid + .kid { margin-top:0; padding-top:0; border-top:0; }
.ls { display:flex; gap:9px; align-items:stretch; padding:3px 0; }
.ls.past { opacity:.45; }
.ls .bar { width:4px; border-radius:2px; flex:none; background:var(--c); }
.ls .tm { width:44px; flex:none; font-size:.78rem; line-height:1.25; color:var(--secondary-text-color); font-variant-numeric:tabular-nums; }
.ls .tm b { display:block; color:var(--primary-text-color); font-weight:600; }
.ls.now .tm b { color:var(--primary-color); }
.ls .tx { min-width:0; flex:1; }
.ls .su { font-size:.9rem; color:var(--primary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.ls.cancel .su { text-decoration:line-through; opacity:.6; }
.ls .mt { font-size:.74rem; color:var(--secondary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.brk { font-size:.7rem; color:var(--secondary-text-color); padding:1px 0 1px 13px; }
.nw { display:flex; align-items:center; gap:8px; padding:3px 0; font-size:.9rem; color:var(--primary-text-color); line-height:1.35; }
.nw + .nw { border-top:1px solid var(--divider-color, rgba(127,127,127,.2)); padding-top:6px; margin-top:3px; }
.nw .who { font-weight:700; display:inline-flex; align-items:center; gap:5px; white-space:nowrap; }
.nw .who i { width:9px; height:9px; border-radius:50%; display:inline-block; }
.nw .sj { font-weight:600; }
.nw .dim { color:var(--secondary-text-color); }
.empty { font-size:.85rem; color:var(--secondary-text-color); }
`;
const fkPack = (plan, day, subj, changes) => {
  const held = fkTcDay(plan, day, subj, changes).filter((l) => l.kind !== "cancel");
  if (!held.length) return [];
  const out = [], seen = new Set();
  held.forEach((l) => { const x = l.subject; if (x && x.note && !seen.has(x.id)) { seen.add(x.id); out.push(`${x.name}: ${x.note}`); } });
  const extra = String(((plan.bring || {})[(day.getDay() + 6) % 7]) || "").trim();
  if (extra) out.push(extra);
  return out;
};
const fkTcDay = (plan, day, subj, changes, week) => {
  const wd = (day.getDay() + 6) % 7;
  if (!plan || wd >= plan.days) return [];
  const cells = plan.lessons[week || ttWeekType(plan, day)] || {}, key = ymd(day), ch = {};
  (changes || []).forEach((c) => { if (c.plan === plan.id && c.date === key) ch[c.p] = c; });
  return plan.periods.map((per, i) => {
    const cell = cells[`${wd}-${i}`], c = ch[i], sub = c && c.kind === "sub";
    if (!cell && !sub) return null;
    const subject = subj.get(sub && c.s ? c.s : cell && cell.s) || null;
    if (!subject) return null;
    return { p: i, start: per.start, end: per.end, subject, orig: cell ? subj.get(cell.s) || null : null,
      room: (sub && c.r) || (cell && cell.r) || "", teacher: (cell && cell.t) || "", kind: c ? c.kind : null };
  }).filter(Boolean);
};

class FamilienkalenderTimetableCard extends HTMLElement {
  static getStubConfig() { return {}; }
  static getConfigElement() { return document.createElement("familienkalender-timetable-card-editor"); }
  setConfig(cfg) {
    this._cfg = { ...(cfg || {}) };
    if (this._hass && this.shadowRoot) this._load();
  }
  getCardSize() { return this._cfg && this._cfg.view === "now" ? 1 : 6; }
  getGridOptions() { return this._cfg && this._cfg.view === "week" ? { columns: 12, min_columns: 6, rows: "auto" } : { columns: 6, min_columns: 3, rows: "auto" }; }
  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    const lang = pickLang(this._cfg && this._cfg.language, hass);
    if (lang !== LANG) setLang(lang);
    if (first) this._init();
  }
  connectedCallback() { if (this._hass && !this._unsub) this._init(); }
  disconnectedCallback() {
    if (this._unsub) { try { Promise.resolve(this._unsub).then((u) => typeof u === "function" && u()); } catch (_) {} this._unsub = null; }
    clearInterval(this._tick); this._tick = null;
  }
  _init() {
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    if (this._unsub || !this._hass) return;
    try {
      this._unsub = this._hass.connection.subscribeMessage((msg) => {
        if (msg && msg.config_changed) this._users = null;
        this._load();
      }, { type: "familienkalender/subscribe" });
    } catch (_) { this._unsub = null; }
    clearInterval(this._tick);
    this._tick = setInterval(() => { if (ymd(fkNow()) !== this._dayKey) this._load(); else this._render(); }, 60000);
    this._load();
  }
  async _load() {
    if (!this._hass || !this.shadowRoot) return;
    const token = (this._tok = (this._tok || 0) + 1);
    const s = sow(fkNow()), e = addDays(s, 49);
    try {
      if (!this._users) this._users = ((await this._hass.callWS({ type: "familienkalender/config" })).users || []);
      const [tt, ev] = await Promise.all([
        this._hass.callWS({ type: "familienkalender/tt_get" }),
        this._hass.callWS({ type: "familienkalender/events", start: ymd(s), end: ymd(e) }),
      ]);
      if (token !== this._tok) return;
      this._dayKey = ymd(fkNow());
      this._tt = tt && Array.isArray(tt.plans) ? tt : { plans: [], subjects: [], changes: [] };
      this._hol = new Map((ev.holidays || []).map((h) => [h.date, h.name]));
      this._fer = (ev.school_holidays || []).map((f) => ({ ...f, _s: parseYmd(f.start), _e: addDays(parseYmd(f.end), 1) }));
      this._error = null;
    } catch (err) {
      if (token !== this._tok) return;
      this._error = T.loadFail;
    }
    this._render();
  }
  _free(day) {
    const h = this._hol && this._hol.get(ymd(day));
    if (h) return trName(h);
    const f = (this._fer || []).find((x) => x._s <= day && x._e > day);
    return f ? trName(f.name || "Ferien") : null;
  }
  _plans() {
    const want = [].concat(this._cfg.persons || []).filter((w) => w != null && String(w).trim()).map((w) => String(w).toLowerCase());
    const plans = (this._tt && this._tt.plans) || [];
    return (this._users || []).filter((u) => u.active !== false && (!want.length || want.includes(String(u.name).toLowerCase()) || want.includes(String(u.id).toLowerCase())))
      .map((u) => ({ u, plan: plans.find((p) => p.user === u.id) })).filter((x) => x.plan);
  }
  _schoolDay(plan, now, subj) {
    let d = sod(now);
    for (let k = 0; k < 42; k++, d = addDays(d, 1)) {
      if (this._free(d)) continue;
      const ls = fkTcDay(plan, d, subj, this._tt.changes);
      const real = ls.filter((l) => l.kind !== "cancel");
      if (!real.length) continue;
      if (k === 0 && ttMin(real[real.length - 1].end) <= now.getHours() * 60 + now.getMinutes()) continue;
      return { day: d, lessons: ls };
    }
    return null;
  }
  _dayLabel(d) {
    const base = sod(fkNow()), diff = Math.round((d - base) / 86400000);
    const loc = { de: "de-DE", en: "en-GB", hu: "hu-HU", es: "es-ES", fr: "fr-FR", it: "it-IT" }[LANG] || "en-GB";
    const date = new Intl.DateTimeFormat(loc, { weekday: "short", day: "numeric", month: "short" }).format(d);
    return [diff === 0 ? T.today : diff === 1 ? T.agTomorrow : new Intl.DateTimeFormat(loc, { weekday: "long" }).format(d), date];
  }
  _meta(l) {
    return [this._cfg.show_room !== false ? l.room : "", this._cfg.show_teacher === true ? l.teacher : ""].filter(Boolean).map(esc).join(" · ");
  }
  _kidHead(u, extra) {
    return `<div class="kh"><span class="kn"><i style="background:${esc(u.color)}"></i>${esc(fkUName(u))}</span>${extra || ""}</div>`;
  }
  _week(u, plan, subj, now) {
    let ws = sow(now);
    if ((now.getDay() + 6) % 7 >= plan.days) ws = addDays(ws, 7);
    const wk = ttWeekType(plan, ws), loc = { de: "de-DE", en: "en-GB", hu: "hu-HU", es: "es-ES", fr: "fr-FR", it: "it-IT" }[LANG] || "en-GB";
    const wdf = new Intl.DateTimeFormat(loc, { weekday: "short" }), nowM = now.getHours() * 60 + now.getMinutes(), today = ymd(now);
    const days = Array.from({ length: plan.days }, (_, i) => addDays(ws, i));
    const lessons = days.map((d) => fkTcDay(plan, d, subj, this._tt.changes));
    const lastP = Math.max(-1, ...lessons.flat().map((l) => l.p));
    let h = `<div class="grid" style="grid-template-columns:38px repeat(${plan.days}, minmax(0,1fr))"><div></div>`;
    days.forEach((d) => { h += `<div class="gh ${ymd(d) === today ? "today" : ""}">${esc(wdf.format(d))}</div>`; });
    for (let p = 0; p <= lastP; p++) {
      const per = plan.periods[p];
      h += `<div class="gp"><b>${p + 1}</b>${esc(per.start)}</div>`;
      days.forEach((d, i) => {
        const fr = this._free(d), l = lessons[i].find((x) => x.p === p);
        if (fr) { h += `<div class="c free"></div>`; return; }
        if (!l) { h += `<div class="c"></div>`; return; }
        const s = l.kind === "cancel" ? (l.orig || l.subject) : l.subject, meta = this._meta(l);
        const isNow = l.kind !== "cancel" && ymd(d) === today && ttMin(l.start) <= nowM && ttMin(l.end) > nowM;
        const tag = l.kind === "cancel" ? `<em class="tag x">${esc(T.ttCancel)}</em>` : l.kind === "sub" ? `<em class="tag s">${esc(T.ttSub)}</em>` : "";
        h += `<div class="c has ${l.kind || ""} ${isNow ? "now" : ""}" style="--c:${esc(s.color)};--bg:${rgba(s.color, 0.16)}" title="${esc(s.name)}"><b>${esc(s.name)}</b>${meta ? `<small>${meta}</small>` : ""}${tag}</div>`;
      });
    }
    h += `</div>`;
    const fr = days.map((d) => this._free(d)).find(Boolean);
    const chips = `${plan.ab ? `<span class="chip">${esc(T.ttWeekN(wk))}</span>` : ""}${fr ? `<span class="chip free">${esc(fr)}</span>` : ""}`;
    return `<div class="kid">${this._kidHead(u, chips)}${h}</div>`;
  }
  _today(u, plan, subj, now) {
    const sd = this._schoolDay(plan, now, subj);
    if (!sd) return `<div class="kid">${this._kidHead(u)}<div class="empty">${esc(fkTcTx().out)}</div></div>`;
    const [name, date] = this._dayLabel(sd.day), isToday = ymd(sd.day) === ymd(now), nowM = now.getHours() * 60 + now.getMinutes();
    let h = "";
    sd.lessons.forEach((l, i) => {
      if (i) { const g = ttMin(l.start) - ttMin(sd.lessons[i - 1].end); if (g >= 15) h += `<div class="brk">${esc(T.ttBreak(g))}</div>`; }
      const s = l.kind === "cancel" ? (l.orig || l.subject) : l.subject, meta = this._meta(l);
      const past = isToday && ttMin(l.end) <= nowM, run = isToday && l.kind !== "cancel" && ttMin(l.start) <= nowM && ttMin(l.end) > nowM;
      const tag = l.kind === "cancel" ? ` <em class="tag x">${esc(T.ttCancel)}</em>` : l.kind === "sub" ? ` <em class="tag s">${esc(T.ttSub)}</em>` : "";
      h += `<div class="ls ${l.kind || ""}${past ? " past" : ""}${run ? " now" : ""}" style="--c:${esc(s.color)}"><span class="bar"></span><span class="tm"><b>${esc(l.start)}</b>${esc(l.end)}</span><div class="tx"><div class="su">${esc(s.name)}${tag}</div>${meta ? `<div class="mt">${meta}</div>` : ""}</div></div>`;
    });
    const pk = this._cfg.show_packing !== false ? fkPack(plan, sd.day, subj, this._tt.changes) : [];
    const pack = pk.length ? `<div class="pk" title="${esc(T.pack)}">🎒 ${pk.map(esc).join(" · ")}</div>` : "";
    return `<div class="kid">${this._kidHead(u, `<span class="kd">${esc(name)} · ${esc(date)}</span>`)}${pack}${h}</div>`;
  }
  _now(u, plan, subj, now) {
    const tx = fkTcTx(), nowM = now.getHours() * 60 + now.getMinutes();
    const who = `<span class="who"><i style="background:${esc(u.color)}"></i>${esc(fkUName(u))}</span>`;
    const sd = this._schoolDay(plan, now, subj);
    if (!sd) return `<div class="nw">${who}<span class="dim">${esc(tx.out)}</span></div>`;
    const real = sd.lessons.filter((l) => l.kind !== "cancel");
    const room = (l) => (this._cfg.show_room !== false && l.room ? ` <span class="dim">${esc(l.room)}</span>` : "");
    const sj = (l) => `<span class="sj">${esc(l.subject.name)}</span>`;
    if (ymd(sd.day) === ymd(now)) {
      const cur = real.find((l) => ttMin(l.start) <= nowM && ttMin(l.end) > nowM);
      const nxt = real.find((l) => ttMin(l.start) > nowM);
      if (cur) return `<div class="nw">${who}<span>${esc(tx.now)} ${sj(cur)}${room(cur)} <span class="dim">${esc(tx.until)} ${esc(cur.end)}</span>${nxt ? ` · <span class="dim">${esc(tx.next)}</span> ${esc(nxt.subject.name)}` : ""}</span></div>`;
      if (nxt && real.some((l) => ttMin(l.end) <= nowM)) return `<div class="nw">${who}<span><span class="dim">${esc(tx.brk)} · ${esc(tx.then)}</span> ${sj(nxt)}${room(nxt)} <span class="dim">${esc(tx.from)} ${esc(nxt.start)}</span></span></div>`;
      if (nxt) return `<div class="nw">${who}<span><span class="dim">${esc(T.today)} ${esc(tx.from)} ${esc(nxt.start)}:</span> ${sj(nxt)}${room(nxt)}</span></div>`;
    }
    const f = real[0], [name] = this._dayLabel(sd.day);
    return `<div class="nw">${who}<span><span class="dim">${esc(tx.out)} · ${esc(name)} ${esc(tx.from)} ${esc(f.start)}:</span> ${sj(f)}${room(f)}</span></div>`;
  }
  _render() {
    if (!this.shadowRoot) return;
    const nav = String(this._cfg.navigation_path || "").trim();
    let html = this._cfg.title ? `<div class="ttl">${esc(this._cfg.title)}</div>` : "";
    if (this._error) html += `<div class="empty">${esc(this._error)}</div>`;
    else if (this._tt) {
      const kids = this._plans(), now = fkNow(), view = ["week", "today", "now"].includes(this._cfg.view) ? this._cfg.view : "today";
      const subj = new Map((this._tt.subjects || []).map((x) => [x.id, x]));
      if (!kids.length) html += `<div class="empty">${esc(fkTcTx().none)}</div>`;
      else if (view === "week") html += kids.map(({ u, plan }) => this._week(u, plan, subj, now)).join("");
      else if (view === "now") html += kids.map(({ u, plan }) => this._now(u, plan, subj, now)).join("");
      else html += `<div class="cols">${kids.map(({ u, plan }) => this._today(u, plan, subj, now)).join("")}</div>`;
    }
    this.shadowRoot.innerHTML = `<style>${FK_TC_CSS}</style><ha-card class="${nav ? "nav" : ""}">${html}</ha-card>`;
    if (nav) this.shadowRoot.querySelector("ha-card").addEventListener("click", () => {
      try { history.pushState(null, "", nav); } catch (_) { location.assign(nav); return; }
      window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
    });
  }
}
if (!customElements.get("familienkalender-timetable-card")) customElements.define("familienkalender-timetable-card", FamilienkalenderTimetableCard);

const FK_TC_DEFAULTS = { view: "today", show_room: true, show_teacher: false, show_packing: true };
class FamilienkalenderTimetableCardEditor extends HTMLElement {
  setConfig(cfg) { this._cfg = { ...(cfg || {}) }; this._render(); }
  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (this._form) this._form.hass = hass;
    if (first) this._loadUsers();
  }
  async _loadUsers() {
    try {
      const [cfg, tt] = await Promise.all([this._hass.callWS({ type: "familienkalender/config" }), this._hass.callWS({ type: "familienkalender/tt_get" })]);
      const ids = new Set(((tt && tt.plans) || []).map((p) => p.user));
      this._names = (cfg.users || []).filter((u) => u.active !== false && ids.has(u.id)).map((u) => u.name || u.id);
    } catch (_) { this._names = []; }
    this._render();
  }
  async _render() {
    if (!this._cfg) return;
    if (!customElements.get("ha-form")) {
      try { if (window.loadCardHelpers) await window.loadCardHelpers(); } catch (_) {}
      try { await Promise.race([customElements.whenDefined("ha-form"), new Promise((r) => setTimeout(r, 3000))]); } catch (_) {}
    }
    if (!this._form) {
      this._form = document.createElement("ha-form");
      this._form.addEventListener("value-changed", (ev) => this._changed(ev.detail.value || {}));
      this.appendChild(this._form);
    }
    const lang = pickLang(this._cfg.language, this._hass), tx = FK_TC_TX[lang] || FK_TC_TX.en;
    const names = [...new Set([...(this._names || []), ...[].concat(this._cfg.persons || []).map((w) => String(w == null ? "" : w).trim())])].filter(Boolean);
    this._form.hass = this._hass;
    this._form.schema = [
      { name: "title", selector: { text: {} } },
      { name: "view", selector: { select: { mode: "list", options: ["week", "today", "now"].map((v) => ({ value: v, label: tx.views[v] })) } } },
      { name: "persons", selector: { select: { multiple: true, mode: "list", options: names.map((n) => ({ value: n, label: n })) } } },
      { name: "show_room", selector: { boolean: {} } },
      { name: "show_teacher", selector: { boolean: {} } },
      { name: "show_packing", selector: { boolean: {} } },
      { name: "navigation_path", selector: { navigation: {} } },
    ];
    this._form.computeLabel = (s) => tx.lbl[s.name] || s.name;
    this._form.data = { ...FK_TC_DEFAULTS, ...this._cfg, persons: [].concat(this._cfg.persons || []).filter((w) => w != null && String(w).trim()) };
  }
  _changed(v) {
    const out = { ...this._cfg, ...v };
    for (const [k, d] of Object.entries(FK_TC_DEFAULTS)) if (out[k] === d) delete out[k];
    for (const k of ["title", "navigation_path"]) if (out[k] != null && !String(out[k]).trim()) delete out[k];
    if (Array.isArray(out.persons)) out.persons = out.persons.filter((w) => w != null && String(w).trim());
    if (Array.isArray(out.persons) && !out.persons.length) delete out.persons;
    this._cfg = out;
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: out }, bubbles: true, composed: true }));
  }
}
if (!customElements.get("familienkalender-timetable-card-editor")) customElements.define("familienkalender-timetable-card-editor", FamilienkalenderTimetableCardEditor);

const FK_CD_TX = {
  de: { name: "Familienplaner – Countdown", desc: "Wie lange noch? Tage bis zu ausgewählten Terminen", days: (n) => (n === 1 ? "Tag" : "Tage"), today: "Heute!", empty: "Keine Countdowns. Schalte im Termin „Als Countdown anzeigen“ ein.", lbl: { title: "Titel (optional)", persons: "Nur diese Personen (leer = alle)", max: "Höchstens so viele Countdowns", birthdays: "Auch die nächsten Geburts- & Festtage", navigation_path: "Antippen öffnet (Dashboard-Pfad, z. B. /familie)" } },
  en: { name: "Family planner – Countdown", desc: "How long to go? Days until selected events", days: (n) => (n === 1 ? "day" : "days"), today: "Today!", empty: "No countdowns. Switch on “Show as countdown” in an event.", lbl: { title: "Title (optional)", persons: "Only these people (empty = all)", max: "Show at most this many countdowns", birthdays: "Include the next birthdays & occasions", navigation_path: "Tap opens (dashboard path, e.g. /family)" } },
  hu: { name: "Családi tervező – Visszaszámlálás", desc: "Mennyi van még hátra? Napok a kiválasztott eseményekig", days: () => "nap", today: "Ma!", empty: "Nincs visszaszámlálás. Kapcsold be az eseményben a „Visszaszámlálásként mutatva” beállítást.", lbl: { title: "Cím (nem kötelező)", persons: "Csak ezek a személyek (üres = mind)", max: "Legfeljebb ennyi visszaszámlálás", birthdays: "A következő születésnapok és ünnepek is", navigation_path: "Koppintásra megnyílik (irányítópult útvonala, pl. /csalad)" } },
  es: { name: "Planificador familiar – Cuenta atrás", desc: "¿Cuánto falta? Días hasta los eventos elegidos", days: (n) => (n === 1 ? "día" : "días"), today: "¡Hoy!", empty: "No hay cuentas atrás. Activa «Mostrar como cuenta atrás» en un evento.", lbl: { title: "Título (opcional)", persons: "Solo estas personas (vacío = todas)", max: "Mostrar como máximo tantas cuentas atrás", birthdays: "Incluir los próximos cumpleaños y celebraciones", navigation_path: "Al tocar se abre (ruta del panel, p. ej. /familia)" } },
  fr: { name: "Planificateur familial – Compte à rebours", desc: "Encore combien de temps ? Jours jusqu'aux événements choisis", days: (n) => (n === 1 ? "jour" : "jours"), today: "Aujourd'hui !", empty: "Aucun compte à rebours. Activez « Afficher en compte à rebours » dans un événement.", lbl: { title: "Titre (facultatif)", persons: "Uniquement ces personnes (vide = toutes)", max: "Afficher au plus ce nombre de comptes à rebours", birthdays: "Inclure les prochains anniversaires et fêtes", navigation_path: "Un appui ouvre (chemin du tableau de bord, p. ex. /famille)" } },
  it: { name: "Pianificatore familiare – Conto alla rovescia", desc: "Quanto manca? Giorni agli eventi scelti", days: (n) => (n === 1 ? "giorno" : "giorni"), today: "Oggi!", empty: "Nessun conto alla rovescia. Attiva «Mostra come conto alla rovescia» in un evento.", lbl: { title: "Titolo (facoltativo)", persons: "Solo queste persone (vuoto = tutte)", max: "Mostra al massimo tanti conti alla rovescia", birthdays: "Includi i prossimi compleanni e ricorrenze", navigation_path: "Il tocco apre (percorso della plancia, es. /famiglia)" } },
};
const fkCdTx = () => FK_CD_TX[LANG] || FK_CD_TX.en;
const FK_CD_CSS = `
:host { display:block; }
ha-card { padding:12px 14px 10px; overflow:hidden; }
ha-card.nav { cursor:pointer; }
.ttl { font-size:1.05rem; font-weight:600; color:var(--primary-text-color); margin:0 0 8px; }
.cd { display:flex; align-items:center; gap:12px; padding:6px 0; }
.cd + .cd { border-top:1px solid var(--divider-color, rgba(127,127,127,.2)); }
.num { flex:none; min-width:58px; text-align:center; border-radius:10px; padding:5px 6px 4px; background:var(--bg); border-left:4px solid var(--c); }
.num b { display:block; font-size:1.45rem; line-height:1.1; font-weight:700; color:var(--primary-text-color); font-variant-numeric:tabular-nums; }
.num span { display:block; font-size:.7rem; color:var(--secondary-text-color); }
.num.now b { font-size:1.3rem; }
.tx { min-width:0; flex:1; }
.ti { font-size:.95rem; color:var(--primary-text-color); font-weight:600; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.dt { font-size:.8rem; color:var(--secondary-text-color); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.big .num { min-width:84px; padding:8px 8px 6px; }
.big .num b { font-size:2.2rem; }
.big .ti { font-size:1.1rem; white-space:normal; }
.empty { font-size:.85rem; color:var(--secondary-text-color); padding:2px 0; }
.err { font-size:.85rem; color:var(--error-color, #c62828); }
`;
class FamilienkalenderCountdownCard extends HTMLElement {
  static getStubConfig() { return {}; }
  static getConfigElement() { return document.createElement("familienkalender-countdown-card-editor"); }
  setConfig(cfg) {
    this._cfg = { ...(cfg || {}) };
    if (this._hass && this.shadowRoot) this._load();
  }
  getCardSize() { return 1 + this._max(); }
  getGridOptions() { return { columns: 6, min_columns: 3, rows: "auto" }; }
  _max() { return Math.min(10, Math.max(1, parseInt(this._cfg && this._cfg.max, 10) || 3)); }
  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    const lang = pickLang(this._cfg && this._cfg.language, hass);
    if (lang !== LANG) setLang(lang);
    if (first) this._init();
  }
  connectedCallback() { if (this._hass && !this._unsub) this._init(); }
  disconnectedCallback() {
    if (this._unsub) { try { Promise.resolve(this._unsub).then((u) => typeof u === "function" && u()); } catch (_) {} this._unsub = null; }
    clearInterval(this._tick); this._tick = null;
  }
  _init() {
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    if (this._unsub || !this._hass) return;
    try {
      this._unsub = this._hass.connection.subscribeMessage((msg) => {
        if (msg && msg.config_changed) this._users = null;
        if (!msg || !msg.tt) this._load();
      }, { type: "familienkalender/subscribe" });
    } catch (_) { this._unsub = null; }
    clearInterval(this._tick);
    this._tick = setInterval(() => { if (ymd(fkNow()) !== this._dayKey) this._load(); }, 60000);
    this._load();
  }
  async _load() {
    if (!this._hass || !this.shadowRoot) return;
    const token = (this._tok = (this._tok || 0) + 1);
    const s = sod(fkNow()), e = addDays(s, 367);
    try {
      if (!this._users) this._users = ((await this._hass.callWS({ type: "familienkalender/config" })).users || []);
      const res = await this._hass.callWS({ type: "familienkalender/events", start: ymd(s), end: ymd(e) });
      if (token !== this._tok) return;
      this._dayKey = ymd(s);
      this._events = (res.events || []).map((ev) => ({ ...ev, _s: ev.all_day ? parseYmd(ev.start) : new Date(ev.start) }));
      this._error = null;
    } catch (err) {
      if (token !== this._tok) return;
      this._error = T.loadFail;
    }
    this._render();
  }
  _items() {
    const base = sod(fkNow());
    const want = [].concat(this._cfg.persons || []).filter((w) => w != null && String(w).trim()).map((w) => String(w).toLowerCase());
    const ids = want.length ? new Set((this._users || []).filter((u) => want.includes(String(u.name).toLowerCase()) || want.includes(String(u.id).toLowerCase())).map((u) => u.id)) : null;
    const bday = this._cfg.birthdays === true, seen = new Set(), out = [];
    const list = (this._events || []).filter((ev) => (ev.countdown || (bday && (ev.birth_year || (ev.users || []).includes("fe")))) && sod(ev._s) >= base && (!ids || (ev.users || []).some((u) => ids.has(u))))
      .sort((a, b) => (a._s - b._s) || String(a.title).localeCompare(String(b.title)));
    for (const ev of list) {
      if (seen.has(ev.uid)) continue;
      seen.add(ev.uid);
      out.push({ ev, diff: Math.round((sod(ev._s) - base) / 86400000) });
      if (out.length >= this._max()) break;
    }
    return out;
  }
  _render() {
    if (!this.shadowRoot) return;
    const tx = fkCdTx(), nav = String(this._cfg.navigation_path || "").trim();
    const loc = { de: "de-DE", en: "en-GB", hu: "hu-HU", es: "es-ES", fr: "fr-FR", it: "it-IT" }[LANG] || "en-GB";
    const fmt = new Intl.DateTimeFormat(loc, { weekday: "short", day: "numeric", month: "short", year: "numeric" });
    const uMap = new Map((this._users || []).map((u) => [u.id, u]));
    let html = this._cfg.title ? `<div class="ttl">${esc(this._cfg.title)}</div>` : "";
    if (this._error) html += `<div class="err">${esc(this._error)}</div>`;
    else if (this._events) {
      const items = this._items();
      if (!items.length) html += `<div class="empty">${esc(tx.empty)}</div>`;
      const big = items.length === 1 ? " big" : "";
      for (const { ev, diff } of items) {
        const u = (ev.users || []).map((id) => uMap.get(id)).find(Boolean);
        const color = (u && u.color) || "#03a9f4";
        const bd = ev.birth_year || (ev.users || []).includes("fe");
        const title = (bd ? "🎂 " : "") + ev.title + (ev.age != null && ev.birth_year ? ` (${ev.age})` : "");
        const when = fmt.format(ev._s) + (ev.all_day ? "" : `, ${hm(ev._s)}${T.uhr || ""}`);
        const num = diff === 0 ? `<div class="num now" style="--c:${esc(color)};--bg:${rgba(color, 0.16)}"><b>🎉</b><span>${esc(tx.today)}</span></div>`
          : `<div class="num" style="--c:${esc(color)};--bg:${rgba(color, 0.16)}"><b>${diff}</b><span>${esc(tx.days(diff))}</span></div>`;
        html += `<div class="cd${big}">${num}<div class="tx"><div class="ti">${esc(title)}</div><div class="dt">${esc(when)}</div></div></div>`;
      }
    }
    this.shadowRoot.innerHTML = `<style>${FK_CD_CSS}</style><ha-card class="${nav ? "nav" : ""}">${html}</ha-card>`;
    if (nav) this.shadowRoot.querySelector("ha-card").addEventListener("click", () => {
      try { history.pushState(null, "", nav); } catch (_) { location.assign(nav); return; }
      window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
    });
  }
}
if (!customElements.get("familienkalender-countdown-card")) customElements.define("familienkalender-countdown-card", FamilienkalenderCountdownCard);
const FK_CD_DEFAULTS = { max: 3, birthdays: false };
class FamilienkalenderCountdownCardEditor extends HTMLElement {
  setConfig(cfg) { this._cfg = { ...(cfg || {}) }; this._render(); }
  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (this._form) this._form.hass = hass;
    if (first) this._loadUsers();
  }
  async _loadUsers() {
    try {
      const cfg = await this._hass.callWS({ type: "familienkalender/config" });
      this._users = (cfg.users || []).filter((u) => u.active !== false);
    } catch (_) { this._users = []; }
    this._render();
  }
  async _render() {
    if (!this._cfg) return;
    if (!customElements.get("ha-form")) {
      try { if (window.loadCardHelpers) await window.loadCardHelpers(); } catch (_) {}
      try { await Promise.race([customElements.whenDefined("ha-form"), new Promise((r) => setTimeout(r, 3000))]); } catch (_) {}
    }
    if (!this._form) {
      this._form = document.createElement("ha-form");
      this._form.addEventListener("value-changed", (ev) => this._changed(ev.detail.value || {}));
      this.appendChild(this._form);
    }
    const lang = pickLang(this._cfg.language, this._hass), tx = FK_CD_TX[lang] || FK_CD_TX.en, S = I18N[lang] || I18N.en;
    this._form.hass = this._hass;
    this._form.schema = [
      { name: "title", selector: { text: {} } },
      { name: "max", selector: { number: { min: 1, max: 10, step: 1, mode: "slider" } } },
      { name: "persons", selector: { select: { multiple: true, mode: "list", options: fkPersonOptions(this._users, S, this._cfg.persons) } } },
      { name: "birthdays", selector: { boolean: {} } },
      { name: "navigation_path", selector: { navigation: {} } },
    ];
    this._form.computeLabel = (s) => tx.lbl[s.name] || s.name;
    this._form.data = { ...FK_CD_DEFAULTS, ...this._cfg, persons: [].concat(this._cfg.persons || []).filter((w) => w != null && String(w).trim()) };
  }
  _changed(v) {
    const out = { ...this._cfg, ...v };
    if (out.max != null) out.max = Math.min(10, Math.max(1, parseInt(out.max, 10) || 3));
    for (const [k, d] of Object.entries(FK_CD_DEFAULTS)) if (out[k] === d) delete out[k];
    for (const k of ["title", "navigation_path"]) if (out[k] != null && !String(out[k]).trim()) delete out[k];
    if (Array.isArray(out.persons)) out.persons = out.persons.filter((w) => w != null && String(w).trim());
    if (Array.isArray(out.persons) && !out.persons.length) delete out.persons;
    this._cfg = out;
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: out }, bubbles: true, composed: true }));
  }
}
if (!customElements.get("familienkalender-countdown-card-editor")) customElements.define("familienkalender-countdown-card-editor", FamilienkalenderCountdownCardEditor);
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === "familienkalender-card")) {
  window.customCards.push({ type: "familienkalender-card", name: { de: "Familienplaner – Kalender & Stundenplan", hu: "Családi tervező – naptár és órarend", en: "Family planner – calendar & timetable", es: "Planificador familiar – calendario y horario escolar", fr: "Planificateur familial – calendrier et emploi du temps", it: "Pianificatore familiare – calendario e orario scolastico" }[pickLang(null, null)], description: { de: "Gemeinsamer Familienkalender – mit Stundenplänen für die Kinder", hu: "Közös családi naptár – órarendekkel a gyerekeknek", en: "Shared family calendar – with timetables for the kids", es: "Calendario familiar compartido, con horarios escolares para los niños", fr: "Calendrier familial partagé – avec les emplois du temps des enfants", it: "Calendario di famiglia condiviso – con gli orari scolastici dei bambini" }[pickLang(null, null)], preview: false });
  console.info(`%c FAMILIENKALENDER %c ${FK_CARD_VERSION} `, "background:#03a9f4;color:#fff;border-radius:3px 0 0 3px", "background:#555;color:#fff;border-radius:0 3px 3px 0");
}
if (!window.customCards.some((c) => c.type === "familienkalender-today-card")) {
  window.customCards.push({ type: "familienkalender-today-card", name: { de: "Familienplaner – Heute & Morgen", en: "Family planner – Today & tomorrow", hu: "Családi tervező – Ma és holnap", es: "Planificador familiar – Hoy y mañana", fr: "Planificateur familial – Aujourd'hui et demain", it: "Pianificatore familiare – Oggi e domani" }[pickLang(null, null)], description: { de: "Kompakte Übersicht der Termine von heute und morgen", en: "Compact overview of today's and tomorrow's events", hu: "A mai és a holnapi események tömör áttekintése", es: "Resumen compacto de los eventos de hoy y de mañana", fr: "Aperçu compact des événements d'aujourd'hui et de demain", it: "Panoramica compatta degli eventi di oggi e di domani" }[pickLang(null, null)], preview: true });
}
if (!window.customCards.some((c) => c.type === "familienkalender-countdown-card")) {
  window.customCards.push({ type: "familienkalender-countdown-card", name: (FK_CD_TX[pickLang(null, null)] || FK_CD_TX.en).name, description: (FK_CD_TX[pickLang(null, null)] || FK_CD_TX.en).desc, preview: true });
}
if (!window.customCards.some((c) => c.type === "familienkalender-timetable-card")) {
  window.customCards.push({ type: "familienkalender-timetable-card", name: { de: "Familienplaner – Stundenplan", en: "Family planner – Timetable", hu: "Családi tervező – Órarend", es: "Planificador familiar – Horario escolar", fr: "Planificateur familial – Emploi du temps", it: "Pianificatore familiare – Orario scolastico" }[pickLang(null, null)], description: { de: "Stundenplan eines oder mehrerer Kinder: Woche, heute oder jetzt", en: "Timetable of one or more children: week, today or now", hu: "Egy vagy több gyerek órarendje: hét, ma vagy most", es: "Horario de uno o varios niños: semana, hoy o ahora", fr: "Emploi du temps d'un ou plusieurs enfants : semaine, aujourd'hui ou maintenant", it: "Orario di uno o più bambini: settimana, oggi o adesso" }[pickLang(null, null)], preview: true });
}
})();
