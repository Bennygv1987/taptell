// Monatsbericht für Kunden: Zahlen und E-Mail. Gemeinsam genutzt von lead-notify (Versand) und Dashboard (Vorschau).
const escR = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// gleiche Einteilung wie fKind() im Dashboard
export function funnelKind(funnel) {
  const k0 = funnel.settings?.kind;
  if (['anfrage', 'feedback', 'bericht', 'bewerbung'].includes(k0)) return k0;
  const s = `${funnel.template ?? funnel.settings?.template ?? ''} ${funnel.name ?? ''}`.toLowerCase();
  if (/feedback|restaurant|bewertung|zufrieden|wie war/.test(s)) return 'feedback';
  if (/recruit|azubi|pflege|bewerb|job|karriere/.test(s)) return 'bewerbung';
  if (/montage|abnahme|bericht|protokoll/.test(s)) return 'bericht';
  if ((funnel.pages ?? []).some((p) => (p.blocks ?? []).some((b) => b.type === 'rating'))) return 'feedback';
  return 'anfrage';
}

// Monat als „2026-11“ nach deutscher Zeit
export function monthKey(ts) {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit' }).formatToParts(new Date(ts));
  return p.find((x) => x.type === 'year').value + '-' + p.find((x) => x.type === 'month').value;
}
export function monthBefore(key) { const [y, m] = key.split('-').map(Number); return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`; }
export function monthName(key) { const [y, m] = key.split('-').map(Number); return ['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'][m - 1] + ' ' + y; }

function starsOf(fields) {
  for (const x of fields) {
    if (x.type !== 'rating') continue;
    const m = String(x.value ?? '').match(/^\s*(\d+(?:[.,]\d+)?)\s*\/\s*(\d+)/);
    if (m && +m[2]) return Math.max(1, Math.min(5, parseFloat(m[1].replace(',', '.')) / +m[2] * 5));
  }
  return 0;
}
function picks(x, options) {
  const v = String(x.value ?? ''), hit = (options[x.key] ?? []).filter((t) => t && (', ' + v + ', ').includes(', ' + t + ', '));
  return hit.length && hit.join(', ').length === v.length ? hit : v.split(', ').filter(Boolean);
}
const top = (map, n) => [...map].sort((a, b) => b[1] - a[1]).slice(0, n);

// funnels: Zeilen aus „funnels“, leads: Zeilen aus „leads“ ({funnel_id, created_at, data:{fields}})
export function reportData({ funnels, leads, month }) {
  const kinds = {}, options = {};
  for (const f of funnels) {
    kinds[f.id] = funnelKind(f); options[f.id] = {};
    for (const p of f.pages ?? []) for (const b of p.blocks ?? []) if (b.type === 'choice' && b.props?.key) options[f.id][b.props.key] = (b.props.options ?? []).map((o) => o.label);
  }
  const prev = monthBefore(month), out = { month, name: monthName(month), prevName: monthName(prev), leads: 0, leadsPrev: 0, fb: 0, fbPrev: 0, avg: 0, avgPrev: 0, good: 0, lob: [], kritik: [], quotes: [] };
  let sum = 0, n = 0, sumP = 0, nP = 0, good = 0;
  const lob = new Map(), kritik = new Map(), quotes = [];
  for (const l of leads) {
    if (!kinds[l.funnel_id] || l.data?.test) continue;
    const k = monthKey(l.created_at); if (k !== month && k !== prev) continue;
    const now = k === month, fields = l.data?.fields ?? [];
    if (kinds[l.funnel_id] !== 'feedback') { now ? out.leads++ : out.leadsPrev++; continue; }
    const st = starsOf(fields);
    if (!now) { out.fbPrev++; if (st) { sumP += st; nP++; } continue; }
    out.fb++; if (st) { sum += st; n++; if (st >= 3.5) good++; }
    const crit = !!st && Math.round(st) <= 3;
    for (const x of fields) {
      const q = `${x.key ?? ''} ${x.label ?? ''}`;
      if (x.inputType === 'textarea' && String(x.value ?? '').trim()) { quotes.push({ t: String(x.value).trim(), st, at: Date.parse(l.created_at) }); continue; }
      if (x.type !== 'choice' || !x.value || /kontakt|r(ü|ue)ckruf|team|betreut/i.test(q)) continue;
      const m = /kritik|problem|gest(ö|oe)rt|verbesser|nicht/i.test(q) ? kritik : /lob|gefallen|gefiel|positiv/i.test(q) ? lob : crit ? kritik : lob;
      for (const t of picks(x, options[l.funnel_id])) m.set(t, (m.get(t) ?? 0) + 1);
    }
  }
  out.avg = n ? sum / n : 0; out.avgPrev = nP ? sumP / nP : 0; out.good = n ? Math.round(good / n * 100) : 0;
  out.lob = top(lob, 3); out.kritik = top(kritik, 3);
  // Stimmen: die jüngste kritische und die jüngsten positiven, höchstens drei
  quotes.sort((a, b) => b.at - a.at);
  const c = quotes.filter((x) => x.st && Math.round(x.st) <= 3).slice(0, 1);
  out.quotes = [...quotes.filter((x) => !c.includes(x)).slice(0, 3 - c.length), ...c].map((x) => ({ t: x.t.length > 220 ? x.t.slice(0, 218).trimEnd() + ' …' : x.t, st: Math.round(x.st) }));
  return out;
}

const num = (n, d = 0) => Number(n).toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d });
function trend(now, before, name, d = 0) {
  if (!before) return '';
  const x = Math.round((now - before) * 10 ** d) / 10 ** d;
  return x === 0 ? `wie im ${name}` : `${x > 0 ? '+' : '−'}${num(Math.abs(x), d)} zum ${name}`;
}
export function reportMail({ client, data: r, url }) {
  const subject = `Dein Monat mit TapTell: ${r.name}`;
  const prev = r.prevName.split(' ')[0];
  const tiles = [];
  if (r.fb || r.fbPrev) {
    if (r.avg) tiles.push([num(r.avg, 1) + ' ★', 'Durchschnitt', trend(r.avg, r.avgPrev, prev, 1)]);
    tiles.push([num(r.fb), r.fb === 1 ? 'Feedback' : 'Feedbacks', trend(r.fb, r.fbPrev, prev)]);
  }
  if (r.leads || r.leadsPrev) tiles.push([num(r.leads), r.leads === 1 ? 'Anfrage' : 'Anfragen', trend(r.leads, r.leadsPrev, prev)]);
  const h = (t) => `<h2 style="margin:28px 0 10px;font-size:15px;line-height:1.3;color:#12141a">${t}</h2>`;
  const list = (rows, color) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows.map(([t, n]) => `<tr><td style="padding:7px 0;border-bottom:1px solid #eeeff2;font-size:15px;color:#3d424d"><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${color};margin-right:10px"></span>${escR(t)}</td><td align="right" style="padding:7px 0;border-bottom:1px solid #eeeff2;font-size:15px;font-weight:600;color:#12141a">${n}-mal</td></tr>`).join('')}</table>`;
  const html = `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escR(subject)}</title></head><body style="margin:0;background:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:28px 14px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px"><tr><td style="padding:30px 28px">
<p style="margin:0 0 6px;font-size:13px;color:#71717a">${escR(client)}</p>
<h1 style="margin:0 0 20px;font-size:24px;line-height:1.25;color:#12141a">Dein ${escR(r.name)}</h1>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${tiles.map(([v, l, t], i) => `<td width="${Math.floor(100 / tiles.length)}%" valign="top" style="padding:${i ? '0 0 0 8px' : '0'}"><div style="background:#f7f7f9;border-radius:12px;padding:14px"><div style="font-size:24px;font-weight:700;line-height:1.2;color:#12141a">${v}</div><div style="font-size:13px;color:#3d424d">${l}</div>${t ? `<div style="margin-top:4px;font-size:12px;color:#71717a">${t}</div>` : ''}</div></td>`).join('')}</tr></table>
${r.avg ? `<p style="margin:16px 0 0;font-size:15px;line-height:1.6;color:#3d424d">${r.good} % der Bewertungen hatten 4 oder 5 Sterne.</p>` : ''}
${r.lob.length ? h('Das kam gut an') + list(r.lob, '#16a34a') : ''}
${r.kritik.length ? h('Das wurde kritisiert') + list(r.kritik, '#dc2626') : ''}
${r.quotes.length ? h('Stimmen aus dem Monat') + r.quotes.map((q) => `<p style="margin:0 0 10px;padding:12px 14px;background:#f7f7f9;border-radius:12px;font-size:15px;line-height:1.55;color:#3d424d">${q.st ? `<span style="color:#d97706">${'★'.repeat(q.st)}</span><br>` : ''}${escR(q.t)}</p>`).join('') : ''}
${url ? `<p style="margin:26px 0 0"><a href="${escR(url)}" style="display:inline-block;background:#18181b;color:#ffffff;text-decoration:none;font-weight:600;font-size:15px;padding:12px 20px;border-radius:10px">Im Dashboard ansehen</a></p>` : ''}
</td></tr></table>
<p style="max-width:560px;margin:16px auto 0;font-size:12px;line-height:1.5;color:#71717a">Diesen Bericht bekommst du einmal im Monat. Du möchtest ihn nicht mehr? Sag kurz deinem Ansprechpartner bei TapTell Bescheid.</p>
</td></tr></table></body></html>`;
  return { subject, html, empty: !tiles.length || !(r.fb || r.leads) };
}
