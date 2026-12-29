# Social Media für TapTell

Ablauf: Thema → `social/<id>/beitrag.json` → `bauen.py` → Bilder ansehen → `planen.py entwurf` → Nutzer sieht ihn → `planen.py termin`. Senden erledigt der Server (`supabase/social.sql`, Edge Function `social-post`). `social/` bleibt lokal.

## Werkzeuge

| Befehl | Zweck |
|---|---|
| `python3 src/social/bauen.py <id> …` | prüft Texte und baut `1.jpg …` und `uebersicht.png` (`<id>:3` nur Folie 3) |
| `python3 src/social/ansichten.py <slug>` | Bogen mit allen Seiten eines veröffentlichten Funnels: `social/ansichten/<slug>.png` |
| `python3 src/social/ansichten.py <slug> 2=4 3` | einzelne Seiten, auf Seite 2 ist die 4. Antwort gewählt |
| `python3 src/social/planen.py stand` | was ist geplant, was ist raus, ist die Automatik an |
| `python3 src/social/planen.py` | alle weiteren Befehle |
| `~/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P src/social/motive.py -- [--klein] <name>` | 3D-Motiv rendern, mit `--klein` zum Probieren |

## beitrag.json

`id` (= Ordnername), `thema`, `folien`, `text` (Bildunterschrift), `hashtags` (höchstens 5), optional `kanaele` (`["instagram"]`), `spaeter` (Grund; sperrt das Einplanen).

Jede Folie: `art`, `headline`, `alt`, optional `sub` und `groesse` (Schriftgröße, sonst 88 bzw. 76). In Texten: `|` = Umbruch, `**Wort**` = violett.

| art | weitere Felder |
|---|---|
| `faecher` | `ansichten`: drei Namen aus `social/ansichten` (links, Mitte, rechts) |
| `ansicht` | `ansicht`: ein Name; `hoch`: um so viele Pixel nach oben gescrollt |
| `motiv` | `bild`: Motivname; `breite` (1000), `versatz` (nach unten) |
| `szene` | `bild`: Pfad zu einem freigestellten 3D-Bild; `breite` (1020), `versatz` |
| `handy` | `frage`, `optionen`, `gewaehlt`, `raster`, `hinweis`, `bild`, `farbe`, `fortschritt`: gezeichnete Beispiel-Frage |
| `karte` | `titel`, `marke`, `zeilen` [[links, rechts]] |
| `formular` | `felder` |
| `liste` | `punkte` [[Text, Zusatz]] |
| `vergleich` | `links` / `rechts` {titel, punkte} |
| `schluss` | nur Headline und `sub`, dazu Logo und taptell.de |

Motive: klemmbrett, aufsteller, umschlag, glocke, blase, uhr, trichter, kalender. Neues Motiv: Funktion `m_<name>()` in `motive.py`.

Kunden: `social/kunden.json` (nur lokal) mit `frei` und `gesperrt`. Gesperrte Namen lässt `bauen.py` nicht durch.

## Einmal einrichten

1. Secrets in Supabase (Edge Functions → Secrets): `META_SOCIAL_TOKEN` (Token eines Systemnutzers ohne Ablauf) und `META_SOCIAL_PAGE_ID` (Nummer der Facebook-Seite). Trägt der Nutzer selbst ein.
2. `planen.py pruefen` zeigt Seite und Instagram-Konto. Der Nutzer bestätigt, dass es die richtigen sind.
3. `planen.py bestaetigen <seite> <instagram>`, dann `planen.py probe <id>` (veröffentlicht nichts).
4. `planen.py an` erst nach ausdrücklichem OK.

Rechte des Tokens: `instagram_basic`, `instagram_content_publish`, `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`.
