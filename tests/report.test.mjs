// Monatsbericht: Zahlen, Monatsgrenze nach deutscher Zeit, sichere Ausgabe
import test from 'node:test';
import assert from 'node:assert/strict';
import { monthBefore, monthKey, reportData, reportMail } from '../supabase/functions/_shared/report.mjs';
const funnels = [{ id: 'f', name: 'Feedback', pages: [{ blocks: [{ type: 'choice', props: { key: 'Lob', options: [{ label: 'Beratung, vor Ort' }, { label: 'Auswahl' }] } }] }] }, { id: 'k', name: 'Konfigurator', pages: [] }];
const fb = (at, n, lob, txt) => ({ funnel_id: 'f', created_at: at, data: { fields: [{ key: 'r', type: 'rating', value: n + ' / 5 (x)' }, ...(lob ? [{ key: 'Lob', label: 'Was hat dir gefallen?', type: 'choice', value: lob }] : []), ...(txt ? [{ key: 'k', inputType: 'textarea', type: 'input', value: txt }] : [])] } });
test('Monatsgrenzen nach deutscher Zeit, auch über den Jahreswechsel', () => {
  assert.equal(monthKey('2026-10-31T23:30:00Z'), '2026-11'); assert.equal(monthKey('2026-06-30T22:30:00Z'), '2026-07'); assert.equal(monthBefore('2026-01'), '2025-12');
});
test('Zählt Monat und Vormonat getrennt, Antworten mit Komma bleiben ganz', () => {
  const r = reportData({ funnels, month: '2026-11', leads: [fb('2026-11-03T10:00:00Z', 5, 'Beratung, vor Ort, Auswahl', 'Top'), fb('2026-11-04T10:00:00Z', 2, '', 'Zu teuer'), fb('2026-10-04T10:00:00Z', 4), fb('2026-09-04T10:00:00Z', 1), { funnel_id: 'k', created_at: '2026-11-05T10:00:00Z', data: {} }, { funnel_id: 'k', created_at: '2026-11-05T10:00:00Z', data: { test: true } }, { funnel_id: 'fremd', created_at: '2026-11-05T10:00:00Z' }] });
  assert.deepEqual([r.fb, r.fbPrev, r.avg, r.avgPrev, r.good, r.leads], [2, 1, 3.5, 4, 50, 1]);
  assert.deepEqual(r.lob, [['Beratung, vor Ort', 1], ['Auswahl', 1]]); assert.equal(r.quotes.length, 2);
});
test('Mail: Eingaben von Besuchern werden entschärft, ohne Eingänge keine Mail', () => {
  const d = reportData({ funnels, month: '2026-11', leads: [fb('2026-11-03T10:00:00Z', 5, '', '<img src=x onerror=alert(1)>')] });
  const m = reportMail({ client: 'A & B <x>', data: d, url: 'https://taptell.de/app' });
  assert.ok(!m.html.includes('<img') && m.html.includes('A &amp; B &lt;x&gt;')); assert.equal(m.empty, false);
  assert.equal(reportMail({ client: 'A', data: reportData({ funnels, month: '2026-11', leads: [] }) }).empty, true);
});
