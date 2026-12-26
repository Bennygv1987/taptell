"""Preisseite taptell.de/preise (wird von src/build.py aufgerufen).

Noch nicht verlinkt und für Suchmaschinen gesperrt (noindex). Vor dem Verlinken: ROBOTS leeren und die
FAQ-Antworten „Was kostet das?“ auf den anderen Seiten anpassen.
Alle Preise stehen nur hier oben, netto in Euro. Grundstile, Fußzeile und Popup kommen aus landing/index.html,
eigene Stile aus src/landing-preise.css, Skripte landing/branche.js und landing/preise.js.
Ergebnis: landing/preise.html – nicht von Hand bearbeiten.

Nur versprechen, was es gibt. Keine Zusage über Zahl der Anfragen, Bewertungen oder Bewerbungen.
"""
import json, re
from branchen import ROOT, D, ARROW, I, e, ico, faq_item

ROBOTS = '<meta name="robots" content="noindex,nofollow">'
GEN = '<!-- automatisch erzeugt aus src/preisseite.py + src/landing-preise.css (python3 src/build.py) – nicht von Hand bearbeiten -->'
TITLE = 'Preise | TapTell'
DESC = 'Drei Pakete, je nach Ziel: Feedback, Anfragen oder Bewerber. Wir bauen und betreuen alles, auf Wunsch mit Anzeigen.'

# ---- Preise ----
ADS_MONAT, ADS_START = 180, 200          # Aufschlag für Anzeigen: im Monat / einmalig
START = 190                              # Einrichtung je Paket, einmalig
MONAT = {'feedback': 49, 'anfragen': 69, 'bewerber': 99}
EXTRA_START, EXTRA_MONAT = 190, 29       # weiterer Funnel oder weitere Stelle

IC = dict(I,
  funnel='<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M10.5 6h3M10 11h4M10 14.5h4"/>',
  users='<circle cx="9" cy="9" r="3"/><path d="M3.5 19c.6-3 2.8-4.5 5.5-4.5s4.9 1.5 5.5 4.5M15.5 6.3a3 3 0 0 1 0 5.4M17 14.8c2 .5 3.2 2 3.6 4.2"/>',
  shield='<path d="M12 3.5 5 6v5.5c0 4.3 2.9 7.4 7 9 4.1-1.6 7-4.7 7-9V6z"/><path d="m9 12 2.2 2.2L15.2 10"/>',
  cal='<rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>')

ADS = ['Motive und Texte für Facebook und Instagram', 'Zielgruppe rund um deinen Betrieb', 'Laufende Betreuung und Optimierung']
PLANS = [
  dict(id='feedback', name='Feedback', fo='Für Betriebe, die mehr Bewertungen und ehrliche Kritik wollen.', pick='Feedback & Bewertungen',
       key=[('funnel', '1', 'Feedback-Funnel'), ('qr', '', 'QR-Code, fertig zum Drucken'), ('chart', '', 'Eigenes Dashboard')],
       li=['Mit einem Tipp zur Google-Bewertung', 'Kritik landet sofort bei dir', 'Meldung per E-Mail', 'Auswertung über die Zeit', 'In deinem Design'], ads=False),
  dict(id='anfragen', name='Anfragen', fo='Für Betriebe, die neue Kunden gewinnen wollen.', pick='Anfragen & Leads', top=True,
       key=[('funnel', '1', 'Funnel oder Konfigurator'), ('gauge', '', 'Score für jede Anfrage'), ('chart', '', 'Eigenes Dashboard')],
       li=['Anfragen mit allen wichtigen Angaben', 'Meldung per E-Mail und aufs Handy', 'Status, Notizen und Erinnerungen', 'Zuständige im Team festlegen', 'Einbau in deine Website'], ads=True),
  dict(id='bewerber', name='Bewerber', fo='Für Betriebe, die eine Stelle besetzen wollen.', pick='Mitarbeiter gewinnen',
       key=[('funnel', '1', 'Bewerbungs-Funnel je Stelle'), ('gauge', '', 'Score für jede Bewerbung'), ('users', '', 'Bewerber-Dashboard')],
       li=['Bewerbung am Handy, ohne Anschreiben', 'Lebenslauf auf Wunsch als Upload', 'Vom Telefonat bis zur Zusage im Blick', 'Meldung per E-Mail und aufs Handy', 'Auf Wunsch für die Google-Jobsuche aufbereitet'], ads=True),
]
INCL = [('wrench', 'Wir bauen alles', 'Texte, Design und Technik. Du schaust drüber und gibst frei.'),
        ('palette', 'Änderungen inklusive', 'Neues Bild, neuer Preis, andere Frage: kurze Nachricht genügt.'),
        ('cal', 'Monatlich kündbar', 'Keine Mindestlaufzeit. Du bleibst, weil es sich lohnt.'),
        ('shield', 'Server in der EU', 'Einwilligungen werden mit jedem Eingang gespeichert.')]
EXTRAS = [('Weiterer Funnel oder weitere Stelle', 'Für ein zweites Angebot, einen anderen Beruf oder einen neuen Standort.', f'{EXTRA_MONAT} € im Monat', f'plus {EXTRA_START} € einmalig'),
          ('Immersive Funnel in 3D', 'Eine animierte Welt, die auf jede Antwort reagiert.', 'Auf Anfrage', 'Angebot im Erstgespräch')]
FAQ = [
  ('Was kommt zum Paketpreis noch dazu?', 'Nur die einmalige Einrichtung und, wenn du Anzeigen möchtest, dein Werbebudget. Das zahlst du direkt an Meta, bestimmst die Höhe selbst und kannst es jederzeit pausieren.'),
  ('Was ist in der Einrichtung enthalten?', 'Erstgespräch, Texte, Gestaltung in deinem Design, der fertige Funnel, dein Dashboard und die Veröffentlichung. Mit Anzeigen kommen Motive, Anzeigentexte und die Kampagne dazu.'),
  ('Kann ich Pakete kombinieren?', 'Ja. Viele Bausteine sind dann schon da, zum Beispiel Design und Dashboard. Im Erstgespräch bekommst du dafür einen gemeinsamen Preis.'),
  ('Kann ich die Anzeigen später dazunehmen oder abschalten?', 'Ja, beides geht von Monat zu Monat. Dein Funnel läuft ohne Anzeigen weiter, zum Beispiel über deine Website, einen QR-Code oder WhatsApp.'),
  ('Garantiert ihr eine Zahl an Anfragen oder Bewerbungen?', 'Nein. Das hängt von Angebot, Region und Werbebudget ab, und wir versprechen nichts, was wir nicht in der Hand haben. Du siehst aber jederzeit, wie viele Leute deinen Funnel öffnen und wie viele sich melden.')]


def swap(sys, ads):
    return f'<span class="on-sys">{sys}</span><span class="on-ads">{ads}</span>' if sys != ads else f'<span>{sys}</span>'


def card(p, i):
    m, a = MONAT[p['id']], p['ads']
    key = ''.join(f'<li>{ico(IC[k])}<span>{"<b>" + n + "</b> " if n else ""}{e(t)}</span></li>' for k, n, t in p['key'])
    chk = lambda l: ''.join(f'<li>{ico(IC["check"], "2.2")}<span>{e(x)}</span></li>' for x in l)
    price = swap(f'{m} €', f'{m + ADS_MONAT} €' if a else f'{m} €')
    setup = swap(f'plus {START} € Einrichtung, einmalig', f'plus {START + ADS_START} € Einrichtung, einmalig' if a else f'plus {START} € Einrichtung, einmalig')
    ads = f'<div class="pad"><h3>Mit Anzeigen kommt dazu</h3><ul>{chk(ADS)}</ul></div>' if a else ''
    mode = '<span class="sr" data-mode></span>' if a else ''
    return f'''<article class="pc{" top" if p.get("top") else ""} hi" style="--d:{260 + i * 60}ms" aria-labelledby="p-{p["id"]}">
      {'<span class="tag">Empfohlen</span>' if p.get("top") else ''}
      <h2 id="p-{p["id"]}">{e(p["name"])}</h2>
      <p class="fo">{e(p["fo"])}</p>
      <p class="pp"><span class="v">{price}</span><small>/ Monat</small></p>
      <p class="pe">{setup}</p>
      <a class="btn {"dark" if p.get("top") else "line"}" data-contact data-pick="{e(p["pick"])}" href="#">Erstgespräch buchen<span class="sr">: Paket {e(p["name"])}</span>{mode}</a>
      <ul class="key">{key}</ul>
      <h3>Das ist drin</h3>
      <ul>{chk(p["li"])}</ul>
      {ads}
    </article>'''


def build():
    src = (ROOT / 'landing' / 'index.html').read_text()
    css = src[src.index('<style>') + 7:src.index('</style>')] + (D / 'landing-branche.css').read_text() + (D / 'landing-preise.css').read_text()
    foot = src[src.index('<footer>'):src.index('</footer>') + 9]
    foot = re.sub(r'href="#([\w-]+)"', r'href="/#\1"', foot.replace('href="#top"', 'href="/"'))
    pop = src[src.index('<!-- ================= Demo-Popup'):src.index('<script src="../src/player.js">')]
    a = '<button type="button" aria-pressed="false" data-v="Montageberichte">'
    assert pop.count(a) == 1, 'Popup: Stelle nicht gefunden'
    pop = pop.replace(a, '<button type="button" aria-pressed="false" data-v="Mitarbeiter gewinnen">Mitarbeiter gewinnen</button>\n            ' + a)
    cards = '\n    '.join(card(p, i) for i, p in enumerate(PLANS))
    incl = ''.join(f'<div data-r style="--d:{i * 60}ms">{ico(IC[k])}<b>{e(t)}</b><p>{e(p)}</p></div>' for i, (k, t, p) in enumerate(INCL))
    extras = ''.join(f'<div><div><b>{e(t)}</b><p>{e(p)}</p></div><span>{e(v)}<small>{e(s)}</small></span></div>' for t, p, v, s in EXTRAS)
    faqs = ''.join(faq_item(q, x) for q, x in FAQ)
    cta = f'<a class="btn grad" data-contact href="#">Kostenloses Erstgespräch {ARROW}</a>'
    cfg = json.dumps({'preset': '', 'texte': {'source': 'taptell.de/preise', 'subject': 'Anfrage über die Preisseite'}}, ensure_ascii=False)

    page = f'''<!DOCTYPE html>
{GEN}
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{e(TITLE)}</title>
<meta name="description" content="{e(DESC)}">
{ROBOTS}
<meta name="theme-color" content="#ffffff">
<meta name="color-scheme" content="light">
<link rel="icon" href="/src/logo-t.png">
<link rel="preload" as="font" type="font/woff2" href="/assets/fonts/inter-latin-var.woff2" crossorigin>
<script>document.documentElement.classList.add('js');</script>
<style>
{css}
</style>
</head>
<body>
<header class="nav" id="nav">
  <div class="wrap">
    <a class="logo" href="/" aria-label="TapTell Startseite"><b>TAP</b>TELL</a>
    <nav class="links" aria-label="Seitennavigation">
      <a href="#pakete">Pakete</a><a href="#inklusive">Immer dabei</a><a href="#extras">Extras</a><a href="#faq">Fragen</a>
    </nav>
    <a class="btn dark" data-contact href="#">Erstgespräch {ARROW}</a>
  </div>
</header>

<main id="top">
<section class="pr ads" id="pakete">
  <div class="wrap">
    <h1 class="h1 hi" style="--d:0ms">Ein Ziel, ein Paket.</h1>
    <p class="lead hi" style="--d:80ms"><b>Wir bauen, betreuen und ändern alles für dich.</b> Du wählst nur, was du brauchst: Feedback, Anfragen oder Bewerber.</p>
    <div class="hi" style="--d:160ms" data-hero-cta>
      <div class="psw" role="radiogroup" aria-label="Umfang">
        <label><input type="radio" name="umfang" value="system">Nur System</label>
        <label><input type="radio" name="umfang" value="ads" id="sw-ads" checked>Mit Anzeigen</label>
      </div>
    </div>
    <div class="pg">
    {cards}
    </div>
    <p class="pnt">Alle Preise netto zzgl. MwSt., für Unternehmen. Dein Werbebudget für Anzeigen zahlst du direkt an Meta, es ist nicht im Preis enthalten.</p>
  </div>
</section>

<section class="bsec tint" id="inklusive">
  <div class="wrap">
    <div class="sec-head center" data-r><h2 class="h2">In jedem Paket dabei.</h2></div>
    <div class="pin">{incl}</div>
  </div>
</section>

<section class="bsec" id="extras">
  <div class="wrap">
    <div class="sec-head center" data-r><h2 class="h2">Wenn du mehr brauchst.</h2></div>
    <div class="pex" data-r>{extras}</div>
  </div>
</section>

<section class="bsec faq tint" id="faq">
  <div class="wrap">
    <div class="sec-head center" data-r><h2 class="h2">Fragen zu den Preisen.</h2></div>
    <div class="qa" data-r>{faqs}</div>
  </div>
</section>

<section class="cta prc" id="abschluss">
  <div class="wrap">
    <div class="cbox" data-r>
      <h2 class="h2">Nicht sicher, was passt?</h2>
      <p class="lead">Erzähl uns in 15 Minuten, was du erreichen willst. Wir sagen dir ehrlich, welches Paket reicht.</p>
      <div class="ctas">{cta}</div>
    </div>
  </div>
</section>
</main>

{foot}

<div class="bsticky" id="sticky">{cta}</div>

{pop}
<script>window.TT_BRANCHE = {cfg};</script>
<script src="/landing/branche.js?v=3"></script>
<script src="/landing/preise.js?v=1"></script>
</body>
</html>
'''
    (ROOT / 'landing' / 'preise.html').write_text(page)
