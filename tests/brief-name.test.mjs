// „Name im Brief zeigen“: Bild mit Namen (api/_brief.js, api/brief.js), Inhalt der Karte und Adressen in der Mail
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { parseGif, unpack, pack, readFont, briefGif, wrap } from '../api/_brief.js';
import { automationMessage, briefCard, briefNamed, varsFor, NF_ARTS, CF_ARTS, CF_TONES } from '../supabase/functions/_shared/automation-mail.mjs';
const A = new URL('../assets/mail/', import.meta.url), file = (n) => new Uint8Array(readFileSync(new URL(n, A))), font = await readFont(file('nb-schrift.bin'));
// GIF abspielen: letztes Bild als Farbnummern
const play = (u) => { const g = parseGif(u), c = new Uint8Array(g.w * g.h); for (const b of g.blocks) { if (b.w === undefined) continue; const p = unpack(u, b); for (let i = 0; i < p.length; i++) if (p[i]) c[(b.y + (i / b.w | 0)) * g.w + b.x + i % b.w] = p[i]; } return c; };

test('Packen und Entpacken ergeben dasselbe, auch bei langen Bildern', () => {
  for (const [n, min] of [[1, 7], [300, 7], [200000, 8]]) { const px = Uint8Array.from({ length: n }, (_, i) => (i * 7919 ^ i >> 3) % (1 << min) * (i % 5 ? 1 : 0)), d = pack(px, min); assert.deepEqual(unpack(d, { w: n, h: 1, min, data: 0 }), px); }
});
test('Jede Vorlage liegt bereit, der Name ändert nur die Karte', () => {
  for (const [k] of NF_ARTS) for (const [t] of CF_TONES) for (const s of ['', '-s']) assert.ok(existsSync(new URL(`nb-${k}-${t}${s}.gif`, A)), k + t + s);
  for (const n of ['nb-brief-lila.gif', 'nb-brief3-warm-s.gif']) {
    const tpl = file(n), out = briefGif(tpl, font, { n: 'Sabine Kramer', l: 'Esstisch', a: 5, st: '' }), m = parseGif(tpl).meta, a = play(tpl), b = play(out), top = m.y[m.y.length - 1]; let hit = 0;
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) { const x = i % 840, y = i / 840 | 0; assert.ok(a[i] === m.key && x >= m.x && x < m.x + m.w && y >= top && y < top + m.h); hit++; }
    assert.ok(hit > 3000, 'Name und Avatar sichtbar'); assert.equal(parseGif(out).blocks.length, parseGif(tpl).blocks.length);
  }
});
test('Namen aus ganz Europa, sonst lieber der Brief ohne Namen', () => {
  const t = file('nb-brief2-grau-s.gif'); for (const n of ['Ayşe Yılmaz', 'Łukasz Żółć', 'Jörg Weiß', 'Zoë O’Neill', 'Олена Ковальчук', 'Nguyễn Văn']) assert.ok(briefGif(t, font, { n, a: 1, st: 'initials', i: 'AB' }), n);
  for (const n of ['', '王小明', 'Tom 😀']) assert.equal(briefGif(t, font, { n, a: 1 }), null, n);
  assert.ok(briefGif(t, font, { n: 'Tom', l: 'Tisch 😀 ' + 'lang '.repeat(40), a: 1, st: 'glass' })); const w = wrap(font.s[0], 'Donaudampfschifffahrtsgesellschaft', 200, 2); assert.equal(w.length, 1); assert.match(w[0], /…$/);
});
test('Karte: nie bei vertraulichen Bewerbungen oder ohne Namen, Zeile wie in der Liste', () => {
  const l = { name: ' Eva  Blum ', data: { fields: [{ key: 'produkt', label: 'Produkt', type: 'choice', value: 'Esstisch' }, { key: 'plz', label: 'PLZ', type: 'input', value: '50667' }] } }, f = { name: 'Tische' };
  assert.deepEqual({ ...briefCard(l, f, 'anfrage'), a: 0 }, { n: 'Eva Blum', l: 'Esstisch', a: 0, st: '', i: 'EB' }); assert.equal(briefCard({ name: 'Eva' }, f, 'anfrage').l, 'Tische');
  assert.equal(briefCard(l, { ...f, client_private: true }, 'bewerbung'), null); assert.ok(briefCard(l, { ...f, client_private: true }, 'anfrage')); assert.equal(briefCard({ email: 'a@b.de' }, f, 'anfrage'), null);
  assert.ok(!briefNamed({ format: 'brief' }, 'brief')); assert.ok(!briefNamed({ format: 'card', picName: true }, 'brief')); assert.ok(!briefNamed({ format: 'brief', picName: true }, 'rakete')); assert.ok(briefNamed({ format: 'brief', picName: true }, 'brief3'));
});
test('Mail nutzt das Bild mit Namen nur, wenn der Schalter an ist', () => {
  const lead = { name: 'Eva Blum', data: { fields: [] } }, f = { name: 'Tische', theme: {} }, np = { gif: 'https://taptell.de/nb/abc-brief-lila.gif', still: 'https://taptell.de/nb/abc-brief-lila-s.gif' };
  const go = (c, namePic) => automationMessage({ config: { format: 'brief', ...c }, vars: varsFor(lead, f, 'https://taptell.de/app'), kind: 'notify', fields: [], funnel: f, origin: 'https://taptell.de/app', subject: 'Neu', lead, namePic }).html;
  const h = go({ picName: true }, np); assert.ok(h.includes(np.gif) && h.includes(np.still) && !h.includes('cf-brief')); assert.ok(go({ picName: true }, null).includes('cf-brief')); assert.ok(!go({}, np).includes('/nb/')); assert.ok(!go({ picName: true, pic: CF_ARTS[0][0] }, np).includes('/nb/'));
});
test('Abruf: gültiger Schlüssel zeigt den Namen, alles andere den Brief ohne Namen', async () => {
  const { default: get } = await import('../api/brief.js'), T = 'a'.repeat(64), old = globalThis.fetch; let card = { n: 'Eva Blum', l: 'Tisch', a: 1, st: '' };
  globalThis.fetch = async (u) => String(u).includes('/rpc/') ? Response.json(card) : new Response(readFileSync(new URL(String(u).split('/').pop(), A)));
  try {
    const go = (f) => get(new Request('https://taptell.de/api/brief?f=' + f)); let r = await go(T + '-brief-lila'); assert.equal(r.status, 200); assert.equal(r.headers.get('content-type'), 'image/gif'); assert.equal(Buffer.from(await r.arrayBuffer()).subarray(0, 6).toString(), 'GIF89a');
    card = null; r = await go(T + '-brief3-warm-s'); assert.equal(r.status, 302); assert.match(r.headers.get('location'), /\/assets\/mail\/cf-brief3-warm\.png$/); assert.equal((await go('x-brief-lila')).status, 404); assert.equal((await go(T + '-rakete-lila')).status, 404);
  } finally { globalThis.fetch = old; }
});
