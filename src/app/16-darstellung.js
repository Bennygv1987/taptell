/* ---------- Darstellung: zuschaltbare Effekte ----------
   Admin: eigene Ansicht in app_settings.fx (Meine Daten). Kunde: c.data.fx, gesetzt vom Admin (Kunden → Dashboard)
   oder vom Kunden selbst (Meine Daten, über set_client_fx in supabase/darstellung.sql). Nicht gesetzt = Standard aus FX. */
var FX = [
  ['kpi', 'Kennzahlen mit Glanz', 'Zahlen bekommen beim Laden einen Lichtstreif, Kurven zeichnen sich ein.', true],
  ['live', 'Live-Puls', 'Neue Eingänge gleiten mit kurzem Leuchten in die Liste, Zahlen springen sichtbar hoch.', true],
  ['ring', 'Score-Ring', 'Im Anfragen-Fenster füllt sich der Anfragen-Score als leuchtender Ring.', true],
  ['glass', 'Glas-Oberflächen', 'Seitenleiste und Karten werden milchig durchscheinend, mit Farbnebel dahinter.', false],
  ['accent', 'Farbe des Kunden', 'Das Dashboard übernimmt die Hauptfarbe aus den Funnels des Kunden.', false],
  ['hover', 'Vorschau beim Überfahren', 'Mit der Maus über einem Kontakt erscheint eine kleine Karte mit den wichtigsten Angaben.', true],
  ['done', '„Alles erledigt“-Moment', 'Ist nichts mehr offen, zeichnet sich ein Häkchen mit sanftem Leuchten.', true],
  ['day', 'Tageszeit-Stimmung', 'Hinter der Begrüßung liegt ein Farbschimmer, der sich mit der Tageszeit ändert.', false]
];
var LIVE_NEW = {};
function fxSelf(){ return isAdmin() && !S.as; }
function fxClient(){ var id = myClientId() || ((!isAdmin() && (db.clients || [])[0]) || {}).id; return id ? clientById(id) : null; }
function fxOwn(){ if(fxSelf()) return db.fx || {}; var c = fxClient(); return (c && c.data && c.data.fx) || {}; }
function fxVal(o, k){ var d = FX.filter(function(x){ return x[0] === k; })[0]; return o && typeof o[k] === 'boolean' ? o[k] : !!(d && d[3]); }
function fxOn(k){ return fxVal(fxOwn(), k); }

/* Hauptfarbe eines Kunden: häufigste Funnel-Farbe, nur wenn sie als Akzent taugt (nicht zu hell, nicht grau) */
function clientColor(cid){
  if(!cid || cid === '-') return '';
  var n = {}; db.funnels.forEach(function(f){ var p = f.clientId === cid && f.theme && f.theme.primary; if(/^#[0-9a-f]{6}$/i.test(p || '')) n[p.toLowerCase()] = (n[p.toLowerCase()] || 0) + 1; });
  var best = Object.keys(n).sort(function(a, b){ return n[b] - n[a]; }).filter(function(h){
    var r = parseInt(h.slice(1, 3), 16) / 255, g = parseInt(h.slice(3, 5), 16) / 255, b = parseInt(h.slice(5, 7), 16) / 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = .2126 * r + .7152 * g + .0722 * b;
    return l > .06 && l < .62 && (mx - mn) > .12;
  })[0];
  return best || '';
}
function fxApply(){
  var r = document.documentElement;
  FX.forEach(function(x){ r.classList.toggle('ttfx-' + x[0], fxOn(x[0])); });
  var hr = new Date().getHours(); r.setAttribute('data-tod', hr < 5 ? 'n' : hr < 11 ? 'm' : hr < 17 ? 'd' : hr < 22 ? 'e' : 'n');
  var col = fxOn('accent') ? clientColor(fxSelf() ? scopeId() : myClientId() || (fxClient() || {}).id) : '';
  if(col){ r.setAttribute('data-accent', ''); r.style.setProperty('--bc', col); }
  else applyAccent(db.accent);
}

/* Schalter-Liste, wiederverwendet in „Meine Daten“ und im Kundenfenster */
function fxPanel(o, attr){ attr = attr || 'data-fx';
  return '<div class="fxl">' + FX.map(function(x){
    return '<label class="tgl crow fxr"><span style="flex:1;min-width:0"><b>'+x[1]+'</b><span class="sub" style="display:block">'+x[2]+'</span></span><input type="checkbox" '+attr+'="'+x[0]+'"'+(fxVal(o, x[0]) ? ' checked' : '')+'><span class="sw"></span></label>';
  }).join('') + '</div>';
}
/* Speichern für den Admin selbst oder den eigenen Betrieb (Kunde) */
async function fxSaveOwn(k, on){
  if(fxSelf()){ db.fx = Object.assign({}, db.fx || {}); db.fx[k] = on; save(); fxApply(); return; }
  var c = fxClient(); if(!c) throw new Error('Kein Kunde');
  var nx = Object.assign({}, (c.data && c.data.fx) || {}); nx[k] = on;
  if(REMOTE){ var r = await sb.rpc('set_client_fx', {p_fx:nx}); if(r.error) throw r.error; }
  c.data = Object.assign({}, c.data || {}, {fx:nx});
  if(REMOTE && SNAP.clients) SNAP.clients[c.id] = JSON.stringify(clientToRow(c)); else if(!REMOTE) save();
  fxApply();
}

/* 3: Score-Ring im Lead-Fenster */
function scoreRing(s){
  if(!s) return '';
  var R = 34, C = 2 * Math.PI * R, id = 'sr' + (++baN);
  return '<div class="lsr t-'+s.tone+'"><div class="lsrg"><svg viewBox="0 0 84 84" aria-hidden="true"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--cP)"/><stop offset="1" stop-color="var(--c)"/></linearGradient></defs>'
    + '<circle cx="42" cy="42" r="'+R+'" class="lsrt"/><circle cx="42" cy="42" r="'+R+'" class="lsrf" stroke="url(#'+id+')" style="--c:'+C.toFixed(1)+';--o:'+(C * (1 - s.v / 100)).toFixed(1)+'"/><circle cx="42" cy="42" r="'+R+'" class="lsrh" style="--c:'+C.toFixed(1)+';--o:'+(C * (1 - s.v / 100)).toFixed(1)+'"/></svg>'
    + '<span class="lsrv" data-to="'+s.v+'">'+s.v+'</span></div><div class="lsrx"><b>'+s.label+(s.tone === 'top' ? lsStar() : '')+'</b><small>'+s.v+' von 100 · '+(s.sub || 'Wie vollständig, erreichbar und stimmig die Anfrage ist')+'</small></div>'+lsInfo(s)+'</div>';
}
function scoreBlock(s){ if(!s) return ''; return fxOn('ring') ? scoreRing(s) + scoreDetail(s).replace('<div class="lsd ', '<div class="lsd lsdr0 ') : scoreDetail(s); }
function scoreRingMount(d){
  var v = d && d.querySelector('.lsrv'); if(!v) return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var to = +v.getAttribute('data-to'), t0 = performance.now();
  (function st(t){ var p = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - p, 3); v.textContent = Math.round(to * e); if(p < 1) requestAnimationFrame(st); })(t0);
}

/* 6: Vorschau beim Überfahren einer Kontaktzeile */
var HVC = {t:0, el:null, id:null};
function hvcHide(){ clearTimeout(HVC.t); HVC.id = null; var e = HVC.el; if(e){ HVC.el = null; e.classList.remove('in'); setTimeout(function(){ e.remove(); }, 160); } }
function hvcShow(tr, x){
  var l = db.leads.filter(function(y){ return y.id === tr.getAttribute('data-id'); })[0]; if(!l) return;
  hvcHide(); HVC.id = l.id;
  var s = anyScore(l), loc = typeof leadLoc === 'function' ? leadLoc(l) : null, cs = tr.querySelector('.csum'), ans = cs && !cs.querySelector('.dim') ? esc(cs.textContent.trim()) : '';
  var el = document.createElement('div'); el.className = 'hvc'; el.setAttribute('role', 'tooltip');
  el.innerHTML = '<div class="hvh">'+leadAv(l)+'<div><b>'+leadNameH(l)+'</b><small>'+esc(l.funnelName || '')+'</small></div>'+(s ? '<span class="hvs t-'+s.tone+'"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" class="t"/><circle cx="18" cy="18" r="15" class="f" style="--o:'+(94.25 * (1 - s.v / 100)).toFixed(1)+'"/></svg><i>'+s.v+'</i></span>' : '')+'</div>'
    + (ans ? '<p class="hva">'+ans+'</p>' : '')
    + '<div class="hvm">'+(l.phone ? '<span>'+I('tel', 12)+esc(l.phone)+'</span>' : '')+(l.email ? '<span>'+I('mail', 12)+esc(l.email)+'</span>' : '')+(loc && loc.text ? '<span>'+I('pin', 12)+esc(loc.text)+(loc.kind === 'est' ? ' (ungefähr)' : '')+'</span>' : '')+(+l.total > 0 ? '<span>'+I('euro', 12)+fmtMoney(l.total)+'</span>' : '')+'</div>';
  document.body.appendChild(el);
  var r = tr.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight, left = Math.max(12, Math.min(x + 18, innerWidth - w - 12)), below = r.bottom + 8 + h < innerHeight;
  el.style.left = left + 'px'; el.style.top = (below ? r.bottom + 6 : r.top - h - 6) + 'px'; el.style.transformOrigin = (x + 18 - left) + 'px ' + (below ? 'top' : 'bottom');
  HVC.el = el; requestAnimationFrame(function(){ el.classList.add('in'); });
}
function hvcInit(){
  if(hvcInit.on) return; hvcInit.on = true;
  var fine = matchMedia('(hover: hover) and (pointer: fine)');
  document.addEventListener('mouseover', function(e){
    if(!fine.matches || !fxOn('hover')) return;
    var tr = e.target.closest && e.target.closest('tr[data-a="lead"]');
    if(!tr || e.target.closest('[data-stop],.stb,.asb,.mcb,.bwcv')){ if(!tr) { clearTimeout(HVC.t); if(HVC.el && !e.target.closest('.hvc')) hvcHide(); } return; }
    if(HVC.id === tr.getAttribute('data-id')) return;
    clearTimeout(HVC.t); var x = e.clientX;
    HVC.t = setTimeout(function(){ if(tr.isConnected && tr.matches(':hover') && !$('.drw.ld,.mbg,.dd')) hvcShow(tr, x); }, HVC.el ? 120 : 420);
  });
  ['scroll', 'pointerdown', 'keydown'].forEach(function(n){ document.addEventListener(n, hvcHide, true); });
}

/* 7: Häkchen, das sich zeichnet */
function doneIcon(){ return fxOn('done') ? '<svg viewBox="0 0 24 24" class="dck" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" pathLength="1"/></svg>' : I('check', 22); }
