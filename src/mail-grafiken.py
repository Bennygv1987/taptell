#!/usr/bin/env python3
"""Grafiken der Nachrichten als Bilder für die Mails (assets/mail/msg-*.png): Endbild von msgArt aus src/app/50-nachrichten.js.
Mails können kein SVG. Braucht Google Chrome. Nach Änderungen an msgArt oder den Farben neu ausführen."""
import re, subprocess, tempfile, pathlib
R = pathlib.Path(__file__).resolve().parent
CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
js = (R/'app/50-nachrichten.js').read_text(); js = js[js.index('function msgArt('):js.index('/* ---- Inhalt eines Popups')]
pop = (R/'app/15c-popups.js').read_text(); pop = pop[pop.index('function popArt('):pop.index('/* repArt:Anfang')]
css = (R/'grafik.css').read_text() + (R/'app.css').read_text()
def shot(k, tmp):
    h = pathlib.Path(tmp)/f'{k}.html'
    h.write_text(f'<!doctype html><meta charset="utf-8"><style>{css}\n*{{animation:none!important;transition:none!important}}html,body{{margin:0;background:#fff!important;overflow:hidden}}#x{{width:480px;height:230px}}#x .bwpa{{margin:0;padding:20px 0;border-radius:0}}</style><div id="x"></div><script>{pop}{js}document.getElementById("x").innerHTML=msgArt("{k}")</script>')
    subprocess.run([CH, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=2', f'--user-data-dir={tmp}/p-{k}', '--window-size=480,230', f'--screenshot={R.parent}/assets/mail/msg-{k}.png', h.as_uri()], check=True, capture_output=True, timeout=60)
if __name__ == '__main__':
    with tempfile.TemporaryDirectory() as t:
        for k in ['offen', 'neu', 'info', 'termin', 'lob', 'gruss']: shot(k, t); print(k)
