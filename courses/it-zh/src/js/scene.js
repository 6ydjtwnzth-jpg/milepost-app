/* ---------- animated dialogue scenes («动画对话») ----------
   Each lesson dialogue acted by two characters drawn in the app style. Male characters speak with their own
   recordings (audio/<hash>-m.mp3, Kokoro im_nicola), female ones with the course voice. Two modes: watch, or play
   the learner's character (pick her line at each turn). Opened from the lesson (optional step «动画对话»), from
   Strumenti (all scenes) or directly with ?scena=<lesson id>. */
var PEOPLE={
  li:{n:"Li Wei",r:"中国留学生",v:"f",hair:"long",top:"var(--green)",clip:1},
  lin:{n:"Lin",r:"上海女孩",v:"f",hair:"bun",top:"var(--pink)"},
  giulia:{n:"Giulia",r:"意大利朋友",v:"f",hair:"curly",hc:"var(--hair-br)",top:"var(--yellow)"},
  sig:{n:"阿姨",r:"米兰本地人",v:"f",hair:"bun",hc:"var(--hair-gr)",top:"var(--blue)",glasses:1,skin:"var(--skin2)"},
  marco:{n:"Marco",r:"意大利朋友",v:"m",hair:"short",hc:"var(--hair-br)",top:"var(--blue)"},
  gino:{n:"Gino",r:"咖啡师",v:"m",hair:"short",top:"var(--white)",apron:"var(--blue)",bow:1,mus:1},
  paolo:{n:"Paolo Rossi",r:"老师",v:"m",hair:"short",hc:"var(--hair-gr)",top:"var(--red)",glasses:1,beard:1,skin:"var(--skin2)"},
  luca:{n:"Luca",r:"厨师",v:"m",hair:"curly",top:"var(--yellow)"},
  tur:{n:"游客",r:"在找火车站",v:"m",hair:"cap",cap:"var(--red)",top:"var(--yellow)"},
  beppe:{n:"Beppe",r:"卖水果的",v:"m",hair:"cap",cap:"var(--green)",top:"var(--red)",apron:"var(--green)",mus:1,skin:"var(--skin2)"},
  com:{n:"店员",r:"服装店",v:"m",hair:"short",top:"var(--pink)"},
  far:{n:"药剂师",r:"药店",v:"m",hair:"short",hc:"var(--hair-gr)",coat:1,glasses:1}
};
/* set: background; A (left) and B (right): people; me: the role the learner plays; act: props shown after line i */
var SCN={
  l1:{set:"bar",A:"gino",B:"li",act:{3:["cup"]}},
  l2:{set:"class",A:"marco",B:"li"},
  l3:{set:"class",A:"paolo",B:"li"},
  l4:{set:"room",A:"marco",B:"li"},
  l5:{set:"room",A:"marco",B:"li"},
  l6:{set:"street",A:"marco",B:"li"},
  l7:{set:"park",A:"luca",B:"li"},
  l8:{set:"bar",A:"gino",B:"li",act:{1:["cup","cro"],3:["glass"],5:["coins"]}},
  l9:{set:"street",A:"marco",B:"lin"},
  l10:{set:"park",A:"marco",B:"li"},
  l11:{set:"park",A:"marco",B:"li"},
  l12:{set:"street",A:"tur",B:"sig",me:"A"},
  l13:{set:"street",A:"marco",B:"li"},
  l14:{set:"market",A:"beppe",B:"li",act:{5:["bag"]}},
  l15:{set:"park",A:"marco",B:"li"},
  l16:{set:"park",A:"marco",B:"giulia"},
  l17:{set:"room",A:"marco",B:"li"},
  l18:{set:"street",A:"li",B:"marco",me:"A"},
  l19:{set:"park",A:"marco",B:"li"},
  l20:{set:"shop",A:"com",B:"li"},
  l21:{set:"class",A:"marco",B:"li"},
  l22:{set:"pharmacy",A:"far",B:"li",act:{4:["syrup"]}}
};
var SCN_IC={play:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
  pause:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.5"/><rect x="14" y="5" width="4" height="14" rx="1.5"/></svg>',
  again:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 3-6.2"/><path d="M4 4v5h5"/></svg>'};
var SCN_SET={zh:{bar:"咖啡馆",class:"教室",room:"房间",street:"街上",park:"公园",market:"市场",shop:"服装店",pharmacy:"药店"}};

/* one character, centred on x=c (head centre y=96, body down to the bottom edge) */
function scnChar(p,c,w){var H=96,s=p.skin||"var(--skin)",hc=p.hc||"var(--hair)",o='<g class="scn-ch" data-who="'+w+'">';
  function P(d,f){return '<path d="'+d+'" fill="'+f+'"/>'}
  function circ(x,y,r,f){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"/>'}
  if(p.hair==="long")o+=P("M"+(c-28)+" "+(H+2)+"q-2-38 28-38t28 38v52q-14 6-28 0q-14 6-28 0z",hc);
  if(p.hair==="bun")o+=circ(c,H-30,13,hc);
  if(p.hair==="curly")o+=[[-26,4,10],[-25,18,8],[26,4,10],[25,18,8]].map(function(k){return circ(c+k[0],H+k[1],k[2],hc)}).join("");
  o+='<rect x="'+(c-8)+'" y="'+(H+16)+'" width="16" height="32" fill="'+s+'"/>';
  o+=P("M"+(c-44)+" 240v-62q0-36 44-36t44 36v62z",p.coat?"var(--white)":p.top);
  if(p.coat)o+=P("M"+(c-13)+" 142l13 30l13-30z","var(--blue)")+'<path d="M'+c+' 172v68M'+(c-13)+' 142l-6 40M'+(c+13)+' 142l6 40" class="scn-seam"/>';
  else o+='<path d="M'+(c-14)+' 142q14 14 28 0" fill="none" class="scn-collar"/>';
  if(p.apron)o+=P("M"+(c-24)+" 160h48v80h-48z",p.apron)+'<path d="M'+(c-24)+' 160l-6-18M'+(c+24)+' 160l6-18" stroke="'+p.apron+'" stroke-width="5" stroke-linecap="round"/>';
  if(p.bow)o+=P("M"+c+" "+(H+34)+"l-11-6v12zM"+c+" "+(H+34)+"l11-6v12z","var(--red)");
  if(p.hair!=="long")o+=circ(c-27,H+4,6,s)+circ(c+27,H+4,6,s);
  o+=circ(c,H,27,s);
  if(p.hair==="short")o+=P("M"+(c-27)+" "+(H-2)+"q-1-29 27-29t27 29q-6-15-27-15t-27 15z",hc);
  if(p.hair==="long"||p.hair==="bun")o+=P("M"+(c-26)+" "+(H-2)+"q1-28 26-28t26 28q-8-14-26-14t-26 14z",hc);
  if(p.hair==="curly")o+=[[-19,-17,11],[-5,-24,12],[11,-23,12],[22,-12,10],[-26,-6,8]].map(function(k){return circ(c+k[0],H+k[1],k[2],hc)}).join("");
  if(p.hair==="cap")o+=P("M"+(c-27)+" "+(H-6)+"h7v12h-7z",hc)+P("M"+(c-27)+" "+(H-4)+"q0-28 27-28t27 28z",p.cap)+P("M"+(c+4)+" "+(H-9)+"h30a4 4 0 0 1 0 8h-30z",p.cap);
  if(p.clip)o+=circ(c+19,H-20,4.5,"var(--yellow)");
  if(p.beard)o+=P("M"+(c-25)+" "+(H+6)+"q0 30 25 30t25-30q-8 13-25 13t-25-13z",hc);
  o+='<g class="scn-eyes">'+circ(c-10,H+2,3.3,"var(--scn-ink)")+circ(c+10,H+2,3.3,"var(--scn-ink)")+'</g>';
  if(p.glasses)o+='<g class="scn-gl"><circle cx="'+(c-10)+'" cy="'+(H+2)+'" r="7.5"/><circle cx="'+(c+10)+'" cy="'+(H+2)+'" r="7.5"/><path d="M'+(c-2.5)+' '+(H+2)+'h5"/></g>';
  o+=circ(c-17,H+12,5,"var(--cheek)").replace("<circle",'<circle class="scn-cheek"')+circ(c+17,H+12,5,"var(--cheek)").replace("<circle",'<circle class="scn-cheek"');
  if(p.mus)o+=P("M"+(c-11)+" "+(H+15)+"q5-6 11-2q6-4 11 2q-5-1-11 1q-6-2-11-1z",hc);
  o+='<path class="scn-mc" d="M'+(c-6)+' '+(H+20)+'q6 5 12 0"/><ellipse class="scn-mo" cx="'+c+'" cy="'+(H+21)+'" rx="5" ry="4.5"/>';
  return o+'</g>'}

/* backgrounds (behind the characters) and foregrounds (counters, props) */
function scnWin(x,y,w,h){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="6" class="scn-frame"/><rect x="'+(x+5)+'" y="'+(y+5)+'" width="'+(w-10)+'" height="'+(h-10)+'" rx="3" class="scn-sky"/><path d="M'+(x+w/2)+' '+(y+5)+'v'+(h-10)+'M'+(x+5)+' '+(y+h/2)+'h'+(w-10)+'" class="scn-mull"/>'}
function scnHouses(){var cols=[["var(--yellow)",0,70,40],["var(--red)",70,80,18],["var(--green)",150,80,50],["var(--yellow)",230,70,28],["var(--pink)",300,60,58]],o="";
  cols.forEach(function(b){o+='<rect x="'+b[1]+'" y="'+b[3]+'" width="'+b[2]+'" height="'+(200-b[3])+'" fill="'+b[0]+'" class="scn-house"/>';
    for(var y=b[3]+14;y<170;y+=34)for(var x=b[1]+12;x<b[1]+b[2]-14;x+=22)o+='<rect x="'+x+'" y="'+y+'" width="12" height="18" rx="2" class="scn-hwin"/>'});return o}
function scnTree(x){return '<rect x="'+(x-5)+'" y="112" width="10" height="88" rx="4" class="scn-wood"/><circle cx="'+x+'" cy="96" r="30" fill="var(--green)"/><circle cx="'+(x-22)+'" cy="112" r="19" fill="var(--green)"/><circle cx="'+(x+22)+'" cy="112" r="19" fill="var(--green)"/><circle cx="'+(x-8)+'" cy="86" r="9" class="scn-leaf"/>'}
var SCN_BG={
  bar:function(){return '<rect width="360" height="240" fill="var(--yellow-soft)"/><rect x="14" y="56" width="160" height="7" rx="3.5" class="scn-wood"/>'+
    '<g class="scn-cupw"><path d="M24 40h16v8q0 8-8 8t-8-8z"/><path d="M50 40h16v8q0 8-8 8t-8-8z"/><path d="M76 40h16v8q0 8-8 8t-8-8z"/></g>'+
    '<rect x="108" y="26" width="12" height="30" rx="5" fill="var(--green)"/><rect x="126" y="20" width="12" height="36" rx="5" fill="var(--yellow)"/><rect x="144" y="30" width="12" height="26" rx="5" fill="var(--red)"/>'+
    '<path d="M228 0v24" class="scn-cord"/><path d="M210 40q0-16 18-16t18 16z" fill="var(--yellow)"/><circle cx="228" cy="42" r="5" class="scn-bulb"/>'+
    '<circle cx="318" cy="30" r="19" fill="var(--blue)"/><path d="M308 26h16v5q0 7-8 7t-8-7z" fill="var(--white)"/><path d="M324 28h2.5a3 3 0 0 1 0 6H323" fill="none" stroke="var(--white)" stroke-width="2"/>'+
    '<rect y="206" width="360" height="34" class="scn-floor"/>'},
  class:function(){return '<rect width="360" height="240" fill="var(--blue-soft)"/>'+scnWin(10,26,64,84)+
    '<rect x="128" y="22" width="108" height="80" rx="8" class="scn-wood"/><rect x="134" y="28" width="96" height="68" rx="4" class="scn-board"/>'+
    '<path d="M146 48q6-10 12 0t12 0M146 66h40M146 80h26M196 46l8 14l8-14" class="scn-chalk"/>'+
    '<circle cx="318" cy="34" r="16" class="scn-frame"/><circle cx="318" cy="34" r="12" fill="var(--white)"/><path d="M318 26v8h6" fill="none" stroke="var(--scn-ink)" stroke-width="2" stroke-linecap="round"/>'+
    '<rect y="206" width="360" height="34" class="scn-floor"/>'},
  room:function(){return '<rect width="360" height="240" fill="var(--pink-soft)"/>'+scnWin(132,28,40,56)+scnWin(186,28,40,56)+
    '<rect x="0" y="60" width="44" height="146" rx="5" class="scn-wood"/><path d="M22 66v134" class="scn-seam"/><circle cx="17" cy="132" r="2.5" class="scn-dark"/><circle cx="27" cy="132" r="2.5" class="scn-dark"/>'+
    '<rect x="312" y="26" width="38" height="32" rx="4" class="scn-frame"/><rect x="316" y="30" width="30" height="24" rx="2" fill="var(--blue)" fill-opacity=".45"/><circle cx="326" cy="40" r="4" fill="var(--yellow)"/>'+
    '<rect x="322" y="150" width="38" height="56" rx="6" fill="var(--blue)"/><rect x="330" y="140" width="30" height="16" rx="7" fill="var(--white)"/>'+
    '<rect x="146" y="150" width="76" height="8" rx="3" class="scn-wood"/><rect x="152" y="158" width="7" height="48" class="scn-wood"/><rect x="209" y="158" width="7" height="48" class="scn-wood"/>'+
    '<rect x="156" y="136" width="26" height="6" rx="2" fill="var(--red)"/><rect x="158" y="130" width="22" height="6" rx="2" fill="var(--green)"/><rect x="155" y="142" width="28" height="8" rx="2" fill="var(--blue)"/>'+
    '<path d="M204 150v-18l8-10" fill="none" class="scn-cord"/><path d="M204 124l12-8l4 8z" fill="var(--yellow)"/>'+
    '<rect y="206" width="360" height="34" class="scn-floor"/>'},
  street:function(){return '<rect width="360" height="240" fill="var(--blue-soft)"/>'+scnHouses()+
    '<rect x="194" y="110" width="4" height="90" class="scn-dark"/><circle cx="196" cy="108" r="13" fill="var(--blue)"/><text x="196" y="113" text-anchor="middle" class="scn-num">64</text>'+
    '<rect y="196" width="360" height="44" class="scn-floor"/><rect y="196" width="360" height="5" class="scn-kerb"/>'},
  park:function(){return '<rect width="360" height="240" fill="var(--blue-soft)"/><circle cx="320" cy="34" r="16" fill="var(--yellow)"/>'+
    '<path d="M0 170q90-40 180-6t180-10v86H0z" fill="var(--green)" class="scn-hill"/>'+scnTree(184)+
    '<rect y="196" width="360" height="44" fill="var(--green)" class="scn-grass"/>'},
  market:function(){var o='<rect width="360" height="240" fill="var(--blue-soft)"/>'+scnHouses().replace(/scn-house"/g,'scn-house far"');
    for(var x=0;x<230;x+=23)o+='<rect x="'+x+'" y="14" width="23" height="34" fill="'+(x/23%2?"var(--white)":"var(--red)")+'"/><circle cx="'+(x+11.5)+'" cy="48" r="11.5" fill="'+(x/23%2?"var(--white)":"var(--red)")+'"/>';
    return o+'<rect x="4" y="48" width="5" height="110" class="scn-wood"/><rect x="221" y="48" width="5" height="110" class="scn-wood"/><rect y="200" width="360" height="40" class="scn-floor"/>'},
  shop:function(){var o='<rect width="360" height="240" fill="var(--green-soft)"/><ellipse cx="22" cy="120" rx="18" ry="58" class="scn-frame"/><ellipse cx="22" cy="120" rx="13" ry="52" class="scn-sky"/>'+
    '<rect x="146" y="40" width="80" height="4" rx="2" class="scn-dark"/>';
    [["var(--scn-ink)",156],["var(--red)",178],["var(--blue)",200]].forEach(function(g){o+='<path d="M'+g[1]+' 44v6" class="scn-cord"/><path d="M'+(g[1]-10)+' 54q10-6 20 0l4 46h-28z" fill="'+g[0]+'"/>'});
    o+='<rect x="300" y="30" width="54" height="5" class="scn-wood"/><rect x="304" y="18" width="22" height="12" rx="3" fill="var(--yellow)"/><rect x="328" y="20" width="22" height="10" rx="3" fill="var(--blue)"/>';
    return o+'<rect y="206" width="360" height="34" class="scn-floor"/>'},
  pharmacy:function(){var o='<rect width="360" height="240" fill="var(--sheet)"/><path d="M308 18h14v14h14v14h-14v14h-14v-14h-14v-14h14z" fill="var(--green)"/>',bc=["var(--blue)","var(--pink)","var(--yellow)","var(--green)","var(--red)"];
    [48,92].forEach(function(y,r){o+='<rect x="0" y="'+y+'" width="190" height="5" class="scn-wood"/>';for(var x=6,k=r;x<180;x+=20,k++)o+='<rect x="'+x+'" y="'+(y-18-(k%2)*6)+'" width="15" height="'+(18+(k%2)*6)+'" rx="2" fill="'+bc[k%5]+'"/>'});
    return o+'<rect y="206" width="360" height="34" class="scn-floor"/>'}
};
function scnCounter(fill){return '<rect x="0" y="160" width="232" height="80" fill="'+fill+'"/><rect x="0" y="182" width="232" height="6" class="scn-stripe"/><rect x="0" y="152" width="238" height="12" rx="6" class="scn-wood"/>'}
var SCN_FG={
  bar:function(){return '<rect x="6" y="110" width="38" height="42" rx="9" class="scn-steel"/><rect x="14" y="120" width="22" height="7" rx="3.5" class="scn-dark"/><path d="M22 127v10M28 127v10" class="scn-dark-s"/>'+scnCounter("var(--red)")+
    '<g class="scn-prop" data-p="cup"><ellipse cx="146" cy="152" rx="16" ry="3.5" fill="var(--white)"/><path d="M135 134h22v10q0 8-11 8t-11-8z" fill="var(--white)"/>'+
      '<path d="M157 137h3a4 4 0 0 1 0 8h-3" fill="none" class="scn-line"/><ellipse cx="146" cy="134" rx="11" ry="2.8" class="scn-foam"/>'+
      '<path class="scn-steam" d="M141 128q-3-5 0-9t0-9M151 128q-3-5 0-9t0-9"/></g>'+
    '<g class="scn-prop" data-p="cro"><path d="M168 151q12-22 26 0q-7-7-13-6q-6-1-13 6z" class="scn-bread"/><path d="M176 143l2 6M181 140v8M186 143l-2 6" class="scn-bread-s"/></g>'+
    '<g class="scn-prop" data-p="glass"><path d="M199 126h15l-2 26h-11z" class="scn-glass"/><path d="M200.4 136h12.2l-1.2 15h-9.8z" fill="var(--blue)" fill-opacity=".35"/></g>'+
    '<g class="scn-prop" data-p="coins"><ellipse cx="225" cy="150" rx="7" ry="2.6" fill="var(--yellow)"/><ellipse cx="225" cy="147" rx="7" ry="2.6" fill="var(--yellow)"/><ellipse cx="225" cy="147" rx="7" ry="2.6" fill="none" class="scn-line"/></g>'},
  market:function(){var o='<rect x="0" y="152" width="226" height="88" class="scn-wood"/><rect x="0" y="176" width="226" height="5" class="scn-stripe"/>'+
    '<rect x="130" y="138" width="44" height="18" rx="3" class="scn-crate"/><rect x="180" y="138" width="44" height="18" rx="3" class="scn-crate"/>';
    for(var i=0;i<4;i++){o+='<circle cx="'+(138+i*10)+'" cy="136" r="6" fill="var(--red)"/><circle cx="'+(188+i*10)+'" cy="136" r="6" fill="'+(i%2?"var(--green)":"var(--red)")+'"/>'}
    return o+'<g class="scn-prop" data-p="bag"><path d="M98 152l3-24h22l3 24z" class="scn-paper"/><circle cx="106" cy="126" r="5" fill="var(--red)"/><circle cx="116" cy="125" r="5" fill="var(--red)"/><path d="M101 128h22" class="scn-line"/></g>'},
  pharmacy:function(){return scnCounter("var(--green)")+
    '<g class="scn-prop" data-p="syrup"><rect x="160" y="126" width="18" height="26" rx="4" class="scn-bottle"/><rect x="163" y="120" width="12" height="7" rx="2" fill="var(--blue)"/><rect x="162" y="134" width="14" height="10" rx="1.5" fill="var(--white)"/><path d="M165 139h8" stroke="var(--green)" stroke-width="2"/></g>'}
};

function sceneSVG(id){var C=SCN[id],A=PEOPLE[C.A],B=PEOPLE[C.B];
  return '<svg class="scn-art" viewBox="0 0 360 240" role="img" aria-label="'+esc(SCN_SET.zh[C.set]+"："+A.n+" 和 "+B.n)+'">'+SCN_BG[C.set]()+
    scnChar(A,92,"A")+scnChar(B,278,"B")+(SCN_FG[C.set]?SCN_FG[C.set]():"")+'</svg>'}

/* male characters have their own recordings; anything missing falls back to the course voice */
function scnSay(id,l,cb){var t=l[1],p=PEOPLE[SCN[id][l[0]]];
  if(p.v!=="m"||!AUD||USE_DEVICE_VOICE){speak(t,cb,{chain:true,pitch:p.v==="m"?.8:1.15});return}
  var my=++speakSeq,fell=false;stopAll();
  function back(){if(fell||my!==speakSeq)return;fell=true;speak(t,cb,{chain:true,pitch:.8})}
  try{AUD.onended=function(){if(my===speakSeq)cb()};AUD.onerror=back;AUD.src="audio/"+cyrb53(akey(t)).toString(36)+"-m.mp3";
    var r=prefs.slow?.75:1;AUD.defaultPlaybackRate=r;AUD.playbackRate=r;
    var pr=AUD.play();if(pr&&pr.catch)pr.catch(function(e){if(e&&e.name==="AbortError")return;back()})}catch(e){back()}}

function scenePage(id){var C=SCN[id],L=DLG[id],me=C.me||"B",ppl={A:PEOPLE[C.A],B:PEOPLE[C.B]},U=UNITS[uIdx(id)];return {go:"完成",draw:function(box){
  box.innerHTML='<div class="scn"><div class="scn-stage">'+sceneSVG(id)+'</div>'+
    '<div class="scn-dots" aria-hidden="true">'+L.map(function(l){return '<i data-who="'+l[0]+'"></i>'}).join("")+'</div>'+
    '<div class="scn-bub" aria-live="polite"></div>'+
    '<div class="scn-ctl" hidden><button class="scn-b" type="button" data-a="again" aria-label="再听这一句">'+SCN_IC.again+'</button>'+
    '<button class="scn-b pri" type="button" data-a="play" aria-label="播放">'+SCN_IC.play+'</button>'+
    '<button class="scn-b txt" type="button" data-a="sub" aria-pressed="true">中文</button></div></div>';
  var root=$(".scn",box),bub=$(".scn-bub",box),ctl=$(".scn-ctl",box),dots=$$(".scn-dots i",box),pb=$('[data-a="play"]',box),
    S={i:0,mode:"watch",on:false,sub:true,ok:0,asked:0,last:-1,miss:false,timer:0,answered:false};
  function alive(){return box.isConnected}
  function who(w){return '<div class="scn-who"><b>'+esc(ppl[w].n)+'</b> '+esc(ppl[w].r)+'</div>'}
  function talk(w,on){$$(".scn-ch",root).forEach(function(g){g.classList.toggle("talk",on&&g.getAttribute("data-who")===w)})}
  function props(upTo){var on={},act=C.act||{};for(var k in act)if(+k<upTo)act[k].forEach(function(p){on[p]=1});
    $$(".scn-prop",root).forEach(function(g){g.classList.toggle("on",!!on[g.getAttribute("data-p")])})}
  function mark(i){dots.forEach(function(d,j){d.className=j<i?"done":j===i?"now":""})}
  function setOn(v){S.on=v;pb.innerHTML=v?SCN_IC.pause:SCN_IC.play;pb.setAttribute("aria-label",v?"暂停":"播放")}
  function line(i){var l=L[i];bub.setAttribute("data-who",l[0]);
    bub.innerHTML=who(l[0])+'<p class="scn-it it-l" lang="it">'+itHTML(l[1])+'</p><p class="scn-zh"'+(S.sub?'':' hidden')+'>'+esc(l[2])+'</p>'}
  function stop(){clearTimeout(S.timer);speakSeq++;stopAll();talk("",false);setOn(false)}
  function play(i){if(!alive())return;clearTimeout(S.timer);S.i=i;mark(i);props(i);
    if(i>=L.length)return end();
    var l=L[i];if(S.mode==="role"&&l[0]===me&&!S.answered)return ask(i);
    S.answered=false;setOn(true);line(i);talk(l[0],true);
    scnSay(id,l,function(){if(!alive())return;talk(l[0],false);props(i+1);S.timer=setTimeout(function(){if(alive()&&S.on)play(i+1)},700)})}
  function ask(i){setOn(false);talk("",false);if(S.last!==i){S.asked++;S.miss=false;S.last=i}bub.setAttribute("data-who",me);
    var others=L.filter(function(l,j){return l[0]===me&&l[1]!==L[i][1]}).map(function(l){return l[1]});
    others.sort(function(){return Math.random()-.5});
    var opts=[L[i][1]].concat(others.slice(0,2)).sort(function(){return Math.random()-.5});
    bub.innerHTML='<div class="scn-who"><b>轮到你了</b> 你是 '+esc(ppl[me].n)+'，你说什么？</div>'+
      '<div class="scn-opts">'+opts.map(function(o){return '<button class="scn-opt" type="button" lang="it">'+esc(o)+'</button>'}).join("")+'</div>'+
      '<button class="scn-hint" type="button">提示</button>';
    $(".scn-hint",bub).onclick=function(){this.outerHTML='<p class="scn-zh">'+esc(L[i][2])+'</p>'};
    $$(".scn-opt",bub).forEach(function(b){b.onclick=function(){
      if(b.textContent===L[i][1]){if(!S.miss)S.ok++;b.classList.add("ok");$$(".scn-opt",bub).forEach(function(x){x.disabled=true});
        S.answered=true;S.timer=setTimeout(function(){play(i)},450)}
      else{S.miss=true;b.classList.add("no");b.disabled=true;b.insertAdjacentHTML("afterbegin",'<span class="scn-x" aria-hidden="true">✕</span>')}}})}
  function end(){stop();mark(L.length);ctl.hidden=true;bub.removeAttribute("data-who");
    bub.innerHTML='<div class="scn-end"><b>演完了！</b>'+(S.mode==="role"?'<span>一次答对 '+S.ok+' / '+S.asked+'</span>':'')+'</div>'+menu();bind()}
  function menu(){return '<div class="scn-menu"><button class="scn-m" type="button" data-m="watch"><b>'+SCN_IC.play+' 看对话</b><span>听 '+esc(ppl.A.n)+' 和 '+esc(ppl.B.n)+' 说话</span></button>'+
    '<button class="scn-m" type="button" data-m="role"><b>你来演 '+esc(ppl[me].n)+'</b><span>轮到'+(ppl[me].v==="m"?"他":"她")+'说话时，你来选</span></button></div>'}
  function bind(){$$(".scn-m",bub).forEach(function(b){b.onclick=function(){S.mode=b.getAttribute("data-m");S.ok=0;S.asked=0;S.last=-1;S.answered=false;ctl.hidden=false;play(0)}})}
  ctl.onclick=function(e){var b=e.target.closest(".scn-b");if(!b)return;var a=b.getAttribute("data-a");
    if(a==="play"){if(S.on)stop();else play(S.i)}
    else if(a==="again"){stop();var j=S.i;if(S.mode==="role"&&L[j]&&L[j][0]===me&&!S.answered&&j>0)j--;play(j)}
    else if(a==="sub"){S.sub=!S.sub;b.setAttribute("aria-pressed",S.sub?"true":"false");$$(".scn-zh",bub).forEach(function(z){z.hidden=!S.sub})}};
  bub.innerHTML='<div class="scn-end"><b lang="it">'+esc(U.it)+'</b><span>第 '+U.n+' 课 · '+esc(SCN_SET.zh[C.set])+'</span></div>'+menu();bind();mark(-1);props(0)}}}

function sceneSeen(id){return !!(P.done[id]&&P.done[id].scene)}
function openScene(id,after){if(!SCN[id]||!DLG[id])return;var U=UNITS[uIdx(id)];
  runStage({title:"第 "+U.n+" 课 · 动画对话",color:U.color||"red",pages:[scenePage(id)],done:function(){markStep(id,"scene");if(after)after()}})}

/* «动画对话» section in Strumenti: every scene, with its lesson */
function sceneBlock(){var ids=Object.keys(SCN).filter(function(id){return DLG[id]&&uIdx(id)>=0});if(!ids.length)return "";
  return '<h2 class="mp-h2">动画对话</h2><p class="mp-lead mp-lead0">看课文对话变成动画，听意大利人怎么说；再自己演一个角色，选出该说的话。</p>'+
    '<div class="scn-grid">'+ids.map(function(id){var U=UNITS[uIdx(id)];
      return '<button class="scn-card" type="button" data-scn="'+id+'"><span class="scn-thumb" aria-hidden="true">'+sceneSVG(id)+'</span>'+
        '<span class="scn-ct"><b lang="it">'+esc(U.it)+'</b><em>第 '+U.n+' 课'+(sceneSeen(id)?' · ✓ 看过':'')+'</em></span></button>'}).join("")+'</div>'}
function sceneBind(root,after){$$("[data-scn]",root).forEach(function(b){b.onclick=function(){openScene(b.getAttribute("data-scn"),after)}})}

(function(){var m=location.search.match(/[?&]scena=(l\d+)/);if(!m||!SCN[m[1]])return;
  window.addEventListener("load",function(){setTimeout(function(){openScene(m[1])},350)})})();
