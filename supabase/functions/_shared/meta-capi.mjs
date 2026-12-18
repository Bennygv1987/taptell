// Meta Conversions API: meldet eine abgeschickte Anfrage vom Server aus als Event „Lead“ an Meta
// (Bewerbungs-Funnels als „SubmitApplication“).
// Der Funnel sendet dasselbe Event im Browser über das Pixel mit derselben Event-ID (lead.data.meta.eid),
// Meta zählt es dann nur einmal. Der Server-Weg greift, wenn der Browser das Pixel blockiert (Werbeblocker, iOS).
//
// Einstellungen pro Funnel: settings.pixel (öffentlich) und settings.automation.meta = {token, testCode}
// (nie öffentlich, get_public_funnel filtert „automation“ heraus).
// Gesendet wird nur, wenn der Funnel beim Absenden Marketing erlaubt hatte: dann steht lead.data.meta im Lead.
import { funnelKind } from './report.mjs';

export const GRAPH_VERSION = 'v25.0';

const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
async function sha256(v) { return hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v))); }

// Normalisierung nach Meta-Vorgaben: E-Mail klein, Telefon nur Ziffern mit Ländervorwahl, Namen klein ohne Satzzeichen
export function normEmail(v) { const s = String(v ?? '').trim().toLowerCase(); return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s) ? s : ''; }
export function normPhone(v, cc = '49') {
  let d = String(v ?? '').trim();
  const plus = d.startsWith('+');
  d = d.replace(/\D/g, '');
  if (!d) return '';
  if (!plus) { if (d.startsWith('00')) d = d.slice(2); else if (d.startsWith('0')) d = cc + d.slice(1); }
  return d.length >= 8 ? d : '';
}
export function normName(v) { return String(v ?? '').trim().toLowerCase().normalize('NFC').replace(/[\s.,'’"-]+/g, ''); }
export function splitName(full) {
  const parts = String(full ?? '').trim().split(/\s+/).filter(Boolean);
  return parts.length > 1 ? { fn: parts[0], ln: parts[parts.length - 1] } : { fn: parts[0] || '', ln: '' };
}

export function pixelId(funnel) { return String(funnel?.settings?.pixel ?? '').replace(/\D/g, ''); }

// Darf für diesen Lead gesendet werden? Liefert den Grund, wenn nicht.
export function capiSkip(lead, funnel) {
  const a = funnel?.settings?.automation?.meta ?? {};
  if (!pixelId(funnel)) return 'keine Pixel-ID';
  if (!a.token) return 'kein Zugriffsschlüssel';
  const meta = lead?.data?.meta;
  if (!meta?.eid) return 'keine Einwilligung in Marketing';
  // Mit Pixel-ID ist das Cookie-Banner immer aktiv: ohne gespeicherte Einwilligung in Marketing geht nichts an Meta
  if (!lead?.data?.consent?.mkt) return 'keine Einwilligung in Marketing';
  return '';
}

export async function buildLeadEvent(lead, funnel, { origin = 'https://taptell.de', userAgent = '' } = {}) {
  const data = lead.data ?? {}, meta = data.meta ?? {}, utm = data.utm ?? {};
  const created = Date.parse(lead.created_at) || Date.now();
  const user = {};
  const em = normEmail(lead.email), ph = normPhone(lead.phone), { fn, ln } = splitName(lead.name);
  if (em) user.em = [await sha256(em)];
  if (ph) user.ph = [await sha256(ph)];
  if (normName(fn)) user.fn = [await sha256(normName(fn))];
  if (normName(ln)) user.ln = [await sha256(normName(ln))];
  if (lead.id) user.external_id = [await sha256(String(lead.id))];
  const fbc = meta.fbc || (utm.fbclid ? `fb.1.${created}.${utm.fbclid}` : '');
  if (meta.fbp) user.fbp = String(meta.fbp);
  if (fbc) user.fbc = String(fbc);
  user.client_user_agent = String(meta.ua || data.userAgent || userAgent || 'TapTell');
  const value = Number(lead.total) || 0;
  return {
    // Bewerbungs-Funnels: „Bewerbung einreichen“, gleicher Name wie der Pixel im Player (FP.fbName)
    event_name: funnelKind(funnel) === 'bewerbung' ? 'SubmitApplication' : 'Lead',
    // Meta nimmt Events nur bis 7 Tage rückwirkend an
    event_time: Math.floor(Math.max(created, Date.now() - 6.9 * 864e5) / 1000),
    event_id: String(meta.eid || lead.id),
    action_source: 'website',
    event_source_url: String(data.page || `${origin.replace(/\/$/, '')}/${funnel.slug ?? ''}`),
    user_data: user,
    custom_data: { value, currency: funnel.settings?.currency || 'EUR', content_name: funnel.name || '' },
  };
}

// Sendet ein Event; bei Serverfehlern bis zu drei Versuche. Ergebnis im Format des Zustell-Protokolls.
export async function sendLeadEvent(event, funnel, { testCode = '', fetchImpl = fetch, sleep = (ms) => new Promise((r) => setTimeout(r, ms)) } = {}) {
  const token = funnel.settings?.automation?.meta?.token;
  const body = JSON.stringify({ data: [event], access_token: token, ...(testCode ? { test_event_code: String(testCode).trim() } : {}) });
  const url = `https://graph.facebook.com/${GRAPH_VERSION}/${pixelId(funnel)}/events`;
  let last = { status: 'failed', attempts: 0 };
  for (let i = 1; i <= 3; i++) {
    try {
      const r = await fetchImpl(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, signal: AbortSignal.timeout(8000) });
      const j = await r.json().catch(() => ({}));
      last = r.ok && j.events_received ? { status: 'ok', http: r.status, attempts: i }
        : { status: 'failed', http: r.status, error: String(j.error?.error_user_msg || j.error?.message || 'Meta hat das Event nicht angenommen').slice(0, 300), attempts: i };
      if (r.ok || r.status < 500) break; // 4xx (z. B. falscher Schlüssel): nicht wiederholen
    } catch (e) { last = { status: 'failed', error: String(e?.message ?? e), attempts: i }; }
    if (i < 3) await sleep(i === 1 ? 500 : 2000);
  }
  return last;
}
