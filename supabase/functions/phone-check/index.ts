// Rufnummer per SMS-Code bestätigen (TapTell Leads). Aufruf aus dem Funnel nach dem Absenden, ohne Anmeldung.
//   {action:'send', lead}        → {sent, last, again} · {wait} · {off}
//   {action:'check', lead, code} → {state:'ok'|'wrong'|'locked'|'expired'}
// Alle Grenzen (wer, wie oft, wie viele am Tag) prüft die Datenbank: market_sms_begin / market_sms_check in supabase/leadmarkt.sql.
// Die Nummer kommt nie vom Browser, sondern aus der gespeicherten Anfrage.
//
// Einrichten:  supabase secrets set SMS_API_KEY=…   (Schlüssel von seven.io)
//              supabase functions deploy phone-check --no-verify-jwt
// Ohne Schlüssel antwortet die Funktion {off:true}, der Funnel läuft dann wie bisher.
import { createClient } from 'npm:@supabase/supabase-js@2.119.0';

const env = (k: string) => Deno.env.get(k) ?? '';
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

// Nur die Prüfsumme wird gespeichert, mit einem Schlüssel, den die Datenbank nicht kennt
async function hash(lead: string, code: string) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(env('SUPABASE_SERVICE_ROLE_KEY')), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(`${lead}:${code}`));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
function newCode() {
  const a = new Uint32Array(1);
  do crypto.getRandomValues(a); while (a[0] >= 4_294_000_000); // gleichmäßig verteilt
  return String(a[0] % 1_000_000).padStart(6, '0');
}
async function sendSms(to: string, code: string) {
  // Letzte Zeile: Handys schlagen den Code damit direkt über der Tastatur vor
  const text = `${code} ist dein Code, um deine Rufnummer zu bestätigen.\n\n@taptell.de #${code}`;
  const r = await fetch('https://gateway.seven.io/api/sms', {
    method: 'POST',
    headers: { 'X-Api-Key': env('SMS_API_KEY'), Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ to, text, from: 'TapTell', ttl: '10' }),
    signal: AbortSignal.timeout(5000),
  });
  const d = await r.json().catch(() => null);
  return r.ok && String(d?.success) === '100' && d?.messages?.[0]?.success !== false;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    if (!env('SMS_API_KEY')) return json({ off: true });
    const body = await req.json().catch(() => ({})), lead = String(body.lead ?? '');
    if (!/^[a-z0-9-]{8,64}$/i.test(lead)) return json({ off: true });
    const admin = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false, autoRefreshToken: false } });

    if (body.action === 'send') {
      const code = newCode();
      const { data, error } = await admin.rpc('market_sms_begin', { p_lead: lead, p_hash: await hash(lead, code) });
      if (error) throw new Error(error.message);
      if (!data?.to) return json(data?.wait ? { wait: true } : { off: true });
      if (!(await sendSms(data.to, code))) { console.error('SMS nicht angenommen'); return json({ off: true }); }
      return json({ sent: true, last: data.last, again: !!data.again });
    }
    if (body.action === 'check') {
      const code = String(body.code ?? '');
      if (!/^\d{6}$/.test(code)) return json({ state: 'wrong' });
      const { data, error } = await admin.rpc('market_sms_check', { p_lead: lead, p_hash: await hash(lead, code) });
      if (error) throw new Error(error.message);
      return json({ state: data });
    }
    return json({ error: 'Unbekannt' }, 400);
  } catch (e) {
    console.error(String((e as Error)?.message ?? e)); // ohne Nummer und Code
    return json({ off: true });
  }
});
