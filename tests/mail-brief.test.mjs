// Mail an den Betrieb als „Karte mit Animation“ (Format „brief“)
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { automationMessage, varsFor, withLeadLink, notifyOpts, NF_ARTS, CF_TONES } from '../supabase/functions/_shared/automation-mail.mjs';
const O = 'https://taptell.de', f = { name: 'Tische', theme: { primary: '#2f6fed', logoText: 'Muster' }, settings: {}, client_team: [{ id: 'a', n: 'Tom Lang' }] };
const mail = (c = {}, art = 'anfrage', fields = [{ key: 'p', label: 'Produkt', type: 'choice', value: 'Esstisch' }], still) => { const cfg = { format: 'brief', leadLink: true, ...c }, lead = { name: 'Sabine <b>Kramer', email: 's@example.com', phone: '0151 1', data: { fields } };
  return automationMessage({ config: cfg, vars: withLeadLink(varsFor(lead, f, O + '/app'), cfg, O, 'SCHLUESSEL'), kind: 'notify', fields, funnel: f, origin: O + '/app', subject: 'Neu', lead, art, still }).html; };
test('Brief, Überschrift, Karte und alle Knöpfe der Kartenansicht sind drin', () => {
  const h = mail(); assert.match(h, /cf-brief-blau\.gif/); assert.match(h, /cf-brief-blau\.png/); assert.match(h, />Neue Anfrage<\/h1>/);
  for (const x of ['lead#SCHLUESSEL"', '.s-gewonnen', '.w-a', 'tel:', 'Esstisch']) assert.ok(h.includes(x), x);
  assert.ok(h.includes('Sabine &lt;b&gt;Kramer') && !h.includes('<b>Kramer')); assert.ok(!/(src|srcset)="[^"]*(Sabine|Kramer|SCHLUESSEL)/.test(h));
});
test('Alles einstellbar: Grafik, Ton, Überschrift, Knöpfe, Antworten', () => {
  const h = mail({ pic: 'brief3', tone: 'warm', title: 'Juhu, {{vorname}}', statusBtns: false, teamBtns: false, fields: false }); assert.match(h, /cf-brief3-warm/); assert.match(h, />Juhu, Sabine<\/h1>/); assert.ok(!/\.s-|\.w-|Esstisch/.test(h));
  const o = mail({ pic: 'ohne', title: '' }); assert.ok(!/assets\/mail\/cf-|<h1/.test(o)); assert.match(mail({}, 'bewerbung'), />Neue Bewerbung<\/h1>/); assert.ok(!mail({}, 'anfrage', undefined, true).includes('.gif'));
});
test('Kein Konfetti bei Feedback und schlechten Bewertungen', () => {
  assert.equal(notifyOpts({}, f, 'feedback').pic, 'brief2'); const r = v => [{ type: 'rating', value: v }];
  assert.equal(notifyOpts({ pic: 'brief' }, f, 'feedback', r('2/5')).pic, 'brief2'); assert.equal(notifyOpts({ pic: 'brief3' }, f, 'feedback', r('3 / 5 (ok)')).pic, 'brief2'); assert.equal(notifyOpts({ pic: 'brief' }, f, 'feedback', r('5/5')).pic, 'brief');
});
test('Andere Formate bleiben, wie sie sind, und jedes Bild liegt bereit', () => {
  assert.ok(!mail({ format: 'card' }).includes('cf-brief')); assert.ok(!mail({ format: undefined }).includes('cf-brief'));
  for (const [k] of NF_ARTS) for (const [t] of CF_TONES) for (const e of ['gif', 'png']) assert.ok(existsSync(new URL(`../assets/mail/cf-${k}-${t}.${e}`, import.meta.url)), k + t + e);
});
