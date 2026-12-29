/* ---------- Besuche der Startseite taptell.de (nur Admin): Einstellungen → Besuche auf taptell.de ----------
   Gezählt wird ohne Cookies über site_track in src/start-neu/skript.js, ausgewertet von site_stats (supabase/startseite-besuche.sql).
   Eigene Geräte zählen nicht (tt-own), ebenso die Vorschau-Links und die Varianten A und B. */
var SITE = {days:30, d:null, busy:false, err:''};
var SITE_SRC = {instagram:['Instagram', 'ig', 'instagram'], facebook:['Facebook', 'fb', 'facebook'], 'meta-anzeige':['Meta-Anzeige', 'meta', 'meta'], 'google-anzeige':['Google-Anzeige', 'gads', 'google'], google:['Google', 'google', 'google'], tiktok:['TikTok', 'tiktok', 'tiktok'], linkedin:['LinkedIn', 'li', 'linkedin'], whatsapp:['WhatsApp', 'wa', 'whatsapp']};
function siteSrc(s){
  var x = SITE_SRC[s]; if(x) return srcIcon({k:x[1], logo:x[2]}) + esc(x[0]);
  return srcIcon(s === 'direkt' ? {k:'direct', ic:I('link', 14)} : s === 'qr-code' ? {k:'qr', ic:I('qr', 14)} : {k:'web', ic:I('globe', 14)}) + esc(s === 'direkt' ? 'Direkt' : s === 'qr-code' ? 'QR-Code' : s);
}
var SITE_DEMO = {days:30, visits:184, before:131, tried:52, steps:{view:184, 'sec:vorteile':139, 'sec:faq':47, 'demo:0':19, 'demo:3':11, sent:6}, devs:{Handy:158, Desktop:23, Tablet:3},
  src:[{s:'instagram', n:112, t:38, o:12, a:4}, {s:'direkt', n:41, t:8, o:4, a:1}, {s:'google', n:22, t:5, o:3, a:1}, {s:'whatsapp', n:9, t:1, o:0, a:0}]};
async function siteLoad(){
  if(SITE.busy) return; SITE.busy = true; var days = SITE.days;
  if(!REMOTE || !sb) SITE.d = SITE_DEMO;
  else{ var r = await sb.rpc('site_stats', {p_days:days}); SITE.err = r.error ? r.error.message : ''; SITE.d = r.error ? null : r.data; }
  SITE.busy = false; if(days !== SITE.days) return siteLoad();
  if($('#sitec')) $('#sitec').innerHTML = siteBody();
}
function siteBody(){
  var h = '<div class="seg" role="group" aria-label="Zeitraum">'+[[7, '7 Tage'], [30, '30 Tage'], [90, '90 Tage']].map(function(x){ return '<button data-a="siteDays" data-v="'+x[0]+'" class="'+(SITE.days === x[0] ? 'on' : '')+'" aria-pressed="'+(SITE.days === x[0])+'">'+x[1]+'</button>'; }).join('')+'</div>', d = SITE.d;
  if(SITE.err) return h + '<p class="hint" style="margin:14px 0 0">Nicht geladen: '+esc(SITE.err)+'</p>';
  if(!d) return h + '<p class="hint" style="margin:14px 0 0">Wird geladen …</p>';
  var v = +d.visits || 0, st = d.steps || {}, diff = v - (+d.before || 0);
  if(!v) return h + '<p class="hint" style="margin:14px 0 0">In diesem Zeitraum war noch niemand da. Deine eigenen Geräte zählen nicht mit.</p>';
  h += '<div class="sitek"><b>'+fmtNum(v)+'</b><span>'+(v === 1 ? 'Besuch' : 'Besuche')+(+d.before ? ', '+(diff ? fmtNum(Math.abs(diff))+(diff > 0 ? ' mehr' : ' weniger')+' als davor' : 'genauso viele wie davor') : '')+'</span></div>';
  var pct = function(n){ return Math.round(100 * n / v); };
  h += '<div class="dist">'+[['Seite geöffnet', v], ['Weiter gescrollt', st['sec:vorteile']], ['Funnel ausprobiert', d.tried], ['Demo-Anfrage geöffnet', st['demo:0']], ['Bis zu den Kontaktdaten', st['demo:3']], ['Demo angefragt', st.sent]].map(function(x){ var n = +x[1] || 0; return '<div class="dr"><div class="top"><span>'+x[0]+'</span><b>'+fmtNum(n)+(x[1] === v && x[0] === 'Seite geöffnet' ? '' : ' · '+pct(n)+' %')+'</b></div><div class="tr"><i style="width:'+Math.min(100, pct(n))+'%"></i></div></div>'; }).join('')+'</div>';
  h += '<h4 class="siteh">Woher sie kommen</h4><table class="sitet"><thead><tr><th>Quelle</th><th>Besuche</th><th>Probiert</th><th>Anfragen</th></tr></thead><tbody>'+(d.src || []).map(function(x){ return '<tr><td><span class="sites">'+siteSrc(String(x.s))+'</span></td><td>'+fmtNum(x.n)+'</td><td>'+fmtNum(x.t)+'</td><td>'+fmtNum(x.a)+'</td></tr>'; }).join('')+'</tbody></table>';
  var dv = d.devs || {}; return h + '<p class="hint" style="margin:12px 0 0">'+pct(+dv.Handy || 0)+' % am Handy. Gezählt ohne Cookies, deine eigenen Geräte zählen nicht mit. Für eigene Links hilft der Zusatz <b>?utm_source=ig</b>, damit Instagram sicher erkannt wird.</p>';
}
function siteCard(){
  if(!SITE.d && !SITE.busy && !SITE.err) setTimeout(siteLoad, 0);
  return '<div class="card"><div class="ch">'+I('chart')+'<h3>Besuche auf taptell.de</h3></div><div class="cb" id="sitec">'+siteBody()+'</div></div>';
}
