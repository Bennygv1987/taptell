// Mail nachsenden: Werte einsetzen, Protokoll lesen, Grenzen auf dem Server
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as TTMail from '../supabase/functions/_shared/automation-mail.mjs';
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const au = read('src/app/29-automationen.js').match(/function auto\(f\)\{[\s\S]*?\n\}/)[0];
const env = new Function('TTMail', `var nfInit=function(){},location={origin:'https://x.de'},fKind=function(f){return f.settings.kind};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
function plainToMail(t){return t?'<p>'+esc(t).replace(/\\n/g,'<br>')+'</p>':''}
${au}
${read('src/app/43-nachsenden.js')}; return {rsFill,rsConfig,rsLog,rsWaits,rsTextOff,rsLead};`)(TTMail);
const lead = {id: 'l', name: 'Eva <b>', email: 'eva@beispiel.de', phone: '', total: 0, status: 'neu', createdAt: 1e12, fields: [{key: 'stelle', label: 'Stelle', value: 'Schreiner', type: 'choice'}]};

test('Platzhalter: Wert, Ersatztext, maskiert im HTML', () => {
  assert.equal(env.rsFill('Hallo {{vorname|du}}, {{stelle}} {{fehlt}}', {stelle: 'A&B'}, false), 'Hallo du, A&B ');
  assert.equal(env.rsFill('<p>{{name}}</p>', {name: '<i>x</i>'}, true), '<p>&lt;i&gt;x&lt;/i&gt;</p>');
});
test('nicht eingerichtet: Standardtext der Bewerbung, Funnel bleibt unverändert', () => {
  const f = {name: 'Schreiner', theme: {}, pages: [], settings: {kind: 'bewerbung'}}, before = JSON.stringify(f);
  for (const kind of ['notify', 'confirm']) {
    const c = env.rsConfig(f, lead, kind), sl = env.rsLead(lead);
    assert.ok(c.subject && c.html && !/\{\{/.test(c.subject + c.html));
    const m = TTMail.automationMessage({config: c, vars: TTMail.varsFor(sl, f, 'https://x.de'), kind, fields: sl.data.fields, funnel: f, origin: 'https://x.de', subject: c.subject, lead: sl, art: 'bewerbung'});
    assert.match(m.html, /Schreiner/); assert.ok(!m.html.includes('Eva <b>'));
  }
  assert.equal(JSON.stringify(f), before);
});
test('eingerichtete Vorlage wird nur kopiert', () => {
  const f = {name: 'F', theme: {}, pages: [], settings: {kind: 'anfrage', automation: {confirm: {enabled: true, subject: 'Hi {{name}}', format: 'plain', plainBody: 'Zu {{stelle}}'}}}}, before = JSON.stringify(f);
  const c = env.rsConfig(f, lead, 'confirm');
  assert.deepEqual([c.subject, c.plainBody], ['Hi Eva <b>', 'Zu Schreiner']); assert.equal(JSON.stringify(f), before);
});
test('Protokoll: Betrieb und Person getrennt, Nachfassen zählt nicht', () => {
  const at = '2026-12-25T21:00:00Z', r = env.rsLog([{target: 'Eva@beispiel.de', status: 'ok', created_at: at}, {target: 'info@firma.de', status: 'failed', created_at: at}, {target: 'Nachfassen: info@firma.de', status: 'ok', created_at: at}], lead);
  assert.deepEqual(r, {notify: {bad: Date.parse(at)}, confirm: {ok: Date.parse(at)}});
});
test('verzögerte Bestätigung wird erkannt', () => {
  assert.equal(env.rsWaits(lead, {enabled: true, delay: '10'}, 1e12 + 1000), 1e12 + 600000);
  assert.ok(!env.rsWaits(lead, {enabled: true, delay: '10'}, 1e12 + 600001) && !env.rsWaits(lead, {enabled: true}, 1e12) && !env.rsWaits({...lead, quiet: true}, {enabled: true, delay: 10}, 1e12));
});
test('Server: nur Admins, keine Testeingänge, Bestätigung nur an die Adresse aus dem Eingang', () => {
  const s = read('supabase/functions/lead-notify/index.ts'), fn = s.slice(s.indexOf('async function resendMail'), s.indexOf('async function processLead'));
  assert.ok(s.indexOf("me?.role !== 'admin'") < s.indexOf("body.action === 'resend'"));
  assert.match(fn, /data\?\.test/); assert.match(fn, /kind === 'confirm' \? splitMails\(own\)/); assert.ok(!/pushLead|sendHook|sendLeadEvent/.test(fn));
});
