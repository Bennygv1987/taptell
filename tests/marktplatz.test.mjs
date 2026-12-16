/* Marktplatz: Vorbelegung je Funnel und die Regeln, die im Datenbank-Skript nie verloren gehen dürfen */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const root = new URL('..', import.meta.url), read = f => fs.readFileSync(new URL(f, root), 'utf8');
const src = read('src/app/35-marktplatz.js'), sql = read('supabase/leadmarkt.sql');
const M = new Function('REMOTE', 'FP', src + ';return {mkCents, mkEur, mkPasses, mkQuestions, mkDefaults, mkShowable, mkPrice, MK_TEXT};')(false, {keyOf:b => b.props.key || b.id});

test('Beträge: Komma, Punkt und Tausender', () => {
  assert.equal(M.mkCents('45'), 4500); assert.equal(M.mkCents('12,50'), 1250); assert.equal(M.mkCents('1.500,5'), 150050); assert.equal(M.mkCents('x'), 0); assert.equal(M.mkCents('-20'), -2000);
});
test('Vorbelegung: PLZ und Einwilligung erkannt, Kontaktfelder nie in der Vorschau', () => {
  const qs = M.mkQuestions({pages:[{name:'A', blocks:[
    {id:'1', type:'choice', props:{key:'dach', question:'==Dach==?', options:[{label:'Satteldach'}, {label:'Flach'}]}},
    {id:'2', type:'input', props:{key:'plz', label:'Postleitzahl', inputType:'number'}}, {id:'3', type:'input', props:{key:'name', label:'Name'}},
    {id:'4', type:'checkbox', props:{text:'AGB gelesen'}}, {id:'5', type:'checkbox', props:{key:'ok', text:M.MK_TEXT}}]}]});
  const d = M.mkDefaults(qs);
  assert.equal(d.zip_key, 'plz'); assert.equal(d.consent_key, 'ok'); assert.deepEqual(d.preview_keys, ['dach']); assert.equal(d.enabled, false); assert.equal(qs[0].label, 'Dach?');
});
test('Datenbank: alles gesperrt, Angebot verrät keine Kontaktdaten, Kauf sperrt die Zeile', () => {
  for(const t of ['market_funnels', 'market_buyers', 'market_offers', 'market_sales', 'market_ledger', 'market_links', 'market_costs', 'market_settings', 'market_attempts', 'market_sms']) assert.ok(sql.includes(`create table if not exists public.${t}`) && sql.split("foreach t in array")[1].includes(`'${t}'`));
  const body = n => sql.split(`function public.${n}(`)[1].split('end $$;')[0];
  assert.ok(!/l\.name|l\.data|'lead_id'|'phone', l\.phone/.test(body('market_feed')));
  assert.ok(/left\(o\.zip, 3\)/.test(body('market_feed')));
  assert.ok(/where id = p_offer for update/.test(body('market_buy')));
  assert.ok(/exception when others/.test(body('market_new_lead')));
  for(const n of ['market_admin', 'market_withdraw', 'market_claim_decide', 'market_topup', 'market_buyer_save', 'market_funnel_get', 'market_funnel_save', 'market_link_save', 'market_link_set', 'market_link_delete', 'market_funnel_public', 'market_margin', 'market_cost_save', 'market_cost_delete', 'market_manual_form', 'market_manual_save']) assert.ok(body(n).includes('market_need_admin()'), n);
  const open = sql.split('if r.proname in (')[1].split(')')[0]; for(const n of ['market_intake', 'market_sale_json', 'market_cid']) assert.ok(!open.includes(n), n);
});
test('Demo mit Beispieldaten wird nie ausgeliefert', () => {
  assert.match(read('.vercelignore'), /^\/leads-demo\.html$/m); assert.match(read('.gitignore'), /^\/leads-demo\.html$/m); assert.ok(!read('leads.html').includes('TTL_DEMO = ('));
});
test('Preis nach Score: Mindestpreis bis 40, Höchstpreis bei 100, ohne Spanne fest', () => {
  assert.deepEqual([0, 40, 70, 100].map(x => M.mkPrice(5900, 1900, x)), [1900, 1900, 3900, 5900]); assert.equal(M.mkPrice(4500, null, 20), 4500);
});
test('Öffentliche Vorschau: einzige Funktion ohne Anmeldung, ohne Kontaktdaten, Kennungen und Beispieldaten', () => {
  const b = sql.split('function public.market_preview(')[1].split('end $$;')[0];
  assert.ok(!/l\.name|l\.phone|l\.email|lead_id|o\.id|expires_at'|'score_parts|'parts'/.test(b)); assert.ok(/left\(o\.zip, 2\)/.test(b) && /n_real < 5/.test(b));
  assert.ok(sql.includes("f.id not like 'demo-%'")); assert.equal(sql.match(/to anon'/g).length, 1);
});
test('Eingetragene Leads: nur mit Einwilligung, durch dieselbe Prüfung, ohne Benachrichtigung und ohne Einfluss auf die Rentabilität', () => {
  const b = sql.split('function public.market_manual_save(')[1].split('end $$;')[0];
  assert.ok(b.includes("not in ('Telefonisch','Persönlich','Schriftlich','Online')") && b.includes("o.status = 'held'") && !b.includes('insert into market_offers'));
  assert.ok(sql.includes("when (new.funnel_id is distinct from 'taptell-manuell') execute function public.notify_new_lead()") && sql.split('function public.market_margin(')[1].includes("f.id <> 'taptell-manuell'"));
  assert.ok(!/INDUSTRIES%%/.test(read('leads.html')));
});

const mjs = read('src/markt/markt.js'), reach = new Function(mjs.slice(mjs.indexOf('function reach('), mjs.indexOf('const reachHtml')) + ';return reach;')();
test('Rückrufzeit: jetzt, heute, morgen, sonntags nie „jetzt“', () => {
  const at = (d, h) => new Date(2026, 11, d, h), t = (c, d, h) => (reach(c, at(d, h)) || {}).t; // 16.12.2026 ist ein Mittwoch
  assert.equal(reach('', at(16, 12)), null); assert.equal(t('17 bis 19 Uhr', 16, 12), 'Heute 17 bis 19 Uhr'); assert.equal(t('17 - 19 Uhr', 16, 18), 'Jetzt gut erreichbar'); assert.equal(t('8 bis 12 Uhr', 16, 13), 'Morgen 8 bis 12 Uhr');
  assert.equal(t('Abends', 16, 12), 'Heute abends'); assert.equal(t('Jederzeit', 16, 12), 'Jetzt gut erreichbar'); assert.equal(t('Jederzeit', 20, 12), 'Tagsüber jederzeit'); assert.equal(t('8 bis 12 Uhr', 19, 13), 'Montag 8 bis 12 Uhr'); assert.equal(t('Nur am Samstag', 16, 12), 'Nur am Samstag');
});
test('Mitteilungen: Orte wie im Marktplatz, Dashboard und Marktplatz getrennt, keine Kontaktdaten', () => {
  const fn = read('supabase/functions/lead-notify/index.ts'), map = (s, re) => re.exec(s)[1];
  assert.equal(map(fn, /const REGION[^=]*= (\{[^}]*\})/), map(mjs, /const REGION = (\{[^}]*\})/)); assert.ok(fn.includes('.eq(app, true)'));
  const push = sql.split('function public.market_push_targets(')[1].split('$$;')[0]; assert.ok(!/l\.name|l\.phone|l\.email/.test(push));
});
test('SMS-Code: Nummer kommt aus der Datenbank, Code wird nur als Prüfsumme weitergegeben, ohne Schlüssel passiert nichts', () => {
  const fn = read('supabase/functions/phone-check/index.ts');
  assert.ok(!/body\.(phone|to)\b/.test(fn) && fn.includes("if (!env('SMS_API_KEY')) return json({ off: true });") && !/console\.\w+\([^)]*(code|data\.to)/.test(fn));
  const open = sql.split('if r.proname in (')[1].split(')')[0]; for(const n of ['market_sms_begin', 'market_sms_check', 'market_refund', 'market_push_targets', 'market_guarantee_state']) assert.ok(!open.includes("'" + n + "'"), n);
  assert.ok(sql.split('function public.market_settings_save(')[1].split('end $$;')[0].includes('market_need_admin()'));
});
test('SMS-Code nur bei deutscher Handynummer und eingeschaltetem Funnel', () => {
  const p = read('src/player.js'), F = {}; new Function('FP', p.split('\n').find(l => l.startsWith('FP.needsPhoneCheck')))(F); const on = {settings:{sms:true}}, n = (x, f) => F.needsPhoneCheck(f || on, {phone:x});
  assert.ok(n('0151 23456789') && n('+49 151 23456789') && n('+49 (0)151/23456789') && n('0049 171 2345678')); assert.ok(!n('0911 123456') && !n('+43 151 23456789') && !n('') && !n('0151 23456789', {settings:{}}));
});
test('App: eigenes Manifest, Service Worker öffnet das Angebot', () => {
  const m = JSON.parse(read('leads.webmanifest')); assert.equal(m.scope, '/leads'); assert.ok(read('leads.html').includes('rel="manifest" href="/leads.webmanifest"')); assert.ok(read('sw.js').includes('offer:data.offer'));
});
const T = await import('../supabase/functions/_shared/ticket-mail.mjs');
test('Tickets: Nummer und Mitteilung kommen aus der Datenbank, Kontaktdaten nur für Admins', () => {
  const body = n => sql.split(`function public.${n}(`)[1].split('$$;')[0], open = sql.split('if r.proname in (')[1].split(')')[0];
  for(const n of ['market_ticket', 'market_ticket_check']){ assert.ok(body(n).includes('market_need_admin()'), n); assert.ok(open.includes(`'${n}'`), n); }
  for(const n of ['market_ticket_json', 'market_ticket_new', 'market_ticket_send']) assert.ok(!open.includes(`'${n}'`), n);
  assert.ok(body('market_ticket_send').includes('exception when others'));
  assert.ok(/when \(old\.claim is null and new\.claim = 'open'\)/.test(sql));
});
test('Garantie: endet mit „Angebot“ oder „Gewonnen“, auch wenn der Status zurückgesetzt wird', () => {
  assert.ok(sql.split('function public.market_guarantee_state(')[1].split('$$;')[0].includes('s.progressed_at is null'));
  assert.ok(/p_status in \('angebot','gewonnen'\) then coalesce\(progressed_at, now\(\)\)/.test(sql));
});
test('Ticket-Mail: kein Name und keine Nummer des Interessenten, Eingaben entschärft, gleiche Grenze wie im Marktplatz', () => {
  const t = {id:'abc', ticket:12, client:'Müller <b>GmbH</b>', branch:'Elektro', zip:'90419', price:2950, reason:'Garantie: nicht erreicht', note:'Anrufe am 14.12.', bought_at:'2026-12-10T10:00:00Z', bought:10, refunded:3, contact:{name:'Petra Winkler', phone:'01713920014', email:'p@beispiel.de'}, attempts:[{kind:'call', reached:false, at:'2026-12-11T10:00:00Z'}]};
  const m = T.ticketMail(t, 'https://taptell.de'), p = T.ticketPush(t), all = JSON.stringify([m, p]);
  assert.ok(!/Petra|3920014|p@beispiel/.test(all)); assert.ok(!m.html.includes('<b>GmbH')); assert.ok(m.html.includes('https://taptell.de/leads#ticket=abc') && m.html.includes('Genau hinschauen') && m.subject.includes('29,50'));
  const shady = new Function(/const shady = [^;]+;/.exec(mjs)[0] + 'return shady;')();
  for(const x of [[4, 4], [5, 1], [5, 2], [10, 3], [10, 2], [0, 0]]) assert.equal(shady({bought:x[0], refunded:x[1]}), T.suspicious({bought:x[0], refunded:x[1]}), x.join());
});
test('E-Mail-Garantie: gleiche Werte in Datenbank, Marktplatz und Verkaufsseite, nie ohne Wartezeit', () => {
  const body = n => sql.split(`function public.${n}(`)[1].split('$$;')[0], py = fs.readFileSync(new URL('../src/leadseite.py', import.meta.url), 'utf8');
  const [, tries, gap] = /'by', 'email', 'tries', (\d+), 'gap', (\d+)/.exec(body('market_buy'));
  assert.ok(py.includes(`'mails': ${tries}, 'gap': ${gap}`)); assert.ok(mjs.includes(`${tries} Mails mit ${gap} Tagen Abstand, nach `));
  assert.ok(body('market_guarantee_state').includes("g.by = 'call' or now() >= greatest(g.due"));
  const m = T.ticketMail({id:'a', ticket:1, client:'X', branch:'Elektro', zip:'90419', price:1900, reason:'Garantie: keine Antwort', note:'Mails am 1.12.', bought_at:'2026-12-01T10:00:00Z', bought:1, refunded:0, attempts:[{kind:'email', reached:false, at:'2026-12-01T10:00:00Z'}]}, 'https://taptell.de');
  assert.ok(m.html.includes('>Mails<') && !m.html.includes('Anmerkung'));
});
test('Marktplatz-Skript lässt sich laden (keine doppelten Namen, keine Syntaxfehler)', async () => {
  const { execFileSync } = await import('node:child_process');
  execFileSync(process.execPath, ['--input-type=module', '--check'], {input:fs.readFileSync(new URL('../src/markt/markt.js', import.meta.url), 'utf8'), stdio:'pipe'});
});
