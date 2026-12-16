/* ---------- Zeitraum für die ganze Auswertung: ein Tag, die letzten Tage oder frei gewählt ----------
   Gilt für Übersicht, Smart Analytics und „Alle Funnels“. Daten aus supabase/zeitraum.sql:
   Ein Besuch zählt zu dem Tag, an dem er begonnen hat. S.rg = {k:'day'|'7'|'30'|'90'|'free', a, b} (Tage als JJJJ-MM-TT). */
var RG_K = [['day', 'Tag'], ['7', '7 Tage'], ['30', '30 Tage'], ['90', '90 Tage'], ['free', 'Zeitraum']], RG_ALL = {}, RG_T = null;
function rgOk(k){ return /^20\d\d-\d\d-\d\d$/.test(k || '') && k <= dayKey(Date.now()); }
function rgTs(k, end){ var p = k.split('-'); return new Date(+p[0], p[1] - 1, +p[2] + (end ? 1 : 0)).getTime(); }
function rgCount(a, b){ return Math.round((rgTs(b) - rgTs(a)) / 864e5) + 1; }
function rgOf(){
  var g = S.rg || {k:'30'}, t = dayKey(Date.now()), a, b;
  if(g.k === 'day') a = b = rgOk(g.a) ? g.a : t;
  else if(g.k === 'free'){ a = rgOk(g.a) ? g.a : chDay(t, -6); b = rgOk(g.b) ? g.b : t; if(a > b){ var x = a; a = b; b = x; } if(rgCount(a, b) > 366) a = chDay(b, -365); }
  else { b = t; a = chDay(t, -((+g.k || 30) - 1)); }
  return {k:g.k, a:a, b:b, n:rgCount(a, b), key:a + '_' + b, today:b === t};
}
function rgLabel(r){
  r = r || rgOf(); var t = dayKey(Date.now());
  if(r.n > 1) return (r.a.slice(0, 4) === r.b.slice(0, 4) ? chDate(r.a).slice(0, 6) : chDate(r.a))+' bis '+chDate(r.b);
  return (r.a === t ? 'Heute, ' : r.a === chDay(t, -1) ? 'Gestern, ' : new Date(rgTs(r.a) + 432e5).toLocaleDateString('de-DE', {weekday:'long'})+', ')+chDate(r.a);
}
function rgLeads(ls){ var r = rgOf(), a = rgTs(r.a), b = rgTs(r.b, true); return ls.filter(function(l){ return l.createdAt >= a && l.createdAt < b; }); }
function rgShift(dir){ var r = rgOf(), t = dayKey(Date.now()), b = chDay(r.b, dir * r.n); if(b > t) b = t; S.ahour = null; S.rg = {k:r.k === 'day' ? 'day' : 'free', a:chDay(b, -(r.n - 1)), b:b}; }
function rgBar(){
  var r = rgOf(), t = dayKey(Date.now());
  var inp = function(id, v, l){ return '<input class="inp" type="date" id="'+id+'" aria-label="'+l+'" max="'+t+'" value="'+v+'">'; };
  return '<div class="rgb"><div class="seg noprint" role="group" aria-label="Zeitraum">'+RG_K.map(function(x){ return '<button class="'+(r.k === x[0] ? 'on' : '')+'" data-a="rgK" data-v="'+x[0]+'" aria-pressed="'+(r.k === x[0])+'">'+x[1]+'</button>'; }).join('')+'</div>'
    + '<div class="rgn noprint"><button class="ibtn" data-a="rgStep" data-v="-1" aria-label="Zurück" title="Zurück">'+I('left', 15)+'</button>'+(r.k === 'day' ? inp('rga', r.a, 'Tag') : r.k === 'free' ? inp('rga', r.a, 'Von')+'<span>bis</span>'+inp('rgb', r.b, 'Bis') : '')+'<button class="ibtn" data-a="rgStep" data-v="1" aria-label="Vor" title="Vor"'+(r.today ? ' disabled' : '')+'>'+I('right', 15)+'</button></div>'
    + '<b class="rgl">'+rgLabel(r)+'</b></div>';
}
/* Datumsfelder: beim Tippen kurz warten, damit das Feld nicht unter den Fingern neu gezeichnet wird */
function rgInput(el){
  if(!rgOk(el.value)) return;
  var r = rgOf(), id = el.id; S.ahour = null;
  S.rg = r.k === 'day' ? {k:'day', a:el.value} : id === 'rga' ? {k:'free', a:el.value, b:el.value > r.b ? el.value : r.b} : {k:'free', a:el.value < r.a ? el.value : r.a, b:el.value};
  clearTimeout(RG_T); RG_T = setTimeout(function(){ if(S.view !== 'analytics') return; var foc = document.activeElement && document.activeElement.id === id; render(); if(foc){ var n = document.getElementById(id); if(n) n.focus({preventScroll:true}); } }, 500);
}
/* total gleichmäßig nach Gewichten verteilen, Summe bleibt erhalten (nur Beispielzahlen) */
function rgSpread(total, w){ var s = w.reduce(function(a, x){ return a + x; }, 0) || 1, c = 0, d = 0; return w.map(function(x){ c += x; var v = Math.round(total * c / s) - d; d += v; return v; }); }
var RG_SRC = [['meta', .62], ['direkt', .24], ['facebook', .14]], RG_HW = [0,0,0,0,0,0,.2,.5,.9,1.1,1.2,1.4,1.8,1.5,1.2,1.3,1.6,2,2.4,3,3.2,2.6,1.4,.5];
function insDemo(f, src){
  var r = rgOf(), sh = src ? (RG_SRC.filter(function(x){ return x[0] === src; })[0] || [0, 0])[1] : 1, d = flowDemo(f, '', sh), i, w = [], st = f.stats || {};
  for(i = 0; i < r.n; i++) w.push(.6 + ((i * 7 + r.a.charCodeAt(9)) % 9) / 10);
  var V = rgSpread(d.sessions, w), L = rgSpread(d.leads, w), H = rgSpread(d.sessions, RG_HW); d.daily = {}; d.hours = {}; d.sources = {}; d.codes = {};
  V.forEach(function(v, j){ d.daily[chDay(r.a, j)] = {v:v, l:L[j]}; }); H.forEach(function(v, h){ if(v) d.hours[h] = v; });
  var dv = rgSpread(d.sessions, [72, 24, 4]); d.devices = {Handy:dv[0], Desktop:dv[1], Tablet:dv[2]};
  var W = RG_SRC.map(function(x){ return x[1]; }), n = rgSpread(d.sessions, W), s = rgSpread(d.starts, W), l = rgSpread(d.leads, W);
  d.bySource = src ? [{g:src, n:d.sessions, s:d.starts, l:d.leads}] : RG_SRC.map(function(x, j){ return {g:x[0], n:n[j], s:s[j], l:l[j]}; }); d.bySource.forEach(function(x){ d.sources[x.g] = x.n; });
  var q = st.views ? d.sessions / st.views : 0; d.clicks = Object.keys(st.clicks || {}).map(function(k){ var ix = k.indexOf('\u0001'); return {page:k.slice(0, ix), meta:k.slice(ix + 1), n:Math.round(st.clicks[k] * q)}; }).filter(function(x){ return x.n; }).sort(function(a, b){ return b.n - a.n; });
  return d;
}
/* Auswertung des gewählten Zeitraums: {data} | {loading, data:letzter Stand} | {err:'missing'|'load'} | {local:true} (nur im Browser, ohne Server) */
function insGet(f, src){
  src = src == null ? (S.asrc || '') : src;
  if(f.demo) return {data:insDemo(f, src)};
  if(!REMOTE || !sb) return {local:true};
  loadInsights(f, src);
  var c = f._insR[rgOf().key + '|' + src]; if(c.data || c.err) return c;
  var old = f._insL && f._insL[src]; return {loading:true, data:old || null, stale:!!old};
}
function loadInsights(f, src){
  var r = rgOf(), k = r.key + '|' + src; f._insR = f._insR || {}; var c = f._insR[k];
  if(c && (c.loading || Date.now() - c.at < 60000)) return;
  f._insR[k] = {loading:true, at:Date.now(), data:c && c.data};
  var q = {p_funnel:f.id, p_from:r.a, p_to:r.b}; if(src) q.p_source = src;
  var end = function(x){ f._insR[k] = x; x.at = Date.now(); if(x.data){ f._insL = f._insL || {}; f._insL[src] = x.data; } if(S.view === 'analytics' && S.afid === f.id && rgOf().key === r.key && !(document.activeElement && document.activeElement.closest && document.activeElement.closest('.cmp-set'))) render(); };
  sb.rpc('funnel_insights', q).then(function(x){ end(x.error ? {err:x.error.code === 'PGRST202' ? 'missing' : 'load'} : {data:x.data || {}}); }, function(){ end({err:'load'}); });
}
/* Alle Funnels zusammen: {Funnel-ID: {v, s, l, daily}} */
function rgAll(VF){
  var r = rgOf(), out = {};
  if(!REMOTE || !sb){ VF.forEach(function(f){ if(f.demo){ var d = insDemo(f, ''); out[f.id] = {v:d.sessions, s:d.starts, l:d.leads, daily:d.daily}; } }); return {data:out}; }
  var c = RG_ALL[r.key]; if(c && (c.loading || Date.now() - c.at < 60000)) return c.data || c.err ? c : {loading:true, data:RG_ALL.last || null};
  RG_ALL[r.key] = {loading:true, at:Date.now(), data:c && c.data};
  var end = function(x){ x.at = Date.now(); RG_ALL[r.key] = x; if(x.data) RG_ALL.last = x.data; if(S.view === 'analytics' && S.afid === 'all' && rgOf().key === r.key) render(); };
  sb.rpc('funnels_range', {p_from:r.a, p_to:r.b}).then(function(x){ end(x.error ? {err:x.error.code === 'PGRST202' ? 'missing' : 'load'} : {data:x.data || {}}); }, function(){ end({err:'load'}); });
  return {loading:true, data:(c && c.data) || RG_ALL.last || null};
}
/* Zwischenspeicher leeren; der letzte Stand bleibt blass stehen, bis die neuen Zahlen da sind */
function rgClear(f){ ['_insR', '_day', '_cmp', '_flow', '_ab'].forEach(function(k){ delete f[k]; }); }
function rgErr(e){ return '<div class="callout">'+I('info')+'<div>'+(e === 'missing' ? (isAdmin() ? 'Für die Auswertung nach Zeitraum einmal <b>supabase/zeitraum.sql</b> in Supabase ausführen.' : 'Die Auswertung nach Zeitraum wird bald freigeschaltet.') : 'Die Zahlen konnten nicht geladen werden. <button class="btn sm" data-a="rgRetry">Erneut versuchen</button>')+'</div></div>'; }
/* Tage für das Diagramm; ab etwa drei Monaten wochenweise, sonst werden die Balken zu schmal */
function rgDays(daily){
  var r = rgOf(), out = [], i, k, x, wk = r.n > 92;
  for(i = 0; i < r.n; i++){ k = chDay(r.a, i); x = (daily || {})[k] || {}; if(!wk || i % 7 === 0) out.push({k:k, v:0, l:0}); out[out.length - 1].v += +x.v || 0; out[out.length - 1].l += +x.l || 0; }
  out.wk = wk; return out;
}
