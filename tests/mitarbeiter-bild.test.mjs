import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {automationMessage, varsFor, withLeadLink} from '../supabase/functions/_shared/automation-mail.mjs';
import handler from '../api/team.js';
const pic = 'data:image/jpeg;base64,/9j/4AAQ', key = createHash('sha256').update(pic).digest('hex');
const call = async (k, answer) => { const old = globalThis.fetch, seen = []; globalThis.fetch = async (u, o) => { seen.push(o.body); if (answer instanceof Error) throw answer; return Response.json(answer); }; try { return [await handler(new Request('https://taptell.de/api/team?k=' + k)), seen]; } finally { globalThis.fetch = old; } };
test('Foto steht mit Adresse in der Mail, ohne Foto oder bei blockierten Bildern die Initialen', () => {
  const F = {id:'f', name:'Tisch', pages:[], theme:{}, settings:{}, client_team:[{id:'a', n:'Anna Berg', img:`https://taptell.de/mb/${key}.jpg`}, {id:'b', n:'Ben Lang'}]}, L = {name:'S', status:'neu', data:{}};
  for (const format of ['card', 'brief']) { const c = {format, leadLink:true}, h = automationMessage({config:c, vars:withLeadLink(varsFor(L, F, 'https://taptell.de/app'), c, 'https://taptell.de', 'demo'), kind:'notify', fields:[], funnel:F, origin:'https://taptell.de', subject:'x', lead:L, art:'anfrage'}).html;
    assert.match(h, new RegExp(`<img src="https://taptell.de/mb/${key}.jpg"[^>]*alt="AB"`)); assert.match(h, />BL<\/span>/); assert.equal(h.match(/\/mb\//g).length, 1); }
});
test('api/team gibt nur gültige Bilder heraus', async () => {
  const [ok, seen] = await call(key, pic); assert.equal(ok.status, 200); assert.equal(ok.headers.get('content-type'), 'image/jpeg'); assert.equal((await ok.arrayBuffer()).byteLength, 6); assert.deepEqual(JSON.parse(seen[0]), {p_key:key});
  const [bad, none] = await call('abc', pic); assert.equal(bad.status, 302); assert.equal(none.length, 0);
  for (const a of [null, 'data:text/html;base64,AAAA', 'data:image/svg+xml;base64,AAAA']) assert.equal((await call(key, a))[0].headers.get('location'), 'https://taptell.de/av/3-silhouette.png');
  const [down] = await call(key, new Error('weg')); assert.equal(down.status, 302); assert.match(down.headers.get('cache-control'), /max-age=60/);
});
test('lead-notify legt nie das Bild selbst in die Mail', () => {
  const s = readFileSync(new URL('../supabase/functions/lead-notify/index.ts', import.meta.url), 'utf8'); assert.match(s, /delete x\.pic; if \(p\) x\.img = await memberPic\(p\)/);
  assert.ok(JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url))).rewrites.some((r) => r.source === '/mb/:k([0-9a-f]{64}).jpg'));
});
