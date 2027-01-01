// Popup bei neuen Eingängen: wer es sieht, je Login getrennt, und was es nie stört
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as TTMail from '../supabase/functions/_shared/automation-mail.mjs';
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const src = read('src/app/52-neuer-eingang.js'), now = Date.now();
function make(o = {}) {
  const calls = { rpc: [], modal: [], open: [], go: [] }, F = { f: { clientId: 'k' }, g: { clientId: 'x' }, n: {} };
  const S = { user: { id: o.id || 'u', role: o.admin ? 'admin' : 'client', popAt: o.popAt ?? now - 1e6, pushPrefs: o.prefs || {} }, as: o.as, view: o.view || 'home' };
  const env = { S, REMOTE: true, db: { leads: o.leads || [] }, document: { hidden: !!o.hidden, addEventListener() {} }, setInterval() {}, setTimeout() {}, matchMedia: () => ({ matches: true }), TT_SYM: '<svg ></svg>', I: () => '', esc: String,
    sb: { rpc: (n, p) => (calls.rpc.push([n, p]), Promise.resolve({})) }, meId: () => S.user.id, pushPrefs: () => S.user.pushPrefs, fxOn: () => o.fx !== false, leadKind: (l) => l.kind || 'anfrage', isFb: (l) => l.kind === 'feedback', isBw: (l) => l.kind === 'bewerbung',
    seenHere: (l) => !!(l.seen || {})[S.user.id], realAdmin: () => !!o.admin, getF: (id) => F[id], cHidden: (c) => c === o.hide, visibleLeads: () => env.db.leads, liveQuiet: () => o.quiet !== false, hiNeed: () => !!o.hi, bwpOn: () => !!o.priv, leadClient: () => ({ name: 'Holz' }), fmtRel: () => 'gerade eben',
    leadInterest: () => ['Eiche'], leadNameH: (l) => l.name, leadAv: () => '', TTMail, clientById: () => null, fxClient: () => ({ data: { pop: o.txt } }), anyScore: () => null, scoreBar: () => '', openLead: (id) => calls.open.push(id), go: (v) => calls.go.push(v),
    modal: (x) => { const ok = {}; const m = { x, ok }; calls.modal.push(m); queueMicrotask(() => {}); const el = { classList: { add() {} }, style: {}, querySelector: (s) => (s === '[data-ok]' ? ok : s === '.npb' ? {} : null) }; x.onOpen(el, () => x.onClose()); return m; } };
  const api = new Function(...Object.keys(env), src + ';POP.last=0;return {POP,popFor,popStart,popTry,popAdd,popText};')(...Object.values(env));
  return { ...api, S, calls, start() { api.popStart(); api.POP.last = 0; return api.popTry(); } };
}
const L = (o = {}) => ({ id: 'a', funnelId: 'f', name: 'Jonas', createdAt: now - 5000, seen: {}, ...o });
test('Hat der Admin die Anfrage gelesen, kommt das Popup beim Kunden trotzdem, beim Admin nicht mehr', () => {
  const l = L({ seen: { admin: 1 } });
  assert.equal(make({ id: 'admin', admin: true }).popFor(l), false);
  const k = make({ id: 'kunde', leads: [l] }); assert.equal(k.start(), true);
  k.calls.modal[0].x.onClose(); assert.equal(k.calls.rpc[0][0], 'lead_pop_seen'); assert.equal(k.S.user.popAt, l.createdAt); assert.equal(k.start(), false);
});
test('Nie bei Feedback, Berichten, Testeingängen, ohne Mitteilung eingetragenen, abgeschaltet oder in „Portal ansehen“', () => {
  for (const x of [{ kind: 'feedback' }, { kind: 'bericht' }, { test: true }, { quiet: true }]) assert.equal(make().popFor(L(x)), false);
  assert.equal(make({ fx: false }).popFor(L()), false); assert.equal(make({ admin: true, as: 'k' }).popFor(L()), false); assert.equal(make().popFor(L()), true);
});
test('Admin: nur ausgewählte Kunden, keine ausgeblendeten, keine selbst eingetragenen', () => {
  const a = make({ admin: true, prefs: { pop: { x: 1, _none: 1 } } });
  assert.equal(a.popFor(L()), true); assert.equal(a.popFor(L({ funnelId: 'g' })), false); assert.equal(a.popFor(L({ funnelId: 'n' })), false); assert.equal(a.popFor(L({ manual: true })), false);
  assert.equal(make({ admin: true, hide: 'k' }).popFor(L()), false); assert.equal(make({ hide: 'k', prefs: { pop: { k: 1 } } }).popFor(L()), true);
});
test('Stört nicht beim Tippen, im Funnelbuilder, im Hintergrund, kommt danach', () => {
  for (const o of [{ quiet: false }, { view: 'editor' }, { hidden: true }, { hi: true }]) { const a = make({ ...o, leads: [L()] }); assert.equal(a.start(), false); assert.equal(a.calls.modal.length, 0); assert.equal(a.POP.q.a, 1); }
});
test('Beim ersten Mal kommen keine alten Anfragen hoch', () => { const a = make({ popAt: 0, leads: [L()] }); assert.equal(a.start(), false); assert.ok(a.S.user.popAt > 0); });
test('Mehrere werden ein Popup, eine einzelne öffnet sich direkt', () => {
  const a = make({ leads: [L(), L({ id: 'b', name: 'Mia' }), L({ id: 'c', name: 'Eva' })] }); a.start(); assert.equal(a.calls.modal.length, 1);
  assert.equal(a.calls.modal[0].x.title, '3 neue Anfragen'); a.calls.modal[0].ok.onclick(); assert.deepEqual(a.calls.go, ['contacts']);
  const e = make({ leads: [L()] }); e.start(); e.calls.modal[0].ok.onclick(); assert.deepEqual(e.calls.open, ['a']);
});
test('Vertrauliche Bewerbung: kein Name im Popup', () => {
  const a = make({ priv: true, leads: [L({ kind: 'bewerbung', name: 'Tim Brandt' })] }); a.start(); assert.ok(!/Tim/.test(a.calls.modal[0].x.body + a.calls.modal[0].x.title));
});
test('Das Signal vom Server enthält keine Daten, hören darf nur der eigene Betrieb', () => {
  const sql = read('supabase/eingang-live.sql'); assert.equal((sql.match(/realtime\.send\('\{\}'::jsonb/g) || []).length, 2); assert.match(sql, /'eingang:k:' \|\| public\.my_client\(\)/); assert.match(sql, /exception when others then null/);
  assert.match(read('supabase/darstellung.sql'), /'pop'/);
});
test('Eigener Titel und Text: je Kunde und für den Admin getrennt, leer = Standard, mehrere bleiben bei der Anzahl', () => {
  const txt = { a: { h: 'Hey, {{vorname}} fragt an', p: 'Für {{kunde}}' } }, l = L({ name: 'Sabine Kramer' });
  assert.deepEqual(make({ txt }).popText([l]), { h: 'Hey, Sabine fragt an', p: 'Für Holz' });
  assert.equal(make({ txt }).popText([L({ kind: 'bewerbung' })]).h, 'Neue Bewerbung'); assert.equal(make({ txt }).popText([l, L({ id: 'b' })]).h, '2 neue Anfragen');
  assert.equal(make({ admin: true, txt }).popText([l]).h, 'Neue Anfrage'); assert.equal(make({ admin: true, prefs: { popTxt: { a: { h: 'Ka-tsching' } } } }).popText([l]).h, 'Ka-tsching');
});
test('Eigener Text verrät bei vertraulichen Bewerbungen keinen Namen', () => {
  const t = make({ priv: true, txt: { b: { h: '{{name}} bewirbt sich', p: '{{vorname}}' } } }).popText([L({ kind: 'bewerbung', name: 'Tim Brandt' })]); assert.ok(!/Tim|Brandt/.test(t.h + t.p));
});
