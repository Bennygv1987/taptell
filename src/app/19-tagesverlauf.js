/* ---------- Tagesverlauf: Besuche eines Tages je Stunde ----------
   Daten aus funnel_day (supabase/tagesverlauf.sql). Ein Besuch zählt zu der Stunde, in der er begonnen hat. */
function dayOk(k){ return /^20\d\d-\d\d-\d\d$/.test(k || '') && k <= dayKey(Date.now()); }
function dayCur(){ return dayOk(S.aday) ? S.aday : dayKey(Date.now()); }
function dayDemo(f, k){
  var seed = 11; (f.id + k).split('').forEach(function(ch){ seed = (seed * 31 + ch.charCodeAt(0)) >>> 0; });
  var rnd = function(){ seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  var W = [0,0,0,0,0,0,.2,.5,.9,1.1,1.2,1.4,1.8,1.5,1.2,1.3,1.6,2,2.4,3,3.2,2.6,1.4,.5], d = {}, last = k === dayKey(Date.now()) ? new Date().getHours() : 23;
  for(var h = 0; h <= last; h++){ var v = Math.round(W[h] * (.5 + rnd())); if(!v) continue; var s = Math.round(v * (.3 + rnd() * .3)), m = Math.round(v * .7); d[h] = {v:v, s:s, l:s && rnd() > .72 ? 1 : 0, src:{meta:m}}; if(v - m) d[h].src.direkt = v - m; }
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
  if(c.err) return '<p class="sub">Die Zahlen konnten nicht geladen werden. <button class="btn sm" data-a="dayGo" data-v="'+k+'">Erneut versuchen</button></p>';
  if(!d) return '<div class="dayc load"></div>';
  var t = daySum(d), today = k === dayKey(Date.now()), now = new Date().getHours(), mx = 1, h, sel = S.ahour != null && d[S.ahour] ? S.ahour : null;
  for(h = 0; h < 24; h++) mx = Math.max(mx, d[h] ? +d[h].v : 0);
  var x = sel == null ? t : d[sel], src = Object.keys(x.src || {}).sort(function(a, b){ return x.src[b] - x.src[a]; }).map(function(g){ return esc(srcName(g))+' '+fmtNum(x.src[g]); }).join(', ');
  var out = '<p class="dayt"><b>'+(sel == null ? (today ? 'Bis jetzt' : 'Ganzer Tag') : sel+' bis '+(sel + 1)+' Uhr')+'</b> '+(x.v ? dayN(x.v, 'Besuch', 'Besuche')+', '+fmtNum(x.s)+' gestartet, '+(fb ? dayN(x.l, 'Feedback', 'Feedbacks') : dayN(x.l, 'Anfrage', 'Anfragen'))+(src ? '<em>'+src+'</em>' : '') : 'Keine Besuche')+'</p><div class="dayc">';
  for(h = 0; h < 24; h++){
    var y = d[h], v = y ? +y.v : 0, l = y ? +y.l : 0, txt = h+' bis '+(h + 1)+' Uhr: '+dayN(v, 'Besuch', 'Besuche')+(l ? ', '+(fb ? dayN(l, 'Feedback', 'Feedbacks') : dayN(l, 'Anfrage', 'Anfragen')) : '');
    out += '<button class="dayh'+(sel === h ? ' on' : '')+(today && h > now ? ' fut' : '')+'" data-a="dayH" data-v="'+h+'"'+(v ? '' : ' disabled')+' aria-pressed="'+(sel === h)+'" aria-label="'+txt+'" title="'+txt+'"><span class="dayv">'+(v || '')+'</span><span class="dayb" style="--h:'+(v / mx).toFixed(3)+'">'+(l ? '<i style="height:'+(Math.min(1, l / v) * 100).toFixed(1)+'%"></i>' : '')+'</span><span class="dayx'+(h % 3 ? ' odd' : '')+'">'+h+'</span></button>';
  }
  return out + '</div>';
}
function dayHtml(f){
  var k = dayCur(), today = dayKey(Date.now());
  return '<div class="card daycard"><div class="ch"><h3>Tagesverlauf</h3><p>Besuche je Stunde</p><span class="sp"></span><div class="legend"><span><i class="lv"></i>Besuche</span><span><i class="ll"></i>'+(isFbF(f) ? 'Feedbacks' : 'Anfragen')+'</span></div><div class="dayn noprint"><button class="ibtn" data-a="dayStep" data-v="-1" aria-label="Tag zurück" title="Tag zurück">'+I('left', 15)+'</button><input class="inp" type="date" id="aday" aria-label="Tag" max="'+today+'" value="'+k+'"><button class="ibtn" data-a="dayStep" data-v="1" aria-label="Tag vor" title="Tag vor"'+(k >= today ? ' disabled' : '')+'>'+I('right', 15)+'</button><button class="btn sm" data-a="dayGo" data-v="'+today+'"'+(k === today ? ' disabled' : '')+'>Heute</button></div></div><div class="cb" id="dayres" aria-live="polite">'+dayResult(f)+'</div></div>';
}
/* Tag wechseln: nur diese Karte neu zeichnen, das Datumsfeld behält beim Tippen den Fokus */
function daySet(k, keepInput){
  var f = getF(S.afid), today = dayKey(Date.now()); if(!f || !dayOk(k)) return;
  S.aday = k === today ? null : k; S.ahour = null;
  var i = document.getElementById('aday'), n = $$('.dayn [data-v="1"]')[0], t = $$('.dayn [data-a="dayGo"]')[0];
  if(i && !keepInput) i.value = k; if(n) n.disabled = k >= today; if(t) t.disabled = k === today;
  var c = f._day && f._day[k + '|' + (S.asrc || '')]; if(c && c.err) delete f._day[k + '|' + (S.asrc || '')];
  dayPaint(f);
}
