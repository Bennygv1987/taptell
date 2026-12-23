# Szene „solar“

Selbst modelliert in Blender 5.2 (Python), keine fremden Modelle oder Bilder.

1. Rendern (etwa 7 Minuten, alle Bilder nach `raw/`, nicht einchecken): `Blender -b --factory-startup -P src/scenes/solar/batch.py`
2. Aufbereiten mit dem Python aus Blender (braucht numpy und ffmpeg): `python3 -I src/scenes/solar/post.py src/scenes/solar/raw/ assets/scenes/solar/`
3. Den Inhalt von `assets/scenes/solar/szene.json` in `FP.SC.solar.pts` in `src/player.js` eintragen, die Datei löschen, `python3 src/build.py`.

Namen: `d-<dach>-<module>` Tag, `ld-…` dasselbe klein für die Fahrt des Reglers, `n-…` Abend, `l-<dach>-<raum>` nur das Licht eines Raums (wird addiert), `bd/bn` Speicher, `cd/cn/cl` Auto und Scheinwerfer, `w1/w2` Wolken, `s-…` Standbilder je Seite.
