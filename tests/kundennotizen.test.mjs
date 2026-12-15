// Kundennotizen: getrennt gespeichert, im Dashboard wieder zusammengeführt
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { appSrc } from './_app-src.mjs';
const src = /function notesJoin[^\n]+/.exec(appSrc)[0], notesJoin = new Function(src + ';return notesJoin;')();

test('Notizen kommen zum richtigen Kunden, andere Daten bleiben', () => {
  const r = notesJoin([{id:'a', data:{industry:'X'}}, {id:'b', data:null}, {id:'c', data:{industry:'Y'}}], [{client_id:'a', notes:'geheim'}, {client_id:'b', notes:'auch'}]);
  assert.deepEqual(r.map(x => x.data), [{industry:'X', notes:'geheim'}, {notes:'auch'}, {industry:'Y'}]);
});
test('Nur Admins laden die Notizen, und nur sie dürfen die Tabelle lesen', () => {
  assert.match(appSrc, /if\(realAdmin\(\)\)\{[^}]*client_private/s);
  const sql = fs.readFileSync(new URL('../supabase/kundennotizen.sql', import.meta.url), 'utf8');
  assert.equal((sql.match(/create policy/g) || []).length, 1); assert.match(sql, /using \(public\.is_admin\(\)\)/); assert.match(sql, /before insert or update on public\.clients/);
});
