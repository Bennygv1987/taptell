// Angebote: Summen in Cent, Rabatt, MwSt. und die drei Vorlagen
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read = (n) => readFileSync(new URL('../src/app/' + n, import.meta.url), 'utf8'), src = read('42-angebot.js') + read('42b-angebot-pdf.js');
const DB = {c: {name: 'Muster & Sohn', data: {offer: {on: true}, street: 'Weg 1', zip: '41515', city: 'Ort'}}};
const env = new Function('db', `var location={origin:'https://x'},REMOTE=false,dayKey=function(t){return new Date(t).toISOString().slice(0,10)},I=function(){return ''},isBw=function(){return false},notFb=function(){return true};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})},getF=function(){return db.f||{theme:{primary:'#2f4a3c'},pages:[]}},toHex=function(x){return x},FP={allBlocks:function(f){return f.pages}},leadClient=function(){return db.c},whoOf=function(){return null};
${src}; return {offerSum,ofNum,offerHtml,offerFootDef,offerOn,offerPos,offerMail,offerFile,offerNew,ofPick,ofContact,ofRaw,OF_DEF,pfCodes,pfWidth,pfBreaks,pfFile};`)(DB);

test('Zahlen aus deutscher Eingabe', () => {
  assert.deepEqual(['2.480', '2.480,50', '15,5', '15.5', '1.234.567', ''].map(env.ofNum), [2480, 2480.5, 15.5, 15.5, 1234567, 0]);
});
test('Brutto mit 15 % Rabatt', () => {
  const s = env.offerSum({pos: [{p: '3.890', q: '1'}, {p: '370', q: '2'}], disc: '15', vat: '19'});
  assert.deepEqual([s.sub, s.off, s.total, s.tax, s.old], [4630, 694.5, 3935.5, 628.36, 4630]);
  assert.ok(Math.abs(s.net + s.tax - s.total) < 1e-9);
});
test('Netto-Preise bekommen die Steuer obendrauf, Kleinunternehmer keine', () => {
  const s = env.offerSum({pos: [{p: '3.890', q: ''}], vat: '19', net: true});
  assert.deepEqual([s.net, s.tax, s.total], [3890, 739.1, 4629.1]);
  assert.equal(env.offerSum({pos: [{p: '100', q: '1'}], vat: '0'}).tax, 0);
});
test('alle drei Vorlagen: Rabatt sichtbar, Eingaben maskiert, kein Annehmen', () => {
  for (const style of ['klar', 'buehne', 'karten']) {
    const h = env.offerHtml({funnelId: 'f'}, {style, title: 'Tisch <script>', name: 'Eva', pos: [{t: 'Tisch', p: '1000', q: '1'}], disc: '15', discT: 'Winterrabatt', vat: '19', ctaT: 'Beratung bei uns vor Ort', cond: 'A\nB', foot: 'x\n\ny', intro: 'Guten Tag {{name}},'});
    assert.match(h, /15 % Winterrabatt/); assert.match(h, /850,00/); assert.match(h, /Guten Tag Eva,/); assert.match(h, /Beratung bei uns vor Ort/);
    assert.ok(!h.includes('<script>') && !/annehmen/i.test(h));
  }
});

const opt = (id, label, price) => ({id, label, price}), ch = (key, ...options) => ({type: 'choice', props: {key, options}});
test('Positionen: Antworten mit Preis in Reihenfolge, ohne Aufpreis als „inklusive“, Fragen ohne Preise gar nicht', () => {
  DB.f = {pages: [ch('g', opt('a', 'Platte', 1990)), ch('o', opt('b', 'Natur'), opt('c', 'Rauch', 240)), ch('zeitpunkt', opt('d', 'Bald'))]};
  const l = {answers: {g: 'a', o: 'b', zeitpunkt: 'd'}, items: [{label: 'Grundpreis', amount: 100}, {label: 'Platte', amount: 1990}]};
  assert.deepEqual(env.offerPos(l).map((p) => [p.t, p.p]), [['Grundpreis', '100'], ['Platte', '1.990'], ['Natur', '']]);
  const h = env.offerHtml(l, {style: 'klar', title: 'x', pos: env.offerPos(l), vat: '19'}); assert.match(h, /inklusive/);
  /* Funnel ohne Preise: eine Position mit allen Angaben, nur der Preis fehlt */
  DB.f = {pages: [ch('g', opt('a', '6 Personen')), ch('o', opt('b', 'Oval')), ch('zeitpunkt', opt('d', 'Bald'))]};
  assert.deepEqual(env.offerPos({answers: {g: 'a', o: ['b'], zeitpunkt: 'd'}, items: []}), [{t: 'Ihre Auswahl', d: '6 Personen, Oval', q: '1', p: ''}]);
  DB.f = null;
});
test('E-Mail-Text: Angaben, Preis und Rabatt drin, leere Platzhalter hinterlassen keine Lücken', () => {
  const l = {email: 'eva@x.de', offer: {no: 'AN-2026-0007'}}, o = {name: 'Eva', pos: [{t: 'Platte', p: '1000', q: '1'}, {t: 'Bank', d: 'Eiche', p: '100', q: '2'}], disc: '15', discT: 'Winterrabatt', vat: '19', until: '2027-01-29', ctaX: 'Rufen Sie uns an.', who: 'Max'};
  const m = env.offerMail(l, o);
  for (const x of ['Guten Tag Eva,', 'Angebot AN-2026-0007.', '• Platte\n• 2 × Bank: Eiche', '1.020,00', '15 % Winterrabatt', '29.01.2027', 'Rufen Sie uns an.', 'Max\nMuster & Sohn']) assert.ok(m.txt.replace(/\u00a0/g, ' ').includes(x), x);
  const p = env.offerMail({email: 'eva@x.de'}, {...o, mode: 'mail', disc: '', until: '', name: ''}).txt;
  assert.ok(p.startsWith('Guten Tag,') && !/Anhang|Rabatt|gilt bis|\{\{|\n{3}/.test(p), p);
  assert.equal(env.offerMail(l, {...o, mTxt: 'Eigener Text'}).txt, 'Eigener Text');
  assert.equal(env.offerFile(l, {name: 'Eva / Berg'}), 'Angebot-AN-2026-0007-Eva-Berg.pdf');
});
test('PDF: Zeichen, Umbruch und Aufbau der Datei', () => {
  assert.deepEqual(env.pfCodes('Ä€–'), [196, 128, 150]); assert.equal(env.pfCodes('Łukasz'), null);
  assert.ok(Math.abs(env.pfWidth(env.pfCodes('Angebot'), false) - 3.725) < .01);
  assert.deepEqual(env.pfBreaks(900, [], 1081, 1032), [0]);
  assert.deepEqual(env.pfBreaks(1500, [[1060, 1100]], 1081, 1032), [0, 1060]);
  const s = Buffer.from(env.pfFile(['BT ET', 'q Q'], {}, 'Müller')).toString('latin1'), at = +/startxref\n(\d+)/.exec(s)[1];
  assert.ok(s.startsWith('%PDF-1.4') && s.slice(at, at + 4) === 'xref' && /\/Count 2/.test(s) && s.endsWith('%%EOF'));
  [...s.slice(at).matchAll(/(\d{10}) 00000 n/g)].forEach((m, i) => assert.ok(s.slice(+m[1]).startsWith((i + 1) + ' 0 obj')));
});
test('Vorlagen: je Mitarbeiter eigener Text, sonst Standard, Antworten als Platzhalter', () => {
  const off = DB.c.data.offer; DB.c.data.team = [{id: 'm1', n: 'Anna Berg'}];
  DB.c.data.offer = {on: true, who: 'Büro', tel: '1', mTxt: 'Standard für {{vorname}}', tpl: [{id: 't1', n: 'Anna', m: 'm1', tel: '2', mTxt: 'Hallo {{vorname}},\nGröße {{größe}}\nTelefon: {{telefon}}\n{{quatsch}}\n{{ansprechpartner}}'}, {id: 't2', n: 'Kurz', mSub: 'Kurz'}]};
  const l = {funnelId: 'f', name: 'Eva Maria Holz', fields: [{label: 'Größe (cm)', value: '200 × 100'}], items: [{label: 'Tisch', amount: 100}]}, c = env.ofContact(l, 't1');
  assert.deepEqual([c.who, c.tel], ['Anna Berg', '2']);
  const miss = [], m = env.offerMail(l, {...c, name: l.name, tpl: 't1', pos: []}, true, miss);
  assert.equal(m.txt, 'Hallo \u0001Eva\u0002,\nGröße \u0001200 × 100\u0002\nTelefon: \u00012\u0002\n\u0001Anna Berg\u0002'); assert.deepEqual(miss, ['quatsch']);
  /* Leeres Feld erbt vom Standard, der vom mitgelieferten Text; gelöschte Vorlage = Standard */
  assert.equal(env.offerMail(l, {name: l.name, tpl: 't2', pos: []}).txt, 'Standard für Eva');
  assert.equal(env.offerMail(l, {name: l.name, tpl: 't2', pos: []}).sub, 'Kurz');
  assert.equal(env.offerMail(l, {name: l.name, tpl: 'weg', pos: []}).txt, 'Standard für Eva');
  DB.c.data.offer.mTxt = 'Kostet {{preis}}.'; assert.match(env.offerMail(l, {tpl: '', vat: '19', pos: [{t: 'x', p: '10'}]}).txt, /MwSt\.$/); assert.doesNotMatch(env.offerMail(l, {tpl: '', vat: '19', pos: [{t: 'x', p: '10'}]}).txt, /\.\.$/);
  assert.equal(env.ofRaw(DB.c, null, 'mTxtP'), env.OF_DEF.mTxtP);
  assert.equal(env.offerNew(l).tpl, ''); assert.equal(env.offerNew(l).who, 'Büro');
  DB.c.data.offer = off; delete DB.c.data.team;
});
