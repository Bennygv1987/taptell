import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src = readFileSync(new URL('../src/app/15b-vertraulich.js', import.meta.url), 'utf8');
function make(o){
  const store = o.store || {}, S = {user:{role:o.role || 'client'}, as:o.as || null, view:o.view || 'bewerber'}, calls = {go:[], modal:[]};
  const c = {id:'k1', data:{bwPrivate:o.on}};
  const env = {S, db:{funnels:[]}, I:() => '', isAdmin:() => S.user.role === 'admin' && !S.as, myClientId:() => S.as || 'k1', clientById:() => c, isBwF:() => true, go:v => calls.go.push(v),
    modal:x => { const m = {ok:{}, close(){ x.onClose(); }}; x.onOpen({classList:{add(){}}, querySelector:() => m.ok}, m.close); calls.modal.push(m); return m; },
    localStorage:{getItem:k => store[k] ?? null, setItem:(k, v) => { store[k] = v; }}, location:{hash:'#bewerber'}, document:{addEventListener(){}}};
  const api = new Function(...Object.keys(env), src + ';return {bwpOn,bwpNeed,bwpAsk,bwpSync,bwpCard};')(...Object.values(env));
  return {...api, S, store, calls};
}
test('Standard aus, Admin sieht nie einen Hinweis', () => {
  assert.equal(make({}).bwpNeed(), false);
  assert.equal(make({on:true, role:'admin'}).bwpNeed(), false);
  assert.equal(make({on:true}).bwpNeed(), true);
});
test('Verstanden: einmal pro Gerät, danach öffnet sich die Bewerbung', () => {
  const a = make({on:true}); let n = 0;
  a.bwpSync(); a.bwpSync(); assert.equal(a.calls.modal.length, 1);
  a.bwpAsk(() => n++); a.calls.modal[0].ok.onclick();
  assert.equal(n, 1); assert.equal(a.store['tt-bwp-k1'], '1'); assert.equal(a.bwpNeed(), false); assert.deepEqual(a.calls.go, []);
});
test('Zurück führt zur Übersicht und merkt sich nichts', () => {
  const a = make({on:true}); a.bwpSync(); a.calls.modal[0].close();
  assert.deepEqual(a.calls.go, ['home']); assert.equal(a.bwpNeed(), true);
});
test('Portal ansehen (Admin) speichert nichts im Browser', () => {
  const a = make({on:true, role:'admin', as:'k1'}); assert.equal(a.bwpNeed(), true);
  a.bwpSync(); a.calls.modal[0].ok.onclick(); assert.deepEqual(a.store, {}); assert.equal(a.bwpNeed(), false);
});
test('Schalter steht immer im Kundenfenster, ohne Bewerbungs-Funnel mit Erklärung', () => {
  const h = make({}).bwpCard({id:'k9', data:{}}, (k, on, t, sub) => k + on + sub);
  assert.match(h, /^bwpfalse/); assert.match(h, /keinen Bewerbungs-Funnel/);
});
