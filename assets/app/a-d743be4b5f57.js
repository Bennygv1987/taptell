(function(){
"use strict";
var uid = function(){ return Math.random().toString(36).slice(2,10); };
var clone = function(o){ return JSON.parse(JSON.stringify(o)); };

var THEME_BASE = {primary:'#4b4bf0',primaryText:'#ffffff',bg:'#ffffff',surface:'#f4f5f8',text:'#0f1117',muted:'#6b7080',font:'Inter',headingFont:'Inter',radius:14,btnRadius:12,progress:'bar',animation:'slide',logoText:'',logoImg:'',bgImage:'',overlay:'rgba(0,0,0,0.35)',footer:'',backButton:true,nextLabel:'Weiter',scale:100,headingWeight:700,headingLs:-2,headingUpper:false,lineHeight:1.55,btnVariant:'filled',btnPad:16,btnWeight:600,btnUpper:false,stickyCta:false,inputStyle:'outline',optStyle:'filled',pad:20,logoAlign:'center',progressTop:false,bgGrad:false,bg2:'#eef0ff',bgAngle:180,customCss:''};
var THEMES = {
  clean:   {name:'Clean',   primary:'#4b4bf0',bg:'#ffffff',surface:'#f4f5f8',text:'#0f1117',muted:'#6b7080',font:'Inter',headingFont:'Inter',radius:14,btnRadius:12},
  midnight:{name:'Midnight',primary:'#8b8cff',primaryText:'#0b0c12',bg:'#0b0c12',surface:'#181a26',text:'#f3f4f8',muted:'#9aa0b4',font:'Geist',headingFont:'Geist',radius:16,btnRadius:14},
  forest:  {name:'Forest',  primary:'#2f6b4f',bg:'#f7f5ef',surface:'#ebe8dc',text:'#1d2a22',muted:'#66705f',font:'DM Sans',headingFont:'Fraunces',radius:12,btnRadius:40},
  sunset:  {name:'Sunset',  primary:'#ff5a36',bg:'#fffaf6',surface:'#fbeee6',text:'#22140f',muted:'#8a6e62',font:'Plus Jakarta Sans',headingFont:'Plus Jakarta Sans',radius:18,btnRadius:16},
  mono:    {name:'Mono',    primary:'#111111',bg:'#ffffff',surface:'#f2f2f2',text:'#111111',muted:'#707070',font:'Space Grotesk',headingFont:'Space Grotesk',radius:6,btnRadius:6,progress:'steps'},
  ocean:   {name:'Ocean',   primary:'#0b84ff',bg:'#f4f9ff',surface:'#e5effb',text:'#0a1b2e',muted:'#5f7189',font:'Manrope',headingFont:'Manrope',radius:16,btnRadius:14},
  luxe:    {name:'Luxe',    primary:'#c19a5b',primaryText:'#141210',bg:'#141210',surface:'#221f1b',text:'#f5efe6',muted:'#a99f90',font:'Figtree',headingFont:'Playfair Display',radius:4,btnRadius:2},
  candy:   {name:'Candy',   primary:'#e0338a',bg:'#fff5fa',surface:'#fde6f1',text:'#2b0f1d',muted:'#93617a',font:'Outfit',headingFont:'Outfit',radius:20,btnRadius:40},
  solar:   {name:'Solar',   primary:'#f4b400',primaryText:'#1a1400',bg:'#ffffff',surface:'#fff6da',text:'#1a1400',muted:'#7a6f50',font:'Sora',headingFont:'Sora',radius:14,btnRadius:12}
};
var theme = function(key, extra){ var t = Object.assign({}, THEME_BASE, THEMES[key] || {}, extra || {}); delete t.name; return t; };

function art(emoji, c1, c2){
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+c1+'"/><stop offset="1" stop-color="'+c2+'"/></linearGradient></defs><rect width="800" height="600" fill="url(#g)"/><circle cx="660" cy="110" r="190" fill="#fff" opacity=".13"/><circle cx="110" cy="560" r="230" fill="#fff" opacity=".09"/><text x="400" y="330" font-size="230" text-anchor="middle" dominant-baseline="middle">'+emoji+'</text></svg>';
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

/* ---------- block catalogue ---------- */
var O = function(label, icon, extra){ return Object.assign({id:uid(), label:label, icon:icon||''}, extra||{}); };
var DEF = {
  heading:     function(){ return {text:'Deine Überschrift', level:1}; },
  text:        function(){ return {text:'Beschreibe hier kurz, worum es geht und was der Nutzer davon hat.'}; },
  badge:       function(){ return {text:'✨ Kostenlos & unverbindlich', align:'center'}; },
  image:       function(){ return {src:'', radius:14, height:200, alt:''}; },
  compare:     function(){ return {before:'https://images.unsplash.com/photo-1710579682386-aeff3f831b7d?auto=format&fit=crop&w=900&q=75', after:'https://images.unsplash.com/photo-1787491581115-1d9a0e9f11ec?auto=format&fit=crop&w=900&q=75', labelBefore:'Vorher', labelAfter:'Nachher', start:50, ratio:'4:3', radius:14}; },
  video:       function(){ return {url:'', radius:14}; },
  lottie:      function(){ return {src:'', json:'', size:160, speed:1, loop:true, align:'center'}; },
  list:        function(){ return {items:['Erster Vorteil','Zweiter Vorteil','Dritter Vorteil'], icon:'check'}; },
  testimonial: function(){ return {quote:'„Super Beratung, schnelle Umsetzung – absolut empfehlenswert!“', name:'Julia Schneider', role:'Kundin aus Düsseldorf', stars:5, img:''}; },
  trust:       function(){ return {items:['⭐ 4,9 bei Google','✓ 500+ Kunden','🔒 DSGVO-konform'], align:'center'}; },
  reviews:     function(){ return {score:4.9, count:127, source:'Google', variant:'', align:'center'}; },
  voices:      function(){ return {title:'Das sagen unsere Kunden', view:'swipe', logo:'', items:[{quote:'Hier steht eine echte Kundenstimme. Kopiere sie zum Beispiel aus deinen Google-Bewertungen.', name:'Vorname N.', role:'Ort oder Projekt', stars:5, img:''},{quote:'Hier steht eine zweite echte Kundenstimme. Zwei bis drei Sätze reichen.', name:'Vorname N.', role:'Ort oder Projekt', stars:5, img:''},{quote:'Hier steht eine dritte echte Kundenstimme.', name:'Vorname N.', role:'Ort oder Projekt', stars:5, img:''}]}; },
  seals:       function(){ return {title:'', view:'grid', items:[{icon:'check', t:'Unverbindlich', s:'Anfrage ohne Verpflichtung', img:''},{icon:'shield', t:'Daten geschützt', s:'Verschlüsselt übertragen', img:''},{icon:'user', t:'Persönliche Beratung', s:'Fester Ansprechpartner', img:''},{icon:'star', t:'Dein Vorteil', s:'Kurz erklärt', img:''}]}; },
  person:      function(){ return {img:'', name:'Vorname Nachname', role:'Dein Ansprechpartner', text:'Ich schaue mir deine Anfrage persönlich an und melde mich bei dir.', reply:'', phone:'', wa:'', mail:''}; },
  facts:       function(){ return {view:'', items:[{v:'25+', l:'Jahre Erfahrung'},{v:'500+', l:'Projekte'},{v:'100 %', l:'aus eigener Hand'}]}; },
  avatars:     function(){ return {names:['Anna K.','Markus T.','Sabine L.','Jonas W.'], photos:[], text:'Über **200** zufriedene Kunden', stars:true, more:'', align:'center'}; },
  logos:       function(){ return {title:'Wir verbauen Qualität von', items:['Kährs','Osmo','Bauhaus','Hornbach','Remmers'], speed:28, gray:true}; },
  recap:       function(){ return {title:'Deine Auswahl', showImage:true, showPrice:true, totalLabel:'Geschätzter Preis', prefix:'', max:6}; },
  steps:       function(){ return {title:'So geht es weiter', items:['Anfrage eingegangen | Gerade eben','Persönlicher Rückruf | Innerhalb von 24 Stunden','Dein Angebot | Passend zu deiner Auswahl']}; },
  arrow:       function(){ return {text:'Hier klicken', style:'curve', textSide:'end', hand:true, size:80, rotate:180, flip:true, x:60, y:4, anim:'bounce', acolor:''}; },
  loader:      function(){ return {anim:'search', duration:3, size:120, texts:['Wir prüfen deine Angaben …','Wir vergleichen die Preise …','Gleich geschafft …'], showBar:true, align:'center'}; },
  faq:         function(){ return {items:[{q:'Ist das Angebot kostenlos?', a:'Ja, die Anfrage ist komplett kostenlos und unverbindlich.'},{q:'Wie schnell meldet ihr euch?', a:'In der Regel innerhalb von 24 Stunden an Werktagen.'}]}; },
  countdown:   function(){ return {minutes:15, label:'Dein Angebot ist reserviert für', align:'center'}; },
  lottery:     function(){ return {count:3, winRate:25, winPage:'', losePage:'', winText:'Gewinn!', loseText:'Niete', prefix:'GLUECK', codeKey:'gutscheincode', key:'gewinnspiel', label:'Gewinnspiel', once:true, hint:'Ein Los pro Person und Tag. Teilnahme kostenlos.'}; },
  coupon:      function(){ return {label:'Gutschein-Code', title:'Gutschein', value:'15 %', text:'auf deinen nächsten Einkauf', validDays:30, key:'gutscheincode', hint:'Zeig den Code einfach an der Kasse.'}; },
  choice:      function(){ return {question:'Deine Frage?', desc:'', key:'', layout:'list', multi:false, autoNext:true, required:true, showPrices:false, options:[O('Option A','👍'),O('Option B','✌️'),O('Option C','🙌')]}; },
  input:       function(){ return {label:'Dein Name', placeholder:'Max Mustermann', inputType:'text', key:'name', required:true}; },
  slider:      function(){ return {label:'Wie viel?', min:0, max:100, step:1, def:50, unit:'', key:'', isQuantity:false, align:'left'}; },
  rating:      function(){ return {label:'Wie zufrieden bist du?', max:5, style:'stars', key:'bewertung', required:true, autoNext:false, align:'center', minLabel:'', maxLabel:''}; },
  calendar:    function(){ return {label:'Wähle deinen Wunschtermin', days:30, offset:1, excludeDays:[0,6], slots:['09:00','10:30','12:00','14:00','15:30','17:00'], dur:'30 Min', where:'Telefon', key:'termin', required:true}; },
  upload:      function(){ return {label:'Foto hochladen', cta:'Datei auswählen', hint:'JPG, PNG oder PDF', accept:'image/*,.pdf', key:'upload', required:false}; },
  signature:   function(){ return {label:'Unterschrift', hint:'Hier mit dem Finger unterschreiben', key:'unterschrift', required:true}; },
  checkbox:    function(){ return {text:'Ich stimme der **Datenschutzerklärung** zu und möchte kontaktiert werden.', key:'einwilligung', required:true}; },
  button:      function(){ return {label:'Weiter', action:'next', target:'', url:'', variant:'', full:true, shadow:true, arrow:true, pulse:false, sub:''}; },
  summary:     function(){ return {title:'Deine Konfiguration', totalLabel:'Geschätzter Gesamtpreis', note:'Unverbindliche Schätzung inkl. MwSt.', showItems:true, compact:false, prefix:''}; },
  spacer:      function(){ return {height:24}; },
  box:         function(){ return {count:0, bxStyle:'sand', align:'center'}; },
  social:      function(){ return {instagram:'', facebook:'', whatsapp:'', size:40, align:'center'}; },
  divider:     function(){ return {mt:4, mb:20}; },
  cover:       function(){ return {src:'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1600&q=80', move:'in', fx:'grad', tone:'#14110d', strength:82, fxH:70, topIcon:'spark', quote:true, title:'Heute ist ein guter Tag\nfür etwas Neues', cvFf:'Fraunces', tSize:30, place:'bottom', align:'center', textAnim:'slide', b1:'Los geht\u2019s', b1Act:'next', b2:'', btnStyle:'glass', btnLay:'row', alt:''}; },
  aicon:       function(){ return {icon:'rocket', anim:'draw', loop:true, look:'soft', size:72, align:'center'}; },
  html:        function(){ return {code:'<div style="padding:16px;border-radius:12px;background:#f4f5f8;text-align:center">Eigener HTML-Code</div>'}; }
};

var LIB = [
  {id:'heading', type:'heading', n:'Überschrift', ic:'heading', g:'Inhalt'},
  {id:'text', type:'text', n:'Text', ic:'type', g:'Inhalt'},
  {id:'image', type:'image', n:'Bild', ic:'image', g:'Inhalt'},
  {id:'compare', type:'compare', n:'Vorher/Nachher', ic:'compare', g:'Inhalt'},
  {id:'video', type:'video', n:'Video', ic:'video', g:'Inhalt'},
  {id:'lottie', type:'lottie', n:'Animation', ic:'sparkles', g:'Inhalt'},
  {id:'arrow', type:'arrow', n:'Hinweis-Pfeil', ic:'arrowHint', g:'Inhalt'},
  {id:'badge', type:'badge', n:'Badge', ic:'badge', g:'Inhalt'},
  {id:'list', type:'list', n:'Liste', ic:'list', g:'Inhalt'},
  {id:'choice', type:'choice', n:'Auswahl', ic:'choice', g:'Fragen'},
  {id:'multi', type:'choice', n:'Mehrfach', ic:'checks', g:'Fragen', over:{question:'Was trifft zu? (Mehrfachauswahl)', multi:true, autoNext:false}},
  {id:'cards', type:'choice', n:'Kacheln', ic:'grid', g:'Fragen', over:{layout:'grid'}},
  {id:'imgchoice', type:'choice', n:'Bildauswahl', ic:'images', g:'Fragen', over:{layout:'image'}},
  {id:'input', type:'input', n:'Textfeld', ic:'cursor', g:'Fragen'},
  {id:'email', type:'input', n:'E-Mail', ic:'mail', g:'Fragen', over:{label:'E-Mail-Adresse', placeholder:'max@beispiel.de', inputType:'email', key:'email'}},
  {id:'phone', type:'input', n:'Telefon', ic:'tel', g:'Fragen', over:{label:'Telefonnummer', placeholder:'+49 170 1234567', inputType:'tel', key:'telefon'}},
  {id:'optfeld', type:'input', n:'Optionales Feld', ic:'plus', g:'Fragen', over:{label:'Telefonnummer', placeholder:'Deine Telefonnummer', inputType:'tel', key:'telefon', required:false, fold:true, foldText:'Telefonnummer hinzufügen', foldHint:'optional'}},
  {id:'textarea', type:'input', n:'Freitext', ic:'align', g:'Fragen', over:{label:'Deine Nachricht', placeholder:'Erzähl uns mehr …', inputType:'textarea', key:'nachricht', required:false}},
  {id:'slider', type:'slider', n:'Schieberegler', ic:'sliders', g:'Fragen'},
  {id:'rating', type:'rating', n:'Sterne', ic:'star', g:'Fragen'},
  {id:'smiley', type:'rating', n:'Smiley-Skala', ic:'star', g:'Fragen', over:{label:'Wie zufrieden bist du?', style:'emoji', max:5, key:'zufriedenheit', autoNext:true, align:'center', minLabel:'nicht so gut', maxLabel:'mega zufrieden'}},
  {id:'smslider', type:'rating', n:'Smiley-Slider', ic:'sliders', g:'Fragen', over:{label:'Wie zufrieden bist du?', style:'slider', max:10, key:'zufriedenheit', align:'center', minLabel:'gar nicht', maxLabel:'total'}},
  {id:'smpill', type:'rating', n:'Smiley-Pille', ic:'sliders', g:'Fragen', over:{label:'Wie zufrieden bist du?', style:'pill', max:5, key:'zufriedenheit', align:'center'}},
  {id:'nps', type:'rating', n:'NPS-Skala', ic:'gauge', g:'Fragen', over:{label:'Wie wahrscheinlich empfiehlst du uns weiter?', style:'nps', key:'nps', align:'left'}},
  {id:'calendar', type:'calendar', n:'Terminwahl', ic:'calendar', g:'Fragen'},
  {id:'upload', type:'upload', n:'Datei-Upload', ic:'upload', g:'Fragen'},
  {id:'signature', type:'signature', n:'Unterschrift', ic:'pen', g:'Fragen'},
  {id:'checkbox', type:'checkbox', n:'Einwilligung', ic:'checkbox', g:'Fragen'},
  {id:'button', type:'button', n:'Button', ic:'pointer', g:'Aktion & Preis'},
  {id:'submit', type:'button', n:'Absenden', ic:'send', g:'Aktion & Preis', over:{label:'Jetzt absenden', action:'submit'}},
  {id:'summary', type:'summary', n:'Preisübersicht', ic:'receipt', g:'Aktion & Preis'},
  {id:'liveprice', type:'summary', n:'Live-Preis', ic:'tag', g:'Aktion & Preis', over:{compact:true, title:'Geschätzter Preis', prefix:'ab', note:''}},
  {id:'testimonial', type:'testimonial', n:'Bewertung', ic:'quote', g:'Vertrauen'},
  {id:'voices', type:'voices', n:'Kundenstimmen', ic:'msg', g:'Vertrauen'},
  {id:'greviews', type:'reviews', n:'Google-Sterne', ic:'star', g:'Vertrauen', over:{logo:'google', rcMode:'none', count:'', score:5}},
  {id:'seals', type:'seals', n:'Garantien & Siegel', ic:'shield', g:'Vertrauen'},
  {id:'person', type:'person', n:'Ansprechpartner', ic:'user', g:'Vertrauen'},
  {id:'facts', type:'facts', n:'Zahlen & Fakten', ic:'gauge', g:'Vertrauen'},
  {id:'trust', type:'trust', n:'Trust-Badges', ic:'shield', g:'Vertrauen'},
  {id:'reviews', type:'reviews', n:'Bewertungs-Abzeichen', ic:'star', g:'Vertrauen'},
  {id:'avatars', type:'avatars', n:'Kundenstapel', ic:'users', g:'Vertrauen'},
  {id:'logos', type:'logos', n:'Logo-Leiste', ic:'layers', g:'Vertrauen'},
  {id:'recap', type:'recap', n:'Auswahl-Karte', ic:'receipt', g:'Aktion & Preis'},
  {id:'steps', type:'steps', n:'Zeitleiste', ic:'list', g:'Aktion & Preis'},
  {id:'loader', type:'loader', n:'Lade-Animation', ic:'refresh', g:'Aktion & Preis'},
  {id:'faces', type:'rating', n:'Smileys flach', ic:'star', g:'Fragen', over:{label:'Wie zufrieden bist du?', style:'faces', max:5, key:'zufriedenheit', autoNext:true, align:'center'}},
  {id:'faq', type:'faq', n:'FAQ', ic:'help', g:'Vertrauen'},
  {id:'countdown', type:'countdown', n:'Countdown', ic:'clock', g:'Vertrauen'},
  {id:'lottery', type:'lottery', n:'Glückslos', ic:'gift', g:'Vertrauen'},
  {id:'coupon', type:'coupon', n:'Gutschein', ic:'receipt', g:'Vertrauen'},
  {id:'box', type:'box', n:'Box', ic:'boxi', g:'Layout'},
  {id:'social', type:'social', n:'Social Media', ic:'share2', g:'Inhalt'},
  {id:'spacer', type:'spacer', n:'Abstand', ic:'space', g:'Layout'},
  {id:'divider', type:'divider', n:'Trennlinie', ic:'minus', g:'Layout'},
  {id:'html', type:'html', n:'HTML / Code', ic:'code', g:'Layout'},
  {id:'cover', type:'cover', n:'Titelbild', ic:'image', g:'Beta'},
  {id:'aicon', type:'aicon', n:'Animiertes Icon', ic:'sparkles', g:'Beta'}
];

var B = function(type, props){ return {id:uid(), type:type, props:Object.assign(DEF[type](), props||{})}; };
var P = function(name, blocks, extra){ return Object.assign({id:uid(), name:name, blocks:blocks}, extra||{}); };
var fromLib = function(libId){ var l = LIB.filter(function(x){return x.id===libId;})[0]; var b = B(l.type, clone(l.over||{})); if(b.props.options) b.props.options.forEach(function(o){ o.id = uid(); }); return b; };

var SECTIONS = [
  {id:'s-contact', n:'Kontaktformular', ic:'user', make:function(){ return [B('heading',{text:'Fast geschafft! Wohin dürfen wir dein Angebot senden?', level:2}), B('input',{label:'Vor- und Nachname', placeholder:'Max Mustermann', key:'name', icon:'user'}), B('input',{label:'E-Mail-Adresse', placeholder:'max@beispiel.de', inputType:'email', key:'email'}), B('input',{label:'Telefonnummer', placeholder:'+49 170 1234567', inputType:'tel', key:'telefon'}), B('checkbox',{}), B('button',{label:'Jetzt anfragen', action:'submit'})]; }},
  {id:'s-hero', n:'Hero / Start', ic:'sparkles', make:function(){ return [B('badge',{}), B('heading',{text:'Finde in 60 Sekunden das ==perfekte Angebot==', align:'center'}), B('text',{text:'Beantworte ein paar kurze Fragen und erhalte sofort eine persönliche Einschätzung.', align:'center'}), B('button',{label:'Jetzt starten', sub:'Dauert nur 60 Sekunden'}), B('trust',{})]; }},
  {id:'s-thanks', n:'Danke-Seite', ic:'check', make:function(){ return [B('heading',{text:'Vielen Dank, {{vorname}}! 🎉', align:'center'}), B('text',{text:'Wir haben deine Anfrage erhalten und melden uns innerhalb von 24 Stunden.', align:'center'}), B('list',{items:['Wir prüfen deine Angaben','Du erhältst dein persönliches Angebot','Gemeinsam besprechen wir die Details'], icon:'number'})]; }},
  {id:'s-thanks-trust', n:'Danke mit Vertrauen', ic:'shield', make:function(){ return [B('heading',{text:'Danke, deine Anfrage ist da!', align:'center'}), B('text',{text:'So geht es jetzt weiter:', align:'center'}), B('steps',{title:''}), B('person',{}), B('voices',{}), B('reviews',{logo:'google', rcMode:'none', count:'', score:5})]; }},
  {id:'s-loader', n:'Ladeseite', ic:'refresh', make:function(){ return [B('loader',{}), B('heading',{text:'Einen Moment …', level:2, align:'center', mb:6}), B('text',{text:'Der beste Preis wird gerade für dich gesucht.', align:'center'})]; }},
  {id:'s-book', n:'Terminbuchung', ic:'calendar', make:function(){ return [B('heading',{text:'Wann passt es dir am besten?', level:2}), B('calendar',{}), B('button',{label:'Termin auswählen'})]; }}
];

/* ---------- templates ---------- */
var CATS = ['Alle','Konfigurator','Leads','Termine','Recruiting','Feedback','Verkauf','Handwerk','Dienstleistung','Gesundheit','Gastro & Events'];

/* ---------- Moderne Vorlagen ----------
   Clean wie die Onepage-Importe: Inter, kleinere Schrift (scale 92 %), ruhige Neutraltöne,
   echte Fotos (Unsplash, frei für kommerzielle Nutzung), keine Emoji-Platzhalter. */
var U = function(id, w){ return 'https://images.unsplash.com/photo-' + id + '?auto=format&fit=crop&w=' + (w || 1200) + '&q=75'; };
var OK_IMG = '/assets/common/success.svg';
function modern(extra){
  return theme('clean', Object.assign({morph:true, font:'Inter', headingFont:'Inter', headingWeight:650, headingLs:-2, lineHeight:1.5, scale:92,
    radius:12, btnRadius:12, pad:22, bg:'#ffffff', surface:'#f4f4f5', text:'#111113', muted:'#6e6e73', btnWeight:600, btnPad:15,
    progress:'bar', progressTop:true, backButton:true, logoAlign:'center'}, extra || {}));
}
var hero = function(id, extra){ return B('image', Object.assign({src:U(id), ratio:'16:10', radius:16, mb:24, alt:''}, extra || {})); };
var done = function(title, text, more){ return [B('image', {src:OK_IMG, alt:'', height:100, fit:'contain', radius:0, mb:6}), B('heading', {text:title, align:'center', level:2, mb:8}), B('text', {text:text, align:'center'})].concat(more || []); };
var contact = function(title, sub, btn, extra){
  return [B('heading', {text:title, level:2, mb:sub ? 6 : 18}), sub ? B('text', {text:sub, mb:20}) : null,
    B('input', {label:'Vor- und Nachname', placeholder:'Max Mustermann', key:'name'}),
    B('input', {label:'E-Mail-Adresse', placeholder:'max@beispiel.de', inputType:'email', key:'email'}),
    B('input', {label:'Telefonnummer', placeholder:'+49 170 1234567', inputType:'tel', key:'telefon', required:false})]
    .concat(extra || []).concat([B('checkbox', {text:'Ich stimme der **Datenschutzerklärung** zu und möchte kontaktiert werden.', key:'einwilligung'}), B('button', {label:btn, action:'submit'})]).filter(Boolean);
};

function tTerrasse(){
  var mat = B('choice',{question:'Welches Material wünschst du dir?', key:'material', layout:'image', ratio:'4:3', showPrices:true, options:[
    O('WPC-Dielen','',{sub:'Pflegeleicht & splitterfrei', unitPrice:89, unitLabel:'m²', img:U('1790633419052-d8a074f04c48',600)}),
    O('Bangkirai','',{sub:'Edles Hartholz', unitPrice:119, unitLabel:'m²', img:U('1632359552106-2599db65f51c',600)}),
    O('Lärche','',{sub:'Natürlich & regional', unitPrice:79, unitLabel:'m²', img:U('1710579682386-aeff3f831b7d',600)}),
    O('Keramik','',{sub:'Modern & robust', unitPrice:139, unitLabel:'m²', img:U('1662557499709-a8d7ef6d7d5e',600)})]});
  var size = B('slider',{label:'', min:5, max:100, step:1, def:25, unit:'m²', key:'flaeche', isQuantity:true});
  var extras = B('choice',{question:'Welche Extras sollen dazu?', desc:'Mehrfachauswahl möglich', key:'extras', layout:'checklist', multi:true, autoNext:false, required:false, showPrices:true, options:[
    O('Alu-Unterkonstruktion','',{unitPrice:25, unitLabel:'m²'}), O('LED-Beleuchtung','',{price:890}), O('Treppe / Stufen','',{price:650}), O('Sichtschutz','',{price:1200}), O('Montage durch Fachbetrieb','',{unitPrice:35, unitLabel:'m²'})]});
  var when = B('choice',{question:'Wann soll es losgehen?', key:'zeitraum', options:[O('So schnell wie möglich'),O('In 1–3 Monaten'),O('In 3–6 Monaten'),O('Ich informiere mich nur')]});
  return {name:'Terrassen-Konfigurator', desc:'Material, Fläche & Extras wählen – mit Live-Preis und Angebotsanfrage.', cats:['Konfigurator','Leads','Handwerk'],
    theme:modern({primary:'#2f5d46', logoText:'Terrassenbau Muster'}), settings:{currency:'EUR', basePrice:0},
    pages:[
      P('Start',[hero('1787491581115-1d9a0e9f11ec'), B('badge',{text:'Preis in 60 Sekunden', align:'left'}), B('heading',{text:'Konfiguriere deine ==Traumterrasse==', level:1}), B('text',{text:'Wähle Material, Größe und Extras – und erhalte sofort eine unverbindliche Preisschätzung.', mb:22}), B('button',{label:'Jetzt konfigurieren', sub:'Kostenlos & unverbindlich'}), B('reviews',{score:4.9, count:127, source:'Google', align:'center'})]),
      P('Material',[mat]),
      P('Größe',[B('image',{src:U('1787491581115-1d9a0e9f11ec',900), ratio:'16:9', radius:14, alt:''}), B('heading',{text:'Wie groß soll deine Terrasse werden?', level:2}), B('text',{text:'Grobe Schätzung reicht – wir messen vor Ort genau aus.', mb:20}), size, B('spacer',{height:8}), B('summary',{compact:true, title:'Geschätzter Preis', prefix:'ab', note:''})]),
      P('Extras',[extras, B('summary',{compact:true, sticky:true, title:'Aktueller Preis', prefix:'', note:''})]),
      P('Zeitraum',[when]),
      P('Berechnung',[B('loader',{anim:'search', duration:3.2, texts:['Wir prüfen deine Auswahl …','Wir suchen den besten Preis …','Fast fertig …']}), B('heading',{text:'Einen Moment …', level:2, align:'center', mb:6}), B('text',{text:'Der beste Preis für deine Terrasse wird berechnet.', align:'center'})], {hideProgress:true, vcenter:true, allowBack:false}),
      P('Zusammenfassung',[B('heading',{text:'Deine Wunschterrasse', level:2}), B('summary',{}), B('button',{label:'Angebot anfordern'})]),
      P('Kontakt', contact('Wohin dürfen wir dein Angebot senden?', '', 'Angebot anfordern')),
      P('Danke', done('Danke, {{vorname|dir}}!', 'Deine Anfrage über **{{total}}** ist eingegangen. Wir melden uns innerhalb von 24 Stunden mit deinem Angebot.', [B('recap',{title:'Deine Wunschterrasse', mt:8, mb:22}), B('steps',{items:['Anfrage eingegangen | Gerade eben','Persönlicher Rückruf | Innerhalb von 24 Stunden','Kostenloses Aufmaß vor Ort | Zum Wunschtermin','Dein verbindliches Angebot | Passend zu deiner Auswahl']})]), {hideProgress:true, allowBack:false})
    ]};
}

function tSolar(){
  return {name:'Solar-Angebot', desc:'Hausart, Dach & Verbrauch abfragen – qualifizierte Solar-Leads.', cats:['Leads','Termine','Handwerk'],
    theme:modern({primary:'#0f6fd6', logoText:'SonnenPlus'}), settings:{currency:'EUR'},
    pages:[
      P('Start',[hero('1655300256486-4ec7251bf84e'), B('badge',{text:'Kostenloser Solar-Check', align:'left'}), B('heading',{text:'Wie viel kannst du mit Solar ==sparen==?'}), B('text',{text:'In 4 kurzen Schritten prüfen, ob sich eine Photovoltaik-Anlage für dein Haus lohnt.', mb:22}), B('button',{label:'Ersparnis berechnen', sub:'Dauert nur 60 Sekunden'})]),
      P('Hausart',[B('choice',{question:'Um welches Gebäude handelt es sich?', key:'hausart', layout:'image', ratio:'4:3', options:[O('Einfamilienhaus','',{img:U('1698345388734-93016ebbae35',600)}),O('Doppelhaushälfte','',{img:U('1780072493603-c8f8df59730a',600)}),O('Mehrfamilienhaus','',{img:U('1624204386084-dd8c05e32226',600)}),O('Gewerbe','',{img:U('1781919293919-693ee10fb06c',600)})]})]),
      P('Dach',[B('choice',{question:'Welche Dachform hast du?', key:'dachform', layout:'grid', options:[O('Satteldach'),O('Flachdach'),O('Pultdach'),O('Walmdach')]})]),
      P('Verbrauch',[B('heading',{text:'Wie hoch ist dein Stromverbrauch?', level:2}), B('text',{text:'Steht auf deiner Jahresabrechnung – eine Schätzung reicht.', mb:22}), B('slider',{label:'', min:1500, max:12000, step:250, def:4000, unit:'kWh/Jahr', key:'verbrauch'})]),
      P('Speicher',[B('choice',{question:'Interessierst du dich für einen Stromspeicher?', key:'speicher', options:[O('Ja, unbedingt'),O('Vielleicht'),O('Nein')]})]),
      P('PLZ',[B('heading',{text:'Wo befindet sich das Gebäude?', level:2}), B('input',{label:'Postleitzahl', placeholder:'41516', key:'plz', inputType:'number'})]),
      P('Kontakt', [B('badge',{text:'Deine Region wird beliefert', align:'left'})].concat(contact('Wohin dürfen wir deine Berechnung senden?', '', 'Berechnung anfordern'))),
      P('Danke', done('Perfekt, {{vorname|danke}}!', 'Ein Solar-Experte meldet sich innerhalb von 24 Stunden mit deiner persönlichen Berechnung.', [B('recap',{title:'Deine Angaben', mt:8, mb:22}), B('steps',{items:['Anfrage eingegangen | Gerade eben','Rückruf vom Solar-Experten | Innerhalb von 24 Stunden','Deine persönliche Berechnung | Mit Förderung und Ertrag']})]), {hideProgress:true, allowBack:false})
    ]};
}

function tImmo(){
  return {name:'Immobilienbewertung', desc:'Kostenlose Werteinschätzung als Lead-Magnet für Makler.', cats:['Leads'],
    theme:modern({primary:'#1d3a5f', logoText:'Immo Rheinland'}), settings:{currency:'EUR'},
    pages:[
      P('Start',[hero('1771366260867-7e07094579d7'), B('badge',{text:'Kostenlos in 2 Minuten', align:'left'}), B('heading',{text:'Was ist deine Immobilie ==wirklich wert==?'}), B('text',{text:'Kostenlose Wertermittlung auf Basis aktueller Marktdaten – unverbindlich und diskret.', mb:22}), B('button',{label:'Jetzt Wert ermitteln'}), B('testimonial',{quote:'„Schnell, transparent und am Ende sogar über dem erwarteten Preis verkauft.“', name:'Familie Becker', role:'Verkauf in Neuss', stars:5})]),
      P('Objektart',[B('choice',{question:'Was möchtest du bewerten lassen?', key:'objekt', layout:'image', ratio:'4:3', options:[O('Wohnung','',{img:U('1771287490603-fbf9b6211cc3',600)}),O('Haus','',{img:U('1698345388734-93016ebbae35',600)}),O('Grundstück','',{img:U('1773215023063-e662ea91a69c',600)}),O('Gewerbe','',{img:U('1781919293919-693ee10fb06c',600)})]})]),
      P('Fläche',[B('heading',{text:'Wie groß ist die Wohnfläche?', level:2, mb:24}), B('slider',{min:20, max:400, step:5, def:120, unit:'m²', key:'wohnflaeche'})]),
      P('Baujahr',[B('choice',{question:'Wann wurde die Immobilie gebaut?', key:'baujahr', options:[O('Vor 1950'),O('1950 – 1979'),O('1980 – 1999'),O('2000 – 2015'),O('Nach 2015')]})]),
      P('Zustand',[B('choice',{question:'Wie ist der Zustand?', key:'zustand', layout:'grid', options:[O('Neuwertig'),O('Gepflegt'),O('Renovierungsbedürftig'),O('Sanierungsbedürftig')]})]),
      P('Verkauf',[B('choice',{question:'Planst du einen Verkauf?', key:'verkauf', options:[O('Ja, in den nächsten 3 Monaten'),O('Ja, in 6–12 Monaten'),O('Nein, nur Interesse')]})]),
      P('Kontakt', contact('Wohin dürfen wir die Bewertung senden?', 'Deine Daten behandeln wir vertraulich.', 'Bewertung anfordern')),
      P('Danke', done('Danke, {{vorname|dir}}!', 'Deine Wertermittlung ist in Arbeit und kommt in Kürze per E-Mail.', [B('steps',{mt:12, items:['Angaben eingegangen | Gerade eben','Marktanalyse | Mit aktuellen Vergleichsdaten','Deine Wertermittlung | Per E-Mail, meist am selben Tag']})]), {hideProgress:true, allowBack:false})
    ]};
}

function tStrategy(){
  return {name:'Strategiegespräch', desc:'Video + Qualifizierung + Terminwahl – für Coaches & Agenturen.', cats:['Termine','Verkauf'],
    theme:modern({primary:'#111113', bg:'#ffffff', logoText:'Growth Lab'}), settings:{currency:'EUR'},
    pages:[
      P('Video',[B('badge',{text:'Kostenloses Video-Training', align:'center'}), B('heading',{text:'Wie wir Agenturen zu ==planbaren Neukunden== verhelfen', align:'center', level:2}), B('video',{url:'https://www.youtube.com/watch?v=dQw4w9WgXcQ'}), B('button',{label:'Kostenloses Erstgespräch sichern', sub:'Nur 4 Termine pro Woche'})]),
      P('Umsatz',[B('choice',{question:'Wie hoch ist dein aktueller Monatsumsatz?', key:'umsatz', options:[O('Unter 10.000 €','',{score:1}),O('10.000 – 30.000 €','',{score:2}),O('30.000 – 100.000 €','',{score:3}),O('Über 100.000 €','',{score:4})]})]),
      P('Herausforderung',[B('choice',{question:'Was ist aktuell deine größte Herausforderung?', desc:'Mehrfachauswahl möglich', key:'herausforderung', layout:'checklist', multi:true, autoNext:false, options:[O('Zu wenig Anfragen'),O('Unplanbarer Umsatz'),O('Keine Zeit für Vertrieb'),O('Team & Prozesse')]}), B('button',{label:'Weiter'})]),
      P('Termin',[B('heading',{text:'Wähle deinen Wunschtermin', level:2}), B('text',{text:'Kostenloses Erstgespräch – such dir einfach einen freien Termin aus.'}), B('calendar',{label:'', dur:'30 Min', where:'Zoom-Call'})]),
      P('Kontakt', contact('Fast geschafft!', 'Wohin dürfen wir die Einladung senden?', 'Termin verbindlich buchen')),
      P('Bestätigung', done('Termin bestätigt', 'Wir sehen uns am **{{termin}}**. Die Einladung kommt per E-Mail.', [B('faq',{items:[{q:'Wie bereite ich mich vor?', a:'Notiere dir deine wichtigsten Ziele für die nächsten 12 Monate.'},{q:'Kann ich den Termin verschieben?', a:'Ja, über den Link in deiner Bestätigungsmail.'}]})]), {hideProgress:true, allowBack:false})
    ]};
}

function tRecruiting(){
  return {name:'Express-Bewerbung', desc:'Bewerbung in 60 Sekunden – ohne Anschreiben und Lebenslauf.', cats:['Recruiting'],
    theme:modern({primary:'#e4572e', logoText:'Muster Haustechnik'}), settings:{currency:'EUR'},
    pages:[
      P('Job',[hero('1676210134188-4c05dd172f89'), B('badge',{text:'Neuss · Vollzeit · ab sofort', align:'left'}), B('heading',{text:'Anlagenmechaniker SHK (m/w/d) gesucht', level:2}), B('list',{items:['Übertarifliche Bezahlung + Weihnachtsgeld','Neuer Firmenwagen – auch privat','4-Tage-Woche möglich','Familiäres Team, feste Baustellen in der Region']}), B('button',{label:'In 60 Sekunden bewerben', sub:'Ohne Anschreiben & Lebenslauf'})]),
      P('Ausbildung',[B('choice',{question:'Hast du eine abgeschlossene Ausbildung im SHK-Bereich?', key:'ausbildung', options:[O('Ja'),O('Nein, aber Berufserfahrung'),O('Nein')]})]),
      P('Erfahrung',[B('choice',{question:'Wie viele Jahre Berufserfahrung hast du?', key:'erfahrung', layout:'grid', options:[O('0–2 Jahre'),O('3–5 Jahre'),O('6–10 Jahre'),O('10+ Jahre')]})]),
      P('Start',[B('choice',{question:'Wann könntest du starten?', key:'start', options:[O('Sofort'),O('In 1 Monat'),O('In 2–3 Monaten'),O('Später')]})]),
      P('Kontakt',[B('heading',{text:'Wie erreichen wir dich?', level:2}), B('input',{label:'Name', placeholder:'Max Mustermann', key:'name'}), B('input',{label:'Telefon / WhatsApp', inputType:'tel', key:'telefon', placeholder:'+49 170 1234567'}), B('input',{label:'E-Mail', inputType:'email', key:'email', placeholder:'max@beispiel.de', required:false}), B('checkbox',{text:'Ich stimme der **Datenschutzerklärung** zu.', key:'einwilligung'}), B('button',{label:'Bewerbung absenden', action:'submit'})]),
      P('Danke', done('Danke für deine Bewerbung, {{vorname|danke}}!', 'Wir melden uns innerhalb von 48 Stunden telefonisch bei dir.'), {hideProgress:true, allowBack:false})
    ]};
}

function tQuiz(){
  var res = function(name, title, img, text){ return P(name,[B('badge',{text:'Dein Ergebnis', align:'center'}), B('heading',{text:title, align:'center', level:2}), B('image',{src:U(img), ratio:'4:3', radius:16, mb:18}), B('text',{text:text, align:'center', mb:18}), B('button',{label:'Zum Produkt', action:'url', url:'https://example.com'})],{hideProgress:true}); };
  var r1 = res('Ergebnis: Kompakt', 'Die Kompakte', '1607273177127-47ec33b5be3f', 'Schnell, unkompliziert und platzsparend – perfekt für deinen Alltag.');
  var r2 = res('Ergebnis: Allrounder', 'Der Vollautomat', '1707241358597-bafcc8a8e73d', 'Vielfalt auf Knopfdruck – von Espresso bis Latte macchiato.');
  var r3 = res('Ergebnis: Barista', 'Die Siebträger-Maschine', '1776548736734-0654a4d8b7ec', 'Für echte Genießer, die volle Kontrolle über jede Tasse wollen.');
  var mail = P('E-Mail',[B('heading',{text:'Dein Ergebnis ist fertig', level:2, align:'center'}), B('text',{text:'Wohin dürfen wir dir deine Empfehlung und 10 % Gutschein senden?', align:'center', mb:18}), B('input',{label:'', placeholder:'Deine E-Mail-Adresse', inputType:'email', key:'email'}), B('checkbox',{text:'Ich möchte den Newsletter erhalten und stimme der **Datenschutzerklärung** zu.', key:'einwilligung'}), B('button',{label:'Ergebnis anzeigen'})]);
  mail.scoreRoutes = [{min:0, max:4, goto:r1.id},{min:5, max:7, goto:r2.id},{min:8, max:99, goto:r3.id}];
  return {name:'Produktfinder-Quiz', desc:'Punktebasiertes Quiz mit individuellen Ergebnisseiten.', cats:['Leads','Verkauf'],
    theme:modern({primary:'#6b3f24', logoText:'brewly'}), settings:{currency:'EUR'},
    pages:[
      P('Start',[hero('1760175445000-0e01e193d1cd'), B('heading',{text:'Welche Kaffeemaschine ==passt zu dir==?', align:'center'}), B('text',{text:'3 Fragen – 30 Sekunden – deine perfekte Empfehlung.', align:'center', mb:22}), B('button',{label:'Quiz starten'})]),
      P('Tassen',[B('choice',{question:'Wie viele Tassen trinkst du am Tag?', key:'tassen', layout:'grid', cols:3, options:[O('1','',{score:1}),O('2–3','',{score:2}),O('4+','',{score:3})]})]),
      P('Wichtig',[B('choice',{question:'Was ist dir am wichtigsten?', key:'prioritaet', options:[O('Geschwindigkeit','',{score:1}),O('Vielfalt','',{score:2}),O('Perfekter Geschmack','',{score:3})]})]),
      P('Budget',[B('choice',{question:'Wie hoch ist dein Budget?', key:'budget', options:[O('Bis 200 €','',{score:1}),O('200 – 600 €','',{score:2}),O('Über 600 €','',{score:3})]})]),
      mail, r1, r2, r3
    ]};
}

function tFeedback(){
  return {name:'Kundenfeedback', desc:'Sterne, NPS und Freitext – mit Weiterleitung zu Google bei 5 Sternen.', cats:['Feedback','Gesundheit'],
    theme:modern({primary:'#111113', logoText:'Salon Mia'}), settings:{currency:'EUR'},
    pages:[
      P('Bewertung',[hero('1600948836101-f9ffda59d250'), B('heading',{text:'Wie war dein Besuch bei uns?', align:'center', level:2}), B('text',{text:'Dein Feedback hilft uns, jeden Tag besser zu werden.', align:'center', mb:22}), B('rating',{label:'', autoNext:true, minLabel:'Schlecht', maxLabel:'Hervorragend'})]),
      P('NPS',[B('rating',{label:'Wie wahrscheinlich empfiehlst du uns weiter?', style:'nps', key:'nps', align:'left', required:true}), B('button',{label:'Weiter'})]),
      P('Freitext',[B('input',{label:'Was können wir besser machen?', inputType:'textarea', key:'feedback', placeholder:'Dein Feedback …', required:false}), B('input',{label:'Name (optional)', key:'name', required:false}), B('button',{label:'Feedback senden', action:'submit'})]),
      P('Danke', done('Danke für dein Feedback!', 'Hat es dir gefallen? Wir freuen uns sehr über eine Google-Bewertung.', [B('button',{label:'Auf Google bewerten', action:'url', url:'https://g.page/r/', icon:'google', iconLeft:true, mt:12})]), {hideProgress:true, allowBack:false})
    ]};
}

function tAbnahme(){
  return {name:'Montage-Abnahme', desc:'Digitales Abnahmeprotokoll mit Checkliste, Foto & Unterschrift.', cats:['Feedback','Handwerk'],
    theme:modern({primary:'#111113', logoText:'Abnahmeprotokoll'}), settings:{currency:'EUR'},
    pages:[
      P('Auftrag',[hero('1786204697642-328c597b6f05', {ratio:'21:9', mb:20}), B('heading',{text:'Montage-Abnahme', level:2}), B('text',{text:'Bitte gemeinsam mit dem Kunden ausfüllen.', mb:16}), B('input',{label:'Auftragsnummer', placeholder:'A-2026-0142', key:'auftrag'}), B('input',{label:'Name des Kunden', placeholder:'Max Mustermann', key:'name'}), B('input',{label:'Datum der Montage', inputType:'date', key:'datum'}), B('button',{label:'Weiter'})]),
      P('Checkliste',[B('choice',{question:'Folgende Punkte wurden geprüft:', key:'checkliste', layout:'checklist', multi:true, autoNext:false, required:true, options:[O('Montage vollständig'),O('Funktion getestet'),O('Baustelle gereinigt'),O('Einweisung erfolgt'),O('Unterlagen übergeben')]}), B('button',{label:'Weiter'})]),
      P('Zufriedenheit',[B('rating',{label:'Wie zufrieden ist der Kunde mit der Ausführung?'}), B('input',{label:'Festgestellte Mängel', inputType:'textarea', key:'maengel', placeholder:'Keine', required:false}), B('upload',{label:'Foto der Montage', key:'foto'}), B('button',{label:'Weiter'})]),
      P('Unterschrift',[B('heading',{text:'Abnahme bestätigen', level:2}), B('text',{text:'Hiermit bestätigt der Kunde die ordnungsgemäße Ausführung der Arbeiten.', mb:16}), B('signature',{label:'Unterschrift Kunde'}), B('checkbox',{text:'Ich bestätige die Richtigkeit der Angaben.', key:'bestaetigung'}), B('button',{label:'Abnahme abschließen', action:'submit'})]),
      P('Fertig', done('Abnahme gespeichert', 'Das Protokoll für Auftrag **{{auftrag}}** wurde übermittelt.'), {hideProgress:true, allowBack:false})
    ]};
}

function tFreebie(){
  return {name:'Lead-Magnet', desc:'Freebie / Checkliste gegen E-Mail – einfach & schnell.', cats:['Leads'],
    theme:modern({primary:'#8a6a3d', logoText:'Atelier Nord'}), settings:{currency:'EUR'},
    pages:[
      P('Freebie',[hero('1672627170267-fca17bb54156'), B('badge',{text:'Kostenlose PDF-Checkliste', align:'left'}), B('heading',{text:'Die 7 größten Fehler beim Hausbau'}), B('text',{text:'Was Bauherren am meisten Geld kostet – und wie du es vermeidest.', mb:16}), B('list',{items:['Versteckte Kosten erkennen','Den richtigen Partner finden','Zeitplan realistisch planen']}), B('input',{label:'', placeholder:'Deine E-Mail-Adresse', inputType:'email', key:'email'}), B('checkbox',{text:'Ich stimme der **Datenschutzerklärung** zu.', key:'einwilligung'}), B('button',{label:'Checkliste kostenlos erhalten', action:'submit'})]),
      P('Danke', done('Check dein Postfach', 'Die Checkliste ist auf dem Weg zu dir.'), {hideProgress:true, allowBack:false})
    ]};
}

function tMontage(){
  var A = '/assets/gehlen-feedback/';
  var start = P('Bewertung',[]), pos = P('Positiv',[]), neg = P('Negativ',[]), back = P('Rückmeldung',[]), cont = P('Kontakt',[]), thanks = P('Danke',[],{hideProgress:true, allowBack:false});
  var face = function(e, l, sc, g){ return O(l, e, {score:sc, goto:g}); };
  start.blocks = [
    B('badge',{text:'Es dauert nur 1 Minute', variant:'filled', align:'center', mb:22}),
    hero('1505798577917-a65157d3320a', {mb:26}),
    B('heading',{text:'Wie zufrieden waren Sie mit unserer __Montage__?', level:2, align:'center', mb:24}),
    B('choice',{question:'', key:'zufriedenheit', layout:'scale', faceStyle:'flat', autoNext:true, required:true, minLabel:'sehr schlecht', maxLabel:'sehr gut', options:[face('😥','Sehr schlecht',1,neg.id),face('🙁','Schlecht',2,neg.id),face('😐','Okay',3,neg.id),face('🙂','Gut',4,pos.id),face('😀','Sehr gut',5,pos.id)]})
  ];
  pos.blocks = [
    B('badge',{text:'Nur eine Frage', variant:'filled', align:'center', mb:18}),
    B('heading',{text:'Das freut uns sehr!\nWas hat Ihnen besonders gut gefallen?', level:2, align:'center', mb:24}),
    B('choice',{question:'', key:'positiv', layout:'checklist', multi:true, autoNext:false, required:true, options:[O('Tolle Beratung'),O('Montageteam vor Ort'),O('Sauberkeit der Baustelle'),O('Kommunikation & Terminplanung'),O('Sonstiges','',{sub:'Bitte geben Sie uns unten hierzu Details'})]}),
    B('input',{label:'', placeholder:'Könnten Sie uns kurz mehr dazu sagen?', inputType:'textarea', key:'details_positiv', required:false}),
    B('button',{label:'Anonym abschicken', action:'submit', target:thanks.id, variant:'gradient', btnBg:'#000000', icon:'plane', iconLeft:true})
  ];
  neg.blocks = [
    B('heading',{text:'Was lief nicht so gut?', level:1, align:'center', mb:8}),
    B('text',{text:'Konkretes Feedback ist sehr wichtig für uns, damit wir uns in diesen Bereichen verbessern können.', align:'center', mb:26}),
    B('choice',{question:'', key:'negativ', layout:'checklist', multi:true, autoNext:false, required:true, options:[O('Montagequalität'),O('Sauberkeit der Baustelle'),O('Kommunikation'),O('Terminverzug'),O('Funktion nicht wie erwartet'),O('Sonstiges','',{sub:'Bitte gehen Sie unten weiter darauf ein.'})]}),
    B('badge',{text:'Details zu Ihrem Anliegen', variant:'grey', upper:true, align:'center', mt:8, mb:6}),
    B('text',{text:'Dies ist optional, hilft uns aber enorm weiter', align:'center', mb:12}),
    B('input',{label:'', placeholder:'Bitte schildern Sie uns kurz, was passiert ist.', inputType:'textarea', key:'details_negativ', required:false}),
    B('button',{label:'Weiter geht\'s', icon:'arrow'})
  ];
  back.blocks = [
    B('badge',{text:'Nur noch 1 Schritt. Versprochen', variant:'filled', align:'center', mb:18}),
    B('heading',{text:'Wir würden das gerne wieder gut machen.', level:2, align:'center', mb:10}),
    B('text',{text:'Dürfen wir uns persönlich bei Ihnen melden und eine Lösung finden?', align:'center', mb:26}),
    B('choice',{question:'', key:'rueckmeldung', layout:'image', ratio:'4:3', options:[O('Ja, gerne!','',{img:A+'kontakt-ja.jpg', goto:cont.id}),O('Nein, das passt schon …','',{sub:'Ihr Feedback wird anonym abgesendet.', img:A+'kontakt-nein.png', pos:'75% 50%', goto:thanks.id})]})
  ];
  cont.blocks = [
    B('image',{src:A+'kontakt.jpg', alt:'', ratio:'2:1', radius:12, mb:24}),
    B('heading',{text:'Hinterlassen Sie uns bitte kurz Ihre Kontaktdaten und wir melden uns bei Ihnen.', level:2, align:'center', mb:10}),
    B('text',{text:'Ihre Daten werden **ausschließlich** zur Kontaktaufnahme bezüglich Ihres Feedbacks verwendet.', align:'center', mb:22}),
    B('input',{label:'', placeholder:'Vorname', key:'vorname', half:true, mb:12}),
    B('input',{label:'', placeholder:'Nachname', key:'nachname', half:true, mb:12, required:false}),
    B('input',{label:'', placeholder:'Ihre E-Mail-Adresse', inputType:'email', key:'email'}),
    B('checkbox',{text:'Ich stimme zu, dass wir Sie zu Ihrem Feedback per E-Mail kontaktieren dürfen.', key:'einwilligung'}),
    B('button',{label:'Mein Feedback absenden', action:'submit', target:thanks.id, variant:'gradient', btnBg:'#000000', icon:'plane', iconLeft:true})
  ];
  thanks.blocks = done('Vielen Dank für Ihr Feedback!', 'Ihre Rückmeldung hilft uns, jeden Tag ein Stück besser zu werden.');
  return {name:'Montage-Feedback', desc:'Emoji-Bewertung mit Verzweigung: positiv → Lob, negativ → Rückruf-Angebot.', cats:['Feedback','Handwerk'],
    theme:modern({primary:'#5b8c2a', logoText:'Ihr Logo', backButton:false}), settings:{currency:'EUR', address:'sie'}, pages:[start, pos, neg, back, cont, thanks]};
}

/* Massivholztisch-Konfigurator – 1:1-Nachbau des Onepage-Funnels von Holz Gehlen */
function tGehlen(){
  var A = '/assets/gehlen/';
  var img = function(n, extra){ return Object.assign({src:A+n, radius:16, ratio:'2:1', mb:40}, extra||{}); };
  var q = function(text, extra){ return B('heading',Object.assign({text:text, level:1, size:32, fw:500, align:'center', mb:80}, extra||{})); };
  var card = function(label, file, extra){ return O(label, '', Object.assign({img:A+file}, extra||{})); };
  var pill = function(text, extra){ return B('badge',Object.assign({text:text, variant:'filled', align:'center', scale:80, fw:400, mb:24}, extra||{})); };

  var pAussen = P('Aussengestell',[
    B('image',img('bild-gestell.jpg')),
    q('Welches Aussengestell gefällt Dir?', {fw:700, mb:56}),
    B('choice',{question:'', key:'aussengestell', layout:'image', ratio:'4:3', colsD:4, options:[
      card('Octo','aussengestell-octo.jpg',{sub:'Markant & stabil'}), card('X-Gestell','aussengestell-x-gestell.jpg',{sub:'Klassisch & kraftvoll', pos:'left top'}),
      card('U-Gestell','aussengestell-u-gestell.jpg',{sub:'Schlicht & modern'}), card('A-Gestell','aussengestell-a-gestell.jpg',{sub:'Offen & leicht'}),
      card('Trapez','aussengestell-trapez.jpg',{sub:'Elegant & geradlinig'}), card('Straight','gestell-aussengestell.jpg',{sub:'Schlicht & Zeitlos'})]})]);
  var pZentral = P('Zentralgestell',[
    B('image',img('bild-gestell.jpg')),
    q('Welches Zentralgestell gefällt Dir?', {fw:700, mb:56}),
    B('choice',{question:'', key:'zentralgestell', layout:'image', ratio:'1:1', colsD:4, options:[
      card('Spider','zentralgestell-spider.jpg',{sub:'Modern & markant'}), card('Mikado','zentralgestell-mikado.jpg',{sub:'Dynamisch & elegant', pos:'left top'}),
      card('Spider Six','zentralgestell-spider-six.jpg',{sub:'Kraftvoll & präsent'}), card('Thor','zentralgestell-thor.jpg',{sub:'Massiv & markant'}),
      card('V-Design','zentralgestell-v-design.jpg',{sub:'Leicht & modern'})]})]);
  var pMasse = P('Personen & Maße',[
    pill('NUR NOCH 1 SCHRITT. VERSPROCHEN'),
    B('image',img('bild-masse.jpg')),
    q('Wieviele Personen sollen am Tisch Platz finden?', {fw:700, mb:24}),
    B('choice',{question:'', key:'personen', layout:'checklist', autoNext:false, required:true, mb:36, options:[
      O('bis zu 4 Personen',''), O('6 Personen',''), O('8 Personen',''), O('10+ Personen',''), O('noch nicht sicher','')]}),
    pill('OPTIONAL', {variant:'grey', scale:96, mb:20}),
    B('heading',{text:'Falls du schon ein Wunschmaß hast, kannst du es hier ergänzen.', level:3, size:17.5, fw:700, align:'center', mb:20}),
    B('input',{label:'Länge', placeholder:'320mm', inputType:'number', key:'laenge', required:false, align:'center', mb:24}),
    B('input',{label:'Breite', placeholder:'130mm', inputType:'number', key:'breite', required:false, align:'center', mb:40}),
    B('button',{label:'Letzter Schritt', full:false, shadow:false, icon:'none', align:'center', mb:24})]);
  var pDanke = P('Finish',[
    B('image',{src:A+'bild-finish.png', radius:0, ratio:'auto', mb:24}),
    B('heading',{text:'💚', level:1, size:32, fw:500, align:'center', mb:12}),
    B('heading',{text:'Vielen Dank. Wir bereiten Dein Angebot vor und schicken es Dir zu!', level:2, size:22, fw:500, align:'center'})],{allowBack:false});
  var pKontakt = P('Kontakt',[
    pill('LETZTER SCHRITT', {scale:96}),
    q('An wen dürfen wir unser unverbindliches Angebot schicken?', {fw:700, mb:4}),
    B('text',{text:'🔒 Wir senden Dir niemals Spam zu. Versprochen!', align:'center', size:16, color:'#2b2a2b', mb:72}),
    B('input',{label:'Dein Vorname', placeholder:'Vorname', key:'vorname', required:false, half:true, mb:20}),
    B('input',{label:'Dein Nachname', placeholder:'Nachname', key:'nachname', required:false, half:true, mb:20}),
    B('input',{label:'Deine Email-Adresse', placeholder:'beispiel@gmx.de', inputType:'email', key:'email', required:true, mb:20}),
    pill('OPTIONAL', {variant:'grey', scale:96, mb:20}),
    B('input',{label:'Falls wir eine Rückfrage haben (optional)', placeholder:'Deine Telefonnummer', inputType:'tel', key:'telefon', required:false, align:'center', mb:28}),
    B('checkbox',{text:'Ich stimme den [Datenschutzbestimmungen zu](https://www.holz-gehlen.de/datenschutzerklaerung)', key:'datenschutz', required:true, mb:36}),
    B('button',{label:'Angebot anfordern', sub:'KOSTENLOS & UNVERBINDLICH', subIn:true, action:'next', variant:'gradient', btnBg:'#42423f', radiusOn:true, radius:8, icon:'check', iconLeft:true, mb:48}),
    B('testimonial',{quote:'', name:'Kai Gehlen', role:'Verkaufsleiter', stars:5, img:A+'kai-gehlen.png'})]);

  var pGestell = P('Gestell',[
    B('image',img('bild-gestell.jpg')),
    q('Welche Gestellart bevorzugst Du?', {fw:700, mb:56}),
    B('choice',{question:'', key:'gestell', layout:'image', ratio:'1:1', colsD:4, options:[
      card('Zentralgestell','gestell-zentralgestell.jpg',{pos:'center bottom', goto:pZentral.id}),
      card('Aussengestell','gestell-aussengestell.jpg',{pos:'right center', goto:pAussen.id})]})]);
  pAussen.next = pMasse.id;

  var css = [
    '.fp.prog-top .fp-top{padding-top:56px}',
    '.fp.prog-top .fp-prog{margin:0 0 43px;height:6px;background:rgba(43,42,43,.1)}',
    '.fp-body{padding-top:30px}',
    '.fp-h1,.fp-h2,.fp-h3{line-height:1.3}',
    '.fp-txt{font-size:20px;line-height:1.5;color:var(--tx)}',
    '.fp-txt strong{color:var(--p)}',
    '.fp-badge{border-radius:6px;padding:5px 12px;font-weight:inherit;letter-spacing:0}',
    '.fp-lbl .rq{display:none}',
    '.fp-badge.grey{background:#f2f2f2;color:var(--tx)}',
    '.fp-opts{gap:13px}',
    '.fp-opt{border:1px solid rgba(43,42,43,.08);font-size:13px;font-weight:400;line-height:1.45}',
    '.fp-opt:hover{border-color:rgba(43,42,43,.2);box-shadow:0 4px 14px -6px rgba(0,0,0,.18)}',
    '.fp-opt.sel{border-color:rgba(43,42,43,.35);background:var(--sf)}',
    '.fp-opts.image .fp-opt .lbl{padding:8px 12px 9px}',
    '.fp-opts.image .fp-opt .im{background-color:#fff}',
    '.fp-opts.image .fp-opt .chk{display:none}',
    '.fp-opt .sub{font-size:11px;margin-top:0;color:#6f6e6f}',
    '.fp-opts.checklist{gap:12px}',
    '.fp-opts.checklist .fp-opt{min-height:40px;padding:0 12px;font-size:13px;border:1px solid rgba(43,42,43,.08);background:var(--sf)}',
    '.fp-opts.checklist .fp-opt .chk{width:20px;height:20px;border-radius:50%;border:0;background:rgba(43,42,43,.1)}',
    '.fp-opts.checklist .fp-opt.sel{font-weight:600}',
    '.fp-opts.checklist .fp-opt.sel{border-color:rgba(43,42,43,.35);background:var(--sf)}',
    '.fp-opts.checklist .fp-opt.sel .chk{background:rgba(43,42,43,.3)}',
    '.fp-lbl{font-size:13px;font-weight:600;margin-bottom:8px}',
    '.fp-in{padding:10px 12px;font-size:13px;border:1px solid rgba(43,42,43,.15)}',
    '.fp-in[type=number]{padding:13px 14px;font-size:14px;-moz-appearance:textfield}',
    '.fp-in::-webkit-outer-spin-button,.fp-in::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}',
    '.fp-in:focus{box-shadow:0 0 0 3px rgba(170,197,32,.25)}',
    '.fp-iw .ii svg{display:none}',
    '.fp-iw:not(:has(input[type=tel])) .ii:not(:has(.ie)){display:none}', /* Standard-Icons aus, eigenes Emoji bleibt */
    '.fp-iw:not(:has(input[type=tel])) .ii:not(:has(.ie))+.fp-in{padding-left:12px}',
    '.fp-iw:has(input[type=tel]) .ii:not(:has(.ie))::before{content:"🇩🇪";font-size:20px}',
    '.fp-cb{font-size:15px;color:var(--tx);align-items:center}',
    '.fp-cb .box{width:22px;height:22px;border-radius:4px;border:1.5px solid rgba(43,42,43,.25)}',
    '.fp-btn{font-size:15px;min-height:56px;padding:7px 28px}',
    '.fp-btn.auto{width:auto}',
    '.fp-btn.two:not(.gradient) .sb{font-size:12px}',
    '.fp-btn.gradient{font-size:18px;padding:12px 24px;justify-content:center;gap:28px;min-height:97px}',
    '.fp-btn.gradient .tx{align-items:flex-start;text-align:left}',
    '.fp-btn.gradient .sb{font-size:14.4px;opacity:.9}',
    '.fp-btn.gradient svg{width:34px;height:34px;padding:7px;border-radius:5px;background:#5fb15a;stroke:#fff;stroke-width:3}',
    '.fp-testi{background:none;padding:0;display:grid;grid-template-columns:auto auto;justify-content:center;align-items:center;column-gap:40px;row-gap:2px}',
    '.fp-testi .st{grid-column:2;margin:0;color:#f5a623;font-size:16px}',
    '.fp-testi .au{display:contents}',
    '.fp-testi .av{grid-column:1;grid-row:1/span 2;width:72px;height:72px}',
    '.fp-testi .au>div:last-child{grid-column:2}',
    '.fp-testi .nm{font-size:16px;font-weight:700}',
    '.fp-testi .ro{font-size:13px;color:var(--tx)}',
    '@container (min-width:640px){.fp-body{max-width:599px}.fp .fp-top,.fp.wide .fp-body{max-width:1198px}.fp.prog-top .fp-top{padding-top:114px}.fp.prog-top .fp-prog{margin-bottom:34px}.fp-logo img{max-height:51px!important;max-width:none!important}}'
  ].join('\n');

  return {name:'Massivholztisch-Konfigurator', desc:'Tischform, Kante, Ölung & Gestell wählen – mit Verzweigung und Angebotsanfrage (Holz Gehlen).', cats:['Konfigurator','Leads'],
    theme:theme('clean',{primary:'#aac520', primaryText:'#ffffff', bg:'#ffffff', surface:'#f4f4f4', text:'#2b2a2b', muted:'#6f6e6f', font:'Inter Tight', headingFont:'Onest', radius:6, btnRadius:4,
      headingWeight:500, headingLs:0, lineHeight:1.5, logoImg:A+'logo.png', logoH:46, progress:'bar', progressTop:true, backButton:false, animation:'slide', pad:24, btnPad:7, btnWeight:600, customCss:css}),
    settings:{currency:'EUR', basePrice:0},
    pages:[
      P('Start',[
        pill('IN 1 MINUTE ZUM WUNSCHTISCH-ANGEBOT', {scale:96, fw:700, mb:39}),
        B('image',img('bild-start.jpg',{mb:41})),
        B('heading',{text:'Konfiguriere jetzt deinen individuellen Massivholztisch', level:1, size:32, fw:700, align:'center', mb:12}),
        B('text',{text:'...und erhalte ein **kostenloses & unverbindliches** Angebot von uns!', align:'center', mb:40}),
        B('button',{label:'Konfigurator starten', sub:'Es dauert nur 1 Minute', subIn:true, icon:'none', shadow:false})],{wide:true}),
      P('Form',[
        q('Welche Form soll dein Massivholztisch haben?'),
        B('choice',{question:'', key:'tischform', layout:'image', ratio:'1:1', colsD:4, options:[
          card('Eckig','form-eckig.jpg',{pos:'41% 57%'}), card('rund','form-rund.jpg'), card('oval','form-oval.jpg'), card('organisch','form-organisch.jpg')]})]),
      P('Kante',[
        q('Welche Kante passt zu Deinem Tisch?'),
        B('choice',{question:'', key:'kante', layout:'image', ratio:'1:1', colsD:4, options:[
          card('Naturbaumkante','auswahl-kante-naturbaumkante.jpg',{sub:'natürlich und lebendig'}), card('gerade Kante','auswahl-kante-gerade-kante.png',{sub:'klar und modern', pos:'37% 61%'}),
          card('Schweitzer Kante','auswahl-kante-schweitzer-kante.jpg',{sub:'Fein und elegant', pos:'41% 75%'}), card('noch offen','auswahl-kante-noch-offen.jpg',{sub:'Wir beraten Dich gerne'})]})]),
      P('Ölung',[
        q('Hast Du Dich schon für eine Ölung entschieden?', {size:28}),
        B('choice',{question:'', key:'oelung', layout:'image', ratio:'16:9', colsD:4, options:[
          card('Light Oak','oelung-light-oak.jpg'), card('Beton','oelung-beton.jpg',{pos:'37% 61%'}), card('Gekalte','oelung-gekalte.jpg',{pos:'41% 75%'}),
          card('Rustikal','oelung-rustikal.jpg'), card('Vintage Grey','oelung-vintage-grey.jpg'), card('Natura Roh','oelung-natura-roh.jpg'),
          card('Disel Grey','oelung-disel-grey.jpg'), card('Smoked','oelung-smoked.jpg'), card('Wenge','oelung-wenge.jpg'),
          card('Weiss','oelung-weiss.jpg'), card('Natura Natur','oelung-natura-natur.jpg'), card('Ich bin noch unsicher','auswahl-kante-noch-offen.jpg',{sub:'Wir beraten Dich gerne!'})]})]),
      pGestell, pAussen, pZentral, pMasse, pKontakt, pDanke]};
}

/* Feedback-Funnel Kölner Zoo – Nachbau des Onepage-Funnels mit Smiley-Weiterleitung und drei Endseiten */
/* ---------- Feedback-Funnels 1:1 aus Onepage (Kölner Zoo, Schwimmbad): gleicher Aufbau, eigene Texte, Antworten und Bilder ----------
   Feldnamen = Onepage-Slugs, Antwort-IDs = Onepage-_id, Seitennamen = Onepage-Schritttitel, opStep = Onepage-Schrittnummer.
   Damit erzeugt der Webhook im Onepage-Format dieselben Schlüssel (data.fieldsMap „Step N. Schritt -> Slug“). */
function tFeedbackOp(c){
  var A = c.assets, PRI = c.primary;
  var h = function(text, extra){ return B('heading', Object.assign({text:text, level:1, size:30, fw:700, align:'center', mb:10}, extra||{})); };
  var badge = function(text){ return B('badge', {text:text, variant:'filled', upper:true, align:'center', fw:700, scale:96, mb:28}); };
  var img = function(file, ratio, pos, extra){ return B('image', Object.assign({src:A+file, alt:'', radius:16, ratio:ratio, mb:36}, pos ? {pos:pos} : {}, extra||{})); };
  var heart = function(){ return B('heading', {text:'💚', level:1, size:30, fw:500, align:'center', mb:8}); };
  /* [Label, Onepage-_id, Beschreibung] – Beschreibung nur, wenn Onepage eine hat (auch leer) */
  var opts = function(items){ return items.map(function(l){ var o = O(l[0], '', {oid:l[1]}); if(l.length > 2){ o.odesc = l[2]; if(l[2]) o.sub = l[2]; } return o; }); };
  var btn = function(label, extra){ return B('button', Object.assign({label:label, full:false, shadow:false, icon:'none', align:'center', btnBg:PRI, mt:8}, extra||{})); };
  /* Texte mit Vorgabe (Kölner Zoo); andere Betriebe überschreiben einzelne über c.t */
  var t = Object.assign({
    startBadge:'Es dauert nur 2 minuten', problemHead:'😲\nSchade, dass nicht alles perfekt lief.', problemSub:'Was können wir verbessern?',
    problemNote:'Magst du uns kurz mehr dazu sagen?', gutHead:'😊 Das freut uns sehr!\nWas hat dir besonders gut gefallen?', gutNote:'Magst du uns kurz mehr dazu sagen?', gutKey:'Kommentar zum Grund',
    wunschBadge:'NUR NOCH 1 SCHRITT', wunschText:'Dürfen wir uns **per Email** persönlich bei dir melden und eine Lösung finden?',
    kontaktHead:'Hinterlasse uns bitte kurz deine Kontaktdaten und wir melden uns bei dir.',
    jaHead:'Vielen Dank für dein ehrliches Feedback - wir kümmern uns sofort darum!', jaText:'',
    neinHead:'Danke für dein ehrliches Feedback 🙌', neinText:'Auch anonymes Feedback hilft uns dabei, besser zu werden und Probleme schneller zu erkennen.', voucher:true,
    googleHead:'Würdest du uns eine positive Bewertung auf Google dalassen?'
  }, c.t || {});
  var note = function(ph, key){ return B('input', {label:'', placeholder:ph || t.problemNote, inputType:'textarea', key:key || 'Kommentar zum Grund', rows:5, required:false, mb:24}); };
  var MUST = 'Wählen Sie mindestens eine Option', REQ = 'Feld ist erforderlich';

  var pGoogle = P('Finish Bewertung', [img(c.img.google, c.heroRatio, c.pos.google), heart(),
    h(t.googleHead, {size:24}),
    B('text', {text:c.googleText || 'Das würde uns als familiengeführtes Unternehmen sehr weiterhelfen!', align:'center', mb:28}),
    btn('Jetzt auf Google bewerten', {action:'url', url:c.googleUrl, full:true})], {opStep:9, allowBack:false, submitOnEnter:true, autoButton:false});
  var pDankeNein = P('Finish NEIN', [img(c.img.nein, c.heroRatio, c.pos.nein), heart(),
    h(t.neinHead, {size:24}),
    B('text', {text:t.neinText, align:'center', mb:16})].concat(!t.voucher ? [] : [
    B('text', {text:'Als kleines Dankeschön, dass du dir die Zeit für das ehrliche Feedback genommen hast, findest du '+(c.voucherUrl ? '[hier]('+c.voucherUrl+')' : '**hier**')+' einen Gutschein für deinen nächsten Besuch. Vielleicht können wir es ja dann wieder gut machen :)', align:'center'})]), {opStep:8, allowBack:false, submitOnEnter:true, autoButton:false});
  var pDankeJa = P('Finish', [img(c.img.finish, c.heroRatio, c.pos.finish), heart(),
    h(t.jaHead, {size:24})].concat(t.jaText ? [B('text', {text:t.jaText, align:'center'})] : []), {opStep:7, allowBack:false, submitOnEnter:true, autoButton:false});
  var pKontakt = P('Kontakt ja', [
    img(c.img.kontakt, c.kontaktRatio || '3:2', c.pos.kontakt, {mb:32}),
    h(t.kontaktHead),
    B('text', {text:'🔒 Deine Daten werden ***ausschließlich*** zur Kontaktaufnahme bezüglich deines Feedbacks verwendet.', align:'center', mb:32}),
    B('input', {label:'', placeholder:'Vorname', key:'name.firstName', required:true, errorText:REQ, half:true, mb:12}),
    B('input', {label:'', placeholder:'Nachname (optional)', key:'name.lastName', required:false, half:true, mb:12}),
    B('input', {label:'', placeholder:'Deine E-Mail Adresse', inputType:'email', key:'email-adresse', required:true, errorText:REQ, mb:20}),
    B('checkbox', {text:c.consent, key:'zustimmung', oid:c.ids.consent, required:true, errorText:MUST, mb:24}),
    btn('Mein Feedback absenden', {action:'page', target:pDankeJa.id})], {opStep:6});
  var pWunsch = P('Kontakt gewünscht', [badge(t.wunschBadge),
    h('Wir würden das gerne wieder gut machen.'),
    B('text', {text:t.wunschText, align:'center', mb:32}),
    /* ohne Bilder für Ja/Nein (Branchen-Beispiele): schlichte Liste */
    B('choice', c.img.ja ? {question:'', key:'Kontaktwunsch', layout:'image', ratio:'4:3', required:false, autoNext:true, options:[
      O('Ja, gerne!', '', {oid:c.ids.ja, odesc:'Du kannst Auswählen in welcher Form wir Dich kontaktieren dürfen.', img:A+c.img.ja, pos:c.pos.ja, sub:'Du kannst Auswählen in welcher Form wir Dich kontaktieren dürfen.', goto:pKontakt.id}),
      O('Nein, das passt schon...', '', {oid:c.ids.nein, img:A+c.img.nein2, pos:c.pos.nein2, goto:pDankeNein.id})]}
      : {question:'', key:'Kontaktwunsch', layout:'list', required:false, autoNext:true, options:[
      O('Ja, gerne!', '', {sub:'Wir melden uns persönlich per E-Mail.', goto:pKontakt.id}),
      O('Nein, das passt schon', '', {goto:pDankeNein.id})]})], {opStep:4});
  var pGut = P('Was hat gut gefallen', [
    h(t.gutHead, {mb:32}),
    B('choice', {question:'', key:'lob', layout:'checklist', multi:true, autoNext:false, required:true, errorText:MUST, mb:16, options:opts(c.lob)}),
    note(t.gutNote, t.gutKey),
    btn('Weiter geht\'s')], {opStep:3, next:pGoogle.id});
  var pProblem = P('Problem', [
    h(t.problemHead, {mb:t.problemSub ? 4 : 32})].concat(t.problemSub ? [B('text', {text:t.problemSub, align:'center', mb:32})] : []).concat([
    B('choice', {question:'', key:'Problemgrund', layout:'checklist', multi:true, autoNext:false, required:true, errorText:MUST, mb:16, options:opts(c.problem)}),
    note(),
    btn('Weiter geht\'s')]), {opStep:2, next:pWunsch.id});
  /* Bewertung auf der Startseite: c.rate = 'emoji' (Vorgabe, Smiley-Kacheln), 'pill' (Smiley-Pille zum Ziehen + Weiter) oder 'faces' (flache Smileys mit Text) */
  function rateBlocks(routes){
    if(c.rate === 'pill') return [B('rating', {label:'', style:'pill', max:5, key:'Grundstimmung', required:true, align:'center', mb:24, routes:routes}), btn('Weiter', {full:true})];
    if(c.rate === 'faces') return [B('rating', {label:'', style:'faces', max:5, faceLabels:['Mies','Naja','Okay','Gut','Super'], key:'Grundstimmung', autoNext:true, required:true, align:'center', routes:routes})];
    return [B('rating', {label:'', style:'emoji', max:5, emojis:'😥 🙁 😐 🙂 😀', key:'Grundstimmung', autoNext:true, required:true, align:'left', minLabel:t.minLabel || 'nicht so gut', maxLabel:t.maxLabel || 'mega zufrieden', routes:routes})];
  }
  var pStart = P('Grundstimmung', [badge(t.startBadge), img(c.img.start, c.startRatio, null),
    h(c.start.head, {mb:8}),
  ].concat(c.start.sub ? [B('text', {text:c.start.sub, align:'center', size:13, mb:36})] : []).concat(rateBlocks([{min:1, max:3, goto:pProblem.id}, {min:4, max:5, goto:pGut.id}])), {opStep:1});

  var css = [
    '.fp.prog-top .fp-top{padding-top:56px}',
    '.fp.prog-top .fp-prog{margin:0 0 40px;height:6px;background:rgba(43,42,43,.1)}',
    '.fp-body{padding-top:24px}',
    '.fp-h1,.fp-h2,.fp-h3{line-height:1.3}',
    '.fp-txt{font-size:16px;line-height:1.5;color:var(--tx)}',
    '.fp-badge{border-radius:6px;padding:5px 12px;font-weight:inherit;letter-spacing:0;text-transform:uppercase}',
    '.fp-ul .fp-ulsv{color:var(--p)}',
    '.fp-emo{gap:12px}.fp-emo button{border-radius:6px;background:rgba(43,42,43,.05);box-shadow:inset 0 0 0 1px rgba(43,42,43,.1);height:50px;font-size:24px}',
    '.fp-rlab{font-size:13.5px;color:var(--tx);margin-top:8px}',
    '.fp-opts.checklist{gap:12px}',
    '.fp-opts.checklist .fp-opt{min-height:40px;padding:0 12px;font-size:13px;border:1px solid rgba(43,42,43,.08);background:#f8f9f9}',
    '.fp-opts.checklist .fp-opt .chk{width:20px;height:20px;border-radius:4px;border:0;background:rgba(43,42,43,.1)}',
    '.fp-opts.checklist .fp-opt.sel{border-color:rgba(43,42,43,.35);background:#f8f9f9;font-weight:600}',
    '.fp-opts.checklist .fp-opt.sel .chk{background:rgba(43,42,43,.3)}',
    '.fp-opt .sub{font-size:11px;margin-top:0;color:#6f6e6f}',
    '.fp-opts.image{gap:13px}.fp-opts.image .fp-opt{border:1px solid rgba(43,42,43,.08);font-size:13px;font-weight:400}.fp-opts.image .fp-opt .chk{display:none}.fp-opts.image .fp-opt .lbl{padding:8px 12px 9px}',
    '.fp-in{padding:10px 12px;font-size:14px;border:1px solid rgba(43,42,43,.15)}',
    'textarea.fp-in{min-height:100px}',
    '.fp-iw .ii:not(:has(.ie)){display:none}.fp-iw .ii:not(:has(.ie))+.fp-in{padding-left:12px}', /* eigenes Emoji bleibt sichtbar */
    '.fp-cb{font-size:14px;color:var(--tx)}',
    '.fp-btn{font-size:15px;min-height:56px;padding:7px 28px}',
    '.fp-btn.auto{width:auto}',
    '.fp-lbl .rq{display:none}',
    '@container (min-width:640px){.fp-body{max-width:599px}.fp .fp-top{max-width:1198px}.fp.prog-top .fp-top{padding-top:114px}.fp.prog-top .fp-prog{margin-bottom:34px}}'
  ].join('\n');

  return {name:c.name, desc:c.desc, cats:['Feedback'],
    theme:theme('clean', {primary:PRI, primaryText:'#ffffff', bg:'#ffffff', surface:'#f4f4f4', text:'#2b2a2b', muted:'#6f6e6f', font:'Inter Tight', headingFont:'Onest', radius:6, btnRadius:4,
      headingWeight:700, headingLs:0, lineHeight:1.5, logoImg:c.logoText ? '' : A+'logo.png', logoText:c.logoText || '', logoH:c.logoH, progress:'bar', progressTop:true, backButton:false, animation:'slide', pad:24, btnPad:7, btnWeight:600, customCss:css}),
    settings:c.form ? {currency:'EUR', basePrice:0, address:'du', webhookFormat:'onepage', onepageForm:c.form, onepageFormId:c.formId, onepageSiteId:'7e7ce4b6-1606-4c36-9ae6-58d3b6f1b8e2'} : {currency:'EUR', basePrice:0, address:'du'},
    pages:[pStart, pProblem, pGut, pWunsch, pKontakt, pDankeJa, pDankeNein, pGoogle]};
}
/* Google-Link des Kölner Zoos aus dem Onepage-Original. Beim Schwimmbad: echten Bewertungslink im Editor eintragen (Button auf der Seite „Finish Bewertung“). */
var OP_GOOGLE_ZOO = 'https://www.google.com/search?sa=X&sca_esv=78c86333cbc36880&rlz=1C5CHFA_enDE1140DE1141&sxsrf=ANbL-n7VOuwxj2R-8ihUcZUnmF8av9fj5Q:1779285917503&q=K%C3%B6lner+Zoo+Rezensionen&rflfq=1&num=20&stick=H4sIAAAAAAAAAONgkxI2M7Q0MTEzMjAzMrMwMjY0szA23MDI-IpR3Pvwtpy81CKFqPx8haDUqtS84sz8vNS8Ray4ZABYOw3mTgAAAA&rldimm=6194462062682316831&tbm=lcl&hl=de-DE&ved=2ahUKEwjz6MPIhMiUAxU2BdsEHZ6YLaQQ9fQKegQIZxAG&biw=2465&bih=1265&dpr=1#lkt=LocalPoiReviews&lrd=0x47bf25931b47f54b:0x55f7266d24d0201f,3,,,,';
function tZoo(){
  return tFeedbackOp({name:'Feedback-Funnel Kölner Zoo', desc:'Smiley-Bewertung mit Weiterleitung: Zufriedene zu Google, Unzufriedene zu Kontakt oder Gutschein. 1:1 aus Onepage inklusive Webhook-Feldern.',
    assets:'/assets/koelner-zoo/', primary:'#0d5b43', logoH:35, form:'Kölner Zoo', formId:'r3e9cvLW6ncc3pGPglgba', startRatio:'7:3', heroRatio:'7:3', googleUrl:OP_GOOGLE_ZOO, consent:'Ich stimme zu, dass der Kölner Zoo mich zu meinem Feedback per E-Mail schriftlich kontaktieren darf.',
    start:{head:'🦁\nWie hat Dir __Dein Besuch__ im Kölner Zoo gefallen?', sub:'Dein Feedback hilft uns dabei, den Zoo für alle Besucher\nnoch schöner zu machen.'},
    img:{start:'tiere.jpg', finish:'tiere.jpg', nein:'tiere.jpg', google:'tiere.jpg', kontakt:'kontakt.jpg', ja:'kontakt-ja.jpg', nein2:'kontakt-nein.jpg'},
    pos:{finish:'50% 50%', nein:'50% 50%', google:'50% 41%', kontakt:'50% 50%', ja:'50% 15%', nein2:'50% 39%'},
    ids:{ja:'aH8NL8THqR6sj28wqLkCV', nein:'FmSogJroNt0EVbJcFdfpG', consent:'aNrA32aDYh9x0YLhFgU5e'},
    problem:[['Wartezeiten','qIA6vcKO7As6aC516PK4p',''],['Sauberkeit','8IJs3ZIaAES_5S_uDSziU'],['Gastronomie','WnGOck3diP5eNtnkwBoHP'],['Preise','FdRVShKXQ_I5miMvPpwq4'],['Tierbereiche','tFoowdcg6_peHGriJuI_0'],['Freundlichkeit','cPYcb7HJnGtjUgm9in_U_',''],['Orientierung im Zoo','a2a8c89e-4994-4e55-b101-4e25fdaa813f',''],['Toiletten','ba0ff39b-8055-4f93-8bbd-e6b3585e5a44'],['Sonstiges','b5eec26a-8d69-494a-b9a8-c7371d29bbda','Bitte gehe unten weiter darauf ein.']],
    lob:[['Tieranlagen','PZElkO1Fbms9pfNPCC5Ge',''],['Sauberkeit','-lGeNXUJFuKC6nVJc1YBA'],['Gastronomie','8-Dlsij4H3h44SPNnuhc-'],['Freundlichkeit der Mitarbeiter','oaukBRtdjmoLq7O1uSRIU',''],['Atmosphäre','b8beca56-90d1-4b38-b27b-dfda9d382d4e'],['Spielplätze','d0a9759a-8b0a-434c-897c-cee6a389d907'],['Organisation','50941cf0-cc9d-4c0c-ae07-86d5ecd06fe2'],['Sonstiges','297363f3-7cfa-4d96-a9a4-e96ce2f9aa2d','Bitte gehe unten weiter darauf ein.']]});
}
function tSchwimmbad(){
  return tFeedbackOp({name:'Feedback-Funnel Schwimmbad', desc:'Smiley-Bewertung mit Weiterleitung: Zufriedene zu Google, Unzufriedene zu Kontakt oder Gutschein. 1:1 aus Onepage inklusive Webhook-Feldern.',
    assets:'/assets/schwimmbad/', primary:'#ca0333', logoH:24, form:'Schwimmbad', formId:'jpn8z5DyLFT7AN9gATQsZ', startRatio:'2:1', heroRatio:'7:3', googleUrl:'https://www.google.com/maps/search/Schwimmbad', consent:'Ich stimme zu, dass das Schwimmbad mich zu meinem Feedback per E-Mail schriftlich kontaktieren darf.',
    start:{head:'🏊‍♂️\nWie hat Dir __Dein Besuch__ heute gefallen?', sub:'Ihr Feedback hilft uns, unser Schwimmbad weiter zu verbessern.'},
    img:{start:'start.jpg', finish:'finish.jpg', nein:'finish-nein.jpg', google:'finish-google.jpg', kontakt:'kontakt.jpg', ja:'kontakt-ja.jpg', nein2:'kontakt-nein.jpg'},
    pos:{finish:'50% 50%', nein:'37% 62%', google:'50% 41%', kontakt:'50% 50%', ja:'50% 15%', nein2:'50% 50%'},
    ids:{ja:'0gLuIqUWYVO0BR1XNw_E0', nein:'rrWKbtcXQ4X8KykDNfxa0', consent:'i0cc6l6lp_gQ8uNghK-Pu'},
    problem:[['Sauberkeit','eaiKE4Y6PeYclgMvzPfv_'],['Wasser-/Temperatur','G6M7YontboiAHFW8ieDdy'],['Wartezeiten','dhDtlCkYabDupkhEugKBE'],['Personal','PodE58WyHEU511hHCFi0Q'],['Umkleiden/Duschen','JfiJHMXG19xk7wHdH6RZp',''],['Gastronomie','KjutYn9xgv75vwvqPqBZi',''],['zu voll','WP1WaA41iHn6XYpJPUKKa'],['Technik/Defekte','6eA5EQp3yKnjym6ACgK5q',''],['Sonstiges','86ad8893-ac98-459f-9348-f4bc9d3dca67','Bitte gehe näher darauf ein']],
    lob:[['Sauberkeit','mcPHxpYjilVdRLJc6d4k2'],['Freundliches Personal','f5ncr4lxDuBXZqJsty5jo'],['Familienfreundlich','UAvbtdONpX7IVyFRqD96x',''],['Rutschen/Attraktionen','-B7rpccsdSzC30uZSz_Rd'],['Ruhe/Entspannung','WCWY0VMnxQdVSG25DSOIy'],['Gastronomie','m1K39SEqS56O0HqUJhgVe'],['Preis/Leistung','fQe9Xdsn4Jr2Q5sLq8LyG',''],['Allgemeine Atmosphäre','d92f38c5-38a7-413f-9554-daff490ad583']]});
}

/* Feedback-Funnel Cafe Extrablatt – nach Onepage /extrablatt. Google-Bewertungslink stand in Onepage nicht drin:
   echten Link im Editor auf der Seite „Finish Bewertung“ eintragen. */
function tExtrablatt(){
  return tFeedbackOp({name:'Feedback-Funnel Cafe Extrablatt', desc:'Smiley-Bewertung mit Weiterleitung: Zufriedene zu Google, Unzufriedene zu Kontakt. Übernommen aus Onepage.',
    assets:'/assets/extrablatt/', primary:'#e3000f', logoH:40, form:'Extrablatt', formId:'', startRatio:'16:9', heroRatio:'7:3', googleUrl:'https://www.google.com/maps/search/Cafe+Extrablatt',
    googleText:'Wenn Dir Dein Besuch gefallen hat, würden wir uns sehr über eine kurze Google-Bewertung freuen. ❤️',
    consent:'Ich möchte eine persönliche Rückmeldung von Cafe Extrablatt per E-Mail zu meinem Feedback erhalten.',
    start:{head:'Wie war __Dein Besuch__ heute bei uns?', sub:''},
    img:{start:'start.jpg', finish:'finish.jpg', nein:'finish.jpg', google:'google.jpg', kontakt:'kontakt.jpg', ja:'kontakt-ja.jpg', nein2:'kontakt-nein.jpg'},
    pos:{finish:'50% 50%', nein:'50% 50%', google:'50% 50%', kontakt:'50% 50%', ja:'50% 30%', nein2:'50% 50%'},
    ids:{ja:'96175095-b1bb-410b-8bcf-126f3a80b1c4', nein:'', consent:'b6df9801-ac12-412e-991c-a354fc0a8421'},
    t:{startBadge:'Es dauert nur 1 Minute', minLabel:'sehr schlecht', maxLabel:'sehr gut',
      problemHead:'😲 Ohje!\nWas lief nicht so gut?', problemSub:'', problemNote:'Magst du uns kurz sagen, was genau passiert ist?',
      gutHead:'🤩 Was hat dir besonders gut gefallen?', gutNote:'Magst du uns kurz sagen, was dir besonders gefallen hat?', gutKey:'lob_kommentar',
      wunschBadge:'NUR NOCH 1 SCHRITT. VERSPROCHEN', wunschText:'Dürfen wir uns persönlich **per E-Mail** bei dir melden und eine Lösung finden?',
      kontaktHead:'Hinterlasse uns bitte deine Kontaktdaten und wir melden uns bei dir.',
      jaHead:'Vielen Dank für Dein ehrliches Feedback.', jaText:'Es tut uns leid, dass Dein Besuch nicht perfekt war. Ein Mitarbeiter vom Cafe Extrablatt wird sich zeitnah persönlich bei Dir melden.',
      neinHead:'Vielen Dank für Dein ehrliches Feedback.', neinText:'Wir nehmen Deine Rückmeldung ernst und werden daran arbeiten, uns weiter zu verbessern.', voucher:false,
      googleHead:'Vielen Dank für Dein tolles Feedback.'},
    problem:[['Zu lange gewartet',''],['Bestellung war falsch oder unvollständig',''],['Essen / Getränke nicht gut',''],['Service unfreundlich oder unaufmerksam',''],['Tisch/Laden nicht sauber',''],['Zu laut/ungemütlich',''],['Preis-Leistung passt nicht',''],['Produkt war nicht verfügbar',''],['Sonstiges','']],
    lob:[['Essen',''],['Service',''],['Atmosphäre',''],['Freundlichkeit',''],['Schnelligkeit',''],['Ambiente',''],['Sonstiges','']]});
}

/* ---------- Feedback-Funnels für die Branchenseiten taptell.de/fuer/… ----------
   Gleicher Aufbau wie der Kölner Zoo (Smiley → Problem/Lob → Kontakt oder Google), eigene Texte und Gründe je Branche.
   Betriebsnamen sind Beispiele. Startbild: freigestelltes Motiv auf Weiß mit leichtem Schatten (assets/branchen/). */
var BRANCH_FB = {
  friseur:{name:'Salon Nova', color:'#9a5a36', emo:'✂️', head:'Wie zufrieden bist du mit __deinem Besuch__ bei uns?', sub:'Dein Feedback hilft uns, jeden Termin noch besser zu machen.',
    problem:['Wartezeit trotz Termin','Ergebnis passt nicht','Beratung','Freundlichkeit','Sauberkeit','Preis-Leistung','Terminbuchung','Sonstiges'],
    lob:['Ergebnis','Beratung','Freundlichkeit','Atmosphäre','Pünktlichkeit','Sauberkeit','Preis-Leistung','Sonstiges'],
    google:'Das hilft anderen bei der Suche nach einem guten Salon – und uns als kleinem Team sehr.'},
  kosmetik:{name:'Studio Lumi', color:'#94566a', rate:'pill', emo:'✨', head:'Wie hat dir __deine Behandlung__ heute gefallen?', sub:'Dein Feedback hilft uns, dich beim nächsten Mal noch besser zu verwöhnen.',
    problem:['Ergebnis der Behandlung','Beratung','Wartezeit','Hygiene','Atmosphäre','Preis-Leistung','Terminvereinbarung','Sonstiges'],
    lob:['Ergebnis','Beratung','Entspannte Atmosphäre','Hygiene','Freundlichkeit','Produkte','Pünktlichkeit','Sonstiges'],
    google:'Das hilft anderen, ein Studio zu finden, dem sie vertrauen können.'},
  freizeitpark:{name:'Erlebnispark Sonnental', color:'#c2410c', rate:'faces', emo:'🎢', head:'Wie hat Dir __Dein Tag__ im Park gefallen?', sub:'Dein Feedback hilft uns, den Park für alle Besucher noch schöner zu machen.',
    problem:['Wartezeiten','Preise','Gastronomie','Sauberkeit','Attraktion geschlossen','Orientierung im Park','Freundlichkeit','Parken & Anreise','Sonstiges'],
    lob:['Attraktionen','Shows','Gastronomie','Sauberkeit','Freundlichkeit','Familienfreundlich','Organisation','Sonstiges'],
    google:'Das hilft anderen Familien bei der Planung ihres nächsten Ausflugs.'},
  gastro:{name:'Trattoria Bella', color:'#a82c24', emo:'🍝', head:'Wie war __Dein Besuch__ heute bei uns?', sub:'Dein Feedback hilft uns, jeden Abend ein bisschen besser zu werden.',
    problem:['Wartezeit','Essen','Bestellung falsch','Service','Sauberkeit','Lautstärke','Preis-Leistung','Sonstiges'],
    lob:['Essen','Service','Ambiente','Freundlichkeit','Schnelligkeit','Getränke','Preis-Leistung','Sonstiges'],
    google:'Das hilft anderen Gästen bei der Wahl ihres Restaurants – und uns als Familienbetrieb sehr.'},
  hotel:{name:'Hotel Rheinblick', color:'#1f3a5f', emo:'🛎️', head:'Wie zufrieden bist du mit __deinem Aufenthalt__?', sub:'Dein Feedback hilft uns, jeden Aufenthalt noch angenehmer zu machen.',
    problem:['Check-in','Sauberkeit im Zimmer','Lärm','Bett & Schlaf','Frühstück','WLAN','Freundlichkeit','Preis-Leistung','Sonstiges'],
    lob:['Zimmer','Sauberkeit','Frühstück','Lage','Freundlichkeit','Ruhe','Ausstattung','Sonstiges'],
    google:'Das hilft anderen Reisenden bei der Wahl ihres Hotels.'},
  fitness:{name:'FitWerk', color:'#1d4ed8', rate:'pill', emo:'💪', head:'Wie zufrieden bist du mit __deinem Training__ bei uns?', sub:'Dein Feedback hilft uns, das Studio für alle Mitglieder besser zu machen.',
    problem:['Zu voll','Geräte defekt','Sauberkeit','Duschen & Umkleiden','Betreuung','Kursangebot','Freundlichkeit','Vertrag & Preise','Sonstiges'],
    lob:['Geräte','Trainer','Kurse','Sauberkeit','Atmosphäre','Öffnungszeiten','Community','Sonstiges'],
    google:'Das hilft anderen, ein Studio zu finden, in dem sie sich wohlfühlen.'},
  wellness:{name:'Spa Auszeit', color:'#4f6f60', rate:'faces', emo:'🌿', head:'Wie entspannt war __Deine Auszeit__ bei uns?', sub:'Dein Feedback hilft uns, jeden Besuch noch erholsamer zu machen.',
    problem:['Wartezeit','Massage & Behandlung','Ruhe','Sauberkeit','Saunabereich','Temperatur','Freundlichkeit','Preis-Leistung','Sonstiges'],
    lob:['Massage & Behandlung','Ruhe & Entspannung','Saunen','Sauberkeit','Freundlichkeit','Ambiente','Preis-Leistung','Sonstiges'],
    google:'Das hilft anderen, ihren Ort zum Abschalten zu finden.'},
  zahnarzt:{name:'Zahnpraxis am Markt', color:'#0f766e', emo:'🦷', rate:'faces', head:'Wie zufrieden warst du mit __deinem Besuch__ in unserer Praxis?', sub:'Dein Feedback hilft uns, jeden Termin noch angenehmer zu machen.',
    problem:['Wartezeit trotz Termin','Terminvergabe','Aufklärung & Beratung','Schmerzen bei der Behandlung','Freundlichkeit','Kosten & Abrechnung','Sauberkeit','Sonstiges'],
    lob:['Behandlung','Einfühlsames Team','Aufklärung','Kurze Wartezeit','Freundlichkeit','Moderne Praxis','Kinderfreundlich','Sonstiges'],
    google:'Das hilft anderen Patienten, eine Praxis zu finden, der sie vertrauen.'},
  physio:{name:'Physio Balance', color:'#0e7490', emo:'🙌', rate:'pill', head:'Wie zufrieden bist du mit __deiner Behandlung__ bei uns?', sub:'Dein Feedback hilft uns, dich noch besser zu begleiten.',
    problem:['Wartezeit','Terminvergabe','Behandlung','Übungen für zu Hause','Erklärungen','Freundlichkeit','Räume & Sauberkeit','Sonstiges'],
    lob:['Behandlung','Betreuung','Übungen','Spürbarer Fortschritt','Freundlichkeit','Flexible Termine','Atmosphäre','Sonstiges'],
    google:'Das hilft anderen, die richtige Praxis für ihre Beschwerden zu finden.'},
  tierarzt:{name:'Tierarztpraxis Pfotenglück', color:'#b45309', emo:'🐾', rate:'faces', head:'Wie zufrieden warst du mit __eurem Besuch__ bei uns?', sub:'Dein Feedback hilft uns, für dich und dein Tier noch besser da zu sein.',
    problem:['Wartezeit','Erreichbarkeit','Umgang mit dem Tier','Beratung','Kosten & Transparenz','Freundlichkeit','Notdienst','Sonstiges'],
    lob:['Umgang mit dem Tier','Beratung','Behandlung','Freundlichkeit','Kurze Wartezeit','Transparente Kosten','Ruhige Atmosphäre','Sonstiges'],
    google:'Das hilft anderen Tierhaltern, eine Praxis zu finden, der sie ihr Tier anvertrauen.'},
  werkstatt:{name:'Autoservice Rheintal', color:'#b91c1c', emo:'🔧', rate:'pill', head:'Wie zufrieden bist du mit __unserem Service__?', sub:'Dein Feedback hilft uns, jeden Auftrag noch besser zu machen.',
    problem:['Termin & Wartezeit','Später fertig als zugesagt','Preis höher als gedacht','Erklärung der Arbeiten','Qualität der Reparatur','Freundlichkeit','Erreichbarkeit','Sonstiges'],
    lob:['Qualität der Arbeit','Ehrliche Beratung','Pünktlich fertig','Faire Preise','Freundlichkeit','Verständliche Erklärungen','Ersatzwagen','Sonstiges'],
    google:'Das hilft anderen Autofahrern, eine Werkstatt zu finden, der sie vertrauen.'},
  autohaus:{name:'Autohaus Nordstern', color:'#1e3a8a', emo:'🚗', head:'Wie zufrieden bist du mit __deinem Besuch__ bei uns?', sub:'Dein Feedback hilft uns, Beratung und Service noch besser zu machen.',
    problem:['Beratung','Wartezeit','Probefahrt','Angebot & Preis','Fahrzeugübergabe','Erreichbarkeit','Freundlichkeit','Sonstiges'],
    lob:['Beratung','Fahrzeugauswahl','Probefahrt','Faires Angebot','Übergabe','Freundlichkeit','Service','Sonstiges'],
    google:'Das hilft anderen bei der Wahl ihres Autohauses.'},
  handwerk:{name:'Meisterbetrieb Holzmann', color:'#92400e', emo:'🔨', rate:'faces', head:'Wie zufrieden bist du mit __unserer Arbeit__?', sub:'Dein Feedback hilft uns, jeden Auftrag noch besser zu machen.',
    problem:['Termintreue','Sauberkeit vor Ort','Qualität der Arbeit','Kommunikation','Angebot & Rechnung','Freundlichkeit','Dauer der Arbeiten','Sonstiges'],
    lob:['Qualität der Arbeit','Pünktlichkeit','Sauberkeit','Beratung','Freundlichkeit','Faire Preise','Kommunikation','Sonstiges'],
    google:'Das hilft anderen, einen Handwerksbetrieb zu finden, auf den sie sich verlassen können.'},
  fahrschule:{name:'Fahrschule Grünlicht', color:'#15803d', emo:'🚦', rate:'pill', head:'Wie zufrieden bist du mit __deiner Ausbildung__ bei uns?', sub:'Dein Feedback hilft uns, jede Fahrstunde noch besser zu machen.',
    problem:['Termine für Fahrstunden','Theorieunterricht','Fahrlehrer','Erklärungen','Kosten','Prüfungsvorbereitung','Erreichbarkeit','Sonstiges'],
    lob:['Fahrlehrer','Geduld & Ruhe','Theorieunterricht','Flexible Termine','Prüfungsvorbereitung','Faire Preise','Lern-App','Sonstiges'],
    google:'Das hilft anderen Fahrschülern, die richtige Fahrschule zu finden.'},
  makler:{name:'Rheinland Immobilien', color:'#334155', emo:'🏡', rate:'faces', head:'Wie zufrieden bist du mit __unserer Betreuung__?', sub:'Dein Feedback hilft uns, jeden Verkauf und jede Vermietung noch besser zu begleiten.',
    problem:['Erreichbarkeit','Kommunikation','Besichtigung','Exposé & Unterlagen','Preiseinschätzung','Dauer bis zum Abschluss','Freundlichkeit','Sonstiges'],
    lob:['Erreichbarkeit','Ehrliche Beratung','Marktkenntnis','Besichtigungen','Schneller Abschluss','Unterlagen','Freundlichkeit','Sonstiges'],
    google:'Das hilft anderen Eigentümern und Suchenden, einen Makler zu finden, dem sie vertrauen.'},
  einzelhandel:{name:'Concept Store Linde', color:'#6d28d9', emo:'🛍️', head:'Wie zufrieden bist du mit __deinem Einkauf__ bei uns?', sub:'Dein Feedback hilft uns, den Laden für dich noch besser zu machen.',
    problem:['Auswahl','Beratung','Wartezeit an der Kasse','Preise','Freundlichkeit','Artikel nicht da','Umtausch','Sonstiges'],
    lob:['Auswahl','Beratung','Freundlichkeit','Atmosphäre','Preise','Schnelle Kasse','Besondere Produkte','Sonstiges'],
    google:'Das hilft anderen, besondere Läden in ihrer Nähe zu entdecken.'},
  schwimmbad:{name:'Sonnenbad Rheinau', color:'#0369a1', emo:'🏊', rate:'pill', head:'Wie hat dir __dein Besuch__ bei uns gefallen?', sub:'Dein Feedback hilft uns, das Bad für alle Gäste noch schöner zu machen.',
    problem:['Sauberkeit','Wassertemperatur','Zu voll','Umkleiden & Duschen','Gastronomie','Preise','Freundlichkeit','Sonstiges'],
    lob:['Sauberkeit','Becken & Rutschen','Sauna','Wassertemperatur','Gastronomie','Freundlichkeit','Familienfreundlich','Sonstiges'],
    google:'Das hilft anderen Familien bei der Planung ihres nächsten Badetags.'},
  museum:{name:'Museum am Fluss', color:'#44403c', emo:'🏛️', rate:'faces', head:'Wie hat dir __dein Museumsbesuch__ gefallen?', sub:'Dein Feedback hilft uns, Ausstellungen noch spannender zu machen.',
    problem:['Ausstellung','Beschilderung & Texte','Audioguide','Wartezeit an der Kasse','Preise','Barrierefreiheit','Café & Shop','Sonstiges'],
    lob:['Ausstellung','Führung','Audioguide','Atmosphäre','Freundlichkeit','Café & Shop','Für Kinder','Sonstiges'],
    google:'Das hilft anderen, einen lohnenden Ausflug zu planen.'},
  camping:{name:'Camping Seeblick', color:'#3f6212', emo:'⛺', head:'Wie zufrieden bist du mit __deinem Aufenthalt__ bei uns?', sub:'Dein Feedback hilft uns, den Platz für alle Gäste noch schöner zu machen.',
    problem:['Sanitäranlagen','Stellplatz','Lärm','Anmeldung','WLAN','Strom & Versorgung','Freundlichkeit','Sonstiges'],
    lob:['Lage','Sanitäranlagen','Stellplatz','Ruhe','Freundlichkeit','Freizeitangebot','Kinderfreundlich','Sonstiges'],
    google:'Das hilft anderen Campern bei der Wahl ihres nächsten Platzes.'}
};
function tBranchFb(k){
  var b = BRANCH_FB[k], im = k + '.jpg', l = function(a){ return a.map(function(x){ return [x, '']; }); };
  return tFeedbackOp({name:'Feedback-Funnel ' + b.name, desc:'Beispiel für die Branchenseite: Smiley-Bewertung, Zufriedene zu Google, Kritik geht zuerst an den Betrieb.',
    assets:'/assets/branchen/', primary:b.color, rate:b.rate || 'emoji', logoText:b.name, logoH:24, form:'', formId:'', startRatio:'2:1', heroRatio:'2:1', kontaktRatio:'2:1',
    googleUrl:'https://www.google.com/maps', googleText:b.google,
    consent:'Ich stimme zu, dass ' + b.name + ' mich zu meinem Feedback per E-Mail kontaktieren darf.',
    start:{head:b.emo + '\n' + b.head, sub:b.sub},
    img:{start:im, finish:im, nein:im, google:im, kontakt:im},
    pos:{}, ids:{ja:'', nein:'', consent:''}, problem:l(b.problem), lob:l(b.lob)});
}

/* Montagebericht Holz Gehlen – nach Onepage /gehlen-montagebericht (dort noch nicht im Einsatz).
   Reihenfolge: Start → Auftrags- und Kundendaten → Arbeiten → Fotos → Fertigstellung → Danke. Feld-Schlüssel wie in Onepage. */
function tGehlenMontage(){
  var A = '/assets/gehlen-montagebericht/';
  var times = function(){ var o = []; for(var m = 7*60; m <= 10*60; m += 15) o.push(O(('0'+Math.floor(m/60)).slice(-2)+':'+('0'+m%60).slice(-2))); return o; };
  var next = function(label){ return B('button', {label:label || 'Weiter', full:true, mt:8}); };
  return {name:'Montagebericht Holz Gehlen', desc:'Einsatz dokumentieren: Auftrag, Mitarbeiter, Arbeitszeit, Arbeiten, Fotos und Fertigstellung.', cats:['Handwerk'],
    theme:modern({primary:'#aac520', logoImg:A+'logo.png', logoH:32, logoText:''}), settings:{currency:'EUR', address:'du'},
    pages:[
      P('Start', [B('image', {src:A+'start.jpg', alt:'Montage beim Kunden', ratio:'4:3', pos:'50% 40%', radius:12, mb:24}),
        B('heading', {text:'Montagebericht erstellen', level:1, align:'center', mb:8}),
        B('text', {text:'Bitte dokumentiere den Einsatz vollständig und sorgfältig. Die Angaben helfen bei Nachweisen, Rückfragen und der späteren Kundenabnahme.', align:'center', mb:24}),
        next('Bericht starten')]),
      P('Grunddaten', [B('heading', {text:'Auftrags- und Kundendaten', level:2, mb:16}),
        B('badge', {text:'Auftragsdaten', align:'left', mb:8}),
        B('input', {label:'', placeholder:'Auftragsnummer', key:'auftragsnummer', required:false, mb:20}),
        B('badge', {text:'Kundendaten', align:'left', mb:8}),
        B('input', {label:'', placeholder:'Vorname', key:'full_name.firstName', required:false, half:true, mb:12}),
        B('input', {label:'', placeholder:'Nachname', key:'full_name.lastName', required:false, half:true, mb:12}),
        B('input', {label:'', placeholder:'Straße, Hausnummer, PLZ und Ort', key:'adresse', required:false, mb:20}),
        B('badge', {text:'Mitarbeiter', align:'left', mb:8}),
        B('choice', {question:'Wer war im Einsatz?', key:'mitarbeiter', layout:'checklist', multi:true, autoNext:false, required:true, mb:20, options:[O('Aber'), O('Felix'), O('Elvis')]}),
        B('choice', {question:'Beginn der Tätigkeit', key:'uhrzeit_beginn', layout:'chips', multi:false, autoNext:false, required:false, mb:20, options:times()}),
        B('choice', {question:'Ende der Tätigkeit', key:'uhrzeit_ende', layout:'chips', multi:false, autoNext:false, required:false, mb:20, options:times()}),
        next()]),
      P('Arbeiten', [B('heading', {text:'Welche Arbeiten wurden beim Kunden durchgeführt?', level:2, mb:16}),
        B('choice', {question:'', key:'durchgefuehrte_arbeiten', layout:'checklist', multi:true, autoNext:false, required:false, mb:16, options:[O('Zaunmontage'), O('Bodenverlegung'), O('Garagentormontage'), O('Lieferung'), O('Türmontage'), O('Sonstiges (bitte unten angeben)')]}),
        B('input', {label:'', placeholder:'Schreibe hier genauere Infos rein', inputType:'textarea', key:'durchgefuehrte_arbeiten_infos', rows:5, required:false, mb:20}),
        next()]),
      P('Upload', [B('heading', {text:'Fotoupload', level:2, mb:16}),
        B('upload', {label:'Fotos vom Einsatz', key:'Fotoupload', required:false, accept:'image/*', hint:'JPG oder PNG'}),
        next()]),
      P('Fertigstellung', [B('badge', {text:'Nur noch 1 Schritt. Versprochen', align:'center', mb:12}),
        B('heading', {text:'Wurde die Arbeit fertiggestellt?', level:2, align:'center', mb:16}),
        B('choice', {question:'', key:'Fertigstellung_j_n', layout:'list', multi:false, autoNext:false, required:true, mb:20, options:[O('Ja'), O('Teilweise'), O('Nein')]}),
        B('input', {label:'Anmerkungen', placeholder:'Hier ist Platz für Deine Anmerkungen zur Fertigstellung', inputType:'textarea', key:'Fertigstellung_j_n_infos', rows:5, required:false, mb:20}),
        B('button', {label:'Bericht absenden', full:true, action:'submit', mt:8})]),
      P('Finish', [B('image', {src:A+'finish.svg', alt:'', radius:0, height:120, fit:'contain', mb:8}),
        B('heading', {text:'Dein Montagebericht ist eingegangen', level:1, align:'center', mb:8}),
        B('text', {text:'Danke! Der Bericht liegt jetzt im Dashboard.', align:'center'})], {hideProgress:true, allowBack:false})
    ]};
}

/* Feedback-Funnel Holz Gehlen – 1:1 nach taptell.de/gehlen (Onepage).
   Feld-Schlüssel = Onepage-Slugs, damit Webhooks dieselben Felder liefern:
   Grundstimmung · Problemgrund · Kommentar zum Grund · Kontaktwunsch · name (firstName/lastName) · email-adresse · zustimmung · lob · lob_kommentar
   Logik: Grundstimmung ≤ 3 → Problem → Kontakt gewünscht (Ja → Kontakt → Finish, sonst Finish Keinkontakt); 4–5 → Was hat gut gefallen → Finish Google */
function tGehlenFeedback(){
  var A = '/assets/gehlen-feedback/', LIME = '#aac520';
  var h = function(text, extra){ return B('heading', Object.assign({text:text, level:1, size:32, fw:700, align:'center', mb:10}, extra||{})); };
  var badge = function(text, fw){ return B('badge', {text:text, variant:'filled', align:'center', fw:fw||700, scale:96, mb:28}); };
  var success = function(){ return B('image', {src:A+'success.svg', alt:'', radius:0, height:100, fit:'contain', mb:0}); };
  var team = function(){ return B('image', {src:A+'team.png', alt:'Das Team von Holz Gehlen', radius:0, ratio:'1280:1210', mb:36}); };
  var hands = function(){ return B('heading', {text:'🙌', level:1, size:30, fw:500, align:'center', mb:8}); };
  /* Antworten mit Onepage-IDs: [Label, Onepage-_id, Beschreibung (optional, auch leer)] */
  var check = function(items){ return items.map(function(l){ var o = O(l[0], '', {oid:l[1]}); if(l.length > 2){ o.odesc = l[2]; if(l[2]) o.sub = l[2]; } return o; }); };
  var lime = function(label, extra){ return B('button', Object.assign({label:label, full:false, shadow:false, icon:'none', align:'center', btnBg:LIME, mt:8}, extra||{})); };
  var dark = function(label, icon, extra){ return B('button', Object.assign({label:label, variant:'gradient', btnBg:'#000000', btnColor:'rgba(255,255,255,.78)', full:true, shadow:true, icon:icon, iconLeft:true, radiusOn:true, radius:16, align:'center', mt:8}, extra||{})); };
  var note = function(key, rows){ return B('input', {label:'', placeholder:'Könnten Sie uns kurz mehr dazu sagen?', inputType:'textarea', key:key, rows:rows, required:false, mb:24}); };
  var MUST = 'Wählen Sie mindestens eine Option', REQ = 'Feld ist erforderlich';
  var stars = B('html', {code:'<div style="display:flex;justify-content:center;gap:10px">'+new Array(6).join('<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="#f8c22d" d="M12.75 1.46l3.11 6.3 6.95 1.01a.83.83 0 01.46 1.42l-5.03 4.9 1.19 6.93a.83.83 0 01-1.21.88L12 19.63 5.78 22.9a.83.83 0 01-1.21-.88l1.19-6.93-5.03-4.9a.83.83 0 01.46-1.42l6.95-1.01 3.11-6.3a.83.83 0 011.5 0z"/></svg>')+'</div>', align:'center', mb:28});

  var pGoogle = P('Finish Google', [success(),
    B('image', {src:A+'google.jpg', alt:'Deine Bewertung macht den Unterschied', radius:16, ratio:'2:1', mb:0}),
    B('spacer', {height:72}),
    h('Vielen Dank für Ihr positives Feedback!', {mb:6}),
    B('text', {text:'Wenn Ihnen ihr Besuch gefallen hat, würden wir uns sehr über eine kurze Google-Bewertung freuen. ', align:'center', mb:36}),
    stars,
    dark('Auf Google bewerten', 'google', {action:'url', url:'https://search.google.com/local/writereview?placeid=ChIJ5ZAgh3VMv0cR9rNQ9QeRkV0', scale:120})], {wide:true, allowBack:false, submitOnEnter:true, autoButton:false});
  var pDankeNein = P('Finish Keinkontakt', [success(), team(), hands(),
    h('Danke für Ihr ehrliches Feedback', {size:24, mb:6}),
    B('text', {text:'Auch anonymes Feedback hilft uns dabei, besser zu werden und Probleme schneller zu erkennen.', align:'center'})], {wide:true, allowBack:false, submitOnEnter:true, autoButton:false});
  var pDankeJa = P('Finish', [success(), team(), hands(),
    h('Vielen Dank für Ihr ehrliches Feedback!', {size:30, mb:6}),
    B('text', {text:'Ihr Feedback ist bei uns angekommen und wird sofort intern besprochen. Ein Mitarbeiter wird Sie dazu schnellstmöglich per eMail kontaktieren.', align:'center'})], {wide:true, hideProgress:true, allowBack:false, submitOnEnter:true, autoButton:false});
  var pKontakt = P('Kontakt ja', [
    B('text', {text:'Danke für Ihr Vertrauen!', align:'center', size:14, mb:8}),
    B('image', {src:A+'kontakt.jpg', alt:'Kontakt', radius:0, ratio:'2:1', mb:32}),
    h('Hinterlassen Sie uns bitte kurz Ihre Kontaktdaten und wir melden uns bei Ihnen.', {size:22, mb:8}),
    B('text', {text:'🔒 Ihre Daten werden ***ausschließlich*** zur Kontaktaufnahme bezüglich Ihres Feedbacks verwendet. Wir werden niemals Spam zusenden!', align:'center', mb:32}),
    B('input', {label:'', placeholder:'Vorname', key:'name.firstName', required:true, errorText:REQ, half:true, mb:12}),
    B('input', {label:'', placeholder:'Nachname (optional)', key:'name.lastName', required:false, half:true, mb:12}),
    B('input', {label:'', placeholder:'Ihre E-Mail Adresse', inputType:'email', key:'email-adresse', required:true, errorText:REQ, mb:20}),
    B('checkbox', {text:'Ich stimme zu, dass Holz Gehlen mich zu meinem Feedback per Email kontaktieren darf.', key:'zustimmung', oid:'c61c4e5a-b1d4-420b-9be3-ac9727b440f7', required:true, errorText:MUST, mb:24}),
    dark('Mein Feedback absenden', 'plane', {action:'page', target:pDankeJa.id})], {wide:true});
  var pWunsch = P('Kontakt gewünscht', [badge('NUR NOCH 1 SCHRITT. VERSPROCHEN', 400),
    h('Wir würden das gerne wieder gut machen.'),
    B('text', {text:'Dürfen wir uns **per Email** persönlich bei Ihnen melden und eine Lösung finden?', align:'center', mb:32}),
    B('choice', {question:'', key:'Kontaktwunsch', layout:'image', ratio:'4:3', required:false, autoNext:true, options:[
      O('Ja, gerne!', '', {oid:'1WRjH5digqmhgQtg889Qj', odesc:'', img:A+'kontakt-ja.jpg', pos:'50% 50%', goto:pKontakt.id}),
      O('Nein, das passt schon...', '', {oid:'gXEU2_3bHyHF8vXL6bBTs', odesc:'Ihr Feedback wird anonym abgesendet.', img:A+'kontakt-nein.png', pos:'75% 50%', sub:'Ihr Feedback wird anonym abgesendet.', goto:pDankeNein.id})]})], {wide:true});
  var pGut = P('Was hat gut gefallen', [badge('NUR EINE FRAGE'),
    h('😊\nDas freut uns sehr!\nWas hat Ihnen besonders gut gefallen?', {size:28, mb:32}),
    B('choice', {question:'', key:'lob', layout:'checklist', colsD:2, multi:true, autoNext:false, required:true, errorText:MUST, mb:16, options:check([['Tolle Beratung','113e2ac4-fabd-4d93-8712-522afe26ab56',''],['gute Auswahl','70372d1f-865c-4ce2-b9aa-071fe45b85c7'],['Faire Preise','01874fdf-ddef-48b1-ae8c-1f5db7d321e7'],['Sonstiges','8f15f77d-6498-43a9-a940-a50b67888167','Bitte gehen Sie unten weiter darauf ein.']])}),
    note('lob_kommentar', 6),
    dark('Anonym abschicken', 'plane')], {wide:true, next:pGoogle.id});
  var pProblem = P('Problem', [
    h('😲 Ohje!\nWas lief nicht so gut?', {mb:4}),
    B('text', {text:'Konkretes Feedback ist sehr wichtig für uns, damit wir uns in diesen Bereichen verbessern können', align:'center', size:14, mb:40}),
    B('choice', {question:'', key:'Problemgrund', layout:'checklist', colsD:2, multi:true, autoNext:false, required:true, errorText:MUST, mb:24, options:check([['Beratung nicht hilfreich','upWngF3-41Ag8oo05reK0',''],['Zu lange gewartet','t7gNYiFUmb2mVTJZgi_R3'],['Produkt nicht gefunden','Ir8ffh7jHaFI6DtU2N_Ou'],['Preise unklar/zu hoch','pKEgppBRWCaSRuuYs3vu5'],['Auswahl nicht passend','7iYNjcFZ4yhLSPCkO8EiS'],['Sonstiges','lqmpZ04ricZQqhGixIbxk','Bitte gehe unten weiter darauf ein.']])}),
    B('badge', {text:'DETAILS ZU IHREM ANLIEGEN', variant:'grey', align:'center', fw:400, mb:6}),
    B('text', {text:'Dies ist optional, hilft uns aber enorm weiter', align:'center', size:14, mb:16}),
    note('Kommentar zum Grund', 10),
    lime('Weiter geht\'s')], {wide:true, next:pWunsch.id});
  var pStart = P('Grundstimmung', [badge('ES DAUERT NUR 1 MINUTE'),
    B('image', {src:A+'feedback.jpg', alt:'Ihr Feedback in nur 1 Minute', radius:16, ratio:'16:9', mb:36}),
    h('Wie war __Ihr Besuch__ bei uns?', {mb:36}),
    B('rating', {label:'', style:'emoji', max:5, emojis:'😥 🙁 😐 🙂 😀', key:'Grundstimmung', autoNext:true, required:true, align:'left', minLabel:'sehr schlecht', maxLabel:'sehr gut',
      routes:[{min:1, max:3, goto:pProblem.id}, {min:4, max:5, goto:pGut.id}]})], {wide:true});

  var css = [
    '.fp.prog-top .fp-top{padding-top:14px}',
    '.fp.prog-top .fp-prog{margin:0 0 33px;height:6px;background:rgba(43,42,43,.1)}',
    '.fp-body{padding-top:24px}',
    '.fp-h1,.fp-h2,.fp-h3{line-height:1.3;letter-spacing:-.3px}',
    '.fp-txt{font-size:16px;line-height:1.5;color:var(--tx)}',
    '.fp-badge{border-radius:6px;padding:5px 12px;font-weight:inherit;letter-spacing:.5px;text-transform:uppercase;font-size:12px}',
    '.fp-badge.grey{background:rgba(43,42,43,.05);font-size:13px;letter-spacing:0;padding:4px 12px}',
    '.fp-ul .fp-ulsv{color:var(--p)}',
    '.fp-emo{gap:12px}.fp-emo button{border-radius:6px;background:rgba(43,42,43,.05);box-shadow:inset 0 0 0 1px rgba(43,42,43,.1);height:52px;font-size:24px}',
    '.fp-rlab{font-size:13.5px;color:var(--tx);margin-top:8px}',
    '.fp-opts.checklist{gap:12px}',
    '.fp-opts.checklist .fp-opt{min-height:40px;padding:0 12px;font-size:13px;border:1px solid rgba(43,42,43,.08);background:#f8f9f9}',
    '.fp-opts.checklist .fp-opt .chk{width:20px;height:20px;border-radius:4px;border:0;background:rgba(43,42,43,.1)}',
    '.fp-opts.checklist .fp-opt.sel{border-color:rgba(43,42,43,.35);background:#f8f9f9;font-weight:600}',
    '.fp-opts.checklist .fp-opt.sel .chk{background:rgba(43,42,43,.3)}',
    '.fp-opt .sub{font-size:11px;margin-top:0;color:#6f6e6f}',
    '.fp-opts.image{gap:13px}.fp-opts.image .fp-opt{border:1px solid rgba(43,42,43,.08);font-size:13px;font-weight:400}.fp-opts.image .fp-opt .chk{display:none}.fp-opts.image .fp-opt .lbl{padding:8px 10px 9px}',
    '.fp-in{padding:10px 12px;font-size:13px;border:1px solid rgba(43,42,43,.15)}',
    'textarea.fp-in{min-height:0;resize:none}',
    '.fp-iw .ii:not(:has(.ie)){display:none}.fp-iw .ii:not(:has(.ie))+.fp-in{padding-left:12px}', /* eigenes Emoji bleibt sichtbar */
    '.fp-cb{font-size:14px;color:var(--tx);align-items:center}.fp-cb .box{border-radius:50%}',
    '.fp-btn{font-size:calc(15px*var(--sc,1));min-height:calc(56px*var(--sc,1));padding:7px 28px}',
    '.fp-btn.auto{width:auto}',
    '.fp-lbl .rq,.fp-cb .rq{display:none}',
    '@container (min-width:640px){.fp.wide .fp-body,.fp.wide .fp-top{max-width:1198px}.fp.prog-top .fp-top{padding-top:28px}.fp.prog-top .fp-prog{margin-bottom:34px}}'
  ].join('\n');

  return {name:'Feedback-Funnel Holz Gehlen', desc:'Smiley-Bewertung mit Weiterleitung: Zufriedene zu Google, Unzufriedene zu Kontakt oder anonymem Dank. Feldnamen wie im Onepage-Original.', cats:['Feedback'],
    theme:theme('clean', {primary:LIME, primaryText:'#ffffff', bg:'#ffffff', surface:'#f4f4f4', text:'#2b2a2b', muted:'#6f6e6f', font:'Inter Tight', headingFont:'Onest', radius:6, btnRadius:4,
      headingWeight:700, headingLs:0, lineHeight:1.5, logoImg:A+'logo.png', logoH:39, progress:'bar', progressTop:true, backButton:false, animation:'slide', pad:24, btnPad:7, btnWeight:600, customCss:css}),
    settings:{currency:'EUR', basePrice:0, address:'sie', webhookFormat:'onepage', onepageForm:'Gehlen', onepageFormId:'K6UAq-fnmPbYyHG5s0GAZ', onepageSiteId:'7e7ce4b6-1606-4c36-9ae6-58d3b6f1b8e2'},
    /* Reihenfolge wie im Onepage-Formular: ergibt dieselben „Step N.“-Schlüssel in data.fieldsMap */
    pages:[pStart, pProblem, pWunsch, pDankeJa, pKontakt, pGut, pDankeNein, pGoogle]};
}

/* Beauty-Feedback (Google-konform) – Ablauf wie „Feedback-Funnel Holz Gehlen“, aber ohne Review Gating:
   Jede Person sieht einen Weg zu Google (Startseite, Danke-Seiten). Bei 1–3 Smileys gibt es zusätzlich den direkten Draht ins Studio.
   Logik: bewertung ≤ 3 → Kritik → Rückmeldung (Ja → Kontakt → Danke, Nein → Danke anonym); 4–5 → Lob → Google.
   Beim Einrichten ersetzen: Google-Link (GOOGLE), Studioname, Namen im Team, Logo und Farben. */
function tBeautyFeedback(){
  var GOOGLE = 'https://g.page/r/', STUDIO = 'Studio Lumi', TEAM = ['Lena','Mia','Jonas'];
  var h = function(text, extra){ return B('heading', Object.assign({text:text, level:1, align:'center', mb:10}, extra||{})); };
  var team = function(key){ return B('choice', {question:'Wer hat dich betreut?', desc:'Optional', key:key, layout:'chips', multi:false, autoNext:false, required:false, mb:20,
    options:TEAM.map(function(n){ return O(n, ''); }).concat([O('Weiß ich nicht', '')])}); };
  var note = function(key, ph){ return B('input', {label:'', placeholder:ph, inputType:'textarea', key:key, rows:4, required:false, mb:24}); };
  var googleBtn = function(extra){ return B('button', Object.assign({label:'Auf Google bewerten', action:'url', url:GOOGLE, icon:'google', iconLeft:true, arrow:false, variant:'gradient', full:true, shadow:true, mt:8}, extra||{})); };
  var googleSoft = function(text){ return [B('divider', {mt:28, mb:16}), B('text', {text:text, align:'center', size:14, mb:4}),
    B('button', {label:'Auf Google bewerten', action:'url', url:GOOGLE, icon:'google', iconLeft:true, arrow:false, variant:'ghost', full:false, shadow:false, align:'center'})]; };
  var end = {hideProgress:true, allowBack:false, submitOnEnter:true, autoButton:false};

  var pGoogle = P('Google', done('Danke, das bedeutet uns viel!', 'Magst du deine Erfahrung auch auf Google teilen? Das hilft anderen, uns zu finden, und dauert nur eine Minute.', [googleBtn({mt:20})]), end);
  var pDankeJa = P('Danke Kontakt', done('Danke für deine Ehrlichkeit!', 'Deine Nachricht ist bei uns angekommen. Wir melden uns so schnell wie möglich bei dir.',
    googleSoft('Du möchtest deine Erfahrung trotzdem öffentlich teilen?')), end);
  var pDankeNein = P('Danke anonym', done('Danke für dein ehrliches Feedback', 'Es hilft uns, jeden Tag ein bisschen besser zu werden.',
    googleSoft('Du möchtest deine Erfahrung auch öffentlich teilen?')), end);
  var pKontakt = P('Kontakt', [
    h('Wie erreichen wir dich?', {level:2}),
    B('text', {text:'Wir melden uns persönlich und finden eine Lösung.', align:'center', mb:24}),
    B('input', {label:'Vorname', placeholder:'Dein Vorname', key:'vorname', required:true, mb:12}),
    B('input', {label:'Telefon oder WhatsApp', placeholder:'0170 1234567', inputType:'tel', key:'telefon', required:true, mb:16}),
    B('checkbox', {text:'Ich bin einverstanden, dass '+STUDIO+' mich zu meinem Feedback kontaktiert.', key:'einwilligung', required:true, mb:20}),
    B('button', {label:'Absenden', action:'page', target:pDankeJa.id})]);
  var pWunsch = P('Rückmeldung', [B('badge', {text:'Nur noch ein Schritt', align:'center', mb:18}),
    h('Dürfen wir uns bei dir melden?', {level:2}),
    B('text', {text:'Wir würden das gerne wiedergutmachen.', align:'center', mb:24}),
    B('choice', {question:'', key:'kontaktwunsch', layout:'list', multi:false, autoNext:true, required:true, options:[
      O('Ja, gerne', '', {goto:pKontakt.id}),
      O('Nein, danke', '', {sub:'Dein Feedback bleibt anonym.', goto:pDankeNein.id})]})]);
  var pKritik = P('Kritik', [
    h('Das tut uns leid.\nWas lief nicht so gut?', {level:2, mb:20}),
    B('choice', {question:'', key:'kritik', layout:'checklist', multi:true, autoNext:false, required:true, mb:20, options:[
      O('Ergebnis', ''), O('Beratung', ''), O('Wartezeit', ''), O('Freundlichkeit', ''), O('Sauberkeit', ''), O('Preis', '')]}),
    team('team_kritik'),
    note('kritik_kommentar', 'Magst du uns mehr erzählen? (optional)'),
    B('button', {label:'Weiter'})], {next:pWunsch.id});
  var pLob = P('Lob', [
    h('Schön, das freut uns!\nWas hat dir besonders gefallen?', {level:2, mb:20}),
    B('choice', {question:'', key:'lob', layout:'checklist', multi:true, autoNext:false, required:false, mb:20, options:[
      O('Ergebnis', ''), O('Beratung', ''), O('Freundlichkeit', ''), O('Atmosphäre', ''), O('Pünktlichkeit', ''), O('Preis-Leistung', '')]}),
    team('team_lob'),
    note('lob_kommentar', 'Noch etwas, das du uns sagen möchtest? (optional)'),
    B('button', {label:'Weiter'})], {next:pGoogle.id});
  var pStart = P('Bewertung', [B('badge', {text:'Dauert nur 30 Sekunden', align:'center', mb:18}),
    hero(IMG.salon, {ratio:'16:10'}),
    h('Wie war dein Besuch __bei uns__?', {mb:24}),
    B('rating', {label:'', style:'emoji', max:5, key:'bewertung', autoNext:true, required:true, align:'center', minLabel:'Gar nicht gut', maxLabel:'Sehr gut',
      routes:[{min:1, max:3, goto:pKritik.id}, {min:4, max:5, goto:pLob.id}]}),
    B('button', {label:'Direkt auf Google bewerten', action:'url', url:GOOGLE, icon:'google', iconLeft:true, arrow:false, variant:'ghost', full:false, shadow:false, align:'center', mt:20})], {autoButton:false});

  return {name:'Beauty-Feedback', desc:'Smiley-Bewertung für Friseure und Kosmetikstudios: Google für alle, bei Kritik zusätzlich der direkte Draht ins Studio. Feedback pro Teammitglied.', cats:['Feedback','Gesundheit'],
    theme:modern({primary:'#9b4d6a', primaryText:'#ffffff', logoText:STUDIO}), settings:{currency:'EUR', address:'du'},
    pages:[pStart, pLob, pKritik, pWunsch, pKontakt, pDankeJa, pDankeNein, pGoogle]};
}

function tBlank(){
  return {name:'Leerer Funnel', desc:'Starte mit einer leeren Seite.', cats:[], theme:modern({primary:'#111113', primaryText:'#ffffff'}), settings:{currency:'EUR'},
    pages:[P('Seite 1',[B('heading',{text:'Deine erste Seite'}), B('text',{}), B('button',{})]), P('Danke',[B('heading',{text:'Vielen Dank!', align:'center'})],{hideProgress:true})]};
}

var TEMPLATES_EXTRA = [];
/* ================= Baukasten: Funnel aus kompakter Beschreibung (für Vorlagen und die KI-Erstellung) =================
   spec = {name, desc, cats, brand, logo, style, start:{badge,title,text,image,cta,ctaSub,proof}, steps:[…], loader, pricing, contact, thanks}
   Schritt-Typen: cards (Bildkarten) · icons (Liste/Kacheln mit Icons) · slider · faces (Smileys) · calendar · text */
var IMG = {
  bath:'1584622650111-993a426fbf0a', bathTub:'1620626011761-996317b8d101', bathMarble:'1771681278369-e2a5480b8c29', bathWc:'1631889993959-41b4e9c6e3c5', bathDouble:'1781344334947-60c704bafd51',
  roof:'1563993356056-b23a9cd265ad', roofTiles:'1605450099279-533bd3ce379a', roofHouse:'1587061633437-187ac80e8e7a',
  heatPump:'1776860155275-eee24bfb1dee', heatPump2:'1776860150272-653efc74193c',
  houseModern:'1766603636700-e9d80473f40f', houseGlass:'1748063578185-3d68121b11ff', houseClassic:'1513584684374-8bab748fbf90', houseWood:'1591474200742-8e512e6f98f8',
  kitchen:'1556911220-bff31c812dba', kitchenIsland:'1617228069096-4638a7ffc906', kitchenWood:'1786053538161-501fbdd89629', kitchenBar:'1632583824020-937ae9564495', kitchenWhite:'1507089947368-19c1da9775ae',
  garden:'1597201278257-3687be27d954', gardenLawn:'1668120089662-42642838cfef', gardenPath:'1700689807667-82630348b301', gardenWork:'1734079692160-fcbe4be6ab96',
  painter:'1693985120993-e9b203ce7631', painterWall:'1688372199140-cade7ae820fe',
  moving:'1714647211902-bb711d643a17', movingBoxes:'1766040923580-16ad32fae8b4', movingRoom:'1730154838368-c37b1fdebcf6',
  cleaning:'1581578731548-c64695cc6952', cleaningOffice:'1497366754035-f200968a6e72', cleaningVacuum:'1781637590564-01c65dbf2039',
  gym:'1534258936925-c58bed479fcb', gymBarbell:'1517836357463-d25dfeac3438', gymRopes:'1758875569612-94d5e0f1a35f', gymWoman:'1574680096145-d05b474e2155', yoga:'1552196563-55cd4e45efb3',
  spa:'1570172619644-dfd03ed5d881', spaMassage:'1570174006382-148305ce4972', spaProducts:'1540555700478-4be289fbecef', spaFace:'1598901986949-f593ff2a31a6', salon:'1600948836101-f9ffda59d250',
  wedding:'1519741497674-611481863552', weddingWalk:'1779475501433-69a3a0b310f8', weddingHands:'1520854221256-17451cc331bf',
  catering:'1555244162-803834f70033', cateringFood:'1576842546422-60562b9242ae', restaurant:'1744776411221-702f2848b0b2', restaurantRed:'1771574205963-0c1d84ac7354',
  cars:'1777175013302-eaf4b3ef785a', carLot:'1621808752171-531c30903889',
  laptop:'1498050108023-c5249f4df085', laptopDesk:'1496181133206-80ce9b88a853', consulting:'1780733066519-df99b3123d30', meeting:'1758518727613-00192aed759b', signing:'1562564055-71e051d33c19',
  workshop:'1597058557804-95ac4ee36e66', workshopTeam:'1759662232622-6c0754a379f4', plumber:'1676210134188-4c05dd172f89',
  nurse:'1765896387387-0538bc9f997e', nurse2:'1765896387398-1e1ae8d2eb85',
  cabin:'1645131687573-56a55f7288e4', cabinSnow:'1598709597551-4ae514c1b297',
  terrace:'1787491581115-1d9a0e9f11ec', solar:'1655300256486-4ec7251bf84e', estate:'1771366260867-7e07094579d7', coffee:'1760175445000-0e01e193d1cd', construction:'1672627170267-fca17bb54156'
};
/* Bildquelle: Schlüssel aus IMG, Unsplash-Foto-ID oder vollständige Adresse */
var IMGSRC = function(v, w){ if(!v) return ''; if(/^(https?:|data:|\/)/.test(v)) return v; return U(IMG[v] || v, w); };
var inkOn = function(hex){ var h = String(hex||'').replace('#',''); if(h.length === 3) h = h.replace(/./g,'$&$&'); var n = parseInt(h, 16); if(isNaN(n)) return '#ffffff'; var l = [n>>16&255, n>>8&255, n&255].map(function(c){ c /= 255; return c <= .03928 ? c/12.92 : Math.pow((c+.055)/1.055, 2.4); }); return (.2126*l[0] + .7152*l[1] + .0722*l[2]) > .45 ? '#111113' : '#ffffff'; };
function fromSpec(s){
  s = s || {}; var st = s.start || {}, pages = [], pr = s.pricing || null, keys = {}, sie = s.address === 'sie';
  /* Standardtexte passend zur Anrede */
  var D = sie ? {sub:'Kostenlos & unverbindlich', ctitle:'Wohin dürfen wir Ihr Angebot senden?', ctext:'Ihre Daten nutzen wir nur für Ihre Anfrage.', thanks:'Vielen Dank!', thx:'Ihre Anfrage ist eingegangen. Wir melden uns schnellstmöglich bei Ihnen.', steps:['Anfrage eingegangen | Gerade eben','Persönliche Rückmeldung | Innerhalb von 24 Stunden','Ihr Angebot | Passend zu Ihren Angaben'], recap:'Ihre Angaben', ltext:'Wir stellen Ihr persönliches Ergebnis zusammen.', est:'Ihre Schätzung', lines:['Wir prüfen Ihre Angaben …','Gleich geschafft …'], answer:'Ihre Antwort'}
    : {sub:'Kostenlos & unverbindlich', ctitle:'Wohin dürfen wir dein Angebot senden?', ctext:'Deine Daten nutzen wir nur für deine Anfrage. Kein Spam, versprochen.', thanks:'Danke, {{vorname|dir}}!', thx:'Deine Anfrage ist eingegangen. Wir melden uns schnellstmöglich bei dir.', steps:['Anfrage eingegangen | Gerade eben','Persönliche Rückmeldung | Innerhalb von 24 Stunden','Dein Angebot | Passend zu deinen Angaben'], recap:'Deine Angaben', ltext:'Wir stellen dein persönliches Ergebnis zusammen.', est:'Deine Schätzung', lines:['Wir prüfen deine Angaben …','Gleich geschafft …'], answer:'Deine Antwort'};
  var key = function(k, t){ var b = String(k || t || 'feld').toLowerCase().replace(/[äöüß]/g, function(c){ return {'ä':'ae','ö':'oe','ü':'ue','ß':'ss'}[c]; }).replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'').slice(0,28) || 'feld'; var x = b, i = 2; while(keys[x]) x = b + '_' + (i++); keys[x] = 1; return x; };
  var opt = function(o){ o = o || {}; var extra = {}; if(o.sub) extra.sub = o.sub; if(o.image) extra.img = IMGSRC(o.image, 600); if(o.icon) extra.ic = o.icon; if(+o.price) extra.price = +o.price; if(+o.unitPrice){ extra.unitPrice = +o.unitPrice; extra.unitLabel = o.unit || ''; } return O(o.label || 'Option', '', extra); };
  /* Startseite: Bild, Hinweis, Überschrift, Nutzen, Button, Vertrauen */
  var start = [];
  if(st.image) start.push(hero(IMG[st.image] || st.image, {src:IMGSRC(st.image), ratio:'16:10'}));
  if(st.badge) start.push(B('badge', {text:st.badge, align:'left'}));
  start.push(B('heading', {text:st.title || s.name || 'Dein Angebot in 60 Sekunden', level:1}));
  if(st.text) start.push(B('text', {text:st.text, mb:22}));
  start.push(B('button', {label:st.cta || 'Jetzt starten', sub:st.ctaSub || D.sub}));
  var pf = st.proof || {type:'reviews'};
  if(pf.type === 'avatars') start.push(B('avatars', {text:pf.text || 'Über **500** zufriedene Kunden', align:'center', mt:6}));
  else if(pf.type !== 'none') start.push(B('reviews', {score:pf.score || 4.9, count:pf.count || 127, source:pf.source || 'Google', align:'center', mt:6}));
  pages.push(P('Start', start));
  /* Fragen: eine pro Seite, Einzelauswahl geht automatisch weiter */
  (s.steps || []).forEach(function(q, i){
    var t = q.type || 'cards', k = key(q.key, q.name || q.title), blocks = [];
    if(t === 'cards' || t === 'icons'){
      var lay = t === 'cards' ? 'image' : (q.layout === 'grid' ? 'grid' : (q.multi ? 'checklist' : 'list'));
      /* Gleiche Icons bei allen Antworten bringen nichts – dann ohne Icons, wirkt ruhiger */
      var icSet = (q.options || []).map(function(o){ return o.icon || ''; }).filter(function(x, i, a){ return a.indexOf(x) === i; });
      if(t === 'icons' && (q.options || []).length > 1 && icSet.length === 1) q = Object.assign({}, q, {options:q.options.map(function(o){ return Object.assign({}, o, {icon:''}); })});
      blocks.push(B('choice', {question:q.title, desc:q.desc || '', key:k, layout:lay, ratio:q.ratio || '4:3', cols:q.cols || (lay === 'grid' ? 2 : undefined), multi:!!q.multi, autoNext:!q.multi, required:q.required !== false, showPrices:!!(pr && pr.show), options:(q.options || []).map(opt)}));
    } else if(t === 'slider'){
      blocks.push(B('heading', {text:q.title, level:2, mb:q.text ? 6 : 18}));
      if(q.text) blocks.push(B('text', {text:q.text, mb:20}));
      blocks.push(B('slider', {label:'', min:+q.min || 0, max:+q.max || 100, step:+q.step || 1, def:q.def != null ? +q.def : Math.round(((+q.min||0)+(+q.max||100))/2), unit:q.unit || '', key:k, isQuantity:!!q.quantity}));
      if(pr && q.quantity) blocks.push(B('summary', {compact:true, title:'Geschätzter Preis', prefix:pr.prefix || 'ab', note:''}));
    } else if(t === 'faces'){
      blocks.push(B('heading', {text:q.title, level:2, align:'center', mb:20}));
      blocks.push(B('rating', {label:'', style:'faces', max:5, key:k, autoNext:true, required:true, align:'center'}));
    } else if(t === 'calendar'){
      blocks.push(B('heading', {text:q.title, level:2, mb:16}));
      blocks.push(B('calendar', {label:'', key:k}));
    } else if(t === 'text'){
      blocks.push(B('heading', {text:q.title, level:2, mb:q.text ? 6 : 16}));
      if(q.text) blocks.push(B('text', {text:q.text, mb:18}));
      blocks.push(B('input', {label:'', placeholder:q.placeholder || D.answer, inputType:q.multiline ? 'textarea' : 'text', key:k, required:q.required !== false}));
    }
    pages.push(P(q.name || ('Frage ' + (i + 1)), blocks));
  });
  /* Ladeseite vor dem Ergebnis */
  if(s.loader) pages.push(P('Auswertung', [B('loader', {anim:s.loader.anim || 'orbit', duration:s.loader.duration || 3, texts:(s.loader.lines && s.loader.lines.length) ? s.loader.lines : D.lines}),
    B('heading', {text:s.loader.title || 'Einen Moment …', level:2, align:'center', mb:6}), B('text', {text:s.loader.text || D.ltext, align:'center'})], {hideProgress:true, vcenter:true, allowBack:false}));
  /* Preisübersicht */
  if(pr && pr.summary !== false) pages.push(P('Zusammenfassung', [B('heading', {text:pr.title || D.est, level:2}), B('summary', {title:'Deine Auswahl', totalLabel:'Geschätzter Preis', prefix:pr.prefix || '', note:pr.note || 'Unverbindliche Schätzung inkl. MwSt.'}), B('button', {label:pr.cta || 'Angebot anfordern'})]));
  /* Kontakt: wenige Felder, Vertrauen direkt am Formular */
  var c = s.contact || {};
  var extra = [];
  if(c.zip) extra.push(B('input', {label:'Postleitzahl', placeholder:'12345', inputType:'text', key:'plz', required:false, half:false}));
  if(c.message) extra.push(B('input', {label:'Nachricht (optional)', placeholder:'Was sollen wir noch wissen?', inputType:'textarea', key:'nachricht', required:false}));
  var cb = contact(c.title || D.ctitle, c.text || D.ctext, c.button || 'Anfrage absenden', extra);
  if(c.phone === false) cb = cb.filter(function(b){ return !(b.type === 'input' && b.props.key === 'telefon'); });
  pages.push(P('Kontakt', cb));
  /* Danke: Auswahl-Karte und nächste Schritte */
  var th = s.thanks || {}, more = [];
  if(th.recap !== false && (s.steps || []).some(function(q){ return q.type === 'cards' || q.type === 'icons' || q.type === 'slider'; })) more.push(B('recap', {title:th.recapTitle || D.recap, mt:8, mb:22}));
  more.push(B('steps', {items:(th.steps && th.steps.length) ? th.steps : D.steps}));
  pages.push(P('Danke', done(th.title || D.thanks, th.text || D.thx, more), {hideProgress:true, allowBack:false}));
  var brand = s.brand || '#2563eb';
  return {name:s.name || 'KI-Funnel', desc:s.desc || '', cats:s.cats || ['Leads'],
    theme:modern({primary:brand, primaryText:inkOn(brand), logoText:s.logo || '', optStyle:s.style || 'shadow', progFill:'solid', progAnim:'smooth'}),
    settings:Object.assign({currency:'EUR', basePrice:0, address:sie ? 'sie' : 'du'}, pr ? {basePrice:+pr.base || 0, priceMode:pr.mode || 'range'} : {}),
    pages:pages};
}

/* ---------- Vorlagen für viele Branchen (alle über den Baukasten) ---------- */
var SPECS = {
  bad:{name:'Badsanierung', desc:'Bad-Typ, Größe und Ausstattung wählen – mit Preisspanne und Beratungstermin.', cats:['Konfigurator','Handwerk'], brand:'#0f766e', logo:'Bad & Raum',
    start:{badge:'Preis in 60 Sekunden', title:'Dein __Traumbad__ – was kostet es wirklich?', text:'Beantworte vier kurze Fragen und erhalte sofort eine realistische Preisspanne für deine Badsanierung.', image:'bathMarble', cta:'Kosten berechnen'},
    steps:[{type:'cards', name:'Umfang', title:'Was möchtest du sanieren?', options:[{label:'Komplettsanierung', sub:'Alles neu, vom Boden bis zur Decke', image:'bathDouble', unitPrice:1450, unit:'m²'},{label:'Teilsanierung', sub:'Dusche, Wanne oder Fliesen', image:'bath', unitPrice:780, unit:'m²'},{label:'Barrierefreies Bad', sub:'Bodengleich & sicher', image:'bathTub', unitPrice:1650, unit:'m²'},{label:'Gäste-WC', sub:'Klein, aber fein', image:'bathWc', unitPrice:1100, unit:'m²'}]},
      {type:'slider', name:'Größe', title:'Wie groß ist dein Bad?', text:'Eine grobe Schätzung reicht völlig.', min:2, max:20, step:1, def:7, unit:'m²', quantity:true},
      {type:'icons', name:'Ausstattung', title:'Was soll rein?', desc:'Mehrfachauswahl möglich', multi:true, required:false, options:[{label:'Bodengleiche Dusche', icon:'drop', price:1900},{label:'Freistehende Wanne', icon:'sparkle', price:2400},{label:'Fußbodenheizung', icon:'flame', price:1300},{label:'Doppelwaschtisch', icon:'users', price:950},{label:'Dusch-WC', icon:'shield', price:1700}]},
      {type:'icons', name:'Zeitraum', title:'Wann soll es losgehen?', options:[{label:'So schnell wie möglich', icon:'rocket'},{label:'In 1–3 Monaten', icon:'calendar'},{label:'In 3–6 Monaten', icon:'clock'},{label:'Ich informiere mich nur', icon:'question'}]}],
    loader:{anim:'cube', title:'Einen Moment …', text:'Wir berechnen die Preisspanne für dein Bad.', lines:['Wir prüfen deine Auswahl …','Wir vergleichen aktuelle Preise …','Fast fertig …']},
    pricing:{show:false, mode:'range', title:'Deine Preisspanne', cta:'Beratung anfragen'},
    contact:{title:'Wohin dürfen wir dein Angebot senden?', zip:true},
    thanks:{steps:['Anfrage eingegangen | Gerade eben','Rückruf vom Bad-Experten | Innerhalb von 24 Stunden','Kostenloser Termin vor Ort | Aufmaß & Beratung','Dein Festpreis-Angebot | Ohne versteckte Kosten']}},
  dach:{name:'Dachsanierung-Check', desc:'Dachform, Zustand und Fläche – qualifizierte Anfragen für Dachdecker.', cats:['Leads','Handwerk'], brand:'#9a3412', logo:'Dach Meister',
    start:{badge:'Kostenloser Dach-Check', title:'Ist dein Dach __fit für die Zukunft__?', text:'In 60 Sekunden zur Einschätzung – inklusive Hinweis auf mögliche Förderung.', image:'roofHouse', cta:'Dach-Check starten'},
    steps:[{type:'icons', name:'Dachform', title:'Welche Dachform hat dein Haus?', layout:'grid', options:[{label:'Satteldach', icon:'home'},{label:'Flachdach', icon:'building'},{label:'Walmdach', icon:'home'},{label:'Pultdach', icon:'factory'}]},
      {type:'icons', name:'Anliegen', title:'Was ist dein Anliegen?', options:[{label:'Komplette Neueindeckung', icon:'hammer'},{label:'Dämmung verbessern', icon:'flame'},{label:'Undichte Stelle / Reparatur', icon:'drop'},{label:'Dachfenster einbauen', icon:'sun'}]},
      {type:'slider', name:'Fläche', title:'Wie groß ist die Dachfläche ungefähr?', text:'Faustregel: Wohnfläche × 1,3', min:40, max:400, step:10, def:150, unit:'m²'},
      {type:'icons', name:'Baujahr', title:'Wann wurde das Haus gebaut?', options:[{label:'Vor 1970', icon:'clock'},{label:'1970 – 1995', icon:'clock'},{label:'1995 – 2010', icon:'clock'},{label:'Nach 2010', icon:'clock'}]}],
    loader:{anim:'stack', title:'Wir werten deinen Dach-Check aus …', lines:['Dachform und Fläche prüfen …','Fördermöglichkeiten prüfen …']},
    contact:{title:'Wohin dürfen wir deine Einschätzung senden?', zip:true}},
  waermepumpe:{name:'Wärmepumpen-Check', desc:'Prüft in 5 Fragen, ob sich eine Wärmepumpe lohnt – mit Förderhinweis.', cats:['Leads','Handwerk'], brand:'#059669', logo:'Wärme Plus',
    start:{badge:'Bis zu 70 % Förderung', title:'Lohnt sich eine __Wärmepumpe__ für dein Haus?', text:'Finde in 60 Sekunden heraus, wie viel du sparen kannst und welche Förderung du bekommst.', image:'heatPump', cta:'Jetzt prüfen'},
    steps:[{type:'cards', name:'Gebäude', title:'Welche Art von Gebäude?', options:[{label:'Einfamilienhaus', image:'houseModern'},{label:'Doppel-/Reihenhaus', image:'houseClassic'},{label:'Mehrfamilienhaus', image:'houseGlass'},{label:'Altbau / Bestand', image:'houseWood'}]},
      {type:'icons', name:'Heizung', title:'Wie heizt du aktuell?', options:[{label:'Gas', icon:'flame'},{label:'Öl', icon:'drop'},{label:'Strom / Nachtspeicher', icon:'bolt'},{label:'Anderes', icon:'question'}]},
      {type:'slider', name:'Wohnfläche', title:'Wie groß ist die Wohnfläche?', min:60, max:400, step:10, def:150, unit:'m²'},
      {type:'icons', name:'Eigentum', title:'Bist du Eigentümer der Immobilie?', options:[{label:'Ja, ich bin Eigentümer', icon:'key'},{label:'Nein, ich miete', icon:'home'}]}],
    loader:{anim:'orbit', title:'Wir berechnen dein Sparpotenzial …', lines:['Heizbedarf schätzen …','Förderung prüfen …','Ergebnis vorbereiten …']},
    contact:{title:'Wohin dürfen wir deine Auswertung senden?', zip:true},
    thanks:{steps:['Check eingegangen | Gerade eben','Persönliche Auswertung | Innerhalb von 24 Stunden','Vor-Ort-Termin | Heizlast & Standort prüfen','Angebot inkl. Förderantrag | Wir kümmern uns']}},
  fenster:{name:'Fenster & Türen', desc:'Anzahl, Material und Zeitraum – Angebotsanfrage für Fensterbauer.', cats:['Leads','Handwerk'], brand:'#1d4ed8', logo:'Fensterwerk',
    start:{badge:'Angebot in 24 Stunden', title:'Neue Fenster – __besser dämmen__, Heizkosten senken', text:'Sag uns kurz, was du brauchst. Wir melden uns mit einem passenden Angebot.', image:'houseModern', cta:'Angebot anfordern'},
    steps:[{type:'icons', name:'Produkt', title:'Was suchst du?', layout:'grid', multi:true, options:[{label:'Fenster', icon:'sun'},{label:'Haustür', icon:'key'},{label:'Terrassentür', icon:'home'},{label:'Rollläden', icon:'shield'}]},
      {type:'icons', name:'Material', title:'Welches Material bevorzugst du?', options:[{label:'Kunststoff', sub:'Günstig & pflegeleicht', icon:'shield'},{label:'Holz', sub:'Natürlich & warm', icon:'tree'},{label:'Aluminium', sub:'Schlank & modern', icon:'sparkle'},{label:'Weiß ich noch nicht', icon:'question'}]},
      {type:'slider', name:'Anzahl', title:'Wie viele Fenster bzw. Türen?', min:1, max:30, step:1, def:6, unit:'Stück'},
      {type:'icons', name:'Zeitraum', title:'Wann soll eingebaut werden?', options:[{label:'So schnell wie möglich', icon:'rocket'},{label:'In 1–3 Monaten', icon:'calendar'},{label:'Später', icon:'clock'}]}],
    contact:{zip:true, message:true}},
  kueche:{name:'Küchenplanung', desc:'Stil, Form und Budget – Beratungstermin für Küchenstudios.', cats:['Termine','Verkauf'], brand:'#111827', logo:'Küchenhaus',
    start:{badge:'Kostenlose 3D-Planung', title:'Deine __neue Küche__ – geplant in 3 Schritten', text:'Erzähl uns, wovon du träumst. Wir planen deine Küche kostenlos in 3D.', image:'kitchenIsland', cta:'Planung starten', proof:{type:'avatars', text:'Über **1.200** geplante Küchen'}},
    steps:[{type:'cards', name:'Stil', title:'Welcher Stil gefällt dir?', options:[{label:'Modern & grifflos', image:'kitchen'},{label:'Landhaus', image:'kitchenWhite'},{label:'Natur & Holz', image:'kitchenWood'},{label:'Mit Theke', image:'kitchenBar'}]},
      {type:'icons', name:'Form', title:'Welche Form schwebt dir vor?', layout:'grid', options:[{label:'Küchenzeile', icon:'ruler'},{label:'L-Form', icon:'ruler'},{label:'U-Form', icon:'ruler'},{label:'Mit Insel', icon:'sparkle'}]},
      {type:'icons', name:'Budget', title:'Welches Budget hast du eingeplant?', options:[{label:'Bis 10.000 €', icon:'euro'},{label:'10.000 – 20.000 €', icon:'euro'},{label:'20.000 – 35.000 €', icon:'euro'},{label:'Über 35.000 €', icon:'euro'}]},
      {type:'calendar', name:'Termin', title:'Wann passt dir die Beratung?'}],
    contact:{title:'Fast geschafft! Wie erreichen wir dich?', button:'Termin anfragen'},
    thanks:{title:'Dein Termin ist angefragt!', text:'Wir bestätigen dir den Termin innerhalb von 24 Stunden.', steps:['Anfrage eingegangen | Gerade eben','Terminbestätigung | Per E-Mail','Beratung & 3D-Planung | Im Studio oder online']}},
  garten:{name:'Garten- & Landschaftsbau', desc:'Projekt, Fläche und Budget – Anfragen für GaLaBau-Betriebe.', cats:['Leads','Handwerk'], brand:'#3f6212', logo:'Grünwerk',
    start:{badge:'Planung kostenlos', title:'Mach aus deinem Garten deine __Lieblingsoase__', text:'Wähle dein Projekt und wir melden uns mit einem ersten Konzept.', image:'garden', cta:'Projekt starten'},
    steps:[{type:'cards', name:'Projekt', title:'Was möchtest du umsetzen?', multi:true, options:[{label:'Neuanlage', image:'gardenLawn'},{label:'Wege & Pflaster', image:'gardenPath'},{label:'Bepflanzung', image:'garden'},{label:'Pflege & Rückschnitt', image:'gardenWork'}]},
      {type:'slider', name:'Fläche', title:'Wie groß ist die Fläche?', min:20, max:2000, step:10, def:250, unit:'m²'},
      {type:'icons', name:'Budget', title:'Welchen Rahmen hast du eingeplant?', options:[{label:'Bis 5.000 €', icon:'euro'},{label:'5.000 – 15.000 €', icon:'euro'},{label:'15.000 – 40.000 €', icon:'euro'},{label:'Über 40.000 €', icon:'euro'}]}],
    contact:{zip:true, message:true}},
  maler:{name:'Maler-Kostenrechner', desc:'Räume, Fläche und Zustand – Preisspanne für Malerarbeiten.', cats:['Konfigurator','Handwerk'], brand:'#ea580c', logo:'Farbwerk',
    start:{badge:'Festpreis-Garantie', title:'Was kostet der __Maler__ für deine Räume?', text:'Berechne in 30 Sekunden eine Preisspanne – sauber, pünktlich, zum Festpreis.', image:'painter', cta:'Preis berechnen'},
    steps:[{type:'icons', name:'Arbeiten', title:'Was soll gemacht werden?', options:[{label:'Wände & Decken streichen', icon:'paint', unitPrice:14, unit:'m²'},{label:'Tapezieren & streichen', icon:'paint', unitPrice:24, unit:'m²'},{label:'Fassade', icon:'home', unitPrice:42, unit:'m²'}]},
      {type:'slider', name:'Fläche', title:'Wie groß ist die Fläche?', text:'Wohnfläche reicht als Schätzung.', min:10, max:300, step:5, def:80, unit:'m²', quantity:true},
      {type:'icons', name:'Zustand', title:'Wie ist der Zustand der Wände?', options:[{label:'Gut, nur neu streichen', icon:'check'},{label:'Kleine Risse & Löcher', icon:'wrench'},{label:'Stark beschädigt', icon:'hammer'}]}],
    pricing:{mode:'range', title:'Deine Preisspanne', cta:'Festpreis-Angebot anfordern'},
    contact:{zip:true}},
  umzug:{name:'Umzugskosten-Rechner', desc:'Wohnungsgröße, Strecke und Extras – Umzugsangebot mit Preisspanne.', cats:['Konfigurator','Dienstleistung'], brand:'#4f46e5', logo:'Umzug Express',
    start:{badge:'Festpreis in 60 Sekunden', title:'Was kostet dein __Umzug__?', text:'Stressfrei umziehen: Berechne jetzt deinen Preis und sichere dir deinen Wunschtermin.', image:'moving', cta:'Umzug berechnen'},
    steps:[{type:'icons', name:'Größe', title:'Wie groß ist deine aktuelle Wohnung?', layout:'grid', options:[{label:'1–2 Zimmer', icon:'box', price:690},{label:'3 Zimmer', icon:'box', price:1090},{label:'4 Zimmer', icon:'box', price:1490},{label:'Haus', icon:'home', price:2190}]},
      {type:'slider', name:'Entfernung', title:'Wie weit ziehst du?', min:1, max:800, step:1, def:25, unit:'km'},
      {type:'icons', name:'Extras', title:'Welche Extras brauchst du?', desc:'Mehrfachauswahl möglich', multi:true, required:false, options:[{label:'Ein- & Auspacken', icon:'box', price:390},{label:'Möbelmontage', icon:'wrench', price:290},{label:'Halteverbotszone', icon:'truck', price:120},{label:'Entrümpelung', icon:'x', price:350}]},
      {type:'calendar', name:'Termin', title:'Wann ist dein Wunschtermin?'}],
    loader:{anim:'flip', title:'Wir berechnen deinen Festpreis …', lines:['Volumen schätzen …','Strecke berechnen …','Preis vorbereiten …']},
    pricing:{mode:'from', prefix:'ab', title:'Dein Umzug', cta:'Festpreis sichern'},
    contact:{title:'Wohin dürfen wir dein Angebot senden?'}},
  reinigung:{name:'Gebäudereinigung', desc:'Objektart, Fläche und Turnus – Angebotsanfrage für Reinigungsfirmen.', cats:['Leads','Dienstleistung'], brand:'#0284c7', logo:'Klar & Rein',
    start:{badge:'Angebot in 24 Stunden', title:'Saubere Räume, __ohne Aufwand__', text:'Professionelle Reinigung für Büro, Praxis und Treppenhaus – planbar und zuverlässig.', image:'cleaningOffice', cta:'Angebot anfordern'},
    steps:[{type:'icons', name:'Objekt', title:'Was sollen wir reinigen?', layout:'grid', options:[{label:'Büro', icon:'building'},{label:'Praxis', icon:'heart'},{label:'Treppenhaus', icon:'home'},{label:'Gewerbe / Halle', icon:'factory'}]},
      {type:'slider', name:'Fläche', title:'Wie groß ist die Fläche?', min:50, max:5000, step:50, def:400, unit:'m²'},
      {type:'icons', name:'Turnus', title:'Wie oft soll gereinigt werden?', options:[{label:'Täglich', icon:'calendar'},{label:'2–3× pro Woche', icon:'calendar'},{label:'Wöchentlich', icon:'calendar'},{label:'Einmalig', icon:'sparkle'}]}],
    contact:{zip:true, message:true}},
  fitness:{name:'Probetraining Fitnessstudio', desc:'Ziel, Erfahrung und Termin – Probetrainings-Buchung für Studios.', cats:['Termine','Gesundheit'], brand:'#dc2626', logo:'Pulse Gym',
    start:{badge:'Probetraining gratis', title:'Starte jetzt mit deinem __Wunschziel__', text:'Sichere dir dein kostenloses Probetraining inklusive persönlicher Beratung.', image:'gym', cta:'Probetraining sichern', proof:{type:'avatars', text:'Über **2.000** Mitglieder trainieren schon'}},
    steps:[{type:'cards', name:'Ziel', title:'Was ist dein Ziel?', options:[{label:'Muskeln aufbauen', image:'gymBarbell'},{label:'Abnehmen & fitter werden', image:'gymRopes'},{label:'Kraft & Gesundheit', image:'gymWoman'},{label:'Beweglichkeit & Entspannung', image:'yoga'}]},
      {type:'icons', name:'Erfahrung', title:'Wie viel Trainingserfahrung hast du?', options:[{label:'Ich fange gerade an', icon:'rocket'},{label:'Ich habe schon trainiert', icon:'thumb'},{label:'Ich trainiere regelmäßig', icon:'star'}]},
      {type:'calendar', name:'Termin', title:'Wann möchtest du vorbeikommen?'}],
    contact:{title:'Auf welchen Namen dürfen wir buchen?', button:'Probetraining buchen'},
    thanks:{title:'Du bist dabei, {{vorname|dir}}!', text:'Wir freuen uns auf dich. Die Bestätigung kommt per E-Mail.', steps:['Buchung eingegangen | Gerade eben','Bestätigung | Per E-Mail','Probetraining | Mit persönlichem Coach']}},
  beauty:{name:'Kosmetik-Terminbuchung', desc:'Behandlung, Hauttyp und Termin – Buchungsanfrage für Kosmetikstudios.', cats:['Termine','Gesundheit'], brand:'#be185d', logo:'Studio Lumi',
    start:{badge:'Neukunden −15 %', title:'Gönn dir eine __Auszeit__', text:'Wähle deine Behandlung und deinen Wunschtermin – in unter einer Minute.', image:'spa', cta:'Termin wählen'},
    steps:[{type:'cards', name:'Behandlung', title:'Welche Behandlung wünschst du dir?', options:[{label:'Gesichtsbehandlung', sub:'60 Min.', image:'spa'},{label:'Massage', sub:'45 Min.', image:'spaMassage'},{label:'Pflege & Wellness', sub:'90 Min.', image:'spaProducts'},{label:'Anti-Aging', sub:'75 Min.', image:'spaFace'}]},
      {type:'icons', name:'Besuch', title:'Warst du schon einmal bei uns?', options:[{label:'Nein, ich bin neu', icon:'sparkle'},{label:'Ja, ich komme wieder', icon:'heart'}]},
      {type:'calendar', name:'Termin', title:'Wann passt es dir?'}],
    contact:{title:'Auf welchen Namen dürfen wir buchen?', button:'Termin anfragen'},
    thanks:{title:'Danke, {{vorname|dir}}!', text:'Wir bestätigen deinen Termin in Kürze per E-Mail.', steps:['Anfrage eingegangen | Gerade eben','Terminbestätigung | Per E-Mail','Deine Behandlung | Wir freuen uns auf dich']}},
  hochzeit:{name:'Hochzeitsfotograf', desc:'Datum, Paket und Location – Anfragen für Hochzeitsfotografen.', cats:['Leads','Gastro & Events'], brand:'#a16207', logo:'Lichtmomente',
    start:{badge:'Termine 2027 noch frei', title:'Eure Hochzeit, __für immer festgehalten__', text:'Erzählt uns kurz von eurem Tag – wir melden uns mit einem persönlichen Angebot.', image:'wedding', cta:'Verfügbarkeit prüfen'},
    steps:[{type:'cards', name:'Paket', title:'Wie viel soll begleitet werden?', options:[{label:'Trauung', sub:'ca. 2 Stunden', image:'weddingHands'},{label:'Halber Tag', sub:'Trauung bis Feier', image:'weddingWalk'},{label:'Ganzer Tag', sub:'Vom Getting Ready bis zur Party', image:'wedding'}]},
      {type:'text', name:'Datum', title:'Wann ist euer großer Tag?', placeholder:'z. B. 12. Juni 2027', required:false},
      {type:'text', name:'Location', title:'Wo feiert ihr?', placeholder:'Ort oder Location', required:false},
      {type:'icons', name:'Budget', title:'Welches Budget habt ihr eingeplant?', options:[{label:'Bis 1.500 €', icon:'euro'},{label:'1.500 – 2.500 €', icon:'euro'},{label:'Über 2.500 €', icon:'euro'}]}],
    contact:{title:'Wie erreichen wir euch?', message:true}},
  catering:{name:'Catering-Anfrage', desc:'Anlass, Gäste und Budget – Angebotsanfragen für Caterer und Eventlocations.', cats:['Leads','Gastro & Events'], brand:'#b45309', logo:'Tafelwerk',
    start:{badge:'Angebot in 24 Stunden', title:'Genuss für dein __Event__', text:'Vom Firmenevent bis zur Hochzeit – erzähl uns kurz, was du planst.', image:'catering', cta:'Angebot anfragen'},
    steps:[{type:'icons', name:'Anlass', title:'Was ist der Anlass?', layout:'grid', options:[{label:'Firmenevent', icon:'building'},{label:'Hochzeit', icon:'heart'},{label:'Geburtstag', icon:'gift'},{label:'Sonstiges', icon:'sparkle'}]},
      {type:'slider', name:'Gäste', title:'Mit wie vielen Gästen rechnest du?', min:10, max:500, step:5, def:60, unit:'Gäste'},
      {type:'icons', name:'Stil', title:'Welcher Stil passt?', options:[{label:'Fingerfood', icon:'star'},{label:'Buffet', icon:'users'},{label:'Gesetztes Menü', icon:'sparkle'},{label:'BBQ', icon:'flame'}]},
      {type:'calendar', name:'Datum', title:'Wann findet dein Event statt?'}],
    contact:{message:true}},
  autoankauf:{name:'Auto verkaufen', desc:'Marke, Kilometer und Zustand – Ankaufsanfragen für Autohäuser.', cats:['Leads','Verkauf'], brand:'#0f172a', logo:'Autohaus Nord',
    start:{badge:'Angebot in 24 Stunden', title:'Verkauf dein Auto __zum Bestpreis__', text:'Kostenlose Bewertung, faire Preise und sofortige Auszahlung.', image:'cars', cta:'Auto bewerten'},
    steps:[{type:'text', name:'Fahrzeug', title:'Welches Auto möchtest du verkaufen?', placeholder:'z. B. VW Golf 1.5 TSI', required:true},
      {type:'slider', name:'Baujahr', title:'Aus welchem Jahr ist es?', min:2000, max:2026, step:1, def:2018, unit:''},
      {type:'slider', name:'Kilometer', title:'Wie viele Kilometer hat es?', min:0, max:300000, step:5000, def:80000, unit:'km'},
      {type:'faces', name:'Zustand', title:'Wie ist der Zustand?'}],
    loader:{anim:'globe', title:'Wir prüfen den Marktwert …', lines:['Vergleichsfahrzeuge suchen …','Marktpreise prüfen …','Bewertung vorbereiten …']},
    contact:{title:'Wohin dürfen wir dein Angebot senden?'},
    thanks:{steps:['Bewertung eingegangen | Gerade eben','Dein Ankaufsangebot | Innerhalb von 24 Stunden','Besichtigung & Auszahlung | Am selben Tag']}},
  webdesign:{name:'Website-Projektanfrage', desc:'Projektart, Umfang, Budget – qualifizierte Anfragen für Agenturen.', cats:['Leads','Verkauf'], brand:'#7c3aed', logo:'Studio Pixel',
    start:{badge:'Antwort in 24 Stunden', title:'Deine neue Website, die __Kunden gewinnt__', text:'Beantworte 4 Fragen und erhalte eine erste Einschätzung zu Umfang, Zeit und Budget.', image:'laptop', cta:'Projekt anfragen', proof:{type:'reviews', score:5, count:64, source:'Google'}},
    steps:[{type:'icons', name:'Projekt', title:'Was dürfen wir für dich bauen?', layout:'grid', options:[{label:'Neue Website', icon:'rocket'},{label:'Relaunch', icon:'sparkle'},{label:'Online-Shop', icon:'box'},{label:'Landingpage', icon:'chart'}]},
      {type:'icons', name:'Umfang', title:'Wie umfangreich ist das Projekt?', options:[{label:'Bis 5 Seiten', icon:'check'},{label:'5 – 15 Seiten', icon:'check'},{label:'Mehr als 15 Seiten', icon:'check'}]},
      {type:'icons', name:'Budget', title:'Welches Budget hast du eingeplant?', options:[{label:'Bis 3.000 €', icon:'euro'},{label:'3.000 – 8.000 €', icon:'euro'},{label:'8.000 – 20.000 €', icon:'euro'},{label:'Über 20.000 €', icon:'euro'}]},
      {type:'icons', name:'Start', title:'Wann soll es losgehen?', options:[{label:'Sofort', icon:'rocket'},{label:'In 1–2 Monaten', icon:'calendar'},{label:'Später', icon:'clock'}]}],
    contact:{title:'Wie erreichen wir dich?', message:true}},
  steuer:{name:'Steuerberatung Erstgespräch', desc:'Situation, Anliegen und Termin – Mandantenanfragen für Kanzleien.', cats:['Termine','Dienstleistung'], brand:'#1e3a8a', logo:'Kanzlei Weber',
    start:{badge:'Erstgespräch kostenlos', title:'Steuern __entspannt erledigen__', text:'Sag uns kurz, worum es geht – wir melden uns für ein unverbindliches Erstgespräch.', image:'consulting', cta:'Erstgespräch anfragen'},
    steps:[{type:'icons', name:'Situation', title:'Wer bist du?', options:[{label:'Privatperson', icon:'user'},{label:'Selbstständig / Freiberufler', icon:'rocket'},{label:'GmbH / Unternehmen', icon:'building'},{label:'Gründer', icon:'sparkle'}]},
      {type:'icons', name:'Anliegen', title:'Wobei können wir helfen?', desc:'Mehrfachauswahl möglich', multi:true, options:[{label:'Steuererklärung', icon:'check'},{label:'Buchhaltung', icon:'chart'},{label:'Lohnabrechnung', icon:'users'},{label:'Gründungsberatung', icon:'rocket'},{label:'Steuern optimieren', icon:'piggy'}]},
      {type:'calendar', name:'Termin', title:'Wann passt dir das Erstgespräch?'}],
    contact:{title:'Wie erreichen wir dich?', button:'Termin anfragen'},
    thanks:{title:'Danke, {{vorname|dir}}!', text:'Wir bestätigen dein Erstgespräch in Kürze.', steps:['Anfrage eingegangen | Gerade eben','Terminbestätigung | Per E-Mail','Erstgespräch | Kostenlos und unverbindlich']}},
  restaurant:{name:'Restaurant-Feedback', desc:'Smiley-Bewertung, Lob und Kritik – Zufriedene landen bei Google.', cats:['Feedback','Gastro & Events'], brand:'#9f1239', logo:'Trattoria Sole',
    start:{badge:'Dauert nur 30 Sekunden', title:'Wie hat es dir __bei uns geschmeckt__?', text:'Dein Feedback hilft uns, jeden Abend ein bisschen besser zu werden.', image:'restaurant', cta:'Feedback geben', proof:{type:'none'}},
    steps:[{type:'faces', name:'Bewertung', title:'Wie war dein Besuch insgesamt?'},
      {type:'icons', name:'Highlights', title:'Was hat dir am besten gefallen?', multi:true, required:false, options:[{label:'Essen', icon:'star'},{label:'Service', icon:'users'},{label:'Ambiente', icon:'sparkle'},{label:'Preis/Leistung', icon:'euro'}]},
      {type:'text', name:'Kommentar', title:'Möchtest du uns noch etwas sagen?', placeholder:'Lob, Kritik, Wünsche …', multiline:true, required:false}],
    contact:{title:'Möchtest du eine Antwort von uns?', text:'Optional – lass uns deine E-Mail da, wenn wir uns melden dürfen.', phone:false, button:'Feedback senden'},
    thanks:{title:'Grazie mille!', text:'Danke für dein ehrliches Feedback. Wir freuen uns auf deinen nächsten Besuch.', recap:false, steps:['Feedback eingegangen | Gerade eben','Wir lesen jede Nachricht | Persönlich vom Team']}},
  azubi:{name:'Azubi-Bewerbung', desc:'Ausbildungsberuf, Abschluss und Start – Bewerbung ohne Anschreiben.', cats:['Recruiting'], brand:'#ea580c', logo:'Muster Bau',
    start:{badge:'Ausbildung 2027', title:'Starte deine Ausbildung bei uns – __in 60 Sekunden beworben__', text:'Kein Anschreiben, kein Lebenslauf nötig. Wir melden uns innerhalb von 48 Stunden.', image:'workshopTeam', cta:'Jetzt bewerben', proof:{type:'avatars', text:'**12** Azubis starten jedes Jahr bei uns'}},
    steps:[{type:'icons', name:'Beruf', title:'Welche Ausbildung interessiert dich?', options:[{label:'Anlagenmechaniker/in SHK', icon:'wrench'},{label:'Elektroniker/in', icon:'bolt'},{label:'Kaufmann/-frau für Büromanagement', icon:'chart'},{label:'Noch unsicher', icon:'question'}]},
      {type:'icons', name:'Abschluss', title:'Welchen Schulabschluss hast du (bald)?', options:[{label:'Hauptschulabschluss', icon:'check'},{label:'Mittlere Reife', icon:'check'},{label:'Abitur / Fachabitur', icon:'check'}]},
      {type:'icons', name:'Start', title:'Wann möchtest du starten?', options:[{label:'August 2026', icon:'calendar'},{label:'August 2027', icon:'calendar'},{label:'Erst Praktikum', icon:'rocket'}]}],
    contact:{title:'Wie erreichen wir dich?', text:'Am liebsten per WhatsApp oder Telefon.', button:'Bewerbung absenden'},
    thanks:{title:'Stark, {{vorname|danke}}!', text:'Deine Bewerbung ist da. Wir melden uns innerhalb von 48 Stunden.', recap:false, steps:['Bewerbung eingegangen | Gerade eben','Kurzes Telefonat | Innerhalb von 48 Stunden','Kennenlernen im Betrieb | Mit Probetag']}},
  pflege:{name:'Pflegekräfte-Recruiting', desc:'Qualifikation, Arbeitszeit und Bereich – Bewerbung in 60 Sekunden.', cats:['Recruiting','Gesundheit'], brand:'#0e7490', logo:'Pflege mit Herz',
    start:{badge:'Bis zu 4.200 € brutto', title:'Pflege, die __wertgeschätzt__ wird', text:'Feste Dienstpläne, faires Gehalt, echtes Team. Bewirb dich in 60 Sekunden – ohne Lebenslauf.', image:'nurse', cta:'Jetzt bewerben'},
    steps:[{type:'icons', name:'Qualifikation', title:'Welche Qualifikation hast du?', options:[{label:'Pflegefachkraft (examiniert)', icon:'shield'},{label:'Pflegehelfer/in', icon:'heart'},{label:'In Ausbildung', icon:'rocket'},{label:'Quereinsteiger/in', icon:'sparkle'}]},
      {type:'icons', name:'Arbeitszeit', title:'Welche Arbeitszeit wünschst du dir?', options:[{label:'Vollzeit', icon:'clock'},{label:'Teilzeit', icon:'clock'},{label:'Minijob', icon:'clock'}]},
      {type:'icons', name:'Bereich', title:'In welchem Bereich möchtest du arbeiten?', options:[{label:'Ambulant', icon:'car'},{label:'Stationär', icon:'building'},{label:'Egal', icon:'thumb'}]}],
    contact:{title:'Wie erreichen wir dich?', button:'Bewerbung absenden'},
    thanks:{title:'Danke, {{vorname|dir}}!', text:'Wir melden uns innerhalb von 48 Stunden bei dir.', recap:false, steps:['Bewerbung eingegangen | Gerade eben','Kurzes Telefonat | Innerhalb von 48 Stunden','Kennenlernen & Hospitation | Ganz entspannt']}},
  ferienhaus:{name:'Ferienhaus-Anfrage', desc:'Zeitraum, Gäste und Wünsche – Buchungsanfragen für Ferienhäuser und Hotels.', cats:['Leads','Gastro & Events'], brand:'#166534', logo:'Waldhaus am See',
    start:{badge:'Direkt buchen & sparen', title:'Deine __Auszeit__ im Grünen', text:'Frag jetzt deinen Wunschzeitraum an – ohne Buchungsgebühr.', image:'cabin', cta:'Verfügbarkeit prüfen'},
    steps:[{type:'text', name:'Zeitraum', title:'Wann möchtest du anreisen?', placeholder:'z. B. 14.–21. August', required:true},
      {type:'slider', name:'Gäste', title:'Wie viele Personen reisen?', min:1, max:10, step:1, def:2, unit:'Personen'},
      {type:'icons', name:'Wünsche', title:'Hast du besondere Wünsche?', multi:true, required:false, options:[{label:'Hund dabei', icon:'heart'},{label:'Sauna', icon:'flame'},{label:'Frühstück', icon:'sun'},{label:'Kinderbett', icon:'users'}]}],
    contact:{title:'Wohin dürfen wir dein Angebot senden?', message:true}}
};
/* Ohne KI-Anbindung: passende Branchen-Vorlage per Stichwort finden und mit Firmenname/Farbe anpassen */
var AI_WORDS = {bad:'bad badezimmer dusche wanne sanitär fliesen', dach:'dach dachdecker ziegel dachsanierung', waermepumpe:'wärmepumpe heizung heizungsbauer energie', fenster:'fenster tür türen rollladen glas', kueche:'küche küchenstudio küchenplanung', garten:'garten galabau landschaft pflaster rasen', maler:'maler streichen tapezieren fassade farbe', umzug:'umzug umzüge spedition möbel', reinigung:'reinigung gebäudereinigung putzen büro sauber', fitness:'fitness studio gym training probetraining sport', beauty:'kosmetik beauty spa massage nagel friseur', hochzeit:'hochzeit fotograf foto fotografie', catering:'catering event feier party buffet location', autoankauf:'auto autohaus fahrzeug ankauf kfz', webdesign:'website webdesign agentur marketing online shop', steuer:'steuer steuerberater kanzlei buchhaltung anwalt beratung', restaurant:'restaurant café gastronomie bewertung feedback essen', azubi:'azubi ausbildung lehrling auszubildende', pflege:'pflege pflegekraft altenpflege krankenpflege', ferienhaus:'ferienhaus ferienwohnung hotel urlaub unterkunft'};
function aiFallback(prompt, o){
  o = o || {}; var p = String(prompt || '').toLowerCase(), best = 'webdesign', score = 0;
  Object.keys(AI_WORDS).forEach(function(k){ var sc = 0; AI_WORDS[k].split(' ').forEach(function(w){ if(w && p.indexOf(w) >= 0) sc += w.length; }); if(sc > score){ score = sc; best = k; } });
  var sp = JSON.parse(JSON.stringify(SPECS[best]));
  if(o.company) sp.logo = o.company;
  if(o.brand) sp.brand = o.brand;
  sp.address = o.address === 'sie' ? 'sie' : 'du';
  sp.name = (o.company ? o.company + ' – ' : '') + sp.name;
  return {spec:sp, base:best, matched:score > 0};
}
Object.keys(SPECS).forEach(function(k){ var sp = SPECS[k]; TEMPLATES_EXTRA.push({id:k, make:function(){ return fromSpec(sp); }}); });

/* TapTell Strategiegespräch – eigener Vertriebs-Funnel (Button „Sales kontaktieren“ auf taptell.de).
   Aufbau wie ein Qualifizierungs-Funnel: Startseite mit Nutzen und Story, sechs Fragen mit Punkten,
   danach Weiche: passende Betriebe → Strategiegespräch, alle anderen → Live-Demo. */
function tTapTellSales(){
  var gp = P('Strategiegespräch',[
    B('badge',{text:'Du passt perfekt zu TapTell', align:'center'}),
    B('heading',{text:'Wähle deinen Termin für das ==Strategiegespräch==', level:2, align:'center', mb:8}),
    B('text',{text:'30 Minuten mit unserem Funnel-Experten – kostenlos und unverbindlich. Wir bereiten uns mit deinen Antworten vor.', align:'center', mb:18}),
    B('calendar',{label:'Wunschtermin', key:'termin'})
  ].concat(contact('Wie erreichen wir dich?', '', 'Termin anfragen')));
  var dp = P('Demo',[
    B('badge',{text:'Live-Demo · 20 Minuten', align:'center'}),
    B('heading',{text:'Lass uns mit einer ==Live-Demo== starten', level:2, align:'center', mb:8}),
    B('text',{text:'Für ein Strategiegespräch ist es noch etwas früh. In der Demo zeigen wir dir TapTell und bauen gemeinsam deinen ersten Funnel – danach kannst du direkt loslegen.', align:'center', mb:18}),
    B('calendar',{label:'Wunschtermin', key:'termin', duration:20})
  ].concat(contact('Wie erreichen wir dich?', '', 'Demo anfragen')));
  var thanks = P('Danke', done('Danke, {{vorname|wir freuen uns}}!', 'Wir bestätigen dir den Termin per E-Mail und melden uns vorher kurz bei dir. Bis bald!'), {hideProgress:true, allowBack:false});
  gp.next = thanks.id; dp.next = thanks.id;
  var last = P('Umsetzung',[B('choice',{question:'Wie möchtest du starten?', key:'umsetzung', options:[
    O('Ihr baut alles für uns','',{sub:'Wir haben keine Zeit dafür und wollen ein fertiges Ergebnis.', score:3}),
    O('Gemeinsam mit euch','',{sub:'Ihr baut den ersten Funnel, danach machen wir selbst weiter.', score:2}),
    O('Selbst mit TapTell','',{sub:'Wir möchten die Funnels selbst bauen und pflegen.', score:1}),
    O('Erst mal schauen','',{sub:'Wir wollen TapTell zuerst kennenlernen.', score:0})]})]);
  last.scoreRoutes = [{min:7, max:99, goto:gp.id}, {min:0, max:6, goto:dp.id}];
  return {name:'TapTell Strategiegespräch', desc:'Vertriebs-Funnel mit Qualifizierung: Strategiegespräch oder Live-Demo.', cats:['Leads','Verkauf'],
    theme:modern({primary:'#5b3df5', logoImg:'/assets/brand/taptell-logo.png', logoText:'TapTell', logoH:30}), settings:{currency:'EUR'},
    pages:[
      P('Start',[
        B('badge',{text:'Kostenloses Strategiegespräch', align:'center'}),
        B('heading',{text:'Lass uns deinen ==perfekten Funnel== planen.', align:'center', mb:10}),
        B('text',{text:'Beantworte **6 kurze Fragen** – so holen wir das Maximum aus 30 Minuten mit unserem Funnel-Experten heraus.', align:'center', mb:20}),
        B('button',{label:'Strategiegespräch vereinbaren'}),
        B('spacer',{height:20}),
        B('heading',{text:'Was du im Gespräch bekommst', level:3, align:'center', mb:12}),
        B('steps',{title:'', items:['Analyse | Wie kommen Anfragen, Feedback oder Bewerbungen heute bei dir an – und wo gehen sie verloren?','Ideen aus deiner Branche | Funnels, die bei Betrieben wie deinem funktionieren – mit echten Beispielen.','Dein Fahrplan | Welcher Funnel zuerst live geht und was er bringen soll.']}),
        B('spacer',{height:12}),
        B('testimonial',{quote:'„Heute weiß ich vor dem ersten Gespräch Maße, Budget und Wunschtermin. Wir planen statt hinterherzutelefonieren.“', name:'Lena Albrecht', role:'Küchenwerk Albrecht', stars:5}),
        B('spacer',{height:12}),
        B('heading',{text:'Wir bauen Funnels, die konvertieren.', level:3, align:'left', mb:8}),
        B('text',{text:'Wir sind Spezialisten für mobile Funnels, die gut aussehen und verkaufen. Doch unser Weg begann anders: Als Online-Marketing-Agentur **Localimpact** haben wir Websites, Kampagnen und Anzeigen für unsere Kunden umgesetzt – und immer häufiger Funnels gebaut, weil sie schlicht die besten Ergebnisse brachten.', align:'left', mb:10}),
        B('text',{text:'Irgendwann war klar: Darauf spezialisieren wir uns. Aus Anfrage-Funnels wurden Lösungen für Feedback, Bewerbungen und das Handwerk – und daraus **TapTell**.', align:'left', mb:6}),
        B('text',{text:'**Benjamin Nützel** · Gründer', align:'left', mb:18}),
        B('button',{label:'Jetzt Termin sichern'})
      ], {hideProgress:true}),
      P('Ziel',[B('choice',{question:'Was möchtest du mit TapTell erreichen?', key:'ziel', layout:'grid', options:[
        O('Mehr Anfragen & Kunden','',{sub:'Konfiguratoren, Lead-Funnels', score:1}),
        O('Feedback & Bewertungen','',{sub:'QR-Codes, Google-Bewertungen', score:1}),
        O('Mitarbeiter gewinnen','',{sub:'Bewerbungen ohne Lebenslauf', score:1}),
        O('Abläufe digitalisieren','',{sub:'Montageberichte, Checklisten', score:1}),
        O('Mehrere Ziele','',{sub:'Ich will alles an einem Ort', score:2})]})]),
      P('Branche',[B('choice',{question:'In welcher Branche bist du unterwegs?', key:'branche', layout:'grid', options:[
        O('Handwerk & Bau'),O('Gastronomie & Hotellerie'),O('Handel & Filialen'),O('Dienstleistung & Beratung'),O('Gesundheit & Beauty'),O('Agentur'),O('Sonstige')]})]),
      P('Größe',[B('choice',{question:'Wie viele Mitarbeiter hat dein Betrieb?', key:'mitarbeiter', layout:'grid', options:[
        O('Nur ich','',{score:0}),O('2–5','',{score:1}),O('6–20','',{score:2}),O('21–50','',{score:3}),O('51–200','',{score:3}),O('Mehr als 200','',{score:3})]})]),
      P('Erfahrung',[B('choice',{question:'Hast du schon mit Funnels gearbeitet?', key:'erfahrung', options:[
        O('Was ist ein Funnel?','',{score:0}),O('Noch nie selbst gebaut','',{score:0}),O('Ja, mit einem anderen Tool','',{score:1}),O('Ja, regelmäßig','',{score:1})]})]),
      P('Menge',[B('choice',{question:'Wie viele Anfragen, Feedbacks oder Bewerbungen möchtest du im Monat einsammeln?', key:'menge', layout:'grid', options:[
        O('Bis 50','',{score:0}),O('50–200','',{score:1}),O('200–1.000','',{score:2}),O('Mehr als 1.000','',{score:3})]})]),
      last, gp, dp, thanks
    ]};
}

/* Glückslos-Gewinnspiel (z. B. per NFC-Chip oder QR-Code am Tresen): ein Funnel, Zufall entscheidet.
   Gewinn-Seite mit eigenem Gutschein-Code und Konfetti, Nieten-Seite mit Einladung für morgen.
   Jede Ziehung landet als Eintrag im Dashboard (Gewinn/Niete + Code). */
function tGlueckslos(){
  var win = P('Gewinn',[
    B('badge',{text:'Glückwunsch', align:'center'}),
    B('heading',{text:'Du hast ==gewonnen!==', align:'center', mb:8}),
    B('text',{text:'Dein Gutschein ist ab sofort gültig. Zeig den Code einfach bei deinem nächsten Besuch.', align:'center', mb:18}),
    B('coupon',{label:'Gutschein-Code', title:'Gutschein', value:'15 %', text:'auf deinen nächsten Einkauf', validDays:30, key:'gutscheincode', hint:'Tipp: Mach einen Screenshot.'}),
    B('text',{text:'Einmal einlösbar, nicht mit anderen Aktionen kombinierbar, keine Barauszahlung.', align:'center', size:12, mb:0})
  ], {hideProgress:true, allowBack:false, confetti:true, submitOnEnter:true, autoButton:false});
  var lose = P('Niete',[
    B('image',{src:'/assets/common/niete.svg', alt:'', height:120, fit:'contain', radius:0, mb:10}),
    B('heading',{text:'Leider eine ==Niete==', align:'center', mb:8}),
    B('text',{text:'Heute hat das Glück jemand anderen gefunden. Morgen kannst du es wieder versuchen – vielleicht ist dann dein Gutschein dabei.', align:'center', mb:18}),
    B('text',{text:'**Danke fürs Mitmachen!** Schau morgen einfach wieder vorbei und scanne den Chip erneut.', align:'center'})
  ], {hideProgress:true, allowBack:false, submitOnEnter:true});
  var start = P('Los',[
    B('badge',{text:'Gewinnspiel', align:'center'}),
    B('heading',{text:'Zieh dein ==Glückslos==', align:'center', mb:8}),
    B('text',{text:'Ein Tipp genügt – mit etwas Glück gehört ein **15 % Gutschein** dir.', align:'center', mb:6}),
    B('lottery',{count:3, winRate:25, winPage:win.id, losePage:lose.id, prefix:'GLUECK', codeKey:'gutscheincode', key:'gewinnspiel', label:'Gewinnspiel', once:true, hint:'Ein Los pro Person und Tag. Teilnahme kostenlos.'})
  ], {hideProgress:true});
  return {name:'Glückslos-Gewinnspiel', desc:'Los ziehen per NFC oder QR: Zufall entscheidet über Gutschein oder Niete.', cats:['Leads','Verkauf'],
    theme:modern({primary:'#7c3aed', logoText:'Dein Logo', backButton:false}), settings:{currency:'EUR'},
    pages:[start, win, lose]};
}

var TEMPLATES = [
  {id:'gehlen-tisch', make:tGehlen}, {id:'gehlen-feedback', make:tGehlenFeedback}, {id:'beauty-feedback', make:tBeautyFeedback},{id:'koelner-zoo', make:tZoo}, {id:'extrablatt', make:tExtrablatt}, {id:'gehlen-montagebericht', make:tGehlenMontage}, {id:'schwimmbad', make:tSchwimmbad}, {id:'terrasse', make:tTerrasse}, {id:'solar', make:tSolar}, {id:'immo', make:tImmo}, {id:'strategy', make:tStrategy},
  {id:'montage', make:tMontage}, {id:'recruiting', make:tRecruiting}, {id:'quiz', make:tQuiz}, {id:'feedback', make:tFeedback}, {id:'abnahme', make:tAbnahme},
  {id:'freebie', make:tFreebie}, {id:'taptell-sales', make:tTapTellSales}, {id:'glueckslos', make:tGlueckslos}, {id:'blank', make:tBlank}
];
/* Branchen-Beispiele (taptell.de/fuer/…) automatisch aus BRANCH_FB, direkt nach Extrablatt */
(function(){
  var at = 0; TEMPLATES.forEach(function(t, i){ if(t.id === 'extrablatt') at = i + 1; });
  Array.prototype.splice.apply(TEMPLATES, [at, 0].concat(Object.keys(BRANCH_FB).map(function(k){ return {id:'fb-' + k, make:function(){ return tBranchFb(k); }}; })));
})();
/* Branchen-Vorlagen vor „Leerer Funnel“ einreihen */
Array.prototype.splice.apply(TEMPLATES, [TEMPLATES.length - 1, 0].concat(TEMPLATES_EXTRA));


/* Feste Layout-Werte aus Vorlagen-CSS in Theme-Einstellungen übernehmen, damit „Abstand oben“, Fortschrittsbalken und
   Button-Größe im Design-Tab wirken (eigenes CSS hätte sonst Vorrang). Ergebnis sieht identisch aus. Gibt true zurück, wenn etwas übernommen wurde. */
function liftCss(t){
  if(!t || !t.customCss) return false;
  var css = String(t.customCss), before = css, set = function(k, v){ if(t[k] == null || t[k] === '') t[k] = v; };
  var top = null, hg = null;
  css = css.replace(/(^|\n)\.fp\.prog-top \.fp-top\{padding-top:(\d+)px\}(?=\n|$)/, function(m, a, n){ top = +n; set('spTop', top); return a; });
  css = css.replace(/(^|\n)\.fp\.prog-top \.fp-prog\{margin:0 0 (\d+)px;height:(\d+)px;background:rgba\(43,42,43,\.1\)\}(?=\n|$)/, function(m, a, mb, h){ hg = +mb; set('spHead', hg); set('progH', +h); return a; });
  css = css.replace(/(^|\n)\.fp-body\{padding-top:(\d+)px\}(?=\n|$)/, function(m, a, n){ set('spContent', +n); return a; });
  /* Zeilenhöhe der Überschriften in die Einstellung übernehmen, damit der Regler im Design-Tab wirkt */
  css = css.replace(/(^|\n)\.fp-h1,\.fp-h2,\.fp-h3\{line-height:([\d.]+);?([^}\n]*)\}(?=\n|$)/, function(m, a, n, rest){ set('headingLh', +n); return rest ? a + '.fp-h1,.fp-h2,.fp-h3{' + rest + '}' : a; });
  css = css.replace(/\.fp-btn\{font-size:([^;{}]+);min-height:[^;{}]+;padding:(\d+)px (\d+)px\}/, function(m, fs, py, px){ if(t.btnPad == null || +t.btnPad === +py) t.btnPad = 19; set('btnPadX', +px); return '.fp-btn{font-size:'+fs+'}'; });
  /* Desktop-Werte relativ zu den Einstellungen statt fest */
  if(top != null) css = css.replace(/\.fp\.prog-top \.fp-top\{padding-top:(\d+)px\}/g, function(m, n){ return '.fp.prog-top .fp-top{padding-top:calc(var(--tpt,'+top+'px) + '+(n - top)+'px)}'; });
  if(hg != null) css = css.replace(/\.fp\.prog-top \.fp-prog\{margin-bottom:(\d+)px\}/g, function(m, n){ return '.fp.prog-top .fp-prog{margin-bottom:calc(var(--hg,'+hg+'px) + '+(n - hg)+'px)}'; });
  css = css.replace(/\n{2,}/g, '\n').replace(/^\n/, '');
  if(css === before) return false;
  t.customCss = css; return true;
}
/* Vorlagen einheitlich mittig: Überschriften, Texte, Badges, Fragen, Bewertungen, Vertrauens-Elemente und schmale Buttons.
   Listen, Eingabefelder und Antwort-Karten bleiben linksbündig (dort liest es sich besser). */
var CENTER = {heading:1, text:1, badge:1, trust:1, reviews:1, avatars:1, logos:1, voices:1, seals:1, facts:1, rating:1, countdown:1, choice:1, slider:1, button:1};
function centerPages(d){
  (d && d.pages || []).forEach(function(pg){ (pg.blocks || []).forEach(function(b){ if(CENTER[b.type] && b.props && b.props.align !== 'right') b.props.align = 'center'; }); });
  return d;
}
TEMPLATES.forEach(function(tp){ var mk = tp.make; tp.make = function(){ var d = mk(); liftCss(d.theme); if(tp.id !== 'blank') centerPages(d); return d; }; });

function newFunnel(tplId, overrides){
  var t = TEMPLATES.filter(function(x){return x.id===tplId;})[0] || TEMPLATES[TEMPLATES.length-1];
  return newFunnelFrom(t.make(), tplId, overrides);
}
/* Funnel aus fertigen Vorlagen-Daten (z. B. aus der KI-Erstellung) */
function newFunnelFrom(d, tplId, overrides){
  var now = Date.now();
  /* Neue Funnels zeigen das TapTell-Abzeichen in der Fußzeile (im Design-Tab ausblendbar) */
  var th = Object.assign({footBadge:true}, d.theme || {});
  return Object.assign({id:uid()+uid().slice(0,4), name:d.name, template:tplId, status:'draft', createdAt:now, updatedAt:now, theme:th, settings:Object.assign({currency:'EUR', basePrice:0, baseLabel:'Grundpreis', webhook:'', redirect:'', pixel:''}, d.settings||{}), pages:d.pages, stats:{views:0, starts:0, completes:0, pages:{}, daily:{}}}, overrides||{});
}

window.FS_T = {uid:uid, clone:clone, THEMES:THEMES, THEME_BASE:THEME_BASE, theme:theme, DEF:DEF, LIB:LIB, SECTIONS:SECTIONS, B:B, P:P, O:O, fromLib:fromLib, TEMPLATES:TEMPLATES, CATS:CATS, newFunnel:newFunnel, newFunnelFrom:newFunnelFrom, art:art, liftCss:liftCss, fromSpec:function(s){ return centerPages(fromSpec(s)); }, centerPages:centerPages, IMG:IMG, SPECS:SPECS, aiFallback:aiFallback};
})();

;
/* Admin uploads. Funnel images are embedded copies, so removing a library entry
   never invalidates a published funnel. The demo keeps the library in IndexedDB. */
var TTMedia = (function(){
  'use strict';
  var local, imported;
  var pageSize = 12;
  async function imageId(src){
    var digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(src));
    return Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2,'0')).join('');
  }
  function openLocal(){
    if(!local) local = new Promise(function(resolve, reject){
      var req = indexedDB.open('taptell-demo-media', 1);
      req.onupgradeneeded = () => req.result.createObjectStore('images', {keyPath:'id'});
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    }).catch(function(err){ local = null; throw err; });
    return local;
  }
  async function localTransaction(mode, run){
    var conn = await openLocal();
    return new Promise(function(resolve, reject){
      var tx = conn.transaction('images', mode), result = run(tx.objectStore('images'));
      tx.oncomplete = () => resolve(result && result.result);
      tx.onabort = () => reject(tx.error || new Error('Speichern abgebrochen'));
    });
  }
  async function storeImage(server, name, src){
    var row = {id:await imageId(src), name:name, src:src, added_at:new Date().toISOString()};
    if(server){
      var result = await server.from('media_images').upsert(row);
      if(result.error) throw result.error;
    } else await localTransaction('readwrite', st => st.put(row));
    return row;
  }
  async function remove(server, id){
    // A compact tombstone prevents the legacy import from resurrecting an image.
    if(server){
      var result = await server.from('media_images').update({src:null,name:''}).eq('id',id).select('id').single();
      if(result.error) throw result.error;
    } else await localTransaction('readwrite', st => st.put({id:id,src:null,name:''}));
  }
  async function importDemo(db){
    var found = new Map();
    function scan(value, label){
      if(typeof value === 'string'){
        if(/^data:image\/[^;,]+;base64,/i.test(value) && !found.has(value)) found.set(value,label);
      } else if(value && typeof value === 'object') Object.values(value).forEach(v => scan(v,label));
    }
    for(var f of db.funnels) scan([f.theme,f.pages,f.published,f.versions],f.name);
    for(var c of db.clients || []) scan(c.logo,c.name);
    scan(db.brand,'Brand-Kit');
    for(var [src,name] of found){
      var row = {id:await imageId(src),name:name,src:src,added_at:'1970-01-01T00:00:00Z'};
      await localTransaction('readwrite', function(st){
        var get = st.getKey(row.id);
        get.onsuccess = () => { if(get.result === undefined) st.add(row); };
      });
    }
  }
  async function list(server, db, page){
    var start = page * pageSize;
    if(server){
      var result = await server.from('media_images').select('id,name,src').not('src','is',null)
        .order('added_at',{ascending:false}).order('id').range(start,start+pageSize);
      if(result.error) throw result.error;
      return result.data;
    }
    if(!imported) imported = importDemo(db).catch(function(e){ imported = null; throw e; });
    await imported;
    var all = await localTransaction('readonly', st => st.getAll());
    return all.filter(r => r.src).sort((a,b) => b.added_at.localeCompare(a.added_at) || a.id.localeCompare(b.id)).slice(start,start+pageSize+1);
  }
  return {storeImage, remove, list, pageSize};
})();

var TTMail = (function(){
// Shared by the dashboard build and the Supabase mail sender.
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function samplePrice(funnel) {
  if (+funnel.settings?.basePrice) return +funnel.settings.basePrice;
  for (const page of funnel.pages || []) {
    for (const block of page.blocks || []) {
      for (const option of block.props?.options || []) {
        if (+option.price || +option.unitPrice) return +option.price || +option.unitPrice;
      }
    }
  }
  return 0;
}

function sampleLead(funnel) {
  const name = 'Max Mustermann', email = 'max@beispiel.de', phone = '+49 170 1234567';
  const values = {name, vorname:'Max', email, telefon:phone}, fields = [];
  // Einem Weg durch den Funnel folgen (jeweils erste Option, deren Sprungziel bzw. „Weiter zu“),
  // damit die Testmail keine Felder aus Zweigen enthält, die sich gegenseitig ausschließen.
  const pages = funnel.pages || [], seen = new Set();
  let i = 0;
  while (i >= 0 && i < pages.length && !seen.has(i)) {
    const page = pages[i]; seen.add(i);
    let jump = page.next || '';
    for (const block of page.blocks || []) {
      const {key, label, question, inputType, options, def} = block.props || {};
      if (block.type === 'choice' && options?.[0]?.goto) jump = options[0].goto;
      if (!key || !['choice','input','slider','rating','calendar','checkbox'].includes(block.type)) continue;
      const value = values[key] || (inputType === 'email' ? email : inputType === 'tel' ? phone : options?.[0]?.label || def || 'Beispiel');
      fields.push({key, label:label || question || page.name || key, type:block.type, inputType, value:String(value)});
    }
    const j = jump ? pages.findIndex((p) => p.id === jump) : -1;
    i = j >= 0 ? j : i + 1;
  }
  return {id:'test',name,email,phone,total:samplePrice(funnel),status:'neu',created_at:new Date().toISOString(),data:{fields}};
}

const money = (n, cur = 'EUR') => new Intl.NumberFormat('de-DE', { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(n || 0);
function varsFor(lead, funnel, origin) {
  const data = lead.data ?? {};
  const fields = data.fields ?? [];
  const v = Object.create(null);
  fields.forEach((f) => { if (f.key) v[f.key] = String(f.value ?? ''); });
  v.funnel = funnel.name ?? '';
  v.name = lead.name ?? v.name ?? '';
  v.vorname = v.vorname || String(lead.name ?? '').split(' ')[0] || '';
  v.email = lead.email ?? v.email ?? '';
  v.telefon = lead.phone ?? v.telefon ?? '';
  v.total = +lead.total ? money(+lead.total, funnel.settings?.currency) : '';
  v.datum = new Date(lead.created_at ?? Date.now()).toLocaleString('de-DE', { timeZone: 'Europe/Berlin' });
  const base = origin ? origin.replace(/\/$/, '') : '';
  v.link = base ? base + (/^https?:\/\/[^/]+$/.test(base) ? '/' : '') + '#contacts' : ''; // https://taptell.de/app#contacts
  return v;
}
function renderText(tpl, vars) {
  return String(tpl ?? '').replace(/\{\{\s*([\w.-]+)\s*(?:\|([^}]*))?\}\}/g, (_m, k, fb) => (vars[k] ? vars[k] : (fb ?? '').trim()));
}
function assetUrl(src, origin) {
  if (!src) return '';
  try {
    const url = new URL(src, origin || undefined);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
  } catch { return ''; }
}

function mailRender(html, v, primary) {
  const P = primary || '#18181b';
  return String(html || '')
    .replace(/<\/?(script|style|iframe|object|embed)[^>]*>/gi, '')
    .replace(/\son\w+="[^"]*"/gi, '')
    .replace(/\{\{\s*([\w.-]+)\s*(?:\|([^}]*))?\}\}/g, (_m, k, fb) => esc(v[k] ? v[k] : String(fb ?? '').trim()))
    .replace(/<p>/g, '<p style="margin:0 0 12px;font-size:15px;line-height:1.6;color:#3d424d">')
    .replace(/<h2>/g, '<h2 style="margin:0 0 10px;font-size:20px;line-height:1.3;color:#12141a">')
    .replace(/<h3>/g, '<h3 style="margin:0 0 8px;font-size:17px;line-height:1.35;color:#12141a">')
    .replace(/<(ul|ol)>/g, '<$1 style="margin:0 0 12px;padding-left:22px;font-size:15px;line-height:1.6;color:#3d424d">')
    .replace(/<hr>/g, '<hr style="border:0;border-top:1px solid #e6e8ec;margin:18px 0">')
    .replace(/<a data-btn="[^"]*" href="([^"]*)">|<a href="([^"]*)" data-btn="[^"]*">/g, (_m, h1, h2) => `<a href="${h1 || h2}" style="display:inline-block;background:${P};color:#ffffff;text-decoration:none;font-weight:600;font-size:14px;padding:12px 18px;border-radius:8px;margin:4px 0 12px">`)
    .replace(/<a href="([^"]*)">/g, `<a href="$1" style="color:${P}">`);
}

function renderAutomationEmail({config = {}, vars, kind, fields = [], funnel, origin, subject}) {
  const p = funnel.theme?.primary || '#1c2e3d';
  const logo = assetUrl(funnel.theme?.logoImg, origin);
  const images = new Map();
  for (const page of funnel.pages || []) for (const block of page.blocks || []) {
    for (const option of block.props?.options || []) if (option.img) images.set(option.label, assetUrl(option.img, origin));
  }
  const defaultBody = kind === 'confirm' ? 'Wir haben deine Anfrage erhalten und melden uns in Kürze bei dir.' : 'Es ist eine neue Anfrage über „{{funnel}}“ eingegangen.';
  const plain = config.body ?? defaultBody;
  const introHtml = mailRender(config.html ?? esc(plain).replace(/\n/g,'<br>'), vars, p);
  if (config.fields === false) fields = [];
  if (kind === 'confirm') fields = fields.filter(f => !['email','tel'].includes(f.inputType) && f.type !== 'checkbox');
  const rows = fields.filter((f) => f.value && f.type !== 'signature').map((f) => {
    const first = String(f.value).split(', ')[0], img = images.get(first);
    return `<tr><td style="padding:10px 0;border-bottom:1px solid #eef0f3;color:#737985;font-size:13px;width:42%;vertical-align:top">${esc(f.label)}</td>
      <td style="padding:10px 0;border-bottom:1px solid #eef0f3;font-size:14px;color:#12141a;vertical-align:top">${img ? `<img src="${esc(img)}" width="44" height="44" style="border-radius:6px;object-fit:cover;vertical-align:middle;margin-right:8px" alt="">` : ''}${esc(f.value)}</td></tr>`;
  }).join('');
  const answerTable = rows ? `<table width="100%" cellpadding="0" cellspacing="0">${rows}</table>` : '';
  const total = (config.total ?? (config.fields !== false)) ? vars.total : '';
  const totalBlock = total ? `<div style="background:#f5f6f8;border-radius:8px;padding:12px 14px;font-size:14px;color:#3d424d">Gesamt: <b style="color:#12141a">${esc(total)}</b></div>` : '';
  if (config.customLayout) {
    const slots = {nachricht_html:introHtml, antworten_html:answerTable, preis_html:totalBlock};
    return String(config.layoutHtml ?? '{{nachricht_html}}').replace(/\{\{\s*([\w.-]+)\s*(?:\|([^}]*))?\}\}/g,
      (_, key, fallback) => Object.hasOwn(slots, key) ? slots[key] : esc(key === 'betreff' ? subject : (vars[key] || (fallback || '').trim())));
  }
  const layoutVars = {...vars, betreff:subject};
  const heading = renderText(config.headingText ?? '{{betreff}}', layoutVars);
  const footer = renderText(config.footerText ?? (kind === 'confirm' ? '{{funnel}}' : 'Gesendet mit TapTell'), layoutVars);
  const button = renderText(config.buttonText ?? 'Im Dashboard öffnen', layoutVars);
  return `<!doctype html><html><body style="margin:0;background:#f5f6f8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f6f8;padding:32px 12px"><tr><td align="center">
  <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:12px;overflow:hidden;border:1px solid #e6e8ec">
    <tr><td style="height:4px;background:${esc(p)}"></td></tr>
    <tr><td style="padding:28px 32px 8px">${logo && config.showLogo !== false ? `<img src="${esc(logo)}" height="36" alt="" style="display:block;margin-bottom:20px">` : ''}
      ${heading ? `<h1 style="margin:0 0 8px;font-size:20px;line-height:1.3;color:#12141a">${esc(heading)}</h1>` : ''}
      <div style="font-size:15px;line-height:1.6;color:#3d424d">${introHtml}</div></td></tr>
    ${answerTable ? `<tr><td style="padding:16px 32px 4px">${answerTable}</td></tr>` : ''}
    ${totalBlock ? `<tr><td style="padding:12px 32px 0">${totalBlock}</td></tr>` : ''}
    ${kind === 'notify' && button && vars.link ? `<tr><td style="padding:24px 32px 0"><a href="${esc(vars.link)}" style="display:inline-block;background:${esc(p)};color:#fff;text-decoration:none;font-weight:600;font-size:14px;padding:12px 18px;border-radius:8px">${esc(button)}</a></td></tr>` : ''}
    ${footer ? `<tr><td style="padding:28px 32px;font-size:12px;color:#9aa0ab">${esc(footer)}</td></tr>` : ''}
  </table></td></tr></table></body></html>`;
}


function automationMessage(options) {
  const config = options.config || {};
  if (config.format === 'plain') {
    return {text:renderText(config.plainBody ?? config.body ?? '', options.vars)};
  }
  return {html:renderAutomationEmail(options)};
}

return {automationMessage, sampleLead, varsFor, renderText};})();
var TTReport = (function(){
// Monatsbericht für Kunden: Zahlen und E-Mail. Gemeinsam genutzt von lead-notify (Versand) und Dashboard (Vorschau).
const escR = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// gleiche Einteilung wie fKind() im Dashboard
function funnelKind(funnel) {
  const k0 = funnel.settings?.kind;
  if (['anfrage', 'feedback', 'bericht', 'bewerbung'].includes(k0)) return k0;
  const s = `${funnel.template ?? funnel.settings?.template ?? ''} ${funnel.name ?? ''}`.toLowerCase();
  if (/feedback|restaurant|bewertung|zufrieden|wie war/.test(s)) return 'feedback';
  if (/recruit|azubi|pflege|bewerb|job|karriere/.test(s)) return 'bewerbung';
  if (/montage|abnahme|bericht|protokoll/.test(s)) return 'bericht';
  if ((funnel.pages ?? []).some((p) => (p.blocks ?? []).some((b) => b.type === 'rating'))) return 'feedback';
  return 'anfrage';
}

// Monat als „2026-11“ nach deutscher Zeit
function monthKey(ts) {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit' }).formatToParts(new Date(ts));
  return p.find((x) => x.type === 'year').value + '-' + p.find((x) => x.type === 'month').value;
}
function monthBefore(key) { const [y, m] = key.split('-').map(Number); return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`; }
function monthName(key) { const [y, m] = key.split('-').map(Number); return ['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'][m - 1] + ' ' + y; }

function starsOf(fields) {
  for (const x of fields) {
    if (x.type !== 'rating') continue;
    const m = String(x.value ?? '').match(/^\s*(\d+(?:[.,]\d+)?)\s*\/\s*(\d+)/);
    if (m && +m[2]) return Math.max(1, Math.min(5, parseFloat(m[1].replace(',', '.')) / +m[2] * 5));
  }
  return 0;
}
function picks(x, options) {
  const v = String(x.value ?? ''), hit = (options[x.key] ?? []).filter((t) => t && (', ' + v + ', ').includes(', ' + t + ', '));
  return hit.length && hit.join(', ').length === v.length ? hit : v.split(', ').filter(Boolean);
}
const top = (map, n) => [...map].sort((a, b) => b[1] - a[1]).slice(0, n);

// funnels: Zeilen aus „funnels“, leads: Zeilen aus „leads“ ({funnel_id, created_at, data:{fields}})
function reportData({ funnels, leads, month }) {
  const kinds = {}, options = {};
  for (const f of funnels) {
    kinds[f.id] = funnelKind(f); options[f.id] = {};
    for (const p of f.pages ?? []) for (const b of p.blocks ?? []) if (b.type === 'choice' && b.props?.key) options[f.id][b.props.key] = (b.props.options ?? []).map((o) => o.label);
  }
  const prev = monthBefore(month), out = { month, name: monthName(month), prevName: monthName(prev), leads: 0, leadsPrev: 0, fb: 0, fbPrev: 0, avg: 0, avgPrev: 0, good: 0, lob: [], kritik: [], quotes: [] };
  let sum = 0, n = 0, sumP = 0, nP = 0, good = 0;
  const lob = new Map(), kritik = new Map(), quotes = [];
  for (const l of leads) {
    if (!kinds[l.funnel_id] || l.data?.test) continue;
    const k = monthKey(l.created_at); if (k !== month && k !== prev) continue;
    const now = k === month, fields = l.data?.fields ?? [];
    if (kinds[l.funnel_id] !== 'feedback') { now ? out.leads++ : out.leadsPrev++; continue; }
    const st = starsOf(fields);
    if (!now) { out.fbPrev++; if (st) { sumP += st; nP++; } continue; }
    out.fb++; if (st) { sum += st; n++; if (st >= 3.5) good++; }
    const crit = !!st && Math.round(st) <= 3;
    for (const x of fields) {
      const q = `${x.key ?? ''} ${x.label ?? ''}`;
      if (x.inputType === 'textarea' && String(x.value ?? '').trim()) { quotes.push({ t: String(x.value).trim(), st, at: Date.parse(l.created_at) }); continue; }
      if (x.type !== 'choice' || !x.value || /kontakt|r(ü|ue)ckruf|team|betreut/i.test(q)) continue;
      const m = /kritik|problem|gest(ö|oe)rt|verbesser|nicht/i.test(q) ? kritik : /lob|gefallen|gefiel|positiv/i.test(q) ? lob : crit ? kritik : lob;
      for (const t of picks(x, options[l.funnel_id])) m.set(t, (m.get(t) ?? 0) + 1);
    }
  }
  out.avg = n ? sum / n : 0; out.avgPrev = nP ? sumP / nP : 0; out.good = n ? Math.round(good / n * 100) : 0;
  out.lob = top(lob, 3); out.kritik = top(kritik, 3);
  // Stimmen: die jüngste kritische und die jüngsten positiven, höchstens drei
  quotes.sort((a, b) => b.at - a.at);
  const c = quotes.filter((x) => x.st && Math.round(x.st) <= 3).slice(0, 1);
  out.quotes = [...quotes.filter((x) => !c.includes(x)).slice(0, 3 - c.length), ...c].map((x) => ({ t: x.t.length > 220 ? x.t.slice(0, 218).trimEnd() + ' …' : x.t, st: Math.round(x.st) }));
  return out;
}

const num = (n, d = 0) => Number(n).toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d });
function trend(now, before, name, d = 0) {
  if (!before) return '';
  const x = Math.round((now - before) * 10 ** d) / 10 ** d;
  return x === 0 ? `wie im ${name}` : `${x > 0 ? '+' : '−'}${num(Math.abs(x), d)} zum ${name}`;
}
function reportMail({ client, data: r, url }) {
  const subject = `Dein Monat mit TapTell: ${r.name}`;
  const prev = r.prevName.split(' ')[0];
  const tiles = [];
  if (r.fb || r.fbPrev) {
    if (r.avg) tiles.push([num(r.avg, 1) + ' ★', 'Durchschnitt', trend(r.avg, r.avgPrev, prev, 1)]);
    tiles.push([num(r.fb), r.fb === 1 ? 'Feedback' : 'Feedbacks', trend(r.fb, r.fbPrev, prev)]);
  }
  if (r.leads || r.leadsPrev) tiles.push([num(r.leads), r.leads === 1 ? 'Anfrage' : 'Anfragen', trend(r.leads, r.leadsPrev, prev)]);
  const h = (t) => `<h2 style="margin:28px 0 10px;font-size:15px;line-height:1.3;color:#12141a">${t}</h2>`;
  const list = (rows, color) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows.map(([t, n]) => `<tr><td style="padding:7px 0;border-bottom:1px solid #eeeff2;font-size:15px;color:#3d424d"><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${color};margin-right:10px"></span>${escR(t)}</td><td align="right" style="padding:7px 0;border-bottom:1px solid #eeeff2;font-size:15px;font-weight:600;color:#12141a">${n}-mal</td></tr>`).join('')}</table>`;
  const html = `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escR(subject)}</title></head><body style="margin:0;background:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:28px 14px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px"><tr><td style="padding:30px 28px">
<p style="margin:0 0 6px;font-size:13px;color:#71717a">${escR(client)}</p>
<h1 style="margin:0 0 20px;font-size:24px;line-height:1.25;color:#12141a">Dein ${escR(r.name)}</h1>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${tiles.map(([v, l, t], i) => `<td width="${Math.floor(100 / tiles.length)}%" valign="top" style="padding:${i ? '0 0 0 8px' : '0'}"><div style="background:#f7f7f9;border-radius:12px;padding:14px"><div style="font-size:24px;font-weight:700;line-height:1.2;color:#12141a">${v}</div><div style="font-size:13px;color:#3d424d">${l}</div>${t ? `<div style="margin-top:4px;font-size:12px;color:#71717a">${t}</div>` : ''}</div></td>`).join('')}</tr></table>
${r.avg ? `<p style="margin:16px 0 0;font-size:15px;line-height:1.6;color:#3d424d">${r.good} % der Bewertungen hatten 4 oder 5 Sterne.</p>` : ''}
${r.lob.length ? h('Das kam gut an') + list(r.lob, '#16a34a') : ''}
${r.kritik.length ? h('Das wurde kritisiert') + list(r.kritik, '#dc2626') : ''}
${r.quotes.length ? h('Stimmen aus dem Monat') + r.quotes.map((q) => `<p style="margin:0 0 10px;padding:12px 14px;background:#f7f7f9;border-radius:12px;font-size:15px;line-height:1.55;color:#3d424d">${q.st ? `<span style="color:#d97706">${'★'.repeat(q.st)}</span><br>` : ''}${escR(q.t)}</p>`).join('') : ''}
${url ? `<p style="margin:26px 0 0"><a href="${escR(url)}" style="display:inline-block;background:#18181b;color:#ffffff;text-decoration:none;font-weight:600;font-size:15px;padding:12px 20px;border-radius:10px">Im Dashboard ansehen</a></p>` : ''}
</td></tr></table>
<p style="max-width:560px;margin:16px auto 0;font-size:12px;line-height:1.5;color:#71717a">Diesen Bericht bekommst du einmal im Monat. Du möchtest ihn nicht mehr? Sag kurz deinem Ansprechpartner bei TapTell Bescheid.</p>
</td></tr></table></body></html>`;
  return { subject, html, empty: !tiles.length || !(r.fb || r.leads) };
}

return {reportData, reportMail, monthKey, monthBefore, monthName, funnelKind};})();
(function(){
"use strict";
var T = window.FS_T, esc = FP.esc, uid = T.uid, clone = T.clone;
var $ = function(s, r){ return (r||document).querySelector(s); };
var $$ = function(s, r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };

/* ---------- icons ---------- */
var IP = {
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>', moon:'<path d="M20.5 14.5A8.5 8.5 0 019.5 3.5a8.5 8.5 0 1011 11z"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0113 0"/><path d="M16 4.5a3.5 3.5 0 010 7M21.5 20a6.5 6.5 0 00-4-6"/>',
  chart:'<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
  layout:'<rect x="3" y="3" width="18" height="18" rx="2.5"/><path d="M3 9h18M9 21V9"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>',
  plus:'<path d="M12 5v14M5 12h14"/>', search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  more:'<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
  edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/>',
  eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff:'<path d="M10.6 5.1A10.8 10.8 0 0112 5c6.5 0 10 7 10 7a17.6 17.6 0 01-2.6 3.6M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7c1.9 0 3.6-.6 5-1.4"/><path d="M9.9 9.9a3 3 0 004.2 4.2M3 3l18 18"/>',
  copy:'<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 01-1-1V4a1 1 0 011-1h10a1 1 0 011 1v1"/>',
  trash:'<path d="M3 6h18M8 6V4a1 1 0 011-1h6a1 1 0 011 1v2M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>',
  down:'<path d="M12 4v12M6 10l6 6 6-6"/><path d="M4 20h16"/>', up:'<path d="M12 20V8M6 14l6-6 6 6"/><path d="M4 4h16"/>',
  left:'<path d="M15 18l-6-6 6-6"/>', right:'<path d="M9 18l6-6-6-6"/>',
  chevUp:'<path d="M18 15l-6-6-6 6"/>', chevDown:'<path d="M6 9l6 6 6-6"/>',
  undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 010 11H11"/>', redo:'<path d="M15 14l5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 000 11H13"/>',
  mobile:'<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>', monitor:'<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
  sidebar:'<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M9 4v16"/>',
  boxi:'<rect x="3.5" y="4" width="17" height="16" rx="3"/><path d="M7.5 9h9M7.5 12.5h9M7.5 16h5"/>', share2:'<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.2 10.8l7.6-4.1M8.2 13.2l7.6 4.1"/>',
  history:'<path d="M3 12a9 9 0 109-9 9.7 9.7 0 00-6.7 2.8L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
  brush:'<path d="M14.5 4.5l5 5-7.5 7.5-5-5z"/><path d="M7 12l-2.6 2.6a2.4 2.4 0 000 3.4l.6.6c.9.9 2.5.9 3.4 0L11 16"/><path d="M17 2l5 5"/>',
  flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>', minus:'<path d="M5 12h14"/>', fit:'<path d="M4 9V5a1 1 0 011-1h4M15 4h4a1 1 0 011 1v4M20 15v4a1 1 0 01-1 1h-4M9 20H5a1 1 0 01-1-1v-4"/>', logic:'<path d="M8 6l-5 6 5 6M16 6l5 6-5 6"/>',
  fBold:'<path d="M7 5h6a3.5 3.5 0 010 7H7zM7 12h7a3.5 3.5 0 010 7H7z"/>',
  fItalic:'<path d="M10 5h8M6 19h8M14 5l-4 14"/>',
  fUnder:'<path d="M7 4v7a5 5 0 0010 0V4M5 20h14"/>',
  fHl:'<path d="M7 7h10M7 11h7"/><path d="M4 18c5-3.2 11-3.2 16 0"/>',
  inkDrop:'<path d="M12 3c-1.6 3.4-6.1 7.7-6.1 10.8a6.1 6.1 0 0 0 12.2 0C18.1 10.7 13.6 6.4 12 3Z"/><path d="M9 14a3 3 0 0 0 3 3"/>',
  fAccent:'<path d="M6 16l6-12 6 12M8.5 11h7"/><path d="M4 20h16" stroke-width="3"/>',
  fMark:'<path d="M9 15l-4 4h6l1-1"/><path d="M14 4l6 6-8 8-6-6z"/>',
  fSmall:'<path d="M3 18l5-12 5 12M4.8 14h6.4"/><path d="M16 12h5"/>',
  fBig:'<path d="M3 18l5-12 5 12M4.8 14h6.4"/><path d="M18.5 9.5v5M16 12h5"/>',
  fLeft:'<path d="M4 6h16M4 10h10M4 14h16M4 18h10"/>',
  fCenter:'<path d="M4 6h16M7 10h10M4 14h16M7 18h10"/>',
  fRight:'<path d="M4 6h16M10 10h10M4 14h16M10 18h10"/>',
  fClear:'<path d="M6 5h12M12 5l-3 14M4 21L20 3"/>',
  arrowHint:'<path d="M5 5c7 0 12 4 12 13"/><path d="M13 15l4 4 3-5"/>',
  rocket:'<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 00-2.91-.09z"/><path d="M12 15l-3-3a22 22 0 012-3.95A12.88 12.88 0 0122 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 01-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>',
  check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>', x:'<path d="M18 6L6 18M6 6l12 12"/>',
  heading:'<path d="M6 4v16M18 4v16M6 12h12"/>', type:'<path d="M4 7V5h16v2M9 19h6M12 5v14"/>',
  image:'<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
  images:'<rect x="2" y="6" width="14" height="14" rx="2"/><path d="M6 2h14a2 2 0 012 2v12"/><circle cx="7.5" cy="11" r="1.5"/><path d="M16 17l-4-4-8 7"/>',
  compare:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 2v20"/><path d="M8.5 10 6.5 12l2 2M15.5 10l2 2-2 2"/>',
  video:'<rect x="2" y="5" width="15" height="14" rx="2.5"/><path d="M17 10l5-3v10l-5-3"/>',
  badge:'<path d="M12 2l2.4 2.1 3.2-.3.8 3.1 2.8 1.6-1.2 3 1.2 3-2.8 1.6-.8 3.1-3.2-.3L12 22l-2.4-2.1-3.2.3-.8-3.1L2.8 15.5l1.2-3-1.2-3 2.8-1.6.8-3.1 3.2.3z"/>',
  list:'<path d="M9 6h12M9 12h12M9 18h12"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>',
  choice:'<rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/><circle cx="7" cy="7" r="1" /><circle cx="7" cy="17" r="1"/>',
  checks:'<path d="M3 7l2 2 4-4M3 17l2 2 4-4"/><path d="M13 6h8M13 12h8M13 18h8"/>',
  cursor:'<path d="M17 4h-2a3 3 0 00-3 3v10a3 3 0 003 3h2M7 4h2a3 3 0 013 3v10a3 3 0 01-3 3H7"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M4 7l8 6 8-6"/>',
  tel:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2"/>',
  align:'<path d="M4 6h16M4 10h16M4 14h10M4 18h12"/>',
  sliders:'<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  star:'<path d="M12 2.8l2.85 5.78 6.38.93-4.62 4.5 1.09 6.35L12 17.36 6.3 20.36l1.09-6.35-4.62-4.5 6.38-.93z"/>',
  gauge:'<path d="M12 14l4-4"/><path d="M3.3 19a10 10 0 1117.4 0"/>',
  calendar:'<rect x="3" y="4" width="18" height="17" rx="2.5"/><path d="M3 9h18M8 2v4M16 2v4"/>',
  upload:'<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2"/>',
  pen:'<path d="M3 21c3-1 5-3 6-6"/><path d="M15 4l5 5-9.5 9.5-5 1 1-5z"/><path d="M14 20h7"/>',
  checkbox:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 12l3 3 5-6"/>',
  pointer:'<path d="M5 3l14 8-6 2-2 6z"/>', send:'<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>',
  trendUp:'<path d="M7 17 17 7M8 7h9v9"/>', trendDown:'<path d="M7 7l10 10M17 8v9H8"/>', msg:'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/>', wa:'<path d="M20.5 11.6a8.5 8.5 0 0 1-12.6 7.4L3.5 20.5l1.5-4.3A8.5 8.5 0 1 1 20.5 11.6Z"/><path d="M9 8.6c.2-.5.5-.6.8-.6h.5c.2 0 .4.1.5.4l.6 1.5c.1.2 0 .5-.1.6l-.5.6c.4.9 1.2 1.7 2.1 2.1l.6-.5c.2-.1.4-.2.6-.1l1.5.6c.3.1.4.3.4.5v.5c0 .3-.1.6-.6.8-.6.3-1.4.3-2.2 0a7.4 7.4 0 0 1-3.8-3.8c-.3-.8-.3-1.6 0-2.2Z"/>', bell:'<path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>', clip:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM9 13l2 2 4-4"/>', userPlus:'<circle cx="10" cy="8" r="4"/><path d="M3 21a7 7 0 0 1 14 0M19 8v6M16 11h6"/>',
  gift:'<rect x="3" y="8" width="18" height="5" rx="1"/><path d="M5 13v8h14v-8M12 8v13M12 8c-2-4-6-4-6-1s6 1 6 1Zm0 0c2-4 6-4 6-1s-6 1-6 1Z"/>',
  receipt:'<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  tag:'<path d="M20.6 13.4l-7.2 7.2a2 2 0 01-2.8 0L3 13V3h10l7.6 7.6a2 2 0 010 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  quote:'<path d="M7 7h4v4c0 3-2 5-4 6M15 7h4v4c0 3-2 5-4 6"/>', shield:'<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/><path d="M9 12l2 2 4-4"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 015.8 1c0 2-3 3-3 3M12 17h.01"/>', clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  space:'<path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4"/>', minus:'<path d="M4 12h16"/>', code:'<path d="M8 6l-6 6 6 6M16 6l6 6-6 6"/>',
  
  link:'<path d="M10 13a5 5 0 007.5.5l3-3a5 5 0 00-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 00-7.5-.5l-3 3a5 5 0 007 7l1.7-1.7"/>',
  palette:'<circle cx="13.5" cy="6.5" r="1.2"/><circle cx="17.5" cy="10.5" r="1.2"/><circle cx="8.5" cy="7.5" r="1.2"/><circle cx="6.5" cy="12.5" r="1.2"/><path d="M12 2a10 10 0 000 20c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.4A5.6 5.6 0 0022 9.8C22 5.5 17.5 2 12 2z"/>',
  file:'<path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6"/>',
  layers:'<path d="M12 2l10 5-10 5L2 7z"/><path d="M2 17l10 5 10-5M2 12l10 5 10-5"/>',
  sparkles:'<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18"/>',
  zap:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', qr:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 17h4v4h-4"/>', print:'<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>', inbox:'<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5h13L22 12v6a2 2 0 01-2 2H4a2 2 0 01-2-2v-6z"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>', ext:'<path d="M15 3h6v6M10 14L21 3M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/>',
  refresh:'<path d="M21 12a9 9 0 11-3-6.7L21 8"/><path d="M21 3v5h-5"/>', funnel:'<path d="M3 4h18l-7 9v6l-4 2v-8z"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>', percent:'<path d="M19 5L5 19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
  euro:'<path d="M17 6.5A7 7 0 107 17.5 7 7 0 0017 17.5"/><path d="M4 10h9M4 14h9"/>', play:'<path d="M7 4.5v15l13-7.5z"/>',
  folder:'<path d="M3 6a2 2 0 012-2h4l2 2h8a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>', info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
  copy:'<rect x="8" y="3" width="8" height="4" rx="1"/><path d="M16 5h2a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2h2"/>', paste:'<rect x="8" y="3" width="8" height="4" rx="1"/><path d="M16 5h2a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2h2M12 11v6M9 14l3 3 3-3"/>',
  dup:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M4 16V5a1 1 0 011-1h11"/>', branch:'<circle cx="6" cy="5" r="2.5"/><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="8" r="2.5"/><path d="M6 7.5v9M18 10.5c0 4-6 3-11 6.5"/>',
  split:'<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M12 4v16"/><path d="M6.5 15l1.5-5 1.5 5M7 13.5h2M14.5 10h1.7a1.2 1.2 0 010 2.5h-1.7zm0 2.5h2a1.25 1.25 0 010 2.5h-2z"/>'
};
var I = function(n, s){ return '<svg class="i" viewBox="0 0 24 24"'+(s?' style="width:'+s+'px;height:'+s+'px"':'')+'>'+(IP[n]||'')+'</svg>'; };

/* ---------- persistence ---------- */
var KEY = 'funnelstudio.v1';
var db;
function loadDb(){ try{ var s = localStorage.getItem(KEY); if(s) return JSON.parse(s); }catch(e){} return null; }
var saveT = null, saveWarned = false;
function save(now){
  clearTimeout(saveT); saveT = null;
  var go = REMOTE ? function(){ syncRemote(); } : function(){ try{ if(db && db.funnels) fixSlugs(); localStorage.setItem(KEY, JSON.stringify(db)); setSaved(true); }catch(e){ setSaved(false); if(!saveWarned){ saveWarned = true; toast('Lokaler Speicher voll oder gesperrt – Daten bleiben nur bis zum Neuladen erhalten.'); } } };
  setSaved(null);
  if(now) go(); else saveT = setTimeout(function(){ saveT = null; go(); }, REMOTE ? 1000 : 350);
}
var savedState = true;
function savedLabel(s){ return s === null ? 'Speichert …' : s === 'backup' ? 'Versionsbackup ausstehend' : s ? I('check',13)+' Gespeichert' : 'Nicht gespeichert'; }
function setSaved(s){ savedState = s; var el = $('#svst'); if(el) el.innerHTML = savedLabel(s); }

var NAMES = ['Lena Hoffmann','Jonas Becker','Sophie Wagner','Felix Schulz','Marie Koch','Paul Richter','Anna Klein','Lukas Wolf','Laura Neumann','Tim Schwarz','Julia Zimmermann','David Krüger','Sarah Hartmann','Max Lange','Nina Werner','Jan Schmitt','Hannah Braun','Leon Fischer'];
var STATUSES = [['neu','Neu'],['kontaktiert','Kontaktiert'],['angebot','Angebot'],['gewonnen','Gewonnen'],['verloren','Verloren']];
var dayKey = function(ts){ var d = new Date(ts); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };

function seed(){
  var d = {version:2, funnels:[], leads:[], clients:[], users:[], brand:T.theme('clean'), defaults:{webhook:''}, fonts:{google:[], uploaded:[]}, createdAt:Date.now()};
  var c1 = {id:uid(), name:'Muster Holzbau GmbH', contact:'info@musterholzbau.de', logo:'', createdAt:Date.now()-25*864e5};
  var c2 = {id:uid(), name:'Sonnig Solar KG', contact:'kontakt@sonnig-solar.de', logo:'', createdAt:Date.now()-12*864e5};
  d.clients = [c1, c2];
  d.users = [{id:uid(), email:'admin@demo.de', password:'demo', name:'Benjamin', role:'admin'}, {id:uid(), email:'kunde@musterholzbau.de', password:'demo', name:'Thomas Muster', role:'client', clientId:c1.id}];
  var f1 = T.newFunnel('terrasse'); f1.status = 'live'; f1.createdAt = Date.now() - 20*864e5;
  var f2 = T.newFunnel('strategy'); f2.createdAt = Date.now() - 9*864e5;
  var f3 = T.newFunnel('abnahme'); f3.status = 'live'; f3.createdAt = Date.now() - 30*864e5;
  f1.clientId = c1.id; f1.shared = true; f3.clientId = c1.id; f3.shared = false;
  d.funnels = [f1, f2, f3];
  // demo stats + leads for f1
  var rnd = function(a,b){ return a + Math.floor(Math.random()*(b-a+1)); };
  /* Bausteine über ihren Feldnamen finden, nicht über die Position: Vorlagen ändern sich */
  var byKey = function(k){ return FP.allBlocks(f1).filter(function(b){ return b.props.key === k; })[0]; };
  var mat = byKey('material'), ex = byKey('extras'), when = byKey('zeitraum');
  var totalViews = 0, totalLeads = 0;
  for(var i=13;i>=0;i--){
    var ts = Date.now() - i*864e5, v = rnd(28,64), l = rnd(1,Math.max(2,Math.round(v*0.09)));
    f1.stats.daily[dayKey(ts)] = {v:v, l:l}; totalViews += v; totalLeads += l;
    for(var k=0;k<Math.min(l,2);k++){
      var ans = {};
      ans.material = mat.props.options[rnd(0,3)].id; ans.flaeche = rnd(12,60);
      ans.extras = ex.props.options.filter(function(){ return Math.random() < .4; }).map(function(o){ return o.id; });
      ans.zeitraum = when.props.options[rnd(0,3)].id;
      var name = NAMES[rnd(0,NAMES.length-1)];
      ans.name = name; ans.email = name.toLowerCase().replace(/ä/g,'ae').replace(/ü/g,'ue').replace(/ö/g,'oe').replace(' ','.')+'@beispiel.de'; ans.telefon = '+49 17'+rnd(0,9)+' '+rnd(1000000,9999999); ans.einwilligung = true;
      var tot = FP.computeTotal(f1, ans);
      d.leads.push({id:uid(), funnelId:f1.id, funnelName:f1.name, createdAt:ts - rnd(0,8e7), name:name, email:ans.email, phone:ans.telefon, answers:ans, fields:FP.readable(f1, ans), total:tot.total, items:tot.items, status:['neu','neu','kontaktiert','angebot','gewonnen','verloren'][rnd(0,5)], notes:'', demo:true}); Object.assign(d.leads[d.leads.length - 1], visitDemo(f1, d.leads.length));
    }
  }
  f1.stats.views = totalViews; f1.stats.starts = Math.round(totalViews*0.62); f1.stats.completes = totalLeads;
  var c = f1.stats.views, fac = [1,.64,.9,.89,.9,.88,.85]; f1.pages.forEach(function(p, ix){ c = Math.round(c * (fac[ix]||.85)); f1.stats.pages[p.id] = c; });
  f1.pages.slice(-1).forEach(function(p){ f1.stats.pages[p.id] = totalLeads; });
  f1.demo = true;
  /* Demo-Feedback mit Bewertungen, damit Sterne und Feedback-Ansicht etwas zeigen */
  try {
    var f4 = T.newFunnel('restaurant'); f4.status = 'live'; f4.createdAt = Date.now() - 12*864e5; f4.demo = true; d.funnels.push(f4);
    var FBT = ['Super Pasta, der Service war sehr aufmerksam.', 'Lange auf das Essen gewartet, sonst okay.', 'Leider kalt serviert und niemand hat nachgefragt.', 'Wir kommen gerne wieder!', ''];
    [5, 2, 4, 1, 5, 3].forEach(function(stars, n){
      var ans = {}, name = NAMES[rnd(0, NAMES.length - 1)];
      FP.allBlocks(f4).forEach(function(b){ var k = b.props.key; if(!k) return;
        if(b.type === 'rating') ans[k] = Math.min(stars, FP.rateMax(b.props));
        else if(b.type === 'choice') ans[k] = (b.props.options || []).filter(function(){ return Math.random() < .5; }).map(function(o){ return o.id; });
        else if(b.type === 'input' && b.props.inputType === 'email') ans[k] = name.toLowerCase().replace(/ä/g,'ae').replace(/ü/g,'ue').replace(/ö/g,'oe').replace(' ','.')+'@beispiel.de';
        else if(b.type === 'input' && b.props.inputType === 'textarea') ans[k] = FBT[stars >= 4 ? (n % 2 ? 3 : 0) : stars === 3 ? 1 : 2];
        else if(b.type === 'input' && /name/i.test(k)) ans[k] = name;
      });
      d.leads.push({id:uid(), funnelId:f4.id, funnelName:f4.name, createdAt:Date.now() - n*5e6 - rnd(0, 3e6), name:name, email:Object.keys(ans).map(function(k){ return ans[k]; }).filter(function(v){ return typeof v === 'string' && /@/.test(v); })[0] || '', phone:'', answers:ans, fields:FP.readable(f4, ans), total:0, items:[], status:n < 2 ? 'neu' : 'kontaktiert', notes:'', demo:true}); Object.assign(d.leads[d.leads.length - 1], visitDemo(f4, n));
    });
  } catch(e){}
  d.leads.sort(function(a,b){ return b.createdAt - a.createdAt; });
  return d;
}

/* ---------- app state ---------- */
var S = {view:'funnels', fid:null, pi:0, sel:null, rtab:'page', ltab:'elements', device:'mobile', filter:'all', q:'', cf:{funnel:'all', status:'all', q:'', code:'all', kind:'all', low:false}, csel:{}, afid:null, tcat:'Alle', hist:[], fut:[], lastSnap:0, libq:''};
function F(){ return db.funnels.filter(function(f){ return f.id === S.fid; })[0]; }
function getF(id){ return db.funnels.filter(function(f){ return f.id === id; })[0]; }
/* ---- Papierkorb ----
   Löschen schiebt den Funnel in den Papierkorb: sofort offline, aber mit Statistik, Versionen, Automationen und
   Kontakten erhalten. Endgültig weg ist er erst, wenn er dort gelöscht oder der Papierkorb geleert wird. */
function trashOk(){ return !REMOTE || HAS_TRASH === true; }
function trashFunnel(f){
  if(!f) return;
  if(STALE) return toast('Einen Moment, die Daten werden gerade aktualisiert');
  if(!trashOk()){ /* Datenbank ohne Papierkorb-Spalten: endgültig löschen wie bisher */
    return confirmBox('Funnel löschen?','„'+f.name+'“ wird dauerhaft gelöscht. Bestehende Kontakte bleiben erhalten.','Löschen',function(){ db.funnels = db.funnels.filter(function(x){ return x.id !== f.id; }); save(); render(); toast('Funnel gelöscht'); }, true);
  }
  f.deletedStatus = f.status; f.status = 'draft'; f.deletedAt = Date.now(); f._dirty = null;
  db.funnels = db.funnels.filter(function(x){ return x.id !== f.id; });
  (db.trash || (db.trash = [])).unshift(f);
  if(S.view === 'editor' && S.fid === f.id) S.view = 'funnels';
  save(); render();
  toast('„' + f.name + '“ ist im Papierkorb' + (f.deletedStatus === 'live' ? ' und offline' : ''), 'Rückgängig', function(){ restoreFunnel(f.id); });
}
function restoreFunnel(id){
  var f = (db.trash || []).filter(function(x){ return x.id === id; })[0]; if(!f) return;
  if(STALE) return toast('Einen Moment, die Daten werden gerade aktualisiert');
  f.status = f.deletedStatus === 'live' ? 'live' : 'draft'; f.deletedAt = null; f.deletedStatus = null; f._dirty = null;
  db.trash = db.trash.filter(function(x){ return x.id !== id; });
  db.funnels.unshift(f);
  save(); render();
  toast('„' + f.name + '“ ist wiederhergestellt' + (f.status === 'live' ? ' und wieder live' : ''));
}
function purgeFunnels(ids){
  db.trash = (db.trash || []).filter(function(x){ return ids.indexOf(x.id) < 0; });
  save(); render();
}
function trashModal(){
  if(!isAdmin()) return;
  var body = function(){
    var list = db.trash || [];
    if(!list.length) return '<div class="empty trash-empty">'+I('trash',20)+'<b>Der Papierkorb ist leer</b><span>Gelöschte Funnels landen hier, bis du sie endgültig löschst.</span></div>';
    return '<p class="hint" style="margin:0 0 12px">Funnels im Papierkorb sind offline. Statistik, Versionen und Kontakte bleiben erhalten, bis du sie endgültig löschst.</p><div class="trash-list">'
      + list.map(function(f){ return '<div class="trash-row"><div class="tr-nm"><b>'+esc(f.name)+'</b><span>Gelöscht '+fmtRel(f.deletedAt)+(f.deletedStatus === 'live' ? ' · war live' : '')+'</span></div>'
        + '<button class="btn sm" data-restore="'+f.id+'">'+I('undo',13)+'Wiederherstellen</button><button class="btn sm ghost danger" data-purge="'+f.id+'">Endgültig löschen</button></div>'; }).join('') + '</div>';
  };
  modal({title:'Papierkorb', sub:(db.trash || []).length + ' Funnel' + ((db.trash || []).length === 1 ? '' : 's'), body:body(),
    foot:'<button class="btn danger" data-empty'+((db.trash || []).length ? '' : ' disabled')+'>'+I('trash',14)+'Papierkorb leeren</button><span style="flex:1"></span><button class="btn" data-close>Schließen</button>',
    onOpen:function(el, close){
      var redraw = function(){ var b = el.querySelector('.mb') || el.querySelector('.modal-body'); if(b) b.innerHTML = body(); var e = el.querySelector('[data-empty]'); if(e) e.disabled = !(db.trash || []).length; var sub = el.querySelector('.mh p'); if(sub) sub.textContent = (db.trash || []).length + ' Funnel' + ((db.trash || []).length === 1 ? '' : 's'); };
      el.addEventListener('click', function(e){
        var r = e.target.closest('[data-restore]'), p = e.target.closest('[data-purge]'), em = e.target.closest('[data-empty]');
        if(r){ restoreFunnel(r.getAttribute('data-restore')); redraw(); if(!(db.trash || []).length) close(); }
        else if(p){ var f = (db.trash || []).filter(function(x){ return x.id === p.getAttribute('data-purge'); })[0]; if(!f) return;
          confirmBox('Endgültig löschen?', '„'+f.name+'“ wird mit Statistik, Versionen und Automationen gelöscht. Kontakte bleiben erhalten. Das lässt sich nicht rückgängig machen.', 'Endgültig löschen', function(){ purgeFunnels([f.id]); toast('Endgültig gelöscht'); redraw(); }, true); }
        else if(em && !em.disabled){ var n = (db.trash || []).length;
          confirmBox('Papierkorb leeren?', n + ' Funnel' + (n === 1 ? ' wird' : 's werden') + ' mit Statistik, Versionen und Automationen gelöscht. Kontakte bleiben erhalten. Das lässt sich nicht rückgängig machen.', 'Endgültig löschen', function(){ purgeFunnels((db.trash || []).map(function(x){ return x.id; })); toast('Papierkorb geleert'); redraw(); }, true); }
      });
    }});
}
function curPage(){ var f = F(); return f && f.pages[S.pi]; }
function selBlock(){ var p = curPage(); if(!p || !S.sel) return null; return p.blocks.filter(function(b){ return b.id === S.sel; })[0] || null; }
function findBlock(f, id){ var r = null; f.pages.forEach(function(p, pi){ p.blocks.forEach(function(b, bi){ if(b.id === id) r = {page:p, pi:pi, bi:bi, b:b}; }); }); return r; }
/* ================= Entwurf, Live-Stand und Versionen =================
   Autospeichern sichert den Entwurf. Online geht nur, was mit „Veröffentlichen“ als Live-Stand (f.published) übernommen wird.
   Dazu je Funnel wenige Backups (f.versions): bei jedem Veröffentlichen und automatisch alle 10 Minuten beim Bearbeiten. */
var HAS_PUB = !REMOTE_CFG(), HAS_VT = false, OPENED = {}, VSNAP = {}, VSAVED = {}; /* im Demo-Modus immer; mit Supabase erst nach versionen.sql */
function REMOTE_CFG(){ var c = window.FS_CONFIG || {}; return !!(c.supabaseUrl && c.supabaseAnonKey); }
function fState(f){ return {name:f.name, theme:clone(f.theme), settings:clone(f.settings), pages:clone(f.pages)}; }
function fSig(x){ var st = x.settings || {}; if(st.automation && st.automation.log){ st = Object.assign({}, st, {automation:Object.assign({}, st.automation)}); delete st.automation.log; if(!Object.keys(st.automation).length) delete st.automation; } if(st.codes){ st = Object.assign({}, st); delete st.codes; } return JSON.stringify([x.theme, st, (x.pages || []).map(function(p){ if(!p.lg) return p; p = Object.assign({}, p); delete p.lg; return p; })]); } /* lg = Kartenposition im Logik-Builder, für den Live-Stand egal */
function pubDirty(f){ if(!f || f.status !== 'live' || !f.published) return false; if(f._dirty == null) f._dirty = fSig(f.published) !== fSig(f); return f._dirty; }
function addVersion(f, kind, label){
  f.versions = f.versions || [];
  var st = fState(f), last = f.versions[0];
  if(kind === 'auto' && last && fSig(last) === fSig(st)) return;
  f.versions.unshift(Object.assign({id:uid(), at:Date.now(), kind:kind, label:label || ''}, st));
  /* behalten: die 4 letzten Veröffentlichungen und die 8 letzten automatischen Stände */
  var pub = 0, auto = 0; f.versions = f.versions.filter(function(v){ return v.kind === 'publish' ? ++pub <= 4 : ++auto <= 8; });
}
function publishNow(f){
  addVersion(f, 'publish', 'Veröffentlicht');
  f.published = Object.assign({at:Date.now()}, fState(f)); f.status = 'live'; f._dirty = false; f.updatedAt = Date.now(); save(true);
}
function autoVersion(f){ if(!f) return; var now = Date.now(); if(f._av && now - f._av < 10 * 60000) return; f._av = now; addVersion(f, 'auto', 'Automatisch gesichert'); }
function restoreVersion(f, v, msg){
  addVersion(f, 'auto', 'Vor dem Wiederherstellen');
  var log = chLog(f); f.theme = clone(v.theme); f.settings = clone(v.settings); f.pages = clone(v.pages); chSet(f, log); /* Notizen gehören zur Zeitachse, nicht zur Version */ if(v.name) f.name = v.name;
  f._dirty = null; S.hist = []; S.fut = []; S.sel = null; S.pi = Math.min(S.pi, f.pages.length - 1); f.updatedAt = Date.now(); save(true);
  if(S.view === 'editor') renderEditor(); toast(msg || 'Version wiederhergestellt – noch nicht veröffentlicht');
}
function ago(ts){ var m = Math.round((Date.now() - ts) / 60000); if(m < 1) return 'gerade eben'; if(m < 60) return 'vor '+m+' Min.'; var h = Math.round(m / 60); if(h < 24) return 'vor '+h+' Std.'; var d = Math.round(h / 24); return d === 1 ? 'gestern' : 'vor '+d+' Tagen'; }
function fmtTs(ts){ var d = new Date(ts); return d.toLocaleDateString('de-DE', {day:'2-digit', month:'2-digit'})+', '+d.toLocaleTimeString('de-DE', {hour:'2-digit', minute:'2-digit'})+' Uhr'; }
function versionsModal(f){
  f = f || F(); if(!f) return;
  var body = function(){
    var vs = f.versions || [], h = '';
    if(f.published) h += '<div class="vrow live"><span class="vi">'+I('rocket',14)+'</span><div class="vt"><b>Aktueller Live-Stand</b><span>Veröffentlicht '+ago(f.published.at)+' · '+fmtTs(f.published.at)+'</span></div>'+(pubDirty(f) ? '<button class="btn sm" data-vlive>Änderungen verwerfen</button>' : '<span class="pill live">Online</span>')+'</div>';
    if(!vs.length) h += '<div class="hint" style="margin:8px 0 0">Noch keine Backups. Sie entstehen beim Veröffentlichen und automatisch alle 10 Minuten, während du arbeitest.</div>';
    h += vs.map(function(v, i){ return '<div class="vrow"><span class="vi '+v.kind+'">'+I(v.kind === 'publish' ? 'rocket' : 'history', 14)+'</span><div class="vt"><b>'+esc(v.label || (v.kind === 'publish' ? 'Veröffentlicht' : 'Automatisch gesichert'))+'</b><span>'+ago(v.at)+' · '+fmtTs(v.at)+' · '+v.pages.length+' Seiten</span></div><button class="btn sm" data-vres="'+i+'">'+I('undo',13)+'Wiederherstellen</button></div>'; }).join('');
    if(REMOTE_CFG() && HAS_PUB && !HAS_VT) h += '<div class="callout" style="margin-top:12px">'+I('info')+'<div>Backups liegen gerade nur in diesem Browser. Einmal <b>supabase/versionen-2.sql</b> in Supabase ausführen, dann werden sie auf dem Server gespeichert – ohne Zeitüberschreitung.</div></div>';
    if(REMOTE_CFG() && !HAS_PUB) h += '<div class="callout" style="margin-top:12px">'+I('info')+'<div>Damit Backups auch auf dem Server liegen und Änderungen erst nach „Veröffentlichen“ online gehen, einmal <b>supabase/versionen.sql</b> in Supabase ausführen. Bis dahin sind Backups nur in diesem Browser.</div></div>';
    return h;
  };
  modal({title:'Versionen', sub:'Backups von „'+f.name+'“. Wiederherstellen ändert nur den Entwurf – online geht es erst mit „Veröffentlichen“.', size:'mid', body:'<div id="vlist">'+(HAS_VT ? '<div class="hint">Backups werden geladen …</div>' : body())+'</div>',
    onOpen:function(el, close){
      if(HAS_VT) loadVersions(f).then(function(){ var vl = el.querySelector('#vlist'); if(vl) vl.innerHTML = body(); }).catch(function(e){ var vl = el.querySelector('#vlist'); if(vl) vl.innerHTML = '<div class="hint">Backups konnten nicht geladen werden: '+esc(e.message || e)+'</div>'; });
      el.addEventListener('click', function(e){
        var r = e.target.closest('[data-vres]'); if(r){ var v = (f.versions || [])[+r.getAttribute('data-vres')]; if(!v) return; confirmBox('Version wiederherstellen?', 'Der Entwurf wird auf den Stand von '+fmtTs(v.at)+' zurückgesetzt. Der jetzige Stand wird vorher gesichert.', 'Wiederherstellen', function(){ restoreVersion(f, v); close(); }); return; }
        if(e.target.closest('[data-vlive]')){ confirmBox('Änderungen verwerfen?', 'Der Entwurf wird auf den Live-Stand zurückgesetzt. Der jetzige Stand wird vorher gesichert.', 'Verwerfen', function(){ restoreVersion(f, f.published, 'Zurück auf dem Live-Stand'); close(); }, true); }
      });
    }});
}
function pubUi(){
  var f = F(); if(!f || S.view !== 'editor') return;
  var d = pubDirty(f), pill = $('.etop .pill'), btn = $('[data-a="publish"]');
  if(pill){ pill.className = 'pill '+(f.status === 'live' ? (d ? 'warn' : 'live') : 'draft'); pill.textContent = f.status === 'live' ? (d ? 'Live · Änderungen offen' : 'Live') : 'Entwurf'; pill.title = d ? 'Deine letzten Änderungen sind gespeichert, aber noch nicht online.' : ''; }
  if(btn) btn.classList.toggle('dirty', d);
  var sp = $('.pubsplit'); if(sp) sp.classList.toggle('dirty', d);
}

/* Ende-Seiten bleiben gesammelt am Schluss (Reihenfolge untereinander bleibt), die aktuelle Seite bleibt ausgewählt */
function endNorm(f){
  if(!f || !f.pages.some(function(p){ return p.end; })) return;
  var cur = f.pages[S.pi] && f.pages[S.pi].id, a = f.pages.filter(function(p){ return !p.end; }), b = f.pages.filter(function(p){ return p.end; });
  if(!a.length) return;
  var ok = a.concat(b).every(function(p, i){ return p === f.pages[i]; }); if(ok) return;
  f.pages.length = 0; Array.prototype.push.apply(f.pages, a.concat(b));
  var ni = f.pages.map(function(p){ return p.id; }).indexOf(cur); if(ni >= 0) S.pi = ni;
}
function isEndPage(f, i){ var p = f.pages[i]; return !!p && (p.end || (i === f.pages.length - 1 && !(flowEdges(f)[i] || []).length)); }
function setPageEnd(i, on){
  var f = F(), p = f.pages[i], n = f.pages.length; if(!p) return;
  if(!on && i === n - 1 && !f.pages.slice(0, -1).some(function(x){ return x.end; })){ toast('Die letzte Seite ist immer ein Ende'); renderRight(); return; }
  snap(true);
  if(on){
    /* Die bisherige letzte Seite war stillschweigend das Ende – das soll sie bleiben, auch wenn sie nicht mehr ganz unten steht */
    var last = f.pages[n - 1]; if(last !== p && !last.end && !(flowEdges(f)[n - 1] || []).length) last.end = true;
    p.end = true;
  } else delete p.end;
  S.pi = i; touch(); renderLeft(); renderCanvas(); renderRight();
  toast(on ? '„'+p.name+'“ ist jetzt eine Ende-Seite' : '„'+p.name+'“ ist keine Ende-Seite mehr');
}
function touch(){ var f = F(); if(f){ endNorm(f); f.updatedAt = Date.now(); if(f.status === 'live') f._dirty = null; autoVersion(f); } save(); pubUi(); }

/* history */
function snap(force){
  var f = F(); if(!f) return;
  var now = Date.now();
  if(!force && now - S.lastSnap < 900) { S.lastSnap = now; return; }
  S.lastSnap = now;
  S.hist.push(JSON.stringify({pages:f.pages, theme:f.theme, settings:f.settings, name:f.name}));
  if(S.hist.length > 80) S.hist.shift();
  S.fut = [];
  updUndo();
}
function restore(json){ var f = F(), o = JSON.parse(json); f.pages = o.pages; f.theme = o.theme; f.settings = o.settings; f.name = o.name; }
function undo(){ var f = F(); if(!S.hist.length) return; S.fut.push(JSON.stringify({pages:f.pages, theme:f.theme, settings:f.settings, name:f.name})); restore(S.hist.pop()); S.lastSnap = 0; fixSel(); touch(); renderEditor(); }
function redo(){ var f = F(); if(!S.fut.length) return; S.hist.push(JSON.stringify({pages:f.pages, theme:f.theme, settings:f.settings, name:f.name})); restore(S.fut.pop()); S.lastSnap = 0; fixSel(); touch(); renderEditor(); }
function updUndo(){ var u = $('[data-a="undo"]'), r = $('[data-a="redo"]'); if(u) u.disabled = !S.hist.length; if(r) r.disabled = !S.fut.length; }
function fixSel(){ var f = F(); if(S.pi >= f.pages.length) S.pi = f.pages.length - 1; if(S.sel && !selBlock()) S.sel = null; }

/* ---------- ui helpers ---------- */
function toast(msg, label, fn){ var w = $('.toasts'); if(!w){ w = document.createElement('div'); w.className = 'toasts'; document.body.appendChild(w); } var t = document.createElement('div'); t.className = 'toast'; t.innerHTML = I('check',15) + esc(msg) + (label ? '<button type="button" class="tact">'+esc(label)+'</button>' : ''); if(label) t.querySelector('.tact').onclick = function(){ if(fn) fn(); t.remove(); }; w.appendChild(t); setTimeout(function(){ t.style.opacity = '0'; t.style.transition = 'opacity .3s'; setTimeout(function(){ t.remove(); }, 300); }, Math.min(9000, Math.max(label ? 6000 : 2600, String(msg).length * 55))); } /* lange Hinweise bleiben länger stehen */
function closeDD(){ $$('.dd').forEach(function(d){ d.remove(); }); }
function dropdown(anchor, items){
  closeDD();
  var d = document.createElement('div'); d.className = 'dd';
  d.innerHTML = items.map(function(it){ return it === '-' ? '<hr>' : '<button class="'+(it.danger?'danger':'')+'" data-ddi="'+it.k+'">'+I(it.ic)+esc(it.l)+'</button>'; }).join('');
  document.body.appendChild(d);
  var r = anchor.getBoundingClientRect(), w = d.offsetWidth, h = d.offsetHeight;
  var left = Math.min(window.innerWidth - w - 8, r.right - w), top = r.bottom + 6; if(top + h > window.innerHeight - 8){ top = r.top - h - 6; d.classList.add('up'); }
  d.style.left = Math.max(8,left) + 'px'; d.style.top = top + 'px';
  d.addEventListener('click', function(e){ var b = e.target.closest('[data-ddi]'); if(!b) return; var it = items.filter(function(x){ return x.k === b.getAttribute('data-ddi'); })[0]; closeDD(); if(it && it.fn) it.fn(); });
}
function modal(opts){
  var bg = document.createElement('div'); bg.className = 'mbg';
  bg.innerHTML = '<div class="modal '+(opts.size||'')+'" role="dialog" aria-modal="true" aria-label="'+esc(opts.title)+'" tabindex="-1"><div class="mh"><div><h2>'+esc(opts.title)+'</h2>'+(opts.sub?'<p>'+esc(opts.sub)+'</p>':'')+'</div><button class="btn ghost sm ic x" data-close aria-label="Schließen">'+I('x')+'</button></div><div class="mb">'+opts.body+'</div>'+(opts.foot?'<div class="mf">'+opts.foot+'</div>':'')+'</div>';
  var back = document.activeElement;
  document.body.appendChild(bg);
  var close = function(){ var had = bg.contains(document.activeElement); bg.remove(); document.removeEventListener('keydown', onk); if(opts.onClose) opts.onClose(); if(had && back && back.isConnected) back.focus({preventScroll:true}); };
  var onk = function(e){ if(Array.from(document.querySelectorAll('.mbg')).pop() !== bg) return; if(e.key === 'Escape') close(); else if(e.key === 'Tab' && !e.defaultPrevented) trapTab(bg, e); };
  document.addEventListener('keydown', onk);
  bg.addEventListener('mousedown', function(e){ if(e.target === bg) close(); });
  bg.addEventListener('click', function(e){ if(e.target.closest('[data-close]')) close(); });
  if(opts.onOpen) opts.onOpen(bg, close);
  if(!bg.contains(document.activeElement)) bg.firstChild.focus({preventScroll:true});
  return {el:bg, close:close};
}
function confirmBox(title, text, okLabel, fn, danger){
  modal({title:title, body:'<p style="margin:0;color:var(--ink2)">'+esc(text)+'</p>', foot:'<button class="btn" data-close>Abbrechen</button><button class="btn '+(danger?'dark':'pri')+'" data-ok>'+esc(okLabel)+'</button>',
    onOpen:function(el, close){ el.querySelector('[data-ok]').onclick = function(){ close(); fn(); }; }});
}
function promptBox(title, label, val, fn){
  modal({title:title, body:'<div class="fld"><label>'+esc(label)+'</label><input class="inp" id="pbx" value="'+esc(val)+'"></div>', foot:'<button class="btn" data-close>Abbrechen</button><button class="btn pri" data-ok>Speichern</button>',
    onOpen:function(el, close){ var i = el.querySelector('#pbx'); setTimeout(function(){ i.focus(); i.select(); }, 30); var ok = function(){ var v = i.value.trim(); if(!v) return; close(); fn(v); }; el.querySelector('[data-ok]').onclick = ok; i.onkeydown = function(e){ if(e.key === 'Enter') ok(); }; }});
}
function copyText(text, msg){
  var done = function(){ toast(msg || 'In die Zwischenablage kopiert'); };
  try{ navigator.clipboard.writeText(text).then(done, fallback); }catch(e){ fallback(); }
  function fallback(){ var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); try{ document.execCommand('copy'); done(); }catch(x){ toast('Kopieren nicht möglich – bitte manuell markieren'); } ta.remove(); }
}
function fmtNum(n){ return (n||0).toLocaleString('de-DE'); }
function fmtMoney(n){ return FP.money(Math.round(n||0), 'EUR'); }
function fmtRel(ts){ var d = (Date.now()-ts)/1000; if(d < 60) return 'gerade eben'; if(d < 3600) return 'vor '+Math.floor(d/60)+' Min.'; if(d < 86400) return 'vor '+Math.floor(d/3600)+' Std.'; if(d < 86400*7) return 'vor '+Math.floor(d/86400)+' Tag'+(d>=172800?'en':''); return new Date(ts).toLocaleDateString('de-DE'); }
function fmtDT(ts){ return new Date(ts).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}); }
function avatar(name, pic){ return pic ? '<span class="avc pic" title="'+esc(name || '')+'" style="background-image:url(&quot;'+esc(pic)+'&quot;)"></span>' : '<span class="avc ba" title="'+esc(name || '')+'">'+boringAvatar(name || '?')+'</span>'; }
/* Profilbild eines Eingangs: ohne Namen aus der Kennung, damit nicht alle Anonymen gleich aussehen */
function leadAv(l){ var n = l.name || l.email; return '<span class="avc ba" title="'+esc(n || 'Anonym')+'">'+boringAvatar(n || l.id || '?')+'</span>'; }
/* ================= Dashboard-Farbe =================
   Der Admin wählt eine Grundfarbe (app_settings.accent), sie gilt für alle Logins. Lila ist der Standard
   und braucht kein Attribut. Lokal gemerkt, damit beim nächsten Laden nichts aufblitzt (siehe build.py). */
var ACCENTS = [['','Lila (Standard)','#5b3df5'],['#4f46e5','Indigo'],['#2563eb','Blau'],['#0284c7','Himmelblau'],['#0891b2','Petrol'],['#0d9488','Türkis'],['#059669','Smaragd'],['#16a34a','Grün'],['#65a30d','Limette'],['#ca8a04','Senf'],['#ea580c','Orange'],['#e11d48','Rosé'],['#dc2626','Rot'],['#db2777','Pink'],['#c026d3','Magenta'],['#3f3f46','Graphit']];
function accentOk(v){ return ACCENTS.some(function(a){ return a[0] === v; }) ? v : ''; }
function applyAccent(v){
  v = accentOk(v || ''); var r = document.documentElement;
  if(v){ r.setAttribute('data-accent', ''); r.style.setProperty('--bc', v); } else { r.removeAttribute('data-accent'); r.style.removeProperty('--bc'); }
  try{ if(v) localStorage.setItem('tt-accent', v); else localStorage.removeItem('tt-accent'); }catch(e){}
}
function accentCard(){
  var cur = accentOk(db.accent || ''), name = ACCENTS.filter(function(a){ return a[0] === cur; })[0][1];
  return '<div class="card"><div class="ch">'+I('palette')+'<h3>Dashboard-Farbe</h3></div><div class="cb"><p class="hint" style="margin:0 0 14px">Akzentfarbe für Buttons, Auswahl und Diagramme. Gilt für dich und alle Kundenlogins, hell und dunkel.</p>'
    + '<div class="accents" role="radiogroup" aria-label="Dashboard-Farbe">' + ACCENTS.map(function(a){ var on = a[0] === cur; return '<button class="acc-sw'+(on?' on':'')+'" style="--c:'+(a[2]||a[0])+'" data-a="accent" data-v="'+a[0]+'" role="radio" aria-checked="'+on+'" aria-label="'+esc(a[1])+'" title="'+esc(a[1])+'">'+I('check',16)+'</button>'; }).join('') + '</div>'
    + '<div class="acc-cur"><i></i>Aktiv: '+esc(name)+'</div></div></div>';
}
/* Profilbild: mittig quadratisch zuschneiden, 256 px, JPEG – klein genug für die Profilzeile in der Datenbank */
function readAvatar(file, cb){
  if(!/^image\//.test(file.type)) return toast('Bitte ein Bild auswählen.');
  var rd = new FileReader();
  rd.onload = function(){ var img = new Image(); img.onload = function(){ var n = 256, c = document.createElement('canvas'), m = Math.min(img.width, img.height); c.width = c.height = n; c.getContext('2d').drawImage(img, (img.width-m)/2, (img.height-m)/2, m, m, 0, 0, n, n); cb(c.toDataURL('image/jpeg', .85)); }; img.onerror = function(){ toast('Dieses Bildformat konnte nicht geladen werden.'); }; img.src = rd.result; };
  rd.onerror = function(){ toast('Bild konnte nicht gelesen werden.'); };
  rd.readAsDataURL(file);
}
/* Meine Daten bzw. (als Admin) Daten eines Kundenlogins: Name, Profilbild, beim eigenen Konto auch das Passwort */
function profileModal(target, after){
  var self = target.id === S.user.id, pic = target.avatar || '';
  var big = function(){ return pic ? '<div class="big" style="background-image:url(&quot;'+esc(pic)+'&quot;)"></div>' : '<div class="big">'+avatar(target.name || target.email)+'</div>'; };
  var body = '<div class="prof-pic"><span id="ppv">'+big()+'</span><div><div class="acts"><label class="btn sm">'+I('upload',13)+'Bild hochladen<input type="file" accept="image/*" id="pfile"></label><button class="btn sm ghost" id="pdel"'+(pic?'':' hidden')+'>'+I('trash',13)+'Entfernen</button></div><p class="hint" style="margin:6px 0 0">Wird quadratisch zugeschnitten. Erscheint unten in der Seitenleiste.</p></div></div>'
    + '<div class="fld"><label>Name</label><input class="inp" id="pname" value="'+esc(target.name || '')+'" placeholder="Vor- und Nachname"></div>'
    + '<div class="fld"><label>E-Mail</label><input class="inp" value="'+esc(target.email || '')+'" disabled><p class="hint">Die Anmelde-E-Mail lässt sich hier nicht ändern.</p></div>'
    + (self ? '<div class="fld"><label>Neues Passwort</label><input class="inp" id="ppw" type="password" autocomplete="new-password" placeholder="Leer lassen, um es zu behalten"></div>' : '');
  modal({title:self ? 'Meine Daten' : (target.name || target.email), sub:self ? (S.user.role === 'admin' ? 'Administrator' : 'Kundenlogin') : 'Login bearbeiten', body:body,
    foot:'<button class="btn" data-close>Abbrechen</button><button class="btn pri" data-ok>Speichern</button>',
    onOpen:function(el, close){
      var del = el.querySelector('#pdel'), redraw = function(){ el.querySelector('#ppv').innerHTML = big(); del.hidden = !pic; };
      el.querySelector('#pfile').onchange = function(e){ var f = e.target.files[0]; if(f) readAvatar(f, function(src){ pic = src; redraw(); }); };
      del.onclick = function(){ pic = ''; redraw(); };
      el.querySelector('[data-ok]').onclick = async function(){
        var name = el.querySelector('#pname').value.trim(), pwI = el.querySelector('#ppw'), pw = pwI ? pwI.value : '';
        if(pw && pw.length < 8) return toast('Das Passwort braucht mindestens 8 Zeichen.');
        var btn = this; btn.disabled = true;
        try{
          if(REMOTE){
            var r = self ? await sb.rpc('update_own_profile', {p_name:name, p_avatar:pic || null}) : await sb.from('profiles').update({name:name, avatar:pic || null}).eq('id', target.id);
            if(r.error) throw r.error;
            if(pw){ var r2 = await sb.auth.updateUser({password:pw}); if(r2.error) throw r2.error; }
          } else if(pw){ var lu = (db.users||[]).filter(function(u){ return u.id === target.id; })[0]; if(lu) lu.password = pw; }
          [target].concat((db.users||[]).filter(function(u){ return u.id === target.id && u !== target; })).forEach(function(u){ u.name = name; u.avatar = pic; });
          if(self){ S.user.name = name; S.user.avatar = pic; }
          if(!REMOTE) save(true);
          close(); toast(self ? 'Deine Daten sind gespeichert' : 'Login gespeichert'); render(); if(after) after();
        }catch(e){
          btn.disabled = false;
          var m = String(e && e.message || e);
          toast(/update_own_profile|avatar|schema cache|column/i.test(m) ? 'Datenbank-Update fehlt: supabase/profilbild.sql im SQL-Editor ausführen.' : 'Speichern fehlgeschlagen: ' + m);
        }
      };
    }});
}
function conv(f){ var v = f.stats.views || 0; return v ? (f.stats.completes / v * 100) : 0; }
function leadsOf(fid){ return db.leads.filter(function(l){ return l.funnelId === fid; }); }
/* Animierte WebP und GIF bleiben unverändert (Verkleinern über die Leinwand behielte nur das erste Bild) */
var ANIM_MAX = 1.5 * 1024 * 1024;
function readImage(file, maxW, cb){
  var rd = new FileReader();
  rd.onload = function(){
    if(/svg/.test(file.type)) return cb(rd.result);
    if(FP.animData(rd.result)){
      if(file.size > ANIM_MAX){ toast('Die Animation ist ' + (file.size / 1048576).toFixed(1).replace('.', ',') + ' MB groß. Exportier sie bitte unter 1,5 MB, z. B. kleiner oder kürzer.'); return; }
      return cb(rd.result);
    }
    var img = new Image(); img.onload = function(){ var c = document.createElement('canvas'), sc = Math.min(1, maxW/img.width); c.width = Math.round(img.width*sc); c.height = Math.round(img.height*sc); c.getContext('2d').drawImage(img,0,0,c.width,c.height); cb(encodeCanvas(c, !/jpe?g/i.test(file.type))); };
    img.onerror = function(){ toast('Dieses Bildformat konnte nicht geladen werden.'); };
    img.src = rd.result;
  };
  rd.onerror = function(){ toast('Bild konnte nicht gelesen werden.'); };
  rd.readAsDataURL(file);
}
/* Fotos werden als JPG gespeichert. PNG bleibt nur, wenn das Bild wirklich durchsichtige Stellen hat
   (Logos, Freisteller) – ein Foto als PNG ist 30–50× größer und macht den Funnel auf dem Handy langsam. */
function hasAlpha(c){ var d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for(var i = 3; i < d.length; i += 4) if(d[i] < 250) return true; return false; }
function encodeCanvas(c, mayHaveAlpha){ return mayHaveAlpha && hasAlpha(c) ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', .82); }
/* Bereits eingebettete Bilder nachträglich verkleinern („Bilder verkleinern“ im Funnel-Reiter) */
var HEAVY_IMG = 150000; /* ab ca. 110 KB lohnt sich ein Blick */
function heavyImages(f){
  var out = [];
  (function walk(o, path){
    if(!o || typeof o !== 'object') return;
    Object.keys(o).forEach(function(k){
      var v = o[k];
      if(typeof v === 'string'){ if(v.length > HEAVY_IMG && /^data:image\/(png|jpe?g|webp|gif|bmp);base64,/i.test(v) && !FP.animData(v)) out.push({o:o, k:k, w:/\.options\./.test(path + '.') ? 900 : k === 'logoImg' ? 600 : 1400}); }
      else walk(v, path + '.' + k);
    });
  })({pages:f.pages, theme:f.theme}, '');
  return out;
}
function funnelBytes(f){ return JSON.stringify({pages:f.pages, theme:f.theme}).length; }
function fmtSize(n){ return n >= 1e6 ? (n / 1e6).toLocaleString('de-DE', {maximumFractionDigits:1}) + ' MB' : Math.max(1, Math.round(n / 1e3)) + ' KB'; }
function shrinkImage(src, maxW){
  return new Promise(function(res){
    var m = /^data:image\/([a-z]+);/i.exec(src), img = new Image();
    img.onload = function(){
      var sc = Math.min(1, maxW / img.width), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.width * sc)); c.height = Math.max(1, Math.round(img.height * sc));
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      var out = encodeCanvas(c, !/jpe?g/i.test(m ? m[1] : ''));
      res(out.length < src.length * .85 ? out : null);
    };
    img.onerror = function(){ res(null); };
    img.src = src;
  });
}
function mediaServer(){ return REMOTE ? sb : null; }
/* Mediathek: neue Bilder als Datei ablegen statt eingebettet (siehe liftSrc) */
(function(){ var store = TTMedia.storeImage; TTMedia.storeImage = async function(server, name, src){ return store(server, name, server ? await liftSrc(src) : src); }; })();
function libraryButton(){
  return '<button type="button" class="btn sm" data-media-pick>'+I('images',13)+'Mediathek</button>';
}
function mediaModal(select){
  if(!isAdmin()) return;
  var page = 0, rows = [], request = 0;
  var sq = '', sor = '', spage = 1, stotal = 0, shits = [], sseq = 0, stimer = null;
  modal({title:'Mediathek', size:'mid', body:'<div class="seg media-tabs" role="tablist"><button type="button" role="tab" class="on" data-mtab="lib" aria-selected="true">'+I('images',13)+'Meine Bilder</button><button type="button" role="tab" data-mtab="stock" aria-selected="false">'+I('search',13)+'Stockfotos</button></div>'
    + '<div data-mpane="lib"><div class="media-tools"><label class="btn sm">'+I('upload',14)+'Bild hochladen<input type="file" accept="image/*" data-media-file></label></div><div class="media-items" aria-live="polite"></div><div class="media-nav"></div></div>'
    + '<div data-mpane="stock" hidden><form class="stock-bar" data-stock-form><label class="search">'+I('search')+'<input type="search" data-stock-q placeholder="Suchen, z. B. Holztisch, Terrasse, Team" enterkeyhint="search" autocomplete="off"></label>'
    + '<div class="seg" role="group" aria-label="Format">'+[['','Alle'],['horizontal','Quer'],['vertical','Hoch']].map(function(o){ return '<button type="button" class="'+(o[0]===''?'on':'')+'" data-sor="'+o[0]+'">'+o[1]+'</button>'; }).join('')+'</div></form>'
    + '<div class="media-items stock-items" aria-live="polite"><p class="hint">Such nach einem Motiv. Das gewählte Foto wird in deine Mediathek kopiert, der Funnel lädt nichts von fremden Servern.</p></div><div class="media-nav stock-nav"></div>'
    + '<p class="stock-credit">Fotos von <a href="https://pixabay.com/de/" target="_blank" rel="noopener">Pixabay</a>, kostenlos nutzbar, auch kommerziell.</p></div>',
    onOpen:function(el, close){
      var grid = el.querySelector('.media-items'), nav = el.querySelector('.media-nav');
      var sgrid = el.querySelector('.stock-items'), snav = el.querySelector('.stock-nav'), sinput = el.querySelector('[data-stock-q]');
      async function refresh(){
        var seq = ++request;
        grid.textContent = 'Bilder werden geladen …'; nav.innerHTML = '';
        try{
          var loaded = await TTMedia.list(mediaServer(),db,page);
          if(seq !== request || !el.isConnected) return;
          if(!loaded.length && page){ page--; return refresh(); }
          rows = loaded.slice(0,TTMedia.pageSize);
          grid.innerHTML = rows.map(function(row,i){
            var thumb = '<img loading="lazy" src="'+esc(row.src)+'" alt=""><span>'+esc(row.name)+'</span>';
            return '<div class="media-item">'+(select ? '<button type="button" class="media-thumb" data-use="'+i+'" title="Bild verwenden">'+thumb+'</button>' : '<div class="media-thumb">'+thumb+'</div>')
              +'<button type="button" class="btn sm ic" data-remove="'+i+'" aria-label="'+esc(row.name)+' aus der Mediathek entfernen">'+I('trash',14)+'</button></div>';
          }).join('') || '<p class="hint">Noch keine Bilder hochgeladen.</p>';
          nav.innerHTML = (page ? '<button type="button" class="btn sm" data-back>Zurück</button>' : '')+(loaded.length > rows.length ? '<button type="button" class="btn sm" data-next>Weitere Bilder</button>' : '');
        }catch(e){ if(seq === request){ grid.textContent = 'Mediathek konnte nicht geladen werden: '+e.message; } }
      }
      function tab(k){
        el.querySelectorAll('[data-mtab]').forEach(function(b){ var on = b.getAttribute('data-mtab') === k; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
        el.querySelectorAll('[data-mpane]').forEach(function(p){ p.hidden = p.getAttribute('data-mpane') !== k; });
        if(k === 'stock') setTimeout(function(){ sinput.focus(); }, 30);
      }
      function stockTiles(){
        sgrid.innerHTML = shits.map(function(h,i){
          return '<div class="media-item"><button type="button" class="media-thumb stock-thumb" data-stock="'+i+'" title="'+(select ? 'Foto verwenden' : 'In die Mediathek übernehmen')+'"><img loading="lazy" src="'+esc(h.thumb)+'" alt="'+esc(h.tags)+'"><span>'+esc(h.user ? 'Foto: '+h.user : h.tags)+'</span></button></div>';
        }).join('') || '<p class="hint">Keine Fotos zu „'+esc(sq)+'“ gefunden. Versuch einen allgemeineren Begriff.</p>';
        snav.innerHTML = shits.length && shits.length < stotal ? '<button type="button" class="btn sm" data-smore>Weitere Fotos</button>' : '';
      }
      async function stockSearch(more){
        if(!sq){ sseq++; shits = []; sgrid.innerHTML = '<p class="hint">Such nach einem Motiv, z. B. Holztisch, Terrasse oder Team.</p>'; snav.innerHTML = ''; return; }
        var seq = ++sseq;
        if(more) spage++; else { spage = 1; shits = []; sgrid.innerHTML = '<p class="hint">Fotos werden gesucht …</p>'; snav.innerHTML = ''; }
        try{
          var r = await fetch('/api/stock?q='+encodeURIComponent(sq)+'&page='+spage+(sor ? '&orientation='+sor : ''));
          var d = await r.json().catch(function(){ return {error:'Stockfotos gehen nur auf taptell.de, nicht in der lokalen Vorschau.'}; });
          if(seq !== sseq || !el.isConnected) return;
          if(!r.ok || d.error) throw new Error(d.error || 'Suche fehlgeschlagen.');
          stotal = d.total || 0; shits = shits.concat(d.hits || []); stockTiles();
        }catch(e){ if(seq === sseq){ if(more) spage--; sgrid.innerHTML = '<p class="hint">'+esc(e.message)+'</p>'; snav.innerHTML = ''; } }
      }
      async function takeStock(btn){
        var h = shits[+btn.getAttribute('data-stock')]; if(!h || btn.classList.contains('busy')) return;
        btn.classList.add('busy'); btn.setAttribute('aria-busy', 'true');
        var done = function(){ btn.classList.remove('busy'); btn.removeAttribute('aria-busy'); };
        try{
          var r = await fetch('/api/stock?dl='+h.id);
          if(!r.ok){ var d = await r.json().catch(function(){ return {}; }); throw new Error(d.error || 'Foto konnte nicht geladen werden.'); }
          var blob = await r.blob();
          readImage(new File([blob], 'pixabay-'+h.id+'.jpg', {type: blob.type || 'image/jpeg'}), 1400, async function(src){
            var name = 'Pixabay: '+((h.tags || '').split(',')[0].trim() || h.id);
            try{ await TTMedia.storeImage(mediaServer(), name, src); }
            catch(err){ toast('Foto verwendet. Speichern in der Mediathek fehlgeschlagen: '+err.message); }
            done();
            if(select){ close(); select(src); return; }
            toast('Foto in deine Mediathek übernommen'); page = 0; tab('lib'); refresh();
          });
        }catch(e){ done(); toast(e.message); }
      }
      el.addEventListener('change',function(e){
        if(!e.target.matches('[data-media-file]') || !e.target.files[0]) return;
        var file = e.target.files[0]; e.target.value = '';
        readImage(file,1400,async function(src){
          try{ await TTMedia.storeImage(mediaServer(),file.name,src); page=0; await refresh(); }
          catch(err){ toast('Bild konnte nicht gespeichert werden: '+err.message); }
        });
      });
      el.addEventListener('input',function(e){
        if(!e.target.matches('[data-stock-q]')) return;
        clearTimeout(stimer); var v = e.target.value.trim();
        stimer = setTimeout(function(){ if(v === sq || (v && v.length < 2)) return; sq = v; stockSearch(); }, 450);
      });
      el.addEventListener('submit',function(e){
        if(!e.target.matches('[data-stock-form]')) return;
        e.preventDefault(); clearTimeout(stimer); sq = sinput.value.trim(); stockSearch();
      });
      el.addEventListener('click',function(e){
        var b = e.target.closest('button');
        if(!b) return;
        if(b.hasAttribute('data-mtab')){ tab(b.getAttribute('data-mtab')); return; }
        if(b.hasAttribute('data-sor')){ sor = b.getAttribute('data-sor'); b.parentNode.querySelectorAll('button').forEach(function(x){ x.classList.toggle('on', x === b); }); stockSearch(); return; }
        if(b.hasAttribute('data-smore')){ b.disabled = true; stockSearch(true); return; }
        if(b.hasAttribute('data-stock')){ takeStock(b); return; }
        if(b.hasAttribute('data-back')){ page--; refresh(); }
        if(b.hasAttribute('data-next')){ page++; refresh(); }
        if(b.hasAttribute('data-use') && select){ var row=rows[+b.dataset.use]; close(); select(row.src); }
        if(b.hasAttribute('data-remove')){
          var item=rows[+b.dataset.remove];
          confirmBox('Bild aus Mediathek entfernen?', '„'+item.name+'“ bleibt in bestehenden Funnels sichtbar.', 'Entfernen', async function(){
            try{ await TTMedia.remove(mediaServer(),item.id); await refresh(); }
            catch(err){ toast('Bild konnte nicht entfernt werden: '+err.message); }
          },true);
        }
      });
      refresh();
    }});
}
function applyEditorImage(input,src){
  if(!isAdmin() || !input.isConnected) return;
  snap(true);
  if(input.hasAttribute('data-arrimg')){
    var k=input.dataset.arrimg, props=selBlock().props; props[k]=(props[k] || []).concat([src]); touch();
  } else if(input.hasAttribute('data-olimg')){
    selBlock().props[input.dataset.olimg][+input.dataset.oi][input.dataset.ok]=src; touch();
  } else if(input.hasAttribute('data-optimg')){
    selBlock().props.options[+input.dataset.optimg].img=src; touch();
  } else setScoped(input.dataset.scope,input.dataset.img,src);
  renderCanvas(true); renderRight();
}
function uploadAdminImage(file,width,apply){
  readImage(file,width,async function(src){
    // Existing upload fields remain usable while the media migration is pending.
    apply(src);
    try{ await TTMedia.storeImage(mediaServer(),file.name,src); }
    catch(e){ toast('Bild verwendet. Speichern in der Mediathek fehlgeschlagen: '+e.message); }
  });
}

/* Vorlagen-Galerie: beim Überfahren blättern die Seiten der Vorlage durch (nur mit Maus) */
var TPLPREV = {}, tplT = null, tplCard = null;
document.addEventListener('mouseover', function(e){
  var card = e.target.closest && e.target.closest('.tcard'); if(card === tplCard) return;
  clearInterval(tplT); if(tplCard){ var th0 = tplCard.querySelector('.thumb'), f0 = TPLPREV[tplCard.getAttribute('data-id')]; if(th0 && f0) th0.innerHTML = mini(f0, 0); }
  tplCard = card; if(!card || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var f = TPLPREV[card.getAttribute('data-id')], th = card.querySelector('.thumb'); if(!f || !th || f.pages.length < 2) return;
  var i = 0;
  tplT = setInterval(function(){
    if(!th.isConnected){ clearInterval(tplT); return; }
    i = (i + 1) % f.pages.length;
    var tmp = document.createElement('div'); tmp.innerHTML = mini(f, i); var nx = tmp.firstElementChild; nx.classList.add('nx');
    th.appendChild(nx); setTimeout(function(){ [].slice.call(th.querySelectorAll('.mini')).slice(0, -1).forEach(function(m){ m.remove(); }); nx.classList.remove('nx'); }, 320);
  }, 1100);
});
/* Vorschau-Kachel: Bilder in Kachelgröße (Bild-CDN) und erst beim Hinscrollen laden */
function mini(f, idx){ return '<div class="mini">'+FP.renderPage(f, idx||0, {noAnim:true, scope:true}).replace(/ sizes="[^"]*"/g, ' sizes="280px"').replace(/ fetchpriority="high"/g, '').replace(/<img (?![^>]*\bloading=)/g, '<img loading="lazy" ').replace(/(images\.unsplash\.com\/[^"&]*\?[^"]*?\bw=)\d+/g, '$1560')+'</div>'; }

/* ---------- routing ---------- */
function go(view, fid){
  if(!isAdmin() && ['editor','settings','customers'].indexOf(view) >= 0) view = 'funnels';
  S.view = view;
  if(view === 'editor'){ S.fid = fid; S.pi = 0; S.sel = null; S.rtab = 'page'; S.hist = []; S.fut = []; }
  var h = view === 'editor' ? 'edit-' + fid : view;
  if(location.hash.slice(1) !== h){ try{ history.replaceState(null,'','#'+h); }catch(e){ location.hash = h; } }
  render();
}
function fromHash(){
  var h = location.hash.slice(1);
  if(/^analytics\//.test(h)){ var ap = h.slice(10).split('/'); S.view = 'analytics'; S.afid = ap[0] || null; S.amode = ap[1] === 'smart' ? 'smart' : ''; return; }
  if(/^edit-/.test(h) && getF(h.slice(5))){ S.view = 'editor'; S.fid = h.slice(5); }
  else if(/^lead=/.test(h)){ S.view = 'home'; S.pendingLead = h.slice(5); }
  else if(['home','funnels','contacts','feedback','analytics','settings','customers'].indexOf(h) >= 0) S.view = h;
  else if(h === 'templates') S.view = 'funnels'; /* alte Adresse: Vorlagen gibt es jetzt unter „Neuer Funnel“ */
  else S.view = 'home';
}

function render(){
  closeDD();
  if(!S.user) return renderLogin();
  if(S.needPw) return renderSetPassword();
  mkCheck();
  if(!isAdmin() && ['editor','settings','customers'].indexOf(S.view) >= 0) S.view = 'funnels';
  /* Adresse zeigt immer die aktuelle Ansicht (inkl. Funnel in Analytics), damit Neuladen dort bleibt */
  var wantHash = S.view === 'editor' ? 'edit-' + S.fid : S.view === 'analytics' && S.afid ? 'analytics/' + S.afid + (S.amode === 'smart' && S.afid !== 'all' ? '/smart' : '') : S.view;
  if(wantHash && location.hash.slice(1) !== wantHash && !/access_token|type=/.test(location.hash)){ try{ history.replaceState(null, '', '#' + wantHash); }catch(e){} }
  if(S.view === 'editor') return renderEditor();
  if(S.scope === undefined){ try{ S.scope = localStorage.getItem('tt.scope') || ''; }catch(e){ S.scope = ''; } }
  if(S.scope && S.scope !== '-' && !clientById(S.scope)) S.scope = '';
  var vl = scopedLeads(), vf = scopedFunnels();
  var nLeadsNew = 0, nFbNew = 0, hasFb = vf.some(isFbF), hasLd = vf.some(function(f){ return !isFbF(f); });
  vl.forEach(function(l){ if(isFb(l)){ if(fbSt(l) === 'neu') nFbNew++; } else if(l.status === 'neu') nLeadsNew++; });
  var cl = !isAdmin() ? clientById(myClientId()) : null;
  /* „Eingänge“: alles, was über die Funnels hereinkommt. Kunden sehen nur die Arten, die sie haben */
  var nav = [['home','Übersicht','grid'],['funnels','Funnels','funnel',vf.length],['analytics','Analytics','chart'],['§','Eingänge']]
    .concat(isAdmin() || hasLd || !hasFb ? [['contacts','Kontakte','users',nLeadsNew]] : [], isAdmin() || hasFb ? [['feedback','Feedback','msg',nFbNew]] : [],
      mkNav() && !isAdmin() ? [['§','Neue Kunden'],['markt','Marktplatz','zap']] : [],
      isAdmin() ? [['§','Verwaltung'],['customers','Kunden','folder',(db.clients||[]).length],['settings','Einstellungen','settings',realAdmin() ? errCount() : 0]].concat(mkNav() ? [['markt','Marktplatz','zap']] : []) : []);
  var brand = cl ? '<div class="brand">'+(cl.logo?'<div class="lg" style="background:#fff center/contain no-repeat url(&quot;'+esc(cl.logo)+'&quot;);box-shadow:0 0 0 1px var(--line)"></div>':'<img class="lg lg-m" src="'+TT_MARK+'" alt="" aria-hidden="true">')+'<div>'+esc(cl.name)+'<small>Kundenportal · TapTell</small></div></div>'
    : '<div class="brand tt"><div class="ttrow">'+'<img class="lg-m" src="'+TT_MARK+'" alt="" aria-hidden="true">'+'<span class="ttwm"><img class="lg-l" src="'+TT_LOGO+'" alt="TapTell"><img class="lg-d" src="'+TT_LOGO_W+'" alt="" aria-hidden="true"><small>'+(REMOTE?'Admin':'Admin · Demo-Modus')+'</small></span></div></div>';
  var html = '<div class="shell"><aside class="side">' + brand
    + (isAdmin() ? (function(){ var s = scopeId(), c = s && s !== '-' ? clientById(s) : null; return '<button class="scope" data-a="scope" title="Arbeitsbereich wechseln"><span class="sav">'+(c && c.logo ? '<i style="background:#fff center/contain no-repeat url(&quot;'+esc(c.logo)+'&quot;)"></i>' : I(!s?'grid':s==='-'?'layers':'folder',14))+'</span><span class="stx"><small>Arbeitsbereich</small><b>'+esc(scopeLabel())+'</b></span>'+I('chevDown',14)+'</button>'; })() : '')
    + '<button class="nav sfind" data-a="find" aria-keyshortcuts="Meta+K Control+K">'+I('search')+'Suchen<kbd>'+MOD_KEY+'K</kbd></button>'
    + nav.map(function(n){ if(n[0] === '§') return '<div class="sec">'+n[1]+'</div>'; return '<button class="nav'+(S.view===n[0]?' on':'')+'" data-a="nav" data-v="'+n[0]+'">'+I(n[2])+n[1]+(n[3]?'<span class="ct">'+n[3]+'</span>':'')+'</button>'; }).join('')
    + '<div class="foot"><button class="fwho" data-a="profile" title="Meine Daten bearbeiten">'+(S.user.avatar ? '<div class="av pic" style="background-image:url(&quot;'+esc(S.user.avatar)+'&quot;)"></div>' : '<div class="av">'+esc((S.user.name||S.user.email||'?')[0].toUpperCase())+'</div>')+'<div style="flex:1;min-width:0"><div style="color:var(--ink);font-weight:550;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(S.user.name||S.user.email)+'</div><div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+(S.user.role==='admin'?'Administrator':'Kunde')+'</div></div></button><button class="btn ghost sm ic" data-a="push" title="Mitteilungen aufs Handy">'+I('bell',15)+'</button><button class="btn ghost sm ic" data-a="theme" title="Hell oder dunkel">'+I(document.documentElement.getAttribute('data-theme')==='dark'?'sun':'moon',15)+'</button><button class="btn ghost sm ic" data-a="logout" title="Abmelden">'+I('ext',15)+'</button></div></aside>'
    /* Handy: Kopfzeile + Tab-Leiste unten (die Seitenleiste ist dort ausgeblendet) */
    + '<header class="mtop">'+(cl ? '<b>'+esc(cl.name)+'</b>' : '<img class="lg-m" src="'+TT_MARK+'" alt="" aria-hidden="true">'+'<img class="lg-l" src="'+TT_LOGO+'" alt="TapTell"><img class="lg-d" src="'+TT_LOGO_W+'" alt="" aria-hidden="true">')+'<span style="flex:1"></span><button class="btn ghost sm ic" data-a="find" title="Suchen" aria-label="Suchen">'+I('search',16)+'</button><button class="btn ghost sm ic" data-a="push" title="Mitteilungen aufs Handy">'+I('bell',16)+'</button><button class="btn ghost sm ic" data-a="profile" title="Meine Daten">'+I('user',16)+'</button><button class="btn ghost sm ic" data-a="theme" title="Hell oder dunkel">'+I(document.documentElement.getAttribute('data-theme')==='dark'?'sun':'moon',16)+'</button><button class="btn ghost sm ic" data-a="logout" title="Abmelden">'+I('ext',16)+'</button></header>'
    + '<main class="main" id="main"></main>'
    + '<nav class="tabbar" aria-label="Navigation">' + nav.filter(function(n){ return n[0] !== '§'; }).slice(0,6).map(function(n){ return '<button class="'+(S.view===n[0]?'on':'')+'" data-a="nav" data-v="'+n[0]+'">'+I(n[2],20)+'<span>'+n[1]+'</span></button>'; }).join('') + '</nav></div>';
  $('#app').innerHTML = html;
  var m = $('#main');
  var banner = S.as ? '<div class="asbar">'+I('eye',15)+'<span>Du siehst das Portal so, wie <b>'+esc((clientById(S.as)||{}).name||'der Kunde')+'</b> es sieht.</span><span style="flex:1"></span><button class="btn sm" data-a="endAs">Zurück zur Admin-Ansicht</button></div>' : '';
  if(S.view === 'home'){ m.innerHTML = banner + viewHome(); homeMount(m.querySelector('.home')); pushHint(m.querySelector('.home')); }
  else if(S.view === 'funnels'){ m.innerHTML = banner + (isAdmin() ? viewFunnels() : viewPortal()); pageMount(m.querySelector('.v3'), isAdmin() ? 'funnels' : 'portal'); }
  else if(S.view === 'customers'){ m.innerHTML = viewCustomers(); pageMount(m.querySelector('.v3'), 'customers'); }
  else if(S.view === 'contacts'){ m.innerHTML = banner + viewContacts(); contactsMount(m.querySelector('.cts')); }
  else if(S.view === 'feedback'){ m.innerHTML = banner + viewFeedback(); contactsMount(m.querySelector('.cts'), 'fbSeen'); }
  else if(S.view === 'analytics'){ m.innerHTML = banner + viewAnalytics(); pageMount(m.querySelector('.v3'), 'analytics'); }
  else if(S.view === 'settings'){ m.innerHTML = viewSettings(); pageMount(m.querySelector('.v3'), 'settings'); }
  rowKeys(m);
}

/* ================= Schnellsuche (⌘K) und Tastaturbedienung =================
   Von überall zu Funnel, Kontakt, Feedback, Kunde, Bereich oder Aktion. Bewusst ohne Animation: wird ständig per Tastatur benutzt. */
var MOD_KEY = /Mac|iP(hone|ad|od)/.test(navigator.platform || '') ? '⌘' : 'Strg ';
function findNorm(s){ return String(s == null ? '' : s).toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[̀-ͯ]/g, ''); }
/* Alle Wörter müssen vorkommen; Treffer am Anfang des Titels zählen am meisten, im Titel mehr als im Rest. 0 = kein Treffer */
function findScore(q, title, rest){
  var t = findNorm(title), r = findNorm(rest), ws = findNorm(q).split(/\s+/).filter(Boolean), sum = 0;
  if(!ws.length) return 1;
  for(var i = 0; i < ws.length; i++){
    var w = ws[i], p = t.indexOf(w);
    if(p === 0) sum += 12; else if(p > 0) sum += /[\s\-–("„.]/.test(t[p - 1]) ? 8 : 4; else if(r.indexOf(w) >= 0) sum += 2; else return 0;
  }
  return sum;
}
function findGroups(q){
  var adm = isAdmin(), G = [], add = function(name, items, max){
    var hit = items.map(function(x, i){ return {x:x, s:findScore(q, x.t, (x.s || '') + ' ' + (x.k || '')), i:i}; }).filter(function(h){ return h.s; }).sort(function(a, b){ return b.s - a.s || a.i - b.i; }).slice(0, max).map(function(h){ return h.x; });
    if(hit.length) G.push({n:name, items:hit});
  };
  var fs = visibleFunnels(), ls = visibleLeads().slice().sort(function(a, b){ return b.createdAt - a.createdAt; });
  var fbF = fs.some(isFbF), ldF = fs.some(notFbF), views = [['home','Übersicht','grid','start'],['funnels','Funnels','funnel',''],['analytics','Analytics','chart','auswertung statistik zahlen']].concat(adm || ldF || !fbF ? [['contacts','Kontakte','users','leads anfragen']] : [], adm || fbF ? [['feedback','Feedback','msg','bewertungen sterne']] : [], adm ? [['customers','Kunden','folder',''],['settings','Einstellungen','settings','brand farbe mediathek export empfängerlisten']] : []);
  var goTo = views.map(function(v){ return {t:v[1], ic:v[2], k:v[3], fn:function(){ go(v[0]); }}; });
  var acts = (adm ? [{t:'Neuer Funnel', ic:'plus', k:'erstellen anlegen vorlage ki leer', fn:function(){ newFunnelModal(); }},{t:'Neuer Kunde', ic:'userPlus', k:'anlegen', fn:function(){ go('customers'); newClient(); }},{t:'Papierkorb', ic:'trash', k:'gelöscht wiederherstellen', fn:function(){ ACT.trash(); }},{t:'Bilder verwalten', ic:'images', k:'mediathek fotos', fn:function(){ ACT.manageMedia(); }}] : [])
    .concat([{t:document.documentElement.getAttribute('data-theme') === 'dark' ? 'Helle Ansicht' : 'Dunkle Ansicht', ic:document.documentElement.getAttribute('data-theme') === 'dark' ? 'sun' : 'moon', k:'hell dunkel dark mode', fn:function(){ ACT.theme(); }},{t:'Mitteilungen', ic:'bell', k:'push handy', fn:function(){ openPush(); }},{t:'Meine Daten', ic:'user', k:'profil passwort', fn:function(){ ACT.profile(); }}]);
  var fun = fs.map(function(f){ var c = adm && f.clientId && clientById(f.clientId); return {t:f.name, s:[c ? c.name : '', f.status === 'live' ? 'Live' : 'Entwurf'].filter(Boolean).join(' · '), k:f.slug, ic:'funnel', fn:function(){ if(adm) go('editor', f.id); else { S.afid = f.id; go('analytics'); } }}; });
  var lead = function(l){ var fb = isFb(l), st = fb ? fbStars(l) : 0, cm = fb ? fbCmts(l)[0] || '' : ''; return {t:l.name || 'Anonym', s:[st ? st + (st === 1 ? ' Stern' : ' Sterne') : '', cm || l.email || l.phone || '', l.funnelName, fmtRel(l.createdAt)].filter(Boolean).join(' · '), k:[l.email, l.phone].join(' '), av:l, fn:function(){ go(fb ? 'feedback' : 'contacts'); openLead(l.id); }}; };
  if(!q.trim()){ add('Bereiche', goTo, 9); add('Aktionen', acts, 4); add('Funnels', fun, 4); return G; }
  add('Bereiche', goTo, 4); add('Funnels', fun, 6);
  add('Kontakte', ls.filter(notFb).map(lead), 6); add('Feedback', ls.filter(isFb).map(lead), 6);
  if(adm) add('Kunden', (db.clients || []).map(function(c){ return {t:c.name, s:(c.data && c.data.person) || c.contact || '', ic:'folder', fn:function(){ go('customers'); clientModal(c.id); }}; }), 5);
  add('Aktionen', acts, 4);
  return G;
}
function notFbF(f){ return !isFbF(f); }
function openFind(){
  var old = $('.fnd'); if(old){ old._close(); return; }
  if(!S.user || S.needPw || $('.mbg') || $('.pvw')) return;
  closeDD();
  var back = document.activeElement, pos = 0, flat = [];
  var bg = document.createElement('div'); bg.className = 'fnd';
  bg.innerHTML = '<div class="fndb" role="dialog" aria-modal="true" aria-label="Schnellsuche"><label class="fndi">'+I('search', 18)+'<input type="text" role="combobox" aria-expanded="true" aria-controls="fndl" aria-autocomplete="list" aria-label="Suchen" placeholder="Funnel, Kontakt, Kunde oder Aktion …" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go"><button type="button" class="btn ghost sm ic" data-fx aria-label="Suche schließen">'+I('x')+'</button></label><div class="fndl" id="fndl" role="listbox" aria-label="Treffer"></div><div class="fndf" aria-hidden="true"><span><kbd>↑</kbd><kbd>↓</kbd> Auswählen</span><span><kbd>↵</kbd> Öffnen</span><span><kbd>Esc</kbd> Schließen</span></div></div>';
  document.body.appendChild(bg);
  var inp = bg.querySelector('input'), box = bg.querySelector('.fndl');
  var close = bg._close = function(keep){ bg.remove(); if(!keep && back && back.isConnected) back.focus(); };
  var mark = function(scroll){ $$('[role=option]', box).forEach(function(o, i){ var on = i === pos; o.classList.toggle('on', on); o.setAttribute('aria-selected', on); if(on){ inp.setAttribute('aria-activedescendant', o.id); if(scroll) o.scrollIntoView({block:'nearest'}); } }); if(!flat.length) inp.removeAttribute('aria-activedescendant'); };
  var paint = function(){
    var G = findGroups(inp.value); flat = []; pos = 0;
    box.innerHTML = G.map(function(g){ return '<div role="group" aria-label="'+g.n+'"><h3 aria-hidden="true">'+g.n+'</h3>'+g.items.map(function(x){ var i = flat.push(x) - 1; return '<div role="option" id="fo'+i+'" data-fi="'+i+'">'+(x.av ? leadAv(x.av) : '<span class="fic">'+I(x.ic, 16)+'</span>')+'<b>'+esc(x.t)+'</b>'+(x.s ? '<small>'+esc(x.s)+'</small>' : '')+'</div>'; }).join('')+'</div>'; }).join('') || '<p class="fnde">Nichts gefunden zu „'+esc(inp.value.trim())+'“.</p>';
    box.scrollTop = 0; mark();
  };
  var run = function(i){ var x = flat[i]; if(!x) return; close(true); x.fn(); };
  inp.oninput = paint;
  bg.addEventListener('keydown', function(e){
    if(e.key === 'ArrowDown' || e.key === 'ArrowUp'){ e.preventDefault(); if(flat.length){ pos = (pos + (e.key === 'ArrowDown' ? 1 : -1) + flat.length) % flat.length; mark(true); } }
    else if(e.key === 'Enter' && !e.isComposing && e.target === inp){ e.preventDefault(); run(pos); }
    else if(e.key === 'Escape'){ e.preventDefault(); close(); }
    else if(e.key === 'Tab') trapTab(bg, e);
    e.stopPropagation();
  });
  bg.addEventListener('mousedown', function(e){ if(e.target === bg) close(); else if(e.target !== inp) e.preventDefault(); });
  box.addEventListener('mousemove', function(e){ var o = e.target.closest('[data-fi]'); if(o && +o.dataset.fi !== pos){ pos = +o.dataset.fi; mark(); } });
  bg.addEventListener('click', function(e){ if(e.target.closest('[data-fx]')) return close(); var o = e.target.closest('[data-fi]'); if(o) run(+o.dataset.fi); });
  paint(); inp.focus();
}
/* Tab bleibt im geöffneten Fenster */
function trapTab(el, e){
  var fs = $$('button,a[href],input,select,textarea,iframe,[tabindex],[contenteditable=true]', el).filter(function(x){ return !x.disabled && x.tabIndex >= 0 && x.getClientRects().length; }); if(!fs.length){ e.preventDefault(); return; }
  var a = document.activeElement, i = fs.indexOf(a);
  if(e.shiftKey ? i <= 0 : i === fs.length - 1 || !el.contains(a)){ e.preventDefault(); fs[e.shiftKey ? fs.length - 1 : 0].focus(); }
}
/* Zeilen und Karten, die man anklicken kann, sind auch per Tab erreichbar (Enter öffnet). Hat die Karte schon einen eigenen Knopf dafür, bleibt es bei dem. */
function rowKeys(root){
  if(root) $$('tr[data-a],li[data-a],article[data-a],div[data-a]', root).forEach(function(r){ if(r.hasAttribute('tabindex') || r.querySelector('button[data-a="'+r.getAttribute('data-a')+'"]')) return; r.tabIndex = 0; });
}
document.addEventListener('keydown', function(e){
  if((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k'){ if(!S.user) return; e.preventDefault(); openFind(); return; }
  var t = e.target;
  if(e.key === 'Enter' && t.matches && t.matches('tr[data-a],li[data-a],article[data-a],div[data-a]')){ e.preventDefault(); t.click(); }
});
/* ================= ÜBERSICHT (Startseite) =================
   Erster Blick nach dem Login: was seit dem letzten Besuch reingekommen ist und was wartet.
   Kennzahlen, Eingänge, „Braucht dich“, Verlauf, Herkunft, Top-Funnels und gebuchte Termine – alles aus echten Daten. */

/* Avatare nach dem Verfahren von Boring Avatars (Variante „Beam“ mit Gesicht, boringavatars.com, MIT-Lizenz) –
   lokal erzeugt, kein Aufruf eines fremden Servers; gleicher Name ergibt immer dasselbe Gesicht. Viele Pastelltöne. */
var BA_COLORS = ['#ffc4b8', '#ffd6b0', '#f6e3c6', '#fdeea0', '#e6f5a6', '#c8efb4', '#b3ecd0', '#aeeee6', '#b4e2f7', '#bdd3ff', '#c8c6ff', '#d9c2ff', '#ecc0f7', '#fcc0e6', '#ffc0d2', '#ffcac4'], baN = 0;
function baNum(s){ var n = 2166136261; for(var i = 0; i < s.length; i++) n = Math.imul(n ^ s.charCodeAt(i), 16777619) >>> 0; return n % 1000003; }
function baDigit(n, p){ return Math.floor((n / Math.pow(10, p)) % 10); }
function baUnit(n, range, idx){ var v = n % range; return idx && baDigit(n, idx) % 2 === 0 ? -v : v; }
function baBool(n, p){ return !(baDigit(n, p) % 2); }
function boringAvatar(name){
  var n = baNum(String(name || '?')), L = BA_COLORS.length, S0 = 36, id = 'ba' + (++baN);
  var wi = n % L, wc = BA_COLORS[wi], bg = BA_COLORS[(wi + 4 + baDigit(n, 3) % 9) % L];
  var ptx = baUnit(n, 10, 1), wtx = ptx < 5 ? ptx + S0 / 9 : ptx, pty = baUnit(n, 10, 2), wty = pty < 5 ? pty + S0 / 9 : pty;
  var rot = baUnit(n, 360), sc = 1 + baUnit(n, S0 / 12) / 10, open = baBool(n, 2), circle = baBool(n, 1), eye = baUnit(n, 5), mouth = baUnit(n, 3), frot = baUnit(n, 10, 3);
  var ftx = wtx > S0 / 6 ? wtx / 2 : baUnit(n, 8, 1), fty = wty > S0 / 6 ? wty / 2 : baUnit(n, 7, 2), face = '#2b2540';
  return '<svg viewBox="0 0 36 36" aria-hidden="true"><mask id="'+id+'" maskUnits="userSpaceOnUse" x="0" y="0" width="36" height="36"><rect width="36" height="36" rx="72" fill="#fff"/></mask><g mask="url(#'+id+')">'
    + '<rect width="36" height="36" fill="'+bg+'"/><rect x="0" y="0" width="36" height="36" transform="translate('+wtx+' '+wty+') rotate('+rot+' 18 18) scale('+sc+')" fill="'+wc+'" rx="'+(circle ? 36 : 6)+'"/>'
    + '<g transform="translate('+ftx+' '+fty+') rotate('+frot+' 18 18)">'
    + (open ? '<path d="M15 '+(19 + mouth)+'c2 1 4 1 6 0" stroke="'+face+'" fill="none" stroke-linecap="round"/>' : '<path d="M13,'+(19 + mouth)+' a1,0.75 0 0,0 10,0" fill="'+face+'"/>')
    + '<rect x="'+(14 - eye)+'" y="14" width="1.5" height="2" rx="1" fill="'+face+'"/><rect x="'+(20 + eye)+'" y="14" width="1.5" height="2" rx="1" fill="'+face+'"/></g></g></svg>';
}

/* Art des Funnels: fest eingestellt (Funnel → Allgemein → „Art“), sonst aus Name und Inhalt abgeleitet. Gleiche Regeln in _shared/report.mjs (funnelKind) */
function fKind(f){ var k0 = f && f.settings && f.settings.kind; if(k0 && HK[k0]) return k0;
  var s = ((f && f.template) || '') + ' ' + ((f && f.name) || '').toLowerCase();
  if(/feedback|restaurant|bewertung|zufrieden|wie war/.test(s)) return 'feedback';
  if(/recruit|azubi|pflege|bewerb|job|karriere/.test(s)) return 'bewerbung';
  if(/montage|abnahme|bericht|protokoll/.test(s)) return 'bericht';
  if(f && f.pages && FP.allBlocks(f).some(function(b){ return b.type === 'rating'; })) return 'feedback';
  return 'anfrage'; }
/* Leads und Feedback laufen getrennt: eigene Ansicht, eigener Status, eigene Zahlen */
function isFbF(f){ return fKind(f) === 'feedback'; }
function leadKind(l){ return fKind(getF(l.funnelId) || {name:l.funnelName}); }
function isFb(l){ return leadKind(l) === 'feedback'; }
function notFb(l){ return !isFb(l); }
var HK = {anfrage:'Anfragen', feedback:'Feedback', bericht:'Berichte', bewerbung:'Bewerbungen'};
function leadSrc(l){ var u = l.utm || {}, s = String(u.utm_source || '').toLowerCase();
  if(u.ref) return 'QR-Codes & NFC';
  if(u.fbclid || /insta|facebook|meta|fb/.test(s)) return 'Social Media';
  if(u.gclid || /google/.test(s)) return 'Google';
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : 'Direkt & Website'; }
function leadOrg(l){ return leadOrigin(l) || ((l.utm || {}).utm_source ? leadSrc(l) : 'Direkt'); }
function homeSince(){
  if(S.lastSeen == null){ var k = 'tt.seen.' + ((S.user && S.user.id) || 'x'), prev = 0; try{ prev = +localStorage.getItem(k) || 0; localStorage.setItem(k, Date.now()); }catch(e){}
    S.lastSeen = prev && Date.now() - prev < 30 * 864e5 ? prev : Date.now() - 864e5; }
  return S.lastSeen; }
function homePeriod(){ return {heute:1, w:7, m:30}[S.hp || 'heute']; }
function sumDaily(fs, key, from, to){ var t = 0; for(var ts = from; ts <= to; ts += 864e5){ var k = dayKey(ts); fs.forEach(function(f){ t += ((f.stats.daily || {})[k] || {})[key] || 0; }); } return t; }
function trendTxt(cur, prev, unit){ if(!prev && !cur) return ''; if(!prev) return '<b>'+I('trendUp',13)+'neu</b>'; var d = (cur - prev) / prev * 100, up = d >= 0; if(Math.abs(d) < .05) return '<span class="x">unverändert '+unit+'</span>';
  return '<b class="'+(up?'':'dn')+'">'+I(up?'trendUp':'trendDown',13)+(Math.abs(d) >= 10 ? Math.round(Math.abs(d)) : Math.abs(d).toFixed(1).replace('.', ','))+' %</b><span class="x">'+unit+'</span>'; }
function sparkPath(arr){ var mx = Math.max.apply(null, arr.concat([1])), mn = Math.min.apply(null, arr), w = 70, h = 22, pts = arr.map(function(v, i){ return [i * w / (arr.length - 1), h - 2 - (h - 4) * (v - mn) / ((mx - mn) || 1)]; });
  var d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1); for(var i = 1; i < pts.length; i++){ var a = pts[i - 1], b = pts[i], cx = (a[0] + b[0]) / 2; d += ' C' + cx.toFixed(1) + ' ' + a[1].toFixed(1) + ' ' + cx.toFixed(1) + ' ' + b[1].toFixed(1) + ' ' + b[0].toFixed(1) + ' ' + b[1].toFixed(1); } return d; }

function viewHome(){
  var VF = scopedFunnels(), VL = scopedLeads().slice().sort(function(a, b){ return b.createdAt - a.createdAt; }), since = homeSince(), now = Date.now();
  var days = homePeriod(), from = S.hp && S.hp !== 'heute' ? now - (days - 1) * 864e5 : new Date().setHours(0, 0, 0, 0), pfrom = from - days * 864e5;
  var inP = function(l, a, b){ return l.createdAt >= a && l.createdAt < b; };
  var nNew = VL.filter(function(l){ return l.createdAt > since; }).length;
  /* Kennzahlen zählen nur Leads; Feedback hat eine eigene Karte. Gibt es nur Feedback-Funnels, gelten sie für Feedback. */
  var LF = VF.filter(function(f){ return !isFbF(f); }), FF = VF.filter(isFbF), onlyFb = !LF.length && FF.length > 0, both = LF.length > 0 && FF.length > 0;
  var KF = onlyFb ? FF : LF, LL = onlyFb ? VL : VL.filter(notFb), FL = VL.filter(isFb);
  var today = !S.hp || S.hp === 'heute', leadsP = LL.filter(function(l){ return inP(l, from, now + 1); }).length;
  /* „Heute“ fair vergleichen: gleicher Zeitraum gestern (00:00 bis jetzt minus 24 Std.) */
  var leadsPP = today ? LL.filter(function(l){ return inP(l, from - 864e5, now - 864e5); }).length : LL.filter(function(l){ return inP(l, pfrom, from); }).length;
  var vP = sumDaily(KF, 'v', from, now), vPP = sumDaily(KF, 'v', pfrom, from - 1), cP = sumDaily(KF, 'l', from, now), cPP = sumDaily(KF, 'l', pfrom, from - 1);
  var conv = vP ? cP / vP * 100 : 0, convP = vPP ? cPP / vPP * 100 : 0;
  var open = LL.filter(function(l){ return l.status !== 'gewonnen' && l.status !== 'verloren'; }), pipe = open.reduce(function(a, l){ return a + (l.total || 0); }, 0);
  var wait = VL.filter(function(l){ return l.status === 'neu' && now - l.createdAt > 864e5 && (!isFb(l) || fbCrit(l)); }); /* Lob muss niemand abarbeiten, Kritik schon */
  var name = ((S.user && (S.user.name || S.user.email)) || '').split(/[ @]/)[0], hr = new Date().getHours();
  var hi = hr < 11 ? 'Guten Morgen' : hr < 18 ? 'Hallo' : 'Guten Abend';
  var pl = {heute:'Heute', w:'7 Tage', m:'30 Tage'}, unit = S.hp === 'm' ? 'zum Vormonat' : S.hp === 'w' ? 'zur Vorwoche' : 'zu gestern';
  var lastTxt = new Date(since).toLocaleString('de-DE', {weekday:'long', hour:'2-digit', minute:'2-digit'}).replace(',', ' um');
  var h = '<div class="page home v3">';
  h += '<div class="ph hrv"><div><h1>'+hi+(name ? ', '+esc(name) : '')+'</h1><p>'+(nNew ? 'Seit deinem letzten Besuch ('+esc(lastTxt)+' Uhr) sind <b>'+nNew+' neue Eingänge</b> da'+(wait.length ? ' – '+wait.length+' davon warten länger als einen Tag.' : '.') : 'Seit deinem letzten Besuch ist nichts Neues reingekommen.')+'</p></div><div class="sp"></div>'
    + '<div class="hseg" role="tablist" aria-label="Zeitraum"><i></i>'+['heute','w','m'].map(function(k){ return '<button role="tab" class="'+((S.hp||'heute')===k?'on':'')+'" data-a="homeP" data-v="'+k+'">'+pl[k]+'</button>'; }).join('')+'</div></div>';
  /* Kennzahlen */
  var sv = series14(KF, 'v'), sl = series14(KF, 'l'), sc = sv.map(function(v, i){ return v ? sl[i] / v * 100 : 0; });
  var card = function(cls, tone, ic, lb, val, attrs, tr, spark){ return '<div class="card hk '+cls+' hrv"><span class="hic t-'+tone+'">'+I(ic, 20)+'</span><span class="lb">'+lb+'</span><span class="v" '+attrs+'>'+val+'</span><span class="tr">'+tr+'</span>'+(spark ? '<svg class="spk" viewBox="0 0 70 22" aria-hidden="true"><path class="l t-'+tone+'" d="'+sparkPath(spark)+'"/></svg>' : '')+'</div>'; };
  h += '<section class="hks">'
    + card('hi', 'brand', onlyFb ? 'msg' : 'inbox', onlyFb ? 'Neues Feedback' : both ? 'Neue Leads' : 'Neue Eingänge', '0', 'data-to="'+leadsP+'"', trendTxt(leadsP, leadsPP, unit), sl)
    + (both ? (function(){ var n = FL.filter(function(l){ return inP(l, from, now + 1); }), a = fbAvg(n); return card('', 'rose', 'msg', 'Neues Feedback', '0', 'data-to="'+n.length+'"', a ? starsHtml({v:a, max:5}, 'sm')+'<span class="x">Ø '+a.toFixed(1).replace('.', ',')+'</span>' : '<span class="x">'+(today ? 'heute bisher' : 'keine Bewertung')+'</span>', null); })() : '')
    + (both ? '' : card('', 'sky', 'eye', 'Aufrufe', '0', 'data-to="'+vP+'"', today ? '<span class="x">heute bisher</span>' : trendTxt(vP, vPP, unit), sv))
    + card('', 'mint', 'percent', onlyFb ? 'Abschlussquote' : 'Conversion', '0', 'data-to="'+conv.toFixed(1)+'" data-dec="1" data-suf=" %"', today ? '<span class="x">heute bisher</span>' : trendTxt(conv, convP, unit), sc)
    + (onlyFb ? card('', 'apri', 'star', 'Ø Bewertung', '0', 'data-to="'+fbAvg(FL).toFixed(1)+'" data-dec="1"', starsHtml({v:fbAvg(FL), max:5}, 'sm')+'<span class="x">gesamt</span>', null)
      : card('', 'apri', 'euro', 'Pipeline-Wert', '0', 'data-to="'+Math.round(pipe)+'" data-suf=" €"', '<span class="x">'+open.length+' offene Anfragen</span>', null))
    + '</section>';
  /* Neue Eingänge + Braucht dich */
  var cnt = {all:0, anfrage:0, feedback:0, bericht:0, bewerbung:0}, rows = VL.slice(0, 40);
  rows.forEach(function(l){ var k = fKind(getF(l.funnelId)); cnt.all++; cnt[k]++; });
  var tab = S.htab || 'all';
  var stt = function(l){ var age = now - l.createdAt; if(l.status === 'neu' && age > 864e5 && (!isFb(l) || fbCrit(l))) return '<span class="hst warte">Wartet '+Math.floor(age / 36e5)+' Std.</span>'; var sid = isFb(l) ? fbSt(l) : l.status, s = stList(l).filter(function(x){ return x[0] === sid; })[0]; return '<span class="hst s-'+esc(sid)+'">'+esc(s ? s[1] : l.status)+'</span>'; };
  var sub = function(l){ var f = (l.fields || []).filter(function(x){ return x.type !== 'signature' && x.type !== 'checkbox' && x.inputType !== 'email' && x.inputType !== 'tel' && !/name/i.test(x.key || ''); }).slice(0, 2).map(function(x){ var r = rateOf(x); return r ? starsHtml(r, 'sm') : esc(x.value); }).join(' · '); return f || esc(l.email || l.phone || ''); };
  h += '<section class="hrow"><div class="card hin hrv"><div class="hch"><h2>Neue Eingänge</h2><span class="sp"></span><button class="btn sm" data-a="nav" data-v="'+(onlyFb || S.htab === 'feedback' ? 'feedback">Alles Feedback' : 'contacts">Alle Kontakte')+'</button></div>'
    + '<div class="htabs" role="tablist"><span class="ul"></span>'+[['all','Alle']].concat(Object.keys(HK).map(function(k){ return [k, HK[k]]; })).filter(function(t){ return t[0] === 'all' || cnt[t[0]]; }).map(function(t){ return '<button role="tab" class="'+(tab===t[0]?'on':'')+'" data-a="homeT" data-v="'+t[0]+'">'+t[1]+'<span>'+cnt[t[0]]+'</span></button>'; }).join('')+'</div>';
  var shown = rows.filter(function(l){ return tab === 'all' || fKind(getF(l.funnelId)) === tab; }).slice(0, 8);
  if(!shown.length) h += '<div class="hempty">'+I('inbox', 22)+'<b>Noch keine Eingänge</b><span>Sobald jemand einen Funnel ausfüllt, erscheint er hier – mit Herkunft und Status.</span></div>';
  else h += '<div class="hscroll"><table class="htable"><thead><tr><th>Kontakt</th><th class="hm">Funnel · Herkunft</th><th>Status</th><th class="hm r">Wert</th></tr></thead><tbody>'
    + shown.map(function(l){ return '<tr data-a="lead" data-id="'+l.id+'"'+(l.createdAt > since ? ' class="nw"' : '')+'><td><div class="hwho">'+leadAv(l)+'<div><b>'+esc(l.name || (isFb(l) ? 'Anonym' : 'Unbekannt'))+'</b><small>'+sub(l)+'</small></div></div></td><td class="hm"><span class="hfn">'+esc(l.funnelName || '')+'</span><span class="horg">'+I(leadRef(l) ? 'qr' : 'link', 12)+esc(leadOrg(l))+'</span></td><td>'+stt(l)+'<small class="hwhen">'+fmtRel(l.createdAt)+'</small></td><td class="hm r hval">'+(l.total ? fmtMoney(l.total) : '–')+'</td></tr>'; }).join('')
    + '</tbody></table></div>';
  h += '</div>';
  h += '<div class="card hneed hrv"><div class="hch"><h2>Braucht dich</h2><span class="hcnt" data-hcnt>'+(wait.length ? wait.length + ' offen' : 'erledigt')+'</span></div><p class="hsub">Warten länger als 24 Stunden</p><ul class="htodo">'
    + wait.slice(0, 3).map(function(l){ return '<li data-id="'+l.id+'"><div><div class="htd">'+leadAv(l)+'<div><b>'+esc(l.name || (isFb(l) ? 'Anonym' : 'Unbekannt'))+'</b><p>'+esc(l.funnelName || '')+'</p><span class="hwt">'+I('clock', 13)+'wartet seit '+Math.floor((now - l.createdAt) / 36e5)+' Std.</span></div><div class="hac">'+(l.phone ? '<a class="btn sm pri" href="tel:'+esc(String(l.phone).replace(/\s/g, ''))+'">'+I('tel', 13)+'Anrufen</a>' : '<button class="btn sm pri" data-a="lead" data-id="'+l.id+'">Öffnen</button>')+'<button class="btn sm" data-a="homeDone" data-id="'+l.id+'">Erledigt</button></div></div></div></li>'; }).join('')
    + '</ul><div class="hdone"'+(wait.length ? ' hidden' : '')+'><span class="ok">'+I('check', 22)+'</span><b>Alles erledigt</b><span>Nichts wartet länger als einen Tag.</span></div></div></section>';
  /* Verlauf + Herkunft */
  var src = {}; VL.filter(function(l){ return now - l.createdAt < 30 * 864e5; }).forEach(function(l){ var s = leadSrc(l); src[s] = (src[s] || 0) + 1; });
  var sk = Object.keys(src).sort(function(a, b){ return src[b] - src[a]; }), tot = sk.reduce(function(a, k){ return a + src[k]; }, 0);
  if(sk.length > 4){ var rest = sk.slice(3).reduce(function(a, k){ return a + src[k]; }, 0); sk = sk.slice(0, 3); src['Sonstige'] = rest; sk.push('Sonstige'); }
  S.homeSrc = sk.map(function(k, i){ return [k, src[k], ['brand','sky','rose','apri'][i]]; });
  h += '<section class="hrow"><div class="card hrv"><div class="hch"><h2>Aufrufe und Eingänge</h2><span class="sp"></span><div class="hleg"><span><i class="t-brand"></i>Aufrufe</span><span><i class="t-rose"></i>Eingänge</span></div></div><div class="hchart" id="hchart"><svg id="hcv" viewBox="0 0 760 240" preserveAspectRatio="none" role="img" aria-label="Aufrufe und Eingänge der letzten 14 Tage"></svg><div class="htip" id="htip"></div></div></div>'
    + '<div class="card hrv"><div class="hch"><h2>Herkunft</h2><span class="sp"></span><p class="hsub0">30 Tage</p></div>'
    + (tot ? '<div class="hdonut"><svg viewBox="0 0 200 200" id="hdv"></svg><div class="mid"><b>'+fmtNum(tot)+'</b><small>Eingänge</small></div></div><ul class="hleg2" id="hleg2">'+S.homeSrc.map(function(s, i){ return '<li data-i="'+i+'"><i class="t-'+s[2]+'"></i>'+esc(s[0])+'<span>'+Math.round(s[1] / tot * 100)+' %</span></li>'; }).join('')+'</ul>' : '<div class="hempty sm">'+I('chart', 20)+'<span>Noch keine Eingänge in den letzten 30 Tagen.</span></div>')
    + '</div></section>';
  /* Top-Funnels + Termine */
  var top = VF.map(function(f){ var v = f.stats.views || 0; return {f:f, c:v ? f.stats.completes / v * 100 : 0, n:leadsOf(f.id).length}; }).filter(function(x){ return x.f.status === 'live' || x.n; }).sort(function(a, b){ return b.n - a.n || b.c - a.c; }).slice(0, 4), mxc = Math.max.apply(null, top.map(function(x){ return x.c; }).concat([1]));
  var tone = {anfrage:'brand', feedback:'rose', bericht:'mint', bewerbung:'apri'}, kic = {anfrage:'inbox', feedback:'msg', bericht:'clip', bewerbung:'userPlus'};
  h += '<section class="hrow"><div class="card hrv"><div class="hch"><h2>Top-Funnels</h2><span class="sp"></span><button class="btn sm" data-a="nav" data-v="funnels">Alle Funnels</button></div>'
    + (top.length ? '<ul class="hfl">'+top.map(function(x){ var k = fKind(x.f), cl = x.f.clientId && clientById(x.f.clientId); return '<li data-a="edit" data-id="'+x.f.id+'"><span class="hth t-'+tone[k]+'">'+I(kic[k], 18)+'</span><div><b>'+esc(x.f.name)+'</b><small>'+(cl ? esc(cl.name) + ' · ' : '')+HK[k]+'</small></div><div class="hpr"><s><i style="--w:'+(x.c / mxc).toFixed(3)+'"></i></s><span>'+x.c.toFixed(1).replace('.', ',')+' %</span></div><div class="hld">'+fmtNum(x.n)+'<small>Eingänge</small></div></li>'; }).join('')+'</ul>' : '<div class="hempty sm">'+I('funnel', 20)+'<span>Noch keine Funnels live.</span></div>')
    + '</div>' + homeCal(VL) + '</section>';
  /* Wochenvergleich */
  var w1 = VL.filter(function(l){ return now - l.createdAt < 7 * 864e5; }).length, w0 = VL.filter(function(l){ var a = now - l.createdAt; return a >= 7 * 864e5 && a < 14 * 864e5; }).length;
  if(w1 > w0 && w0){ var bestF = top[0] && top[0].f; h += '<div class="card hcheer hrv"><span class="hic t-brand">'+I('star', 20)+'</span><div><b>Stark – '+Math.round((w1 - w0) / w0 * 100)+' % mehr Eingänge als letzte Woche.</b><p>'+(bestF ? '„'+esc(bestF.name)+'“ bringt die meisten. ' : '')+'Weiter so.</p></div><span class="sp"></span><button class="btn sm" data-a="nav" data-v="analytics">Analytics öffnen</button></div>'; }
  return h + '</div>';
}

/* Termine aus Kalender-Antworten der Funnels */
function homeEvents(VL){ var ev = {}; VL.forEach(function(l){ Object.keys(l.answers || {}).forEach(function(k){ var v = l.answers[k]; if(v && typeof v === 'object' && /^\d{4}-\d{2}-\d{2}$/.test(v.date || '')) (ev[v.date] = ev[v.date] || []).push({t:v.time || '', n:l.name || l.email || 'Termin', f:l.funnelName || '', k:fKind(getF(l.funnelId)), id:l.id}); }); });
  Object.keys(ev).forEach(function(d){ ev[d].sort(function(a, b){ return a.t < b.t ? -1 : 1; }); }); return ev; }
function homeCal(VL){
  var ev = homeEvents(VL), base = S.hcal ? new Date(S.hcal) : new Date(); base.setDate(1);
  var y = base.getFullYear(), m = base.getMonth(), first = (new Date(y, m, 1).getDay() + 6) % 7, nd = new Date(y, m + 1, 0).getDate(), today = dayKey(Date.now());
  var sel = S.hsel || today, tone = {anfrage:'brand', feedback:'rose', bericht:'mint', bewerbung:'apri'};
  var c = '<div class="card hcal hrv"><div class="hch"><h2>Gebuchte Termine</h2></div><div class="hmh"><button class="ic btn ghost sm" data-a="homeCal" data-v="-1" aria-label="Voriger Monat">'+I('left', 15)+'</button><b>'+base.toLocaleString('de-DE', {month:'long', year:'numeric'})+'</b><button class="ic btn ghost sm" data-a="homeCal" data-v="1" aria-label="Nächster Monat">'+I('right', 15)+'</button></div><div class="h7">'
    + ['Mo','Di','Mi','Do','Fr','Sa','So'].map(function(d){ return '<span class="wd">'+d+'</span>'; }).join('');
  for(var i = 0; i < first; i++) c += '<span></span>';
  for(var d = 1; d <= nd; d++){ var k = y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0'), e = ev[k] || [];
    c += '<button class="hd'+(k === today ? ' tdy' : '')+(k === sel ? ' sel' : '')+'" data-a="homeDay" data-v="'+k+'">'+d+(e.length ? '<span class="dt">'+e.slice(0, 3).map(function(x){ return '<i class="t-'+tone[x.k]+'"></i>'; }).join('')+'</span>' : '')+'</button>'; }
  var list = ev[sel] || [];
  c += '</div><div class="hev">'+(list.length ? list.map(function(x){ return '<button data-a="lead" data-id="'+x.id+'"><time>'+esc(x.t || '–')+'</time><i class="t-'+tone[x.k]+'"></i><span>'+esc(x.n)+'</span><small>'+esc(x.f)+'</small></button>'; }).join('') : '<p>Keine Termine an diesem Tag.</p>')+'</div></div>';
  return c;
}

/* Nach dem Zeichnen: Markierungen, Zahlen, Diagramm, Ring – mit kurzer, einmaliger Bewegung */
function homeMount(root){
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var slide = function(box, on, vertical){ var i = box && box.querySelector(':scope > i, :scope > .ul'); if(!i || !on) return; if(vertical) i.style.transform = 'translateY(' + on.offsetTop + 'px)'; else { i.style.width = on.offsetWidth + 'px'; i.style.transform = 'translateX(' + on.offsetLeft + 'px)'; } };
  slide(root.querySelector('.hseg'), root.querySelector('.hseg .on')); slide(root.querySelector('.htabs'), root.querySelector('.htabs .on'));
  var fmt = function(el, v){ var dec = +el.getAttribute('data-dec') || 0; el.textContent = (dec ? v.toFixed(dec).replace('.', ',') : Math.round(v).toLocaleString('de-DE')) + (el.getAttribute('data-suf') || ''); };
  var first = !S.homeSeen; S.homeSeen = true;
  root.querySelectorAll('.hk .v[data-to]').forEach(function(el){ var to = +el.getAttribute('data-to'); if(reduce || !first){ fmt(el, to); return; } var t0 = performance.now(); (function st(t){ var p = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - p, 4); fmt(el, to * e); if(p < 1) requestAnimationFrame(st); })(t0); });
  if(first && !reduce){ root.classList.add('hanim'); root.querySelectorAll('.hrv').forEach(function(el, i){ el.style.setProperty('--d', Math.min(i, 8) * 40 + 'ms'); }); requestAnimationFrame(function(){ requestAnimationFrame(function(){ root.classList.add('hin'); }); }); }
  /* Verlauf der letzten 14 Tage */
  var cv = root.querySelector('#hcv'); if(cv){
    var VF = scopedFunnels(), views = series14(VF, 'v'), leads = series14(VF, 'l'), lab = []; for(var i = 13; i >= 0; i--){ var dt = new Date(Date.now() - i * 864e5); lab.push(dt.getDate() + '.' + (dt.getMonth() + 1) + '.'); }
    var W = 760, H = 240, pl = 36, pb = 22, pt = 10, mx = Math.max.apply(null, views.concat([10])) * 1.15, ml = Math.max.apply(null, leads.concat([4])) * 2.4;
    var X = function(i){ return pl + i * (W - pl - 8) / 13; }, Y = function(v){ return pt + (H - pt - pb) * (1 - v / mx); }, YL = function(v){ return pt + (H - pt - pb) * (1 - v / ml); };
    var pts = views.map(function(v, i){ return [X(i), Y(v)]; }), d = 'M' + pts[0][0] + ' ' + pts[0][1];
    for(var j = 1; j < pts.length; j++){ var a = pts[j - 1], b = pts[j], cx = (a[0] + b[0]) / 2; d += ' C' + cx + ' ' + a[1] + ' ' + cx + ' ' + b[1] + ' ' + b[0] + ' ' + b[1]; }
    var g = '<defs><linearGradient id="hga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--brand)" stop-opacity=".2"/><stop offset="1" stop-color="var(--brand)" stop-opacity="0"/></linearGradient></defs><g class="gr">', step = Math.max(1, Math.ceil(mx / 4 / 10) * 10);
    for(var gv = 0; gv <= mx; gv += step) g += '<line x1="'+pl+'" x2="'+(W - 4)+'" y1="'+Y(gv)+'" y2="'+Y(gv)+'"/><text x="0" y="'+(Y(gv) + 4)+'">'+gv+'</text>';
    g += '</g><g class="ax">'; lab.forEach(function(t, i){ if(i % 2 === 1 || i === 13) g += '<text x="'+X(i)+'" y="'+(H - 4)+'" text-anchor="middle">'+t+'</text>'; }); g += '</g>';
    leads.forEach(function(v, i){ g += '<rect class="bar" style="--i:'+i+'" x="'+(X(i) - 5)+'" y="'+YL(v)+'" width="10" height="'+Math.max(0, H - pb - YL(v))+'" rx="3"/>'; });
    g += '<path class="area" d="'+d+' L'+X(13)+' '+(H - pb)+' L'+X(0)+' '+(H - pb)+' Z"/><path class="ln" d="'+d+'"/><line class="cross" y1="'+pt+'" y2="'+(H - pb)+'"/><circle class="hp" r="5"/>';
    cv.innerHTML = g; var ln = cv.querySelector('.ln'); ln.style.setProperty('--len', Math.ceil(ln.getTotalLength()));
    var box = root.querySelector('#hchart'), tip = root.querySelector('#htip'), cr = cv.querySelector('.cross'), hp = cv.querySelector('.hp');
    if(first && !reduce) box.classList.add('anim'); requestAnimationFrame(function(){ box.classList.add('drawn'); });
    cv.addEventListener('pointermove', function(e){ var r = cv.getBoundingClientRect(), k = Math.max(0, Math.min(13, Math.round(((e.clientX - r.left) / r.width * W - pl) / ((W - pl - 8) / 13)))), br = box.getBoundingClientRect();
      cr.setAttribute('x1', X(k)); cr.setAttribute('x2', X(k)); cr.style.opacity = 1; hp.setAttribute('cx', X(k)); hp.setAttribute('cy', Y(views[k])); hp.style.opacity = 1;
      tip.innerHTML = '<b>'+lab[k]+(k === 13 ? ' · heute' : '')+'</b><div><i class="t-brand"></i>Aufrufe<span>'+fmtNum(views[k])+'</span></div><div><i class="t-rose"></i>Eingänge<span>'+fmtNum(leads[k])+'</span></div>';
      tip.style.left = (r.left - br.left + X(k) / W * r.width) + 'px'; tip.style.top = (r.top - br.top + Y(views[k]) / H * r.height) + 'px'; tip.classList.add('on'); });
    cv.addEventListener('pointerleave', function(){ tip.classList.remove('on'); cr.style.opacity = 0; hp.style.opacity = 0; });
  }
  /* Herkunfts-Ring */
  var dv = root.querySelector('#hdv'); if(dv && S.homeSrc){ var R = 80, C = 2 * Math.PI * R, tot = S.homeSrc.reduce(function(a, s){ return a + s[1]; }, 0), acc = 0, gap = S.homeSrc.length > 1 ? 6 : 0, dh = '<circle class="bg" cx="100" cy="100" r="'+R+'"/>';
    S.homeSrc.forEach(function(s, i){ var len = Math.max(1, C * s[1] / tot - gap); dh += '<circle class="sg t-'+s[2]+'" data-i="'+i+'" cx="100" cy="100" r="'+R+'" style="stroke-dasharray:'+len+' '+C+';--c:'+len+';--d:'+(150 + i * 110)+'ms;transform:rotate('+(acc / tot * 360)+'deg)"/>'; acc += s[1]; });
    dv.innerHTML = dh; var dn = dv.parentNode; if(first && !reduce) dn.classList.add('anim'); requestAnimationFrame(function(){ dn.classList.add('drawn'); });
    var lg = root.querySelector('#hleg2'); lg.addEventListener('pointerover', function(e){ var li = e.target.closest('li'); dv.querySelectorAll('.sg').forEach(function(c){ var on = li && c.getAttribute('data-i') === li.getAttribute('data-i'); c.classList.toggle('on', !!on); c.classList.toggle('off', !!li && !on); }); });
    lg.addEventListener('pointerleave', function(){ dv.querySelectorAll('.sg').forEach(function(c){ c.classList.remove('on', 'off'); }); }); }
  root.querySelectorAll('.hpr i').forEach(function(i){ requestAnimationFrame(function(){ i.classList.add('go'); }); });
}

/* ---------- views: funnels ---------- */
var OVERVIEW_COLORS = {blue:'Blau', green:'Grün', amber:'Bernstein', purple:'Violett', red:'Rot'};

function overviewColorPicker(f, anchor){
  if(!isAdmin()) return;
  var current = Object.hasOwn(OVERVIEW_COLORS, f.overviewColor) ? f.overviewColor : '';
  var options = [''].concat(Object.keys(OVERVIEW_COLORS)).map(function(key){
    return '<button type="button" class="btn" data-mark="'+key+'" aria-pressed="'+(current === key)+'"><i aria-hidden="true"></i>'+esc(OVERVIEW_COLORS[key] || 'Keine Farbe')+(current === key ? I('check',14) : '')+'</button>';
  }).join('');
  modal({title:'Übersichtsfarbe', sub:f.name, body:'<div class="overview-colors">'+options+'</div>',
    onClose:function(){ if(anchor.isConnected) anchor.focus(); },
    onOpen:function(el, close){
      var group = el.querySelector('.overview-colors');
      group.querySelector('[aria-pressed="true"]').focus();
      group.onclick = function(e){
        var button = e.target.closest('[data-mark]');
        if(!button || !isAdmin()) return;
        var color = button.dataset.mark;
        if(color !== current){
          f.overviewColor = color;
          save(true);
          var thumb = anchor.closest('.fcard').querySelector('.thumb');
          if(color) thumb.dataset.mark = color; else thumb.removeAttribute('data-mark');
          anchor.setAttribute('aria-label', overviewMenuLabel(f));
        }
        close();
      };
    }});
}
function overviewMenuLabel(f){
  return 'Optionen für '+f.name+(OVERVIEW_COLORS[f.overviewColor] ? ', Markierung '+OVERVIEW_COLORS[f.overviewColor] : '');
}
function viewFunnels(){
  var SF = scopedFunnels(), SL = scopedLeads();
  var fs = SF.filter(function(f){ return (S.filter === 'all' || f.status === S.filter) && (!S.q || f.name.toLowerCase().indexOf(S.q.toLowerCase()) >= 0) && (!S.fclient || (S.fclient === '-' ? !f.clientId : f.clientId === S.fclient)); });
  var nFb = SL.filter(isFb).length, hasL = SF.some(function(f){ return !isFbF(f); }), CF = hasL ? SF.filter(function(f){ return !isFbF(f); }) : SF, LL = hasL ? SL.filter(notFb) : SL;
  var views = 0, leads = LL.length, cv = 0, comp = 0; SF.forEach(function(f){ views += f.stats.views; }); CF.forEach(function(f){ cv += f.stats.views; comp += f.stats.completes; });
  var week = LL.filter(function(l){ return l.createdAt > Date.now() - 7*864e5; }).length;
  var live = SF.filter(function(f){ return f.status === 'live'; }).length;
  var h = '<div class="page v3 fns"><div class="ph"><div><h1>Funnels</h1><p>'+(scopeId()?'Funnels von <b>'+esc(scopeLabel())+'</b>.':'Erstelle, gestalte und verwalte deine mobilen Funnels.')+'</p></div><div class="sp"></div>'+(isAdmin() && trashOk() ? '<button class="btn ic trash-btn" data-a="trash" title="Papierkorb" aria-label="Papierkorb'+((db.trash || []).length ? ', '+(db.trash || []).length+' Funnel' : '')+'">'+I('trash',15)+((db.trash || []).length ? '<span class="cnt">'+(db.trash || []).length+'</span>' : '')+'</button>' : '')+'<button class="btn ic rfb" data-a="refreshStats" aria-label="Zahlen aktualisieren" title="Zahlen aktualisieren">'+I('refresh')+'</button>'+'<button class="btn pri" data-a="newFunnel">'+I('plus')+'Neuer Funnel</button></div>';
  h += kpiRow([kpi('Aktive Funnels', live + ' / ' + SF.length, 'live geschaltet', 'funnel', SF.length ? live / SF.length * 100 : 0), kpi('Aufrufe', fmtNum(views), 'gesamt', 'eye', series14(SF, 'v')), kpi(hasL || !SF.length ? 'Leads' : 'Feedbacks', fmtNum(leads), '<b>+'+week+'</b> in den letzten 7 Tagen'+(hasL && nFb ? ' · dazu '+fmtNum(nFb)+' Feedbacks' : ''), 'inbox', series14(CF, 'l')), kpi('Ø Conversion', (cv ? (comp/cv*100) : 0).toFixed(1).replace('.',',') + ' %', 'Aufruf → Abschluss', 'percent', (function(){ var v = series14(CF, 'v'), l = series14(CF, 'l'); return v.map(function(x, i){ return x ? l[i] / x * 100 : 0; }); })())]);
  h += '<div class="toolbar"><div class="seg">'+[['all','Alle'],['live','Live'],['draft','Entwurf']].map(function(x){ return '<button class="'+(S.filter===x[0]?'on':'')+'" data-a="ffilter" data-v="'+x[0]+'">'+x[1]+'</button>'; }).join('')+'</div><div style="flex:1"></div>'+(scopeId()?'':'<select class="inp" id="fcl" style="width:210px;height:36px"><option value="">Alle Kunden</option><option value="-"'+(S.fclient==='-'?' selected':'')+'>Ohne Kunde (intern)</option>'+(db.clients||[]).map(function(c){ return '<option value="'+c.id+'"'+(S.fclient===c.id?' selected':'')+'>'+esc(c.name)+'</option>'; }).join('')+'</select>')+'<label class="search">'+I('search')+'<input id="fq" placeholder="Funnels durchsuchen …" value="'+esc(S.q)+'"></label>'+'</div>';
  h += '<div class="grid">';
  fs.forEach(function(f){
    var lc = leadsOf(f.id).length;
    h += '<div class="fcard" data-a="edit" data-id="'+f.id+'"><div class="menu"><button class="btn sm ic" data-a="fmenu" data-id="'+f.id+'" aria-label="'+esc(overviewMenuLabel(f))+'">'+I('more')+'</button></div><div class="thumb"'+(OVERVIEW_COLORS[f.overviewColor] ? ' data-mark="'+esc(f.overviewColor)+'"' : '')+'>'+mini(f)+'</div>'
      + '<div class="meta"><div class="nm"><span>'+esc(f.name)+'</span><span class="pill '+(f.status==='live'?'live':'draft')+'" style="flex:none">'+(f.status==='live'?'Live':'Entwurf')+'</span></div>'
      + '<div class="who">'+(f.clientId && clientById(f.clientId) ? I('folder',12)+'<span>'+esc(clientById(f.clientId).name)+'</span>'+(f.shared?'<span class="sh" title="Für den Kunden freigeschaltet">'+I('eye',12)+'</span>':'') : '<span>Intern</span>')+'<span class="dt">· '+fmtRel(f.updatedAt)+'</span>'+(f.pages.some(function(p){ return p.ab && p.ab.on; }) ? '<span class="pe ab on">'+I('split',11)+'A/B-Test</span>' : '')+'</div>'
      + '<div class="fst"><div><b>'+fmtNum(f.stats.views)+'</b><small>Aufrufe</small></div><div><b>'+lc+'</b><small>'+(isFbF(f) ? 'Feedbacks' : 'Leads')+'</small></div><div><b>'+conv(f).toFixed(1).replace('.',',')+' %</b><small>Conversion</small></div></div></div></div>';
  });
  h += '<button class="newcard" data-a="newFunnel"><div class="pl">'+I('plus',20)+'</div><b style="color:var(--ink)">Neuer Funnel</b><span style="font-size:var(--fs-13)">Vorlage, KI oder leer</span></button></div>';
  if(!fs.length && S.q) h += '<div class="empty" style="margin-top:16px">Keine Funnels gefunden.</div>';
  return h + '</div>';
}
/* Kennzahl als Karte im Stil der Übersicht: Icon-Kachel, Label, Wert, Hinweis, optional Mini-Kurve (Zahlenreihe) oder Anteil (Zahl 0–100).
   Reine Zahlen („682“, „6,5 %“, „5.529 €“) zählen beim ersten Öffnen der Seite hoch (pageMount). Die erste Karte einer Reihe ist hervorgehoben. */
var KPI_TONE = {inbox:'rose', funnel:'sky', folder:'brand', eye:'sky', play:'brand', percent:'mint', check:'sky', euro:'apri', star:'apri', users:'sky'};
function kpi(l, v, d, ic, series){
  var tone = KPI_TONE[ic] || 'brand', m = String(v).match(/^(\d{1,3}(?:\.\d{3})*|\d+)(?:,(\d+))?( %| €)?$/), attrs = '';
  if(m){ var num = +(m[1].replace(/\./g, '') + (m[2] ? '.' + m[2] : '')); attrs = ' data-to="'+num+'"'+(m[2] ? ' data-dec="'+m[2].length+'"' : '')+(m[3] ? ' data-suf="'+m[3]+'"' : ''); }
  var vis = typeof series === 'number' ? '<span class="kpr" role="img" aria-label="'+Math.round(series)+' %"><i style="transform:scaleX('+(Math.max(0, Math.min(100, series)) / 100).toFixed(3)+')"></i></span>'
    : (series && series.length > 1 ? '<svg class="spk" viewBox="0 0 70 22" aria-hidden="true"><path class="l t-'+tone+'" d="'+sparkPath(series)+'"/></svg>' : '');
  return '<div class="card hk hrv"><span class="hic t-'+tone+'">'+I(ic, 20)+'</span><span class="lb">'+l+'</span><span class="v"'+attrs+'>'+v+'</span><span class="tr">'+d+'</span>'+vis+'</div>';
}
function kpiRow(cards){ var n = cards.length; if(n) cards[0] = cards[0].replace('card hk ', 'card hk hi '); return '<section class="hks'+(n === 5 ? ' c5' : n === 3 ? ' c3' : '')+'">' + cards.join('') + '</section>'; }
/* Einmalige Einblendung und hochzählende Kennzahlen beim ersten Öffnen einer Seite (wie Übersicht und Kontakte); danach sofort fertig. */
function pageMount(root, key){
  if(!root) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  S.pgSeen = S.pgSeen || {}; var first = !S.pgSeen[key]; S.pgSeen[key] = true;
  var cards = root.querySelectorAll('.hk .v[data-to]');
  if(first && !reduce) cards.forEach(function(el){ var to = +el.getAttribute('data-to'), dec = +el.getAttribute('data-dec') || 0, suf = el.getAttribute('data-suf') || '', t0 = performance.now();
    (function st(t){ var p = Math.min(1, (t - t0) / 700), e = 1 - Math.pow(1 - p, 4), v = to * e; el.textContent = (dec ? v.toFixed(dec).replace('.', ',') : Math.round(v).toLocaleString('de-DE')) + suf; if(p < 1) requestAnimationFrame(st); })(t0); });
  if(first){ var els = []; Array.prototype.forEach.call(root.children, function(c){ if(c.classList.contains('hks')) els.push.apply(els, c.children); else els.push(c); });
    root.classList.add('hanim'); els.forEach(function(el, i){ el.classList.add('hrv'); el.style.setProperty('--d', Math.min(i, 6) * 40 + 'ms'); }); requestAnimationFrame(function(){ requestAnimationFrame(function(){ root.classList.add('hin'); }); }); }
}
function spark(vals){
  var w = 200, h = 30, mn = Math.min.apply(0, vals), mx = Math.max.apply(0, vals), rg = (mx - mn) || 1;
  var d = vals.map(function(x, i){ return (i ? 'L' : 'M') + (i / (vals.length - 1) * w).toFixed(1) + ' ' + (h - 3 - (x - mn) / rg * (h - 6)).toFixed(1); }).join(' ');
  var id = 'sp' + uid().slice(0,5);
  return '<svg class="spark" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".16"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><path d="'+d+' L'+w+' '+h+' L0 '+h+'Z" fill="url(#'+id+')"/><path d="'+d+'" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>';
}
/* 14-Tage-Reihen aus den Tagesstatistiken mehrerer Funnels */
function series14(fs, key){ var out = []; for(var i = 13; i >= 0; i--){ var k = dayKey(Date.now() - i*864e5), t = 0; fs.forEach(function(f){ t += ((f.stats.daily||{})[k]||{})[key] || 0; }); out.push(t); } return out; }

/* Testdaten zurücksetzen: Einträge (Anfragen, Feedback, Berichte, Bewerbungen) und Aufrufe/Statistik löschen.
   Funnels selbst, Design, Codes, Automationen und Einstellungen bleiben unverändert. */
function resetData(fids, label){
  var ls = db.leads.filter(function(l){ return fids.indexOf(l.funnelId) >= 0; }), views = 0;
  db.funnels.forEach(function(f){ if(fids.indexOf(f.id) >= 0) views += (f.stats && f.stats.views) || 0; });
  if(!fids.length){ toast('Keine Funnels zum Zurücksetzen'); return; }
  confirmBox('Daten zurücksetzen?', 'Für ' + label + ' werden ' + ls.length + (ls.length === 1 ? ' Eintrag' : ' Einträge') + ' und ' + fmtNum(views) + ' Aufrufe samt Statistik dauerhaft gelöscht. Funnels, Design, Codes und Einstellungen bleiben erhalten.', 'Zurücksetzen', function(){
    db.leads = db.leads.filter(function(l){ return fids.indexOf(l.funnelId) < 0; });
    db.funnels.forEach(function(f){ if(fids.indexOf(f.id) < 0) return; f.stats = {views:0, starts:0, completes:0, pages:{}, daily:{}, clicks:{}}; rgClear(f); delete f._insL; }); RG_ALL = {};
    save(true);
    if(REMOTE && sb) sb.from('events').delete().in('funnel_id', fids).then(function(r){ if(r.error) toast('Aufrufe konnten nicht gelöscht werden: ' + r.error.message); });
    render(); toast(label.charAt(0).toUpperCase() + label.slice(1) + ' zurückgesetzt: ' + ls.length + (ls.length === 1 ? ' Eintrag' : ' Einträge') + ' und alle Aufrufe gelöscht');
  }, true);
}
function funnelMenu(btn, id){
  var f = getF(id);
  dropdown(btn, [
    {k:'e', l:'Bearbeiten', ic:'edit', fn:function(){ go('editor', id); }},
    {k:'p', l:'Vorschau', ic:'eye', fn:function(){ openPreview(f); }},
    {k:'t', l:'Testlink kopieren', ic:'link', fn:function(){ copyTestUrl(f); }},
    {k:'r', l:'Umbenennen', ic:'type', fn:function(){ promptBox('Funnel umbenennen','Name',f.name,function(v){ f.name = v; save(); render(); }); }},
    {k:'color', l:'Übersichtsfarbe', ic:'palette', fn:function(){ overviewColorPicker(f, btn); }},
    {k:'d', l:'Duplizieren', ic:'dup', fn:function(){ duplicateFunnel(f); }},
    {k:'mf', l:'Nach vorne schieben', ic:'chevUp', fn:function(){ moveFunnel(id, -1); }},
    {k:'mb', l:'Nach hinten schieben', ic:'chevDown', fn:function(){ moveFunnel(id, 1); }},
    {k:'s', l:f.status==='live'?'Offline nehmen':'Live schalten', ic:'rocket', fn:function(){ f.status = f.status==='live'?'draft':'live'; save(); render(); toast(f.status==='live'?'Funnel ist live':'Funnel ist jetzt Entwurf'); }},
    {k:'x', l:'Exportieren / Einbetten', ic:'code', fn:function(){ publishModal(f); }},
    {k:'a', l:'Analytics', ic:'chart', fn:function(){ S.afid = id; go('analytics'); }},
    {k:'reset', l:'Daten zurücksetzen', ic:'refresh', fn:function(){ resetData([id], '„' + f.name + '“'); }},
    '-',
    {k:'del', l:'In den Papierkorb', ic:'trash', danger:true, fn:function(){ trashFunnel(f); }}
  ]);
}
/* ---------- Funnel-Übersicht: Reihenfolge per Ziehen ----------
   Maus: ab 5 px Bewegung. Touch: kurz gedrückt halten (scrollen bleibt normal möglich).
   Die Karte klebt am Zeiger, die anderen rücken weich nach (FLIP), Loslassen gleitet in die Lücke.
   Gespeichert wird nur die Reihenfolge (App-Einstellungen), kein Funnel wird dadurch „geändert“. */
function applyFunnelOrder(ids){
  var pos = {}, byId = {}; ids.forEach(function(id, i){ pos[id] = i; });
  var slots = [], arr = db.funnels.slice();
  arr.forEach(function(f, i){ byId[f.id] = f; if(pos[f.id] != null) slots.push(i); });
  slots.forEach(function(si, k){ arr[si] = byId[ids[k]]; });
  var same = arr.every(function(f, i){ return f === db.funnels[i]; });
  db.funnels = arr; db.funnelOrder = arr.map(function(f){ return f.id; });
  if(!same) save();
}
function moveFunnel(id, d){
  var ids = Array.prototype.map.call(document.querySelectorAll('.main .grid > .fcard[data-id]'), function(c){ return c.getAttribute('data-id'); });
  var i = ids.indexOf(id), j = i + d; if(i < 0 || j < 0 || j >= ids.length) return;
  ids.splice(j, 0, ids.splice(i, 1)[0]); applyFunnelOrder(ids); render();
  var c = document.querySelector('.main .grid > .fcard[data-id="'+id+'"] [data-a="fmenu"]'); if(c) c.focus({preventScroll:false});
}
(function(){
  var D = null, blockClick = false;
  function layoutRect(el){ var r = el.getBoundingClientRect(), m = new DOMMatrixReadOnly(getComputedStyle(el).transform); return {left:r.left - m.m41, top:r.top - m.m42, right:r.right - m.m41, bottom:r.bottom - m.m42}; }
  var RM = function(){ return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; };
  function flip(grid, fn){
    if(RM()) return fn();
    var els = Array.prototype.filter.call(grid.children, function(c){ return c !== D.card; });
    var before = els.map(function(el){ return el.getBoundingClientRect(); });
    fn();
    els.forEach(function(el, i){
      var a = before[i], b = layoutRect(el), dx = a.left - b.left, dy = a.top - b.top;
      if(!dx && !dy) return;
      el.style.transition = 'none'; el.style.transform = 'translate('+dx+'px,'+dy+'px)';
      el.getBoundingClientRect();
      el.style.transition = 'transform var(--dur-modal) var(--ease-out)'; el.style.transform = '';
    });
  }
  function hit(x, y){
    var grid = D.grid, cards = Array.prototype.filter.call(grid.children, function(c){ return c !== D.card && c.classList.contains('fcard'); });
    for(var i = 0; i < cards.length; i++){
      var r = layoutRect(cards[i]); if(x < r.left || x > r.right || y < r.top || y > r.bottom) continue;
      var t = cards[i]; if(t === D.lastT) return; D.lastT = t;
      var kids = Array.prototype.slice.call(grid.children), phi = kids.indexOf(D.ph), ti = kids.indexOf(t);
      flip(grid, function(){ grid.insertBefore(D.ph, phi < ti ? t.nextSibling : t); });
      return;
    }
    D.lastT = null;
  }
  function start(){
    var c = D.card, r = c.getBoundingClientRect();
    D.started = true; D.r = r; D.grid = c.parentNode; D.origNext = c.nextSibling;
    D.ph = document.createElement('div'); D.ph.className = 'fcard-ph'; D.ph.style.height = r.height + 'px';
    D.grid.insertBefore(D.ph, c);
    c.classList.add('fdrag'); c.style.cssText = 'position:fixed;left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px;margin:0;z-index:60;transition:scale var(--dur-pop) var(--ease-out),box-shadow var(--dur-pop) var(--ease-out);transform:translate(0,0)';
    requestAnimationFrame(function(){ if(D && D.card === c) c.classList.add('lift'); });
    document.documentElement.classList.add('fdragging');
    if(D.touch && navigator.vibrate) try{ navigator.vibrate(8); }catch(e){}
    D.sc = c.closest('.main') || document.scrollingElement;
    D.raf = requestAnimationFrame(tick);
  }
  function tick(){
    if(!D || !D.started) return;
    var sc = D.sc, r = sc === document.scrollingElement ? {top:0, bottom:window.innerHeight} : sc.getBoundingClientRect(), edge = 70, v = 0;
    if(D.y < r.top + edge) v = -Math.ceil((r.top + edge - D.y) / 5); else if(D.y > r.bottom - edge) v = Math.ceil((D.y - (r.bottom - edge)) / 5);
    if(v){ var before = sc.scrollTop; sc.scrollTop += Math.max(-18, Math.min(18, v)); if(sc.scrollTop !== before){ D.lastT = null; hit(D.x, D.y); } }
    D.raf = requestAnimationFrame(tick);
  }
  function end(cancel){
    if(!D) return; var d = D; D = null;
    clearTimeout(d.timer); cancelAnimationFrame(d.raf);
    window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); window.removeEventListener('pointercancel', onCancel); window.removeEventListener('keydown', onKey, true);
    if(!d.started) return;
    blockClick = true; setTimeout(function(){ blockClick = false; }, 0);
    if(cancel) flip(d.grid, function(){ d.grid.insertBefore(d.ph, d.origNext && d.origNext.parentNode === d.grid ? d.origNext : null); });
    var c = d.card, pr = layoutRect(d.ph);
    c.classList.remove('lift');
    c.style.transition = 'transform var(--dur-modal) var(--ease-out),scale var(--dur-modal) var(--ease-out),box-shadow var(--dur-modal) var(--ease-out)';
    c.style.transform = 'translate('+(pr.left - d.r.left)+'px,'+(pr.top - d.r.top)+'px)';
    var done = false, fin = function(){
      if(done) return; done = true;
      if(d.ph.parentNode) d.ph.parentNode.replaceChild(c, d.ph);
      c.classList.remove('fdrag'); c.style.cssText = '';
      document.documentElement.classList.remove('fdragging');
      Array.prototype.forEach.call(d.grid.children, function(el){ el.style.transition = ''; el.style.transform = ''; });
      if(!cancel) applyFunnelOrder(Array.prototype.map.call(d.grid.querySelectorAll(':scope > .fcard[data-id]'), function(x){ return x.getAttribute('data-id'); }));
    };
    if(RM()) return fin();
    c.addEventListener('transitionend', function(e){ if(e.propertyName === 'transform') fin(); });
    setTimeout(fin, 320);
  }
  function onMove(e){
    if(!D || e.pointerId !== D.id) return;
    D.x = e.clientX; D.y = e.clientY;
    var dx = D.x - D.x0, dy = D.y - D.y0;
    if(!D.started){
      if(D.touch){ if(Math.abs(dx) > 8 || Math.abs(dy) > 8) end(true); return; } /* Finger bewegt sich vor dem Halten: normales Scrollen */
      if(Math.abs(dx) + Math.abs(dy) < 5) return;
      start();
    }
    e.preventDefault();
    D.card.style.transform = 'translate('+dx+'px,'+dy+'px)';
    hit(D.x, D.y);
  }
  function onUp(e){ if(D && e.pointerId === D.id) end(false); }
  function onCancel(e){ if(D && e.pointerId === D.id) end(!D.started); }
  function onKey(e){ if(e.key === 'Escape' && D && D.started){ e.preventDefault(); e.stopPropagation(); end(true); } }
  document.addEventListener('pointerdown', function(e){
    if(D || e.button !== 0 || !e.isPrimary || S.view !== 'funnels' || !isAdmin()) return;
    var card = e.target.closest && e.target.closest('.main .grid > .fcard[data-id][data-a="edit"]');
    if(!card || e.target.closest('.menu,button,a,input,select,textarea')) return;
    D = {card:card, id:e.pointerId, x0:e.clientX, y0:e.clientY, x:e.clientX, y:e.clientY, touch:e.pointerType !== 'mouse', started:false};
    if(D.touch) D.timer = setTimeout(function(){ if(D && !D.started) start(); }, 320);
    window.addEventListener('pointermove', onMove, {passive:false}); window.addEventListener('pointerup', onUp); window.addEventListener('pointercancel', onCancel); window.addEventListener('keydown', onKey, true);
  });
  /* Während des Ziehens auf Touch: Seite nicht mitscrollen; Langdruck-Menü unterdrücken */
  document.addEventListener('touchmove', function(e){ if(D && D.started) e.preventDefault(); }, {passive:false});
  document.addEventListener('contextmenu', function(e){ if(D && D.touch) e.preventDefault(); });
  document.addEventListener('click', function(e){ if(blockClick){ e.preventDefault(); e.stopPropagation(); blockClick = false; } }, true);
})();
function duplicateFunnel(f){
  var c = clone(f); c.id = uid()+uid().slice(0,4); c.name = f.name + ' (Kopie)'; c.slug = uniqueSlug(c.name, c.id); c.status = 'draft'; c.published = null; c.versions = []; delete c._dirty; delete c._av; chSet(c, []); c.createdAt = c.updatedAt = Date.now(); c.stats = {views:0,starts:0,completes:0,pages:{},daily:{}}; delete c.demo;
  var map = {};
  c.pages.forEach(function(p){ var n = uid(); map[p.id] = n; p.id = n; p.blocks.forEach(function(b){ var nb = uid(); map[b.id] = nb; b.id = nb; }); });
  c.pages.forEach(function(p){ (p.logic||[]).forEach(function(r){ r.goto = map[r.goto] || ''; (r.cond||[]).forEach(function(cd){ cd.bid = map[cd.bid] || ''; }); }); });
  c.pages.forEach(function(p){ if(p.next) p.next = map[p.next] || ''; (p.scoreRoutes||[]).forEach(function(r){ r.goto = map[r.goto] || ''; }); p.blocks.forEach(function(b){ if(b.props.target) b.props.target = map[b.props.target] || ''; if(b.props.winPage) b.props.winPage = map[b.props.winPage] || ''; if(b.props.losePage) b.props.losePage = map[b.props.losePage] || ''; (b.props.options||[]).forEach(function(o){ if(o.goto) o.goto = map[o.goto] || ''; }); (b.props.routes||[]).forEach(function(r){ if(r.goto) r.goto = map[r.goto] || ''; }); }); });
  db.funnels.unshift(c); save(); render(); toast('Funnel dupliziert');
}

/* ---------- views: contacts ---------- */
function leadRate(l){ var r = null; (l.fields || []).some(function(x){ r = rateOf(x); return !!r; }); return r; }
/* Kurzfassung der Antworten (ohne Kontaktfelder und Bewertung) für die Liste */
function leadSum(l){ return (l.fields || []).filter(function(x){ return x.type !== 'signature' && x.type !== 'checkbox' && x.type !== 'rating' && x.type !== 'image' && x.inputType !== 'email' && x.inputType !== 'tel' && !/name/i.test(x.key || '') && x.value; }).slice(0, 2).map(function(x){ return String(x.value); }).join(' · '); }
function kindLeads(){ var k = S.cf.kind || 'all'; return scopedLeads().filter(function(l){ var lk = leadKind(l); return lk !== 'feedback' && (k === 'all' || lk === k); }); }
function filteredLeads(){
  var q = S.cf.q.toLowerCase();
  var code = S.cf.code || 'all';
  return kindLeads().filter(function(l){ var r; return (S.cf.funnel === 'all' || l.funnelId === S.cf.funnel) && (S.cf.status === 'all' || l.status === S.cf.status) && (code === 'all' || leadRef(l) === code) && (!S.cf.low || ((r = leadRate(l)) && r.v / r.max <= .6)) && (!q || [l.name,l.email,l.phone,l.funnelName,leadOrigin(l),leadSum(l)].join(' ').toLowerCase().indexOf(q) >= 0); }).sort(function(a, b){ return b.createdAt - a.createdAt; });
}
function viewContacts(){
  var ls = filteredLeads(), nSel = Object.keys(S.csel).filter(function(k){ return S.csel[k]; }).length, now = Date.now();
  var VL = scopedLeads().filter(notFb), KL = kindLeads(), kind = S.cf.kind || 'all';
  var counts = {}; STATUSES.forEach(function(s){ counts[s[0]] = KL.filter(function(l){ return l.status === s[0]; }).length; });
  var kc = {all:VL.length, anfrage:0, feedback:0, bericht:0, bewerbung:0}; VL.forEach(function(l){ kc[leadKind(l)]++; });
  var rates = KL.map(leadRate).filter(Boolean), avg = rates.length ? rates.reduce(function(a, r){ return a + r.v / r.max * 5; }, 0) / rates.length : 0;
  var showRate = ls.some(function(l){ return leadRate(l); });
  var wait = KL.filter(function(l){ return l.status === 'neu' && now - l.createdAt > 864e5; }).length;
  var d7 = KL.filter(function(l){ return now - l.createdAt < 7 * 864e5; }).length, d14 = KL.filter(function(l){ var a = now - l.createdAt; return a >= 7 * 864e5 && a < 14 * 864e5; }).length;
  var sp = []; for(var i = 13; i >= 0; i--){ var d0 = new Date(now - i * 864e5).setHours(0, 0, 0, 0); sp.push(KL.filter(function(l){ return l.createdAt >= d0 && l.createdAt < d0 + 864e5; }).length); }
  var card = function(cls, tone, ic, lb, val, attrs, tr, spark){ return '<div class="card hk '+cls+' hrv"><span class="hic t-'+tone+'">'+I(ic, 20)+'</span><span class="lb">'+lb+'</span><span class="v" '+attrs+'>'+val+'</span><span class="tr">'+tr+'</span>'+(spark ? '<svg class="spk" viewBox="0 0 70 22" aria-hidden="true"><path class="l t-'+tone+'" d="'+sparkPath(spark)+'"/></svg>' : '')+'</div>'; };
  var h = '<div class="page v3 cts"><div class="ph hrv"><div><h1>Kontakte</h1><p>Alle Anfragen aus deinen Funnels – mit Antworten und Status.</p></div><div class="sp"></div><button class="btn" data-a="csv">'+I('copy')+'CSV kopieren</button></div>';
  h += '<section class="hks">'
    + card('hi', 'brand', 'inbox', 'Neu', '0', 'data-to="'+counts.neu+'"', wait ? '<b class="dn">'+I('clock', 13)+wait+' warten</b><span class="x">länger als einen Tag</span>' : '<span class="x">noch nicht bearbeitet</span>', null)
    + card('', 'sky', 'users', 'In Bearbeitung', '0', 'data-to="'+(counts.kontaktiert + counts.angebot)+'"', '<span class="x">kontaktiert oder Angebot</span>', null)
    + (rates.length
      ? card('', 'apri', 'star', 'Ø Bewertung', '0', 'data-to="'+avg.toFixed(1)+'" data-dec="1"', starsHtml({v:avg, max:5}, 'sm')+'<span class="x">aus '+rates.length+' '+(rates.length === 1 ? 'Bewertung' : 'Bewertungen')+'</span>', null)
      : card('', 'mint', 'check', 'Gewonnen', '0', 'data-to="'+counts.gewonnen+'"', '<span class="x">'+counts.verloren+' verloren</span>', null))
    + card('', 'rose', 'trendUp', 'Letzte 7 Tage', '0', 'data-to="'+d7+'"', trendTxt(d7, d14, 'zur Vorwoche'), sp)
    + '</section>';
  h += spellHtml(VL);
  h += '<div class="card ctl hrv"><div class="htabs" role="tablist" aria-label="Art"><span class="ul"></span>'+[['all','Alle']].concat(Object.keys(HK).map(function(k){ return [k, HK[k]]; })).filter(function(t){ return t[0] === 'all' || kc[t[0]] || kind === t[0]; }).map(function(t){ return '<button role="tab" aria-selected="'+(kind===t[0])+'" class="'+(kind===t[0]?'on':'')+'" data-a="ckind" data-v="'+t[0]+'">'+t[1]+'<span>'+kc[t[0]]+'</span></button>'; }).join('')+'</div>';
  h += '<div class="ctb"><div class="seg cseg"><button class="'+(S.cf.status==='all'?'on':'')+'" data-a="cstat" data-v="all">Alle <span>'+KL.length+'</span></button>'+STATUSES.map(function(s){ return '<button class="'+(S.cf.status===s[0]?'on':'')+'" data-a="cstat" data-v="'+s[0]+'">'+s[1]+' <span>'+counts[s[0]]+'</span></button>'; }).join('')+'</div>'
    + (rates.length ? '<button class="chipb'+(S.cf.low?' on':'')+'" data-a="clow" aria-pressed="'+!!S.cf.low+'">'+I('star', 13)+'Nur Kritik</button>' : '')
    + '<select class="inp" id="cfun" aria-label="Funnel"><option value="all">Alle Funnels</option>'+scopedFunnels().filter(function(f){ return !isFbF(f) && (kind === 'all' || fKind(f) === kind); }).map(function(f){ return '<option value="'+f.id+'"'+(S.cf.funnel===f.id?' selected':'')+'>'+esc(f.name)+'</option>'; }).join('')+'</select>'
    + originSelect()
    + '<label class="search">'+I('search')+'<input id="cq" placeholder="Name, E-Mail, Antwort …" value="'+esc(S.cf.q)+'"></label></div>';
  if(nSel) h += '<div class="cbulk"><b>'+nSel+' ausgewählt</b><span class="sp"></span><span class="lbl">Status:</span>'+STATUSES.map(function(s){ return '<button class="btn sm" data-a="bulk" data-v="'+s[0]+'">'+s[1]+'</button>'; }).join('')+(isAdmin()?'<button class="btn sm danger" data-a="bulkdel">'+I('trash',13)+'Löschen</button>':'')+'</div>';
  if(!ls.length) h += '<div class="hempty">'+I('inbox', 22)+'<b>'+(VL.length ? 'Nichts gefunden' : 'Noch keine Kontakte')+'</b><span>'+(VL.length ? 'Für diese Auswahl gibt es keine Eingänge. Probier einen anderen Filter.' : 'Teste einen Funnel in der Vorschau – die Einträge landen hier.')+'</span></div>';
  else {
    h += '<div class="hscroll"><table class="htable ctab"><thead><tr><th class="cb"><input type="checkbox" class="cbx" data-a="callsel" aria-label="Alle auswählen"'+(nSel && nSel===ls.length?' checked':'')+'></th><th>Kontakt</th>'+(showRate?'<th class="crate">Bewertung</th>':'')+'<th class="hm cans">Antworten</th><th class="hm">Funnel · Herkunft</th><th>Status</th></tr></thead><tbody>';
    ls.forEach(function(l){
      var r = leadRate(l), sum = leadSum(l), age = now - l.createdAt, late = l.status === 'neu' && age > 864e5;
      h += '<tr data-a="lead" data-id="'+l.id+'"'+(S.csel[l.id]||r?' class="'+(S.csel[l.id]?'sel ':'')+(r?'hr':'')+'"':'')+'><td class="cb" data-stop><input type="checkbox" class="cbx" data-a="csel" data-id="'+l.id+'" aria-label="Auswählen"'+(S.csel[l.id]?' checked':'')+'></td>'
        + '<td><div class="hwho">'+avatar(l.name||l.email)+'<div><b>'+esc(l.name||'Unbekannt')+(l.demo?' <span class="tag">Demo</span>':'')+(l.test?' <span class="tag a">Test</span>':'')+'</b><small class="em">'+esc(l.email||l.phone||'–')+'</small>'+(r ? '<small class="mr">'+starsHtml(r, 'sm')+'</small>' : '')+'</div></div></td>'
        + (showRate ? '<td class="crate">'+(r ? starsHtml(r, 'sm')+(r.txt ? '<small class="rtx">'+esc(r.txt)+'</small>' : '') : '<span class="dim">–</span>')+'</td>' : '')
        + '<td class="hm cans"><span class="csum">'+(sum ? esc(sum) : '<span class="dim">–</span>')+'</span></td>'
        + '<td class="hm"><span class="hfn">'+esc(l.funnelName||'')+'</span><span class="horg">'+I(leadRef(l) ? 'qr' : 'link', 12)+esc(leadOrg(l))+'</span></td>'
        + '<td data-stop><select class="hst hsel s-'+esc(l.status)+'" data-a="lstat" data-id="'+l.id+'" aria-label="Status">'+STATUSES.map(function(s){ return '<option value="'+s[0]+'"'+(l.status===s[0]?' selected':'')+'>'+s[1]+'</option>'; }).join('')+'</select><small class="hwhen'+(late?' late':'')+'">'+(late ? 'wartet '+Math.floor(age / 36e5)+' Std.' : fmtRel(l.createdAt))+'</small></td></tr>';
    });
    h += '</tbody></table></div>';
  }
  return h + '</div></div>';
}
/* Kontakte: Markierung unter dem Reiter, Zahlen beim ersten Öffnen hochzählen, kurzes Einblenden */
function contactsMount(root, seen){
  seen = seen || 'ctSeen';
  if(!root) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ul = root.querySelector('.htabs .ul'), on = root.querySelector('.htabs .on');
  if(ul && on){ ul.style.width = on.offsetWidth + 'px'; ul.style.transform = 'translateX(' + on.offsetLeft + 'px)'; }
  var fmt = function(el, v){ var dec = +el.getAttribute('data-dec') || 0; el.textContent = (dec ? v.toFixed(dec).replace('.', ',') : Math.round(v).toLocaleString('de-DE')) + (el.getAttribute('data-suf') || ''); };
  var first = !S[seen]; S[seen] = true;
  root.querySelectorAll('.hk .v[data-to]').forEach(function(el){ var to = +el.getAttribute('data-to'); if(reduce || !first){ fmt(el, to); return; } var t0 = performance.now(); (function st(t){ var p = Math.min(1, (t - t0) / 700), e = 1 - Math.pow(1 - p, 4); fmt(el, to * e); if(p < 1) requestAnimationFrame(st); })(t0); });
  if(first){ var els = []; Array.prototype.forEach.call(root.children, function(c){ if(c.classList.contains('hks')) els.push.apply(els, c.children); else els.push(c); });
    root.classList.add('hanim'); els.forEach(function(el, i){ el.classList.add('hrv'); el.style.setProperty('--d', Math.min(i, 6) * 40 + 'ms'); }); requestAnimationFrame(function(){ requestAnimationFrame(function(){ root.classList.add('hin'); }); }); setTimeout(function(){ root.classList.add('hin'); }, 150); }
}
/* Bewertung aus einem Antwortfeld lesen: „2 / 5 (Schlecht)“ → {v:2, max:5, txt:'Schlecht'} */
function rateOf(x){
  if(!x || x.type !== 'rating') return null;
  var m = String(x.value).match(/^\s*(\d+(?:[.,]\d+)?)\s*\/\s*(\d+)\s*(?:\((.*)\))?/);
  return m ? {v:+m[1].replace(',', '.'), max:+m[2], txt:m[3] || ''} : null;
}
var STAR_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.8 6.4.9-4.6 4.5 1.1 6.4L12 17.4l-5.7 3 1.1-6.4-4.6-4.5 6.4-.9z"/></svg>';
/* Sterne (gelb gefüllt, Rest grau); Skalen über 7 (z. B. 0–10) als farbige Zahl */
function starsHtml(r, cls){
  if(r.max > 7) return '<span class="npsb '+(r.v >= 9 ? 'hi' : r.v >= 7 ? 'mid' : 'lo')+' '+(cls || '')+'" role="img" aria-label="'+r.v+' von '+r.max+'">'+r.v+'<small>/'+r.max+'</small></span>';
  var h = '<span class="stars '+(cls || '')+'" role="img" aria-label="'+r.v+' von '+r.max+' Sternen">';
  for(var i = 1; i <= r.max; i++) h += '<i class="'+(i <= Math.round(r.v) ? 'on' : '')+'" style="--i:'+i+'">'+STAR_SVG+'</i>';
  return h + '</span>';
}
function waLink(phone){
  var p = String(phone || '').replace(/[^\d+]/g, '');
  p = p.charAt(0) === '+' ? p.slice(1) : p.slice(0, 2) === '00' ? p.slice(2) : p.charAt(0) === '0' ? '49' + p.slice(1) : p;
  return 'https://wa.me/' + p;
}
/* Reihenfolge zum Blättern in der Detailansicht: so, wie die Liste dahinter sortiert ist */
function leadNavList(){
  var ls = S.view === 'contacts' ? filteredLeads() : S.view === 'feedback' ? filteredFb() : scopedLeads().slice().sort(function(a, b){ return b.createdAt - a.createdAt; });
  return ls.map(function(l){ return l.id; });
}
function openLead(id, swap){
  var l = db.leads.filter(function(x){ return x.id === id; })[0]; if(!l) return;
  var old = $('.drw.ld');
  if(!swap || !old){ $$('.drw,.drwbg').forEach(function(x){ x.remove(); }); old = null; }
  var f = getF(l.funnelId), kind = fKind(f), tone = {anfrage:'brand', feedback:'rose', bericht:'mint', bewerbung:'apri'}[kind], kic = {anfrage:'inbox', feedback:'msg', bericht:'clip', bewerbung:'userPlus'}[kind];
  var KL = {anfrage:'Anfrage', feedback:'Feedback', bericht:'Bericht', bewerbung:'Bewerbung'};
  var nav = leadNavList(), pos = nav.indexOf(id);
  var fields = l.fields || [], rate = null, rateF = null;
  fields.forEach(function(x){ var r = rateOf(x); if(r && !rate){ rate = r; rateF = x; } });
  var dn = 0, D = function(){ return ' style="--d:'+(dn++)+'"'; };
  var h = '<div class="ldh"><button class="btn ghost sm ic" data-nav="-1" title="Vorheriger Eingang (↑)"'+(pos <= 0 ? ' disabled' : '')+'>'+I('chevUp')+'</button><button class="btn ghost sm ic" data-nav="1" title="Nächster Eingang (↓)"'+(pos < 0 || pos >= nav.length - 1 ? ' disabled' : '')+'>'+I('chevDown')+'</button>'
    + (pos >= 0 ? '<span class="ldpos">'+(pos + 1)+' von '+nav.length+'</span>' : '')+'<span class="sp"></span><button class="btn ghost sm ic" data-x title="Schließen (Esc)">'+I('x')+'</button></div>';
  h += '<div class="db"><div class="ldc">';
  var fb = kind === 'feedback', stNow = fb ? fbSt(l) : l.status;
  /* Kopf */
  h += '<div class="ldhero"'+D()+'>'+leadAv(l)+'<h2>'+esc(l.name || (fb ? l.email || 'Anonym' : 'Unbekannt'))+(l.test ? ' <span class="tag a">Test</span>' : '')+(l.demo ? ' <span class="tag">Demo</span>' : '')+'</h2>'
    + '<div class="ldmeta"><span class="ldk t-'+tone+'">'+I(kic, 13)+KL[kind]+'</span><span>'+esc(l.funnelName || '')+'</span><span class="dot"></span><span title="'+fmtDT(l.createdAt)+'">'+fmtRel(l.createdAt)+'</span>'+(l.total ? '<span class="dot"></span><b>'+FP.money(l.total)+'</b>' : '')+'</div>';
  var acts = [];
  if(l.phone) acts.push('<a class="lda pri" href="tel:'+esc(String(l.phone).replace(/\s/g, ''))+'">'+I('tel')+'Anrufen</a>', '<a class="lda" href="'+esc(waLink(l.phone))+'" target="_blank" rel="noopener">'+I('wa')+'WhatsApp</a>');
  if(l.email) acts.push('<a class="lda'+(l.phone ? '' : ' pri')+'" href="mailto:'+esc(l.email)+'">'+I('mail')+'E-Mail</a>');
  h += (acts.length ? '<div class="ldacts">'+acts.join('')+'</div>' : '') + '</div>';
  /* Bewertung groß */
  if(fb) h += fbCard(l, rate, D);
  else if(rate) h += '<div class="ldrate"'+D()+'>'+starsHtml(rate, 'lg pop')+'<div><b>'+String(rate.v).replace('.', ',')+' <small>von '+rate.max+'</small></b><span>'+esc(rate.txt || rateF.label)+'</span></div></div>';
  /* Status */
  h += '<div class="ldsec"'+D()+'><h3>Status</h3><div class="ldst" role="radiogroup" aria-label="Status">'+stList(l).map(function(s){ return '<button role="radio" aria-checked="'+(stNow === s[0])+'" data-st="'+s[0]+'" class="'+(stNow === s[0] ? 'on' : '')+'">'+s[1]+'</button>'; }).join('')+'</div></div>';
  /* Antworten */
  if(fb) fields = fields.filter(function(x){ return x !== rateF && !isCmt(x); }); /* stehen schon oben */
  var rows = fields.map(function(x){
    var r = rateOf(x), v;
    if(x.type === 'signature' && x.image) v = '<img src="'+x.image+'" alt="Unterschrift" class="sig">';
    else if(r) v = starsHtml(r) + (r.txt ? '<span class="rtx">'+esc(r.txt)+'</span>' : '');
    else if(fb && x.type === 'choice') v = '<span class="fbk-tags">'+(/kontakt|r(ü|ue)ckruf/i.test((x.key || '') + ' ' + (x.label || '')) ? [x.value] : pickVals(l, x)).map(function(t){ return '<span>'+esc(t)+'</span>'; }).join('')+'</span>';
    else v = esc(x.value) + (x.image && x.type === 'upload' ? '<img src="'+x.image+'" alt="">' : '');
    var lnk = x.inputType === 'email' ? 'mailto:'+x.value : x.inputType === 'tel' ? 'tel:'+String(x.value).replace(/\s/g, '') : '';
    return '<div><span class="k">'+esc(x.label)+'</span><span class="v">'+(lnk ? '<a href="'+esc(lnk)+'">'+v+'</a>' : v)+'</span></div>';
  }).join('');
  h += '<div class="ldsec"'+D()+'><h3>Antworten'+(fields.length ? '<span>'+fields.length+'</span>' : '')+'</h3>'+(rows ? '<div class="ldans">'+rows+'</div>' : '<p class="ldnone">'+(fb ? 'Keine weiteren Antworten.' : 'Keine Antworten gespeichert.')+'</p>')+'</div>';
  /* Preis */
  var items = (l.items || []).map(function(it){ return '<div><span>'+esc(it.label)+(it.detail ? '<small>'+esc(it.detail)+'</small>' : '')+'</span><b>'+FP.money(it.amount)+'</b></div>'; }).join('');
  if(items) h += '<div class="ldsec"'+D()+'><h3>Preisberechnung</h3><div class="ldbill">'+items+'<div class="tot"><span>Gesamt</span><b>'+FP.money(l.total)+'</b></div></div></div>';
  /* Notiz */
  if(fb) h += '<div class="ldsec"'+D()+'><h3>Interne Notizen</h3><form class="fbk-nf"><input class="inp" id="fbnote" autocomplete="off" aria-label="Neue Notiz" placeholder="Notiz hinzufügen …"><button class="btn" type="submit">Hinzufügen</button></form><div class="fbk-nl">'+fbNotesHtml(l)+'</div></div>';
  else h += '<div class="ldsec"'+D()+'><h3>Notiz<span class="ldsaved" hidden>'+I('check', 12)+'Gespeichert</span></h3><textarea class="inp ldnote" id="dnote" placeholder="Nur für dich und dein Team sichtbar">'+esc(l.notes || '')+'</textarea></div>';
  /* Details */
  var det = [['Eingang', fmtDT(l.createdAt)], ['Herkunft', leadOrg(l)]];
  if(l.ab && f) Object.keys(l.ab).forEach(function(id){ var ap = f.pages.filter(function(p){ return p.ab && p.ab.id === id; })[0]; det.push(['A/B-Test', 'Version ' + String(l.ab[id]).toUpperCase() + (ap ? ' · ' + ap.name : '')]); });
  if(leadDev(l)) det.push(['Gerät', leadDev(l)]);
  if(leadPlace(l)) det.push(['Standort (ungefähr)', leadPlace(l)]);
  if(l.durationSec) det.push(['Ausfülldauer', l.durationSec < 90 ? l.durationSec + ' Sek.' : Math.round(l.durationSec / 60) + ' Min.']);
  if(f && isAdmin() && f.clientId && clientById(f.clientId)) det.push(['Kunde', clientById(f.clientId).name]);
  h += '<div class="ldsec"'+D()+'><h3>Details</h3><div class="lddet">'+det.map(function(x){ return '<div><span>'+x[0]+'</span><b title="'+esc(x[1])+'">'+esc(x[1])+'</b></div>'; }).join('')+'</div></div>';
  var tms = leadTimesHtml(l, f); if(tms) h += '<div class="ldsec"'+D()+'><h3>Zeit pro Seite</h3><div class="ldtm">'+tms+'</div></div>';
  h += '<div class="ldfoot"'+D()+'><button class="btn sm" data-copyj>'+I('copy', 13)+'Als JSON kopieren</button><span style="flex:1"></span>'+(isAdmin() ? '<button class="btn sm danger" data-del>'+I('trash', 13)+'Löschen</button>' : '')+'</div>';
  h += '</div></div>';
  var d = old;
  if(d){ d.innerHTML = h; d.classList.add('swap'); }
  else {
    var bg = document.createElement('div'); bg.className = 'drwbg';
    d = document.createElement('div'); d.className = 'drw ld'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.tabIndex = -1; d.setAttribute('aria-label', 'Eingang von '+(l.name || (fb ? 'Anonym' : 'Unbekannt')));
    d.innerHTML = h; document.body.appendChild(bg); document.body.appendChild(d);
    bg.onclick = function(){ closeLead(); };
  }
  d.dataset.id = id; if(!d.contains(document.activeElement)) d.focus({preventScroll:true});
  d.querySelector('[data-x]').onclick = function(){ closeLead(); };
  $$('[data-nav]', d).forEach(function(b){ b.onclick = function(){ var n = nav[pos + +b.dataset.nav]; if(n) openLead(n, true); }; });
  $$('.ldst button', d).forEach(function(b){ b.onclick = function(){
    if(fb){ if(fbSt(l) === b.dataset.st) return; fbSetSt(l, b.dataset.st); d.querySelector('.fbk-nl').innerHTML = fbNotesHtml(l); } else l.status = b.dataset.st;
    save(); S.ldDirty = true;
    $$('.ldst button', d).forEach(function(x){ var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); });
  }; });
  var saved = d.querySelector('.ldsaved'), st0 = null;
  if(fb) d.querySelector('.fbk-nf').onsubmit = function(e){ e.preventDefault(); var inp = d.querySelector('#fbnote'), v = inp.value.trim(); if(!v) return inp.focus(); fbNote(l, v); save(); S.ldDirty = true; inp.value = ''; d.querySelector('.fbk-nl').innerHTML = fbNotesHtml(l); };
  if(fb) d.querySelector('.fbk-nl').onclick = function(e){ var b = e.target.closest('[data-nx]'); if(!b) return; var pv = l.notes, ns = fbNotes(l.notes); ns.splice(+b.dataset.nx, 1); l.notes = fbNotesJoin(ns); save(); S.ldDirty = true; var paint = function(){ var box = $('.drw.ld[data-id="'+id+'"] .fbk-nl'); if(box) box.innerHTML = fbNotesHtml(l); }; paint(); toast('Notiz gelöscht', 'Rückgängig', function(){ l.notes = pv; save(); paint(); }); };
  else d.querySelector('#dnote').oninput = function(e){ l.notes = e.target.value; save(); clearTimeout(st0); saved.hidden = true; st0 = setTimeout(function(){ saved.hidden = false; }, 600); };
  d.querySelector('[data-copyj]').onclick = function(){ copyText(JSON.stringify(l, null, 2), 'Eingang als JSON kopiert'); };
  if(d.querySelector('[data-del]')) d.querySelector('[data-del]').onclick = function(){ confirmBox(fb ? 'Feedback löschen?' : 'Kontakt löschen?', (fb ? 'Dieses Feedback' : 'Dieser Kontakt')+' wird dauerhaft entfernt.','Löschen',function(){ db.leads = db.leads.filter(function(x){ return x.id !== id; }); save(); S.ldDirty = true; closeLead(); toast(fb ? 'Feedback gelöscht' : 'Kontakt gelöscht'); }, true); };
  if(!window._ldKey){
    window._ldKey = function(e){
      var dd = $('.drw.ld:not(.out)'); if(!dd || $('.modal,.fnd')) return;
      if(e.key === 'Tab'){ trapTab(dd, e); return; }
      var typing = /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '');
      if(e.key === 'Escape'){ e.preventDefault(); if(typing) document.activeElement.blur(); else closeLead(); return; }
      if(typing) return;
      var k = e.key === 'ArrowUp' || e.key === 'k' ? -1 : e.key === 'ArrowDown' || e.key === 'j' ? 1 : 0;
      if(k){ var b = dd.querySelector('[data-nav="'+k+'"]'); if(b && !b.disabled){ e.preventDefault(); b.click(); } }
    };
    document.addEventListener('keydown', window._ldKey);
  }
}
function closeLead(){
  var d = $('.drw.ld'), bg = $('.drwbg');
  var had = d && d.contains(document.activeElement), lid = d && d.dataset.id;
  if(d){ d.classList.add('out'); setTimeout(function(){ d.remove(); }, 220); }
  if(bg){ bg.classList.add('out'); setTimeout(function(){ bg.remove(); }, 220); }
  if(S.ldDirty && (S.view === 'contacts' || S.view === 'feedback' || S.view === 'home')){ S.ldDirty = false; render(); }
  if(had){ var row = $$('#main [data-a="lead"]').filter(function(x){ return x.dataset.id === lid && x.tabIndex >= 0; })[0]; if(row) row.focus({preventScroll:true}); else document.activeElement.blur(); }
}
/* ================= App-Installation und Push-Mitteilungen =================
   Service Worker (sw.js) zeigt die Mitteilungen. Abos liegen in push_subscriptions (supabase/push.sql),
   verschickt wird aus der Edge Function lead-notify bei jedem neuen Eingang.
   Admins können pro Kunde stumm schalten (profiles.push_prefs.mute). */
var PUSH = {key:null, bip:null, reg:null};
function pushOk(){ return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; }
function isIOS(){ return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
function isStandalone(){ return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; }
function b64key(s){ var p = '='.repeat((4 - s.length % 4) % 4), b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')), a = new Uint8Array(b.length); for(var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
if('serviceWorker' in navigator && (location.protocol === 'https:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname))){
  navigator.serviceWorker.register('/sw.js').then(function(r){ PUSH.reg = r; }).catch(function(){});
  navigator.serviceWorker.addEventListener('message', function(e){
    var m = e.data || {}; if(m.type !== 'tt-open-lead' || !m.lead || !S.user) return;
    if(db.leads.some(function(l){ return l.id === m.lead; })){ if(S.view === 'editor') go('home'); openLead(m.lead); }
    else { location.hash = 'lead=' + m.lead; location.reload(); }
  });
}
window.addEventListener('beforeinstallprompt', function(e){ e.preventDefault(); PUSH.bip = e; });
window.addEventListener('appinstalled', function(){ PUSH.bip = null; toast('TapTell ist jetzt als App installiert'); });

/* Dieselbe Anmeldung nutzt auch TapTell Leads (src/markt/). tt.push.nur = nur der Marktplatz hat sie auf diesem Gerät eingeschaltet. */
async function pushSub(){ if(!pushOk() || localStorage.getItem('tt.push.nur')) return null; try{ var r = await navigator.serviceWorker.ready; return await r.pushManager.getSubscription(); }catch(e){ return null; } }
async function pushState(){
  if(!pushOk()) return 'unsupported';
  if(isIOS() && !isStandalone()) return 'ios-install';
  if(Notification.permission === 'denied') return 'denied';
  if(!REMOTE) return Notification.permission === 'granted' && localStorage.getItem('tt.push.demo') ? 'on' : 'off';
  return (await pushSub()) && Notification.permission === 'granted' ? 'on' : 'off';
}
async function pushKey(){
  if(PUSH.key) return PUSH.key;
  var r = await sb.functions.invoke('lead-notify', {body:{action:'push-key'}});
  if(r.error || !r.data || !r.data.key) throw new Error('Push ist auf dem Server noch nicht eingerichtet (VAPID-Schlüssel fehlt).');
  return (PUSH.key = r.data.key);
}
async function pushEnable(){
  var perm = await Notification.requestPermission();
  if(perm !== 'granted') throw new Error(perm === 'denied' ? 'Mitteilungen sind im Browser blockiert.' : 'Mitteilungen wurden nicht erlaubt.');
  var reg = await navigator.serviceWorker.ready;
  if(!REMOTE){ localStorage.setItem('tt.push.demo', '1'); return; }
  var key = await pushKey(), sub = await reg.pushManager.getSubscription();
  if(!sub) sub = await reg.pushManager.subscribe({userVisibleOnly:true, applicationServerKey:b64key(key)});
  var j = sub.toJSON(), r = await sb.rpc('save_push_subscription', {p_endpoint:j.endpoint, p_p256dh:j.keys.p256dh, p_auth:j.keys.auth, p_ua:navigator.userAgent.slice(0, 200)});
  if(r.error) throw new Error(r.error.message);
  localStorage.removeItem('tt.push.nur');
}
async function pushDisable(){
  var sub = await pushSub();
  if(sub){ if(REMOTE) await sb.rpc('delete_push_subscription', {p_endpoint:sub.endpoint}); if(localStorage.getItem('tt.push.markt')) localStorage.setItem('tt.push.nur', '1'); else await sub.unsubscribe(); }
  localStorage.removeItem('tt.push.demo');
}
async function pushTest(){
  if(!REMOTE){
    var reg = await navigator.serviceWorker.ready, l = scopedLeads().slice().sort(function(a, b){ return b.createdAt - a.createdAt; })[0];
    var n = l ? pushText(l) : {title:'Neue Anfrage', body:'So sieht eine Mitteilung von TapTell aus.'};
    return reg.showNotification(n.title, {body:n.body, icon:'/assets/app/icon-192.png', tag:'tt-test', data:{url:location.pathname + '#lead=' + (l ? l.id : ''), lead:l ? l.id : null}});
  }
  var r = await sb.functions.invoke('lead-notify', {body:{action:'push-test'}});
  var err = r.error || (r.data && r.data.error); if(err) throw new Error(err.message || err);
  if(r.data && !r.data.sent) throw new Error('Kein Gerät erreicht. Schalte Mitteilungen auf diesem Gerät neu ein.');
}
/* Gleicher Aufbau wie in lead-notify: Titel nach Art des Eingangs, Text mit Name und Kern-Antwort */
function pushText(l){
  var f = getF(l.funnelId), k = fKind(f), rate = null; (l.fields || []).some(function(x){ return (rate = rateOf(x)); });
  var T0 = {anfrage:'Neue Anfrage', feedback:'Neues Feedback', bericht:'Neuer Bericht', bewerbung:'Neue Bewerbung'}[k];
  var cl = f && f.clientId && clientById(f.clientId), stars = rate && rate.max <= 7 ? '★★★★★★★'.slice(0, Math.round(rate.v)) + '☆☆☆☆☆☆☆'.slice(0, rate.max - Math.round(rate.v)) : rate ? rate.v + '/' + rate.max : '';
  return {title:T0 + (cl ? ' · ' + cl.name : '') + (stars ? ' ' + stars : ''), body:[l.name || 'Unbekannt', l.funnelName, l.total ? FP.money(l.total) : ''].filter(Boolean).join(' · ')};
}
function pushPrefs(){ var p = (S.user && S.user.pushPrefs) || {}; p.mute = p.mute || {}; return p; }
async function savePushPrefs(p){
  S.user.pushPrefs = p;
  if(!REMOTE){ var u = db.users.filter(function(x){ return x.id === S.user.id; })[0]; if(u){ u.pushPrefs = p; save(); } return; }
  var r = await sb.rpc('set_push_prefs', {p_prefs:p}); if(r.error) toast('Konnte nicht gespeichert werden: ' + r.error.message);
}
function openPush(){
  modal({title:'Mitteilungen aufs Handy', sub:'Neue Eingänge sofort sehen, auch wenn das Dashboard zu ist.', size:'pushm', body:'<div class="pshb"></div>',
    onOpen:function(el){ var box = el.querySelector('.pshb'); pushPaint(box); box.addEventListener('click', function(e){ pushClick(e, box); }); box.addEventListener('change', function(e){ pushChange(e, box); }); }});
}
async function pushPaint(box){
  var st = await pushState(), inst = isStandalone(), admin = isAdmin(), prefs = pushPrefs();
  var step = function(n, done, title, text, act){ return '<div class="pstep'+(done ? ' done' : '')+'"><span class="pn">'+(done ? I('check', 14) : n)+'</span><div><b>'+title+'</b><p>'+text+'</p>'+(act || '')+'</div></div>'; };
  var a = inst ? 'Läuft auf diesem Gerät als App.'
    : isIOS() ? 'Tippe in Safari unten auf <span class="kbd">'+I('share2', 13)+' Teilen</span> und dann auf <b>Zum Home-Bildschirm</b>. Danach TapTell über das neue Symbol öffnen.'
    : PUSH.bip ? 'Mit einem Tipp aufs Handy oder den Computer, ohne App Store.' : 'Im Browser-Menü <b>App installieren</b> oder <b>Zum Startbildschirm hinzufügen</b> wählen.';
  var h = step(1, inst, 'TapTell als App', a, !inst && PUSH.bip ? '<button class="btn sm pri" data-p="install">App installieren</button>' : '');
  var t2 = {on:'Aktiv auf diesem Gerät. Bei jedem neuen Eingang kommt eine Mitteilung.', off:'Auf diesem Gerät noch aus.', denied:'Im Browser blockiert. Erlaube Mitteilungen für taptell.de in den Browser-Einstellungen.', 'ios-install':'Auf dem iPhone geht das erst, wenn TapTell als App auf dem Home-Bildschirm liegt (Schritt 1).', unsupported:'Dieser Browser kann keine Mitteilungen empfangen.'}[st];
  var b2 = st === 'on' ? '<div class="pbtns"><button class="btn sm" data-p="test">'+I('send', 13)+'Test-Mitteilung</button><button class="btn sm ghost" data-p="off">Ausschalten</button></div>' : st === 'off' ? '<button class="btn sm pri" data-p="on">'+I('bell', 13)+'Mitteilungen einschalten</button>' : '';
  h += step(2, st === 'on', 'Mitteilungen', t2, b2);
  if(admin){
    var cls = (db.clients || []).slice().sort(function(x, y){ return x.name.localeCompare(y.name); }).concat([{id:'_none', name:'Funnels ohne Kunde'}]);
    var on = cls.filter(function(c){ return !prefs.mute[c.id]; }).length;
    h += '<div class="pcl"><div class="pclh"><b>Für welche Kunden?</b><span>'+on+' von '+cls.length+'</span><span style="flex:1"></span><button class="btn ghost sm" data-p="all">Alle an</button><button class="btn ghost sm" data-p="none">Alle aus</button></div>'
      + '<p>Gilt für alle deine Geräte. Kunden bekommen ihre eigenen Mitteilungen unabhängig davon.</p><div class="pcll">'
      + cls.map(function(c){ return '<label class="tgl"><span>'+(c.id === '_none' ? '<i class="pcn">'+I('funnel', 13)+'</i>' : avatar(c.name, c.logo))+esc(c.name)+'</span><input type="checkbox" data-cl="'+esc(c.id)+'"'+(prefs.mute[c.id] ? '' : ' checked')+'><span class="sw"></span></label>'; }).join('')
      + '</div></div>';
  }
  box.innerHTML = h;
}
async function pushClick(e, box){
  var b = e.target.closest('[data-p]'); if(!b) return;
  var p = b.dataset.p, prefs = pushPrefs();
  try{
    b.disabled = true;
    if(p === 'install' && PUSH.bip){ PUSH.bip.prompt(); await PUSH.bip.userChoice; PUSH.bip = null; }
    else if(p === 'on'){ await pushEnable(); toast('Mitteilungen sind an'); }
    else if(p === 'off'){ await pushDisable(); toast('Mitteilungen auf diesem Gerät aus'); }
    else if(p === 'test'){ await pushTest(); toast('Test-Mitteilung ist unterwegs'); }
    else if(p === 'all' || p === 'none'){ prefs.mute = {}; if(p === 'none') (db.clients || []).concat([{id:'_none'}]).forEach(function(c){ prefs.mute[c.id] = 1; }); await savePushPrefs(prefs); }
  }catch(err){ toast(err.message || String(err)); }
  pushPaint(box);
}
function pushChange(e, box){
  var c = e.target.closest('[data-cl]'); if(!c) return;
  var prefs = pushPrefs(); if(c.checked) delete prefs.mute[c.dataset.cl]; else prefs.mute[c.dataset.cl] = 1;
  savePushPrefs(prefs); var on = box.querySelectorAll('[data-cl]:checked').length, t = box.querySelector('.pclh span'); if(t) t.textContent = on + ' von ' + box.querySelectorAll('[data-cl]').length;
}
/* Einmaliger Hinweis auf der Übersicht, solange Mitteilungen auf diesem Gerät aus sind */
async function pushHint(home){
  if(!home || !pushOk() || localStorage.getItem('tt.push.hint')) return;
  var st = await pushState(); if(st !== 'off' && st !== 'ios-install') return;
  var el = document.createElement('div'); el.className = 'phint hrv';
  el.innerHTML = '<span class="pic">'+I('bell', 18)+'</span><div><b>Neue Eingänge sofort aufs Handy</b><span>'+(st === 'ios-install' ? 'TapTell auf den Home-Bildschirm legen und Mitteilungen einschalten.' : 'Eine Mitteilung bei jeder neuen Anfrage, jedem Feedback und Bericht.')+'</span></div><button class="btn sm pri" data-p="open">Einrichten</button><button class="btn ghost sm ic" data-p="x" title="Ausblenden">'+I('x', 14)+'</button>';
  var ph = home.querySelector('.ph'); if(!ph || home.querySelector('.phint')) return; ph.after(el);
  el.onclick = function(e){ var b = e.target.closest('[data-p]'); if(!b) return; localStorage.setItem('tt.push.hint', '1'); el.remove(); if(b.dataset.p === 'open') openPush(); };
}
/* ---------- Besuch hinter einem Kontakt: Gerät, ungefährer Ort, Zeit pro Seite ---------- */
var UA_DEMO = ['Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Version/18.1 Mobile/15E148 Safari/604.1', 'Mozilla/5.0 (Linux; Android 15; SM-S921B) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Mobile/22B83 Instagram 360.0', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36'];
var GEO_DEMO = [['Nürnberg', 'Bayern'], ['München', 'Bayern'], ['Leipzig', 'Sachsen'], ['Köln', 'Nordrhein-Westfalen']];
function visitDemo(f, n){ var t = {}, sum = 0; f.pages.slice(0, -1).forEach(function(p, i){ t[p.id] = 4 + (n * 7 + i * 11) % 38; sum += t[p.id]; }); var g = GEO_DEMO[n % 4]; return {userAgent:UA_DEMO[n % 4], geo:{city:g[0], region:g[1], country:'DE'}, times:t, durationSec:sum}; }
function leadDev(l){ var u = FP.uaInfo(l.userAgent); return u ? [u.dev === 'Desktop' || u.os === 'iPhone' || u.os === 'iPad' ? '' : u.dev, u.os, u.br].filter(Boolean).join(' · ') || u.dev : ''; }
function landName(c){ if(!c) return ''; try{ return new Intl.DisplayNames(['de'], {type:'region'}).of(c) || c; }catch(e){ return c; } }
function leadPlace(l){ var g = l.geo || {}, r = g.region && g.region !== g.city ? g.region : ''; return [g.city, r, g.country && g.country !== 'DE' || !(g.city || r) ? landName(g.country) : ''].filter(Boolean).join(', '); }
/* Zeiten in der Reihenfolge, in der die Seiten im Funnel stehen; inzwischen gelöschte Seiten am Ende */
function leadTimes(l, f){
  var t = l.times || {}, out = [], known = {};
  ((f && f.pages) || []).forEach(function(p){ known[p.id] = 1; if(+t[p.id] > 0) out.push({n:p.name, s:+t[p.id]}); });
  var rest = 0; Object.keys(t).forEach(function(k){ if(!known[k]) rest += +t[k] || 0; }); if(rest) out.push({n:'Gelöschte Seiten', s:rest});
  return out;
}
function leadTimesHtml(l, f){
  var ts = leadTimes(l, f), mx = 0; ts.forEach(function(x){ mx = Math.max(mx, x.s); }); if(!ts.length) return '';
  return ts.map(function(x){ return '<div class="mrow"><span title="'+esc(x.n)+'">'+esc(x.n)+'</span><div class="mbar"><i style="width:'+Math.max(3, Math.round(x.s / mx * 100))+'%"></i></div><b>'+fmtSecs(x.s)+'</b></div>'; }).join('');
}
/* Analytics: womit und von wo die Kontakte kommen */
function leadVisitHtml(f, ls){
  var dv = {}, br = {}, pl = {}, nd = 0, np = 0;
  ls.forEach(function(l){ var u = FP.uaInfo(l.userAgent), g = l.geo || {}, p = g.city || g.region || landName(g.country);
    if(u){ nd++; var o = u.os || u.dev; dv[o] = (dv[o] || 0) + 1; if(u.br) br[u.br] = (br[u.br] || 0) + 1; }
    if(p){ np++; pl[p] = (pl[p] || 0) + 1; } });
  if(!nd && !np) return '';
  var list = function(o, tot){ return Object.keys(o).sort(function(a, b){ return o[b] - o[a]; }).slice(0, 6).map(function(k){ var pc = Math.round(o[k] / tot * 100); return '<div class="mrow" title="'+fmtNum(o[k])+' von '+fmtNum(tot)+'"><span>'+esc(k)+'</span><div class="mbar"><i style="width:'+pc+'%"></i></div><b>'+pc+' %</b></div>'; }).join(''); };
  var none = '<p class="sub" style="margin:0">Noch keine Daten.</p>', geo = (f.settings || {}).geo;
  var card = function(t, s, b){ return '<div class="card"><div class="ch"><h3>'+t+'</h3><p>'+s+'</p></div><div class="cb">'+b+'</div></div>'; };
  return '<div class="insg">' + card('Geräte der Kontakte', fmtNum(nd)+' Kontakte', list(dv, nd) || none) + card('Browser & Apps', 'Darin wurde ausgefüllt', list(br, nd) || none)
    + card('Orte der Kontakte', np ? 'Ungefähr · '+fmtNum(np)+' Kontakte' : 'Ungefährer Standort', list(pl, np) || '<p class="sub" style="margin:0">'+(geo ? 'Noch keine Daten. Gilt für neue Anfragen nach dem Veröffentlichen.' : 'Ausgeschaltet. Du findest den Schalter im Editor unter „Funnel“ → „Besucherdaten“.')+'</p>') + '</div>';
}
function leadsCsv(){
  var ls = S.view === 'feedback' ? filteredFb() : filteredLeads(), keys = [];
  ls.forEach(function(l){ (l.fields||[]).forEach(function(f){ if(f.type !== 'signature' && keys.indexOf(f.label) < 0) keys.push(f.label); }); });
  var q = function(v){ v = String(v == null ? '' : v); return /[;"\n]/.test(v) ? '"'+v.replace(/"/g,'""')+'"' : v; };
  var head = ['Eingang','Funnel','Herkunft','Status','Name','E-Mail','Telefon','Wert'].concat(keys, ['Gerät','Ort (ungefähr)','Dauer (Sek.)']);
  var rows = ls.map(function(l){ var m = {}; (l.fields||[]).forEach(function(f){ m[f.label] = f.value; }); return [fmtDT(l.createdAt), l.funnelName, leadOrigin(l), isFb(l) ? stName(l) : l.status, l.name, l.email, l.phone, l.total||''].concat(keys.map(function(k){ return m[k]; }), [leadDev(l), leadPlace(l), l.durationSec||'']).map(q).join(';'); });
  return [head.map(q).join(';')].concat(rows).join('\n');
}

/* ---------- views: feedback ----------
   Eingehendes Feedback getrennt von den Kontakten: Schnitt, Verteilung, Verlauf und die Liste mit Kommentar und Status.
   Status liegt wie bei Leads in leads.status: neu = Offen, kontaktiert = In Arbeit, erledigt = Erledigt. */
var FB_ST = [['neu','Offen'],['kontaktiert','In Arbeit'],['erledigt','Erledigt']];
var FB_T = [['all','Gesamt'],['365','12 Monate'],['90','90 Tage'],['30','30 Tage']];
function fbNew(){ return {st:'all', r:'all', funnel:'all', code:'all', th:'', t:(S.fb && S.fb.t) || 'all', q:''}; }
/* Früher konnten auch Lead-Status gesetzt werden: sinnvoll zuordnen */
function fbSt(l){ var s = l.status; return s === 'neu' || !s ? 'neu' : s === 'kontaktiert' || s === 'angebot' ? 'kontaktiert' : 'erledigt'; }
function stList(l){ return isFb(l) ? FB_ST : STATUSES; }
function stName(l){ var id = isFb(l) ? fbSt(l) : l.status, x = stList(l).filter(function(s){ return s[0] === id; })[0]; return x ? x[1] : id; }
/* Bewertung auf 1 bis 5 umgerechnet, 0 = keine */
function fbStars(l){ var r = leadRate(l); return r && r.max ? Math.max(1, Math.min(5, Math.round(r.v / r.max * 5))) : 0; }
function fbCrit(l){ var n = fbStars(l); return !!n && n <= 3; }
function fbAvg(ls){ var t = 0, n = 0; ls.forEach(function(l){ var r = leadRate(l); if(r && r.max){ t += r.v / r.max * 5; n++; } }); return n ? t / n : 0; }
function isCmt(x){ return x.type === 'input' && x.inputType === 'textarea'; }
function fbCmts(l){ var seen = {}; return (l.fields || []).filter(function(x){ var v = String(x.value || '').trim(); if(!isCmt(x) || !v || seen[v]) return false; return (seen[v] = 1); }).map(function(x){ return String(x.value).trim(); }); }
/* Angekreuzte Antworten einer Auswahl einzeln; über die Optionen im Funnel, weil Antworten selbst ein Komma enthalten können */
function pickVals(l, x){
  var v = String(x.value || ''), f = getF(l.funnelId), b = f && FP.allBlocks(f).filter(function(b){ return b.type === 'choice' && FP.keyOf(b) === x.key; })[0];
  var hit = ((b && b.props.options) || []).map(function(o){ return o.label; }).filter(function(t){ return t && (', ' + v + ', ').indexOf(', ' + t + ', ') >= 0; });
  return hit.length && hit.join(', ').length === v.length ? hit : v.split(', ').filter(Boolean);
}
/* Themen: [{k:'lob'|'kritik', t}]; die Frage entscheidet, sonst die Sterne. Ohne Rückrufwunsch und Mitarbeiter */
function fbThemes(l){
  var out = [];
  (l.fields || []).forEach(function(x){
    var q = (x.key || '') + ' ' + (x.label || ''); if(x.type !== 'choice' || !x.value || /kontakt|r(ü|ue)ckruf|team|betreut/i.test(q)) return;
    var k = /kritik|problem|gest(ö|oe)rt|verbesser|nicht/i.test(q) ? 'kritik' : /lob|gefallen|gefiel|positiv/i.test(q) ? 'lob' : fbCrit(l) ? 'kritik' : 'lob';
    pickVals(l, x).forEach(function(t){ out.push({k:k, t:t}); });
  });
  return out;
}
function fbTags(l){ return fbThemes(l).map(function(x){ return x.t; }); }
/* Notizen: je Eintrag „15.12.2026, 13:05 · Text“; lesbar auch in der CSV */
var FB_NR = /(?:^|\n)(\d{2}\.\d{2}\.\d{4}, \d{2}:\d{2}) · /;
function fbNotes(s){ var p = String(s || '').split(FB_NR), out = []; if(p[0].trim()) out.push({d:'', t:p[0].trim()}); for(var i = 1; i < p.length; i += 2) out.push({d:p[i], t:(p[i + 1] || '').trim()}); return out; }
function fbNotesJoin(ns){ return ns.map(function(n){ return (n.d ? n.d + ' · ' : '') + n.t; }).join('\n'); }
function fbNote(l, t){ var d = new Date().toLocaleString('de-DE', {day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit'}); l.notes = fbNotesJoin(fbNotes(l.notes).concat([{d:d, t:t}])); }
function fbSetSt(l, v){ var a = stName(l); if(fbSt(l) === v) return; l.status = v; fbNote(l, 'Status: ' + a + ' → ' + stName(l)); }
function fbNotesHtml(l){
  var ns = fbNotes(l.notes); if(!ns.length) return '<p class="ldnone">Noch keine Notizen. Sie sind nur hier im Dashboard sichtbar.</p>';
  return ns.map(function(n, i){ var st = /^Status: .+ → /.test(n.t); return '<div class="fbk-no'+(st ? ' st' : '')+'"><div>'+(n.d ? '<time>'+esc(n.d)+'</time>' : '')+'<p>'+esc(n.t)+'</p></div>'+(st ? '' : '<button class="btn ghost sm ic" data-nx="'+i+'" title="Notiz löschen" aria-label="Notiz löschen">'+I('trash', 13)+'</button>')+'</div>'; }).reverse().join('');
}
/* Bewertung und Kommentar in einer Karte */
function fbCard(l, rate, D){
  var c = fbCmts(l); if(!rate && !c.length) return '';
  return '<div class="ldrate fbk-card"'+D()+'>'+(rate ? '<div class="fbk-rate">'+starsHtml(rate, 'lg pop')+'<div><b>'+String(rate.v).replace('.', ',')+' <small>von '+rate.max+'</small></b>'+(rate.txt ? '<span>'+esc(rate.txt)+'</span>' : '')+'</div></div>' : '')
    + c.map(function(t){ return '<blockquote>'+esc(t)+'</blockquote>'; }).join('')+'</div>';
}
function fbBase(prev, anyCode){
  var F0 = S.fb || (S.fb = fbNew()), len = F0.t === 'all' ? 0 : +F0.t * 864e5, now = Date.now(), min = len ? now - len * (prev ? 2 : 1) : 0, max = prev ? now - len : Infinity;
  return scopedLeads().filter(function(l){ return isFb(l) && l.createdAt >= min && l.createdAt < max && (F0.funnel === 'all' || l.funnelId === F0.funnel) && (anyCode || F0.code === 'all' || (leadRef(l) || '-') === F0.code); });
}
function filteredFb(){
  var F0 = S.fb || (S.fb = fbNew()), q = F0.q.trim().toLowerCase();
  return fbBase().filter(function(l){ return (F0.st === 'all' || fbSt(l) === F0.st) && (F0.r === 'all' || (F0.r === 'crit' ? fbCrit(l) : fbStars(l) === +F0.r))
    && (!F0.th || fbThemes(l).some(function(x){ return x.k + ':' + x.t === F0.th; }))
    && (!q || [l.name, l.email, l.phone, l.funnelName, leadOrigin(l), l.notes].concat((l.fields || []).map(function(x){ return x.value; })).join(' ').toLowerCase().indexOf(q) >= 0); }).sort(function(a, b){ return b.createdAt - a.createdAt; });
}
/* Verlauf: bis 90 Tage pro Woche, darüber pro Monat (höchstens 12 Balken) */
function fbBuckets(ls, t){
  var now = new Date(), out = [], i, a, b;
  if(t === '30' || t === '90'){
    var n = t === '30' ? 5 : 13, end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime();
    for(i = n - 1; i >= 0; i--){ a = end - (i + 1) * 6048e5; b = end - i * 6048e5; var d = new Date(a); out.push({a:a, b:b, lb:d.getDate() + '.' + (d.getMonth() + 1) + '.', tt:'Woche ab ' + d.toLocaleDateString('de-DE')}); }
  } else {
    var first = ls.reduce(function(m, l){ return Math.min(m, l.createdAt); }, Date.now()), f = new Date(first), k = (now.getFullYear() - f.getFullYear()) * 12 + now.getMonth() - f.getMonth() + 1;
    for(i = Math.max(6, Math.min(12, k)) - 1; i >= 0; i--){ var m0 = new Date(now.getFullYear(), now.getMonth() - i, 1); out.push({a:m0.getTime(), b:new Date(now.getFullYear(), now.getMonth() - i + 1, 1).getTime(), lb:m0.toLocaleString('de-DE', {month:'short'}).replace('.', ''), tt:m0.toLocaleString('de-DE', {month:'long', year:'numeric'})}); }
  }
  out.forEach(function(x){ var g = ls.filter(function(l){ return l.createdAt >= x.a && l.createdAt < x.b; }); x.n = g.length; x.avg = fbAvg(g); });
  return out;
}
/* Seitenleiste neben der Liste: worum es geht und wo es herkommt */
function fbAside(B){
  var F0 = S.fb, sum = {lob:{}, kritik:{}}, h = '';
  B.forEach(function(l){ var seen = {}; fbThemes(l).forEach(function(x){ var id = x.k + x.t; if(seen[id]) return; seen[id] = 1; sum[x.k][x.t] = (sum[x.k][x.t] || 0) + 1; }); });
  var top = function(o){ return Object.keys(o).map(function(t){ return [t, o[t]]; }).sort(function(a, b){ return b[1] - a[1] || a[0].localeCompare(b[0], 'de'); }).slice(0, 6); };
  var L = top(sum.lob), K = top(sum.kritik), mx = L.concat(K).reduce(function(m, x){ return Math.max(m, x[1]); }, 1);
  var grp = function(k, n, ls){ return ls.length ? '<h3>'+n+'</h3>'+ls.map(function(x){ var id = k + ':' + x[0], on = F0.th === id; return '<button data-a="fbTh" data-v="'+esc(id)+'" class="'+(on ? 'on' : '')+'" aria-pressed="'+on+'"><span>'+esc(x[0])+'</span><b>'+x[1]+'</b><s><i class="'+(k === 'lob' ? 'hi' : 'lo')+'" style="transform:scaleX('+(x[1] / mx).toFixed(3)+')"></i></s></button>'; }).join('') : ''; };
  if(L.length || K.length) h += '<div class="card hrv"><div class="hch"><h2>Themen</h2><span class="sp"></span><p class="hsub0">Antippen zum Filtern</p></div><div class="fbk-th">'+grp('lob', 'Lob', L)+grp('kritik', 'Kritik', K)+'</div></div>';
  /* je QR-Code oder Link; erst ab dem ersten Eingang mit Kennung */
  var C = {}, A = fbBase(false, true); A.forEach(function(l){ var id = l.funnelId + '|' + (leadRef(l) || '-'); (C[id] = C[id] || []).push(l); });
  var ids = Object.keys(C); if(ids.some(function(id){ return id.split('|')[1] !== '-'; })){
    var many = ids.some(function(id){ return id.split('|')[0] !== ids[0].split('|')[0]; });
    h += '<div class="card hrv"><div class="hch"><h2>QR-Codes</h2><span class="sp"></span><p class="hsub0">Anzahl und Schnitt</p></div><div class="fbk-th">'+ids.sort(function(a, b){ return C[b].length - C[a].length; }).slice(0, 10).map(function(id){
      var l0 = C[id][0], c = leadRef(l0) || '-', a = fbAvg(C[id]), on = F0.code === c && (!many || F0.funnel === l0.funnelId);
      return '<button class="qr'+(on ? ' on' : '')+'" aria-pressed="'+on+'" data-a="fbQr" data-id="'+esc(l0.funnelId || '')+'" data-ref="'+esc(c)+'"><span>'+esc(c === '-' ? 'Ohne Code' : leadOrigin(l0) || c)+(many ? '<small>'+esc(l0.funnelName || '')+'</small>' : '')+'</span><em>'+(a ? STAR_SVG+a.toFixed(1).replace('.', ',') : '–')+'</em><b>'+C[id].length+'</b></button>'; }).join('')+'</div></div>';
  }
  return h;
}
function viewFeedback(){
  var F0 = S.fb || (S.fb = fbNew()), B = fbBase(), ls = filteredFb(), now = Date.now();
  var FF = scopedFunnels().filter(isFbF), all = scopedLeads().filter(isFb);
  var cn = {neu:0, kontaktiert:0, erledigt:0}, dist = [0, 0, 0, 0, 0, 0], crit = 0;
  B.forEach(function(l){ cn[fbSt(l)]++; dist[fbStars(l)]++; if(fbCrit(l) && fbSt(l) === 'neu') crit++; });
  var rated = B.length - dist[0], avg = fbAvg(B), pos = dist[4] + dist[5], mx = Math.max.apply(null, dist.slice(1).concat([1]));
  var d30 = all.filter(function(l){ return now - l.createdAt < 30 * 864e5; }).length;
  var P = F0.t === 'all' ? null : fbBase(true), pa = P ? fbAvg(P) : 0, pr = P ? P.filter(fbStars).length : 0, pp = pr ? Math.round(P.filter(function(l){ return fbStars(l) >= 4; }).length / pr * 100) : 0;
  /* gegen den gleich langen Zeitraum davor */
  var vs = function(cur, prev, dec, suf){ var d = +cur.toFixed(dec) - +prev.toFixed(dec), x = '<span class="x">vorher '+prev.toFixed(dec).replace('.', ',')+suf+'</span>'; return Math.abs(d) < .01 ? x : '<b class="'+(d > 0 ? '' : 'dn')+'">'+I(d > 0 ? 'trendUp' : 'trendDown', 13)+Math.abs(d).toFixed(dec).replace('.', ',')+'</b>'+x; };
  var card = function(cls, tone, ic, lb, attrs, tr){ return '<div class="card hk '+cls+' hrv"><span class="hic t-'+tone+'">'+I(ic, 20)+'</span><span class="lb">'+lb+'</span><span class="v" '+attrs+'>–</span><span class="tr">'+tr+'</span></div>'; };
  var h = '<div class="page v3 cts fbk"><div class="ph hrv"><div><h1>Feedback</h1><p>Was deine Kunden sagen – Bewertungen und Kommentare an einem Ort.</p></div><div class="sp"></div>'
    + '<div class="seg" role="group" aria-label="Zeitraum">'+FB_T.map(function(t){ return '<button class="'+(F0.t === t[0] ? 'on' : '')+'" aria-pressed="'+(F0.t === t[0])+'" data-a="fbT" data-v="'+t[0]+'">'+t[1]+'</button>'; }).join('')+'</div>'
    + '<button class="btn" data-a="csv">'+I('copy')+'CSV kopieren</button></div>';
  if(!all.length) return h + '<div class="card"><div class="hempty">'+I('msg', 22)+'<b>Noch kein Feedback</b><span>'+(FF.length ? 'Sobald jemand eine Bewertung abgibt, erscheint sie hier.' : 'Lege einen Feedback-Funnel an oder stelle im Editor unter „Funnel“ die Art auf „Feedback“.')+'</span></div></div></div>';
  h += '<section class="hks">'
    + card('hi', 'brand', 'star', 'Ø Bewertung', rated ? 'data-to="'+avg.toFixed(2)+'" data-dec="'+(rated < 100 ? 1 : 2)+'"' : '', rated && pr ? vs(avg, pa, 1, '') : rated ? starsHtml({v:avg, max:5}, 'sm')+'<span class="x">aus '+rated+' '+(rated === 1 ? 'Bewertung' : 'Bewertungen')+'</span>' : '<span class="x">keine Bewertung</span>')
    + card('', 'sky', 'msg', 'Feedbacks', 'data-to="'+B.length+'"', P ? (P.length ? vs(B.length, P.length, 0, '') : '<span class="x">davor keine</span>') : '<span class="x">'+d30+' in den letzten 30 Tagen</span>')
    + card('', 'mint', 'trendUp', 'Positiv', rated ? 'data-to="'+Math.round(pos / rated * 100)+'" data-suf=" %"' : '', rated && pr ? vs(pos / rated * 100, pp, 0, ' %') : '<span class="x">'+pos+' von '+rated+' ab 4 Sternen</span>')
    + card('', 'rose', 'inbox', 'Offen', 'data-to="'+cn.neu+'"', crit ? '<b class="dn">'+crit+' kritisch</b><span class="x">bis 3 Sterne</span>' : '<span class="x">'+(cn.neu ? 'keine Kritik dabei' : 'alles bearbeitet')+'</span>')
    + '</section>';
  var bk = fbBuckets(B, F0.t), bm = Math.max.apply(null, bk.map(function(x){ return x.n; }).concat([1]));
  h += '<section class="fbk-top"><div class="card hrv"><div class="hch"><h2>Verlauf</h2><span class="sp"></span><p class="hsub0">Anzahl und Schnitt pro '+(F0.t === '30' || F0.t === '90' ? 'Woche' : 'Monat')+'</p></div><div class="fbk-bars">'
    + bk.map(function(x){ return '<div title="'+esc(x.tt)+': '+x.n+(x.n === 1 ? ' Feedback' : ' Feedbacks')+(x.avg ? ', Ø '+x.avg.toFixed(1).replace('.', ',') : '')+'"><b>'+(x.avg ? x.avg.toFixed(1).replace('.', ',') : '')+'</b><span><i class="'+(x.avg >= 3.5 ? 'hi' : x.avg >= 2.5 ? 'mid' : 'lo')+'" style="height:'+(x.n ? Math.max(8, Math.round(x.n / bm * 100)) : 0)+'%"></i></span><small>'+esc(x.lb)+'</small></div>'; }).join('')+'</div></div>';
  h += '<div class="card hrv"><div class="hch"><h2>Verteilung</h2><span class="sp"></span><p class="hsub0">Antippen zum Filtern</p></div><div class="fbk-dist">'
    + [5, 4, 3, 2, 1].map(function(n){ var on = F0.r === String(n); return '<button data-a="fbR" data-v="'+n+'" class="'+(on ? 'on' : '')+'" aria-pressed="'+on+'" aria-label="'+n+' Sterne: '+dist[n]+'"><span>'+n+STAR_SVG+'</span><s><i class="'+(n >= 4 ? 'hi' : n === 3 ? 'mid' : 'lo')+'" style="transform:scaleX('+(dist[n] / mx).toFixed(3)+')"></i></s><b>'+dist[n]+'</b></button>'; }).join('')+'</div></div></section>';
  var side = fbAside(B);
  h += '<section class="fbk-main'+(side ? '' : ' solo')+'">'+(side ? '<aside>'+side+'</aside>' : '')+'<div class="card ctl hrv"><div class="ctb"><div class="seg cseg"><button class="'+(F0.st === 'all' ? 'on' : '')+'" data-a="fbS" data-v="all">Alle <span>'+B.length+'</span></button>'+FB_ST.map(function(s){ return '<button class="'+(F0.st === s[0] ? 'on' : '')+'" data-a="fbS" data-v="'+s[0]+'">'+s[1]+' <span>'+cn[s[0]]+'</span></button>'; }).join('')+'</div>'
    + '<button class="chipb'+(F0.r === 'crit' ? ' on' : '')+'" data-a="fbR" data-v="crit" aria-pressed="'+(F0.r === 'crit')+'">'+I('star', 13)+'Nur Kritik</button>'
    + (+F0.r ? '<button class="chipb on" data-a="fbR" data-v="'+F0.r+'">'+F0.r+' '+(F0.r === '1' ? 'Stern' : 'Sterne')+I('x', 13)+'</button>' : '')
    + (F0.code !== 'all' ? '<button class="chipb on" data-a="fbC">'+esc(F0.code === '-' ? 'Ohne Code' : refName(getF(F0.funnel), F0.code) || F0.code)+I('x', 13)+'</button>' : '')
    + (F0.th ? '<button class="chipb on" data-a="fbTh" data-v="'+esc(F0.th)+'">'+esc(F0.th.replace(/^[a-z]+:/, ''))+I('x', 13)+'</button>' : '')
    + (FF.length > 1 ? '<select class="inp" id="fbfun" aria-label="Funnel"><option value="all">Alle Funnels</option>'+FF.map(function(f){ return '<option value="'+f.id+'"'+(F0.funnel === f.id ? ' selected' : '')+'>'+esc(f.name)+'</option>'; }).join('')+'</select>' : '')
    + '<label class="search">'+I('search')+'<input id="fbq" placeholder="Kommentar, Name …" value="'+esc(F0.q)+'"></label></div>';
  if(!ls.length) h += '<div class="hempty">'+I('msg', 22)+'<b>Nichts gefunden</b><span>Für diese Auswahl gibt es kein Feedback. Probier einen anderen Filter.</span></div>';
  else h += '<div class="fbk-list">'+ls.slice(0, F0.n || 20).map(function(l){
    var r = leadRate(l), c = fbCmts(l), tg = fbTags(l), st = fbSt(l);
    return '<article class="fbk-i" data-a="lead" data-id="'+l.id+'">'+leadAv(l)
      + '<div class="fbk-m"><div class="fbk-h"><button class="fbk-n" data-a="lead" data-id="'+l.id+'">'+esc(l.name || l.email || 'Anonym')+'</button>'+(l.test ? '<span class="tag a">Test</span>' : '')+(l.demo ? '<span class="tag">Demo</span>' : '')+(FF.length > 1 ? '<span class="fbk-f">'+esc(l.funnelName || '')+'</span>' : '')+(leadRef(l) ? '<span class="horg">'+I('qr', 12)+esc(leadOrigin(l))+'</span>' : '')+(l.email || l.phone ? '<span class="horg">'+I(l.phone ? 'tel' : 'mail', 12)+'Kontakt hinterlassen</span>' : '')+'</div>'
      + '<div class="fbk-s">'+(r ? starsHtml(r) : '<span class="dim">ohne Sterne</span>')+'</div>'
      + (c.length ? '<p>'+esc(c.join(' · '))+'</p>' : '')
      + (tg.length ? '<div class="fbk-tags">'+tg.slice(0, 5).map(function(t){ return '<span>'+esc(t)+'</span>'; }).join('')+(tg.length > 5 ? '<span>+'+(tg.length - 5)+'</span>' : '')+'</div>' : '')+'</div>'
      + '<div class="fbk-e" data-stop><select class="hst hsel s-'+st+'" data-a="lstat" data-id="'+l.id+'" aria-label="Status">'+FB_ST.map(function(s){ return '<option value="'+s[0]+'"'+(st === s[0] ? ' selected' : '')+'>'+s[1]+'</option>'; }).join('')+'</select><small title="'+fmtDT(l.createdAt)+'">'+fmtRel(l.createdAt)+'</small></div></article>'; }).join('')+'</div>'+(ls.length > (F0.n || 20) ? '<div class="fbk-more"><button class="btn" data-a="fbN">Mehr anzeigen ('+(ls.length - (F0.n || 20))+')</button></div>' : '');
  return h + '</div></section></div>';
}

/* ---------- views: analytics ---------- */
/* 14-Tage-Balkendiagramm (Aufrufe hell, Leads kräftig) */
/* W: Breite der Zeichenfläche – breitere Karten bekommen eine breitere Fläche, damit das Diagramm nicht übermäßig hoch wird */
function chart14(days, W0, marks, pick){
  var mx = Math.max.apply(null, days.map(function(d){ return d.v; }).concat([5]));
  var W = W0 || 640, H = 220, pad = 28, bw = (W - pad) / days.length;
  var svg = '<svg class="chart" viewBox="0 0 '+W+' '+(H+24)+'" style="width:100%;height:auto;display:block">';
  [0,.5,1].forEach(function(g){ var y = 10 + (H-20)*(1-g); svg += '<line x1="'+pad+'" x2="'+W+'" y1="'+y+'" y2="'+y+'" class="cg"/><text class="ctx" x="'+(pad-6)+'" y="'+(y+4)+'" text-anchor="end" font-size="10">'+Math.round(mx*g)+'</text>'; });
  days.forEach(function(d, ix){
    var x = pad + ix*bw + bw*0.24, w = bw*0.52, vh = (H-20) * d.v / mx, lh = (H-20) * d.l / mx;
    svg += '<rect x="'+x+'" y="'+(H-10-vh)+'" width="'+w+'" height="'+Math.max(vh,0)+'" rx="4" class="cv"><title>'+d.k+': '+d.v+' Aufrufe</title></rect>';
    svg += '<rect x="'+(x+w*0.2)+'" y="'+(H-10-lh)+'" width="'+(w*0.6)+'" height="'+Math.max(lh,0)+'" rx="3" class="cl"><title>'+d.k+': '+d.l+' Eingänge</title></rect>';
    if(ix % Math.max(2, Math.ceil(days.length / 10)) === 0) svg += '<text x="'+(x+w/2)+'" y="'+(H+12)+'" text-anchor="middle" font-size="10" class="ctx">'+d.k.slice(8)+'.'+d.k.slice(5,7)+'.</text>';
    var mk = marks && marks[d.k]; if(mk){ var cx = x + w/2; svg += '<g class="cm noprint"><title>'+esc(mk.join(' · '))+'</title><line x1="'+cx+'" x2="'+cx+'" y1="10" y2="'+(H-10)+'"/><circle cx="'+cx+'" cy="10" r="5"/></g>'; }
    if(pick) svg += '<rect class="cpick" data-a="rgDay" data-v="'+d.k+'" x="'+(pad + ix*bw)+'" y="0" width="'+bw+'" height="'+(H+16)+'"><title>'+chDate(d.k)+': '+d.v+' Besuche, '+d.l+' Eingänge'+(mk ? ' · '+esc(mk.join(' · ')) : '')+'</title></rect>';
  });
  return svg + '</svg>';
}
/* ---------- Änderungs-Notizen: was wurde wann am Funnel geändert? ----------
   Liegen unter settings.automation.log, damit sie nie an Besucher ausgeliefert werden. */
function chLog(f){ var a = f && f.settings && f.settings.automation; return (a && a.log) || []; }
function chSet(f, log){ var a = f.settings.automation; if(log.length){ a = f.settings.automation = a || {}; a.log = log.slice().sort(function(x, y){ return x.d < y.d ? 1 : x.d > y.d ? -1 : 0; }); } else if(a) delete a.log; }
function chDay(k, n){ var p = k.split('-'); return dayKey(new Date(+p[0], p[1] - 1, +p[2] + n, 12)); }
function chDate(k){ var p = k.split('-'); return p[2]+'.'+p[1]+'.'+p[0]; }
/* Gleich viele volle Tage davor und danach (höchstens 7). Der Änderungstag selbst und heute zählen nicht, sie sind gemischt oder unvollständig. */
function chEffect(daily, k, today){
  var n = 0; while(n < 7 && chDay(k, n + 1) < today) n++;
  if(!n) return {wait:chDay(k, 2)};
  if(chDay(k, -n) < chDay(today, -88)) return null; /* Tageswerte gibt es nur für 90 Tage */
  var sum = function(a, b){ var r = {v:0, l:0}; for(var i = a; i <= b; i++){ var x = daily[chDay(k, i)] || {}; r.v += x.v || 0; r.l += x.l || 0; } return r; };
  return {n:n, a:sum(-n, -1), b:sum(1, n)};
}
function chHtml(f, daily){
  if(!isAdmin()) return '';
  var log = chLog(f), today = dayKey(Date.now()), pc = function(x){ return x.v ? (x.l / x.v * 100).toFixed(1).replace('.', ',')+' %' : '–'; };
  var row = function(c){
    var e = daily ? chEffect(daily, c.d, today) : null, s = '', t = function(n){ return n+(n === 1 ? ' Tag' : ' Tage'); };
    if(e && e.wait) s = 'Vergleich ab '+chDate(e.wait);
    else if(e && (!e.a.v || !e.b.v)) s = 'Kein Vergleich: zu wenig Besucher davor oder danach';
    else if(e) s = t(e.n)+' davor: <b>'+pc(e.a)+'</b> ('+e.a.l+' von '+fmtNum(e.a.v)+') · '+t(e.n)+' danach: <b>'+pc(e.b)+'</b> ('+e.b.l+' von '+fmtNum(e.b.v)+')'+(Math.min(e.a.v, e.b.v) < 100 || e.a.l + e.b.l < 20 ? ' · noch wenig Daten' : '');
    return '<div class="chr"><span class="chd">'+chDate(c.d)+(c.h ? ', '+esc(c.h) : '')+'</span><div class="cht"><p>'+esc(c.t)+'</p>'+(s ? '<small>'+s+'</small>' : '')+'</div><button class="ibtn noprint" data-a="chCmp" data-id="'+esc(c.id)+'" aria-label="Vorher und nachher vergleichen" title="Vergleichen">'+I('split', 14)+'</button><button class="ibtn noprint" data-a="chEdit" data-id="'+esc(c.id)+'" aria-label="Notiz bearbeiten" title="Bearbeiten">'+I('edit', 14)+'</button><button class="ibtn noprint" data-a="chDel" data-id="'+esc(c.id)+'" aria-label="Notiz löschen" title="Löschen">'+I('trash', 14)+'</button></div>'; };
  return '<div class="card chc noprint"><div class="ch">'+I('flag', 16)+'<h3>Änderungen am Funnel</h3><p>nur für dich sichtbar</p><span style="flex:1"></span><button class="btn sm noprint" data-a="chAdd">'+I('plus', 13)+'Änderung notieren</button></div><div class="cb">'
    + (log.length ? log.slice(0, 5).map(row).join('') + (log.length > 5 ? '<details class="chm"><summary>'+(log.length - 5)+' ältere anzeigen</summary>'+log.slice(5).map(row).join('')+'</details>' : '')
      : '<p class="sub" style="margin:0">Notiere größere Änderungen. Sie erscheinen im Diagramm, und du siehst die Conversion davor und danach.</p>')
    + '</div></div>';
}
function chModal(f, c){
  var today = dayKey(Date.now());
  modal({title:c ? 'Notiz bearbeiten' : 'Änderung notieren', sub:'„'+f.name+'“', body:'<div class="cmp-dt"><div class="fld"><label for="chd">Datum</label><input class="inp" type="date" id="chd" max="'+today+'" value="'+esc(c ? c.d : today)+'"></div><div class="fld"><label for="chh">Uhrzeit (optional)</label><input class="inp" type="time" id="chh" value="'+esc(c && c.h || '')+'"></div></div><div class="fld"><label for="cht">Was hat sich geändert?</label><textarea class="inp" id="cht" rows="3" maxlength="400" placeholder="z. B. Auswahl der Ölung ergänzt">'+esc(c ? c.t : '')+'</textarea></div>',
    foot:'<button class="btn" data-close>Abbrechen</button><button class="btn pri" data-ok>Speichern</button>',
    onOpen:function(el, close){
      var t = el.querySelector('#cht'), d = el.querySelector('#chd'); setTimeout(function(){ t.focus(); }, 30);
      el.querySelector('[data-ok]').onclick = function(){
        var v = t.value.trim(), k = d.value; if(!v){ t.focus(); return; } if(!/^\d{4}-\d\d-\d\d$/.test(k) || k > today){ d.focus(); toast('Bitte ein Datum bis heute wählen'); return; }
        var log = chLog(f).filter(function(x){ return !c || x.id !== c.id; }); var it = {id:c ? c.id : uid(), d:k, t:v}, hh = el.querySelector('#chh').value; if(/^\d\d:\d\d/.test(hh)) it.h = hh.slice(0, 5); log.unshift(it); chSet(f, log);
        save(true); close(); render(); toast(c ? 'Notiz gespeichert' : 'Änderung notiert'); };
    }});
}
/* ---------- Schreibweise angleichen ----------
   Wird eine Antwort im Funnel nur anders geschrieben (Tippfehler), behalten ältere Kontakte den alten Text.
   Erkannt über die ID der Antwort; echte Umbenennungen und andere Zahlen bleiben unberührt. */
function nearText(a, b){
  if(a === b || (a.match(/\d+/g) || []).join() !== (b.match(/\d+/g) || []).join()) return false;
  var p = [], i, j; for(j = 0; j <= b.length; j++) p[j] = j;
  for(i = 1; i <= a.length; i++){ var q = [i]; for(j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j-1] + 1, p[j-1] + (a[i-1] === b[j-1] ? 0 : 1)); p = q; }
  return p[b.length] <= Math.min(2, Math.floor(Math.max(a.length, b.length) / 4));
}
function spellFixes(ls){
  var out = {}, blk = {};
  ls.forEach(function(l){
    var f = getF(l.funnelId); if(!f || !l.answers) return;
    (blk[f.id] = blk[f.id] || FP.allBlocks(f).filter(function(b){ return b.type === 'choice'; })).forEach(function(b){
      var k = FP.keyOf(b), ids = l.answers[k]; if(ids == null) return; ids = [].concat(ids);
      var os = ids.map(function(id){ return (b.props.options || []).filter(function(o){ return o.id === id; })[0]; }); if(!os.length || !os.every(Boolean)) return;
      var now = os.map(function(o){ return o.label; }).filter(Boolean).join(', '), x = (l.fields || []).filter(function(y){ return y.key === k && y.type === 'choice'; })[0];
      if(!x || !now || !nearText(String(x.value), now)) return;
      var id = f.id+'|'+k+'|'+x.value+'|'+now; (out[id] = out[id] || {id:id, k:k, from:String(x.value), to:now, ls:[]}).ls.push(l);
    });
  });
  return Object.keys(out).map(function(i){ return out[i]; });
}
function spellApply(x){ x.ls.forEach(function(l){ l.fields.forEach(function(y){ if(y.key === x.k && y.value === x.from) y.value = x.to; }); if(l.values && l.values[x.k] === x.from) l.values[x.k] = x.to; }); }
function spellHtml(ls){
  if(!isAdmin()) return '';
  return spellFixes(ls).slice(0, 3).map(function(x){ var n = x.ls.length; return '<div class="callout spl">'+I('edit', 15)+'<div>'+(n === 1 ? '1 Kontakt hat' : n+' Kontakte haben')+' noch die Schreibweise <b>„'+esc(x.from)+'“</b>. Im Funnel heißt es jetzt <b>„'+esc(x.to)+'“</b>.</div><button class="btn sm" data-a="spell" data-id="'+esc(x.id)+'">Angleichen</button></div>'; }).join('');
}
/* Gesamtansicht: alle Funnels des Arbeitsbereichs bzw. des Kunden zusammen */
function analyticsAll(VF, h, fb){
  var LN = fb ? 'Feedbacks' : 'Leads', st1 = function(v){ return v ? v.toFixed(1).replace('.', ',') : '–'; };
  var R = rgAll(VF), D = R.data;
  if(R.err) return h + rgErr(R.err) + '</div>';
  if(!D) return h + '<div class="sa-skel"><i></i><i></i><i></i><i></i></div></div>';
  var t = {v:0, s:0, c:0}, rows = [], allLeads = [], sum = {};
  VF.forEach(function(f){ var ls = rgLeads(leadsOf(f.id)), x = D[f.id] || {}, q = {v:+x.v || 0, s:+x.s || 0, c:+x.l || 0, d:x.daily || {}}; t.v += q.v; t.s += q.s; t.c += q.c; allLeads = allLeads.concat(ls);
    Object.keys(q.d).forEach(function(k){ var y = sum[k] = sum[k] || {v:0, l:0}; y.v += +q.d[k].v || 0; y.l += +q.d[k].l || 0; });
    rows.push({f:f, q:q, ls:ls, val:ls.reduce(function(a,l){ return a + (l.total||0); }, 0)}); });
  var avg = allLeads.length ? allLeads.reduce(function(a,l){ return a + (l.total||0); }, 0) / allLeads.length : 0, days = rgDays(sum), ser = function(list, k){ return list.length > 2 ? list.map(function(x){ return x[k]; }) : null; };
  h += '<div class="rg-body'+(R.loading ? ' wait' : '')+'">';
  h += kpiRow([kpi('Besuche', fmtNum(t.v), VF.length+' Funnels zusammen', 'eye', ser(days, 'v')), kpi('Starts', fmtNum(t.s), (t.v?Math.round(t.s/t.v*100):0)+' % Start-Rate', 'play'), kpi(LN, fmtNum(allLeads.length), 'alle Funnels', 'inbox', ser(days, 'l')), kpi(fb ? 'Abschlussquote' : 'Conversion', (t.v?(t.c/t.v*100):0).toFixed(1).replace('.',',')+' %', 'Besuch → Abschluss', 'percent'), fb ? kpi('Ø Bewertung', st1(fbAvg(allLeads)), 'alle Feedback-Funnels', 'star') : kpi('Ø Anfragewert', fmtMoney(avg), fmtMoney(allLeads.reduce(function(a,l){ return a + (l.total||0); }, 0))+' gesamt', 'receipt')]);
  if(days.length > 1) h += '<div class="card" style="margin-bottom:16px"><div class="ch"><h3>'+(days.wk ? 'Besuche je Woche' : 'Besuche je Tag')+'</h3><p>alle Funnels</p><span style="flex:1"></span><div class="legend"><span><i class="lv"></i>Besuche</span><span><i class="ll"></i>'+LN+'</span></div></div><div class="cb">'+chart14(days, 1040, null, !days.wk)+'</div></div>';
  rows.sort(function(a, b){ return b.ls.length - a.ls.length || b.q.v - a.q.v; });
  h += '<div class="card" style="overflow:auto"><div class="ch"><h3>Funnels im Vergleich</h3><p>Klick öffnet die Details</p></div><table class="t"><thead><tr><th>Funnel</th><th>Besuche</th><th>Starts</th><th>'+LN+'</th><th>'+(fb ? 'Abschlussquote' : 'Conversion')+'</th><th>'+(fb ? 'Ø Bewertung' : 'Ø Wert')+'</th>'+(days.length > 2 ? '<th style="width:140px">Trend</th>' : '')+'</tr></thead><tbody>'
    + rows.map(function(r){ var f = r.f, cv = r.q.v ? r.q.c / r.q.v * 100 : 0; return '<tr data-a="afid" data-id="'+f.id+'"><td><div class="nm">'+esc(f.name)+'</div><div class="sub">'+(f.status==='live'?'<span class="pill live" style="background:none;padding:0">Live</span>':'Entwurf')+(f.clientId && isAdmin() && !scopeId() && clientById(f.clientId) ? ' · '+esc(clientById(f.clientId).name) : '')+'</div></td><td>'+fmtNum(r.q.v)+'</td><td>'+fmtNum(r.q.s)+'</td><td><b>'+r.ls.length+'</b></td><td>'+cv.toFixed(1).replace('.',',')+' %</td><td>'+(fb ? st1(fbAvg(r.ls)) : r.ls.length ? fmtMoney(r.val / r.ls.length) : '–')+'</td>'+(days.length > 2 ? '<td class="trend">'+spark(ser(rgDays(r.q.d), 'v'))+'</td>' : '')+'</tr>'; }).join('')
    + '</tbody></table></div>';
  return h + '</div></div>';
}
function viewAnalytics(){
  /* Leads und Feedback nie vermischen: oben umschalten, ein gewählter Funnel bestimmt die Gruppe */
  var AF = scopedFunnels(), nF = AF.filter(isFbF).length, pick = S.afid && S.afid !== 'all' && AF.filter(function(x){ return x.id === S.afid; })[0];
  if(pick) S.akind = isFbF(pick) ? 'feedback' : 'lead';
  if(S.akind !== 'feedback' || !nF) S.akind = nF && nF === AF.length ? 'feedback' : 'lead';
  var fb = S.akind === 'feedback', LN = fb ? 'Feedbacks' : 'Leads';
  var VF = AF.filter(function(x){ return isFbF(x) === fb; }), multi = VF.length > 1;
  if(S.afid === 'all' && !multi) S.afid = null;
  if(S.afid !== 'all' && (!S.afid || VF.map(function(x){ return x.id; }).indexOf(S.afid) < 0)) S.afid = multi ? 'all' : (VF[0] || {}).id;
  var f = S.afid === 'all' ? null : getF(S.afid);
  var who = isAdmin() && scopeId() ? scopeLabel() : '';
  var h = '<div class="page v3 ana"><div class="ph"><div><h1>Analytics'+(who?' <span style="color:var(--mut);font-weight:500">· '+esc(who)+'</span>':'')+'</h1><p>'+(S.afid==='all' ? 'Alle Funnels'+(who?' von '+esc(who):'')+' zusammen – und im Vergleich.' : 'Performance, Drop-off und Antwortverteilung pro Funnel.')+'</p></div><div class="sp"></div>'+'<button class="btn ic rfb noprint" data-a="refreshStats" aria-label="Zahlen aktualisieren" title="Zahlen aktualisieren">'+I('refresh')+'</button>'+'<select class="inp" style="width:240px;height:36px" id="afun">'+(multi?'<option value="all"'+(S.afid==='all'?' selected':'')+'>Alle Funnels ('+VF.length+')</option>':'')+VF.map(function(x){ return '<option value="'+x.id+'"'+(x.id===S.afid?' selected':'')+'>'+esc(x.name)+'</option>'; }).join('')+'</select><button class="btn sm noprint" data-a="printReport" title="Als PDF speichern oder ausdrucken – z. B. für das Gespräch mit dem Kunden">'+I('down',13)+'Bericht</button>'+(f && isAdmin() ? '<button class="btn sm noprint" data-a="ownVisits" title="Eigene Besuche aus der Auswertung nehmen">'+I('eyeOff',13)+'Eigene Besuche</button>' : '')+'</div>';
  if(nF && nF < AF.length) h += '<div class="seg amode akind noprint" role="group" aria-label="Bereich">'+[['lead','Leads','users'],['feedback','Feedback','msg']].map(function(k){ return '<button class="'+(S.akind === k[0] ? 'on' : '')+'" aria-pressed="'+(S.akind === k[0])+'" data-a="akind" data-v="'+k[0]+'">'+I(k[2], 14)+k[1]+'</button>'; }).join('')+'</div>';
  if(!VF.length) return h + '<div class="empty">Noch keine Funnels vorhanden.</div></div>';
  if(S.afid === 'all') return analyticsAll(VF, h + rgBar(), fb);
  h += '<div class="seg amode" role="tablist"><button role="tab" class="'+(S.amode === 'smart' || S.amode === 'cmp' ? '' : 'on')+'" data-a="amode" data-v="" aria-selected="'+(S.amode !== 'smart' && S.amode !== 'cmp')+'">'+I('chart', 14)+'Übersicht</button><button role="tab" class="'+(S.amode === 'smart' ? 'on' : '')+'" data-a="amode" data-v="smart" aria-selected="'+(S.amode === 'smart')+'">'+I('sparkles', 14)+'Smart Analytics</button><button role="tab" class="'+(S.amode === 'cmp' ? 'on' : '')+'" data-a="amode" data-v="cmp" aria-selected="'+(S.amode === 'cmp')+'">'+I('split', 14)+'Vergleich</button></div>';
  if(S.amode !== 'cmp' && (f.demo || REMOTE)) h += rgBar();
  var all = insGet(f, ''), bySrc = (all.data && all.data.bySource) || [], cur = S.asrc ? insGet(f, S.asrc) : all, fd = cur.data;
  if(bySrc.length || S.asrc){
    var sopts = bySrc.map(function(x){ return x.g; }); if(S.asrc && sopts.indexOf(S.asrc) < 0) sopts.push(S.asrc);
    h = h.replace('<button class="btn sm noprint" data-a="printReport"', '<select class="inp" style="width:200px;height:36px" id="asrc" aria-label="Quelle"><option value="">Alle Quellen</option>'+sopts.map(function(g){ return '<option value="'+esc(g)+'"'+(g===S.asrc?' selected':'')+'>'+esc(srcName(g))+'</option>'; }).join('')+'</select><button class="btn sm noprint" data-a="printReport"');
  }
  if(S.amode === 'smart') return h + smartHtml(f) + '</div>';
  if(S.amode === 'cmp') return h + cmpHtml(f) + '</div>';
  var lsR = cur.local ? leadsOf(f.id) : rgLeads(leadsOf(f.id)), ls = S.asrc ? lsR.filter(function(l){ return leadSrcG(l) === S.asrc; }) : lsR, st = f.stats;
  var avg = ls.length ? ls.reduce(function(a,l){ return a + (l.total||0); }, 0) / ls.length : 0;
  if(f.demo) h += '<div style="margin:-8px 0 16px"><span class="demo-note">'+I('info',13)+'Dieser Funnel enthält Demo-Daten zur Veranschaulichung.</span></div>';
  var lastK = fb ? kpi('Ø Bewertung', fbAvg(ls) ? fbAvg(ls).toFixed(1).replace('.', ',') : '–', ls.length+' '+(ls.length === 1 ? 'Feedback' : 'Feedbacks'), 'star') : kpi('Ø Anfragewert', avg?FP.money(avg):'–', ls.length+' Leads', 'euro');
  if(S.asrc) h += '<div class="callout srcf">'+I('sliders',15)+'<div><b>Nur '+esc(srcName(S.asrc))+'.</b> Alle Zahlen zählen Besuche aus dieser Quelle.</div><button class="btn sm" data-a="asrc" data-v="">Alle Quellen</button></div>';
  if(cur.err) return h + rgErr(cur.err) + '</div>';
  if(!fd && cur.loading) return h + '<div class="sa-skel"><i></i><i></i><i></i><i></i></div></div>';
  if(fd && !cur.stale && !+fd.sessions && !ls.length) return h + '<div class="card sa-empty">'+I('chart', 22)+'<h3>Keine Besuche</h3><p>'+(S.asrc ? 'Aus dieser Quelle kam ' : 'Es kam ')+(rgOf().n > 1 ? 'in diesem Zeitraum' : 'an diesem Tag')+' niemand auf den Funnel.</p></div></div>';
  h += '<div class="rg-body'+(cur.stale ? ' wait' : '')+'">';
  if(fd){
    var fv = +fd.sessions || 0, fs_ = +fd.starts || 0, fl = +fd.leads || 0;
    h += kpiRow([kpi('Besuche', fmtNum(fv), 'Funnel geöffnet', 'eye'), kpi('Starts', fmtNum(fs_), (fv?Math.round(fs_/fv*100):0)+' % Start-Rate', 'play'), kpi('Abschlüsse', fmtNum(fl), fb ? 'Bewertung abgegeben' : 'Formular abgesendet', 'check'), kpi(fb ? 'Abschlussquote' : 'Conversion', (fv ? fl/fv*100 : 0).toFixed(1).replace('.',',')+' %', 'Besuch → Abschluss', 'percent'), lastK]);
  }
  else h += kpiRow([kpi('Aufrufe', fmtNum(st.views), 'Funnel geöffnet', 'eye'), kpi('Starts', fmtNum(st.starts), (st.views?Math.round(st.starts/st.views*100):0)+' % Start-Rate', 'play'), kpi('Abschlüsse', fmtNum(st.completes), fb ? 'Bewertung abgegeben' : 'Formular abgesendet', 'check'), kpi(fb ? 'Abschlussquote' : 'Conversion', conv(f).toFixed(1).replace('.',',')+' %', 'Aufruf → Abschluss', 'percent'), lastK]);
  // Verlauf: ein Tag je Stunde, sonst je Tag
  var days = rgDays(fd ? fd.daily : st.daily);
  var marks = {}; if(isAdmin()) chLog(f).forEach(function(c){ (marks[c.d] = marks[c.d] || []).push(c.t); });
  var svg = chart14(days, 0, marks, !days.wk), hasM = days.some(function(d){ return marks[d.k]; });
  h += '<div class="charts">'+(fd && rgOf().n === 1 ? dayHtml(f) : '<div class="card"><div class="ch"><h3>'+(days.wk ? 'Besuche je Woche' : 'Besuche je Tag')+'</h3><p class="noprint">'+(days.wk ? '' : 'Tag anklicken für Details')+'</p><span style="flex:1"></span><div class="legend"><span><i class="lv"></i>Aufrufe</span><span><i class="ll"></i>'+LN+'</span>'+(hasM ? '<span class="noprint"><i class="lm"></i>Änderung</span>' : '')+'</div></div><div class="cb">'+svg+'</div></div>');
  // dropoff
  var spg = fd ? (fd.reach || {}) : st.pages;
  var first = spg[f.pages[0].id] || (fd ? fd.sessions : st.views) || 0;
  h += '<div class="card"><div class="ch"><h3>Funnel-Verlauf</h3><p>Besucher pro Seite</p></div><div class="cb bars">';
  if(!first) h += '<p style="color:var(--mut);margin:0">'+(fd ? 'Im Zeitraum gab es keine Besuche.' : 'Noch keine Daten. Öffne die Vorschau, um Testdaten zu erzeugen.')+'</p>';
  else f.pages.forEach(function(p, ix){ var c = spg[p.id] || 0, pc = first ? Math.round(c/first*100) : 0; h += '<div class="br"><span class="lb">'+(ix+1)+'. '+esc(p.name)+'</span><div class="tr"><i style="width:'+pc+'%"></i>'+(pc>12?'<span>'+pc+' %</span>':'')+'</div><span class="vv"><b>'+fmtNum(c)+'</b></span></div>'; });
  h += '</div></div></div>';
  h += chHtml(f, S.asrc ? null : st.daily);
  if(!S.asrc) h += abCardsHtml(f); /* A/B-Zahlen gibt es nur über alle Quellen */
  if(bySrc.length) h += srcCompareHtml(f, bySrc, lsR);
  h += insightsHtml(f);
  h += leadVisitHtml(f, ls);
  h += originHtml(f, ls);
  // answer distribution
  var chs = FP.allBlocks(f).filter(function(b){ return b.type === 'choice'; });
  if(chs.length){
    h += '<div class="card"><div class="ch"><h3>Antwortverteilung</h3><p>Basierend auf '+ls.length+' '+LN+'</p></div><div class="cb" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:28px">';
    chs.forEach(function(b){
      var k = FP.keyOf(b), cnt = {}, tot = 0;
      ls.forEach(function(l){ var v = l.answers && l.answers[k]; if(v == null) return; [].concat(v).forEach(function(id){ cnt[id] = (cnt[id]||0) + 1; tot++; }); });
      h += '<div><div style="font-weight:600;margin-bottom:12px;font-size:var(--fs-13)">'+esc(FP.stripInk(b.props.question||k).replace(/\*\*|==/g,''))+'</div><div class="dist">' + b.props.options.map(function(o){ var c = cnt[o.id]||0, pc = ls.length ? Math.round(c/ls.length*100) : 0; return '<div class="dr"><div class="top"><span>'+esc((o.icon?o.icon+' ':'')+o.label)+'</span><span style="color:var(--mut)">'+c+' · '+pc+' %</span></div><div class="tr"><i style="width:'+pc+'%"></i></div></div>'; }).join('') + '</div></div>';
    });
    h += '</div></div>';
  }
  return h + '</div></div>';
}

/* ---------- Auswertung: Absprünge, Klicks, Geräte, Quellen, Tageszeit ---------- */
/* Echte Daten kommen aus funnel_insights (supabase/tracking.sql); ohne sie wird aus den Seitenaufrufen geschätzt. */
/* ---------- A/B-Test: Ergebnis pro getesteter Seite ----------
   Echte Zahlen aus funnel_ab (supabase/ab-test.sql), im Demo aus f.stats.ab. */
function abData(f, p){
  var id = p.ab.id;
  if(f.demo || !REMOTE || !sb) return {data:((f.stats || {}).ab || {})[id] || {}};
  f._ab = f._ab || {}; var c = f._ab[id];
  if(!c || (!c.loading && Date.now() - c.at > 60000)){
    c = f._ab[id] = {loading:true, at:Date.now(), data:c && c.data};
    sb.rpc('funnel_ab', {p_funnel:f.id, p_test:id, p_page:p.id, p_days:365}).then(function(r){
      f._ab[id] = r.error ? {missing:true, at:Date.now()} : {data:r.data || {}, at:Date.now()};
      if(S.view === 'analytics' && S.afid === f.id) render();
    });
  }
  return c;
}
var AB_GOAL_N = {lead:'Anfragen', next:'Weiterklicks', click:'Klicks'};
function abPct(c, n){ return n ? (c / n * 100).toFixed(1).replace('.', ',') + ' %' : '–'; }
function abCardsHtml(f){
  var h = '';
  f.pages.forEach(function(p, pi){
    if(!p.ab || !p.ab.since) return;
    var ab = p.ab, goal = AB_GOALS.some(function(g){ return g[0] === ab.goal; }) ? ab.goal : 'lead', gn = AB_GOAL_N[goal], r = abData(f, p), d = r.data || {};
    var get = function(v){ var x = d[v] || {}; return {n:+x.n || 0, c:+x[goal] || 0}; }, A = get('a'), B = get('b');
    var vd = FP.abVerdict(A, B), L = vd.lead.toUpperCase(), pc = Math.min(99, Math.round(vd.chance * 100));
    var head = vd.state === 'few' ? ['Noch zu wenig Daten', 'Ab etwa 30 Besuchern pro Version zeigt sich eine erste Tendenz.']
      : vd.state === 'win' ? [L + ' gewinnt', 'Mit ' + pc + ' % Wahrscheinlichkeit holt ' + L + ' mehr ' + gn + '. Du kannst ' + L + ' übernehmen.']
      : vd.state === 'tie' ? ['Kein klarer Unterschied', 'Beide Versionen bringen ähnlich viele ' + gn + '. Behalte die einfachere.']
      : [L + ' liegt vorne, aber noch nicht sicher', 'Mit ' + pc + ' % Wahrscheinlichkeit holt ' + L + ' mehr ' + gn + '. Sicher ist es ab 95 %.'];
    if(!A.n && !B.n) head = ['Noch keine Besucher im Test', ab.on ? (f.status === 'live' ? 'Gezählt wird, sobald der Test veröffentlicht ist und Besucher die Seite erreichen.' : 'Gezählt wird, sobald der Funnel live ist.') : 'Der Test ist pausiert.'];
    var mx = Math.max(A.n ? A.c / A.n : 0, B.n ? B.c / B.n : 0) || 1;
    var col = function(v, X){ var rate = X.n ? X.c / X.n : 0, win = vd.state === 'win' && vd.lead === v;
      return '<div class="abv'+(win ? ' win' : '')+'"><div class="abl">'+(win ? I('check', 12) : '')+v.toUpperCase()+' · '+(v === 'a' ? 'Original' : 'Variante')+'</div><div class="abn">'+abPct(X.c, X.n)+'</div><div class="abs">'+fmtNum(X.c)+' '+gn+' von '+fmtNum(X.n)+' Besuchern</div><div class="abbar"><i style="transform:scaleX('+(rate / mx).toFixed(3)+')"></i></div></div>'; };
    h += '<div class="card ins abc"><div class="ch">'+I('split', 16)+'<h3>A/B-Test: '+esc(p.name)+'</h3><p>Gesamte Laufzeit · Ziel: '+esc((AB_GOALS.filter(function(g){ return g[0] === goal; })[0] || [])[1] || '')+'</p><span style="flex:1"></span><span class="pill '+(ab.on ? 'live' : 'draft')+'">'+(ab.on ? 'Läuft ' + abDays(ab.since) : 'Pausiert')+'</span></div><div class="cb">'
      + (r.missing ? '<div class="callout">'+I('info')+'<div>Für die Auswertung einmal <b>supabase/ab-test.sql</b> in Supabase ausführen.</div></div>' : '')
      + '<p class="abhd"><b>'+esc(head[0])+'.</b> '+esc(head[1])+'</p>'
      + '<div class="abg">'+col('a', A)+col('b', B)+'</div>'
      + '<div class="abq"><span>Aussagekraft</span><span>'+fmtNum(Math.min(A.n, B.n))+' von ca. '+fmtNum(vd.need)+' Besuchern pro Version</span></div><div class="abbar q"><i style="transform:scaleX('+vd.progress.toFixed(3)+')"></i></div>'
      + (isAdmin() ? '<div class="abft"><button class="btn sm" data-a="abOpen" data-id="'+f.id+'" data-i="'+pi+'">'+I('edit', 13)+'Im Editor öffnen</button></div>' : '')
      + '</div></div>';
  });
  return h;
}
/* Quellen: gleiche Gruppen wie tt_src_group in supabase/quellen.sql */
var SRC_N = {meta:'Meta-Anzeigen', facebook:'Facebook & Instagram', google:'Google', direkt:'Direkt'};
function srcGroup(s){ s = String(s || '').toLowerCase();
  if(!s || s === 'direkt') return 'direkt';
  if(/^meta/.test(s)) return 'meta';
  if(/(facebook|instagram|^fb$|^ig$)/.test(s)) return 'facebook';
  if(/google/.test(s)) return 'google';
  return s.slice(0, 60); }
function srcName(g){ return SRC_N[g] || g; }
/* Quelle einer Anfrage: ab jetzt im Lead gespeichert (lead.src), bei älteren aus den URL-Parametern */
function leadSrcG(l){ var u = l.utm || {}; return srcGroup(l.src || u.utm_source || (u.fbclid ? 'facebook' : u.gclid ? 'google' : '')); }
function insightsOf(f){
  var st = f.stats || {}, real = insGet(f).data || null;
  var vis = f.pages.filter(function(p){ return !p.hidden; }), reach = {}, exits = {};
  if(real){ reach = real.reach || {}; exits = real.exits || {}; }
  else {
    vis.forEach(function(p){ reach[p.id] = (st.pages || {})[p.id] || 0; });
    vis.forEach(function(p, i){ var nx = vis[i + 1]; exits[p.id] = Math.max(0, reach[p.id] - (nx ? reach[nx.id] : (st.completes || 0))); });
  }
  var clicks = real ? (real.clicks || []) : Object.keys(st.clicks || {}).map(function(k){ var ix = k.indexOf('\u0001'); return {page:k.slice(0, ix), meta:k.slice(ix + 1), n:st.clicks[k]}; }).sort(function(a, b){ return b.n - a.n; });
  return {real:!!real, sessions:real ? real.sessions : 0, pages:vis, reach:reach, exits:exits, secs:(real && real.secs) || {}, clicks:clicks, devices:(real && real.devices) || {}, sources:(real && real.sources) || {}, hours:(real && real.hours) || {}, codes:(real && real.codes) || null};
}
function fmtSecs(s){ s = Math.round(+s || 0); return s < 60 ? s + ' s' : Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') + ' min'; }
/* Quellen im Vergleich: Besuche, Starts, Anfragen und Abschlussquote je Quelle im gewählten Zeitraum.
   Klick auf eine Zeile filtert die ganze Auswertung auf diese Quelle. */
function srcCompareHtml(f, rows, ls){
  var val = {}, cnt = {}; ls.forEach(function(l){ var g = leadSrcG(l); cnt[g] = (cnt[g] || 0) + 1; val[g] = (val[g] || 0) + (l.total || 0); });
  var best = 0; rows.forEach(function(x){ if(x.n >= 20) best = Math.max(best, x.l / x.n); });
  return '<div class="card ins"><div class="ch"><h3>Quellen im Vergleich</h3><p>Zeile anklicken, um nur diese Quelle auszuwerten</p></div><div class="cb" style="padding:0">'
    + '<table class="t ex srct"><thead><tr><th>Quelle</th><th class="r">Besuche</th><th class="r">Gestartet</th><th class="r">Anfragen</th><th>Abschlussquote</th><th class="r">Ø Wert</th></tr></thead><tbody>'
    + rows.map(function(x){ var q = x.n ? x.l / x.n * 100 : 0, on = x.g === S.asrc, top = best && x.n >= 20 && x.l / x.n === best;
        return '<tr class="pick'+(on ? ' on' : '')+'" data-a="asrc" data-v="'+esc(on ? '' : x.g)+'"><td><span class="nm">'+esc(srcName(x.g))+'</span>'+(top ? ' <span class="tag">Beste Quote</span>' : '')+'</td><td class="r">'+fmtNum(x.n)+'</td><td class="r">'+fmtNum(x.s)+'</td><td class="r">'+fmtNum(x.l)+'</td><td><div class="xq n"><i style="width:'+Math.min(100, Math.round(q * 4))+'%"></i></div><span class="xqv">'+q.toFixed(1).replace('.', ',')+' %</span></td><td class="r">'+(cnt[x.g] ? FP.money(val[x.g] / cnt[x.g]) : '–')+'</td></tr>';
      }).join('')
    + '</tbody></table></div></div>';
}
function insightsHtml(f){
  var ins = insightsOf(f), st = f.stats || {}, views = ins.real ? ins.sessions : (st.views || 0), h = '';
  /* Absprünge pro Seite */
  var maxEx = 0, maxId = null; ins.pages.forEach(function(p){ var e = ins.exits[p.id] || 0; if(e > maxEx){ maxEx = e; maxId = p.id; } });
  h += '<div class="card ins"><div class="ch"><h3>Wo Besucher abspringen</h3><p>'+(ins.real ? 'Gemessen pro Besuch · '+fmtNum(ins.sessions)+' Besuche' : 'Geschätzt aus Seitenaufrufen')+'</p></div><div class="cb" style="padding:0">'
    + '<table class="t ex"><thead><tr><th>Seite</th><th class="r">Erreicht</th><th class="r">Abgesprungen</th><th>Absprungquote</th><th class="r">Ø Zeit</th></tr></thead><tbody>'
    + (ins.pages.map(function(p, i){
        var r = ins.reach[p.id] || 0, e = ins.exits[p.id] || 0, q = r ? Math.round(e / r * 100) : 0, sc = ins.secs[p.id];
        return '<tr><td><span class="nm">'+(i + 1)+'. '+esc(p.name)+'</span>'+(p.id === maxId && maxEx ? ' <span class="xtag">Größter Verlust</span>' : '')+'</td><td class="r">'+fmtNum(r)+'</td><td class="r">'+fmtNum(e)+'</td><td><div class="xq"><i style="width:'+q+'%"></i></div><span class="xqv">'+q+' %</span></td><td class="r">'+(sc != null ? fmtSecs(sc) : '–')+'</td></tr>';
      }).join('') || '<tr><td colspan="5" class="sub">Noch keine Daten.</td></tr>')
    + '</tbody></table></div></div>';
  /* Klicks */
  var host = function(u){ try{ return /^https?:/.test(u) ? new URL(u).hostname.replace(/^www\./, '') : u; }catch(e){ return u; } };
  var pname = function(id){ var p = f.pages.filter(function(x){ return x.id === id; })[0]; return p ? p.name : ''; };
  /* Gleiche Links zusammenfassen: im A/B-Test trägt jeder Klick zusätzlich die Version und käme sonst doppelt vor */
  var rows = [], rk = {};
  ins.clicks.forEach(function(c){ var m = {}; try{ m = JSON.parse(c.meta || '{}'); }catch(e){} var r = {l:m.l || host(m.u || '') || 'Link', u:m.u || '', page:pname(c.page), n:c.n}, k = r.l + '\u0001' + r.u + '\u0001' + c.page; if(rk[k]) rk[k].n += r.n; else { rk[k] = r; rows.push(r); } });
  rows.sort(function(a, b){ return b.n - a.n; });
  h += '<div class="card ins"><div class="ch"><h3>Klicks auf Links & Buttons</h3><p>Buttons mit Link, WhatsApp, Text-Links, Social-Icons</p></div><div class="cb" style="padding:0">'
    + (rows.length ? '<table class="t ex"><thead><tr><th>Link</th><th>Ziel</th><th>Seite</th><th class="r">Klicks</th><th class="r">pro Aufruf</th></tr></thead><tbody>' + rows.map(function(c){ return '<tr><td class="nm">'+esc(c.l)+'</td><td class="sub">'+esc(host(c.u))+'</td><td class="sub">'+esc(c.page)+'</td><td class="r">'+fmtNum(c.n)+'</td><td class="r">'+(views ? (c.n / views * 100).toFixed(1).replace('.', ',') + ' %' : '–')+'</td></tr>'; }).join('') + '</tbody></table>'
      : '<p class="sub" style="margin:0;padding:18px">Noch keine Klicks gezählt. Gezählt wird im Live-Funnel'+(REMOTE ? ' (nach supabase/tracking.sql)' : ' und in der Vorschau')+'.</p>')
    + '</div></div>';
  /* Geräte, Quellen, Tageszeit */
  var list = function(obj){ var ks = Object.keys(obj).sort(function(a, b){ return obj[b] - obj[a]; }), tot = ks.reduce(function(a, k){ return a + obj[k]; }, 0); return ks.slice(0, 6).map(function(k){ var pc = tot ? Math.round(obj[k] / tot * 100) : 0; return '<div class="mrow"><span>'+esc(k)+'</span><div class="mbar"><i style="width:'+pc+'%"></i></div><b>'+pc+' %</b></div>'; }).join(''); };
  if(Object.keys(ins.devices).length || Object.keys(ins.sources).length || Object.keys(ins.hours).length){
    var hmax = 0; for(var hh = 0; hh < 24; hh++) hmax = Math.max(hmax, +ins.hours[hh] || 0);
    var hrs = ''; for(var hk = 0; hk < 24; hk++){ var hv = +ins.hours[hk] || 0; hrs += '<i title="'+hk+' Uhr: '+hv+' Aufrufe" style="height:'+(hmax ? Math.max(3, Math.round(hv / hmax * 100)) : 3)+'%"></i>'; }
    h += '<div class="insg"><div class="card"><div class="ch"><h3>Geräte</h3></div><div class="cb">'+(list(ins.devices) || '<p class="sub" style="margin:0">–</p>')+'</div></div>'
      + '<div class="card"><div class="ch"><h3>Quellen</h3><p>utm_source, Anzeige oder Website</p></div><div class="cb">'+(list(ins.sources) || '<p class="sub" style="margin:0">–</p>')+'</div></div>'
      + '<div class="card"><div class="ch"><h3>Tageszeit</h3><p>Aufrufe pro Stunde</p></div><div class="cb"><div class="hrs">'+hrs+'</div><div class="hrl"><span>0</span><span>6</span><span>12</span><span>18</span><span>23 Uhr</span></div></div></div></div>';
  }
  return h;
}

/* ---------- Eigene Besuche: aus der Auswertung nehmen und zurückholen (supabase/eigene-besuche.sql) ---------- */
function ownDemo(f){
  if(f._ownDemo) return f._ownDemo; var out = [], src = ['direkt', 'direkt', 'facebook', 'google', 'meta'], n = f.pages.length;
  for(var i = 0; i < 18; i++) out.push({sid:'d' + i, at:Date.now() - (i * i * .9 + i) * 36e5, secs:(i * 47) % 380 + 4, dev:i % 3 ? 'Handy' : 'Desktop', src:src[i % 5], pages:i * 3 % n + 1, lead:i % 7 === 4, own:i === 3});
  return (f._ownDemo = out);
}
function ownVisitsModal(f){
  var L = {days:7, list:null, err:'', pick:{}, busy:false, changed:false}, root;
  var demo = !REMOTE || !sb || f.demo;
  var load = function(){
    var d = L.days; L.err = '';
    if(demo){ L.list = ownDemo(f).filter(function(v){ return v.at > Date.now() - d * 864e5; }); draw(); return; }
    sb.rpc('funnel_visits', {p_funnel:f.id, p_days:d}).then(function(r){
      if(!document.body.contains(root) || d !== L.days) return;
      if(r.error) L.err = /funnel_visits/.test(r.error.message || '') ? 'Dafür einmal <b>supabase/eigene-besuche.sql</b> in Supabase ausführen.' : 'Besuche konnten nicht geladen werden: ' + esc(r.error.message || ''); else L.list = r.data || [];
      draw();
    });
  };
  var day = function(t){ var k = dayKey(t); return k === dayKey(Date.now()) ? 'Heute' : k === dayKey(Date.now() - 864e5) ? 'Gestern' : new Date(t).toLocaleDateString('de-DE', {weekday:'short', day:'2-digit', month:'2-digit'}); };
  var draw = function(){
    var el = root.querySelector('#owl'); if(!el) return; var top = el.scrollTop;
    if(L.err) el.innerHTML = '<div class="callout">'+I('info')+'<div>'+L.err+'</div></div>';
    else if(!L.list) el.innerHTML = '<p class="hint">Besuche werden geladen …</p>';
    else if(!L.list.length) el.innerHTML = '<p class="hint">Keine Besuche in diesem Zeitraum.</p>';
    else {
      var last = '', h = '';
      L.list.forEach(function(v){
        var k = day(v.at); if(k !== last){ last = k; h += '<div class="owd">'+esc(k)+'</div>'; }
        var info = '<span class="owt">'+new Date(v.at).toLocaleTimeString('de-DE', {hour:'2-digit', minute:'2-digit'})+'</span><span class="owm"><b>'+esc([v.dev, srcName(srcGroup(v.src))].filter(Boolean).join(' · '))+'</b><span>'+v.pages+(v.pages === 1 ? ' Seite' : ' Seiten')+' · '+fmtSecs(v.secs)+'</span></span>'+(v.lead ? '<span class="tag">Anfrage</span>' : '');
        h += v.own ? '<div class="owr off"><i></i>'+info+'<button type="button" class="btn ghost sm" data-ow="'+esc(v.sid)+'">Wieder zählen</button></div>'
          : '<label class="owr"><input type="checkbox" value="'+esc(v.sid)+'"'+(L.pick[v.sid] ? ' checked' : '')+'>'+info+'</label>';
      });
      el.innerHTML = h;
    }
    el.scrollTop = top; foot();
  };
  var foot = function(){
    var n = Object.keys(L.pick).length, b = root.querySelector('[data-owgo]'); b.disabled = !n || L.busy; b.textContent = n ? n + (n === 1 ? ' Besuch' : ' Besuche') + ' ausblenden' : 'Ausblenden';
  };
  var set = function(sids, own){
    if(L.busy || !sids.length) return; L.busy = true; foot();
    (demo ? Promise.resolve({}) : sb.rpc('set_visits_own', {p_funnel:f.id, p_sids:sids, p_own:own})).then(function(r){
      L.busy = false; if(r.error){ toast('Konnte nicht gespeichert werden: ' + (r.error.message || '')); foot(); return; }
      L.list.forEach(function(v){ if(sids.indexOf(v.sid) >= 0) v.own = own; }); L.pick = {}; L.changed = true; draw();
      toast(own ? (sids.length === 1 ? 'Besuch ausgeblendet' : sids.length + ' Besuche ausgeblendet') : 'Besuch zählt wieder', own ? 'Rückgängig' : null, own ? function(){ set(sids, false); if(!document.body.contains(root)) done(); } : null);
    });
  };
  var done = function(){ refreshStats().then(function(){ render(); }, function(){ render(); }); };
  var cur = null; try{ cur = localStorage.getItem('tt-own'); }catch(e){}
  modal({title:'Eigene Besuche', sub:'Nimm Besuche von dir, deinem Team oder dem Kunden aus der Auswertung. Es wird nichts gelöscht.', size:'mid',
    body:'<label class="tgl"><span>Dieses Gerät nicht mitzählen</span><input type="checkbox" id="owdev"'+(cur === '1' ? ' checked' : '')+'><span class="sw"></span></label>'
      + '<div class="share testl owlk"><div class="sqt"><b>'+I('link',13)+'Link für andere Geräte</b><span>Einmal auf dem Gerät öffnen, zum Beispiel beim Kunden. Ab dann zählen dessen Besuche nicht mehr, Anfragen kommen weiter an.</span></div><button type="button" class="btn sm" data-owcopy>'+I('copy',13)+'Kopieren</button></div>'
      + '<div class="owh"><h3>Bisherige Besuche</h3><div class="seg" role="group" aria-label="Zeitraum">'+[[1,'24 Std.'],[7,'7 Tage'],[30,'30 Tage']].map(function(x){ return '<button type="button" data-owd="'+x[0]+'" class="'+(x[0] === L.days ? 'on' : '')+'" aria-pressed="'+(x[0] === L.days)+'">'+x[1]+'</button>'; }).join('')+'</div></div><div class="owl" id="owl"></div>',
    foot:'<button class="btn" data-close>Fertig</button><button class="btn pri" data-owgo disabled>Ausblenden</button>',
    onClose:function(){ if(L.changed) done(); },
    onOpen:function(el){
      root = el; draw(); load();
      el.addEventListener('change', function(e){ var t = e.target;
        if(t.id === 'owdev'){ try{ localStorage.setItem('tt-own', t.checked ? '1' : '0'); }catch(x){} toast(t.checked ? 'Dieses Gerät wird nicht mehr mitgezählt' : 'Dieses Gerät wird wieder mitgezählt'); return; }
        if(t.closest('#owl')){ if(t.checked) L.pick[t.value] = 1; else delete L.pick[t.value]; foot(); } });
      el.addEventListener('click', function(e){
        var d = e.target.closest('[data-owd]'), b = e.target.closest('[data-ow]');
        if(d){ L.days = +d.getAttribute('data-owd'); L.pick = {}; L.list = null; $$('[data-owd]').forEach(function(x){ var on = x === d; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); draw(); load(); }
        else if(b) set([b.getAttribute('data-ow')], false);
        else if(e.target.closest('[data-owgo]')) set(Object.keys(L.pick), true);
        else if(e.target.closest('[data-owcopy]')) copyText(ownUrl(f), 'Link kopiert. Einmal auf dem anderen Gerät öffnen.');
      });
    }});
}

/* ---------- Smart Analytics: Verlauf pro Seite mit Miniaturen, Seitendetails und Empfehlungen ----------
   Daten aus funnel_flow (supabase/smart-analytics.sql). Ohne die Datei: Erreicht, Absprung und Zeit aus funnel_insights.
   Im Demo-Modus erzeugt flowDemo gleichbleibende Beispielzahlen. */
var SA_DEV = [['', 'Alle Geräte'], ['Handy', 'Handy'], ['Desktop', 'Desktop']];
function saKey(){ return rgOf().key + '|' + (S.asrc || '') + '|' + (S.adev || ''); }
function loadFlow(f){
  if(!REMOTE || !sb || f.demo) return;
  var k = saKey(); f._flow = f._flow || {}; var c = f._flow[k];
  if(c && (c.loading || Date.now() - c.at < 60000)) return;
  f._flow[k] = {loading:true, at:Date.now(), data:c && c.data};
  var args = {p_funnel:f.id, p_from:rgOf().a, p_to:rgOf().b}; if(S.asrc) args.p_source = S.asrc; if(S.adev) args.p_device = S.adev;
  sb.rpc('funnel_flow', args).then(function(r){
    f._flow[k] = r.error ? {missing:true, at:Date.now()} : {data:r.data || {}, at:Date.now()};
    if(S.view === 'analytics' && S.afid === f.id && S.amode === 'smart') render();
  });
}
/* Gleichbleibende Beispielzahlen für Demo-Funnels (gleicher Funnel, gleiche Zahlen) */
function flowDemo(f, dev, share){
  dev = dev == null ? (S.adev || '') : dev;
  var seed = 0, rg = rgOf(); (String(f.id) + (rg.k === '30' ? '' : rg.key)).split('').forEach(function(ch){ seed = (seed * 31 + ch.charCodeAt(0)) >>> 0; });
  var rnd = function(){ seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  var days = rg.n, dv = (dev === 'Handy' ? .72 : dev === 'Desktop' ? .28 : 1) * (share == null ? 1 : share);
  var vis = f.pages.filter(function(p){ return !p.hidden; }), n = Math.round((days * 38 + rnd() * 20) * dv), cur = n;
  var d = {days:days, sessions:n, reach:{}, exits:{}, secs:{}, trans:[], focus:{}, errors:{}, quit:{}, picks:[], devices:{}, demo:true};
  vis.forEach(function(p, i){
    var forms = p.blocks.filter(function(b){ return b.type === 'input'; });
    d.reach[p.id] = cur; d.secs[p.id] = Math.round(6 + rnd() * 14 + forms.length * 9);
    var drop = i === vis.length - 1 ? 0 : (forms.length ? .3 + rnd() * .2 : .06 + rnd() * .16);
    if(i === 0) drop = .22 + rnd() * .1;
    var ex = Math.round(cur * drop); d.exits[p.id] = ex;
    if(i > 0) d.trans.push({f:p.id, t:vis[i - 1].id, n:Math.round(cur * (forms.length ? .14 : .04 + rnd() * .05))});
    if(i > 0) d.trans.push({f:vis[i - 1].id, t:p.id, n:cur});
    forms.forEach(function(b, j){ var fo = Math.round(cur * (.9 - j * .08)); d.focus[b.id] = fo;
      var ip = (b.props || {}).inputType; if(ip === 'tel' || ip === 'email') d.errors[b.id] = Math.round(fo * (ip === 'tel' ? .17 : .06));
      d.quit[b.id] = Math.round(ex * (ip === 'tel' ? .55 : .45 / forms.length)); });
    p.blocks.forEach(function(b){ var o = (b.props || {}).options; if(!o || !o.length || b.type === 'input') return;
      var left = cur - ex; o.slice(0, 8).forEach(function(op, k){ var sh = Math.max(.04, (o.length - k) / (o.length * (o.length + 1) / 2) + (rnd() - .5) * .08), cnt = Math.round(left * sh);
        d.picks.push({k:b.id + '=' + op.id, n:cnt, l:Math.round(cnt * (.06 + rnd() * .22))}); }); });
    cur = Math.max(0, cur - ex);
  });
  d.leads = cur; d.starts = Math.round(n * .74);
  d.devices = {Handy:{n:Math.round(n * .72), l:Math.round(cur * .58)}, Desktop:{n:Math.round(n * .28), l:Math.round(cur * .42)}};
  return d;
}
/* Daten für die gewählten Filter: echt, Ersatz aus funnel_insights oder Demo */
function flowData(f){
  if(f.demo || !REMOTE) return {data:flowDemo(f)};
  loadFlow(f); var c = (f._flow || {})[saKey()];
  if(c && c.data) return {data:c.data, loading:c.loading};
  if(c && c.missing){ var ig = insGet(f, ''), ins = ig.data; if(ig.err) return {err:ig.err}; return {fallback:true, data:ins ? { sessions:ins.sessions, starts:ins.starts, leads:ins.leads, reach:ins.reach, exits:ins.exits, secs:ins.secs} : null, loading:!ins}; }
  return {loading:true, data:null};
}
function saPct(a, b, dig){ if(!b) return '–'; var v = a / b * 100; return (dig ? v.toFixed(dig).replace('.', ',') : Math.round(v)) + ' %'; }
function saTxt(s){ return FP.stripInk(String(s || '')).replace(/\*\*|==|__/g, '').replace(/<[^>]+>/g, '').trim(); }
/* Seitenmodell: Reichweite, Absprung, Zeit, Zurückklicks, Felder und Antworten je sichtbarer Seite */
function flowModel(f, d){
  var vis = [], order = {}; f.pages.forEach(function(p, i){ if(!p.hidden){ order[p.id] = vis.length; vis.push({p:p, idx:i}); } });
  var reach = d.reach || {}, exits = d.exits || {}, secs = d.secs || {}, base = +d.sessions || (vis[0] ? +reach[vis[0].p.id] || 0 : 0);
  var back = {}, outs = {}; (d.trans || []).forEach(function(t){ if(order[t.f] == null) return; (outs[t.f] = outs[t.f] || []).push(t); if(order[t.t] != null && order[t.t] < order[t.f]) back[t.f] = (back[t.f] || 0) + (+t.n || 0); });
  var picks = {}; (d.picks || []).forEach(function(x){ var i = String(x.k).indexOf('='); if(i < 0) return; var b = x.k.slice(0, i); (picks[b] = picks[b] || {})[x.k.slice(i + 1)] = {n:+x.n || 0, l:+x.l || 0}; });
  var steps = vis.map(function(v, k){
    var p = v.p, r = +reach[p.id] || 0, e = +exits[p.id] || 0;
    var fields = p.blocks.filter(function(b){ return b.type === 'input'; }).map(function(b){ var pr = b.props || {};
      return {b:b, name:saTxt(pr.label || pr.placeholder || 'Feld'), req:!!pr.required, focus:+(d.focus || {})[b.id] || 0, err:+(d.errors || {})[b.id] || 0, quit:+(d.quit || {})[b.id] || 0}; });
    var choices = p.blocks.filter(function(b){ var o = (b.props || {}).options; return o && o.length && b.type !== 'input'; }).map(function(b){ var pr = b.props || {}, pk = picks[b.id] || {}, tot = 0;
      var opts = pr.options.map(function(o){ var x = pk[o.id] || {n:0, l:0}; tot += x.n; return {o:o, name:saTxt(o.label || o.title || o.id), n:x.n, l:x.l}; });
      return {b:b, q:saTxt(pr.question || pr.label || pr.title || 'Auswahl'), opts:opts, tot:tot}; });
    return {k:k, p:p, idx:v.idx, name:p.name || ('Seite ' + (k + 1)), r:r, e:e, share:base ? r / base : 0, rate:r ? e / r : 0, secs:secs[p.id], back:back[p.id] || 0, backRate:r ? (back[p.id] || 0) / r : 0, outs:outs[p.id] || [], fields:fields, choices:choices};
  });
  var worst = null; steps.forEach(function(s){ if(s.e && s.k < steps.length - 1 && (!worst || s.e > worst.e)) worst = s; });
  return {steps:steps, base:base, leads:+d.leads || 0, starts:+d.starts || 0, worst:worst, devices:d.devices || {}, order:order};
}
/* Empfehlungen: aus den Zahlen abgeleitet, nach verlorenen Besuchern sortiert. lvl: hi (dringend), mid, ok (läuft gut), info */
function flowTips(f, m, d, fallback){
  var T = [], N = 20, conv = m.base ? m.leads / m.base : 0;
  var add = function(lvl, s, title, text, act, w){ T.push({lvl:lvl, s:s, title:title, text:text, act:act, w:w || 0}); };
  if(m.base < 30) add('info', null, 'Noch wenig Besuche', 'Mit ' + fmtNum(m.base) + ' Besuchen im Zeitraum sind die Muster noch wackelig. Belastbar wird es ab etwa 100 Besuchen.', 'Zeitraum vergrößern oder abwarten.', 0);
  var first = m.steps[0];
  if(first && first.r >= N && first.rate >= .35) add('hi', first, 'Die erste Seite verliert ' + saPct(first.e, first.r) + ' der Besucher', 'Wer gar nicht erst startet, hat meist nicht sofort verstanden, was er bekommt und wie lange es dauert.', 'Überschrift mit konkretem Nutzen, ein starkes Bild und ein klarer Start-Button wie „In 60 Sekunden zum Preis“.', first.e * 1.2);
  m.steps.forEach(function(s){
    if(s.k === 0 || s.k === m.steps.length - 1 || s.r < N) return;
    var hasForm = s.fields.length > 0, big = s.choices.some(function(c){ return c.opts.length > 6; });
    if(s.rate >= .25){
      var why = hasForm ? 'Auf Formularseiten springen viele ab, wenn zu viel verlangt wird oder unklar ist, was danach passiert.' : big ? 'Viele Auswahlmöglichkeiten auf einmal machen die Entscheidung schwer.' : (s.secs > 40 ? 'Die Seite dauert lange. Das deutet auf zu viel Text oder eine schwierige Frage hin.' : 'Hier geht überdurchschnittlich viel verloren.');
      var act = hasForm ? 'Nur Pflichtfelder abfragen, die du wirklich brauchst, und kurz sagen, was als Nächstes passiert („Wir melden uns innerhalb von 24 h, unverbindlich“).' : big ? 'Auf die 4 bis 6 häufigsten Antworten kürzen oder in zwei Fragen aufteilen.' : 'Text kürzen, die Frage einfacher stellen oder ein Bild als Orientierung ergänzen.';
      add(s === m.worst || s.rate >= .4 ? 'hi' : 'mid', s, saTxt(s.name) + ': ' + saPct(s.e, s.r) + ' springen hier ab', why, act, s.e);
    }
    if(s.backRate >= .12 && s.back >= 5) add('mid', s, 'Viele klicken auf „' + saTxt(s.name) + '“ zurück', saPct(s.back, s.r) + ' gehen von hier einen Schritt zurück. Das ist ein Zeichen von Unsicherheit, oft beim Preis oder bei einer unklaren Frage.', 'Erkläre, wie der Preis zustande kommt, oder zeige die bisherige Auswahl als Zusammenfassung an.', s.back * .6);
  });
  m.steps.forEach(function(s){
    s.fields.forEach(function(x){
      if(x.focus >= 10 && x.err / x.focus >= .1) add('mid', s, 'Feld „' + x.name + '“ wird oft abgelehnt', saPct(x.err, x.focus) + ' der Besucher bekommen hier eine Fehlermeldung. Das frustriert kurz vor dem Ziel.', (x.b.props || {}).inputType === 'tel' ? 'Telefonformat locker prüfen, Beispiel als Platzhalter zeigen („0171 1234567“) oder das Feld optional machen.' : 'Platzhalter mit Beispiel ergänzen und die Fehlermeldung freundlich und konkret formulieren.', x.err);
      if(s.e >= 8 && x.quit / s.e >= .3) add('hi', s, 'Abbruch meist am Feld „' + x.name + '“', saPct(x.quit, s.e) + ' der Abbrüche auf dieser Seite passieren direkt an diesem Feld.', x.req ? 'Mach das Feld optional oder sag in einem Satz, wofür du es brauchst.' : 'Rück das Feld ans Ende oder lass es weg, wenn du es nicht zwingend brauchst.', x.quit * 1.1);
    });
    s.choices.forEach(function(c){
      if(c.tot < 30) return;
      var cr = c.opts.reduce(function(a, o){ return a + o.l; }, 0) / c.tot;
      c.opts.forEach(function(o){
        if(o.n < 15 || !cr) return;
        var q = o.l / o.n;
        if(q < cr * .5) add('mid', s, 'Wer „' + o.name + '“ wählt, fragt selten an', 'Nur ' + saPct(o.l, o.n) + ' von ihnen senden eine Anfrage, im Schnitt sind es ' + saPct(cr * 100, 100) + '. Vielleicht passt das Folgende nicht zu ihrer Erwartung.', 'Prüfe die Seite nach dieser Antwort: eigener Hinweis, angepasster Preis oder eine passende Folgefrage.', o.n * (cr - q));
        else if(q > cr * 1.6 && o.n >= 20) add('ok', s, '„' + o.name + '“ bringt die meisten Anfragen', saPct(o.l, o.n) + ' Abschlussquote, deutlich über dem Schnitt von ' + saPct(cr * 100, 100) + '.', 'Diese Variante in Anzeigen und auf der ersten Seite stärker zeigen.', 0);
      });
    });
  });
  var dv = m.devices, H = dv.Handy, D = dv.Desktop;
  if(!S.adev && H && D && H.n >= 30 && D.n >= 30){ var qh = H.l / H.n, qd = D.l / D.n;
    if(qd && qh < qd * .6) add('hi', null, 'Auf dem Handy deutlich schwächer', 'Handy ' + saPct(H.l, H.n, 1) + ' gegenüber Desktop ' + saPct(D.l, D.n, 1) + ' Abschlussquote. Meist liegt es an der Darstellung, nicht am Inhalt.', 'Funnel auf dem Handy durchklicken (Testlink): Buttons erreichbar, Bilder nicht zu groß, Formular ohne Zoomen bedienbar.', H.n * (qd - qh));
  }
  if(m.base >= 50 && conv >= .08) add('ok', null, 'Starke Abschlussquote', saPct(m.leads, m.base, 1) + ' der Besucher senden eine Anfrage. Für Funnels dieser Art ist das ein guter Wert.', 'Mehr Besucher hineinschicken lohnt sich: Anzeigenbudget testweise erhöhen.', 0);
  if(fallback) add('info', null, 'Feld- und Antwortauswertung noch nicht aktiv', 'Bisher sind nur Erreicht, Absprung und Zeit pro Seite verfügbar.', isAdmin() ? 'Einmal supabase/smart-analytics.sql in Supabase ausführen. Ab dann wird mitgezählt.' : 'Wird bald freigeschaltet.', 0);
  var rank = {hi:0, mid:1, ok:2, info:3};
  return T.sort(function(a, b){ return rank[a.lvl] - rank[b.lvl] || b.w - a.w; }).slice(0, 8);
}
function saMini(f, s, big){ return '<div class="sa-th'+(big ? ' big' : '')+'" aria-hidden="true">'+mini(f, s.idx)+'</div>'; }
function smartHtml(f){
  var fd = flowData(f), d = fd.data, h = '<div class="sa'+(S._saK === f.id + saKey() ? '' : ' sa-in')+'">';
  S._saK = f.id + saKey();
  var seg = function(list, cur, a){ return '<div class="seg" role="group">' + list.map(function(x){ return '<button class="'+(String(cur || '') === String(x[0]) ? 'on' : '')+'" data-a="'+a+'" data-v="'+x[0]+'" aria-pressed="'+(String(cur || '') === String(x[0]))+'">'+x[1]+'</button>'; }).join('') + '</div>'; };
  h += '<div class="sa-bar">'+seg(SA_DEV, S.adev || '', 'saDev')
    + (S.asrc ? '<span class="sa-chip">'+I('sliders', 13)+'Nur '+esc(srcName(S.asrc))+'<button data-a="asrc" data-v="" aria-label="Quellenfilter entfernen">'+I('x', 12)+'</button></span>' : '')
    + '<span class="sp"></span>'+(fd.loading && d ? '<span class="sa-upd">Aktualisiere …</span>' : '')+(d && d.demo ? '<span class="demo-note">'+I('info', 13)+'Beispielzahlen</span>' : '')+'</div>';
  if(fd.err) return h + rgErr(fd.err) + '</div>';
  if(!d) return h + '<div class="sa-skel"><i></i><i></i><i></i><i></i></div></div>';
  var m = flowModel(f, d), tips = flowTips(f, m, d, fd.fallback);
  if(!m.base) return h + '<div class="card sa-empty">'+I('sparkles', 22)+'<h3>Noch keine Besuche im Zeitraum</h3><p>Sobald Besucher den Live-Funnel öffnen, erscheint hier der Verlauf Seite für Seite.</p></div></div>';
  /* Kennzahlen */
  var tile = function(l, v, s){ return '<div class="sa-k"><span>'+l+'</span><b>'+v+'</b><em>'+s+'</em></div>'; };
  h += '<div class="sa-ks">'+tile('Besuche', fmtNum(m.base), rgOf().n > 1 ? rgOf().n+' Tage' : 'an diesem Tag')
    + tile('Gestartet', saPct(m.starts, m.base), fmtNum(m.starts)+' Besucher')
    + tile('Anfragen', fmtNum(m.leads), saPct(m.leads, m.base, 1)+' Abschlussquote')
    + tile('Größter Verlust', m.worst ? esc(saTxt(m.worst.name)) : '–', m.worst ? fmtNum(m.worst.e)+' Besucher springen ab' : 'kein Ausreißer')+'</div>';
  /* Verlauf */
  var sel = m.steps.filter(function(s){ return s.p.id === S.apg; })[0] || m.worst || m.steps[0];
  h += '<div class="card sa-flow"><div class="ch"><h3>Verlauf</h3><p>Wie viele Besucher jede Seite erreichen. Seite anklicken für Details.</p></div><div class="sa-track">';
  m.steps.forEach(function(s, i){
    var last = i === m.steps.length - 1, lvl = last ? '' : s.rate >= .4 ? 'hi' : s.rate >= .25 ? 'mid' : '';
    h += (i ? '<div class="sa-arr" aria-hidden="true">'+I('down', 14)+'</div>' : '')
      + '<div class="sa-step'+(s === sel ? ' on' : '')+(s === m.worst ? ' worst' : '')+'" role="button" tabindex="0" data-a="saPg" data-id="'+esc(s.p.id)+'" style="--i:'+i+'" aria-pressed="'+(s === sel)+'" aria-label="Seite '+(i + 1)+': '+esc(saTxt(s.name))+', '+saPct(s.r, m.base)+' erreichen sie">'
      + saMini(f, s)
      + '<span class="sa-n">Seite '+(i + 1)+(s === m.worst ? '<i class="sa-flag">Größter Verlust</i>' : '')+'</span><span class="sa-nm">'+esc(saTxt(s.name))+'</span>'
      + '<span class="sa-pc">'+saPct(s.r, m.base)+'</span><span class="sa-sub">'+fmtNum(s.r)+' erreichen diese Seite</span>'
      + '<span class="sa-bar2"><i style="transform:scaleX('+Math.min(1, s.share).toFixed(3)+')"></i></span>'
      + '<span class="sa-meta">'+(last ? '<span class="sa-pill ok">'+I('check', 11)+'Ziel</span>' : '<span class="sa-pill '+lvl+'">'+saPct(s.e, s.r)+' springen ab</span>')
      + (s.secs != null ? '<span>'+I('history', 12)+fmtSecs(s.secs)+'</span>' : '')+(s.back ? '<span>'+I('undo', 12)+saPct(s.back, s.r)+' zurück</span>' : '')+'</span></div>';
  });
  h += '</div></div>';
  /* Seitendetails und Empfehlungen */
  h += '<div class="sa-grid"><div class="card sa-det"><div class="ch"><h3>'+esc(saTxt(sel.name))+'</h3><p>Seite '+(sel.k + 1)+' von '+m.steps.length+'</p></div><div class="cb"><div class="sa-dw">'+saMini(f, sel, true)+'<div class="sa-dm">';
  h += '<div class="sa-ds">'+[['Erreicht', fmtNum(sel.r), saPct(sel.r, m.base)+' aller Besuche'], ['Abgesprungen', fmtNum(sel.e), saPct(sel.e, sel.r)+' dieser Seite'], ['Zeit auf der Seite', sel.secs != null ? fmtSecs(sel.secs) : '–', 'Median'], ['Zurückgeklickt', fmtNum(sel.back), saPct(sel.back, sel.r)]].map(function(x){ return '<div><span>'+x[0]+'</span><b>'+x[1]+'</b><em>'+x[2]+'</em></div>'; }).join('')+'</div>';
  if(sel.fields.length){
    var ex = Math.max(1, sel.e);
    h += '<div class="sa-sec"><h4>'+I('pen', 14)+'Formularfelder</h4><table class="sa-t"><thead><tr><th>Feld</th><th class="r">Angetippt</th><th class="r">Abgelehnt</th><th>Letztes Feld vor Abbruch</th></tr></thead><tbody>'
      + sel.fields.map(function(x){ var q = x.quit / ex; return '<tr><td>'+esc(x.name)+(x.req ? '<span class="sa-req">Pflicht</span>' : '')+'</td><td class="r">'+fmtNum(x.focus)+'</td><td class="r'+(x.focus && x.err / x.focus >= .1 ? ' bad' : '')+'">'+fmtNum(x.err)+'</td><td><span class="sa-mb'+(q >= .3 ? ' hi' : '')+'"><i style="transform:scaleX('+Math.min(1, q).toFixed(3)+')"></i></span><span class="sa-mv">'+(sel.e ? saPct(x.quit, sel.e) : '–')+'</span></td></tr>'; }).join('')
      + '</tbody></table></div>';
  }
  sel.choices.forEach(function(c){
    var cr = c.tot ? c.opts.reduce(function(a, o){ return a + o.l; }, 0) / c.tot : 0, mx = Math.max.apply(null, c.opts.map(function(o){ return o.n; }).concat([1]));
    h += '<div class="sa-sec"><h4>'+I('choice', 14)+esc(c.q)+'</h4>'+(c.tot ? '<div class="sa-ans">'+c.opts.map(function(o){ var q = o.n ? o.l / o.n : 0, tag = o.n >= 15 && cr ? (q > cr * 1.6 ? '<span class="sa-pill ok">stark</span>' : q < cr * .5 ? '<span class="sa-pill mid">schwach</span>' : '') : '';
        return '<div class="sa-a"><span class="sa-al"><span class="sa-at" title="'+esc(o.name)+'">'+esc(o.name)+'</span>'+tag+'</span><span class="sa-mb n"><i style="transform:scaleX('+(o.n / mx).toFixed(3)+')"></i></span><span class="sa-av">'+saPct(o.n, c.tot)+'</span><span class="sa-ac" title="Davon senden eine Anfrage">'+(o.n ? saPct(o.l, o.n) : '–')+'</span></div>'; }).join('')
      + '<div class="sa-al2"><span></span><span></span><span>gewählt</span><span>fragen an</span></div></div>' : '<p class="sub">'+(fd.fallback ? 'Wird gezählt, sobald Smart Analytics freigeschaltet ist.' : 'Im Zeitraum noch nicht gewählt.')+'</p>')+'</div>';
  });
  if(sel.outs.length){
    var tot = sel.outs.reduce(function(a, t){ return a + (+t.n || 0); }, 0) || 1;
    h += '<div class="sa-sec"><h4>'+I('split', 14)+'Wohin es danach geht</h4><div class="sa-outs">'+sel.outs.slice().sort(function(a, b){ return b.n - a.n; }).slice(0, 5).map(function(t){ var to = m.steps[m.order[t.t]], bk = to && to.k < sel.k;
      return '<div><span>'+(bk ? I('undo', 12) : I('right', 12))+esc(to ? saTxt(to.name) : 'Andere Seite')+(bk ? ' <em>zurück</em>' : '')+'</span><b>'+saPct(t.n, tot)+'</b></div>'; }).join('')+'</div></div>';
  }
  h += '</div></div></div></div>';
  h += '<div class="card sa-tips"><div class="ch">'+I('sparkles', 16)+'<h3>Empfehlungen</h3></div><div class="cb">'
    + (tips.length ? tips.map(function(t){ return '<div class="sa-tip '+t.lvl+'"'+(t.s ? ' data-a="saPg" data-id="'+esc(t.s.p.id)+'" role="button" tabindex="0"' : '')+'><span class="sa-dot"></span><div><b>'+esc(t.title)+'</b><p>'+esc(t.text)+'</p><p class="sa-do">'+I('zap', 12)+esc(t.act)+'</p></div></div>'; }).join('')
      : '<p class="sub" style="margin:0">Keine Auffälligkeiten. Der Funnel läuft gleichmäßig.</p>')
    + '</div></div></div>';
  return h + '</div>';
}

/* ---------- views: settings ---------- */
/* Startseite taptell.de: Variante A (zentriert) oder B (Headline links, Grafik rechts).
   Gespeichert in app_settings.landing; die Edge-Funktion api/home.js liefert unter taptell.de/ die gewählte Variante aus. */
function landingCard(){
  var cur = db.landing === 'b' ? 'b' : 'a', base = (CONFIG && CONFIG.publicUrl) || 'https://taptell.de';
  var opt = function(k, t, d, file){ return '<button class="mode'+(cur===k?' on':'')+'" data-a="landing" data-v="'+k+'" aria-pressed="'+(cur===k)+'"><b>'+t+(cur===k?' · aktiv':'')+'</b><span>'+d+'</span></button>'; };
  return '<div class="card"><div class="ch">'+I('globe')+'<h3>Startseite taptell.de</h3></div><div class="cb"><p class="hint" style="margin:0 0 12px">Welche Variante Besucher unter taptell.de sehen. Die Umstellung ist nach spätestens einer Minute live.</p>'
    + '<div class="modes" style="grid-template-columns:repeat(2,minmax(0,1fr))">'+opt('a','Variante A','Headline zentriert, Funnel-Handy darunter.')+opt('b','Variante B','Headline links, Funnel-Handy mit Karten rechts.')+'</div>'
    + '<div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><a class="btn sm" href="'+esc(base.replace(/\/$/, ''))+'/landing/index.html" target="_blank" rel="noopener">'+I('ext',13)+'Vorschau A</a><a class="btn sm" href="'+esc(base.replace(/\/$/, ''))+'/landing/index-b.html" target="_blank" rel="noopener">'+I('ext',13)+'Vorschau B</a></div></div></div>';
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
    + '<p class="hint" style="margin-top:-6px">Jeder exportierte Funnel sendet Leads als JSON per POST an diese URL – z. B. an Make, Zapier, n8n oder eine Supabase Edge Function.</p>'
    + '<div class="callout" style="margin-top:14px">'+I('info')+'<div>Leads aus dem Live-Funnel kommen über den Webhook in dein System. In diesem Dashboard landen Leads aus der Vorschau sowie importierte Daten.</div></div></div></div>';
  if(isAdmin()) h += accentCard();
  if(isAdmin()) h += landingCard();
  if(isAdmin()) h += errCard();
  h += '<div class="card"><div class="ch">'+I('images')+'<h3>Mediathek</h3></div><div class="cb"><button class="btn" data-a="manageMedia">Bilder verwalten</button></div></div>';
  h += listsCard();
  h += '<div class="card"><div class="ch">'+I('file')+'<h3>Daten exportieren</h3></div><div class="cb"><p class="hint" style="margin:0 0 12px">Komplettes Backup (Funnels, Kontakte, Brand-Kit) als JSON.</p><button class="btn" data-a="exportAll">'+I('copy')+'Backup kopieren</button></div></div>';
  h += '<div class="card"><div class="ch">'+I('upload')+'<h3>Daten importieren</h3></div><div class="cb"><textarea class="inp" id="impj" placeholder="Backup- oder Funnel-JSON hier einfügen …" style="min-height:80px;font-family:ui-monospace,monospace;font-size:var(--fs-12)"></textarea><div style="display:flex;gap:8px;margin-top:10px"><button class="btn" data-a="importJ">Importieren</button><span style="flex:1"></span><button class="btn danger" data-a="resetAll">'+I('refresh',14)+'Zurücksetzen</button></div></div></div>';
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

/* ---------- Tagesverlauf: Besuche eines Tages je Stunde ----------
   Daten aus funnel_day (supabase/tagesverlauf.sql). Ein Besuch zählt zu der Stunde, in der er begonnen hat. */
function dayCur(){ return rgOf().a; }
function dayDemo(f, k){
  var x = insDemo(f, S.asrc || ''), last = k === dayKey(Date.now()) ? new Date().getHours() : 23, w = RG_HW.map(function(v, h){ return h > last ? 0 : v || .01; }), V = rgSpread(x.sessions, w), T = rgSpread(x.starts, w), L = rgSpread(x.leads, w), d = {};
  V.forEach(function(v, h){ if(!v) return; var m = S.asrc ? v : Math.round(v * .7); d[h] = {v:v, s:Math.min(v, T[h]), l:Math.min(v, L[h]), src:{}}; d[h].src[S.asrc || 'meta'] = m; if(v - m) d[h].src.direkt = v - m; });
  return d;
}
function dayData(f, k){
  if(f.demo || !REMOTE || !sb) return {data:dayDemo(f, k)};
  var key = k + '|' + (S.asrc || ''), c; f._day = f._day || {}; c = f._day[key];
  if(c && (c.loading || k !== dayKey(Date.now()) || Date.now() - c.at < 60000)) return c;
  c = f._day[key] = {loading:true, data:c && c.data, at:Date.now()};
  var q = {p_funnel:f.id, p_day:k}; if(S.asrc) q.p_source = S.asrc;
  sb.rpc('funnel_day', q).then(function(r){ f._day[key] = r.error ? {err:r.error.code === 'PGRST202' || r.error.code === '42883' ? 'missing' : 'load', at:Date.now()} : {data:r.data || {}, at:Date.now()}; }, function(){ f._day[key] = {err:'load', at:Date.now()}; })
    .then(function(){ dayPaint(f); });
  return c;
}
function dayPaint(f){ var el = document.getElementById('dayres'); if(el && S.view === 'analytics' && S.afid === f.id) el.innerHTML = dayResult(f); }
function dayN(n, one, many){ return fmtNum(n) + ' ' + (n === 1 ? one : many); }
function daySum(d){ var t = {v:0, s:0, l:0, top:null, src:{}}; for(var h = 0; h < 24; h++){ var x = d[h]; if(!x) continue; t.v += +x.v || 0; t.s += +x.s || 0; t.l += +x.l || 0; if(t.top == null || +x.v > +d[t.top].v) t.top = h; Object.keys(x.src || {}).forEach(function(g){ t.src[g] = (t.src[g] || 0) + (+x.src[g] || 0); }); } return t; }
function dayResult(f){
  var k = dayCur(), c = dayData(f, k), d = c.data, fb = isFbF(f);
  if(c.err === 'missing') return '<p class="sub">'+(isAdmin() ? 'Für den Tagesverlauf einmal <b>supabase/tagesverlauf.sql</b> in Supabase ausführen.' : 'Der Tagesverlauf wird bald freigeschaltet.')+'</p>';
  if(c.err) return '<p class="sub">Die Zahlen konnten nicht geladen werden. <button class="btn sm" data-a="rgRetry">Erneut versuchen</button></p>';
  if(!d) return '<div class="dayc load"></div>';
  var t = daySum(d), today = k === dayKey(Date.now()), now = new Date().getHours(), mx = 1, h, sel = S.ahour != null && d[S.ahour] ? S.ahour : null;
  for(h = 0; h < 24; h++) mx = Math.max(mx, d[h] ? +d[h].v : 0);
  var x = sel == null ? t : d[sel], src = Object.keys(x.src || {}).sort(function(a, b){ return x.src[b] - x.src[a]; }).map(function(g){ return esc(srcName(g))+' '+fmtNum(x.src[g]); }).join(', ');
  var out = '<p class="dayt"><b>'+(sel == null ? (today ? 'Bis jetzt' : 'Ganzer Tag') : sel+' bis '+(sel + 1)+' Uhr')+'</b> '+(x.v ? dayN(x.v, 'Besuch', 'Besuche')+', '+fmtNum(x.s)+' gestartet, '+(fb ? dayN(x.l, 'Feedback', 'Feedbacks') : dayN(x.l, 'Anfrage', 'Anfragen'))+(src ? '<em>'+src+'</em>' : '') : 'Keine Besuche')+'</p><div class="dayc">';
  for(h = 0; h < 24; h++){
    var y = d[h], v = y ? +y.v : 0, l = y ? +y.l : 0, txt = h+' bis '+(h + 1)+' Uhr: '+dayN(v, 'Besuch', 'Besuche')+(l ? ', '+(fb ? dayN(l, 'Feedback', 'Feedbacks') : dayN(l, 'Anfrage', 'Anfragen')) : '');
    out += '<button class="dayh'+(sel === h ? ' on' : '')+(today && h > now ? ' fut' : '')+'" data-a="dayH" data-v="'+h+'"'+(v ? '' : ' disabled')+' aria-pressed="'+(sel === h)+'" aria-label="'+txt+'" title="'+txt+'"><span class="dayv">'+(v || '')+'</span><span class="dayb" style="--h:'+(v / mx).toFixed(3)+'">'+(l ? '<i style="height:'+(Math.min(1, l / v) * 100).toFixed(1)+'%"></i>' : '')+'</span><span class="dayx'+(h % 3 ? ' odd' : '')+'">'+h+'</span></button>';
  }
  return out + '</div>';
}
function dayHtml(f){
  return '<div class="card daycard"><div class="ch"><h3>Tagesverlauf</h3><p>Besuche je Stunde</p><span class="sp"></span><div class="legend"><span><i class="lv"></i>Besuche</span><span><i class="ll"></i>'+(isFbF(f) ? 'Feedbacks' : 'Anfragen')+'</span></div></div><div class="cb" id="dayres" aria-live="polite">'+dayResult(f)+'</div></div>';
}
/* ---------- Vergleich: zwei Zeiträume desselben Funnels, z. B. vor und nach einer Änderung ----------
   Daten aus funnel_period (supabase/vergleich.sql). Ein Besuch zählt zu dem Zeitraum, in dem er begonnen hat.
   Die Auswahl bleibt je Funnel im Browser gespeichert, damit man sie in ein paar Tagen nicht neu einstellen muss. */
var CMP_SPAN = [[0, 'Seit der Änderung'], [3, '3 Tage'], [7, '7 Tage'], [14, '14 Tage']], CMP_DAY = 864e5;
function cmpP2(n){ return (n < 10 ? '0' : '') + n; }
function cmpInp(t){ var d = new Date(t); return d.getFullYear()+'-'+cmpP2(d.getMonth() + 1)+'-'+cmpP2(d.getDate())+'T'+cmpP2(d.getHours())+':'+cmpP2(d.getMinutes()); }
function cmpMs(v){ return /^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(v || '') ? new Date(v).getTime() : NaN; }
function cmpNice(t){ var d = new Date(t); return cmpP2(d.getDate())+'.'+cmpP2(d.getMonth() + 1)+'., '+cmpP2(d.getHours())+':'+cmpP2(d.getMinutes()); }
function cmpLen(ms){ var h = Math.round(ms / 36e5), d = Math.floor(h / 24), r = h % 24; if(h < 1) return 'unter 1 Stunde'; return (d ? d+(d === 1 ? ' Tag' : ' Tage') : '')+(d && r ? ' ' : '')+(r ? r+' Std.' : ''); }
/* Bekannte Änderungen: Notizen und Veröffentlichungen. Kurz hintereinander Veröffentlichtes zählt als eine Änderung, die letzte gilt. */
function cmpMarks(f){
  var L = [];
  if(!isAdmin()) return L;
  var pubs = (f._pubs || []).slice(); if(f.published && f.published.at) pubs.push(+f.published.at);
  pubs.sort(function(a, b){ return b - a; }).forEach(function(t){ if(!L.length || L[L.length - 1].t - t > 2 * 36e5) L.push({t:t, n:'Veröffentlicht'}); });
  chLog(f).slice(0, 4).forEach(function(c){ L.push({t:cmpMs(c.d+'T'+(c.h || '00:00')), n:c.t}); });
  return L.filter(function(x){ return x.t > 0 && x.t < Date.now(); }).sort(function(a, b){ return b.t - a.t; }).slice(0, 5);
}
function cmpPubs(f){
  if(!REMOTE || !sb || f.demo || !isAdmin() || f._pubs) return;
  f._pubs = [];
  sb.from('funnel_versions').select('at').eq('funnel_id', f.id).eq('kind', 'publish').order('at', {ascending:false}).limit(8).then(function(r){
    f._pubs = (r.data || []).map(function(x){ return Date.parse(x.at); });
    if(f._pubs.length && S.view === 'analytics' && S.amode === 'cmp' && S.afid === f.id && !(document.activeElement && document.activeElement.closest && document.activeElement.closest('.cmp-set'))) render();
  });
}
function cmpState(f){
  S.cmp = S.cmp || {}; if(S.cmp[f.id]) return S.cmp[f.id];
  var c = null; try{ c = JSON.parse(localStorage.getItem('tt.cmp.' + f.id) || 'null'); }catch(e){}
  if(!c || !c.at){ var m = cmpMarks(f)[0], at = m ? m.t : Date.now() - 7 * CMP_DAY; c = {m:'chg', at:cmpInp(at), span:0}; }
  return (S.cmp[f.id] = c);
}
function cmpKeep(f){ try{ localStorage.setItem('tt.cmp.' + f.id, JSON.stringify(cmpState(f))); }catch(e){} }
/* Aus der Auswahl die beiden Zeiträume bilden. Davor ist immer genauso lang wie danach. */
function cmpRange(c, now){
  var a, b, at;
  if(c.m === 'free'){
    a = [cmpMs(c.a1), cmpMs(c.a2)]; b = [cmpMs(c.b1), Math.min(cmpMs(c.b2), now)];
    if([a[0], a[1], b[0], b[1]].some(isNaN)) return {err:'Wähle Anfang und Ende für beide Zeiträume.'};
    if(a[0] >= a[1] || b[0] >= b[1]) return {err:'Das Ende muss nach dem Anfang liegen, der Anfang in der Vergangenheit.'};
    if(a[1] - a[0] > 366 * CMP_DAY || b[1] - b[0] > 366 * CMP_DAY) return {err:'Ein Zeitraum kann höchstens ein Jahr lang sein.'};
    return {a:a, b:b, over:a[0] < b[1] && b[0] < a[1]};
  }
  at = cmpMs(c.at);
  if(isNaN(at)) return {err:'Wähle, wann du den Funnel geändert hast.'};
  if(at >= now) return {err:'Der Zeitpunkt liegt in der Zukunft.'};
  var end = c.span ? Math.min(now, at + c.span * CMP_DAY) : now, len = end - at;
  if(len > 366 * CMP_DAY) return {err:'Die Änderung liegt über ein Jahr zurück. Wähle einen festen Zeitraum.'};
  return {a:[at - len, at], b:[at, end], open:!!c.span && end - at < c.span * CMP_DAY};
}
function cmpDemo(f, r, after){
  var seed = 7; (f.id + (after ? 'b' : 'a')).split('').forEach(function(ch){ seed = (seed * 31 + ch.charCodeAt(0)) >>> 0; });
  var rnd = function(){ seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  var dv = S.adev === 'Handy' ? .72 : S.adev === 'Desktop' ? .28 : 1, n = Math.round((r[1] - r[0]) / CMP_DAY * (36 + rnd() * 6) * dv), d = {sessions:n, starts:Math.round(n * (after ? .48 : .36)), reach:{}, demo:true};
  var vis = f.pages.filter(function(p){ return !p.hidden; }), cur = n;
  vis.forEach(function(p, i){ if(i === 1) cur = d.starts; else if(i) cur = Math.round(cur * (after ? .87 : .84)); d.reach[p.id] = cur; });
  d.leads = Math.min(cur, Math.round(d.starts * (after ? .2 : .15)));
  return d;
}
/* Laufende Zeiträume enden „jetzt“: auf volle 5 Minuten gerundet, sonst würde jedes Zeichnen neu laden. */
function cmpNow(){ return Math.ceil(Date.now() / 3e5) * 3e5; }
function cmpData(f, r){
  if(f.demo || !REMOTE || !sb) return {a:cmpDemo(f, r.a, false), b:cmpDemo(f, r.b, true)};
  var k = [r.a, r.b, S.asrc || '', S.adev || ''].join('|'); f._cmp = f._cmp || {};
  var c = f._cmp[k]; if(c) return c;
  c = f._cmp[k] = {loading:true};
  var get = function(x){ var q = {p_funnel:f.id, p_from:new Date(x[0]).toISOString(), p_to:new Date(x[1]).toISOString()}; if(S.asrc) q.p_source = S.asrc; if(S.adev) q.p_device = S.adev; return sb.rpc('funnel_period', q); };
  Promise.all([get(r.a), get(r.b)]).then(function(x){
    var e = x[0].error || x[1].error;
    f._cmp[k] = e ? {err:e.code === 'PGRST202' || e.code === '42883' ? 'missing' : 'load'} : {a:x[0].data || {}, b:x[1].data || {}};
  }, function(){ f._cmp[k] = {err:'load'}; }).then(function(){ cmpPaint(f); });
  return c;
}
function cmpPaint(f){ var el = document.getElementById('cmpres'); if(el && S.view === 'analytics' && S.amode === 'cmp' && S.afid === f.id) el.innerHTML = cmpResult(f); }
function cmpPct(c, n){ return n ? (c / n * 100).toFixed(1).replace('.', ',') + ' %' : '–'; }
/* Unterschied in Prozentpunkten */
function cmpDiff(A, B){ if(!A.n || !B.n) return null; return Math.round((B.c / B.n - A.c / A.n) * 1000) / 10; }
function cmpDiffTxt(d){ return d == null ? '–' : (d > 0 ? '+' : d < 0 ? '−' : '±') + String(Math.abs(d)).replace('.', ',') + ' Pkt.'; }
/* Urteil je Kennzahl mit derselben Rechnung wie beim A/B-Test */
function cmpVerdict(A, B){
  var v = FP.abVerdict(A, B), up = v.lead === 'b';
  if(v.state === 'few') return {c:'', t:'Zu wenig Daten', v:v};
  if(v.state === 'win') return {c:up ? 'ok' : 'hi', t:up ? 'Besser' : 'Schlechter', v:v};
  if(v.state === 'tie') return {c:'', t:'Etwa gleich', v:v};
  if(v.chance < .8) return {c:'', t:'Noch offen', v:v};
  return {c:'mid', t:up ? 'Eher besser' : 'Eher schlechter', v:v};
}
function cmpResult(f){
  var c = cmpState(f), fb = isFbF(f), r = cmpRange(c, cmpNow());
  if(r.err) return '<div class="callout">'+I('info')+'<div>'+r.err+'</div></div>';
  var d = cmpData(f, r);
  if(d.loading) return '<div class="sa-skel"><i></i><i></i><i></i><i></i></div>';
  if(d.err === 'missing') return '<div class="callout">'+I('info')+'<div>'+(isAdmin() ? 'Für den Vergleich einmal <b>supabase/vergleich.sql</b> in Supabase ausführen.' : 'Der Vergleich wird bald freigeschaltet.')+'</div></div>';
  if(d.err) return '<div class="callout">'+I('info')+'<div>Die Zahlen konnten nicht geladen werden. <button class="btn sm" data-a="cmpRetry">Erneut versuchen</button></div></div>';
  var A = d.a, B = d.b, na = +A.sessions || 0, nb = +B.sessions || 0, n1 = c.m === 'free' ? 'Zeitraum A' : 'Vorher', n2 = c.m === 'free' ? 'Zeitraum B' : 'Nachher', LN = fb ? 'Feedbacks' : 'Anfragen';
  var pair = function(x, y){ return [{n:na, c:Math.min(na, +x || 0)}, {n:nb, c:Math.min(nb, +y || 0)}]; };
  var vis = f.pages.filter(function(p){ return !p.hidden; });
  var form = vis.filter(function(p){ return p.blocks.some(function(b){ var t = (b.props || {}).inputType; return b.type === 'input' && (t === 'email' || t === 'tel'); }); })[0];
  var rows = [['Gestartet', pair(A.starts, B.starts)]];
  if(form && form !== vis[0]) rows.push(['Bis „'+saTxt(form.name)+'“', pair((A.reach || {})[form.id], (B.reach || {})[form.id])]);
  var goal = pair(A.leads, B.leads); rows.push([fb ? 'Abgegeben' : 'Angefragt', goal]);
  var h = '<div class="cmp-when"><span><i class="a"></i><b>'+n1+'</b> '+cmpNice(r.a[0])+' bis '+cmpNice(r.a[1])+' <em>'+cmpLen(r.a[1] - r.a[0])+'</em></span><span><i class="b"></i><b>'+n2+'</b> '+cmpNice(r.b[0])+' bis '+(Date.now() - r.b[1] < 0 ? 'jetzt' : cmpNice(r.b[1]))+' <em>'+cmpLen(r.b[1] - r.b[0])+'</em></span></div>';
  if(!na && !nb) return h + '<div class="card sa-empty">'+I('split', 22)+'<h3>Keine Besuche in beiden Zeiträumen</h3><p>Wähle einen anderen Zeitpunkt oder entferne den Filter.</p></div>';
  /* Fazit zur Abschlussquote */
  var gv = cmpVerdict(goal[0], goal[1]), v = gv.v, pc = Math.min(99, Math.round(v.chance * 100)), up = v.lead === 'b', head;
  if(v.state === 'few') head = ['Noch zu früh für ein Urteil', 'Ab 30 Besuchen je Zeitraum zeigt sich eine Tendenz, belastbar wird es ab etwa 100. Bisher sind es '+fmtNum(na)+' und '+fmtNum(nb)+'.'];
  else if(v.state === 'win') head = [up ? n2+' läuft besser' : n2+' läuft schlechter', 'Mit '+pc+' % Wahrscheinlichkeit ist die Abschlussquote wirklich '+(up ? 'gestiegen' : 'gesunken')+'.'];
  else if(v.state === 'tie') head = ['Kein klarer Unterschied', 'Die Abschlussquote ist in beiden Zeiträumen ähnlich.'];
  else if(v.chance < .8) head = ['Noch offen', 'Der Unterschied bei den '+LN+' kann Zufall sein. Es fehlen noch Besuche.'];
  else head = [up ? 'Tendenz: besser' : 'Tendenz: schlechter', 'Wahrscheinlichkeit '+pc+' %. Sicher ist es ab 95 %.'];
  h += '<div class="card cmp-v"><div class="cb"><h3>'+head[0]+'</h3><p>'+head[1]+'</p></div></div>';
  /* Kennzahlen */
  var mx = Math.max.apply(null, rows.map(function(x){ return Math.max(na ? x[1][0].c / na : 0, nb ? x[1][1].c / nb : 0); }).concat([.01]));
  var bar = function(k, val, w){ return '<div class="cmp-b"><i class="'+k+'" style="transform:scaleX('+Math.max(0, Math.min(1, w)).toFixed(3)+')"></i></div><b>'+val+'</b>'; };
  var perA = na / ((r.a[1] - r.a[0]) / CMP_DAY), perB = nb / ((r.b[1] - r.b[0]) / CMP_DAY), mp = Math.max(perA, perB) || 1, dec = function(x){ return x >= 20 ? fmtNum(Math.round(x)) : x.toFixed(1).replace('.', ','); };
  h += '<div class="cmp-ks"><div class="card cmp-k"><span class="cmp-l">Besuche pro Tag</span><div class="cmp-g">'+bar('a', dec(perA), perA / mp)+bar('b', dec(perB), perB / mp)+'</div><em>'+fmtNum(na)+(c.m === 'free' ? ' in A, ' : ' vorher, ')+fmtNum(nb)+(c.m === 'free' ? ' in B' : ' nachher')+'</em></div>'
    + rows.map(function(x){ var P = x[1], q = cmpVerdict(P[0], P[1]); return '<div class="card cmp-k"><span class="cmp-l">'+esc(x[0])+'<span class="sa-pill '+q.c+'">'+q.t+'</span></span><div class="cmp-g">'+bar('a', cmpPct(P[0].c, na), na ? P[0].c / na / mx : 0)+bar('b', cmpPct(P[1].c, nb), nb ? P[1].c / nb / mx : 0)+'</div><em>'+fmtNum(P[0].c)+' von '+fmtNum(na)+', '+fmtNum(P[1].c)+' von '+fmtNum(nb)+'</em></div>'; }).join('')+'</div>';
  /* Seite für Seite */
  h += '<div class="card cmp-p"><div class="ch"><h3>Seite für Seite</h3><p>Anteil der Besucher, die eine Seite erreichen</p></div><div class="cb"><table class="sa-t"><thead><tr><th>Seite</th><th class="r">'+n1+'</th><th class="r">'+n2+'</th><th class="r">Unterschied</th></tr></thead><tbody>'
    + vis.map(function(p, i){ var x = (A.reach || {})[p.id], y = (B.reach || {})[p.id], P = pair(x, y), D = cmpDiff(P[0], P[1]), q = cmpVerdict(P[0], P[1]), neu = x == null && y != null && na > 0;
      return '<tr><td>'+(i + 1)+'. '+esc(saTxt(p.name))+'</td><td class="r">'+(neu ? 'kein Besuch' : cmpPct(P[0].c, na))+'</td><td class="r">'+cmpPct(P[1].c, nb)+'</td><td class="r cmp-d'+(q.v.state === 'win' ? (q.v.lead === 'b' ? ' up' : ' dn') : '')+'">'+cmpDiffTxt(D)+'</td></tr>'; }).join('')
    + '</tbody></table></div></div>';
  var notes = [];
  if(r.over) notes.push('Die Zeiträume überschneiden sich. Besuche im gemeinsamen Teil zählen doppelt.');
  if(r.open) notes.push('Der Zeitraum nach der Änderung läuft noch. Vorher ist deshalb genauso kurz und wächst mit.');
  if(Math.min(r.a[1] - r.a[0], r.b[1] - r.b[0]) < 7 * CMP_DAY) notes.push('Unter 7 Tagen können Wochentage das Ergebnis verzerren.');
  if(!S.asrc) notes.push('Für Anzeigen oben die Quelle wählen, sonst zählen auch Direktaufrufe und eigene Tests mit.');
  notes.push('Auch Budget, Zielgruppe oder Anzeigenmotiv verändern die Zahlen. Ändere möglichst nur eines auf einmal.');
  return h + '<ul class="cmp-n">'+notes.map(function(x){ return '<li>'+x+'</li>'; }).join('')+'</ul>';
}
function cmpHtml(f){
  cmpPubs(f);
  var c = cmpState(f), free = c.m === 'free', marks = cmpMarks(f), now = cmpInp(Date.now());
  var seg = function(list, cur, a){ return '<div class="seg" role="group">'+list.map(function(x){ var on = String(cur) === String(x[0]); return '<button class="'+(on ? 'on' : '')+'" data-a="'+a+'" data-v="'+x[0]+'" aria-pressed="'+on+'">'+x[1]+'</button>'; }).join('')+'</div>'; };
  var inp = function(k, l){ return '<label class="cmp-i"><span>'+l+'</span><input class="inp" type="datetime-local" data-cmp="'+k+'" max="'+now+'" value="'+esc(c[k] || '')+'"></label>'; };
  var h = '<div class="cmp"><div class="sa-bar">'+seg([['chg', 'Vor und nach einer Änderung'], ['free', 'Freie Zeiträume']], c.m, 'cmpMode')+seg(SA_DEV, S.adev || '', 'saDev')
    + '<span class="sp"></span>'+(f.demo || !REMOTE ? '<span class="demo-note">'+I('info', 13)+'Beispielzahlen</span>' : '')+'</div><div class="card cmp-set noprint">';
  if(free) h += '<div class="cmp-f"><fieldset><legend><i class="a"></i>Zeitraum A</legend>'+inp('a1', 'Von')+inp('a2', 'Bis')+'</fieldset><fieldset><legend><i class="b"></i>Zeitraum B</legend>'+inp('b1', 'Von')+inp('b2', 'Bis')+'</fieldset></div>';
  else h += '<div class="cmp-f">'+inp('at', 'Geändert am')+'<div class="cmp-i"><span>Wie lange vergleichen</span>'+seg(CMP_SPAN, c.span || 0, 'cmpSpan')+'</div></div>'
    + (marks.length ? '<div class="cmp-m"><span>Bekannte Änderungen</span>'+marks.map(function(m){ var v = cmpInp(m.t); return '<button class="chip'+(v === c.at ? ' on' : '')+'" data-a="cmpAt" data-v="'+v+'" title="'+esc(m.n)+'">'+cmpNice(m.t)+' <em>'+esc(m.n.length > 28 ? m.n.slice(0, 27)+'…' : m.n)+'</em></button>'; }).join('')+'</div>' : '');
  return h + '</div><div id="cmpres" aria-live="polite">'+cmpResult(f)+'</div></div>';
}
/* ---------- Zeitraum für die ganze Auswertung: ein Tag, die letzten Tage oder frei gewählt ----------
   Gilt für Übersicht, Smart Analytics und „Alle Funnels“. Daten aus supabase/zeitraum.sql:
   Ein Besuch zählt zu dem Tag, an dem er begonnen hat. S.rg = {k:'day'|'7'|'30'|'90'|'free', a, b} (Tage als JJJJ-MM-TT). */
var RG_K = [['day', 'Tag'], ['7', '7 Tage'], ['30', '30 Tage'], ['90', '90 Tage'], ['free', 'Zeitraum']], RG_ALL = {}, RG_T = null;
function rgOk(k){ return /^20\d\d-\d\d-\d\d$/.test(k || '') && k <= dayKey(Date.now()); }
function rgTs(k, end){ var p = k.split('-'); return new Date(+p[0], p[1] - 1, +p[2] + (end ? 1 : 0)).getTime(); }
function rgCount(a, b){ return Math.round((rgTs(b) - rgTs(a)) / 864e5) + 1; }
function rgOf(){
  var g = S.rg || {k:'30'}, t = dayKey(Date.now()), a, b;
  if(g.k === 'day') a = b = rgOk(g.a) ? g.a : t;
  else if(g.k === 'free'){ a = rgOk(g.a) ? g.a : chDay(t, -6); b = rgOk(g.b) ? g.b : t; if(a > b){ var x = a; a = b; b = x; } if(rgCount(a, b) > 366) a = chDay(b, -365); }
  else { b = t; a = chDay(t, -((+g.k || 30) - 1)); }
  return {k:g.k, a:a, b:b, n:rgCount(a, b), key:a + '_' + b, today:b === t};
}
function rgLabel(r){
  r = r || rgOf(); var t = dayKey(Date.now());
  if(r.n > 1) return (r.a.slice(0, 4) === r.b.slice(0, 4) ? chDate(r.a).slice(0, 6) : chDate(r.a))+' bis '+chDate(r.b);
  return (r.a === t ? 'Heute, ' : r.a === chDay(t, -1) ? 'Gestern, ' : new Date(rgTs(r.a) + 432e5).toLocaleDateString('de-DE', {weekday:'long'})+', ')+chDate(r.a);
}
function rgLeads(ls){ var r = rgOf(), a = rgTs(r.a), b = rgTs(r.b, true); return ls.filter(function(l){ return l.createdAt >= a && l.createdAt < b; }); }
function rgShift(dir){ var r = rgOf(), t = dayKey(Date.now()), b = chDay(r.b, dir * r.n); if(b > t) b = t; S.ahour = null; S.rg = {k:r.k === 'day' ? 'day' : 'free', a:chDay(b, -(r.n - 1)), b:b}; }
function rgBar(){
  var r = rgOf(), t = dayKey(Date.now());
  var inp = function(id, v, l){ return '<input class="inp" type="date" id="'+id+'" aria-label="'+l+'" max="'+t+'" value="'+v+'">'; };
  return '<div class="rgb"><div class="seg noprint" role="group" aria-label="Zeitraum">'+RG_K.map(function(x){ return '<button class="'+(r.k === x[0] ? 'on' : '')+'" data-a="rgK" data-v="'+x[0]+'" aria-pressed="'+(r.k === x[0])+'">'+x[1]+'</button>'; }).join('')+'</div>'
    + '<div class="rgn noprint"><button class="ibtn" data-a="rgStep" data-v="-1" aria-label="Zurück" title="Zurück">'+I('left', 15)+'</button>'+(r.k === 'day' ? inp('rga', r.a, 'Tag') : r.k === 'free' ? inp('rga', r.a, 'Von')+'<span>bis</span>'+inp('rgb', r.b, 'Bis') : '')+'<button class="ibtn" data-a="rgStep" data-v="1" aria-label="Vor" title="Vor"'+(r.today ? ' disabled' : '')+'>'+I('right', 15)+'</button></div>'
    + '<b class="rgl">'+rgLabel(r)+'</b></div>';
}
/* Datumsfelder: beim Tippen kurz warten, damit das Feld nicht unter den Fingern neu gezeichnet wird */
function rgInput(el){
  if(!rgOk(el.value)) return;
  var r = rgOf(), id = el.id; S.ahour = null;
  S.rg = r.k === 'day' ? {k:'day', a:el.value} : id === 'rga' ? {k:'free', a:el.value, b:el.value > r.b ? el.value : r.b} : {k:'free', a:el.value < r.a ? el.value : r.a, b:el.value};
  clearTimeout(RG_T); RG_T = setTimeout(function(){ if(S.view !== 'analytics') return; var foc = document.activeElement && document.activeElement.id === id; render(); if(foc){ var n = document.getElementById(id); if(n) n.focus({preventScroll:true}); } }, 500);
}
/* total gleichmäßig nach Gewichten verteilen, Summe bleibt erhalten (nur Beispielzahlen) */
function rgSpread(total, w){ var s = w.reduce(function(a, x){ return a + x; }, 0) || 1, c = 0, d = 0; return w.map(function(x){ c += x; var v = Math.round(total * c / s) - d; d += v; return v; }); }
var RG_SRC = [['meta', .62], ['direkt', .24], ['facebook', .14]], RG_HW = [0,0,0,0,0,0,.2,.5,.9,1.1,1.2,1.4,1.8,1.5,1.2,1.3,1.6,2,2.4,3,3.2,2.6,1.4,.5];
function insDemo(f, src){
  var r = rgOf(), sh = src ? (RG_SRC.filter(function(x){ return x[0] === src; })[0] || [0, 0])[1] : 1, d = flowDemo(f, '', sh), i, w = [], st = f.stats || {};
  for(i = 0; i < r.n; i++) w.push(.6 + ((i * 7 + r.a.charCodeAt(9)) % 9) / 10);
  var V = rgSpread(d.sessions, w), L = rgSpread(d.leads, w), H = rgSpread(d.sessions, RG_HW); d.daily = {}; d.hours = {}; d.sources = {}; d.codes = {};
  V.forEach(function(v, j){ d.daily[chDay(r.a, j)] = {v:v, l:L[j]}; }); H.forEach(function(v, h){ if(v) d.hours[h] = v; });
  var dv = rgSpread(d.sessions, [72, 24, 4]); d.devices = {Handy:dv[0], Desktop:dv[1], Tablet:dv[2]};
  var W = RG_SRC.map(function(x){ return x[1]; }), n = rgSpread(d.sessions, W), s = rgSpread(d.starts, W), l = rgSpread(d.leads, W);
  d.bySource = src ? [{g:src, n:d.sessions, s:d.starts, l:d.leads}] : RG_SRC.map(function(x, j){ return {g:x[0], n:n[j], s:s[j], l:l[j]}; }); d.bySource.forEach(function(x){ d.sources[x.g] = x.n; });
  var q = st.views ? d.sessions / st.views : 0; d.clicks = Object.keys(st.clicks || {}).map(function(k){ var ix = k.indexOf('\u0001'); return {page:k.slice(0, ix), meta:k.slice(ix + 1), n:Math.round(st.clicks[k] * q)}; }).filter(function(x){ return x.n; }).sort(function(a, b){ return b.n - a.n; });
  return d;
}
/* Auswertung des gewählten Zeitraums: {data} | {loading, data:letzter Stand} | {err:'missing'|'load'} | {local:true} (nur im Browser, ohne Server) */
function insGet(f, src){
  src = src == null ? (S.asrc || '') : src;
  if(f.demo) return {data:insDemo(f, src)};
  if(!REMOTE || !sb) return {local:true};
  loadInsights(f, src);
  var c = f._insR[rgOf().key + '|' + src]; if(c.data || c.err) return c;
  var old = f._insL && f._insL[src]; return {loading:true, data:old || null, stale:!!old};
}
function loadInsights(f, src){
  var r = rgOf(), k = r.key + '|' + src; f._insR = f._insR || {}; var c = f._insR[k];
  if(c && (c.loading || Date.now() - c.at < 60000)) return;
  f._insR[k] = {loading:true, at:Date.now(), data:c && c.data};
  var q = {p_funnel:f.id, p_from:r.a, p_to:r.b}; if(src) q.p_source = src;
  var end = function(x){ f._insR[k] = x; x.at = Date.now(); if(x.data){ f._insL = f._insL || {}; f._insL[src] = x.data; } if(S.view === 'analytics' && S.afid === f.id && rgOf().key === r.key && !(document.activeElement && document.activeElement.closest && document.activeElement.closest('.cmp-set'))) render(); };
  sb.rpc('funnel_insights', q).then(function(x){ end(x.error ? {err:x.error.code === 'PGRST202' ? 'missing' : 'load'} : {data:x.data || {}}); }, function(){ end({err:'load'}); });
}
/* Alle Funnels zusammen: {Funnel-ID: {v, s, l, daily}} */
function rgAll(VF){
  var r = rgOf(), out = {};
  if(!REMOTE || !sb){ VF.forEach(function(f){ if(f.demo){ var d = insDemo(f, ''); out[f.id] = {v:d.sessions, s:d.starts, l:d.leads, daily:d.daily}; } }); return {data:out}; }
  var c = RG_ALL[r.key]; if(c && (c.loading || Date.now() - c.at < 60000)) return c.data || c.err ? c : {loading:true, data:RG_ALL.last || null};
  RG_ALL[r.key] = {loading:true, at:Date.now(), data:c && c.data};
  var end = function(x){ x.at = Date.now(); RG_ALL[r.key] = x; if(x.data) RG_ALL.last = x.data; if(S.view === 'analytics' && S.afid === 'all' && rgOf().key === r.key) render(); };
  sb.rpc('funnels_range', {p_from:r.a, p_to:r.b}).then(function(x){ end(x.error ? {err:x.error.code === 'PGRST202' ? 'missing' : 'load'} : {data:x.data || {}}); }, function(){ end({err:'load'}); });
  return {loading:true, data:(c && c.data) || RG_ALL.last || null};
}
/* Zwischenspeicher leeren; der letzte Stand bleibt blass stehen, bis die neuen Zahlen da sind */
function rgClear(f){ ['_insR', '_day', '_cmp', '_flow', '_ab'].forEach(function(k){ delete f[k]; }); }
function rgErr(e){ return '<div class="callout">'+I('info')+'<div>'+(e === 'missing' ? (isAdmin() ? 'Für die Auswertung nach Zeitraum einmal <b>supabase/zeitraum.sql</b> in Supabase ausführen.' : 'Die Auswertung nach Zeitraum wird bald freigeschaltet.') : 'Die Zahlen konnten nicht geladen werden. <button class="btn sm" data-a="rgRetry">Erneut versuchen</button>')+'</div></div>'; }
/* Tage für das Diagramm; ab etwa drei Monaten wochenweise, sonst werden die Balken zu schmal */
function rgDays(daily){
  var r = rgOf(), out = [], i, k, x, wk = r.n > 92;
  for(i = 0; i < r.n; i++){ k = chDay(r.a, i); x = (daily || {})[k] || {}; if(!wk || i % 7 === 0) out.push({k:k, v:0, l:0}); out[out.length - 1].v += +x.v || 0; out[out.length - 1].l += +x.l || 0; }
  out.wk = wk; return out;
}
/* ================= EDITOR ================= */
var AR_TX = function(p){ return p.textSide !== 'none'; };
function FOLD_ON(p){ return !!p.fold && !p.required; }
var FIELDS = {
  heading:[['text','textarea','Text','Für einzelne Textfarben: Text im Handy doppelklicken, Wörter markieren und die Schriftfarbe wählen. **fett** · *kursiv* · ++unterstrichen++ · __Hervorhebung__ · ==Akzentfarbe== · [[Marker]] · {{name}}'],['hl','select','Stil der Hervorhebung',[['','Wie im Design-Tab']].concat(FP.HL_STYLES)],['hlColor','color','Farbe der Hervorhebung'],['level','seg','Größe',[[1,'H1'],[2,'H2'],[3,'H3']]],['row2','row',[['size','num','Schriftgröße (px)'],['lh','lh','Zeilenhöhe']]]],
  text:[['text','textarea','Text','Für einzelne Textfarben: Text im Handy doppelklicken, Wörter markieren und die Schriftfarbe wählen. **fett** · *kursiv* · ++unterstrichen++ · __Hervorhebung__ · ==Akzent== · [[Marker]] · {{name}}, {{total}}'],['hl','select','Stil der Hervorhebung',[['','Wie im Design-Tab']].concat(FP.HL_STYLES)],['hlColor','color','Farbe der Hervorhebung'],['row2','row',[['size','num','Schriftgröße (px)'],['lh','lh','Zeilenhöhe']]]],
  badge:[['text','text','Text'],['variant','seg','Stil',[['','Soft'],['filled','Gefüllt'],['outline','Rahmen'],['grey','Grau']]],['upper','toggle','Großbuchstaben']],
  compare:[['bleed','toggle','Volle Breite ohne Seitenrand'],['before','image','Vorher-Bild (links)'],['after','image','Nachher-Bild (rechts)'],['row2','row',[['labelBefore','text','Text links'],['labelAfter','text','Text rechts']]],['ratio','select','Seitenverhältnis',[['4:3','4:3'],['1:1','1:1'],['16:9','16:9'],['3:4','3:4 (hoch)']]],['start','range','Startposition',[5,95,1,'%']],['radius','range','Ecken',[0,40,1]]],
  image:[['src','image','Bild'],['imgW','range','Größe',[15,100,1,'%',100],function(p){ return !p.bleed; }],['imgAl','seg','Ausrichtung',[['','Mitte'],['left','Links'],['right','Rechts']],function(p){ return !p.bleed && p.imgW != null && +p.imgW < 100; }],['bleed','toggle','Volle Breite ohne Seitenrand','Das Bild reicht bis an den Rand des Bildschirms. Die Höhe bestimmst du weiter unten.'],['ratio','select','Seitenverhältnis',[['','Feste Höhe'],['2:1','2:1'],['16:9','16:9'],['4:3','4:3'],['1:1','1:1'],['auto','Original']]],['height','range','Höhe',[80,420,10],function(p){ return !p.ratio; }],['radius','range','Ecken',[0,40,1]],['fit','seg','Darstellung',[['cover','Füllen'],['contain','Einpassen']]],['alt','text','Alt-Text'],
    ['_e','sec','Übergänge'],
    ['edgeTop','select','Oben',FP.EDGE_LIST],['edgeTopH','range','Höhe oben',[8,160,2,'px',40],function(p){ return !!p.edgeTop; }],['edgeTopFlip','toggle','Oben spiegeln',null,function(p){ return !!p.edgeTop && /slant|brush|torn|wave/.test(p.edgeTop); }],
    ['edgeBot','select','Unten',FP.EDGE_LIST],['edgeBotH','range','Höhe unten',[8,160,2,'px',40],function(p){ return !!p.edgeBot; }],['edgeBotFlip','toggle','Unten spiegeln',null,function(p){ return !!p.edgeBot && /slant|brush|torn|wave/.test(p.edgeBot); }],
    ['_eh','note','Am schönsten mit „Volle Breite ohne Seitenrand“ und Ecken auf 0. Der Hintergrund der Seite scheint durch.']],
  cover:[['src','image','Bild'],['pos','select','Bildausschnitt',[['','Mitte'],['center 22%','Oben'],['center 78%','Unten'],['28% center','Links'],['72% center','Rechts']]],['move','seg','Bild-Bewegung',[['in','Einzoomen'],['out','Auszoomen'],['drift','Treiben'],['none','Ohne']]],['note','note','Einzoomen und Auszoomen laufen einmal beim Öffnen, Treiben bewegt das Bild ganz langsam weiter.'],['dim','range','Bild abdunkeln',[0,70,1,'%',0]],
    ['_s1','sec','Überlagerung'],['fx','seg','Art',[['grad','Verlauf'],['blur','Weichzeichner'],['glass','Glas'],['none','Ohne']]],['note','note','Weichzeichner: Das Bild wird nach unten hin weicher, wie bei einer Kamera mit wenig Schärfentiefe. Glas legt eine Milchglas-Fläche hinter Text und Buttons.',null,function(p){ return p.fx === 'blur' || p.fx === 'glass'; }],
    ['tone','color','Farbe der Überlagerung',null,function(p){ return p.fx !== 'none'; }],['strength','range','Stärke',[0,100,1,'%',80],function(p){ return p.fx !== 'none'; }],['fxH','range','Höhe',[30,100,1,'%',70],function(p){ return !p.fx || p.fx === 'grad' || p.fx === 'blur'; }],['blur','range','Weichzeichnung',[4,40,1,'px',18],function(p){ return p.fx === 'blur'; }],
    ['_s2','sec','Text'],['topIcon','seg','Symbol oben',[['spark','Funkeln'],['icon','Icon'],['none','Ohne']]],['icon','icpick','Icon',null,function(p){ return p.topIcon === 'icon'; }],['quote','toggle','Anführungszeichen über dem Titel'],['kicker','text','Kleine Zeile über dem Titel (optional)'],['title','textarea','Titel','Mit Enter bestimmst du selbst, wo die Zeile umbricht.'],['text','textarea','Text unter dem Titel (optional)'],
    ['cvFf','font','Schrift des Titels'],['tSize','range','Titelgröße',[20,56,1,'px',30]],['ink','color','Textfarbe (Standard: Weiß)'],['place','seg','Position',[['bottom','Unten'],['center','Mitte'],['top','Oben']]],['align','seg','Ausrichtung',[['center','Mittig'],['left','Links']]],['textAnim','seg','Text-Animation',[['slide','Gleiten'],['words','Wortweise'],['fade','Blenden'],['none','Ohne']]],
    ['_s3','sec','Buttons'],['b1','text','Hauptbutton','Leer lassen, wenn du keinen Button willst.'],['b1Act','select','Aktion',[['next','Nächste Seite'],['page','Zu Seite springen'],['url','Link öffnen']],function(p){ return String(p.b1 || '').trim(); }],['b1Page','page','Zielseite',null,function(p){ return p.b1Act === 'page'; }],['b1Url','text','URL',null,function(p){ return p.b1Act === 'url'; }],['b1Arrow','toggle','Pfeil im Button',null,function(p){ return String(p.b1 || '').trim(); }],
    ['b2','text','Zweiter Button (optional)','Erscheint dezent neben oder unter dem Hauptbutton.'],['b2Act','select','Aktion',[['next','Nächste Seite'],['page','Zu Seite springen'],['url','Link öffnen']],function(p){ return String(p.b2 || '').trim(); }],['b2Page','page','Zielseite',null,function(p){ return p.b2Act === 'page'; }],['b2Url','text','URL',null,function(p){ return p.b2Act === 'url'; }],['b2Icon','select','Icon',[['','Ohne'],['star','Stern'],['heart','Herz'],['phone','Telefon'],['mail','E-Mail'],['calendar','Kalender'],['download','Download']],function(p){ return String(p.b2 || '').trim(); }],
    ['btnStyle','seg','Stil',[['glass','Glas'],['light','Weiß'],['brand','Hauptfarbe']]],['btnLay','seg','Anordnung',[['row','Nebeneinander'],['stack','Untereinander']],function(p){ return String(p.b2 || '').trim(); }],['alt','text','Alt-Text des Bildes']],
  aicon:[['icon','icpick','Icon'],['anim','seg','Bewegung',[['draw','Zeichnen'],['pop','Ploppen'],['float','Schweben'],['wiggle','Wackeln']]],['loop','toggle','Wiederholen','Zeichnen und Ploppen spielen alle paar Sekunden neu, dazu ein weicher Schein.'],['look','seg','Stil',[['soft','Weich'],['solid','Gefüllt'],['plain','Ohne Kreis']]],['size','range','Größe',[32,160,4,'px',72]],['color','color','Farbe (sonst Hauptfarbe)'],['alt','text','Beschreibung für Screenreader (optional)']],
  lottie:[['json','lottie','Lottie-Datei (.json)'],['src','text','Oder Link zur .json-Datei','z. B. von LottieFiles: bei der Animation „Lottie JSON“ wählen und den Link kopieren. .lottie-Dateien bitte als JSON herunterladen.',function(p){ return !p.json; }],['size','range','Größe',[24,640,4,'px',160]],['speed','range','Tempo',[0.25,3,0.25,'×',1]],['loop','toggle','Endlos wiederholen'],['alt','text','Beschreibung für Screenreader (optional)']],
  video:[['url','text','YouTube- oder Vimeo-Link','Wird im veröffentlichten Funnel eingebettet.'],['bleed','toggle','Volle Breite ohne Seitenrand'],['radius','range','Ecken',[0,40,1]]],
  list:[['items','strings','Punkte'],['icon','select','Symbol',[['check','Haken'],['number','Zahlen'],['star','Stern'],['heart','Herz'],['shield','Schild'],['bolt','Blitz'],['leaf','Blatt'],['clock','Uhr'],['euro','Euro'],['sparkle','Funkeln'],['thumb','Daumen']]]],
  testimonial:[['quote','textarea','Zitat'],['name','text','Name'],['row2','row',[['role','text','Untertitel'],['date','text','Datum (optional)']]],['stars','range','Sterne',[0,5,1,'']],['logo','seg','Logo',[['','Ohne'],['google','Google'],['facebook','Facebook']]],['img','image','Foto']],
  voices:[['title','text','Überschrift'],['items','objs','Kundenstimmen',{add:'Kundenstimme hinzufügen', neu:{quote:'', name:'', role:'', stars:5, img:''}, f:[['quote','area','Text der Bewertung'],['name','text','Name'],['role','text','Ort oder Projekt'],['date','text','Datum (optional)'],['stars','sel','Sterne',[[5,'5 Sterne'],[4,'4 Sterne'],[3,'3 Sterne'],[0,'Ohne Sterne']]],['img','img','Foto']]}],['_n','note','Nimm nur echte Bewertungen und frag bei Fotos und vollen Namen um Erlaubnis. Erfundene Stimmen sind abmahnbar.'],['view','seg','Darstellung',[['swipe','Zum Wischen'],['stack','Untereinander']]],['logo','seg','Logo auf den Karten',[['','Ohne'],['google','Google'],['facebook','Facebook']]]],
  seals:[['title','text','Überschrift (optional)'],['items','objs','Garantien & Siegel',{add:'Eintrag hinzufügen', neu:{icon:'check', t:'Neuer Vorteil', s:'', img:''}, f:[['t','text','Titel'],['s','text','Zusatz (optional)'],['icon','sel','Symbol',[['check','Haken'],['shield','Schild'],['star','Stern'],['heart','Herz'],['thumb','Daumen'],['user','Person'],['users','Team'],['clock','Uhr'],['calendar','Kalender'],['euro','Euro'],['truck','Lieferung'],['hammer','Handwerk'],['wrench','Werkzeug'],['tree','Baum'],['leaf','Blatt'],['home','Haus'],['map','Standort'],['phone','Telefon'],['key','Schlüssel'],['gift','Geschenk']]],['img','img','Eigenes Siegel (ersetzt das Symbol)']]}],['view','seg','Darstellung',[['grid','Kacheln'],['list','Liste']]]],
  person:[['img','image','Foto'],['name','text','Name'],['role','text','Rolle'],['text','textarea','Persönlicher Satz'],['reply','text','Antwortzeit (optional)','z. B. Antwort meist innerhalb von 24 Stunden'],['phone','text','Telefon (zeigt „Anrufen“)'],['wa','text','WhatsApp-Nummer'],['mail','text','E-Mail-Adresse']],
  facts:[['items','objs','Zahlen',{add:'Zahl hinzufügen', neu:{v:'10+', l:'Beschreibung'}, f:[['v','text','Zahl'],['l','text','Beschreibung']]}],['view','seg','Darstellung',[['','Schlicht'],['card','Als Karte']]]],
  trust:[['items','strings','Badges']],
  reviews:[['logo','seg','Logo',[['','Ohne'],['google','Google'],['facebook','Facebook'],['custom','Eigenes']]],['logoImg','image','Logo hochladen',null,function(p){ return p.logo === 'custom'; }],['logoGray','toggle','Logo dezent in Grau',null,function(p){ return !!p.logo; }],
    ['score','num','Note (z. B. 4.9, steuert die Sterne)'],['_n','note','Trag die Note ein, die dein Profil wirklich hat.'],['showScore','toggle','Note als Zahl zeigen',null,null,true],
    ['rcMode','seg','Text daneben',[['','Anzahl'],['src','Nur Quelle'],['none','Ohne']],function(p){ return !p.text; }],['count','num','Anzahl der Bewertungen',null,function(p){ return !p.rcMode && !p.text; }],['source','text','Quelle (z. B. Google)',null,function(p){ return p.rcMode !== 'none' && !p.text; }],['text','text','Eigener Text (optional)'],
    ['variant','seg','Darstellung',[['','Schlicht'],['pill','Pille'],['card','Karte'],['stack','Gestapelt']]],['rvSize','range','Größe',[50,160,5,' %',100]],['rvRad','range','Abrundung',[0,40,1,'px',function(){ var b = selBlock(); return b && b.props.variant === 'card' ? 14 : 40; }],function(p){ return p.variant === 'pill' || p.variant === 'card'; }],['url','text','Link zum Bewertungsprofil (optional)','Muss mit https:// beginnen.']],
  avatars:[['names','strings','Namen (ergeben die Initialen)'],['photos','imgstrings','Fotos (ersetzen die Initialen)'],['text','text','Text'],['more','text','Zusatz im letzten Kreis (z. B. +200)'],['stars','toggle','Sterne anzeigen']],
  logos:[['title','text','Überschrift'],['items','imgstrings','Logos','Firmennamen als Text oder Logos hochladen.'],['speed','range','Tempo',[10,60,2,' s']],['gray','toggle','Logos in Grau']],
  recap:[['title','text','Titel'],['showImage','toggle','Bild der gewählten Antwort zeigen'],['showPrice','toggle','Preis anzeigen'],['totalLabel','text','Preis-Text',null,function(p){ return p.showPrice !== false; }],['max','range','Höchstens Antworten',[2,10,1,'']]],
  steps:[['title','text','Titel'],['items','strings','Schritte','Format: Titel | Beschreibung. Der erste Schritt gilt als erledigt, der zweite als „läuft gerade“.']],
  arrow:[['text','textarea','Text','Enter macht eine neue Zeile.'],['textSide','seg','Wo steht der Text?',[['start','Oben'],['end','Unten'],['left','Links'],['right','Rechts'],['none','Ohne']]],
    ['_n','note','Zieh den Text im Handy-Vorschaubild an jede beliebige Stelle. Ziehst du am Pfeil, wandert beides zusammen. Fein geht es mit den Pfeiltasten, mit Alt nur der Text, mit Umschalt in 10er-Schritten.'],
    ['row2','row',[['x','num','Pfeil links / rechts'],['y','num','Pfeil hoch / runter']]],['row2','row',[['tx','num','Text links / rechts'],['ty','num','Text hoch / runter']],null,AR_TX],
    ['','sec','Pfeil'],['style','arrows','Form'],['size','range','Größe',[30,260,2]],['len','range','Länge',[50,250,5,' %',100]],['lw','range','Strichstärke',[1,12,.2,'',4.2]],['rotate','range','Drehung',[-180,180,5,'°']],['flip','toggle','Spiegeln'],
    ['dash','seg','Linie',[['','Durchgehend'],['dash','Gestrichelt'],['dot','Gepunktet']]],['head','seg','Spitze',[['open','Offen'],['fill','Gefüllt'],['both','Beidseitig'],['none','Ohne']]],['headS','range','Größe der Spitze',[6,36,1,'',15],function(p){ return p.head !== 'none'; }],['acolor','color','Farbe (leer = Akzentfarbe)'],
    ['lift','select','Abheben vom Hintergrund',[['','Nein'],['light','Heller Schein'],['dark','Dunkler Schein'],['shadow','Schatten']]],['anim','select','Bewegung',[['bounce','Wippen'],['wiggle','Wackeln'],['draw','Einzeichnen beim Öffnen'],['none','Keine']]],
    ['','sec','Text',null,AR_TX],['hand','toggle','Handschrift',null,AR_TX],['ff','font','Schriftart',null,function(p){ return AR_TX(p) && p.hand === false; }],['tSize','range','Schriftgröße',[10,60,1,'px',function(){ var b = selBlock(), q = b ? b.props : {}; return q.hand === false ? 15 : Math.round((+q.size || 90) * .27 + 4); }],AR_TX],
    ['tFw','seg','Schriftstärke',[['','Standard'],['400','Normal'],['600','Halbfett'],['800','Fett']],AR_TX],['tAlign','seg','Zeilen ausrichten',[['','Auto'],['left','Links'],['center','Mitte'],['right','Rechts']],AR_TX],['tW','range','Maximale Breite',[60,320,5,'px',function(){ var b = selBlock(); return b && /left|right/.test(b.props.textSide) ? 150 : 280; }],AR_TX],['tGap','range','Abstand zum Pfeil',[-40,80,1,'px',function(){ var b = selBlock(); return b && /left|right/.test(b.props.textSide) ? 6 : 2; }],AR_TX],
    ['tRot','range','Drehung des Textes',[-90,90,1,'°',function(){ var b = selBlock(); return b && b.props.hand === false ? 0 : -4; }],AR_TX],['tColor','color','Textfarbe (leer = wie der Pfeil)',null,AR_TX],['tBg','color','Hintergrund hinter dem Text',null,AR_TX]],
  loader:[['anim','select','Animation',FP.LOADERS],['src','text','Lottie-Adresse (.json, z. B. von LottieFiles)',null,function(p){ return p.anim === 'custom'; }],['json','lottie','Oder Datei hochladen',null,function(p){ return p.anim === 'custom'; }],['duration','range','Dauer',[1,10,0.5,' s']],['size','range','Größe',[60,240,4]],['texts','strings','Wechselnde Hinweise','Wechseln gleichmäßig über die Dauer.'],['showBar','toggle','Ladebalken anzeigen'],['_n','note','Nach Ablauf geht es automatisch zur nächsten Seite. Wer zurückgeht, überspringt die Ladeseite.']],
  faq:[['items','faq','Fragen & Antworten']],
  countdown:[['label','text','Text darüber'],['minutes','num','Dauer in Minuten']],
  lottery:[['count','range','Anzahl Lose',[2,4,1]],['winRate','range','Gewinnchance',[0,100,5,' %']],['winPage','page','Seite bei Gewinn'],['losePage','page','Seite bei Niete'],['winText','text','Text auf dem Gewinn-Los'],['loseText','text','Text auf der Niete'],['prefix','text','Anfang des Gutschein-Codes','Jeder Gewinner bekommt einen eigenen Code, z. B. GLUECK-7K3F. Zeig ihn auf der Gewinn-Seite mit dem Element „Gutschein“.'],['once','toggle','Ein Los pro Gerät und Tag'],['hint','text','Hinweis unter den Losen']],
  coupon:[['title','text','Überschrift'],['value','text','Wert (z. B. 15 %)'],['text','text','Beschreibung'],['validDays','num','Gültig für Tage'],['hint','text','Hinweis']],
  choice:[['question','textarea','Frage'],['desc','text','Beschreibung (optional)'],['layout','select','Layout',[['list','Liste mit Icons'],['checklist','Checkbox-Liste (kompakt)'],['grid','Kacheln'],['image','Bildkarten'],['cover','Bildkarten vollflächig'],['chips','Chips'],['scale','Skala (z. B. Emojis in einer Reihe)']]],['faceStyle','select','Smileys',[['','Emojis'],['flat','Flache Smileys mit Text']],function(p){ return p.layout==='scale'; }],['faceNoText','toggle','Text ausblenden (nur Smileys)',null,function(p){ return p.layout==='scale' && p.faceStyle==='flat'; }],['faceBare','toggle','Ohne Hintergrund',null,function(p){ return p.layout==='scale' && p.faceStyle==='flat'; }],['cols','seg','Bilder pro Reihe',[[2,'2'],[3,'3'],[4,'4'],[1,'1']],function(p){ return p.layout==='image'; }],['zoom','toggle','Lupe zum Vergrößern','Zeigt eine Lupe auf jedem Bild. Sie öffnet das Bild groß, mit Wischen zwischen den Antworten und direktem Auswählen.',function(p){ return p.layout==='image' || p.layout==='cover'; }],
    ['cols','seg','Karten pro Reihe',[[2,'2'],[3,'3'],[1,'1']],function(p){ return p.layout==='cover'; }],
    ['ratio','select','Kartenformat',[['','4:5 (Standard)'],['1:1','1:1 Quadrat'],['3:4','3:4 Hochformat'],['4:3','4:3 Quer'],['16:9','16:9 Breit']],function(p){ return p.layout==='cover'; }],
    ['coverFade','seg','Verlauf',[['white','Weiß'],['black','Schwarz'],['none','Ohne']],function(p){ return p.layout==='cover'; }],
    ['coverAlign','seg','Text',[['bottom','Unten'],['center','Mittig']],function(p){ return p.layout==='cover'; }],
    ['coverFadeS','range','Höhe des Verlaufs',[20,100,5,'%',55],function(p){ return p.layout==='cover' && p.coverFade !== 'none'; }],
    ['row2','row',[['coverTx','color','Textfarbe'],['coverSize','num','Schriftgröße (px)']],null,function(p){ return p.layout==='cover'; }],
    ['coverRad','range','Rundung',[0,40,1,'px',18],function(p){ return p.layout==='cover'; }],
    ['chipStyle','seg','Chip-Stil',[['tint','Getönt'],['outline','Rahmen'],['white','Weiß'],['solid','Gefüllt']],function(p){ return p.layout==='chips'; }],
    ['chipArr','seg','Anordnung',[['center','Mittig, versetzt'],['left','Links'],['scroll','Wischbar']],function(p){ return p.layout==='chips'; }],
    ['chipIcon','toggle','Icons zeigen',null,function(p){ return p.layout==='chips'; },true],
    ['chipGrad','toggle','Leichter Verlauf',null,function(p){ return p.layout==='chips'; }],
    ['chipSize','range','Größe',[11,24,1,'px',15],function(p){ return p.layout==='chips'; }],['chipRad','range','Rundung',[0,30,1,'px',30],function(p){ return p.layout==='chips'; }],
    ['_cn','note','Farben pro Chip: bei der Antwort auf das Zahnrad klicken. Icons ebenfalls dort.',null,function(p){ return p.layout==='chips'; }],['cols','seg','Spalten',[[2,'2'],[3,'3']],function(p){ return p.layout==='grid'; }],['ratio','select','Bildformat',[['','4:3 (Standard)'],['1:1','1:1 Quadrat'],['16:9','16:9 Breit'],['3:4','3:4 Hochformat']],function(p){ return p.layout==='image'; }],['colsD','seg','Pro Reihe auf Desktop',[[0,'Wie mobil'],[3,'3'],[4,'4']],function(p){ return p.layout==='image' || p.layout==='grid'; }],['colsD','seg','Spalten auf Desktop',[[0,'1'],[2,'2']],function(p){ return p.layout==='checklist'; }],['faceEnds','toggle','Text nur links und rechts zeigen',null,function(p){ return p.layout==='scale' && p.faceStyle==='flat' && p.faceNoText; }],['row2','row',[['minLabel','text','Label links'],['maxLabel','text','Label rechts']],null,function(p){ return p.layout==='scale' && (p.faceStyle!=='flat' || (p.faceNoText && p.faceEnds)); }],['options','options','Antworten'],['optAlign','seg','Text der Antworten',[['','Standard'],['left','Links'],['center','Mitte']],function(p){ return ['scale','chips','cover'].indexOf(p.layout) < 0; }],['optFw','seg','Titel',[['','Std'],[400,'400'],[500,'500'],[600,'600'],[700,'700'],[800,'800']],function(p){ return ['scale','chips','cover'].indexOf(p.layout) < 0; }],['optSubFw','seg','Untertitel',[['','Std'],[400,'400'],[500,'500'],[600,'600'],[700,'700']],function(p){ return ['scale','chips','cover'].indexOf(p.layout) < 0 && (p.options||[]).some(function(o){ return o.sub; }); }],['multi','toggle','Mehrfachauswahl'],['maxSelect','num','Max. Auswahl (optional)',null,function(p){ return p.multi; }],['autoNext','toggle','Automatisch weiter bei Auswahl',null,function(p){ return !p.multi; }],['required','toggle','Pflichtfeld'],['showPrices','toggle','Preise bei den Antworten zeigen','Aus: Preise zählen trotzdem für Endpreis, Angebot und Anfrage – sie sind nur für den Besucher unsichtbar.'],['key','key','Feld-Schlüssel']],
  input:[['label','text','Label'],['placeholder','text','Platzhalter'],['emoji','text','Emoji im Feld (optional)','z. B. ✉️ oder 📞 – ersetzt das Standard-Icon.'],['inputType','select','Feldtyp',[['text','Text'],['email','E-Mail'],['tel','Telefon'],['number','Zahl'],['date','Datum'],['textarea','Mehrzeilig']]],['isQuantity','toggle','Als Menge für Preisberechnung','Preise „pro Einheit“ werden mit diesem Wert multipliziert. Mehrere Mengenfelder werden miteinander multipliziert (z. B. Länge × Breite).',function(p){ return p.inputType==='number'; }],['row3','row',[['qtyFactor','num','Umrechnung ×'],['def','num','Wert, falls leer'],['unit','text','Einheit']],null,function(p){ return p.inputType==='number' && p.isQuantity; }],['rows','num','Zeilen (Höhe)',null,function(p){ return p.inputType==='textarea'; }],['required','toggle','Pflichtfeld'],
    ['fold','toggle','Zugeklappt starten','Zeigt erst nur eine kleine Zeile. Beim Antippen klappt das Feld auf.',function(p){ return !p.required; }],
    ['foldText','text','Text der Zeile','Leer = „… hinzufügen“',FOLD_ON],['foldHint','text','Zusatz dahinter (optional)',null,FOLD_ON],
    ['foldStyle','seg','Darstellung',[['','Schlicht'],['pill','Pille'],['row','Rahmen'],['dash','Gestrichelt']],FOLD_ON],['foldIcon','seg','Plus-Zeichen',[['','Im Kreis'],['plain','Schlicht'],['none','Ohne']],FOLD_ON],
    ['foldSize','range','Schriftgröße der Zeile',[11,20,1,'px',14],FOLD_ON],['foldRad','range','Abrundung der Zeile',[0,40,1,'px',function(){ var b = selBlock(); return b && b.props.foldStyle === 'pill' ? 40 : 14; }],function(p){ return FOLD_ON(p) && !!p.foldStyle; }],['foldColor','color','Farbe der Zeile (leer = Akzentfarbe)',null,FOLD_ON],
    ['key','key','Feld-Schlüssel']],
  slider:[['label','text','Label'],['row3','row',[['min','num','Min'],['max','num','Max'],['step','num','Schritt']]],['row2','row',[['def','num','Startwert'],['unit','text','Einheit']]],['isQuantity','toggle','Als Menge für Preisberechnung','Preise „pro Einheit“ (z. B. €/m²) werden mit diesem Wert multipliziert.'],['key','key','Feld-Schlüssel']],
  rating:[['label','text','Frage'],['style','select','Darstellung',[['stars','Sterne'],['faces','Smileys flach mit Text'],['emoji','Emoji-Skala (Kacheln)'],['slider','Slider mit wechselndem Emoji'],['pill','Smiley-Pille zum Ziehen'],['nps','NPS 0–10']]],['max','range','Anzahl Sterne',[3,10,1],function(p){ return !p.style || p.style==='stars'; }],['max','range','Stufen',[2,7,1],function(p){ return p.style==='emoji' && !String(p.emojis||'').trim(); }],['max','range','Stufen',[2,7,1],function(p){ return p.style==='faces' || p.style==='pill'; }],['faceNoText','toggle','Text ausblenden (nur Smileys)',null,function(p){ return p.style==='faces'; }],['pillText','seg','Text unter der Pille',[['','Wechselnd'],['ends','Nur links/rechts'],['none','Keiner']],function(p){ return p.style==='pill'; }],['note','note','Wechselnd: Unter dem Smiley steht passend zur Stufe z. B. „Okay“ oder „Super“. Keiner: Unter der Pille steht gar nichts.',null,function(p){ return p.style==='pill'; }],['faceBare','toggle','Ohne Hintergrund',null,function(p){ return p.style==='faces'; }],['faceLabels','strings','Texte unter den Smileys','Leer lassen für: Sehr schlecht, Schlecht, Okay, Gut, Super.',function(p){ return p.style==='faces' && !p.faceNoText; }],['faceLabels','strings','Eigene Texte unter dem Smiley','Leer lassen für: Sehr schlecht, Schlecht, Okay, Gut, Super.',function(p){ return p.style==='pill' && pillMode(p)===''; }],['max','range','Skala bis',[3,10,1],function(p){ return p.style==='slider'; }],['emojis','emojis','Eigene Emojis',null,function(p){ return p.style==='emoji' || p.style==='slider'; }],['showValue','toggle','Zahl anzeigen',null,function(p){ return p.style==='slider'; }],['faceEnds','toggle','Text nur links und rechts zeigen',null,function(p){ return p.style==='faces' && p.faceNoText; }],['row2','row',[['minLabel','text','Label links'],['maxLabel','text','Label rechts']],null,function(p){ return p.style==='pill' ? pillMode(p)!=='none' : (p.style!=='faces' || (p.faceNoText && p.faceEnds)); }],['autoNext','toggle','Automatisch weiter'],['routes','routes','Weiterleitung nach Bewertung'],['required','toggle','Pflichtfeld'],['key','key','Feld-Schlüssel']],
  calendar:[['label','text','Label'],['calStyle','seg','Ansicht',[['','Monatskalender'],['strip','Tagesleiste']]],['row2','row',[['dur','text','Dauer (optional)'],['where','text','Ort (optional)']]],['row2','row',[['days','num','Buchbare Tage'],['offset','num','Frühestens in … Tagen']]],['excludeDays','days','Geschlossen an'],['slots','strings','Uhrzeiten'],['noHolidays','toggle','Feiertage ausschließen','Bundesweite Feiertage wie Ostern oder Weihnachten sind nicht buchbar.',null,true],['blocked','strings','Gesperrte Tage (z. B. 2026-12-24)'],['required','toggle','Pflichtfeld'],['key','key','Feld-Schlüssel'],
    ['_g','sec','Gestaltung',null,function(p){ return p.calStyle !== 'strip'; }],
    ['row2','row',[['calAcc','color','Farbe der Kreise'],['calAccText','color','Text auf Farbe']],null,function(p){ return p.calStyle !== 'strip'; }],
    ['calShape','seg','Form',[['','Kreis'],['rounded','Abgerundet'],['square','Eckig'],['pill','Pillen']],function(p){ return p.calStyle !== 'strip'; }],
    ['calDays','seg','Freie Tage',[['','Getönt'],['solid','Kräftig'],['outline','Umrandet'],['plain','Nur Text']],function(p){ return p.calStyle !== 'strip'; }],
    ['calDayShadow','toggle','Schlagschatten an freien Tagen',null,function(p){ return p.calStyle !== 'strip'; }],
    ['calSelShadow','toggle','Leuchten unter der Auswahl',null,function(p){ return p.calStyle !== 'strip'; },true],
    ['slotStyle','seg','Uhrzeiten',[['','Umrandet'],['tint','Getönt'],['shadow','Mit Schatten']],function(p){ return p.calStyle !== 'strip'; }],
    ['slotCols','seg','Uhrzeiten pro Reihe',[[0,'3'],[2,'2'],[4,'4']],function(p){ return p.calStyle !== 'strip'; }],
    ['calCard','seg','Rahmen',[['','Karte'],['shadow','Schwebend'],['flat','Ohne']],function(p){ return p.calStyle !== 'strip'; }],
    ['row2','row',[['calBg','color','Hintergrund'],['calText','color','Textfarbe']],null,function(p){ return p.calStyle !== 'strip'; }],
    ['calRadius','range','Ecken der Karte',[0,32,1,'px',18],function(p){ return p.calStyle !== 'strip'; }]],
  upload:[['label','text','Label'],['cta','text','Button-Text'],['hint','text','Hinweis'],['accept','text','Dateitypen'],['required','toggle','Pflichtfeld'],['key','key','Feld-Schlüssel']],
  signature:[['label','text','Label'],['hint','text','Hinweis im Feld'],['required','toggle','Pflichtfeld'],['key','key','Feld-Schlüssel']],
  checkbox:[['text','textarea','Text','Link: Doppelklick auf den Text im Handy, Wort markieren, Link-Symbol – oder hier [Datenschutzerklärung](https://…) schreiben. Links öffnen sich in einem neuen Fenster.'],['size','num','Schriftgröße (px)'],['required','toggle','Pflichtfeld'],['key','key','Feld-Schlüssel']],
  button:[['slide','toggle','Als Schiebe-Regler','Kreis nach rechts schieben wie beim iPhone. Danach kommt die Aktion unten, z. B. nächste Seite oder Absenden.'],
    ['slideText','text','Text im Regler','Leer = „Schieben zum Starten“, beim Absenden „Zum Absenden schieben“.',function(p){ return !!p.slide; }],
    ['slideDone','text','Text nach dem Schieben','Leer = „Los geht’s“, beim Absenden „Gesendet“.',function(p){ return !!p.slide; }],
    ['slideAnim','select','Animation am Ende',FP.SLIDE_ANIMS,function(p){ return !!p.slide; }],
    ['slideHint','toggle','Kreis stupst an','Federt alle paar Sekunden kurz nach rechts, bis jemand schiebt.',function(p){ return !!p.slide; },true],
    ['label','text','Beschriftung',null,function(p){ return !p.slide; }],['sub','text','Untertitel (optional)'],['subIn','toggle','Untertitel im Button anzeigen',null,function(p){ return !!p.sub; }],['radiusOn','toggle','Eigene Rundung (statt Theme)'],['radius','range','Ecken',[0,40,1],function(p){ return p.radiusOn; }],['action','select','Aktion',[['next','Nächste Seite'],['page','Zu Seite springen'],['submit','Absenden (Lead speichern)'],['url','Link öffnen'],['wa','WhatsApp-Chat öffnen']]],['waNumber','text','WhatsApp-Nummer',null,function(p){ return p.action==='wa'; }],['waText','textarea','Erste Nachricht (optional)','Steht beim Öffnen schon im Chat. {{antworten}} fügt alle bisherigen Eingaben ein, {{vorname}} nur den Vornamen.',function(p){ return p.action==='wa'; }],['target','page','Zielseite',null,function(p){ return p.action==='page' || p.action==='submit'; }],['url','text','URL',null,function(p){ return p.action==='url'; }],['variant','select','Stil',[['','Wie im Theme'],['filled','Gefüllt'],['gradient','Verlauf'],['soft','Soft'],['outline','Rahmen'],['ghost','Nur Text']]],['row2','row',[['gradA','color','Verlauf von'],['gradB','color','Verlauf bis']],null,isGradBtn],['gradAng','range','Richtung',[0,360,5,'°',135],isGradBtn],['icon','btnicon','Icon'],['row2','row',[['bSize','num','Schriftgröße (px)'],['icColor','color','Icon-Farbe']]],['iconLeft','toggle','Icon links',null,function(p){ return !!FP.btnIcon(p); }],['iconEdge','toggle','Icon an den Rand','Der Text bleibt mittig, das Icon rückt an den Button-Rand.',function(p){ return !!FP.btnIcon(p) && p.full !== false; }],['row2','row',[['btnBg','color','Button-Farbe'],['btnColor','color','Textfarbe']],null,function(p){ return !isGradBtn(p); }],['btnColor','color','Textfarbe',null,isGradBtn],['row2','row',[['btnBw','num','Rahmen (px)'],['btnBc','color','Rahmenfarbe']]],['full','toggle','Volle Breite'],['bpad','pad4','Innenabstand',{keys:['bpt','bpr','bpb','bpl'], ph:function(){ var t = F().theme || {}, y = t.btnPad!=null&&t.btnPad!==''?t.btnPad:16, x = t.btnPadX!=null&&t.btnPadX!==''?t.btnPadX:22; return [y,x,y,x]; }, hint:'Leer = Wert aus dem Theme.'}],['shadow','toggle','Schatten'],['pulse','select','Hervorheben',[['','Keine Animation'],['true','Puls (Schein)'],['shine','Lichtschimmer'],['bounce','Hüpfen'],['wiggle','Wackeln'],['breathe','Atmen'],['nudge','Stupsen']]],['pulseI','seg','Stärke',[['soft','Sanft'],['','Mittel'],['strong','Stark']],function(p){ return !!p.pulse && p.pulse !== 'false'; }]],
  summary:[['variant','select','Darstellung',[['','Zusammenfassung'],['offer','Angebot (mit Datum & Gültigkeit)']],function(p){ return !p.compact; }],['validDays','num','Gültig (Tage)',null,function(p){ return p.variant==='offer' && !p.compact; }],['compact','toggle','Kompakt (nur Gesamtpreis)'],['title','text','Titel'],['totalLabel','text','Label Gesamt',null,function(p){ return !p.compact; }],['prefix','text','Präfix (z. B. „ab“)'],['note','text','Hinweis'],['showItems','toggle','Positionen anzeigen',null,function(p){ return !p.compact; }],['sticky','toggle','Unten fixieren','Bleibt beim Scrollen am unteren Rand sichtbar, solange das Element weiter unten auf der Seite steht.']],
  box:[['count','num','Enthält die nächsten … Elemente','Die Elemente direkt darunter liegen in der Box. Mit den Pfeilen in der Element-Leiste schiebst du Elemente hinein oder heraus.'],['bxStyle','seg','Stil',[['card','Karte'],['sand','Sand'],['tint','Getönt'],['outline','Rahmen'],['glass','Glas'],['soft','Soft UI'],['solid','Farbig'],['plain','Ohne']]],['_bh','note','Hintergrund, Rahmen, Schatten, Ecken und Innenabstand stellst du unten unter „Stil → Box“ ein.']],
  social:[['whatsapp','text','WhatsApp-Nummer'],['waText','text','Erste WhatsApp-Nachricht (optional)'],['instagram','text','Instagram-Link'],['facebook','text','Facebook-Link'],['tiktok','text','TikTok-Link'],['linkedin','text','LinkedIn-Link'],['youtube','text','YouTube-Link'],['x','text','X-Link'],['telegram','text','Telegram-Link'],['mail','text','E-Mail-Adresse'],['size','range','Größe',[24,72,2,'px',40]],['chip','toggle','Mit weißem Hintergrund & Schatten'],['labels','toggle','Namen anzeigen']],
  spacer:[['height','range','Höhe',[4,160,2]]],
  divider:[],
  html:[['code','code','HTML-Code','Wird 1:1 eingefügt (z. B. Embeds, Tracking, eigenes Styling).']]
};
var TEXTY = {voices:1,seals:1,person:1,facts:1,box:1,social:1,recap:1,steps:1,reviews:1,avatars:1,loader:1,heading:1,text:1,badge:1,list:1,button:1,choice:1,input:1,testimonial:1,faq:1,trust:1,summary:1,checkbox:1,rating:1,calendar:1,countdown:1,slider:1,upload:1,signature:1};
var STYLE_KEYS = ['ff','fw','scale','lh','ls','tt','it','color','bgc','pad','padT','padR','padB','padL','brad','bwid','bc','shd','anim','delay','vis','iAcc','iAccText','iSurf','iMut','iRad','iLine','iBw','iShd','iShdC','iShdB','iShdS','iShdX','iShdY','iGap','inBg','inStyle','starColor','oCheck','oIcon','liStyle','oIconC','liColor','lblColor'];
/* Innere Gestaltung: gilt für Antworten, Felder, Kacheln, Icons … innerhalb des Elements */
var INNER_T = {voices:1, seals:1, person:1, facts:1, choice:1, rating:1, slider:1, input:1, checkbox:1, calendar:1, upload:1, signature:1, list:1, faq:1, testimonial:1, recap:1, summary:1, steps:1, countdown:1, reviews:1, avatars:1, badge:1, trust:1, loader:1, compare:1};
var SURF_T = {voices:1, seals:1, person:1, facts:1, choice:1, rating:1, input:1, calendar:1, upload:1, signature:1, faq:1, testimonial:1, recap:1, summary:1, steps:1, countdown:1};
var STYLE_INNER = [
  ['row2','row',[['iAcc','color','Akzentfarbe'],['iAccText','color','Text auf Akzent']]],
  ['row2','row',[['iSurf','color','Flächen'],['iMut','color','Nebentext']]],
  ['row2','row',[['iLine','color','Rahmenfarbe'],['iBw','num','Rahmen (px)']]],
  ['iShd','seg','Schatten',[['','Theme'],['none','Kein'],['sm','S'],['md','M'],['lg','L'],['glow','Leuchten'],['custom','Eigen']]],
  ['row2','row',[['iShdC','color','Schattenfarbe'],['iShdB','num','Unschärfe (px)']],null,function(p){ return p.iShd === 'custom'; }],
  ['row3','row',[['iShdS','num','Ausweitung'],['iShdX','num','Versatz X'],['iShdY','num','Versatz Y']],null,function(p){ return p.iShd === 'custom'; }],
  ['row2','row',[['iRad','num','Ecken (px)'],['iGap','num','Abstand (px)']]]
];
var STYLE_EXTRA = {
  choice:[['oIconC','color','Icon-Farbe'],['oIcon','seg','Icons',[['','Normal'],['sm','Klein'],['lg','Groß'],['none','Aus']]],['oCheck','toggle','Auswahl-Kreis zeigen',null,null,true]],
  rating:[['starColor','color','Farbe der Sterne',null,function(p){ return !p.style || p.style === 'stars'; }],['lblColor','color','Farbe der Beschriftung']],
  list:[['liColor','color','Icon-Farbe'],['liStyle','seg','Icon-Hintergrund',[['','Getönt'],['solid','Gefüllt'],['ring','Ring'],['plain','Ohne']]]],
  input:[['inStyle','seg','Feld-Stil',[['','Theme'],['card','Karte'],['outline','Rahmen'],['filled','Gefüllt'],['soft','Soft UI'],['glass','Glas'],['line','Linie']]],['inBg','color','Feld-Hintergrund'],['lblColor','color','Farbe der Beschriftung']],
  slider:[['lblColor','color','Farbe der Beschriftung']],
  checkbox:[['inBg','color','Kästchen-Hintergrund']]
};
var STYLE_TYPO = [['ff','font','Schrift'],['fw','seg','Stärke',[['','Std'],[400,'400'],[500,'500'],[600,'600'],[700,'700'],[800,'800']]],['scale','range','Größe',[60,180,5,'%']],['row2','row',[['lh','num','Zeilenhöhe'],['ls','num','Laufweite']]],['tt','seg','Schreibweise',[['','Normal'],['uppercase','GROSS'],['lowercase','klein']]],['it','toggle','Kursiv'],['color','color','Textfarbe']];
var STYLE_BOX = [['bgc','color','Hintergrund'],['pad','pad4','Innenabstand',{keys:['padT','padR','padB','padL'], ph:function(p){ var v = +p.pad || 0; return [v,v,v,v]; }}],['brad','range','Ecken',[0,40,1]],['row2','row',[['bwid','num','Rahmen (px)'],['bc','color','Rahmenfarbe']]],['shd','seg','Schatten',[['','Kein'],['sm','S'],['md','M'],['lg','L']]]];
var STYLE_FX = [['anim','select','Einblenden',[['none','Keine'],['fade','Einblenden'],['up','Von unten'],['left','Von rechts'],['zoom','Zoom']]],['delay','range','Verzögerung',[0,1500,50,'ms']],['vis','seg','Sichtbar auf',[['all','Allen'],['mobile','Mobil'],['desktop','Desktop']]]];
/* Verlauf-Regler nur zeigen, wenn der Button (selbst oder übers Theme) als Verlauf gestaltet ist */
function isGradBtn(p){ var th = (typeof F === 'function' && F() && F().theme) || {}; return (p.variant || th.btnVariant) === 'gradient'; }
var BNAME = {voices:'Kundenstimmen',seals:'Garantien & Siegel',person:'Ansprechpartner',facts:'Zahlen & Fakten',cover:'Titelbild',aicon:'Animiertes Icon',lottie:'Animation',box:'Box',social:'Social Media',arrow:'Hinweis-Pfeil',loader:'Lade-Animation',recap:'Auswahl-Karte',steps:'Zeitleiste',reviews:'Bewertungs-Abzeichen',avatars:'Kundenstapel',logos:'Logo-Leiste',heading:'Überschrift',text:'Text',badge:'Badge',image:'Bild',compare:'Vorher/Nachher',video:'Video',list:'Liste',testimonial:'Bewertung',trust:'Trust-Badges',faq:'FAQ',countdown:'Countdown',lottery:'Glückslos',coupon:'Gutschein',choice:'Auswahl',input:'Eingabefeld',slider:'Schieberegler',rating:'Bewertung',calendar:'Terminwahl',upload:'Datei-Upload',signature:'Unterschrift',checkbox:'Einwilligung',button:'Button',summary:'Preisübersicht',spacer:'Abstand',divider:'Trennlinie',html:'HTML'};
var BICON = {voices:'msg',seals:'shield',person:'user',facts:'gauge',cover:'image',aicon:'sparkles',lottie:'sparkles',box:'boxi',social:'share2',arrow:'arrowHint',loader:'refresh',recap:'receipt',steps:'list',reviews:'star',avatars:'users',logos:'layers',heading:'heading',text:'type',badge:'badge',image:'image',compare:'compare',video:'video',list:'list',testimonial:'quote',trust:'shield',faq:'help',countdown:'clock',lottery:'gift',coupon:'receipt',choice:'choice',input:'cursor',slider:'sliders',rating:'star',calendar:'calendar',upload:'upload',signature:'pen',checkbox:'checkbox',button:'pointer',summary:'receipt',spacer:'space',divider:'minus',html:'code'};

/* Vorschau-Geräte: echte Bildschirmbreiten in CSS-Pixeln, damit die Vorschau dem Handy entspricht */
var DEVICES = [
  {k:'iphone15', n:'iPhone 15 / 16', w:393, h:852, notch:'island', sb:54},
  {k:'iphone16pro', n:'iPhone 16 Pro', w:402, h:874, notch:'island', sb:56},
  {k:'iphonemax', n:'iPhone 15 / 16 Pro Max', w:430, h:932, notch:'island', sb:56},
  {k:'iphone13', n:'iPhone 12 – 14', w:390, h:844, notch:'notch', sb:47},
  {k:'iphonese', n:'iPhone SE', w:375, h:667, notch:'none', sb:20},
  {k:'galaxy', n:'Samsung Galaxy S24', w:360, h:780, notch:'punch', sb:36},
  {k:'pixel', n:'Google Pixel 8', w:412, h:915, notch:'punch', sb:40}
];
function curDevice(){ var k = ''; try{ k = localStorage.getItem('tt-phone') || ''; }catch(e){} return DEVICES.filter(function(d){ return d.k === k; })[0] || DEVICES[0]; }
function phoneAttrs(desk){ if(desk) return 'class="phone desk"'; var d = curDevice(); return 'class="phone n-'+d.notch+'" style="width:'+(d.w+22)+'px;height:'+(d.h+22)+'px;--sbh:'+d.sb+'px"'; }
/* Seitenleisten im Editor: Breite per Ziehen am Rand, pro Browser gespeichert */
var PANE = {l:[220, 480], r:[280, 560]};
function paneW(side){ try{ var v = +localStorage.getItem('tt-pw-' + side); return v ? Math.min(PANE[side][1], Math.max(PANE[side][0], v)) : 0; }catch(e){ return 0; } }
function paneStyle(){ var l = paneW('l'), r = paneW('r'); return (l ? '--lpw:' + l + 'px;' : '') + (r ? '--rpw:' + r + 'px;' : ''); }
document.addEventListener('pointerdown', function(e){
  var hd = e.target.closest && e.target.closest('[data-rsz]'); if(!hd || e.button !== 0) return;
  var side = hd.getAttribute('data-rsz'), body = hd.parentNode, box = body.getBoundingClientRect(), w = 0;
  e.preventDefault(); hd.setPointerCapture(e.pointerId); body.classList.add('resizing'); hd.classList.add('on');
  /* die Mitte behält mindestens 440 px, damit das Handy nicht angeschnitten wird */
  var other = (body.querySelector(side === 'l' ? '.rp' : '.lp') || {getBoundingClientRect:function(){ return {width:0}; }}).getBoundingClientRect().width, maxW = Math.max(PANE[side][0], Math.min(PANE[side][1], box.width - other - 440));
  var move = function(ev){ w = Math.round(side === 'l' ? ev.clientX - box.left : box.right - ev.clientX); w = Math.min(maxW, Math.max(PANE[side][0], w)); body.style.setProperty(side === 'l' ? '--lpw' : '--rpw', w + 'px'); };
  var up = function(){ hd.removeEventListener('pointermove', move); hd.removeEventListener('pointerup', up); hd.removeEventListener('pointercancel', up); body.classList.remove('resizing'); hd.classList.remove('on'); if(w) try{ localStorage.setItem('tt-pw-' + side, w); }catch(x){} };
  hd.addEventListener('pointermove', move); hd.addEventListener('pointerup', up); hd.addEventListener('pointercancel', up);
});
document.addEventListener('dblclick', function(e){
  var hd = e.target.closest && e.target.closest('[data-rsz]'); if(!hd) return;
  var side = hd.getAttribute('data-rsz'); try{ localStorage.removeItem('tt-pw-' + side); }catch(x){} hd.parentNode.style.removeProperty(side === 'l' ? '--lpw' : '--rpw');
});
function lpOff(){ try{ return localStorage.getItem('tt-lp') === '0'; }catch(e){ return false; } }
function renderEditor(){
  var f = F(); if(!f){ go('funnels'); return; }
  /* Ältere Funnels aus Vorlagen: feste Werte aus dem eigenen CSS in die Einstellungen übernehmen (sieht gleich aus, ist aber einstellbar) */
  if(f.status === 'live' && !f.published && !PUB_PENDING){ f.published = Object.assign({at:f.updatedAt || Date.now()}, fState(f)); save(); } /* bisheriger Stand bleibt online, bis neu veröffentlicht wird */
  if(!OPENED[f.id]){
    OPENED[f.id] = 1;
    var latest = (f.versions || [])[0];
    f._av = latest ? latest.at : 0;
    autoVersion(f);
  }
  if(T.liftCss && T.liftCss(f.theme)) touch();
  fixSel();
  var h = '<div class="ed'+(lpOff()?' lp-off':'')+'"><header class="etop">'
    + '<button class="btn ghost sm ic" data-a="nav" data-v="funnels" title="Zurück zum Dashboard">'+I('left')+'</button>'
    + '<button class="btn ghost sm ic" data-a="lpToggle" title="Elemente ein- oder ausblenden ( [ )" aria-pressed="'+(!lpOff())+'">'+I('sidebar')+'</button>'
    + '<input class="nmin" id="fname" value="'+esc(f.name)+'" size="'+Math.max(8,f.name.length)+'">'
    + '<span class="pill '+(f.status==='live'?(pubDirty(f)?'warn':'live'):'draft')+'">'+(f.status==='live'?(pubDirty(f)?'Live · Änderungen offen':'Live'):'Entwurf')+'</span><span class="sv" id="svst">'+savedLabel(savedState)+'</span><button class="btn ghost sm ic" data-a="versions" title="Versionen & Backups">'+I('history')+'</button>'
    + '<div class="sp"></div>'
    + '<div class="seg"><button class="'+(S.device==='mobile'?'on':'')+'" data-a="device" data-v="mobile" title="Mobil">'+I('mobile',15)+'</button><button class="'+(S.device==='desk'?'on':'')+'" data-a="device" data-v="desk" title="Desktop">'+I('monitor',15)+'</button></div>'
    + (S.device !== 'desk' ? '<button class="btn ghost sm devpick" data-a="devPick" title="Handy für die Vorschau wählen">'+esc(curDevice().n)+'<span class="dvw">'+curDevice().w+' px</span>'+I('chevDown',12)+'</button>' : '')
    + '<div class="vr"></div><button class="btn ghost sm ic" data-a="undo" title="Rückgängig (⌘Z)"'+(S.hist.length?'':' disabled')+'>'+I('undo')+'</button><button class="btn ghost sm ic" data-a="redo" title="Wiederholen (⌘⇧Z)"'+(S.fut.length?'':' disabled')+'>'+I('redo')+'</button><div class="vr"></div>'
    + '<button class="btn sm" data-a="preview">'+I('play',14)+'Vorschau</button><span class="pubsplit'+(pubDirty(f)?' dirty':'')+'"><button class="btn sm pri" data-a="publish">'+I('rocket',14)+'Veröffentlichen</button><button class="btn sm pri qpub" data-a="quickPublish" title="Sofort veröffentlichen, ohne Fenster" aria-label="Sofort veröffentlichen">'+I('zap',14)+I('check',14)+'</button></span></header>'
    + '<div class="ebody" style="'+paneStyle()+'"><aside class="lp" id="lp"></aside><section class="canvas" id="canvas"></section><aside class="rp" id="rp"></aside>'
    + '<div class="rsz l" data-rsz="l" role="separator" aria-orientation="vertical" aria-label="Linke Leiste breiter oder schmaler ziehen" title="Ziehen zum Anpassen · Doppelklick: Standard"></div>'
    + '<div class="rsz r" data-rsz="r" role="separator" aria-orientation="vertical" aria-label="Rechte Leiste breiter oder schmaler ziehen" title="Ziehen zum Anpassen · Doppelklick: Standard"></div></div></div>';
  $('#app').innerHTML = h;
  ensureFonts();
  renderLeft(); renderCanvas(); renderRight();
}
function renderLeft(){
  var f = F(), lp = $('#lp'); if(!lp) return;
  var h = '<div class="ptabs"><button class="'+(S.ltab==='elements'?'on':'')+'" data-a="ltab" data-v="elements">'+I('plus',14)+'Elemente</button><button class="'+(S.ltab==='pages'?'on':'')+'" data-a="ltab" data-v="pages">'+I('file',14)+'Seiten <span class="pill nos" style="padding:0 6px">'+f.pages.length+'</span></button></div><div class="pscroll">';
  if(S.ltab === 'elements'){
    var q = S.libq.toLowerCase();
    h += '<label class="search libsearch" style="min-width:0;height:34px;box-shadow:none">'+I('search')+'<input id="libq" placeholder="Element suchen …" value="'+esc(S.libq)+'"></label>';
    var groups = {}; T.LIB.forEach(function(l){ if(q && l.n.toLowerCase().indexOf(q) < 0) return; (groups[l.g] = groups[l.g] || []).push(l); });
    if(!q || 'sektion'.indexOf(q) >= 0 || T.SECTIONS.some(function(s){ return s.n.toLowerCase().indexOf(q) >= 0; })) h += '<div class="libg"><h4>Fertige Seiten</h4><div class="lib">' + T.SECTIONS.filter(function(s){ return !q || s.n.toLowerCase().indexOf(q) >= 0 || 'sektion'.indexOf(q) >= 0; }).map(function(s){ return '<div class="li wide" draggable="true" data-lib="'+s.id+'" data-a="addLib" title="Klick: als neue Seite einfügen · Ziehen: Inhalte in die aktuelle Seite übernehmen">'+'<span class="lic">'+I(s.ic)+'</span>'+esc(s.n)+'<span class="li-new">'+I('plus',12)+'Seite</span></div>'; }).join('') + '</div></div>';
    Object.keys(groups).forEach(function(g){ h += '<div class="libg"><h4>'+g+'</h4><div class="lib">' + groups[g].map(function(l){ return '<div class="li" draggable="true" data-lib="'+l.id+'" data-a="addLib" title="Klicken oder ziehen"><span class="lic">'+I(l.ic)+'</span>'+esc(l.n)+'</div>'; }).join('') + '</div></div>'; });
    h += '<p class="hint" style="text-align:center">Ziehe Elemente auf das Handy oder klicke, um sie unter dem markierten Element einzufügen.</p>';
  } else {
    var EE = flowEdges(f), RR = flowReach(f), ES = -1;
    for(var ei = f.pages.length - 1; ei > 0 && isEndPage(f, ei); ei--) ES = ei;
    h += '<div class="plist">' + f.pages.map(function(p, i){
      var es = EE[i], end = isEndPage(f, i), sub = end ? '<span class="pe end">'+I('flag',10)+'Ende</span>' + es.map(function(e){ var t = f.pages[e.to]; return '<span class="pe '+e.kind+(t?'':' bad')+'" title="'+esc(e.label)+'">'+I('right',10)+(t?(e.to+1)+' '+esc(t.name):'fehlt')+'</span>'; }).join('') : !es.length ? '<span class="pe end">Ende</span>' : es.length === 1 && es[0].kind === 'next' && es[0].to === i+1 ? '' : es.map(function(e){ var t = f.pages[e.to]; return '<span class="pe '+e.kind+(t?'':' bad')+'" title="'+esc(e.label)+'">'+I('right',10)+(t?(e.to+1)+' '+esc(t.name):'fehlt')+'</span>'; }).join('');
      return (i === ES ? '<div class="pend" role="separator"><span>Ende-Seiten</span></div>' : '') + '<div class="pitem t'+(i===S.pi?' on':'')+(end?' isend':'')+(RR[i]||p.hidden?'':' un')+(p.hidden?' hid':'')+'" draggable="true" data-pidx="'+i+'" data-a="page" data-i="'+i+'"><div class="pth">'+mini(f, i)+'</div><div class="pm"><div class="pt"><span class="n">'+(i+1)+'</span><span class="t">'+esc(p.name)+'</span><button class="ibtn peye'+(p.hidden?' off':'')+'" data-a="pHide" data-i="'+i+'" title="'+(p.hidden?'Seite einblenden':'Seite ausblenden')+'" aria-pressed="'+!!p.hidden+'">'+I(p.hidden?'eyeOff':'eye',14)+'</button><button class="ibtn" data-a="pmenu" data-i="'+i+'">'+I('more')+'</button></div><div class="ps">'+(p.hidden?'<span class="pe hid">ausgeblendet</span>':(RR[i]?'':'<span class="pe bad">nicht erreichbar</span>')+sub)+(p.ab?'<span class="pe ab'+(p.ab.on?' on':'')+'">'+I('split',11)+(p.ab.on?'A/B läuft':'A/B')+'</span>':'')+'</div><span class="c">'+p.blocks.length+' Elemente</span></div></div>'; }).join('') + '</div>'
      + '<button class="btn sm" style="width:100%;margin-top:10px;justify-content:center" data-a="addPage">'+I('plus',14)+'Seite hinzufügen</button>'
      + (PCLIP && PCLIP.page ? '<button class="btn sm" style="width:100%;margin-top:6px;justify-content:center" data-a="ppaste" title="Wird hinter der aktuellen Seite eingefügt">'+I('paste',14)+'Kopierte Seite '+esc(pclipLabel())+' einfügen</button>' : '')
      + '<p class="hint" style="margin-top:14px">Seiten per Drag &amp; Drop sortieren. Unter die Linie ziehen macht eine Seite zur Ende-Seite, z. B. eine eigene Danke-Seite je nach Antwort.</p>';
  }
  lp.innerHTML = h + '</div>';
  /* Scrollstand je Reiter merken: nach Einfügen, Ziehen oder Rückgängig bleibt die Leiste, wo sie war. Neue Suche beginnt oben. */
  var sc = $('.pscroll', lp), key = f.id + ':' + S.ltab + ':' + (S.ltab === 'elements' ? S.libq : ''), mem = S._lst || (S._lst = {});
  if(sc){ sc.scrollTop = mem[key] || 0; sc.addEventListener('scroll', function(){ mem[key] = sc.scrollTop; }, {passive:true}); }
}
function renderCanvas(keepScroll){
  if(inl) inlFinish();
  var f = F(), cv = $('#canvas'); if(!cv) return;
  var oldScr = $('#scr'), st = oldScr ? oldScr.scrollTop : 0;
  var n = f.pages.length, E = flowEdges(f)[S.pi] || [], branches = E.filter(function(e){ return e.kind !== 'next'; }).length;
  var nav = '<div class="pnav"><button class="ibtn" data-a="pprev" title="Vorherige Seite"'+(S.pi?'':' disabled')+'>'+I('left',15)+'</button>'
    + '<button class="pcur" data-a="pjump" title="Seite wählen"><span class="n">'+(S.pi+1)+'</span><span class="t">'+esc(curPage().name)+'</span><span class="of">von '+n+'</span>'+(curPage().hidden?'<span class="hidtag">'+I('eyeOff',11)+'ausgeblendet</span>':'')+I('chevDown',13)+'</button>'
    + '<button class="ibtn" data-a="pnext" title="Nächste Seite"'+(S.pi<n-1?'':' disabled')+'>'+I('right',15)+'</button>'+(curPage().ab ? '<span class="vr"></span>'+abSeg(curPage()) : '')+'<span class="vr"></span>'
    + '<button class="btn ghost sm" data-a="flow" title="Logik: Ablauf und Verzweigungen bearbeiten">'+I('branch',14)+'Logik'+(branches?'<span class="pill nos" style="padding:0 6px;margin-left:2px">'+branches+'</span>':'')+'</button>'
    + '<button class="btn ghost sm ic" data-a="addPage" title="Seite hinzufügen">'+I('plus',15)+'</button></div>';
  var t = f.theme;
  var html = FP.renderPage(f, S.pi, {edit:true, answers:{}});
  cv.innerHTML = nav
    + '<div '+phoneAttrs(S.device==='desk')+'><div class="notch"></div><div class="scr" id="scr" style="background:'+esc(t.bg)+'"><div class="sbar" style="color:'+esc(t.text)+';background:'+esc(curPage().bg||t.bg)+'"><span>9:41</span><i></i></div><div class="fp-host">'+html+'</div></div></div>'
    + '<div class="canvas-hint"><span><kbd>Entf</kbd> löschen</span><span><kbd>⌘D</kbd> duplizieren</span><span><kbd>⌘Z</kbd> rückgängig</span><span><kbd>↑</kbd><kbd>↓</kbd> verschieben</span></div>';
  var scr = $('#scr');
  if(keepScroll) scr.scrollTop = st;
  if(S.sel){ var el = scr.querySelector('.fp-b[data-bid="'+S.sel+'"]'); if(el){ el.classList.add('sel'); placeTool(el); if(!keepScroll){ var r = el.getBoundingClientRect(), sr = scr.getBoundingClientRect(); if(r.top < sr.top || r.bottom > sr.bottom) scr.scrollTop += r.top - sr.top - 80; placeTool(el); } } }
  scr.addEventListener('scroll', function(){ var el = S.sel && scr.querySelector('.fp-b.sel'); if(el) placeTool(el); });
  /* Fortschritt: beim Seitenwechsel im Editor weich vom alten zum neuen Stand laufen lassen (wie im Funnel) */
  var pgi = scr.querySelector('.fp-prog i'), pst = scr.querySelector('.fp-steps'), pk = f.id + ':' + S.pi;
  if(S._pp && S._pp.fid === f.id && S._pp.pi !== S.pi){
    if(pgi && S._pp.pct != null){ var to = pgi.style.width; pgi.style.transition = 'none'; pgi.style.width = S._pp.pct; void pgi.offsetWidth; pgi.style.transition = ''; requestAnimationFrame(function(){ pgi.style.width = to; }); }
    if(pst) pst.classList.add('demo');
  }
  S._pp = {fid:f.id, pi:S.pi, pct:pgi ? pgi.style.width : null};
  if(window.__ldStop){ window.__ldStop(); window.__ldStop = null; }
  if(scr.querySelector('[data-ld]')) window.__ldStop = FP.playLoaders(scr, f);
  if(window.__aiStop){ window.__aiStop(); window.__aiStop = null; }
  if(scr.querySelector('[data-lot],[data-ail]')) window.__aiStop = FP.playAnims(scr, f);
}
function placeTool(el){
  var scr = $('#scr'); if(!scr) return;
  var old = $('#btool'); if(old) old.remove();
  var b = selBlock(); if(!b) return;
  var tb = document.createElement('div'); tb.className = 'btool'; tb.id = 'btool';
  tb.innerHTML = '<span class="tl">'+esc(BNAME[b.type]||b.type)+'</span><button data-a="bup" title="Nach oben">'+I('chevUp')+'</button><button data-a="bdown" title="Nach unten">'+I('chevDown')+'</button><button data-a="bdup" title="Duplizieren (⌘D)">'+I('dup')+'</button><button data-a="bcopy" title="Kopieren (⌘C)">'+I('copy')+'</button><button data-a="fmtPaint" title="Format übertragen (⌥⌘C / ⌥⌘V)">'+I('brush')+'</button>'+(CLIP ? '<button data-a="bpaste" title="Kopiertes Element darunter einfügen (⌘V)">'+I('paste')+'</button>' : '')+'<button data-a="bdel" title="Löschen">'+I('trash')+'</button>';
  scr.appendChild(tb);
  var r = el.getBoundingClientRect(), sr = scr.getBoundingClientRect();
  var top = r.top - sr.top + scr.scrollTop - 38;
  if(top < scr.scrollTop + 46) top = r.bottom - sr.top + scr.scrollTop + 8;
  tb.style.top = top + 'px';
  tb.style.left = Math.max(6, Math.min(sr.width - tb.offsetWidth - 6, r.right - sr.left - tb.offsetWidth + 4)) + 'px';
}

/* ---- right panel ---- */
function renderRight(){
  var rp = $('#rp'); if(!rp) return;
  var b = selBlock();
  if(S.rtab === 'el' && !b) S.rtab = 'page';
  var tabs = [['el','Element','pointer'],['page','Seite','file'],['design','Design','palette'],['set','Funnel','settings'],['beta','Beta','sparkles']];
  var h = '<div class="ptabs">' + tabs.map(function(t){ return '<button class="'+(S.rtab===t[0]?'on':'')+'" data-a="rtab" data-v="'+t[0]+'"'+(t[0]==='el'&&!b?' style="opacity:.45"':'')+'>'+t[1]+'</button>'; }).join('') + '</div><div class="pscroll" id="rps">';
  if(S.rtab === 'el') h += panelElement(b);
  else if(S.rtab === 'page') h += panelPage();
  else if(S.rtab === 'design') h += panelDesign();
  else if(S.rtab === 'beta') h += panelBeta();
  else h += panelSettings();
  var sc = $('#rps'), st = sc ? sc.scrollTop : 0;
  rp.innerHTML = h + '</div>';
  enhancePanel(rp, S.rtab);
  $('#rps').scrollTop = st;
  if(S.rtab === 'design') fillLogoColors();
}
/* ---- Seite, Design, Funnel: einheitliche, aufklappbare Abschnitte in klaren Gruppen ----
   Häufiges oben und offen, Seltenes darunter und zu. Der Zustand bleibt pro Abschnitt gespeichert. */
var PANEL_GROUPS = {
  page:[['', ['Seite', 'Weiterleitung', 'Hintergrund']]],
  design:[['Grundlagen', ['Stil-Pakete', 'Themes', 'Farben', 'Schnellfarben', 'Typografie']], ['Elemente', ['Buttons', 'Felder & Antwortkarten', 'Tipp-Effekte']], ['Layout', ['Header & Navigation', 'Abstände', 'Desktop', 'Animation & Hintergrund']], ['Extras', ['Kontakt-Knopf', 'Chat-Modus', 'Eigenes CSS']]],
  set:[['Funnel', ['Allgemein', 'Ladezeit', 'Kunde & Freigabe', 'Personalisierung']], ['Anfragen', ['Preisberechnung', 'Besucherdaten', 'Automationen', 'Integrationen']], ['Rechtliches & Code', ['Cookie-Banner', 'Eigenes CSS']]]
};
var PANEL_OPEN = {page:{'Seite':1}, design:{'Stil-Pakete':1, 'Farben':1, 'Tipp-Effekte':1}, set:{'Allgemein':1, 'Ladezeit':1}, beta:{'Absende-Moment':1, 'Konfetti':1, 'Mikroanimationen':1, 'Eingabefelder':1, 'Fortschrittsbalken':1, 'Weiter-Button':1, 'Animiertes Icon':1}};
function enhancePanel(rp, tab){
  if(tab === 'el') return;
  var body = rp.querySelector('#rps') || rp, secs = [].slice.call(body.querySelectorAll('.psec')).filter(function(x){ return x.querySelector(':scope > h5'); });
  if(!secs.length) return;
  var title = function(sec){ var h = sec.querySelector(':scope > h5'); return [].filter.call(h.childNodes, function(n){ return n.nodeType === 3; }).map(function(n){ return n.nodeValue; }).join('').replace(/\s+/g, ' ').trim(); }; /* nur der Text, ohne Pillen oder Knöpfe */
  secs.forEach(function(sec){
    var h5 = sec.querySelector(':scope > h5'), t = title(sec), key = 'p:' + tab + ':' + (/^Seite \d/.test(t) ? 'Seite' : t), open = ACC[key] != null ? ACC[key] : !!((PANEL_OPEN[tab] || {})[t] || (PANEL_OPEN[tab] || {})[t.split(' ')[0]]);
    var wrap = document.createElement('div'), innerEl = document.createElement('div'); wrap.className = 'paccb'; innerEl.className = 'pacci';
    while(h5.nextSibling) innerEl.appendChild(h5.nextSibling);
    wrap.appendChild(innerEl); sec.appendChild(wrap);
    sec.classList.add('pacc'); sec.classList.toggle('open', open); sec.setAttribute('data-pkey', key);
    h5.setAttribute('role', 'button'); h5.setAttribute('tabindex', '0'); h5.setAttribute('aria-expanded', open);
    h5.insertAdjacentHTML('beforeend', '<span class="pchev">'+I('chevDown',14)+'</span>');
  });
  /* Gruppen: bekannte Abschnitte in fester Reihenfolge, unbekannte behalten ihren Platz am Ende */
  var groups = PANEL_GROUPS[tab]; if(!groups) return;
  var byTitle = {}; secs.forEach(function(sec){ byTitle[title(sec)] = sec; });
  var anchor = secs[0].parentNode, before = document.createComment('p'), used = {}; anchor.insertBefore(before, secs[0]); /* Marker, damit das Verschieben den Startpunkt nicht mitnimmt */
  groups.forEach(function(g){
    var members = g[1].map(function(t){ return byTitle[t] || secs.filter(function(x){ return title(x).indexOf(t + ' ') === 0; })[0]; }).filter(function(m, i, arr){ return m && arr.indexOf(m) === i; }); if(!members.length) return;
    if(g[0]){ var lab = document.createElement('div'); lab.className = 'pgrp'; lab.textContent = g[0]; anchor.insertBefore(lab, before); }
    members.forEach(function(m){ anchor.insertBefore(m, before); used[title(m)] = 1; });
  });
  var rest = secs.filter(function(sec){ return !used[title(sec)]; });
  if(rest.length && groups.length > 1){ var lab2 = document.createElement('div'); lab2.className = 'pgrp'; lab2.textContent = 'Weitere'; anchor.insertBefore(lab2, before); rest.forEach(function(m){ anchor.insertBefore(m, before); }); }
  else rest.forEach(function(m){ anchor.insertBefore(m, before); });
  before.remove();
}
document.addEventListener('click', function(e){
  var h5 = e.target.closest && e.target.closest('.pacc > h5'); if(!h5 || e.target.closest('button:not(.pchev), a, input, select, label.tgl')) return;
  var sec = h5.parentNode, on = !sec.classList.contains('open'); sec.classList.toggle('open', on); h5.setAttribute('aria-expanded', on);
  ACC[sec.getAttribute('data-pkey')] = on; try{ localStorage.setItem('tt-acc', JSON.stringify(ACC)); }catch(x){}
});
document.addEventListener('keydown', function(e){ var sa = (e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('.sa-step,.sa-tip[data-a]'); if(sa && sa === e.target){ e.preventDefault(); sa.click(); } });
document.addEventListener('keydown', function(e){ var h5 = e.target.closest && e.target.closest('.pacc > h5'); if(h5 && (e.key === 'Enter' || e.key === ' ')){ e.preventDefault(); h5.click(); } });
function pageOptions(sel, emptyLabel){ var f = F(); return '<option value="">'+esc(emptyLabel||'– Standard –')+'</option>' + f.pages.map(function(p, i){ return '<option value="'+p.id+'"'+(p.id===sel?' selected':'')+'>'+(i+1)+'. '+esc(p.name)+'</option>'; }).join(''); }
var VARK = ['text','label','question','desc','sub','quote','title','note','placeholder'];
function varMenu(btn){
  var fld = btn.closest('.fld'), inp = fld && fld.querySelector('input.inp,textarea.inp'); if(!inp) return;
  var vars = FP.vars(F()), ic = {input:'cursor', choice:'choice', slider:'sliders', rating:'star', calendar:'calendar', calc:'euro'};
  var items = vars.map(function(v){ return {k:v.key, ic:ic[v.type]||'tag', l:v.label+'  ·  {{'+v.key+'}}', fn:function(){ insertVar(inp, v.key); }}; });
  if(!items.length) items = [{k:'none', ic:'info', l:'Noch keine Eingabefelder im Funnel', fn:function(){}}];
  dropdown(btn, items);
}
function insertVar(inp, key){ insertTok(inp, '{{'+key+'}}'); }
/* Animiertes Icon in ein Textfeld einfügen: kleines Fenster mit Live-Vorschau, wächst aus dem Knopf */
var AI_SIZE = 1;
function aiSuffix(){ return AI_SIZE !== 1 ? '*' + AI_SIZE : ''; }
function animMenu(btn){
  var fld = btn.closest('.fld'), inp = fld && fld.querySelector('input.inp,textarea.inp'); if(!inp) return;
  var old = document.getElementById('aipop'); if(old){ var same = old._btn === btn; old._close(); if(same) return; }
  var m0 = inp.value.match(/\{anim:@?[\w-]{1,40}(?:\*([\d.]{1,4}))?\}/); if(m0) AI_SIZE = m0[1] ? +m0[1] : 1;
  var f = F(), lib = (f.theme && f.theme.anims) || [], pop = document.createElement('div');
  pop.id = 'aipop'; pop.className = 'aipop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Animation einfügen'); pop._btn = btn;
  pop.innerHTML = '<div class="aih">Animierte Icons</div><div class="aig">' + Object.keys(FP.ANIM_ICONS).map(function(k){ return '<button type="button" data-aiins="'+k+'" title="'+esc(FP.ANIM_ICONS[k][0])+'" aria-label="'+esc(FP.ANIM_ICONS[k][0])+'">'+FP.md('{anim:'+k+'}')+'</button>'; }).join('') + '</div>'
    + '<div class="aih">Eigene Lottie-Animationen</div>' + (lib.length ? '<div class="ail">' + lib.map(function(x){ return '<div class="ailr"><button type="button" class="ailb" data-aiins="@'+esc(x.id)+'"><span class="fp-ai fp-ail" data-ail="'+esc(x.id)+'"></span>'+esc(x.name)+'</button><button type="button" class="ibtn" data-aidel="'+esc(x.id)+'" title="Aus diesem Funnel entfernen" aria-label="Entfernen">'+I('trash',13)+'</button></div>'; }).join('') + '</div>' : '<p class="hint" style="margin:0 0 8px">Noch keine. Lade eine Lottie-Datei hoch – sie erscheint dann so groß wie der Text.</p>')
    + '<div class="aih">Größe im Text</div><div class="segf aisz">' + [[1,'1×'],[1.5,'1,5×'],[2,'2×'],[3,'3×']].map(function(x){ return '<button type="button" data-aisz="'+x[0]+'" class="'+(AI_SIZE === x[0] ? 'on' : '')+'">'+x[1]+'</button>'; }).join('') + '</div>'
    + '<button type="button" class="btn sm" data-aiadd style="width:100%;justify-content:center">'+I('upload',13)+'Lottie hinzufügen</button>'
    + '<p class="hint" style="margin:8px 0 0">Icons übernehmen Akzentfarbe und Textgröße.</p>';
  document.body.appendChild(pop);
  var r = btn.getBoundingClientRect(), w = pop.offsetWidth, left = Math.max(8, Math.min(window.innerWidth - w - 8, r.right - w));
  pop.style.left = left + 'px'; pop.style.top = (r.bottom + 6) + 'px'; pop.style.transformOrigin = Math.round(r.left + r.width / 2 - left) + 'px 0';
  var stop = FP.playAnims(pop, f);
  var outside = function(e){ if(!pop.contains(e.target) && !btn.contains(e.target)) close(); };
  var onKey = function(e){ if(e.key === 'Escape'){ close(); btn.focus(); } };
  var close = function(){ stop(); pop.remove(); document.removeEventListener('pointerdown', outside, true); document.removeEventListener('keydown', onKey); };
  pop._close = close;
  document.addEventListener('pointerdown', outside, true); document.addEventListener('keydown', onKey);
  pop.addEventListener('click', function(e){
    var z = e.target.closest('[data-aisz]');
    if(z){ AI_SIZE = +z.getAttribute('data-aisz'); pop.querySelectorAll('[data-aisz]').forEach(function(x){ x.classList.toggle('on', x === z); });
      /* Icons, die schon im Feld stehen, sofort mit anpassen */
      var nv = inp.value.replace(/\{anim:(@?[\w-]{1,40})(?:\*[\d.]{1,4})?\}/g, function(all, n){ return '{anim:' + n + aiSuffix() + '}'; });
      if(nv !== inp.value){ inp.value = nv; inp.dispatchEvent(new Event('input', {bubbles:true})); }
      return; }
    var b = e.target.closest('[data-aiins]'); if(b){ close(); insertTok(inp, '{anim:'+b.getAttribute('data-aiins')+aiSuffix()+'}'); return; }
    var d = e.target.closest('[data-aidel]'); if(d){ var id = d.getAttribute('data-aidel'); snap(true); f.theme.anims = lib.filter(function(x){ return x.id !== id; }); touch(); close(); renderCanvas(true); toast('Animation entfernt'); return; }
    if(e.target.closest('[data-aiadd]')){ close(); lottieAddModal(function(item){ insertTok(inp, '{anim:@'+item.id+aiSuffix()+'}'); }); }
  });
  var first = pop.querySelector('button'); if(first) first.focus({preventScroll:true});
}
/* ---------- Button-Icon: Auswahlfenster (Icons · Emoji · 3D · Marken · eigenes Bild) ---------- */
var BTN_IC_NAMES = {arrow:'Pfeil', chevron:'Chevron', send:'Senden', check:'Haken', calendar:'Kalender', phone:'Telefon', mail:'E-Mail', download:'Download', gift:'Geschenk', star:'Stern', heart:'Herz', lock:'Schloss', sparkle:'Funkeln', plane:'Flugzeug', google:'Google', whatsapp:'WhatsApp'};
var BTN_EMOJIS = '👉 ➡️ ✅ ✔️ 🚀 🔥 ⭐ ✨ 🎁 🎉 🏆 💡 💰 💶 🏠 🔧 🛠️ ⚙️ 📅 📞 📱 ✉️ 📝 📸 🛒 💳 ⏳ ⏰ 👍 👋 🤝 👏 ❤️ 😍 🤩 😊 🔒 🔑 🛡️ 📈 🔍 📍 🚗 ☀️ 💧 ⚡ 🌱 🌡️ 🚿 ❄️ 💯 💬 🔔 💼 🎓 🎯 👑 💎 ☕'.split(' ');
var BTN_3D = [['rocket','Rakete'],['fire','Feuer'],['star','Stern'],['sparkles','Funkeln'],['check','Haken'],['gift','Geschenk'],['party','Konfetti'],['trophy','Pokal'],['bulb','Idee'],['moneybag','Geldsack'],['euro','Euro'],['house','Haus'],['tools','Werkzeug'],['wrench','Schlüssel'],['gear','Zahnrad'],['calendar','Kalender'],['phone','Telefon'],['mobile','Handy'],['mail','Brief'],['memo','Notiz'],['camera','Kamera'],['cart','Warenkorb'],['card','Karte'],['hourglass','Sanduhr'],['alarm','Wecker'],['thumbsup','Daumen hoch'],['wave','Winken'],['handshake','Handschlag'],['clap','Applaus'],['heart','Herz'],['hearteyes','Verliebt'],['starstruck','Begeistert'],['arrow','Pfeil'],['flag','Zielflagge'],['lock','Schloss'],['key','Schlüssel'],['shield','Schild'],['chart','Wachstum'],['search','Lupe'],['pin','Ort'],['car','Auto'],['sun','Sonne'],['droplet','Tropfen'],['bolt','Strom'],['seedling','Pflanze'],['thermo','Thermometer'],['shower','Dusche'],['snow','Schneeflocke'],['brick','Ziegel'],['hundred','100'],['chat','Sprechblase'],['bell','Glocke'],['briefcase','Koffer'],['graduation','Abschluss'],['target','Ziel'],['crown','Krone'],['gem','Diamant'],['coffee','Kaffee']];
function btnIconName(p){
  var ic = p.icon != null && p.icon !== '' ? p.icon : (p.action === 'wa' ? 'whatsapp' : p.arrow === false ? 'none' : 'arrow');
  if(ic === 'none') return 'Kein Icon';
  if(ic === 'emoji') return p.iconEmoji ? 'Emoji' : 'Kein Icon';
  if(ic === 'img'){ var n = BTN_3D.filter(function(x){ return x[0] === p.iconName; })[0]; return n ? '3D · ' + n[1] : 'Eigenes Bild'; }
  if(/^br-/.test(ic)) return (FP.BRANDS[ic.slice(3)] || {}).n || ic.slice(3);
  return BTN_IC_NAMES[ic] || ic;
}
function btnIconField(p, label, ovb){
  var pv = FP.btnIcon(p);
  return '<div class="fld"><label>'+esc(label)+(ovb||'')+'</label><button type="button" class="icpick" data-a="btnIconPick" aria-haspopup="dialog"><span class="icpv">'+(pv || I('x',13))+'</span><span class="icpn">'+esc(btnIconName(p))+'</span>'+I('chevDown',14)+'</button></div>';
}
var ICPOP_TAB = 'ic';
function btnIconMenu(btn){
  var old = document.getElementById('aipop'); if(old){ var same = old._btn === btn; old._close(); if(same) return; }
  var b = selBlock(); if(!b) return;
  var p = b.props, pop = document.createElement('div');
  pop.id = 'aipop'; pop.className = 'aipop icpop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Icon wählen'); pop._btn = btn;
  var cur = p.icon != null && p.icon !== '' ? p.icon : (p.action === 'wa' ? 'whatsapp' : p.arrow === false ? 'none' : 'arrow');
  var on = function(v){ return v ? ' on' : ''; };
  var tabs = [['ic','Icons'],['em','Emoji'],['d3','3D'],['br','Marken']];
  var body = function(){
    if(ICPOP_TAB === 'em') return '<input class="inp icem" placeholder="Emoji eingeben oder einfügen" value="'+esc(cur === 'emoji' ? p.iconEmoji || '' : '')+'" aria-label="Eigenes Emoji" maxlength="16">'
      + '<div class="aig ice">' + BTN_EMOJIS.map(function(e){ return '<button type="button" class="'+on(cur === 'emoji' && p.iconEmoji === e).trim()+'" data-icv="emoji" data-ice="'+esc(e)+'" aria-label="'+esc(e)+'">'+esc(e)+'</button>'; }).join('') + '</div>';
    if(ICPOP_TAB === 'd3') return '<div class="aig ic3">' + BTN_3D.map(function(x){ return '<button type="button" class="'+on(cur === 'img' && p.iconName === x[0]).trim()+'" data-ic3="'+x[0]+'" title="'+esc(x[1])+'" aria-label="'+esc(x[1])+'"><img src="assets/icons3d/'+x[0]+'.webp" alt="" loading="lazy" width="28" height="28"></button>'; }).join('') + '</div><p class="hint" style="margin:0 0 4px">3D-Icons: Fluent Emoji von Microsoft (MIT).</p>';
    if(ICPOP_TAB === 'br') return '<div class="aig icb3">' + Object.keys(FP.BRANDS).map(function(k){ return '<button type="button" class="'+on(cur === 'br-'+k).trim()+'" data-icv="br-'+k+'" title="'+esc(FP.BRANDS[k].n || k)+'" aria-label="'+esc(FP.BRANDS[k].n || k)+'">'+FP.BRANDS[k].svg+'</button>'; }).join('') + '</div>';
    return '<div class="aig icl">' + Object.keys(FP.BTN_ICONS).concat(['whatsapp']).map(function(k){ return '<button type="button" class="'+on(cur === k).trim()+'" data-icv="'+k+'" title="'+esc(BTN_IC_NAMES[k] || k)+'" aria-label="'+esc(BTN_IC_NAMES[k] || k)+'">'+(k === 'whatsapp' ? FP.WA : FP.BTN_ICONS[k])+'</button>'; }).join('') + '</div>';
  };
  var paint = function(){
    pop.innerHTML = '<div class="segf ictabs" role="tablist">' + tabs.map(function(t){ return '<button type="button" role="tab" aria-selected="'+(ICPOP_TAB === t[0])+'" class="'+(ICPOP_TAB === t[0] ? 'on' : '')+'" data-ictab="'+t[0]+'">'+t[1]+'</button>'; }).join('') + '</div>'
      + '<div class="icbody">' + body() + '</div>'
      + '<div class="icfoot"><label class="btn sm">'+I('upload',13)+'Eigenes Bild<input type="file" accept="image/png,image/webp,image/svg+xml,image/jpeg,image/gif" hidden data-icup></label><button type="button" class="btn sm ghost" data-icv="none">'+I('x',13)+'Kein Icon</button></div>';
    var em = pop.querySelector('.icem');
    if(em){ em.addEventListener('keydown', function(e){ if(e.key === 'Enter'){ e.preventDefault(); if(em.value.trim()) apply({icon:'emoji', iconEmoji:em.value.trim()}); } }); em.addEventListener('change', function(){ if(em.value.trim()) apply({icon:'emoji', iconEmoji:em.value.trim()}, true); }); }
  };
  /* keep = Fenster offen lassen (z. B. beim Tippen eines Emojis) */
  var apply = function(o, keep){
    snap(true);
    ['iconEmoji','iconImg','iconName'].forEach(function(k){ delete p[k]; });
    Object.assign(p, o); touch(); renderCanvas(true);
    if(!keep){ close(); renderRight(); var t = document.querySelector('[data-a="btnIconPick"]'); if(t) t.focus({preventScroll:true}); }
  };
  document.body.appendChild(pop); paint();
  var place = function(){ var r = btn.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight, left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left)), top = r.bottom + 6;
    if(top + h > window.innerHeight - 8 && r.top - h - 6 > 8){ top = r.top - h - 6; pop.style.transformOrigin = Math.round(r.left + r.width / 2 - left) + 'px 100%'; } else pop.style.transformOrigin = Math.round(r.left + r.width / 2 - left) + 'px 0';
    pop.style.left = left + 'px'; pop.style.top = Math.max(8, Math.min(top, window.innerHeight - h - 8)) + 'px'; };
  place();
  var outside = function(e){ if(!pop.contains(e.target) && !btn.contains(e.target)) close(); };
  var onKey = function(e){ if(e.key === 'Escape'){ close(); btn.focus(); } };
  var close = function(){ pop.remove(); document.removeEventListener('pointerdown', outside, true); document.removeEventListener('keydown', onKey); };
  pop._close = close;
  document.addEventListener('pointerdown', outside, true); document.addEventListener('keydown', onKey);
  pop.addEventListener('click', function(e){
    var t = e.target.closest('[data-ictab]'); if(t){ ICPOP_TAB = t.getAttribute('data-ictab'); paint(); place(); var f0 = pop.querySelector(ICPOP_TAB === 'em' ? '.icem' : '.icbody button'); if(f0) f0.focus({preventScroll:true}); return; }
    var v = e.target.closest('[data-icv]');
    if(v){ var val = v.getAttribute('data-icv'); if(val === 'emoji') return apply({icon:'emoji', iconEmoji:v.getAttribute('data-ice')}); return apply({icon:val}); }
    var d = e.target.closest('[data-ic3]');
    if(d){ var k = d.getAttribute('data-ic3');
      fetch('assets/icons3d/' + k + '.webp').then(function(r){ if(!r.ok) throw 0; return r.blob(); }).then(function(bl){ var rd = new FileReader(); rd.onload = function(){ apply({icon:'img', iconImg:rd.result, iconName:k}); }; rd.readAsDataURL(bl); }).catch(function(){ toast('Icon konnte nicht geladen werden'); });
    }
  });
  pop.addEventListener('change', function(e){
    if(!e.target.matches('[data-icup]')) return; var file = e.target.files[0]; if(!file) return;
    if(file.size > 4e6){ toast('Bild zu groß (max. 4 MB)'); return; }
    readImage(file, 192, function(data){ if(data.length > 300000){ toast('Bild ist zu groß für ein Icon – bitte kleiner wählen'); return; } apply({icon:'img', iconImg:data}); });
  });
  var first = pop.querySelector('.icbody .on') || pop.querySelector('.ictabs .on'); if(first) first.focus({preventScroll:true});
}
function lottieAddModal(done){
  var f = F(), data = '';
  modal({title:'Lottie-Animation hinzufügen', sub:'Für animierte Icons im Text. Die Datei wird im Funnel gespeichert.', size:'sm',
    body:'<div class="fld"><label>Name</label><input class="inp" id="lotn" placeholder="z. B. Daumen hoch"></div>'
      + '<div class="fld"><label>Datei (.json)</label><label class="btn sm" style="width:100%;justify-content:center">'+I('upload',13)+'<span id="lotf">Lottie-Datei wählen</span><input type="file" accept=".json,application/json" id="lotup" hidden></label></div>'
      + '<div class="fld"><label>Oder Link zur .json-Datei</label><input class="inp" id="lotu" placeholder="https://…/animation.json"><div class="hint">Bei LottieFiles „Lottie JSON“ wählen. Für kleine Icons eignen sich einfache Animationen unter 100 KB.</div></div>',
    foot:'<button class="btn" data-close>Abbrechen</button><button class="btn pri" data-lotok>Hinzufügen</button>',
    onOpen:function(el, close){
      el.querySelector('#lotup').addEventListener('change', function(e){
        var file = e.target.files[0]; if(!file) return; if(file.size > 1.5e6){ toast('Lottie-Datei zu groß (max. 1,5 MB)'); return; }
        var rd = new FileReader(); rd.onload = function(){ try{ var j = JSON.parse(rd.result); if(!j.layers) throw 0; data = rd.result; el.querySelector('#lotf').textContent = file.name; var n = el.querySelector('#lotn'); if(!n.value) n.value = file.name.replace(/\.json$/i, '').replace(/[-_]+/g, ' '); }catch(x){ toast('Das ist keine gültige Lottie-Datei'); } };
        rd.readAsText(file);
      });
      el.querySelector('[data-lotok]').addEventListener('click', function(){
        var url = el.querySelector('#lotu').value.trim(), name = el.querySelector('#lotn').value.trim() || 'Animation';
        if(!data && !/^https?:\/\/\S+$/.test(url)){ toast('Bitte eine Datei wählen oder einen Link einfügen'); return; }
        var item = {id:uid(), name:name}; if(data) item.json = data; else item.src = url;
        snap(true); f.theme.anims = ((f.theme && f.theme.anims) || []).concat([item]); touch(); close(); done(item); renderCanvas(true); toast('„'+name+'“ hinzugefügt');
      });
    }});
}
function insertTok(inp, tok0){
  var tok = tok0, st = inp.selectionStart != null ? inp.selectionStart : inp.value.length, en = inp.selectionEnd != null ? inp.selectionEnd : st;
  var before = inp.value.slice(0, st), after = inp.value.slice(en);
  if(before && !/[\s(„"]$/.test(before)) tok = ' ' + tok;
  if(after && !/^[\s,.;:!?)“"]/.test(after)) tok = tok + ' ';
  inp.value = before + tok + after; inp.focus(); var pos = (before + tok).length; inp.setSelectionRange(pos, pos);
  inp.dispatchEvent(new Event('input', {bubbles:true}));
}
function field(spec, p, scope){
  var k = spec[0], type = spec[1], label = spec[2], extra = spec[3], show = spec[4];
  if(show && !show(p)) return '';
  if(type === 'row') return '<div class="'+(label.length===3?'row3':'row2')+'">' + label.map(function(s){ return field(s, p, scope); }).join('') + '</div>';
  var v = p[k], a = 'data-'+scope+'="'+k+'"', hint = (typeof extra === 'string') ? '<div class="hint">'+esc(extra)+'</div>' : '';
  var ov = scope === 'p' && k && k.charAt(0) !== '_' && type !== 'pad4' && setVal(v) && (DESIGN_K[k] || STYLE_KEYS.indexOf(k) >= 0), ovb = ov ? '<button type="button" class="ovr" data-a="clearProp" data-scope="p" data-k="'+k+'" title="Für dieses Element geändert – zurück zum Theme" aria-label="Zurücksetzen"></button>' : '';
  var w = function(inner, noLabel){ return '<div class="fld'+(ov?' is-ov':'')+'">'+(noLabel?'':'<label>'+esc(label)+ovb+'</label>')+inner+hint+'</div>'; };
  var wv = function(inner){ return '<div class="fld"><div class="flh"><label>'+esc(label)+'</label><span class="flbtns"><button class="varbtn" data-a="insAnim" title="Animiertes Icon einfügen – wie ein Emoji, nur bewegt">'+I('sparkles',12)+'Animation</button><button class="varbtn" data-a="insVar" title="Eingabe des Besuchers einfügen, z. B. seinen Vornamen">'+I('user',12)+'Variable</button></span></div>'+inner+hint+'</div>'; };
  switch(type){
    case 'text': return VARK.indexOf(k) >= 0 && scope === 'p' ? wv('<input class="inp" '+a+' value="'+esc(v)+'">') : w('<input class="inp" '+a+' value="'+esc(v)+'">');
    case 'textarea': if(k === 'waText' && scope === 'p') return '<div class="fld"><div class="flh"><label>'+esc(label)+'</label><span class="flbtns"><button class="varbtn" data-a="insVar" title="Eingabe des Besuchers einfügen, z. B. {{antworten}} für alle Antworten">'+I('user',12)+'Variable</button></span></div><textarea class="inp" '+a+' rows="4">'+esc(v)+'</textarea>'+hint+'</div>';
      return VARK.indexOf(k) >= 0 && scope === 'p' ? wv('<textarea class="inp" '+a+' rows="3">'+esc(v)+'</textarea>') : w('<textarea class="inp" '+a+' rows="3">'+esc(v)+'</textarea>');
    case 'code': return w('<textarea class="inp" '+a+' rows="6" style="font-family:ui-monospace,monospace;font-size:var(--fs-12)">'+esc(v)+'</textarea>');
    case 'num': return w('<input class="inp" type="number" '+a+' data-num value="'+(v==null?'':esc(v))+'" step="any">');
    case 'lh': var lhd = b0lh(p); return w('<input class="inp" type="number" '+a+' data-num value="'+(v==null?'':esc(v))+'" step="0.05" min="0.8" max="3" placeholder="'+lhd+'">');
    case 'note': return '<div class="hint" style="margin:-2px 0 12px">'+esc(label)+'</div>';
    case 'lottie': return w('<div class="upl">'+(v ? '<span class="pill">Eigene Datei geladen</span>' : '')+'<label class="btn sm">'+I('upload',13)+(v ? 'Ersetzen' : 'Lottie-Datei (.json)')+'<input type="file" accept=".json,application/json" data-lottie="'+k+'"></label>'+(v ? '<button class="ibtn" data-a="clearProp" data-scope="'+scope+'" data-k="'+k+'" title="Entfernen">'+I('trash')+'</button>' : '')+'</div>');
    case 'imgstrings': return w((v||[]).map(function(x, i){ var isImg = /^(https?:|data:|\/)/.test(x); return '<div class="strl">'+(isImg ? '<span class="sthumb" style="background-image:url(&quot;'+esc(x)+'&quot;)"></span><input class="inp" value="'+(/^data:/.test(x) ? 'Hochgeladenes Bild' : esc(x))+'" disabled>' : '<input class="inp" data-arr="'+k+'" data-ai="'+i+'" value="'+esc(x)+'">')+'<button class="ibtn" data-a="arrDel" data-k="'+k+'" data-i="'+i+'" title="Entfernen">'+I('x')+'</button></div>'; }).join('')
      + '<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn sm" data-a="arrAdd" data-k="'+k+'">'+I('plus',13)+'Text</button><label class="btn sm">'+I('upload',13)+'Bild hochladen<input type="file" accept="image/*" data-arrimg="'+k+'"></label>'+libraryButton()+'</div>');
    case 'pad4':
      var pk = extra.keys, pph = typeof extra.ph === 'function' ? extra.ph(p) : (extra.ph || [0,0,0,0]), pnames = ['Oben','Rechts','Unten','Links'];
      var pset = pk.some(function(x){ return p[x] !== undefined && p[x] !== ''; });
      return '<div class="fld"><div class="flh"><label>'+esc(label)+'</label><button class="varbtn" data-a="padLink" data-scope="'+scope+'" data-keys="'+pk.join(',')+'" data-mode="'+(pset?'reset':'all')+'" title="'+(pset?'Alle Seiten zurücksetzen':'Oben auf alle Seiten übernehmen')+'">'+(pset?I('x',12)+'Zurücksetzen':I('link',12)+'Alle gleich')+'</button></div><div class="pad4">'
        + pk.map(function(x, i){ var pv = p[x]; return '<label><input class="inp" type="number" min="0" max="120" inputmode="numeric" data-'+scope+'="'+x+'" data-num value="'+(pv==null?'':esc(pv))+'" placeholder="'+esc(pph[i])+'" aria-label="'+esc(label)+' '+pnames[i]+'"><span>'+pnames[i]+'</span></label>'; }).join('')
        + '</div>'+(extra.hint?'<div class="hint">'+esc(extra.hint)+'</div>':'')+'</div>';
    case 'range': var un = extra[3] != null ? extra[3] : (k==='stars'||k==='max'?'':'px'), rdef = extra[4] == null ? extra[0] : (typeof extra[4] === 'function' ? extra[4]() : extra[4]); return w('<div class="rng"><input type="range" '+a+' data-num data-unit="'+un+'" min="'+extra[0]+'" max="'+extra[1]+'" step="'+extra[2]+'" value="'+(v==null||v===''?rdef:v)+'"><span>'+(v==null||v===''?rdef:v)+un+'</span></div>');
    case 'btnicon': return btnIconField(p, label, ovb);
    case 'font': return w(fontSelect(scope, k, v || '', true));
    case 'select': return w('<select class="inp" '+a+' data-rp>'+extra.map(function(o){ return '<option value="'+o[0]+'"'+(String(v)===String(o[0])?' selected':'')+'>'+esc(o[1])+'</option>'; }).join('')+'</select>');
    case 'seg': return w('<div class="segf">'+extra.map(function(o){ return '<button data-a="seg" data-scope="'+scope+'" data-k="'+k+'" data-v="'+esc(o[0])+'" data-t="'+(typeof o[0])+'" class="'+(String(v==null?'':v)===String(o[0])?'on':'')+'">'+esc(o[1])+'</button>'; }).join('')+'</div>');
    case 'icpick': return w('<div class="icgrid">'+Object.keys(FP.ICONS).map(function(nm){ return '<button class="icb'+(v===nm?' on':'')+'" data-a="seg" data-scope="'+scope+'" data-k="'+k+'" data-v="'+nm+'" data-t="string" title="'+nm+'" aria-label="'+nm+'">'+FP.ICONS[nm]+'</button>'; }).join('')+'</div>');
    case 'arrows': return w('<div class="icgrid arrp" role="group" aria-label="'+esc(label)+'">'+[['curve','Bogen'],['swoop','Schwung'],['hook','Haken'],['step','Stufe'],['straight','Gerade'],['wave','Welle'],['loop','Schleife'],['spiral','Doppelschleife']].map(function(o){ var d = FP.ARROWS[o[0]].d, on = (v || 'curve') === o[0]; return '<button type="button" class="icb'+(on?' on':'')+'" aria-pressed="'+on+'" data-a="seg" data-scope="'+scope+'" data-k="'+k+'" data-v="'+o[0]+'" data-t="string" title="'+o[1]+'" aria-label="'+o[1]+'"><svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/><path d="'+FP.arrowHead(d, 22)+'"/></svg></button>'; }).join('')+'</div>');
    case 'sec': return '<div class="flab fsec">'+esc(label)+'</div>';
    case 'color': return w('<div style="display:flex;gap:6px">'+colorField(scope, k, v||'')+(v?'<button class="ibtn" data-a="clearProp" data-scope="'+scope+'" data-k="'+k+'" title="Zurücksetzen">'+I('x')+'</button>':'')+'</div>');
    case 'toggle': var inv = spec[5] === true; return '<label class="tgl"><span>'+esc(label)+'</span><input type="checkbox" '+a+' data-bool data-rp'+(inv ? ' data-inv' : '')+((inv ? v !== false : v)?' checked':'')+'><span class="sw"></span></label>'+(hint?'<div style="margin:-6px 0 12px">'+hint+'</div>':'');
    case 'image': return w('<div class="upl"><div class="pv" style="'+(v?'background-image:url(&quot;'+esc(v)+'&quot;)':'')+'">'+(v?'':I('image'))+'</div><label class="btn sm">'+I('upload',13)+(v?'Ersetzen':'Hochladen')+'<input type="file" accept="image/*" data-img="'+k+'" data-scope="'+scope+'"></label>'+libraryButton()+(v?'<button class="ibtn" data-a="clearProp" data-scope="'+scope+'" data-k="'+k+'" title="Entfernen">'+I('trash')+'</button>':'')+'</div>');
    case 'key': return '<div class="fld"><label>'+esc(label)+'</label><input class="inp" '+a+' value="'+esc(v)+'" placeholder="automatisch" style="font-family:ui-monospace,monospace;font-size:var(--fs-12)"><div class="hint">Für Variablen ({{'+esc(v||'schluessel')+'}}), Webhook &amp; Export.</div></div>';
    case 'page': return w('<select class="inp" '+a+'>'+pageOptions(v, 'Nächste Seite (Standard)')+'</select>');
    case 'strings': return w((v||[]).map(function(s, i){ return '<div class="strl"><input class="inp" data-arr="'+k+'" data-ai="'+i+'" value="'+esc(s)+'"><button class="ibtn" data-a="arrDel" data-k="'+k+'" data-i="'+i+'">'+I('x')+'</button></div>'; }).join('') + '<button class="btn sm" data-a="arrAdd" data-k="'+k+'">'+I('plus',13)+'Hinzufügen</button>');
    /* Liste aus Einträgen mit mehreren Feldern; welche Felder, steht in extra.f */
    case 'objs': return w((v||[]).map(function(it, i){ return '<div class="oped open objs"><div class="oh"><b>'+(i + 1)+'</b><span></span><button class="ibtn" data-a="olUp" data-k="'+k+'" data-i="'+i+'" title="Nach oben" aria-label="Nach oben"'+(i ? '' : ' disabled')+'>'+I('chevUp',14)+'</button><button class="ibtn" data-a="arrDel" data-k="'+k+'" data-i="'+i+'" title="Entfernen" aria-label="Entfernen">'+I('trash',14)+'</button></div><div class="ob">'+extra.f.map(function(fd){
        var at = 'class="inp" data-ol="'+k+'" data-oi="'+i+'" data-ok="'+fd[0]+'" aria-label="'+esc(fd[2])+'"', val = it[fd[0]];
        if(fd[1] === 'area') return '<div class="fld"><textarea '+at+' rows="3" placeholder="'+esc(fd[2])+'">'+esc(val || '')+'</textarea></div>';
        if(fd[1] === 'sel') return '<div class="fld"><select '+at+'>'+fd[3].map(function(o){ return '<option value="'+o[0]+'"'+(String(val) === String(o[0]) ? ' selected' : '')+'>'+esc(o[1])+'</option>'; }).join('')+'</select></div>';
        if(fd[1] === 'img') return '<div class="upl">'+(val ? '<div class="pv" style="background-image:url(&quot;'+esc(val)+'&quot;)"></div>' : '')+'<label class="btn sm">'+I('upload',13)+(val ? 'Ersetzen' : esc(fd[2]))+'<input type="file" accept="image/*" data-olimg="'+k+'" data-oi="'+i+'" data-ok="'+fd[0]+'"></label>'+libraryButton()+(val ? '<button class="ibtn" data-a="olImgDel" data-k="'+k+'" data-i="'+i+'" data-ok="'+fd[0]+'" title="Bild entfernen" aria-label="Bild entfernen">'+I('x')+'</button>' : '')+'</div>';
        return '<div class="fld"><input '+at+' value="'+esc(val == null ? '' : val)+'" placeholder="'+esc(fd[2])+'"></div>'; }).join('')+'</div></div>'; }).join('') + '<button class="btn sm" data-a="olAdd" data-k="'+k+'">'+I('plus',13)+esc(extra.add)+'</button>');
    case 'faq': return w((v||[]).map(function(it, i){ return '<div class="oped open" style="padding:8px"><div style="display:flex;gap:6px;margin-bottom:6px"><input class="inp" data-faq="'+i+'" data-fk="q" value="'+esc(it.q)+'" placeholder="Frage"><button class="ibtn" data-a="faqDel" data-i="'+i+'">'+I('x')+'</button></div><textarea class="inp" data-faq="'+i+'" data-fk="a" rows="2" placeholder="Antwort">'+esc(it.a)+'</textarea></div>'; }).join('') + '<button class="btn sm" data-a="faqAdd">'+I('plus',13)+'Frage hinzufügen</button>');
    case 'days': var wd = [[1,'Mo'],[2,'Di'],[3,'Mi'],[4,'Do'],[5,'Fr'],[6,'Sa'],[0,'So']]; return w('<div class="segf">'+wd.map(function(d){ return '<button data-a="dayTgl" data-v="'+d[0]+'" class="'+((v||[]).indexOf(d[0])>=0?'on':'')+'">'+d[1]+'</button>'; }).join('')+'</div>');
    case 'options': return w(optionsEditor(p));
    case 'emojis': var em = FP.emojiList(p); return w('<input class="inp emoji-in" '+a+' value="'+esc(v||'')+'" placeholder="'+esc(em.join(' '))+'"><div class="emo-pre">'+['😥 🙁 😐 🙂 😀','👎 👍','😡 😕 😐 😊 😍','🐒 🦁 🐘','⭐ ⭐⭐ ⭐⭐⭐'].map(function(x){ return '<button data-a="emoSet" data-v="'+esc(x)+'">'+esc(x)+'</button>'; }).join('')+'</div><div class="hint">Emojis mit Leerzeichen trennen – jedes steht für eine Stufe (links = schlechteste). Leer lassen für den Standard-Satz.</div>');
    case 'routes': var mxr = FP.rateMax(p); return w((v||[]).map(function(r, i){ return '<div class="strl" style="align-items:center"><span class="hint" style="margin:0">von</span><input class="inp" type="number" min="1" max="'+mxr+'" style="width:52px" data-rr="'+i+'" data-rk="min" value="'+r.min+'"><span class="hint" style="margin:0">bis</span><input class="inp" type="number" min="1" max="'+mxr+'" style="width:52px" data-rr="'+i+'" data-rk="max" value="'+r.max+'"><select class="inp" data-rr="'+i+'" data-rk="goto" style="flex:1;min-width:0">'+pageOptions(r.goto,'Seite wählen …')+'</select><button class="ibtn" data-a="rrDel" data-i="'+i+'">'+I('x')+'</button></div>'; }).join('') + '<button class="btn sm" data-a="rrAdd">'+I('plus',13)+'Regel hinzufügen</button><div class="hint">Z. B. 1–3 → Seite „Problem“, 4–'+mxr+' → „Das freut uns“. Ohne passende Regel geht es zur nächsten Seite.</div>');
  }
  return '';
}
function optionsEditor(p){
  var openSet = S.openOpts || {};
  return (p.options||[]).map(function(o, i){
    return '<div class="oped'+(openSet[o.id]?' open':'')+'"><div class="oh"><input class="em" data-o="icon" data-oi="'+i+'" value="'+esc(o.icon||'')+'" placeholder="😀" title="Emoji"><input class="ol" data-o="label" data-oi="'+i+'" value="'+esc(o.label)+'">'
      + (o.goto?'<span title="Springt zu Seite" style="color:var(--a)">'+I('branch',13)+'</span>':'')
      + ((+o.price||+o.unitPrice)?'<span class="opr" title="'+(p.showPrices?'Preis wird angezeigt':'Preis nur intern')+'">'+(+o.price?'+'+FP.money(o.price,(F().settings||{}).currency):FP.money(o.unitPrice,(F().settings||{}).currency)+'/'+(o.unitLabel||'Einh.'))+(p.showPrices?'':' '+I('eye',11))+'</span>':'')
      + '<button class="ibtn" data-a="optToggle" data-oid="'+o.id+'" title="Details, Preis & Logik">'+I('settings')+'</button><button class="ibtn" data-a="optMove" data-i="'+i+'" data-d="-1" title="Nach oben">'+I('chevUp')+'</button><button class="ibtn" data-a="optDel" data-i="'+i+'" title="Entfernen">'+I('x')+'</button></div>'
      + '<div class="ob"><div class="fld"><label>Untertitel</label><input class="inp" data-o="sub" data-oi="'+i+'" value="'+esc(o.sub||'')+'"></div>'
      + '<div class="row2"><div class="fld"><label>Festpreis (+)</label><input class="inp" type="number" data-o="price" data-oi="'+i+'" data-num value="'+(o.price||'')+'" placeholder="0"></div><div class="fld"><label>Preis pro Einheit</label><input class="inp" type="number" data-o="unitPrice" data-oi="'+i+'" data-num value="'+(o.unitPrice||'')+'" placeholder="0"></div></div>'
      + '<div class="row2"><div class="fld"><label>Einheit (Anzeige)</label><input class="inp" data-o="unitLabel" data-oi="'+i+'" value="'+esc(o.unitLabel||'')+'" placeholder="m²"></div><div class="fld"><label>Punkte (Quiz)</label><input class="inp" type="number" data-o="score" data-oi="'+i+'" data-num value="'+(o.score||'')+'" placeholder="0"></div></div>'
      + (openSet[o.id] ? '<div class="fld"><label>Icon</label><div class="icgrid">' + [''].concat(Object.keys(FP.ICONS)).map(function(nm){ return '<button class="icb'+((o.ic||'')===nm?' on':'')+'" data-a="optIc" data-i="'+i+'" data-v="'+nm+'" title="'+(nm||'Kein Icon')+'" aria-label="'+(nm||'Kein Icon')+'">'+(nm ? FP.ICONS[nm] : I('x',12))+'</button>'; }).join('') + '</div><div class="hint">Ersetzt das Emoji. Die Farbe kommt aus dem Theme.</div></div>' : '')
      + '<div class="fld"><label>Bei Auswahl springen zu</label><select class="inp" data-o="goto" data-oi="'+i+'">'+pageOptions(o.goto,'Keine Verzweigung')+'</select></div>'
      + ((p.layout==='image'||p.layout==='cover')&&o.img?'<div class="fld"><label>Bildausschnitt</label><select class="inp" data-o="pos" data-oi="'+i+'">'+[['','Mitte'],['top','Oben'],['bottom','Unten'],['left','Links'],['right','Rechts']].map(function(x){ return '<option value="'+x[0]+'"'+((o.pos||'')===x[0]?' selected':'')+'>'+x[1]+'</option>'; }).join('')+'</select></div>':'')
      + (p.layout==='chips'?'<div class="row3">'+[['col','Farbe'],['cbg','Hintergrund'],['ctx','Text']].map(function(x){ return '<div class="fld"><label>'+x[1]+'</label><div class="colr"><input type="color" data-o="'+x[0]+'" data-oi="'+i+'" value="'+esc(toHex(o[x[0]]||'#7c3aed'))+'"><input type="text" data-o="'+x[0]+'" data-oi="'+i+'" value="'+esc(o[x[0]]||'')+'" placeholder="Theme"></div></div>'; }).join('')+'</div><div class="hint" style="margin:-4px 0 10px">„Farbe“ färbt Icon und Text und ergibt einen hellen Hintergrund. Hintergrund und Text überschreiben das einzeln.</div>':'')
      + ((p.layout==='image'||p.layout==='cover')?'<div class="fld"><label>Bild</label><div class="upl"><div class="pv" style="'+(o.img?'background-image:url(&quot;'+esc(o.img)+'&quot;)':'')+'">'+(o.img?'':I('image'))+'</div><label class="btn sm">'+I('upload',13)+'Hochladen<input type="file" accept="image/*" data-optimg="'+i+'"></label>'+libraryButton()+(o.img?'<button class="ibtn" data-a="optImgDel" data-i="'+i+'">'+I('trash')+'</button>':'')+'</div></div>':'')
      + '</div></div>';
  }).join('') + '<button class="btn sm" data-a="optAdd">'+I('plus',13)+'Antwort hinzufügen</button>';
}
/* ================= Element-Panel: Inhalt · Design · Mehr =================
   Inhalt = was drinsteht. Design = wie es aussieht (aufklappbare Abschnitte, jeder Regler nur einmal).
   Mehr = Verhalten, Sichtbarkeit, Feld-Schlüssel. Leere Werte kommen aus dem Theme, geänderte zeigen einen Punkt mit Zurücksetzen. */
/* Smiley-Pille: Text darunter ('' wechselnd, 'ends' nur links/rechts, 'none' keiner) */
function pillMode(p){ return p.pillText || ''; }
/* Tipp-Effekte: Funnel (Design) → Seite → Element */
var TAP_T = {choice:1, rating:1, checkbox:1, button:1};
var TAP_GRADS = [['#5b3df5','#ff6f8e','Violett – Pink'],['#ff6f8e','#ffb35e','Pink – Orange'],['#06b6d4','#6366f1','Türkis – Indigo'],['#10b981','#a3e635','Grün – Limette'],['#f59e0b','#ef4444','Gelb – Rot'],['#111827','#6b7280','Graphit']];
function tapName(k){ var o = FP.TAP_STYLES.filter(function(x){ return x[0] === k; })[0]; return o ? o[1] : 'Aus'; }
function tapOpts(inherit){ return (inherit ? [['','Wie im Funnel'],['none','Aus']] : [['','Aus']]).concat(FP.TAP_STYLES); }
function tapHint(k, fallback){ return '<div class="hint" style="margin:-6px 0 12px">'+esc(FP.TAP_HINT[k] || fallback || '')+'</div>'; }
function tapColors(o, scope, kC, k1, k2, inherit){
  var c = o[kC] || '', prim = (F().theme || {}).primary || '#4b4bf0';
  var h = field([kC,'seg','Farbe',(inherit ? [['','Wie im Funnel'],['main','Hauptfarbe']] : [['','Hauptfarbe']]).concat([['custom','Eigene'],['grad','Verlauf']])], o, scope);
  if(c === 'custom') h += '<div class="fld"><label>Eigene Farbe</label>'+colorField(scope, k1, o[k1] || prim)+'</div>';
  if(c === 'grad') h += '<div class="row2"><div class="fld"><label>Verlauf von</label>'+colorField(scope, k1, o[k1] || prim)+'</div><div class="fld"><label>Verlauf bis</label>'+colorField(scope, k2, o[k2] || '#ff6f8e')+'</div></div>'
    + '<div class="tgrads" role="group" aria-label="Fertige Verläufe">'+TAP_GRADS.map(function(g){ var on = (o[k1] || '').toLowerCase() === g[0] && (o[k2] || '').toLowerCase() === g[1]; return '<button type="button" class="tgrad'+(on ? ' on' : '')+'" data-a="tapGrad" data-scope="'+scope+'" data-k1="'+k1+'" data-k2="'+k2+'" data-v="'+g[0]+','+g[1]+'" title="'+esc(g[2])+'" aria-label="'+esc(g[2])+'" style="background:linear-gradient(120deg,'+g[0]+','+g[1]+')"></button>'; }).join('')+'</div>';
  return h;
}
function tapTry(v, label){ return '<button class="btn sm" data-a="fxTry" data-v="'+v+'">'+I('play',13)+label+'</button>'; }
function tapBlockHtml(b){
  var p = b.props, isBtn = b.type === 'button', inh = FP.TAP_STYLES.filter(function(x){ var c = FP.tapCfg(F().theme, curPage(), null, isBtn); return c && x[0] === c.k; })[0];
  var h = field(['tapFx','select','Effekt beim Antippen',tapOpts(true)], p, 'p');
  h += p.tapFx && p.tapFx !== 'none' ? tapHint(p.tapFx) : tapHint('', p.tapFx === 'none' ? 'Für dieses Element aus.' : 'Aus Seite oder Design: '+(inh ? inh[1] : 'Aus')+'.');
  if(b.type === 'rating' && p.tapFx && !FP.TAP_RATE[p.tapFx] && p.tapFx !== 'none') h += '<div class="hint" style="margin:-6px 0 12px">Bei Bewertungen wirken nur Gummi, Funken, Sterne, Konfetti und Kippen.</div>';
  if(p.tapFx && p.tapFx !== 'none') h += tapColors(p, 'p', 'tapC', 'tapC1', 'tapC2', true)
    + '<div class="fmtbar">'+tapTry('el', 'Zeigen')+'<button class="btn sm" data-a="tapAll">'+I('copy',13)+'Für ganzen Funnel</button></div>';
  return h;
}
var DESIGN_K = {};
('hl level size lh variant upper bleed ratio height radius fit edgeTop edgeTopH edgeTopFlip edgeBot edgeBotH edgeBotFlip icon iconLeft iconEdge btnBg btnColor btnBw btnBc bSize icColor full bpad shadow pulse pulseI gradA gradB gradAng radiusOn '
 + 'faceStyle faceNoText faceBare faceEnds cols colsD optAlign optFw optSubFw zoom coverFade coverAlign coverFadeS coverTx coverSize coverRad chipStyle chipArr chipIcon chipGrad chipRad chipSize '
 + 'calStyle calAcc calAccText calShape calDays calDayShadow calSelShadow slotStyle slotCols foldStyle foldIcon foldSize foldRad foldColor calCard calBg calText calRadius bxStyle tapFx tapC tapC1 tapC2 chip labels gray speed acolor hand flip rotate showBar showValue').split(' ').forEach(function(k){ DESIGN_K[k] = 1; });
var DESIGN_T = {social:{size:1}, arrow:{size:1, style:1, anim:1, len:1, lw:1, dash:1, head:1, headS:1, lift:1, ff:1, tSize:1, tFw:1, tAlign:1, tW:1, tGap:1, tRot:1, tColor:1, tBg:1}, loader:{size:1, anim:1}};
var ACC = (function(){ try{ return JSON.parse(localStorage.getItem('tt-acc') || '{}'); }catch(e){ return {}; } })();
function isDesignKey(k, type){ return !!(DESIGN_K[k] || (DESIGN_T[type] && DESIGN_T[type][k]) || STYLE_KEYS.indexOf(k) >= 0 || k === 'align' || k === 'half' || k === 'halfPos' || k === 'halfGap' || k === 'mt' || k === 'mb'); }
function specKeys(sp){ if(!sp) return []; if(sp[1] === 'row') return sp[2].map(function(x){ return x[0]; }); if(sp[1] === 'pad4') return (sp[3] && sp[3].keys) || []; return [sp[0]]; }
function setVal(v){ return v !== undefined && v !== null && v !== ''; }
function overrides(list, p){ var n = 0; list.forEach(function(sp){ specKeys(sp).forEach(function(k){ if(k.charAt(0) !== '_' && setVal(p[k])) n++; }); }); return n; }
function splitFields(list, type){
  var out = {c:[], d:[], a:[]}, last = 'c', kOf = function(sp){ return sp[1] === 'row' ? sp[2][0][0] : sp[0]; };
  list.forEach(function(sp, i){
    var g;
    if(sp[1] === 'sec'){ var nx = list[i + 1]; g = nx && isDesignKey(kOf(nx), type) ? 'd' : 'c'; }
    else if(sp[1] === 'note') g = last;
    else { var k = kOf(sp); g = k === 'key' ? 'a' : (DESIGN_K[k] || (DESIGN_T[type] && DESIGN_T[type][k])) ? 'd' : 'c'; }
    out[g].push(sp); last = g;
  });
  return out;
}
function accSec(id, title, inner, n, defOpen){
  if(!inner) return '';
  var open = ACC[id] != null ? ACC[id] : !!defOpen;
  return '<section class="acc'+(open ? ' open' : '')+'" data-acc="'+id+'"><button type="button" class="acch" data-a="accT" data-id="'+id+'" aria-expanded="'+open+'"><span class="acct">'+title+'</span>'+(n ? '<span class="accn" title="'+n+' Wert'+(n > 1 ? 'e' : '')+' für dieses Element geändert">'+n+'</span>' : '')+I('chevDown',14)+'</button><div class="accb"><div class="acci">'+inner+'</div></div></section>';
}
function panelElement(b){
  if(!b) return '<div class="emptyp"><div class="ic">'+I('pointer',20)+'</div>Wähle ein Element auf dem Handy aus, um es zu bearbeiten.</div>';
  var p = b.props, tab = S.etab || 'c', fs = splitFields(FIELDS[b.type] || [], b.type), F_ = function(list, vals){ return list.map(function(sp){ return field(sp, vals || p, 'p'); }).join(''); };
  var h = '<div class="bhead"><span class="lic">'+I(BICON[b.type]||'grid')+'</span><div><b>'+esc(BNAME[b.type]||b.type)+'</b><small>Seite '+(S.pi+1)+' · '+esc(curPage().name)+'</small></div><span style="flex:1"></span><button class="ibtn" data-a="bdup" title="Duplizieren (⌘D)">'+I('dup')+'</button><button class="ibtn" data-a="bcopy" title="Kopieren (⌘C)">'+I('copy')+'</button><button class="ibtn" data-a="bdel" title="Löschen">'+I('trash')+'</button></div>';
  var tabs = [['c','Inhalt'],['d','Design'],['a','Mehr']];
  h += '<div class="etabs" role="tablist" style="--i:'+tabs.map(function(t){ return t[0]; }).indexOf(tab)+'">'+tabs.map(function(t){ return '<button role="tab" aria-selected="'+(tab===t[0])+'" class="'+(tab===t[0]?'on':'')+'" data-a="etab" data-v="'+t[0]+'">'+t[1]+'</button>'; }).join('')+'<i class="etab-ind" aria-hidden="true"></i></div>';
  if(tab === 'c'){
    h += '<div class="epane">' + (fs.c.length ? F_(fs.c) : '<p class="hint">Dieses Element hat keinen eigenen Inhalt. Aussehen und Verhalten findest du unter „Design“ und „Mehr“.</p>');
    if(b.type === 'button' && p.slide) h += '<button class="btn sm" data-a="slideTry" style="width:100%;justify-content:center;margin:4px 0 10px">'+I('play',13)+'Ende-Animation ansehen</button>';
    if(FP.foldable(b)) h += '<button class="btn sm" data-a="foldTry" style="width:100%;justify-content:center;margin:4px 0 10px">'+I('play',13)+'Aufklappen ansehen</button>';
    if(b.type === 'choice' || b.type === 'button') h += '<div class="einfo">'+I('branch',13)+'<span>'+(b.type==='choice'?'Verzweigung, Preis und Punkte stellst du pro Antwort über '+I('settings',11)+' ein.':'„Absenden“ speichert die Anfrage und leitet zur Zielseite weiter.')+'</span></div>';
    return h + '</div>';
  }
  if(tab === 'd'){
    var txt = b.type === 'heading' || b.type === 'text', chipsOrCover = b.type === 'choice' && (p.layout === 'chips' || p.layout === 'cover');
    var typo = STYLE_TYPO.filter(function(sp){ return !((txt || b.type === 'button') && sp[0] === 'scale'); }).map(function(sp){ return txt && sp[0] === 'row2' && sp[2][0][0] === 'lh' ? ['ls','num','Laufweite'] : sp; });
    var inner = STYLE_INNER.filter(function(sp){ return sp && !(sp[0] === 'row2' && sp[2][0][0] === 'iSurf' && !SURF_T[b.type]); }).map(function(sp){ return chipsOrCover && sp[0] === 'row2' && sp[2][0][0] === 'iRad' ? ['iGap','num','Abstand zwischen den Antworten (px)'] : sp; }).concat(STYLE_EXTRA[b.type] || []);
    var place = [['align','seg','Ausrichtung',[['left','Links'],['center','Mitte'],['right','Rechts']]],['half','toggle','Halbe Breite (2 Elemente nebeneinander)'],['halfPos','seg','Verteilung in der Zeile',[['','Je zur Hälfte'],['mid','Zur Mitte']],function(p){ return !!p.half; }],['halfGap','range','Abstand zueinander',[0,120,2,'px',16],function(p){ return !!p.half && p.halfPos === 'mid'; }],['row2','row',[['mt','num','Abstand oben'],['mb','num','Abstand unten']]]];
    var boxOn = setVal(p.bgc) || +p.bwid > 0 || setVal(p.shd);
    var boxMain = [STYLE_BOX[0], STYLE_BOX[3], STYLE_BOX[4]], boxDep = [STYLE_BOX[1], STYLE_BOX[2]];
    var dv = Object.assign({}, p, {scale: p.scale || 100, pad: p.pad || 0, brad: p.brad == null || p.brad === '' ? 0 : p.brad});
    h += '<div class="epane"><div class="ethm">'+I('palette',13)+'<span>Leer = aus dem Theme. Geänderte Werte haben einen Punkt – ein Klick setzt sie zurück.</span><button class="lnk" data-a="rtab" data-v="design">Theme</button></div>';
    h += accSec('el-'+b.type, esc(BNAME[b.type]||'Element'), F_(fs.d), overrides(fs.d, p), true);
    h += accSec('place', 'Anordnung & Abstände', F_(place), overrides(place, p), false);
    if(TEXTY[b.type]) h += accSec('typo', 'Schrift', F_(typo, dv), overrides(typo, p), false);
    if(INNER_T[b.type]) h += accSec('inner', b.type === 'choice' ? 'Antworten: Farben & Flächen' : 'Farben & Flächen', F_(inner), overrides(inner, p), false);
    if(TAP_T[b.type]) h += accSec('tap', 'Tipp-Effekt', tapBlockHtml(b), overrides([['tapFx'],['tapC'],['tapC1'],['tapC2']], p), !!p.tapFx);
    if(b.type !== 'button' && b.type !== 'box') h += accSec('box', 'Hintergrund & Rahmen', F_(boxMain, dv) + '<div class="dimw'+(boxOn ? '' : ' dim')+'">'+F_(boxDep, dv)+(boxOn ? '' : '<div class="hint" style="margin:-4px 0 4px">Ecken und Innenabstand wirken, sobald Hintergrund, Rahmen oder Schatten gesetzt ist.</div>')+'</div>', overrides(STYLE_BOX, p), false);
    if(b.type === 'box') h += accSec('box', 'Hintergrund, Rahmen & Schatten', F_(STYLE_BOX, dv), overrides(STYLE_BOX, p), true);
    return h + '</div>';
  }
  var hasStyle = STYLE_KEYS.some(function(k){ return setVal(p[k]) && p[k] !== false && !(k==='anim' && p[k]==='none') && !(k==='vis' && p[k]==='all') && !(k==='scale' && +p[k]===100); });
  var fx = Object.assign({}, p, {delay: p.delay || 0, anim: p.anim || 'none', vis: p.vis || 'all'});
  h += '<div class="epane">';
  h += accSec('fx', 'Einblenden & Sichtbarkeit', STYLE_FX.map(function(sp){ return field(sp, fx, 'p'); }).join(''), 0, true);
  if(fs.a.length) h += accSec('adv', 'Daten', F_(fs.a), 0, true);
  h += accSec('fmt', 'Format', '<div class="fmtbar"><button class="btn sm" data-a="fmtCopy">'+I('brush',13)+'Kopieren</button><button class="btn sm" data-a="fmtPaste"'+(FCLIP ? ' title="Format von „'+esc(BNAME[FCLIP.type]||FCLIP.type)+'“ übertragen"' : ' disabled')+'>'+I('paste',13)+'Einfügen</button></div>' + (hasStyle ? '<button class="btn sm ghost" data-a="styleReset" style="width:100%;justify-content:center;margin-top:8px">'+I('undo',13)+'Gesamte Gestaltung zurücksetzen</button>' : ''), 0, true);
  return h + '</div>';
}
/* Kartenstil: Auswahl mit kleiner Vorschau (zwei Kacheln, die rechte ist gewählt) */
var OPT_STYLES = [['filled','Gefüllt'],['outline','Rahmen'],['shadow','Karte'],['glass','Glas'],['soft','Soft UI']];
function optStylePicker(v){
  return '<div class="fld"><label>Karten & Auswahl</label><div class="ostyles" role="radiogroup" aria-label="Kartenstil">'
    + OPT_STYLES.map(function(o){ return '<button class="osw'+(v===o[0]?' on':'')+'" role="radio" aria-checked="'+(v===o[0])+'" data-a="seg" data-scope="t" data-k="optStyle" data-v="'+o[0]+'" data-t="string"><span class="osp os-'+o[0]+'"><i></i><i class="sel"></i></span><span class="osl">'+o[1]+'</span></button>'; }).join('')
    + '</div><div class="hint">Gilt für Antworten, Smileys, Bildkacheln, NPS, Termine und Checkboxen.'+(v==='soft'?' Wirkt am stärksten auf hellgrauem Hintergrund.':v==='glass'?' Wirkt am stärksten über Farbe oder einem Hintergrundbild.':'')+'</div></div>';
}
function panelPage(){
  var f = F(), pg = curPage();
  var h = '<div class="psec"><h5>Seite '+(S.pi+1)+' von '+f.pages.length+'</h5>'
    + '<div class="fld"><label>Name</label><input class="inp" data-pp="name" value="'+esc(pg.name)+'"></div>'
    + (f.theme.split ? field(['splitImg','image','Bild am Rechner (nur diese Seite)'], pg, 'pp') : '')
    + (function(){ var end = isEndPage(f, S.pi), fixed = end && !pg.end; return '<label class="tgl"><span>Ende-Seite</span><input type="checkbox" data-a="pEnd"'+(end?' checked':'')+(fixed?' disabled':'')+'><span class="sw"></span></label><div class="hint" style="margin:-6px 0 12px">'+(fixed ? 'Die letzte Seite ist immer ein Ende. Weitere Ende-Seiten, z. B. eine eigene Danke-Seite je nach Antwort, markierst du hier.' : end ? 'Hier endet der Funnel: Die Anfrage wird beim Öffnen gespeichert, es gibt kein Weiter.' : 'Für eigene Danke-Seiten je nach Antwort. Die Seite rückt in der Liste unter die Linie.')+'</div>'; })()
    + '<label class="tgl"><span>Breites Layout auf Desktop</span><input type="checkbox" data-pp="wide" data-bool'+(pg.wide?' checked':'')+'><span class="sw"></span></label>'
    + '<label class="tgl"><span>Inhalt vertikal zentrieren</span><input type="checkbox" data-pp="vcenter" data-bool'+(pg.vcenter?' checked':'')+'><span class="sw"></span></label>'
    + '<label class="tgl"><span>Fortschrittsbalken ausblenden</span><input type="checkbox" data-pp="hideProgress" data-bool'+(pg.hideProgress?' checked':'')+'><span class="sw"></span></label>'
    + '<label class="tgl"><span>Logo ausblenden</span><input type="checkbox" data-pp="hideLogo" data-bool'+(pg.hideLogo?' checked':'')+'><span class="sw"></span></label>'
    + '<label class="tgl"><span>Konfetti nach erfolgreicher Anfrage</span><input type="checkbox" data-pp="confetti" data-bool'+(pg.confetti?' checked':'')+'><span class="sw"></span></label>'+(pg.confetti?'<div class="hint" style="margin:-6px 0 12px">Fällt von oben, wenn diese Seite nach dem Absenden erscheint – z. B. auf der Danke-Seite.</div>':'')
    + '<label class="tgl"><span>Lead beim Öffnen speichern</span><input type="checkbox" data-pp="submitOnEnter" data-bool'+(pg.submitOnEnter?' checked':'')+'><span class="sw"></span></label>'
    + '<label class="tgl"><span>Zurück-Button erlauben</span><input type="checkbox" data-pp="allowBack" data-bool data-inv'+(pg.allowBack===false?'':' checked')+'><span class="sw"></span></label>'
    + (FP.hasButton(pg) || FP.isEnd(f, S.pi) ? '' : '<label class="tgl"><span>Automatischer Weiter-Button</span><input type="checkbox" data-pp="autoButton" data-bool data-inv data-rp'+(pg.autoButton===false?'':' checked')+'><span class="sw"></span></label>' + (pg.autoButton===false?'':'<div class="fld"><label>Button-Text</label><input class="inp" data-pp="buttonLabel" value="'+esc(pg.buttonLabel||'')+'" placeholder="'+esc(f.theme.nextLabel||'Weiter')+'"></div>'+'<button type="button" class="btn sm" data-a="autoBtn" style="margin-top:-2px">'+I('pointer',13)+'Als normalen Button gestalten</button><p class="hint">Danach stellst du Stil, Icon, Größe und Text ein wie bei jedem Button, z. B. „Nur Text“.</p>'))
    + '</div>';
  h += abPanel(f, pg);
  var lgN = (pg.logic||[]).filter(function(r){ return r.goto; }).length;
  h += '<div class="psec"><h5>'+I('branch',13)+'Weiterleitung</h5><button class="btn sm" data-a="flow" style="width:100%;justify-content:center;margin-bottom:10px">'+I('branch',13)+(lgN ? 'Logik bearbeiten ('+lgN+(lgN===1?' Regel':' Regeln')+')' : 'Logik-Builder öffnen')+'</button>'+(pg.end ? '<div class="hint" style="margin-bottom:10px">Ende-Seite: Danach geht es nicht weiter.</div>' : '<div class="fld"><label>Nach dieser Seite</label><select class="inp" data-pp="next">'+pageOptions(pg.next,'Nächste Seite (Standard)')+'</select><div class="hint">Regeln aus dem Logik-Builder und Antwort-Verzweigungen haben Vorrang.</div></div>')
    + '<div class="flab">Weiterleitung nach Punktzahl (Quiz)</div>' + (pg.scoreRoutes||[]).map(function(r, i){ return '<div class="strl" style="align-items:center"><input class="inp" type="number" style="width:58px" data-sr="'+i+'" data-sk="min" value="'+r.min+'" title="von"><span style="color:var(--mut)">–</span><input class="inp" type="number" style="width:58px" data-sr="'+i+'" data-sk="max" value="'+r.max+'" title="bis"><select class="inp" data-sr="'+i+'" data-sk="goto">'+pageOptions(r.goto,'Seite wählen')+'</select><button class="ibtn" data-a="srDel" data-i="'+i+'">'+I('x')+'</button></div>'; }).join('')
    + '<button class="btn sm" data-a="srAdd">'+I('plus',13)+'Regel hinzufügen</button><div class="hint">Summe der Punkte aller gewählten Antworten.</div></div>';
  h += '<div class="psec"><h5>Tipp-Effekte</h5>' + field(['tapFx','select','Antworten auf dieser Seite',tapOpts(true)], pg, 'pp') + field(['btnFx','select','Buttons auf dieser Seite',tapOpts(true)], pg, 'pp') + '<div class="hint">„Wie im Funnel“ nimmt die Einstellung aus Design → Tipp-Effekte.</div></div>';
  h += '<div class="psec"><h5>Hintergrund</h5><div class="fld"><label>Hintergrundfarbe (nur diese Seite)</label><div style="display:flex;gap:6px">'+colorField('pp','bg',pg.bg||'')+(pg.bg?'<button class="ibtn" data-a="clearProp" data-scope="pp" data-k="bg">'+I('x')+'</button>':'')+'</div></div>'
    + field(['bgImage','image','Hintergrundbild (nur diese Seite)'], pg, 'pp') + '</div>';
  if(CLIP) h += '<div class="psec"><button class="btn sm" data-a="bpaste" style="width:100%;justify-content:center">'+I('paste',13)+esc(BNAME[CLIP.type]||'Element')+' hier einfügen</button></div>';
  h += '<div class="psec" style="display:flex;gap:8px"><button class="btn sm" data-a="pdup" data-i="'+S.pi+'">'+I('dup',13)+'Duplizieren</button><button class="btn sm" data-a="pcopy" data-i="'+S.pi+'" title="Seite kopieren (⌘C, wenn nichts markiert ist)">'+I('copy',13)+'Kopieren</button><button class="btn sm danger" data-a="pdel" data-i="'+S.pi+'"'+(f.pages.length<2?' disabled':'')+'>'+I('trash',13)+'Löschen</button></div>' + (PCLIP && PCLIP.page ? '<div class="psec"><button class="btn sm" data-a="ppaste" style="width:100%;justify-content:center">'+I('paste',13)+'Kopierte Seite '+esc(pclipLabel())+' einfügen</button></div>' : '');
  return h;
}
var SP_KEYS = ['spTop','spHead','spContent','spBlock','spBottom'];  /* Seitenrand (pad) gehört zum Theme und bleibt beim Zurücksetzen */
/* Stil-Pakete: Form, Schrift und Kartenstil – die Markenfarben (primary, Text) bleiben */
var STYLE_PACKS = {
  minimal:  {n:'Minimal',   d:'Inter, kleine Schrift, weiße Karten mit weichem Schatten', t:{font:'Inter', headingFont:'Inter', headingWeight:650, headingLs:-2, scale:92, lineHeight:1.5, radius:12, btnRadius:12, btnPad:15, btnPadX:22, btnWeight:600, optStyle:'shadow', inputStyle:'outline', progress:'bar', progressTop:true}},
  editorial:{n:'Editorial', d:'Serifen-Überschriften, feine Linien, viel Ruhe', t:{font:'DM Sans', headingFont:'Fraunces', headingWeight:500, headingLs:-1, scale:96, lineHeight:1.6, radius:6, btnRadius:40, btnPad:15, btnPadX:26, btnWeight:500, optStyle:'outline', inputStyle:'line', progress:'bar', progressTop:false}},
  bold:     {n:'Kräftig',   d:'Fette Überschriften, große Buttons, gefüllte Karten', t:{font:'Plus Jakarta Sans', headingFont:'Plus Jakarta Sans', headingWeight:800, headingLs:-3, scale:100, lineHeight:1.5, radius:18, btnRadius:16, btnPad:18, btnPadX:24, btnWeight:700, optStyle:'filled', inputStyle:'filled', progress:'bar', progressTop:true}},
  soft:     {n:'Soft',      d:'Soft UI auf hellgrauem Grund, runde Formen', t:{font:'Manrope', headingFont:'Manrope', headingWeight:700, headingLs:-2, scale:94, lineHeight:1.55, radius:20, btnRadius:40, btnPad:16, btnPadX:24, btnWeight:650, optStyle:'soft', inputStyle:'filled', progress:'bar', progressTop:true, bg:'#eef0f3', surface:'#e4e7ec', bgGrad:false}},
  glass:    {n:'Glas',      d:'Milchglas-Karten über einem Verlauf in deiner Farbe', t:{font:'Inter', headingFont:'Inter', headingWeight:700, headingLs:-2, scale:94, lineHeight:1.5, radius:16, btnRadius:14, btnPad:16, btnPadX:22, btnWeight:600, optStyle:'glass', inputStyle:'outline', progress:'bar', progressTop:true, bg:'#ffffff', bgGrad:true, bgAngle:160}}
};
function hexMix(a, b, w){ var pa = toHex(a).slice(1), pb = toHex(b).slice(1); var c = function(h, i){ return parseInt(h.substr(i, 2), 16) || 0; }; var o = '#'; for(var i = 0; i < 6; i += 2) o += ('0' + Math.round(c(pa, i) * w + c(pb, i) * (1 - w)).toString(16)).slice(-2); return o; }
function packOn(t){ var hit = ''; Object.keys(STYLE_PACKS).forEach(function(k){ var pt = STYLE_PACKS[k].t; if(!hit && ['headingFont','font','optStyle','radius','btnRadius'].every(function(x){ return String(t[x]) === String(pt[x]); })) hit = k; }); return hit; }
/* Hell/dunkel für Text auf einer Farbe (WCAG-Luminanz) */
function onColor(hex){ var h = toHex(hex).slice(1), l = [0,2,4].map(function(i){ var c = parseInt(h.substr(i,2),16)/255; return c <= .03928 ? c/12.92 : Math.pow((c+.055)/1.055, 2.4); }); return (.2126*l[0] + .7152*l[1] + .0722*l[2]) > .45 ? '#111113' : '#ffffff'; }
/* Markenfarben aus dem Logo lesen: kräftige Farben zählen, Weiß, Schwarz und Grau zählen nicht (außer das Logo hat keine Farbe) */
var LOGO_COLS = {};
function logoColors(src, done){
  if(LOGO_COLS[src]) return done(LOGO_COLS[src]);
  var img = new Image(); img.crossOrigin = 'anonymous';
  img.onload = function(){
    try{
      var c = document.createElement('canvas'), n = 64; c.width = n; c.height = n;
      var x = c.getContext('2d', {willReadFrequently:true}); x.drawImage(img, 0, 0, n, n);
      var d = x.getImageData(0, 0, n, n).data, buckets = {}, dark = {};
      for(var i = 0; i < d.length; i += 4){
        if(d[i+3] < 200) continue;
        var r = d[i], g = d[i+1], b = d[i+2], mx = Math.max(r,g,b), mn = Math.min(r,g,b), l = (mx+mn)/510, s = mx === mn ? 0 : (mx-mn)/(255 - Math.abs(mx+mn-255));
        var key = (r>>4)+','+(g>>4)+','+(b>>4);
        if(s < .2 || l < .1 || l > .86){ if(l < .35){ var dk = dark[key] || (dark[key] = {n:0,r:0,g:0,b:0}); dk.n++; dk.r += r; dk.g += g; dk.b += b; } continue; }
        var bk = buckets[key] || (buckets[key] = {n:0,w:0,r:0,g:0,b:0}); bk.n++; bk.w += .4 + s; bk.r += r; bk.g += g; bk.b += b;
      }
      var hex = function(o){ return '#' + [o.r/o.n, o.g/o.n, o.b/o.n].map(function(v){ return ('0' + Math.round(v).toString(16)).slice(-2); }).join(''); };
      var list = Object.keys(buckets).map(function(k){ return buckets[k]; }).sort(function(a, b){ return b.w - a.w; }), out = [];
      var dist = function(a, b){ var pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16); return Math.abs((pa>>16)-(pb>>16)) + Math.abs((pa>>8&255)-(pb>>8&255)) + Math.abs((pa&255)-(pb&255)); };
      list.forEach(function(o){ var hx = hex(o); if(out.length < 4 && o.n > 6 && out.every(function(y){ return dist(y, hx) > 90; })) out.push(hx); });
      var dl = Object.keys(dark).map(function(k){ return dark[k]; }).sort(function(a, b){ return b.n - a.n; })[0];
      if(dl && dl.n > 20 && out.length < 4) out.push(hex(dl));
      LOGO_COLS[src] = out; done(out);
    }catch(e){ done([]); }
  };
  img.onerror = function(){ done([]); };
  img.src = src;
}
function fillLogoColors(){
  var box = $('#logocols'), t = F() && F().theme; if(!box || !t || !t.logoImg) return;
  logoColors(t.logoImg, function(cols){
    if(!box.isConnected) return;
    box.innerHTML = cols.length ? cols.map(function(c){ var on = toHex(t.primary) === c; return '<button class="lcol'+(on?' on':'')+'" data-a="logoColor" data-v="'+c+'" title="Als Primärfarbe übernehmen" aria-label="Farbe '+c+' übernehmen"><i style="background:'+c+'"></i><span>'+c.toUpperCase()+'</span></button>'; }).join('')
      : '<span class="hint" style="margin:0">Im Logo wurden keine klaren Farben gefunden.</span>';
  });
}
/* Seitenübergänge: Kachel mit Mini-Seite; mit Maus spielt sie beim Überfahren den echten Übergang, ein Klick zeigt ihn im Handy */
var PAGE_ANIMS = [['slide','Slide'],['spring','Federnd'],['fade','Fade'],['blur','Blur'],['up','Aufwärts'],['stagger','Gestaffelt'],['zoom','Zoom'],['tilt','Kippen'],['wipe','Wischen'],['none','Keine']];
function animPicker(v, chat){
  return '<div class="fld"><label>Seitenübergang</label><div class="anims" role="radiogroup" aria-label="Seitenübergang">'
    + PAGE_ANIMS.map(function(o){ return '<button class="anw'+(v===o[0]?' on':'')+'" role="radio" aria-checked="'+(v===o[0])+'" data-a="pageAnim" data-v="'+o[0]+'"><span class="anp"><span class="fp-anim-'+o[0]+'"><i></i><i></i><i></i></span></span><span class="anl">'+o[1]+'</span></button>'; }).join('')
    + '</div><div class="hint">'+(chat ? 'Im Chat-Modus erscheinen Seiten als Nachrichten, der Übergang gilt dann nur für Seiten ohne Text. ' : '')+'Klick zeigt den Übergang direkt im Handy. Wer am Gerät weniger Bewegung eingestellt hat, sieht immer eine sanfte Einblendung.</div></div>';
}
/* Hervorhebung __Wort__: Kacheln mit echter Vorschau (gleiche Klassen wie im Funnel) */
function hlPicker(v){
  return '<div class="fld"><label>Hervorhebung <span class="kbd-h">__Wort__</span></label><div class="hlstyles" role="radiogroup" aria-label="Stil der Hervorhebung">'
    + FP.HL_STYLES.map(function(o){ return '<button class="hlw'+(v===o[0]?' on':'')+'" role="radio" aria-checked="'+(v===o[0])+'" data-a="seg" data-scope="t" data-k="hlStyle" data-v="'+o[0]+'" data-t="string"><span class="hlp hl-'+o[0]+'">'+FP.md('__Wort__')+'</span><span class="hll">'+o[1]+'</span></button>'; }).join('')
    + '</div><div class="hint">Gilt für alle Überschriften und Texte. Pro Element unter „Stil der Hervorhebung“ änderbar.</div></div>';
}
/* ---- Beta: neue Effekte einzeln zum Ausprobieren, gelten nur für diesen Funnel.
   Alle Werte liegen flach im Theme (fx…), damit sie später ohne Umbau in Design oder Funnel umziehen können. ---- */
function panelBeta(){
  var t = F().theme || {}, on = ['fxSubmit','fxMicro','fxInputs','fxProg','fxNext'].filter(function(k){ return t[k]; }).length + (t.fxConf ? 1 : 0);
  var sec = function(title, inner){ return '<div class="psec"><h5>'+title+'</h5>'+inner+'</div>'; };
  var tryb = function(v, label){ return '<button class="btn sm" data-a="fxTry" data-v="'+v+'">'+I('play',13)+label+'</button>'; };
  return '<div class="callout beta-note">'+I('sparkles',15)+'<div><b>Beta-Funktionen</b><span>Neue Effekte zum Testen. Jeder lässt sich einzeln schalten und gilt nur für diesen Funnel. Live sind sie nach dem Veröffentlichen.'+(on ? ' Aktiv: '+on+'.' : '')+'</span></div></div>'
    + sec('Absende-Moment', field(['fxSubmit','toggle','Einschalten','Button wird zum Kreis, lädt, zeichnet einen Haken. Dann füllt die Hauptfarbe kurz den Bildschirm, danach kommt die Danke-Seite.'], t, 't') + tryb('sent', 'Im Handy ansehen'))
    + sec('Konfetti', field(['fxConf','select','Form',FP.CONF_STYLES], t, 't') + '<div class="hint" style="margin:-6px 0 12px">Gilt überall, wo Konfetti kommt (Seite → Konfetti nach erfolgreicher Anfrage).</div>'
      + (t.fxConf === 'emoji' ? '<div class="fld"><label>Emojis</label><input class="inp" data-t="fxConfEmoji" value="'+esc(t.fxConfEmoji||'')+'" placeholder="Leer = Party-Mix"><div class="hint">Einfach hintereinander einfügen.</div></div>' : '')
      + tryb('conf', 'Konfetti testen'))
    + sec('Mikroanimationen', field(['fxMicro','toggle','Einschalten','Antwortkarten federn und zeigen eine Welle ab dem Fingerpunkt, die anderen treten zurück. Sterne ploppen nacheinander. Auf Android vibriert es leicht.'], t, 't'))
    + sec('Eingabefelder', field(['fxInputs','toggle','Einschalten','Die Beschriftung steht im leeren Feld und gleitet beim Tippen nach oben. Gültige E-Mail und Telefonnummer bekommen einen Haken, bei Fehlern schüttelt das Feld kurz.'], t, 't'))
    + sec('Fortschrittsbalken', field(['fxProg','toggle','Einschalten','Der Balken federt, eine Lichtkante läuft mit. Kurz vor dem Ende erscheint einmal „Fast geschafft“.'], t, 't'))
    + sec('Weiter-Button', field(['fxNext','toggle','Einschalten','Sobald alle Pflichtangaben einer Seite stimmen, federt der Button einmal und leuchtet kurz auf.'], t, 't'))
    + sec('Animiertes Icon', '<p class="hint" style="margin:0">Neues Element: links unter Elemente → Beta. Linien-Icon in deiner Hauptfarbe, das sich zeichnet, ploppt, schwebt oder wackelt.</p>');
}
function panelDesign(){
  var t = F().theme;
  var seg = function(k, l, opts){ return field([k,'seg',l,opts], t, 't'); };
  var tgl = function(k, l, hint){ return field([k,'toggle',l,hint||null], t, 't'); };
  var rng = function(k, l, a){ return field([k,'range',l,a], Object.assign({}, t, (function(){ var o = {}; o[k] = t[k] == null || t[k] === '' ? a[4] : t[k]; return o; })()), 't'); };
  var pk = packOn(t);
  var h = '<div class="psec"><h5>Stil-Pakete</h5><div class="packs">' + Object.keys(STYLE_PACKS).map(function(k){ var P0 = STYLE_PACKS[k], pv = P0.t;
      return '<button class="pack'+(pk===k?' on':'')+'" data-a="pack" data-v="'+k+'" title="'+esc(P0.d)+'"><span class="pkp pk-'+k+'"><b style="font-family:'+esc(FP.fontStack(pv.headingFont))+';font-weight:'+pv.headingWeight+'">Aa</b><i style="border-radius:'+Math.min(+pv.btnRadius, 10)+'px"></i></span><span class="pkl">'+esc(P0.n)+'</span></button>'; }).join('')
    + '</div><div class="hint">Schrift, Rundungen, Kartenstil und Abstände in einem Klick. Deine Farben bleiben.</div></div>';
  h += '<div class="psec"><h5>Themes</h5><div class="presets">' + Object.keys(T.THEMES).map(function(k){ var th = T.THEMES[k], on = th.primary===t.primary && th.bg===t.bg; return '<button class="preset'+(on?' on':'')+'" data-a="preset" data-v="'+k+'"><div class="sw" style="background:'+th.bg+';border:1px solid rgba(0,0,0,.06)"><i style="background:'+th.primary+'"></i><i style="background:'+th.surface+'"></i><i style="background:'+th.text+'"></i></div><span style="font-family:\''+th.headingFont+'\'">'+th.name+'</span></button>'; }).join('') + '</div></div>';
  var swl = swList(), swh = swHost();
  h += '<div class="psec"><h5>Schnellfarben'+(swh && swh.who ? '<span class="pill nos" style="margin-left:6px">'+esc(swh.who)+'</span>' : '')+'</h5><div class="hint" style="margin:-4px 0 10px">'+(swh && swh.who ? 'Gelten für alle Funnels dieses Kunden.' : 'Gelten für diesen Funnel. Mit einem Kunden verknüpft, teilen sich alle seine Funnels die Palette.')+' Jede Farbe, die du irgendwo wählst, landet automatisch hier.</div>'
    + (swl.length ? '<div class="swmgr">' + swl.map(function(c){ return '<span class="swi"><span class="sw" style="--c:'+c+'"></span><code>'+c+'</code><button class="ibtn" data-a="swDel" data-c="'+c+'" title="Entfernen">'+I('x',12)+'</button></span>'; }).join('') + '</div>' : '<div class="hint" style="margin:0">Noch keine eigenen Farben.</div>') + '</div>';
  h += '<div class="psec"><h5>Farben</h5>' + (t.logoImg ? '<div class="fld"><label>Aus deinem Logo</label><div class="logocols" id="logocols" data-src="'+esc(t.logoImg.length > 200 ? 'data' : t.logoImg)+'"><span class="hint" style="margin:0">Farben werden gelesen …</span></div></div>' : '') + '<div class="row2"><div class="fld"><label>Primär / Akzent</label>'+colorField('t','primary',t.primary)+'</div><div class="fld"><label>Text auf Primär</label>'+colorField('t','primaryText',t.primaryText)+'</div></div>'
    + '<div class="row2"><div class="fld"><label>Hintergrund</label>'+colorField('t','bg',t.bg)+'</div><div class="fld"><label>Flächen / Karten</label>'+colorField('t','surface',t.surface)+'</div></div>'
    + '<div class="row2"><div class="fld"><label>Text</label>'+colorField('t','text',t.text)+'</div><div class="fld"><label>Text sekundär</label>'+colorField('t','muted',t.muted)+'</div></div>'
    + tgl('bgGrad','Hintergrund als Verlauf') + (t.bgGrad ? '<div class="row2"><div class="fld"><label>Verlauf bis</label>'+colorField('t','bg2',t.bg2||'#eef0ff')+'</div>'+rng('bgAngle','Winkel',[0,360,5,'°',180])+'</div>' : '') + '</div>';
  h += '<div class="psec"><h5>Typografie</h5><div class="fld"><label>Überschriften</label>'+fontSelect('t','headingFont',t.headingFont)+'</div><div class="fld"><label>Fließtext</label>'+fontSelect('t','font',t.font)+'</div>'
    + '<div class="fontbar"><button class="btn sm" data-a="fontAdd">'+I('plus',13)+'Google Font</button><label class="btn sm">'+I('upload',13)+'Schrift hochladen<input type="file" accept=".woff2,.woff,.ttf,.otf" multiple data-fontup></label><button class="btn sm" data-a="fontAdobe">'+I('link',13)+'Adobe Fonts</button></div>'
    + licFontHint(t)
    + rng('scale','Schriftgröße gesamt',[80,125,5,'%',100])
    + seg('headingWeight','Stärke Überschriften',[[400,'400'],[500,'500'],[600,'600'],[700,'700'],[800,'800']])
    + '<div class="row2">' + rng('headingLs','Laufweite Überschr.',[-6,10,1,'',-2]) + rng('lineHeight','Zeilenhöhe Text',[1.2,2,0.05,'',1.55]) + '</div><div class="row2">' + rng('headingLh','Zeilenhöhe Überschr.',[0.9,1.8,0.05,'',1.15]) + '<span></span></div>'
    + tgl('headingUpper','Überschriften in Großbuchstaben') + hlPicker(t.hlStyle || 'swoosh') + '</div>';
  h += '<div class="psec"><h5>Tipp-Effekte</h5>'
    + field(['fxTap','select','Antworten, Chips & Häkchen',tapOpts(false)], t, 't') + (t.fxTap ? tapHint(t.fxTap) : '')
    + field(['fxBtn','select','Buttons',tapOpts(false)], t, 't') + (t.fxBtn ? tapHint(t.fxBtn) : '')
    + (t.fxTap || t.fxBtn ? tapColors(t, 't', 'fxTapC', 'fxTapC1', 'fxTapC2', false) + '<div class="fmtbar">'+(t.fxTap ? tapTry('tap', 'Antwort zeigen') : '')+(t.fxBtn ? tapTry('btn', 'Button zeigen') : '')+'</div>' : '')
    + '<div class="hint">Gilt für den ganzen Funnel. Pro Seite änderst du es unter Seite, pro Element unter Element → Design.</div></div>';
  h += '<div class="psec"><h5>Buttons</h5>' + field(['btnVariant','select','Standard-Stil',[['filled','Gefüllt'],['gradient','Verlauf'],['soft','Soft'],['outline','Rahmen']]], t, 't')
    + (t.btnVariant === 'gradient' ? '<div class="row2"><div class="fld"><label>Verlauf von</label>'+colorField('t','btnG1',t.btnG1||'')+'</div><div class="fld"><label>Verlauf bis</label>'+colorField('t','btnG2',t.btnG2||'')+'</div></div>'+rng('btnGAng','Richtung',[0,360,5,'°',135])+'<div class="hint" style="margin:-4px 0 10px">Leer = Verlauf aus deiner Primärfarbe. Einzelne Buttons kannst du unter Element → Design anders einstellen.</div>' : '')
    + '<div class="row2">' + rng('btnPad','Innen oben/unten',[4,28,1,'px',16]) + rng('btnPadX','Innen links/rechts',[8,48,1,'px',22]) + '</div>'
    + rng('btnRadius','Ecken',[0,40,1,'px',12])
    + seg('btnWeight','Schriftstärke',[[500,'500'],[600,'600'],[700,'700'],[800,'800']])
    + tgl('btnUpper','Button-Text in Großbuchstaben') + tgl('stickyCta','Button unten fixieren (Sticky CTA)','Der letzte Button jeder Seite bleibt am unteren Bildschirmrand sichtbar.') + '</div>';
  h += '<div class="psec"><h5>Felder & Antwortkarten</h5>' + rng('radius','Ecken',[0,28,1,'px',14])
    + seg('inputStyle','Eingabefelder',[['outline','Rahmen'],['filled','Gefüllt'],['line','Linie']])
    + optStylePicker(t.optStyle || 'filled')
    + '<div class="flab fsec">Beschriftung über den Feldern</div>'
    + seg('lblFont','Schrift',[['','Text-Schrift'],['heading','Überschrift']])
    + '<div class="row2">' + rng('lblSize','Größe',[11,22,1,'px',14]) + field(['lblColor','color','Farbe'], t, 't') + '</div>'
    + seg('lblWeight','Stärke',[[400,'400'],[500,'500'],[600,'600'],[700,'700']])
    + tgl('lblUpper','In Großbuchstaben','Mit etwas mehr Laufweite, wirkt wie eine kleine Überschrift.')
    + '<div class="hint" style="margin:-4px 0 12px">Gilt für Eingabefelder, Schieberegler, Sterne und Unterschrift. Eine eigene Farbe pro Element stellst du am Element unter Design ein.</div></div>';
  h += '<div class="psec"><h5>Header & Navigation</h5><div class="fld"><label>Logo-Text</label><input class="inp" data-t="logoText" value="'+esc(t.logoText)+'" placeholder="Firmenname"></div>' + field(['logoImg','image','Logo (Bild, ersetzt Text)'], t, 't')
    + seg('logoAlign','Logo-Position',[['center','Mitte'],['left','Links']])
    + field(['logoLink','select','Klick aufs Logo',[['','Nichts'],['start','Zur ersten Seite des Funnels'],['url','Link öffnen (z. B. Website)']]], t, 't')
    + (t.logoLink === 'url' ? '<div class="fld"><label>Adresse</label><input class="inp" data-t="logoUrl" value="'+esc(t.logoUrl||'')+'" placeholder="https://www.firma.de" inputmode="url" spellcheck="false"></div>' + tgl('logoNewTab','In neuem Tab öffnen','Sonst verlässt der Besucher den Funnel.') : '')
    + (t.logoLink === 'start' ? '<div class="hint" style="margin:-4px 0 12px">Bereits gegebene Antworten bleiben erhalten.</div>' : '')
    + (t.logoImg ? rng('logoH','Logo-Höhe',[20,80,1,'px',28]) : '')
    + seg('progress','Fortschritt',[['bar','Balken'],['steps','Schritte'],['none','Aus']])
    + (t.progress !== 'none' ? seg('progFill','Füllung',[['solid','Voll'],['gradient','Verlauf'],['glow','Leuchten'],['shimmer','Schimmer']])
      + '<div class="row2">' + rng('progH','Höhe',[2,12,1,'px',t.progressTop?6:5]) + rng('progRadius','Ecken',[0,12,1,'px',t.progressTop?0:9]) + '</div>'
      + seg('progAnim','Bewegung zur nächsten Seite',[['smooth','Weich'],['spring','Federnd'],['none','Ohne']])
      + field(['progLabel','select','Beschriftung',[['','Keine'],['steps','„Schritt 2 von 6“'],['percent','„40 %“'],['left','„Noch 3 Schritte“']]], t, 't') : '')
    + tgl('progressTop','Fortschrittsbalken ganz oben (über dem Logo)')
    + tgl('backButton','Zurück-Button anzeigen')
    + (t.backButton !== false ? seg('backStyle','Zurück als',[['','Pfeil beim Logo'],['link','Text unter dem Balken']]) + (t.backStyle === 'link' ? '<div class="fld"><label>Text</label><input class="inp" data-t="backLabel" value="'+esc(t.backLabel||'')+'" placeholder="Zurück"></div>' : '') : '')
    + '<div class="fld"><label>Standard-Text „Weiter“-Button</label><input class="inp" data-t="nextLabel" value="'+esc(t.nextLabel||'Weiter')+'"></div></div>';
  var spSet = SP_KEYS.some(function(k){ return t[k] != null && t[k] !== ''; });
  h += '<div class="psec"><h5>Abstände</h5>'
    + rng('spTop','Abstand oben',[0,48,1,'px',t.progressTop?14:16])
    + rng('spHead',t.progressTop?'Fortschritt bis Logo':'Logo bis Fortschritt',[0,40,1,'px',t.progressTop?22:12])
    + rng('spContent','Kopfbereich bis Inhalt',[0,48,1,'px',14])
    + rng('spBlock','Zwischen Elementen',[0,40,1,'px',16])
    + rng('spBottom','Abstand unten',[0,64,1,'px',32])
    + rng('pad','Seitenrand links/rechts',[8,40,1,'px',20])
    + '<div class="sphint"><span class="hint">Gilt für alle Seiten. Eigene Abstände einzelner Elemente haben Vorrang.</span>' + (spSet ? '<button class="btn ghost sm" data-a="spReset">'+I('refresh',13)+'Zurücksetzen</button>' : '') + '</div></div>';
  h += '<div class="psec"><h5>Desktop</h5>' + tgl('split','Geteilter Bildschirm am Rechner','Ein großes Bild auf einer Seite, die Fragen auf der anderen. Auf dem Handy bleibt alles wie gewohnt.')
    + (t.split ? field(['splitImg','image','Bild (pro Seite im Tab „Seite“ änderbar)'], t, 't') + seg('splitSide','Bild auf der',[['left','Linken Seite'],['right','Rechten Seite']]) : '') + '</div>';
  h += '<div class="psec"><h5>Kontakt-Knopf</h5>' + tgl('fab','Anruf- und WhatsApp-Knopf zeigen','Schwebt in der Ecke. Mit einer Nummer öffnet er direkt, mit beiden ein kleines Menü. Nicht bei Einbettung in fremde Websites.')
    + (t.fab ? '<div class="row2"><div class="fld"><label>Telefon</label><input class="inp" data-t="fabPhone" value="'+esc(t.fabPhone||'')+'" placeholder="+49 221 123456" inputmode="tel"></div><div class="fld"><label>WhatsApp</label><input class="inp" data-t="fabWa" value="'+esc(t.fabWa||'')+'" placeholder="+49 151 1234567" inputmode="tel"></div></div>'
      + '<div class="fld"><label>Erste WhatsApp-Nachricht (optional)</label><input class="inp" data-t="fabText" value="'+esc(t.fabText||'')+'" placeholder="Hallo, ich habe eine Frage zu …"></div>'
      + '<div class="fld"><label>Hinweis neben dem Knopf (optional)</label><input class="inp" data-t="fabLabel" value="'+esc(t.fabLabel||'')+'" placeholder="Fragen? Ruf uns an"></div>'
      + seg('fabStyle','Aussehen',[['white','Weiß'],['green','WhatsApp-Grün'],['brand','Markenfarbe']]) + '<div class="row2">' + seg('fabSide','Position',[['right','Rechts'],['left','Links']]) + seg('fabSize','Größe',[['','Normal'],['sm','Klein']]) + '</div>'
      + field(['fabImg','image','Foto im Knopf (optional)'], t, 't') : '') + '</div>';
  h += '<div class="psec"><h5>Chat-Modus</h5>' + tgl('chat','Funnel als Chat anzeigen','Überschriften und Texte erscheinen als Nachrichten, davor kurz „schreibt …“. Bisherige Antworten stehen als Verlauf darüber.')
    + (t.chat ? '<div class="row2"><div class="fld"><label>Name</label><input class="inp" data-t="chatName" value="'+esc(t.chatName||'')+'" placeholder="z. B. Lisa"></div><div class="fld"><label>Untertitel</label><input class="inp" data-t="chatRole" value="'+esc(t.chatRole||'')+'" placeholder="Antwortet in der Regel sofort"></div></div>' + field(['chatAvatar','image','Foto (sonst Initialen)'], t, 't') : '') + '</div>';
  h += '<div class="psec"><h5>Animation & Hintergrund</h5>'
    + animPicker(t.animation || 'slide', !!t.chat)
    + (t.animation === 'none' ? '' : field(['animDur','range','Dauer des Übergangs',[0.1,2,0.1,' s',function(){ return ({spring:.5,wipe:.4,tilt:.4,blur:.4,stagger:.4,up:.3,slide:.3,zoom:.3,fade:.3})[t.animation||'slide'] || .3; }]], t, 't'))
    + tgl('morph','Bild-Übergang zwischen Seiten','Das gewählte Antwortbild wächst ins Titelbild der nächsten Seite. Funktioniert in Chrome, Edge und Safari; sonst normaler Übergang.')
    + field(['bgImage','image','Hintergrundbild (alle Seiten)'], t, 't') + (t.bgImage?'<div class="fld"><label>Overlay</label>'+colorField('t','overlay',t.overlay)+'<div class="hint">z. B. rgba(0,0,0,0.4) für bessere Lesbarkeit</div></div>':'')
    + '</div>';
  /* Fußzeile wie bei großen Funnel-Tools: Rechtliches als Links, darunter das TapTell-Abzeichen */
  var ccOn = FP.consentOn(F());
  h += '<div class="psec"><h5>Fußzeile</h5>'
    + '<div class="fld"><label>Impressum (Link)</label><input class="inp" data-t="footImp" value="'+esc(t.footImp||'')+'" placeholder="https://kunde.de/impressum" inputmode="url" autocapitalize="none" autocorrect="off" spellcheck="false"></div>'
    + '<div class="fld"><label>Datenschutz (Link)</label><input class="inp" data-t="footPriv" value="'+esc(t.footPriv||'')+'" placeholder="'+esc((F().settings||{}).ccPrivacy || 'https://kunde.de/datenschutz')+'" inputmode="url" autocapitalize="none" autocorrect="off" spellcheck="false">'+((F().settings||{}).ccPrivacy && !t.footPriv ? '<div class="hint">Leer = Link aus dem Cookie-Banner.</div>' : '')+'</div>'
    + (FP.ccServices(F()).length ? '<div class="hint" style="margin:0 0 12px">„Cookies verwalten“ steht immer in der Fußzeile, weil der Funnel Dienste mit Einwilligung nutzt. So kann jeder seine Wahl widerrufen.</div>' : field(['footCc','toggle','„Cookies verwalten“ zeigen', ccOn ? 'Öffnet die Cookie-Einstellungen erneut, damit Besucher ihre Wahl ändern können.' : 'Erscheint, sobald der Cookie-Banner unter Einstellungen aktiv ist.', null, true], t, 't'))
    + field(['footBadge','toggle','TapTell-Abzeichen zeigen','„Erstellt mit TapTell“ unter den Links. Führt zu taptell.de.'], t, 't')
    + '<div class="fld"><label>Eigener Text (optional)</label><input class="inp" data-t="footer" value="'+esc(t.footer||'')+'" placeholder="© 2026 Muster GmbH"></div></div>';
  h += '<div class="psec"><h5>'+I('code',13)+'Eigenes CSS</h5><textarea class="inp" data-t="customCss" rows="5" style="font-family:ui-monospace,monospace;font-size:var(--fs-12)" placeholder=".fp-btn{letter-spacing:.02em}\n.fp-h1{font-size:32px}">'+esc(t.customCss||'')+'</textarea><div class="hint">Klassen: .fp-h1/.fp-h2 (Überschriften), .fp-txt, .fp-btn, .fp-opt, .fp-in, .fp-badge, .fp-prog</div></div>';
  return h;
}
function panelSettings(){
  var f = F(), s = f.settings;
  var keys = []; FP.allBlocks(f).forEach(function(b){ if(['choice','input','slider','rating','calendar','checkbox','upload','signature'].indexOf(b.type) >= 0 && b.props.key) keys.push(b.props.key); });
  ensureSlug(f);
  var h = '<div class="psec"><h5>Allgemein</h5><div class="fld"><label>Funnel-Name</label><input class="inp" data-fn value="'+esc(f.name)+'"></div>'
    + '<label class="tgl"><span>„Weitermachen, wo du aufgehört hast“</span><input type="checkbox" data-s="resume" data-bool data-inv'+(s.resume===false?'':' checked')+'><span class="sw"></span></label><div class="hint" style="margin:-6px 0 12px">Wer abbricht und wiederkommt, kann weitermachen. Gespeichert werden nur Auswahl-Antworten, keine Kontaktdaten, nur auf dem Gerät des Besuchers.</div>'
    + '<div class="fld"><label>Link-Adresse</label><div class="slugf"><span>/</span><input data-fslug value="'+esc(f.slug)+'" spellcheck="false"></div><div class="hint" id="fslugh">'+esc(publicUrl(f))+'</div></div>'
    + '<div class="fld"><label>Art</label><select class="inp" data-s="kind">'+[['anfrage','Leads'],['feedback','Feedback'],['bewerbung','Bewerbungen'],['bericht','Berichte']].map(function(k){ return '<option value="'+k[0]+'"'+(fKind(f) === k[0] ? ' selected' : '')+'>'+k[1]+'</option>'; }).join('')+'</select><div class="hint">Feedback hat im Dashboard einen eigenen Bereich und zählt nicht zu den Leads.</div></div>'
    + '<div class="fld"><label>Status</label><div class="segf"><button data-a="fstatus" data-v="draft" class="'+(f.status!=='live'?'on':'')+'">Entwurf</button><button data-a="fstatus" data-v="live" class="'+(f.status==='live'?'on':'')+'">Live</button></div></div></div>';
  var heavy = heavyImages(f), bytes = funnelBytes(f), slow = bytes > 1.5e6 || heavy.length > 0;
  h += '<div class="psec"><h5>'+I('images',13)+'Ladezeit</h5><div class="ldz'+(slow ? ' slow' : '')+'"><span>Funnel-Größe</span><b>'+fmtSize(bytes)+'</b></div>'
    + '<div class="hint">'+(heavy.length ? heavy.length+(heavy.length > 1 ? ' große Bilder bremsen' : ' großes Bild bremst')+' den Start auf dem Handy. Verkleinern rechnet Fotos in JPG um – sichtbar bleibt alles gleich.' : (bytes > 1.5e6 ? 'Groß, aber ohne einzelne schwere Bilder.' : 'Lädt auch im Mobilfunknetz schnell.'))+'</div>'
    + (heavy.length ? '<button class="btn sm" style="width:100%;justify-content:center;margin-top:8px" data-a="shrinkImages">'+I('images',13)+'Bilder verkleinern</button>' : '') + '</div>';
  h += '<div class="psec"><h5>'+I('user',13)+'Besucherdaten</h5><label class="tgl"><span>Ungefähren Standort erfassen</span><input type="checkbox" data-s="geo" data-bool data-rp'+(s.geo?' checked':'')+'><span class="sw"></span></label><div class="hint" style="margin:-6px 0 12px">Speichert bei neuen Anfragen Stadt und Region. Die IP-Adresse wird dafür kurz ausgewertet, aber nicht gespeichert. Im Mobilfunk kann der Ort danebenliegen.</div>'
    + (s.geo ? '<div class="callout">'+I('info',15)+'<div>Der Betrieb sollte das in seiner Datenschutzerklärung nennen. <button class="btn sm" style="margin-top:8px" data-a="geoText">Mustertext kopieren</button></div></div>' : '') + '</div>';
  h += '<div class="psec"><h5>'+I('folder',13)+'Kunde & Freigabe</h5><div class="fld"><label>Kunde</label><select class="inp" data-fclient>'+'<option value="">– Intern (kein Kunde) –</option>'+(db.clients||[]).map(function(c){ return '<option value="'+c.id+'"'+(f.clientId===c.id?' selected':'')+'>'+esc(c.name)+'</option>'; }).join('')+'</select></div>'
    + (f.clientId ? '<label class="tgl"><span>Für den Kunden freigeschaltet</span><input type="checkbox" data-fshare'+(f.shared?' checked':'')+'><span class="sw"></span></label><div class="hint">Freigeschaltet sieht der Kunde in seinem Login den Funnel, alle Kontakte und die Analytics. Bearbeiten kannst nur du.</div>' : '<div class="hint">Ordne den Funnel einem Kunden zu, um ihn für dessen Login freizuschalten.</div>') + '</div>';
  h += '<div class="psec"><h5>'+I('receipt',13)+'Preisberechnung</h5><div class="row2"><div class="fld"><label>Währung</label><select class="inp" data-s="currency">'+['EUR','CHF','USD','GBP'].map(function(c){ return '<option'+(s.currency===c?' selected':'')+'>'+c+'</option>'; }).join('')+'</select></div><div class="fld"><label>Grundpreis</label><input class="inp" type="number" data-s="basePrice" data-num value="'+(s.basePrice||'')+'" placeholder="0"></div></div>'
    + '<div class="fld"><label>Bezeichnung Grundpreis</label><input class="inp" data-s="baseLabel" value="'+esc(s.baseLabel||'Grundpreis')+'"></div>'
    + '<div class="fld"><label>Preis-Anzeige für Besucher</label><div class="segf">'+[['exact','Exakt'],['range','Spanne'],['from','ab-Preis']].map(function(x){ return '<button data-a="seg" data-scope="s" data-k="priceMode" data-v="'+x[0]+'" data-t="string" class="'+((s.priceMode||'exact')===x[0]?'on':'')+'">'+x[1]+'</button>'; }).join('')+'</div></div>'
    + '<div class="row2">'+((s.priceMode||'exact')==='range'?'<div class="fld"><label>Spanne ± %</label><input class="inp" type="number" data-s="priceRange" data-num value="'+(s.priceRange!=null&&s.priceRange!==''?s.priceRange:10)+'"></div>':'')+'<div class="fld"><label>Runden auf (€)</label><input class="inp" type="number" data-s="priceRound" data-num value="'+(s.priceRound||'')+'" placeholder="z. B. 50"></div></div>'
    + '<div class="hint">Formel: Grundpreis + Festpreise + (Preise pro Einheit × Menge). Die Menge kommt aus Schiebereglern oder Zahlenfeldern mit „Als Menge für Preisberechnung“. Intern und in der Anfrage wird immer der exakte Preis gespeichert.</div></div>';
  h += '<div class="psec"><h5>'+I('send',13)+'Automationen</h5><div class="ausum">' + autoSummary(f).map(function(x){ return '<div class="aus'+(x[3]?' on':'')+'">'+I(x[0],13)+'<span>'+x[1]+'</span><b>'+esc(x[2])+'</b></div>'; }).join('') + '</div><button class="btn sm" style="width:100%;justify-content:center;margin-top:8px" data-a="autoOpen">'+I('settings',13)+'Automationen bearbeiten</button><div class="hint">E-Mails nach jeder Anfrage, Regeln wie Sofort-Alarm, Webhooks und eigene Domain.</div></div>';
  h += mkSection(f);
  h += '<div class="psec"><h5>'+I('zap',13)+'Integrationen</h5><div class="fld"><label>Webhook-URL (aus dem Browser)</label><input class="inp" data-s="webhook" value="'+esc(s.webhook||'')+'" placeholder="https://hook.eu1.make.com/…"><div class="hint">Leads werden beim Absenden als JSON gesendet (Make, Zapier, n8n, Supabase Edge Function).</div></div>'
    + '<div class="fld"><label>Webhook-Format</label><div class="segf">'+[['taptell','TapTell'],['onepage','Onepage-kompatibel']].map(function(x){ return '<button data-a="seg" data-scope="s" data-k="webhookFormat" data-v="'+x[0]+'" data-t="string" class="'+((s.webhookFormat||'taptell')===x[0]?'on':'')+'">'+x[1]+'</button>'; }).join('')+'</div><div class="hint">Onepage-kompatibel sendet dieselbe Struktur wie ein Onepage-Webhook („lead.created“ mit data.fields und data.fieldsMap). Empfänger, die bisher Onepage auswerten, funktionieren ohne Umbau. Die Feld-Schlüssel müssen den Onepage-Slugs entsprechen.</div></div>'
    + (s.webhookFormat === 'onepage' ? '<div class="fld"><label>Formularname (wie in Onepage)</label><input class="inp" data-s="onepageForm" value="'+esc(s.onepageForm||'')+'" placeholder="'+esc(f.name)+'"><div class="hint">Erscheint in data.leadInfo und data.source.page.title.</div></div>' : '')
    + '<div class="fld"><label>Weiterleitung nach Absenden (optional)</label><input class="inp" data-s="redirect" value="'+esc(s.redirect||'')+'" placeholder="https://deine-seite.de/danke"></div>'
    + '<div class="fld"><label>Meta Pixel ID (optional)</label><input class="inp" data-s="pixel" value="'+esc(s.pixel||'')+'" placeholder="123456789012345"><div class="hint">Feuert PageView, FunnelStart, FunnelStep (jede Seite), FunnelClick (Links und WhatsApp) und Lead. Mit Pixel-ID schaltet sich der Cookie-Banner automatisch ein, der Pixel startet erst nach Einwilligung in Marketing.</div></div>'
    + (function(){ var cm = (s.automation && s.automation.meta) || {}; return '<div id="capi"'+(s.pixel ? '' : ' hidden')+'><div class="fld"><label>Conversions API: Zugriffsschlüssel (optional)</label><input class="inp" type="password" autocomplete="off" spellcheck="false" data-capi="token" value="'+esc(cm.token||'')+'" placeholder="EAAB…"><div class="hint">Meldet jede Anfrage zusätzlich vom Server an Meta, auch wenn der Browser das Pixel blockiert. Meta zählt sie trotzdem nur einmal. Den Schlüssel erzeugst du im Events Manager unter Einstellungen des Pixels. Er wird nie öffentlich ausgeliefert.</div></div>'
      + '<div class="fld" id="capi-test"'+(cm.token ? '' : ' hidden')+'><label>Test-Code</label><input class="inp" data-capi="testCode" value="'+esc(cm.testCode||'')+'" placeholder="TEST12345" spellcheck="false"><button class="btn sm" style="width:100%;justify-content:center;margin-top:8px" data-a="capiTest">'+I('send',13)+'Test-Event senden</button><div class="hint">Aus dem Events Manager unter Ereignisse testen. Gilt nur für diesen Knopf, echte Anfragen gehen ohne Test-Code an Meta.</div></div></div>'; })()
    + '<div class="fld"><label>Anrede in Hinweisen</label><div class="segf">'+[['du','Du'],['sie','Sie']].map(function(x){ return '<button data-a="seg" data-scope="s" data-k="address" data-v="'+x[0]+'" data-t="string" class="'+((s.address||'du')===x[0]?'on':'')+'">'+x[1]+'</button>'; }).join('')+'</div><div class="hint">Gilt für Fehlermeldungen wie „Bitte wähle eine Option“.</div></div></div>';
  /* Cookie-Banner (DSGVO): schaltet sich mit Pixel oder Videos automatisch ein; Texte, Farben, Darstellung, Kategorien */
  var ccT = f.theme || {}, ccSvc = FP.ccServices(f), ccOnNow = FP.consentOn(f), ccNames = ccSvc.map(function(k){ return FP.CC_SVC[k].n; });
  var ccTg = function(k, label, cat){ var forced = ccSvc.some(function(x){ return FP.CC_SVC[x].cat === cat; }); return '<label class="tgl"><span>'+label+(forced ? ' <span class="tag">wird genutzt</span>' : '')+'</span><input type="checkbox" data-s="'+k+'" data-bool data-inv'+(forced || s[k] !== false ? ' checked' : '')+(forced ? ' disabled' : '')+'><span class="sw"></span></label>'; };
  var ccPriv = s.ccPrivacy || (ccT.footPriv || '');
  h += '<div class="psec"><h5>'+I('shield',13)+'Cookie-Banner</h5><label class="tgl"><span>Banner beim Öffnen anzeigen</span><input type="checkbox" data-s="ccOn" data-bool data-rp'+(ccOnNow?' checked':'')+(ccSvc.length?' disabled':'')+'><span class="sw"></span></label>'
    + (ccSvc.length ? '<div class="hint" style="margin:-6px 0 12px">Automatisch an, weil der Funnel '+esc(ccNames.join(' und '))+' nutzt. Davon lädt nichts, bevor der Besucher zustimmt.</div>' : '')
    + (ccOnNow ? (!/^(https?:|mailto:)/.test(ccPriv) ? '<div class="callout warn">'+I('info',15)+'<div>Ohne Link zur Datenschutzerklärung ist der Banner nicht vollständig. Trag ihn unten ein.</div></div>' : '')
      + (ccSvc.length ? '<div class="hint" style="margin:0 0 12px">Die Datenschutzerklärung des Kunden muss diese Dienste nennen: '+esc(ccNames.join(', '))+'.</div>' : '')
      + '<div class="fld"><label>Darstellung</label><div class="segf">'+[['','Standard'],['compact','Kompakt']].map(function(x){ return '<button data-a="seg" data-scope="s" data-k="ccStyle" data-v="'+x[0]+'" data-t="string" class="'+((s.ccStyle||'')===x[0]?'on':'')+'">'+x[1]+'</button>'; }).join('')+'</div><div class="hint">'+(s.ccStyle === 'compact' ? 'Schmale Karte unten, Kategorien erst unter „Einstellungen“.' : 'Karte mit aufklappbaren Kategorien.')+' Ablehnen ist immer direkt auf der ersten Ebene, mit einem Klick.</div></div>'
      + (function(){ var dimOn = s.ccDim != null ? !!s.ccDim : s.ccStyle !== 'compact'; return '<label class="tgl"><span>Funnel abdunkeln, bis entschieden</span><input type="checkbox" data-s="ccDim" data-bool data-rp'+(dimOn?' checked':'')+'><span class="sw"></span></label><div class="hint" style="margin:-6px 0 12px">'+(dimOn ? 'Der Funnel ist leicht abgedunkelt und erst nach Zustimmen, Ablehnen oder Speichern bedienbar. Mehr Besucher entscheiden sich.' : 'Der Funnel bleibt bedienbar, das Banner wartet unten. Pixel und Videos laden trotzdem erst nach Zustimmung.')+'</div>'; })()
      + '<div class="fld"><label>Überschrift</label><input class="inp" data-s="ccTitle" value="'+esc(s.ccTitle||'')+'" placeholder="Wir verwenden Cookies"></div>'
      + '<div class="fld"><label>Text</label><textarea class="inp" rows="4" data-s="ccText" placeholder="'+(ccSvc.length ? 'Leer lassen: nennt die Dienste und den Zweck automatisch' : 'Wir setzen Cookies ein, wie in unserer Datenschutzerklärung beschrieben …')+'">'+esc(s.ccText||'')+'</textarea><div class="hint">Leer lassen für den Standardtext'+(ccSvc.length ? ', der die genutzten Dienste nennt' : '')+'. **fett** und [Link](https://…) sind möglich.</div></div>'
      + '<div class="row2"><div class="fld"><label>Button Zustimmen</label><input class="inp" data-s="ccAccept" value="'+esc(s.ccAccept||'')+'" placeholder="Alle akzeptieren"></div><div class="fld"><label>Button Ablehnen</label><input class="inp" data-s="ccDecline" value="'+esc(s.ccDecline||'')+'" placeholder="Alle ablehnen"></div></div>'
      + '<div class="row2"><div class="fld"><label>Button Einstellungen (Kompakt)</label><input class="inp" data-s="ccEdit" value="'+esc(s.ccEdit||'')+'" placeholder="Einstellungen"></div><div class="fld"><label>Button Speichern</label><input class="inp" data-s="ccSave" value="'+esc(s.ccSave||'')+'" placeholder="Auswahl speichern"></div></div>'
      + '<div class="fld"><label>Link zur Datenschutzerklärung</label><input class="inp" data-s="ccPrivacy" value="'+esc(s.ccPrivacy||'')+'" placeholder="'+esc(ccT.footPriv || 'https://kunde.de/datenschutz')+'" inputmode="url" autocapitalize="none" autocorrect="off" spellcheck="false">'+(!s.ccPrivacy && ccT.footPriv ? '<div class="hint">Leer = Link aus der Fußzeile.</div>' : '')+'</div>'
      + '<div class="row2"><div class="fld"><label>Button-Farbe</label>'+colorField('s','ccBtnBg', s.ccBtnBg || ccT.primary || '#111111')+'</div><div class="fld"><label>Button-Schrift</label>'+colorField('s','ccBtnText', s.ccBtnText || ccT.primaryText || '#ffffff')+'</div></div>'
      + '<div class="row2"><div class="fld"><label>Hintergrund</label>'+colorField('s','ccBg', s.ccBg || '#ffffff')+'</div><div class="fld"><label>Schrift</label>'+colorField('s','ccInk', s.ccInk || '#1d1d1f')+'</div></div>'
      + (s.ccOn ? '<div class="flab" style="margin-top:4px">Weitere Kategorien zeigen</div>' + ccTg('ccFun','Funktional','fun') + ccTg('ccPerf','Statistik','perf') + ccTg('ccMkt','Marketing','mkt') : '')
      + '<button class="btn sm" style="width:100%;justify-content:center" data-a="ccPreview">'+I('eye',13)+'Banner-Vorschau</button><div class="hint">Die Wahl wird 12 Monate gespeichert und mit jeder Anfrage festgehalten. Kommt ein neuer Dienst dazu, fragt der Banner neu. Unten im Funnel steht „Cookies verwalten“ zum Widerrufen.</div>'
      : '<div class="hint" style="margin-top:-4px">Schaltet sich automatisch ein, sobald der Funnel den Meta-Pixel oder Videos von YouTube oder Vimeo nutzt.</div>') + '</div>';
  h += '<div class="psec"><h5>'+I('user',13)+'Personalisierung</h5><p class="hint" style="margin:0 0 10px">Wiederhole Eingaben des Besuchers in späteren Texten, z. B. „Danke, {{vorname}}!“. In jedem Textfeld fügst du sie über <b>Variable</b> ein. Mit <code>{{vorname|du}}</code> legst du fest, was erscheint, wenn das Feld leer bleibt.</p><div class="varrows">' + FP.vars(f).map(function(v){ return '<button class="varrow" data-a="copyVar" data-v="{{'+esc(v.key)+'}}" title="Kopieren"><span>'+esc(v.label)+'</span><code>{{'+esc(v.key)+'}}</code></button>'; }).join('') + '</div></div>';
  return h;
}

/* ---- editor mutations ---- */
function insertBlocks(blocks, pageIdx, at, box){ /* box: Ziel-Box, null = bewusst außerhalb, weggelassen = ergibt sich aus der Stelle */
  var f = F(), pg = f.pages[pageIdx];
  if(at == null || at < 0 || at > pg.blocks.length) at = pg.blocks.length;
  snap(true);
  if(box) box.props.count = (+box.props.count || 0) + blocks.length;
  var hostBox = box === undefined && at > 0 ? (pg.blocks[at - 1].type === 'box' ? {b:pg.blocks[at - 1]} : boxOf(pg, at - 1)) : null; /* hinter einem Element in einer Box eingefügt → gehört dazu */
  if(hostBox && hostBox.b.type === 'box' && (hostBox.end == null || at - 1 <= hostBox.end)) hostBox.b.props.count = (+hostBox.b.props.count || 0) + blocks.length;
  Array.prototype.splice.apply(pg.blocks, [at, 0].concat(blocks));
  S.pi = pageIdx; S.sel = blocks[blocks.length-1].id; S.rtab = 'el';
  touch(); renderLeft(); renderCanvas(true); renderRight();
}
function makeFromLib(id){
  var sec = T.SECTIONS.filter(function(s){ return s.id === id; })[0];
  if(sec) return sec.make();
  var b = T.fromLib(id);
  if(b.props.hasOwnProperty('key') && !b.props.key && b.type !== 'input') b.props.key = autoKey(b);
  else if(b.type === 'input') b.props.key = uniqueKey(b.props.key || 'feld');
  else if(b.props.key) b.props.key = uniqueKey(b.props.key);
  return [b];
}
function autoKey(b){ return uniqueKey(b.type === 'choice' ? 'frage' : b.type === 'slider' ? 'wert' : b.type); }
function uniqueKey(base){ var f = F(), keys = FP.allBlocks(f).map(function(b){ return b.props.key; }); if(keys.indexOf(base) < 0) return base; var i = 2; while(keys.indexOf(base+i) >= 0) i++; return base + i; }
var SECTION_PAGE = {'s-loader':{name:'Laden', extra:{hideProgress:true, vcenter:true, allowBack:false}}, 's-thanks':{name:'Danke', extra:{allowBack:false, autoButton:false, confetti:true}}, 's-thanks-trust':{name:'Danke', extra:{allowBack:false, autoButton:false, confetti:true}}, 's-hero':{name:'Start'}, 's-contact':{name:'Kontakt'}, 's-book':{name:'Termin'}};
function addSectionPage(id){
  var f = F(), sp = SECTION_PAGE[id] || {name:'Neue Seite'}; snap(true);
  var p = T.P(sp.name, makeFromLib(id), Object.assign({}, sp.extra||{}));
  var at = S.pi + 1; f.pages.splice(at, 0, p); S.pi = at; S.sel = null; S.rtab = 'page';
  touch(); renderLeft(); renderCanvas(); renderRight();
  toast('Neue Seite „'+sp.name+'“ nach Seite '+at+' eingefügt');
}
function addFromLibClick(id){
  if(/^s-/.test(id)) return addSectionPage(id); /* ganze Seiten nie in die offene Seite mischen */
  var blocks = makeFromLib(id), pg = curPage(), at = pg.blocks.length;
  if(S.sel){ var ix = pg.blocks.map(function(b){ return b.id; }).indexOf(S.sel); if(ix >= 0) at = ix + 1; }
  else { var lb = pg.blocks.length ? pg.blocks[pg.blocks.length-1] : null; if(lb && lb.type === 'button') at = pg.blocks.length - 1; }
  insertBlocks(blocks, S.pi, at);
}
/* ---- Box: umschließt die nächsten n Elemente. Verschieben, Einfügen und Löschen halten die Box stimmig ---- */
function boxOf(pg, ix){ /* Box, deren Bereich das Element an ix enthält (nicht die Box selbst) */
  for(var j = ix - 1; j >= 0; j--){ var b = pg.blocks[j]; if(b.type === 'box'){ var n = +b.props.count || 0; if(ix <= j + n) return {b:b, at:j, end:j + n}; } }
  return null;
}
/* Wie viele Einträge ein Element in page.blocks belegt: eine Box zählt mit Inhalt */
function boxLen(bl, ix){ var b = bl[ix]; return 1 + (b && b.type === 'box' ? Math.max(0, Math.min(+b.props.count || 0, bl.length - ix - 1)) : 0); }
/* Element (Box samt Inhalt) herausnehmen; die Box, in der es lag, wird kleiner */
function takeBlock(pg, ix){ var own = boxOf(pg, ix), n = boxLen(pg.blocks, ix); if(own) own.b.props.count = Math.max(0, (+own.b.props.count || 0) - n); return pg.blocks.splice(ix, n); }
/* Gezogenes Element an Stelle idx (gezählt vor dem Herausnehmen) einsetzen, in box oder außerhalb. false = liegt schon dort */
function dropBlock(pg, from, idx, box){
  var own = boxOf(pg, from), n = boxLen(pg.blocks, from);
  if(idx > from && idx < from + n) return false;
  if((idx === from || idx === from + n) && (own ? own.b : null) === (box || null)) return false;
  var grp = takeBlock(pg, from); if(idx > from) idx -= n;
  Array.prototype.splice.apply(pg.blocks, [idx, 0].concat(grp)); if(box) box.props.count = (+box.props.count || 0) + n;
  return true;
}
function moveBlock(dir){
  var pg = curPage(), ids = pg.blocks.map(function(b){ return b.id; }), ix = ids.indexOf(S.sel); if(ix < 0) return;
  var b = pg.blocks[ix];
  snap(true);
  if(b.type === 'box'){ /* Box wandert mit ihrem Inhalt */
    var n = Math.min(+b.props.count || 0, pg.blocks.length - ix - 1), grp = pg.blocks.splice(ix, n + 1), to = dir < 0 ? Math.max(0, ix - 1) : Math.min(pg.blocks.length, ix + 1);
    Array.prototype.splice.apply(pg.blocks, [to, 0].concat(grp)); touch(); renderCanvas(true); return;
  }
  var own = boxOf(pg, ix);
  if(dir < 0){
    if(own && ix === own.at + 1){ pg.blocks.splice(ix, 1); pg.blocks.splice(own.at, 0, b); own.b.props.count = Math.max(0, (+own.b.props.count || 0) - 1); touch(); renderCanvas(true); toast('Aus der Box genommen'); return; }
    var prev = ix > 0 ? boxOf(pg, ix - 1) : null, prevIsBox = ix > 0 && pg.blocks[ix - 1].type === 'box' && !(+pg.blocks[ix - 1].props.count);
    if(prev && prev.end === ix - 1 && (!own || own.b !== prev.b)){ prev.b.props.count = (+prev.b.props.count || 0) + 1; touch(); renderCanvas(true); toast('In die Box verschoben'); return; }
    if(prevIsBox){ pg.blocks[ix - 1].props.count = 1; touch(); renderCanvas(true); toast('In die Box verschoben'); return; }
  } else {
    if(own && ix === own.end){ own.b.props.count = Math.max(0, (+own.b.props.count || 0) - 1); touch(); renderCanvas(true); toast('Aus der Box genommen'); return; }
    var nx = pg.blocks[ix + 1];
    if(nx && nx.type === 'box'){ pg.blocks.splice(ix, 1); pg.blocks.splice(ix + 1, 0, b); nx.props.count = (+nx.props.count || 0) + 1; touch(); renderCanvas(true); toast('In die Box verschoben'); return; }
  }
  var ni = ix + dir; if(ni < 0 || ni >= pg.blocks.length){ touch(); return; }
  pg.blocks.splice(ix, 1); pg.blocks.splice(ni, 0, b); touch(); renderCanvas(true);
}
function dupBlock(){
  var pg = curPage(), ix = pg.blocks.map(function(b){ return b.id; }).indexOf(S.sel); if(ix < 0) return;
  snap(true); var src0 = pg.blocks[ix], grpN = src0.type === 'box' ? Math.min(+src0.props.count || 0, pg.blocks.length - ix - 1) : 0, own0 = boxOf(pg, ix);
  var cs = pg.blocks.slice(ix, ix + grpN + 1).map(function(x){ var c1 = clone(x); c1.id = uid(); if(c1.props.options) c1.props.options.forEach(function(o){ o.id = uid(); }); if(c1.props.key) c1.props.key = uniqueKey(c1.props.key); return c1; }), c = cs[0];
  if(own0) own0.b.props.count = (+own0.b.props.count || 0) + cs.length;
  Array.prototype.splice.apply(pg.blocks, [ix + grpN + 1, 0].concat(cs)); S.sel = c.id; touch(); renderLeft(); renderCanvas(true); renderRight();
}
/* Element kopieren und auf einer beliebigen Seite (auch in einem anderen Funnel) einfügen.
   Die Zwischenablage liegt im Speicher und zusätzlich im Browser, damit sie Seitenwechsel und neue Tabs übersteht. */
var CLIP = null;
try{ CLIP = JSON.parse(localStorage.getItem('tt-clip') || 'null'); }catch(x){}
function copyBlock(){
  var b = selBlock(); if(!b) return;
  CLIP = clone(b); try{ localStorage.setItem('tt-clip', JSON.stringify(CLIP)); }catch(x){} clipLast('block');
  toast((BNAME[b.type]||'Element')+' kopiert – auf einer anderen Seite mit ⌘V einfügen');
  var selEl = $('#scr .fp-b.sel'); if(selEl) placeTool(selEl);
  if(S.rtab === 'page') renderRight();
}
function pasteBlock(){
  try{ CLIP = JSON.parse(localStorage.getItem('tt-clip') || 'null'); }catch(x){}
  if(!CLIP){ toast('Noch nichts kopiert. Element markieren und ⌘C drücken.'); return; }
  var c = clone(CLIP); c.id = uid(); if(c.props && c.props.options) c.props.options.forEach(function(o){ o.id = uid(); }); if(c.props && c.props.key) c.props.key = uniqueKey(c.props.key);
  var pg = curPage(), at = pg.blocks.length;
  if(S.sel){ var ix = pg.blocks.map(function(b){ return b.id; }).indexOf(S.sel); if(ix >= 0) at = ix + 1; }
  else { var lb = pg.blocks[pg.blocks.length-1]; if(lb && lb.type === 'button' && c.type !== 'button') at = pg.blocks.length - 1; }
  insertBlocks([c], S.pi, at);
  toast((BNAME[c.type]||'Element')+' auf Seite '+(S.pi+1)+' eingefügt');
}
/* ---- Seiten kopieren: liegt im Browser-Speicher, darum auch in einem anderen Funnel oder einem zweiten Tab einfügbar ---- */
var PCLIP = null;
try{ PCLIP = JSON.parse(localStorage.getItem('tt-pclip') || 'null'); }catch(x){}
function clipLast(v){ try{ if(v) localStorage.setItem('tt-clip-last', v); return localStorage.getItem('tt-clip-last') || ''; }catch(x){ return ''; } }
function copyPage(i){
  var f = F(), p = f.pages[i == null ? S.pi : i]; if(!p) return;
  var pc = {page:clone(p), fid:f.id, fname:f.name || '', ts:Date.now()};
  try{ localStorage.setItem('tt-pclip', JSON.stringify(pc)); }catch(x){ toast('Seite ist zu groß zum Kopieren (viele eingebettete Bilder).'); return; }
  PCLIP = pc; clipLast('page');
  toast('Seite „'+(p.name || 'Seite')+'“ kopiert. Im Ziel-Funnel mit ⌘V oder unter Seiten einfügen, auch in einem anderen Tab.');
  renderLeft(); renderRight();
}
function pastePage(){
  try{ PCLIP = JSON.parse(localStorage.getItem('tt-pclip') || 'null'); }catch(x){}
  if(!PCLIP || !PCLIP.page){ toast('Noch keine Seite kopiert. Seite öffnen und unter „Seite“ auf Kopieren klicken.'); return; }
  var f = F(), c = clone(PCLIP.page), same = PCLIP.fid === f.id;
  var ids = {}; f.pages.forEach(function(p){ ids[p.id] = 1; });
  var cut = 0, ok = function(id){ if(!id) return ''; if(same && ids[id]) return id; cut++; return ''; };
  c.id = uid(); delete c.hidden;
  if(f.pages.some(function(p){ return p.name === c.name; })) c.name += ' (Kopie)';
  /* Sprünge zeigen auf Seiten des Quell-Funnels: in einem anderen Funnel gibt es die nicht, dann geht es einfach zur nächsten Seite */
  if(c.next) c.next = ok(c.next);
  (c.logic || []).forEach(function(r){ r.goto = ok(r.goto); });
  (c.scoreRoutes || []).forEach(function(r){ r.goto = ok(r.goto); });
  snap(true);
  (c.blocks || []).forEach(function(b){
    b.id = uid(); var pr = b.props || (b.props = {});
    if(pr.options) pr.options.forEach(function(o){ o.id = uid(); if(o.goto) o.goto = ok(o.goto); });
    if(pr.target) pr.target = ok(pr.target);
    (pr.routes || []).forEach(function(r){ r.goto = ok(r.goto); });
    if(pr.key) pr.key = uniqueKey(pr.key);
  });
  var at = S.pi + 1; f.pages.splice(at, 0, c); S.pi = at; S.sel = null; S.rtab = 'page';
  touch(); renderLeft(); renderCanvas(); renderRight();
  toast('Seite „'+c.name+'“ eingefügt'+(same ? '' : ' aus „'+(PCLIP.fname || 'anderem Funnel')+'“')+(cut ? '. '+cut+' Sprung'+(cut > 1 ? 'ziele' : 'ziel')+' gab es hier nicht, dort geht es jetzt zur nächsten Seite.' : '.'));
}
function pclipLabel(){ return PCLIP && PCLIP.page ? '„'+(PCLIP.page.name || 'Seite')+'“' : ''; }
/* Zweiter Tab hat etwas kopiert: Einfügen-Knöpfe sofort aktualisieren */
window.addEventListener('storage', function(e){
  if(e.key !== 'tt-pclip' && e.key !== 'tt-clip') return;
  try{ if(e.key === 'tt-pclip') PCLIP = JSON.parse(e.newValue || 'null'); else CLIP = JSON.parse(e.newValue || 'null'); }catch(x){}
  if(S.view === 'editor' && F()){ renderLeft(); renderRight(); }
});
function delBlock(){
  var pg = curPage(), ix = pg.blocks.map(function(b){ return b.id; }).indexOf(S.sel); if(ix < 0) return;
  snap(true); var own1 = boxOf(pg, ix); if(own1) own1.b.props.count = Math.max(0, (+own1.b.props.count || 0) - 1); pg.blocks.splice(ix,1); S.sel = null; S.rtab = 'page'; touch(); renderLeft(); renderCanvas(true); renderRight();
}
function addPage(){
  var f = F(); snap(true);
  var p = T.P('Seite '+(f.pages.length+1), [T.B('heading',{text:'Neue Seite', level:2}), T.B('text',{})]);
  var at = S.pi + 1; f.pages.splice(at, 0, p); S.pi = at; S.sel = null; S.rtab = 'page';
  touch(); renderLeft(); renderCanvas(); renderRight();
}
/* ---------- A/B-Test einer Seite ----------
   Datenmodell siehe FP.abBlocks (player.js): page.blocks ist die Version, die gerade im Editor offen ist, page.ab.other die andere. */
var AB_GOALS = [['lead','Anfrage abgeschickt'],['next','Nächste Seite erreicht'],['click','Klick auf Button oder Link dieser Seite']];
var AB_SPLITS = [['50','50 / 50'],['30','70 / 30 (B bekommt 30 %)'],['20','80 / 20 (B bekommt 20 %)']];
function abView(p){ return p && p.ab && p.ab.cur === 'b' ? 'b' : 'a'; }
function abDays(ts){ var d = Math.max(0, Math.floor((Date.now() - (ts || Date.now())) / 864e5)); return d === 0 ? 'heute' : d === 1 ? 'seit 1 Tag' : 'seit ' + d + ' Tagen'; }
function abKeys(blocks){ return (blocks || []).filter(function(b){ return b.props && b.props.key; }).map(function(b){ return b.props.key; }); }
/* Felder, die nur in einer Version vorkommen: Anfragen, Preise und Logik würden sonst je nach Version anders aussehen */
function abDiff(p){
  if(!p.ab) return [];
  var a = abKeys(FP.abBlocks(p, 'a')), b = abKeys(FP.abBlocks(p, 'b'));
  return a.filter(function(k){ return b.indexOf(k) < 0; }).map(function(k){ return {k:k, only:'A'}; }).concat(b.filter(function(k){ return a.indexOf(k) < 0; }).map(function(k){ return {k:k, only:'B'}; }));
}
function abNew(){
  var p = curPage(); if(!p || p.ab) return; snap(true);
  /* Gleiche Block- und Antwort-IDs wie A: Anfragen und Antwortverteilung passen so für beide Versionen */
  p.ab = {id:uid(), on:false, split:50, goal:p.blocks.some(function(b){ return b.type === 'button' && b.props.action === 'submit'; }) ? 'lead' : 'next', cur:'b', other:p.blocks};
  p.blocks = clone(p.blocks); S.sel = null;
  touch(); renderLeft(); renderCanvas(); renderRight();
  toast('Version B angelegt – ändere sie jetzt im Editor');
}
function abSwitch(v){
  var p = curPage(); if(!p || !p.ab || abView(p) === v) return;
  var t = p.blocks; p.blocks = p.ab.other || []; p.ab.other = t; p.ab.cur = v; S.sel = null;
  save(); renderLeft(); renderCanvas(); renderRight();
}
function abStart(){
  var f = F(), p = curPage(); if(!p || !p.ab) return;
  var go = function(){ snap(true); p.ab.on = true; if(!p.ab.since) p.ab.since = Date.now(); touch(); renderLeft(); renderRight(); toast(f.status === 'live' ? 'Test startet, sobald du veröffentlichst' : 'Test startet, sobald der Funnel live ist'); };
  var d = abDiff(p);
  if(d.length) confirmBox('Felder unterscheiden sich', 'In den Versionen gibt es unterschiedliche Eingabefelder ('+d.map(function(x){ return x.k + ' nur in ' + x.only; }).join(', ')+'). Anfragen sehen dann je nach Version anders aus. Trotzdem starten?', 'Trotzdem starten', go);
  else go();
}
function abPause(){ var p = curPage(); if(!p || !p.ab) return; snap(true); p.ab.on = false; touch(); renderLeft(); renderRight(); toast('Test pausiert – alle sehen Version A, sobald du veröffentlichst'); }
function abRestart(){
  var p = curPage(); if(!p || !p.ab) return;
  confirmBox('Ergebnis zurücksetzen?', 'Der Test beginnt von vorn. Die bisherigen Zahlen zählen nicht mehr mit, z. B. weil du eine Version stark geändert hast.', 'Zurücksetzen', function(){ snap(true); p.ab.id = uid(); p.ab.since = p.ab.on ? Date.now() : null; touch(); renderRight(); toast('Test beginnt von vorn'); });
}
function abEnd(keep){
  var p = curPage(); if(!p || !p.ab) return;
  confirmBox(keep === 'b' ? 'Version B übernehmen?' : 'Version A behalten?', keep === 'b' ? 'Version B wird zur normalen Seite, Version A wird entfernt. Der Test endet.' : 'Version B wird entfernt, die Seite bleibt wie vor dem Test. Der Test endet.', keep === 'b' ? 'B übernehmen' : 'A behalten', function(){
    snap(true); p.blocks = FP.abBlocks(p, keep); delete p.ab; S.sel = null; touch(); renderLeft(); renderCanvas(); renderRight();
    toast(F().status === 'live' ? 'Test beendet – nach dem Veröffentlichen gilt es live' : 'Test beendet');
  });
}
function abSeg(p, cls){
  var v = abView(p);
  return '<div class="seg abseg'+(cls ? ' ' + cls : '')+'" role="radiogroup" aria-label="Version bearbeiten">'
    + '<button type="button" role="radio" aria-checked="'+(v === 'a')+'" class="'+(v === 'a' ? 'on' : '')+'" data-a="abSwitch" data-v="a">A <span>Original</span></button>'
    + '<button type="button" role="radio" aria-checked="'+(v === 'b')+'" class="'+(v === 'b' ? 'on' : '')+'" data-a="abSwitch" data-v="b">B <span>Variante</span></button></div>';
}
function abPanel(f, pg){
  var h = '<div class="psec"><h5>'+I('split',13)+'A/B-Test</h5>';
  if(!pg.ab) return h + '<p class="hint" style="margin:0 0 10px">Teste eine zweite Version dieser Seite gegen das Original. Besucher sehen zufällig eine der beiden, die Auswertung zeigt, welche mehr bringt.</p><button class="btn sm" data-a="abNew" style="width:100%;justify-content:center">'+I('split',13)+'Version B anlegen</button></div>';
  var ab = pg.ab, d = abDiff(pg);
  h += '<div class="abst"><span class="pill '+(ab.on ? 'live' : 'draft')+'">'+(ab.on ? 'Läuft ' + abDays(ab.since) : ab.since ? 'Pausiert' : 'Noch nicht gestartet')+'</span></div>'
    + '<div class="fld"><label>Version bearbeiten</label>'+abSeg(pg, 'full')+'</div>'
    + '<div class="fld"><label>Ziel</label><select class="inp" data-ab="goal">'+AB_GOALS.map(function(o){ return '<option value="'+o[0]+'"'+(ab.goal === o[0] ? ' selected' : '')+'>'+o[1]+'</option>'; }).join('')+'</select><div class="hint">Daran misst die Auswertung, welche Version besser ist.</div></div>'
    + '<div class="fld"><label>Aufteilung A / B</label><select class="inp" data-ab="split">'+AB_SPLITS.map(function(o){ return '<option value="'+o[0]+'"'+(String(ab.split != null ? ab.split : 50) === o[0] ? ' selected' : '')+'>'+o[1]+'</option>'; }).join('')+'</select></div>'
    + (d.length ? '<div class="callout warn">'+I('info',14)+'<div>Unterschiedliche Eingabefelder: '+esc(d.map(function(x){ return x.k + ' nur in ' + x.only; }).join(', '))+'. Am besten haben beide Versionen dieselben Felder.</div></div>' : '')
    + '<div class="abbtns">'+(ab.on ? '<button class="btn sm" data-a="abPause">'+I('minus',13)+'Pausieren</button>' : '<button class="btn sm pri" data-a="abStart">'+I('play',13)+(ab.since ? 'Fortsetzen' : 'Test starten')+'</button>')
    + (ab.since ? '<button class="btn sm ghost" data-a="abResult">'+I('chart',13)+'Ergebnis</button>' : '')+'</div>'
    + '<div class="hint" style="margin:8px 0 0">'+(ab.on ? 'Ändere die Versionen während des Tests möglichst nicht, sonst ist das Ergebnis verfälscht. ' : '')+'Live gilt jede Änderung erst nach dem Veröffentlichen.</div>'
    + '<div class="flab" style="margin-top:14px">Test beenden</div><div class="abbtns"><button class="btn sm" data-a="abEnd" data-v="a">A behalten</button><button class="btn sm" data-a="abEnd" data-v="b">B übernehmen</button></div>'
    + (ab.since ? '<button class="btn sm ghost" data-a="abRestart" style="margin-top:6px">'+I('refresh',13)+'Ergebnis zurücksetzen</button>' : '');
  return h + '</div>';
}
/* Kopie einer Seite im selben Funnel: neue IDs, Regeln auf eigene Felder zeigen auf die Kopie, ein A/B-Test wird nicht mitkopiert */
function pageCopy(pg){
  var c = clone(pg), map = {}; c.id = uid(); c.name += ' (Kopie)'; delete c.ab; delete c.lg;
  c.blocks.forEach(function(b){ var n = uid(); map[b.id] = n; b.id = n; (b.props.options || []).forEach(function(o){ var m = uid(); map[o.id] = m; o.id = m; }); if(b.props.key) b.props.key = uniqueKey(b.props.key); });
  (c.logic || []).forEach(function(r){ (r.cond || []).forEach(function(cd){ if(!map[cd.bid]) return; cd.bid = map[cd.bid]; if(map[cd.val]) cd.val = map[cd.val]; }); });
  return c;
}
function dupPage(i){
  var f = F(); snap(true); var c = pageCopy(f.pages[i]);
  /* Kopie einer Ende-Seite (z. B. zweite Danke-Seite): beide bleiben Ende-Seiten */
  if(isEndPage(f, i)){ f.pages[i].end = true; c.end = true; }
  f.pages.splice(i+1, 0, c); S.pi = i+1; S.sel = null; touch(); renderLeft(); renderCanvas(); renderRight();
}
function delPage(i, after){
  var f = F(); if(f.pages.length < 2) return;
  confirmBox('Seite löschen?','„'+f.pages[i].name+'“ und alle Elemente darauf werden gelöscht.','Löschen',function(){
    snap(true); var id = f.pages[i].id; f.pages.splice(i,1);
    f.pages.forEach(function(p){ if(p.next === id) p.next = ''; (p.logic||[]).forEach(function(r){ if(r.goto === id) r.goto = ''; }); (p.scoreRoutes||[]).forEach(function(r){ if(r.goto === id) r.goto = ''; }); p.blocks.forEach(function(b){ if(b.props.target === id) b.props.target = ''; if(b.props.winPage === id) b.props.winPage = ''; if(b.props.losePage === id) b.props.losePage = ''; (b.props.options||[]).forEach(function(o){ if(o.goto === id) o.goto = ''; }); (b.props.routes||[]).forEach(function(r){ if(r.goto === id) r.goto = ''; }); }); });
    S.pi = Math.max(0, Math.min(i, f.pages.length-1)); S.sel = null; touch(); renderLeft(); renderCanvas(); renderRight(); if(after) after();
  }, true);
}
/* Automatischer Weiter-Button → echter Button-Baustein am Seitenende: dann gelten alle Button-Einstellungen (Stil, Icon, Größe …) */
function autoToButton(){
  var f = F(), pg = curPage(); if(!pg || FP.hasButton(pg) || FP.isEnd(f, S.pi)) return;
  snap(true);
  var b = T.B('button', {label: pg.buttonLabel || (f.theme || {}).nextLabel || 'Weiter'});
  delete pg.buttonLabel; delete pg.autoButton;
  pg.blocks.push(b); S.sel = b.id; S.rtab = 'el'; S.etab = 'd';
  touch(); renderLeft(); renderCanvas(true); renderRight();
  toast('Der Weiter-Button ist jetzt ein normaler Button. Stil, Icon und Größe stellst du rechts ein.');
}
function selectPage(i){ if(i === S.pi) return; S.pi = i; S.sel = null; if(S.rtab === 'el') S.rtab = 'page'; renderLeft(); renderCanvas(); renderRight(); }
/* Hinweis-Pfeil im Vorschaubild mit der Maus ziehen */
document.addEventListener('pointerdown', function(e){
  var a = e.target.closest && e.target.closest('#scr .fp-arw'); if(!a || e.button > 0) return;
  var blk = a.closest('.fp-b[data-bid]'); if(!blk) return;
  var id = blk.getAttribute('data-bid'); if(S.sel !== id) selectBlock(id);
  var b = selBlock(); if(!b || b.type !== 'arrow') return;
  e.preventDefault(); e.stopPropagation();
  /* am Text gezogen: nur der Text wandert, sonst beides zusammen */
  var tx = !!e.target.closest('.at'), K = tx ? ['tx', 'ty', '--atx', '--aty'] : ['x', 'y', '--ax', '--ay'];
  var sx = e.clientX, sy = e.clientY, ox = +b.props[K[0]] || 0, oy = +b.props[K[1]] || 0, moved = false, nx = ox, ny = oy;
  try{ a.setPointerCapture(e.pointerId); }catch(x){}
  a.classList.add('dragging'); var tool = $('#btool'); if(tool) tool.style.opacity = '0';
  var mv = function(ev){ var dx = ev.clientX - sx, dy = ev.clientY - sy; if(!moved && Math.abs(dx) + Math.abs(dy) < 3) return; moved = true; nx = Math.round(ox + dx); ny = Math.round(oy + dy); a.style.setProperty(K[2], nx + 'px'); a.style.setProperty(K[3], ny + 'px'); };
  var up = function(){ a.removeEventListener('pointermove', mv); a.removeEventListener('pointerup', up); a.removeEventListener('pointercancel', up); a.classList.remove('dragging'); if(tool) tool.style.opacity = '';
    if(moved){ snap(true); b.props[K[0]] = nx; b.props[K[1]] = ny; touch(); renderCanvas(true); renderRight(); } };
  a.addEventListener('pointermove', mv); a.addEventListener('pointerup', up); a.addEventListener('pointercancel', up);
}, true);
/* ================= Text direkt im Vorschaubild bearbeiten =================
   Doppelklick auf Überschrift, Text, Badge, Button oder Frage – oder ein zweiter Klick auf ein markiertes Element.
   Formatierung über die schwebende Leiste oder ⌘B / ⌘I / ⌘U. Gespeichert wird im gewohnten Text-Format (**fett**, *kursiv*, ++unterstrichen++, __Hervorhebung__, ==Akzent==, [[Marker]]). */
var INL = {heading:{sel:'.fp-h1,.fp-h2,.fp-h3', k:'text', multi:true}, text:{sel:'.fp-txt', k:'text', multi:true}, badge:{sel:'.fp-badge', k:'text'}, button:{sel:'.fp-btn .ln,.fp-btn>span:first-child', k:'label'}, choice:{sel:'.fp-q', k:'question', multi:true}, checkbox:{sel:'.fp-cb > span:last-child', k:'text', multi:true}};
var inl = null;
function inlTarget(blk, b){ var c = b && INL[b.type]; if(!c || !blk) return null; var el = blk.querySelector(c.sel); return el ? {el:el, cfg:c} : null; }
/* HTML aus dem Bearbeitungsfeld zurück ins Text-Format */
function htmlToMd(root){
  var walk = function(n){
    if(n.nodeType === 3){
      var text = n.nodeValue.replace(/ /g, ' ');
      for(var parent = n.parentElement; parent && parent !== root; parent = parent.parentElement){
        var color = parent.style.color || (parent.tagName === 'FONT' && parent.getAttribute('color'));
        if(color) return '{farbe:'+toHex(color)+'}'+text+'{/farbe}';
      }
      return text;
    }
    if(n.nodeType !== 1) return '';
    var tag = n.tagName.toLowerCase(), cl = n.classList;
    if(n.hasAttribute('data-ai')) return '{anim:'+n.getAttribute('data-ai')+'}';
    if(tag === 'svg' || cl.contains('rq') || cl.contains('fp-var-x')) return '';
    if(tag === 'br') return '\n';
    var inner = [].map.call(n.childNodes, walk).join(''), st = n.style || {};
    if(!inner.replace(/\n/g, '').trim()) return inner;
    var a = '', z = '';
    if(cl.contains('fp-ul')){ a = z = '__'; }
    else if(cl.contains('fp-hl')){ a = z = '=='; }
    else if(tag === 'mark' || cl.contains('fp-mk')){ a = '[['; z = ']]'; }
    else if(tag === 'a'){ a = '['; z = '](' + (n.getAttribute('href') || '') + ')'; }
    var b = tag === 'b' || tag === 'strong' || st.fontWeight === 'bold' || +st.fontWeight >= 600;
    var i = tag === 'i' || tag === 'em' || st.fontStyle === 'italic';
    var u = tag === 'u' || /underline/.test(st.textDecoration || '');
    if(u) inner = '++' + inner + '++';
    if(i) inner = '*' + inner + '*';
    if(b) inner = '**' + inner + '**';
    var out = a + inner + z;
    return (tag === 'div' || tag === 'p') ? '\n' + out : out;
  };
  return [].map.call(root.childNodes, walk).join('').replace(/^\n/, '').replace(/\*\*\*\*/g, '').replace(/\n{3,}/g, '\n\n');
}
function inlStart(bid, x, y){
  var b = selBlock(); if(!b || b.id !== bid) return;
  var blk = $('#scr .fp-b[data-bid="'+bid+'"]'), t = inlTarget(blk, b); if(!t) return;
  if(inl) inlFinish();
  snap(true);
  var raw = String(b.props[t.cfg.k] || '');
  t.el.innerHTML = FP.md(raw) || '';
  t.el.querySelectorAll('svg').forEach(function(sv){ sv.setAttribute('contenteditable', 'false'); });
  t.el.setAttribute('contenteditable', 'true'); t.el.setAttribute('spellcheck', 'true');
  blk.classList.add('editing'); blk.removeAttribute('draggable');
  inl = {bid:bid, b:b, el:t.el, k:t.cfg.k, multi:!!t.cfg.multi, blk:blk};
  t.el.addEventListener('input', inlInput);
  t.el.addEventListener('keydown', inlKey);
  t.el.addEventListener('paste', inlPaste);
  t.el.focus();
  /* Cursor dorthin, wo geklickt wurde – sonst ans Ende */
  var r = null;
  if(x != null && document.caretRangeFromPoint) r = document.caretRangeFromPoint(x, y);
  if(!r || !t.el.contains(r.startContainer)){ r = document.createRange(); r.selectNodeContents(t.el); r.collapse(false); }
  var sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
  var tool = $('#btool'); if(tool) tool.style.visibility = 'hidden';
  inlBar();
}
function inlInput(){ if(!inl) return; inl.b.props[inl.k] = htmlToMd(inl.el); touch(); var f = $('#rp [data-p="'+inl.k+'"]'); if(f && document.activeElement !== f) f.value = inl.b.props[inl.k]; inlPlace(); }
function inlKey(e){
  if(e.key === 'Escape'){ e.preventDefault(); inlStop(); return; }
  if(e.key === 'Enter'){ e.preventDefault(); if(inl.multi && !e.metaKey && !e.ctrlKey) document.execCommand('insertLineBreak'); else inlStop(); return; }
  var mod = e.metaKey || e.ctrlKey, k = e.key.toLowerCase();
  if(mod && (k === 'b' || k === 'i' || k === 'u')){ e.preventDefault(); inlCmd(k === 'b' ? 'bold' : k === 'i' ? 'italic' : 'underline'); }
  if(mod && k === 'z'){ e.stopPropagation(); }
}
function inlPaste(e){ e.preventDefault(); var t = (e.clipboardData || window.clipboardData).getData('text/plain'); document.execCommand('insertText', false, inl && !inl.multi ? t.replace(/\s*\n\s*/g, ' ') : t); }
/* Speichern ohne Neuaufbau (z. B. kurz bevor die Vorschau ohnehin neu gezeichnet wird) */
function inlFinish(){
  if(!inl) return; var it = inl; inl = null;
  it.b.props[it.k] = htmlToMd(it.el); touch();
  it.el.removeEventListener('input', inlInput); it.el.removeEventListener('keydown', inlKey); it.el.removeEventListener('paste', inlPaste);
  var bar = $('#inlbar'); if(bar) bar.remove();
  var tool = $('#btool'); if(tool) tool.style.visibility = '';
}
function inlStop(){ if(!inl) return; inlFinish(); renderCanvas(true); renderRight(); }
/* Fett, kursiv, unterstrichen als echte Tags setzen – execCommand würde bei fetten Überschriften das Fett entfernen */
var INL_TAG = {bold:['strong','strong,b'], italic:['em','em,i'], underline:['u','u']};
function inlCmd(cmd){ if(!inl) return; inl.el.focus(); var t = INL_TAG[cmd]; inlWrap(t[1], t[0]); }
/* Markierten Text mit Hervorhebung, Akzent oder Marker versehen (oder wieder entfernen) */
function inlWrap(match, tag){
  var cls = /^[\w-]+$/.test(match) && match.indexOf('fp-') === 0 ? match : '', q = cls ? '.' + cls : match;
  if(!inl) return; var sel = getSelection(); if(!sel.rangeCount) return; var r = sel.getRangeAt(0);
  var node = r.commonAncestorContainer; node = node.nodeType === 1 ? node : node.parentNode;
  var hit = node.closest(q);
  if(hit && inl.el.contains(hit)){
    hit.querySelectorAll('svg').forEach(function(sv){ sv.remove(); });
    while(hit.firstChild) hit.parentNode.insertBefore(hit.firstChild, hit); hit.remove();
  } else {
    if(r.collapsed) return;
    var w = document.createElement(tag); if(cls) w.className = cls; w.appendChild(r.extractContents());
    w.querySelectorAll(q).forEach(function(x){ while(x.firstChild) x.parentNode.insertBefore(x.firstChild, x); x.remove(); });
    if(cls === 'fp-ul'){ var tmp = document.createElement('div'); tmp.innerHTML = FP.md('__x__'); tmp.querySelectorAll('svg').forEach(function(sv){ sv.setAttribute('contenteditable', 'false'); w.appendChild(sv); }); }
    r.insertNode(w); sel.removeAllRanges(); var nr = document.createRange(); nr.selectNodeContents(w); sel.addRange(nr);
  }
  inlInput(); inlState();
}
function inlClear(){ if(!inl) return; var sel = getSelection(); if(!sel.rangeCount || sel.getRangeAt(0).collapsed){ inl.el.textContent = inl.el.textContent; } else { document.execCommand('removeFormat'); var r = sel.getRangeAt(0), node = r.commonAncestorContainer; node = node.nodeType === 1 ? node : node.parentNode; var hit = node.closest('.fp-ul,.fp-hl,mark'); if(hit && inl.el.contains(hit)){ hit.querySelectorAll('svg').forEach(function(sv){ sv.remove(); }); while(hit.firstChild) hit.parentNode.insertBefore(hit.firstChild, hit); hit.remove(); } } inlInput(); inlState(); }
function inlSize(d){
  if(!inl) return; var b = inl.b, cur = +b.props.size || Math.round(parseFloat(getComputedStyle(inl.el).fontSize));
  var nv = Math.max(10, Math.min(72, cur + d)); b.props.size = nv; inl.el.style.fontSize = nv + 'px'; touch(); inlPlace();
  var f = $('#rp [data-p="size"]'); if(f) f.value = nv;
}
/* Der native Farbdialog kann den Fokus und die aktuelle Textauswahl übernehmen. */
function inlPickInk(picker){
  var sel = getSelection(), range = sel.rangeCount ? sel.getRangeAt(0) : null;
  if(!range || !inl.el.contains(range.commonAncestorContainer)) range = inl.lastRange;
  if(!range || range.collapsed){ toast('Markiere zuerst den Text, den du einfärben möchtest'); return; }
  inl.inkRange = range.cloneRange();
  var start = range.startContainer;
  picker.value = toHex(getComputedStyle(start.nodeType === 1 ? start : start.parentElement).color);
  picker.click();
}
function inlApplyInk(picker){
  var range = inl && inl.inkRange;
  if(!range || !inl.el.contains(range.commonAncestorContainer)) return;
  inl.inkRange = null;
  inl.el.focus();
  var sel = getSelection(); sel.removeAllRanges(); sel.addRange(range);
  document.execCommand('foreColor', false, picker.value);
  inlInput(); inlState();
}
function inlAlign(v){ if(!inl) return; inl.b.props.align = v; inl.blk.style.textAlign = v; touch(); inlState(); inlPlace(); }
function inlBar(){
  var scr = $('#scr'); if(!scr || !inl) return;
  var old = $('#inlbar'); if(old) old.remove();
  var bar = document.createElement('div'); bar.className = 'inlbar'; bar.id = 'inlbar';
  var B = function(a, ic, t, v){ return '<button type="button" data-inl="'+a+'"'+(v ? ' data-v="'+v+'"' : '')+' title="'+t+'" aria-label="'+t+'">'+I(ic, 15)+'</button>'; };
  var sizeable = inl.b.type === 'heading' || inl.b.type === 'text' || inl.b.type === 'checkbox';
  bar.innerHTML = B('bold','fBold','Fett (⌘B)') + B('italic','fItalic','Kursiv (⌘I)') + B('underline','fUnder','Unterstrichen (⌘U)') + '<i></i>'
    + B('hl','fHl','Hervorheben (Stil im Design-Tab)') + B('accent','fAccent','Akzentfarbe') + B('ink','inkDrop','Schriftfarbe für markierten Text') + '<input type="color" class="inl-ink-picker" tabindex="-1" aria-label="Schriftfarbe wählen">' + B('mark','fMark','Marker') + B('link','link','Link') + '<i></i>'
    + (sizeable ? B('small','fSmall','Kleiner') + B('big','fBig','Größer') + '<i></i>' : '')
    + B('align','fLeft','Links','left') + B('align','fCenter','Mitte','center') + B('align','fRight','Rechts','right') + '<i></i>'
    + B('clear','fClear','Formatierung entfernen') + '<button type="button" class="ok" data-inl="done" title="Fertig (Esc)">Fertig</button>';
  var picker = bar.querySelector('.inl-ink-picker');
  picker.addEventListener('change', function(){ inlApplyInk(picker); });
  bar.addEventListener('mousedown', function(e){ e.preventDefault(); }); /* Markierung im Text behalten */
  bar.addEventListener('click', function(e){
    var btn = e.target.closest('[data-inl]'); if(!btn) return; var a = btn.getAttribute('data-inl');
    if(a === 'bold' || a === 'italic' || a === 'underline') inlCmd(a);
    else if(a === 'hl') inlWrap('fp-ul', 'span');
    else if(a === 'ink') inlPickInk(picker);
    else if(a === 'accent') inlWrap('fp-hl', 'span');
    else if(a === 'mark') inlWrap('fp-mk', 'mark');
    else if(a === 'small') inlSize(-2); else if(a === 'big') inlSize(2);
    else if(a === 'align') inlAlign(btn.getAttribute('data-v'));
    else if(a === 'clear') inlClear();
    else if(a === 'done') inlStop();
    else if(a === 'link'){
      var sel = getSelection(), r = sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null; if(!r || r.collapsed){ toast('Markiere zuerst den Text für den Link'); return; }
      promptBox('Link einfügen', 'Adresse (https://…)', 'https://', function(u){ if(!inl) return; inl.el.focus(); var s2 = getSelection(); s2.removeAllRanges(); s2.addRange(r); if(/^(https?:\/\/|mailto:)/.test(u)) document.execCommand('createLink', false, u); inlInput(); });
    }
  });
  document.body.appendChild(bar);
  if(!scr._inlScroll){ scr._inlScroll = true; scr.addEventListener('scroll', inlPlace, {passive:true}); }
  inlPlace(); inlState();
}
/* Leiste über der Markierung, sonst über dem Text; unter dem Text, wenn oben kein Platz ist */
function inlPlace(){
  var bar = $('#inlbar'), scr = $('#scr'); if(!bar || !scr || !inl) return;
  var sel = getSelection(), rr = null;
  if(sel.rangeCount && !sel.getRangeAt(0).collapsed && inl.el.contains(sel.getRangeAt(0).commonAncestorContainer)) rr = sel.getRangeAt(0).getBoundingClientRect();
  /* Feste Position im Fenster, damit die Leiste breiter als das Handy sein darf */
  var r = rr && rr.width ? rr : inl.el.getBoundingClientRect(), sr = scr.getBoundingClientRect();
  var top = r.top - bar.offsetHeight - 10, below = false;
  if(top < Math.max(8, sr.top - 40)){ top = r.bottom + 10; below = true; }
  bar.classList.toggle('below', below);
  bar.style.top = top + 'px';
  bar.style.left = Math.max(8, Math.min(innerWidth - bar.offsetWidth - 8, r.left + r.width / 2 - bar.offsetWidth / 2)) + 'px';
}
function inlState(){
  var bar = $('#inlbar'); if(!bar || !inl) return;
  var sel = getSelection(), node = sel.rangeCount ? sel.getRangeAt(0).commonAncestorContainer : null; node = node && (node.nodeType === 1 ? node : node.parentNode);
  if(node && inl.el.contains(node)){
    inl.lastRange = sel.getRangeAt(0).cloneRange();
    bar.querySelector('[data-inl="ink"]').style.setProperty('--ink-swatch', getComputedStyle(node).color);
  }
  [['bold','strong,b'],['italic','em,i'],['underline','u'],['hl','.fp-ul'],['accent','.fp-hl'],['mark','mark']].forEach(function(x){ var b2 = bar.querySelector('[data-inl="'+x[0]+'"]'); if(b2) b2.classList.toggle('on', !!(node && inl.el.contains(node) && node.closest(x[1]))); });
  var al = inl.b.props.align || 'left'; bar.querySelectorAll('[data-inl="align"]').forEach(function(b2){ b2.classList.toggle('on', b2.getAttribute('data-v') === al); });
}
document.addEventListener('click', function(e){ var a = e.target.closest && e.target.closest('#scr .fp-auto'); if(!a) return; e.preventDefault(); e.stopPropagation(); autoToButton(); }, true);
document.addEventListener('selectionchange', function(){ if(inl){ inlState(); inlPlace(); } });
window.addEventListener('resize', function(){ if(inl) inlPlace(); });
/* Doppelklick startet die Bearbeitung, ein zweiter Klick auf ein markiertes Element ebenso; Klick daneben beendet sie */
document.addEventListener('dblclick', function(e){
  var blk = e.target.closest && e.target.closest('#scr .fp-b[data-bid]'); if(!blk || inl && inl.blk === blk) return;
  var id = blk.getAttribute('data-bid'); if(S.sel !== id) selectBlock(id);
  var b = selBlock(); if(!b || !INL[b.type]) return;
  e.preventDefault(); inlStart(id, e.clientX, e.clientY);
});
document.addEventListener('mousedown', function(e){
  if(!inl) return;
  if(e.target.closest('#inlbar') || inl.el.contains(e.target) || e.target.closest('.mbg')) return;
  inlStop();
}, true);
document.addEventListener('click', function(e){
  if(inl || S.paint) return;
  var blk = e.target.closest && e.target.closest('#scr .fp-b[data-bid]'); if(!blk || e.target.closest('#btool')) return;
  var id = blk.getAttribute('data-bid'); if(S.sel !== id || e.detail > 1) return;
  var b = selBlock(), t = inlTarget(blk, b); if(!t) return;
  var r = t.el.getBoundingClientRect();
  if(e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom){ e.stopPropagation(); setTimeout(function(){ if(!inl) inlStart(id, e.clientX, e.clientY); }, 0); }
}, true);

/* Zeilenhöhe, die gerade gilt (Theme oder Vorlage), als Platzhalter */
function b0lh(p){ var t = (F() && F().theme) || {}, b = selBlock(); if(b && b.type === 'heading'){ var m = /\.fp-h1,\.fp-h2,\.fp-h3\{line-height:([\d.]+)/.exec(t.customCss || ''); return t.headingLh || (m ? m[1] : 1.15); } return t.lineHeight || 1.55; }
/* ================= Format übertragen (wie der Pinsel in Word) =================
   Kopiert alle Gestaltungs-Eigenschaften eines Elements – ohne Inhalt – und überträgt sie auf ein anderes, auch auf anderen Seiten.
   Gleicher Typ: sieht danach genauso aus. Anderer Typ: Stil, Abstände, Ausrichtung (bei Texten auch Größe und Zeilenhöhe). */
var FMT_SKIP = {id:1, text:1, label:1, question:1, desc:1, sub:1, options:1, items:1, src:1, photos:1, names:1, quote:1, name:1, role:1, img:1, url:1, before:1, after:1, labelBefore:1, labelAfter:1, alt:1, key:1, required:1, action:1, target:1, waNumber:1, waText:1, placeholder:1, inputType:1, min:1, max:1, step:1, def:1, unit:1, isQuantity:1, qtyFactor:1, routes:1, slots:1, blocked:1, excludeDays:1, days:1, offset:1, dur:1, where:1, code:1, score:1, count:1, source:1, title:1, totalLabel:1, prefix:1, note:1, cta:1, hint:1, accept:1, minutes:1, texts:1, json:1, emojis:1, faceLabels:1, minLabel:1, maxLabel:1, multi:1, maxSelect:1, autoNext:1, showPrices:1, validDays:1, more:1, rows:1, x:1, y:1, duration:1, start:1, logic:1, pos:1, noHolidays:1, showItems:1, faq:1};
var FMT_CROSS = {align:1, mt:1, mb:1, half:1, halfPos:1, halfGap:1};
var FMT_TEXTY = {heading:1, text:1};
var FCLIP = null;
try{ FCLIP = JSON.parse(localStorage.getItem('tt-fclip') || 'null'); }catch(x){}
function fmtCopy(paint){
  var b = selBlock(); if(!b) return;
  var pr = {}; Object.keys(b.props || {}).forEach(function(k){ if(!FMT_SKIP[k]) pr[k] = clone(b.props[k]); });
  FCLIP = {type:b.type, props:pr}; try{ localStorage.setItem('tt-fclip', JSON.stringify(FCLIP)); }catch(x){}
  if(paint){ S.paint = true; document.body.classList.add('painting'); toast('Format kopiert – klicke auf ein Element, um es zu übertragen (Esc bricht ab)'); }
  else toast('Format von „'+(BNAME[b.type]||b.type)+'“ kopiert – mit ⌥⌘V auf ein anderes Element übertragen');
  renderRight();
}
function fmtStop(){ S.paint = false; document.body.classList.remove('painting'); }
function fmtKeyOk(k, same, texty){ return same ? !FMT_SKIP[k] : (STYLE_KEYS.indexOf(k) >= 0 || FMT_CROSS[k] || (texty && (k === 'size' || k === 'lh' || k === 'hl'))); }
function fmtApply(b){
  if(!FCLIP || !b) return;
  var same = b.type === FCLIP.type, texty = FMT_TEXTY[b.type] && FMT_TEXTY[FCLIP.type];
  snap(true);
  /* zuerst alte Gestaltung entfernen, damit es danach wirklich gleich aussieht */
  Object.keys(b.props).forEach(function(k){ if(fmtKeyOk(k, same, texty) && !(k in FCLIP.props)) delete b.props[k]; });
  Object.keys(FCLIP.props).forEach(function(k){ if(fmtKeyOk(k, same, texty)) b.props[k] = clone(FCLIP.props[k]); });
  touch(); renderCanvas(true); renderRight();
  toast(same ? 'Format übertragen' : 'Stil übertragen (anderer Element-Typ: Schrift, Farben, Box und Abstände)');
}
/* Klick im Pinsel-Modus überträgt das Format auf das angeklickte Element */
document.addEventListener('click', function(e){
  if(!S.paint) return;
  if(e.target.closest && e.target.closest('#btool')) return;
  var blk = e.target.closest && e.target.closest('#scr .fp-b[data-bid]');
  if(!blk){ if(e.target.closest && e.target.closest('#scr')) fmtStop(); return; } /* Seitenwechsel & Menüs lassen den Pinsel aktiv */
  e.preventDefault(); e.stopPropagation();
  var id = blk.getAttribute('data-bid'), b = curPage().blocks.filter(function(x){ return x.id === id; })[0];
  fmtStop(); S.sel = id; S.rtab = 'el'; fmtApply(b); renderLeft();
}, true);

function selectBlock(id){ S.sel = id; S.rtab = 'el'; S.openOpts = {}; $$('#scr .fp-b.sel').forEach(function(e){ e.classList.remove('sel'); }); var el = $('#scr .fp-b[data-bid="'+id+'"]'); if(el){ el.classList.add('sel'); placeTool(el); } renderRight(); }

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
      + '<div '+phoneAttrs(dev==='desk')+'><div class="notch"></div><div class="scr" data-fp-scroll style="background:'+esc(f.theme.bg)+'"><div class="sbar" style="color:'+esc(f.theme.text)+';background:'+esc(f.theme.bg)+'"><span>9:41</span><i></i></div><div class="fp-host" id="pvhost"></div></div></div>'
      + '<div class="note">Testmodus · Eingaben landen als „Test“ in deinen Kontakten · Videos werden nur im veröffentlichten Funnel abgespielt</div>';
    var host = w.querySelector('#pvhost');
    /* Vorschau einer ausgeblendeten Seite: nur hier einblenden, sonst ließe sie sich nicht ansehen */
    var sp = startIdx ? f.pages[startIdx] : null, pf = sp && sp.hidden ? Object.assign({}, f, {pages:f.pages.map(function(p){ return p === sp ? Object.assign({}, p, {hidden:false}) : p; })}) : f;
    if(pf !== f) toast('„'+sp.name+'“ ist ausgeblendet – Besucher sehen diese Seite nicht');
    /* Ab einer späteren Seite getestet: für die übersprungenen Seiten Beispielantworten einsetzen */
    var inst = FP.mount(host, pf, {answers:sp ? FP.sampleAnswers(f, null, startIdx) : null, scrollEl: w.querySelector('.scr'), consentPreview:FP.consentOn(f), ccContainer:w.querySelector('.phone'), onEvent:function(t, d){ if(isAdmin()) trackEvent(f, t, d); },
      onSubmit:function(lead){ if(!isAdmin()){ toast('Vorschau – es wurde nichts gespeichert'); return; } db.leads.unshift(Object.assign({id:uid(), funnelId:f.id, funnelName:f.name, createdAt:Date.now(), status:'neu', notes:'', test:true}, lead)); save(); toast('Test-Lead gespeichert'); },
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
  var xs = Object.assign({}, f.settings); delete xs.automation;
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
/* ---- Funnel anlegen: Assistent (Vorlage → Details) ---- */
function uniqueName(n){ var names = db.funnels.map(function(f){ return f.name; }); if(names.indexOf(n) < 0) return n; for(var i = 2; ; i++){ var c = n + ' (' + i + ')'; if(names.indexOf(c) < 0) return c; } }
/* Reservierte Adressen: kollidieren mit Seiten von TapTell selbst. Dieselbe Liste landet per build.py in vercel.json. */
var RESERVED_SLUGS = ['index','f','src','assets','landing','design','docs','supabase','app','api','admin','auth','login','logout','signup','register','account','settings','dashboard','embed','config','www','impressum','gf','case-studies','use-cases','datenschutz','agb','kontakt','preise','hilfe','support','status','static','public','fuer','branchen','leads','leads-demo'];
function slugReserved(s){ return RESERVED_SLUGS.indexOf(s) >= 0; }
function slugTaken(s, exceptId){ return slugReserved(s) || db.funnels.some(function(f){ return f.slug === s && f.id !== exceptId; }); }
function slugError(s, exceptId){ return !s ? 'Bitte gib eine Adresse ein.' : slugReserved(s) ? 'Diese Adresse ist für TapTell reserviert.' : slugTaken(s, exceptId) ? 'Diese Adresse ist schon vergeben.' : ''; }
function uniqueSlug(base, exceptId){ base = slug(base).slice(0, 48) || 'funnel'; var s = base, i = 2; while(slugTaken(s, exceptId)) s = base + '-' + (i++); return s; }
function loadFontsFor(f){ FP.usedFonts(f).forEach(function(n){ var u = FP.fontLink(n); if(!u || document.querySelector('link[data-ff="'+n+'"]')) return; var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = u; l.setAttribute('data-ff', n); document.head.appendChild(l); }); }
function newFunnelModal(){
  var W = {step:0, tpl:null, d:null, name:'', slug:'', slugEdited:false, clientId:'', shared:false, q:'', ai:{prompt:'', company:'', brand:'', address:'du', busy:false, err:'', note:''}};
  var tplList = T.TEMPLATES.map(function(t){ return {id:t.id, d:t.make()}; });
  var m = modal({title:'Neuen Funnel erstellen', size:'wide wiz', body:'', foot:'<span></span>'});
  var el = m.el, mb = el.querySelector('.mb'), mf = el.querySelector('.mf'), mh = el.querySelector('.mh > div');
  var steps = function(){ if(!W.step) return '<p>Wie möchtest du starten?</p>'; var cur = W.step === 'ai' ? 1 : W.step; return '<div class="wsteps">'+[['1', W.step === 'ai' || W.tpl === 'ai' ? 'Mit KI beschreiben' : W.tpl === 'blank' ? 'Leer starten' : 'Vorlage wählen'],['2','Details & Vorschau']].map(function(s, i){ return '<span class="ws'+(cur===i+1?' on':'')+(cur>i+1?' done':'')+'"><b>'+(cur>i+1?I('check',12):s[0])+'</b>'+s[1]+'</span>'; }).join('<i></i>')+'</div>'; };
  /* Einstieg: Vorlage, KI oder leer. Die Vorschau zeigt echte Vorlagen */
  function renderStart(){
    var pv = ['terrasse','restaurant','strategy'].map(function(id){ return tplList.filter(function(x){ return x.id === id; })[0]; }).filter(Boolean);
    mb.innerHTML = '<div class="wstart">'
      + '<div role="button" tabindex="0" data-w="tpls"><span class="wsv tpl" aria-hidden="true">'+pv.map(function(x){ return '<i>'+mini({pages:x.d.pages, theme:x.d.theme, settings:x.d.settings || {}})+'</i>'; }).join('')+'</span><b>Mit Vorlage starten</b><small>'+(tplList.length - 1)+' fertige Funnels nach Branche, alles frei anpassbar.</small></div>'
      + '<div role="button" tabindex="0" data-w="ai"><span class="wsv ai" aria-hidden="true"><em>'+I('sparkles', 15)+'Konfigurator für Carports, Preise ab 3.900 €</em><i></i><i></i><i></i></span><b>Mit KI erstellen</b><small>Beschreibe in einem Satz, was der Funnel können soll.</small></div>'
      + '<div role="button" tabindex="0" data-w="pick" data-id="blank"><span class="wsv leer" aria-hidden="true"><i>'+I('plus', 20)+'</i></span><b>Leer starten</b><small>Eine leere Seite, du baust alles selbst auf.</small></div></div>';
    mf.innerHTML = '<button class="btn" data-close>Abbrechen</button>';
    setTimeout(function(){ var b = mb.querySelector('.wstart [role=button]'); if(b) b.focus({preventScroll:true}); }, 30);
  }
  function grid(){
    var q = W.q.toLowerCase();
    var shown = tplList.filter(function(x){ return (S.tcat === 'Alle' || x.d.cats.indexOf(S.tcat) >= 0) && x.id !== 'blank' && (!q || (x.d.name+' '+x.d.desc).toLowerCase().indexOf(q) >= 0); });
    return shown.length ? '<div class="tgrid">' + shown.map(function(x){ var f = {pages:x.d.pages, theme:x.d.theme, settings:x.d.settings||{}}; TPLPREV[x.id] = f; return '<div class="tcard" role="button" tabindex="0" data-w="pick" data-id="'+x.id+'"><div class="thumb">'+mini(f)+'</div><div class="tm"><b>'+esc(x.d.name)+'</b><span>'+esc(x.d.desc)+'</span><div class="tags">'+x.d.cats.map(function(c){ return '<span class="tag'+(c==='Konfigurator'?' a':'')+'">'+c+'</span>'; }).join('')+'<span class="tag">'+x.d.pages.length+' Seiten</span></div></div></div>'; }).join('') + '</div>'
      : '<div class="wempty">Keine Vorlage gefunden. <button class="btn sm" data-w="pick" data-id="blank">Leer starten</button></div>';
  }
  function render(){
    mh.innerHTML = '<h2>Neuen Funnel erstellen</h2>' + steps();
    el.firstChild.classList.toggle('wst', !W.step);
    if(!W.step){ renderStart(); return; }
    if(W.step === 'ai'){ renderAi(); return; }
    if(W.step === 1){
      mb.innerHTML = ''
        + '<div class="wbar"><label class="search" style="min-width:0;flex:1;max-width:320px;height:36px">'+I('search')+'<input id="wq" placeholder="Vorlage suchen …" value="'+esc(W.q)+'"></label><div class="tfil" style="margin:0">'+T.CATS.map(function(c){ return '<button class="chip'+(S.tcat===c?' on':'')+'" data-w="cat" data-v="'+c+'">'+c+'</button>'; }).join('')+'</div></div><div id="wgrid">'+grid()+'</div>';
      mf.innerHTML = '<span class="hint" style="margin:0 auto 0 0">Inhalte, Design und Logik kannst du danach frei anpassen.</span><button class="btn" data-w="start">'+I('left',14)+'Zurück</button>';
      var qi = mb.querySelector('#wq'); qi.oninput = function(){ W.q = qi.value; mb.querySelector('#wgrid').innerHTML = grid(); }; setTimeout(function(){ qi.focus(); }, 30);
      return;
    }
    var d = W.d, f = {pages:d.pages, theme:d.theme, settings:d.settings||{}};
    var serr = slugError(W.slug);
    mb.innerHTML = '<div class="wz2"><div class="wzprev"><div class="wzph"><span>'+I('play',13)+'Vorschau – klick dich durch</span><button class="btn ghost sm" data-w="restart">'+I('refresh',13)+'Neu starten</button></div><div class="phone wzphone"><div class="notch"></div><div class="scr" data-fp-scroll style="background:'+esc(d.theme.bg)+'"><div class="sbar" style="color:'+esc(d.theme.text)+'"><span>9:41</span><i></i></div><div class="fp-host" id="wzhost"></div></div></div></div>'
      + '<div class="wzform"><div class="wztpl"><span class="tag a">'+(W.tpl === 'ai' ? 'KI-Entwurf' : W.tpl === 'blank' ? 'Leer' : 'Vorlage')+'</span><b>'+esc(d.name)+'</b><p>'+esc(d.desc)+'</p><div class="wzpages">'+d.pages.map(function(p, i){ return '<span>'+(i+1)+' · '+esc(p.name)+'</span>'; }).join('')+'</div></div>'
      + '<div class="fld"><label>Name des Funnels</label><input class="inp" id="wname" value="'+esc(W.name)+'" placeholder="z. B. Tischkonfigurator Frühjahr"><div class="hint">Nur intern sichtbar – im Dashboard und im Kundenportal.</div></div>'
      + '<div class="fld"><label>Kunde</label><select class="inp" id="wclient"><option value="">– Intern (kein Kunde) –</option>'+(db.clients||[]).map(function(c){ return '<option value="'+c.id+'"'+(W.clientId===c.id?' selected':'')+'>'+esc(c.name)+'</option>'; }).join('')+'</select>'
      + (W.clientId ? '<label class="tgl" style="margin-top:8px"><span>Direkt im Kundenportal freischalten</span><input type="checkbox" id="wshare"'+(W.shared?' checked':'')+'><span class="sw"></span></label>' : '<div class="hint">Optional. Zugeordnete Funnels kann der Kunde in seinem Login sehen, sobald du sie freischaltest.</div>') + '</div>'
      + '<div class="fld"><label>Link-Adresse</label><div class="slugf'+(serr?' err':'')+'"><span>'+esc(linkBase())+'/</span><input id="wslug" value="'+esc(W.slug)+'" spellcheck="false"></div><div class="hint'+(serr?' errt':'')+'">'+(serr || 'Unter dieser Adresse ist der Funnel erreichbar, sobald er live ist.')+'</div></div></div></div>';
    mf.innerHTML = '<button class="btn" data-w="back" style="margin-right:auto">'+I('left',14)+(W.tpl === 'ai' ? 'Neu beschreiben' : W.tpl === 'blank' ? 'Zurück' : 'Andere Vorlage')+'</button><button class="btn" data-close>Abbrechen</button><button class="btn pri" data-w="create"'+(serr||!W.name.trim()?' disabled':'')+'>Funnel erstellen'+I('right',14)+'</button>';
    mountPreview();
    var ni = mb.querySelector('#wname'), si = mb.querySelector('#wslug'), ci = mb.querySelector('#wclient'), sh = mb.querySelector('#wshare');
    var refreshState = function(){ var e = slugError(W.slug); si.parentNode.classList.toggle('err', !!e); var h = si.parentNode.nextElementSibling; h.classList.toggle('errt', !!e); h.textContent = e || 'Unter dieser Adresse ist der Funnel erreichbar, sobald er live ist.'; mf.querySelector('[data-w="create"]').disabled = !!e || !W.name.trim(); };
    ni.oninput = function(){ W.name = ni.value; if(!W.slugEdited){ W.slug = uniqueSlug(W.name); si.value = W.slug; } refreshState(); };
    ni.onkeydown = function(e){ if(e.key === 'Enter') create(); };
    si.oninput = function(){ W.slugEdited = true; var v = slug(si.value); W.slug = v; refreshState(); };
    si.onblur = function(){ si.value = W.slug; };
    ci.onchange = function(){ W.clientId = ci.value; if(!W.clientId) W.shared = false; render(); };
    if(sh) sh.onchange = function(){ W.shared = sh.checked; };
    setTimeout(function(){ ni.focus(); ni.select(); }, 30);
  }
  /* ---- KI-Erstellung: Beschreibung → Entwurf (Supabase-Funktion ai-funnel, sonst passende Vorlage) ---- */
  var AI_EX = ['Konfigurator für Carports aus Holz oder Alu, Preise ab 3.900 €, mit Kontaktformular','Feedback-Funnel für ein Café: Zufriedene zu Google, Kritik an uns','Bewerbung für Elektriker in 60 Sekunden, ohne Lebenslauf','Terminbuchung für eine Physiotherapie-Praxis mit Wunschtermin'];
  function renderAi(){
    var A = W.ai;
    if(A.busy){
      mb.innerHTML = '<div class="aibusy"><div class="fp" style="--p:var(--acc);--tx:var(--ink);--mt:var(--mut);background:transparent">'+FP.renderBlock({id:'aild', type:'loader', props:{anim:'orbit', size:140, duration:9, texts:['Struktur planen …','Fragen formulieren …','Antworten und Logik festlegen …','Bilder und Farben wählen …','Texte auf Conversion trimmen …'], showBar:true}}, {f:{theme:{}, settings:{}, pages:[]}, answers:{}})+'</div><b>Dein Funnel entsteht</b><span>Das dauert meist 20 bis 60 Sekunden.</span></div>';
      mf.innerHTML = '<span></span>';
      FP.playLoaders(mb, {theme:{}});
      return;
    }
    mb.innerHTML = '<div class="aiform">'
      + '<div class="fld"><label>Was soll der Funnel können?</label><textarea class="inp" id="aiprompt" rows="4" placeholder="z. B. Konfigurator für Badsanierungen mit Preisspanne, für Hausbesitzer im Raum Köln. Am Ende Rückruf anfragen.">'+esc(A.prompt)+'</textarea>'
      + '<div class="aiex">'+AI_EX.map(function(x){ return '<button class="chip" data-w="aiex" data-v="'+esc(x)+'">'+esc(x.length > 46 ? x.slice(0, 44) + ' …' : x)+'</button>'; }).join('')+'</div></div>'
      + '<div class="row2"><div class="fld"><label>Firmenname (optional)</label><input class="inp" id="aicompany" value="'+esc(A.company)+'" placeholder="z. B. Bad & Raum GmbH"></div>'
      + '<div class="fld"><label>Markenfarbe (optional)</label><div style="display:flex;gap:8px"><input type="color" id="aibrandc" value="'+esc(A.brand || '#2563eb')+'" class="aicolor"><input class="inp" id="aibrand" value="'+esc(A.brand)+'" placeholder="Automatisch"></div></div></div>'
      + '<div class="fld"><label>Anrede</label><div class="segf" style="max-width:240px"><button data-w="aiaddr" data-v="du" class="'+(A.address !== 'sie' ? 'on' : '')+'">Du</button><button data-w="aiaddr" data-v="sie" class="'+(A.address === 'sie' ? 'on' : '')+'">Sie</button></div></div>'
      + (A.err ? '<div class="aierr">'+I('help',15)+'<div><b>'+esc(A.err)+'</b><span>Du kannst stattdessen eine passende Vorlage als Entwurf verwenden.</span><button class="btn sm" data-w="aifallback">Passende Vorlage verwenden</button></div></div>' : '')
      + (!REMOTE ? '<div class="hint" style="margin-top:4px">Demo-Modus: Ohne KI-Anbindung wird die passende Branchen-Vorlage mit deinen Angaben angepasst.</div>' : '')
      + '</div>';
    mf.innerHTML = '<button class="btn" data-w="start" style="margin-right:auto">'+I('left',14)+'Zurück</button><button class="btn" data-close>Abbrechen</button><button class="btn pri" data-w="aigo"'+(A.prompt.trim().length < 8 ? ' disabled' : '')+'>'+I('sparkles',14)+'Funnel erstellen</button>';
    var pi = mb.querySelector('#aiprompt'), ci = mb.querySelector('#aicompany'), bi = mb.querySelector('#aibrand'), bc = mb.querySelector('#aibrandc');
    pi.oninput = function(){ A.prompt = pi.value; mf.querySelector('[data-w="aigo"]').disabled = A.prompt.trim().length < 8; };
    pi.onkeydown = function(e){ if(e.key === 'Enter' && (e.metaKey || e.ctrlKey) && A.prompt.trim().length >= 8) aiGenerate(); };
    ci.oninput = function(){ A.company = ci.value; };
    bi.oninput = function(){ var v = bi.value.trim(); A.brand = /^#[0-9a-f]{6}$/i.test(v) ? v : ''; if(A.brand) bc.value = A.brand; };
    bc.oninput = function(){ A.brand = bc.value; bi.value = bc.value; };
    setTimeout(function(){ pi.focus(); }, 30);
  }
  function aiApply(spec, note){
    var d = T.fromSpec(spec);
    W.tpl = 'ai'; W.d = d; W.ai.note = note || ''; W.name = uniqueName(d.name); W.slug = uniqueSlug(W.name); W.slugEdited = false; W.step = 2; render(); mb.scrollTop = 0;
    if(note) toast(note);
  }
  function aiUseFallback(){ var A = W.ai, r = T.aiFallback(A.prompt, A); aiApply(r.spec, r.matched ? 'Entwurf aus der passenden Vorlage erstellt' : 'Keine passende Branche erkannt – Entwurf aus einer allgemeinen Vorlage'); }
  async function aiGenerate(){
    var A = W.ai; if(A.busy || A.prompt.trim().length < 8) return;
    if(!REMOTE || !sb){ aiUseFallback(); return; }
    A.busy = true; A.err = ''; render();
    try{
      var r = await sb.functions.invoke('ai-funnel', {body:{prompt:A.prompt, company:A.company, brand:A.brand, address:A.address}});
      if(r.error){ var msg = ''; try{ msg = (await r.error.context.json()).error; }catch(x){} throw new Error(msg || 'Die KI ist gerade nicht erreichbar.'); }
      if(!r.data || !r.data.spec) throw new Error('Die KI hat keinen Entwurf geliefert.');
      A.busy = false;
      if(!el.isConnected) return;
      aiApply(r.data.spec, '');
    }catch(e){ A.busy = false; A.err = e.message || 'Die KI ist gerade nicht erreichbar.'; if(el.isConnected) render(); }
  }
  function mountPreview(){
    var old = mb.querySelector('#wzhost'); if(!old) return;
    var host = document.createElement('div'); host.className = 'fp-host'; host.id = 'wzhost'; old.replaceWith(host); /* frisches Element: keine doppelten Klick-Handler */
    var f = T.clone({pages:W.d.pages, theme:W.d.theme, settings:W.d.settings||{}});
    loadFontsFor(f); injectUploaded();
    FP.mount(host, f, {live:false});
  }
  function pick(id){ W.tpl = id; W.d = tplList.filter(function(x){ return x.id === id; })[0].d; W.name = uniqueName(W.d.name); W.slug = uniqueSlug(W.name); W.slugEdited = false; W.step = 2; render(); mb.scrollTop = 0; }
  function create(){
    if(!W.name.trim() || !W.slug || slugTaken(W.slug)) return;
    var ov = {name:W.name.trim(), slug:W.slug, clientId:W.clientId || null, shared:!!(W.clientId && W.shared)};
    var f = W.tpl === 'ai' ? T.newFunnelFrom(T.clone(W.d), 'ai', ov) : T.newFunnel(W.tpl, ov);
    if(db.defaults && db.defaults.webhook && !f.settings.webhook) f.settings.webhook = db.defaults.webhook;
    db.funnels.unshift(f); save(true);
    m.close();
    toast('Funnel „'+f.name+'“ erstellt');
    go('editor', f.id);
  }
  el.addEventListener('click', function(e){
    var w = e.target.closest('[data-w]'); if(!w) return;
    var a = w.getAttribute('data-w');
    if(a === 'cat'){ S.tcat = w.getAttribute('data-v'); $$('[data-w="cat"]', el).forEach(function(b){ b.classList.toggle('on', b === w); }); mb.querySelector('#wgrid').innerHTML = grid(); }
    else if(a === 'pick') pick(w.getAttribute('data-id'));
    else if(a === 'start'){ W.step = 0; W.tpl = null; render(); }
    else if(a === 'tpls'){ W.step = 1; W.tpl = null; render(); mb.scrollTop = 0; }
    else if(a === 'back'){ W.step = W.tpl === 'ai' ? 'ai' : W.tpl === 'blank' ? 0 : 1; render(); }
    else if(a === 'ai'){ W.step = 'ai'; W.tpl = null; W.ai.err = ''; render(); }
    else if(a === 'aiex'){ W.ai.prompt = w.getAttribute('data-v'); render(); }
    else if(a === 'aiaddr'){ W.ai.address = w.getAttribute('data-v'); $$('[data-w="aiaddr"]', el).forEach(function(b){ b.classList.toggle('on', b === w); }); }
    else if(a === 'aigo') aiGenerate();
    else if(a === 'aifallback') aiUseFallback();
    else if(a === 'restart') mountPreview();
    else if(a === 'create') create();
  });
  el.addEventListener('keydown', function(e){ if((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role=button][data-w]')){ e.preventDefault(); e.target.click(); } });
  render();
}
/* ---- Ablauf: Kanten, Erreichbarkeit, Übersicht ---- */
function flowEdges(f){
  var ids = f.pages.map(function(p){ return p.id; }), n = f.pages.length;
  return f.pages.map(function(p, i){
    var out = [], idx = function(id){ return ids.indexOf(id); }, coversAll = false;
    (p.logic||[]).forEach(function(r){ if(r.goto && (r.cond||[]).some(function(c){ return c.bid; })) out.push({to:idx(r.goto), label:lgRuleLabel(f, r), kind:'if', logic:true, ref:{t:'logic', o:r}}); });
    p.blocks.forEach(function(b){
      var pr = b.props || {};
      if(b.type === 'choice' && !pr.multi){
        var opts = pr.options || [], routed = opts.filter(function(o){ return o.goto; });
        routed.forEach(function(o){ out.push({to:idx(o.goto), label:'Wenn „'+o.label+'“', kind:'if', ref:{t:'opt', o:o}}); });
        if(routed.length && routed.length === opts.length) coversAll = true;
      }
      if(b.type === 'button' && pr.action === 'page' && pr.target) out.push({to:idx(pr.target), label:'Button „'+(pr.label||'')+'“', kind:'btn', ref:{t:'btn', o:b}});
      if(b.type === 'button' && pr.action === 'submit' && pr.target) out.push({to:idx(pr.target), label:'Nach Absenden', kind:'btn', ref:{t:'btn', o:b}});
      if(b.type === 'lottery'){ if(pr.winPage) out.push({to:idx(pr.winPage), label:'Bei Gewinn', kind:'if', ref:{t:'win', o:b}}); if(pr.losePage) out.push({to:idx(pr.losePage), label:'Bei Niete', kind:'if', ref:{t:'lose', o:b}}); if(pr.winPage && pr.losePage) coversAll = true; }
      if(b.type === 'rating' && (pr.routes||[]).length){
        var rmx = FP.rateMax(pr), cov = {};
        pr.routes.forEach(function(r){ if(!r.goto) return; out.push({to:idx(r.goto), label:'Bewertung '+r.min+(+r.max!==+r.min?'–'+r.max:''), kind:'if', ref:{t:'rate', o:r}}); for(var q=+r.min;q<=+r.max;q++) cov[q] = 1; });
        var all = true; for(var q2=1;q2<=rmx;q2++) if(!cov[q2]) all = false; if(all) coversAll = true;
      }
    });
    (p.scoreRoutes||[]).forEach(function(r){ if(r.goto) out.push({to:idx(r.goto), label:'Punkte '+r.min+'–'+r.max, kind:'if', ref:{t:'score', o:r}}); });
    if(!coversAll && !p.end){
      if(p.next) out.push({to:idx(p.next), label:out.length ? 'Sonst' : 'Danach', kind:'next', ref:{t:'next'}});
      else if(i < n - 1) out.push({to:i + 1, label:out.length ? 'Sonst' : 'Weiter', kind:'next', ref:{t:'next'}});
    }
    return out;
  });
}
function flowReach(f){
  var E = flowEdges(f), seen = {0:true}, q = [0];
  while(q.length){ var i = q.shift(); (E[i]||[]).forEach(function(e){ if(e.to >= 0 && !seen[e.to]){ seen[e.to] = true; q.push(e.to); } }); }
  return seen;
}
/* ================= Logik-Builder =================
   Alle Seiten als Karten mit Verbindungslinien. Klick auf eine Seite: „Falls … gehe zu …, sonst …“.
   Regeln liegen pro Seite in page.logic = [{cond:[{bid, op, val}], join:'and'|'or', goto:pageId}] und haben Vorrang vor allen anderen Verzweigungen. */
var LQ = {choice:1, rating:1, slider:1, input:1, checkbox:1, date:1, calendar:1, upload:0};
function logicFields(f, upto){
  var out = [];
  f.pages.forEach(function(p, i){ if(upto != null && i > upto) return; p.blocks.forEach(function(b){ if(LQ[b.type]) out.push({b:b, pi:i}); }); });
  return out;
}
function lgBlock(f, id){ return FP.allBlocks(f).filter(function(x){ return x.id === id; })[0] || null; }
function lgName(b){ var p = (b && b.props) || {}; return String(p.question || p.label || p.text || p.key || (b ? BNAME[b.type] : '') || 'Feld').replace(/[*_=+\[\]{}|]/g, '').replace(/\s+/g, ' ').trim().slice(0, 70) || (b ? BNAME[b.type] : 'Feld'); }
var LOPS = {choice:[['is','ist'],['isnot','ist nicht']], num:[['eq','ist gleich'],['gte','mindestens'],['lte','höchstens'],['gt','größer als'],['lt','kleiner als']], text:[['is','ist'],['isnot','ist nicht'],['contains','enthält'],['filled','ist ausgefüllt'],['empty','ist leer']]};
function lgKind(b){ return !b ? 'text' : b.type === 'choice' ? 'choice' : (b.type === 'rating' || b.type === 'slider') ? 'num' : 'text'; }
function lgOpName(k, op){ var o = (LOPS[k] || []).filter(function(x){ return x[0] === op; })[0]; return o ? o[1] : op; }
function lgValName(b, c){ if(c.op === 'filled' || c.op === 'empty') return ''; if(b && b.type === 'choice'){ var o = (b.props.options || []).filter(function(x){ return x.id === c.val; })[0]; return o ? '„' + o.label + '“' : '…'; } return c.val === '' || c.val == null ? '…' : String(c.val); }
function lgRuleLabel(f, r){
  var cs = r.cond || [], c = cs[0]; if(!c) return 'Regel ohne Bedingung';
  var b = lgBlock(f, c.bid), s = b && b.type === 'choice' && c.val ? 'Falls ' + (c.op === 'isnot' ? 'nicht ' : '') + lgValName(b, c) : 'Falls ' + (b ? lgName(b) : 'Feld fehlt') + ' ' + lgOpName(lgKind(b), c.op) + (lgValName(b, c) ? ' ' + lgValName(b, c) : '');
  return cs.length > 1 ? s + (r.join === 'or' ? ' oder …' : ' und …') : s;
}
/* ---- Umbauen im Logik-Builder (reine Datenfunktionen, siehe tests/logic-builder.test.mjs) ----
   Die Reihenfolge in f.pages hat Bedeutung: Ohne eigenes Ziel geht es zur nächsten Seite, und die letzte Seite ist immer ein Ende (dort wird die Anfrage gespeichert).
   lgStruct hält beim Umbauen alle stillen „nächste Seite“-Wege fest, damit sich nur ändert, was der Nutzer angefasst hat.
   Rückgabe der Aktionen: '' = ok, sonst Grund, warum es nicht geht. */
function lgIdx(f, id){ return f.pages.map(function(p){ return p.id; }).indexOf(id); }
function lgStruct(f, fn){
  var n = f.pages.length, last = f.pages[n - 1], auto = null, pins = [];
  if(!f.pages.some(function(p){ return p.end; }) && !(flowEdges(f)[n - 1] || []).length){ last.end = true; auto = last; }
  f.pages.forEach(function(p, i){ if(p.end || p.next || i >= n - 1) return; pins.push({p:p, was:p.next, id:f.pages[i + 1].id}); p.next = f.pages[i + 1].id; });
  var err = fn() || '';
  endNorm(f);
  pins.forEach(function(x){ var i = f.pages.indexOf(x.p); if(i < 0 || x.p.next !== x.id || x.p.end) return; if(f.pages[i + 1] && f.pages[i + 1].id === x.id){ if(x.was === undefined) delete x.p.next; else x.p.next = x.was; } });
  if(auto && auto === f.pages[f.pages.length - 1] && f.pages.filter(function(p){ return p.end; }).length === 1) delete auto.end;
  return err;
}
/* Seite direkt hinter ihre Vorgängerin setzen (Fortschrittsbalken und Feldauswahl richten sich nach der Reihenfolge) */
function lgMoveAfter(f, p, src){
  var i = f.pages.indexOf(p); if(i <= 0 || p.end || !src || src === p) return;
  f.pages.splice(i, 1); f.pages.splice(f.pages.indexOf(src) + 1, 0, p);
}
/* Ein einzelner Button mit festem Ziel würde Regeln und Standardweg übergehen: Ziel auf die Seite übertragen */
function lgFreeBtn(p){
  var nav = p.blocks.filter(function(b){ return b.type === 'button' && (b.props.action === 'page' || b.props.action === 'submit') && b.props.target; });
  if(nav.length !== 1) return; var pr = nav[0].props;
  p.next = pr.target; pr.target = ''; if(pr.action === 'page') pr.action = 'next';
}
function lgConnect(f, fromId, toId, cond){
  if(fromId === toId) return 'self';
  var A = f.pages[lgIdx(f, fromId)], B = f.pages[lgIdx(f, toId)]; if(!A || !B) return 'missing';
  var orphan = !flowReach(f)[f.pages.indexOf(B)];
  return lgStruct(f, function(){
    var wasEnd = !!A.end;
    if(wasEnd && !f.pages.some(function(p){ return p !== A && p.end; })) return 'lastend';
    if(wasEnd){
      var ai = f.pages.indexOf(A), src = null; flowEdges(f).some(function(es, i){ if(i !== ai && !f.pages[i].end && es.some(function(e){ return e.to === ai; })){ src = f.pages[i]; return true; } return false; });
      delete A.end; if(src) lgMoveAfter(f, A, src);
    }
    lgFreeBtn(A);
    if(cond) A.logic = (A.logic || []).concat([{cond:[cond], join:'and', goto:B.id}]); else A.next = B.id;
    if(orphan) lgMoveAfter(f, B, A);
  });
}
/* Bestehende Verbindung auf eine andere Seite umhängen */
function lgRetarget(f, fromId, ref, toId){
  if(fromId === toId) return 'self';
  if(ref.t === 'next') return lgConnect(f, fromId, toId);
  var A = f.pages[lgIdx(f, fromId)], B = f.pages[lgIdx(f, toId)]; if(!A || !B) return 'missing';
  var orphan = !flowReach(f)[f.pages.indexOf(B)];
  return lgStruct(f, function(){
    if(ref.t === 'btn') ref.o.props.target = B.id;
    else if(ref.t === 'win') ref.o.props.winPage = B.id;
    else if(ref.t === 'lose') ref.o.props.losePage = B.id;
    else ref.o.goto = B.id;
    if(orphan) lgMoveAfter(f, B, A);
  });
}
/* Verbindung lösen. Ohne jeden Weg nach draußen wird die Seite zum Ende des Funnels. */
function lgCut(f, fromId, ref){
  var i = lgIdx(f, fromId), A = f.pages[i]; if(!A) return 'missing';
  if(ref.t === 'next'){
    if(i === 0) return 'start';
    if((flowEdges(f)[i] || []).some(function(e){ return e.kind !== 'next'; })) return 'else';
    return lgStruct(f, function(){ A.next = ''; A.end = true; });
  }
  return lgStruct(f, function(){
    if(ref.t === 'logic') A.logic = (A.logic || []).filter(function(r){ return r !== ref.o; });
    else if(ref.t === 'score') A.scoreRoutes = (A.scoreRoutes || []).filter(function(r){ return r !== ref.o; });
    else if(ref.t === 'btn'){ ref.o.props.target = ''; if(ref.o.props.action === 'page') ref.o.props.action = 'next'; }
    else if(ref.t === 'win') ref.o.props.winPage = '';
    else if(ref.t === 'lose') ref.o.props.losePage = '';
    else ref.o.goto = '';
  });
}
/* Neue Seite: hängt noch nirgends dran und gilt bis zur ersten Verbindung nach draußen als Ende */
function lgAdd(f, p){ return lgStruct(f, function(){ p.end = true; f.pages.push(p); }); }
/* Kopie: führt zu denselben Zielen wie das Original, aber noch führt nichts zu ihr */
function lgCopy(f, id){
  var c = null;
  lgStruct(f, function(){ var i = lgIdx(f, id); c = pageCopy(f.pages[i]); f.pages.splice(i + 1, 0, c); });
  return c;
}
/* Bedingungen dürfen Felder aller Seiten nutzen, über die man hierher kommen kann */
function lgBefore(f, i){
  var E = flowEdges(f), seen = {}, q = [i]; seen[i] = 1;
  while(q.length){ var t = q.shift(); E.forEach(function(es, k){ if(!seen[k] && es.some(function(e){ return e.to === t; })){ seen[k] = 1; q.push(k); } }); }
  for(var k = 0; k <= i; k++) seen[k] = 1;
  return seen;
}
/* ---- Anordnung ---- page.lg = {x, y}, sobald der Nutzer etwas verschoben hat; ohne lg ordnet lgLayout automatisch an */
var LGW = 190, LGH = 46;
function lgHit(pos, x, y, skip){ return pos.some(function(q, i){ return q && i !== skip && Math.abs(q.x - x) < LGW + 16 && Math.abs(q.y - y) < LGH + 16; }); }
function lgFree(pos, x, y, skip){ for(var n = 0; n < 200 && lgHit(pos, x, y, skip); n++) x += 40; return {x:x, y:y}; }
function lgManual(f){ return f.pages.some(function(p){ return p.lg; }); }
/* dx = Abstand der zentrierten automatischen Ansicht zum linken Rand: so bleibt beim ersten Verschieben alles an seinem Platz */
function lgFreeze(f, g, dx){
  var off = lgManual(f) ? 0 : Math.max(dx || 0, 90 - Math.min.apply(null, g.pos.map(function(q){ return q.x; })));
  f.pages.forEach(function(p, i){ if(!p.lg) p.lg = {x:Math.round(g.pos[i].x + off), y:Math.round(g.pos[i].y)}; });
  return off;
}
/* Rechtwinkliger Linienzug mit runden Ecken */
function lgPath(pts){
  var d = 'M' + pts[0][0] + ' ' + pts[0][1];
  for(var i = 1; i < pts.length; i++){
    var a = pts[i - 1], b = pts[i], c = pts[i + 1]; if(!c){ d += ' L' + b[0] + ' ' + b[1]; break; }
    var l1 = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]), l2 = Math.abs(c[0] - b[0]) + Math.abs(c[1] - b[1]), r = Math.min(8, l1 / 2, l2 / 2);
    d += ' L' + (b[0] - Math.sign(b[0] - a[0]) * r) + ' ' + (b[1] - Math.sign(b[1] - a[1]) * r) + ' Q' + b[0] + ' ' + b[1] + ' ' + (b[0] + Math.sign(c[0] - b[0]) * r) + ' ' + (b[1] + Math.sign(c[1] - b[1]) * r);
  }
  return d;
}
/* Linien bei frei verschobenen Karten: direkt, solange keine Karte im Weg liegt, sonst außen herum */
function lgRoute(g, from, to, lanes){
  var W = g.W, H = g.H, a = g.pos[from], b = g.pos[to], pts, gap = 8;
  var blocked = function(ps){ return g.pos.some(function(q, i){ if(i === from || i === to) return false; for(var k = 1; k < ps.length; k++){ var x1 = Math.min(ps[k-1][0], ps[k][0]), x2 = Math.max(ps[k-1][0], ps[k][0]), y1 = Math.min(ps[k-1][1], ps[k][1]), y2 = Math.max(ps[k-1][1], ps[k][1]); if(x2 > q.x - gap && x1 < q.x + W + gap && y2 > q.y - gap && y1 < q.y + H + gap) return true; } return false; }); };
  var ac = a.y + H / 2, bc = b.y + H / 2;
  if(b.y >= a.y + H + 24){ var my = (a.y + H + b.y) / 2, sx = a.x + W / 2, tx = b.x + W / 2; pts = Math.abs(sx - tx) < 2 ? [[sx, a.y + H], [tx, b.y - 6]] : [[sx, a.y + H], [sx, my], [tx, my], [tx, b.y - 6]]; if(!blocked(pts)) return pts; }
  if(b.x >= a.x + W + 30 || a.x >= b.x + W + 30){ var rt = b.x > a.x, x0 = rt ? a.x + W : a.x, x9 = rt ? b.x - 6 : b.x + W + 6, mx = (x0 + x9) / 2; pts = Math.abs(ac - bc) < 2 ? [[x0, ac], [x9, bc]] : [[x0, ac], [mx, ac], [mx, bc], [x9, bc]]; if(!blocked(pts)) return pts; }
  var down = b.y > a.y, lo = Math.min(a.y, b.y), hi = Math.max(a.y, b.y) + H, inR = g.pos.filter(function(q){ return q.y < hi && q.y + H > lo; }), lx;
  if(down) lx = Math.max.apply(null, inR.map(function(q){ return q.x + W; })) + 22 + (lanes.r++) * 14;
  else lx = Math.max(6, Math.min.apply(null, inR.map(function(q){ return q.x; })) - 22 - (lanes.l++) * 14);
  return down ? [[a.x + W, ac], [lx, ac], [lx, bc], [b.x + W + 6, bc]] : [[a.x, ac], [lx, ac], [lx, bc], [b.x - 6, bc]];
}
/* Ebenen von oben nach unten (längster Weg ab der Startseite); Sprünge über mehrere Ebenen und Rücksprünge laufen über seitliche Bahnen */
function lgLayout(f){
  var E = flowEdges(f), n = f.pages.length, depth = [], i, mxd = 0;
  for(i = 0; i < n; i++) depth[i] = i ? -1 : 0;
  for(i = 0; i < n; i++){
    if(depth[i] < 0) depth[i] = mxd + 1; /* nicht erreichbar oder nur per Rücksprung: darunter einreihen */
    mxd = Math.max(mxd, depth[i]);
    (E[i] || []).forEach(function(e){ if(e.to > i) depth[e.to] = Math.max(depth[e.to], depth[i] + 1); });
  }
  var rows = {}, pos = [], W = LGW, H = LGH, GX = 40, GY = 56, maxRow = 0, R, L = 0, Rn = 0, edges = [];
  for(i = 0; i < n; i++){ rows[depth[i]] = rows[depth[i]] || []; rows[depth[i]].push(i); }
  Object.keys(rows).forEach(function(d){ maxRow = Math.max(maxRow, rows[d].length); });
  E.forEach(function(es, i){ es.forEach(function(e){ if(e.to < 0) return; var kind = depth[e.to] === depth[i] + 1 ? 'adj' : depth[e.to] > depth[i] ? 'skip' : 'back'; edges.push({from:i, to:e.to, e:e, route:kind, lane:kind === 'skip' ? Rn++ : kind === 'back' ? L++ : 0}); }); });
  var inner = Math.max(1, maxRow) * (W + GX) - GX, left = 40 + L * 16, width = left + inner + 40 + Rn * 16;
  Object.keys(rows).forEach(function(d){ R = rows[d]; var rw = R.length * (W + GX) - GX; R.forEach(function(pi, k){ pos[pi] = {x:left + (inner - rw) / 2 + k * (W + GX), y:40 + d * (H + GY)}; }); });
  var maxD = Math.max.apply(null, depth);
  if(lgManual(f)){
    var base = pos; pos = f.pages.map(function(p){ return p.lg ? {x:p.lg.x, y:p.lg.y} : null; });
    /* im normalen Editor angelegte Seiten haben noch keinen Platz: unter die Vorgängerin setzen */
    f.pages.forEach(function(p, i){ if(pos[i]) return; var s = -1; E.forEach(function(es, k){ if(s < 0 && pos[k] && es.some(function(e){ return e.to === i; })) s = k; }); pos[i] = s >= 0 ? lgFree(pos, pos[s].x, pos[s].y + H + GY, i) : lgFree(pos, Math.max(90, base[i].x), base[i].y, i); });
    return {E:E, pos:pos, W:W, H:H, manual:true, edges:edges, width:Math.max.apply(null, pos.map(function(q){ return q.x; })) + W + 140, height:Math.max.apply(null, pos.map(function(q){ return q.y; })) + H + 120};
  }
  return {E:E, pos:pos, W:W, H:H, width:width, height:40 + (maxD + 1) * (H + GY) + 20, edges:edges, laneL:left - 24, laneR:left + inner + 24};
}
function logicModal(focus){
  var f = F(); if(!f) return;
  var L = {pi:focus != null ? focus : S.pi, open:false, z:1, sel:null};
  var sameRef = function(x, ed){ return !!x && x.from === f.pages[ed.from].id && x.ref.t === ed.e.ref.t && x.ref.o === ed.e.ref.o; };
  /* Linien und Beschriftungen getrennt von den Karten: beim Ziehen werden nur sie neu gezeichnet */
  var edgesHtml = function(g){
    var W = g.W, H = g.H, paths = '', labels = '', ends = '', lanes = {l:0, r:0}, tags = [];
    g.edges.forEach(function(ed){
      var e = ed.e, a = g.pos[ed.from], b = g.pos[ed.to]; if(!a || !b) return;
      var d, mx, my, r = 8, ex, ey;
      if(g.manual){
        var ps = lgRoute(g, ed.from, ed.to, lanes), best = -1; d = lgPath(ps);
        for(var k = 1; k < ps.length; k++){ var len = Math.abs(ps[k][0] - ps[k-1][0]) + Math.abs(ps[k][1] - ps[k-1][1]); if(len > best){ best = len; mx = (ps[k][0] + ps[k-1][0]) / 2; my = (ps[k][1] + ps[k-1][1]) / 2; } }
        ex = ps[ps.length - 1][0]; ey = ps[ps.length - 1][1];
      } else if(ed.route === 'adj'){
        /* eckig mit runden Kurven: runter, quer, runter */
        var sx = a.x + W / 2, sy = a.y + H, tx = b.x + W / 2, ty = b.y, midY = sy + (ty - sy) / 2;
        if(Math.abs(tx - sx) < 1){ d = 'M'+sx+' '+sy+' V'+(ty-6); }
        else { var hs = tx > sx ? 1 : -1, rr = Math.min(r, Math.abs(tx - sx) / 2); d = 'M'+sx+' '+sy+' V'+(midY - rr)+' Q'+sx+' '+midY+' '+(sx + hs*rr)+' '+midY+' H'+(tx - hs*rr)+' Q'+tx+' '+midY+' '+tx+' '+(midY + rr)+' V'+(ty-6); }
        mx = (sx + tx) / 2; my = midY; if(Math.abs(tx - sx) < 1){ my = (sy + ty) / 2; }
        ex = tx; ey = ty - 6;
      } else {
        /* rechts nach unten, links nach oben – mit runden Ecken */
        var right = ed.route === 'skip', lx = right ? g.laneR + ed.lane * 16 : g.laneL - ed.lane * 16, sgn = right ? 1 : -1;
        var sx2 = right ? a.x + W : a.x, sy2 = a.y + H / 2, tx2 = right ? b.x + W : b.x, ty2 = b.y + H / 2, vd = ty2 > sy2 ? 1 : -1;
        d = 'M'+sx2+' '+sy2+' H'+(lx - sgn*r)+' Q'+lx+' '+sy2+' '+lx+' '+(sy2 + vd*r)+' V'+(ty2 - vd*r)+' Q'+lx+' '+ty2+' '+(lx - sgn*r)+' '+ty2+' H'+(tx2 + sgn*6);
        mx = lx; my = (sy2 + ty2) / 2; ex = tx2 + sgn*6; ey = ty2;
      }
      var on = sameRef(L.sel, ed), ix = g.edges.indexOf(ed);
      paths += '<path class="lge '+e.kind+(on ? ' sel' : '')+'" d="'+d+'" marker-end="url(#lgm-'+e.kind+')"/><path class="lgeh" d="'+d+'" data-lge="'+ix+'"><title>'+esc(e.label)+'</title></path>';
      if(on) ends = '<span class="lgend" data-lgend="'+ix+'" style="left:'+ex+'px;top:'+ey+'px" title="Auf eine andere Seite ziehen"></span><div class="lgsel" style="left:'+mx+'px;top:'+(my + 18)+'px;transform:translateX(-50%) scale('+(1 / L.z)+')"><button type="button" data-lga="edgeEdit">'+I('pen',12)+'Bearbeiten</button><button type="button" data-lga="edgeCut">'+I('x',12)+'Lösen</button></div>';
      if(e.kind === 'if' || e.kind === 'btn' || on || e.label === 'Sonst') tags.push({x:mx, y:my, e:e, ix:ix, on:on});
    });
    /* mehrere Bedingungen mit demselben Weg: zwei untereinander, ab drei zusammengefasst */
    var used = [];
    tags.forEach(function(t, i){
      if(used[i]) return; var grp = tags.filter(function(x, k){ var hit = k >= i && !used[k] && Math.abs(x.x - t.x) < 5 && Math.abs(x.y - t.y) < 5; if(hit) used[k] = 1; return hit; });
      var one = function(x, y, txt, title){ return '<button type="button" class="lgl '+x.e.kind+(x.on ? ' sel' : '')+'" data-lge="'+x.ix+'" style="left:'+x.x+'px;top:'+y+'px" title="'+esc(title)+'">'+esc(txt.length > 30 ? txt.slice(0, 29) + '…' : txt)+'</button>'; };
      var act = grp.filter(function(x){ return x.on; })[0];
      if(grp.length > 2){ var tt = grp.map(function(x){ return x.e.label; }).join(' · '); labels += act ? one(act, t.y, act.e.label, tt) : '<button type="button" class="lgl if" data-lgmore="'+g.edges[t.ix].from+'" style="left:'+t.x+'px;top:'+t.y+'px" title="'+esc(tt)+'">'+grp.length+' Bedingungen</button>'; }
      else grp.forEach(function(x, k){ labels += one(x, t.y + (k - (grp.length - 1) / 2) * 22, x.e.label, x.e.label); });
    });
    var mk = function(k){ return '<marker id="lgm-'+k+'" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1.5L8 5L1 8.5" class="lgmk '+k+'"/></marker>'; };
    return {svg:'<defs>'+mk('if')+mk('next')+mk('btn')+'</defs>'+paths+'<path class="lgtmp" id="lgtmp" d=""/>', labels:labels + ends};
  };
  var drawEdges = function(){ L.g = lgLayout(f); var x = edgesHtml(L.g); L.el.querySelector('.lgsv').innerHTML = x.svg; L.el.querySelector('#lglab').innerHTML = x.labels; };
  var drawCanvas = function(){
    var g = lgLayout(f), reach = flowReach(f), c = L.el.querySelector('#lgc'), W = g.W, H = g.H, x = edgesHtml(g), sx0 = c.scrollLeft, sy0 = c.scrollTop;
    var nodes = f.pages.map(function(p, i){
      var es = g.E[i] || [], rules = (p.logic || []).filter(function(r){ return r.goto; }).length, un = !reach[i], end = !es.length || !!p.end, branched = es.some(function(e){ return e.kind !== 'next'; });
      var tip = un ? 'Nicht erreichbar' : end ? 'Ende des Funnels' : rules ? rules + (rules === 1 ? ' Regel' : ' Regeln') : branched ? 'Verzweigt' : es[0].to >= 0 ? 'Weiter zu ' + (es[0].to + 1) : 'Ziel fehlt';
      return '<button type="button" class="lgn'+(i === L.pi && L.open ? ' on' : '')+(un ? ' un' : '')+(end ? ' end' : '')+'" data-lgn="'+i+'" title="'+esc(p.name+' · '+tip)+'" style="left:'+g.pos[i].x+'px;top:'+g.pos[i].y+'px;width:'+W+'px;height:'+H+'px"><span class="n">'+(end ? I('flag',12) : i+1)+'</span><b>'+esc(p.name)+'</b>'+(rules || branched ? '<span class="lgi'+(rules ? ' on' : '')+'">'+I('logic',13)+'</span>' : '')+(un ? '<span class="lgi warn">'+I('info',13)+'</span>' : '')+'<span class="lgport" data-lgport="'+i+'" title="Auf eine andere Seite ziehen, um zu verbinden"></span></button>';
    }).join('');
    L.g = g;
    c.innerHTML = '<div class="lgz'+(g.manual ? ' man' : '')+'" style="width:'+(g.width*L.z)+'px;height:'+(g.height*L.z)+'px"><div class="lgs" style="width:'+g.width+'px;height:'+g.height+'px;transform:scale('+L.z+')"><svg class="lgsv" width="'+g.width+'" height="'+g.height+'" aria-hidden="true">'+x.svg+'</svg>'+nodes+'<div id="lglab">'+x.labels+'</div></div><div class="lgpop" id="lgp" hidden></div></div>';
    c.scrollLeft = sx0; c.scrollTop = sy0;
    var u = L.el.querySelector('[data-lga="undo"]'), r = L.el.querySelector('[data-lga="redo"]'), t = L.el.querySelector('[data-lga="tidy"]');
    u.disabled = !S.hist.length; r.disabled = !S.fut.length; t.disabled = !g.manual;
  };
  var fieldOpts = function(sel){
    var by = {}, order = [];
    var bef = lgBefore(f, L.pi); logicFields(f).forEach(function(x){ if(!bef[x.pi]) return; if(!by[x.pi]){ by[x.pi] = []; order.push(x.pi); } by[x.pi].push(x.b); });
    if(!order.length) return '<option value="">Noch keine Fragen bis hier</option>';
    return '<option value="">Feld wählen …</option>' + order.map(function(pi){ return '<optgroup label="'+(pi+1)+'. '+esc(f.pages[pi].name)+'">' + by[pi].map(function(b){ return '<option value="'+b.id+'"'+(b.id === sel ? ' selected' : '')+'>'+esc(lgName(b))+'</option>'; }).join('') + '</optgroup>'; }).join('');
  };
  var drawPanel = function(){
    var p = f.pages[L.pi], el = L.el.querySelector('#lgp'); if(!el) return; if(!p || !L.open){ el.hidden = true; el.innerHTML = ''; return; }
    var rules = p.logic || [];
    var h = '<div class="lgph"><span class="n">'+(L.pi+1)+'</span><input class="lgname" data-lgf="name" value="'+esc(p.name)+'" aria-label="Name der Seite"><button type="button" class="ibtn" data-lga="dup" title="Seite kopieren">'+I('copy',13)+'</button><button type="button" class="ibtn" data-lga="del" title="Seite löschen"'+(f.pages.length < 2 ? ' disabled' : '')+'>'+I('trash',13)+'</button><button type="button" class="ibtn" data-lga="closePop" title="Schließen (Esc)">'+I('x',13)+'</button></div>';
    h += rules.map(function(r, ri){
      var cs = r.cond && r.cond.length ? r.cond : [{bid:'', op:'is', val:''}];
      return '<div class="lgrule"><button type="button" class="ibtn lgdel" data-lga="delRule" data-ri="'+ri+'" title="Regel löschen">'+I('trash',13)+'</button>'
        + cs.map(function(c, ci){
            var b = lgBlock(f, c.bid), k = lgKind(b), noVal = c.op === 'filled' || c.op === 'empty', val;
            if(!b || noVal) val = '';
            else if(k === 'choice') val = '<select class="inp" data-lgf="val" data-ri="'+ri+'" data-ci="'+ci+'"><option value="">Antwort wählen …</option>'+(b.props.options || []).map(function(o){ return '<option value="'+o.id+'"'+(o.id === c.val ? ' selected' : '')+'>'+esc(o.label)+'</option>'; }).join('')+'</select>';
            else val = '<input class="inp" '+(k === 'num' ? 'type="number" step="any"' : 'type="text"')+' data-lgf="val" data-ri="'+ri+'" data-ci="'+ci+'" value="'+esc(c.val == null ? '' : c.val)+'" placeholder="Wert">';
            return (ci ? '<div class="lgrow"><span></span><div class="lgjoin"><button type="button" class="'+(r.join !== 'or' ? 'on' : '')+'" data-lga="join" data-v="and" data-ri="'+ri+'">und</button><button type="button" class="'+(r.join === 'or' ? 'on' : '')+'" data-lga="join" data-v="or" data-ri="'+ri+'">oder</button></div></div>' : '')
              + '<div class="lgrow"><span class="lgw">'+(ci ? '' : 'Falls')+'</span><div class="lgcond"><select class="inp" data-lgf="bid" data-ri="'+ri+'" data-ci="'+ci+'">'+fieldOpts(c.bid)+'</select>'
              + (b ? '<div class="lgcr"><select class="inp" data-lgf="op" data-ri="'+ri+'" data-ci="'+ci+'">'+LOPS[k].map(function(o){ return '<option value="'+o[0]+'"'+(o[0] === c.op ? ' selected' : '')+'>'+o[1]+'</option>'; }).join('')+'</select>'+val+'</div>' : '')
              + (cs.length > 1 ? '<button type="button" class="ibtn lgx" data-lga="delCond" data-ri="'+ri+'" data-ci="'+ci+'" title="Bedingung entfernen">'+I('x',12)+'</button>' : '') + '</div></div>';
          }).join('')
        + '<div class="lgrow"><span class="lgw">Gehe zu</span><select class="inp" data-lgf="goto" data-ri="'+ri+'">'+pageOptions(r.goto, 'Seite wählen …')+'</select></div>'
        + '<div class="lgrow"><span></span><button type="button" class="lglink" data-lga="addCond" data-ri="'+ri+'">'+I('plus',12)+'Bedingung hinzufügen</button></div></div>';
    }).join('');
    h += '<button type="button" class="lgadd" data-lga="addRule">'+I('branch',13)+'Regel hinzufügen</button>';
    if(p.end) h += '<div class="lgrow lgelse"><span class="lgw">'+(rules.length ? 'Sonst' : 'Danach')+'</span><span class="hint" style="margin:0">Hier endet der Funnel. Zieh den Punkt unter der Karte auf eine Seite, damit es weitergeht.</span></div>';
    else h += '<div class="lgrow lgelse"><span class="lgw">'+(rules.length ? 'Sonst' : 'Danach')+'</span><select class="inp" data-lgf="next">'+pageOptions(p.next, L.pi < f.pages.length - 1 ? 'Nächste Seite ('+(L.pi+2)+'. '+f.pages[L.pi+1].name+')' : 'Ende – Anfrage absenden')+'</select></div>';
    var other = L.other = (flowEdges(f)[L.pi] || []).filter(function(e){ return !e.logic && e.kind !== 'next'; });
    if(other.length) h += '<div class="lgoth"><div class="flab">Direkt an Elementen dieser Seite</div>' + other.map(function(e, k){ return '<div class="lgo"><span title="'+esc(e.label)+'">'+esc(e.label)+'</span><select class="inp" data-lgf="oth" data-k="'+k+'" aria-label="Ziel für '+esc(e.label)+'">'+f.pages.map(function(q, qi){ return qi === L.pi ? '' : '<option value="'+q.id+'"'+(qi === e.to ? ' selected' : '')+'>'+(qi+1)+'. '+esc(q.name)+'</option>'; }).join('')+(e.to < 0 ? '<option value="" selected>Seite fehlt</option>' : '')+'</select><button type="button" class="ibtn" data-lga="othCut" data-k="'+k+'" title="Verbindung lösen">'+I('x',12)+'</button></div>'; }).join('') + '<div class="hint">Regeln oben haben Vorrang.</div></div>';
    h += '<button type="button" class="lglink lgopen" data-lga="open">'+I('pen',12)+'Seite im Editor öffnen</button>';
    el.innerHTML = h; el.hidden = false;
    /* neben der Karte, sonst links davon, sonst darunter; bleibt auch verkleinert in normaler Schriftgröße */
    var z = L.z, g = L.g, ps = g.pos[L.pi], pw = 400, c = L.el.querySelector('#lgc'), min = c.scrollLeft - offX() * z + 10, max = min + c.clientWidth - 20, x = (ps.x + g.W) * z + 14, y = Math.max(8, ps.y * z - 8);
    if(x + pw > max){ x = ps.x * z - pw - 14; if(x < min){ x = Math.max(min, Math.min(ps.x * z, max - pw)); y = (ps.y + g.H) * z + 16; } }
    el.style.left = x + 'px'; el.style.top = y + 'px';
  };
  var offX = function(){ return L.el.querySelector('.lgz').offsetLeft / L.z; };
  var redraw = function(panel){ drawCanvas(); if(panel !== false) drawPanel(); };
  /* Änderung am Aufbau: Auswahl über die Seiten-ID halten, weil sich die Reihenfolge verschieben kann */
  var WHY = {self:'Eine Seite kann nicht auf sich selbst zeigen.', lastend:'Das ist das einzige Ende des Funnels. Zieh die Linie auf eine freie Stelle, dann entsteht dort eine neue Seite.', start:'Die Startseite braucht einen Weg weiter. Zieh die Linie auf eine andere Seite.', 'else':'Es braucht immer einen Weg für alle übrigen Antworten. Zieh „Sonst“ auf eine andere Seite.', missing:'Diese Seite gibt es nicht mehr.'};
  var edit = function(fn, focusId){
    var cur = (f.pages[L.pi] || {}).id, ed = (f.pages[S.pi] || {}).id; snap(true);
    var err = fn(); if(err){ S.hist.pop(); updUndo(); toast(WHY[err] || 'Das geht hier nicht.'); redraw(); return false; }
    var i = lgIdx(f, ed); if(i >= 0) S.pi = i; touch();
    i = lgIdx(f, focusId || cur); L.pi = i >= 0 ? i : Math.min(L.pi, f.pages.length - 1); L.sel = null; redraw(); return true;
  };
  var back = function(redoIt){ if(redoIt ? !S.fut.length : !S.hist.length) return; if(redoIt) redo(); else undo(); L.pi = Math.min(L.pi, f.pages.length - 1); L.sel = null; L.open = false; redraw(); };
  var newPage = function(at){ var n = f.pages.length + 1; return Object.assign(T.P('Seite '+n, [T.B('heading',{text:'Neue Seite', level:2}), T.B('text',{})]), at ? {lg:at} : {}); };
  var show = function(i){ var c = L.el.querySelector('#lgc'), q = L.g.pos[i]; if(!q) return; var x = q.x * L.z, y = q.y * L.z; if(x < c.scrollLeft + 20 || x + L.g.W * L.z + 20 > c.scrollLeft + c.clientWidth) c.scrollLeft = Math.max(0, x - 120); if(y < c.scrollTop + 20 || y + 300 > c.scrollTop + c.clientHeight) c.scrollTop = Math.max(0, y - 140); };
  var openAt = function(id, name){ L.pi = lgIdx(f, id); L.open = true; redraw(); show(L.pi); drawPanel(); if(name){ var nm = L.el.querySelector('.lgname'); if(nm){ nm.focus({preventScroll:true}); nm.select(); } } };
  var addPg = function(){ var p, m = L.g.manual; if(m){ var c = L.el.querySelector('#lgc'); p = newPage(lgFree(L.g.pos, Math.max(90, Math.round((c.scrollLeft + 120) / L.z)), Math.round((c.scrollTop + 100) / L.z))); } else p = newPage(); if(edit(function(){ return lgAdd(f, p); }, p.id)) openAt(p.id, true); };
  var dupPg = function(i){ var id = f.pages[i].id, q = L.g.manual ? lgFree(L.g.pos, L.g.pos[i].x + L.g.W + 30, L.g.pos[i].y) : null, c; if(edit(function(){ c = lgCopy(f, id); if(q) c.lg = q; })){ openAt(c.id, true); toast('Seite kopiert. Verbinde sie jetzt mit einer anderen Seite.'); } };
  /* Verbindung ziehen: to = Seiten-ID, oder at = freie Stelle (dort entsteht eine neue Seite) */
  var link = function(fromId, to, at, px, py){
    if(to === fromId) return;
    var go = function(cond, opt){
      var p = null, n0 = null;
      var ok = edit(function(){
        if(!to){ var off = lgFreeze(f, L.g, offX()); p = newPage(lgFree(f.pages.map(function(q){ return q.lg; }), at.x + off, at.y)); lgAdd(f, p); }
        var tid = to || p.id;
        if(opt) return lgRetarget(f, fromId, {t:'opt', o:opt}, tid);
        return lgConnect(f, fromId, tid, cond);
      }, to ? fromId : p && p.id);
      if(!ok) return;
      n0 = lgIdx(f, fromId);
      if(p) openAt(p.id, true);
      else if(cond && !cond.val && cond.op !== 'filled' && cond.op !== 'empty') openAt(fromId);
      if(!cond && !opt && !(flowEdges(f)[n0] || []).some(function(e){ return e.kind === 'next'; })) toast('Gespeichert, greift aber nicht: Alle Antworten haben schon ein eigenes Ziel.');
    };
    var i = lgIdx(f, fromId), pg = f.pages[i], bef = lgBefore(f, i), flds = logicFields(f).filter(function(x){ return bef[x.pi]; });
    if(!flds.length){ go(); return; }
    var items = [{k:'next', ic:'right', l:(flowEdges(f)[i] || []).some(function(e){ return e.kind !== 'next'; }) ? 'Sonst (alle übrigen Antworten)' : 'Immer', fn:function(){ go(); }}], n = 0;
    pg.blocks.forEach(function(b){ if(b.type !== 'choice') return; (b.props.options || []).forEach(function(o){ if(n++ >= 8) return; items.push({k:'o'+n, ic:'branch', l:'Wenn „'+(o.label.length > 34 ? o.label.slice(0, 33) + '…' : o.label)+'“', fn:function(){ if(o.goto && !b.props.multi) go(null, o); else go({bid:b.id, op:'is', val:o.id}); }}); }); });
    var last = flds.filter(function(x){ return x.pi === i; }).concat(flds).filter(function(x, k, all){ return x.pi === (all[0] || {}).pi; }).pop() || flds[flds.length - 1];
    items.push('-', {k:'own', ic:'sliders', l:'Eigene Bedingung …', fn:function(){ go({bid:last.b.id, op:LOPS[lgKind(last.b)][0][0], val:''}); }});
    setTimeout(function(){ dropdown({getBoundingClientRect:function(){ return {left:px, right:px + 190, top:py, bottom:py}; }}, items); }, 0);
  };
  var rule = function(ri){ var p = f.pages[L.pi]; p.logic = p.logic || []; return p.logic[+ri]; };
  modal({title:'Logik', sub:'Zieh den Punkt unter einer Seite auf eine andere, um sie zu verbinden, oder auf eine freie Stelle für eine neue Seite. Klick auf Seite oder Linie zum Bearbeiten.', size:'logic',
    body:'<div class="lgb"><div class="lgc" id="lgc"></div><div class="lgctl top"><button type="button" class="btn ghost sm" data-lga="add">'+I('plus',14)+'Neue Seite</button><i></i><button type="button" class="ibtn" data-lga="undo" title="Rückgängig">'+I('undo',14)+'</button><button type="button" class="ibtn" data-lga="redo" title="Wiederholen">'+I('redo',14)+'</button><i></i><button type="button" class="btn ghost sm" data-lga="tidy" title="Alle Karten wieder automatisch anordnen. Verbindungen bleiben.">'+I('layout',14)+'Ansicht zurücksetzen</button></div><div class="lgctl"><button type="button" class="ibtn" data-lga="zin" title="Vergrößern">'+I('plus',14)+'</button><button type="button" class="ibtn" data-lga="zout" title="Verkleinern">'+I('minus',14)+'</button><button type="button" class="ibtn" data-lga="zfit" title="Einpassen">'+I('fit',14)+'</button></div></div>',
    onOpen:function(el, close){
      L.el = el; redraw();
      var fit = function(){ var c = el.querySelector('#lgc'), mn = function(k){ return L.g.manual ? Math.max(0, Math.min.apply(null, L.g.pos.map(function(q){ return q[k]; })) - 60) : 0; }, x0 = mn('x'), y0 = mn('y'); L.z = Math.max(.4, Math.min(1, (c.clientWidth - 24) / (L.g.width - x0), (c.clientHeight - 24) / (L.g.height - y0))); redraw(); c.scrollLeft = x0 * L.z; c.scrollTop = y0 * L.z; if(L.open) drawPanel(); };
      if(L.g.height > el.querySelector('#lgc').clientHeight || L.g.width > el.querySelector('#lgc').clientWidth) fit();
      if(S.lgv && S.lgv.id === f.id){ L.z = S.lgv.z; redraw(); var c0 = el.querySelector('#lgc'); c0.scrollLeft = S.lgv.x; c0.scrollTop = S.lgv.y; }
      var D = null, noClick = false;
      /* Esc schließt zuerst Ziehen, Menü, Auswahl und Regel-Fenster, dann den Dialog */
      var onEsc = function(e){
        if(!document.body.contains(el) || $$('.mbg').pop() !== el) return;
        var tag = (e.target.tagName || '').toLowerCase(), typing = tag === 'input' || tag === 'select' || tag === 'textarea', mod = e.metaKey || e.ctrlKey, k = e.key.toLowerCase();
        if(e.key === 'Escape' && (D || $('.dd') || L.sel || L.open)){ e.preventDefault(); e.stopImmediatePropagation(); if(D) dragEnd(true); else if($('.dd')) closeDD(); else { if(L.sel) L.sel = null; else L.open = false; redraw(); } return; }
        if(mod && (k === 'z' || k === 'y') && !typing){ e.preventDefault(); e.stopImmediatePropagation(); back(k === 'y' || e.shiftKey); return; }
        if((e.key === 'Delete' || e.key === 'Backspace') && L.sel && !typing){ e.preventDefault(); e.stopImmediatePropagation(); cutSel(); }
      };
      var cutSel = function(){ var s0 = L.sel; if(s0 && edit(function(){ return lgCut(f, s0.from, s0.ref); })){ var q = f.pages[lgIdx(f, s0.from)]; toast(q && q.end && s0.ref.t === 'next' ? 'Verbindung gelöst. „'+q.name+'“ ist jetzt ein Ende des Funnels.' : 'Verbindung gelöst', 'Rückgängig', function(){ if(document.body.contains(el)) back(); else undo(); }); } };
      var toCanvas = function(e){ var r = el.querySelector('.lgs').getBoundingClientRect(); return {x:(e.clientX - r.left) / L.z, y:(e.clientY - r.top) / L.z}; };
      var nodeAt = function(e){ var t = document.elementFromPoint(e.clientX, e.clientY); return t && t.closest ? t.closest('[data-lgn]') : null; };
      var dragEnd = function(cancel, e){
        var d = D; D = null; document.removeEventListener('pointermove', onMove); document.removeEventListener('pointerup', onUp); document.removeEventListener('pointercancel', onAbort);
        el.classList.remove('lgdrag', 'lgpan'); if(!d) return; if(!d.on) return;
        noClick = true; setTimeout(function(){ noClick = false; }, 60);
        if(d.kind === 'pan') return;
        if(d.kind === 'node'){ if(cancel) back(); else { touch(); redraw(); } return; }
        var n = !cancel && nodeAt(e), q = !cancel && toCanvas(e), to = n ? f.pages[+n.getAttribute('data-lgn')].id : null; redraw(); if(cancel) return;
        var overC = el.querySelector('#lgc').contains(document.elementFromPoint(e.clientX, e.clientY));
        if(d.kind === 'end'){ if(to) edit(function(){ return lgRetarget(f, d.from, d.ref, to); }); return; }
        if(!to && !overC) return;
        link(d.from, to, {x:Math.max(90, Math.round(q.x - L.g.W / 2)), y:Math.max(24, Math.round(q.y))}, e.clientX, e.clientY);
      };
      var onUp = function(e){ dragEnd(false, e); }, onAbort = function(){ dragEnd(true); };
      var onMove = function(e){
        if(!D) return; var dx = e.clientX - D.x, dy = e.clientY - D.y, c = el.querySelector('#lgc');
        if(!D.on){
          if(Math.abs(dx) + Math.abs(dy) < 5) return; D.on = true; closeDD();
          el.classList.add(D.kind === 'pan' ? 'lgpan' : 'lgdrag');
          if(D.kind !== 'pan' && L.open){ L.open = false; drawPanel(); }
          if(D.kind === 'node'){ snap(true); lgFreeze(f, L.g, offX()); el.querySelector('.lgz').classList.add('man'); D.node = el.querySelector('[data-lgn="'+D.i+'"]'); D.node.classList.add('mv'); }
        }
        if(D.kind === 'pan'){ c.scrollLeft = D.sx - dx; c.scrollTop = D.sy - dy; return; }
        var r = c.getBoundingClientRect(), ed = 36; /* am Rand mitscrollen */
        if(e.clientX > r.right - ed) c.scrollLeft += 12; else if(e.clientX < r.left + ed) c.scrollLeft -= 12;
        if(e.clientY > r.bottom - ed) c.scrollTop += 12; else if(e.clientY < r.top + ed) c.scrollTop -= 12;
        var q = toCanvas(e);
        if(D.kind === 'node'){ var pg = f.pages[D.i]; pg.lg = {x:Math.max(90, Math.round(q.x - D.ox)), y:Math.max(24, Math.round(q.y - D.oy))}; D.node.style.left = pg.lg.x + 'px'; D.node.style.top = pg.lg.y + 'px'; drawEdges(); el.querySelector('.lgz').style.cssText = 'width:'+(L.g.width*L.z)+'px;height:'+(L.g.height*L.z)+'px'; return; }
        var tmp = el.querySelector('#lgtmp'); if(tmp) tmp.setAttribute('d', 'M'+D.px+' '+D.py+' L'+q.x+' '+q.y);
        var n = nodeAt(e); $$('.lgn.drop').forEach(function(x){ if(x !== n) x.classList.remove('drop'); }); if(n && f.pages[+n.getAttribute('data-lgn')].id !== D.from) n.classList.add('drop');
      };
      el.addEventListener('pointerdown', function(e){
        if(D || e.button > 0 || !e.target.closest('#lgc') || e.target.closest('#lgp,.lgsel')) return;
        var port = e.target.closest('[data-lgport]'), end = e.target.closest('[data-lgend]'), n = e.target.closest('[data-lgn]'), base = {x:e.clientX, y:e.clientY}, i, q;
        if(end){ var x = L.g.edges[+end.getAttribute('data-lgend')]; i = x.from; q = L.g.pos[i]; D = Object.assign(base, {kind:'end', from:f.pages[i].id, ref:x.e.ref, px:q.x + L.g.W / 2, py:q.y + L.g.H}); }
        else if(port){ i = +port.getAttribute('data-lgport'); q = L.g.pos[i]; D = Object.assign(base, {kind:'link', from:f.pages[i].id, px:q.x + L.g.W / 2, py:q.y + L.g.H}); }
        else if(n){ i = +n.getAttribute('data-lgn'); q = toCanvas(e); D = Object.assign(base, {kind:'node', i:i, ox:q.x - L.g.pos[i].x, oy:q.y - L.g.pos[i].y}); }
        else if(e.pointerType === 'mouse' && !e.target.closest('[data-lge],[data-lgmore]')){ var c = el.querySelector('#lgc'); D = Object.assign(base, {kind:'pan', sx:c.scrollLeft, sy:c.scrollTop}); }
        else return;
        document.addEventListener('pointermove', onMove); document.addEventListener('pointerup', onUp); document.addEventListener('pointercancel', onAbort);
      });
      document.addEventListener('keydown', onEsc, true); L.offEsc = function(){ if(D) dragEnd(true); document.removeEventListener('keydown', onEsc, true); var c = el.querySelector('#lgc'); S.lgv = {id:f.id, z:L.z, x:L.cx || 0, y:L.cy || 0}; };
      el.querySelector('#lgc').addEventListener('scroll', function(){ L.cx = this.scrollLeft; L.cy = this.scrollTop; }, {passive:true});
      el.addEventListener('click', function(e){
        if(noClick){ noClick = false; return; }
        var eg = e.target.closest('[data-lge]'); if(eg){ var ex = L.g.edges[+eg.getAttribute('data-lge')], was = sameRef(L.sel, ex); L.sel = was ? null : {from:f.pages[ex.from].id, ref:ex.e.ref}; L.open = false; redraw(); return; }
        var mr = e.target.closest('[data-lgmore]'); if(mr){ L.sel = null; openAt(f.pages[+mr.getAttribute('data-lgmore')].id); return; }
        var n = e.target.closest('[data-lgn]'); if(n){ var ni = +n.getAttribute('data-lgn'); L.sel = null; if(e.detail === 2){ L.pi = ni; close(); S.ltab = 'pages'; selectPage(ni); renderLeft(); return; } L.open = !(L.open && L.pi === ni); L.pi = ni; redraw(); return; }
        var a = e.target.closest('[data-lga]');
        if(!a){ if((L.open || L.sel) && e.target.closest('#lgc') && !e.target.closest('#lgp')){ L.open = false; L.sel = null; redraw(); } return; }
        var act = a.getAttribute('data-lga'), ri = a.getAttribute('data-ri'), p = f.pages[L.pi];
        if(act === 'zin'){ L.z = Math.min(1.6, +(L.z + .15).toFixed(2)); redraw(); return; }
        if(act === 'zout'){ L.z = Math.max(.4, +(L.z - .15).toFixed(2)); redraw(); return; }
        if(act === 'zfit'){ fit(); return; }
        if(act === 'closePop'){ L.open = false; redraw(); return; }
        if(act === 'open'){ close(); S.ltab = 'pages'; selectPage(L.pi); renderLeft(); return; }
        if(act === 'add'){ addPg(); return; }
        if(act === 'dup'){ dupPg(L.pi); return; }
        if(act === 'del'){ delPage(L.pi, function(){ L.pi = S.pi; L.open = false; L.sel = null; redraw(); }); return; }
        if(act === 'undo' || act === 'redo'){ back(act === 'redo'); return; }
        if(act === 'tidy'){ snap(true); f.pages.forEach(function(q){ delete q.lg; }); touch(); L.open = false; L.sel = null; redraw(); fit(); toast('Ansicht zurückgesetzt. Verbindungen sind unverändert.', 'Rückgängig', function(){ if(document.body.contains(el)) back(); else undo(); }); return; }
        if(act === 'edgeCut'){ cutSel(); return; }
        if(act === 'edgeEdit'){ openAt(L.sel.from); L.sel = null; return; }
        if(act === 'othCut'){ var oc = L.other[+a.getAttribute('data-k')]; if(oc) edit(function(){ return lgCut(f, p.id, oc.ref); }); return; }
        snap(true);
        if(act === 'addRule'){ if(p.end){ S.hist.pop(); if(!edit(function(){ return f.pages.some(function(q){ return q !== p && q.end; }) ? lgStruct(f, function(){ delete p.end; }) : 'lastend'; })) return; } lgFreeBtn(p); var fl = logicFields(f, L.pi), last = fl[fl.length - 1]; p.logic = (p.logic || []).concat([{cond:[{bid:last ? last.b.id : '', op:last ? LOPS[lgKind(last.b)][0][0] : 'is', val:''}], join:'and', goto:''}]); }
        else if(act === 'delRule'){ p.logic.splice(+ri, 1); }
        else if(act === 'addCond'){ var r = rule(ri); r.cond = (r.cond || []).concat([{bid:'', op:'is', val:''}]); }
        else if(act === 'delCond'){ rule(ri).cond.splice(+a.getAttribute('data-ci'), 1); }
        else if(act === 'join'){ rule(ri).join = a.getAttribute('data-v'); }
        touch(); redraw();
      });
      var upd = function(e, live){
        var x = e.target, k = x.getAttribute && x.getAttribute('data-lgf'); if(!k) return; var p = f.pages[L.pi];
        if(k === 'name'){ snap(); p.name = x.value; touch(); var nb = el.querySelector('[data-lgn="'+L.pi+'"] b'); if(nb) nb.textContent = p.name; return; }
        if(k === 'oth'){ var ot = L.other[+x.getAttribute('data-k')]; if(ot && x.value) edit(function(){ return lgRetarget(f, p.id, ot.ref, x.value); }); return; }
        if(k === 'next'){ if(x.value) edit(function(){ return lgConnect(f, p.id, x.value); }); else { snap(true); p.next = ''; touch(); redraw(); } return; }
        var r = rule(x.getAttribute('data-ri')); if(!r) return;
        if(k === 'goto'){ snap(true); r.goto = x.value; touch(); redraw(); return; }
        r.cond = r.cond && r.cond.length ? r.cond : [{bid:'', op:'is', val:''}];
        var c = r.cond[+x.getAttribute('data-ci')]; if(!c) return;
        if(k === 'val'){ snap(); c.val = x.type === 'number' && x.value !== '' ? +x.value : x.value; touch(); if(!live) redraw(); return; } /* beim Tippen nichts neu zeichnen, sonst ginge der Fokus verloren */
        snap(true);
        if(k === 'bid'){ c.bid = x.value; var b = lgBlock(f, c.bid); c.op = LOPS[lgKind(b)][0][0]; c.val = ''; }
        if(k === 'op') c.op = x.value;
        touch(); redraw();
      };
      el.addEventListener('change', function(e){ upd(e, false); });
      el.addEventListener('input', function(e){ if(e.target.matches('input[data-lgf="val"],input[data-lgf="name"]')) upd(e, true); });
    },
    onClose:function(){ if(L.offEsc) L.offEsc(); renderLeft(); renderCanvas(true); renderRight(); }
  });
}
function flowModal(){ logicModal(); }
function pageJump(anchor){
  var f = F();
  dropdown(anchor, f.pages.map(function(p, i){ return {k:'p'+i, ic:i===S.pi?'check':'file', l:(i+1)+' · '+p.name, fn:function(){ selectPage(i); }}; }).concat(['-', {k:'add', ic:'plus', l:'Seite hinzufügen', fn:addPage}, {k:'pcopy', ic:'copy', l:'Diese Seite kopieren', fn:function(){ copyPage(S.pi); }}].concat(PCLIP && PCLIP.page ? [{k:'ppaste', ic:'paste', l:'Kopierte Seite '+pclipLabel()+' einfügen', fn:pastePage}] : []).concat([{k:'flow', ic:'branch', l:'Logik öffnen', fn:flowModal}])));
}

/* ---- Veröffentlichen: Checkliste → Live → Teilen ---- */
function funnelChecks(f){
  var all = FP.allBlocks(f), ids = f.pages.map(function(p){ return p.id; }), out = [];
  var pname = function(i){ return (i+1)+' · '+f.pages[i].name; };
  var broken = [];
  flowEdges(f).forEach(function(es, i){ es.forEach(function(e){ if(e.to < 0 && broken.indexOf(i) < 0) broken.push(i); }); });
  if(broken.length) out.push({lvl:'err', t:'Sprungziel fehlt', d:'Eine Weiterleitung zeigt auf eine gelöschte Seite: '+broken.map(pname).join(', ')+'.', page:broken[0]});
  var reach = flowReach(f), un = f.pages.map(function(p, i){ return i; }).filter(function(i){ return !reach[i]; });
  if(un.length) out.push({lvl:'warn', t:'Nicht erreichbare Seiten', d:un.map(pname).join(', ')+' – keine Antwort oder Weiterleitung führt dorthin.', page:un[0]});
  var contact = all.some(function(b){ return b.type === 'input' && (b.props.inputType === 'email' || b.props.inputType === 'tel'); });
  out.push(contact ? {lvl:'ok', t:'Kontaktdaten werden abgefragt'} : {lvl:'warn', t:'Kein E-Mail- oder Telefonfeld', d:'Ohne Kontaktfeld kannst du auf Anfragen nicht antworten.'});
  var consent = all.some(function(b){ return b.type === 'checkbox'; });
  if(contact) out.push(consent ? {lvl:'ok', t:'Datenschutz-Einwilligung vorhanden'} : {lvl:'warn', t:'Keine Datenschutz-Checkbox', d:'Für Kontaktformulare in der EU empfohlen (DSGVO).'});
  var noImg = [];
  f.pages.forEach(function(p, i){ p.blocks.forEach(function(b){ if((b.type === 'image' && !b.props.src) || (b.type === 'choice' && b.props.layout === 'image' && (b.props.options||[]).some(function(o){ return !o.img; }))) if(noImg.indexOf(i) < 0) noImg.push(i); }); });
  if(noImg.length) out.push({lvl:'warn', t:'Bilder fehlen', d:'Platzhalter ohne Bild auf: '+noImg.map(pname).join(', ')+'.', page:noImg[0]});
  /* Beispieltexte der Vertrauens-Elemente dürfen nicht live gehen: erfundene Stimmen und Zahlen sind abmahnbar */
  var smp = []; f.pages.forEach(function(p, i){ p.blocks.forEach(function(b){ var q = b.props || {}, d0 = /^(voices|facts|testimonial|person|seals|reviews)$/.test(b.type) && T.DEF[b.type](); if(!d0) return;
    var hit = b.type === 'person' ? q.name === d0.name : b.type === 'testimonial' ? q.quote === d0.quote : b.type === 'reviews' ? +q.score === d0.score && +q.count === d0.count && !q.rcMode : b.type === 'seals' ? (q.items || []).some(function(x){ return x.t === 'Dein Vorteil'; }) : (q.items || []).some(function(x){ return d0.items.some(function(y){ return b.type === 'voices' ? x.quote === y.quote : x.v === y.v && x.l === y.l; }); });
    if(hit && smp.indexOf(i) < 0) smp.push(i); }); });
  if(smp.length) out.push({lvl:'warn', t:'Beispielinhalte bei Vertrauens-Elementen', d:'Ersetze die Platzhalter durch echte Angaben auf: '+smp.map(pname).join(', ')+'.', page:smp[0]});
  if(REMOTE) out.push({lvl:'ok', t:'Anfragen landen im Dashboard'+(f.settings.webhook?' und am Webhook':'')});
  else out.push(f.settings.webhook ? {lvl:'ok', t:'Webhook für Anfragen hinterlegt'} : {lvl:'warn', t:'Demo-Modus: kein Ziel für Anfragen', d:'Ohne Supabase oder Webhook gehen Anfragen aus dem HTML-Export verloren. Hinterlege einen Webhook unter Funnel → Integrationen.', tab:'set'});
  var c = f.clientId && clientById(f.clientId);
  out.push(c ? (f.shared ? {lvl:'ok', t:'Für '+c.name+' freigeschaltet'} : {lvl:'info', t:c.name+' sieht den Funnel noch nicht', d:'Schalte ihn unter Funnel → Kunde & Freigabe frei, wenn der Kunde ihn sehen soll.', tab:'set'}) : {lvl:'info', t:'Keinem Kunden zugeordnet', d:'Interner Funnel.', tab:'set'});
  return out;
}
function publishModal(f, opts0){
  var adv = REMOTE ? 'qr' : 'html', open = false, share = opts0 && opts0.share || 'link', em = {mode:'inline', width:'', offset:'', label:'Jetzt starten'};
  var ck = {kind:'tisch', label:'Tisch', n:20, start:1, names:''};
  /* Einbetten-Code: Container + Skript – der Funnel erscheint direkt im Seiteninhalt (Shadow DOM, kein iFrame) */
  var embedCode = function(){
    var at = em.mode === 'popup' ? ' data-mode="popup" data-label="'+esc(em.label||'Jetzt starten')+'"' : em.mode === 'iframe' ? ' data-mode="iframe"' : '';
    if(em.mode !== 'popup' && +em.width) at += ' data-max-width="'+(+em.width)+'"';
    if(em.mode === 'inline' && +em.offset) at += ' data-offset="'+(+em.offset)+'"';
    return '<div data-taptell="'+(f.slug||slug(f.name))+'"'+at+'></div>\n<script src="'+linkBase()+'/embed.js" async><\/script>';
  };
  var shareBody = function(){
    var tabs = '<div class="seg sharetabs">'+[['link','TapTell-Link','link'],['codes','Mehrere Codes','qr'],['domain','Kundendomain','globe'],['embed','Auf Website einbinden','code']].map(function(x){ return '<button class="'+(share===x[0]?'on':'')+'" data-share="'+x[0]+'">'+I(x[2],13)+x[1]+'</button>'; }).join('')+'</div>';
    var url = publicUrl(f), t = '';
    if(share === 'link'){
      t = '<div class="share"><div class="slugf ro"><span>'+esc(url)+'</span></div><button class="btn sm" data-copyurl>'+I('copy',13)+'Kopieren</button>'+(REMOTE?'<a class="btn sm" href="'+esc(url)+'" target="_blank" rel="noopener">'+I('ext',13)+'Öffnen</a>':'')+'</div>'
        + '<p class="hint">Kurzer Link für WhatsApp, E-Mail, Social Ads und QR-Codes. Die Adresse änderst du unter <b>Funnel → Link-Adresse</b>.'+(REMOTE?'':' Im Demo-Modus ist der Link noch nicht erreichbar.')+'</p>'
        + (REMOTE ? '<div class="share testl"><div class="sqt"><b>'+I('link',13)+'Testlink</b><span>Den Live-Funnel durchklicken, ohne dass Aufrufe gezählt, Anfragen gespeichert oder E-Mails, Pixel und Webhooks ausgelöst werden.</span></div><button class="btn sm" data-copytest>'+I('copy',13)+'Kopieren</button><a class="btn sm" href="'+esc(testUrl(f))+'" target="_blank" rel="noopener">'+I('ext',13)+'Öffnen</a></div>' : '')
        + '<div class="shareqr"><div id="qrlink" class="qrbox sm" aria-label="QR-Code zum Funnel"></div><div class="sqt"><b>QR-Code zum Funnel</b><span>Für Flyer, Aufsteller, Rechnungen oder Visitenkarten. Führt direkt auf den Link oben.</span><div id="qrlinkdl"></div></div></div>';
    } else if(share === 'codes'){
      t = codesBody(f, ck);
    } else if(share === 'domain'){
      t = '<div class="optcards"><div class="optc"><b>'+I('globe',14)+'Eigene Subdomain</b><span>z. B. <code>konfigurator.kunde.de</code> – der Funnel läuft unter der Adresse des Kunden, inklusive SSL. Der Kunde setzt einmal einen DNS-Eintrag (CNAME).</span><button class="btn sm" data-share-domain>'+I('settings',13)+'Domain verbinden</button></div>'
        + '<div class="optc"><b>'+I('link',14)+'Pfad auf der Kunden-Website</b><span>z. B. <code>kunde.de/konfigurator</code> – dafür den Funnel auf dieser Seite <b>einbinden</b> oder die Seite auf den TapTell-Link weiterleiten.</span><button class="btn sm" data-share="embed">'+I('code',13)+'Einbinden</button></div></div>';
    } else {
      t = '<div class="modes">'+[['inline','Im Seiteninhalt','Fügt sich nahtlos in die Website ein – wie bei Tischtrend. Empfohlen.'],['popup','Button mit Popup','Ein Button öffnet den Funnel als Fenster, auf dem Handy als Vollbild.'],['iframe','iFrame','Klassisch, passt die Höhe automatisch an. Für Baukästen ohne Skripte.']].map(function(x){ return '<button class="mode'+(em.mode===x[0]?' on':'')+'" data-emode="'+x[0]+'"><b>'+x[1]+'</b><span>'+x[2]+'</span></button>'; }).join('')+'</div>'
        + '<div class="row3" style="margin-top:12px">'+(em.mode==='popup' ? '<div class="fld" style="grid-column:1/-1"><label>Button-Text</label><input class="inp" data-em="label" value="'+esc(em.label)+'"></div>' : '<div class="fld"><label>Max. Breite (px)</label><input class="inp" type="number" data-em="width" value="'+esc(em.width)+'" placeholder="volle Breite"></div>'+(em.mode==='inline'?'<div class="fld"><label>Abstand oben (px)</label><input class="inp" type="number" data-em="offset" value="'+esc(em.offset)+'" placeholder="16"><div class="hint">Höhe einer fixen Kopfzeile</div></div>':''))+'</div>'
        + '<textarea class="code" readonly id="embcode" style="height:74px">'+esc(embedCode())+'</textarea><div style="display:flex;align-items:center;gap:8px;margin-top:8px"><span class="hint" style="margin:0;flex:1">WordPress: Block „Individuelles HTML“ · Wix/Jimdo: Element „HTML/Code einbetten“.</span><button class="btn sm" data-embcopy>'+I('copy',13)+'Code kopieren</button></div>';
    }
    return tabs + '<div id="shareb">' + t + '</div>';
  };
  var advBody = function(){
    var html = exportHtml(f), kb = Math.round(html.length/1024);
    var t = '<div class="tabs2"><button class="'+(adv==='qr'?'on':'')+'" data-pt="qr">QR-Code</button><button class="'+(adv==='html'?'on':'')+'" data-pt="html">Eigene Domain (HTML)</button><button class="'+(adv==='hook'?'on':'')+'" data-pt="hook">Webhook-Daten</button><button class="'+(adv==='json'?'on':'')+'" data-pt="json">JSON</button></div>';
    if(adv === 'qr'){ var qu = REMOTE ? publicUrl(f) : (f.settings.hostedUrl || ''); t += '<div class="qrwrap"><div id="qrbox" class="qrbox">'+(qu?'':'<span>Link eingeben</span>')+'</div><div style="flex:1"><div class="fld"><label>Ziel-URL</label><input class="inp" id="qrurl" value="'+esc(qu)+'" placeholder="https://funnels.deine-domain.de/f/…"'+(REMOTE?' readonly':'')+'><div class="hint">'+(REMOTE?'Der QR-Code führt direkt zum Live-Funnel.':'Im Demo-Modus: die Adresse, unter der du die exportierte HTML-Datei hostest.')+'</div></div><p class="hint">Ideal für Flyer, Rechnungen, Aufsteller oder NFC-Tags. Tipp: Hänge <code>?utm_source=flyer</code> an, um Quellen zu unterscheiden.</p><div id="qrdl"></div></div></div>'; }
    else if(adv === 'html') t += '<div class="callout">'+I('info')+'<div>Eigenständige Datei ('+kb+' KB) mit Design, Logik und Preisberechnung. Als <b>index.html</b> auf Netlify, Vercel, Cloudflare Pages oder deinen Webspace legen. '+(f.settings.webhook?'Anfragen gehen an deinen Webhook.':'<b>Tipp:</b> Hinterlege unter „Funnel → Integrationen“ einen Webhook, damit Anfragen ankommen.')+'</div></div><textarea class="code" readonly id="pubcode" style="height:200px">'+esc(html)+'</textarea><div style="display:flex;justify-content:flex-end;margin-top:8px"><button class="btn sm" data-pcopy>'+I('copy',13)+'HTML kopieren</button></div>';
    else if(adv === 'embed'){ var eu = REMOTE ? publicUrl(f) : 'https://deine-domain.de/'+slug(f.name)+'/'; t += '<p style="margin:0 0 10px;color:var(--ink2)">Per iFrame in eine bestehende Website einbinden:</p><textarea class="code" readonly id="pubcode" style="height:90px">&lt;iframe src="'+esc(eu)+'" style="width:100%;height:100vh;border:0" allow="fullscreen"&gt;&lt;/iframe&gt;</textarea><div style="display:flex;justify-content:flex-end;margin-top:8px"><button class="btn sm" data-pcopy>'+I('copy',13)+'Code kopieren</button></div>'; }
    else if(adv === 'hook'){
      var sample = {type:'lead', funnelId:f.id, funnel:f.name, ts:new Date().toISOString(), url:'https://deine-domain.de/'+slug(f.name)+'/?utm_source=facebook', utm:{utm_source:'facebook'}, lead:{name:'Max Mustermann', email:'max@beispiel.de', phone:'+49 170 1234567', total:4250, score:0, answers:{'…':'…'}, fields:[{key:'material', label:'Welches Material wünschst du dir?', value:'WPC-Dielen'}], items:[{label:'WPC-Dielen', amount:2225, detail:'89 €/m² × 25 m²'}], durationSec:74}};
      t += '<p style="margin:0 0 10px;color:var(--ink2)">JSON-Body, den dein Webhook beim Absenden erhält (POST, <code>text/plain</code>):</p><textarea class="code" readonly id="pubcode" style="height:200px">'+esc(JSON.stringify(sample, null, 2))+'</textarea>';
    }
    else t += '<p style="margin:0 0 10px;color:var(--ink2)">Funnel-Definition zum Sichern oder Importieren:</p><textarea class="code" readonly id="pubcode" style="height:200px">'+esc(JSON.stringify({id:f.id,name:f.name,theme:f.theme,settings:f.settings,pages:f.pages}, null, 2))+'</textarea><div style="display:flex;justify-content:flex-end;margin-top:8px"><button class="btn sm" data-pcopy>'+I('copy',13)+'JSON kopieren</button></div>';
    return t;
  };
  var body = function(){
    var checks = funnelChecks(f), errs = checks.filter(function(c){ return c.lvl === 'err'; }).length, warns = checks.filter(function(c){ return c.lvl === 'warn'; }).length, live = f.status === 'live';
    var ic = {ok:'check', warn:'info', err:'x', info:'info'};
    var h = '<div class="pubstep"><div class="psh"><span class="pn'+(errs?' bad':warns?' warn':' ok')+'">1</span><div><b>Prüfen</b><span>'+(errs?errs+' Problem'+(errs>1?'e':'')+' muss behoben werden':warns?warns+' Hinweis'+(warns>1?'e':'')+' – Live schalten ist trotzdem möglich':'Alles bereit')+'</span></div></div>'
      + '<div class="checks">' + checks.map(function(c){ return '<div class="pchk '+c.lvl+'"><span class="ci">'+I(ic[c.lvl],12)+'</span><div class="ct"><b>'+esc(c.t)+'</b>'+(c.d?'<span>'+esc(c.d)+'</span>':'')+'</div>'+(c.page!=null?'<button class="btn ghost sm" data-goto="'+c.page+'">Zur Seite</button>':c.tab?'<button class="btn ghost sm" data-gotab="'+c.tab+'">Öffnen</button>':'')+'</div>'; }).join('') + '</div></div>';
    var dirty = pubDirty(f);
    h += '<div class="pubstep"><div class="psh"><span class="pn'+(live&&!dirty?' ok':dirty?' warn':'')+'">2</span><div><b>'+(live?'Veröffentlichen':'Live schalten')+'</b><span>'+(live?(dirty?'Deine Änderungen sind gespeichert, aber noch nicht online.':'Online ist der aktuelle Stand'+(f.published?' vom '+fmtTs(f.published.at):'')+'.'):'Erst im Live-Modus ist der Funnel erreichbar und zählt Aufrufe und Anfragen.')+'</span></div></div>'
      + '<div class="golive '+(live?'on':'')+(dirty?' dirty':'')+'">'+(live
        ? (dirty ? '<span class="dot"></span><div style="flex:1"><b>Änderungen offen</b><span>Online bleibt der Stand '+(f.published?'vom '+fmtTs(f.published.at):'von vorher')+', bis du veröffentlichst.</span></div><button class="btn pri" data-ps="publish"'+(errs?' disabled':'')+'>'+I('rocket',14)+'Änderungen veröffentlichen</button>'
          : '<span class="dot"></span><div style="flex:1"><b>Live</b><span>Alles online. Neue Änderungen werden erst mit „Veröffentlichen“ übernommen.</span></div>') + '<button class="btn sm" data-ps="draft">Offline nehmen</button>'
        : '<div style="flex:1"><b>Entwurf</b><span>'+(errs?'Behebe zuerst die markierten Probleme.':'Bereit zum Veröffentlichen.')+'</span></div><button class="btn pri" data-ps="live"'+(errs?' disabled':'')+'>'+I('rocket',14)+'Jetzt live schalten</button>')+'</div></div>';
    h += '<div class="pvl"><button class="btn ghost sm" data-pvers>'+I('history',13)+'Versionen & Backups'+((f.versions||[]).length?' ('+f.versions.length+')':'')+'</button></div>';
    h += '<div class="pubstep"><div class="psh"><span class="pn'+(live?' ok':'')+'">3</span><div><b>Teilen</b><span>Per Link, unter der Domain des Kunden oder direkt auf seiner Website.</span></div></div>';
    h += '<div id="sharewrap">' + shareBody() + '</div>' + (REMOTE && !live ? '<div class="hint" style="margin-top:6px">Link und Einbindung funktionieren, sobald der Funnel live ist.</div>' : '');
    h += '<details class="advx"'+(open?' open':'')+'><summary>'+I('code',13)+'Erweitert: '+(REMOTE?'QR-Code, ':'QR-Code, ')+'HTML-Export, Webhook, JSON</summary><div id="advb">'+advBody()+'</div></details></div>';
    return h;
  };
  var m = modal({title:'Veröffentlichen', sub:'„'+f.name+'“ prüfen, live schalten und teilen.', size:'mid', body:'<div id="pubb">'+body()+'</div>', foot:'<button class="btn" data-close>Fertig</button>',
    onOpen:function(el, close){
      var linkQR = function(){ if(share === 'link') drawQR(publicUrl(f), '#qrlink', '#qrlinkdl', 132); if(share === 'codes') drawCodeQRs(el, f); };
      var reshare = function(focusId){ el.querySelector('#sharewrap').innerHTML = shareBody(); linkQR(); if(focusId){ var fi = el.querySelector('[data-cname="'+focusId+'"]'); if(fi){ fi.focus(); fi.select(); } } };
      var rerender = function(){ el.querySelector('#pubb').innerHTML = body(); linkQR(); if(open && adv === 'qr') drawQR(el.querySelector('#qrurl') && el.querySelector('#qrurl').value); };
      linkQR();
      el.addEventListener('toggle', function(e){ if(e.target.classList && e.target.classList.contains('advx')){ open = e.target.open; if(open && adv === 'qr') drawQR(el.querySelector('#qrurl').value); } }, true);
      el.addEventListener('input', function(e){
        var k = e.target.getAttribute && e.target.getAttribute('data-em'); if(k){ em[k] = e.target.value; var c = el.querySelector('#embcode'); if(c) c.value = embedCode(); }
        var cv = e.target.getAttribute && e.target.getAttribute('data-ck'); if(cv){ ck[cv] = e.target.value; var mb = el.querySelector('[data-cmake]'); if(mb) mb.innerHTML = I('plus',14) + esc(codesMakeLabel(ck)); return; }
        var cn = e.target.getAttribute && e.target.getAttribute('data-cname'); if(cn){ var it = codesOf(f).filter(function(x){ return x.id === cn; })[0]; if(it){ it.name = e.target.value; codesSave(f); } return; }
        if(e.target.hasAttribute && e.target.hasAttribute('data-chead')){ f.settings.codes.headline = e.target.value; codesSave(f); }
      });
      el.addEventListener('click', function(e){
        var pt = e.target.closest('[data-pt]'); if(pt){ adv = pt.getAttribute('data-pt'); el.querySelector('#advb').innerHTML = advBody(); if(adv === 'qr') drawQR(el.querySelector('#qrurl').value); return; }
        var ps = e.target.closest('[data-ps]'); if(ps){ var pv = ps.getAttribute('data-ps'), was = f.status; if(pv === 'draft'){ f.status = 'draft'; save(true); toast('Funnel ist offline (Entwurf)'); } else { pubToast(f, was === 'live' ? 'Änderungen sind online' : 'Funnel ist live'); publishNow(f); } pubUi(); rerender(); return; }
        if(e.target.closest('[data-pvers]')){ close(); versionsModal(f); return; }
        var g = e.target.closest('[data-goto]'); if(g){ close(); if(S.view === 'editor' && S.fid === f.id){ selectPage(+g.getAttribute('data-goto')); } else { go('editor', f.id); S.pi = +g.getAttribute('data-goto'); renderEditor(); } return; }
        var gt = e.target.closest('[data-gotab]'); if(gt){ close(); if(!(S.view === 'editor' && S.fid === f.id)) go('editor', f.id); S.rtab = 'set'; renderRight(); return; }
        var sh = e.target.closest('[data-share]'); if(sh){ share = sh.getAttribute('data-share'); reshare(); return; }
        var ckd = e.target.closest('[data-ckind]'); if(ckd){ ck.kind = ckd.getAttribute('data-ckind'); reshare(); return; }
        if(e.target.closest('[data-cmake]')){ var made = makeCodes(ck, []); if(!made.length){ toast(ck.kind === 'tisch' ? 'Gib eine Anzahl zwischen 1 und 200 an' : 'Trag mindestens einen Namen ein'); return; } f.settings.codes = {kind:ck.kind, label:ck.label, headline:f.name, items:made}; codesSave(f); reshare(); toast(made.length + ' Codes angelegt'); return; }
        if(e.target.closest('[data-cadd]')){ var cs = f.settings.codes, add = makeCodes(cs.kind === 'tisch' ? {kind:'tisch', label:cs.label || 'Tisch', n:1, start:codesNextNo(f)} : {kind:cs.kind, names:'Code ' + (cs.items.length + 1)}, cs.items); cs.items = cs.items.concat(add); codesSave(f); reshare(add[0] && add[0].id); return; }
        var cdel = e.target.closest('[data-cdel]'); if(cdel){ var did = cdel.getAttribute('data-cdel'); f.settings.codes.items = codesOf(f).filter(function(x){ return x.id !== did; }); if(!f.settings.codes.items.length) delete f.settings.codes; codesSave(f); reshare(); toast('Code entfernt. Gedruckte Exemplare führen weiter zum Funnel.'); return; }
        if(e.target.closest('[data-creset]')){ confirmBox('Alle Codes entfernen?', 'Die Liste wird gelöscht. Bereits gedruckte Codes führen weiter zum Funnel, Anfragen zeigen dann nur noch die Kurzform als Herkunft.', 'Alle entfernen', function(){ delete f.settings.codes; codesSave(f); reshare(); }, true); return; }
        var ccp = e.target.closest('[data-ccopy]'); if(ccp){ var ci = codesOf(f).filter(function(x){ return x.id === ccp.getAttribute('data-ccopy'); })[0]; if(ci) copyText(codeUrl(f, ci), 'Link für „' + ci.name + '“ kopiert'); return; }
        if(e.target.closest('[data-callcopy]')){ copyText(codesOf(f).map(function(x){ return x.name + '\t' + codeUrl(f, x); }).join('\n'), codesOf(f).length + ' Links kopiert – Name und Link je Zeile'); return; }
        var cpn = e.target.closest('[data-cpng]'); if(cpn){ codePng(f, cpn.getAttribute('data-cpng')); return; }
        if(e.target.closest('[data-cprint]')){ printCodes(f); return; }
        var emb = e.target.closest('[data-emode]'); if(emb){ em.mode = emb.getAttribute('data-emode'); el.querySelector('#sharewrap').innerHTML = shareBody(); return; }
        if(e.target.closest('[data-embcopy]')){ copyText(embedCode(), 'Einbinde-Code kopiert'); return; }
        if(e.target.closest('[data-share-domain]')){ close(); autoModal(f, 'domain'); return; }
        if(e.target.closest('[data-copyurl]')) copyText(publicUrl(f), 'Link kopiert');
        if(e.target.closest('[data-copytest]')) copyTestUrl(f);
        if(e.target.closest('[data-pcopy]')) copyText(el.querySelector('#pubcode').value, adv==='html'?'HTML kopiert – als index.html speichern':'Kopiert');
      });
    }});
  return m;
}

var qrLoading = null;
function drawQR(url, boxSel, dlSel, size){
  var box = $(boxSel || '#qrbox'); if(!box) return; size = size || 200;
  if(!url){ box.innerHTML = '<span>Link eingeben</span>'; return; }
  if(!qrLoading) qrLoading = loadScript('https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js');
  qrLoading.then(function(){
    if(!box.isConnected) return;
    box.innerHTML = ''; new window.QRCode(box, {text:url, width:size * 2, height:size * 2, colorDark:'#1c2e3d', colorLight:'#ffffff', correctLevel:window.QRCode.CorrectLevel.M});
    var dl = $(dlSel || '#qrdl'); if(!dl) return;
    var inFrame = false; try{ inFrame = window.self !== window.top; }catch(e){ inFrame = true; }
    setTimeout(function(){ var c = box.querySelector('canvas'); if(!c) return; dl.innerHTML = inFrame ? '<p class="hint">Rechtsklick auf den Code → „Bild speichern unter …“</p>' : '<a class="btn sm" download="qr-'+esc(slug(String(url).split('/').pop() || 'funnel'))+'.png" href="'+c.toDataURL('image/png')+'">'+I('down',13)+'Als PNG speichern</a>'; }, 60);
  }, function(){ box.innerHTML = '<span>QR-Bibliothek konnte nicht geladen werden</span>'; });
}
/* ================= MEHRERE CODES PRO FUNNEL (Tische, Filialen, eigene Namen) =================
   Ein Funnel, viele QR-Codes/Links: Jeder Code hängt ?ref=<kurzform> an die Funnel-Adresse.
   Der Funnel speichert ref ohnehin mit jeder Anfrage (f.runtime.js → lead.utm). Die Kurzform bleibt
   beim Umbenennen gleich – gedruckte Codes funktionieren also weiter. */
function codesOf(f){ return (f && f.settings && f.settings.codes && f.settings.codes.items) || []; }
function codeUrl(f, c){ var u = publicUrl(f); return u + (u.indexOf('?') >= 0 ? '&' : '?') + 'ref=' + encodeURIComponent(c.ref); }
function leadRef(l){ return (l && l.utm && typeof l.utm.ref === 'string') ? l.utm.ref : ''; }
function refName(f, ref){ if(!ref) return ''; var c = codesOf(f).filter(function(x){ return x.ref === ref; })[0]; return c ? c.name : ref; }
function leadOrigin(l){ var r = leadRef(l); return r ? refName(getF(l.funnelId), r) : ''; }
function codesSave(f){ f.updatedAt = Date.now(); save(); }
function codesNextNo(f){ var mx = 0; codesOf(f).forEach(function(c){ var m = String(c.name).match(/(\d+)\s*$/); if(m) mx = Math.max(mx, +m[1]); }); return mx + 1; }
function makeCodes(o, existing){
  var used = {}; (existing || []).forEach(function(c){ used[c.ref] = 1; });
  var uniq = function(base){ base = (base || 'code').slice(0, 40); var r = base, n = 2; while(used[r]) r = base + '-' + n++; used[r] = 1; return r; };
  var out = [];
  if(o.kind === 'tisch'){
    var n = Math.floor(+o.n), st = Math.floor(+o.start), lb = String(o.label || 'Tisch').trim() || 'Tisch';
    if(!(st >= 0)) st = 1;
    if(!(n >= 1 && n <= 200)) return [];
    for(var i = 0; i < n; i++) out.push({id:uid(), name:lb + ' ' + (st + i), ref:uniq(slug(lb) + '-' + (st + i))});
  } else {
    String(o.names || '').split(/\n+/).map(function(x){ return x.trim(); }).filter(Boolean).slice(0, 200).forEach(function(nm){ out.push({id:uid(), name:nm, ref:uniq(slug(nm))}); });
  }
  return out;
}
function codesMakeLabel(ck){
  if(ck.kind === 'tisch'){ var n = Math.floor(+ck.n); return (n >= 1 && n <= 200 ? n : '…') + ' Codes anlegen'; }
  var k = String(ck.names || '').split(/\n+/).filter(function(x){ return x.trim(); }).length;
  return (k ? k + ' ' : '') + 'Codes anlegen';
}
function codesBody(f, ck){
  var items = codesOf(f), cs = f.settings.codes;
  if(!items.length){
    var kinds = [['tisch','Nummeriert','Tisch 1 bis 20, Zimmer, Kasse – ideal für Aufsteller.'],['filiale','Filialen & Standorte','Ein Code pro Standort: Köln, Bonn, Düsseldorf …'],['eigen','Eigene Namen','Frei benannt: Flyer, Messe, Schaufenster, Rechnung.']];
    var h = '<p class="hint" style="margin:0 0 12px">Ein Funnel, viele Codes. Jede Anfrage zeigt im Dashboard, über welchen Code sie kam – ohne den Funnel zu kopieren.</p>'
      + '<div class="modes">' + kinds.map(function(x){ return '<button class="mode'+(ck.kind===x[0]?' on':'')+'" data-ckind="'+x[0]+'"><b>'+x[1]+'</b><span>'+x[2]+'</span></button>'; }).join('') + '</div>';
    if(ck.kind === 'tisch') h += '<div class="row3" style="margin-top:12px"><div class="fld"><label>Bezeichnung</label><input class="inp" data-ck="label" value="'+esc(ck.label)+'" placeholder="Tisch"></div><div class="fld"><label>Anzahl</label><input class="inp" type="number" min="1" max="200" inputmode="numeric" data-ck="n" value="'+esc(ck.n)+'"></div><div class="fld"><label>Beginnt bei</label><input class="inp" type="number" min="0" inputmode="numeric" data-ck="start" value="'+esc(ck.start)+'"></div></div>';
    else h += '<div class="fld" style="margin-top:12px"><label>'+(ck.kind === 'filiale' ? 'Filialen' : 'Codes')+' – ein Name pro Zeile</label><textarea class="inp cdta" data-ck="names" rows="5" placeholder="'+(ck.kind === 'filiale' ? 'Köln Innenstadt&#10;Bonn&#10;Düsseldorf' : 'Flyer Herbst&#10;Messe Stand 12&#10;Schaufenster')+'">'+esc(ck.names)+'</textarea></div>';
    return h + '<div class="cdf end"><button class="btn pri" data-cmake>'+I('plus',14)+esc(codesMakeLabel(ck))+'</button></div>';
  }
  var kindName = {tisch:'Nummeriert', filiale:'Filialen & Standorte', eigen:'Eigene Namen'}[cs.kind] || 'Codes';
  return '<div class="cdh"><div><b>'+items.length+' Codes</b><span>'+esc(kindName)+'</span></div><span class="sp"></span>'
    + '<button class="btn sm" data-callcopy>'+I('copy',13)+'Alle Links kopieren</button><button class="btn sm pri" data-cprint>'+I('print',13)+'Alle drucken</button></div>'
    + '<div class="fld"><label>Überschrift auf dem Druckbogen</label><input class="inp" data-chead value="'+esc(cs.headline == null ? f.name : cs.headline)+'" placeholder="z. B. Wie war’s heute?"></div>'
    + '<div class="cdl">' + items.map(function(c){
        var u = codeUrl(f, c);
        return '<div class="cdr"><div class="cdq" data-cqr="'+esc(c.id)+'" aria-hidden="true"></div><div class="cdm"><input class="inp" data-cname="'+esc(c.id)+'" value="'+esc(c.name)+'" aria-label="Name des Codes"><span class="cdu" title="'+esc(u)+'">'+esc(u.replace(/^https?:\/\//, ''))+'</span></div>'
          + '<div class="cda"><button class="btn ghost sm ic" data-ccopy="'+esc(c.id)+'" title="Link kopieren" aria-label="Link kopieren">'+I('copy',14)+'</button><button class="btn ghost sm ic" data-cpng="'+esc(c.id)+'" title="QR-Code als PNG" aria-label="QR-Code als PNG speichern">'+I('down',14)+'</button><button class="btn ghost sm ic" data-cdel="'+esc(c.id)+'" title="Entfernen" aria-label="Code entfernen">'+I('trash',14)+'</button></div></div>';
      }).join('') + '</div>'
    + '<div class="cdf"><button class="btn sm" data-cadd>'+I('plus',13)+(cs.kind === 'tisch' ? esc(cs.label || 'Tisch') + ' ' + codesNextNo(f) + ' hinzufügen' : 'Code hinzufügen')+'</button><span class="sp"></span><button class="btn ghost sm" data-creset>Alle entfernen</button></div>'
    + '<p class="hint">Namen kannst du jederzeit ändern – gedruckte Codes bleiben gültig.'+(REMOTE ? '' : ' Im Demo-Modus sind die Links noch nicht erreichbar.')+'</p>';
}
/* QR-Code in ein Element zeichnen (gleiche Bibliothek wie drawQR) */
function qrInto(box, url, px){
  if(!qrLoading) qrLoading = loadScript('https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js');
  return qrLoading.then(function(){ box.innerHTML = ''; new window.QRCode(box, {text:url, width:px, height:px, colorDark:'#1c2e3d', colorLight:'#ffffff', correctLevel:window.QRCode.CorrectLevel.M}); return box.querySelector('canvas'); });
}
function drawCodeQRs(root, f){ codesOf(f).forEach(function(c){ var b = root.querySelector('[data-cqr="'+c.id+'"]'); if(b) qrInto(b, codeUrl(f, c), 112); }); }
function codeCanvas(f, c, px){ return qrInto(document.createElement('div'), codeUrl(f, c), px || 1024); }
function codePng(f, id){
  var c = codesOf(f).filter(function(x){ return x.id === id; })[0]; if(!c) return;
  codeCanvas(f, c, 1024).then(function(cv){ if(!cv) return; var a = document.createElement('a'); a.download = 'qr-' + slug(f.name) + '-' + c.ref + '.png'; a.href = cv.toDataURL('image/png'); document.body.appendChild(a); a.click(); a.remove(); }, function(){ toast('QR-Bibliothek konnte nicht geladen werden'); });
}
/* Druckbogen: vier Karten im A6-Format pro A4-Seite, mit Schnittkante – im Druckdialog „Als PDF sichern“ */
function printCodes(f){
  var items = codesOf(f), cs = f.settings.codes || {}, head = (cs.headline == null ? f.name : cs.headline) || '';
  var w = window.open('', '_blank'); if(!w){ toast('Bitte Pop-ups für TapTell erlauben, um den Druckbogen zu öffnen'); return; }
  w.document.write('<!doctype html><title>QR-Codes</title><p style="font:14px system-ui;padding:24px">Druckbogen wird erstellt …</p>');
  Promise.all(items.map(function(c){ return codeCanvas(f, c, 800).then(function(cv){ return cv ? cv.toDataURL('image/png') : ''; }); })).then(function(imgs){
    var cards = items.map(function(c, i){ return '<div class="card"><h1>'+esc(head)+'</h1><img src="'+imgs[i]+'" alt=""><p class="cta">Code scannen – dauert keine Minute</p><p class="nm">'+esc(c.name)+'</p></div>'; }).join('');
    var css = '@page{size:A4;margin:0}*{box-sizing:border-box}html,body{margin:0}body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Inter,Roboto,Arial,sans-serif;color:#0c0c14;-webkit-print-color-adjust:exact;print-color-adjust:exact}'
      + '.sheet{display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:148.5mm;width:210mm}'
      + '.card{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5mm;padding:10mm;text-align:center;outline:.2mm dashed #d4d4d8;outline-offset:-.1mm;break-inside:avoid}'
      + '.card h1{margin:0;font-size:7mm;line-height:1.15;font-weight:650;letter-spacing:-.02em;max-width:80mm}'
      + '.card img{width:62mm;height:62mm;image-rendering:pixelated}'
      + '.cta{margin:0;font-size:3.6mm;color:#52525b}.nm{margin:0;font-size:4.2mm;font-weight:600;padding:1.5mm 4mm;border-radius:99px;background:#f4f4f5}'
      + '@media screen{body{background:#e4e4e7;padding:24px}.sheet{margin:0 auto;background:#fff;box-shadow:0 10px 40px rgba(0,0,0,.15)}.bar{position:sticky;top:0;display:flex;gap:12px;align-items:center;justify-content:center;margin:-24px -24px 24px;padding:12px;background:#fff;box-shadow:0 1px 0 #e4e4e7;font-size:14px}.bar button{font:600 14px system-ui;height:36px;padding:0 16px;border-radius:8px;border:0;background:#0c0c14;color:#fff;cursor:pointer}.bar button:active{transform:scale(.97)}}'
      + '@media print{.bar{display:none}}';
    w.document.open();
    w.document.write('<!doctype html><html lang="de"><head><meta charset="utf-8"><title>QR-Codes – '+esc(f.name)+'</title><style>'+css+'</style></head><body><div class="bar">'+items.length+' Codes · 4 pro Seite (A6) · an den gestrichelten Linien schneiden<button onclick="print()">Drucken oder als PDF sichern</button></div><div class="sheet">'+cards+'</div></body></html>');
    w.document.close();
  }, function(){ w.close(); toast('QR-Bibliothek konnte nicht geladen werden'); });
}
/* Kontakte: Filter nach Herkunft */
function originSelect(){
  var ls = scopedLeads().filter(function(l){ return notFb(l) && (S.cf.funnel === 'all' || l.funnelId === S.cf.funnel); }), seen = {}, opts = [];
  if(S.cf.funnel !== 'all') codesOf(getF(S.cf.funnel)).forEach(function(c){ if(!seen[c.ref]){ seen[c.ref] = 1; opts.push([c.ref, c.name]); } });
  ls.forEach(function(l){ var r = leadRef(l); if(r && !seen[r]){ seen[r] = 1; opts.push([r, leadOrigin(l)]); } });
  if(!opts.length) return '';
  return '<select class="inp" style="width:180px;height:36px" id="ccode" aria-label="Herkunft"><option value="all">Alle Herkünfte</option>'+opts.map(function(o){ return '<option value="'+esc(o[0])+'"'+(S.cf.code===o[0]?' selected':'')+'>'+esc(o[1])+'</option>'; }).join('')+'</select>';
}
/* Analytics: Anfragen (und Aufrufe, wenn gemessen) pro Code */
function originHtml(f, ls){
  var codes = codesOf(f), counts = {}, last = {}, sum = {};
  ls.forEach(function(l){ var r = leadRef(l); if(!r) return; counts[r] = (counts[r] || 0) + 1; sum[r] = (sum[r] || 0) + (l.total || 0); if(!last[r] || l.createdAt > last[r]) last[r] = l.createdAt; });
  var refs = codes.map(function(c){ return c.ref; }); Object.keys(counts).forEach(function(r){ if(refs.indexOf(r) < 0) refs.push(r); });
  if(!refs.length) return '';
  var scans = insightsOf(f).codes, tot = ls.filter(function(l){ return leadRef(l); }).length, mx = 0;
  refs.forEach(function(r){ mx = Math.max(mx, counts[r] || 0); });
  refs.sort(function(a, b){ return (counts[b] || 0) - (counts[a] || 0); });
  return '<div class="card ins"><div class="ch"><h3>Nach Herkunft</h3><p>'+tot+' von '+ls.length+' Anfragen über Codes</p><span style="flex:1"></span>'+(isAdmin()?'<button class="btn sm" data-a="pubcodes" data-id="'+f.id+'">'+I('qr',13)+'Codes verwalten</button>':'')+'</div><div class="cb" style="padding:0">'
    + '<table class="t ex"><thead><tr><th>Code</th>'+(scans?'<th class="r">Aufrufe</th>':'')+'<th>Anfragen</th>'+(scans?'<th class="r">Quote</th>':'')+'<th class="r">Ø Wert</th><th class="r">Zuletzt</th></tr></thead><tbody>'
    + refs.map(function(r){ var n = counts[r] || 0, sc = scans ? (+scans[r] || 0) : 0, pc = mx ? Math.round(n / mx * 100) : 0;
        return '<tr data-a="origin" data-id="'+f.id+'" data-ref="'+esc(r)+'"><td><span class="nm">'+esc(refName(f, r))+'</span>'+(codes.some(function(c){ return c.ref === r; }) ? '' : ' <span class="tag">nicht in der Liste</span>')+'</td>'+(scans?'<td class="r">'+fmtNum(sc)+'</td>':'')+'<td><div class="xq n"><i style="width:'+pc+'%"></i></div><span class="xqv">'+n+'</span></td>'+(scans?'<td class="r">'+(sc ? Math.round(n / sc * 100) + ' %' : '–')+'</td>':'')+'<td class="r">'+(n && sum[r] ? FP.money(sum[r] / n) : '–')+'</td><td class="r sub">'+(last[r] ? fmtRel(last[r]) : '–')+'</td></tr>';
      }).join('')
    + '</tbody></table></div></div>';
}
function slug(s){ return String(s).toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''); }

/* ================= AUTOMATIONEN (E-Mails, Regeln, Webhooks, Domain) ================= */
function auto(f){ f.settings.automation = f.settings.automation || {}; var a = f.settings.automation; a.notify = a.notify || {enabled:false, to:'', lists:[], subject:'Neue Anfrage: {{funnel}}', body:'Es ist eine neue Anfrage über „{{funnel}}“ eingegangen.'}; a.confirm = a.confirm || {enabled:false, subject:'Danke für deine Anfrage, {{vorname|}}', body:'Wir haben deine Anfrage erhalten und melden uns in Kürze bei dir.', replyTo:''}; a.rules = a.rules || []; a.webhooks = a.webhooks || []; return a; }
function lists(){ db.lists = db.lists || []; return db.lists; }
function genSecret(){ var a = new Uint8Array(24); (window.crypto || window.msCrypto).getRandomValues(a); return 'whsec_' + Array.prototype.map.call(a, function(b){ return ('0'+b.toString(16)).slice(-2); }).join(''); }
function splitMails(s){ return String(s||'').split(/[\s,;]+/).map(function(x){ return x.trim(); }).filter(function(x){ return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(x); }); }
function autoSummary(f){
  var a = auto(f), n = splitMails(a.notify.to).length + (a.notify.lists||[]).reduce(function(s, id){ var l = lists().filter(function(x){ return x.id === id; })[0]; return s + (l ? l.emails.length : 0); }, 0);
  return [
    ['mail', 'E-Mail an Betrieb', a.notify.enabled ? (n ? n + ' Empfänger' : 'aktiv – Empfänger fehlen') : 'aus', a.notify.enabled && n],
    ['send', 'Bestätigung an Interessent', a.confirm.enabled ? (+a.confirm.delay ? 'aktiv · nach '+(+a.confirm.delay >= 60 ? (+a.confirm.delay/60)+' Std.' : (+a.confirm.delay)+' Min.') : 'aktiv') : 'aus', a.confirm.enabled],
    ['branch', 'Regeln', a.rules.length ? a.rules.length + ' aktiv' : 'keine', a.rules.length],
    ['zap', 'Webhooks', a.webhooks.filter(function(h){ return h.url && h.active !== false; }).length ? a.webhooks.filter(function(h){ return h.url && h.active !== false; }).length + ' aktiv' : 'keine', a.webhooks.length],
    ['globe', 'Eigene Domain', (f.settings.domain && f.settings.domain.hostname) ? f.settings.domain.hostname : 'keine', f.settings.domain && f.settings.domain.status === 'active']
  ];
}
/* ================= E-MAIL-EDITOR (formatierbar, Emojis, Platzhalter) =================
   Gespeichert wird bereinigtes HTML mit {{platzhalter}} (Positivliste: p, br, b/strong, i/em, u, a, ul/ol/li, h2/h3, hr).
   mailRender() macht daraus E-Mail-taugliches HTML mit Inline-Styles – identisch in der Edge Function. */
var MAIL_EMOJI = ['😊','🙌','🎉','✅','👍','🙏','👋','⭐','💚','❤️','🔥','🚀','✨','💡','👉','📞','📧','💬','📅','⏰','📍','🏠','🛠️','🪵','🌿','☀️','💶','📝','🤝','📎','🎁','🏆'];
function mailVars(f){
  var out = [{key:'vorname', label:'Vorname'},{key:'name', label:'Name'},{key:'email', label:'E-Mail'},{key:'telefon', label:'Telefon'},{key:'funnel', label:'Funnel-Name'},{key:'total', label:'Preis'},{key:'datum', label:'Datum'},{key:'link', label:'Link zum Dashboard'}];
  FP.vars(f).forEach(function(v){ if(v.type !== 'calc' && !out.some(function(x){ return x.key === v.key; })) out.push({key:v.key, label:v.label}); });
  return out;
}
function mailSanitize(html){
  var box = document.createElement('div'); box.innerHTML = html || '';
  var ok = {P:1, BR:1, B:1, STRONG:1, I:1, EM:1, U:1, A:1, UL:1, OL:1, LI:1, H2:1, H3:1, HR:1};
  (function walk(n){ Array.prototype.slice.call(n.childNodes).forEach(function(c){
    if(c.nodeType === 3) return;
    if(c.nodeType !== 1){ c.remove(); return; }
    walk(c);
    var tag = c.tagName;
    if(tag === 'DIV'){ var pp = document.createElement('p'); while(c.firstChild) pp.appendChild(c.firstChild); c.replaceWith(pp); return; }
    if(!ok[tag]){ while(c.firstChild) c.parentNode.insertBefore(c.firstChild, c); c.remove(); return; }
    Array.prototype.slice.call(c.attributes).forEach(function(at){ if(!(tag === 'A' && (at.name === 'href' || at.name === 'data-btn'))) c.removeAttribute(at.name); });
    if(tag === 'A' && !/^(https?:|mailto:|tel:|\{\{)/i.test(c.getAttribute('href') || '')) c.removeAttribute('href');
  }); })(box);
  return box.innerHTML.replace(/<p><br><\/p>$/,'').trim();
}
/* {{schluessel}} im Text als nicht editierbaren Chip anzeigen */
function mailToEditor(html, f){
  var labels = {}; mailVars(f).forEach(function(v){ labels[v.key] = v.label; });
  var box = document.createElement('div'); box.innerHTML = html || '';
  var re = /\{\{\s*([\w.-]+)\s*(?:\|([^}]*))?\}\}/g;
  (function walk(n){ Array.prototype.slice.call(n.childNodes).forEach(function(c){
    if(c.nodeType === 1){ walk(c); return; }
    if(c.nodeType !== 3 || !re.test(c.nodeValue)) return; re.lastIndex = 0;
    var frag = document.createDocumentFragment(), txt = c.nodeValue, last = 0, m;
    while((m = re.exec(txt))){ frag.appendChild(document.createTextNode(txt.slice(last, m.index))); var sp = document.createElement('span'); sp.className = 'rv'; sp.contentEditable = 'false'; sp.setAttribute('data-v', m[1] + (m[2] != null ? '|' + m[2] : '')); sp.textContent = labels[m[1]] || m[1]; frag.appendChild(sp); last = m.index + m[0].length; }
    frag.appendChild(document.createTextNode(txt.slice(last))); c.replaceWith(frag);
  }); })(box);
  return box.innerHTML;
}
function mailFromEditor(ed){
  var box = ed.cloneNode(true);
  box.querySelectorAll('span.rv').forEach(function(sp){ sp.replaceWith(document.createTextNode('{{' + sp.getAttribute('data-v') + '}}')); });
  return mailSanitize(box.innerHTML);
}
function mailTextFromHtml(html){
  var box = document.createElement('div'); box.innerHTML = html;
  box.querySelectorAll('p,div,h2,h3,li').forEach(function(block){
    if(block.childNodes.length === 1 && block.firstChild.nodeName === 'BR') block.firstChild.remove();
    block.appendChild(document.createTextNode('\n'));
  });
  box.querySelectorAll('br').forEach(function(br){ br.replaceWith(document.createTextNode('\n')); });
  return box.textContent.replace(/\n$/, '');
}
function insertMailChip(ed, range, variable){
  ed.focus();
  if(!range || !ed.contains(range.commonAncestorContainer)){
    range = document.createRange();
    var lastLine = ed.lastElementChild;
    var end = lastLine && lastLine === ed.lastChild && lastLine.matches('p,div,h2,h3,li') ? lastLine : ed;
    range.selectNodeContents(end);
    range.collapse(false);
    if(end.lastChild && end.lastChild.nodeName === 'BR') range.setStartBefore(end.lastChild);
    range.collapse(true);
  }
  var chip = document.createElement('span');
  chip.className = 'rv'; chip.contentEditable = 'false';
  chip.setAttribute('data-v',variable.key); chip.textContent = variable.label;
  range.deleteContents(); range.insertNode(chip);
  range.setStartAfter(chip); range.collapse(true);
  restoreSel(range);
}
function plainToMail(t){ return t ? '<p>' + esc(t).replace(/\n{2,}/g, '</p><p>').replace(/\n/g, '<br>') + '</p>' : ''; }
function rte(path, html, f){
  var b = function(cmd, ic, title, extra){ return '<button type="button" class="rtb'+(extra||'')+'" data-rc="'+cmd+'" title="'+title+'" tabindex="-1">'+ic+'</button>'; };
  return '<div class="rte" data-rte="'+path+'"><div class="rte-tb">'
    + b('bold','<b>B</b>','Fett (⌘B)') + b('italic','<i>I</i>','Kursiv (⌘I)') + b('underline','<u>U</u>','Unterstrichen') + '<span class="rsep"></span>'
    + b('h2','<b>Ü</b>','Überschrift') + b('ul',I('list',14),'Liste') + b('ol','1.','Nummerierte Liste') + '<span class="rsep"></span>'
    + b('link',I('link',14),'Link') + b('btn',I('pointer',14),'Button einfügen') + b('hr',I('minus',14),'Trennlinie') + '<span class="rsep"></span>'
    + b('emoji','😊','Emoji', ' emo') + b('var',I('user',13)+'<span>Platzhalter</span>','Eingabe des Interessenten einfügen', ' var')
    + '</div><div class="rte-ed" contenteditable="true" spellcheck="true">'+mailToEditor(html, f)+'</div></div>';
}
function saveSel(ed){ var sl = window.getSelection(); if(!sl || !sl.rangeCount) return null; var rg = sl.getRangeAt(0); return ed && !ed.contains(rg.commonAncestorContainer) ? null : rg.cloneRange(); }
function restoreSel(rg){ if(!rg) return; var sl = window.getSelection(); sl.removeAllRanges(); sl.addRange(rg); }
/* Emoji-Auswahl: wächst aus dem Knopf, schließt bei Klick daneben oder Esc */
function emojiPop(btn, fn){
  var old = document.querySelector('.emopop'); if(old){ old.remove(); if(old._for === btn) return; }
  var p = document.createElement('div'); p.className = 'emopop'; p._for = btn;
  p.innerHTML = MAIL_EMOJI.map(function(e){ return '<button type="button" data-em="'+e+'">'+e+'</button>'; }).join('');
  document.body.appendChild(p);
  var r = btn.getBoundingClientRect(), w = p.offsetWidth, x = Math.min(Math.max(8, r.left), innerWidth - w - 8), up = r.bottom + p.offsetHeight + 12 > innerHeight;
  p.style.left = x + 'px'; p.style.top = (up ? r.top - p.offsetHeight - 6 : r.bottom + 6) + 'px';
  p.style.transformOrigin = (r.left + r.width/2 - x) + 'px ' + (up ? '100%' : '0');
  var close = function(){ p.remove(); document.removeEventListener('mousedown', out, true); document.removeEventListener('keydown', esc_); };
  var out = function(e){ if(!p.contains(e.target) && e.target !== btn && !btn.contains(e.target)) close(); };
  var esc_ = function(e){ if(e.key === 'Escape') close(); };
  p.addEventListener('mousedown', function(e){ e.preventDefault(); });
  p.addEventListener('click', function(e){ var b = e.target.closest('[data-em]'); if(b){ fn(b.getAttribute('data-em')); close(); } });
  setTimeout(function(){ document.addEventListener('mousedown', out, true); document.addEventListener('keydown', esc_); }, 0);
}
function btnBox(cb){
  modal({title:'Button einfügen', sub:'Erscheint in der Mail als farbiger Button in deiner Funnel-Farbe.', body:'<div class="fld"><label>Beschriftung</label><input class="inp" id="bbl" placeholder="Zu unserer Website"></div><div class="fld"><label>Ziel-Adresse</label><input class="inp" id="bbu" placeholder="https://… , mailto:… oder tel:…"></div>',
    foot:'<button class="btn" data-close>Abbrechen</button><button class="btn pri" data-bbok>Einfügen</button>',
    onOpen:function(el, close){ setTimeout(function(){ el.querySelector('#bbl').focus(); }, 30); el.querySelector('[data-bbok]').onclick = function(){ var l = el.querySelector('#bbl').value.trim(), u = el.querySelector('#bbu').value.trim(); if(!l || !u) return toast('Bitte Beschriftung und Adresse eingeben'); if(!/^(https?:|mailto:|tel:)/i.test(u)) u = 'https://' + u; close(); cb(l, u); }; }});
}
function emailPreview(f, kind){
  var c = auto(f)[kind], lead = TTMail.sampleLead(f), vars = TTMail.varsFor(lead,f,location.origin);
  var subject = TTMail.renderText(c.subject,vars);
  var message = TTMail.automationMessage({config:c, vars:vars, kind:kind, fields:lead.data.fields, funnel:f, origin:location.origin, subject:subject});
  var html = message.html ?? '<pre style="white-space:pre-wrap;overflow-wrap:anywhere;font:inherit"><span>'+esc(message.text)+'</span></pre>';
  return {subject:subject, html:html};
}
function autoModal(f, tab){
  tab = tab || 'notify';
  var a = auto(f);
  var fld = function(label, inner, hint){ return '<div class="fld"><label>'+label+'</label>'+inner+(hint?'<div class="hint">'+hint+'</div>':'')+'</div>'; };
  var flds = function(label, inner){ return '<div class="fld"><div class="flh"><label>'+label+'</label><span style="display:flex;gap:4px"><button class="varbtn" data-subj-emoji title="Emoji einfügen">😊</button><button class="varbtn" data-a="insVar">'+I('user',12)+'Variable</button></span></div>'+inner+'</div>'; };
  var tgl = function(k, on, label){ return '<label class="tgl"><span>'+label+'</span><input type="checkbox" data-au="'+k+'" data-bool'+(on?' checked':'')+'><span class="sw"></span></label>'; };
  function messageEditor(kind){
    var c = a[kind], plain = c.format === 'plain';
    var format = fld('E-Mail-Format', '<select class="inp" data-au="'+kind+'.format"><option value="html"'+(plain?'':' selected')+'>Formatiert</option><option value="plain"'+(plain?' selected':'')+'>Klartext</option></select>');
    if(!plain) return format + fld('Nachricht', rte(kind, c.html ?? plainToMail(c.body), f));
    return format + '<div class="fld"><div class="flh"><label for="plain-mail-'+kind+'">Nachricht</label><button type="button" class="varbtn" data-mail-var>Platzhalter</button></div>'
      + '<textarea class="inp" rows="8" id="plain-mail-'+kind+'" data-au="'+kind+'.plainBody">'+esc((c.plainBody ?? c.body ?? '').replace(/^\n/,'\n\n'))+'</textarea></div>';
  }
  function layoutControls(kind){
    var c = a[kind];
    function textOption(key,label,fallback){
      return fld(label,'<input class="inp" data-au="'+kind+'.'+key+'" value="'+esc(c[key] ?? fallback)+'">','Zum Ausblenden leer lassen.');
    }
    var ruleSubject = kind === 'notify' && a.rules.length ? tgl('notify.ruleSubject', c.ruleSubject !== false, 'Passende Regeln im Betreff nennen') : '';
    if(c.format === 'plain') return ruleSubject;
    return tgl(kind+'.fields', c.fields !== false, 'Antworten anhängen')
      + tgl(kind+'.total', c.total ?? (c.fields !== false), 'Gesamtpreis anhängen')
      + ruleSubject
      + tgl(kind+'.customLayout', !!c.customLayout, 'Eigenes HTML-Layout verwenden')
      + (!c.customLayout ? tgl(kind+'.showLogo',c.showLogo !== false,'Funnel-Logo anzeigen')
        + textOption('headingText','Überschrift','{{betreff}}')
        + textOption('footerText','Fußzeile',kind === 'confirm' ? '{{funnel}}' : 'Gesendet mit TapTell')
        + (kind === 'notify' ? textOption('buttonText','Dashboard-Button','Im Dashboard öffnen') : '') : '')
      + (c.customLayout ? fld('HTML der gesamten E-Mail', '<textarea class="inp" rows="8" data-au="'+kind+'.layoutHtml">'+esc(c.layoutHtml ?? '{{nachricht_html}}')+'</textarea>',
        'Eigene Texte, Links, Bilder und Inline-CSS. Verfügbar sind deine Variablen sowie {{betreff}}, {{nachricht_html}}, {{antworten_html}} und {{preis_html}}. Nur eingefügte Bausteine erscheinen.') : '');
  }
  var listChips = function(sel, path){ return lists().length ? '<div class="chips-l">'+lists().map(function(l){ var on = (sel||[]).indexOf(l.id) >= 0; return '<button class="chip'+(on?' on':'')+'" data-a="auList" data-path="'+path+'" data-id="'+l.id+'">'+esc(l.name)+' <span style="opacity:.6">('+l.emails.length+')</span></button>'; }).join('')+'</div>' : '<div class="hint" style="margin:0">Noch keine Listen. Lege sie unter <b>Einstellungen → Empfängerlisten</b> an.</div>'; };
  var demoNote = REMOTE ? '' : '<div class="callout" style="margin-bottom:14px">'+I('info')+'<div><b>Demo-Modus:</b> Du kannst alles einrichten und als Vorschau ansehen. Echt versendet wird, sobald TapTell mit Supabase verbunden ist.</div></div>';
  var body = function(){
    var h = '<div class="tabs2">'+[['notify','E-Mail an Betrieb'],['confirm','Bestätigung'],['rules','Regeln'],['hooks','Webhooks'],['domain','Domain']].map(function(x){ return '<button class="'+(tab===x[0]?'on':'')+'" data-at="'+x[0]+'">'+x[1]+'</button>'; }).join('')+'</div>' + demoNote;
    if(tab === 'notify'){
      h += '<div class="au2"><div>' + tgl('notify.enabled', a.notify.enabled, isFbF(f) ? 'Bei jedem neuen Feedback eine E-Mail senden' : 'Bei jeder neuen Anfrage eine E-Mail senden')
        + critHtml(f, a)
        + fld('Empfänger', '<input class="inp" data-au="notify.to" value="'+esc(a.notify.to||'')+'" placeholder="info@firma.de, vertrieb@firma.de">', 'Mehrere Adressen mit Komma trennen.')
        + fld('Empfängerlisten', listChips(a.notify.lists, 'notify.lists'))
        + flds('Betreff', '<input class="inp" data-au="notify.subject" value="'+esc(a.notify.subject||'')+'">')
        + messageEditor('notify')
        + layoutControls('notify')
        + '<div style="display:flex;gap:8px"><button class="btn sm" data-a="auTest" data-k="email">'+I('send',13)+'Testmail an mich</button></div></div>'
        + '<div class="au-prev"><div class="au-subj">'+I('mail',13)+'<span>'+esc(emailPreview(f,'notify').subject)+'</span></div><iframe sandbox="" title="Vorschau" data-prev="notify"></iframe></div></div>';
    } else if(tab === 'confirm'){
      var dl = String(+a.confirm.delay || 0);
      h += '<div class="au2"><div>' + tgl('confirm.enabled', a.confirm.enabled, 'Interessent erhält eine Bestätigung')
        + fld('Senden', '<select class="inp" data-au="confirm.delay">'+[['0','Sofort nach dem Absenden'],['5','Nach 5 Minuten'],['10','Nach 10 Minuten'],['30','Nach 30 Minuten'],['60','Nach 1 Stunde']].map(function(o){ return '<option value="'+o[0]+'"'+(dl===o[0]?' selected':'')+'>'+o[1]+'</option>'; }).join('')+'</select>', 'Mit kurzer Pause wirkt die Antwort persönlicher. Die Testmail kommt immer sofort.')
        + flds('Betreff', '<input class="inp" data-au="confirm.subject" value="'+esc(a.confirm.subject||'')+'">')
        + messageEditor('confirm')
        + layoutControls('confirm')
        + fld('Antworten gehen an', '<input class="inp" data-au="confirm.replyTo" value="'+esc(a.confirm.replyTo||'')+'" placeholder="info@firma.de">', 'Wenn der Interessent auf die Mail antwortet.')
        + '<div class="hint">Wird nur verschickt, wenn im Funnel ein E-Mail-Feld ausgefüllt wurde.</div>'
        + '<div style="display:flex;gap:8px;margin-top:10px"><button class="btn sm" data-a="auTest" data-k="confirm">'+I('send',13)+'Testmail an mich</button></div></div>'
        + '<div class="au-prev"><div class="au-subj">'+I('mail',13)+'<span>'+esc(emailPreview(f,'confirm').subject)+'</span></div><iframe sandbox="" title="Vorschau" data-prev="confirm"></iframe></div></div>';
    } else if(tab === 'rules'){
      var vars = FP.vars(f).filter(function(x){ return x.key !== 'total_exakt' && x.key !== 'total'; }).concat([{key:'total', label:'Gesamtpreis (€)'}]);
      h += '<p class="hint" style="margin:0 0 12px">Zusätzliche Empfänger, wenn eine Bedingung zutrifft – z. B. <b>Sofort-Alarm</b> an den Chef bei schlechter Bewertung oder an die Verkaufsleitung ab einem bestimmten Preis. Der Betreff erhält dann einen Hinweis.</p>'
        + (a.rules.length ? '' : '<div class="emptyp" style="padding:18px">'+I('branch',18)+'<div>Noch keine Regeln.</div></div>')
        + a.rules.map(function(r, i){ return '<div class="rule"><div class="rule-r"><span class="rl">Wenn</span><select class="inp" data-ar="'+i+'" data-rk="field">'+vars.map(function(x){ return '<option value="'+esc(x.key)+'"'+(r.field===x.key?' selected':'')+'>'+esc(x.label)+'</option>'; }).join('')+'</select>'
          + '<select class="inp" data-ar="'+i+'" data-rk="op" style="width:150px">'+[['lte','kleiner/gleich'],['gte','größer/gleich'],['eq','ist gleich'],['contains','enthält'],['any','ausgefüllt']].map(function(o){ return '<option value="'+o[0]+'"'+(r.op===o[0]?' selected':'')+'>'+o[1]+'</option>'; }).join('')+'</select>'
          + (r.op !== 'any' ? '<input class="inp" data-ar="'+i+'" data-rk="value" value="'+esc(r.value||'')+'" placeholder="Wert" style="width:110px">' : '') + '<button class="ibtn" data-a="auRuleDel" data-i="'+i+'" title="Regel löschen">'+I('trash')+'</button></div>'
          + '<div class="rule-r"><span class="rl">dann an</span><input class="inp" data-ar="'+i+'" data-rk="to" value="'+esc(r.to||'')+'" placeholder="chef@firma.de"><select class="inp" data-ar="'+i+'" data-rk="list" style="width:190px"><option value="">+ Liste (optional)</option>'+lists().map(function(l){ return '<option value="'+l.id+'"'+((r.lists||[])[0]===l.id?' selected':'')+'>'+esc(l.name)+'</option>'; }).join('')+'</select></div>'
          + '<div class="rule-r"><span class="rl">Hinweis</span><input class="inp" data-ar="'+i+'" data-rk="label" value="'+esc(r.label||'')+'" placeholder="z. B. Schlechte Bewertung"></div></div>'; }).join('')
        + '<button class="btn sm" data-a="auRuleAdd">'+I('plus',13)+'Regel hinzufügen</button>';
    } else if(tab === 'hooks'){
      h += '<p class="hint" style="margin:0 0 12px">Jede neue Anfrage wird als JSON an diese Adressen gesendet – z. B. an Make, Zapier, n8n oder dein CRM. Mit Signatur, 3 Zustellversuchen und Protokoll.</p>'
        + (a.webhooks.length ? '' : '<div class="emptyp" style="padding:18px">'+I('zap',18)+'<div>Noch keine Webhooks.</div></div>')
        + a.webhooks.map(function(w, i){ return '<div class="rule"><div class="rule-r"><input class="inp" data-aw="'+i+'" data-wk="name" value="'+esc(w.name||'')+'" placeholder="Name, z. B. Make – CRM" style="width:180px"><input class="inp" data-aw="'+i+'" data-wk="url" value="'+esc(w.url||'')+'" placeholder="https://hook.eu1.make.com/…"><label class="tgl" style="margin:0;flex:none"><input type="checkbox" data-aw="'+i+'" data-wk="active" data-bool'+(w.active!==false?' checked':'')+'><span class="sw"></span></label><button class="ibtn" data-a="auHookDel" data-i="'+i+'" title="Webhook löschen">'+I('trash')+'</button></div>'
          + '<div class="rule-r"><span class="rl">Signatur</span><code class="sec">'+esc(w.secret ? w.secret.slice(0,10)+'••••••••'+w.secret.slice(-4) : '–')+'</code><button class="btn ghost sm" data-a="auSecCopy" data-i="'+i+'">'+I('copy',13)+'Kopieren</button><button class="btn ghost sm" data-a="auSecNew" data-i="'+i+'">'+I('refresh',13)+'Neu</button><span style="flex:1"></span><button class="btn sm" data-a="auTest" data-k="webhook" data-i="'+i+'"'+(w.url?'':' disabled')+'>'+I('play',13)+'Testen</button></div></div>'; }).join('')
        + '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm" data-a="auHookAdd">'+I('plus',13)+'Webhook hinzufügen</button><button class="btn ghost sm" data-a="auLog">'+I('list',13)+'Zustell-Protokoll</button></div>'
        + '<details class="advx"><summary>'+I('code',13)+'Signatur prüfen (für Entwickler)</summary><pre class="code" style="font-size:var(--fs-12);white-space:pre-wrap">Header:  X-TapTell-Signature: t=&lt;timestamp&gt;,v1=&lt;hmac&gt;\nPrüfung: hmac_sha256(secret, t + "." + rohe_body) == v1\nEvent:   X-TapTell-Event: lead.created</pre></details>';
    } else {
      var d = f.settings.domain || {}, tgt = 'cname.vercel-dns.com';
      h += '<p class="hint" style="margin:0 0 12px">Zeige den Funnel unter einer eigenen Adresse, z. B. <b>konfigurator.firma.de</b>. Nach dem Verbinden muss beim Domain-Anbieter ein DNS-Eintrag gesetzt werden – TapTell prüft ihn und das SSL-Zertifikat wird automatisch ausgestellt.</p>';
      if(!d.hostname) h += '<div class="fld"><label>Domain</label><div style="display:flex;gap:8px"><input class="inp" id="audom" placeholder="konfigurator.firma.de"><button class="btn pri sm" data-a="auDomAdd">Verbinden</button></div><div class="hint">Am besten eine Subdomain verwenden, damit die Firmen-Website unverändert bleibt.</div></div>';
      else h += '<div class="dombox"><div class="domh"><b>'+esc(d.hostname)+'</b><span class="pill '+(d.status==='active'?'live':'draft')+'">'+(d.status==='active'?'Aktiv':'Wartet auf DNS')+'</span></div>'
        + '<table class="dnst"><tr><th>Typ</th><th>Name</th><th>Ziel</th></tr><tr><td>CNAME</td><td><code>'+esc(d.hostname.split('.').slice(0,-2).join('.') || '@')+'</code></td><td><code>'+esc(d.target || tgt)+'</code> <button class="ibtn" data-a="auDnsCopy" title="Ziel kopieren">'+I('copy',12)+'</button></td></tr></table>'
        + (d.note ? '<div class="hint">'+esc(d.note)+'</div>' : '<div class="hint">Diesen Eintrag beim Domain-Anbieter des Kunden setzen (z. B. IONOS, Strato, All-Inkl). Änderungen brauchen meist wenige Minuten, selten bis zu 24 Stunden.</div>')
        + '<div style="display:flex;gap:8px;margin-top:10px"><button class="btn sm" data-a="auDomCheck">'+I('refresh',13)+'Jetzt prüfen</button><button class="btn ghost sm danger" data-a="auDomDel">Entfernen</button></div></div>';
    }
    return h;
  };
  var m = modal({title:'Automationen', sub:'„'+f.name+'“ – was nach einer neuen Anfrage passiert.', size:'wide au-modal', body:'<div id="aub">'+body()+'</div>', foot:'<span class="hint" style="margin:0 auto 0 0">Änderungen werden automatisch gespeichert.</span><button class="btn pri" data-close>Fertig</button>',
    onOpen:function(el){
      var rerender = function(keepFocus){ var act = document.activeElement, sel = act && (act.getAttribute('data-au') || act.getAttribute('data-ar') || act.getAttribute('data-aw')) ? act : null, key = sel ? ['data-au','data-ar','data-aw','data-rk','data-wk'].map(function(k){ return sel.getAttribute(k); }).join('|') : null, pos = sel && sel.selectionStart;
        el.querySelector('#aub').innerHTML = body(); paint();
        if(key){ var n = Array.prototype.filter.call(el.querySelectorAll('input,textarea,select'), function(x){ return ['data-au','data-ar','data-aw','data-rk','data-wk'].map(function(k){ return x.getAttribute(k); }).join('|') === key; })[0]; if(n){ n.focus(); try{ n.setSelectionRange(pos, pos); }catch(e){} } } };
      var paint = function(){ var fr = el.querySelector('iframe[data-prev]'); if(fr){ fr.srcdoc = emailPreview(f, fr.getAttribute('data-prev')).html; } var s = el.querySelector('.au-subj span'); if(s) s.textContent = emailPreview(f, tab === 'confirm' ? 'confirm' : 'notify').subject; };
      var setPath = function(path, val){ var p = path.split('.'), o = a; for(var i=0;i<p.length-1;i++) o = o[p[i]]; o[p[p.length-1]] = val; };
      var changed = function(full){ touch(); if(S.view === 'editor') renderRight(); if(full) rerender(); else paint(); };
      paint();
      /* Editor: speichern, Werkzeugleiste, Emojis, Platzhalter */
      var rteSave = function(ed){ var k = ed.closest('[data-rte]').getAttribute('data-rte'); a[k].html = mailFromEditor(ed); a[k].body = ed.innerText.trim(); changed(false); };
      var caret = new WeakMap();
      function rememberCaret(e){
        var ed = e.target.closest && e.target.closest('.rte-ed');
        if(ed){ var r = saveSel(ed); if(r) caret.set(ed,r); }
      }
      ['keyup','pointerup','input','focusout'].forEach(function(type){ el.addEventListener(type,rememberCaret); });
      el.addEventListener('focusin', function(e){ if(e.target.classList && e.target.classList.contains('rte-ed')){ try{ document.execCommand('defaultParagraphSeparator', false, 'p'); }catch(x){} } });
      el.addEventListener('mousedown', function(e){ if(e.target.closest('.rtb,[data-mail-var]') || e.target.closest('.emopop')) e.preventDefault(); });
      el.addEventListener('keydown', function(e){ if(e.target.classList && e.target.classList.contains('rte-ed') && (e.metaKey || e.ctrlKey) && /^[biu]$/i.test(e.key)){ setTimeout(function(){ rteSave(e.target); }, 0); } });
      el.addEventListener('click', function(e){
        var plainVar = e.target.closest('[data-mail-var]');
        if(plainVar){
          e.stopPropagation();
          var field = plainVar.closest('.fld').querySelector('textarea');
          var start = field.selectionStart, end = field.selectionEnd;
          dropdown(plainVar, mailVars(f).map(function(v,i){ return {k:String(i), ic:'user', l:v.label, fn:function(){
            field.focus(); field.setRangeText('{{'+v.key+'}}',start,end,'end');
            field.dispatchEvent(new Event('input',{bubbles:true}));
          }}; }));
          return;
        }
        var sj = e.target.closest('[data-subj-emoji]');
        if(sj){ e.stopPropagation(); var inp = sj.closest('.fld').querySelector('input.inp'); emojiPop(sj, function(em){ var st = inp.selectionStart != null ? inp.selectionStart : inp.value.length; inp.value = inp.value.slice(0, st) + em + inp.value.slice(inp.selectionEnd != null ? inp.selectionEnd : st); inp.focus(); inp.setSelectionRange(st + em.length, st + em.length); inp.dispatchEvent(new Event('input', {bubbles:true})); }); return; }
        var rb = e.target.closest('[data-rc]'); if(!rb) return;
        e.stopPropagation(); /* sonst schließt der Dokument-Klick das Platzhalter-Menü sofort wieder */
        var ed = rb.closest('[data-rte]').querySelector('.rte-ed'), c = rb.getAttribute('data-rc'), r = saveSel(ed) || caret.get(ed);
        ed.focus(); restoreSel(r);
        var ins = function(htm){ ed.focus(); restoreSel(r); document.execCommand('insertHTML', false, htm); rteSave(ed); };
        if(c === 'bold' || c === 'italic' || c === 'underline') document.execCommand(c);
        else if(c === 'h2'){ var blk = String(document.queryCommandValue('formatBlock') || ''); document.execCommand('formatBlock', false, /h2/i.test(blk) ? 'p' : 'h2'); }
        else if(c === 'ul') document.execCommand('insertUnorderedList');
        else if(c === 'ol') document.execCommand('insertOrderedList');
        else if(c === 'hr') document.execCommand('insertHTML', false, '<hr><p><br></p>');
        else if(c === 'link'){ var txt = r ? r.toString() : ''; promptBox('Link einfügen', 'Adresse (https://, mailto: oder tel:)', 'https://', function(u){ u = String(u||'').trim(); if(!u || u === 'https://') return; if(!/^(https?:|mailto:|tel:)/i.test(u)) u = 'https://' + u; if(txt){ ed.focus(); restoreSel(r); document.execCommand('createLink', false, u); rteSave(ed); } else ins('<a href="'+esc(u)+'">'+esc(u.replace(/^(https?:\/\/|mailto:|tel:)/,''))+'</a>&nbsp;'); }); return; }
        else if(c === 'btn'){ btnBox(function(label, url){ ins('<p><a data-btn="1" href="'+esc(url)+'">'+esc(label)+'</a></p><p><br></p>'); }); return; }
        else if(c === 'emoji'){ emojiPop(rb, function(em){ ed.focus(); restoreSel(r); document.execCommand('insertText', false, em); r = saveSel(ed); rteSave(ed); }); return; }
        else if(c === 'var'){
          dropdown(rb, mailVars(f).map(function(v,i){ return {k:String(i), ic:'user', l:v.label, fn:function(){
            insertMailChip(ed,r,v); caret.set(ed,saveSel(ed)); rteSave(ed);
          }}; }));
          return;
        }
        rteSave(ed);
      });
      el.addEventListener('input', function(e){
        var t = e.target;
        if(t.classList && t.classList.contains('rte-ed')){ rteSave(t); return; }
        if(t.hasAttribute('data-crit')){ if(!!critRule(f, a) !== t.checked){ critSet(f, a, t.checked); changed(true); } return; }
        if(t.hasAttribute('data-au')){
          var path = t.getAttribute('data-au');
          if(path.endsWith('.fields') && a[tab].total == null) a[tab].total = a[tab].fields !== false;
          if(path.endsWith('.format') && t.value === 'plain' && a[tab].plainBody == null){
            a[tab].plainBody = a[tab].html != null ? mailTextFromHtml(a[tab].html) : (a[tab].body || '');
          }
          setPath(path, t.hasAttribute('data-bool') ? t.checked : t.value);
          changed(path.endsWith('.customLayout') || path.endsWith('.format'));
        }
        else if(t.hasAttribute('data-ar')){ var r = a.rules[+t.getAttribute('data-ar')], rk = t.getAttribute('data-rk'); if(rk === 'list') r.lists = t.value ? [t.value] : []; else r[rk] = t.value; changed(rk === 'op'); }
        else if(t.hasAttribute('data-aw')){ var w = a.webhooks[+t.getAttribute('data-aw')], wk = t.getAttribute('data-wk'); w[wk] = t.hasAttribute('data-bool') ? t.checked : t.value.trim(); changed(false); if(wk === 'url'){ var tb = t.closest('.rule').querySelector('[data-a="auTest"]'); if(tb) tb.disabled = !w.url; } }
      });
      el.addEventListener('change', function(e){ var t = e.target; if(t.tagName === 'SELECT' || t.type === 'checkbox') t.dispatchEvent(new Event('input', {bubbles:true})); });
      el.addEventListener('click', function(e){
        var at = e.target.closest('[data-at]'); if(at){ tab = at.getAttribute('data-at'); rerender(); return; }
        var b = e.target.closest('[data-a]'); if(!b || !el.contains(b)) return; var act = b.getAttribute('data-a'), i = +b.getAttribute('data-i');
        if(act === 'auList'){ e.stopPropagation(); var path = b.getAttribute('data-path'), id = b.getAttribute('data-id'), arr = (path === 'notify.lists' ? a.notify.lists : []) || []; var ix = arr.indexOf(id); if(ix >= 0) arr.splice(ix, 1); else arr.push(id); a.notify.lists = arr; changed(true); }
        else if(act === 'auRuleAdd'){ var v0 = FP.vars(f).filter(function(x){ return x.type === 'rating'; })[0]; a.rules.push({id:uid(), field:v0 ? v0.key : 'total', op:v0 ? 'lte' : 'gte', value:v0 ? '3' : '3000', to:'', lists:[], label:v0 ? 'Schlechte Bewertung' : 'Großer Auftrag'}); changed(true); }
        else if(act === 'auRuleDel'){ a.rules.splice(i, 1); changed(true); }
        else if(act === 'auHookAdd'){ a.webhooks.push({id:uid(), name:'', url:'', active:true, secret:genSecret(), events:['lead.created']}); changed(true); }
        else if(act === 'auHookDel'){ confirmBox('Webhook löschen?', 'Dieser Webhook erhält danach keine Anfragen mehr.', 'Löschen', function(){ a.webhooks.splice(i, 1); changed(true); }, true); }
        else if(act === 'auSecCopy'){ copyText(a.webhooks[i].secret, 'Signatur-Geheimnis kopiert'); }
        else if(act === 'auSecNew'){ confirmBox('Neues Geheimnis erzeugen?', 'Der Empfänger muss danach das neue Geheimnis zur Prüfung verwenden.', 'Erzeugen', function(){ a.webhooks[i].secret = genSecret(); changed(true); }); }
        else if(act === 'auTest'){ autoTest(f, b.getAttribute('data-k'), a.webhooks[i]); }
        else if(act === 'auLog'){ deliveryLog(f); }
        else if(act === 'auDomAdd'){ domainAdd(f, el.querySelector('#audom').value, rerender); }
        else if(act === 'auDomCheck'){ domainCheck(f, rerender); }
        else if(act === 'auDomDel'){ confirmBox('Domain entfernen?', 'Der Funnel ist danach nur noch unter seinem TapTell-Link erreichbar.', 'Entfernen', function(){ domainRemove(f, rerender); }, true); }
        else if(act === 'auDnsCopy'){ copyText((f.settings.domain||{}).target || 'cname.vercel-dns.com', 'DNS-Ziel kopiert'); }
      }, true);
    }});
  return m;
}
function autoTest(f, kind, hook){
  if(kind === 'meta'){
    var cm = (f.settings.automation && f.settings.automation.meta) || {};
    if(!REMOTE) return toast('Demo-Modus: Der Test an Meta geht erst mit Supabase.');
    if(!cm.testCode) return toast('Trag erst den Test-Code aus dem Events Manager ein.');
    toast('Sende Test-Event an Meta …');
    sb.functions.invoke('lead-notify', {body:{test:'meta', funnel_id:f.id, pixel:String(f.settings.pixel || ''), automation:auto(f)}}).then(function(r){
      var err = r.error || (r.data && r.data.error); if(err) return toast('Test fehlgeschlagen: ' + (err.message || err));
      var x = ((r.data && r.data.results) || [])[0];
      if(!x) return toast('Nichts gesendet. Prüfe Pixel-ID und Zugriffsschlüssel.');
      toast(x.status === 'ok' || x.status === 'test' ? 'Meta hat das Test-Event angenommen. Es erscheint gleich unter Ereignisse testen.' : 'Meta meldet: ' + (x.error || x.status));
    });
    return;
  }
  if(!REMOTE){
    if(kind === 'webhook'){ toast('Demo-Modus: Webhook-Test geht erst mit Supabase. Beispiel-Daten stehen unter Veröffentlichen → Erweitert.'); return; }
    var pv = emailPreview(f, kind === 'confirm' ? 'confirm' : 'notify');
    modal({title:'Test-E-Mail (Vorschau)', sub:'Im Demo-Modus wird nichts versendet – so käme die Mail an.', size:'mid', body:'<div class="au-subj">'+I('mail',13)+'<span>'+esc(pv.subject)+'</span></div><iframe sandbox="" class="au-big" title="Vorschau" srcdoc="'+esc(pv.html)+'"></iframe>', foot:'<button class="btn pri" data-close>Schließen</button>'});
    return;
  }
  toast(kind === 'webhook' ? 'Sende Test an Webhook …' : 'Sende Testmail …');
  sb.functions.invoke('lead-notify', {body:{test:kind, funnel_id:f.id, webhook_id:hook && hook.id, automation:auto(f)}}).then(function(r){
    var err = r.error || (r.data && r.data.error); if(err) return toast('Test fehlgeschlagen: ' + (err.message || err));
    var res = (r.data && r.data.results) || []; if(!res.length) return toast('Nichts gesendet – prüfe Empfänger bzw. URL.');
    var bad = res.filter(function(x){ return x.status !== 'ok' && x.status !== 'test'; });
    toast(bad.length ? 'Fehler: ' + (bad[0].error || bad[0].status) : (kind === 'webhook' ? 'Webhook antwortet ' + (res[0].http || 'OK') : 'Testmail verschickt an ' + res[0].target));
  });
}
function deliveryLog(f){
  var draw = function(rows){ return rows.length ? '<table class="t"><thead><tr><th>Zeit</th><th>Art</th><th>Ziel</th><th>Status</th></tr></thead><tbody>'+rows.map(function(r){ return '<tr><td>'+fmtDT(new Date(r.created_at).getTime())+'</td><td>'+(r.kind==='email'?'E-Mail':r.kind==='push'?'Push':/^Meta/.test(r.target)?'Meta':'Webhook')+'</td><td style="max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(r.target)+'</td><td><span class="pill '+(r.status==='ok'||r.status==='test'?'live':'draft')+'">'+(r.status==='ok'?'zugestellt':r.status==='test'?'Test':r.status==='skipped'?'übersprungen':'fehlgeschlagen')+(r.http_status?' · '+r.http_status:'')+'</span>'+(r.error?'<div class="sub">'+esc(r.error.slice(0,120))+'</div>':'')+(r.attempts>1?'<div class="sub">'+r.attempts+' Versuche</div>':'')+'</td></tr>'; }).join('')+'</tbody></table>' : '<div class="emptyp">'+I('list',18)+'<div>Noch keine Zustellungen.</div></div>'; };
  var m = modal({title:'Zustell-Protokoll', sub:'Die letzten 50 E-Mails und Webhooks von „'+f.name+'“.', size:'mid', body:'<div id="dlog">'+(REMOTE?'<div class="emptyp">Lädt …</div>':'<div class="emptyp">'+I('info',18)+'<div>Das Protokoll füllt sich, sobald TapTell mit Supabase verbunden ist.</div></div>')+'</div>', foot:'<button class="btn pri" data-close>Schließen</button>'});
  if(REMOTE) sb.from('deliveries').select('*').eq('funnel_id', f.id).order('created_at', {ascending:false}).limit(50).then(function(r){ var box = m.el.querySelector('#dlog'); if(box) box.innerHTML = r.error ? '<div class="emptyp">'+esc(r.error.message)+'</div>' : draw(r.data || []); });
}
function domainAdd(f, host, done){
  host = String(host||'').trim().toLowerCase().replace(/^https?:\/\//,'').replace(/\/.*$/,'');
  if(!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(host)) return toast('Bitte eine gültige Domain eingeben, z. B. konfigurator.firma.de');
  if(!REMOTE){ f.settings.domain = {hostname:host, status:'pending', target:'cname.vercel-dns.com'}; touch(); done(); return; }
  sb.functions.invoke('domain-manage', {body:{action:'add', hostname:host, funnel_id:f.id}}).then(function(r){ var err = r.error || (r.data && r.data.error); if(err) return toast(err.message || err); var d = r.data.domain; f.settings.domain = {id:d.id, hostname:d.hostname, status:d.status, target:((d.detail||{}).dns||{}).value}; touch(); done(); });
}
function domainCheck(f, done){
  var d = f.settings.domain || {};
  if(!REMOTE){ d.note = 'Demo-Modus: Die Prüfung läuft, sobald TapTell mit Supabase verbunden ist.'; touch(); done(); return; }
  toast('Prüfe DNS …');
  sb.functions.invoke('domain-manage', {body:{action:'verify', id:d.id}}).then(function(r){ var err = r.error || (r.data && r.data.error); if(err) return toast(err.message || err); d.status = r.data.status; d.note = r.data.note; touch(); done(); toast(d.status === 'active' ? 'Domain ist aktiv' : r.data.note); });
}
function domainRemove(f, done){
  var d = f.settings.domain || {};
  var fin = function(){ delete f.settings.domain; touch(); done(); };
  if(!REMOTE || !d.id) return fin();
  sb.functions.invoke('domain-manage', {body:{action:'remove', id:d.id}}).then(function(r){ var err = r.error || (r.data && r.data.error); if(err) return toast(err.message || err); fin(); });
}
/* Empfängerlisten in den Einstellungen */
function listsCard(){
  return '<div class="card"><div class="ch">'+I('users')+'<h3>Empfängerlisten</h3></div><div class="cb"><p class="hint" style="margin:0 0 12px">Gruppen von E-Mail-Adressen, die du in jedem Funnel für Benachrichtigungen und Regeln auswählen kannst – z. B. „Vertrieb Gehlen“ oder „Geschäftsführung“.</p>'
    + (lists().length ? lists().map(function(l, i){ return '<div class="rule"><div class="rule-r"><input class="inp" data-ll="'+i+'" data-lk="name" value="'+esc(l.name)+'" placeholder="Name der Liste" style="width:200px"><select class="inp" data-ll="'+i+'" data-lk="clientId" style="width:200px"><option value="">Alle Kunden</option>'+(db.clients||[]).map(function(c){ return '<option value="'+c.id+'"'+(l.clientId===c.id?' selected':'')+'>'+esc(c.name)+'</option>'; }).join('')+'</select><span style="flex:1"></span><button class="ibtn" data-a="listDel" data-i="'+i+'" title="Liste löschen">'+I('trash')+'</button></div><textarea class="inp" rows="2" data-ll="'+i+'" data-lk="emails" placeholder="a@firma.de, b@firma.de">'+esc(l.emails.join(', '))+'</textarea></div>'; }).join('') : '<div class="emptyp" style="padding:16px">'+I('users',18)+'<div>Noch keine Listen.</div></div>')
    + '<button class="btn sm" data-a="listAdd">'+I('plus',13)+'Liste anlegen</button></div></div>';
}
function listToRow(l){ return {id:l.id, client_id:l.clientId || null, name:l.name || 'Liste', emails:l.emails || []}; }
function rowToList(r){ return {id:r.id, clientId:r.client_id || '', name:r.name, emails:r.emails || []}; }
/* Kritik sofort melden: Kurzweg zu einer Regel „Bewertung kleiner/gleich 3 Sterne“ (bei anderen Skalen 60 %). Versand wie jede Regel über lead-notify */
function critBlock(f){ return FP.allBlocks(f).filter(function(b){ return b.type === 'rating'; })[0] || null; }
function critMax(b){ return Math.round(FP.rateMax(b.props) * .6); }
function critRule(f, a){ var b = critBlock(f), k = b && FP.keyOf(b); return (b && (a.rules || []).filter(function(r){ return r.field === k && r.op === 'lte'; })[0]) || null; }
function critSet(f, a, on){
  var b = critBlock(f), r = critRule(f, a); if(!b) return;
  if(!on){ if(r) a.rules.splice(a.rules.indexOf(r), 1); return; }
  var c = f.clientId && clientById(f.clientId); if(!r) a.rules.push({id:uid(), field:FP.keyOf(b), op:'lte', value:String(critMax(b)), to:a.notify.to || (c && c.contact) || '', lists:[], label:'Kritische Bewertung'});
}
function critHtml(f, a){
  var b = critBlock(f); if(!b) return '';
  var r = critRule(f, a), mx = FP.rateMax(b.props), n = r ? r.value : critMax(b), unit = mx === 5 ? 'Sternen' : 'Punkten';
  return '<div class="critb"><label class="tgl"><span>Kritik sofort melden <small>Mail bei 1 bis '+esc(n)+' '+unit+'</small></span><input type="checkbox" data-crit'+(r ? ' checked' : '')+'><span class="sw"></span></label>'
    + (r ? '<input class="inp" aria-label="Empfänger bei Kritik" data-ar="'+a.rules.indexOf(r)+'" data-rk="to" value="'+esc(r.to || '')+'" placeholder="chef@firma.de">' : '')+'</div>';
}
/* ================= TENANTS, AUTH & REMOTE ================= */
var TT_LOGO = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAeAAAABgCAYAAADFE6H5AAA4v0lEQVR42u29eXhdV3U2/q6197mSPGRyPEmyncHFiWzJCWpIYl/5JoRAgAAFqpaZMKQJSWj5gAd+5Ssoain9KG2/QlsgQxOG8BFygQKlEMjEteQMTS+JJUdJwDHY1mA7k53YlnTP3mv9/jjn2rLjIbq6suVkv89zH0fR1T7n7L3Pfte8qHFZ2z+BcDIAxcsNpApYA5av9D+8+kF0dDA6O2WyrwpAG5rbrgXRYoI4KNG4RlAVstaq94X+3q4by2NOqbltbzfI5/3C5uxFQvYywDko8dG6HYUaItqmoF0Kv50VQ1AaUDJPzMvs3FosFuMXrFMuZ1Ao+CrObXmdqKG5rYPInH605+UIvGMCWAv1Pf29XV96kXuVAOiCZdm/UbanHMtzpIBnYzPk4x9v6u3Ot7e3m3w+7yt/rZK/b2he9Xo25t3iXYkAs8/ZwNaKuq6B3u7rj9CZdoTQwUCnNDavfBeZ6PXqnAPt3RfluVbvru/v7VpdPoOm8hNZEN5L1p4MffnxL6AgNnDO/ReAB9HXR5h8UpL5zW2vZOYOYoJqZecKMUO9u2Rhc/YHm3q7t085Et62jdKjdClb8x4VTW/xKPEAAErlHFWGqkBFY5Ds2lqatq2xObtOob1QflBK/MDQbwpPoVBwe198AKjaQUYgtLM1TUd7Xo7UO+ad6wLwpfEIKspoZ2uWHNNzpAqOLLx3WwHkN2zYwAAqJoXy3zPpWRzZd6vKnn1dvp4xBhr7DIDrJ/1MO6IoPwtnjTHv8arAfs/OkYWo6wKwes8ZNMUJ+Dn17kSovtRPggNBoGACxUfylWTgGhCpOBdjrPQ6nkEEnq092Tt5H4AvI5ezewljSh2/JXjnVb2HVvasVdRGdA/9gZgIEYhOIKITiOkVIH6beg+qlacbW1Z1Q/WnMbmfbO3p3JYOwUBHlYhYd+oUmZdJlnyS51PdVcFfH/NzpECszkUgDFd5YkfVOa/iYwDRmF94AQyIdr9k9xRjWLzzKt6PPT/Lc63g0rHyKBYKAyZTNo29zDRgAhFDlI7Itsnn/bwzz19E0D9RFQJRVPmcKyUyk/4Zcrl/m4rkO2aOTbK7yEy581EVClV1yWSCyBDRLCJ+ixLeEjl8oXH5qh+AcFP/w6sfBDoBtBsgLxOzOBBP4XmpLgURGaACE7KCwcf4HCkkWWflqs9qMq8C2scEncyVyEvXraHKKWftuy/2zjUdO7JEAI6QT5QAwFj7QbbRdIj4iQk8xCoibExTwzP+rXtM3AHjtkwDSMiQyAIgVVXxzqtznphmM5srodrd0LLqlvnN2VYgn/qFO8L7ExAQMAENOODIHPT5vCxanjvBq/+gimBfx03FkmDZpHoNgO8jn5cw1dXy0SaStaqqulhAlDHGvJtE2xtbsl+V0ujnBx/rfBrIWaAS6wMJoAJAgMmU2IkOI+gpJjcAJH0+kkkae6rvpGSdiTS8VgGBgI+O9svI570T/RNjo0ZJDnSuwtlqVJwwcXb+8uyKobXda1LzqA+TXnUy1nTdMmyij6GGX9/Q0nbVQE/h7tSSNE6C0enEESd/O4n8q7JHTjvwFiICmcm8ASa2gBudVn3RghlEU91cWkNsQRrXhFcpIBDwUdJ+0doaaUmuUiUFVVFsVwgZY42TjwJYAzQFSXvyidiTMUuguL2hJfvJgZ7ur6TpHokf+ZDaZqq5EX3UO38SifeToQErkQV0J4E+zDZ6m7jYpSb2PcxMbFi9/Keqvw6kdaTqJyUPicmIYst+czDBxyMS7/5Wle4nQzUkIlM215FKFqyPAkCxWHThVQoIBHzk1F8G8n7hSN3rNLLL1TutakAJkRHvoURvrm/JvmKwp/M3lWlkAeMgYqviBSBrTPTlxpZsfX9n5/83hoQPi4G1q+85Ejfb0Nx2HojepqB9WV6hRAQhPDrQ2/Vfx6T7Xvjuwb6uu3HMRaUFBAQCPqKnhWe92hBUE2I0VT2JVLyxUZ2IuwLAJ9DeTsjnw6xP7pIyABUfezbRpxta2migs/PT5Vzvwx+0HYz2ycvRXLRtW7RxzpyYHhuqOczmqUF7u8Hzz1vMnDl52lm+SauYR52qwTI9DTw0mEBu7RFBPq9BKA4IBIwjXrnFLzh7xR+qN68R7ycnnYKIRTxU8J76My76wmA+//SUrI71koyiJhYXO2OjT9U3r3x+MJ///IvLye4UTKKMdHJrK28sFDyas3pYjSyf98jlCLfffkzFDhCxIJ/3aG/HVK94FBCAkIZ0hJFqOOLNVWyMhapMXqyleGPMHGRGLtsT+BVwxHzD4p03xv7Ngua2t6BQcCElLCAg4MVowB6qftIqYVVH4zt0KOdEx52UFIEORr5T5i7JnULw7SJOqxL5fIhwVlVVUrpyfuulXxvK54dfUlpwNQKEkgpYY/N/q6gJa1I+kfD1RefkHtiYz28LVoiAgIDDEfDxbK2ZjFRAVUDFVyXdYHIyJdQQR9DSSGZStN88xEbuw2wyM8TFfpKr+bCqCBuzmOLtbwZw67FQjPxFP5y1ZqJ7sZzyqqqAqku1V64OGROr955tNM+Nxv8I4N2phSkQcEBAwIEJWElv8i6eDSWprlagCqI6KP6IiOrSI5AqSjdQ/z/k6NdKmoFWU1tVIZbIWfktgHKgRLXKTkpj02tPUhq+TMVrVQpvvCiaIQX0GnR03JZ2QTmWtbBk3kR3+9jdBqp8jxIwG9BGJZoDxWxjo0hVoSKAikuFI5p4RLoTJn5X41nZ6/sf7i68lISggICAKhPwQE/3pyZr8NlNuRk1Vi4kQp1qBbWmVYXYGIh+p7+3659xJJozVKvsZD4vMCPvYGMb1Fek/VYgsJBR8UpkVjb++K62fuBYJwAlEAn02YF13R+oxoCzlqyYWVdnz/AuPgugNxHhQrbRDPEOgHpgolYKVZCBev0rAIVUqAum6ICAgAMGYXFa07aaHwN0MPHI9Opo1VoDdDCamjJVvs/ys1O1C28sXnxJDUivAKRS7ZcqPP+FiAGPjwIAml4ShTkIaI0muNYEAE8/fu/z/Q+vfnCgt/uGgd6uNwu01fv4SwodJbZm4r7mshCEC+uXrTofgISAuICAgIMRsKT5eVX+dArbSKoV4QJ0CmbPnpT7rKp2khy2OlK78/XE3KLe6/ijzUmhGmvipxy/GVS8KvEbFjZlmxIz9EuhacBpE11r3budOhi5nAVAgz3dvxno6f4UWM9V8V1pPISfaMAYG2uY9bJwxAQEBIQ0pCOF29KGCISrU8VXx++XNqRKnwNwP3FS/XC8BGCMqfMWHxmbDhVQNu13SpqnmwpH7Wbg4TVrzQ5+rff+uxMm4TQvG6qvO7G19fjUBRDWICAgIBAwJq/pggFBG5pXngc2OfF+vE0XlIhZxT1HM+IvE/BdIgJ0nCROZJLoc3r3grNX1KeVmQIB4GB+/7xHe7vZuLEwMhDtfr/3vsDGmgnkbTNUlYxZNLNUd07Iyw4ICAgEjCPlsOSPMHM07tzqJOgMBPyg//77hxXmJ+Ld02AebzoLqYg3xp4oMb0PgAYCwOFKBXq0txsUizF7/yFReR7MlQdPqXoiUgEuAgBs2xYEoICAgEDAk4KOJPVoYXP2NBD9kXg//sIbielSvNANADDQW+iH4gfMTOPWxgikIgqmD89uys0IWvCLJ+HNj9z7hIpcx2xoYtXLiBQ4GwBQuCDUAQ4ICAgEPCnoa6fUWXs5G3NckmA6HsJTT2ygovcOrlv9ANI63WLpGyLix19Fi1jFq2F7eg3LWxJNLhfKI76opgEgjXGDOLcLqRO+EjNIyt2nn7T4kuPSYL/wvgUEBAQCxiT0/G1sOu8kBb1XxGtS9nCc6lLSH/1mAIJcDgB48KHVD6jIfcSGkjxVjD/oiHENWlsj4IKgBR8WSfGSwce6fwPgYUqs/1KR9qsKIqqfOX34pDCvAQEBgYAxKcFXySmdybzDWNMAEUnb1eFFBwKRYRHXb4h+CAAoFDza2wmAMOjf03hqqsCkrcR83vzR6Rck5BJ8wS9iQdN51m6q3AtMUFUinhYDJyD1UwQEBAQEAq6y9tva2hqx1ytUFePWflWVmUGKWzeuLWxPO+lo6rdFlNn9HyKun5JgrPGmJCkRgVmvSbglLNjh+TedOsa61GBQaZ64ggBWzEt+DOlgAQEBgYCrrv1udXVvJGOaNWn6yxXUEI5jyzcBGFuTWtHebjYUiztUcSuxwbi7QhEZ8V4JeEPDsmxLQuodYd0PhXLEMvHTqErFcQ3zHRAQEAgY1Y+clUTRpGsq8q+qemKjUL1jy0OrH31B3eC0abvxuNl7V6qopaGqsLGWiD+SkHrQxF4ccUoIWgsICAgEPEXVXwMADc0rzyMgp+J1/Npv2ptWccNYjXoMw3uggzf1dT9Kil9yogX7SnzBSviTxuWvbkiFhrD2h40j55A6FBAQEAh4iqq/mnTs4avYWJvmjNI4y06yiHsUM9wvxmrUL+gtDKg3uFErayZPEBFjzElA/IHUtB204INhzhwFAPJyfHWaREp4zwICAgIBV3nudO7y3ClaaeENhRIxVOn/9d9///Ce4KsDm7kJ5vg7VPzjZAyNOzWGiFREVfHh05L6xCEl6bAdMeiMCXWmSiwbMBnZkvzYFFoSBgQEBAJGFUpfAVCr/ipjzEykxZfHl5/Lxnv3fG2m5lv7BV+98Lu5nBkq/nS3At8kqqhEIqt4YWMWlUrT2kN5ysMW41BAz02j2its+gBS1RglPJv8r84wt1WEqhIAxoYN1W6nWo1PQEAg4MnrT9sp81+ROxmK9yZpv+Ns5K4qaVbRTzcU79yEjo5DpxgVCpLmxnzbe/8s0bjrQyf+ZlUocCVyORu04AMKVgx06mmtKxcS4dy0oFkl70lq3ZB+Yn5mDCkHVIuAiUcBCIrFuPptSif8CQg4LGyYAlSWepTPe5Px7yQTzVMfy/jrPoOTw51vTJSjw0YmC9rbzUA+39/QnP0Zmejd6mMHkB1XeUovwoZf2fC0vnYA+Bna203aLi8AAHK/YhTgRkv0TmOjE8TFDkS2EvUMTCBg46be7u1B0Kk+jOrCBUtXnC6RZY6dTIGgPVWJyNWW4qHimk1hhQICAU9S4Y3FixfXjJBeCZW05v64TmdPbI2K+/VAT/c9yeGcP/wBkqYkkcENKv5dAJkKPJtKREzkrwLws0OYvfGytAgVCm7WkhX1RPSxpKQomcpbMZAqqCd1Idi0B3FANfzzKoDBjQoLEkCNnQqNpkFWYWLuB7AgLFNAMEFXX/1lADo8bf6lbKImFS8AKiBCAgE3jvHFvggiTEzG/cebNSJSrCglCcTivYD5NfVnrjobgKTmbwTTc4K6GnMDGzNv/A019m/GoKSKXwII3ZAmlfamzEfS1zisdUAg4MlBoqmS4hqtzK+nIDbi4qdcZPIHTT06RDAWCgVHwM2oNCVJVZhNDVm5OqwnCLmcTZswSGPzqq8zmzeId74iC8Ne/y+pd09Nr+EHkv/VGSwNAQEBgYAn4Ps1AFC/tG0FCKu0EhNlUvkKILptqFh46qCpRzhoMJYHAGeQF++frKg+dLk8JVH73OW5U9DZqS+j8pRJ5GwuZ9NnVhQKrrHpvMUNzW0/J8NXiEyIfPdUNxPQz39TyRoHBAQg+IAD9kVTkp5CRq9iE7H4eLwHtYLIqHfeqN5UoXlT0d5utuTzTzY0t93KbD6qLlYQjVMLFs82Os5K/EEAnwP6pjYBN8FgaftESoZqKqhoSroCFDBn2blzI4o+BPDHjOXZE9R89wg4KkJE7hvhpZlMqIdOIcGGSKDK43cLBQQCDsBhfYSdnbJg6YrTRelt4t3401NUha014t09m3q7i2lAV8Uvq0C/Sd5dVVF9aAKJeJDistNaW/9xQzG/4wV1qKeSo68vX0JfFUbK5ezcZ2WBFV0JgxwJ3so2mqXiIc75iQRd7Rdgd9/AiZnV6OhgdHaGA3lSoo6tIZpaweVEDO9GTwyrExAIuKpI0oTE8BXG2DpxcSWHdRIuTfSNlAxMRZGx+bygAzzU2V2sb84WjLEX6rjNpsRQ8cTRgpFReieArwM5A0ypSF1KjAZ6fGNL9p+RxLtW0PCCBNCTFZiHZ/xpBJpP1k4nIig80rXkiZPv3ntW5s+jUHCYMyc0dJgkiLguAJtJKZoagiMpSBhKT4XVCQgEXFUiyPv6My6aRRh9n4oHxi96CzGzOr8xph0/ArDHn1uZRtjOQB5MuAHAqys0ZxMgYNIrmpqaburrK8RTL91EAdAMNvYvqlA5CUkhEoWKE1UIiEyViBdQ9Wwj4138nwO93T8DOhj5oP1OSg0OYhLxfz3Y231nmI4AhCAsvNR7/oIzo+9iY+eqiB/33KkqsYGSfntrT8+utJOSTrQNYozn/lO9+z3IjD8YC8QqXojNWTuiWReX/ctTUttxsZvgx6s4ryqSMDFxWmCDqlUYEcws3u0gbz4eCm8ciU2BWqDdoLU1mjolKDtCKcqAQMBVL7xxySU1qnSlqmraQhDjDb7y3o0q8O0kCncbTfBlJ7S2Rlt7enYD+C4zpyreuO9MQQQV/fg4U6KOtHPNTvBjUhM9TwI5KgBPzKSi1/T3FdYnQltnyAed1C1BCuQ9TjttCpWg7AylKAMCAVdZ+9XhwV2XsuEmFRl/z1+oZ2MB1R8N9nT/BoCkvt+JvexJDVyVGvqaOLcbxOPXqolYxashyjW0ZM8d2+c44MWKMOrZZqx496WBdd23AKG8Z0BAAIIPuAraryIpNnkNQArV8ab8AApOiBt3z12eO8WSRkbUVScRw7MfRklZuw2b14p3Ok7/NEHVkY0sufgqAA+EtnnjJd/I+jj+2kBv96cS4SWQb0BAQCDgKpSdzPv6ZavOTwtvoKKAHSJW9Qqiv4vUf0GVqGontDHJ4EQ1aVcmriRvNXFr09vntrRdu7Wn83epdSSY0g7OvQIFOMpY7+KvDvR2XZ3MWT7MWUBAAIIJesL8uydU6aNsDENVJuSxIjqJiGcl/1btcyIxn0xEMycQ00UQ8Wzt9Ej18tT0HoKIDq71OiJmMoZ9PNo50NN19Z6qWqHiVUBAQCDgKsxNPu/rm1csAfDW1LTLE82DUdXEjF3Fz54xMcGIFvFQwgcWNmdPTH2YgYT3MzcDANvIiugAvPzRQO+aa8s9hAP5BgQEBAKuTvAVpU1tLjfG1qaH70QJiSb5M6G9oCLemGieEN4DICkUErCXeI01ScS4u6nk+Q8393b9OPH5BvINCAgIBFxV7XfeWdnZAL1XKvX94hjM61CBKq5avPiSmrRQCL08e9yph6oDEbFNiFfE/4QEuc1ruz70ZF9hy5iAq0C+AQEBgYCrglyOASDy9G5j7BykEUovh/2g4oWNPWN42u43otz+8GXRUFYFqg6qHkREbA1bawE8qyK3QvSC/p6ut2zuXd21t9hCiHYOCAhAiIKuaupRoeDntlw8XTF8JSDjTzs69gkJpHINgB8mXYOmwl1VpcOM7h/9nUbHAWSIiFhVISrPqvgeVvyIoT/Z1Nu9Ya/A2k5AKC8ZEBAQCBiTUngjn/cZ2f1G2GiJitMJt6c7tuQPo+KVmC+sX7bq/MF1q+9D+9EvLMHGmiqY2Me44hUqAlE/oqrbIbJeiR6E0P3e0H9v7Vn9e4zthIU+SjTefHhHAgICAgFPivbblFeg3QhtuYoTjUkAvLyCkVSFjDGk/hoA9yGfP3raOBGp6rD37iflZlIVtnVgKJ6B0nMgegaQZ1QwBGv6p+0a3rB+/X8/94K9kAhjGkpKBgQEBAI+EtpvZ94vaBrMKptVKg4vL+13TGEO7wHg7ac0X/jXv++95/E01UaOeNcbEKnqMwO93e+Y/I5X7UmN7sTsLqGcZEBAQCDgIwwxdI1hJnHiQRVrv3pMB26pemOjmti5PwPwiXI/5KPXDjJngYJUGHGc2JzRQWjvI2zbljzLnDmKfJPuTSPKexTC/g8ICAgEfISR9G6dv+z8M0D0ZvV+ooU3aAoFVVFF5TPFg4D3zm05/4tbe/JP7iWyo4E5OoHSmOk9d2pw4QYEBCCkIU0xtCcaHpP5sDG2TpOyk1TZYU9IyUKP8mciggCpiGdjZ2fIvBtJr+CwXwICAgKCBoyq9/yds+zVcwnxe1V8JT1/AagSG4L6j6vwnU6phkiOWgCPqmfD5hYmXqIqUoHARQpRUfzZokW5r23M50ePrhYcEBAQEAj4JZl6FFH8TrZmjjjnK6h8JUSG1MvGmOqu39p7x66p8Gj1LW03EvOX1HsZdx9jIlbvxRh7hszwbwHwvdQX68KmCQgICAgEXBXtd37rpdMQb79CVSvTflWVDLOqfGdrzx270NoaoVj0QMfRearcrxiFgjDF3/UO/5uYj08bNlAllaLE4CPoQB6dFwhCpFJAQEBAIOBqab/WPXcp2JyhUoGmCCiI2YsbFeFvAyAUL/VAUYDOo/NcBQgA7l97/0BjS/ZHTPYykdiByFbQK1iZeFXD91euGkDnr0LT+YCAgACEIKwJo6kpKbyhcjVAgFbg31QVNoagevvQusLjQAdNieINSUcnIuWbVL2vOKpbVYiJyPDVY/skBwQEBAQEAq6UoAw6O3VB89YVTJxV8VIRSZW7CAE3JtHCfVMjBSktJLG5d+69IvprYmZApZKUJPFeFXrpwqZsUzpuEN4CAgICAgFXSlBNCkAV8hdg5gp9pJ6IWbx/TKPhu8s+5SllYkfeE+E6ogo1fICgKsZEtWLoirH9kgMCAgICEHzAGG/hDXTqoqWrznSEN6DiwhsKYgbB3zxULO5GLmdRmEJRwqkw4CP+MWL/eWKel+Y4cwWFORSEP52z7NwvbMvnt6VjhDrJAUcFKmSQy1k8/7xBLndsCIRJj209IsGlx8LclMu+VreALSOXswAscrkpvRdexgTcRwDEs7/SmEyduAoClAAF2Ih3z/lIbx2zoaZWe8H2djOUzz/V2JK9ldh+TF1ciamdVMWzieZmFO8D8KU0gC0wQQCOTsly/xwKaxyAkBb3Ag6i0VQRcC/DvJadx8qz25dt6hHysvCMtvkCemei2VWg/ap6ttaKuB8PFddsmgpt+w6sBSfPLOBvwbtr0hznCsztRCqiClwxa8mKrz+dz+8MhTkCjsb7q6qAoX9saM4+BQJV6Fo54hD1fzG07r7HAKUJdfc6lKVKBVB9Q0Nz9hdTdW6I4NlY4+L43wfXrbkNHR2MzokFrhLBqndQ1b9qaM5+YIo+e3ruqhjQX9mXc+qRRHgPWzNbXFxJ4Q2Akt65Cn/zGKKbgsh7dHTwYGdfT0Pz0D1s7MXqKyo2wqpe2NjTayN9C4BbpqzQEfBS1/HAbF9JRMdYjxM6KfmvaydLcCVVBTPVE9v6KTwRYBOBY98NAOirSuBq8uyGlxLx0qm+f73Kv9iXa+GNRYtytR7+chUBKnmLVT0Zy+LdgwO9DavLWvWUfeq+pKE8UfYmIlysE5PglJiuBtq/m/TLDVpwwNHwATtRPbb2HTO5I8NvquriqRyf4QBYMIarvy9EVL1OWeZNzkthw/HLLwo6lzMA1B/n38rG/oEmjW+5QpMHEfBNIO/L407Z506Cseg4Z37qvd9AbCpLSUKi9YP4VfXNQxcAkNCkIeAoydIMInMsfVSVjpiiMZXnAkj+VeVJye6Z8nsBBqrER4jxq9HVB1WMQoSCrlaoVniPQszsnd/qR4dvGzvulLZ5tLdzX19hJ0D/j5gJWmHHJlVhIiaia8akcx07e+DlaK+lY3Be6ah3E5usDmVHYl2n+IcmOh8vib3ARybgacIfVK3wBqANy1ddSMznq4im0tj47kfTrkek3x/6TfGp8rhT/hhOzMUA41sibhe4gmdPJGsr4hXA6xcsX7kU6JR0Dqb+Hni5Bh3qMTivWpV9M9U+R2pdp/hHJzofL4m98PIyHd52myThwHI1MZULb1RiezbinDNKNx1j5CAAzMDDq38L1Z8xW4Kqr7Q8pTGmxit9LPBbQEBAQGVSxOShtTWqH635QwZnQOMPuSeQCsOq0/WDj3RtrlawT/3SthUcaQRfYRqAUVLByEBP9wPH6povWLJivtTaJSxwivH7pZK18YbAu/vXdv33Qa6jC89om+9r6IxKrwOjpF5HB3rXPBBM0eNeZ53b0naqBU5l9bHC0P7vFju3afMj9z4xFQPp5je3vZLZH89iK9s7UxDDJf/Q04/f+/xE17WhOdeo8EsMpDR2XY+dzUkqpJF6/HYcZzsB0AVLV5wu1i6s+EzBVClDqb3hmAoICAgICHjJacAAkpKPE83xykt1pfNq3FOTTomORxNa+2pEL+cVhy4lV4XrHPNzfXTXub2dD56jXu13q9q16l9qNcerNt+HWdeX9HxU6eyaEs8eEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQgKkbBR0QEICxkb3t7ZREr5a7SHUw2vsorde9X0Rou0H7nipm8oJxysiPiRQ/dFWyQ4914M5W6T0fMOJ9398d9toHjGinQ9YTL8/Locbee2/7zsvBxirP6+HnBoec0/zhIvTLa3vYSP595yD/ggjhMVHP+61R+d4Ofg0qd4A79NZsNwePSu5I7+0Q47/YuTzUer/Y+XzBeh7sGToY6Dxc2cs0qnrs/Ox3nYM+z2HHP8yzBgQEHGNC8UGJiILQjiqlKY6rSuDByirSi5u7QwktHVzF9aAqjEPjTyWrSsVFOsQ4dARb2ZpqXi9owAEBR7Ay1cKWtlORyZwuLt7R//DqBwGgvmXV2ZajWdbQgxuKd+5IDxoBgMazVp3DiI4fldITW3u6flceZ97Z5y+KfNSi0DlC9Dx5eWxgXXfPolyu1m3X85Nub4AKMwAiIoEXsbaGYhkZHOy99/FUW/Dzzj5/UQbTF7vS6PDgI6++f4wGQgC0vnnFkpqamQvieMej/WvvHxh7fwvPyjbB1tRj9+jgqbPNb554RlYokwG8qiS1xvde25CSbN30cHffmLNHFzXl5mkGy5z3SsxSvnc4UmsN1U53/+O3HVcanrZrpaoyMfvyd8izmJoMw/nfbVxb+P3ClrZTwZnTvZQEVG5JRwookWfxNSc8OFT86e6Gluy5hs1Mr+oBr4CSaBTDuU1DfWs2jSEPAYAFLSuzpLbWc/n7SUM9IbtlaF3hsYMtesOybIuJameL37W1v+e+dQchKEFTU6bBnPhKgjlNjcTG0xObert+jb3V+xbYiJd473burQrXwUCnNDSvPI85c5wnt3Pw4a57999zp7W+5vjR0vCZA71r7sdhKo8hw5uGioWnxlSmIgA6f1nuDEMa9feu7t3/d7OWrJg5rdacr5DpyUgGpN6Royc29XX3jXlOBaAnnvaa42fM9Ocq4mkoV7LypDBMKn7oUPfZeNaqc0RlGStmqNAGkvi+/r77nykLMo3Lt7Rm7O7HNxSLOwCgYenK5Rmq2fK7dXdvG9PEYR/+W9icPUEML07fx+Q9bc62quV6jcXAMKnHKCx+O/Dw6t/uU5FsWbZFlZ49QDUvAqCzm3IzajN6vqqfse+TGED0aRvOxYCAIyI5M/J5L6qXR2z/0vtSH4ClaRfxf+HIrCyN7P5lU1P7m/r64IE8JV2n9Rum1jbZ4fjzAD4LgOpbVn7CiP1LjuxJAMEAEHJoaF71PfcU/52tM3dDMykB+6SrARnAAmwz4OHSDwG8vakJpq+vQ62/6xsU4QITGcxvvmfVUC+60N5uWjds4GKxGBOZT4PxAWj02KnLXn3B79bdvRXIWaDgRHBtxmTaR23pu088OXoN19QWyESA6phrM2AJbCxKIzt/AeASAIRcjlEoOLHutWxqv2mJQGwBZMplSMFRhOFdO7OwuzYwm7uICMS85ztqFBxlELvn/gnAJ1T0g6bG/JXGBmxq9lkCNYLS6PblAHqguIVMtNioB1FmT5N4D322cXnbPVSSz21+dM0j5YNUQf/JkT3BAkD5+1bh49JI4/K2O9jiik3FrqEx2rDUn3PRLIyMFoj1BHjzdP055ywZfPDBp/cSe0qgLSvfRuDPEZvlbCxAgMBhQcuqX5HK327q7b6TmN7FUc3/8d7/vqmpaUlf31IPdPr65pXvNzbzDVUFe30XgHvL4wIdBHTqiItPNSa6r7F5VUtCoOXf7yXGhS1tpwjwAGK5FMAvUpOslLU+89jQTwA6EbncAhQKo2OeU2truElVfw7l/1JSSWrsU0YtH9/Y0hYL8f8aXFt4GK2tEYrFeNqM0VYQ/wIeP1Rim0wvhFRrQNwN4P79yay1tdVuieu+CsE5RFQE9DmQvhFRzd80NK+8aqB3zf2Llm+b6RTfGnZ1HwKwJmlYyf9QQsmne84AGGNmTszOAvyzipwDoAm5nEGh4AR0o3o1RPgNVCwRGOCTGlpW/bbk6KNP9l2wG+hUkP49E+4G8Pf7mvmTsTPGLQPsL1X4P0Dl1oukRLAg9AQCDgg4kmDaLS72RLpjDDXsdKURT8a+djuGvgJ0X1nWTol0R/r90USjanu9MfZLIl58XPo+oOsUmE3MbyRIxCyb3Ki7lQCngAX0EmaeKeofVNHH2LuZIPo5AOrry5fql7atACjrS6MgY8CQqwF0Id+kaN1QPqGHXWnUE/MZsZa+C7RfXD4cCbrTu9iDMGx21ex2xt8E72uhqgR6LTGd5MX9Gsp9xG6agn61vyaioJJ458XLLsD/goBRhRKBxDtXy6BBZ2DZu11KVAuvd6tiG0CGAKfOTVfwvQAghJ3knRfvt4r3q9N2feX6w6WaSJ5Kf3xGxXvv4iLBPZ7e0GwQctZk3uaj0qsXNmdfs6m3uwh0sOLup0XcTBV/uyoVicRAaRYI7zG29k1xaeRZAO8HOgi5XzEKBTGjo++HsSe4uARmO4tG+d0AvoJcjnHBBUBnQr5MNk+G2Tv3hHj/SwJihV4c1Uy7IC4NzwBwF6kk+wa0/dln6yyQLzUsy76HDd+o4r1X+aPB3u6f7keuCSQeJlsDJfkigDccoAqgiurfsY0sJN65v9DY+Ni2PwFhvULj+u3uQ4PAv6G93ZS7q6kwg/Whgd6uN48ddHZTbkYmkstJ9Jfzm1e8fah4b1fyCsCK+N6B3u6349DtBpFex28p1V0GQnb6qHvV42NqaTectXK5iXkbAOwciX1thnfwHhMKANV+k8lctqB5Vdvm3tVd5fHSefKNzaua2fD7RPxdAIA5czTdLLss0Wc39nTdUx5qYXP2RE/0vYyVfwU6L0v31E4Qhg/+usOKyOMDvV1vO9DvAwEHBBxJqHLSmB1mDDEwERvxPrbGXtHQvPLRgd78l5HLWX3Gp43LE3MZkb6J2Dh4V+jv6doTRlR/xjkdzrLdtu6BZwG8c4/JrqXtUTL2BHHuawPrur6F/YJHmOVKtrVW4tEfqPgsMb2l4axVfzDwcOf6HTsu4eSWlZnZeFcqGRtd2LBs8CsD69ZcnRDTXZw2Vq/ZuLEwAuBDe67dvPJ+trWzfTx682Dv6q8d8IDd02CMDZE8N+r4g0/2FXbuP231LdlXQImIyIjXTw6s6+45cKMy8sRsmHT95p7udx70XCQSYmOI3bf713b9a/kX85auOpNo9DvG1pzt4tKX0YFV6OxUaJaJjRH1tw70dN2yhwCaV26Fyl8xaDnG9BxflMvV+mfkCqgXQL4H8DugcnlTU/vX+wr5GIUC6s+4aBZ09P+SMaxx/CPL/IGNPYXtADC/tXWai/kao/p9AKppI3eF1gwNFXfXt6x8E7P5FgDy3n9wcF33T5HLWRQ6HV7QzySa6eP4d0SobWhZ+b6Bnvy39gZu5X3DshVvUFCjj+Nfg/g47Bt0xCB/jQr/LYieIfjrkctdl5IYAZ3lfV2zKJer3ThnToxt2whz5uiT+fxOAP+3cVnWGeKvLFqUOz/dIyClmsWLL6kZGZnJtbXP7xEY1q+f6V4QZJaow60K3Pn44/c+j9bWaPGO2ZzJbNK+h9es3b9THVT2ChjM5OO4G5DPNJ533tv6m5pS7b2Pknfg7s9672+nsslozB7xno5P58lg2zbZVCg8O+/s8y+33nQtWp47YePawnZNrseHeeczixdfUhPHwxRFdXv2/fqzZ7pAwAEBUwBEAJGOqkpEZP6hvjm7brBQuAst2fQdTXxlxNgMqIWiubFlVYcQ/bjWRr/bULzz6f3rJ89aMjANmgSuqOg0oN3gkucthoc9Cp1+0fLcKR7yVvHxKFn5c/H8hSiqe39cGr4cwKfieJj262AzKt5FxkZXNS5ve7R/bee/Qtv2CSBatChXu/FVc2LkYRRDNm2CWQe0GzTBoC/vDl47nPTJvjnDB5weZi27Xpno7AXLV3q1hskZgRsdmanbN/f19ZXKgooCx51y1srlXsvaUAYlHXlya8992/YTA2r33FvdBt1SXP3o/Ja2v4SPf0aEFXN/tPLMrVjzCIE4XYbGBWevqPelGQZmdx0BrwLIAHIXADQ15W1fH0p+u3s9RzWvkDheW5MZ+choXPcqE2WWPcdDbwDwIwDgmpFVzJmF4uOnY8LHt64tbEdra4TTTpOhfH43gL8fOzcEAoGea1i26g0E3ALQqHfufw+u6745Id+CO9CsCnsDYKdX+iQD35nf2vr9oXx+BB0dSQAYDXWA8JcAf1rJWwBobd3AxSJcw/KVOSjNOF7m3tm3FL7h8S2lhmfdmweA/yg/a7kz8ck7d/qNhYLfx0ecy5n+QuFf65uzH9UZ7jwAvxIRQ+B4/frbRw/7YuTLT68/UKJbG5dl7zJPmdvXb7x9ZO+XEnfIgQeQE0lxExG3yS7z5+js/GJTU3umry9fWtDc9n6BKgz/CxSff+Hf+iRSuXVIUcyjtbU1GsSsJ+F2GDjUvkiBmwjkDvis619u/YADAqZk33l4YgsIbvQi/2VsZInoWw1nrfoDUnou8bZRQlosN/t49F6Oojkmiq41RA+NxqP3Nba0Xd/Ycv4yAIKOJgXyPjNj1I/RDAXI+4R85ygAdSIfMLZmhqr8ZPND9w6C+JvexZ7A75l3Vnb2xo2FOKV+z2wA1Z8DuBHMIKW/rz+rbYUCz45l6ZNP3ulTP5jfY6YuX3sp/AHJV0GqCqic1Niy5daGlux3Gpvbvr3g7NwtDc3ZywGodWQUyffI2m+QqVnHans4MuuU+c69QymrCBS0XLjmYTI164gz6ziy6yzRNQm5tJqxxLbn3opFB3RwXVRzP1R2EzOsM0vSca16DwL+Rh1vZB5+wrB5nG3m9c6VnnCG/g8AJL5ZQJU/QkRQ0ps2FIs7VHEzEUMFH9kTgKZ8OrFRAL/d2jNvEwBCsejS+SPkchatrVGZRkUFCv0DYvkeMR8n3j/D4r4BgFEoHDR1hzwLFCcN9Xb9GoqicXWfBSCJCXzoagI2D/R03U0kJ5OYsdqnktKnFPLdvr58Cfm8MOEGAn0CgPYtXeoPu7ULF0giFdLvQViS7GEdAdMpjS3Z7zU2Z7/f2NKWb2xe9f3G5rZvz1ucnb1vgHAyF5vXrbmDBJ8E0RflBP1VQ3Pbdxtbsu9obDyv7uDkm0oBjNoRz58B5Io5y86d29cHP7elZbqQfiJD+KyKMOSFXMiEnUCnoHh9DMAVi8WY4+0fVmBg49I5T76od9vYESVubGxpu23ssza0ZG9pXH5eQ9CAAwKOvvarIAJAz4jRD3hXetDYaJGPS99RUJ2OMdZufujewbktF782E4/8sSe8DqrnGWvPJDZn+ljf2nj2eef3d3auP9i1WnfupCIKvv6ci2bR6OgHVbwn8O3zm1YuVJUBVX3E2EyLxqV3A/jnfQ4TAkm0+2Naqltqo8wKiUu3gLBZVZJjbqJiCNF0tpk/TtkJbCPEfncGwA1QpfI8iY9/ropBEAwRsUJ/P8ZUqUQEqG6RuHSHEgSqSuKtKv83ABSLM7SxRTDGskDYto2AnEF7n8brd09XsCUosdWd+6yR4n+U8DigkYpXiD/XsD0dPv4XLL7k/VifH60/q20FKV3k49LzyvQ/85tWLiTWNb40uouYXzO/eVV2qHd1N6CjgEIVMxct2hZtfFV7XParpv5Xh6amzBhtCkx0Eoih3sVso3oBvgHgzalv86A9dYkgiSXBfVrF/mre2Rd+veYZ2erVX2ksvz1RMvf2Ry8Wiy4V6E4b3h2/o3wHm18x78bGx4Y+Nr9lZXYon1/z4hdXp8PQLgAwwkagu0T5B0ywgAhArNCSTntu9wFcFAqA+9d13wzg5oblqy5k6PlKfDVmRZ9rPHHVn/b3ru498fjjaHhk135XJlHozCf7Clsamtt+GiH6IpC/zGr200S09nc9Xb9pXNZ2Dlj9fpqrCpkLG1uylpRqVIXB9DoF3qLQ9+wJtlI9ZC6v8d544t3k8QNlMKAKEENR2l0rzwcCDgiYInqwkh635eHuJxuWr7zMO/czZnOOiheoR9m0ilzObi3csQvAN9MPL1i26iJP7job1ZzqHf0RgH842FV27JjNANSMltqJbaOKBzH/e1Rj0rNEIUn08hWzlqz496R5PJWV3JqhYnH3vLMvfBc7t4aNPVXFL1KRxLddeYKWEjFU5SlXiq9mlucAg9i5iJV+DwCxEc9KiTFA8dkkOGov+ss3SSQgAgFP9Pd2v//AFywI0FbWf12iqaVaVB6Qlrb3M5uMerczmhavTZfHETO899cN9nZ/ozxS4/LzGkT4IRNl/rSRdt3cD/yCPD7KlllFZxrQGqqxydyygJih6j8CoIugD4mLwcyviI/3r0E+/9Mx/lffeN55df333z+8H5OKiP8nJV3N4n9srH1TQ0v2bwby+c8e0hSrJAC0f+39A/XL2r5lXPw5dzw9BcV/bXxo9aPlWKwxmamqaq4g5jnT6mr+rW5ZdiYYoMe2PA/mk1j0agDdYy8xPDxM++REt7ZaFDvj+a25kxH7hdab/0kD5SwUTw2uW33bOHaJpGZ2P7B29T0A7gHwhYbl2a+B9B8BvDYeHeaDmIE9ANLaTCeNjv6ysXnlu0B0sYvdOxLPiu61HmzblrowSIj0IhUsArRWiRyA37KX7OZH7n1iv4jqMUJceQKTcQQaQfWZzY90fw8hCCsgYGqwLYH2l/CVgBgADaxd86vGZdmrYe1NSnBQROBEw2zY7rK8vO29onq9JfM4tmPEER4lkEvUPzy/P7mN1SbWr7/dpcFdV4AI6rUb5IbSoDBNmBAXsbFn1NS4NwK4lRJy1ZSsaMtD92xc0LLyHaq4E9C0MAHpQSyAL7baj4J0eH7mzP8oJia/fR8j8QFr4s7GgjnLzu2Xmgyb2PnpmIEl0TOCYvGpvZ431DQuP6+h5NWV/36aCJmRE7evX397vIdjSI+bd1Z2triYLUfHM/BOBT7NxrD3/vrfPfDAVgCs5TUiOm5uy8XTa3Q4M+xNLOLPNKQGYMAD9eecM4tK9CbxXgD9OZSGNQm8E1WaySqvI9ClC1vaTt20ZN59DY9t+YWNokvEyXUNzdmPWTZ3PGcjrYtH2njEXFvf0nbjYE/X15PUFVbxfv28zPBnisVivKA5+1mw+TyT+d8Nzdm1A72F7++N8j1IVDHAJ8i8L+4wW34N1RNK3pwxJt9Zy7EGjctf3aBSeiMBV8LIsxAyACkx1IvLM/G/zm89/4yh4n2PWSMsStLX11fa51rFYgwAXJJvg3DXxjRfmohEx+n+nNty8fRU8MTY6Ggo5QFcDwDGRuriUX3Bu5a4b3Twwbuebjgr+3fMtXmJ46u3PHrfxjH3o2OjoCmRCDsGert/gQPnbo+J4ke8jxCXCHlpojqpHsI6FAg4IOCIBkErExEp7X33FGRBRKkZV5ua2jN96/I3NzZnlxhjPw0iaFnDVH6fqZn2AZRGPujED+E47CLCKcbWWFcaXae1Nd/HmBxKBSIQke7VUH3Ds/J2ttFZ4t3TnMGfbCp2D429x4aW7A3G2g/rqP8YgFs1raaR3rMil7ObC4XuxpaVVxHZf09uHQeq5mRp32sfNDKciEhBmf74dyeivf3pciQt8k0EdDr1jgGTAUBg+mEGmfTYMz42MY/GdXcCeJ2KRKpKALVCo80Z3qsF+aiGS9j5fgC3AJimIgSgwwpdC84oiNjYCOI9fGn0tlFvOvbOJWVUlAC9NtKRTwiBa6wHiBvZRPDx6ENmpymoqflrk6mZ7krDqwd6ui/FflWtGpvvfshkalp8PPpR5PMf16Vtf+bd6I+MzbwSqrd5Hz89rSRiTDSbjQH5kacAXMdQAhMpNE41TbO5t/tvG5qzpxqb+RCp3FC/fMX6wXz+4RekIiW25aj8Y19fvtSwdMVHwVSbRpxzKqxZRhKEBS19koiKm9ceWEtd0Jx9iynZzwB4n6oSFNNOa125MJZE4Bl1XFsDagPzB1T97trdpT/P5XK2sJekahe2ts0XFzHxiKa+cJS8ui0Pdz+5f6GSCCOfaWhpWwyjf1uzY3gjNjwLd1bbUhF8VSBfBwDvYgJgk/Xf83JZVTVl0h7IN/2wsfmuq2Oq+2Z5nhRKANn9pBVLwnUAOM1Xlz3/lkuepnuXmU5eeEbbfH8cG+MliQHYWUObH79zCxEptPysMRNzQvBsdGS0JIGAAwKOKMyz3rltBB0Y47cc0tg9BegzANA3e5sAHdzf2/mXDcuzp7Ca15DiSQAgw19wI7u2KNHFRPSHxAbq/ZPelX5kiP5u04N3lQs9qIkiRQkb1ftpTPTcHiOm4rWq2CbAd/qLXUNl015ahMAT0Q3elV6jQOO8My9cBHIbvYufIcWWcpoNcjnbXyjc1Ni86g+U5HJSDB0gdaTfe9fIzNsP7QM3z3vvB0mxuQbDMfJ3jImkTUoxWjIlATZAtC7VlvcIFKpaA+CpJOuEn1XvtkKxE7RPaokXkVqwpj5G7VfvZ0FRSoQHZQh2u7hUJOhP+nu7b90vvWkjxCmBVEky0KTCCIk+7HR0DVv5QunkYebStBXq3CAxX5eaYSMUiy6Z206nyP6beH+tiraeeFrr8YOPdG0+fvnyi2b4mR+H0iUEaiWoF3Xd4tz37HPmxoRCeQe82wpgoK6uTlPzJ8+YKf9r1854ERG3sOq1s5ty73myD7v3IRPWEQI27jHlAjTwyL33jDGfSmqOHxCmHUDOKnyrQD4DdDBaf2pQPC0h9NYNjOKlXvSuLxPrdXNbLp7uZOdTTMaWSvQLgAUAZwijSthIKrf293R/HQDWN+SSOiaiTyuzlZLeAZRYhaGAgCmyor0A/vgFmjtFXyUtfZI8Xzc6fdpMKo0SmJ4nkesH1635JwAY0Uwc6Ui/ZTuy13KCLazp/tu2jYC87+/FV5PfnmAShjc7RX3/flLhAFvaCUAwZ04yRwcIdCPm34PpMomknYY9C0hBMMiMPD1ryYpLjOJJAYuU5E7ApsZuUiVwhjMD/z8PcJVdZXzD7wAAAABJRU5ErkJggg==', TT_LOGO_W = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAeAAAABgCAYAAADFE6H5AAAg3UlEQVR42u2deZwcVbXHv9XdMwkkISHs+xKQTRZZZEeRIJvKJsi+Q1jCE5EPPHj4QFl8Ph8qKktISFiCIJvsiyARiICCgCCyRggksiWBhCwk0933/XHPNYeiZqanurqnZvr8Pp/69Ex31a26S93fPcs9J3LO/QxYFnC0HhxQBH4JPA0UgGqD7xnJfc8H1gHK8l1PUAVKwKPAOFVmnlAEKsAuwFFSz0IvP88HwDzgY+BdYDowBXgf6Ejop1AHl3HfR8B5wIgctEujEcbqC8BPaxyr4ZwLgDX7eBtVgHbgTuAWNabqfa/2AA4FFsl38fZ+HLiqSXNasxDqcojUPz4uQltfBTyWQVs3HCXgcCHgVsa9QsARjSeBKrC5TMD1YnfgNiGUvJFwaMuNgMNy2u8dQsgfAH8HXpRx8GdghrzgqJe8mmHbHABs2ELv2ONCwD1ZqBwArNdP6v++EHChTlII128mBNwZAhFF/WgMhbrs0M2c8rgQcO7rXgLmAEurlXkroSoDuqPJUvdo+eyIrV57urJeFjgCuFT6spzDNl4kz1qpo65Ztn14kQtAGzBMji8A+8nvM4HJwD3AXULQWRPx3By1S6MlwKIsdFqxjTpknC3IuNyF0i6h/Hh7z+/HY2pBJ+MitMWivlKRklSg2KIEHCbiqEnqkwqwBnCg3LOtjnuH604ALssp+WpVLjmcRJ36dMoksQywtxwXi5ZhvEjHWpPh6hwPeW0XGqD5KbRoG1XrqH8t71U1oW2K/dys0dm4CG0R9aWKGJqrPjkGGCRkHGVgD9kQ2LdFJvJG9EmkXugSi9WfYYW9HHCiSMQTgS1YbBe298dgMBgB94GJvopXdR4TI+QsJLjR6h6G7KSLoiLjdrzN7Qng5yIlB4eXtJJRMw5Xwxhq1rM0QrrsK4ez18pAggra0Dz184HAqiy2PZORU9cOwHbAn/qC518fJeNAVO3AaXgvzJOBR1J6mg6S6wo50QI0epG/ZIsKEANinwaDEXAvSL9tMmG7jFfDQQo7VQjYVtqNJ+IK3jv3AeAM/Da2Qg1961SfnQoMz8AU0dW7PRc4Du9cVo6972EReDcwBliiQQu3YFd/L9YG9ZYZARcBTwm5VXO81bEEvCz/l+1VMhgBN1/63Q3YVE1IZOjgAvAtvCfva/1s718eibikFj6XAisD/6lIuBZMatLzbiME7DpZDLyM34bXF/GIHPSx2AMGgxFwkyftU5Qas5hx2RWRYEYB36f1vNl7a2EVpOGzpM3P6oGHdKO979vw2zK6U30OUA5o5QYTT9aLwkHKVl/pA8Rri2KDEXAvSL9bAiMb6KkcbGGH4bfNzMxpdKz+uo2tDJwJfAJcWCOZVZs09mpxwqqohRx9bItPeGbzezCYF7QhcevRyUpt2aj7VIDl8WEfrW+bbxuu4EMn7i3ka1vCDAZDtxJwRa2UowZtws9ipesatIJ2DSo72GHXxIfUa/S+0SDxnghcgY8W05+k4EqGC6KsPX8j1dZX4kNZfmBaCIPB0B1JDFU2oGIDjiwjn2R9tMlnewMJ8ThgsJBx1ASb5Dp4h6z+Figii/4uKNtrOeNEC2HBtSJwSRP622Aw9AMJeDw+2k/WE4bDOwbtI59pJOxwzTPAs0KUWW/haQNez9hDMUzGw/Eq4WaF+XQq1vTNqk/7qhQW2m1+rD5psBx+D/by8reOn1vOKIRdUWVruQqfrcr2ZRsMhk4J+MwGlj8Y2LkOAg4ewzcAv6A5Th1Z7v09CFglZTD5NO0V9qluD+zYDwggtMFHwNEZlTkEWB+fTeabMj4H89lA9llsMzlX2t+ZKtpgMHQmqTXiCOq+QRlJfgOkvPYGPW/UgMAbA/DbgtJKv1Gdi4hT+9G+w5C4Ios+/gSfVGEsXlW/BT5N3sKMFithEbQzsG2GUc8MBkM/JOC+EP/V9aE4rcEWuwewSUpbbEhVWK6DAPbEJ2roLwSQVR+HrUMh8cJrogXaGp9HNAsSDpL0UTbFGAwG24bUXKIAH3gjjQQa7Jz/jQ+zl0Y1HgJznJRh4of+grCYK6vFURH4G/B14MYMSDi8V7vhnRwr1gcGg8EImIZ76jp8+L+vpJA+AyHMwYc4vDEliQc75qH4MInmkdt9MIci8ClwJItt59U6tSBrAFvZu2YwGIyAm4eT8DbLntp/w4R/G34f7134qFaFHpJwCMyxNHCE5a7tkdq4AzgWbyuux3kqbHHaxbQQBoPBCLg59vS18Vuv0pBeKGOs/D9NyDhNrt9m70PuTyQ8BZ8hqN4cyxHwpSaFnjQYDEbAtHJIQgccDyyVgvCCzfEJfCSlEKf7GvmtkFINOgIfHtFZeER6svVpLDBPmRXSvlsj1Hiw981gMBgBNyjn73Dg8JRbj0I4wwlKWioIGT9J+mD5ITBHm0nB9MQJ7jXg+Tqk19DOK8u4MBgMBiPgBoaBDIE3eirthPOnAbcriTgQ+9Up7YgF5RT2VZPCekyekzPQiCwJDLMmNRgMRsCNk37b8IE3SBlyE+Am4GMWqz2D5PU7IedCCmkslD3auqrH+HudwUzCdSuaI5bBYDACbpz0uxewcUp7bfC+HR+buIPddraQc9otSSEwxyYmBfdIAp5p75nBYDACJveBN0anlHDCdpWHgJe72PoyAViUss+qeKeuk5qYGIJ+sq/bYDAYjIBzPEGHwBtpth5FyuuWhD2/QaJ+Gfh9yty4ocwDSWejbvXFlcFgMBgBk78tKw44WSTMaorAG4FcH+xi0g9S8biUyeS1l/bRJgXXbLsdau+ZwWAwAs6v7XdN0gfeCBP9b/CRrzrbcxqI/SHg1QwCcwy1LUk1tdf6dTpPheve60eZqQwGgxFwbiSlk/E5ZnsacD84WH0CXNfNBB3OnQ9cmzJEYvCgXgM4wMJT1qTZ2DqDgB4d+HzGhsYskgo5PQwGI+AGbz1aFh94gxQOO0GCvQd4u4YtRuG362VCL6Qg4bBAOJF0KvNW0mysrgi4UIcaexowyyTghmChjOGOJqRV7Y00rIZ+jpI1QepJugIcjN/jWU0ZKhK8XbcWNWdVSH4acB8+01G5h30YSH5zfOq9+zLKf9vf+rYsfTssRRvHCXgqfm+3LXSyx+r4UJ+FnJCe1nq8bd1jMAJunPQ7QCTJNJJNCPr/LDAphU13LHBIym0yQfV8shCwSWWfJ9+VgdMyiJ/tgBfksyRlG7Lbpz0up883DVjNuslgKujGqSi/AWyoJNM0GKcI0fUgTvGfgL/WsSWpCozEZ+qxLUmffxfGKs1GVEd5EYu3jplakpbZtmZ9bTACbkLgjTTSb5CqZgC39PCFDdeW8YE56tmSNAA4xbqTSNnDq8CV+KhhlToWVkEVOQOfTMPsvwaDwQiYbAJvbAfslFJFGSTWm2WC7mm6u3D9LcCHKe1f4Z4H4LdRtZJHdPCcLSnNQxlYB7gfH8+7UqfqOUQ3uz9lHxsMBiNgQxeBN9ImRghOT+NTqjdDGR+SPj50kIKXAo7pI4E5inUeBdVWVSHdKrACcA4+D/PuGZBveNYIn8vZ0DhUpB/zdphTowFzwsp+sVLFe13ul3IBE+zFk/A23KjOl/VatRhI68hyFHAJPuFDlFNJzeHjYGc15lcDtseHD90XWCbmHFcvKRTxOZwfUx7zhtaJ1b20dY3BCJiGeF6OApZIOVmHMq5RE0g5pR26ICT+KLBziucJxLAafsvNlXU8T6PbfCjwizqcosKe7RWBtYGVgEEJ8baLGT7zhdKWltChcXgceAefCjQPC8dgyplhXWMwAs6WCCoiKR2RMjxhIM2pwB0pPZjjLzp4j92vpSQmvagYj9+/mMdFz2Dgu2TvTFdVKmoyUokWgbvxW7xM+m3sftsfAQ9bcxiMgGmJwBuH4G2GaaRfpyJZzcsgAEawP98NvIV3purplqKgVt8M2BW4N8eBOcoZkXkUC2GYtfQzGzjdAm80BQOVfb9imbQM5oTV/wNvpHFYCo5TC4WACxnEsY3wqrf5wI11bHUJ15ye84mjVOehnbGiBkhkIRb4aOCNHEVn6u+ScCWHYSit3w1GwA0KvJFmy05Ynd8BvMZnvXDrOTrkea4QIi6mTNLg8A5JW1si+tQkUAJ+Cky08J4Gg8FU0NlIv05JNi6llBlI7hG8qrgtQ2enAt5DeDI+vnNPJfRIxTs+GR84wvas9px8rwDONPI1GAxGwNnafrfFB95IKx0GAv4xcHHGKtDgIDagDq1GqNP+wPnAm6ZCpVYbXwm4HB9VzNrMYDAYAWeMUxUZF+sgyuE59/IeBByPD0xhTkTdS70AP5RFS6EODYnBYDAbsCFB+l0PH6whi3CNrsFHFl7CR+MDCVSMhBOJNyxcpwP7GPkaDAYj4MbtQT0ev90hC0KKGnxkseBYETgMc8ZKIt7QHuOBLYE7leObka/BYDACzlD6XQ44vIXIKJD4yXibcqtKwU7FGY5U39+F9xY/FnhPOVwZ+RoMBiPgjNvlUGD5FiKi4ES0PrBXBgnp+1KCjaoKpB9ItwR8hE968VVgb3z4w4JFuTIYDJgTVkMdkk5sQenGqXzHt+fIq7eSYd2IZS3SaQoR0n0Bv2/7LuCfaoESGfEaDAYj4Maqn/fCO2C5FrOFBpvmzvjtV0/mZG9ro/rgU+BjfPSqp4GngL/gw3tixGswGIyAmxt4o4i3gzoVsJ8W2+NaFCn4yRwE3V8gkqirc2E1C5gjn7OAd4FpIuHOSRgLBTUGDAaDwQi4CdLvDtQXeKO/5FndH59x5tVeCjIRCHgWcFATFl8FFfu7ahKvwWAwJ6zmY7SaiLOyN/Y1hOhaJ6RMv5g1OZYUQfb00MkvirEEDQWl+aioGN0Gg8FgBNxk6Xd94FsZBN6IcuZUlXZsHI73BK/2cp2CKjhNgJKq+gwkW1aZdGwbkcFgMAKm9/fAHgcsUQfhOGVHdb181LMQiNRe6EMzigRmMBgMBswGnJTzdwWR+Fwd5Bvhc+s+jFfhVnt5gTUR781dTUGgQTV7Aj7bz0L1ncFgMBiMgDNTPx/M4sAbxRSewxEwFbgKmJeTuo3D56lNQ8A6MMfewG9lzJRtyBgMBoOpoLOSfpcERmUg/d4g5NumIib1xhGclm7E73MtppRcgzr7JEu3ZzAYDEbAWbeBA74hkl4aW2e4ZiFwvbKfVnvxCFLqdHxEp7SBJIImYCc5qpakwWAwGIyAyci7tohPqJ7Wazionx/A75mNciIphm0444V8C3UE5ohUGxkMBoPBCJgswi5uhw++UU3ZJpGyt7ocbUEKEu8TwLN1qJC1lmDDOsncYDAYDDaJ/tu++V1FMlEKkisArwCP5Ej6jTuYjalDwg91Goi3k9OiaQoNBoMB84LOzva7AbBnBvtcJwDzc+glHBYDdwIXAivW4RHtgO8AFwMfmFOWgd7XYJViWa3oAxHmXBOjx+W9baoNmEMKKtpdrsdCybyfOREfeKOcosOC/XgOPmcsOSSk8Iwz5BlPq2NPcAW/V/oI/NYmU0MbehNzVFQzw2exsIXbZm5fqXupxcl3Jfze37TSb0Xa8E7g7Zyk7euqztfh41wXU6rbQxCOUcCVMtAtMIeht6LWXSILy740Br+LN1c16pnDPLYn8GCO2ybEWrgauDkjbVrgs3OBo3Nad6f459xSiwfeOAwfarGScmtNILIJfUDtVcAnmZ8E7JqyzuElGYEPzDEx54sOQ//G5n3wmYfHFrONWpysLEfeMTlDn5JQxkZy5B2/KrWw9DsQOL6Ozg+k9jTwWA6drzpTIY8XAq7Xce0UfJAPZ1Kwgd6zH/a1cVducvKSPLdDCZ/ru5XGhZaAO0ot6rhRBvYF1q1D+g2kdq1SRZdzPllFwD34BPRrpbQFF+W6LwNfBf5gUrAB28WRtyxpUc4D5jiVDrSVxoXTqVILTdzqU29WHzLeG3uKKjtNersC8D7efkEfIKBg554L/Eatwlwd9R9d49amvI0BWnS7XV9rV9cPD2ufbNqjX9S91MRoTFFKp58oY+m3AuwMbKtWYWmkyQJwK94JpK9IgGHAXwd8Dx//Okrp7OCAPfC2lpe6aYN6+9/2HGf3Djbq3crb3NGq/drXnr2l615oQZtRkH4LdazAghp7fB8bACGO8+vAfXXEhw5lDcBvazIYDAZDT5nYuYZqodqALYH2OjLxlIA3gHcydPbZTp7N1bGC+RT4cx+2Qa2EzxNcriP7UxEffOQvXWxZWgmf5CLtfSL8nsY/myo61ZaxteToiLV/eLfeBqbk1JFuc2BoHWMnj3gO+CSDfl1V3t9FfbRtnMzBr/dgbg/njABW7wfj4sVGE7DBYDAYDAZ6JxBHIYNVStZu5Vk8k+vjYRijjEwQ3bVDFvdxFvKyYf2c5y0bhX5o+82qvaN+YkJM0x79pu4mARsMBoPBYPvoDAaDwWAwAjYYDAaDwWAEbDAYDAaDEbDBYDAYDAYsHaHB0JcWvVEsfGkhFhqUWNAXEjzBCwn7equxa6jRqzzpmZKeOckbPf5bMYVHe62e2sUayu3Oc7q7sjrzuC+m9NDvqu26awM9HvTvlRrHSLzsSo1x3l0Xwlq1B17Jrofn96Q9O/OijtehUEPYy6T2SRpHnY3/rsrvsq7mBW0wkMsAGrWEVE1zbTOer79oBqs9DG7jummrztquqzCuhRqI22XQd7WW09P+72lbdhe+sdrLY7KY5dY9I2CDofmRqUYAs/GpLAG+BCwj/8+OTbpb4aNBTQHeVOWsAWwCLI+PrPQKPt/zQHyccxKk65AR61/Aq2riXwNYB58a7il173Cv9YDVgJeB6bHn2xCfd/ZfwGv4KHNFJWXG7/0+8I8Yaa0IfDFBwgiZY57BR3zaPkFSCVLvm8Bbqn2rsWQr4Tmexkdv2xoYImWF3zvwkcHeTiC/HaRtK7HJ9z1p+86wCT7n+PvA37sg2HZ85K+15TmmAM+q81aTfpjL4qhw4dptgKXktycSxtxQYAPpW7qJPPY2Pr59FEs1uj4+ctWLCb8NkTE3iM+mG5wifR2XFIdK+y8ZGwcR8G43z7mVjJXB+KxuTwKzFDluIWN7tny3qfTRBwmLpHDvYTL+n1Z12kLGdVFF43tdDt22mwAf8floXuHvwdI2gxPqMhPnnB122NH4oyifFzuPl9Rvk+W7B51z7XJuJL+9JL9dIP8XnHNnOOdmus/jJufcpq573CZltUt5k9RvO6rnbZO/x8tvLzvnVpDvSvJ5s/z2G+fc8Bru/YCqRyjjiG6u2d45t1I351wiZV3QzXmbyHmvd/L7LGmfjeS80A8fdXL+AufcXfJ84fyC/L2Mum6G/I/6PXzu55x7PqHsSc65kXLOWfLdm2qM4Jw7Up1/cCflbya/bxz7PvwdOefWcs51OOd2U/0fyVF0zr3mnPvQOTdQfR/K2do5V5F2uMM59zvn3L0yrifJ/VHj6WtqHN4p19wu15wda/fwd5tzbqy009XOuZ/LWHrWObeNnDfMOfeKjJdw7UNqzBU7eSevdc79Izaun3POveCcu1We7y6pzwTn3GBV9wecc2cmlB/+3kbqeruUE9rnbufcRWYDNhiai/kiRc1W382V774O/BI4UUmns+VzoZy7B/BTkXxuFalqOWAvkVDeBm5SCc93FwnlaZHUhgD3ywp9kUisO6hnOQV4PCYpLJBnWB+4EdhV/R6efYHUbbxIik7qM1wkuX+IxPPHBElkkZQxD3hQ6hok1oEiXZfk94HAIyLRhKQog5TkF57nfeCxhPvMkL9nyXl/FYkJacevAPsBXwNGyu8FYKa03QPyXVG0FocB3xQp6Ehl86vK/8Ok7GWAQ6V/tVp2P+AW+W4K8HuRgHfF59sejM+5HcbNx9IWi+Te4+T7ffC5vpNU1iHp/U+APTuxbf5Yyp0bk84rwIH4ePwdwLHAZUrLEc57DvhWrNzBwPFSp/1lXCH3eVG+o5vMbeE9OErG6ZdjsbQ3VdJteF90XvZpcu2Ocv9QXqjbxsAR0sb6vvOAHwCTVFlLA78Ffi1lhvG2gK79rF6VfjYnLIMhB/bFIp916gnfdQCjRNV7qbyfRaUGQyb7MvAocIAq4zw5/yPgYPX9y0ICV+DTUMadR06U626TCW5vYF2ZcAux51uET+X5S5VRLPw2AJ+g5Fh1j6eE1CbI/ZMmWG1bmwMcEyOBgC+oJPNniLqdTvJ9F+X5D+7GrloErpcJNWAD4AYxC1wK7KTUvUVZ3ExU578PnCtEoJ9hoPRlVSbtg4SMrpR+DqT8cyn7DuBoIVhksTJaFllOjYMBQsbflP6MpM3ukX4sJ9R3iKjoBwrZXKfGX0VIeVVZKC2VkEN8NHCRLFquAsbIdZrIB0j5HUr9OlfqV5Yxs62MkXD+gIQFQ7kTe/gWwMNCvm1q/P4tYRzF025OBs4RElyo7MkFIdkHxAQQHyNDVbtX5d06Xoh8mPRVsYbdRO1S17itumzbkAyG/CBIuf8H7KKkWG2veke+21hIdzOZKGYKGWiCH6ImhyXVBB7yOa8J7Cv3/Q+ZiAbKJOMSJKWF8v3JMikneT0PlO/a1bMvob4rdCP1LKjByeZL+DzUG8vnCDWBhmdeSkhxI3Usn1C2ft42WbCcLXXbTgjZqedeVWyDq8mi4Mty/R8ScmV/QSS9k8Re+UUhu2AL3Qmf1WcmcLpM6G0qy9j/ynV6wTJHypgo/fF9WeB0Rr6BlObKwuVsGQtOEft5wH+LdqAUW6DtJJLsw6JFWaQk3VKs7yqxI5Jzfi1aim3U83TI8y+Qz3B05ox2G3CISPpFOXdRDYLk0qKVeVfGeFXauAIcLs/9KzmvszHpVHa/D+X+A6nd96Msz/tpvK5GwAZD7yNMOuOAe2VCuU4k0TkxL9IJom5dHjhfVH9PimTyReV8VElwVqooJyInEtdg4C5R814rvx8mkmtH7Pnul2dEyGE7kQridanEnJX0vatdeBEPFwnzBpFMJ6rFgJZsrsGr3l+Qz4cTvG43BZ6X38MxOmFLkW6rslz/lBAgeMcnPclfAEwVdfGrQrRTgP+JtdVJ8jle1KIT1PehHiPk/q/jTQeRkgADebXF6rWuSNRLiUR6TQ2e0lVlCvirSH3BMe4UWdQ9AiwbGzMOOBNvdlgk548V0nc1bGvSTnVvqbb8VBZ/vxUJ/xb5vF7GHbFtcRHwkCwgfoI3Y9woWoUlulh46EXWOaKRWEHKHCT1+IHS5MQxV56/Q+7RARyHd0T8sMZ3+1NZtN0cq+tEYBVTQRsM5CI3KjKhHi2SxhpCREvEzv0X3rb6bWA3kSo2kGNfUfO90c2KvCLqz2Pk7wdEEpsOvIT37DwU+EXCtaeJNLmdTCLvZBjUZ5DUK66+GxuTgu+Xdgjqv7cS2vI9mbSrKvfxXzrxhI2UetvJc5Tku7mxa54R4g35xLcWIv0V3ua7UNpmF1GXPiNt+ye8XXEkXtU/WWk8hkh5HTG7ajlBNTpcPjtEEr9GJNJiN9txghf6WUJgV4rG5ES8LfZz6lFZ0K0tRBfaYJyMgR2kTrWO70FS/7AAmidSbUl5si9SCx+XoAqfIMfOMs5PEcn9O8o7O6neQ2Q83CMEfpS0w9/wnvtbJSwmnNynpFTlu+FNNIep82vZMjhf6lpQdVkEfGIEbDDkB0vJyvoo4D6ZGKoxiSA4I10rR0Em+zH4LTj74FXYdGH/dHj78ary3dUJ542S7z9R9w72x0Nk8l1LFgr1EnCYxGbIpDpHqfzeSgg+8QOR5JKk6NBeU4QQOyMjTTQuJkUdKcQ3V9kYw+9jhPQCVhEtxHeEHB4ETpX2GNIJSZ2EtyM+x2L79kghCK1JWILPq+SrwM/wDmZ34m3BF0ibdKWGDguR6aJdCSrne/FqdxK2gI0STctlUhdkPAyXfprcyV5dPVY7RLJeXRYj4fsZIhXSg7SFJWmXSXJcjPctuEQWpYUuNEwR8EO8Q9gheCe3gxL2FutxtIuM74HSrq/LwmNKbO92lFD3SI3hWSLtY05YBkM+JF6X8H9wYPmjTHDj5cVvU5PLDnjb1VUiiX0qE2hZTZBd3SvYlUfJ/5Px9rGiWp3vgvd43guvEi4okorwKtiD8KrfriSv7iIQJdl/f6dU30llObz9dVpsT3BVeTg7WSysotol2LQ/VuU7WfQsp5xuDhbpqCBt/H5sD+tSIs21SzkbxFTaywgpVkVSX6BUxENEivqGLF6eFMLeXYj9NJHaHd5r93yROK9U939D1KkdQroXAv8lC4VbuwjqoSXrn+DV0cOknwuKoCO1sNhLJOSP1Phwokb9tVz7irp+UexeoZ2vx9vIX4nt3e6pdmReQvCSW6SfOhtvTtVtJt7b+xZ5v6YmRNPS7XSe9E9ni1hUPeOLuHJMescI2GAgN6EoS7H3MFIvdrtIU+sJGWgJ8wi8mvoYIc55eHtaCW/nvDVGiG0JYQz3xztvzcRvMXk39oxj8bau04SAUc8c1LmT8c5YV3cRqrFUY/L00CbteGeYmbFgD8E22y7/3x6TbgqyGNhN1XcLFqvH9XlH4lXnIQjEeUJ08YnyZvktUn0SybnfjzllIdLso8CPhCweE6KN1/M5vIr/VLzj1Ql4D+jN5Z4zhRCWU1qBMUq66lDq8ouEyI+VPnsDb/cuJEh1bXx2O9apItnNVXUpqXF5hmgZOpNS95aFwBFS/pIi5ZaV3XVHGavz8Q5QpdjvKyWEcizH7KuhLufgg2VcpIhzI+ByWaDoMRrFxmBRjdHbhXyvVWVHCVxYEg1EQZ1XULZzvUNgWalLXCp+T+oVr+u/FwZGwAZDc/ERft/idPXduzLRzopJCGcLuY5Uk9LF8mLvCmwp330ok/iPZQLXk9pUmRznqInh6/IMN8i9S2r7TkUm85FCLmtIGbPkvoHMSiKhr4t3lHo3oa7TpIyPu2mTT/A23XeEYCqK+AqKNP4pk6KLLSgGKOn3I5Fa58bsp2Fr0Hz1bMtIucGWPF9I5y618AiYqtq0XT3D86Jmvlj+307qMkYtgMpqz/JlQuJbiMT9jmgcThdJeAt51smithwn95ot9ZquHKAKwPdUVLTz8fbJ+XzeEWhqzBY8SY2HQNbT5T4leY5zlFd9lc/uDb5U6jhIeU8/qMbuQrnnTYogS/+OAOX/fii2JzpE2vp2guR+uSwKxogmIZJxcxVeJR8k0WlqqxMyZj+O+T9cHls0zpXrNKYrJywdzS2Ot/AmowPUe1eUOu4u72ZVFohRTCqe/v8fI03ajgw78wAAAABJRU5ErkJggg==', TT_MARK = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAASABIAAD/4QBMRXhpZgAATU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAA6ABAAMAAAABAAEAAKACAAQAAAABAAAAYKADAAQAAAABAAAAYAAAAAD/wAARCABgAGADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9sAQwACAgICAgIDAgIDBAMDAwQFBAQEBAUGBQUFBQUGCAYGBgYGBggICAgICAgICQkJCQkJCwsLCwsMDAwMDAwMDAwM/9sAQwECAgIDAwMFAwMFDAgHCAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwM/90ABAAG/9oADAMBAAIRAxEAPwD9/KQ0ucVSu7pbaPc3U9BTSbdkKUlFXZZyOtM8yP8AvD8xXKzag0hJLfhWe94x6GuqOEkzzqmYQi9DufOiHV1/MVTm1SzhOC5dvRBn9elcQ87darNK7dTW8MBfdnHVzeyskddLrbniGML7uc/oP8aovqV05+a4K+y4ArlpJWH1NUpZm9a64YGPQ4p5vPqdtHqlzGf9dv8AZ8HP49a3bLUIrwED5ZFGSuf1HqK8daV89asWOp3NpOskbkFTxnkVVXK7xbW4YfPOWaUloezGisvTdTj1GHfja6/eX+o9q0icV4s04vle59ZTqRnFTi9Gf//Q/ey+uxaQ7+rscKPU/wCArjrm4lkbMjFj1JrR1mYm62HoiDH1br/SsN2G7mvTw1JJJ9zwcwxDcnHohpJPWm9KaWphavQS6I8d1dAY1AxI6VPHFNcOIrdGkc9l7fU9vxrp7Dw3GuJNRbef+ean5R9T3/lUVK8KS956l0MJVxD9xad+hytrp97qT7bWPIHBc8IPx/oKra5p39k3MVu0nmtJHvJxjByRjvXryLHEojjAVV4AAwBXl3jgn+2Lb0Nsf/QzWWExc6tdR6HXmGW06GFlPeWmpyMhwKpmQgjmpJnHQVTc96+ijG58pKVjutAvDFcRHPDHa30NelKc14npE+JkXP8AEP517LA2RXzOa0eWdz7XIq/PSauf/9H9xdbBW6z2dB+hx/hWDI/NdNry5iWQfwHB+h4/wrjJZtrED1r3cIuaCPlsz92b8ycvgZNbunaJJdIlxdP5cTgMqryzA9PpmuTeQspGcfjVnTX8X6XF9qtEF5ZdRbSN85U94u4+n6VriFJR9xpHLgnCVT95FteX6nqNtBBaR+VbIEXvjv7k96sb65LR/FWmawTFExgul+/bTDbKpHXAPX8K3zLXizpyT95an1FOtFxXI9C9vqpd2tpfxGC8jWVD2I5HuD1B+lRebXN654v0rQ/3MzNPdtwlrAN8rE9OB93Pqf1p06UnJKC1FVrQUX7R6eZz2u+EpLOOS909/MgjBZ434dVHJIPRgPzrz+RwQMV0muP451e0N7dxCy0/G5rWJv3oXrmbufcdB3FccWwOtfX5Zzyp/vJJvy/U+DzaNJVv3UHFPv8AoammzYvIvd1/nXudsxI4r58tZGFzGc/xDHtzXu+nTebbpKP4lBrzs9hZxke1wzPScT//0v3a1SLzYHj7spx9e1eXTSEOQeua9YvRxXjl9IUuJMf32/nXu5Wua6Pl8991RkOeQlSOlW9O1fxNpcPnSWzX2nJ0AwJVUd07sB7j8RWG0xKkU6z8YXelFbbU4jNbL8qyR/fQDpkdGA/A/WvTxGHcoWjG/wDXQ8bB14xneUnH+up2En/CM+M4RPE3+kx9HQ+XcREeo68fiPQ1TGp+JPDZ2agjavYjpPEMXEY/21/i+v61TuNP0TxCo1TTJ/Iuhytxbna4Po68c+ucGq6+ItY0HEXiOE3FuOBfW4z9PMQdD+X4156pX9xa+T3+X9fI9d1UnzS0f8y2fqv69TQfU/E/iY+XpkbaPYHrcyjM8g77F7fX9alRfCvgeI3MzZupMkyOfMuZieu0defbA9TWM/iPWdfYw+GoDBbHhr+5GAP+uaHqfz+gqW30zQfDanVtXuDPdZybq5O5i3pGvPPpjJqvY2XJLRfyrd+v9fISqpvnjq/5nsvRf16lLWdd8W6vameCzfT9LcEMDgzOp7v3VT7DHua5QvhQK0tV8dXmqb7TSoTDbOCryyj946nggDooP4n6Vz5fjnrXv5fQlCnZwUf66ng4+calW8ZuXr+hctpCbqL/AHx/Ovc9Al3W7Rd42/Ruf55rwO1bN1F/vr/OvatCk2XeztIhH4ryP0zXBnkLxR62Qy5Zux//0/3jvOma8U1T5ZpP99s/nXtl393NeP8AiCExXcq44J3D6GvdyeSU2mfOcQQbpJrocwZcVBIUkGGGajd8E1CW9a+qUD4e7NjwpHHb6pdmMY3Qr+jV3UtwkcbPMyrGBlixwoHuTxivKrfV5NHuZbiODz/Mj2Bd23BByCeDxWPeXGqa3Jv1OX92DlYU+WNfw7n3OTXBXwM6tZvZaHsYbHRpUFHdnY6n46RSbXQoxOw485gREv8Aujq36D61xjw3N/N9r1OZriU93PC+yjoB7Cpo4o4RtVaczE16WHwVOl8KOStiKlX43p2F+WMYQYphamFqb9a7GrGG+xctDm6ix/fX+dezaMC9/Ft/gVmP5Y/rXkGkQma/iGMqh3H8K910SzNujSyjEkmOP7oHQf1NfN57USsvI+jyGi5Nvpc//9T96blcrXB6/pwvIzt4kX7p9fY16HIARzWBeQZya7MNVcJKSOPF0FUg4y2Z4BewS28rLKpUrWe0gyc816tq+jC5HmJgOPXoR6GuLn0zyT++iC/UcfnX2GGzCE4q+58JissnSm7bHLswbk1GXA4rpRYxOcBQx9AM1YTRi/SFVHq3H6V1fXacdzKGDn0OOLA98U3cDwDXdroMP8ag/wC6MCrA0a0AwIl/EVLzamtkbLLKr3Z58kLPV63055mCRgsx9K7tNItxjEK/lmtu0sFjxtUD2GBXJWzdJe6jtoZTd2kyr4d0WLT0DsA0zclvT2Feg2wxisy1g24zW3Eu0V8tiq8qsnKTPrcHh40oKMUf/9k=';
var CONFIG = window.FS_CONFIG || null;
var REMOTE = !!(CONFIG && CONFIG.supabaseUrl && CONFIG.supabaseAnonKey);
var sb = null;
function isAdmin(){ return !!(S.user && S.user.role === 'admin' && !S.as); }
function realAdmin(){ return !!(S.user && S.user.role === 'admin'); }
function myClientId(){ return S.as || (S.user && S.user.clientId) || null; }
function clientById(id){ return (db.clients||[]).filter(function(c){ return c.id === id; })[0] || null; }
function visibleFunnels(){ if(isAdmin()) return db.funnels; var c = myClientId(); return db.funnels.filter(function(f){ return c && f.clientId === c && f.shared; }); }
/* Arbeitsbereich (Kunden-Umschalter): '' = alle, '-' = intern, sonst clientId */
function scopeId(){ return isAdmin() ? (S.scope || '') : ''; }
function inScope(f){ var s = scopeId(); return !s || (s === '-' ? !f.clientId : f.clientId === s); }
function scopedFunnels(){ return visibleFunnels().filter(inScope); }
function scopedLeads(){ var ids = scopedFunnels().map(function(f){ return f.id; }); return visibleLeads().filter(function(l){ return ids.indexOf(l.funnelId) >= 0; }); }
function scopeLabel(){ var s = scopeId(); return !s ? 'Alle Kunden' : s === '-' ? 'Intern' : ((clientById(s)||{}).name || 'Kunde'); }
function setScope(v){ S.scope = v || ''; S.fclient = ''; S.cf.funnel = 'all'; S.fb = fbNew(); S.afid = null; try{ localStorage.setItem('tt.scope', S.scope); }catch(e){} render(); }
function scopeMenu(btn){
  var items = [{k:'all', ic:!scopeId()?'check':'grid', l:'Alle Kunden', fn:function(){ setScope(''); }}, {k:'int', ic:scopeId()==='-'?'check':'layers', l:'Intern (ohne Kunde)', fn:function(){ setScope('-'); }}];
  if((db.clients||[]).length) items.push('-');
  (db.clients||[]).forEach(function(c){ items.push({k:'c'+c.id, ic:scopeId()===c.id?'check':'folder', l:c.name, fn:function(){ setScope(c.id); }}); });
  items.push('-', {k:'new', ic:'plus', l:'Neuer Kunde', fn:function(){ newClient(); }}, {k:'mng', ic:'settings', l:'Kunden verwalten', fn:function(){ S.view = 'customers'; render(); }});
  dropdown(btn, items);
}
function visibleLeads(){ if(isAdmin()) return db.leads; var ids = visibleFunnels().map(function(f){ return f.id; }); return db.leads.filter(function(l){ return ids.indexOf(l.funnelId) >= 0; }); }
function linkBase(){ return ((CONFIG && CONFIG.publicUrl) || (location.origin + location.pathname.replace(/[^/]*$/, ''))).replace(/\/$/, ''); }
/* Öffentlicher Link: kurz (taptell.de/funnelname); mit publicUrl in config.js die eigene Basis-Domain */
function publicUrl(f){ return linkBase() + '/' + (f.slug || ''); }
/* Wer am Dashboard angemeldet ist, zählt in diesem Browser nicht als Besucher (abschaltbar unter Analytics → Eigene Besuche) */
function markOwnDevice(){ try{ if(localStorage.getItem('tt-own') == null) localStorage.setItem('tt-own', '1'); }catch(e){} }
function ownUrl(f){ return publicUrl(f) + '?tt-intern=1'; }
/* Testlink: Funnel live durchklicken, ohne Aufrufe zu zählen, Anfragen zu speichern oder E-Mails, Pixel und Webhooks auszulösen */
function testUrl(f){ return publicUrl(f) + '?test=' + FP.testKey(f.id); }
function copyTestUrl(f){ copyText(testUrl(f), f.status === 'live' ? 'Testlink kopiert. Damit wird nichts gezählt, gespeichert oder versendet.' : 'Testlink kopiert. Er funktioniert, sobald der Funnel live ist.'); }
function ensureSlug(f){ if(!f.slug) f.slug = slug(f.name).slice(0, 40) + '-' + f.id.slice(0, 5); return f.slug; }
function fixSlugs(){
  var seen = {}, fixed = 0;
  db.funnels.slice().sort(function(a, b){ return (a.createdAt || 0) - (b.createdAt || 0); }).forEach(function(f){
    ensureSlug(f);
    if(seen[f.slug]){ f.slug = uniqueSlug(f.name, f.id); fixed++; }
    seen[f.slug] = 1;
  });
  return fixed;
}

/* ---------- login ---------- */
function renderLogin(){
  var demo = !REMOTE;
  var users = demo ? (db.users||[]) : [];
  $('#app').innerHTML = '<div class="login"><div class="lcard"><div class="lbrand"><img class="lg-m" src="'+TT_MARK+'" alt="" aria-hidden="true"><img class="lg-l" src="'+TT_LOGO+'" alt="TapTell"><img class="lg-d" src="'+TT_LOGO_W+'" alt="" aria-hidden="true"><span>'+(demo?'Demo-Modus':'Mobile Funnels')+'</span></div>'
    + '<h2>Willkommen zurück</h2><p class="lsub">Melde dich mit deinem Zugang an.</p>'
    + '<form id="lform"><div class="fld"><label>E-Mail</label><input class="inp" id="lmail" type="email" autocomplete="username" required></div><div class="fld"><label>Passwort</label><input class="inp" id="lpw" type="password" autocomplete="current-password" required></div>'
    + '<div id="lerr" class="lerr"></div><button class="btn pri" style="width:100%;justify-content:center;height:40px" type="submit">Anmelden</button></form>'
    + (demo ? '' : '<button class="btn ghost sm" data-a="forgot" style="margin:12px auto 0;display:flex">Passwort vergessen?</button>')
    + (demo ? '<div class="ldemo"><div class="flab">Demo-Zugänge (Passwort: demo)</div>' + users.map(function(u){ return '<button class="btn sm" data-a="demoLogin" data-id="'+u.id+'" style="width:100%;justify-content:flex-start;margin-bottom:6px">'+I(u.role==='admin'?'settings':'user',14)+'<span style="flex:1;text-align:left">'+esc(u.email)+'</span><span class="tag'+(u.role==='admin'?' a':'')+'">'+(u.role==='admin'?'Admin':esc((clientById(u.clientId)||{}).name||'Kunde'))+'</span></button>'; }).join('') + '<p class="hint" style="margin-top:8px">Im Demo-Modus liegt alles nur in diesem Browser. Mit Supabase verbunden werden daraus echte Logins.</p></div>' : '')
    + '</div></div>';
  setTimeout(function(){ var m = $('#lmail'); if(m) m.focus(); }, 30);
  $('#lform').onsubmit = function(e){
    e.preventDefault();
    var email = $('#lmail').value.trim().toLowerCase(), pw = $('#lpw').value, err = $('#lerr');
    if(demo){
      var u = (db.users||[]).filter(function(x){ return x.email.toLowerCase() === email && x.password === pw; })[0];
      if(!u){ err.textContent = 'E-Mail oder Passwort falsch.'; return; }
      loginLocal(u);
    } else {
      err.textContent = ''; var btn = e.target.querySelector('button[type=submit]'); btn.disabled = true; btn.textContent = 'Anmelden …';
      sb.auth.signInWithPassword({email:email, password:pw}).then(function(r){
        if(r.error){ err.textContent = r.error.message === 'Invalid login credentials' ? 'E-Mail oder Passwort falsch.' : r.error.message; btn.disabled = false; btn.textContent = 'Anmelden'; return; }
        afterLogin(r.data.user);
      });
    }
  };
}
function loginLocal(u){
  S.user = {id:u.id, email:u.email, name:u.name, role:u.role, clientId:u.clientId || null, avatar:u.avatar || ''}; S.as = null;
  try{ sessionStorage.setItem('fs.session', u.id); }catch(e){}
  S.view = 'home'; render();
}
function renderSetPassword(){
  $('#app').innerHTML = '<div class="login"><div class="lcard"><div class="lbrand"><img class="lg-m" src="'+TT_MARK+'" alt="" aria-hidden="true"><img class="lg-l" src="'+TT_LOGO+'" alt="TapTell"><img class="lg-d" src="'+TT_LOGO_W+'" alt="" aria-hidden="true"><span>Zugang einrichten</span></div><h2>Passwort festlegen</h2><p class="lsub">Lege ein Passwort für <b>'+esc(S.user.email)+'</b> fest.</p><form id="pform"><div class="fld"><label>Neues Passwort</label><input class="inp" id="pw1" type="password" minlength="8" autocomplete="new-password" required></div><div class="fld"><label>Wiederholen</label><input class="inp" id="pw2" type="password" minlength="8" autocomplete="new-password" required></div><div id="lerr" class="lerr"></div><button class="btn pri" style="width:100%;justify-content:center;height:40px" type="submit">Speichern & weiter</button></form></div></div>';
  $('#pform').onsubmit = function(e){
    e.preventDefault(); var a = $('#pw1').value, b = $('#pw2').value, err = $('#lerr');
    if(a.length < 8){ err.textContent = 'Mindestens 8 Zeichen.'; return; }
    if(a !== b){ err.textContent = 'Die Passwörter stimmen nicht überein.'; return; }
    sb.auth.updateUser({password:a}).then(function(r){ if(r.error){ err.textContent = r.error.message; return; } S.needPw = false; try{ history.replaceState(null,'','#funnels'); }catch(x){} toast('Passwort gespeichert'); render(); });
  };
}
function logout(){
  S.user = null; S.as = null; S.view = 'home'; S.lastSeen = null; S.homeSeen = false;
  try{ sessionStorage.removeItem('fs.session'); }catch(e){}
  if(REMOTE && sb){ STALE = false; CACHE_R = null; clearTimeout(cacheT); BOOTC.clear(); sb.auth.signOut().then(function(){ db = emptyDb(); render(); }); } else render();
}

/* ---------- client portal ---------- */
function viewPortal(){
  var fs = visibleFunnels(), ls = visibleLeads(), c = clientById(myClientId()) || {};
  var lf = fs.filter(function(f){ return !isFbF(f); }), nFb = ls.filter(isFb).length, cf = lf.length ? lf : fs; if(lf.length) ls = ls.filter(notFb);
  var views = 0, cv = 0, comp = 0; fs.forEach(function(f){ views += f.stats.views || 0; }); cf.forEach(function(f){ cv += f.stats.views || 0; comp += f.stats.completes || 0; });
  var week = ls.filter(function(l){ return l.createdAt > Date.now() - 7*864e5; }).length;
  var h = '<div class="page v3 portal"><div class="ph"><div><h1>Hallo'+(S.user && S.user.name && !S.as ? ', '+esc(S.user.name.split(' ')[0]) : '')+'</h1><p>Deine Funnels, Anfragen und Auswertungen für '+esc(c.name||'dein Unternehmen')+'.</p></div></div>';
  h += kpiRow([kpi('Aktive Funnels', fs.filter(function(f){ return f.status==='live'; }).length + ' / ' + fs.length, 'freigeschaltet', 'funnel'), kpi('Aufrufe', fmtNum(views), 'gesamt', 'eye'), kpi(lf.length || !fs.length ? 'Anfragen' : 'Feedbacks', fmtNum(ls.length), '<b>+'+week+'</b> in den letzten 7 Tagen'+(lf.length && nFb ? ' · dazu '+fmtNum(nFb)+' Feedbacks' : ''), 'inbox'), kpi('Ø Conversion', (cv ? comp/cv*100 : 0).toFixed(1).replace('.',',') + ' %', 'Aufruf → Abschluss', 'percent')]);
  if(!fs.length) return h + '<div class="empty">Für dich wurden noch keine Funnels freigeschaltet.</div></div>';
  h += '<div class="grid">';
  fs.forEach(function(f){
    var lc = leadsOf(f.id).length, nNew = leadsOf(f.id).filter(function(l){ return l.status==='neu'; }).length;
    h += '<div class="fcard" data-a="portalPreview" data-id="'+f.id+'"><div class="thumb">'+mini(f)+'</div><div class="meta"><div class="nm"><span>'+esc(f.name)+'</span><span class="pill '+(f.status==='live'?'live':'draft')+'" style="flex:none">'+(f.status==='live'?'Live':'Pausiert')+'</span></div>'
      + '<div class="fst"><div><b>'+fmtNum(f.stats.views)+'</b><small>Aufrufe</small></div><div><b>'+lc+'</b><small>'+(isFbF(f) ? 'Feedbacks' : 'Anfragen')+'</small></div><div><b>'+conv(f).toFixed(1).replace('.',',')+' %</b><small>Conversion</small></div></div>'
      + '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:12px"><button class="btn sm" data-a="portalLeads" data-id="'+f.id+'">'+(isFbF(f) ? I('msg',13)+'Feedback' : I('inbox',13)+'Anfragen')+(nNew?' <span class="pill live nos" style="padding:0 6px">'+nNew+' neu</span>':'')+'</button><button class="btn sm" data-a="portalStats" data-id="'+f.id+'">'+I('chart',13)+'Analytics</button>'+(REMOTE && f.status==='live'?'<button class="btn sm ic" data-a="portalLink" data-id="'+f.id+'" title="Link kopieren">'+I('link',13)+'</button><button class="btn sm ic" data-a="portalQR" data-id="'+f.id+'" title="QR-Code">'+I('grid',13)+'</button>':'')+'</div></div></div>';
  });
  return h + '</div></div>';
}

/* ---------- customers (admin) ---------- */
function viewCustomers(){
  var cs = db.clients || [];
  var h = '<div class="page v3 cus"><div class="ph"><div><h1>Kunden</h1><p>Lege Kunden an, vergib Logins und schalte Funnels inkl. aller Daten frei.</p></div><div class="sp"></div><button class="btn pri" data-a="newClient">'+I('plus')+'Neuer Kunde</button></div>';
  if(!cs.length) return h + '<div class="empty">Noch keine Kunden. Lege deinen ersten Kunden an, um Funnels für ihn freizuschalten.</div></div>';
  var since30 = Date.now() - 30*864e5, mrr = 0, liveC = 0, leads30 = 0;
  cs.forEach(function(c){ mrr += +((c.data||{}).price) || 0; db.funnels.forEach(function(f){ if(f.clientId === c.id && f.status === 'live') liveC++; }); db.leads.forEach(function(l){ var f = getF(l.funnelId); if(f && f.clientId === c.id && l.createdAt > since30) leads30++; }); });
  h += kpiRow([kpi('Kunden', cs.length, cs.filter(function(c){ return (db.users||[]).some(function(u){ return u.clientId === c.id; }); }).length + ' mit eigenem Login', 'folder'), kpi('Live-Funnels', liveC, 'für Kunden veröffentlicht', 'funnel'), kpi('Anfragen', fmtNum(leads30), 'letzte 30 Tage', 'inbox'), kpi('Umsatz / Monat', fmtNum(mrr) + ' €', 'aus hinterlegten Paketen', 'euro')]);
  h += '<div class="card" style="overflow:auto"><table class="t"><thead><tr><th>Kunde</th><th>Paket</th><th>Funnels</th><th>Logins</th><th>Anfragen (30 T.)</th><th>Seit</th><th></th></tr></thead><tbody>';
  cs.forEach(function(c){
    var fs = db.funnels.filter(function(f){ return f.clientId === c.id; }), sh = fs.filter(function(f){ return f.shared; });
    var us = (db.users||[]).filter(function(u){ return u.clientId === c.id; });
    var ls = db.leads.filter(function(l){ return sh.some(function(f){ return f.id === l.funnelId; }); });
    var cd = c.data || {}, live = fs.filter(function(f){ return f.status === 'live'; }).length, l30 = db.leads.filter(function(l){ return l.createdAt > since30 && fs.some(function(f){ return f.id === l.funnelId; }); }).length;
    h += '<tr data-a="openClient" data-id="'+c.id+'"><td><div class="who">'+(c.logo?'<span class="avc" style="background:#fff center/contain no-repeat url(&quot;'+esc(c.logo)+'&quot;);box-shadow:0 0 0 1px var(--line)"></span>':avatar(c.name))+'<div><div class="nm">'+esc(c.name)+'</div><div class="sub">'+esc([cd.industry, cd.city].filter(Boolean).join(' · ') || c.contact || '–')+'</div></div></div></td>'
      + '<td>'+(cd.plan || +cd.price ? '<div class="nm" style="font-weight:500">'+esc(cd.plan||'Individuell')+'</div><div class="sub">'+(+cd.price ? fmtNum(+cd.price)+' € / Monat' : '–')+'</div>' : '<span class="sub">–</span>')+'</td>'
      + '<td>'+(fs.length ? '<span class="pill live nos">'+live+' live</span> <span class="sub">von '+fs.length+'</span>' : '<span class="sub">–</span>')+'</td><td>'+us.length+'</td><td>'+l30+'</td><td class="sub">'+new Date(cd.since || c.createdAt || Date.now()).toLocaleDateString('de-DE')+'</td>'
      + '<td style="text-align:right;white-space:nowrap"><button class="btn sm" data-a="resetClient" data-id="'+c.id+'" title="Einträge und Aufrufe aller Funnels dieses Kunden löschen">'+I('refresh',13)+'Zurücksetzen</button> <button class="btn sm" data-a="viewAs" data-id="'+c.id+'">'+I('eye',13)+'Portal ansehen</button></td></tr>';
  });
  return h + '</tbody></table></div><p class="hint" style="margin-top:12px">„Portal ansehen“ zeigt dir exakt, was der Kunde nach dem Login sieht.</p></div>';
}
function clientModal(id, tab){
  var c = clientById(id); if(!c) return;
  tab = tab || 'funnels';
  var body = function(){
    var fs = db.funnels.filter(function(f){ return f.clientId === c.id; }), free = db.funnels.filter(function(f){ return !f.clientId; });
    var us = (db.users||[]).filter(function(u){ return u.clientId === c.id; });
    var t = '<div class="tabs2"><button class="'+(tab==='funnels'?'on':'')+'" data-ct="funnels">Funnels & Freigabe</button><button class="'+(tab==='users'?'on':'')+'" data-ct="users">Logins ('+us.length+')</button><button class="'+(tab==='data'?'on':'')+'" data-ct="data">Stammdaten</button><button class="'+(tab==='report'?'on':'')+'" data-ct="report">Bericht</button>'+(MK.on ? '<button class="'+(tab==='market'?'on':'')+'" data-ct="market">Marktplatz</button>' : '')+'</div>';
    if(tab === 'report') return t + reportTab(c);
    if(tab === 'market') return t + mkTab();
    if(tab === 'funnels'){
      t += fs.length ? fs.map(function(f){ return '<div class="crow"><div style="flex:1;min-width:0"><b>'+esc(f.name)+'</b><div class="sub">'+f.pages.length+' Seiten · '+leadsOf(f.id).length+' Anfragen · '+(f.status==='live'?'Live':'Entwurf')+'</div></div><label class="tgl" style="margin:0;gap:10px"><span style="font-size:var(--fs-13);color:var(--ink2)">'+(f.shared?'Freigeschaltet':'Gesperrt')+'</span><input type="checkbox" data-cshare="'+f.id+'"'+(f.shared?' checked':'')+'><span class="sw"></span></label><button class="ibtn" data-cedit="'+f.id+'" title="Bearbeiten">'+I('edit')+'</button><button class="ibtn" data-cunassign="'+f.id+'" title="Zuordnung entfernen">'+I('x')+'</button></div>'; }).join('') : '<p style="color:var(--mut);margin:0 0 12px">Diesem Kunden ist noch kein Funnel zugeordnet.</p>';
      t += '<div style="display:flex;gap:8px;margin-top:14px"><select class="inp" id="cassign"><option value="">Funnel zuordnen …</option>'+free.map(function(f){ return '<option value="'+f.id+'">'+esc(f.name)+'</option>'; }).join('')+'</select><button class="btn" data-cassign>'+I('plus',14)+'Zuordnen</button></div><p class="hint">Nur freigeschaltete Funnels samt Anfragen und Analytics sind im Kundenlogin sichtbar. Bearbeiten kannst nur du als Admin.</p>';
    } else if(tab === 'users'){
      t += us.length ? us.map(function(u){ return '<div class="crow">'+avatar(u.name||u.email, u.avatar)+'<div style="flex:1;min-width:0"><b>'+esc(u.name||'–')+'</b><div class="sub">'+esc(u.email)+(REMOTE?'':' · Passwort: <code>'+esc(u.password)+'</code>')+'</div></div>'+'<button class="btn sm" data-uedit="'+u.id+'">'+I('edit',13)+'Bearbeiten</button>'+(REMOTE?'<button class="btn sm" data-ureset="'+u.id+'">Passwort-Link senden</button>':'')+'<button class="ibtn" data-udel="'+u.id+'" title="Zugang löschen">'+I('trash')+'</button></div>'; }).join('') : '<p style="color:var(--mut);margin:0 0 12px">Noch keine Logins für diesen Kunden.</p>';
      t += '<div class="dsec">Neuen Login anlegen</div><div class="row2"><div class="fld"><label>Name</label><input class="inp" id="uname" placeholder="Max Mustermann"></div><div class="fld"><label>E-Mail</label><input class="inp" id="umail" type="email" placeholder="max@kunde.de"></div></div><button class="btn pri" data-uadd>'+I(REMOTE?'send':'plus',14)+(REMOTE?'Einladung senden':'Login anlegen')+'</button><p class="hint">'+(REMOTE?'Der Kunde erhält eine E-Mail und legt beim ersten Login sein Passwort fest.':'Demo-Modus: Es wird ein Passwort erzeugt, das du dem Kunden mitteilst.')+'</p>';
    } else {
      var d = c.data || {}, fi = function(k, label, ph, type){ return '<div class="fld"><label>'+label+'</label><input class="inp" data-cd="'+k+'" value="'+esc(d[k]||'')+'" placeholder="'+esc(ph||'')+'"'+(type?' type="'+type+'"':'')+'></div>'; };
      t += '<div class="dsec" style="margin-top:0">Firma</div><div class="row2"><div class="fld"><label>Firmenname</label><input class="inp" data-cf="name" value="'+esc(c.name)+'"></div><div class="fld"><label>Branche</label><select class="inp" data-cd="industry"><option value="">Bitte wählen</option>'+INDUSTRIES.map(function(x){ return '<option'+(d.industry===x?' selected':'')+'>'+x+'</option>'; }).join('')+'</select></div></div>'
        + '<div class="dsec">Kontakt</div><div class="row2">'+fi('person','Ansprechpartner','Max Mustermann')+'<div class="fld"><label>E-Mail</label><input class="inp" data-cf="contact" type="email" value="'+esc(c.contact||'')+'" placeholder="info@kunde.de"></div></div><div class="row2">'+fi('phone','Telefon','+49 …','tel')+fi('website','Website','https://kunde.de','url')+'</div>'
        + '<div class="dsec">Anschrift</div>'+fi('street','Straße und Hausnummer','Musterstraße 1')+'<div class="row2" style="grid-template-columns:120px minmax(0,1fr)">'+fi('zip','PLZ','12345')+fi('city','Ort','Musterstadt')+'</div>'
        + '<div class="dsec">Vertrag</div><div class="row3"><div class="fld"><label>Paket</label><select class="inp" data-cd="plan"><option value="">–</option>'+PLANS.map(function(x){ return '<option'+(d.plan===x?' selected':'')+'>'+x+'</option>'; }).join('')+'</select></div>'+fi('price','Preis / Monat (€)','0','number')+fi('since','Vertragsbeginn','','date')+'</div>'
        + '<div class="fld"><label>Notizen (nur für dich)</label><textarea class="inp" data-cd="notes" rows="3" placeholder="z. B. Ansprechpartner im Urlaub bis …">'+esc(d.notes||'')+'</textarea></div>'
        + '<div class="fld"><label>Logo (erscheint im Kundenportal)</label><div class="upl"><div class="pv" style="'+(c.logo?'background:#fff center/contain no-repeat url(&quot;'+esc(c.logo)+'&quot;)':'')+'">'+(c.logo?'':I('image'))+'</div><label class="btn sm">'+I('upload',13)+'Hochladen<input type="file" accept="image/*" data-clogo></label>'+libraryButton()+'</div></div>'
        + '<div style="border-top:1px solid var(--line2);margin-top:18px;padding-top:14px;display:flex;justify-content:space-between;align-items:center"><span class="hint" style="margin:0">Funnels bleiben beim Löschen erhalten, die Zuordnung wird entfernt.</span><button class="btn sm danger" data-cdel>'+I('trash',13)+'Kunde löschen</button></div>';
    }
    return t;
  };
  modal({title:c.name, sub:'Kunde verwalten', size:'mid', body:'<div id="cmb">'+body()+'</div>', foot:'<button class="btn" data-viewas>'+I('eye',14)+'Portal ansehen</button><span style="flex:1"></span><button class="btn pri" data-close>Fertig</button>',
    onClose:function(){ if(S.view === 'customers') render(); },
    onOpen:function(el, close){
      var re = function(){ el.querySelector('#cmb').innerHTML = body(); if(tab === 'report') reportMount(el, c); if(tab === 'market') mkTabMount(el, c); };
      el.addEventListener('click', function(e){
        var x;
        if(e.target.closest('[data-media-pick]')){ mediaModal(function(src){ c.logo=src; save(); re(); }); return; }
        if((x = e.target.closest('[data-rep-test]'))){ reportTest(c, x.getAttribute('data-rep-test'), x); return; }
        if((x = e.target.closest('[data-ct]'))){ tab = x.getAttribute('data-ct'); re(); }
        else if((x = e.target.closest('[data-cedit]'))){ close(); go('editor', x.getAttribute('data-cedit')); }
        else if((x = e.target.closest('[data-cunassign]'))){ var f = getF(x.getAttribute('data-cunassign')); f.clientId = null; f.shared = false; save(); re(); }
        else if(e.target.closest('[data-cassign]')){ var v = el.querySelector('#cassign').value; if(!v) return; var f2 = getF(v); f2.clientId = c.id; f2.shared = true; save(); toast('„'+f2.name+'“ zugeordnet und freigeschaltet'); re(); }
        else if(e.target.closest('[data-viewas]')){ close(); viewAs(c.id); }
        else if(e.target.closest('[data-uadd]')){ addUser(c, el.querySelector('#uname').value.trim(), el.querySelector('#umail').value.trim().toLowerCase(), re); }
        else if((x = e.target.closest('[data-uedit]'))){ var eu = (db.users||[]).filter(function(y){ return y.id === x.getAttribute('data-uedit'); })[0]; if(eu) profileModal(eu, re); }
        else if((x = e.target.closest('[data-udel]'))){ var uid_ = x.getAttribute('data-udel'); confirmBox('Login löschen?','Der Zugang wird dauerhaft entfernt.','Löschen',function(){ removeUser(uid_, re); }, true); }
        else if((x = e.target.closest('[data-ureset]'))){ var u = (db.users||[]).filter(function(y){ return y.id === x.getAttribute('data-ureset'); })[0]; sb.auth.resetPasswordForEmail(u.email, {redirectTo:location.origin + location.pathname}).then(function(r){ toast(r.error ? r.error.message : 'Link an '+u.email+' gesendet'); }); }
        else if(e.target.closest('[data-cdel]')){ confirmBox('Kunde löschen?','„'+c.name+'“ und alle Logins dieses Kunden werden gelöscht.','Löschen',function(){ db.funnels.forEach(function(f){ if(f.clientId === c.id){ f.clientId = null; f.shared = false; } }); var users = (db.users||[]).filter(function(u){ return u.clientId === c.id; }); users.forEach(function(u){ removeUser(u.id); }); db.clients = db.clients.filter(function(y){ return y.id !== c.id; }); save(); close(); toast('Kunde gelöscht'); }, true); }
      });
      el.addEventListener('change', function(e){
        var x = e.target;
        if(x.hasAttribute('data-rep-on')){ reportSet(c, 'on', x.checked); if(x.checked && !((c.data.report.to || c.contact || '').trim())) toast('Bitte noch einen Empfänger eintragen'); }
        if(x.hasAttribute('data-cshare')){ var f = getF(x.getAttribute('data-cshare')); f.shared = x.checked; save(); toast(f.shared ? 'Freigeschaltet' : 'Freigabe entfernt'); re(); }
        if(x.hasAttribute('data-clogo') && x.files[0]) uploadAdminImage(x.files[0], 400, function(url){ c.logo = url; save(); re(); });
      });
      el.addEventListener('input', function(e){ var x = e.target; if(x.hasAttribute('data-rep-to')) reportSet(c, 'to', x.value.trim()); else if(x.hasAttribute('data-cf')){ c[x.getAttribute('data-cf')] = x.value; save(); } else if(x.hasAttribute('data-cd')){ c.data = c.data || {}; c.data[x.getAttribute('data-cd')] = x.value; save(); } });
    }});
}
var INDUSTRIES = ['Schreinerei & Tischlerei','Bau & Ausbau','Garten- & Landschaftsbau','Solar & Energie','Sanitär, Heizung, Klima','Elektro','Möbel & Einrichtung','Immobilien','Gastronomie','Hotellerie','Freizeit & Tourismus','Einzelhandel','Gesundheit & Pflege','Beauty & Wellness','Fitness & Sport','Automobil','Dienstleistung','Agentur','Sonstige'];
var PLANS = ['Starter','Business','Premium','Individuell'];
function newClient(){
  modal({title:'Neuer Kunde', sub:'Die übrigen Stammdaten kannst du danach ergänzen.', body:'<div class="fld"><label>Firmenname</label><input class="inp" id="ncn" placeholder="Holz Gehlen GmbH" autofocus></div><div class="fld"><label>Branche</label><select class="inp" id="nci"><option value="">Bitte wählen</option>'+INDUSTRIES.map(function(x){ return '<option>'+x+'</option>'; }).join('')+'</select></div><div class="fld"><label>E-Mail (optional)</label><input class="inp" id="ncm" type="email" placeholder="info@kunde.de"></div>',
    foot:'<button class="btn" data-close>Abbrechen</button><button class="btn pri" data-ncok>'+I('plus',14)+'Kunde anlegen</button>',
    onOpen:function(el, close){
      var ok = function(){ var v = el.querySelector('#ncn').value.trim(); if(!v) return toast('Bitte einen Firmennamen eingeben'); var c = {id:uid(), name:v, contact:el.querySelector('#ncm').value.trim(), logo:'', data:{industry:el.querySelector('#nci').value}, createdAt:Date.now()}; db.clients = (db.clients||[]).concat([c]); save(); close(); render(); clientModal(c.id, 'data'); };
      el.querySelector('[data-ncok]').onclick = ok;
      el.querySelector('#ncn').onkeydown = function(e){ if(e.key === 'Enter') ok(); };
      setTimeout(function(){ el.querySelector('#ncn').focus(); }, 30);
    }});
}
function genPw(){ var a = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = ''; for(var i=0;i<10;i++) s += a[Math.floor(Math.random()*a.length)]; return s; }
function addUser(c, name, email, cb){
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return toast('Bitte gültige E-Mail eingeben');
  if((db.users||[]).some(function(u){ return u.email.toLowerCase() === email; })) return toast('Diese E-Mail hat bereits einen Zugang');
  if(!REMOTE){ var u = {id:uid(), email:email, name:name, role:'client', clientId:c.id, password:genPw()}; db.users.push(u); save(); toast('Login angelegt'); if(cb) cb(); return; }
  sb.functions.invoke('invite-user', {body:{email:email, name:name, client_id:c.id, redirectTo:location.origin + location.pathname}}).then(function(r){
    var err = r.error || (r.data && r.data.error); if(err) return toast('Einladung fehlgeschlagen: ' + (err.message || err));
    var p = r.data.profile; db.users.push({id:p.id, email:p.email, name:p.name, role:'client', clientId:p.client_id}); toast('Einladung an '+email+' gesendet'); if(cb) cb();
  });
}
function removeUser(id, cb){
  var done = function(){ db.users = db.users.filter(function(u){ return u.id !== id; }); if(!REMOTE) save(); if(cb) cb(); };
  if(!REMOTE) return done();
  sb.functions.invoke('invite-user', {body:{action:'delete', user_id:id}}).then(function(r){ var err = r.error || (r.data && r.data.error); if(err) return toast('Löschen fehlgeschlagen: ' + (err.message || err)); done(); toast('Login gelöscht'); });
}
function viewAs(cid){ S.as = cid; S.view = 'home'; S.cf = {funnel:'all', status:'all', q:'', code:'all'}; S.fb = fbNew(); S.afid = null; render(); }

/* ---------- remote (Supabase) ---------- */
function emptyDb(){ return {version:2, funnels:[], trash:[], leads:[], clients:[], users:[], lists:[], brand:T.theme('clean'), defaults:{webhook:''}, fonts:{google:[], uploaded:[]}}; }
/* supabase-js fest gepinnt: ein neues Release ändert nichts ungeprüft. Beim Aktualisieren URL und Hash gemeinsam tauschen (auch in src/build.py). */
var SUPABASE_JS = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.0/dist/umd/supabase.js', SUPABASE_JS_SRI = 'sha384-uteMfOloLDGt042uDz+xHGF3ym63/WQ6rFq7murQRG8Ih7QrXGEGNtWd8688sb4O';
var FUNNEL_COLS = 'id,name,slug,status,client_id,shared,theme,settings,pages,created_at,updated_at,versions,overview_color', PUB_PENDING = false, HAS_TRASH = null;
/* Papierkorb (supabase/papierkorb.sql): gelöschte Funnels bleiben mit deleted_at erhalten, bis man sie endgültig löscht */
/* Kunden lesen nur die Sicht ohne Automationen (supabase/kunden-sicht.sql), die Tabelle selbst ist Admins vorbehalten */
function funnelSource(){ return sb.from(realAdmin() ? 'funnels' : 'client_funnels'); }
function funnelQuery(){ return funnelSource().select(FUNNEL_COLS + (HAS_TRASH === false ? '' : ',deleted_at,deleted_status')); }
/* Live-Stände im Hintergrund nachladen. Lokal schon gesetzte (gerade veröffentlicht) bleiben; der Abgleich-Stand (SNAP) bekommt
   denselben Wert, damit nur echte Änderungen gespeichert werden. */
/* Nur Kennzahlen neu holen: Aufrufe, Starts, Abschlüsse je Funnel und neue Anfragen. Entwürfe bleiben unangetastet. */
async function refreshStats(){
  RG_ALL = {last:RG_ALL.last}; db.funnels.forEach(rgClear);
  if(!REMOTE || !sb) return;
  var q = await Promise.all([sb.rpc('funnel_stats'), sb.from('leads').select('*').order('created_at', {ascending:false}).limit(500)]);
  q.forEach(function(r){ if(r.error) throw r.error; });
  var stats = {}; (q[0].data || []).forEach(function(r){ stats[r.funnel_id] = {views:+r.views || 0, starts:+r.starts || 0, completes:+r.completes || 0, pages:r.pages || {}, daily:r.daily || {}}; });
  db.funnels.forEach(function(f){ var st = stats[f.id]; f.stats = st ? Object.assign({}, f.stats, st) : {views:0, starts:0, completes:0, pages:{}, daily:{}}; });
  var have = {}; db.leads.forEach(function(l){ have[l.id] = 1; });
  var fresh = (q[1].data || []).filter(function(r){ return !have[r.id]; }).map(rowToLead);
  if(fresh.length){ fresh.forEach(function(l){ SNAP.leads[l.id] = JSON.stringify(leadToRow(l)); }); db.leads = fresh.concat(db.leads).sort(function(a, b){ return b.createdAt - a.createdAt; }); }
  if(CACHE_R){ var fr = (q[1].data || []).filter(function(r){ return !CACHE_R.leads.some(function(x){ return x.id === r.id; }); }); if(fr.length) CACHE_R.leads = fr.concat(CACHE_R.leads); cacheSoon(); }
}
async function loadPublished(){
  if(!PUB_PENDING) return;
  for(var tries = 0; tries < 3; tries++){
    var r = await funnelSource().select('id,published').not('published', 'is', null);
    if(!r.error){
      (r.data || []).forEach(function(row){
        var f = getF(row.id) || (db.trash || []).filter(function(x){ return x.id === row.id; })[0]; if(!f || f.published) return;
        f.published = row.published; f._dirty = null;
        if(SNAP.funnels[f.id]){ var o = JSON.parse(SNAP.funnels[f.id]); o.published = row.published; SNAP.funnels[f.id] = JSON.stringify(o); }
      });
      PUB_PENDING = false;
      if(S.view === 'editor') pubUi();
      return;
    }
    await new Promise(function(res){ setTimeout(res, 1500 * (tries + 1)); });
  }
}
function loadScript(src, sri){ return new Promise(function(res, rej){ var s = document.createElement('script'); s.src = src; if(sri){ s.integrity = sri; s.crossOrigin = 'anonymous'; } s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
var SNAP = {funnels:{}, leads:{}, clients:{}, settings:''}, syncing = false, syncAgain = false;
function funnelToRow(f){ ensureSlug(f); var r = {id:f.id, name:f.name, slug:f.slug, status:f.status, client_id:f.clientId || null, shared:!!f.shared, theme:f.theme, settings:f.settings, pages:f.pages, created_at:new Date(f.createdAt||Date.now()).toISOString(), updated_at:new Date(f.updatedAt||Date.now()).toISOString()}; if(HAS_PUB) r.published = f.published || null; if(HAS_TRASH){ r.deleted_at = f.deletedAt ? new Date(f.deletedAt).toISOString() : null; r.deleted_status = f.deletedStatus || null; } return r; }
function rowToFunnel(r, st){ return {deletedAt:r.deleted_at ? Date.parse(r.deleted_at) : null, deletedStatus:r.deleted_status || null, id:r.id, name:r.name, slug:r.slug, overviewColor:r.overview_color || '', status:r.status, clientId:r.client_id, shared:r.shared, published:r.published || null, versions:HAS_VT ? [] : (r.versions || []), theme:Object.assign({}, T.THEME_BASE, r.theme||{}), settings:r.settings||{}, pages:r.pages||[], createdAt:Date.parse(r.created_at), updatedAt:Date.parse(r.updated_at), stats:st || {views:0, starts:0, completes:0, pages:{}, daily:{}}}; }
var LEAD_COLS = ['id','funnelId','funnelName','name','email','phone','total','status','notes','createdAt'];
function leadToRow(l){ var data = {}; Object.keys(l).forEach(function(k){ if(LEAD_COLS.indexOf(k) < 0) data[k] = l[k]; }); return {id:l.id, funnel_id:l.funnelId || null, funnel_name:l.funnelName || '', name:l.name || null, email:l.email || null, phone:l.phone || null, total:l.total || 0, status:l.status || 'neu', notes:l.notes || '', data:data, created_at:new Date(l.createdAt||Date.now()).toISOString()}; }
function rowToLead(r){ return Object.assign({}, r.data || {}, {id:r.id, funnelId:r.funnel_id, funnelName:r.funnel_name, name:r.name, email:r.email, phone:r.phone, total:+r.total || 0, status:r.status, notes:r.notes || '', createdAt:Date.parse(r.created_at)}); }
function clientToRow(c){ return {id:c.id, name:c.name, logo:c.logo || null, contact:c.contact || null, data:c.data || {}, created_at:new Date(c.createdAt||Date.now()).toISOString()}; }
function rowToClient(r){ return {id:r.id, name:r.name, logo:r.logo || '', contact:r.contact || '', data:r.data || {}, createdAt:Date.parse(r.created_at)}; }
function settingsPayload(){ var o = {brand:db.brand, defaults:db.defaults, fonts:db.fonts}; if(db.accent) o.accent = db.accent; if(db.landing) o.landing = db.landing; if(db.funnelOrder) o.funnelOrder = db.funnelOrder.filter(function(id){ return db.funnels.some(function(f){ return f.id === id; }); }); return o; }

/* ---- Sofortstart: letzter Stand aus dem Browser (IndexedDB), danach im Hintergrund frisch laden ----
   Nur für das angemeldete Konto, beim Abmelden gelöscht. Während der frische Stand lädt, wird nichts gespeichert;
   Änderungen in dieser Zeit werden danach übernommen (außer das Gleiche wurde inzwischen woanders geändert). */
var BOOTC = {
  open:function(){ return this.p || (this.p = new Promise(function(res, rej){ var r = indexedDB.open('taptell-boot', 1); r.onupgradeneeded = function(){ r.result.createObjectStore('c'); }; r.onsuccess = function(){ res(r.result); }; r.onerror = function(){ rej(r.error); }; }).catch(function(e){ BOOTC.p = null; throw e; })); },
  get:async function(k){ try{ var d = await this.open(); return await new Promise(function(res){ var g = d.transaction('c').objectStore('c').get(k); g.onsuccess = function(){ res(g.result || null); }; g.onerror = function(){ res(null); }; }); }catch(e){ return null; } },
  put:async function(k, v){ try{ var d = await this.open(); d.transaction('c', 'readwrite').objectStore('c').put(v, k); }catch(e){} },
  clear:async function(){ try{ var d = await this.open(); d.transaction('c', 'readwrite').objectStore('c').clear(); }catch(e){} }
};
var CACHE_R = null, STALE = false, STALE_SAVE = false, cacheT = null;
function cacheKey(){ return S.user ? 'u:' + S.user.id : ''; }
/* Zwischenspeicher auf den aktuellen Stand bringen: gelesene Zeilen + eigene Änderungen (wie sie gespeichert wurden) */
function cacheSoon(){
  if(!REMOTE || !CACHE_R || !S.user || STALE) return;
  clearTimeout(cacheT);
  cacheT = setTimeout(function(){
    if(!CACHE_R || !S.user || STALE) return;
    var merge = function(rows, items, toRow){ var by = {}; rows.forEach(function(r){ by[r.id] = r; }); return items.map(function(x){ return Object.assign({}, by[x.id] || {}, toRow(x)); }); };
    var R = Object.assign({}, CACHE_R, {
      funnels:merge(CACHE_R.funnels, db.funnels.concat(db.trash || []), function(f){ var r = funnelToRow(f); delete r.published; r.overview_color = f.overviewColor || null; if(HAS_VT) delete r.versions; return r; }),
      leads:merge(CACHE_R.leads, db.leads, leadToRow), clients:merge(CACHE_R.clients, db.clients || [], clientToRow), lists:merge(CACHE_R.lists, db.lists || [], listToRow),
      stats:db.funnels.map(function(f){ var st = f.stats || {}; return {funnel_id:f.id, views:st.views || 0, starts:st.starts || 0, completes:st.completes || 0, pages:st.pages || {}, daily:st.daily || {}}; }),
      settings:Object.assign({}, CACHE_R.settings, settingsPayload())
    });
    CACHE_R = R; BOOTC.put(cacheKey(), {v:1, at:Date.now(), user:S.user, R:R});
  }, 1500);
}
/* Änderungen aus der Wartezeit auf den frischen Stand legen */
function mergeStale(prev, prevSnap, settingsChanged, oldR, R){
  var lost = [];
  var same = function(a, b){ return JSON.stringify(a) === JSON.stringify(b); };
  var rowsBy = function(rows){ var m = {}; (rows || []).forEach(function(r){ m[r.id] = r; }); return m; };
  [['funnels', funnelToRow, 'funnels'], ['leads', leadToRow, 'leads'], ['clients', clientToRow, 'clients'], ['lists', listToRow, 'recipient_lists']].forEach(function(c){
    var key = c[0], toRow = c[1], snap = prevSnap[c[2]] || {}, mine = prev[key] || [], o = rowsBy(oldR[key]), n = rowsBy(R[key]);
    var changed = mine.filter(function(x){ return JSON.stringify(toRow(x)) !== snap[x.id]; });
    var gone = Object.keys(snap).filter(function(id){ return !mine.some(function(x){ return x.id === id; }); });
    changed.forEach(function(x){
      if(o[x.id] && !same(o[x.id], n[x.id])){ lost.push(x.name || 'Eintrag'); return; } /* woanders geändert: der neuere Stand gewinnt */
      var list = db[key] || (db[key] = []), i = list.findIndex(function(y){ return y.id === x.id; });
      if(key === 'funnels' && i >= 0){ x.stats = list[i].stats; if(!x.published) x.published = list[i].published; }
      if(i >= 0) list[i] = x; else list.unshift(x);
    });
    gone.forEach(function(id){ if(o[id] && !same(o[id], n[id])) return; db[key] = (db[key] || []).filter(function(y){ return y.id !== id; }); });
  });
  if(settingsChanged && same(oldR.settings, R.settings)) ['brand', 'defaults', 'fonts', 'accent', 'landing', 'funnelOrder'].forEach(function(k){ if(prev[k] !== undefined) db[k] = prev[k]; });
  if(lost.length) toast('Inzwischen woanders geändert, darum nicht übernommen: ' + lost.slice(0, 3).join(', '));
}
async function afterLogin(u, fromCache){
  clearTimeout(timeoutRetry); timeoutRetry = null; lastSaveError = ''; setSaved(true);
  var C = fromCache ? await BOOTC.get('u:' + u.id) : null;
  if(C && (C.v !== 1 || !C.R || !C.user || Date.now() - C.at > 7 * 864e5)) C = null;
  if(C){
    /* Sofort anzeigen; Speichern wartet, bis der frische Stand da ist */
    S.user = C.user; CACHE_R = C.R; STALE = true;
    try{ applyRemote(C.R); fromHash(); if(S.view === 'editor' && !getF(S.fid)) S.view = 'funnels'; render(); }catch(e){ console.warn('Zwischenspeicher übersprungen:', e); C = null; STALE = false; }
  }
  var pr = await sb.from('profiles').select('*').eq('id', u.id).maybeSingle();
  if(!pr.error && !pr.data || pr.error && !C){ STALE = false; BOOTC.clear(); await sb.auth.signOut(); toast('Für dieses Konto ist kein Zugang eingerichtet.'); S.user = null; db = emptyDb(); return render(); }
  if(pr.data){
    var nu = {id:u.id, email:u.email, name:pr.data.name || '', role:pr.data.role, clientId:pr.data.client_id, avatar:pr.data.avatar || '', pushPrefs:pr.data.push_prefs || {}};
    var roleChanged = C && (C.user.role !== nu.role || C.user.clientId !== nu.clientId);
    if(C){ Object.keys(nu).forEach(function(k){ S.user[k] = nu[k]; }); } else S.user = nu;
    if(roleChanged) S.as = null;
  }
  return finishFresh(u, C);
}
async function finishFresh(u, C){
  /* Laden mit bis zu 3 neuen Versuchen. Scheitert es ganz, keine leere Oberfläche zeigen (dort würde man versehentlich arbeiten), sondern einen klaren Hinweis. */
  var loadErr = null, R = null;
  for(var attempt = 0; attempt < 4; attempt++){
    try{ R = await fetchRemote(); loadErr = null; break; }
    catch(e){ loadErr = e; if(attempt === 3) break; if(!C) $('#app').innerHTML = '<div class="login"><div style="color:var(--mut);text-align:center">Supabase antwortet gerade nicht zuverlässig.<br>Neuer Versuch '+(attempt + 1)+' von 3 …</div></div>'; await new Promise(function(r){ setTimeout(r, [1500, 4000, 8000][attempt]); }); }
  }
  if(loadErr){
    if(C){ if(!C.warned){ C.warned = 1; toast('Keine Verbindung zur Datenbank. Du siehst den letzten Stand, Änderungen werden noch nicht gespeichert.'); } setTimeout(function(){ if(STALE && S.user && S.user.id === u.id) finishFresh(u, C); }, 15000); return; }
    $('#app').innerHTML = '<div class="login"><div class="lcard" style="text-align:center"><h2 style="margin:0 0 8px">Daten konnten nicht geladen werden</h2><p class="hint" style="margin:0 0 16px">Die Datenbank (Supabase) antwortet gerade nicht. Deine Daten sind sicher – bitte gleich noch einmal versuchen.<br><small>'+esc(String(loadErr.message || loadErr).slice(0, 160))+'</small></p><button class="btn pri" onclick="location.reload()">Erneut versuchen</button></div></div>'; return;
  }
  if(STALE && C){
    var prev = db, prevSnap = SNAP, settingsChanged = JSON.stringify(settingsPayload()) !== SNAP.settings;
    applyRemote(R);
    mergeStale(prev, prevSnap, settingsChanged, C.R, R);
  } else applyRemote(R);
  STALE = false; CACHE_R = R;
  BOOTC.put('u:' + u.id, {v:1, at:Date.now(), user:S.user, R:R});
  if(!C){ fromHash(); } /* erst jetzt sind die Funnels da: Editor- und Analytics-Adressen wieder öffnen */
  if(S.view === 'editor' && !getF(S.fid)) S.view = 'funnels';
  /* Im Editor nicht neu aufbauen, wenn sich am offenen Funnel nichts geändert hat (Eingabefeld behält den Fokus) */
  var keepEd = C && S.view === 'editor' && (function(){ var a = (C.R.funnels || []).filter(function(r){ return r.id === S.fid; })[0], b = (R.funnels || []).filter(function(r){ return r.id === S.fid; })[0]; return a && b && JSON.stringify(a) === JSON.stringify(b); })();
  if(keepEd) pubUi(); else render();
  if(STALE_SAVE){ STALE_SAVE = false; save(true); }
  loadPublished(); liveStart(); errLoad();
}
function notesJoin(rows, priv){ var by = {}; priv.forEach(function(p){ by[p.client_id] = p.notes; }); rows.forEach(function(r){ if(by[r.id]) r.data = Object.assign({}, r.data, {notes:by[r.id]}); }); return rows; }
async function fetchRemote(){
  /* Ohne Live-Stand (published): der ist so groß wie der Entwurf und wird erst nach dem ersten Anzeigen nachgeladen (loadPublished) */
  var q = await Promise.all([sb.from('clients').select('*'), funnelQuery(), sb.from('leads').select('*').order('created_at', {ascending:false}).limit(10000), sb.rpc('funnel_stats'), sb.from('app_settings').select('data').eq('id', 1).maybeSingle(), realAdmin() ? sb.from('profiles').select('*') : Promise.resolve({data:[]}), realAdmin() ? sb.from('recipient_lists').select('*') : Promise.resolve({data:[]}), funnelSource().select('published').limit(0), sb.from('funnel_versions').select('id').limit(0)]);
  if(q[6].error){ console.warn('recipient_lists:', q[6].error.message); q[6] = {data:[]}; } /* Tabelle erst nach automation.sql vorhanden */
  if(q[1].error && HAS_TRASH !== false && /deleted_/.test(q[1].error.message || '')){ HAS_TRASH = false; q[1] = await funnelQuery(); }
  else if(!q[1].error && HAS_TRASH === null) HAS_TRASH = true;
  q.slice(0, 7).forEach(function(r){ if(r.error) throw r.error; });
  if(realAdmin()){
    /* Notizen „nur für dich“ liegen getrennt (supabase/kundennotizen.sql), Kunden können sie nicht lesen. Beim Speichern trennt die Datenbank sie wieder ab.
       Schlägt nur dieses Laden fehl, nicht mit leeren Notizen weiterarbeiten; fehlt die Tabelle noch, stehen sie in der Kundenzeile. */
    var pv = await sb.from('client_private').select('client_id,notes');
    if(pv.error && !/client_private/.test(pv.error.message || '')) throw pv.error;
    notesJoin(q[0].data || [], pv.data || []);
  }
  return {hasTrash:HAS_TRASH,clients:q[0].data || [], funnels:q[1].data || [], leads:q[2].data || [], stats:q[3].data || [], settings:(q[4].data && q[4].data.data) || {}, profiles:q[5].data || [], lists:q[6].data || [], hasPub:!q[7].error, hasVt:!q[8].error};
}
/* Gelesene Zeilen in den Arbeitsstand übernehmen – gleich ob frisch geladen oder aus dem Zwischenspeicher */
function applyRemote(R){
  markOwnDevice();
  var stats = {}; R.stats.forEach(function(r){ stats[r.funnel_id] = {views:+r.views || 0, starts:+r.starts || 0, completes:+r.completes || 0, pages:r.pages || {}, daily:r.daily || {}}; });
  var set = R.settings || {};
  db = emptyDb();
  HAS_PUB = R.hasPub; HAS_VT = R.hasVt; PUB_PENDING = HAS_PUB;
  db.clients = R.clients.map(rowToClient);
  savedOverviewColors.clear();
  R.funnels.forEach(function(r){ if(r.overview_color) savedOverviewColors.set(r.id, r.overview_color); });
  if(R.hasTrash != null) HAS_TRASH = R.hasTrash;
  db.funnels = R.funnels.filter(function(r){ return !r.deleted_at; }).map(function(r){ return rowToFunnel(r, stats[r.id]); }).sort(function(a, b){ return b.updatedAt - a.updatedAt; });
  db.trash = R.funnels.filter(function(r){ return r.deleted_at; }).map(function(r){ return rowToFunnel(r, stats[r.id]); }).sort(function(a, b){ return b.deletedAt - a.deletedAt; });
  db.leads = R.leads.map(rowToLead);
  db.lists = R.lists.map(rowToList);
  db.users = R.profiles.map(function(p){ return {id:p.id, email:p.email, name:p.name, role:p.role, clientId:p.client_id, avatar:p.avatar || ''}; });
  if(set.brand) db.brand = set.brand; if(set.defaults) db.defaults = set.defaults; if(set.fonts) db.fonts = set.fonts; db.landing = set.landing === 'b' ? 'b' : 'a'; db.accent = accentOk(set.accent || ''); applyAccent(db.accent);
  /* Eigene Reihenfolge aus der Übersicht; neue Funnels (noch nicht einsortiert) stehen vorne */
  if(Array.isArray(set.funnelOrder)){ db.funnelOrder = set.funnelOrder; var fo = {}; set.funnelOrder.forEach(function(id, i){ fo[id] = i + 1; }); db.funnels = db.funnels.map(function(f, i){ return [f, fo[f.id] || 0, i]; }).sort(function(a, b){ return a[1] - b[1] || a[2] - b[2]; }).map(function(x){ return x[0]; }); }
  SNAP = {funnels:{}, leads:{}, clients:{}, recipient_lists:{}, settings:JSON.stringify(settingsPayload())};
  db.lists.forEach(function(l){ SNAP.recipient_lists[l.id] = JSON.stringify(listToRow(l)); });
  db.funnels.concat(db.trash || []).forEach(function(f){ SNAP.funnels[f.id] = JSON.stringify(funnelToRow(f)); VSNAP[f.id] = JSON.stringify((f.versions || []).map(function(v){ return v.id; })); });
  db.leads.forEach(function(l){ SNAP.leads[l.id] = JSON.stringify(leadToRow(l)); });
  db.clients.forEach(function(c){ SNAP.clients[c.id] = JSON.stringify(clientToRow(c)); });
  ensureFonts();
}
/* Bestehende Datensätze gezielt aktualisieren: Live-Stand und eingebettete Bilder
   gehören nur in den Request, wenn sich die jeweilige Spalte geändert hat. */
var BIGWARN = {};
/* ---- Bilder als eigene Dateien (Bildspeicher „media“, ausgeliefert unter taptell.de/m/…) ----
   Vor dem Speichern werden eingebettete Bilder hochgeladen und durch ihre Adresse ersetzt. Der Name ist die
   Prüfsumme des Bildes (wie bei api/f.js), gleiche Bilder liegen also nur einmal da. Klappt etwas nicht,
   bleibt das Bild eingebettet – der Funnel funktioniert dann genau wie bisher. */
var MEDIA_BASE = 'https://taptell.de/m/', LIFT_MIN = 4096, LIFTED = new Map(), LIFT_OK = null;
var LIFT_RX = /^data:image\/(png|jpe?g|webp|gif|avif);base64,/i;
async function liftName(d){
  var b = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(d));
  var h = Array.from(new Uint8Array(b)).slice(0, 8).map(function(x){ return x.toString(16).padStart(2, '0'); }).join('');
  var t = LIFT_RX.exec(d)[1].toLowerCase(), ext = t === 'jpeg' ? 'jpg' : t;
  return h + (t === 'webp' && FP.animData(d) ? '-a' : '') + '.' + ext;
}
function liftBlob(d){ var m = /^data:([^;]+);base64,(.*)$/.exec(d), bin = atob(m[2]), u = new Uint8Array(bin.length); for(var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Blob([u], {type:m[1]}); }
function imgLoads(url){ return new Promise(function(res){ var im = new Image(), t = setTimeout(function(){ res(false); }, 15000); im.onload = function(){ clearTimeout(t); res(im.naturalWidth > 0); }; im.onerror = function(){ clearTimeout(t); res(false); }; im.src = url; }); }
async function liftOne(d){
  if(LIFTED.has(d)) return LIFTED.get(d);
  var name = await liftName(d);
  var up = await sb.storage.from('media').upload(name, liftBlob(d), {contentType:/^data:([^;]+)/.exec(d)[1], cacheControl:'31536000', upsert:false});
  if(up.error && !/exist|duplicate|409/i.test((up.error.message || '') + ' ' + (up.error.statusCode || ''))) throw up.error;
  var url = MEDIA_BASE + name;
  /* Beim ersten Bild einmal prüfen, ob die Adresse wirklich ausgeliefert wird – sonst bleibt alles eingebettet */
  if(LIFT_OK === null){ LIFT_OK = await imgLoads(url); if(!LIFT_OK) throw new Error('Bildadresse nicht erreichbar'); }
  LIFTED.set(d, url);
  return url;
}
async function liftImages(f){
  if(!REMOTE || !sb || !isAdmin() || LIFT_OK === false) return 0;
  var hits = [];
  (function walk(o){
    if(!o || typeof o !== 'object') return;
    Object.keys(o).forEach(function(k){ var v = o[k]; if(typeof v === 'string'){ if(v.length >= LIFT_MIN && LIFT_RX.test(v)) hits.push([o, k, v]); } else walk(v); });
  })([f.theme, f.settings, f.pages, f.published]);
  var n = 0;
  for(var i = 0; i < hits.length; i++){
    try{ var url = await liftOne(hits[i][2]); if(hits[i][0][hits[i][1]] === hits[i][2]){ hits[i][0][hits[i][1]] = url; n++; } }
    catch(e){ console.warn('Bild bleibt eingebettet:', e && e.message || e); if(LIFT_OK === false) break; }
  }
  if(n){ f._dirty = null; }
  return n;
}
/* Neues Bild sofort als Datei ablegen (Upload, Mediathek). Ohne Verbindung: eingebettet wie bisher. */
async function liftSrc(d){
  if(!REMOTE || !sb || !isAdmin() || LIFT_OK === false || typeof d !== 'string' || d.length < LIFT_MIN || !LIFT_RX.test(d)) return d;
  try{ return await liftOne(d); }catch(e){ return d; }
}
/* ---- Sofort live: nach dem Speichern die Funnel-Seite gezielt aus dem CDN löschen (api/frisch.js) ----
   PUB_MSG: Meldung, die erst erscheint, wenn der neue Stand wirklich ausgeliefert wird. */
var PUB_MSG = {};
function pubToast(f, msg){ if(REMOTE) PUB_MSG[f.id] = msg; else toast(msg); }
async function pubFresh(id){
  var msg = PUB_MSG[id], ok = false; delete PUB_MSG[id];
  if(/^https:/.test(location.protocol)) try{
    var s = await sb.auth.getSession(), tk = s.data && s.data.session && s.data.session.access_token;
    var ctl = new AbortController(), t = setTimeout(function(){ ctl.abort(); }, 6000);
    var r = await fetch('/api/frisch', {method:'POST', signal:ctl.signal, headers:{'Content-Type':'application/json', Authorization:'Bearer '+tk}, body:JSON.stringify({id:id})});
    clearTimeout(t); ok = r.ok && (await r.json()).ok === true;
  }catch(e){}
  if(msg) toast(ok ? msg : 'Veröffentlicht. Überall sichtbar in etwa einer Minute.');
}
async function syncFunnels(){
  var snapshots = SNAP.funnels;
  for(var f of db.funnels.concat(db.trash || [])){
    var row = funnelToRow(f), id = row.id, next = JSON.stringify(row);
    if(next === snapshots[id]) continue;
    if(await liftImages(f)){ row = funnelToRow(f); next = JSON.stringify(row); if(f.id === S.fid && S.view === 'editor') pubUi(); }
    var result;
    if(snapshots[id]){
      var previous = JSON.parse(snapshots[id]), patch = {};
      Object.keys(row).forEach(function(key){
        if(JSON.stringify(previous[key]) !== JSON.stringify(row[key])) patch[key] = row[key];
      });
      var psize = JSON.stringify(patch).length;
      if(psize > 3e6 && !BIGWARN[id]){ BIGWARN[id] = 1; toast('„'+f.name+'“ ist sehr groß ('+fmtSize(psize)+' pro Speichern) und kann abbrechen. Funnel → Ladezeit → „Bilder verkleinern“.'); }
      result = await sb.from('funnels').update(patch).eq('id', id).select('id').single();
    } else {
      result = await sb.from('funnels').upsert(row);
    }
    if(result.error) throw result.error;
    var known = !!snapshots[id]; snapshots[id] = next;
    /* Nur wenn sich für Besucher etwas ändert, nicht bei jedem Autospeichern */
    if(known ? patch.published !== undefined || patch.status || patch.slug : row.status === 'live') pubFresh(id);
  }
  var seen = new Set(db.funnels.concat(db.trash || []).map(function(f){ return f.id; }));
  var removed = Object.keys(snapshots).filter(function(id){ return !seen.has(id); });
  if(removed.length){
    var deleted = await sb.from('funnels').delete().in('id', removed);
    if(deleted.error) throw deleted.error;
    removed.forEach(function(id){ delete snapshots[id]; delete VSNAP[id]; savedOverviewColors.delete(id); });
  }
}
var VSKIP = {}, VWARN = {}, VMAX = 2.5e6; /* ab ca. 2,5 MB pro Stand überschreitet Supabase das Zeitlimit */
async function syncVersions(){
  if(!HAS_VT) return; /* ohne Tabelle bleiben Backups lokal – kein großes Schreiben mehr in eine Zelle (Timeout) */
  for(var f of db.funnels){
    var fresh = (f.versions || []).filter(function(v){ return !VSAVED[v.id] && !VSKIP[v.id] && !v._remote; });
    if(!fresh.length) continue;
    var rows = fresh.map(function(v){ return {id:v.id, funnel_id:f.id, at:new Date(v.at).toISOString(), kind:v.kind === 'publish' ? 'publish' : 'auto', label:v.label || null, data:{name:v.name, theme:v.theme, settings:v.settings, pages:v.pages}}; });
    /* Zu große Stände (meist eingebettete PNG-Fotos) nicht hochladen: sie laufen in den Timeout und blockieren sonst jedes Speichern.
       Sie bleiben im Browser erhalten; nach „Bilder verkleinern“ klappt das Backup wieder. */
    var tooBig = 0;
    for(var i = 0; i < rows.length; i++){
      var size = JSON.stringify(rows[i].data).length;
      if(size > VMAX){ VSKIP[rows[i].id] = 1; tooBig = Math.max(tooBig, size); continue; }
      var ins = await sb.from('funnel_versions').upsert(rows[i]);
      if(ins.error){ if(ins.error.code === '57014' || /statement timeout/i.test(ins.error.message || '')){ VSKIP[rows[i].id] = 1; tooBig = Math.max(tooBig, size); continue; } throw ins.error; }
      VSAVED[rows[i].id] = 1;
    }
    if(tooBig && !VWARN[f.id]){ VWARN[f.id] = 1; toast('Backup für „'+f.name+'“ übersprungen: '+fmtSize(tooBig)+' zu groß. Funnel → Ladezeit → „Bilder verkleinern“, dann klappt es wieder.'); }
    /* behalten: 4 Veröffentlichungen + 8 automatische Stände */
    var list = await sb.from('funnel_versions').select('id,kind').eq('funnel_id', f.id).order('at', {ascending:false});
    if(list.error) throw list.error;
    var pub = 0, auto = 0, drop = (list.data || []).filter(function(v){ return v.kind === 'publish' ? ++pub > 4 : ++auto > 8; }).map(function(v){ return v.id; });
    if(drop.length){ var del = await sb.from('funnel_versions').delete().in('id', drop); if(del.error) throw del.error; }
  }
}
async function loadVersions(f){
  if(!HAS_VT || !sb) return f.versions || [];
  var r = await sb.from('funnel_versions').select('*').eq('funnel_id', f.id).order('at', {ascending:false}).limit(12);
  if(r.error) throw r.error;
  var remote = (r.data || []).map(function(x){ VSAVED[x.id] = 1; return Object.assign({id:x.id, at:Date.parse(x.at), kind:x.kind, label:x.label || '', _remote:true}, x.data || {}); });
  var local = (f.versions || []).filter(function(v){ return !remote.some(function(x){ return x.id === v.id; }); });
  f.versions = local.concat(remote).sort(function(a, b){ return b.at - a.at; });
  return f.versions;
}
async function syncTable(table, list, toRow, onlyCols){
  var snap = SNAP[table], seen = {}, ups = [], pend = {};
  list.forEach(function(o){ var r = toRow(o), h = JSON.stringify(r); seen[r.id] = 1; if(snap[r.id] !== h){ ups.push(r); pend[r.id] = h; } });
  var dels = onlyCols ? [] : Object.keys(snap).filter(function(id){ return !seen[id]; });
  if(ups.length){
    if(onlyCols){ for(var i=0;i<ups.length;i++){ var patch = {}; onlyCols.forEach(function(k){ patch[k] = ups[i][k]; }); var r1 = await sb.from(table).update(patch).eq('id', ups[i].id); if(r1.error) throw r1.error; } }
    else { var r2 = await sb.from(table).upsert(ups); if(r2.error) throw r2.error; }
    Object.keys(pend).forEach(function(id){ snap[id] = pend[id]; });
  }
  if(dels.length){ var r3 = await sb.from(table).delete().in('id', dels); if(r3.error) throw r3.error; dels.forEach(function(id){ delete snap[id]; }); }
}
/* Separater PATCH: Eine Markierung berührt weder den Entwurf noch den Live-Stand. */
var savedOverviewColors = new Map();
async function syncOverviewColors(){
  for(var f of db.funnels){
    var color = f.overviewColor || '';
    if(color === (savedOverviewColors.get(f.id) || '')) continue;
    var result = await sb.from('funnels').update({overview_color:color || null}).eq('id', f.id).select('id').single();
    if(result.error) throw result.error;
    if(color) savedOverviewColors.set(f.id, color); else savedOverviewColors.delete(f.id);
  }
}
var lastSaveError = '', timeoutRetry = null, netTries = 0;
/* Verbindung wieder da: ausstehende Änderungen sofort speichern */
window.addEventListener('online', function(){ if(sb && S.user && lastSaveError) syncRemote(); });
async function syncRemote(){
  if(!sb || !S.user) return;
  if(STALE){ STALE_SAVE = true; return; } /* frischer Stand lädt noch – danach wird gespeichert */
  if(syncing){ syncAgain = true; return; }
  syncing = true; setSaved(null);
  var stage = 'Kontakte';
  try{
    if(realAdmin()){
      await syncTable('clients', db.clients || [], clientToRow);
      if(fixSlugs()) toast('Doppelte Link-Adresse korrigiert – die Kopie hat jetzt eine eigene Adresse');
      stage = 'Funnel-Entwurf'; await syncFunnels();
      stage = 'App-Einstellungen';
      var sp = JSON.stringify(settingsPayload()); if(sp !== SNAP.settings){ var r = await sb.from('app_settings').upsert({id:1, data:settingsPayload()}); if(r.error) throw r.error; SNAP.settings = sp; }
      stage = 'Leads'; await syncTable('leads', db.leads, leadToRow);
      try{ await syncTable('recipient_lists', lists(), listToRow); }catch(e){ console.warn('recipient_lists:', e.message || e); }
      stage = 'Übersichtsfarben'; await syncOverviewColors();
      if(HAS_PUB){ stage = 'Versionsbackup'; await syncVersions(); }
    } else {
      await syncTable('leads', visibleLeads(), leadToRow, ['status','notes']);
    }
    if(!syncAgain && !saveT) setSaved(true);
    lastSaveError = ''; clearTimeout(timeoutRetry); timeoutRetry = null; netTries = 0;
    cacheSoon();
  }catch(e){
    setSaved(stage === 'Versionsbackup' ? 'backup' : false);
    var message = stage + ': ' + (e.message || e);
    /* Verbindungsabbruch („Failed to fetch“): automatisch erneut versuchen – nach 4, 12 und 30 Sekunden */
    var net = e instanceof TypeError || /failed to fetch|load failed|networkerror|network request failed|abort/i.test(String(e.message || e));
    if(net && netTries < 3 && timeoutRetry === null){
      var wait = [4000, 12000, 30000][netTries++], owner0 = S.user, db0 = db;
      if(netTries === 1) toast('Verbindung unterbrochen – Speichern wird gleich erneut versucht');
      timeoutRetry = setTimeout(function(){ timeoutRetry = null; if(S.user === owner0 && db === db0) syncRemote(); }, wait);
      lastSaveError = message; syncing = false; return;
    }
    if(!net) errReport('Speichern: ' + message, e.stack);
    if(message !== lastSaveError) toast('Speichern fehlgeschlagen – ' + (net ? stage + ': Keine Verbindung zum Server. Deine Änderungen bleiben hier offen, bis es klappt.' : message));
    if((e.code === '57014' || /statement timeout/i.test(e.message)) && timeoutRetry === null){
      var owner = S.user, sessionDb = db;
      timeoutRetry = setTimeout(function(){
        if(S.user === owner && db === sessionDb) syncRemote();
      }, 5000);
    }
    lastSaveError = message;
  }
  syncing = false;
  if(syncAgain){ syncAgain = false; syncRemote(); }
}
async function bootRemote(){
  $('#app').innerHTML = '<div class="login"><div style="color:var(--mut)">Lädt …</div></div>';
  try{ await loadScript(SUPABASE_JS, SUPABASE_JS_SRI); }catch(e){ $('#app').innerHTML = '<div class="login"><div class="lcard">Supabase konnte nicht geladen werden.</div></div>'; return; }
  /* Jede Anfrage bekommt ein Zeitlimit: hängt Supabase, bricht sie ab und wird erneut versucht, statt ewig zu warten */
  var timedFetch = function(url, opts){
    opts = opts || {}; var m = String(opts.method || 'GET').toUpperCase(), ms = m === 'GET' || m === 'HEAD' ? 20000 : 60000;
    if(opts.signal || typeof AbortController === 'undefined') return fetch(url, opts);
    var ac = new AbortController(), t = setTimeout(function(){ ac.abort(); }, ms);
    return fetch(url, Object.assign({}, opts, {signal:ac.signal})).finally(function(){ clearTimeout(t); });
  };
  sb = window.supabase.createClient(CONFIG.supabaseUrl, CONFIG.supabaseAnonKey, {global:{fetch:timedFetch}});
  var invite = /type=(invite|recovery|signup)/.test(location.hash + location.search);
  sb.auth.onAuthStateChange(function(ev){ if(ev === 'PASSWORD_RECOVERY'){ S.needPw = true; render(); } });
  var r = await sb.auth.getSession(), session = r.data && r.data.session;
  if(/access_token|type=/.test(location.hash)){ try{ history.replaceState(null, '', location.pathname + '#funnels'); }catch(e){} }
  if(session){ if(invite) S.needPw = true; await afterLogin(session.user, !invite); } else render();
}
window.addEventListener('beforeunload', function(e){ if(REMOTE && (syncing || saveT)){ e.preventDefault(); e.returnValue = ''; } });


/* ================= Neue Eingänge von selbst =================
   Solange das Dashboard sichtbar ist, jede Minute kurz nachsehen; beim Zurückkommen sofort. Eigene, noch nicht
   gespeicherte Änderungen gewinnen immer. Neu aufgebaut wird nur, wenn gerade nichts getippt wird und kein Fenster offen ist. */
var LIVE = {on:false, busy:false, at:0, n:0, statsAt:0, dirty:false, down:false, unseen:0, title:''};
/* had = Abgleich-Stand beim Start der Abfrage. Was sich seitdem hier geändert hat (gespeichert, gelöscht), bleibt unberührt. */
function liveMerge(rows, had){
  var by = {}, fresh = [], changed = 0; db.leads.forEach(function(l){ by[l.id] = l; });
  rows.forEach(function(r){
    var l = rowToLead(r), h = JSON.stringify(leadToRow(l)), mine = by[l.id], snap = SNAP.leads[l.id];
    if(had[l.id] !== snap) return;
    if(!mine){ if(snap) return; db.leads.push(l); SNAP.leads[l.id] = h; fresh.push(l); }
    else if(snap !== h && JSON.stringify(leadToRow(mine)) === snap){ Object.keys(mine).forEach(function(k){ delete mine[k]; }); Object.assign(mine, l); SNAP.leads[l.id] = h; changed++; }
  });
  if(fresh.length) db.leads.sort(function(a, b){ return b.createdAt - a.createdAt; });
  return {fresh:fresh, changed:changed};
}
function liveQuiet(){ var a = document.activeElement; return !LIVE.down && !$('.mbg,.drw,.dd,.fnd,.pvw') && !(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) && !String(getSelection && getSelection() || ''); }
function livePaint(){
  if(!LIVE.dirty || !S.user) return;
  if(['home','funnels','contacts','feedback'].indexOf(S.view) < 0){ LIVE.dirty = S.view === 'editor' ? false : LIVE.dirty; return; }
  if(!liveQuiet()){ if($('.drw.ld')) S.ldDirty = true; return; }
  LIVE.dirty = false;
  var m = $('#main'), y = window.scrollY, my = m ? m.scrollTop : 0, f = document.activeElement, key = f && f.dataset && f.dataset.a ? '[data-a="'+f.dataset.a+'"]'+(f.dataset.id ? '[data-id="'+f.dataset.id+'"]' : f.dataset.v ? '[data-v="'+f.dataset.v+'"]' : '') : '';
  render(); window.scrollTo(0, y); if($('#main')) $('#main').scrollTop = my;
  if(key){ var el = $(key); if(el) el.focus({preventScroll:true}); }
}
function liveTitle(){ if(!LIVE.title) LIVE.title = document.title; document.title = (LIVE.unseen ? '(' + LIVE.unseen + ') ' : '') + LIVE.title; }
async function liveTick(full){
  if(!REMOTE || !sb || !S.user || STALE || LIVE.busy || syncing || saveT || lastSaveError || document.hidden || navigator.onLine === false) return;
  LIVE.busy = true; LIVE.at = Date.now();
  var owner = S.user, db0 = db, had = Object.assign({}, SNAP.leads), newest = db.leads.reduce(function(m, l){ return Math.max(m, l.createdAt || 0); }, 0);
  try{
    full = full || !newest || ++LIVE.n % 5 === 0; /* jedes fünfte Mal auch Status und Notizen der letzten 200 Einträge */
    var q = sb.from('leads').select('*').order('created_at', {ascending:false}).limit(200);
    var r = await (full ? q : q.gt('created_at', new Date(newest).toISOString()));
    if(r.error || S.user !== owner || db !== db0) return;
    var M = liveMerge(r.data || [], had);
    if(M.fresh.length || Date.now() - LIVE.statsAt > 3e5){
      var st = await sb.rpc('funnel_stats'); LIVE.statsAt = Date.now();
      if(!st.error && db === db0) (st.data || []).forEach(function(x){ var f = getF(x.funnel_id); if(f) f.stats = {views:+x.views || 0, starts:+x.starts || 0, completes:+x.completes || 0, pages:x.pages || {}, daily:x.daily || {}}; });
    }
    if(M.fresh.length || M.changed){ LIVE.dirty = true; cacheSoon(); livePaint(); }
    var seen = {}; visibleLeads().forEach(function(l){ seen[l.id] = 1; });
    var mine = M.fresh.filter(function(l){ return seen[l.id]; });
    if(mine.length){
      if(document.hidden || !document.hasFocus()){ LIVE.unseen += mine.length; liveTitle(); }
      var l0 = mine.sort(function(a, b){ return b.createdAt - a.createdAt; })[0];
      toast(mine.length === 1 ? (isFb(l0) ? 'Neues Feedback' : 'Neuer Eingang') + ' von ' + (l0.name || 'Anonym') : mine.length + ' neue Eingänge', 'Ansehen', function(){
        if($('.mbg')) return; if(mine.length > 1 || S.view === 'editor') go(isFb(l0) ? 'feedback' : 'contacts'); if(mine.length === 1) openLead(l0.id); });
    }
  }catch(e){ /* offline oder Zeitlimit: beim nächsten Mal wieder */ }
  finally{ LIVE.busy = false; }
}
function liveStart(){
  if(LIVE.on) return; LIVE.on = true; LIVE.at = LIVE.statsAt = Date.now();
  setInterval(function(){ if(Date.now() - LIVE.at > 55000) liveTick(); livePaint(); }, 5000);
  var back = function(){ if(document.hidden) return; if(LIVE.unseen){ LIVE.unseen = 0; liveTitle(); } if(Date.now() - LIVE.at > 15000) liveTick(true); };
  document.addEventListener('visibilitychange', back); window.addEventListener('focus', back); window.addEventListener('online', back);
  document.addEventListener('pointerdown', function(){ LIVE.down = true; }, true);
  ['pointerup','pointercancel'].forEach(function(n){ document.addEventListener(n, function(){ LIVE.down = false; }, true); });
}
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
/* ================= Monatsbericht je Kunde =================
   Einstellung in clients.data.report = {on, to}. Versand am 1. des Monats über lead-notify (supabase/monatsbericht.sql).
   Zahlen und Mail kommen aus supabase/functions/_shared/report.mjs (hier TTReport), Vorschau und Versand sind also gleich. */
function reportFor(c, month){
  var fs = db.funnels.filter(function(f){ return f.clientId === c.id && f.shared; }), ids = fs.map(function(f){ return f.id; });
  var ls = db.leads.filter(function(l){ return ids.indexOf(l.funnelId) >= 0; }).map(function(l){ return {funnel_id:l.funnelId, created_at:new Date(l.createdAt).toISOString(), data:{fields:l.fields || [], test:l.test}}; });
  return TTReport.reportMail({client:c.name, data:TTReport.reportData({funnels:fs, leads:ls, month:month}), url:'https://taptell.de/app'});
}
function reportTab(c){
  var r = (c.data && c.data.report) || {}, now = TTReport.monthKey(Date.now()), last = TTReport.monthBefore(now), M = reportFor(c, last), cur = false;
  if(M.empty){ M = reportFor(c, now); cur = true; }
  return '<label class="tgl"><span>Monatsbericht per E-Mail senden</span><input type="checkbox" data-rep-on'+(r.on ? ' checked' : '')+'><span class="sw"></span></label>'
    + '<p class="hint" style="margin:0 0 14px">Am 1. des Monats: Anfragen, Bewertungen, Lob und Kritik aus allen freigeschalteten Funnels. Ohne Eingänge wird nichts verschickt.</p>'
    + '<div class="fld"><label>Empfänger</label><input class="inp" data-rep-to type="text" inputmode="email" autocapitalize="none" value="'+esc(r.to || '')+'" placeholder="'+esc(c.contact || 'info@kunde.de')+'"><div class="hint">'+(c.contact ? 'Leer lassen für '+esc(c.contact)+'.' : 'Mehrere Adressen mit Komma trennen.')+'</div></div>'
    + (M.empty ? '<div class="emptyp" style="padding:18px">'+I('mail', 18)+'<div>Noch keine Eingänge für eine Vorschau.</div></div>'
      : '<div class="dsec">Vorschau '+esc(TTReport.monthName(cur ? now : last))+(cur ? ' (läuft noch)' : '')+'</div><iframe class="repf" sandbox="" title="Vorschau des Monatsberichts"></iframe>'
        + (REMOTE ? '<button class="btn sm" data-rep-test="'+(cur ? now : last)+'" style="margin-top:10px">'+I('send', 13)+'Testmail an mich</button>' : ''));
}
function reportMount(el, c){ var fr = el.querySelector('.repf'); if(!fr) return; var now = TTReport.monthKey(Date.now()), M = reportFor(c, TTReport.monthBefore(now)); if(M.empty) M = reportFor(c, now); fr.srcdoc = M.html; }
function reportSet(c, k, v){ c.data = c.data || {}; c.data.report = Object.assign({}, c.data.report); c.data.report[k] = v; save(); }
async function reportTest(c, month, btn){
  btn.disabled = true;
  var r = await sb.functions.invoke('lead-notify', {body:{action:'report-test', client_id:c.id, month:month}}), err = r.error || (r.data && r.data.error);
  btn.disabled = false; toast(err ? 'Testmail nicht gesendet: ' + (err.message || err) : 'Testmail ist unterwegs');
}
/* ================= Marktplatz „TapTell Leads“ (Beta) =================
   Die Ansicht selbst ist eine eigene Seite (taptell.de/leads, src/markt/). Hier nur: Menüpunkt, Verkauf je Funnel, Zugang je Kunde.
   Alles läuft über die Funktionen aus supabase/leadmarkt.sql. Solange es die nicht gibt, ist im Dashboard nichts davon zu sehen. */
var MK = {on:false, buyer:false, key:null, mem:{f:{}, b:{}}};
async function mkCall(fn, args){
  if(REMOTE){ var r = await sb.rpc(fn, args || {}); if(r.error) throw new Error(r.error.message); return r.data; }
  /* Demo-Modus: nur im Speicher */
  var a = args || {}, m = MK.mem, b = function(id){ return m.b[id] = m.b[id] || {id:id, enabled:false, balance:0, branches:[], zips:[]}; };
  if(fn === 'market_me') return {admin:realAdmin(), client:a.p_client || !realAdmin() ? Object.assign({}, b(a.p_client || S.user.clientId)) : null};
  if(fn === 'market_funnel_get') return {config:m.f[a.p_funnel] || null, buyers:Object.keys(m.b).map(function(id){ return {id:id, name:(clientById(id) || {}).name}; })};
  if(fn === 'market_funnel_save') m.f[a.p_funnel] = a.p;
  if(fn === 'market_buyer_save') Object.assign(b(a.p_client), a.p);
  if(fn === 'market_topup') return b(a.p_client).balance += a.p_amount;
}
/* einmal je Login bzw. Kundenansicht prüfen, ob es den Marktplatz gibt und ob der Kunde freigeschaltet ist */
function mkCheck(){
  var key = S.user.id + '|' + (S.as || ''); if(MK.key === key) return; MK.key = key; MK.buyer = false;
  mkCall('market_me', S.as ? {p_client:S.as} : {}).then(function(r){
    if(MK.key !== key) return;
    MK.on = true; MK.buyer = !!(r.client && r.client.enabled);
    if((realAdmin() && !S.as) || MK.buyer){ if(S.view === 'editor') renderRight(); else if(!$('.mbg')) render(); }
  }, function(){ if(MK.key === key) MK.on = false; });
}
function mkNav(){ return isAdmin() ? MK.on : MK.buyer; }
function mkOpen(){ location.href = (REMOTE ? 'leads' : 'leads-demo.html') + (S.as ? '#als=' + encodeURIComponent(S.as) : ''); }
var mkCents = function(v){ var n = Math.round(parseFloat(String(v).replace(/\.(?=\d{3})/g, '').replace(',', '.')) * 100); return isFinite(n) ? n : 0; };
var mkEur = function(c){ return (c / 100).toLocaleString('de-DE', {minimumFractionDigits:c % 100 ? 2 : 0, maximumFractionDigits:2}); };
var mkPasses = function(t){ return /weiterge|weitergabe|weiterleit/i.test(t || ''); };
var MK_TEXT = 'Ich bin einverstanden, dass meine Angaben an einen passenden Fachbetrieb aus meiner Region weitergegeben werden und dieser mich telefonisch oder per E-Mail zu meiner Anfrage kontaktiert. Die Einwilligung kann ich jederzeit widerrufen.';

/* gleiche Rechnung wie market_price in supabase/leadmarkt.sql */
function mkPrice(top, min, score){ return !min || min >= top ? top : Math.max(100, Math.round((min + (top - min) * Math.min(1, Math.max(0, score - 40) / 60)) / 100) * 100); }
function mkSteps(c){ return c.min_price_cents >= c.price_cents ? 'Der Mindestpreis muss unter dem Höchstpreis liegen.' : 'Ergibt ' + [60, 80, 100].map(function(s){ return mkEur(mkPrice(c.price_cents, c.min_price_cents, s)) + ' € bei Score ' + s; }).join(', ') + '. Gilt für neue Anfragen.'; }

/* ---------- Funnel: Verkauf einrichten ---------- */
function mkSection(f){
  if(!isAdmin() || !MK.on) return '';
  return '<div class="psec"><h5>'+I('folder',13)+'Marktplatz <span class="tag">Beta</span></h5>' + (f.clientId
    ? '<div class="hint">Dieser Funnel gehört einem Kunden. Verkaufen lassen sich nur Anfragen aus internen Funnels.</div>'
    : '<button class="btn sm" style="width:100%;justify-content:center" data-a="mkFunnel">'+I('settings',13)+'Verkauf einrichten</button><div class="hint">Neue Anfragen auf dem Marktplatz anbieten: Preis, Vorschau und Score.</div>') + '</div>';
}
/* Fragen des Funnels und sinnvolle Vorbelegung */
function mkQuestions(f){
  var out = [];
  (f.pages || []).forEach(function(pg){ (pg.blocks || []).forEach(function(b){
    var p = b.props || {}; if(['choice','input','slider','rating','calendar','checkbox'].indexOf(b.type) < 0) return;
    var label = String(p.question || p.label || p.placeholder || pg.name || '').replace(/\*\*|==/g, '');
    out.push({key:FP.keyOf(b), type:b.type, label:label, text:p.text || '', num:p.inputType === 'number', zip:b.type === 'input' && /plz|postleit/i.test([p.key, p.label, p.placeholder, p.question].join(' ')), opts:b.type === 'choice' ? (p.options || []).map(function(o){ return o.label; }).filter(Boolean) : []});
  }); });
  return out;
}
function mkDefaults(qs){
  var zip = qs.filter(function(q){ return q.zip; })[0], cb = qs.filter(function(q){ return q.type === 'checkbox'; });
  return {enabled:false, branch:'', price_cents:0, max_buyers:1, days:7, zip_key:zip ? zip.key : '', consent_key:((cb.filter(function(q){ return mkPasses(q.text); })[0] || cb[0]) || {}).key || '',
    callback_key:(qs.filter(mkIsTime)[0] || {}).key || '', sms:false, preview_keys:qs.filter(mkShowable).map(function(q){ return q.key; }), signals:{}, client_prices:{}};
}
/* „Wann erreichen wir dich?“: Auswahlfrage mit mindestens zwei Zeitangaben */
function mkIsTime(q){ return q.opts.filter(function(o){ return /\buhr\b|vormittag|mittag|abend|morgens|jederzeit/i.test(o); }).length > 1; }
function mkShowable(q){ return !q.zip && (q.type === 'choice' || q.type === 'slider' || q.type === 'rating' || q.type === 'calendar' || (q.type === 'input' && q.num)); }
async function mkFunnelModal(f){
  var d; try{ d = await mkCall('market_funnel_get', {p_funnel:f.id}); }catch(e){ return toast(e.message); }
  var qs = mkQuestions(f), c = Object.assign(mkDefaults(qs), d.config || {}), sel = function(k, opts, empty){ return '<select class="inp" data-mk="'+k+'">'+(empty ? '<option value="">'+empty+'</option>' : '')+opts.map(function(o){ return '<option value="'+esc(o[0])+'"'+(String(c[k] || '') === String(o[0]) ? ' selected' : '')+'>'+esc(o[1])+'</option>'; }).join('')+'</select>'; };
  /* gelöschte Fragen nicht weiterschleppen */
  if(!qs.some(function(q){ return q.key === c.callback_key; })) c.callback_key = '';
  c.preview_keys = c.preview_keys.filter(function(k){ return qs.some(function(q){ return q.key === k; }); });
  Object.keys(c.signals).forEach(function(k){ if(!qs.some(function(q){ return q.key === k; })) delete c.signals[k]; });
  var body = function(){
    var zips = qs.filter(function(q){ return q.type === 'input'; }), cbs = qs.filter(function(q){ return q.type === 'checkbox'; }), cq = cbs.filter(function(q){ return q.key === c.consent_key; })[0], show = qs.filter(mkShowable), ch = qs.filter(function(q){ return q.opts.length > 1; });
    return '<label class="tgl"><span><b>Neue Anfragen verkaufen</b></span><input type="checkbox" data-mk="enabled"'+(c.enabled ? ' checked' : '')+'><span class="sw"></span></label>'
      + '<div class="row2"><div class="fld"><label>Branche</label>'+sel('branch', INDUSTRIES.map(function(x){ return [x, x]; }), 'Bitte wählen')+'</div><div class="fld"><label>'+(c.min_price_cents ? 'Höchstpreis bei Score 100 (€)' : 'Preis pro Lead (€)')+'</label><input class="inp" data-mk="price" inputmode="decimal" value="'+(c.price_cents ? mkEur(c.price_cents) : '')+'" placeholder="45"></div></div>'
      + '<label class="tgl"><span><b>Preis nach Score</b></span><input type="checkbox" data-mk="byscore"'+(c.min_price_cents ? ' checked' : '')+'><span class="sw"></span></label>'
      + (c.min_price_cents ? '<div class="fld"><label>Mindestpreis bis Score 40 (€)</label><input class="inp" data-mk="min" inputmode="decimal" value="'+mkEur(c.min_price_cents)+'"><div class="hint" data-mk-ex>'+mkSteps(c)+'</div></div>' : '<div class="hint" style="margin:-6px 0 12px">Gute Leads kosten mehr, schwache weniger.</div>')
      + '<div class="row2"><div class="fld"><label>Käufer pro Lead</label>'+sel('max_buyers', [[1,'Exklusiv, ein Käufer'],[2,'Bis zu 2'],[3,'Bis zu 3']])+'</div><div class="fld"><label>Im Angebot für</label>'+sel('days', [[1,'1 Tag'],[3,'3 Tage'],[7,'7 Tage'],[14,'14 Tage'],[30,'30 Tage']])+'</div></div>'
      + '<div class="dsec">Pflichtfelder</div><div class="row2"><div class="fld"><label>Postleitzahl</label>'+sel('zip_key', zips.map(function(q){ return [q.key, q.label]; }), 'Bitte wählen')+'</div><div class="fld"><label>Einwilligung zur Weitergabe</label>'+sel('consent_key', cbs.map(function(q){ return [q.key, q.text.replace(/\*\*|==|\[([^\]]+)\]\([^)]+\)/g, '$1').slice(0, 60)]; }), 'Bitte wählen')+'</div></div>'
      + (!zips.length || !cbs.length ? '<div class="callout warn">'+I('info',15)+'<div>Im Funnel fehlt noch '+[!zips.length ? 'ein Eingabefeld für die PLZ' : '', !cbs.length ? 'eine Checkbox für die Einwilligung' : ''].filter(Boolean).join(' und ')+'.</div></div>' : '')
      + (cq && mkPasses(cq.text) ? '' : '<div class="callout warn">'+I('info',15)+'<div>'+(cq ? 'Der gewählte Text nennt die Weitergabe an Betriebe nicht. ' : '')+'Erst mit einer Zustimmung zur Weitergabe lässt sich der Verkauf einschalten. Den Mustertext bitte rechtlich prüfen lassen.<br><button class="btn sm" style="margin-top:8px" data-mk-copy>Mustertext kopieren</button></div></div>')
      + '<div class="dsec">Vertrauen</div><div class="fld"><label>Wunschzeit für den Rückruf</label>'+sel('callback_key', ch.map(function(q){ return [q.key, q.label]; }), 'Keine')+'<div class="hint">Frage mit Antworten wie „17 bis 19 Uhr“. Käufer sehen sie vor dem Kauf.</div></div>'
      + '<label class="tgl"><span><b>Nummer per SMS bestätigen</b></span><input type="checkbox" data-mk="sms"'+(c.sms ? ' checked' : '')+'><span class="sw"></span></label><div class="hint" style="margin:-6px 0 12px">Nach dem Absenden kommt ein Code aufs Handy. Bestätigte Leads tragen ein Siegel. Wirkt erst, wenn der SMS-Versand im Marktplatz unter „Regeln“ an ist.</div>'
      + (show.length ? '<div class="dsec">Vor dem Kauf sichtbar</div><div class="mkch">'+show.map(function(q){ return '<button type="button" aria-pressed="'+(c.preview_keys.indexOf(q.key) >= 0)+'" data-mk-p="'+esc(q.key)+'">'+esc(q.label)+'</button>'; }).join('')+'</div><div class="hint">Name, Telefon, E-Mail und Freitext bleiben immer verborgen.</div>' : '')
      + (ch.length ? '<div class="dsec">Starke Antworten</div><div class="hint" style="margin:0 0 10px">Was spricht für einen guten Auftrag? Das hebt den Score.</div>'+ch.map(function(q){ return '<div class="fld"><label>'+esc(q.label)+'</label><div class="mkch">'+q.opts.map(function(o){ return '<button type="button" aria-pressed="'+((c.signals[q.key] || []).indexOf(o) >= 0)+'" data-mk-s="'+esc(q.key)+'" data-v="'+esc(o)+'">'+esc(o)+'</button>'; }).join('')+'</div></div>'; }).join('') : '')
      + (d.buyers.length ? '<div class="dsec">Eigener '+(c.min_price_cents ? 'Höchstpreis' : 'Preis')+' je Kunde</div>'+d.buyers.map(function(b){ return '<div class="crow"><b style="flex:1;min-width:0">'+esc(b.name)+'</b><input class="inp" style="width:110px" aria-label="Preis für '+esc(b.name)+' in Euro" inputmode="decimal" data-mk-c="'+esc(b.id)+'" value="'+(c.client_prices[b.id] != null ? mkEur(c.client_prices[b.id]) : '')+'" placeholder="Standard"></div>'; }).join('') : '');
  };
  modal({title:'Marktplatz', sub:f.name, size:'mid', body:'<div id="mkb">'+body()+'</div>', foot:'<button class="btn" data-close>Abbrechen</button><button class="btn pri" data-mk-ok>Speichern</button>', onOpen:function(el, close){
    el.addEventListener('click', async function(e){
      var x = e.target.closest('[data-mk-p],[data-mk-s],[data-mk-copy],[data-mk-ok]'), k, v, a, i; if(!x) return;
      if(x.hasAttribute('data-mk-copy')) return copyText(MK_TEXT, 'Mustertext kopiert');
      if(x.hasAttribute('data-mk-p') || x.hasAttribute('data-mk-s')){
        k = x.getAttribute('data-mk-p'); if(k){ a = c.preview_keys; v = k; } else { k = x.getAttribute('data-mk-s'); a = c.signals[k] = c.signals[k] || []; v = x.getAttribute('data-v'); }
        i = a.indexOf(v); if(i < 0) a.push(v); else a.splice(i, 1);
        x.setAttribute('aria-pressed', i < 0); return;
      }
      /* Reihenfolge der Vorschau = Reihenfolge im Funnel */
      c.preview_keys = qs.map(function(q){ return q.key; }).filter(function(q){ return c.preview_keys.indexOf(q) >= 0; });
      x.disabled = true;
      try{
        if(c.enabled && (!c.branch || !c.price_cents || !c.zip_key || !c.consent_key)) throw new Error('Es fehlen noch Branche, Preis, PLZ-Feld oder Einwilligung.');
        if(c.enabled && !mkPasses((qs.filter(function(q){ return q.key === c.consent_key; })[0] || {}).text)) throw new Error('Der Einwilligungstext muss die Weitergabe an Betriebe nennen.');
        if(c.min_price_cents && c.min_price_cents >= c.price_cents) throw new Error('Der Mindestpreis muss unter dem Höchstpreis liegen.');
        await mkCall('market_funnel_save', {p_funnel:f.id, p:c}); close();
        /* Der Player fragt nur nach dem Code, wenn es im veröffentlichten Funnel steht */
        var sms = !!(c.enabled && c.sms); if(sms !== !!(f.settings || {}).sms){ snap(true); f.settings = f.settings || {}; if(sms) f.settings.sms = true; else delete f.settings.sms; touch(); return toast('Gespeichert. Veröffentliche den Funnel, damit die SMS-Bestätigung ' + (sms ? 'startet' : 'endet') + '.'); }
        toast(c.enabled ? 'Neue Anfragen kommen jetzt auf den Marktplatz' : 'Gespeichert');
      }catch(err){ x.disabled = false; toast(err.message); }
    });
    el.addEventListener('input', function(e){ var x = e.target, k = x.getAttribute('data-mk'), b = x.getAttribute('data-mk-c'); if(k === 'price') c.price_cents = mkCents(x.value); if(k === 'min') c.min_price_cents = mkCents(x.value) || 100; if(k === 'price' || k === 'min'){ var ex = el.querySelector('[data-mk-ex]'); if(ex) ex.textContent = mkSteps(c); } if(b){ if(x.value.trim()) c.client_prices[b] = mkCents(x.value); else delete c.client_prices[b]; } });
    el.addEventListener('change', function(e){ var x = e.target, k = x.getAttribute('data-mk'); if(!k || k === 'price' || k === 'min') return; if(k === 'byscore'){ c.min_price_cents = x.checked ? Math.max(100, Math.round(c.price_cents * .4 / 100) * 100) : null; el.querySelector('#mkb').innerHTML = body(); return; } c[k] = k === 'enabled' || k === 'sms' ? x.checked : k === 'max_buyers' || k === 'days' ? +x.value : x.value; if(k === 'consent_key') el.querySelector('#mkb').innerHTML = body(); });
  }});
}

/* ---------- Kunde: Zugang, Gebiet, Guthaben ---------- */
function mkTab(){ return '<div id="mkt"><div class="hint">Wird geladen …</div></div>'; }
async function mkTabMount(el, c){
  var box = el.querySelector('#mkt'), b; if(!box) return;
  try{ b = (await mkCall('market_me', {p_client:c.id})).client || {enabled:false, balance:0, branches:[], zips:[]}; }catch(e){ box.innerHTML = '<div class="hint">'+esc(e.message)+'</div>'; return; }
  var store = async function(){ try{ await mkCall('market_buyer_save', {p_client:c.id, p:{enabled:b.enabled, branches:b.branches, zips:b.zips}}); }catch(e){ toast(e.message); } };
  box.innerHTML = '<label class="tgl"><span><b>Zugang zum Marktplatz</b></span><input type="checkbox" data-mb-on'+(b.enabled ? ' checked' : '')+'><span class="sw"></span></label><div class="hint" style="margin:-6px 0 4px">'+esc(c.name)+' sieht dann im Menü den Punkt „Marktplatz“ und kann dort Leads mit Guthaben freischalten.</div>'
    + '<div class="dsec">Branchen</div><div class="mkch">'+INDUSTRIES.map(function(x){ return '<button type="button" data-mb-b="'+esc(x)+'" aria-pressed="'+(b.branches.indexOf(x) >= 0)+'">'+esc(x)+'</button>'; }).join('')+'</div><div class="hint">Ohne Auswahl: alle Branchen.</div>'
    + '<div class="dsec">Gebiet</div><div class="fld"><label>PLZ oder Anfang davon</label><input class="inp" data-mb-z value="'+esc(b.zips.join(', '))+'" placeholder="90, 91, 9605" inputmode="text"><div class="hint">„90“ steht für alle PLZ, die mit 90 beginnen. Leer: ganz Deutschland.</div></div>'
    + '<div class="dsec">Testguthaben</div><div class="crow"><div style="flex:1"><b data-mb-bal>'+mkEur(b.balance)+' €</b><div class="sub">Verfügbar</div></div><input class="inp" style="width:110px" data-mb-a inputmode="decimal" placeholder="500" aria-label="Betrag in Euro"><button class="btn" data-mb-top>Aufladen</button></div>';
  box.addEventListener('click', async function(e){
    var x = e.target.closest('[data-mb-b],[data-mb-top]'); if(!x) return;
    if(x.hasAttribute('data-mb-b')){ var v = x.getAttribute('data-mb-b'), i = b.branches.indexOf(v); if(i < 0) b.branches.push(v); else b.branches.splice(i, 1); x.setAttribute('aria-pressed', i < 0); store(); return; }
    var inp = box.querySelector('[data-mb-a]'), n = mkCents(inp.value); if(!n) return toast('Bitte einen Betrag eingeben');
    x.disabled = true; try{ b.balance = await mkCall('market_topup', {p_client:c.id, p_amount:n, p_note:'Testguthaben'}); box.querySelector('[data-mb-bal]').textContent = mkEur(b.balance) + ' €'; inp.value = ''; toast('Guthaben gebucht'); }catch(err){ toast(err.message); } x.disabled = false;
  });
  box.addEventListener('change', function(e){
    var x = e.target; if(x.hasAttribute('data-mb-on')){ b.enabled = x.checked; store(); toast(x.checked ? 'Marktplatz freigeschaltet' : 'Zugang entfernt'); }
    if(x.hasAttribute('data-mb-z')){ var z = x.value.split(/[\s,;]+/).filter(Boolean); if(z.some(function(p){ return !/^\d{1,5}$/.test(p); })) return toast('Bitte nur PLZ oder ihren Anfang eingeben, z. B. 90, 9605'); b.zips = z; store(); toast('Gebiet gespeichert'); }
  });
}
/* ================= EVENTS ================= */
var ACT = {
  logout:function(){ logout(); },
  ccPreview:function(){ var ph = $('#canvas .phone'); FP.showConsent(F(), {preview:true, container:ph || null}); },
  capiTest:function(){ autoTest(F(), 'meta'); },
  shrinkImages:async function(el){
    var f = F(), list = heavyImages(f); if(!f || !list.length || el.disabled) return;
    el.disabled = true; el.innerHTML = I('images',13)+'Wird verkleinert …';
    var before = funnelBytes(f), done = 0;
    snap(true);
    for(var i = 0; i < list.length; i++){ var out = await shrinkImage(list[i].o[list[i].k], list[i].w); if(out){ list[i].o[list[i].k] = out; done++; } }
    if(done) touch();
    if(F() === f){ if(done) renderCanvas(true); renderRight(); }
    toast(done ? (done > 1 ? done+' Bilder' : '1 Bild')+' verkleinert: '+fmtSize(before)+' → '+fmtSize(funnelBytes(f))+'. Mit „Veröffentlichen“ geht es live.' : 'Die Bilder sind schon so klein wie möglich.');
  },
  afid:function(el){ S.afid = el.getAttribute('data-id'); render(); },
  trash:function(){ trashModal(); },
  find:function(){ openFind(); },
  mkFunnel:function(){ mkFunnelModal(F()); },
  errDone:function(el){ errDone(el.getAttribute('data-id')); },
  errCopy:function(el){ var x = ERR.list.filter(function(y){ return String(y.id) === el.getAttribute('data-id'); })[0]; if(x) copyText(JSON.stringify(x, null, 2), 'Fehler kopiert'); },
  refreshStats:async function(el){
    if(el.classList.contains('busy')) return;
    el.classList.add('busy'); el.setAttribute('aria-busy', 'true');
    var t0 = Date.now(), err = null;
    try{ await refreshStats(); }catch(e){ err = e; }
    await new Promise(function(r){ setTimeout(r, Math.max(0, 450 - (Date.now() - t0))); }); /* eine Umdrehung, sonst flackert es */
    if(err){ el.classList.remove('busy'); el.removeAttribute('aria-busy'); toast('Aktualisieren hat nicht geklappt: ' + (err.message || 'keine Verbindung')); return; }
    render(); toast('Zahlen aktualisiert');
  },
  pubcodes:function(el){ var f = getF(el.getAttribute('data-id')); if(f) publishModal(f, {share:'codes'}); },
  origin:function(el){ if(isFbF(getF(el.getAttribute('data-id')))){ S.fb = fbNew(); S.fb.funnel = el.getAttribute('data-id'); S.fb.code = el.getAttribute('data-ref'); return go('feedback'); } S.cf = {funnel:el.getAttribute('data-id'), status:'all', q:'', code:el.getAttribute('data-ref')}; S.csel = {}; go('contacts'); },
  theme:function(){ var t = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'; document.documentElement.setAttribute('data-theme', t); try{ localStorage.setItem('tt-theme', t); }catch(e){} render(); },
  accent:function(el){ var v = accentOk(el.getAttribute('data-v') || ''); if((db.accent || '') === v) return; db.accent = v; applyAccent(v); save(true); render(); toast('Dashboard-Farbe: ' + ACCENTS.filter(function(a){ return a[0] === v; })[0][1]); },
  profile:function(){ var u = (db.users||[]).filter(function(x){ return x.id === S.user.id; })[0] || S.user; profileModal(Object.assign({}, S.user, {avatar:S.user.avatar || u.avatar || ''})); },
  demoLogin:function(el){ var u = (db.users||[]).filter(function(x){ return x.id === el.getAttribute('data-id'); })[0]; if(u) loginLocal(u); },
  forgot:function(){ promptBox('Passwort zurücksetzen','Deine E-Mail-Adresse', ($('#lmail')||{}).value || '', function(v){ sb.auth.resetPasswordForEmail(v, {redirectTo:location.origin + location.pathname}).then(function(r){ toast(r.error ? r.error.message : 'Falls ein Zugang existiert, ist der Link unterwegs.'); }); }); },
  endAs:function(){ S.as = null; S.view = 'customers'; render(); },
  viewAs:function(el){ viewAs(el.getAttribute('data-id')); },
  newClient:function(){ newClient(); },
  openClient:function(el){ clientModal(el.getAttribute('data-id')); },
  portalPreview:function(el, e){ if(e.target.closest('[data-a]') !== el) return; openPreview(getF(el.getAttribute('data-id'))); },
  portalLeads:function(el){ if(isFbF(getF(el.getAttribute('data-id')))){ S.fb = fbNew(); S.fb.funnel = el.getAttribute('data-id'); return go('feedback'); } S.cf = {funnel:el.getAttribute('data-id'), status:'all', q:'', code:'all'}; go('contacts'); },
  portalStats:function(el){ S.afid = el.getAttribute('data-id'); go('analytics'); },
  portalQR:function(el){ var f = getF(el.getAttribute('data-id')); modal({title:'QR-Code', sub:f.name, body:'<div class="qrwrap"><div id="qrbox" class="qrbox"></div><div style="flex:1"><p class="hint" style="margin-top:0">Scannen öffnet den Funnel direkt. Für Flyer, Rechnungen oder Aufsteller.</p><div id="qrdl"></div></div></div>', onOpen:function(){ drawQR(publicUrl(f)); }}); },
  portalLink:function(el){ copyText(publicUrl(getF(el.getAttribute('data-id'))), 'Link kopiert'); },
  nav:function(el){ if(el.getAttribute('data-v') === 'markt') return mkOpen(); go(el.getAttribute('data-v')); },
  edit:function(el){ go('editor', el.getAttribute('data-id')); },
  newFunnel:function(){ newFunnelModal(); },
  scope:function(el){ scopeMenu(el); },
  manageMedia:function(){ mediaModal(); },
  landing:function(el){ var v = el.getAttribute('data-v') === 'b' ? 'b' : 'a'; if(db.landing === v) return; db.landing = v; save(true); render(); toast('Startseite: Variante ' + v.toUpperCase() + ' ist aktiv'); },
  fmenu:function(el){ funnelMenu(el, el.getAttribute('data-id')); },
  ffilter:function(el){ S.filter = el.getAttribute('data-v'); render(); },
  cstat:function(el){ S.cf.status = el.getAttribute('data-v'); S.csel = {}; render(); },
  ckind:function(el){ S.cf.kind = el.getAttribute('data-v'); S.cf.funnel = 'all'; S.cf.low = false; S.csel = {}; render(); },
  fbT:function(el){ S.fb.t = el.getAttribute('data-v'); render(); },
  fbS:function(el){ S.fb.st = el.getAttribute('data-v'); render(); },
  fbR:function(el){ var v = el.getAttribute('data-v'); S.fb.r = S.fb.r === v ? 'all' : v; render(); },
  fbC:function(){ S.fb.code = 'all'; if(S.fb.auto) S.fb.funnel = 'all'; S.fb.auto = false; render(); },
  fbN:function(){ S.fb.n = (S.fb.n || 20) + 20; render(); },
  fbTh:function(el){ var v = el.getAttribute('data-v'); S.fb.th = S.fb.th === v ? '' : v; render(); },
  fbQr:function(el){ if(el.classList.contains('on')) return ACT.fbC(); if(S.fb.funnel === 'all') S.fb.auto = true; S.fb.funnel = el.getAttribute('data-id') || 'all'; S.fb.code = el.getAttribute('data-ref'); render(); },
  akind:function(el){ S.akind = el.getAttribute('data-v'); S.afid = null; S.asrc = ''; render(); },
  clow:function(){ S.cf.low = !S.cf.low; S.csel = {}; render(); },
  lead:function(el){ openLead(el.getAttribute('data-id')); },
  push:function(){ openPush(); },
  resetClient:function(el){ var c = clientById(el.getAttribute('data-id')); if(!c) return; resetData(db.funnels.filter(function(f){ return f.clientId === c.id; }).map(function(f){ return f.id; }), 'alle Funnels von „' + c.name + '“'); },
  homeP:function(el){ S.hp = el.getAttribute('data-v'); render(); },
  homeT:function(el){ S.htab = el.getAttribute('data-v'); render(); },
  homeCal:function(el){ var b = S.hcal ? new Date(S.hcal) : new Date(); b.setDate(1); b.setMonth(b.getMonth() + (+el.getAttribute('data-v'))); S.hcal = b.getTime(); render(); },
  homeDay:function(el){ S.hsel = el.getAttribute('data-v'); var box = el.closest('.hcal'); if(!box) return render(); var tmp = document.createElement('div'); tmp.innerHTML = homeCal(scopedLeads()); var nb = tmp.firstElementChild; nb.classList.add('hrv'); box.replaceWith(nb); nb.style.opacity = 1; },
  homeDone:function(el){ var id = el.getAttribute('data-id'), l = db.leads.filter(function(x){ return x.id === id; })[0]; if(!l) return; var prev = l.status, li = el.closest('li'), box = el.closest('.hneed');
    var fbk = isFb(l), pn = l.notes; if(fbk) fbSetSt(l, 'erledigt'); else l.status = 'kontaktiert'; save(); if(li) li.classList.add('out');
    var upd = function(){ var n = box ? box.querySelectorAll('.htodo li:not(.out)').length : 0; var c = box && box.querySelector('[data-hcnt]'); if(c) c.textContent = n ? n + ' offen' : 'erledigt'; var dn = box && box.querySelector('.hdone'); if(dn) dn.hidden = !!n; };
    upd(); toast('„'+(l.name || 'Eingang')+'“ als '+(fbk ? 'erledigt' : 'kontaktiert')+' markiert', 'Rückgängig', function(){ l.status = prev; l.notes = pn; save(); if(li) li.classList.remove('out'); upd(); }); },
  geoText:function(){ copyText('Wenn du unser Formular ausfüllst, ermitteln wir aus deiner IP-Adresse deinen ungefähren Standort (Stadt und Region) und speichern ihn zusammen mit deiner Anfrage. Die IP-Adresse selbst speichern wir dabei nicht. Außerdem speichern wir Gerätetyp, Browser und die Bearbeitungsdauer je Seite. Wir nutzen diese Angaben, um Anfragen besser einzuordnen und das Formular zu verbessern. Rechtsgrundlage ist unser berechtigtes Interesse (Art. 6 Abs. 1 lit. f DSGVO).', 'Mustertext kopiert. Bitte vor der Nutzung prüfen lassen.'); },
  csv:function(){ copyText(leadsCsv(), 'CSV kopiert – in Excel/Numbers einfügen'); },
  bulk:function(el){ var v = el.getAttribute('data-v'); db.leads.forEach(function(l){ if(S.csel[l.id]) l.status = v; }); S.csel = {}; save(); render(); toast('Status aktualisiert'); },
  bulkdel:function(){ var n = Object.keys(S.csel).filter(function(k){ return S.csel[k]; }).length; confirmBox(n+' Kontakte löschen?','Die ausgewählten Kontakte werden dauerhaft entfernt.','Löschen',function(){ db.leads = db.leads.filter(function(l){ return !S.csel[l.id]; }); S.csel = {}; save(); render(); }, true); },
  brandApply:function(){ confirmBox('Brand-Kit anwenden?','Farben, Schriften, Radius und Logo-Text werden auf alle Funnels übertragen.','Anwenden',function(){ db.funnels.forEach(function(f){ ['primary','bg','font','headingFont','logoText','radius'].forEach(function(k){ f.theme[k] = db.brand[k]; }); }); save(); toast('Brand-Kit angewendet'); }); },
  exportAll:function(){ copyText(JSON.stringify(db), 'Backup kopiert'); },
  importJ:function(){ var v = ($('#impj')||{}).value; if(!v) return; try{ var o = JSON.parse(v);
      if(o.funnels && o.leads){ confirmBox('Backup importieren?','Alle aktuellen Daten werden durch das Backup ersetzt.','Importieren',function(){ db = o; save(true); render(); toast('Backup importiert'); }); }
      else if(o.pages && o.theme){ o.id = uid()+uid().slice(0,4); o.status = 'draft'; o.createdAt = o.updatedAt = Date.now(); o.stats = {views:0,starts:0,completes:0,pages:{},daily:{}}; o.settings = o.settings || {currency:'EUR'}; db.funnels.unshift(o); save(); toast('Funnel importiert'); go('funnels'); }
      else toast('Unbekanntes Format');
    }catch(e){ toast('Ungültiges JSON'); } },
  resetAll:function(){ confirmBox('Alles zurücksetzen?','Alle Funnels und Kontakte werden gelöscht und durch Demo-Daten ersetzt.','Zurücksetzen',function(){ db = seed(); save(true); render(); }, true); },
  // editor
  ltab:function(el){ S.ltab = el.getAttribute('data-v'); renderLeft(); },
  rtab:function(el){ var v = el.getAttribute('data-v'); if(v === 'el' && !selBlock()) return; S.rtab = v; renderRight(); },
  /* Beta-Effekte direkt im Handy ansehen, ohne Funnel durchzuklicken */
  fxTry:function(el){
    var scr = $('#scr'); if(!scr) return;
    var tv = el.getAttribute('data-v');
    if(tv === 'tap' || tv === 'btn' || tv === 'el'){
      var sb = tv === 'el' ? selBlock() : null, o;
      if(sb) o = scr.querySelector('[data-act][data-bid="'+sb.id+'"]');
      else if(tv === 'tap') o = scr.querySelector('.fp-opt,.fp-chip,.fp-cv,.fp-cb');
      else { var bl = [].filter.call(scr.querySelectorAll('.fp-btn,.fp-auto'), function(x){ return x.offsetParent; }); o = bl[bl.length - 1]; }
      if(!o){ toast(tv === 'btn' ? 'Auf dieser Seite gibt es keinen Button' : 'Auf dieser Seite gibt es keine Antwort zum Antippen'); return; }
      var ob = (curPage().blocks || []).filter(function(x){ return x.id === o.getAttribute('data-bid'); })[0] || null, isB = o.classList.contains('fp-btn') || o.classList.contains('fp-auto');
      var cfg = FP.tapCfg(F().theme, curPage(), ob, isB);
      if(cfg && ob && ob.type === 'rating' && !FP.TAP_RATE[cfg.k]) cfg = null;
      if(!cfg){ toast('Hier ist kein Tipp-Effekt aktiv'); return; }
      o.scrollIntoView({block:'nearest'});
      var cb = o.classList.contains('fp-cb'), cls = isB || o.classList.contains('fp-star') ? '' : cb ? 'on' : 'sel', had = cls && o.classList.contains(cls);
      if(cls) o.classList.add(cls);
      var r = o.getBoundingClientRect(); FP.fxHit(o, cfg, {clientX:r.left + r.width * .7, clientY:r.top + r.height * .4}, cb ? o.querySelector('.box') : null);
      if(cls && !had) setTimeout(function(){ o.classList.remove(cls); }, 1100);
      return;
    }
    if(el.getAttribute('data-v') === 'conf'){ FP.confetti(scr, F(), {contained:true}); return; }
    var fp = scr.querySelector('.fp'), cs = fp ? getComputedStyle(fp) : null, vars = cs ? ['--p','--pt','--ff'].map(function(k){ var x = cs.getPropertyValue(k).trim(); return x ? k + ':' + x + ';' : ''; }).join('') : '';
    var bs = scr.querySelectorAll('.fp-btn'), btn = bs.length ? bs[bs.length - 1] : null;
    if(btn && btn.offsetParent) btn.scrollIntoView({block:'nearest'});
    FP.fxSent(btn && btn.offsetParent ? btn : null, scr, true, vars, function(){ renderCanvas(true); });
  },
  foldTry:function(){ var b = selBlock(), w = b && $('#scr .fp-b[data-bid="'+b.id+'"] .fp-fold'); if(w) FP.foldSet(w, !w.classList.contains('open')); },
  slideTry:function(){
    var b = selBlock(), sl = b && $('#scr .fp-sl[data-sl="'+b.id+'"]'); if(!sl) return;
    var k = sl.querySelector('.slk'), an = b.props.slideAnim || 'fill', max = sl.clientWidth - k.offsetWidth - k.offsetLeft * 2;
    sl.classList.remove('done'); k.style.transform = 'translateX(' + max + 'px)'; sl.style.setProperty('--sp', 1);
    if(an === 'pill'){ var lb = sl.querySelector('.sld b'); sl.style.setProperty('--cw', Math.min(sl.clientWidth, lb.offsetWidth + 82) + 'px'); }
    setTimeout(function(){ sl.classList.add('done'); if(an === 'confetti'){ var kr = k.getBoundingClientRect(); FP.fxHit(sl, {k:'confetti'}, {clientX:kr.left + kr.width / 2, clientY:kr.top + kr.height / 2}); } if(an === 'glow') FP.fxHit(sl, {k:'shine'}); }, 340);
    setTimeout(function(){ if(!sl.isConnected) return; sl.classList.remove('done'); k.style.transform = ''; sl.style.setProperty('--sp', 0); }, 2400);
  },
  tapGrad:function(el){ var sc = el.getAttribute('data-scope'), g = el.getAttribute('data-v').split(','); snap(true); setScoped(sc, el.getAttribute('data-k1'), g[0]); setScoped(sc, el.getAttribute('data-k2'), g[1]); renderCanvas(true); renderRight(); },
  tapAll:function(){
    var b = selBlock(); if(!b || !b.props.tapFx) return; var f = F(), p = b.props, isBtn = b.type === 'button'; snap(true);
    f.theme[isBtn ? 'fxBtn' : 'fxTap'] = p.tapFx === 'none' ? '' : p.tapFx;
    if(p.tapC){ f.theme.fxTapC = p.tapC === 'main' ? '' : p.tapC; f.theme.fxTapC1 = p.tapC1 || ''; f.theme.fxTapC2 = p.tapC2 || ''; }
    f.pages.forEach(function(pg){ delete pg[isBtn ? 'btnFx' : 'tapFx']; (pg.blocks || []).forEach(function(x){ if(x.props && (x.type === 'button') === isBtn) ['tapFx','tapC','tapC1','tapC2'].forEach(function(k){ delete x.props[k]; }); }); });
    touch(); renderCanvas(true); renderRight(); toast((isBtn ? 'Alle Buttons' : 'Alle Antworten') + ' im Funnel nutzen jetzt „' + tapName(f.theme[isBtn ? 'fxBtn' : 'fxTap']) + '“');
  },
  device:function(el){ S.device = el.getAttribute('data-v'); renderEditor(); },
  devPick:function(el, e){ if(e) e.stopPropagation(); var cur = curDevice().k; dropdown(el, DEVICES.map(function(d){ return {k:d.k, l:d.n+' · '+d.w+' × '+d.h, ic:d.k === cur ? 'check' : 'mobile', fn:function(){ try{ localStorage.setItem('tt-phone', d.k); }catch(x){} renderEditor(); }}; })); },
  lpToggle:function(){ var off = !lpOff(); try{ localStorage.setItem('tt-lp', off ? '0' : '1'); }catch(x){} var ed = $('.ed'); if(ed) ed.classList.toggle('lp-off', off); var b = $('[data-a="lpToggle"]'); if(b) b.setAttribute('aria-pressed', !off); setTimeout(function(){ var el = S.sel && $('#scr .fp-b.sel'); if(el) placeTool(el); }, 280); },
  undo:undo, redo:redo,
  preview:function(){ openPreview(F(), S.pi); },
  publish:function(){ publishModal(F()); },
  /* Schnell veröffentlichen: ein Klick, kein Fenster. Nur bei Fehlern (z. B. Sprungziel fehlt) öffnet sich die Prüfung. */
  quickPublish:function(el){
    var f = F(); if(!f || el.classList.contains('done')) return;
    if(f.status === 'live' && !PUB_PENDING && !pubDirty(f)){ toast('Schon alles online'); return; }
    if(funnelChecks(f).some(function(c){ return c.lvl === 'err'; })){ toast('Erst die markierten Probleme beheben'); publishModal(f); return; }
    var was = f.status; pubToast(f, was === 'live' ? 'Änderungen sind online' : 'Funnel ist live'); publishNow(f); pubUi();
    el.classList.add('done'); el.setAttribute('aria-label', 'Veröffentlicht');
    setTimeout(function(){ if(el.isConnected){ el.classList.remove('done'); el.setAttribute('aria-label', 'Sofort veröffentlichen'); } }, 1600);
  },
  versions:function(){ versionsModal(F()); },
  addLib:function(el){ addFromLibClick(el.getAttribute('data-lib')); },
  page:function(el, e){ if(e.target.closest('[data-a="pmenu"]')) return; selectPage(+el.getAttribute('data-i')); },
  pmenu:function(el, e){ e.stopPropagation(); var i = +el.getAttribute('data-i'), f = F(); dropdown(el, [
    {k:'r', l:'Umbenennen', ic:'type', fn:function(){ promptBox('Seite umbenennen','Name',f.pages[i].name,function(v){ snap(true); f.pages[i].name = v; touch(); renderLeft(); renderCanvas(true); renderRight(); }); }},
    {k:'d', l:'Duplizieren', ic:'dup', fn:function(){ dupPage(i); }},
    {k:'p', l:'Ab hier testen', ic:'play', fn:function(){ openPreview(f, i); }},
    {k:'e', l:f.pages[i].end ? 'Keine Ende-Seite mehr' : 'Als Ende-Seite markieren', ic:'flag', fn:function(){ setPageEnd(i, !f.pages[i].end); }},
    '-', {k:'x', l:'Löschen', ic:'trash', danger:true, fn:function(){ delPage(i); }}]); },
  addPage:addPage,
  pEnd:function(){ setPageEnd(S.pi, !F().pages[S.pi].end); },
  abNew:function(){ abNew(); },
  abSwitch:function(el){ abSwitch(el.getAttribute('data-v')); },
  abStart:function(){ abStart(); },
  abPause:function(){ abPause(); },
  abRestart:function(){ abRestart(); },
  abEnd:function(el){ abEnd(el.getAttribute('data-v')); },
  abResult:function(){ S.afid = F().id; go('analytics'); },
  abOpen:function(el){ var i = +el.getAttribute('data-i'); go('editor', el.getAttribute('data-id')); S.pi = i; S.rtab = 'page'; renderEditor(); },
  pHide:function(el, e){ e.stopPropagation(); var f = F(), i = +el.getAttribute('data-i'), p = f.pages[i]; if(!p) return;
    if(!p.hidden && f.pages.filter(function(x){ return !x.hidden; }).length < 2){ toast('Mindestens eine Seite muss sichtbar bleiben'); return; }
    snap(true); p.hidden = !p.hidden; if(!p.hidden) delete p.hidden; touch(); renderLeft(); renderCanvas(true);
    toast(p.hidden ? '„'+p.name+'“ ausgeblendet – im Funnel übersprungen' : '„'+p.name+'“ wieder sichtbar'); },
  autoOpen:function(){ autoModal(F()); },
  listAdd:function(){ lists().push({id:uid(), name:'Neue Liste', clientId:'', emails:[]}); save(); render(); },
  listDel:function(el){ var i = +el.getAttribute('data-i'); confirmBox('Liste löschen?', '„'+lists()[i].name+'“ wird aus allen Funnels entfernt.', 'Löschen', function(){ var id = lists()[i].id; lists().splice(i,1); db.funnels.forEach(function(f){ var a = f.settings.automation; if(!a) return; if(a.notify && a.notify.lists) a.notify.lists = a.notify.lists.filter(function(x){ return x !== id; }); (a.rules||[]).forEach(function(r){ r.lists = (r.lists||[]).filter(function(x){ return x !== id; }); }); }); save(); render(); }, true); },
  emoSet:function(el){ var b = selBlock(); if(!b) return; snap(true); b.props.emojis = el.getAttribute('data-v'); touch(); renderCanvas(true); renderRight(); },
  rrAdd:function(){ var b = selBlock(); if(!b) return; snap(true); var mx = FP.rateMax(b.props), r = b.props.routes || []; b.props.routes = r.concat([r.length ? {min:Math.min(mx, (+r[r.length-1].max||0)+1), max:mx, goto:''} : {min:1, max:Math.max(1, Math.floor(mx*0.6)), goto:''}]); touch(); renderRight(); renderLeft(); renderCanvas(true); },
  rrDel:function(el){ var b = selBlock(); if(!b) return; snap(true); b.props.routes.splice(+el.getAttribute('data-i'),1); touch(); renderRight(); renderLeft(); renderCanvas(true); },
  insVar:function(el){ varMenu(el); },
  insAnim:function(el){ animMenu(el); },
  btnIconPick:function(el){ btnIconMenu(el); },
  printReport:function(){ window.print(); },
  asrc:function(el){ S.asrc = el.getAttribute('data-v') || ''; render(); },
  ownVisits:function(){ var f = getF(S.afid); if(f) ownVisitsModal(f); },
  chAdd:function(){ var f = getF(S.afid); if(f && isAdmin()) chModal(f); },
  chEdit:function(el){ var f = getF(S.afid), c = f && chLog(f).filter(function(x){ return x.id === el.getAttribute('data-id'); })[0]; if(c && isAdmin()) chModal(f, c); },
  chDel:function(el){ var f = getF(S.afid); if(!f || !isAdmin()) return; var old = chLog(f).slice(); chSet(f, old.filter(function(x){ return x.id !== el.getAttribute('data-id'); })); save(true); render(); toast('Notiz gelöscht', 'Rückgängig', function(){ chSet(f, old); save(true); render(); }); },
  spell:function(el){ if(!isAdmin()) return; var x = spellFixes(scopedLeads()).filter(function(y){ return y.id === el.getAttribute('data-id'); })[0]; if(!x) return; var n = x.ls.length; confirmBox('Schreibweise angleichen?', '„'+x.from+'“ wird bei '+(n === 1 ? '1 Kontakt' : n+' Kontakten')+' zu „'+x.to+'“. Status und Notizen bleiben unverändert.', 'Angleichen', function(){ spellApply(x); save(true); render(); toast('Schreibweise angeglichen'); }); },
  amode:function(el){ S.amode = el.getAttribute('data-v') || ''; render(); },
  rgK:function(el){ var k = el.getAttribute('data-v'), r = rgOf(); S.ahour = null; S.rg = k === 'day' ? {k:k, a:r.n === 1 ? r.a : dayKey(Date.now())} : k === 'free' ? {k:k, a:r.a, b:r.b} : {k:k}; render(); },
  rgStep:function(el){ rgShift(+el.getAttribute('data-v')); render(); },
  rgDay:function(el){ S.ahour = null; S.rg = {k:'day', a:el.getAttribute('data-v')}; render(); },
  rgRetry:function(){ RG_ALL = {}; db.funnels.forEach(rgClear); render(); },
  dayH:function(el){ var f = getF(S.afid), h = +el.getAttribute('data-v'); if(!f) return; S.ahour = S.ahour === h ? null : h; dayPaint(f); var b = $$('.dayh')[h]; if(b) b.focus({preventScroll:true}); },
  cmpMode:function(el){ var f = getF(S.afid); if(!f) return; var c = cmpState(f); if(el.getAttribute('data-v') === 'free' && !c.a1){ var r = cmpRange(c, Date.now()); if(!r.err){ c.a1 = cmpInp(r.a[0]); c.a2 = cmpInp(r.a[1]); c.b1 = cmpInp(r.b[0]); c.b2 = cmpInp(r.b[1]); } } c.m = el.getAttribute('data-v'); cmpKeep(f); render(); },
  cmpSpan:function(el){ var f = getF(S.afid); if(!f) return; cmpState(f).span = +el.getAttribute('data-v') || 0; cmpKeep(f); render(); },
  cmpAt:function(el){ var f = getF(S.afid); if(!f) return; cmpState(f).at = el.getAttribute('data-v'); cmpKeep(f); render(); },
  cmpRetry:function(){ var f = getF(S.afid); if(!f) return; f._cmp = {}; cmpPaint(f); },
  chCmp:function(el){ var f = getF(S.afid), n = f && chLog(f).filter(function(x){ return x.id === el.getAttribute('data-id'); })[0]; if(!n) return; var c = cmpState(f); c.m = 'chg'; c.at = n.d + 'T' + (n.h || '00:00'); cmpKeep(f); S.amode = 'cmp'; render(); window.scrollTo(0, 0); },
  saDev:function(el){ S.adev = el.getAttribute('data-v') || ''; render(); },
  saPg:function(el){ var tr = document.querySelector('.sa-track'), sl = tr ? tr.scrollLeft : 0; S.apg = el.getAttribute('data-id'); render();
    var t2 = document.querySelector('.sa-track'); if(t2) t2.scrollLeft = sl;
    if(el.classList.contains('sa-tip')){ var d = document.querySelector('.sa-det'); if(d && d.scrollIntoView) d.scrollIntoView({block:'start', behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}); } },
  fontAdobe:function(){
    var cur = ((db.fonts.uploaded || []).filter(function(x){ return x.kit; })[0] || {}).kit || '';
    promptBox('Adobe Fonts verbinden', 'Projekt-ID deines Web-Projekts (fonts.adobe.com → Web-Projekte, z. B. „abc1def“). Leer lassen zum Trennen.', cur, function(v){
      v = String(v || '').trim().replace(/^https?:\/\/use\.typekit\.net\//, '').replace(/\.css$/, '');
      if(v && !/^[a-z0-9]{5,12}$/i.test(v)){ toast('Das sieht nicht nach einer Projekt-ID aus'); return; }
      db.fonts.uploaded = (db.fonts.uploaded || []).filter(function(x){ return !x.kit; }).concat(v ? [{name:'Adobe Fonts', kit:v, css:'https://use.typekit.net/'+v+'.css'}] : []);
      injectUploaded(); save(); toast(v ? 'Adobe Fonts verbunden' : 'Adobe Fonts getrennt'); if(S.view === 'editor') renderRight();
    });
  },
  flow:function(){ flowModal(); },
  pprev:function(){ if(S.pi > 0) selectPage(S.pi - 1); },
  pnext:function(){ if(S.pi < F().pages.length - 1) selectPage(S.pi + 1); },
  pjump:function(el){ pageJump(el); },
  pdup:function(el){ dupPage(+el.getAttribute('data-i')); },
  pdel:function(el){ delPage(+el.getAttribute('data-i')); },
  bup:function(){ moveBlock(-1); }, bdown:function(){ moveBlock(1); }, bdup:dupBlock, bcopy:copyBlock, bpaste:pasteBlock, pcopy:function(el){ copyPage(+el.getAttribute('data-i')); }, ppaste:pastePage, bdel:delBlock,
  seg:function(el){
    var scope = el.getAttribute('data-scope'), k = el.getAttribute('data-k'), v = el.getAttribute('data-v'); if(el.getAttribute('data-t') === 'number') v = +v;
    /* Text-Position wechseln: Der Pfeil bleibt genau dort, wo er hinzeigt, nur der Text wandert */
    var ab = k === 'textSide' && scope === 'p' && selBlock(), mid = function(){ var r = $('#scr .fp-b[data-bid="'+ab.id+'"] .ar'); if(!r) return null; r = r.getBoundingClientRect(); return {x:r.left + r.width / 2, y:r.top + r.height / 2}; }, m0 = ab && mid();
    snap(true); setScoped(scope, k, v); if(ab){ delete ab.props.tx; delete ab.props.ty; } renderCanvas(true);
    if(m0){ var m1 = mid(); if(m1 && (Math.abs(m0.x - m1.x) > .5 || Math.abs(m0.y - m1.y) > .5)){ ab.props.x = Math.round((+ab.props.x || 0) + m0.x - m1.x); ab.props.y = Math.round((+ab.props.y || 0) + m0.y - m1.y); touch(); renderCanvas(true); } }
    renderRight();
  },
  pack:function(el){ var f = F(), P0 = STYLE_PACKS[el.getAttribute('data-v')]; if(!P0) return; snap(true); Object.keys(P0.t).forEach(function(k){ f.theme[k] = P0.t[k]; });
    if(el.getAttribute('data-v') === 'glass'){ f.theme.bg = hexMix(f.theme.primary || '#4b4bf0', '#ffffff', .06); f.theme.bg2 = hexMix(f.theme.primary || '#4b4bf0', '#ffffff', .28); f.theme.surface = hexMix(f.theme.primary || '#4b4bf0', '#ffffff', .08); }
    else if(el.getAttribute('data-v') !== 'soft' && (f.theme.bg === '#eef0f3' || f.theme.bgGrad)){ f.theme.bg = '#ffffff'; f.theme.surface = '#f4f4f5'; f.theme.bgGrad = false; }
    ensureFonts(); touch(); renderCanvas(true); renderRight(); },
  logoColor:function(el){ var t = F().theme, c = el.getAttribute('data-v'); snap(true); t.primary = c; t.primaryText = onColor(c); touch(); renderCanvas(true); renderRight(); },
  pageAnim:function(el){
    var v = el.getAttribute('data-v'); snap(true); setScoped('t', 'animation', v); renderCanvas(true); renderRight();
    /* Vorschau im Handy: Klasse kurz setzen, damit der Übergang einmal abläuft */
    var pg = $('#canvas .fp-page'); if(!pg || v === 'none') return;
    pg.classList.add('fp-anim-' + v); clearTimeout(window.__animDemo); window.__animDemo = setTimeout(function(){ pg.classList.remove('fp-anim-' + v); }, 900);
  },
  optIc:function(el){ var b = selBlock(), o = b && b.props.options[+el.getAttribute('data-i')], v = el.getAttribute('data-v'); if(!o) return; snap(true); if(v) o.ic = v; else delete o.ic; touch(); renderCanvas(true); renderRight(); },
  spReset:function(){ var t = F().theme; snap(true); SP_KEYS.forEach(function(k){ delete t[k]; }); touch(); renderCanvas(true); renderRight(); },
  etab:function(el){ S.etab = el.getAttribute('data-v'); renderRight(); },
  autoBtn:function(){ autoToButton(); },
  accT:function(el){ var sec = el.closest('.acc'), id = el.getAttribute('data-id'), on = !sec.classList.contains('open'); sec.classList.toggle('open', on); el.setAttribute('aria-expanded', on); ACC[id] = on; try{ localStorage.setItem('tt-acc', JSON.stringify(ACC)); }catch(e){} },
  clearProp:function(el){ snap(true); setScoped(el.getAttribute('data-scope'), el.getAttribute('data-k'), ''); renderCanvas(true); renderRight(); },
  preset:function(el){ var f = F(), th = T.THEMES[el.getAttribute('data-v')]; snap(true); Object.keys(th).forEach(function(k){ if(k !== 'name') f.theme[k] = th[k]; }); if(!th.primaryText) f.theme.primaryText = '#ffffff'; f.theme.progress = th.progress || 'bar'; touch(); renderCanvas(true); renderRight(); },
  arrAdd:function(el){ var b = selBlock(), k = el.getAttribute('data-k'); snap(true); b.props[k] = (b.props[k]||[]).concat([k==='slots'?'18:00':'Neuer Eintrag']); touch(); renderCanvas(true); renderRight(); },
  arrDel:function(el){ var b = selBlock(), k = el.getAttribute('data-k'); snap(true); b.props[k].splice(+el.getAttribute('data-i'),1); touch(); renderCanvas(true); renderRight(); },
  olAdd:function(el){ var b = selBlock(), k = el.getAttribute('data-k'), sp = FIELDS[b.type].filter(function(x){ return x[0] === k; })[0]; snap(true); b.props[k] = (b.props[k] || []).concat([T.clone(sp[3].neu)]); touch(); renderCanvas(true); renderRight(); },
  olUp:function(el){ var a = selBlock().props[el.getAttribute('data-k')], i = +el.getAttribute('data-i'); if(i < 1) return; snap(true); a.splice(i - 1, 0, a.splice(i, 1)[0]); touch(); renderCanvas(true); renderRight(); },
  olImgDel:function(el){ snap(true); selBlock().props[el.getAttribute('data-k')][+el.getAttribute('data-i')][el.getAttribute('data-ok')] = ''; touch(); renderCanvas(true); renderRight(); },
  faqAdd:function(){ var b = selBlock(); snap(true); b.props.items.push({q:'Neue Frage?', a:'Antwort'}); touch(); renderCanvas(true); renderRight(); },
  faqDel:function(el){ var b = selBlock(); snap(true); b.props.items.splice(+el.getAttribute('data-i'),1); touch(); renderCanvas(true); renderRight(); },
  dayTgl:function(el){ var b = selBlock(), d = +el.getAttribute('data-v'), ex = (b.props.excludeDays||[]).slice(), ix = ex.indexOf(d); snap(true); if(ix >= 0) ex.splice(ix,1); else ex.push(d); b.props.excludeDays = ex; touch(); renderCanvas(true); renderRight(); },
  optAdd:function(){ var b = selBlock(); snap(true); var o = T.O('Neue Antwort', ''); b.props.options.push(o); touch(); renderCanvas(true); renderRight(); var ins = $$('#rp .ol'); if(ins.length){ ins[ins.length-1].focus(); ins[ins.length-1].select(); } },
  optDel:function(el){ var b = selBlock(); if(b.props.options.length < 2) return toast('Mindestens eine Antwort erforderlich'); snap(true); b.props.options.splice(+el.getAttribute('data-i'),1); touch(); renderCanvas(true); renderRight(); },
  optMove:function(el){ var b = selBlock(), i = +el.getAttribute('data-i'), d = +el.getAttribute('data-d'), n = i + d; if(n < 0 || n >= b.props.options.length) return; snap(true); var o = b.props.options.splice(i,1)[0]; b.props.options.splice(n,0,o); touch(); renderCanvas(true); renderRight(); },
  optToggle:function(el){ S.openOpts = S.openOpts || {}; var id = el.getAttribute('data-oid'); S.openOpts[id] = !S.openOpts[id]; renderRight(); },
  optImgDel:function(el){ var b = selBlock(); snap(true); b.props.options[+el.getAttribute('data-i')].img = ''; touch(); renderCanvas(true); renderRight(); },
  srAdd:function(){ var pg = curPage(); snap(true); pg.scoreRoutes = (pg.scoreRoutes||[]).concat([{min:0, max:5, goto:''}]); touch(); renderRight(); renderLeft(); },
  srDel:function(el){ var pg = curPage(); snap(true); pg.scoreRoutes.splice(+el.getAttribute('data-i'),1); touch(); renderRight(); renderLeft(); },
  fstatus:function(el){ var f = F(); f.status = el.getAttribute('data-v'); touch(); renderEditor(); toast(f.status==='live'?'Funnel ist live':'Funnel ist Entwurf'); },
  padLink:function(el){ var scope = el.getAttribute('data-scope'), keys = el.getAttribute('data-keys').split(','), tgt = scope==='p'?selBlock().props:scope==='t'?F().theme:null; if(!tgt) return; snap(true);
    if(el.getAttribute('data-mode') === 'reset') keys.forEach(function(k){ delete tgt[k]; });
    else { var inp = el.closest('.fld').querySelector('input'), v = inp && inp.value !== '' ? +inp.value : +(inp && inp.placeholder) || 0; keys.forEach(function(k){ tgt[k] = v; }); }
    touch(); renderCanvas(true); renderRight(); },
  fmtPaint:function(){ fmtCopy(true); },
  fmtCopy:function(){ fmtCopy(false); },
  fmtPaste:function(){ var b = selBlock(); if(b) fmtApply(b); },
  swPick:function(el){ var w = el.closest('.colw'), tx = w && w.querySelector('.colr input[type=text]'); if(!tx) return; tx.value = el.getAttribute('data-c'); tx.dispatchEvent(new Event('input', {bubbles:true})); tx.dispatchEvent(new Event('change', {bubbles:true})); w.querySelectorAll('.sw').forEach(function(s){ s.classList.toggle('on', s === el); }); },
  swDel:function(el){ var h = swHost(); if(!h) return; h.o.swatches = (h.o.swatches || []).filter(function(x){ return x !== el.getAttribute('data-c'); }); save(); renderRight(); },
  styleReset:function(){ var b = selBlock(); if(!b) return; snap(true); STYLE_KEYS.forEach(function(k){ delete b.props[k]; }); touch(); renderCanvas(true); renderRight(); },
  fontAdd:function(){ promptBox('Google Font hinzufügen','Exakter Name wie auf fonts.google.com (z. B. „Josefin Sans“)','',function(v){
    v = v.replace(/\s+/g,' ').trim(); if(FP.FONTS.indexOf(v) >= 0 || (db.fonts.google||[]).indexOf(v) >= 0){ toast('Schrift ist schon verfügbar'); return; }
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = FP.fontLink(v);
    l.onload = function(){ db.fonts.google.push(v); fontsLoaded[v] = 1; save(); toast('„'+v+'“ hinzugefügt'); if(S.view === 'editor') renderRight(); };
    l.onerror = function(){ l.remove(); toast('„'+v+'“ wurde bei Google Fonts nicht gefunden'); };
    document.head.appendChild(l);
  }); },
  copyVar:function(el){ copyText(el.getAttribute('data-v'), 'Variable kopiert'); }
};

function setScoped(scope, k, v){
  var f = F();
  if(scope === 'p'){
    var b = selBlock(); if(b) b.props[k] = v;
    /* Verteilung gilt für beide Elemente in der Zeile */
    if(b && (k === 'halfPos' || k === 'halfGap')){ var bl = curPage().blocks, hp = FP.halfPartner(bl, bl.indexOf(b)); if(hp) hp.props[k] = v; }
  }
  else if(scope === 'pp'){ curPage()[k] = v; }
  else if(scope === 't'){ f.theme[k] = v; }
  else if(scope === 's'){ f.settings[k] = v; }
  else if(scope === 'brand'){ db.brand[k] = v; save(); return; }
  touch();
}

document.addEventListener('click', function(e){
  var mediaPick = e.target.closest('[data-media-pick]');
  if(mediaPick && !mediaPick.closest('#cmb')){
    var imageInput = mediaPick.parentElement.querySelector('input[type=file]');
    mediaModal(function(src){ applyEditorImage(imageInput,src); }); return;
  }
  if(!e.target.closest('.dd') && !e.target.closest('[data-a="fmenu"]') && !e.target.closest('[data-a="pmenu"]')) closeDD();
  // table row checkboxes / selects should not open lead
  var stop = e.target.closest('[data-stop]');
  var cb = e.target.closest('[data-a="csel"]'); if(cb){ S.csel[cb.getAttribute('data-id')] = cb.checked; render(); return; }
  var ca = e.target.closest('[data-a="callsel"]'); if(ca){ var on = ca.checked; S.csel = {}; if(on) filteredLeads().forEach(function(l){ S.csel[l.id] = true; }); render(); return; }
  if(stop) return;
  // canvas selection
  var blk = e.target.closest('#scr .fp-b[data-bid]');
  if(blk && !e.target.closest('#btool')){ selectBlock(blk.getAttribute('data-bid')); return; }
  var el = e.target.closest('[data-a]');
  if(el && ACT[el.getAttribute('data-a')]){ if(el.tagName === 'A') return; ACT[el.getAttribute('data-a')](el, e); return; }
  if(e.target.closest('#canvas') && !e.target.closest('.phone .fp-b') && !e.target.closest('.pnav') && !e.target.closest('#btool') && S.sel){ S.sel = null; if(S.rtab === 'el') S.rtab = 'page'; $$('#scr .fp-b.sel').forEach(function(x){ x.classList.remove('sel'); }); var tb = $('#btool'); if(tb) tb.remove(); renderRight(); }
});

function readVal(el){ if(el.hasAttribute('data-bool')){ var c = el.checked; return el.hasAttribute('data-inv') ? (c ? undefined : false) : c; } if(el.hasAttribute('data-num')) return el.value === '' ? '' : +el.value; return el.value; }
document.addEventListener('input', function(e){
  var el = e.target;
  if(el.id === 'fq'){ S.q = el.value; var pos = el.selectionStart; render(); var n = $('#fq'); n.focus(); n.setSelectionRange(pos,pos); return; }
  if(el.id === 'fbq'){ S.fb.q = el.value; var p3 = el.selectionStart; render(); var n3 = $('#fbq'); n3.focus(); n3.setSelectionRange(p3, p3); return; }
  if(el.id === 'cq'){ S.cf.q = el.value; var p2 = el.selectionStart; render(); var n2 = $('#cq'); n2.focus(); n2.setSelectionRange(p2,p2); return; }
  if(el.id === 'qrurl'){ var pf = F() || null; clearTimeout(window.__qrT); window.__qrT = setTimeout(function(){ drawQR(el.value.trim()); var pc = $('#pubcode'); if(pc) pc.value = el.value.trim(); }, 300); if(pf){ pf.settings.hostedUrl = el.value.trim(); save(); } return; }
  if(el.id === 'libq'){ S.libq = el.value; var p3 = el.selectionStart; renderLeft(); var n3 = $('#libq'); n3.focus(); n3.setSelectionRange(p3,p3); return; }
  if(el.hasAttribute('data-ll')){ var lo = lists()[+el.getAttribute('data-ll')], lk = el.getAttribute('data-lk'); if(!lo) return; lo[lk] = lk === 'emails' ? splitMails(el.value) : el.value; save(); return; }
  if(el.hasAttribute('data-fslug')){ var sf = F(), sv = slug(el.value), hint = $('#fslugh'), serr = slugError(sv, sf.id), bad = !!serr; el.parentNode.classList.toggle('err', bad); if(hint){ hint.classList.toggle('errt', bad); hint.textContent = serr || publicUrl({slug:sv}); } if(!bad){ sf.slug = sv; touch(); } return; }
  if(el.id === 'fname' || el.hasAttribute('data-fn')){ var f = F(); snap(); f.name = el.value || 'Unbenannt'; touch(); if(el.id === 'fname') el.size = Math.max(8, el.value.length); else { var fn = $('#fname'); if(fn) fn.value = f.name; } return; }
  if(el.hasAttribute('data-brand')){ var k0 = el.getAttribute('data-brand'), v0 = readVal(el); db.brand[k0] = v0; syncColor(el, 'brand', k0, v0); rangeLabel(el); save(); return; }
  if(el.hasAttribute('data-def')){ db.defaults[el.getAttribute('data-def')] = el.value; save(); return; }
  /* Meta Conversions API: liegt unter settings.automation, damit es nie an Besucher ausgeliefert wird */
  if(el.hasAttribute('data-capi')){ var cf = F(), ck = el.getAttribute('data-capi'); snap(); cf.settings.automation = cf.settings.automation || {}; cf.settings.automation.meta = cf.settings.automation.meta || {}; cf.settings.automation.meta[ck] = el.value.trim(); touch(); if(ck === 'token' && $('#capi-test')) $('#capi-test').hidden = !el.value.trim(); return; }
  var scope = ['p','pp','t','s'].filter(function(s){ return el.hasAttribute('data-'+s); })[0];
  if(scope){
    var k = el.getAttribute('data-'+scope), v = readVal(el);
    if(el.type === 'color' || (el.type === 'text' && el.parentNode.classList.contains('colr'))){ if(el.type === 'text' && !/^(#[0-9a-f]{3,8}|rgba?\(.+\))$/i.test(v.trim())) return; syncColor(el, scope, k, v); }
    if(el.type === 'checkbox' || el.tagName === 'SELECT') snap(true); else snap();
    if(v === undefined){ var tgt = scope==='p'?selBlock().props:scope==='pp'?curPage():scope==='t'?F().theme:F().settings; delete tgt[k]; touch(); }
    else setScoped(scope, k, v);
    rangeLabel(el);
    if(scope === 's' && k === 'pixel' && $('#capi')) $('#capi').hidden = !String(v || '').trim(); /* Conversions API erst mit Pixel zeigen, ohne neu zu zeichnen (Fokus bleibt) */
    if(el.classList.contains('fontsel')){ el.style.fontFamily = FP.fontStack(v || 'Inter'); if(scope === 't' && (FP.FONT_ALIAS[v] || $('.psec .callout'))) setTimeout(renderRight, 0); } /* Lizenz-Hinweis sofort zeigen */
    renderCanvas(true);
    if(scope === 'pp' && k === 'name'){ renderLeft(); }
    if(scope === 'pp' && (k === 'next')) renderLeft();
    if(scope === 'pp' && k === 'confetti'){ renderRight(); if(v && $('#scr')) FP.confetti($('#scr'), F(), {contained:true}); } /* Vorschau direkt im Handy */
    if(el.hasAttribute('data-rp')) renderRight();
    return;
  }
  if(el.hasAttribute('data-o')){ var b = selBlock(), i = +el.getAttribute('data-oi'), ok = el.getAttribute('data-o'); snap(el.tagName === 'SELECT'); b.props.options[i][ok] = readVal(el); touch(); renderCanvas(true); if(ok === 'goto'){ renderLeft(); renderRight(); } return; }
  if(el.hasAttribute('data-arr')){ var b2 = selBlock(); snap(); b2.props[el.getAttribute('data-arr')][+el.getAttribute('data-ai')] = el.value; touch(); renderCanvas(true); return; }
  if(el.hasAttribute('data-ol')){ var bo = selBlock(), ov = el.value; snap(); if(el.tagName === 'SELECT' && /^\d+$/.test(ov)) ov = +ov; bo.props[el.getAttribute('data-ol')][+el.getAttribute('data-oi')][el.getAttribute('data-ok')] = ov; touch(); renderCanvas(true); return; }
  if(el.hasAttribute('data-faq')){ var b3 = selBlock(); snap(); b3.props.items[+el.getAttribute('data-faq')][el.getAttribute('data-fk')] = el.value; touch(); renderCanvas(true); return; }
  if(el.hasAttribute('data-rr')){ var rb = selBlock(), rr = rb && rb.props.routes[+el.getAttribute('data-rr')], rk = el.getAttribute('data-rk'); if(!rr) return; snap(el.tagName === 'SELECT'); rr[rk] = rk === 'goto' ? el.value : +el.value; touch(); renderLeft(); renderCanvas(true); return; }
  if(el.hasAttribute('data-sr')){ var pg = curPage(), r = pg.scoreRoutes[+el.getAttribute('data-sr')], sk = el.getAttribute('data-sk'); snap(el.tagName === 'SELECT'); r[sk] = sk === 'goto' ? el.value : +el.value; touch(); renderLeft(); return; }
});
function syncColor(el, scope, k, v){ var w = el.closest('.colr'); if(!w) return; $$('input', w).forEach(function(x){ if(x === el || x.type === 'range') return; if(x.type === 'color') x.value = toHex(v); else x.value = v; }); var al = (el.closest('.colw') || w).querySelector('[data-alpha]'); if(al){ al.style.setProperty('--c', toHex(v)); if(el.type === 'text'){ var na = colAlpha(v); al.value = na; al.nextElementSibling.textContent = na + '%'; } } }
function rangeLabel(el){ if(el.type === 'range'){ var s = el.parentNode.querySelector('span'); if(s) s.textContent = el.value + (el.hasAttribute('data-unit') ? el.getAttribute('data-unit') : 'px'); } }

document.addEventListener('change', function(e){
  var el = e.target;
  /* gewählte Farbe in die Schnellfarben übernehmen (Farbwähler geschlossen oder Hex-Wert bestätigt) */
  if(S.view === 'editor' && el.closest && el.closest('.colr') && (el.type === 'color' || el.type === 'text')) swAdd(el.value);
  if(el.id === 'fbfun'){ S.fb.funnel = el.value; S.fb.code = 'all'; S.fb.auto = false; render(); return; }
  if(el.id === 'cfun'){ S.cf.funnel = el.value; S.cf.code = 'all'; S.csel = {}; render(); return; }
  if(el.id === 'ccode'){ S.cf.code = el.value; S.csel = {}; render(); return; }
  if(el.id === 'afun'){ S.afid = el.value; render(); return; }
  /* Zeitraum im Vergleich: nur das Ergebnis neu zeichnen, damit das Eingabefeld beim Tippen den Fokus behält */
  if(el.hasAttribute && el.hasAttribute('data-cmp')){ var cf = getF(S.afid); if(!cf) return; cmpState(cf)[el.getAttribute('data-cmp')] = el.value; cmpKeep(cf); $$('.cmp-m .chip').forEach(function(x){ x.classList.toggle('on', x.getAttribute('data-v') === el.value); }); cmpPaint(cf); return; }
  if(el.id === 'rga' || el.id === 'rgb'){ rgInput(el); return; }
  if(el.id === 'asrc'){ S.asrc = el.value; render(); return; }
  if(el.id === 'fcl'){ S.fclient = el.value; render(); return; }
  if(el.hasAttribute && el.hasAttribute('data-fclient')){ var f0 = F(); snap(true); f0.clientId = el.value || null; if(!f0.clientId) f0.shared = false; touch(); renderRight(); toast(f0.clientId ? 'Kunde zugeordnet' : 'Zuordnung entfernt'); return; }
  if(el.hasAttribute && el.hasAttribute('data-ab')){ var abp = curPage(); if(!abp || !abp.ab) return; snap(true); var abk = el.getAttribute('data-ab'); abp.ab[abk] = abk === 'split' ? +el.value : el.value; touch(); return; }
  if(el.hasAttribute && el.hasAttribute('data-fshare')){ var f1 = F(); f1.shared = el.checked; touch(); toast(f1.shared ? 'Für den Kunden freigeschaltet' : 'Freigabe entfernt'); return; }
  if(el.getAttribute && el.getAttribute('data-a') === 'lstat'){ var l = db.leads.filter(function(x){ return x.id === el.getAttribute('data-id'); })[0]; if(isFb(l)){ fbSetSt(l, el.value); save(); render(); return; } l.status = el.value; el.className = el.className.replace(/\bs-\S+/, '').trim() + ' s-'+el.value; S.ldDirty = true; save(); return; }
  if(el.hasAttribute && el.hasAttribute('data-lottie') && el.files[0]){
    var lf = el.files[0]; if(lf.size > 1.5e6){ toast('Lottie-Datei zu groß (max. 1,5 MB)'); return; }
    var lr = new FileReader(); lr.onload = function(){ try{ var j = JSON.parse(lr.result); if(!j.layers) throw 0; snap(true); setScoped('p', el.getAttribute('data-lottie'), lr.result); renderCanvas(true); renderRight(); toast('Animation geladen'); }catch(x){ toast('Das ist keine gültige Lottie-Datei'); } };
    lr.readAsText(lf); return;
  }
  if(el.matches && el.matches('input[data-arrimg],input[data-img],input[data-optimg],input[data-olimg]') && el.files[0]){
    var size = el.hasAttribute('data-optimg') ? 900 : el.hasAttribute('data-olimg') || el.hasAttribute('data-arrimg') || el.dataset.img === 'logoImg' ? 600 : 1400;
    uploadAdminImage(el.files[0],size,function(src){ applyEditorImage(el,src); });
    return;
  }
  if(el.hasAttribute && el.hasAttribute('data-fontup') && el.files[0]){
    /* Mehrere Schnitte auf einmal (z. B. ProximaNova-Regular.woff2 + ProximaNova-Bold.woff2): Stärke und Kursiv kommen aus dem Dateinamen */
    var files = [].slice.call(el.files); el.value = '';
    if(files.some(function(x){ return x.size > 1.2e6; })){ toast('Schriftdatei zu groß (max. 1,2 MB) – bitte WOFF2 verwenden'); return; }
    var fam = files[0].name.replace(/\.(woff2?|ttf|otf)$/i,'').replace(/([a-z])([A-Z])/g,'$1 $2').replace(/[-_]+/g,' ').replace(/\b(regular|normal|book|roman|webfont|italic|oblique|it|thin|hairline|extra ?light|ultra ?light|light|medium|semi ?bold|demi ?bold|extra ?bold|ultra ?bold|bold|black|heavy)\b/ig,'').replace(/\s+/g,' ').trim() || 'Eigene Schrift';
    if(/^proxima ?nova/i.test(fam)) fam = 'Proxima Nova';
    var reads = files.map(function(file){ return new Promise(function(res){ var rd = new FileReader(); rd.onload = function(){ res({file:file, data:rd.result}); }; rd.onerror = function(){ res(null); }; rd.readAsDataURL(file); }); });
    Promise.all(reads).then(function(got){
      got = got.filter(Boolean);
      promptBox('Schrift benennen', got.length > 1 ? got.length+' Schnitte – Name der Schriftfamilie' : 'Name der Schrift', fam, function(n){
        var faces = got.map(function(g){ return {name:n, data:g.data, weight:FP.fontWeightOf(g.file.name), style:/italic|oblique|[-_ ]it\b/i.test(g.file.name) ? 'italic' : 'normal'}; });
        db.fonts.uploaded = (db.fonts.uploaded||[]).filter(function(x){ return !faces.some(function(y){ return x.name === y.name && (+x.weight || 400) === y.weight && (x.style || 'normal') === y.style; }); }).concat(faces);
        injectUploaded(); save(); toast('„'+n+'“: '+faces.map(function(y){ return y.weight + (y.style === 'italic' ? ' kursiv' : ''); }).join(', ')+' hochgeladen'); renderRight();
      });
    });
    return;
  }

});

document.addEventListener('keydown', function(e){
  if(S.view !== 'editor' || $('.mbg') || $('.pvw')) return;
  var tag = (e.target.tagName||'').toLowerCase(), typing = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable;
  var mod = e.metaKey || e.ctrlKey;
  if(mod && e.key.toLowerCase() === 'z' && !typing){ e.preventDefault(); if(e.shiftKey) redo(); else undo(); return; }
  if(mod && e.key.toLowerCase() === 'y' && !typing){ e.preventDefault(); redo(); return; }
  if(e.key === '[' && !typing && !mod){ e.preventDefault(); ACT.lpToggle(); return; }
  if(e.key === 'Escape' && S.paint){ e.preventDefault(); fmtStop(); toast('Format übertragen abgebrochen'); return; }
  if(mod && e.altKey && !typing && (e.code === 'KeyC' || e.code === 'KeyV')){ e.preventDefault(); if(e.code === 'KeyC') fmtCopy(false); else { var fb = selBlock(); if(fb) fmtApply(fb); else toast('Erst ein Element markieren'); } return; }
  var textSel = getSelection && String(getSelection()).length > 0;
  if(mod && !e.shiftKey && e.key.toLowerCase() === 'v' && !typing){ e.preventDefault(); if(clipLast() === 'page') pastePage(); else pasteBlock(); return; }
  /* Nichts markiert: ⌘C kopiert die ganze Seite */
  if(mod && !e.shiftKey && e.key.toLowerCase() === 'c' && !typing && !S.sel && !textSel && !inl){ e.preventDefault(); copyPage(S.pi); return; }
  /* Ohne markiertes Element: ←/→ oder A/D blättern durch die Seiten */
  if(!typing && !S.sel && !mod && !e.altKey && !inl && (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'a' || e.key === 'd' || e.key === 'A' || e.key === 'D')){
    var dir = (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') ? 1 : -1, ni = S.pi + dir;
    if(ni >= 0 && ni < F().pages.length){ e.preventDefault(); selectPage(ni); } return;
  }
  if(typing || !S.sel) return;
  if(mod && e.key.toLowerCase() === 'c' && !textSel){ e.preventDefault(); copyBlock(); return; }
  if(e.key === 'Delete' || e.key === 'Backspace'){ e.preventDefault(); delBlock(); }
  else if(mod && e.key.toLowerCase() === 'd'){ e.preventDefault(); dupBlock(); }
  else if(/^Arrow/.test(e.key) && !mod && selBlock() && selBlock().type === 'arrow'){
    /* Hinweis-Pfeil fein verschieben (Umschalt = 10 px) */
    e.preventDefault(); var ab = selBlock(), st0 = e.shiftKey ? 10 : 1; snap();
    var kx = e.altKey ? 'tx' : 'x', ky = e.altKey ? 'ty' : 'y'; /* mit Alt nur den Text */
    if(e.key === 'ArrowLeft') ab.props[kx] = (+ab.props[kx]||0) - st0; else if(e.key === 'ArrowRight') ab.props[kx] = (+ab.props[kx]||0) + st0;
    else if(e.key === 'ArrowUp') ab.props[ky] = (+ab.props[ky]||0) - st0; else ab.props[ky] = (+ab.props[ky]||0) + st0;
    touch(); renderCanvas(true); clearTimeout(window.__arT); window.__arT = setTimeout(renderRight, 250);
  }
  else if(e.key === 'ArrowUp' && e.altKey === false && mod === false){ e.preventDefault(); moveBlock(-1); }
  else if(e.key === 'ArrowDown' && mod === false){ e.preventDefault(); moveBlock(1); }
  else if(e.key === 'Escape'){ S.sel = null; S.rtab = 'page'; renderCanvas(true); renderRight(); }
});

/* ---- drag & drop ---- */
var drag = null;
function clearDrop(){ $$('.dropline').forEach(function(d){ d.remove(); }); $$('.dragover').forEach(function(d){ d.classList.remove('dragover'); }); }
document.addEventListener('dragstart', function(e){
  var li = e.target.closest && e.target.closest('[data-lib]');
  if(li){ drag = {kind:'new', lib:li.getAttribute('data-lib')}; e.dataTransfer.effectAllowed = 'copy'; try{ e.dataTransfer.setData('text/plain', drag.lib); }catch(x){} return; }
  var blk = e.target.closest && e.target.closest('#scr .fp-b[data-bid]');
  if(blk){ drag = {kind:'move', id:blk.getAttribute('data-bid')}; e.dataTransfer.effectAllowed = 'move'; try{ e.dataTransfer.setData('text/plain', drag.id); }catch(x){} setTimeout(function(){ blk.classList.add('dragging'); }, 0); var tb = $('#btool'); if(tb) tb.remove(); return; }
  var pg = e.target.closest && e.target.closest('[data-pidx]');
  if(pg){ drag = {kind:'page', idx:+pg.getAttribute('data-pidx')}; e.dataTransfer.effectAllowed = 'move'; try{ e.dataTransfer.setData('text/plain', 'page'); }catch(x){} }
});
/* Wohin beim Ziehen? idx = Stelle in page.blocks (Elemente in einer Box zählen mit), box = Ziel-Box oder null, y/l/r = Einfügelinie */
function dropAt(scr, y, noBox){
  var bl = curPage().blocks, at = function(el){ var id = el.getAttribute('data-bid'); return bl.map(function(b){ return b.id; }).indexOf(id); };
  var tops = $$('.fp-page > .fp-b[data-bid],.fp-page > .fp-pair > .fp-b[data-bid]', scr), last = null;
  for(var i = 0; i < tops.length; i++){
    var el = tops[i], r = el.getBoundingClientRect(), ix = at(el), b = bl[ix]; if(!b) continue;
    if(b.type === 'box' && !noBox){
      var edge = Math.min(14, r.height / 4);
      if(y < r.top + edge) return {idx:ix, box:null, y:r.top - 8};
      if(y <= r.bottom - edge){
        var kids = $$(':scope > .fp-boxin > .fp-b[data-bid],:scope > .fp-boxin > .fp-pair > .fp-b[data-bid]', el), out = {box:b, l:r.left + 10, r:r.right - 10};
        for(var k = 0; k < kids.length; k++){ var kr = kids[k].getBoundingClientRect(); if(y < kr.top + kr.height / 2) return Object.assign(out, {idx:at(kids[k]), y:kr.top - 6}); }
        return Object.assign(out, {idx:ix + boxLen(bl, ix), y:kids.length ? kids[kids.length - 1].getBoundingClientRect().bottom + 4 : r.top + 10});
      }
    } else if(y < r.top + r.height / 2) return {idx:ix, box:null, y:r.top - 8};
    last = {idx:ix + boxLen(bl, ix), box:null, y:r.bottom + 4};
  }
  return last || {idx:bl.length, box:null, y:$('.fp-page', scr).getBoundingClientRect().top + 10};
}
document.addEventListener('dragover', function(e){
  if(!drag) return;
  var scr = e.target.closest && e.target.closest('#scr');
  var pt = e.target.closest && e.target.closest('[data-pidx]');
  if(pt){
    e.preventDefault(); clearDrop(); pt.classList.add('dragover');
    e.dataTransfer.dropEffect = drag.kind === 'new' ? 'copy' : 'move'; return;
  }
  if(scr && drag.kind !== 'page'){
    e.preventDefault(); e.dataTransfer.dropEffect = drag.kind === 'new' ? 'copy' : 'move';
    var dm = drag.kind === 'move' && findBlock(F(), drag.id), d = dropAt(scr, e.clientY, drag.lib === 'box' || dm && dm.b.type === 'box'), line = $('.dropline', scr);
    if(!line){ clearDrop(); line = document.createElement('div'); line.className = 'dropline'; scr.appendChild(line); }
    var sr = scr.getBoundingClientRect();
    line.style.left = d.box ? (d.l - sr.left)+'px' : ''; line.style.right = d.box ? (sr.right - d.r)+'px' : '';
    line.style.top = (d.y - sr.top + scr.scrollTop) + 'px';
    // autoscroll
    if(e.clientY < sr.top + 60) scr.scrollTop -= 12; else if(e.clientY > sr.bottom - 60) scr.scrollTop += 12;
    return;
  }
  clearDrop();
});
document.addEventListener('drop', function(e){
  if(!drag) return;
  var d0 = drag; drag = null;
  var scr = e.target.closest && e.target.closest('#scr'), pt = e.target.closest && e.target.closest('[data-pidx]');
  var f = F(); if(!f){ clearDrop(); return; }
  e.preventDefault();
  if(pt){
    var ti = +pt.getAttribute('data-pidx');
    clearDrop();
    if(d0.kind === 'page'){ if(ti === d0.idx) return; snap(true); var curId = f.pages[S.pi].id, hadEnds = f.pages.some(function(x){ return x.end; }); var p = f.pages.splice(d0.idx,1)[0]; f.pages.splice(ti,0,p);
      /* Über die Linie gezogen: Seite wird zur Ende-Seite bzw. wieder zur normalen Seite */
      if(hadEnds){ var pb = f.pages[ti - 1], nb = f.pages[ti + 1], toEnd = (pb && pb.end) || (p.end && nb && nb.end); if(toEnd) p.end = true; else delete p.end; }
      S.pi = f.pages.map(function(x){ return x.id; }).indexOf(curId); touch(); renderLeft(); renderCanvas(); renderRight(); return; }
    if(d0.kind === 'new'){ var blocks = makeFromLib(d0.lib); insertBlocks(blocks, ti, null); toast('Zu „'+f.pages[ti].name+'“ hinzugefügt'); return; }
    if(d0.kind === 'move'){ var fb = findBlock(f, d0.id); if(!fb || fb.pi === ti) { renderCanvas(true); return; } snap(true); Array.prototype.push.apply(f.pages[ti].blocks, takeBlock(fb.page, fb.bi)); S.pi = ti; S.sel = fb.b.id; touch(); renderLeft(); renderCanvas(); renderRight(); toast('Nach „'+f.pages[ti].name+'“ verschoben'); return; }
  }
  if(scr && d0.kind !== 'page'){
    var mv = d0.kind === 'move' && findBlock(f, d0.id), di = dropAt(scr, e.clientY, d0.lib === 'box' || mv && mv.b.type === 'box'); clearDrop();
    if(d0.kind === 'new'){ insertBlocks(makeFromLib(d0.lib), S.pi, di.idx, di.box); return; }
    var pg = curPage(), from = pg.blocks.map(function(b){ return b.id; }).indexOf(d0.id);
    if(from < 0) return;
    snap(true); if(!dropBlock(pg, from, di.idx, di.box)){ S.hist.pop(); updUndo(); renderCanvas(true); return; }
    S.sel = d0.id; touch(); renderCanvas(true); renderRight();
    return;
  }
  clearDrop();
});
document.addEventListener('dragend', function(){ drag = null; clearDrop(); $$('.fp-b.dragging').forEach(function(b){ b.classList.remove('dragging'); }); if(S.view === 'editor' && S.sel){ var el = $('#scr .fp-b.sel'); if(el) placeTool(el); } });

window.addEventListener('hashchange', function(){ var prev = S.view + S.fid; fromHash(); if(S.view + S.fid !== prev){ if(S.view === 'editor'){ S.pi = 0; S.sel = null; S.hist = []; S.fut = []; } render(); } });
window.addEventListener('resize', function(){ if(S.view === 'editor' && S.sel){ var el = $('#scr .fp-b.sel'); if(el) placeTool(el); } });

/* Eingang aus einer Mitteilung (#lead=…) öffnen, sobald die Daten da sind */
var render0 = render;
render = function(){
  render0.apply(this, arguments);
  var pl = S.pendingLead;
  if(pl && S.user && S.view !== 'editor' && db.leads.some(function(l){ return l.id === pl; })){
    S.pendingLead = null; try{ history.replaceState(null, '', '#' + S.view); }catch(e){}
    setTimeout(function(){ openLead(pl); }, 80);
  }
};
/* ---- boot ---- */
if(REMOTE){ db = emptyDb(); fromHash(); bootRemote(); }
else {
  db = loadDb();
  if(!db || !db.funnels){ db = seed(); }
  db.defaults = db.defaults || {webhook:''}; db.brand = db.brand || T.theme('clean'); db.fonts = db.fonts || {google:[], uploaded:[]};
  db.clients = db.clients || []; db.users = db.users || [];
  if(!db.users.some(function(u){ return u.role === 'admin'; })) db.users.unshift({id:uid(), email:'admin@demo.de', password:'demo', name:'Benjamin', role:'admin'});
  if(!db.clients.length && db.version !== 2){ var dc = {id:uid(), name:'Muster Holzbau GmbH', contact:'info@musterholzbau.de', logo:'', createdAt:Date.now()}; db.clients.push(dc); db.users.push({id:uid(), email:'kunde@musterholzbau.de', password:'demo', name:'Thomas Muster', role:'client', clientId:dc.id}); }
  db.version = 2; save(true);
  try{ var sid = sessionStorage.getItem('fs.session'), su = db.users.filter(function(x){ return x.id === sid; })[0]; if(su) S.user = {id:su.id, email:su.email, name:su.name, role:su.role, clientId:su.clientId || null, avatar:su.avatar || ''}; }catch(e){}
  applyAccent(db.accent);
  ensureFonts(); fromHash(); render();
}
window.FS = {db:function(){ return db; }, S:S, exportHtml:exportHtml, loginAs:function(email){ var u = db.users.filter(function(x){ return x.email === email; })[0]; if(u) loginLocal(u); }};
})();

