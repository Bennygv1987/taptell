// Reine Rechnung ohne Netz und Datenbank, damit sie sich testen lässt (tests/market-pay.test.mjs)
export const AMOUNTS = [5000, 10000, 25000, 50000]; // Cent, gleiche Liste wie PAY in src/markt/markt.js

export function checkoutForm({ amount, client, email, site, tax }) {
  const base = new URL(site).origin, p = new URLSearchParams({
    mode: 'payment', locale: 'de', client_reference_id: client,
    success_url: base + '/leads?pay=ok', cancel_url: base + '/leads',
    'line_items[0][quantity]': '1', 'line_items[0][price_data][currency]': 'eur', 'line_items[0][price_data][unit_amount]': String(amount),
    'line_items[0][price_data][product_data][name]': 'Guthaben für TapTell Leads',
    'metadata[client]': client, 'metadata[credit]': String(amount),
    billing_address_collection: 'required', 'tax_id_collection[enabled]': 'true', 'invoice_creation[enabled]': 'true', customer_creation: 'always',
  });
  if (tax) p.set('line_items[0][tax_rates][0]', tax);
  if (email) p.set('customer_email', email);
  return p;
}

/* Nur bezahlte Zahlungen aus unserem eigenen Ablauf. Gutgeschrieben wird der Betrag ohne Steuer, nie mehr als bezahlt. */
export function creditOf(ev) {
  if (!ev || !['checkout.session.completed', 'checkout.session.async_payment_succeeded'].includes(ev.type)) return null;
  const s = ev.data && ev.data.object || {}, m = s.metadata || {}, amount = Number(m.credit);
  if (s.payment_status !== 'paid' || s.currency !== 'eur' || !s.id || !m.client || !AMOUNTS.includes(amount) || !(s.amount_total >= amount)) return null;
  return { id: s.id, client: m.client, amount };
}

/* Kopfzeile „t=…,v1=…“: HMAC-SHA256 über „t.Inhalt“, höchstens fünf Minuten alt */
export async function validSignature(raw, header, secret, now) {
  if (!secret) return false;
  const kv = String(header).split(',').map((x) => x.trim().split('=')), t = (kv.find((x) => x[0] === 't') || [])[1];
  if (!t || Math.abs(now / 1000 - Number(t)) > 300 || Number.isNaN(Number(t))) return false;
  const enc = new TextEncoder(), key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
  for (const [k, v] of kv) {
    if (k !== 'v1' || !/^[0-9a-f]{64}$/.test(v || '')) continue;
    if (await crypto.subtle.verify('HMAC', key, Uint8Array.from(v.match(/../g), (h) => parseInt(h, 16)), enc.encode(t + '.' + raw))) return true;
  }
  return false;
}
