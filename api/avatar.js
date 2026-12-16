/* TapTell – Pastell-Avatar als PNG für E-Mails (Mail-Programme zeigen kein SVG). Vercel Edge Function.
   /av/<nummer>.png → dasselbe Gesicht wie boringAvatar() in src/app/10-uebersicht.js. Die Nummer ist die Prüfsumme
   des Namens modulo 1000003: Der Name selbst steht nie in der Adresse. Nach „Boring Avatars“ (Beam), MIT-Lizenz. */
export const config = {runtime: 'edge'};

export const COLORS = ['#ffc4b8', '#ffd6b0', '#f6e3c6', '#fdeea0', '#e6f5a6', '#c8efb4', '#b3ecd0', '#aeeee6', '#b4e2f7', '#bdd3ff', '#c8c6ff', '#d9c2ff', '#ecc0f7', '#fcc0e6', '#ffc0d2', '#ffcac4'];
const digit = (n, p) => Math.floor((n / Math.pow(10, p)) % 10);
const unit = (n, range, idx) => { const v = n % range; return idx && digit(n, idx) % 2 === 0 ? -v : v; };
const bool = (n, p) => !(digit(n, p) % 2);
/* Gleiche Rechnung wie boringAvatar(), ein Test vergleicht beide */
export function face(n) {
  const L = COLORS.length, wi = n % L, px = unit(n, 10, 1), py = unit(n, 10, 2);
  const tx = px < 5 ? px + 4 : px, ty = py < 5 ? py + 4 : py;
  return {wrap: COLORS[wi], bg: COLORS[(wi + 4 + digit(n, 3) % 9) % L], tx, ty, rot: unit(n, 360), scale: 1 + unit(n, 3) / 10, open: bool(n, 2), rx: bool(n, 1) ? 36 : 6,
    eye: unit(n, 5), mouth: unit(n, 3), frot: unit(n, 10, 3), ftx: tx > 6 ? tx / 2 : unit(n, 8, 1), fty: ty > 6 ? ty / 2 : unit(n, 7, 2)};
}
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
/* Umkehrung von translate(tx ty) rotate(a 18 18) */
const back = (tx, ty, a) => { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); return (x, y) => { const u = x - tx - 18, v = y - ty - 18; return [u * c + v * s + 18, v * c - u * s + 18]; }; };
const inRound = (x, y, X, Y, w, h, rx, ry) => {
  if (x < X || y < Y || x > X + w || y > Y + h) return false;
  rx = Math.min(rx, w / 2); ry = Math.min(ry, h / 2);
  const dx = Math.max(X + rx - x, x - (X + w - rx), 0) / rx, dy = Math.max(Y + ry - y, y - (Y + h - ry), 0) / ry;
  return dx * dx + dy * dy <= 1;
};
export function pixels(n, size) {
  const f = face(n), bg = rgb(f.bg), wrap = rgb(f.wrap), ink = [43, 37, 64], SS = 4, out = new Uint8Array(size * (size * 4 + 1));
  const toWrap = back(f.tx, f.ty, f.rot), toFace = back(f.ftx, f.fty, f.frot), my = 19 + f.mouth;
  const smile = []; for (let i = 0; i <= 12; i++) { const t = i / 12; smile.push([15 + 6 * t, my + 3 * t * (1 - t)]); }
  const at = (x, y) => {
    if ((x - 18) ** 2 + (y - 18) ** 2 > 324) return null;
    const [a, b] = toFace(x, y);
    if (inRound(a, b, 14 - f.eye, 14, 1.5, 2, 1, 1) || inRound(a, b, 20 + f.eye, 14, 1.5, 2, 1, 1)) return ink;
    if (f.open ? smile.some((p) => (p[0] - a) ** 2 + (p[1] - b) ** 2 <= .25) : b >= my && ((a - 18) / 5) ** 2 + ((b - my) / 3.75) ** 2 <= 1) return ink;
    const [u, v] = toWrap(x, y);
    return inRound(u / f.scale, v / f.scale, 0, 0, 36, 36, f.rx, f.rx) ? wrap : bg;
  };
  for (let y = 0, o = 0; y < size; y++) {
    out[o++] = 0;
    for (let x = 0; x < size; x++) {
      let r = 0, g = 0, b = 0, k = 0;
      for (let i = 0; i < SS * SS; i++) { const c = at((x + (i % SS + .5) / SS) * 36 / size, (y + ((i / SS | 0) + .5) / SS) * 36 / size); if (c) { r += c[0]; g += c[1]; b += c[2]; k++; } }
      out[o++] = k ? r / k : 255; out[o++] = k ? g / k : 255; out[o++] = k ? b / k : 255; out[o++] = k * 255 / (SS * SS);
    }
  }
  return out;
}
const CRC = Array.from({length: 256}, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
function chunk(type, data) {
  const b = new Uint8Array(data.length + 12), v = new DataView(b.buffer); v.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) b[4 + i] = type.charCodeAt(i); b.set(data, 8);
  let c = 0xffffffff; for (let i = 4; i < data.length + 8; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8);
  v.setUint32(data.length + 8, (c ^ 0xffffffff) >>> 0); return b;
}
export async function png(n, size = 138) {
  const head = new Uint8Array(13), v = new DataView(head.buffer); v.setUint32(0, size); v.setUint32(4, size); head.set([8, 6, 0, 0, 0], 8);
  const z = new Uint8Array(await new Response(new Blob([pixels(n, size)]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());
  return new Blob([new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', z), chunk('IEND', new Uint8Array(0))]);
}
export default async function handler(req) {
  const m = /^\d{1,7}$/.exec(new URL(req.url).searchParams.get('n') || '');
  if (!m || +m[0] > 1000002) return new Response('Nicht gefunden', {status: 404, headers: {'Cache-Control': 'public, s-maxage=60'}});
  return new Response(await png(+m[0]), {headers: {'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex'}});
}
