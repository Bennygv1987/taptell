# Szene „werkstatt“

Offene Schreinerei auf weißem Grund für Bewerbungen (Vorlage `werkstatt-3d`, Regeln und Ablauf in `FP.SC.werkstatt` in `src/player.js`).

- `teile.py` Modell: Raum, Möbel, Fahrzeuge, Figuren und ihre Bewegungen. Baut auf `../solar` auf (Licht, Material, Formen).
- `probe.py` schnelle Testbilder. `batch.py` alle Bilder nach `raw/` (nicht im Git). `post.py` macht daraus die webp-Dateien und `szene.json` für `pts`.

```
B=~/Applications/Blender.app/Contents/MacOS/Blender
$B -b --factory-startup -P batch.py -- teile     # dazu parallel: arbeit, ich, team (zusammen rund 5 Minuten)
<Python aus Blender> -I post.py raw/ ../../../assets/scenes/werkstatt/
```

- `b` ist das Grundbild samt Schatten auf dem weißen Grund, `s-wst` das Standbild der Startseite (aus denselben Teilen zusammengesetzt).
- Alles liegt deckungsgleich in 1200 × 984, `box` sagt, wo ein Ausschnitt sitzt. Nie einzeln zuschneiden.
- Bewegte Figuren sind Streifen aus 6 bis 14 Bildern (`loops`: x, y, Breite, Höhe, Anzahl, Kopfmitte). Der Browser schiebt sie nur mit `transform`. `gh-`, `wi-`, `hs`, `hl` sind am Nullpunkt gerendert und werden über `at` platziert, `kl-`, `sa`, `bl`, `dl` stehen fest.
- Was hinter Möbeln liegt, wird beim Rendern ausgespart (`loch`), Werkstücke liegen als eigene Bilder zwischen den Figuren.
