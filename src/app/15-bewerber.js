/* ---------- views: bewerber ----------
   Bewerbungen getrennt von den Kontakten: eigener Menüpunkt, eigene Status, Kurzprofil und Lebenslauf in der Liste.
   Status liegt wie bei Leads in leads.status (gleiche Werte, damit Mail-Buttons und Lead-Seite weiter passen):
   neu = Neu, kontaktiert = Telefonat, angebot = Probearbeit, gewonnen = Zusage, verloren = Absage. */
var BW_ST = [['neu','Neu'],['kontaktiert','Telefonat'],['angebot','Probearbeit'],['gewonnen','Zusage'],['verloren','Absage']];
function isBwF(f){ return fKind(f) === 'bewerbung'; }
function isBw(l){ return leadKind(l) === 'bewerbung'; }
/* Kontakte zeigen weder Feedback noch Bewerbungen */
function isCt(l){ var k = leadKind(l); return k !== 'feedback' && k !== 'bewerbung'; }
function isCtF(f){ var k = fKind(f); return k !== 'feedback' && k !== 'bewerbung'; }
function bwNew(){ return {status:'all', funnel:'all', q:''}; }
/* Lebenslauf und andere Dateien: Upload-Felder mit Inhalt */
function bwFiles(l){ return (l.fields || []).filter(function(x){ return x.type === 'upload' && x.value; }); }
/* Kurzprofil: bis zu drei Antworten ohne Kontaktfelder und Dateien */
function bwTags(l){ return (l.fields || []).filter(function(x){ return ['signature','checkbox','rating','image','upload'].indexOf(x.type) < 0 && x.inputType !== 'email' && x.inputType !== 'tel' && !/name/i.test(x.key || '') && x.value; }).slice(0, 3).map(function(x){ return String(x.value); }); }
function bwAll(){ return scopedLeads().filter(isBw); }
function filteredBw(){
  if(!S.bw) S.bw = bwNew();
  var q = S.bw.q.toLowerCase();
  return bwAll().filter(function(l){ return (S.bw.funnel === 'all' || l.funnelId === S.bw.funnel) && (S.bw.status === 'all' || l.status === S.bw.status) && (!q || [l.name, l.email, l.phone, l.funnelName, bwTags(l).join(' ')].join(' ').toLowerCase().indexOf(q) >= 0); }).sort(function(a, b){ return b.createdAt - a.createdAt; });
}
function viewBewerber(){
  if(!S.bw) S.bw = bwNew();
  var ls = filteredBw(), AL = bwAll(), now = Date.now();
  var ST = stScope(AL, BW_ST), counts = {}; ST.forEach(function(s){ counts[s[0]] = AL.filter(function(l){ return l.status === s[0]; }).length; });
  var wait = AL.filter(function(l){ return l.status === 'neu' && now - l.createdAt > 864e5; }).length;
  var d7 = AL.filter(function(l){ return now - l.createdAt < 7 * 864e5; }).length, d14 = AL.filter(function(l){ var a = now - l.createdAt; return a >= 7 * 864e5 && a < 14 * 864e5; }).length;
  var sp = []; for(var i = 13; i >= 0; i--){ var d0 = new Date(now - i * 864e5).setHours(0, 0, 0, 0); sp.push(AL.filter(function(l){ return l.createdAt >= d0 && l.createdAt < d0 + 864e5; }).length); }
  var card = function(cls, tone, ic, lb, val, tr, spark){ return '<div class="card hk '+cls+' hrv"><span class="hic t-'+tone+'">'+I(ic, 20)+'</span><span class="lb">'+lb+'</span><span class="v" data-to="'+val+'">0</span><span class="tr">'+tr+'</span>'+(spark ? '<svg class="spk" viewBox="0 0 70 22" aria-hidden="true"><path class="l t-'+tone+'" d="'+sparkPath(spark)+'"/></svg>' : '')+'</div>'; };
  var h = '<div class="page v3 cts bws"><div class="ph hrv"><div><h1>Bewerber</h1><p>Alle Bewerbungen aus deinen Recruiting-Funnels.</p></div><div class="sp"></div>'+leadTrashBtn()+manBtn('bewerbung')+'</div>';
  h += '<section class="hks">'
    + card('hi', 'brand', 'userPlus', 'Neu', counts.neu, wait ? '<b class="dn">'+I('clock', 13)+wait+' warten</b><span class="x">länger als einen Tag</span>' : '<span class="x">noch nicht angerufen</span>')
    + card('', 'sky', 'tel', 'Im Gespräch', counts.kontaktiert + counts.angebot, '<span class="x">Telefonat oder Probearbeit</span>')
    + card('', 'mint', 'check', 'Zusagen', counts.gewonnen, '<span class="x">'+counts.verloren+' Absagen</span>')
    + card('', 'rose', 'trendUp', 'Letzte 7 Tage', d7, trendTxt(d7, d14, 'zur Vorwoche'), sp)
    + '</section>';
  h += '<div class="card ctl hrv"><div class="ctb"><div class="seg cseg" role="group" aria-label="Status"><button class="'+(S.bw.status === 'all' ? 'on' : '')+'" data-a="bwst" data-v="all">Alle <span>'+AL.length+'</span></button>'+ST.map(function(s){ return '<button class="'+(S.bw.status === s[0] ? 'on' : '')+'" data-a="bwst" data-v="'+s[0]+'">'+esc(s[1])+' <span>'+counts[s[0]]+'</span></button>'; }).join('')+'</div>'
    + '<select class="inp" id="bwfun" aria-label="Funnel"><option value="all">Alle Funnels</option>'+scopedFunnels().filter(isBwF).map(function(f){ return '<option value="'+f.id+'"'+(S.bw.funnel === f.id ? ' selected' : '')+'>'+esc(f.name)+'</option>'; }).join('')+'</select>'
    + '<label class="search">'+I('search')+'<input id="bwq" placeholder="Name, Telefon, Antwort …" value="'+esc(S.bw.q)+'"></label></div>';
  if(!ls.length) h += '<div class="hempty">'+I('userPlus', 22)+'<b>'+(AL.length ? 'Nichts gefunden' : 'Noch keine Bewerbungen')+'</b><span>'+(AL.length ? 'Für diese Auswahl gibt es keine Bewerbungen. Probier einen anderen Filter.' : 'Stell bei einem Funnel unter „Funnel“ die Art auf „Bewerbungen“. Eingänge landen dann hier.')+'</span></div>';
  else {
    h += '<div class="hscroll"><table class="htable ctab"><thead><tr><th>Bewerber</th><th class="hm cans">Kurzprofil</th><th class="hm">Lebenslauf</th><th class="csc">Bewerber-Score</th><th class="corg">Herkunft</th>'+(hasTeam(ls) ? '<th class="cwho">Zuständig</th>' : '')+'<th>Status</th></tr></thead><tbody>';
    ls.forEach(function(l){
      var tags = bwTags(l), fl = bwFiles(l), age = now - l.createdAt, late = l.status === 'neu' && age > 864e5;
      h += '<tr data-a="lead" data-id="'+l.id+'"><td><div class="hwho">'+leadAv(l)+'<div><b>'+leadNameH(l)+(l.demo ? ' <span class="tag">Demo</span>' : '')+(l.test ? ' <span class="tag a">Test</span>' : '')+readMark(l)+'</b><small class="em">'+esc(leadSub(l, true))+'</small></div></div></td>'
        + '<td class="hm cans">'+(tags.length ? '<span class="bwtags">'+tags.map(function(t){ return '<span>'+esc(t)+'</span>'; }).join('')+'</span>' : '<span class="dim">–</span>')+'</td>'
        + '<td class="hm">'+(fl.length ? (fl[0].file ? '<button type="button" class="bwcv" data-a="lfile" data-p="'+esc(fl[0].file)+'" title="'+esc(fl[0].value)+' öffnen">' : '<span class="bwcv" title="'+esc(fl[0].value)+'">')+(fl[0].image ? '<i style="background-image:url(&quot;'+fl[0].image+'&quot;)"></i>' : I('clip', 13))+'<span>'+esc(fl[0].value)+'</span>'+(fl[0].file ? '</button>' : '</span>') : '<span class="dim">–</span>')+'</td>'
        + '<td class="csc">'+scoreBar(bwScore(l))+'</td>'
        + '<td class="corg">'+srcChip(l)+'</td>'+(hasTeam(ls) ? '<td class="cwho">'+asPick(l)+'</td>' : '')
        + '<td>'+stPick(l)+'<small class="hwhen'+(late ? ' late' : '')+'">'+(late ? 'wartet '+Math.floor(age / 36e5)+' Std.' : fmtRel(l.createdAt))+'</small></td></tr>';
    });
    h += '</tbody></table></div>';
  }
  return h + '</div></div>';
}
/* Datei aus dem privaten Speicher öffnen: kurzlebiger signierter Link (10 Minuten).
   Das Fenster öffnet sofort, sonst blockiert Safari es nach dem Warten. */
function openLeadFile(path){
  if(!path) return;
  if(!sb){ toast('Dateien lassen sich nur im echten Dashboard öffnen'); return; }
  var w = window.open('', '_blank');
  sb.storage.from('lead-files').createSignedUrl(path, 600).then(function(r){
    if(r && r.data && r.data.signedUrl){ if(w) w.location.href = r.data.signedUrl; else location.href = r.data.signedUrl; }
    else { if(w) w.close(); toast('Datei nicht gefunden'); }
  });
}
