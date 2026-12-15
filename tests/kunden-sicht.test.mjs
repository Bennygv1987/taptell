/* Kunden dürfen Automationen (Empfänger, Webhooks, Zugriffsschlüssel) nie lesen */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const root = new URL('..', import.meta.url), read = f => fs.readFileSync(new URL(f, root), 'utf8');
test('Kunden-Sicht: ohne Automationen im Entwurf und im Live-Stand, kein direkter Zugriff auf die Tabelle', () => {
  const s = read('supabase/kunden-sicht.sql');
  assert.ok(s.includes("f.settings - 'automation'") && s.includes("f.published #- '{settings,automation}'") && s.includes('drop policy if exists "client reads shared"'));
  assert.ok(s.includes('from public, anon, authenticated') && s.includes('f.client_id = public.my_client()'));
  assert.ok(!/create policy "client reads shared"/.test(read('supabase/schema.sql')));
});
test('Dashboard: gelesen wird immer über funnelSource', () => {
  for(const f of fs.readdirSync(new URL('src/app/', root))) assert.ok(!/from\('funnels'\)\.select/.test(read('src/app/' + f)), f);
});
