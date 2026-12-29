"""Branchenseiten taptell.de/fuer/<slug> erzeugen (wird von src/build.py aufgerufen).

Quelle der Inhalte: src/branchen.json. Gestaltung: Grundstile aus landing/index.html (nur der <style>-Block,
damit Buttons, Handy, Popup und Fußzeile überall gleich aussehen) plus src/landing-branche.css.
Im Handy läuft der echte Feedback-Funnel aus src/templates.js (Demo: es wird nichts gesendet).
Ergebnis: landing/fuer/<slug>.html – nicht von Hand bearbeiten.
"""
import json, pathlib, re, html

D = pathlib.Path(__file__).parent
ROOT = D.parent
e = lambda s: html.escape(str(s), quote=True)

ARROW = '<svg class="mv" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>'
def ico(d, sw='1.9'):
    return f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{d}</svg>'
I = {
  'check': '<path d="m5 12 5 5 9-10"/>',
  'x': '<path d="M7 7l10 10M17 7 7 17"/>',
  'star': '<path d="M12 3.5l2.5 5.2 5.7.7-4.2 3.9 1.1 5.6L12 16.1l-5.1 2.8 1.1-5.6-4.2-3.9 5.7-.7z"/>',
  'msg': '<path d="M4 5h16v11H8l-4 3.5z"/><path d="M8 9.5h8M8 12.5h5"/>',
  'eye': '<path d="M3 3l18 18"/><path d="M10.6 5.1A9.6 9.6 0 0 1 12 5c5 0 8.5 4.5 9.5 7a13 13 0 0 1-2.6 3.7M6.4 6.4C4.3 7.8 3 9.9 2.5 12c1 2.5 4.5 7 9.5 7 1.6 0 3-.4 4.3-1"/>',
  'down': '<path d="M3 7l6 6 4-4 8 8"/><path d="M15 17h6v-6"/>',
  'search': '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  'gauge': '<path d="M4 18a8 8 0 1 1 16 0"/><path d="M12 18l4-6"/>',
  'palette': '<path d="M12 3a9 9 0 0 0 0 18c1.1 0 1.6-.8 1.6-1.6 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.9.7-1.6 1.6-1.6H16a5 5 0 0 0 5-5C21 6.4 17 3 12 3Z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10.5" cy="7.5" r="1"/><circle cx="15" cy="7.5" r="1"/>',
  'qr': '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2"/>',
  'chart': '<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
  'bell': '<path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  'g': '<path d="M20 12.2c0-.6-.1-1.2-.2-1.7H12v3.3h4.5a3.9 3.9 0 0 1-1.7 2.5v2.1h2.7c1.6-1.5 2.5-3.6 2.5-6.2Z"/><path d="M12 20c2.3 0 4.2-.8 5.5-2.1l-2.7-2.1c-.7.5-1.7.8-2.8.8-2.2 0-4-1.5-4.7-3.4H4.6v2.1A8 8 0 0 0 12 20Z"/><path d="M7.3 13.2a4.8 4.8 0 0 1 0-3V8H4.6a8 8 0 0 0 0 7.2z"/><path d="M12 6.8c1.2 0 2.3.4 3.2 1.2l2.4-2.4A8 8 0 0 0 4.6 8l2.7 2.1C8 8.2 9.8 6.8 12 6.8Z"/>',
  'wrench': '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L4 16.8V20h3.2l5.3-5.3a4 4 0 0 0 5.2-5.4l-2.5 2.5-2.3-.6-.6-2.3z"/>',
}
SMILE = {
  1: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 16.2c1.9-1.7 5.1-1.7 7 0M9 10h.01M15 10h.01"/>',
  3: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 15h7M9 10h.01M15 10h.01"/>',
  5: '<circle cx="12" cy="12" r="8.5"/><path d="M8 13.5c2 2.6 6 2.6 8 0M9 10h.01M15 10h.01"/>',
}
PAIN_ICONS = ['eye', 'down', 'search', 'gauge']
PAIN_TINTS = ['var(--lav)', 'var(--pink)', 'var(--peach)', 'var(--mint)']
QR = [1,1,1,0,1,1,1, 1,0,1,0,1,0,1, 1,1,1,0,1,1,1, 0,0,0,1,0,0,0, 1,0,1,1,0,1,1, 0,1,0,0,1,0,1, 1,1,1,0,1,1,0]
GEN = '<!-- automatisch erzeugt aus src/branchen.json + src/landing-branche.css (python3 src/build.py) – nicht von Hand bearbeiten -->'


def phone(host_id, extra='', inert=False):
    return (f'<div class="dev"><div class="bz"><div class="scr" id="scr-{host_id}"{" inert" if inert else ""}>'
            '<div class="island"></div>'
            '<div class="sbar" aria-hidden="true"><span>9:41</span><span class="ic"><svg viewBox="0 0 27 12"><rect x=".5" y=".5" width="23" height="11" rx="3.5" fill="none" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="20" height="8" rx="2" fill="currentColor"/></svg></span></div>'
            f'<div class="host" id="{host_id}"></div>'
            f'</div></div>{extra}</div>')


def faq_item(q, a):
    return ('<div class="qi"><button type="button" aria-expanded="false">' + e(q) +
            '<span class="pl"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></span></button>'
            '<div class="qb"><div><p>' + e(a) + '</p></div></div></div>')


MARK_A, MARK_B = '<!-- branchen:links -->', '<!-- /branchen:links -->'


def links(BR):
    """Footer-Links zu allen Branchenseiten, alphabetisch (eine Liste für Startseite und alle Branchenseiten)."""
    return ''.join(f'<a href="/fuer/{o["slug"]}">{e(o["menu"])}</a>' for o in sorted(BR, key=lambda o: o['menu'].lower()))


def sync_home():
    """Branchen-Links im Footer von landing/index.html zwischen den Markern aktualisieren (läuft vor Variante B)."""
    data = json.loads((D / 'branchen.json').read_text())
    f = ROOT / 'landing' / 'index.html'
    src = f.read_text()
    a, b = src.index(MARK_A) + len(MARK_A), src.index(MARK_B)
    new = src[:a] + links(data['branchen']) + src[b:]
    if new != src:
        f.write_text(new)
    return len(data['branchen'])


def build():
    data = json.loads((D / 'branchen.json').read_text())
    BR, EX, G = data['branchen'], data['examples'], data['gemeinsam']
    src = (ROOT / 'landing' / 'index.html').read_text()
    base_css = src[src.index('<style>') + 7:src.index('</style>')]
    extra_css = (D / 'landing-branche.css').read_text()
    # Demo-Popup der Startseite übernehmen und auf Feedback zuschneiden
    pop = src[src.index('<!-- ================= Demo-Popup'):src.index('<script src="../src/player.js">')]
    # Footer der Startseite übernehmen (gleiche Links, gleiche Texte); Anker zeigen auf die Startseite
    foot = src[src.index('<footer>'):src.index('</footer>') + 9]
    foot = re.sub(r'href="#top"', 'href="/"', foot)
    foot = re.sub(r'href="#([\w-]+)"', r'href="/#\1"', foot)
    out_dir = ROOT / 'landing' / 'fuer'
    out_dir.mkdir(exist_ok=True)
    for old in out_dir.glob('*.html'):
        old.unlink()

    for b in BR:
        slug = b['slug']
        url = f'https://taptell.de/fuer/{slug}'
        popup = pop
        for a_, b_ in (
            ('<h2 id="dmT">Lass uns deinen Funnel zeigen.</h2>', '<h2 id="dmT">Lass uns deinen Feedback-Funnel zeigen.</h2>'),
            ('In 15 Minuten zeigen wir dir, wie dein Funnel mit deinem Logo und deinen Fragen aussieht, und was wir für dich übernehmen. Wir melden uns mit Terminvorschlägen.',
             f'In 15 Minuten siehst du, wie das fertige System für {e(b["deinen"])} aussieht. Wir bauen alles, du gibst nur frei.'),
            ('<button type="button" aria-pressed="false" data-v="Feedback & Bewertungen">', '<button type="button" aria-pressed="true" data-v="Feedback & Bewertungen">'),
        ):
            assert popup.count(a_) == 1, 'Popup: Stelle nicht gefunden: ' + a_[:40]
            popup = popup.replace(a_, b_)

        pains = ''.join(
            f'<article class="bpc" data-r style="--c:{PAIN_TINTS[i % 4]};--d:{i * 60}ms"><span class="ic">{ico(I[PAIN_ICONS[i % 4]])}</span>'
            f'<h3>{e(p["t"])}</h3><p>{e(p["p"])}</p></article>' for i, p in enumerate(b['pains']))
        touch = ''.join(
            f'<div class="btc" data-r style="--d:{(i % 3) * 60}ms"><span class="i">{i + 1:02d}</span><div><b>{e(t["t"])}</b><p>{e(t["p"])}</p></div></div>'
            for i, t in enumerate(b['touch']))
        top = max(v for _, v in b['reasons'])
        reasons = ''.join(
            f'<div class="bdr"><span>{e(n)}</span><span class="tr"><i style="--w:{v / top:.2f};--d2:{200 + i * 90}ms"></i></span><em>{v} %</em></div>'
            for i, (n, v) in enumerate(b['reasons']))
        faqs = ''.join(faq_item(f['q'], f['a']) for f in b['faq'] + [
            {'q': 'Muss ich selbst etwas bauen oder einrichten?', 'a': f'Nein. Wir bauen Funnel, QR-Codes und Dashboard für {b["deinen"]} und richten alles ein. Du bekommst einen fertigen Zugang und kannst sofort starten.'},
            {'q': f'Brauchen meine {b["kunden"]} eine App?', 'a': 'Nein. Der Funnel öffnet sich direkt im Browser. Einfach den QR-Code mit der Handykamera scannen, ohne Download und ohne Anmeldung.'},
            {'q': 'Ist das DSGVO-konform?', 'a': 'TapTell ist für den europäischen Markt gebaut: Die Daten liegen auf Servern in der EU, Einwilligungen werden pro Rückmeldung gespeichert. Tracking für Werbeanzeigen ist standardmäßig aus. Brauchst du es, fragt der Funnel deine Besucher vorher um Erlaubnis.'},
            {'q': 'Was kostet das?', 'a': 'Das hängt davon ab, wie viele Standorte, Bereiche und Funnels du brauchst. Im kostenlosen Erstgespräch bekommst du ein festes Angebot.'},
        ])
        examples = ''.join(
            f'<div class="bex" data-r style="--d:{i * 80}ms"><div class="devw">{phone("ex" + str(i), inert=True)}</div>'
            f'<b>{e(EX[k]["name"])}</b><small>{e(EX[k]["kind"])}</small></div>' for i, k in enumerate(b['examples']))
        qr = ''.join('<i></i>' if v else '<i class="o"></i>' for v in QR)
        cfg = json.dumps({'tpl': b['tpl'], 'img': b.get('img', ''), 'branche': b['label'], 'ex': b['examples'],
                          'exImg': {k: v['img'] for k, v in EX.items() if v.get('img')}}, ensure_ascii=False)
        chip = b.get('chip', 'Beispiel-Funnel – tipp dich durch, es wird nichts gesendet')
        ld = json.dumps({'@context': 'https://schema.org', '@type': 'Service', 'name': f'Feedback-System für {b["label"]}',
                         'provider': {'@type': 'Organization', 'name': 'TapTell', 'url': 'https://taptell.de'},
                         'areaServed': 'DE', 'description': b['desc'], 'url': url}, ensure_ascii=False)

        page = f'''<!DOCTYPE html>
{GEN}
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{e(b["title"])}</title>
<meta name="description" content="{e(b["desc"])}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:title" content="{e(b["title"])}">
<meta property="og:description" content="{e(b["desc"])}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="https://taptell.de/assets/branchen/{b.get("img") or b["tpl"].replace("fb-", "") + ".jpg"}">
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
{base_css}
{extra_css}
</style>
</head>
<body>
<header class="nav" id="nav">
  <div class="wrap">
    <a class="logo" href="/" aria-label="TapTell Startseite"><b>TAP</b>TELL</a>
    <nav class="links" aria-label="Seitennavigation">
      <a href="#ablauf">So funktioniert’s</a><a href="#leistung">Leistungen</a><a href="#beispiele">Beispiele</a><a href="#faq">Fragen</a>
    </nav>
    <a class="btn dark" data-contact href="#">{e(G["cta_nav"])} {ARROW}</a>
  </div>
</header>

<main id="top">
<!-- ================= Hero ================= -->
<section class="bh" id="demo">
  <div class="wrap bh-g">
    <div class="bh-t">
      <span class="pill hi" style="--d:0ms"><i></i>{e(b["eyebrow"])} · Done-for-you</span>
      <h1 class="h1 hi" style="--d:80ms">{e(b["h1"])}</h1>
      <p class="lead hi" style="--d:160ms">{e(b["lead"])}</p>
      <div class="ctas hi" style="--d:240ms">
        <a class="btn grad" data-contact href="#">{e(G["cta"])} {ARROW}</a>
        <a class="btn line" href="#ablauf">{e(G["cta_ablauf"])}</a>
      </div>
      <ul class="bh-chk hi" style="--d:320ms">
        <li>{ico(I["check"], "2.4")}Wir bauen alles für dich</li>
        <li>{ico(I["check"], "2.4")}Ohne App für deine {e(b["kunden"])}</li>
        <li>{ico(I["check"], "2.4")}Server in der EU</li>
      </ul>
    </div>
    <div class="bh-s">
      <div class="devw hi" style="--d:200ms">
        {phone("host1", '<div class="note" id="note1" aria-live="polite"><span class="ni">T</span><div><b id="noteT">Neue Rückmeldung</b><small id="noteS">Demo – es wurde nichts gesendet</small></div></div><span class="home" aria-hidden="true"></span>')}
      </div>
      <span class="livechip hi" style="--d:380ms"><i></i>{e(chip)}</span>
      <div class="fl bh-c1" data-par="-0.05" aria-hidden="true"><div class="fc fcx good hpop" style="--d:520ms"><span class="ic">{ico(I["star"])}</span><div><b>{e(b["good"]["t"])}</b><small>{e(b["good"]["s"])}</small></div></div></div>
      <div class="fl bh-c2" data-par="0.05" aria-hidden="true"><div class="fc fcx bad hpop" style="--d:620ms"><span class="ic">{ico(I["msg"])}</span><div><b>{e(b["bad"]["t"])}</b><small>{e(b["bad"]["s"])}</small></div></div></div>
    </div>
  </div>
</section>

<!-- ================= Painpoints ================= -->
<section class="bsec" id="probleme">
  <div class="wrap">
    <div class="sec-head center" data-r>
      <span class="pill"><i></i>Kennst du das?</span>
      <h2 class="h2">Gute Arbeit allein bringt keine Bewertungen.</h2>
      <p class="lead">Die meisten {e(b["kunden"])} sagen nichts, weder Lob noch Kritik. Genau das kostet {e(b["deinen"])} jeden Tag Sichtbarkeit und Stammkunden.</p>
    </div>
    <div class="bpg">{pains}</div>
  </div>
</section>

<!-- ================= So funktioniert's ================= -->
<section class="bsec tint" id="ablauf">
  <div class="wrap">
    <div class="sec-head center" data-r>
      <span class="pill"><i></i>So funktioniert’s</span>
      <h2 class="h2">Ein Scan. Zwei Wege. Kein Feedback geht verloren.</h2>
      <p class="lead">Deine {e(b["kunden"])} geben in unter einer Minute Feedback. Jeder kann dich mit einem Tipp bei Google bewerten. Wer Kritik hat, erreicht dich zusätzlich direkt.</p>
    </div>
    <div class="bfl" data-r>
      <div><div class="bst"><div class="vis"><div class="qrv" aria-hidden="true">{qr}</div></div><span class="k">Schritt 1</span><h3>Scannen</h3><p>QR-Code mit der Handykamera scannen. Ohne App, ohne Anmeldung.</p></div></div>
      <div><div class="bst"><div class="vis"><div class="smv" aria-hidden="true"><span>{ico(SMILE[1], "1.7")}</span><span>{ico(SMILE[3], "1.7")}</span><span class="on">{ico(SMILE[5], "1.7")}</span></div></div><span class="k">Schritt 2</span><h3>Bewerten</h3><p>Ein Tipp auf den passenden Smiley, danach ein paar kurze Fragen zum Grund.</p></div></div>
      <div class="bfk">
        <div class="bst good"><span class="tag2">{ico(I["g"], "1.6")}</span><div><span class="k">Für alle</span><h3>Google-Bewertung</h3><p>Alle {e(b["kunden"])} können dich mit einem Tipp öffentlich bewerten.</p></div></div>
        <div class="bst bad"><span class="tag2">{ico(I["bell"])}</span><div><span class="k">Bei Kritik</span><h3>Direkt zu dir</h3><p>Wer etwas loswerden will, erreicht dich zusätzlich privat, auf Wunsch sofort per E-Mail.</p></div></div>
      </div>
      <div><div class="bst"><div class="vis"><div class="dbv" aria-hidden="true"><i style="--h:38%"></i><i style="--h:62%"></i><i style="--h:48%"></i><i style="--h:84%"></i><i style="--h:70%"></i><i style="--h:92%"></i></div></div><span class="k">Schritt 3</span><h3>Verbessern</h3><p>Im Dashboard siehst du alle Rückmeldungen, Gründe und Trends.</p></div></div>
    </div>
  </div>
</section>

<!-- ================= Einsatzorte ================= -->
<section class="bsec" id="einsatz">
  <div class="wrap">
    <div class="sec-head center" data-r>
      <span class="pill"><i></i>Wo der QR-Code hängt</span>
      <h2 class="h2">Feedback genau da, wo deine {e(b["kunden"])} sind.</h2>
      <p class="lead">Wir planen mit dir die besten Stellen für {e(b["deinen"])} und liefern die QR-Codes druckfertig in deinem Design.</p>
    </div>
    <div class="btg">{touch}</div>
  </div>
</section>

<!-- ================= Dashboard ================= -->
<section class="bsec tint" id="dashboard">
  <div class="wrap bdg">
    <div data-r>
      <span class="pill"><i></i>Dein Dashboard</span>
      <h2 class="h2">Du siehst, was deine {e(b["kunden"])} wirklich denken.</h2>
      <p class="lead">Jede Rückmeldung landet sofort in deinem Dashboard. Du erkennst, was gut läuft und wo es hakt, bevor es bei Google steht.</p>
      <ul class="wlist">
        <li>{ico(I["check"], "2.2")}Sofort-Alarm per E-Mail bei schlechter Bewertung</li>
        <li>{ico(I["check"], "2.2")}Gründe und Trends auf einen Blick, je Standort oder Bereich</li>
        <li>{ico(I["check"], "2.2")}Eigener Zugang für dich und dein Team</li>
        <li>{ico(I["check"], "2.2")}Auf Wunsch weiter an CRM, Make oder Zapier</li>
      </ul>
    </div>
    <div class="bdm" data-r style="--d:100ms" aria-label="Beispiel eines Dashboards">
      <div class="top"><b>Feedback · letzte 30 Tage</b><span class="demo">Beispieldaten</span></div>
      <div class="bdk"><div><small>Antworten</small><b>186</b></div><div><small>Ø Stimmung</small><b>4,6</b></div><div><small>Zu Google</small><b>71 %</b></div></div>
      <h4>Was am besten ankommt</h4>
      {reasons}
      <div class="bda"><span class="dot"></span><div><b>{e(b["bad"]["t"])}</b><small>{e(b["bad"]["s"])}</small></div><time>vor 2 Min.</time></div>
    </div>
  </div>
</section>

<!-- ================= Done-for-you ================= -->
<section class="bsec" id="leistung">
  <div class="wrap">
    <div class="sec-head center" data-r>
      <span class="pill"><i></i>Done-for-you</span>
      <h2 class="h2">Du lieferst dein Logo. Wir liefern das System.</h2>
      <p class="lead">Keine Software, die du erst lernen musst. Wir bauen alles für {e(b["deinen"])}, fertig eingerichtet und in deinem Design.</p>
    </div>
    <div class="blg">
      <article class="blc" data-r><span class="ico">{ico(I["palette"])}</span><h3 class="h4">Funnel in deinem Design</h3><p>Logo, Farben, Bilder und Fragen passend zu {e(b["deinen"])}. Fühlt sich auf dem Handy an wie eine App.</p></article>
      <article class="blc" data-r style="--d:60ms"><span class="ico">{ico(I["qr"])}</span><h3 class="h4">QR-Code-System</h3><p>Druckfertige QR-Codes und Aufsteller für jeden Einsatzort, auf Wunsch getrennt nach Bereichen.</p></article>
      <article class="blc" data-r style="--d:120ms"><span class="ico">{ico(I["chart"])}</span><h3 class="h4">Dashboard für dich</h3><p>Alle Rückmeldungen, Gründe und Trends an einem Ort, mit eigenem Zugang für dich und dein Team.</p></article>
      <article class="blc" data-r><span class="ico">{ico(I["bell"])}</span><h3 class="h4">Sofort-Alarm bei Kritik</h3><p>Schlechte Bewertungen erreichen dich sofort per E-Mail, damit du schnell reagieren kannst.</p></article>
      <article class="blc" data-r style="--d:60ms"><span class="ico">{ico(I["star"])}</span><h3 class="h4">Google-Bewertung mit einem Tipp</h3><p>Wir hinterlegen deinen Bewertungslink. Deine {e(b["kunden"])} landen direkt an der richtigen Stelle.</p></article>
      <article class="blc" data-r style="--d:120ms"><span class="ico">{ico(I["wrench"])}</span><h3 class="h4">Änderungen machen wir</h3><p>Neue Frage, neues Bild, neue Aktion: Sag uns Bescheid. Du musst nie selbst in einen Editor.</p></article>
    </div>
    <div class="bcmp" data-r>
      <div class="no"><h3>Selbst zusammenbauen</h3><ul>
        <li>{ico(I["x"], "2.2")}Tools vergleichen, Formulare bauen, Texte schreiben</li>
        <li>{ico(I["x"], "2.2")}QR-Codes, Google-Link und E-Mails selbst einrichten</li>
        <li>{ico(I["x"], "2.2")}Abende vor dem Rechner statt im Betrieb</li>
      </ul></div>
      <div class="yes"><h3>Mit TapTell</h3><ul>
        <li>{ico(I["check"], "2.2")}Ein Gespräch, danach bauen wir alles für dich</li>
        <li>{ico(I["check"], "2.2")}Fertiges System aus Funnel, QR-Codes und Dashboard</li>
        <li>{ico(I["check"], "2.2")}Du konzentrierst dich auf deine {e(b["kunden"])}</li>
      </ul></div>
    </div>
  </div>
</section>

<!-- ================= Echte Beispiele ================= -->
<section class="bsec tint" id="beispiele">
  <div class="wrap">
    <div class="sec-head center" data-r>
      <span class="pill"><i></i>Echte Beispiele</span>
      <h2 class="h2">Feedback-Funnels, die wir schon gebaut haben.</h2>
      <p class="lead">Jeder Funnel ist individuell: eigenes Design, eigene Fragen, eigene Wege. So sehen echte TapTell-Funnels auf dem Handy aus.</p>
    </div>
    <div class="beg">{examples}</div>
  </div>
</section>

<!-- ================= Ablauf ================= -->
<section class="bsec" id="schritte">
  <div class="wrap">
    <div class="sec-head center" data-r>
      <span class="pill"><i></i>In drei Schritten</span>
      <h2 class="h2">Vom Gespräch zum fertigen System.</h2>
    </div>
    <div class="bsg">
      <article class="bsc" data-r><span class="num">01</span><h3 class="h4">Kostenloses Erstgespräch</h3><p>In 15 Minuten lernen wir {e(b["deinen"])} kennen und zeigen dir, wie dein Feedback-System aussehen kann.</p></article>
      <article class="bsc" data-r style="--d:80ms"><span class="num">02</span><h3 class="h4">Wir bauen alles</h3><p>Funnel, QR-Codes und Dashboard in deinem Design. Du schaust drüber und gibst frei.</p></article>
      <article class="bsc" data-r style="--d:160ms"><span class="num">03</span><h3 class="h4">Live gehen</h3><p>QR-Codes aufstellen, fertig. Ab dem ersten Scan landet jedes Feedback in deinem Dashboard.</p></article>
    </div>
  </div>
</section>

<!-- ================= Fragen ================= -->
<section class="bsec faq" id="faq">
  <div class="wrap">
    <div class="sec-head center" data-r>
      <span class="pill"><i></i>Fragen</span>
      <h2 class="h2">Gut zu wissen.</h2>
    </div>
    <div class="qa" data-r>{faqs}</div>
  </div>
</section>

<!-- ================= Abschluss ================= -->
<section class="cta" id="abschluss">
  <div class="wrap">
    <div class="cbox" data-r>
      <h2 class="h2">{e(b["cta"])}</h2>
      <p class="lead">Wir zeigen dir in 15 Minuten, wie das fertige System für {e(b["deinen"])} aussieht. Kostenlos und unverbindlich.</p>
      <div class="ctas">
        <a class="btn grad" data-contact href="#">{e(G["cta"])} {ARROW}</a>
        <a class="btn ghost-d" href="#demo">{e(G["cta_nochmal"])}</a>
      </div>
      <div class="devw" aria-hidden="true">{phone("host3", inert=True)}</div>
    </div>
  </div>
</section>
</main>

{foot}

<div class="bsticky" id="sticky"><a class="btn grad" data-contact href="#">{e(G["cta"])} {ARROW}</a></div>

{popup}
<script src="/src/player.js"></script>
<script src="/src/templates.js"></script>
<script>window.TT_BRANCHE = {cfg};</script>
<script src="/landing/branche.js"></script>
</body>
</html>
'''
        (out_dir / f'{slug}.html').write_text(page)
    return [b['slug'] for b in BR]


if __name__ == '__main__':
    print('Branchenseiten:', ', '.join(build()))
