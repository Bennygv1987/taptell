#!/usr/bin/env node
/* Grafiken der Nachrichten für die Mails aus msgArt (src/app/50-nachrichten.js): assets/mail/msg-<anlass>.gif spielt die Animation einmal ab
   und bleibt auf dem Endbild stehen, .png ist das Endbild (altes Outlook, weniger Bewegung). Mails können weder SVG noch CSS-Animationen.
   Dazu die Bestätigungen an Interessenten aus cfmArt (src/app/51-bestaetigung.js) in fünf Farbtönen: assets/mail/cf-<grafik>-<ton>.gif/.png.
   Braucht Google Chrome und ffmpeg. Nach Änderungen an den Zeichnungen oder Farben ausführen: node src/mail-grafiken.mjs [msg|cf] */
import { spawn, execFile } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
const run = promisify(execFile), R = new URL('.', import.meta.url).pathname, OUT = R + '../assets/mail/', FPS = 20, W = 560, H = 250;
const cut = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b));
const js = cut(readFileSync(R + 'app/15c-popups.js', 'utf8'), 'function popArt(', '/* repArt:Anfang') + cut(readFileSync(R + 'app/50-nachrichten.js', 'utf8'), 'function msgArt(', '/* ---- Inhalt eines Popups') + cut(readFileSync(R + 'app/51-bestaetigung.js', 'utf8'), 'function cfmArt(', '/* ---- Einstellungen im Reiter');
// Farbtöne: [Pastell (--brandP), helle Fläche (--brandS)], Pastell wie CF_TONES in automation-mail.mjs
const TONES = { lila: ['#c9bfff', '#f0edff'], blau: ['#c3dcff', '#e9f2ff'], gruen: ['#bde9d8', '#e5f6ee'], warm: ['#ffd8ad', '#fff1df'], grau: ['#d6d6dc', '#ededf1'] };
const css = readFileSync(R + 'grafik.css', 'utf8') + readFileSync(R + 'app.css', 'utf8');
const html = `<!doctype html><meta charset="utf-8"><style>${css}\nhtml,body{margin:0;background:#fff!important;overflow:hidden}#x{width:${W}px;height:${H}px}#x .bwpa{margin:0;padding:22px 0 18px;border-radius:0}#x .bwpa svg{max-width:400px}</style><div id="x"></div><script>${js}
const TONES = ${JSON.stringify(TONES)};
function show(k, t){ const x = document.getElementById('x'); if(t){ x.style.setProperty('--brandP', TONES[t][0]); x.style.setProperty('--brandS', TONES[t][1]); } x.innerHTML = t ? cfmArt(k) : msgArt(k); A = document.getAnimations(); A.forEach(a => a.pause()); return Math.max(...A.map(a => a.effect.getComputedTiming().endTime)); }
function at(t){ A.forEach(a => { a.currentTime = t; }); } var A = [];</script>`;
const tmp = mkdtempSync(join(tmpdir(), 'tt-mail-')); writeFileSync(tmp + '/x.html', html);
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--remote-debugging-port=0', `--user-data-dir=${tmp}/p`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const port = await new Promise((ok, no) => { let b = ''; chrome.stderr.on('data', d => { b += d; const m = b.match(/127\.0\.0\.1:(\d+)/); if (m) ok(m[1]); }); setTimeout(() => no(new Error('Chrome startet nicht')), 20000).unref(); });
async function page(scale) {
  const t = await (await fetch(`http://127.0.0.1:${port}/json/new?${encodeURIComponent('file://' + tmp + '/x.html')}`, { method: 'PUT' })).json(), ws = new WebSocket(t.webSocketDebuggerUrl), wait = {}; let n = 0;
  await new Promise(r => { ws.onopen = r; }); ws.onmessage = e => { const m = JSON.parse(e.data); wait[m.id]?.(m.result); };
  const send = (method, params = {}) => new Promise(r => { wait[++n] = r; ws.send(JSON.stringify({ id: n, method, params })); }), ev = async x => (await send('Runtime.evaluate', { expression: x, awaitPromise: true })).result?.value;
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: scale, mobile: false });
  while (await ev('document.readyState==="complete" && typeof show==="function"') !== true) await new Promise(r => setTimeout(r, 50));
  return { ev, shot: async f => writeFileSync(f, Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64')) };
}
async function art([k, t]) {
  const name = t ? `cf-${k}-${t}` : `msg-${k}`, p = await page(t ? 1.5 : 2), d = `${tmp}/${name}`, end = await p.ev(`show('${k}'${t ? `,'${t}'` : ''})`), n = Math.ceil(end / 1000 * FPS) + 1; mkdirSync(d);
  for (let i = 0; i < n; i++) { await p.ev(`at(${Math.min(end, i * 1000 / FPS)})`); await p.shot(`${d}/${String(i).padStart(3, '0')}.png`); }
  await p.shot(`${OUT}${name}.png`); if (t) await run('ffmpeg', ['-y', '-loglevel', 'error', '-i', `${OUT}${name}.png`, '-filter_complex', 'split[a][b];[a]palettegen=max_colors=256:reserve_transparent=0[p];[b][p]paletteuse=dither=none', '-frames:v', '1', '-update', '1', `${d}-k.png`]).then(() => writeFileSync(`${OUT}${name}.png`, readFileSync(`${d}-k.png`)));
  await run('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', `${d}/%03d.png`, '-filter_complex', 'split[a][b];[a]palettegen=max_colors=256:reserve_transparent=0:stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle', '-loop', '-1', `${OUT}${name}.gif`]);
  console.log(name, n + ' Bilder', Math.round(statSync(`${OUT}${name}.gif`).size / 1024) + ' KB', Math.round(end) + ' ms');
}
try { const only = process.argv[2] || '', K = [...(only === 'cf' ? [] : ['offen', 'neu', 'info', 'termin', 'lob', 'gruss'].map(k => [k])), ...(only === 'msg' ? [] : ['ok', 'profil', 'anruf', 'termin', 'sterne', 'danke'].flatMap(k => Object.keys(TONES).map(t => [k, t])))]; for (let i = 0; i < K.length; i += 3) await Promise.all(K.slice(i, i + 3).map(art)); }
finally { chrome.kill(); await new Promise(r => { chrome.once('exit', r); setTimeout(r, 3000); }); rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
