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
 + 'faceStyle faceNoText faceBare faceEnds cols colsD optAlign optFw optSubFw zoom slide slW coverFade coverAlign coverFadeS coverTx coverSize coverRad chipStyle chipArr chipIcon chipGrad chipRad chipSize '
 + 'calStyle calAcc calAccText calShape calDays calDayShadow calSelShadow slotStyle slotCols foldStyle foldIcon foldSize foldRad foldColor calCard calBg calText calRadius bxStyle tapFx tapC tapC1 tapC2 chip labels gray speed acolor hand flip rotate showBar showValue').split(' ').forEach(function(k){ DESIGN_K[k] = 1; });
var DESIGN_T = {slides:{view:1}, steps:{view:1, marker:1, line:1, mSize:1, motion:1}, social:{size:1}, arrow:{size:1, style:1, anim:1, len:1, lw:1, dash:1, head:1, headS:1, lift:1, ff:1, tSize:1, tFw:1, tAlign:1, tW:1, tGap:1, tRot:1, tColor:1, tBg:1}, loader:{size:1, anim:1}};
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
  if(b.type === 'steps') b.props.items = (b.props.items || []).map(FP.tlItem); /* ältere Schritte „Titel | Beschreibung“ bearbeitbar machen */
  var p = b.props, tab = S.etab || 'c', fs = splitFields(FIELDS[b.type] || [], b.type), F_ = function(list, vals){ return list.map(function(sp){ return field(sp, vals || p, 'p'); }).join(''); };
  var h = '<div class="bhead"><span class="lic">'+I(BICON[b.type]||'grid')+'</span><div><b>'+esc(BNAME[b.type]||b.type)+'</b><small>Seite '+(S.pi+1)+' · '+esc(curPage().name)+'</small></div><span style="flex:1"></span><button class="ibtn" data-a="bdup" title="Duplizieren (⌘D)">'+I('dup')+'</button><button class="ibtn" data-a="bcopy" title="Kopieren (⌘C)">'+I('copy')+'</button><button class="ibtn" data-a="bdel" title="Löschen">'+I('trash')+'</button></div>';
  var chat = isChat(); if(chat){ if(tab === 'd') tab = 'c'; fs.c = chatFields(fs.c, b.type); }
  var tabs = chat ? [['c','Inhalt'],['a','Mehr']] : [['c','Inhalt'],['d','Design'],['a','Mehr']];
  h += '<div class="etabs" role="tablist" style="--i:'+tabs.map(function(t){ return t[0]; }).indexOf(tab)+'">'+tabs.map(function(t){ return '<button role="tab" aria-selected="'+(tab===t[0])+'" class="'+(tab===t[0]?'on':'')+'" data-a="etab" data-v="'+t[0]+'">'+t[1]+'</button>'; }).join('')+'<i class="etab-ind" aria-hidden="true"></i></div>';
  if(tab === 'c'){
    h += '<div class="epane">' + (fs.c.length ? F_(fs.c) : '<p class="hint">Dieses Element hat keinen eigenen Inhalt. Aussehen und Verhalten findest du unter „Design“ und „Mehr“.</p>');
    if(chat) h += chatBlock(b);
    if(b.type === 'button' && p.slide) h += '<button class="btn sm" data-a="slideTry" style="width:100%;justify-content:center;margin:4px 0 10px">'+I('play',13)+'Ende-Animation ansehen</button>';
    if(!chat && FP.foldable(b)) h += '<button class="btn sm" data-a="foldTry" style="width:100%;justify-content:center;margin:4px 0 10px">'+I('play',13)+'Aufklappen ansehen</button>';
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
    h += accSec('el-'+b.type, esc(BNAME[b.type]||'Element'), F_(fs.d) + (b.type === 'steps' && p.motion !== 'none' ? '<button class="btn sm" data-a="tlTry" style="width:100%;justify-content:center">'+I('play',13)+'Bewegung ansehen</button>' : ''), overrides(fs.d, p), true);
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
  var f = F(), pg = curPage(), chat = isChat();
  var h = '<div class="psec"><h5>Seite '+(S.pi+1)+' von '+f.pages.length+'</h5>'
    + '<div class="fld"><label>Name</label><input class="inp" data-pp="name" value="'+esc(pg.name)+'"></div>'
    + (f.theme.split ? field(['splitImg','image','Bild am Rechner (nur diese Seite)'], pg, 'pp') : '')
    + (function(){ var end = isEndPage(f, S.pi), fixed = end && !pg.end; return '<label class="tgl"><span>Ende-Seite</span><input type="checkbox" data-a="pEnd"'+(end?' checked':'')+(fixed?' disabled':'')+'><span class="sw"></span></label><div class="hint" style="margin:-6px 0 12px">'+(fixed ? 'Die letzte Seite ist immer ein Ende. Weitere Ende-Seiten, z. B. eine eigene Danke-Seite je nach Antwort, markierst du hier.' : end ? 'Hier endet der Funnel: Die Anfrage wird beim Öffnen gespeichert, es gibt kein Weiter.' : 'Für eigene Danke-Seiten je nach Antwort. Die Seite rückt in der Liste unter die Linie.')+'</div>'; })()
    + ((f.settings||{}).scene && !chat ? '<div class="fld"><label>3D-Szene auf dieser Seite</label><select class="inp" data-pp="sc">'+FP.scStates(f).map(function(x){ return '<option value="'+x[0]+'"'+((pg.sc||'')===x[0]?' selected':'')+'>'+x[1]+'</option>'; }).join('')+'</select></div>' : '')
    + (chat ? '' : '<label class="tgl"><span>Breites Layout auf Desktop</span><input type="checkbox" data-pp="wide" data-bool'+(pg.wide?' checked':'')+'><span class="sw"></span></label>')
    + (chat ? '' : '<label class="tgl"><span>Inhalt vertikal zentrieren</span><input type="checkbox" data-pp="vcenter" data-bool'+(pg.vcenter?' checked':'')+'><span class="sw"></span></label>')
    + (chat ? '' : '<label class="tgl"><span>Fortschrittsbalken ausblenden</span><input type="checkbox" data-pp="hideProgress" data-bool'+(pg.hideProgress?' checked':'')+'><span class="sw"></span></label>')
    + (chat ? '' : '<label class="tgl"><span>Logo ausblenden</span><input type="checkbox" data-pp="hideLogo" data-bool'+(pg.hideLogo?' checked':'')+'><span class="sw"></span></label>')
    + ((f.settings||{}).dock ? '<label class="tgl"><span>Konfigurator-Leiste ausblenden</span><input type="checkbox" data-pp="noDock" data-bool'+(pg.noDock?' checked':'')+'><span class="sw"></span></label>' : '')
    + '<label class="tgl"><span>Konfetti nach erfolgreicher Anfrage</span><input type="checkbox" data-pp="confetti" data-bool'+(pg.confetti?' checked':'')+'><span class="sw"></span></label>'+(pg.confetti?'<div class="hint" style="margin:-6px 0 12px">Fällt von oben, wenn diese Seite nach dem Absenden erscheint – z. B. auf der Danke-Seite.</div>':'')
    + '<label class="tgl"><span>Anfrage beim Öffnen speichern</span><input type="checkbox" data-pp="submitOnEnter" data-bool'+(pg.submitOnEnter?' checked':'')+'><span class="sw"></span></label>'
    + (chat ? '' : '<label class="tgl"><span>Zurück-Button erlauben</span><input type="checkbox" data-pp="allowBack" data-bool data-inv'+(pg.allowBack===false?'':' checked')+'><span class="sw"></span></label>')
    + (chat || FP.hasButton(pg) || FP.isEnd(f, S.pi) ? '' : '<label class="tgl"><span>Automatischer Weiter-Button</span><input type="checkbox" data-pp="autoButton" data-bool data-inv data-rp'+(pg.autoButton===false?'':' checked')+'><span class="sw"></span></label>' + (pg.autoButton===false?'':'<div class="fld"><label>Button-Text</label><input class="inp" data-pp="buttonLabel" value="'+esc(pg.buttonLabel||'')+'" placeholder="'+esc(f.theme.nextLabel||'Weiter')+'"></div>'+'<button type="button" class="btn sm" data-a="autoBtn" style="margin-top:-2px">'+I('pointer',13)+'Als normalen Button gestalten</button><p class="hint">Danach stellst du Stil, Icon, Größe und Text ein wie bei jedem Button, z. B. „Nur Text“.</p>'))
    + '</div>';
  h += abPanel(f, pg);
  var lgN = (pg.logic||[]).filter(function(r){ return r.goto; }).length;
  h += '<div class="psec"><h5>'+I('branch',13)+'Weiterleitung</h5><button class="btn sm" data-a="flow" style="width:100%;justify-content:center;margin-bottom:10px">'+I('branch',13)+(lgN ? 'Logik bearbeiten ('+lgN+(lgN===1?' Regel':' Regeln')+')' : 'Logik-Builder öffnen')+'</button>'+(pg.end ? '<div class="hint" style="margin-bottom:10px">Ende-Seite: Danach geht es nicht weiter.</div>' : '<div class="fld"><label>Nach dieser Seite</label><select class="inp" data-pp="next">'+pageOptions(pg.next,'Nächste Seite (Standard)')+'</select><div class="hint">Regeln aus dem Logik-Builder und Antwort-Verzweigungen haben Vorrang.</div></div>')
    + '<div class="flab">Weiterleitung nach Punktzahl (Quiz)</div>' + (pg.scoreRoutes||[]).map(function(r, i){ return '<div class="strl" style="align-items:center"><input class="inp" type="number" style="width:58px" data-sr="'+i+'" data-sk="min" value="'+r.min+'" title="von"><span style="color:var(--mut)">–</span><input class="inp" type="number" style="width:58px" data-sr="'+i+'" data-sk="max" value="'+r.max+'" title="bis"><select class="inp" data-sr="'+i+'" data-sk="goto">'+pageOptions(r.goto,'Seite wählen')+'</select><button class="ibtn" data-a="srDel" data-i="'+i+'">'+I('x')+'</button></div>'; }).join('')
    + '<button class="btn sm" data-a="srAdd">'+I('plus',13)+'Regel hinzufügen</button><div class="hint">Summe der Punkte aller gewählten Antworten.</div></div>';
  if(!chat) h += '<div class="psec"><h5>Tipp-Effekte</h5>' + field(['tapFx','select','Antworten auf dieser Seite',tapOpts(true)], pg, 'pp') + field(['btnFx','select','Buttons auf dieser Seite',tapOpts(true)], pg, 'pp') + '<div class="hint">„Wie im Funnel“ nimmt die Einstellung aus Design → Tipp-Effekte.</div></div>';
  if(!chat) h += '<div class="psec"><h5>Hintergrund</h5><div class="fld"><label>Hintergrundfarbe (nur diese Seite)</label><div style="display:flex;gap:6px">'+colorField('pp','bg',pg.bg||'')+(pg.bg?'<button class="ibtn" data-a="clearProp" data-scope="pp" data-k="bg">'+I('x')+'</button>':'')+'</div></div>'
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
  var t = F().theme || {}, on = ['fxSubmit','fxMicro','fxInputs','fxProg','fxNext','fxFull','progNear'].filter(function(k){ return t[k]; }).length + (t.fxConf ? 1 : 0);
  var sec = function(title, inner){ return '<div class="psec"><h5>'+title+'</h5>'+inner+'</div>'; };
  var tryb = function(v, label){ return '<button class="btn sm" data-a="fxTry" data-v="'+v+'">'+I('play',13)+label+'</button>'; };
  return '<div class="callout beta-note">'+I('sparkles',15)+'<div><b>Beta-Funktionen</b><span>Neue Effekte zum Testen. Jeder lässt sich einzeln schalten und gilt nur für diesen Funnel. Live sind sie nach dem Veröffentlichen.'+(on ? ' Aktiv: '+on+'.' : '')+'</span></div></div>'
    + sec('Absende-Moment', field(['fxSubmit','toggle','Einschalten','Button wird zum Kreis, lädt, zeichnet einen Haken. Dann füllt die Hauptfarbe kurz den Bildschirm, danach kommt die Danke-Seite.'], t, 't') + tryb('sent', 'Im Handy ansehen'))
    + sec('Konfetti', field(['fxConf','select','Form',FP.CONF_STYLES], t, 't') + '<div class="hint" style="margin:-6px 0 12px">Gilt überall, wo Konfetti kommt (Seite → Konfetti nach erfolgreicher Anfrage).</div>'
      + (t.fxConf === 'emoji' ? '<div class="fld"><label>Emojis</label><input class="inp" data-t="fxConfEmoji" value="'+esc(t.fxConfEmoji||'')+'" placeholder="Leer = Party-Mix"><div class="hint">Einfach hintereinander einfügen.</div></div>' : '')
      + tryb('conf', 'Konfetti testen'))
    + sec('Mikroanimationen', field(['fxMicro','toggle','Einschalten','Antwortkarten federn und zeigen eine Welle ab dem Fingerpunkt, die anderen treten zurück. Sterne ploppen nacheinander. Auf Android vibriert es leicht.'], t, 't'))
    + sec('Eingabefelder', field(['fxInputs','toggle','Einschalten','Die Beschriftung steht im leeren Feld und gleitet beim Tippen nach oben. Gültige E-Mail und Telefonnummer bekommen einen Haken, bei Fehlern schüttelt das Feld kurz.'], t, 't'))
    + sec('Fortschrittsbalken', field(['fxProg','toggle','Einschalten','Der Balken federt, eine Lichtkante läuft mit. Kurz vor dem Ende erscheint einmal „Fast geschafft“.'], t, 't')
      + field(['progNear','toggle','Letzter Schritt fast voll','Die letzte Seite vor dem Ende zeigt den Balken schon bei 92 %, damit klar ist: gleich geschafft.'], t, 't')
      + field(['fxFull','toggle','Balken füllt sich zum Schluss','Nach dem letzten Schritt läuft der Balken voll, leuchtet kurz und zeigt einen Haken. Danach kommt die Danke-Seite, etwa 0,7 Sekunden später.'], t, 't'))
    + sec('Weiter-Button', field(['fxNext','toggle','Einschalten','Sobald alle Pflichtangaben einer Seite stimmen, federt der Button einmal und leuchtet kurz auf.'], t, 't'))
    + sec('Animiertes Icon', '<p class="hint" style="margin:0">Neues Element: links unter Elemente → Beta. Linien-Icon in deiner Hauptfarbe, das sich zeichnet, ploppt, schwebt oder wackelt.</p>');
}
function panelDesign(){
  if(isChat()) return chatDesign();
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
/* Konfigurator-Leiste: eignet sich der Funnel dafür? Zählt sichtbare Auswahl-Schritte, Bilder und Preise. */
function dockFit(f){
  var g = {pages:f.pages.filter(function(p){ return !p.hidden; }), settings:f.settings, theme:f.theme}, qs = [], s = f.settings || {};
  g.pages.forEach(function(pg, i){ if(FP.dockOn(Object.assign({}, g, {settings:Object.assign({}, s, {dock:true})}), i)) (pg.blocks || []).filter(FP.dockQ).forEach(function(b){ qs.push(b); }); });
  var opt = function(k){ return qs.filter(function(b){ return (b.props.options || []).some(function(o){ return k === 'img' ? o.img : +o.price || +o.unitPrice; }); }).length; }, im = opt('img'), pr = opt('price'), out = [];
  if((f.theme || {}).chat) out.push([0, 'Im Chat-Modus erscheint die Leiste nicht.']);
  out.push([qs.length > 2, qs.length + (qs.length === 1 ? ' Auswahl-Schritt' : ' Auswahl-Schritte') + (qs.length > 2 ? '' : ', sinnvoll ab 3')]);
  out.push([im * 2 >= qs.length && im > 0, im ? im + (im === 1 ? ' Schritt' : ' Schritte') + ' mit Bildern' : 'Keine Bilder bei den Antworten. Mit Bildern wirkt die Leiste deutlich besser.']);
  if(s.dockPrice !== false) out.push([pr > 0, pr ? pr + (pr === 1 ? ' Schritt' : ' Schritte') + ' mit Preisen' : 'Keine Preise bei den Antworten. Die Leiste zeigt dann ' + (+s.basePrice ? 'nur den Grundpreis.' : 'nur die Auswahl.')]);
  return out;
}
function dockPanel(f, s){
  var h = '<div class="psec"><h5>'+I('layers',13)+'Konfigurator-Leiste</h5>' + field(['dock','toggle','Auswahl und Preis unten mitlaufen lassen','Eine schwebende Leiste zeigt auf jeder Frage-Seite den aktuellen Stand und lässt sich hochziehen. Sie übernimmt den Weiter-Button. Gedacht für Konfiguratoren, bei denen Seite für Seite ein Produkt entsteht.'], s, 's');
  if(!s.dock) return h + '</div>';
  var pg = function(k, label, first){ return '<div class="fld"><label>'+label+'</label><select class="inp" data-s="'+k+'">'+pageOptions(s[k] || '', first)+'</select></div>'; };
  h += '<div class="dkfit">' + dockFit(f).map(function(x){ return '<div class="'+(x[0] ? 'ok' : '')+'">'+I(x[0] ? 'check' : 'info',14)+'<span>'+esc(x[1])+'</span></div>'; }).join('') + '</div>'
    + pg('dockFrom', 'Leiste zeigen ab', 'Erste Frage (Standard)')
    + field(['dockPrice','toggle','Preis zeigen',null,null,true], s, 's')
    + (s.dockPrice === false ? '' : pg('dockPriceFrom', 'Preis zeigen ab', 'Sofort (Standard)') + ((s.priceMode || 'exact') === 'exact' ? field(['dockItems','toggle','Aufpreise einzeln zeigen','Bei Spanne und ab-Preis bleiben Einzelpreise immer verborgen.',null,true], s, 's') : ''))
    + '<div class="fld"><label>Überschrift</label><input class="inp" data-s="dockTitle" value="'+esc(s.dockTitle||'')+'" placeholder="Deine Auswahl"></div>'
    + '<div class="fld"><label>Hinweis unter der Liste (optional)</label><input class="inp" data-s="dockNote" value="'+esc(s.dockNote||'')+'" placeholder="Unverbindlicher Richtpreis inkl. MwSt."></div>'
    + '<div class="fld"><label>Aussehen</label><div class="segf">'+[['light','Wie der Funnel'],['dark','Dunkel']].map(function(x){ return '<button data-a="seg" data-scope="s" data-k="dockLook" data-v="'+x[0]+'" data-t="string" class="'+((s.dockLook||'light')===x[0]?'on':'')+'">'+x[1]+'</button>'; }).join('')+'</div></div>'
    + '<div class="row2">' + field(['dockBg','color','Hintergrund'], s, 's') + field(['dockTx','color','Text'], s, 's') + '</div>'
    + '<div class="hint">Die Namen in der Liste kommen aus den Seitennamen. Einzelne Seiten nimmst du unter „Seite“ aus.</div>';
  return h + '</div>';
}
function panelSettings(){
  var f = F(), s = f.settings;
  var keys = []; FP.allBlocks(f).forEach(function(b){ if(['choice','input','slider','rating','calendar','checkbox','upload','signature'].indexOf(b.type) >= 0 && b.props.key) keys.push(b.props.key); });
  ensureSlug(f);
  var h = '<div class="psec"><h5>Allgemein</h5><div class="fld"><label>Funnel-Name</label><input class="inp" data-fn value="'+esc(f.name)+'"></div>'
    + '<label class="tgl"><span>„Weitermachen, wo du aufgehört hast“</span><input type="checkbox" data-s="resume" data-bool data-inv'+(s.resume===false?'':' checked')+'><span class="sw"></span></label><div class="hint" style="margin:-6px 0 12px">Wer abbricht und wiederkommt, kann weitermachen. Gespeichert werden nur Auswahl-Antworten, keine Kontaktdaten, nur auf dem Gerät des Besuchers.</div>'
    + '<div class="fld"><label>Link-Adresse</label><div class="slugf"><span>/</span><input data-fslug value="'+esc(f.slug)+'" spellcheck="false"></div><div class="hint" id="fslugh">'+esc(publicUrl(f))+'</div></div>'
    + '<div class="fld"><label>Art</label><select class="inp" data-s="kind">'+[['anfrage','Anfragen'],['feedback','Feedback'],['bewerbung','Bewerbungen'],['bericht','Berichte']].map(function(k){ return '<option value="'+k[0]+'"'+(fKind(f) === k[0] ? ' selected' : '')+'>'+k[1]+'</option>'; }).join('')+'</select><div class="hint">Feedback hat im Dashboard einen eigenen Bereich und zählt nicht zu den Anfragen.</div></div>'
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
  if(!FP.isDlg(f)) h += dockPanel(f, s);
  h += chatAiPanel(f, s);
  h += '<div class="psec"><h5>'+I('send',13)+'Automationen</h5><div class="ausum">' + autoSummary(f).map(function(x){ return '<div class="aus'+(x[3]?' on':'')+'">'+I(x[0],13)+'<span>'+x[1]+'</span><b>'+esc(x[2])+'</b></div>'; }).join('') + '</div><button class="btn sm" style="width:100%;justify-content:center;margin-top:8px" data-a="autoOpen">'+I('settings',13)+'Automationen bearbeiten</button><div class="hint">E-Mails nach jeder Anfrage, Regeln wie Sofort-Alarm, Webhooks und eigene Domain.</div></div>';
  h += jobPanel(f);
  h += mkSection(f);
  h += '<div class="psec"><h5>'+I('zap',13)+'Integrationen</h5><div class="fld"><label>Webhook-URL (aus dem Browser)</label><input class="inp" data-s="webhook" value="'+esc(s.webhook||'')+'" placeholder="https://hook.eu1.make.com/…"><div class="hint">Anfragen werden beim Absenden als JSON gesendet (Make, Zapier, n8n, Supabase Edge Function).</div></div>'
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

