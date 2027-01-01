/* TapTell – Brief mit Namen für die Mail an den Betrieb (Format „brief“, Schalter „Name im Brief zeigen“).
   Mails können keine Seite zeichnen, nur ein fertiges Bild zeigen. Die Vorlage assets/mail/nb-<grafik>-<ton>.gif ist der Brief mit leerer Karte:
   Ihre Fläche hat eine eigene Farbnummer (key), ein Kommentar im GIF sagt je Bild, wie weit die Karte schon draußen ist. Hier kommen Name, Zeile und Avatar
   genau auf diese Fläche, Konfetti und Umschlag bleiben von selbst davor. Nur Bilder mit sichtbarer Karte werden neu gepackt, der Rest bleibt Byte für Byte.
   Genutzt von api/brief.js (Mail) und der Vorschau im Dashboard; der Build kopiert die Datei dafür nach assets/mail/js/. Vorlagen und Schrift: src/mail-grafiken.mjs */
import { pixels, stylePixels, STYLES } from './avatar.js';
const AV_INI = [['#ebe7ff', '#5b45e0'], ['#e3f0ff', '#1f6fd1'], ['#e2f6ee', '#0b7a53'], ['#fff0e0', '#a85a0c'], ['#ffe9ef', '#bf2f58'], ['#e4f5f7', '#0f6f7d'], ['#f3ecff', '#7a3fd1'], ['#eef0f4', '#3f3f46']];
const INK = [22, 22, 26], MUT = [107, 107, 116], BG = [253, 253, 253], FREE = 128; // ab 128 sind die Farbnummern der Vorlage frei
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));

/* ---------- GIF lesen und packen ---------- */
export function parseGif(u) {
  const w = u[6] | u[7] << 8, h = u[8] | u[9] << 8, blocks = []; let p = 13 + 3 * (2 << (u[10] & 7)), head = p, gce = null, note = '';
  const skip = (q) => { while (u[q]) q += u[q] + 1; return q + 1; };
  while (p < u.length && u[p] !== 0x3b) {
    const s = p;
    if (u[p] === 0x21) {
      const k = u[p + 1]; p = skip(p + 2);
      if (k === 0xf9) gce = [s, p];
      else if (k === 0xfe) { for (let q = s + 2; u[q]; q += u[q] + 1) note += String.fromCharCode(...u.subarray(q + 1, q + 1 + u[q])); }
      else blocks.push({ raw: [s, p] });
    } else if (u[p] === 0x2c) {
      const b = { x: u[p + 1] | u[p + 2] << 8, y: u[p + 3] | u[p + 4] << 8, w: u[p + 5] | u[p + 6] << 8, h: u[p + 7] | u[p + 8] << 8, min: u[p + 10], data: p + 11, gce };
      p = skip(p + 11); b.raw = [s, p]; blocks.push(b); gce = null;
    } else throw new Error('GIF unlesbar');
  }
  return { w, h, head, blocks, meta: note ? JSON.parse(note) : null };
}
export function unpack(u, b) {
  const out = new Uint8Array(b.w * b.h), clear = 1 << b.min, pre = new Int16Array(4096), suf = new Uint8Array(4096), st = new Uint8Array(4097);
  let p = b.data, left = 0, acc = 0, bits = 0, size = b.min + 1, next = clear + 2, old = -1, first = 0, o = 0;
  for (let i = 0; i < clear; i++) suf[i] = i;
  while (o < out.length) {
    while (bits < size) { if (!left) { left = u[p++]; if (!left) return out; } acc |= u[p++] << bits; bits += 8; left--; }
    let c = acc & (1 << size) - 1; acc >>>= size; bits -= size;
    if (c === clear) { size = b.min + 1; next = clear + 2; old = -1; continue; }
    if (c === clear + 1) break;
    const cur = c; let n = 0;
    if (old < 0) { out[o++] = first = suf[c]; old = c; continue; }
    if (c >= next) { st[n++] = first; c = old; }
    while (c >= clear) { st[n++] = suf[c]; c = pre[c]; }
    st[n++] = first = suf[c];
    while (n && o < out.length) out[o++] = st[--n];
    if (next < 4096) { pre[next] = old; suf[next++] = first; if (next === 1 << size && size < 12) size++; }
    old = cur;
  }
  return out;
}
const KEYS = new Int32Array(8192), VALS = new Int16Array(8192);
export function pack(px, min) {
  let out = new Uint8Array(px.length / 4 + 1024 | 0), o = 1, n = 0, acc = 0, bits = 0, size = min + 1; const clear = 1 << min; let next = clear + 2, at = 0;
  const byte = (v) => { if (n === 255) { out[at] = 255; at = o; o++; n = 0; } if (o + 2 >= out.length) { const g = new Uint8Array(out.length * 2); g.set(out); out = g; } out[o++] = v; n++; };
  const put = (c) => { acc |= c << bits; bits += size; while (bits >= 8) { byte(acc & 255); acc >>>= 8; bits -= 8; } };
  KEYS.fill(-1); put(clear); let cur = px[0];
  for (let i = 1; i < px.length; i++) {
    const k = cur << 8 | px[i]; let s = (k * 2654435761 >>> 19) & 8191;
    while (KEYS[s] !== -1 && KEYS[s] !== k) s = s + 1 & 8191;
    if (KEYS[s] === k) { cur = VALS[s]; continue; }
    put(cur); cur = px[i];
    if (next < 4096) { KEYS[s] = k; VALS[s] = next++; if (next > 1 << size && size < 12) size++; } else { put(clear); KEYS.fill(-1); size = min + 1; next = clear + 2; }
  }
  put(cur); put(clear + 1); if (bits) byte(acc & 255);
  out[at] = n; if (n) out[o++] = 0;
  return out.subarray(0, o);
}

/* ---------- Schrift: fertige Buchstabenbilder (Inter), waagerecht doppelt so fein ---------- */
export async function readFont(buf) {
  const u = new Uint8Array(await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()), n = new DataView(u.buffer).getUint32(0);
  return { ...JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + n))), px: u.subarray(4 + n) };
}
const walk = (S, t, f) => { let x = 0, last = ''; for (const c of t) { const g = S.g[c]; if (!g) continue; x += (S.k[last + c] || 0) * S.size; if (f) f(g, x); x += g[0] + S.ls * S.size; last = c; } return x; };
const clean = (S, t) => [...String(t || '').normalize('NFC').replace(/\s+/g, ' ').trim()].filter((c) => S.g[c]).join('').replace(/ +/g, ' ').trim();
const cut = (S, t, w) => { if (walk(S, t) <= w) return t; const a = [...t]; while (a.length && walk(S, a.join('').trimEnd() + '…') > w) a.pop(); return a.join('').replace(/[\s,·-]+$/, '') + '…'; };
/* Umbruch in höchstens max Zeilen, die letzte wird gekürzt */
export function wrap(S, t, w, max) {
  const out = []; let words = t.split(' ');
  while (words.length && out.length < max - 1) { let n = 1; while (n < words.length && walk(S, words.slice(0, n + 1).join(' ')) <= w) n++; if (walk(S, words.slice(0, n).join(' ')) > w) break; out.push(words.slice(0, n).join(' ')); words = words.slice(n); }
  if (words.length) out.push(cut(S, words.join(' '), w));
  return out;
}

/* ---------- Karte zeichnen: Farbnummern in Kartengröße, dazu die neuen Farben ---------- */
export function drawCard(font, card, box, key) {
  const { w, h, s } = box, img = new Uint8Array(w * h).fill(key), pal = [], N = font.s[0], L = font.s[1], F = font.s[2], name = String(card.n || '').normalize('NFC').replace(/\s+/g, ' ').trim();
  if (!name || [...name].some((c) => !N.g[c])) return null; // Schrift kennt den Namen nicht: lieber der Brief ohne Namen
  const ramp = (c, bg) => { const b = FREE + pal.length; for (let i = 1; i <= 15; i++) pal.push(mix(bg, c, i / 15)); return b - 1; };
  const text = (S, t, x, base, r) => { const row = new Uint8Array((w + 40) * 2), H = S.hi; for (let y = -H; y <= S.lo; y++) { row.fill(0); let any = false;
    walk(S, t, (g, gx) => { const [, x0, y0, gw, gh, off] = g, yy = y - y0; if (yy < 0 || yy >= gh) return; const X = Math.round((x + gx) * 2) + x0; for (let i = 0; i < gw; i++) { const v = font.px[off + yy * gw + i]; if (v && X + i >= 0 && X + i < row.length) { row[X + i] = Math.max(row[X + i], v); any = true; } } });
    const Y = Math.round(base) + y; if (!any || Y < 0 || Y >= h) continue;
    for (let X = 0; X < w; X++) { const v = Math.round((row[2 * X] + row[2 * X + 1]) / 2); if (v) img[Y * w + X] = r + v; } } };
  // Avatar: 42 px, gleiche Rechnung wie das Bild in der Mail (api/avatar.js)
  const d = Math.round(42 * s), ax = Math.round(14 * s), ay = Math.round(16 * s), put = (x, y, i) => { if (ay + y < h) img[(ay + y) * w + ax + x] = i; };
  const nr = (+card.a || 0) % 1000003;
  if (card.st === 'initials') {
    const [bg, fg] = AV_INI[nr % 8].map(rgb), e = ramp(bg, BG), r = ramp(fg, bg), c = d / 2, t = clean(F, String(card.i || '').slice(0, 3));
    for (let y = 0; y < d; y++) for (let x = 0; x < d; x++) { const k = Math.min(1, Math.max(0, c - Math.hypot(x + .5 - c, y + .5 - c) + .5)); if (k) put(x, y, e + Math.max(1, Math.round(k * 15))); }
    text(F, t, ax + (d - walk(F, t) + F.ls * F.size) / 2, ay + d / 2 + F.cap / 2, r);
  } else {
    const st = STYLES.includes(card.st) ? card.st : '', P = st ? stylePixels(nr, st, d) : pixels(nr, d), cols = new Map(), at = [];
    for (let y = 0; y < d; y++) for (let x = 0; x < d; x++) { const o = y * (d * 4 + 1) + 1 + x * 4, A = P[o + 3] / 255; if (!A) continue; const c = [0, 1, 2].map((i) => Math.round(BG[i] + (P[o + i] - BG[i]) * A)), q = c[0] >> 2 << 12 | c[1] >> 2 << 6 | c[2] >> 2; at.push([x, y, c, q]); const e = cols.get(q) || [0, 0, 0, 0]; cols.set(q, [e[0] + 1, e[1] + c[0], e[2] + c[1], e[3] + c[2]]); }
    const boxes = [[...cols.values()].map((e) => [e[0], e[1] / e[0], e[2] / e[0], e[3] / e[0]])], room = 96;
    const span = (b) => { let m = [0, 1]; for (let i = 1; i < 4; i++) { let lo = 255, hi = 0; for (const c of b) { lo = Math.min(lo, c[i]); hi = Math.max(hi, c[i]); } if (hi - lo > m[0]) m = [hi - lo, i]; } return m; };
    while (boxes.length < room) { let bi = -1, bs = [0, 1]; boxes.forEach((b, i) => { const m = span(b); if (m[0] > bs[0]) { bs = m; bi = i; } }); if (bi < 0) break; const b = boxes[bi].sort((p, q) => p[bs[1]] - q[bs[1]]), mid = (b[0][bs[1]] + b[b.length - 1][bs[1]]) / 2; let n = b.findIndex((c) => c[bs[1]] > mid); if (n < 1) n = b.length >> 1; boxes.splice(bi, 1, b.slice(0, n), b.slice(n)); }
    const base = FREE + pal.length, set = boxes.map((b) => { const t = b.reduce((n, c) => n + c[0], 0); return [1, 2, 3].map((i) => Math.round(b.reduce((n, c) => n + c[0] * c[i], 0) / t)); }), near = new Map(); pal.push(...set);
    for (const [x, y, c, q] of at) { let i = near.get(q); if (i === undefined) { let m = 1e9; set.forEach((e, j) => { const v = (e[0] - c[0]) ** 2 + (e[1] - c[1]) ** 2 + (e[2] - c[2]) ** 2; if (v < m) { m = v; i = j; } }); near.set(q, i); } put(x, y, base + i); }
  }
  // Langer Name: zwei Zeilen, dann bleibt darunter Platz für eine
  const tx = 68 * s, tw = w - tx - 10 * s, nl = wrap(N, name, tw, 2), ln = wrap(L, clean(L, card.l), tw, nl.length > 1 ? 1 : 2).filter(Boolean), one = nl.length + ln.length === 1, a = ramp(INK, BG), b = ramp(MUT, BG); let y = (one ? 42 : nl.length + ln.length === 2 ? 34 : 31) * s;
  for (const t of nl) { text(N, t, tx, y, a); y += 19 * s; }
  y -= 2.5 * s; for (const t of ln) { text(L, t, tx, y, b); y += 16 * s; }
  return { img, pal };
}

/* Name in die Vorlage setzen → fertiges GIF, null = der Name lässt sich nicht schreiben */
export function briefGif(tpl, font, card) {
  const g = parseGif(tpl), { key, w, h, x, y } = g.meta, c = drawCard(font, card, g.meta, key), parts = []; if (!c) return null;
  const head = tpl.slice(0, g.head); c.pal.slice(0, FREE).forEach((p, i) => head.set(p, 13 + (FREE + i) * 3)); parts.push(head);
  let n = 0;
  for (const b of g.blocks) {
    if (b.w === undefined) { parts.push(tpl.subarray(...b.raw)); continue; }
    if (b.gce) parts.push(tpl.subarray(...b.gce));
    const dy = y[n++];
    if (dy === null) { parts.push(tpl.subarray(...b.raw)); continue; }
    const px = unpack(tpl, b); let hit = false;
    for (let i = 0, Y = b.y - dy; i < px.length; Y++) for (let X = b.x - x, e = i + b.w; i < e; i++, X++) if (px[i] === key && X >= 0 && X < w && Y >= 0 && Y < h) { const v = c.img[Y * w + X]; if (v !== key) { px[i] = v; hit = true; } }
    if (!hit) { parts.push(tpl.subarray(...b.raw)); continue; }
    parts.push(tpl.subarray(b.raw[0], b.raw[0] + 10), new Uint8Array([8]), pack(px, 8));
  }
  parts.push(new Uint8Array([0x3b]));
  const out = new Uint8Array(parts.reduce((k, p) => k + p.length, 0)); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}

/* Vorlage und Schrift laden (bleiben im Speicher) und zeichnen */
const MEM = {};
const load = (url, f) => MEM[url] ||= fetch(url).then(async (r) => { if (!r.ok) throw new Error(url + ' ' + r.status); return f(await r.arrayBuffer()); }).catch((e) => { delete MEM[url]; throw e; });
export async function paint(base, card, pic, tone, still) {
  const [tpl, font] = await Promise.all([load(`${base}/assets/mail/nb-${pic}-${tone}${still ? '-s' : ''}.gif`, (b) => new Uint8Array(b)), load(`${base}/assets/mail/nb-schrift.bin`, readFont)]);
  return briefGif(tpl, font, card);
}
