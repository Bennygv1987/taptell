// Dashboard-Code wie im Build zusammengesetzt (src/app/*.js)
import { readFileSync, readdirSync } from 'node:fs';
const dir = new URL('../src/app/', import.meta.url);
export const appSrc = '(function(){\n"use strict";\n' + readdirSync(dir).filter((f) => f.endsWith('.js')).sort().map((f) => readFileSync(new URL(f, dir), 'utf8')).join('') + '})();\n';
