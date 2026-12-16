// Konfigurator-Leiste: nur auf Wunsch, richtiger Preis auf dem Weg des Besuchers, keine Leiste auf der Ende-Seite
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';
const { FP } = vm.runInNewContext(readFileSync(new URL('../src/player.js', import.meta.url), 'utf8') + '\nwindow', { window: {} });
const wahl = (id, opts, p) => ({ id, type: 'choice', props: { question: 'Frage ' + id, key: id, options: opts, ...p } });
const btn = (id, label, action) => ({ id, type: 'button', props: { label, action } });
const bau = (settings, extra) => ({ theme: {}, settings: { currency: 'EUR', basePrice: 1000, ...settings }, pages: [
  { id: 's', name: 'Start', blocks: [{ id: 'h', type: 'heading', props: { text: 'Hallo' } }, btn('b0', 'Los geht es', 'next')] },
  { id: 'holz', name: 'Holzart', blocks: [wahl('holz', [{ id: 'e', label: 'Eiche', price: 90, img: 'https://x.de/e.jpg' }, { id: 'n', label: 'Nuss', price: 300, goto: 'form' }]), btn('b1', 'Weiter', 'next')] },
  { id: 'kante', name: 'Kante', blocks: [wahl('kante', [{ id: 'g', label: 'Gerade' }, { id: 'b', label: 'Baumkante', price: 200 }])] },
  { id: 'form', name: 'Form', blocks: [wahl('form', [{ id: 'r', label: 'Rund', price: 50 }])] },
  { id: 'k', name: 'Kontakt', blocks: [{ id: 'm', type: 'input', props: { inputType: 'email', key: 'mail' } }, btn('b2', 'Anfrage senden', 'submit')] },
  { id: 'd', name: 'Danke', blocks: [{ id: 'h2', type: 'heading', props: { text: 'Danke' } }] }], ...extra });
const seite = (f, i, answers, hist) => FP.renderPage(f, i, { answers: answers || {}, hist: hist || [], errors: {} });
const A = { holz: 'e' };

test('ohne Schalter bleibt jeder Funnel, wie er ist', () => {
  const f = bau({}); f.pages.forEach((_, i) => assert.doesNotMatch(seite(f, i, A), /data-dock/));
  assert.equal(seite(f, 1, A), seite(bau({ dockTitle: 'X', dockLook: 'dark' }), 1, A));
});
test('Leiste ab der ersten Frage, übernimmt den Button, nicht auf Start, Ende, Chat, ausgenommenen Seiten', () => {
  const f = bau({ dock: true });
  assert.deepEqual(f.pages.map((_, i) => /data-dock/.test(seite(f, i))), [false, true, true, true, true, false]);
  const h = seite(f, 1); assert.equal(h.match(/data-act="btn"/g).length, 1); assert.ok(h.indexOf('data-act="btn"') > h.indexOf('data-dock'));
  assert.match(seite(f, 2), /dk-a">.*data-act="next"/s); assert.match(seite(f, 4), /dk-a">.*Anfrage senden/s);
  assert.doesNotMatch(seite(bau({ dock: true }, { theme: { chat: true } }), 1), /data-dock/);
  const g = bau({ dock: true }); g.pages[2].noDock = true; assert.doesNotMatch(seite(g, 2), /data-dock/);
  assert.doesNotMatch(seite(bau({ dock: true, dockFrom: 'kante' }), 1), /data-dock/);
});
test('Preis, Anzahl und Beträge stimmen; übersprungene Fragen zählen nicht', () => {
  const f = bau({ dock: true });
  let m = FP.dockModel(f, { holz: 'e', kante: 'b' }, [0, 1], 2);
  assert.equal(m.total, 1290); assert.equal(m.count, '2 von 3 gewählt'); assert.deepEqual([...m.rows.map((r) => r.label)], ['Holzart', 'Kante', 'Form']);
  assert.deepEqual([...m.rows.map((r) => r.go)], [true, false, false]); assert.deepEqual([...m.rows.map((r) => r.sum)], [90, 200, 0]);
  m = FP.dockModel(f, { holz: 'n', kante: 'b' }, [0], 1); /* Nuss springt direkt zur Form */
  assert.equal(m.total, 1300); assert.deepEqual([...m.rows.map((r) => r.label)], ['Holzart', 'Form']);
});
test('ab-Preis und Spanne verraten keine Einzelpreise, Preis lässt sich ausblenden oder später zeigen', () => {
  for (const s of [{ priceMode: 'from' }, { priceMode: 'range' }]) assert.doesNotMatch(seite(bau({ dock: true, ...s }), 1, A), /\+ 90/);
  assert.doesNotMatch(seite(bau({ dock: true, dockPrice: false }), 1, A), /1\.090|\+ 90/);
  const f = bau({ dock: true, dockPriceFrom: 'form' });
  assert.equal(FP.dockModel(f, A, [0, 1], 2).show, false); assert.equal(FP.dockModel(f, A, [0, 1, 2], 3).show, true);
});
test('Schleifen in der Logik hängen nicht, HTML in Texten ist harmlos', () => {
  const f = bau({ dock: true, dockTitle: '<img src=x>', dockNote: '<img src=x>', baseLabel: '<img src=x>', dockBg: '"><img src=x>' });
  f.pages[3].next = 'holz'; f.pages[1].name = '<img src=x>'; f.pages[1].blocks[0].props.options[0].label = '<img src=x>';
  f.pages[1].blocks[0].props.options[0].img = '"><img src=x>';
  const h = seite(f, 1, A); assert.doesNotMatch(h.slice(h.indexOf('data-dock')), /<img src=x/);
});
