/* ================= Betrieb (supabase/sicherheit.sql) =================
   Papierkorb für Eingänge (30 Tage), Störungsmeldungen und tägliches Backup. Alles nur für den Admin. */

/* ---- Papierkorb ----
   Gelöscht wird wie bisher über die Liste (syncTable löscht die Zeile). Die Datenbank legt den Eingang dabei selbst in den
   Papierkorb. Zurück geht es nur über lead_restore: Ein einfaches Wiedereinfügen wäre für sie ein neuer Eingang mit allen Mails. */
var TRASH_DAYS = 30;
function toTrash(ls){
  var ids = {}; ls.forEach(function(l){ ids[l.id] = 1; delete S.csel[l.id]; });
  db.leads = db.leads.filter(function(x){ return !ids[x.id]; });
  if(!REMOTE) db.leadTrash = ls.map(function(l){ return {at:Date.now(), l:l}; }).concat(leadTrashLocal());
}
function leadTrashLocal(){ return (db.leadTrash || []).filter(function(x){ return Date.now() - x.at < TRASH_DAYS * 864e5; }); }
function trashLeads(ls){
  if(!ls.length) return;
  if(STALE) return toast('Einen Moment, die Daten werden gerade aktualisiert');
  toTrash(ls); save();
  toast(ls.length === 1 ? kindWord(ls[0]) + ' ist im Papierkorb' : ls.length + ' Einträge sind im Papierkorb', 'Rückgängig', function(){ untrash(ls.map(function(l){ return l.id; }), ls); });
}
function kindWord(l){ return {feedback:'Feedback', bewerbung:'Bewerbung', bericht:'Bericht'}[leadKind(l)] || 'Anfrage'; }
function syncIdle(){ return new Promise(function(res){ var n = 0, t = setInterval(function(){ if(!syncing || ++n > 150){ clearInterval(t); res(); } }, 100); }); }
/* known: noch vorhandene Einträge (Rückgängig direkt nach dem Löschen) */
async function untrash(ids, known){
  var back = [];
  if(!REMOTE){
    back = leadTrashLocal().filter(function(x){ return ids.indexOf(x.l.id) >= 0; }).map(function(x){ return x.l; });
    db.leadTrash = leadTrashLocal().filter(function(x){ return ids.indexOf(x.l.id) < 0; });
  } else {
    if(syncing) await syncIdle();
    /* Löschung noch nicht gespeichert: einfach wieder aufnehmen */
    var open = (known || []).filter(function(l){ return SNAP.leads[l.id]; }), rest = ids.filter(function(id){ return !open.some(function(l){ return l.id === id; }); });
    back = open;
    if(rest.length){
      var r = await sb.rpc('lead_restore', {p_ids:rest});
      if(r.error){ toast('Nicht wiederhergestellt: ' + r.error.message); return false; }
      (r.data || []).forEach(function(x){ var l = rowToLead(x); SNAP.leads[l.id] = JSON.stringify(leadToRow(l)); back.push(l); });
    }
  }
  back = back.filter(function(l){ return !db.leads.some(function(x){ return x.id === l.id; }); });
  if(!back.length){ toast('Nichts gefunden, vielleicht schon wiederhergestellt'); return false; }
  db.leads = back.concat(db.leads).sort(function(a, b){ return b.createdAt - a.createdAt; });
  save(); if(!$('.drw')) render(); else S.ldDirty = true;
  toast(back.length === 1 ? kindWord(back[0]) + ' ist wiederhergestellt' : back.length + ' Einträge sind wiederhergestellt');
  return true;
}
function leadTrashBtn(){ return isAdmin() ? '<button class="btn ic" data-a="leadTrash" title="Papierkorb" aria-label="Papierkorb">'+I('trash')+'</button>' : ''; }
function leadTrashModal(){
  if(!isAdmin()) return;
  var rows = null, err = '';
  var body = function(){
    if(err) return '<div class="empty trash-empty">'+I('trash', 20)+'<b>Papierkorb nicht erreichbar</b><span>'+esc(err)+'</span></div>';
    if(!rows) return '<div class="empty trash-empty">Lädt …</div>';
    if(!rows.length) return '<div class="empty trash-empty">'+I('trash', 20)+'<b>Der Papierkorb ist leer</b><span>Gelöschte Anfragen, Bewerbungen und Feedbacks bleiben hier '+TRASH_DAYS+' Tage.</span></div>';
    return '<p class="hint" style="margin:0 0 12px">Nach '+TRASH_DAYS+' Tagen werden Einträge von selbst endgültig gelöscht. Beim Wiederherstellen gehen keine Mails raus. Kunden sehen den Papierkorb nicht.</p><div class="trash-list">'
      + rows.map(function(x){ var left = Math.max(0, Math.ceil(TRASH_DAYS - (Date.now() - x.at) / 864e5)); return '<div class="trash-row"><div class="tr-nm"><b>'+leadNameH(x.l)+'</b><span>'+esc([kindWord(x.l), x.l.funnelName].filter(Boolean).join(' · '))+' · gelöscht '+fmtRel(x.at)+' · noch '+left+(left === 1 ? ' Tag' : ' Tage')+'</span></div><button class="btn sm" data-restore="'+esc(x.l.id)+'">'+I('undo', 13)+'Wiederherstellen</button><button class="btn sm ghost danger ic" data-purge="'+esc(x.l.id)+'" title="Endgültig löschen" aria-label="Endgültig löschen">'+I('trash', 13)+'</button></div>'; }).join('')+'</div>';
  };
  modal({title:'Papierkorb', sub:'Gelöschte Anfragen, Bewerbungen und Feedbacks', size:'mid', body:body(),
    foot:'<button class="btn danger" data-empty disabled>'+I('trash', 14)+'Papierkorb leeren</button><span style="flex:1"></span><button class="btn" data-close>Schließen</button>',
    onOpen:function(el){
      var draw = function(){ el.querySelector('.mb').innerHTML = body(); el.querySelector('[data-empty]').disabled = !(rows && rows.length); };
      var purge = async function(list){
        if(REMOTE){
          var files = []; list.forEach(function(x){ (x.l.fields || []).forEach(function(f){ if(f.file) files.push(f.file); }); });
          if(files.length){ var s = await sb.storage.from('lead-files').remove(files); if(s.error) return toast('Dateien nicht gelöscht: ' + s.error.message); }
          var r = await sb.from('lead_trash').delete().in('id', list.map(function(x){ return x.l.id; })); if(r.error) return toast('Nicht gelöscht: ' + r.error.message);
        } else { db.leadTrash = leadTrashLocal().filter(function(x){ return !list.some(function(y){ return y.l.id === x.l.id; }); }); save(); }
        rows = rows.filter(function(x){ return list.indexOf(x) < 0; }); draw(); toast('Endgültig gelöscht');
      };
      el.addEventListener('click', async function(e){
        var r = e.target.closest('[data-restore]'), p = e.target.closest('[data-purge]'), em = e.target.closest('[data-empty]');
        if(r){ r.disabled = true; var id = r.getAttribute('data-restore'); if(await untrash([id])){ rows = rows.filter(function(x){ return x.l.id !== id; }); draw(); } else r.disabled = false; }
        else if(p || (em && !em.disabled)){ var list = p ? rows.filter(function(x){ return x.l.id === p.getAttribute('data-purge'); }) : rows.slice();
          confirmBox(p ? 'Endgültig löschen?' : 'Papierkorb leeren?', (list.length === 1 ? 'Der Eintrag wird' : list.length + ' Einträge werden') + ' samt Dateien gelöscht. Das lässt sich nicht rückgängig machen.', 'Endgültig löschen', function(){ purge(list); }, true); }
      });
      (async function(){
        if(!REMOTE){ rows = leadTrashLocal(); return draw(); }
        if(saveT) save(true); if(syncing) await syncIdle(); /* gerade Gelöschtes soll schon drin sein */
        var r = await sb.from('lead_trash').select('id,lead,deleted_at').order('deleted_at', {ascending:false}).limit(500);
        if(r.error) err = r.error.message; else rows = r.data.map(function(x){ return {at:Date.parse(x.deleted_at), l:rowToLead(x.lead)}; });
        if(el.isConnected) draw();
      })();
    }});
}

/* ---- Störungen und Backup ---- */
var BTR = {alerts:[], runs:null, at:0, busy:false};
async function betriebLoad(){
  if(!REMOTE || !sb || !realAdmin()) return;
  BTR.at = Date.now(); wwtLoad();
  var q = await Promise.all([sb.from('admin_alerts').select('*').is('resolved_at', null).order('last_at', {ascending:false}).limit(20), sb.from('backup_runs').select('*').order('started_at', {ascending:false}).limit(20)]);
  var old = BTR.alerts.map(function(a){ return a.id + ':' + a.count; }).join();
  BTR.alerts = q[0].error ? [] : q[0].data || []; BTR.runs = q[1].error ? null : q[1].data || [];
  if(BTR.alerts.map(function(a){ return a.id + ':' + a.count; }).join() !== old){ LIVE.dirty = true; livePaint(); }
  if($('#bkc')) $('#bkc').innerHTML = backupBody();
}
function alertsHtml(){
  if(!REMOTE) wwtDemo();
  if(!isAdmin() || !BTR.alerts.length) return '';
  return '<section class="alrt card" aria-label="Störungen">' + BTR.alerts.slice(0, 3).map(function(a){
    var why = String(a.body || '').split('\n').filter(function(x){ return !/^Eingang: /.test(x) || !a.lead_id; });
    var ad = wwtOk() && (/^besuche:(.+)/.exec(a.key || '') || [])[1]; /* Werbe-Wächter: erledigt wird mit einem Grund */
    var l = a.lead_id && db.leads.filter(function(x){ return x.id === a.lead_id; })[0];
    return '<div class="alri"><span class="hic">'+I('info', 18)+'</span><div><b>'+esc(a.title)+(l ? ' · '+leadNameH(l) : '')+'</b><small>'+esc(why.join(' · '))+'</small><small>'+(a.count > 1 ? a.count + '-mal, zuletzt ' : '')+fmtRel(Date.parse(a.last_at))+'</small></div><span class="alrb">'+(l ? '<button class="btn sm" data-a="lead" data-id="'+esc(l.id)+'">Öffnen</button>' : '')+(ad && getF(ad) ? '<button class="btn sm" data-a="wwt" data-id="'+esc(ad)+'">Grund angeben</button>' : '<button class="btn sm" data-a="alertDone" data-id="'+a.id+'">'+I('check', 13)+'Erledigt</button>')+'</span></div>'; }).join('')
    + (BTR.alerts.length > 3 ? '<p class="hint">und '+(BTR.alerts.length - 3)+' weitere</p>' : '') + '</section>';
}
async function alertDone(id){
  if(REMOTE){ var r = await sb.from('admin_alerts').update({resolved_at:new Date().toISOString()}).eq('id', id); if(r.error) return toast('Nicht gespeichert: ' + r.error.message); }
  $$('.ldrp').forEach(function(x){ if(x.dataset.al === String(id)) x.remove(); });
  BTR.alerts = BTR.alerts.filter(function(a){ return String(a.id) !== String(id); }); render();
}
function backupBody(){
  var rs = BTR.runs || [], ok = rs.filter(function(r){ return r.ok; }), last = ok[0], run = rs[0] && rs[0].ok === null, bad = rs[0] && rs[0].ok === false;
  var h = '<p class="hint" style="margin:0 0 12px">Jede Nacht sichert TapTell Funnels, Kunden, Anfragen und Einstellungen, 14 Tage lang. Klappt es nicht, bekommst du eine Mitteilung. Lade ab und zu einen Stand herunter: Die Sicherungen liegen beim selben Anbieter wie die Datenbank. Bilder, Lebensläufe und Logins sind nicht enthalten.</p>';
  h += '<div class="bkst"><span class="hic t-'+(bad || !last ? 'apri' : 'mint')+'">'+I(bad || !last ? 'info' : 'check', 18)+'</span><div><b>'+(run ? 'Backup läuft …' : last ? 'Letztes Backup '+fmtRel(Date.parse(last.finished_at)) : 'Noch kein Backup')+'</b><small>'+(last ? fmtDT(Date.parse(last.finished_at))+' · '+fmtNum(+last.n_rows)+' Datensätze · '+fmtSize(+last.bytes) : 'Das erste läuft heute Nacht.')+(bad ? ' · Letzter Versuch: '+esc(rs[0].error || 'fehlgeschlagen') : '')+'</small></div></div>';
  return h + '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn" data-a="backupNow"'+(run || BTR.busy ? ' disabled' : '')+'>'+I('refresh')+'Jetzt sichern</button><button class="btn" data-a="backupGet"'+(last && !BTR.busy ? '' : ' disabled')+'>'+I('down')+'Herunterladen</button></div>';
}
function backupCard(){ return BTR.runs ? '<div class="card"><div class="ch">'+I('shield')+'<h3>Backup</h3></div><div class="cb" id="bkc">'+backupBody()+'</div></div>' : ''; }
async function backupNow(){
  var r = await sb.rpc('backup_now'); if(r.error) return toast('Nicht gestartet: ' + r.error.message);
  var id = r.data, n = 0; await betriebLoad();
  var t = setInterval(async function(){
    if(!S.user || ++n > 60) return clearInterval(t);
    await betriebLoad(); var x = (BTR.runs || []).filter(function(y){ return !id || y.id === id; })[0];
    if(x && x.ok !== null){ clearInterval(t); toast(x.ok ? 'Backup ist fertig' : 'Backup fehlgeschlagen: ' + (x.error || '')); }
  }, 4000);
}
/* Eine Datei je Tabelle; hintereinandergehängte .gz-Dateien sind zusammen wieder eine gültige .gz-Datei */
async function backupGet(){
  var last = (BTR.runs || []).filter(function(r){ return r.ok; })[0]; if(!last || BTR.busy) return;
  BTR.busy = true; if($('#bkc')) $('#bkc').innerHTML = backupBody();
  try{
    var ls = await sb.storage.from('backups').list(last.folder, {limit:1000}); if(ls.error) throw ls.error;
    if(!(ls.data || []).length) throw new Error('Keine Dateien gefunden');
    var parts = await Promise.all(ls.data.map(async function(f){ var r = await sb.storage.from('backups').download(last.folder + '/' + f.name); if(r.error) throw r.error; return r.data; }));
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(parts, {type:'application/gzip'})); a.download = 'taptell-backup-' + last.folder.slice(0, 10) + '.jsonl.gz';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(a.href); }, 60000);
    toast('Backup geladen. Es enthält Kontaktdaten, also sicher aufbewahren.');
  }catch(e){ toast('Nicht geladen: ' + (e.message || e)); }
  BTR.busy = false; if($('#bkc')) $('#bkc').innerHTML = backupBody();
}
