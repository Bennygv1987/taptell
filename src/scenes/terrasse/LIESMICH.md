# Szene „terrasse“

Selbst modelliert in Blender 5.2 (Python), keine fremden Modelle oder Bilder. Kamera, Licht, Bodenplatte und Helfer kommen aus `../solar/` (`scene.py`, `extra.py`), Änderungen dort wirken also auch hier.

1. Rendern (etwa 5 Minuten, nach `raw/`, nicht einchecken): `Blender -b --factory-startup -P src/scenes/terrasse/batch.py`. Schnell und grob: `-- probe`, nur einzelne Teile: `-- nur schirm,m1`. Übersicht aller Teile: `probe.py`.
2. Aufbereiten mit dem Python aus Blender (braucht numpy und ffmpeg): `python3 -I src/scenes/terrasse/post.py src/scenes/terrasse/raw/ assets/scenes/terrasse/`
3. Den Inhalt von `assets/scenes/terrasse/szene.json` in `FP.SC.terrasse.pts` in `src/player.js` eintragen, die Datei löschen, `python3 src/build.py`.
4. Standbilder `s-start`, `s-glas` (Start mit Glasdach, Seitenzustand `glas`), `s-tbo`, `s-tgr`, `s-tex` sind Aufnahmen der Leinwand (960 px breit): nach Änderungen am Modell neu aufnehmen.

Namen: `-d` Tag, `-n` Abend; `b` Haus und Garten, `alt`/`neu`/`wiese` Untergrund, `uk` Unterkonstruktion, `deck`/`front`/`stufe` je Belag, `m1` Esstisch, `m2` Lounge, `m3` Pflanzen und Grill, `m4` Liegen, `lam`/`glas`/`sicht` mit `k` kleiner und `g` großer Tiefe, `lam-g0` bis `lam-g2` Stellung der Lamellen, `l1`/`l2` Lichter (werden addiert).
