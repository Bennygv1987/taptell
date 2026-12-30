/* ---------- Redaktionsplan Social Media (nur Admin) ----------
   Zeigt social_posts aus supabase/social.sql: was wann auf Instagram und Facebook erscheint, mit Bildern, Video und Text.
   Hier lassen sich geplante Beiträge freigeben (social_approve): ohne Freigabe sendet der Server nichts.
   Anlegen, ändern und einplanen läuft weiter über src/social/planen.py. */
var SOC = {rows:null, set:null, busy:false, err:'', at:0};
var SOC_ST = {entwurf:'Entwurf', geplant:'Geplant', sendet:'Wird gesendet', fertig:'Veröffentlicht', teilweise:'Nur teilweise gesendet', fehler:'Nicht gesendet', unklar:'Bitte nachsehen', verpasst:'Verpasst'};
var SOC_CH = {instagram:['Instagram', 'ig'], facebook:['Facebook', 'fb']};
function socDemo(){
  var t = function(d, h){ var x = new Date(); x.setDate(x.getDate() + d); x.setHours(h, 0, 0, 0); return x.toISOString(); }, i = function(n){ return {path:'/assets/start/' + n + '.webp', alt:'Beispielbild'}; };
  return [{id:'a', topic:'Reel: Formular gegen Konfigurator', caption:'Name, E-Mail, „Ihre Nachricht an uns“. Und dann sitzt dein Kunde vor einem leeren Feld.\n\nBesser: Er tippt an, was ihm gefällt.\n\n#handwerk #konfigurator', images:[i('k1')], video:'demo.mp4', channels:['instagram', 'facebook'], plan_at:t(1, 18), status:'geplant', approved_at:t(-1, 9), result:{}},
    {id:'b', topic:'Bewerben ohne Anschreiben', caption:'Wer gerade Arbeit hat, setzt sich abends nicht hin und schreibt ein Anschreiben.\n\nEin paar Fragen auf dem Sofa beantworten geht aber.', images:[i('b1'), i('b2'), i('b4')], video:null, channels:['instagram', 'facebook'], plan_at:t(4, 18), status:'geplant', result:{}},
    {id:'f', topic:'Der Aufsteller auf dem Tisch', caption:'Frag deinen Gast, solange er noch da ist.\n\nCode scannen, Sterne antippen, kurz schreiben, was los war.', images:[i('t3')], video:null, channels:['instagram', 'facebook'], plan_at:t(34, 18), status:'geplant', result:{}},
    {id:'g', topic:'Drei Fragen vor dem Rückruf', caption:'Was soll neu? Wie groß? Wann?', images:[i('k3'), i('k4')], video:null, channels:['instagram', 'facebook'], plan_at:t(36, 18), status:'geplant', result:{}},
    {id:'c', topic:'Formular oder Funnel?', caption:'Stell dir vor, du füllst dein eigenes Anfrageformular aus. Abends, am Handy, mit einer Hand.', images:[i('k2')], video:null, channels:['instagram'], plan_at:null, status:'entwurf', result:{}},
    {id:'d', topic:'Feedback am Tisch', caption:'Code scannen, Sterne antippen, fertig.', images:[i('t1')], video:null, channels:['instagram', 'facebook'], plan_at:t(-2, 10), sent_at:t(-2, 10), status:'fertig', result:{}},
    {id:'e', kind:'anzeige', topic:'Anzeige: Was kostet das ungefähr?', caption:'„Was kostet das ungefähr?“\n\nUnd dann fragst du nach: Größe, Material, Termin, Fotos.', images:[i('k3'), i('k1')], video:null, channels:['instagram', 'facebook'], plan_at:null, status:'entwurf', result:{}, ad:{titel:'Anfragen, mit denen du arbeiten kannst', zeile:'Kostenlose Demo', knopf:'Mehr dazu', link:'https://taptell.de/?utm_source=meta', ziel:'Handwerk und Bau'}}];
}
async function socLoad(){
  if(SOC.busy) return; SOC.busy = true;
  if(!REMOTE || !sb){ SOC.rows = socDemo(); SOC.set = {on:true}; }
  else{
    var r = await Promise.all([sb.from('social_posts').select('id,topic,caption,images,video,channels,plan_at,status,result,sent_at,kind,ad,approved_at,updated_at'), sb.from('social_settings').select('*').eq('id', 1).maybeSingle()]);
    SOC.err = r[0].error ? r[0].error.message : ''; if(!r[0].error){ SOC.rows = r[0].data || []; SOC.set = r[1].data; }
  }
  SOC.at = Date.now(); SOC.busy = false;
  socDraw();
}
function socUrl(p){ return p.charAt(0) === '/' ? p : CONFIG.supabaseUrl.replace(/\/$/, '') + '/storage/v1/object/public/social/' + p; }
function socD(at, o){ return new Date(at).toLocaleString('de-DE', Object.assign({timeZone:'Europe/Berlin'}, o)); }
function socTime(at){ return socD(at, {hour:'2-digit', minute:'2-digit'}) + ' Uhr'; }
/* „heute“, „morgen“ oder „Mittwoch, 6. Januar“ */
function socDay(at){
  var k = function(x){ return socD(x, {year:'numeric', month:'2-digit', day:'2-digit'}); };
  return k(at) === k(Date.now()) ? 'heute' : k(at) === k(Date.now() + 864e5) ? 'morgen' : socD(at, {weekday:'long', day:'numeric', month:'long'});
}
function socKind(p){ var n = (p.images || []).length; if(p.ad) return p.video ? 'Video 9:16' : 'Bild 4:5 und Story 9:16'; return p.video ? 'Reel' : n > 1 ? 'Karussell, ' + n + ' Bilder' : 'Bild'; }
function socIcons(p){ return '<span class="redpch">'+(p.channels || []).map(function(c){ var x = SOC_CH[c]; return x ? '<span title="'+x[0]+'">'+srcIcon({k:x[1], logo:c})+'</span>' : ''; }).join('')+'</span>'; }
function socWait(p){ return p.status === 'geplant' && !p.approved_at; }
function socTag(p){ return p.ad ? '' : socWait(p) ? '<span class="tag redps s-wartet">Wartet auf Freigabe</span>' : p.status === 'geplant' ? '<span class="tag redps s-frei">Freigegeben</span>' : '<span class="tag redps s-'+esc(p.status)+'">'+esc(SOC_ST[p.status] || p.status)+'</span>'; }
function socRow(p){
  var at = p.status === 'entwurf' ? null : p.sent_at || p.plan_at, im = (p.images || [])[0];
  return '<button class="redpr" data-a="socOpen" data-id="'+esc(p.id)+'"><span class="redpd">'+(p.ad ? I('target', 18) : at ? '<small>'+esc(socD(at, {weekday:'short'}).replace('.', ''))+'</small><b>'+esc(socD(at, {day:'numeric'}).replace('.', ''))+'</b><small>'+esc(socD(at, {month:'short'}).replace('.', ''))+'</small>' : '<small>offen</small>')+'</span>'
    + '<span class="redpt">'+(im ? '<img src="'+esc(socUrl(im.path))+'" alt="" loading="lazy" width="64" height="80">' : '')+(p.video ? '<i>'+I('video', 12)+'</i>' : '')+'</span>'
    + '<span class="redpx"><b>'+esc(p.topic || p.id)+'</b><span class="redpm">'+(at ? esc(socTime(at))+' · ' : '')+esc(socKind(p))+socIcons(p)+'</span><span class="redpq">'+esc(p.caption)+'</span></span>'+socTag(p)+'</button>';
}
function socBody(){
  if(SOC.err && !SOC.rows) return '<div class="empty">Der Plan konnte nicht geladen werden: '+esc(SOC.err)+'</div>';
  if(!SOC.rows) return '<div class="empty">Wird geladen …</div>';
  var up = function(a, b){ return String(a.plan_at || '').localeCompare(String(b.plan_at || '')); }, by = function(l){ return SOC.rows.filter(function(p){ return !p.ad && l.indexOf(p.status) >= 0; }).sort(up); };
  if(!SOC.rows.length) return '<div class="empty">Noch keine Beiträge angelegt.</div>';
  var plan = by(['geplant', 'sendet']), wait = plan.filter(socWait), M = {}, mon = [];
  plan.forEach(function(p){ var k = socD(p.plan_at, {month:'long', year:'numeric'}); if(!M[k]){ M[k] = []; mon.push(k); } M[k].push(p); });
  var G = [['Braucht dich', by(['fehler', 'unklar', 'verpasst', 'teilweise'])]].concat(mon.map(function(k){ return [k, M[k]]; }), [['Entwürfe', by(['entwurf']), 'Noch ohne Termin, geht nicht von selbst raus.'], ['Anzeigen für Meta', SOC.rows.filter(function(p){ return p.ad; }).sort(function(a, b){ return a.id.localeCompare(b.id); }), 'Nicht eingeplant. Die schaltest du selbst im Werbeanzeigenmanager.'], ['Veröffentlicht', by(['fertig']).reverse()]]);
  var nx = plan.filter(function(p){ return p.approved_at; })[0], off = SOC.set && !SOC.set.on;
  var h = '<div class="redpn">'+I('calendar', 18)+'<span>'+(off ? '<b>Automatik ist aus.</b> Es wird gerade nichts gesendet.' : nx ? 'Als Nächstes: <b>'+esc(nx.topic || nx.id)+'</b>, '+esc(socDay(nx.plan_at))+' um '+esc(socTime(nx.plan_at)) : 'Gerade ist kein freigegebener Beitrag eingeplant.')+'</span></div>';
  if(wait.length) h += '<div class="card redpw"><div><b>'+(wait.length === 1 ? 'Ein Beitrag wartet' : wait.length+' Beiträge warten')+' auf deine Freigabe</b><p>Der erste ist für '+esc(socDay(wait[0].plan_at))+' geplant. Ohne Freigabe geht er nicht raus.</p></div><button class="btn pri" data-a="socReview">Durchsehen</button></div>';
  return h + G.filter(function(g){ return g[1].length; }).map(function(g, i){ var w = mon.indexOf(g[0]) >= 0 ? g[1].filter(socWait).length : 0; return '<div class="card redpg"><div class="ch"><h3>'+esc(g[0])+'</h3><span class="tag">'+g[1].length+'</span>'+(g[2] ? '<p>'+g[2]+'</p>' : '')+(w ? '<button class="btn sm" data-a="socMonth" data-m="'+esc(g[0])+'">'+(w === 1 ? 'Einen freigeben' : 'Alle '+w+' freigeben')+'</button>' : '')+'</div>'+g[1].map(socRow).join('')+'</div>'; }).join('');
}
function socDraw(){ if($('#redpc')) $('#redpc').innerHTML = socBody(); }
/* what: ja, nein (Freigabe zurücknehmen), weg (nicht posten). Mitgeschickt wird der Stand, der zu sehen war: hat sich der Beitrag seitdem geändert, lehnt der Server ab. */
async function socSet(list, what){
  var ids = list.map(function(p){ return p.id; });
  if(REMOTE && sb){
    var r = await sb.rpc('social_approve', {p:list.map(function(p){ return {id:p.id, v:p.updated_at}; }), p_do:what});
    if(r.error){ toast('Konnte nicht gespeichert werden: ' + r.error.message); return false; }
    ids = r.data || [];
  }
  list.forEach(function(p){ if(ids.indexOf(p.id) < 0) return; p.approved_at = what === 'ja' ? new Date().toISOString() : null; if(what === 'weg'){ p.status = 'entwurf'; p.plan_at = null; } });
  if(ids.length < list.length || what === 'weg'){ if(REMOTE) await socLoad(); if(ids.length < list.length){ toast('Ein Beitrag hat sich inzwischen geändert. Bitte noch einmal ansehen.'); socDraw(); return false; } }
  socDraw(); return true;
}
function socWaiting(){ return (SOC.rows || []).filter(function(p){ return !p.ad && socWait(p); }).sort(function(a, b){ return String(a.plan_at).localeCompare(String(b.plan_at)); }); }
function socReview(){ var w = socWaiting(); if(w.length) socOpen(w[0].id, w.map(function(p){ return p.id; })); }
function socMonth(k){
  var w = socWaiting().filter(function(p){ return socD(p.plan_at, {month:'long', year:'numeric'}) === k; }); if(!w.length) return;
  confirmBox(w.length === 1 ? 'Beitrag freigeben?' : w.length + ' Beiträge freigeben?', 'Sie erscheinen dann von selbst zum geplanten Termin auf Instagram und Facebook. Bis dahin kannst du jede Freigabe zurücknehmen.', 'Freigeben', async function(){ if(await socSet(w, 'ja')) toast('Freigegeben', 'Rückgängig', function(){ socSet(w, 'nein'); }); });
}
function viewSocial(){
  if(Date.now() - SOC.at > 3e4) setTimeout(socLoad, 0);
  return '<div class="page v3 redp"><div class="ph"><div><h1>Social Media</h1><p>Was wann auf Instagram und Facebook erscheint. Raus geht nur, was du freigegeben hast.</p></div><div class="sp"></div><a class="btn" href="https://www.instagram.com/taptell.de/" target="_blank" rel="noopener">'+I('ext', 14)+'Instagram</a></div><div id="redpc">'+socBody()+'</div></div>';
}
/* Anzeige: jedes Feld so benannt wie im Werbeanzeigenmanager, einzeln kopierbar, Dateien zum Herunterladen */
function socAd(p){
  var a = p.ad, L = [['Primärer Text', p.caption], ['Überschrift', a.titel], ['Beschreibung', a.zeile], ['Website-URL', a.link], ['Call to Action', a.knopf]];
  var D = p.video ? [[p.video, 'Video']] : (p.images || []).map(function(x, i){ return [x.path, i ? 'Story 9:16' : 'Bild 4:5']; });
  return L.map(function(x){ return '<div class="redpa"><small>'+x[0]+'</small><button class="btn ghost sm ic" data-cp="'+x[0]+'" title="Kopieren" aria-label="'+x[0]+' kopieren">'+I('copy', 14)+'</button><p>'+esc(x[1])+'</p></div>'; }).join('')
    + '<div class="redpa"><small>Passt für</small><p>'+esc(a.ziel)+'</p></div><div class="redpf">'+D.map(function(d){ return '<a class="btn sm" href="'+esc(socUrl(d[0]))+'?download='+encodeURIComponent(p.id + '-' + d[0].split('/').pop())+'">'+I('down', 14)+d[1]+'</a>'; }).join('')+'</div>';
}
/* Ein Beitrag im Fenster. Mit q (Liste von Kennungen) blättert dasselbe Fenster nach jeder Entscheidung zum nächsten. */
function socView(p, q){
  var im = p.images || [], at = p.status === 'entwurf' ? null : p.sent_at || p.plan_at, err = Object.keys(p.result || {}).filter(function(c){ return p.result[c] && p.result[c].error; });
  var med = p.video && REMOTE ? '<video src="'+esc(socUrl(p.video))+'" poster="'+esc(socUrl(im[0].path))+'" controls playsinline preload="metadata"></video>' : im.map(function(x){ return '<img src="'+esc(socUrl(x.path))+'" alt="'+esc(x.alt || '')+'">'; }).join('');
  var more = q && q.length > 1, foot = p.status !== 'geplant' ? '<button class="btn" data-copy>'+I('copy', 14)+'Text kopieren</button><button class="btn pri" data-close>Schließen</button>'
    : '<button class="btn ghost redpx0" data-do="weg">Nicht posten</button><span class="sp"></span>' + (socWait(p) ? (more ? '<button class="btn" data-do="skip">Überspringen</button>' : '') + '<button class="btn pri" data-do="ja">'+I('check', 14)+'Freigeben</button>' : '<button class="btn" data-do="nein">Freigabe zurücknehmen</button><button class="btn pri" data-close>Schließen</button>');
  return {title:p.topic || p.id, sub:(more ? (q.indexOf(p.id) + 1)+' von '+q.length+' · ' : '')+(at ? socDay(at).replace(/^./, function(c){ return c.toUpperCase(); })+', '+socTime(at) : p.ad ? 'Anzeige' : 'Noch kein Termin')+' · '+socKind(p), foot:foot,
    body:'<div class="redpo"><div class="redpv'+(im.length > 1 ? ' mehr' : '')+'" tabindex="0" role="group" aria-label="'+esc(socKind(p))+'">'+med+'</div><div class="redpc"><div class="redpm">'+socTag(p)+socIcons(p)+'</div>'
      + err.map(function(c){ return '<p class="hint" style="color:var(--badT)">'+esc((SOC_CH[c] || [c])[0])+': '+esc(String(p.result[c].error))+'</p>'; }).join('')
      + (p.ad ? socAd(p) : '<p class="redpp">'+esc(p.caption)+'</p>')+'</div></div>'};
}
function socOpen(id, q){
  var get = function(x){ return (SOC.rows || []).filter(function(y){ return y.id === x; })[0]; }, p = get(id); if(!p) return;
  var v = socView(p, q);
  modal({title:v.title, size:'mid', sub:v.sub, body:v.body, foot:v.foot, onOpen:function(el, close){
    var next = function(){ var i = q ? q.indexOf(p.id) : -1, n = null; while(q && ++i < q.length && !n){ n = get(q[i]); if(n && !socWait(n)) n = null; } if(!n) return close(); p = n; v = socView(p, q);
      el.querySelector('.modal').setAttribute('aria-label', v.title); el.querySelector('.mh h2').textContent = v.title; el.querySelector('.mh p').textContent = v.sub; el.querySelector('.mb').innerHTML = v.body; el.querySelector('.mb').scrollTop = 0; el.querySelector('.mf').innerHTML = v.foot; bind(); var ok = el.querySelector('[data-do="ja"]'); if(ok) ok.focus({preventScroll:true}); };
    var bind = function(){
      var c = el.querySelector('[data-copy]'); if(c) c.onclick = function(){ copyText(p.caption, 'Text kopiert'); };
      el.querySelectorAll('[data-cp]').forEach(function(b){ b.onclick = function(){ copyText(b.parentNode.querySelector('p').textContent, b.getAttribute('data-cp') + ' kopiert'); }; });
      el.querySelectorAll('[data-do]').forEach(function(b){ b.onclick = async function(){
        var d = b.getAttribute('data-do'), last = p; if(d === 'skip') return next();
        el.querySelectorAll('[data-do]').forEach(function(x){ x.disabled = true; });
        var ok = await socSet([p], d); if(!el.isConnected) return; if(!ok) return close();
        if(d === 'ja' && !(q && q.length > 1)) toast('Freigegeben'); if(d === 'weg') toast('Liegt jetzt bei den Entwürfen'); if(d === 'nein') toast('Freigabe zurückgenommen', 'Rückgängig', function(){ socSet([last], 'ja'); });
        next(); }; });
    }; bind();
  }});
}
