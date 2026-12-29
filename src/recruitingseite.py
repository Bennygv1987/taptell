"""Verkaufsseite Social Recruiting: taptell.de/mitarbeiter-gewinnen (wird von src/build.py aufgerufen).

Gleicher Aufbau und Stil wie die Branchenseiten: Grundstile, Fußzeile und Popup aus landing/index.html,
Abschnitte aus src/landing-branche.css, eigene Stile aus src/landing-recruiting.css, Skript landing/branche.js.
Im Handy läuft die echte Vorlage „recruiting“ aus src/templates.js (Demo: es wird nichts gesendet).
Ergebnis: landing/mitarbeiter-gewinnen.html – nicht von Hand bearbeiten.

Nur versprechen, was es gibt: Bewerber-Bereich, Bewerber-Score, Status, Verlauf, Mitteilungen, Google-Stellenmarkierung.
Keine Zusage über Zahl oder Qualität der Bewerbungen.
"""
import json, re
from branchen import ROOT, D, ARROW, I, e, ico, faq_item, phone

URL = 'https://taptell.de/mitarbeiter-gewinnen'
TITLE = 'Social Recruiting: Mitarbeiter gewinnen für Handwerk und Betriebe | TapTell'
DESC = 'Anzeige, Bewerbungs-Funnel und Bewerber-Dashboard aus einer Hand. Fachkräfte bewerben sich in etwa einer Minute am Handy, ohne Anschreiben und Lebenslauf.'
GEN = '<!-- automatisch erzeugt aus src/recruitingseite.py + src/landing-recruiting.css (python3 src/build.py) – nicht von Hand bearbeiten -->'
PRESET = 'Mitarbeiter gewinnen'
EX = [('recruiting', 'Fachkräfte', 'Bewerbung für Handwerker'), ('azubi', 'Azubis', 'Bewerbung für die Ausbildung'), ('pflege', 'Pflegekräfte', 'Bewerbung für die Pflege')]

IC = dict(I,
  phone='<path d="M6.5 4h3l1.5 4-2 1.5a11 11 0 0 0 5.5 5.5l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A16 16 0 0 1 4.5 6.2 2 2 0 0 1 6.5 4Z"/>',
  user='<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5"/>',
  users='<circle cx="9" cy="9" r="3"/><path d="M3.5 19c.6-3 2.8-4.5 5.5-4.5s4.9 1.5 5.5 4.5M15.5 6.3a3 3 0 0 1 0 5.4M17 14.8c2 .5 3.2 2 3.6 4.2"/>',
  doc='<path d="M7 3.5h7l4 4V20.5H7z"/><path d="M10 12h5M10 15.5h5"/>',
  clock='<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  mega='<path d="M4 10v4h3l8 4.5v-13L7 10z"/><path d="M18.5 9.5a4 4 0 0 1 0 5M7.5 14.5l1 5h2.5l-1-4"/>')
CHK = ico(IC['check'], '2.4')

PAINS = [
  ('users', 'Die Guten suchen gar nicht', 'Wer fest angestellt ist, liest keine Stellenbörsen. Auf Instagram und Facebook ist er trotzdem jeden Abend.'),
  ('doc', 'Anschreiben schrecken ab', 'Ein Geselle schreibt nach Feierabend keinen Brief. Ist die Bewerbung kompliziert, lässt er es bleiben.'),
  ('clock', 'Wer zu spät anruft, verliert', 'Gute Leute sprechen mit mehreren Betrieben. Liegt die Bewerbung eine Woche im Postfach, ist die Stelle woanders besetzt.'),
  ('eye', 'Bewerbungen liegen überall', 'E-Mail, WhatsApp, Zettel am Tresen. Niemand weiß, wer schon angerufen wurde und wer noch wartet.')]
WHERE = [('Facebook und Instagram', 'Anzeigen in deinem Umkreis, genau da, wo deine Leute abends scrollen.'),
  ('Google-Jobsuche', 'Auf Wunsch bereiten wir die Stelle so auf, dass Google sie als Job erkennen kann.'),
  ('Karriereseite', 'Der Funnel sitzt direkt auf deiner Website oder hinter einem Button.'),
  ('Firmenwagen', 'Ein QR-Code am Transporter wirbt auf jeder Baustelle mit.'),
  ('Aushang und Schaufenster', 'Scannen, tippen, beworben. Auch sonntags.'),
  ('Empfehlungen im Team', 'Deine Leute schicken den Link einfach per WhatsApp weiter.')]
ROWS = [('JB', 'Jonas Beispiel', 'Geselle, 6 Jahre Erfahrung', 92, 'Neu', 'n'), ('LM', 'Lena Muster', 'Ausbildung fertig, ab sofort', 86, 'Telefonat', 't'),
  ('TP', 'Tim Probe', 'Quereinsteiger, Führerschein B', 71, 'Probearbeit', 'p'), ('SE', 'Sara Exempel', 'Meisterin, in 2 bis 3 Monaten', 94, 'Zusage', 'z')]
FAQ = [
  ('Wie läuft Social Recruiting ab?', 'Wir gestalten eine Anzeige für deine Stelle und schalten sie auf Facebook und Instagram in deinem Umkreis. Ein Tipp darauf öffnet den Bewerbungs-Funnel. Nach ein paar Fragen landet die Bewerbung in deinem Dashboard, und du rufst an.'),
  ('Wie viele Bewerbungen bekomme ich?', 'Das können wir dir nicht versprechen. Es hängt von Beruf, Region, Gehalt und Werbebudget ab. Du siehst in deinem Dashboard aber jederzeit, wie viele Leute die Stelle geöffnet und wie viele sich beworben haben.'),
  ('Brauche ich ein Werbebudget?', 'Für Anzeigen ja. Das Budget geht direkt an Meta, du legst die Höhe fest und kannst jederzeit pausieren. Der Funnel funktioniert auch ohne Anzeigen, zum Beispiel über QR-Code, Website oder WhatsApp.'),
  ('Können Bewerber trotzdem einen Lebenslauf mitschicken?', 'Ja. Auf Wunsch bauen wir ein Feld für PDF, Word oder Foto ein. Pflicht muss es nicht sein. Die Dateien liegen geschützt und lassen sich nur mit deinem Zugang öffnen.'),
  ('Was sagt der Bewerber-Score aus?', 'Er zeigt, wie vollständig eine Bewerbung ist und wie gut die Antworten zu dem passen, was du suchst. Er sortiert vor, entscheidet aber nichts. Wen du einlädst, bestimmst immer du.'),
  ('Muss ich selbst etwas einrichten?', 'Nein. Du sagst uns, wen du suchst und was du bietest. Texte, Funnel, Anzeige und Dashboard bauen wir. Du schaust drüber und gibst frei.'),
  ('Wo liegen die Daten der Bewerber?', 'Auf Servern in der EU. Einwilligungen werden mit jeder Bewerbung gespeichert. Nur du und die Personen mit Zugang sehen die Angaben.'),
  ('Was kostet das?', 'Das hängt davon ab, wie viele Stellen du besetzen willst und ob wir die Anzeigen betreuen. Im kostenlosen Erstgespräch bekommst du ein festes Angebot.')]


def ring(n):
    return (f'<span class="rcr" style="--v:{n}"><svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="18"/>'
            f'<circle class="v" cx="22" cy="22" r="18" pathLength="100" stroke-dasharray="{n} 100"/></svg><b>{n}</b><span class="sr">von 100 Punkten</span></span>')


def build():
    src = (ROOT / 'landing' / 'index.html').read_text()
    css = src[src.index('<style>') + 7:src.index('</style>')] + (D / 'landing-branche.css').read_text() + (D / 'landing-recruiting.css').read_text()
    foot = src[src.index('<footer>'):src.index('</footer>') + 9]
    foot = re.sub(r'href="#([\w-]+)"', r'href="/#\1"', foot.replace('href="#top"', 'href="/"'))
    pop = src[src.index('<!-- ================= Demo-Popup'):src.index('<script src="../src/player.js">')]
    for a, b in (
        ('Lass uns deinen Funnel zeigen.', 'Lass uns über deine Stelle sprechen.'),
        ('In 15 Minuten zeigen wir dir, wie dein Funnel mit deinem Logo und deinen Fragen aussieht, und was wir für dich übernehmen. Wir melden uns mit Terminvorschlägen.',
         'In 15 Minuten siehst du, wie die Bewerbung für deine Stelle aussieht und was wir für dich übernehmen. Wir melden uns mit Terminvorschlägen.'),
        ('<button type="button" aria-pressed="false" data-v="Konfigurator">', f'<button type="button" aria-pressed="true" data-v="{PRESET}">{PRESET}</button>\n            <button type="button" aria-pressed="false" data-v="Konfigurator">'),
    ):
        assert pop.count(a) == 1, 'Popup: Stelle nicht gefunden: ' + a[:50]
        pop = pop.replace(a, b)

    tint = ['var(--lav)', 'var(--pink)', 'var(--peach)', 'var(--mint)']
    pains = ''.join(f'<article class="bpc" data-r style="--c:{tint[i]};--d:{i * 60}ms"><span class="ic">{ico(IC[k])}</span><h3>{e(t)}</h3><p>{e(p)}</p></article>' for i, (k, t, p) in enumerate(PAINS))
    where = ''.join(f'<div class="btc" data-r style="--d:{(i % 3) * 60}ms"><span class="i">{i + 1:02d}</span><div><b>{e(t)}</b><p>{e(p)}</p></div></div>' for i, (t, p) in enumerate(WHERE))
    rows = ''.join(f'<li><span class="av" data-c="{c}">{a}</span><span class="n"><b>{e(n)}</b><small>{e(s)}</small></span>{ring(v)}<em data-c="{c}">{e(st)}</em></li>' for a, n, s, v, st, c in ROWS)
    examples = ''.join(f'<div class="bex" data-r style="--d:{i * 80}ms"><div class="devw">{phone("ex" + str(i), inert=True)}</div><b>{e(n)}</b><small>{e(k)}</small></div>' for i, (_, n, k) in enumerate(EX))
    faqs = ''.join(faq_item(q, a) for q, a in FAQ)
    li = lambda l, c, ic='check': ''.join(f'<li>{ico(IC[ic], "2.2")}{e(x)}</li>' for x in l)
    cta = f'<a class="btn grad" data-contact href="#">Kostenloses Erstgespräch {ARROW}</a>'
    cfg = json.dumps({'tpl': 'recruiting', 'branche': 'Social Recruiting', 'preset': PRESET, 'ex': [x[0] for x in EX],
                      'notiz': ['Neue Bewerbung', 'Demo – es wurde nichts gesendet'],
                      'texte': {'source': 'taptell.de/mitarbeiter-gewinnen', 'subject': 'Social Recruiting'}}, ensure_ascii=False)
    ld = json.dumps({'@context': 'https://schema.org', '@type': 'Service', 'name': 'Social Recruiting', 'provider': {'@type': 'Organization', 'name': 'TapTell', 'url': 'https://taptell.de'},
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
<meta property="og:image" content="https://taptell.de/assets/branchen/handwerk.jpg">
<meta name="theme-color" content="#ffffff">
<meta name="color-scheme" content="light">
<link rel="icon" href="/assets/icon/favicon.ico" sizes="32x32">
<link rel="icon" type="image/svg+xml" href="/assets/icon/favicon.svg">
<link rel="apple-touch-icon" href="/assets/icon/apple-touch-icon.png">
<link rel="preload" as="font" type="font/woff2" href="/assets/fonts/inter-latin-var.woff2" crossorigin>
<link rel="stylesheet" href="/src/player.css">
<script>document.documentElement.classList.add('js');</script>
<script type="application/ld+json">{ld}</script>
<style>
{css}
</style>
</head>
<body>
<header class="nav" id="nav">
  <div class="wrap">
    <a class="logo" href="/" aria-label="TapTell Startseite"><b>TAP</b>TELL</a>
    <nav class="links" aria-label="Seitennavigation">
      <a href="#ablauf">So funktioniert’s</a><a href="#dashboard">Dashboard</a><a href="#leistung">Leistungen</a><a href="#faq">Fragen</a>
    </nav>
    <a class="btn dark" data-contact href="#">Erstgespräch {ARROW}</a>
  </div>
</header>

<main id="top">
<!-- ================= Hero ================= -->
<section class="bh" id="demo">
  <div class="wrap bh-g">
    <div class="bh-t">
      <span class="pill hi" style="--d:0ms"><i></i>Social Recruiting · Done-for-you</span>
      <h1 class="h1 hi" style="--d:80ms">Fachkräfte, die sich bei dir bewerben.</h1>
      <p class="lead hi" style="--d:160ms">Wir bauen die Anzeige, den Bewerbungs-Funnel und dein Bewerber-Dashboard. Deine nächste Kollegin tippt sich abends auf dem Sofa durch ein paar Fragen, und du rufst sie am nächsten Morgen an.</p>
      <div class="ctas hi" style="--d:240ms">{cta}<a class="btn line" href="#ablauf">So funktioniert’s</a></div>
      <ul class="bh-chk hi" style="--d:320ms"><li>{CHK}Ohne Anschreiben</li><li>{CHK}In etwa einer Minute</li><li>{CHK}Alles in einem Dashboard</li></ul>
    </div>
    <div class="bh-s">
      <div class="devw hi" style="--d:200ms">
        {phone("host1", '<div class="note" id="note1" aria-live="polite"><span class="ni">T</span><div><b id="noteT">Neue Bewerbung</b><small id="noteS">Demo – es wurde nichts gesendet</small></div></div><span class="home" aria-hidden="true"></span>')}
      </div>
      <span class="livechip hi" style="--d:380ms"><i></i>Beispiel-Funnel – bewirb dich ruhig, es wird nichts gesendet</span>
      <div class="fl bh-c1" data-par="-0.05" aria-hidden="true"><div class="fc fcx good hpop" style="--d:520ms"><span class="ic">{ico(IC["user"])}</span><div><b>Neue Bewerbung</b><small>Geselle, 6 Jahre Erfahrung</small></div></div></div>
      <div class="fl bh-c2" data-par="0.05" aria-hidden="true"><div class="fc fcx hpop rcx" style="--d:620ms"><span class="ic">{ico(IC["gauge"])}</span><div><b>Bewerber-Score 92</b><small>Passt zu deiner Stelle</small></div></div></div>
    </div>
  </div>
</section>

<!-- ================= Painpoints ================= -->
<section class="bsec" id="probleme">
  <div class="wrap">
    <div class="sec-head center" data-r>
      <span class="pill"><i></i>Kennst du das?</span>
      <h2 class="h2">Die Stelle ist online. Es meldet sich niemand.</h2>
      <p class="lead">Das liegt selten an deinem Betrieb. Meistens erreicht die Anzeige die falschen Leute, oder die Bewerbung macht zu viel Arbeit.</p>
    </div>
    <div class="bpg">{pains}</div>
  </div>
</section>

<!-- ================= So funktioniert's ================= -->
<section class="bsec tint" id="ablauf">
  <div class="wrap">
    <div class="sec-head center" data-r>
      <span class="pill"><i></i>So funktioniert’s</span>
      <h2 class="h2">Von der Anzeige zum Anruf.</h2>
      <p class="lead">Kein Umweg über Portale und Postfächer. Jeder Schritt führt direkt zum nächsten.</p>
    </div>
    <div class="bfl rcf" data-r>
      <div><div class="bst"><div class="vis"><div class="rad" aria-hidden="true"><span></span><i></i><i></i><b>Jetzt bewerben</b></div></div><span class="k">Schritt 1</span><h3>Anzeige</h3><p>Fachkräfte in deinem Umkreis sehen deine Stelle auf Facebook und Instagram.</p></div></div>
      <div><div class="bst"><div class="vis"><div class="rop" aria-hidden="true"><span>Geselle</span><span class="on">Meister</span><span>Quereinstieg</span></div></div><span class="k">Schritt 2</span><h3>Bewerben</h3><p>Ein paar Fragen zum Antippen, dann Name und Telefon. Fertig.</p></div></div>
      <div><div class="bst"><div class="vis"><div class="rpu" aria-hidden="true"><span>{ico(IC["bell"])}</span><div><b>Neue Bewerbung</b><i></i></div></div></div><span class="k">Schritt 3</span><h3>Bescheid wissen</h3><p>Du bekommst sofort eine E-Mail, auf Wunsch auch eine Mitteilung aufs Handy.</p></div></div>
      <div><div class="bst"><div class="vis"><div class="rst" aria-hidden="true"><span>Telefonat</span><span>Probearbeit</span><span class="on">Zusage</span></div></div><span class="k">Schritt 4</span><h3>Kennenlernen</h3><p>Anrufen, einladen, zusagen. Der Stand jeder Bewerbung ist immer klar.</p></div></div>
    </div>
  </div>
</section>

<!-- ================= Dashboard ================= -->
<section class="bsec" id="dashboard">
  <div class="wrap bdg">
    <div data-r>
      <span class="pill"><i></i>Dein Bewerber-Dashboard</span>
      <h2 class="h2">Alle Bewerbungen an einem Ort.</h2>
      <p class="lead">Du siehst sofort, wer neu ist, wer gut passt und wen du heute noch anrufen solltest.</p>
      <ul class="wlist">
        <li>{ico(IC["check"], "2.2")}Kurzprofil und Telefonnummer auf einen Blick</li>
        <li>{ico(IC["check"], "2.2")}Bewerber-Score nach den Wünschen, die du festlegst</li>
        <li>{ico(IC["check"], "2.2")}Vom Telefonat bis zur Zusage, mit Notizen und Verlauf</li>
        <li>{ico(IC["check"], "2.2")}Lebenslauf und Zeugnisse geschützt an der Bewerbung</li>
      </ul>
    </div>
    <div class="bdm rcd" data-r style="--d:100ms" aria-label="Beispiel eines Bewerber-Dashboards">
      <div class="top"><b>Bewerber</b><span class="demo">Beispieldaten</span></div>
      <div class="bdk"><div><small>Neu</small><b>3</b></div><div><small>Im Gespräch</small><b>5</b></div><div><small>Zusagen</small><b>2</b></div></div>
      <ul class="rcl">{rows}</ul>
    </div>
  </div>
</section>

<!-- ================= Wo ================= -->
<section class="bsec tint" id="einsatz">
  <div class="wrap">
    <div class="sec-head center" data-r>
      <span class="pill"><i></i>Wo dich Bewerber finden</span>
      <h2 class="h2">Ein Funnel für jeden Weg zu dir.</h2>
      <p class="lead">Du siehst zu jeder Bewerbung, woher sie kam, und weißt, wofür sich dein Geld lohnt.</p>
    </div>
    <div class="btg">{where}</div>
  </div>
</section>

<!-- ================= Done-for-you ================= -->
<section class="bsec" id="leistung">
  <div class="wrap">
    <div class="sec-head center" data-r>
      <span class="pill"><i></i>Done-for-you</span>
      <h2 class="h2">Du sagst, wen du suchst. Wir bauen den Rest.</h2>
      <p class="lead">Keine Software, die du erst lernen musst. Du bekommst alles fertig eingerichtet und in deinem Design.</p>
    </div>
    <div class="blg">
      <article class="blc" data-r><span class="ico">{ico(IC["mega"])}</span><h3 class="h4">Anzeige für deine Stelle</h3><p>Motive und Texte, die nach deinem Betrieb aussehen. Auf Wunsch schalten und betreuen wir sie auch.</p></article>
      <article class="blc" data-r style="--d:60ms"><span class="ico">{ico(IC["palette"])}</span><h3 class="h4">Bewerbungs-Funnel</h3><p>Deine Vorteile zuerst, danach nur Fragen, die du wirklich brauchst. Mit deinem Logo und deinen Bildern.</p></article>
      <article class="blc" data-r style="--d:120ms"><span class="ico">{ico(IC["users"])}</span><h3 class="h4">Bewerber-Dashboard</h3><p>Ein eigener Bereich nur für Bewerbungen, am Rechner und am Handy, mit deinem eigenen Zugang.</p></article>
      <article class="blc" data-r><span class="ico">{ico(IC["bell"])}</span><h3 class="h4">Sofort Bescheid</h3><p>Jede Bewerbung kommt per E-Mail. Den Stand änderst du direkt aus der Mail heraus.</p></article>
      <article class="blc" data-r style="--d:60ms"><span class="ico">{ico(IC["chart"])}</span><h3 class="h4">Klare Zahlen</h3><p>Wie viele haben die Stelle gesehen, wie viele sich beworben, und wo sind andere ausgestiegen.</p></article>
      <article class="blc" data-r style="--d:120ms"><span class="ico">{ico(IC["wrench"])}</span><h3 class="h4">Änderungen machen wir</h3><p>Neue Stelle, neues Bild, andere Frage: Sag uns Bescheid. Du musst nie selbst in einen Editor.</p></article>
    </div>
    <div class="bcmp" data-r>
      <div class="no"><h3>Klassische Stellenanzeige</h3><ul>{li(["Erreicht vor allem Leute, die gerade suchen", "Bewerbung mit Anschreiben und Lebenslauf", "Unterlagen verteilt auf Postfach und Papier"], "no", "x")}</ul></div>
      <div class="yes"><h3>Mit TapTell</h3><ul>{li(["Erreicht auch Leute, die nur offen für Neues sind", "Bewerbung in etwa einer Minute am Handy", "Alles sortiert in deinem Dashboard"], "yes")}</ul></div>
    </div>
  </div>
</section>

<!-- ================= Beispiele ================= -->
<section class="bsec tint" id="beispiele">
  <div class="wrap">
    <div class="sec-head center" data-r>
      <span class="pill"><i></i>Beispiele</span>
      <h2 class="h2">Für jede Stelle die richtigen Fragen.</h2>
      <p class="lead">Ein Azubi interessiert sich für andere Dinge als eine Pflegekraft. Darum bekommt jede Stelle ihren eigenen Funnel.</p>
    </div>
    <div class="beg">{examples}</div>
  </div>
</section>

<!-- ================= Ablauf ================= -->
<section class="bsec" id="schritte">
  <div class="wrap">
    <div class="sec-head center" data-r>
      <span class="pill"><i></i>In drei Schritten</span>
      <h2 class="h2">So starten wir.</h2>
    </div>
    <div class="bsg">
      <article class="bsc" data-r><span class="num">01</span><h3 class="h4">Kostenloses Erstgespräch</h3><p>Wen suchst du, was bietest du, und was hat bisher nicht geklappt? Das klären wir in 15 Minuten.</p></article>
      <article class="bsc" data-r style="--d:80ms"><span class="num">02</span><h3 class="h4">Wir bauen alles</h3><p>Anzeige, Funnel und Dashboard in deinem Design. Du schaust drüber und gibst frei.</p></article>
      <article class="bsc" data-r style="--d:160ms"><span class="num">03</span><h3 class="h4">Du führst die Gespräche</h3><p>Bewerbungen landen in deinem Dashboard. Du rufst an und lernst die Leute kennen.</p></article>
    </div>
  </div>
</section>

<!-- ================= Fragen ================= -->
<section class="bsec faq" id="faq">
  <div class="wrap">
    <div class="sec-head center" data-r><span class="pill"><i></i>Fragen</span><h2 class="h2">Gut zu wissen.</h2></div>
    <div class="qa" data-r>{faqs}</div>
  </div>
</section>

<!-- ================= Abschluss ================= -->
<section class="cta" id="abschluss">
  <div class="wrap">
    <div class="cbox" data-r>
      <h2 class="h2">Welche Stelle willst du besetzen?</h2>
      <p class="lead">Wir zeigen dir in 15 Minuten, wie die Bewerbung dafür aussieht. Kostenlos und unverbindlich.</p>
      <div class="ctas">{cta}<a class="btn ghost-d" href="#demo">Funnel noch mal ausprobieren</a></div>
      <div class="devw" aria-hidden="true">{phone("host3", inert=True)}</div>
    </div>
  </div>
</section>
</main>

{foot}

<div class="bsticky" id="sticky">{cta}</div>

{pop}
<script src="/src/player.js"></script>
<script src="/src/templates.js"></script>
<script>window.TT_BRANCHE = {cfg};</script>
<script src="/landing/branche.js?v=3"></script>
</body>
</html>
'''
    (ROOT / 'landing' / 'mitarbeiter-gewinnen.html').write_text(page)
