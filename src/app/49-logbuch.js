/* ================= Logbuch (supabase/logbuch.sql) =================
   Nur Admin: Logins, Status, Zuweisungen, Löschungen und weitere Änderungen in zeitlicher Reihenfolge.
   Schreiben tut nur die Datenbank. Gespeichert ist die Nummer des Eingangs, nie Name oder Notiztext; den Namen holt die Anzeige aus den vorhandenen Eingängen. */
var LBK_N = 60, LBK_G = [['', 'Alles'], ['login', 'Logins'], ['status', 'Status'], ['who', 'Zuweisungen'], ['in', 'Eingänge'], ['del', 'Löschungen'], ['rest', 'Weiteres']];
/* Art → [Gruppe, Symbol, Text] */
var LBK_K = {
  login:['login', 'user', 'Angemeldet'], besuch:['login', 'eye', 'Dashboard geöffnet'], zugang_neu:['login', 'userPlus', 'Zugang angelegt'], zugang_weg:['login', 'trash', 'Zugang gelöscht'],
  status:['status', '', 'Status'], grund:['status', 'edit', 'Grund'], gelesen:['status', 'check', 'Als gelesen markiert'], ungelesen:['status', 'undo', '„Gelesen“ zurückgenommen'], erinnerung:['status', 'bell', 'Erinnerung'],
  zuweisung:['who', 'users', 'Zuweisung'], eingang:['in', 'inbox', 'Neu eingegangen'],
  geloescht:['del', 'trash', 'In den Papierkorb gelegt'], endgueltig:['del', 'x', 'Endgültig gelöscht'], zurueck:['del', 'undo', 'Wiederhergestellt'],
  funnel_weg:['del', 'trash', 'Funnel in den Papierkorb gelegt'], funnel_del:['del', 'x', 'Funnel endgültig gelöscht'], funnel_zurueck:['del', 'undo', 'Funnel wiederhergestellt'], kunde_weg:['del', 'x', 'Kunde gelöscht'],
  notiz:['rest', 'edit', 'Notiz bearbeitet'], angebot:['rest', 'receipt', 'Angebot bearbeitet'], name:['rest', 'edit', 'Name korrigiert'],
  funnel_neu:['rest', 'funnel', 'Funnel angelegt'], funnel_live:['rest', 'globe', 'Funnel live gestellt'], funnel_offline:['rest', 'globe', 'Funnel offline genommen'], freigabe:['rest', 'eye', 'Funnel'], funnel_kunde:['rest', 'folder', 'Funnel'],
  kunde_neu:['rest', 'folder', 'Kunde angelegt'], einstellung:['rest', 'settings', 'Einstellungen geändert']
};
var LBK_SET = {team:'Mitarbeiter', bwPrivate:'Vertrauliche Bewerbungen', offer:'Angebote', avatar:'Profilbilder', fx:'Darstellung', follow:'Nachfassen', followUse:'Nachfassen', stages:'Status-Namen', win:'Gewonnen-Moment', radius:'Einzugsgebiet', noFlame:'Flamme', report:'Bericht', name:'Name', contact:'Kontakt', logo:'Logo'};
var LBK = {f:{c:'', g:'', w:'', d:'30', q:''}, scope:null, rows:[], end:false, busy:false, err:'', seq:0, io:null};
function lbkKinds(g){ return Object.keys(LBK_K).filter(function(k){ return LBK_K[k][0] === g; }); }
function lbkSince(d){ return d === '' ? 0 : new Date(new Date().setHours(0, 0, 0, 0) - (d - 1) * 864e5).getTime(); }
/* Suche nach der Nummer: nur Buchstaben und Ziffern, damit nichts in die Abfrage rutscht */
function lbkQ(q){ return String(q || '').replace(/[^a-z0-9]/gi, '').slice(0, 12).toUpperCase(); }
function lbkRow(r){ return {id:r.id, at:Date.parse(r.at), k:r.kind, c:r.client_id, f:r.funnel_id, l:r.lead_id, nr:r.lead_nr || '', bk:r.by_kind, bn:r.by_name || '', i:r.info || {}}; }
async function lbkFetch(f, last){
  if(!REMOTE) return lbkDemo().filter(function(x){ return (!f.c || x.c === f.c) && (!f.g || LBK_K[x.k][0] === f.g) && (!f.w || x.bk === f.w) && x.at >= lbkSince(f.d) && (!lbkQ(f.q) || x.nr.indexOf(lbkQ(f.q)) >= 0) && (!last || x.at < last.at); }).slice(0, LBK_N);
  var q = sb.from('activity').select('*').order('at', {ascending:false}).order('id', {ascending:false}).limit(LBK_N);
  if(f.c) q = q.eq('client_id', f.c);
  if(f.g) q = q.in('kind', lbkKinds(f.g));
  if(f.w) q = q.eq('by_kind', f.w);
  if(f.d) q = q.gte('at', new Date(lbkSince(f.d)).toISOString());
  if(lbkQ(f.q)) q = q.ilike('lead_nr', '%' + lbkQ(f.q) + '%');
  /* Mehrere Einträge können denselben Zeitpunkt haben: weiter geht es ab Zeitpunkt samt Kennung */
  if(last) q = q.or('at.lt."' + last.raw + '",and(at.eq."' + last.raw + '",id.lt.' + last.id + ')');
  var r = await q; if(r.error) throw r.error;
  return (r.data || []).map(function(x){ var o = lbkRow(x); o.raw = x.at; return o; });
}
async function lbkLoad(more){
  if(more && (LBK.busy || LBK.end || LBK.err)) return;
  var n = ++LBK.seq; LBK.busy = true; LBK.err = ''; if(!more){ LBK.end = false; }
  try{
    var got = await lbkFetch(LBK.f, more ? LBK.rows[LBK.rows.length - 1] : null); if(n !== LBK.seq) return;
    LBK.rows = more ? LBK.rows.concat(got) : got; LBK.end = got.length < LBK_N;
  }catch(e){ if(n !== LBK.seq) return; LBK.err = e.message || String(e); if(!more) LBK.rows = []; }
  LBK.busy = false; lbkPaint();
}
function lbkLead(x){ return x.l ? db.leads.filter(function(l){ return l.id === x.l; })[0] : null; }
function lbkFun(x){ return x.f ? getF(x.f) || (db.trash || []).filter(function(f){ return f.id === x.f; })[0] : null; }
function lbkSt(x, id){ return esc(stName(Object.assign({}, lbkLead(x) || {id:x.l, funnelId:x.f}, {status:id || 'neu'}))); }
function lbkBy(x){ return {admin:'Admin', link:'Link ohne Login', besucher:'Funnel', system:'Automatisch'}[x.bk] || (x.bn && x.bn !== (clientById(x.c) || {}).name ? x.bn : 'Kunden-Login'); }
function lbkText(x){
  var K = LBK_K[x.k] || ['', 'info', x.k], i = x.i, arr = ' <i aria-label="zu">→</i> ';
  if(x.k === 'status') return 'Status: ' + lbkSt(x, i.f) + arr + '<b>' + lbkSt(x, i.t) + '</b>' + (i.g ? ' (' + esc(i.g) + ')' : '');
  if(x.k === 'grund') return 'Grund: <b>' + esc(i.g) + '</b>';
  if(x.k === 'zuweisung') return !i.t ? 'Zuweisung entfernt' + (i.f ? ', vorher <b>' + esc(i.f) + '</b>' : '') : 'Zugewiesen' + (i.f ? ': ' + esc(i.f) + arr : ' an ') + '<b>' + esc(i.t) + '</b>';
  if(x.k === 'erinnerung') return 'Erinnerung am <b>' + esc(String(i.d || '').split('-').reverse().join('.')) + '</b>';
  if(x.k === 'eingang') return i.manual ? 'Von Hand eingetragen' : K[2];
  if(x.k === 'freigabe') return i.on ? 'Funnel für den Kunden freigeschaltet' : 'Funnel für den Kunden gesperrt';
  if(x.k === 'funnel_kunde') return i.off ? 'Funnel vom Kunden getrennt' : 'Funnel dem Kunden zugeordnet';
  if(x.k === 'einstellung'){ var n = (i.keys || []).map(function(k){ return LBK_SET[k] || 'Stammdaten'; }).filter(function(v, j, a){ return a.indexOf(v) === j; }); return 'Einstellungen geändert: <b>' + esc(n.join(', ')) + '</b>'; }
  return K[2] + ((x.k === 'zugang_neu' || x.k === 'zugang_weg') && i.n ? ': <b>' + esc(i.n) + '</b>' : '');
}
function lbkItem(x){
  var l = lbkLead(x), f = lbkFun(x), c = x.c && clientById(x.c), g = (LBK_K[x.k] || [])[0], dev = x.i.ua ? leadDev({userAgent:x.i.ua}) : '';
  var sub = [c ? c.name : x.k === 'kunde_weg' || x.k === 'kunde_neu' ? x.i.n : '', f ? f.name : /^funnel_/.test(x.k) ? x.i.n : '', dev].filter(Boolean);
  var kw = {A:'Anfrage', B:'Bewerbung', F:'Feedback'}[x.nr.slice(-1)] || 'Eingang';
  return '<li class="lbkr' + (l ? ' go' : '') + '"' + (l ? ' data-a="lead" data-id="' + esc(l.id) + '"' : '') + '><time datetime="' + new Date(x.at).toISOString() + '" title="' + esc(new Date(x.at).toLocaleString('de-DE')) + '">' + new Date(x.at).toLocaleTimeString('de-DE', {hour:'2-digit', minute:'2-digit'}) + '</time>'
    + '<span class="lbki g-' + (g || 'rest') + '">' + (x.k === 'status' ? stIcon(x.i.t) : I((LBK_K[x.k] || [])[1] || 'info', 15)) + '</span>'
    + '<div class="lbkt"><p>' + lbkText(x) + (x.i.test ? ' <span class="tag a">Test</span>' : '') + '</p><small>' + esc(sub.join(' · ')) + '</small></div>'
    + '<div class="lbkn">' + (x.nr ? '<b title="' + (l ? 'Öffnen' : 'Nicht mehr vorhanden') + '">' + esc(x.nr) + '</b><small>' + kw + (l ? ' · ' + leadNameH(l) : x.k === 'endgueltig' ? '' : ' · gelöscht') + '</small>' : '') + '</div>'
    + '<div class="lbkb">' + I(x.bk === 'link' ? 'link' : x.bk === 'besucher' ? 'funnel' : x.bk === 'system' ? 'zap' : x.bk === 'admin' ? 'shield' : 'user', 13) + '<span>' + esc(lbkBy(x)) + '</span></div></li>';
}
function lbkDay(t){ var k = dayKey(t); return k === dayKey(Date.now()) ? 'Heute' : k === dayKey(Date.now() - 864e5) ? 'Gestern' : new Date(t).toLocaleDateString('de-DE', {weekday:'long', day:'numeric', month:'long', year:'numeric'}); }
function lbkList(){
  if(LBK.err && !LBK.rows.length) return '<div class="hempty">' + I('info', 22) + '<b>Logbuch nicht erreichbar</b><span>' + esc(LBK.err) + '</span></div>';
  if(!LBK.rows.length) return LBK.busy ? '<div class="hempty"><span>Lädt …</span></div>' : '<div class="hempty">' + I('list', 22) + '<b>Keine Einträge</b><span>Für diese Auswahl ist nichts passiert. Probier einen längeren Zeitraum oder weniger Filter.</span></div>';
  var h = '', day = '';
  LBK.rows.forEach(function(x){ var d = lbkDay(x.at); if(d !== day){ h += (day ? '</ol>' : '') + '<h2 class="lbkd">' + d + '</h2><ol class="lbkl">'; day = d; } h += lbkItem(x); });
  return h + '</ol><div class="lbke">' + (LBK.err ? 'Weitere Einträge nicht geladen: ' + esc(LBK.err) : LBK.end ? 'Das war alles für diese Auswahl.' : 'Lädt …') + '</div>';
}
function lbkPaint(){
  var b = $('#lbk'); if(!b) return;
  b.innerHTML = lbkList(); b.setAttribute('aria-busy', LBK.busy); b.classList.remove('wait'); rowKeys(b);
  if(LBK.io) LBK.io.disconnect(); LBK.io = null;
  var e = b.querySelector('.lbke'); if(!e || LBK.end || LBK.err) return;
  LBK.io = new IntersectionObserver(function(z){ if(z[z.length - 1].isIntersecting) lbkLoad(true); }, {root:lbkBox(), rootMargin:'600px 0px'}); LBK.io.observe(e);
}
function viewLog(){
  /* Gewählter Arbeitsbereich ist die Vorauswahl, danach entscheidet der Filter */
  var sc = scopeId() === '-' ? '' : scopeId(); if(LBK.scope !== sc){ LBK.scope = sc; LBK.f.c = sc; }
  if(LBK.f.c && !clientById(LBK.f.c)) LBK.f.c = '';
  var f = LBK.f, opt = function(L, v){ return L.map(function(o){ return '<option value="' + esc(o[0]) + '"' + (o[0] === v ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join(''); };
  return '<div class="page v3 lbkp"><div class="ph"><div><h1>Logbuch</h1><p>Wer wann was gemacht hat. Einträge lassen sich nicht ändern und bleiben zwölf Monate.</p></div><div class="sp"></div><button class="btn ic" data-a="lbkNew" title="Aktualisieren" aria-label="Aktualisieren">' + I('refresh') + '</button></div>'
    + '<div class="lbkc"><div class="seg cseg" role="group" aria-label="Art">' + LBK_G.map(function(g){ return '<button class="' + (f.g === g[0] ? 'on' : '') + '" data-a="lbkG" data-v="' + g[0] + '" aria-pressed="' + (f.g === g[0]) + '">' + g[1] + '</button>'; }).join('') + '</div>'
    + '<div class="lbkf"><select class="inp" data-lbk="c" aria-label="Kunde">' + opt([['', 'Alle Kunden']].concat((db.clients || []).slice().sort(function(a, b){ return a.name.localeCompare(b.name, 'de'); }).map(function(c){ return [c.id, c.name]; })), f.c) + '</select>'
    + '<select class="inp" data-lbk="w" aria-label="Von wem">' + opt([['', 'Von allen'], ['kunde', 'Kunden-Login'], ['link', 'Link ohne Login'], ['admin', 'Admin'], ['besucher', 'Funnel'], ['system', 'Automatisch']], f.w) + '</select>'
    + '<select class="inp" data-lbk="d" aria-label="Zeitraum">' + opt([['1', 'Heute'], ['7', 'Letzte 7 Tage'], ['30', 'Letzte 30 Tage'], ['90', 'Letzte 90 Tage'], ['', 'Alle Zeiten']], f.d) + '</select>'
    + '<label class="search">' + I('search') + '<input data-lbk="q" aria-label="Nummer suchen" autocapitalize="characters" autocomplete="off" placeholder="z. B. G1538A" value="' + esc(f.q) + '"></label></div></div>'
    + '<div id="lbk" aria-live="off">' + lbkList() + '</div></div>';
}
/* Neu zeichnen (z. B. jede Minute durch neue Eingänge) darf niemanden aus einer weit gescrollten Liste werfen */
/* Gescrollt wird je nach Breite und Design im Inhaltsbereich oder im Fenster */
function lbkBox(){ var e = $('#lbk'); while(e && e !== document.body){ if(/auto|scroll/.test(getComputedStyle(e).overflowY)) return e; e = e.parentElement; } return null; }
function lbkTop(){ var b = lbkBox(); return Math.max(b ? b.scrollTop : 0, window.scrollY); }
function lbkMount(){ if(LBK.rows.length && LBK.for === LBK.f.c && lbkTop() > 200) return lbkPaint(); LBK.for = LBK.f.c; lbkLoad(); }
function lbkSet(k, v){ if(LBK.f[k] === v) return; LBK.f[k] = v; var b = $('#lbk'); if(b) b.classList.add('wait'); lbkLoad(); }
var lbkT = null;
document.addEventListener('change', function(e){ var x = e.target; if(x.matches && x.matches('select[data-lbk]')) lbkSet(x.getAttribute('data-lbk'), x.value); });
document.addEventListener('input', function(e){ var x = e.target; if(x.matches && x.matches('input[data-lbk]')){ clearTimeout(lbkT); lbkT = setTimeout(function(){ lbkSet('q', x.value); }, 250); } });
function lbkGroup(el){ $$('[data-a="lbkG"]').forEach(function(b){ b.classList.toggle('on', b === el); b.setAttribute('aria-pressed', b === el); }); lbkSet('g', el.getAttribute('data-v')); }
/* Kunde öffnet sein Dashboard: höchstens ein Eintrag je Stunde, das prüft der Server */
function lbkVisit(){ if(REMOTE && sb && S.user && !realAdmin()) sb.rpc('activity_open', {p_ua:navigator.userAgent}).then(function(){}, function(){}); }
/* Demo ohne Datenbank: aus den Beispieldaten */
function lbkDemo(){
  var out = [], n = 0, add = function(at, k, l, bk, bn, i, c){ var f = l && getF(l.funnelId); out.push({id:++n, at:at, k:k, c:c || (f && f.clientId) || null, f:l ? l.funnelId : null, l:l ? l.id : null, nr:l ? leadNo(l) : '', bk:bk, bn:bn || '', i:i || {}}); };
  db.leads.forEach(function(l, j){
    add(l.createdAt, 'eingang', l, 'besucher');
    (l.history || []).forEach(function(h){ var by = h.by === 'admin' || h.by === 'link' ? h.by : 'kunde'; add(Date.parse(h.at), h.t ? 'status' : h.a != null ? 'zuweisung' : 'erinnerung', l, by, by === 'kunde' ? h.by : '', {f:h.f, t:h.t || h.a, g:h.g, d:h.d}); });
    if(l.status && l.status !== 'neu' && !(l.history || []).length) add(Math.min(Date.now() - 6e4 * (j + 1), l.createdAt + 36e5 * (2 + j % 9)), 'status', l, j % 3 ? 'kunde' : 'link', 'Max Mustermann', {f:'neu', t:l.status});
  });
  (db.leadTrash || []).forEach(function(x){ add(x.at, 'geloescht', x.l, 'admin'); });
  (db.clients || []).slice(0, 2).forEach(function(c, i){ for(var d = 0; d < 6; d++) add(Date.now() - 864e5 * d - 36e5 * (i + 1), d % 3 ? 'besuch' : 'login', null, 'kunde', c.name, {ua:UA_DEMO[(d + i) % UA_DEMO.length]}, c.id); });
  return out.sort(function(a, b){ return b.at - a.at || b.id - a.id; });
}
