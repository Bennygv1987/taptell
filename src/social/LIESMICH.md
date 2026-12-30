# Social Media für TapTell

**Stil** (Vorgabe des Nutzers, 29.12.2026): Apple-artig, viel Weiß, ruhig. Einzelne, echt wirkende 3D-Objekte aus `objekte3d.py` (Weiß, Aluminium, Chrom, Glas, etwas Eiche, Violett nur als kleiner Akzent), dahinter höchstens der ganz leichte farbige Dunst aus dem Header der Startseite. Keine bunten Gründe, keine Spielzeug-Formen, keine Szenen: Das war ihm „zu kindisch“. Auch die einfachen weißen Körper aus `motive.py` nicht mehr verwenden. Das Objekt zeigt immer das, wovon der Beitrag handelt.

Ablauf: Thema → `social/<id>/beitrag.json` → `bauen.py` → Bilder ansehen → `planen.py entwurf` → `planen.py termin` → Freigabe durch den Nutzer im Dashboard (Menüpunkt „Social Media“). Senden erledigt der Server (`supabase/social.sql`, Edge Function `social-post`). `social/` bleibt lokal.

## Freigabe

Ein Termin allein postet nichts: Der Server nimmt nur Beiträge mit Freigabe (`approved_at`). Freigeben kann der Admin im Dashboard, einzeln oder je Monat; `planen.py freigeben` nur auf ausdrücklichen Wunsch des Nutzers. Wird Text, Bild oder Video danach geändert, ist die Freigabe weg. Steht in den nächsten vier Tagen etwas ohne Freigabe an, meldet sich der Server einmal. Was am Termin nicht freigegeben ist, wird „verpasst“ und nie nachgeholt.

## Werkzeuge

| Befehl | Zweck |
|---|---|
| `python3 src/social/bauen.py <id> …` | prüft Texte und baut `1.jpg …` und `uebersicht.png` (`<id>:3` nur Folie 3) |
| `python3 src/social/ansichten.py <slug>` | Bogen mit allen Seiten eines veröffentlichten Funnels: `social/ansichten/<slug>.png` |
| `python3 src/social/ansichten.py <slug> 2=4 3` | einzelne Seiten, auf Seite 2 ist die 4. Antwort gewählt |
| `python3 src/social/planen.py stand` | was ist geplant, was ist raus, ist die Automatik an |
| `python3 src/social/planen.py` | alle weiteren Befehle |
| `~/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P src/social/motive.py -- [--klein] <name>` | 3D-Motiv rendern, mit `--klein` zum Probieren (alter Stil, nicht mehr verwenden) |
| `python3 src/social/objekte3d.py`, dann `… Blender -b --factory-startup -P src/social/objekte3d.py -- [--klein] <name>` | bedruckte Flächen mit echtem QR-Code bauen, dann Objekt rendern: `motive/o-<name>.webp` (freigestellt) |

## Reels

`social/<id>/film.json` (Ablauf) und `beitrag.json` mit `id`, `thema`, `alt`, `text`, `hashtags` statt `folien`. `node src/social/film.mjs <id> 0 2 3.5` liefert Standbilder (`probe.jpg`), ohne Zeiten das fertige `reel.mp4` samt `titel.jpg`. Danach wie immer `planen.py entwurf`.

Vorlagen (`vorlage` in `film.json`): ohne Angabe `film.html` (Formular gegen Konfigurator), `chat` (`film-chat.html`: Nachrichten werden zur Anfrage; `blasen` [[l|r, Text, Zeit]], `schritte` [{t, frage, optionen, wahl}]), `abend` (`film-abend.html`: Nacht, Kartenstapel, Morgen; `brief`, `uhr`). Gemeinsames steht in `film-teile.*`. `klang`: `hell` oder `tief`. Für neue Reels lieber eine neue Vorlage als dieselbe noch einmal, sonst wirken sie wie vom Band.

Weitere Vorlagen: `tisch` (Code am Objekt scannen, tippen, das Handy dreht sich zum Betrieb; `objekt`, `code` [x, y, Größe] als Anteil am Bild, `schritte` mit `sterne` oder `optionen`/`wahl`, `tag`, `uhr`, `meldung`), `objekte` (3D-Objekte in `szenen` [{bild, von, bis, art: fall|schub|pendel|tauch, weg: ''|kipp|rein, punkt}], dann die Karte), `angebot` (Antworten fliegen als Positionen aufs Blatt, `schritte[].position`, `uhr` [von, bis] in Minuten). `klang`: hell, tief, weich, klar. `dunst`: blau, warm, gelb.

`film.json`: `dauer`, `zeiten` {weg, handy, karte, ende}, `texte` [{text, von, bis}], `formular` (Felder), `schritte` [{ansicht, t, tipp: [x, y], kachel: [x, y, breite, höhe]}] in Punkten der 390 breiten Ansicht, `karte` {titel, marke, zeilen}, `ende`. Tipper auf ganze oder halbe Sekunden legen, der Takt hat 120 Schläge. Je Schritt braucht es die Ansicht mit und ohne Auswahl (`ansichten.py … --ohne`). Text bleibt zwischen 270 und 1500 Pixel Höhe, darüber und darunter liegt die Oberfläche von Instagram. Der Ton (`ton.mjs`) ist selbst erzeugt, keine fremde Musik.

## beitrag.json

`id` (= Ordnername), `thema`, `folien`, `text` (Bildunterschrift), `hashtags` (höchstens 5), optional `kanaele` (`["instagram"]`), `spaeter` (Grund; sperrt das Einplanen).

Jede Folie: `art`, `headline`, `alt`, optional `sub` und `groesse` (Schriftgröße, sonst 88 bzw. 76). In Texten: `|` = Umbruch, `**Wort**` = violett.

| art | weitere Felder |
|---|---|
| `objekt` | `bild`: aufsteller, schild, fenster, kalender, massband, hahn, bus, bauzaun, rechnung, karte, wanne, gedeck, buegel, schluessel, stuhl, aushang, helm, sofa, angebot, zettel, krawatte, eier, fax, neujahr, fruehling (oder drei davon als Liste nebeneinander), `dunst`: blau (Standard), warm, gelb, dazu `breite`, `versatz` |
| `faecher` | `ansichten`: drei Namen aus `social/ansichten` (links, Mitte, rechts) |
| `ansicht` | `ansicht`: ein Name; `hoch`: um so viele Pixel nach oben gescrollt |
| `motiv` | `bild`: Motivname; `breite` (1000), `versatz` (nach unten) |
| `szene` | `bild`: Pfad zu einem freigestellten 3D-Bild; `breite` (1020), `versatz` |
| `handy` | `frage`, `optionen`, `gewaehlt`, `raster`, `hinweis`, `bild`, `farbe`, `fortschritt`: gezeichnete Beispiel-Frage |
| `karte` | `titel`, `marke`, `zeilen` [[links, rechts]] |
| `formular` | `felder` |
| `liste` | `punkte` [[Text, Zusatz]] |
| `vergleich` | `links` / `rechts` {titel, punkte} |
| `duo` | `felder`, `ansicht`: Formular und Funnel nebeneinander |
| `chat` | `blasen` [[l oder r, Text]] |
| `zahl` | `zahl`, `einheit` |
| `meldung` | Sperrbildschirm: `tag`, `uhr`, `meldungen` [[Titel, Text]], `licht` nacht oder morgen |
| `brief` | `zeilen` |
| `stapel` | `karten`, optional `zeichen` (statt 1, 2, 3) |
| `ersetzen` | `nr` („1 von 5“), `alt_satz` (durchgestrichen), `neu`; ohne Headline |
| `angebot` | Angebotsblatt ohne Preise: `betreff`, `positionen` |
| `schluss` | nur Headline und `sub`, dazu Logo und taptell.de |

Motive: klemmbrett, aufsteller, umschlag, glocke, blase, uhr, trichter, kalender. Neues Motiv: Funktion `m_<name>()` in `motive.py`.

Dazu je Folie `grund: "violett"` und bei `ansicht` `tief` (Handy weiter unten). Neutrale Beispiel-Funnels ohne Kunden: `ansichten.py bsp-k | bsp-b | bsp-f` (Konfigurator, Bewerbung, Feedback).

## Anzeigen

Beiträge mit `anzeige` {titel, zeile, knopf, link, ziel} sind Anzeigen: `text` ist der primäre Text, keine Hashtags. `bauen.py` baut dazu `story.jpg` (9:16, Schutzzonen frei). Für Video-Anzeigen `film_von: "<reel-id>"` und `alt` statt `folien`. `planen.py entwurf` legt sie im Dashboard unter „Anzeigen für Meta“ ab; einplanen lassen sie sich nicht, das sperrt die Datenbank. Nur neutrale Beispiele, keine Kunden, keine Preise, keine Erfolgszahlen. Der Link trägt `utm_content=<id>`, damit man sieht, welche Anzeige etwas bringt.

Kunden: `social/kunden.json` (nur lokal) mit `frei` und `gesperrt`. Gesperrte Namen lässt `bauen.py` nicht durch.

## Einmal einrichten

1. Secrets in Supabase (Edge Functions → Secrets): `META_SOCIAL_TOKEN` (Token eines Systemnutzers ohne Ablauf) und `META_SOCIAL_PAGE_ID` (Nummer der Facebook-Seite). Trägt der Nutzer selbst ein.
2. `planen.py pruefen` zeigt Seite und Instagram-Konto. Der Nutzer bestätigt, dass es die richtigen sind.
3. `planen.py bestaetigen <seite> <instagram>`, dann `planen.py probe <id>` (veröffentlicht nichts).
4. `planen.py an` erst nach ausdrücklichem OK.

Rechte des Tokens: `instagram_basic`, `instagram_content_publish`, `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`.
