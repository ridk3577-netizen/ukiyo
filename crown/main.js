/* 操作、血条、流程 */
const $=i=>document.getElementById(i),game=$('game');let turn=false,GW=800,GH=400,me=null,mode='load',you='y',round=1,clock=75,last=0,paused=false,intro=0;
/* ---- 震动：安卓直接震，iPhone 借开关的轻敲 ---- */
const IOS=!navigator.vibrate&&navigator.maxTouchPoints>0;let bz=0;
function buzz(n=1){const t=performance.now();if(t-bz<60)return;bz=t;if(navigator.vibrate)try{navigator.vibrate(n>3?[60,40,90]:n>2?[30,20,40]:n>1?26:12)}catch(e){}else if(IOS)$('hs').click()}
/* 画面跟不上时自动降一点清晰度 */
let q0=1,ema=.016,lagT=0;
function layout(){const w=innerWidth,h=innerHeight;turn=h>w*1.05;GW=turn?h:w;GH=turn?w:h;game.classList.toggle('turn',turn);game.style.width=GW+'px';game.style.height=GH+'px';game.style.transform=turn?`translateX(${w}px) rotate(90deg)`:'none';const d=Math.min(devicePixelRatio||1,2,2100/GW)*q0;G.resize(Math.round(GW*d),Math.round(GH*d))}
const at=e=>turn?{x:e.clientY,y:innerWidth-e.clientX}:{x:e.clientX,y:e.clientY};
/* ---- 字 ---- */
function say(f,t,c='#fff'){const s=W.cam,e=document.createElement('div');e.className='say';e.textContent=t;e.style.color=c;e.style.left=clamp(((f.x-s.x)/s.w+.5)*100,9,91)+'%';e.style.top=clamp((.5-(f.y+2.35-s.y)/s.h)*100,20,80)+'%';$('says').append(e);setTimeout(()=>e.remove(),950)}
/* 伤害数字 */
function num(f,v,bg,c){v=Math.round(v);if(v<1)return;const s=W.cam,q=$('says');if(q.childElementCount>22)q.firstChild.remove();const e=document.createElement('div');e.className='num'+(bg?' bg':'');e.textContent=v;e.style.color=`rgb(${c.map(k=>Math.round(150+105*Math.min(1,k))).join()})`;e.style.left=clamp(((f.x+rnd(-.5,.5)-s.x)/s.w+.5)*100,8,92)+'%';e.style.top=clamp((.5-(f.y+rnd(1.2,2.1)-s.y)/s.h)*100,18,82)+'%';e.style.setProperty('--dx',rnd(-34,34)+'px');q.append(e);setTimeout(()=>e.remove(),bg?850:620)}
let cbT=0;function combo(a,d){if(d.cN<2)return;const e=$('cmb');e.className=(a===A?'l':'rr')+' on';e.innerHTML='<b></b>连<small></small>';e.children[0].textContent=d.cN;e.children[1].textContent=Math.round(d.cD)+' 伤害';void e.offsetWidth;e.classList.add('hit');cbT=1.1}
function big(t,s='',ms=900){const e=$('big');e.innerHTML='';if(!t)return;const a=document.createElement('span');a.textContent=t;e.append(a);if(s){const b=document.createElement('small');b.textContent=s;e.append(b)}const k=big.k=(big.k||0)+1;if(ms)setTimeout(()=>{if(big.k===k)e.innerHTML=''},ms)}
/* ---- 图标 ---- */
const IC={lance:'<path d="M4 20 17 7M13 4l7-1-1 7-4 1-3-3z"/><path d="M7 14l3 3"/>',sword:'<path d="M20 4l-1 5L9 19l-4-4L15 5z"/><path d="M4 13l7 7M3 21l3-3"/>',spk:'<path d="M12 2l2 7-2 6-2-6zM5 7l3 5-1 5-3-4zM19 7l-3 5 1 5 3-4zM7 18l2 3M17 18l-2 3"/>',dodge:'<path d="M13 4l7 8-7 8M6 6l5 6-5 6"/><path d="M2 9h2M1 12h4M2 15h2"/>',snow:'<path d="M12 2v20M3.300 7l17.400 10M3.300 17l17.400-10M9.500 3.500L12 6l2.500-2.500M9.500 20.500L12 18l2.500 2.500M3.500 10.500L7 9.900 5.700 6.400M20.500 13.500L17 14.100l1.300 3.500M3.500 13.500L7 14.100l-1.300 3.500M20.500 10.500L17 9.900l1.300-3.500"/>',cut:'<path d="M3 17C8 17 17 12 20 3c1 10-7 17-15 17"/><path d="M3 10c4 0 8-2 10-6"/>',shell:'<path d="M12 2l8.500 5v10L12 22l-8.500-5V7z"/><path d="M12 7l4.300 2.500v5L12 17l-4.300-2.500v-5z"/>',wing:'<path d="M12 12C9 5 5 3 2 3c0 5 2 8 5 9-2 0-3 1-3 1 2 4 5 4 8 2M12 12c3-7 7-9 10-9 0 5-2 8-5 9 2 0 3 1 3 1-2 4-5 4-8 2M12 12v9"/>',six:'<path d="M12 13C9 7 5 4 1 4c1 4 4 7 8 8-3 0-6 1-7 3 3 1 6 1 8-1-2 2-3 4-3 6 3 0 4-3 5-6M12 13c3-6 7-9 11-9-1 4-4 7-8 8 3 0 6 1 7 3-3 1-6 1-8-1 2 2 3 4 3 6-3 0-4-3-5-6"/><circle cx="12" cy="8" r="1.500"/>'};
const icon=(b,k)=>{if(b.dataset.i!==k){b.dataset.i=k;b.innerHTML=`<svg viewBox="0 0 24 24">${IC[k]}</svg><em></em>`}};
/* ---- 操作 ---- */
const J={id:null,x:0,y:0,px:0,lt:0,ld:0,up:false},key={};let hold=null,skh=null;
function stick(x,y){const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}J.x=x;J.y=y;$('nub').style.transform=`translate(${x*46}px,${-y*46}px)`;if(!me||mode!=='fight')return;me.dx=Math.abs(x)>.28?clamp(x*1.35,-1,1):0;me.dy=y;
 const u=y>.55&&y>Math.abs(x)*.75;if(u&&!J.up)ask(me,'jump');J.up=u;
 const s=x>.62?1:x<-.62?-1:0,t=performance.now();if(s&&s!==J.px){if(J.ld===s&&t-J.lt<300){ask(me,s*me.face>0?'dashf':'dashb');J.ld=0}else{J.ld=s;J.lt=t}}J.px=s}
const zone=$('zone');zone.addEventListener('pointerdown',e=>{e.preventDefault();Snd.init();if(J.id!==null)return;J.id=e.pointerId;try{zone.setPointerCapture(e.pointerId)}catch(_){}mv(e)});
const mv=e=>{if(e.pointerId!==J.id)return;const p=at(e),r=$('stk'),cx=r.offsetLeft+66,cy=r.offsetTop+66;stick((p.x-cx)/52,(cy-p.y)/52)},off=e=>{if(e.pointerId===J.id){J.id=null;stick(0,0)}};
zone.addEventListener('pointermove',mv);zone.addEventListener('pointerup',off);zone.addEventListener('pointercancel',off);
const live=()=>me&&mode==='fight'&&!paused&&!W.over;
function atkDn(){if(!live())return;buzz(1);const b=J.x*me.face<-.45&&Math.abs(J.x)>Math.abs(J.y),u=J.y>.5&&!b,d=J.y<-.5&&!b;if(u||d||b){ask(me,u?'up':d?'down':'back');return}if(me.y>.05){ask(me,'atk');return}hold={t:0,done:0}}
function atkUp(){if(hold&&!hold.done&&live())ask(me,'atk');hold=null;if(me)me.chg=0}
function skDn(){if(!live())return;buzz(1);if(me.k==='y')ask(me,'skill');else skh={t:0}}
function skUp(){if(skh&&live())ask(me,'skill');skh=null}
function ulDn(){if(live()){if(me.en<100)say(me,'能量还没满','#ffd9cf');else ask(me,'ult')}}
function dgDn(){if(live()){buzz(1);hold=null;me.chg=0;ask(me,'dodge')}}
for(const[id,d,u]of[['bd',dgDn,()=>{}],['ba',atkDn,atkUp],['bs',skDn,skUp],['bu',ulDn,()=>{}]]){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();Snd.init();try{b.setPointerCapture(e.pointerId)}catch(_){}b.classList.add('dn');d()});for(const t of['pointerup','pointercancel'])b.addEventListener(t,()=>{b.classList.remove('dn');u()})}
const KEY={KeyA:'l',ArrowLeft:'l',KeyD:'r',ArrowRight:'r',KeyW:'u',ArrowUp:'u',KeyS:'d',ArrowDown:'d'};const kst=()=>stick((key.r?1:0)-(key.l?1:0),(key.u?1:0)-(key.d?1:0));
addEventListener('keydown',e=>{if(e.repeat)return;if(mode!=='fight'){return}const k=KEY[e.code];if(k){e.preventDefault();key[k]=1;kst()}else if(e.code==='KeyJ')atkDn();else if(e.code==='KeyK')skDn();else if(e.code==='KeyL')ulDn();else if(e.code==='Space'||e.code==='KeyI'){e.preventDefault();dgDn()}else if(e.code==='Escape')pause()});
addEventListener('keyup',e=>{const k=KEY[e.code];if(k){key[k]=0;kst()}else if(e.code==='KeyJ')atkUp();else if(e.code==='KeyK')skUp()});
for(const t of['contextmenu','gesturestart','selectstart'])addEventListener(t,e=>e.preventDefault(),{passive:false});game.addEventListener('touchstart',e=>{if(!e.target.closest('#menu,#list'))e.preventDefault()},{passive:false});
/* ---- 模式：简单 e，普通 n，展示 s（对手当木桩） ---- */
let dif='e';try{dif=localStorage.getItem('crown-mode')||'e'}catch(e){}if(!'ens'.includes(dif))dif='e';
const SUB={e:'简单：对手出手慢，打人也轻',n:'普通：对手会防、会闪、会抓你',s:'展示：对手站着不动，大招随便放'};
function seg(){for(const b of document.querySelectorAll('#seg button'))b.setAttribute('aria-pressed',b.dataset.m===dif)}
document.querySelectorAll('#seg button').forEach(b=>b.onclick=()=>{dif=b.dataset.m;seg();$('sub').textContent=SUB[dif];try{localStorage.setItem('crown-mode',dif)}catch(e){}});seg();
$('ey').onclick=()=>game.classList.toggle('clean');
/* ---- 流程 ---- */
function setup(){const w=[A?A.wins:0,B?B.wins:0],en=[A?A.en:0,B?B.en:0];W=world();W.easy=dif==='e';W.show=dif==='s';A=fighter('y',-2,1);B=fighter('r',2,-1);A.wins=w[0];B.wins=w[1];A.en=en[0];B.en=en[1];me=you==='y'?A:B;(you==='y'?B:A).ai=W.show?0:1}
function start(k){you=k;A=B=null;round=1;$('menu').hidden=true;$('hud').hidden=$('pad').hidden=false;Snd.init();begin0()}
function begin0(){setup();mode='intro';paused=false;clock=75;W.lock=1;W.intro=1;hold=skh=null;stick(0,0);$('cmb').className='';$('cutin').hidden=true;game.classList.toggle('show',!!W.show);game.classList.remove('clean');$('ey').hidden=!W.show;if(W.show)me.en=100;big(W.show?'展示':['第一局','第二局','决胜局'][round-1],'',1000);Snd.bell(61);Snd.music(true);Snd.duck(.55);intro=1.7}
function finish(){const w=W.winner;mode='after';if(w){w.wins++;big(W.time?'时间到':'K.O.','',1500)}else{A.wins++;B.wins++;big('平手','',1500)}
 setTimeout(()=>{if(mode!=='after')return;const a=A.wins>1,b=B.wins>1;if(a||b){const win=a&&b?null:a?A:B;menu(win?(win===me?'你赢了':'你输了'):'平手',win===A?'她的眼睛，变回了彩虹色':win===B?'冰冠落在白玉地上':'谁也没有后退')}else{round++;begin0()}},3300)}
function menu(t,s){mode='menu';game.classList.remove('clean');paused=false;Snd.music(false);$('hud').hidden=$('pad').hidden=true;$('cmb').className='';big('');$('rs').hidden=true;$('menu').hidden=false;$('menu').querySelector('h1').textContent=t||'冰冠与黑羽';$('sub').textContent=s||'至日天城，尤利特拉对 Raz';A=B=null;setup();A.x=-2.35;B.x=2.35;A.ai=B.ai=0;me=null;W.lock=1}
function pause(){if(mode!=='fight'||paused)return;game.classList.remove('clean');paused=true;stick(0,0);Snd.music(false);$('menu').hidden=false;$('menu').querySelector('h1').textContent='暂停';$('sub').textContent='选人会重新开始';$('rs').hidden=false}
$('ps').onclick=pause;$('rs').onclick=()=>{paused=false;$('menu').hidden=true;Snd.music(true)};$('py').onclick=()=>start('y');$('pr').onclick=()=>start('r');$('ls').onclick=()=>$('list').hidden=false;$('lx').onclick=()=>$('list').hidden=true;
let muted=false;$('mu').onclick=()=>{muted=!muted;Snd.init();Snd.mute(muted);$('mu').textContent='声音：'+(muted?'关':'开')};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
/* ---- 血条 ---- */
const sx=(e,v)=>e.style.transform=`scaleX(${clamp(v,0,1)})`,H=[0,1].map(i=>{const h=$('h'+i),q=s=>h.querySelector(s);return{h,hp:q('.hp'),lag:q('.lag'),fr:q('.fr'),n:q('.nm span'),s:q('small'),p:h.querySelectorAll('.pip'),en:q('.en i')}});
function hud(){[A,B].forEach((f,i)=>{const h=H[i];sx(h.hp,f.hp/HP);sx(h.lag,f.lag/HP);sx(h.fr,f.frost/HP);sx(h.en,f.en/100);h.h.classList.toggle('low',f.hp<250&&f.hp>0);h.h.classList.toggle('b',f.form==='b');h.n.textContent=f.k==='y'?'尤利特拉':'Raz';h.s.textContent=f.k==='y'?(f.wep==='sword'?'冰剑 '+Math.ceil(f.wT):'冰枪'):(f.form==='b'?'黑羽':f.heal?'流明，自愈中':'流明');h.p.forEach((p,j)=>p.classList.toggle('on',f.wins>j))});$('clk').textContent=W.show?'∞':Math.ceil(clock);
 if(!me)return;const cd=(e,k,m)=>{const v=Math.max(0,me.cd[k]||0);e.style.setProperty('--k',v/m);return v},M=MV[me.k];cd($('cu'),'up',M.up.cd);cd($('cd'),'down',M.down.cd);cd($('cb'),'back',M.back.cd);$('cb').classList.toggle('flip',me.face<0);const y=me.k==='y';$('cu').textContent=y?'雨':'羽';$('cd').textContent=y?'岩':'风';$('cb').textContent=y?'投枪':'飞羽';
 icon($('bd'),'dodge');cd($('bd'),'dodge',.75);icon($('ba'),y?me.wep:'cut');icon($('bs'),y?'spk':me.form==='b'?'wing':'shell');icon($('bu'),y?'snow':'six');const v=cd($('bs'),'skill',M.skill.cd);$('bs').querySelector('em').textContent=v>0?Math.ceil(v):'';const bu=$('bu');bu.style.setProperty('--k',me.en/100);bu.style.setProperty('--c',y?'#8fd4ff':'#a58cff');bu.classList.toggle('full',me.en>=100)}
let cutF=null;function cutin(){const c=W.cut&&W.cut.f,e=$('cutin');if(c===cutF)return;cutF=c;e.hidden=!c;$('pad').classList.toggle('off',!!c);if(c){const y=c.k==='y';e.style.setProperty('--c',y?'#4fb4ff':'#ff2f55');e.style.setProperty('--n',y?'#10275c':'#3d0a1e');e.innerHTML=`<div class="bnd"><img src="img/cut_${y?'y':'r'}.webp" alt=""></div><p>${y?'时停暴风雪':'黑羽'}</p>`}}
function tick(dt){
 if(mode==='intro'){W.intro=Math.max(0,W.intro-dt);const p=intro;intro-=dt;if(p>.6&&intro<=.6){big('开打','',600);Snd.bell(73);W.lock=0;mode='fight';kst()}}
 if(mode==='fight'){if(hold){hold.t+=dt;if(hold.t>.22&&!hold.done&&me.st==='free'&&me.y<=.02)me.chg=1;if(hold.t>.5&&!hold.done){hold.done=1;me.chg=0;ask(me,'heavy')}}if(skh&&(skh.t+=dt)>.3){skh=null;ask(me,'swap')}
  if(!W.show&&!W.over&&!W.cut&&W.stop<=0){clock-=dt;if(clock<=0){clock=0;W.over=.01;W.time=1;W.winner=A.hp===B.hp?null:A.hp>B.hp?A:B}}}
 for(let n=Math.ceil(dt/.0168),i=0;i<n;i++)update(dt/n);
 if(mode==='fight'&&W.over){const l=W.winner&&oth(W.winner);if(l&&l.dead&&l.k==='r'&&l.st==='down'&&l.form==='b'){l.form='l';l.grow=0;plume(l.x,.6,20,'b',4);bits(l.x,.6,18,3)}if(W.over>1)finish()}
 if(cbT>0&&(cbT-=dt)<=0)$('cmb').classList.remove('on')}
function frame(t){requestAnimationFrame(frame);const raw=(t-last)/1000||.016,dt=Math.min(.05,raw);last=t;if(raw<.2){ema=ema*.95+raw*.05;lagT=ema>.0215?lagT+raw:0;if(lagT>1.5&&q0>.6){q0*=.85;lagT=0;ema=.016;layout()}}if(mode==='load')return;if(!paused)tick(dt);cutin();render(GW/GH,dt);if(mode!=='menu')hud()}
/* ---- 读图 ---- */
async function load(){if(!G){game.style.width=game.style.height='100%';$('load').textContent='这台设备打不开 WebGL2，换个浏览器试试';return}layout();addEventListener('resize',layout);const N=Object.keys(META).concat('crown','bg');let k=0;TX.atl=G.tex(ATL);
 await Promise.all(N.map(async n=>{const i=new Image;i.src=`img/${n}.webp`;try{await i.decode()}catch(e){await new Promise((r,j)=>{if(i.complete&&i.naturalWidth)r();else{i.onload=r;i.onerror=r}})}TX[n]=G.tex(i);$('load').querySelector('b').style.transform=`scaleX(${++k/N.length})`}));for(const n of['cut_y','cut_r'])new Image().src=`img/${n}.webp`;
 $('load').remove();menu()}
load();requestAnimationFrame(frame);
