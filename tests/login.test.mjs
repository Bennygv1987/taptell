import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const r = f => fs.readFileSync(new URL('../src/' + f, import.meta.url), 'utf8');
const js = r('app/47-login.js'), css = r('login.css');

test('Login: Felder tragen, was Passwort-Manager brauchen', () => {
  assert.match(js, /lgField\('lmail', 'E-Mail', 'email', 'username'/);
  assert.match(js, /lgField\('lpw', 'Passwort', 'password', 'current-password'/);
  assert.match(js, /'new-password'/);
  assert.match(js, /data-a="forgot"/);
});
test('Login: Klassen stehen nur in login.css, nichts aus app.css greift hinein', () => {
  const used = [...new Set([...js.matchAll(/\bsdl(?:-[a-z]+)?\b/g)].map(m => m[0]))];
  assert.ok(used.length > 5);
  for(const f of ['app.css', 'app-neu.css', 'player.css']) for(const c of used) assert.ok(!new RegExp('\\.' + c + '(?![a-z-])').test(r(f)), c + ' ist in ' + f + ' vergeben');
});
test('Login: weniger Bewegung, Handy und Schleifen-Ende', () => {
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /font-size:16px;font-weight:500;outline:0/);
  assert.match(js, /if\(!el\.isConnected\)/);
  assert.doesNotMatch(css, /transition:all|ease-in[^-]|scale\(0\)/);
});
test('Login: Der Stoff folgt dem Zeiger, bleibt begrenzt und kommt zur Ruhe', () => {
  const src = js.slice(js.indexOf('function lgCloth(){'), js.indexOf('function lgSilk(el){'));
  const cl = new Function(src + ';return lgCloth();')(); cl.fit(1.6);
  cl.hand.down = true; cl.move(0, 0); let top = 0, b;
  const max = () => { let m = 0; for(let i = 0; i < b.length; i += 4) m = Math.max(m, Math.abs(b[i]), Math.abs(b[i + 1])); return m; };
  for(let i = 1; i <= 60; i++){ cl.move(i * .02, 0); b = cl.step(1 / 60); top = Math.max(top, max()); }
  assert.ok(top > .2 && top < .75, 'Zug ' + top);
  cl.hand.down = false; for(let i = 0; i < 600 && b; i++) b = cl.step(1 / 60);
  assert.equal(b, null, 'nach dem Loslassen wieder glatt');
});
test('Login-Ansichten: Meldungen sauber, gekennzeichnet und vom Server wählbar', () => {
  const rd = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'), LGN = new Function(rd('src/app/47b-login-meldungen.js') + ';return LGN;')(), view = rd('src/app/47c-login-ansichten.js');
  const all = [...LGN.a, ...LGN.b, ...LGN.f];
  assert.ok(all.length >= 200, all.length + ' Meldungen'); assert.equal(new Set(all).size, all.length);
  LGN.b.forEach(x => assert.equal(x.split('/').length, 2, x)); [...LGN.a, ...LGN.f].forEach(x => assert.ok(!/€|%|Lead/.test(x), x));
  LGN.nah.split('|').concat(LGN.weit.split('|')).forEach(o => { const [n, la, lo] = o.split(','); assert.ok(n && la > 4720 && la < 5510 && lo > 580 && lo < 1510, o); });
  LGN.nah.split('|').forEach(o => { const [n, la, lo] = o.split(','), km = Math.hypot((la - 5109) * 1.112, (lo - 659) * .7); assert.ok(km < 75, n + ' ' + km); });
  assert.match(view, /Beispiele für das/); assert.match(view, /GeoBasis-DE \/ BKG/);
  assert.match(rd('supabase/startseite.sql'), /'login', case when/);
});
