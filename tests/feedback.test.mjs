// Feedback getrennt von Leads: Art des Funnels, Status und Notizen
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const src = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
const pick = (n) => { const i = src.indexOf(`function ${n}(`); assert.ok(i >= 0, n); return src.slice(i).match(/^[^\n]*\}\n|^[\s\S]*?\}\n(?=\/\*|function|var)/)[0]; };
const line = (s) => { const i = src.indexOf(s); assert.ok(i >= 0, s); return src.slice(i, src.indexOf('\n', i)); };
const ctx = { FP: { allBlocks: (f) => f.pages.flatMap((p) => p.blocks) }, getF: (id) => ctx.F[id], F: {} };
vm.createContext(ctx);
vm.runInContext([line('var STATUSES ='), line('var HK ='), line('var FB_ST ='), line('var FB_NR =')].join('\n') + '\n' + ['fKind', 'isFbF', 'leadKind', 'isFb', 'fbSt', 'stList', 'stName', 'fbNotes', 'fbNotesJoin', 'fbNote', 'fbSetSt'].map(pick).join('\n'), ctx);
const f = (name, type, kind) => ({ name, settings: { kind }, pages: [{ blocks: [{ type }] }] });

test('Art: fest eingestellt vor Name vor Inhalt', () => {
  assert.equal(ctx.fKind(f('Gehlen Feedback', 'rating')), 'feedback');
  assert.equal(ctx.fKind(f('Schwimmbad Grevenbroich', 'rating')), 'feedback');
  assert.equal(ctx.fKind(f('Gehlen Konfigurator', 'choice')), 'anfrage');
  assert.equal(ctx.fKind(f('Gehlen Feedback', 'rating', 'anfrage')), 'anfrage');
  assert.equal(ctx.fKind(f('Konfigurator', 'choice', 'feedback')), 'feedback');
  assert.equal(ctx.fKind(null), 'anfrage');
});
test('Status und Verlauf in den Notizen', () => {
  ctx.F.x = f('Feedback', 'rating');
  const l = { funnelId: 'x', status: 'neu', notes: 'alte Notiz\nzweite Zeile' };
  ctx.fbSetSt(l, 'erledigt'); ctx.fbSetSt(l, 'erledigt'); ctx.fbNote(l, 'Angerufen · alles gut');
  assert.equal(l.status, 'erledigt');
  const n = ctx.fbNotes(l.notes);
  assert.deepEqual([...n].map((x) => x.t), ['alte Notiz\nzweite Zeile', 'Status: Offen → Erledigt', 'Angerufen · alles gut']);
  assert.match(n[1].d, /^\d{2}\.\d{2}\.\d{4}, \d{2}:\d{2}$/);
  assert.deepEqual(['angebot', 'gewonnen', 'verloren', ''].map((s) => ctx.fbSt({ status: s })), ['kontaktiert', 'erledigt', 'erledigt', 'neu']);
});
