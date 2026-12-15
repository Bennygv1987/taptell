/* ================= Fehlerprotokoll (supabase/fehler.sql) =================
   Abstürze im Dashboard landen gesammelt in app_errors und stehen beim Admin unter Einstellungen.
   Übertragen werden nur technische Angaben: Meldung, Codestelle, Ansicht, Version, Browser. Keine Eingaben, keine Kontakte. */
var ERR = {seen:{}, n:0, off:false, list:null};
var APP_V = (/a-([0-9a-f]{12})\.js/.exec((document.currentScript && document.currentScript.src) || '') || [])[1] || 'lokal';
function errClean(s, n){ return String(s || '').replace(/[^\s@"'<>(]+@[^\s@"'<>)]+\.[a-z]{2,}/gi, '…@…').replace(/([?#&](?:access_token|refresh_token|token|code|apikey)=)[^&\s"')]+/gi, '$1…').replace(/eyJ[\w-]+\.[\w.-]+/g, '…').slice(0, n); }
/* Netzabbrüche, Browser-Erweiterungen und harmlose Meldungen nicht melden */
function errSkip(msg, stack){ return !msg || /^Script error\.?$|ResizeObserver loop|AbortError|aborted|Failed to fetch|Load failed|NetworkError|network request failed|statement timeout/i.test(msg) || /(chrome|moz|safari(-web)?)-extension:\/\//.test(stack || ''); }
function errReport(msg, stack){
  msg = errClean(msg, 300); stack = errClean(stack, 1500);
  var key = msg + '|' + stack.split('\n').slice(0, 3).join('|');
  if(!REMOTE || !sb || !S.user || ERR.off || ERR.seen[key] || ERR.n >= 10 || errSkip(msg, stack)) return;
  ERR.seen[key] = 1; ERR.n++;
  try{ sb.rpc('report_error', {p_message:msg, p_stack:stack, p_view:S.view || '', p_version:APP_V, p_browser:navigator.userAgent.slice(0, 200)}).then(function(r){ if(r && r.error) ERR.off = true; }, function(){}); }catch(e){}
}
window.addEventListener('error', function(e){ if(e.error || e.message) errReport((e.error && e.error.message) || e.message, (e.error && e.error.stack) || (e.filename + ':' + e.lineno + ':' + e.colno)); });
window.addEventListener('unhandledrejection', function(e){ var r = e.reason; errReport((r && r.message) || String(r || ''), r && r.stack); });
async function errLoad(){
  if(!REMOTE || !sb || !realAdmin()) return;
  var r = await sb.from('app_errors').select('*').is('resolved_at', null).order('last_at', {ascending:false}).limit(30);
  ERR.list = r.error ? null : r.data || [];
  var b = $('.nav[data-v="settings"]'), c = b && b.querySelector('.ct'); if(b && errCount()){ if(!c){ c = document.createElement('span'); c.className = 'ct'; b.appendChild(c); } c.textContent = errCount(); }
  if(S.view === 'settings' && $('#errc')) $('#errc').innerHTML = errBody();
}
function errCount(){ return ERR.list ? ERR.list.length : 0; }
function errBrowser(ua){ ua = ua || ''; return (/Edg\//.test(ua) ? 'Edge' : /Firefox/.test(ua) ? 'Firefox' : /Chrome|CriOS/.test(ua) ? 'Chrome' : /Safari/.test(ua) ? 'Safari' : 'Browser') + (/iPhone|iPad/.test(ua) ? ' · iPhone/iPad' : /Android/.test(ua) ? ' · Android' : /Mac/.test(ua) ? ' · Mac' : /Windows/.test(ua) ? ' · Windows' : ''); }
function errBody(){
  var VN = {home:'Übersicht', funnels:'Funnels', contacts:'Kontakte', feedback:'Feedback', analytics:'Analytics', customers:'Kunden', settings:'Einstellungen', editor:'Editor'};
  if(!errCount()) return '<p class="hint" style="margin:0">Keine offenen Fehler. Stürzt bei dir oder einem Kunden etwas ab, steht es hier.</p>';
  return ERR.list.map(function(x){ return '<details class="erri"><summary><b>'+esc(x.message)+'</b><small>'+esc([VN[x.view] || x.view, x.role === 'admin' ? 'Admin' : 'Kunde', errBrowser(x.browser), x.count > 1 ? x.count + '-mal' : '', fmtRel(Date.parse(x.last_at))].filter(Boolean).join(' · '))+'</small></summary><pre>'+esc(x.stack || '')+'\nVersion '+esc(x.version || '')+'</pre><div><button class="btn sm" data-a="errCopy" data-id="'+x.id+'">'+I('copy', 13)+'Kopieren</button><button class="btn sm" data-a="errDone" data-id="'+x.id+'">'+I('check', 13)+'Erledigt</button></div></details>'; }).join('');
}
function errCard(){ return ERR.list ? '<div class="card"><div class="ch">'+I('shield')+'<h3>Fehlerprotokoll</h3></div><div class="cb" id="errc">'+errBody()+'</div></div>' : ''; }
async function errDone(id){
  var r = await sb.from('app_errors').update({resolved_at:new Date().toISOString()}).eq('id', id); if(r.error) return toast('Nicht gespeichert: ' + r.error.message);
  ERR.list = ERR.list.filter(function(x){ return String(x.id) !== String(id); }); render();
}
