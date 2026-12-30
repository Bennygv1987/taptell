/* Anmelden: weiße Karte vor fließender Seide (WebGL). Jeder Tastendruck schlägt eine kleine Welle im Stoff.
   Immer hell und in beiden Designs gleich, Stile in src/login.css. Ohne WebGL2 bleibt ein ruhiger Verlauf stehen,
   bei weniger Bewegung ein stehendes Bild. Die Zeichenschleife endet von selbst, sobald der Login verschwindet. */
var LG = null;
function lgShell(title, sub, inner){
  $('#app').innerHTML = '<div class="login sdl"><canvas aria-hidden="true"></canvas><div class="sdl-c"><div class="sdl-k"><div class="sdl-b">' + TT_SYM + 'TapTell</div><h1>' + title + '</h1><p class="sdl-sub">' + sub + '</p>' + inner + '</div></div></div>';
  var el = $('.sdl');
  el.querySelectorAll('.sdl-eye').forEach(function(b){
    b.onmousedown = function(e){ e.preventDefault(); };
    b.onclick = function(){ var i = b.parentNode.querySelector('input'), s = i.type === 'password'; i.type = s ? 'text' : 'password'; b.setAttribute('aria-pressed', s); b.setAttribute('aria-label', s ? 'Passwort verbergen' : 'Passwort zeigen'); };
  });
  el.addEventListener('input', function(e){ $('#lerr').textContent = ''; if(LG) LG.wave(e.target, .34); });
  el.addEventListener('focusin', function(e){ if(LG && e.target.matches('input')) LG.wave(e.target, .5); });
  LG = lgSilk(el); lgLeave(el);
}
function lgField(id, label, type, ac, more){
  return '<label class="sdl-f"><input id="' + id + '" type="' + type + '" autocomplete="' + ac + '" placeholder=" " required' + (more || '') + '><span>' + label + '</span>'
    + (type === 'password' ? '<button type="button" class="sdl-eye" aria-label="Passwort zeigen" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/><path class="sl" d="M4 4l16 16"/></svg></button>' : '') + '</label>';
}
function lgGo(t){ return '<div id="lerr" class="sdl-err" role="alert"></div><button class="sdl-go" type="submit"><b>' + t + ' <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></b><i></i></button>'; }
function lgBad(t){ var k = $('.sdl-k'), f = $('.sdl-k form'); $('#lerr').textContent = t; k.classList.remove('busy'); f.classList.remove('nudge'); void f.offsetWidth; f.classList.add('nudge'); if(LG){ LG.wave(f, 1.1); LG.wave(f, 1.1); } }
/* Geschafft: Die Seide liegt noch einen Moment über dem fertigen Dashboard und blendet aus */
function lgLeave(el){
  if(typeof MutationObserver === 'undefined') return;
  var app = $('#app'), mo = new MutationObserver(function(){
    if(app.contains(el)) return; mo.disconnect(); if(!S.user || S.needPw || el.dataset.no) return;
    el.setAttribute('aria-hidden', 'true'); el.inert = true; el.classList.add('out'); document.body.appendChild(el); void el.offsetWidth; el.classList.add('off'); setTimeout(function(){ el.remove(); }, 460);
  }); mo.observe(app, {childList:true});
}
function lgSilk(el){
  var cv = el.querySelector('canvas'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, g = null;
  try{ g = cv.getContext('webgl2', {antialias:false, alpha:false}); }catch(e){}
  if(!g){ cv.remove(); return null; }
  var sh = function(t, s){ var o = g.createShader(t); g.shaderSource(o, '#version 300 es\nprecision highp float;' + s); g.compileShader(o); return o; }, p = g.createProgram();
  g.attachShader(p, sh(g.VERTEX_SHADER, 'void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}'));
  g.attachShader(p, sh(g.FRAGMENT_SHADER, `
uniform vec2 R,M;uniform float T;uniform vec4 W[6];out vec4 o;
float H(vec2 p){float t=T*.16;vec2 q=p+.42*vec2(sin(p.y*1.5+t*1.3),cos(p.x*1.2-t));q+=.26*vec2(sin(q.y*2.6-t*1.4+1.),cos(q.x*2.2+t*1.1));
 float a=q.x*.95+q.y*1.35+.6*sin(q.x*.9-t),h=.62*pow(.5+.5*sin(a*1.8),1.7)+.17*pow(.5+.5*sin(a*3.2+q.x*.9+t),2.1)+.02*sin(a*6.+q.y*1.5);
 h+=.10*exp(-5.*dot(p-M,p-M));
 for(int i=0;i<6;i++){float g=T-W[i].z;if(g>0.&&g<3.){float d=length(p-W[i].xy);float k=(d-g*.85)*3.2;h+=W[i].w*.055*sin(d*13.-g*11.)*exp(-k*k)*exp(-g*1.4);}}return h;}
void main(){vec2 p=(2.*gl_FragCoord.xy-R)/R.y;float e=.006,h=H(p);vec3 n=normalize(vec3(h-H(p+vec2(e,0)),h-H(p+vec2(0,e)),e*1.15));
 vec3 L=normalize(vec3(-.5,.75,.75));float d=max(dot(n,L),0.),s=pow(max(dot(reflect(-L,n),vec3(0,0,1)),0.),18.),f=1.-n.z;
 vec3 c=mix(vec3(.74,.72,.86),vec3(1.,.995,1.),smoothstep(.0,.82,d));
 c=mix(c,vec3(.80,.74,1.),.42*smoothstep(.25,.95,f)*(1.-smoothstep(-.6,.4,n.x)));c=mix(c,vec3(1.,.84,.89),.5*smoothstep(.3,.95,f)*smoothstep(-.1,.7,n.x));c=mix(c,vec3(.80,.89,1.),.35*smoothstep(.3,.9,f)*smoothstep(0.,.8,n.y));
 c+=.22*s;c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.2)))*43758.5)-.5)/200.;o=vec4(c,1);}`));
  g.linkProgram(p); if(!g.getProgramParameter(p, g.LINK_STATUS)){ cv.remove(); return null; } g.useProgram(p);
  var U = {}; ['R', 'M', 'T', 'W'].forEach(function(n){ U[n] = g.getUniformLocation(p, n); });
  var W = new Float32Array(24), wi = 0, T = 6, last = 0, mx = 0, my = 0, x = 0, y = 0, q = .75, slow = 0, ds = cv.dataset; for(var i = 0; i < 6; i++) W[i * 4 + 2] = -99;
  el.addEventListener('pointermove', function(e){ if(e.pointerType === 'touch') return; mx = (e.clientX * 2 - innerWidth) / innerHeight; my = 1 - e.clientY / innerHeight * 2; }, {passive:true});
  var draw = function(){
    var r = Math.min(devicePixelRatio || 1, 1.5) * q, w = Math.max(1, Math.round(cv.clientWidth * r)), h = Math.max(1, Math.round(cv.clientHeight * r));
    if(cv.width !== w || cv.height !== h){ cv.width = w; cv.height = h; g.viewport(0, 0, w, h); }
    g.uniform2f(U.R, w, h); g.uniform2f(U.M, x, y); g.uniform1f(U.T, T); g.uniform4fv(U.W, W); g.drawArrays(g.TRIANGLES, 0, 3); ds.on = 1;
  };
  var loop = function(n){
    if(!el.isConnected){ var lc = g.getExtension('WEBGL_lose_context'); if(lc) lc.loseContext(); if(LG === me) LG = null; return; }
    var d = Math.min(.05, last ? (n - last) / 1000 : .016); last = n;
    if(calm){ if(cv.width !== Math.round(cv.clientWidth * Math.min(devicePixelRatio || 1, 1.5) * q) || !ds.on) draw(); return void setTimeout(function(){ requestAnimationFrame(loop); }, 300); }
    T += d; x += (mx - x) * Math.min(1, d * 4); y += (my - y) * Math.min(1, d * 4); draw();
    /* zu langsames Gerät: gröber rechnen, der weiche Stoff verzeiht das */
    if(d > .03) slow++; else if(slow > 0) slow -= .25; if(slow > 20 && q > .3){ q *= .75; slow = 0; }
    requestAnimationFrame(loop);
  };
  var me = {wave:function(t, a){ if(calm) return; var b = t.getBoundingClientRect(), k = wi++ % 6 * 4, s = wi % 2 ? -1 : 1; W[k] = (2 * (b.left + b.width / 2 + s * b.width / 2) - innerWidth) / innerHeight; W[k + 1] = 1 - 2 * (b.top + b.height / 2) / innerHeight; W[k + 2] = T; W[k + 3] = a; }};
  requestAnimationFrame(loop); return me;
}

function renderLogin(){
  var demo = !REMOTE, users = demo ? (db.users || []) : [];
  lgShell('Schön, dich zu sehen.', 'Melde dich mit deinem Zugang an.',
    '<form id="lform" novalidate>' + lgField('lmail', 'E-Mail', 'email', 'username', ' inputmode="email" autocapitalize="none" spellcheck="false"') + lgField('lpw', 'Passwort', 'password', 'current-password') + lgGo('Anmelden') + '</form>'
    + (demo ? '<div class="sdl-demo"><p>Demo-Zugänge (Passwort: demo)</p>' + users.map(function(u){ return '<button type="button" data-a="demoLogin" data-id="' + u.id + '">' + I(u.role === 'admin' ? 'settings' : 'user', 15) + '<span>' + esc(u.email) + '</span><small>' + (u.role === 'admin' ? 'Admin' : esc((clientById(u.clientId) || {}).name || 'Kunde')) + '</small></button>'; }).join('') + '</div>' : '<button type="button" class="sdl-lk" data-a="forgot">Passwort vergessen?</button>'));
  setTimeout(function(){ var m = $('#lmail'); if(m && document.activeElement === document.body) m.focus({preventScroll:true}); }, 30);
  $('#lform').onsubmit = function(e){
    e.preventDefault(); var k = $('.sdl-k'); if(k.classList.contains('busy')) return;
    var email = $('#lmail').value.trim().toLowerCase(), pw = $('#lpw').value;
    if(!/^\S+@\S+\.\S+$/.test(email)){ lgBad('Bitte gib deine E-Mail-Adresse ein.'); return $('#lmail').focus(); }
    if(!pw){ lgBad('Bitte gib dein Passwort ein.'); return $('#lpw').focus(); }
    if(demo){
      var u = users.filter(function(x){ return x.email.toLowerCase() === email && x.password === pw; })[0];
      return u ? loginLocal(u) : lgBad('E-Mail oder Passwort falsch.');
    }
    $('#lerr').textContent = ''; k.classList.add('busy'); if(LG){ LG.wave($('.sdl-go'), 1.7); LG.wave($('.sdl-go'), 1.7); }
    sb.auth.signInWithPassword({email:email, password:pw}).then(function(r){
      if(r.error) return lgBad(/Invalid login/i.test(r.error.message) ? 'E-Mail oder Passwort falsch.' : /fetch|network|abort/i.test(r.error.message) ? 'Keine Verbindung. Bitte versuch es noch einmal.' : r.error.message);
      afterLogin(r.data.user);
    }).catch(function(){ if($('#lerr')) lgBad('Keine Verbindung. Bitte versuch es noch einmal.'); });
  };
}
function renderSetPassword(){
  lgShell('Leg dein Passwort fest.', 'Für deinen Zugang ' + '<b>' + esc(S.user.email) + '</b>',
    '<form id="pform" novalidate>' + lgField('pw1', 'Neues Passwort', 'password', 'new-password', ' minlength="8"') + lgField('pw2', 'Wiederholen', 'password', 'new-password', ' minlength="8"') + lgGo('Speichern und weiter') + '</form>');
  $('#pform').onsubmit = function(e){
    e.preventDefault(); var k = $('.sdl-k'), a = $('#pw1').value, b = $('#pw2').value; if(k.classList.contains('busy')) return;
    if(a.length < 8) return lgBad('Mindestens 8 Zeichen.');
    if(a !== b) return lgBad('Die Passwörter stimmen nicht überein.');
    k.classList.add('busy');
    sb.auth.updateUser({password:a}).then(function(r){ if(r.error) return lgBad(r.error.message); S.needPw = false; try{ history.replaceState(null, '', '#funnels'); }catch(x){} toast('Passwort gespeichert'); render(); })
      .catch(function(){ if($('#lerr')) lgBad('Keine Verbindung. Bitte versuch es noch einmal.'); });
  };
}
