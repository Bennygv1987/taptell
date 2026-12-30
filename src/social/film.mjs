#!/usr/bin/env node
// Reel bauen: social/<id>/film.json → social/<id>/reel.mp4 (1080 × 1920, 30 Bilder/s, mit Ton) und titel.jpg.
//   node src/social/film.mjs <id>              ganzes Reel
//   node src/social/film.mjs <id> 0 1.2 3.5    nur Standbilder zu diesen Sekunden → social/<id>/probe.jpg
import { spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, rmSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { ton } from './ton.mjs';
const HIER = import.meta.dirname, ROOT = path.resolve(HIER, '../..'), FPS = 30, [id, ...nur] = process.argv.slice(2);
if (!/^[a-z0-9-]+$/.test(id ?? '')) { console.error('Aufruf: node src/social/film.mjs <id> [Sekunden …]'); process.exit(1); }
const ORT = path.join(ROOT, 'social', id), film = JSON.parse(readFileSync(path.join(ORT, 'film.json'))); film.symbol = readFileSync(path.join(ROOT, 'src/logo-symbol.svg'), 'utf8');
const tmp = mkdtempSync(path.join(tmpdir(), 'tt-film-')); mkdirSync(tmp + '/b');
const zeiten = nur.length ? nur.map(Number) : Array.from({ length: Math.round(film.dauer * FPS) }, (_, i) => i / FPS), datei = (i) => `${tmp}/b/${String(i).padStart(4, '0')}.jpg`;
const offen = [];
async function chrome(nr) { // ein eigener Chrome je Arbeiter, ferngesteuert über das DevTools-Protokoll
  const p = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--hide-scrollbars', '--force-color-profile=srgb', '--allow-file-access-from-files', '--no-first-run', '--remote-debugging-port=0', `--user-data-dir=${tmp}/p${nr}`, '--window-size=1080,2100', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] }); offen.push(p);
  const adr = await new Promise((ok, nein) => { let s = ''; p.stderr.on('data', (d) => { s += d; const m = s.match(/ws:\/\/\S+/); if (m) ok(m[0]); }); p.on('exit', () => nein(new Error('Chrome startet nicht'))); setTimeout(() => nein(new Error('Chrome antwortet nicht')), 20000).unref(); });
  const ziel = (await (await fetch(`http://${new URL(adr).host}/json/list`)).json()).find((x) => x.type === 'page');
  const ws = new WebSocket(ziel.webSocketDebuggerUrl), warten = new Map(); let n = 0, geladen; await new Promise((ok) => { ws.onopen = ok; });
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.method === 'Page.loadEventFired') geladen?.(); const w = warten.get(d.id); if (w) { warten.delete(d.id); d.error ? w[1](new Error(d.error.message)) : w[0](d.result); } };
  const ruf = (method, params = {}) => new Promise((ok, nein) => { warten.set(++n, [ok, nein]); ws.send(JSON.stringify({ id: n, method, params })); });
  const js = async (expression) => { const r = await ruf('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? 'Fehler auf der Seite'); return r.result.value; };
  await ruf('Page.enable'); await ruf('Emulation.setDeviceMetricsOverride', { width: 1080, height: 1920, deviceScaleFactor: 1, mobile: false });
  const da = new Promise((ok) => { geladen = ok; }); await ruf('Page.navigate', { url: 'file://' + path.join(HIER, film.vorlage ? `film-${film.vorlage}.html` : 'film.html') }); await da;
  const w = await js(`start(${JSON.stringify(film)})`); if (w.length) throw new Error(w.join('\n'));
  return async (i) => { await js(`seek(${zeiten[i]});new Promise(o=>requestAnimationFrame(()=>o()))`); writeFileSync(datei(i), Buffer.from((await ruf('Page.captureScreenshot', { format: 'jpeg', quality: 98 })).data, 'base64')); };
}
try {
  const t0 = Date.now(); let i = 0;
  await Promise.all(Array.from({ length: Math.min(5, zeiten.length) }, async (_, nr) => { const bild = await chrome(nr); while (i < zeiten.length) await bild(i++); }));
  const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a], { stdio: 'inherit' });
  if (nur.length) ff('-i', `${tmp}/b/%04d.jpg`, '-vf', `scale=432:-2,tile=${Math.min(5, zeiten.length)}x${Math.ceil(zeiten.length / 5)}:padding=12:color=0x99999f`, '-frames:v', '1', '-q:v', '2', path.join(ORT, 'probe.jpg'));
  else {
    writeFileSync(tmp + '/ton.wav', ton(film));
    ff('-framerate', String(FPS), '-i', `${tmp}/b/%04d.jpg`, '-i', tmp + '/ton.wav', '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709:flags=lanczos+accurate_rnd+full_chroma_int+full_chroma_inp,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '13', '-maxrate', '20M', '-bufsize', '30M', '-profile:v', 'high', '-g', '60', '-bf', '2', '-flags', '+cgop', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-af', 'loudnorm=I=-15:TP=-1.5', '-ar', '48000', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', '-shortest', path.join(ORT, 'reel.mp4'));
    ff('-i', datei(Math.round((film.titel ?? 0) * FPS)), '-q:v', '2', path.join(ORT, 'titel.jpg'));
  }
  console.log('OK', id, zeiten.length, 'Bilder in', Math.round((Date.now() - t0) / 1000), 's');
} finally { offen.forEach((p) => p.kill()); await new Promise((ok) => setTimeout(ok, 400)); rmSync(tmp, { recursive: true, force: true, maxRetries: 5 }); }
