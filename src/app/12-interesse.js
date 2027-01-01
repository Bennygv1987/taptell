/* ================= Interesse =================
   Listen zeigen statt der ersten Antworten die ein bis zwei, die vor dem Anruf zählen („Eiche massiv · 6 Personen“).
   Im Editor markierbar: props.inList je Frage. Ohne Markierung ordnet TapTell die Antworten nach Thema (Reihenfolge = Rang). */
/* Gerechnet wird in TTMail.interestOf (automation-mail.mjs), weil die Mail mit Namen im Brief dieselbe Zeile zeigt. */
/* Fragen, die sich in der Liste zeigen lassen; Kontaktdaten stehen in einer eigenen Spalte */
function inCan(type, p, key){ return TTMail.inCan(type, p, key); }
function leadInterest(l){ var f = getF(l.funnelId); return TTMail.interestOf(l.fields, f && f.pages, leadKind(l)); }
/* Suche geht weiter über alle Antworten, nicht nur über die gezeigten */
function leadAll(l){ return (l.fields || []).filter(function(x){ return x.type !== 'signature' && x.type !== 'image'; }).map(function(x){ return x.value; }).join(' '); }
/* Funnel-Name nur, wenn er etwas unterscheidet */
function inMulti(ls){ var a = ls[0] && ls[0].funnelId; return ls.some(function(l){ return l.funnelId !== a; }); }
function inCell(l, html, multi){ return '<td class="hm cans"><span class="csum">'+(html || '<span class="dim">–</span>')+'</span>'+(multi ? '<small class="cfn">'+esc(l.funnelName || '')+'</small>' : '')+'</td>'; }
