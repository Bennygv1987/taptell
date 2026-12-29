/* TapTell Leads: eigener Marktplatz (taptell.de/leads). Gleiche Anmeldung wie das Dashboard, gleiche Oberfläche (src/app.css), sonst eigenständig.
   Alle Daten kommen über die Funktionen aus supabase/leadmarkt.sql. Kontaktdaten erreichen den Browser erst nach dem Kauf,
   das Unscharfe davor ist nur Platzhaltertext. Lokal ohne Datenbank: leads-demo.html (src/markt/demo.js). */
const IC = /*%%ICONS%%*/{};
/* dieselben Gesichter wie bei den Kontakten im Dashboard */
/*%%AVATAR%%*/
const avatar = n => '<span class="avc ba">' + boringAvatar(n || '?') + '</span>';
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
const date = t => new Date(t).toLocaleString('de-DE', {day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit'}).replace(/, 00:00$/, ''); /* Mitternacht = nur der Tag ist bekannt */
/* Raum aus den ersten zwei PLZ-Ziffern: nur zur Orientierung, die genaue PLZ gibt es nach dem Kauf */
const REGION = {'01':'Dresden','02':'Görlitz','03':'Cottbus','04':'Leipzig','06':'Halle','07':'Gera','08':'Zwickau','09':'Chemnitz',10:'Berlin',12:'Berlin',13:'Berlin',14:'Potsdam',15:'Frankfurt (Oder)',16:'Oranienburg',17:'Neubrandenburg',18:'Rostock',19:'Schwerin',20:'Hamburg',21:'Lüneburg',22:'Hamburg',23:'Lübeck',24:'Kiel',25:'Husum',26:'Oldenburg',27:'Bremerhaven',28:'Bremen',29:'Celle',30:'Hannover',31:'Hildesheim',32:'Herford',33:'Bielefeld',34:'Kassel',35:'Gießen',36:'Fulda',37:'Göttingen',38:'Braunschweig',39:'Magdeburg',40:'Düsseldorf',41:'Mönchengladbach',42:'Wuppertal',44:'Dortmund',45:'Essen',46:'Oberhausen',47:'Duisburg',48:'Münster',49:'Osnabrück',50:'Köln',51:'Köln',52:'Aachen',53:'Bonn',54:'Trier',55:'Mainz',56:'Koblenz',57:'Siegen',58:'Hagen',59:'Hamm',60:'Frankfurt',61:'Bad Homburg',63:'Offenbach',64:'Darmstadt',65:'Wiesbaden',66:'Saarbrücken',67:'Ludwigshafen',68:'Mannheim',69:'Heidelberg',70:'Stuttgart',71:'Ludwigsburg',72:'Tübingen',73:'Esslingen',74:'Heilbronn',75:'Pforzheim',76:'Karlsruhe',77:'Offenburg',78:'Villingen-Schwenningen',79:'Freiburg',80:'München',81:'München',82:'Starnberg',83:'Rosenheim',84:'Landshut',85:'Ingolstadt',86:'Augsburg',87:'Kempten',88:'Ravensburg',89:'Ulm',90:'Nürnberg',91:'Erlangen',92:'Amberg',93:'Regensburg',94:'Passau',95:'Bayreuth',96:'Bamberg',97:'Würzburg',98:'Suhl',99:'Erfurt'};
const region = z => REGION[String(z || '').slice(0, 2)] || '';
const grade = s => s >= 80 ? ['Sehr gut', 'top'] : s >= 60 ? ['Gut', 'good'] : s >= 40 ? ['Mittel', 'mid'] : ['Schwach', 'low'];
const INDUSTRIES = /*%%INDUSTRIES%%*/[];
const STATUS = [['neu', 'Neu'], ['kontaktiert', 'Kontaktiert'], ['angebot', 'Angebot'], ['gewonnen', 'Gewonnen'], ['verloren', 'Verloren']];
const REASONS = ['Nummer falsch', 'Nicht erreichbar', 'Doppelt erhalten', 'Kein Interesse angefragt', 'Angaben falsch'];

/* Foto je Branche (assets/markt, 800 × 480), sonst 3D-Symbol (assets/icons3d) auf farbiger Fläche */
const FOTO = {'Solar & Energie':'solar', 'Sanitär, Heizung, Klima':'bad', 'Garten- & Landschaftsbau':'garten', 'Elektro':'elektro', 'Möbel & Einrichtung':'wohnen', 'Bau & Ausbau':'bau'};
const photo = b => '<img class="ph1" src="/assets/markt/' + FOTO[b] + '.webp" width="800" height="480" alt="" decoding="async" loading="lazy">';
const PIC = {'Schreinerei & Tischlerei':['tools', 'apri'], 'Bau & Ausbau':['brick', 'apri'], 'Garten- & Landschaftsbau':['seedling', 'mint'], 'Solar & Energie':['sun', 'apri'], 'Sanitär, Heizung, Klima':['shower', 'sky'], 'Elektro':['bolt', 'apri'], 'Möbel & Einrichtung':['house', 'brand'], 'Immobilien':['key', 'apri'], 'Gastronomie':['coffee', 'rose'], 'Hotellerie':['bell', 'apri'], 'Freizeit & Tourismus':['flag', 'sky'], 'Events & Verleih':['party', 'rose'], 'Einzelhandel':['cart', 'rose'], 'Gesundheit & Pflege':['heart', 'rose'], 'Beauty & Wellness':['sparkles', 'rose'], 'Fitness & Sport':['trophy', 'mint'], 'Automobil':['car', 'sky'], 'Dienstleistung':['handshake', 'brand'], 'Agentur':['rocket', 'brand']};
const pic = (b, cls) => { const p = PIC[b] || ['briefcase', 'brand']; return '<span class="pic p-' + p[1] + (cls ? ' ' + cls : '') + '" aria-hidden="true">' + (FOTO[b] ? photo(b) : '<img src="/assets/icons3d/' + p[0] + '.webp" width="96" height="96" alt="" decoding="async">') + '</span>'; };
/* Wunschzeit für den Rückruf auf jetzt bezogen: „Jetzt gut erreichbar“, „Heute 17 bis 19 Uhr“, „Morgen …“ */
function reach(cb, now){
  const t = String(cb || '').trim(); if(!t) return null;
  if(/samstag|sonntag|wochenende|montag|dienstag|mittwoch|donnerstag|freitag|werktag/i.test(t)) return {t, now:false};
  const h = now.getHours() + now.getMinutes() / 60, sun = now.getDay() === 0, W = {vormittag:[9, 12], morgens:[8, 11], nachmittag:[14, 17], abend:[17, 20]}, r = [];
  if(/jederzeit|egal|immer/i.test(t)) return !sun && h >= 8 && h < 20 ? {t:'Jetzt gut erreichbar', now:true} : {t:'Tagsüber jederzeit', now:false};
  t.replace(/(\d{1,2})(?:[:.]\d\d)?(?:\s*uhr)?\s*(?:bis|-|–|und)\s*(\d{1,2})/gi, (m, a, b) => { if(+a < +b && +b <= 24) r.push([+a, +b, a + ' bis ' + b + ' Uhr']); });
  if(!r.length) Object.keys(W).forEach(k => { if(new RegExp(k, 'i').test(t)) r.push([W[k][0], W[k][1], {vormittag:'vormittags', morgens:'morgens', nachmittag:'nachmittags', abend:'abends'}[k]]); });
  if(!r.length && /mittag/i.test(t)) r.push([12, 14, 'mittags']);
  if(!r.length) return {t, now:false};
  r.sort((a, b) => a[0] - b[0]);
  if(!sun && r.some(x => h >= x[0] && h < x[1])) return {t:'Jetzt gut erreichbar', now:true};
  const next = !sun && r.find(x => h < x[0]); if(next) return {t:'Heute ' + next[2], now:false};
  return {t:(now.getDay() === 6 ? 'Montag ' : 'Morgen ') + r[0][2], now:false};
}
const reachHtml = (x, s) => { const r = reach(x.callback, new Date()); return r ? '<span class="cbk' + (r.now ? ' now' : '') + '">' + I('clock', s || 14) + esc(r.t) + '</span>' : ''; };
/* Anfragen mit festem Termin (Events & Verleih). Tage als „2027-06-12“, in der Vorschau nur der Monat */
const EV = 'Events & Verleih', evT = d => { const m = d.length === 7; return new Date(d + (m ? '-01' : '') + 'T12:00:00').toLocaleDateString('de-DE', m ? {month:'long', year:'numeric'} : {weekday:'short', day:'numeric', month:'long', year:'numeric'}); };
const evIn = d => { const n = Math.round((Date.parse(d + 'T12:00:00') - Date.parse(ymd(Date.now()) + 'T12:00:00')) / 864e5); return n < 1 ? '' : n === 1 ? 'morgen' : n < 60 ? 'in ' + n + ' Tagen' : 'in ' + Math.round(n / 30.4) + ' Monaten'; };
const evHtml = (x, s) => x.event ? '<span class="cbk evd">' + I('calendar', s || 14) + esc(evT(x.event)) + (s && x.event.length > 7 && evIn(x.event) ? ', ' + evIn(x.event) : '') + '</span>' : '';
const seal = (x, s) => x.phone_ok ? '<span class="seal" title="Die Person hat ihre Nummer mit einem Code aus einer SMS bestätigt">' + I('shield', s || 14) + 'Nummer bestätigt</span>' : '';

let sb = null, call = null, seen = null, pollT = null;
const S = {me:null, user:null, tab:'markt', lay:'karten', as:null, flt:'alle', sort:'neu', q:'', st:'all', ast:'all', dst:'buy', deal:null, feed:[], mine:{sales:[], ledger:[]}, adm:null, mar:null, days:30};
const buyer = () => S.me && S.me.client;
const asArg = () => S.as ? {p_client:S.as} : {};

/* ---------- Bausteine ---------- */
function ring(s, big){
  const g = grade(s), r = 21, c = 2 * Math.PI * r;
  return '<span class="ring ' + g[1] + (big ? ' big' : '') + '" role="img" aria-label="Score ' + s + ' von 100, ' + g[0] + '"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="' + r + '"/><circle class="v" cx="24" cy="24" r="' + r + '" style="stroke-dasharray:' + c.toFixed(1) + ';--c:' + c.toFixed(1) + ';stroke-dashoffset:' + (c * (1 - s / 100)).toFixed(1) + '"/></svg><b>' + s + '</b></span>';
}
const place = z => region(z) ? 'Raum ' + region(z) : 'PLZ ' + (z || '–');
const slots = o => o.max === 1 ? 'Exklusiv' : 'Noch ' + (o.max - o.sold) + ' von ' + o.max;
const day = t => Date.now() - Date.parse(t) < 864e5;
const sec = (t, body, d, n) => '<div class="ldsec" style="--d:' + d + '"><h3>' + t + (n ? '<span>' + n + '</span>' : '') + '</h3>' + body + '</div>';
const answers = a => '<div class="ldans">' + a.map(x => '<div><span class="k">' + esc(x.label) + '</span><span class="v">' + esc(x.value) + '</span></div>').join('') + '</div>';
const parts = a => '<div class="mparts">' + a.map(x => '<div><span>' + esc(x.label) + '<small>' + esc(x.note) + '</small></span><i><u style="--v:' + (x.m ? x.p / x.m : 0) + '"></u></i></div>').join('') + '</div><p class="ldnone" style="margin-top:10px">Aus den Angaben berechnet. Geprüft wird, ob sie plausibel sind, nicht die Person selbst.</p>';
const veil = o => '<div class="veil"><span class="lk">' + I('lock', 16) + '</span><div aria-hidden="true"><b class="bl">Maxima Mustermann</b>' + (o.phone ? '<i class="bl">0150 12 34 56 78</i>' : '') + (o.email ? '<i class="bl">name@beispiel.de</i>' : '') + '</div><span class="sr">Kontaktdaten sind bis zum Freischalten gesperrt</span><span class="vw">' + ways(o) + '</span></div>';
/* Kontaktwege: grüner Haken = brauchbar angegeben, rotes X = fehlt oder wirkt ungültig (gleiche Prüfung wie beim Score) */
function ways(o){
  const w = (key, ic, name, part) => {
    const p = (o.parts || []).find(x => x.label === part), ok = p ? p.p > 0 : !!o[key], bad = !ok && p && /ungültig/.test(p.note), t = name + (ok ? ' vorhanden' : bad ? ' wirkt ungültig' : ' nicht angegeben');
    return '<span class="way ' + (ok ? 'ok' : 'no') + '" role="img" title="' + t + '" aria-label="' + t + '">' + I(ic, 15) + '<i>' + I(ok ? 'check' : 'x', 9) + '</i></span>';
  };
  return '<span class="ways">' + w('phone', 'tel', 'Telefon', 'Telefon') + w('email', 'mail', 'E-Mail', 'E-Mail') + '</span>';
}
const card = (cls, tone, ic, lb, val, sub, attr) => '<div class="card hk ' + cls + ' hrv"><span class="hic t-' + tone + '">' + I(ic, 20) + '</span><span class="lb">' + lb + '</span><span class="v"' + (attr || '') + '>' + val + '</span><span class="tr"><span class="x">' + sub + '</span></span></div>';
const num = n => ' data-to="' + n + '"';
const ph = (t, p, r) => '<div class="ph hrv"><div><h1>' + t + '</h1><p>' + p + '</p></div><div class="sp"></div>' + (r || '') + '</div>';
const empty = (ic, t, p, b) => '<div class="hempty">' + I(ic, 22) + '<b>' + t + '</b><span>' + p + '</span>' + (b || '') + '</div>';
const table = (heads, rows) => '<div class="hscroll"><table class="htable ctab mtab"><thead><tr>' + heads.map(h => '<th' + (h[1] ? ' class="' + h[1] + '"' : '') + '>' + h[0] + '</th>').join('') + '</tr></thead><tbody>' + rows.join('') + '</tbody></table></div>';
const seg = (a, cur, list) => '<div class="seg cseg">' + list.map(x => '<button class="' + (cur === x[0] ? 'on' : '') + '" aria-pressed="' + (cur === x[0]) + '" data-a="' + a + '" data-v="' + x[0] + '">' + x[1] + (x[2] != null ? ' <span>' + x[2] + '</span>' : '') + '</button>').join('') + '</div>';
const search = p => '<label class="search">' + I('search') + '<input id="q" placeholder="' + p + '" value="' + esc(S.q) + '"></label>';
const hit = a => !S.q || a.join(' ').toLowerCase().includes(S.q.toLowerCase());
const tone = k => ({top:'s-gewonnen', good:'s-kontaktiert', mid:'s-angebot', low:'s-verloren'}[k] || '');
function toast(msg, label, fn){
  let w = $('.toasts'); if(!w){ w = document.createElement('div'); w.className = 'toasts'; w.setAttribute('role', 'status'); document.body.append(w); }
  const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = I('check', 15) + esc(msg) + (label ? '<button class="tact">' + esc(label) + '</button>' : '');
  if(label) t.lastChild.onclick = () => { t.remove(); fn(); };
  w.append(t); setTimeout(() => t.remove(), label ? 7000 : 3200);
}
const oops = e => toast(String(e && e.message || e).replace(/^.*?(Failed to fetch|NetworkError).*$/i, 'Keine Verbindung. Bitte gleich noch einmal versuchen.'));
const busy = () => !!$('.drw,.mbg');

/* Tastatur: Esc schließt das oberste Fenster, Tab bleibt darin, Pfeile blättern */
document.addEventListener('keydown', e => {
  const top = $$('.mbg,.drw:not(.out)').pop(); if(!top) return;
  if(e.key === 'Escape') return top._close();
  if(top._nav && /^Arrow(Up|Down)$/.test(e.key) && !/TEXTAREA|INPUT|SELECT/.test(document.activeElement.tagName)){ e.preventDefault(); return top._nav(e.key === 'ArrowDown' ? 1 : -1); }
  if(e.key !== 'Tab') return;
  const f = $$('button:not([disabled]),a[href],input,select,textarea', top).filter(x => x.offsetParent); if(!f.length) return;
  const a = document.activeElement, out = !top.contains(a); if(e.shiftKey && (a === f[0] || out || a === top)){ e.preventDefault(); f[f.length - 1].focus(); } else if(!e.shiftKey && (a === f[f.length - 1] || out)){ e.preventDefault(); f[0].focus(); }
});
/* Detailansicht von rechts, wie bei den Kontakten */
function drawer(html, o){
  let d = $('.drw.ld:not(.out)'); const ids = o.ids || [], pos = ids.indexOf(o.id);
  const inner = '<div class="ldh"><button class="btn ghost sm ic" data-nav="-1" title="Vorheriger (↑)"' + (pos <= 0 ? ' disabled' : '') + '>' + I('chevUp') + '</button><button class="btn ghost sm ic" data-nav="1" title="Nächster (↓)"' + (pos < 0 || pos >= ids.length - 1 ? ' disabled' : '') + '>' + I('chevDown') + '</button>' + (pos >= 0 ? '<span class="ldpos">' + (pos + 1) + ' von ' + ids.length + '</span>' : '') + '<span class="sp"></span><button class="btn ghost sm ic" data-x title="Schließen (Esc)">' + I('x') + '</button></div><div class="db"><div class="ldc">' + html + '</div></div>' + (o.foot ? '<div class="mbuy">' + o.foot + '</div>' : '');
  if(d){ if(d._leave) d._leave(); d.innerHTML = inner; d.classList.add('swap'); }
  else {
    const bg = document.createElement('div'), back = document.activeElement; bg.className = 'drwbg'; d = document.createElement('aside'); d.className = 'drw ld'; d.tabIndex = -1; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.innerHTML = inner; document.body.append(bg, d);
    d._close = () => { if(d.classList.contains('out')) return; if(d._leave) d._leave(); d.classList.add('out'); bg.classList.add('out'); setTimeout(() => { d.remove(); bg.remove(); paint(); if(back && back.isConnected) back.focus({preventScroll:true}); }, CALM.matches ? 160 : 220); };
    bg.onclick = d._close; d.addEventListener('click', e => { if(e.target.closest('[data-x]')) return d._close(); const n = e.target.closest('[data-nav]'); if(n) d._nav(+n.dataset.nav); });
    d.focus({preventScroll:true});
  }
  d.setAttribute('aria-label', o.label); d._leave = o.leave || null; d._called = null; d._nav = k => { const n = ids[pos + k]; if(n) o.open(n); };
  return d;
}
function dialog(o){
  const bg = document.createElement('div'), back = document.activeElement; bg.className = 'mbg';
  bg.innerHTML = '<div class="modal ' + (o.cls || '') + '" role="dialog" aria-modal="true" aria-label="' + esc(o.title) + '" tabindex="-1"><div class="mh"><div><h2>' + esc(o.title) + '</h2><p>' + esc(o.sub || '') + '</p></div><button class="btn ghost sm ic x" style="margin-left:auto" data-close aria-label="Schließen">' + I('x') + '</button></div><div class="mb">' + o.body + '</div><div class="mf"><button class="btn" data-close>Abbrechen</button><button class="btn pri" data-ok>' + esc(o.ok) + '</button></div></div>';
  bg._close = () => { bg.remove(); if(back && back.isConnected) back.focus({preventScroll:true}); };
  bg.addEventListener('mousedown', e => { if(e.target === bg) bg._close(); }); bg.addEventListener('click', e => { if(e.target.closest('[data-close]')) bg._close(); });
  document.body.append(bg); bg.firstChild.focus({preventScroll:true});
  const ok = $('[data-ok]', bg); ok.onclick = async () => { ok.disabled = true; try{ if(await o.run(bg) === false){ ok.disabled = false; return; } bg._close(); }catch(e){ ok.disabled = false; oops(e); } };
  return bg;
}

/* ---------- Rahmen: Seitenleiste wie im Dashboard ---------- */
const admin = () => S.me.admin && !S.as, neu = () => document.documentElement.classList.contains('ttn'); /* Design „Neu“ wie im Dashboard */
function navItems(){
  if(admin()) return [['a-leads', 'Alle Leads', 'inbox', S.adm.offers.length], ['a-sales', 'Verkäufe', 'receipt', S.adm.sales.filter(s => s.claim === 'open').length]].concat(S.deal ? [['a-deals', 'Direktverkauf', 'mail', S.deal.sales.filter(s => s.state === 'offen').length]] : [], [['a-buyers', 'Käufer', 'folder', S.adm.buyers.length], ['a-funnels', 'Funnels', 'funnel', S.adm.funnels.length], ['a-links', 'Vorschau-Links', 'link', (S.adm.links || []).length], ['a-margin', 'Rentabilität', 'trendUp', S.mar ? S.mar.funnels.filter(f => margin(f).k === 'bad').length : 0]], S.adm.settings ? [['a-rules', 'Regeln', 'settings']] : []);
  return [['markt', 'Marktplatz', 'zap', S.feed.length], ['meine', 'Meine Leads', 'users', S.mine.sales.filter(s => s.status === 'neu' && !s.claim).length], ['konto', 'Guthaben', 'wallet']];
}
function sideHtml(){
  const nav = navItems(), opts = S.me.admin && S.adm ? S.adm.buyers.filter(b => b.enabled) : [];
  return (neu() ? '<div class="brand tts"><span class="ttk">' + SYM + '</span><b>TapTell Leads</b><small>Beta</small></div>' : '<div class="brand tt"><div class="ttrow"><img class="lg-m" src="' + MARK + '" alt="" aria-hidden="true"><span class="ttwm"><img class="lg-l" src="' + LOGO + '" alt="TapTell"><img class="lg-d" src="' + LOGOW + '" alt="" aria-hidden="true"><small>Leads · Beta</small></span></div></div>')
    + (S.me.admin ? '<label class="scope mscope"><span class="sav">' + I(S.as ? 'eye' : 'grid', 14) + '</span><span class="stx"><small>Ansicht als</small><b>' + esc(S.as ? buyer() && buyer().name : 'Admin') + '</b></span>' + I('chevDown', 14) + '<select data-as aria-label="Ansicht wechseln"><option value="">Admin</option>' + opts.map(b => '<option value="' + esc(b.id) + '"' + (S.as === b.id ? ' selected' : '') + '>' + esc(b.name) + '</option>').join('') + '</select></label>' : '')
    + nav.map(n => '<button class="nav' + (S.tab === n[0] ? ' on' : '') + '" data-a="tab" data-v="' + n[0] + '"' + (S.tab === n[0] ? ' aria-current="page"' : '') + '>' + I(n[2]) + n[1] + (n[3] ? '<span class="ct">' + n[3] + '</span>' : '') + '</button>').join('')
    + '<div class="sec">TapTell</div><a class="nav" href="' + (window.TTL_DEMO ? '#' : '/app') + '">' + I('left') + 'Zum Dashboard</a>'
    + '<div class="foot"><div class="mbal">' + (buyer() ? '<small>Guthaben</small><b id="bal" data-c="' + buyer().balance + '">' + eur(buyer().balance) + '</b>' : '<small>TapTell Leads</small><b>Verwaltung</b>') + '</div><button class="btn ghost sm ic" data-a="theme" title="Hell oder dunkel">' + I(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon', 15) + '</button></div>';
}
function frame(){
  $('#app').innerHTML = '<div class="shell"><aside class="side"></aside><header class="mtop"></header><main class="main" id="main"></main><nav class="tabbar" aria-label="Navigation"></nav></div>'; paint(true);
}
function paint(first){
  const m = $('#main'); if(!m) return; const nav = navItems(); if(!nav.some(n => n[0] === S.tab)) S.tab = nav[0][0];
  $('.side').innerHTML = sideHtml();
  $('.mtop').innerHTML = (neu() ? '<span class="ttk">' + SYM + '</span>' : '<img class="lg-m" src="' + MARK + '" alt="" aria-hidden="true">') + '<b>Leads</b><span style="flex:1"></span>' + (S.as ? '<button class="btn sm" data-a="asEnd">Zur Admin-Ansicht</button>' : '') + (buyer() ? '<button class="btn sm" data-a="tab" data-v="konto">' + eur(buyer().balance) + '</button>' : '') + '<button class="btn ghost sm ic" data-a="theme" title="Hell oder dunkel">' + I(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon', 16) + '</button><a class="btn ghost sm ic" href="/app" title="Zum Dashboard">' + I('ext', 16) + '</a>';
  $('.tabbar').innerHTML = nav.map(n => '<button class="' + (S.tab === n[0] ? 'on' : '') + '" data-a="tab" data-v="' + n[0] + '">' + I(n[2], 20) + '<span>' + (({'a-leads':'Leads', 'a-sales':'Verkauf', 'a-deals':'Direkt', 'a-links':'Links', 'a-margin':'Marge'})[n[0]] || n[1]) + '</span></button>').join('');
  const act = document.activeElement, inQ = act && act.id === 'q' ? act.selectionStart : null, top = m.scrollTop;
  m.innerHTML = '<div class="page v3 cts">' + {markt:vMarkt, meine:vMine, konto:vKonto, 'a-leads':vaLeads, 'a-sales':vaSales, 'a-deals':vaDeals, 'a-buyers':vaBuyers, 'a-funnels':vaFunnels, 'a-links':vaLinks, 'a-margin':vaMargin, 'a-rules':vaRules}[S.tab]() + '</div>';
  if(inQ != null){ const q = $('#q'); if(q){ q.focus(); q.setSelectionRange(inQ, inQ); } }
  m.scrollTop = first ? 0 : top; mount(m.firstChild, first);
}
/* Nur beim Öffnen einer Ansicht: Karten blenden ein, Zahlen zählen hoch */
function mount(root, first){
  const show = (el, v) => { el.textContent = Math.round(v).toLocaleString('de-DE') + (el.dataset.suf || ''); };
  $$('.v[data-to]', root).forEach(el => { const to = +el.dataset.to; if(!first || CALM.matches) return show(el, to); const t0 = performance.now(); (function st(t){ const p = Math.min(1, (t - t0) / 700); show(el, to * (1 - Math.pow(1 - p, 4))); if(p < 1) requestAnimationFrame(st); })(t0); });
  if(!first) return;
  $$('.hrv', root).forEach((el, i) => el.style.setProperty('--d', Math.min(i, 6) * 40 + 'ms')); root.classList.add('hanim'); requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('hin'))); setTimeout(() => root.classList.add('hin'), 150);
}
/* Guthaben zählt sichtbar zum neuen Stand */
function balance(to){
  const b = $('#bal'); if(buyer()) buyer().balance = to; if(!b) return;
  const from = +b.dataset.c; b.dataset.c = to; if(from === to) return;
  if(CALM.matches){ b.textContent = eur(to); return; }
  const t0 = performance.now(), run = t => { if(+b.dataset.c !== to) return; const k = Math.min(1, (t - t0) / 650), e = 1 - Math.pow(1 - k, 4); b.textContent = eur(k === 1 ? to : Math.round((from + (to - from) * e) / 100) * 100); if(k < 1) requestAnimationFrame(run); }; requestAnimationFrame(run);
}

/* ---------- Marktplatz ---------- */
const PHONE = matchMedia('(max-width: 760px)'), list = () => S.lay === 'liste' && !PHONE.matches; /* auf dem Handy immer Karten */
function shown(){
  const by = {neu:(a, b) => Date.parse(b.created_at) - Date.parse(a.created_at), score:(a, b) => b.score - a.score, preis:(a, b) => a.price - b.price, termin:(a, b) => (a.event || '9').localeCompare(b.event || '9')}[S.sort];
  return S.feed.filter(o => (S.flt === 'alle' || (S.flt === 'top' ? o.score >= 80 : S.flt === 'heute' ? day(o.created_at) : o.max === 1)) && hit([o.branch, place(o.zip), o.zip, o.event ? evT(o.event) : '', ...o.preview.map(x => x.value)])).sort(by);
}
/* Belegte Tage braucht nur, wer Anfragen mit Termin bekommt */
const hasEv = () => buyer().branches.includes(EV) || S.feed.some(o => o.event) || (buyer().busy || []).length > 0;
function vMarkt(){
  const b = buyer(), f = S.feed, l = shown(), avg = f.length ? Math.round(f.reduce((n, o) => n + o.score, 0) / f.length) : 0;
  const area = b.zips.length ? 'PLZ ' + b.zips.slice(0, 4).join(', ') + (b.zips.length > 4 ? ' und mehr' : '') : 'ganz Deutschland';
  return ph('Marktplatz', esc(b.branches.length ? b.branches.join(', ') : 'Alle Branchen') + ' aus ' + esc(area) + '. Du zahlst nur, was du freischaltest.')
    + pushCard() + '<section class="hks mhide">' + card('hi', 'brand', 'inbox', 'Verfügbar', '0', 'passend zu deinem Gebiet', num(f.length)) + card('', 'sky', 'clock', 'Neu heute', '0', 'in den letzten 24 Stunden', num(f.filter(o => day(o.created_at)).length)) + card('', 'mint', 'star', 'Ø Score', '0', f.filter(o => o.score >= 80).length + ' davon sehr gut', num(avg)) + card('', 'apri', 'wallet', 'Guthaben', eur(b.balance), S.mine.sales.length + ' Leads freigeschaltet') + '</section>'
    + '<div class="' + (list() ? 'card ctl' : 'ocw') + ' hrv"><div class="ctb">' + seg('flt', S.flt, [['alle', 'Alle', f.length], ['heute', 'Neu', f.filter(o => day(o.created_at)).length], ['top', 'Score ab 80', f.filter(o => o.score >= 80).length], ['ex', 'Exklusiv', f.filter(o => o.max === 1).length]])
    + '<select class="inp" data-sort aria-label="Sortierung">' + [['neu', 'Neueste zuerst'], ['score', 'Bester Score'], ['preis', 'Günstigste zuerst']].concat(hasEv() ? [['termin', 'Nächster Termin']] : []).map(x => '<option value="' + x[0] + '"' + (S.sort === x[0] ? ' selected' : '') + '>' + x[1] + '</option>').join('') + '</select>' + (hasEv() ? '<button class="btn bdy" data-a="days2">' + I('calendar', 15) + 'Belegte Tage' + ((b.busy || []).length ? '<span>' + b.busy.length + '</span>' : '') + '</button>' : '') + search('Ort, PLZ, Angabe …') + '<span class="layt" role="group" aria-label="Darstellung">' + [['karten', 'grid', 'Karten'], ['liste', 'list', 'Liste']].map(x => '<button data-a="lay" data-v="' + x[0] + '" aria-pressed="' + (S.lay === x[0]) + '" title="' + x[2] + '" aria-label="' + x[2] + '">' + I(x[1], 16) + '</button>').join('') + '</span></div>'
    + (l.length ? !list() ? '<div class="ocs">' + l.map(offerCard).join('') + '</div>' : table([['Anfrage'], ['Angaben', 'hm cans'], ['Kontakt', 'hm'], ['Preis', 'pr']], l.map(o => '<tr data-a="open" data-id="' + esc(o.id) + '"' + (S.fresh && S.fresh.has(o.id) ? ' class="fresh"' : '') + '><td><div class="hwho">' + ring(o.score) + '<div><b>' + esc(o.branch) + '</b><small>' + esc(place(o.zip)) + ' · ' + ago(o.created_at) + '</small>' + evHtml(o) + '<span class="wm">' + ways(o) + '</span></div></div></td>'
      + '<td class="hm cans"><span class="csum two">' + o.preview.slice(0, 4).map(x => esc(x.value)).join(' · ') + '</span></td><td class="hm">' + ways(o) + '</td>'
      + '<td class="pr"><div class="mprice"><span><b>' + eur(o.price) + '</b><small>' + slots(o) + '</small></span><button class="btn pri sm" data-a="open" data-id="' + esc(o.id) + '" aria-label="' + esc(o.branch + ', ' + place(o.zip)) + ' freischalten">Freischalten</button></div></td></tr>'))
      : empty('inbox', f.length ? 'Nichts gefunden' : 'Gerade ist nichts Neues da', f.length ? 'Probier einen anderen Filter.' : 'Sobald eine passende Anfrage eingeht, erscheint sie hier von selbst.')) + '</div>';
}
/* Angebot als Karte: Bild, Ort, drei Angaben, Erreichbarkeit, Preis */
function offerCard(o){
  return '<article class="oc' + (S.fresh && S.fresh.has(o.id) ? ' fresh' : '') + '" data-a="open" data-id="' + esc(o.id) + '">' + '<div class="och">' + pic(o.branch, 'wide') + '<span class="oct">' + (Date.now() - Date.parse(o.created_at) < 36e5 ? '<em class="new">Neu</em>' : '') + (o.max === 1 ? '<em>Exklusiv</em>' : '<em>' + slots(o) + '</em>') + '</span></div>'
    + '<div class="ocb"><div class="ocn"><div><h3><button data-a="open" data-id="' + esc(o.id) + '">' + esc(o.branch) + '</button></h3><p class="ocp">' + esc(place(o.zip)) + ' · ' + ago(o.created_at) + '</p>' + evHtml(o) + '</div>' + ring(o.score) + '</div><ul>' + o.preview.slice(0, 3).map(x => '<li><span>' + esc(x.label) + '</span><b>' + esc(x.value) + '</b></li>').join('') + '</ul></div>'
    + '<div class="ocr">' + (seal(o) || ways(o)) + reachHtml(o) + '</div><div class="ocf"><b>' + eur(o.price) + '</b><span class="btn pri">Ansehen</span></div></article>';
}
const hero = (av, title, meta, more) => '<div class="ldhero" style="--d:0">' + av + '<h2>' + esc(title) + '</h2><div class="ldmeta">' + meta.join('<span class="dot"></span>') + '</div>' + (more || '') + '</div>';
function openOffer(id){
  const o = S.feed.find(x => x.id === id); if(!o) return;
  const b = buyer(), g = grade(o.score), ok = b.balance >= o.price;
  const d = drawer(hero('<span class="hpic">' + pic(o.branch, 'big') + ring(o.score, true) + '</span>', o.branch, ['<span class="ldk t-brand">' + I('lock', 12) + slots(o) + '</span>', '<span>' + esc(place(o.zip)) + '</span>', '<span>' + ago(o.created_at) + '</span>', '<span>' + left(o.expires_at) + '</span>'], '<div id="ct">' + veil(o) + '</div>' + (o.phone_ok || o.callback || o.event ? '<div class="trust">' + evHtml(o, 16) + seal(o, 16) + reachHtml(o, 16) + '</div>' : '') + gline(o))
    + sec('Angaben', answers(o.preview), 1, o.preview.length) + sec('Score ' + o.score + ' · ' + g[0], parts(o.parts) + (o.by_score ? '<p class="ldnone" style="margin-top:6px">Der Preis richtet sich nach dem Score: je besser die Daten, desto höher.</p>' : ''), 2), {id, ids:shown().map(x => x.id), open:openOffer, label:o.branch + ', ' + place(o.zip),
    foot:'<div><b>' + eur(o.price) + '</b><small>' + (ok ? 'Danach noch ' + eur(b.balance - o.price) : 'Guthaben: ' + eur(b.balance)) + '</small></div>' + (ok && TOUCH.matches ? '<div class="slide" id="go" role="button" tabindex="0" aria-label="Für ' + eur(o.price) + ' freischalten"><span class="sll">Zum Freischalten schieben</span><span class="slk">' + I('right', 22) + '</span></div>' : '<button class="btn mgo" id="go"' + (ok ? '' : ' disabled') + '>' + I('lock', 16) + (ok ? 'Freischalten' : 'Guthaben reicht nicht') + '</button>')});
  const btn = $('#go', d), slid = btn.classList.contains('slide') ? slider(btn, () => go()) : null; if(!slid) btn.onclick = () => go();
  const go = async () => {
    btn.classList.add('busy'); btn.disabled = true;
    try{
      const sale = await call('market_buy', Object.assign({p_offer:o.id, p_price:o.price}, asArg()));
      S.feed = S.feed.filter(x => x.id !== o.id); S.mine.sales.unshift(sale); S.mine.ledger.unshift({amount:-sale.price, kind:'purchase', note:'', at:sale.created_at});
      balance(b.balance - sale.price);
      if($('#go') !== btn) return toast('Freigeschaltet, du findest den Lead unter „Meine Leads“');
      $('#ct', d).innerHTML = contact(sale, true); $('.db', d).scrollTo({top:0, behavior:CALM.matches ? 'auto' : 'smooth'});
      const more = '<button class="btn" id="tom">Lead öffnen</button>', toSale = () => { S.tab = 'meine'; paint(); openSale(sale.id); };
      $('.mbuy', d).classList.add('done'); $('.mbuy', d).innerHTML = sale.contact && sale.contact.phone ? calls(sale) + more : '<div><b>Freigeschaltet</b><small>Gespeichert unter „Meine Leads“</small></div>' + more;
      $('#tom', d).onclick = toSale; d._called = toSale;
      const a = $('.mbuy a, .ldacts a', d); if(a) a.focus({preventScroll:true});
    }catch(err){ btn.classList.remove('busy'); btn.disabled = false; if(slid) slid(); oops(err); if(/vergeben|angeboten|Preis/.test(err.message)){ d._close(); load().catch(() => {}); } }
  };
}
const tel = p => String(p).replace(/[^\d+]/g, ''), wa = (x, p) => 'https://wa.me/' + tel(p).replace(/^\+/, '').replace(/^00/, '').replace(/^0/, '49') + '?text=' + encodeURIComponent('Guten Tag' + (x.contact.name ? ' ' + x.contact.name : '') + ', hier ist ' + (buyer() && buyer().name || 'Ihr Fachbetrieb') + '. Sie haben eine Anfrage zum Thema ' + x.branch + ' gestellt. Wann passt es Ihnen für ein kurzes Gespräch?');
/* Anrufen und WhatsApp groß in der Fußleiste. Danach fragt die Detailansicht, ob es geklappt hat. */
const calls = x => '<a class="btn mgo" data-a="call" data-id="' + esc(x.id) + '" data-k="call" href="tel:' + esc(tel(x.contact.phone)) + '">' + I('tel', 18) + 'Anrufen</a><a class="btn mwa" data-a="call" data-id="' + esc(x.id) + '" data-k="whatsapp" href="' + esc(wa(x, x.contact.phone)) + '" target="_blank" rel="noopener">' + I('wa', 18) + 'WhatsApp</a>';
/* Kauf per Wisch: folgt dem Finger 1:1, lässt sich jederzeit wieder greifen, zwei Drittel des Wegs sind Pflicht, damit kein Versehen Geld kostet. Ohne Wischen: zweimal tippen oder Eingabetaste. */
const TOUCH = matchMedia('(hover: none) and (pointer: coarse)');
function slider(el, run){
  const k = $('.slk', el), l = $('.sll', el), txt = l.textContent; let x = 0, x0 = 0, at = 0, tr = [], on = false, armed = 0, done = false, raf = 0;
  const max = () => el.clientWidth - k.offsetWidth - 2 * k.offsetLeft, set = v => { x = v; k.style.transform = 'translateX(' + v + 'px)'; el.style.setProperty('--p', Math.max(0, Math.min(1, v / max())).toFixed(3)); };
  /* Feder ohne Nachschwingen, übernimmt die Geschwindigkeit des Fingers */
  const spring = (to, v, end) => { cancelAnimationFrame(raf); if(CALM.matches){ set(to); return end && end(); } let t0 = performance.now(); const w = 18, step = t => { const dt = Math.min(.032, (t - t0) / 1000); t0 = t; v += (-w * w * (x - to) - 2 * w * v) * dt; set(x + v * dt); if(Math.abs(x - to) < .5 && Math.abs(v) < 8){ set(to); return end && end(); } raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step); };
  const commit = v => { if(done) return; done = true; el.classList.add('go'); try{ navigator.vibrate && navigator.vibrate(12); }catch(e){} spring(max(), v || 0); run(); };
  el.addEventListener('pointerdown', e => { if(done || on) return; on = true; cancelAnimationFrame(raf); el.setPointerCapture(e.pointerId); x0 = e.clientX; at = x; tr = [[e.timeStamp, e.clientX]]; });
  el.addEventListener('pointermove', e => { if(!on || done) return; const m = max(), v = at + e.clientX - x0; tr.push([e.timeStamp, e.clientX]); if(tr.length > 5) tr.shift(); set(v < 0 ? v * .2 : v > m ? m + (v - m) * .2 : v); });
  const up = e => {
    if(!on) return; on = false; if(done) return; const a = tr[0], b = tr[tr.length - 1], v = b[0] > a[0] ? Math.max(-2500, Math.min(2500, (b[1] - a[1]) / (b[0] - a[0]) * 1000)) : 0;
    if(e.type === 'pointerup' && x > max() * .66 && x + v * .12 > max() * .85) return commit(v);
    const tap = e.type === 'pointerup' && Math.abs(e.clientX - x0) < 8 && at < 2; spring(0, v);
    if(tap){ if(Date.now() - armed < 3000 && Date.now() - armed > 250) return commit(0); armed = Date.now(); l.textContent = 'Noch einmal tippen oder schieben'; setTimeout(() => { if(!done && l.isConnected) l.textContent = txt; }, 3000); }
  };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  el.addEventListener('keydown', e => { if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); commit(0); } });
  return () => { done = false; el.classList.remove('go'); spring(0, 0); };
}
function contact(x, fresh){
  if(!x.contact) return '<div class="veil"><span class="lk">' + I('lock', 16) + '</span><p>' + (x.gone ? 'Die Kontaktdaten wurden auf Wunsch der Person gelöscht.' : 'Reklamation angenommen, dein Guthaben ist zurück.') + '</p></div>';
  const c = x.contact, A = [];
  if(c.phone) A.push('<a class="lda pri" data-a="call" data-id="' + esc(x.id) + '" data-k="call" href="tel:' + esc(tel(c.phone)) + '">' + I('tel') + 'Anrufen</a>', '<a class="lda" data-a="call" data-id="' + esc(x.id) + '" data-k="whatsapp" href="' + esc(wa(x, c.phone)) + '" target="_blank" rel="noopener">' + I('wa') + 'WhatsApp</a>');
  if(c.email) A.push('<a class="lda' + (c.phone ? '' : ' pri') + '"' + (byMail(x) ? ' data-a="call" data-id="' + esc(x.id) + '" data-k="email"' : '') + ' href="mailto:' + esc(c.email) + '">' + I('mail') + 'E-Mail</a>');
  return (fresh ? '<div class="veil rev"><span class="lk">' + I('lock', 16) + '</span><div><b>' + esc(c.name || 'Ohne Namen') + '</b>' + (c.phone ? '<i>' + esc(c.phone) + '</i>' : '') + (c.email ? '<i>' + esc(c.email) + '</i>' : '') + '</div></div>' : '') + (fresh && c.phone ? '' : '<div class="ldacts' + (fresh ? ' late' : '') + '">' + A.join('') + '</div>');
}

/* ---------- Meine Leads ---------- */
const CL = {open:['In Prüfung', 'mid'], accepted:['Erstattet', 'top'], rejected:['Abgelehnt', 'low']};
/* Vor und nach dem Einreichen derselbe Satz: geprüft wird von Hand, bei Bedarf mit Rückfrage beim Interessenten */
const who = x => x.contact && x.contact.name || 'der Person', CHECKED = x => 'Wir prüfen jede Meldung persönlich und fragen bei Bedarf auch bei ' + who(x) + ' nach.';
const claimBox = x => '<div class="tks"><b>' + (x.ticket ? 'Ticket ' + x.ticket + ', ' : '') + esc(x.claim_reason) + '</b>' + pill(tone(CL[x.claim][1]), CL[x.claim][0]) + '<p>' + (x.claim_reply ? esc(x.claim_reply) : x.claim === 'open' ? esc(CHECKED(x)) + ' Das Ergebnis steht dann hier.' : x.claim === 'accepted' ? eur(x.price) + ' sind zurück auf deinem Guthaben.' : 'Deine Meldung wurde geprüft und abgelehnt.') + '</p></div>';
const pill = (cls, t) => '<span class="hst ' + cls + '">' + esc(t) + '</span>';
const mineList = () => S.mine.sales.filter(x => (S.st === 'all' || x.status === S.st) && hit([x.contact && x.contact.name, x.contact && x.contact.phone, x.contact && x.contact.email, x.branch, place(x.zip), x.zip]));
function vMine(){
  const l = S.mine.sales, c = s => l.filter(x => x.status === s).length, ls = mineList(), real = l.filter(x => x.claim !== 'accepted'), spent = real.reduce((n, x) => n + x.price, 0), won = real.filter(x => x.status === 'gewonnen'), worth = won.reduce((n, x) => n + (x.value || 0), 0);
  return ph('Meine Leads', 'Alle freigeschalteten Anfragen, mit Kontakt und Status.') + '<section class="hks">' + card('hi', 'brand', 'inbox', 'Leads gekauft', '0', 'für ' + eur(spent) + ', ohne Erstattungen', num(real.length)) + card('', 'mint', 'check', 'Aufträge', '0', won.length ? Math.round(won.length / real.length * 100) + ' von 100 Leads' : 'Status auf „Gewonnen“ setzen', num(won.length)) + card('', 'sky', 'target', 'Kosten pro Auftrag', won.length ? eur(Math.round(spent / won.length / 100) * 100) : '–', 'alle Leads eingerechnet') + card('', 'apri', 'trendUp', 'Auftragswert', worth ? eur(worth) : '–', worth && spent ? Math.round(worth / spent) + ' € Auftrag je 1 € für Leads' : 'beim Lead eintragen') + '</section>'
    + '<div class="card ctl hrv"><div class="ctb">' + seg('st', S.st, [['all', 'Alle', l.length]].concat(STATUS.map(s => [s[0], s[1], c(s[0])]))) + search('Name, Telefon, Ort …') + '</div>'
    + (ls.length ? table([['Kontakt'], ['Anfrage', 'hm'], ['Score', 'hm'], ['Status']], ls.map(x => '<tr data-a="sale" data-id="' + esc(x.id) + '"><td><div class="hwho">' + avatar(x.contact ? x.contact.name || x.contact.email : x.id) + '<div><b>' + esc(x.contact ? x.contact.name || 'Ohne Namen' : 'Gesperrt') + '</b><small>' + esc(x.contact ? x.contact.phone || x.contact.email || '' : 'Kontaktdaten nicht mehr verfügbar') + '</small>' + evHtml(x) + (x.status === 'neu' && x.contact ? reachHtml(x) : '') + '</div></div></td><td class="hm"><span class="hfn">' + esc(x.branch) + '</span><span class="horg">' + I('pin', 12) + esc(place(x.zip)) + '</span></td><td class="hm">' + ring(x.score) + '</td><td data-stop>'
      + (x.claim ? pill(tone(CL[x.claim][1]), CL[x.claim][0]) : '<select class="hst hsel s-' + x.status + '" data-sst="' + esc(x.id) + '" aria-label="Status">' + STATUS.map(s => '<option value="' + s[0] + '"' + (x.status === s[0] ? ' selected' : '') + '>' + s[1] + '</option>').join('') + '</select>') + '<small class="hwhen">' + ago(x.created_at) + '</small>' + (x.contact && x.contact.phone ? '<a class="qcall" data-a="call" data-id="' + esc(x.id) + '" data-k="call" href="tel:' + esc(tel(x.contact.phone)) + '" aria-label="' + esc(x.contact.name || 'Lead') + ' anrufen">' + I('tel', 18) + '</a>' : '') + '</td></tr>'))
      : l.length ? empty('inbox', 'Nichts gefunden', 'Probier einen anderen Filter.') : empty('lock', 'Noch nichts freigeschaltet', 'Such dir auf dem Marktplatz eine passende Anfrage aus.', '<button class="btn pri" style="margin-top:10px" data-a="tab" data-v="markt">Zum Marktplatz</button>')) + '</div>';
}
/* „Angebot“ und „Gewonnen“ beenden die Garantie. Verklickt: zehn Minuten lang folgenlos, genau wie in der Datenbank. */
function setStatus(x, s){
  const g = x.guarantee; x.status = s; if(!g) return;
  if(s === 'angebot' || s === 'gewonnen'){ if(!g.progressed){ g.progressed = true; x.pg = Date.now(); } g.ready = false; }
  else if(x.pg && Date.now() - x.pg < 6e5){ g.progressed = false; x.pg = 0; g.ready = g.done >= g.need && g.days >= g.need_days && !g.reached && s !== 'verloren' && (g.by !== 'email' || Date.now() >= Date.parse(g.ready_at)); }
}
const storeSale = x => call('market_sale_update', Object.assign({p_sale:x.id, p_status:x.status, p_notes:x.notes}, asArg())).catch(oops);
const day2 = t => new Date(t).toLocaleString('de-DE', {weekday:'short', day:'2-digit', month:'2-digit', hour:'2-digit', minute:'2-digit'});
/* Anrufe festhalten. Zählen genug davon, gibt es das Guthaben zurück (Regeln legt der Admin fest). */
/* Vor dem Kauf: welche Garantie gilt, hängt davon ab, ob eine brauchbare Nummer oder nur eine E-Mail dabei ist */
function gline(o){
  const g = S.me.guarantee, has = l => (o.parts || []).some(p => p.label === l && p.p > 0); if(!g) return '';
  const t = has('Telefon') ? '<b>Erreichbarkeits-Garantie.</b> ' + g.tries + ' Anrufe' + (g.days > 1 ? ' an ' + g.days + ' Tagen' : '') + ' ohne Erfolg: Guthaben zurück.'
    : g.mail && has('E-Mail') ? '<b>E-Mail-Garantie.</b> Ohne Telefonnummer. 2 Mails mit 3 Tagen Abstand, nach ' + g.window + ' Tagen keine Antwort: Guthaben zurück.' : 'Für diese Anfrage gilt keine Erreichbarkeits-Garantie.';
  return '<p class="gline">' + I('undo', 15) + '<span>' + t + '</span></p>';
}
const tryText = t => t.kind === 'email' ? (t.reached ? 'Antwort per E-Mail' : 'E-Mail geschickt') : ({call:'Anruf', whatsapp:'WhatsApp'})[t.kind] + ', ' + (t.reached ? 'erreicht' : 'nicht erreicht');
/* Ohne brauchbare Nummer zählt die E-Mail */
const byMail = x => x.guarantee ? x.guarantee.by === 'email' : !!x.contact && !x.contact.phone;
const dayWk = t => new Date(t).toLocaleDateString('de-DE', {weekday:'short', day:'2-digit', month:'2-digit'});
function mailLine(x, g){
  if(g.ready) return '<b>Bedingungen erfüllt.</b> Du kannst ' + eur(x.price) + ' zurückholen.';
  if(g.ready_at) return '<b>Beide Mails eingetragen.</b> Kommt bis ' + dayWk(g.ready_at) + ' keine Antwort, kannst du ' + eur(x.price) + ' zurückholen.';
  if(g.done) return '<b>' + g.done + ' von ' + g.need + ' Mails.</b> ' + (Date.parse(g.next_at) > Date.now() ? 'Die nächste zählt ab ' + dayWk(g.next_at) : 'Schreib jetzt noch einmal.') + ' Ohne Antwort bekommst du ' + eur(x.price) + ' zurück.';
  return '<b>0 von ' + g.need + ' Mails.</b> Schreib zweimal mit ' + g.gap + ' Tagen Abstand. Kommt bis ' + dayWk(g.due) + ' keine Antwort, bekommst du ' + eur(x.price) + ' zurück.';
}
function tries(x){
  const g = x.guarantee, a = x.attempts || [], live = !x.claim && x.contact, ask = S.ask === x.id, last = a[0], mail = ask ? S.kind === 'email' : byMail(x), gm = g && g.by === 'email';
  const over = g && Date.parse(g.until) < Date.now(), act = live && x.status !== 'gewonnen' && x.status !== 'verloren';
  return '<div class="trs' + (ask ? ' ask' : '') + '">' + (ask ? '<b class="trq">' + (mail ? 'Hast du die E-Mail abgeschickt?' : 'Hast du ' + esc(x.contact.name || 'die Person') + ' erreicht?') + '</b>' : '')
    + (g && g.progressed && !g.reached && live ? '<p class="ldnone">Die Garantie ist beendet, weil dieser Lead schon auf „Angebot“ oder „Gewonnen“ stand.</p>' : '')
    + (g && !g.progressed && !g.reached && !over && live ? '<div class="trg"><span class="trd" role="img" aria-label="' + g.done + ' von ' + g.need + (gm ? ' Mails' : ' Anrufen') + '">' + Array.from({length:g.need}, (_, i) => '<i class="' + (i < g.done ? 'on' : '') + '"></i>').join('') + '</span><p>' + (gm ? mailLine(x, g) : g.ready ? '<b>Bedingungen erfüllt.</b> Du kannst ' + eur(x.price) + ' zurückholen.' : '<b>' + g.done + ' von ' + g.need + ' Anrufen.</b> Niemanden erreicht, an mindestens ' + (g.need_days === 1 ? 'einem Tag' : g.need_days + ' verschiedenen Tagen') + '? Dann bekommst du ' + eur(x.price) + ' zurück. Gilt bis ' + date(g.until) + '.') + '</p></div>' : '')
    + (act ? '<div class="trb">' + (g && g.ready ? '<button class="btn pri" data-a="refund" data-id="' + esc(x.id) + '">Guthaben zurückholen</button>' : '<button class="btn" data-a="tried" data-id="' + esc(x.id) + '" data-v="">' + (mail ? 'E-Mail geschickt' : 'Nicht erreicht') + '</button>') + '<button class="btn" data-a="tried" data-id="' + esc(x.id) + '" data-v="1">' + I('check', 15) + (mail ? 'Antwort da' : 'Erreicht') + '</button></div>' : '')
    + (a.length ? '<ul class="trl">' + a.map((t, i) => '<li><span>' + tryText(t) + (!g || t.reached || t.counts ? '' : gm ? (t.kind === 'email' && g.done < g.need ? '<small>zählt nicht, unter ' + g.gap + ' Tagen Abstand</small>' : '') : t.kind === 'call' ? '<small>zählt nicht, unter 2 Stunden Abstand</small>' : '') + '</span><time>' + day2(t.at) + '</time>' + (i === 0 && live && Date.now() - Date.parse(last.at) < 54e4 ? '<button class="btn ghost sm" data-a="untry" data-id="' + esc(x.id) + '">Zurücknehmen</button>' : '') + '</li>').join('') + '</ul>' : '') + '</div>';
}
const redo = x => { const d = $('.drw.ld:not(.out)'), b = d && $('.db', d), top = b ? b.scrollTop : 0; if(!d){ paint(); return; } openSale(x.id); d.classList.remove('swap'); $('.db', d).scrollTop = top; };
const saleAct = async (el, fn, a) => { const x = S.mine.sales.find(y => y.id === el.dataset.id), box = el.parentNode; $$('button', box).forEach(b => { b.disabled = true; }); try{ Object.assign(x, await call(fn, Object.assign({p_sale:x.id}, a, asArg()))); redo(x); return x; }catch(e){ $$('button', box).forEach(b => { b.disabled = false; }); oops(e); } };
/* Auftragswert: freiwillig, macht aus „gewonnen“ eine Rechnung */
function askValue(x){
  dialog({title:'Auftrag gewonnen', sub:'Wie hoch ist der Auftrag ungefähr? Daraus rechnen wir, was dir deine Leads bringen.', ok:'Speichern', body:'<div class="fld"><label for="ov">Auftragswert in Euro</label><input class="inp" id="ov" inputmode="decimal" placeholder="8.500" value="' + (x.value ? (x.value / 100).toLocaleString('de-DE') : '') + '"><div class="hint">Nur für deine eigene Auswertung.</div></div>',
    run:async bg => { const t = $('#ov', bg).value.trim(), n = t ? cents(t) : null; if(t && !(n >= 0)){ toast('Bitte einen Betrag eingeben'); return false; } await call('market_sale_value', Object.assign({p_sale:x.id, p_value:n}, asArg())); x.value = n; redo(x); }});
  $('#ov').focus();
}
function openSale(id){
  const x = S.mine.sales.find(y => y.id === id); if(!x) return;
  const can = !x.claim && x.contact && Date.parse(x.claim_until) > Date.now(); let t = null;
  const flds = x.fields.filter(y => !x.contact || ![x.contact.email, x.contact.phone, x.contact.name].includes(y.value)), ct = x.contact;
  const d = drawer(hero(avatar(ct ? ct.name || ct.email : x.id), ct ? ct.name || 'Ohne Namen' : 'Gesperrt', ['<span class="ldk t-brand">' + esc(x.branch) + '</span>', '<span>' + esc([x.zip, region(x.zip)].filter(Boolean).join(' ')) + '</span>', '<span>' + ago(x.created_at) + '</span>', '<b>' + eur(x.price) + '</b>'], contact(x) + (ct && (x.phone_ok || x.callback || x.event) ? '<div class="trust">' + evHtml(x, 16) + seal(x, 16) + reachHtml(x, 16) + '</div>' : ''))
    + (x.claim ? sec('Deine Meldung', claimBox(x), 1) : '')
    + (ct && (ct.phone || ct.email) ? sec('Erreichbarkeit', tries(x), 1) : '')
    + (ct ? sec('Status', '<div class="ldst" role="radiogroup" aria-label="Status">' + STATUS.map(s => '<button role="radio" aria-checked="' + (x.status === s[0]) + '" data-st="' + s[0] + '" class="' + (x.status === s[0] ? 'on' : '') + '">' + s[1] + '</button>').join('') + '</div>' + (x.status === 'gewonnen' ? '<button class="btn oval" data-a="value" data-id="' + esc(x.id) + '">' + (x.value ? 'Auftragswert: ' + eur(x.value) : I('plus', 15) + 'Auftragswert eintragen') + '</button>' : ''), 1)
      + sec('Kontakt', answers([['Telefon', ct.phone], ['E-Mail', ct.email]].filter(y => y[1]).map(y => ({label:y[0], value:y[1]}))), 2) : '')
    + (flds.length ? sec('Angaben', answers(flds), 3, flds.length) : '') + (ct ? sec('Notiz', '<textarea class="inp ldnote" id="nt" maxlength="4000" placeholder="Was habt ihr besprochen?">' + esc(x.notes) + '</textarea>', 4) : '') + sec('Score ' + x.score, parts(x.parts), 5)
    + sec('Einwilligung', '<p class="ldnone">' + esc(String(x.consent_text || 'Kein Wortlaut gespeichert').replace(/\*\*|==|\[([^\]]+)\]\([^)]+\)/g, '$1')) + '</p><p class="ldnone" style="margin-top:6px">Erteilt am ' + date(x.consent_at) + '</p>', 6)
    + (can ? '<div class="ldfoot"><button class="btn sm" id="cl">' + I('flag', 13) + 'Reklamieren</button><span class="ldnone">' + left(x.claim_until) + ' möglich</span></div>' : ''),
    {id, ids:mineList().map(y => y.id), open:openSale, label:ct ? ct.name : x.branch, leave:() => { if(t){ clearTimeout(t); t = null; storeSale(x); } }});
  $$('[data-st]', d).forEach(b => { b.onclick = () => { setStatus(x, b.dataset.st); $$('[data-st]', d).forEach(y => { y.classList.toggle('on', y === b); y.setAttribute('aria-checked', y === b); }); storeSale(x); redo(x); if(x.status === 'gewonnen' && !x.value) askValue(x); }; });
  if($('#nt', d)) $('#nt', d).oninput = e => { x.notes = e.target.value; clearTimeout(t); t = setTimeout(() => { t = null; storeSale(x); }, 900); };
  if($('#cl', d)) $('#cl', d).onclick = () => dialog({title:'Lead reklamieren', sub:'Berechtigte Fälle erstatten wir auf dein Guthaben. Danach sind die Kontaktdaten wieder gesperrt.', ok:'Zur Prüfung senden',
    body:'<div class="fld"><label>Grund</label><select class="inp" id="cr"><option value="">Bitte wählen</option>' + REASONS.filter(r => !x.guarantee || r !== 'Nicht erreichbar').map(r => '<option>' + r + '</option>').join('') + '</select>' + (x.guarantee ? '<div class="hint">Niemanden erreicht? Dafür gibt es die Garantie: Trag deine ' + (byMail(x) ? 'Mails' : 'Anrufe') + ' unter „Erreichbarkeit“ ein.</div>' : '') + '</div><div class="fld"><label>Was ist passiert? (optional)</label><textarea class="inp" id="cn" rows="3" maxlength="1000"></textarea></div><div class="callout">' + I('info', 15) + '<div>' + esc(CHECKED(x)) + '</div></div>',
    run:async bg => { if(!$('#cr', bg).value){ toast('Bitte einen Grund wählen'); return false; } Object.assign(x, await call('market_claim', Object.assign({p_sale:x.id, p_reason:$('#cr', bg).value, p_note:$('#cn', bg).value}, asArg()))); toast('Ticket ' + x.ticket + ' ist bei uns. Wir prüfen es.'); openSale(x.id); }});
}

/* ---------- Guthaben ---------- */
const KIND = {topup:'Aufladung', purchase:'Lead freigeschaltet', refund:'Erstattung'};
/* ---------- Belegte Tage: Kalender zum Antippen. Anfragen für diese Tage blendet der Server aus ---------- */
function days2(){
  const set = new Set(buyer().busy || []), now = new Date(); let y = now.getFullYear(), m = now.getMonth(), k = 0;
  const bg = dialog({title:'Belegte Tage', sub:'Tippe an, wann du ausgebucht bist. Anfragen für diese Tage zeigen wir dir nicht.', ok:'Speichern', body:'<div class="bcal"></div>', run:async () => {
    buyer().busy = await call('market_busy_save', Object.assign({p_days:[...set].sort()}, asArg())); await load(); toast('Gespeichert');
  }}), el = $('.bcal', bg), today = ymd(Date.now());
  const draw = () => {
    const first = new Date(y, m, 1, 12), lead = (first.getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate(), pre = y + '-' + String(m + 1).padStart(2, '0') + '-', cnt = [...set].filter(d => d >= today).length;
    el.innerHTML = '<div class="bch"><button type="button" class="btn ghost sm ic" data-m="-1" aria-label="Voriger Monat"' + (k ? '' : ' disabled') + '>' + I('left') + '</button><b aria-live="polite">' + first.toLocaleDateString('de-DE', {month:'long', year:'numeric'}) + '</b><button type="button" class="btn ghost sm ic" data-m="1" aria-label="Nächster Monat"' + (k < 23 ? '' : ' disabled') + '>' + I('right') + '</button></div><div class="bcg">'
      + ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(x => '<i>' + x + '</i>').join('') + '<span></span>'.repeat(lead) + Array.from({length:n}, (_, i) => { const d = pre + String(i + 1).padStart(2, '0'); return '<button type="button" data-d="' + d + '" aria-pressed="' + set.has(d) + '" aria-label="' + esc(evT(d)) + '"' + (d < today ? ' disabled' : '') + '>' + (i + 1) + '</button>'; }).join('') + '</div><p class="bcn">' + (cnt ? cnt === 1 ? '1 Tag belegt' : cnt + ' Tage belegt' : 'Noch kein Tag belegt') + '</p>';
  };
  el.onclick = e => {
    const b = e.target.closest('button'); if(!b) return;
    if(b.dataset.m){ k += +b.dataset.m; m += +b.dataset.m; if(m > 11){ m = 0; y++; } if(m < 0){ m = 11; y--; } draw(); const f = $('[data-m="' + b.dataset.m + '"]', el); (f.disabled ? $('[data-m]:not([disabled])', el) : f).focus(); return; }
    const d = b.dataset.d; set.has(d) ? set.delete(d) : set.add(d); b.setAttribute('aria-pressed', set.has(d)); const c = [...set].filter(x => x >= today).length; $('.bcn', el).textContent = c ? c === 1 ? '1 Tag belegt' : c + ' Tage belegt' : 'Noch kein Tag belegt';
  };
  draw();
}
/* ---------- Selbst aufladen: Bezahlung und Rechnung laufen bei Stripe, gutgeschrieben wird erst nach bestätigter Zahlung ---------- */
const PAY = [5000, 10000, 25000, 50000];
function payIn(){
  let a = 10000;
  const bg = dialog({title:'Guthaben aufladen', sub:'Du bezahlst sicher bei Stripe und bekommst die Rechnung per E-Mail.', ok:'Weiter zur Zahlung', body:'<div class="mkch payc">' + PAY.map(x => '<button type="button" data-p="' + x + '" aria-pressed="' + (x === a) + '">' + eur(x) + '</button>').join('') + '</div>', run:async () => {
    if(DEMO){ toast('In der Demo wird nichts bezahlt'); return; }
    const r = await sb.functions.invoke('market-pay', {body:{action:'start', amount:a}}); if(r.error || !r.data || !r.data.url) throw new Error('Online-Zahlung ist gerade nicht möglich. Dein Ansprechpartner lädt dich gern auf.');
    location.href = r.data.url; return false;
  }});
  bg.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if(!b) return; a = +b.dataset.p; $$('[data-p]', bg).forEach(x => x.setAttribute('aria-pressed', x === b)); });
}
const canPay = () => S.me.pay && (!S.as || DEMO);
function vKonto(){
  const b = buyer(), l = S.mine.ledger, sum = k => l.filter(x => x.kind === k).reduce((n, x) => n + Math.abs(x.amount), 0);
  return ph('Guthaben', canPay() ? 'Lade dein Guthaben jederzeit selbst auf. Dein Gebiet ändert dein Ansprechpartner bei TapTell.' : 'Aufladen und Gebiet ändern übernimmt während der Beta dein Ansprechpartner bei TapTell.', canPay() ? '<button class="btn pri" data-a="payIn">' + I('plus') + 'Aufladen</button>' : '') + '<section class="hks">' + card('hi', 'brand', 'wallet', 'Verfügbar', eur(b.balance), 'für neue Leads') + card('', 'sky', 'receipt', 'Ausgegeben', eur(sum('purchase')), l.filter(x => x.kind === 'purchase').length + ' Leads') + card('', 'mint', 'undo', 'Erstattet', eur(sum('refund')), 'aus Reklamationen') + card('', 'apri', 'pin', 'Dein Gebiet', b.zips.length ? esc(b.zips.slice(0, 3).join(', ')) + (b.zips.length > 3 ? ' …' : '') : 'Bundesweit', esc(b.branches.join(', ') || 'Alle Branchen')) + '</section>'
    + '<div class="card hrv npush" id="npush">' + pushPanel() + '</div><div class="card ctl hrv"><div class="hch" style="padding-bottom:14px"><h2>Bewegungen</h2></div>' + (l.length ? table([['Buchung'], ['Datum', 'hm'], ['Betrag', 'r']], l.map(x => '<tr class="still"><td><div class="hwho"><div><b>' + (KIND[x.kind] || '') + '</b><small>' + esc(x.note || '') + '</small></div></div></td><td class="hm">' + date(x.at) + '</td><td class="r"><span class="hval' + (x.amount > 0 ? ' pos' : '') + '">' + (x.amount > 0 ? '+' : '') + eur(x.amount) + '</span></td></tr>')) : empty('wallet', 'Noch keine Bewegungen', 'Aufladungen und Käufe stehen dann hier.')) + '</div>';
}

/* ---------- Verwaltung (nur Admin) ---------- */
const ost = o => o.status === 'held' ? ['held', 'Zurückgehalten', 'low'] : o.status === 'withdrawn' ? ['off', 'Pausiert', 'mid'] : o.status === 'sold' ? ['sold', 'Verkauft', 'top'] : o.expired ? ['old', 'Abgelaufen', ''] : ['open', o.sold ? o.sold + ' von ' + o.max + ' verkauft' : 'Im Angebot', 'good'];
function vaLeads(){
  const a = S.adm.offers, c = k => a.filter(o => ost(o)[0] === k).length, l = a.filter(o => (S.ast === 'all' || ost(o)[0] === S.ast) && hit([o.name, o.funnel, o.zip, o.branch])), net = S.adm.sales.filter(s => s.claim !== 'accepted').reduce((n, s) => n + s.price, 0);
  return ph('Alle Leads', 'Was aus deinen Funnels auf den Marktplatz kommt. Zum Testen oben links die Ansicht eines Käufers wählen.', '<button class="btn pri" data-a="manual">' + I('plus') + 'Lead eintragen</button>') + '<section class="hks">' + card('hi', 'brand', 'inbox', 'Im Angebot', '0', 'für Käufer sichtbar', num(c('open'))) + card('', 'mint', 'check', 'Verkauft', '0', 'Freischaltungen', num(S.adm.sales.length)) + card('', 'apri', 'wallet', 'Umsatz', eur(net), 'Testguthaben') + card('', 'rose', 'flag', 'Offene Tickets', '0', 'warten auf dich', num(S.adm.sales.filter(s => s.claim === 'open').length)) + '</section>'
    + '<div class="card ctl hrv"><div class="ctb">' + seg('ast', S.ast, [['all', 'Alle', a.length], ['open', 'Im Angebot', c('open')], ['sold', 'Verkauft', c('sold')], ['held', 'Zurückgehalten', c('held')]]) + search('Name, Funnel, PLZ …') + '</div>'
    + (l.length ? table([['Lead'], ['Kontakt', 'hm'], ['Funnel', 'hm'], ['Preis', 'hm'], ['Status'], ['', 'hm r']], l.map(o => { const t = ost(o), sent = S.deal ? S.deal.invites.filter(k => k.offer === o.id && k.sent_at).length : 0, mb = t[0] === 'open' && S.deal ? '<button class="btn sm" data-a="offer" data-id="' + esc(o.id) + '" title="Per Mail zum Direktkauf anbieten">' + I('mail', 15) + (sent ? sent + ' angeboten' : 'Per Mail') + '</button>' : ''; return '<tr class="still"><td><div class="hwho">' + ring(o.score) + '<div><b>' + esc(o.name || 'Ohne Namen') + '</b><small>' + esc([o.zip, region(o.zip)].filter(Boolean).join(' ')) + '</small><span class="wm">' + ways(o) + '</span></div></div></td><td class="hm">' + ways(o) + '</td><td class="hm"><span class="hfn">' + esc(o.funnel || '–') + '</span><span class="horg">' + esc(o.branch) + '</span></td><td class="hm"><span class="hval">' + eur(o.price) + '</span></td><td>' + pill(tone(t[2]), t[1]) + '<small class="hwhen">' + esc(o.status === 'held' ? o.held : ago(o.created_at)) + '</small>' + (mb ? '<span class="wm">' + mb + '</span>' : '') + '</td><td class="hm r"><span class="mact nw">' + mb + (t[0] === 'open' || t[0] === 'off' ? '<button class="btn sm" data-a="wd" data-id="' + esc(o.id) + '" data-v="' + (t[0] === 'open' ? 1 : '') + '">' + (t[0] === 'open' ? 'Pausieren' : 'Anbieten') + '</button>' : '') + '</span></td></tr>'; }))
      : empty('inbox', a.length ? 'Nichts gefunden' : 'Noch keine Leads', a.length ? 'Probier einen anderen Filter.' : 'Sobald ein Funnel mit eingeschaltetem Verkauf ausgefüllt wird, steht der Lead hier.')) + '</div>';
}
function vaSales(){
  const l = S.adm.sales.filter(s => hit([s.client, s.name, s.phone, s.zip])).sort((a, b) => (b.claim === 'open') - (a.claim === 'open'));
  return ph('Verkäufe', 'Wer welchen Lead gekauft hat. Offene Tickets stehen oben.') + '<div class="card ctl hrv"><div class="ctb">' + search('Käufer, Name, PLZ …') + '</div>' + (l.length ? table([['Käufer'], ['Lead', 'hm'], ['Preis', 'hm'], ['Status'], ['', 'r']], l.map(s => '<tr class="still"><td><div class="hwho">' + avatar(s.client) + '<div><b>' + esc(s.client || 'Gelöschter Kunde') + '</b><small>' + ago(s.created_at) + '</small></div></div></td><td class="hm"><span class="hfn">' + esc(s.name || 'Gelöscht') + '</span><span class="horg">' + esc(s.phone || s.email || '–') + '</span></td><td class="hm"><span class="hval">' + eur(s.price) + '</span></td><td>' + (s.deal ? pill(DST[s.deal.state][1], DST[s.deal.state][0]) + '<small class="hwhen">per Mail gekauft</small>' : s.claim ? pill(tone(CL[s.claim][1]), CL[s.claim][0]) + '<small class="hwhen">' + esc((s.ticket ? 'Ticket ' + s.ticket + ', ' : '') + s.claim_reason) + '</small>' : pill('s-' + s.status, (STATUS.find(x => x[0] === s.status) || ['', 'Neu'])[1])) + '</td><td class="r">' + (s.deal ? '<button class="btn sm" data-a="deal" data-id="' + esc(s.id) + '">Rechnung</button>' : s.claim ? '<button class="btn sm' + (s.claim === 'open' ? ' pri' : '') + '" data-a="ticket" data-id="' + esc(s.id) + '">' + (s.claim === 'open' ? 'Prüfen' : 'Ansehen') + '</button>' : '') + '</td></tr>')) : empty('receipt', 'Noch keine Verkäufe', 'Sobald ein Käufer einen Lead freischaltet, steht er hier.')) + '</div>';
}
/* Auffällig ab 5 Käufen und 30 % Erstattungen. Gleiche Grenze wie in supabase/functions/_shared/ticket-mail.mjs */
const shady = t => t.bought >= 5 && t.refunded / t.bought >= 0.3;
const ASKED = [['gefragt', 'Nachgefragt, noch keine Antwort'], ['gesprochen', 'Ja, sie haben gesprochen'], ['kein_gespraech', 'Nein, kein Gespräch']];
/* Ticket prüfen: Fall, Anrufe, Quote des Käufers, Rückfrage beim Interessenten, Entscheidung */
async function openTicket(id){
  let t; try{ t = await call('market_ticket', {p_sale:id}); }catch(e){ return oops(e); } if(!t) return toast('Dieses Ticket gibt es nicht mehr');
  const c = t.contact, open = t.claim === 'open', mail = t.by === 'email', label = a => mail ? a[1].replace('sie haben gesprochen', 'sie haben Kontakt').replace('kein Gespräch', 'kein Kontakt') : a[1], st = (STATUS.find(s => s[0] === t.status) || ['', 'Neu'])[1];
  const ask = 'Guten Tag' + (c && c.name ? ' ' + c.name : '') + ', hier ist TapTell. Sie haben eine Anfrage zum Thema ' + t.branch + ' gestellt. ' + (mail ? 'Haben Sie schon eine E-Mail der Firma ' + (t.client || '') + ' bekommen und beantwortet?' : 'Konnten Sie schon mit der Firma ' + (t.client || '') + ' sprechen?') + ' Ein kurzes Ja oder Nein genügt. Vielen Dank!';
  const warn = [shady(t) && 'Auffällig viele Erstattungen: ' + t.refunded + ' von ' + t.bought + ' Käufen.', t.progressed && 'Der Lead stand schon auf „Angebot“ oder „Gewonnen“.', t.others_reached > 0 && 'Ein anderer Käufer hat diese Person erreicht.', t.phone_ok && /falsch/i.test(t.reason) && 'Die Nummer wurde per SMS bestätigt.'].filter(Boolean);
  const d = drawer(hero(avatar(t.client), t.client || 'Gelöschter Kunde', ['<span class="ldk t-brand">Ticket ' + t.ticket + '</span>', '<span>' + ago(t.at) + '</span>', '<b>' + eur(t.price) + '</b>'], warn.length ? '<div class="callout warn" style="width:100%;margin-top:14px;text-align:left">' + I('info', 15) + '<div>' + warn.map(esc).join('<br>') + '</div></div>' : '')
    + sec('Meldung', answers([['Grund', t.reason], ['Anmerkung', /^(Anrufe|Mails) am /.test(t.note) ? '' : t.note], ['Lead', t.branch + ', ' + place(t.zip)], ['Gekauft', date(t.bought_at)], ['Status beim Käufer', st], ['Käufer bisher', t.refunded + ' von ' + t.bought + ' erstattet' + (t.open > 1 ? ', ' + t.open + ' offen' : '')]].filter(x => x[1]).map(x => ({label:x[0], value:x[1]}))), 1)
    + sec('Eingetragene Versuche', t.attempts.length ? '<ul class="trl">' + t.attempts.map(a => '<li><span>' + tryText(a) + '</span><time>' + day2(a.at) + '</time></li>').join('') + '</ul>' : '<p class="ldnone">Keine eingetragen.</p>', 2, t.attempts.length)
    + (open ? sec('Beim Interessenten nachfragen', c && (c.phone || c.email) ? '<p class="tkp"><b>' + esc(c.name || 'Ohne Namen') + '</b>' + (t.callback ? '<span>Erreichbar: ' + esc(t.callback) + '</span>' : '') + '</p><p class="tkq">' + esc(ask) + '</p><div class="tka">' + (c.phone ? '<a class="btn" href="tel:' + esc(tel(c.phone)) + '">' + I('tel', 15) + 'Anrufen</a><a class="btn" target="_blank" rel="noopener" href="https://wa.me/' + tel(c.phone).replace(/^\+/, '').replace(/^00/, '').replace(/^0/, '49') + '?text=' + encodeURIComponent(ask) + '">WhatsApp</a>' : '') + (c.email ? '<a class="btn" href="mailto:' + encodeURIComponent(c.email) + '?subject=' + encodeURIComponent('Kurze Frage zu Ihrer Anfrage') + '&body=' + encodeURIComponent(ask) + '">E-Mail</a>' : '') + '</div>' + (/nachfrag|rückfrag/i.test(t.consent_text || '') ? '' : '<p class="ldnone" style="margin-top:10px">Die Einwilligung dieser Person nennt keine Rückfrage durch TapTell.</p>')
        + '<div class="mkch tkc" role="group" aria-label="Antwort der Person">' + ASKED.map(a => '<button type="button" data-ck="' + a[0] + '" aria-pressed="' + (t.check === a[0]) + '">' + label(a) + '</button>').join('') + '</div>' : '<p class="ldnone">Die Kontaktdaten wurden gelöscht.</p>', 3)
      + sec('Antwort an den Käufer', '<textarea class="inp ldnote" id="tr" maxlength="1000" aria-label="Antwort an den Käufer" placeholder="Beim Ablehnen nötig, sonst freiwillig"></textarea><div class="lerr" role="alert"></div>', 4)
      : sec('Entscheidung', answers([{label:'Ergebnis', value:CL[t.claim][0]}].concat(t.check ? [{label:'Rückfrage', value:label(ASKED.find(a => a[0] === t.check))}] : [], t.reply ? [{label:'Antwort', value:t.reply}] : [], t.done_at ? [{label:'Entschieden', value:date(t.done_at)}] : [])), 3)),
    {id, label:'Ticket ' + t.ticket, open:openTicket, foot:open ? '<button class="btn tkb" data-no>Ablehnen</button><button class="btn pri tkb" data-yes>' + eur(t.price) + ' erstatten</button>' : ''});
  if(!open) return;
  $$('[data-ck]', d).forEach(b => { b.onclick = async () => {
    const was = t.check, v = was === b.dataset.ck ? '' : b.dataset.ck, set = k => { t.check = k; $$('[data-ck]', d).forEach(y => y.setAttribute('aria-pressed', y.dataset.ck === k)); }; set(v);
    if(v === 'gesprochen' && !$('#tr', d).value.trim()){ $('.lerr', d).textContent = ''; $('#tr', d).value = 'Wir haben nachgefragt: Laut der Person ' + (mail ? 'habt ihr bereits Kontakt' : 'habt ihr bereits miteinander gesprochen') + '. Deshalb greift die Garantie hier nicht.'; }
    try{ await call('market_ticket_check', {p_sale:id, p_check:v}); }catch(e){ set(was); oops(e); }
  }; });
  $('#tr', d).oninput = () => { $('.lerr', d).textContent = ''; };
  const done = async ok => {
    const r = $('#tr', d).value.trim(); if(!ok && !r){ $('.lerr', d).textContent = 'Bitte schreib kurz, warum du ablehnst.'; $('#tr', d).focus(); return; }
    $$('.tkb', d).forEach(b => { b.disabled = true; });
    try{ await call('market_claim_decide', {p_sale:id, p_ok:ok, p_reply:r}); await load(true).catch(() => {}); d._close(); toast(ok ? 'Erstattet' : 'Abgelehnt'); }catch(e){ $$('.tkb', d).forEach(b => { b.disabled = false; }); oops(e); }
  };
  $('[data-no]', d).onclick = () => done(false); $('[data-yes]', d).onclick = () => done(true);
}
/* ---------- Direktverkauf per Mail, Bezahlung auf Rechnung (supabase/leadmarkt-mail.sql) ---------- */
const DST = {offen:['Rechnung offen', 's-angebot'], gestellt:['Rechnung gestellt', 's-kontaktiert'], bezahlt:['Bezahlt', 's-gewonnen'], storniert:['Storniert', '']};
const TAX = {netto:'zzgl. MwSt.', brutto:'inkl. MwSt.', ohne:'ohne MwSt.'}, taxed = x => eur(x.price) + ' ' + TAX[x.tax];
const canMail = c => c.enabled && !c.off_at;
function vaDeals(){
  const d = S.deal, sum = k => d.sales.filter(s => s.state === k).reduce((n, s) => n + s.price, 0), sent = d.invites.filter(k => k.sent_at || k.error), con = id => d.contacts.find(c => c.id === id) || {company:'Gelöscht'}, off = id => S.adm.offers.find(o => o.id === id) || {};
  const V = {
    buy(){ const l = d.sales.filter(s => hit([s.buyer.company, s.name, s.zip, s.branch, s.no])); return l.length ? table([['Käufer'], ['Lead', 'hm'], ['Betrag', 'hm'], ['Rechnung'], ['', 'hm r']], l.map(s => '<tr data-a="deal" data-id="' + esc(s.id) + '"><td><div class="hwho">' + avatar(s.buyer.company) + '<div><b>' + esc(s.buyer.company) + '</b><small>' + date(s.at) + '</small><small class="wm">' + eur(s.price) + ', ' + esc(s.name || 'Gelöscht') + '</small></div></div></td><td class="hm"><span class="hfn">' + esc(s.name || 'Gelöscht') + '</span><span class="horg">' + esc(s.branch) + '</span></td><td class="hm"><span class="hval">' + eur(s.price) + '</span><small class="hwhen">' + TAX[s.tax] + '</small></td><td>' + pill(DST[s.state][1], DST[s.state][0].replace('Rechnung g', 'G').replace('Rechnung o', 'O')) + (s.no ? '<small class="hwhen">Nr. ' + esc(s.no) + '</small>' : '') + '</td><td class="hm r"><button class="btn sm' + (s.state === 'offen' ? ' pri' : '') + '" data-a="deal" data-id="' + esc(s.id) + '">Öffnen</button></td></tr>')) : empty('receipt', d.sales.length ? 'Nichts gefunden' : 'Noch keine Käufe', d.sales.length ? 'Probier eine andere Suche.' : 'Kauft ein Empfänger einen Lead, stehen hier alle Angaben für deine Rechnung.'); },
    sent(){ const l = sent.filter(k => hit([con(k.contact).company, off(k.offer).name, off(k.offer).branch])); return l.length ? table([['Empfänger'], ['Lead', 'hm'], ['Preis', 'hm'], ['Stand']], l.map(k => { const o = off(k.offer), s = k.bought ? ['s-gewonnen', 'Gekauft'] : k.error ? ['s-verloren', 'Nicht zugestellt'] : o.status === 'sold' ? ['', 'Schon vergeben'] : Date.parse(k.expires_at) < Date.now() || o.status !== 'open' ? ['', 'Beendet'] : k.opened_at ? ['s-kontaktiert', 'Angesehen'] : ['s-angebot', 'Verschickt']; return '<tr class="still"><td><div class="hwho">' + avatar(con(k.contact).company) + '<div><b>' + esc(con(k.contact).company) + '</b><small>' + (k.sent_at ? ago(k.sent_at) : 'nicht verschickt') + '</small></div></div></td><td class="hm"><span class="hfn">' + esc(o.name || 'Gelöscht') + '</span><span class="horg">' + esc(o.branch || '') + '</span></td><td class="hm"><span class="hval">' + eur(k.price) + '</span></td><td>' + pill(s[0], s[1]) + (k.opened_at ? '<small class="hwhen">angesehen ' + ago(k.opened_at) + '</small>' : '') + '</td></tr>'; })) : empty('mail', sent.length ? 'Nichts gefunden' : 'Noch nichts verschickt', sent.length ? 'Probier eine andere Suche.' : 'Unter „Alle Leads“ bietest du einen Lead mit „Per Mail“ an.'); },
    who(){ const l = d.contacts.filter(c => hit([c.company, c.person, c.email, c.list, c.city])); return l.length ? table([['Empfänger'], ['Liste', 'hm'], ['Gekauft', 'hm'], ['Offen', 'hm'], ['Angebote']], l.map(c => '<tr data-a="dcon" data-id="' + esc(c.id) + '"><td><div class="hwho">' + avatar(c.company) + '<div><b>' + esc(c.company) + '</b><small>' + esc(c.email) + '</small></div></div></td><td class="hm">' + esc(c.list || '–') + '</td><td class="hm"><span class="hval">' + c.bought + '</span></td><td class="hm"><span class="hval">' + eur(c.owed) + '</span><small class="hwhen">bis ' + eur(c.limit_cents) + '</small></td><td>' + pill(canMail(c) ? 's-gewonnen' : '', c.off_at ? 'Abgemeldet' : c.enabled ? 'Aktiv' : 'Pausiert') + '</td></tr>')) : empty('users', d.contacts.length ? 'Nichts gefunden' : 'Noch keine Empfänger', d.contacts.length ? 'Probier eine andere Suche.' : 'Leg die Betriebe an, denen du Leads per Mail anbieten möchtest. Sie brauchen keinen Zugang.'); }
  };
  return ph('Direktverkauf', 'Leads per Mail an feste Empfänger. Wer zuerst kauft, bekommt die Kontaktdaten, du schreibst die Rechnung.', '<button class="btn pri" data-a="dcon">' + I('plus') + 'Empfänger</button>')
    + '<section class="hks">' + card(sum('offen') ? 'hi' : '', 'apri', 'receipt', 'Rechnung schreiben', eur(sum('offen')), d.sales.filter(s => s.state === 'offen').length + ' Käufe') + card('', 'sky', 'clock', 'Wartet auf Zahlung', eur(sum('gestellt')), 'Rechnung gestellt') + card('', 'mint', 'check', 'Bezahlt', eur(sum('bezahlt')), 'insgesamt') + card('', 'brand', 'eye', 'Angesehen', sent.filter(k => k.opened_at).length + ' von ' + sent.length, 'verschickte Angebote') + '</section>'
    + '<div class="card ctl hrv"><div class="ctb">' + seg('dst', S.dst, [['buy', 'Käufe', d.sales.length], ['sent', 'Verschickt', sent.length], ['who', 'Empfänger', d.contacts.length]]) + search({buy:'Käufer, Lead, Rechnungsnr. …', sent:'Empfänger, Lead …', who:'Firma, Liste, Ort …'}[S.dst]) + '</div>' + V[S.dst]() + '</div>';
}
/* Ein Kauf mit allem, was auf die Rechnung gehört */
function openDeal(id){
  const s = S.deal && S.deal.sales.find(x => x.id === id); if(!s) return toast('Diesen Kauf gibt es nicht mehr');
  const b = s.buyer, addr = [b.company, b.person, b.street, (b.zip + ' ' + b.city).trim()].filter(Boolean), what = 'Lead ' + s.branch + ', PLZ ' + s.zip + ', gekauft am ' + dayOf(ymd(s.at)), done = s.state === 'storniert';
  const d = drawer(hero(avatar(b.company), b.company, [pill(DST[s.state][1], DST[s.state][0]), '<span>' + date(s.at) + '</span>', '<b>' + eur(s.price) + '</b>'])
    + sec('Für die Rechnung', answers([['Empfänger', addr.join(', ')], ['USt-IdNr.', b.vat], ['E-Mail', b.email], ['Position', what], ['Betrag', taxed(s)]].filter(x => x[1]).map(x => ({label:x[0], value:x[1]}))) + '<button class="btn dcp" data-cp>' + I('copy', 15) + 'Alles kopieren</button>', 1)
    + sec('Gekaufter Lead', answers([['Name', s.name || 'Gelöscht'], ['Telefon', s.phone], ['E-Mail', s.email], ['Ort', s.zip + ' ' + region(s.zip)]].filter(x => x[1]).map(x => ({label:x[0], value:x[1]}))), 2)
    + (done ? '' : sec('Stand', '<div class="mkch" role="group" aria-label="Stand der Rechnung">' + ['offen', 'gestellt', 'bezahlt'].map(k => '<button type="button" data-ds="' + k + '" aria-pressed="' + (s.state === k) + '">' + DST[k][0] + '</button>').join('') + '</div><div class="fld dno"><label for="dn">Rechnungsnummer</label><input class="inp" id="dn" maxlength="60" value="' + esc(s.no) + '" placeholder="freiwillig"></div>' + (s.invoiced_at || s.paid_at ? '<p class="ldnone">' + [s.invoiced_at && 'Gestellt am ' + dayOf(ymd(s.invoiced_at)), s.paid_at && 'bezahlt am ' + dayOf(ymd(s.paid_at))].filter(Boolean).join(', ') + '</p>' : ''), 3)
      + sec('Kauf zurücknehmen', '<p class="ldnone">Der Betrag zählt nicht mehr zum Umsatz und die Kontaktdaten sind auf der Seite wieder gesperrt. Die Mail mit den Daten hat der Käufer trotzdem.</p><button class="btn danger dcp" data-storno>Stornieren</button>', 4)),
    {id, ids:S.deal.sales.map(x => x.id), label:'Kauf von ' + b.company, open:openDeal, leave:() => { const n = $('#dn'); if(n && n.value.trim() !== s.no) save(s.state, n.value.trim(), true); }});
  async function save(k, no, quiet){ const w = [s.state, s.no]; s.state = k; s.no = no; try{ await call('deal_invoice', {p_sale:id, p_state:k, p_no:no}); await load(true); if(!quiet) openDeal(id); toast('Gespeichert'); }catch(e){ [s.state, s.no] = w; oops(e); } }
  $('[data-cp]', d).onclick = () => copy(addr.concat(b.vat ? ['USt-IdNr. ' + b.vat] : [], b.email ? [b.email] : [], '', what, taxed(s)).join('\n'), 'Rechnungsdaten kopiert');
  $$('[data-ds]', d).forEach(x => { x.onclick = () => { const no = $('#dn', d).value.trim(); d._leave = null; save(x.dataset.ds, no); }; });
  const st = $('[data-storno]', d); if(st) st.onclick = () => dialog({title:'Kauf stornieren?', sub:b.company + ', ' + eur(s.price) + '. Das lässt sich nicht rückgängig machen.', ok:'Stornieren', body:'<div class="hint">Der Lead kommt nicht von selbst zurück in den Verkauf. Hast du schon eine Rechnung gestellt, schreib dazu eine Stornorechnung.</div>', run:async () => { const no = $('#dn', d).value.trim(); d._leave = null; await call('deal_invoice', {p_sale:id, p_state:'storniert', p_no:no}); await load(true); openDeal(id); toast('Storniert'); }});
}
async function toDeal(id){ if(!S.me || !S.me.admin) return; if(S.as){ S.as = null; S.tab = ''; await load(); } if(!S.deal) return; const d = $('.drw'); if(d) d._close(); S.tab = 'a-deals'; S.dst = 'buy'; S.q = ''; paint(true); openDeal(id); }
/* Empfänger anlegen oder ändern */
function dealContact(id, after){
  const c = S.deal.contacts.find(x => x.id === id) || {company:'', person:'', email:'', street:'', zip:'', city:'', vat:'', list:'', limit_cents:30000, consent:'', enabled:true};
  const f = (k, l, x, h) => '<div class="fld"><label for="d-' + k + '">' + l + '</label><input class="inp" id="d-' + k + '" data-d="' + k + '" value="' + esc(c[k]) + '" ' + (x || '') + '>' + (h ? '<div class="hint">' + h + '</div>' : '') + '</div>', lists = [...new Set(S.deal.contacts.map(x => x.list).filter(Boolean))];
  const bg = dialog({title:id ? c.company : 'Neuer Empfänger', sub:c.off_at ? 'Hat sich am ' + dayOf(ymd(c.off_at)) + ' von den Angeboten abgemeldet.' : 'Bekommt Angebote per Mail und braucht keinen Zugang.', cls:'mid', ok:'Speichern',
    body:f('company', 'Firma', 'maxlength="160"') + '<div class="row2">' + f('person', 'Ansprechpartner', 'maxlength="120"') + f('email', 'E-Mail', 'type="email" autocapitalize="none" maxlength="200"') + '</div>' + f('list', 'Liste', 'maxlength="60" list="dl" placeholder="z. B. Solar Nürnberg"', 'Damit wählst du beim Anbieten mehrere auf einmal aus.') + '<datalist id="dl">' + lists.map(x => '<option value="' + esc(x) + '">').join('') + '</datalist>'
      + f('consent', 'Zustimmung zu den Angeboten', 'maxlength="300" placeholder="z. B. telefonisch am 20.12.2026"', 'Pflicht: Ohne Zustimmung darfst du auch Betrieben keine Angebote mailen.')
      + '<div class="dsec">Rechnung</div>' + f('street', 'Straße und Hausnummer', 'maxlength="160"') + '<div class="row2">' + f('zip', 'PLZ', 'inputmode="numeric" maxlength="5"') + f('city', 'Ort', 'maxlength="80"') + '</div><div class="row2">' + f('vat', 'USt-IdNr.', 'maxlength="40"') + '<div class="fld"><label for="d-lim">Höchstens offen (€)</label><input class="inp" id="d-lim" inputmode="decimal" value="' + String(c.limit_cents / 100).replace('.', ',') + '"></div></div><div class="hint">Fehlt die Anschrift, trägt der Betrieb sie beim ersten Kauf selbst ein. Ist der offene Betrag erreicht, kann er erst nach der Zahlung weiterkaufen.</div>'
      + (id && !c.off_at ? '<label class="tgl" style="margin-top:16px"><span>Angebote schicken</span><input type="checkbox" id="d-on"' + (c.enabled ? ' checked' : '') + '><span class="sw"></span></label>' : '') + (id ? '<button type="button" class="btn danger sm dcp" data-del>Empfänger löschen</button>' : '') + '<div class="lerr" role="alert"></div>',
    run:async bg => { const p = {id:id || ''}; $$('[data-d]', bg).forEach(x => { p[x.dataset.d] = x.value.trim(); }); p.limit_cents = cents($('#d-lim', bg).value || '0'); if(!(p.limit_cents >= 0)) p.limit_cents = c.limit_cents; const on = $('#d-on', bg); if(on) p.enabled = on.checked;
      let nid; try{ nid = await call('deal_contact_save', {p}); }catch(e){ $('.lerr', bg).textContent = e.message; $('.lerr', bg).scrollIntoView({block:'nearest'}); return false; } if(!after) S.dst = 'who'; await load(); toast('Gespeichert'); if(after) after(nid); }});
  const del = $('[data-del]', bg); if(del) del.onclick = () => dialog({title:c.company + ' löschen?', sub:'Offene Angebote an diesen Betrieb gelten dann nicht mehr. Käufe und Rechnungsdaten bleiben.', ok:'Löschen', body:'', run:async () => { await call('deal_contact_delete', {p_id:id}); bg._close(); await load(); toast('Gelöscht'); }});
  if(!id) $('#d-company', bg).focus();
}
/* Einen Lead per Mail anbieten: Empfänger, Preis, Frist */
function offerMail(id, pre){
  const o = S.adm.offers.find(x => x.id === id), all = S.deal.contacts.filter(canMail); if(!o) return;
  if(!all.length) return dialog({title:'Per Mail anbieten', sub:'Du hast noch keinen Empfänger, der Angebote bekommen darf.', ok:'Empfänger anlegen', body:'', run:async () => { setTimeout(() => dealContact('', n => offerMail(id, [n]))); }});
  const last = k => S.deal.invites.find(i => i.offer === id && i.contact === k), pick = new Set(pre || []), lists = [...new Set(all.map(c => c.list).filter(Boolean))]; let tax = 'netto'; try{ tax = localStorage.getItem('ttl-tax') || tax; }catch(e){}
  const rows = () => (lists.length ? '<div class="mkch" role="group" aria-label="Ganze Liste wählen">' + lists.map(x => '<button type="button" data-li="' + esc(x) + '" aria-pressed="' + all.filter(c => c.list === x && !(last(c.id) || {}).bought).every(c => pick.has(c.id)) + '">' + esc(x) + '</button>').join('') + '</div>' : '')
    + '<div class="dpk">' + all.map(c => { const k = last(c.id), n = k && (k.bought ? 'Hat gekauft' : k.opened_at ? 'Angesehen ' + ago(k.opened_at) : k.sent_at ? 'Verschickt ' + ago(k.sent_at) : 'Nicht zugestellt'); return '<label><input type="checkbox" value="' + esc(c.id) + '"' + (pick.has(c.id) ? ' checked' : '') + (k && k.bought ? ' disabled' : '') + '><span><b>' + esc(c.company) + '</b><small>' + esc(n || c.email) + '</small></span></label>'; }).join('') + '</div>';
  const bg = dialog({title:'Per Mail anbieten', sub:o.branch + ', ' + place(o.zip) + ', Score ' + o.score, cls:'mid', ok:'Senden',
    body:'<div class="dsec" style="margin-top:0">Empfänger</div><div id="dr">' + rows() + '</div><div class="dsec">Angebot</div><div class="row2"><div class="fld"><label for="o-p">Preis (€)</label><input class="inp" id="o-p" inputmode="decimal" value="' + String(o.price / 100).replace('.', ',') + '"></div><div class="fld"><label for="o-t">Mehrwertsteuer</label><select class="inp" id="o-t">' + Object.keys(TAX).map(k => '<option value="' + k + '"' + (k === tax ? ' selected' : '') + '>' + TAX[k] + '</option>').join('') + '</select></div></div><div class="fld"><label for="o-h">Gültig für</label><select class="inp" id="o-h">' + [[24, '24 Stunden'], [48, '2 Tage'], [72, '3 Tage'], [168, '7 Tage']].map(x => '<option value="' + x[0] + '"' + (x[0] === 48 ? ' selected' : '') + '>' + x[1] + '</option>').join('') + '</select></div><div class="hint">Name, Telefon und E-Mail bleiben bis zum Kauf gesperrt. ' + (o.max > 1 ? 'Bis zu ' + o.max + ' Betriebe können kaufen.' : 'Der Erste bekommt den Lead.') + ' Er bleibt gleichzeitig im Marktplatz.</div><div class="lerr" role="alert"></div>',
    run:async bg => {
      const err = m => { $('.lerr', bg).textContent = m; $('.lerr', bg).scrollIntoView({block:'nearest'}); return false; }, price = cents($('#o-p', bg).value || ''), body = {action:'deal-send', offer_id:id, contacts:[...pick], price, tax:$('#o-t', bg).value, hours:+$('#o-h', bg).value};
      if(!pick.size) return err('Bitte wähle mindestens einen Empfänger.'); if(!(price >= 100)) return err('Bitte gib einen Preis ab 1 € ein.'); store('ttl-tax', body.tax);
      let r; if(DEMO) r = await call('deal_send', body); else { const x = await sb.functions.invoke('lead-notify', {body}); r = x.error ? {error:'Der Versand hat nicht geklappt. Bitte gleich noch einmal versuchen.'} : x.data; }
      if(r.error) return err(r.error); await load(); toast(r.failed ? r.sent + ' verschickt, ' + r.failed + ' nicht zugestellt' : r.sent === 1 ? 'Angebot verschickt' : r.sent + ' Angebote verschickt'); }});
  const n = () => { $('[data-ok]', bg).textContent = pick.size ? 'An ' + pick.size + ' senden' : 'Senden'; }, draw = () => { $('#dr', bg).innerHTML = rows(); n(); }; n();
  bg.addEventListener('change', e => { if(e.target.closest('.dpk')){ e.target.checked ? pick.add(e.target.value) : pick.delete(e.target.value); $$('[data-li]', bg).forEach(b => b.setAttribute('aria-pressed', all.filter(c => c.list === b.dataset.li && !(last(c.id) || {}).bought).every(c => pick.has(c.id)))); n(); } });
  bg.addEventListener('click', e => { const b = e.target.closest('[data-li]'); if(!b) return; const on = b.getAttribute('aria-pressed') !== 'true', v = b.dataset.li; all.filter(c => c.list === v && !(last(c.id) || {}).bought).forEach(c => on ? pick.add(c.id) : pick.delete(c.id)); draw(); const f = $$('[data-li]', bg).find(x => x.dataset.li === v); if(f) f.focus(); });
}
function vaBuyers(){
  const l = S.adm.buyers;
  return ph('Käufer', 'Zugang, Branchen und Gebiet stellst du im Dashboard beim Kunden unter „Marktplatz“ ein.') + '<div class="card ctl hrv">' + (l.length ? table([['Käufer'], ['Sucht', 'hm'], ['Guthaben'], ['Zugang', 'hm'], ['', 'r']], l.map(b => '<tr class="still"><td><div class="hwho">' + avatar(b.name) + '<div><b>' + esc(b.name) + '</b><small' + (shady(b) ? ' class="warnt"' : '') + '>' + b.bought + ' gekauft' + (b.refunded ? ', ' + b.refunded + ' erstattet' : '') + '</small></div></div></td><td class="hm"><span class="hfn">' + esc(b.branches.join(', ') || 'Alle Branchen') + '</span><span class="horg">' + I('pin', 12) + (b.zips.length ? 'PLZ ' + esc(b.zips.join(', ')) : 'Bundesweit') + '</span></td><td><span class="hval">' + eur(b.balance) + '</span></td><td class="hm">' + pill(b.enabled ? 's-gewonnen' : '', b.enabled ? 'Aktiv' : 'Aus') + '</td><td class="r"><span class="mact"><button class="btn sm" data-a="top0" data-id="' + esc(b.id) + '">Aufladen</button><button class="btn pri sm" data-a="as" data-id="' + esc(b.id) + '"' + (b.enabled ? '' : ' disabled') + '>Ansehen</button></span></td></tr>')) : empty('folder', 'Noch keine Käufer', 'Im Dashboard unter Kunden → Kunde → „Marktplatz“ einschalten.')) + '</div>';
}
const span = f => f.min ? eur(f.min) + ' bis ' + eur(f.price) : eur(f.price);
const MANUAL = 'taptell-manuell', isTest = f => String(f.id).startsWith('demo-');
function vaFunnels(){
  const l = S.adm.funnels;
  return ph('Funnels', 'Verkauf und Preisspanne stellst du im Editor unter Funnel → „Marktplatz“ ein.') + '<div class="card ctl hrv">' + (l.length ? table([['Funnel'], ['Preis pro Lead', 'hm'], ['Status', 'hm'], ['In Vorschau-Links', 'r']], l.map(f => '<tr class="still"><td><div class="hwho"><div><b>' + esc(f.name) + '</b><small>' + esc(f.id === MANUAL ? 'Von dir eingetragen' : f.branch) + '</small></div></div></td><td class="hm">' + (f.id === MANUAL ? '<span class="ldnone">je Lead</span>' : '<span class="hval">' + span(f) + '</span><small class="hwhen">' + (f.min ? 'nach Score' : 'fester Preis') + '</small>') + '</td><td class="hm">' + pill(f.enabled && (f.live || f.id === MANUAL) ? 's-gewonnen' : '', f.enabled ? f.live || f.id === MANUAL ? 'Verkauft Leads' : 'Noch nicht live' : 'Aus') + '</td><td class="r">' + (isTest(f) ? '<span class="ldnone">Nur Beispieldaten</span>' : '<button class="btn sm" data-a="pub" data-id="' + esc(f.id) + '" data-v="' + (f.public ? '' : 1) + '">' + (f.public ? 'Verbergen' : 'Zeigen') + '</button>') + '</td></tr>')) : empty('funnel', 'Noch kein Funnel', 'Schalte im Editor bei einem internen Funnel den Verkauf ein.')) + '</div>';
}
/* Lead von Hand eintragen. Eine Vorlage bringt Fragen, Preis und Score-Regeln eines Funnels mit, damit er wie jeder andere Lead aussieht. */
async function manual(el){
  el.disabled = true; let T; try{ T = await call('market_manual_form', {}); }catch(e){ return oops(e); }finally{ el.disabled = false; }
  const v = {template:T.length ? T[0].id : '', ans:{}, rows:[['', ''], ['', ''], ['', '']], max:T.length ? T[0].max : 1, days:T.length ? T[0].days : 7, branch:'', name:'', phone:'', email:'', zip:'', price:'', callback:'', event:'', how:'', day:ymd(Date.now()), note:''};
  const tp = () => T.find(t => t.id === v.template), clean = s => String(s).replace(/\{[^}]*\}|\*\*|==/g, '').trim();
  const inp = (k, l, x) => '<div class="fld"><label for="m-' + k + '">' + l + '</label><input class="inp" id="m-' + k + '" data-m="' + k + '" value="' + esc(v[k]) + '" ' + (x || '') + '></div>';
  const sel = (k, l, o) => '<div class="fld"><label for="m-' + k + '">' + l + '</label><select class="inp" id="m-' + k + '" data-m="' + k + '">' + o.map(x => '<option value="' + esc(x[0]) + '"' + (String(v[k]) === String(x[0]) ? ' selected' : '') + '>' + esc(x[1]) + '</option>').join('') + '</select></div>';
  const quest = q => '<div class="fld"><label>' + esc(clean(q.label)) + (q.unit ? ' (' + esc(q.unit) + ')' : '') + '</label>' + (q.type === 'choice' ? '<div class="mkch">' + q.options.map(o => '<button type="button" data-q="' + esc(q.key) + '" data-o="' + esc(o) + '" aria-pressed="' + (v.ans[q.key] || []).includes(o) + '">' + esc(clean(o)) + '</button>').join('') + '</div>' : '<input class="inp" inputmode="decimal" data-n="' + esc(q.key) + '" aria-label="' + esc(clean(q.label)) + '" value="' + esc(v.ans[q.key] || '') + '">') + '</div>';
  const body = () => { const t = tp(); return (T.length ? sel('template', 'Vorlage', T.map(x => [x.id, x.name + ' · ' + x.branch]).concat([['', 'Ohne Vorlage']])) : '') + (t ? '' : sel('branch', 'Branche', [['', 'Bitte wählen']].concat(INDUSTRIES.map(x => [x, x]))))
    + '<div class="dsec">Kontakt</div><div class="row2">' + inp('name', 'Vor- und Nachname', 'maxlength="200"') + inp('zip', 'PLZ', 'inputmode="numeric" maxlength="5"') + '</div><div class="row2">' + inp('phone', 'Telefon', 'type="tel"') + inp('email', 'E-Mail', 'type="email" autocapitalize="none"') + '</div>' + sel('callback', 'Am besten erreichbar', [['', 'Nicht bekannt']].concat(['Jederzeit', '8 bis 12 Uhr', '12 bis 14 Uhr', '14 bis 17 Uhr', '17 bis 19 Uhr', '19 bis 21 Uhr'].map(x => [x, x])))
    + ((t ? t.date || t.branch === EV : v.branch === EV) ? inp('event', 'Tag der Veranstaltung', 'type="date" min="' + ymd(Date.now() + 864e5) + '"') : '')
    + '<div class="dsec">Angaben</div>' + (t ? t.questions.map(quest).join('') || '<div class="hint">Dieser Funnel hat keine Auswahlfragen.</div>' : v.rows.map((r, i) => '<div class="row2" style="margin-bottom:10px"><input class="inp" data-r="' + i + '" data-c="0" aria-label="Frage ' + (i + 1) + '" placeholder="z. B. Dachform" maxlength="120" value="' + esc(r[0]) + '"><input class="inp" data-r="' + i + '" data-c="1" aria-label="Antwort ' + (i + 1) + '" placeholder="z. B. Satteldach" maxlength="160" value="' + esc(r[1]) + '"></div>').join('') + '<button type="button" class="btn sm" data-row>' + I('plus') + 'Weitere Angabe</button><div class="hint">Vor dem Kauf sichtbar, also bitte keine Kontaktdaten eintragen.</div>')
    + '<div class="dsec">Angebot</div><div class="row2">' + inp('price', 'Preis (€)' + (t ? ', leer: ' + (t.min ? 'nach Score ' + eur(t.min) + ' bis ' : '') + eur(t.price) : ''), 'inputmode="decimal"') + sel('max', 'Käufer pro Lead', [[1, 'Exklusiv, ein Käufer'], [2, 'Bis zu 2'], [3, 'Bis zu 3']]) + '</div>' + sel('days', 'Im Angebot für', [[1, '1 Tag'], [3, '3 Tage'], [7, '7 Tage'], [14, '14 Tage'], [30, '30 Tage']])
    + '<div class="dsec">Einwilligung zur Weitergabe</div><div class="row2">' + sel('how', 'Wie erteilt?', [['', 'Bitte wählen'], ['Telefonisch', 'Telefonisch'], ['Persönlich', 'Persönlich'], ['Schriftlich', 'Schriftlich'], ['Online', 'Online']]) + inp('day', 'Wann?', 'type="date" max="' + ymd(Date.now()) + '"') + '</div><div class="hint">Nur eintragen, wenn die Person der Weitergabe an Betriebe wirklich zugestimmt hat. Käufer sehen diese Angabe nach dem Kauf.</div>'
    + '<div class="fld" style="margin-top:16px"><label for="m-note">Notiz nur für dich</label><input class="inp" id="m-note" data-m="note" maxlength="2000" value="' + esc(v.note) + '"></div><div class="lerr" role="alert"></div>'; };
  const bg = dialog({title:'Lead eintragen', sub:'Erscheint im Marktplatz wie jede andere Anfrage.', cls:'mid', ok:'Anbieten', body:'<div id="mf">' + body() + '</div>', run:async bg => {
    const t = tp(), err = m => { $('.lerr', bg).textContent = m; $('.lerr', bg).scrollIntoView({block:'nearest'}); return false; };
    const answers = t ? t.questions.map(q => { const a = v.ans[q.key], val = Array.isArray(a) ? a.join(', ') : a ? a + (q.type === 'slider' && q.unit ? ' ' + q.unit : '') : ''; return {key:q.key, label:clean(q.label), value:val, type:q.type}; }).filter(a => a.value) : v.rows.map((r, i) => ({key:'angabe' + (i + 1), label:r[0].trim(), value:r[1].trim(), type:'choice'})).filter(a => a.label && a.value);
    const price = v.price.trim() ? cents(v.price) : null; if(price !== null && !(price > 0)) return err('Bitte einen gültigen Preis eingeben.');
    let r; try{ r = await call('market_manual_save', {p:{template:v.template, branch:v.branch, name:v.name, phone:v.phone, email:v.email, zip:v.zip.trim(), answers, price_cents:price, max_buyers:+v.max, days:+v.days, callback:v.callback, event_day:v.event || null, consent_how:v.how, consent_day:v.day, note:v.note}}); }catch(e){ return err(e.message); }
    S.ast = 'all'; S.q = ''; await load().catch(() => {}); toast('Im Angebot: Score ' + r.score + ', ' + eur(r.price));
  }});
  const draw = () => { $('#mf', bg).innerHTML = body(); };
  bg.addEventListener('input', e => { const x = e.target, d = x.dataset; if(d.m) v[d.m] = x.value; else if(d.n) v.ans[d.n] = x.value.trim(); else if(d.r) v.rows[d.r][d.c] = x.value; });
  bg.addEventListener('change', e => { if(e.target.dataset.m === 'template'){ const t = tp(); v.ans = {}; if(t){ v.max = t.max; v.days = t.days; } draw(); $('#m-template', bg).focus(); } if(e.target.dataset.m === 'branch'){ draw(); $('#m-branch', bg).focus(); } });
  bg.addEventListener('click', e => {
    const b = e.target.closest('[data-q]'); if(e.target.closest('[data-row]')){ v.rows.push(['', '']); draw(); $('[data-r="' + (v.rows.length - 1) + '"]', bg).focus(); } if(!b) return;
    const q = tp().questions.find(x => x.key === b.dataset.q), o = b.dataset.o, a = v.ans[q.key] || []; v.ans[q.key] = a.includes(o) ? a.filter(x => x !== o) : q.multi ? q.options.filter(x => x === o || a.includes(x)) : [o];
    $$('[data-q]', bg).filter(x => x.dataset.q === q.key).forEach(x => x.setAttribute('aria-pressed', v.ans[q.key].includes(x.dataset.o)));
  });
}
/* Vorschau-Links */
const linkUrl = id => window.TTL_DEMO ? location.pathname + '?v=' + id : location.origin + '/leads/' + id;
const areaOf = z => { const n = [...new Set(z.map(x => region(x)).filter(Boolean))]; return !z.length ? 'ganz Deutschland' : n.length ? 'Raum ' + n.slice(0, 3).join(', ') + (n.length > 3 ? ' und Umgebung' : '') : 'PLZ-Gebiet ' + z.join(', '); };
function vaLinks(){
  const l = S.adm.links || [];
  return ph('Vorschau-Links', 'Zeig Betrieben, welche Leads es gibt, ohne Anmeldung und ohne Kontaktdaten. Einzelheiten erscheinen ab 5 echten Leads.', '<button class="btn pri" data-a="newLink">' + I('plus') + 'Neuer Link</button>') + '<div class="card ctl hrv">'
    + (l.length ? table([['Link'], ['Echte Leads', 'hm'], ['Aufrufe', 'hm'], ['Anfragen', 'hm'], ['', 'r']], l.map(k => '<tr class="still"><td><div class="hwho"><div><b>' + esc(k.branch || 'Alle Branchen') + '</b><small>' + esc(areaOf(k.zips)) + (k.enabled ? '' : ' · abgeschaltet') + '</small></div></div></td><td class="hm"><span class="hval">' + k.offers + '</span><small class="hwhen">' + (k.offers < 5 ? 'zu wenig für Details' : 'sichtbar') + '</small></td><td class="hm"><span class="hval">' + k.views + '</span>' + (k.last_at ? '<small class="hwhen">' + ago(k.last_at) + '</small>' : '') + '</td><td class="hm"><span class="hval">' + k.requests + '</span></td><td class="r"><span class="mact"><button class="btn sm" data-a="linkOn" data-id="' + esc(k.id) + '" data-v="' + (k.enabled ? '' : 1) + '">' + (k.enabled ? 'Abschalten' : 'Einschalten') + '</button>' + (k.enabled ? '<a class="btn sm" target="_blank" rel="noopener" href="' + esc(linkUrl(k.id)) + '">Ansehen</a><button class="btn pri sm" data-a="copyLink" data-id="' + esc(k.id) + '">Kopieren</button>' : '<button class="btn sm danger" data-a="delLink" data-id="' + esc(k.id) + '">Löschen</button>') + '</span></td></tr>'))
      : empty('link', 'Noch kein Link', 'Erstelle einen für eine Branche und Region und schick ihn an Betriebe, die Leads kaufen könnten.')) + '</div>';
}
function copy(t, ok){ const no = () => toast(t); navigator.clipboard ? navigator.clipboard.writeText(t).then(() => toast(ok || 'Link kopiert'), no) : no(); }
const zipsOf = v => { const z = [...new Set(v.split(/[\s,;]+/).filter(Boolean))]; if(z.some(x => !/^\d{1,5}$/.test(x))) throw new Error('Bitte nur PLZ oder ihren Anfang eingeben, z. B. 90, 9605'); return z; };
function newLink(){
  const br = [...new Set(S.adm.funnels.concat(S.adm.offers).map(f => f.branch).filter(Boolean))].sort();
  dialog({title:'Neuer Vorschau-Link', sub:'Wer den Link hat, sieht passende Leads ohne Kontaktdaten.', ok:'Link erstellen', body:'<div class="fld"><label for="lb">Branche</label><select class="inp" id="lb">' + br.map(b => '<option>' + esc(b) + '</option>').join('') + '<option value="">Alle Branchen</option></select></div><div class="fld"><label for="lz">PLZ oder Anfang davon</label><input class="inp" id="lz" placeholder="90, 91"><div class="hint">Leer: ganz Deutschland.</div></div>',
    run:async bg => { const id = await call('market_link_save', {p_branch:$('#lb', bg).value, p_zips:zipsOf($('#lz', bg).value)}); await load(); copy(new URL(linkUrl(id), location.href).href); }});
}
/* Rentabilität: Werbekosten gegen den Erlös genau dieser Leads */
function margin(f){
  const cpl = f.leads ? Math.round(f.cost / f.leads) : 0, per = f.leads ? Math.round(f.revenue / f.leads) : 0, win = f.revenue - f.cost;
  const t = !f.cost ? ['none', 'Kosten fehlen', ''] : win >= 0 ? ['ok', 'Gewinn', 's-gewonnen'] : f.revenue + f.open_value >= f.cost ? ['wait', 'Noch offen', 's-angebot'] : ['bad', 'Verlust', 's-verloren'];
  return {cpl, per, win, k:t[0], label:t[1], cls:t[2]};
}
const signed = n => (n > 0 ? '+' : '') + eur(n);
function vaMargin(){
  const d = S.mar || {funnels:[], costs:[]}, l = d.funnels, sum = k => l.reduce((n, f) => n + +f[k], 0), all = {cost:sum('cost'), revenue:sum('revenue'), leads:sum('leads'), open_value:sum('open_value')}, a = margin(all);
  const hint = f => { const m = margin(f); return m.k === 'bad' ? 'Auch wenn alles Offene verkauft wird, fehlen ' + eur(f.cost - f.revenue - f.open_value) : m.k === 'wait' ? 'Noch ' + eur(f.open_value) + ' im Angebot' : m.k === 'none' ? 'Trag deine Meta-Ausgaben ein' : f.leads ? Math.round(f.sales / f.leads * 100) + ' Verkäufe je 100 Leads' : ''; };
  return ph('Rentabilität', 'Was ein Lead dich kostet und was er wirklich einbringt, unverkaufte und erstattete eingerechnet.', '<button class="btn pri" data-a="cost"' + (l.length ? '' : ' disabled') + '>' + I('plus') + 'Werbekosten eintragen</button>')
    + '<section class="hks">' + card(a.win >= 0 ? 'hi' : '', a.win >= 0 ? 'brand' : 'rose', 'trendUp', 'Ergebnis', signed(a.win), 'Erlös minus Werbekosten') + card('', 'apri', 'target', 'CPL (Kosten pro Lead)', all.leads && all.cost ? eur(a.cpl) : '–', eur(all.cost) + ' für ' + all.leads + ' Leads') + card('', 'mint', 'wallet', 'Erlös pro Lead', all.leads ? eur(a.per) : '–', eur(all.revenue) + ' ohne Erstattungen') + card('', 'sky', 'clock', 'Noch im Angebot', eur(all.open_value), 'wenn alles verkauft wird') + '</section>'
    + '<div class="card ctl hrv"><div class="ctb">' + seg('days', S.days, [[7, '7 Tage'], [30, '30 Tage'], [90, '90 Tage'], [0, 'Gesamt']]) + '</div>' + (l.length ? table([['Funnel'], ['CPL'], ['Erlös pro Lead', 'hm'], ['Ergebnis', 'hm'], ['Status']], l.map(f => { const m = margin(f), p = m.cpl > f.price && f.cost; return '<tr class="still"><td><div class="hwho"><div><b>' + esc(f.name) + '</b><small>' + f.leads + ' Leads · ' + f.sales + ' Verkäufe</small></div></div></td><td><span class="hval">' + (f.cost && f.leads ? eur(m.cpl) : '–') + '</span><small class="hwhen mcap' + (p ? ' warn' : '') + '">' + (p ? 'über dem Preis' : 'Preis: ' + span(f)) + '</small></td><td class="hm"><span class="hval">' + (f.leads ? eur(m.per) : '–') + '</span></td><td class="hm"><span class="hval' + (f.cost && m.win > 0 ? ' pos' : '') + '">' + (f.cost ? signed(m.win) : '–') + '</span></td><td>' + pill(m.cls, m.label) + '<small class="hwhen mhint">' + hint(f) + '</small></td></tr>'; })) : empty('trendUp', 'Noch kein Funnel im Verkauf', 'Schalte im Editor bei einem internen Funnel den Verkauf ein.')) + '</div>'
    + (d.costs.length ? '<div class="card ctl hrv" style="margin-top:16px"><div class="hch" style="padding-bottom:14px"><h2>Eingetragene Werbekosten</h2></div>' + table([['Funnel'], ['Zeitraum', 'hm'], ['Betrag'], ['', 'r']], d.costs.map(c => '<tr class="still"><td><div class="hwho"><div><b>' + esc(c.funnel) + '</b><small>' + esc(c.note) + '</small></div></div></td><td class="hm">' + dayOf(c.from) + ' bis ' + dayOf(c.to) + '</td><td><span class="hval">' + eur(c.amount) + '</span></td><td class="r"><button class="btn ghost sm ic" data-a="delCost" data-id="' + c.id + '" title="Löschen" aria-label="Löschen">' + I('trash') + '</button></td></tr>')) + '</div>' : '');
}
const dayOf = d => d.split('-').reverse().join('.');
const ymd = t => { const d = new Date(t); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
function cost(){
  dialog({title:'Werbekosten eintragen', sub:'Ausgegebener Betrag aus dem Meta-Werbeanzeigenmanager für diesen Zeitraum.', ok:'Speichern', body:'<div class="fld"><label for="kf">Funnel</label><select class="inp" id="kf">' + S.adm.funnels.filter(f => f.id !== MANUAL).map(f => '<option value="' + esc(f.id) + '">' + esc(f.name) + '</option>').join('') + '</select></div><div class="row2"><div class="fld"><label for="k1">Von</label><input class="inp" type="date" id="k1" value="' + ymd(Date.now() - 6 * 864e5) + '"></div><div class="fld"><label for="k2">Bis</label><input class="inp" type="date" id="k2" value="' + ymd(Date.now()) + '"></div></div><div class="fld"><label for="ka">Betrag in Euro</label><input class="inp" id="ka" inputmode="decimal" placeholder="250"><div class="hint">Jeden Zeitraum nur einmal eintragen, sonst zählt er doppelt.</div></div><div class="fld"><label for="kn">Notiz</label><input class="inp" id="kn" maxlength="200" placeholder="z. B. Kampagne Solar Franken"></div>',
    run:async bg => { const n = cents($('#ka', bg).value); if(!(n > 0)){ toast('Bitte einen Betrag eingeben'); return false; } await call('market_cost_save', {p_funnel:$('#kf', bg).value, p_from:$('#k1', bg).value || null, p_to:$('#k2', bg).value || null, p_amount:n, p_note:$('#kn', bg).value}); await load(); toast('Gespeichert'); }});
}
const cents = v => Math.round(parseFloat(v.replace(/\.(?=\d{3})/g, '').replace(',', '.')) * 100);
function topup(id){
  const b = S.adm.buyers.find(x => x.id === id), bg = dialog({title:'Testguthaben', sub:b.name + ' hat ' + eur(b.balance) + '. Mit Minus ziehst du etwas ab.', ok:'Buchen', body:'<div class="fld"><label>Betrag in Euro</label><input class="inp" id="am" inputmode="decimal" value="500"></div><div class="fld"><label>Notiz</label><input class="inp" id="an" maxlength="200" placeholder="z. B. Startguthaben"></div>',
    run:async bg => { const n = cents($('#am', bg).value); if(!n){ toast('Bitte einen Betrag eingeben'); return false; } await call('market_topup', {p_client:id, p_amount:n, p_note:$('#an', bg).value}); await load(); toast('Gebucht'); }});
  $('#am', bg).select();
}

/* Regeln für alle Käufe. Garantie-Bedingungen gelten ab dem nächsten Kauf, frühere behalten ihre. */
function vaRules(){
  const s = S.adm.settings, on = (k, t) => '<label class="tgl"><span><b>' + t + '</b></span><input type="checkbox" data-rule="' + k + '"' + (s[k] ? ' checked' : '') + '><span class="sw"></span></label>';
  const pick = (k, l, o) => '<div class="fld"><label for="r-' + k + '">' + l + '</label><select class="inp" id="r-' + k + '" data-rule="' + k + '">' + (o.some(x => x[0] === s[k]) ? o : o.concat([[s[k], String(s[k])]])).map(x => '<option value="' + x[0] + '"' + (String(s[k]) === String(x[0]) ? ' selected' : '') + '>' + x[1] + '</option>').join('') + '</select></div>';
  const n = (a, w) => a.map(x => [x, x + ' ' + w]), box = (ic, t, p, body) => '<section class="card hrv rule"><span class="hic t-brand">' + I(ic, 20) + '</span><div><h2>' + t + '</h2><p>' + p + '</p>' + body + '</div></section>', buyers = S.adm.push_devices || 0;
  return ph('Regeln', 'Gilt für den ganzen Marktplatz. Änderungen sind sofort gespeichert.') + '<div class="rules">'
    + box('undo', 'Erreichbarkeits-Garantie', 'Käufer tragen ihre Versuche ein. Erreichen sie niemanden, kommt das Guthaben zurück.', on('guarantee', 'Garantie anbieten') + (s.guarantee ? '<div class="rrow">' + pick('g_tries', 'Anrufe', n([2, 3, 4, 5], 'Anrufe')) + pick('g_days', 'Verteilt auf', [[1, '1 Tag']].concat(n([2, 3], 'Tage')).filter(x => x[0] <= s.g_tries)) + pick('g_window', 'Frist nach dem Kauf', n([7, 14, 21, 30], 'Tage')) + '</div>' + on('g_mail', 'Auch für Anfragen nur mit E-Mail') + '<div class="hint">2 Mails mit 3 Tagen Abstand. Guthaben zurück, wenn nach der Frist keine Antwort da ist.</div>' + on('g_auto', 'Sofort erstatten, ohne meine Prüfung') + '<div class="hint">' + (s.g_auto ? 'Das Guthaben geht automatisch zurück, sobald die Bedingungen erfüllt sind.' : 'Du siehst die Versuche unter „Verkäufe“ und entscheidest selbst.') + ' Geänderte Bedingungen gelten ab dem nächsten Kauf.</div>' : ''))
    + box('bell', 'Mitteilungen an Käufer', 'Passt ein neuer Lead, meldet sich das Handy des Käufers sofort.', on('push', 'Mitteilungen senden') + '<div class="hint">' + (buyers === 1 ? '1 Gerät ist' : buyers + ' Geräte sind') + ' angemeldet. Jeder Käufer schaltet das selbst ein.</div>')
    + box('shield', 'Nummern per SMS bestätigen', 'Nach dem Absenden bekommt die Person einen Code. Bestätigte Leads tragen ein Siegel.', on('sms', 'SMS-Codes senden') + (s.sms ? '<div class="rrow">' + pick('sms_day', 'Höchstens in 24 Stunden', n([20, 50, 100, 200, 500], 'SMS')) + '</div>' : '') + '<div class="hint">In den letzten 24 Stunden: ' + (S.adm.sms_24h || 0) + ' SMS. Je Funnel einschalten unter Editor → „Marktplatz“. Ohne hinterlegten SMS-Anbieter wird nichts verschickt.</div>')
    + box('wallet', 'Online aufladen', 'Käufer laden ihr Guthaben selbst auf und bekommen die Rechnung automatisch.', on('pay', 'Zahlung über Stripe') + '<div class="hint">Erst einschalten, wenn dein Stripe-Konto hinterlegt ist. Bis dahin lädst du Guthaben unter „Käufer“ auf.</div>') + '</div>';
}

/* ---------- App auf dem Handy und Mitteilungen ---------- */
const PU = {st:'', bip:null, key:null}, DEMO = !!window.TTL_DEMO;
const store = (k, v) => { try{ if(v === undefined) return localStorage.getItem(k); v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); }catch(e){} return null; };
const pushOk = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isApp = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const pushSub = async () => (await navigator.serviceWorker.ready).pushManager.getSubscription();
async function pushState(){
  if(isIOS() && !isApp()) return 'ios'; if(!pushOk()) return 'no'; if(Notification.permission === 'denied') return 'denied';
  if(DEMO) return store('tt.push.markt') ? 'on' : 'off';
  try{ return store('tt.push.markt') && Notification.permission === 'granted' && await pushSub() ? 'on' : 'off'; }catch(e){ return 'off'; }
}
async function pushDraw(){ PU.st = await pushState(); const n = $('#npush'), c = $('#pcard'); if(n) n.innerHTML = pushPanel(); if(c) c.outerHTML = pushCard() || ''; else if(S.tab === 'markt' && !busy() && buyer() && pushCard()) paint(); }
async function pushOn(){
  const p = await Notification.requestPermission(); if(p !== 'granted') throw new Error(p === 'denied' ? 'Mitteilungen sind im Browser blockiert.' : 'Mitteilungen wurden nicht erlaubt.');
  if(!DEMO){
    const reg = await navigator.serviceWorker.ready; let s = await reg.pushManager.getSubscription();
    if(!s){
      if(!PU.key){ const r = await sb.functions.invoke('lead-notify', {body:{action:'push-key'}}); if(r.error || !r.data || !r.data.key) throw new Error('Mitteilungen sind gerade nicht erreichbar.'); PU.key = r.data.key; }
      const raw = atob((PU.key + '='.repeat((4 - PU.key.length % 4) % 4)).replace(/-/g, '+').replace(/_/g, '/')); s = await reg.pushManager.subscribe({userVisibleOnly:true, applicationServerKey:Uint8Array.from(raw, c => c.charCodeAt(0))}); store('tt.push.nur', '1');
    }
    const j = s.toJSON(); await call('market_push_save', {p_endpoint:j.endpoint, p_p256dh:j.keys.p256dh, p_auth:j.keys.auth, p_ua:navigator.userAgent.slice(0, 200)});
  }
  store('tt.push.markt', '1');
}
async function pushOff(){
  if(!DEMO){ const s = await pushSub(); if(s && !(await call('market_push_off', {p_endpoint:s.endpoint}))){ await s.unsubscribe(); store('tt.push.nur', null); } }
  store('tt.push.markt', null);
}
const IOSTIP = 'Tippe in Safari auf <b>Teilen</b>, dann auf <b>Zum Home-Bildschirm</b>. Öffne TapTell Leads danach über das neue Symbol.';
/* Einmaliger Hinweis über den Angeboten, wegklickbar. Als Admin in der Kundenansicht nicht: Das Abo hinge am eigenen Konto. */
function pushCard(){
  if((S.as && !DEMO) || store('ttl-hint') || !['off', 'ios'].includes(PU.st)) return '';
  return '<div class="pcard" id="pcard"><span class="pic p-brand" aria-hidden="true"><img src="/assets/icons3d/bell.webp" width="96" height="96" alt=""></span><div><b>Neue Leads sofort aufs Handy</b><p>' + (PU.st === 'ios' ? IOSTIP : 'Wir melden uns, sobald eine Anfrage zu deinem Gebiet passt.') + '</p></div>' + (PU.st === 'off' ? '<button class="btn pri" data-a="push" data-v="on">Einschalten</button>' : '') + '<button class="btn ghost sm ic" data-a="push" data-v="hide" aria-label="Hinweis ausblenden" title="Ausblenden">' + I('x') + '</button></div>';
}
function pushPanel(){
  if(S.as && !DEMO) return '<div class="np"><div><h2>Mitteilungen</h2><p>Das schaltet der Käufer auf seinem Handy selbst ein.</p></div></div>';
  const st = PU.st, m = +S.me.push_min || 0, T = {on:'An auf diesem Gerät. Ein Tipp auf die Mitteilung öffnet den Lead.', off:'Wir melden uns, sobald eine Anfrage zu deinem Gebiet passt.', ios:IOSTIP, denied:'Im Browser blockiert. Erlaube Mitteilungen für taptell.de in den Einstellungen.', no:'Dieser Browser kann keine Mitteilungen empfangen.'};
  return '<div class="np"><div><h2>Mitteilungen</h2><p>' + (T[st] || 'Wird geprüft …') + '</p></div><span class="mact">' + (PU.bip && !isApp() ? '<button class="btn" data-a="push" data-v="app">Als App installieren</button>' : '') + (st === 'on' ? '<button class="btn" data-a="push" data-v="test">Testen</button><button class="btn" data-a="push" data-v="off">Ausschalten</button>' : st === 'off' ? '<button class="btn pri" data-a="push" data-v="on">' + I('bell', 15) + 'Einschalten</button>' : '') + '</span></div>'
    + (st === 'on' ? '<div class="np npm"><label for="pmin">Nur bei einem Score ab</label><select class="inp" id="pmin" data-pmin>' + [[0, 'Alle Leads'], [60, '60'], [70, '70'], [80, '80'], [90, '90']].map(x => '<option value="' + x[0] + '"' + (m === x[0] ? ' selected' : '') + '>' + x[1] + '</option>').join('') + '</select></div>' : '');
}
function appStart(){
  if('serviceWorker' in navigator && (location.protocol === 'https:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname))){
    navigator.serviceWorker.register('/sw.js').catch(() => {});
    navigator.serviceWorker.addEventListener('message', e => { const m = e.data || {}; if(m.type !== 'tt-open-lead') return; if(m.offer) toOffer(m.offer); else if(m.ticket) toTicket(m.ticket); });
  }
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); PU.bip = e; pushDraw(); }); window.addEventListener('appinstalled', () => { PU.bip = null; pushDraw(); });
  window.addEventListener('hashchange', fromHash); pushDraw();
}
/* Tipp auf eine Mitteilung: frisch laden und genau dieses Angebot öffnen */
async function toOffer(id){
  if(!S.me || !buyer()) return; try{ await load(true); }catch(e){ return oops(e); }
  const s = $('.drw:not(.out)'); if(S.feed.some(o => o.id === id)){ S.tab = 'markt'; S.flt = 'alle'; S.q = ''; if(!s) paint(true); openOffer(id); } else toast('Dieser Lead ist leider schon vergeben.');
}
/* Ticket aus Mail oder Mitteilung: nur für Admins, notfalls zurück aus der Käufer-Ansicht */
async function toTicket(id){
  if(!S.me || !S.me.admin) return; if(S.as){ S.as = null; S.tab = ''; await load(); }
  const d = $('.drw'); if(d) d._close(); S.tab = 'a-sales'; S.q = ''; paint(true); openTicket(id);
}
function fromHash(){ const m = /^#(angebot|ticket|kauf)=([\w-]+)/.exec(location.hash); if(!m) return; history.replaceState(null, '', location.pathname + location.search); ({ticket:toTicket, kauf:toDeal, angebot:toOffer})[m[1]](m[2]); }

/* ---------- Laden, Abgleich, Anmeldung ---------- */
async function load(quiet){
  const me = await call('market_me', asArg());
  if(me.admin){
    [S.adm, S.mar, S.deal] = await Promise.all([call('market_admin', {}), call('market_margin', {p_days:S.days}), call('deal_admin', {}).catch(() => null)]); /* ohne supabase/leadmarkt-mail.sql bleibt der Direktverkauf ausgeblendet */
    if(S.deal) S.adm.sales.forEach(s => { s.deal = S.deal.sales.find(d => d.id === s.id); if(s.deal) s.client = s.deal.buyer.company; });
  }
  S.me = me;
  if(me.admin && !S.as) return refresh(quiet);
  if(!buyer() || !buyer().enabled){ if(S.as){ S.as = null; return load(); } return closed(); }
  const r = await Promise.all([call('market_feed', asArg()), call('market_mine', asArg())]), fresh = r[0].filter(o => seen && !seen.has(o.id));
  seen = new Set([...(seen || []), ...r[0].map(o => o.id)]); S.feed = r[0]; S.fresh = new Set(fresh.map(o => o.id));
  if(!busy()) S.mine = r[1]; /* offene Notiz nicht überschreiben */
  refresh(quiet); S.fresh = null;
  if(fresh.length) toast(fresh.length === 1 ? 'Neue Anfrage: ' + fresh[0].branch + ', ' + place(fresh[0].zip) : fresh.length + ' neue Anfragen', 'Ansehen', () => { const d = $('.drw'); if(d) d._close(); S.tab = 'markt'; S.sort = 'neu'; S.flt = 'alle'; S.q = ''; paint(true); });
}
try{ S.lay = localStorage.getItem('ttl-lay') || 'karten'; }catch(e){}
let shell = null; function refresh(quiet){ const k = S.as || ''; if(shell !== k || !$('#main')){ shell = k; frame(); } else if(!busy()) paint(); else if(!quiet) paint(); }
const gate = h => { $('#app').innerHTML = '<div class="login"><div class="lcard"><div class="lbrand">' + (neu() ? '<span class="ttk">' + SYM + '</span>' : '<img class="lg-m" src="' + MARK + '" alt="" aria-hidden="true"><img class="lg-l" src="' + LOGO + '" alt="TapTell"><img class="lg-d" src="' + LOGOW + '" alt="" aria-hidden="true">') + '<span>Leads</span></div>' + h + '</div></div>'; };
const toApp = '<a class="btn" style="width:100%;justify-content:center;margin-top:16px" href="/app">Zum Dashboard</a>';
function closed(){ gate('<h2>Noch nicht freigeschaltet</h2><p class="lsub">Sprich deinen Ansprechpartner bei TapTell an, wenn du Anfragen aus deiner Region kaufen möchtest.</p>' + toApp); }
function poll(){ clearInterval(pollT); let last = Date.now(); const go = () => { if(document.hidden || !S.me || Date.now() - last < 5000) return; last = Date.now(); load(true).catch(() => {}); }; pollT = setInterval(go, 30000); document.addEventListener('visibilitychange', go); }
function login(){
  gate('<h2>Anfragen aus deiner Region</h2><p class="lsub">Melde dich mit deinem TapTell-Zugang an.</p><form id="lf"><div class="fld"><label>E-Mail</label><input class="inp" id="lm" type="email" autocomplete="username" autocapitalize="none" required></div><div class="fld"><label>Passwort</label><input class="inp" id="lp" type="password" autocomplete="current-password" required></div><div class="lerr" role="alert"></div><button class="btn pri" style="width:100%;justify-content:center;height:40px">Anmelden</button></form><a class="btn ghost sm" href="/app" style="margin:12px auto 0;display:flex;width:max-content">Passwort vergessen?</a>');
  $('#lf').onsubmit = async e => { e.preventDefault(); const b = $('#lf .btn'); b.disabled = true; const r = await sb.auth.signInWithPassword({email:$('#lm').value.trim().toLowerCase(), password:$('#lp').value}); if(r.error){ b.disabled = false; $('.lerr').textContent = /Invalid login/.test(r.error.message) ? 'E-Mail oder Passwort falsch.' : r.error.message; return; } start(); };
}
async function start(){
  if(/[?&]pay=ok/.test(location.search)){ history.replaceState(null, '', location.pathname); S.tab = 'konto'; setTimeout(() => toast('Danke, deine Zahlung wird gutgeschrieben'), 600); }
  try{ const als = /^#als=(.+)/.exec(location.hash); if(als){ S.as = decodeURIComponent(als[1]); history.replaceState(null, '', location.pathname); } await load(); poll(); appStart(); fromHash(); }
  catch(e){ gate('<h2>Gerade nicht erreichbar</h2><p class="lsub">' + (/market_me|schema cache/i.test(e.message) ? 'Der Marktplatz ist noch nicht eingerichtet.' : 'Bitte versuche es gleich noch einmal.') + '</p>' + toApp); }
}
const act = async (el, fn, a) => { el.disabled = true; try{ await call(fn, a); await load(); }catch(e){ el.disabled = false; oops(e); } };
const show = id => { S.as = id || null; S.q = ''; S.tab = ''; seen = null; load().catch(oops); };
const ACT = {
  tab(el){ S.tab = el.dataset.v; S.q = ''; paint(true); },
  lay(el){ S.lay = el.dataset.v; store('ttl-lay', S.lay); paint(); },
  /* Anruf oder WhatsApp startet der Link selbst, hier nur merken und danach fragen */
  call(el){ const id = el.dataset.id, d = $('.drw.ld:not(.out)'); S.ask = id; S.kind = el.dataset.k; setTimeout(() => { if(d && d._called) d._called(); else openSale(id); const b = $('.drw .trs.ask'); if(b) b.scrollIntoView({block:'center', behavior:CALM.matches ? 'auto' : 'smooth'}); }, 600); },
  async tried(el){ const yes = !!el.dataset.v, y0 = S.mine.sales.find(y => y.id === el.dataset.id), k = S.ask === el.dataset.id && S.kind || (y0 && byMail(y0) ? 'email' : 'call'); S.ask = null; const x = await saleAct(el, 'market_attempt', {p_kind:k, p_reached:yes}); if(x) toast(yes ? 'Eingetragen, Status: ' + STATUS.find(s => s[0] === x.status)[1] : x.guarantee && x.guarantee.ready ? 'Bedingungen erfüllt' : 'Eingetragen'); },
  untry(el){ saleAct(el, 'market_attempt_undo', {}); },
  refund(el){
    const x = S.mine.sales.find(y => y.id === el.dataset.id), auto = S.me.guarantee && S.me.guarantee.auto;
    const bg = dialog({title:'Guthaben zurückholen', sub:eur(x.price) + ' für ' + (x.contact.name || x.branch), ok:auto ? 'Guthaben zurückholen' : 'Zur Prüfung senden',
      body:'<ul class="trl">' + x.attempts.filter(t => t.counts).map(t => '<li><span>' + tryText(t) + '</span><time>' + day2(t.at) + '</time></li>').join('') + '</ul><div class="callout" style="margin:16px 0">' + I('info', 15) + '<div>' + esc(auto ? 'Wir prüfen stichprobenartig und fragen dabei auch bei ' + who(x) + ' nach.' : CHECKED(x)) + ' Danach sind die Kontaktdaten wieder gesperrt.</div></div><label class="pvk"><input type="checkbox" id="gok"><span>' + (byMail(x) ? 'Ich habe diese Mails geschickt und keine Antwort bekommen.' : 'Ich habe an diesen Terminen angerufen und niemanden erreicht.') + '</span></label><div class="lerr" role="alert"></div>',
      run:async bg => { if(!$('#gok', bg).checked){ $('.lerr', bg).textContent = byMail(x) ? 'Bitte bestätige deine Mails.' : 'Bitte bestätige deine Anrufe.'; return false; } Object.assign(x, await call('market_guarantee', Object.assign({p_sale:x.id}, asArg()))); redo(x); if(x.claim === 'accepted'){ toast(eur(x.price) + ' sind zurück auf deinem Guthaben'); load(true).catch(() => {}); } else toast('Ticket ' + x.ticket + ' ist bei uns. Wir prüfen es.'); }});
    $('#gok', bg).focus({preventScroll:true});
  },
  value(el){ askValue(S.mine.sales.find(y => y.id === el.dataset.id)); },
  async push(el){
    const v = el.dataset.v; el.disabled = true;
    try{
      if(v === 'hide') store('ttl-hint', '1');
      if(v === 'on'){ await pushOn(); toast('Mitteilungen sind an'); } if(v === 'off') await pushOff();
      if(v === 'app' && PU.bip){ PU.bip.prompt(); await PU.bip.userChoice; PU.bip = null; }
      if(v === 'test'){ if(DEMO) (await navigator.serviceWorker.ready).showNotification('Solar & Energie · Raum Nürnberg', {body:'Score 100 · 45 € · nur für dich', icon:'/assets/app/icon-192.png?v=2', tag:'markt-test', data:{url:location.pathname + '#angebot=o1', offer:'o1'}}); else { const r = await sb.functions.invoke('lead-notify', {body:{action:'push-test', app:'markt'}}); if(r.error || !r.data || !r.data.sent) throw new Error('Kein Gerät erreicht. Schalte die Mitteilungen aus und wieder ein.'); } }
    }catch(e){ oops(e); } el.disabled = false; pushDraw();
  },
  flt(el){ S.flt = el.dataset.v; paint(); }, st(el){ S.st = el.dataset.v; paint(); }, ast(el){ S.ast = el.dataset.v; paint(); },
  open(el){ openOffer(el.dataset.id); }, sale(el){ openSale(el.dataset.id); },
  theme(){ const d = document.documentElement, t = d.dataset.theme === 'dark' ? 'light' : 'dark'; d.dataset.theme = t; try{ localStorage.setItem('tt-theme', t); }catch(e){} S.pv ? preview() : paint(); },
  as(el){ show(el.dataset.id); }, asEnd(){ show(); }, top0(el){ topup(el.dataset.id); },
  offer(el){ offerMail(el.dataset.id); }, deal(el){ openDeal(el.dataset.id); }, dcon(el){ dealContact(el.dataset.id); }, dst(el){ S.dst = el.dataset.v; S.q = ''; paint(); },
  newLink, cost, manual, days2, payIn, copyLink(el){ copy(new URL(linkUrl(el.dataset.id), location.href).href); }, join(el){ join(el.dataset.v); },
  async days(el){ S.days = +el.dataset.v; try{ S.mar = await call('market_margin', {p_days:S.days}); paint(); }catch(e){ oops(e); } },
  pub(el){ act(el, 'market_funnel_public', {p_funnel:el.dataset.id, p_on:!!el.dataset.v}); },
  linkOn(el){ act(el, 'market_link_set', {p_id:el.dataset.id, p_on:!!el.dataset.v}); },
  delLink(el){ act(el, 'market_link_delete', {p_id:el.dataset.id}); },
  delCost(el){ act(el, 'market_cost_delete', {p_id:+el.dataset.id}); },
  async wd(el){ el.disabled = true; try{ await call('market_withdraw', {p_offer:el.dataset.id, p_off:!!el.dataset.v}); await load(); }catch(e){ el.disabled = false; oops(e); } },
  ticket(el){ openTicket(el.dataset.id); }
};
document.addEventListener('click', e => { const el = e.target.closest('[data-a]'); if(el && e.target.closest('[data-stop]') && !el.closest('[data-stop]')) return; if(el && ACT[el.dataset.a]) ACT[el.dataset.a](el, e); });
document.addEventListener('input', e => { if(e.target.id === 'q'){ S.q = e.target.value; paint(); } });
document.addEventListener('change', e => {
  const x = e.target;
  if(x.dataset.sort != null){ S.sort = x.value; paint(); } else if(x.dataset.as != null) show(x.value);
  else if(x.dataset.sst){ const s = S.mine.sales.find(y => y.id === x.dataset.sst); s.status = x.value; storeSale(s); paint(); if(s.status === 'gewonnen' && !s.value) askValue(s); }
  else if(x.dataset.pmin != null){ S.me.push_min = +x.value; call('market_push_min', {p_min:+x.value}).then(() => toast('Gespeichert'), oops); }
  else if(x.dataset.rule){ const k = x.dataset.rule; call('market_settings_save', {p:{[k]:x.type === 'checkbox' ? x.checked : +x.value}}).then(() => load()).then(() => toast('Gespeichert'), e => { oops(e); load().catch(() => {}); }); }
});
/* Tabellenzeilen auch per Tastatur */
new MutationObserver(() => $$('tr[data-a]:not([tabindex])').forEach(t => { t.tabIndex = 0; })).observe($('#app'), {childList:true, subtree:true});
document.addEventListener('keydown', e => { if(e.key === 'Enter' && e.target.matches('tr[data-a]')) ACT[e.target.dataset.a](e.target); });
/* ---------- Öffentliche Vorschau (taptell.de/leads/<link>): keine Anmeldung, keine Kontaktdaten ---------- */
const TOKEN = window.TTL_DEMO ? new URLSearchParams(location.search).get('v') : (/^\/leads\/([a-z0-9-]+)\/?$/.exec(location.pathname) || [])[1];
const OKTEXT = 'Ich bin einverstanden, dass TapTell meine Angaben speichert, um mich wegen des Zugangs zu TapTell Leads zu kontaktieren. Widerruf jederzeit per E-Mail. Mehr in der ';
async function startPreview(){
  let seenIt = false; try{ seenIt = !!sessionStorage.getItem('ttl-' + TOKEN); sessionStorage.setItem('ttl-' + TOKEN, '1'); }catch(e){}
  try{ S.pv = await call('market_preview', {p_token:TOKEN, p_count:!seenIt}); }catch(e){ return gate('<h2>Gerade nicht erreichbar</h2><p class="lsub">Bitte versuche es gleich noch einmal.</p>'); }
  if(!S.pv) return gate('<h2>Link nicht mehr aktiv</h2><p class="lsub">Frag deinen Ansprechpartner bei TapTell nach einem neuen Link.</p>');
  preview(true);
}
function preview(first){
  const v = S.pv, dark = document.documentElement.dataset.theme === 'dark', when = d => { const n = Math.round((Date.parse(ymd(Date.now())) - Date.parse(d)) / 864e5); return n < 1 ? 'heute' : n < 2 ? 'gestern' : 'vor ' + n + ' Tagen'; };
  const head = '<header class="pvh">' + (neu() ? '<span class="ttk">' + SYM + '</span>' : '<img class="lg-l" src="' + LOGO + '" alt="TapTell"><img class="lg-d" src="' + LOGOW + '" alt="" aria-hidden="true">') + '<small>Leads</small><span></span><button class="btn ghost sm ic" data-a="theme" title="Hell oder dunkel" aria-label="Hell oder dunkel">' + I(dark ? 'sun' : 'moon', 16) + '</button><a class="btn sm" href="/leads">Anmelden</a></header>';
  const note = v.admin ? '<div class="callout hrv" style="margin-bottom:18px">' + I('eye', 15) + '<div>Nur du siehst hier auch Beispielleads und nicht freigegebene Funnels. ' + (v.real >= 5 ? 'Betriebe sehen ' + v.real + ' echte Leads.' : 'Betriebe sehen im Moment keine Einzelheiten, weil es erst ' + v.real + ' von mindestens 5 echten Leads gibt.') + '</div></div>' : '';
  const sent = S.sent ? '<div class="callout hrv pvok" role="status">' + I('check', 15) + '<div><b>Danke, deine Anfrage ist da.</b> Wir melden uns bei dir.</div></div>' : '';
  const title = '<div class="pvt hrv"><h1>Anfragen aus deiner Region</h1><p>' + esc((v.branch || 'Alle Branchen') + ' · ' + areaOf(v.zips)) + '</p></div>';
  const body = v.few ? '<div class="card hrv">' + empty('bell', 'Hier kommen bald Anfragen', 'Wir sammeln gerade die ersten für dein Gebiet. Wir sagen dir Bescheid, sobald es losgeht.', S.sent ? '' : '<button class="btn pri" style="margin-top:12px" data-a="join" data-v="few">Sag mir Bescheid</button>') + '</div>'
    : '<section class="hks">' + card('hi', 'brand', 'inbox', 'Im Angebot', v.open, 'jetzt verfügbar', num(v.open)) + card('', 'sky', 'calendar', 'In 30 Tagen', v.month, 'eingegangene Anfragen', num(v.month)) + card('', 'mint', 'star', 'Ø Score', v.score, 'Qualität der Daten bis 100', num(v.score)) + card('', 'apri', 'wallet', 'Preis pro Lead', 'ab ' + eur(v.from), 'du zahlst nur, was du freischaltest') + '</section>'
      + '<div class="card ctl hrv">' + table([['Anfrage'], ['Angaben', 'hm cans'], ['Kontakt', 'hm'], ['Preis', 'pr']], v.offers.map(o => '<tr data-a="join"><td><div class="hwho">' + ring(o.score) + '<div><b>' + esc(o.branch) + '</b><small>' + esc(place(o.zip)) + ' · ' + when(o.day) + '</small>' + evHtml(o) + '<span class="wm">' + ways(o) + '</span></div></div></td><td class="hm cans"><span class="csum two">' + o.preview.map(x => esc(x.value)).join(' · ') + '</span></td><td class="hm">' + ways(o) + '</td><td class="pr"><div class="mprice"><span><b>' + eur(o.price) + '</b><small>' + slots(o) + '</small></span><button class="btn pri sm" data-a="join" aria-label="' + esc(o.branch + ', ' + place(o.zip)) + ' freischalten">Freischalten</button></div></td></tr>')) + (v.open > v.offers.length ? '<div class="pvm">und ' + (v.open - v.offers.length) + ' weitere mit deinem Zugang</div>' : '') + '</div>'
      + '<section class="pvs hrv">' + [['star', 'Anfrage aussuchen', 'Score, Region und Angaben siehst du vor dem Kauf.'], ['lock', 'Freischalten', 'Danach hast du Name und Kontaktdaten. Ohne Abo.'], ['undo', v.guarantee ? 'Niemand erreicht?' : 'Falsche Daten?', v.guarantee ? 'Nach ' + v.guarantee + ' Anrufen' + (v.guarantee_mail ? ' oder, ohne Nummer, 2 Mails' : '') + ' ohne Erfolg bekommst du dein Guthaben zurück. Falsche Daten erstatten wir ebenfalls.' : 'Innerhalb von 3 Tagen reklamieren, berechtigte Fälle erstatten wir.']].map(x => '<div><span class="hic t-brand">' + I(x[0], 20) + '</span><b>' + x[1] + '</b><p>' + x[2] + '</p></div>').join('') + '</section>'
      + (S.sent ? '' : '<div class="pvc hrv"><button class="btn mgo" data-a="join">Zugang anfragen</button></div>');
  $('#app').innerHTML = '<div class="pv">' + head + '<main class="page v3 cts">' + note + sent + title + body + '</main><footer class="pvf"><a href="/impressum">Impressum</a><a href="/datenschutz">Datenschutz</a></footer></div>';
  mount($('.pv .page'), first);
}
function join(few){
  if(S.sent) return toast('Deine Anfrage ist schon bei uns');
  const f = (id, l, t, ac, opt) => '<div class="fld"><label for="' + id + '">' + l + (opt ? ' (optional)' : '') + '</label><input class="inp" id="' + id + '" type="' + t + '" autocomplete="' + ac + '" maxlength="120"></div>';
  dialog({title:few ? 'Bescheid bekommen' : 'Zugang anfragen', sub:few ? 'Wir melden uns, sobald es passende Anfragen gibt.' : 'Wir richten deinen Zugang ein und melden uns bei dir. Die Anfrage kostet nichts.', ok:'Absenden',
    body:'<div class="row2">' + f('jc', 'Betrieb', 'text', 'organization') + f('jn', 'Dein Name', 'text', 'name') + '</div><div class="row2">' + f('je', 'E-Mail', 'email', 'email') + f('jp', 'Telefon', 'tel', 'tel', true) + '</div><input class="pvx" id="jw" tabindex="-1" autocomplete="off" aria-hidden="true"><label class="pvk"><input type="checkbox" id="jo"><span>' + OKTEXT + '<a href="/datenschutz" target="_blank" rel="noopener">Datenschutzerklärung</a>.</span></label><div class="lerr" role="alert"></div>',
    run:async bg => {
      const v = id => $('#' + id, bg).value.trim(), no = (m, id) => { $('.lerr', bg).textContent = m; $('#' + id, bg).focus(); return false; };
      if(v('jc').length < 2) return no('Bitte gib deinen Betrieb an.', 'jc'); if(v('jn').length < 2) return no('Bitte gib deinen Namen an.', 'jn');
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('je'))) return no('Bitte gib eine gültige E-Mail an.', 'je'); if(!$('#jo', bg).checked) return no('Bitte stimme der Kontaktaufnahme zu.', 'jo');
      const F = (key, label, value, inputType) => ({key, label, value, type:'input', inputType}), at = new Date().toISOString();
      if(!v('jw')) await call('submit_lead', {p_slug:'demo-anfrage', p_lead:{name:v('jn'), email:v('je'), phone:v('jp'), total:0, source:'taptell.de/leads', market_link:TOKEN, consent:{contact:true, at, text:OKTEXT + 'Datenschutzerklärung.'},
        fields:[F('name', 'Name', v('jn')), F('betrieb', 'Betrieb', v('jc')), F('email', 'E-Mail', v('je'), 'email')].concat(v('jp') ? [F('telefon', 'Telefon', v('jp'), 'tel')] : [], [F('interesse', 'Interesse', few ? 'TapTell Leads: Bescheid geben, sobald es Anfragen gibt' : 'TapTell Leads: Zugang zum Marktplatz'), F('gebiet', 'Vorschau-Link', (S.pv.branch || 'Alle Branchen') + ', ' + areaOf(S.pv.zips))])}});
      S.sent = true; preview(); scrollTo({top:0, behavior:CALM.matches ? 'auto' : 'smooth'});
    }});
  $('.mbg #jc').focus();
}

(async () => {
  if(window.TTL_DEMO){ call = window.TTL_DEMO; return TOKEN ? startPreview() : start(); }
  const c = window.FS_CONFIG || {}; sb = window.supabase.createClient(c.supabaseUrl, c.supabaseAnonKey);
  call = async (n, a) => { const r = await sb.rpc(n, a); if(r.error) throw new Error(r.error.message); return r.data; };
  if(TOKEN){ await sb.auth.getSession(); return startPreview(); }
  const s = await sb.auth.getSession(); s.data && s.data.session ? start() : login();
})();
