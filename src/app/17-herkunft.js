/* ---------- Herkunft eines Eingangs mit Icon: Meta-Anzeige, Instagram, Facebook, Google, TikTok, QR-Code, Direkt …
   Quelle: Link-Parameter (l.utm), die Seite davor (l.src) und der Browser (l.userAgent, z. B. In-App-Browser von Instagram).
   Markenlogos als eigene, vereinfachte SVGs in den Markenfarben; alles andere über die normalen Icons. */
var SRC_LOGO = {
  meta:'<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="srcMeta" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0064e0"/><stop offset="1" stop-color="#0082fb"/></linearGradient></defs><path d="M4.2 15.6c0-3.6 1.7-7.4 4.1-7.4 2.1 0 3.3 2.3 4.6 4.6 1.2 2.1 2.4 4.1 4 4.1 1.4 0 2.6-1.2 2.6-3.4 0-3.1-1.5-5.4-3.2-5.4-1.5 0-2.7 1.6-4 3.8-1.4 2.3-2.6 4.8-4.8 4.8-1.8 0-3.3-1.2-3.3-3.1z" fill="none" stroke="url(#srcMeta)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  instagram:'<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="srcIg" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#feda75"/><stop offset=".35" stop-color="#fa7e1e"/><stop offset=".65" stop-color="#d62976"/><stop offset="1" stop-color="#4f5bd5"/></linearGradient></defs><rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="url(#srcIg)"/><rect x="6.5" y="6.5" width="11" height="11" rx="3.4" fill="none" stroke="#fff" stroke-width="1.7"/><circle cx="12" cy="12" r="2.6" fill="none" stroke="#fff" stroke-width="1.7"/><circle cx="16.3" cy="7.7" r="1" fill="#fff"/></svg>',
  facebook:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#0866ff"/><path d="M13.2 21.9v-7h2.4l.4-2.8h-2.8v-1.8c0-.8.3-1.4 1.4-1.4h1.5V6.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.6 1.3-3.6 3.7v2.1H7.9v2.8h2.4v7" fill="#fff"/></svg>',
  google:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.6 12.2c0-.7-.1-1.3-.2-1.9H12v3.7h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z" fill="#4285f4"/><path d="M12 22c2.7 0 5-.9 6.6-2.5l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z" fill="#34a853"/><path d="M6.4 13.9a6 6 0 0 1 0-3.8V7.5H3.1a10 10 0 0 0 0 9z" fill="#fbbc05"/><path d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.5l3.3 2.6C7.2 7.8 9.4 6 12 6z" fill="#ea4335"/></svg>',
  tiktok:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.2 3h2.9c.2 1.9 1.6 3.4 3.5 3.6v2.9a6.8 6.8 0 0 1-3.5-1.1v6.4a5.6 5.6 0 1 1-5.6-5.6h.5v3a2.6 2.6 0 1 0 2.2 2.6z" fill="#111"/><path d="M13.4 3.8h1.6M19.8 7.4v1.3" stroke="#25f4ee" stroke-width="1" fill="none"/></svg>',
  linkedin:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="3.5" fill="#0a66c2"/><path d="M7 10v7M7 7.2v.1M11 17v-4.2c0-1.6 1-2.8 2.5-2.8S16 11 16 12.8V17M11 10v7" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none"/></svg>',
  whatsapp:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5a9.4 9.4 0 0 0-8.1 14.2L2.6 21.4l4.8-1.3A9.4 9.4 0 1 0 12 2.5z" fill="#25d366"/><path d="M8.6 7.6c.3-.6.6-.6.9-.6h.6c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.4 0 .6l-.6.8c-.1.2-.2.4 0 .6.9 1.5 2 2.4 3.4 3 .2.1.4.1.6-.1l.8-1c.2-.2.4-.2.6-.1l1.9.9c.2.1.4.2.4.4 0 .5-.2 1.3-.9 1.7-.6.4-1.6.6-3.2 0-1.9-.7-3.6-2.3-4.6-3.9-.9-1.5-.9-2.6-.3-3.7z" fill="#fff"/></svg>'
};
function srcOf(l){
  var u = l.utm || {}, s = String(u.utm_source || '').toLowerCase(), md = String(u.utm_medium || '').toLowerCase(), ref = String(l.src || '').toLowerCase(), ua = String(l.userAgent || '');
  var paid = /paid|cpc|ppc|^ad|ads|anzeige|sponsor|cpm/.test(md) || !!(u.ad_id || u.adset_id || u.campaign_id || u.fb_ad_id || u.utm_id);
  var meta = /^(fb|ig|meta|facebook|instagram|an|msg|messenger)$|facebook|instagram|meta/.test(s) || !!u.fbclid;
  if(u.ref) return {k:'qr', l:leadOrigin(l) || 'QR-Code & NFC', ic:I('qr', 14)};
  if(paid && meta) return {k:'meta', l:'Meta-Anzeige', logo:'meta'};
  if(u.gclid || u.gbraid || u.wbraid || paid && /google/.test(s)) return {k:'gads', l:'Google-Anzeige', logo:'google'};
  if(paid && /tiktok/.test(s)) return {k:'tiktok', l:'TikTok-Anzeige', logo:'tiktok'};
  if(/^ig$|insta/.test(s) || /instagram/.test(ref) || /Instagram/.test(ua)) return {k:'ig', l:/bio/.test(String(u.utm_content || '').toLowerCase()) ? 'Instagram-Bio' : 'Instagram', logo:'instagram'};
  if(/^fb$|facebook/.test(s) || /facebook|fb\.com|fb\.me/.test(ref) || /FBAN|FBAV|FB_IAB/.test(ua) || u.fbclid) return {k:'fb', l:'Facebook', logo:'facebook'};
  if(/tiktok/.test(s + ref) || /musical_ly|BytedanceWebview|TikTok/i.test(ua)) return {k:'tiktok', l:'TikTok', logo:'tiktok'};
  if(/linkedin|lnkd/.test(s + ref) || /LinkedInApp/.test(ua)) return {k:'li', l:'LinkedIn', logo:'linkedin'};
  if(/whatsapp|^wa$/.test(s) || /whatsapp|wa\.me/.test(ref) || /WhatsApp/.test(ua)) return {k:'wa', l:'WhatsApp', logo:'whatsapp'};
  if(/google/.test(s + ref)) return {k:'google', l:'Google', logo:'google'};
  if(/mail|newsletter/.test(s + md)) return {k:'mail', l:'E-Mail', ic:I('mail', 14)};
  if(s && s !== 'direkt') return {k:'web', l:s.charAt(0).toUpperCase() + s.slice(1, 30), ic:I('globe', 14)};
  if(ref && ref !== 'direkt' && !/taptell/.test(ref)) return {k:'web', l:ref.replace(/^www\./, '').slice(0, 30), ic:I('globe', 14)};
  return {k:'direct', l:'Direkt', ic:I('link', 14)};
}
/* Verläufe brauchen je Icon eine eigene ID, sonst fehlen sie, sobald das erste Icon versteckt ist */
var SRC_N = 0;
function srcIcon(o){ var n = ++SRC_N; return '<span class="srci k-'+o.k+'">'+(o.logo ? SRC_LOGO[o.logo].replace(/src(Meta|Ig)/g, '$&'+n) : o.ic)+'</span>'; }
function srcChip(l){ var o = srcOf(l); return '<span class="srcc" title="Herkunft: '+esc(o.l)+'">'+srcIcon(o)+'<span>'+esc(o.l)+'</span></span>'; }
