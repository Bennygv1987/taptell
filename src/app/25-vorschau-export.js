/* ---- fonts ---- */
var fontsLoaded = {};
function ensureFonts(){
  FP.FONTS.concat((db.fonts && db.fonts.google) || []).forEach(function(n){ if(fontsLoaded[n]) return; fontsLoaded[n] = 1; var u = FP.fontLink(n); if(!u) return; var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = u; document.head.appendChild(l); });
  injectUploaded();
}
/* Hinweis, wenn eine Lizenz-Schrift gewählt ist, aber noch keine Quelle da ist */
function licFontHint(t){
  var used = [t.font, t.headingFont].filter(function(n){ return n && FP.FONT_ALIAS[n]; }); if(!used.length) return '';
  var up = (db.fonts && db.fonts.uploaded) || [], kit = up.some(function(x){ return x.kit; });
  return used.filter(function(n, i, a){ return a.indexOf(n) === i; }).map(function(n){
    var faces = up.filter(function(x){ return x.name === n && x.data; }).map(function(x){ return (+x.weight || 400) + (x.style === 'italic' ? 'i' : ''); });
    return faces.length ? '<div class="hint">'+esc(n)+': eigene Dateien, Schnitte '+faces.join(' · ')+'</div>'
      : kit ? '<div class="hint">'+esc(n)+' kommt aus deinem Adobe-Fonts-Projekt. Die Schrift muss dort enthalten und deine Domain freigegeben sein.</div>'
      : '<div class="callout" style="margin:8px 0">'+I('info')+'<div><b>'+esc(n)+'</b> ist lizenzpflichtig. Lade deine Schriftdateien hoch (z. B. Regular und Bold als WOFF2, mehrere auf einmal) oder verbinde Adobe Fonts. Bis dahin erscheint eine Ersatzschrift.</div></div>';
  }).join('');
}
function injectUploaded(){ var st = document.getElementById('fs-uf'); if(!st){ st = document.createElement('style'); st.id = 'fs-uf'; document.head.appendChild(st); } st.textContent = FP.fontFaceCss((db.fonts && db.fonts.uploaded) || []); }

/* ---- preview ---- */
function trackEvent(f, t, d){
  if(t === 'ux') return; /* Feld- und Antwort-Punkte nur im Live-Funnel (Smart Analytics) */
  var st = f.stats, k = dayKey(Date.now()); st.daily[k] = st.daily[k] || {v:0, l:0};
  if(t === 'view'){ st.views++; st.daily[k].v++; }
  else if(t === 'start') st.starts++;
  else if(t === 'page'){ st.pages[d.pageId] = (st.pages[d.pageId]||0) + 1; }
  else if(t === 'complete'){ st.completes++; st.daily[k].l++; }
  else if(t === 'click'){ st.clicks = st.clicks || {}; var ck = (d.pageId || '') + '\u0001' + JSON.stringify({l:d.label || '', u:d.url || ''}); st.clicks[ck] = (st.clicks[ck] || 0) + 1; }
  save();
}
function openPreview(f, startIdx){
  var dev = S.device === 'desk' ? 'desk' : 'mobile';
  var w = document.createElement('div'); w.className = 'pvw';
  var build = function(){
    w.innerHTML = '<div class="pbar"><b style="margin-right:8px">'+esc(f.name)+'</b><div class="seg"><button class="'+(dev==='mobile'?'on':'')+'" data-pd="mobile">'+I('mobile',14)+'</button><button class="'+(dev==='desk'?'on':'')+'" data-pd="desk">'+I('monitor',14)+'</button></div><button class="btn sm" data-prs>'+I('refresh',14)+'Neu starten</button><button class="btn sm" data-pcl>'+I('x',14)+'Schließen</button></div>'
      + '<div '+phoneAttrs(dev==='desk')+'><div class="notch"></div><div class="scr" data-fp-scroll style="background:'+esc(FP.baseBg(f))+'"><div class="sbar" style="color:'+esc(FP.isDlg(f) ? '#1d1729' : f.theme.text)+';background:'+esc(FP.baseBg(f))+'"><span>9:41</span><i></i></div><div class="fp-host" id="pvhost"></div></div></div>'
      + '<div class="note">Testmodus · Eingaben landen als „Test“ in deinen Anfragen · Videos werden nur im veröffentlichten Funnel abgespielt</div>';
    var host = w.querySelector('#pvhost');
    /* Vorschau einer ausgeblendeten Seite: nur hier einblenden, sonst ließe sie sich nicht ansehen */
    var sp = startIdx ? f.pages[startIdx] : null, pf = sp && sp.hidden ? Object.assign({}, f, {pages:f.pages.map(function(p){ return p === sp ? Object.assign({}, p, {hidden:false}) : p; })}) : f;
    if(pf !== f) toast('„'+sp.name+'“ ist ausgeblendet – Besucher sehen diese Seite nicht');
    /* Ab einer späteren Seite getestet: für die übersprungenen Seiten Beispielantworten einsetzen */
    var inst = FP.mount(host, pf, {answers:sp ? FP.sampleAnswers(f, null, startIdx) : null, scrollEl: w.querySelector('.scr'), consentPreview:FP.consentOn(f), ccContainer:w.querySelector('.phone'), onEvent:function(t, d){ if(isAdmin()) trackEvent(f, t, d); },
      onSubmit:function(lead){ if(!isAdmin()){ toast('Vorschau – es wurde nichts gespeichert'); return; } db.leads.unshift(Object.assign({id:uid(), funnelId:f.id, funnelName:f.name, createdAt:Date.now(), status:'neu', notes:'', test:true}, lead)); save(); toast('Testanfrage gespeichert'); },
      onUrl:function(u){ toast('Link: ' + u); }});
    if(sp) inst.goTo(sp.id);
    w.querySelector('[data-prs]').onclick = function(){ startIdx = 0; build(); };
    w.querySelector('[data-pcl]').onclick = close;
    $$('[data-pd]', w).forEach(function(b){ b.onclick = function(){ dev = b.getAttribute('data-pd'); build(); }; });
  };
  var close = function(){ w.remove(); document.removeEventListener('keydown', onk); if(S.view !== 'editor') render(); };
  var onk = function(e){ if(e.key === 'Escape') close(); };
  document.addEventListener('keydown', onk);
  document.body.appendChild(w); build();
}

/* ---- publish / export ---- */
function exportHtml(f){
  /* Empfänger, Zugriffsschlüssel und interne Notizen (settings.automation) gehören nie in eine öffentliche Datei */
  var xs = Object.assign({}, f.settings); delete xs.automation; delete xs.dlgAi; /* ohne Server keine KI-Antworten */
  var data = JSON.stringify({id:f.id, name:f.name, theme:f.theme, settings:xs, pages:f.pages}).replace(/</g,'\\u003c').split(String.fromCharCode(8232)).join('\\u2028').split(String.fromCharCode(8233)).join('\\u2029');
  var css = $('#player-css').textContent, js = $('#player-js').textContent, s = f.settings || {};
  var up = (db.fonts && db.fonts.uploaded) || [], used = FP.usedFonts(f);
  /* Export läuft auf fremdem Hosting: Schriften über die volle Proxy-Adresse, nicht direkt bei Google */
  var fb = FP.FONT_BASE; FP.FONT_BASE = 'https://taptell.de/gf';
  var fontLinks = used.filter(function(n){ return !up.some(function(x){ return x.name === n; }); }).map(function(n){ var u = FP.fontLink(n); return u ? '<link rel="stylesheet" href="'+u+'">' : ''; }).join('\n');
  css = FP.fontFaceCss(up.filter(function(x){ return x.css || used.indexOf(x.name) >= 0; })) + '\n' + css;
  FP.FONT_BASE = fb;
  /* Meta-Pixel: immer erst nach Einwilligung in Marketing (mit Pixel-ID ist das Cookie-Banner automatisch aktiv) */
  var pixel = s.pixel ? '<script>window.__ttPixel=function(){if(window.fbq)return;!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,"script","https://connect.facebook.net/en_US/fbevents.js");fbq("init","'+String(s.pixel).replace(/[^0-9]/g,'')+'");fbq("track","PageView");};'+'<\/script>' : '';
  var init = 'var F=' + data + ';\n'
    + 'var W=F.settings.webhook||"";\n'
    + 'var Q={};try{new URLSearchParams(location.search).forEach(function(v,k){Q[k]=v;});}catch(e){}\n'
    + 'function send(type,payload){if(!W)return;try{fetch(W,{method:"POST",headers:{"Content-Type":"text/plain;charset=UTF-8"},body:JSON.stringify(Object.assign({type:type,funnelId:F.id,funnel:F.name,ts:new Date().toISOString(),url:location.href,utm:Q},payload||{}))}).catch(function(){});}catch(e){}}\n'
    + 'FP.mount(document.getElementById("funnel"),F,{live:true,history:true,\n'
    + ' onConsent:function(v){if(v&&v.mkt){if(window.fbq)fbq("consent","grant");else if(window.__ttPixel)window.__ttPixel();}else if(window.fbq){fbq("consent","revoke");FP.dropFb();}},\n'
    + ' onSubmit:function(lead){if(FP.consentOn(F))lead.consent=FP.getConsent(F);if(lead.onepage){if(W){try{fetch(W,{method:"POST",headers:{"Content-Type":"text/plain;charset=UTF-8"},body:JSON.stringify(lead.onepage)}).catch(function(){});}catch(e){}}}else send("lead",{lead:lead});if(window.fbq&&FP.allowed(F,"mkt"))fbq("track","Lead",{value:lead.total||0,currency:F.settings.currency||"EUR"});if(F.settings.redirect)setTimeout(function(){location.href=F.settings.redirect;},1200);},\n'
    + ' onEvent:function(t,d){if(t!=="ux"&&F.settings.trackEvents)send("event",{event:t,data:d});}\n'
    + '});';
  return '<!DOCTYPE html>\n<html lang="de">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n<title>' + esc(f.name) + '</title>\n<meta name="theme-color" content="' + esc(f.theme.bg) + '">\n' + fontLinks + '\n'
    + '<style>html,body{margin:0;min-height:100%;background:' + esc(f.theme.bg) + '}html{-webkit-text-size-adjust:100%;overscroll-behavior-y:none}#funnel{min-height:100vh;min-height:100dvh;display:flex;flex-direction:column;max-width:560px;margin:0 auto;padding-top:env(safe-area-inset-top)}#funnel>.fp{flex:1}\n' + css + '</style>\n' + pixel + '\n</head>\n<body>\n<div id="funnel"></div>\n<script>\n' + js + '\n<\/script>\n<script>\n' + init + '\n<\/script>\n</body>\n</html>';
}
