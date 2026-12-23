// Mitteilung an Admins, wenn ein Kunde den Stand ändert (Daten: lead_watch_claim in supabase/status-push.sql).
import { mailWords } from './automation-mail.mjs';

// Welche Meldung will dieser Admin? Gleiche Regeln wie stagePrefs in src/app/13-mitteilungen.js:
// ohne eigene Kundenauswahl gilt die für neue Eingänge. Ist der neue Status abgeschaltet, bleibt „Gelesen“ übrig.
export function stageEvent(x, prefs) {
  const s = prefs?.stage ?? {}, cl = s.cl ?? prefs?.mute ?? {};
  if (s.off || cl[x.client_id ?? '_none']) return '';
  return [x.status, x.read ? 'gelesen' : ''].find((e) => e && !s.ev?.[e]) || '';
}
const many = (n, one, more) => `${n} ${n === 1 ? one : more}`;
export function since(from, to) {
  const m = Math.max(0, Math.round((Date.parse(to) - Date.parse(from)) / 6e4));
  if (!Number.isFinite(m)) return '';
  return (m < 1 ? 'Sofort' : 'Nach ' + (m < 60 ? many(m, 'Minute', 'Minuten') : m < 2880 ? many(Math.round(m / 60), 'Stunde', 'Stunden') : many(Math.round(m / 1440), 'Tag', 'Tagen')));
}
export function statusPush(x, ev) {
  const base = mailWords(x.kind).status.find(([id]) => id === ev)?.[1];
  const label = ev === 'gelesen' ? 'Gelesen' : String(x.names?.[ev] || base || ev).trim().slice(0, 24);
  return {
    title: `${x.client ? x.client + ': ' : ''}${x.name || x.email || 'Ohne Namen'} → ${label}`,
    body: [ev === 'verloren' && x.reason ? `Grund: ${x.reason}` : '', since(x.created_at, x.at)].filter(Boolean).join(' · '),
    url: `/app#lead=${x.lead}`, lead: x.lead, tag: `tt-st-${x.lead}-${ev}`, ts: Date.parse(x.at) || Date.now(),
  };
}
