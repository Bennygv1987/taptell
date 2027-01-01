import pathlib, base64, shutil
d = pathlib.Path(__file__).parent
r = lambda n: (d/n).read_text()
logo = 'data:image/png;base64,' + base64.b64encode((d/'logo-t.png').read_bytes()).decode()
mark = 'data:image/jpeg;base64,' + base64.b64encode((d/'logo-mark.jpg').read_bytes()).decode()
touch = 'data:image/jpeg;base64,' + base64.b64encode((d/'logo-touch.jpg').read_bytes()).decode()
sym = (d/'logo-symbol.svg').read_text().strip()
logow = 'data:image/png;base64,' + base64.b64encode((d/'logo-w.png').read_bytes()).decode()
import re as _re
import json as _json_mod
# Dashboard-Code: alle Dateien aus src/app/ in Reihenfolge ihres Namens, zusammen in einer Funktion
APP = '(function(){\n"use strict";\n' + ''.join(p.read_text() for p in sorted((d/'app').glob('*.js'))) + '})();\n'
# supabase-js fest gepinnt – dieselben Werte wie in app.js (SUPABASE_JS / SUPABASE_JS_SRI)
_m = _re.search(r"var SUPABASE_JS = '([^']+)', SUPABASE_JS_SRI = '([^']+)'", APP)
SUPABASE_JS, SUPABASE_JS_SRI = _m.group(1), _m.group(2)
app = APP.replace('%%TT_LOGO%%', logo).replace('%%TT_LOGO_W%%', logow).replace('%%TT_MARK%%', mark).replace('%%TT_SYM%%', sym)
mail_module = (d.parent/'supabase/functions/_shared/automation-mail.mjs').read_text()
mail_script = 'var TTMail = (function(){\n' + mail_module.replace('export function ', 'function ').replace('export const ', 'const ') + '\nreturn {LOST_REASONS, leadStages, FOLLOW_DEFAULTS, followConfig, followMail, followSamples, LEAD_STATUS, FEEDBACK_STATUS, BEWERBUNG_STATUS, MAIL_WORDS, mailWords, kindText, automationMessage, sampleLead, varsFor, renderText, withLeadLink, mailDesign, CF_GROUPS, confirmTone, CF_ARTS, CF_TONES, confirmOpts, NF_ARTS, notifyOpts, leadCardFmt, briefNamed, briefCard, inCan, interestOf, confirmSender, senderError};})();'
job_module = (d.parent/'api/_job.js').read_text()
mail_script += '\nvar TTJob = (function(){\n' + job_module.replace('export function ', 'function ').replace('export const ', 'const ') + '\nreturn {JOB_TYPES, JOB_UNITS, jobMissing, jobLive, jobKey, jobLd};})();'
report_module = (d.parent/'supabase/functions/_shared/report.mjs').read_text()
mail_script += '\nvar TTReport = (function(){\n' + report_module.replace('export function ', 'function ') + '\nreturn {reportData, reportMail, monthKey, monthBefore, monthName, funnelKind};})();'
msg_module = (d.parent/'supabase/functions/_shared/client-mail.mjs').read_text()
mail_script += '\nvar TTMsg = (function(){\n' + msg_module.replace('export function ', 'function ').replace('export const ', 'const ') + '\nreturn {MSG_KINDS, MSG_GO, msgClean, msgError, msgOpen, msgCount, msgNeedsOpen, msgFill, msgUrl, msgSalute, clientMail};})();'
def page(config_tag):
    return f"""<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>TapTell – Mobile Funnels</title>
<meta name="theme-color" id="tcol" content="#fafafa">
<script>try{{var t=localStorage.getItem('tt-theme')==='dark'?'dark':'light',d=document.documentElement,a=localStorage.getItem('tt-accent');d.setAttribute('data-theme',t);var n=localStorage.getItem('tt-neu');if(n!=='0'){{d.classList.add('ttn');if(n==='2')d.classList.add('ttn-mini')}}if(t==='dark')document.getElementById('tcol').content='#09090b';if(/^#[0-9a-f]{{6}}$/i.test(a||'')){{d.setAttribute('data-accent','');d.style.setProperty('--bc',a)}}}}catch(e){{}}</script>
<link rel="icon" href="/assets/icon/favicon.ico" sizes="32x32">
<link rel="icon" type="image/svg+xml" href="/assets/icon/favicon.svg">
<link rel="apple-touch-icon" href="/assets/app/apple-touch-icon.png?v=2">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="preload" as="script" href="{SUPABASE_JS}" integrity="{SUPABASE_JS_SRI}" crossorigin="anonymous">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="TapTell">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400;500&display=swap">
<style id="player-css">
{r('player.css')}
</style>
<style>
{r('grafik.css')}
{r('app.css')}
{r('app-neu.css')}
{r('login.css')}
</style>
{config_tag}
</head>
<body>
<div id="app"></div>
<script id="player-js">
{r('player.js')}
</script>
<script>
{r('templates.js')}
</script>
<script>
{r('media.js')}
{mail_script}
{app}
</script>
</body>
</html>
"""
(d/'funnel-studio.html').write_text(page(''))
dep = d/'deploy'; dep.mkdir(exist_ok=True)
(dep/'index.html').write_text(page('<script src="config.js"></script>'))
# Öffentliche Konfiguration (URL + publishable key) fest einbauen: spart beim Funnel die blockierende Anfrage an /config.js
_cfg = (d.parent/'config.js').read_text()
_cu = (_re.search(r"supabaseUrl:\s*'([^']*)'", _cfg) or [None, ''])[1]
_ck = (_re.search(r"supabaseAnonKey:\s*'([^']*)'", _cfg) or [None, ''])[1]
FCFG = _json_mod.dumps({'supabaseUrl': _cu, 'supabaseAnonKey': _ck})
f_tpl = f"""<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#ffffff">
<title>Funnel</title>
<link rel="preconnect" href="{_cu}" crossorigin>
<!--TT_HEAD-->
<style>
html,body{{margin:0;min-height:100%}}html{{-webkit-text-size-adjust:100%;overscroll-behavior-y:none}}.tt-embed #funnel{{min-height:0!important}}#funnel{{min-height:100vh;min-height:100dvh;display:flex;flex-direction:column;padding-top:env(safe-area-inset-top)}}#funnel>.fp{{flex:1}}.tt-msg{{font:15px/1.5 system-ui,sans-serif;color:#6b7280;text-align:center;padding:90px 24px}}
{r('player.css')}
</style>
<script>window.FS_CONFIG={FCFG};</script>
</head>
<body>
<div id="funnel"><div class="tt-msg">Lädt …</div></div>
<!--TT_DATA-->
<script>
{r('player.js')}
</script>
<script>
{r('f.runtime.js')}
</script>
</body>
</html>
"""
(dep/'f.html').write_text(f_tpl.replace('<!--TT_HEAD-->\n', '').replace('<!--TT_DATA-->\n', ''))
# Vorlage für die Edge-Funktion api/f.js (liefert den Funnel samt Daten in einer Antwort aus dem CDN)
(d.parent/'api').mkdir(exist_ok=True)
# Brief mit Namen: dieselbe Zeichnung wie in der Mail für die Vorschau im Dashboard
(d.parent/'assets/mail/js').mkdir(exist_ok=True)
for _q, _z in (('_brief.js', 'brief.js'), ('avatar.js', 'avatar.js')): shutil.copyfile(d.parent/'api'/_q, d.parent/'assets/mail/js'/_z)
(d.parent/'api/_f-template.js').write_text('// automatisch erzeugt von src/build.py – nicht von Hand ändern\nexport default ' + _json_mod.dumps(f_tpl) + ';\n')

# fertige Dateien ins Projekt-Root kopieren (dort liegt die deploybare App)
# app.html = Dashboard für das Hosting. index.html = dasselbe nur für die lokale Entwicklung
# (gitignored und in .vercelignore): Auf Vercel hat eine vorhandene index.html Vorrang vor den Rewrites,
# dann könnte taptell.de unter / nie die Landingpage zeigen.
# Gehostetes Dashboard: Schrift über den eigenen Proxy (api/gf.js), keine Verbindung zu Google.
# Die lokale index.html lädt weiter direkt von Google (lokal gibt es keine Edge-Funktion).
_app = (dep/'index.html').read_text()
for _a, _b in (('<link rel="preconnect" href="https://fonts.googleapis.com">\n', ''), ('<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n', ''), ('href="https://fonts.googleapis.com/css2?', 'href="/gf/css2?')):
    assert _a in _app, _a
    _app = _app.replace(_a, _b)
# Gehostet: Vorlagen und Dashboard-Code als eigene Datei mit Prüfsumme im Namen. Sie bleibt dauerhaft im
# Browser-Cache (samt fertig übersetztem Code), beim Neuladen kommt nur noch das kleine HTML neu.
# Der Player bleibt eingebettet (HTML-Export liest ihn aus #player-js).
import hashlib as _hl
_blk = f"<script>\n{r('templates.js')}\n</script>\n<script>\n{r('media.js')}\n{mail_script}\n{app}\n</script>"
assert _blk in _app, 'App-Skriptblock nicht gefunden'
_js = r('templates.js') + '\n;\n' + r('media.js') + '\n' + mail_script + '\n' + app + '\n'
_name = 'a-' + _hl.sha256(_js.encode()).hexdigest()[:12] + '.js'
_ad = d.parent/'assets/app'
for _old in _ad.glob('a-*.js'):
    if _old.name != _name: _old.unlink()
(_ad/_name).write_text(_js)
_app = _app.replace(_blk, f'<script src="/assets/app/{_name}"></script>')
_app = _app.replace('<link rel="manifest" href="/manifest.webmanifest">\n', f'<link rel="manifest" href="/manifest.webmanifest">\n<link rel="preload" as="script" href="/assets/app/{_name}">\n', 1)
# Gehostet gibt es das Vercel-Bild-CDN: Vorschauen und Editor laden Bilder in passender Größe (FP.ioImg)
_app = _app.replace('</title>\n', '</title>\n<script>window.__TT_IO=1</script>\n', 1)
assert '__TT_IO=1' in _app
(d.parent/'app.html').write_text(_app)
for n in ('index.html', 'f.html'): shutil.copyfile(dep/n, d.parent/n)

# ---- vercel.json: reservierte Adressen aus app.js (RESERVED_SLUGS) in den Kurzlink-Rewrite übernehmen ----
import json as _json
_res = _re.findall(r"'([a-z0-9-]+)'", _re.search(r"var RESERVED_SLUGS = \[([^\]]+)\]", APP).group(1))
_vp = d.parent/'vercel.json'; _old = _vp.read_text()
_src = '/:slug((?!(?:' + '|'.join(_res) + ')$)[a-z0-9][a-z0-9-]*)'
_new = _re.sub(r'"/:slug\((?:[^"\\]|\\.)*"', lambda m: _json.dumps(_src), _old, count=1)
_json.loads(_new)  # bleibt gültiges JSON
if _new != _old: _vp.write_text(_new); print('vercel.json: reservierte Adressen aktualisiert')
print('built', (d/'funnel-studio.html').stat().st_size//1024, 'KB')

# ---- leads.html: Marktplatz „TapTell Leads“ (taptell.de/leads) aus src/markt/, eigenständige Seite mit den Dashboard-Stilen (app.css) ----
# leads-demo.html ist dieselbe Seite mit Beispieldaten, nur lokal (gitignored und in .vercelignore).
_ic = _re.search(r"var IP = (\{.*?\n\});", (d/'app/01-basis.js').read_text(), _re.S).group(1)
_av = (d/'app/10-uebersicht.js').read_text(); _av = _av[_av.index('var BA_COLORS'):_av.index('/* Art des Funnels')]
_gs = (d/'app/10-geschlecht.js').read_text(); _av += '\n' + _gs[_gs.index('var GN_M'):_gs.index('/* {s, by')]  # Vornamen-Schätzung für „Personen“
_mjs = (d/'markt/markt.js').read_text().replace('/*%%ICONS%%*/{}', _ic).replace('/*%%AVATAR%%*/', _av).replace('/*%%INDUSTRIES%%*/[]', _re.search(r"var INDUSTRIES = (\[[^\]]+\]);", (d/'app/30-konto-kunden.js').read_text()).group(1))
assert _ic in _mjs and 'function boringAvatar' in _av
def _leads(demo):
    font = 'https://fonts.googleapis.com/css2?' if demo else '/gf/css2?'
    head = '' if demo else f'<script>window.FS_CONFIG={FCFG};</script>\n<link rel="preconnect" href="{_cu}" crossorigin>\n<script src="{SUPABASE_JS}" integrity="{SUPABASE_JS_SRI}" crossorigin="anonymous" defer></script>\n'
    js = 'const MARK=' + _json.dumps(mark) + ', LOGO=' + _json.dumps(logo) + ', LOGOW=' + _json.dumps(logow) + ', SYM=' + _json.dumps(sym) + ';\n' + _mjs
    run = f"<script>{(d/'markt/demo.js').read_text()}</script>\n<script>(() => {{\n{js}}})();</script>" if demo else f'<script type="module">\n{js}</script>'
    return f"""<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex">
<title>TapTell Leads</title>
<script>try{{document.documentElement.setAttribute('data-theme',localStorage.getItem('tt-theme')==='dark'?'dark':'light');if(localStorage.getItem('tt-neu')!=='0')document.documentElement.classList.add('ttn')}}catch(e){{document.documentElement.classList.add('ttn')}}</script>
<link rel="icon" href="/assets/icon/favicon.ico" sizes="32x32">
<link rel="icon" type="image/svg+xml" href="/assets/icon/favicon.svg">
<link rel="manifest" href="/leads.webmanifest">
<link rel="apple-touch-icon" href="/assets/app/apple-touch-icon.png?v=2">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Leads">
<meta name="theme-color" content="#ffffff">
<link rel="stylesheet" href="{font}family=Geist:wght@400;500;600;700&display=swap">
{head}<style>
{r('app.css')}{(d/'markt/markt.css').read_text()}{r('app-neu.css')}{(d/'markt/markt-neu.css').read_text()}</style>
</head>
<body>
<div id="app"></div>
{run}
</body>
</html>
"""
(d.parent/'leads.html').write_text(_leads(False)); (d.parent/'leads-demo.html').write_text(_leads(True))
print('leads.html erzeugt')

_rep = (d/'app/15c-popups.js').read_text(); _rep = _rep[_rep.index('function popArt('):_rep.index('/* repArt:Ende')]  # Grafik zu „Problem melden“
_sti = (d/'app/12-leadscore.js').read_text(); _sti = _sti[_sti.index('function stIcon('):_sti.index('function stPick(')]
# ---- lead.html: ein Eingang ohne Login (taptell.de/lead#…, Link aus der Benachrichtigungs-Mail) aus src/lead/ ----
(d.parent/'lead.html').write_text(f"""<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow">
<meta name="referrer" content="no-referrer">
<title>Anfrage</title>
<link rel="icon" href="/assets/icon/favicon.ico" sizes="32x32">
<link rel="icon" type="image/svg+xml" href="/assets/icon/favicon.svg">
<meta name="theme-color" content="#ffffff">
<link rel="preconnect" href="{_cu}" crossorigin>
<link rel="stylesheet" href="/gf/css2?family=Geist:wght@400;500;600;700&amp;display=swap" media="print" onload="this.media='all'">
<style>
{r('grafik.css')}{(d/'lead/lead.css').read_text()}</style>
</head>
<body>
<main id="app"></main>
<script>window.FS_CONFIG={FCFG};</script>
<script>(function(){{
{(d/'lead/lead.js').read_text().replace('/*%%AVATAR%%*/', _av).replace('/*%%STICON%%*/', _sti).replace('/*%%REPART%%*/', _rep).replace('/*%%GEOHINT%%*/', '\n'.join(_re.findall(r"^var GEO_(?:EST_ALL|HINT) = .*$", (d/'app/14-standort.js').read_text(), _re.M))).replace('/*%%UA%%*/', 'var uaInfo = ' + _re.search(r'FP\.uaInfo = (function\(ua\)\{.*?\n\});', (d/'player.js').read_text(), _re.S).group(1) + ';')}}})();</script>
</body>
</html>
""")
print('lead.html erzeugt')

# ---- swipe.html: offene Anfragen als Kartenstapel ohne Login (taptell.de/swipe#…) aus src/lead/swipe.*, Grafik aus 50-nachrichten.js ----
_sa = (d/'app/50-nachrichten.js').read_text(); _sa = _sa[_sa.index('function swipeArt('):_sa.index('/* ---- Inhalt eines Popups')]
_pa = _rep[:_rep.index('/* repArt:Anfang')]
(d.parent/'swipe.html').write_text(f"""<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow">
<meta name="referrer" content="no-referrer">
<title>TapTell Swipe</title>
<link rel="icon" href="/assets/icon/favicon.ico" sizes="32x32">
<link rel="icon" type="image/svg+xml" href="/assets/icon/favicon.svg">
<meta name="theme-color" content="#ffffff">
<link rel="preconnect" href="{_cu}" crossorigin>
<link rel="stylesheet" href="/gf/css2?family=Geist:wght@400;500;600;700&amp;display=swap" media="print" onload="this.media='all'">
<style>
{r('grafik.css')}{(d/'lead/lead.css').read_text()}{(d/'lead/swipe.css').read_text()}</style>
</head>
<body>
<main id="app"></main>
<script>window.FS_CONFIG={FCFG};</script>
<script>(function(){{
{(d/'lead/swipe.js').read_text().replace('/*%%AVATAR%%*/', _av).replace('/*%%STICON%%*/', _sti).replace('/*%%ART%%*/', _pa + _sa).replace('/*%%SYM%%*/', 'var SYM = ' + _json.dumps(sym) + ';')}}})();</script>
</body>
</html>
""")
print('swipe.html erzeugt')

# ---- lead-angebot.html: ein Lead per Mail zum Direktkauf (taptell.de/lead-angebot#…), gleiche Karte wie lead.html ----
(d.parent/'lead-angebot.html').write_text(f"""<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow">
<meta name="referrer" content="no-referrer">
<title>Lead-Angebot</title>
<link rel="icon" href="/assets/icon/favicon.ico" sizes="32x32">
<link rel="icon" type="image/svg+xml" href="/assets/icon/favicon.svg">
<meta name="theme-color" content="#ffffff">
<link rel="preconnect" href="{_cu}" crossorigin>
<link rel="stylesheet" href="/gf/css2?family=Geist:wght@400;500;600;700&amp;display=swap" media="print" onload="this.media='all'">
<style>
{(d/'lead/lead.css').read_text()}{(d/'lead/kauf.css').read_text()}</style>
</head>
<body>
<main id="app"></main>
<script>window.FS_CONFIG={FCFG};</script>
<script>(function(){{
{(d/'lead/kauf.js').read_text().replace('/*%%AVATAR%%*/', _av).replace('/*%%REGION%%*/', _re.search(r"^const (REGION = .*)$", (d/'markt/markt.js').read_text(), _re.M).group(1).join(('var ', '')))}}})();</script>
</body>
</html>
""")
print('lead-angebot.html erzeugt')

# ---- embed.js: Einbetten auf Kunden-Websites (Player + CSS + Laufzeit in einer Datei) ----
(d.parent/'embed.js').write_text('/* TapTell Embed – automatisch erzeugt aus src/embed.runtime.js, src/player.js, src/player.css */\n'
  + 'window.__TT_PLAYER_CSS=' + _json.dumps(r('player.css').replace('url(/assets/fonts/', 'url(https://taptell.de/assets/fonts/')) + ';\n'
  + r('player.js') + '\n' + r('embed.runtime.js'))

# ---- Startseite Variante B (Headline links, Grafik rechts) aus Variante A erzeugen ----
# landing/index.html bleibt die einzige Quelle; Variante B bekommt nur anderes Hero-Layout (src/landing-b.css).
# Welche Variante unter taptell.de/ läuft, stellt der Admin im Dashboard ein (api/home.js).
import sys as _sys
_sys.path.insert(0, str(d))
import branchen as _branchen
print('Startseite: Branchen-Links im Footer aktualisiert (%d)' % _branchen.sync_home())
_la = (d.parent/'landing'/'index.html').read_text()
_lb = _la
for _a, _b in (
    ('<!-- FIKTIV: Kundenbilder', '<div class="hcopy">\n    <!-- FIKTIV: Kundenbilder'),
    ('      <a class="btn line" href="#funktionen">So funktioniert\u2019s</a>\n    </div>\n', '      <a class="btn line" href="#funktionen">So funktioniert\u2019s</a>\n    </div>\n    </div>\n'),
    ('<h1 class="h1 hi" id="heroT" style="--d:80ms">Instant Data. Made Simple.</h1>', '<h1 class="h1 hi" id="heroT" style="--d:80ms">Instant Data.<br><span class="grad-t">Made Simple.</span></h1>'),
):
    assert _lb.count(_a) == 1, 'Startseite B: Stelle nicht gefunden: ' + _a[:50]
    _lb = _lb.replace(_a, _b)
_i = _lb.index('</style>')
_lb = _lb[:_i] + '\n' + (d/'landing-b.css').read_text() + _lb[_i:]
_lb = _lb.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<link rel="canonical" href="https://taptell.de/">', 1)
_lb = _lb.replace('<html lang="de">', '<!-- automatisch erzeugt aus landing/index.html + src/landing-b.css (python3 src/build.py) – nicht von Hand bearbeiten -->\n<html lang="de">', 1)
(d.parent/'landing'/'index-b.html').write_text(_lb)
print('landing/index-b.html erzeugt')

# ---- Startseite Variante „Neu“ (ruhiger Stil, echte Funnels auf Handys) ----
import startneu as _startneu
_startneu.build()
print('landing/index-neu.html erzeugt')

# ---- Branchenseiten taptell.de/fuer/<branche> aus src/branchen.json erzeugen ----
print('landing/fuer erzeugt:', ', '.join(_branchen.build()))

# ---- Verkaufsseite taptell.de/leads-kaufen (Betriebe, die Leads kaufen wollen) ----
import leadseite as _leadseite
_leadseite.build()
print('landing/leads-kaufen.html erzeugt')

# ---- Verkaufsseite taptell.de/mitarbeiter-gewinnen (Social Recruiting) ----
import recruitingseite as _recruiting
_recruiting.build()
print('landing/mitarbeiter-gewinnen.html erzeugt')

# ---- Verkaufsseite taptell.de/immersive-funnels (3D-Szene, Film beim Scrollen) ----
import immersivseite as _immersiv
_immersiv.build()
print('landing/immersive-funnels.html erzeugt')

# ---- Preisseite taptell.de/preise (noch nicht verlinkt, noindex) ----
import preisseite as _preise
_preise.build()
print('landing/preise.html erzeugt')
