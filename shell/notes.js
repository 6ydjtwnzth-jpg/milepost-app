/* ---------- Notes ("appunti"), only on iPad ----------
   A notebook docked beside the course, like iPadOS Split View: the course keeps working on the left while the learner
   writes on the right. One page per lesson (plus a general one). Tools: pencil (grainy), pen (pressure-sensitive),
   highlighter (flat, evenly translucent, under the ink, straightens itself), eraser (rubs out pixels, like a real one),
   straight line or arrow, typed notes; 8 colours from tokens, size slider, undo/redo; words picked from the course tooltip.
   Data in <storageKey>-notes; strokes are stored in a 400-unit-wide space, so the page scales with the panel.
   Rendering: two stacked canvases (highlighter below, ink above) redrawn from per-layer caches; an eraser stroke
   rubs out both layers, in order, so undo is just removing the last stroke. */
(function(){
"use strict";
var ua=navigator.userAgent||"";
var IPAD=/iPad/.test(ua)||(/Macintosh/.test(ua)&&(navigator.maxTouchPoints||0)>1)||/[?&]ipad=1\b/.test(location.search);
if(!IPAD||!window.MPPlan||!window.CATALOG||typeof KEY==="undefined"||typeof UNITS==="undefined")return;
var CC=null;CATALOG.courses.forEach(function(c){if(c.storageKey===KEY)CC=c});if(!CC)return;
var T={
it:{t:"Appunti",gen:"Generale",les:function(n){return "Lezione "+n},pc:"Matita",pn:"Penna",hl:"Evidenziatore",er:"Gomma",ln:"Linea",ar:"Punta a freccia",tx:"Testo",undo:"Annulla",redo:"Ripeti",size:"Spessore",
  close:"Chiudi",open:"Apri gli appunti",words:"Parole",empty:"Tocca una parola del corso: la ritrovi qui, pronta da aggiungere.",add:"Aggiungi agli appunti",del:"Togli",saved:"Salvato",page:"Pagina",listen:"Ascolta",
  c:{ink:"Nero",red:"Rosso",orange:"Arancione",yellow:"Giallo",green:"Verde",blue:"Blu",purple:"Viola",pink:"Rosa"}},
zh:{t:"笔记",gen:"综合",les:function(n){return "第"+n+"课"},pc:"铅笔",pn:"钢笔",hl:"荧光笔",er:"橡皮",ln:"直线",ar:"箭头",tx:"文字",undo:"撤销",redo:"重做",size:"粗细",
  close:"关闭",open:"打开笔记",words:"生词",empty:"点一下课里的单词，它会出现在这里，可以加进笔记。",add:"加到笔记",del:"删除",saved:"已保存",page:"页面",listen:"听",
  c:{ink:"黑色",red:"红色",orange:"橙色",yellow:"黄色",green:"绿色",blue:"蓝色",purple:"紫色",pink:"粉色"}},
es:{t:"Apuntes",gen:"General",les:function(n){return "Lección "+n},pc:"Lápiz",pn:"Bolígrafo",hl:"Rotulador",er:"Goma",ln:"Línea",ar:"Punta de flecha",tx:"Texto",undo:"Deshacer",redo:"Rehacer",size:"Grosor",
  close:"Cerrar",open:"Abrir los apuntes",words:"Palabras",empty:"Toca una palabra del curso: aparece aquí, lista para añadir.",add:"Añadir a los apuntes",del:"Quitar",saved:"Guardado",page:"Página",listen:"Escuchar",
  c:{ink:"Negro",red:"Rojo",orange:"Naranja",yellow:"Amarillo",green:"Verde",blue:"Azul",purple:"Morado",pink:"Rosa"}},
hi:{t:"नोट्स",gen:"सामान्य",les:function(n){return "पाठ "+n},pc:"पेंसिल",pn:"पेन",hl:"हाइलाइटर",er:"रबर",ln:"रेखा",ar:"तीर",tx:"टेक्स्ट",undo:"पूर्ववत करें",redo:"फिर से करें",size:"मोटाई",
  close:"बंद करें",open:"नोट्स खोलें",words:"शब्द",empty:"कोर्स के किसी शब्द को छुएँ: वह यहाँ दिखेगा, जोड़ने के लिए तैयार।",add:"नोट्स में जोड़ें",del:"हटाएँ",saved:"सहेजा गया",page:"पेज",listen:"सुनें",
  c:{ink:"काला",red:"लाल",orange:"नारंगी",yellow:"पीला",green:"हरा",blue:"नीला",purple:"बैंगनी",pink:"गुलाबी"}},
tl:{t:"Mga tala",gen:"Pangkalahatan",les:function(n){return "Aralin "+n},pc:"Lapis",pn:"Panulat",hl:"Highlighter",er:"Pambura",ln:"Linya",ar:"Palaso",tx:"Teksto",undo:"I-undo",redo:"I-redo",size:"Kapal",
  close:"Isara",open:"Buksan ang mga tala",words:"Mga salita",empty:"Pindutin ang isang salita sa kurso: lalabas ito rito, handang idagdag.",add:"Idagdag sa mga tala",del:"Alisin",saved:"Naka-save",page:"Pahina",listen:"Pakinggan",
  c:{ink:"Itim",red:"Pula",orange:"Kahel",yellow:"Dilaw",green:"Berde",blue:"Asul",purple:"Lila",pink:"Rosas"}}
}[CC.speak]||null;
if(!T)return;
var store=MPPlan.store,NK=KEY+"-notes",LW=400,LINE=40;
var COLORS=["ink","red","orange","yellow","green","blue","purple","pink"];
var CVAR={orange:"mpn-orange",purple:"mpn-purple"};
/* size range of each tool, in page units */
var RANGE={pc:[.8,8],pn:[.8,10],hl:[6,32],er:[4,60],ln:[.8,10]};
var DEF={pc:{c:"ink",w:2},pn:{c:"ink",w:2.6},hl:{c:"yellow",w:16},er:{w:18},ln:{c:"blue",w:2.6,a:1}};
var data,cfg;
/* strokes from the first version: {c, h, p:[x,y,...]} → {t, c, w, p:[x,y,pressure,...]} */
function migrate(s){if(s.t)return s;var p=[];for(var i=0;i+1<s.p.length;i+=2)p.push(s.p[i],s.p[i+1],.5);
  return s.h?{t:"hl",c:"yellow",w:16,p:p}:{t:"pn",c:s.c||"ink",w:2.6,p:p}}
/* read from storage: at start and whenever the panel opens with nothing unsaved (sync may have brought newer notes) */
function load(){data=store.get(NK);if(!data||typeof data!=="object"||!data.p||typeof data.p!=="object")data={p:{}};
  cfg=data.cfg&&typeof data.cfg==="object"?data.cfg:{};
  Object.keys(DEF).forEach(function(t){var d=cfg[t]&&typeof cfg[t]==="object"?cfg[t]:{};Object.keys(DEF[t]).forEach(function(k2){if(d[k2]==null)d[k2]=DEF[t][k2]});cfg[t]=d});
  if(!/^(pc|pn|hl|er|ln|tx)$/.test(cfg.tool))cfg.tool="pn";data.cfg=cfg;
  Object.keys(data.p).forEach(function(id){var p=data.p[id];if(p&&Array.isArray(p.s))p.s=p.s.map(migrate).filter(function(x){return x&&Array.isArray(x.p)&&x.p.length>=3});if(p&&p.s)p.s.forEach(bounds)})}
load();
function pg(id){var p=data.p[id];if(!p)p=data.p[id]={s:[],t:[],w:[]};p.s=p.s||[];p.t=p.t||[];p.w=p.w||[];return p}
var saveT=0,dirty=false;function save(){dirty=true;clearTimeout(saveT);saveT=setTimeout(flush,300)}
function flush(){clearTimeout(saveT);if(dirty){store.set(NK,data);dirty=false}}
function h(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
var LES=UNITS.filter(function(u){return u.kind==="lesson"});

var SV='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
var IC={book:SV+'<path d="M5 3h11a3 3 0 0 1 3 3v15H8a3 3 0 0 1-3-3z"/><path d="M9 8h6M9 12h6M9 16h3"/></svg>',
  pc:SV+'<path d="M17 3l4 4L8 20H4v-4z"/><path d="M14.5 5.5l4 4"/><path d="M4 16l4 4"/></svg>',
  pn:SV+'<path d="M7 3h10l-1.5 7.5L12 16l-3.5-5.5z"/><path d="M12 16v5"/><circle cx="12" cy="9" r="1.3"/></svg>',
  hl:SV+'<path d="m9 15 6-9 4 3-7 8H9z"/><path d="M9 15l-2 4h4"/><path d="M14 21h6"/></svg>',
  er:SV+'<path d="m7 21-4-4 10-10 6 6-8 8z"/><path d="M7 21h13"/><path d="m9 11 6 6"/></svg>',
  ln:SV+'<path d="M5 19 19 5"/><circle cx="5" cy="19" r="1.6" fill="currentColor"/><circle cx="19" cy="5" r="1.6" fill="currentColor"/></svg>',
  ar:SV+'<path d="M5 19 19 5M10 5h9v9"/></svg>',
  tx:SV+'<path d="M4 7V5h12v2M10 5v14M7 19h6M15 13h6M18 13v6"/></svg>',
  undo:SV+'<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',
  redo:SV+'<path d="m15 14 5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/></svg>',
  x:SV+'<path d="M6 6l12 12M18 6 6 18"/></svg>',
  ok:SV+'<path d="M20 6 9 17l-5-5"/></svg>',
  plus:SV+'<path d="M12 5v14M5 12h14"/></svg>',
  spk:'<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/></svg>',
  mark:'<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg>'};
function cvar(c){return "var(--"+(CVAR[c]||c)+")"}

/* ---- DOM ---- */
var mpn=document.createElement("aside");mpn.className="mpn";mpn.setAttribute("aria-label",T.t);mpn.hidden=true;
mpn.innerHTML='<div class="mpn-hd"><h2>'+IC.book+'<span>'+h(T.t)+'</span></h2><label class="mpn-pill"><span class="mpn-sr">'+h(T.page)+'</span><select class="mpn-sel"></select></label><span class="mpn-sp"></span>'+
  '<button class="mpn-ib mpn-x" type="button" aria-label="'+h(T.close)+'">'+IC.x+'</button></div>'+
  '<div class="mpn-tools">'+
  '<div class="mpn-row" role="toolbar">'+['pc','pn','hl','er','ln','tx'].map(function(k2){return '<button class="mpn-ib mpn-tool" type="button" data-tool="'+k2+'" aria-label="'+h(T[k2])+'" aria-pressed="false">'+IC[k2]+(k2!=="er"&&k2!=="tx"?'<i class="mpn-tc"></i>':'')+'</button>'}).join('')+
  '<span class="mpn-sp"></span><button class="mpn-ib mpn-undo" type="button" aria-label="'+h(T.undo)+'">'+IC.undo+'</button><button class="mpn-ib mpn-redo" type="button" aria-label="'+h(T.redo)+'">'+IC.redo+'</button></div>'+
  '<div class="mpn-row mpn-colors" role="radiogroup">'+COLORS.map(function(c){return '<button class="mpn-dot" type="button" role="radio" data-c="'+c+'" aria-label="'+h(T.c[c])+'" aria-checked="false"><i style="background:'+cvar(c)+'"></i></button>'}).join('')+'</div>'+
  '<div class="mpn-row mpn-size"><label class="mpn-sl"><span class="mpn-sr">'+h(T.size)+'</span><input type="range" min="0" max="100" step="1" class="mpn-range"></label>'+
  '<span class="mpn-prev" aria-hidden="true"><i></i></span><button class="mpn-ib mpn-arrow" type="button" aria-label="'+h(T.ar)+'" aria-pressed="false">'+IC.ar+'</button></div></div>'+
  '<div class="mpn-scroll"><div class="mpn-words"><h3>'+IC.mark+'<span class="mpn-wh"></span></h3><div class="mpn-chips"></div></div>'+
  '<div class="mpn-page"><canvas class="mpn-cv mpn-cvh"></canvas><canvas class="mpn-cv mpn-cvi"></canvas><i class="mpn-ring" hidden></i></div></div>'+
  '<div class="mpn-foot">'+IC.ok+'<span>'+h(T.saved)+'</span></div>';
var fab=document.createElement("button");fab.type="button";fab.className="mpn-fab";fab.setAttribute("aria-label",T.open);fab.setAttribute("aria-expanded","false");fab.innerHTML=IC.book;
document.body.appendChild(mpn);document.body.appendChild(fab);
function $(s){return mpn.querySelector(s)}
var sel=$(".mpn-sel"),scr=$(".mpn-scroll"),page=$(".mpn-page"),chips=$(".mpn-chips"),ring=$(".mpn-ring"),range=$(".mpn-range"),prev=$(".mpn-prev i");
var cvH=$(".mpn-cvh"),cvI=$(".mpn-cvi"),xH=cvH.getContext("2d"),xI=cvI.getContext("2d");
var cacheH=document.createElement("canvas"),cacheI=document.createElement("canvas"),cH=cacheH.getContext("2d"),cI=cacheI.getContext("2d");
sel.innerHTML='<option value="gen">'+h(T.gen)+'</option>'+LES.map(function(u){return '<option value="'+h(u.id)+'">'+h(T.les(u.n))+'</option>'}).join('');

/* ---- state ---- */
var cur="gen",penSeen=false,redo=[],k=1,cvTop=0,cvHt=0,dpr=1,last=null,act=null;
function tool(){return cfg.tool}
function tcfg(){return cfg[cfg.tool==="tx"?"pn":cfg.tool]}
function lessonOfHash(){var m=/^#\/(?:l|leggi)\/([^\/?]+)/.exec(location.hash||"");if(!m)return null;
  for(var i=0;i<LES.length;i++)if(LES[i].id===m[1])return m[1];return null}
function setPage(id){if(id===cur&&!mpn.hidden&&sel.value===id)return;cur=id;sel.value=id;redo=[];renderWords();renderTexts();layout();syncUndo()}
/* slider position ↔ size: exponential, so small sizes get as much travel as big ones */
function toW(t,v){var r=RANGE[t];return Math.round(r[0]*Math.pow(r[1]/r[0],v/100)*10)/10}
function toV(t,w){var r=RANGE[t];w=Math.max(r[0],Math.min(r[1],w));return Math.round(Math.log(w/r[0])/Math.log(r[1]/r[0])*100)}
function syncTools(){var t=tool(),c=tcfg();
  mpn.querySelectorAll("[data-tool]").forEach(function(b){var on=b.dataset.tool===t;b.setAttribute("aria-pressed",on?"true":"false");
    var i=b.querySelector(".mpn-tc");if(i)i.style.background=cvar(cfg[b.dataset.tool].c)});
  var noC=t==="er"||t==="tx";$(".mpn-colors").classList.toggle("mpn-off",noC);
  mpn.querySelectorAll("[data-c]").forEach(function(b){var on=!noC&&b.dataset.c===c.c;b.setAttribute("aria-checked",on?"true":"false");b.disabled=noC});
  $(".mpn-size").classList.toggle("mpn-off",t==="tx");range.disabled=t==="tx";
  if(t!=="tx")range.value=toV(t,c.w);
  var ab=$(".mpn-arrow");ab.hidden=t!=="ln";ab.setAttribute("aria-pressed",cfg.ln.a?"true":"false");
  var d=Math.max(2,Math.min(40,(t==="tx"?2.6:c.w)*k));
  prev.style.width=(t==="hl"?Math.max(d*1.6,10):d)+"px";prev.style.height=d+"px";prev.style.borderRadius=t==="hl"?"3px":"50%";
  prev.style.background=t==="er"?"transparent":cvar(c.c||"ink");prev.style.opacity=t==="hl"?".5":"1";prev.style.boxShadow=t==="er"?"inset 0 0 0 2px var(--muted)":"none";
  mpn.classList.toggle("mpn-typing",t==="tx")}
function syncUndo(){$(".mpn-undo").disabled=!pg(cur).s.length;$(".mpn-redo").disabled=!redo.length}

/* ---- open / close ---- */
function open(){if(!dirty){load();redo=[]}mpn.hidden=false;document.documentElement.classList.add("mpn-on");fab.setAttribute("aria-expanded","true");
  try{sessionStorage.setItem("milepost-mpn","1")}catch(e){}
  var l=lessonOfHash();cur=null;setPage(l||(sel.value?sel.value:"gen"));requestAnimationFrame(function(){layout();syncTools()})}
function close(){mpn.hidden=true;document.documentElement.classList.remove("mpn-on");fab.setAttribute("aria-expanded","false");
  try{sessionStorage.removeItem("milepost-mpn")}catch(e){}
  var a=document.activeElement;if(a&&a.blur&&mpn.contains(a))a.blur();flush()}
fab.addEventListener("click",open);
$(".mpn-x").addEventListener("click",function(){close();fab.focus()});
sel.addEventListener("change",function(){setPage(sel.value)});
window.addEventListener("hashchange",function(){if(mpn.hidden)return;var l=lessonOfHash();if(l&&l!==cur)setPage(l)});
$(".mpn-tools").addEventListener("click",function(e){var b=e.target.closest("button");if(!b||b.disabled)return;
  if(b.dataset.tool){cfg.tool=b.dataset.tool;save();syncTools()}
  else if(b.dataset.c){tcfg().c=b.dataset.c;save();syncTools()}
  else if(b.classList.contains("mpn-arrow")){cfg.ln.a=cfg.ln.a?0:1;save();syncTools()}
  else if(b.classList.contains("mpn-undo"))doUndo();
  else if(b.classList.contains("mpn-redo"))doRedo()});
range.addEventListener("input",function(){var t=tool();if(t==="tx")return;tcfg().w=toW(t,+range.value);save();syncTools()});

/* ---- words picked from the course tooltip ---- */
var lastSay="",lastSayAt=0;
document.addEventListener("click",function(e){var s=e.target.closest&&e.target.closest("[data-say]");if(s&&!mpn.contains(s)){lastSay=s.getAttribute("data-say")||"";lastSayAt=Date.now()}},true);
var tip=document.querySelector(".tip");
function readTip(){if(!tip||tip.hidden)return;var w=tip.querySelector(".tip-w");if(!w)return;
  var m=tip.querySelector(".tip-m"),r=tip.querySelector(".tip-r");
  var o={w:w.textContent.trim(),l:w.getAttribute("lang")||"",m:m?m.textContent.trim():"",r:r?r.textContent.trim():""};
  o.s=(lastSay&&Date.now()-lastSayAt<1500)?lastSay:o.w;
  if(!o.w)return;if(last&&last.w===o.w&&last.m===o.m)return;last=o;if(!mpn.hidden)renderWords()}
if(tip)new MutationObserver(readTip).observe(tip,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]});
function has(p,w){return p.w.some(function(x){return x.w===w})}
function renderWords(){var p=pg(cur);
  $(".mpn-wh").textContent=T.words+(p.w.length?" · "+p.w.length:"");
  var html=p.w.map(function(x,i){return '<span class="mpn-chip"><button class="mpn-say" type="button" data-i="'+i+'" aria-label="'+h(T.listen)+'">'+IC.spk+'</button>'+
    '<b'+(x.l?' lang="'+h(x.l)+'"':'')+'>'+h(x.w)+'</b>'+(x.r?'<small>'+h(x.r)+'</small>':'')+(x.m?'<span>'+h(x.m)+'</span>':'')+
    '<button class="mpn-del" type="button" data-i="'+i+'" aria-label="'+h(T.del)+'">'+IC.x+'</button></span>'}).join('');
  if(last&&!has(p,last.w))html+='<button class="mpn-sug" type="button">'+IC.plus+'<span class="mpn-sr">'+h(T.add)+'</span><b'+(last.l?' lang="'+h(last.l)+'"':'')+'>'+h(last.w)+'</b>'+(last.m?'<span>'+h(last.m)+'</span>':'')+'</button>';
  else if(!p.w.length)html+='<p class="mpn-empty">'+h(T.empty)+'</p>';
  chips.innerHTML=html;layout()}
chips.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var p=pg(cur);
  if(b.classList.contains("mpn-sug")&&last){if(!has(p,last.w))p.w.push({w:last.w,l:last.l,m:last.m,r:last.r,s:last.s});save();renderWords()}
  else if(b.classList.contains("mpn-say")){var x=p.w[+b.dataset.i];if(x)try{speak(x.s||x.w)}catch(err){}}
  else if(b.classList.contains("mpn-del")){p.w.splice(+b.dataset.i,1);save();renderWords()}});

/* ---- typed notes ---- */
function renderTexts(){page.querySelectorAll(".mpn-tx").forEach(function(n){n.remove()});pg(cur).t.forEach(addTextEl)}
function addTextEl(o){var d=document.createElement("div");d.className="mpn-tx";d.contentEditable="true";d.setAttribute("role","textbox");d.setAttribute("aria-multiline","true");
  d.textContent=o.x||"";d.style.top=(o.y*k)+"px";d._o=o;page.appendChild(d);return d}
page.addEventListener("input",function(e){var d=e.target.closest(".mpn-tx");if(!d)return;d._o.x=d.innerText.replace(/\n$/,"");save()});
page.addEventListener("focusout",function(e){var d=e.target.closest&&e.target.closest(".mpn-tx");if(!d)return;
  if(!d.innerText.trim()){var a=pg(cur).t,i=a.indexOf(d._o);if(i>=0)a.splice(i,1);d.remove();save();layout()}});

/* ---- page geometry ---- */
var cssCache={},cssTheme="";
function css(c){var n=CVAR[c]||c;return cssCache[n]||(cssCache[n]=getComputedStyle(document.documentElement).getPropertyValue("--"+n).trim()||"#888")}
function themeKey(){return (document.documentElement.getAttribute("data-theme")||"")+(matchMedia("(prefers-color-scheme: dark)").matches?"d":"l")}
function bounds(s){var a=1e9,b=1e9,c=-1e9,d=-1e9,m=(s.w||3)/2+2;for(var i=0;i<s.p.length;i+=3){var x=s.p[i],y=s.p[i+1];if(x<a)a=x;if(x>c)c=x;if(y<b)b=y;if(y>d)d=y}
  if(s.t==="ln"&&s.a)m+=Math.max(10,s.w*4);s.b=[a-m,b-m,c+m,d+m]}
function pageH(){var p=pg(cur),m=0;p.s.forEach(function(s){if(s.t!=="er"&&s.b&&s.b[3]>m)m=s.b[3]});
  p.t.forEach(function(t){if(t.y+LINE*2>m)m=t.y+LINE*2});return m}
function layout(){if(mpn.hidden)return;var w=page.clientWidth;if(!w)return;k=w/LW;
  page.style.setProperty("--mpnl",(LINE*k)+"px");
  var vh=scr.clientHeight,need=Math.max(vh-LINE*k,(pageH()+LINE*8)*k);
  page.style.height=Math.ceil(need/(LINE*k))*(LINE*k)+"px";
  page.querySelectorAll(".mpn-tx").forEach(function(d){d.style.top=(d._o.y*k)+"px"});
  dpr=Math.min(window.devicePixelRatio||1,2);cvHt=Math.min(vh,page.clientHeight);
  var W=Math.round(w*dpr),H=Math.round(cvHt*dpr);
  [cvH,cvI,cacheH,cacheI].forEach(function(c){if(c.width!==W||c.height!==H){c.width=W;c.height=H}});
  [cvH,cvI].forEach(function(c){c.style.width=w+"px";c.style.height=cvHt+"px"});
  place()}
function place(){var t=Math.max(0,Math.min(scr.scrollTop-page.offsetTop,page.clientHeight-cvHt));cvTop=t;cvH.style.top=cvI.style.top=t+"px";renderCache();frame()}
var rafS=0;scr.addEventListener("scroll",function(){if(!rafS)rafS=requestAnimationFrame(function(){rafS=0;place()})},{passive:true});
window.addEventListener("resize",function(){if(!mpn.hidden)requestAnimationFrame(layout)});

/* ---- drawing ---- */
var noise=null;
function grain(){if(noise)return noise;noise=document.createElement("canvas");noise.width=noise.height=64;var g=noise.getContext("2d"),im=g.createImageData(64,64);
  for(var i=0;i<im.data.length;i+=4){var r=Math.random();im.data[i+3]=r<.5?255:r<.8?150:40}g.putImageData(im,0,0);return noise}
var pats={};
function pencilPattern(c){var col=css(c);if(pats[col])return pats[col];var t=document.createElement("canvas");t.width=t.height=64;var g=t.getContext("2d");
  g.fillStyle=col;g.fillRect(0,0,64,64);g.globalCompositeOperation="destination-in";g.drawImage(grain(),0,0);return pats[col]=xI.createPattern(t,"repeat")}
function mid(p,i,j){return [(p[3*i]+p[3*j])/2*k,(p[3*i+1]+p[3*j+1])/2*k]}
/* pen and pencil: one quadratic piece per point, width from the Pencil pressure */
function varStroke(x,s,fw){var p=s.p,n=p.length/3;x.lineCap="round";x.lineJoin="round";
  if(n===1){x.beginPath();x.arc(p[0]*k,p[1]*k,Math.max(.5,s.w*k*fw(p[2])/2),0,7);x.fill();return}
  if(n===2){x.lineWidth=s.w*k*fw((p[2]+p[5])/2);x.beginPath();x.moveTo(p[0]*k,p[1]*k);x.lineTo(p[3]*k,p[4]*k);x.stroke();return}
  var a=[p[0]*k,p[1]*k];
  for(var i=1;i<n-1;i++){var b=mid(p,i,i+1);x.lineWidth=s.w*k*fw(p[3*i+2]);x.beginPath();x.moveTo(a[0],a[1]);x.quadraticCurveTo(p[3*i]*k,p[3*i+1]*k,b[0],b[1]);x.stroke();a=b}
  x.lineWidth=s.w*k*fw(p[3*n-1]);x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(p[3*n-3]*k,p[3*n-2]*k);x.stroke()}
function smoothPath(x,s){var p=s.p,n=p.length/3;x.beginPath();x.moveTo(p[0]*k,p[1]*k);
  if(n===1){x.lineTo(p[0]*k+.01,p[1]*k);return}
  for(var i=1;i<n-1;i++){var b=mid(p,i,i+1);x.quadraticCurveTo(p[3*i]*k,p[3*i+1]*k,b[0],b[1])}
  x.lineTo(p[3*n-3]*k,p[3*n-2]*k)}
function fwPen(pr){return .45+pr*1.1}
function fwPencil(pr){return .55+pr*.9}
function draw(x,s,layer){x.globalCompositeOperation="source-over";x.globalAlpha=1;
  if(s.t==="er"){x.globalCompositeOperation="destination-out";x.strokeStyle="#000";x.lineWidth=s.w*k;x.lineCap="round";x.lineJoin="round";smoothPath(x,s);x.stroke();x.globalCompositeOperation="source-over";return}
  if(s.t==="hl"){if(layer!=="h")return;x.strokeStyle=css(s.c);x.lineWidth=s.w*k;x.lineCap="butt";x.lineJoin="round";smoothPath(x,s);x.stroke();return}
  if(layer!=="i")return;
  if(s.t==="pn"){x.strokeStyle=x.fillStyle=css(s.c);varStroke(x,s,fwPen);return}
  if(s.t==="pc"){var pt2=pencilPattern(s.c);x.strokeStyle=x.fillStyle=pt2;x.globalAlpha=.92;varStroke(x,s,fwPencil);x.globalAlpha=1;return}
  if(s.t==="ln"){var p=s.p,n=p.length/3,x0=p[0]*k,y0=p[1]*k,x1=p[3*n-3]*k,y1=p[3*n-2]*k;x.strokeStyle=css(s.c);x.lineWidth=s.w*k;x.lineCap="round";x.lineJoin="round";
    x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);
    if(s.a&&(x1-x0)*(x1-x0)+(y1-y0)*(y1-y0)>4){var ang=Math.atan2(y1-y0,x1-x0),L=Math.max(10,s.w*4)*k;
      x.moveTo(x1-L*Math.cos(ang-.5),y1-L*Math.sin(ang-.5));x.lineTo(x1,y1);x.lineTo(x1-L*Math.cos(ang+.5),y1-L*Math.sin(ang+.5))}
    x.stroke()}}
function visible(s){var lo=cvTop/k,hi=(cvTop+cvHt)/k;return !s.b||!(s.b[1]>hi||s.b[3]<lo)}
function prep(x){x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation="source-over";x.clearRect(0,0,x.canvas.width,x.canvas.height);x.setTransform(dpr,0,0,dpr,0,-cvTop*dpr)}
function renderCache(){var tk=themeKey();if(tk!==cssTheme){cssTheme=tk;cssCache={};pats={}}
  prep(cH);prep(cI);pg(cur).s.forEach(function(s){if(!visible(s))return;if(s.t!=="pn"&&s.t!=="pc"&&s.t!=="ln")draw(cH,s,"h");if(s.t!=="hl")draw(cI,s,"i")})}
function frame(){[[xH,cacheH,"h"],[xI,cacheI,"i"]].forEach(function(a){var x=a[0];x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation="source-over";x.clearRect(0,0,x.canvas.width,x.canvas.height);x.drawImage(a[1],0,0);
    if(act&&act.s){x.setTransform(dpr,0,0,dpr,0,-cvTop*dpr);draw(x,act.s,a[2])}})}

/* ---- input: the Pencil always draws; a finger draws until a Pencil has been used, then it scrolls ---- */
function pt(e){var r=page.getBoundingClientRect(),pr=e.pointerType==="pen"?(e.pressure||.5):.5;
  return [Math.round((e.clientX-r.left)/k*10)/10,Math.round((e.clientY-r.top)/k*10)/10,Math.round(pr*100)/100]}
var touches={},pan=null;
cvI.addEventListener("touchstart",function(e){var sty=false;for(var i=0;i<e.touches.length;i++)if(e.touches[i].touchType==="stylus")sty=true;
  if(sty||(!penSeen&&tool()!=="tx"&&e.touches.length===1)||pan)e.preventDefault()},{passive:false});
cvI.addEventListener("touchmove",function(e){if(act||pan)e.preventDefault()},{passive:false});
function showRing(e){if(tool()!=="er"){ring.hidden=true;return}var r=page.getBoundingClientRect(),d=cfg.er.w*k;
  ring.hidden=false;ring.style.width=ring.style.height=d+"px";ring.style.transform="translate("+(e.clientX-r.left-d/2)+"px,"+(e.clientY-r.top-d/2)+"px)"}
cvI.addEventListener("pointerdown",function(e){
  if(e.pointerType==="pen")penSeen=true;
  if(e.pointerType==="touch"){touches[e.pointerId]=e.clientY;
    if(penSeen&&!act)return;
    if(Object.keys(touches).length>=2){act=null;frame();ring.hidden=true;pan={y:avgY()};return}}
  var t=tool();
  if(t==="tx"){act={tx:true,x:e.clientX,y:e.clientY,id:e.pointerId};return}
  try{cvI.setPointerCapture(e.pointerId)}catch(err){}
  var q=pt(e),c=cfg[t],s={t:t,w:c.w,p:q.slice()};if(t!=="er")s.c=c.c;if(t==="ln"){s.a=cfg.ln.a;s.p=q.concat(q)}
  act={s:s,id:e.pointerId};showRing(e);frame()});
function avgY(){var ks=Object.keys(touches),t=0;ks.forEach(function(i){t+=touches[i]});return t/ks.length}
var rafD=0;
cvI.addEventListener("pointermove",function(e){
  if(e.pointerType==="touch"&&touches[e.pointerId]!=null){touches[e.pointerId]=e.clientY;if(pan){var y=avgY();scr.scrollTop-=y-pan.y;pan.y=y;return}}
  if(!act||act.id!==e.pointerId||act.tx){if(e.pointerType!=="touch"&&!act)showRing(e);return}
  showRing(e);
  var s=act.s,evs=e.getCoalescedEvents?e.getCoalescedEvents():[e];if(!evs.length)evs=[e];
  if(s.t==="ln"){var q0=pt(e);s.p.splice(3,3,q0[0],q0[1],q0[2])}
  else evs.forEach(function(ev){var q=pt(ev),p=s.p,lx=p[p.length-3],ly=p[p.length-2];if((q[0]-lx)*(q[0]-lx)+(q[1]-ly)*(q[1]-ly)>=.25)p.push(q[0],q[1],q[2])});
  if(!rafD)rafD=requestAnimationFrame(function(){rafD=0;frame()})});
cvI.addEventListener("pointerleave",function(e){if(!act)ring.hidden=true});
/* a highlighter stroke that is nearly straight becomes straight, like a ruler */
function straighten(s){var p=s.p,n=p.length/3;if(n<3)return;var x0=p[0],y0=p[1],x1=p[3*n-3],y1=p[3*n-2],L=Math.hypot(x1-x0,y1-y0);if(L<24)return;
  var mx=0;for(var i=0;i<n;i++){var d=Math.abs((x1-x0)*(y0-p[3*i+1])-(x0-p[3*i])*(y1-y0))/L;if(d>mx)mx=d}
  if(mx<Math.max(3,L*.06))s.p=[x0,y0,p[2],x1,y1,p[3*n-1]]}
function end(e){
  if(e.pointerType==="touch"){delete touches[e.pointerId];if(pan){if(!Object.keys(touches).length)pan=null;return}}
  if(!act||act.id!==e.pointerId)return;var a=act;act=null;if(e.pointerType==="touch")ring.hidden=true;
  if(a.tx){if(e.type==="pointerup"&&Math.abs(e.clientX-a.x)<10&&Math.abs(e.clientY-a.y)<10){var y=Math.max(0,Math.floor(pt(e)[1]/LINE)*LINE+4);
      var o={y:y,x:""};pg(cur).t.push(o);var d=addTextEl(o);layout();d.focus()}return}
  if(e.type==="pointercancel"){frame();return}
  var s=a.s;if(s.t==="hl")straighten(s);bounds(s);pg(cur).s.push(s);redo=[];save();syncUndo();layout()}
cvI.addEventListener("pointerup",end);cvI.addEventListener("pointercancel",end);
function doUndo(){var s=pg(cur).s;if(!s.length)return;redo.push(s.pop());save();syncUndo();layout()}
function doRedo(){if(!redo.length)return;pg(cur).s.push(redo.pop());save();syncUndo();layout()}
window.addEventListener("pagehide",flush);
document.addEventListener("visibilitychange",function(){if(document.hidden)flush()});
matchMedia("(prefers-color-scheme: dark)").addEventListener&&matchMedia("(prefers-color-scheme: dark)").addEventListener("change",function(){if(!mpn.hidden){renderCache();frame();syncTools()}});
new MutationObserver(function(){if(!mpn.hidden){renderCache();frame()}}).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});

/* reopen after a reload in the same session */
var was=false;try{was=sessionStorage.getItem("milepost-mpn")==="1"}catch(e){}
if(was)open();
window.MPNOTES={open:open,close:close};
})();
