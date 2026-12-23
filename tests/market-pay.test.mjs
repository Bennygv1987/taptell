/* Online-Aufladung: nur echte, bezahlte Zahlungen werden gutgeschrieben */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHmac} from 'node:crypto';
import {AMOUNTS, checkoutForm, creditOf, validSignature} from '../supabase/functions/market-pay/pay.mjs';
const ev = (o, type) => ({type:type || 'checkout.session.completed', data:{object:Object.assign({id:'cs_1', payment_status:'paid', currency:'eur', amount_total:11900, metadata:{client:'c1', credit:'10000'}}, o)}});

test('Gutschrift: netto, nur bezahlt, nur eigene Beträge', () => {
  assert.deepEqual(creditOf(ev()), {id:'cs_1', client:'c1', amount:10000});
  for(const o of [{payment_status:'unpaid'}, {currency:'usd'}, {amount_total:5000}, {metadata:{}}, {metadata:{client:'c1', credit:'999900'}}]) assert.equal(creditOf(ev(o)), null);
  assert.equal(creditOf(ev({}, 'checkout.session.expired')), null); assert.equal(creditOf(null), null);
});
test('Signatur: richtig, falsch, zu alt, ohne Schlüssel', async () => {
  const now = 1.8e12, t = now / 1000, sig = (b, s, x = t) => 't=' + x + ',v1=' + createHmac('sha256', s).update(x + '.' + b).digest('hex');
  assert.equal(await validSignature('{}', sig('{}', 'k'), 'k', now), true);
  assert.equal(await validSignature('{} ', sig('{}', 'k'), 'k', now), false); assert.equal(await validSignature('{}', sig('{}', 'x'), 'k', now), false);
  assert.equal(await validSignature('{}', sig('{}', 'k', t - 900), 'k', now), false); assert.equal(await validSignature('{}', sig('{}', ''), '', now), false); assert.equal(await validSignature('{}', 'quatsch', 'k', now), false);
});
test('Zahlungsseite: Beträge wie in der Oberfläche, Rechnung an, Steuer optional', () => {
  const p = checkoutForm({amount:5000, client:'c1', email:'', site:'https://taptell.de/app', tax:''}); assert.equal(p.get('success_url'), 'https://taptell.de/leads?pay=ok'); assert.equal(p.get('invoice_creation[enabled]'), 'true'); assert.equal(p.has('line_items[0][tax_rates][0]'), false);
  const js = fs.readFileSync(new URL('../src/markt/markt.js', import.meta.url), 'utf8'); assert.deepEqual(JSON.parse(/const PAY = (\[[^\]]+\])/.exec(js)[1]), AMOUNTS);
});
