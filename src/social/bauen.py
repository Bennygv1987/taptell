#!/usr/bin/env python3
"""Baut Social-Media-Beiträge: social/<id>/beitrag.json → social/<id>/1.jpg, 2.jpg … (1080 × 1350) und uebersicht.png.
Aufruf: python3 src/social/bauen.py <id> […]      nur eine Folie: python3 src/social/bauen.py <id>:3
Folienarten und Felder: src/social/LIESMICH.md"""
import json, os, re, sys, html, shutil, subprocess, tempfile
from concurrent.futures import ThreadPoolExecutor
HIER = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HIER))
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
B, H = 1080, 1350
HOCH = 1920  # Anzeigen zusätzlich als Story: dieselbe Folie mittig im sicheren Bereich von 1080 × 1920
SYM = open(os.path.join(ROOT, 'src/logo-symbol.svg')).read()
HAKEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.6 4.6L19 7.4"/></svg>'

def e(s):  # **Wort** wird violett, | erzwingt einen Umbruch
    s = html.escape(str(s or ''), quote=False)
    return re.sub(r'\*\*(.+?)\*\*', r'<b class="v">\1</b>', s).replace('|', '<br>')
def bild(p):  # „klemmbrett“ = Motiv, sonst Pfad ab Projektordner
    q = os.path.join(HIER, 'motive', p + '.webp') if re.fullmatch(r'[a-z0-9-]+', p) else os.path.join(ROOT, p)
    if not os.path.exists(q): raise SystemExit('Bild fehlt: ' + q)
    return 'file://' + q
def kopf(f): return f'<header><h1 style="--g:{f.get("groesse", 76 if f["art"] in ("handy", "ansicht", "angebot") else 88)}px">{e(f["headline"])}</h1>' + (f'<p>{e(f["sub"])}</p>' if f.get('sub') else '') + '</header>'
def marke(): return f'<div class="marke"><i>{SYM}</i></div>'
def img(f, cls):
    st = f'--b:{f["breite"]}px;' if f.get('breite') else ''
    st += f'--y:{f["versatz"]}px;' if f.get('versatz') else ''
    return f'<div class="{cls}"><img src="{bild(f["bild"])}" style="{st}"></div>'

def motiv(f): return kopf(f) + img(f, 'motiv') + marke()
def objekt(f):  # ein Objekt oder drei nebeneinander aus objekte3d.py, weißer Grund mit leichtem Dunst wie im Header der Startseite
    n = f['bild'] if isinstance(f['bild'], list) else [f['bild']]; st = ''.join(f'--{k}:{f[x]}px;' for k, x in (('b', 'breite'), ('y', 'versatz')) if f.get(x))
    return f'<div class="dunst {f.get("dunst", "blau")}"><b></b><b></b><b></b></div>' + kopf(f) + f'<div class="obj n{len(n)}" style="{st}">' + ''.join(f'<img src="{bild("o-" + x)}">' for x in n) + '</div>' + marke()
def szene(f): return kopf(f) + img(f, 'szene') + marke()
def zeilen(f): return ''.join(f'<li><span>{e(a)}</span><strong>{e(b)}</strong></li>' for a, b in f['zeilen'])
def karte(f):
    k = f'<div class="ktit">{e(f["titel"])}' + (f'<em>{e(f["marke"])}</em>' if f.get('marke') else '') + '</div>' if f.get('titel') else ''
    return kopf(f) + f'<div class="mitte"><div class="karte">{k}<ul class="zeilen">{zeilen(f)}</ul></div></div>' + marke()
def formular(f):
    x = ''.join(f'<div class="feld"><label>{e(t)}</label><i></i></div>' for t in f['felder'])
    return kopf(f) + f'<div class="mitte"><div class="karte form">{x}</div></div>' + marke()
def liste(f):
    x = ''.join(f'<div class="karte punkt"><i>{HAKEN}</i><div><strong>{e(p[0])}</strong>' + (f'<span>{e(p[1])}</span>' if len(p) > 1 and p[1] else '') + '</div></div>' for p in f['punkte'])
    return kopf(f) + f'<div class="mitte liste">{x}</div>' + marke()
def vergleich(f):
    def s(d, c): return f'<div class="karte seite {c}"><h2>{e(d["titel"])}</h2>' + ''.join(f'<p>{e(p)}</p>' for p in d['punkte']) + '</div>'
    return kopf(f) + f'<div class="mitte paar">{s(f["links"], "alt")}{s(f["rechts"], "neu")}</div>' + marke()
def handy(f):
    n = f.get('gewaehlt', []); n = n if isinstance(n, list) else [n]
    o = ''.join(f'<div class="opt{" an" if i in n else ""}"><span>{e(t)}</span><i>{HAKEN}</i></div>' for i, t in enumerate(f['optionen'], 1))
    b = f'<img class="hb" src="{bild(f["bild"])}">' if f.get('bild') else ''
    st = f'--f:{f.get("farbe", "#5b3df5")};--fort:{f.get("fortschritt", 40)}%'
    return kopf(f) + f'<div class="handy" style="{st}"><div class="glas"><div class="insel"></div><div class="fort"><i></i></div>{b}<h3>{e(f["frage"])}</h3>' + (f'<small>{e(f["hinweis"])}</small>' if f.get('hinweis') else '') + f'<div class="opts{" zwei" if f.get("raster") else ""}">{o}</div></div></div>'
def schirm(p, hoch=0, tief=0): return f'<div class="handy echt" style="margin-top:{tief}px"><div class="glas"><img src="{bild("social/ansichten/" + p + ".png")}" style="margin-top:-{hoch}px"></div></div>'
def ansicht(f): return kopf(f) + schirm(f['ansicht'], f.get('hoch', 0), f.get('tief', 0))
def faecher(f):
    a = f['ansichten']; return kopf(f) + '<div class="faecher">' + ''.join(f'<div class="p{i}">{schirm(x)}</div>' for i, x in enumerate(a, 1)) + '</div>' + (marke() if f.get('logo') else '')
def zahl(f): return f'<div class="zahl">{e(f["zahl"])}<small>{e(f["einheit"])}</small></div>' + kopf(f) + marke()
def meldung(f):  # Sperrbildschirm mit Uhrzeit und Mitteilungen [Titel, Text]
    m = ''.join(f'<div class="mld"><i class="kachel">{SYM}</i><div><strong>{e(a)}</strong><span>{e(b)}</span></div><em>jetzt</em></div>' for a, b in f['meldungen'])
    return kopf(f) + f'<div class="handy sperre {f.get("licht", "nacht")}"><div class="glas"><div class="insel"></div><div class="tag">{e(f["tag"])}</div><div class="uhr">{e(f["uhr"])}</div>{m}</div></div>'
def stapel(f):  # schräg liegende Karten, die letzte liegt oben
    return kopf(f) + '<div class="stapel">' + ''.join(f'<div class="karte"><i>{i}</i>{e(t)}</div>' for i, t in zip(f.get('zeichen', '123'), f['karten'])) + '</div>' + marke()
def brief(f): return kopf(f) + '<div class="brief">' + ''.join(f'<p>{e(z)}</p>' for z in f['zeilen']) + '<p><u></u></p></div>'
def duo(f):  # Formular links, echter Funnel rechts
    return kopf(f) + '<div class="duo"><div class="karte form">' + ''.join(f'<div class="feld"><label>{e(t)}</label><i></i></div>' for t in f['felder']) + f'</div>{schirm(f["ansicht"])}</div>'
def ersetzen(f):  # alter Satz durchgestrichen, darunter der bessere; nr z. B. „1 von 5“
    return f'<div class="ers"><small>{e(f["nr"])}</small><p class="weg"><s>{e(f["alt_satz"])}</s></p><div class="karte"><em>Besser</em><p>{e(f["neu"])}</p></div></div>' + marke()
def angebot(f):  # Angebotsblatt ohne Preise: positionen, grau = Platz für den Preis
    return kopf(f) + f'<div class="blatt"><div class="bk"><b>Angebot</b><em>Beispiel</em></div><span>{e(f["betreff"])}</span>' + ''.join(f'<p>{e(t)}<i style="width:{90 + i * 37 % 70}px"></i></p>' for i, t in enumerate(f['positionen'])) + '<p class="sum">Gesamt<i></i></p></div>'
def chat(f):  # Blasen: ["l" = Kunde links | "r" = Betrieb rechts, Text]
    return kopf(f) + '<div class="mitte chat">' + ''.join(f'<div class="bl {s}"><span>{e(t)}</span></div>' for s, t in f['blasen']) + '</div>' + marke()
def schluss(f): return f'<div class="ende"><i class="kachel">{SYM}</i>{kopf(f)}<div class="adr">taptell.de</div></div>'
ARTEN = dict(ersetzen=ersetzen, angebot=angebot, objekt=objekt, motiv=motiv, szene=szene, karte=karte, formular=formular, liste=liste, vergleich=vergleich, handy=handy, ansicht=ansicht, faecher=faecher, chat=chat, zahl=zahl, meldung=meldung, stapel=stapel, brief=brief, duo=duo, schluss=schluss)

def seite(f, hoch=False):
    if f.get('art') not in ARTEN: raise SystemExit(f'Unbekannte Folienart: {f.get("art")} (möglich: {", ".join(ARTEN)})')
    css = open(os.path.join(HIER, 'folien.css')).read().replace('SCHRIFT', 'file://' + os.path.join(ROOT, 'assets/fonts/inter-latin-var.woff2'))
    # Prüfung im Browser: nichts abgeschnitten, nichts übereinander, Text mindestens 80 px vom Rand (Instagram-Raster schneidet auf 3:4)
    js = r"""document.fonts.ready.then(()=>{const F=(t)=>console.log('TT-FEHLER '+t),O=document.querySelector('.buehne').getBoundingClientRect().top,R=x=>{const r=x.getBoundingClientRect();return{left:r.left,right:r.right,top:r.top-O,bottom:r.bottom-O,width:r.width,height:r.height}};
      if(!document.fonts.check('600 20px Inter'))F('Schrift Inter nicht geladen');
      for(const x of document.images)if(!x.naturalWidth)F('Bild lädt nicht: '+x.src);
      const h=document.querySelector('h1');if(h){const n=Math.round(h.getBoundingClientRect().height/parseFloat(getComputedStyle(h).lineHeight));if(n>4)F('Headline hat '+n+' Zeilen, höchstens 4')}
      for(const x of document.querySelectorAll('h1,h2,h3,header p,.karte:not(.duo *),.adr,li span,li strong,.opt span,.bl span')){const r=R(x);if(r.left<80||r.right>1000)F('zu nah am Rand: '+x.textContent.slice(0,40));if(!x.closest('.handy')&&r.bottom>1270)F('zu weit unten: '+x.textContent.slice(0,40));if(x.scrollWidth>x.clientWidth+2&&x.clientWidth)F('abgeschnitten: '+x.textContent.slice(0,40))}
      const k=document.querySelector('header'),m=document.querySelector('.mitte'),q=document.querySelector('.marke');
      if(m){const c=[...m.children].map(R),o=Math.min(...c.map(r=>r.top)),u=Math.max(...c.map(r=>r.bottom));if(k&&o<R(k).bottom+20)F('Inhalt stößt an die Headline');if(q&&u>R(q).top-16)F('Inhalt stößt an das Logo')}
      const mo=document.querySelector('.motiv img,.szene img');
      if(mo&&k){const c=document.createElement('canvas'),W=c.width=200,Hh=c.height=Math.round(200*mo.naturalHeight/mo.naturalWidth),g=c.getContext('2d');g.drawImage(mo,0,0,W,Hh);const d=g.getImageData(0,0,W,Hh).data;let a=Hh,z=0,li=W,re=0;for(let i=0;i<W*Hh;i++)if(d[i*4+3]>200){const y=i/W|0,x=i%W;a=Math.min(a,y);z=Math.max(z,y);li=Math.min(li,x);re=Math.max(re,x)}
        const b=R(mo),f=b.width/W;if(b.top+a*f<R(k).bottom+24)F('Bild ragt '+Math.round(R(k).bottom+24-b.top-a*f)+' px in den Text (versatz oder breite ändern)');if(q&&b.top+z*f>R(q).top-16)F('Bild ragt ins Logo');if(b.left+li*f<30||b.left+re*f>1050)F('Bild zu breit')}
      for(const hy of document.querySelectorAll('.handy'))if(k&&R(hy).top<R(k).bottom+20)F('Handy stößt an die Headline');
      const op=[...document.querySelectorAll('.opt')].pop();if(op&&R(op).bottom>1320)F('letzte Antwort ist abgeschnitten');
      console.log('TT-FERTIG')})"""
    return f'<!doctype html><html lang="de"><meta charset="utf-8"><style>{css}</style><body{" class=lang" if hoch else ""}><main class="folie a-{f["art"]} {f.get("grund", "")}"><div class="buehne">{ARTEN[f["art"]](f)}</div></main><script>{js}</script></body></html>'

def knipsen(html_text, ziel, b=B, h=H, fein=1, rahmen=False):
    """HTML → Bilddatei. Fenster höher als die Folie, dann zuschneiden: Chrome zieht im Hintergrund etwas Höhe ab."""
    t = tempfile.mkdtemp(prefix='tt-social-')
    try:
        p, png = os.path.join(t, 's.html'), os.path.join(t, 's.png'); open(p, 'w').write(html_text + ('' if rahmen else '<style>html{background:#fff}body{margin-top:100px!important}</style>'))
        if rahmen:  # schmale Handy-Seiten: Chrome-Fenster sind mindestens 500 px breit, deshalb als iFrame mittig
            os.rename(p, os.path.join(t, 'innen.html')); open(p, 'w').write(f'<body style="margin:100px 0 0"><iframe src="innen.html" style="display:block;border:0;margin:0 auto;width:{b}px;height:{h}px"></iframe>')
        r = subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', f'--force-device-scale-factor={fein}', '--force-color-profile=srgb', '--allow-file-access-from-files', '--no-first-run', '--enable-logging=stderr', '--virtual-time-budget=4000', f'--user-data-dir={t}/profil', f'--window-size={900 if rahmen else b},{h + 200}', f'--screenshot={png}', 'file://' + p], capture_output=True, text=True, timeout=60)
        if not os.path.exists(png): raise RuntimeError('Chrome hat kein Bild geliefert: ' + r.stderr[-400:])
        art = ['-s', 'format', 'jpeg', '-s', 'formatOptions', '92'] if ziel.endswith('.jpg') else []
        # sips behandelt den Versatz 0 0 als „mittig“: deshalb steht die Folie genau mittig im 200 px höheren Fenster (body.margin-top 100)
        subprocess.run(['sips', '-c', str(h * fein), str(b * fein), *art, png, '--out', ziel], check=True, capture_output=True)
        return re.findall(r'TT-FEHLER ([^"]+)"', r.stderr) + ([] if 'TT-FERTIG' in r.stderr or 'TT-FERTIG' not in html_text else ['Prüfung lief nicht durch'])
    finally: shutil.rmtree(t, ignore_errors=True)

def gesperrt():
    """social/kunden.json (nur lokal): gesperrte Namen dürfen in keinem Beitrag stehen"""
    p = os.path.join(ROOT, 'social/kunden.json')
    if not os.path.exists(p): raise SystemExit('social/kunden.json fehlt: ohne die Liste wird nichts gebaut')
    n = json.load(open(p))['gesperrt']; return [('(?i)' + '|'.join(map(re.escape, n)), 'dieser Kunde ist nicht freigegeben')] if n else []
def pruefen(d, ordner):
    """Regeln für Texte: was hier auffällt, muss vor dem Einplanen weg"""
    w, fo = [], d['folien']; text = d['text'] + ('\n\n' + ' '.join(d.get('hashtags', [])) if d.get('hashtags') else '')
    alles = json.dumps(d, ensure_ascii=False)
    if d['id'] != os.path.basename(ordner): w.append('id und Ordnername sind verschieden')
    if not 1 <= len(fo) <= 10: w.append('1 bis 10 Folien')
    if len(text) > 2200: w.append('Bildunterschrift über 2200 Zeichen')
    if len(d.get('hashtags', [])) > 5: w.append('höchstens 5 Hashtags')
    for i, f in enumerate(fo, 1):
        if not f.get('alt'): w.append(f'Folie {i}: Alternativtext fehlt')
        elif len(f['alt']) > 1000: w.append(f'Folie {i}: Alternativtext über 1000 Zeichen')
    for muster, grund in ((r'\bLeads?\b', '„Anfragen“ statt „Leads“'), (r'€|\bEuro\b', 'keine Preise'), (r'taptell\.de/preise', 'Preisseite nicht verlinken'), (r'\d+\s?(%|Prozent)', 'keine Prozent-Versprechen'),
                          (r'(mehr|doppelt so viele|x mehr) (Anfragen|Bewerbungen|Kunden)', 'kein Versprechen zu mehr Anfragen'), *gesperrt(), ('[\U0001F000-\U0001FAFF\u2600-\u27BF]', 'keine Emojis')):
        m = re.search(muster, alles)
        if m: w.append(f'{grund}: „{m.group(0)}“')
    return w

def bauen(arg):
    pid, _, nur = arg.partition(':'); o = os.path.join(ROOT, 'social', pid); d = json.load(open(os.path.join(o, 'beitrag.json')))
    fehler = pruefen(d, o); jobs = [(i, f) for i, f in enumerate(d['folien'], 1) if not nur or str(i) == nur]
    if not nur:
        for x in os.listdir(o):
            if re.fullmatch(r'\d+\.jpg', x): os.remove(os.path.join(o, x))
    with ThreadPoolExecutor(4) as ex:
        for (i, _), r in zip(jobs, ex.map(lambda j: knipsen(seite(j[1]), os.path.join(o, f'{j[0]}.jpg')), jobs)): fehler += [f'Folie {i}: {x}' for x in r]
    n = len(d['folien'])
    if d.get('anzeige') and not nur:  # Story-Fassung der ersten Folie
        fehler += [f'Story: {x}' for x in knipsen(seite(d['folien'][0], True), os.path.join(o, 'story.jpg'), B, HOCH)]
    if not nur or all(os.path.exists(os.path.join(o, f'{i}.jpg')) for i in range(1, n + 1)):
        sp = min(n, 3); re_ = -(-n // sp)
        knipsen(f'<body style="margin:0;background:#dcdce2;display:grid;align-content:start;grid-template-columns:repeat({sp},540px);gap:20px;padding:20px">' + ''.join(f'<img src="file://{o}/{i}.jpg" style="width:540px;display:block">' for i in range(1, n + 1)), os.path.join(o, 'uebersicht.png'), sp * 560 + 20, re_ * 695 + 20)
    print(('FEHLER ' if fehler else 'OK ') + pid + ''.join('\n  - ' + x for x in fehler)); return not fehler
if __name__ == '__main__':
    if len(sys.argv) < 2: raise SystemExit(__doc__)
    sys.exit(0 if all([bauen(a) for a in sys.argv[1:]]) else 1)
