/* ---------- Angebot als echte PDF-Datei, ohne Druckfenster ----------
   Baut dieselbe Seite wie die Vorschau unsichtbar auf und überträgt sie Element für Element in ein PDF: Flächen, Linien, Bilder und
   echter Text (durchsuchbar, scharf). Schrift ist Helvetica, die jedes Programm eingebaut hat; jede Zeile wird auf die Breite der
   Vorschau gebracht. Kommt ein Zeichen vor, das Helvetica im PDF nicht kennt (z. B. „ł“), wirft offerPdf einen Fehler und
   die Oberfläche nimmt den Druckdialog. */
var PF_W = {
  r:'278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584 0 744 1000 222 556 333 1000 556 556 333 1000 667 333 1000 1000 611 1000 1000 222 222 333 333 350 556 1000 333 1000 500 333 944 1000 500 667 278 333 556 556 556 556 260 556 333 737 370 556 584 0 737 333 400 549 333 333 333 576 537 278 333 333 365 556 834 834 834 611 667 667 667 667 667 667 1000 722 667 667 667 667 278 278 278 278 722 722 778 778 778 778 778 584 778 722 722 722 722 667 667 611 556 556 556 556 556 556 889 500 556 556 556 556 278 278 278 278 556 556 556 556 556 556 556 549 611 556 556 556 556 500 556 500'.split(' ').map(Number),
  b:'278 333 474 556 556 889 722 238 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 333 333 584 584 584 611 975 722 722 722 722 667 611 778 722 278 556 722 611 833 722 778 667 778 722 667 611 722 667 944 667 667 611 333 278 333 584 556 333 556 611 556 611 556 333 611 611 278 278 556 278 889 611 611 611 611 389 556 333 611 556 778 556 556 500 389 280 389 584 0 744 1000 278 556 500 1000 556 556 333 1000 667 333 1000 1000 611 1000 1000 278 278 500 500 350 556 1000 333 1000 556 333 944 1000 500 667 278 333 556 556 556 556 280 556 333 737 370 556 584 0 737 333 400 549 333 333 333 576 556 278 333 333 365 556 834 834 834 611 722 722 722 722 722 722 1000 722 667 667 667 667 278 278 278 278 722 722 778 778 778 778 778 584 778 722 722 722 722 667 667 611 556 556 556 556 556 556 889 556 556 556 556 556 278 278 278 278 611 611 611 611 611 611 611 549 611 611 611 611 611 556 611 556'.split(' ').map(Number)
};
/* Text → Zeichencodes der PDF-Schrift (Windows-1252), null = Zeichen gibt es dort nicht */
function pfCodes(s){
  var X = {8364:128, 8218:130, 402:131, 8222:132, 8230:133, 8224:134, 8225:135, 8240:137, 352:138, 8249:139, 338:140, 381:142, 8216:145, 8217:146, 8220:147, 8221:148, 8226:149, 8211:150, 8212:151, 8482:153, 353:154, 8250:155, 339:156, 382:158, 376:159, 8722:150, 160:32, 8239:32, 8201:32, 8209:45, 173:-1, 8203:-1, 10:32, 9:32, 13:32}, out = [];
  s = String(s).normalize('NFC');
  for(var i = 0; i < s.length; i++){ var c = s.charCodeAt(i), v = X[c] != null ? X[c] : (c >= 32 && c < 127) || (c >= 161 && c < 256) ? c : null; if(v == null) return null; if(v >= 0) out.push(v); }
  return out;
}
function pfWidth(codes, bold){ var w = PF_W[bold ? 'b' : 'r']; return codes.reduce(function(n, c){ return n + (w[c - 32] || 0); }, 0) / 1000; }
/* Fertige Seiten ([{ops, imgs}]) zu einer Datei zusammensetzen. imgs: {name:{w, h, bytes (JPEG)}} */
function pfFile(pages, imgs, title){
  var enc = function(s){ var b = new Uint8Array(s.length); for(var i = 0; i < s.length; i++) b[i] = s.charCodeAt(i) & 255; return b; };
  var parts = [], len = 0, off = [], put = function(x){ var b = typeof x === 'string' ? enc(x) : x; parts.push(b); len += b.length; }, obj = function(n, head, data){ off[n] = len; put(n + ' 0 obj\n' + head); if(data != null){ put('\nstream\n'); put(data); put('\nendstream'); } put('\nendobj\n'); };
  var u16 = 'FEFF'; String(title || '').split('').forEach(function(c){ u16 += ('000' + c.charCodeAt(0).toString(16)).slice(-4); });
  var names = Object.keys(imgs), n = 6 + names.length, kids = pages.map(function(_, i){ return (n + i * 2) + ' 0 R'; });
  put('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  obj(1, '<</Type/Catalog/Pages 2 0 R/Lang(de-DE)/ViewerPreferences<</DisplayDocTitle true>>>>');
  obj(2, '<</Type/Pages/Count ' + pages.length + '/Kids[' + kids.join(' ') + ']>>');
  obj(3, '<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>'); obj(4, '<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>');
  obj(5, '<</Title<' + u16 + '>/Producer(TapTell)>>');
  names.forEach(function(k, i){ var m = imgs[k]; obj(6 + i, '<</Type/XObject/Subtype/Image/Width ' + m.w + '/Height ' + m.h + '/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ' + m.bytes.length + '>>', m.bytes); });
  pages.forEach(function(ops, i){
    obj(n + i * 2, '<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</Font<</F1 3 0 R/F2 4 0 R>>/XObject<<' + names.map(function(k, j){ return '/' + k + ' ' + (6 + j) + ' 0 R'; }).join('') + '>>>>/Contents ' + (n + i * 2 + 1) + ' 0 R>>');
    var s = enc(ops); obj(n + i * 2 + 1, '<</Length ' + s.length + '>>', s);
  });
  var at = len, cnt = n + pages.length * 2;
  put('xref\n0 ' + cnt + '\n0000000000 65535 f \n'); for(var i = 1; i < cnt; i++) put(('000000000' + off[i]).slice(-10) + ' 00000 n \n');
  put('trailer\n<</Size ' + cnt + '/Root 1 0 R/Info 5 0 R>>\nstartxref\n' + at + '\n%%EOF');
  var all = new Uint8Array(len), p = 0; parts.forEach(function(b){ all.set(b, p); p += b.length; }); return all;
}
/* Wo eine neue Seite beginnt: nie mitten in einer Zeile oder einem Block. boxes = [oben, unten], Maße in CSS-Pixeln */
function pfBreaks(h, boxes, first, next){
  var cuts = [0], lim = first;
  while(h > lim + .5 && cuts.length < 30){
    var y = lim; boxes.forEach(function(b){ if(b[0] < lim && b[1] > lim + .5 && b[0] > cuts[cuts.length - 1] + 40) y = Math.min(y, b[0]); });
    cuts.push(y); lim = y + next;
  }
  return cuts;
}
async function offerPdf(html, title){
  var fr = document.createElement('iframe'); fr.setAttribute('aria-hidden', 'true'); fr.tabIndex = -1; fr.style.cssText = 'position:fixed;left:-9999px;top:0;width:794px;height:1123px;border:0;visibility:hidden'; document.body.appendChild(fr);
  try{
    var d = fr.contentDocument, w = fr.contentWindow; d.open(); d.write(html); d.close();
    await Promise.all([].map.call(d.images, function(i){ return i.complete ? 0 : new Promise(function(r){ i.onload = i.onerror = r; setTimeout(r, 6000); }); }));
    if(d.fonts){ d.body.offsetHeight; await Promise.race([d.fonts.ready, new Promise(function(r){ setTimeout(r, 4000); })]); }
    var cv = document.createElement('canvas').getContext('2d', {willReadFrequently:true}), CC = {};
    cv.canvas.width = cv.canvas.height = 1;
    var rgba = function(c){ if(CC[c]) return CC[c]; cv.clearRect(0, 0, 1, 1); cv.fillStyle = '#000'; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); var p = cv.getImageData(0, 0, 1, 1).data; return CC[c] = [p[0], p[1], p[2], p[3] / 255]; };
    var mix = function(c, a, bg){ return [0, 1, 2].map(function(i){ return Math.round(c[i] * a + bg[i] * (1 - a)); }); };
    /* Alles einsammeln: {y, b, f(top)} – f schreibt die Befehle für die Seite, die bei top beginnt */
    var out = [], imgs = {}, boxes = [], n = 0, pend = [], N = function(x){ return (Math.round(x * 1000) / 1000).toString(); }, K = .75, H = 841.89;
    var col = function(c){ return c.slice(0, 3).map(function(v){ return N(v / 255); }).join(' '); };
    var path = function(x, y, bw, bh, r){ r = Math.min(r, bw / 2, bh / 2); if(r < .3) return [x, y, bw, bh].map(N).join(' ') + ' re'; var k = r * .5523, X = x + bw, Y = y + bh; return N(x + r) + ' ' + N(y) + ' m ' + N(X - r) + ' ' + N(y) + ' l ' + [X - r + k, y, X, y + r - k, X, y + r].map(N).join(' ') + ' c ' + N(X) + ' ' + N(Y - r) + ' l ' + [X, Y - r + k, X - r + k, Y, X - r, Y].map(N).join(' ') + ' c ' + N(x + r) + ' ' + N(Y) + ' l ' + [x + r - k, Y, x, Y - r + k, x, Y - r].map(N).join(' ') + ' c ' + N(x) + ' ' + N(y + r) + ' l ' + [x, y + r - k, x + r - k, y, x + r, y].map(N).join(' ') + ' c h'; };
    var rect = function(x, y, bw, bh, c, r){ if(bw <= 0 || bh <= 0) return; out.push({y:y, b:y + bh, f:function(t){ return col(c) + ' rg ' + path(x * K, H - (y - t + bh) * K, bw * K, bh * K, (r || 0) * K) + ' f'; }}); };
    var rad = function(v, r){ return /%/.test(v) ? Math.min(r.width, r.height) * parseFloat(v) / 100 : parseFloat(v) || 0; };
    var text = function(node, cs, bg, op){
      var s = node.nodeValue, re = /\S+/g, m, runs = [], rg = d.createRange(); if(!s.trim()) return;
      while((m = re.exec(s))){
        rg.setStart(node, m.index); rg.setEnd(node, m.index + m[0].length); var rs = [].filter.call(rg.getClientRects(), function(q){ return q.width > 0; }); if(!rs.length) continue;
        /* Wort über mehrere Zeilen getrennt (sehr lange Adressen): Zeichen für Zeichen aufteilen */
        var bits = []; if(rs.length > 1 && Math.abs(rs[0].top - rs[rs.length - 1].top) > 2){ for(var i = 0; i < m[0].length; i++){ rg.setStart(node, m.index + i); rg.setEnd(node, m.index + i + 1); var q = rg.getBoundingClientRect(), z = bits[bits.length - 1]; if(z && Math.abs(z.r.top - q.top) < 2) z.e = m.index + i + 1; else bits.push({a:m.index + i, e:m.index + i + 1, r:q}); } } else bits = [{a:m.index, e:m.index + m[0].length, r:rs[0]}];
        bits.forEach(function(x){ var l = runs[runs.length - 1]; if(l && Math.abs(l.r.top - x.r.top) < 2) l.e = x.e; else runs.push(x); });
      }
      var fs = parseFloat(cs.fontSize), bold = +cs.fontWeight >= 550, c0 = rgba(cs.color), c = mix(c0, c0[3] * op, bg), strike = /line-through/.test(cs.textDecorationLine);
      runs.forEach(function(x){
        rg.setStart(node, x.a); rg.setEnd(node, x.e); var r = rg.getBoundingClientRect(), t = s.slice(x.a, x.e).replace(/\s+/g, ' '), codes = pfCodes(cs.textTransform === 'uppercase' ? t.toUpperCase() : t);
        if(!codes) throw new Error('zeichen'); if(!codes.length) return;
        var base = r.top + r.height * .8, tz = Math.max(50, Math.min(150, r.width / (pfWidth(codes, bold) * fs) * 100)), str = codes.map(function(v){ return v === 40 || v === 41 || v === 92 ? '\\' + String.fromCharCode(v) : String.fromCharCode(v); }).join('');
        out.push({y:r.top, b:r.bottom, f:function(top){ var y = H - (base - top) * K; return 'BT /F' + (bold ? 2 : 1) + ' ' + N(fs * K) + ' Tf ' + N(tz) + ' Tz ' + col(c) + ' rg ' + N(r.left * K) + ' ' + N(y) + ' Td (' + str + ') Tj ET' + (strike ? ' ' + col(c) + ' rg ' + [r.left * K, y + fs * K * .27, r.width * K, Math.max(.5, fs * K * .06)].map(N).join(' ') + ' re f' : ''); }});
      });
    };
    var walk = function(el, bg, op){
      var cs = w.getComputedStyle(el), r = el.getBoundingClientRect(); if(cs.display === 'none') return; op *= +cs.opacity;
      var c = rgba(cs.backgroundColor), ra = rad(cs.borderTopLeftRadius, r); if(c[3] > .01){ bg = mix(c, c[3] * op, bg); if(el !== d.body && el !== d.documentElement) rect(r.left, r.top, r.width, r.height, bg, ra); }
      [['Top', r.left, r.top, r.width, 0], ['Bottom', r.left, r.bottom, r.width, 1]].forEach(function(e){ var bw = parseFloat(cs['border' + e[0] + 'Width']), bc = rgba(cs['border' + e[0] + 'Color']); if(bw && cs['border' + e[0] + 'Style'] !== 'none' && bc[3]) rect(e[1], e[4] ? e[2] - bw : e[2], e[3], bw, mix(bc, bc[3] * op, bg)); });
      if(/^(TR|H1|H2|FOOTER|HEADER)$/.test(el.tagName) || /(^| )(bt|sm|hero|top|two|in|ad)( |$)/.test(el.className)) boxes.push([r.top, r.bottom]);
      if(el.tagName === 'LI'){ var ps = w.getComputedStyle(el, '::before'); if(ps.position === 'absolute'){ var pc = rgba(ps.backgroundColor), pw = parseFloat(ps.width), ph = parseFloat(ps.height); rect(r.left + (parseFloat(ps.left) || 0), r.top + (parseFloat(ps.top) || 0), pw, ph, mix(pc, pc[3] * op, bg), pw / 2); } }
      if(el.tagName === 'IMG'){ if(r.width > 1 && r.height > 1) pend.push([el, cs, r, bg, ra, out.push({y:r.top, b:r.bottom, f:function(){ return ''; }}) - 1]); return; }
      [].forEach.call(el.childNodes, function(k){ if(k.nodeType === 3) text(k, cs, bg, op); else if(k.nodeType === 1 && !/^(STYLE|SCRIPT)$/.test(k.tagName)) walk(k, bg, op); });
    };
    walk(d.body, [255, 255, 255], 1);
    await Promise.all(pend.map(async function(p){
      var el = p[0], cs = p[1], r = p[2], L = parseFloat(cs.paddingLeft) || 0, T0 = parseFloat(cs.paddingTop) || 0, bw = r.width - 2 * L, bh = r.height - 2 * T0, im = new Image();
      im.crossOrigin = 'anonymous'; await new Promise(function(ok){ im.onload = im.onerror = ok; setTimeout(ok, 6000); im.src = el.src; });
      var iw = im.naturalWidth || el.naturalWidth, ih = im.naturalHeight || el.naturalHeight; if(!im.naturalWidth && !/svg/i.test(el.src) || !iw || !ih) return;
      var S = 3, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = Math.round(bw * S); c.height = Math.round(bh * S); x.fillStyle = 'rgb(' + p[3].join(',') + ')'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high';
      var k = cs.objectFit === 'cover' ? Math.max(c.width / iw, c.height / ih) : cs.objectFit === 'contain' ? Math.min(c.width / iw, c.height / ih) : 0, dw = k ? iw * k : c.width, dh = k ? ih * k : c.height;
      x.drawImage(im, (c.width - dw) / 2, (c.height - dh) / 2, dw, dh);
      var bin; try{ bin = atob(c.toDataURL('image/jpeg', .92).split(',')[1]); }catch(e){ return; }
      var by = new Uint8Array(bin.length); for(var i = 0; i < bin.length; i++) by[i] = bin.charCodeAt(i);
      var nm = 'I' + (++n); imgs[nm] = {w:c.width, h:c.height, bytes:by};
      out[p[5]].f = function(t){ var X = (r.left + L) * K, Y = H - (r.top + T0 + bh - t) * K; return 'q ' + path(X, Y, bw * K, bh * K, L ? 0 : p[4] * K) + ' W n ' + [bw * K, 0, 0, bh * K, X, Y].map(N).join(' ') + ' cm /' + nm + ' Do Q'; };
    }));
    /* Ränder wie im Druck: unten 11 mm frei, ab Seite 2 oben 13 mm */
    var end = Math.max.apply(null, out.map(function(o){ return o.b; })), cuts = pfBreaks(end, boxes, 1123 - 41.6, 1123 - 41.6 - 49.1);
    var pages = cuts.map(function(y, i){ var to = cuts[i + 1] == null ? Infinity : cuts[i + 1], top = i ? y - 49.1 : 0; return '1 1 1 rg 0 0 595.28 841.89 re f\n' + out.filter(function(o){ return o.y >= y - .5 && o.y < to - .5; }).map(function(o){ return o.f(top); }).join('\n'); });
    return new Blob([pfFile(pages, imgs, title)], {type:'application/pdf'});
  } finally { fr.remove(); }
}
/* Am Handy das Teilen-Menü (Mail, WhatsApp, Dateien) samt Text, am Computer ein Download */
async function offerGive(blob, name, sub, txt){
  if(matchMedia('(pointer:coarse)').matches && navigator.canShare){
    var f = new File([blob], name, {type:'application/pdf'}), s = {files:[f], title:sub, text:txt};
    if(navigator.canShare(s)) try{ await navigator.share(s); return 'share'; }catch(e){ if(e && e.name === 'AbortError') return 'stop'; }
  }
  var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(a.href); }, 60000); return 'file';
}
