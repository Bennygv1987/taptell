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
