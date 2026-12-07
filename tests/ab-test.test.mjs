// A/B-Test einer Seite: Zuteilung, Zusatzangabe an Ereignissen, Auswertung (FP.abResolve, FP.eventMeta, FP.abVerdict)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../src/player.js', import.meta.url), 'utf8');
const ctx = { document: { createElement: () => ({ style: {} }), head: { appendChild() {} }, querySelector: () => null }, navigator: { userAgent: '' }, location: { hostname: 'localhost', search: '' }, matchMedia: () => ({ matches: false }) };
ctx.window = ctx; ctx.self = ctx;
vm.createContext(ctx);
vm.runInContext(source, ctx);
const FP = ctx.FP;

const A = [{ id: 'h', type: 'heading', props: { text: 'Fast geschafft' } }, { id: 'e', type: 'input', props: { key: 'email', inputType: 'email' } }];
const B = [{ id: 'h', type: 'heading', props: { text: 'Wohin dürfen wir es schicken?' } }, { id: 'e', type: 'input', props: { key: 'email', inputType: 'email' } }];
const funnel = (ab) => ({ id: 'f', pages: [{ id: 'p1', blocks: [] }, { id: 'p2', blocks: ab && ab.cur === 'b' ? B : A, ab }] });
const text = (f) => f.pages[1].blocks[0].props.text;

test('Funnel ohne Test: Seiten bleiben dieselben Objekte', () => {
  const f = { id: 'f', pages: [{ id: 'p1', blocks: A }] };
  const r = FP.abResolve(f, () => 0);
  assert.equal(r.f.pages[0], f.pages[0]);
  assert.deepEqual({ ...r.pick }, {});
});

test('laufender Test: Zufall entscheidet nach Aufteilung, Version wird gemerkt', () => {
  const ab = { id: 't1abc', on: true, split: 30, cur: 'a', other: B };
  assert.equal(text(FP.abResolve(funnel(ab), () => 0.29).f), 'Wohin dürfen wir es schicken?');
  const r = FP.abResolve(funnel(ab), () => 0.31);
  assert.equal(text(r.f), 'Fast geschafft');
  assert.deepEqual({ ...r.pick.p2 }, { id: 't1abc', v: 'a' });
  assert.equal(r.f.pages[1].ab, undefined, 'Besucher bekommen keine Testdaten mit');
});

test('im Editor ist gerade B offen: Zuordnung stimmt trotzdem', () => {
  const ab = { id: 't1abc', on: true, split: 50, cur: 'b', other: A };
  assert.equal(text(FP.abResolve(funnel(ab), () => 0.9).f), 'Fast geschafft');
  assert.equal(text(FP.abResolve(funnel(ab), () => 0.1).f), 'Wohin dürfen wir es schicken?');
});

test('pausierter oder nicht gestarteter Test: alle sehen A, nichts wird gezählt', () => {
  const ab = { id: 't1abc', on: false, split: 50, cur: 'b', other: A };
  const r = FP.abResolve(funnel(ab), () => 0);
  assert.equal(text(r.f), 'Fast geschafft');
  assert.deepEqual({ ...r.pick }, {});
});

test('Zusatzangabe: ohne Test exakt wie bisher, mit Test steht die Version vorn', () => {
  assert.equal(FP.eventMeta('click', { label: 'WhatsApp', url: 'WhatsApp' }), '{"l":"WhatsApp","u":"WhatsApp"}');
  assert.equal(FP.eventMeta('page', { pageId: 'p2' }), null);
  assert.equal(FP.eventMeta('view', { ab: { x: 'a' } }, 'Handy|direkt'), 'Handy|direkt');
  assert.equal(FP.eventMeta('click', { label: 'L', url: 'U', ab: { t1abc: 'b' } }), '{"ab":{"t1abc":"b"},"l":"L","u":"U"}');
  assert.equal(FP.eventMeta('lead', { ab: { t1abc: 'a' } }), '{"ab":{"t1abc":"a"}}');
});

test('Wahrscheinlichkeit: gleich = 50 %, deutlich besser = über 95 %', () => {
  assert.ok(Math.abs(FP.abChance(100, 10, 100, 10) - 0.5) < 1e-9);
  assert.ok(FP.abChance(300, 24, 300, 45) > 0.95);
  assert.ok(FP.abChance(300, 45, 300, 24) < 0.05);
});

test('Urteil: zu wenig Daten, vorläufig, Gewinner, kein Unterschied', () => {
  assert.equal(FP.abVerdict({ n: 10, c: 1 }, { n: 12, c: 3 }).state, 'few');
  assert.equal(FP.abVerdict({ n: 80, c: 7 }, { n: 80, c: 10 }).state, 'lead');
  const w = FP.abVerdict({ n: 400, c: 32 }, { n: 400, c: 60 });
  assert.equal(w.state, 'win'); assert.equal(w.lead, 'b');
  assert.equal(FP.abVerdict({ n: 2000, c: 200 }, { n: 2000, c: 205 }).state, 'tie');
});

test('benötigte Besucher: kleine Rate braucht mehr, Grenzen 100 bis 5000', () => {
  assert.ok(FP.abNeeded(0.05) > FP.abNeeded(0.2));
  assert.ok(FP.abNeeded(0.9) >= 100 && FP.abNeeded(0.001) <= 5000);
});
