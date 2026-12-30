// Ton zum Reel, vollständig selbst erzeugt (keine fremde Musik, keine Rechte nötig): ruhiger Takt mit 120 Schlägen, dazu Tipper und Wischer im Bildrhythmus.
const R = 48000, TAU = Math.PI * 2;
export function ton(film) {
  const N = Math.round(film.dauer * R), l = new Float32Array(N), r = new Float32Array(N), T = film.zeiten; let z = 7;
  const rausch = () => { z = (z * 1664525 + 1013904223) >>> 0; return z / 2147483648 - 1; };
  const add = (t, dauer, fn, laut, pan = 0) => { const a = Math.max(0, Math.round(t * R)), n = Math.round(dauer * R); for (let i = 0; i < n && a + i < N; i++) { const v = fn(i / R, i / n) * laut; l[a + i] += v * (1 - Math.max(0, pan)); r[a + i] += v * (1 + Math.min(0, pan)); } };
  const kick = (t, laut = .5) => { let p = 0; add(t, .28, (s) => { p += TAU * (46 + 95 * Math.exp(-s * 32)) / R; return Math.sin(p) * Math.exp(-s * 13); }, laut); };
  const hat = (t, laut = .035) => { let v = 0; add(t, .06, (s) => { const x = rausch(), y = x - v; v = x; return y * Math.exp(-s * 75); }, laut, .3); };
  const zupf = (t, f, laut = .1, pan = 0) => add(t, .9, (s) => (Math.sin(TAU * f * s) + .38 * Math.sin(TAU * 2 * f * s) * Math.exp(-s * 9) + .15 * Math.sin(TAU * 3 * f * s) * Math.exp(-s * 16)) * Math.exp(-s * 5) * Math.min(1, s * 400), laut, pan);
  const flaeche = (t, d, f, laut = .03) => add(t, d, (s, x) => (Math.sin(TAU * f * s) + Math.sin(TAU * f * 1.004 * s)) * Math.min(1, s * 3) * Math.min(1, (1 - x) * 6), laut);
  const tipp = (t, i) => { add(t, .09, (s) => Math.sin(TAU * 1250 * s) * Math.exp(-s * 95) + rausch() * .3 * Math.exp(-s * 300), .42); zupf(t, [587.33, 659.26, 739.99, 880, 987.77, 1174.66][i % 6], .17); };
  const wisch = (t, d, laut = .2) => { let a = 0, b = 0; add(t, d, (s, x) => { const g = .02 + .16 * Math.sin(Math.PI * x); a += g * (rausch() - a); b += g * (a - b); return b * Math.sin(Math.PI * x) ** 2; }, laut * 3); };
  // klang: jedes Reel klingt etwas anders (Tonhöhe, Zupfmuster), ohne Angabe wie das erste
  const KL = { hell: [1.122, [0, 2, 3, 6]], tief: [.841, [0, 4, 6]], weich: [.944, [0, 3, 5]], klar: [1.26, [0, 2, 5, 7]] }[film.klang] ?? [1, [0, 3, 6]];
  // D-Dur, ein Akkord je zwei Sekunden, ab dem Moment, in dem das Handy kommt
  const akk = [[146.83, 369.99, 440, 659.26], [123.47, 369.99, 493.88, 587.33], [98, 392, 493.88, 739.99], [110, 329.63, 493.88, 554.37]].map((c) => c.map((f) => f * KL[0])), ab = film.klang ? T.handy : 2;
  flaeche(0, 1.5, 146.83, .035); flaeche(0, 1.5, 220, .02);
  for (let t = ab, i = 0; t < T.ende; t += 2, i++) { const c = akk[i % 4], d = Math.min(2, T.ende - t); c.forEach((f, k) => flaeche(t, d + .2, f, k ? .016 : .05)); }
  for (let t = ab, i = 0; t < T.ende - .01; t += .25, i++) { const c = akk[Math.floor((t - ab) / 2) % 4]; if (i % 2 === 0) kick(t, i % 4 ? .26 : .48); else hat(t); if (KL[1].includes(i % 8)) zupf(t, c[1 + (i % 3)], .06, i % 2 ? .4 : -.4); }
  [146.83, 293.66, 369.99, 440, 659.26].forEach((f, k) => { flaeche(T.ende + .3, film.dauer - T.ende - .3, f, .028); zupf(T.ende + .45 + k * .07, f * 2, .1, k % 2 ? .4 : -.4); }); kick(T.ende + .35, .6);
  wisch(T.weg - .1, .7, .3); wisch(T.handy, .7, .22); wisch(T.karte - .2, .7, .26); wisch(T.ende - .1, .8, .34);
  film.schritte.forEach((s, i) => { tipp(s.t, i); wisch(s.t + .35, .45, .1); });
  film.karte.zeilen.forEach((_, i) => zupf(T.karte + .4 + i * .125, [587.33, 739.99, 880, 987.77, 1174.66, 1479.98][i % 6], .07));
  (film.szenen ?? []).forEach((x, i) => { if (x.von) wisch(x.von - .05, .5, .22); if (x.art === 'fall' && x.von) kick(x.von + .3, .7); if (x.art === 'pendel') zupf(x.von + .3, 1174.66, .08, -.3); if (i) zupf(x.von + .35, 880, .1); });
  if (film.meldung) { zupf(T.karte + .62, 1174.66, .2, -.2); zupf(T.karte + .74, 1567.98, .2, .2); }
  (film.blasen ?? []).forEach((x) => { zupf(x[2] + .02, x[0] === 'l' ? 880 : 1174.66, .13, x[0] === 'l' ? -.4 : .4); });
  if (film.brief) for (let i = 0; i < 26; i++) add(.25 + i * .064, .03, (s) => rausch() * Math.exp(-s * 240), .1 + .04 * (i % 3), i % 2 ? .2 : -.2);
  const b = Buffer.alloc(44 + N * 4), sanft = (x) => Math.tanh(x * 1.1);
  b.write('RIFF', 0); b.writeUInt32LE(36 + N * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(R, 24); b.writeUInt32LE(R * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(N * 4, 40);
  for (let i = 0; i < N; i++) { const f = Math.min(1, (N - i) / (R * .5)); b.writeInt16LE(Math.round(sanft(l[i]) * f * 32000), 44 + i * 4); b.writeInt16LE(Math.round(sanft(r[i]) * f * 32000), 46 + i * 4); }
  return b;
}
