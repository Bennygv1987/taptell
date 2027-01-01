import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { MSG_KINDS, clientMail, msgClean, msgCount, msgNeedsOpen } from '../supabase/functions/_shared/client-mail.mjs';
import { BUNDLE, bundlePush } from '../supabase/functions/_shared/status-push.mjs';
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const K = 'a'.repeat(64), wait = ms => new Promise(r => setTimeout(r, ms));
test('Mail: eigener Link je Empfänger, Vorschau führt in die Testansicht, Hinweis auf Stand und Weitergabe', () => {
  const mail = vars => clientMail({ kind: 'swipe', content: MSG_KINDS.swipe, vars: { offen: '3 neue Anfragen', ...vars }, origin: 'https://taptell.de', unsub: 'https://taptell.de/abmelden#x' });
  const m = mail({ swipe: K }); assert.ok(m.html.includes(`href="https://taptell.de/swipe#${K}"`)); assert.ok(/aktuellen Stand/.test(m.html) && /30 Tage/.test(m.html)); assert.equal(m.subject, '3 neue Anfragen: schnell durchwischen');
  assert.ok(mail({}).html.includes('/swipe#demo"')); assert.ok(!clientMail({ kind: 'offen', content: MSG_KINDS.offen, origin: 'https://taptell.de' }).html.includes('30 Tage'));
});
test('Bewerbungen nur mit Schalter, ohne offene Eingänge keine Nachricht', () => {
  assert.equal(msgClean(MSG_KINDS.swipe).bw, false); assert.equal(msgClean({ ...MSG_KINDS.swipe, bw: true }).bw, true); assert.equal('bw' in msgClean({ ...MSG_KINDS.info, bw: true }), false);
  assert.deepEqual(msgCount({ a: 2, b: 1 }, { go: 'swipe' }), { a: 2, b: 0 }); assert.deepEqual(msgCount({ a: 2, b: 1 }, { go: 'swipe', bw: true }), { a: 2, b: 1 }); assert.deepEqual(msgCount({ a: 2, b: 1 }, { go: 'contacts' }), { a: 2, b: 1 });
  assert.equal(msgNeedsOpen('info', { go: 'swipe' }), true);
});
test('Viele Änderungen werden eine Mitteilung', () => {
  const x = (i, o) => [{ lead: 'l' + i, client: 'Muster', client_id: 'c', kind: 'anfrage', at: `2027-01-04T08:0${i}:00Z`, ...o }, i < 3 ? 'kontaktiert' : 'verloren'], p = bundlePush([0, 1, 2, 3].map(i => x(i)));
  assert.equal(BUNDLE, 4); assert.equal(p.title, 'Muster: 4 Anfragen bearbeitet'); assert.equal(p.body, '3 Kontaktiert · 1 Verloren');
  assert.match(bundlePush([x(0), x(1, { kind: 'bewerbung' })]).title, /2 Eingänge/); assert.match(bundlePush([x(0, { names: { kontaktiert: 'Angerufen' } })]).body, /1 Angerufen/);
});
test('Datenbank: keine Notizen, kein Feedback, nur offene, Tabelle und Helfer bleiben zu', () => {
  const s = read('supabase/swipe.sql'), get = s.slice(s.indexOf('function public.swipe_get'), s.indexOf('function public.swipe_set'));
  assert.ok(!/notes|utm|page_url|userAgent/.test(get)); assert.match(get, /= 'neu'/); assert.match(s, /not lead_link_feedback\(f\)/); assert.match(s, /revoke all on public\.swipe_links from anon, authenticated/);
  for (const d of s.match(/^\s*(delete from|update) [^;]+;/gm)) assert.match(d, /where/i, d);
  for (const f of ['swipe_new', 'swipe_stop']) assert.match(s.slice(s.indexOf(`function public.${f}(`)), /^[\s\S]{0,260}not is_admin\(\)/);
});
test('Dashboard: alles, was es aus der Mail-Datei braucht, liefert der Build auch mit', () => {
  const list = read('src/build.py').match(/var TTMsg[\s\S]*?return \{([^}]*)\}/)[1].split(/,\s*/), src = readdirSync(new URL('../src/app/', import.meta.url)).filter(f => f.endsWith('.js')).map(f => read('src/app/' + f)).join('\n');
  for (const [, n] of src.matchAll(/TTMsg\.(\w+)/g)) assert.ok(list.includes(n), n);
});
test('Seite: eigene Adresse, nicht in Suchmaschinen, reserviert', () => {
  const v = JSON.parse(read('vercel.json')), h = v.headers.filter(x => /^\/swipe(\.html)?$/.test(x.source));
  assert.equal(h.length, 2); for (const x of h) assert.ok(JSON.stringify(x).includes('noindex') && JSON.stringify(x).includes('no-referrer')); assert.ok(v.rewrites.some(r => r.source === '/swipe'));
  assert.match(read('src/app/26-funnel-anlegen.js'), /'swipe'/); assert.ok(!/\/\*%%/.test(read('swipe.html')));
});
/* Ablauf der echten Seite, ohne Browser: nur so viel Dokument, wie sie braucht */
function page(answer) {
  const src = read('swipe.html').match(/<script>\(function\(\)\{([\s\S]*)\}\)\(\);<\/script>/)[1], calls = [], on = {}, node = () => new Proxy({ style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {} }, innerHTML: '', offsetWidth: 300, children: [] }, { get: (t, k) => k in t ? t[k] : k === 'querySelectorAll' ? () => [] : k === 'querySelector' ? q => t.innerHTML && q === '.deck' ? (/class="deck"/.test(t.innerHTML) ? t.deck ??= node() : null) : q === '[data-do=start]' ? (/data-do="start"/.test(t.innerHTML) ? {} : null) : node() : typeof k === 'string' ? () => node() : undefined });
  const app = node(), doc = { getElementById: () => app, createElement: node, body: node(), querySelector: () => null, addEventListener: (n, f) => { on[n] = f; }, hidden: false };
  const env = { window: { FS_CONFIG: { supabaseUrl: 'https://x', supabaseAnonKey: 'k' }, addEventListener() {} }, document: doc, location: { hash: '#' + K }, matchMedia: () => ({ matches: true }), localStorage: { getItem: () => '1', setItem() {} }, navigator: {}, innerWidth: 375, innerHeight: 700, addEventListener() {}, requestAnimationFrame: () => 0, cancelAnimationFrame() {}, setInterval() {},
    fetch: async (u, o) => { const fn = u.split('/').pop(), b = JSON.parse(o.body); calls.push([fn, b]); return { ok: true, json: async () => answer(fn, b, calls) }; } };
  const api = new Function(...Object.keys(env), src + ';return {press, back, fresh, get L(){return L}, get at(){return at}, get html(){return app.innerHTML}};')(...Object.values(env));
  return { api, calls, key: k => on.keydown({ key: k, preventDefault() {} }) };
}
const lead = (id, o) => ({ id, name: 'N' + id, email: id + '@b.de', created_at: new Date().toISOString(), kind: 'anfrage', fields: [], items: [], unread: true, ...o });
test('Ablauf: speichern, zurückholen, Neues kommt dazu, am Ende „Alles erledigt“, erneuter Aufruf ebenso', async () => {
  let open = [lead('a'), lead('b')]; const p = page((fn, b) => { if (fn === 'swipe_get') return { client: 'M', leads: open }; open = open.filter(l => l.id !== b.p_lead); return { status: b.p_status }; });
  await wait(20); assert.equal(p.api.L.length, 2); assert.equal(p.calls.length, 1, 'Öffnen ändert nichts');
  p.api.press('kontaktiert'); await wait(20); assert.deepEqual(p.calls[1], ['swipe_set', { p_token: K, p_lead: 'a', p_status: 'kontaktiert', p_from: 'neu' }]);
  p.api.back(); await wait(20); assert.deepEqual(p.calls[2][1], { p_token: K, p_lead: 'a', p_status: 'neu', p_from: 'kontaktiert', p_unread: true }); assert.equal(p.api.at, 0);
  open = [lead('c'), lead('a'), lead('b')]; p.api.fresh(1); await wait(20); assert.deepEqual(p.api.L.map(l => l.id), ['a', 'b', 'c']);
  open = [lead('a'), lead('c')]; p.api.fresh(1); await wait(20); assert.deepEqual(p.api.L.map(l => l.id), ['a', 'c'], 'von anderen erledigt verschwindet');
  p.api.press('gewonnen'); p.key('ArrowLeft'); await wait(200); assert.match(p.api.html, /Top! Alles erledigt\./); assert.deepEqual(p.calls.filter(c => c[0] === 'swipe_set').slice(-2).map(c => c[1].p_status), ['gewonnen', 'verloren']);
  const q = page(() => ({ client: 'M', leads: [] })); await wait(20); assert.match(q.api.html, /Top! Alles erledigt\./);
});
test('Ablauf: „Später“ bleibt offen, schon vergeben zählt nicht mit, gesperrter Link', async () => {
  const p = page((fn, b) => fn === 'swipe_get' ? { leads: [lead('a'), lead('b')] } : { taken: true, status: 'gewonnen' }); await wait(20);
  p.api.press('later'); p.api.press('verloren'); await wait(200); assert.match(p.api.html, /Alles für später aufgehoben|Fast geschafft/); assert.equal(p.calls.filter(c => c[0] === 'swipe_set').length, 1);
  const q = page(() => ({ gone: true })); await wait(20); assert.match(q.api.html, /gilt nicht mehr/);
});
