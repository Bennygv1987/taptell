/* TapTell – Skript der neuen Startseite (Variante „Neu“). Quelle, wird von src/startneu.py in landing/index-neu.html eingesetzt. */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const seen=(el,f,m='0px')=>new IntersectionObserver(e=>f(e[e.length-1].isIntersecting),{rootMargin:m}).observe(el);
/* ---- Handys: echte Funnel-Seiten, die sich selbst durchtippen. [Bild, Tipp x %, y %] ---- */
const SEQ={k:[['k1',50,66.7],['k2',73,48,1],['k3',27,53.8,1],['k4',27,33,1],['k8',50,40.3,1]],b:[['b1',50,82.5],['b2',50,32.5,1],['b4',50,28.4,1],['b5',50,22.2,1]],f:[['t1',85,53.8,1],['t3',58,29.6,1],['t7',50,49.6]],z:[['z1',85,61.3,1],['z3',22,29.8,1],['z7',50,55.4]]},STEP=1650;
function phone(el){const q=SEQ[el.dataset.f];el.innerHTML='<div class="sn"><div class="sbr"><span>9:41</span><i></i><svg viewBox="0 0 40 12"><rect x="0" y="6" width="2.4" height="5" rx="1"/><rect x="4" y="4" width="2.4" height="7" rx="1"/><rect x="8" y="1.5" width="2.4" height="9.5" rx="1"/><rect x="18" y="1" width="19" height="10" rx="3"/></svg></div><div class="pgs">'+q.map((s,i)=>`<div class="p"><img ${i?"data-":""}src="/assets/start/${s[0]}.webp" alt="">${s[3]?`<img class="s" data-src="/assets/start/${s[0]}s.webp" alt="">`:""}<u style="left:${s[1]}%;top:${s[2]}%"></u></div>`).join('')+'</div></div>';
 const P=$$('.p',el),pg=$('.pgs',el);let T=[];const at=(f,ms)=>T.push(setTimeout(f,ms)),stop=()=>{T.forEach(clearTimeout);T=[]};
 const lade=()=>$$('[data-src]',el).forEach(m=>{m.src=m.dataset.src;m.removeAttribute('data-src')});
 const reset=()=>{stop();pg.classList.add('hart');P.forEach((p,i)=>p.className='p'+(i?'':' on'));pg.offsetWidth;pg.classList.remove('hart')};
 const play=(end)=>{lade();reset();if(RM)return end&&end();P.forEach((p,i)=>{at(()=>p.classList.add('tip'),i*STEP+950);if(i<P.length-1)at(()=>{p.className='p out';P[i+1].className='p on'},i*STEP+1400)});at(()=>end&&end(),(P.length-1)*STEP+1500)};
 reset();return{play,reset,stop,lade,dur:(P.length-1)*STEP+1500}}
/* ---- Kopf: ein Handy vorn, zwei dahinter. Der Reiter ist die Uhr ---- */
/* Headline wechselt viermal je Balken-Durchlauf, der vierte Wechsel fällt genau auf den nächsten Funnel und trifft dort das passende Wort (4 Schritte bei 3 Wörtern, deshalb die Zahl nicht ändern): neues Wort gleitet von oben herein, altes nach unten hinaus, die Nachbarn rücken weich nach. Eine eigene Headline aus dem Dashboard hat keine .wx, dann passiert nichts. */
let wortN=0;const WORTE=[['Kunde','die Anfrage'],['Bewerber','die Bewerbung'],['Besucher','das Feedback']];
function wort(k){if(k===wortN)return;wortN=k;$$('#heroT .hdw').forEach((w,j)=>{
 const G=[...w.parentNode.children].filter(e=>e!==w),vor=G.map(e=>e.getBoundingClientRect().left),o={duration:RM?200:720,delay:RM?0:j*80,easing:'cubic-bezier(.23,1,.32,1)',fill:'backwards'};
 const neu=document.createElement('span'),alt=w.lastElementChild;neu.textContent=WORTE[k][j];[alt,...G].forEach(e=>e.getAnimations().forEach(a=>a.cancel()));
 w.replaceChildren(alt,neu);alt.className='weg';alt.setAttribute('aria-hidden','true');
 neu.animate(RM?{opacity:[0,1]}:{transform:['translateY(-95%)','none'],opacity:[0,1]},o);
 alt.animate(RM?{opacity:[1,0]}:{transform:['translate(-50%,0)','translate(-50%,95%)'],opacity:[1,0]},{...o,fill:'both'}).onfinish=()=>w.replaceChildren(neu);
 if(!RM)G.forEach((e,i)=>{const d=vor[i]-e.getBoundingClientRect().left;if(d)e.animate({transform:['translateX('+d+'px)','none']},o)})})}
{const H=$('.hero'),PH=$$('.trio .hp'),A=PH.map(phone),R=$$('.res'),B=$$('.tabs button'),I=$$('.tabs i');let n=0,on=0,an,takt;const HOLD=3400,lang=k=>Math.max(A[k].dur+HOLD,11200),vorn=()=>probe('kbf'[n]);
 const go=i=>{n=(i+3)%3;H.dataset.s=n;wort(n);clearInterval(takt);if(on&&!RM)takt=setInterval(()=>wort((wortN+1)%3),lang(n)/4);R.forEach(r=>r.classList.remove('da'));PH.forEach((p,k)=>p.dataset.p=(k-n+3)%3);B.forEach((b,k)=>b.setAttribute('aria-pressed',k===n));A.forEach((a,k)=>k!==n&&a.reset());I.forEach(x=>x.getAnimations().forEach(a=>a.cancel()));
  if(RM){A[n].reset();R[n].classList.add('da');return}if(!on)return;A[n].play(()=>R[n].classList.add('da'));an=I[n].animate({transform:['scaleX(0)','scaleX(1)']},{duration:lang(n),fill:'forwards'});an.onfinish=()=>go(n+1)};
 B.forEach((b,k)=>b.onclick=()=>go(k));PH.forEach((p,k)=>p.onclick=()=>k===n?vorn():go(k));$('.cta [data-probe]').onclick=vorn;let x0;const M=$('.media');M.addEventListener('pointerdown',e=>x0=e.pointerType==='touch'?e.clientX:null);M.addEventListener('pointerup',e=>{if(x0!=null&&Math.abs(e.clientX-x0)>40)go(n+(e.clientX<x0?1:-1));x0=null});
 go(0);seen(H,v=>{if(v&&!on){on=1;go(n)}else if(!v&&on){on=0;clearInterval(takt);A[n].stop();an&&an.cancel()}},'-120px');addEventListener('load',()=>setTimeout(()=>A.forEach(a=>a.lade()),600))}
/* ---- Große Flächen: Handy läuft, solange man es sieht; daneben etwas zum Antippen ---- */
$$('.feat .hp').forEach(e=>{const a=phone(e);e.style.cursor='pointer';e.onclick=()=>probe(e.dataset.f);let on=0;const run=()=>on&&a.play(()=>setTimeout(run,2600));if(!RM)seen(e,v=>{if(v&&!on){on=1;run()}else if(!v){on=0;a.stop()}},'-15% 0px')});
$$('.sws button').forEach(b=>b.onclick=()=>{$$('.sws button').forEach(x=>x.classList.toggle('on',x===b));const m=b.dataset.m*2.2,f=v=>(Math.round(v/100)*100).toLocaleString('de-DE')+' €',p=$('.pr');$('.mn').textContent=b.dataset.n;p.textContent=f(m*.91)+' – '+f(m*1.09);RM||p.animate([{opacity:.2,filter:'blur(4px)'},{opacity:1,filter:'blur(0)'}],{duration:260,easing:'ease-out'})});
{const X=['Danke für deine Ehrlichkeit. Was lief nicht gut?','Danke! Was können wir besser machen?','Schön! Magst du uns auf Google bewerten?'];$$('.sm button').forEach((b,i)=>b.onclick=()=>{$$('.sm button').forEach(x=>x.classList.toggle('on',x===b));const p=$('.fa');p.textContent=X[i];RM||p.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:240,easing:'cubic-bezier(.23,1,.32,1)'})})}
/* ---- Dashboard ---- */
$('.ls').innerHTML=[['FB','#e9e4ff','Familie Berger','Tisch organisch · Naturbaumkante · 8 Personen','Anfrage','Neu','neu'],['JB','#dfeafd','Jonas Becker','Schreiner · Führerschein BE · ab sofort','Bewerbung','Neu','neu'],['SW','#fff0cf','Sophie Wagner','★★★★★ Tolle Beratung','Feedback','Google',''],['LH','#ffe6dc','Lena Hoffmann','Tisch rund · Gestell Octo · 6 Personen','Anfrage','Kontaktiert','ko'],['FS','#dcf3e8','Felix Schulz','Tisch eckig · Wenge · 10+ Personen','Anfrage','Gewonnen','ge']].map(r=>`<div><u style="background:${r[1]}">${r[0]}</u><span><b>${r[2]}</b>${r[3]}</span><i>${r[4]}</i><em class="${r[6]}">${r[5]}</em></div>`).join('');
/* ---- Kleine Filme: je Element eine Spur aus [Zeit, Werte], alles nur transform, opacity, blur ---- */
const E={out:'cubic-bezier(.23,1,.32,1)',io:'cubic-bezier(.77,0,.175,1)',pop:'cubic-bezier(.34,1.45,.5,1)',lin:'linear'};
function film(root,D,poster,tracks){const A=[];for(const [sel,fr,st=0] of tracks)$$(sel,root).forEach((el,i)=>{let c={x:0,y:0,s:1,r:0,o:1,b:0,p:0};const k=[];
   for(const [t,v,e] of fr){c={...c,...v};k.push({offset:Math.min(1,(t+(t>0&&t<D?i*st:0))/D),easing:E[e]||E.io,opacity:c.o,transform:`${c.p?'perspective(60em) rotateY('+c.p+'deg) ':''}translate(${c.x}em,${c.y}em) rotate(${c.r}deg) scale(${c.s})`,filter:c.b?`blur(${c.b}em)`:'blur(0em)'})}
   if(k[0].offset>0)k.unshift({...k[0],offset:0});if(k.at(-1).offset<1)k.push({...k.at(-1),offset:1});
   if(!fr.some(f=>f[1].b))k.forEach(f=>delete f.filter);const a=el.animate(k,{duration:D*1000,iterations:RM?1:Infinity,fill:'both'});a.pause();A.push(a)});
 const set=t=>A.forEach(a=>a.currentTime=t*1000);set(RM?poster:0);if(!RM)seen(root,v=>A.forEach(a=>v?a.play():a.pause()));return{set:t=>A.forEach(a=>{a.pause();a.currentTime=t*1000})}}
const weg=(a,b,D)=>[[0,{o:0}],[a,{o:0}],[a+.35,{o:1}],[b,{o:1}],[b+.35,{o:0}],[D,{o:0}]];
({
 f1:film($('#f1'),10,8.6,[
  ['.a',[[0,{o:0,r:-5,s:.94,y:1}],[.7,{o:1,r:-5,s:1,y:0},'io'],[1.9,{r:-3.5}],[2.5,{o:0,s:1.7,x:6,y:-5,b:.4}],[10,{o:0}]]],
  ['.c1 b',[[0,{o:0}],[1.55,{o:0}],[1.7,{o:1}],[10,{o:1}]]],['.c1',[[0,{}],[1.45,{},'out'],[1.55,{s:.93},'out'],[1.85,{s:1}]]],
  ['.b',[[0,{o:0,s:.8}],[2.2,{o:0,s:.8},'out'],[2.7,{o:1,s:1}],[4.7,{o:1,s:1}],[5.2,{o:0,s:1.5,b:.4}],[10,{o:0}]]],
  ['.times',[[0,{x:15.5}],[2.5,{x:15.5}],[3.5,{x:0}]]],['.t2 b',[[0,{o:0}],[4.05,{o:0}],[4.2,{o:1}]]],['.t2',[[0,{}],[3.95,{},'out'],[4.05,{s:.95},'out'],[4.4,{s:1}]]],
  ['.bub.l',[[0,{o:0,s:.85}],[5.2,{o:0,s:.85},'out'],[5.6,{o:1,s:1}],[9.5,{o:1}],[9.9,{o:0}]]],['.bub.r',[[0,{o:0,s:.85}],[6.2,{o:0,s:.85},'out'],[6.6,{o:1,s:1}],[9.5,{o:1}],[9.9,{o:0}]]],
  ['.oks span',[[0,{o:0,s:.7,y:.6}],[7.1,{o:0,s:.7,y:.6},'pop'],[7.5,{o:1,s:1,y:0}],[9,{o:1}],[9.4,{o:0}]],.22],
  ['.cur',[[0,{x:22,y:20,o:1}],[.5,{x:22,y:20}],[1.4,{x:6.4,y:14.6},'out'],[1.55,{s:.86},'out'],[1.8,{s:1}],[2.5,{x:19,y:18}],[3.0,{x:19,y:18}],[3.9,{x:15.6,y:11.8},'out'],[4.05,{s:.86},'out'],[4.3,{s:1}],[4.8,{o:1}],[5.1,{o:0,x:20,y:18}],[10,{o:0,x:22,y:20}]]]]),
 f2:film($('#f2'),10.5,6.9,[
  ['.a',weg(0,2.3,10.5)],['.m1',[[0,{x:0,r:0,y:3,s:.8}],[.2,{},'pop'],[1.1,{x:-7.4,r:-12,y:.8,s:.95}],[1.9,{}],[2.5,{x:-13}]]],['.m3',[[0,{x:0,r:0,y:3,s:.8}],[.2,{},'pop'],[1.1,{x:7.4,r:12,y:.8,s:.95}],[1.9,{}],[2.5,{x:13}]]],['.m2',[[0,{y:4,s:.8}],[.1,{},'pop'],[.9,{y:0,s:1}],[1.8,{}],[2.5,{s:1.34}]]],
  ['.b',weg(2.3,7.2,10.5).map((f,i)=>i>2?[f[0]+2.6,f[1]]:f)],['.bp',[[0,{x:3.7,p:0}],[3.9,{x:3.7,p:0}],[4.8,{x:0,p:9}],[7.2,{p:9},'io'],[7.8,{x:3.7,p:0}]]],
  ['.bt img',[[0,{o:0,s:1.25}],[2.9,{o:0,s:1.25},'out'],[3.5,{o:1,s:1}]],.16],['.sw',[[0,{o:0,x:5}],[4.1,{o:0,x:5},'out'],[4.8,{o:1,x:0}],[7.1,{o:1,x:0},'io'],[7.6,{o:0,x:5}]]],
  ['.g',[[0,{o:0}],[5.85,{o:0}],[6.1,{o:1}]]],['.bb',[[0,{}],[5.85,{},'out'],[6.05,{s:1.06},'out'],[6.5,{s:1}]]],['.sw u:nth-child(2)',[[0,{}],[5.75,{},'out'],[5.85,{s:.8},'pop'],[6.25,{s:1.18}]]],
  ['.cur',[[0,{x:24,y:21,o:0}],[4.4,{o:0}],[4.7,{o:1}],[5.7,{x:21.7,y:8.6},'out'],[5.85,{s:.86},'out'],[6.1,{s:1}],[7,{o:1}],[7.5,{o:0,x:25,y:15}]]],
  ['.nt',[[0,{y:-8,s:.94,o:1}],[7.7,{y:-8,s:.94},'out'],[8.4,{y:0,s:1}],[9.8,{o:1}],[10.2,{o:0}]]],['.hand',[[0,{o:0,s:.6,r:-14}],[8.7,{o:0,s:.6},'pop'],[9.1,{o:1,s:1,r:-8}],[9.8,{o:1}],[10.2,{o:0}]]]]),
 f3:film($('#f3'),10.5,8.9,[
  ['.a',[[0,{o:1}],[2.9,{o:1}],[3.4,{o:0,s:1.25,b:.3}],[10.5,{o:0}]]],['.i1',[[0,{o:0,s:.5,y:4,r:-16}],[.2,{},'pop'],[.9,{o:1,s:1,y:0,r:-5}],[3,{r:-1}]]],['.i2',[[0,{o:0,s:.5,y:-4,x:5}],[.5,{},'pop'],[1.2,{o:1,s:1,y:0,x:0,r:-6}],[3,{r:-2}]]],['.i3',[[0,{o:0,s:.5,x:-5}],[.8,{},'pop'],[1.5,{o:1,s:1,x:0,r:4}],[1.9,{r:-9}],[2.2,{r:9}],[2.5,{r:-4}],[2.9,{r:0}]]],['.app',[[0,{o:0,s:.4}],[1,{},'pop'],[1.6,{o:1,s:1}]]],
  ['.b',[[0,{o:0,y:2}],[3.2,{o:0,y:2},'out'],[3.8,{o:1,y:0}],[6.2,{b:0,s:1},'io'],[6.8,{b:.45,s:.93,o:.6}],[9.8,{o:.6}],[10.2,{o:0}]]],['.rows div',[[0,{o:0,y:3}],[3.9,{o:0,y:3},'out'],[4.5,{o:1,y:0}]],.18],
  ['.cardx',[[0,{o:0,s:.6,y:3,x:0}],[6.2,{o:0,s:.6,y:3},'pop'],[6.9,{o:1,s:1,y:0}],[8.4,{x:0},'out'],[8.9,{x:-2.4}],[9.8,{o:1}],[10.2,{o:0,s:.96}]]],['.s2',[[0,{o:0,s:.8}],[8.05,{o:0,s:.8},'pop'],[8.35,{o:1,s:1}]]],['.s1',[[0,{o:1}],[8.05,{o:1}],[8.15,{o:0}]]],
  ['.hand',[[0,{o:0,s:.6,r:-14}],[8.5,{o:0,s:.6},'pop'],[8.9,{o:1,s:1,r:-8}],[9.8,{o:1}],[10.2,{o:0}]]],
  ['.cur',[[0,{x:24,y:22,o:0}],[4.8,{o:0}],[5,{o:1}],[5.9,{x:20.4,y:10.4},'out'],[6.05,{s:.86},'out'],[6.3,{s:1}],[6.5,{}],[7.9,{x:18.2,y:15.4},'out'],[8.05,{s:.86},'out'],[8.3,{s:1}],[8.5,{o:1}],[8.9,{x:22,y:9,o:0}]]]])});
/* ---- Karten zum Blättern ---- */
{const K=[['stil-finder-2','Stil-Finder','Küchen wischen, Geschmack treffen'],['gehlen-montagebericht-1','Montagebericht','Checkliste, Fotos und Unterschrift'],['rubbelkarte-1','Rubbelkarte','Gutschein freirubbeln, Kontakt dalassen'],['terrasse-3d-3','Terrasse in 3D','Größe schieben, Bild wächst mit'],['chat-termin-1','Termin im Chat','Leistung und Uhrzeit antippen'],['bad-2','Badsanierung','Umfang wählen, Preisspanne bekommen'],['fb-gastro-1','Feedback am Tisch','Per QR-Code auf der Karte'],['solar-3d-4','Solar in 3D','Das Haus baut sich mit jeder Antwort']];
 const C=$('.cf'); C.innerHTML=K.map((k,i)=>`<div class="fc" data-i="${i}"><img src="/assets/start/x-${k[0]}.webp" alt="" loading="lazy" decoding="async" draggable="false"></div>`).join('')+'<div class="fs">in deinem<br>Design</div>';
 $('.dots').innerHTML=K.map(()=>'<i></i>').join('');let n=0;const N=K.length;
 const go=i=>{n=(i+N)%N;$$('.fc',C).forEach((e,k)=>{let d=((k-n+N+N/2)%N)-N/2;const a=Math.abs(d),nx=Math.min(1,innerWidth/900);e.style.transform=`translateX(${d*(a>1?250:270)*(.72+.28*nx)}px) translateZ(${-a*150}px) rotateY(${d?-Math.sign(d)*32:0}deg)`;e.style.opacity=a>2?0:a>1?.55:1;e.style.zIndex=5-Math.round(a);e.style.pointerEvents=a>2?'none':''});$$('.dots i').forEach((x,k)=>x.classList.toggle('on',k===n));$('.cft b').textContent=K[n][1];$('.cft span').textContent=K[n][2];$('.wunsch').dataset.von='So einen will ich: '+K[n][1]};
 C.onclick=e=>{const c=e.target.closest('.fc');if(c)go(+c.dataset.i)};$$('[data-c]').forEach(b=>b.onclick=()=>go(n+ +b.dataset.c));let x0;C.onpointerdown=e=>x0=e.clientX;C.onpointerup=e=>{if(Math.abs(e.clientX-x0)>40)go(n+(e.clientX<x0?1:-1))};go(0);addEventListener('resize',()=>go(n))}
/* ---- Fragen, Einblenden ---- */
$('.ql').onclick=e=>{const b=e.target.closest('button');if(b)b.setAttribute('aria-expanded',b.parentNode.classList.toggle('on'))};
$$('.feat,.step,.win,.duo,.pair,.bg6 article,.ph1,.q,.im').forEach(e=>{e.classList.add('auf');if(e.matches('.step,.bg6 article,.q'))e.style.transitionDelay=[...e.parentNode.children].indexOf(e)%3*70+'ms'});
[...$$('.auf')].forEach(e=>{if(e.getBoundingClientRect().top<innerHeight)return;e.classList.add('vor');const o=new IntersectionObserver(x=>{if(x[0].isIntersecting){e.classList.remove('vor');o.disconnect()}},{rootMargin:'0px 0px -12% 0px'});o.observe(e)});
$$('.feat [data-probe]').forEach(b=>b.onclick=()=>probe(b.dataset.probe));
$('#year').textContent=new Date().getFullYear();
/* ---- Besuche zählen, ohne Cookies: zufällige Kennung nur für diesen Seitenaufruf, gespeichert über site_track (supabase/startseite-besuche.sql) ---- */
const PAR=new URLSearchParams(location.search),HOST=(()=>{try{return document.referrer?new URL(document.referrer).hostname.replace(/^www\./,''):''}catch(e){return ''}})();
const UTM={};for(const k of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','utm_id','fbclid','gclid','ref'])if(PAR.get(k))UTM[k]=PAR.get(k).slice(0,120);
const QUELLE=(()=>{const s=(UTM.utm_source||'').toLowerCase(),m=(UTM.utm_medium||'').toLowerCase(),u=navigator.userAgent,h=HOST,ad=/paid|cpc|ppc|^ad|ads|anzeige|cpm/.test(m)||UTM.utm_id;
 if(ad&&/^(fb|ig|meta|facebook|instagram|an|msg)$|facebook|instagram|meta/.test(s))return 'meta-anzeige';if(UTM.gclid||ad&&/google/.test(s))return 'google-anzeige';
 if(/^ig$|insta/.test(s)||/instagram/.test(h)||/Instagram/.test(u))return 'instagram';if(/^fb$|facebook/.test(s)||/facebook|fb\.(com|me)/.test(h)||/FBAN|FBAV|FB_IAB/.test(u)||UTM.fbclid)return 'facebook';
 if(/tiktok/.test(s+h)||/musical_ly|BytedanceWebview|TikTok/i.test(u))return 'tiktok';if(/linkedin|lnkd/.test(s+h)||/LinkedInApp/.test(u))return 'linkedin';if(/whatsapp|^wa$/.test(s)||/whatsapp|wa\.me/.test(h))return 'whatsapp';
 if(s)return s.slice(0,30);if(/google\./.test(h))return 'google';if(UTM.ref)return 'qr-code';return h&&!/taptell\.de$/.test(h)?h.slice(0,40):'direkt'})();
const zaehl=(()=>{let own=0;try{const v=PAR.get('tt-intern');if(v==='1'||v==='0')localStorage.setItem('tt-own',v);own=localStorage.getItem('tt-own')==='1'}catch(e){}
 const an=!own&&location.pathname==='/'&&location.hostname==='taptell.de'&&!navigator.webdriver,sid=Math.random().toString(36).slice(2,12).padEnd(8,'0'),dev=/iPad|Tablet/i.test(navigator.userAgent)||/Android/i.test(navigator.userAgent)&&!/Mobile/i.test(navigator.userAgent)?'Tablet':/Mobi|Android|iPhone/i.test(navigator.userAgent)?'Handy':'Desktop',da={};let erst;
 const senden=s=>fetch('%%URL%%/rest/v1/rpc/site_track',{method:'POST',keepalive:true,headers:{apikey:'%%KEY%%','Content-Type':'application/json'},body:JSON.stringify({p_sid:sid,p_step:s,p_src:QUELLE,p_dev:dev})}).catch(()=>{});
 return s=>{if(!an||da[s])return;da[s]=1;if(!erst){erst=senden('view');if(s==='view')return}erst.then(()=>senden(s))}})();
{const los=()=>{zaehl('view');[['#vorteile','vorteile'],['#ablauf','ablauf'],['#dashboard','dashboard'],['.vs','vergleich'],['#funktionen','funktionen'],['#beispiele','beispiele'],['#faq','faq'],['footer','ende']].forEach(([s,k])=>{const o=new IntersectionObserver(x=>{if(x[0].isIntersecting){zaehl('sec:'+k);o.disconnect()}},{rootMargin:'0px 0px -35% 0px'});o.observe($(s))})};
 if(document.visibilityState==='visible')los();else document.addEventListener('visibilitychange',function f(){if(document.visibilityState==='visible'){document.removeEventListener('visibilitychange',f);los()}})}
/* ---- Fenster: Funnel ausprobieren (sendet nie etwas) und Demo-Anfrage. Der Inhalt läuft in landing/funnel-fenster.html, geladen erst beim Öffnen ---- */
const FX=$('#fenster'),INFO={k:['Konfigurator','So stellt ein Kunde von Holz Gehlen seinen Tisch zusammen.','Neue Anfrage','Konfigurator'],b:['Bewerbung','So bewirbt sich jemand bei Holz Gehlen, ganz ohne Lebenslauf.','Neue Bewerbung','Bewerbungen'],f:['Feedback','So bewerten Gäste ihren Besuch. Die Trattoria Bella ist ausgedacht, der Funnel echt.','Neues Feedback','Feedback & Bewertungen']};
let fxF='',fxVor=null,fxT=[],fxZu;
const spaeter=(f,ms)=>fxT.push(setTimeout(f,ms)),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
function fenster(f,q){const neu=FX.hidden,b=$('.fx-b',FX);fxT.forEach(clearTimeout);fxT=[];clearTimeout(fxZu);fxF=f;FX.className='fx-o '+(f==='d'?'demo':'probe')+(neu?'':' auf');FX.hidden=false;
 $('#fxT').textContent=f==='d'?'Demo anfragen':INFO[f][0]+' ausprobieren';$('iframe',b)?.remove();b.classList.remove('da','aus');
 const i=el('iframe');i.title=$('#fxT').textContent;i.src='/landing/funnel-fenster.html?'+new URLSearchParams({f,...q});b.prepend(i);spaeter(()=>b.classList.contains('da')||b.classList.add('aus'),12000);
 f==='d'||seite(f);if(!neu)return;fxVor=document.activeElement;document.documentElement.classList.add('fest');[...document.body.children].forEach(e=>{if(e!==FX&&!/SCRIPT|STYLE/.test(e.tagName))e.inert=true});FX.offsetWidth;FX.classList.add('auf');$('.fx-h .rd',FX).focus({preventScroll:true});try{history.pushState({fx:1},'')}catch(e){}}
function zu(back){if(FX.hidden||!FX.classList.contains('auf'))return;FX.classList.remove('auf','fertig');fxT.forEach(clearTimeout);fxT=[];document.documentElement.classList.remove('fest');[...document.body.children].forEach(e=>e.inert=false);fxVor?.focus?.({preventScroll:true});fxZu=setTimeout(()=>{FX.hidden=true;$('iframe',FX)?.remove()},280);if(!back&&history.state?.fx)history.back()}
const probe=f=>{zaehl('try:'+f);fenster(f)};
const demo=(i,von)=>{zaehl('demo:0');fenster('d',{...(i&&{i}),...(von&&{von}),src:HOST||'direkt',utm:JSON.stringify(Object.fromEntries(Object.entries({...(QUELLE!=='direkt'&&{utm_source:QUELLE}),...UTM}).filter(([k])=>!/clid/.test(k)))),p:location.origin+location.pathname})};
/* Rechts neben dem Handy (am Handy: Blatt von unten): erst die Einladung, danach das, was beim Betrieb ankommt */
function seite(f,d){const s=$('.fx-s',FX),I=INFO[f];s.replaceChildren();FX.classList.toggle('fertig',!!d);
 s.append(el('p','kat',d?'Das kommt bei dir an':I[0]));
 if(d){const c=el('div','ank'),h=el('div','ak');h.append(el('b','',I[2]),el('em','','jetzt'));c.append(h);if(f!=='f'||d.name)c.append(el('span','',d.name||'Alex Beispiel'));const l=el('dl');d.felder.filter(x=>!/name|mail|telefon|zustimmung/i.test(x.k)&&x.v).slice(0,7).forEach(x=>{const r=el('div');r.append(el('dt','',NAMEN[x.k]||x.l),el('dd','',x.v));l.append(r)});c.append(l);s.append(c,el('p','kl','Vollständig, sortiert und sofort im Dashboard und per Mail.'))}
 else s.append(el('h2','','Tipp dich durch.'),el('p','',I[1]+' Danach siehst du hier, was im Betrieb ankommt.'),el('p','kl','Nur zum Ausprobieren, es wird nichts gesendet.'));
 const a=el('button','btn','So einen will ich');a.type='button';a.onclick=()=>demo(I[3],I[0]+' ausprobiert');s.append(a);
 const w=el('div','wei');w.append(el('span','','Auch ausprobieren'));Object.keys(INFO).forEach(k=>{if(k===f&&!d)return;const b=el('button','',k===f?'Nochmal':INFO[k][0]);b.type='button';b.onclick=()=>probe(k);w.append(b)});s.append(w)}
const NAMEN={tischform2:'Form',kante:'Kante',oelung2:'Oberfläche',gestell:'Gestell',aussengestell:'Gestellart',zentralgestell:'Gestellart',personen:'Personen',laenge:'Länge',breite:'Breite',ausbildung:'Hintergrund',ausbildung2:'Erfahrung',fuehrerschein:'Führerschein',start:'Start',Grundstimmung:'Bewertung',lob:'Gelobt',Problemgrund:'Bemängelt','Kommentar zum Grund':'Kommentar',Kontaktwunsch:'Rückmeldung'};
addEventListener('message',e=>{const d=e.data;if(e.origin!==location.origin||!d||!d.tt||e.source!==$('iframe',FX)?.contentWindow)return;
 if(d.tt==='da')$('.fx-b',FX).classList.add('da');if(d.tt==='fehler')$('.fx-b',FX).classList.add('aus');if(d.tt==='zu')zu();
 if(d.tt==='seite'&&fxF==='d')zaehl('demo:'+Math.min(4,d.n));if(d.tt==='fertig'){zaehl('tryend:'+fxF);const f=fxF;spaeter(()=>seite(f,d),RM?300:1500)}
 if(d.tt==='gesendet'){if(d.ok)zaehl('sent');else{$('.fx-b',FX).classList.add('aus')}}});
$$('[data-zu]',FX).forEach(b=>b.onclick=()=>zu());addEventListener('keydown',e=>{if(e.key==='Escape')zu()});addEventListener('popstate',()=>zu(1));
addEventListener('click',e=>{const a=e.target.closest('[data-contact]');if(!a)return;e.preventDefault();demo(a.dataset.i,(a.dataset.von||a.textContent).trim())});
if(location.hash==='#demo-anfragen'){history.replaceState(null,'',location.pathname+location.search);demo('','Link')}
{let v;const vor=e=>{if(v||!e.target.closest?.('[data-probe],[data-contact],.hp'))return;v=1;['/src/player.js?v=%%V%%','/src/player.css?v=%%V%%'].forEach(h=>{const l=el('link');l.rel='prefetch';l.href=h;document.head.append(l)})};['pointerover','touchstart'].forEach(t=>addEventListener(t,vor,{passive:true}))}
