/* ---------- views: funnels ---------- */
var OVERVIEW_COLORS = {blue:'Blau', green:'Grün', amber:'Bernstein', purple:'Violett', red:'Rot'};

function overviewColorPicker(f, anchor){
  if(!isAdmin()) return;
  var current = Object.hasOwn(OVERVIEW_COLORS, f.overviewColor) ? f.overviewColor : '';
  var options = [''].concat(Object.keys(OVERVIEW_COLORS)).map(function(key){
    return '<button type="button" class="btn" data-mark="'+key+'" aria-pressed="'+(current === key)+'"><i aria-hidden="true"></i>'+esc(OVERVIEW_COLORS[key] || 'Keine Farbe')+(current === key ? I('check',14) : '')+'</button>';
  }).join('');
  modal({title:'Übersichtsfarbe', sub:f.name, body:'<div class="overview-colors">'+options+'</div>',
    onClose:function(){ if(anchor.isConnected) anchor.focus(); },
    onOpen:function(el, close){
      var group = el.querySelector('.overview-colors');
      group.querySelector('[aria-pressed="true"]').focus();
      group.onclick = function(e){
        var button = e.target.closest('[data-mark]');
        if(!button || !isAdmin()) return;
        var color = button.dataset.mark;
        if(color !== current){
          f.overviewColor = color;
          save(true);
          var thumb = anchor.closest('.fcard').querySelector('.thumb');
          if(color) thumb.dataset.mark = color; else thumb.removeAttribute('data-mark');
          anchor.setAttribute('aria-label', overviewMenuLabel(f));
        }
        close();
      };
    }});
}
function overviewMenuLabel(f){
  return 'Optionen für '+f.name+(OVERVIEW_COLORS[f.overviewColor] ? ', Markierung '+OVERVIEW_COLORS[f.overviewColor] : '');
}
function viewFunnels(){
  var SF = scopedFunnels(), SL = scopedLeads();
  var fs = SF.filter(function(f){ return (S.filter === 'all' || f.status === S.filter) && (!S.q || f.name.toLowerCase().indexOf(S.q.toLowerCase()) >= 0) && (!S.fclient || (S.fclient === '-' ? !f.clientId : f.clientId === S.fclient)); });
  /* Ordner nur ohne Filter: Suche und Filter zeigen immer alles, mit dem Ordner an der Karte */
  var flat = S.filter !== 'all' || !!S.q || !!S.fclient, inF = folderBy(S.folder); if(S.folder && !inF) S.folder = ''; if(flat) inF = null;
  if(!flat) fs = fs.filter(function(f){ return inF ? inF.f.indexOf(f.id) >= 0 : !folderOf(f.id); });
  var nFb = SL.filter(isFb).length, hasL = SF.some(function(f){ return !isFbF(f); }), CF = hasL ? SF.filter(function(f){ return !isFbF(f); }) : SF, LL = hasL ? SL.filter(notFb) : SL;
  var views = 0, leads = LL.length, cv = 0, comp = 0; SF.forEach(function(f){ views += f.stats.views; }); CF.forEach(function(f){ cv += f.stats.views; comp += f.stats.completes; });
  var week = LL.filter(function(l){ return l.createdAt > Date.now() - 7*864e5; }).length;
  var live = SF.filter(function(f){ return f.status === 'live'; }).length;
  var h = '<div class="page v3 fns"><div class="ph"><div><h1>Funnels</h1><p>'+(scopeId()?'Funnels von <b>'+esc(scopeLabel())+'</b>.':'Erstelle, gestalte und verwalte deine mobilen Funnels.')+'</p></div><div class="sp"></div>'+(isAdmin() && trashOk() ? '<button class="btn ic trash-btn" data-a="trash" title="Papierkorb" aria-label="Papierkorb'+((db.trash || []).length ? ', '+(db.trash || []).length+' Funnel' : '')+'">'+I('trash',15)+((db.trash || []).length ? '<span class="cnt">'+(db.trash || []).length+'</span>' : '')+'</button>' : '')+'<button class="btn ic rfb" data-a="refreshStats" aria-label="Zahlen aktualisieren" title="Zahlen aktualisieren">'+I('refresh')+'</button>'+'<button class="btn pri" data-a="newFunnel">'+I('plus')+'Neuer Funnel</button></div>';
  h += pgTabs('funnels');
  h += kpiRow([kpi('Aktive Funnels', live + ' / ' + SF.length, 'live geschaltet', 'funnel', SF.length ? live / SF.length * 100 : 0), kpi('Aufrufe', fmtNum(views), dsOn() ? viewsTxt(SF) : 'gesamt', 'eye', series14(SF, 'v')), kpi(inName(CF), fmtNum(leads), '<b>+'+week+'</b> in den letzten 7 Tagen'+(hasL && nFb ? ' · dazu '+fmtNum(nFb)+' Feedbacks' : ''), 'inbox', series14(CF, 'l')), kpi('Ø Conversion', (cv ? (comp/cv*100) : 0).toFixed(1).replace('.',',') + ' %', 'Aufruf → Abschluss', 'percent', (function(){ var v = series14(CF, 'v'), l = series14(CF, 'l'); return v.map(function(x, i){ return x ? l[i] / x * 100 : 0; }); })())]);
  h += '<div class="toolbar"><div class="seg">'+[['all','Alle'],['live','Live'],['draft','Entwurf']].map(function(x){ return '<button class="'+(S.filter===x[0]?'on':'')+'" data-a="ffilter" data-v="'+x[0]+'">'+x[1]+'</button>'; }).join('')+'</div><div style="flex:1"></div>'+(scopeId()?'':'<select class="inp" id="fcl" style="width:210px;height:36px"><option value="">Alle Kunden</option><option value="-"'+(S.fclient==='-'?' selected':'')+'>Ohne Kunde (intern)</option>'+(db.clients||[]).filter(function(c){ return !cHidden(c.id); }).map(function(c){ return '<option value="'+c.id+'"'+(S.fclient===c.id?' selected':'')+'>'+esc(c.name)+'</option>'; }).join('')+'</select>')+'<label class="search">'+I('search')+'<input id="fq" placeholder="Funnels durchsuchen …" value="'+esc(S.q)+'"></label>'+'</div>';
  var solo = dsOn() && scopeId() && SF.length === 1 && fs.length === 1 && !inF;
  if(solo) h = h.replace('<div class="toolbar">', '<div class="toolbar" hidden>');
  if(!solo && inF) h += '<div class="focr"><button type="button" class="btn foout" data-a="openFold" data-id="">'+I('left', 14)+'Alle Funnels</button><h2>'+esc(inF.n)+'</h2><span>'+fs.length+(fs.length === 1 ? ' Funnel' : ' Funnels')+'</span><span style="flex:1"></span><button type="button" class="btn sm" data-a="editFold" data-id="'+esc(inF.id)+'">'+I('edit', 13)+'Bearbeiten</button></div>';
  else if(!solo && !flat && isAdmin()) h += foldersHtml(SF);
  h += solo ? '<div class="solo"><div class="grid">' : '<div class="grid">';
  fs.forEach(function(f){
    var lc = leadsOf(f.id).length;
    h += '<div class="fcard" data-a="edit" data-id="'+f.id+'"><div class="menu"><button class="btn sm ic" data-a="fmenu" data-id="'+f.id+'" aria-label="'+esc(overviewMenuLabel(f))+'">'+I('more')+'</button></div><div class="thumb"'+(OVERVIEW_COLORS[f.overviewColor] ? ' data-mark="'+esc(f.overviewColor)+'"' : '')+'>'+mini(f)+'</div>'
      + '<div class="meta"><div class="nm"><span>'+esc(f.name)+'</span><span class="pill '+(f.status==='live'?'live':'draft')+'" style="flex:none">'+(f.status==='live'?'Live':'Entwurf')+'</span></div>'
      + '<div class="who">'+(f.clientId && clientById(f.clientId) ? I('folder',12)+'<span>'+esc(clientById(f.clientId).name)+'</span>'+(f.shared?'<span class="sh" title="Für den Kunden freigeschaltet">'+I('eye',12)+'</span>':'') : '<span>Intern</span>')+'<span class="dt">· '+fmtRel(f.updatedAt)+'</span>'+(flat && folderOf(f.id) ? '<span class="foin">'+I('folder', 11)+esc(folderOf(f.id).n)+'</span>' : '')+(f.pages.some(function(p){ return p.ab && p.ab.on; }) ? '<span class="pe ab on">'+I('split',11)+'A/B-Test</span>' : '')+'</div>'
      + '<div class="fst"><div><b>'+fmtNum(f.stats.views)+'</b><small>Aufrufe</small></div><div><b>'+lc+'</b><small>'+inName(f)+'</small></div><div><b>'+conv(f).toFixed(1).replace('.',',')+' %</b><small>Conversion</small></div></div></div></div>';
  });
  if(solo) return h + '</div>' + soloHtml(fs[0]) + '</div></div>';
  h += inF ? (fs.length ? '' : '<div class="empty" style="grid-column:1/-1">Der Ordner ist leer. Zieh in der Übersicht Funnels auf ihn oder tippe auf „Bearbeiten“.</div>') + '</div>' : '<button class="newcard" data-a="newFunnel"><div class="pl">'+I('plus',20)+'</div><b style="color:var(--ink)">Neuer Funnel</b><span style="font-size:var(--fs-13)">Vorlage, KI oder leer</span></button></div>';
  if(!fs.length && flat) h += '<div class="empty" style="margin-top:16px">Keine Funnels gefunden.</div>';
  return h + '</div>';
}
function viewsTxt(fs){ var n = sumDaily(fs, 'v', Date.now() - 6 * 864e5, Date.now()); return n ? '<b>+'+fmtNum(n)+'</b> in den letzten 7 Tagen' : 'gesamt'; }
/* Design „Neu“, nur ein Funnel: neben der Karte Verlauf der letzten 30 Tage und die letzten Eingänge statt leerer Fläche */
function soloHtml(f){
  var N = inName(f), D = f.stats.daily || {}, days = [], tv = 0, tl = 0, mx = 1, all = leadsOf(f.id), by = {}, ls = all.slice().sort(function(a, b){ return b.createdAt - a.createdAt; }).slice(0, 5);
  all.forEach(function(l){ var k = dayKey(l.createdAt); by[k] = (by[k] || 0) + 1; }); /* Eingänge aus der Liste, damit Zahl und Liste zusammenpassen */
  for(var i = 29; i >= 0; i--){ var ts = Date.now() - i * 864e5, k = dayKey(ts), v = +(D[k] || {}).v || 0, l = by[k] || 0; tv += v; tl += l; mx = Math.max(mx, v, l); days.push({ts:ts, v:v, l:l}); }
  var dt = function(ts){ return new Date(ts).toLocaleDateString('de-DE', {day:'numeric', month:'short'}); }, sum = fmtNum(tv)+(tv === 1 ? ' Aufruf' : ' Aufrufe')+', '+fmtNum(tl)+' '+N;
  var h = '<section class="spn hrv"><div class="sph"><h2>Letzte 30 Tage</h2><p>'+sum+'</p><span class="sp"></span><button class="btn sm" data-a="portalStats" data-id="'+f.id+'">Analytics</button></div>'
    + (tv || tl ? '<div class="sbars" role="img" aria-label="'+esc(sum)+' in den letzten 30 Tagen">'+days.map(function(d){ return '<span title="'+esc(dt(d.ts)+': '+d.v+(d.v === 1 ? ' Aufruf' : ' Aufrufe')+', '+d.l+' '+N)+'"><i style="height:'+(Math.max(d.v, d.l) / mx * 100).toFixed(1)+'%"></i><u style="height:'+(d.l / mx * 100).toFixed(1)+'%"'+(d.l ? ' class="on"' : '')+'></u></span>'; }).join('')+'</div>'
      + '<div class="sax"><span>'+dt(days[0].ts)+'</span><span class="lg"><i></i>Aufrufe<i class="l"></i>'+N+'</span><span>Heute</span></div>' : '<p class="sno">In den letzten 30 Tagen war noch niemand auf dem Funnel.</p>')
    + '<div class="sph"><h2>'+(isFbF(f) ? 'Neuestes Feedback' : 'Letzte '+N)+'</h2><span class="sp"></span>'+(ls.length ? '<button class="btn sm" data-a="portalLeads" data-id="'+f.id+'">Alle ansehen</button>' : '')+'</div>';
  if(!ls.length) return h + '<p class="sno">Sobald jemand den Funnel ausfüllt, steht es hier.</p></section>';
  return h + '<div class="srows">'+ls.map(function(l){ var sid = isFb(l) ? fbSt(l) : l.status || 'neu', s = stList(l).filter(function(x){ return x[0] === sid; })[0], sb = isFb(l) ? (fbStars(l) ? 'Bewertung '+fbStars(l)+' von 5' : '') : leadInterest(l).join(' · ');
    return '<button class="srow" data-a="lead" data-id="'+l.id+'">'+leadAv(l)+'<span class="swh"><b>'+leadNameH(l)+'</b><small>'+esc(sb || leadSub(l))+'</small></span><span class="sst">'+stIcon(sid === 'erledigt' ? 'gewonnen' : sid)+esc(s ? s[1] : sid)+'</span><time>'+fmtRel(l.createdAt)+'</time></button>'; }).join('')+'</div></section>';
}
/* Kennzahl als Karte im Stil der Übersicht: Icon-Kachel, Label, Wert, Hinweis, optional Mini-Kurve (Zahlenreihe) oder Anteil (Zahl 0–100).
   Reine Zahlen („682“, „6,5 %“, „5.529 €“) zählen beim ersten Öffnen der Seite hoch (pageMount). Die erste Karte einer Reihe ist hervorgehoben. */
var KPI_TONE = {inbox:'rose', funnel:'sky', folder:'brand', eye:'sky', play:'brand', percent:'mint', check:'sky', euro:'apri', star:'apri', users:'sky'};
function kpi(l, v, d, ic, series){
  var tone = KPI_TONE[ic] || 'brand', m = String(v).match(/^(\d{1,3}(?:\.\d{3})*|\d+)(?:,(\d+))?( %| €)?$/), attrs = '';
  if(m){ var num = +(m[1].replace(/\./g, '') + (m[2] ? '.' + m[2] : '')); attrs = ' data-to="'+num+'"'+(m[2] ? ' data-dec="'+m[2].length+'"' : '')+(m[3] ? ' data-suf="'+m[3]+'"' : ''); }
  var vis = typeof series === 'number' ? '<span class="kpr" role="img" aria-label="'+Math.round(series)+' %"><i style="transform:scaleX('+(Math.max(0, Math.min(100, series)) / 100).toFixed(3)+')"></i></span>'
    : (series && series.length > 1 ? '<svg class="spk" viewBox="0 0 70 22" preserveAspectRatio="none" aria-hidden="true"><path class="l t-'+tone+'" d="'+sparkPath(series)+'"/></svg>' : '');
  return '<div class="card hk hrv"><span class="hic t-'+tone+'">'+I(ic, 20)+'</span><span class="lb">'+l+'</span><span class="v"'+attrs+'>'+v+'</span><span class="tr">'+d+'</span>'+vis+'</div>';
}
function kpiRow(cards){ var n = cards.length; if(n) cards[0] = cards[0].replace('card hk ', 'card hk hi '); return '<section class="hks'+(n === 5 ? ' c5' : n === 3 ? ' c3' : '')+'">' + cards.join('') + '</section>'; }
/* Einmalige Einblendung und hochzählende Kennzahlen beim ersten Öffnen einer Seite (wie Übersicht und Kontakte); danach sofort fertig. */
function pageMount(root, key){
  if(!root) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  S.pgSeen = S.pgSeen || {}; var first = !S.pgSeen[key]; S.pgSeen[key] = true;
  var cards = root.querySelectorAll('.hk .v[data-to]');
  if(first && !reduce) cards.forEach(function(el){ var to = +el.getAttribute('data-to'), dec = +el.getAttribute('data-dec') || 0, suf = el.getAttribute('data-suf') || '', t0 = performance.now();
    (function st(t){ var p = Math.min(1, (t - t0) / 700), e = 1 - Math.pow(1 - p, 4), v = to * e; el.textContent = (dec ? v.toFixed(dec).replace('.', ',') : Math.round(v).toLocaleString('de-DE')) + suf; if(p < 1) requestAnimationFrame(st); })(t0); });
  if(first){ var els = []; Array.prototype.forEach.call(root.children, function(c){ if(c.classList.contains('hks')) els.push.apply(els, c.children); else els.push(c); });
    root.classList.add('hanim'); els.forEach(function(el, i){ el.classList.add('hrv'); el.style.setProperty('--d', Math.min(i, 6) * 40 + 'ms'); }); requestAnimationFrame(function(){ requestAnimationFrame(function(){ root.classList.add('hin'); }); }); }
}
function spark(vals){
  var w = 200, h = 30, mn = Math.min.apply(0, vals), mx = Math.max.apply(0, vals), rg = (mx - mn) || 1;
  var d = vals.map(function(x, i){ return (i ? 'L' : 'M') + (i / (vals.length - 1) * w).toFixed(1) + ' ' + (h - 3 - (x - mn) / rg * (h - 6)).toFixed(1); }).join(' ');
  var id = 'sp' + uid().slice(0,5);
  return '<svg class="spark" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".16"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><path d="'+d+' L'+w+' '+h+' L0 '+h+'Z" fill="url(#'+id+')"/><path d="'+d+'" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>';
}
/* 14-Tage-Reihen aus den Tagesstatistiken mehrerer Funnels */
function series14(fs, key){ var out = []; for(var i = 13; i >= 0; i--){ var k = dayKey(Date.now() - i*864e5), t = 0; fs.forEach(function(f){ t += ((f.stats.daily||{})[k]||{})[key] || 0; }); out.push(t); } return out; }

/* Testdaten zurücksetzen: Einträge (Anfragen, Feedback, Berichte, Bewerbungen) und Aufrufe/Statistik löschen.
   Funnels selbst, Design, Codes, Automationen und Einstellungen bleiben unverändert. */
function resetData(fids, label){
  var ls = db.leads.filter(function(l){ return fids.indexOf(l.funnelId) >= 0; }), views = 0;
  db.funnels.forEach(function(f){ if(fids.indexOf(f.id) >= 0) views += (f.stats && f.stats.views) || 0; });
  if(!fids.length){ toast('Keine Funnels zum Zurücksetzen'); return; }
  confirmBox('Daten zurücksetzen?', 'Für ' + label + ' werden ' + ls.length + (ls.length === 1 ? ' Eintrag' : ' Einträge') + ' und ' + fmtNum(views) + ' Aufrufe samt Statistik gelöscht. Die Einträge liegen danach 30 Tage im Papierkorb, die Statistik ist endgültig weg. Funnels, Design, Codes und Einstellungen bleiben erhalten.', 'Zurücksetzen', function(){
    toTrash(ls);
    db.funnels.forEach(function(f){ if(fids.indexOf(f.id) < 0) return; f.stats = {views:0, starts:0, completes:0, pages:{}, daily:{}, clicks:{}}; rgClear(f); delete f._insL; }); RG_ALL = {};
    save(true);
    if(REMOTE && sb) sb.from('events').delete().in('funnel_id', fids).then(function(r){ if(r.error) toast('Aufrufe konnten nicht gelöscht werden: ' + r.error.message); });
    render(); toast(label.charAt(0).toUpperCase() + label.slice(1) + ' zurückgesetzt: ' + ls.length + (ls.length === 1 ? ' Eintrag' : ' Einträge') + ' und alle Aufrufe gelöscht');
  }, true);
}
function funnelMenu(btn, id){
  var f = getF(id);
  dropdown(btn, [
    {k:'e', l:'Bearbeiten', ic:'edit', fn:function(){ go('editor', id); }},
    {k:'p', l:'Vorschau', ic:'eye', fn:function(){ openPreview(f); }},
    {k:'t', l:'Testlink kopieren', ic:'link', fn:function(){ copyTestUrl(f); }},
    {k:'r', l:'Umbenennen', ic:'type', fn:function(){ promptBox('Funnel umbenennen','Name',f.name,function(v){ f.name = v; save(); render(); }); }},
    {k:'color', l:'Übersichtsfarbe', ic:'palette', fn:function(){ overviewColorPicker(f, btn); }},
    {k:'fo', l:folderOf(id) ? 'Anderer Ordner oder zurück' : 'In Ordner verschieben', ic:'folder', fn:function(){ folderPick(btn, id); }},
    {k:'d', l:'Duplizieren', ic:'dup', fn:function(){ duplicateFunnel(f); }},
    {k:'mf', l:'Nach vorne schieben', ic:'chevUp', fn:function(){ moveFunnel(id, -1); }},
    {k:'mb', l:'Nach hinten schieben', ic:'chevDown', fn:function(){ moveFunnel(id, 1); }},
    {k:'s', l:f.status==='live'?'Offline nehmen':'Live schalten', ic:'rocket', fn:function(){ f.status = f.status==='live'?'draft':'live'; save(); render(); toast(f.status==='live'?'Funnel ist live':'Funnel ist jetzt Entwurf'); }},
    {k:'x', l:'Exportieren / Einbetten', ic:'code', fn:function(){ publishModal(f); }},
    {k:'a', l:'Analytics', ic:'chart', fn:function(){ S.afid = id; go('analytics'); }},
    {k:'ww', l:'Werbung überwachen', ic:'bell', fn:function(){ wwtBox(id); }},
    {k:'reset', l:'Daten zurücksetzen', ic:'refresh', fn:function(){ resetData([id], '„' + f.name + '“'); }},
    '-',
    {k:'del', l:'In den Papierkorb', ic:'trash', danger:true, fn:function(){ trashFunnel(f); }}
  ]);
}
/* ---------- Funnel-Übersicht: Reihenfolge per Ziehen ----------
   Maus: ab 5 px Bewegung. Touch: kurz gedrückt halten (scrollen bleibt normal möglich).
   Die Karte klebt am Zeiger, die anderen rücken weich nach (FLIP), Loslassen gleitet in die Lücke.
   Gespeichert wird nur die Reihenfolge (App-Einstellungen), kein Funnel wird dadurch „geändert“. */
function applyFunnelOrder(ids){
  var pos = {}, byId = {}; ids.forEach(function(id, i){ pos[id] = i; });
  var slots = [], arr = db.funnels.slice();
  arr.forEach(function(f, i){ byId[f.id] = f; if(pos[f.id] != null) slots.push(i); });
  slots.forEach(function(si, k){ arr[si] = byId[ids[k]]; });
  var same = arr.every(function(f, i){ return f === db.funnels[i]; });
  db.funnels = arr; db.funnelOrder = arr.map(function(f){ return f.id; });
  if(!same) save();
}
function moveFunnel(id, d){
  var ids = Array.prototype.map.call(document.querySelectorAll('.main .grid > .fcard[data-id]'), function(c){ return c.getAttribute('data-id'); });
  var i = ids.indexOf(id), j = i + d; if(i < 0 || j < 0 || j >= ids.length) return;
  ids.splice(j, 0, ids.splice(i, 1)[0]); applyFunnelOrder(ids); render();
  var c = document.querySelector('.main .grid > .fcard[data-id="'+id+'"] [data-a="fmenu"]'); if(c) c.focus({preventScroll:false});
}
(function(){
  var D = null, blockClick = false;
  function layoutRect(el){ var r = el.getBoundingClientRect(), m = new DOMMatrixReadOnly(getComputedStyle(el).transform); return {left:r.left - m.m41, top:r.top - m.m42, right:r.right - m.m41, bottom:r.bottom - m.m42}; }
  var RM = function(){ return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; };
  function flip(grid, fn){
    if(RM()) return fn();
    var els = Array.prototype.filter.call(grid.children, function(c){ return c !== D.card; });
    var before = els.map(function(el){ return el.getBoundingClientRect(); });
    fn();
    els.forEach(function(el, i){
      var a = before[i], b = layoutRect(el), dx = a.left - b.left, dy = a.top - b.top;
      if(!dx && !dy) return;
      el.style.transition = 'none'; el.style.transform = 'translate('+dx+'px,'+dy+'px)';
      el.getBoundingClientRect();
      el.style.transition = 'transform var(--dur-modal) var(--ease-out)'; el.style.transform = '';
    });
  }
  /* Ziel zum Ablegen: Ordner-Kachel oder „Alle Funnels“ im Ordner. Darüber wird die Karte klein und nichts rückt nach */
  function target(x, y){
    var t = null; D.targets.forEach(function(el){ var r = el.getBoundingClientRect(); var m = el.classList.contains('foout') ? 16 : 0; if(x >= r.left - m && x <= r.right + m && y >= r.top - m && y <= r.bottom + m) t = el; });
    if(t === D.drop) return; if(D.drop) D.drop.classList.remove('over'); D.drop = t; if(t) t.classList.add('over'); D.card.classList.toggle('todrop', !!t); D.lastT = null;
  }
  function hit(x, y){
    target(x, y); if(D.drop) return;
    var grid = D.grid, cards = Array.prototype.filter.call(grid.children, function(c){ return c !== D.card && c.classList.contains('fcard'); });
    for(var i = 0; i < cards.length; i++){
      var r = layoutRect(cards[i]); if(x < r.left || x > r.right || y < r.top || y > r.bottom) continue;
      var t = cards[i]; if(t === D.lastT) return; D.lastT = t;
      var kids = Array.prototype.slice.call(grid.children), phi = kids.indexOf(D.ph), ti = kids.indexOf(t);
      flip(grid, function(){ grid.insertBefore(D.ph, phi < ti ? t.nextSibling : t); });
      return;
    }
    D.lastT = null;
  }
  function start(){
    var c = D.card, r = c.getBoundingClientRect();
    D.started = true; D.r = r; D.grid = c.parentNode; D.origNext = c.nextSibling;
    D.ph = document.createElement('div'); D.ph.className = 'fcard-ph'; D.ph.style.height = r.height + 'px';
    D.grid.insertBefore(D.ph, c);
    c.classList.add('fdrag'); c.style.cssText = 'position:fixed;left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px;margin:0;z-index:60;transform-origin:'+(D.x0 - r.left)+'px '+(D.y0 - r.top)+'px;transition:scale var(--dur-pop) var(--ease-out),opacity var(--dur-pop) ease,box-shadow var(--dur-pop) var(--ease-out);transform:none;translate:0px 0px';
    D.targets = $$('.fotile[data-fold],.foout');
    requestAnimationFrame(function(){ if(D && D.card === c) c.classList.add('lift'); });
    document.documentElement.classList.add('fdragging');
    if(D.touch && navigator.vibrate) try{ navigator.vibrate(8); }catch(e){}
    D.sc = c.closest('.main') || document.scrollingElement;
    D.raf = requestAnimationFrame(tick);
  }
  function tick(){
    if(!D || !D.started) return;
    var sc = D.sc, r = sc === document.scrollingElement ? {top:0, bottom:window.innerHeight} : sc.getBoundingClientRect(), edge = 70, v = 0;
    if(D.drop); else if(D.y < r.top + edge) v = -Math.ceil((r.top + edge - D.y) / 5); else if(D.y > r.bottom - edge) v = Math.ceil((D.y - (r.bottom - edge)) / 5);
    if(v){ var before = sc.scrollTop; sc.scrollTop += Math.max(-18, Math.min(18, v)); if(sc.scrollTop !== before){ D.lastT = null; hit(D.x, D.y); } }
    D.raf = requestAnimationFrame(tick);
  }
  function dropInto(d){
    var c = d.card, r = d.drop.getBoundingClientRect(), id = c.getAttribute('data-id'), to = d.drop.getAttribute('data-fold') || '', done = false;
    var fin = function(){ if(done) return; done = true; document.documentElement.classList.remove('fdragging'); c.remove(); d.ph.remove(); folderMove(id, to); };
    if(RM()) return fin();
    c.style.transition = 'translate var(--dur-pop) var(--ease-out),scale var(--dur-pop) var(--ease-out),opacity var(--dur-pop) ease';
    c.style.translate = (r.left + r.width / 2 - d.x0)+'px '+(r.top + r.height / 2 - d.y0)+'px'; c.classList.add('gone'); setTimeout(fin, 200);
  }
  function end(cancel){
    if(!D) return; var d = D; D = null;
    clearTimeout(d.timer); cancelAnimationFrame(d.raf);
    window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); window.removeEventListener('pointercancel', onCancel); window.removeEventListener('keydown', onKey, true);
    if(!d.started) return;
    blockClick = true; setTimeout(function(){ blockClick = false; }, 0);
    if(d.drop) d.drop.classList.remove('over');
    if(d.drop && !cancel) return dropInto(d);
    d.card.classList.remove('todrop');
    if(cancel) flip(d.grid, function(){ d.grid.insertBefore(d.ph, d.origNext && d.origNext.parentNode === d.grid ? d.origNext : null); });
    var c = d.card, pr = layoutRect(d.ph);
    c.classList.remove('lift');
    c.style.transition = 'translate var(--dur-modal) var(--ease-out),scale var(--dur-modal) var(--ease-out),box-shadow var(--dur-modal) var(--ease-out)';
    c.style.translate = (pr.left - d.r.left)+'px '+(pr.top - d.r.top)+'px';
    var done = false, fin = function(){
      if(done) return; done = true;
      if(d.ph.parentNode) d.ph.parentNode.replaceChild(c, d.ph);
      c.classList.remove('fdrag'); c.style.cssText = '';
      document.documentElement.classList.remove('fdragging');
      Array.prototype.forEach.call(d.grid.children, function(el){ el.style.transition = ''; el.style.transform = ''; });
      if(!cancel) applyFunnelOrder(Array.prototype.map.call(d.grid.querySelectorAll(':scope > .fcard[data-id]'), function(x){ return x.getAttribute('data-id'); }));
    };
    if(RM()) return fin();
    c.addEventListener('transitionend', function(e){ if(e.target === c && e.propertyName === 'translate') fin(); });
    setTimeout(fin, 320);
  }
  function onMove(e){
    if(!D || e.pointerId !== D.id) return;
    D.x = e.clientX; D.y = e.clientY;
    var dx = D.x - D.x0, dy = D.y - D.y0;
    if(!D.started){
      if(D.touch){ if(Math.abs(dx) > 8 || Math.abs(dy) > 8) end(true); return; } /* Finger bewegt sich vor dem Halten: normales Scrollen */
      if(Math.abs(dx) + Math.abs(dy) < 5) return;
      start();
    }
    e.preventDefault();
    D.card.style.translate = dx+'px '+dy+'px';
    hit(D.x, D.y);
  }
  function onUp(e){ if(D && e.pointerId === D.id) end(false); }
  function onCancel(e){ if(D && e.pointerId === D.id) end(!D.started); }
  function onKey(e){ if(e.key === 'Escape' && D && D.started){ e.preventDefault(); e.stopPropagation(); end(true); } }
  document.addEventListener('pointerdown', function(e){
    if(D || e.button !== 0 || !e.isPrimary || S.view !== 'funnels' || !isAdmin()) return;
    var card = e.target.closest && e.target.closest('.main .grid > .fcard[data-id][data-a="edit"]');
    if(!card || e.target.closest('.menu,button,a,input,select,textarea')) return;
    D = {card:card, id:e.pointerId, x0:e.clientX, y0:e.clientY, x:e.clientX, y:e.clientY, touch:e.pointerType !== 'mouse', started:false};
    if(D.touch) D.timer = setTimeout(function(){ if(D && !D.started) start(); }, 320);
    window.addEventListener('pointermove', onMove, {passive:false}); window.addEventListener('pointerup', onUp); window.addEventListener('pointercancel', onCancel); window.addEventListener('keydown', onKey, true);
  });
  /* Während des Ziehens auf Touch: Seite nicht mitscrollen; Langdruck-Menü unterdrücken */
  document.addEventListener('touchmove', function(e){ if(D && D.started) e.preventDefault(); }, {passive:false});
  document.addEventListener('contextmenu', function(e){ if(D && D.touch) e.preventDefault(); });
  document.addEventListener('click', function(e){ if(blockClick){ e.preventDefault(); e.stopPropagation(); blockClick = false; } }, true);
})();
function duplicateFunnel(f){
  var c = clone(f); c.id = uid()+uid().slice(0,4); c.name = f.name + ' (Kopie)'; c.slug = uniqueSlug(c.name, c.id); c.status = 'draft'; c.published = null; c.versions = []; delete c._dirty; delete c._av; chSet(c, []); c.createdAt = c.updatedAt = Date.now(); c.stats = {views:0,starts:0,completes:0,pages:{},daily:{}}; delete c.demo; delete c.settings.job; delete c.settings.domain;
  var map = {};
  c.pages.forEach(function(p){ var n = uid(); map[p.id] = n; p.id = n; p.blocks.forEach(function(b){ var nb = uid(); map[b.id] = nb; b.id = nb; }); });
  c.pages.forEach(function(p){ (p.logic||[]).forEach(function(r){ r.goto = map[r.goto] || ''; (r.cond||[]).forEach(function(cd){ cd.bid = map[cd.bid] || ''; }); }); });
  c.pages.forEach(function(p){ if(p.next) p.next = map[p.next] || ''; (p.scoreRoutes||[]).forEach(function(r){ r.goto = map[r.goto] || ''; }); p.blocks.forEach(function(b){ if(b.props.target) b.props.target = map[b.props.target] || ''; if(b.props.winPage) b.props.winPage = map[b.props.winPage] || ''; if(b.props.losePage) b.props.losePage = map[b.props.losePage] || ''; (b.props.options||[]).concat(b.type === 'slides' ? b.props.items || [] : []).forEach(function(o){ if(o.goto) o.goto = map[o.goto] || ''; }); (b.props.routes||[]).forEach(function(r){ if(r.goto) r.goto = map[r.goto] || ''; }); }); });
  db.funnels.unshift(c); save(); render(); toast('Funnel dupliziert');
}

