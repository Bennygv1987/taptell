import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as TTMsg from '../supabase/functions/_shared/client-mail.mjs';
const { MSG_KINDS, clientMail, msgClean, msgError, msgFill, msgNeedsOpen, msgOpen } = TTMsg;
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const full = k => msgClean({ ...MSG_KINDS[k], text: MSG_KINDS[k].text || 'Text' });
test('Vorgaben sind vollständig, leere Texte sperren das Senden, jede Grafik gibt es auch für die Mail', () => {
  for (const k in MSG_KINDS) {
    assert.equal(msgError(k, full(k), true, true), null, k);
    if (!MSG_KINDS[k].text) assert.equal(msgError(k, msgClean(MSG_KINDS[k]), true, true), 'Text fehlt');
    for (const e of ['png', 'gif']) { const n = readFileSync(new URL(`../assets/mail/msg-${k}.${e}`, import.meta.url)).length; assert.ok(n > 1000 && n < 9e5, k + '.' + e); }
  }
});
test('Prüfung: Anlass, Weg, Link und Platzhalter', () => {
  const c = full('info');
  assert.ok(msgError('x', c, true, true)); assert.ok(msgError('info', c, false, false));
  assert.ok(msgError('info', msgClean({ ...c, go: 'url', btn: 'Los', url: 'javascript:alert(1)' }), true, false));
  assert.ok(msgError('info', msgClean({ ...c, go: 'url', btn: 'Los', url: 'http://a.de' }), true, false));
  assert.equal(msgError('info', msgClean({ ...c, go: 'url', btn: 'Los', url: 'https://taptell.de/x' }), true, false), null);
  assert.match(msgError('info', msgClean({ ...c, text: 'Hallo {{vorname}}' }), true, false), /vorname/);
  assert.equal(msgClean({ points: ['a', ' ', 'b', 'c', 'd'], boese: 1 }).points.length, 3); assert.equal('boese' in msgClean({ boese: 1 }), false);
});
test('Offene Eingänge in richtigem Deutsch', () => {
  assert.equal(msgOpen({ a: 1, b: 0 }), '1 neue Anfrage'); assert.equal(msgOpen({ a: 3, b: 1 }), '3 neue Anfragen und 1 neue Bewerbung'); assert.equal(msgOpen({ a: 0, b: 0 }), '');
  assert.equal(msgNeedsOpen('offen', {}), true); assert.equal(msgNeedsOpen('info', { more: 'x {{offen}}' }), true); assert.equal(msgNeedsOpen('info', full('info')), false);
  assert.equal(msgFill('{{kunde}}: {{offen}}', { kunde: 'A', offen: '1 neue Anfrage' }), 'A: 1 neue Anfrage');
});
test('Mail: maskiert Eingaben, Link, Abmelden und keine Zählpixel', () => {
  const m = clientMail({ kind: 'offen', content: { ...full('offen'), more: '**Fett** <b>x</b>\n\nhttps://taptell.de/a?b=1&c=2.' }, vars: { kunde: '<i>A&B</i>', anrede: 'Kim', offen: '2 neue Anfragen' }, origin: 'https://taptell.de', unsub: 'https://taptell.de/abmelden#abc' });
  assert.equal(m.subject, 'Noch offen: 2 neue Anfragen');
  assert.ok(m.html.includes('Hallo Kim,') && m.html.includes('&lt;i&gt;A&amp;B') && !m.html.includes('<b>x</b>') && m.html.includes('>Fett</b>'));
  assert.ok(m.html.includes('href="https://taptell.de/a?b=1&amp;c=2"') && m.html.includes('/app#contacts') && m.html.includes('/abmelden#abc') && !/\{\{/.test(m.html));
  assert.equal((m.html.match(/<img /g) || []).length, 4); assert.ok(m.html.includes('msg-offen.gif') && /\[if mso\]><img src="[^"]*msg-offen\.png/.test(m.html) && m.html.length < 90000);
  assert.ok(!clientMail({ kind: 'termin', content: full('termin'), origin: 'https://taptell.de' }).html.includes('Keine solchen Mails mehr'));
});
test('Anrede: eigener Text vor Team vor Person, Sammeladressen nie mit Vornamen', () => {
  const s = (d, o) => TTMsg.msgSalute({ name: 'Holz Gehlen GmbH (Test)', data: d }, o);
  assert.equal(s({ person: 'Kai Muster' }, { mail: 'kai@a.de' }), 'Kai'); assert.equal(s({ person: 'Kai Muster' }, { mail: 'info@a.de' }), 'Team Holz Gehlen');
  assert.equal(s({ hi: { k: 'p' }, person: 'Kai Muster' }, { mail: 'info@a.de' }), 'Kai'); assert.equal(s({ hi: { k: 't' }, person: 'Kai Muster' }), 'Team Holz Gehlen');
  assert.equal(s({ hi: { k: 't', n: ' Team  Gehlen ' }, person: 'Kai' }, { own: 'Kai' }), 'Team Gehlen');
  assert.equal(s({}, { own: 'Holz Gehlen' }), 'Team Holz Gehlen'); assert.equal(s({}, { own: 'Team Nord' }), 'Team Nord'); assert.equal(s({}, { own: 'Eva Muster' }), 'Eva');
});
test('Begrüßung in der Mail ist frei und darf fehlen', () => {
  const m = (hi, anrede) => clientMail({ kind: 'info', content: { ...full('info'), hi }, vars: { anrede }, origin: 'https://taptell.de' }).html;
  assert.ok(m(undefined, 'Team Gehlen').includes('>Hallo Team Gehlen,<')); assert.ok(m('Guten Tag zusammen,').includes('>Guten Tag zusammen,<')); assert.ok(m(undefined, '').includes('>Hallo,<')); assert.ok(!m('', 'Kim').includes('Hallo'));
});
function make(o = {}) {
  const shown = [], rpc = [], going = [], src = read('src/app/50-nachrichten.js');
  const env = { TTMsg, S: { user: { id: 'u', clientId: 'c', email: 'a@b.de' }, view: o.view || 'home', as: o.as, needPw: o.needPw }, REMOTE: true, db: { clients: [{ id: 'c', name: 'A' }], users: [], funnels: [{ id: 'f', clientId: 'c' }, { id: 'b', clientId: 'c', bw: 1 }, { id: 'x', clientId: 'c', fb: 1 }], leads: o.leads || [] },
    sb: { rpc: async (n, a) => { rpc.push([n, a]); return { data: n === 'msg_mine' ? o.mine : null }; } }, realAdmin: () => !!o.admin, isFbF: f => !!f.fb, isBwF: f => !!f.bw, isCtF: f => !f.bw && !f.fb, isFb: l => l.funnelId === 'x', isBw: l => l.funnelId === 'b', visibleLeads: () => o.leads || [], visibleFunnels: () => env.db.funnels, go: v => going.push(v), openPush: () => going.push('push'),
    clientById: () => env.db.clients[0], myClientId: () => 'c', hiNeed: () => !!o.hi, $: s => (o.open === s ? {} : null), $$: () => [], I: () => '', esc: String, popArt: () => '', modal: m => { const b = {}; m.onOpen({ classList: { add() {} }, querySelector: () => b }, () => m.onClose()); m.ok = b; shown.push(m); return m; }, setInterval() {}, document: { addEventListener() {}, hidden: false }, window: {}, self: {} };
  return { ...new Function(...Object.keys(env), src + ';return {msgCheck,msgOpenOf,msgArt,MSGC};')(...Object.values(env)), shown, rpc, going };
}
const M = (kind, x) => ({ id: kind, kind, content: { ...full(kind), ...x } });
test('Popup nur beim Kunden selbst und nie über ein offenes Fenster', async () => {
  const mine = [M('info')];
  for (const o of [{ admin: 1 }, { as: 'c' }, { needPw: 1 }, { hi: 1 }, { open: '.mbg' }, { open: '.drw' }, { view: 'editor' }]) { const a = make({ mine, ...o }); await a.msgCheck(); assert.equal(a.shown.length, 0, JSON.stringify(o)); }
  const a = make({ mine }); await a.msgCheck(); assert.equal(a.shown.length, 1);
  a.shown[0].onClose(); assert.deepEqual(a.rpc.at(-1), ['msg_seen', { p_id: 'info', p_click: false }]);
  a.MSGC.at = 0; await a.msgCheck(); assert.equal(a.shown.length, 1);
});
test('Erinnerung nur, solange etwas offen ist, der Knopf führt zum richtigen Bereich', async () => {
  const mine = [M('offen')], a = make({ mine, leads: [{ funnelId: 'f', status: 'gewonnen' }, { funnelId: 'x', status: 'neu' }, { funnelId: 'f', status: 'neu', test: true }] });
  await a.msgCheck(); assert.equal(a.shown.length, 0);
  const b = make({ mine, leads: [{ funnelId: 'b', status: 'neu' }] }); await b.msgCheck(); assert.match(b.shown[0].body, /1 neue Bewerbung/);
  b.shown[0].ok.onclick(); assert.deepEqual(b.going, ['bewerber']); assert.equal(b.rpc.at(-1)[1].p_click, true);
  const c = make({ mine, leads: [{ funnelId: 'f', status: 'neu' }] }); await c.msgCheck(); c.shown[0].ok.onclick(); assert.deepEqual(c.going, ['contacts']);
});
test('Server und Abmeldeseite', () => {
  const s = read('supabase/functions/lead-notify/index.ts'), i = s.indexOf("me?.role !== 'admin'");
  assert.ok(i > 0 && s.indexOf("body.action === 'msg-send'") > i && s.indexOf("body.action === 'msg-test'") > i);
  assert.ok(s.includes("status: 'versucht'") && s.includes(".in('status', ['offen', 'failed'])"));
  assert.match(read('landing/abmelden.html'), /b\.onclick[\s\S]*msg_unsub/); assert.match(read('vercel.json'), /\/landing\/abmelden\.html/);
});
