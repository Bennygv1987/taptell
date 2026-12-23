// Mails zum Direktkauf in TapTell Leads (supabase/leadmarkt-mail.sql): Angebot, Kaufbestätigung an den Käufer, Rechnungsdaten an den Admin.
// Gleiche Karte wie „Kartenansicht“ in automation-mail.mjs und die Seite src/lead/kauf.js. Das Angebot nennt nie Name, Telefon oder E-Mail des Interessenten.
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const money = (c) => (Number(c || 0) / 100).toLocaleString('de-DE', { style: 'currency', currency: 'EUR', minimumFractionDigits: c % 100 ? 2 : 0 });
const when = (t) => new Date(t).toLocaleString('de-DE', { timeZone: 'Europe/Berlin', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).replace(' um ', ', ') + ' Uhr';
const day = (d) => new Date(d + 'T12:00:00Z').toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
const clean = (s) => String(s ?? '').replace(/\{[^}]*\}|\*\*|==/g, '').trim();
export const TAX = { netto: 'zzgl. MwSt.', brutto: 'inkl. MwSt.', ohne: '' };
// Wie im Marktplatz (grade in src/markt/markt.js), nur ohne abwertendes Wort für schwache Leads
export const grade = (s) => (s >= 80 ? 'Sehr gut' : s >= 60 ? 'Gut' : 'Solide');
const priceText = (x) => [money(x.price), TAX[x.tax]].filter(Boolean).join(' ');
const FONT = "font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif";

const row = (k, v, i) => `<tr><td width="40%" style="${i ? 'border-top:1px solid #ececf0;' : ''}padding:11px 12px 11px 0;font-size:13px;line-height:20px;color:#65656e;vertical-align:top">${esc(k)}</td><td style="${i ? 'border-top:1px solid #ececf0;' : ''}padding:11px 0;font-size:14px;line-height:20px;font-weight:500;color:#16161a;vertical-align:top;word-break:break-word">${v}</td></tr>`;
const rows = (a) => `<table width="100%" cellpadding="0" cellspacing="0" role="presentation">${a.map((x, i) => row(x[0], x[1], i)).join('')}</table>`;
const h2 = (t) => `<div style="padding:22px 0 8px;font-size:12.5px;line-height:18px;font-weight:500;color:#65656e">${esc(t)}</div>`;
const button = (href, t) => `<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-top:18px"><tr><td align="center" bgcolor="#16161a" style="background:#16161a;border-radius:16px"><a href="${esc(href)}" style="display:block;padding:15px 10px;font-size:15px;line-height:20px;font-weight:600;color:#ffffff;text-decoration:none">${esc(t)}</a></td></tr></table>`;
const icon = (o, f, w) => `<img src="${esc(o)}/assets/mail/${f}.png" width="${w}" height="${w}" alt="" style="border:0;width:${w}px;height:${w}px;vertical-align:middle">`;
const head = (face, title, sub, right) => `<table width="100%" cellpadding="0" cellspacing="0" role="presentation"><tr><td width="46" style="width:46px"><div style="width:46px;height:46px;border-radius:23px;background:#f5f5f8;color:#16161a;text-align:center;font-size:16px;line-height:46px;font-weight:650">${face}</div></td>
<td style="padding-left:12px"><div style="font-size:19px;line-height:24px;font-weight:700;letter-spacing:-.3px;color:#16161a;word-break:break-word">${esc(title)}</div><div style="font-size:13px;line-height:19px;color:#65656e">${esc(sub)}</div></td>${right ? `<td align="right" style="padding-left:10px;font-size:15px;font-weight:600;color:#16161a;white-space:nowrap">${esc(right)}</td>` : ''}</tr></table>`;
const soft = (o, a) => a.length ? `<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-top:18px;table-layout:fixed"><tr>${a.map(([t, href, ic]) => `<td align="center" bgcolor="#f5f5f8" style="background:#f5f5f8;border-radius:14px"><a href="${esc(href)}" style="display:block;padding:11px 4px 10px;font-size:12.5px;line-height:18px;font-weight:500;color:#16161a;text-decoration:none">${icon(o, ic, 20)}<br>${t}</a></td>`).join('<td style="width:8px;font-size:0;line-height:0">&nbsp;</td>')}</tr></table>` : '';
const frame = (o, subject, date, intro, card, foot) => `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only"><title>${esc(subject)}</title><style>@font-face{font-family:Inter;src:url(${esc(o)}/assets/fonts/inter-latin-var.woff2) format('woff2');font-weight:100 900}</style></head>
<body style="margin:0;padding:0;background:#f5f5f7;color:#16161a;${FONT}"><table width="100%" cellpadding="0" cellspacing="0" role="presentation" bgcolor="#f5f5f7" style="background:#f5f5f7"><tr><td align="center" style="padding:24px 12px 32px">
<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="max-width:560px;text-align:left;${FONT}">
<tr><td style="padding:0 6px 14px"><table width="100%" cellpadding="0" cellspacing="0" role="presentation"><tr><td style="font-size:14px;line-height:20px;font-weight:600;color:#16161a">TapTell Leads</td><td align="right" style="font-size:12.5px;line-height:20px;color:#65656e">${esc(date)}</td></tr></table></td></tr>
${intro ? `<tr><td style="padding:0 6px 16px;font-size:15px;line-height:23px;color:#16161a">${intro}</td></tr>` : ''}
<tr><td bgcolor="#ffffff" style="background:#ffffff;border-radius:24px;padding:22px 20px 18px;box-shadow:0 1px 2px rgba(20,20,30,.05),0 14px 36px -18px rgba(20,20,30,.2)">${card}</td></tr>
<tr><td align="center" style="padding:18px 12px 0;font-size:12px;line-height:19px;color:#65656e">${foot}</td></tr>
</table></td></tr></table></body></html>`;
const legal = (o) => `<a href="${esc(o)}/impressum" style="color:#65656e">Impressum</a> &nbsp;·&nbsp; <a href="${esc(o)}/datenschutz" style="color:#65656e">Datenschutz</a>`;
const digits = (p) => String(p || '').replace(/[^\d+]/g, '');
const wa = (p) => { const d = digits(p); return 'https://wa.me/' + (d[0] === '+' ? d.slice(1) : d.startsWith('00') ? d.slice(2) : d[0] === '0' ? '49' + d.slice(1) : d); };
const where = (zip, place) => (place ? `Raum ${place}` : `PLZ ${String(zip).slice(0, 3)}..`);

export function dealMail({ offer, to, place, origin, token }) {
  const link = `${origin}/lead-angebot#${token}`, ways = [offer.phone && 'Telefon', offer.email && 'E-Mail'].filter(Boolean).join(' und ');
  const facts = [['Qualität', esc(`${grade(offer.score)}, ${offer.score} von 100`)], ['Käufer', offer.max === 1 ? 'Nur einer, exklusiv' : esc(`Höchstens ${offer.max}`)], ...(ways ? [['Kontakt', esc(ways) + (offer.phone_ok ? ', Nummer bestätigt' : '')]] : []),
    ...(offer.event ? [['Termin', esc(day(offer.event))]] : []), ...(offer.callback ? [['Erreichbar', esc(offer.callback)]] : []), ['Gültig bis', esc(when(offer.expires_at))]];
  const ans = (offer.fields ?? []).map((f) => [clean(f.label), f.locked ? '<span style="color:#a1a1aa;font-weight:400">Nach dem Freischalten</span>' : esc(f.value).replace(/\n/g, '<br>')]);
  const subject = `Neuer Lead: ${offer.branch}, ${where(offer.zip, place)}`.replace(/\s+/g, ' ');
  return { subject, html: frame(origin, subject, when(offer.created_at), `Hallo${to.person ? ' ' + esc(to.person) : ''}, dieser Lead könnte zu ${esc(to.company)} passen. Wer zuerst freischaltet, bekommt ihn.`,
    head(icon(origin, 'lock', 20), offer.branch, where(offer.zip, place), money(offer.price)) + button(link, 'Lead ansehen')
    + `<div style="padding-top:8px;text-align:center;font-size:12.5px;line-height:18px;color:#65656e">${esc(priceText(offer))}, bequem auf Rechnung</div>` + h2('Auf einen Blick') + rows(facts) + (ans.length ? h2('Antworten') + rows(ans) : ''),
    `Du bekommst diese Mail, weil ${esc(to.company)} Lead-Angeboten zugestimmt hat.<br><a href="${esc(link)}.ab" style="color:#65656e">Keine Angebote mehr</a> &nbsp;·&nbsp; ${legal(origin)}`) };
}

const contactRows = (s) => [['Name', esc(s.contact.name || 'Nicht angegeben')], ...(s.contact.phone ? [['Telefon', `<a href="tel:${esc(digits(s.contact.phone))}" style="color:#16161a">${esc(s.contact.phone)}</a>`]] : []), ...(s.contact.email ? [['E-Mail', `<a href="mailto:${esc(s.contact.email)}" style="color:#16161a">${esc(s.contact.email)}</a>`]] : [])];
const initials = (n) => esc(String(n || '?').trim().split(/\s+/).slice(0, 2).map((w) => [...w][0] || '').join('').toUpperCase());

export function dealBuyerMail({ sale: s, place, origin }) {
  const c = s.contact, name = c.name || c.email || 'Ohne Namen', subject = `Freigeschaltet: ${name}`.replace(/\s+/g, ' ');
  const known = [c.name, c.phone, c.email].filter(Boolean).map((v) => String(v).trim()), ans = (s.fields ?? []).filter((f) => !known.includes(String(f.value).trim())).map((f) => [clean(f.label), esc(f.value).replace(/\n/g, '<br>')]);
  const acts = [...(c.phone ? [['Anrufen', `tel:${digits(c.phone)}`, 'tel'], ['WhatsApp', wa(c.phone), 'wa']] : []), ...(c.email ? [['E-Mail', `mailto:${c.email}`, 'mail']] : [])];
  return { subject, html: frame(origin, subject, when(s.bought_at), 'Der Lead gehört dir. Melde dich am besten gleich, dann erinnert sich die Person noch gut an ihre Anfrage.',
    head(initials(name), name, `${s.branch}, ${where(s.zip, place)}`, money(s.price)) + soft(origin, acts) + h2('Kontakt') + rows(contactRows(s)) + (ans.length ? h2('Antworten') + rows(ans) : '')
    + h2('Rechnung') + rows([['Betrag', esc(priceText(s))], ['Geht an', [s.buyer.company, s.buyer.person, s.buyer.street, `${s.buyer.zip} ${s.buyer.city}`].filter(Boolean).map(esc).join('<br>')]]),
    `Die Rechnung kommt separat. Stimmt etwas nicht? Antworte einfach auf diese Mail.<br>Die Daten bitte nur für diese Anfrage verwenden.<br>${legal(origin)}`) };
}

export const dealUrl = (s, origin) => `${origin}/leads#kauf=${s.id}`;
export function dealAdminMail({ sale: s, place, origin }) {
  const b = s.buyer, subject = `Verkauft: ${b.company} hat für ${money(s.price)} gekauft`.replace(/\s+/g, ' ');
  return { subject, html: frame(origin, subject, when(s.bought_at), '', head(initials(b.company), b.company, `${s.branch}, ${where(s.zip, place)}`, money(s.price)) + button(dealUrl(s, origin), 'Rechnung vorbereiten')
    + h2('Rechnung an') + rows([['Firma', esc(b.company)], ...(b.person ? [['Ansprechpartner', esc(b.person)]] : []), ['Anschrift', `${esc(b.street)}<br>${esc(b.zip)} ${esc(b.city)}`], ...(b.vat ? [['USt-IdNr.', esc(b.vat)]] : []), ['E-Mail', esc(b.email)], ['Betrag', esc(priceText(s))]])
    + h2('Gekaufter Lead') + rows(contactRows(s)), 'Der Käufer hat die Kontaktdaten schon bekommen.') };
}
export function dealPush(s) {
  return { title: `Lead verkauft: ${money(s.price)}`, body: [s.buyer.company, s.branch, 'Rechnung offen'].filter(Boolean).join(' · '), url: `/leads#kauf=${s.id}`, tag: `kauf-${s.id}`, ts: Date.now() };
}
