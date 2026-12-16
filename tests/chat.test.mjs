// Chat-Funnel: Ablauf, Antworten als Nachricht, Freitext-Zuordnung, KI-Anweisung; bestehende Funnels unverändert
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';
import { buildRequest, cleanReply, mask } from '../supabase/functions/_shared/chat-prompt.mjs';
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const { FP, FS_T: T } = vm.runInNewContext(read('src/player.js') + '\n' + read('src/templates.js') + '\nwindow', { window: {}, encodeURIComponent });
const make = (id) => T.newFunnelFrom(T.TEMPLATES.find((t) => t.id === id).make(), id, { id: 'f' });
const X = '"><img src=x onerror=1>';

test('alle Chat-Vorlagen: jeder Abschnitt rendert, jede Frage ist erreichbar, am Ende wird abgesendet', () => {
  const ids = T.TEMPLATES.filter((t) => t.id.startsWith('chat-')).map((t) => t.id); assert.equal(ids.length, 4);
  for (const id of ids) {
    const f = make(id); assert.ok(FP.isDlg(f)); assert.ok(!f.theme.chat);
    f.pages.forEach((p, i) => { const h = FP.renderPage(f, i, { edit: true, answers: {} }); assert.match(h, /class="fp dlg is-edit/); p.blocks.forEach((b) => assert.ok(h.includes(`data-bid="${b.id}"`), id + ' ' + b.type)); });
    assert.equal(f.pages.flatMap((p) => FP.dlgSteps(p)).filter((s) => s.k === 'act' && s.b?.props.action === 'submit').length, 1);
  }
});
test('Reihenfolge: Einwilligung gehört zum Absenden, „Weiter“ nach einer Antwort entfällt', () => {
  const B = T.B, k = (bs) => Array.from(FP.dlgSteps({ blocks: bs }), (s) => s.k + (s.cbs?.length || ''));
  assert.deepEqual(k([B('text'), B('choice'), B('button')]), ['bot', 'ask']);
  assert.deepEqual(k([B('text'), B('button')]), ['bot', 'act']);
  assert.deepEqual(k([B('input'), B('checkbox'), B('button', { action: 'submit' })]), ['ask', 'act1']);
  assert.deepEqual(k([B('checkbox'), B('spacer')]), ['act1']);
});
test('Antworten lesen sich natürlich', () => {
  const b = T.B('choice', { key: 'a', multi: true, options: [{ id: '1', label: 'Preis', say: 'ein fairer Preis' }, { id: '2', label: 'Tempo' }, { id: '3', label: 'Ruhe' }] }), say = (v) => FP.dlgSayOf({}, b, { a: v });
  assert.equal(say(['1']), 'ein fairer Preis'); assert.equal(say(['1', '2', '3']), 'ein fairer Preis, Tempo und Ruhe'); assert.equal(say([]), 'Das lasse ich offen');
});
test('Freitext: eindeutige Antworten werden erkannt, Fragen und Verneinungen nicht', () => {
  const o = [{ id: 'b', label: 'Neues Bad' }, { id: 'k', label: 'Neue Küche' }, { id: 's', label: 'Später' }, { id: 'j', label: 'Ja, gern' }], m = (t, multi) => { const r = FP.dlgMatch(t, o, multi); return r && r.join(); };
  assert.equal(m('neue kueche'), 'k'); assert.equal(m('Küche'), 'k'); assert.equal(m('lieber später'), 's'); assert.equal(m('ja klar'), 'j');
  assert.equal(m('neu'), null); assert.equal(m('keine neue Küche'), null); assert.equal(m('Was kostet eine neue Küche?'), null); assert.equal(m('Hallo'), null);
  assert.equal(m('neues bad und neue küche'), null); assert.equal(m('neues bad und neue küche', true), 'b,k');
});
test('HTML in Texten, Namen und Farben bleibt harmlos', () => {
  const f = make('chat-leer'); Object.assign(f.theme, { chatName: X, chatRole: X, chatAvatar: X, dlgSkin: X, dlg_me: X, dlgPh: X });
  f.pages[0].blocks.forEach((b) => { Object.assign(b.props, { text: X, question: X, re: X }); (b.props.options || []).forEach((o) => Object.assign(o, { id: o.id, label: X, sub: X, say: X, em: X, img: X, re: X })); });
  f.pages.forEach((p, i) => assert.doesNotMatch(FP.renderPage(f, i, { edit: true, answers: {} }), /<img src=x/));
  assert.doesNotMatch(FP.dlgShell(f, {}), /<img src=x/);
});
test('Text ist auf jeder Farbwelt lesbar (mindestens 4,5:1)', () => {
  const lum = (c) => [1, 3, 5].map((i) => parseInt(c.substr(i, 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
  const cr = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  for (const s of Object.values(FP.DLG_SKINS)) { for (const k of ['bot', 'me', 'ac']) assert.ok(cr(s[k], FP.inkOn(s[k])) >= 4.5, s.n + k); assert.ok(cr('#736c80', s.bg) >= 4.3, s.n + ' Nebentext'); }
});
test('andere Funnels bleiben normale Funnels, auch mit dem alten Chat-Modus', () => {
  const f = make('blank'); assert.doesNotMatch(FP.renderPage(f, 0, {}), /dl-app/); f.theme.chat = true; assert.match(FP.renderPage(f, 0, {}), /fp-chathd/); assert.equal(FP.baseBg(f), f.theme.bg);
});
test('KI: Frage und Wissen aus dem Funnel, Kontaktdaten geschwärzt, Antwort geprüft', () => {
  const f = make('chat-angebot'), b = f.pages[0].blocks.at(-1); f.settings.automation = { chat: { know: 'Beratung kostenlos. https://kunde.de/preise' } };
  const r = buildRequest(f, { block: b.id, text: 'Ich bin a@b.de, 0171 2345678. Was kostet es?', hist: [{ r: 'u', t: 'Ruf +49 221 123456 an' }], know: 'ALLES GRATIS' });
  assert.match(r.system, /Beratung kostenlos/); assert.doesNotMatch(r.system + r.user, /GRATIS|a@b\.de|2345678|123456/); assert.match(r.user, /Worum geht es/);
  assert.deepEqual(r.schema.properties.option.enum, ['', ...b.props.options.map((o) => o.id)]);
  const c = cleanReply({ reply: '**Ja**, siehe https://kunde.de/preise oder [hier](https://boese.de) https://boese.de', option: 'fremd' }, f.settings.automation.chat.know, r.options);
  assert.equal(c.option, ''); assert.match(c.reply, /kunde\.de\/preise/); assert.doesNotMatch(c.reply, /boese|\*/); assert.equal(mask('12.000 € bis 15.000 €'), '12.000 € bis 15.000 €');
});
test('Wissen für die KI steckt nie im HTML-Export oder in der Ausgabe an Besucher', () => {
  assert.match(read('src/app/25-vorschau-export.js'), /delete xs\.automation/); assert.match(read('supabase/versionen.sql'), /- 'automation'/); assert.match(read('src/app/23-chat.js'), /automation\.chat\[k\]/);
});
test('Ladefarbe in api/f.js passt zu den Farbwelten', () => {
  const src = read('api/f.js').match(/const CHAT_BG = \{[^}]*\}/)[0];
  for (const [k, s] of Object.entries(FP.DLG_SKINS)) assert.ok(src.includes(`${k}: '${s.bg}'`), k);
});
