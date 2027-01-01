// Spalte „Interesse“: Markierung im Editor geht vor, sonst wählt TapTell nach Thema
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import * as TTMail from '../supabase/functions/_shared/automation-mail.mjs';
const F = {}; let kind = 'anfrage';
const ctx = vm.createContext({ TTMail, FP: { keyOf: (b) => b.props.key }, getF: (id) => F[id], leadKind: () => kind, esc: String });
vm.runInContext(readFileSync(new URL('../src/app/12-interesse.js', import.meta.url), 'utf8'), ctx);
const x = (key, value, type = 'choice', inputType, label = key) => ({ key, value, type, inputType, label });
const go = (fields, funnelId, k = 'anfrage') => { kind = k; return [...ctx.leadInterest({ fields, funnelId })]; };

test('Tisch: Form und Personen statt der ersten beiden Antworten', () =>
  assert.deepEqual(go([x('kante', 'Baumkante'), x('oelung', 'Natur'), x('tischform2', 'Oval'), x('laenge', '240', 'input', 'number', 'Länge'), x('personen', '8 Personen'), x('name', 'Eva', 'input')]), ['Oval', 'Länge: 240']));
test('Solar: Gebäude und Verbrauch, nie Postleitzahl oder ein nacktes Ja', () =>
  assert.deepEqual(go([x('plz', '41515', 'input', 'text', 'Postleitzahl'), x('speicher', 'Ja', 'choice', null, 'Interessierst du dich für einen Speicher?'), x('hausart', 'Einfamilienhaus', 'choice', null, 'Um welches Gebäude handelt es sich?'), x('verbrauch', '4500 kWh', 'slider')]).includes('41515'), false));
test('Termin steht vorn', () => assert.deepEqual(go([x('branche', 'Handwerk'), x('ziel', 'Mehr Anfragen'), x('termin', 'Mi, 23.12.2026 · 10:00 Uhr', 'calendar')]), ['Mi, 23.12.2026 · 10:00 Uhr', 'Mehr Anfragen']));
test('Bewerbung: Tätigkeit und Ausbildung', () => assert.deepEqual(go([x('fuehrerschein', 'Ja'), x('start', 'Sofort'), x('ausbildung', 'Tischler'), x('taetigkeiten', 'Montage')], null, 'bewerbung'), ['Montage', 'Tischler']));
test('Markierung im Editor geht vor, höchstens zwei', () => {
  F.f = { pages: [{ blocks: [{ props: { key: 'kante', inList: true } }, { props: { key: 'personen' } }] }] };
  assert.deepEqual(go([x('personen', '8'), x('kante', 'Baumkante')], 'f'), ['Baumkante']);
  for (const k of ['a', 'b', 'c']) F.f.pages[0].blocks.push({ props: { key: k, inList: true } });
  assert.equal(go(['a', 'b', 'c'].map((k) => x(k, 'W' + k)), 'f').length, 2);
});
test('Ohne passende Antworten bleibt das Feld leer', () => assert.deepEqual(go([x('email', 'a@b.de', 'input', 'email'), x('ok', 'Ja', 'checkbox')]), []));
test('Suche findet auch Antworten, die nicht in der Liste stehen', () => assert.match(ctx.leadAll({ fields: [x('a', 'Eins'), x('plz', '41515', 'input')] }), /41515/));
