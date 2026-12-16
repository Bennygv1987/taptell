/* ================= Text direkt im Vorschaubild bearbeiten =================
   Doppelklick auf Überschrift, Text, Badge, Button oder Frage – oder ein zweiter Klick auf ein markiertes Element.
   Formatierung über die schwebende Leiste oder ⌘B / ⌘I / ⌘U. Gespeichert wird im gewohnten Text-Format (**fett**, *kursiv*, ++unterstrichen++, __Hervorhebung__, ==Akzent==, [[Marker]]). */
var INL = {heading:{sel:'.fp-h1,.fp-h2,.fp-h3', k:'text', multi:true}, text:{sel:'.fp-txt', k:'text', multi:true}, badge:{sel:'.fp-badge', k:'text'}, button:{sel:'.fp-btn .ln,.fp-btn>span:first-child', k:'label'}, choice:{sel:'.fp-q', k:'question', multi:true}, checkbox:{sel:'.fp-cb > span:last-child', k:'text', multi:true}};
var inl = null;
function inlTarget(blk, b){ var c = b && INL[b.type]; if(!c || !blk) return null; var el = blk.querySelector(c.sel); return el ? {el:el, cfg:c} : null; }
/* HTML aus dem Bearbeitungsfeld zurück ins Text-Format */
function htmlToMd(root){
  var walk = function(n){
    if(n.nodeType === 3){
      var text = n.nodeValue.replace(/ /g, ' ');
      for(var parent = n.parentElement; parent && parent !== root; parent = parent.parentElement){
        var color = parent.style.color || (parent.tagName === 'FONT' && parent.getAttribute('color'));
        if(color) return '{farbe:'+toHex(color)+'}'+text+'{/farbe}';
      }
      return text;
    }
    if(n.nodeType !== 1) return '';
    var tag = n.tagName.toLowerCase(), cl = n.classList;
    if(n.hasAttribute('data-ai')) return '{anim:'+n.getAttribute('data-ai')+'}';
    if(tag === 'svg' || cl.contains('rq') || cl.contains('fp-var-x')) return '';
    if(tag === 'br') return '\n';
    var inner = [].map.call(n.childNodes, walk).join(''), st = n.style || {};
    if(!inner.replace(/\n/g, '').trim()) return inner;
    var a = '', z = '';
    if(cl.contains('fp-ul')){ a = z = '__'; }
    else if(cl.contains('fp-hl')){ a = z = '=='; }
    else if(tag === 'mark' || cl.contains('fp-mk')){ a = '[['; z = ']]'; }
    else if(tag === 'a'){ a = '['; z = '](' + (n.getAttribute('href') || '') + ')'; }
    var b = tag === 'b' || tag === 'strong' || st.fontWeight === 'bold' || +st.fontWeight >= 600;
    var i = tag === 'i' || tag === 'em' || st.fontStyle === 'italic';
    var u = tag === 'u' || /underline/.test(st.textDecoration || '');
    if(u) inner = '++' + inner + '++';
    if(i) inner = '*' + inner + '*';
    if(b) inner = '**' + inner + '**';
    var out = a + inner + z;
    return (tag === 'div' || tag === 'p') ? '\n' + out : out;
  };
  return [].map.call(root.childNodes, walk).join('').replace(/^\n/, '').replace(/\*\*\*\*/g, '').replace(/\n{3,}/g, '\n\n');
}
function inlStart(bid, x, y){
  var b = selBlock(); if(!b || b.id !== bid) return;
  var blk = $('#scr .fp-b[data-bid="'+bid+'"]'), t = inlTarget(blk, b); if(!t) return;
  if(inl) inlFinish();
  snap(true);
  var raw = String(b.props[t.cfg.k] || '');
  t.el.innerHTML = FP.md(raw) || '';
  t.el.querySelectorAll('svg').forEach(function(sv){ sv.setAttribute('contenteditable', 'false'); });
  t.el.setAttribute('contenteditable', 'true'); t.el.setAttribute('spellcheck', 'true');
  blk.classList.add('editing'); blk.removeAttribute('draggable');
  inl = {bid:bid, b:b, el:t.el, k:t.cfg.k, multi:!!t.cfg.multi, blk:blk};
  t.el.addEventListener('input', inlInput);
  t.el.addEventListener('keydown', inlKey);
  t.el.addEventListener('paste', inlPaste);
  t.el.focus();
  /* Cursor dorthin, wo geklickt wurde – sonst ans Ende */
  var r = null;
  if(x != null && document.caretRangeFromPoint) r = document.caretRangeFromPoint(x, y);
  if(!r || !t.el.contains(r.startContainer)){ r = document.createRange(); r.selectNodeContents(t.el); r.collapse(false); }
  var sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
  var tool = $('#btool'); if(tool) tool.style.visibility = 'hidden';
  inlBar();
}
function inlInput(){ if(!inl) return; inl.b.props[inl.k] = htmlToMd(inl.el); touch(); var f = $('#rp [data-p="'+inl.k+'"]'); if(f && document.activeElement !== f) f.value = inl.b.props[inl.k]; inlPlace(); }
function inlKey(e){
  if(e.key === 'Escape'){ e.preventDefault(); inlStop(); return; }
  if(e.key === 'Enter'){ e.preventDefault(); if(inl.multi && !e.metaKey && !e.ctrlKey) document.execCommand('insertLineBreak'); else inlStop(); return; }
  var mod = e.metaKey || e.ctrlKey, k = e.key.toLowerCase();
  if(mod && (k === 'b' || k === 'i' || k === 'u')){ e.preventDefault(); inlCmd(k === 'b' ? 'bold' : k === 'i' ? 'italic' : 'underline'); }
  if(mod && k === 'z'){ e.stopPropagation(); }
}
function inlPaste(e){ e.preventDefault(); var t = (e.clipboardData || window.clipboardData).getData('text/plain'); document.execCommand('insertText', false, inl && !inl.multi ? t.replace(/\s*\n\s*/g, ' ') : t); }
/* Speichern ohne Neuaufbau (z. B. kurz bevor die Vorschau ohnehin neu gezeichnet wird) */
function inlFinish(){
  if(!inl) return; var it = inl; inl = null;
  it.b.props[it.k] = htmlToMd(it.el); touch();
  it.el.removeEventListener('input', inlInput); it.el.removeEventListener('keydown', inlKey); it.el.removeEventListener('paste', inlPaste);
  var bar = $('#inlbar'); if(bar) bar.remove();
  var tool = $('#btool'); if(tool) tool.style.visibility = '';
}
function inlStop(){ if(!inl) return; inlFinish(); renderCanvas(true); renderRight(); }
/* Fett, kursiv, unterstrichen als echte Tags setzen – execCommand würde bei fetten Überschriften das Fett entfernen */
var INL_TAG = {bold:['strong','strong,b'], italic:['em','em,i'], underline:['u','u']};
function inlCmd(cmd){ if(!inl) return; inl.el.focus(); var t = INL_TAG[cmd]; inlWrap(t[1], t[0]); }
/* Markierten Text mit Hervorhebung, Akzent oder Marker versehen (oder wieder entfernen) */
function inlWrap(match, tag){
  var cls = /^[\w-]+$/.test(match) && match.indexOf('fp-') === 0 ? match : '', q = cls ? '.' + cls : match;
  if(!inl) return; var sel = getSelection(); if(!sel.rangeCount) return; var r = sel.getRangeAt(0);
  var node = r.commonAncestorContainer; node = node.nodeType === 1 ? node : node.parentNode;
  var hit = node.closest(q);
  if(hit && inl.el.contains(hit)){
    hit.querySelectorAll('svg').forEach(function(sv){ sv.remove(); });
    while(hit.firstChild) hit.parentNode.insertBefore(hit.firstChild, hit); hit.remove();
  } else {
    if(r.collapsed) return;
    var w = document.createElement(tag); if(cls) w.className = cls; w.appendChild(r.extractContents());
    w.querySelectorAll(q).forEach(function(x){ while(x.firstChild) x.parentNode.insertBefore(x.firstChild, x); x.remove(); });
    if(cls === 'fp-ul'){ var tmp = document.createElement('div'); tmp.innerHTML = FP.md('__x__'); tmp.querySelectorAll('svg').forEach(function(sv){ sv.setAttribute('contenteditable', 'false'); w.appendChild(sv); }); }
    r.insertNode(w); sel.removeAllRanges(); var nr = document.createRange(); nr.selectNodeContents(w); sel.addRange(nr);
  }
  inlInput(); inlState();
}
function inlClear(){ if(!inl) return; var sel = getSelection(); if(!sel.rangeCount || sel.getRangeAt(0).collapsed){ inl.el.textContent = inl.el.textContent; } else { document.execCommand('removeFormat'); var r = sel.getRangeAt(0), node = r.commonAncestorContainer; node = node.nodeType === 1 ? node : node.parentNode; var hit = node.closest('.fp-ul,.fp-hl,mark'); if(hit && inl.el.contains(hit)){ hit.querySelectorAll('svg').forEach(function(sv){ sv.remove(); }); while(hit.firstChild) hit.parentNode.insertBefore(hit.firstChild, hit); hit.remove(); } } inlInput(); inlState(); }
function inlSize(d){
  if(!inl) return; var b = inl.b, cur = +b.props.size || Math.round(parseFloat(getComputedStyle(inl.el).fontSize));
  var nv = Math.max(10, Math.min(72, cur + d)); b.props.size = nv; inl.el.style.fontSize = nv + 'px'; touch(); inlPlace();
  var f = $('#rp [data-p="size"]'); if(f) f.value = nv;
}
/* Der native Farbdialog kann den Fokus und die aktuelle Textauswahl übernehmen. */
function inlPickInk(picker){
  var sel = getSelection(), range = sel.rangeCount ? sel.getRangeAt(0) : null;
  if(!range || !inl.el.contains(range.commonAncestorContainer)) range = inl.lastRange;
  if(!range || range.collapsed){ toast('Markiere zuerst den Text, den du einfärben möchtest'); return; }
  inl.inkRange = range.cloneRange();
  var start = range.startContainer;
  picker.value = toHex(getComputedStyle(start.nodeType === 1 ? start : start.parentElement).color);
  picker.click();
}
function inlApplyInk(picker){
  var range = inl && inl.inkRange;
  if(!range || !inl.el.contains(range.commonAncestorContainer)) return;
  inl.inkRange = null;
  inl.el.focus();
  var sel = getSelection(); sel.removeAllRanges(); sel.addRange(range);
  document.execCommand('foreColor', false, picker.value);
  inlInput(); inlState();
}
function inlAlign(v){ if(!inl) return; inl.b.props.align = v; inl.blk.style.textAlign = v; touch(); inlState(); inlPlace(); }
function inlBar(){
  var scr = $('#scr'); if(!scr || !inl) return;
  var old = $('#inlbar'); if(old) old.remove();
  var bar = document.createElement('div'); bar.className = 'inlbar'; bar.id = 'inlbar';
  var B = function(a, ic, t, v){ return '<button type="button" data-inl="'+a+'"'+(v ? ' data-v="'+v+'"' : '')+' title="'+t+'" aria-label="'+t+'">'+I(ic, 15)+'</button>'; };
  var sizeable = inl.b.type === 'heading' || inl.b.type === 'text' || inl.b.type === 'checkbox';
  bar.innerHTML = B('bold','fBold','Fett (⌘B)') + B('italic','fItalic','Kursiv (⌘I)') + B('underline','fUnder','Unterstrichen (⌘U)') + '<i></i>'
    + B('hl','fHl','Hervorheben (Stil im Design-Tab)') + B('accent','fAccent','Akzentfarbe') + B('ink','inkDrop','Schriftfarbe für markierten Text') + '<input type="color" class="inl-ink-picker" tabindex="-1" aria-label="Schriftfarbe wählen">' + B('mark','fMark','Marker') + B('link','link','Link') + '<i></i>'
    + (sizeable ? B('small','fSmall','Kleiner') + B('big','fBig','Größer') + '<i></i>' : '')
    + B('align','fLeft','Links','left') + B('align','fCenter','Mitte','center') + B('align','fRight','Rechts','right') + '<i></i>'
    + B('clear','fClear','Formatierung entfernen') + '<button type="button" class="ok" data-inl="done" title="Fertig (Esc)">Fertig</button>';
  var picker = bar.querySelector('.inl-ink-picker');
  picker.addEventListener('change', function(){ inlApplyInk(picker); });
  bar.addEventListener('mousedown', function(e){ e.preventDefault(); }); /* Markierung im Text behalten */
  bar.addEventListener('click', function(e){
    var btn = e.target.closest('[data-inl]'); if(!btn) return; var a = btn.getAttribute('data-inl');
    if(a === 'bold' || a === 'italic' || a === 'underline') inlCmd(a);
    else if(a === 'hl') inlWrap('fp-ul', 'span');
    else if(a === 'ink') inlPickInk(picker);
    else if(a === 'accent') inlWrap('fp-hl', 'span');
    else if(a === 'mark') inlWrap('fp-mk', 'mark');
    else if(a === 'small') inlSize(-2); else if(a === 'big') inlSize(2);
    else if(a === 'align') inlAlign(btn.getAttribute('data-v'));
    else if(a === 'clear') inlClear();
    else if(a === 'done') inlStop();
    else if(a === 'link'){
      var sel = getSelection(), r = sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null; if(!r || r.collapsed){ toast('Markiere zuerst den Text für den Link'); return; }
      promptBox('Link einfügen', 'Adresse (https://…)', 'https://', function(u){ if(!inl) return; inl.el.focus(); var s2 = getSelection(); s2.removeAllRanges(); s2.addRange(r); if(/^(https?:\/\/|mailto:)/.test(u)) document.execCommand('createLink', false, u); inlInput(); });
    }
  });
  document.body.appendChild(bar);
  if(!scr._inlScroll){ scr._inlScroll = true; scr.addEventListener('scroll', inlPlace, {passive:true}); }
  inlPlace(); inlState();
}
/* Leiste über der Markierung, sonst über dem Text; unter dem Text, wenn oben kein Platz ist */
function inlPlace(){
  var bar = $('#inlbar'), scr = $('#scr'); if(!bar || !scr || !inl) return;
  var sel = getSelection(), rr = null;
  if(sel.rangeCount && !sel.getRangeAt(0).collapsed && inl.el.contains(sel.getRangeAt(0).commonAncestorContainer)) rr = sel.getRangeAt(0).getBoundingClientRect();
  /* Feste Position im Fenster, damit die Leiste breiter als das Handy sein darf */
  var r = rr && rr.width ? rr : inl.el.getBoundingClientRect(), sr = scr.getBoundingClientRect();
  var top = r.top - bar.offsetHeight - 10, below = false;
  if(top < Math.max(8, sr.top - 40)){ top = r.bottom + 10; below = true; }
  bar.classList.toggle('below', below);
  bar.style.top = top + 'px';
  bar.style.left = Math.max(8, Math.min(innerWidth - bar.offsetWidth - 8, r.left + r.width / 2 - bar.offsetWidth / 2)) + 'px';
}
function inlState(){
  var bar = $('#inlbar'); if(!bar || !inl) return;
  var sel = getSelection(), node = sel.rangeCount ? sel.getRangeAt(0).commonAncestorContainer : null; node = node && (node.nodeType === 1 ? node : node.parentNode);
  if(node && inl.el.contains(node)){
    inl.lastRange = sel.getRangeAt(0).cloneRange();
    bar.querySelector('[data-inl="ink"]').style.setProperty('--ink-swatch', getComputedStyle(node).color);
  }
  [['bold','strong,b'],['italic','em,i'],['underline','u'],['hl','.fp-ul'],['accent','.fp-hl'],['mark','mark']].forEach(function(x){ var b2 = bar.querySelector('[data-inl="'+x[0]+'"]'); if(b2) b2.classList.toggle('on', !!(node && inl.el.contains(node) && node.closest(x[1]))); });
  var al = inl.b.props.align || 'left'; bar.querySelectorAll('[data-inl="align"]').forEach(function(b2){ b2.classList.toggle('on', b2.getAttribute('data-v') === al); });
}
document.addEventListener('click', function(e){ var a = e.target.closest && e.target.closest('#scr .fp-auto'); if(!a) return; e.preventDefault(); e.stopPropagation(); autoToButton(); }, true);
document.addEventListener('selectionchange', function(){ if(inl){ inlState(); inlPlace(); } });
window.addEventListener('resize', function(){ if(inl) inlPlace(); });
/* Doppelklick startet die Bearbeitung, ein zweiter Klick auf ein markiertes Element ebenso; Klick daneben beendet sie */
document.addEventListener('dblclick', function(e){
  var blk = e.target.closest && e.target.closest('#scr .fp-b[data-bid]'); if(!blk || inl && inl.blk === blk) return;
  var id = blk.getAttribute('data-bid'); if(S.sel !== id) selectBlock(id);
  var b = selBlock(); if(!b || !INL[b.type]) return;
  e.preventDefault(); inlStart(id, e.clientX, e.clientY);
});
document.addEventListener('mousedown', function(e){
  if(!inl) return;
  if(e.target.closest('#inlbar') || inl.el.contains(e.target) || e.target.closest('.mbg')) return;
  inlStop();
}, true);
document.addEventListener('click', function(e){
  if(inl || S.paint) return;
  var blk = e.target.closest && e.target.closest('#scr .fp-b[data-bid]'); if(!blk || e.target.closest('#btool')) return;
  var id = blk.getAttribute('data-bid'); if(S.sel !== id || e.detail > 1) return;
  var b = selBlock(), t = inlTarget(blk, b); if(!t) return;
  var r = t.el.getBoundingClientRect();
  if(e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom){ e.stopPropagation(); setTimeout(function(){ if(!inl) inlStart(id, e.clientX, e.clientY); }, 0); }
}, true);

/* Zeilenhöhe, die gerade gilt (Theme oder Vorlage), als Platzhalter */
function b0lh(p){ var t = (F() && F().theme) || {}, b = selBlock(); if(b && b.type === 'heading'){ var m = /\.fp-h1,\.fp-h2,\.fp-h3\{line-height:([\d.]+)/.exec(t.customCss || ''); return t.headingLh || (m ? m[1] : 1.15); } return t.lineHeight || 1.55; }
/* ================= Format übertragen (wie der Pinsel in Word) =================
   Kopiert alle Gestaltungs-Eigenschaften eines Elements – ohne Inhalt – und überträgt sie auf ein anderes, auch auf anderen Seiten.
   Gleicher Typ: sieht danach genauso aus. Anderer Typ: Stil, Abstände, Ausrichtung (bei Texten auch Größe und Zeilenhöhe). */
var FMT_SKIP = {id:1, text:1, label:1, question:1, desc:1, sub:1, options:1, items:1, src:1, photos:1, names:1, quote:1, name:1, role:1, img:1, url:1, before:1, after:1, labelBefore:1, labelAfter:1, alt:1, key:1, required:1, action:1, target:1, waNumber:1, waText:1, placeholder:1, inputType:1, min:1, max:1, step:1, def:1, unit:1, isQuantity:1, qtyFactor:1, routes:1, slots:1, blocked:1, excludeDays:1, days:1, offset:1, dur:1, where:1, code:1, score:1, count:1, source:1, title:1, totalLabel:1, prefix:1, note:1, cta:1, hint:1, accept:1, minutes:1, texts:1, json:1, emojis:1, faceLabels:1, minLabel:1, maxLabel:1, multi:1, maxSelect:1, autoNext:1, showPrices:1, validDays:1, more:1, rows:1, x:1, y:1, duration:1, start:1, logic:1, pos:1, noHolidays:1, showItems:1, faq:1};
var FMT_CROSS = {align:1, mt:1, mb:1, half:1, halfPos:1, halfGap:1};
var FMT_TEXTY = {heading:1, text:1};
var FCLIP = null;
try{ FCLIP = JSON.parse(localStorage.getItem('tt-fclip') || 'null'); }catch(x){}
function fmtCopy(paint){
  var b = selBlock(); if(!b) return;
  var pr = {}; Object.keys(b.props || {}).forEach(function(k){ if(!FMT_SKIP[k]) pr[k] = clone(b.props[k]); });
  FCLIP = {type:b.type, props:pr}; try{ localStorage.setItem('tt-fclip', JSON.stringify(FCLIP)); }catch(x){}
  if(paint){ S.paint = true; document.body.classList.add('painting'); toast('Format kopiert – klicke auf ein Element, um es zu übertragen (Esc bricht ab)'); }
  else toast('Format von „'+(BNAME[b.type]||b.type)+'“ kopiert – mit ⌥⌘V auf ein anderes Element übertragen');
  renderRight();
}
function fmtStop(){ S.paint = false; document.body.classList.remove('painting'); }
function fmtKeyOk(k, same, texty){ return same ? !FMT_SKIP[k] : (STYLE_KEYS.indexOf(k) >= 0 || FMT_CROSS[k] || (texty && (k === 'size' || k === 'lh' || k === 'hl'))); }
function fmtApply(b){
  if(!FCLIP || !b) return;
  var same = b.type === FCLIP.type, texty = FMT_TEXTY[b.type] && FMT_TEXTY[FCLIP.type];
  snap(true);
  /* zuerst alte Gestaltung entfernen, damit es danach wirklich gleich aussieht */
  Object.keys(b.props).forEach(function(k){ if(fmtKeyOk(k, same, texty) && !(k in FCLIP.props)) delete b.props[k]; });
  Object.keys(FCLIP.props).forEach(function(k){ if(fmtKeyOk(k, same, texty)) b.props[k] = clone(FCLIP.props[k]); });
  touch(); renderCanvas(true); renderRight();
  toast(same ? 'Format übertragen' : 'Stil übertragen (anderer Element-Typ: Schrift, Farben, Box und Abstände)');
}
/* Klick im Pinsel-Modus überträgt das Format auf das angeklickte Element */
document.addEventListener('click', function(e){
  if(!S.paint) return;
  if(e.target.closest && e.target.closest('#btool')) return;
  var blk = e.target.closest && e.target.closest('#scr .fp-b[data-bid]');
  if(!blk){ if(e.target.closest && e.target.closest('#scr')) fmtStop(); return; } /* Seitenwechsel & Menüs lassen den Pinsel aktiv */
  e.preventDefault(); e.stopPropagation();
  var id = blk.getAttribute('data-bid'), b = curPage().blocks.filter(function(x){ return x.id === id; })[0];
  fmtStop(); S.sel = id; S.rtab = 'el'; fmtApply(b); renderLeft();
}, true);

function selectBlock(id){ S.sel = id; S.rtab = 'el'; S.openOpts = {}; $$('#scr .fp-b.sel').forEach(function(e){ e.classList.remove('sel'); }); var el = $('#scr .fp-b[data-bid="'+id+'"]'); if(el){ el.classList.add('sel'); placeTool(el); } renderRight(); }

