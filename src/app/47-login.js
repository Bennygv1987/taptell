/* Anmelden: weiße Karte vor fließender Seide (WebGL). Jeder Tastendruck schlägt eine kleine Welle im Stoff,
   mit Maus oder Finger lässt er sich anfassen und ziehen (lgCloth).
   Drei Ansichten, gewählt unter Einstellungen → Login-Bildschirm (47c-login-ansichten.js): Seide, Meldungen, Karte.
   Immer hell und in beiden Designs gleich, Stile in src/login.css. Ohne WebGL2 bleibt ein ruhiger Verlauf stehen,
   bei weniger Bewegung ein stehendes Bild. Die Zeichenschleife endet von selbst, sobald der Login verschwindet. */
var LG = null;
function lgShell(title, sub, inner, opt){
  opt = opt || {}; var app = $('#app'), host = opt.host || app, mode = opt.mode || lgMode();
  var card = '<div class="sdl-c"><div class="sdl-k"><div class="sdl-b">' + TT_SYM + 'TapTell</div><h1>' + title + '</h1><p class="sdl-sub">' + sub + '</p>' + inner + '</div></div>', cv = '<canvas aria-hidden="true"></canvas>';
  host.innerHTML = '<div class="login sdl' + (mode === 'seide' ? '' : ' sdl-2 sdl-' + mode) + '">' + (mode === 'seide' ? cv + card : card + '<div class="sdl-p" aria-hidden="true">' + (mode === 'meldungen' ? cv : '') + '</div>') + '</div>';
  var el = host.querySelector('.sdl');
  el.querySelectorAll('.sdl-eye').forEach(function(b){
    b.onmousedown = function(e){ e.preventDefault(); };
    b.onclick = function(){ var i = b.parentNode.querySelector('input'), s = i.type === 'password'; i.type = s ? 'text' : 'password'; b.setAttribute('aria-pressed', s); b.setAttribute('aria-label', s ? 'Passwort verbergen' : 'Passwort zeigen'); };
  });
  var silk = mode === 'karte' ? null : lgSilk(el); if(!opt.host) LG = silk;
  el.addEventListener('input', function(e){ el.querySelector('.sdl-err').textContent = ''; if(silk) silk.wave(e.target, .34); });
  el.addEventListener('focusin', function(e){ if(silk && e.target.matches('input')) silk.wave(e.target, .5); });
  if(mode === 'meldungen') lgNews(el.querySelector('.sdl-p')); if(mode === 'karte') lgMap(el.querySelector('.sdl-p'));
  if(!opt.host) lgLeave(el);
  return el;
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
/* Der Stoff zum Anfassen: ein grobes Netz (rund 80 × 40 Punkte), jeder Punkt hängt an einer Feder und an seinen Nachbarn.
   Der Zeiger nimmt die Punkte unter sich mit, beim Loslassen schwingen sie zurück. Kanäle: Zug x, Zug y, Stau (Falte vor dem Finger). */
function lgCloth(){
  var C = .055, nx = 0, ny = 0, A = 0, D, V, B, still = true, h = {down:false, on:false, x:0, y:0}, rest = 0;
  return {hand:h, size:function(){ return [nx, ny]; }, span:function(){ return [nx * C / 2, ny * C / 2]; },
    fit:function(a){ if(Math.abs(a - A) < .01) return false; A = a; nx = Math.min(160, Math.ceil(2.3 * a / C)); ny = Math.ceil(2.3 / C); D = new Float32Array(nx * ny * 2); V = new Float32Array(nx * ny * 2); B = new Float32Array(nx * ny * 4); still = false; return true; },
    move:function(x, y, touch){
      if(!h.on){ h.on = true; h.x = x; h.y = y; return; }
      var ux = x - h.x, uy = y - h.y, len = Math.hypot(ux, uy), n = Math.min(12, Math.ceil(len / .06)), g = h.down || touch ? 1 : .6, R = .2; h.x = x; h.y = y; if(!len) return;
      if(len > 1.2) return; ux /= n; uy /= n; still = false; rest = 0;
      for(var s = 1; s <= n; s++) for(var j = 0, px = x - ux * (n - s), py = y - uy * (n - s); j < ny; j++) for(var i = 0; i < nx; i++){
        var qx = (i + .5 - nx / 2) * C - px, qy = (j + .5 - ny / 2) * C - py, w = Math.exp(-(qx * qx + qy * qy) / R) * g; if(w < .01) continue;
        var k = (j * nx + i) * 2, along = Math.max(0, (D[k] * ux + D[k + 1] * uy) / (Math.hypot(ux, uy) || 1)), f = w * Math.max(0, 1 - along / .5); D[k] += ux * f; D[k + 1] += uy * f; V[k] += ux * f * 5; V[k + 1] += uy * f * 5;
      }
    },
    step:function(d){
      if(still) return null; var n = Math.max(1, Math.round(d * 120)), t = Math.min(d / n, 1 / 100), m = 0, S = 1.1 / (C * C), i, j, k, c;
      while(n--){
        for(j = 0; j < ny; j++) for(i = 0; i < nx; i++){ k = (j * nx + i) * 2; var K = 15, w = i ? 2 : 0, r = i < nx - 1 ? 2 : 0, u2 = j ? 2 * nx : 0, o2 = j < ny - 1 ? 2 * nx : 0; /* am Rand zählt der Punkt selbst als Nachbar */ if(h.down){ var qx = (i + .5 - nx / 2) * C - h.x, qy = (j + .5 - ny / 2) * C - h.y; K *= 1 - .92 * Math.exp(-(qx * qx + qy * qy) / .2); }
          for(c = 0; c < 2; c++){ var e = k + c, L = D[e - w] + D[e + r] + D[e - u2] + D[e + o2] - 4 * D[e]; V[e] += (L * S * .32 - D[e] * K - V[e] * 3.4) * t; } }
        for(k = 0; k < D.length; k++) D[k] += V[k] * t;
      }
      for(j = 0; j < ny; j++) for(i = 0; i < nx; i++){ k = j * nx + i; var a = i ? k - 1 : k, b = i < nx - 1 ? k + 1 : k, u = j ? k - nx : k, o = j < ny - 1 ? k + nx : k; B[k * 4] = D[k * 2]; B[k * 4 + 1] = D[k * 2 + 1]; B[k * 4 + 2] = -(D[b * 2] - D[a * 2] + D[o * 2 + 1] - D[u * 2 + 1]) / (2 * C); m = Math.max(m, Math.abs(D[k * 2]), Math.abs(D[k * 2 + 1])); }
      rest = m < .0006 ? rest + 1 : 0; if(rest > 30 && !h.down){ D.fill(0); V.fill(0); B.fill(0); still = true; } return B;
    }, data:function(){ return B; }};
}
function lgSilk(el){
  var cv = el.querySelector('canvas'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, g = null;
  try{ g = cv.getContext('webgl2', {antialias:false, alpha:false}); }catch(e){}
  if(!g){ cv.remove(); return null; }
  var sh = function(t, s){ var o = g.createShader(t); g.shaderSource(o, '#version 300 es\nprecision highp float;' + s); g.compileShader(o); return o; }, p = g.createProgram();
  g.attachShader(p, sh(g.VERTEX_SHADER, 'void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}'));
  g.attachShader(p, sh(g.FRAGMENT_SHADER, `
uniform vec2 R,M,N,E;uniform float T;uniform vec4 W[6];uniform sampler2D Q;out vec4 o;
vec3 pull(vec2 p){vec2 s=(p/E*.5+.5)*N-.5,i=floor(s),f=s-i,g=1.-f,f2=f*f,f3=f2*f;vec2 a=g*g*g/6.,b=(3.*f3-6.*f2+4.)/6.,c=(-3.*f3+3.*f2+3.*f+1.)/6.,d=f3/6.,u=a+b,v=c+d,m=(i-.5+b/u)/N,n=(i+1.5+d/v)/N;
 return u.y*(u.x*texture(Q,m).xyz+v.x*texture(Q,vec2(n.x,m.y)).xyz)+v.y*(u.x*texture(Q,vec2(m.x,n.y)).xyz+v.x*texture(Q,n).xyz);}
float H(vec2 z){float t=T*.16;vec3 P=pull(z);vec2 p=z-P.xy;vec2 q=p+.42*vec2(sin(p.y*1.5+t*1.3),cos(p.x*1.2-t));q+=.26*vec2(sin(q.y*2.6-t*1.4+1.),cos(q.x*2.2+t*1.1));
 float a=q.x*.95+q.y*1.35+.6*sin(q.x*.9-t),h=.62*pow(.5+.5*sin(a*1.8),1.7)+.17*pow(.5+.5*sin(a*3.2+q.x*.9+t),2.1)+.02*sin(a*6.+q.y*1.5);
 h+=.10*exp(-5.*dot(z-M,z-M))+.24*P.z;
 for(int i=0;i<6;i++){float g=T-W[i].z;if(g>0.&&g<3.){float d=length(z-W[i].xy);float k=(d-g*.85)*3.2;h+=W[i].w*.055*sin(d*13.-g*11.)*exp(-k*k)*exp(-g*1.4);}}return h;}
void main(){vec2 p=(2.*gl_FragCoord.xy-R)/R.y;float e=.006,h=H(p);vec3 n=normalize(vec3(h-H(p+vec2(e,0)),h-H(p+vec2(0,e)),e*1.15));
 vec3 L=normalize(vec3(-.5,.75,.75));float d=max(dot(n,L),0.),s=pow(max(dot(reflect(-L,n),vec3(0,0,1)),0.),18.),f=1.-n.z;
 vec3 c=mix(vec3(.74,.72,.86),vec3(1.,.995,1.),smoothstep(.0,.82,d));
 c=mix(c,vec3(.80,.74,1.),.42*smoothstep(.25,.95,f)*(1.-smoothstep(-.6,.4,n.x)));c=mix(c,vec3(1.,.84,.89),.5*smoothstep(.3,.95,f)*smoothstep(-.1,.7,n.x));c=mix(c,vec3(.80,.89,1.),.35*smoothstep(.3,.9,f)*smoothstep(0.,.8,n.y));
 c+=.22*s;c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.2)))*43758.5)-.5)/200.;o=vec4(c,1);}`));
  g.linkProgram(p); if(!g.getProgramParameter(p, g.LINK_STATUS)){ cv.remove(); return null; } g.useProgram(p);
  var U = {}; ['R', 'M', 'T', 'W', 'N', 'E'].forEach(function(n){ U[n] = g.getUniformLocation(p, n); });
  var W = new Float32Array(24), wi = 0, T = 6, last = 0, mx = 0, my = 0, x = 0, y = 0, q = .75, slow = 0, ds = cv.dataset; for(var i = 0; i < 6; i++) W[i * 4 + 2] = -99;
  var cl = lgCloth(), hand = cl.hand, at = function(e){ var b = cv.getBoundingClientRect(); return [((e.clientX - b.left) * 2 - b.width) / b.height, 1 - (e.clientY - b.top) / b.height * 2]; };
  g.bindTexture(g.TEXTURE_2D, g.createTexture()); [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]].forEach(function(a){ g.texParameteri(g.TEXTURE_2D, a[0], a[1]); });
  var cloth = function(d){ var s, b; if(cl.fit(cv.clientWidth / Math.max(1, cv.clientHeight))){ s = cl.size(); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, s[0], s[1], 0, g.RGBA, g.FLOAT, cl.data()); g.uniform2f(U.N, s[0], s[1]); g.uniform2fv(U.E, cl.span()); }
    if((b = cl.step(d))){ s = cl.size(); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, s[0], s[1], g.RGBA, g.FLOAT, b); } };
  if(!calm){
    el.addEventListener('pointermove', function(e){ if(!e.isPrimary) return; var a = at(e); mx = a[0]; my = a[1]; cl.move(a[0], a[1], e.pointerType === 'touch'); }, {passive:true});
    cv.addEventListener('pointerdown', function(e){ if(!e.isPrimary) return; var a = at(e); if(e.pointerType === 'touch'){ hand.on = false; x = mx = a[0]; y = my = a[1]; } hand.down = true; cl.move(a[0], a[1]); try{ cv.setPointerCapture(e.pointerId); }catch(_){} });
    var up = function(e){ if(!e.isPrimary || !hand.down) return; hand.down = false; if(e.pointerType === 'touch') hand.on = false; };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('pointerleave', function(){ if(!hand.down) hand.on = false; });
  }
  var draw = function(){
    var r = Math.min(devicePixelRatio || 1, 1.5) * q, w = Math.max(1, Math.round(cv.clientWidth * r)), h = Math.max(1, Math.round(cv.clientHeight * r));
    if(cv.width !== w || cv.height !== h){ cv.width = w; cv.height = h; g.viewport(0, 0, w, h); }
    g.uniform2f(U.R, w, h); g.uniform2f(U.M, x, y); g.uniform1f(U.T, T); g.uniform4fv(U.W, W); g.drawArrays(g.TRIANGLES, 0, 3); ds.on = 1;
  };
  var loop = function(n){
    if(!el.isConnected){ var lc = g.getExtension('WEBGL_lose_context'); if(lc) lc.loseContext(); if(LG === me) LG = null; return; }
    var d = Math.min(.05, last ? (n - last) / 1000 : .016); last = n;
    if(calm){ if(cv.width !== Math.round(cv.clientWidth * Math.min(devicePixelRatio || 1, 1.5) * q) || !ds.on){ cloth(0); draw(); } return void setTimeout(function(){ requestAnimationFrame(loop); }, 300); }
    T += d; x += (mx - x) * Math.min(1, d * 4); y += (my - y) * Math.min(1, d * 4); cloth(d); draw();
    /* zu langsames Gerät: gröber rechnen, der weiche Stoff verzeiht das */
    if(d > .03) slow++; else if(slow > 0) slow -= .25; if(slow > 20 && q > .3){ q *= .75; slow = 0; }
    requestAnimationFrame(loop);
  };
  var me = {wave:function(t, a){ if(calm) return; var b = t.getBoundingClientRect(), c = cv.getBoundingClientRect(), A = c.width / c.height, k = wi++ % 6 * 4, s = wi % 2 ? -1 : 1; W[k] = Math.max(-A, Math.min(A, (2 * (b.left + b.width / 2 + s * b.width / 2 - c.left) - c.width) / c.height)); W[k + 1] = Math.max(-1, Math.min(1, 1 - 2 * (b.top + b.height / 2 - c.top) / c.height)); W[k + 2] = T; W[k + 3] = a; }};
  requestAnimationFrame(loop); return me;
}

function renderLogin(){
  if(lgWait()) return;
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
    sb.auth.updateUser({password:a}).then(function(r){ if(r.error) return lgBad(r.error.message); S.needPw = false; try{ history.replaceState(null, '', '#funnels'); }catch(x){} toast('Passwort gespeichert'); render(); hiAsk(); })
      .catch(function(){ if($('#lerr')) lgBad('Keine Verbindung. Bitte versuch es noch einmal.'); });
  };
}
