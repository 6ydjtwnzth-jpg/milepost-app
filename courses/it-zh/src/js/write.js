/* ---------- writing by hand, only on iPad ----------
   An extra (optional) step after the lesson words: the learner sees the Chinese meaning, hears the Italian word and writes
   it, article included. With the Apple Pencil iPadOS turns handwriting in the field into text by itself (Scribble), so
   the answer is checked; with a finger the word is drawn on a pad and the learner compares it with the answer.
   Other devices never see this step. ?ipad=1 turns it on for the session (tests, previews). */
var MPW_IPAD=(function(){try{if(/[?&]ipad=1/.test(location.search))sessionStorage.setItem("milepost-ipad","1");if(sessionStorage.getItem("milepost-ipad")==="1")return true}catch(e){}
  var ua=navigator.userAgent||"";return /iPad/.test(ua)||(/Macintosh/.test(ua)&&(navigator.maxTouchPoints||0)>1)})();
var MPW_KEY=(typeof KEY!=="undefined"?KEY:"it-zh")+"-write";
function mpwLoad(){try{return JSON.parse(localStorage.getItem(MPW_KEY)||"{}")||{}}catch(e){return {}}}
function mpwSave(o){try{localStorage.setItem(MPW_KEY,JSON.stringify(o))}catch(e){}}
function mpwTarget(r){return (art(r[0],r[2])+r[0]).trim()}
function mpwNorm(s){return String(s||"").toLowerCase().replace(/[’`´ʼ]/g,"'").replace(/\s*'\s*/g,"'").replace(/\s+/g," ").replace(/[.!?。！？]+$/,"").trim()}
function mpwBare(s){return mpwNorm(s).normalize("NFD").replace(/[̀-ͯ]/g,"")}
/* ok · accent (only accents differ) · article (right word, article missing or wrong) · no */
function mpwJudge(input,r){var t=mpwTarget(r),a=mpwNorm(input);if(!a)return "empty";if(a===mpwNorm(t))return "ok";
  if(mpwBare(a)===mpwBare(t))return "accent";
  var w=mpwNorm(r[0]),noArt=a.replace(/^(il|lo|la|i|gli|le|un|uno|una|l')\s*/,"");if(art(r[0],r[2])&&(a===w||noArt===w))return "article";return "no"}
/* the right spelling, with the letters the learner missed or changed underlined */
function mpwDiff(input,t){var a=mpwNorm(input),b=t,bl=b.toLowerCase(),n=a.length,m=bl.length,L=[],i,j;
  for(i=0;i<=n;i++){L.push(new Array(m+1).fill(0))}
  for(i=n-1;i>=0;i--)for(j=m-1;j>=0;j--)L[i][j]=a[i]===bl[j]?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
  var keep=new Array(m).fill(false);i=0;j=0;while(i<n&&j<m){if(a[i]===bl[j]){keep[j]=true;i++;j++}else if(L[i+1][j]>=L[i][j+1])i++;else j++}
  return b.split("").map(function(ch,k){return keep[k]||ch===" "?esc(ch):'<u class="mpw-x">'+esc(ch)+'</u>'}).join("")}
function mpwSay(t){return '<button class="say sm" type="button" data-say="'+esc(t)+'" aria-label="播放">'+SPK+'</button>'}
function mpwHint(t){return t.split("").map(function(ch,k){return /[ ']/.test(ch)||k===0?ch:"_"}).join(" ")}

function writePage(id){
  var st=mpwLoad(),rows=(VOC[id]||[]).slice(),order=rows.map(function(r,k){return k});
  /* the words written least (and least often right) first, then in lesson order; at most 8 per session */
  order.sort(function(x,y){var a=st[mpwTarget(rows[x])]||{},b=st[mpwTarget(rows[y])]||{};return ((a.ok||0)-(b.ok||0))||((a.n||0)-(b.n||0))||(x-y)});
  var queue=order.slice(0,8).map(function(k){return rows[k]});
  return {gate:true,go:"完成",draw:function(box,rel){
    var total=queue.length,done=0,right=0,retried={},log=[],pad=null,mode="text";
    box.innerHTML='<div class="mpw"><p class="st-hint">听意大利语单词，看中文意思，把单词连同冠词写在框里。用 Apple Pencil 直接手写，iPad 会自动把字迹变成文字；也可以用手指在画板上写，再对照答案。</p>'+
      '<div class="mpw-top"><span class="mpw-n"></span><span class="mpw-bar"><i></i></span></div>'+
      '<div class="mpw-card"><div class="mpw-zh" lang="zh"></div><div class="acts"><button class="btn pri lsp mpw-listen" type="button">'+SPK+' 听</button><button class="btn mpw-hintb" type="button">提示</button></div><p class="mpw-hint" lang="it" hidden></p></div>'+
      '<div class="mpw-area"><textarea class="mpw-in" lang="it" rows="1" autocapitalize="none" autocorrect="off" autocomplete="off" spellcheck="false" aria-label="意大利语单词" placeholder="在这里写"></textarea>'+
      '<div class="mpw-padw" hidden><canvas class="mpw-pad" aria-label="手写板"></canvas><button class="btn mpw-clear" type="button">擦掉</button></div></div>'+
      '<div class="acts mpw-acts"><button class="btn pri mpw-ck" type="button">检查</button><button class="btn mpw-mode" type="button">用手指写</button></div>'+
      '<div class="mpw-fb" aria-live="polite"></div></div>';
    var W$=function(s){return box.querySelector(s)},inp=W$(".mpw-in"),fb=W$(".mpw-fb"),ck=W$(".mpw-ck"),md=W$(".mpw-mode"),padw=W$(".mpw-padw"),cv=W$(".mpw-pad"),cur=null,answered=false;
    function show(){cur=queue.shift();answered=false;var t=mpwTarget(cur);
      var all=total+Object.keys(retried).length;W$(".mpw-n").textContent=(done+1)+" / "+all;W$(".mpw-bar i").style.width=Math.round(done/all*100)+"%";
      W$(".mpw-zh").textContent=cur[1];var h=W$(".mpw-hint");h.hidden=true;h.textContent=mpwHint(t);
      inp.value="";inp.disabled=false;inp.classList.remove("ok","no");fb.innerHTML="";ck.hidden=false;ck.textContent=mode==="text"?"检查":"看答案";md.hidden=false;
      if(pad)pad.clear();speak(t)}
    W$(".mpw-listen").onclick=function(){if(cur)speak(mpwTarget(cur))};
    W$(".mpw-hintb").onclick=function(){W$(".mpw-hint").hidden=false};
    function record(ok){var t=mpwTarget(cur),s=st[t]||{n:0,ok:0};s.n++;if(ok)s.ok++;s.t=Date.now();st[t]=s;mpwSave(st)}
    function nextBtn(label){var b=document.createElement("button");b.type="button";b.className="btn pri mpw-next";b.textContent=label;fb.appendChild(b);b.onclick=advance;try{b.focus({preventScroll:true})}catch(e){}}
    function advance(){done++;if(queue.length)show();else finish()}
    function finish(){W$(".mpw-bar i").style.width="100%";
      box.querySelector(".mpw").innerHTML='<div class="res pass"><div class="res-pc">'+right+' / '+total+'</div><h3>'+(right===total?"全部写对了！":"写完了")+'</h3><p>第一次就写对的单词：'+right+' 个。没写对的下次会先出现。</p>'+
        '<ul class="mpw-sum">'+log.map(function(x){return '<li class="'+(x.ok?"ok":"no")+'"><span>'+(x.ok?"✓":"✗")+'</span>'+itLine(x.t)+'<small lang="zh">'+esc(x.zh)+'</small></li>'}).join("")+'</ul></div>';
      rel()}
    /* text (Pencil + Scribble, or keyboard): checked automatically */
    function check(){if(answered)return;var t=mpwTarget(cur),r=mpwJudge(inp.value,cur);if(r==="empty"){fb.innerHTML='<p class="mpw-msg">先写一个词。</p>';return}
      answered=true;inp.disabled=true;ck.hidden=true;md.hidden=true;var first=!retried[t],ok=r==="ok";
      inp.classList.add(ok?"ok":"no");if(first){record(ok);log.push({t:t,zh:cur[1],ok:ok});if(ok)right++}
      var msg=ok?'<b class="ok">正确！</b>':r==="accent"?'<b class="no">差一点：注意重音符号。</b>':r==="article"?'<b class="no">差一点：别忘了冠词。</b>':'<b class="no">不太对。</b>';
      fb.innerHTML='<p class="mpw-msg">'+msg+' '+(ok?itLine(t):'正确写法：<span class="mpw-right" lang="it">'+mpwDiff(inp.value,t)+'</span>'+mpwSay(t))+'</p>';
      speak(t);
      if(!ok&&first){retried[t]=1;queue.push(cur)}   /* a word written wrong comes back once at the end */
      nextBtn(queue.length?"下一个":"看结果")}
    ck.onclick=function(){if(mode==="text")check();else reveal()};
    inp.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();check()}});
    /* finger: draw on the pad, then compare with the answer and say how it went */
    function reveal(){if(answered)return;answered=true;var t=mpwTarget(cur);ck.hidden=true;md.hidden=true;
      fb.innerHTML='<p class="mpw-msg">正确写法：<span class="mpw-right" lang="it">'+esc(t)+'</span>'+mpwSay(t)+'</p><p class="mpw-msg">和你写的一样吗？</p><div class="acts"><button class="btn pri mpw-yes" type="button">写对了</button><button class="btn mpw-noo" type="button">写错了</button></div>';
      speak(t);
      fb.querySelector(".mpw-yes").onclick=function(){selfMark(true)};fb.querySelector(".mpw-noo").onclick=function(){selfMark(false)}}
    function selfMark(ok){var t=mpwTarget(cur),first=!retried[t];if(first){record(ok);log.push({t:t,zh:cur[1],ok:ok});if(ok)right++}
      if(!ok&&first){retried[t]=1;queue.push(cur)}var a=fb.querySelector(".acts");if(a)a.remove();nextBtn(queue.length?"下一个":"看结果")}
    md.onclick=function(){mode=mode==="text"?"pad":"text";var p=mode==="pad";inp.hidden=p;padw.hidden=!p;md.textContent=p?"用 Pencil 或键盘写":"用手指写";ck.textContent=p?"看答案":"检查";
      if(p&&!pad)pad=mpwPad(cv);if(p)pad.fit()};
    show()}}}

/* a lined drawing pad: pen pressure when there is one, palm resting on the glass is ignored once a pen has been used */
function mpwPad(cv){var ctx=cv.getContext("2d"),down=null,last=null,penSeen=false,dpr=1;
  function fit(){var r=cv.getBoundingClientRect();dpr=window.devicePixelRatio||1;cv.width=Math.round(r.width*dpr);cv.height=Math.round(r.height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.lineCap="round";ctx.lineJoin="round";
    ctx.strokeStyle=getComputedStyle(cv).color||"#222"}
  function pt(e){var r=cv.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top,p:e.pressure||0.5}}
  cv.addEventListener("pointerdown",function(e){if(e.pointerType==="pen")penSeen=true;else if(penSeen&&e.pointerType==="touch")return;
    down=e.pointerId;last=pt(e);try{cv.setPointerCapture(e.pointerId)}catch(x){}e.preventDefault()});
  cv.addEventListener("pointermove",function(e){if(e.pointerId!==down)return;var evs=e.getCoalescedEvents?e.getCoalescedEvents():[e];
    evs.forEach(function(ev){var p=pt(ev);ctx.lineWidth=ev.pointerType==="pen"?2+p.p*5:4.5;ctx.beginPath();ctx.moveTo(last.x,last.y);ctx.lineTo(p.x,p.y);ctx.stroke();last=p});e.preventDefault()});
  function up(e){if(e.pointerId===down){down=null;last=null}}
  cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);
  var api={fit:fit,clear:function(){ctx.clearRect(0,0,cv.width,cv.height)}};
  cv.parentNode.querySelector(".mpw-clear").onclick=api.clear;
  window.addEventListener("resize",function(){if(!cv.closest("[hidden]"))fit()});
  return api}
