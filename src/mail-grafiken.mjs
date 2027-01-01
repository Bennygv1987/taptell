#!/usr/bin/env node
/* Grafiken der Nachrichten für die Mails aus msgArt (src/app/50-nachrichten.js): assets/mail/msg-<anlass>.gif spielt die Animation einmal ab
   und bleibt auf dem Endbild stehen, .png ist das Endbild (altes Outlook, weniger Bewegung). Mails können weder SVG noch CSS-Animationen.
   Dazu die Bestätigungen an Interessenten (CF_ARTS, Zeichnungen in src/app/51-bestaetigung.js und src/grafiken.js) in fünf Farbtönen: assets/mail/cf-<grafik>-<ton>.gif/.png.
   Die Mail an den Betrieb nutzt dazu den Brief aus dem Popup (popEnv in src/app/52-neuer-eingang.js, NF_ARTS): mit Konfetti, als Konfettiregen oder ruhig.
   Im Bild steht nie ein Name, die Karte ist nur angedeutet. Standbild mit Konfetti in der Luft, das GIF endet ohne.
   Für „Name im Brief zeigen“ entstehen daneben Vorlagen mit leerer Karte (assets/mail/nb-<brief>-<ton>.gif, -s = Standbild) und die Schrift dazu (nb-schrift.bin):
   Den Namen setzt erst api/_brief.js ein, nie dieses Skript. Nur die: node src/mail-grafiken.mjs nb [brief …|schrift]. Umlaute sind in der eigenen Schrift dabei,
   für weitere Alphabete eine vollständige Inter (OFL) angeben: INTER=/pfad/Inter.ttf.
   Braucht Google Chrome und ffmpeg. Nach Änderungen an den Zeichnungen oder Farben ausführen: node src/mail-grafiken.mjs [msg|cf] [name …] */
import { spawn, execFile } from 'node:child_process';
import { deflateSync } from 'node:zlib';
import { pack } from '../api/_brief.js';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { artJs as js } from './grafiken.mjs';
import { CF_ARTS, NF_ARTS } from '../supabase/functions/_shared/automation-mail.mjs';
const pop = readFileSync(new URL('app/52-neuer-eingang.js', import.meta.url), 'utf8'), popEnv = pop.slice(pop.indexOf('function popEnv('), pop.indexOf('function popBox('));
const run = promisify(execFile), R = new URL('.', import.meta.url).pathname, OUT = R + '../assets/mail/', FPS = 20, W = 560, H = 250, NH = 290;
// Farbtöne: [Pastell (--brandP), helle Fläche (--brandS)], Pastell wie CF_TONES in automation-mail.mjs
const PAPER = { lila: ['#5b3df5', '#8f7bff', '#c9bfff'], blau: ['#2f6fed', '#7fb0ff', '#c3dcff'], gruen: ['#15936a', '#5fcba3', '#bde9d8'], warm: ['#f08a24', '#ffb566', '#ffd8ad'], grau: ['#52525b', '#a1a1aa', '#d6d6dc'] };
const TONES = { lila: ['#c9bfff', '#f0edff'], blau: ['#c3dcff', '#e9f2ff'], gruen: ['#bde9d8', '#e5f6ee'], warm: ['#ffd8ad', '#fff1df'], grau: ['#d6d6dc', '#ededf1'] };
const css = readFileSync(R + 'grafik.css', 'utf8') + readFileSync(R + 'app.css', 'utf8') + readFileSync(R + 'grafiken.css', 'utf8');
const html = `<!doctype html><meta charset="utf-8"><style>${css}\nhtml,body{margin:0;background:#fff!important;overflow:hidden}#x{position:relative;width:${W}px;height:${H}px}#x.nf{height:${NH}px}#x .bwpa{margin:0;padding:22px 0 18px;border-radius:0}#x .bwpa svg{max-width:400px}
#x.nf .bwpa{height:${NH}px;padding:0;box-sizing:border-box}#x.nf .npb{top:30px;scale:1.12;transform-origin:50% 0}#x .npf{position:absolute;width:${W}px;height:${NH}px;z-index:3}#x .ln{display:block;width:92px;height:9px;margin:6px 0 0;border-radius:5px;background:#d4d4d8}#x .ln.s{width:112px;height:7px;margin-top:10px;background:#ececef}#x .ln.s2{width:78px;height:7px;margin-top:6px;background:#ececef}#x .nph svg{width:22px;height:22px}#x.nn .nps,#x.nn .npi>*{display:none}#x.nn .npi{background:#fdfdfd}#x.nn .npc{animation:nnUp 900ms var(--ease-drawer) 1500ms both,nnVis 1ms linear 1541ms both}@keyframes nnUp{from{transform:translateY(96px);clip-path:inset(-40px -40px 66px)}to{transform:none;clip-path:inset(-40px -40px 0)}}@keyframes nnVis{from{opacity:0}to{opacity:1}}</style><div id="x"></div><script>${js}
const esc = x => x, isBw = () => false, bwpOn = () => false, leadInterest = () => [], leadNameH = () => '<i class="ln"></i>', TT_SYM = ${JSON.stringify(readFileSync(R + 'logo-symbol.svg', 'utf8').trim())};
const leadAv = () => '<span class="avc nph"><svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="8" r="4.2"/><path d="M4 20.500c0-4 3.600-6.500 8-6.500s8 2.500 8 6.500z"/></svg></span>';
function I(){ return '<svg class="i" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>'; }
${popEnv}
const PAPER = ${JSON.stringify(PAPER)}; var CONF = null;
/* Gleiche Bewegung wie popFx, aber mit festem Zufall: Jedes Bild lässt sich für eine Zeit t genau ausrechnen */
function conf(kind, tone){
  let z = 7; const R = () => { z = (z * 16807) % 2147483647; return z / 2147483647; }, col = [...PAPER[tone], ...PAPER[tone], '#ffd24d', '#18181b'], P = [], add = (t, x, y, a, sp, n, spread) => { for(let i = 0; i < n; i++){ const b = (a + (R() - .5) * spread) * Math.PI / 180, v = sp * (.45 + R() * .75); P.push({at:t, x, y, vx:Math.cos(b) * v, vy:Math.sin(b) * v, w:5 + R() * 4, h:R() < .3 ? 0 : 7 + R() * 6, c:col[R() * col.length | 0], r:R() * 6.3, vr:(R() - .5) * 9, f:R() * 6.3, vf:5 + R() * 7, s:R() * 6.3, life:1.7 + R() * .8}); } };
  if(kind === 'brief') add(1.5, 280, 130, -90, 620, 64, 130); else for(let i = 0; i < 90; i++) add(1.4 + i * .016, 10 + R() * 540, -14, 90, 150, 1, 120);
  const cv = document.createElement('canvas'), S = devicePixelRatio; cv.className = 'npf'; cv.width = ${W} * S; cv.height = ${NH} * S; document.getElementById('x').appendChild(cv); const g = cv.getContext('2d'); g.scale(S, S);
  return { end: Math.max(...P.map(p => p.at + p.life)) * 1000, draw(ms){ g.clearRect(0, 0, ${W}, ${NH}); P.forEach(o => { const T = ms / 1000 - o.at; if(T <= 0 || T >= o.life) return; const p = {...o}; for(let t = 0; t < T; t += 1 / 120){ const dt = Math.min(1 / 120, T - t), d = Math.pow(.16, dt); p.vx *= d; p.vy = Math.min(250, p.vy * d + 620 * dt); p.x += (p.vx + Math.sin(t * 3 + p.s) * 34) * dt; p.y += p.vy * dt; p.r += p.vr * dt * .5; p.f += p.vf * dt; }
    const k = Math.cos(p.f); g.save(); g.globalAlpha = Math.min(1, (o.life - T) / .4); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; if(p.h){ g.scale(1, Math.abs(k) * .9 + .1); g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); } else { g.scale(Math.abs(k) * .7 + .3, 1); g.beginPath(); g.arc(0, 0, p.w / 2, 0, 6.3); g.fill(); } g.restore(); }); } };
}
const TONES = ${JSON.stringify(TONES)};
function show(k, t, n){ const x = document.getElementById('x'); if(t){ x.style.setProperty('--brandP', TONES[t][0]); x.style.setProperty('--brandS', TONES[t][1]); x.style.setProperty('--brandT', PAPER[t][0]); } const nf = /^brief/.test(k); x.className = nf ? 'nf' + (n ? ' nn' : '') : ''; x.innerHTML = nf ? popEnv([{funnelName:'<i class="ln s"></i><i class="ln s2"></i>'}]) : t ? anyArt(k) : msgArt(k); CONF = nf && k !== 'brief2' ? conf(k, t) : null; A = document.getAnimations(); A.forEach(a => a.pause()); return Math.max(CONF ? CONF.end : 0, ...A.map(a => a.effect.getComputedTiming().endTime)); }
function at(t){ A.forEach(a => { a.currentTime = t; }); if(CONF) CONF.draw(t); } var A = [];</script>`;
const tmp = mkdtempSync(join(tmpdir(), 'tt-mail-')); writeFileSync(tmp + '/x.html', html);
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--remote-debugging-port=0', `--user-data-dir=${tmp}/p`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const port = await new Promise((ok, no) => { let b = ''; chrome.stderr.on('data', d => { b += d; const m = b.match(/127\.0\.0\.1:(\d+)/); if (m) ok(m[1]); }); setTimeout(() => no(new Error('Chrome startet nicht')), 20000).unref(); });
async function page(scale, H) {
  const t = await (await fetch(`http://127.0.0.1:${port}/json/new?${encodeURIComponent('file://' + tmp + '/x.html')}`, { method: 'PUT' })).json(), ws = new WebSocket(t.webSocketDebuggerUrl), wait = {}; let n = 0;
  await new Promise(r => { ws.onopen = r; }); ws.onmessage = e => { const m = JSON.parse(e.data); wait[m.id]?.(m.result); };
  const send = (method, params = {}) => new Promise(r => { wait[++n] = r; ws.send(JSON.stringify({ id: n, method, params })); }), ev = async x => (await send('Runtime.evaluate', { expression: x, awaitPromise: true })).result?.value;
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: scale, mobile: false });
  while (await ev('document.readyState==="complete" && typeof show==="function"') !== true) await new Promise(r => setTimeout(r, 50));
  return { ev, shot: async f => writeFileSync(f, Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64')), close: () => { fetch(`http://127.0.0.1:${port}/json/close/${t.id}`).catch(() => {}); } };
}
async function art([k, t]) {
  const name = t ? `cf-${k}-${t}` : `msg-${k}`, nf = /^brief/.test(k), p = await page(t ? 1.5 : 2, nf ? NH : H), d = `${tmp}/${name}`, end = await p.ev(`show('${k}'${t ? `,'${t}'` : ''})`), fps = nf ? 50 / 3 : FPS, n = Math.ceil(end / 1000 * fps) + 1; mkdirSync(d);
  for (let i = 0; i < n; i++) { await p.ev(`at(${Math.min(end, i * 1000 / fps)})`); await p.shot(`${d}/${String(i).padStart(3, '0')}.png`); }
  if (nf && k !== 'brief2') await p.ev(`CONF.draw(${k === 'brief' ? 2250 : 2700})`);
  await p.shot(`${OUT}${name}.png`); if (t) await run('ffmpeg', ['-y', '-loglevel', 'error', '-i', `${OUT}${name}.png`, '-filter_complex', 'split[a][b];[a]palettegen=max_colors=256:reserve_transparent=0[p];[b][p]paletteuse=dither=none', '-frames:v', '1', '-update', '1', `${d}-k.png`]).then(() => writeFileSync(`${OUT}${name}.png`, readFileSync(`${d}-k.png`)));
  await run('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', nf ? '50/3' : String(FPS), '-i', `${d}/%03d.png`, '-filter_complex', nf ? 'split[a][b];[a]palettegen=max_colors=96:reserve_transparent=1:stats_mode=full[p];[b][p]paletteuse=dither=none' : 'split[a][b];[a]palettegen=max_colors=256:reserve_transparent=0:stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle', '-loop', '-1', `${OUT}${name}.gif`]);
  console.log(name, n + ' Bilder', Math.round(statSync(`${OUT}${name}.gif`).size / 1024) + ' KB', Math.round(end) + ' ms');
}
/* Vorlage mit leerer Karte: Farbnummer 0 = unverändert, KEY = Kartenfläche (#fdfdfd, gibt es sonst nirgends), ab 128 frei für Name und Avatar */
const KEY = 96, FW = W * 1.5, FH = NH * 1.5;
async function nameArt([k, t]) {
  const name = `nb-${k}-${t}`, p = await page(1.5, NH), d = `${tmp}/${name}`, end = await p.ev(`show('${k}','${t}',1)`), fps = 50 / 3, n = Math.ceil(end / 1000 * fps) + 1, pos = []; mkdirSync(d);
  const rect = async () => JSON.parse(await p.ev(`(()=>{const e=document.querySelector('.npi'),r=e.getBoundingClientRect();return JSON.stringify([r.left,r.top,r.width,r.height,+getComputedStyle(e.parentNode).opacity])})()`));
  for (let i = 0; i < n; i++) { await p.ev(`at(${Math.min(end, i * 1000 / fps)})`); pos.push(await rect()); await p.shot(`${d}/${String(i).padStart(3, '0')}.png`); }
  if (k !== 'brief2') await p.ev(`CONF.draw(${k === 'brief' ? 2250 : 2700})`); await p.shot(`${d}/s.png`); p.close();
  const raw = async (args, out) => { await run('ffmpeg', ['-y', '-loglevel', 'error', ...args, '-f', 'rawvideo', '-pix_fmt', 'rgb24', out]); return readFileSync(out); };
  const all = await raw(['-framerate', '50/3', '-i', `${d}/%03d.png`], `${d}/a.raw`), one = await raw(['-i', `${d}/s.png`], `${d}/s.raw`);
  const L = pos[n - 1], box = { key: KEY, x: Math.round(L[0] * 1.5), w: Math.round(L[2] * 1.5), h: Math.round(L[3] * 1.5), s: L[2] / 204 * 1.5 };
  const make = async (input, buf, tops, file, delay) => {
    const pal = await raw([...input, '-vf', 'palettegen=max_colors=95:reserve_transparent=0:stats_mode=full'], `${d}/p.raw`), P = []; for (let i = 0; i < 95; i++) P.push([pal[i * 3], pal[i * 3 + 1], pal[i * 3 + 2]]);
    const memo = new Map([[0xfdfdfd, KEY]]), idx = c => { let i = memo.get(c); if (i === undefined) { let m = 1e9; P.forEach((q, j) => { const v = (q[0] - (c >> 16)) ** 2 + (q[1] - (c >> 8 & 255)) ** 2 + (q[2] - (c & 255)) ** 2; if (v < m) { m = v; i = j + 1; } }); memo.set(c, i); } return i; };
    const head = Buffer.alloc(13 + 768); head.write('GIF89a'); head.writeUInt16LE(FW, 6); head.writeUInt16LE(FH, 8); head[10] = 0xf7; P.forEach((c, i) => c.forEach((v, j) => { head[13 + (i + 1) * 3 + j] = v; })); head.fill(253, 13 + KEY * 3, 16 + KEY * 3);
    const note = Buffer.from(JSON.stringify({ ...box, y: tops })), cm = [Buffer.from([0x21, 0xfe])]; for (let i = 0; i < note.length; i += 255) { const q = note.subarray(i, i + 255); cm.push(Buffer.from([q.length]), q); } cm.push(Buffer.from([0]));
    const out = [head, ...cm], last = new Uint8Array(FW * FH);
    for (let f = 0; f < tops.length; f++) {
      const px = new Uint8Array(FW * FH), moved = f && tops[f] !== tops[f - 1]; let x0 = FW, y0 = FH, x1 = -1, y1 = -1;
      const top = tops[f]; // Karte: auch der feine Schatten des Umschlags zählt als Fläche, sonst franst der Text an der Kante aus
      for (let i = 0, o = f * FW * FH * 3; i < px.length; i++, o += 3) { const g = buf[o], c = g << 16 | buf[o + 1] << 8 | buf[o + 2], CX = i % FW - box.x, CY = (i / FW | 0) - top, v = top !== null && g >= 250 && g < 254 && c === g * 65793 && CX >= 0 && CX < box.w && CY >= 0 && CY < box.h ? KEY : idx(c); if (v === last[i] && !(moved && v === KEY)) continue; px[i] = last[i] = v; const X = i % FW, Y = i / FW | 0; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; }
      if (x1 < 0) { x0 = y0 = x1 = y1 = 0; }
      const w = x1 - x0 + 1, h = y1 - y0 + 1, cutout = new Uint8Array(w * h); for (let y = 0; y < h; y++) cutout.set(px.subarray((y + y0) * FW + x0, (y + y0) * FW + x0 + w), y * w);
      const b = Buffer.alloc(19); b.set([0x21, 0xf9, 4, 5, delay, 0, 0, 0, 0x2c]); b.writeUInt16LE(x0, 9); b.writeUInt16LE(y0, 11); b.writeUInt16LE(w, 13); b.writeUInt16LE(h, 15); b[18] = 7; out.push(b, Buffer.from(pack(cutout, 7)));
    }
    out.push(Buffer.from([0x3b])); writeFileSync(OUT + file, Buffer.concat(out)); return Math.round(statSync(OUT + file).size / 1024);
  };
  const a = await make(['-framerate', '50/3', '-i', `${d}/%03d.png`], all, pos.map(r => r[4] ? Math.round(r[1] * 1.5) : null), name + '.gif', 6), b = await make(['-i', `${d}/s.png`], one, [Math.round(L[1] * 1.5)], name + '-s.gif', 0);
  console.log(name, n + ' Bilder', a + ' KB, Standbild', b + ' KB');
}
/* Buchstaben als Graustufen, waagerecht doppelt so fein, damit die Abstände stimmen */
async function font() {
  const src = process.env.INTER || R + '../assets/fonts/inter-latin-var.woff2', p = await page(1, NH);
  const k = 1.12 * 1.5, S = [[15 * k, 650, -.01], [12.5 * k, 450, 0], [15 * k, 600, 0]], R2 = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => String.fromCodePoint(a + i));
  const chars = [...R2(0x20, 0x7e), ...R2(0xa1, 0xac), ...R2(0xae, 0x17f), ...'ȘșȚțẞ–—‘’‚“”„•…€' , ...(process.env.INTER ? [...R2(0x1e80, 0x1e85), ...R2(0x1ea0, 0x1ef9), ...R2(0x386, 0x3ce), ...R2(0x401, 0x45f), ...'ҐґІіЇї'] : [])];
  const res = JSON.parse(await p.ev(`(async()=>{const f=new FontFace('IB','url(data:font/ttf;base64,${readFileSync(src).toString('base64')})',{weight:'100 900'});await f.load();document.fonts.add(f);
    const c=document.createElement('canvas');c.width=c.height=160;const g=c.getContext('2d',{willReadFrequently:true}),out=[];
    for(const [px,wt,ls] of ${JSON.stringify(S)}){const fn=x=>wt+' '+px+'px '+x,G={},K={},pair=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜabcdefghijklmnopqrstuvwxyzäöüß.,-’'];g.font=fn('IB,AdobeBlank');
      const has=ch=>{g.font=fn('IB,monospace');const a=g.measureText(ch).width;g.font=fn('IB,serif');const b=g.measureText(ch).width;g.font=fn('IB');return a===b||' '===ch;};
      for(const ch of new Set(${JSON.stringify(chars)})){if(!has(ch))continue;g.font=fn('IB');const w=g.measureText(ch).width;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,160,160);g.setTransform(2,0,0,1,40,80);g.fillText(ch,0,0);const d=g.getImageData(0,0,160,160).data;let x0=160,x1=-1,y0=160,y1=-1;for(let i=3;i<d.length;i+=4)if(d[i]>8){const q=i>>2,x=q%160,y=q/160|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
        const b=[];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)b.push(Math.round(d[(y*160+x)*4+3]/17));G[ch]=[+w.toFixed(2),x0-40,y0-80,Math.max(0,x1-x0+1),Math.max(0,y1-y0+1),b];}
      if(ls||wt===450)for(const a of pair)for(const b of pair){const v=(g.measureText(a+b).width-g.measureText(a).width-g.measureText(b).width)/px;if(Math.abs(v)>.012)K[a+b]=+v.toFixed(3);}
      const H=G.H;out.push({size:px,ls,cap:H[4],hi:Math.max(...Object.values(G).map(q=>-q[2]).filter(q=>q<80)),lo:Math.max(...Object.values(G).map(q=>q[2]+q[4]).filter(q=>q>-80&&q<80)),g:G,k:K});}
    return JSON.stringify(out)})()`));
  const px = []; for (const z of res) for (const c in z.g) { const g = z.g[c], b = g[5]; g[5] = px.length; for (const v of b) px.push(v); }
  const head = Buffer.from(JSON.stringify({ s: res })), n = Buffer.alloc(4); n.writeUInt32BE(head.length); const z = deflateSync(Buffer.concat([n, head, Buffer.from(px)]), { level: 9 }); writeFileSync(OUT + 'nb-schrift.bin', z);
  console.log('nb-schrift', Object.keys(res[0].g).length + ' Zeichen', Math.round(z.length / 1024) + ' KB', 'ş ł ж α'.split(' ').map(c => c + (res[0].g[c] ? '+' : '-')).join(' '));
}
try { const only = process.argv[2] || '', names = process.argv.slice(3), nb = NF_ARTS.map(a => a[0]).filter(k => !names.length || names.includes(k)).flatMap(k => Object.keys(TONES).map(t => [k, t])), K = only === 'nb' ? [] : [...(only === 'cf' ? [] : ['offen', 'swipe', 'neu', 'info', 'termin', 'lob', 'gruss'].filter(k => !names.length || names.includes(k)).map(k => [k])), ...(only === 'msg' ? [] : [...NF_ARTS, ...CF_ARTS].map(a => a[0]).filter(k => !names.length || names.includes(k)).flatMap(k => Object.keys(TONES).map(t => [k, t])))]; for (let i = 0; i < K.length; i += 3) await Promise.all(K.slice(i, i + 3).map(art)); if (only !== 'msg') { if (!names.length || names.includes('schrift')) await font(); for (let i = 0; i < nb.length; i += 3) await Promise.all(nb.slice(i, i + 3).map(nameArt)); } }
finally { chrome.kill(); await new Promise(r => { chrome.once('exit', r); setTimeout(r, 3000); }); rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
