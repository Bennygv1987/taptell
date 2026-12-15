/* TapTell Leads: eigener Marktplatz (taptell.de/leads). Gleiche Anmeldung wie das Dashboard, sonst eigenständig.
   Alle Daten kommen über die Funktionen aus supabase/leadmarkt.sql. Kontaktdaten erreichen den Browser erst nach dem Kauf,
   das Unscharfe davor ist nur Platzhaltertext. Lokal ohne Datenbank: leads-demo.html (src/markt/demo.js). */
const IC = /*%%ICONS%%*/{};
IC.lock = '<rect x="5" y="11" width="14" height="10" rx="3"/><path class="bow" d="M8 11V7.5a4 4 0 018 0V11"/>';
IC.pin = '<path d="M12 21s-7-5.7-7-11a7 7 0 0114 0c0 5.300-7 11-7 11z"/><circle cx="12" cy="10" r="2.500"/>';
IC.wallet = '<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 10h18M16 15h1.500"/><path d="M6 6l9-3 1.500 3"/>';
const I = (n, s) => '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"' + (s ? ' style="width:' + s + 'px;height:' + s + 'px"' : '') + '>' + (IC[n] || '') + '</svg>';
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const eur = c => (c / 100).toLocaleString('de-DE', {style:'currency', currency:'EUR', minimumFractionDigits:c % 100 ? 2 : 0, maximumFractionDigits:2});
const CALM = matchMedia('(prefers-reduced-motion: reduce)');
const ago = t => { const m = Math.max(0, Math.round((Date.now() - Date.parse(t)) / 6e4)); return m < 1 ? 'gerade eben' : m < 60 ? 'vor ' + m + ' Min.' : m < 1440 ? 'vor ' + Math.round(m / 60) + ' Std.' : m < 2880 ? 'gestern' : 'vor ' + Math.round(m / 1440) + ' Tagen'; };
const left = t => { const h = (Date.parse(t) - Date.now()) / 36e5; return h <= 0 ? '' : h < 24 ? 'noch ' + Math.max(1, Math.floor(h)) + ' Std.' : 'noch ' + Math.round(h / 24) + (h < 36 ? ' Tag' : ' Tage'); };
const date = t => new Date(t).toLocaleString('de-DE', {day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit'});
/* Raum aus den ersten zwei PLZ-Ziffern: nur zur Orientierung, die genaue PLZ gibt es nach dem Kauf */
const REGION = {'01':'Dresden','02':'Görlitz','03':'Cottbus','04':'Leipzig','06':'Halle','07':'Gera','08':'Zwickau','09':'Chemnitz',10:'Berlin',12:'Berlin',13:'Berlin',14:'Potsdam',15:'Frankfurt (Oder)',16:'Oranienburg',17:'Neubrandenburg',18:'Rostock',19:'Schwerin',20:'Hamburg',21:'Lüneburg',22:'Hamburg',23:'Lübeck',24:'Kiel',25:'Husum',26:'Oldenburg',27:'Bremerhaven',28:'Bremen',29:'Celle',30:'Hannover',31:'Hildesheim',32:'Herford',33:'Bielefeld',34:'Kassel',35:'Gießen',36:'Fulda',37:'Göttingen',38:'Braunschweig',39:'Magdeburg',40:'Düsseldorf',41:'Mönchengladbach',42:'Wuppertal',44:'Dortmund',45:'Essen',46:'Oberhausen',47:'Duisburg',48:'Münster',49:'Osnabrück',50:'Köln',51:'Köln',52:'Aachen',53:'Bonn',54:'Trier',55:'Mainz',56:'Koblenz',57:'Siegen',58:'Hagen',59:'Hamm',60:'Frankfurt',61:'Bad Homburg',63:'Offenbach',64:'Darmstadt',65:'Wiesbaden',66:'Saarbrücken',67:'Ludwigshafen',68:'Mannheim',69:'Heidelberg',70:'Stuttgart',71:'Ludwigsburg',72:'Tübingen',73:'Esslingen',74:'Heilbronn',75:'Pforzheim',76:'Karlsruhe',77:'Offenburg',78:'Villingen-Schwenningen',79:'Freiburg',80:'München',81:'München',82:'Starnberg',83:'Rosenheim',84:'Landshut',85:'Ingolstadt',86:'Augsburg',87:'Kempten',88:'Ravensburg',89:'Ulm',90:'Nürnberg',91:'Erlangen',92:'Amberg',93:'Regensburg',94:'Passau',95:'Bayreuth',96:'Bamberg',97:'Würzburg',98:'Suhl',99:'Erfurt'};
const region = z => REGION[String(z || '').slice(0, 2)] || '';
const grade = s => s >= 80 ? ['Sehr gut', 'top'] : s >= 60 ? ['Gut', 'good'] : s >= 40 ? ['Mittel', 'mid'] : ['Schwach', 'low'];
const STATUS = [['neu', 'Neu'], ['kontaktiert', 'Kontaktiert'], ['angebot', 'Angebot'], ['gewonnen', 'Gewonnen'], ['verloren', 'Verloren']];
const REASONS = ['Nummer falsch', 'Nicht erreichbar', 'Doppelt erhalten', 'Kein Interesse angefragt', 'Angaben falsch'];

let sb = null, call = null, seen = null, pollT = null;
const S = {me:null, user:null, tab:'markt', as:null, sort:'neu', top:false, feed:[], mine:{sales:[], ledger:[]}, adm:null, ready:false};
const buyer = () => S.me && S.me.client;
const asArg = () => S.as ? {p_client:S.as} : {};

/* ---------- Bausteine ---------- */
function ring(s, big){
  const g = grade(s), r = 21, c = 2 * Math.PI * r;
  return '<span class="ring ' + g[1] + (big ? ' big' : '') + '" role="img" aria-label="Score ' + s + ' von 100, ' + g[0] + '"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="' + r + '"/><circle class="v" cx="24" cy="24" r="' + r + '" style="stroke-dasharray:' + c.toFixed(1) + ';--c:' + c.toFixed(1) + ';stroke-dashoffset:' + (c * (1 - s / 100)).toFixed(1) + '"/></svg><b>' + s + '</b></span>';
}
const place = z => region(z) ? 'Raum ' + region(z) : 'PLZ ' + z;
const slots = o => o.max === 1 ? 'Exklusiv, nur ein Käufer' : 'Noch ' + (o.max - o.sold) + ' von ' + o.max + ' Plätzen';
const facts = a => a.map(x => '<div><dt>' + esc(x.label) + '</dt><dd>' + esc(x.value) + '</dd></div>').join('');
const veil = o => '<div class="veil"><span class="lk">' + I('lock', 17) + '</span><div aria-hidden="true"><b class="bl">Maxima Mustermann</b>' + (o.phone ? '<i class="bl">0150 12 34 56 78</i>' : '') + (o.email ? '<i class="bl">name@beispiel.de</i>' : '') + '</div><span class="sr">Kontaktdaten sind bis zum Freischalten gesperrt</span></div>';
function parts(a){ return '<ul class="parts">' + a.map(x => '<li><span>' + esc(x.label) + '</span><small>' + esc(x.note) + '</small><i><u style="--v:' + (x.m ? x.p / x.m : 0) + '"></u></i></li>').join('') + '</ul>'; }
function toast(msg, label, fn){
  let w = $('.toasts'); if(!w){ w = document.createElement('div'); w.className = 'toasts'; w.setAttribute('role', 'status'); document.body.append(w); }
  const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = esc(msg) + (label ? '<button>' + esc(label) + '</button>' : '');
  const bye = () => { t.classList.add('out'); setTimeout(() => t.remove(), 220); };
  if(label) t.lastChild.onclick = () => { bye(); fn(); };
  w.append(t); setTimeout(bye, label ? 7000 : 3600);
}
const oops = e => toast(String(e && e.message || e).replace(/^.*?(Failed to fetch|NetworkError).*$/i, 'Keine Verbindung. Bitte gleich noch einmal versuchen.'));

/* ---------- Blatt: am Rechner mittig, auf dem Handy von unten (ziehbar) ---------- */
function sheet(html, opts){
  opts = opts || {};
  const bg = document.createElement('div'), back = document.activeElement; bg.className = 'bg';
  bg.innerHTML = '<div class="sheet' + (opts.slim ? ' slim' : '') + '" role="dialog" aria-modal="true" aria-label="' + esc(opts.label || 'Details') + '" tabindex="-1"><div class="grab"></div><button class="cls" data-close aria-label="Schließen">' + I('x', 16) + '</button><div class="sc"></div></div>';
  const el = bg.firstChild, sc = $('.sc', el); sc.innerHTML = html;
  let done = false;
  const close = () => { if(done) return; done = true; document.removeEventListener('keydown', key); bg.classList.add('out'); setTimeout(() => bg.remove(), CALM.matches ? 120 : 240); if(back && back.isConnected) back.focus({preventScroll:true}); if(opts.onClose) opts.onClose(); };
  const key = e => {
    if($$('.bg:not(.out)').pop() !== bg) return;
    if(e.key === 'Escape') return close();
    if(e.key !== 'Tab') return;
    const f = $$('button:not([disabled]),a[href],input,select,textarea,[tabindex="0"]', el).filter(x => x.offsetParent); if(!f.length) return;
    const a = document.activeElement; if(e.shiftKey && (a === f[0] || a === el)){ e.preventDefault(); f[f.length - 1].focus(); } else if(!e.shiftKey && a === f[f.length - 1]){ e.preventDefault(); f[0].focus(); }
  };
  bg.addEventListener('pointerdown', e => { if(e.target === bg) close(); });
  bg.addEventListener('click', e => { if(e.target.closest('[data-close]')) close(); });
  document.addEventListener('keydown', key);
  /* Ziehen am Griff: folgt dem Finger 1:1, schließt bei Schwung oder nach einem Drittel */
  const grab = $('.grab', el); let d = null;
  grab.addEventListener('pointerdown', e => { if(d) return; d = {id:e.pointerId, y:e.clientY, dy:0, t:e.timeStamp, v:0, l:e.clientY}; grab.setPointerCapture(e.pointerId); el.style.transition = 'none'; });
  grab.addEventListener('pointermove', e => { if(!d || e.pointerId !== d.id) return; d.v = (e.clientY - d.l) / Math.max(1, e.timeStamp - d.t); d.l = e.clientY; d.t = e.timeStamp; d.dy = e.clientY - d.y; el.style.transform = 'translateY(' + (d.dy < 0 ? d.dy * .15 : d.dy) + 'px)'; });
  const end = e => { if(!d || e.pointerId !== d.id) return; const x = d; d = null; el.style.transition = ''; if(x.dy > 0 && (x.v > .35 || x.dy > el.offsetHeight / 3)) close(); else el.style.transform = ''; };
  grab.addEventListener('pointerup', end); grab.addEventListener('pointercancel', end);
  document.body.append(bg); el.focus({preventScroll:true});
  return {el, sc, close};
}

/* ---------- Rahmen ---------- */
const TABS = [['markt', 'Marktplatz', 'grid'], ['meine', 'Meine Leads', 'users'], ['konto', 'Guthaben', 'wallet']];
function frame(){
  const adm = S.me.admin && !S.as, tabs = adm ? [] : TABS;
  $('#app').innerHTML = (S.as ? '<div class="asb"><span>Testansicht als <b>' + esc(buyer() ? buyer().name : '') + '</b></span><button data-a="asEnd">Beenden</button></div>' : '')
    + '<header class="hd"><a class="logo" href="/leads" data-a="home"><img src="' + MARK + '" alt=""><span>TapTell <b>Leads</b></span><em>Beta</em></a>'
    + (tabs.length ? '<nav class="tabs" aria-label="Bereiche"><i class="ind" aria-hidden="true"></i>' + tabs.map(t => '<button data-a="tab" data-v="' + t[0] + '">' + I(t[2], 20) + '<span>' + t[1] + '</span></button>').join('') + '</nav>' : '<span class="tabs none"></span>')
    + '<div class="rt">' + (buyer() ? '<button class="bal" data-a="tab" data-v="konto" aria-label="Guthaben"><span id="bal" data-c="' + buyer().balance + '">' + eur(buyer().balance) + '</span></button>' : '')
    + '<button class="ib" data-a="theme" aria-label="Hell oder dunkel">' + I(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon', 17) + '</button><a class="ib" href="' + (window.TTL_DEMO ? '#' : '/app') + '" aria-label="Zum Dashboard" title="Zum Dashboard">' + I('ext', 17) + '</a></div></header><main id="main"></main>';
  paint();
}
function mark(){
  $$('.tabs button').forEach(b => { const on = b.dataset.v === S.tab; b.classList.toggle('on', on); on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); });
  const on = $('.tabs .on'), ind = $('.tabs .ind'); if(on && ind){ ind.style.transform = 'translateX(' + on.offsetLeft + 'px)'; ind.style.width = on.offsetWidth + 'px'; if(!ind.dataset.ok) requestAnimationFrame(() => { ind.dataset.ok = 1; }); }
}
function paint(){ const m = $('#main'); if(!m) return; mark(); m.className = S.tab; m.innerHTML = S.me.admin && !S.as ? vAdmin() : S.tab === 'meine' ? vMine() : S.tab === 'konto' ? vKonto() : vMarkt(); if($('#grid')) cards(false); }
/* Guthaben zählt sichtbar zum neuen Stand */
function balance(to){
  const b = $('#bal'); if(buyer()) buyer().balance = to; if(!b) return;
  const from = +b.dataset.c; b.dataset.c = to; if(from === to) return;
  if(CALM.matches){ b.textContent = eur(to); return; }
  const t0 = performance.now(), run = t => { if(+b.dataset.c !== to) return; const k = Math.min(1, (t - t0) / 650), e = 1 - Math.pow(1 - k, 4); b.textContent = eur(k === 1 ? to : Math.round((from + (to - from) * e) / 100) * 100); if(k < 1) requestAnimationFrame(run); }; requestAnimationFrame(run);
}

/* ---------- Marktplatz ---------- */
function vMarkt(){
  const b = buyer(), area = b.zips.length ? 'PLZ ' + b.zips.slice(0, 4).join(', ') + (b.zips.length > 4 ? ' und weiteren' : '') : 'ganz Deutschland';
  return '<div class="hero"><h1>Neue Anfragen.<br><span>Bereit für deinen Anruf.</span></h1><p>' + esc(b.branches.length ? b.branches.join(', ') : 'Alle Branchen') + ' aus ' + esc(area) + '. Du zahlst nur, was du freischaltest.</p></div>'
    + '<div class="bar"><div class="seg" role="group" aria-label="Sortierung">' + [['neu', 'Neueste'], ['score', 'Beste'], ['preis', 'Günstigste']].map(x => '<button data-a="sort" data-v="' + x[0] + '" aria-pressed="' + (S.sort === x[0]) + '">' + x[1] + '</button>').join('') + '</div><button class="chip" data-a="top" aria-pressed="' + S.top + '">' + I('star', 14) + 'Nur Score ab 80</button></div><div class="grid" id="grid"></div>';
}
function card(o, i, fresh){
  const g = grade(o.score);
  return '<article class="card' + (fresh ? ' in' : '') + '" data-id="' + esc(o.id) + '" data-a="open" style="--i:' + Math.min(i, 8) + '"><header>' + ring(o.score) + '<div><h2>' + esc(o.branch) + '</h2><p>' + I('pin', 13) + esc(place(o.zip)) + '</p></div><time>' + ago(o.created_at) + '</time></header>'
    + '<dl>' + facts(o.preview.slice(0, 4)) + '</dl>' + veil(o)
    + '<footer><div><b>' + eur(o.price) + '</b><small>' + slots(o) + '</small></div><button class="btn pri" data-a="open" data-id="' + esc(o.id) + '" aria-label="' + esc(o.branch + ', ' + place(o.zip) + ', Score ' + o.score + ', ' + g[0]) + ', für ' + eur(o.price) + ' ansehen und freischalten">Freischalten</button></footer></article>';
}
function shown(){
  const by = {neu:(a, b) => Date.parse(b.created_at) - Date.parse(a.created_at), score:(a, b) => b.score - a.score, preis:(a, b) => a.price - b.price}[S.sort];
  return S.feed.filter(o => !S.top || o.score >= 80).sort(by);
}
/* Karten neu zeichnen; verbleibende gleiten an ihren neuen Platz */
function cards(move){
  const g = $('#grid'); if(!g) return; const was = {}, list = shown();
  $$('.card', g).forEach(c => { was[c.dataset.id] = c.getBoundingClientRect(); });
  g.innerHTML = list.length ? list.map((o, i) => card(o, i, !was[o.id])).join('')
    : '<div class="none0"><span>' + I('bell', 22) + '</span><h2>' + (S.feed.length ? 'Kein Lead mit Score ab 80' : 'Gerade ist nichts Neues da') + '</h2><p>' + (S.feed.length ? 'Schalte den Filter aus, dann siehst du alle.' : 'Sobald eine passende Anfrage eingeht, erscheint sie hier von selbst.') + '</p></div>';
  if(move && !CALM.matches) $$('.card', g).forEach(c => { const a = was[c.dataset.id]; if(!a) return; const b = c.getBoundingClientRect(), x = a.left - b.left, y = a.top - b.top; if(x || y) c.animate([{transform:'translate(' + x + 'px,' + y + 'px)'}, {transform:'none'}], {duration:280, easing:'cubic-bezier(.77,0,.175,1)'}); });
}
function openOffer(id){
  const o = S.feed.find(x => x.id === id); if(!o) return;
  const b = buyer(), g = grade(o.score), ok = b.balance >= o.price;
  const s = sheet('<div class="sh">' + ring(o.score, true) + '<div><h2>' + esc(o.branch) + '</h2><p>' + esc(place(o.zip)) + ' · ' + ago(o.created_at) + '</p></div></div>'
    + '<div id="ct">' + veil(o) + '</div><dl class="all">' + facts(o.preview) + '</dl><details class="why"><summary><span>Score ' + o.score + ' · ' + g[0] + '</span>' + I('chevDown', 16) + '</summary>' + parts(o.parts) + '<p>Automatisch aus den Angaben berechnet. Geprüft wird, ob sie plausibel sind, nicht die Person selbst.</p></details>'
    + '<div class="buy"><div class="sum"><span>' + slots(o) + '</span><span>' + (ok ? 'Guthaben danach ' + eur(b.balance - o.price) : 'Dein Guthaben: ' + eur(b.balance)) + '</span></div><button class="btn pri xl" id="go"' + (ok ? '' : ' disabled') + '><span>' + (ok ? 'Für ' + eur(o.price) + ' freischalten' : 'Guthaben reicht nicht') + '</span></button><small>Stimmt etwas nicht, kannst du den Lead 3 Tage lang reklamieren.</small></div>', {label:o.branch + ', ' + place(o.zip), onClose:() => cards(true)});
  $('#go', s.el).onclick = async e => {
    const btn = e.currentTarget; btn.classList.add('busy'); btn.disabled = true;
    try{
      const sale = await call('market_buy', Object.assign({p_offer:o.id, p_price:o.price}, asArg()));
      S.feed = S.feed.filter(x => x.id !== o.id); S.mine.sales.unshift(sale); S.mine.ledger.unshift({amount:-sale.price, kind:'purchase', note:'', at:sale.created_at});
      balance(b.balance - sale.price);
      $('#ct', s.el).innerHTML = contact(sale, true);
      $('.buy', s.el).innerHTML = '<div class="acts">' + acts(sale) + '</div><small>Gespeichert unter „Meine Leads“.</small>';
      const f = $('.acts a', s.el); if(f) f.focus({preventScroll:true}); s.sc.scrollTo({top:0, behavior:CALM.matches ? 'auto' : 'smooth'});
    }catch(err){ btn.classList.remove('busy'); btn.disabled = false; oops(err); if(/vergeben|angeboten|Preis/.test(err.message)){ s.close(); load(); } }
  };
}
const telHref = p => 'tel:' + String(p).replace(/[^\d+]/g, '');
function contact(x, fresh){
  if(!x.contact) return '<div class="veil"><span class="lk">' + I('lock', 17) + '</span><p>' + (x.gone ? 'Die Kontaktdaten wurden auf Wunsch der Person gelöscht.' : 'Reklamation angenommen, dein Guthaben ist zurück.') + '</p></div>';
  const c = x.contact; return '<div class="veil open' + (fresh ? ' rev' : '') + '"><span class="lk">' + I(fresh ? 'lock' : 'user', 17) + '</span><div><b>' + esc(c.name || 'Ohne Namen') + '</b>' + (c.phone ? '<a href="' + esc(telHref(c.phone)) + '">' + esc(c.phone) + '</a>' : '') + (c.email ? '<a href="mailto:' + esc(c.email) + '">' + esc(c.email) + '</a>' : '') + '</div></div>';
}
const acts = x => !x.contact ? '' : (x.contact.phone ? '<a class="btn pri xl" href="' + esc(telHref(x.contact.phone)) + '">' + I('tel', 17) + 'Anrufen</a>' : '') + (x.contact.email ? '<a class="btn xl" href="mailto:' + esc(x.contact.email) + '">' + I('mail', 17) + 'E-Mail</a>' : '');

/* ---------- Meine Leads ---------- */
const stName = s => (STATUS.find(x => x[0] === s) || ['', s])[1];
const CL = {open:['Reklamation wird geprüft', 'mid'], accepted:['Erstattet', 'top'], rejected:['Reklamation abgelehnt', 'low']};
function vMine(){
  const l = S.mine.sales, won = l.filter(x => x.status === 'gewonnen').length;
  return '<div class="hero s"><h1>Meine Leads</h1><p>' + (l.length ? l.length + ' freigeschaltet' + (won ? ', ' + won + ' gewonnen' : '') : 'Hier sammeln sich deine freigeschalteten Anfragen.') + '</p></div>'
    + (l.length ? '<div class="list">' + l.map(x => '<button class="row" data-a="sale" data-id="' + esc(x.id) + '">' + ring(x.score) + '<span class="g"><b>' + esc(x.contact ? x.contact.name || 'Ohne Namen' : 'Gesperrt') + '</b><small>' + esc(x.branch + ' · ' + place(x.zip)) + '</small></span><span class="pl ' + (x.claim ? CL[x.claim][1] : 'st-' + x.status) + '">' + (x.claim ? CL[x.claim][0] : stName(x.status)) + '</span><time>' + ago(x.created_at) + '</time>' + I('right', 16) + '</button>').join('') + '</div>'
      : '<div class="none0"><span>' + I('lock', 22) + '</span><h2>Noch nichts freigeschaltet</h2><p>Such dir auf dem Marktplatz eine passende Anfrage aus.</p><button class="btn pri" data-a="tab" data-v="markt">Zum Marktplatz</button></div>');
}
function openSale(id){
  const x = S.mine.sales.find(y => y.id === id); if(!x) return;
  const can = !x.claim && Date.parse(x.claim_until) > Date.now();
  const s = sheet('<div class="sh">' + ring(x.score, true) + '<div><h2>' + esc(x.branch) + '</h2><p>' + esc(x.zip + (region(x.zip) ? ', Raum ' + region(x.zip) : '')) + ' · ' + eur(x.price) + '</p></div></div>' + contact(x)
    + (x.contact ? '<div class="acts">' + acts(x) + '</div><div class="seg full" role="group" aria-label="Status">' + STATUS.map(t => '<button data-st="' + t[0] + '" aria-pressed="' + (x.status === t[0]) + '">' + t[1] + '</button>').join('') + '</div><label class="fld"><span>Notizen</span><textarea id="nt" rows="3" maxlength="4000" placeholder="Was habt ihr besprochen?">' + esc(x.notes) + '</textarea></label>' : '')
    + (x.fields.length ? '<h3>Angaben</h3><dl class="all">' + facts(x.fields.filter(y => !x.contact || ![x.contact.email, x.contact.phone].includes(y.value))) + '</dl>' : '')
    + '<details class="why"><summary><span>Einwilligung</span>' + I('chevDown', 16) + '</summary><p>' + esc(String(x.consent_text || 'Kein Wortlaut gespeichert').replace(/\*\*|==|\[([^\]]+)\]\([^)]+\)/g, '$1')) + '</p><p>Erteilt am ' + date(x.consent_at) + '</p></details>'
    + (x.claim ? '<div class="note"><b>' + CL[x.claim][0] + '</b><p>' + esc(x.claim_reason) + (x.claim_reply ? '<br>' + esc(x.claim_reply) : '') + '</p></div>' : can ? '<button class="lnk" id="cl">Stimmt etwas nicht? Reklamieren (' + left(x.claim_until) + ')</button>' : ''), {label:x.contact ? x.contact.name : x.branch, onClose:() => { flush(); if(S.tab === 'meine') paint(); }});
  let t = null; const store = () => call('market_sale_update', Object.assign({p_sale:x.id, p_status:x.status, p_notes:x.notes}, asArg())).catch(oops), flush = () => { if(t){ clearTimeout(t); t = null; store(); } };
  $$('[data-st]', s.el).forEach(b => { b.onclick = () => { x.status = b.dataset.st; $$('[data-st]', s.el).forEach(y => y.setAttribute('aria-pressed', y === b)); store(); }; });
  if($('#nt', s.el)) $('#nt', s.el).oninput = e => { x.notes = e.target.value; clearTimeout(t); t = setTimeout(() => { t = null; store(); }, 900); };
  if($('#cl', s.el)) $('#cl', s.el).onclick = () => claim(x, s);
}
function claim(x, parent){
  let why = ''; const s = sheet('<div class="sh"><div><h2>Lead reklamieren</h2><p>Wir prüfen das und erstatten berechtigte Fälle auf dein Guthaben. Danach sind die Kontaktdaten wieder gesperrt.</p></div></div><div class="opts" role="group" aria-label="Grund">' + REASONS.map(r => '<button data-r="' + r + '" aria-pressed="false">' + r + '</button>').join('') + '</div><label class="fld"><span>Was ist passiert? (optional)</span><textarea id="cn" rows="3" maxlength="1000"></textarea></label><button class="btn pri xl" id="cs" disabled><span>Reklamation senden</span></button>', {slim:true, label:'Lead reklamieren'});
  $$('[data-r]', s.el).forEach(b => { b.onclick = () => { why = b.dataset.r; $$('[data-r]', s.el).forEach(y => y.setAttribute('aria-pressed', y === b)); $('#cs', s.el).disabled = false; }; });
  $('#cs', s.el).onclick = async e => { const b = e.currentTarget; b.disabled = true; b.classList.add('busy'); try{ Object.assign(x, await call('market_claim', Object.assign({p_sale:x.id, p_reason:why, p_note:$('#cn', s.el).value}, asArg()))); s.close(); parent.close(); toast('Reklamation gesendet'); }catch(err){ b.disabled = false; b.classList.remove('busy'); oops(err); } };
}

/* ---------- Guthaben ---------- */
const KIND = {topup:'Aufladung', purchase:'Lead freigeschaltet', refund:'Erstattung'};
function vKonto(){
  const b = buyer(), l = S.mine.ledger;
  return '<div class="hero s"><p>Dein Guthaben</p><h1 class="num">' + eur(b.balance) + '</h1></div><div class="two"><section><h3>Deine Suche</h3><dl class="all one"><div><dt>Branchen</dt><dd>' + esc(b.branches.join(', ') || 'Alle') + '</dd></div><div><dt>Gebiet</dt><dd>' + (b.zips.length ? 'PLZ ' + esc(b.zips.join(', ')) : 'Ganz Deutschland') + '</dd></div></dl><p class="hint">Aufladen und Gebiet ändern übernimmt während der Beta dein Ansprechpartner bei TapTell.</p></section><section><h3>Bewegungen</h3>' + (l.length ? '<ul class="led">' + l.map(x => '<li><span>' + (KIND[x.kind] || '') + '<small>' + esc([x.note, date(x.at)].filter(Boolean).join(' · ')) + '</small></span><b class="' + (x.amount > 0 ? 'pos' : '') + '">' + (x.amount > 0 ? '+' : '') + eur(x.amount) + '</b></li>').join('') + '</ul>' : '<p class="hint">Noch keine Bewegungen.</p>') + '</section></div>';
}

/* ---------- Verwaltung (nur Admin) ---------- */
function vAdmin(){
  const a = S.adm; if(!a) return '';
  const open = a.offers.filter(o => o.status === 'open' && !o.expired), cl = a.sales.filter(s => s.claim === 'open'), net = a.sales.filter(s => s.claim !== 'accepted').reduce((n, s) => n + s.price, 0);
  const ost = o => o.status === 'held' ? ['Zurückgehalten: ' + o.held, 'low'] : o.status === 'withdrawn' ? ['Pausiert', 'mid'] : o.status === 'sold' ? ['Verkauft', 'top'] : o.expired ? ['Abgelaufen', ''] : [o.sold ? o.sold + ' von ' + o.max + ' verkauft' : 'Im Angebot', 'good'];
  const sec = (t, n, body, empty) => '<section class="sec"><h3>' + t + (n ? '<em>' + n + '</em>' : '') + '</h3>' + (n ? '<div class="list">' + body + '</div>' : '<p class="hint">' + empty + '</p>') + '</section>';
  return '<div class="hero s"><h1>Verwaltung</h1><p>Funnels und Kunden stellst du wie gewohnt im Dashboard ein. Hier siehst du, was daraus wird.</p></div><div class="kpis">' + [['Im Angebot', open.length], ['Verkauft', a.sales.length], ['Umsatz (Testguthaben)', eur(net)], ['Offene Reklamationen', cl.length]].map(k => '<div><b>' + k[1] + '</b><span>' + k[0] + '</span></div>').join('') + '</div>'
    + (cl.length ? sec('Reklamationen', cl.length, cl.map(s => '<div class="row"><span class="g"><b>' + esc(s.name || 'Gelöschter Lead') + '</b><small>' + esc([s.client, s.phone, s.claim_reason, s.claim_note].filter(Boolean).join(' · ')) + '</small></span><b>' + eur(s.price) + '</b><button class="btn" data-a="dec" data-id="' + esc(s.id) + '" data-v="">Ablehnen</button><button class="btn pri" data-a="dec" data-id="' + esc(s.id) + '" data-v="1">Erstatten</button></div>').join('')) : '')
    + sec('Käufer', a.buyers.length, a.buyers.map(b => '<div class="row"><span class="g"><b>' + esc(b.name) + '</b><small>' + esc((b.branches.join(', ') || 'Alle Branchen') + ' · ' + (b.zips.length ? 'PLZ ' + b.zips.join(', ') : 'bundesweit') + ' · ' + b.bought + ' gekauft') + '</small></span><span class="pl ' + (b.enabled ? 'top' : '') + '">' + (b.enabled ? 'Aktiv' : 'Aus') + '</span><b>' + eur(b.balance) + '</b><button class="btn" data-a="top0" data-id="' + esc(b.id) + '">Guthaben</button><button class="btn pri" data-a="as" data-id="' + esc(b.id) + '"' + (b.enabled ? '' : ' disabled') + '>Ansicht testen</button></div>').join(''), 'Noch keine Käufer. Im Dashboard unter Kunden → Kunde → „Marktplatz“ einschalten.')
    + sec('Funnels', a.funnels.length, a.funnels.map(f => '<div class="row"><span class="g"><b>' + esc(f.name) + '</b><small>' + esc(f.branch) + ' · ' + eur(f.price) + ' pro Lead</small></span><span class="pl ' + (f.enabled && f.live ? 'top' : '') + '">' + (f.enabled ? f.live ? 'Verkauft Leads' : 'Noch nicht live' : 'Aus') + '</span></div>').join(''), 'Noch kein Funnel. Im Editor unter Funnel → „Marktplatz“ einschalten.')
    + sec('Leads', a.offers.length, a.offers.map(o => { const t = ost(o); return '<div class="row">' + ring(o.score) + '<span class="g"><b>' + esc(o.name || 'Ohne Namen') + '</b><small>' + esc([o.funnel, o.zip, ago(o.created_at)].filter(Boolean).join(' · ')) + '</small></span><span class="pl ' + t[1] + '">' + esc(t[0]) + '</span><b>' + eur(o.price) + '</b>' + (o.status === 'withdrawn' || (o.status === 'open' && !o.expired) ? '<button class="btn" data-a="wd" data-id="' + esc(o.id) + '" data-v="' + (o.status === 'open' ? 1 : '') + '">' + (o.status === 'open' ? 'Pausieren' : 'Anbieten') + '</button>' : '') + '</div>'; }).join(''), 'Noch keine Leads eingegangen.');
}
function topup(id){
  const b = S.adm.buyers.find(x => x.id === id), s = sheet('<div class="sh"><div><h2>Testguthaben</h2><p>' + esc(b.name) + ' hat ' + eur(b.balance) + '. Mit Minus ziehst du etwas ab.</p></div></div><label class="fld"><span>Betrag in Euro</span><input id="am" inputmode="decimal" value="500"></label><label class="fld"><span>Notiz</span><input id="an" maxlength="200" placeholder="z. B. Startguthaben"></label><button class="btn pri xl" id="ok"><span>Buchen</span></button>', {slim:true, label:'Testguthaben'});
  $('#am', s.el).select();
  $('#ok', s.el).onclick = async () => { const n = Math.round(parseFloat($('#am', s.el).value.replace(/\.(?=\d{3})/g, '').replace(',', '.')) * 100); if(!n) return toast('Bitte einen Betrag eingeben'); try{ await call('market_topup', {p_client:id, p_amount:n, p_note:$('#an', s.el).value}); s.close(); await load(); toast('Gebucht'); }catch(e){ oops(e); } };
}

/* ---------- Laden, Abgleich, Anmeldung ---------- */
async function load(quiet){
  S.me = await call('market_me', asArg());
  if(S.me.admin && !S.as){ S.adm = await call('market_admin', {}); if(!quiet || !$('.bg')) frameOrPaint(); return; }
  if(!buyer() || !buyer().enabled) return closed();
  const r = await Promise.all([call('market_feed', asArg()), call('market_mine', asArg())]), first = !seen, fresh = r[0].filter(o => seen && !seen.has(o.id));
  seen = new Set([...(seen || []), ...r[0].map(o => o.id)]); S.feed = r[0];
  if(!$('.bg')) S.mine = r[1];
  if(first || !quiet || !$('#main')) return frameOrPaint();
  if($('#bal')) balance(buyer().balance);
  if($('#grid') && !$('.bg')) cards(true);
  if(fresh.length) toast(fresh.length === 1 ? 'Neue Anfrage: ' + fresh[0].branch + ', ' + place(fresh[0].zip) : fresh.length + ' neue Anfragen', 'Ansehen', () => { S.tab = 'markt'; S.sort = 'neu'; S.top = false; paint(); scrollTo({top:0}); });
}
let shell = ''; function frameOrPaint(){ const k = (S.me.admin ? 'a' : 'b') + (S.as || '') ; if(shell !== k || !$('#main')){ shell = k; frame(); } else { if($('#bal')) balance(buyer().balance); paint(); } }
function closed(){ $('#app').innerHTML = '<div class="gate"><div><img src="' + MARK + '" alt=""><h1>TapTell Leads</h1><p>Dein Zugang ist noch nicht freigeschaltet. Sprich deinen Ansprechpartner bei TapTell an.</p><a class="btn" href="/app">Zum Dashboard</a></div></div>'; }
function poll(){ clearInterval(pollT); let last = Date.now(); const go = () => { if(document.hidden || !S.me || Date.now() - last < 5000) return; last = Date.now(); load(true).catch(() => {}); }; pollT = setInterval(go, 30000); document.addEventListener('visibilitychange', go); }
function login(){
  $('#app').innerHTML = '<div class="gate"><form id="lf"><img src="' + MARK + '" alt=""><h1>TapTell Leads</h1><p>Anfragen aus deiner Region. Melde dich mit deinem TapTell-Zugang an.</p><label class="fld"><span>E-Mail</span><input id="lm" type="email" autocomplete="username" autocapitalize="none" required></label><label class="fld"><span>Passwort</span><input id="lp" type="password" autocomplete="current-password" required></label><p class="err" role="alert"></p><button class="btn pri xl"><span>Anmelden</span></button><a class="lnk" href="/app">Passwort vergessen?</a></form></div>';
  $('#lf').onsubmit = async e => { e.preventDefault(); const b = $('#lf .btn'); b.disabled = true; b.classList.add('busy'); const r = await sb.auth.signInWithPassword({email:$('#lm').value.trim().toLowerCase(), password:$('#lp').value}); if(r.error){ b.disabled = false; b.classList.remove('busy'); $('.err').textContent = /Invalid login/.test(r.error.message) ? 'E-Mail oder Passwort falsch.' : r.error.message; return; } start(); };
}
async function start(){
  try{ const als = /^#als=(.+)/.exec(location.hash); if(als){ S.as = decodeURIComponent(als[1]); history.replaceState(null, '', location.pathname); } await load(); poll(); }
  catch(e){ $('#app').innerHTML = '<div class="gate"><div><h1>Gerade nicht erreichbar</h1><p>' + (/market_me|schema cache|function/i.test(e.message) ? 'Der Marktplatz ist noch nicht eingerichtet.' : 'Bitte versuche es gleich noch einmal.') + '</p><a class="btn" href="/app">Zum Dashboard</a></div></div>'; }
}
const ACT = {
  home(el, e){ e.preventDefault(); S.tab = 'markt'; paint(); scrollTo({top:0}); },
  tab(el){ const v = el.dataset.v; if(S.tab === v) return; S.tab = v; paint(); scrollTo({top:0}); },
  sort(el){ S.sort = el.dataset.v; $$('[data-a=sort]').forEach(b => b.setAttribute('aria-pressed', b === el)); cards(true); },
  top(el){ S.top = !S.top; el.setAttribute('aria-pressed', S.top); cards(true); },
  open(el){ openOffer(el.dataset.id); }, sale(el){ openSale(el.dataset.id); },
  theme(el){ const d = document.documentElement, t = d.dataset.theme === 'dark' ? 'light' : 'dark'; d.dataset.theme = t; try{ localStorage.setItem('tt-theme', t); }catch(e){} el.innerHTML = I(t === 'dark' ? 'sun' : 'moon', 17); },
  as(el){ S.as = el.dataset.id; S.tab = 'markt'; seen = null; load().catch(oops); }, asEnd(){ S.as = null; seen = null; S.tab = 'markt'; load().catch(oops); },
  top0(el){ topup(el.dataset.id); },
  async wd(el){ el.disabled = true; try{ await call('market_withdraw', {p_offer:el.dataset.id, p_off:!!el.dataset.v}); await load(); }catch(e){ el.disabled = false; oops(e); } },
  async dec(el){ $$('button', el.parentNode).forEach(b => { b.disabled = true; }); try{ await call('market_claim_decide', {p_sale:el.dataset.id, p_ok:!!el.dataset.v, p_reply:''}); await load(); toast(el.dataset.v ? 'Erstattet' : 'Abgelehnt'); }catch(e){ oops(e); load().catch(() => {}); } }
};
document.addEventListener('click', e => { const el = e.target.closest('[data-a]'); if(el && ACT[el.dataset.a]) ACT[el.dataset.a](el, e); });
addEventListener('resize', mark);
if(document.fonts && document.fonts.ready) document.fonts.ready.then(mark);
(async () => {
  if(window.TTL_DEMO){ call = window.TTL_DEMO; return start(); }
  const c = window.FS_CONFIG || {}; sb = window.supabase.createClient(c.supabaseUrl, c.supabaseAnonKey);
  call = async (n, a) => { const r = await sb.rpc(n, a); if(r.error) throw new Error(r.error.message); return r.data; };
  const s = await sb.auth.getSession(); s.data && s.data.session ? start() : login();
})();
