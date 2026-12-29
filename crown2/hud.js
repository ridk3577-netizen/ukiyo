/* 屏幕上的东西：血条、按钮、摇杆、菜单、音乐 */
SF.block=()=>{noise(2600,2,.5,.12,1400);tone(1250,.18,.16,820,0,'triangle')};
SF.ko=()=>{tone(90,1,.9,28);noise(900,.4,.9,.7,70,0,'lowpass');SF.ice(1.6);tone(1320,.2,1.4,1320,.05,'triangle')};
/* 震动。安卓：轻击、重击、挨打、K.O. 各有节奏。苹果：只认手指真的点到开关的标签，所以出招键本身就是标签，抬手那一刻嗒一下 */
const IOS=!navigator.vibrate&&navigator.maxTouchPoints>0&&'switch'in HTMLInputElement.prototype,VB=[0,12,[10,30,10],[30,20,46],[70,40,110],28,[60,25,34]];let bz=0;
const buzz=n=>{const t=performance.now();if(!navigator.vibrate||n<4&&t-bz<45)return;bz=t;try{navigator.vibrate(VB[n])}catch(e){}};
const FORM={L:'冰枪',S:'冰剑',b:'黑羽',l:'流明'},LB={atk:'普攻',throw:'投枪',spike:'冰刺',rain:'冰雨',dash:'冲斩',shoot:'冰棱',spk:'冰环',storm:'暴风雪',dodge:'闪避',dart:'飞羽',call:'羽阵',gust:'气流',jump:'跳',gale:'飓风',cut:'双翼',shell:'光壳',six:'六翼',tide:'极光'};
/* ---- 飘字 ---- */
const float=(cls,t,x,y)=>{const e=document.createElement('b');e.className=cls;e.textContent=t;e.style.left=x+'px';e.style.top=y+'px';$('fl').appendChild(e);setTimeout(()=>e.remove(),cls==='pp'?1000:760);while($('fl').children.length>26)$('fl').firstChild.remove()};
const scr=(x,y)=>[(x-V.cx)*V.sc+W/2,V.fy+y*V.sc];
const num=(d,v)=>{const[a,b]=d===Y?yxy():rxy(),[x,y]=scr(a+rnd(-220,220),b-rnd(150,520));float('dm'+(v>=60?' h':'')+(d===Y?' y':' r'),v,x,y)};
const pop=(d,t)=>{const[a,b]=d===Y?yxy():rxy(),[x,y]=scr(a,b-900);float('pp',t,clamp(x,70,W-70),Math.max(96,y))};
const big=t=>{const e=$('bg');e.textContent=t;e.className='';void e.offsetWidth;e.className='on'};
const combo=(a,d)=>{a.cc=(a.cct>0?a.cc:0)+1;a.cct=1.1;if(a.cc>1){const e=$(a===Y?'cy':'cr');e.firstChild.textContent=a.cc;e.className='cb on';e.firstChild.style.animation='none';void e.offsetWidth;e.firstChild.style.animation=''}};

/* ---- 图标：冰晶、羽毛、刀弧三种零件拼出来的 ---- */
const IC=(()=>{const f=n=>+n.toFixed(1),
 sh=(x,y,l,w,a=0,o=1)=>`<g transform="translate(${x} ${y}) rotate(${a})" opacity="${o}"><path d="M0 ${-l/2}L${w/2} ${f(l*.08)}L0 ${l/2}L${-w/2} ${f(l*.08)}Z"/><path class="k" d="M0 ${-l/2}L${w/2} ${f(l*.08)}L0 ${l/2}Z"/></g>`,
 ft=(x,y,l,w,a=0,o=1)=>`<g transform="translate(${x} ${y}) rotate(${a})" opacity="${o}"><path d="M0 ${-l/2}C${w} ${f(-l*.2)} ${f(w*.8)} ${f(l*.2)} ${f(w*.12)} ${f(l*.32)}L${f(-w*.12)} ${f(l*.32)}C${f(-w*.7)} ${f(l*.12)} ${f(-w*.62)} ${f(-l*.2)} 0 ${-l/2}Z"/><path class="k" d="M0 ${-l/2}C${w} ${f(-l*.2)} ${f(w*.8)} ${f(l*.2)} ${f(w*.12)} ${f(l*.32)}L0 ${f(l*.3)}Z"/><path class="s" d="M0 ${f(-l*.3)}L0 ${l/2}"/></g>`,
 cr=(R,w,a,sx=1)=>`<path transform="translate(24 24) rotate(${a}) scale(${sx} 1)" d="M${-R} 0A${R} ${R} 0 0 1 ${R} 0A${R} ${f(R-w)} 0 0 0 ${-R} 0Z"/>`,
 ln=(d,o=.75)=>`<path class="s" opacity="${o}" d="${d}"/>`,ring=(R,o=.8)=>`<circle class="s" cx="24" cy="24" r="${R}" opacity="${o}"/>`,S=n=>[...Array(n).keys()];
 const lance=(a,x=24,y=24,l=38)=>sh(x,y,l,5.5,a)+`<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 ${f(-l*.5)}L4.6 ${f(-l*.28)}L0 ${f(-l*.18)}L-4.6 ${f(-l*.28)}Z"/></g>`,
 blade=(a,x=24,y=24)=>`<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 -20L3.6 -13V8H-3.6V-13Z"/><path class="k" d="M0 -20L3.6 -13V8H0Z"/><path d="M-8 8.6H8L5.5 11.6H-5.5Z"/><path d="M-1.6 11.6H1.6V19H-1.6Z"/></g>`,
 wing=(x,m)=>S(4).map(i=>ft(x+m*(5+i*1.2),23+i*3.6,20-i*2.6,3.6,m*(28+i*24))).join('');
 return{atkL:cr(20,7,-38)+lance(45,25,25,34),atkS:cr(20,7,-38)+blade(45,26,26),atkR:cr(20,8,-140)+ft(23,25,30,6.4,-48),
 throw:lance(68,27,23,36)+ln('M4 34L15 29.6M3 40L20 33.4M9 26L15 23.6'),spike:sh(24,24,38,9,2)+sh(13,30,25,7,-14)+sh(35,30,25,7,15)+ln('M4 43H44',.6),
 rain:S(6).map(i=>sh([12,25,38,18,31,42][i],[13,9,14,30,27,34][i],[15,12,14,16,13,11][i],4,24)).join('')+ln('M7 43Q24 38 41 43',.6),
 dash:blade(78,28,23)+ln('M3 16H14M2 23H11M3 30H16'),shoot:S(5).map(i=>sh(24+15*Math.sin((i-2)*.52),27-15*Math.cos((i-2)*.52),20,5,(i-2)*30)).join(''),
 spk:ring(8,.9)+S(5).map(i=>sh(f(24+16*Math.sin(i*1.2566)),f(24-16*Math.cos(i*1.2566)),14,5.4,i*72)).join(''),
 storm:S(6).map(i=>`<g transform="rotate(${i*60} 24 24)">${sh(24,12,18,4)}${ln('M24 14L18.6 8.6M24 14L29.4 8.6',.95)}</g>`).join('')+ring(4.4,1),
 dodge:ln('M6 24H20',.5)+ln('M9 32H18M9 16H18',.4)+'<path d="M19 9L36 24L19 39L25 24Z"/><path opacity=".5" d="M30 9L46 24L30 39L36 24Z"/>',
 burst:ring(9,1)+S(8).map(i=>sh(f(24+16*Math.sin(i*.7854)),f(24-16*Math.cos(i*.7854)),12,4,i*45)).join(''),
 jumpY:'<path d="M24 4L37 21L24 15.6L11 21Z"/><path opacity=".55" d="M24 18L34 31L24 26.8L14 31Z"/>'+sh(15,40,10,4,-18)+sh(33,40,10,4,18)+sh(24,41,12,4),jumpR:'<path d="M24 5L32 17L24 13.4L16 17Z"/>'+wing(22,-1)+wing(26,1),
 dart:S(3).map(i=>ft(26,[14,24,34][i],28,4.6,-90,[.75,1,.75][i])).join('')+ln('M42 14H46M42 34H46',.5),call:S(6).map(i=>ft(f(24+17*Math.sin((i-2.5)*.42)),f(28-17*Math.cos((i-2.5)*.42)),17,3.8,180+(i-2.5)*24)).join('')+ln('M13 41Q24 36 35 41',.6),
 gust:ln('M5 17H30Q38 17 38 11Q38 6 33 6Q29 6 29 10',1)+ln('M5 25H39Q45 25 45 31Q45 36 40 36Q36 36 36 32',1)+ln('M9 33H25Q31 33 31 38Q31 42 27 42Q24 42 24 39',1),
 gale:S(5).map(i=>`<ellipse class="s" cx="${24+[0,2,-1,1,0][i]}" cy="${8+i*8}" rx="${18-i*3.6}" ry="${4.6-i*.7}" opacity="${1-i*.1}"/>`).join('')+ft(38,24,15,3.6,40)+ft(10,30,13,3.2,-50),
 cut:cr(20,8,-48)+cr(20,8,132)+ft(24,24,20,4.6,42),shell:ring(19,1)+S(6).map(i=>`<path class="s" transform="rotate(${i*60} 24 24)" opacity=".8" d="M24 24M24 17L30.1 20.5L36.5 16.8"/>`).join('')+sh(24,24,16,7),
 six:S(3).map(i=>ft(9+i*1.4,15+i*9,19-i*2,4,-62-i*24)+ft(39-i*1.4,15+i*9,19-i*2,4,62+i*24)).join('')+'<path d="M12 24Q24 13 36 24Q24 35 12 24Z"/><path class="h" d="M24 17.6Q27.4 24 24 30.4Q20.6 24 24 17.6Z"/>',
 tide:S(5).map(i=>`<path opacity="${[.6,.85,1,.85,.6][i]}" d="M${6+i*7.4} ${[16,10,6,9,15][i]}q4 3 5.4 0V${[34,38,41,37,33][i]}q-2.6 3 -5.4 0Z"/>`).join(''),
 toS:blade(0,24,24)+ln('M7 14Q3 24 8 34M41 14Q45 24 40 34',.8),toL:lance(0,24,24,42)+ln('M10 14Q6 24 11 34M38 14Q42 24 37 34',.8),
 toB:'<path d="M24 5A19 19 0 0 1 24 43A11 19 0 0 0 24 5Z"/>'+ring(19,.9)+ft(17,24,22,4.6,8),toW:'<path d="M24 5A19 19 0 0 0 24 43A11 19 0 0 1 24 5Z"/>'+ring(19,.9)+sh(31,24,16,6)}})();
const icon=s=>{const k=slot(me,s);return IC[k==='atk'?me===R?'atkR':Y.form==='L'?'atkL':'atkS':k==='jump'?me===Y?'jumpY':'jumpR':s==='alt'?me===Y?Y.form==='L'?'toS':'toL':R.form==='b'?'toW':'toB':k]||''};
/* ---- 按钮 ---- */
const SL=['atk','jump','dodge','skill','ult','m1','m2','m3','alt'],btn={};
const label=s=>{const k=slot(me,s);return s==='alt'?me===Y?Y.form==='L'?'换剑':'换枪':R.form==='b'?'流明':'黑羽':LB[k]};
const ui=()=>{if(!me)return;for(const s of SL){const k=icon(s),b=btn[s];b.firstChild.textContent=label(s);if(b._k!==k){b._k=k;b.children[1].innerHTML=k}}$('game').dataset.me=me===Y?'y':'r';$('fy').textContent=FORM[Y.form];$('fr').textContent=FORM[R.form];$('hu').dataset.r=R.form};
const J={x:0,y:0,id:null},keys={};
const loc=e=>turn?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY];
const act1=s=>{if(!me||paused||mode==='menu')return;
 if(s==='atk'){const ax=Math.abs(J.x),ay=Math.abs(J.y),up=J.y<-.55&&ay>ax,dn=J.y>.55&&ay>ax,bk=J.x*(me===Y?1:-1)<-.55&&ax>=ay,m=up?me===Y?'m3':'m2':dn?me===Y?'m2':'m3':bk?'m1':0;if(m&&!(me.cd[slot(me,m)]>0)){press(me,slot(me,m));return}}
 press(me,slot(me,s))};
SL.forEach(s=>{const b=document.createElement(IOS?'label':'button');if(IOS){b.htmlFor='tick';b.setAttribute('role','button')}b.className='ab '+s;b.innerHTML='<span></span><svg viewBox="0 0 48 48" aria-hidden="true"></svg><i></i>';btn[s]=b;$('pad').appendChild(b);let t=0,done=0;
 const up=()=>{clearTimeout(t);t=0;b.classList.remove('dn');if(s==='skill'&&me===R&&!done)act1(s);done=1};
 b.onpointerdown=e=>{if(!IOS){e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}}snd();b.classList.add('dn');done=0;const late=s==='skill'&&me===R;if(!late)act1(s);if(s==='atk'||late)t=setTimeout(()=>{if(done)return;done=1;press(me,slot(me,s==='atk'?'hold':'alt'))},320)};
 b.onpointerup=up;b.onpointercancel=()=>{done=1;up()};b.onclick=e=>{if(!e.detail)act1(s)}});
/* 摇杆：左半边哪里按下去，哪里就是中心 */
const jp=$('jz'),js=$('js'),jk=$('jk');
jp.onpointerdown=e=>{e.preventDefault();snd();if(J.id!==null)return;J.id=e.pointerId;try{jp.setPointerCapture(e.pointerId)}catch(_){}[J.ox,J.oy]=loc(e);J.ox=Math.max(66,J.ox);J.oy=clamp(J.oy,90,H-62);js.style.left=J.ox+'px';js.style.top=J.oy+'px';js.style.bottom='auto';js.className='on'};
jp.onpointermove=e=>{if(e.pointerId!==J.id)return;const[x,y]=loc(e);let a=(x-J.ox)/46,b=(y-J.oy)/46;const l=Math.hypot(a,b);if(l>1){a/=l;b/=l}J.x=a;J.y=b;jk.style.transform=`translate(${a*36}px,${b*36}px)`};
const jend=e=>{if(e.pointerId!==J.id)return;J.id=null;J.x=J.y=0;jk.style.transform='';js.className='';js.style.left=js.style.top=js.style.bottom=''};jp.onpointerup=jp.onpointercancel=jend;
const KM={h:'jump',j:'atk',k:'m1',l:'m2',';':'m3',u:'skill',o:'ult',p:'ult',' ':'dodge',q:'alt',i:'alt'};
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(k==='escape'&&mode!=='menu'){paused?resume():pause();return}if(!KM[k]&&!'awsd'.includes(k)&&!k.startsWith('arrow'))return;if(mode==='menu'||paused)return;e.preventDefault();snd();if(!e.repeat&&KM[k])act1(KM[k]);keys[k]=1;kj()});
addEventListener('keyup',e=>{delete keys[e.key.toLowerCase()];kj()});
const kj=()=>{if(J.id!==null)return;J.x=((keys.d||keys.arrowright)?1:0)-((keys.a||keys.arrowleft)?1:0);J.y=((keys.s||keys.arrowdown)?1:0)-((keys.w||keys.arrowup)?1:0)};
/* ---- 每帧刷新 ---- */
const sx=(e,v)=>{v=Math.max(0,v).toFixed(3);if(e._v!==v){e._v=v;e.style.transform=`scaleX(${v})`}};
function hud(dt){const nl=mode==="train"||mode==="fight"&&round===1&&clock>68;if($("game")._nl!==nl){$("game")._nl=nl;$("game").classList.toggle("nl",nl)}if(me)me.mx=mode==='menu'||flow>0?0:J.x;
 for(const[f,k]of[[Y,'y'],[R,'r']]){sx($('h'+k),f.hp/HP);sx($('g'+k),f.lag/HP);sx($('e'+k),f.en/100);$('e'+k).parentNode.classList.toggle('full',f.en>=100);if(f.cct>0&&(f.cct-=dt)<=0)$('c'+k).className='cb';const w=f.wins;if(f._w!==w){f._w=w;$('w'+k).innerHTML='<u class="'+(w>0?'on':'')+'"></u><u class="'+(w>1?'on':'')+'"></u>'}}
 sx($('zr'),R.frost/HP);const c=mode==='train'?'∞':Math.ceil(clock);if($('tm')._v!==c){$('tm')._v=c;$('tm').textContent=c;$('tm').className=c<=10?'lo':''}
 if(me)for(const s of SL){const k=slot(me,s),b=btn[s];let v=0;if(s==='ult')v=1-me.en/100;else{const c=me.cd[k]||0;v=CD[k]?c/CD[k]:0}v=clamp(v,0,1);const z=Math.ceil(v*60);if(b._z!==z){b._z=z;b.lastChild.style.background=z?`conic-gradient(#080414c4 ${v*360}deg,#0000 0)`:'none';b.classList.toggle('cd',z>0)}if(s==='ult'&&b._r!==(me.en>=100)){b._r=me.en>=100;b.classList.toggle('rdy',b._r)}if(s==='dodge'){const e=me.st==='hurt'&&me.cN>=4&&me.en>=40;if(b._e!==e){b._e=e;b.classList.toggle('rdy',e);b.firstChild.textContent=e?'挣脱':'闪避';b.children[1].innerHTML=e?IC.burst:IC.dodge;b._k=0}}}}
/* ---- 菜单 ---- */
const show=id=>{for(const i of['mn','ps','ed','hp'])$(i).hidden=i!==id;$('game').classList.toggle('mu',!!id)};
let pick='y',from='mn';const sel=()=>{for(const b of document.querySelectorAll('.cd2'))b.setAttribute('aria-pressed',b.dataset.c===pick);for(const b of document.querySelectorAll('#df button'))b.setAttribute('aria-pressed',b.dataset.d===diff)};
function showMenu(){mode='menu';paused=false;me=null;Y.wins=R.wins=0;reset();show('mn');sel()}
const start=m=>{snd();music(1);show(null);$('qt').hidden=m!=='train';play(pick==='y'?Y:R,m);ui()};
const pause=()=>{if(mode==='menu'||!$('ed').hidden)return;paused=true;show('ps')},resume=()=>{paused=false;show(null)};
function showEnd(w){const win=w===me;mode='menu';$('ed').dataset.f=w===Y?'y':w===R?R.form:'y';$('eh').textContent=!w?'平手':win?'赢了':'输了';$('et').textContent=!w?'谁也没让谁':w===Y?'尤利特拉站到了最后':'Raz 还飘在那儿，连裙子都没乱';show('ed')}
const on=(i,f)=>$(i).onclick=()=>{snd();f()};
document.querySelectorAll('.cd2').forEach(b=>b.onclick=()=>{snd();pick=b.dataset.c;sel()});document.querySelectorAll('#df button').forEach(b=>b.onclick=()=>{snd();diff=b.dataset.d;sel()});
on('go',()=>start('fight'));on('tr',()=>start('train'));on('pz',pause);on('qt',showMenu);on('rs',resume);on('ag',()=>start(lastM));on('bk',showMenu);on('ra',()=>{resume();start(mode)});on('bm',showMenu);
let lastM='fight';{const p=play;play=(f,m)=>{lastM=m;p(f,m)}}
const TB={y:[['普攻','连点。冰枪四段，冰剑五段'],['长按普攻','扫开一圈，枪剑互换'],['上 + 普攻','冰雨，淋湿了走不快'],['下 + 普攻','冰刺，能破防。拿剑时是冰棱'],['后 + 普攻','投枪。拿剑时是冲斩'],['冰环','五枚冰刺护身，挡打断，跟着普攻一起扎'],['大招','时停暴风雪']],r:[['普攻','连点三段，前两段能打很远，第三段冲过去翅扫加踢'],['长按普攻','飓风'],['上 + 普攻','羽阵，跟着普攻一枚枚射出去'],['下 + 普攻','气流，推开人，吹散冰雨和冰枪'],['后 + 普攻','飞羽'],['点技能','黑羽是双翼切割，能破防。流明是光壳，关住她，碎的时候一起算账'],['长按技能','黑羽和流明互换'],['大招','黑羽是六翼乱切，流明是极光，全场变慢，自己回血']]};
const help=f=>{from=f;$('hb').innerHTML=['y','r'].map(k=>`<section><h3>${k==='y'?'尤利特拉':'Raz'}</h3><dl>${TB[k].map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></section>`).join('')+'<section><h3>两个人都一样</h3><dl><dt>跳</dt><dd>能跳过冰刺、投枪和横扫。空中按普攻是下劈，按闪避是空中冲刺，各一次。在空中挨打会直接摔下来</dd><dt>破招</dt><dd>对方刚起手就打中他，伤害多四分之一</dd><dt>撞墙</dt><dd>被击飞撞到边上，再掉一截血</dd><dt>往后拉</dt><dd>防御。破防招挡不住</dd><dt>闪避</dt><dd>在被打中的那一下闪开，对方会变慢，你下一击更疼</dd><dt>挣脱</dt><dd>被连打时闪避键会亮，花 40 能量弹开对方</dd><dt>流明</dt><dd>一会儿没挨打就慢慢回血。冰伤的一部分回不来</dd><dt>黑羽</dt><dd>伤害更高</dd></dl></section>';show('hp')};
on('hl',()=>help('mn'));on('h2',()=>help('ps'));on('hx',()=>show(from));
const tg=()=>{$('mt').textContent='声音：'+(mute?'关':'开');$('mc').textContent='音乐：'+(mus?'开':'关');$('hd').textContent='画质：'+(HD?'高清':'流畅');$('sg').textContent='时辰：'+['越打越晚','黄昏','深夜'][NG.m]};
on('mt',()=>{mute=!mute;tg()});on('mc',()=>{mus^=1;tg()});on('sg',()=>{NG.m=(NG.m+1)%3;NG.v=ngT();try{localStorage.ngt=NG.m}catch(e){}tg()});on('hd',()=>{HD^=1;PR=1;size();tg()});
addEventListener('visibilitychange',()=>{if(document.hidden){pause();ac&&ac.suspend()}else if(ac)ac.resume()});addEventListener('contextmenu',e=>e.preventDefault());
/* ---- 配乐：现场合成的小循环，被打得越惨，鼓越密 ---- */
let mus=1,mt=0,mi=0,mT=0;const CH=[[57,60,64,69],[53,57,60,65],[55,59,62,67],[52,56,59,64]],hz=n=>440*2**((n-69)/12);
const music=()=>{if(mT)return;mT=setInterval(()=>{if(!ac||mute||!mus||paused||mode==='menu'||document.hidden||window.MUS&&MUS.ok){mt=0;return}const t=ac.currentTime,q=60/138/2;if(!mt||mt<t)mt=t+.06,mi&=~7;while(mt<t+.25){const a=mt-t,i=mi&7,c=CH[(mi>>3)%4],hot=Math.min(Y.hp,R.hp)<400,soft=frozen||sea>.3;
 if(!soft){if(i%4===0)tone(104,.42,.16,40,a);if(i===4)noise(1700,.7,.2,.13,900,a);if(i%2||hot)noise(7600,1.4,.06,.045,6500,a);tone(hz(c[0]-24+(i===6?7:0)),.17,q*.9,0,a,'triangle')}
 tone(hz(c[[0,2,3,2,1,2,3,1][i]]+12),soft?.05:.045,q*1.6,0,a,'triangle');if(!i)for(const n of c)tone(hz(n),.022,q*7.6,0,a,'sawtooth');mi++;mt+=q}},60)};

/* 苹果会把连点当成放大网页：手势全挡掉；万一还是放大了，自己弹回来 */
{const no={passive:false},menu=t=>t.closest&&t.closest(IOS?'.ov,#tp,.ab':'.ov,#tp');
 for(const k of['gesturestart','gesturechange','gestureend','dblclick'])document.addEventListener(k,e=>e.preventDefault(),no);
 document.addEventListener('touchmove',e=>{if(IOS&&e.target.closest&&e.target.closest('.ab'))return;if(e.touches.length>1||!(e.target.closest&&e.target.closest('#hb')))e.cancelable&&e.preventDefault()},no);
 document.addEventListener('touchend',e=>{if(!menu(e.target)&&e.cancelable)e.preventDefault()},no);
 const vv=window.visualViewport,mv=document.querySelector('meta[name=viewport]'),base=mv.content;let bz=0;
 if(vv)vv.addEventListener('resize',()=>{if(vv.scale<1.02||bz)return;bz=1;mv.content=base+',minimum-scale=1.0001';setTimeout(()=>{mv.content=base;scrollTo(0,0);bz=0;size()},120)})}

/* ---- 登场和收尾：开打前给两个人各一个镜头，打完给赢的人一个 ---- */
const plate=(n,s,f)=>{const e=$('np');e.dataset.f=f;e.innerHTML=`<small>${s}</small><strong>${n}</strong><hr>`;e.className='';void e.offsetWidth;e.className='on'},IN={on:0,t:0,p:0};
const shot=(f,y,z,v)=>{CM.s={f,y,z,v,t:0};CM.k=1};
const inEnd=()=>{if(!IN.on)return;IN.on=0;CM.s=null;$('np').className='';$('game').classList.remove('film');FE.t=-1;const n=k=>{big(k?k:'开始');$('bg').classList.toggle('cd',k>0);SF.hit(k?.45:1);flow=k?.62:0;if(k){kick+=26;flowF=()=>n(k-1)}};n(3)};
startRound=(o=>()=>{o();CM.s=null;$('np').className='';$('game').classList.remove('film');IN.on=0;if(round===1&&mode==='fight'&&!calm&&!window.NOFILM){$('bg').className='';flow=1e9;IN.on=1;IN.t=0;IN.p=0;IN.s=0;$('game').classList.add('film')}})(startRound);
const film=dt=>{if(!IN.on||paused)return;IN.t+=dt;const t=IN.t;
 if(IN.p===0){IN.p=1;shot(Y,-1330,2.05,-.10);plate('尤利特拉','冰之女神','y');SF.grow();SF.wind(1.6);const x=u0();for(let i=0;i<16;i++)add(i%2?9:17,x+rnd(-900,900),rnd(-2000,-300),rnd(40,120),rnd(40,120),rnd(1.4,2.4),hot(SN,1),{vx:rnd(-120,60),vy:rnd(40,160),vr:rnd(-2,2),fi:.3})}
 if(IN.p===1&&t>.22&&!IN.s){IN.s=1;spin()}
 if(IN.p===1&&t>1.75){IN.p=2;shot(R,-1290,1.72,-.06);blow(.55,1.35);plate('Raz','六翼天使','l');SF.wing();R.spT=1.15;R.rv+=7;add(14,RX,-900,2300,2300,.6,hot(LP,.25),{z:0})}
 if(IN.p===2&&t>3.75){R.spT=.95;inEnd()}};
hud=(o=>dt=>{film(dt);o(dt)})(hud);
$('game').addEventListener('pointerdown',()=>{if(IN.on&&IN.t>.25)inEnd()});
showEnd=(o=>w=>{if(!w||mode!=='fight'||window.NOFILM){o(w);return}const d=opp(w);w.inv=9;w.wins=2;$('game').classList.add('film');shot(w,w===Y?-1330:-1250,1.75,-.07);plate(w.name,'胜者',w===Y?'y':R.form);if(w===Y){if(!WN.ok||calm){SF.ice(1);SF.grow();glint(u0(),-1000,20,900);setTimeout(spin,350)}}else{SF.wing();feathers(RX+R.x,-1100,30,1700)}const fin_=()=>{Y.wins=R.wins=0;CM.s=null;CM.k=0;$('np').className='';$('game').classList.remove('film');o(w)};if(w===Y&&WN.ok&&!calm){winGo(fin_);return}if(w===R&&!calm){razGo(fin_);return}flow=2.6;flowF=fin_})(showEnd);
{const m=showMenu;showMenu=()=>{IN.on=0;CM.s=null;CM.k=0;$('np').className='';$('game').classList.remove('film');m()}}

/* ---- 尤利特拉赢了：碎掉的冰冠一片片飞回来，月亮升起，冰枪化成碎冰，转身，斜你一眼 ---- */
const WN={on:0,ok:0,t:0,c:0,p:0,B:0,s:0,done:null},
winEnd=()=>{if(!WN.on)return;const f=WN.done;WN.on=0;WN.done=null;moT=coldT=0;Y.wep=Y.wT=1;flow=0;flowF=null;f()},
winHead=()=>{const m=Y.pose==='L_win'?vfr().m:META.L_idle;return[u0()+m.kx-ORG[0],m.ky-ORG[1]-62]},
winGo=f=>{const lv=Y.hp>750?0:Y.hp>500?1:Y.hp>250?2:3;Object.assign(WN,{on:1,t:0,c:lv,p:0,s:0,B:lv?.55+lv*.42+.35:1.15,lv,done:f});Y.st='win';Y.act=null;Y.q=[];Y.cr=null;Y.form='L';Y.pose='L_idle';Y.old=null;Y.wep=Y.wT=1;Y.spk=null;Y.inv=99;SP.t=-1;SP.w=-99;slow=0;flow=1e9;flowF=null;coldT=.3;CM.s={f:Y,y:-1400,z:1.6,v:.05,t:0,dx:-300};CM.k=1;$('bg').className='';SF.grow();ui()},
winStep=dt=>{if(!WN.on||paused)return;WN.t+=dt;const t=WN.t,x=u0();SP.w=-99;
 if(rnd()<dt*26)add(9,x+rnd(-1500,1500),rnd(-2200,-1500),rnd(24,80),rnd(24,80),rnd(2,3.4),hot(SN,.95),{vx:rnd(-160,20),vy:rnd(220,520),vr:rnd(-2,2),fi:.3,z:rnd()<.4?2:0});
 if(t<WN.B){/* 一次飞回来一截 */
  const k=WN.p;if(k<WN.lv&&t>.45+k*.42&&WN.s===k){WN.s=k+1;const[a,b]=winHead();for(let i=0;i<13;i++){const g=rnd(TAU),d=rnd(420,900),l=rnd(.24,.34),q=rnd(60,150);add(2+(rnd(6)|0),a+Math.cos(g)*d,b+Math.sin(g)*d,q,q,l,hot(ICE,1.2),{vx:-Math.cos(g)*d/l,vy:-Math.sin(g)*d/l,r:rnd(TAU),vr:rnd(-14,14),fi:.2,z:2})}SF.gather&&SF.gather()}
  if(k<WN.lv&&t>.78+k*.42){WN.p++;WN.c--;const[a,b]=winHead(),e=WN.c===0;SF.lock?SF.lock(e):SF.ice(e?1.3:.6);glint(a,b,e?26:9,e?420:200);add(14,a,b,e?1100:520,e?900:420,.3,hot(CY,e?.8:.5),{z:2});add(16,a,b,90,70,.36,hot(CY,1.2),{gr:e?5:3,z:2});Y.sv+=e?1.6:.7;if(e){kick=0;shake=Math.max(shake,calm?0:7);buzz(3)}}
  if(!WN.lv&&!WN.s&&t>.35){WN.s=1;const[a,b]=winHead();glint(a,b,22,380);SF.lock?SF.lock(1):SF.ice(1)}
  return}
 if(WN.p<90){WN.p=90;Y.pose='L_win';Y.old=null;VT.p='';flash=calm?.06:.32;moT=1;coldT=.42;crack(x,1700,1.7,CY);wave(x,-300,.9);fog(x,-30,6,760);shards(x,-20,18,1500,.9,{dir:-1.57,arc:1.4});SF.ice(1.4);SF.wind(2.9);Y.gv+=9;CM.s={f:Y,y:-1030,z:1.04,v:0,t:0,dx:-380};CM.k=1}
 const u=t-WN.B,e=ease((u-1.1)/3.2);if(CM.s){CM.s.z=1.04+.46*e+.012*u;CM.s.y=-1030-285*e;CM.s.dx=-380+130*e}
 if(u>.60&&WN.p===90){WN.p=91;const m=vfr().m,g=(m.a+180)*D,px=x+m.gx-ORG[0],py=m.gy-ORG[1];Y.wep=Y.wT=0;for(let i=0;i<44;i++){const d=lerp(-560,1080,i/43),q=rnd(50,150);add(i%4===3?17:2+(rnd(6)|0),px+Math.cos(g)*d+rnd(-26,26),py+Math.sin(g)*d+rnd(-26,26),q,q,rnd(.8,1.7),hot(ICE,1.2),{vx:rnd(-240,160),vy:rnd(-260,120),g:rnd(120,420),r:rnd(TAU),vr:rnd(-6,6),tm:rnd(3,8),tp:rnd(6),z:i%3?2:0})}glint(px,py,16,520);SF.ice(1.1)}
 if(u>1.0&&WN.p===91){WN.p=92;SF.whoosh();Y.gv-=5}
 if(u>3.15&&WN.p===92){WN.p=93;const[a,b]=winHead();glint(a,b,14,300);SF.grow()}
 if(u>5.4)winEnd()};
hud=(o=>dt=>{winStep(dt);o(dt)})(hud);
$('game').addEventListener('pointerdown',()=>{if(WN.on&&WN.t>.5)winEnd()});
{const m=showMenu;showMenu=()=>{if(WN.on){WN.on=0;moT=coldT=0;Y.wep=Y.wT=1;Y.pose='L_idle';flow=0;flowF=null}m()}}

/* ---- Raz 赢了：懒得看你，拔一根羽毛吹过来，满屏都是 ---- */
const RW={on:0,t:0,n:0,p:0,done:null},
razOff=()=>{RW.on=0;FE.t=-1;FE.w=-6;duskT=auT=0;R.spT=.95;P=P.filter(p=>!p.big);flow=0;flowF=null},
razEnd=()=>{if(!RW.on)return;const f=RW.done;RW.done=null;flash=R.form==='l'?.3:.04;razOff();f()},
razGo=f=>{Object.assign(RW,{on:1,t:0,n:0,p:0,done:f});R.st='win';R.act=null;R.q=[];R.pose=R.form;R.old=null;R.y=R.yt=0;R.vx=0;R.mx=0;R.tw=0;R.eye=0;R.fea=null;R.inv=99;slow=0;flow=1e9;flowF=null;cur=R;$('bg').className='';CM.s={f:R,y:-1240,z:1.42,v:.045,t:0,dx:-330};CM.k=1;if(R.form==='b')duskT=.45;else auT=.7;R.spT=1.15;R.rv+=6;blow(.5,1.15)},
razStep=dt=>{if(!RW.on||paused)return;RW.t+=dt;const t=RW.t,l=R.form==='l',hx=RX+R.x-(l?240:430),hy=-900+R.y+R.z-(l?555:470);cur=R;
 if(t>1.36&&!RW.p){RW.p=1;SF.breath&&SF.breath();R.rv-=5}
 if(t>1.62){if(RW.p===1){RW.p=2;SF.swarm&&SF.swarm()}
  /* 越来越多、越来越近 */
  const k=clamp((t-1.62)/1.15,0,1);RW.n+=dt*(30+250*k*k);while(RW.n>1){RW.n--;const a=rnd(TAU),far=rnd()<.55-.3*k,v=rnd(300,1500)*(.6+k),q=far?rnd(110,230):rnd(280,560)*(1+1.3*k);add(FK(),(far?hx+rnd(-200,200):lerp(hx,RX+R.x-390,k)+rnd(-1900,1900)*k),hy+(far?rnd(-140,140):rnd(-800,850)*k),q,q*.5,rnd(1.4,2),l?[1.1,1.12,1.22]:[.62,.52,.80],{big:1,vx:Math.cos(a)*v-120,vy:Math.sin(a)*v*.7,gr:rnd(2.4,4.6)*(far?.8:1.2),r:rnd(TAU),vr:rnd(-3,3),tm:rnd(1.5,4),tp:rnd(TAU),fi:.12,z:2})}}
 if(t>3.05)razEnd()};
hud=(o=>dt=>{razStep(dt);o(dt)})(hud);
$('game').addEventListener('pointerdown',()=>{if(RW.on&&RW.t>.5)razEnd()});
{const m=showMenu;showMenu=()=>{if(RW.on)razOff();m()}}
