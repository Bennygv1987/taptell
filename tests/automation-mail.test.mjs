import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import handler, {COLORS, face} from '../api/avatar.js';
import {automationMessage, renderAutomationEmail, sampleLead, varsFor, withLeadLink} from '../supabase/functions/_shared/automation-mail.mjs';

const funnel = {name:'Beispiel',settings:{basePrice:2490},pages:[]};
const vars = varsFor(sampleLead(funnel),funnel,'https://example.com');
function mail(config,kind){
  return renderAutomationEmail({config,kind,vars,subject:'Terminanfrage',funnel,
    fields:[{label:'Terminwunsch',value:'Freitag'},{label:'Rufnummer',value:'1234',inputType:'tel'}]});
}

for(const kind of ['notify','confirm']){
  test(kind+': alte und neue Schalter für Preis und Antworten',()=>{
    assert.doesNotMatch(mail({fields:false},kind), /2\.490|Gesamt:|Freitag/);
    assert.match(mail({fields:true,total:false},kind), /Freitag/);
    assert.doesNotMatch(mail({fields:true,total:false},kind), /2\.490|Gesamt:/);
    assert.match(mail({fields:false,total:true},kind), /2\.490/);
    assert.doesNotMatch(mail({fields:false,total:true},kind), /Freitag/);
  });
  test(kind+': eigene Vorlage ersetzt den gesamten Standardinhalt',()=>{
    const html = mail({customLayout:true,layoutHtml:'<main>{{betreff}} · {{vorname}}</main>'},kind);
    assert.equal(html,'<main>Terminanfrage · Max</main>');
    const parts = mail({customLayout:true,layoutHtml:'{{nachricht_html}}{{antworten_html}}{{preis_html}}',html:'<b>{{name}}</b>',total:false},kind);
    assert.match(parts, /<b>Max Mustermann<\/b>/); assert.match(parts,/Freitag/); assert.doesNotMatch(parts,/Gesamt:/);
    if(kind==='confirm') assert.doesNotMatch(parts,/Rufnummer/);
  });
}
test('Funnel ohne Preise enthält auch im Test keinen Beispielbetrag',()=>{
  const free = {name:'Feedback',pages:[]};
  const v=varsFor(sampleLead(free),free,'https://example.com');
  assert.equal(v.total,'');
  assert.doesNotMatch(renderAutomationEmail({config:{total:true},vars:v,kind:'notify',funnel:free}), /Gesamt:|2\.490/);
});
test('Standard-Überschrift, Button und Fußzeile lassen sich leeren',()=>{
  assert.doesNotMatch(mail({headingText:'',buttonText:'',footerText:''},'notify'),/<h1|Im Dashboard öffnen|Gesendet mit TapTell/);
});

for(const kind of ['notify','confirm']){
  test(kind+': Klartext bewahrt Zeilen, Abstände und benachbarte Platzhalter',()=>{
    const template='Name: {{name}}\nForm: {{form}}\n\n{{form}}{{nummer}}  {{name}}\n';
    const result=automationMessage({config:{format:'plain',plainBody:template,customLayout:true,fields:true,total:true},
      kind,vars:{name:'Mia & Tom',form:'Eckig',nummer:'42'},subject:'Anfrage',funnel});
    assert.deepEqual(result,{text:'Name: Mia & Tom\nForm: Eckig\n\nEckig42  Mia & Tom\n'});
  });
}
test('Bestehende formatierte Vorlagen behalten ihre Versandart',()=>{
  const result=automationMessage({config:{body:'Hallo {{vorname}}'},kind:'notify',vars,funnel,subject:'Test'});
  assert.deepEqual(Object.keys(result),['html']);assert.match(result.html,/Hallo Max/);
});

test('Buttons ohne Login: nur eingeschaltet, nur in der Mail an den Betrieb', () => {
  const f = {name:'Bad', theme:{primary:'#123456'}, settings:{}, pages:[]}, lead = sampleLead(f), vars = varsFor(lead, f, 'https://taptell.de/app');
  const mail = (config, kind = 'notify', t = 'a'.repeat(64)) => automationMessage({config, vars:kind === 'notify' ? withLeadLink(vars, config, 'https://taptell.de/app', t) : vars, kind, fields:[], funnel:f, origin:'https://taptell.de/app', subject:'S'});
  const url = 'https://taptell.de/lead#' + 'a'.repeat(64);
  assert.ok(!mail({}).html.includes('/lead#'));
  assert.ok(!mail({leadLink:true}, 'notify', '').html.includes('/lead#'));
  assert.ok(!mail({leadLink:true, confirmBtn:true}, 'confirm').html.includes('/lead#'));
  const both = mail({leadLink:true, confirmBtn:true}).html;
  assert.ok(both.includes(`href="${url}"`) && both.includes(`href="${url}.ok"`));
  assert.ok(!mail({confirmBtn:true}).html.includes(`href="${url}"`));
  const own = mail({leadLink:true, customLayout:true, layoutHtml:'<body><p>x</p></body>'}).html;
  assert.ok(own.indexOf(url) > 0 && own.indexOf(url) < own.indexOf('</body>'));
  assert.equal(mail({leadLink:true, customLayout:true, layoutHtml:'<a href="{{lead_link}}">x</a>'}).html, `<a href="${url}">x</a>`);
  assert.ok(mail({leadLink:true, format:'plain', plainBody:'Hallo'}).text.endsWith('Anfrage öffnen:\n' + url));
});

test('Kartenansicht: Status-Links nur mit Schlüssel, keine Bilder, Inhalte maskiert', () => {
  const f = {name:'Bad', theme:{primary:'#123456'}, settings:{}, pages:[]}, lead = {...sampleLead(f), name:'<b>Kim</b> Test', total:500, data:{items:[{label:'Dusche', amount:500}]}}, vars = varsFor(lead, f, 'https://taptell.de/app');
  const fields = [{label:'Frage', value:'<script>x</script>'}], t = 'a'.repeat(64);
  const mail = (config, token = t, feedback = false) => automationMessage({config, vars:withLeadLink(vars, config, 'https://taptell.de/app', token), kind:'notify', fields, funnel:f, origin:'https://taptell.de/app', subject:'S', lead, feedback}).html;
  const h = mail({format:'card'});
  for (const s of ['kontaktiert', 'angebot', 'gewonnen', 'verloren']) assert.ok(h.includes(`href="https://taptell.de/lead#${t}.s-${s}"`));
  assert.ok(!/<script|<b>Kim/.test(h) && !/<img[^>]+(Kim|Test)/.test(h) && /\/av\/\d+\.png/.test(h) && h.includes('Dusche') && h.includes('wa.me/491701234567'));
  assert.ok(!mail({format:'card', statusBtns:false}).includes('/lead#') && !mail({format:'card'}, '').includes('/lead#'));
  assert.ok(mail({format:'card'}, t, true).includes('.s-erledigt') && !mail({format:'card'}, t, true).includes('.s-gewonnen'));
  assert.ok(!mail({format:'card', fields:false}).includes('Frage'));
});
test('Avatar in der Mail ist dasselbe Gesicht wie im Dashboard', async () => {
  const src = readFileSync(new URL('../src/app/10-uebersicht.js', import.meta.url), 'utf8'), code = src.slice(src.indexOf('var BA_COLORS'), src.indexOf('/* Art des Funnels'));
  const {baNum, boringAvatar, BA_COLORS} = new Function(code + ';return {baNum, boringAvatar, BA_COLORS};')();
  assert.deepEqual(COLORS, BA_COLORS);
  const f = {name:'Bad', theme:{}, settings:{}, pages:[]};
  for (const name of ['Max Mustermann', 'Kim', 'Ayşe Öz', 'a@b.de', ...Array.from({length:200}, (_, i) => 'Name ' + i)]) {
    const n = baNum(name), p = face(n), svg = boringAvatar(name);
    for (const s of [`fill="${p.bg}"`, `translate(${p.tx} ${p.ty}) rotate(${p.rot} 18 18) scale(${p.scale})" fill="${p.wrap}" rx="${p.rx}"`, `translate(${p.ftx} ${p.fty}) rotate(${p.frot} 18 18)`, `x="${14 - p.eye}"`, `x="${20 + p.eye}"`, p.open ? `M15 ${19 + p.mouth}c` : `M13,${19 + p.mouth} a`]) assert.ok(svg.includes(s), name + ': ' + s);
    const lead = {name, data:{}}, html = automationMessage({config:{format:'card'}, vars:varsFor(lead, f, 'https://taptell.de/app'), kind:'notify', funnel:f, origin:'https://taptell.de/app', subject:'S', lead}).html;
    assert.ok(html.includes(`https://taptell.de/av/${n}.png`));
  }
  const ok = await handler(new Request('https://x.de/api/avatar?n=123')); assert.equal(ok.headers.get('content-type'), 'image/png');
  assert.equal((await handler(new Request('https://x.de/api/avatar?n=abc'))).status, 404);
});
