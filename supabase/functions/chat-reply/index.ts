// KI-Assistenz im Chat-Funnel: beantwortet freie Fragen mit dem Wissen, das im Funnel hinterlegt ist. Ohne Anmeldung.
//   {slug, block, text, hist} → {reply, option} · {off:true}
// Funnel, offene Frage und Wissen kommen immer aus der Datenbank, nie vom Browser. Grenzen: chat_begin in supabase/chat.sql.
//
// Einrichten:  supabase/chat.sql ausführen
//              supabase functions deploy chat-reply --no-verify-jwt
// Nutzt denselben Schlüssel wie ai-funnel (ANTHROPIC_API_KEY). Ohne Schlüssel antwortet die Funktion {off:true},
// der Chat reicht die Frage dann mit der Anfrage weiter.
import Anthropic from 'npm:@anthropic-ai/sdk@1.8.0';
import { createClient } from 'npm:@supabase/supabase-js@2.119.0';
import { buildRequest, cleanReply, mask } from '../_shared/chat-prompt.mjs';

const env = (k: string) => Deno.env.get(k) ?? '';
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

// Adresse nur als Prüfsumme mit Schlüssel und Tagesdatum: zum Zählen genug, nicht zurückrechenbar
async function ipHash(req: Request) {
  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'ohne';
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(env('SUPABASE_SERVICE_ROLE_KEY')), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(`chat:${new Date().toISOString().slice(0, 10)}:${ip}`));
  return [...new Uint8Array(sig)].slice(0, 16).map((b) => b.toString(16).padStart(2, '0')).join('');
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    if (!env('ANTHROPIC_API_KEY')) return json({ off: true });
    const raw = await req.text();
    if (raw.length > 8000) return json({ off: true }, 413);
    const body = JSON.parse(raw || '{}'), slug = String(body.slug ?? '');
    if (!/^[a-z0-9][a-z0-9-]{0,80}$/.test(slug) || mask(body.text).trim().length < 2) return json({ off: true });

    const admin = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: funnel, error } = await admin.rpc('chat_begin', { p_slug: slug, p_ip: await ipHash(req) });
    if (error) throw new Error(error.message);
    if (!funnel || funnel.off) return json({ off: true });

    const r = buildRequest(funnel, body);
    const client = new Anthropic({ apiKey: env('ANTHROPIC_API_KEY'), timeout: 20_000, maxRetries: 1 });
    const res = await client.beta.messages.create({
      model: 'claude-opus-5-5',
      max_tokens: 2000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system: r.system,
      output_config: { effort: 'low', format: { type: 'json_schema', schema: r.schema } },
      messages: [{ role: 'user', content: r.user }],
    });
    if (res.stop_reason === 'refusal' || res.stop_reason === 'max_tokens') return json({ off: true });
    const text = res.content.find((b) => b.type === 'text');
    if (!text || text.type !== 'text') return json({ off: true });
    const out = cleanReply(JSON.parse(text.text), funnel.settings?.automation?.chat?.know, r.options);
    return json(out.reply ? out : { off: true });
  } catch (e) {
    console.error('chat-reply:', String((e as Error)?.message ?? e)); // ohne Nachrichtentext
    return json({ off: true });
  }
});
