/* ---------- Vergleich: zwei Zeiträume desselben Funnels, z. B. vor und nach einer Änderung ----------
   Daten aus funnel_period (supabase/vergleich.sql). Ein Besuch zählt zu dem Zeitraum, in dem er begonnen hat.
   Die Auswahl bleibt je Funnel im Browser gespeichert, damit man sie in ein paar Tagen nicht neu einstellen muss. */
var CMP_SPAN = [[0, 'Seit der Änderung'], [3, '3 Tage'], [7, '7 Tage'], [14, '14 Tage']], CMP_DAY = 864e5;
function cmpP2(n){ return (n < 10 ? '0' : '') + n; }
function cmpInp(t){ var d = new Date(t); return d.getFullYear()+'-'+cmpP2(d.getMonth() + 1)+'-'+cmpP2(d.getDate())+'T'+cmpP2(d.getHours())+':'+cmpP2(d.getMinutes()); }
function cmpMs(v){ return /^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(v || '') ? new Date(v).getTime() : NaN; }
function cmpNice(t){ var d = new Date(t); return cmpP2(d.getDate())+'.'+cmpP2(d.getMonth() + 1)+'., '+cmpP2(d.getHours())+':'+cmpP2(d.getMinutes()); }
function cmpLen(ms){ var h = Math.round(ms / 36e5), d = Math.floor(h / 24), r = h % 24; if(h < 1) return 'unter 1 Stunde'; return (d ? d+(d === 1 ? ' Tag' : ' Tage') : '')+(d && r ? ' ' : '')+(r ? r+' Std.' : ''); }
/* Bekannte Änderungen: Notizen und Veröffentlichungen. Kurz hintereinander Veröffentlichtes zählt als eine Änderung, die letzte gilt. */
function cmpMarks(f){
  var L = [];
  if(!isAdmin()) return L;
  var pubs = (f._pubs || []).slice(); if(f.published && f.published.at) pubs.push(+f.published.at);
  pubs.sort(function(a, b){ return b - a; }).forEach(function(t){ if(!L.length || L[L.length - 1].t - t > 2 * 36e5) L.push({t:t, n:'Veröffentlicht'}); });
  chLog(f).slice(0, 4).forEach(function(c){ L.push({t:cmpMs(c.d+'T'+(c.h || '00:00')), n:c.t}); });
  return L.filter(function(x){ return x.t > 0 && x.t < Date.now(); }).sort(function(a, b){ return b.t - a.t; }).slice(0, 5);
}
function cmpPubs(f){
  if(!REMOTE || !sb || f.demo || !isAdmin() || f._pubs) return;
  f._pubs = [];
  sb.from('funnel_versions').select('at').eq('funnel_id', f.id).eq('kind', 'publish').order('at', {ascending:false}).limit(8).then(function(r){
    f._pubs = (r.data || []).map(function(x){ return Date.parse(x.at); });
    if(f._pubs.length && S.view === 'analytics' && S.amode === 'cmp' && S.afid === f.id && !(document.activeElement && document.activeElement.closest && document.activeElement.closest('.cmp-set'))) render();
  });
}
function cmpState(f){
  S.cmp = S.cmp || {}; if(S.cmp[f.id]) return S.cmp[f.id];
  var c = null; try{ c = JSON.parse(localStorage.getItem('tt.cmp.' + f.id) || 'null'); }catch(e){}
  if(!c || !c.at){ var m = cmpMarks(f)[0], at = m ? m.t : Date.now() - 7 * CMP_DAY; c = {m:'chg', at:cmpInp(at), span:0}; }
  return (S.cmp[f.id] = c);
}
function cmpKeep(f){ try{ localStorage.setItem('tt.cmp.' + f.id, JSON.stringify(cmpState(f))); }catch(e){} }
/* Aus der Auswahl die beiden Zeiträume bilden. Davor ist immer genauso lang wie danach. */
function cmpRange(c, now){
  var a, b, at;
  if(c.m === 'free'){
    a = [cmpMs(c.a1), cmpMs(c.a2)]; b = [cmpMs(c.b1), Math.min(cmpMs(c.b2), now)];
    if([a[0], a[1], b[0], b[1]].some(isNaN)) return {err:'Wähle Anfang und Ende für beide Zeiträume.'};
    if(a[0] >= a[1] || b[0] >= b[1]) return {err:'Das Ende muss nach dem Anfang liegen, der Anfang in der Vergangenheit.'};
    if(a[1] - a[0] > 366 * CMP_DAY || b[1] - b[0] > 366 * CMP_DAY) return {err:'Ein Zeitraum kann höchstens ein Jahr lang sein.'};
    return {a:a, b:b, over:a[0] < b[1] && b[0] < a[1]};
  }
  at = cmpMs(c.at);
  if(isNaN(at)) return {err:'Wähle, wann du den Funnel geändert hast.'};
  if(at >= now) return {err:'Der Zeitpunkt liegt in der Zukunft.'};
  var end = c.span ? Math.min(now, at + c.span * CMP_DAY) : now, len = end - at;
  if(len > 366 * CMP_DAY) return {err:'Die Änderung liegt über ein Jahr zurück. Wähle einen festen Zeitraum.'};
  return {a:[at - len, at], b:[at, end], open:!!c.span && end - at < c.span * CMP_DAY};
}
function cmpDemo(f, r, after){
  var seed = 7; (f.id + (after ? 'b' : 'a')).split('').forEach(function(ch){ seed = (seed * 31 + ch.charCodeAt(0)) >>> 0; });
  var rnd = function(){ seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  var dv = S.adev === 'Handy' ? .72 : S.adev === 'Desktop' ? .28 : 1, n = Math.round((r[1] - r[0]) / CMP_DAY * (36 + rnd() * 6) * dv), d = {sessions:n, starts:Math.round(n * (after ? .48 : .36)), reach:{}, demo:true};
  var vis = f.pages.filter(function(p){ return !p.hidden; }), cur = n;
  vis.forEach(function(p, i){ if(i === 1) cur = d.starts; else if(i) cur = Math.round(cur * (after ? .87 : .84)); d.reach[p.id] = cur; });
  d.leads = Math.min(cur, Math.round(d.starts * (after ? .2 : .15)));
  return d;
}
/* Laufende Zeiträume enden „jetzt“: auf volle 5 Minuten gerundet, sonst würde jedes Zeichnen neu laden. */
function cmpNow(){ return Math.ceil(Date.now() / 3e5) * 3e5; }
function cmpData(f, r){
  if(f.demo || !REMOTE || !sb) return {a:cmpDemo(f, r.a, false), b:cmpDemo(f, r.b, true)};
  var k = [r.a, r.b, S.asrc || '', S.adev || ''].join('|'); f._cmp = f._cmp || {};
  var c = f._cmp[k]; if(c) return c;
  c = f._cmp[k] = {loading:true};
  var get = function(x){ var q = {p_funnel:f.id, p_from:new Date(x[0]).toISOString(), p_to:new Date(x[1]).toISOString()}; if(S.asrc) q.p_source = S.asrc; if(S.adev) q.p_device = S.adev; return sb.rpc('funnel_period', q); };
  Promise.all([get(r.a), get(r.b)]).then(function(x){
    var e = x[0].error || x[1].error;
    f._cmp[k] = e ? {err:e.code === 'PGRST202' || e.code === '42883' ? 'missing' : 'load'} : {a:x[0].data || {}, b:x[1].data || {}};
  }, function(){ f._cmp[k] = {err:'load'}; }).then(function(){ cmpPaint(f); });
  return c;
}
function cmpPaint(f){ var el = document.getElementById('cmpres'); if(el && S.view === 'analytics' && S.amode === 'cmp' && S.afid === f.id) el.innerHTML = cmpResult(f); }
function cmpPct(c, n){ return n ? (c / n * 100).toFixed(1).replace('.', ',') + ' %' : '–'; }
/* Unterschied in Prozentpunkten */
function cmpDiff(A, B){ if(!A.n || !B.n) return null; return Math.round((B.c / B.n - A.c / A.n) * 1000) / 10; }
function cmpDiffTxt(d){ return d == null ? '–' : (d > 0 ? '+' : d < 0 ? '−' : '±') + String(Math.abs(d)).replace('.', ',') + ' Pkt.'; }
/* Urteil je Kennzahl mit derselben Rechnung wie beim A/B-Test */
function cmpVerdict(A, B){
  var v = FP.abVerdict(A, B), up = v.lead === 'b';
  if(v.state === 'few') return {c:'', t:'Zu wenig Daten', v:v};
  if(v.state === 'win') return {c:up ? 'ok' : 'hi', t:up ? 'Besser' : 'Schlechter', v:v};
  if(v.state === 'tie') return {c:'', t:'Etwa gleich', v:v};
  if(v.chance < .8) return {c:'', t:'Noch offen', v:v};
  return {c:'mid', t:up ? 'Eher besser' : 'Eher schlechter', v:v};
}
function cmpResult(f){
  var c = cmpState(f), fb = isFbF(f), r = cmpRange(c, cmpNow());
  if(r.err) return '<div class="callout">'+I('info')+'<div>'+r.err+'</div></div>';
  var d = cmpData(f, r);
  if(d.loading) return '<div class="sa-skel"><i></i><i></i><i></i><i></i></div>';
  if(d.err === 'missing') return '<div class="callout">'+I('info')+'<div>'+(isAdmin() ? 'Für den Vergleich einmal <b>supabase/vergleich.sql</b> in Supabase ausführen.' : 'Der Vergleich wird bald freigeschaltet.')+'</div></div>';
  if(d.err) return '<div class="callout">'+I('info')+'<div>Die Zahlen konnten nicht geladen werden. <button class="btn sm" data-a="cmpRetry">Erneut versuchen</button></div></div>';
  var A = d.a, B = d.b, na = +A.sessions || 0, nb = +B.sessions || 0, n1 = c.m === 'free' ? 'Zeitraum A' : 'Vorher', n2 = c.m === 'free' ? 'Zeitraum B' : 'Nachher', LN = fb ? 'Feedbacks' : 'Anfragen';
  var pair = function(x, y){ return [{n:na, c:Math.min(na, +x || 0)}, {n:nb, c:Math.min(nb, +y || 0)}]; };
  var vis = f.pages.filter(function(p){ return !p.hidden; });
  var form = vis.filter(function(p){ return p.blocks.some(function(b){ var t = (b.props || {}).inputType; return b.type === 'input' && (t === 'email' || t === 'tel'); }); })[0];
  var rows = [['Gestartet', pair(A.starts, B.starts)]];
  if(form && form !== vis[0]) rows.push(['Bis „'+saTxt(form.name)+'“', pair((A.reach || {})[form.id], (B.reach || {})[form.id])]);
  var goal = pair(A.leads, B.leads); rows.push([fb ? 'Abgegeben' : 'Angefragt', goal]);
  var h = '<div class="cmp-when"><span><i class="a"></i><b>'+n1+'</b> '+cmpNice(r.a[0])+' bis '+cmpNice(r.a[1])+' <em>'+cmpLen(r.a[1] - r.a[0])+'</em></span><span><i class="b"></i><b>'+n2+'</b> '+cmpNice(r.b[0])+' bis '+(Date.now() - r.b[1] < 0 ? 'jetzt' : cmpNice(r.b[1]))+' <em>'+cmpLen(r.b[1] - r.b[0])+'</em></span></div>';
  if(!na && !nb) return h + '<div class="card sa-empty">'+I('split', 22)+'<h3>Keine Besuche in beiden Zeiträumen</h3><p>Wähle einen anderen Zeitpunkt oder entferne den Filter.</p></div>';
  /* Fazit zur Abschlussquote */
  var gv = cmpVerdict(goal[0], goal[1]), v = gv.v, pc = Math.min(99, Math.round(v.chance * 100)), up = v.lead === 'b', head;
  if(v.state === 'few') head = ['Noch zu früh für ein Urteil', 'Ab 30 Besuchen je Zeitraum zeigt sich eine Tendenz, belastbar wird es ab etwa 100. Bisher sind es '+fmtNum(na)+' und '+fmtNum(nb)+'.'];
  else if(v.state === 'win') head = [up ? n2+' läuft besser' : n2+' läuft schlechter', 'Mit '+pc+' % Wahrscheinlichkeit ist die Abschlussquote wirklich '+(up ? 'gestiegen' : 'gesunken')+'.'];
  else if(v.state === 'tie') head = ['Kein klarer Unterschied', 'Die Abschlussquote ist in beiden Zeiträumen ähnlich.'];
  else if(v.chance < .8) head = ['Noch offen', 'Der Unterschied bei den '+LN+' kann Zufall sein. Es fehlen noch Besuche.'];
  else head = [up ? 'Tendenz: besser' : 'Tendenz: schlechter', 'Wahrscheinlichkeit '+pc+' %. Sicher ist es ab 95 %.'];
  h += '<div class="card cmp-v"><div class="cb"><h3>'+head[0]+'</h3><p>'+head[1]+'</p></div></div>';
  /* Kennzahlen */
  var mx = Math.max.apply(null, rows.map(function(x){ return Math.max(na ? x[1][0].c / na : 0, nb ? x[1][1].c / nb : 0); }).concat([.01]));
  var bar = function(k, val, w){ return '<div class="cmp-b"><i class="'+k+'" style="transform:scaleX('+Math.max(0, Math.min(1, w)).toFixed(3)+')"></i></div><b>'+val+'</b>'; };
  var perA = na / ((r.a[1] - r.a[0]) / CMP_DAY), perB = nb / ((r.b[1] - r.b[0]) / CMP_DAY), mp = Math.max(perA, perB) || 1, dec = function(x){ return x >= 20 ? fmtNum(Math.round(x)) : x.toFixed(1).replace('.', ','); };
  h += '<div class="cmp-ks"><div class="card cmp-k"><span class="cmp-l">Besuche pro Tag</span><div class="cmp-g">'+bar('a', dec(perA), perA / mp)+bar('b', dec(perB), perB / mp)+'</div><em>'+fmtNum(na)+(c.m === 'free' ? ' in A, ' : ' vorher, ')+fmtNum(nb)+(c.m === 'free' ? ' in B' : ' nachher')+'</em></div>'
    + rows.map(function(x){ var P = x[1], q = cmpVerdict(P[0], P[1]); return '<div class="card cmp-k"><span class="cmp-l">'+esc(x[0])+'<span class="sa-pill '+q.c+'">'+q.t+'</span></span><div class="cmp-g">'+bar('a', cmpPct(P[0].c, na), na ? P[0].c / na / mx : 0)+bar('b', cmpPct(P[1].c, nb), nb ? P[1].c / nb / mx : 0)+'</div><em>'+fmtNum(P[0].c)+' von '+fmtNum(na)+', '+fmtNum(P[1].c)+' von '+fmtNum(nb)+'</em></div>'; }).join('')+'</div>';
  /* Seite für Seite */
  h += '<div class="card cmp-p"><div class="ch"><h3>Seite für Seite</h3><p>Anteil der Besucher, die eine Seite erreichen</p></div><div class="cb"><table class="sa-t"><thead><tr><th>Seite</th><th class="r">'+n1+'</th><th class="r">'+n2+'</th><th class="r">Unterschied</th></tr></thead><tbody>'
    + vis.map(function(p, i){ var x = (A.reach || {})[p.id], y = (B.reach || {})[p.id], P = pair(x, y), D = cmpDiff(P[0], P[1]), q = cmpVerdict(P[0], P[1]), neu = x == null && y != null && na > 0;
      return '<tr><td>'+(i + 1)+'. '+esc(saTxt(p.name))+'</td><td class="r">'+(neu ? 'kein Besuch' : cmpPct(P[0].c, na))+'</td><td class="r">'+cmpPct(P[1].c, nb)+'</td><td class="r cmp-d'+(q.v.state === 'win' ? (q.v.lead === 'b' ? ' up' : ' dn') : '')+'">'+cmpDiffTxt(D)+'</td></tr>'; }).join('')
    + '</tbody></table></div></div>';
  var notes = [];
  if(r.over) notes.push('Die Zeiträume überschneiden sich. Besuche im gemeinsamen Teil zählen doppelt.');
  if(r.open) notes.push('Der Zeitraum nach der Änderung läuft noch. Vorher ist deshalb genauso kurz und wächst mit.');
  if(Math.min(r.a[1] - r.a[0], r.b[1] - r.b[0]) < 7 * CMP_DAY) notes.push('Unter 7 Tagen können Wochentage das Ergebnis verzerren.');
  if(!S.asrc) notes.push('Für Anzeigen oben die Quelle wählen, sonst zählen auch Direktaufrufe und eigene Tests mit.');
  notes.push('Auch Budget, Zielgruppe oder Anzeigenmotiv verändern die Zahlen. Ändere möglichst nur eines auf einmal.');
  return h + '<ul class="cmp-n">'+notes.map(function(x){ return '<li>'+x+'</li>'; }).join('')+'</ul>';
}
function cmpHtml(f){
  cmpPubs(f);
  var c = cmpState(f), free = c.m === 'free', marks = cmpMarks(f), now = cmpInp(Date.now());
  var seg = function(list, cur, a){ return '<div class="seg" role="group">'+list.map(function(x){ var on = String(cur) === String(x[0]); return '<button class="'+(on ? 'on' : '')+'" data-a="'+a+'" data-v="'+x[0]+'" aria-pressed="'+on+'">'+x[1]+'</button>'; }).join('')+'</div>'; };
  var inp = function(k, l){ return '<label class="cmp-i"><span>'+l+'</span><input class="inp" type="datetime-local" data-cmp="'+k+'" max="'+now+'" value="'+esc(c[k] || '')+'"></label>'; };
  var h = '<div class="cmp"><div class="sa-bar">'+seg([['chg', 'Vor und nach einer Änderung'], ['free', 'Freie Zeiträume']], c.m, 'cmpMode')+seg(SA_DEV, S.adev || '', 'saDev')
    + '<span class="sp"></span>'+(f.demo || !REMOTE ? '<span class="demo-note">'+I('info', 13)+'Beispielzahlen</span>' : '')+'</div><div class="card cmp-set noprint">';
  if(free) h += '<div class="cmp-f"><fieldset><legend><i class="a"></i>Zeitraum A</legend>'+inp('a1', 'Von')+inp('a2', 'Bis')+'</fieldset><fieldset><legend><i class="b"></i>Zeitraum B</legend>'+inp('b1', 'Von')+inp('b2', 'Bis')+'</fieldset></div>';
  else h += '<div class="cmp-f">'+inp('at', 'Geändert am')+'<div class="cmp-i"><span>Wie lange vergleichen</span>'+seg(CMP_SPAN, c.span || 0, 'cmpSpan')+'</div></div>'
    + (marks.length ? '<div class="cmp-m"><span>Bekannte Änderungen</span>'+marks.map(function(m){ var v = cmpInp(m.t); return '<button class="chip'+(v === c.at ? ' on' : '')+'" data-a="cmpAt" data-v="'+v+'" title="'+esc(m.n)+'">'+cmpNice(m.t)+' <em>'+esc(m.n.length > 28 ? m.n.slice(0, 27)+'…' : m.n)+'</em></button>'; }).join('')+'</div>' : '');
  return h + '</div><div id="cmpres" aria-live="polite">'+cmpResult(f)+'</div></div>';
}
