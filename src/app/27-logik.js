/* ---- Ablauf: Kanten, Erreichbarkeit, Übersicht ---- */
function flowEdges(f){
  var ids = f.pages.map(function(p){ return p.id; }), n = f.pages.length;
  return f.pages.map(function(p, i){
    var out = [], idx = function(id){ return ids.indexOf(id); }, coversAll = false;
    (p.logic||[]).forEach(function(r){ if(r.goto && (r.cond||[]).some(function(c){ return c.bid; })) out.push({to:idx(r.goto), label:lgRuleLabel(f, r), kind:'if', logic:true, ref:{t:'logic', o:r}}); });
    p.blocks.forEach(function(b){
      var pr = b.props || {};
      if(b.type === 'choice' && !pr.multi){
        var opts = pr.options || [], routed = opts.filter(function(o){ return o.goto; });
        routed.forEach(function(o){ out.push({to:idx(o.goto), label:'Wenn „'+o.label+'“', kind:'if', ref:{t:'opt', o:o}}); });
        if(routed.length && routed.length === opts.length) coversAll = true;
      }
      if(b.type === 'button' && pr.action === 'page' && pr.target) out.push({to:idx(pr.target), label:'Button „'+(pr.label||'')+'“', kind:'btn', ref:{t:'btn', o:b}});
      if(b.type === 'button' && pr.action === 'submit' && pr.target) out.push({to:idx(pr.target), label:'Nach Absenden', kind:'btn', ref:{t:'btn', o:b}});
      if(b.type === 'slides') (pr.items || []).forEach(function(x){ if(x && x.btn && x.goto) out.push({to:idx(x.goto), label:'Karte „'+(x.t || x.btn)+'“', kind:'if', ref:{t:'slide', o:x}}); });
      if(b.type === 'lottery'){ if(pr.winPage) out.push({to:idx(pr.winPage), label:'Bei Gewinn', kind:'if', ref:{t:'win', o:b}}); if(pr.losePage) out.push({to:idx(pr.losePage), label:'Bei Niete', kind:'if', ref:{t:'lose', o:b}}); if(pr.winPage && pr.losePage) coversAll = true; }
      if(b.type === 'rating' && (pr.routes||[]).length){
        var rmx = FP.rateMax(pr), cov = {};
        pr.routes.forEach(function(r){ if(!r.goto) return; out.push({to:idx(r.goto), label:'Bewertung '+r.min+(+r.max!==+r.min?'–'+r.max:''), kind:'if', ref:{t:'rate', o:r}}); for(var q=+r.min;q<=+r.max;q++) cov[q] = 1; });
        var all = true; for(var q2=1;q2<=rmx;q2++) if(!cov[q2]) all = false; if(all) coversAll = true;
      }
    });
    (p.scoreRoutes||[]).forEach(function(r){ if(r.goto) out.push({to:idx(r.goto), label:'Punkte '+r.min+'–'+r.max, kind:'if', ref:{t:'score', o:r}}); });
    if(!coversAll && !p.end){
      if(p.next) out.push({to:idx(p.next), label:out.length ? 'Sonst' : 'Danach', kind:'next', ref:{t:'next'}});
      else if(i < n - 1) out.push({to:i + 1, label:out.length ? 'Sonst' : 'Weiter', kind:'next', ref:{t:'next'}});
    }
    return out;
  });
}
function flowReach(f){
  var E = flowEdges(f), seen = {0:true}, q = [0];
  while(q.length){ var i = q.shift(); (E[i]||[]).forEach(function(e){ if(e.to >= 0 && !seen[e.to]){ seen[e.to] = true; q.push(e.to); } }); }
  return seen;
}
/* ================= Logik-Builder =================
   Alle Seiten als Karten mit Verbindungslinien. Klick auf eine Seite: „Falls … gehe zu …, sonst …“.
   Regeln liegen pro Seite in page.logic = [{cond:[{bid, op, val}], join:'and'|'or', goto:pageId}] und haben Vorrang vor allen anderen Verzweigungen. */
var LQ = {choice:1, rating:1, slider:1, input:1, checkbox:1, date:1, calendar:1, upload:0};
function logicFields(f, upto){
  var out = [];
  f.pages.forEach(function(p, i){ if(upto != null && i > upto) return; p.blocks.forEach(function(b){ if(LQ[b.type]) out.push({b:b, pi:i}); }); });
  return out;
}
function lgBlock(f, id){ return FP.allBlocks(f).filter(function(x){ return x.id === id; })[0] || null; }
function lgName(b){ var p = (b && b.props) || {}; return String(p.question || p.label || p.text || p.key || (b ? BNAME[b.type] : '') || 'Feld').replace(/[*_=+\[\]{}|]/g, '').replace(/\s+/g, ' ').trim().slice(0, 70) || (b ? BNAME[b.type] : 'Feld'); }
var LOPS = {choice:[['is','ist'],['isnot','ist nicht']], num:[['eq','ist gleich'],['gte','mindestens'],['lte','höchstens'],['gt','größer als'],['lt','kleiner als']], text:[['is','ist'],['isnot','ist nicht'],['contains','enthält'],['filled','ist ausgefüllt'],['empty','ist leer']]};
function lgKind(b){ return !b ? 'text' : b.type === 'choice' ? 'choice' : (b.type === 'rating' || b.type === 'slider') ? 'num' : 'text'; }
function lgOpName(k, op){ var o = (LOPS[k] || []).filter(function(x){ return x[0] === op; })[0]; return o ? o[1] : op; }
function lgValName(b, c){ if(c.op === 'filled' || c.op === 'empty') return ''; if(b && b.type === 'choice'){ var o = (b.props.options || []).filter(function(x){ return x.id === c.val; })[0]; return o ? '„' + o.label + '“' : '…'; } return c.val === '' || c.val == null ? '…' : String(c.val); }
function lgRuleLabel(f, r){
  var cs = r.cond || [], c = cs[0]; if(!c) return 'Regel ohne Bedingung';
  var b = lgBlock(f, c.bid), s = b && b.type === 'choice' && c.val ? 'Falls ' + (c.op === 'isnot' ? 'nicht ' : '') + lgValName(b, c) : 'Falls ' + (b ? lgName(b) : 'Feld fehlt') + ' ' + lgOpName(lgKind(b), c.op) + (lgValName(b, c) ? ' ' + lgValName(b, c) : '');
  return cs.length > 1 ? s + (r.join === 'or' ? ' oder …' : ' und …') : s;
}
/* ---- Umbauen im Logik-Builder (reine Datenfunktionen, siehe tests/logic-builder.test.mjs) ----
   Die Reihenfolge in f.pages hat Bedeutung: Ohne eigenes Ziel geht es zur nächsten Seite, und die letzte Seite ist immer ein Ende (dort wird die Anfrage gespeichert).
   lgStruct hält beim Umbauen alle stillen „nächste Seite“-Wege fest, damit sich nur ändert, was der Nutzer angefasst hat.
   Rückgabe der Aktionen: '' = ok, sonst Grund, warum es nicht geht. */
function lgIdx(f, id){ return f.pages.map(function(p){ return p.id; }).indexOf(id); }
function lgStruct(f, fn){
  var n = f.pages.length, last = f.pages[n - 1], auto = null, pins = [];
  if(!f.pages.some(function(p){ return p.end; }) && !(flowEdges(f)[n - 1] || []).length){ last.end = true; auto = last; }
  f.pages.forEach(function(p, i){ if(p.end || p.next || i >= n - 1) return; pins.push({p:p, was:p.next, id:f.pages[i + 1].id}); p.next = f.pages[i + 1].id; });
  var err = fn() || '';
  endNorm(f);
  pins.forEach(function(x){ var i = f.pages.indexOf(x.p); if(i < 0 || x.p.next !== x.id || x.p.end) return; if(f.pages[i + 1] && f.pages[i + 1].id === x.id){ if(x.was === undefined) delete x.p.next; else x.p.next = x.was; } });
  if(auto && auto === f.pages[f.pages.length - 1] && f.pages.filter(function(p){ return p.end; }).length === 1) delete auto.end;
  return err;
}
/* Seite direkt hinter ihre Vorgängerin setzen (Fortschrittsbalken und Feldauswahl richten sich nach der Reihenfolge) */
function lgMoveAfter(f, p, src){
  var i = f.pages.indexOf(p); if(i <= 0 || p.end || !src || src === p) return;
  f.pages.splice(i, 1); f.pages.splice(f.pages.indexOf(src) + 1, 0, p);
}
/* Ein einzelner Button mit festem Ziel würde Regeln und Standardweg übergehen: Ziel auf die Seite übertragen */
function lgFreeBtn(p){
  var nav = p.blocks.filter(function(b){ return b.type === 'button' && (b.props.action === 'page' || b.props.action === 'submit') && b.props.target; });
  if(nav.length !== 1) return; var pr = nav[0].props;
  p.next = pr.target; pr.target = ''; if(pr.action === 'page') pr.action = 'next';
}
function lgConnect(f, fromId, toId, cond){
  if(fromId === toId) return 'self';
  var A = f.pages[lgIdx(f, fromId)], B = f.pages[lgIdx(f, toId)]; if(!A || !B) return 'missing';
  var orphan = !flowReach(f)[f.pages.indexOf(B)];
  return lgStruct(f, function(){
    var wasEnd = !!A.end;
    if(wasEnd && !f.pages.some(function(p){ return p !== A && p.end; })) return 'lastend';
    if(wasEnd){
      var ai = f.pages.indexOf(A), src = null; flowEdges(f).some(function(es, i){ if(i !== ai && !f.pages[i].end && es.some(function(e){ return e.to === ai; })){ src = f.pages[i]; return true; } return false; });
      delete A.end; if(src) lgMoveAfter(f, A, src);
    }
    lgFreeBtn(A);
    if(cond) A.logic = (A.logic || []).concat([{cond:[cond], join:'and', goto:B.id}]); else A.next = B.id;
    if(orphan) lgMoveAfter(f, B, A);
  });
}
/* Bestehende Verbindung auf eine andere Seite umhängen */
function lgRetarget(f, fromId, ref, toId){
  if(fromId === toId) return 'self';
  if(ref.t === 'next') return lgConnect(f, fromId, toId);
  var A = f.pages[lgIdx(f, fromId)], B = f.pages[lgIdx(f, toId)]; if(!A || !B) return 'missing';
  var orphan = !flowReach(f)[f.pages.indexOf(B)];
  return lgStruct(f, function(){
    if(ref.t === 'btn') ref.o.props.target = B.id;
    else if(ref.t === 'win') ref.o.props.winPage = B.id;
    else if(ref.t === 'lose') ref.o.props.losePage = B.id;
    else ref.o.goto = B.id;
    if(orphan) lgMoveAfter(f, B, A);
  });
}
/* Verbindung lösen. Ohne jeden Weg nach draußen wird die Seite zum Ende des Funnels. */
function lgCut(f, fromId, ref){
  var i = lgIdx(f, fromId), A = f.pages[i]; if(!A) return 'missing';
  if(ref.t === 'next'){
    if(i === 0) return 'start';
    if((flowEdges(f)[i] || []).some(function(e){ return e.kind !== 'next'; })) return 'else';
    return lgStruct(f, function(){ A.next = ''; A.end = true; });
  }
  return lgStruct(f, function(){
    if(ref.t === 'logic') A.logic = (A.logic || []).filter(function(r){ return r !== ref.o; });
    else if(ref.t === 'score') A.scoreRoutes = (A.scoreRoutes || []).filter(function(r){ return r !== ref.o; });
    else if(ref.t === 'btn'){ ref.o.props.target = ''; if(ref.o.props.action === 'page') ref.o.props.action = 'next'; }
    else if(ref.t === 'win') ref.o.props.winPage = '';
    else if(ref.t === 'lose') ref.o.props.losePage = '';
    else ref.o.goto = '';
  });
}
/* Neue Seite: hängt noch nirgends dran und gilt bis zur ersten Verbindung nach draußen als Ende */
function lgAdd(f, p){ return lgStruct(f, function(){ p.end = true; f.pages.push(p); }); }
/* Kopie: führt zu denselben Zielen wie das Original, aber noch führt nichts zu ihr */
function lgCopy(f, id){
  var c = null;
  lgStruct(f, function(){ var i = lgIdx(f, id); c = pageCopy(f.pages[i]); f.pages.splice(i + 1, 0, c); });
  return c;
}
/* Bedingungen dürfen Felder aller Seiten nutzen, über die man hierher kommen kann */
function lgBefore(f, i){
  var E = flowEdges(f), seen = {}, q = [i]; seen[i] = 1;
  while(q.length){ var t = q.shift(); E.forEach(function(es, k){ if(!seen[k] && es.some(function(e){ return e.to === t; })){ seen[k] = 1; q.push(k); } }); }
  for(var k = 0; k <= i; k++) seen[k] = 1;
  return seen;
}
/* ---- Anordnung ---- page.lg = {x, y}, sobald der Nutzer etwas verschoben hat; ohne lg ordnet lgLayout automatisch an */
var LGW = 190, LGH = 46;
function lgHit(pos, x, y, skip){ return pos.some(function(q, i){ return q && i !== skip && Math.abs(q.x - x) < LGW + 16 && Math.abs(q.y - y) < LGH + 16; }); }
function lgFree(pos, x, y, skip){ for(var n = 0; n < 200 && lgHit(pos, x, y, skip); n++) x += 40; return {x:x, y:y}; }
function lgManual(f){ return f.pages.some(function(p){ return p.lg; }); }
/* dx = Abstand der zentrierten automatischen Ansicht zum linken Rand: so bleibt beim ersten Verschieben alles an seinem Platz */
function lgFreeze(f, g, dx){
  var off = lgManual(f) ? 0 : Math.max(dx || 0, 90 - Math.min.apply(null, g.pos.map(function(q){ return q.x; })));
  f.pages.forEach(function(p, i){ if(!p.lg) p.lg = {x:Math.round(g.pos[i].x + off), y:Math.round(g.pos[i].y)}; });
  return off;
}
/* Rechtwinkliger Linienzug mit runden Ecken */
function lgPath(pts){
  var d = 'M' + pts[0][0] + ' ' + pts[0][1];
  for(var i = 1; i < pts.length; i++){
    var a = pts[i - 1], b = pts[i], c = pts[i + 1]; if(!c){ d += ' L' + b[0] + ' ' + b[1]; break; }
    var l1 = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]), l2 = Math.abs(c[0] - b[0]) + Math.abs(c[1] - b[1]), r = Math.min(8, l1 / 2, l2 / 2);
    d += ' L' + (b[0] - Math.sign(b[0] - a[0]) * r) + ' ' + (b[1] - Math.sign(b[1] - a[1]) * r) + ' Q' + b[0] + ' ' + b[1] + ' ' + (b[0] + Math.sign(c[0] - b[0]) * r) + ' ' + (b[1] + Math.sign(c[1] - b[1]) * r);
  }
  return d;
}
/* Linien bei frei verschobenen Karten: direkt, solange keine Karte im Weg liegt, sonst außen herum */
function lgRoute(g, from, to, lanes){
  var W = g.W, H = g.H, a = g.pos[from], b = g.pos[to], pts, gap = 8;
  var blocked = function(ps){ return g.pos.some(function(q, i){ if(i === from || i === to) return false; for(var k = 1; k < ps.length; k++){ var x1 = Math.min(ps[k-1][0], ps[k][0]), x2 = Math.max(ps[k-1][0], ps[k][0]), y1 = Math.min(ps[k-1][1], ps[k][1]), y2 = Math.max(ps[k-1][1], ps[k][1]); if(x2 > q.x - gap && x1 < q.x + W + gap && y2 > q.y - gap && y1 < q.y + H + gap) return true; } return false; }); };
  var ac = a.y + H / 2, bc = b.y + H / 2;
  if(b.y >= a.y + H + 24){ var my = (a.y + H + b.y) / 2, sx = a.x + W / 2, tx = b.x + W / 2; pts = Math.abs(sx - tx) < 2 ? [[sx, a.y + H], [tx, b.y - 6]] : [[sx, a.y + H], [sx, my], [tx, my], [tx, b.y - 6]]; if(!blocked(pts)) return pts; }
  if(b.x >= a.x + W + 30 || a.x >= b.x + W + 30){ var rt = b.x > a.x, x0 = rt ? a.x + W : a.x, x9 = rt ? b.x - 6 : b.x + W + 6, mx = (x0 + x9) / 2; pts = Math.abs(ac - bc) < 2 ? [[x0, ac], [x9, bc]] : [[x0, ac], [mx, ac], [mx, bc], [x9, bc]]; if(!blocked(pts)) return pts; }
  var down = b.y > a.y, lo = Math.min(a.y, b.y), hi = Math.max(a.y, b.y) + H, inR = g.pos.filter(function(q){ return q.y < hi && q.y + H > lo; }), lx;
  if(down) lx = Math.max.apply(null, inR.map(function(q){ return q.x + W; })) + 22 + (lanes.r++) * 14;
  else lx = Math.max(6, Math.min.apply(null, inR.map(function(q){ return q.x; })) - 22 - (lanes.l++) * 14);
  return down ? [[a.x + W, ac], [lx, ac], [lx, bc], [b.x + W + 6, bc]] : [[a.x, ac], [lx, ac], [lx, bc], [b.x - 6, bc]];
}
/* Ebenen von oben nach unten (längster Weg ab der Startseite); Sprünge über mehrere Ebenen und Rücksprünge laufen über seitliche Bahnen */
function lgLayout(f){
  var E = flowEdges(f), n = f.pages.length, depth = [], i, mxd = 0;
  for(i = 0; i < n; i++) depth[i] = i ? -1 : 0;
  for(i = 0; i < n; i++){
    if(depth[i] < 0) depth[i] = mxd + 1; /* nicht erreichbar oder nur per Rücksprung: darunter einreihen */
    mxd = Math.max(mxd, depth[i]);
    (E[i] || []).forEach(function(e){ if(e.to > i) depth[e.to] = Math.max(depth[e.to], depth[i] + 1); });
  }
  var rows = {}, pos = [], W = LGW, H = LGH, GX = 40, GY = 56, maxRow = 0, R, L = 0, Rn = 0, edges = [];
  for(i = 0; i < n; i++){ rows[depth[i]] = rows[depth[i]] || []; rows[depth[i]].push(i); }
  Object.keys(rows).forEach(function(d){ maxRow = Math.max(maxRow, rows[d].length); });
  E.forEach(function(es, i){ es.forEach(function(e){ if(e.to < 0) return; var kind = depth[e.to] === depth[i] + 1 ? 'adj' : depth[e.to] > depth[i] ? 'skip' : 'back'; edges.push({from:i, to:e.to, e:e, route:kind, lane:kind === 'skip' ? Rn++ : kind === 'back' ? L++ : 0}); }); });
  var inner = Math.max(1, maxRow) * (W + GX) - GX, left = 40 + L * 16, width = left + inner + 40 + Rn * 16;
  Object.keys(rows).forEach(function(d){ R = rows[d]; var rw = R.length * (W + GX) - GX; R.forEach(function(pi, k){ pos[pi] = {x:left + (inner - rw) / 2 + k * (W + GX), y:40 + d * (H + GY)}; }); });
  var maxD = Math.max.apply(null, depth);
  if(lgManual(f)){
    var base = pos; pos = f.pages.map(function(p){ return p.lg ? {x:p.lg.x, y:p.lg.y} : null; });
    /* im normalen Editor angelegte Seiten haben noch keinen Platz: unter die Vorgängerin setzen */
    f.pages.forEach(function(p, i){ if(pos[i]) return; var s = -1; E.forEach(function(es, k){ if(s < 0 && pos[k] && es.some(function(e){ return e.to === i; })) s = k; }); pos[i] = s >= 0 ? lgFree(pos, pos[s].x, pos[s].y + H + GY, i) : lgFree(pos, Math.max(90, base[i].x), base[i].y, i); });
    return {E:E, pos:pos, W:W, H:H, manual:true, edges:edges, width:Math.max.apply(null, pos.map(function(q){ return q.x; })) + W + 140, height:Math.max.apply(null, pos.map(function(q){ return q.y; })) + H + 120};
  }
  return {E:E, pos:pos, W:W, H:H, width:width, height:40 + (maxD + 1) * (H + GY) + 20, edges:edges, laneL:left - 24, laneR:left + inner + 24};
}
function logicModal(focus){
  var f = F(); if(!f) return;
  var L = {pi:focus != null ? focus : S.pi, open:false, z:1, sel:null};
  var sameRef = function(x, ed){ return !!x && x.from === f.pages[ed.from].id && x.ref.t === ed.e.ref.t && x.ref.o === ed.e.ref.o; };
  /* Linien und Beschriftungen getrennt von den Karten: beim Ziehen werden nur sie neu gezeichnet */
  var edgesHtml = function(g){
    var W = g.W, H = g.H, paths = '', labels = '', ends = '', lanes = {l:0, r:0}, tags = [];
    g.edges.forEach(function(ed){
      var e = ed.e, a = g.pos[ed.from], b = g.pos[ed.to]; if(!a || !b) return;
      var d, mx, my, r = 8, ex, ey;
      if(g.manual){
        var ps = lgRoute(g, ed.from, ed.to, lanes), best = -1; d = lgPath(ps);
        for(var k = 1; k < ps.length; k++){ var len = Math.abs(ps[k][0] - ps[k-1][0]) + Math.abs(ps[k][1] - ps[k-1][1]); if(len > best){ best = len; mx = (ps[k][0] + ps[k-1][0]) / 2; my = (ps[k][1] + ps[k-1][1]) / 2; } }
        ex = ps[ps.length - 1][0]; ey = ps[ps.length - 1][1];
      } else if(ed.route === 'adj'){
        /* eckig mit runden Kurven: runter, quer, runter */
        var sx = a.x + W / 2, sy = a.y + H, tx = b.x + W / 2, ty = b.y, midY = sy + (ty - sy) / 2;
        if(Math.abs(tx - sx) < 1){ d = 'M'+sx+' '+sy+' V'+(ty-6); }
        else { var hs = tx > sx ? 1 : -1, rr = Math.min(r, Math.abs(tx - sx) / 2); d = 'M'+sx+' '+sy+' V'+(midY - rr)+' Q'+sx+' '+midY+' '+(sx + hs*rr)+' '+midY+' H'+(tx - hs*rr)+' Q'+tx+' '+midY+' '+tx+' '+(midY + rr)+' V'+(ty-6); }
        mx = (sx + tx) / 2; my = midY; if(Math.abs(tx - sx) < 1){ my = (sy + ty) / 2; }
        ex = tx; ey = ty - 6;
      } else {
        /* rechts nach unten, links nach oben – mit runden Ecken */
        var right = ed.route === 'skip', lx = right ? g.laneR + ed.lane * 16 : g.laneL - ed.lane * 16, sgn = right ? 1 : -1;
        var sx2 = right ? a.x + W : a.x, sy2 = a.y + H / 2, tx2 = right ? b.x + W : b.x, ty2 = b.y + H / 2, vd = ty2 > sy2 ? 1 : -1;
        d = 'M'+sx2+' '+sy2+' H'+(lx - sgn*r)+' Q'+lx+' '+sy2+' '+lx+' '+(sy2 + vd*r)+' V'+(ty2 - vd*r)+' Q'+lx+' '+ty2+' '+(lx - sgn*r)+' '+ty2+' H'+(tx2 + sgn*6);
        mx = lx; my = (sy2 + ty2) / 2; ex = tx2 + sgn*6; ey = ty2;
      }
      var on = sameRef(L.sel, ed), ix = g.edges.indexOf(ed);
      paths += '<path class="lge '+e.kind+(on ? ' sel' : '')+'" d="'+d+'" marker-end="url(#lgm-'+e.kind+')"/><path class="lgeh" d="'+d+'" data-lge="'+ix+'"><title>'+esc(e.label)+'</title></path>';
      if(on) ends = '<span class="lgend" data-lgend="'+ix+'" style="left:'+ex+'px;top:'+ey+'px" title="Auf eine andere Seite ziehen"></span><div class="lgsel" style="left:'+mx+'px;top:'+(my + 18)+'px;transform:translateX(-50%) scale('+(1 / L.z)+')"><button type="button" data-lga="edgeEdit">'+I('pen',12)+'Bearbeiten</button><button type="button" data-lga="edgeCut">'+I('x',12)+'Lösen</button></div>';
      if(e.kind === 'if' || e.kind === 'btn' || on || e.label === 'Sonst') tags.push({x:mx, y:my, e:e, ix:ix, on:on});
    });
    /* mehrere Bedingungen mit demselben Weg: zwei untereinander, ab drei zusammengefasst */
    var used = [];
    tags.forEach(function(t, i){
      if(used[i]) return; var grp = tags.filter(function(x, k){ var hit = k >= i && !used[k] && Math.abs(x.x - t.x) < 5 && Math.abs(x.y - t.y) < 5; if(hit) used[k] = 1; return hit; });
      var one = function(x, y, txt, title){ return '<button type="button" class="lgl '+x.e.kind+(x.on ? ' sel' : '')+'" data-lge="'+x.ix+'" style="left:'+x.x+'px;top:'+y+'px" title="'+esc(title)+'">'+esc(txt.length > 30 ? txt.slice(0, 29) + '…' : txt)+'</button>'; };
      var act = grp.filter(function(x){ return x.on; })[0];
      if(grp.length > 2){ var tt = grp.map(function(x){ return x.e.label; }).join(' · '); labels += act ? one(act, t.y, act.e.label, tt) : '<button type="button" class="lgl if" data-lgmore="'+g.edges[t.ix].from+'" style="left:'+t.x+'px;top:'+t.y+'px" title="'+esc(tt)+'">'+grp.length+' Bedingungen</button>'; }
      else grp.forEach(function(x, k){ labels += one(x, t.y + (k - (grp.length - 1) / 2) * 22, x.e.label, x.e.label); });
    });
    var mk = function(k){ return '<marker id="lgm-'+k+'" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1.5L8 5L1 8.5" class="lgmk '+k+'"/></marker>'; };
    return {svg:'<defs>'+mk('if')+mk('next')+mk('btn')+'</defs>'+paths+'<path class="lgtmp" id="lgtmp" d=""/>', labels:labels + ends};
  };
  var drawEdges = function(){ L.g = lgLayout(f); var x = edgesHtml(L.g); L.el.querySelector('.lgsv').innerHTML = x.svg; L.el.querySelector('#lglab').innerHTML = x.labels; };
  var drawCanvas = function(){
    var g = lgLayout(f), reach = flowReach(f), c = L.el.querySelector('#lgc'), W = g.W, H = g.H, x = edgesHtml(g), sx0 = c.scrollLeft, sy0 = c.scrollTop;
    var nodes = f.pages.map(function(p, i){
      var es = g.E[i] || [], rules = (p.logic || []).filter(function(r){ return r.goto; }).length, un = !reach[i], end = !es.length || !!p.end, branched = es.some(function(e){ return e.kind !== 'next'; });
      var tip = un ? 'Nicht erreichbar' : end ? 'Ende des Funnels' : rules ? rules + (rules === 1 ? ' Regel' : ' Regeln') : branched ? 'Verzweigt' : es[0].to >= 0 ? 'Weiter zu ' + (es[0].to + 1) : 'Ziel fehlt';
      return '<button type="button" class="lgn'+(i === L.pi && L.open ? ' on' : '')+(un ? ' un' : '')+(end ? ' end' : '')+'" data-lgn="'+i+'" title="'+esc(p.name+' · '+tip)+'" style="left:'+g.pos[i].x+'px;top:'+g.pos[i].y+'px;width:'+W+'px;height:'+H+'px"><span class="n">'+(end ? I('flag',12) : i+1)+'</span><b>'+esc(p.name)+'</b>'+(rules || branched ? '<span class="lgi'+(rules ? ' on' : '')+'">'+I('logic',13)+'</span>' : '')+(un ? '<span class="lgi warn">'+I('info',13)+'</span>' : '')+'<span class="lgport" data-lgport="'+i+'" title="Auf eine andere Seite ziehen, um zu verbinden"></span></button>';
    }).join('');
    L.g = g;
    c.innerHTML = '<div class="lgz'+(g.manual ? ' man' : '')+'" style="width:'+(g.width*L.z)+'px;height:'+(g.height*L.z)+'px"><div class="lgs" style="width:'+g.width+'px;height:'+g.height+'px;transform:scale('+L.z+')"><svg class="lgsv" width="'+g.width+'" height="'+g.height+'" aria-hidden="true">'+x.svg+'</svg>'+nodes+'<div id="lglab">'+x.labels+'</div></div><div class="lgpop" id="lgp" hidden></div></div>';
    c.scrollLeft = sx0; c.scrollTop = sy0;
    var u = L.el.querySelector('[data-lga="undo"]'), r = L.el.querySelector('[data-lga="redo"]'), t = L.el.querySelector('[data-lga="tidy"]');
    u.disabled = !S.hist.length; r.disabled = !S.fut.length; t.disabled = !g.manual;
  };
  var fieldOpts = function(sel){
    var by = {}, order = [];
    var bef = lgBefore(f, L.pi); logicFields(f).forEach(function(x){ if(!bef[x.pi]) return; if(!by[x.pi]){ by[x.pi] = []; order.push(x.pi); } by[x.pi].push(x.b); });
    if(!order.length) return '<option value="">Noch keine Fragen bis hier</option>';
    return '<option value="">Feld wählen …</option>' + order.map(function(pi){ return '<optgroup label="'+(pi+1)+'. '+esc(f.pages[pi].name)+'">' + by[pi].map(function(b){ return '<option value="'+b.id+'"'+(b.id === sel ? ' selected' : '')+'>'+esc(lgName(b))+'</option>'; }).join('') + '</optgroup>'; }).join('');
  };
  var drawPanel = function(){
    var p = f.pages[L.pi], el = L.el.querySelector('#lgp'); if(!el) return; if(!p || !L.open){ el.hidden = true; el.innerHTML = ''; return; }
    var rules = p.logic || [];
    var h = '<div class="lgph"><span class="n">'+(L.pi+1)+'</span><input class="lgname" data-lgf="name" value="'+esc(p.name)+'" aria-label="Name der Seite"><button type="button" class="ibtn" data-lga="dup" title="Seite kopieren">'+I('copy',13)+'</button><button type="button" class="ibtn" data-lga="del" title="Seite löschen"'+(f.pages.length < 2 ? ' disabled' : '')+'>'+I('trash',13)+'</button><button type="button" class="ibtn" data-lga="closePop" title="Schließen (Esc)">'+I('x',13)+'</button></div>';
    h += rules.map(function(r, ri){
      var cs = r.cond && r.cond.length ? r.cond : [{bid:'', op:'is', val:''}];
      return '<div class="lgrule"><button type="button" class="ibtn lgdel" data-lga="delRule" data-ri="'+ri+'" title="Regel löschen">'+I('trash',13)+'</button>'
        + cs.map(function(c, ci){
            var b = lgBlock(f, c.bid), k = lgKind(b), noVal = c.op === 'filled' || c.op === 'empty', val;
            if(!b || noVal) val = '';
            else if(k === 'choice') val = '<select class="inp" data-lgf="val" data-ri="'+ri+'" data-ci="'+ci+'"><option value="">Antwort wählen …</option>'+(b.props.options || []).map(function(o){ return '<option value="'+o.id+'"'+(o.id === c.val ? ' selected' : '')+'>'+esc(o.label)+'</option>'; }).join('')+'</select>';
            else val = '<input class="inp" '+(k === 'num' ? 'type="number" step="any"' : 'type="text"')+' data-lgf="val" data-ri="'+ri+'" data-ci="'+ci+'" value="'+esc(c.val == null ? '' : c.val)+'" placeholder="Wert">';
            return (ci ? '<div class="lgrow"><span></span><div class="lgjoin"><button type="button" class="'+(r.join !== 'or' ? 'on' : '')+'" data-lga="join" data-v="and" data-ri="'+ri+'">und</button><button type="button" class="'+(r.join === 'or' ? 'on' : '')+'" data-lga="join" data-v="or" data-ri="'+ri+'">oder</button></div></div>' : '')
              + '<div class="lgrow"><span class="lgw">'+(ci ? '' : 'Falls')+'</span><div class="lgcond"><select class="inp" data-lgf="bid" data-ri="'+ri+'" data-ci="'+ci+'">'+fieldOpts(c.bid)+'</select>'
              + (b ? '<div class="lgcr"><select class="inp" data-lgf="op" data-ri="'+ri+'" data-ci="'+ci+'">'+LOPS[k].map(function(o){ return '<option value="'+o[0]+'"'+(o[0] === c.op ? ' selected' : '')+'>'+o[1]+'</option>'; }).join('')+'</select>'+val+'</div>' : '')
              + (cs.length > 1 ? '<button type="button" class="ibtn lgx" data-lga="delCond" data-ri="'+ri+'" data-ci="'+ci+'" title="Bedingung entfernen">'+I('x',12)+'</button>' : '') + '</div></div>';
          }).join('')
        + '<div class="lgrow"><span class="lgw">Gehe zu</span><select class="inp" data-lgf="goto" data-ri="'+ri+'">'+pageOptions(r.goto, 'Seite wählen …')+'</select></div>'
        + '<div class="lgrow"><span></span><button type="button" class="lglink" data-lga="addCond" data-ri="'+ri+'">'+I('plus',12)+'Bedingung hinzufügen</button></div></div>';
    }).join('');
    h += '<button type="button" class="lgadd" data-lga="addRule">'+I('branch',13)+'Regel hinzufügen</button>';
    if(p.end) h += '<div class="lgrow lgelse"><span class="lgw">'+(rules.length ? 'Sonst' : 'Danach')+'</span><span class="hint" style="margin:0">Hier endet der Funnel. Zieh den Punkt unter der Karte auf eine Seite, damit es weitergeht.</span></div>';
    else h += '<div class="lgrow lgelse"><span class="lgw">'+(rules.length ? 'Sonst' : 'Danach')+'</span><select class="inp" data-lgf="next">'+pageOptions(p.next, L.pi < f.pages.length - 1 ? 'Nächste Seite ('+(L.pi+2)+'. '+f.pages[L.pi+1].name+')' : 'Ende – Anfrage absenden')+'</select></div>';
    var other = L.other = (flowEdges(f)[L.pi] || []).filter(function(e){ return !e.logic && e.kind !== 'next'; });
    if(other.length) h += '<div class="lgoth"><div class="flab">Direkt an Elementen dieser Seite</div>' + other.map(function(e, k){ return '<div class="lgo"><span title="'+esc(e.label)+'">'+esc(e.label)+'</span><select class="inp" data-lgf="oth" data-k="'+k+'" aria-label="Ziel für '+esc(e.label)+'">'+f.pages.map(function(q, qi){ return qi === L.pi ? '' : '<option value="'+q.id+'"'+(qi === e.to ? ' selected' : '')+'>'+(qi+1)+'. '+esc(q.name)+'</option>'; }).join('')+(e.to < 0 ? '<option value="" selected>Seite fehlt</option>' : '')+'</select><button type="button" class="ibtn" data-lga="othCut" data-k="'+k+'" title="Verbindung lösen">'+I('x',12)+'</button></div>'; }).join('') + '<div class="hint">Regeln oben haben Vorrang.</div></div>';
    h += '<button type="button" class="lglink lgopen" data-lga="open">'+I('pen',12)+'Seite im Editor öffnen</button>';
    el.innerHTML = h; el.hidden = false;
    /* neben der Karte, sonst links davon, sonst darunter; bleibt auch verkleinert in normaler Schriftgröße */
    var z = L.z, g = L.g, ps = g.pos[L.pi], pw = 400, c = L.el.querySelector('#lgc'), min = c.scrollLeft - offX() * z + 10, max = min + c.clientWidth - 20, x = (ps.x + g.W) * z + 14, y = Math.max(8, ps.y * z - 8);
    if(x + pw > max){ x = ps.x * z - pw - 14; if(x < min){ x = Math.max(min, Math.min(ps.x * z, max - pw)); y = (ps.y + g.H) * z + 16; } }
    el.style.left = x + 'px'; el.style.top = y + 'px';
  };
  var offX = function(){ return L.el.querySelector('.lgz').offsetLeft / L.z; };
  var redraw = function(panel){ drawCanvas(); if(panel !== false) drawPanel(); };
  /* Änderung am Aufbau: Auswahl über die Seiten-ID halten, weil sich die Reihenfolge verschieben kann */
  var WHY = {self:'Eine Seite kann nicht auf sich selbst zeigen.', lastend:'Das ist das einzige Ende des Funnels. Zieh die Linie auf eine freie Stelle, dann entsteht dort eine neue Seite.', start:'Die Startseite braucht einen Weg weiter. Zieh die Linie auf eine andere Seite.', 'else':'Es braucht immer einen Weg für alle übrigen Antworten. Zieh „Sonst“ auf eine andere Seite.', missing:'Diese Seite gibt es nicht mehr.'};
  var edit = function(fn, focusId){
    var cur = (f.pages[L.pi] || {}).id, ed = (f.pages[S.pi] || {}).id; snap(true);
    var err = fn(); if(err){ S.hist.pop(); updUndo(); toast(WHY[err] || 'Das geht hier nicht.'); redraw(); return false; }
    var i = lgIdx(f, ed); if(i >= 0) S.pi = i; touch();
    i = lgIdx(f, focusId || cur); L.pi = i >= 0 ? i : Math.min(L.pi, f.pages.length - 1); L.sel = null; redraw(); return true;
  };
  var back = function(redoIt){ if(redoIt ? !S.fut.length : !S.hist.length) return; if(redoIt) redo(); else undo(); L.pi = Math.min(L.pi, f.pages.length - 1); L.sel = null; L.open = false; redraw(); };
  var newPage = function(at){ var n = f.pages.length + 1; return Object.assign(T.P('Seite '+n, [T.B('heading',{text:'Neue Seite', level:2}), T.B('text',{})]), at ? {lg:at} : {}); };
  var show = function(i){ var c = L.el.querySelector('#lgc'), q = L.g.pos[i]; if(!q) return; var x = q.x * L.z, y = q.y * L.z; if(x < c.scrollLeft + 20 || x + L.g.W * L.z + 20 > c.scrollLeft + c.clientWidth) c.scrollLeft = Math.max(0, x - 120); if(y < c.scrollTop + 20 || y + 300 > c.scrollTop + c.clientHeight) c.scrollTop = Math.max(0, y - 140); };
  var openAt = function(id, name){ L.pi = lgIdx(f, id); L.open = true; redraw(); show(L.pi); drawPanel(); if(name){ var nm = L.el.querySelector('.lgname'); if(nm){ nm.focus({preventScroll:true}); nm.select(); } } };
  var addPg = function(){ var p, m = L.g.manual; if(m){ var c = L.el.querySelector('#lgc'); p = newPage(lgFree(L.g.pos, Math.max(90, Math.round((c.scrollLeft + 120) / L.z)), Math.round((c.scrollTop + 100) / L.z))); } else p = newPage(); if(edit(function(){ return lgAdd(f, p); }, p.id)) openAt(p.id, true); };
  var dupPg = function(i){ var id = f.pages[i].id, q = L.g.manual ? lgFree(L.g.pos, L.g.pos[i].x + L.g.W + 30, L.g.pos[i].y) : null, c; if(edit(function(){ c = lgCopy(f, id); if(q) c.lg = q; })){ openAt(c.id, true); toast('Seite kopiert. Verbinde sie jetzt mit einer anderen Seite.'); } };
  /* Verbindung ziehen: to = Seiten-ID, oder at = freie Stelle (dort entsteht eine neue Seite) */
  var link = function(fromId, to, at, px, py){
    if(to === fromId) return;
    var go = function(cond, opt){
      var p = null, n0 = null;
      var ok = edit(function(){
        if(!to){ var off = lgFreeze(f, L.g, offX()); p = newPage(lgFree(f.pages.map(function(q){ return q.lg; }), at.x + off, at.y)); lgAdd(f, p); }
        var tid = to || p.id;
        if(opt) return lgRetarget(f, fromId, {t:'opt', o:opt}, tid);
        return lgConnect(f, fromId, tid, cond);
      }, to ? fromId : p && p.id);
      if(!ok) return;
      n0 = lgIdx(f, fromId);
      if(p) openAt(p.id, true);
      else if(cond && !cond.val && cond.op !== 'filled' && cond.op !== 'empty') openAt(fromId);
      if(!cond && !opt && !(flowEdges(f)[n0] || []).some(function(e){ return e.kind === 'next'; })) toast('Gespeichert, greift aber nicht: Alle Antworten haben schon ein eigenes Ziel.');
    };
    var i = lgIdx(f, fromId), pg = f.pages[i], bef = lgBefore(f, i), flds = logicFields(f).filter(function(x){ return bef[x.pi]; });
    if(!flds.length){ go(); return; }
    var items = [{k:'next', ic:'right', l:(flowEdges(f)[i] || []).some(function(e){ return e.kind !== 'next'; }) ? 'Sonst (alle übrigen Antworten)' : 'Immer', fn:function(){ go(); }}], n = 0;
    pg.blocks.forEach(function(b){ if(b.type !== 'choice') return; (b.props.options || []).forEach(function(o){ if(n++ >= 8) return; items.push({k:'o'+n, ic:'branch', l:'Wenn „'+(o.label.length > 34 ? o.label.slice(0, 33) + '…' : o.label)+'“', fn:function(){ if(o.goto && !b.props.multi) go(null, o); else go({bid:b.id, op:'is', val:o.id}); }}); }); });
    var last = flds.filter(function(x){ return x.pi === i; }).concat(flds).filter(function(x, k, all){ return x.pi === (all[0] || {}).pi; }).pop() || flds[flds.length - 1];
    items.push('-', {k:'own', ic:'sliders', l:'Eigene Bedingung …', fn:function(){ go({bid:last.b.id, op:LOPS[lgKind(last.b)][0][0], val:''}); }});
    setTimeout(function(){ dropdown({getBoundingClientRect:function(){ return {left:px, right:px + 190, top:py, bottom:py}; }}, items); }, 0);
  };
  var rule = function(ri){ var p = f.pages[L.pi]; p.logic = p.logic || []; return p.logic[+ri]; };
  modal({title:'Logik', sub:'Zieh den Punkt unter einer Seite auf eine andere, um sie zu verbinden, oder auf eine freie Stelle für eine neue Seite. Klick auf Seite oder Linie zum Bearbeiten.', size:'logic',
    body:'<div class="lgb"><div class="lgc" id="lgc"></div><div class="lgctl top"><button type="button" class="btn ghost sm" data-lga="add">'+I('plus',14)+'Neue Seite</button><i></i><button type="button" class="ibtn" data-lga="undo" title="Rückgängig">'+I('undo',14)+'</button><button type="button" class="ibtn" data-lga="redo" title="Wiederholen">'+I('redo',14)+'</button><i></i><button type="button" class="btn ghost sm" data-lga="tidy" title="Alle Karten wieder automatisch anordnen. Verbindungen bleiben.">'+I('layout',14)+'Ansicht zurücksetzen</button></div><div class="lgctl"><button type="button" class="ibtn" data-lga="zin" title="Vergrößern">'+I('plus',14)+'</button><button type="button" class="ibtn" data-lga="zout" title="Verkleinern">'+I('minus',14)+'</button><button type="button" class="ibtn" data-lga="zfit" title="Einpassen">'+I('fit',14)+'</button></div></div>',
    onOpen:function(el, close){
      L.el = el; redraw();
      var fit = function(){ var c = el.querySelector('#lgc'), mn = function(k){ return L.g.manual ? Math.max(0, Math.min.apply(null, L.g.pos.map(function(q){ return q[k]; })) - 60) : 0; }, x0 = mn('x'), y0 = mn('y'); L.z = Math.max(.4, Math.min(1, (c.clientWidth - 24) / (L.g.width - x0), (c.clientHeight - 24) / (L.g.height - y0))); redraw(); c.scrollLeft = x0 * L.z; c.scrollTop = y0 * L.z; if(L.open) drawPanel(); };
      if(L.g.height > el.querySelector('#lgc').clientHeight || L.g.width > el.querySelector('#lgc').clientWidth) fit();
      if(S.lgv && S.lgv.id === f.id){ L.z = S.lgv.z; redraw(); var c0 = el.querySelector('#lgc'); c0.scrollLeft = S.lgv.x; c0.scrollTop = S.lgv.y; }
      var D = null, noClick = false;
      /* Esc schließt zuerst Ziehen, Menü, Auswahl und Regel-Fenster, dann den Dialog */
      var onEsc = function(e){
        if(!document.body.contains(el) || $$('.mbg').pop() !== el) return;
        var tag = (e.target.tagName || '').toLowerCase(), typing = tag === 'input' || tag === 'select' || tag === 'textarea', mod = e.metaKey || e.ctrlKey, k = e.key.toLowerCase();
        if(e.key === 'Escape' && (D || $('.dd') || L.sel || L.open)){ e.preventDefault(); e.stopImmediatePropagation(); if(D) dragEnd(true); else if($('.dd')) closeDD(); else { if(L.sel) L.sel = null; else L.open = false; redraw(); } return; }
        if(mod && (k === 'z' || k === 'y') && !typing){ e.preventDefault(); e.stopImmediatePropagation(); back(k === 'y' || e.shiftKey); return; }
        if((e.key === 'Delete' || e.key === 'Backspace') && L.sel && !typing){ e.preventDefault(); e.stopImmediatePropagation(); cutSel(); }
      };
      var cutSel = function(){ var s0 = L.sel; if(s0 && edit(function(){ return lgCut(f, s0.from, s0.ref); })){ var q = f.pages[lgIdx(f, s0.from)]; toast(q && q.end && s0.ref.t === 'next' ? 'Verbindung gelöst. „'+q.name+'“ ist jetzt ein Ende des Funnels.' : 'Verbindung gelöst', 'Rückgängig', function(){ if(document.body.contains(el)) back(); else undo(); }); } };
      var toCanvas = function(e){ var r = el.querySelector('.lgs').getBoundingClientRect(); return {x:(e.clientX - r.left) / L.z, y:(e.clientY - r.top) / L.z}; };
      var nodeAt = function(e){ var t = document.elementFromPoint(e.clientX, e.clientY); return t && t.closest ? t.closest('[data-lgn]') : null; };
      var dragEnd = function(cancel, e){
        var d = D; D = null; document.removeEventListener('pointermove', onMove); document.removeEventListener('pointerup', onUp); document.removeEventListener('pointercancel', onAbort);
        el.classList.remove('lgdrag', 'lgpan'); if(!d) return; if(!d.on) return;
        noClick = true; setTimeout(function(){ noClick = false; }, 60);
        if(d.kind === 'pan') return;
        if(d.kind === 'node'){ if(cancel) back(); else { touch(); redraw(); } return; }
        var n = !cancel && nodeAt(e), q = !cancel && toCanvas(e), to = n ? f.pages[+n.getAttribute('data-lgn')].id : null; redraw(); if(cancel) return;
        var overC = el.querySelector('#lgc').contains(document.elementFromPoint(e.clientX, e.clientY));
        if(d.kind === 'end'){ if(to) edit(function(){ return lgRetarget(f, d.from, d.ref, to); }); return; }
        if(!to && !overC) return;
        link(d.from, to, {x:Math.max(90, Math.round(q.x - L.g.W / 2)), y:Math.max(24, Math.round(q.y))}, e.clientX, e.clientY);
      };
      var onUp = function(e){ dragEnd(false, e); }, onAbort = function(){ dragEnd(true); };
      var onMove = function(e){
        if(!D) return; var dx = e.clientX - D.x, dy = e.clientY - D.y, c = el.querySelector('#lgc');
        if(!D.on){
          if(Math.abs(dx) + Math.abs(dy) < 5) return; D.on = true; closeDD();
          el.classList.add(D.kind === 'pan' ? 'lgpan' : 'lgdrag');
          if(D.kind !== 'pan' && L.open){ L.open = false; drawPanel(); }
          if(D.kind === 'node'){ snap(true); lgFreeze(f, L.g, offX()); el.querySelector('.lgz').classList.add('man'); D.node = el.querySelector('[data-lgn="'+D.i+'"]'); D.node.classList.add('mv'); }
        }
        if(D.kind === 'pan'){ c.scrollLeft = D.sx - dx; c.scrollTop = D.sy - dy; return; }
        var r = c.getBoundingClientRect(), ed = 36; /* am Rand mitscrollen */
        if(e.clientX > r.right - ed) c.scrollLeft += 12; else if(e.clientX < r.left + ed) c.scrollLeft -= 12;
        if(e.clientY > r.bottom - ed) c.scrollTop += 12; else if(e.clientY < r.top + ed) c.scrollTop -= 12;
        var q = toCanvas(e);
        if(D.kind === 'node'){ var pg = f.pages[D.i]; pg.lg = {x:Math.max(90, Math.round(q.x - D.ox)), y:Math.max(24, Math.round(q.y - D.oy))}; D.node.style.left = pg.lg.x + 'px'; D.node.style.top = pg.lg.y + 'px'; drawEdges(); el.querySelector('.lgz').style.cssText = 'width:'+(L.g.width*L.z)+'px;height:'+(L.g.height*L.z)+'px'; return; }
        var tmp = el.querySelector('#lgtmp'); if(tmp) tmp.setAttribute('d', 'M'+D.px+' '+D.py+' L'+q.x+' '+q.y);
        var n = nodeAt(e); $$('.lgn.drop').forEach(function(x){ if(x !== n) x.classList.remove('drop'); }); if(n && f.pages[+n.getAttribute('data-lgn')].id !== D.from) n.classList.add('drop');
      };
      el.addEventListener('pointerdown', function(e){
        if(D || e.button > 0 || !e.target.closest('#lgc') || e.target.closest('#lgp,.lgsel')) return;
        var port = e.target.closest('[data-lgport]'), end = e.target.closest('[data-lgend]'), n = e.target.closest('[data-lgn]'), base = {x:e.clientX, y:e.clientY}, i, q;
        if(end){ var x = L.g.edges[+end.getAttribute('data-lgend')]; i = x.from; q = L.g.pos[i]; D = Object.assign(base, {kind:'end', from:f.pages[i].id, ref:x.e.ref, px:q.x + L.g.W / 2, py:q.y + L.g.H}); }
        else if(port){ i = +port.getAttribute('data-lgport'); q = L.g.pos[i]; D = Object.assign(base, {kind:'link', from:f.pages[i].id, px:q.x + L.g.W / 2, py:q.y + L.g.H}); }
        else if(n){ i = +n.getAttribute('data-lgn'); q = toCanvas(e); D = Object.assign(base, {kind:'node', i:i, ox:q.x - L.g.pos[i].x, oy:q.y - L.g.pos[i].y}); }
        else if(e.pointerType === 'mouse' && !e.target.closest('[data-lge],[data-lgmore]')){ var c = el.querySelector('#lgc'); D = Object.assign(base, {kind:'pan', sx:c.scrollLeft, sy:c.scrollTop}); }
        else return;
        document.addEventListener('pointermove', onMove); document.addEventListener('pointerup', onUp); document.addEventListener('pointercancel', onAbort);
      });
      document.addEventListener('keydown', onEsc, true); L.offEsc = function(){ if(D) dragEnd(true); document.removeEventListener('keydown', onEsc, true); var c = el.querySelector('#lgc'); S.lgv = {id:f.id, z:L.z, x:L.cx || 0, y:L.cy || 0}; };
      el.querySelector('#lgc').addEventListener('scroll', function(){ L.cx = this.scrollLeft; L.cy = this.scrollTop; }, {passive:true});
      el.addEventListener('click', function(e){
        if(noClick){ noClick = false; return; }
        var eg = e.target.closest('[data-lge]'); if(eg){ var ex = L.g.edges[+eg.getAttribute('data-lge')], was = sameRef(L.sel, ex); L.sel = was ? null : {from:f.pages[ex.from].id, ref:ex.e.ref}; L.open = false; redraw(); return; }
        var mr = e.target.closest('[data-lgmore]'); if(mr){ L.sel = null; openAt(f.pages[+mr.getAttribute('data-lgmore')].id); return; }
        var n = e.target.closest('[data-lgn]'); if(n){ var ni = +n.getAttribute('data-lgn'); L.sel = null; if(e.detail === 2){ L.pi = ni; close(); S.ltab = 'pages'; selectPage(ni); renderLeft(); return; } L.open = !(L.open && L.pi === ni); L.pi = ni; redraw(); return; }
        var a = e.target.closest('[data-lga]');
        if(!a){ if((L.open || L.sel) && e.target.closest('#lgc') && !e.target.closest('#lgp')){ L.open = false; L.sel = null; redraw(); } return; }
        var act = a.getAttribute('data-lga'), ri = a.getAttribute('data-ri'), p = f.pages[L.pi];
        if(act === 'zin'){ L.z = Math.min(1.6, +(L.z + .15).toFixed(2)); redraw(); return; }
        if(act === 'zout'){ L.z = Math.max(.4, +(L.z - .15).toFixed(2)); redraw(); return; }
        if(act === 'zfit'){ fit(); return; }
        if(act === 'closePop'){ L.open = false; redraw(); return; }
        if(act === 'open'){ close(); S.ltab = 'pages'; selectPage(L.pi); renderLeft(); return; }
        if(act === 'add'){ addPg(); return; }
        if(act === 'dup'){ dupPg(L.pi); return; }
        if(act === 'del'){ delPage(L.pi, function(){ L.pi = S.pi; L.open = false; L.sel = null; redraw(); }); return; }
        if(act === 'undo' || act === 'redo'){ back(act === 'redo'); return; }
        if(act === 'tidy'){ snap(true); f.pages.forEach(function(q){ delete q.lg; }); touch(); L.open = false; L.sel = null; redraw(); fit(); toast('Ansicht zurückgesetzt. Verbindungen sind unverändert.', 'Rückgängig', function(){ if(document.body.contains(el)) back(); else undo(); }); return; }
        if(act === 'edgeCut'){ cutSel(); return; }
        if(act === 'edgeEdit'){ openAt(L.sel.from); L.sel = null; return; }
        if(act === 'othCut'){ var oc = L.other[+a.getAttribute('data-k')]; if(oc) edit(function(){ return lgCut(f, p.id, oc.ref); }); return; }
        snap(true);
        if(act === 'addRule'){ if(p.end){ S.hist.pop(); if(!edit(function(){ return f.pages.some(function(q){ return q !== p && q.end; }) ? lgStruct(f, function(){ delete p.end; }) : 'lastend'; })) return; } lgFreeBtn(p); var fl = logicFields(f, L.pi), last = fl[fl.length - 1]; p.logic = (p.logic || []).concat([{cond:[{bid:last ? last.b.id : '', op:last ? LOPS[lgKind(last.b)][0][0] : 'is', val:''}], join:'and', goto:''}]); }
        else if(act === 'delRule'){ p.logic.splice(+ri, 1); }
        else if(act === 'addCond'){ var r = rule(ri); r.cond = (r.cond || []).concat([{bid:'', op:'is', val:''}]); }
        else if(act === 'delCond'){ rule(ri).cond.splice(+a.getAttribute('data-ci'), 1); }
        else if(act === 'join'){ rule(ri).join = a.getAttribute('data-v'); }
        touch(); redraw();
      });
      var upd = function(e, live){
        var x = e.target, k = x.getAttribute && x.getAttribute('data-lgf'); if(!k) return; var p = f.pages[L.pi];
        if(k === 'name'){ snap(); p.name = x.value; touch(); var nb = el.querySelector('[data-lgn="'+L.pi+'"] b'); if(nb) nb.textContent = p.name; return; }
        if(k === 'oth'){ var ot = L.other[+x.getAttribute('data-k')]; if(ot && x.value) edit(function(){ return lgRetarget(f, p.id, ot.ref, x.value); }); return; }
        if(k === 'next'){ if(x.value) edit(function(){ return lgConnect(f, p.id, x.value); }); else { snap(true); p.next = ''; touch(); redraw(); } return; }
        var r = rule(x.getAttribute('data-ri')); if(!r) return;
        if(k === 'goto'){ snap(true); r.goto = x.value; touch(); redraw(); return; }
        r.cond = r.cond && r.cond.length ? r.cond : [{bid:'', op:'is', val:''}];
        var c = r.cond[+x.getAttribute('data-ci')]; if(!c) return;
        if(k === 'val'){ snap(); c.val = x.type === 'number' && x.value !== '' ? +x.value : x.value; touch(); if(!live) redraw(); return; } /* beim Tippen nichts neu zeichnen, sonst ginge der Fokus verloren */
        snap(true);
        if(k === 'bid'){ c.bid = x.value; var b = lgBlock(f, c.bid); c.op = LOPS[lgKind(b)][0][0]; c.val = ''; }
        if(k === 'op') c.op = x.value;
        touch(); redraw();
      };
      el.addEventListener('change', function(e){ upd(e, false); });
      el.addEventListener('input', function(e){ if(e.target.matches('input[data-lgf="val"],input[data-lgf="name"]')) upd(e, true); });
    },
    onClose:function(){ if(L.offEsc) L.offEsc(); renderLeft(); renderCanvas(true); renderRight(); }
  });
}
function flowModal(){ logicModal(); }
function pageJump(anchor){
  var f = F();
  dropdown(anchor, f.pages.map(function(p, i){ return {k:'p'+i, ic:i===S.pi?'check':'file', l:(i+1)+' · '+p.name, fn:function(){ selectPage(i); }}; }).concat(['-', {k:'add', ic:'plus', l:'Seite hinzufügen', fn:addPage}, {k:'pcopy', ic:'copy', l:'Diese Seite kopieren', fn:function(){ copyPage(S.pi); }}].concat(PCLIP && PCLIP.page ? [{k:'ppaste', ic:'paste', l:'Kopierte Seite '+pclipLabel()+' einfügen', fn:pastePage}] : []).concat([{k:'flow', ic:'branch', l:'Logik öffnen', fn:flowModal}])));
}

