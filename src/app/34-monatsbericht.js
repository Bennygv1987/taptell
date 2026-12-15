/* ================= Monatsbericht je Kunde =================
   Einstellung in clients.data.report = {on, to}. Versand am 1. des Monats über lead-notify (supabase/monatsbericht.sql).
   Zahlen und Mail kommen aus supabase/functions/_shared/report.mjs (hier TTReport), Vorschau und Versand sind also gleich. */
function reportFor(c, month){
  var fs = db.funnels.filter(function(f){ return f.clientId === c.id && f.shared; }), ids = fs.map(function(f){ return f.id; });
  var ls = db.leads.filter(function(l){ return ids.indexOf(l.funnelId) >= 0; }).map(function(l){ return {funnel_id:l.funnelId, created_at:new Date(l.createdAt).toISOString(), data:{fields:l.fields || [], test:l.test}}; });
  return TTReport.reportMail({client:c.name, data:TTReport.reportData({funnels:fs, leads:ls, month:month}), url:'https://taptell.de/app'});
}
function reportTab(c){
  var r = (c.data && c.data.report) || {}, now = TTReport.monthKey(Date.now()), last = TTReport.monthBefore(now), M = reportFor(c, last), cur = false;
  if(M.empty){ M = reportFor(c, now); cur = true; }
  return '<label class="tgl"><span>Monatsbericht per E-Mail senden</span><input type="checkbox" data-rep-on'+(r.on ? ' checked' : '')+'><span class="sw"></span></label>'
    + '<p class="hint" style="margin:0 0 14px">Am 1. des Monats: Anfragen, Bewertungen, Lob und Kritik aus allen freigeschalteten Funnels. Ohne Eingänge wird nichts verschickt.</p>'
    + '<div class="fld"><label>Empfänger</label><input class="inp" data-rep-to type="text" inputmode="email" autocapitalize="none" value="'+esc(r.to || '')+'" placeholder="'+esc(c.contact || 'info@kunde.de')+'"><div class="hint">'+(c.contact ? 'Leer lassen für '+esc(c.contact)+'.' : 'Mehrere Adressen mit Komma trennen.')+'</div></div>'
    + (M.empty ? '<div class="emptyp" style="padding:18px">'+I('mail', 18)+'<div>Noch keine Eingänge für eine Vorschau.</div></div>'
      : '<div class="dsec">Vorschau '+esc(TTReport.monthName(cur ? now : last))+(cur ? ' (läuft noch)' : '')+'</div><iframe class="repf" sandbox="" title="Vorschau des Monatsberichts"></iframe>'
        + (REMOTE ? '<button class="btn sm" data-rep-test="'+(cur ? now : last)+'" style="margin-top:10px">'+I('send', 13)+'Testmail an mich</button>' : ''));
}
function reportMount(el, c){ var fr = el.querySelector('.repf'); if(!fr) return; var now = TTReport.monthKey(Date.now()), M = reportFor(c, TTReport.monthBefore(now)); if(M.empty) M = reportFor(c, now); fr.srcdoc = M.html; }
function reportSet(c, k, v){ c.data = c.data || {}; c.data.report = Object.assign({}, c.data.report); c.data.report[k] = v; save(); }
async function reportTest(c, month, btn){
  btn.disabled = true;
  var r = await sb.functions.invoke('lead-notify', {body:{action:'report-test', client_id:c.id, month:month}}), err = r.error || (r.data && r.data.error);
  btn.disabled = false; toast(err ? 'Testmail nicht gesendet: ' + (err.message || err) : 'Testmail ist unterwegs');
}
