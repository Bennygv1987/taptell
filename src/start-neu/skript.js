/* TapTell – Skript der neuen Startseite (Variante „Neu“). Quelle, wird von src/startneu.py in landing/index-neu.html eingesetzt. */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const seen=(el,f,m='0px')=>new IntersectionObserver(e=>f(e[e.length-1].isIntersecting),{rootMargin:m}).observe(el);
/* ---- Handys: echte Funnel-Seiten, die sich selbst durchtippen. [Bild, Tipp x %, y %] ---- */
const SEQ={k:[['k1',50,66.7],['k2',73,48,1],['k3',27,53.8,1],['k4',27,33,1],['k8',50,40.3,1]],b:[['b1',50,82.5],['b2',50,32.5,1],['b4',50,28.4,1],['b5',50,22.2,1]],f:[['z1',85,61.3,1],['z3',22,29.8,1],['z7',50,55.4]]},STEP=1650;
function phone(el){const q=SEQ[el.dataset.f];el.innerHTML='<div class="sn"><div class="sbr"><span>9:41</span><i></i><svg viewBox="0 0 40 12"><rect x="0" y="6" width="2.4" height="5" rx="1"/><rect x="4" y="4" width="2.4" height="7" rx="1"/><rect x="8" y="1.5" width="2.4" height="9.5" rx="1"/><rect x="18" y="1" width="19" height="10" rx="3"/></svg></div><div class="pgs">'+q.map((s,i)=>`<div class="p"><img ${i?"data-":""}src="/assets/start/${s[0]}.webp" alt="">${s[3]?`<img class="s" data-src="/assets/start/${s[0]}s.webp" alt="">`:""}<u style="left:${s[1]}%;top:${s[2]}%"></u></div>`).join('')+'</div></div>';
 const P=$$('.p',el),pg=$('.pgs',el);let T=[];const at=(f,ms)=>T.push(setTimeout(f,ms)),stop=()=>{T.forEach(clearTimeout);T=[]};
 const lade=()=>$$('[data-src]',el).forEach(m=>{m.src=m.dataset.src;m.removeAttribute('data-src')});
 const reset=()=>{stop();pg.classList.add('hart');P.forEach((p,i)=>p.className='p'+(i?'':' on'));pg.offsetWidth;pg.classList.remove('hart')};
 const play=(end)=>{lade();reset();if(RM)return end&&end();P.forEach((p,i)=>{at(()=>p.classList.add('tip'),i*STEP+950);if(i<P.length-1)at(()=>{p.className='p out';P[i+1].className='p on'},i*STEP+1400)});at(()=>end&&end(),(P.length-1)*STEP+1500)};
 reset();return{play,reset,stop,lade,dur:(P.length-1)*STEP+1500}}
/* ---- Kopf: ein Handy vorn, zwei dahinter. Der Reiter ist die Uhr ---- */
{const H=$('.hero'),PH=$$('.trio .hp'),A=PH.map(phone),R=$$('.res'),B=$$('.tabs button'),I=$$('.tabs i');let n=0,on=0,an;const HOLD=3400;
 const go=i=>{n=(i+3)%3;H.dataset.s=n;R.forEach(r=>r.classList.remove('da'));PH.forEach((p,k)=>p.dataset.p=(k-n+3)%3);B.forEach((b,k)=>b.setAttribute('aria-pressed',k===n));A.forEach((a,k)=>k!==n&&a.reset());I.forEach(x=>x.getAnimations().forEach(a=>a.cancel()));
  if(RM){A[n].reset();R[n].classList.add('da');return}if(!on)return;A[n].play(()=>R[n].classList.add('da'));an=I[n].animate({transform:['scaleX(0)','scaleX(1)']},{duration:A[n].dur+HOLD,fill:'forwards'});an.onfinish=()=>go(n+1)};
 B.forEach((b,k)=>b.onclick=()=>go(k));PH.forEach((p,k)=>p.onclick=()=>go(k));let x0;const M=$('.media');M.addEventListener('pointerdown',e=>x0=e.pointerType==='touch'?e.clientX:null);M.addEventListener('pointerup',e=>{if(x0!=null&&Math.abs(e.clientX-x0)>40)go(n+(e.clientX<x0?1:-1));x0=null});
 go(0);seen(H,v=>{if(v&&!on){on=1;go(n)}else if(!v&&on){on=0;A[n].stop();an&&an.cancel()}},'-120px');addEventListener('load',()=>setTimeout(()=>A.forEach(a=>a.lade()),600))}
/* ---- Große Flächen: Handy läuft, solange man es sieht; daneben etwas zum Antippen ---- */
$$('.feat .hp').forEach(e=>{const a=phone(e);let on=0;const run=()=>on&&a.play(()=>setTimeout(run,2600));if(!RM)seen(e,v=>{if(v&&!on){on=1;run()}else if(!v){on=0;a.stop()}},'-15% 0px')});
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
$('#year').textContent=new Date().getFullYear();
