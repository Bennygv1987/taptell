#!/usr/bin/env node
/* Grafiken für das Element „Grafik“ im Funnel: assets/grafik/<name>.svg, jede mit ihren eigenen Stilen und Farben aus --brandP / --brandS.
   Der Player lädt nur die eine Datei, die auf der Seite steht (FP.graf in src/player.js). Zeichnungen: src/grafiken.js, cfmArt und msgArt.
   Nach Änderungen ausführen: node src/grafiken.mjs, danach node src/mail-grafiken.mjs cf <name> */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { CF_ARTS } from '../supabase/functions/_shared/automation-mail.mjs';
const R = new URL('.', import.meta.url).pathname, rd = f => readFileSync(R + f, 'utf8'), cut = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b));
export const artJs = cut(rd('app/15c-popups.js'), 'function popArt(', '/* repArt:Anfang') + cut(rd('app/50-nachrichten.js'), 'function msgArt(', '/* ---- Inhalt eines Popups') + cut(rd('app/51-bestaetigung.js'), 'function cfmArt(', '/* ---- Einstellungen im Reiter') + rd('grafiken.js') + '\nfunction anyArt(k){ return grfArt(k) || cfmArt(k); }\n';
const anyArt = new Function(artJs + 'return anyArt;')(), css = (rd('grafik.css') + rd('app.css') + rd('grafiken.css')).replace(/\/\*[\s\S]*?\*\//g, '');
const frames = {}; for (const m of css.matchAll(/@keyframes (\w+)(\{(?:[^{}]*\{[^{}]*\})+\s*\})/g)) if (!(m[1] in frames) || !/^pop(In)?$/.test(m[1])) frames[m[1]] = m[2];
const plain = css.replace(/@keyframes \w+\{(?:[^{}]*\{[^{}]*\})+\s*\}/g, '').replace(/@media[^{]*\{(?:[^{}]*\{[^{}]*\})*\s*\}/g, '');
const VARS = '--card:#fff;--ink:#18181b;--n100:#f4f4f5;--n150:#ececef;--n200:#e4e4e7;--n300:#d4d4d8;--n500:#71717a;--ease-out:cubic-bezier(.23,1,.32,1);--ease-in-out:cubic-bezier(.77,0,.175,1)';
mkdirSync(R + '../assets/grafik', { recursive: true });
for (const [k] of CF_ARTS) {
  const h = anyArt(k), g = /class="bwpa (g-\w+)"/.exec(h)[1], used = new Set([...h.matchAll(/class="([^"]+)"/g)].flatMap(m => m[1].split(/\s+/)));
  const rules = [...plain.matchAll(/([^{}]+)\{([^{}]*)\}/g)].flatMap(([, sel, body]) => {
    const s = sel.split(',').map(x => x.trim()).filter(x => (x.startsWith('.' + g + ' ') || /^\.bwpa [\w.]/.test(x)) && x !== '.bwpa svg' && (x.match(/\.([\w-]+)/g) || []).every(c => used.has(c.slice(1))));
    return s.length ? [s.map(x => x.replace('.' + g, '.ttg-' + k).replace('.bwpa', '.ttg-' + k)).join(',') + '{' + body.trim() + '}'] : [];
  });
  const kf = Object.keys(frames).filter(n => rules.some(r => new RegExp('\\b' + n + ' \\d').test(r))), name = s => kf.reduce((t, n) => t.replace(new RegExp('\\b' + n + '(?= \\d)', 'g'), 'ttg' + n), s);
  const inner = h.slice(h.indexOf('<svg'), h.lastIndexOf('</svg>')).replace(/<svg[^>]*>/, '');
  for (const [, v] of rules.join('').matchAll(/var\((--n\d+)\)/g)) if (!VARS.includes(v + ':')) throw new Error(k + ': ' + v + ' fehlt in VARS');
  const st = `.ttg-${k}{${VARS};stroke:none}` + name(rules.join('')) + kf.map(n => '@keyframes ttg' + n + frames[n]).join('')
    + `@media (prefers-reduced-motion:reduce){.ttg-${k} *{animation:none!important}}`;
  const out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 168" class="ttg-${k}" style="--brandP:var(--gP,#c9bfff);--brandS:var(--gS,#f0edff)"><style>${st}</style>${inner}</svg>`;
  writeFileSync(R + `../assets/grafik/${k}.svg`, out); console.log(k, (out.length / 1024).toFixed(1) + ' KB', kf.length);
}
