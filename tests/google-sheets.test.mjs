// Eingänge nach Google Sheets: Abgleich gegen ein nachgebautes Google (supabase/functions/_shared/sheets.mjs)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createBook, serial, sheetPlan, sheetsApi, sheetSource, syncBook } from '../supabase/functions/_shared/sheets.mjs';

// Kleines Google: kennt nur die Anfragen, die TapTell stellt, und lehnt alles andere ab
function fakeGoogle() {
  const g = { sheets: new Map(), calls: [], fail: null };
  const val = (v) => !v ? '' : 'numberValue' in v ? v.numberValue : 'stringValue' in v ? v.stringValue : assert.fail('unerwarteter Wert ' + JSON.stringify(v));
  const add = (p) => { assert.ok(!g.sheets.has(p.sheetId)); assert.ok(![...g.sheets.values()].some((s) => s.title === p.title), 'Blattname doppelt'); g.sheets.set(p.sheetId, { title: p.title, rows: Array.from({ length: p.gridProperties.rowCount }, () => Array.from({ length: p.gridProperties.columnCount }, () => ({ v: '' }))), fmt: 0 }); };
  const run = (rq) => {
    const [[k, r]] = Object.entries(rq);
    if (k === 'addSheet') return add(r.properties);
    const sid = (r.range || r.start || r.properties || r.filter?.range || r.rule?.ranges[0] || r).sheetId, s = g.sheets.get(sid); assert.ok(s, k + ': Blatt fehlt');
    if (k === 'updateCells') r.rows.forEach((row, i) => (row.values || []).forEach((c, j) => {
      const t = s.rows[r.start.rowIndex + i]?.[r.start.columnIndex + j]; assert.ok(t, 'außerhalb der Tabelle');
      if (r.fields.includes('userEnteredValue')) t.v = val(c.userEnteredValue); if (r.fields.includes('link')) t.link = c.userEnteredFormat?.textFormat?.link?.uri; if (r.fields === 'note') t.note = c.note;
    }));
    else if (k === 'insertDimension') { const { dimension: d, startIndex: a, endIndex: b } = r.range; if (d === 'ROWS') s.rows.splice(a, 0, ...Array.from({ length: b - a }, () => s.rows[0].map(() => ({ v: '' })))); else s.rows.forEach((x) => x.splice(a, 0, ...Array.from({ length: b - a }, () => ({ v: '' })))); }
    else if (k === 'deleteDimension') { assert.equal(r.range.dimension, 'ROWS'); s.rows.splice(r.range.startIndex, r.range.endIndex - r.range.startIndex); }
    else if (k === 'appendDimension') { if (r.dimension === 'ROWS') for (let i = 0; i < r.length; i++) s.rows.push(s.rows[0].map(() => ({ v: '' }))); else s.rows.forEach((x) => { for (let i = 0; i < r.length; i++) x.push({ v: '' }); }); }
    else if (['repeatCell', 'updateDimensionProperties', 'updateSheetProperties', 'setBasicFilter', 'addConditionalFormatRule'].includes(k)) s.fmt++;
    else assert.fail('unbekannte Anfrage ' + k);
  };
  g.fetch = async (url, o) => {
    const path = url.replace('https://sheets.googleapis.com/v4/spreadsheets', ''), body = o.body && JSON.parse(o.body); g.calls.push([path, body]);
    const res = (status, d) => ({ ok: status < 400, status, json: async () => d });
    if (g.fail) { const f = g.fail(path); if (f) return res(f[0], f[1]); }
    if (path === '') { body.sheets.forEach((s) => add(s.properties)); return res(200, { spreadsheetId: 'B1', spreadsheetUrl: 'https://docs.google.com/spreadsheets/d/B1/edit' }); }
    if (path.includes('?fields=')) return res(200, { sheets: [...g.sheets].map(([sheetId, s]) => ({ properties: { sheetId, title: s.title, gridProperties: { rowCount: s.rows.length, columnCount: s.rows[0].length } } })) });
    if (path.includes('batchGetByDataFilter')) return res(200, { valueRanges: body.dataFilters.map((f) => { const v = g.sheets.get(f.gridRange.sheetId).rows.map((r) => { const x = r.map((c) => c.v); while (x.length && x.at(-1) === '') x.pop(); return x; }); while (v.length && !v.at(-1).length) v.pop(); return { valueRange: { ...(v.length ? { values: v } : {}) }, dataFilters: [f] }; }) });
    if (path.endsWith(':batchUpdate')) { body.requests.forEach(run); return res(200, {}); }
    return assert.fail('unbekannter Weg ' + path);
  };
  g.table = (id = 1) => { const s = g.sheets.get(id), head = s.rows[0].map((c) => c.v); return s.rows.slice(1).filter((r) => r.some((c) => c.v !== '')).map((r) => Object.fromEntries(head.map((h, i) => [h, r[i].v]).filter(([h]) => h))); };
  g.writes = () => g.calls.filter((c) => c[0].endsWith(':batchUpdate')).length;
  return g;
}
const clients = [{ id: 'c1', name: 'Holzbau Muster', data: { team: [{ id: 'm1', n: 'Anna' }], sheets: true } }, { id: 'c2', name: 'Solar Beispiel', data: {} }, { id: 'c3', name: 'Versteckt', data: { hide: true } }];
const F = (id, client_id, kind, x = {}) => ({ id, name: 'Funnel ' + id, client_id, shared: true, pages: [], settings: { kind }, ...x });
const funnels = [F('f1', 'c1', 'anfrage'), F('f2', 'c1', 'bewerbung'), F('f3', 'c2', 'feedback'), F('f4', 'c3', 'anfrage'), F('f5', 'c1', 'anfrage', { shared: false })];
let n = 1000;
const L = (funnel_id, name, x = {}) => { const nr = 'G' + ++n + { f2: 'B', f3: 'F' }[funnel_id] || 'A'; return { id: 'l' + n, nr: x.nr ?? 'G' + n + ({ f2: 'B', f3: 'F' }[funnel_id] || 'A'), funnel_id, name, email: name.toLowerCase() + '@example.de', phone: '+49 170 1', total: 0, status: 'neu', notes: '', created_at: new Date(Date.UTC(2026, 11, 1, 8, n - 1000)).toISOString(), data: { fields: [{ key: 'holz', label: 'Holzart', value: 'Eiche', type: 'choice' }] }, ...x }; };
const base = () => { n = 1000; return [L('f1', 'Berta', { total: 1250.5, assignee: 'm1' }), L('f2', 'Cem'), L('f3', 'Dora', { data: { fields: [{ key: 's', label: 'Sterne', value: '4/5', type: 'rating' }] } }), L('f4', 'Emil'), L('f5', 'Fritz'), L('f1', 'Tester', { data: { test: true, fields: [] } })]; };
async function start(opt = {}) {
  const g = fakeGoogle(), api = sheetsApi('t', g.fetch), leads = base(); let state = {};
  const plan = (o = {}) => sheetPlan({ leads, funnels, clients, ...opt, ...o });
  const b = await createBook(api, 'Alle', plan().tabs[0].title);
  const sync = async (fresh = false, o) => { const r = await syncBook(api, b.id, plan(o), state, fresh); state = r.state; return r; };
  await sync(true); return { g, leads, sync, state: () => state };
}
const cellAt = (g, nr, h, id = 1) => { const s = g.sheets.get(id), c = s.rows[0].findIndex((x) => x.v === h), k = s.rows[0].findIndex((x) => x.v === 'Nummer'); return s.rows.find((r) => r[k].v === nr)[c]; };

test('Alle Eingänge: neueste oben, Art und Kunde, ohne Ausgeblendete und Testeingänge', async () => {
  const { g } = await start(), t = g.table();
  assert.deepEqual(t.map((r) => r.Name), ['Fritz', 'Dora', 'Cem', 'Berta']);
  assert.deepEqual(t.map((r) => r.Art), ['Anfrage', 'Feedback', 'Bewerbung', 'Anfrage']);
  assert.equal(t[1].Bewertung, 4); assert.equal(t[3].Wert, 1250.5); assert.equal(t[3]['Zuständig'], 'Anna'); assert.equal(t[3].Kunde, 'Holzbau Muster');
  assert.equal(t[3].Telefon, '+49 170 1'); assert.equal(typeof t[3].Eingang, 'number'); assert.ok(g.sheets.get(1).fmt > 5);
  assert.match(cellAt(g, 'G1001A', 'Öffnen').link, /taptell\.de\/app#eingang\/l1001$/);
});
test('Nur eine Art und ein Kunde: passende Spalten, Testeingänge des Kunden sind dabei', async () => {
  const { g } = await start({ kind: 'anfrage', clientId: 'c1' }), t = g.table(), h = Object.keys(t[0]);
  assert.deepEqual(t.map((r) => r.Name), ['Tester', 'Fritz', 'Berta']);
  for (const x of ['Art', 'Kunde', 'Bewertung']) assert.ok(!h.includes(x), x);
  const k = await start({ clientId: 'c1', sharedOnly: true }); assert.ok(!k.g.table().some((r) => r.Name === 'Fritz'), 'nicht freigegebener Funnel bleibt dem Kunden verborgen');
});
test('Ohne Änderung wird nichts geschrieben', async () => { const { g, sync } = await start({ perFunnel: true }), w = g.writes(); await sync(); assert.equal(g.writes(), w); });
test('Neuer Eingang und Statuswechsel treffen auch nach Sortieren, Verschieben und mit eigener Spalte die richtige Zeile', async () => {
  const { g, leads, sync } = await start(), s = g.sheets.get(1);
  const head = s.rows[0], body = s.rows.slice(1, 5).reverse(); s.rows.splice(1, 4, ...body); // sortiert
  for (const r of s.rows) { r.splice(0, 0, r.splice(4, 1)[0]); r.splice(3, 0, { v: '' }); } // Spalte nach vorn, eigene Spalte dazwischen
  head[3].v = 'Meine Notiz'; cellAt(g, 'G1001A', 'Meine Notiz').v = 'ruft Montag an';
  leads[0].status = 'gewonnen'; leads.push(L('f1', 'Gerd', { phone: '=1+1' }));
  const r = await sync(), t = g.table();
  assert.equal(r.added, 1); assert.equal(t[0].Name, 'Gerd'); assert.equal(t[0].Telefon, '=1+1'); assert.equal(t[0]['Meine Notiz'], '');
  const b = t.find((x) => x.Nummer === 'G1001A'); assert.equal(b.Status, 'Gewonnen'); assert.equal(b['Meine Notiz'], 'ruft Montag an'); assert.equal(t.length, 5);
});
test('Gelöschter Eingang verschwindet, eigene Zeilen und Ausgeblendete bleiben', async () => {
  const { g, leads, sync } = await start(), s = g.sheets.get(1);
  s.rows[5][0].v = 'Summe'; s.rows[6][4].v = 'ohne Nummer'; leads.splice(0, 1);
  assert.equal((await sync()).removed, 1); const t = g.table();
  assert.ok(!t.some((r) => r.Name === 'Berta')); assert.ok(t.some((r) => r.Nummer === 'Summe')); assert.ok(t.some((r) => r.Name === 'ohne Nummer'));
  clients[1].data.hide = true; await sync(); clients[1].data.hide = undefined; assert.ok(g.table().some((r) => r.Name === 'Dora'));
});
test('Gelöschte Spalte kommt zurück, ohne eigene zu überschreiben; überschriebener Wert wird berichtigt', async () => {
  const { g, sync } = await start(), s = g.sheets.get(1), c = s.rows[0].findIndex((x) => x.v === 'Telefon');
  s.rows.forEach((r) => r.splice(c, 1)); cellAt(g, 'G1002B', 'Status').v = 'Quatsch'; await sync();
  const t = g.table().find((r) => r.Nummer === 'G1002B'); assert.equal(t.Telefon, '+49 170 1'); assert.equal(t.Status, 'Neu'); assert.equal(t['E-Mail'], 'cem@example.de');
});
test('Je Funnel ein Blatt mit einer Spalte je Frage; neue Frage kommt dazu, umbenannte zieht nach, gelöschtes Blatt bleibt weg', async () => {
  const { g, leads, sync, state } = await start({ clientId: 'c1', perFunnel: true }), id = state().tabs['f:f1'].id;
  assert.equal(g.table(id).find((r) => r.Name === 'Berta').Holzart, 'Eiche');
  leads.push(L('f1', 'Hans', { data: { fields: [{ key: 'holz', label: 'Welches Holz?', value: 'Esche', type: 'choice' }, { key: 'masse', label: 'Status', value: '2 m', type: 'input' }] } }));
  await sync(); const t = g.table(id), h = t.find((r) => r.Name === 'Hans');
  assert.equal(h['Welches Holz?'], 'Esche'); assert.equal(h['Status (2)'], '2 m'); assert.equal(h.Status, 'Neu'); assert.equal(t.find((r) => r.Name === 'Berta')['Welches Holz?'], 'Eiche'); assert.ok(!('Holzart' in h));
  g.sheets.delete(id); await sync(); assert.ok(!g.sheets.has(id)); assert.equal(g.table().length, 5);
});
test('Viele Eingänge passen in die Tabelle', async () => {
  const { g, leads, sync } = await start(); for (let i = 0; i < 900; i++) leads.push(L('f1', 'P' + i, { nr: 'H' + (5000 + i) + 'A' })); await sync(); assert.equal(g.table().length, 904); await sync(); assert.equal(g.table().length, 904);
});
test('Störungen bei Google löschen nie etwas und werden richtig benannt', async () => {
  const { g, sync } = await start(), before = g.table().length, go = (f) => { g.fail = f; return sync(); };
  await assert.rejects(go(() => [429, {}]), { code: 'spaeter' }); await assert.rejects(go(() => [404, {}]), { code: 'weg' }); await assert.rejects(go(() => [401, {}]), { code: 'getrennt' });
  await assert.rejects(go(() => [403, { error: { message: 'Google Sheets API has not been used in project 1' } }]), /noch nicht eingeschaltet/);
  await assert.rejects(go((p) => p.includes('batchGet') && [200, { valueRanges: [] }]), { code: 'spaeter' });
  g.fail = null; assert.equal(g.table().length, before);
});
test('Zeit in deutscher Ortszeit, Herkunft wie im Dashboard', () => {
  assert.equal(serial('2026-12-31T23:30:00Z'), Date.UTC(2027, 0, 1, 0, 30) / 864e5 + 25569);
  assert.equal(sheetSource({ utm: { utm_source: 'ig', utm_medium: 'paid' } }), 'Meta-Anzeige'); assert.equal(sheetSource({ utm: { gclid: 'x' } }), 'Google-Anzeige'); assert.equal(sheetSource({}), 'Direkt'); assert.equal(sheetSource({ src: 'www.beispiel.de' }), 'beispiel.de');
});
test('Eingänge aus Funnels im Papierkorb fehlen wie im Dashboard, bestehende Zeilen werden nicht gelöscht', async () => {
  const { g, sync } = await start(), before = g.table().length; funnels[0].deleted_at = '2026-12-30'; await sync();
  const neu = await start(); delete funnels[0].deleted_at; assert.ok(!neu.g.table().some((r) => r.Name === 'Berta')); assert.equal(g.table().length, before);
});
test('Die Function fragt nur Spalten ab, die es in der Datenbank gibt', () => {
  const src = fs.readFileSync(new URL('../supabase/functions/sheets/index.ts', import.meta.url), 'utf8');
  const have = { funnels: 'id,name,slug,status,client_id,shared,theme,settings,pages,created_at,updated_at,published,versions,overview_color,deleted_at,deleted_status', clients: 'id,name,logo,contact,created_at,data', profiles: 'id,role,client_id,name,email',
    leads: 'id,funnel_id,funnel_name,name,email,phone,total,status,notes,data,created_at,confirmed_at,stage_at,follow_on,lost_reason,assignee,history,offer,nr' };
  let n = 0; for (const [, t, cols] of src.matchAll(/from\('(funnels|clients|profiles|leads)'\)\.select\('([^']+)'\)/g)) for (const c of cols.split(',')) { n++; assert.ok(have[t].split(',').includes(c.replace(/^.*:/, '').replace(/->.*$/, '')), t + '.' + c); }
  assert.ok(n > 20);
});
test('Kein Löschen oder Ändern ohne Bedingung, das lehnt Supabase über die API ab', () => {
  const sql = fs.readFileSync(new URL('../supabase/google-sheets.sql', import.meta.url), 'utf8').replace(/--.*$/gm, '');
  for (const m of sql.matchAll(/\b(delete from|update) (sheet_\w+)[^;]*/g)) assert.match(m[0].split(/returning/)[0], /\bwhere\b/, m[0].slice(0, 90));
});
