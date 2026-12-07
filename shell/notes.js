/* ---------- Notes ("appunti"), only on iPad ----------
   A notebook docked beside the course, like iPadOS Split View: the course keeps working on the left while the learner
   writes on the right. One page per lesson (plus a general one): handwriting (Apple Pencil, or a finger until a
   Pencil is used), highlighter, stroke eraser, typed notes, and the words picked from the course tooltip.
   Data in <storageKey>-notes; strokes are stored in a 400-unit-wide space, so the page scales with the panel. */
(function(){
"use strict";
var ua=navigator.userAgent||"";
var IPAD=/iPad/.test(ua)||(/Macintosh/.test(ua)&&(navigator.maxTouchPoints||0)>1)||/[?&]ipad=1\b/.test(location.search);
if(!IPAD||!window.MPPlan||!window.CATALOG||typeof KEY==="undefined"||typeof UNITS==="undefined")return;
var CC=null;CATALOG.courses.forEach(function(c){if(c.storageKey===KEY)CC=c});if(!CC)return;
var T={
it:{t:"Appunti",gen:"Generale",les:function(n){return "Lezione "+n},pen:"Penna",hl:"Evidenziatore",er:"Gomma",tx:"Testo",undo:"Annulla",close:"Chiudi",open:"Apri gli appunti",
  words:"Parole",empty:"Tocca una parola del corso: la ritrovi qui, pronta da aggiungere.",add:"Aggiungi agli appunti",del:"Togli",saved:"Salvato",page:"Pagina",listen:"Ascolta",c:{ink:"Nero",blue:"Blu",red:"Rosso"}},
zh:{t:"笔记",gen:"综合",les:function(n){return "第"+n+"课"},pen:"笔",hl:"荧光笔",er:"橡皮",tx:"文字",undo:"撤销",close:"关闭",open:"打开笔记",
  words:"生词",empty:"点一下课里的单词，它会出现在这里，可以加进笔记。",add:"加到笔记",del:"删除",saved:"已保存",page:"页面",listen:"听",c:{ink:"黑色",blue:"蓝色",red:"红色"}},
es:{t:"Apuntes",gen:"General",les:function(n){return "Lección "+n},pen:"Bolígrafo",hl:"Rotulador",er:"Borrador",tx:"Texto",undo:"Deshacer",close:"Cerrar",open:"Abrir los apuntes",
  words:"Palabras",empty:"Toca una palabra del curso: aparece aquí, lista para añadir.",add:"Añadir a los apuntes",del:"Quitar",saved:"Guardado",page:"Página",listen:"Escuchar",c:{ink:"Negro",blue:"Azul",red:"Rojo"}},
hi:{t:"नोट्स",gen:"सामान्य",les:function(n){return "पाठ "+n},pen:"पेन",hl:"हाइलाइटर",er:"रबर",tx:"टेक्स्ट",undo:"पूर्ववत करें",close:"बंद करें",open:"नोट्स खोलें",
  words:"शब्द",empty:"कोर्स के किसी शब्द को छुएँ: वह यहाँ दिखेगा, जोड़ने के लिए तैयार।",add:"नोट्स में जोड़ें",del:"हटाएँ",saved:"सहेजा गया",page:"पेज",listen:"सुनें",c:{ink:"काला",blue:"नीला",red:"लाल"}},
tl:{t:"Mga tala",gen:"Pangkalahatan",les:function(n){return "Aralin "+n},pen:"Panulat",hl:"Highlighter",er:"Pambura",tx:"Teksto",undo:"I-undo",close:"Isara",open:"Buksan ang mga tala",
  words:"Mga salita",empty:"Pindutin ang isang salita sa kurso: lalabas ito rito, handang idagdag.",add:"Idagdag sa mga tala",del:"Alisin",saved:"Naka-save",page:"Pahina",listen:"Pakinggan",c:{ink:"Itim",blue:"Asul",red:"Pula"}}
}[CC.speak]||null;
if(!T)return;
var store=MPPlan.store,NK=KEY+"-notes",LW=400,LINE=40;
var data=store.get(NK);if(!data||typeof data!=="object"||!data.p)data={p:{}};
function pg(id){var p=data.p[id];if(!p)p=data.p[id]={s:[],t:[],w:[]};p.s=p.s||[];p.t=p.t||[];p.w=p.w||[];return p}
var saveT=0;function save(){clearTimeout(saveT);saveT=setTimeout(function(){store.set(NK,data)},300)}
function h(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
var LES=UNITS.filter(function(u){return u.kind==="lesson"});

var SV='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
var IC={book:SV+'<path d="M5 3h11a3 3 0 0 1 3 3v15H8a3 3 0 0 1-3-3z"/><path d="M9 8h6M9 12h6M9 16h3"/></svg>',
  pen:SV+'<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="m14 7 3 3"/></svg>',
  hl:SV+'<path d="m9 15 6-6 3 3-6 6H9z"/><path d="M4 20h7"/></svg>',
  er:SV+'<path d="m7 21-4-4 10-10 6 6-8 8z"/><path d="M7 21h13"/></svg>',
  tx:SV+'<path d="M4 7V5h12v2M10 5v14M7 19h6M15 13h6M18 13v6"/></svg>',
  undo:SV+'<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',
  x:SV+'<path d="M6 6l12 12M18 6 6 18"/></svg>',
  ok:SV+'<path d="M20 6 9 17l-5-5"/></svg>',
  plus:SV+'<path d="M12 5v14M5 12h14"/></svg>',
  spk:'<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/></svg>',
  mark:'<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg>'};

/* ---- DOM ---- */
var mpn=document.createElement("aside");mpn.className="mpn";mpn.setAttribute("aria-label",T.t);mpn.hidden=true;
mpn.innerHTML='<div class="mpn-hd"><h2>'+IC.book+'<span>'+h(T.t)+'</span></h2><label class="mpn-pill"><span class="mpn-sr">'+h(T.page)+'</span><select class="mpn-sel"></select></label><span class="mpn-sp"></span>'+
  '<button class="mpn-ib mpn-x" type="button" aria-label="'+h(T.close)+'">'+IC.x+'</button></div>'+
  '<div class="mpn-tools" role="toolbar">'+
  ['pen','hl','er','tx'].map(function(k){return '<button class="mpn-ib" type="button" data-tool="'+k+'" aria-label="'+h(T[k])+'" aria-pressed="false">'+IC[k]+'</button>'}).join('')+
  '<span class="mpn-sep"></span>'+['ink','blue','red'].map(function(c){return '<button class="mpn-dot" type="button" data-c="'+c+'" aria-label="'+h(T.c[c])+'" aria-pressed="false"><i style="background:var(--'+c+')"></i></button>'}).join('')+
  '<span class="mpn-sp"></span><button class="mpn-ib mpn-undo" type="button" aria-label="'+h(T.undo)+'">'+IC.undo+'</button></div>'+
  '<div class="mpn-scroll"><div class="mpn-words"><h3>'+IC.mark+'<span class="mpn-wh"></span></h3><div class="mpn-chips"></div></div>'+
  '<div class="mpn-page"><canvas class="mpn-cv"></canvas></div></div>'+
  '<div class="mpn-foot">'+IC.ok+'<span>'+h(T.saved)+'</span></div>';
var fab=document.createElement("button");fab.type="button";fab.className="mpn-fab";fab.setAttribute("aria-label",T.open);fab.setAttribute("aria-expanded","false");fab.innerHTML=IC.book;
document.body.appendChild(mpn);document.body.appendChild(fab);
function $(s){return mpn.querySelector(s)}
var sel=$(".mpn-sel"),scr=$(".mpn-scroll"),page=$(".mpn-page"),cv=$(".mpn-cv"),ctx=cv.getContext("2d"),chips=$(".mpn-chips");
sel.innerHTML='<option value="gen">'+h(T.gen)+'</option>'+LES.map(function(u){return '<option value="'+h(u.id)+'">'+h(T.les(u.n))+'</option>'}).join('');

/* ---- state ---- */
var cur="gen",tool="pen",color="ink",penSeen=false,undo=[],k=1,cvTop=0,cvH=0,dpr=1,last=null;
function lessonOfHash(){var m=/^#\/(?:l|leggi)\/([^\/?]+)/.exec(location.hash||"");if(!m)return null;
  for(var i=0;i<LES.length;i++)if(LES[i].id===m[1])return m[1];return null}
function setPage(id){if(id===cur&&!mpn.hidden&&sel.value===id)return;cur=id;sel.value=id;undo=[];renderWords();renderTexts();layout()}
function setTool(t){tool=t;mpn.querySelectorAll("[data-tool]").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.tool===t?"true":"false")});
  mpn.classList.toggle("mpn-typing",t==="tx")}
function setColor(c){color=c;mpn.querySelectorAll("[data-c]").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.c===c?"true":"false")});if(tool==="er"||tool==="hl")setTool("pen")}

/* ---- open / close ---- */
function open(){mpn.hidden=false;document.documentElement.classList.add("mpn-on");fab.setAttribute("aria-expanded","true");
  try{sessionStorage.setItem("milepost-mpn","1")}catch(e){}
  var l=lessonOfHash();cur=null;setPage(l||(sel.value&&sel.value!==""?sel.value:"gen"));requestAnimationFrame(layout)}
function close(){mpn.hidden=true;document.documentElement.classList.remove("mpn-on");fab.setAttribute("aria-expanded","false");
  try{sessionStorage.removeItem("milepost-mpn")}catch(e){}
  var a=document.activeElement;if(a&&a.blur&&mpn.contains(a))a.blur();store.set(NK,data)}
fab.addEventListener("click",open);
$(".mpn-x").addEventListener("click",function(){close();fab.focus()});
sel.addEventListener("change",function(){setPage(sel.value)});
window.addEventListener("hashchange",function(){if(mpn.hidden)return;var l=lessonOfHash();if(l&&l!==cur)setPage(l)});
mpn.querySelector(".mpn-tools").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;
  if(b.dataset.tool)setTool(b.dataset.tool);else if(b.dataset.c)setColor(b.dataset.c);else if(b.classList.contains("mpn-undo"))doUndo()});
setTool("pen");setColor("ink");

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

/* ---- page geometry and drawing ---- */
function css(n){return getComputedStyle(document.documentElement).getPropertyValue("--"+n).trim()||"#888"}
function pageH(){var p=pg(cur),m=0;p.s.forEach(function(s){for(var i=1;i<s.p.length;i+=2)if(s.p[i]>m)m=s.p[i]});
  p.t.forEach(function(t){if(t.y+LINE*2>m)m=t.y+LINE*2});return m}
function layout(){if(mpn.hidden)return;var w=page.clientWidth;if(!w)return;k=w/LW;
  page.style.setProperty("--mpnl",(LINE*k)+"px");
  var vh=scr.clientHeight,need=Math.max(vh-LINE*k,(pageH()+LINE*8)*k);
  page.style.height=Math.ceil(need/(LINE*k))*(LINE*k)+"px";
  page.querySelectorAll(".mpn-tx").forEach(function(d){d.style.top=(d._o.y*k)+"px"});
  dpr=Math.min(window.devicePixelRatio||1,2);cvH=Math.min(vh,page.clientHeight);
  if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(cvH*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(cvH*dpr);cv.style.width=w+"px";cv.style.height=cvH+"px"}
  place()}
function place(){var t=Math.max(0,Math.min(scr.scrollTop-page.offsetTop,page.clientHeight-cvH));cvTop=t;cv.style.top=t+"px";redraw()}
var rafS=0;scr.addEventListener("scroll",function(){if(!rafS)rafS=requestAnimationFrame(function(){rafS=0;place()})},{passive:true});
window.addEventListener("resize",function(){if(!mpn.hidden)requestAnimationFrame(layout)});
function styleFor(s){ctx.lineCap="round";ctx.lineJoin="round";
  if(s.h){ctx.globalAlpha=.42;ctx.strokeStyle=css("yellow");ctx.lineWidth=16*k}else{ctx.globalAlpha=1;ctx.strokeStyle=css(s.c||"ink");ctx.lineWidth=2.6*k}}
function path(s){var p=s.p,n=p.length/2;ctx.beginPath();
  if(n===1){ctx.moveTo(p[0]*k,p[1]*k);ctx.lineTo(p[0]*k+.01,p[1]*k);return}
  ctx.moveTo(p[0]*k,p[1]*k);
  for(var i=1;i<n-1;i++){var x=p[2*i]*k,y=p[2*i+1]*k,nx=p[2*i+2]*k,ny=p[2*i+3]*k;ctx.quadraticCurveTo(x,y,(x+nx)/2,(y+ny)/2)}
  ctx.lineTo(p[2*n-2]*k,p[2*n-1]*k)}
function redraw(){ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);ctx.setTransform(dpr,0,0,dpr,0,-cvTop*dpr);
  var s=pg(cur).s,lo=cvTop/k-20,hi=(cvTop+cvH)/k+20;
  [true,false].forEach(function(hl){s.forEach(function(st){if(!!st.h!==hl||st.b&&(st.b[1]>hi||st.b[3]<lo))return;styleFor(st);path(st);ctx.stroke()})});
  ctx.globalAlpha=1}
function bounds(s){var a=1e9,b=1e9,c=-1e9,d=-1e9;for(var i=0;i<s.p.length;i+=2){var x=s.p[i],y=s.p[i+1];if(x<a)a=x;if(x>c)c=x;if(y<b)b=y;if(y>d)d=y}s.b=[a,b,c,d]}
Object.keys(data.p).forEach(function(id){(data.p[id].s||[]).forEach(bounds)});

/* ---- input: the Pencil always draws; a finger draws until a Pencil has been used, then it scrolls ---- */
function pt(e){var r=page.getBoundingClientRect();return [Math.round((e.clientX-r.left)/k*10)/10,Math.round((e.clientY-r.top)/k*10)/10]}
var act=null,touches={},pan=null;
cv.addEventListener("touchstart",function(e){var sty=false;for(var i=0;i<e.touches.length;i++)if(e.touches[i].touchType==="stylus")sty=true;
  if(sty||(!penSeen&&tool!=="tx"&&e.touches.length===1)||pan)e.preventDefault()},{passive:false});
cv.addEventListener("touchmove",function(e){if(act||pan)e.preventDefault()},{passive:false});
function eraseAt(q){var s=pg(cur).s,r=act.gone,hit=false;
  for(var i=s.length-1;i>=0;i--){var st=s[i],R=st.h?10:7;if(st.b&&(q[0]<st.b[0]-R||q[0]>st.b[2]+R||q[1]<st.b[1]-R||q[1]>st.b[3]+R))continue;
    for(var j=0;j<st.p.length;j+=2){var dx=st.p[j]-q[0],dy=st.p[j+1]-q[1];if(dx*dx+dy*dy<R*R){r.push([i,st]);s.splice(i,1);hit=true;break}}}
  if(hit)redraw()}
cv.addEventListener("pointerdown",function(e){
  if(e.pointerType==="pen")penSeen=true;
  if(e.pointerType==="touch"){touches[e.pointerId]=e.clientY;var ids=Object.keys(touches);
    if(penSeen&&!act)return;
    if(ids.length>=2){if(act&&act.s){var a=pg(cur).s,i=a.indexOf(act.s);if(i>=0)a.splice(i,1);redraw()}act=null;pan={y:avgY()};return}}
  if(tool==="tx"){act={tx:true,x:e.clientX,y:e.clientY,id:e.pointerId};return}
  try{cv.setPointerCapture(e.pointerId)}catch(err){}
  var q=pt(e);
  if(tool==="er"){act={er:true,gone:[],id:e.pointerId};eraseAt(q);return}
  var s={c:color,p:[q[0],q[1]]};if(tool==="hl"){s.h=1;delete s.c}
  pg(cur).s.push(s);act={s:s,id:e.pointerId};redraw()});
function avgY(){var ks=Object.keys(touches),t=0;ks.forEach(function(i){t+=touches[i]});return t/ks.length}
var rafD=0;
cv.addEventListener("pointermove",function(e){
  if(e.pointerType==="touch"&&touches[e.pointerId]!=null){touches[e.pointerId]=e.clientY;if(pan){var y=avgY();scr.scrollTop-=y-pan.y;pan.y=y;return}}
  if(!act||act.id!==e.pointerId||act.tx)return;
  var evs=e.getCoalescedEvents?e.getCoalescedEvents():[e];if(!evs.length)evs=[e];
  evs.forEach(function(ev){var q=pt(ev);if(act.er){eraseAt(q);return}var p=act.s.p,lx=p[p.length-2],ly=p[p.length-1];
    if((q[0]-lx)*(q[0]-lx)+(q[1]-ly)*(q[1]-ly)>=.36)p.push(q[0],q[1])});
  if(act.s&&!rafD)rafD=requestAnimationFrame(function(){rafD=0;redraw()})});
function end(e){
  if(e.pointerType==="touch"){delete touches[e.pointerId];if(pan){if(!Object.keys(touches).length)pan=null;return}}
  if(!act||act.id!==e.pointerId)return;var a=act;act=null;
  if(a.tx){if(e.type==="pointerup"&&Math.abs(e.clientX-a.x)<10&&Math.abs(e.clientY-a.y)<10){var y=Math.max(0,Math.floor(pt(e)[1]/LINE)*LINE+4);
      var o={y:y,x:""};pg(cur).t.push(o);var d=addTextEl(o);layout();d.focus()}return}
  if(a.er){if(a.gone.length){undo.push({er:a.gone});save();layout()}return}
  bounds(a.s);undo.push({add:a.s});save();layout()}
cv.addEventListener("pointerup",end);cv.addEventListener("pointercancel",end);
function doUndo(){var u=undo.pop();if(!u)return;var s=pg(cur).s;
  if(u.add){var i=s.indexOf(u.add);if(i>=0)s.splice(i,1)}
  else if(u.er){for(var j=u.er.length-1;j>=0;j--)s.splice(Math.min(u.er[j][0],s.length),0,u.er[j][1])}
  save();layout()}
window.addEventListener("pagehide",function(){store.set(NK,data)});
document.addEventListener("visibilitychange",function(){if(document.hidden)store.set(NK,data)});

/* reopen after a reload in the same session */
var was=false;try{was=sessionStorage.getItem("milepost-mpn")==="1"}catch(e){}
if(was)open();
window.MPNOTES={open:open,close:close};
})();
