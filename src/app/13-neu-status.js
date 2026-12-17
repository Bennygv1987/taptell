/* ---------- Neue Leads: animierte Flamme und „NEU“ ----------
   Gilt, bis die angemeldete Person den Lead geöffnet hat (je Login, in l.seen). Nur Status „neu“, höchstens 7 Tage alt.
   Pro Kunde abschaltbar (c.data.noFlame, Kundenfenster → Dashboard). */
function meId(){ return (S.user && (S.user.id || S.user.email)) || 'me'; }
function leadClient(l){ var f = getF(l.funnelId); return f && f.clientId ? clientById(f.clientId) : null; }
function flameOn(l){ var c = leadClient(l); return !(c && c.data && c.data.noFlame); }
function isHot(l){ return !isFb(l) && l.status === 'neu' && Date.now() - l.createdAt < 7 * 864e5 && !(l.seen && l.seen[meId()]) && flameOn(l); }
function markSeen(l){ if(!l || !isHot(l)) return; l.seen = Object.assign({}, l.seen || {}); l.seen[meId()] = Date.now(); save(); }
var FLAME_SVG = '<svg viewBox="0 0 24 30" aria-hidden="true"><defs>'
  + '<linearGradient id="flO" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="var(--fl1)"/><stop offset=".55" stop-color="var(--fl2)"/><stop offset="1" stop-color="var(--fl3)"/></linearGradient>'
  + '<linearGradient id="flI" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="var(--fl4)"/><stop offset="1" stop-color="var(--fl5)"/></linearGradient></defs>'
  + '<g class="flo"><path d="M12 29c-5.6 0-9.5-3.7-9.5-9 0-4.4 2.6-7.2 4.6-9.6.4 2 1.5 3.4 2.8 4C9.4 9.4 11 4.6 15.2 1c-.6 4.4 1.6 7.2 3.6 9.6 1.7 2 2.7 4.4 2.7 7.3 0 6.5-4 11.1-9.5 11.1z" fill="url(#flO)"/></g>'
  + '<g class="fli"><path d="M12 28c-2.9 0-5-2-5-5 0-2.6 1.6-4.2 2.8-5.6.3 1.2 1 2 1.8 2.3-.3-2.6.7-5.1 2.9-7-.2 2.5 1 4.1 2 5.4.9 1.2 1.5 2.5 1.5 4.2 0 3.4-2.2 5.7-6 5.7z" fill="url(#flI)"/></g>'
  + '<circle class="fls s1" cx="17" cy="6" r="1"/><circle class="fls s2" cx="7" cy="9" r=".8"/></svg>';
function hotMark(l){ return isHot(l) ? '<span class="hot" title="Neu, noch nicht geöffnet"><span class="flame">'+FLAME_SVG+'</span><span class="nwb">NEU</span></span>' : ''; }

/* ---------- Kleine Animation bei jedem Statuswechsel, passend zum Status ---------- */
var STFX = {
  neu:{n:5, cls:'spark'},          /* Funken: frisch */
  kontaktiert:{n:3, cls:'ring'},   /* Wellen wie ein klingelndes Telefon */
  angebot:{n:1, cls:'paper'},      /* Blatt fliegt los */
  gewonnen:{n:12, cls:'conf'},     /* Konfetti */
  erledigt:{n:8, cls:'conf'},
  verloren:{n:1, cls:'puff'}       /* kurzes Wackeln, kleines Wölkchen */
};
function stFx(el, st){
  if(!el || !el.getBoundingClientRect) return;
  var fx = STFX[st] || STFX.neu, r = el.getBoundingClientRect(), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.classList.remove('fx-shake', 'fx-pop'); void el.offsetWidth; el.classList.add(st === 'verloren' && !reduce ? 'fx-shake' : 'fx-pop');
  setTimeout(function(){ el.classList.remove('fx-shake', 'fx-pop'); }, 520);
  var w = document.createElement('div'); w.className = 'stfx ' + fx.cls + (reduce ? ' rm' : ''); w.setAttribute('data-s', st); w.setAttribute('aria-hidden', 'true');
  w.style.left = (r.left + r.width / 2) + 'px'; w.style.top = (r.top + r.height / 2) + 'px';
  var h = '';
  if(fx.cls === 'paper') h = '<i class="pp">'+I('file', 14)+'</i>';
  else if(fx.cls === 'puff') h = '<i class="pf"></i><i class="pf p2"></i>';
  else for(var i = 0; i < fx.n; i++){
    var a = (fx.cls === 'conf' ? (-90 + (i / (fx.n - 1) - .5) * 160) : fx.cls === 'spark' ? (-90 + (i - (fx.n - 1) / 2) * 34) : 0) * Math.PI / 180;
    var dist = fx.cls === 'conf' ? 26 + (i % 3) * 9 : 22 + (i % 2) * 6;
    h += '<i style="--dx:'+(Math.cos(a) * dist).toFixed(1)+'px;--dy:'+(Math.sin(a) * dist).toFixed(1)+'px;--r:'+((i * 47) % 300 - 150)+'deg;--d:'+(i * (fx.cls === 'ring' ? 160 : 18))+'ms;--w:'+(r.width + 8)+'px;--h:'+(r.height + 8)+'px"></i>';
  }
  w.innerHTML = h; document.body.appendChild(w);
  setTimeout(function(){ w.remove(); }, 1100);
}

/* ---------- Werbekosten: Kosten pro Lead (CPL) und pro Bewerbung (CPA) ----------
   Ausgaben trägt der Admin je Kunde und Monat ein (c.data.spend = [{m:'JJJJ-MM', v:Euro, t:'lead'|'job'}]).
   Für einen Zeitraum zählt der Anteil jedes Monats tageweise. Kunden sehen die Karte nur mit c.data.showCost. */
function spendIn(clients, t, from, to){
  var sum = 0;
  clients.forEach(function(c){ ((c.data || {}).spend || []).forEach(function(x){
    if((x.t || 'lead') !== t || !/^\d{4}-\d\d$/.test(x.m || '') || !(+x.v > 0)) return;
    var y = +x.m.slice(0, 4), mo = +x.m.slice(5) - 1, a = new Date(y, mo, 1).getTime(), b = new Date(y, mo + 1, 1).getTime(), days = Math.round((b - a) / 864e5);
    var s = Math.max(a, new Date(from).setHours(0, 0, 0, 0)), e = Math.min(b, new Date(to).setHours(24, 0, 0, 0));
    if(e > s) sum += +x.v * Math.round((e - s) / 864e5) / days;
  }); });
  return sum;
}
function costClients(){
  var ids = {}; scopedFunnels().forEach(function(f){ if(f.clientId) ids[f.clientId] = 1; });
  return (db.clients || []).filter(function(c){ return ids[c.id]; });
}
function costVisible(cs){
  var has = cs.some(function(c){ return ((c.data || {}).spend || []).length; });
  if(!has) return false;
  if(isAdmin() && !S.as) return true;
  return cs.length > 0 && cs.every(function(c){ return (c.data || {}).showCost; });
}
function fmtEur(v){ return v >= 100 ? Math.round(v).toLocaleString('de-DE') + ' €' : v.toFixed(2).replace('.', ',') + ' €'; }

/* Reiter „Dashboard“ im Kundenfenster */
function dashTab(c){
  var d = c.data || {}, sp = (d.spend || []).slice().sort(function(a, b){ return (b.m || '').localeCompare(a.m || ''); });
  var tg = function(k, on, title, sub){ return '<label class="tgl crow" style="margin:0 0 8px"><span style="flex:1"><b>'+title+'</b><span class="sub" style="display:block">'+sub+'</span></span><input type="checkbox" data-dk="'+k+'"'+(on ? ' checked' : '')+'><span class="sw"></span></label>'; };
  var mNow = new Date().toISOString().slice(0, 7);
  return '<div class="dsec" style="margin-top:0">Anzeige im Dashboard</div>'
    + tg('flame', !d.noFlame, 'Flamme und „NEU“ bei neuen Leads', 'Zeigt neue, noch nicht geöffnete Leads mit animierter Flamme.')
    + tg('cost', !!d.showCost, 'Kosten pro Lead und Bewerbung zeigen', 'Der Kunde sieht in der Übersicht, was ein Lead oder eine Bewerbung gekostet hat. Du siehst es immer.')
    + '<div class="dsec">Werbeausgaben</div>'
    + '<div class="spl">'+(sp.length ? sp.map(function(x){ var i = (d.spend || []).indexOf(x); return '<div class="spr"><input class="inp" type="month" data-sp="m" data-i="'+i+'" value="'+esc(x.m || '')+'" aria-label="Monat"><div class="spv"><input class="inp" type="number" min="0" step="1" inputmode="decimal" data-sp="v" data-i="'+i+'" value="'+esc(x.v == null ? '' : x.v)+'" aria-label="Betrag in Euro"><span>€</span></div><select class="inp" data-sp="t" data-i="'+i+'" aria-label="Wofür"><option value="lead"'+(x.t !== 'job' ? ' selected' : '')+'>für Leads</option><option value="job"'+(x.t === 'job' ? ' selected' : '')+'>für Bewerbungen</option></select><button class="btn ghost sm ic" data-spdel="'+i+'" aria-label="Eintrag löschen">'+I('trash', 14)+'</button></div>'; }).join('') : '<p class="hint" style="margin:0 0 10px">Noch keine Ausgaben eingetragen.</p>')+'</div>'
    + '<button class="btn sm" data-spadd="'+mNow+'">'+I('plus', 13)+'Monat hinzufügen</button>'
    + '<p class="hint">Trag die Ausgaben je Monat ein, etwa aus dem Meta-Werbeanzeigenmanager. TapTell verteilt sie tageweise auf den gewählten Zeitraum und teilt durch die Leads oder Bewerbungen darin.</p>';
}
function dashSpend(c, x){
  c.data = c.data || {}; var sp = c.data.spend = (c.data.spend || []).slice(), i = +x.getAttribute('data-i'), k = x.getAttribute('data-sp');
  if(!sp[i]) return; sp[i] = Object.assign({}, sp[i]); sp[i][k] = k === 'v' ? (x.value === '' ? null : Math.max(0, +x.value)) : x.value; save();
}
