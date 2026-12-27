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
/* ---- 按钮 ---- */
const SL=['atk','jump','dodge','skill','ult','m1','m2','m3','alt'],btn={};
const label=s=>{const k=slot(me,s);return s==='alt'?me===Y?Y.form==='L'?'换剑':'换枪':R.form==='b'?'流明':'黑羽':LB[k]};
const ui=()=>{if(!me)return;for(const s of SL)btn[s].firstChild.textContent=label(s);$('game').dataset.me=me===Y?'y':'r';$('fy').textContent=FORM[Y.form];$('fr').textContent=FORM[R.form]};
const J={x:0,y:0,id:null},keys={};
const loc=e=>turn?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY];
const act1=s=>{if(!me||paused||mode==='menu')return;
 if(s==='atk'){const ax=Math.abs(J.x),ay=Math.abs(J.y),up=J.y<-.55&&ay>ax,dn=J.y>.55&&ay>ax,bk=J.x*(me===Y?1:-1)<-.55&&ax>=ay,m=up?me===Y?'m3':'m2':dn?me===Y?'m2':'m3':bk?'m1':0;if(m&&!(me.cd[slot(me,m)]>0)){press(me,slot(me,m));return}}
 press(me,slot(me,s))};
SL.forEach(s=>{const b=document.createElement(IOS?'label':'button');if(IOS){b.htmlFor='tick';b.setAttribute('role','button')}b.className='ab '+s;b.innerHTML='<span></span><i></i>';btn[s]=b;$('pad').appendChild(b);let t=0,done=0;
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
function hud(dt){if(me)me.mx=mode==='menu'||flow>0?0:J.x;
 for(const[f,k]of[[Y,'y'],[R,'r']]){sx($('h'+k),f.hp/HP);sx($('g'+k),f.lag/HP);sx($('e'+k),f.en/100);$('e'+k).parentNode.classList.toggle('full',f.en>=100);if(f.cct>0&&(f.cct-=dt)<=0)$('c'+k).className='cb';const w=f.wins;if(f._w!==w){f._w=w;$('w'+k).innerHTML='<u class="'+(w>0?'on':'')+'"></u><u class="'+(w>1?'on':'')+'"></u>'}}
 sx($('zr'),R.frost/HP);const c=mode==='train'?'∞':Math.ceil(clock);if($('tm')._v!==c){$('tm')._v=c;$('tm').textContent=c;$('tm').className=c<=10?'lo':''}
 if(me)for(const s of SL){const k=slot(me,s),b=btn[s];let v=0;if(s==='ult')v=1-me.en/100;else{const c=me.cd[k]||0;v=CD[k]?c/CD[k]:0}v=clamp(v,0,1);const z=Math.ceil(v*60);if(b._z!==z){b._z=z;b.lastChild.style.background=z?`conic-gradient(#0a0618b8 ${v*360}deg,#0000 0)`:'none';b.classList.toggle('cd',z>0)}if(s==='ult'&&b._r!==(me.en>=100)){b._r=me.en>=100;b.classList.toggle('rdy',b._r)}if(s==='dodge'){const e=me.st==='hurt'&&me.cN>=4&&me.en>=40;if(b._e!==e){b._e=e;b.classList.toggle('rdy',e);b.firstChild.textContent=e?'挣脱':'闪避'}}}}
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
const tg=()=>{$('mt').textContent='声音：'+(mute?'关':'开');$('mc').textContent='音乐：'+(mus?'开':'关');$('hd').textContent='画质：'+(HD?'高清':'流畅')};
on('mt',()=>{mute=!mute;tg()});on('mc',()=>{mus^=1;tg()});on('hd',()=>{HD^=1;PR=1;size();tg()});
addEventListener('visibilitychange',()=>{if(document.hidden){pause();ac&&ac.suspend()}else if(ac)ac.resume()});addEventListener('contextmenu',e=>e.preventDefault());
/* ---- 配乐：现场合成的小循环，被打得越惨，鼓越密 ---- */
let mus=1,mt=0,mi=0,mT=0;const CH=[[57,60,64,69],[53,57,60,65],[55,59,62,67],[52,56,59,64]],hz=n=>440*2**((n-69)/12);
const music=()=>{if(mT)return;mT=setInterval(()=>{if(!ac||mute||!mus||paused||mode==='menu'||document.hidden){mt=0;return}const t=ac.currentTime,q=60/138/2;if(!mt||mt<t)mt=t+.06,mi&=~7;while(mt<t+.25){const a=mt-t,i=mi&7,c=CH[(mi>>3)%4],hot=Math.min(Y.hp,R.hp)<400,soft=frozen||sea>.3;
 if(!soft){if(i%4===0)tone(104,.42,.16,40,a);if(i===4)noise(1700,.7,.2,.13,900,a);if(i%2||hot)noise(7600,1.4,.06,.045,6500,a);tone(hz(c[0]-24+(i===6?7:0)),.17,q*.9,0,a,'triangle')}
 tone(hz(c[[0,2,3,2,1,2,3,1][i]]+12),soft?.05:.045,q*1.6,0,a,'triangle');if(!i)for(const n of c)tone(hz(n),.022,q*7.6,0,a,'sawtooth');mi++;mt+=q}},60)};

/* 苹果会把连点当成放大网页：手势全挡掉；万一还是放大了，自己弹回来 */
{const no={passive:false},menu=t=>t.closest&&t.closest(IOS?'.ov,#tp,.ab':'.ov,#tp');
 for(const k of['gesturestart','gesturechange','gestureend','dblclick'])document.addEventListener(k,e=>e.preventDefault(),no);
 document.addEventListener('touchmove',e=>{if(IOS&&e.target.closest&&e.target.closest('.ab'))return;if(e.touches.length>1||!(e.target.closest&&e.target.closest('#hb')))e.cancelable&&e.preventDefault()},no);
 document.addEventListener('touchend',e=>{if(!menu(e.target)&&e.cancelable)e.preventDefault()},no);
 const vv=window.visualViewport,mv=document.querySelector('meta[name=viewport]'),base=mv.content;let bz=0;
 if(vv)vv.addEventListener('resize',()=>{if(vv.scale<1.02||bz)return;bz=1;mv.content=base+',minimum-scale=1.0001';setTimeout(()=>{mv.content=base;scrollTo(0,0);bz=0;size()},120)})}
