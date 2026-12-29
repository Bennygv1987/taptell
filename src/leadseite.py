"""Verkaufsseite für TapTell Leads: taptell.de/leads-kaufen (wird von src/build.py aufgerufen).

Zielgruppe: Betriebe, die Anfragen kaufen wollen. Der Marktplatz selbst (Login) liegt unter /leads.
Grundstile, Fußzeile und Popup kommen aus landing/index.html, Abschnitte aus src/landing-branche.css,
eigene Stile aus src/landing-leads.css. Skripte: landing/branche.js (Popup, Einblenden, Fragen) und landing/leads-kaufen.js.
Ergebnis: landing/leads-kaufen.html – nicht von Hand bearbeiten.

Nur versprechen, was es gibt: Garantie und Reklamation folgen den Standardwerten aus supabase/leadmarkt.sql
(g_tries, g_days, g_window). Ändert der Admin sie unter „Regeln“, hier GAR anpassen.
"""
import json, re
from branchen import ROOT, D, ARROW, I, e, ico, faq_item

GAR = {'tries': 3, 'mails': 2, 'gap': 3, 'days': 2, 'window': 14, 'claim': 3}
NUM = {2: 'Zwei', 3: 'Drei', 4: 'Vier', 5: 'Fünf', 6: 'Sechs'}
URL = 'https://taptell.de/leads-kaufen'
TITLE = 'Leads kaufen für Handwerk und Fachbetriebe | TapTell Leads'
DESC = 'Anfragen aus deiner Region einzeln freischalten: Vorhaben, Score und Preis siehst du vor dem Kauf. Ohne Abo, mit Erreichbarkeits-Garantie.'
GEN = '<!-- automatisch erzeugt aus src/leadseite.py + src/landing-leads.css (python3 src/build.py) – nicht von Hand bearbeiten -->'

IC = dict(I,
  lock='<rect x="5" y="11" width="14" height="9.5" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  phone='<path d="M6.5 4h3l1.5 4-2 1.5a11 11 0 0 0 5.5 5.5l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A16 16 0 0 1 4.5 6.2 2 2 0 0 1 6.5 4Z"/>',
  mail='<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="m4.5 7.5 7.5 5.5 7.5-5.5"/>',
  user='<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5"/>',
  pin='<path d="M12 21s6.5-5.7 6.5-11a6.5 6.5 0 0 0-13 0c0 5.3 6.5 11 6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>',
  undo='<path d="M8.5 5 4.5 9l4 4"/><path d="M4.5 9H14a5.5 5.5 0 0 1 0 11H9"/>',
  list='<path d="M9 6.5h11M9 12h11M9 17.5h11M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01"/>',
  tag='<path d="M4 4.5h7.5L20 13l-7 7-8.5-8.5z"/><path d="M8.3 8.5h.01"/>',
  users='<circle cx="9" cy="9" r="3"/><path d="M3.5 19c.6-3 2.8-4.5 5.5-4.5s4.9 1.5 5.5 4.5M15.5 6.3a3 3 0 0 1 0 5.4M17 14.8c2 .5 3.2 2 3.6 4.2"/>',
  doc='<path d="M7 3.5h7l4 4V20.5H7z"/><path d="m9.8 14 1.7 1.7 3.2-3.4"/>')
CHK = ico(IC['check'], '2.4')


def ring(n):
    return (f'<span class="lring" style="--v:{n}"><svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="18"/>'
            f'<circle class="v" cx="22" cy="22" r="18" pathLength="100" stroke-dasharray="{n} 100"/></svg><b>{n}</b><span class="sr">von 100 Punkten</span></span>')


# Beispielanfragen: frei erfunden, auf der Seite als Beispiel gekennzeichnet
OFFERS = [
  ('bad', 'Bad und Heizung', 'PLZ 44', 88, 'Exklusiv', '45', [('Vorhaben', 'Bad komplett erneuern'), ('Größe', '8 m²'), ('Beginn', 'In 1 bis 3 Monaten')]),
  ('solar', 'Solar und Energie', 'PLZ 30', 81, 'Für 2 Betriebe', '35', [('Vorhaben', 'Anlage mit Speicher'), ('Dach', 'Satteldach, Süden'), ('Haus', 'Eigentum')]),
  ('garten', 'Garten und Landschaft', 'PLZ 70', 76, 'Für 3 Betriebe', '19', [('Vorhaben', 'Trockenmauer am Hang'), ('Länge', '12 m'), ('Beginn', 'Im Frühjahr')]),
]
# Höchstpunkte je Kriterium, genau wie in supabase/leadmarkt.sql
SCORE = [('Telefon', 25, 'Nummer ist plausibel'), ('Kaufsignale', 25, 'Antworten, die für einen Auftrag sprechen'), ('Angaben', 15, 'Alle Fragen beantwortet'),
         ('Sorgfalt', 15, 'In Ruhe ausgefüllt'), ('E-Mail', 12, 'Adresse ist plausibel'), ('Name', 8, 'Vor- und Nachname')]
TRADES = ['Möbel & Innenausbau', 'Bad & Heizung', 'Solar & Energie', 'Elektro', 'Garten & Landschaft', 'Bau & Renovierung', 'Events & Verleih', 'Etwas anderes']
FAQ = [
  ('Was kostet ein Lead?', 'Jede Anfrage hat ihren eigenen Preis. Er hängt vom Gewerk und vom Score ab: je besser die Daten, desto höher. Du siehst ihn immer, bevor du freischaltest. Eine Grundgebühr gibt es nicht.'),
  ('Wie bezahle ich?', 'Über ein Guthaben. In der Beta lädt es dein Ansprechpartner bei TapTell für dich auf. Jede Freischaltung wird davon abgezogen, und du siehst jede Buchung in deinem Konto.'),
  ('Bekommt noch jemand dieselbe Anfrage?', 'Das steht an jeder Anfrage. Exklusive bekommt nur ein Betrieb, alle anderen gehen an höchstens drei.'),
  ('Woher kommen die Anfragen?', 'Aus TapTell-Funnels, in denen Menschen ihr Vorhaben Schritt für Schritt beschreiben. Einzelne tragen wir nach einem persönlichen Kontakt selbst ein. In beiden Fällen muss die Person der Weitergabe an einen Fachbetrieb zugestimmt haben.'),
  ('Wann greift die Garantie?', f'Wenn du innerhalb von {GAR["window"]} Tagen nach dem Kauf {GAR["tries"]} Anrufe an mindestens {GAR["days"]} verschiedenen Tagen einträgst und niemanden erreichst. Dann bekommst du den Preis als Guthaben zurück. Fehlt eine Telefonnummer, gilt die E-Mail-Garantie: {GAR["mails"]} Mails mit mindestens {GAR["gap"]} Tagen Abstand, und nach {GAR["window"]} Tagen keine Antwort. Sobald der Lead bei dir auf „Angebot“ oder „Gewonnen“ stand, endet sie. Die Bedingungen stehen vor dem Kauf an der Anfrage.'),
  ('Hat jede Anfrage eine Telefonnummer?', 'Nein, manche Menschen geben nur ihre E-Mail an. Das siehst du vor dem Kauf. Im Score zählt eine plausible Nummer 25 Punkte, eine Anfrage ohne Nummer hat also weniger.'),
  ('Wie prüft ihr Erstattungen?', 'Jede Meldung bekommt eine Ticketnummer und wird von einem Menschen geprüft. Bei Bedarf fragen wir beim Interessenten nach, ob ihr schon Kontakt hattet. Das Ergebnis siehst du direkt am Lead.'),
  ('Und wenn aus der Anfrage kein Auftrag wird?', 'Dann gibt es kein Geld zurück. Du kaufst die Chance auf ein Gespräch, nicht den Auftrag. Plan deshalb mehrere Anfragen ein und rechne mit deiner eigenen Abschlussquote.'),
  ('Darf ich die Leute anrufen und anschreiben?', 'Verkauft werden nur Anfragen, bei denen die Person zugestimmt hat, dass ein Fachbetrieb sie zu ihrem Vorhaben kontaktiert. Wortlaut und Zeitpunkt der Zustimmung sind gespeichert. Für Newsletter oder andere Werbung gilt sie nicht.'),
  ('Gibt es schon Anfragen für mein Gewerk?', 'Das hängt von Gewerk und Gebiet ab, denn wir sind in der Beta. Wir sagen dir vor dem Start ehrlich, was gerade da ist. Ist es noch zu wenig, melden wir uns, sobald es losgeht.'),
]


def sub(text, pairs):
    for a, b in pairs:
        assert text.count(a) == 1, 'Popup: Stelle nicht gefunden: ' + a[:50]
        text = text.replace(a, b)
    return text


def build():
    src = (ROOT / 'landing' / 'index.html').read_text()
    css = src[src.index('<style>') + 7:src.index('</style>')] + (D / 'landing-branche.css').read_text() + (D / 'landing-leads.css').read_text()
    foot = src[src.index('<footer>'):src.index('</footer>') + 9]
    foot = re.sub(r'href="#([\w-]+)"', r'href="/#\1"', foot.replace('href="#top"', 'href="/"'))
    pop = src[src.index('<!-- ================= Demo-Popup'):src.index('<script src="../src/player.js">')]

    chips = lambda l: ''.join(f'<button type="button" aria-pressed="false" data-v="{e(x)}">{e(x)}</button>' for x in l)
    pop = re.sub(r'(id="dmUse"[^>]*>).*?(</div>)', lambda m: m[1] + chips(TRADES) + m[2], pop, count=1, flags=re.S)
    pop = re.sub(r'(id="dmWhen"[^>]*>).*?(</div>)', lambda m: m[1] + chips(['Bis 5', '5 bis 15', 'Mehr als 15']) + m[2], pop, count=1, flags=re.S)
    pop = pop.replace('Wofür möchtest du TapTell nutzen?', 'Welche Anfragen suchst du?').replace('Wann passt dir ein Termin?', 'Wie viele Anfragen schaffst du im Monat?')
    pop = sub(pop, [
        ('<span class="kick">Kostenlose Demo</span>', '<span class="kick">TapTell Leads</span>'),
        ('Lass uns deinen Funnel zeigen.', 'Zugang anfragen.'),
        ('In 15 Minuten zeigen wir dir, wie dein Funnel mit deinem Logo und deinen Fragen aussieht, und was wir für dich übernehmen. Wir melden uns mit Terminvorschlägen.',
         'Wir prüfen, was es für dein Gewerk und Gebiet gibt, und melden uns. Die Anfrage kostet nichts.'),
        ('<div class="dm-fl"><span>Welche', '<label class="dm-fl"><span>Postleitzahl deines Betriebs</span><input class="dm-in" name="zip" inputmode="numeric" autocomplete="postal-code" maxlength="5" placeholder="z. B. 50667"></label>\n        <div class="dm-fl"><span>Welche'),
        ('um mich wegen der Demo zu kontaktieren', 'um mich wegen TapTell Leads zu kontaktieren'),
        ('id="dmSend">Demo anfragen ', 'id="dmSend">Zugang anfragen '),
        ('Wir melden uns schnellstmöglich mit Terminvorschlägen für deine Demo.', 'Wir schauen nach, was es für dein Gewerk und Gebiet gibt, und melden uns bei dir.'),
    ])

    offers = ''.join(
        f'<article class="lof" data-r style="--d:{i * 70}ms"><div class="pic"><img src="/assets/markt/{img}.webp" width="800" height="480" alt="" loading="lazy" decoding="async"><em>{e(slot)}</em></div>'
        f'<div class="lot"><div><h3>{e(name)}</h3><small>{e(plz)}</small></div>{ring(sc)}</div>'
        f'<dl>{"".join(f"<div><dt>{e(a)}</dt><dd>{e(b)}</dd></div>" for a, b in rows)}</dl>'
        f'<div class="lop"><b>{price} €</b><span>{ico(IC["lock"])}Kontakt nach dem Freischalten</span></div></article>'
        for i, (img, name, plz, sc, slot, price, rows) in enumerate(OFFERS))
    score = ''.join(f'<li><span>{e(n)}<small>{e(t)}</small></span><span class="tr"><i style="--w:{p / 25:.2f};--d2:{150 + i * 60}ms"></i></span><em>{p}</em></li>' for i, (n, p, t) in enumerate(SCORE))
    li = lambda rows, cls='': ''.join(f'<li>{ico(IC[k])}<span>{e(t)}</span></li>' for k, t in rows)
    tries = NUM[GAR['tries']]
    cfg = json.dumps({'preset': '', 'texte': {'use': 'Interesse', 'useKey': 'interesse', 'usePre': 'TapTell Leads: ', 'useNone': 'TapTell Leads: Zugang zum Marktplatz',
                      'when': 'Anfragen im Monat', 'whenKey': 'menge', 'source': 'taptell.de/leads-kaufen', 'subject': 'Zugang zu TapTell Leads', 'send': 'Zugang anfragen '}}, ensure_ascii=False)
    ld = json.dumps({'@context': 'https://schema.org', '@type': 'Service', 'name': 'TapTell Leads', 'provider': {'@type': 'Organization', 'name': 'TapTell', 'url': 'https://taptell.de'},
                     'areaServed': 'DE', 'description': DESC, 'url': URL}, ensure_ascii=False)
    cta = f'<a class="btn grad" data-contact href="#">Zugang anfragen {ARROW}</a>'

    # Rechner: Feld zum Eintippen und Regler je Wert (id, Name, davor, danach, Regler von/bis/Schritt, Start)
    calc = '\n'.join(
        f'        <div class="lcw"><label for="f{k}">{e(name)}</label><span class="lfi">{pre}<input id="f{k}" inputmode="numeric" autocomplete="off" maxlength="9" value="{format(val, ",").replace(",", ".")}">{post}</span>'
        + f'<input type="range" id="r{k}" min="{lo}" max="{hi}" step="{st}" value="{val}" aria-label="{e(name)}"></div>'
        for k, name, pre, post, lo, hi, st, val in [
            (1, 'Preis pro Auftrag (ungefähr)', '', ' €', 250, 15000, 250, 3000), (2, 'Anfragen im Monat', '', '', 1, 50, 1, 10),
            (3, 'Daraus wird ein Auftrag', '1 von ', '', 2, 20, 1, 10), (4, 'Preis pro Anfrage', '', ' €', 5, 100, 1, 29)])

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
      <a href="#ablauf">So funktioniert’s</a><a href="#score">Score</a><a href="#garantie">Garantie</a><a href="#rechner">Rechner</a><a href="#faq">Fragen</a>
    </nav>
    <a class="lin" href="/leads">Anmelden</a>
    <a class="btn dark" data-contact href="#">Zugang anfragen</a>
  </div>
</header>

<main id="top">
<!-- ================= Hero ================= -->
<section class="bh" id="demo">
  <div class="wrap bh-g">
    <div class="bh-t">
      <span class="pill hi" style="--d:0ms"><i></i>TapTell Leads · Beta</span>
      <h1 class="h1 hi" style="--d:80ms">Kauf Anfragen, die zu dir passen.</h1>
      <p class="lead hi" style="--d:160ms">Menschen aus deiner Region beschreiben ihr Vorhaben. Du siehst, was sie brauchen und was der Kontakt kostet. Erst dann entscheidest du, ob du ihn freischaltest.</p>
      <div class="ctas hi" style="--d:240ms">{cta}<a class="btn line" href="#ablauf">So funktioniert’s</a></div>
      <ul class="bh-chk hi" style="--d:320ms"><li>{CHK}Kein Abo</li><li>{CHK}Preis vor dem Kauf</li><li>{CHK}Erreichbarkeits-Garantie</li></ul>
    </div>
    <div class="bh-s">
      <div class="devw hi" style="--d:200ms">
        <div class="dev"><div class="bz"><div class="scr">
          <div class="island"></div>
          <div class="sbar" aria-hidden="true"><span>9:41</span><span class="ic"><svg viewBox="0 0 27 12"><rect x=".5" y=".5" width="23" height="11" rx="3.5" fill="none" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="20" height="8" rx="2" fill="currentColor"/></svg></span></div>
          <div class="host lph" id="lph">
            <div class="lhd"><b>Anfrage</b><span>Guthaben <i id="lbal">150 €</i></span></div>
            <div class="lpi"><img src="/assets/markt/wohnen.webp" width="800" height="480" alt="" fetchpriority="high"><em>Exklusiv</em></div>
            <div class="lot"><div><h3>Esstisch nach Maß</h3><small>PLZ 50 · vor 12 Minuten</small></div>{ring(92)}</div>
            <dl><div><dt>Holz</dt><dd>Eiche, geölt</dd></div><div><dt>Maße</dt><dd>220 × 100 cm</dd></div><div><dt>Gestell</dt><dd>Stahl, schwarz</dd></div><div><dt>Lieferung</dt><dd>In 1 bis 3 Monaten</dd></div></dl>
            <div class="lct" aria-live="polite">
              <div class="lk">{ico(IC["lock"])}<span><b>Kontakt gesperrt</b><small>Name und Kontaktdaten</small></span></div>
              <div class="op" aria-hidden="true"><span class="av">MB</span><span><b>Mara Beispiel</b><small>0171 39200 14 · mara@beispiel.de</small></span></div>
            </div>
            <button type="button" class="lgo" id="lgo"><span class="a">Für 29 € freischalten</span><span class="b" aria-hidden="true">Noch mal ansehen</span></button>
          </div>
        </div></div><span class="home" aria-hidden="true"></span></div>
      </div>
      <span class="livechip hi" style="--d:380ms"><i></i>Beispiel mit erfundenen Daten. Tipp auf Freischalten.</span>
    </div>
  </div>
</section>

<!-- ================= Beispielanfragen ================= -->
<section class="bsec tint" id="anfragen">
  <div class="wrap">
    <div class="sec-head center" data-r>
      <h2 class="h2">Du weißt vorher, was du kaufst.</h2>
      <p class="lead">Vorhaben, Region, Score und Preis stehen offen an jeder Anfrage. So wie bei diesen drei Beispielen.</p>
    </div>
    <div class="lofs">{offers}</div>
    <p class="lnote" data-r>Beispielanfragen mit Beispielpreisen. Echte Preise hängen von Gewerk und Score ab.</p>
  </div>
</section>

<!-- ================= Ablauf ================= -->
<section class="bsec" id="ablauf">
  <div class="wrap">
    <div class="sec-head center" data-r><h2 class="h2">In drei Schritten im Gespräch.</h2></div>
    <div class="bsg">
      <article class="bsc" data-r><span class="num">01</span><h3 class="h4">Aussuchen</h3><p>Du siehst nur Anfragen aus deinem Gewerk und deinem Gebiet. Kommt eine neue rein, meldet sich auf Wunsch dein Handy.</p></article>
      <article class="bsc" data-r style="--d:70ms"><span class="num">02</span><h3 class="h4">Freischalten</h3><p>Der Preis wird von deinem Guthaben abgezogen. Name und Kontaktdaten hast du sofort.</p></article>
      <article class="bsc" data-r style="--d:140ms"><span class="num">03</span><h3 class="h4">Anrufen oder schreiben</h3><p>Direkt aus der Anfrage heraus. Notizen, Angebot und Ergebnis hältst du an derselben Stelle fest.</p></article>
    </div>
    <div class="bcmp lba">
      <div class="no" data-r><h3>Vor dem Kauf siehst du</h3><ul>{li([("list", "Das Vorhaben mit den wichtigsten Angaben"), ("pin", "Das Postleitzahl-Gebiet"), ("gauge", "Den Score und wie er entsteht"), ("phone", "Ob Telefon, E-Mail oder beides dabei ist"), ("users", "Wie viele Betriebe die Anfrage bekommen"), ("tag", "Den Preis")])}</ul></div>
      <div class="yes" data-r style="--d:70ms"><h3>Danach bekommst du</h3><ul>{li([("user", "Name der Person"), ("phone", "Telefonnummer, falls angegeben"), ("mail", "E-Mail-Adresse, falls angegeben"), ("list", "Alle Antworten im Detail"), ("doc", "Einwilligung mit Wortlaut und Zeitpunkt")])}</ul></div>
    </div>
  </div>
</section>

<!-- ================= Score ================= -->
<section class="bsec tint" id="score">
  <div class="wrap bdg">
    <div data-r>
      <h2 class="h2">Der Score zeigt, wie gut eine Anfrage ist.</h2>
      <p class="lead">Jede Anfrage bekommt bis zu 100 Punkte. Du siehst nicht nur die Zahl, sondern auch, wofür es Punkte gab.</p>
      <p class="lead">Geprüft wird, ob die Angaben plausibel sind. Anfragen ohne Einwilligung und doppelte Anfragen halten wir automatisch zurück.</p>
    </div>
    <div class="bdm lsc" data-r style="--d:80ms"><div class="top"><b>So entstehen die 100 Punkte</b></div><ul>{score}</ul></div>
  </div>
</section>

<!-- ================= Garantie ================= -->
<section class="bsec" id="garantie">
  <div class="wrap">
    <div class="lgar" data-r>
      <div class="lgt">
        <h2 class="h2">Niemand meldet sich? Guthaben zurück.</h2>
        <p class="lead"><b>Mit Telefonnummer:</b> {tries} Anrufe an mindestens {NUM[GAR["days"]].lower()} Tagen, alle ohne Erfolg.</p>
        <p class="lead"><b>Nur mit E-Mail:</b> {NUM[GAR["mails"]]} Mails mit {NUM[GAR["gap"]].lower()} Tagen Abstand, nach {GAR["window"]} Tagen keine Antwort.</p>
      </div>
      <ol class="lcl" aria-label="Beispiel für den Ablauf der Garantie">
        <li>{ico(IC["phone"])}<span><b>1. Anruf</b><small>Montag, 10:12</small></span><em>Nicht erreicht</em></li>
        <li>{ico(IC["phone"])}<span><b>2. Anruf</b><small>Montag, 17:40</small></span><em>Nicht erreicht</em></li>
        <li>{ico(IC["phone"])}<span><b>3. Anruf</b><small>Dienstag, 12:05</small></span><em>Nicht erreicht</em></li>
        <li class="ok">{ico(IC["undo"])}<span><b>29 € Guthaben zurück</b><small>Beispiel</small></span></li>
      </ol>
    </div>
    <p class="lnote" data-r>Welche Garantie gilt, siehst du vor dem Kauf. Die Anrufe trägst du innerhalb von {GAR["window"]} Tagen nach dem Kauf ein. Stimmen die Daten nicht, reklamierst du innerhalb von {GAR["claim"]} Tagen. Wir prüfen jede Meldung persönlich und fragen bei Bedarf beim Interessenten nach. Berechtigte Fälle erstatten wir als Guthaben.</p>
  </div>
</section>

<!-- ================= Rechner ================= -->
<section class="bsec tint" id="rechner">
  <div class="wrap">
    <div class="sec-head center" data-r>
      <h2 class="h2">Rechne nach, ob es sich lohnt.</h2>
      <p class="lead">Nicht jede Anfrage wird ein Auftrag. Schieb die Regler oder tipp deine Zahlen ein.</p>
    </div>
    <div class="lca" data-r>
      <form id="lcalc" class="lcf" onsubmit="return false">
{calc}
      </form>
      <div class="lcr" aria-live="polite">
        <small>Zusätzlicher Umsatz im Monat</small>
        <b id="rev">3.000 €</b>
        <p>Im Schnitt <strong id="jobs">1 Auftrag</strong> durch TapTell Leads.</p>
        <dl>
          <div><dt>Kosten für Anfragen</dt><dd id="spend">290 €</dd></div>
          <div><dt>Kosten pro Auftrag</dt><dd id="cost">290 €</dd></div>
          <div><dt>Anteil am Umsatz</dt><dd id="pct">9,7 %</dd></div>
        </dl>
        <p class="s">Rechenbeispiel, keine Zusage. Umsatz ist nicht Gewinn: Material und Arbeitszeit gehen noch ab.</p>
      </div>
    </div>
  </div>
</section>

<!-- ================= Für wen ================= -->
<section class="bsec" id="passt">
  <div class="wrap">
    <div class="sec-head center" data-r><h2 class="h2">Passt das zu deinem Betrieb?</h2></div>
    <div class="bcmp">
      <div class="yes" data-r><h3>Ja, wenn du</h3><ul>{li([("check", "freie Kapazität hast und planbar Aufträge suchst"), ("check", "neue Anfragen am selben Tag anrufst"), ("check", "keine eigene Werbung schalten und betreuen willst"), ("check", "klein anfangen und erst testen möchtest")])}</ul></div>
      <div class="no" data-r style="--d:70ms"><h3>Eher nicht, wenn du</h3><ul>{li([("x", "auf Monate ausgebucht bist"), ("x", "erst nach einer Woche zurückrufst"), ("x", "nur sehr kleine Aufträge annimmst"), ("x", "eine feste Zahl an Aufträgen erwartest")])}</ul></div>
    </div>
  </div>
</section>

<!-- ================= Fragen ================= -->
<section class="bsec faq" id="faq">
  <div class="wrap">
    <div class="sec-head center" data-r><h2 class="h2">Gut zu wissen.</h2></div>
    <div class="qa" data-r>{"".join(faq_item(q, a) for q, a in FAQ)}</div>
  </div>
</section>

<!-- ================= Abschluss ================= -->
<section class="cta" id="abschluss">
  <div class="wrap">
    <div class="cbox lend" data-r>
      <h2 class="h2">Welche Anfragen suchst du?</h2>
      <p class="lead">Nenn uns Gewerk und Postleitzahl. Wir sagen dir, was es gerade gibt, bevor du Guthaben auflädst.</p>
      <div class="ctas">{cta}<a class="btn ghost-d" href="/leads">Ich habe schon einen Zugang</a></div>
    </div>
  </div>
</section>
</main>

{foot}

<div class="bsticky" id="sticky">{cta}</div>

{pop}
<script>window.TT_BRANCHE = {cfg};</script>
<script src="/landing/branche.js?v=2"></script>
<script src="/landing/leads-kaufen.js?v=2"></script>
</body>
</html>
'''
    (ROOT / 'landing' / 'leads-kaufen.html').write_text(page)
