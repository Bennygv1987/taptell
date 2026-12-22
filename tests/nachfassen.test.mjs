import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {FOLLOW_DEFAULTS, LOST_REASONS, followMail, followSamples, leadStages} from '../supabase/functions/_shared/automation-mail.mjs';

const T = 'a'.repeat(64), funnel = {name:'Terrasse', settings:{}, pages:[]};
const item = (o = {}, art = 'anfrage') => ({lead:{name:'Eva Test', email:'eva@example.com', phone:'0151 234567', status:'kontaktiert', ...o}, funnel, art, days:3, token:T});
const mail = (config, items = [item()], x = {}) => followMail({config, items, client:'Muster GmbH', origin:'https://taptell.de', ...x});

test('Nachfassen ist standardmäßig aus und hat dieselben Werte wie die Datenbank', () => {
  assert.equal(FOLLOW_DEFAULTS.on, false);
  const sql = readFileSync(new URL('../supabase/nachfassen.sql', import.meta.url), 'utf8');
  for (const k of ['neu', 'kontaktiert', 'angebot']) assert.match(sql, new RegExp(`'\\{days,${k}\\}', ${FOLLOW_DEFAULTS.days[k]},`));
  assert.match(sql, new RegExp(`cfg->>'max', ${FOLLOW_DEFAULTS.max},`)); assert.match(sql, new RegExp(`cfg->>'hour', ${FOLLOW_DEFAULTS.hour},`));
});
test('Jeder andere Status ist ein Link, der aktuelle nicht', () => {
  const {html, subject} = mail({});
  assert.equal(subject, 'Wie steht es mit Eva Test?');
  for (const s of ['neu', 'angebot', 'gewonnen', 'verloren']) assert.ok(html.includes(`/lead#${T}.s-${s}"`), s);
  assert.ok(!html.includes('.s-kontaktiert')); assert.ok(html.includes(`#${T}.r"`) && html.includes(`#${T}.n"`) && html.includes(`#${T}.z3"`));
  assert.ok(html.includes('https://wa.me/49151234567'));
});
test('Abgeschaltete Teile fehlen, eigene Texte gelten', () => {
  const {html, subject} = mail({contact:false, note:false, miss:false, later:0, subjectOne:'Stand {{vorname}}? {{tage}}', footerText:''});
  assert.equal(subject, 'Stand Eva? 3');
  for (const x of ['tel:', 'wa.me', `${T}.n`, `${T}.r`, `${T}.z`, 'Gesendet mit']) assert.ok(!html.includes(x), x);
});
test('Eingaben von Besuchern werden maskiert', () => {
  const {html} = mail({body:'Hallo {{name}}'}, [item({name:'<img src=x onerror=alert(1)>', email:'"><script>x</script>'})]);
  assert.ok(!html.includes('<img src=x') && !html.includes('<script>'));
});
test('Sammelmail zählt, Admin-Link markiert nicht als gelesen, Bewerbungen mit eigenen Namen', () => {
  const two = mail({}, [item(), item({}, 'bewerbung')], {adminCopy:true});
  assert.equal(two.subject, '2 Eingänge warten auf ein Update'); assert.ok(two.html.includes(`#${T}.a"`) && two.html.includes('Probearbeit'));
  assert.ok(!mail({}).html.includes(`#${T}.a"`));
  assert.equal(followSamples([funnel], () => 'anfrage', {digest:false}).length, 1);
});
test('Öffnen setzt nur „gelesen“, nie den Status', () => {
  const sql = readFileSync(new URL('../supabase/lead-link.sql', import.meta.url), 'utf8'), js = readFileSync(new URL('../src/lead/lead.js', import.meta.url), 'utf8');
  assert.ok(!/confirmed_at, now\(\)\), status/.test(sql)); assert.ok(!js.includes("L.status = 'kontaktiert'"));
});
test('Eigene Status-Namen: Funnel vor Kunde vor Standard, Bewerbungen ohne Kundennamen und Gründe', () => {
  const c = {names:{kontaktiert:'Angebot raus', angebot:'Verhandlung'}, reasons:['A']}, f = {settings:{automation:{stages:{names:{angebot:'Im Austausch'}}}}};
  assert.deepEqual(leadStages('anfrage').status.map((s) => s[1]), ['Neu', 'Kontaktiert', 'Im Gespräch', 'Gewonnen', 'Verloren']);
  const s = leadStages('anfrage', f, c); assert.deepEqual([s.status[1][1], s.status[2][1], s.reasons], ['Angebot raus', 'Im Austausch', ['A']]);
  const b = leadStages('bewerbung', null, c); assert.equal(b.status[1][1], 'Telefonat'); assert.deepEqual(b.reasons, []);
  const {html} = mail({}, [{...item(), funnel:{...funnel, client_stages:{names:{gewonnen:'<b>x'}}}}]); assert.ok(html.includes('&lt;b&gt;x') && !html.includes('<b>x'));
  assert.ok(readFileSync(new URL('../supabase/nachfassen.sql', import.meta.url), 'utf8').includes(JSON.stringify(LOST_REASONS).replaceAll('","', '", "')));
});
test('Letzte Erinnerung bietet „Keine Antwort“ an, aber nicht bei neuen Anfragen', () => {
  assert.ok(!mail({}).html.includes(`${T}.v`)); assert.ok(mail({}, [{...item(), last:true}]).html.includes(`#${T}.v"`));
  assert.ok(!mail({}, [{...item({status:'neu'}), last:true}]).html.includes(`${T}.v`));
});
