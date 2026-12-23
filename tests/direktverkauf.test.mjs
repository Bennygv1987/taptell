import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { dealAdminMail, dealBuyerMail, dealMail, dealPush } from '../supabase/functions/_shared/deal-mail.mjs';
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'), sql = read('supabase/leadmarkt-mail.sql'), body = n => sql.split(`function public.${n}(`)[1].split('$$;')[0];
const offer = {branch:'Solar & Energie', zip:'904', score:92, price:4550, tax:'netto', max:1, sold:0, created_at:'2026-12-23T10:00:00Z', expires_at:'2026-12-25T10:00:00Z', phone:true, email:true, phone_ok:true, callback:'17 bis 19 Uhr', event:null, fields:[{label:'Gebäude', value:'Einfamilienhaus'}, {label:'Name', locked:true}]};
const sale = {id:'s1', branch:'Solar & Energie', zip:'90419', price:4550, tax:'netto', bought_at:'2026-12-23T11:00:00Z', buyer:{company:'Muster <b>Solar</b>', person:'Tom', street:'Weg 1', zip:'90402', city:'Nürnberg', vat:'DE1', email:'tom@muster.de'}, contact:{name:'Petra Winkler', phone:'0171 3920014', email:'p@beispiel.de'}, fields:[{label:'Gebäude', value:'<script>x</script>'}, {label:'Name', value:'Petra Winkler'}]};
test('Angebotsmail: Preis, Frist und Abmelden, eigener Link, fremde Eingaben entschärft', () => {
  const m = dealMail({offer:{...offer, fields:[...offer.fields, {label:'<i>x</i>', value:'<img src=x>'}]}, to:{company:'Muster <b>', person:''}, place:'Nürnberg', origin:'https://taptell.de', token:'a'.repeat(64)});
  assert.ok(m.html.includes('/lead-angebot#' + 'a'.repeat(64) + '"') && m.html.includes('a'.repeat(64) + '.ab"') && m.html.includes('45,50') && m.html.includes('zzgl. MwSt.') && m.html.includes('Impressum'));
  assert.ok(!/<b>|<i>x|<img src=x/.test(m.html)); assert.ok(m.html.includes('Nach dem Freischalten')); assert.ok(m.subject.includes('Raum Nürnberg'));
});
test('Kaufmails: Käufer bekommt den Kontakt, Admin alles für die Rechnung, Mitteilung ohne Kontaktdaten', () => {
  const b = dealBuyerMail({sale, place:'Nürnberg', origin:'https://taptell.de'}), a = dealAdminMail({sale, place:'Nürnberg', origin:'https://taptell.de'}), p = JSON.stringify(dealPush(sale));
  assert.ok(b.html.includes('tel:01713920014') && b.html.includes('p@beispiel.de') && !b.html.includes('<script>'));
  for(const x of ['Weg 1', '90402 Nürnberg', 'DE1', 'tom@muster.de', '45,50', '#kauf=s1']) assert.ok(a.html.includes(x), x);
  assert.ok(!a.html.includes('<b>') && !/Petra|3920014|p@beispiel/.test(p));
});
test('Datenbank: Tabellen gesperrt, Admin-Funktionen geprüft, öffentlich nur ansehen, kaufen, abmelden', () => {
  const tables = [...sql.matchAll(/create table if not exists public\.(\w+)/g)].map(m => m[1]), lock = sql.split('foreach t in array array[')[1].split(']')[0]; tables.forEach(t => assert.ok(lock.includes(`'${t}'`), t));
  for(const n of ['deal_admin', 'deal_contact_save', 'deal_contact_delete', 'deal_invoice', 'deal_prepare']) assert.ok(body(n).includes('market_need_admin()'), n);
  assert.equal(sql.match(/to anon, authenticated'/g).length, 1); assert.ok(sql.includes("r.proname in ('deal_get','deal_buy','deal_off')"));
  assert.ok(body('deal_buy').includes('for update') && body('deal_buy').includes('c.limit_cents') && body('deal_buy').includes('distinct from p_price'));
  assert.ok(!/l\.(name|phone|email)/.test(body('deal_get').split('if d.sale_id is null then')[0]), 'Kontakt erst nach dem Kauf');
});
test('Angebotsseite: Adresse reserviert, kein Kauf beim Öffnen, „angesehen“ erst auf dem Bildschirm', () => {
  const js = read('src/lead/kauf.js'), v = read('vercel.json'); assert.ok(v.includes('"/lead-angebot.html"') && /\(\?:[^)]*\|lead-angebot\|/.test(v)); assert.equal(js.match(/call\('deal_buy'/g).length, 1); assert.ok(js.includes('document.hidden'));
  const html = read('lead-angebot.html'); assert.ok(html.includes('noindex') && html.includes('no-referrer') && !html.includes('/*%%'));
});
