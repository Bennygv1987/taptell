/* ---------- views: feedback ----------
   Eingehendes Feedback getrennt von den Kontakten: Schnitt, Verteilung, Verlauf und die Liste mit Kommentar und Status.
   Status liegt wie bei Leads in leads.status: neu = Offen, kontaktiert = In Arbeit, erledigt = Erledigt. */
var FB_ST = [['neu','Offen'],['kontaktiert','In Arbeit'],['erledigt','Erledigt']];
var FB_T = [['all','Gesamt'],['365','12 Monate'],['90','90 Tage'],['30','30 Tage']];
function fbNew(){ return {st:'all', r:'all', funnel:'all', code:'all', th:'', t:(S.fb && S.fb.t) || 'all', q:''}; }
/* Früher konnten auch Lead-Status gesetzt werden: sinnvoll zuordnen */
function fbSt(l){ var s = l.status; return s === 'neu' || !s ? 'neu' : s === 'kontaktiert' || s === 'angebot' ? 'kontaktiert' : 'erledigt'; }
function stList(l){ return isFb(l) ? FB_ST : isBw(l) ? BW_ST : STATUSES; }
function stName(l){ var id = isFb(l) ? fbSt(l) : l.status, x = stList(l).filter(function(s){ return s[0] === id; })[0]; return x ? x[1] : id; }
/* Bewertung auf 1 bis 5 umgerechnet, 0 = keine */
function fbStars(l){ var r = leadRate(l); return r && r.max ? Math.max(1, Math.min(5, Math.round(r.v / r.max * 5))) : 0; }
function fbCrit(l){ var n = fbStars(l); return !!n && n <= 3; }
function fbAvg(ls){ var t = 0, n = 0; ls.forEach(function(l){ var r = leadRate(l); if(r && r.max){ t += r.v / r.max * 5; n++; } }); return n ? t / n : 0; }
function isCmt(x){ return x.type === 'input' && x.inputType === 'textarea'; }
function fbCmts(l){ var seen = {}; return (l.fields || []).filter(function(x){ var v = String(x.value || '').trim(); if(!isCmt(x) || !v || seen[v]) return false; return (seen[v] = 1); }).map(function(x){ return String(x.value).trim(); }); }
/* Angekreuzte Antworten einer Auswahl einzeln; über die Optionen im Funnel, weil Antworten selbst ein Komma enthalten können */
function pickVals(l, x){
  var v = String(x.value || ''), f = getF(l.funnelId), b = f && FP.allBlocks(f).filter(function(b){ return b.type === 'choice' && FP.keyOf(b) === x.key; })[0];
  var hit = ((b && b.props.options) || []).map(function(o){ return o.label; }).filter(function(t){ return t && (', ' + v + ', ').indexOf(', ' + t + ', ') >= 0; });
  return hit.length && hit.join(', ').length === v.length ? hit : v.split(', ').filter(Boolean);
}
/* Themen: [{k:'lob'|'kritik', t}]; die Frage entscheidet, sonst die Sterne. Ohne Rückrufwunsch und Mitarbeiter */
function fbThemes(l){
  var out = [];
  (l.fields || []).forEach(function(x){
    var q = (x.key || '') + ' ' + (x.label || ''); if(x.type !== 'choice' || !x.value || /kontakt|r(ü|ue)ckruf|team|betreut/i.test(q)) return;
    var k = /kritik|problem|gest(ö|oe)rt|verbesser|nicht/i.test(q) ? 'kritik' : /lob|gefallen|gefiel|positiv/i.test(q) ? 'lob' : fbCrit(l) ? 'kritik' : 'lob';
    pickVals(l, x).forEach(function(t){ out.push({k:k, t:t}); });
  });
  return out;
}
function fbTags(l){ return fbThemes(l).map(function(x){ return x.t; }); }
/* Notizen: je Eintrag „15.12.2026, 13:05 · Text“; lesbar auch in der CSV */
var FB_NR = /(?:^|\n)(\d{2}\.\d{2}\.\d{4}, \d{2}:\d{2}) · /;
function fbNotes(s){ var p = String(s || '').split(FB_NR), out = []; if(p[0].trim()) out.push({d:'', t:p[0].trim()}); for(var i = 1; i < p.length; i += 2) out.push({d:p[i], t:(p[i + 1] || '').trim()}); return out; }
function fbNotesJoin(ns){ return ns.map(function(n){ return (n.d ? n.d + ' · ' : '') + n.t; }).join('\n'); }
function fbNote(l, t){ var d = new Date().toLocaleString('de-DE', {day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit'}); l.notes = fbNotesJoin(fbNotes(l.notes).concat([{d:d, t:t}])); }
function fbSetSt(l, v){ var a = stName(l); if(fbSt(l) === v) return; l.status = v; fbNote(l, 'Status: ' + a + ' → ' + stName(l)); }
function fbNotesHtml(l){
  var ns = fbNotes(l.notes); if(!ns.length) return '<p class="ldnone">Noch keine Notizen. Sie sind nur hier im Dashboard sichtbar.</p>';
  return ns.map(function(n, i){ var st = /^Status: .+ → /.test(n.t); return '<div class="fbk-no'+(st ? ' st' : '')+'"><div>'+(n.d ? '<time>'+esc(n.d)+'</time>' : '')+'<p>'+esc(n.t)+'</p></div>'+(st ? '' : '<button class="btn ghost sm ic" data-nx="'+i+'" title="Notiz löschen" aria-label="Notiz löschen">'+I('trash', 13)+'</button>')+'</div>'; }).reverse().join('');
}
/* Bewertung und Kommentar in einer Karte */
function fbCard(l, rate, D){
  var c = fbCmts(l); if(!rate && !c.length) return '';
  return '<div class="ldrate fbk-card"'+D()+'>'+(rate ? '<div class="fbk-rate">'+starsHtml(rate, 'lg pop')+'<div><b>'+String(rate.v).replace('.', ',')+' <small>von '+rate.max+'</small></b>'+(rate.txt ? '<span>'+esc(rate.txt)+'</span>' : '')+'</div></div>' : '')
    + c.map(function(t){ return '<blockquote>'+esc(t)+'</blockquote>'; }).join('')+'</div>';
}
function fbBase(prev, anyCode){
  var F0 = S.fb || (S.fb = fbNew()), len = F0.t === 'all' ? 0 : +F0.t * 864e5, now = Date.now(), min = len ? now - len * (prev ? 2 : 1) : 0, max = prev ? now - len : Infinity;
  return scopedLeads().filter(function(l){ return isFb(l) && l.createdAt >= min && l.createdAt < max && (F0.funnel === 'all' || l.funnelId === F0.funnel) && (anyCode || F0.code === 'all' || (leadRef(l) || '-') === F0.code); });
}
function filteredFb(){
  var F0 = S.fb || (S.fb = fbNew()), q = F0.q.trim().toLowerCase();
  return fbBase().filter(function(l){ return (F0.st === 'all' || fbSt(l) === F0.st) && (F0.r === 'all' || (F0.r === 'crit' ? fbCrit(l) : fbStars(l) === +F0.r))
    && (!F0.th || fbThemes(l).some(function(x){ return x.k + ':' + x.t === F0.th; }))
    && (!q || [l.name, l.email, l.phone, l.funnelName, leadOrigin(l), l.notes].concat((l.fields || []).map(function(x){ return x.value; })).join(' ').toLowerCase().indexOf(q) >= 0); }).sort(function(a, b){ return b.createdAt - a.createdAt; });
}
/* Verlauf: bis 90 Tage pro Woche, darüber pro Monat (höchstens 12 Balken) */
function fbBuckets(ls, t){
  var now = new Date(), out = [], i, a, b;
  if(t === '30' || t === '90'){
    var n = t === '30' ? 5 : 13, end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime();
    for(i = n - 1; i >= 0; i--){ a = end - (i + 1) * 6048e5; b = end - i * 6048e5; var d = new Date(a); out.push({a:a, b:b, lb:d.getDate() + '.' + (d.getMonth() + 1) + '.', tt:'Woche ab ' + d.toLocaleDateString('de-DE')}); }
  } else {
    var first = ls.reduce(function(m, l){ return Math.min(m, l.createdAt); }, Date.now()), f = new Date(first), k = (now.getFullYear() - f.getFullYear()) * 12 + now.getMonth() - f.getMonth() + 1;
    for(i = Math.max(6, Math.min(12, k)) - 1; i >= 0; i--){ var m0 = new Date(now.getFullYear(), now.getMonth() - i, 1); out.push({a:m0.getTime(), b:new Date(now.getFullYear(), now.getMonth() - i + 1, 1).getTime(), lb:m0.toLocaleString('de-DE', {month:'short'}).replace('.', ''), tt:m0.toLocaleString('de-DE', {month:'long', year:'numeric'})}); }
  }
  out.forEach(function(x){ var g = ls.filter(function(l){ return l.createdAt >= x.a && l.createdAt < x.b; }); x.n = g.length; x.avg = fbAvg(g); });
  return out;
}
/* Seitenleiste neben der Liste: worum es geht und wo es herkommt */
function fbAside(B){
  var F0 = S.fb, sum = {lob:{}, kritik:{}}, h = '';
  B.forEach(function(l){ var seen = {}; fbThemes(l).forEach(function(x){ var id = x.k + x.t; if(seen[id]) return; seen[id] = 1; sum[x.k][x.t] = (sum[x.k][x.t] || 0) + 1; }); });
  var top = function(o){ return Object.keys(o).map(function(t){ return [t, o[t]]; }).sort(function(a, b){ return b[1] - a[1] || a[0].localeCompare(b[0], 'de'); }).slice(0, 6); };
  var L = top(sum.lob), K = top(sum.kritik), mx = L.concat(K).reduce(function(m, x){ return Math.max(m, x[1]); }, 1);
  var grp = function(k, n, ls){ return ls.length ? '<h3>'+n+'</h3>'+ls.map(function(x){ var id = k + ':' + x[0], on = F0.th === id; return '<button data-a="fbTh" data-v="'+esc(id)+'" class="'+(on ? 'on' : '')+'" aria-pressed="'+on+'"><span>'+esc(x[0])+'</span><b>'+x[1]+'</b><s><i class="'+(k === 'lob' ? 'hi' : 'lo')+'" style="transform:scaleX('+(x[1] / mx).toFixed(3)+')"></i></s></button>'; }).join('') : ''; };
  if(L.length || K.length) h += '<div class="card hrv"><div class="hch"><h2>Themen</h2><span class="sp"></span><p class="hsub0">Antippen zum Filtern</p></div><div class="fbk-th">'+grp('lob', 'Lob', L)+grp('kritik', 'Kritik', K)+'</div></div>';
  /* je QR-Code oder Link; erst ab dem ersten Eingang mit Kennung */
  var C = {}, A = fbBase(false, true); A.forEach(function(l){ var id = l.funnelId + '|' + (leadRef(l) || '-'); (C[id] = C[id] || []).push(l); });
  var ids = Object.keys(C); if(ids.some(function(id){ return id.split('|')[1] !== '-'; })){
    var many = ids.some(function(id){ return id.split('|')[0] !== ids[0].split('|')[0]; });
    h += '<div class="card hrv"><div class="hch"><h2>QR-Codes</h2><span class="sp"></span><p class="hsub0">Anzahl und Schnitt</p></div><div class="fbk-th">'+ids.sort(function(a, b){ return C[b].length - C[a].length; }).slice(0, 10).map(function(id){
      var l0 = C[id][0], c = leadRef(l0) || '-', a = fbAvg(C[id]), on = F0.code === c && (!many || F0.funnel === l0.funnelId);
      return '<button class="qr'+(on ? ' on' : '')+'" aria-pressed="'+on+'" data-a="fbQr" data-id="'+esc(l0.funnelId || '')+'" data-ref="'+esc(c)+'"><span>'+esc(c === '-' ? 'Ohne Code' : leadOrigin(l0) || c)+(many ? '<small>'+esc(l0.funnelName || '')+'</small>' : '')+'</span><em>'+(a ? STAR_SVG+a.toFixed(1).replace('.', ',') : '–')+'</em><b>'+C[id].length+'</b></button>'; }).join('')+'</div></div>';
  }
  return h;
}
function viewFeedback(){
  var F0 = S.fb || (S.fb = fbNew()), B = fbBase(), ls = filteredFb(), now = Date.now();
  var FF = scopedFunnels().filter(isFbF), all = scopedLeads().filter(isFb);
  var cn = {neu:0, kontaktiert:0, erledigt:0}, dist = [0, 0, 0, 0, 0, 0], crit = 0;
  B.forEach(function(l){ cn[fbSt(l)]++; dist[fbStars(l)]++; if(fbCrit(l) && fbSt(l) === 'neu') crit++; });
  var rated = B.length - dist[0], avg = fbAvg(B), pos = dist[4] + dist[5], mx = Math.max.apply(null, dist.slice(1).concat([1]));
  var d30 = all.filter(function(l){ return now - l.createdAt < 30 * 864e5; }).length;
  var P = F0.t === 'all' ? null : fbBase(true), pa = P ? fbAvg(P) : 0, pr = P ? P.filter(fbStars).length : 0, pp = pr ? Math.round(P.filter(function(l){ return fbStars(l) >= 4; }).length / pr * 100) : 0;
  /* gegen den gleich langen Zeitraum davor */
  var vs = function(cur, prev, dec, suf){ var d = +cur.toFixed(dec) - +prev.toFixed(dec), x = '<span class="x">vorher '+prev.toFixed(dec).replace('.', ',')+suf+'</span>'; return Math.abs(d) < .01 ? x : '<b class="'+(d > 0 ? '' : 'dn')+'">'+I(d > 0 ? 'trendUp' : 'trendDown', 13)+Math.abs(d).toFixed(dec).replace('.', ',')+'</b>'+x; };
  var card = function(cls, tone, ic, lb, attrs, tr){ return '<div class="card hk '+cls+' hrv"><span class="hic t-'+tone+'">'+I(ic, 20)+'</span><span class="lb">'+lb+'</span><span class="v" '+attrs+'>–</span><span class="tr">'+tr+'</span></div>'; };
  var h = '<div class="page v3 cts fbk"><div class="ph hrv"><div><h1>Feedback</h1><p>Was deine Kunden sagen – Bewertungen und Kommentare an einem Ort.</p></div><div class="sp"></div>'
    + '<div class="seg" role="group" aria-label="Zeitraum">'+FB_T.map(function(t){ return '<button class="'+(F0.t === t[0] ? 'on' : '')+'" aria-pressed="'+(F0.t === t[0])+'" data-a="fbT" data-v="'+t[0]+'">'+t[1]+'</button>'; }).join('')+'</div>'
    + '<button class="btn" data-a="csv">'+I('copy')+'CSV kopieren</button></div>';
  if(!all.length) return h + '<div class="card"><div class="hempty">'+I('msg', 22)+'<b>Noch kein Feedback</b><span>'+(FF.length ? 'Sobald jemand eine Bewertung abgibt, erscheint sie hier.' : 'Lege einen Feedback-Funnel an oder stelle im Editor unter „Funnel“ die Art auf „Feedback“.')+'</span></div></div></div>';
  h += '<section class="hks">'
    + card('hi', 'brand', 'star', 'Ø Bewertung', rated ? 'data-to="'+avg.toFixed(2)+'" data-dec="'+(rated < 100 ? 1 : 2)+'"' : '', rated && pr ? vs(avg, pa, 1, '') : rated ? starsHtml({v:avg, max:5}, 'sm')+'<span class="x">aus '+rated+' '+(rated === 1 ? 'Bewertung' : 'Bewertungen')+'</span>' : '<span class="x">keine Bewertung</span>')
    + card('', 'sky', 'msg', 'Feedbacks', 'data-to="'+B.length+'"', P ? (P.length ? vs(B.length, P.length, 0, '') : '<span class="x">davor keine</span>') : '<span class="x">'+d30+' in den letzten 30 Tagen</span>')
    + card('', 'mint', 'trendUp', 'Positiv', rated ? 'data-to="'+Math.round(pos / rated * 100)+'" data-suf=" %"' : '', rated && pr ? vs(pos / rated * 100, pp, 0, ' %') : '<span class="x">'+pos+' von '+rated+' ab 4 Sternen</span>')
    + card('', 'rose', 'inbox', 'Offen', 'data-to="'+cn.neu+'"', crit ? '<b class="dn">'+crit+' kritisch</b><span class="x">bis 3 Sterne</span>' : '<span class="x">'+(cn.neu ? 'keine Kritik dabei' : 'alles bearbeitet')+'</span>')
    + '</section>';
  var bk = fbBuckets(B, F0.t), bm = Math.max.apply(null, bk.map(function(x){ return x.n; }).concat([1]));
  h += '<section class="fbk-top"><div class="card hrv"><div class="hch"><h2>Verlauf</h2><span class="sp"></span><p class="hsub0">Anzahl und Schnitt pro '+(F0.t === '30' || F0.t === '90' ? 'Woche' : 'Monat')+'</p></div><div class="fbk-bars">'
    + bk.map(function(x){ return '<div title="'+esc(x.tt)+': '+x.n+(x.n === 1 ? ' Feedback' : ' Feedbacks')+(x.avg ? ', Ø '+x.avg.toFixed(1).replace('.', ',') : '')+'"><b>'+(x.avg ? x.avg.toFixed(1).replace('.', ',') : '')+'</b><span><i class="'+(x.avg >= 3.5 ? 'hi' : x.avg >= 2.5 ? 'mid' : 'lo')+'" style="height:'+(x.n ? Math.max(8, Math.round(x.n / bm * 100)) : 0)+'%"></i></span><small>'+esc(x.lb)+'</small></div>'; }).join('')+'</div></div>';
  h += '<div class="card hrv"><div class="hch"><h2>Verteilung</h2><span class="sp"></span><p class="hsub0">Antippen zum Filtern</p></div><div class="fbk-dist">'
    + [5, 4, 3, 2, 1].map(function(n){ var on = F0.r === String(n); return '<button data-a="fbR" data-v="'+n+'" class="'+(on ? 'on' : '')+'" aria-pressed="'+on+'" aria-label="'+n+' Sterne: '+dist[n]+'"><span>'+n+STAR_SVG+'</span><s><i class="'+(n >= 4 ? 'hi' : n === 3 ? 'mid' : 'lo')+'" style="transform:scaleX('+(dist[n] / mx).toFixed(3)+')"></i></s><b>'+dist[n]+'</b></button>'; }).join('')+'</div></div></section>';
  var side = fbAside(B);
  h += '<section class="fbk-main'+(side ? '' : ' solo')+'">'+(side ? '<aside>'+side+'</aside>' : '')+'<div class="card ctl hrv"><div class="ctb"><div class="seg cseg"><button class="'+(F0.st === 'all' ? 'on' : '')+'" data-a="fbS" data-v="all">Alle <span>'+B.length+'</span></button>'+FB_ST.map(function(s){ return '<button class="'+(F0.st === s[0] ? 'on' : '')+'" data-a="fbS" data-v="'+s[0]+'">'+s[1]+' <span>'+cn[s[0]]+'</span></button>'; }).join('')+'</div>'
    + '<button class="chipb'+(F0.r === 'crit' ? ' on' : '')+'" data-a="fbR" data-v="crit" aria-pressed="'+(F0.r === 'crit')+'">'+I('star', 13)+'Nur Kritik</button>'
    + (+F0.r ? '<button class="chipb on" data-a="fbR" data-v="'+F0.r+'">'+F0.r+' '+(F0.r === '1' ? 'Stern' : 'Sterne')+I('x', 13)+'</button>' : '')
    + (F0.code !== 'all' ? '<button class="chipb on" data-a="fbC">'+esc(F0.code === '-' ? 'Ohne Code' : refName(getF(F0.funnel), F0.code) || F0.code)+I('x', 13)+'</button>' : '')
    + (F0.th ? '<button class="chipb on" data-a="fbTh" data-v="'+esc(F0.th)+'">'+esc(F0.th.replace(/^[a-z]+:/, ''))+I('x', 13)+'</button>' : '')
    + (FF.length > 1 ? '<select class="inp" id="fbfun" aria-label="Funnel"><option value="all">Alle Funnels</option>'+FF.map(function(f){ return '<option value="'+f.id+'"'+(F0.funnel === f.id ? ' selected' : '')+'>'+esc(f.name)+'</option>'; }).join('')+'</select>' : '')
    + '<label class="search">'+I('search')+'<input id="fbq" placeholder="Kommentar, Name …" value="'+esc(F0.q)+'"></label></div>';
  if(!ls.length) h += '<div class="hempty">'+I('msg', 22)+'<b>Nichts gefunden</b><span>Für diese Auswahl gibt es kein Feedback. Probier einen anderen Filter.</span></div>';
  else h += '<div class="fbk-list">'+ls.slice(0, F0.n || 20).map(function(l){
    var r = leadRate(l), c = fbCmts(l), tg = fbTags(l), st = fbSt(l);
    return '<article class="fbk-i" data-a="lead" data-id="'+l.id+'">'+leadAv(l)
      + '<div class="fbk-m"><div class="fbk-h"><button class="fbk-n" data-a="lead" data-id="'+l.id+'">'+esc(l.name || l.email || 'Anonym')+'</button>'+readMark(l)+(l.test ? '<span class="tag a">Test</span>' : '')+(l.demo ? '<span class="tag">Demo</span>' : '')+(FF.length > 1 ? '<span class="fbk-f">'+esc(l.funnelName || '')+'</span>' : '')+(leadRef(l) ? '<span class="horg">'+I('qr', 12)+esc(leadOrigin(l))+'</span>' : '')+(l.email || l.phone ? '<span class="horg">'+I(l.phone ? 'tel' : 'mail', 12)+'Kontakt hinterlassen</span>' : '')+'</div>'
      + '<div class="fbk-s">'+(r ? starsHtml(r) : '<span class="dim">ohne Sterne</span>')+'</div>'
      + (c.length ? '<p>'+esc(c.join(' · '))+'</p>' : '')
      + (tg.length ? '<div class="fbk-tags">'+tg.slice(0, 5).map(function(t){ return '<span>'+esc(t)+'</span>'; }).join('')+(tg.length > 5 ? '<span>+'+(tg.length - 5)+'</span>' : '')+'</div>' : '')+'</div>'
      + '<div class="fbk-e" data-stop><select class="hst hsel s-'+st+'" data-a="lstat" data-id="'+l.id+'" aria-label="Status">'+FB_ST.map(function(s){ return '<option value="'+s[0]+'"'+(st === s[0] ? ' selected' : '')+'>'+s[1]+'</option>'; }).join('')+'</select><small title="'+fmtDT(l.createdAt)+'">'+fmtRel(l.createdAt)+'</small></div></article>'; }).join('')+'</div>'+(ls.length > (F0.n || 20) ? '<div class="fbk-more"><button class="btn" data-a="fbN">Mehr anzeigen ('+(ls.length - (F0.n || 20))+')</button></div>' : '');
  return h + '</div></section></div>';
}

