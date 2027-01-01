// Shared by the dashboard build and the Supabase mail sender.
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function samplePrice(funnel) {
  if (+funnel.settings?.basePrice) return +funnel.settings.basePrice;
  for (const page of funnel.pages || []) {
    for (const block of page.blocks || []) {
      for (const option of block.props?.options || []) {
        if (+option.price || +option.unitPrice) return +option.price || +option.unitPrice;
      }
    }
  }
  return 0;
}

export function sampleLead(funnel) {
  const name = 'Max Mustermann', email = 'max@beispiel.de', phone = '+49 170 1234567';
  const values = {name, vorname:'Max', email, telefon:phone}, fields = [];
  // Einem Weg durch den Funnel folgen (jeweils erste Option, deren Sprungziel bzw. „Weiter zu“),
  // damit die Testmail keine Felder aus Zweigen enthält, die sich gegenseitig ausschließen.
  const pages = funnel.pages || [], seen = new Set();
  let i = 0;
  while (i >= 0 && i < pages.length && !seen.has(i)) {
    const page = pages[i]; seen.add(i);
    let jump = page.next || '';
    for (const block of page.blocks || []) {
      const {key, label, question, inputType, options, def} = block.props || {};
      if (block.type === 'choice' && options?.[0]?.goto) jump = options[0].goto;
      if (!key || !['choice','input','slider','rating','calendar','checkbox'].includes(block.type)) continue;
      const value = values[key] || (inputType === 'email' ? email : inputType === 'tel' ? phone : options?.[0]?.label || def || 'Beispiel');
      fields.push({key, label:label || question || page.name || key, type:block.type, inputType, value:String(value)});
    }
    const j = jump ? pages.findIndex((p) => p.id === jump) : -1;
    i = j >= 0 ? j : i + 1;
  }
  return {id:'test',name,email,phone,total:samplePrice(funnel),status:'neu',created_at:new Date().toISOString(),data:{fields}};
}

const money = (n, cur = 'EUR') => new Intl.NumberFormat('de-DE', { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(n || 0);
export function varsFor(lead, funnel, origin) {
  const data = lead.data ?? {};
  const fields = data.fields ?? [];
  const v = Object.create(null);
  fields.forEach((f) => { if (f.key) v[f.key] = String(f.value ?? ''); });
  v.funnel = funnel.name ?? '';
  v.name = lead.name ?? v.name ?? '';
  v.vorname = v.vorname || String(lead.name ?? '').split(' ')[0] || '';
  v.email = lead.email ?? v.email ?? '';
  v.telefon = lead.phone ?? v.telefon ?? '';
  v.total = +lead.total ? money(+lead.total, funnel.settings?.currency) : '';
  v.datum = new Date(lead.created_at ?? Date.now()).toLocaleString('de-DE', { timeZone: 'Europe/Berlin' });
  const base = origin ? origin.replace(/\/$/, '') : '';
  v.link = base ? base + (/^https?:\/\/[^/]+$/.test(base) ? '/' : '') + '#contacts' : ''; // https://taptell.de/app#contacts
  return v;
}
export function renderText(tpl, vars) {
  return String(tpl ?? '').replace(/\{\{\s*([\w.-]+)\s*(?:\|([^}]*))?\}\}/g, (_m, k, fb) => (vars[k] ? vars[k] : (fb ?? '').trim()));
}
/* Link zum Eingang ohne Login (supabase/lead-link.sql). Der Schlüssel steht hinter dem #, damit ihn kein Server mitschreibt.
   Nur für die Mail an den Betrieb, nie für die Bestätigung an den Interessenten. */
// Formate mit der Karte des Eingangs: „card“ schlicht, „brief“ mit bewegter Grafik, Überschrift und weißer Karte
export const leadCardFmt = (config) => config?.format === 'card' || config?.format === 'brief';
const statusOn = (config) => leadCardFmt(config) && config.statusBtns !== false;
// Knöpfe „Wer kümmert sich?“: nur wenn der Kunde Mitarbeiter hat (funnel.client_team = [{id, n, img}], img = Adresse des Fotos, fehlt es oder blockt das Mailprogramm Bilder, stehen dort die Initialen)
const teamOn = (config) => leadCardFmt(config) && config.teamBtns !== false && wantsLeadLink(config);
export const wantsLeadLink = (config) => !!(config?.leadLink || config?.confirmBtn || statusOn(config));
// admin: Link für das Postfach des Admins. „Lead öffnen“ markiert dort nicht als gelesen (src/lead/lead.js, „.a“).
export function withLeadLink(vars, config, origin, token, admin = false) {
  const v = Object.assign(Object.create(null), vars);
  let base = ''; try { base = new URL(origin).origin; } catch { return v; }
  if (token && config?.leadLink) v.lead_link = `${base}/lead#${token}${admin ? '.a' : ''}`;
  if (token && config?.confirmBtn) v.gelesen_link = `${base}/lead#${token}.ok`;
  if (token && statusOn(config)) v.status_link = `${base}/lead#${token}.s-`;
  if (token && teamOn(config)) v.team_link = `${base}/lead#${token}.w`;
  return v;
}
/* ---------- Wörter je Funnel-Art (Anfrage, Bewerbung, Feedback, Bericht) ----------
   Gespeicherte Standardtexte für Anfragen gelten bei anderen Arten als nicht geändert und werden ersetzt. */
export const LEAD_STATUS = [['neu', 'Neu'], ['kontaktiert', 'Kontaktiert'], ['angebot', 'Im Gespräch'], ['gewonnen', 'Gewonnen'], ['verloren', 'Verloren']];
export const FEEDBACK_STATUS = [['neu', 'Offen'], ['kontaktiert', 'In Arbeit'], ['erledigt', 'Erledigt']];
// gleiche Werte wie Leads, damit Lead-Seite und Dashboard passen (src/lead/lead.js, states)
export const BEWERBUNG_STATUS = [['neu', 'Neu'], ['kontaktiert', 'Telefonat'], ['angebot', 'Probearbeit'], ['gewonnen', 'Zusage'], ['verloren', 'Absage']];
export const MAIL_WORDS = {
  anfrage: {open:'Anfrage öffnen', subject:'Neue Anfrage: {{funnel}}', body:'Es ist eine neue Anfrage über „{{funnel}}“ eingegangen.', confirmSubject:'Danke für deine Anfrage, {{vorname|}}', confirmBody:'Wir haben deine Anfrage erhalten und melden uns in Kürze bei dir.', status:LEAD_STATUS, anon:'Ohne Namen'},
  bewerbung: {open:'Bewerbung öffnen', subject:'Neue Bewerbung: {{funnel}}', body:'Es ist eine neue Bewerbung über „{{funnel}}“ eingegangen.', confirmSubject:'Danke für deine Bewerbung, {{vorname|}}', confirmBody:'Wir haben deine Bewerbung erhalten und melden uns in Kürze bei dir.', status:BEWERBUNG_STATUS, anon:'Ohne Namen'},
  feedback: {open:'Feedback öffnen', subject:'Neues Feedback: {{funnel}}', body:'Es ist neues Feedback über „{{funnel}}“ eingegangen.', confirmSubject:'Danke für dein Feedback', confirmBody:'Danke, dass du dir die Zeit genommen hast. Wir lesen jede Rückmeldung.', status:FEEDBACK_STATUS, anon:'Anonym'},
  bericht: {open:'Bericht öffnen', subject:'Neuer Bericht: {{funnel}}', body:'Es ist ein neuer Bericht über „{{funnel}}“ eingegangen.', confirmSubject:'Danke für deinen Bericht, {{vorname|}}', confirmBody:'Wir haben deinen Bericht erhalten.', status:LEAD_STATUS, anon:'Ohne Namen'},
};
export const mailWords = (art) => MAIL_WORDS[art] || MAIL_WORDS.anfrage;
// Eigene Status-Namen und Gründe: Funnel (settings.automation.stages) vor Kunde (clients.data.stages, nur nicht bei Bewerbungen).
// Die fünf Stufen selbst sind fest. Gleich halten mit lead_stages in supabase/nachfassen.sql.
export const LOST_REASONS = ['Keine Antwort', 'Zu teuer', 'Kein Interesse', 'Anderer Anbieter'];
export function leadStages(art, funnel, clientStages) {
  const base = mailWords(art).status; if (art === 'feedback') return {status:base, reasons:[]};
  const f = funnel?.settings?.automation?.stages || {}, c = art === 'bewerbung' ? {} : clientStages || funnel?.client_stages || {};
  const name = (id, std) => String(f.names?.[id] || c.names?.[id] || std).trim().slice(0, 24) || std;
  return {status:base.map(([id, std]) => [id, name(id, std)]), reasons:art === 'bewerbung' ? [] : Array.isArray(f.reasons) ? f.reasons : Array.isArray(c.reasons) ? c.reasons : LOST_REASONS};
}
// Text aus der Einstellung, leer oder unverändert vom Anfrage-Standard → Standard der Art
export function kindText(value, key, art) {
  const w = mailWords(art), old = MAIL_WORDS.anfrage[key];
  if (value == null) return w[key];
  if (key === 'open' && String(value).trim() === 'Lead öffnen') return w.open; // früherer Standardtext
  return w === MAIL_WORDS.anfrage || !old ? value : String(value).split(old).join(w[key]);
}
const leadLinks = (config, vars, art) => [[vars.lead_link, kindText(config.leadText, 'open', art) || 'Anfrage öffnen'], [vars.gelesen_link, config.confirmText || 'Als gelesen markieren']].filter((x) => x[0]);
/* ---------- Design der Mail (Button-Farbe, Form, Stil, Hintergrund), im Dashboard unter Automationen einstellbar ---------- */
const HEX = /^#[0-9a-f]{6}$/i;
const mix = (h, a) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * a + 255 * (1 - a)).toString(16).padStart(2, '0')).join('');
const darken = (h, a) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * a).toString(16).padStart(2, '0')).join('');
export const MAIL_SHAPES = {eckig:6, rund:14, pille:999};
export function mailDesign(config, funnel, card) {
  const d = config?.design || {}, raw = HEX.test(d.color || '') ? d.color : funnel?.theme?.primary || '';
  let main = HEX.test(raw) ? raw.toLowerCase() : card ? '#16161a' : '#1c2e3d';
  if (!HEX.test(d.color || '') && card && luminance(main) >= .6) main = '#16161a';
  const lu = luminance(main), ink = lu > .45 ? '#16161a' : '#ffffff';
  const style = ['kontur', 'weich'].includes(d.style) ? d.style : 'voll';
  const radius = MAIL_SHAPES[d.shape] ?? (card ? 16 : 8);
  const tone = lu > .45 ? darken(main, .55) : main;
  const bg = HEX.test(d.bg || '') ? d.bg.toLowerCase() : card ? '#ffffff' : '#f5f6f8';
  // Hauptbutton je Stil: [Hintergrund, Text, Rahmen]
  const solid = style === 'kontur' ? ['#ffffff', tone, main] : style === 'weich' ? [mix(main, .14), tone, mix(main, .14)] : [main, ink, main];
  return {main, ink, tone, style, radius, bg, solid, light: solid[1] === '#ffffff'};
}
// Weißer Grund (Standard): Inhalt ohne Kasten, Abschnitte nur mit feinen Linien wie im Dashboard. Eigene Hintergrundfarbe: weiße Karte darauf.
export const mailPanel = (bg) => (bg === '#ffffff' ? 'background:#ffffff;border-top:1px solid #ececef;padding:22px 6px 10px' : 'background:#ffffff;border-radius:20px;padding:22px 20px 18px');
const mailButton = (href, label, dz, solid) => { const [b, c, r] = solid ? dz.solid : ['#ffffff', '#12141a', '#d5d8de']; return `<a href="${esc(href)}" style="display:inline-block;background:${b};color:${c};border:1.5px solid ${r};text-decoration:none;font-weight:600;font-size:14px;padding:12px 18px;border-radius:${Math.min(dz.radius, 24)}px;margin:0 6px 8px 0">${esc(label)}</a>`; };
function assetUrl(src, origin) {
  if (!src) return '';
  try {
    const url = new URL(src, origin || undefined);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
  } catch { return ''; }
}

function mailRender(html, v, primary, dz) {
  const P = primary || '#18181b', B = dz ? dz.solid : [P, '#ffffff', P], R = dz ? Math.min(dz.radius, 24) : 8;
  return String(html || '')
    .replace(/<\/?(script|style|iframe|object|embed)[^>]*>/gi, '')
    .replace(/\son\w+="[^"]*"/gi, '')
    .replace(/\{\{\s*([\w.-]+)\s*(?:\|([^}]*))?\}\}/g, (_m, k, fb) => esc(v[k] ? v[k] : String(fb ?? '').trim()))
    .replace(/<p>/g, '<p style="margin:0 0 12px;font-size:15px;line-height:1.6;color:#3d424d">')
    .replace(/<h2>/g, '<h2 style="margin:0 0 10px;font-size:20px;line-height:1.3;color:#12141a">')
    .replace(/<h3>/g, '<h3 style="margin:0 0 8px;font-size:17px;line-height:1.35;color:#12141a">')
    .replace(/<(ul|ol)>/g, '<$1 style="margin:0 0 12px;padding-left:22px;font-size:15px;line-height:1.6;color:#3d424d">')
    .replace(/<hr>/g, '<hr style="border:0;border-top:1px solid #e6e8ec;margin:18px 0">')
    .replace(/<a data-btn="[^"]*" href="([^"]*)">|<a href="([^"]*)" data-btn="[^"]*">/g, (_m, h1, h2) => `<a href="${h1 || h2}" style="display:inline-block;background:${B[0]};color:${B[1]};border:1.5px solid ${B[2]};text-decoration:none;font-weight:600;font-size:14px;padding:12px 18px;border-radius:${R}px;margin:4px 0 12px">`)
    .replace(/<a href="([^"]*)">/g, `<a href="$1" style="color:${P}">`);
}

/* ---------- Kartenansicht: die Lead-Seite (src/lead/) als E-Mail, ohne Skripte; mit blockierten Bildern bleiben Initialen, Farben und alle Texte ---------- */
// Initialen-Stil wie avSvg('initials') im Dashboard
const AV_INI = [['#ebe7ff', '#5b45e0'], ['#e3f0ff', '#1f6fd1'], ['#e2f6ee', '#0b7a53'], ['#fff0e0', '#a85a0c'], ['#ffe9ef', '#bf2f58'], ['#e4f5f7', '#0f6f7d'], ['#f3ecff', '#7a3fd1'], ['#eef0f4', '#3f3f46']];
const PASTEL = ['#ffc4b8', '#ffd6b0', '#f6e3c6', '#fdeea0', '#e6f5a6', '#c8efb4', '#b3ecd0', '#aeeee6', '#b4e2f7', '#bdd3ff', '#c8c6ff', '#d9c2ff', '#ecc0f7', '#fcc0e6', '#ffc0d2', '#ffcac4'];
// Nummer des Avatars wie im Dashboard (baNum): /av/<nummer>.png zeigt dasselbe Gesicht, ohne den Namen zu verraten (api/avatar.js)
const faceNo = (s) => { let n = 2166136261; for (let i = 0; i < s.length; i++) n = Math.imul(n ^ s.charCodeAt(i), 16777619) >>> 0; return n % 1000003; };
const luminance = (h) => { const n = [1, 3, 5].map((i) => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * n[0] + .7152 * n[1] + .0722 * n[2]; };
export function renderLeadCard({config = {}, vars, fields = [], funnel, origin, subject, lead = {}, feedback = false, avatar = '', art = feedback ? 'feedback' : 'anfrage', still = false, namePic = null}) {
  const W = mailWords(art);
  let home = 'https://taptell.de'; try { home = new URL(origin).origin; } catch { /* Standard-Adresse */ }
  const dz = mailDesign(config, funnel, true), main = dz.main;
  const name = lead.name || vars.name || lead.email || vars.email || W.anon;
  const st = /^(nebel|nebelAnim|geo|silhouette|glass|glassColor)$/.test(funnel.avatar_style || '') ? funnel.avatar_style : '', no = faceNo(String(lead.name || lead.email || name)), face = avatar || (funnel.avatar_style === 'initials' ? '' : `${home}/av/${no}${st ? '-' + st : ''}.png`);
  const icon = (file, w) => `<img src="${esc(home)}/assets/mail/${file}.png" width="${w}" height="${w}" alt="" style="border:0;width:${w}px;height:${w}px;vertical-align:middle">`;
  const initials = name.split(/\s+/).slice(0, 2).map((x) => [...x][0] || '').join('').toUpperCase();
  const phone = String(lead.phone || vars.telefon || '').replace(/[^\d+]/g, ''), email = lead.email || vars.email || '';
  const wa = phone[0] === '+' ? phone.slice(1) : phone.startsWith('00') ? phone.slice(2) : phone[0] === '0' ? '49' + phone.slice(1) : phone;
  const showAnswers = config.fields !== false, total = (config.total ?? showAnswers) ? vars.total : '';
  const logo = config.showLogo !== false ? assetUrl(funnel.theme?.logoImg, origin) : '', brand = config.showLogo === false ? '' : funnel.theme?.logoText || funnel.name || ''; // Logo aus = auch kein Name darüber, der Funnel steht schon unter der Person
  const font = "font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif";
  const ink = '#16161a', mut = '#6b6b74', shape = config.design?.shape, rb = shape ? dz.radius : 13, rs = Math.min(rb, 13), ri = Math.max(rs - 3, 3);
  const space = (h) => `<div style="height:${h}px;font-size:0;line-height:${h}px">&nbsp;</div>`;
  const h2 = (t, right = '') => `${space(26)}<table width="100%" cellpadding="0" cellspacing="0" role="presentation"><tr><td style="font-size:13px;line-height:20px;font-weight:500;color:${mut}">${t}</td>${right ? `<td align="right" style="font-size:13px;line-height:20px">${right}</td>` : ''}</tr></table>`;
  const line = (i) => (i ? 'border-top:1px solid #ededf0;' : '');
  // Nummer und Adresse zum Lesen, daneben je ein Symbol
  const tap = (label, href, ic) => `<td width="42" style="width:42px;padding-left:8px"><a href="${esc(href)}" title="${label}" style="display:block;width:42px;height:42px;border-radius:${rs}px;background:#f4f4f5;text-align:center;line-height:42px;text-decoration:none">${`<img src="${esc(home)}/assets/mail/${ic}.png" width="18" height="18" alt="${label.split(' ')[0]}" style="border:0;width:18px;height:18px;vertical-align:middle;font-size:9px;color:${ink}">`}</a></td>`;
  const reach = [phone && ['Telefon', lead.phone || vars.telefon, `tel:${phone}`, tap('Anrufen', `tel:${phone}`, 'tel') + tap('WhatsApp', `https://wa.me/${wa}`, 'wa')], email && ['E-Mail', email, `mailto:${email}`, tap('E-Mail schreiben', `mailto:${email}`, 'mail')]].filter(Boolean)
    .map(([k, v, href, btns], i) => `<tr><td style="${line(i)}padding:10px 0"><table width="100%" cellpadding="0" cellspacing="0" role="presentation"><tr><td><div style="font-size:12.5px;line-height:17px;color:${mut}">${k}</div><div style="font-size:15px;line-height:21px;font-weight:500;word-break:break-word"><a href="${esc(href)}" style="color:${ink};text-decoration:none">${esc(v)}</a></div></td>${btns}</tr></table></td></tr>`).join('');
  // Genau ein Button: die Anfrage ohne Login, sonst das Dashboard. Alles andere steht klein am Ende der Mail.
  const dash = renderText(config.buttonText ?? 'Im Dashboard öffnen', {...vars, betreff:subject});
  const ways = [...leadLinks(config, vars, art).sort((a, b) => (b[0] === vars.lead_link) - (a[0] === vars.lead_link)), ...(dash && vars.link ? [[vars.link, dash]] : [])];
  const main1 = Math.max(0, ways.findIndex((x) => x[0] !== vars.gelesen_link)), go = ways[main1], more = ways.filter((_, i) => i !== main1);
  const [gb, gc, gr] = dz.solid;
  const button = go ? `<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-top:14px"><tr><td align="center" bgcolor="${gb}" style="background:${gb};border:1.5px solid ${gr};border-radius:${rb}px"><a href="${esc(go[0])}" style="display:block;padding:13px 22px;font-size:15px;line-height:20px;font-weight:600;color:${gc};text-decoration:none">${esc(go[1])}</a></td></tr></table>` : '';
  const now = lead.status || 'neu';
  // Status als eine Leiste; „Verloren“ steht daneben, damit es niemand aus Versehen antippt
  const steps = vars.status_link ? leadStages(art, funnel).status : [], lost = steps.find((x) => x[0] === 'verloren'), bar = steps.filter((x) => x !== lost);
  const sym = (id, on) => icon(`st-${id === 'erledigt' ? 'gewonnen' : id}${on ? '-an' : ''}`, 16);
  const seg = bar.length ? `<table width="100%" cellpadding="0" cellspacing="3" role="presentation" bgcolor="#f2f2f4" style="margin-top:10px;table-layout:fixed;border-collapse:separate;border-spacing:3px;background:#f2f2f4;border-radius:${rs}px"><tr>${bar.map(([id, label]) => {
    const on = id === now, body = `${sym(id, on)}<span style="display:block;padding-top:4px;font-size:11.5px;line-height:16px;font-weight:${on ? 600 : 500};color:${on ? ink : mut};${label.length > 11 ? 'word-break:break-word' : 'white-space:nowrap'}">${esc(label)}</span>`, box = 'display:block;padding:8px 0 7px;text-decoration:none';
    return `<td align="center" valign="middle"${on ? ' bgcolor="#ffffff"' : ''} style="border-radius:${ri}px;${on ? 'background:#ffffff;box-shadow:0 1px 3px rgba(22,22,26,.14)' : ''}">${on ? `<span style="${box}">${body}</span>` : `<a href="${esc(vars.status_link + id)}" style="${box}">${body}</a>`}</td>`; }).join('')}</tr></table>` : '';
  const lose = lost ? now === 'verloren' ? `<span style="font-weight:600;color:${ink}">${sym('verloren', true)}&nbsp; ${esc(lost[1])}</span>` : `<a href="${esc(vars.status_link)}verloren" style="font-weight:500;color:${mut};text-decoration:none">Als ${esc(lost[1] === 'Verloren' ? 'verloren' : lost[1] === 'Absage' ? 'Absage' : `„${lost[1]}“`)} markieren</a>` : '';
  // Fotos liegen als Daten im Dashboard und erscheinen in Mails nicht zuverlässig, darum hier Initialen in den Farben des Dashboards
  const TM = art !== 'feedback' && vars.team_link ? (funnel.client_team || []).filter((x) => x?.id && x.n) : [];
  // Vornamen, bei gleichen Vornamen mit Anfangsbuchstaben; der ganze Name steht im Hinweis
  const words = (n) => String(n).trim().split(/\s+/), first = (n) => { const w = words(n); return w[1] && TM.filter((x) => words(x.n)[0] === w[0]).length > 1 ? `${w[0]} ${[...w[w.length - 1]][0]}.` : w[0]; };
  const crew = TM.slice(0, 8).map((x) => { const c = AV_INI[faceNo(String(x.n)) % 8], ini = words(x.n).slice(0, 2).map((w) => [...w][0] || '').join('').toUpperCase(), on = lead.assignee === x.id, face = `background:${c[0]};color:${c[1]};text-align:center;font-size:10.5px;line-height:26px;font-weight:650`;
    return [first(x.n), `<a href="${esc(`${vars.team_link}-${x.id}`)}" title="${esc(x.n)}" style="display:block;padding:9px 4px;font-size:13.5px;line-height:26px;font-weight:${on ? 600 : 500};color:${ink};text-decoration:none">${x.img ? `<img src="${esc(x.img)}" width="26" height="26" alt="${esc(ini)}" style="display:inline-block;width:26px;height:26px;border:0;border-radius:13px;object-fit:cover;vertical-align:middle;${face}">` : `<span style="display:inline-block;width:26px;height:26px;border-radius:13px;${face}">${esc(ini)}</span>`}&nbsp; ${esc(first(x.n))}</a>`, on]; });
  if (TM.length > 8) crew.push(['', `<a href="${esc(vars.team_link)}" style="display:block;padding:9px 4px;font-size:13.5px;line-height:26px;font-weight:500;color:${mut};text-decoration:none">Alle ${TM.length} zeigen</a>`]);
  const per = crew.length < 3 ? crew.length : crew.length === 4 || crew.some((x) => x[0].length > 9) ? 2 : 3;
  const team = crew.length ? `<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-top:10px;table-layout:fixed;border-collapse:separate;border:1px solid #e6e6ea;border-radius:${rs}px">${Array.from({length:Math.ceil(crew.length / per)}, (_, r) => `<tr>${Array.from({length:per}, (_x, k) => { const x = crew[r * per + k]; return `<td align="center"${x?.[2] ? ' bgcolor="#f4f4f5"' : ''} style="${r ? 'border-top:1px solid #e6e6ea;' : ''}${k && x ? 'border-left:1px solid #e6e6ea;' : ''}${x?.[2] ? 'background:#f4f4f5;' : ''}">${x ? x[1] : '&nbsp;'}</td>`; }).join('')}</tr>`).join('')}</table>` : '';
  const shown = (f) => (f.inputType === 'email' && email && String(f.value).trim().toLowerCase() === String(email).trim().toLowerCase()) || (f.inputType === 'tel' && phone && String(f.value).replace(/[^\d+]/g, '') === phone);
  const rows = showAnswers ? fields.filter((f) => f.value && f.type !== 'signature' && !shown(f)).map((f, i) => {
    const href = f.inputType === 'email' ? `mailto:${f.value}` : f.inputType === 'tel' ? `tel:${String(f.value).replace(/[^\d+]/g, '')}` : '', val = href ? `<a href="${esc(href)}" style="color:${ink}">${esc(f.value)}</a>` : esc(f.value).replace(/\n/g, '<br>'), vs = `font-size:14px;line-height:20px;font-weight:500;color:${ink};word-break:break-word`;
    if (String(f.value).length > 60 || /\n/.test(String(f.value))) return `<tr><td colspan="2" style="${line(i)}padding:10px 0"><div style="font-size:14px;line-height:20px;color:${mut}">${esc(f.label)}</div><div style="padding-top:3px;${vs}">${val}</div></td></tr>`;
    return `<tr><td width="46%" style="${line(i)}padding:10px 12px 10px 0;font-size:14px;line-height:20px;color:${mut};vertical-align:top">${esc(f.label)}</td><td align="right" style="${line(i)}padding:10px 0;vertical-align:top;${vs}">${val}</td></tr>`;
  }).join('') : '';
  const items = total ? (lead.data?.items ?? []).map((x, i) => `<tr><td style="${line(i)}padding:10px 12px 10px 0;font-size:14px;line-height:20px;color:${mut}">${esc(x.label)}${x.detail ? `<br><span style="font-size:12px">${esc(x.detail)}</span>` : ''}</td><td align="right" style="${line(i)}padding:10px 0;font-size:14px;line-height:20px;font-weight:500;color:#16161a;white-space:nowrap">${esc(money(+x.amount, funnel.settings?.currency))}</td></tr>`).join('') : '';
  const when = new Date(lead.created_at ?? Date.now()).toLocaleString('de-DE', {timeZone:'Europe/Berlin', day:'numeric', month:'long', hour:'2-digit', minute:'2-digit'}).replace(' um ', ', ') + ' Uhr';
  const body = config.html != null ? kindText(config.html, 'body', art) : esc(kindText(config.body ?? '', 'body', art)).replace(/\n/g, '<br>'), intro = body.replace(/<[^>]*>|&nbsp;|\s/g, '') ? mailRender(body, vars, main, dz) : '';
  const footer = renderText(config.footerText ?? 'Gesendet mit TapTell', {...vars, betreff:subject});
  const foot = [more.map((x) => `<a href="${esc(x[0])}" style="color:#65656e;text-decoration:underline">${esc(x[1])}</a>`).join(' &nbsp;·&nbsp; '), footer && esc(footer)].filter(Boolean).join('<br>');
const person = `<table width="100%" cellpadding="0" cellspacing="0" role="presentation"><tr><td width="46" style="width:46px">${face ? `<img src="${esc(face)}" width="46" height="46" alt="${esc(initials)}" style="display:block;width:46px;height:46px;border:0;border-radius:23px;background:${PASTEL[no % PASTEL.length]};text-align:center;font-size:15px;line-height:46px;font-weight:600;color:#2b2540">` : `<div style="width:46px;height:46px;border-radius:23px;background:${AV_INI[no % 8][0]};color:${AV_INI[no % 8][1]};text-align:center;font-size:16px;line-height:46px;font-weight:650;letter-spacing:.2px">${esc(initials)}</div>`}</td>
<td style="padding-left:12px"><div style="font-size:20px;line-height:25px;font-weight:650;letter-spacing:-.35px;color:#16161a;word-break:break-word">${name === email ? `<a href="mailto:${esc(email)}" style="color:#16161a;text-decoration:none">${esc(name)}</a>` : esc(name)}</div><div style="font-size:13px;line-height:19px;color:#65656e">${esc(funnel.name || '')}</div></td>
${total ? `<td align="right" style="padding-left:10px;font-size:15px;font-weight:600;color:#16161a;white-space:nowrap">${esc(total)}</td>` : ''}</tr></table>`;
  const rest = `${reach ? `<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-top:12px">${reach}</table>` : ''}
${button}
${seg ? h2('Status', lose) + seg : ''}
${team ? h2('Wer kümmert sich?') + team : ''}
${rows ? h2('Antworten') + `<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-top:2px">${rows}</table>` : ''}
${items ? h2('Preis') + `<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-top:2px">${items}<tr><td style="border-top:1px solid #ededf0;padding:10px 0;font-size:14px;font-weight:600;color:${ink}">Gesamt</td><td align="right" style="border-top:1px solid #ededf0;padding:10px 0;font-size:14px;font-weight:600;color:${ink}">${esc(total)}</td></tr></table>` : ''}`;
  const top = (css) => `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only"><title>${esc(subject)}</title><style>@font-face{font-family:Inter;src:url(${esc(home)}/assets/fonts/inter-latin-var.woff2) format('woff2');font-weight:100 900}${css}</style></head>`;
  if (config.format === 'brief') {
    const c = notifyOpts(config, funnel, art, fields), bg = HEX.test(config.design?.bg || '') ? dz.bg : c.pic === 'ohne' || c.pic === 'eigen' ? CF_BG.grau : CF_BG[c.tone], f = (t) => esc(renderText(t, {...vars, name}).replace(/\s+([,!.])/g, '$1').trim());
    const pic = cardPic(c, config.img, origin, still, briefNamed(config, c.pic) ? namePic : null), title = f(c.title), txt = intro.replace(/font-size:15px;line-height:1\.6;color:#3d424d/g, 'font-size:16px;line-height:25px;color:#6b6b74'), long = txt.replace(/<[^>]*>/g, '').length > 260 || /<(ul|ol)\b/.test(txt);
    return `${top('@media (max-width:480px){.tt-o{padding:20px 12px 32px!important}.tt-p{padding:6px 18px 22px!important}.tt-h{font-size:26px!important;line-height:31px!important}.tt-n{padding-top:24px!important}}')}
<body style="margin:0;padding:0;background:${bg};color:#16161a;${font}"><div style="display:none;max-height:0;overflow:hidden;font-size:0;line-height:0;color:${bg}">${esc(name)}${txt ? ': ' + txt.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 110) : ''}</div>
<table width="100%" cellpadding="0" cellspacing="0" role="presentation" bgcolor="${bg}" style="background:${bg}"><tr><td class="tt-o" align="center" style="padding:32px 16px 44px">
<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="max-width:560px;${font}">
${brand ? `<tr><td align="center" style="padding:0 0 20px;font-size:17px;line-height:24px;font-weight:650;letter-spacing:-.2px;color:#16161a">${logo ? `<img src="${esc(logo)}" height="36" alt="${esc(brand)}" style="display:block;height:36px;width:auto;max-width:220px;border:0;margin:0 auto">` : esc(brand)}</td></tr>` : ''}
<tr><td bgcolor="#ffffff" style="background:#ffffff;border:1px solid #e9e8ee;border-radius:28px;box-shadow:0 18px 44px -18px rgba(22,22,26,.18)">
${pic}<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="text-align:left"><tr><td class="tt-p${pic ? '' : ' tt-n'}" style="padding:${pic ? 6 : 36}px 32px 28px">
${title ? `<h1 class="tt-h" style="margin:0 0 10px;font-size:31px;line-height:37px;font-weight:700;letter-spacing:-.8px;text-align:center;text-wrap:balance;color:#16161a">${title}</h1>` : ''}${txt ? `<div style="font-size:16px;line-height:25px;color:#6b6b74;text-align:${long ? 'left' : 'center;text-wrap:balance'}">${txt}</div>` : ''}
${!title && !txt ? '' : space(/<\/p>\s*$/.test(txt) ? 14 : 26)}${person}
${rest}
</td></tr></table></td></tr>
<tr><td align="center" style="padding:22px 16px 0;font-size:12.5px;line-height:19px;color:#6b6b74">${esc(when)}${foot ? `<br>${foot}` : ''}</td></tr>
</table></td></tr></table></body></html>`;
  }
  return `${top('')}
<body style="margin:0;padding:0;background:${dz.bg};color:#16161a;${font}"><table width="100%" cellpadding="0" cellspacing="0" role="presentation" bgcolor="${dz.bg}" style="background:${dz.bg}"><tr><td align="center" style="padding:24px 12px 32px">
<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="max-width:560px;text-align:left;${font}">
<tr><td style="padding:0 6px 14px"><table width="100%" cellpadding="0" cellspacing="0" role="presentation"><tr>${brand ? `<td style="font-size:14px;line-height:20px;font-weight:600;color:#16161a">${logo ? `<img src="${esc(logo)}" height="30" alt="${esc(brand)}" style="display:block;height:30px;border:0">` : esc(brand)}</td>` : ''}<td${brand ? ' align="right"' : ''} style="font-size:12.5px;line-height:20px;color:#65656e">${esc(when)}</td></tr></table></td></tr>
${intro ? `<tr><td style="padding:0 6px 6px">${intro}</td></tr>` : ''}
<tr><td bgcolor="#ffffff" style="${mailPanel(dz.bg)}">
${person}
${rest}
</td></tr>
${foot ? `<tr><td align="center" style="padding:20px 12px 0;font-size:12.5px;line-height:21px;color:#65656e">${foot}</td></tr>` : ''}
</table></td></tr></table></body></html>`;
}

export function renderAutomationEmail({config = {}, vars, kind, fields = [], funnel, origin, subject, feedback = false, art = feedback ? 'feedback' : 'anfrage'}) {
  const dz = mailDesign(config, funnel, false), p = dz.main, calm = kind === 'notify' && !HEX.test(config.design?.bg || ''); // Mail an den Betrieb: weißer Grund, kein Kasten
  if (calm) dz.bg = '#ffffff';
  const logo = assetUrl(funnel.theme?.logoImg, origin);
  const images = new Map();
  for (const page of funnel.pages || []) for (const block of page.blocks || []) {
    for (const option of block.props?.options || []) if (option.img) images.set(option.label, assetUrl(option.img, origin));
  }
  const key = kind === 'confirm' ? 'confirmBody' : 'body', plain = kindText(config.body, key, art);
  const introHtml = mailRender((config.html == null ? null : kindText(config.html, key, art)) ?? esc(plain).replace(/\n/g,'<br>'), vars, p, dz);
  if (config.fields === false) fields = [];
  if (kind === 'confirm') fields = fields.filter(f => !['email','tel'].includes(f.inputType) && f.type !== 'checkbox');
  const rows = fields.filter((f) => f.value && f.type !== 'signature').map((f) => {
    const first = String(f.value).split(', ')[0], img = images.get(first);
    return `<tr><td style="padding:10px 0;border-bottom:1px solid #eef0f3;color:#737985;font-size:13px;width:42%;vertical-align:top">${esc(f.label)}</td>
      <td style="padding:10px 0;border-bottom:1px solid #eef0f3;font-size:14px;color:#12141a;vertical-align:top">${img ? `<img src="${esc(img)}" width="44" height="44" style="border-radius:6px;object-fit:cover;vertical-align:middle;margin-right:8px" alt="">` : ''}${esc(f.value)}</td></tr>`;
  }).join('');
  const answerTable = rows ? `<table width="100%" cellpadding="0" cellspacing="0">${rows}</table>` : '';
  const total = (config.total ?? (config.fields !== false)) ? vars.total : '';
  const totalBlock = total ? `<div style="background:#f5f6f8;border-radius:8px;padding:12px 14px;font-size:14px;color:#3d424d">Gesamt: <b style="color:#12141a">${esc(total)}</b></div>` : '';
  const leadHtml = kind === 'notify' ? leadLinks(config, vars, art).map((x, i) => mailButton(x[0], x[1], dz, !i)).join('') : '';
  if (config.customLayout) {
    const slots = {nachricht_html:introHtml, antworten_html:answerTable, preis_html:totalBlock, lead_html:leadHtml};
    let layout = String(config.layoutHtml ?? '{{nachricht_html}}');
    // Buttons eingeschaltet, im eigenen Layout aber nicht eingebaut: ans Ende setzen, damit sie nicht fehlen
    if (leadHtml && !/\{\{\s*(lead_html|lead_link|gelesen_link)\b/.test(layout + (config.html ?? ''))) {
      const box = '<div style="padding:16px">{{lead_html}}</div>', at = layout.search(/<\/body>/i);
      layout = at < 0 ? layout + box : layout.slice(0, at) + box + layout.slice(at);
    }
    return layout.replace(/\{\{\s*([\w.-]+)\s*(?:\|([^}]*))?\}\}/g,
      (_, key, fallback) => Object.hasOwn(slots, key) ? slots[key] : esc(key === 'betreff' ? subject : (vars[key] || (fallback || '').trim())));
  }
  const layoutVars = {...vars, betreff:subject};
  const heading = renderText(config.headingText ?? '{{betreff}}', layoutVars);
  const footer = renderText(config.footerText ?? (kind === 'confirm' ? '{{funnel}}' : 'Gesendet mit TapTell'), layoutVars);
  const button = renderText(config.buttonText ?? 'Im Dashboard öffnen', layoutVars);
  return `<!doctype html><html><body style="margin:0;background:${dz.bg};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:${dz.bg};padding:32px 12px"><tr><td align="center">
  <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;${calm ? '' : 'border-radius:12px;overflow:hidden;border:1px solid #e6e8ec'}">
    ${calm ? '' : `<tr><td style="height:4px;background:${esc(p)}"></td></tr>`}
    <tr><td style="padding:28px 32px 8px">${logo && config.showLogo !== false ? `<img src="${esc(logo)}" height="36" alt="" style="display:block;margin-bottom:20px">` : ''}
      ${heading ? `<h1 style="margin:0 0 8px;font-size:20px;line-height:1.3;color:#12141a">${esc(heading)}</h1>` : ''}
      <div style="font-size:15px;line-height:1.6;color:#3d424d">${introHtml}</div></td></tr>
    ${answerTable ? `<tr><td style="padding:16px 32px 4px">${answerTable}</td></tr>` : ''}
    ${totalBlock ? `<tr><td style="padding:12px 32px 0">${totalBlock}</td></tr>` : ''}
    ${kind === 'notify' && (leadHtml || (button && vars.link)) ? `<tr><td style="padding:24px 32px 0">${leadHtml}${button && vars.link ? mailButton(vars.link, button, dz, !leadHtml) : ''}</td></tr>` : ''}
    ${footer ? `<tr><td style="padding:28px 32px;font-size:12px;color:#9aa0ab">${esc(footer)}</td></tr>` : ''}
  </table></td></tr></table></body></html>`;
}


/* ---------- Bestätigung als Karte mit bewegter Grafik (Format „bild“) ----------
   Zeichnungen: cfmArt in src/app/51-bestaetigung.js und src/grafiken.js, Bilder assets/mail/cf-<grafik>-<ton>.gif/.png (node src/mail-grafiken.mjs cf). Liste gleich halten. */
export const CF_GROUPS = [['', 'Allgemein'], ['bewerbung', 'Bewerbung'], ['konfig', 'Konfigurator'], ['feedback', 'Feedback']];
export const CF_ARTS = [['ok', 'Angekommen', ''], ['anruf', 'Wir melden uns', ''], ['termin', 'Termin', ''], ['danke', 'Dankeschön', ''],
  ['profil', 'Unterlagen', 'bewerbung'], ['stelle', 'Stelle', 'bewerbung'], ['gespraech', 'Kennenlernen', 'bewerbung'], ['vertrag', 'Vertrag', 'bewerbung'], ['team', 'Im Team', 'bewerbung'], ['karriere', 'Karriere', 'bewerbung'],
  ['farben', 'Farben', 'konfig'], ['masse', 'Maße', 'konfig'], ['regler', 'Regler', 'konfig'], ['bausteine', 'Bausteine', 'konfig'], ['preis', 'Preis', 'konfig'],
  ['sterne', 'Sterne', 'feedback'], ['smileys', 'Smileys', 'feedback'], ['daumen', 'Daumen hoch', 'feedback'], ['stimmen', 'Kundenstimmen', 'feedback'], ['skala', 'Skala', 'feedback']];
export const CF_TONES = [['lila', 'Lila', '#c9bfff'], ['blau', 'Blau', '#c3dcff'], ['gruen', 'Grün', '#bde9d8'], ['warm', 'Warm', '#ffd8ad'], ['grau', 'Grau', '#d6d6dc']];
const CF_BG = { lila: '#f3f2f7', blau: '#f0f3f8', gruen: '#f0f5f3', warm: '#f7f4f0', grau: '#f3f3f5' };
const CF_TEXT = {
  anfrage: { pic: 'ok', title: 'Alles angekommen', steps: ['Deine Anfrage ist bei uns', 'Wir sehen uns deine Angaben an', 'Wir melden uns bei dir'] },
  bewerbung: { pic: 'profil', title: 'Deine Bewerbung ist da', steps: ['Deine Bewerbung ist bei uns', 'Wir sehen uns alles in Ruhe an', 'Wir melden uns bei dir'] },
  // Danke statt Sterne: Fünf volle Sterne passen nicht zu einer schlechten Bewertung
  feedback: { pic: 'danke', title: 'Danke für dein Feedback', steps: [] },
  bericht: { pic: 'ok', title: 'Dein Bericht ist da', steps: [] },
};
// Farbton passend zur Funnel-Farbe
export function confirmTone(hex) {
  if (!HEX.test(hex || '')) return 'lila';
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), hi = Math.max(r, g, b), d = hi - Math.min(r, g, b);
  if (!hi || d / hi < .14 || hi < .1) return 'grau';
  const h = ((hi === r ? (g - b) / d : hi === g ? 2 + (b - r) / d : 4 + (r - g) / d) * 60 + 360) % 360;
  return h < 65 || h >= 340 ? 'warm' : h < 172 ? 'gruen' : h < 246 ? 'blau' : 'lila';
}
// Bild oben in der Karte: bewegt als GIF, Standbild für altes Outlook, für weniger Bewegung und in der Vorschau beim Tippen
// named = {gif, still}: fertige Adressen des Briefs mit Namen
function cardPic(c, img, origin, still, named) {
  const pic = `${assetUrl('/', origin).replace(/\/$/, '')}/assets/mail/cf-${c.pic}-${c.tone}`, own = c.pic === 'eigen' ? assetUrl(img, origin) : '', gif = named?.gif || pic + '.gif', png = named?.still || pic + '.png', im = 'width="560" alt="" style="display:block;width:100%;max-width:560px;height:auto;border:0;border-radius:27px 27px 0 0"';
  return c.pic === 'ohne' || (c.pic === 'eigen' && !own) ? '' : own ? `<img src="${esc(own)}" ${im}>` : still ? `<img src="${esc(png)}" ${im}>` : `<!--[if mso]><img src="${esc(png)}" ${im}><![endif]--><!--[if !mso]><!--><picture><source media="(prefers-reduced-motion: reduce)" srcset="${esc(png)}"><img src="${esc(gif)}" ${im}></picture><!--<![endif]-->`;
}
/* ---------- Mail an den Betrieb als Karte mit Animation (Format „brief“) ----------
   Der Brief aus dem Popup (src/app/52-neuer-eingang.js) als Bild, dazu alle Grafiken der Bestätigung. Zeichnung in src/mail-grafiken.mjs, der Name kommt nur auf Wunsch dazu (briefCard). */
export const NF_ARTS = [['brief', 'Brief mit Konfetti'], ['brief3', 'Konfettiregen'], ['brief2', 'Brief, ruhig']];
/* Name im Brief (Schalter „Name im Brief zeigen“, config.picName, Standard aus): gezeichnet in api/_brief.js, Adresse und Ablauf in api/brief.js.
   null = Brief ohne Namen: kein Name da oder der Betrieb kennzeichnet Bewerbungen als vertraulich (funnel.client_private). */
export const briefNamed = (config, pic) => config?.format === 'brief' && !!config.picName && NF_ARTS.some((x) => x[0] === pic);
export function briefCard(lead, funnel, art) {
  const n = String(lead?.name || '').replace(/\s+/g, ' ').trim().slice(0, 80), st = funnel?.avatar_style || '';
  if (!n || (funnel?.client_private && art === 'bewerbung')) return null;
  return { n, l: (interestOf(lead.data?.fields, funnel?.pages, art).join(', ') || funnel?.name || '').slice(0, 120), a: faceNo(String(lead.name)), st: st === 'people' || st === 'fotos' ? 'glass' : st, i: n.split(' ').slice(0, 2).map((x) => [...x][0] || '').join('').toUpperCase() };
}
/* ---------- Interesse: die ein bis zwei Antworten, die vor dem Anruf zählen (Listen im Dashboard, Popup, Brief) ----------
   Im Editor markierbar (props.inList), ohne Markierung nach Thema geordnet (Reihenfolge = Rang). */
const IN_MAX = 2;
const IN_NO = /plz|postleit|\b(ort|stadt|wohnort|adresse|stra(ss|ß)e)\b|kommentar|nachricht|kontaktwunsch|aufmerksam|erfahren über|erreich/i;
const IN_TOP = {
  anfrage:[/termin/i, /produkt|modell|leistung|material|interess|thema|projekt|anliegen|wunsch|ziel|erreichen|form|geb(ä|ae)ude|haus|raum|angebot|behandlung/i, /gr(ö|oe)(ß|ss)e|fl(ä|ae)che|menge|anzahl|personen|verbrauch|budget|wie viele|l(ä|ae)nge|breite/i, /wann|zeitraum|start|beginn|losgehen/i],
  bewerbung:[/stelle|position|t(ä|ae)tigkeit|beruf|bereich|job/i, /ausbildung|qualifikation|abschluss|gelernt/i, /erfahrung/i, /wann|start|beginn|eintritt/i, /f(ü|ue)hrerschein/i]
};
export function inCan(type, p, key) { return ['choice', 'slider', 'calendar', 'input'].includes(type) && !(type === 'input' && (p.inputType === 'email' || p.inputType === 'tel' || /name/i.test(key || ''))); }
// Zahl, Ja oder Nein sagt ohne die Frage nichts
function inTxt(x) {
  const v = String(x.value).trim(), l = String(x.label || '').replace(/[?:*]+\s*$/, '').trim();
  return /^([\d.,]+|ja|nein|vielleicht|egal)$/i.test(v) && l && l !== v ? l + ': ' + v : v;
}
export function interestOf(fields, pages, art) {
  const mk = {}; for (const pg of pages || []) for (const b of pg.blocks || []) if (b.props?.inList) mk[b.props.key || b.id] = 1;
  let fs = (fields || []).filter((x) => x.value && inCan(x.type, x, x.key)), pick = fs.filter((x) => mk[x.key]);
  if (!pick.length) {
    const used = {}; fs = fs.filter((x) => !IN_NO.test(x.key + ' ' + x.label) && x.inputType !== 'textarea');
    IN_TOP[art === 'bewerbung' ? 'bewerbung' : 'anfrage'].forEach((re, i) => { const hit = fs.find((x) => used[x.key] == null && (re.test(x.key + ' ' + x.label) || (!i && x.type === 'calendar'))); if (hit) used[hit.key] = i; });
    // danach übrige Auswahlfragen in der Reihenfolge des Funnels
    const rank = (x) => used[x.key] ?? (/^(ja|nein)$/i.test(x.value) ? 40 : x.type === 'choice' ? 20 : 30);
    pick = fs.map((x, i) => [rank(x), i, x]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]);
  }
  return pick.slice(0, IN_MAX).map(inTxt);
}
const NF_TITLE = { anfrage: 'Neue Anfrage', bewerbung: 'Neue Bewerbung', feedback: 'Neues Feedback', bericht: 'Neuer Bericht' };
// Bewertung höchstens 3 von 5 (oder 60 %): kein Konfetti
const poorRating = (fields) => (fields || []).some((x) => { const m = x.type === 'rating' && /([\d.,]+)\s*(?:\/|von)\s*(\d+)/.exec(String(x.value ?? '')); return m && +m[1].replace(',', '.') / +m[2] <= .6; });
export function notifyOpts(config, funnel, art, fields) {
  const c = config || {}, std = art === 'feedback' || art === 'bericht' ? 'brief2' : 'brief';
  let pic = c.pic === 'ohne' || (c.pic === 'eigen' && c.img) || [...NF_ARTS, ...CF_ARTS].some((x) => x[0] === c.pic) ? c.pic : std;
  if (/^brief3?$/.test(pic) && poorRating(fields)) pic = 'brief2';
  return { pic, tone: CF_TONES.some((x) => x[0] === c.tone) ? c.tone : confirmTone(funnel?.theme?.primary), title: c.title ?? NF_TITLE[art] ?? NF_TITLE.anfrage };
}
// Eingestellte Werte samt Vorgaben je Funnel-Art, für Mail und Dashboard gleich
export function confirmOpts(config, funnel, art) {
  const c = config || {}, w = CF_TEXT[art] || CF_TEXT.anfrage, pic = c.pic === 'ohne' || (c.pic === 'eigen' && c.img) || CF_ARTS.some((x) => x[0] === c.pic) ? c.pic : w.pic;
  const fields = c.fields ?? art === 'anfrage';
  return { pic, tone: CF_TONES.some((x) => x[0] === c.tone) ? c.tone : confirmTone(funnel?.theme?.primary), title: c.title ?? w.title, hi: c.hi ?? 'Hallo {{vorname}},', steps: Array.isArray(c.steps) ? c.steps.slice(0, 3).map((s) => String(s ?? '').slice(0, 90)) : w.steps, stepsOn: c.stepsOn ?? w.steps.length > 0, fields, total: c.total ?? fields };
}
/* Absender der Bestätigung. own = Domain des Betriebs ist bestätigt (clients.data.sender), sonst steht nur sein Name vor der TapTell-Adresse.
   Antworten gehen nie an TapTell, solange es irgendeine Adresse des Betriebs gibt. */
const MAIL = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/;
const FREE = /^(gmail|googlemail|gmx|web|t-online|outlook|hotmail|live|icloud|me|yahoo|aol|freenet|posteo|mailbox|proton|protonmail|arcor|online|1und1)\.[a-z.]+$/i;
export function senderError(from) {
  const d = String(from || '').split('@')[1] || '';
  return !MAIL.test(from || '') ? 'Bitte eine gültige Adresse eintragen, zum Beispiel info@firma.de' : FREE.test(d) ? `Mit ${d} geht das nicht, der Betrieb braucht eine eigene Domain.` : /(^|\.)taptell\.de$/i.test(d) ? 'Das ist die Adresse von TapTell.' : null;
}
export function confirmSender(client, config, login = '') {
  const d = client?.data || {}, s = d.sender || {}, first = (x) => String(x || '').split(/[\s,;]+/).find((y) => MAIL.test(y)) || '';
  const name = String(s.name || client?.name || '').replace(s.name ? /$^/ : /\s*\([^)]*\)/g, '').replace(/["<>\\\r\n]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
  const own = s.status === 'verified' && !senderError(s.from);
  return { name, own, from: own ? s.from : '', reply: first(config?.replyTo) || (own ? s.from : '') || first(client?.contact) || first(login),
    addr: [d.street, [d.zip, d.city].filter(Boolean).join(' ')].filter((x) => String(x || '').trim()).join(', '), phone: String(d.phone || '').trim(), web: /^(https?:\/\/)?[\w-]+(\.[\w-]+)+([/?#]\S*)?$/i.test(String(d.website || '').trim()) ? String(d.website).trim() : '' };
}
export function renderConfirmCard({ config = {}, vars, fields = [], funnel, origin, subject, art = 'anfrage', sender = {}, still = false }) {
  const c = confirmOpts(config, funnel, art), o = assetUrl('/', origin).replace(/\/$/, ''), dz = mailDesign(config, funnel, true), bg = c.pic === 'ohne' || c.pic === 'eigen' ? CF_BG.grau : CF_BG[c.tone];
  const FONT = "font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif", f = (s) => esc(renderText(s, vars).replace(/\s+([,!.])/g, '$1').trim()), sm = 'font-size:13px;line-height:21px;color:#6b6b74';
  const top = cardPic(c, config.img, origin, still);
  const plain = kindText(config.body, 'confirmBody', art), msg = mailRender((config.html == null ? null : kindText(config.html, 'confirmBody', art)) ?? `<p>${esc(plain).replace(/\n/g, '<br>')}</p>`, vars, dz.main, dz).replace(/font-size:15px;line-height:1\.6;color:#3d424d/g, 'font-size:16px;line-height:25px;color:#6b6b74');
  const long = msg.replace(/<[^>]*>/g, '').length > 260 || /<(ul|ol)\b/.test(msg), al = long ? 'left' : 'center';
  const steps = c.stepsOn ? c.steps.map(f).filter(Boolean) : [];
  const stepHtml = steps.length ? `<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-top:22px;border-top:1px solid #ececef"><tr><td style="padding-top:16px">${steps.map((s, i) => `<table width="100%" cellpadding="0" cellspacing="0" role="presentation"><tr><td width="38" style="width:38px;padding:7px 0;vertical-align:top">${i ? `<table cellpadding="0" cellspacing="0" role="presentation"><tr><td width="24" height="24" align="center" bgcolor="#f1f1f4" style="width:24px;height:24px;background:#f1f1f4;border-radius:12px;font-size:13px;line-height:24px;font-weight:600;color:#52525b">${i + 1}</td></tr></table>` : `<img src="${o}/assets/mail/st-gewonnen.png" width="24" height="24" alt="" style="display:block;border:0;width:24px;height:24px">`}</td><td style="padding:7px 0;font-size:16px;line-height:24px;color:#2b2b31">${s}</td></tr></table>`).join('')}</td></tr></table>` : '';
  const rows = c.fields ? fields.filter((x) => x.value && x.type !== 'signature' && x.type !== 'checkbox' && !['email', 'tel'].includes(x.inputType)).map((x) => `<tr><td style="padding:10px 12px 10px 0;border-bottom:1px solid #f0f0f3;font-size:14px;line-height:20px;color:#6b6b74;width:42%;vertical-align:top">${esc(x.label)}</td><td style="padding:10px 0;border-bottom:1px solid #f0f0f3;font-size:14px;line-height:20px;color:#16161a;vertical-align:top;word-break:break-word">${esc(x.value)}</td></tr>`).join('') : '';
  const total = c.total && vars.total ? `<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-top:14px"><tr><td style="font-size:15px;line-height:22px;color:#6b6b74">Gesamt</td><td align="right" style="font-size:18px;line-height:24px;font-weight:700;color:#16161a">${esc(vars.total)}</td></tr></table>` : '';
  const answers = rows || total ? `<div style="margin-top:22px;border-top:1px solid #ececef;padding-top:18px"><p style="margin:0 0 4px;font-size:15px;line-height:22px;font-weight:650;color:#16161a">Deine Angaben</p>${rows ? `<table width="100%" cellpadding="0" cellspacing="0" role="presentation">${rows}</table>` : ''}${total}</div>` : '';
  const logo = config.showLogo === false ? '' : assetUrl(funnel.theme?.logoImg, origin), firm = sender.name || funnel.name || '';
  const web = sender.web ? (/^https?:/i.test(sender.web) ? sender.web : 'https://' + sender.web) : '', link = (h, t) => `<a href="${esc(h)}" style="color:#6b6b74;text-decoration:none">${esc(t)}</a>`;
  const card = config.addr === false ? [] : [sender.addr && esc(sender.addr), [sender.phone && link('tel:' + sender.phone.replace(/[^\d+]/g, ''), sender.phone), web && link(web, web.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, ''))].filter(Boolean).join(' &nbsp;·&nbsp; ')].filter(Boolean);
  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only"><title>${esc(subject)}</title><style>@font-face{font-family:Inter;src:url(${o}/assets/fonts/inter-latin-var.woff2) format('woff2');font-weight:100 900}@media (max-width:480px){.tt-o{padding:20px 12px 32px!important}.tt-p{padding:6px 22px 26px!important}.tt-h{font-size:26px!important;line-height:31px!important}.tt-n{padding-top:24px!important}}</style></head>
<body style="margin:0;padding:0;background:${bg};color:#16161a;${FONT}"><div style="display:none;max-height:0;overflow:hidden;font-size:0;line-height:0;color:${bg}">${msg.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 140)}</div>
<table width="100%" cellpadding="0" cellspacing="0" role="presentation" bgcolor="${bg}" style="background:${bg}"><tr><td class="tt-o" align="center" style="padding:32px 16px 44px">
<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="max-width:560px;${FONT}">
<tr><td align="center" style="padding:0 0 20px;font-size:17px;line-height:24px;font-weight:650;letter-spacing:-.2px;color:#16161a">${logo ? `<img src="${esc(logo)}" height="36" alt="${esc(firm)}" style="display:block;height:36px;width:auto;max-width:220px;border:0;margin:0 auto">` : esc(firm)}</td></tr>
<tr><td bgcolor="#ffffff" style="background:#ffffff;border:1px solid #e9e8ee;border-radius:28px;box-shadow:0 18px 44px -18px rgba(22,22,26,.18)">
${top}<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="text-align:left"><tr><td class="tt-p${top ? '' : ' tt-n'}" style="padding:${top ? 6 : 36}px 40px 36px">
${c.title ? `<h1 class="tt-h" style="margin:0 0 14px;font-size:31px;line-height:37px;font-weight:700;letter-spacing:-.8px;text-align:center;text-wrap:balance;color:#16161a">${f(c.title)}</h1>` : ''}
<div style="text-align:${al};${long ? '' : 'text-wrap:balance'}">${c.hi ? `<p style="margin:0 0 4px;font-size:16px;line-height:25px;color:#6b6b74">${f(c.hi)}</p>` : ''}${msg}</div>${stepHtml}${answers}</td></tr></table></td></tr>
<tr><td align="center" style="padding:26px 16px 0;${sm}">${sender.reply ? 'Fragen? Antworte einfach auf diese Mail.<br>' : ''}<b style="font-weight:600;color:#16161a;font-size:15px;line-height:28px">${esc(firm)}</b>${card.map((x) => '<br>' + x).join('')}</td></tr>
${sender.own || !sender.name ? '' : `<tr><td align="center" style="padding:16px 16px 0;font-size:12px;line-height:18px;color:#75757f">Versendet über TapTell im Auftrag von ${esc(sender.name)}</td></tr>`}
</table></td></tr></table></body></html>`;
}

export function automationMessage(options) {
  const config = options.config || {}, art = options.art || (options.feedback ? 'feedback' : 'anfrage');
  options = {...options, art};
  if (config.format === 'plain') {
    const body = kindText(config.plainBody ?? config.body ?? '', options.kind === 'confirm' ? 'confirmBody' : 'body', art), links = options.kind === 'notify' && !/\{\{\s*(lead_link|gelesen_link)\b/.test(body) ? leadLinks(config, options.vars, art) : [];
    return {text:renderText(body, options.vars) + links.map((x) => `\n\n${x[1]}:\n${x[0]}`).join('')};
  }
  if (config.format === 'bild' && options.kind === 'confirm') return {html:renderConfirmCard(options)};
  return {html:leadCardFmt(config) && options.kind === 'notify' ? renderLeadCard(options) : renderAutomationEmail(options)};
}

/* ---------- Nachfassen: „Wie ist der Stand?“ (supabase/nachfassen.sql) ----------
   Eine Mail mit einer oder mehreren offenen Anfragen; jeder Knopf öffnet die Anfrage-Seite ohne Login (src/lead/lead.js).
   Zahlen gleich halten mit follow_days / follow_claim in supabase/nachfassen.sql. */
export const FOLLOW_DEFAULTS = {on:false, from:'', old:false, to:'', days:{neu:1, kontaktiert:3, angebot:7}, max:3, hour:8, weekdays:true, digest:true,
  subjectOne:'Wie steht es mit {{name}}?', subjectMany:'{{anzahl}} {{art}} warten auf ein Update', body:'Tippe einfach auf den aktuellen Stand. Du brauchst keinen Login.',
  later:3, contact:true, note:true, miss:true, showLogo:true, footerText:'Gesendet mit TapTell'};
export function followConfig(c) {
  const o = {...FOLLOW_DEFAULTS, ...(c || {})}; o.days = {...FOLLOW_DEFAULTS.days, ...((c || {}).days || {})};
  for (const k of ['subjectOne', 'subjectMany']) if (!String(o[k] ?? '').trim()) o[k] = FOLLOW_DEFAULTS[k];
  return o;
}
const FOLLOW_ART = {anfrage:'Anfragen', bewerbung:'Bewerbungen', bericht:'Berichte'};
// items: [{lead, funnel, art, days, token}] · client: Name des Kunden · adminCopy: Postfach des Admins, Öffnen markiert dort nicht als gelesen
export function followMail({config, items, client = '', origin, adminCopy = false}) {
  const c = followConfig(config), first = items[0], many = items.length > 1, funnel = first.funnel || {}, dz = mailDesign(c, funnel, true);
  let home = 'https://taptell.de'; try { home = new URL(origin).origin; } catch { /* Standard-Adresse */ }
  const who = (x) => x.lead.name || x.lead.email || 'Ohne Namen', arts = [...new Set(items.map((x) => x.art))];
  const vars = Object.assign(Object.create(null), {name:who(first), vorname:String(first.lead.name || '').split(' ')[0], funnel:funnel.name || '', kunde:client, anzahl:String(items.length), art:(arts.length === 1 && FOLLOW_ART[arts[0]]) || 'Eingänge', tage:String(first.days || 0)});
  const subject = renderText(many ? c.subjectMany : c.subjectOne, vars).replace(/\s+/g, ' ').trim();
  const icon = (file, w) => `<img src="${esc(home)}/assets/mail/${file}.png" width="${w}" height="${w}" alt="" style="border:0;width:${w}px;height:${w}px;vertical-align:middle">`;
  const font = "font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif", r = Math.min(dz.radius, 13), gap = '<td style="width:8px;font-size:0;line-height:0">&nbsp;</td>';
  const card = (x) => {
    const W = mailWords(x.art), S = leadStages(x.art, x.funnel), l = x.lead, now = l.status || 'neu', link = `${home}/lead#${x.token}`, cur = (S.status.find((s) => s[0] === now) || S.status[0])[1];
    const phone = String(l.phone || '').replace(/[^\d+]/g, ''), wa = phone[0] === '+' ? phone.slice(1) : phone.startsWith('00') ? phone.slice(2) : phone[0] === '0' ? '49' + phone.slice(1) : phone;
    const acts = c.contact === false ? [] : [phone && ['Anrufen', `tel:${phone}`, 'tel'], phone && ['WhatsApp', `https://wa.me/${wa}`, 'wa'], l.email && ['E-Mail', `mailto:${l.email}`, 'mail']].filter(Boolean);
    const pill = ([id, label]) => {
      const on = id === now, box = `display:inline-block;margin:0 6px 6px 0;padding:10px 13px 10px 11px;border:1px ${on ? 'solid #f4f4f5' : 'dashed #d4d4d8'};border-radius:${r}px;font-size:13px;line-height:18px;font-weight:${on ? 600 : 500};${on ? 'background:#f4f4f5;color:#16161a' : 'background:#ffffff;color:#65656e'};text-decoration:none;white-space:nowrap`, body = `${icon(`st-${id}${on ? '-an' : ''}`, 16)}&nbsp; ${esc(label)}`;
      return on ? `<span style="${box}">${body}</span>` : `<a href="${esc(`${link}.s-${id}`)}" style="${box}">${body}</a>`;
    };
    const later = Math.min(60, Math.max(1, Math.round(+c.later) || 0)), more = [c.miss !== false && ['Nicht erreicht', '.r'], c.note !== false && ['Notiz hinzufügen', '.n'], +c.later > 0 && [later === 1 ? 'Morgen erinnern' : `In ${later} Tagen erinnern`, `.z${later}`]].filter(Boolean);
    // Letzte Nachfrage: Wer sich nie gemeldet hat, lässt sich mit einem Tipp abschließen
    const ending = x.last ? `<div style="padding-top:8px;font-size:13px;line-height:20px;color:#65656e">Das ist die letzte Erinnerung zu dieser ${x.art === 'bewerbung' ? 'Bewerbung' : 'Anfrage'}.${now !== 'neu' && S.reasons.includes('Keine Antwort') ? ` Nichts mehr gehört? <a href="${esc(link + '.v')}" style="color:#16161a;font-weight:500;text-decoration:underline">Als „Keine Antwort“ abschließen</a>` : ''}</div>` : '';
    const since = x.days > 1 ? `seit ${x.days} Tagen` : x.days === 1 ? 'seit gestern' : 'seit heute', total = +l.total ? money(+l.total, x.funnel?.settings?.currency) : '';
    const [b, col, br] = dz.solid;
    return `<tr><td bgcolor="#ffffff" style="${mailPanel(dz.bg)}">
<table width="100%" cellpadding="0" cellspacing="0" role="presentation"><tr><td><div style="font-size:18px;line-height:24px;font-weight:700;letter-spacing:-.3px;color:#16161a;word-break:break-word">${esc(who(x))}</div><div style="font-size:13px;line-height:19px;color:#65656e">${esc(x.funnel?.name || '')}</div></td>${total ? `<td align="right" style="padding-left:10px;font-size:15px;font-weight:600;color:#16161a;white-space:nowrap;vertical-align:top">${esc(total)}</td>` : ''}</tr></table>
${acts.length ? `<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-top:14px;table-layout:fixed"><tr>${acts.map(([label, href, ic]) => `<td align="center" bgcolor="#f4f4f5" style="background:#f4f4f5;border-radius:14px"><a href="${esc(href)}" style="display:block;padding:11px 4px 10px;font-size:12.5px;line-height:18px;font-weight:500;color:#16161a;text-decoration:none">${icon(ic, 20)}<br>${label}</a></td>`).join(gap)}</tr></table>` : ''}
<div style="padding:18px 0 8px;font-size:12.5px;line-height:18px;color:#65656e">Aktuell „${esc(cur)}“, ${now !== 'neu' && !l.stage_at ? 'eingegangen ' + since.replace('seit gestern', 'gestern').replace('seit heute', 'heute').replace('seit', 'vor') : since}. Was ist der Stand?</div>
<div style="font-size:0;line-height:0">${S.status.map(pill).join('')}</div>
${ending}${more.length ? `<div style="padding-top:10px;font-size:13px;line-height:26px">${more.map(([label, end]) => `<a href="${esc(link + end)}" style="color:#16161a;font-weight:500;text-decoration:underline;white-space:nowrap">${esc(label)}</a>`).join('<span style="color:#d4d4d8">&nbsp; · &nbsp;</span>')}</div>` : ''}
<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-top:14px"><tr><td align="center" bgcolor="${b}" style="background:${b};border:1.5px solid ${br};border-radius:${dz.radius}px"><a href="${esc(link + (adminCopy ? '.a' : ''))}" style="display:block;padding:13px 10px;font-size:15px;line-height:20px;font-weight:600;color:${col};text-decoration:none">${esc(W.open)}</a></td></tr></table>
</td></tr>`;
  };
  const logo = c.showLogo !== false ? assetUrl(funnel.theme?.logoImg, origin) : '', brand = client || funnel.theme?.logoText || funnel.name || '';
  const intro = esc(renderText(c.body, vars)).replace(/\n/g, '<br>'), footer = renderText(c.footerText, vars);
  const html = `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only"><title>${esc(subject)}</title><style>@font-face{font-family:Inter;src:url(${esc(home)}/assets/fonts/inter-latin-var.woff2) format('woff2');font-weight:100 900}</style></head>
<body style="margin:0;padding:0;background:${dz.bg};color:#16161a;${font}"><table width="100%" cellpadding="0" cellspacing="0" role="presentation" bgcolor="${dz.bg}" style="background:${dz.bg}"><tr><td align="center" style="padding:24px 12px 32px">
<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="max-width:560px;text-align:left;${font}">
<tr><td style="padding:0 6px 14px;font-size:14px;line-height:20px;font-weight:600;color:#16161a">${logo ? `<img src="${esc(logo)}" height="30" alt="${esc(brand)}" style="display:block;height:30px;border:0">` : esc(brand)}</td></tr>
<tr><td style="padding:0 6px 16px"><div style="font-size:20px;line-height:26px;font-weight:700;letter-spacing:-.3px;color:#16161a">${esc(subject)}</div>${intro ? `<div style="padding-top:6px;font-size:14px;line-height:21px;color:#65656e">${intro}</div>` : ''}</td></tr>
${items.map(card).join('<tr><td style="height:12px;font-size:0;line-height:0">&nbsp;</td></tr>')}
${footer ? `<tr><td align="center" style="padding:18px 12px 0;font-size:12px;line-height:18px;color:#65656e">${esc(footer)}</td></tr>` : ''}
</table></td></tr></table></body></html>`;
  return {subject, html};
}
// Beispiele für Vorschau und Testmail: gesammelt zwei Anfragen, einzeln eine
export function followSamples(funnels, kindOf, config) {
  const f = funnels[0], g = funnels[1] || f, c = followConfig(config), d = (s) => +c.days[s] || 1, a = {...sampleLead(f), status:'kontaktiert', stage_at:'x'};
  const tok = (x) => (kindOf(x) === 'bewerbung' ? 'demo-b' : 'demo');
  const one = [{lead:a, funnel:f, art:kindOf(f), days:d('kontaktiert'), token:tok(f)}];
  return c.digest === false ? one : one.concat([{lead:{...sampleLead(g), name:'Erika Beispiel', email:'erika@beispiel.de', status:'neu'}, funnel:g, art:kindOf(g), days:d('neu'), token:tok(g)}]);
}
