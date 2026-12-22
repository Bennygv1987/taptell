/* ================= Interesse =================
   Listen zeigen statt der ersten Antworten die ein bis zwei, die vor dem Anruf zählen („Eiche massiv · 6 Personen“).
   Im Editor markierbar: props.inList je Frage. Ohne Markierung ordnet TapTell die Antworten nach Thema (Reihenfolge = Rang). */
var IN_MAX = 2;
var IN_NO = /plz|postleit|\b(ort|stadt|wohnort|adresse|stra(ss|ß)e)\b|kommentar|nachricht|kontaktwunsch|aufmerksam|erfahren über|erreich/i;
var IN_TOP = {
  anfrage:[/termin/i, /produkt|modell|leistung|material|interess|thema|projekt|anliegen|wunsch|ziel|erreichen|form|geb(ä|ae)ude|haus|raum|angebot|behandlung/i, /gr(ö|oe)(ß|ss)e|fl(ä|ae)che|menge|anzahl|personen|verbrauch|budget|wie viele|l(ä|ae)nge|breite/i, /wann|zeitraum|start|beginn|losgehen/i],
  bewerbung:[/stelle|position|t(ä|ae)tigkeit|beruf|bereich|job/i, /ausbildung|qualifikation|abschluss|gelernt/i, /erfahrung/i, /wann|start|beginn|eintritt/i, /f(ü|ue)hrerschein/i]
};
/* Fragen, die sich in der Liste zeigen lassen; Kontaktdaten stehen in einer eigenen Spalte */
function inCan(type, p, key){ return ['choice', 'slider', 'calendar', 'input'].indexOf(type) >= 0 && !(type === 'input' && (p.inputType === 'email' || p.inputType === 'tel' || /name/i.test(key || ''))); }
function inMarked(f){ var m = {}; ((f && f.pages) || []).forEach(function(pg){ (pg.blocks || []).forEach(function(b){ if((b.props || {}).inList) m[FP.keyOf(b)] = 1; }); }); return m; }
/* Zahl, Ja oder Nein sagt ohne die Frage nichts */
function inTxt(x){
  var v = String(x.value).trim(), l = String(x.label || '').replace(/[?:*]+\s*$/, '').trim();
  return /^([\d.,]+|ja|nein|vielleicht|egal)$/i.test(v) && l && l !== v ? l + ': ' + v : v;
}
function leadInterest(l){
  var fs = (l.fields || []).filter(function(x){ return x.value && inCan(x.type, x, x.key); }), mk = inMarked(getF(l.funnelId)), pick = fs.filter(function(x){ return mk[x.key]; });
  if(!pick.length){
    var top = IN_TOP[leadKind(l) === 'bewerbung' ? 'bewerbung' : 'anfrage'], used = {};
    fs = fs.filter(function(x){ return !IN_NO.test(x.key + ' ' + x.label) && x.inputType !== 'textarea'; });
    top.forEach(function(re, i){ var hit = fs.filter(function(x){ return used[x.key] == null && (re.test(x.key + ' ' + x.label) || (!i && x.type === 'calendar')); })[0]; if(hit) used[hit.key] = i; });
    /* danach übrige Auswahlfragen in der Reihenfolge des Funnels */
    var rank = function(x){ return used[x.key] != null ? used[x.key] : (/^(ja|nein)$/i.test(x.value) ? 40 : x.type === 'choice' ? 20 : 30); };
    pick = fs.map(function(x, i){ return [rank(x), i, x]; }).sort(function(a, b){ return a[0] - b[0] || a[1] - b[1]; }).map(function(x){ return x[2]; });
  }
  return pick.slice(0, IN_MAX).map(inTxt);
}
/* Suche geht weiter über alle Antworten, nicht nur über die gezeigten */
function leadAll(l){ return (l.fields || []).filter(function(x){ return x.type !== 'signature' && x.type !== 'image'; }).map(function(x){ return x.value; }).join(' '); }
/* Funnel-Name nur, wenn er etwas unterscheidet */
function inMulti(ls){ var a = ls[0] && ls[0].funnelId; return ls.some(function(l){ return l.funnelId !== a; }); }
function inCell(l, html, multi){ return '<td class="hm cans"><span class="csum">'+(html || '<span class="dim">–</span>')+'</span>'+(multi ? '<small class="cfn">'+esc(l.funnelName || '')+'</small>' : '')+'</td>'; }
