/* ---------- views: settings ---------- */
/* Startseite taptell.de: „Neu“ (ruhig, echte Funnels auf Handys) oder die bisherigen Varianten A und B.
   Gespeichert in app_settings.landing; die Edge-Funktion api/home.js liefert unter taptell.de/ die gewählte Variante aus.
   Eigene Headline und Subheadline: app_settings.landingHero, h1/lead für A und B, h1n/leadn für „Neu“, leer = Text der Seite. */
var LANDINGS = {neu:['Neu', 'Ruhig, mit echten Funnels auf Handys.', 'index-neu.html'], a:['Variante A', 'Bisherige Seite, Headline zentriert.', 'index.html'], b:['Variante B', 'Bisherige Seite, Headline links.', 'index-b.html']};
function landingV(v){ return LANDINGS[v] ? v : 'a'; }
function landingCard(){
  var hero = db.landingHero || {}, cur = landingV(db.landing), neu = cur === 'neu', kh = neu ? 'h1n' : 'h1', kl = neu ? 'leadn' : 'lead', base = ((CONFIG && CONFIG.publicUrl) || 'https://taptell.de').replace(/\/$/, ''), ids = Object.keys(LANDINGS);
  return '<div class="card"><div class="ch">'+I('globe')+'<h3>Startseite taptell.de</h3></div><div class="cb"><p class="hint" style="margin:0 0 12px">Welche Startseite Besucher unter taptell.de sehen. Du kannst jederzeit wechseln, nach spätestens einer Minute ist es live.</p>'
    + '<div class="modes" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">'+ids.map(function(k){ return '<button class="mode'+(cur===k?' on':'')+'" data-a="landing" data-v="'+k+'" aria-pressed="'+(cur===k)+'"><b>'+LANDINGS[k][0]+(cur===k?' · aktiv':'')+'</b><span>'+LANDINGS[k][1]+'</span></button>'; }).join('')+'</div>'
    + '<div class="fld" style="margin-top:16px"><label>Headline</label><input class="inp" data-lhero="'+kh+'" maxlength="90" value="'+esc(hero[kh] || '')+'" placeholder="'+(neu ? 'Dein Kunde tippt. Du bekommst die Anfrage.' : 'Instant Data. Made Simple.')+'"></div>'
    + '<div class="fld"><label>Subheadline</label><textarea class="inp" data-lhero="'+kl+'" maxlength="320" rows="3" placeholder="Leer lassen für den Standardtext der Startseite">'+esc(hero[kl] || '')+'</textarea></div>'
    + '<p class="hint" style="margin:-4px 0 0">'+(neu ? 'Gilt nur für „Neu“, die Texte von A und B bleiben gespeichert.' : 'Gilt für A und B, „Neu“ hat eigene Texte.')+' Alles nach dem ersten Punkt kommt '+(neu ? '' : 'in Variante B ')+'in die zweite Zeile. Eigene Stelle: einen Strich | setzen.</p>'
    + '<div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">'+ids.map(function(k){ return '<a class="btn sm" href="'+esc(base)+'/landing/'+LANDINGS[k][2]+'" target="_blank" rel="noopener">'+I('ext',13)+'Vorschau '+LANDINGS[k][0].replace('Variante ', '')+'</a>'; }).join('')+'</div></div></div>';
}
function viewSettings(){
  var b = db.brand;
  var h = '<div class="page v3 set"><div class="ph"><div><h1>Einstellungen</h1><p>Brand-Kit, Integrationen und Datenverwaltung.</p></div></div><div class="setgrid">';
  h += '<div class="card"><div class="ch">'+I('palette')+'<h3>Brand-Kit</h3></div><div class="cb"><p class="hint" style="margin:0 0 14px">Standard-Design für neue Funnels. Mit einem Klick auf bestehende Funnels übertragbar.</p>'
    + '<div class="row2"><div class="fld"><label>Primärfarbe</label>'+colorField('brand','primary',b.primary)+'</div><div class="fld"><label>Hintergrund</label>'+colorField('brand','bg',b.bg)+'</div></div>'
    + '<div class="row2"><div class="fld"><label>Schrift</label>'+fontSelect('brand','font',b.font)+'</div><div class="fld"><label>Überschriften</label>'+fontSelect('brand','headingFont',b.headingFont)+'</div></div>'
    + '<div class="fld"><label>Logo-Text</label><input class="inp" data-brand="logoText" value="'+esc(b.logoText)+'" placeholder="Dein Firmenname"></div>'
    + '<div class="fld"><label>Ecken-Radius</label><div class="rng"><input type="range" aria-label="Ecken-Radius" min="0" max="28" data-brand="radius" data-num value="'+b.radius+'"><span>'+b.radius+'px</span></div></div>'
    + '<button class="btn" data-a="brandApply">'+I('refresh')+'Auf alle Funnels anwenden</button></div></div>';
  h += '<div class="card"><div class="ch">'+I('zap')+'<h3>Integrationen</h3></div><div class="cb">'
    + '<div class="fld"><label>Standard-Webhook für neue Funnels</label><input class="inp" data-def="webhook" value="'+esc(db.defaults.webhook||'')+'" placeholder="https://hook.eu1.make.com/…"></div>'
    + '<p class="hint" style="margin-top:-6px">Neue Funnels senden jede Anfrage zusätzlich als JSON per POST an diese Adresse, z. B. an Make, Zapier oder n8n.</p>'
    + '<p class="hint" style="margin:0">Anfragen aus veröffentlichten Funnels landen immer auch hier im Dashboard. Der Webhook kommt dazu, falls du sie woanders weiterverarbeitest. Für bestehende Funnels stellst du ihn unter Automationen ein.</p></div></div>';
  if(isAdmin()) h += designCard() + loginCard() + accentCard();
  if(isAdmin()) h += landingCard() + siteCard();
  if(isAdmin()) h += backupCard() + errCard();
  h += '<div class="card"><div class="ch">'+I('images')+'<h3>Mediathek</h3></div><div class="cb"><button class="btn" data-a="manageMedia">Bilder verwalten</button></div></div>';
  h += listsCard();
  if(!REMOTE) h += '<div class="card"><div class="ch">'+I('file')+'<h3>Daten exportieren</h3></div><div class="cb"><p class="hint" style="margin:0 0 12px">Alle Daten aus diesem Browser (Funnels, Anfragen, Brand-Kit) als JSON.</p><button class="btn" data-a="exportAll">'+I('copy')+'Daten kopieren</button></div></div>';
  h += '<div class="card"><div class="ch">'+I('upload')+'<h3>'+(REMOTE ? 'Funnel importieren' : 'Daten importieren')+'</h3></div><div class="cb"><textarea class="inp" id="impj" aria-label="JSON" placeholder="'+(REMOTE ? 'Funnel-JSON' : 'Backup- oder Funnel-JSON')+' hier einfügen …" style="min-height:80px;font-family:ui-monospace,monospace;font-size:var(--fs-12)"></textarea><div style="margin-top:10px"><button class="btn" data-a="importJ">Importieren</button></div></div></div>';
  return h + '</div></div>';
}
/* Schnellfarben: jede gewählte Farbe landet in der Palette des Kunden (ohne Kunde: im Funnel) und steht in allen Farbfeldern bereit */
function swHost(){ var f = typeof F === 'function' ? F() : null; if(!f) return null; var c = f.clientId && clientById(f.clientId); if(c){ c.data = c.data || {}; return {o:c.data, who:c.name}; } f.theme = f.theme || {}; return {o:f.theme, who:''}; }
function swList(){ var h = swHost(); return h ? (h.o.swatches || []) : []; }
function swNorm(v){ v = String(v || '').trim().toLowerCase(); if(/^#[0-9a-f]{3}$/.test(v)) v = '#' + v[1]+v[1]+v[2]+v[2]+v[3]+v[3]; return /^#[0-9a-f]{6}$/.test(v) ? v : ''; }
function swAdd(v){
  var c = swNorm(v), h = swHost(); if(!c || !h) return;
  var t = (F().theme || {}), brand = [t.primary, t.primaryText, t.bg, t.surface, t.text, t.muted].map(swNorm);
  if(brand.indexOf(c) >= 0) return; /* Markenfarben stehen ohnehin vorne */
  var l = (h.o.swatches || []).filter(function(x){ return x !== c; }); l.unshift(c); h.o.swatches = l.slice(0, 14); save(); swRefresh();
}
function swHtml(cur){
  var f = typeof F === 'function' ? F() : null; if(!f) return '';
  var t = f.theme || {}, seen = {}, out = [];
  [[t.primary,'Markenfarbe'],[t.text,'Text'],[t.surface,'Flächen'],[t.bg,'Hintergrund']].forEach(function(x){ var c = swNorm(x[0]); if(c && !seen[c]){ seen[c] = 1; out.push([c, x[1], 1]); } });
  swList().forEach(function(c){ if(!seen[c]){ seen[c] = 1; out.push([c, c, 0]); } });
  var cv = swNorm(cur);
  return out.map(function(x, i){ return (i && x[2] === 0 && out[i-1][2] === 1 ? '<i></i>' : '') + '<button type="button" class="sw'+(x[0] === cv ? ' on' : '')+'" data-a="swPick" data-c="'+x[0]+'" style="--c:'+x[0]+'" title="'+esc(x[1])+'" aria-label="Farbe '+esc(x[1])+'"></button>'; }).join('');
}
function swRefresh(){ document.querySelectorAll('.swr').forEach(function(r){ var w = r.closest('.colw'), tx = w && w.querySelector('input[type=text]'); r.innerHTML = swHtml(tx ? tx.value : ''); }); }
function colAlpha(v){ var m = String(v || '').match(/rgba\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*,\s*([\d.]+)\s*\)/); if(m) return Math.round(Math.max(0, Math.min(1, +m[1])) * 100); var h = String(v || '').match(/^#[0-9a-f]{6}([0-9a-f]{2})$/i); return h ? Math.round(parseInt(h[1], 16) / 2.55) : 100; }
function colMix(hex, a){ hex = toHex(hex || '#000000'); if(a >= 100) return hex; var n = parseInt(hex.slice(1), 16); return 'rgba('+(n>>16&255)+','+(n>>8&255)+','+(n&255)+','+(Math.round(a)/100)+')'; }
function colorField(scope, k, v){ var al = colAlpha(v); return '<div class="colw"><div class="colr"><input type="color" aria-label="Farbe wählen" data-'+scope+'="'+k+'" value="'+esc(toHex(v||'#ffffff'))+'"><input type="text" aria-label="Farbwert" data-'+scope+'="'+k+'" value="'+esc(v)+'"></div><span class="alw" title="Deckkraft"><input type="range" class="alpha" min="0" max="100" step="1" value="'+al+'" data-alpha style="--c:'+esc(toHex(v||'#ffffff'))+'" aria-label="Deckkraft"><b>'+al+'%</b></span><div class="swr">'+swHtml(v)+'</div></div>'; }
/* Deckkraft-Regler und Farbwähler arbeiten zusammen: unter 100 % wird rgba() gespeichert */
document.addEventListener('input', function(e){
  var el = e.target; if(!el.closest) return; var w = el.closest('.colw') || el.closest('.colr'); if(!w) return;
  var tx = w.querySelector('input[type=text]'), cp = w.querySelector('input[type=color]'), al = w.querySelector('[data-alpha]'); if(!tx || !al) return;
  if(el === al){ e.stopPropagation(); var a = +al.value; al.nextElementSibling.textContent = a + '%'; tx.value = colMix(cp.value, a); tx.dispatchEvent(new Event('input', {bubbles:true})); return; }
  if(el === cp && +al.value < 100){ e.stopPropagation(); al.style.setProperty('--c', cp.value); tx.value = colMix(cp.value, +al.value); tx.dispatchEvent(new Event('input', {bubbles:true})); return; }
  if(el === cp) al.style.setProperty('--c', cp.value);
  if(el === tx){ var na = colAlpha(tx.value); if(+al.value !== na){ al.value = na; al.nextElementSibling.textContent = na + '%'; } }
}, true);
function fontSelect(scope, k, v, allowEmpty){
  var groups = {sans:'Sans Serif', serif:'Serif', display:'Display & Handschrift'}, F_ = db.fonts || {google:[], uploaded:[]};
  var opt = function(n){ return '<option value="'+esc(n)+'"'+(n===v?' selected':'')+' style="font-family:'+esc(FP.fontStack(n))+'">'+esc(n)+'</option>'; };
  var h = allowEmpty ? '<option value=""'+(!v?' selected':'')+'>Wie im Theme</option>' : '';
  Object.keys(groups).forEach(function(g){ h += '<optgroup label="'+groups[g]+'">' + FP.FONTS.filter(function(n){ return FP.FONT_META[n][0] === g; }).map(opt).join('') + '</optgroup>'; });
  var ex = F_.google || [], up = (F_.uploaded || []).filter(function(x){ return !x.css; }).map(function(x){ return x.name; }).filter(function(n, i, a){ return a.indexOf(n) === i && !FP.FONT_ALIAS[n]; });
  h += '<optgroup label="Lizenz-Schriften (Upload oder Adobe Fonts)">' + Object.keys(FP.FONT_ALIAS).map(opt).join('') + '</optgroup>';
  if(ex.length) h += '<optgroup label="Weitere Google Fonts">' + ex.map(opt).join('') + '</optgroup>';
  if(up.length) h += '<optgroup label="Eigene Schriften">' + up.map(opt).join('') + '</optgroup>';
  h += '<optgroup label="System">' + opt('System') + '</optgroup>';
  if(v && FP.FONTS.indexOf(v) < 0 && ex.indexOf(v) < 0 && up.indexOf(v) < 0 && v !== 'System' && !FP.FONT_ALIAS[v]) h += opt(v);
  return '<select class="inp fontsel" data-'+scope+'="'+k+'" style="font-family:'+esc(FP.fontStack(v||'Inter'))+'">'+h+'</select>';
}
function toHex(v){ v = String(v||''); if(/^#[0-9a-f]{6}$/i.test(v)) return v; if(/^#[0-9a-f]{3}$/i.test(v)) return '#'+v[1]+v[1]+v[2]+v[2]+v[3]+v[3]; var m = v.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/); if(m) return '#'+[m[1],m[2],m[3]].map(function(x){ return (+x).toString(16).padStart(2,'0'); }).join(''); return '#000000'; }

