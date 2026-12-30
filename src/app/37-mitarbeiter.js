/* ---------- Mitarbeiter eines Kunden ----------
   Nur zum Zuweisen von Anfragen, keine Logins. Liste in c.data.team = [{id, n, pic, k}] (pic: 128 px als Data-URL; k: 'a' nur Anfragen, 'b' nur Bewerbungen, fehlt = beides),
   gepflegt vom Admin (Kundenfenster → Team) oder vom Kunden selbst (set_client_team in supabase/mitarbeiter.sql).
   Zuständig ist l.assignee = id. Wer nicht mehr in der Liste steht, gilt als nicht zugewiesen; der Verlauf behält den Namen.
   Zur Auswahl stehen immer nur teamFor(l); wer schon zuständig ist, bleibt es auch, wenn k später geändert wird (gleich in lead_link_team und lead-notify). */
function teamOf(c){ return ((c && c.data) || {}).team || []; }
function mayWho(m, kind){ return !m.k || m.k === (kind === 'bewerbung' ? 'b' : 'a'); }
function teamFor(l){ return teamOf(leadClient(l)).filter(function(m){ return mayWho(m, leadKind(l)) || m.id === l.assignee; }); }
function leadClient(l){ var f = getF(l.funnelId); return f && f.clientId ? clientById(f.clientId) : null; }
function whoOf(l){ return l.assignee ? teamOf(leadClient(l)).filter(function(m){ return m.id === l.assignee; })[0] || null : null; }
function memAv(m){ return m.pic ? '<span class="avc pic" style="background-image:url(&quot;'+esc(m.pic)+'&quot;)"></span>' : '<span class="avc ba">'+avSvg('initials', m.n)+'</span>'; }
function hasTeam(ls){ return ls.some(function(l){ return !isFb(l) && teamFor(l).length; }); }
/* Rundes Bild in Listen; ohne Mitarbeiter beim Kunden bleibt der Platz leer */
function asPick(l){
  if(isFb(l) || !stageOn() || !teamFor(l).length) return '';
  var m = whoOf(l), t = m ? 'Zuständig: ' + m.n : 'Noch niemand zuständig';
  return '<button type="button" class="asb'+(m ? '' : ' no')+'" data-a="aspick" data-id="'+l.id+'" aria-haspopup="menu" aria-expanded="false" title="'+esc(t)+'" aria-label="'+esc(t)+', ändern">'+(m ? memAv(m) : I('plus', 14))+'</button>';
}
function asHtml(l){
  if(!stageOn()) return '';
  var c = leadClient(l), T = teamFor(l), m = whoOf(l); if(!c) return '';
  return '<h3>Zuständig</h3>'+(T.length
    ? '<div class="chips-l asl">'+T.map(function(x){ var on = m && m.id === x.id; return '<button type="button" class="chip'+(on ? ' on' : '')+'" aria-pressed="'+!!on+'" data-who="'+esc(x.id)+'">'+memAv(x)+esc(x.n)+'</button>'; }).join('')+'<button type="button" class="btn ghost sm" data-team>Verwalten</button></div>'
    : teamOf(c).length ? '<p class="stxp">Für '+(isBw(l) ? 'Bewerbungen' : 'Anfragen')+' ist noch niemand ausgewählt.</p><button type="button" class="btn sm" data-team>Mitarbeiter verwalten</button>'
    : '<p class="stxp">Lege Mitarbeiter an, dann sieht jeder, wer sich kümmert.</p><button type="button" class="btn sm" data-team>'+I('plus', 13)+'Mitarbeiter anlegen</button>');
}
function whoSet(l, id){ id = id || ''; if((l.assignee || '') === id) return; l.assignee = id; var m = whoOf(l); histAdd(l, {a:m ? m.n : ''}); S.ldDirty = true; save(); }
function asPaint(l){ $$('[data-a="aspick"]').forEach(function(b){ if(b.getAttribute('data-id') !== l.id) return; var t = document.createElement('div'); t.innerHTML = asPick(l); if(t.firstChild) b.replaceWith(t.firstChild); }); }
function asItems(T, now){ return '<div class="ddh">Wer kümmert sich?</div>'+T.map(function(m){ return '<button role="menuitemradio" aria-checked="'+(m.id === now)+'" data-v="'+esc(m.id)+'">'+memAv(m)+esc(m.n)+(m.id === now ? I('check', 14) : '')+'</button>'; }).join('')+(now !== null ? '<hr><button role="menuitem" data-v="">Niemand</button>' : ''); }
function asMenu(btn){
  var l = db.leads.filter(function(x){ return x.id === btn.getAttribute('data-id'); })[0], c = l && leadClient(l); if(!c) return;
  var T = teamFor(l), m = whoOf(l), i = m ? T.indexOf(m) : 0;
  ddMenu(btn, asItems(T, m ? m.id : null)+(m ? '' : '<hr>')+'<button role="menuitem" data-v="!team">Mitarbeiter verwalten</button>', i, function(v){
    if(v === '!team') return teamModal(c, render);
    whoSet(l, v); asPaint(l);
    var nb = $$('[data-a="aspick"]').filter(function(b){ return b.getAttribute('data-id') === l.id; })[0]; if(nb) nb.focus({preventScroll:true});
  });
}
/* Mehrere auf einmal: nur wenn alle zum selben Kunden gehören */
function bulkTeam(c){ var ls = db.leads.filter(function(l){ return S.csel[l.id]; }); return teamOf(c).filter(function(m){ return ls.every(function(l){ return mayWho(m, leadKind(l)); }); }); }
function bulkClient(){ var ls = db.leads.filter(function(l){ return S.csel[l.id]; }), c = ls[0] && leadClient(ls[0]); return c && bulkTeam(c).length && ls.every(function(l){ return leadClient(l) === c && !isFb(l); }) ? c : null; }
function bulkWho(btn){
  var c = bulkClient(); if(!c) return;
  ddMenu(btn, asItems(bulkTeam(c), ''), 0, function(v){ var n = 0; db.leads.forEach(function(l){ if(S.csel[l.id]){ whoSet(l, v); n++; } }); S.csel = {}; render(); toast(n + (n === 1 ? ' Anfrage' : ' Anfragen') + (v ? ' zugewiesen' : ' ohne Zuständigen')); });
}
function whoSelect(){
  var by = {}, L = []; scopedFunnels().forEach(function(f){ var c = f.clientId && clientById(f.clientId); if(c && !by[c.id]){ by[c.id] = 1; L = L.concat(teamOf(c).filter(function(m){ return mayWho(m, S.view === 'bewerber' ? 'bewerbung' : 'anfrage') || kindLeads().some(function(l){ return l.assignee === m.id; }); })); } });
  var cur = S.cf.who || 'all'; if(!L.length || !stageOn()){ S.cf.who = 'all'; return ''; }
  if(cur !== 'all' && cur !== 'none' && !L.some(function(m){ return m.id === cur; })) S.cf.who = cur = 'all';
  return '<select class="inp" id="cwhof" aria-label="Zuständig"><option value="all">Alle Mitarbeiter</option><option value="none"'+(cur === 'none' ? ' selected' : '')+'>Noch niemand zuständig</option>'+L.map(function(m){ return '<option value="'+esc(m.id)+'"'+(cur === m.id ? ' selected' : '')+'>'+esc(m.n)+'</option>'; }).join('')+'</select>';
}
function whoOk(l){ var w = S.cf.who || 'all'; return w === 'all' || (w === 'none' ? !whoOf(l) : l.assignee === w); }

/* ---------- Anlegen und pflegen ---------- */
async function teamSave(c, T){
  if(REMOTE && !realAdmin()){ var r = await sb.rpc('set_client_team', {p_team:T}); if(r.error) throw r.error; }
  c.data = Object.assign({}, c.data || {}, {team:T});
  if(REMOTE && !realAdmin()){ if(SNAP.clients) SNAP.clients[c.id] = JSON.stringify(clientToRow(c)); } else save();
}
/* Auswahl je Mitarbeiter nur, wenn der Kunde beides hat: Anfragen und Bewerbungen */
function teamBoth(c){ var K = db.funnels.filter(function(f){ return f.clientId === c.id; }).map(fKind); return K.indexOf('bewerbung') >= 0 && K.some(function(k){ return k !== 'bewerbung' && k !== 'feedback'; }); }
function teamHtml(c){
  var both = teamBoth(c), sel = function(m){ return both || m.k ? '<select class="inp" data-tm-k aria-label="Zuständig für, '+esc(m.n)+'">'+[['', 'Anfragen und Bewerbungen'], ['a', 'Nur Anfragen'], ['b', 'Nur Bewerbungen']].map(function(x){ return '<option value="'+x[0]+'"'+((m.k || '') === x[0] ? ' selected' : '')+'>'+x[1]+'</option>'; }).join('')+'</select>' : ''; };
  return '<div data-tm-box>'+teamOf(c).map(function(m){ return '<div class="crow tmr" data-tm="'+esc(m.id)+'"><label class="tmp" title="Bild ändern">'+memAv(m)+'<input type="file" accept="image/*" data-tm-pic aria-label="Bild von '+esc(m.n)+' ändern"></label><input class="inp" data-tm-n maxlength="60" value="'+esc(m.n)+'" aria-label="Name">'+sel(m)+(m.pic ? '<button type="button" class="btn ghost sm" data-tm-nopic>Bild entfernen</button>' : '')+'<button type="button" class="btn ghost sm ic" data-tm-del title="Mitarbeiter entfernen" aria-label="'+esc(m.n)+' entfernen">'+I('trash', 13)+'</button></div>'; }).join('')
    + '<form class="tma" data-tm-add><input class="inp" maxlength="60" placeholder="Vor- und Nachname" aria-label="Name des neuen Mitarbeiters" autocomplete="off"><button class="btn">'+I('plus', 14)+'Hinzufügen</button></form><p class="hint">Mitarbeiter bekommen keinen Login. '+(both ? 'Zuständig ist immer nur eine Person, hier legst du fest, wer wofür zur Auswahl steht.' : 'Ihnen lassen sich nur Anfragen zuweisen.')+' Für ein Foto auf das runde Bild klicken.</p></div>';
}
function teamWire(el, c, done){
  var put = async function(T, focus){
    try{ await teamSave(c, T); }catch(err){ toast(/set_client_team|schema cache/i.test(err.message || '') ? 'Datenbank-Update fehlt: supabase/mitarbeiter.sql ausführen.' : 'Nicht gespeichert: ' + (err.message || err)); }
    var b = el.querySelector('[data-tm-box]'); if(b){ var t = document.createElement('div'); t.innerHTML = teamHtml(c); b.replaceWith(t.firstChild); if(focus){ var i = el.querySelector('[data-tm-add] input'); if(i) i.focus(); } }
    if(done) done();
  };
  var edit = function(x, fn){ var id = x.closest('[data-tm]').getAttribute('data-tm'); put(teamOf(c).map(function(m){ return m.id === id ? fn(Object.assign({}, m)) : m; })); };
  el.addEventListener('submit', function(e){
    if(!e.target.hasAttribute('data-tm-add')) return; e.preventDefault();
    var i = e.target.querySelector('input'), v = i.value.trim(); if(!v) return i.focus();
    if(teamOf(c).length >= 50) return toast('Mehr als 50 Mitarbeiter gehen nicht.');
    put(teamOf(c).concat([{id:uid(), n:v}]), true);
  });
  el.addEventListener('change', function(e){
    var x = e.target;
    if(x.hasAttribute('data-tm-n')){ var v = x.value.trim(); if(!v){ x.value = x.defaultValue; return; } edit(x, function(m){ m.n = v; return m; }); }
    if(x.hasAttribute('data-tm-k')){ var kv = x.value; edit(x, function(m){ if(kv) m.k = kv; else delete m.k; return m; }); }
    if(x.hasAttribute('data-tm-pic') && x.files[0]) readAvatar(x.files[0], function(src){ edit(x, function(m){ m.pic = src; return m; }); }, 128);
  });
  el.addEventListener('click', function(e){
    var x = e.target.closest('[data-tm-nopic]'); if(x) return edit(x, function(m){ delete m.pic; return m; });
    x = e.target.closest('[data-tm-del]'); if(!x) return;
    var id = x.closest('[data-tm]').getAttribute('data-tm'), n = db.leads.filter(function(l){ return l.assignee === id; }).length, go1 = function(){ put(teamOf(c).filter(function(m){ return m.id !== id; })); };
    if(n) confirmBox('Mitarbeiter entfernen?', (n === 1 ? 'Eine Anfrage ist' : n + ' Anfragen sind') + ' danach niemandem zugewiesen.', 'Entfernen', go1, true); else go1();
  });
}
function teamModal(c, after){
  modal({title:'Mitarbeiter', sub:c.name, body:teamHtml(c), foot:'<span style="flex:1"></span><button class="btn pri" data-close>Fertig</button>', onClose:after, onOpen:function(el){ teamWire(el, c); if(!teamOf(c).length) setTimeout(function(){ var i = el.querySelector('[data-tm-add] input'); if(i) i.focus(); }, 30); }});
}
