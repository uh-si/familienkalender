# Österreich (Bundesländer) und Schweiz (Kantone) – Namen je Sprache für die Auswahl „Land / Bundesland / Kanton“
# Schlüssel wie in holidays_de.AT_STATES / CH_CANTONS (klein geschrieben, wie die Auswahlwerte)
LANGS = ("de", "en", "hu", "es", "fr", "it")
COUNTRY = {
    "at": {"de": "Österreich", "en": "Austria", "hu": "Ausztria", "es": "Austria", "fr": "Autriche", "it": "Austria"},
    "ch": {"de": "Schweiz", "en": "Switzerland", "hu": "Svájc", "es": "Suiza", "fr": "Suisse", "it": "Svizzera"},
}
_AT = {  # de, en, hu, es, fr, it
    "at-1": ("Burgenland", "Burgenland", "Burgenland", "Burgenland", "Burgenland", "Burgenland"),
    "at-2": ("Kärnten", "Carinthia", "Karintia", "Carintia", "Carinthie", "Carinzia"),
    "at-3": ("Niederösterreich", "Lower Austria", "Alsó-Ausztria", "Baja Austria", "Basse-Autriche", "Bassa Austria"),
    "at-4": ("Oberösterreich", "Upper Austria", "Felső-Ausztria", "Alta Austria", "Haute-Autriche", "Alta Austria"),
    "at-5": ("Salzburg", "Salzburg", "Salzburg", "Salzburgo", "Salzbourg", "Salisburgo"),
    "at-6": ("Steiermark", "Styria", "Stájerország", "Estiria", "Styrie", "Stiria"),
    "at-7": ("Tirol", "Tyrol", "Tirol", "Tirol", "Tyrol", "Tirolo"),
    "at-8": ("Vorarlberg", "Vorarlberg", "Vorarlberg", "Vorarlberg", "Vorarlberg", "Vorarlberg"),
    "at-9": ("Wien", "Vienna", "Bécs", "Viena", "Vienne", "Vienna"),
}
_CH = {  # de, en, hu, es, fr, it
    "ch-ag": ("Aargau", "Aargau", "Aargau", "Argovia", "Argovie", "Argovia"),
    "ch-ai": ("Appenzell Innerrhoden", "Appenzell Innerrhoden", "Appenzell Innerrhoden", "Appenzell Rodas Interiores",
              "Appenzell Rhodes-Intérieures", "Appenzello Interno"),
    "ch-ar": ("Appenzell Ausserrhoden", "Appenzell Ausserrhoden", "Appenzell Ausserrhoden", "Appenzell Rodas Exteriores",
              "Appenzell Rhodes-Extérieures", "Appenzello Esterno"),
    "ch-be": ("Bern", "Bern", "Bern", "Berna", "Berne", "Berna"),
    "ch-bl": ("Basel-Landschaft", "Basel-Landschaft", "Bázel-Vidék", "Basilea-Campiña", "Bâle-Campagne", "Basilea Campagna"),
    "ch-bs": ("Basel-Stadt", "Basel-Stadt", "Bázel-Város", "Basilea-Ciudad", "Bâle-Ville", "Basilea Città"),
    "ch-fr": ("Freiburg", "Fribourg", "Fribourg", "Friburgo", "Fribourg", "Friburgo"),
    "ch-ge": ("Genf", "Geneva", "Genf", "Ginebra", "Genève", "Ginevra"),
    "ch-gl": ("Glarus", "Glarus", "Glarus", "Glaris", "Glaris", "Glarona"),
    "ch-gr": ("Graubünden", "Graubünden", "Graubünden", "Grisones", "Grisons", "Grigioni"),
    "ch-ju": ("Jura", "Jura", "Jura", "Jura", "Jura", "Giura"),
    "ch-lu": ("Luzern", "Lucerne", "Luzern", "Lucerna", "Lucerne", "Lucerna"),
    "ch-ne": ("Neuenburg", "Neuchâtel", "Neuchâtel", "Neuchâtel", "Neuchâtel", "Neuchâtel"),
    "ch-nw": ("Nidwalden", "Nidwalden", "Nidwalden", "Nidwalden", "Nidwald", "Nidvaldo"),
    "ch-ow": ("Obwalden", "Obwalden", "Obwalden", "Obwalden", "Obwald", "Obvaldo"),
    "ch-sg": ("St. Gallen", "St. Gallen", "St. Gallen", "San Galo", "Saint-Gall", "San Gallo"),
    "ch-sh": ("Schaffhausen", "Schaffhausen", "Schaffhausen", "Schaffhausen", "Schaffhouse", "Sciaffusa"),
    "ch-so": ("Solothurn", "Solothurn", "Solothurn", "Soleura", "Soleure", "Soletta"),
    "ch-sz": ("Schwyz", "Schwyz", "Schwyz", "Schwyz", "Schwytz", "Svitto"),
    "ch-tg": ("Thurgau", "Thurgau", "Thurgau", "Turgovia", "Thurgovie", "Turgovia"),
    "ch-ti": ("Tessin", "Ticino", "Ticino", "Tesino", "Tessin", "Ticino"),
    "ch-ur": ("Uri", "Uri", "Uri", "Uri", "Uri", "Uri"),
    "ch-vd": ("Waadt", "Vaud", "Vaud", "Vaud", "Vaud", "Vaud"),
    "ch-vs": ("Wallis", "Valais", "Valais", "Valais", "Valais", "Vallese"),
    "ch-zg": ("Zug", "Zug", "Zug", "Zug", "Zoug", "Zugo"),
    "ch-zh": ("Zürich", "Zurich", "Zürich", "Zúrich", "Zurich", "Zurigo"),
}


def options(lang: str) -> dict[str, str]:
    """Auswahltexte „Österreich – Wien“, „Schweiz – Zürich“ in der Reihenfolge der Auswahl (deutsche Namen)."""
    i = LANGS.index(lang)
    out: dict[str, str] = {}
    for country, table in (("at", _AT), ("ch", _CH)):
        for k in sorted(table, key=lambda k: table[k][0]):
            out[k] = f"{COUNTRY[country][lang]} – {table[k][i]}"
    return out


def order() -> list[str]:
    return list(options("de"))
