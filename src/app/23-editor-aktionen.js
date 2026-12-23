/* ---- editor mutations ---- */
function insertBlocks(blocks, pageIdx, at, box){ /* box: Ziel-Box, null = bewusst außerhalb, weggelassen = ergibt sich aus der Stelle */
  var f = F(), pg = f.pages[pageIdx];
  if(at == null || at < 0 || at > pg.blocks.length) at = pg.blocks.length;
  if(blocks.length > 1 && blocks[0].type === 'box'){ var hb = boxOf(pg, at); if(hb) at = hb.end + 1; else if(at > 0 && pg.blocks[at - 1].type === 'box') at += +pg.blocks[at - 1].props.count || 0; box = null; } /* Abschnitt mit eigener Box nie in eine andere Box setzen */
  snap(true);
  if(box) box.props.count = (+box.props.count || 0) + blocks.length;
  var hostBox = box === undefined && at > 0 ? (pg.blocks[at - 1].type === 'box' ? {b:pg.blocks[at - 1]} : boxOf(pg, at - 1)) : null; /* hinter einem Element in einer Box eingefügt → gehört dazu */
  if(hostBox && hostBox.b.type === 'box' && (hostBox.end == null || at - 1 <= hostBox.end)) hostBox.b.props.count = (+hostBox.b.props.count || 0) + blocks.length;
  Array.prototype.splice.apply(pg.blocks, [at, 0].concat(blocks));
  S.pi = pageIdx; S.sel = blocks[blocks.length-1].id; S.rtab = 'el';
  touch(); renderLeft(); renderCanvas(true); renderRight();
}
function makeFromLib(id){
  var sec = T.SECTIONS.filter(function(s){ return s.id === id; })[0];
  var part = !sec && T.PARTS.filter(function(s){ return s.id === id; })[0];
  if(part) return part.make().map(function(b){ if(b.props.key) b.props.key = uniqueKey(b.props.key); return b; });
  if(sec) return sec.make();
  var b = T.fromLib(id);
  if(b.props.hasOwnProperty('key') && !b.props.key && b.type !== 'input') b.props.key = autoKey(b);
  else if(b.type === 'input') b.props.key = uniqueKey(b.props.key || 'feld');
  else if(b.props.key) b.props.key = uniqueKey(b.props.key);
  return [b];
}
function autoKey(b){ return uniqueKey(b.type === 'choice' ? 'frage' : b.type === 'slider' ? 'wert' : b.type); }
function uniqueKey(base){ var f = F(), keys = FP.allBlocks(f).map(function(b){ return b.props.key; }); if(keys.indexOf(base) < 0) return base; var i = 2; while(keys.indexOf(base+i) >= 0) i++; return base + i; }
var SECTION_PAGE = {'s-loader':{name:'Laden', extra:{hideProgress:true, vcenter:true, allowBack:false}}, 's-thanks':{name:'Danke', extra:{allowBack:false, autoButton:false, confetti:true}}, 's-thanks-trust':{name:'Danke', extra:{allowBack:false, autoButton:false, confetti:true}}, 's-hero':{name:'Start'}, 's-contact':{name:'Kontakt'}, 's-book':{name:'Termin'}};
function addSectionPage(id){
  var f = F(), sp = SECTION_PAGE[id] || {name:'Neue Seite'}; snap(true);
  var p = T.P(sp.name, makeFromLib(id), Object.assign({}, sp.extra||{}));
  var at = S.pi + 1; f.pages.splice(at, 0, p); S.pi = at; S.sel = null; S.rtab = 'page';
  touch(); renderLeft(); renderCanvas(); renderRight();
  toast('Neue Seite „'+sp.name+'“ nach Seite '+at+' eingefügt');
}
function addFromLibClick(id){
  if(/^s-/.test(id)) return addSectionPage(id); /* ganze Seiten nie in die offene Seite mischen */
  var blocks = makeFromLib(id), pg = curPage(), at = pg.blocks.length;
  if(S.sel){ var ix = pg.blocks.map(function(b){ return b.id; }).indexOf(S.sel); if(ix >= 0) at = ix + 1; }
  else { var lb = pg.blocks.length ? pg.blocks[pg.blocks.length-1] : null; if(lb && lb.type === 'button') at = pg.blocks.length - 1; }
  insertBlocks(blocks, S.pi, at);
  if(/^a-/.test(id)) toast('Abschnitt eingefügt');
}
/* ---- Box: umschließt die nächsten n Elemente. Verschieben, Einfügen und Löschen halten die Box stimmig ---- */
function boxOf(pg, ix){ /* Box, deren Bereich das Element an ix enthält (nicht die Box selbst) */
  for(var j = ix - 1; j >= 0; j--){ var b = pg.blocks[j]; if(b.type === 'box'){ var n = +b.props.count || 0; if(ix <= j + n) return {b:b, at:j, end:j + n}; } }
  return null;
}
/* Wie viele Einträge ein Element in page.blocks belegt: eine Box zählt mit Inhalt */
function boxLen(bl, ix){ var b = bl[ix]; return 1 + (b && b.type === 'box' ? Math.max(0, Math.min(+b.props.count || 0, bl.length - ix - 1)) : 0); }
/* Element (Box samt Inhalt) herausnehmen; die Box, in der es lag, wird kleiner */
function takeBlock(pg, ix){ var own = boxOf(pg, ix), n = boxLen(pg.blocks, ix); if(own) own.b.props.count = Math.max(0, (+own.b.props.count || 0) - n); return pg.blocks.splice(ix, n); }
/* Gezogenes Element an Stelle idx (gezählt vor dem Herausnehmen) einsetzen, in box oder außerhalb. false = liegt schon dort */
function dropBlock(pg, from, idx, box){
  var own = boxOf(pg, from), n = boxLen(pg.blocks, from);
  if(idx > from && idx < from + n) return false;
  if((idx === from || idx === from + n) && (own ? own.b : null) === (box || null)) return false;
  var grp = takeBlock(pg, from); if(idx > from) idx -= n;
  Array.prototype.splice.apply(pg.blocks, [idx, 0].concat(grp)); if(box) box.props.count = (+box.props.count || 0) + n;
  return true;
}
function moveBlock(dir){
  var pg = curPage(), ids = pg.blocks.map(function(b){ return b.id; }), ix = ids.indexOf(S.sel); if(ix < 0) return;
  var b = pg.blocks[ix];
  snap(true);
  if(b.type === 'box'){ /* Box wandert mit ihrem Inhalt */
    var n = Math.min(+b.props.count || 0, pg.blocks.length - ix - 1), grp = pg.blocks.splice(ix, n + 1), to = dir < 0 ? Math.max(0, ix - 1) : Math.min(pg.blocks.length, ix + 1);
    Array.prototype.splice.apply(pg.blocks, [to, 0].concat(grp)); touch(); renderCanvas(true); return;
  }
  var own = boxOf(pg, ix);
  if(dir < 0){
    if(own && ix === own.at + 1){ pg.blocks.splice(ix, 1); pg.blocks.splice(own.at, 0, b); own.b.props.count = Math.max(0, (+own.b.props.count || 0) - 1); touch(); renderCanvas(true); toast('Aus der Box genommen'); return; }
    var prev = ix > 0 ? boxOf(pg, ix - 1) : null, prevIsBox = ix > 0 && pg.blocks[ix - 1].type === 'box' && !(+pg.blocks[ix - 1].props.count);
    if(prev && prev.end === ix - 1 && (!own || own.b !== prev.b)){ prev.b.props.count = (+prev.b.props.count || 0) + 1; touch(); renderCanvas(true); toast('In die Box verschoben'); return; }
    if(prevIsBox){ pg.blocks[ix - 1].props.count = 1; touch(); renderCanvas(true); toast('In die Box verschoben'); return; }
  } else {
    if(own && ix === own.end){ own.b.props.count = Math.max(0, (+own.b.props.count || 0) - 1); touch(); renderCanvas(true); toast('Aus der Box genommen'); return; }
    var nx = pg.blocks[ix + 1];
    if(nx && nx.type === 'box'){ pg.blocks.splice(ix, 1); pg.blocks.splice(ix + 1, 0, b); nx.props.count = (+nx.props.count || 0) + 1; touch(); renderCanvas(true); toast('In die Box verschoben'); return; }
  }
  var ni = ix + dir; if(ni < 0 || ni >= pg.blocks.length){ touch(); return; }
  pg.blocks.splice(ix, 1); pg.blocks.splice(ni, 0, b); touch(); renderCanvas(true);
}
function dupBlock(){
  var pg = curPage(), ix = pg.blocks.map(function(b){ return b.id; }).indexOf(S.sel); if(ix < 0) return;
  snap(true); var src0 = pg.blocks[ix], grpN = src0.type === 'box' ? Math.min(+src0.props.count || 0, pg.blocks.length - ix - 1) : 0, own0 = boxOf(pg, ix);
  var cs = pg.blocks.slice(ix, ix + grpN + 1).map(function(x){ var c1 = clone(x); c1.id = uid(); if(c1.props.options) c1.props.options.forEach(function(o){ o.id = uid(); }); if(c1.props.key) c1.props.key = uniqueKey(c1.props.key); return c1; }), c = cs[0];
  if(own0) own0.b.props.count = (+own0.b.props.count || 0) + cs.length;
  Array.prototype.splice.apply(pg.blocks, [ix + grpN + 1, 0].concat(cs)); S.sel = c.id; touch(); renderLeft(); renderCanvas(true); renderRight();
}
/* Element kopieren und auf einer beliebigen Seite (auch in einem anderen Funnel) einfügen.
   Die Zwischenablage liegt im Speicher und zusätzlich im Browser, damit sie Seitenwechsel und neue Tabs übersteht. */
var CLIP = null;
try{ CLIP = JSON.parse(localStorage.getItem('tt-clip') || 'null'); }catch(x){}
function copyBlock(){
  var b = selBlock(); if(!b) return;
  CLIP = clone(b); try{ localStorage.setItem('tt-clip', JSON.stringify(CLIP)); }catch(x){} clipLast('block');
  toast((BNAME[b.type]||'Element')+' kopiert – auf einer anderen Seite mit ⌘V einfügen');
  var selEl = $('#scr .fp-b.sel'); if(selEl) placeTool(selEl);
  if(S.rtab === 'page') renderRight();
}
function pasteBlock(){
  try{ CLIP = JSON.parse(localStorage.getItem('tt-clip') || 'null'); }catch(x){}
  if(!CLIP){ toast('Noch nichts kopiert. Element markieren und ⌘C drücken.'); return; }
  var c = clone(CLIP); c.id = uid(); if(c.props && c.props.options) c.props.options.forEach(function(o){ o.id = uid(); }); if(c.props && c.props.key) c.props.key = uniqueKey(c.props.key);
  var pg = curPage(), at = pg.blocks.length;
  if(S.sel){ var ix = pg.blocks.map(function(b){ return b.id; }).indexOf(S.sel); if(ix >= 0) at = ix + 1; }
  else { var lb = pg.blocks[pg.blocks.length-1]; if(lb && lb.type === 'button' && c.type !== 'button') at = pg.blocks.length - 1; }
  insertBlocks([c], S.pi, at);
  toast((BNAME[c.type]||'Element')+' auf Seite '+(S.pi+1)+' eingefügt');
}
/* ---- Seiten kopieren: liegt im Browser-Speicher, darum auch in einem anderen Funnel oder einem zweiten Tab einfügbar ---- */
var PCLIP = null;
try{ PCLIP = JSON.parse(localStorage.getItem('tt-pclip') || 'null'); }catch(x){}
function clipLast(v){ try{ if(v) localStorage.setItem('tt-clip-last', v); return localStorage.getItem('tt-clip-last') || ''; }catch(x){ return ''; } }
function copyPage(i){
  var f = F(), p = f.pages[i == null ? S.pi : i]; if(!p) return;
  var pc = {page:clone(p), fid:f.id, fname:f.name || '', ts:Date.now()};
  try{ localStorage.setItem('tt-pclip', JSON.stringify(pc)); }catch(x){ toast('Seite ist zu groß zum Kopieren (viele eingebettete Bilder).'); return; }
  PCLIP = pc; clipLast('page');
  toast('Seite „'+(p.name || 'Seite')+'“ kopiert. Im Ziel-Funnel mit ⌘V oder unter Seiten einfügen, auch in einem anderen Tab.');
  renderLeft(); renderRight();
}
function pastePage(){
  try{ PCLIP = JSON.parse(localStorage.getItem('tt-pclip') || 'null'); }catch(x){}
  if(!PCLIP || !PCLIP.page){ toast('Noch keine Seite kopiert. Seite öffnen und unter „Seite“ auf Kopieren klicken.'); return; }
  var f = F(), c = clone(PCLIP.page), same = PCLIP.fid === f.id;
  var ids = {}; f.pages.forEach(function(p){ ids[p.id] = 1; });
  var cut = 0, ok = function(id){ if(!id) return ''; if(same && ids[id]) return id; cut++; return ''; };
  c.id = uid(); delete c.hidden;
  if(f.pages.some(function(p){ return p.name === c.name; })) c.name += ' (Kopie)';
  /* Sprünge zeigen auf Seiten des Quell-Funnels: in einem anderen Funnel gibt es die nicht, dann geht es einfach zur nächsten Seite */
  if(c.next) c.next = ok(c.next);
  (c.logic || []).forEach(function(r){ r.goto = ok(r.goto); });
  (c.scoreRoutes || []).forEach(function(r){ r.goto = ok(r.goto); });
  snap(true);
  (c.blocks || []).forEach(function(b){
    b.id = uid(); var pr = b.props || (b.props = {});
    if(pr.options) pr.options.forEach(function(o){ o.id = uid(); if(o.goto) o.goto = ok(o.goto); });
    if(pr.target) pr.target = ok(pr.target);
    (pr.routes || []).forEach(function(r){ r.goto = ok(r.goto); });
    if(pr.key) pr.key = uniqueKey(pr.key);
  });
  var at = S.pi + 1; f.pages.splice(at, 0, c); S.pi = at; S.sel = null; S.rtab = 'page';
  touch(); renderLeft(); renderCanvas(); renderRight();
  toast('Seite „'+c.name+'“ eingefügt'+(same ? '' : ' aus „'+(PCLIP.fname || 'anderem Funnel')+'“')+(cut ? '. '+cut+' Sprung'+(cut > 1 ? 'ziele' : 'ziel')+' gab es hier nicht, dort geht es jetzt zur nächsten Seite.' : '.'));
}
function pclipLabel(){ return PCLIP && PCLIP.page ? '„'+(PCLIP.page.name || 'Seite')+'“' : ''; }
/* Zweiter Tab hat etwas kopiert: Einfügen-Knöpfe sofort aktualisieren */
window.addEventListener('storage', function(e){
  if(e.key !== 'tt-pclip' && e.key !== 'tt-clip') return;
  try{ if(e.key === 'tt-pclip') PCLIP = JSON.parse(e.newValue || 'null'); else CLIP = JSON.parse(e.newValue || 'null'); }catch(x){}
  if(S.view === 'editor' && F()){ renderLeft(); renderRight(); }
});
function delBlock(){
  var pg = curPage(), ix = pg.blocks.map(function(b){ return b.id; }).indexOf(S.sel); if(ix < 0) return;
  snap(true); var own1 = boxOf(pg, ix); if(own1) own1.b.props.count = Math.max(0, (+own1.b.props.count || 0) - 1); pg.blocks.splice(ix,1); S.sel = null; S.rtab = 'page'; touch(); renderLeft(); renderCanvas(true); renderRight();
}
function addPage(){
  var f = F(); snap(true);
  var p = T.P('Seite '+(f.pages.length+1), [T.B('heading',{text:'Neue Seite', level:2}), T.B('text',{})]);
  var at = S.pi + 1; f.pages.splice(at, 0, p); S.pi = at; S.sel = null; S.rtab = 'page';
  touch(); renderLeft(); renderCanvas(); renderRight();
}
/* ---------- A/B-Test einer Seite ----------
   Datenmodell siehe FP.abBlocks (player.js): page.blocks ist die Version, die gerade im Editor offen ist, page.ab.other die andere. */
var AB_GOALS = [['lead','Anfrage abgeschickt'],['next','Nächste Seite erreicht'],['click','Klick auf Button oder Link dieser Seite']];
var AB_SPLITS = [['50','50 / 50'],['30','70 / 30 (B bekommt 30 %)'],['20','80 / 20 (B bekommt 20 %)']];
function abView(p){ return p && p.ab && p.ab.cur === 'b' ? 'b' : 'a'; }
function abDays(ts){ var d = Math.max(0, Math.floor((Date.now() - (ts || Date.now())) / 864e5)); return d === 0 ? 'heute' : d === 1 ? 'seit 1 Tag' : 'seit ' + d + ' Tagen'; }
function abKeys(blocks){ return (blocks || []).filter(function(b){ return b.props && b.props.key; }).map(function(b){ return b.props.key; }); }
/* Felder, die nur in einer Version vorkommen: Anfragen, Preise und Logik würden sonst je nach Version anders aussehen */
function abDiff(p){
  if(!p.ab) return [];
  var a = abKeys(FP.abBlocks(p, 'a')), b = abKeys(FP.abBlocks(p, 'b'));
  return a.filter(function(k){ return b.indexOf(k) < 0; }).map(function(k){ return {k:k, only:'A'}; }).concat(b.filter(function(k){ return a.indexOf(k) < 0; }).map(function(k){ return {k:k, only:'B'}; }));
}
function abNew(){
  var p = curPage(); if(!p || p.ab) return; snap(true);
  /* Gleiche Block- und Antwort-IDs wie A: Anfragen und Antwortverteilung passen so für beide Versionen */
  p.ab = {id:uid(), on:false, split:50, goal:p.blocks.some(function(b){ return b.type === 'button' && b.props.action === 'submit'; }) ? 'lead' : 'next', cur:'b', other:p.blocks};
  p.blocks = clone(p.blocks); S.sel = null;
  touch(); renderLeft(); renderCanvas(); renderRight();
  toast('Version B angelegt – ändere sie jetzt im Editor');
}
function abSwitch(v){
  var p = curPage(); if(!p || !p.ab || abView(p) === v) return;
  var t = p.blocks; p.blocks = p.ab.other || []; p.ab.other = t; p.ab.cur = v; S.sel = null;
  save(); renderLeft(); renderCanvas(); renderRight();
}
function abStart(){
  var f = F(), p = curPage(); if(!p || !p.ab) return;
  var go = function(){ snap(true); p.ab.on = true; if(!p.ab.since) p.ab.since = Date.now(); touch(); renderLeft(); renderRight(); toast(f.status === 'live' ? 'Test startet, sobald du veröffentlichst' : 'Test startet, sobald der Funnel live ist'); };
  var d = abDiff(p);
  if(d.length) confirmBox('Felder unterscheiden sich', 'In den Versionen gibt es unterschiedliche Eingabefelder ('+d.map(function(x){ return x.k + ' nur in ' + x.only; }).join(', ')+'). Anfragen sehen dann je nach Version anders aus. Trotzdem starten?', 'Trotzdem starten', go);
  else go();
}
function abPause(){ var p = curPage(); if(!p || !p.ab) return; snap(true); p.ab.on = false; touch(); renderLeft(); renderRight(); toast('Test pausiert – alle sehen Version A, sobald du veröffentlichst'); }
function abRestart(){
  var p = curPage(); if(!p || !p.ab) return;
  confirmBox('Ergebnis zurücksetzen?', 'Der Test beginnt von vorn. Die bisherigen Zahlen zählen nicht mehr mit, z. B. weil du eine Version stark geändert hast.', 'Zurücksetzen', function(){ snap(true); p.ab.id = uid(); p.ab.since = p.ab.on ? Date.now() : null; touch(); renderRight(); toast('Test beginnt von vorn'); });
}
function abEnd(keep){
  var p = curPage(); if(!p || !p.ab) return;
  confirmBox(keep === 'b' ? 'Version B übernehmen?' : 'Version A behalten?', keep === 'b' ? 'Version B wird zur normalen Seite, Version A wird entfernt. Der Test endet.' : 'Version B wird entfernt, die Seite bleibt wie vor dem Test. Der Test endet.', keep === 'b' ? 'B übernehmen' : 'A behalten', function(){
    snap(true); p.blocks = FP.abBlocks(p, keep); delete p.ab; S.sel = null; touch(); renderLeft(); renderCanvas(); renderRight();
    toast(F().status === 'live' ? 'Test beendet – nach dem Veröffentlichen gilt es live' : 'Test beendet');
  });
}
function abSeg(p, cls){
  var v = abView(p);
  return '<div class="seg abseg'+(cls ? ' ' + cls : '')+'" role="radiogroup" aria-label="Version bearbeiten">'
    + '<button type="button" role="radio" aria-checked="'+(v === 'a')+'" class="'+(v === 'a' ? 'on' : '')+'" data-a="abSwitch" data-v="a">A <span>Original</span></button>'
    + '<button type="button" role="radio" aria-checked="'+(v === 'b')+'" class="'+(v === 'b' ? 'on' : '')+'" data-a="abSwitch" data-v="b">B <span>Variante</span></button></div>';
}
function abPanel(f, pg){
  var h = '<div class="psec"><h5>'+I('split',13)+'A/B-Test</h5>';
  if(!pg.ab) return h + '<p class="hint" style="margin:0 0 10px">Teste eine zweite Version dieser Seite gegen das Original. Besucher sehen zufällig eine der beiden, die Auswertung zeigt, welche mehr bringt.</p><button class="btn sm" data-a="abNew" style="width:100%;justify-content:center">'+I('split',13)+'Version B anlegen</button></div>';
  var ab = pg.ab, d = abDiff(pg);
  h += '<div class="abst"><span class="pill '+(ab.on ? 'live' : 'draft')+'">'+(ab.on ? 'Läuft ' + abDays(ab.since) : ab.since ? 'Pausiert' : 'Noch nicht gestartet')+'</span></div>'
    + '<div class="fld"><label>Version bearbeiten</label>'+abSeg(pg, 'full')+'</div>'
    + '<div class="fld"><label>Ziel</label><select class="inp" data-ab="goal">'+AB_GOALS.map(function(o){ return '<option value="'+o[0]+'"'+(ab.goal === o[0] ? ' selected' : '')+'>'+o[1]+'</option>'; }).join('')+'</select><div class="hint">Daran misst die Auswertung, welche Version besser ist.</div></div>'
    + '<div class="fld"><label>Aufteilung A / B</label><select class="inp" data-ab="split">'+AB_SPLITS.map(function(o){ return '<option value="'+o[0]+'"'+(String(ab.split != null ? ab.split : 50) === o[0] ? ' selected' : '')+'>'+o[1]+'</option>'; }).join('')+'</select></div>'
    + (d.length ? '<div class="callout warn">'+I('info',14)+'<div>Unterschiedliche Eingabefelder: '+esc(d.map(function(x){ return x.k + ' nur in ' + x.only; }).join(', '))+'. Am besten haben beide Versionen dieselben Felder.</div></div>' : '')
    + '<div class="abbtns">'+(ab.on ? '<button class="btn sm" data-a="abPause">'+I('minus',13)+'Pausieren</button>' : '<button class="btn sm pri" data-a="abStart">'+I('play',13)+(ab.since ? 'Fortsetzen' : 'Test starten')+'</button>')
    + (ab.since ? '<button class="btn sm ghost" data-a="abResult">'+I('chart',13)+'Ergebnis</button>' : '')+'</div>'
    + '<div class="hint" style="margin:8px 0 0">'+(ab.on ? 'Ändere die Versionen während des Tests möglichst nicht, sonst ist das Ergebnis verfälscht. ' : '')+'Live gilt jede Änderung erst nach dem Veröffentlichen.</div>'
    + '<div class="flab" style="margin-top:14px">Test beenden</div><div class="abbtns"><button class="btn sm" data-a="abEnd" data-v="a">A behalten</button><button class="btn sm" data-a="abEnd" data-v="b">B übernehmen</button></div>'
    + (ab.since ? '<button class="btn sm ghost" data-a="abRestart" style="margin-top:6px">'+I('refresh',13)+'Ergebnis zurücksetzen</button>' : '');
  return h + '</div>';
}
/* Kopie einer Seite im selben Funnel: neue IDs, Regeln auf eigene Felder zeigen auf die Kopie, ein A/B-Test wird nicht mitkopiert */
function pageCopy(pg){
  var c = clone(pg), map = {}; c.id = uid(); c.name += ' (Kopie)'; delete c.ab; delete c.lg;
  c.blocks.forEach(function(b){ var n = uid(); map[b.id] = n; b.id = n; (b.props.options || []).forEach(function(o){ var m = uid(); map[o.id] = m; o.id = m; }); if(b.props.key) b.props.key = uniqueKey(b.props.key); });
  (c.logic || []).forEach(function(r){ (r.cond || []).forEach(function(cd){ if(!map[cd.bid]) return; cd.bid = map[cd.bid]; if(map[cd.val]) cd.val = map[cd.val]; }); });
  return c;
}
function dupPage(i){
  var f = F(); snap(true); var c = pageCopy(f.pages[i]);
  /* Kopie einer Ende-Seite (z. B. zweite Danke-Seite): beide bleiben Ende-Seiten */
  if(isEndPage(f, i)){ f.pages[i].end = true; c.end = true; }
  f.pages.splice(i+1, 0, c); S.pi = i+1; S.sel = null; touch(); renderLeft(); renderCanvas(); renderRight();
}
function delPage(i, after){
  var f = F(); if(f.pages.length < 2) return;
  confirmBox('Seite löschen?','„'+f.pages[i].name+'“ und alle Elemente darauf werden gelöscht.','Löschen',function(){
    snap(true); var id = f.pages[i].id; f.pages.splice(i,1);
    f.pages.forEach(function(p){ if(p.next === id) p.next = ''; (p.logic||[]).forEach(function(r){ if(r.goto === id) r.goto = ''; }); (p.scoreRoutes||[]).forEach(function(r){ if(r.goto === id) r.goto = ''; }); p.blocks.forEach(function(b){ if(b.props.target === id) b.props.target = ''; if(b.props.winPage === id) b.props.winPage = ''; if(b.props.losePage === id) b.props.losePage = ''; (b.props.options||[]).concat(b.type === 'slides' ? b.props.items || [] : []).forEach(function(o){ if(o.goto === id) o.goto = ''; }); (b.props.routes||[]).forEach(function(r){ if(r.goto === id) r.goto = ''; }); }); });
    S.pi = Math.max(0, Math.min(i, f.pages.length-1)); S.sel = null; touch(); renderLeft(); renderCanvas(); renderRight(); if(after) after();
  }, true);
}
/* Automatischer Weiter-Button → echter Button-Baustein am Seitenende: dann gelten alle Button-Einstellungen (Stil, Icon, Größe …) */
function autoToButton(){
  var f = F(), pg = curPage(); if(!pg || FP.hasButton(pg) || FP.isEnd(f, S.pi)) return;
  snap(true);
  var b = T.B('button', {label: pg.buttonLabel || (f.theme || {}).nextLabel || 'Weiter'});
  delete pg.buttonLabel; delete pg.autoButton;
  pg.blocks.push(b); S.sel = b.id; S.rtab = 'el'; S.etab = 'd';
  touch(); renderLeft(); renderCanvas(true); renderRight();
  toast('Der Weiter-Button ist jetzt ein normaler Button. Stil, Icon und Größe stellst du rechts ein.');
}
function selectPage(i){ if(i === S.pi) return; S.pi = i; S.sel = null; if(S.rtab === 'el') S.rtab = 'page'; renderLeft(); renderCanvas(); renderRight(); }
/* Hinweis-Pfeil im Vorschaubild mit der Maus ziehen */
document.addEventListener('pointerdown', function(e){
  var a = e.target.closest && e.target.closest('#scr .fp-arw'); if(!a || e.button > 0) return;
  var blk = a.closest('.fp-b[data-bid]'); if(!blk) return;
  var id = blk.getAttribute('data-bid'); if(S.sel !== id) selectBlock(id);
  var b = selBlock(); if(!b || b.type !== 'arrow') return;
  e.preventDefault(); e.stopPropagation();
  /* am Text gezogen: nur der Text wandert, sonst beides zusammen */
  var tx = !!e.target.closest('.at'), K = tx ? ['tx', 'ty', '--atx', '--aty'] : ['x', 'y', '--ax', '--ay'];
  var sx = e.clientX, sy = e.clientY, ox = +b.props[K[0]] || 0, oy = +b.props[K[1]] || 0, moved = false, nx = ox, ny = oy;
  try{ a.setPointerCapture(e.pointerId); }catch(x){}
  a.classList.add('dragging'); var tool = $('#btool'); if(tool) tool.style.opacity = '0';
  var mv = function(ev){ var dx = ev.clientX - sx, dy = ev.clientY - sy; if(!moved && Math.abs(dx) + Math.abs(dy) < 3) return; moved = true; nx = Math.round(ox + dx); ny = Math.round(oy + dy); a.style.setProperty(K[2], nx + 'px'); a.style.setProperty(K[3], ny + 'px'); };
  var up = function(){ a.removeEventListener('pointermove', mv); a.removeEventListener('pointerup', up); a.removeEventListener('pointercancel', up); a.classList.remove('dragging'); if(tool) tool.style.opacity = '';
    if(moved){ snap(true); b.props[K[0]] = nx; b.props[K[1]] = ny; touch(); renderCanvas(true); renderRight(); } };
  a.addEventListener('pointermove', mv); a.addEventListener('pointerup', up); a.addEventListener('pointercancel', up);
}, true);
