/* ---------- animated dialogue scene (prototype, opened with ?scena=l8) ----------
   The lesson dialogue acted by two characters: the barista speaks with a male voice (audio/<hash>-m.mp3),
   the customer (Li Wei) with the course voice. Two modes: watch, or play Li Wei (pick her line at her turns). */
var SCN={l8:{title:"在咖啡馆 · Al bar",who:{A:["Marco","咖啡师"],B:["Li Wei","顾客"]},act:{1:["cup","cro"],3:["glass"],5:["coins"]}}};
var SCN_IC={play:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
  pause:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.5"/><rect x="14" y="5" width="4" height="14" rx="1.5"/></svg>',
  again:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 3-6.2"/><path d="M4 4v5h5"/></svg>'};

function sceneSVG(){return '<svg class="scn-art" viewBox="0 0 360 240" role="img" aria-label="咖啡馆：咖啡师 Marco 和顾客 Li Wei">'+
  '<rect width="360" height="240" class="scn-wall"/>'+
  /* shelf with cups and bottles */
  '<rect x="14" y="56" width="160" height="7" rx="3.5" class="scn-wood"/>'+
  '<g class="scn-cupw"><path d="M24 40h16v8q0 8-8 8t-8-8z"/><path d="M50 40h16v8q0 8-8 8t-8-8z"/><path d="M76 40h16v8q0 8-8 8t-8-8z"/></g>'+
  '<rect x="108" y="26" width="12" height="30" rx="5" fill="var(--green)"/><rect x="126" y="20" width="12" height="36" rx="5" fill="var(--yellow)"/><rect x="144" y="30" width="12" height="26" rx="5" fill="var(--red)"/>'+
  /* lamp */
  '<path d="M228 0v24" class="scn-cord"/><path d="M210 40q0-16 18-16t18 16z" fill="var(--yellow)"/><circle cx="228" cy="42" r="5" class="scn-bulb"/>'+
  /* sign */
  '<circle cx="318" cy="30" r="19" fill="var(--blue)"/><path d="M308 26h16v5q0 7-8 7t-8-7z" fill="#fff"/><path d="M324 28h2.5a3 3 0 0 1 0 6H323" fill="none" stroke="#fff" stroke-width="2"/>'+
  '<rect y="206" width="360" height="34" class="scn-floor"/>'+
  /* barista */
  '<g class="scn-ch" data-who="A">'+
    '<rect x="84" y="104" width="16" height="22" class="scn-skin"/>'+
    '<path d="M50 206V152q0-30 42-30t42 30v54z" class="scn-white"/>'+
    '<path d="M68 142h48v64H68z" fill="var(--blue)"/><path d="M68 142l-6-18M116 142l6-18" stroke="var(--blue)" stroke-width="5" stroke-linecap="round"/>'+
    '<path d="M92 128l-11-6v12zM92 128l11-6v12z" fill="var(--red)"/>'+
    '<circle cx="65" cy="90" r="6" class="scn-skin"/><circle cx="119" cy="90" r="6" class="scn-skin"/>'+
    '<circle cx="92" cy="86" r="27" class="scn-skin"/>'+
    '<path d="M65 84q-1-29 27-29t27 29q-6-15-27-15t-27 15z" class="scn-hair"/>'+
    '<g class="scn-eyes"><circle cx="82" cy="88" r="3.3"/><circle cx="102" cy="88" r="3.3"/></g>'+
    '<circle cx="75" cy="98" r="5" class="scn-cheek"/><circle cx="109" cy="98" r="5" class="scn-cheek"/>'+
    '<path d="M81 101q5-6 11-2q6-4 11 2q-5-1-11 1q-6-2-11-1z" class="scn-hair"/>'+
    '<path class="scn-mc" d="M86 106q6 5 12 0"/><ellipse class="scn-mo" cx="92" cy="107" rx="5" ry="4.5"/>'+
  '</g>'+
  /* coffee machine and counter */
  '<rect x="6" y="110" width="38" height="42" rx="9" class="scn-steel"/><rect x="14" y="120" width="22" height="7" rx="3.5" class="scn-dark"/><path d="M22 127v10M28 127v10" class="scn-dark-s"/>'+
  '<rect x="0" y="160" width="232" height="80" fill="var(--red)"/><rect x="0" y="182" width="232" height="6" class="scn-stripe"/>'+
  '<rect x="0" y="152" width="238" height="12" rx="6" class="scn-top"/>'+
  /* props, shown as the order arrives */
  '<g class="scn-prop" data-p="cup"><ellipse cx="146" cy="152" rx="16" ry="3.5" class="scn-white"/><path d="M135 134h22v10q0 8-11 8t-11-8z" class="scn-white"/>'+
    '<path d="M157 137h3a4 4 0 0 1 0 8h-3" fill="none" class="scn-line"/><ellipse cx="146" cy="134" rx="11" ry="2.8" class="scn-foam"/>'+
    '<path class="scn-steam" d="M141 128q-3-5 0-9t0-9M151 128q-3-5 0-9t0-9"/></g>'+
  '<g class="scn-prop" data-p="cro"><path d="M168 151q12-22 26 0q-7-7-13-6q-6-1-13 6z" class="scn-bread"/><path d="M176 143l2 6M181 140v8M186 143l-2 6" class="scn-bread-s"/></g>'+
  '<g class="scn-prop" data-p="glass"><path d="M199 126h15l-2 26h-11z" class="scn-glass"/><path d="M200.4 136h12.2l-1.2 15h-9.8z" fill="var(--blue)" fill-opacity=".35"/></g>'+
  '<g class="scn-prop" data-p="coins"><ellipse cx="225" cy="150" rx="7" ry="2.6" fill="var(--yellow)"/><ellipse cx="225" cy="147" rx="7" ry="2.6" fill="var(--yellow)"/><ellipse cx="225" cy="147" rx="7" ry="2.6" fill="none" class="scn-line"/></g>'+
  /* Li Wei */
  '<g class="scn-ch" data-who="B">'+
    '<path d="M262 102q-2-38 28-38t28 38v50q-14 6-28 0q-14 6-28 0z" class="scn-hair"/>'+
    '<rect x="282" y="118" width="16" height="28" class="scn-skin"/>'+
    '<path d="M246 240v-62q0-36 44-36t44 36v62z" fill="var(--green)"/><path d="M276 142q14 14 28 0" fill="none" class="scn-collar"/>'+
    '<circle cx="290" cy="100" r="26" class="scn-skin"/>'+
    '<path d="M264 98q1-28 26-28t26 28q-8-14-26-14t-26 14z" class="scn-hair"/>'+
    '<circle cx="309" cy="80" r="4.5" fill="var(--yellow)"/>'+
    '<g class="scn-eyes"><circle cx="281" cy="102" r="3.2"/><circle cx="299" cy="102" r="3.2"/></g>'+
    '<circle cx="274" cy="111" r="5" class="scn-cheek"/><circle cx="306" cy="111" r="5" class="scn-cheek"/>'+
    '<path class="scn-mc" d="M285 113q5 5 10 0"/><ellipse class="scn-mo" cx="290" cy="115" rx="4.5" ry="4.2"/>'+
  '</g></svg>'}

/* the barista has his own recordings; anything missing falls back to the course voice */
function scnSay(l,cb){var t=l[1];
  if(l[0]!=="A"||!AUD||USE_DEVICE_VOICE){speak(t,cb,{chain:true,pitch:l[0]==="A"?.8:1.15});return}
  var my=++speakSeq,fell=false;stopAll();
  function back(){if(fell||my!==speakSeq)return;fell=true;speak(t,cb,{chain:true,pitch:.8})}
  try{AUD.onended=function(){if(my===speakSeq)cb()};AUD.onerror=back;AUD.src="audio/"+cyrb53(akey(t)).toString(36)+"-m.mp3";
    var r=prefs.slow?.75:1;AUD.defaultPlaybackRate=r;AUD.playbackRate=r;
    var pr=AUD.play();if(pr&&pr.catch)pr.catch(function(e){if(e&&e.name==="AbortError")return;back()})}catch(e){back()}}

function scenePage(id){var C=SCN[id],L=DLG[id];return {go:"完成",draw:function(box){
  box.innerHTML='<div class="scn"><div class="scn-stage">'+sceneSVG()+'</div>'+
    '<div class="scn-dots" aria-hidden="true">'+L.map(function(l){return '<i data-who="'+l[0]+'"></i>'}).join("")+'</div>'+
    '<div class="scn-bub" aria-live="polite"></div>'+
    '<div class="scn-ctl" hidden><button class="scn-b" type="button" data-a="again" aria-label="再听这一句">'+SCN_IC.again+'</button>'+
    '<button class="scn-b pri" type="button" data-a="play" aria-label="播放">'+SCN_IC.play+'</button>'+
    '<button class="scn-b txt" type="button" data-a="sub" aria-pressed="true">中文</button></div></div>';
  var root=$(".scn",box),bub=$(".scn-bub",box),ctl=$(".scn-ctl",box),dots=$$(".scn-dots i",box),pb=$('[data-a="play"]',box),
    S={i:0,mode:"watch",on:false,sub:true,ok:0,asked:0,miss:false,timer:0};
  function alive(){return box.isConnected}
  function who(w){return '<div class="scn-who"><b>'+esc(C.who[w][0])+'</b> '+esc(C.who[w][1])+'</div>'}
  function talk(w,on){$$(".scn-ch",root).forEach(function(g){g.classList.toggle("talk",on&&g.getAttribute("data-who")===w)})}
  function props(upTo){var on={};for(var k in C.act)if(+k<upTo)C.act[k].forEach(function(p){on[p]=1});
    $$(".scn-prop",root).forEach(function(g){g.classList.toggle("on",!!on[g.getAttribute("data-p")])})}
  function mark(i){dots.forEach(function(d,j){d.className=j<i?"done":j===i?"now":""})}
  function setOn(v){S.on=v;pb.innerHTML=v?SCN_IC.pause:SCN_IC.play;pb.setAttribute("aria-label",v?"暂停":"播放")}
  function line(i){var l=L[i];bub.setAttribute("data-who",l[0]);
    bub.innerHTML=who(l[0])+'<p class="scn-it it-l" lang="it">'+itHTML(l[1])+'</p><p class="scn-zh"'+(S.sub?'':' hidden')+'>'+esc(l[2])+'</p>'}
  function stop(){clearTimeout(S.timer);speakSeq++;stopAll();talk("",false);setOn(false)}
  function play(i){if(!alive())return;clearTimeout(S.timer);S.i=i;mark(i);props(i);
    if(i>=L.length)return end();
    var l=L[i];if(S.mode==="role"&&l[0]==="B"&&!S.answered)return ask(i);
    S.answered=false;setOn(true);line(i);talk(l[0],true);
    scnSay(l,function(){if(!alive())return;talk(l[0],false);props(i+1);S.timer=setTimeout(function(){if(alive()&&S.on)play(i+1)},700)})}
  function ask(i){setOn(false);talk("",false);if(S.last!==i){S.asked++;S.miss=false;S.last=i}bub.setAttribute("data-who","B");
    var others=L.filter(function(l,j){return l[0]==="B"&&j!==i}).map(function(l){return l[1]});
    others.sort(function(){return Math.random()-.5});
    var opts=[L[i][1]].concat(others.slice(0,2)).sort(function(){return Math.random()-.5});
    bub.innerHTML='<div class="scn-who"><b>轮到你了</b> 你是 Li Wei，你说什么？</div>'+
      '<div class="scn-opts">'+opts.map(function(o){return '<button class="scn-opt" type="button" lang="it">'+esc(o)+'</button>'}).join("")+'</div>'+
      '<button class="scn-hint" type="button">提示</button>';
    $(".scn-hint",bub).onclick=function(){this.outerHTML='<p class="scn-zh">'+esc(L[i][2])+'</p>'};
    $$(".scn-opt",bub).forEach(function(b){b.onclick=function(){
      if(b.textContent===L[i][1]){if(!S.miss)S.ok++;b.classList.add("ok");$$(".scn-opt",bub).forEach(function(x){x.disabled=true});
        S.answered=true;S.timer=setTimeout(function(){play(i)},450)}
      else{S.miss=true;b.classList.add("no");b.disabled=true;b.insertAdjacentHTML("afterbegin",'<span class="scn-x" aria-hidden="true">✕</span>')}}})}
  function end(){stop();mark(L.length);ctl.hidden=true;
    bub.removeAttribute("data-who");
    bub.innerHTML='<div class="scn-end"><b>演完了！</b>'+(S.mode==="role"?'<span>一次答对 '+S.ok+' / '+S.asked+'</span>':'')+'</div>'+menu();bind()}
  function menu(){return '<div class="scn-menu"><button class="scn-m" type="button" data-m="watch"><b>'+SCN_IC.play+' 看对话</b><span>听 Marco 和 Li Wei 说话</span></button>'+
    '<button class="scn-m" type="button" data-m="role"><b>你来演 Li Wei</b><span>轮到她说话时，你来选</span></button></div>'}
  function bind(){$$(".scn-m",bub).forEach(function(b){b.onclick=function(){S.mode=b.getAttribute("data-m");S.ok=0;S.asked=0;S.last=-1;S.answered=false;ctl.hidden=false;play(0)}})}
  ctl.onclick=function(e){var b=e.target.closest(".scn-b");if(!b)return;var a=b.getAttribute("data-a");
    if(a==="play"){if(S.on)stop();else play(S.i)}
    else if(a==="again"){stop();var j=S.i;if(S.mode==="role"&&L[j]&&L[j][0]==="B"&&!S.answered&&j>0)j--;play(j)}
    else if(a==="sub"){S.sub=!S.sub;b.setAttribute("aria-pressed",S.sub?"true":"false");$$(".scn-zh",bub).forEach(function(z){z.hidden=!S.sub})}};
  bub.removeAttribute("data-who");bub.innerHTML='<div class="scn-end"><b>'+esc(C.title)+'</b><span>动画对话 · 试用版</span></div>'+menu();bind();mark(-1);props(0)}}}

function openScene(id){if(!SCN[id]||!DLG[id])return;var U=UNITS[uIdx(id)];
  runStage({title:"第 "+U.n+" 课 · 动画对话",color:"red",pages:[scenePage(id)],done:function(){}})}
(function(){var m=location.search.match(/[?&]scena=(l\d+)/);if(!m||!SCN[m[1]])return;
  window.addEventListener("load",function(){setTimeout(function(){openScene(m[1])},350)})})();
