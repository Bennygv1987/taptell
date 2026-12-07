// {{antworten}}: alle bisherigen Eingaben als Liste, z. B. für die erste WhatsApp-Nachricht
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../src/player.js', import.meta.url), 'utf8');
const ctx = { document: { createElement: () => ({ style: {} }), head: { appendChild() {} }, querySelector: () => null }, navigator: { userAgent: '' }, location: { hostname: 'localhost', search: '' }, matchMedia: () => ({ matches: false }) };
ctx.window = ctx; ctx.self = ctx;
vm.createContext(ctx);
vm.runInContext(source, ctx);
const FP = ctx.FP;

const f = { id: 'f', name: 'Konfigurator', theme: {}, settings: {}, pages: [
  { id: 'p1', name: 'Form', blocks: [{ id: 'b1', type: 'choice', props: { key: 'form', question: 'Welche Form gefällt Dir?', options: [{ id: 'o1', label: 'Eckig' }, { id: 'o2', label: 'Rund' }] } }] },
  { id: 'p2', name: 'Gestell', blocks: [{ id: 'b2', type: 'choice', props: { key: 'gestell', question: 'Welches Gestell?', multi: true, options: [{ id: 'g1', label: 'Spider' }, { id: 'g2', label: 'X-Gestell' }] } }] },
  { id: 'p3', name: 'Kontakt', blocks: [
    { id: 'b3', type: 'input', props: { key: 'vorname2', placeholder: 'Dein Name', inputType: 'text' } },
    { id: 'b4', type: 'input', props: { key: 'email2', placeholder: 'Deine E-Mail Adresse', inputType: 'email' } },
    { id: 'b5', type: 'input', props: { key: 'telefon2', label: 'Falls wir eine Rückfrage haben (optional)', placeholder: 'Deine Telefonnummer', inputType: 'tel' } },
    { id: 'b6', type: 'checkbox', props: { key: 'ds', label: 'Ich stimme zu' } }
  ] }
] };

test('Liste mit einer Zeile pro Antwort, ohne Einwilligung, ohne „Dein/Deine“', () => {
  const list = FP.answerList(f, { form: 'o1', gestell: ['g1', 'g2'], vorname2: 'Max Muster', email2: 'max@example.com', ds: true });
  assert.equal(list, 'Welche Form gefällt Dir: Eckig\nWelches Gestell: Spider, X-Gestell\nName: Max Muster\nE-Mail Adresse: max@example.com');
});

test('leere und übersprungene Fragen fehlen', () => {
  assert.equal(FP.answerList(f, { vorname2: 'Erika' }), 'Name: Erika');
  assert.equal(FP.answerList(f, {}), '');
});

test('{{antworten}} in der WhatsApp-Nachricht, Zeilenumbrüche bleiben im Link erhalten', () => {
  const text = FP.interp('Hallo, mein Tisch:\n{{antworten}}', f, { form: 'o2', email2: 'a@b.de' });
  assert.equal(text, 'Hallo, mein Tisch:\nWelche Form gefällt Dir: Rund\nE-Mail Adresse: a@b.de');
  assert.match(FP.waUrl('0218129670', text), /^https:\/\/wa\.me\/49218129670\?text=Hallo%2C%20mein%20Tisch%3A%0AWelche/);
});

test('die Variable steht im Editor-Menü', () => {
  assert.ok(FP.vars(f).some((v) => v.key === 'antworten'));
});

test('ein eigenes Feld mit dem Schlüssel „antworten“ hat Vorrang', () => {
  const g = { ...f, pages: [{ id: 'x', name: 'X', blocks: [{ id: 'a', type: 'input', props: { key: 'antworten', placeholder: 'Antworten', inputType: 'text' } }] }] };
  assert.equal(FP.interp('{{antworten}}', g, { antworten: 'eigen' }), 'eigen');
});
