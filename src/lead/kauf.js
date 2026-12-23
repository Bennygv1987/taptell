/* Lead per Mail zum Direktkauf: taptell.de/lead-angebot#<schlüssel>. Aussehen wie die Lead-Seite (lead.js), Daten nur über supabase/leadmarkt-mail.sql.
   Name, Kontakt und freie Texte schickt der Server erst nach dem Kauf. Das Unscharfe davor ist nur Platzhaltertext.
   Der Abruf allein ändert nichts. „.ab“ am Ende = keine Angebote mehr. Testansicht: /lead-angebot#demo, #demo-weg */
var C = window.FS_CONFIG || {}, app = document.getElementById('app'), L = null, busy = false, form = false, B = null;
var m = location.hash.slice(1).match(/^([0-9a-f]{64}|demo(?:-weg)?)(\.ab)?$/), KEY = m && m[1], OFF = !!(m && m[2]), DEMO = /^demo/.test(KEY || '');
var esc = function(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return '&#' + c.charCodeAt(0) + ';'; }); };
var IC = {tel:'<path d="M6.500 3.500h3l1.500 4-2 1.500a11 11 0 0 0 6 6l1.500-2 4 1.500v3a2 2 0 0 1-2.200 2A17 17 0 0 1 4.500 5.700a2 2 0 0 1 2-2.200z"/>', wa:'<path d="M20 11.800a8 8 0 0 1-11.800 7L4 20l1.200-4.100A8 8 0 1 1 20 11.800z"/>', mail:'<rect x="3.500" y="5.500" width="17" height="13" rx="3"/><path d="m4.500 8 7.500 5 7.500-5"/>', ok:'<path pathLength="1" d="m5 12.500 4.500 4.500L19 7.500"/>', lock:'<rect x="5" y="10.500" width="14" height="9.500" rx="3"/><path d="M8 10.500V7.500a4 4 0 0 1 8 0v3"/>'};
var I = function(n){ return '<svg viewBox="0 0 24 24" aria-hidden="true">' + IC[n] + '</svg>'; };
var money = function(c){ return (c / 100).toLocaleString('de-DE', {style:'currency', currency:'EUR', minimumFractionDigits:c % 100 ? 2 : 0}); };
var TAX = {netto:'zzgl. MwSt.', brutto:'inkl. MwSt.', ohne:''}, price = function(){ return money(L.price) + (TAX[L.tax] ? ' ' + TAX[L.tax] : ''); };
var full = function(t){ return new Date(t).toLocaleString('de-DE', {day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit'}); };
var secs = function(s){ s = Math.round(+s || 0); return s < 60 ? s + ' s' : Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') + ' min'; };
var clean = function(s){ return String(s || '').replace(/\{[^}]*\}|\*\*|==/g, '').trim(); };
var digits = function(p){ return String(p || '').replace(/[^\d+]/g, ''); };
var wa = function(p){ p = digits(p); return 'https://wa.me/' + (p[0] === '+' ? p.slice(1) : p.slice(0, 2) === '00' ? p.slice(2) : p[0] === '0' ? '49' + p.slice(1) : p); };
var grade = function(s){ return s >= 80 ? 'Sehr gut' : s >= 60 ? 'Gut' : 'Solide'; };
var left = function(t){ var h = (Date.parse(t) - Date.now()) / 36e5; return h < 1 ? 'Endet gleich' : h < 48 ? 'Noch ' + Math.floor(h) + ' Std.' : 'Noch ' + Math.round(h / 24) + ' Tage'; };
/*%%AVATAR%%*/
/*%%REGION%%*/
var place = function(){ var r = REGION[String(L.zip || '').slice(0, 2)]; return r ? 'Raum ' + r : 'PLZ ' + String(L.zip || '').slice(0, 3) + '..'; };

function call(fn, body){
  if(DEMO) return demo(fn, body);
  return fetch(C.supabaseUrl + '/rest/v1/rpc/' + fn, {method:'POST', headers:{'Content-Type':'application/json', apikey:C.supabaseAnonKey}, body:JSON.stringify(Object.assign({p_token:KEY}, body)), cache:'no-store', referrerPolicy:'no-referrer'})
    .then(function(r){ return r.json().then(function(j){ if(!r.ok){ var e = new Error(j && j.message || ''); e.known = j && j.code === 'P0001'; throw e; } return j; }); });
}
function note(t, p, more){ document.title = t; app.innerHTML = '<div class="card empty in"><h1>' + t + '</h1><p>' + p + '</p>' + (more || '') + '</div>' + foot(false); }
function foot(off){ return '<p class="foot">' + (off ? '<button type="button" data-do="off">Keine Angebote mehr</button> · ' : '') + '<a href="/impressum">Impressum</a> · <a href="/datenschutz">Datenschutz</a></p>'; }
var GONE = {weg:['Dieser Link gilt nicht mehr', 'Er wurde ersetzt oder ist abgelaufen. Schau in deine neueste Mail von uns.'], vergeben:['Schon vergeben', 'Ein anderer Betrieb war schneller. Beim nächsten passenden Lead melden wir uns wieder.'], vorbei:['Angebot beendet', 'Dieser Lead ist nicht mehr zu haben. Beim nächsten passenden Lead melden wir uns wieder.'], storniert:['Kauf storniert', 'Die Kontaktdaten sind wieder gesperrt. Bei Fragen antworte einfach auf unsere Mail.']};

function field(k, l, x, v){ return '<label>' + l + '<input name="' + k + '" value="' + esc(v == null ? B[k] : v) + '" ' + x + '></label>'; }
function buyHtml(){
  if(L.state === 'gekauft') return '<div class="done' + (L.fresh ? ' pop' : '') + '" role="status">' + I('ok') + '<div>Freigeschaltet<span>' + esc(price()) + ', Rechnung folgt</span></div></div>';
  if(!form) return '<button class="go" data-do="buy">' + I('lock') + 'Freischalten für ' + money(L.price) + '</button><p class="buyn">' + 'Auf Rechnung' + (TAX[L.tax] ? ', ' + TAX[L.tax] : '.') + ' Gekauft wird erst im nächsten Schritt.</p>';
  return '<form class="inv" novalidate><h2 tabindex="-1">Rechnung an</h2>' + field('company', 'Firma', 'autocomplete="organization" maxlength="160" required') + field('person', 'Ansprechpartner (freiwillig)', 'autocomplete="name" maxlength="120"')
    + field('street', 'Straße und Hausnummer', 'autocomplete="street-address" maxlength="160" required') + '<div class="two">' + field('zip', 'PLZ', 'autocomplete="postal-code" inputmode="numeric" maxlength="5" required') + field('city', 'Ort', 'autocomplete="address-level2" maxlength="80" required') + '</div>'
    + field('vat', 'USt-IdNr. (freiwillig)', 'autocapitalize="characters" autocomplete="off" maxlength="40"') + '<div class="sumr"><span>1 Lead, ' + esc(L.branch) + '</span>' + esc(price()) + '</div>'
    + '<button class="go" type="submit">Verbindlich kaufen für ' + money(L.price) + '</button><button class="back" type="button" data-do="back">Zurück</button></form>';
}
function acts(){
  var c = L.contact;
  if(c) return (c.phone ? '<a href="tel:' + esc(digits(c.phone)) + '">' + I('tel') + 'Anrufen</a><a href="' + esc(wa(c.phone)) + '" target="_blank" rel="noopener noreferrer">' + I('wa') + 'WhatsApp</a>' : '') + (c.email ? '<a href="mailto:' + esc(c.email) + '">' + I('mail') + 'E-Mail</a>' : '');
  return [L.phone && ['tel', 'Anrufen'], L.phone && ['wa', 'WhatsApp'], L.email && ['mail', 'E-Mail']].filter(Boolean).map(function(x){ return '<div class="off">' + I(x[0]) + '<span>' + x[1] + '</span></div>'; }).join('');
}
function view(){
  var c = L.contact, name = c ? c.name || c.email || 'Ohne Namen' : '', d = L.details || {}, BLUR = ['Musterweg 12', 'name@beispiel', '0150 123456', 'Maxima Muster'];
  var rows = (L.fields || []).map(function(x, i){
    var v = esc(x.value);
    if(x.locked) v = '<span class="lkv">' + I('lock') + '<span class="bl" aria-hidden="true">' + BLUR[i % 4] + '</span><span class="sr">Nach dem Freischalten sichtbar</span></span>';
    else if(x.inputType === 'email') v = '<a href="mailto:' + v + '">' + v + '</a>'; else if(x.inputType === 'tel') v = '<a href="tel:' + esc(digits(x.value)) + '">' + v + '</a>';
    return '<div><dt>' + esc(clean(x.label)) + '</dt><dd' + (c && L.was && L.was[i] ? ' class="fresh"' : '') + '>' + v + '</dd></div>'; }).join('');
  var facts = [['Qualität', grade(L.score) + ', ' + L.score + '/100'], c ? ['Gekauft', full(L.bought_at)] : ['Käufer', L.max === 1 ? 'Nur einer, exklusiv' : 'Noch ' + (L.max - L.sold) + ' von ' + L.max + ' Plätzen']];
  if(L.event) facts.push(['Termin', new Date(L.event + 'T12:00:00').toLocaleDateString('de-DE', {weekday:'short', day:'numeric', month:'long', year:'numeric'})]);
  if(L.callback) facts.push(['Am besten erreichbar', L.callback]);
  if(L.phone_ok) facts.push(['Telefonnummer', 'Per SMS bestätigt']);
  facts.push(['Eingang', full(L.created_at)]); if(d.duration) facts.push(['Ausfülldauer', d.duration < 90 ? d.duration + ' Sek.' : Math.round(d.duration / 60) + ' Min.']);
  var ts = d.times || [], mx = Math.max.apply(null, ts.map(function(x){ return +x.s || 0; }).concat([1]));
  document.title = c ? name + ' · Lead' : 'Lead: ' + L.branch;
  app.innerHTML = (DEMO ? '<div class="test">Testansicht mit Beispieldaten. Hier wird nichts gekauft.</div>' : '')
    + '<div class="top">TapTell Leads<time>' + (c ? full(L.bought_at) : left(L.expires_at)) + '</time></div>'
    + '<article class="card in' + (L.fresh ? ' rev' : '') + '"><div class="who"><span class="av' + (c ? '' : ' lk') + '" aria-hidden="true">' + (c ? avSvg('initials', name) : I('lock')) + '</span><div><h1>' + (c ? esc(name) : '<span class="bl" aria-hidden="true">Maxima Muster</span><span class="sr">Name noch gesperrt</span>') + '</h1><p>' + esc(L.branch) + ' · ' + esc(place()) + '</p></div><span class="total">' + money(L.price) + (TAX[L.tax] ? '<small>' + TAX[L.tax] + '</small>' : '') + '</span></div>'
    + '<div class="acts">' + acts() + '</div><div class="cf" aria-live="polite"></div><div class="msg" role="alert"></div>'
    + '<section><h2>Auf einen Blick</h2><div class="det">' + facts.map(function(x){ return '<div><span>' + esc(x[0]) + '</span><b>' + esc(x[1]) + '</b></div>'; }).join('') + '</div></section>'
    + (rows ? '<section><h2>Antworten</h2><dl>' + rows + '</dl></section>' : '')
    + (c ? '<section><h2>Rechnung an</h2><p class="cons">' + [L.buyer.company, L.buyer.person, L.buyer.street, (L.buyer.zip || '') + ' ' + (L.buyer.city || '')].filter(Boolean).map(esc).join('<br>') + '</p></section>' : '')
    + '</article><article class="card more in"><section><h2>So setzt sich die Qualität zusammen</h2><div class="pt">' + (L.parts || []).map(function(x){ return '<div><span>' + esc(x.label) + '<small>' + esc(x.note) + '</small></span><b class="bar"><i style="width:' + (x.m ? Math.round(x.p / x.m * 100) : 0) + '%"></i></b></div>'; }).join('') + '</div></section>'
    + (ts.length ? '<section><h2>Zeit pro Seite</h2><div class="tm">' + ts.map(function(x){ return '<div><span>' + esc(x.n) + '</span><i><b style="width:' + Math.max(3, Math.round(x.s / mx * 100)) + '%"></b></i><em>' + secs(x.s) + '</em></div>'; }).join('') + '</div></section>' : '')
    + (c && L.consent_text ? '<section><h2>Einwilligung vom ' + full(L.consent_at) + '</h2><p class="cons">' + esc(clean(L.consent_text)) + '</p></section>' : '') + '</article>' + foot(true);
  paint();
}
function paint(){ app.querySelector('.cf').innerHTML = buyHtml(); }
function fail(t){ var e = app.querySelector('.msg'); if(!e) return; e.textContent = t || ''; e.classList.toggle('on', !!t); }
function take(){ var f = app.querySelector('.inv'); if(f) Array.prototype.forEach.call(f.querySelectorAll('input'), function(x){ B[x.name] = x.value.trim(); }); return f; }
app.addEventListener('submit', function(e){
  e.preventDefault(); if(busy) return; var f = take(), bad = Array.prototype.filter.call(f.querySelectorAll('[required]'), function(x){ var ok = x.name === 'zip' ? /^\d{4,5}$/.test(x.value.trim()) : x.value.trim().length > (x.name === 'street' ? 2 : 1); x.setAttribute('aria-invalid', !ok); return !ok; });
  if(bad.length){ fail('Bitte fülle die markierten Felder für die Rechnung aus.'); return bad[0].focus(); }
  busy = true; fail(''); var b = f.querySelector('.go'); b.disabled = true; b.textContent = 'Wird freigeschaltet …';
  call('deal_buy', {p_price:L.price, p_buyer:B}).then(function(r){
    if(r.state !== 'gekauft') return note.apply(null, GONE[r.state] || GONE.weg);
    var was = (L.fields || []).map(function(x){ return x.locked; }); L = r; L.fresh = true; L.was = was; form = false; view(); L.fresh = false; window.scrollTo(0, 0);
  }).catch(function(x){
    if(/vergeben/.test(x.message)) return note.apply(null, GONE.vergeben);
    b.disabled = false; b.textContent = 'Verbindlich kaufen für ' + money(L.price); fail(x.known ? x.message : 'Das hat nicht geklappt. Prüfe deine Verbindung und versuch es noch einmal.');
  }).then(function(){ busy = false; });
});
app.addEventListener('input', function(e){ if(e.target.getAttribute('aria-invalid') === 'true') e.target.setAttribute('aria-invalid', 'false'); });
app.addEventListener('click', function(e){
  var b = e.target.closest('[data-do]'), a = b && b.getAttribute('data-do'); if(!b || busy) return;
  if(a === 'buy'){ form = true; paint(); app.querySelector('.inv h2').focus({preventScroll:true}); app.querySelector('.inv').scrollIntoView({block:'nearest'}); }
  if(a === 'back'){ take(); form = false; fail(''); paint(); app.querySelector('.cf .go').focus({preventScroll:true}); }
  if(a === 'off') askOff();
  if(a === 'load') load();
  if(a === 'offyes'){ b.disabled = true; call('deal_off', {}).then(function(){ note('Du bist abgemeldet', 'Wir schicken dir keine Lead-Angebote mehr.'); }, function(){ b.disabled = false; b.textContent = 'Noch einmal versuchen'; }); }
});
function askOff(){ note('Keine Angebote mehr?', 'Wir schicken dir dann keine Leads mehr per Mail.', '<button class="go" data-do="offyes">Abmelden</button><button class="undo" style="margin:8px auto 0" data-do="load">Doch nicht</button>'); }
/* „Geöffnet“ erst, wenn die Seite wirklich jemand sieht. Mail-Scanner rufen Links vorab auf. */
function seen(){
  if(DEMO || navigator.webdriver) return; var go = function(){ if(document.hidden) return; document.removeEventListener('visibilitychange', go); setTimeout(function(){ call('deal_get', {p_seen:true}).catch(function(){}); }, 1200); };
  document.addEventListener('visibilitychange', go); go();
}
function load(){
  if(!KEY) return note('Dieser Link ist nicht vollständig', 'Öffne ihn am besten noch einmal direkt aus der E-Mail.');
  app.innerHTML = '<div class="card sk" aria-label="Lädt"><i></i><i></i><i></i><i></i></div>';
  call('deal_get', {}).then(function(r){ if(GONE[r.state]) return note.apply(null, GONE[r.state]); L = r; B = Object.assign({company:'', person:'', street:'', zip:'', city:'', vat:''}, r.buyer); form = false; view(); seen(); })
    .catch(function(){ note('Gerade keine Verbindung', 'Die Daten konnten nicht geladen werden.', '<button class="go" data-do="load">Noch einmal versuchen</button>'); });
}
function demo(fn, b){
  var P = [['Telefon', 25, 25, 'Nummer plausibel'], ['E-Mail', 12, 12, 'Adresse plausibel'], ['Name', 8, 8, 'Vor- und Nachname'], ['Angaben', 12, 15, '4 von 5 Fragen beantwortet'], ['Sorgfalt', 15, 15, 'In Ruhe ausgefüllt'], ['Kaufsignale', 25, 25, '2 von 2 treffen zu']].map(function(x){ return {label:x[0], p:x[1], m:x[2], note:x[3]}; });
  var o = {state:'offen', branch:'Solar & Energie', zip:'904', score:97, parts:P, price:4500, tax:'netto', max:1, sold:0, created_at:new Date(Date.now() - 24e5).toISOString(), expires_at:new Date(Date.now() + 1728e5).toISOString(), callback:'17 bis 19 Uhr', phone:true, email:true, buyer:{company:'Muster Solar GmbH', person:'Tom Berger'},
    fields:[{label:'Welches Gebäude?', value:'Einfamilienhaus'}, {label:'Dachform', value:'Satteldach'}, {label:'Stromverbrauch', value:'5.250 kWh'}, {label:'Wann soll es losgehen?', value:'So bald wie möglich'}, {label:'Postleitzahl', value:'904..'}, {label:'Name', locked:true}, {label:'Telefon', locked:true}, {label:'E-Mail', locked:true}, {label:'Nachricht', locked:true}],
    details:{duration:142, times:[{n:'Gebäude', s:9}, {n:'Dach und Verbrauch', s:48}, {n:'Zeitpunkt', s:12}, {n:'Kontaktdaten', s:31}]}};
  if(KEY === 'demo-weg') return Promise.resolve({state:'vergeben'});
  if(fn === 'deal_buy'){ var v = {5:'90419', 6:'Sabine Hofmann', 7:'0151 23456789', 8:'sabine@beispiel.de', 9:'Wir möchten auch eine Wallbox.'}; o.state = 'gekauft'; o.zip = '90419'; o.bought_at = new Date().toISOString(); o.buyer = b.p_buyer; o.contact = {name:v[6], phone:v[7], email:v[8]}; o.fields = o.fields.map(function(f, i){ return i < 4 ? f : {label:f.label, value:v[i + 1]}; }); return new Promise(function(r){ setTimeout(function(){ r(o); }, 500); }); }
  return Promise.resolve(fn === 'deal_off' ? true : o);
}
window.addEventListener('hashchange', function(){ location.reload(); });
if(OFF && KEY) askOff(); else load();
