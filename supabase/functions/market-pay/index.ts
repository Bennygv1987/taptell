// Guthaben für TapTell Leads online aufladen, bezahlt wird bei Stripe (Checkout, Rechnung kommt automatisch von Stripe).
//   {action:'start', amount}  → {url}   nur angemeldete Käufer, nur feste Beträge
//   Webhook von Stripe        → schreibt gut, erst wenn die Zahlung bestätigt ist (market_pay_credit, jede Zahlung zählt einmal)
//
// Einrichten:  Stripe-Konto anlegen, Webhook auf …/functions/v1/market-pay mit den Ereignissen
//              checkout.session.completed und checkout.session.async_payment_succeeded
//              supabase secrets set STRIPE_KEY=… STRIPE_HOOK_SECRET=…
//              optional STRIPE_TAX_RATE=txr_… (Umsatzsteuer kommt dann auf den Betrag, gutgeschrieben wird der Nettobetrag)
//              supabase functions deploy market-pay --no-verify-jwt
//              zuletzt im Marktplatz unter „Regeln“ einschalten
import { createClient } from 'npm:@supabase/supabase-js@2.119.0';
import { AMOUNTS, checkoutForm, creditOf, validSignature } from './pay.mjs';

const env = (k: string) => Deno.env.get(k) ?? '';
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const admin = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false, autoRefreshToken: false } });
    const raw = await req.text(), sig = req.headers.get('stripe-signature');

    if (sig) {
      if (!(await validSignature(raw, sig, env('STRIPE_HOOK_SECRET'), Date.now()))) return json({ error: 'Signatur ungültig' }, 400);
      const c = creditOf(JSON.parse(raw));
      if (!c) return json({ ok: true, skipped: true });
      const { data, error } = await admin.rpc('market_pay_credit', { p_payment: c.id, p_client: c.client, p_amount: c.amount });
      if (error) throw new Error(error.message); // 500: Stripe versucht es später noch einmal
      return json({ ok: true, credited: data });
    }

    const caller = createClient(env('SUPABASE_URL'), env('SUPABASE_ANON_KEY'), { global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } } });
    const { data: { user } } = await caller.auth.getUser();
    if (!user) return json({ error: 'Nicht angemeldet' }, 401);
    const body = JSON.parse(raw || '{}');
    if (body.action !== 'start' || !AMOUNTS.includes(body.amount)) return json({ error: 'Ungültiger Betrag' }, 400);

    const [{ data: me }, { data: set }] = await Promise.all([
      admin.from('profiles').select('client_id').eq('id', user.id).single(),
      admin.from('market_settings').select('pay').single(),
    ]);
    if (!set?.pay || !env('STRIPE_KEY') || !env('STRIPE_HOOK_SECRET')) return json({ error: 'Online-Zahlung ist nicht eingerichtet' }, 400);
    const { data: buyer } = await admin.from('market_buyers').select('client_id').eq('client_id', me?.client_id ?? '').eq('enabled', true).maybeSingle();
    if (!buyer) return json({ error: 'Kein Zugang' }, 403);

    const r = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env('STRIPE_KEY')}`, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: checkoutForm({ amount: body.amount, client: buyer.client_id, email: user.email, site: env('APP_URL') || 'https://taptell.de', tax: env('STRIPE_TAX_RATE') }),
      signal: AbortSignal.timeout(10000),
    });
    const s = await r.json();
    if (!r.ok || !s.url) { console.error('Stripe:', s?.error?.type, s?.error?.code); return json({ error: 'Zahlung konnte nicht gestartet werden' }, 502); }
    return json({ url: s.url });
  } catch (e) {
    console.error(e);
    return json({ error: 'Das hat nicht geklappt' }, 500);
  }
});
