/* ---------- Profilbild nach Geschlecht: erst aus dem Vornamen geschätzt, Admin kann je Eingang umstellen (l.sex = 'm' | 'w') ----------
   Nur eindeutige Vornamen zählen, Namen wie Kim, Alex oder Sascha bleiben bewusst offen. Unklar → Ersatzstil (db.avatarAlt).
   Läuft komplett im Browser, kein Name verlässt das Dashboard. */
var GN_M = 'aaron adam adrian ahmad ahmed ahmet akif alessandro alexander alfred ali alois alwin amir anas andre andreas andrej andrzej angelo anton antonio armin arne arnold arthur artur aurel axel bastian ben benedikt benjamin bernd bernhard bertram björn bodo boris bruno burak can carl carlo carlos carsten cem christian christoph christopher claus clemens constantin cornelius daniel danilo dario darius david denis dennis detlef dieter dietmar dietrich dirk dmitri dominik egon elias emil emilio emir emre enrico eric erik ernst erwin eugen fabian fabio falk felix ferdinand finn florian frank franz fred frederik friedrich fritz gabriel georg gerald gerd gerhard gernot gert giovanni gregor guido günter günther gustav hakan hamza hannes hans harald hartmut hasan heiko heinrich heinz helge helmut hendrik henning henrik henry herbert hermann holger horst hubert hugo ibrahim igor ingo ivan jakob jan janis jannik jannis jens jeremy jochen joel johann johannes jonah jonas jonathan jörg jose josef joshua julian julius jürgen justus kai karl karsten kaspar kevin klaus konrad konstantin kurt lars lasse laurenz leo leon leonard leonhard levi linus lorenz louis luca lucas ludwig lukas luis lutz magnus maik malte manfred manuel marc marcel marco marcus mario mark marko markus martin marvin mathias matteo matthias mats max maxim maximilian mehmet michael michel mike milan mirko moritz muhammad murat mustafa nico nicolas niklas nikolai nikolas noah norbert ole oliver omar oskar otto pascal patrick paul pawel peter philip philipp pierre piotr rafael ralf ralph raphael reinhard reinhold rene richard robert roland rolf roman ronny rüdiger rudolf sami samuel sebastian serkan sergej siegfried simon sören stefan steffen stephan sven theo theodor thilo thomas thorsten till tim timo tobias tom tomasz torben torsten uli ulrich uwe valentin viktor vincent volker waldemar walter werner wilhelm willi wolfgang yannick yasin yusuf zoran';
var GN_W = 'adriana agnes aleksandra alexandra alicia alina aline alma amelie amira ana andrea angela angelika anja anke anna annabell anne annegret anneliese annette annika antje antonia ayse aylin barbara beate bettina bianca birgit brigitte britta carina carla carmen carolin caroline cassandra celina charlotte christa christel christiane christin christina christine clara claudia cornelia dagmar dana daniela diana dilara doreen doris dorothea edith elena eleni elif elisa elisabeth elke ella ellen elsa elvira emily emine emma erika esra esther eva fatima fatma franziska frauke freya frida friederike gabi gabriele gerda gertrud gisela greta gudrun hanna hannah hannelore heidi heike helene helga henriette hildegard ida ilona ines inga inge ingrid irene iris isabel isabell isabella jacqueline jana janina jasmin jennifer jessica johanna josephine judith julia juliane jutta karin karina karla katarina katharina kathrin katja katrin kerstin klara kristin lara laura lea lena leonie liane lilli lina linda lisa lotta louisa luisa luise lydia madeleine magdalena maja mandy manuela mara maren margarete margit maria marie marina marion marlene martha martina mathilda melanie melina melissa merle mia michaela milena mira miriam monika nadine nadja natalie nathalie nele nicole nina nora olga paula pauline petra pia rebecca regina renate rita romy ronja rosa rosemarie ruth sabine sabrina sandra sara sarah selin silke silvia simone sina sofia sonja sophia sophie stefanie stephanie susanne svenja swantje sylvia tamara tanja tatjana theresa tina ursula ute valentina valerie vanessa vera verena veronika viktoria waltraud yasemin yvonne zeynep';
var GN = null;
function gnFold(s){ return String(s || '').toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
/* 'm' | 'w' | null */
function sexGuess(name){
  name = String(name || '').trim(); if(!name || /@/.test(name)) return null;
  if(!GN){ GN = {}; GN_M.split(' ').forEach(function(x){ GN[gnFold(x)] = 'm'; }); GN_W.split(' ').forEach(function(x){ GN[gnFold(x)] = 'w'; }); }
  var first = gnFold(name.split(/[\s,]+/)[0].split('-')[0]).replace(/[^a-z]/g, '');
  if(first.length < 2) return null;
  if(GN[first]) return GN[first];
  if(/(ine|ina|ette|elle|ella|issa|lotte|traud|gard|linde)$/.test(first)) return 'w';
  if(/(bert|helm|fried|mund|hold|wald)$/.test(first)) return 'm';
  return null;
}
/* {s, by:'admin'|'name'|null} – Admin-Vorgabe schlägt die Schätzung */
function leadSex(l){
  if(l && (l.sex === 'm' || l.sex === 'w')) return {s:l.sex, by:'admin'};
  var g = l ? sexGuess(l.name) : null; return {s:g, by:g ? 'name' : null};
}
/* Stile, die ein Geschlecht brauchen. Ohne sicheres Geschlecht gilt der Ersatzstil */
var AV_SEXED = {people:1, fotos:1};
function avAlt(){ return avOk(db.avatarAlt) && !AV_SEXED[db.avatarAlt] ? db.avatarAlt : 'glass'; }
function avLead(l){
  var n = (l && (l.name || l.email)) || (l && l.id) || '?', st = avCtx();
  return AV_SEXED[st] ? avSvg(st, n, leadSex(l).s) : avSvg(st, n);
}
/* Umschalter im Lead-Fenster, nur für Admins */
function sexPick(l){
  var r = leadSex(l), g = sexGuess(l.name), cur = l.sex === 'm' || l.sex === 'w' ? l.sex : 'auto';
  var hint = g ? 'Erkannt: ' + (g === 'm' ? 'männlich' : 'weiblich') : 'Aus dem Namen nicht sicher erkennbar, es gilt der Ersatzstil';
  return '<div class="sxp"><span class="sxl">Profilbild</span><div class="sxs" role="radiogroup" aria-label="Profilbild nach Geschlecht">'
    + [['auto', 'Automatisch'], ['m', 'Mann'], ['w', 'Frau']].map(function(o){ return '<button type="button" role="radio" data-sx="'+o[0]+'" aria-checked="'+(cur === o[0])+'" class="'+(cur === o[0] ? 'on' : '')+'">'+o[1]+'</button>'; }).join('')
    + '</div><small>'+esc(cur === 'auto' ? hint : 'Von dir festgelegt' + (g && g !== r.s ? ', Name deutet auf ' + (g === 'm' ? 'männlich' : 'weiblich') : ''))+'</small></div>';
}
function sexBind(d, l){
  var box = d.querySelector('.sxp'); if(!box) return;
  $$('[data-sx]', box).forEach(function(b){ b.onmousedown = function(e){ e.preventDefault(); }; b.onclick = function(){
    var v = b.dataset.sx; if(v === 'auto') delete l.sex; else l.sex = v;
    save(); S.ldDirty = true;
    var av = d.querySelector('.ldhero .avc'); if(av) av.innerHTML = avLead(l);
    box.outerHTML = sexPick(l); sexBind(d, l);
    var nb = d.querySelector('[data-sx="'+v+'"]'); if(nb) nb.focus({preventScroll:true});
  }; });
}
