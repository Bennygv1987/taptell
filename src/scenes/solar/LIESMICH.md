# Szene „solar“

Selbst modelliert in Blender 5.2 (Python), keine fremden Modelle oder Bilder.

1. Rendern (etwa 7 Minuten, alle Bilder nach `raw/`, nicht einchecken): `Blender -b --factory-startup -P src/scenes/solar/batch.py`
2. Aufbereiten mit dem Python aus Blender (braucht numpy und ffmpeg): `python3 -I src/scenes/solar/post.py src/scenes/solar/raw/ assets/scenes/solar/`
3. Den Inhalt von `assets/scenes/solar/szene.json` in `FP.SC.solar.pts` in `src/player.js` eintragen, die Datei löschen, `python3 src/build.py`.

Namen: `d-<dach>-<module>` Tag, `ld-…` dasselbe klein für die Fahrt des Reglers, `n-…` Abend, `l-<dach>-<raum>` nur das Licht eines Raums (wird addiert), `bd/bn` Speicher, `cd/cn/cl` Auto und Scheinwerfer, `w1/w2` Wolken, `s-…` Standbilder je Seite.

## Kamerafahrt für taptell.de/immersive-funnels

1. Rendern, etwa 10 Minuten: `Blender -b --factory-startup -P src/scenes/solar/film.py -- quer 121 1600 64 <ordner>/q` und `… -- hoch 91 810 64 <ordner>/h`
2. Aufbereiten mit dem Python aus Blender: `python3 -I filmpost.py <ordner>/q assets/immersive q 121 66` und `… <ordner>/h assets/immersive h 91 64`

Die Bilder sind freigestellt, den Himmel zeichnet der Browser. Zeitpunkte (Module, Licht, Speicher, Auto) stehen in `film.py` und müssen zu `landing/immersive.js` passen.

## Fertige Beigaben

`sh`, `shn` (Schatten Tag/Nacht), `ray` (Sonnenstrahlen), `w1h`, `w2h` (Wolken) entstehen aus `zusatz.js` in der Browser-Konsole. Sie ersetzen Filter und Masken, die Handys sonst in jedem Bild neu rechnen müssten.
