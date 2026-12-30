/* ---------- Design „Klassisch“ und „Neu“ ----------
   app_settings.design = {me, mini, login}: me = neues Design für den Admin und alle Kunden (Standard an), mini = schmales Menü, nur beim Admin.
   „Neu“ ist nur eine Schicht aus src/app-neu.css, eingeschaltet über die Klasse ttn am <html>. Ohne Klasse bleibt alles klassisch.
   Der Browser merkt sich den Stand (tt-neu), damit beim Laden nichts umspringt: '1' Neu, '2' Neu mit schmalem Menü, '0' Klassisch. Der Marktplatz (src/markt/) richtet sich danach. */
function dsCfg(){ return db.design || {}; }
function dsOn(){ return dsCfg().me !== false; }
function dsApply(){
  var on = dsOn(), mini = on && fxSelf() && !!dsCfg().mini, r = document.documentElement;
  r.classList.toggle('ttn', on); r.classList.toggle('ttn-mini', mini);
  if(lgOk(dsCfg().login)) lgStore(dsCfg().login);
  try{ if(on) localStorage.setItem('tt-neu', mini ? '2' : '1'); else localStorage.setItem('tt-neu', '0'); }catch(e){}
}
function dsSet(k, v){ db.design = Object.assign({}, db.design || {}); db.design[k] = v; save(true); render(); }
function designCard(){
  var on = dsCfg().me !== false, sk = function(neu){
    var f = function(x, y, w, h, c, r){ return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(r || 2)+'" fill="var(--'+c+')"/>'; };
    return '<svg viewBox="0 0 160 84" aria-hidden="true">' + f(0, 0, 160, 84, neu ? 'n50' : 'n100', 1) + (neu ? f(34, 0, 126, 84, 'card', 1) : f(0, 0, 34, 84, 'card', 1))
      + f(6, 8, 20, 5, 'n300') + f(6, 22, 22, 7, neu ? 'n200' : 'brandP') + f(6, 33, 18, 5, 'n200') + f(6, 42, 20, 5, 'n200')
      + (neu ? f(44, 12, 14, 8, 'ink') + f(76, 12, 14, 8, 'ink') + f(108, 12, 14, 8, 'ink') : f(42, 8, 34, 20, 'brandS', 4) + f(80, 8, 34, 20, 'card', 4) + f(118, 8, 34, 20, 'card', 4))
      + (neu ? '' : f(42, 34, 110, 44, 'card', 4)) + [40, 52, 64].map(function(y){ return f(48, y, 6, 6, 'brandP', 3) + f(58, y + 1, 40, 4, 'n300') + f(130, y + 1, 16, 4, neu ? 'n300' : 'mintP'); }).join('') + '</svg>';
  };
  var tg = function(k, t, s){ return '<label class="tgl crow fxr"><span style="flex:1;min-width:0"><b>'+t+'</b><span class="sub" style="display:block">'+s+'</span></span><input type="checkbox" data-dsgn="'+k+'"'+(dsCfg()[k] ? ' checked' : '')+'><span class="sw"></span></label>'; };
  return '<div class="card"><div class="ch">'+I('monitor')+'<h3>Design</h3></div><div class="cb"><div class="dsw" role="radiogroup" aria-label="Design">'
    + [[false, 'Klassisch'], [true, 'Neu']].map(function(x){ return '<button type="button" role="radio" aria-checked="'+(on === x[0])+'" class="'+(on === x[0] ? 'on' : '')+'" data-a="dsPick" data-v="'+(x[0] ? 1 : 0)+'">'+sk(x[0])+x[1]+'</button>'; }).join('')
    + '</div><p class="hint">Gilt für dich und alle Kundenlogins. Du kannst jederzeit zurück, Daten ändern sich dabei nicht.</p>'
    + (on ? '<div class="fxl">'+tg('mini', 'Schmales Menü', 'Links stehen nur die Symbole. Gilt nur für dich.')+'</div>' : '')+'</div></div>';
}
document.addEventListener('change', function(e){ var k = e.target.getAttribute && e.target.getAttribute('data-dsgn'); if(k) dsSet(k, e.target.checked); });

/* Spaltennamen an die Zellen schreiben: am Handy zeigt das neue Design Tabellen als beschriftete Werte statt breiter Spalten */
function tabLabels(root){
  root.querySelectorAll('table.t').forEach(function(t){
    var th = [].map.call(t.querySelectorAll('thead th'), function(x){ return x.textContent.trim(); });
    t.querySelectorAll('tbody tr').forEach(function(r){ [].forEach.call(r.children, function(c, i){ if(!c.hasAttribute('colspan')) c.setAttribute('data-l', th[i] || ''); }); });
  });
}

/* Funnelbuilder am Handy: Leiste unten, die beiden Seitenleisten öffnen sich als Blatt */
function edMob(){ return '<nav class="emob" aria-label="Bearbeiten">'+[['elements', 'plus', 'Elemente'], ['pages', 'file', 'Seiten'], ['r', 'settings', 'Einstellungen']].map(function(x){ return '<button type="button" data-a="edSheet" data-v="'+x[0]+'" aria-pressed="false">'+I(x[1], 18)+x[2]+'</button>'; }).join('')+'<button type="button" data-a="versions">'+I('history', 18)+'Versionen</button></nav>'; }
function edSheet(v){
  var ed = $('.ed'); if(!ed) return;
  var cur = ed.getAttribute('data-sh') || ''; if(v === cur) v = '';
  ed.setAttribute('data-sh', v); ed.classList.toggle('sh-l', v === 'elements' || v === 'pages'); ed.classList.toggle('sh-r', v === 'r');
  ed.querySelectorAll('.emob button').forEach(function(b){ var o = b.getAttribute('data-v') === v; b.classList.toggle('on', o); b.setAttribute('aria-pressed', o); });
  if(v === 'elements' || v === 'pages'){ if(S.ltab !== v){ S.ltab = v; renderLeft(); } }
}
/* Tipp auf die Vorschau, ein Element oder eine Seite schließt das Blatt, damit man das Ergebnis sieht */
document.addEventListener('click', function(e){
  var ed = e.target.closest && e.target.closest('.ed[data-sh]:not([data-sh=""])'); if(!ed) return;
  if(e.target.closest('.canvas') || e.target.closest('.lp [data-a="addLib"], .lp [data-a="page"]') && !e.target.closest('.ibtn')) setTimeout(function(){ edSheet(''); }, 0);
});

/* Portal im Design „Neu“: offizielles Logo aus dem Funnel des Kunden, sonst sein Bild aus dem Kundenfenster (oft nur ein Listenbild), sonst Initialen.
   Breite Logos enthalten den Namen meist schon, dann steht er nur noch für Vorlese-Programme da. */
var LG_R = {};
function clientLogo(c){
  var fs = db.funnels.filter(function(f){ return f.clientId === c.id && (f.theme || {}).logoImg; }), f = fs.filter(function(x){ return x.status === 'live'; })[0] || fs[0];
  return f ? f.theme.logoImg : c.logo || '';
}
function brandNeu(c){
  var src = clientLogo(c), ini = String(c.name || '?').trim().split(/\s+/).slice(0, 2).map(function(w){ return w[0]; }).join('').toUpperCase();
  if(LG_R[src] === 0) src = '';
  return '<div class="brand cbr'+(src && LG_R[src] > 1.9 ? ' wide' : '')+'">'+(src ? '<span class="cbl"><img data-clg src="'+esc(src)+'" alt=""></span>' : '<span class="cbl in" aria-hidden="true">'+esc(ini)+'</span>')+'<b>'+esc(c.name)+'</b></div>';
}
['load', 'error'].forEach(function(ev){ document.addEventListener(ev, function(e){
  var g = e.target; if(!g || !g.hasAttribute || !g.hasAttribute('data-clg')) return;
  var src = g.getAttribute('src'), old = LG_R[src], r = LG_R[src] = ev === 'load' && g.naturalHeight ? g.naturalWidth / g.naturalHeight : 0, b = g.closest('.cbr');
  if(!r){ if(old !== 0 && S.user && S.view !== 'editor') render(); } else if(b) b.classList.toggle('wide', r > 1.9);
}, true); });
