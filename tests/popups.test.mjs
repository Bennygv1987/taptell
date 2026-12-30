import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const src = read('src/app/15c-popups.js');
function make(o = {}) {
  const calls = { modal: [], saved: [], push: 0 }, S = { user: { createdAt: o.at ?? Date.parse('2027-01-05'), pushPrefs: o.prefs || { mute: { a: 1 } } }, needPw: o.needPw, pendingLead: o.pending };
  const env = { S, REMOTE: o.remote ?? true, TT_SYM: '<svg ></svg>', I: () => '', esc: String, realAdmin: () => !!o.admin, pushPrefs: () => S.user.pushPrefs, savePushPrefs: p => calls.saved.push(p), clientById: () => ({ name: 'Holz' }), myClientId: () => 'k', openPush: () => calls.push++,
    $: s => (o.open === s ? {} : null), setTimeout: f => f(), document: { addEventListener() {} }, modal: x => { const ok = {}; x.onOpen({ classList: { add() {} }, querySelector: () => ok }, () => x.onClose()); calls.modal.push({ x, ok }); } };
  return { ...new Function(...Object.keys(env), src + ';return {hiNeed,hiAsk,hiBox,repArt,pushArt,hiArt,liveArt};')(...Object.values(env)), calls };
}
test('Willkommen nur für neue Kunden-Zugänge und nur einmal', () => {
  assert.equal(make().hiNeed(), true);
  assert.equal(make({ admin: true }).hiNeed(), false);
  assert.equal(make({ at: Date.parse('2026-12-30') }).hiNeed(), false);
  assert.equal(make({ at: 0 }).hiNeed(), false);
  assert.equal(make({ prefs: { hi: 1 } }).hiNeed(), false);
  assert.equal(make({ needPw: true }).hiNeed(), false);
  assert.equal(make({ at: undefined, remote: false }).hiNeed(), false);
});
test('Willkommen stört nicht, wenn schon etwas offen ist', () => {
  for (const o of [{ open: '.mbg' }, { open: '.drw' }, { pending: 'x' }]) { const a = make(o); a.hiAsk(); assert.equal(a.calls.modal.length, 0); }
});
test('Schließen merkt sich den Hinweis und behält die übrigen Einstellungen, danach geht es zu den Mitteilungen', () => {
  const a = make(); a.hiAsk(); a.calls.modal[0].ok.onclick();
  assert.deepEqual(a.calls.saved, [{ mute: { a: 1 }, hi: 1 }]); assert.equal(a.calls.push, 1); assert.equal(a.hiNeed(), false);
});
test('Vorschau im Kundenfenster speichert nichts', () => { const a = make({ admin: true }); a.hiBox(true); a.calls.modal[0].x.onClose(); assert.equal(a.calls.saved.length, 0); });
test('Grafiken sind für Vorleser unsichtbar, die Lead-Seite zeigt dieselbe', () => {
  const a = make(); for (const h of [a.repArt('G1538A'), a.repArt('', true), a.pushArt(), a.hiArt(), a.liveArt()]) { assert.match(h, /aria-hidden="true"/); assert.equal((h.match(/<g[ >]/g) || []).length, (h.match(/<\/g>/g) || []).length); }
  const lead = read('lead.html'); assert.match(lead, /function repArt/); assert.match(lead, /\.g-sent \.gk/); assert.doesNotMatch(lead, /%%REPART/);
});
