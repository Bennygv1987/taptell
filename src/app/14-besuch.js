/* ---------- Besuch hinter einem Kontakt: Gerät, ungefährer Ort, Zeit pro Seite ---------- */
var UA_DEMO = ['Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Version/18.1 Mobile/15E148 Safari/604.1', 'Mozilla/5.0 (Linux; Android 15; SM-S921B) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Mobile/22B83 Instagram 360.0', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36'];
var GEO_DEMO = [['Nürnberg', 'Bayern'], ['München', 'Bayern'], ['Leipzig', 'Sachsen'], ['Köln', 'Nordrhein-Westfalen']];
function visitDemo(f, n){ var t = {}, sum = 0; f.pages.slice(0, -1).forEach(function(p, i){ t[p.id] = 4 + (n * 7 + i * 11) % 38; sum += t[p.id]; }); var g = GEO_DEMO[n % 4]; return {userAgent:UA_DEMO[n % 4], geo:{city:g[0], region:g[1], country:'DE'}, times:t, durationSec:sum}; }
function leadDev(l){ var u = FP.uaInfo(l.userAgent); return u ? [u.dev === 'Desktop' || u.os === 'iPhone' || u.os === 'iPad' ? '' : u.dev, u.os, u.br].filter(Boolean).join(' · ') || u.dev : ''; }
function landName(c){ if(!c) return ''; try{ return new Intl.DisplayNames(['de'], {type:'region'}).of(c) || c; }catch(e){ return c; } }
function leadPlace(l){ var g = l.geo || {}, r = g.region && g.region !== g.city ? g.region : ''; return [g.city, r, g.country && g.country !== 'DE' || !(g.city || r) ? landName(g.country) : ''].filter(Boolean).join(', '); }
/* Zeiten in der Reihenfolge, in der die Seiten im Funnel stehen; inzwischen gelöschte Seiten am Ende */
function leadTimes(l, f){
  var t = l.times || {}, out = [], known = {};
  ((f && f.pages) || []).forEach(function(p){ known[p.id] = 1; if(+t[p.id] > 0) out.push({n:p.name, s:+t[p.id]}); });
  var rest = 0; Object.keys(t).forEach(function(k){ if(!known[k]) rest += +t[k] || 0; }); if(rest) out.push({n:'Gelöschte Seiten', s:rest});
  return out;
}
function leadTimesHtml(l, f){
  var ts = leadTimes(l, f), mx = 0; ts.forEach(function(x){ mx = Math.max(mx, x.s); }); if(!ts.length) return '';
  return ts.map(function(x){ return '<div class="mrow"><span title="'+esc(x.n)+'">'+esc(x.n)+'</span><div class="mbar"><i style="width:'+Math.max(3, Math.round(x.s / mx * 100))+'%"></i></div><b>'+fmtSecs(x.s)+'</b></div>'; }).join('');
}
/* Analytics: womit und von wo die Kontakte kommen */
function leadVisitHtml(f, ls){
  var dv = {}, br = {}, pl = {}, nd = 0, np = 0;
  ls.forEach(function(l){ var u = FP.uaInfo(l.userAgent), g = l.geo || {}, p = g.city || g.region || landName(g.country);
    if(u){ nd++; var o = u.os || u.dev; dv[o] = (dv[o] || 0) + 1; if(u.br) br[u.br] = (br[u.br] || 0) + 1; }
    if(p){ np++; pl[p] = (pl[p] || 0) + 1; } });
  if(!nd && !(np && estOk())) return '';
  var list = function(o, tot){ return Object.keys(o).sort(function(a, b){ return o[b] - o[a]; }).slice(0, 6).map(function(k){ var pc = Math.round(o[k] / tot * 100); return '<div class="mrow" title="'+fmtNum(o[k])+' von '+fmtNum(tot)+'"><span>'+esc(k)+'</span><div class="mbar"><i style="width:'+pc+'%"></i></div><b>'+pc+' %</b></div>'; }).join(''); };
  var none = '<p class="sub" style="margin:0">Noch keine Daten.</p>', geo = (f.settings || {}).geo;
  var card = function(t, s, b){ return '<div class="card"><div class="ch"><h3>'+t+'</h3><p>'+s+'</p></div><div class="cb">'+b+'</div></div>'; };
  return '<div class="insg">' + card('Geräte der Kontakte', fmtNum(nd)+' Kontakte', list(dv, nd) || none) + card('Browser & Apps', 'Darin wurde ausgefüllt', list(br, nd) || none)
    + (!estOk() ? '' : card('Orte der Kontakte', np ? 'Ungefähr · '+fmtNum(np)+' Kontakte' : 'Ungefährer Standort', list(pl, np) || '<p class="sub" style="margin:0">'+(geo ? 'Noch keine Daten. Gilt für neue Anfragen nach dem Veröffentlichen.' : 'Ausgeschaltet. Du findest den Schalter im Editor unter „Funnel“ → „Besucherdaten“.')+'</p>')) + '</div>';
}
function leadsCsv(){
  var ls = S.view === 'feedback' ? filteredFb() : filteredLeads(), keys = [];
  ls.forEach(function(l){ (l.fields||[]).forEach(function(f){ if(f.type !== 'signature' && keys.indexOf(f.label) < 0) keys.push(f.label); }); });
  var q = function(v){ v = String(v == null ? '' : v); return /[;"\n]/.test(v) ? '"'+v.replace(/"/g,'""')+'"' : v; };
  var head = ['Nummer','Eingang','Funnel','Herkunft','Status','Grund','Zuständig','Name','E-Mail','Telefon','Wert'].concat(keys, ['Gerät'].concat(estOk() ? ['Ort (ungefähr)'] : [], ['Dauer (Sek.)']));
  var rows = ls.map(function(l){ var m = {}; (l.fields||[]).forEach(function(f){ m[f.label] = f.value; }); return [leadNo(l), fmtDT(l.createdAt), l.funnelName, leadOrigin(l), stName(l), l.lostReason || '', (whoOf(l) || {}).n || '', l.name, l.email, l.phone, l.total||''].concat(keys.map(function(k){ return m[k]; }), [leadDev(l)].concat(estOk() ? [leadPlace(l)] : [], [l.durationSec||''])).map(q).join(';'); });
  return [head.map(q).join(';')].concat(rows).join('\n');
}

