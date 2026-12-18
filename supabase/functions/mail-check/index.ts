// Kann eine Domain E-Mails empfangen? Fragt nur das DNS (MX, sonst A/AAAA), nie das Postfach.
// Nach außen geht nur die Domain, nie die ganze Adresse. Blockiert nichts: Funnel und Dashboard zeigen höchstens einen Hinweis.
//   POST {domains: ['gmail.com', …]}  →  {d: {'gmail.com': 1, 'gmial.com': 0}}   1 = empfängt Mail, 0 = gibt es nicht / kein Mailserver, -1 = unklar
// Einrichten: supabase functions deploy mail-check --no-verify-jwt
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
const OK = /^(?=.{4,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;
const memo = new Map<string, { v: number; t: number }>();

async function has(domain: string, type: 'MX' | 'A' | 'AAAA') {
  try { const r = await Deno.resolveDns(domain, type, { signal: AbortSignal.timeout(2500) }); return r.length > 0 ? 1 : 0; }
  catch (e) { const n = (e as Error)?.name || ''; return n === 'NotFound' ? 0 : -1; }
}
async function check(domain: string) {
  const c = memo.get(domain); if (c && Date.now() - c.t < 6 * 3600e3) return c.v;
  let v = await has(domain, 'MX');
  if (v !== 1) { const a = await has(domain, 'A'); v = a === 1 ? 1 : v === -1 || a === -1 ? (await has(domain, 'AAAA')) === 1 ? 1 : -1 : 0; }
  if (memo.size > 5000) memo.clear();
  memo.set(domain, { v, t: Date.now() });
  return v;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  let body: { domains?: unknown } = {};
  try { body = await req.json(); } catch { return json({ error: 'json' }, 400); }
  const list = Array.isArray(body.domains) ? body.domains : [];
  const ds = [...new Set(list.map((x) => String(x || '').trim().toLowerCase().replace(/\.$/, '')).filter((x) => OK.test(x)))].slice(0, 40);
  const out: Record<string, number> = {};
  await Promise.all(ds.map(async (d) => { out[d] = await check(d); }));
  return json({ d: out });
});
