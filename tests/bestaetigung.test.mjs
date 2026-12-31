import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { automationMessage, confirmOpts, confirmSender, confirmTone, senderError, CF_ARTS, CF_TONES } from '../supabase/functions/_shared/automation-mail.mjs';
const funnel = { name: 'Tische', theme: { primary: '#7a4a25' }, pages: [], settings: {} };
const mail = (config = {}, o = {}) => automationMessage({ config: { format: 'bild', ...config }, vars: { vorname: 'Kim', total: '1.200 €' }, kind: 'confirm', fields: [{ label: 'Holz', value: '<b>Eiche</b>' }, { label: 'Mail', value: 'kim@a.de', inputType: 'email' }], funnel, origin: 'https://taptell.de/app', subject: 'S', art: 'anfrage', ...o }).html;
test('Jede Grafik liegt in jedem Farbton als GIF und Standbild vor', () => {
  for (const [a] of CF_ARTS) for (const [t] of CF_TONES) for (const x of ['gif', 'png']) assert.ok(existsSync(new URL(`../assets/mail/cf-${a}-${t}.${x}`, import.meta.url)), a + t + x);
});
test('Farbton folgt der Funnel-Farbe', () => {
  assert.deepEqual(['#7a4a25', '#1a73e8', '#1f9d57', '#5b3df5', '#111111', undefined].map(confirmTone), ['warm', 'blau', 'gruen', 'lila', 'grau', 'lila']);
});
test('Karte: Vorgaben, eigene Werte, sicher', () => {
  const h = mail();
  assert.ok(h.includes('https://taptell.de/assets/mail/cf-ok-warm.gif') && h.includes('Alles angekommen') && h.includes('>Hallo Kim,<') && h.includes('Wir melden uns bei dir') && h.includes('1.200 €'));
  assert.ok(h.includes('&lt;b&gt;Eiche') && !h.includes('kim@a.de'));
  assert.ok(mail({}, { vars: {} }).includes('>Hallo,<'));
  const g = mail({ pic: 'danke', tone: 'blau', title: 'Hi <x>', hi: '', steps: ['', 'Nur dies'], fields: false, total: false });
  assert.ok(g.includes('cf-danke-blau.gif') && g.includes('Hi &lt;x&gt;') && !g.includes('Hallo') && g.includes('Nur dies') && !g.includes('Eiche') && !g.includes('1.200'));
  assert.ok(!mail({ pic: 'ohne' }).includes('/cf-') && mail({ pic: 'eigen', img: 'https://taptell.de/m/a.webp' }).includes('/m/a.webp') && !mail({ pic: 'eigen', img: 'javascript:1' }).includes('javascript'));
  assert.equal(confirmOpts({}, funnel, 'bewerbung').pic, 'profil'); assert.equal(confirmOpts({}, funnel, 'bewerbung').fields, false);
});
test('Absender: Name des Betriebs, eigene Adresse nur bestätigt, Antworten an den Betrieb', () => {
  const c = { name: 'Muster "Bau" (Test)', contact: 'info@muster.de', data: { sender: { from: 'post@muster.de', status: 'pending' } } };
  let s = confirmSender(c, {}); assert.deepEqual([s.name, s.own, s.from, s.reply], ['Muster Bau', false, '', 'info@muster.de']);
  c.data.sender.status = 'verified'; s = confirmSender(c, {}); assert.deepEqual([s.own, s.from, s.reply], [true, 'post@muster.de', 'post@muster.de']);
  assert.equal(confirmSender(c, { replyTo: 'chef@muster.de' }).reply, 'chef@muster.de'); assert.equal(confirmSender({ name: 'A' }, {}, 'login@a.de').reply, 'login@a.de');
  assert.equal(confirmSender({ name: 'A', data: { sender: { name: 'X\r\nBcc: y' } } }).name, 'X Bcc: y'); assert.equal(confirmSender(null).name, '');
  assert.ok(senderError('a@gmail.com') && senderError('a@taptell.de') && senderError('x') && !senderError('info@muster.de') && !senderError('info@web-muster.de'));
  assert.ok(mail({}, { sender: { ...confirmSender({ name: 'A' }) } }).includes('Versendet über TapTell im Auftrag von A') && !mail({}, { sender: s }).includes('TapTell im Auftrag'));
});
