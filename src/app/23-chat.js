/* ================= Chat-Funnel im Editor =================
   Nur für Funnels, die als Chat angelegt sind (settings.dialog). Aussehen, Gesprächstexte und KI-Assistenz.
   Das Wissen für die KI liegt unter settings.automation.chat und wird nie an Besucher ausgeliefert. */
function isChat(){ return FP.isDlg(F()); }
var CHAT_HIDE = {}; ('layout faceStyle faceNoText faceBare cols zoom ratio coverFade coverAlign autoNext emoji fold foldText foldHint def slide sub full arrow').split(' ').forEach(function(k){ CHAT_HIDE[k] = 1; });
/* Bausteine, die in einem Gespräch Sinn ergeben */
var CHAT_LIB = {}; ('text image video list choice multi imgchoice input email phone textarea slider rating nps calendar upload signature checkbox button submit summary testimonial greviews seals person faq recap steps loader coupon').split(' ').forEach(function(k){ CHAT_LIB[k] = 1; });
function chatFields(list, type){
  var inner = function(sp){ return sp[1] === 'row' ? sp[2].filter(function(x){ return !CHAT_HIDE[x[0]]; }) : null; };
  return list.filter(function(sp){ return sp[1] === 'row' ? inner(sp).length : !CHAT_HIDE[sp[0]] && sp[1] !== 'icpick'; }).map(function(sp){
    if(type !== 'button' && (sp[0] === 'label' || sp[0] === 'question') && FP.DLG_ASK[type]) return [sp[0], 'textarea', 'Frage'].concat(sp.slice(3));
    return sp;
  });
}
function chatBlock(b){
  var p = b.props, h = '';
  if(b.type === 'button') return ['url','wa'].indexOf(p.action) < 0 ? field(['say','text','So schreibt es der Besucher','Leer = Text des Buttons.'], p, 'p') : '';
  if(!FP.DLG_ASK[b.type]) return '';
  h += '<div class="flab fsec">Im Gespräch</div>' + field(['re','textarea','Reaktion auf die Antwort', b.type === 'choice' ? 'Gilt, wenn die gewählte Antwort keine eigene Reaktion hat.' : 'Zum Beispiel „Danke, {{vorname}}!“. Leer = direkt weiter.'], p, 'p');
  if(b.type !== 'choice') h += field(['em','text','Emoji an der Antwort (optional)'], p, 'p');
  if(b.type !== 'input') h += b.type === 'choice' && !p.multi ? '' : field(['okLabel','text','Text zum Absenden','Leer = „Senden“.'], p, 'p');
  if(!p.required && b.type !== 'slider') h += '<div class="row2">'+field(['skipLabel','text','Text zum Überspringen'], p, 'p')+field(['skipSay','text','So schreibt es der Besucher'], p, 'p')+'</div>';
  return h;
}
function chatOption(o, i){
  var t = function(k, label, ph){ return '<div class="fld"><label>'+label+'</label><input class="inp" data-o="'+k+'" data-oi="'+i+'" value="'+esc(o[k] || '')+'" placeholder="'+esc(ph)+'"></div>'; };
  return t('say', 'So schreibt es der Besucher', o.label || 'z. B. Am liebsten so bald wie möglich') + t('re', 'Reaktion des Chats', 'z. B. Perfekt, das bekommen wir hin.') + t('em', 'Emoji an der Antwort (optional)', 'z. B. 👍');
}
function chatDesign(){
  var t = F().theme, f = F(), face = function(k, i){ var v = t[k] || ''; return '<div class="chfc"><span class="chava'+(v ? '' : ' none')+'"'+(v ? ' style="background-image:url(&quot;'+esc(FP.dlgFace(v))+'&quot;)"' : '')+'>'+(v ? '' : i ? I('plus',14) : esc(FP.chatIni(FP.dlgName(t))))+'</span>'
    + '<div class="chfs">'+Object.keys(FP.DLG_FACES).map(function(x){ return '<button class="chava'+(v === x ? ' on' : '')+'" data-a="chFace" data-k="'+k+'" data-v="'+x+'" aria-label="Gezeichneter Avatar" aria-pressed="'+(v === x)+'" style="background-image:url(&quot;'+esc(FP.dlgFace(x))+'&quot;)"></button>'; }).join('')+'</div></div>'
    + field([k, 'image', i ? 'Oder Foto' : 'Oder eigenes Foto'], Object.assign({}, t, /^@/.test(v) ? {[k]:''} : {}), 't'); };
  var h = '<div class="psec"><h5>Gegenüber</h5><div class="row2"><div class="fld"><label>Name</label><input class="inp" data-t="chatName" value="'+esc(t.chatName||'')+'" placeholder="z. B. Team Muster"></div><div class="fld"><label>Status</label><input class="inp" data-t="chatRole" value="'+esc(t.chatRole||'')+'" placeholder="'+(f.settings.dlgAi ? 'Digitale Assistenz' : 'Online')+'"></div></div>'
    + '<div class="fld"><label>Avatar</label>'+face('chatAvatar', 0)+'</div>'
    + '<div class="fld"><label>Zweiter Avatar (optional)</label>'+face('chatAvatar2', 1)+'</div>'
    + (t.chatAvatar2 ? '<div class="fld"><label>Dritter Avatar (optional)</label>'+face('chatAvatar3', 2)+'</div>' : '')
    + '<div class="hint">Zeig echte Gesichter nur von Menschen, die wirklich zum Betrieb gehören.</div></div>';
  h += '<div class="psec"><h5>Farbwelt</h5><div class="chsk" role="radiogroup" aria-label="Farbwelt">'+Object.keys(FP.DLG_SKINS).map(function(k){ var s = FP.DLG_SKINS[k], on = (t.dlgSkin || 'flieder') === k;
      return '<button role="radio" aria-checked="'+on+'" class="'+(on ? 'on' : '')+'" data-a="chSkin" data-v="'+k+'"><span style="background:linear-gradient(160deg,'+s.b1+','+s.b2+')"><i style="background:'+s.bot+'"></i><i style="background:'+s.me+'"></i><i style="background:'+s.ac+'"></i></span>'+s.n+'</button>'; }).join('')+'</div><div class="hint">Textfarben passen sich an, damit alles lesbar bleibt.</div></div>';
  h += '<div class="psec"><h5>Eigene Farben</h5>' + [['bot','Nachrichten des Chats'],['me','Nachrichten des Besuchers'],['bg','Chat-Hintergrund'],['ac','Akzent und Senden'],['b1','Verlauf außen von'],['b2','Verlauf außen bis']].map(function(x){ var k = 'dlg_' + x[0]; return field([k, 'color', x[1]], t, 't'); }).join('')
    + '<div class="hint">Leer = Farbe der Farbwelt. Eine andere Farbwelt setzt eigene Farben zurück.</div></div>';
  h += '<div class="psec"><h5>Schrift</h5><div class="fld"><label>Schriftart</label>'+fontSelect('t','font',t.font)+'</div>'+field(['scale','range','Schriftgröße',[85,120,5,'%',100]], t, 't')+'</div>';
  h += '<div class="psec"><h5>Verhalten</h5>'+field(['dlgSpeed','seg','Tipptempo',[['fast','Schnell'],['','Normal'],['slow','Ruhig']]], t, 't')
    + field(['dlgFrame','seg','Am Rechner',[['','Karte auf Verlauf'],['full','Ganze Breite']]], t, 't') + field(['progress','seg','Fortschritt oben',[['bar','Zeigen'],['none','Aus']]], t, 't')
    + '<div class="fld"><label>Text im Schreibfeld</label><input class="inp" data-t="dlgPh" value="'+esc(t.dlgPh||'')+'" placeholder="Oder schreib einfach …"></div></div>';
  h += '<div class="psec"><h5>Fußzeile</h5><div class="fld"><label>Impressum (Link)</label><input class="inp" data-t="footImp" value="'+esc(t.footImp||'')+'" placeholder="https://kunde.de/impressum" inputmode="url" spellcheck="false"></div>'
    + '<div class="fld"><label>Datenschutz (Link)</label><input class="inp" data-t="footPriv" value="'+esc(t.footPriv||'')+'" placeholder="https://kunde.de/datenschutz" inputmode="url" spellcheck="false"></div>'+field(['footBadge','toggle','TapTell-Hinweis zeigen'], t, 't')+'</div>';
  return h;
}
function chatAiPanel(f, s){
  if(!FP.isDlg(f)) return '';
  var a = (s.automation && s.automation.chat) || {}, n = String(a.know || '').length;
  return '<div class="psec"><h5>'+I('sparkles',13)+'KI-Assistenz</h5><label class="tgl"><span>Freie Fragen mit KI beantworten</span><input type="checkbox" data-s="dlgAi" data-bool data-rp'+(s.dlgAi ? ' checked' : '')+'><span class="sw"></span></label>'
    + '<div class="hint" style="margin:-6px 0 12px">Die KI antwortet nur mit dem, was du hier hinterlegst, und führt danach zur offenen Frage zurück. Im Chat steht sichtbar, dass eine KI antwortet.</div>'
    + (s.dlgAi ? '<div class="fld"><label>Was die KI wissen darf</label><textarea class="inp" rows="9" maxlength="8000" data-chat="know" placeholder="'+esc('Öffnungszeiten: Mo bis Fr, 8 bis 17 Uhr\nPreise: Beratung kostenlos, Bad ab 12.000 €\nLieferzeit: 6 bis 8 Wochen\nEinzugsgebiet: Köln und Umgebung')+'">'+esc(a.know || '')+'</textarea><div class="hint" id="chKnow">'+n+' von 8000 Zeichen. Nur für die KI, Besucher sehen den Text nicht.</div></div>'
      + '<div class="fld"><label>Tonfall (optional)</label><input class="inp" data-chat="tone" maxlength="200" value="'+esc(a.tone || '')+'" placeholder="z. B. herzlich, kurz, ohne Fachwörter"></div>'
      + '<div class="callout">'+I('info',15)+'<div>Der Betrieb sollte die KI-Assistenz in seiner Datenschutzerklärung nennen. E-Mail-Adressen und Telefonnummern gehen nie an die KI.</div></div>' : '')
    + '<div class="fld"><label>Antwort, wenn es keine passende gibt</label><input class="inp" data-s="dlgMiss" value="'+esc(s.dlgMiss||'')+'" placeholder="Das gebe ich mit deiner Anfrage weiter."><div class="hint">Alle freien Fragen stehen später beim Kontakt.</div></div></div>';
}
function chatInput(el){
  var f = F(), k = el.getAttribute('data-chat'); snap(); f.settings.automation = f.settings.automation || {}; f.settings.automation.chat = f.settings.automation.chat || {};
  f.settings.automation.chat[k] = el.value; touch(); var h = $('#chKnow'); if(h && k === 'know') h.textContent = el.value.length + ' von 8000 Zeichen. Nur für die KI, Besucher sehen den Text nicht.';
}
