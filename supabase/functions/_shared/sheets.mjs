// Eingänge nach Google Sheets (Edge Function „sheets“, Dashboard src/app/53-sheets.js).
// sheetPlan rechnet, was in der Tabelle stehen soll, syncBook gleicht sie an. Jede Zeile hängt an der Nummer des Eingangs, jede Spalte an ihrer Überschrift:
// Sortieren, Filtern, Verschieben und eigene Spalten des Nutzers überstehen deshalb jeden Abgleich. Die Richtung ist immer TapTell → Tabelle.
import { interestOf, leadStages } from './automation-mail.mjs';
import { funnelKind } from './report.mjs';

export const SHEET_KINDS = { alle: 'Alle Eingänge', anfrage: 'Anfragen', bewerbung: 'Bewerbungen', feedback: 'Feedback' };
const ART = { anfrage: 'Anfrage', bewerbung: 'Bewerbung', feedback: 'Feedback' };
const artOf = (f) => { const k = funnelKind({ ...f, settings: f.settings ?? {} }); return ART[k] ? k : 'anfrage'; };
const KEY = /^(?:[A-ZÄÖÜ]{1,2}\d{4,}[ABF]|ID .+)$/; // Nummern aus supabase/nummern.sql
const cut = (v, n = 4000) => { const s = String(v ?? '').replace(/\r\n?/g, '\n').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };

// Herkunft, gleiche Einordnung wie srcOf in src/app/17-herkunft.js
export function sheetSource(d = {}) {
  const u = d.utm || {}, low = (v) => String(v || '').toLowerCase(), s = low(u.utm_source), md = low(u.utm_medium), ref = low(d.src), ua = String(d.userAgent || '');
  const paid = /paid|cpc|ppc|^ad|ads|anzeige|sponsor|cpm/.test(md) || !!(u.ad_id || u.adset_id || u.campaign_id || u.fb_ad_id || u.utm_id);
  const meta = /^(fb|ig|meta|facebook|instagram|an|msg|messenger)$|facebook|instagram|meta/.test(s) || !!u.fbclid;
  if (u.ref) return 'QR-Code: ' + cut(u.ref, 60);
  if (paid && meta) return 'Meta-Anzeige';
  if (u.gclid || u.gbraid || u.wbraid || (paid && /google/.test(s))) return 'Google-Anzeige';
  if (paid && /tiktok/.test(s)) return 'TikTok-Anzeige';
  if (/^ig$|insta/.test(s) || /instagram/.test(ref) || /Instagram/.test(ua)) return /bio/.test(low(u.utm_content)) ? 'Instagram-Bio' : 'Instagram';
  if (/^fb$|facebook/.test(s) || /facebook|fb\.com|fb\.me/.test(ref) || /FBAN|FBAV|FB_IAB/.test(ua) || u.fbclid) return 'Facebook';
  if (/tiktok/.test(s + ref) || /musical_ly|BytedanceWebview|TikTok/i.test(ua)) return 'TikTok';
  if (/linkedin|lnkd/.test(s + ref) || /LinkedInApp/.test(ua)) return 'LinkedIn';
  if (/whatsapp|^wa$/.test(s) || /whatsapp|wa\.me/.test(ref) || /WhatsApp/.test(ua)) return 'WhatsApp';
  if (/google/.test(s + ref)) return 'Google';
  if (/mail|newsletter/.test(s + md)) return 'E-Mail';
  if (s && s !== 'direkt') return s.charAt(0).toUpperCase() + s.slice(1, 30);
  if (ref && ref !== 'direkt' && !/taptell/.test(ref)) return ref.replace(/^www\./, '').slice(0, 30);
  return 'Direkt';
}

// Zeitpunkt als Tabellen-Zahl (Tage seit 30.12.1899) in deutscher Ortszeit
const DTF = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
export function serial(ts) {
  const d = new Date(ts); if (ts == null || ts === '' || isNaN(+d)) return '';
  const p = Object.fromEntries(DTF.formatToParts(d).map((x) => [x.type, +x.value]));
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) / 864e5 + 25569;
}
const dayNo = (s) => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(String(s ?? '')); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) / 864e5 + 25569 : ''; };
function stars(fields) {
  for (const x of fields) { const m = x.type === 'rating' && /^\s*(\d+(?:[.,]\d+)?)\s*\/\s*(\d+)/.exec(String(x.value ?? '')); if (m && +m[2]) return Math.round(parseFloat(m[1].replace(',', '.')) / +m[2] * 50) / 10; }
  return '';
}

// Spalten: k = feste Kennung, h = Überschrift, t = Art, w = Breite, on = nur in diesen Tabellen
const COLS = [
  { k: 'nr', h: 'Nummer', w: 92 }, { k: 'at', h: 'Eingang', t: 'time', w: 136 }, { k: 'art', h: 'Art', w: 104, on: ['alle'] }, { k: 'client', h: 'Kunde', w: 150, all: true },
  { k: 'name', h: 'Name', w: 170 }, { k: 'phone', h: 'Telefon', w: 150 }, { k: 'email', h: 'E-Mail', w: 220 }, { k: 'short', h: 'Kurzinfo', w: 240 },
  { k: 'total', h: 'Wert', t: 'money', w: 104, on: ['alle', 'anfrage'] }, { k: 'stars', h: 'Bewertung', t: 'num', w: 100, on: ['alle', 'feedback'] },
  { k: 'status', h: 'Status', w: 124 }, { k: 'since', h: 'Status seit', t: 'time', w: 136 }, { k: 'who', h: 'Zuständig', w: 140, on: ['alle', 'anfrage', 'bewerbung'] },
  { k: 'due', h: 'Wiedervorlage', t: 'day', w: 124, on: ['alle', 'anfrage', 'bewerbung'] }, { k: 'why', h: 'Grund (verloren)', w: 150, on: ['alle', 'anfrage'] },
  { k: 'src', h: 'Herkunft', w: 140 }, { k: 'funnel', h: 'Funnel', w: 190 }, { k: 'answers', h: 'Alle Antworten', w: 360 }, { k: 'notes', h: 'Notizen', w: 240 }, { k: 'open', h: 'Öffnen', t: 'link', w: 110 },
];
const TONE = { neu: 'neu', kontaktiert: 'kontaktiert', angebot: 'angebot', gewonnen: 'gewonnen', erledigt: 'gewonnen', verloren: 'verloren' };

// Was in der Tabelle stehen soll. leads kommen vollständig und mit allen Kunden; was nicht mehr hineingehört, aber noch existiert, steht in keep und wird nie gelöscht.
export function sheetPlan({ leads, funnels, clients, kind = 'alle', clientId = null, perFunnel = false, sharedOnly = false, app = 'https://taptell.de/app' }) {
  const F = new Map(funnels.map((f) => [f.id, f])), C = new Map(clients.map((c) => [c.id, c])), keep = new Set(), recs = [];
  for (const l of leads) {
    const f = F.get(l.funnel_id), id = l.nr || 'ID ' + l.id; keep.add(id);
    if (!f || f.deleted_at || (sharedOnly && !f.shared)) continue; // Funnel im Papierkorb: wie im Dashboard nicht dabei
    const c = C.get(f.client_id), d = l.data || {}, art = artOf(f);
    if (kind !== 'alle' && art !== kind) continue;
    if (clientId ? f.client_id !== clientId : (d.test || c?.data?.hide)) continue; // „Alle Kunden“ wie im Dashboard: ohne Ausgeblendete, ohne Testeingänge
    const fields = (Array.isArray(d.fields) ? d.fields : []).filter((x) => x && x.type !== 'signature' && String(x.value ?? '').trim() !== '');
    const names = Object.fromEntries(leadStages(art, f, c?.data?.stages).status), total = Number(l.total) || 0;
    recs.push({ l, f, fields, at: +new Date(l.created_at), v: {
      nr: id, at: serial(l.created_at), art: ART[art], client: c?.name || 'Intern', name: cut(l.name, 200), phone: cut(l.phone, 60), email: cut(l.email, 200),
      short: cut(art === 'feedback' ? fields.filter((x) => x.type !== 'rating' && x.inputType !== 'email' && x.inputType !== 'tel').slice(0, 2).map((x) => x.value).join(', ') : interestOf(fields, f.pages, art).join(', '), 300),
      total: total > 0 ? total : '', stars: art === 'feedback' ? stars(fields) : '', status: names[l.status] || l.status || '', since: l.stage_at ? serial(l.stage_at) : '',
      who: cut((c?.data?.team || []).find?.((m) => m.id === l.assignee)?.n, 60), due: dayNo(l.follow_on), why: cut(l.lost_reason, 200), src: sheetSource(d), funnel: cut(f.name || l.funnel_name, 120),
      answers: cut(fields.map((x) => `${x.label}: ${x.value}`).join('\n')), notes: cut(l.notes), open: { t: 'Öffnen', u: `${app}#eingang/${encodeURIComponent(l.id)}` } },
      tone: [names[l.status] || l.status, TONE[l.status] || 'neu'] });
  }
  recs.sort((a, b) => b.at - a.at || (a.v.nr < b.v.nr ? 1 : -1));
  const tones = (rs) => Object.fromEntries(rs.map((r) => r.tone));
  const main = COLS.filter((c) => (!c.on || c.on.includes(kind)) && (!c.all || !clientId));
  const tabs = [{ key: 'main', title: SHEET_KINDS[kind], cols: main, tones: tones(recs), rows: recs.map((r) => r.v) }];
  if (perFunnel) {
    const by = new Map(); for (const r of recs) by.set(r.f.id, [...(by.get(r.f.id) || []), r]);
    const used = new Set([tabs[0].title.toLowerCase()]);
    for (const [fid, rs] of by) {
      // Je Frage eine Spalte, in der Reihenfolge des neuesten Eingangs; die Beschriftung kann sich ändern, die Kennung nicht
      const qs = new Map(), heads = new Set(['nummer', 'eingang', 'name', 'telefon', 'e-mail', 'status', 'wert', 'öffnen']);
      const same = (x, r) => (x.inputType === 'email' && r.v.email && String(x.value).trim().toLowerCase() === r.v.email.toLowerCase()) || (x.inputType === 'tel' && r.v.phone && String(x.value).replace(/\D/g, '') === r.v.phone.replace(/\D/g, '')) || (x.type === 'input' && !x.inputType && r.v.name && String(x.value).trim() === r.v.name) || (x.inputType === 'text' && r.v.name && String(x.value).trim() === r.v.name);
      for (const r of rs) for (const x of r.fields) { const k = 'q:' + (x.key || x.label); if (qs.has(k) || same(x, r)) continue; let h = cut(x.label || x.key, 90).replace(/\n/g, ' ') || 'Antwort', n = 2; const h0 = h; while (heads.has(h.toLowerCase())) h = `${h0} (${n++})`; heads.add(h.toLowerCase()); qs.set(k, { k, h, w: 180 }); }
      const pick = (k) => COLS.find((c) => c.k === k), cols = [...['nr', 'at', 'name', 'phone', 'email'].map(pick), ...qs.values(), ...(rs.some((r) => r.v.total !== '') ? [pick('total')] : []), pick('status'), pick('open')];
      const c = C.get(rs[0].f.client_id); let t = cut((clientId || !c ? '' : c.name + ' · ') + (rs[0].f.name || 'Funnel'), 80).replace(/[[\]*?/\\:']/g, ' ').replace(/\s+/g, ' ').trim() || 'Funnel', n = 2; const t0 = t;
      while (used.has(t.toLowerCase())) t = `${t0} (${n++})`; used.add(t.toLowerCase());
      tabs.push({ key: 'f:' + fid, title: t, cols, tones: tones(rs), rows: rs.map((r) => ({ ...r.v, ...Object.fromEntries(r.fields.map((x) => ['q:' + (x.key || x.label), cut(x.value)])) })) });
    }
  }
  return { tabs, keep };
}

// ---------- Abgleich ----------
const hex = (h) => ({ red: parseInt(h.slice(1, 3), 16) / 255, green: parseInt(h.slice(3, 5), 16) / 255, blue: parseInt(h.slice(5, 7), 16) / 255 });
const col = (h) => ({ rgbColor: hex(h) });
// Zahl bleibt Zahl, Text immer Text (stringValue): „+49 …“ oder „=…“ wird nie zur Formel
const cell = (v) => v === '' || v == null ? {} : typeof v === 'number' ? { userEnteredValue: { numberValue: v } } : typeof v === 'object' ? { userEnteredValue: { stringValue: v.t }, userEnteredFormat: { textFormat: { link: { uri: v.u } } } } : { userEnteredValue: { stringValue: v } };
const plain = (v) => v == null ? '' : typeof v === 'object' ? v.t : v;
const same = (a, b) => { a = plain(a); b = plain(b); return typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) < 1e-5 : a === b; };
const PATTERN = { time: ['DATE_TIME', 'dd.mm.yyyy hh:mm'], day: ['DATE', 'dd.mm.yyyy'], money: ['NUMBER', '#,##0.00 "€"'], num: ['NUMBER', '0.0'] };
const TONES = { neu: ['#ede9fe', '#5b21b6'], kontaktiert: ['#e0f2fe', '#075985'], angebot: ['#fef3c7', '#92400e'], gewonnen: ['#dcfce7', '#166534'], verloren: ['#f1f1f4', '#52525b'] };
const NOTE = 'Diese Spalten füllt TapTell. Änderungen darin werden beim nächsten Abgleich überschrieben. Eigene Spalten kannst du rechts ergänzen, sie bleiben stehen.';

// Anfragen an Google für ein Blatt. values = was dort gerade steht, grid = {rowCount, columnCount}, was = gemerkte Überschriften {k: h}
export function diffTab({ tab, sheetId, values = [], grid, was = {}, keep = new Set(), fresh = false }) {
  const rq = [], V = values.map((r) => [...r]), head = V[0] || (V[0] = []), at = {};
  const put = (row, c, rows, fields = 'userEnteredValue') => rq.push({ updateCells: { start: { sheetId, rowIndex: row, columnIndex: c }, rows: rows.map((r) => ({ values: r })), fields } });
  const blank = !head.some((h) => String(h ?? '').trim());
  let cols = grid.columnCount, rowsN = grid.rowCount;
  // 1) Spalten finden, umbenannte nachziehen, neue einfügen (nie über eigene Spalten schreiben)
  tab.cols.forEach((c, i) => {
    const find = (h) => h == null ? -1 : head.findIndex((x, j) => String(x ?? '').trim() === h && !Object.values(at).includes(j));
    let j = find(c.h);
    if (j < 0 && was[c.k] && was[c.k] !== c.h && !tab.cols.some((o) => o.h === was[c.k])) { j = find(was[c.k]); if (j >= 0) { put(0, j, [[cell(c.h)]]); head[j] = c.h; } }
    if (j < 0) {
      if (blank) { j = i; if (j >= cols) { rq.push({ appendDimension: { sheetId, dimension: 'COLUMNS', length: j + 1 - cols } }); cols = j + 1; } }
      else {
        j = i ? at[tab.cols[i - 1].k] + 1 : 0;
        rq.push({ insertDimension: { range: { sheetId, dimension: 'COLUMNS', startIndex: j, endIndex: j + 1 }, inheritFromBefore: j > 0 } }); cols++;
        for (const r of V) { while (r.length < j) r.push(''); r.splice(j, 0, ''); }
        for (const k in at) if (at[k] >= j) at[k]++;
        rq.push(...look(c, sheetId, j, rowsN));
      }
      put(0, j, [[cell(c.h)]]); head[j] = c.h;
    }
    at[c.k] = j;
  });
  if (fresh) rq.push(...style(tab, sheetId, at, rowsN));
  // 2) Zeilen: ändern, was abweicht; löschen, was es in TapTell nicht mehr gibt; Neues kommt oben dazu
  const K = at.nr, seen = new Set(), want = new Map(tab.rows.map((r) => [r.nr, r])), gone = [];
  for (let i = 1; i < V.length; i++) {
    const id = String(V[i][K] ?? '').trim(); if (!id) continue;
    const r = want.get(id);
    if (!r) { if (KEY.test(id) && !keep.has(id)) gone.push(i); continue; }
    if (seen.has(id)) continue; seen.add(id);
    for (const c of tab.cols) if (!same(V[i][at[c.k]], r[c.k])) put(i, at[c.k], [[cell(r[c.k])]], c.t === 'link' ? 'userEnteredValue,userEnteredFormat.textFormat.link' : 'userEnteredValue');
  }
  for (const i of gone.reverse()) rq.push({ deleteDimension: { range: { sheetId, dimension: 'ROWS', startIndex: i, endIndex: i + 1 } } });
  const add = tab.rows.filter((r) => !seen.has(r.nr));
  if (add.length) {
    const first = V.length < 2 && !gone.length; // leeres Blatt: vorhandene Zeilen nutzen statt einfügen
    if (!first) rq.push({ insertDimension: { range: { sheetId, dimension: 'ROWS', startIndex: 1, endIndex: 1 + add.length }, inheritFromBefore: false } });
    else if (rowsN < add.length + 20) rq.push({ appendDimension: { sheetId, dimension: 'ROWS', length: add.length + 20 - rowsN } });
    const byPos = [...tab.cols].sort((a, b) => at[a.k] - at[b.k]), runs = [];
    for (const c of byPos) { const l = runs[runs.length - 1]; if (l && c.t !== 'link' && l.t !== 'link' && at[c.k] === l.end + 1) { l.cs.push(c); l.end++; } else runs.push({ cs: [c], end: at[c.k], t: c.t }); }
    for (let p = 0; p < add.length; p += 200) for (const u of runs) put(1 + p, at[u.cs[0].k], add.slice(p, p + 200).map((r) => u.cs.map((c) => cell(r[c.k]))), u.t === 'link' ? 'userEnteredValue,userEnteredFormat.textFormat.link' : 'userEnteredValue');
  }
  return { requests: rq, cols: Object.fromEntries(tab.cols.map((c) => [c.k, c.h])), added: add.length, removed: gone.length };
}
function look(c, sheetId, j, rowsN) {
  const range = { sheetId, startColumnIndex: j, endColumnIndex: j + 1 }, out = [{ updateDimensionProperties: { range: { sheetId, dimension: 'COLUMNS', startIndex: j, endIndex: j + 1 }, properties: { pixelSize: c.w }, fields: 'pixelSize' } }];
  if (PATTERN[c.t]) out.push({ repeatCell: { range: { ...range, startRowIndex: 1, endRowIndex: rowsN }, cell: { userEnteredFormat: { numberFormat: { type: PATTERN[c.t][0], pattern: PATTERN[c.t][1] } } }, fields: 'userEnteredFormat.numberFormat' } });
  return out;
}
// Aussehen beim Anlegen: ruhige Kopfzeile, feine Linien, Filter, Farben für den Status. Danach gehört das Aussehen dem Nutzer.
function style(tab, sheetId, at, rowsN) {
  const n = tab.cols.length, font = { fontFamily: 'Inter', fontSize: 10 }, edge = { style: 'SOLID', colorStyle: col('#ededf0') };
  const out = [
    { repeatCell: { range: { sheetId, startRowIndex: 1, endRowIndex: rowsN, startColumnIndex: 0, endColumnIndex: n }, cell: { userEnteredFormat: { textFormat: { ...font, foregroundColorStyle: col('#16161a') }, verticalAlignment: 'MIDDLE', wrapStrategy: 'CLIP', borders: { bottom: edge } } }, fields: 'userEnteredFormat(textFormat,verticalAlignment,wrapStrategy,borders)' } },
    { repeatCell: { range: { sheetId, startRowIndex: 0, endRowIndex: 1, startColumnIndex: 0, endColumnIndex: n }, cell: { userEnteredFormat: { textFormat: { ...font, bold: true, foregroundColorStyle: col('#52525b') }, backgroundColorStyle: col('#f4f4f5'), verticalAlignment: 'MIDDLE', wrapStrategy: 'CLIP' } }, fields: 'userEnteredFormat(textFormat,backgroundColorStyle,verticalAlignment,wrapStrategy)' } },
    { updateDimensionProperties: { range: { sheetId, dimension: 'ROWS', startIndex: 0, endIndex: rowsN }, properties: { pixelSize: 34 }, fields: 'pixelSize' } },
    { updateSheetProperties: { properties: { sheetId, gridProperties: { frozenRowCount: 1, hideGridlines: true } }, fields: 'gridProperties(frozenRowCount,hideGridlines)' } },
    { updateCells: { start: { sheetId, rowIndex: 0, columnIndex: 0 }, rows: [{ values: [{ note: NOTE }] }], fields: 'note' } },
    { setBasicFilter: { filter: { range: { sheetId, startRowIndex: 0, startColumnIndex: 0, endColumnIndex: n } } } },
  ];
  for (const c of tab.cols) out.push(...look(c, sheetId, at[c.k], rowsN));
  for (const [name, tone] of Object.entries(tab.tones)) if (name) out.push({ addConditionalFormatRule: { index: 0, rule: { ranges: [{ sheetId, startRowIndex: 1, startColumnIndex: at.status, endColumnIndex: at.status + 1 }], booleanRule: { condition: { type: 'TEXT_EQ', values: [{ userEnteredValue: name }] }, format: { backgroundColorStyle: col(TONES[tone][0]), textFormat: { foregroundColorStyle: col(TONES[tone][1]) } } } } } });
  return out;
}

// ---------- Google ----------
export class SheetError extends Error { constructor(code, message) { super(message); this.code = code; } }
// code: 'weg' Datei gelöscht, 'getrennt' Zugriff entzogen, 'spaeter' Grenze oder Ausfall bei Google, 'fehler' alles andere
export function sheetsApi(token, fetcher = fetch) {
  return async (path, body, method = body ? 'POST' : 'GET') => {
    let r; try { r = await fetcher('https://sheets.googleapis.com/v4/spreadsheets' + path, { method, signal: AbortSignal.timeout(60000), headers: { Authorization: 'Bearer ' + token, ...(body ? { 'Content-Type': 'application/json' } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) }); } catch (_e) { throw new SheetError('spaeter', 'Google antwortet gerade nicht.'); }
    const d = await r.json().catch(() => ({})); if (r.ok) return d;
    const m = String(d.error?.message || 'HTTP ' + r.status).slice(0, 300);
    if (r.status === 404) throw new SheetError('weg', 'Die Tabelle gibt es in Google Drive nicht mehr.');
    if (r.status === 401) throw new SheetError('getrennt', 'Google hat den Zugriff beendet. Bitte neu verbinden.');
    if (r.status === 429 || r.status >= 500) throw new SheetError('spaeter', 'Google ist gerade ausgelastet.');
    throw new SheetError('fehler', /has not been used|is disabled/.test(m) ? 'Die Google Sheets API ist im Google-Projekt noch nicht eingeschaltet.' : m);
  };
}
const gid = (key) => { if (key === 'main') return 1; let h = 7; for (const ch of key) h = (h * 31 + ch.codePointAt(0)) % 2000000000; return h + 10; };
export async function createBook(api, title, first) {
  const d = await api('', { properties: { title, locale: 'de_DE', timeZone: 'Europe/Berlin' }, sheets: [{ properties: { sheetId: 1, title: first, gridProperties: { rowCount: 200, columnCount: 26 } } }] });
  if (!d.spreadsheetId) throw new SheetError('fehler', 'Google hat keine Tabelle angelegt.');
  return { id: d.spreadsheetId, url: d.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${d.spreadsheetId}/edit` };
}
// state.tabs[key] = {id, cols}; ein vom Nutzer gelöschtes Funnel-Blatt kommt nicht wieder, das Hauptblatt schon
export async function syncBook(api, book, plan, state = {}, fresh = false) {
  const id = encodeURIComponent(book), info = await api(`/${id}?fields=sheets.properties(sheetId,title,gridProperties(rowCount,columnCount))`);
  const have = new Map((info.sheets || []).map((s) => [s.properties.sheetId || 0, s.properties])), names = new Set([...have.values()].map((p) => String(p.title).toLowerCase())), tabs = { ...(state.tabs || {}) }, jobs = [], setup = [];
  for (const tab of plan.tabs) {
    const sid = tabs[tab.key]?.id ?? gid(tab.key), p = have.get(sid);
    if (p) { jobs.push({ tab, sid, grid: p.gridProperties || {}, fresh: fresh && sid === 1 }); continue; }
    if (tabs[tab.key] && tab.key !== 'main') continue;
    let title = tab.title, n = 2; while (names.has(title.toLowerCase())) title = `${tab.title} (${n++})`; names.add(title.toLowerCase());
    const grid = { rowCount: Math.max(200, tab.rows.length + 50), columnCount: Math.max(26, tab.cols.length + 4) };
    setup.push({ addSheet: { properties: { sheetId: sid, title, gridProperties: grid } } }); jobs.push({ tab, sid, grid, fresh: true, neu: true });
  }
  const read = jobs.filter((j) => !j.neu), vals = new Map();
  if (read.length) {
    const d = await api(`/${id}/values:batchGetByDataFilter`, { dataFilters: read.map((j) => ({ gridRange: { sheetId: j.sid } })), majorDimension: 'ROWS', valueRenderOption: 'UNFORMATTED_VALUE', dateTimeRenderOption: 'SERIAL_NUMBER' });
    for (const v of d.valueRanges || []) vals.set(v.dataFilters?.[0]?.gridRange?.sheetId || 0, v.valueRange?.values || []);
    // Fehlt ein Blatt in der Antwort, darf es nicht als leer gelten
    for (const j of read) if (!vals.has(j.sid)) { if (j.fresh) vals.set(j.sid, []); else throw new SheetError('spaeter', 'Google hat die Tabelle nicht vollständig geliefert.'); }
  }
  let added = 0, removed = 0;
  for (const j of jobs) {
    const d = diffTab({ tab: j.tab, sheetId: j.sid, values: vals.get(j.sid) || [], grid: { rowCount: j.grid.rowCount || 1, columnCount: j.grid.columnCount || 1 }, was: tabs[j.tab.key]?.cols, keep: plan.keep, fresh: j.fresh });
    const requests = [...setup.splice(0), ...d.requests];
    if (requests.length) await api(`/${id}:batchUpdate`, { requests, includeSpreadsheetInResponse: false }); // je Blatt ganz oder gar nicht
    tabs[j.tab.key] = { id: j.sid, cols: d.cols }; if (j.tab.key === 'main') { added = d.added; removed = d.removed; }
  }
  return { state: { tabs }, added, removed };
}
