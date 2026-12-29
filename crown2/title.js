/* 标题页：左边飘雪和碎冰，右边落黑羽，月亮慢慢呼吸。点一下进菜单，声音也从这一下正式打开 */
{const tt=$('tt'),st=$('ts'),c=$('tc'),x=c.getContext('2d'),fx=new Image;fx.src='img/fx.webp';
/* 没有 WebGL2 的旧设备：游戏不会自己量尺寸，这里撑满，至少看得见封面和提示 */if(!gl){$('game').style.width='100%';$('game').style.height='100%'}
let on=1,w=1,h=1,sc=1,S_=1,l0=0,rdy=0;const A=[],N=calm?0:1,U=(a,b)=>a+Math.random()*(b-a);
/* 画面永远铺满、顶端对齐：枪尖和冰冠不能被切 */
const lay=()=>{if(!on)return;const W_=W>1?W:Math.max(innerWidth,innerHeight),H_=H>1?H:Math.min(innerWidth,innerHeight);if(W_===w&&H_===h)return;w=W_;h=H_;const s=S_=Math.max(w/2048,h/1152);st.style.width=2048*s+'px';st.style.height=1152*s+'px';st.style.left=(w-2048*s)/2+'px';sc=Math.min(2,devicePixelRatio||1);c.width=w*sc;c.height=h*sc};
const mk=(p,first)=>{const z=Math.random(),k=p.k=Math.random()<.5?(Math.random()<.24?1:0):2;p.z=.35+z*z*1.1;p.a=U(0,6.28);p.va=U(-.8,.8);p.f=U(0,6.28);p.vf=U(.8,2.2);p.n=Math.random()*3|0;p.x=k<2?U(-.05,.52):U(.46,1.06);p.y=first?U(-.1,1.05):-.12;p.vx=k<2?U(-.012,.02):U(-.03,.006);p.vy=(k===0?U(.035,.075):k===1?U(.05,.11):U(.04,.085))*(.6+p.z*.6);return p};
const SH=[[1076,95,162,58],[1328,88,158,74],[1088,355,135,65]];
const flake=s=>{x.lineWidth=Math.max(.7,s*.1);x.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3,X=Math.cos(a),Y_=Math.sin(a);x.moveTo(0,0);x.lineTo(X*s,Y_*s);for(const d of[-.6,.6]){x.moveTo(X*s*.58,Y_*s*.58);x.lineTo(X*s*.58+Math.cos(a+d)*s*.34,Y_*s*.58+Math.sin(a+d)*s*.34)}}x.stroke()};
const loop=t=>{if(!on)return;requestAnimationFrame(loop);lay();const dt=Math.min(.05,(t-l0)/1000||0);l0=t;x.setTransform(sc,0,0,sc,0,0);x.clearRect(0,0,w,h);const g=h/390;
 for(const p of A){p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.va*dt;p.f+=p.vf*dt;if(p.y>1.12)mk(p);const X=(p.x+Math.sin(p.f)*(p.k===2?.022:.006))*w,Y_=p.y*h;let e=Math.min(1,(p.y+.12)*6);/* 绕开两张脸，飘近了就淡掉 */for(const[u,v,q]of[[805,385,125],[1212,385,135]]){const d=Math.hypot((X-w/2)/S_+1024-u,Y_/S_-v);e*=Math.min(1,Math.max(0,(d-q)/70))}if(e<.02)continue;x.save();x.translate(X,Y_);
  if(p.k===0){x.rotate(p.a);x.globalAlpha=e*(.35+.5*Math.min(1,p.z));x.strokeStyle='#eaf6ff';flake((2+p.z*4.4)*g)}
  else if(fx.complete&&fx.naturalWidth){if(p.k===1){const r=SH[p.n],s=(9+p.z*17)*g;x.rotate(p.a);x.globalAlpha=e*.9;x.drawImage(fx,...r,-s,-s*r[3]/r[2],s*2,s*2*r[3]/r[2])}
   else{const s=(13+p.z*24)*g;x.rotate(p.a*.5+Math.sin(p.f)*.7);x.scale(1,.35+.65*Math.abs(Math.cos(p.f*.8)));x.globalAlpha=e*.95;x.drawImage(fx,1540,278,248,88,-s,-s*.355,s*2,s*.71)}}
  x.restore()}};
for(let i=0;i<(N?74:0);i++)A.push(mk({},1));lay();requestAnimationFrame(loop);
const poll=()=>{if(window.READY){rdy=1;$('tg').textContent='点一下，开始';tt.classList.add('rdy')}else if(/问题|打不开/.test($('ld').textContent)){$('tg').textContent=$('ld').textContent}else setTimeout(poll,120)};poll();
const go=()=>{if(!on||!rdy)return;rdy=0;snd();if(window.SND&&SND.live())SND.play('crown',.9,{ui:1});else SF.ice(1);tt.classList.add('out');setTimeout(()=>{on=0;tt.remove()},N?750:200)};
tt.addEventListener('pointerup',go);addEventListener('keydown',e=>{if(on&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.stopImmediatePropagation();go()}},true)}
