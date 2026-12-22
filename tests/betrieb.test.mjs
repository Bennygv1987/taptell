// Eintragen von Hand, Papierkorb, kein Zurücksetzen
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { appSrc } from './_app-src.mjs';
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const { FP } = vm.runInNewContext(read('src/player.js') + '\nwindow', { window: {} });
const ctx = vm.createContext({ FP, crypto: globalThis.crypto, isCtF: () => true, isBwF: () => false, fKind: () => 'anfrage', lists: () => [{ id: 'v', emails: ['b@x.de', 'a@x.de'] }], splitMails: (s) => String(s || '').split(/[\s,;]+/).filter(Boolean) });
vm.runInContext(read('src/app/39-eintragen.js'), ctx);
const inp = (id, key, t) => ({ id, type: 'input', props: { key, inputType: t, placeholder: key } });
const f = { id: 'f1', name: 'Test', slug: 'test', settings: {}, pages: [
  { id: 'p1', blocks: [{ id: 'c', type: 'choice', props: { key: 'art', question: 'Was?', options: [{ id: 'o1', label: 'Tisch' }, { id: 'o2', label: 'Bank' }] } }] },
  { id: 'p2', blocks: [inp('m1', 'email', 'email'), { id: 'cb', type: 'checkbox', props: { key: 'ok', text: 'Ja' } }] },
  { id: 'p3', blocks: [inp('m2', 'email', 'email')] }] };
const plain = (x) => JSON.parse(JSON.stringify(x));

test('Eingang von Hand hat dieselbe Form wie ein echter', () => {
  const l = plain(ctx.manLead(f, { c: 'o1', m1: 'e@x.de' }, { name: 'Erika', phone: '0170' }, { src: 'meta', at: 5 }));
  assert.match(l.id, /^[0-9a-f]{32}$/);
  assert.deepEqual([l.name, l.email, l.phone, l.status, l.createdAt], ['Erika', 'e@x.de', '0170', 'neu', 5]);
  assert.deepEqual(l.path, ['p1', 'p2']);
  assert.equal(l.values.art, 'Tisch');
  assert.deepEqual(l.fields.map((x) => x.value), ['Tisch', 'e@x.de', 'Erika', '0170']);
  assert.deepEqual(l.utm, { utm_source: 'facebook', utm_medium: 'paid' });
  assert.equal(ctx.manLead(f, { c: 'o1' }, {}, {}).src, 'direkt');
  assert.equal(l.manual, true); assert.equal('quiet' in l, false);
  for (const k of ['userAgent', 'duration', 'consent']) assert.equal(k in l, false);
});
test('Gleiches Feld in zwei Zweigen wird einmal gefragt', () => assert.deepEqual(plain(ctx.manBlocks(f)).map((x) => x.b.id), ['c', 'm1', 'cb']));
test('Vorschau zeigt Empfänger ohne Doppelte und ändert den Funnel nicht', () => {
  const g = { clientId: 'k', shared: false, settings: { automation: { notify: { enabled: true, to: 'a@x.de', lists: ['v'] }, confirm: { enabled: true, delay: 5 } } } }, vor = JSON.stringify(g);
  const t = ctx.manOut(g, { email: 'e@x.de' }).map((x) => x[1]).join('|');
  assert.match(t, /an a@x\.de, b@x\.de\|/); assert.match(t, /Bestätigung an e@x\.de nach 5 Minuten/); assert.match(t, /Kunde sieht ihn nicht/);
  assert.match(ctx.manOut(g, { email: '' }).map((x) => x[1]).join('|'), /Keine Bestätigung/);
  assert.equal(ctx.manOut(g, { quiet: true }).length, 1);
  assert.equal(JSON.stringify(g), vor);
});
test('Kein Zurücksetzen, kein Komplett-Import live, kein Suchknopf', () => {
  assert.ok(!appSrc.includes('resetAll'));
  assert.ok(appSrc.includes('if(o.funnels && o.leads && REMOTE) toast('));
  assert.ok(!/data-a="find"/.test(appSrc));
});
test('Wiederherstellen läuft über die Datenbank, ohne Mails', () => {
  assert.ok(appSrc.includes("sb.rpc('lead_restore'"));
  assert.match(read('supabase/sicherheit.sql'), /disable trigger user/);
  assert.match(read('supabase/functions/lead-notify/index.ts'), /lead\.data\?\.quiet/);
});
