"""Verkaufsseite Immersive Funnels: taptell.de/immersive-funnels (wird von src/build.py aufgerufen).

Aufbau: Kamerafahrt, die der Besucher mit dem Scrollen steuert (Bilder in assets/immersive, Quelle src/scenes/solar/film.py),
danach die echte Vorlage „solar-3d“ zum Ausprobieren (Demo: es wird nichts gesendet), Vergleich, Nutzen, Ideen, Fragen.
Grundstile, Fußzeile und Popup aus landing/index.html, Abschnitte aus src/landing-branche.css, eigene Stile aus
src/landing-immersive.css, Skripte landing/branche.js (Popup, Einblenden) und landing/immersive.js (Film, Funnel, Vergleich).
Ergebnis: landing/immersive-funnels.html – nicht von Hand bearbeiten.

Nur versprechen, was es gibt: Fertig sind die Solar- und die Terrassen-Szene, andere Branchen sind Ideen und werden neu modelliert.
Keine Zusage über mehr Anfragen oder bessere Abschlussquoten.
"""
import json, re
from branchen import ROOT, D, ARROW, I, e, ico, faq_item, phone

URL = 'https://taptell.de/immersive-funnels'
TITLE = 'Immersive Funnels: 3D-Konfiguratoren, die auf jede Antwort reagieren | TapTell'
DESC = 'Dein Kunde füllt kein Formular aus. Er baut seine Solaranlage in 3D zusammen, und das Haus verändert sich mit jeder Antwort. Auf jedem Handy, ohne App.'
GEN = '<!-- automatisch erzeugt aus src/immersivseite.py + src/landing-immersive.css (python3 src/build.py) – nicht von Hand bearbeiten -->'
PRESET = 'Immersiver Funnel'
CHK = ico(I['check'], '2.6')
DOWN = ico('<path d="M12 5v14M6 13l6 6 6-6"/>', '2')
LR = ico('<path d="M9 7l-5 5 5 5M15 7l5 5-5 5"/>', '2.2')

IDEAS = [('Küche', 'Fronten, Griffe und Arbeitsplatte wechseln mit jeder Auswahl.'),
  ('Bad', 'Aus der alten Wanne wird die bodengleiche Dusche.'),
  ('Garten', 'Beete, Wege und Licht wachsen Schritt für Schritt.'),
  ('Carport', 'Breite, Dach und Holzart stehen sofort vor dem Haus.'),
  ('Heizung', 'Die Wärmepumpe zieht ein, das Haus wird warm.')]
FAQ = [
  ('Was ist ein immersiver Funnel?', 'Ein Funnel, bei dem ein 3D-Bild über alle Seiten stehen bleibt und auf jede Antwort reagiert. Dein Kunde beantwortet normale Fragen, sieht aber sofort, was seine Antwort bedeutet: mehr Module, ein Speicher an der Wand, ein Gerüst vor dem Haus.'),
  ('Läuft das auf jedem Handy?', 'Ja, direkt im Browser und ohne App. Die 3D-Bilder sind fertig berechnet, dein Kunde braucht also kein besonders starkes Gerät.'),
  ('Was passiert mit Mietern?', 'Sie bekommen einen freundlichen Hinweis, dass der Eigentümer entscheidet, und landen nicht in deinen Anfragen. Mehrfamilienhäuser und Gewerbe gehen einen kürzeren Weg direkt zum Kontakt.'),
  ('Kann ich die Fragen ändern?', 'Ja. Texte, Antworten, Farben und Logo passen wir an deinen Betrieb an, auch später noch. Neue Dinge im Bild, zum Beispiel ein Walmdach, modellieren wir dir dazu.'),
  ('Gibt es das auch für meine Branche?', 'Fertig sind Solar und Terrasse. Für andere Branchen modellieren wir eine eigene Szene. Im Erstgespräch sagen wir dir ehrlich, ob sich das für dich lohnt oder ob ein normaler Funnel reicht.'),
  ('Wie kommt der Funnel zu meinen Kunden?', 'Als eigener Link, hinter einer Anzeige, auf deiner Website oder als QR-Code auf Transporter und Bauzaun. Auf dem Tablet kannst du ihn auch beim Kunden gemeinsam durchgehen.'),
  ('Was kommt am Ende bei mir an?', 'Eine vollständige Anfrage: Gebäude, Eigentümer oder Mieter, Dachform, Verbrauch, Speicher, E-Auto, Wärmepumpe, Zeitpunkt, eine erste Schätzung der Anlage und die Kontaktdaten mit Telefonnummer. Du bekommst sie per E-Mail und findest sie in deinem Dashboard.'),
  ('Ersetzt das meine Planung?', 'Nein. Der Funnel zeigt eine erste Vorstellung mit einem Richtwert. Die genaue Auslegung machst weiterhin du, nur mit einem Kunden, der schon weiß, was er will.'),
  ('Was kostet das?', 'Das hängt davon ab, ob wir eine fertige Szene für dich anpassen oder eine neue bauen. Im kostenlosen Erstgespräch bekommst du ein festes Angebot.')]


def build():
    src = (ROOT / 'landing' / 'index.html').read_text()
    css = src[src.index('<style>') + 7:src.index('</style>')] + (D / 'landing-branche.css').read_text() + (D / 'landing-immersive.css').read_text()
    foot = src[src.index('<footer>'):src.index('</footer>') + 9]
    foot = re.sub(r'href="#([\w-]+)"', r'href="/#\1"', foot.replace('href="#top"', 'href="/"'))
    pop = src[src.index('<!-- ================= Demo-Popup'):src.index('<script src="../src/player.js">')]
    for a, b in (
        ('Lass uns deinen Funnel zeigen.', 'Lass uns deine Szene besprechen.'),
        ('In 15 Minuten zeigen wir dir, wie dein Funnel mit deinem Logo und deinen Fragen aussieht, und was wir für dich übernehmen. Wir melden uns mit Terminvorschlägen.',
         'In 15 Minuten zeigen wir dir, wie dein immersiver Funnel aussehen kann und was wir für dich übernehmen. Wir melden uns mit Terminvorschlägen.'),
        ('<button type="button" aria-pressed="false" data-v="Konfigurator">', f'<button type="button" aria-pressed="true" data-v="{PRESET}">{PRESET}</button>\n            <button type="button" aria-pressed="false" data-v="Konfigurator">'),
    ):
        assert pop.count(a) == 1, 'Popup: Stelle nicht gefunden: ' + a[:50]
        pop = pop.replace(a, b)

    cta = f'<a class="btn grad" data-contact href="#">Kostenloses Erstgespräch {ARROW}</a>'
    faqs = ''.join(faq_item(q, a) for q, a in FAQ)
    ideas = ''.join(f'<li data-r style="--d:{i * 50}ms"><b>{e(t)}</b><span>{e(p)}</span></li>' for i, (t, p) in enumerate(IDEAS))
    opt = lambda l, on=False: f'<span class="qo{" pick" if on else ""}"><i>{CHK}</i>{e(l)}</span>'
    cfg = json.dumps({'branche': 'Immersive Funnels', 'preset': PRESET, 'texte': {'source': 'taptell.de/immersive-funnels', 'subject': 'Immersive Funnels'}}, ensure_ascii=False)
    ld = json.dumps({'@context': 'https://schema.org', '@type': 'Service', 'name': 'Immersive Funnels', 'provider': {'@type': 'Organization', 'name': 'TapTell', 'url': 'https://taptell.de'},
                     'areaServed': 'DE', 'description': DESC, 'url': URL}, ensure_ascii=False)

    page = f'''<!DOCTYPE html>
{GEN}
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{e(TITLE)}</title>
<meta name="description" content="{e(DESC)}">
<link rel="canonical" href="{URL}">
<meta property="og:type" content="website">
<meta property="og:title" content="{e(TITLE)}">
<meta property="og:description" content="{e(DESC)}">
<meta property="og:url" content="{URL}">
<meta property="og:image" content="https://taptell.de/assets/immersive/teilen.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#27296b">
<meta name="color-scheme" content="light">
<link rel="icon" href="/assets/icon/favicon.ico" sizes="32x32">
<link rel="icon" type="image/svg+xml" href="/assets/icon/favicon.svg">
<link rel="apple-touch-icon" href="/assets/icon/apple-touch-icon.png">
<link rel="preload" as="font" type="font/woff2" href="/assets/fonts/inter-latin-var.woff2" crossorigin>
<link rel="preload" as="image" href="/assets/immersive/q000.webp" media="(min-aspect-ratio: 1/1)" fetchpriority="high">
<link rel="preload" as="image" href="/assets/immersive/h000.webp" media="not all and (min-aspect-ratio: 1/1)" fetchpriority="high">
<script>document.documentElement.classList.add('js');</script>
<script type="application/ld+json">{ld}</script>
<style>
{css}
</style>
</head>
<body class="im">
<header class="nav cine" id="nav">
  <div class="wrap">
    <a class="logo" href="/" aria-label="TapTell Startseite"><b>TAP</b>TELL</a>
    <nav class="links" aria-label="Seitennavigation">
      <a href="#probier">Ausprobieren</a><a href="#vergleich">Vergleich</a><a href="#nutzen">Dein Vorteil</a><a href="#ideen">Branchen</a><a href="#faq">Fragen</a>
    </nav>
    <a class="btn dark" data-contact href="#">Erstgespräch {ARROW}</a>
  </div>
</header>

<main id="top">
<div class="bh-hero" data-hero-cta>
<!-- ================= Film: Scrollen steuert die Kamera ================= -->
<section class="film" id="film" aria-label="Kamerafahrt um ein 3D-Haus, das sich mit jeder Antwort verändert">
  <div class="stick">
    <div class="sky" aria-hidden="true"><i class="dawn"></i><i class="noon"></i><i class="night"></i><canvas id="stars"></canvas></div>
    <picture class="still" aria-hidden="true"><source media="(min-aspect-ratio: 1/1)" srcset="/assets/immersive/q000.webp" width="1600" height="900"><img src="/assets/immersive/h000.webp" width="810" height="1440" alt=""></picture>
    <canvas class="cam" id="cam" aria-hidden="true"></canvas>
    <div class="scrim" aria-hidden="true"></div>

    <div class="beat b0 on" data-a="-1" data-b=".105">
      <span class="pill hi" style="--d:0ms"><i></i>Neu bei TapTell</span>
      <h1 class="h1 hi" style="--d:80ms">Funnels, die zum Leben erwachen.</h1>
      <p class="lead hi" style="--d:160ms">Dein Kunde füllt kein Formular aus. Er baut seine Solaranlage zusammen, und das Haus verändert sich mit jeder Antwort.</p>
      <div class="ctas hi" style="--d:240ms"><a class="btn grad" href="#probier">Selbst ausprobieren {ico('<path d="M12 5v14M6 13l6 6 6-6"/>', '2')}</a></div>
    </div>
    <div class="beat" data-a=".165" data-b=".44">
      <h2 class="h2">Regler hoch, Dach voll.</h2>
      <p class="lead">Mehr Verbrauch, mehr Module. Dein Kunde sieht es, statt es auszurechnen.</p>
      <div class="qc" aria-hidden="true"><b>Wie viel Strom brauchst du im Jahr?</b><div class="qv"><span id="qK">2.000</span> kWh</div><div class="qt"><i id="qF"></i><u id="qN"></u></div><small><span id="qM">0</span> Module auf dem Dach</small></div>
    </div>
    <div class="beat" data-a=".485" data-b=".69">
      <h2 class="h2">Es wird Abend. Das Licht bleibt an.</h2>
      <p class="lead">So erklärt sich ein Speicher von selbst, ganz ohne Datenblatt.</p>
      <div class="qc" data-pick=".515" aria-hidden="true"><b>Soll dein Strom auch abends reichen?</b>{opt("Ja, mit Speicher", True)}{opt("Nein, ohne Speicher")}</div>
    </div>
    <div class="beat" data-a=".735" data-b=".925">
      <h2 class="h2">Speicher dran, Auto lädt.</h2>
      <p class="lead">Jede Antwort landet sichtbar im Bild. Dein Kunde weiß, was er will, bevor du anrufst.</p>
      <div class="qc" data-pick=".80" aria-hidden="true"><b>Möchtest du ein E-Auto zu Hause laden?</b>{opt("Ja, ich habe schon eins", True)}{opt("Nein")}</div>
    </div>
    <div class="beat b0 b9" data-a=".955" data-b="2">
      <h2 class="h1">Jetzt bist du dran.</h2>
      <p class="lead">Das war kein Video. Das ist ein echter Funnel, und er läuft gleich hier unten.</p>
    </div>
    <span class="hint" id="hint" aria-hidden="true">Scrollen {DOWN}</span>
  </div>
</section>

<!-- ================= Echter Funnel ================= -->
<section class="try dk" id="probier">
  <div class="sky" id="trySky" aria-hidden="true"><i class="dawn"></i><i class="noon"></i><i class="night"></i></div>
  <div class="wrap try-g">
    <div class="try-t">
      <h2 class="h2">Bau dir deine Anlage.</h2>
      <p class="lead">Sieben Fragen, und jede verändert das Haus. Der Himmel hier draußen macht mit.</p>
      <p class="demo-n"><i></i>Demo: Es wird nichts gesendet.</p>
    </div>
    <div class="try-p"><div class="devw">{phone("live3d", '<span class="home" aria-hidden="true"></span>')}</div></div>
    <aside class="inq" id="inq" aria-label="So sieht die Anfrage bei dir aus">
      <header><span>Das siehst du</span><em id="inS">Füllt sich live</em></header>
      <h3 id="inN">Neue Anfrage</h3>
      <dl>
        <div data-f="home"><dt>Gebäude</dt><dd>offen</dd></div>
        <div data-f="own"><dt>Eigentümer</dt><dd>offen</dd></div>
        <div data-f="roof"><dt>Dach</dt><dd>offen</dd></div>
        <div data-f="use"><dt>Verbrauch</dt><dd>offen</dd></div>
        <div data-f="mod"><dt>Module</dt><dd>offen</dd></div>
        <div data-f="batt"><dt>Speicher</dt><dd>offen</dd></div>
        <div data-f="car"><dt>Zusätzlich</dt><dd>offen</dd></div>
        <div data-f="when"><dt>Zeitpunkt</dt><dd>offen</dd></div>
      </dl>
      <button type="button" class="btn line" id="again">Noch mal von vorn</button>
    </aside>
  </div>
</section>
</div>

<!-- ================= Vergleich ================= -->
<section class="bsec sheet" id="vergleich">
  <div class="wrap cmp-g">
    <div data-r>
      <h2 class="h2">Gleiche Frage. Anderes Gefühl.</h2>
      <p class="lead">Beide Seiten fragen nach dem Stromverbrauch. Nur eine davon zeigt deinem Kunden, was seine Antwort bedeutet.</p>
      <ul class="wlist">
        <li>{ico(I["check"], "2.2")}Eine Zahl wird zu Modulen auf dem Dach</li>
        <li>{ico(I["check"], "2.2")}Der Speicher wird zum Licht am Abend</li>
        <li>{ico(I["check"], "2.2")}Die Anfrage wird zu seiner eigenen Anlage</li>
      </ul>
    </div>
    <div class="cmp" id="cmp" data-r>
      <div class="devw">{phone("cmpA", inert=True)}
        <div class="old" id="cmpB" aria-hidden="true"><div class="of"><h3>Angebot anfordern</h3>
          <label>Dachform *<span class="os">Bitte wählen</span></label><label>Stromverbrauch (kWh/Jahr) *<span class="oi"></span></label><label>Speicher gewünscht? *<span class="os">Bitte wählen</span></label><label>Wallbox gewünscht? *<span class="os">Bitte wählen</span></label><label>Nachricht<span class="oi ta"></span></label><span class="ob">Absenden</span></div></div>
        <div class="bar" id="cmpL" aria-hidden="true"><span>{LR}</span></div>
      </div>
      <input type="range" id="cmpR" min="0" max="100" value="50" aria-label="Zwischen Formular und immersivem Funnel umschalten">
      <div class="lab" aria-hidden="true"><span>Formular</span><span>Immersiver Funnel</span></div>
    </div>
  </div>
</section>

<!-- ================= Nutzen ================= -->
<section class="bsec tint" id="nutzen">
  <div class="wrap">
    <div class="sec-head center" data-r><h2 class="h2">Was du davon hast.</h2></div>
    <div class="ben">
      <article class="big" data-r><div class="pic noon"><img src="/assets/immersive/q050.webp" width="1600" height="900" alt="3D-Haus mit voll belegtem Solardach" loading="lazy" decoding="async"></div><div class="tx"><h3>Dein Kunde versteht sofort, worum es geht</h3><p>Kilowattstunden sagen den meisten nichts. Ein Dach, das sich mit Modulen füllt, versteht jeder.</p></div></article>
      <article data-r style="--d:60ms"><div class="pic night"><img src="/assets/immersive/q070.webp" width="1600" height="900" alt="Terrasse am Abend, die Fenster leuchten" loading="lazy" decoding="async"></div><div class="tx"><h3>Du bleibst im Kopf</h3><p>Wer mehrere Betriebe anfragt, sieht mehrere Formulare. Und einmal dich.</p></div></article>
      <article data-r style="--d:120ms"><div class="pic night"><img src="/assets/immersive/q108.webp" width="1600" height="900" alt="Elektroauto an der Wallbox vor dem 3D-Haus" loading="lazy" decoding="async"></div><div class="tx"><h3>Du startest vorbereitet</h3><p>Gebäude, Dach, Verbrauch und Zeitpunkt stehen in der Anfrage. Ihr sprecht direkt über die Anlage.</p></div></article>
    </div>
  </div>
</section>

<!-- ================= Ideen ================= -->
<section class="bsec ideas" id="ideen">
  <div class="wrap">
    <div class="id-g">
      <div data-r><h2 class="h2">Solar und Terrasse stehen. Was verkaufst du?</h2><p class="lead">Jede weitere Szene modellieren wir neu, passend zu deinem Produkt. Diese Ideen liegen nahe, deine kennen wir noch nicht.</p><div class="ctas">{cta}</div></div>
      <ul class="idl">{ideas}</ul>
    </div>
  </div>
</section>

<!-- ================= Ablauf ================= -->
<section class="bsec tint" id="schritte">
  <div class="wrap">
    <div class="sec-head center" data-r><h2 class="h2">So starten wir.</h2></div>
    <div class="bsg">
      <article class="bsc" data-r><span class="num">1</span><h3 class="h4">Erstgespräch</h3><p>Was verkaufst du, was fragen deine Kunden immer wieder, und was sollen sie sehen? Das klären wir in 15 Minuten.</p></article>
      <article class="bsc" data-r style="--d:80ms"><span class="num">2</span><h3 class="h4">Wir bauen deine Szene</h3><p>Solar passen wir an deinen Betrieb an. Für alles andere modellieren wir eine eigene. Du gibst frei.</p></article>
      <article class="bsc" data-r style="--d:160ms"><span class="num">3</span><h3 class="h4">Du bekommst Anfragen</h3><p>Der Funnel läuft in deinen Anzeigen und auf deiner Website. Änderungen und Betrieb übernehmen wir.</p></article>
    </div>
  </div>
</section>

<!-- ================= Fragen ================= -->
<section class="bsec faq im-faq" id="faq">
  <div class="wrap">
    <div class="sec-head center" data-r><h2 class="h2">Gut zu wissen.</h2></div>
    <div class="qa" data-r>{faqs}</div>
  </div>
</section>

<!-- ================= Abschluss ================= -->
<section class="cta" id="abschluss">
  <div class="wrap">
    <div class="cbox im-end" data-r>
      <h2 class="h2">Zeig deinen Kunden, was sie bekommen.</h2>
      <p class="lead">In 15 Minuten siehst du, wie das mit deinem Logo aussieht. Kostenlos und unverbindlich.</p>
      <div class="ctas">{cta}<a class="btn ghost-d" href="#probier">Noch mal ausprobieren</a></div>
      <img src="/assets/immersive/q120.webp" width="1600" height="900" alt="" loading="lazy" decoding="async">
    </div>
  </div>
</section>
</main>

{foot}

<div class="bsticky" id="sticky">{cta}</div>

{pop}
<script>window.TT_BRANCHE = {cfg};</script>
<script src="/landing/branche.js?v=4" defer></script>
<script src="/landing/immersive.js?v=3" defer></script>
</body>
</html>
'''
    (ROOT / 'landing' / 'immersive-funnels.html').write_text(page)
