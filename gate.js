/* gate.js：开屏 ＋ 登船开锁。
   开屏：此刻天色的港口压暗，灯塔的光扫过来，HARBOR 慢慢亮起；约 2 秒，点一下可以跳过。
   登船：舷梯口拦着一根缆绳，中间挂一把铜锁。在纸条上输四位口令，锁晃一下掉下去，缆绳两头荡开，港口亮起来。
   每次打开网页（同一个标签页）只出一次；地址后面加 ?gate=1 可以再看。
   演示：随便四位数字都能开；0000 当作错的，用来看锁晃。接上以后在 check() 里换成你们自己的校验。 */
(function(){
  const force=/[?&]gate=1/.test(location.search);
  if(!force&&sessionStorage.getItem('gate-done'))return;
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const h=new Date().getHours()+new Date().getMinutes()/60;
  const sky=h>=5&&h<8?'dawn':h>=8&&h<17?'harbor':h>=17&&h<19.5?'dusk':'night';
  const css=document.createElement('style');css.textContent=`
#gate{position:fixed;inset:0;z-index:300;overflow:hidden;background:#0d2433;color:#f6ead0;font-family:-apple-system,"PingFang SC",sans-serif;-webkit-user-select:none;user-select:none;transition:opacity .9s ease}
#gate.out{opacity:0;pointer-events:none}
#gate .town{position:absolute;inset:-24px;background:url(img/${sky}.webp) center 30%/cover;filter:blur(7px) saturate(.7) brightness(.42);transform:scale(1.06);transition:filter 1.2s ease,transform 1.6s ease}
#gate.lit .town{filter:blur(0) saturate(1) brightness(1);transform:scale(1)}
#gate .shade{position:absolute;inset:0;background:radial-gradient(120% 70% at 50% 42%,rgba(10,30,45,0) 0,rgba(8,22,34,.55) 100%)}
#gate .ray{position:absolute;right:-60vmax;top:-60vmax;width:120vmax;height:120vmax;pointer-events:none;border-radius:50%;
 background:conic-gradient(from 200deg,rgba(255,236,180,0),rgba(255,236,180,.28) 10deg,rgba(255,236,180,0) 20deg,transparent 20deg);
 -webkit-mask:radial-gradient(circle,#000 0,rgba(0,0,0,.5) 40%,transparent 70%);mask:radial-gradient(circle,#000 0,rgba(0,0,0,.5) 40%,transparent 70%);
 animation:gsweep 3.2s ease-in-out infinite alternate;transition:opacity 1s}
@keyframes gsweep{from{transform:rotate(-8deg)}to{transform:rotate(38deg)}}
#gate .title{position:absolute;left:0;right:0;top:24%;text-align:center;transition:top .9s cubic-bezier(.3,.9,.3,1),transform .9s}
#gate h1{margin:0;font:400 34px/1 "Didot","Bodoni 72","Bodoni MT","Times New Roman",serif;letter-spacing:.32em;padding-left:.32em;color:#f6ead0;text-shadow:0 0 18px rgba(255,226,160,.45);opacity:0;animation:gin 1.4s .3s ease forwards}
#gate .title p{margin:12px 0 0;font:400 16px/1.5 "Letter","LetterAll","Kaiti SC","STKaiti",serif;letter-spacing:.2em;color:rgba(246,234,208,.92);opacity:0;animation:gin 1.2s 1s ease forwards}
@keyframes gin{from{opacity:0;filter:blur(6px);transform:translateY(6px)}to{opacity:1;filter:none;transform:none}}
#gate .skip{position:absolute;left:0;right:0;bottom:calc(28px + env(safe-area-inset-bottom));text-align:center;font-size:12px;color:rgba(246,234,208,.7);letter-spacing:.1em;transition:opacity .4s}
#gate.lock .title{top:13%;transform:scale(.82)}
#gate .board{position:absolute;left:0;right:0;top:36%;height:46%;opacity:0;pointer-events:none;transition:opacity .7s .2s}
#gate.lock .board{opacity:1;pointer-events:auto}
#gate.lock .skip{opacity:0}
#gate .rope{position:absolute;top:12%;height:30px;width:calc(50% + 22px);background:url(img/rope_h.webp) right center/auto 100% no-repeat;filter:drop-shadow(0 5px 4px rgba(0,0,0,.45));transition:transform 1.2s cubic-bezier(.3,1.4,.4,1)}
#gate .rope.l{left:-14px;transform-origin:0 50%;transform:rotate(9deg)}
#gate .rope.r{right:-14px;transform-origin:100% 50%;transform:rotate(-9deg);background-image:url(img/rope_h2.webp);background-position:left center}
#gate .lockpin{position:absolute;left:50%;top:calc(12% + 22px);width:84px;margin-left:-42px;transform-origin:50% 4px;animation:gsway 3.6s ease-in-out infinite}
#gate .lockpin img{display:block;width:100%;filter:drop-shadow(0 8px 8px rgba(0,0,0,.5));transition:transform .9s cubic-bezier(.5,0,.8,.4),opacity .6s .5s}
@keyframes gsway{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}
#gate .lockpin.shake{animation:gshake .5s ease}
@keyframes gshake{15%,55%{transform:rotate(-12deg)}35%,75%{transform:rotate(12deg)}100%{transform:rotate(0)}}
#gate .lockpin.pop{animation:gpop .35s ease forwards}
@keyframes gpop{40%{transform:translateY(-8px) rotate(-6deg)}100%{transform:translateY(-4px) rotate(4deg)}}
#gate .lockpin.drop img{transform:translateY(70vh) rotate(40deg);opacity:0}
#gate.open .rope.l{transform:rotate(68deg)}
#gate.open .rope.r{transform:rotate(-68deg)}
#gate .tag{position:absolute;left:50%;top:60%;width:230px;margin-left:-115px;padding:12px 0 10px;text-align:center;color:#3a2a1a;
 background:#f3e6c6 url(img/paper.webp) center/260px;border-radius:3px;transform:rotate(-1.5deg);box-shadow:0 8px 18px rgba(0,0,0,.45);
 clip-path:polygon(0 4%,6% 0,14% 5%,23% 1%,31% 4%,42% 0,51% 4%,60% 1%,70% 5%,79% 1%,88% 4%,100% 0,100% 96%,92% 100%,84% 95%,74% 99%,65% 96%,55% 100%,46% 95%,36% 99%,27% 96%,17% 100%,8% 95%,0 100%)}
#gate .tag small{display:block;font:400 13px/1.4 "Letter","LetterAll","Kaiti SC","STKaiti",serif;color:rgba(58,42,26,.88);letter-spacing:.12em}
#gate .slots{display:flex;justify-content:center;gap:14px;margin-top:6px}
#gate .slots b{width:26px;height:34px;border-bottom:1.5px solid rgba(58,42,26,.55);font:400 26px/34px "Letter","LetterAll","Kaiti SC","STKaiti",serif;color:#3a2a1a}
#gate .slots b.cur{border-color:#a8322a;animation:gblink 1s steps(2) infinite}
@keyframes gblink{50%{border-color:rgba(168,50,42,.2)}}
#gate input{position:absolute;inset:0;width:100%;height:100%;opacity:0;font-size:16px;border:0;background:none;color:transparent;caret-color:transparent}
#gate .hint{position:absolute;left:16px;right:16px;top:calc(60% + 102px);text-align:center;font-size:12px;line-height:1.6;color:rgba(246,234,208,.82)}
#gate .hint em{font-style:normal;color:#f0c97a}
#gate .forgot{display:inline-block;margin-top:4px;padding:6px 10px;background:none;border:0;color:rgba(246,234,208,.82);font-size:12px;text-decoration:underline;text-underline-offset:3px}
#gate .tag small.on{color:#a8322a}
#gate.lit .board,#gate.lit .title{opacity:0;transition:opacity .5s}
@media (prefers-reduced-motion: reduce){#gate .ray,#gate .lockpin{animation:none}}`;
  document.head.appendChild(css);
  const g=document.createElement('div');g.id='gate';g.setAttribute('role','dialog');g.setAttribute('aria-label','登船');
  g.innerHTML=`<div class="town"></div><div class="shade"></div><div class="ray"></div>
<div class="title"><h1>HARBOR</h1><p>船靠岸了</p></div>
<div class="board">
 <i class="rope l"></i><i class="rope r"></i>
 <div class="lockpin"><img src="img/lock.webp" alt="铜锁"></div>
 <label class="tag"><small aria-live="polite">输四位口令，开锁上船</small><span class="slots"><b class="cur"></b><b></b><b></b><b></b></span>
  <input type="tel" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" aria-label="四位口令"></label>
 <div class="hint">（演示）随便四位数字都能开；<em>0000</em> 当作输错，看锁晃一晃<br><button class="forgot" type="button">忘了口令？</button></div>
</div>
<div class="skip">点一下跳过</div>`;
  document.body.appendChild(g);
  if(still)g.querySelector('.ray').style.display='none';
  const $=s=>g.querySelector(s),inp=$('input'),slots=[...g.querySelectorAll('.slots b')],pin=$('.lockpin'),say=$('.tag small');
  let phase='splash',busy=false;
  function toLock(){if(phase!=='splash')return;phase='lock';g.classList.add('lock');setTimeout(()=>{try{inp.focus({preventScroll:true})}catch(e){}},700)}
  const sT=setTimeout(toLock,still?600:2300);
  g.addEventListener('click',e=>{if(phase==='splash'){clearTimeout(sT);toLock()}});
  function paint(){const v=inp.value;slots.forEach((b,i)=>{b.textContent=v[i]||'';b.classList.toggle('cur',i===v.length)})}
  const base=say.textContent;function tell(t){say.textContent=t;say.classList.add('on');clearTimeout(tell.t);tell.t=setTimeout(()=>{say.textContent=base;say.classList.remove('on')},1800)}
  /* 接上以后换成你们自己的校验（可以是异步的） */
  function check(code){return code!=='0000'}
  inp.addEventListener('input',()=>{inp.value=inp.value.replace(/\D/g,'').slice(0,4);paint();if(inp.value.length===4&&!busy)go()});
  async function go(){busy=true;const ok=await check(inp.value);
    if(!ok){pin.classList.remove('shake');void pin.offsetWidth;pin.classList.add('shake');navigator.vibrate&&navigator.vibrate([40,40,40]);tell('锁没开，再试一次');
      setTimeout(()=>{inp.value='';paint();busy=false;pin.classList.remove('shake')},650);return}
    inp.blur();pin.classList.add('pop');tell('咔哒');
    setTimeout(()=>{pin.classList.add('drop');g.classList.add('open')},380);
    setTimeout(()=>g.classList.add('lit'),1150);
    setTimeout(()=>{g.classList.add('out');sessionStorage.setItem('gate-done','1');dispatchEvent(new Event('gate-open'))},1900);
    setTimeout(()=>g.remove(),2900)}
  $('.forgot').onclick=e=>{e.stopPropagation();tell('（演示）接上以后这里走你们的找回方式')};
  window.GATE_ON=true;addEventListener('gate-open',()=>window.GATE_ON=false);
})();
