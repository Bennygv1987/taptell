#!/usr/bin/env python3
"""Beiträge hochladen, einplanen, Stand ansehen. Veröffentlicht selbst nie etwas, das macht die Edge Function social-post.
  planen.py stand                              geplante und gesendete Beiträge, Hauptschalter, Konten
  planen.py entwurf <id> …                     Bilder hochladen, Beitrag als Entwurf speichern
  planen.py termin <id> "2027-01-05 18:00"     einplanen (deutsche Zeit); --nachgesehen bei „unklar“
  planen.py freigeben <id> … | bis "2027-02-24"  freigeben, nur nach ausdrücklichem OK des Nutzers (sonst macht er es im Dashboard)
  planen.py weg <id>                           Termin wieder entfernen
  planen.py pruefen                            Zugang bei Meta prüfen: zeigt Seite und Instagram-Konto
  planen.py probe <id>                         bei Instagram vorbereiten, ohne zu veröffentlichen
  planen.py bestaetigen <seite> <instagram>    die vom Nutzer bestätigten Kontonummern speichern
  planen.py an | aus                           Hauptschalter"""
import datetime as dt, hashlib, json, os, re, subprocess, sys, tempfile, time
from zoneinfo import ZoneInfo
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bauen
ROOT = bauen.ROOT; REF = 'ounjoeqznxlnnvcvyaoj'; CLI = ['npx', '-y', 'supabase@2']
def q(s):  # sicher als SQL-Text einsetzen
    if '\0' in s: raise SystemExit('Ungültiges Zeichen')
    return "'" + s.replace("'", "''") + "'"
def sql(text):
    with tempfile.NamedTemporaryFile('w', suffix='.sql') as f:
        f.write('set standard_conforming_strings = on;\n' + text); f.flush()
        r = subprocess.run([*CLI, 'db', 'query', '--linked', '--project-ref', REF, '-o', 'json', '-f', f.name], cwd=ROOT, capture_output=True, text=True)
    m = re.search(r'[\[{].*[\]}]', r.stdout, re.S); d = json.loads(m.group(0)) if m else None
    if r.returncode or (isinstance(d, dict) and d.get('error')): raise SystemExit('Datenbank: ' + str((d or {}).get('error') if isinstance(d, dict) else r.stderr[-500:]))
    return d['rows'] if isinstance(d, dict) and 'rows' in d else d or []
def beitrag(pid):
    o = os.path.join(ROOT, 'social', pid); return o, json.load(open(os.path.join(o, 'beitrag.json')))
def hoch(p, ziel, art):
    """Datei in den Speicher „social“ legen (Name mit Prüfsumme), danach von außen prüfen, dass Meta sie abrufen kann"""
    n, end = os.path.splitext(ziel); ziel = f'{n}-{hashlib.sha256(open(p, "rb").read()).hexdigest()[:12]}{end}'; adr = f'https://{REF}.supabase.co/storage/v1/object/public/social/{ziel}'
    da = lambda: subprocess.run(['curl', '-s', '-o', '/dev/null', '-w', '%{http_code} %{content_type}', '-I', adr], capture_output=True, text=True).stdout == '200 ' + art
    if not da():
        with tempfile.TemporaryDirectory() as t:  # „storage“ kennt kein --project-ref: Verknüpfung nur in einem Wegwerf-Ordner
            os.makedirs(t + '/supabase/.temp'); open(t + '/supabase/.temp/project-ref', 'w').write(REF)
            r = subprocess.run([*CLI, 'storage', 'cp', p, f'ss:///social/{ziel}', '--workdir', t, '--linked', '--experimental', '--content-type', art, '--cache-control', 'max-age=31536000'], cwd=t, capture_output=True, text=True)
        if not da(): raise SystemExit(f'{os.path.basename(p)} nicht hochgeladen: {(r.stderr or r.stdout)[-400:]}')
    return ziel
def entwurf(pid):
    o, d = beitrag(pid); ad = d.get('anzeige'); video = None
    if d.get('film_von'): o = os.path.join(ROOT, 'social', d['film_von'])  # Anzeige mit dem Video eines Reels
    film = os.path.join(o, 'film.json')
    if d.get('spaeter'): raise SystemExit(f'{pid} ist zurückgestellt: {d["spaeter"]}')
    if os.path.exists(film):  # Reel: fertig gerendert mit film.mjs, dieselben Textregeln wie für Bilder
        mp4 = os.path.join(o, 'reel.mp4'); w = bauen.pruefen({**d, 'folien': [{'alt': d.get('alt')}], 'film': json.load(open(film))}, os.path.join(ROOT, 'social', pid))
        if not os.path.exists(mp4) or os.path.getmtime(mp4) < os.path.getmtime(film): w.append('reel.mp4 fehlt oder ist älter als film.json: erst film.mjs laufen lassen')
        if w: raise SystemExit('FEHLER ' + pid + ''.join('\n  - ' + x for x in w))
        video = hoch(mp4, f'{pid}/reel.mp4', 'video/mp4'); bilder = [{'path': hoch(os.path.join(o, 'titel.jpg'), f'{pid}/titel.jpg', 'image/jpeg'), 'alt': d['alt']}]
    else:
        if not bauen.bauen(pid): raise SystemExit('Erst die Fehler beheben, dann einplanen.')
        bilder = [{'path': hoch(os.path.join(o, f'{i}.jpg'), f'{pid}/{i}.jpg', 'image/jpeg'), 'alt': f['alt']} for i, f in enumerate(d['folien'], 1)]
        if ad: bilder.append({'path': hoch(os.path.join(o, 'story.jpg'), f'{pid}/story.jpg', 'image/jpeg'), 'alt': d['folien'][0]['alt']})
    text = d['text'] + ('\n\n' + ' '.join(d['hashtags']) if d.get('hashtags') else '')
    j = dict(id=pid, topic=d.get('thema', ''), caption=text, images=bilder, video=video, channels=d.get('kanaele', ['instagram', 'facebook']), kind='anzeige' if ad else 'beitrag')
    if ad: j['ad'] = ad
    print(pid, '→', sql(f'select social_save({q(json.dumps(j, ensure_ascii=False))}::jsonb) as stand;')[0]['stand'])
def rufen(body):
    n = sql(f'select social_call({q(json.dumps(body))}::jsonb) as n;')[0]['n']
    for _ in range(48):
        time.sleep(3); r = sql(f'select status_code, content, error_msg from net._http_response where id = {int(n)};')
        if r: return r[0].get('content') or r[0].get('error_msg')
    return 'Keine Antwort nach zweieinhalb Minuten'
def stand():
    s = sql('select "on", page_name, ig_name from social_settings;')[0]
    print('Automatik:', 'AN' if s['on'] else 'aus', '| Seite:', s['page_name'] or 'nicht bestätigt', '| Instagram:', s['ig_name'] or 'nicht bestätigt')
    for r in sql("select id, case when kind = 'anzeige' then kind when status = 'geplant' and approved_at is null then 'wartet' else status end as status, topic, to_char(plan_at at time zone 'Europe/Berlin', 'DD.MM.YYYY HH24:MI') as termin, to_char(sent_at at time zone 'Europe/Berlin', 'DD.MM.YYYY HH24:MI') as gesendet from social_posts order by coalesce(sent_at, plan_at, created_at);"):
        print(f"{r['status']:<10} {r['gesendet'] or r['termin'] or '–':<17} {r['id']}  ({r['topic']})")
if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]; w = a[0] if a else ''
    if w == 'stand': stand()
    elif w == 'entwurf' and len(a) > 1: [entwurf(x) for x in a[1:]]
    elif w == 'termin' and len(a) == 3:
        if beitrag(a[1])[1].get('spaeter'): raise SystemExit('Beitrag ist zurückgestellt')
        t = dt.datetime.strptime(a[2], '%Y-%m-%d %H:%M').replace(tzinfo=ZoneInfo('Europe/Berlin'))
        print(a[1], sql(f"select social_plan({q(a[1])}, {q(t.isoformat())}::timestamptz, {'true' if '--nachgesehen' in sys.argv else 'false'}) as s;")[0]['s'], t.strftime('%d.%m.%Y %H:%M'))
    elif w == 'freigeben' and len(a) > 1:
        wo = f"plan_at < {q(dt.date.fromisoformat(a[2]).isoformat())}::date::timestamp at time zone 'Europe/Berlin'" if a[1] == 'bis' else 'id in (' + ','.join(map(q, a[1:])) + ')'
        for r in sql(f"update social_posts set approved_at = now() where status = 'geplant' and approved_at is null and {wo} returning id;"): print('freigegeben', r['id'])
    elif w == 'weg' and len(a) == 2: print(sql(f'select social_plan({q(a[1])}, null) as s;')[0]['s'])
    elif w == 'pruefen': print(rufen({'action': 'check'}))
    elif w == 'probe' and len(a) == 2: print(rufen({'action': 'probe', 'id': a[1]}))
    elif w == 'bestaetigen' and len(a) == 3:
        d = json.loads(rufen({'action': 'check'}))
        if not d.get('ok') or d['page']['id'] != a[1] or (d.get('instagram') or {}).get('id') != a[2]: raise SystemExit('Passt nicht zu dem, was Meta liefert: ' + json.dumps(d, ensure_ascii=False))
        sql(f"update social_settings set page_id={q(a[1])}, page_name={q(d['page']['name'])}, ig_id={q(a[2])}, ig_name={q(d['instagram']['name'])}, updated_at=now() where id=1;"); stand()
    elif w in ('an', 'aus'):
        if w == 'an' and not sql('select page_id from social_settings;')[0]['page_id']: raise SystemExit('Erst Seite und Instagram-Konto bestätigen.')
        sql(f'update social_settings set "on"={"true" if w == "an" else "false"}, updated_at=now() where id=1;'); stand()
    else: raise SystemExit(__doc__)
