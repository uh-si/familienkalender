"""Übersetzungen für Texte, die im Backend entstehen (Feiertags-/Ferien-Namen, Kalendername).

Feiertage und Schulferien kommen auf Deutsch (eigene Berechnung bzw. OpenHolidays-API)
und werden hier in die Anzeigesprache übersetzt. Dieselbe Tabelle steht in der Karte
(HOLIDAY_NAMES in familienkalender-card.js) – ein Test prüft, dass beide gleich sind.
Bei den landesweiten Feiertagen eines Landes steht in dessen Sprache der amtliche Name.
"""
from __future__ import annotations

LANGS = ("en", "hu", "es", "fr", "it")

# Deutsch → {Sprache: Name}
HOLIDAY_NAMES: dict[str, dict[str, str]] = {
    "Neujahr": {"en": "New Year's Day", "hu": "Újév", "es": "Año Nuevo", "fr": "Jour de l'an", "it": "Capodanno"},
    "Heilige Drei Könige": {"en": "Epiphany", "hu": "Vízkereszt", "es": "Epifanía del Señor", "fr": "Épiphanie", "it": "Epifania"},
    "Internationaler Frauentag": {"en": "International Women's Day", "hu": "Nemzetközi nőnap", "es": "Día Internacional de la Mujer",
                                  "fr": "Journée internationale des droits des femmes", "it": "Giornata internazionale della donna"},
    "Karfreitag": {"en": "Good Friday", "hu": "Nagypéntek", "es": "Viernes Santo", "fr": "Vendredi saint", "it": "Venerdì santo"},
    "Ostersonntag": {"en": "Easter Sunday", "hu": "Húsvétvasárnap", "es": "Domingo de Resurrección", "fr": "Dimanche de Pâques", "it": "Pasqua"},
    "Ostermontag": {"en": "Easter Monday", "hu": "Húsvéthétfő", "es": "Lunes de Pascua", "fr": "Lundi de Pâques", "it": "Lunedì dell'Angelo"},
    "Tag der Arbeit": {"en": "Labour Day", "hu": "A munka ünnepe", "es": "Fiesta del Trabajo", "fr": "Fête du travail", "it": "Festa del Lavoro"},
    "Christi Himmelfahrt": {"en": "Ascension Day", "hu": "Áldozócsütörtök", "es": "Ascensión del Señor", "fr": "Ascension", "it": "Ascensione"},
    "Pfingstsonntag": {"en": "Whit Sunday", "hu": "Pünkösdvasárnap", "es": "Domingo de Pentecostés", "fr": "Dimanche de Pentecôte", "it": "Pentecoste"},
    "Pfingstmontag": {"en": "Whit Monday", "hu": "Pünkösdhétfő", "es": "Lunes de Pentecostés", "fr": "Lundi de Pentecôte", "it": "Lunedì di Pentecoste"},
    "Fronleichnam": {"en": "Corpus Christi", "hu": "Úrnapja", "es": "Corpus Christi", "fr": "Fête-Dieu", "it": "Corpus Domini"},
    "Mariä Himmelfahrt": {"en": "Assumption Day", "hu": "Nagyboldogasszony", "es": "Asunción de la Virgen", "fr": "Assomption",
                          "it": "Ferragosto (Assunzione)"},
    "Weltkindertag": {"en": "World Children's Day", "hu": "Gyermekek világnapja", "es": "Día Mundial de la Infancia",
                      "fr": "Journée mondiale de l'enfance", "it": "Giornata mondiale dell'infanzia"},
    "Tag der Deutschen Einheit": {"en": "German Unity Day", "hu": "A német egység napja", "es": "Día de la Unidad Alemana",
                                  "fr": "Jour de l'Unité allemande", "it": "Giorno dell'Unità tedesca"},
    "Reformationstag": {"en": "Reformation Day", "hu": "A reformáció napja", "es": "Día de la Reforma", "fr": "Fête de la Réformation",
                        "it": "Festa della Riforma"},
    "Allerheiligen": {"en": "All Saints' Day", "hu": "Mindenszentek", "es": "Todos los Santos", "fr": "Toussaint", "it": "Ognissanti"},
    "Buß- und Bettag": {"en": "Day of Repentance and Prayer", "hu": "A bűnbánat és imádság napja", "es": "Día de Penitencia y Oración",
                        "fr": "Jour de pénitence et de prière", "it": "Giorno di penitenza e preghiera"},
    "Heiligabend": {"en": "Christmas Eve", "hu": "Szenteste", "es": "Nochebuena", "fr": "Veille de Noël", "it": "Vigilia di Natale"},
    "1. Weihnachtsfeiertag": {"en": "Christmas Day", "hu": "Karácsony", "es": "Navidad", "fr": "Noël", "it": "Natale"},
    "2. Weihnachtsfeiertag": {"en": "Boxing Day", "hu": "Karácsony másnapja", "es": "San Esteban", "fr": "Saint-Étienne", "it": "Santo Stefano"},
    # Spanien
    "Spanischer Nationalfeiertag": {"en": "National Day of Spain", "hu": "Spanyolország nemzeti ünnepe", "es": "Fiesta Nacional de España",
                                    "fr": "Fête nationale espagnole", "it": "Festa nazionale spagnola"},
    "Tag der Verfassung (Spanien)": {"en": "Constitution Day (Spain)", "hu": "A spanyol alkotmány napja", "es": "Día de la Constitución Española",
                                     "fr": "Jour de la Constitution espagnole", "it": "Giorno della Costituzione spagnola"},
    "Mariä Empfängnis": {"en": "Immaculate Conception", "hu": "Szeplőtelen fogantatás", "es": "Inmaculada Concepción",
                         "fr": "Immaculée Conception", "it": "Immacolata Concezione"},
    # Frankreich
    "Tag des Sieges 1945": {"en": "Victory in Europe Day", "hu": "A győzelem napja (1945)", "es": "Día de la Victoria de 1945",
                            "fr": "Victoire 1945", "it": "Anniversario della vittoria del 1945"},
    "Französischer Nationalfeiertag": {"en": "Bastille Day", "hu": "Francia nemzeti ünnep", "es": "Fiesta Nacional de Francia",
                                       "fr": "Fête nationale", "it": "Festa nazionale francese"},
    "Waffenstillstand 1918": {"en": "Armistice Day", "hu": "Az 1918-as fegyverszünet napja", "es": "Armisticio de 1918",
                              "fr": "Armistice 1918", "it": "Armistizio del 1918"},
    # Italien
    "Tag der Befreiung (Italien)": {"en": "Liberation Day (Italy)", "hu": "Az olasz felszabadulás ünnepe", "es": "Día de la Liberación (Italia)",
                                    "fr": "Fête de la Libération (Italie)", "it": "Festa della Liberazione"},
    "Tag der Republik (Italien)": {"en": "Republic Day (Italy)", "hu": "Az Olasz Köztársaság ünnepe", "es": "Fiesta de la República (Italia)",
                                   "fr": "Fête de la République (Italie)", "it": "Festa della Repubblica"},
    "Franz von Assisi": {"en": "St Francis of Assisi", "hu": "Assisi Szent Ferenc ünnepe", "es": "San Francisco de Asís",
                         "fr": "Saint François d'Assise", "it": "San Francesco d'Assisi"},
    # Ungarn
    "Ungarischer Nationalfeiertag (15. März)": {"en": "National Day (15 March)", "hu": "Nemzeti ünnep (március 15.)",
                                                "es": "Fiesta nacional húngara (15 de marzo)", "fr": "Fête nationale hongroise (15 mars)",
                                                "it": "Festa nazionale ungherese (15 marzo)"},
    "Staatsgründungsfeiertag (Ungarn)": {"en": "State Foundation Day (Hungary)", "hu": "Az államalapítás ünnepe",
                                         "es": "Fiesta de la Fundación del Estado (Hungría)", "fr": "Fête de la fondation de l'État hongrois",
                                         "it": "Festa della fondazione dello Stato ungherese"},
    "Ungarischer Nationalfeiertag (23. Oktober)": {"en": "National Day (23 October)", "hu": "Nemzeti ünnep (október 23.)",
                                                   "es": "Fiesta nacional húngara (23 de octubre)", "fr": "Fête nationale hongroise (23 octobre)",
                                                   "it": "Festa nazionale ungherese (23 ottobre)"},
    # Österreich und Schweiz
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
    # Schulferien (OpenHolidays API: Deutschland, Österreich, Schweiz)
    "Winterferien": {"en": "Winter holidays", "hu": "Téli szünet", "es": "Vacaciones de invierno", "fr": "Vacances d'hiver", "it": "Vacanze invernali"},
    "Frühjahrsferien": {"en": "Spring holidays", "hu": "Tavaszi szünet", "es": "Vacaciones de primavera", "fr": "Vacances de printemps",
                        "it": "Vacanze di primavera"},
    "Faschingsferien": {"en": "Carnival holidays", "hu": "Farsangi szünet", "es": "Vacaciones de Carnaval", "fr": "Vacances de carnaval",
                        "it": "Vacanze di Carnevale"},
    "Fastnachtsferien": {"en": "Carnival holidays", "hu": "Farsangi szünet", "es": "Vacaciones de Carnaval", "fr": "Vacances de carnaval",
                         "it": "Vacanze di Carnevale"},
    "Osterferien": {"en": "Easter holidays", "hu": "Tavaszi (húsvéti) szünet", "es": "Vacaciones de Semana Santa", "fr": "Vacances de Pâques",
                    "it": "Vacanze di Pasqua"},
    "Pfingstferien": {"en": "Whitsun holidays", "hu": "Pünkösdi szünet", "es": "Vacaciones de Pentecostés", "fr": "Vacances de Pentecôte",
                      "it": "Vacanze di Pentecoste"},
    "Himmelfahrtsferien": {"en": "Ascension holidays", "hu": "Áldozócsütörtöki szünet", "es": "Vacaciones de la Ascensión",
                           "fr": "Vacances de l'Ascension", "it": "Vacanze dell'Ascensione"},
    "Sommerferien": {"en": "Summer holidays", "hu": "Nyári szünet", "es": "Vacaciones de verano", "fr": "Vacances d'été", "it": "Vacanze estive"},
    "Herbstferien": {"en": "Autumn holidays", "hu": "Őszi szünet", "es": "Vacaciones de otoño", "fr": "Vacances d'automne", "it": "Vacanze autunnali"},
    "Weihnachtsferien": {"en": "Christmas holidays", "hu": "Téli (karácsonyi) szünet", "es": "Vacaciones de Navidad", "fr": "Vacances de Noël",
                         "it": "Vacanze di Natale"},
    "Beweglicher Ferientag": {"en": "Flexible school holiday", "hu": "Változó szünnap", "es": "Día no lectivo variable",
                              "fr": "Jour de congé mobile", "it": "Giorno di vacanza mobile"},
    "Bewegliche Ferientage": {"en": "Flexible school holidays", "hu": "Változó szünnapok", "es": "Días no lectivos variables",
                              "fr": "Jours de congé mobiles", "it": "Giorni di vacanza mobili"},
    "Unterrichtsfreier Tag": {"en": "No-school day", "hu": "Tanítási szünnap", "es": "Día sin clases", "fr": "Jour sans classe",
                              "it": "Giorno senza lezioni"},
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
}

CALENDAR_NAME = {"de": "Familienkalender", "en": "Family calendar", "hu": "Családi naptár",
                 "es": "Calendario familiar", "fr": "Calendrier familial", "it": "Calendario di famiglia"}


def tr_name(name: str, lang: str | None) -> str:
    """Feiertags-/Ferien-Namen übersetzen; unbekannte Ferien-Namen erhalten einen allgemeinen Namen."""
    lang = (lang or "de")[:2].lower()
    if lang not in LANGS or not name:
        return name
    if name in HOLIDAY_NAMES:
        return HOLIDAY_NAMES[name][lang]
    # längster passender Anfang zuerst (z. B. „Herbstferien Bayern“)
    for key in sorted(HOLIDAY_NAMES, key=len, reverse=True):
        if name.startswith(key):
            return HOLIDAY_NAMES[key][lang] + name[len(key):]
    low = name.lower()
    if "ferientag" in low:
        return HOLIDAY_NAMES["Beweglicher Ferientag"][lang]
    if "ferien" in low:
        return HOLIDAY_NAMES["Ferien"][lang]
    if "unterrichtsfrei" in low:
        return HOLIDAY_NAMES["Unterrichtsfreier Tag"][lang]
    return name
