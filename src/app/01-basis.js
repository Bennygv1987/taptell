var T = window.FS_T, esc = FP.esc, uid = T.uid, clone = T.clone;
var $ = function(s, r){ return (r||document).querySelector(s); };
var $$ = function(s, r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };

/* ---------- icons ---------- */
var IP = {
  pin:'<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0113 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>', moon:'<path d="M20.5 14.5A8.5 8.5 0 019.5 3.5a8.5 8.5 0 1011 11z"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0113 0"/><path d="M16 4.5a3.5 3.5 0 010 7M21.5 20a6.5 6.5 0 00-4-6"/>',
  chart:'<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
  layout:'<rect x="3" y="3" width="18" height="18" rx="2.5"/><path d="M3 9h18M9 21V9"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>',
  plus:'<path d="M12 5v14M5 12h14"/>', search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  more:'<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
  edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/>',
  eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff:'<path d="M10.6 5.1A10.8 10.8 0 0112 5c6.5 0 10 7 10 7a17.6 17.6 0 01-2.6 3.6M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7c1.9 0 3.6-.6 5-1.4"/><path d="M9.9 9.9a3 3 0 004.2 4.2M3 3l18 18"/>',
  copy:'<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 01-1-1V4a1 1 0 011-1h10a1 1 0 011 1v1"/>',
  trash:'<path d="M3 6h18M8 6V4a1 1 0 011-1h6a1 1 0 011 1v2M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>',
  down:'<path d="M12 4v12M6 10l6 6 6-6"/><path d="M4 20h16"/>', up:'<path d="M12 20V8M6 14l6-6 6 6"/><path d="M4 4h16"/>',
  left:'<path d="M15 18l-6-6 6-6"/>', right:'<path d="M9 18l6-6-6-6"/>',
  chevUp:'<path d="M18 15l-6-6-6 6"/>', chevDown:'<path d="M6 9l6 6 6-6"/>',
  undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 010 11H11"/>', redo:'<path d="M15 14l5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 000 11H13"/>',
  mobile:'<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>', monitor:'<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
  expand:'<path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/>', sideR:'<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M15 4v16"/>',
  sidebar:'<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M9 4v16"/>',
  boxi:'<rect x="3.5" y="4" width="17" height="16" rx="3"/><path d="M7.5 9h9M7.5 12.5h9M7.5 16h5"/>', share2:'<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.2 10.8l7.6-4.1M8.2 13.2l7.6 4.1"/>',
  history:'<path d="M3 12a9 9 0 109-9 9.7 9.7 0 00-6.7 2.8L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
  brush:'<path d="M14.5 4.5l5 5-7.5 7.5-5-5z"/><path d="M7 12l-2.6 2.6a2.4 2.4 0 000 3.4l.6.6c.9.9 2.5.9 3.4 0L11 16"/><path d="M17 2l5 5"/>',
  flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>', minus:'<path d="M5 12h14"/>', fit:'<path d="M4 9V5a1 1 0 011-1h4M15 4h4a1 1 0 011 1v4M20 15v4a1 1 0 01-1 1h-4M9 20H5a1 1 0 01-1-1v-4"/>', logic:'<path d="M8 6l-5 6 5 6M16 6l5 6-5 6"/>',
  fBold:'<path d="M7 5h6a3.5 3.5 0 010 7H7zM7 12h7a3.5 3.5 0 010 7H7z"/>',
  fItalic:'<path d="M10 5h8M6 19h8M14 5l-4 14"/>',
  fUnder:'<path d="M7 4v7a5 5 0 0010 0V4M5 20h14"/>',
  fHl:'<path d="M7 7h10M7 11h7"/><path d="M4 18c5-3.2 11-3.2 16 0"/>',
  inkDrop:'<path d="M12 3c-1.6 3.4-6.1 7.7-6.1 10.8a6.1 6.1 0 0 0 12.2 0C18.1 10.7 13.6 6.4 12 3Z"/><path d="M9 14a3 3 0 0 0 3 3"/>',
  fAccent:'<path d="M6 16l6-12 6 12M8.5 11h7"/><path d="M4 20h16" stroke-width="3"/>',
  fMark:'<path d="M9 15l-4 4h6l1-1"/><path d="M14 4l6 6-8 8-6-6z"/>',
  fSmall:'<path d="M3 18l5-12 5 12M4.8 14h6.4"/><path d="M16 12h5"/>',
  fBig:'<path d="M3 18l5-12 5 12M4.8 14h6.4"/><path d="M18.5 9.5v5M16 12h5"/>',
  fLeft:'<path d="M4 6h16M4 10h10M4 14h16M4 18h10"/>',
  fCenter:'<path d="M4 6h16M7 10h10M4 14h16M7 18h10"/>',
  fRight:'<path d="M4 6h16M10 10h10M4 14h16M10 18h10"/>',
  fClear:'<path d="M6 5h12M12 5l-3 14M4 21L20 3"/>',
  arrowHint:'<path d="M5 5c7 0 12 4 12 13"/><path d="M13 15l4 4 3-5"/>',
  rocket:'<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 00-2.91-.09z"/><path d="M12 15l-3-3a22 22 0 012-3.95A12.88 12.88 0 0122 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 01-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>',
  check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>', x:'<path d="M18 6L6 18M6 6l12 12"/>',
  heading:'<path d="M6 4v16M18 4v16M6 12h12"/>', type:'<path d="M4 7V5h16v2M9 19h6M12 5v14"/>',
  image:'<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
  images:'<rect x="2" y="6" width="14" height="14" rx="2"/><path d="M6 2h14a2 2 0 012 2v12"/><circle cx="7.5" cy="11" r="1.5"/><path d="M16 17l-4-4-8 7"/>',
  compare:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 2v20"/><path d="M8.5 10 6.5 12l2 2M15.5 10l2 2-2 2"/>',
  video:'<rect x="2" y="5" width="15" height="14" rx="2.5"/><path d="M17 10l5-3v10l-5-3"/>',
  badge:'<path d="M12 2l2.4 2.1 3.2-.3.8 3.1 2.8 1.6-1.2 3 1.2 3-2.8 1.6-.8 3.1-3.2-.3L12 22l-2.4-2.1-3.2.3-.8-3.1L2.8 15.5l1.2-3-1.2-3 2.8-1.6.8-3.1 3.2.3z"/>',
  list:'<path d="M9 6h12M9 12h12M9 18h12"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>',
  choice:'<rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/><circle cx="7" cy="7" r="1" /><circle cx="7" cy="17" r="1"/>',
  checks:'<path d="M3 7l2 2 4-4M3 17l2 2 4-4"/><path d="M13 6h8M13 12h8M13 18h8"/>',
  cursor:'<path d="M17 4h-2a3 3 0 00-3 3v10a3 3 0 003 3h2M7 4h2a3 3 0 013 3v10a3 3 0 01-3 3H7"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M4 7l8 6 8-6"/>',
  tel:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2"/>',
  align:'<path d="M4 6h16M4 10h16M4 14h10M4 18h12"/>',
  sliders:'<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  star:'<path d="M12 2.8l2.85 5.78 6.38.93-4.62 4.5 1.09 6.35L12 17.36 6.3 20.36l1.09-6.35-4.62-4.5 6.38-.93z"/>',
  gauge:'<path d="M12 14l4-4"/><path d="M3.3 19a10 10 0 1117.4 0"/>',
  calendar:'<rect x="3" y="4" width="18" height="17" rx="2.5"/><path d="M3 9h18M8 2v4M16 2v4"/>',
  upload:'<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2"/>',
  pen:'<path d="M3 21c3-1 5-3 6-6"/><path d="M15 4l5 5-9.5 9.5-5 1 1-5z"/><path d="M14 20h7"/>',
  checkbox:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 12l3 3 5-6"/>',
  pointer:'<path d="M5 3l14 8-6 2-2 6z"/>', send:'<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>',
  heart:'<path d="M12 20.500C6.500 16.600 3 13.400 3 9.200A4.700 4.700 0 0112 6.900a4.700 4.700 0 019 2.300c0 4.200-3.500 7.400-9 11.300z"/>',
  trendUp:'<path d="M7 17 17 7M8 7h9v9"/>', trendDown:'<path d="M7 7l10 10M17 8v9H8"/>', msg:'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/>', wa:'<path d="M20.5 11.6a8.5 8.5 0 0 1-12.6 7.4L3.5 20.5l1.5-4.3A8.5 8.5 0 1 1 20.5 11.6Z"/><path d="M9 8.6c.2-.5.5-.6.8-.6h.5c.2 0 .4.1.5.4l.6 1.5c.1.2 0 .5-.1.6l-.5.6c.4.9 1.2 1.7 2.1 2.1l.6-.5c.2-.1.4-.2.6-.1l1.5.6c.3.1.4.3.4.5v.5c0 .3-.1.6-.6.8-.6.3-1.4.3-2.2 0a7.4 7.4 0 0 1-3.8-3.8c-.3-.8-.3-1.6 0-2.2Z"/>', bell:'<path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>', clip:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM9 13l2 2 4-4"/>', userPlus:'<circle cx="10" cy="8" r="4"/><path d="M3 21a7 7 0 0 1 14 0M19 8v6M16 11h6"/>',
  gift:'<rect x="3" y="8" width="18" height="5" rx="1"/><path d="M5 13v8h14v-8M12 8v13M12 8c-2-4-6-4-6-1s6 1 6 1Zm0 0c2-4 6-4 6-1s-6 1-6 1Z"/>',
  receipt:'<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  tag:'<path d="M20.6 13.4l-7.2 7.2a2 2 0 01-2.8 0L3 13V3h10l7.6 7.6a2 2 0 010 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  quote:'<path d="M7 7h4v4c0 3-2 5-4 6M15 7h4v4c0 3-2 5-4 6"/>', shield:'<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/><path d="M9 12l2 2 4-4"/>',
  lock:'<rect x="5" y="11" width="14" height="9.5" rx="2.5"/><path d="M8 11V8a4 4 0 018 0v3"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 015.8 1c0 2-3 3-3 3M12 17h.01"/>', clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  space:'<path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4"/>', minus:'<path d="M4 12h16"/>', code:'<path d="M8 6l-6 6 6 6M16 6l6 6-6 6"/>',
  
  cards:'<rect x="9" y="3.5" width="11.500" height="16" rx="2.500"/><path d="M5.500 7.200 4.200 7.700a2 2 0 00-1.100 2.600l3.300 8.600"/>',
  link:'<path d="M10 13a5 5 0 007.5.5l3-3a5 5 0 00-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 00-7.5-.5l-3 3a5 5 0 007 7l1.7-1.7"/>',
  palette:'<circle cx="13.5" cy="6.5" r="1.2"/><circle cx="17.5" cy="10.5" r="1.2"/><circle cx="8.5" cy="7.5" r="1.2"/><circle cx="6.5" cy="12.5" r="1.2"/><path d="M12 2a10 10 0 000 20c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.4A5.6 5.6 0 0022 9.8C22 5.5 17.5 2 12 2z"/>',
  file:'<path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6"/>',
  layers:'<path d="M12 2l10 5-10 5L2 7z"/><path d="M2 17l10 5 10-5M2 12l10 5 10-5"/>',
  sparkles:'<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18"/>',
  zap:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', qr:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 17h4v4h-4"/>', print:'<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>', inbox:'<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5h13L22 12v6a2 2 0 01-2 2H4a2 2 0 01-2-2v-6z"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>', ext:'<path d="M15 3h6v6M10 14L21 3M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/>',
  refresh:'<path d="M21 12a9 9 0 11-3-6.7L21 8"/><path d="M21 3v5h-5"/>', funnel:'<path d="M3 4h18l-7 9v6l-4 2v-8z"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>', percent:'<path d="M19 5L5 19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
  euro:'<path d="M17 6.5A7 7 0 107 17.5 7 7 0 0017 17.5"/><path d="M4 10h9M4 14h9"/>', play:'<path d="M7 4.5v15l13-7.5z"/>',
  folder:'<path d="M3 6a2 2 0 012-2h4l2 2h8a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>', info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
  copy:'<rect x="8" y="3" width="8" height="4" rx="1"/><path d="M16 5h2a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2h2"/>', paste:'<rect x="8" y="3" width="8" height="4" rx="1"/><path d="M16 5h2a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2h2M12 11v6M9 14l3 3 3-3"/>',
  dup:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M4 16V5a1 1 0 011-1h11"/>', branch:'<circle cx="6" cy="5" r="2.5"/><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="8" r="2.5"/><path d="M6 7.5v9M18 10.5c0 4-6 3-11 6.5"/>',
  split:'<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M12 4v16"/><path d="M6.5 15l1.5-5 1.5 5M7 13.5h2M14.5 10h1.7a1.2 1.2 0 010 2.5h-1.7zm0 2.5h2a1.25 1.25 0 010 2.5h-2z"/>'
};
var I = function(n, s){ return '<svg class="i" viewBox="0 0 24 24"'+(s?' style="width:'+s+'px;height:'+s+'px"':'')+'>'+(IP[n]||'')+'</svg>'; };

/* ---------- persistence ---------- */
var KEY = 'funnelstudio.v1';
var db;
function loadDb(){ try{ var s = localStorage.getItem(KEY); if(s) return JSON.parse(s); }catch(e){} return null; }
var saveT = null, saveWarned = false;
function save(now){
  clearTimeout(saveT); saveT = null;
  var go = REMOTE ? function(){ syncRemote(); } : function(){ try{ if(db && db.funnels) fixSlugs(); localStorage.setItem(KEY, JSON.stringify(db)); setSaved(true); }catch(e){ setSaved(false); if(!saveWarned){ saveWarned = true; toast('Lokaler Speicher voll oder gesperrt – Daten bleiben nur bis zum Neuladen erhalten.'); } } };
  setSaved(null);
  if(now) go(); else saveT = setTimeout(function(){ saveT = null; go(); }, REMOTE ? 1000 : 350);
}
var savedState = true;
function savedLabel(s){ return s === null ? 'Speichert …' : s === 'backup' ? 'Versionsbackup ausstehend' : s ? I('check',13)+' Gespeichert' : 'Nicht gespeichert'; }
function setSaved(s){ savedState = s; var el = $('#svst'); if(el) el.innerHTML = savedLabel(s); }

var NAMES = ['Lena Hoffmann','Jonas Becker','Sophie Wagner','Felix Schulz','Marie Koch','Paul Richter','Anna Klein','Lukas Wolf','Laura Neumann','Tim Schwarz','Julia Zimmermann','David Krüger','Sarah Hartmann','Max Lange','Nina Werner','Jan Schmitt','Hannah Braun','Leon Fischer'];
var STATUSES = [['neu','Neu'],['kontaktiert','Kontaktiert'],['angebot','Im Gespräch'],['gewonnen','Gewonnen'],['verloren','Verloren']];
var dayKey = function(ts){ var d = new Date(ts); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };

function seed(){
  var d = {version:2, funnels:[], leads:[], clients:[], users:[], brand:T.theme('clean'), defaults:{webhook:''}, fonts:{google:[], uploaded:[]}, createdAt:Date.now()};
  var c1 = {id:uid(), name:'Muster Holzbau GmbH', contact:'info@musterholzbau.de', data:{street:'Holzweg 4', zip:'90402', city:'Nürnberg'}, logo:'', createdAt:Date.now()-25*864e5};
  var c2 = {id:uid(), name:'Sonnig Solar KG', contact:'kontakt@sonnig-solar.de', data:{street:'Sonnenallee 12', zip:'04109', city:'Leipzig'}, logo:'', createdAt:Date.now()-12*864e5};
  d.clients = [c1, c2];
  d.users = [{id:uid(), email:'admin@demo.de', password:'demo', name:'Benjamin', role:'admin'}, {id:uid(), email:'kunde@musterholzbau.de', password:'demo', name:'Thomas Muster', role:'client', clientId:c1.id}];
  var f1 = T.newFunnel('terrasse'); f1.status = 'live'; f1.createdAt = Date.now() - 20*864e5;
  var f2 = T.newFunnel('strategy'); f2.createdAt = Date.now() - 9*864e5;
  var f3 = T.newFunnel('abnahme'); f3.status = 'live'; f3.createdAt = Date.now() - 30*864e5;
  f1.clientId = c1.id; f1.shared = true; f3.clientId = c1.id; f3.shared = false;
  d.funnels = [f1, f2, f3];
  // demo stats + leads for f1
  var rnd = function(a,b){ return a + Math.floor(Math.random()*(b-a+1)); };
  /* Bausteine über ihren Feldnamen finden, nicht über die Position: Vorlagen ändern sich */
  var byKey = function(k){ return FP.allBlocks(f1).filter(function(b){ return b.props.key === k; })[0]; };
  var mat = byKey('material'), ex = byKey('extras'), when = byKey('zeitraum');
  var totalViews = 0, totalLeads = 0;
  for(var i=13;i>=0;i--){
    var ts = Date.now() - i*864e5, v = rnd(28,64), l = rnd(1,Math.max(2,Math.round(v*0.09)));
    f1.stats.daily[dayKey(ts)] = {v:v, l:l}; totalViews += v; totalLeads += l;
    for(var k=0;k<Math.min(l,2);k++){
      var ans = {};
      ans.material = mat.props.options[rnd(0,3)].id; ans.flaeche = rnd(12,60);
      ans.extras = ex.props.options.filter(function(){ return Math.random() < .4; }).map(function(o){ return o.id; });
      ans.zeitraum = when.props.options[rnd(0,3)].id;
      var name = NAMES[rnd(0,NAMES.length-1)];
      ans.name = name; ans.email = name.toLowerCase().replace(/ä/g,'ae').replace(/ü/g,'ue').replace(/ö/g,'oe').replace(' ','.')+'@beispiel.de'; ans.telefon = '+49 17'+rnd(0,9)+' '+rnd(1000000,9999999); ans.einwilligung = true;
      var tot = FP.computeTotal(f1, ans);
      d.leads.push({id:uid(), funnelId:f1.id, funnelName:f1.name, createdAt:ts - rnd(0,8e7), name:name, email:ans.email, phone:ans.telefon, answers:ans, fields:FP.readable(f1, ans), total:tot.total, items:tot.items, status:['neu','neu','kontaktiert','angebot','gewonnen','verloren'][rnd(0,5)], notes:'', demo:true}); Object.assign(d.leads[d.leads.length - 1], visitDemo(f1, d.leads.length));
    }
  }
  f1.stats.views = totalViews; f1.stats.starts = Math.round(totalViews*0.62); f1.stats.completes = totalLeads;
  var c = f1.stats.views, fac = [1,.64,.9,.89,.9,.88,.85]; f1.pages.forEach(function(p, ix){ c = Math.round(c * (fac[ix]||.85)); f1.stats.pages[p.id] = c; });
  f1.pages.slice(-1).forEach(function(p){ f1.stats.pages[p.id] = totalLeads; });
  f1.demo = true;
  /* Demo-Feedback mit Bewertungen, damit Sterne und Feedback-Ansicht etwas zeigen */
  try {
    var f4 = T.newFunnel('restaurant'); f4.status = 'live'; f4.createdAt = Date.now() - 12*864e5; f4.demo = true; d.funnels.push(f4);
    var FBT = ['Super Pasta, der Service war sehr aufmerksam.', 'Lange auf das Essen gewartet, sonst okay.', 'Leider kalt serviert und niemand hat nachgefragt.', 'Wir kommen gerne wieder!', ''];
    [5, 2, 4, 1, 5, 3].forEach(function(stars, n){
      var ans = {}, name = NAMES[rnd(0, NAMES.length - 1)];
      FP.allBlocks(f4).forEach(function(b){ var k = b.props.key; if(!k) return;
        if(b.type === 'rating') ans[k] = Math.min(stars, FP.rateMax(b.props));
        else if(b.type === 'choice') ans[k] = (b.props.options || []).filter(function(){ return Math.random() < .5; }).map(function(o){ return o.id; });
        else if(b.type === 'input' && b.props.inputType === 'email') ans[k] = name.toLowerCase().replace(/ä/g,'ae').replace(/ü/g,'ue').replace(/ö/g,'oe').replace(' ','.')+'@beispiel.de';
        else if(b.type === 'input' && b.props.inputType === 'textarea') ans[k] = FBT[stars >= 4 ? (n % 2 ? 3 : 0) : stars === 3 ? 1 : 2];
        else if(b.type === 'input' && /name/i.test(k)) ans[k] = name;
      });
      d.leads.push({id:uid(), funnelId:f4.id, funnelName:f4.name, createdAt:Date.now() - n*5e6 - rnd(0, 3e6), name:name, email:Object.keys(ans).map(function(k){ return ans[k]; }).filter(function(v){ return typeof v === 'string' && /@/.test(v); })[0] || '', phone:'', answers:ans, fields:FP.readable(f4, ans), total:0, items:[], status:n < 2 ? 'neu' : 'kontaktiert', notes:'', demo:true}); Object.assign(d.leads[d.leads.length - 1], visitDemo(f4, n));
    });
  } catch(e){}
  d.leads.sort(function(a,b){ return b.createdAt - a.createdAt; });
  return d;
}

/* ---------- app state ---------- */
var S = {view:'funnels', fid:null, pi:0, sel:null, rtab:'page', ltab:'elements', device:'mobile', filter:'all', q:'', cf:{funnel:'all', status:'all', q:'', code:'all', kind:'all', low:false}, csel:{}, afid:null, tcat:'Alle', hist:[], fut:[], lastSnap:0, libq:''};
function F(){ return db.funnels.filter(function(f){ return f.id === S.fid; })[0]; }
function getF(id){ return db.funnels.filter(function(f){ return f.id === id; })[0]; }
/* ---- Papierkorb ----
   Löschen schiebt den Funnel in den Papierkorb: sofort offline, aber mit Statistik, Versionen, Automationen und
   Kontakten erhalten. Endgültig weg ist er erst, wenn er dort gelöscht oder der Papierkorb geleert wird. */
function trashOk(){ return !REMOTE || HAS_TRASH === true; }
function trashFunnel(f){
  if(!f) return;
  /* Sammelstellen: Demo-Anfragen von taptell.de und von Hand eingetragene Marktplatz-Leads. Ohne sie gehen Anfragen verloren */
  if(f.id === 'taptell-anfragen' || f.id === 'taptell-manuell') return toast(f.id === 'taptell-anfragen' ? 'Hier landen die Demo-Anfragen von taptell.de, deshalb nicht löschbar' : 'Hier liegen deine eingetragenen Marktplatz-Leads, deshalb nicht löschbar');
  if(STALE) return toast('Einen Moment, die Daten werden gerade aktualisiert');
  if(!trashOk()){ /* Datenbank ohne Papierkorb-Spalten: endgültig löschen wie bisher */
    return confirmBox('Funnel löschen?','„'+f.name+'“ wird dauerhaft gelöscht. Bestehende Anfragen bleiben erhalten.','Löschen',function(){ db.funnels = db.funnels.filter(function(x){ return x.id !== f.id; }); save(); render(); toast('Funnel gelöscht'); }, true);
  }
  f.deletedStatus = f.status; f.status = 'draft'; f.deletedAt = Date.now(); f._dirty = null;
  db.funnels = db.funnels.filter(function(x){ return x.id !== f.id; });
  (db.trash || (db.trash = [])).unshift(f);
  if(S.view === 'editor' && S.fid === f.id) S.view = 'funnels';
  save(); render();
  toast('„' + f.name + '“ ist im Papierkorb' + (f.deletedStatus === 'live' ? ' und offline' : ''), 'Rückgängig', function(){ restoreFunnel(f.id); });
}
function restoreFunnel(id){
  var f = (db.trash || []).filter(function(x){ return x.id === id; })[0]; if(!f) return;
  if(STALE) return toast('Einen Moment, die Daten werden gerade aktualisiert');
  f.status = f.deletedStatus === 'live' ? 'live' : 'draft'; f.deletedAt = null; f.deletedStatus = null; f._dirty = null;
  db.trash = db.trash.filter(function(x){ return x.id !== id; });
  db.funnels.unshift(f);
  save(); render();
  toast('„' + f.name + '“ ist wiederhergestellt' + (f.status === 'live' ? ' und wieder live' : ''));
}
function purgeFunnels(ids){
  db.trash = (db.trash || []).filter(function(x){ return ids.indexOf(x.id) < 0; });
  save(); render();
}
function trashModal(){
  if(!isAdmin()) return;
  var body = function(){
    var list = db.trash || [];
    if(!list.length) return '<div class="empty trash-empty">'+I('trash',20)+'<b>Der Papierkorb ist leer</b><span>Gelöschte Funnels landen hier, bis du sie endgültig löschst.</span></div>';
    return '<p class="hint" style="margin:0 0 12px">Funnels im Papierkorb sind offline. Statistik, Versionen und Anfragen bleiben erhalten, bis du sie endgültig löschst.</p><div class="trash-list">'
      + list.map(function(f){ return '<div class="trash-row"><div class="tr-nm"><b>'+esc(f.name)+'</b><span>Gelöscht '+fmtRel(f.deletedAt)+(f.deletedStatus === 'live' ? ' · war live' : '')+'</span></div>'
        + '<button class="btn sm" data-restore="'+f.id+'">'+I('undo',13)+'Wiederherstellen</button><button class="btn sm ghost danger" data-purge="'+f.id+'">Endgültig löschen</button></div>'; }).join('') + '</div>';
  };
  modal({title:'Papierkorb', sub:(db.trash || []).length + ' Funnel' + ((db.trash || []).length === 1 ? '' : 's'), body:body(),
    foot:'<button class="btn danger" data-empty'+((db.trash || []).length ? '' : ' disabled')+'>'+I('trash',14)+'Papierkorb leeren</button><span style="flex:1"></span><button class="btn" data-close>Schließen</button>',
    onOpen:function(el, close){
      var redraw = function(){ var b = el.querySelector('.mb') || el.querySelector('.modal-body'); if(b) b.innerHTML = body(); var e = el.querySelector('[data-empty]'); if(e) e.disabled = !(db.trash || []).length; var sub = el.querySelector('.mh p'); if(sub) sub.textContent = (db.trash || []).length + ' Funnel' + ((db.trash || []).length === 1 ? '' : 's'); };
      el.addEventListener('click', function(e){
        var r = e.target.closest('[data-restore]'), p = e.target.closest('[data-purge]'), em = e.target.closest('[data-empty]');
        if(r){ restoreFunnel(r.getAttribute('data-restore')); redraw(); if(!(db.trash || []).length) close(); }
        else if(p){ var f = (db.trash || []).filter(function(x){ return x.id === p.getAttribute('data-purge'); })[0]; if(!f) return;
          confirmBox('Endgültig löschen?', '„'+f.name+'“ wird mit Statistik, Versionen und Automationen gelöscht. Anfragen bleiben erhalten. Das lässt sich nicht rückgängig machen.', 'Endgültig löschen', function(){ purgeFunnels([f.id]); toast('Endgültig gelöscht'); redraw(); }, true); }
        else if(em && !em.disabled){ var n = (db.trash || []).length;
          confirmBox('Papierkorb leeren?', n + ' Funnel' + (n === 1 ? ' wird' : 's werden') + ' mit Statistik, Versionen und Automationen gelöscht. Anfragen bleiben erhalten. Das lässt sich nicht rückgängig machen.', 'Endgültig löschen', function(){ purgeFunnels((db.trash || []).map(function(x){ return x.id; })); toast('Papierkorb geleert'); redraw(); }, true); }
      });
    }});
}
function curPage(){ var f = F(); return f && f.pages[S.pi]; }
function selBlock(){ var p = curPage(); if(!p || !S.sel) return null; return p.blocks.filter(function(b){ return b.id === S.sel; })[0] || null; }
function findBlock(f, id){ var r = null; f.pages.forEach(function(p, pi){ p.blocks.forEach(function(b, bi){ if(b.id === id) r = {page:p, pi:pi, bi:bi, b:b}; }); }); return r; }
