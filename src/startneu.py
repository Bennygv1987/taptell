"""Startseite taptell.de, Variante „Neu“: ruhiger Stil, echte Funnels auf Handys (wird von src/build.py aufgerufen).

Quellen: src/start-neu/seite.html (Inhalt), stil.css, skript.js und die Fragen hier; Bilder in assets/start.
Demo-Popup samt Versand und die Branchen-Links kommen aus landing/index.html, Änderungen dort gelten also auch hier.
Ergebnis: landing/index-neu.html – nicht von Hand bearbeiten. Ausgeliefert über api/home.js, wenn im Dashboard „Neu“ gewählt ist.
"""
import json, re
from pathlib import Path

D = Path(__file__).parent
ROOT = D.parent
TITLE = 'TapTell – Konfiguratoren, Bewerbungen und Feedback fürs Handy'
DESC = 'Funnels, die sich anfühlen wie eine App: Produkt zusammenstellen, bewerben, bewerten. Wir bauen und betreuen alles, du bekommst fertige Anfragen.'
SYM = '<svg viewBox="94 70 212 260" fill="currentColor" stroke="currentColor" stroke-width="12" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M110 159 241 88v51l49 21-90 54z"/><path fill="none" stroke-width="19" d="M112 199l88 52 88-52"/><path d="M110 236l90 53 90-53-131 77v-51z"/></svg>'
LOGOS = [('gehlen', 'Holz Gehlen'), ('new', 'NEW'), ('koelner-zoo', 'Kölner Zoo'), ('extrablatt', 'Extrablatt')]
FAQ = [
    ('Muss ich den Funnel selbst bauen?', 'Nein. Wir bauen, betreiben und pflegen deinen Funnel komplett für dich. Du sagst uns Bescheid, wenn sich etwas ändern soll, etwa eine Frage, ein Preis oder ein Bild.'),
    ('Brauchen meine Kunden eine App?', 'Nein. Der Funnel öffnet sich direkt im Browser, über einen Link, deine Website, eine Anzeige oder einen QR-Code.'),
    ('Kann ich meine eigene Domain verwenden?', 'Ja. Wir richten zum Beispiel konfigurator.deine-firma.de für dich ein. Du oder dein Webmaster setzt nur einen DNS-Eintrag.'),
    ('Wohin gehen die Anfragen?', 'In dein Dashboard, auf Wunsch per E-Mail an dein Team und in Tools wie Make, Zapier, n8n oder dein CRM.'),
    ('Ist TapTell DSGVO-konform?', 'TapTell ist für den europäischen Markt gebaut: Daten liegen auf Servern in der EU, Einwilligungen werden pro Anfrage gespeichert. Tracking für Werbeanzeigen ist standardmäßig aus.'),
    ('Kann ich bestehende Funnels übernehmen?', 'Ja. Wir bauen sie nach, mit Logik, Bildern und deinen bisherigen Links, damit gedruckte QR-Codes weiter funktionieren.')]
# Schriften über den eigenen Proxy api/gf.js, nie direkt von Google (nur lokal, dort gibt es den Proxy nicht)
LATIN = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215'
F1 = '/gf/s/rethinksans/v7/AMOWz4SDuXOMCPfdoglY9JQEVFi34dpL4w.woff2'
F2 = '/gf/s/caveat/v23/WnznHAc5bAfYB2QRah7pcpNvOx-pjSx6eIWpYT5Kmgq3sw.woff2'
FONTS = (f"@font-face{{font-family:'Rethink Sans';font-weight:400 800;font-display:swap;src:url({F1}) format('woff2');unicode-range:{LATIN}}}\n"
         f"@font-face{{font-family:Caveat;font-weight:600 700;font-display:swap;src:url({F2}) format('woff2');unicode-range:{LATIN}}}\n")
# Popup im ruhigen Look: dieselben Regeln wie auf der alten Startseite, nur andere Werte
POP = '''.dm{--v1:#1e1e1e;--v2:#1e1e1e;--v3:#1e1e1e;--v4:#1e1e1e;--grad:linear-gradient(#5b3df5,#5b3df5);--card:#fff;--ink2:#3f4348;--mut:#6d7278;--faint:#8b9097;--line:#e6e6eb;--line2:#e6e6eb;--lav:#f0eefc;--mint:#eefaf5;--r-xl:32px;--body:'Rethink Sans',system-ui,sans-serif;--head:var(--body);--ease-out:var(--out);--dur-fast:150ms;--dur:220ms;--sh-1:0 0 0 1px rgba(12,12,20,.08);--sh-3:0 30px 60px -22px rgba(30,20,80,.28);text-align:left}
.dm h2{letter-spacing:-.6px}.dm .btn svg{display:none}.dm .btn.line{background:var(--btn);color:var(--ink)}
.dm-art{display:block;background:linear-gradient(160deg,#ffe6cf,#efeaff 60%,#e2f0fd)}.dm-art::before{display:none}.dm-art .hp{--w:250px;position:absolute;left:50%;top:74px;margin-left:-125px}
@media (max-width:760px){.dm-art{display:none}}
'''


def one(t, a, b):
    assert t.count(a) == 1, 'Startseite Neu: Stelle nicht (eindeutig) gefunden: ' + a[:60]
    return t.replace(a, b)


def cut(t, a, b):
    i = t.index(a)
    return t[i:t.index(b, i)]


def build():
    home = (ROOT / 'landing' / 'index.html').read_text()
    r = lambda f: (D / 'start-neu' / f).read_text()

    # Popup: Stile, Inhalt und Versand aus der bisherigen Startseite
    css = cut(home, '.dm{position:fixed', '/* ---- Fuß ---- */')
    pop = cut(home, '<!-- ================= Demo-Popup', '<script src="../src/player.js">')
    art = cut(pop, '<div class="dm-art"', '\n  </div>\n</div>')
    pop = one(pop, art, '<div class="dm-art" aria-hidden="true"><div class="hp"><div class="sn"><div class="pgs"><div class="p on"><img loading="lazy" src="/assets/start/k1.webp" alt=""></div></div></div></div></div>')
    pop = one(pop, '            <button type="button" aria-pressed="false" data-v="Feedback & Bewertungen">',
              '            <button type="button" aria-pressed="false" data-v="Bewerbungen">Bewerbungen</button>\n            <button type="button" aria-pressed="false" data-v="Feedback & Bewertungen">')
    send = cut(home, "  var SB_URL = '", "  document.getElementById('year')")
    send = one(send, "{Konfigurator:'Konfigurator',", "{Konfigurator:'Konfigurator', Bewerbung:'Bewerbungen',")
    assert send.count("dmFrom = (src && src.textContent || '').trim();") == 1
    send = send.replace("dmFrom = (src && src.textContent || '').trim();", "dmFrom = (src && (src.getAttribute('data-von') || src.textContent) || '').trim();")

    branchen = cut(home, '<!-- branchen:links -->', '<!-- /branchen:links -->') if '<!-- /branchen:links -->' in home else re.search(r'<!-- branchen:links -->(.*?)</nav>', home, re.S).group(1)
    branchen = re.sub(r'<!--.*?-->', '', branchen)
    logos = ''.join(f'<img src="/assets/landing/logos/{f}.png" alt="{n if not k else ""}" decoding="async">' for k in range(8) for f, n in LOGOS)
    faq = ''.join(f'<div class="q"><button type="button" aria-expanded="false">{q}<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M9 2v14M2 9h14"/></svg></button><div class="an"><div><p>{a}</p></div></div></div>' for q, a in FAQ)
    main = r('seite.html').replace('%%LOGOS%%', logos).replace('%%FAQ%%', faq).replace('%%SYM%%', SYM)
    assert '%%' not in main
    ld = json.dumps({'@context': 'https://schema.org', '@type': 'Organization', 'name': 'TapTell', 'url': 'https://taptell.de', 'email': 'kontakt@taptell.de', 'description': DESC}, ensure_ascii=False)

    page = f'''<!DOCTYPE html>
<!-- automatisch erzeugt aus src/startneu.py + src/start-neu (python3 src/build.py) – nicht von Hand bearbeiten -->
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{TITLE}</title>
<meta name="description" content="{DESC}">
<link rel="canonical" href="https://taptell.de/">
<meta property="og:type" content="website">
<meta property="og:title" content="{TITLE}">
<meta property="og:description" content="{DESC}">
<meta property="og:url" content="https://taptell.de/">
<meta property="og:image" content="https://taptell.de/assets/start/teilen.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffffff">
<meta name="color-scheme" content="light">
<link rel="icon" href="/assets/icon/favicon.ico" sizes="32x32">
<link rel="icon" type="image/svg+xml" href="/assets/icon/favicon.svg">
<link rel="apple-touch-icon" href="/assets/icon/apple-touch-icon.png">
<link rel="preload" as="font" type="font/woff2" href="{F1}" crossorigin>
<link rel="preload" as="image" type="image/webp" href="/assets/start/k1.webp">
<script type="application/ld+json">{ld}</script>
<script>if(/^(localhost|127\\.0\\.0\\.1)$/.test(location.hostname)){{var l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Rethink+Sans:wght@400..800&family=Caveat:wght@700&display=swap';document.head.appendChild(l)}}</script>
<style>
{FONTS}{r('stil.css')}{css}{POP}</style>
</head>
<body>
{main}
<footer><div class="fw"><div><a class="fl" href="#top">{SYM}<b>TapTell</b></a><p class="fs1">Funnels, die sich anfühlen wie eine App. Von uns gebaut und betreut, Server in der EU.</p><a href="mailto:kontakt@taptell.de">kontakt@taptell.de</a></div>
  <nav aria-label="Produkt"><h4>Produkt</h4><a href="#konfigurator">Konfigurator</a><a href="#bewerbung">Bewerbung</a><a href="#feedback">Feedback</a><a href="/immersive-funnels">Immersive Funnels</a><a href="/mitarbeiter-gewinnen">Social Recruiting</a><a href="/use-cases">Use Cases</a><a href="/case-studies">Case Studies</a></nav>
  <nav aria-label="Hilfe"><h4>Hilfe</h4><a href="#ablauf">So funktioniert’s</a><a href="#faq">Fragen</a><a href="/sales">Sales kontaktieren</a><a href="/app">Login</a></nav>
  <nav aria-label="Rechtliches"><h4>Rechtliches</h4><a href="/impressum">Impressum</a><a href="/datenschutz">Datenschutz</a></nav></div>
  <nav class="fbr" aria-label="Branchen"><h4>Branchen</h4><div>{branchen}</div></nav>
  <div class="fb"><span>© <span id="year">2026</span> TapTell</span><span>Dein Kunde tippt. Du bekommst die Anfrage.</span></div></footer>
{pop.rstrip()}
<script>
{r('skript.js')}
(function(){{
{send}}})();
</script>
</body>
</html>
'''
    (ROOT / 'landing' / 'index-neu.html').write_text(page)
    return len(page)
