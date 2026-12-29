/* Gemeinsame Teile der Reels ab film-chat.html: Kurven, Headlines, Karte. Alles rechnet aus der Zeit t, nichts läuft von selbst. */
const $=(s,p=document)=>p.querySelector(s),$$=(s,p=document)=>[...p.querySelectorAll(s)],K=(v,a,b)=>Math.min(1,Math.max(0,(v-a)/(b-a))),L=(a,b,x)=>a+(b-a)*x;
const out=x=>1-Math.pow(1-x,4),io=x=>x<.5?8*x*x*x*x:1-Math.pow(-2*x+2,4)/2,rein=x=>x*x*x;
const feder=(x,d=5,f=9)=>x<=0?0:x>=1?1:1-Math.exp(-d*x*1.6)*Math.cos(f*x)*(1-x);
const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const kopf=t=>{let v=false;return '<div class="h">'+esc(t).split('|').map(z=>'<span class="z">'+z.split(/(\*\*| )/).map(x=>x==='**'?(v=!v,''):x===' '?' ':x?`<span class="w${v?' v':''}">${x}</span>`:'').join('')+'</span>').join('')+'</div>'};
const zeig=(e,o)=>{e.style.opacity=o;e.style.visibility=o<=0?'hidden':'visible'};
function text(e,t,a,z,sofort){zeig(e,t<a-.01||t>z+.35?0:1);$$('.w',e).forEach((x,i)=>{const r=sofort?1:out(K(t,a+i*.055,a+i*.055+.5)),g=rein(K(t,z+i*.02,z+i*.02+.22));x.style.transform=`translateY(${(1-r)*125-g*125}%)`})}
const karteHtml=k=>`<div id="karte"><div class="kt">${esc(k.titel)}<em>${esc(k.marke)}</em></div>${k.zeilen.map(z=>`<div class="r"><span>${esc(z[0])}</span><strong>${esc(z[1])}</strong></div>`).join('')}</div>`;
async function fertig(){await document.fonts.load('700 60px Inter');await Promise.all([...document.images].map(i=>i.decode()));seek(0);
  return $$('.h .z').filter(h=>h.scrollWidth>h.clientWidth+1).map(h=>'Headline zu breit: '+h.textContent)}
