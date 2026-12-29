#!/usr/bin/env python3
"""Echte Funnel-Seiten als Handy-Ansicht für Beiträge: social/ansichten/<slug>-<seite>.png (390 × 844, dreifach scharf).
Nutzt den Player lokal im Vorschau-Modus: zählt keinen Besuch, lädt kein Pixel und kann nichts absenden.
  python3 src/social/ansichten.py <slug>                 Bogen mit allen Seiten → social/ansichten/<slug>.png
  python3 src/social/ansichten.py bsp-k                  neutrales Beispiel der Startseite (k Konfigurator, b Bewerbung, f Feedback)
  python3 src/social/ansichten.py <slug> 3 5=2 6=1,4     einzelne Seiten; „5=2“ markiert auf Seite 5 die 2. Antwort
  python3 src/social/ansichten.py <slug> --ohne 2 3      dasselbe ohne Auswahl für Reels: <slug>-<seite>-ohne.png"""
import json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER)
import bauen
ROOT = bauen.ROOT; ZIEL = os.path.join(ROOT, 'social/ansichten')
def lies(p): return open(os.path.join(ROOT, p)).read()
def laden(slug):
    if slug.startswith('bsp-'):  # neutrale Beispiele der Startseite (k, b, f): ohne Kunden, auch für Anzeigen
        f = json.loads(lies(f'src/start-neu/funnels/{slug[4:]}.json')); [f['settings'].pop(x, None) for x in ('pixel', 'webhook', 'redirect')]; return f
    c = lies('config.js'); url, key = re.search(r"supabaseUrl: '([^']+)'", c).group(1), re.search(r"supabaseAnonKey: '([^']+)'", c).group(1)
    # curl statt urllib: nutzt die Zertifikate des Macs
    r = subprocess.run(['curl', '-sS', '--fail', '--max-time', '20', url + '/rest/v1/rpc/get_public_funnel', '-H', 'apikey: ' + key, '-H', 'Content-Type: application/json', '-d', json.dumps({'p_slug': slug})], capture_output=True, text=True)
    if r.returncode: raise SystemExit('Laden fehlgeschlagen: ' + r.stderr)
    f = json.loads(r.stdout or 'null')
    if not f: raise SystemExit('Funnel nicht gefunden oder nicht veröffentlicht: ' + slug)
    f['settings'].pop('pixel', None); f['settings'].pop('webhook', None); f['settings'].pop('redirect', None); return f
def seite(f, n, wahl):
    j = json.dumps(f).replace('</', '<\\/')
    # fetch und sendBeacon sind abgeschaltet: selbst ein Fehler hier könnte nichts zählen oder senden
    return ('<!doctype html><html lang="de" class="tt-live"><meta charset="utf-8"><base href="https://taptell.de/"><style>' + lies('src/player.css') + 'html,body{margin:0;background:#fff}*{animation-duration:.01s!important;animation-delay:0s!important;transition:none!important}::-webkit-scrollbar{display:none}#h{height:844px;overflow:hidden;position:relative}</style>'
      '<body><div id="h"><div id="funnel"></div></div><script>window.fetch=function(){return Promise.reject(new Error("aus"))};navigator.sendBeacon=function(){return false};window.FS_CONFIG={}</script><script>' + lies('src/player.js').replace('</script', '<\\/script') + '</script><script>'
      f'var F={j};document.body.style.background=FP.baseBg(F);FP.usedFonts(F).forEach(function(n){{var u=FP.fontLink(n);if(u){{var l=document.createElement("link");l.rel="stylesheet";l.href=u;document.head.appendChild(l)}}}});'
      f'if((F.fonts||[]).length){{var s=document.createElement("style");s.textContent=FP.fontFaceCss(F.fonts);document.head.appendChild(s)}}'
      f'var P=FP.mount(document.getElementById("funnel"),F,{{}});if({n}>1)P.goTo({n - 1});setTimeout(function(){{var o=document.querySelectorAll(".fp-opt");{json.dumps(wahl)}.forEach(function(i){{o[i-1]&&o[i-1].classList.add("sel")}})}},600)</script></body></html>')
if __name__ == '__main__':
    if len(sys.argv) < 2: raise SystemExit(__doc__)
    ohne = '-ohne' if '--ohne' in sys.argv else ''; sys.argv = [a for a in sys.argv if a != '--ohne']; slug = sys.argv[1]; f = laden(slug); os.makedirs(ZIEL, exist_ok=True); n = len([p for p in f['pages'] if not p.get('hidden')])
    jobs = [(int(a.split('=')[0]), [int(x) for x in a.split('=')[1].split(',')] if '=' in a else []) for a in sys.argv[2:]] or [(i, []) for i in range(1, n + 1)]
    pfad = lambda i: os.path.join(ZIEL, f'{slug}-{i}{ohne}.png')
    with ThreadPoolExecutor(4) as ex: list(ex.map(lambda j: bauen.knipsen(seite(f, *j), pfad(j[0]), 390, 844, 3, True), jobs))
    if len(sys.argv) == 2:
        z = -(-n // 6)
        bauen.knipsen('<body style="margin:0;background:#dcdce2;display:grid;align-content:start;grid-template-columns:repeat(6,280px);gap:14px;padding:14px;font:600 15px sans-serif">' + ''.join(f'<div><img src="file://{pfad(i)}" style="width:280px;display:block">{i}</div>' for i in range(1, n + 1)), os.path.join(ZIEL, slug + '.png'), 6 * 294 + 14, z * 638 + 14)
    print('FERTIG', slug, n, 'Seiten')
