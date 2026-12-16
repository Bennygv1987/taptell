/* ---------- views: analytics ---------- */
/* 14-Tage-Balkendiagramm (Aufrufe hell, Leads kräftig) */
/* W: Breite der Zeichenfläche – breitere Karten bekommen eine breitere Fläche, damit das Diagramm nicht übermäßig hoch wird */
function chart14(days, W0, marks){
  var mx = Math.max.apply(null, days.map(function(d){ return d.v; }).concat([5]));
  var W = W0 || 640, H = 220, pad = 28, bw = (W - pad) / days.length;
  var svg = '<svg class="chart" viewBox="0 0 '+W+' '+(H+24)+'" style="width:100%;height:auto;display:block">';
  [0,.5,1].forEach(function(g){ var y = 10 + (H-20)*(1-g); svg += '<line x1="'+pad+'" x2="'+W+'" y1="'+y+'" y2="'+y+'" class="cg"/><text class="ctx" x="'+(pad-6)+'" y="'+(y+4)+'" text-anchor="end" font-size="10">'+Math.round(mx*g)+'</text>'; });
  days.forEach(function(d, ix){
    var x = pad + ix*bw + bw*0.24, w = bw*0.52, vh = (H-20) * d.v / mx, lh = (H-20) * d.l / mx;
    svg += '<rect x="'+x+'" y="'+(H-10-vh)+'" width="'+w+'" height="'+Math.max(vh,0)+'" rx="4" class="cv"><title>'+d.k+': '+d.v+' Aufrufe</title></rect>';
    svg += '<rect x="'+(x+w*0.2)+'" y="'+(H-10-lh)+'" width="'+(w*0.6)+'" height="'+Math.max(lh,0)+'" rx="3" class="cl"><title>'+d.k+': '+d.l+' Eingänge</title></rect>';
    if(ix % 2 === 0) svg += '<text x="'+(x+w/2)+'" y="'+(H+12)+'" text-anchor="middle" font-size="10" class="ctx">'+d.k.slice(8)+'.'+d.k.slice(5,7)+'.</text>';
    var mk = marks && marks[d.k]; if(mk){ var cx = x + w/2; svg += '<g class="cm noprint"><title>'+esc(mk.join(' · '))+'</title><line x1="'+cx+'" x2="'+cx+'" y1="10" y2="'+(H-10)+'"/><circle cx="'+cx+'" cy="10" r="5"/></g>'; }
  });
  return svg + '</svg>';
}
/* ---------- Änderungs-Notizen: was wurde wann am Funnel geändert? ----------
   Liegen unter settings.automation.log, damit sie nie an Besucher ausgeliefert werden. */
function chLog(f){ var a = f && f.settings && f.settings.automation; return (a && a.log) || []; }
function chSet(f, log){ var a = f.settings.automation; if(log.length){ a = f.settings.automation = a || {}; a.log = log.slice().sort(function(x, y){ return x.d < y.d ? 1 : x.d > y.d ? -1 : 0; }); } else if(a) delete a.log; }
function chDay(k, n){ var p = k.split('-'); return dayKey(new Date(+p[0], p[1] - 1, +p[2] + n, 12)); }
function chDate(k){ var p = k.split('-'); return p[2]+'.'+p[1]+'.'+p[0]; }
/* Gleich viele volle Tage davor und danach (höchstens 7). Der Änderungstag selbst und heute zählen nicht, sie sind gemischt oder unvollständig. */
function chEffect(daily, k, today){
  var n = 0; while(n < 7 && chDay(k, n + 1) < today) n++;
  if(!n) return {wait:chDay(k, 2)};
  if(chDay(k, -n) < chDay(today, -88)) return null; /* Tageswerte gibt es nur für 90 Tage */
  var sum = function(a, b){ var r = {v:0, l:0}; for(var i = a; i <= b; i++){ var x = daily[chDay(k, i)] || {}; r.v += x.v || 0; r.l += x.l || 0; } return r; };
  return {n:n, a:sum(-n, -1), b:sum(1, n)};
}
function chHtml(f, daily){
  if(!isAdmin()) return '';
  var log = chLog(f), today = dayKey(Date.now()), pc = function(x){ return x.v ? (x.l / x.v * 100).toFixed(1).replace('.', ',')+' %' : '–'; };
  var row = function(c){
    var e = chEffect(daily || {}, c.d, today), s = '', t = function(n){ return n+(n === 1 ? ' Tag' : ' Tage'); };
    if(e && e.wait) s = 'Vergleich ab '+chDate(e.wait);
    else if(e && (!e.a.v || !e.b.v)) s = 'Kein Vergleich: zu wenig Besucher davor oder danach';
    else if(e) s = t(e.n)+' davor: <b>'+pc(e.a)+'</b> ('+e.a.l+' von '+fmtNum(e.a.v)+') · '+t(e.n)+' danach: <b>'+pc(e.b)+'</b> ('+e.b.l+' von '+fmtNum(e.b.v)+')'+(Math.min(e.a.v, e.b.v) < 100 || e.a.l + e.b.l < 20 ? ' · noch wenig Daten' : '');
    return '<div class="chr"><span class="chd">'+chDate(c.d)+(c.h ? ', '+esc(c.h) : '')+'</span><div class="cht"><p>'+esc(c.t)+'</p>'+(s ? '<small>'+s+'</small>' : '')+'</div><button class="ibtn noprint" data-a="chCmp" data-id="'+esc(c.id)+'" aria-label="Vorher und nachher vergleichen" title="Vergleichen">'+I('split', 14)+'</button><button class="ibtn noprint" data-a="chEdit" data-id="'+esc(c.id)+'" aria-label="Notiz bearbeiten" title="Bearbeiten">'+I('edit', 14)+'</button><button class="ibtn noprint" data-a="chDel" data-id="'+esc(c.id)+'" aria-label="Notiz löschen" title="Löschen">'+I('trash', 14)+'</button></div>'; };
  return '<div class="card chc noprint"><div class="ch">'+I('flag', 16)+'<h3>Änderungen am Funnel</h3><p>nur für dich sichtbar</p><span style="flex:1"></span><button class="btn sm noprint" data-a="chAdd">'+I('plus', 13)+'Änderung notieren</button></div><div class="cb">'
    + (log.length ? log.slice(0, 5).map(row).join('') + (log.length > 5 ? '<details class="chm"><summary>'+(log.length - 5)+' ältere anzeigen</summary>'+log.slice(5).map(row).join('')+'</details>' : '')
      : '<p class="sub" style="margin:0">Notiere größere Änderungen. Sie erscheinen im Diagramm, und du siehst die Conversion davor und danach.</p>')
    + '</div></div>';
}
function chModal(f, c){
  var today = dayKey(Date.now());
  modal({title:c ? 'Notiz bearbeiten' : 'Änderung notieren', sub:'„'+f.name+'“', body:'<div class="cmp-dt"><div class="fld"><label for="chd">Datum</label><input class="inp" type="date" id="chd" max="'+today+'" value="'+esc(c ? c.d : today)+'"></div><div class="fld"><label for="chh">Uhrzeit (optional)</label><input class="inp" type="time" id="chh" value="'+esc(c && c.h || '')+'"></div></div><div class="fld"><label for="cht">Was hat sich geändert?</label><textarea class="inp" id="cht" rows="3" maxlength="400" placeholder="z. B. Auswahl der Ölung ergänzt">'+esc(c ? c.t : '')+'</textarea></div>',
    foot:'<button class="btn" data-close>Abbrechen</button><button class="btn pri" data-ok>Speichern</button>',
    onOpen:function(el, close){
      var t = el.querySelector('#cht'), d = el.querySelector('#chd'); setTimeout(function(){ t.focus(); }, 30);
      el.querySelector('[data-ok]').onclick = function(){
        var v = t.value.trim(), k = d.value; if(!v){ t.focus(); return; } if(!/^\d{4}-\d\d-\d\d$/.test(k) || k > today){ d.focus(); toast('Bitte ein Datum bis heute wählen'); return; }
        var log = chLog(f).filter(function(x){ return !c || x.id !== c.id; }); var it = {id:c ? c.id : uid(), d:k, t:v}, hh = el.querySelector('#chh').value; if(/^\d\d:\d\d/.test(hh)) it.h = hh.slice(0, 5); log.unshift(it); chSet(f, log);
        save(true); close(); render(); toast(c ? 'Notiz gespeichert' : 'Änderung notiert'); };
    }});
}
/* ---------- Schreibweise angleichen ----------
   Wird eine Antwort im Funnel nur anders geschrieben (Tippfehler), behalten ältere Kontakte den alten Text.
   Erkannt über die ID der Antwort; echte Umbenennungen und andere Zahlen bleiben unberührt. */
function nearText(a, b){
  if(a === b || (a.match(/\d+/g) || []).join() !== (b.match(/\d+/g) || []).join()) return false;
  var p = [], i, j; for(j = 0; j <= b.length; j++) p[j] = j;
  for(i = 1; i <= a.length; i++){ var q = [i]; for(j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j-1] + 1, p[j-1] + (a[i-1] === b[j-1] ? 0 : 1)); p = q; }
  return p[b.length] <= Math.min(2, Math.floor(Math.max(a.length, b.length) / 4));
}
function spellFixes(ls){
  var out = {}, blk = {};
  ls.forEach(function(l){
    var f = getF(l.funnelId); if(!f || !l.answers) return;
    (blk[f.id] = blk[f.id] || FP.allBlocks(f).filter(function(b){ return b.type === 'choice'; })).forEach(function(b){
      var k = FP.keyOf(b), ids = l.answers[k]; if(ids == null) return; ids = [].concat(ids);
      var os = ids.map(function(id){ return (b.props.options || []).filter(function(o){ return o.id === id; })[0]; }); if(!os.length || !os.every(Boolean)) return;
      var now = os.map(function(o){ return o.label; }).filter(Boolean).join(', '), x = (l.fields || []).filter(function(y){ return y.key === k && y.type === 'choice'; })[0];
      if(!x || !now || !nearText(String(x.value), now)) return;
      var id = f.id+'|'+k+'|'+x.value+'|'+now; (out[id] = out[id] || {id:id, k:k, from:String(x.value), to:now, ls:[]}).ls.push(l);
    });
  });
  return Object.keys(out).map(function(i){ return out[i]; });
}
function spellApply(x){ x.ls.forEach(function(l){ l.fields.forEach(function(y){ if(y.key === x.k && y.value === x.from) y.value = x.to; }); if(l.values && l.values[x.k] === x.from) l.values[x.k] = x.to; }); }
function spellHtml(ls){
  if(!isAdmin()) return '';
  return spellFixes(ls).slice(0, 3).map(function(x){ var n = x.ls.length; return '<div class="callout spl">'+I('edit', 15)+'<div>'+(n === 1 ? '1 Kontakt hat' : n+' Kontakte haben')+' noch die Schreibweise <b>„'+esc(x.from)+'“</b>. Im Funnel heißt es jetzt <b>„'+esc(x.to)+'“</b>.</div><button class="btn sm" data-a="spell" data-id="'+esc(x.id)+'">Angleichen</button></div>'; }).join('');
}
/* Gesamtansicht: alle Funnels des Arbeitsbereichs bzw. des Kunden zusammen */
function analyticsAll(VF, h, fb){
  var LN = fb ? 'Feedbacks' : 'Leads', st1 = function(v){ return v ? v.toFixed(1).replace('.', ',') : '–'; };
  var t = {v:0, s:0, c:0}, rows = [], allLeads = [];
  VF.forEach(function(f){ var ls = leadsOf(f.id); t.v += f.stats.views; t.s += f.stats.starts; t.c += f.stats.completes; allLeads = allLeads.concat(ls); rows.push({f:f, ls:ls, val:ls.reduce(function(a,l){ return a + (l.total||0); }, 0)}); });
  var avg = allLeads.length ? allLeads.reduce(function(a,l){ return a + (l.total||0); }, 0) / allLeads.length : 0;
  h += kpiRow([kpi('Aufrufe', fmtNum(t.v), VF.length+' Funnels zusammen', 'eye', series14(VF,'v')), kpi('Starts', fmtNum(t.s), (t.v?Math.round(t.s/t.v*100):0)+' % Start-Rate', 'play'), kpi(LN, fmtNum(allLeads.length), 'alle Funnels', 'inbox', series14(VF,'l')), kpi(fb ? 'Abschlussquote' : 'Conversion', (t.v?(t.c/t.v*100):0).toFixed(1).replace('.',',')+' %', 'Aufruf → Abschluss', 'percent'), fb ? kpi('Ø Bewertung', st1(fbAvg(allLeads)), 'alle Feedback-Funnels', 'star') : kpi('Ø Anfragewert', fmtMoney(avg), fmtMoney(allLeads.reduce(function(a,l){ return a + (l.total||0); }, 0))+' gesamt', 'receipt')]);
  var days = []; for(var i=13;i>=0;i--){ var k = dayKey(Date.now()-i*864e5), dv = 0, dl = 0; VF.forEach(function(f){ var x = (f.stats.daily||{})[k] || {}; dv += x.v || 0; dl += x.l || 0; }); days.push({k:k, v:dv, l:dl}); }
  h += '<div class="card" style="margin-bottom:16px"><div class="ch"><h3>Letzte 14 Tage</h3><p>alle Funnels</p><span style="flex:1"></span><div class="legend"><span><i class="lv"></i>Aufrufe</span><span><i class="ll"></i>'+LN+'</span></div></div><div class="cb">'+chart14(days, 1040)+'</div></div>';
  rows.sort(function(a, b){ return b.ls.length - a.ls.length || b.f.stats.views - a.f.stats.views; });
  h += '<div class="card" style="overflow:auto"><div class="ch"><h3>Funnels im Vergleich</h3><p>Klick öffnet die Details</p></div><table class="t"><thead><tr><th>Funnel</th><th>Aufrufe</th><th>Starts</th><th>'+LN+'</th><th>'+(fb ? 'Abschlussquote' : 'Conversion')+'</th><th>'+(fb ? 'Ø Bewertung' : 'Ø Wert')+'</th><th style="width:140px">Trend (14 T.)</th></tr></thead><tbody>'
    + rows.map(function(r){ var f = r.f, cv = f.stats.views ? f.stats.completes / f.stats.views * 100 : 0; return '<tr data-a="afid" data-id="'+f.id+'"><td><div class="nm">'+esc(f.name)+'</div><div class="sub">'+(f.status==='live'?'<span class="pill live" style="background:none;padding:0">Live</span>':'Entwurf')+(f.clientId && isAdmin() && !scopeId() && clientById(f.clientId) ? ' · '+esc(clientById(f.clientId).name) : '')+'</div></td><td>'+fmtNum(f.stats.views)+'</td><td>'+fmtNum(f.stats.starts)+'</td><td><b>'+r.ls.length+'</b></td><td>'+cv.toFixed(1).replace('.',',')+' %</td><td>'+(fb ? st1(fbAvg(r.ls)) : r.ls.length ? fmtMoney(r.val / r.ls.length) : '–')+'</td><td class="trend">'+spark(series14([f],'v'))+'</td></tr>'; }).join('')
    + '</tbody></table></div>';
  return h + '</div>';
}
function viewAnalytics(){
  /* Leads und Feedback nie vermischen: oben umschalten, ein gewählter Funnel bestimmt die Gruppe */
  var AF = scopedFunnels(), nF = AF.filter(isFbF).length, pick = S.afid && S.afid !== 'all' && AF.filter(function(x){ return x.id === S.afid; })[0];
  if(pick) S.akind = isFbF(pick) ? 'feedback' : 'lead';
  if(S.akind !== 'feedback' || !nF) S.akind = nF && nF === AF.length ? 'feedback' : 'lead';
  var fb = S.akind === 'feedback', LN = fb ? 'Feedbacks' : 'Leads';
  var VF = AF.filter(function(x){ return isFbF(x) === fb; }), multi = VF.length > 1;
  if(S.afid === 'all' && !multi) S.afid = null;
  if(S.afid !== 'all' && (!S.afid || VF.map(function(x){ return x.id; }).indexOf(S.afid) < 0)) S.afid = multi ? 'all' : (VF[0] || {}).id;
  var f = S.afid === 'all' ? null : getF(S.afid);
  var who = isAdmin() && scopeId() ? scopeLabel() : '';
  var h = '<div class="page v3 ana"><div class="ph"><div><h1>Analytics'+(who?' <span style="color:var(--mut);font-weight:500">· '+esc(who)+'</span>':'')+'</h1><p>'+(S.afid==='all' ? 'Alle Funnels'+(who?' von '+esc(who):'')+' zusammen – und im Vergleich.' : 'Performance, Drop-off und Antwortverteilung pro Funnel.')+'</p></div><div class="sp"></div>'+'<button class="btn ic rfb noprint" data-a="refreshStats" aria-label="Zahlen aktualisieren" title="Zahlen aktualisieren">'+I('refresh')+'</button>'+'<select class="inp" style="width:240px;height:36px" id="afun">'+(multi?'<option value="all"'+(S.afid==='all'?' selected':'')+'>Alle Funnels ('+VF.length+')</option>':'')+VF.map(function(x){ return '<option value="'+x.id+'"'+(x.id===S.afid?' selected':'')+'>'+esc(x.name)+'</option>'; }).join('')+'</select><button class="btn sm noprint" data-a="printReport" title="Als PDF speichern oder ausdrucken – z. B. für das Gespräch mit dem Kunden">'+I('down',13)+'Bericht</button>'+(f && isAdmin() ? '<button class="btn sm noprint" data-a="ownVisits" title="Eigene Besuche aus der Auswertung nehmen">'+I('eyeOff',13)+'Eigene Besuche</button>' : '')+'</div>';
  if(nF && nF < AF.length) h += '<div class="seg amode akind noprint" role="group" aria-label="Bereich">'+[['lead','Leads','users'],['feedback','Feedback','msg']].map(function(k){ return '<button class="'+(S.akind === k[0] ? 'on' : '')+'" aria-pressed="'+(S.akind === k[0])+'" data-a="akind" data-v="'+k[0]+'">'+I(k[2], 14)+k[1]+'</button>'; }).join('')+'</div>';
  if(!VF.length) return h + '<div class="empty">Noch keine Funnels vorhanden.</div></div>';
  if(S.afid === 'all') return analyticsAll(VF, h, fb);
  h += '<div class="seg amode" role="tablist"><button role="tab" class="'+(S.amode === 'smart' || S.amode === 'cmp' ? '' : 'on')+'" data-a="amode" data-v="" aria-selected="'+(S.amode !== 'smart' && S.amode !== 'cmp')+'">'+I('chart', 14)+'Übersicht</button><button role="tab" class="'+(S.amode === 'smart' ? 'on' : '')+'" data-a="amode" data-v="smart" aria-selected="'+(S.amode === 'smart')+'">'+I('sparkles', 14)+'Smart Analytics</button><button role="tab" class="'+(S.amode === 'cmp' ? 'on' : '')+'" data-a="amode" data-v="cmp" aria-selected="'+(S.amode === 'cmp')+'">'+I('split', 14)+'Vergleich</button></div>';
  loadInsights(f, '');
  var bySrc = (f._ins && f._ins.data && f._ins.data.bySource) || null;
  if(S.asrc && (!bySrc || !bySrc.length) && !(f._ins && f._ins.loading)) S.asrc = ''; /* Quelle ohne Daten (z. B. anderer Funnel): zurück auf alle */
  if(S.asrc) loadInsights(f, S.asrc);
  var fsrc = S.asrc ? insSrc(f) : null, fd = fsrc && fsrc.data;
  if(bySrc && bySrc.length){
    var sopts = bySrc.map(function(x){ return x.g; }); if(S.asrc && sopts.indexOf(S.asrc) < 0) sopts.push(S.asrc);
    h = h.replace('<button class="btn sm noprint" data-a="printReport"', '<select class="inp" style="width:200px;height:36px" id="asrc" aria-label="Quelle"><option value="">Alle Quellen</option>'+sopts.map(function(g){ return '<option value="'+esc(g)+'"'+(g===S.asrc?' selected':'')+'>'+esc(srcName(g))+'</option>'; }).join('')+'</select><button class="btn sm noprint" data-a="printReport"');
  }
  if(S.amode === 'smart') return h + smartHtml(f) + '</div>';
  if(S.amode === 'cmp') return h + cmpHtml(f) + '</div>';
  var ls = leadsOf(f.id), st = f.stats;
  if(S.asrc) ls = ls.filter(function(l){ return leadSrcG(l) === S.asrc; });
  var avg = ls.length ? ls.reduce(function(a,l){ return a + (l.total||0); }, 0) / ls.length : 0;
  if(f.demo) h += '<div style="margin:-8px 0 16px"><span class="demo-note">'+I('info',13)+'Dieser Funnel enthält Demo-Daten zur Veranschaulichung.</span></div>';
  var lastK = fb ? kpi('Ø Bewertung', fbAvg(ls) ? fbAvg(ls).toFixed(1).replace('.', ',') : '–', ls.length+' '+(ls.length === 1 ? 'Feedback' : 'Feedbacks'), 'star') : kpi('Ø Anfragewert', avg?FP.money(avg):'–', ls.length+' Leads', 'euro');
  if(S.asrc){
    h += '<div class="callout srcf">'+I('sliders',15)+'<div><b>Nur '+esc(srcName(S.asrc))+'.</b> Alle Zahlen zählen Besuche aus dieser Quelle in den letzten 90 Tagen.</div><button class="btn sm" data-a="asrc" data-v="">Alle Quellen</button></div>';
    if(!fd) return h + (fsrc && fsrc.missing ? '<div class="callout">'+I('info')+'<div>Für die Auswertung nach Quelle einmal <b>supabase/quellen.sql</b> in Supabase ausführen.</div></div>' : '<div class="empty">Auswertung wird geladen …</div>') + '</div>';
    var fv = +fd.sessions || 0, fs_ = +fd.starts || 0, fl = +fd.leads || 0;
    h += kpiRow([kpi('Besuche', fmtNum(fv), 'Funnel geöffnet', 'eye'), kpi('Starts', fmtNum(fs_), (fv?Math.round(fs_/fv*100):0)+' % Start-Rate', 'play'), kpi('Abschlüsse', fmtNum(fl), fb ? 'Bewertung abgegeben' : 'Formular abgesendet', 'check'), kpi(fb ? 'Abschlussquote' : 'Conversion', (fv ? fl/fv*100 : 0).toFixed(1).replace('.',',')+' %', 'Besuch → Abschluss', 'percent'), lastK]);
  }
  else h += kpiRow([kpi('Aufrufe', fmtNum(st.views), 'Funnel geöffnet', 'eye'), kpi('Starts', fmtNum(st.starts), (st.views?Math.round(st.starts/st.views*100):0)+' % Start-Rate', 'play'), kpi('Abschlüsse', fmtNum(st.completes), fb ? 'Bewertung abgegeben' : 'Formular abgesendet', 'check'), kpi(fb ? 'Abschlussquote' : 'Conversion', conv(f).toFixed(1).replace('.',',')+' %', 'Aufruf → Abschluss', 'percent'), lastK]);
  // daily chart
  var dsrc = fd ? (fd.daily || {}) : st.daily;
  var days = []; for(var i=13;i>=0;i--){ var k = dayKey(Date.now()-i*864e5); days.push({k:k, v:(dsrc[k]||{}).v||0, l:(dsrc[k]||{}).l||0}); }
  var marks = {}; if(isAdmin()) chLog(f).forEach(function(c){ (marks[c.d] = marks[c.d] || []).push(c.t); });
  var svg = chart14(days, 0, marks), hasM = days.some(function(d){ return marks[d.k]; });
  h += '<div class="charts"><div class="card"><div class="ch"><h3>Letzte 14 Tage</h3><span style="flex:1"></span><div class="legend"><span><i class="lv"></i>Aufrufe</span><span><i class="ll"></i>'+LN+'</span>'+(hasM ? '<span class="noprint"><i class="lm"></i>Änderung</span>' : '')+'</div></div><div class="cb">'+svg+'</div></div>';
  // dropoff
  var spg = fd ? (fd.reach || {}) : st.pages;
  var first = spg[f.pages[0].id] || (fd ? fd.sessions : st.views) || 0;
  h += '<div class="card"><div class="ch"><h3>Funnel-Verlauf</h3><p>Besucher pro Seite</p></div><div class="cb bars">';
  if(!first) h += '<p style="color:var(--mut);margin:0">'+(fd ? 'Aus dieser Quelle gab es noch keine Besuche.' : 'Noch keine Daten. Öffne die Vorschau, um Testdaten zu erzeugen.')+'</p>';
  else f.pages.forEach(function(p, ix){ var c = spg[p.id] || 0, pc = first ? Math.round(c/first*100) : 0; h += '<div class="br"><span class="lb">'+(ix+1)+'. '+esc(p.name)+'</span><div class="tr"><i style="width:'+pc+'%"></i>'+(pc>12?'<span>'+pc+' %</span>':'')+'</div><span class="vv"><b>'+fmtNum(c)+'</b></span></div>'; });
  h += '</div></div></div>';
  h += dayHtml(f);
  h += chHtml(f, dsrc);
  if(!S.asrc) h += abCardsHtml(f); /* A/B-Zahlen gibt es nur über alle Quellen */
  if(bySrc && bySrc.length) h += srcCompareHtml(f, bySrc);
  h += insightsHtml(f);
  h += leadVisitHtml(f, ls);
  h += originHtml(f, ls);
  // answer distribution
  var chs = FP.allBlocks(f).filter(function(b){ return b.type === 'choice'; });
  if(chs.length){
    h += '<div class="card"><div class="ch"><h3>Antwortverteilung</h3><p>Basierend auf '+ls.length+' '+LN+'</p></div><div class="cb" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:28px">';
    chs.forEach(function(b){
      var k = FP.keyOf(b), cnt = {}, tot = 0;
      ls.forEach(function(l){ var v = l.answers && l.answers[k]; if(v == null) return; [].concat(v).forEach(function(id){ cnt[id] = (cnt[id]||0) + 1; tot++; }); });
      h += '<div><div style="font-weight:600;margin-bottom:12px;font-size:var(--fs-13)">'+esc(FP.stripInk(b.props.question||k).replace(/\*\*|==/g,''))+'</div><div class="dist">' + b.props.options.map(function(o){ var c = cnt[o.id]||0, pc = ls.length ? Math.round(c/ls.length*100) : 0; return '<div class="dr"><div class="top"><span>'+esc((o.icon?o.icon+' ':'')+o.label)+'</span><span style="color:var(--mut)">'+c+' · '+pc+' %</span></div><div class="tr"><i style="width:'+pc+'%"></i></div></div>'; }).join('') + '</div></div>';
    });
    h += '</div></div>';
  }
  return h + '</div>';
}

/* ---------- Auswertung: Absprünge, Klicks, Geräte, Quellen, Tageszeit ---------- */
/* Echte Daten kommen aus funnel_insights (supabase/tracking.sql); ohne sie wird aus den Seitenaufrufen geschätzt. */
/* ---------- A/B-Test: Ergebnis pro getesteter Seite ----------
   Echte Zahlen aus funnel_ab (supabase/ab-test.sql), im Demo aus f.stats.ab. */
function abData(f, p){
  var id = p.ab.id;
  if(f.demo || !REMOTE || !sb) return {data:((f.stats || {}).ab || {})[id] || {}};
  f._ab = f._ab || {}; var c = f._ab[id];
  if(!c || (!c.loading && Date.now() - c.at > 60000)){
    c = f._ab[id] = {loading:true, at:Date.now(), data:c && c.data};
    sb.rpc('funnel_ab', {p_funnel:f.id, p_test:id, p_page:p.id, p_days:365}).then(function(r){
      f._ab[id] = r.error ? {missing:true, at:Date.now()} : {data:r.data || {}, at:Date.now()};
      if(S.view === 'analytics' && S.afid === f.id) render();
    });
  }
  return c;
}
var AB_GOAL_N = {lead:'Anfragen', next:'Weiterklicks', click:'Klicks'};
function abPct(c, n){ return n ? (c / n * 100).toFixed(1).replace('.', ',') + ' %' : '–'; }
function abCardsHtml(f){
  var h = '';
  f.pages.forEach(function(p, pi){
    if(!p.ab || !p.ab.since) return;
    var ab = p.ab, goal = AB_GOALS.some(function(g){ return g[0] === ab.goal; }) ? ab.goal : 'lead', gn = AB_GOAL_N[goal], r = abData(f, p), d = r.data || {};
    var get = function(v){ var x = d[v] || {}; return {n:+x.n || 0, c:+x[goal] || 0}; }, A = get('a'), B = get('b');
    var vd = FP.abVerdict(A, B), L = vd.lead.toUpperCase(), pc = Math.min(99, Math.round(vd.chance * 100));
    var head = vd.state === 'few' ? ['Noch zu wenig Daten', 'Ab etwa 30 Besuchern pro Version zeigt sich eine erste Tendenz.']
      : vd.state === 'win' ? [L + ' gewinnt', 'Mit ' + pc + ' % Wahrscheinlichkeit holt ' + L + ' mehr ' + gn + '. Du kannst ' + L + ' übernehmen.']
      : vd.state === 'tie' ? ['Kein klarer Unterschied', 'Beide Versionen bringen ähnlich viele ' + gn + '. Behalte die einfachere.']
      : [L + ' liegt vorne, aber noch nicht sicher', 'Mit ' + pc + ' % Wahrscheinlichkeit holt ' + L + ' mehr ' + gn + '. Sicher ist es ab 95 %.'];
    if(!A.n && !B.n) head = ['Noch keine Besucher im Test', ab.on ? (f.status === 'live' ? 'Gezählt wird, sobald der Test veröffentlicht ist und Besucher die Seite erreichen.' : 'Gezählt wird, sobald der Funnel live ist.') : 'Der Test ist pausiert.'];
    var mx = Math.max(A.n ? A.c / A.n : 0, B.n ? B.c / B.n : 0) || 1;
    var col = function(v, X){ var rate = X.n ? X.c / X.n : 0, win = vd.state === 'win' && vd.lead === v;
      return '<div class="abv'+(win ? ' win' : '')+'"><div class="abl">'+(win ? I('check', 12) : '')+v.toUpperCase()+' · '+(v === 'a' ? 'Original' : 'Variante')+'</div><div class="abn">'+abPct(X.c, X.n)+'</div><div class="abs">'+fmtNum(X.c)+' '+gn+' von '+fmtNum(X.n)+' Besuchern</div><div class="abbar"><i style="transform:scaleX('+(rate / mx).toFixed(3)+')"></i></div></div>'; };
    h += '<div class="card ins abc"><div class="ch">'+I('split', 16)+'<h3>A/B-Test: '+esc(p.name)+'</h3><p>Ziel: '+esc((AB_GOALS.filter(function(g){ return g[0] === goal; })[0] || [])[1] || '')+'</p><span style="flex:1"></span><span class="pill '+(ab.on ? 'live' : 'draft')+'">'+(ab.on ? 'Läuft ' + abDays(ab.since) : 'Pausiert')+'</span></div><div class="cb">'
      + (r.missing ? '<div class="callout">'+I('info')+'<div>Für die Auswertung einmal <b>supabase/ab-test.sql</b> in Supabase ausführen.</div></div>' : '')
      + '<p class="abhd"><b>'+esc(head[0])+'.</b> '+esc(head[1])+'</p>'
      + '<div class="abg">'+col('a', A)+col('b', B)+'</div>'
      + '<div class="abq"><span>Aussagekraft</span><span>'+fmtNum(Math.min(A.n, B.n))+' von ca. '+fmtNum(vd.need)+' Besuchern pro Version</span></div><div class="abbar q"><i style="transform:scaleX('+vd.progress.toFixed(3)+')"></i></div>'
      + (isAdmin() ? '<div class="abft"><button class="btn sm" data-a="abOpen" data-id="'+f.id+'" data-i="'+pi+'">'+I('edit', 13)+'Im Editor öffnen</button></div>' : '')
      + '</div></div>';
  });
  return h;
}
function loadInsights(f, src){
  if(!REMOTE || !sb || f.demo) return;
  src = src == null ? (S.asrc || '') : src;
  if(src){ /* gefiltert nach Quelle: eigener Zwischenspeicher je Quelle (supabase/quellen.sql) */
    f._insS = f._insS || {}; var c = f._insS[src];
    if(c && (c.loading || Date.now() - c.at < 60000)) return;
    f._insS[src] = {loading:true, at:Date.now(), data:c && c.data};
    sb.rpc('funnel_insights', {p_funnel:f.id, p_days:90, p_source:src}).then(function(r){
      f._insS[src] = r.error ? {missing:true, at:Date.now()} : {data:r.data || {}, at:Date.now()};
      if(S.view === 'analytics' && S.afid === f.id) render();
    });
    return;
  }
  if(f._ins && (f._ins.loading || Date.now() - f._ins.at < 60000)) return;
  f._ins = {loading:true, at:Date.now()};
  sb.rpc('funnel_insights', {p_funnel:f.id, p_days:90}).then(function(r){
    f._ins = r.error ? {missing:true, at:Date.now()} : {data:r.data || {}, at:Date.now()};
    if(S.view === 'analytics' && S.afid === f.id) render();
  });
}
/* Quellen: gleiche Gruppen wie tt_src_group in supabase/quellen.sql */
var SRC_N = {meta:'Meta-Anzeigen', facebook:'Facebook & Instagram', google:'Google', direkt:'Direkt'};
function srcGroup(s){ s = String(s || '').toLowerCase();
  if(!s || s === 'direkt') return 'direkt';
  if(/^meta/.test(s)) return 'meta';
  if(/(facebook|instagram|^fb$|^ig$)/.test(s)) return 'facebook';
  if(/google/.test(s)) return 'google';
  return s.slice(0, 60); }
function srcName(g){ return SRC_N[g] || g; }
/* Quelle einer Anfrage: ab jetzt im Lead gespeichert (lead.src), bei älteren aus den URL-Parametern */
function leadSrcG(l){ var u = l.utm || {}; return srcGroup(l.src || u.utm_source || (u.fbclid ? 'facebook' : u.gclid ? 'google' : '')); }
/* Gefilterte Auswertung, solange eine Quelle gewählt ist: null = noch nicht geladen */
function insSrc(f){ var c = S.asrc && f._insS && f._insS[S.asrc]; return c ? c : null; }
function insightsOf(f){
  var fs = insSrc(f), base = S.asrc && S.view === 'analytics' ? (fs || {}) : f._ins;
  var st = f.stats || {}, real = base && base.data && (base.data.sessions > 0 || S.asrc) ? base.data : null;
  var vis = f.pages.filter(function(p){ return !p.hidden; }), reach = {}, exits = {};
  if(real){ reach = real.reach || {}; exits = real.exits || {}; }
  else {
    vis.forEach(function(p){ reach[p.id] = (st.pages || {})[p.id] || 0; });
    vis.forEach(function(p, i){ var nx = vis[i + 1]; exits[p.id] = Math.max(0, reach[p.id] - (nx ? reach[nx.id] : (st.completes || 0))); });
  }
  var clicks = real ? (real.clicks || []) : Object.keys(st.clicks || {}).map(function(k){ var ix = k.indexOf('\u0001'); return {page:k.slice(0, ix), meta:k.slice(ix + 1), n:st.clicks[k]}; }).sort(function(a, b){ return b.n - a.n; });
  return {real:!!real, sessions:real ? real.sessions : 0, pages:vis, reach:reach, exits:exits, secs:(real && real.secs) || {}, clicks:clicks, devices:(real && real.devices) || {}, sources:(real && real.sources) || {}, hours:(real && real.hours) || {}, codes:(real && real.codes) || null};
}
function fmtSecs(s){ s = Math.round(+s || 0); return s < 60 ? s + ' s' : Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') + ' min'; }
/* Quellen im Vergleich: Besuche, Starts, Anfragen und Abschlussquote je Quelle (letzte 90 Tage).
   Klick auf eine Zeile filtert die ganze Auswertung auf diese Quelle. */
function srcCompareHtml(f, rows){
  var val = {}, cnt = {}; leadsOf(f.id).forEach(function(l){ var g = leadSrcG(l); cnt[g] = (cnt[g] || 0) + 1; val[g] = (val[g] || 0) + (l.total || 0); });
  var best = 0; rows.forEach(function(x){ if(x.n >= 20) best = Math.max(best, x.l / x.n); });
  return '<div class="card ins"><div class="ch"><h3>Quellen im Vergleich</h3><p>Letzte 90 Tage · Zeile anklicken, um nur diese Quelle auszuwerten</p></div><div class="cb" style="padding:0">'
    + '<table class="t ex srct"><thead><tr><th>Quelle</th><th class="r">Besuche</th><th class="r">Gestartet</th><th class="r">Anfragen</th><th>Abschlussquote</th><th class="r">Ø Wert</th></tr></thead><tbody>'
    + rows.map(function(x){ var q = x.n ? x.l / x.n * 100 : 0, on = x.g === S.asrc, top = best && x.n >= 20 && x.l / x.n === best;
        return '<tr class="pick'+(on ? ' on' : '')+'" data-a="asrc" data-v="'+esc(on ? '' : x.g)+'"><td><span class="nm">'+esc(srcName(x.g))+'</span>'+(top ? ' <span class="tag">Beste Quote</span>' : '')+'</td><td class="r">'+fmtNum(x.n)+'</td><td class="r">'+fmtNum(x.s)+'</td><td class="r">'+fmtNum(x.l)+'</td><td><div class="xq n"><i style="width:'+Math.min(100, Math.round(q * 4))+'%"></i></div><span class="xqv">'+q.toFixed(1).replace('.', ',')+' %</span></td><td class="r">'+(cnt[x.g] ? FP.money(val[x.g] / cnt[x.g]) : '–')+'</td></tr>';
      }).join('')
    + '</tbody></table></div></div>';
}
function insightsHtml(f){
  var ins = insightsOf(f), st = f.stats || {}, views = S.asrc ? ins.sessions : (st.views || 0), h = '';
  if(f._ins && f._ins.missing) h += '<div class="callout" style="margin-bottom:16px">'+I('info')+'<div>Für Klicks, Absprünge pro Besuch, Verweildauer, Geräte und Quellen einmal <b>supabase/tracking.sql</b> in Supabase ausführen. Bis dahin sind die Absprünge aus den Seitenaufrufen geschätzt.</div></div>';
  /* Absprünge pro Seite */
  var maxEx = 0, maxId = null; ins.pages.forEach(function(p){ var e = ins.exits[p.id] || 0; if(e > maxEx){ maxEx = e; maxId = p.id; } });
  h += '<div class="card ins"><div class="ch"><h3>Wo Besucher abspringen</h3><p>'+(ins.real ? 'Gemessen pro Besuch · '+fmtNum(ins.sessions)+' Besuche in 90 Tagen' : 'Geschätzt aus Seitenaufrufen')+'</p></div><div class="cb" style="padding:0">'
    + '<table class="t ex"><thead><tr><th>Seite</th><th class="r">Erreicht</th><th class="r">Abgesprungen</th><th>Absprungquote</th><th class="r">Ø Zeit</th></tr></thead><tbody>'
    + (ins.pages.map(function(p, i){
        var r = ins.reach[p.id] || 0, e = ins.exits[p.id] || 0, q = r ? Math.round(e / r * 100) : 0, sc = ins.secs[p.id];
        return '<tr><td><span class="nm">'+(i + 1)+'. '+esc(p.name)+'</span>'+(p.id === maxId && maxEx ? ' <span class="xtag">Größter Verlust</span>' : '')+'</td><td class="r">'+fmtNum(r)+'</td><td class="r">'+fmtNum(e)+'</td><td><div class="xq"><i style="width:'+q+'%"></i></div><span class="xqv">'+q+' %</span></td><td class="r">'+(sc != null ? fmtSecs(sc) : '–')+'</td></tr>';
      }).join('') || '<tr><td colspan="5" class="sub">Noch keine Daten.</td></tr>')
    + '</tbody></table></div></div>';
  /* Klicks */
  var host = function(u){ try{ return /^https?:/.test(u) ? new URL(u).hostname.replace(/^www\./, '') : u; }catch(e){ return u; } };
  var pname = function(id){ var p = f.pages.filter(function(x){ return x.id === id; })[0]; return p ? p.name : ''; };
  /* Gleiche Links zusammenfassen: im A/B-Test trägt jeder Klick zusätzlich die Version und käme sonst doppelt vor */
  var rows = [], rk = {};
  ins.clicks.forEach(function(c){ var m = {}; try{ m = JSON.parse(c.meta || '{}'); }catch(e){} var r = {l:m.l || host(m.u || '') || 'Link', u:m.u || '', page:pname(c.page), n:c.n}, k = r.l + '\u0001' + r.u + '\u0001' + c.page; if(rk[k]) rk[k].n += r.n; else { rk[k] = r; rows.push(r); } });
  rows.sort(function(a, b){ return b.n - a.n; });
  h += '<div class="card ins"><div class="ch"><h3>Klicks auf Links & Buttons</h3><p>Buttons mit Link, WhatsApp, Text-Links, Social-Icons</p></div><div class="cb" style="padding:0">'
    + (rows.length ? '<table class="t ex"><thead><tr><th>Link</th><th>Ziel</th><th>Seite</th><th class="r">Klicks</th><th class="r">pro Aufruf</th></tr></thead><tbody>' + rows.map(function(c){ return '<tr><td class="nm">'+esc(c.l)+'</td><td class="sub">'+esc(host(c.u))+'</td><td class="sub">'+esc(c.page)+'</td><td class="r">'+fmtNum(c.n)+'</td><td class="r">'+(views ? (c.n / views * 100).toFixed(1).replace('.', ',') + ' %' : '–')+'</td></tr>'; }).join('') + '</tbody></table>'
      : '<p class="sub" style="margin:0;padding:18px">Noch keine Klicks gezählt. Gezählt wird im Live-Funnel'+(REMOTE ? ' (nach supabase/tracking.sql)' : ' und in der Vorschau')+'.</p>')
    + '</div></div>';
  /* Geräte, Quellen, Tageszeit */
  var list = function(obj){ var ks = Object.keys(obj).sort(function(a, b){ return obj[b] - obj[a]; }), tot = ks.reduce(function(a, k){ return a + obj[k]; }, 0); return ks.slice(0, 6).map(function(k){ var pc = tot ? Math.round(obj[k] / tot * 100) : 0; return '<div class="mrow"><span>'+esc(k)+'</span><div class="mbar"><i style="width:'+pc+'%"></i></div><b>'+pc+' %</b></div>'; }).join(''); };
  if(Object.keys(ins.devices).length || Object.keys(ins.sources).length || Object.keys(ins.hours).length){
    var hmax = 0; for(var hh = 0; hh < 24; hh++) hmax = Math.max(hmax, +ins.hours[hh] || 0);
    var hrs = ''; for(var hk = 0; hk < 24; hk++){ var hv = +ins.hours[hk] || 0; hrs += '<i title="'+hk+' Uhr: '+hv+' Aufrufe" style="height:'+(hmax ? Math.max(3, Math.round(hv / hmax * 100)) : 3)+'%"></i>'; }
    h += '<div class="insg"><div class="card"><div class="ch"><h3>Geräte</h3></div><div class="cb">'+(list(ins.devices) || '<p class="sub" style="margin:0">–</p>')+'</div></div>'
      + '<div class="card"><div class="ch"><h3>Quellen</h3><p>utm_source, Anzeige oder Website</p></div><div class="cb">'+(list(ins.sources) || '<p class="sub" style="margin:0">–</p>')+'</div></div>'
      + '<div class="card"><div class="ch"><h3>Tageszeit</h3><p>Aufrufe pro Stunde</p></div><div class="cb"><div class="hrs">'+hrs+'</div><div class="hrl"><span>0</span><span>6</span><span>12</span><span>18</span><span>23 Uhr</span></div></div></div></div>';
  }
  return h;
}

/* ---------- Eigene Besuche: aus der Auswertung nehmen und zurückholen (supabase/eigene-besuche.sql) ---------- */
function ownDemo(f){
  if(f._ownDemo) return f._ownDemo; var out = [], src = ['direkt', 'direkt', 'facebook', 'google', 'meta'], n = f.pages.length;
  for(var i = 0; i < 18; i++) out.push({sid:'d' + i, at:Date.now() - (i * i * .9 + i) * 36e5, secs:(i * 47) % 380 + 4, dev:i % 3 ? 'Handy' : 'Desktop', src:src[i % 5], pages:i * 3 % n + 1, lead:i % 7 === 4, own:i === 3});
  return (f._ownDemo = out);
}
function ownVisitsModal(f){
  var L = {days:7, list:null, err:'', pick:{}, busy:false, changed:false}, root;
  var demo = !REMOTE || !sb || f.demo;
  var load = function(){
    var d = L.days; L.err = '';
    if(demo){ L.list = ownDemo(f).filter(function(v){ return v.at > Date.now() - d * 864e5; }); draw(); return; }
    sb.rpc('funnel_visits', {p_funnel:f.id, p_days:d}).then(function(r){
      if(!document.body.contains(root) || d !== L.days) return;
      if(r.error) L.err = /funnel_visits/.test(r.error.message || '') ? 'Dafür einmal <b>supabase/eigene-besuche.sql</b> in Supabase ausführen.' : 'Besuche konnten nicht geladen werden: ' + esc(r.error.message || ''); else L.list = r.data || [];
      draw();
    });
  };
  var day = function(t){ var k = dayKey(t); return k === dayKey(Date.now()) ? 'Heute' : k === dayKey(Date.now() - 864e5) ? 'Gestern' : new Date(t).toLocaleDateString('de-DE', {weekday:'short', day:'2-digit', month:'2-digit'}); };
  var draw = function(){
    var el = root.querySelector('#owl'); if(!el) return; var top = el.scrollTop;
    if(L.err) el.innerHTML = '<div class="callout">'+I('info')+'<div>'+L.err+'</div></div>';
    else if(!L.list) el.innerHTML = '<p class="hint">Besuche werden geladen …</p>';
    else if(!L.list.length) el.innerHTML = '<p class="hint">Keine Besuche in diesem Zeitraum.</p>';
    else {
      var last = '', h = '';
      L.list.forEach(function(v){
        var k = day(v.at); if(k !== last){ last = k; h += '<div class="owd">'+esc(k)+'</div>'; }
        var info = '<span class="owt">'+new Date(v.at).toLocaleTimeString('de-DE', {hour:'2-digit', minute:'2-digit'})+'</span><span class="owm"><b>'+esc([v.dev, srcName(srcGroup(v.src))].filter(Boolean).join(' · '))+'</b><span>'+v.pages+(v.pages === 1 ? ' Seite' : ' Seiten')+' · '+fmtSecs(v.secs)+'</span></span>'+(v.lead ? '<span class="tag">Anfrage</span>' : '');
        h += v.own ? '<div class="owr off"><i></i>'+info+'<button type="button" class="btn ghost sm" data-ow="'+esc(v.sid)+'">Wieder zählen</button></div>'
          : '<label class="owr"><input type="checkbox" value="'+esc(v.sid)+'"'+(L.pick[v.sid] ? ' checked' : '')+'>'+info+'</label>';
      });
      el.innerHTML = h;
    }
    el.scrollTop = top; foot();
  };
  var foot = function(){
    var n = Object.keys(L.pick).length, b = root.querySelector('[data-owgo]'); b.disabled = !n || L.busy; b.textContent = n ? n + (n === 1 ? ' Besuch' : ' Besuche') + ' ausblenden' : 'Ausblenden';
  };
  var set = function(sids, own){
    if(L.busy || !sids.length) return; L.busy = true; foot();
    (demo ? Promise.resolve({}) : sb.rpc('set_visits_own', {p_funnel:f.id, p_sids:sids, p_own:own})).then(function(r){
      L.busy = false; if(r.error){ toast('Konnte nicht gespeichert werden: ' + (r.error.message || '')); foot(); return; }
      L.list.forEach(function(v){ if(sids.indexOf(v.sid) >= 0) v.own = own; }); L.pick = {}; L.changed = true; draw();
      toast(own ? (sids.length === 1 ? 'Besuch ausgeblendet' : sids.length + ' Besuche ausgeblendet') : 'Besuch zählt wieder', own ? 'Rückgängig' : null, own ? function(){ set(sids, false); if(!document.body.contains(root)) done(); } : null);
    });
  };
  var done = function(){ refreshStats().then(function(){ render(); }, function(){ render(); }); };
  var cur = null; try{ cur = localStorage.getItem('tt-own'); }catch(e){}
  modal({title:'Eigene Besuche', sub:'Nimm Besuche von dir, deinem Team oder dem Kunden aus der Auswertung. Es wird nichts gelöscht.', size:'mid',
    body:'<label class="tgl"><span>Dieses Gerät nicht mitzählen</span><input type="checkbox" id="owdev"'+(cur === '1' ? ' checked' : '')+'><span class="sw"></span></label>'
      + '<div class="share testl owlk"><div class="sqt"><b>'+I('link',13)+'Link für andere Geräte</b><span>Einmal auf dem Gerät öffnen, zum Beispiel beim Kunden. Ab dann zählen dessen Besuche nicht mehr, Anfragen kommen weiter an.</span></div><button type="button" class="btn sm" data-owcopy>'+I('copy',13)+'Kopieren</button></div>'
      + '<div class="owh"><h3>Bisherige Besuche</h3><div class="seg" role="group" aria-label="Zeitraum">'+[[1,'24 Std.'],[7,'7 Tage'],[30,'30 Tage']].map(function(x){ return '<button type="button" data-owd="'+x[0]+'" class="'+(x[0] === L.days ? 'on' : '')+'" aria-pressed="'+(x[0] === L.days)+'">'+x[1]+'</button>'; }).join('')+'</div></div><div class="owl" id="owl"></div>',
    foot:'<button class="btn" data-close>Fertig</button><button class="btn pri" data-owgo disabled>Ausblenden</button>',
    onClose:function(){ if(L.changed) done(); },
    onOpen:function(el){
      root = el; draw(); load();
      el.addEventListener('change', function(e){ var t = e.target;
        if(t.id === 'owdev'){ try{ localStorage.setItem('tt-own', t.checked ? '1' : '0'); }catch(x){} toast(t.checked ? 'Dieses Gerät wird nicht mehr mitgezählt' : 'Dieses Gerät wird wieder mitgezählt'); return; }
        if(t.closest('#owl')){ if(t.checked) L.pick[t.value] = 1; else delete L.pick[t.value]; foot(); } });
      el.addEventListener('click', function(e){
        var d = e.target.closest('[data-owd]'), b = e.target.closest('[data-ow]');
        if(d){ L.days = +d.getAttribute('data-owd'); L.pick = {}; L.list = null; $$('[data-owd]').forEach(function(x){ var on = x === d; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); draw(); load(); }
        else if(b) set([b.getAttribute('data-ow')], false);
        else if(e.target.closest('[data-owgo]')) set(Object.keys(L.pick), true);
        else if(e.target.closest('[data-owcopy]')) copyText(ownUrl(f), 'Link kopiert. Einmal auf dem anderen Gerät öffnen.');
      });
    }});
}

