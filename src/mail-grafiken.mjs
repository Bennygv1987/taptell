#!/usr/bin/env node
/* Grafiken der Nachrichten für die Mails aus msgArt (src/app/50-nachrichten.js): assets/mail/msg-<anlass>.gif spielt die Animation einmal ab
   und bleibt auf dem Endbild stehen, .png ist das Endbild (altes Outlook, weniger Bewegung). Mails können weder SVG noch CSS-Animationen.
   Dazu die Bestätigungen an Interessenten (CF_ARTS, Zeichnungen in src/app/51-bestaetigung.js und src/grafiken.js) in fünf Farbtönen: assets/mail/cf-<grafik>-<ton>.gif/.png.
   Die Mail an den Betrieb nutzt dazu den Brief aus dem Popup (popEnv in src/app/52-neuer-eingang.js, NF_ARTS): mit Konfetti, als Konfettiregen oder ruhig.
   Im Bild steht nie ein Name, die Karte ist nur angedeutet. Standbild mit Konfetti in der Luft, das GIF endet ohne.
   Braucht Google Chrome und ffmpeg. Nach Änderungen an den Zeichnungen oder Farben ausführen: node src/mail-grafiken.mjs [msg|cf] [name …] */
import { spawn, execFile } from 'node:child_process';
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
#x.nf .bwpa{height:${NH}px;padding:0;box-sizing:border-box}#x.nf .npb{top:30px;scale:1.12;transform-origin:50% 0}#x .npf{position:absolute;width:${W}px;height:${NH}px;z-index:3}#x .ln{display:block;width:92px;height:9px;margin:6px 0 0;border-radius:5px;background:#d4d4d8}#x .ln.s{width:112px;height:7px;margin-top:10px;background:#ececef}#x .ln.s2{width:78px;height:7px;margin-top:6px;background:#ececef}#x .nph svg{width:22px;height:22px}</style><div id="x"></div><script>${js}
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
function show(k, t){ const x = document.getElementById('x'); if(t){ x.style.setProperty('--brandP', TONES[t][0]); x.style.setProperty('--brandS', TONES[t][1]); x.style.setProperty('--brandT', PAPER[t][0]); } const nf = /^brief/.test(k); x.className = nf ? 'nf' : ''; x.innerHTML = nf ? popEnv([{funnelName:'<i class="ln s"></i><i class="ln s2"></i>'}]) : t ? anyArt(k) : msgArt(k); CONF = nf && k !== 'brief2' ? conf(k, t) : null; A = document.getAnimations(); A.forEach(a => a.pause()); return Math.max(CONF ? CONF.end : 0, ...A.map(a => a.effect.getComputedTiming().endTime)); }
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
  return { ev, shot: async f => writeFileSync(f, Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64')) };
}
async function art([k, t]) {
  const name = t ? `cf-${k}-${t}` : `msg-${k}`, nf = /^brief/.test(k), p = await page(t ? 1.5 : 2, nf ? NH : H), d = `${tmp}/${name}`, end = await p.ev(`show('${k}'${t ? `,'${t}'` : ''})`), fps = nf ? 50 / 3 : FPS, n = Math.ceil(end / 1000 * fps) + 1; mkdirSync(d);
  for (let i = 0; i < n; i++) { await p.ev(`at(${Math.min(end, i * 1000 / fps)})`); await p.shot(`${d}/${String(i).padStart(3, '0')}.png`); }
  if (nf && k !== 'brief2') await p.ev(`CONF.draw(${k === 'brief' ? 2250 : 2700})`);
  await p.shot(`${OUT}${name}.png`); if (t) await run('ffmpeg', ['-y', '-loglevel', 'error', '-i', `${OUT}${name}.png`, '-filter_complex', 'split[a][b];[a]palettegen=max_colors=256:reserve_transparent=0[p];[b][p]paletteuse=dither=none', '-frames:v', '1', '-update', '1', `${d}-k.png`]).then(() => writeFileSync(`${OUT}${name}.png`, readFileSync(`${d}-k.png`)));
  await run('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', nf ? '50/3' : String(FPS), '-i', `${d}/%03d.png`, '-filter_complex', nf ? 'split[a][b];[a]palettegen=max_colors=96:reserve_transparent=1:stats_mode=full[p];[b][p]paletteuse=dither=none' : 'split[a][b];[a]palettegen=max_colors=256:reserve_transparent=0:stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle', '-loop', '-1', `${OUT}${name}.gif`]);
  console.log(name, n + ' Bilder', Math.round(statSync(`${OUT}${name}.gif`).size / 1024) + ' KB', Math.round(end) + ' ms');
}
try { const only = process.argv[2] || '', names = process.argv.slice(3), K = [...(only === 'cf' ? [] : ['offen', 'neu', 'info', 'termin', 'lob', 'gruss'].map(k => [k])), ...(only === 'msg' ? [] : [...NF_ARTS, ...CF_ARTS].map(a => a[0]).filter(k => !names.length || names.includes(k)).flatMap(k => Object.keys(TONES).map(t => [k, t])))]; for (let i = 0; i < K.length; i += 3) await Promise.all(K.slice(i, i + 3).map(art)); }
finally { chrome.kill(); await new Promise(r => { chrome.once('exit', r); setTimeout(r, 3000); }); rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
