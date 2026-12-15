// Logik-Builder: Umbauen darf nur ändern, was der Nutzer angefasst hat
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const src = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); assert.ok(i >= 0 && j > i, a); return src.slice(i, j); };
let n = 0;
const ctx = { S: { pi: 0 }, uid: () => 'u' + (++n), clone: (x) => JSON.parse(JSON.stringify(x)), uniqueKey: (k) => k + '2', lgRuleLabel: () => 'Regel', FP: { allBlocks: (f) => f.pages.flatMap((p) => p.blocks) } };
vm.createContext(ctx);
vm.runInContext([cut('function endNorm(f){', 'function setPageEnd('), cut('function pageCopy(pg){', 'function dupPage('), cut('function flowEdges(f){', 'function logicFields('), cut('function lgIdx(f, id){', '/* ---- Anordnung ----')].join('\n'), ctx);

const page = (id, x = {}) => ({ id, name: id, blocks: [], ...x });
const choice = (id, opts) => ({ id, type: 'choice', props: { key: id, options: opts.map(([o, g]) => ({ id: o, label: o, goto: g || '' })) } });
const button = (id, target, action = 'page') => ({ id, type: 'button', props: { label: id, action, target } });
const fun = (...pages) => ({ id: 'f', pages });
/* alle Wege als von>nach, unabhängig von der Reihenfolge der Seiten */
const ways = (f) => { const E = ctx.flowEdges(f); return f.pages.flatMap((p, i) => E[i].map((e) => p.id + '>' + (f.pages[e.to] || {}).id + (e.kind === 'next' ? '' : '?'))).sort(); };
const ids = (f) => f.pages.map((p) => p.id).join('');
const end = (f) => f.pages[f.pages.length - 1].id;

test('neue Seite ändert keinen bestehenden Weg', () => {
  const f = fun(page('a'), page('b'), page('c')), w = ways(f);
  assert.equal(ctx.lgAdd(f, page('x')), '');
  assert.deepEqual(ways(f), w);
  assert.equal(f.pages.find((p) => p.id === 'c').end, true);
});

test('Kopie ändert keinen bestehenden Weg und führt zu denselben Zielen', () => {
  const f = fun(page('a'), page('b', { blocks: [choice('q', [['o1', 'd'], ['o2']])], logic: [{ cond: [{ bid: 'q', op: 'is', val: 'o1' }], goto: 'd' }] }), page('c'), page('d')), w = ways(f);
  const c = ctx.lgCopy(f, 'b');
  assert.deepEqual(ways(f).filter((x) => !x.startsWith(c.id)), w);
  assert.deepEqual(ways(f).filter((x) => x.startsWith(c.id)).map((x) => x.split('>')[1]).sort(), ['c', 'd?', 'd?']);
  assert.equal(c.logic[0].cond[0].bid, c.blocks[0].id);
  assert.equal(c.logic[0].cond[0].val, c.blocks[0].props.options[0].id);
});

test('Kopie der letzten Seite: beide bleiben Enden', () => {
  const f = fun(page('a'), page('b')); const c = ctx.lgCopy(f, 'b');
  assert.deepEqual(ways(f), ['a>b']); assert.ok(c.end && f.pages.find((p) => p.id === 'b').end);
});

test('neue Seite mit Bedingung verbinden: nur dieser Weg kommt dazu, Seite rückt hinter die Vorgängerin', () => {
  const f = fun(page('a', { blocks: [choice('q', [['o1'], ['o2']])] }), page('b'), page('c')), w = ways(f);
  ctx.lgAdd(f, page('x'));
  assert.equal(ctx.lgConnect(f, 'a', 'x', { bid: 'q', op: 'is', val: 'o1' }), '');
  assert.deepEqual(ways(f), ['a>x?', ...w].sort());
  assert.equal(ctx.lgConnect(f, 'x', 'b'), '');
  assert.deepEqual(ways(f), ['a>x?', 'x>b', ...w].sort());
  assert.equal(ids(f), 'axbc'); assert.equal(end(f), 'c');
});

test('Standardweg umhängen lässt die übrigen Wege stehen', () => {
  const f = fun(page('a'), page('b'), page('c'), page('d'));
  assert.equal(ctx.lgConnect(f, 'a', 'c'), '');
  assert.deepEqual(ways(f), ['a>c', 'b>c', 'c>d']);
});

test('Button mit festem Ziel gibt sein Ziel an die Seite ab, damit Regeln greifen', () => {
  const f = fun(page('a', { blocks: [choice('q', [['o1']]), button('w', 'c')] }), page('b'), page('c'));
  assert.equal(ctx.lgConnect(f, 'a', 'b', { bid: 'q', op: 'is', val: 'o1' }), '');
  assert.equal(f.pages[0].next, 'c'); assert.equal(f.pages[0].blocks[1].props.action, 'next');
  assert.deepEqual(ways(f).filter((x) => x[0] === 'a'), ['a>b?', 'a>c']);
});

test('Verbindungen umhängen und lösen trifft nur die gewählte', () => {
  const f = fun(page('a', { blocks: [choice('q', [['o1', 'b'], ['o2', 'c']])], scoreRoutes: [{ min: 0, max: 2, goto: 'b' }] }), page('b'), page('c'), page('d'));
  const e = () => ctx.flowEdges(f)[0];
  ctx.lgRetarget(f, 'a', e().find((x) => x.ref.t === 'opt').ref, 'd');
  assert.equal(f.pages[0].blocks[0].props.options[0].goto, 'd'); assert.equal(f.pages[0].blocks[0].props.options[1].goto, 'c');
  ctx.lgCut(f, 'a', e().find((x) => x.ref.t === 'score').ref);
  assert.equal(f.pages[0].scoreRoutes.length, 0);
});

test('Standardweg lösen macht die Seite zum Ende, geschützte Fälle werden abgelehnt', () => {
  const f = fun(page('a', { blocks: [choice('q', [['o1', 'c'], ['o2']])] }), page('b'), page('c'), page('d'));
  assert.equal(ctx.lgCut(f, 'a', { t: 'next' }), 'start');
  assert.equal(ctx.lgCut(f, 'b', { t: 'next' }), '');
  assert.ok(f.pages.find((p) => p.id === 'b').end);
  assert.deepEqual(ways(f), ['a>b', 'a>c?', 'c>d']);
  assert.equal(ctx.lgConnect(f, 'a', 'a'), 'self');
  const g = fun(page('a'), page('b', { blocks: [choice('q', [['o1', 'c'], ['o2']])] }), page('c'));
  assert.equal(ctx.lgCut(g, 'b', { t: 'next' }), 'else');
});

test('das einzige Ende kann nicht verschwinden', () => {
  const f = fun(page('a'), page('b'));
  assert.equal(ctx.lgConnect(f, 'b', 'a'), 'lastend');
  assert.deepEqual(ways(f), ['a>b']); assert.equal(f.pages[1].end, undefined); assert.equal(f.pages[0].next, undefined);
});

test('zufällige Umbauten: immer ein Ende am Schluss, Startseite bleibt, keine toten Ziele', () => {
  let s = 7; const r = (k) => (s = (s * 16807) % 2147483647) % k;
  for (let run = 0; run < 150; run++) {
    const f = fun(page('a', { blocks: [choice('q', [['o1'], ['o2']])] }), page('b'), page('c'), page('d'));
    for (let k = 0; k < 15; k++) {
      const P = () => f.pages[r(f.pages.length)].id, before = ways(f), a = P(), b = P(), act = r(5);
      let err = '', touched = a;
      if (act === 0) { ctx.lgAdd(f, page('n' + run + '_' + k)); touched = null; }
      else if (act === 1) { const c = ctx.lgCopy(f, a); touched = c.id; }
      else if (act === 2) err = ctx.lgConnect(f, a, b);
      else if (act === 3) err = ctx.lgConnect(f, a, b, { bid: 'q', op: 'is', val: 'o1' });
      else { const es = ctx.flowEdges(f)[f.pages.findIndex((p) => p.id === a)]; if (!es.length) continue; err = ctx.lgCut(f, a, es[r(es.length)].ref); }
      const others = (w) => w.filter((x) => x.split('>')[0] !== touched);
      if (err) assert.deepEqual(ways(f), before); else assert.deepEqual(others(ways(f)), others(before), 'act ' + act);
      assert.equal(f.pages[0].id, 'a');
      assert.ok(!ctx.flowEdges(f)[f.pages.length - 1].length, 'letzte Seite ist ein Ende');
      assert.ok(ctx.flowEdges(f).flat().every((e) => e.to >= 0));
    }
  }
});
