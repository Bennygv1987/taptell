// Mitteilung an den Admin zu einer neuen Reklamation in TapTell Leads (Ticket).
// Bewusst ohne Name und Telefonnummer des Interessenten: die stehen erst nach der Anmeldung im Ticket.
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const money = (c) => (Number(c || 0) / 100).toLocaleString('de-DE', { style: 'currency', currency: 'EUR', minimumFractionDigits: c % 100 ? 2 : 0 });
const when = (t) => new Date(t).toLocaleString('de-DE', { timeZone: 'Europe/Berlin', weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

// Auffällig ab 5 Käufen und 30 % Erstattungen. Gleiche Grenze wie in src/markt/markt.js (ein Test vergleicht beide)
export const suspicious = (t) => t.bought >= 5 && t.refunded / t.bought >= 0.3;
export const ticketUrl = (t, origin) => `${origin}/leads#ticket=${t.id}`;

export function ticketPush(t) {
  return { title: `Ticket ${t.ticket}: Guthaben zurück?`, body: [t.client, t.reason, money(t.price), suspicious(t) ? 'auffällig viele Erstattungen' : ''].filter(Boolean).join(' · '),
    url: `/leads#ticket=${t.id}`, ticket: t.id, tag: `ticket-${t.id}`, ts: Date.now() };
}

export function ticketMail(t, origin) {
  const calls = (t.attempts ?? []).filter((a) => a.kind === 'call'), mails = (t.attempts ?? []).filter((a) => a.kind === 'email');
  const rows = [['Käufer', t.client || 'Gelöschter Kunde'], ['Grund', t.reason], ['Betrag', money(t.price)], ['Lead', [t.branch, t.zip && 'PLZ ' + t.zip].filter(Boolean).join(', ')], ['Gekauft', when(t.bought_at)],
    ...(calls.length ? [['Anrufe', calls.map((a) => when(a.at) + (a.reached ? ' (erreicht)' : '')).join('\n')]] : []),
    ...(mails.length ? [['Mails', mails.map((a) => when(a.at) + (a.reached ? ' (Antwort erhalten)' : '')).join('\n')]] : []),
    ...(t.note && !/^(Anrufe|Mails) am /.test(t.note) ? [['Anmerkung', t.note]] : []),
    ['Bisher', `${t.refunded} von ${t.bought} Käufen erstattet`]];
  const html = `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;background:#f4f4f8;padding:28px 14px;font-family:-apple-system,'Segoe UI',Roboto,Arial,sans-serif;color:#17171f">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#fff;border-radius:18px"><tr><td style="padding:28px">
<p style="margin:0 0 6px;font-size:13px;color:#6b6b78">TapTell Leads, Ticket ${esc(t.ticket)}</p>
<h1 style="margin:0 0 18px;font-size:22px;line-height:1.25">${esc(t.client || 'Ein Käufer')} möchte ${esc(money(t.price))} zurück</h1>
${suspicious(t) ? '<p style="margin:0 0 18px;padding:12px 14px;border-radius:12px;background:#fff1e2;font-size:14px;line-height:1.5"><b>Genau hinschauen:</b> Dieser Käufer hat auffällig viele Erstattungen.</p>' : ''}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;line-height:1.5">${rows.map(([k, v]) => `<tr><td valign="top" style="padding:9px 16px 9px 0;color:#6b6b78;border-top:1px solid #ececf2;white-space:nowrap">${esc(k)}</td><td style="padding:9px 0;border-top:1px solid #ececf2">${esc(v).replace(/\n/g, '<br>')}</td></tr>`).join('')}</table>
<p style="margin:24px 0 0"><a href="${esc(ticketUrl(t, origin))}" style="display:inline-block;padding:13px 22px;border-radius:11px;background:#5b3df5;color:#fff;font-weight:600;font-size:15px;text-decoration:none">Ticket prüfen</a></p>
<p style="margin:16px 0 0;font-size:13px;line-height:1.5;color:#6b6b78">Dort kannst du beim Interessenten nachfragen und dann erstatten oder ablehnen.</p>
</td></tr></table></td></tr></table></body></html>`;
  return { subject: `Ticket ${t.ticket}: ${t.client || 'Käufer'} möchte ${money(t.price)} zurück`, html };
}
