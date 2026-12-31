// Nachrichten vom Admin an seine Kunden: Anlässe, Platzhalter und Mail. Dieselbe Datei nutzt das Dashboard für Vorschau und Popup (TTMsg, src/app/50-nachrichten.js).
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Anlässe mit Startwerten. ph = Hinweis im leeren Feld. Grafik je Anlass: msgArt, für die Mail als Bild assets/mail/msg-<id>.png (src/mail-grafiken.py)
export const MSG_KINDS = {
  offen: { name: 'Offene Eingänge', icon: 'inbox', title: 'Da wartet noch jemand auf dich', text: 'Du hast noch {{offen}}. Meist reicht ein kurzer Anruf.', points: ['Eingang öffnen und direkt anrufen oder schreiben', 'Status setzen, damit alle im Team Bescheid wissen'], btn: 'Jetzt ansehen', go: 'contacts', subject: 'Noch offen: {{offen}}' },
  neu: { name: 'Neue Funktion', icon: 'sparkles', title: 'Neu in deinem Dashboard', text: '', ph: 'Was ist neu, und was bringt es deinem Kunden?', points: [], btn: 'Ansehen', go: 'home', subject: 'Neu in TapTell' },
  info: { name: 'Info', icon: 'mail', title: 'Kurze Info', text: '', ph: 'Worum geht es? Ein bis zwei Sätze reichen.', points: [], btn: '', go: '', subject: 'Kurze Info von TapTell' },
  termin: { name: 'Wartung', icon: 'calendar', title: 'Kurze Wartung', text: '', ph: 'Wann, wie lange, und was heißt das für deinen Kunden?', points: [], btn: '', go: '', subject: 'Kurze Wartung bei TapTell' },
  lob: { name: 'Lob', icon: 'star', title: 'Stark gemacht', text: 'Du hältst deine Eingänge richtig gut aktuell. Weiter so!', points: [], btn: '', go: '', subject: 'Stark gemacht' },
  gruss: { name: 'Grüße', icon: 'heart', title: 'Danke für die Zusammenarbeit', text: 'Wir wünschen dir und deinem Team schöne Feiertage und einen guten Start ins neue Jahr.', points: [], btn: '', go: '', subject: 'Danke und alles Gute' },
};
export const MSG_GO = [['', 'Kein Knopf'], ['home', 'Übersicht'], ['contacts', 'Anfragen oder Bewerber'], ['analytics', 'Analytics'], ['push', 'Mitteilungen einschalten'], ['url', 'Eigener Link']];
const MAX = { title: 80, text: 600, btn: 28, subject: 120, more: 6000, url: 500 };
const one = (s, n) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n), many = (s, n) => String(s ?? '').replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim().slice(0, n);
export const msgUrl = (u) => (/^https:\/\/[^\s"'<>]+\.[^\s"'<>]+$/i.test(String(u ?? '').trim()) ? String(u).trim().slice(0, MAX.url) : '');
// Nur bekannte Felder in fester Länge, sonst nichts. Fehler als Text, null = in Ordnung
export function msgClean(c = {}) {
  const go = MSG_GO.some((x) => x[0] === c.go) ? c.go : '';
  return { title: one(c.title, MAX.title), text: many(c.text, MAX.text), points: (Array.isArray(c.points) ? c.points : []).map((p) => one(p, 120)).filter(Boolean).slice(0, 3), btn: go ? one(c.btn, MAX.btn) : '', go, url: go === 'url' ? msgUrl(c.url) : '', subject: one(c.subject, MAX.subject), more: many(c.more, MAX.more) };
}
export function msgError(kind, c, popup, mail) {
  if (!MSG_KINDS[kind]) return 'Unbekannter Anlass';
  if (!popup && !mail) return 'Popup oder E-Mail auswählen';
  if (!c.title) return 'Überschrift fehlt';
  if (!c.text) return 'Text fehlt';
  if (c.go && !c.btn) return 'Text für den Knopf fehlt';
  if (c.go === 'url' && !c.url) return 'Der Link muss mit https:// beginnen';
  if (mail && !c.subject) return 'Betreff fehlt';
  const bad = [c.title, c.text, c.subject, c.more, ...c.points].join(' ').match(/\{\{(?!kunde\}\}|name\}\}|offen\}\})[^}]*\}\}/);
  return bad ? `Platzhalter ${bad[0]} gibt es nicht` : null;
}
// „3 neue Anfragen und 1 neue Bewerbung“, leer wenn nichts offen ist
export function msgOpen(o) {
  const p = (n, a, b) => (n ? `${n} neue ${n === 1 ? a : b}` : '');
  return [p(o?.a || 0, 'Anfrage', 'Anfragen'), p(o?.b || 0, 'Bewerbung', 'Bewerbungen')].filter(Boolean).join(' und ');
}
export const msgNeedsOpen = (kind, c) => kind === 'offen' || /\{\{offen\}\}/.test(JSON.stringify(c ?? {}));
export const msgFill = (s, v = {}) => String(s ?? '').replace(/\{\{(kunde|name|offen)\}\}/g, (_, k) => v[k] || '');

const FONT = "font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif";
// Freitext: Absätze, **fett** und Links. Alles andere bleibt Text
const rich = (s) => esc(s).replace(/\*\*([^*\n]+)\*\*/g, '<b style="font-weight:600;color:#16161a">$1</b>').replace(/https:\/\/[^\s<]+[^\s<.,;:!?)]/g, (u) => `<a href="${u}" style="color:#16161a">${u.replace('https://', '')}</a>`).replace(/\n/g, '<br>');
const paras = (s, st) => String(s).split(/\n{2,}/).filter(Boolean).map((p) => `<p style="margin:0 0 14px;${st}">${rich(p)}</p>`).join('');
export const msgLink = (c, origin) => (c.go === 'url' ? c.url : c.go ? `${origin}/app#${c.go === 'push' ? 'home' : c.go}` : '');
export function clientMail({ kind, content, vars = {}, origin, unsub = '' }) {
  const c = msgClean(content), f = (s) => msgFill(s, vars), subject = f(c.subject).replace(/\s+/g, ' ').trim(), link = msgLink(c, origin), art = MSG_KINDS[kind] ? kind : 'info';
  const body = 'font-size:16px;line-height:26px;color:#52525b';
  const pts = c.points.length ? `<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-top:12px;background:#f7f7f8;border-radius:16px"><tr><td style="padding:8px 20px">${c.points.map((p, i) => `<table width="100%" cellpadding="0" cellspacing="0" role="presentation"><tr><td width="32" style="width:32px;padding:11px 0;vertical-align:top;${i ? 'border-top:1px solid #ececef' : ''}"><img src="${esc(origin)}/assets/mail/st-gewonnen.png" width="20" height="20" alt="" style="display:block;border:0;width:20px;height:20px"></td><td style="padding:10px 0;font-size:15px;line-height:22px;color:#16161a;${i ? 'border-top:1px solid #ececef' : ''}">${rich(f(p))}</td></tr></table>`).join('')}</td></tr></table>` : '';
  const html = `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only"><title>${esc(subject)}</title><style>@font-face{font-family:Inter;src:url(${esc(origin)}/assets/fonts/inter-latin-var.woff2) format('woff2');font-weight:100 900}@media (max-width:480px){.tt-p{padding-left:4px!important;padding-right:4px!important}.tt-h{font-size:25px!important;line-height:31px!important}}</style></head>
<body style="margin:0;padding:0;background:#ffffff;color:#16161a;${FONT}"><div style="display:none;max-height:0;overflow:hidden;font-size:0;line-height:0;color:#ffffff">${esc(f(c.text).replace(/\s+/g, ' ').slice(0, 140))}</div>
<table width="100%" cellpadding="0" cellspacing="0" role="presentation" bgcolor="#ffffff" style="background:#ffffff"><tr><td align="center" style="padding:28px 16px 36px">
<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="max-width:560px;text-align:left;${FONT}">
<tr><td style="padding:0 0 4px;font-size:15px;line-height:22px;font-weight:650;letter-spacing:-.2px;color:#16161a">TapTell</td></tr>
<tr><td align="center"><img src="${esc(origin)}/assets/mail/msg-${art}.png" width="480" alt="" style="display:block;width:100%;max-width:480px;height:auto;border:0"></td></tr>
<tr><td class="tt-p" style="padding:4px 24px 0"><h1 class="tt-h" style="margin:0 0 18px;font-size:30px;line-height:36px;font-weight:700;letter-spacing:-.7px;text-align:center;color:#16161a">${esc(f(c.title))}</h1>
<p style="margin:0 0 14px;${body}">Hallo${vars.name ? ' ' + esc(vars.name) : ''},</p>${paras(f(c.text), body)}${pts}
${link ? `<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin:22px 0 4px"><tr><td align="center" bgcolor="#16161a" style="background:#16161a;border-radius:16px"><a href="${esc(link)}" style="display:block;padding:16px 12px;font-size:16px;line-height:20px;font-weight:600;color:#ffffff;text-decoration:none">${esc(f(c.btn))}</a></td></tr></table>` : ''}
${c.more ? `<div style="padding-top:${pts || link ? 22 : 4}px">${paras(f(c.more), body)}</div>` : ''}
<p style="margin:18px 0 0;${body}">Viele Grüße<br><span style="color:#16161a;font-weight:600">Dein TapTell-Team</span></p></td></tr>
<tr><td align="center" style="padding:32px 12px 0"><div style="border-top:1px solid #ececef;padding-top:18px;font-size:12.5px;line-height:20px;color:#71717a">Du bekommst diese Mail, weil ${vars.kunde ? esc(vars.kunde) : 'dein Betrieb'} TapTell nutzt. Fragen? Antworte einfach.<br>${unsub ? `<a href="${esc(unsub)}" style="color:#71717a">Keine solchen Mails mehr</a> &nbsp;·&nbsp; ` : ''}<a href="${esc(origin)}/impressum" style="color:#71717a">Impressum</a> &nbsp;·&nbsp; <a href="${esc(origin)}/datenschutz" style="color:#71717a">Datenschutz</a></div></td></tr>
</table></td></tr></table></body></html>`;
  return { subject, html };
}
