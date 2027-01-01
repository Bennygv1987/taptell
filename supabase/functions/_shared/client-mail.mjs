// Nachrichten vom Admin an seine Kunden: Anlässe, Platzhalter und Mail. Dieselbe Datei nutzt das Dashboard für Vorschau und Popup (TTMsg, src/app/50-nachrichten.js).
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Anlässe mit Startwerten. ph = Hinweis im leeren Feld. Grafik je Anlass: msgArt, für die Mail als Bild assets/mail/msg-<id>.gif und .png (src/mail-grafiken.mjs)
export const MSG_KINDS = {
  offen: { name: 'Offene Eingänge', icon: 'inbox', title: 'Da wartet noch jemand auf dich', text: 'Du hast noch {{offen}}. Meist reicht ein kurzer Anruf.', points: ['Eingang öffnen und direkt anrufen oder schreiben', 'Status setzen, damit alle im Team Bescheid wissen'], btn: 'Jetzt ansehen', go: 'contacts', subject: 'Noch offen: {{offen}}' },
  swipe: { name: 'TapTell Swipe', icon: 'cards', title: 'Einmal durchwischen, alles erledigt', text: 'Bei dir warten noch {{offen}}. Mit TapTell Swipe gehst du sie in wenigen Minuten durch, Karte für Karte.', points: ['Nach rechts wischen: Kontaktiert', 'Nach links wischen: Verloren', 'Ohne Login, direkt am Handy'], btn: 'Swipe starten', go: 'swipe', subject: '{{offen}}: schnell durchwischen' },
  neu: { name: 'Neue Funktion', icon: 'sparkles', title: 'Neu in deinem Dashboard', text: '', ph: 'Was ist neu, und was bringt es deinem Kunden?', points: [], btn: 'Ansehen', go: 'home', subject: 'Neu in TapTell' },
  info: { name: 'Info', icon: 'mail', title: 'Kurze Info', text: '', ph: 'Worum geht es? Ein bis zwei Sätze reichen.', points: [], btn: '', go: '', subject: 'Kurze Info von TapTell' },
  termin: { name: 'Wartung', icon: 'calendar', title: 'Kurze Wartung', text: '', ph: 'Wann, wie lange, und was heißt das für deinen Kunden?', points: [], btn: '', go: '', subject: 'Kurze Wartung bei TapTell' },
  lob: { name: 'Lob', icon: 'star', title: 'Stark gemacht', text: 'Du hältst deine Eingänge richtig gut aktuell. Weiter so!', points: [], btn: '', go: '', subject: 'Stark gemacht' },
  gruss: { name: 'Grüße', icon: 'heart', title: 'Danke für die Zusammenarbeit', text: 'Wir wünschen dir und deinem Team schöne Feiertage und einen guten Start ins neue Jahr.', points: [], btn: '', go: '', subject: 'Danke und alles Gute' },
};
export const MSG_GO = [['', 'Kein Knopf'], ['home', 'Übersicht'], ['contacts', 'Anfragen oder Bewerber'], ['swipe', 'TapTell Swipe, ohne Login'], ['analytics', 'Analytics'], ['push', 'Mitteilungen einschalten'], ['url', 'Eigener Link']];
const HI = 'Hallo {{anrede}},';
const MAX = { hi: 80, title: 80, text: 600, btn: 28, subject: 120, more: 6000, url: 500 };
const one = (s, n) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n), many = (s, n) => String(s ?? '').replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim().slice(0, n);
export const msgUrl = (u) => (/^https:\/\/[^\s"'<>]+\.[^\s"'<>]+$/i.test(String(u ?? '').trim()) ? String(u).trim().slice(0, MAX.url) : '');
// Nur bekannte Felder in fester Länge, sonst nichts. Fehler als Text, null = in Ordnung
export function msgClean(c = {}) {
  const go = MSG_GO.some((x) => x[0] === c.go) ? c.go : '';
  return { hi: one(c.hi ?? HI, MAX.hi), title: one(c.title, MAX.title), text: many(c.text, MAX.text), points: (Array.isArray(c.points) ? c.points : []).map((p) => one(p, 120)).filter(Boolean).slice(0, 3), btn: go ? one(c.btn, MAX.btn) : '', go, url: go === 'url' ? msgUrl(c.url) : '', ...(go === 'swipe' ? { bw: c.bw === true } : {}), subject: one(c.subject, MAX.subject), more: many(c.more, MAX.more) };
}
export function msgError(kind, c, popup, mail) {
  if (!MSG_KINDS[kind]) return 'Unbekannter Anlass';
  if (!popup && !mail) return 'Popup oder E-Mail auswählen';
  if (!c.title) return 'Überschrift fehlt';
  if (!c.text) return 'Text fehlt';
  if (c.go && !c.btn) return 'Text für den Knopf fehlt';
  if (c.go === 'url' && !c.url) return 'Der Link muss mit https:// beginnen';
  if (mail && !c.subject) return 'Betreff fehlt';
  const bad = [c.hi, c.title, c.text, c.subject, c.more, ...c.points].join(' ').match(/\{\{(?!kunde\}\}|anrede\}\}|offen\}\})[^}]*\}\}/);
  return bad ? `Platzhalter ${bad[0]} gibt es nicht` : null;
}
// „3 neue Anfragen und 1 neue Bewerbung“, leer wenn nichts offen ist
export function msgOpen(o) {
  const p = (n, a, b) => (n ? `${n} neue ${n === 1 ? a : b}` : '');
  return [p(o?.a || 0, 'Anfrage', 'Anfragen'), p(o?.b || 0, 'Bewerbung', 'Bewerbungen')].filter(Boolean).join(' und ');
}
// Anrede eines Kunden: clients.data.hi = {k: 'p' Person | 't' Team, n: eigener Text}. Der eigene Text gilt immer.
// Ohne Einstellung: Vorname, wenn es einen gibt und die Mail nicht an eine Sammeladresse geht, sonst „Team <Betrieb>“. own = Name des Logins, mail = Empfänger
const SHARED = /^(info|kontakt|contact|hallo|hello|mail|post|office|buero|büro|team|service|verwaltung|zentrale|anfragen?|bewerbung(en)?|personal|jobs|karriere|marketing|vertrieb|verkauf|empfang)([.+_-].*)?@/i;
export function msgSalute(c, { own = '', mail = '' } = {}) {
  const d = c?.data || {}, h = d.hi || {}, name = String(c?.name || '').trim(), firm = name.replace(/\s*\([^)]*\)/g, '').replace(/\s+(GmbH( & Co\.? KG)?|UG|AG|KG|OHG|GbR|e\.? ?K\.?|e\.? ?V\.?)\.?$/i, '').trim();
  if (String(h.n || '').trim()) return one(h.n, 60);
  if (h.k !== 't' && (h.k === 'p' || !SHARED.test(mail))) {
    const low = (x) => x.toLowerCase(), p = [own, d.person].map((x) => String(x || '').trim()).find((x) => x && !x.includes('@') && low(x) !== low(name) && low(x) !== low(firm));
    if (p) return /^(team|herr|frau|familie)\s/i.test(p) ? p : p.split(/\s+/)[0];
  }
  return firm ? 'Team ' + firm : '';
}
// TapTell Swipe zeigt Bewerbungen nur mit Schalter (content.bw), dann zählen sie auch nur dort mit
export const msgCount = (o, c) => (c?.go === 'swipe' && !c.bw ? { a: o.a, b: 0 } : o);
export const msgNeedsOpen = (kind, c) => kind === 'offen' || c?.go === 'swipe' || /\{\{offen\}\}/.test(JSON.stringify(c ?? {}));
export const msgFill = (s, v = {}) => String(s ?? '').replace(/\{\{(kunde|anrede|offen)\}\}/g, (_, k) => v[k] || '');

const FONT = "font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif";
// Freitext: Absätze, **fett** und Links. Alles andere bleibt Text
const rich = (s) => esc(s).replace(/\*\*([^*\n]+)\*\*/g, '<b style="font-weight:600;color:#16161a">$1</b>').replace(/https:\/\/[^\s<]+[^\s<.,;:!?)]/g, (u) => `<a href="${u}" style="color:#16161a">${u.replace('https://', '')}</a>`).replace(/\n/g, '<br>');
const paras = (s, st) => String(s).split(/\n{2,}/).filter(Boolean).map((p) => `<p style="margin:0 0 14px;${st}">${rich(p)}</p>`).join('');
// Swipe: eigener Schlüssel je Empfänger (vars.swipe, legt lead-notify beim Senden an), Vorschau und Testmail führen in die Testansicht
export const msgLink = (c, origin, token = '') => (c.go === 'url' ? c.url : c.go === 'swipe' ? `${origin}/swipe#${token || 'demo'}` : c.go ? `${origin}/app#${c.go === 'push' ? 'home' : c.go}` : '');
// Karte wie das Popup. Die Grafik bewegt sich einmal (GIF); altes Outlook zeigt von GIFs nur das erste Bild und bekommt wie „weniger Bewegung“ das Endbild
export function clientMail({ kind, content, vars = {}, origin, unsub = '' }) {
  const c = msgClean(content), f = (s) => msgFill(s, vars), o = esc(origin), subject = f(c.subject).replace(/\s+/g, ' ').trim(), link = msgLink(c, origin, vars.swipe), art = `${o}/assets/mail/msg-${MSG_KINDS[kind] ? kind : 'info'}`;
  const body = 'font-size:16px;line-height:25px;color:#6b6b74', img = 'width="560" alt="" style="display:block;width:100%;max-width:560px;height:auto;border:0;border-radius:27px 27px 0 0"';
  const pts = c.points.length ? `<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-top:24px;border-top:1px solid #ececef"><tr><td style="padding-top:14px">${c.points.map((p) => `<table width="100%" cellpadding="0" cellspacing="0" role="presentation"><tr><td width="34" style="width:34px;padding:8px 0;vertical-align:top"><img src="${o}/assets/mail/st-gewonnen.png" width="20" height="20" alt="" style="display:block;border:0;width:20px;height:20px;margin-top:1px"></td><td style="padding:7px 0;font-size:16px;line-height:23px;color:#2b2b31">${rich(f(p))}</td></tr></table>`).join('')}</td></tr></table>` : '';
  const html = `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only"><title>${esc(subject)}</title><style>@font-face{font-family:Inter;src:url(${o}/assets/fonts/inter-latin-var.woff2) format('woff2');font-weight:100 900}@media (max-width:480px){.tt-o{padding:20px 12px 32px!important}.tt-p{padding:0 22px 24px!important}.tt-h{font-size:26px!important;line-height:31px!important}}</style></head>
<body style="margin:0;padding:0;background:#f3f2f7;color:#16161a;${FONT}"><div style="display:none;max-height:0;overflow:hidden;font-size:0;line-height:0;color:#f3f2f7">${esc(f(c.text).replace(/\s+/g, ' ').slice(0, 140))}</div>
<table width="100%" cellpadding="0" cellspacing="0" role="presentation" bgcolor="#f3f2f7" style="background:#f3f2f7"><tr><td class="tt-o" align="center" style="padding:36px 16px 44px">
<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="max-width:560px;${FONT}">
<tr><td align="center" style="padding:0 0 20px;font-size:16px;line-height:24px;font-weight:650;letter-spacing:-.2px;color:#16161a">TapTell</td></tr>
<tr><td bgcolor="#ffffff" style="background:#ffffff;border:1px solid #e9e8ee;border-radius:28px;box-shadow:0 18px 44px -18px rgba(22,22,26,.18)">
<!--[if mso]><img src="${art}.png" ${img}><![endif]--><!--[if !mso]><!--><picture><source media="(prefers-reduced-motion: reduce)" srcset="${art}.png"><img src="${art}.gif" ${img}></picture><!--<![endif]-->
<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="text-align:left"><tr><td class="tt-p" style="padding:6px 40px 36px">
<h1 class="tt-h" style="margin:0 0 14px;font-size:31px;line-height:37px;font-weight:700;letter-spacing:-.8px;text-align:center;text-wrap:balance;color:#16161a">${esc(f(c.title))}</h1>
${c.hi ? `<p style="margin:0 0 4px;text-align:center;${body}">${esc(f(c.hi).replace(/\s+([,!.])/g, '$1'))}</p>` : ''}${paras(f(c.text), 'text-align:center;text-wrap:balance;' + body)}${pts}
${link ? `<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin:24px 0 0"><tr><td align="center" bgcolor="#16161a" style="background:#16161a;border-radius:16px"><a href="${esc(link)}" style="display:block;padding:17px 12px;font-size:16px;line-height:20px;font-weight:600;color:#ffffff;text-decoration:none">${esc(f(c.btn))}</a></td></tr></table>${c.go === 'swipe' ? `<p style="margin:14px 0 0;text-align:center;text-wrap:balance;font-size:13.5px;line-height:20px;color:#6f6f79">Der Link zeigt immer den aktuellen Stand, auch was noch dazukommt. Er gilt 30 Tage und öffnet Kontaktdaten ohne Login, gib ihn bitte nur im Team weiter.</p>` : ''}` : ''}
${c.more ? `<div style="margin-top:26px;border-top:1px solid #ececef;padding-top:22px">${paras(f(c.more), 'font-size:16px;line-height:26px;color:#52525b')}</div>` : ''}</td></tr></table></td></tr>
<tr><td align="center" style="padding:28px 16px 0;font-size:15px;line-height:23px;color:#6b6b74">Viele Grüße<br><b style="font-weight:600;color:#16161a">Dein TapTell-Team</b></td></tr>
<tr><td align="center" style="padding:22px 16px 0;font-size:12.5px;line-height:20px;color:#6f6f79">Du bekommst diese Mail, weil ${vars.kunde ? esc(vars.kunde) : 'dein Betrieb'} TapTell nutzt. Fragen? Antworte einfach.<br>${unsub ? `<a href="${esc(unsub)}" style="color:#6f6f79">Keine solchen Mails mehr</a> &nbsp;·&nbsp; ` : ''}<a href="${o}/impressum" style="color:#6f6f79">Impressum</a> &nbsp;·&nbsp; <a href="${o}/datenschutz" style="color:#6f6f79">Datenschutz</a></td></tr>
</table></td></tr></table></body></html>`;
  return { subject, html };
}
