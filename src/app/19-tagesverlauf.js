/* ---------- Tagesverlauf: Besuche eines Tages je Stunde ----------
   Daten aus funnel_day (supabase/tagesverlauf.sql). Ein Besuch zählt zu der Stunde, in der er begonnen hat. */
function dayCur(){ return rgOf().a; }
function dayDemo(f, k){
  var x = insDemo(f, S.asrc || ''), last = k === dayKey(Date.now()) ? new Date().getHours() : 23, w = RG_HW.map(function(v, h){ return h > last ? 0 : v || .01; }), V = rgSpread(x.sessions, w), T = rgSpread(x.starts, w), L = rgSpread(x.leads, w), d = {};
  V.forEach(function(v, h){ if(!v) return; var m = S.asrc ? v : Math.round(v * .7); d[h] = {v:v, s:Math.min(v, T[h]), l:Math.min(v, L[h]), src:{}}; d[h].src[S.asrc || 'meta'] = m; if(v - m) d[h].src.direkt = v - m; });
  return d;
}
function dayData(f, k){
  if(f.demo || !REMOTE || !sb) return {data:dayDemo(f, k)};
  var key = k + '|' + (S.asrc || ''), c; f._day = f._day || {}; c = f._day[key];
  if(c && (c.loading || k !== dayKey(Date.now()) || Date.now() - c.at < 60000)) return c;
  c = f._day[key] = {loading:true, data:c && c.data, at:Date.now()};
  var q = {p_funnel:f.id, p_day:k}; if(S.asrc) q.p_source = S.asrc;
  sb.rpc('funnel_day', q).then(function(r){ f._day[key] = r.error ? {err:r.error.code === 'PGRST202' || r.error.code === '42883' ? 'missing' : 'load', at:Date.now()} : {data:r.data || {}, at:Date.now()}; }, function(){ f._day[key] = {err:'load', at:Date.now()}; })
    .then(function(){ dayPaint(f); });
  return c;
}
function dayPaint(f){ var el = document.getElementById('dayres'); if(el && S.view === 'analytics' && S.afid === f.id) el.innerHTML = dayResult(f); }
function dayN(n, one, many){ return fmtNum(n) + ' ' + (n === 1 ? one : many); }
function daySum(d){ var t = {v:0, s:0, l:0, top:null, src:{}}; for(var h = 0; h < 24; h++){ var x = d[h]; if(!x) continue; t.v += +x.v || 0; t.s += +x.s || 0; t.l += +x.l || 0; if(t.top == null || +x.v > +d[t.top].v) t.top = h; Object.keys(x.src || {}).forEach(function(g){ t.src[g] = (t.src[g] || 0) + (+x.src[g] || 0); }); } return t; }
function dayResult(f){
  var k = dayCur(), c = dayData(f, k), d = c.data, fb = isFbF(f);
  if(c.err === 'missing') return '<p class="sub">'+(isAdmin() ? 'Für den Tagesverlauf einmal <b>supabase/tagesverlauf.sql</b> in Supabase ausführen.' : 'Der Tagesverlauf wird bald freigeschaltet.')+'</p>';
  if(c.err) return '<p class="sub">Die Zahlen konnten nicht geladen werden. <button class="btn sm" data-a="rgRetry">Erneut versuchen</button></p>';
  if(!d) return '<div class="dayc load"></div>';
  var t = daySum(d), today = k === dayKey(Date.now()), now = new Date().getHours(), mx = 1, h, sel = S.ahour != null && d[S.ahour] ? S.ahour : null;
  for(h = 0; h < 24; h++) mx = Math.max(mx, d[h] ? +d[h].v : 0);
  var x = sel == null ? t : d[sel], src = Object.keys(x.src || {}).sort(function(a, b){ return x.src[b] - x.src[a]; }).map(function(g){ return esc(srcName(g))+' '+fmtNum(x.src[g]); }).join(', ');
  var out = '<p class="dayt"><b>'+(sel == null ? (today ? 'Bis jetzt' : 'Ganzer Tag') : sel+' bis '+(sel + 1)+' Uhr')+'</b> '+(x.v ? dayN(x.v, 'Besuch', 'Besuche')+', '+fmtNum(x.s)+' gestartet, '+(fb ? dayN(x.l, 'Feedback', 'Feedbacks') : isBwF(f) ? dayN(x.l, 'Bewerbung', 'Bewerbungen') : dayN(x.l, 'Anfrage', 'Anfragen'))+(src ? '<em>'+src+'</em>' : '') : 'Keine Besuche')+'</p><div class="dayc">';
  for(h = 0; h < 24; h++){
    var y = d[h], v = y ? +y.v : 0, l = y ? +y.l : 0, txt = h+' bis '+(h + 1)+' Uhr: '+dayN(v, 'Besuch', 'Besuche')+(l ? ', '+(fb ? dayN(l, 'Feedback', 'Feedbacks') : isBwF(f) ? dayN(l, 'Bewerbung', 'Bewerbungen') : dayN(l, 'Anfrage', 'Anfragen')) : '');
    out += '<button class="dayh'+(sel === h ? ' on' : '')+(today && h > now ? ' fut' : '')+'" data-a="dayH" data-v="'+h+'"'+(v ? '' : ' disabled')+' aria-pressed="'+(sel === h)+'" aria-label="'+txt+'" title="'+txt+'"><span class="dayv">'+(v || '')+'</span><span class="dayb" style="--h:'+(v / mx).toFixed(3)+'">'+(l ? '<i style="height:'+(Math.min(1, l / v) * 100).toFixed(1)+'%"></i>' : '')+'</span><span class="dayx'+(h % 3 ? ' odd' : '')+'">'+h+'</span></button>';
  }
  return out + '</div>';
}
function dayHtml(f){
  return '<div class="card daycard"><div class="ch"><h3>Tagesverlauf</h3><p>Besuche je Stunde</p><span class="sp"></span><div class="legend"><span><i class="lv"></i>Besuche</span><span><i class="ll"></i>'+inName(f)+'</span></div></div><div class="cb" id="dayres" aria-live="polite">'+dayResult(f)+'</div></div>';
}
