/* 规则、招式、特效。距离单位是「格」，场地宽 10 格 */
const C={w:[1,1,1],ice:[.55,.86,1],deep:[.2,.5,1],vio:[.45,.38,1],dark:[.13,.1,.3],red:[1,.16,.24],gold:[1,.83,.5],lum:[.5,.85,1],rock:[.72,.68,.86],pink:[1,.7,.85],rain:[.6,.78,1]};
/* 每种光的深色底 */
const DEEP=new Map([[C.ice,[.08,.4,1.3]],[C.lum,[.1,.45,1.4]],[C.vio,[.35,.08,1.3]],[C.red,[.9,.02,.25]],[C.gold,[1.2,.45,.05]],[C.rock,[.45,.25,.9]],[C.rain,[.1,.3,1.2]],[C.w,[.35,.5,1.2]]]),hot=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];
const HALF=5,HP=1000,CAP=450;
let W=null,TX={},A=null,B=null;
const world=()=>({t:0,hs:0,slow:0,stop:0,shake:0,flash:0,ca:0,tint:[1,1,1,0],tt:null,wave:[.5,.5,9,0],cam:{x:0,y:1.4,w:9,h:4.2,r:0,z:1},P:[],F:[],Z:[],pr:[],cut:null,over:0,dim:0,dimT:0,imp:0,impC:[1,1,1],zp:0,kx:0,ky:0,slc:null,witch:null});
const oth=f=>f===A?B:A,hitstop=t=>W.hs=Math.max(W.hs,t),shake=v=>W.shake=Math.max(W.shake,v);
/* ---- 粒子 ---- */
function pt(c,x,y,vx,vy,l,s,col,o){if(W.P.length>1900)W.P.shift();W.P.push({c,x,y,vx,vy,l,m:l,s,col,add:1,r:rnd(TAU),vr:0,g:0,dr:1.5,gr:0,h:1,a:1,...o})}
function burst(c,x,y,n,sp,l,s,col,o={}){while(n--){const a=o.dir!==undefined?o.dir+rnd(-1,1)*(o.arc||.6):rnd(TAU),v=sp*rnd(.2,1);pt(c,x+rnd(-.1,.1),y+rnd(-.1,.1),Math.cos(a)*v,Math.sin(a)*v,l*rnd(.5,1),s*rnd(.5,1.3),col,{vr:rnd(-6,6),...o})}}
const fx=o=>(W.F.push({t:0,...o}),o);
function wave(x,y,p=1){W.wv={x,y,t:0,p}}
/* 命中的火花 */
function spark(x,y,col,big=1,face=1){const L={live:1},H=hot(col,1.7);
 fx({k:'imp',x,y,r:Math.min(1,.74*big**.7),l:.14+.04*big,c:col,a:rnd(TAU),live:1});if(big>.8)fx({k:'shk',x,y,r:.95*big,l:.26+.08*big,c:col,a:rnd(TAU),live:1});fx({k:'floor',x,r:1.5*big,l:.3,c:col,live:1});
 burst('streak',x,y,9*big|0,15,.26,.95,H,{al:1,dr:4,dir:face>0?0:Math.PI,arc:.75,...L});burst('streak',x,y,5*big|0,9,.2,.6,H,{al:1,dr:3,...L});
 burst('dot',x,y,14*big|0,8,.65,.055,H,{g:-13,dr:.8,dir:face>0?.5:Math.PI-.5,arc:1.1,...L});if(big>1.3){for(let i=0;i<10;i++)pt('smoke',x+rnd(-.3,.3),y+rnd(-.3,.3),rnd(-3,3)+face*2,rnd(-1,3),.5,.5,col,{gr:2.4,a:.12,add:.7,dr:3,...L})}}
const iceHit=(x,y,n=1)=>{for(let i=0;i<9*n;i++){const a=rnd(TAU),v=rnd(2,7);pt('shard',x+Math.cos(a)*rnd(.1,.45),y+Math.sin(a)*rnd(.1,.45),Math.cos(a)*v,Math.sin(a)*v+1.5,rnd(.35,.7),rnd(.06,.17),[.78,.93,1],{add:.1,g:-14,vr:rnd(-9,9),live:1})}burst('flake',x,y,4*n|0,3,.8,.13,C.ice,{g:-2,live:1})};
const plume=(x,y,n,f,sp=4,o)=>{burst('dot',x,y,n>>1,sp,.7,.05,hot(f==='b'?C.vio:C.lum,1.8),{g:-3});return burst(f==='b'?'fb':'fw',x,y,n,sp,1.1,.32,C.w,{add:0,g:-1.6,dr:2,...o})};
const bits=(x,y,n,sp=3)=>{for(let i=0;i<n;i++)burst(rnd()<.5?'b0':'b1',x,y,1,sp,.8,.17,C.lum,{r:0,vr:0})};
const dust=(x,n=8)=>burst('smoke',x,.08,n,2,.6,.6,[.85,.82,.95],{add:.1,a:.5,gr:1.2,dir:Math.PI/2,arc:1.5});

/* ---- 人物 ---- */
function fighter(k,x,face){return{k,x,y:0,vx:0,vy:0,face,hp:HP,lag:HP,frost:0,en:0,form:'l',wep:'lance',wT:0,noW:0,wa:1.2,st:'free',act:null,at:0,ei:0,n:0,nT:0,stun:0,cN:0,cD:0,cd:{},wet:0,slow:0,spk:null,fea:null,shell:0,store:0,ice:0,guard:0,gT:0,inv:0,hurt:9,flash:0,sx:1,sy:1,lean:0,rot:0,dx:0,dy:0,buf:null,chg:0,pj:0,dash:0,dv:0,air:0,pose:'idle',pp:null,pT:9,gh:[],vis:1,rag:0,wins:0,ai:0}}
const P0=f=>(f.k==='y'?f.gown?'g_':'y_':f.form+'_')+f.pose;
/* 换装：冰从脚底往上长，头纱最后落下；时间到，从上往下碎成雪 */
const GUP=.62,GVEIL=.42,GDN=.3;
function dress(f,on){if(!!f.gown===on)return;f.gown=on;f.gT0=0;f.gOn=on;f.pp=null;f.cx=undefined;if(on){fx({k:'floor',x:f.x,r:1.9,l:.7,c:C.ice});fx({k:'cracks',x:f.x,l:.9,r:1.3,c:C.ice});Snd.play('shell')}else{Snd.play('shatter');fx({k:'ring',x:f.x,y:.05,r:1.5,l:.5,c:C.ice,flat:1});for(let i=0;i<46;i++){const u=rnd();pt(i%3?'flake':'shard',f.x+rnd(-1,1)*lerp(.75,.25,u),f.y+u*1.9,rnd(-1.6,1.6),rnd(.2,1.8),rnd(.8,1.7),i%3?rnd(.08,.2):rnd(.07,.16),i%2?C.w:[.6,.85,1.1],{g:-2.2,add:.35,vr:rnd(-4,4),dr:1.4})}}}
const gLine=f=>f.gOn?lerp(-.1,2.7,ease(Math.min(1,f.gT0/GUP))*.35+Math.min(1,f.gT0/GUP)*.65):lerp(2.7,-.1,Math.min(1,f.gT0/GDN)),gBusy=f=>f.gT0<(f.gOn?GUP:GDN);
function stepGown(f,dt){if(f.gT0===undefined)return;f.gT0+=dt;if(gBusy(f)&&f.st!=='down'){const y=f.y+gLine(f);for(let i=0;i<3;i++)pt(i?'flake':'dot',f.x+rnd(-.75,.75)*(1-y*.22),y+rnd(-.08,.08),rnd(-1,1),f.gOn?rnd(.4,2):rnd(-1,.3),rnd(.35,.8),i?rnd(.07,.17):.05,hot(C.ice,1.35),{g:-2,add:.6})}
 if(f.gown&&f.y<=.02&&Math.abs(f.vx)>.6&&rnd()<dt*34){pt('flake',f.x-Math.sign(f.vx)*rnd(.2,.8),rnd(.02,.12),-f.vx*.1,rnd(.1,.6),.7,rnd(.05,.12),hot(C.ice,1.3),{add:.6,dr:2});pt('streak',f.x-Math.sign(f.vx)*rnd(0,.6),rnd(-.05,.02),-f.vx*.15,0,.4,rnd(.4,.8),C.ice,{al:1,a:.35})}}
function setPose(f,p){if(f.pose===p)return;f.pp=P0(f);f.pose=p;f.pT=0;f.sx=.965;f.sy=1.035}
const canHurt=d=>d.inv<=0&&d.st!=='down'&&d.st!=='up'&&!W.over;
/* 一次伤害：连招第六下起递减，一套最多 450 */
function strike(a,d,o){
 if(d.dg>0&&!o.ult&&!o.t&&!W.over){perfect(d);return 0}if(!canHurt(d))return 0;const hx=o.x??d.x-a.face*.15,hy=o.y??d.y+1.25;let v=o.d;
 if(a.k==='r'&&a.form==='b'&&!o.ult&&!o.nb)v*=1.2;if(W.easy)v*=d.ai?1.3:.3;let crit=0;if(a.crit>0&&!o.ch&&!o.ult&&!o.t){v*=1.5;crit=1;a.crit=0;o={...o,big:Math.max(1.7,o.big||1),s:'heavy'}}
 if(d.st==='shell'){d.store=Math.min(160,d.store+v);d.flash=.06;burst('streak',hx,hy,5,5,.2,.4,C.gold,{al:1});Snd.play('block');return 1}
 const col=o.c||(a.k==='y'?C.ice:a.form==='b'?C.vio:C.lum);
 if(d.guard&&!o.gb&&!o.ult&&!o.t){v*=.2;d.hp=Math.max(1,d.hp-v);d.gT=.22;d.vx=a.face*(o.ch?.6:1.8);d.hurt=0;Snd.play('block');fx({k:'shield',f:d,l:.22,c:col});burst('streak',d.x+d.face*.4,hy,6,6,.2,.45,col,{al:1});hitstop(.03);buzz(1);a.en=Math.min(100,a.en+2);return 0}
 if(d.guard&&o.gb)say(d,'破防','#ffd9a0');
 if(o.t)v=o.d;else{if(!(d.st==='hit'||d.st==='air'||d.st==='ice')){d.cN=0;d.cD=0}d.cN++;if(!o.ult&&d.cN>=6)v*=Math.max(.4,1-.1*(d.cN-5))}
 let brk=false;if(d.cD+v>=CAP&&!o.t&&!W.show){v=Math.max(0,CAP-d.cD);brk=!o.ult}d.cD+=v;
 const was=d.hp;d.hp=Math.max(W.show?1:0,d.hp-v);d.hurt=0;d.flash=.06;if(o.ice&&d.k==='r'){d.frost=Math.min(HP*.9,d.frost+v*.4)}
 if(!o.ult&&!o.t)a.en=Math.min(100,a.en+(W.easy&&!a.ai?9:5));d.en=Math.min(100,d.en+3);combo(a,d);
 if(d.k==='y'&&d.hp>0){const q=h=>h>750?0:h>500?1:h>250?2:3;if(q(d.hp)!==q(was)){iceHit(d.x,d.y+2.3,1.6);Snd.play('shatter');say(d,'冰冠断了','#dff4ff')}}
 const B_=o.big||1,small=o.ch||o.ult&&!o.up;spark(hx,hy,col,small?.5:B_,a.face);if(o.ice)iceHit(hx,hy,small?.5:B_);if(a.k==='r'&&!o.ch)plume(hx,hy,small?3:6,a.form);
 num(d,v,B_>=1.5||crit,col);if(crit)say(a,'反击','#fff1c4');
 Snd.play(o.s||(B_>1.3?'heavy':a.k==='y'?'ice':'hit'));if(B_>1.3&&o.ice)Snd.play('ice');
 const hs=small?(o.hs??.03):Math.max(o.hs||0,.045+v*.0011+(B_>1.3?.05:0));hitstop(Math.min(.24,hs));W.vic=d;d.jit=small?.05:.07+.05*B_;shake(small?.05:(o.sh??.05)*1.15+.02);
 W.kx+=a.face*(small?.05:.13*B_);W.ky+=small?0:(o.up?.12:-.05)*B_;W.zp=Math.max(W.zp,small?.02:.05*B_);W.ca=Math.max(W.ca,small?.1:.28*B_);
 if(B_>=1.5){W.imp=.075;W.impC=col===C.red?[1,.8,.84]:col===C.vio?[.9,.86,1]:[.9,.97,1];W.dim=Math.max(W.dim,.45);W.slow=Math.max(W.slow,.16);wave(hx,hy,.8*B_)}
 buzz(B_>1.3?3:1);
 if(d.hp<=0){ko(a,d);return 1}
 /* 冰刺替她扛一次 */
 if(d.spk&&d.spk.n>0&&!o.ult&&!o.t&&d.st!=='air'&&d.st!=='hit'){d.spk.n--;iceHit(d.x,d.y+1.3,1.2);Snd.play('shatter');say(d,'冰刺挡下','#bfeaff');return 1}
 if(o.t)return 1;if(d.st==='ice'&&o.ult&&!o.up)return 1;
 cancel(d);if(o.up||brk||d.y>.05||d.st==='air'){d.st='air';d.vy=o.up||3.2;d.vx=a.face*(o.kb??1.5);d.stun=9;if(brk)d.inv=.1,d.brk=1}else{d.st='hit';d.stun=o.st||.36;d.vx=a.face*(o.kb??1.4)*1.25}
 setPose(d,'hit');d.pT=0;d.sx=1.1;d.sy=.91;d.lean=.16+.06*B_;if(!o.ch)dust(d.x,4);return 1}
/* 掐准时机闪掉：对面变慢，下一击加半倍 */
function perfect(f){if(W.witch)return;W.witch={f,t:1.15};f.crit=2.4;f.en=Math.min(100,f.en+15);f.inv=Math.max(f.inv,.4);say(f,'极限闪避','#fff1c4');Snd.play('witch');buzz(2);wave(f.x,f.y+1.2,1.3);W.dim=.5;W.ca=.7;W.zp=.1;fx({k:'shk',x:f.x,y:f.y+1.2,r:2.2,l:.5,c:f.k==='y'?C.ice:f.form==='b'?C.vio:C.lum,a:0,live:1})}
function cancel(f){if(f.st==='act'&&f.an==='ult'&&f.act&&f.act.d<90){f.st='free';W.stop=0;breakUlt(f)}f.dg=0;f.act=null;f.chg=0;f.pj=0;f.dash=0;f.buf=null;f.rot=0;f.vis=1}
function breakUlt(d){d.uE=0;d.gh=[];d.ghost=0;W.dimT=0;W.tt=null;W.slc=null;W.F=W.F.filter(e=>e.t<.02&&(e.k==='imp'||e.k==='shk'));const o=oth(d);if(o.st==='ice'){o.st='free';o.ice=0;o.bind=0}
 for(const p of W.P)if(p.uf||p.hold||p.c==='fb'||p.c==='fw'){p.uf=p.hold=0;p.vx=rnd(-1.2,1.2);p.vy=rnd(-.4,1.6);p.g=-rnd(3,6);p.dr=1.1;p.vr=rnd(-4,4);p.l=p.m=rnd(1.4,2.6)}else if(p.c==='streak')p.l=Math.min(p.l,.12);
 for(let i=0;i<44;i++)pt('shard',W.cam.x+rnd(-4.6,4.6),rnd(.4,4.3),rnd(-1,1),rnd(-.5,1),rnd(.9,1.8),rnd(.06,.2),d.k==='y'?C.ice:i%2?C.red:C.vio,{g:-7,add:.35,vr:rnd(-7,7),dr:.6});Snd.play('shatter')}
function ko(a,d){const u=d.st==='act'&&d.an==='ult'&&d.act&&d.act.d<90;cancel(d);d.st='air';d.vy=5;d.vx=a.face*3;d.dead=1;W.over=.001;W.winner=a;W.slow=1.6;shake(.35);W.flash=.35;W.imp=.16;W.dim=.75;W.zp=.2;W.witch=null;wave(d.x,d.y+1.2,1.4);Snd.play('ko');Snd.duck(.12);buzz(4);d.spk=d.fea=null;a.spk=null;W.stop=0;if(u)W.flash=.15;W.Z=[];
 if(d.k==='y'){d.crownless=1;iceHit(d.x,d.y+2.4,4);Snd.play('shatter')}else{plume(d.x,1.3,40,d.form,7);bits(d.x,1.3,24,5)}}
const gap=f=>(oth(f).x-f.x)*f.face;
function melee(f,r,o,h=1.7){const d=oth(f),g=gap(f);if(g>-.7&&g<r+.25&&Math.abs(d.y-f.y)<h)return strike(f,d,o);return 0}
const arc=(f,o)=>{const e=fx({k:'arc',f,x:f.x,y:f.y+1.25,face:f.face,l:.26,r:1.6,w:.8,a0:1.6,a1:-.9,c:f.k==='y'?C.ice:f.form==='b'?C.vio:C.lum,...o}),s=Math.sign(e.a1-e.a0),n=10+e.r*5|0;for(let i=0;i<n;i++){const a=lerp(e.a0,e.a1,rnd(.25,1)),q=e.r*rnd(.8,1.02),v=rnd(3,9);pt(f.k==='y'&&rnd()<.45?'flake':'dot',e.x+e.face*Math.cos(a)*q,e.y+Math.sin(a)*q*.72,e.face*-Math.sin(a)*s*v,Math.cos(a)*s*v,rnd(.2,.55),rnd(.03,.09),hot(e.c,1.7),{g:-3,dl:i/n*.05})}return e};
const lunge=(f,v)=>{f.vx=f.face*v};
const thr=(f,k,o)=>W.pr.push({f,k,x:f.x+f.face*.8,y:f.y+1.35,vx:f.face*16,vy:0,l:2,t:0,r:.45,face:f.face,...o});

/* ---- 招式。p: 第几秒换什么姿势，e: 第几秒发生什么，q: 几秒后能接下一招 ---- */
const cut=(r,d,o,a)=>f=>{if(o.big)fx({k:'floor',x:f.x+f.face*1.4,r:2.4,l:.4,c:C.ice});Snd.play(o.big?'big':'swing');arc(f,{r:r*.86,...a});melee(f,r,{d,ice:1,...o})};
const wing=f=>f.form==='b';
const MV={y:{
 n1:{d:.36,q:.2,p:[[0,'raise'],[.06,'slash']],e:[[.03,f=>lunge(f,2.2)],[.08,cut(3,28,{},{a0:1.9,a1:-.7})]]},
 n2:{d:.36,q:.2,p:[[0,'slash'],[.06,'cast']],e:[[.03,f=>lunge(f,2)],[.08,cut(3,28,{},{a0:-1,a1:1.4})]]},
 n3:{d:.38,q:.22,p:[[0,'cast'],[.07,'throw']],e:[[.04,f=>lunge(f,3)],[.09,f=>{Snd.play('swing');fx({k:'thrust',f,l:.2,len:3,c:C.ice});melee(f,3,{d:34,ice:1})}]]},
 n4:{d:.58,q:.42,p:[[0,'raise'],[.15,'slash']],e:[[.12,f=>lunge(f,4)],[.18,cut(3,50,{big:1.5,kb:6,up:2.6,hs:.09,sh:.12},{a0:2.3,a1:-1.1,w:1.2,l:.28})]]},
 s1:{d:.26,q:.14,p:[[0,'raise'],[.04,'slash']],e:[[.02,f=>lunge(f,4)],[.06,cut(2.1,22,{},{a0:1.8,a1:-.8,w:.6})]]},
 s2:{d:.26,q:.14,p:[[0,'slash'],[.04,'throw']],e:[[.02,f=>lunge(f,3.4)],[.06,cut(2.1,22,{},{a0:-1.1,a1:1.1,w:.6})]]},
 s3:{d:.26,q:.14,p:[[0,'cast'],[.04,'slash']],e:[[.02,f=>lunge(f,3.4)],[.06,cut(2.1,26,{},{a0:1.4,a1:-1.2,w:.6})]]},
 s4:{d:.28,q:.16,p:[[0,'slash'],[.05,'cast']],e:[[.02,f=>lunge(f,3.4)],[.07,cut(2.1,30,{},{a0:-1.3,a1:1.7,w:.7})]]},
 s5:{d:.56,q:.4,p:[[0,'raise'],[.13,'slash']],e:[[.1,f=>lunge(f,6)],[.16,cut(2.4,60,{big:1.7,kb:3.4,up:4.4,hs:.1,sh:.14},{a0:2.5,a1:-1.2,w:1.3,l:.3})]]},
 heavy:{d:.62,q:.42,p:[[0,'raise'],[.09,'slash']],e:[[.1,f=>{Snd.play('big');Snd.play('shatter');for(const a of[f.face,-f.face])fx({k:'arc',f,x:f.x,y:1,face:a,l:.36,r:2.5,w:1.4,a0:2.4,a1:-.6,c:C.ice});fx({k:'ring',x:f.x,y:.15,r:2.9,l:.45,c:C.ice,flat:1});for(let i=-7;i<8;i++)if(Math.abs(i)>1)fx({k:'spike',x:f.x+i*.38,l:.7,dl:Math.abs(i)*.02,h:(1.5-Math.abs(i)*.12)*rnd(.75,1.1)});fx({k:'magic',x:f.x,y:.04,l:.6,r:2.6,c:C.ice,flat:1});fx({k:'pillar',x:f.x,l:.3,c:C.ice,w:1.3});W.dim=Math.max(W.dim,.4);const d=oth(f);if(Math.abs(d.x-f.x)<2.75&&d.y<1.9)strike(f,d,{d:110,ice:1,big:2,up:6,kb:1.6,hs:.12,sh:.2});
  const h=hand(f);iceHit(h[0],h[1],3);f.wep='sword';f.wT=12;f.n=0;dress(f,true);fx({k:'forge',f,l:.5});say(f,'冰剑','#dff4ff')}]]},
 up:{cd:6,d:.5,q:.36,p:[[0,'cast']],e:[[.24,f=>{const d=oth(f);W.Z.push({k:'rain',f,x:clamp(d.x,-HALF,HALF),t:0,l:2.6,hit:0});fx({k:'magic',x:d.x,y:3.5,l:2.3,r:1.9,c:C.rain,flat:1});fx({k:'magic',x:d.x,y:.02,l:2.3,r:1.7,c:C.deep,flat:1});Snd.play('rain')}]]},
 down:{cd:4,d:.75,q:.58,p:[[0,'raise'],[.3,'slash']],e:[[.12,f=>{const x=f.x+f.face*clamp(gap(f),1.1,3.4);f.rx=x;fx({k:'crack',x,l:.5});dust(x,5)}],[.35,f=>{const x=f.rx;for(const[i,h,a]of[[0,1.75,0],[-.42,1.1,.32],[.45,1.25,-.28],[-.8,.6,.5],[.85,.7,-.5]])fx({k:'spire',x:x+i,h,a,l:.75,dl:Math.abs(i)*.05});dust(x,16);fx({k:'pillar',x,l:.45,c:C.rock,w:1.5});fx({k:'floor',x,r:2.6,l:.5,c:C.ice});fx({k:'cracks',x,l:1.1,r:1.7,c:C.ice});burst('dot',x,.3,34,9,.8,.06,hot(C.ice,1.8),{g:-14,dir:Math.PI/2,arc:.8});W.dim=Math.max(W.dim,.35);burst('rock',x,.3,18,7.5,1,.24,C.w,{add:0,g:-15,dir:Math.PI/2,arc:.9});Snd.play('rock');shake(.16);const d=oth(f);if(Math.abs(d.x-x)<.95&&d.y<.95)strike(f,d,{d:70,gb:1,up:5.6,kb:.8,big:1.6,hs:.12,sh:.2,c:C.rock,s:'heavy'})}]]},
 back:{cd:3,d:.62,q:.5,p:[[0,'raise'],[.2,'throw']],e:[[.2,f=>{f.noW=.6;thr(f,'lance',{d:80,o:{ice:1,big:1.4,kb:4.5,hs:.08,sh:.12,st:.45}});Snd.play('throw');lunge(f,-1.4)}]]},
 skill:{cd:14,d:.42,q:.28,p:[[0,'cast']],e:[[.12,f=>{f.spk={n:5,t:8,icd:0};Snd.play('shatter');Snd.play('shell');fx({k:'magic',x:f.x,y:.06,l:.8,r:1.5,c:C.ice,flat:1});iceHit(f.x,1.3,2);fx({k:'pillar',x:f.x,l:.6,c:C.ice,w:1.4});for(let i=0;i<40;i++){const a=rnd(TAU);pt('flake',f.x+Math.cos(a)*2,rnd(0,2.6),-Math.cos(a)*5,rnd(.5,2),.45,rnd(.06,.16),hot(C.ice,1.5),{dr:0})}W.dim=Math.max(W.dim,.35)}]]},
 air:{d:.4,q:.3,p:[[0,'raise'],[.07,'slash']],e:[[.09,f=>{Snd.play('swing');arc(f,{r:2.1,a0:1.8,a1:-1.3});melee(f,2.4,{d:40,ice:1,up:f.y>1?2:0},2.3)}]]},
 ult:{d:3.6,q:9,free:1,p:[[0,'cast'],[2.45,'raise'],[2.62,'slash']],e:[[0,f=>{const d=oth(f);W.stop=2.72;W.tt={c:[.5,.8,1.35,.72],l:2.8};W.dimT=.6;fx({k:'magic',x:W.cam.x,y:.02,l:2.75,r:4.3,c:C.ice,flat:1,live:1});fx({k:'magic',x:W.cam.x,y:4.1,l:2.75,r:4,c:C.deep,flat:1,live:1});fx({k:'cryst',f:d,l:2.68,live:1});for(let i=0;i<3;i++)fx({k:'shk',x:f.x,y:1.3,r:6+i*2,l:.6+i*.12,c:C.ice,a:i,live:1});cancel(d);d.st='ice';d.ice=2.75;d.guard=0;d.cN=0;d.cD=0;d.vx=d.vy=0;d.fea=null;setPose(d,'hit');Snd.play('stop');wave(f.x,1.4,2);W.flash=.35;fx({k:'clock',l:2.6});for(let i=0;i<150;i++)pt('flake',W.cam.x+rnd(-5,5),rnd(-.4,4.4),0,0,2.7,rnd(.05,.2),C.w,{live:1,hold:1,a:.9,add:.6})}],
  ...Array.from({length:8},(_,i)=>[.4+i*.245,f=>{const d=oth(f),u=rnd(.5,2),a=rnd(-.5,.5)+(i%2?Math.PI:0);fx({k:'blade',x:d.x,y:d.y+u,a,l:.22,live:1});for(let j=0;j<2;j++)fx({k:'fall',x:d.x+rnd(-1.6,1.6),l:.34,a:-1.57+rnd(-.35,.35),live:1});fx({k:'spike',x:d.x+rnd(-1.8,1.8),l:.8,h:rnd(.7,1.6),live:1});Snd.play('slash');strike(f,d,{d:f.uw?37.5:30,ult:1,ice:1,hs:.02,sh:.07,y:d.y+u});for(let j=0;j<46;j++)pt(j%3?'flake':'streak',W.cam.x-6*(i%2?1:-1),rnd(-.3,4.4),rnd(9,20)*(i%2?1:-1),rnd(-2,1),.9,j%3?rnd(.06,.24):rnd(.8,1.7),j%3?C.w:C.ice,{live:1,dr:0,al:j%3?0:1,a:j%3?.95:.6})}]),
  [2.66,f=>{const d=oth(f);W.stop=0;W.dimT=0;W.dim=.7;d.ice=0;d.st='hit';W.flash=.4;for(let i=0;i<46;i++){const a=rnd(TAU),v=rnd(4,17);pt('shard',d.x+Math.cos(a)*rnd(.6),d.y+1.2+Math.sin(a)*rnd(.8),Math.cos(a)*v,Math.sin(a)*v+2,rnd(.7,1.4),rnd(.15,.62),[.75,.93,1.1],{add:.25,g:-13,vr:rnd(-7,7),dr:.6})}for(let i=0;i<4;i++)fx({k:'shk',x:d.x,y:d.y+1.2,r:2.4+i*1.6,l:.45+i*.1,c:i&1?C.w:C.ice,a:i,live:1});fx({k:'pillar',x:d.x,l:.6,c:C.ice,w:1.9});W.slc={a:.35,t:.42,m:.42,o:.02};for(const p of W.P)if(p.hold){p.hold=0;p.vx=rnd(-7,7);p.vy=rnd(-2,6)}iceHit(d.x,d.y+1.2,6);fx({k:'arc',f,x:f.x,y:1.3,face:f.face,l:.4,r:3.4,w:2,a0:2.2,a1:-1,c:C.ice});Snd.play('shatter');Snd.play('heavy');wave(d.x,d.y+1.2,2);strike(f,d,{d:f.uw?100:80,ult:1,ice:1,big:2.4,up:6.5,kb:4,hs:.16,sh:.3});d.wet=0}]]}
},r:{
 n1:{d:.36,q:.2,p:[[0,'guard'],[.05,'slash']],e:[[.08,f=>{Snd.play('slash');arc(f,{r:1.1,l:.16,w:.5});thr(f,'cres',{d:24,vx:f.face*15,l:.4,s:1,o:{kb:1.2}})}]]},
 n2:{d:.36,q:.2,p:[[0,'slash'],[.05,'cast']],e:[[.08,f=>{Snd.play('slash');arc(f,{r:1.1,a0:-1.2,a1:1.4,l:.16,w:.5});thr(f,'cres',{d:24,vx:f.face*15,l:.4,s:-1,o:{kb:.6}})}]]},
 n3:{d:.82,q:.62,p:[[0,'dash'],[.24,'slash'],[.36,'kick']],e:[[.04,f=>{f.vx=f.face*Math.min(15,Math.max(3,(gap(f)-1)*9));Snd.play('dash')}],[.2,f=>{f.vx*=.15;f.flap=1;Snd.play('wind');arc(f,{r:1.9,w:1.1,a0:2.4,a1:-.9,l:.24});plume(f.x+f.face,1.4,8,f.form,5);melee(f,2,{d:30,kb:.4,st:.5})}],[.4,f=>{Snd.play('big');arc(f,{r:1.75,w:.9,a0:-1.7,a1:.5,l:.26,y:f.y+1.15});melee(f,2.1,{d:46,big:1.6,kb:6.5,up:3.4,hs:.1,sh:.14,s:'heavy'})}]]},
 heavy:{d:.7,q:.5,p:[[0,'raise'],[.05,'cast']],e:[[.06,f=>{f.flap=1;Snd.play('storm');W.dim=Math.max(W.dim,.4);fx({k:'magic',x:f.x+f.face,y:.02,l:.8,r:1.7,c:f.form==='b'?C.vio:C.lum,flat:1});W.Z.push({k:'storm',f,x:f.x+f.face*1.1,v:f.face*4.4,t:0,l:1.45,n:0,next:0,form:f.form});plume(f.x,1.3,14,f.form,6);say(f,'飓风羽刃',f.form==='b'?'#c9c4ff':'#d8f4ff')}]]},
 up:{cd:10,d:.46,q:.34,p:[[0,'cast']],e:[[.16,f=>{f.fea={n:6,t:8};Snd.play('feather');Snd.play('shell');for(let i=0;i<14;i++)pt(f.form==='b'?'fb':'fw',f.x+rnd(-1.4,1.4),rnd(3,4.6),0,-rnd(3,6),.6,.32,C.w,{add:0,dr:0});fx({k:'magic',x:f.x,y:3,l:.7,r:1.2,c:wing(f)?C.vio:C.lum,flat:1})}]]},
 down:{cd:5,d:.5,q:.36,p:[[0,'guard'],[.1,'slash']],e:[[.14,f=>{f.flap=1;Snd.play('wind');fx({k:'gust',f,x:f.x,face:f.face,l:.45});for(let i=0;i<30;i++)pt('streak',f.x+f.face*rnd(.2,1),rnd(.1,2.4),f.face*rnd(10,18),rnd(-.5,.5),.35,rnd(.5,1.1),C.w,{r:0,al:1,a:.5,dr:1});let cl=0;W.pr=W.pr.filter(p=>{if(p.f===f)return true;cl++;iceHit(p.x,p.y,1.5);return false});W.Z=W.Z.filter(z=>{if(z.f===f)return true;cl++;return false});if(cl)say(f,'吹散','#d8f4ff');melee(f,3.2,{d:25,kb:11,st:.4,c:C.w,hs:.04,s:'wind'})}]]},
 back:{cd:3,d:.5,q:.38,p:[[0,'guard'],[.12,'throw']],e:[[.14,f=>{Snd.play('feather');f.flap=1;for(let i=0;i<5;i++)thr(f,'fea',{d:15,vx:f.face*14*Math.cos((i-2)*.13),vy:Math.sin((i-2)*.13)*6,r:.32,dl:i*.02,form:f.form,o:{kb:1.1,st:.3,hs:.03,ch:1}})}]]},
 skill:{cd:12,d:.55,q:.42,p:[[0,'guard'],[.1,'cast']],e:[[.05,f=>fx({k:'magic',x:f.x+f.face*.7,y:1.5,l:.5,r:.8,c:C.gold})],[.3,f=>{const d=oth(f),g=gap(f);Snd.play('shell');fx({k:'thrust',f,l:.38,len:4.4,c:C.gold,w:2});W.dim=Math.max(W.dim,.35);for(let i=0;i<40;i++)pt('star',f.x+f.face*rnd(.6,1.2),1.4+rnd(-.4,.4),f.face*rnd(7,13),rnd(-2,2),.4,.3,C.gold);fx({k:'thrust',f,l:.3,len:4,c:C.gold});if(g>-.5&&g<4.2&&d.y<1.5&&d.st!=='ice'&&canHurt(d)){const s=d.spk&&d.spk.n>0;strike(f,d,{d:40,gb:1,c:C.gold,st:.5,kb:0});if(d.hp>0&&!s){cancel(d);d.st='shell';d.shell=1.8;d.store=0;d.vx=d.vy=0;setPose(d,'hit');say(d,'光壳','#fff1c4')}}}]]},
 wings:{cd:12,d:.72,q:.52,p:[[0,'guard'],[.22,'slash'],[.4,'cast']],e:[[.02,f=>{f.gather=.28}],[.2,f=>lunge(f,7)],[.28,f=>{f.flap=1;Snd.play('big');arc(f,{r:2.2,w:1.5,a0:2.3,a1:-.8,l:.26,c:C.vio});plume(f.x+f.face*1.4,1.4,12,'b',6);melee(f,2.5,{d:65,gb:1,big:1.5,kb:.5,st:.5,hs:.08,sh:.13})}],[.43,f=>{f.flap=1;Snd.play('big');arc(f,{r:2.2,w:1.5,a0:-1.5,a1:1.6,l:.26,c:C.red});plume(f.x+f.face*1.4,1.4,12,'b',6);melee(f,2.5,{d:65,gb:1,big:1.8,kb:4,up:4,hs:.11,sh:.18,s:'heavy'})}]]},
 swap:{cd:5,d:.42,q:.28,p:[[0,'guard'],[.1,'idle']],e:[[.1,f=>{const o=f.form;f.form=o==='l'?'b':'l';Snd.play('morph');plume(f.x,1.4,26,f.form,7);bits(f.x,1.5,26,6);{const c=f.form==='b'?C.vio:C.lum;fx({k:'shk',x:f.x,y:1.2,r:2.8,l:.5,c,a:0});fx({k:'pillar',x:f.x,l:.5,c,w:2});fx({k:'magic',x:f.x,y:.02,l:.8,r:2,c,flat:1});W.dim=Math.max(W.dim,.5);W.zp=.08}f.flash=.12;f.flap=1;f.grow=0;wave(f.x,1.3,.8);const d=oth(f);if(Math.abs(d.x-f.x)<2.1&&d.y<2.2)strike(f,d,{d:30,nb:1,kb:7,st:.4,x:(d.x+f.x)/2})}]]},
 air:{d:.46,q:.34,p:[[0,'kick']],e:[[.02,f=>{f.vx=f.face*6;f.vy=-4.5}],[.08,f=>{Snd.play('big');arc(f,{r:1.6,a0:-1.5,a1:.4,y:f.y+1});melee(f,2.1,{d:40,up:f.y>1?2:0,s:'hit'},2.3)}]]},
 ult:{d:2.9,q:9,free:1,p:[[0,'cast'],[.85,'slash'],[1.1,'cast'],[1.35,'kick'],[1.6,'slash'],[1.85,'cast'],[2.2,'guard'],[2.35,'slash']],e:[[0,f=>{f.form='b';f.grow=0;f.uE=1;f.flap=1;W.tt={c:[1,.62,1.12,.5],l:2.6};W.dimT=.84;fx({k:'magic',x:W.cam.x,y:2,l:2.5,r:4.4,c:C.red});fx({k:'magic',x:W.cam.x,y:.02,l:2.5,r:3.8,c:C.vio,flat:1});fx({k:'shk',x:f.x,y:1.4,r:6,l:.7,c:C.vio,a:0});Snd.play('storm');wave(f.x,1.4,1.6);const d=oth(f);d.cN=0;d.cD=0;for(let i=0;i<110;i++)pt('fb',W.cam.x+rnd(-5.4,5.4),rnd(0,4.4),rnd(-.3,.3),rnd(-.15,.15),2.5,rnd(.18,.5),C.w,{add:0,dr:0,vr:rnd(-.6,.6),uf:1})}],
  ...Array.from({length:12},(_,i)=>[.85+i*.108,f=>{const d=oth(f);if(!i){cancel(d);d.st='ice';d.ice=1.5;d.bind=1;setPose(d,'hit')}const u=rnd(.4,2.1);for(let j=0;j<2;j++){const q=rnd(TAU);fx({k:'arc',f,x:d.x+Math.cos(q)*.4,y:d.y+1.2+Math.sin(q)*.4,face:rnd()<.5?1:-1,l:.3,r:rnd(1.3,2.8),w:rnd(.6,1.2),a0:q,a1:q+rnd(1.8,3)*(rnd()<.5?1:-1),c:j?C.red:C.vio})}for(let j=0;j<3;j++)fx({k:'blade',x:d.x+rnd(-.5,.5)*(j*4+1),y:d.y+(j?rnd(0,3):u),a:rnd(TAU),l:.24,c:j&1?C.red:C.vio,len:rnd(3,8)});for(const p of W.P)if(p.uf&&rnd()<.35){const a=Math.atan2(d.y+1.2-p.y,d.x-p.x);p.vx=Math.cos(a)*20;p.vy=Math.sin(a)*20;p.r=a;p.vr=0;p.uf=0;p.l=.35}
   f.x=clamp(d.x+(i%2?1.5:-1.5)*rnd(.8,1.3),-HALF,HALF);f.face=Math.sign(d.x-f.x)||1;f.y=i%3?rnd(0,1.4):0;f.ghost=.3;Snd.play('slash');strike(f,d,{d:22,ult:1,hs:.012,sh:.06,y:d.y+u,c:i%2?C.red:C.vio})}]),
  [2.38,f=>{const d=oth(f);f.y=0;d.ice=0;d.st='hit';W.dimT=0;W.dim=.85;W.flash=.25;W.ca=1;W.slc={a:.72,t:.6,m:.6,o:.045};for(let i=0;i<3;i++)fx({k:'shk',x:d.x,y:d.y+1.2,r:2.6+i*1.8,l:.5+i*.1,c:i&1?C.red:C.vio,a:i,live:1});fx({k:'pillar',x:d.x,l:.6,c:C.red,w:2.6});for(const a of[.7,-.7])fx({k:'blade',x:d.x,y:d.y+1.2,a,l:.45,c:C.red,len:12,w:2});plume(d.x,1.2,50,'b',10);Snd.play('heavy');Snd.play('shatter');wave(d.x,d.y+1.2,2);strike(f,d,{d:76,ult:1,big:2.4,up:6,kb:4,hs:.16,sh:.3,c:C.red});f.uE=0}]]}
}};
function begin(f,n){const m=MV[f.k][n];f.act=m;f.an=n;f.at=0;f.ei=0;f.pi=0;f.st='act';f.chg=0;f.guard=0;f.dash=0;f.pj=0;if(m.cd)f.cd[n==='wings'?'skill':n]=m.cd;if(!m.free||n==='ult'){f.face=Math.sign(oth(f).x-f.x)||f.face}setPose(f,m.p[0][1])}
function doUlt(f){f.en=0;f.uw=oth(f).wet>0;cancel(f);f.st='act';f.act={d:99,q:99,p:[[0,'cast']],e:[]};f.at=0;f.ei=f.pi=0;W.cut={f,t:0};Snd.play('cut');Snd.duck(.06);buzz(3)}
const ready=f=>f.st==='free'||f.st==='act'&&f.at>=f.act.q;
/* 命令：atk heavy up down back skill swap ult jump dashf dashb */
function command(f,c){
 if(W.over||W.cut||W.lock)return false;
 if(c==='ult'){if(f.en<100||W.stop>0||!(ready(f)||f.st==='act'&&f.an!=='ult')||W.Z.some(z=>0))return false;doUlt(f);return true}

 if(c==='dodge'){if(f.cd.dodge>0||!(f.st==='free'||f.st==='act'&&f.an!=='ult'&&f.act.d<90)||W.stop>0&&W.over)return false;const s=Math.abs(f.dx)>.3?Math.sign(f.dx):-f.face;f.act=null;f.st='free';f.chg=0;f.pj=0;f.dash=0;f.n=0;f.cd.dodge=.75;f.dg=.3;f.inv=Math.max(f.inv,.36);f.dv=s*(f.k==='y'?9.2:10.6);f.vy=Math.min(f.vy,0);f.ghost=.3;Snd.play('dodge');const cc=f.k==='y'?C.ice:f.form==='b'?C.vio:C.lum;if(f.k==='y')iceHit(f.x,f.y+1.2,1.5);else{plume(f.x,f.y+1.2,9,f.form,4);bits(f.x,f.y+1.2,8,3)}for(let i=0;i<12;i++)pt('streak',f.x,f.y+rnd(.2,2.2),f.dv*rnd(.5,1.4),0,.3,rnd(.6,1.3),hot(cc,1.4),{al:1,a:.7,dr:1});dust(f.x,5);return true}
 if(!ready(f)||f.pj>0&&c!=='up'&&c!=='ult')return false;const g=f.y<=.02;
 if(c==='atk'){if(!g){if(f.air)return false;f.air=1;begin(f,'air');return true}
  if(f.k==='y'){const s=f.wep==='sword',N=s?5:4;f.n=f.nT>0&&f.n<N?f.n+1:1;begin(f,(s?'s':'n')+f.n)}else{f.n=f.nT>0&&f.n<3?f.n+1:1;begin(f,'n'+f.n)}f.nT=.55+f.act.d;return true}
 if(c==='heavy'){if(!g)return false;f.n=0;begin(f,'heavy');return true}
 if(c==='up'||c==='down'||c==='back'){if(f.cd[c]>0||!g&&c==='down')return command(f,'atk');f.n=0;f.pj=0;begin(f,c);return true}
 if(c==='skill'){if(f.cd.skill>0)return false;f.n=0;begin(f,f.k==='r'&&f.form==='b'?'wings':'skill');return true}
 if(c==='swap'){if(f.k!=='r'||f.cd.swap>0)return false;begin(f,'swap');return true}
 if(c==='jump'){if(!g||f.st!=='free')return false;f.pj=.085;return true}
 if(c==='dodge'){return false}
 if(c==='dashf'||c==='dashb'){if(!g)return false;f.st='free';f.act=null;f.dash=.24;f.dv=(c==='dashf'?1:-1)*f.face*(f.k==='y'?8:11);if(c==='dashb')f.inv=.16;Snd.play('dash');dust(f.x,4);return true}
 return false}
function threat(f){const d=oth(f);return d.st==='act'&&Math.abs(d.x-f.x)<4.6&&d.at<(d.act.q||9)||W.pr.some(p=>p.f===d&&Math.abs(p.x-f.x)<3.4)||W.Z.some(z=>z.f===d&&z.k==='storm')}
/* ---- 每一步 ---- */
function stepF(f,dt){
 const d=oth(f);f.pT+=dt;f.flash-=dt;f.sx+=(1-f.sx)*Math.min(1,dt*13);f.sy+=(1-f.sy)*Math.min(1,dt*13);f.grow=Math.min(1,(f.grow??1)+dt*3.5);f.flapV=lerp(f.flapV||0,f.flap?1:0,Math.min(1,dt*18));if(f.flapV>.85)f.flap=0;f.gather=Math.max(0,(f.gather||0)-dt);
 if(f.ghost>0){f.ghost-=dt;if((f.gt=(f.gt||0)-dt)<0){f.gt=.035;f.gh.push({p:P0(f),x:f.x,y:f.y,face:f.face,l:.26,rot:f.lean+f.rot})}}for(const g of f.gh)g.l-=dt;f.gh=f.gh.filter(g=>g.l>0);
 if(W.stop>0&&f.st==='ice'){f.ice-=dt;return}
 for(const k in f.cd)f.cd[k]-=dt;f.inv-=dt;f.hurt+=dt;f.crit=(f.crit||0)-dt;f.wet-=dt;f.slow-=dt;f.noW-=dt;f.gT-=dt;if(f.nT>0)f.nT-=dt;
 if(f.wep==='sword'&&!W.over&&(f.wT-=dt)<=0&&f.st!=='act'&&f.st!=='down'){f.wep='lance';fx({k:'forge',f,l:.5});iceHit(...hand(f),1);if(!f.dead)dress(f,false)}
 stepGown(f,dt);
 if(f.k==='r'&&f.form==='l'&&f.hurt>3&&f.hp>0&&!W.over&&f.hp<HP-f.frost){f.hp=Math.min(HP-f.frost,f.hp+12*dt);f.heal=1;if(rnd()<dt*14)pt(rnd()<.5?'b0':'b1',f.x-f.face*rnd(.2,1.4),rnd(1,2.4),0,.7,.8,.13,C.lum,{r:0,dr:0})}else f.heal=0;
 /* 展示：能量一直满，冷却几乎没有，木桩一秒没挨打就回满 */
 if(W.show&&me&&!W.lock){if(f===me){if(!(f.st==='act'&&(f.an==='ult'||f.act.d>90)))f.en=Math.min(100,f.en+dt*160);for(const k in f.cd)f.cd[k]=Math.min(f.cd[k],.6)}else{f.dx=f.dy=0;f.en=0;if(f.hurt>1&&f.hp<HP){f.hp=Math.min(HP,f.hp+dt*1500);f.frost=Math.max(0,f.frost-dt*1500)}}}
 if(f.spk){f.spk.t-=dt;f.spk.icd-=dt;if(f.spk.t<=0||f.spk.n<=0){if(f.spk.n>0)burst('shard',f.x,1.3,8,2,.5,.18,C.w,{add:.2,g:-9});f.spk=null}}
 if(f.fea&&(f.fea.t-=dt)<=0)f.fea=null;
 if(f.wet>0&&rnd()<dt*16)pt('dot',f.x+rnd(-.35,.35),f.y+rnd(.4,2.1),0,-1.6,.4,.045,C.rain,{g:-6,add:.3});
 if(f.en>=100&&!W.over){const c=f.k==='y'?C.ice:f.form==='b'?C.red:C.lum;if(rnd()<dt*42)pt('streak',f.x+rnd(-.6,.6),f.y+rnd(0,.5),0,rnd(2,4.5),.5,rnd(.4,.9),hot(c,1.5),{al:1,a:.8,dr:0})}
 if(f.k==='r'&&f.form==='b'&&rnd()<dt*7)pt('fb',f.x-f.face*rnd(.3,1.4),f.y+rnd(1.4,2.7),rnd(-.6,.6),-.3,1.6,rnd(.14,.26),C.w,{add:0,g:-.5,vr:rnd(-2,2)});
 if(f.k==='y'&&rnd()<dt*14)pt('flake',f.x+rnd(-.9,.9),f.y+rnd(.1,2.4),rnd(-.2,.2),-.35,1.2,rnd(.03,.09),hot(C.ice,1.4),{dr:0,a:.8});
 const spd=(f.k==='y'?2.2:3.5)*(f.slow>0?.65:1);f.guard=0;let tl=0;
 if(f.st==='free'){
  if(f.y<=.02&&!(f.dg>0))f.face=Math.sign(d.x-f.x)||f.face;const back=f.dx*f.face<-.4;
  if(f.dg>0){f.dg-=dt;f.vx=f.dv*(f.dg>.06?1:.35);f.y=Math.max(0,f.y);f.vy=Math.max(f.vy,0);const fw=f.dv*f.face>0;setPose(f,f.k==='y'?'jump':fw?'dash':'jump');tl=fw?-.2:.16;f.sx=1.06;f.sy=.95}
  else if(f.pj>0){f.pj-=dt;f.sy=.94;f.sx=1.04;if(f.pj<=0){f.vy=7.2;f.y=.03;f.vx=f.dx*(f.k==='y'?2.7:3.9);f.air=0;Snd.play('jump');dust(f.x,5)}}
  else if(f.y>.02){setPose(f,'jump');f.vx=lerp(f.vx,f.dx*(f.k==='y'?2.7:3.9),dt*2)}
  else if(f.dash>0){f.dash-=dt;f.vx=f.dv;f.ghost=.08;setPose(f,f.k==='y'?'jump':f.dv*f.face>0?'dash':'jump');tl=f.dv*f.face>0?-.12:.1}
  else if(f.chg>0){f.vx*=.8;setPose(f,f.k==='y'?'raise':'guard');const h=hand(f);if(rnd()<.8){const a=rnd(TAU);pt(f.k==='y'?'flake':f.form==='b'?'fb':'fw',h[0]+Math.cos(a),h[1]+Math.sin(a),-Math.cos(a)*4,-Math.sin(a)*4,.24,.2,f.k==='y'?C.ice:C.w,{dr:0,add:f.k==='y'?1:0})}}
  else{const v=f.dx*spd*(back?.72:1);f.vx=lerp(f.vx,v,Math.min(1,dt*14));f.guard=back&&!W.over?1:0;if(f.gT>0){f.guard=1;f.vx*=.9}
   if(f.guard&&(threat(f)||f.gT>0))setPose(f,'guard');else if(f.dy<-.55){setPose(f,'guard');f.sy=lerp(f.sy,.9,.3);f.sx=lerp(f.sx,1.03,.3);f.vx*=.6}else setPose(f,W.over&&W.winner===f?(W.over>1.3?'cast':'idle'):'idle');tl=-f.vx*f.face*.028;f.step=(f.step||0)+Math.abs(f.vx)*dt}
 }else if(f.st==='act'){const m=f.act;f.at+=dt;while(f.pi<m.p.length&&f.at>=m.p[f.pi][0]){setPose(f,m.p[f.pi][1]==='raise'&&f.k==='r'?'guard':m.p[f.pi][1]==='throw'&&f.k==='r'?'slash':m.p[f.pi][1]);f.pi++}
  while(f.act===m&&f.ei<m.e.length&&f.at>=m.e[f.ei][0]){const e=m.e[f.ei++][1];e(f)}
  if(f.y<=.02&&f.dash<=0)f.vx*=Math.exp(-dt*6);if(f.act===m&&f.at>=m.d){f.act=null;f.st='free';f.uE=0;if(f.an==='ult'){Snd.duck(.55,.4)}}tl=f.pose==='slash'?-.05:0}
 else if(f.st==='hit'){f.vx*=Math.exp(-dt*5);tl=.05;if((f.stun-=dt)<=0){f.st='free';f.vx=0}}
 else if(f.st==='air'){setPose(f,'hit');f.rot=lerp(f.rot,.75,dt*5);if(f.y<=0&&f.vy<=0){f.y=0;f.st='down';f.stun=f.dead?99:.55;f.rot=0;setPose(f,'fall');f.wb=0;dust(f.x,18);fx({k:'cracks',x:f.x,l:.8,r:1.2,c:C.rock});fx({k:'ring',x:f.x,y:.05,r:1.6,l:.35,c:C.rock,flat:1});W.ky-=.12;Snd.play('down');shake(.12);f.sy=.72;f.sx=1.16;f.brk=0}}
 else if(f.st==='down'){f.vx*=Math.exp(-dt*7);if((f.stun-=dt)<=0){f.st='up';f.stun=.24;setPose(f,'jump');f.inv=.55}}
 else if(f.st==='up'){f.vx=0;f.sy=lerp(.7,1,1-f.stun/.24);if((f.stun-=dt)<=0){f.st='free';f.cN=0;f.cD=0}}
 else if(f.st==='shell'){f.vx=0;if((f.shell-=dt)<=0){const s=f.store;f.st='hit';f.stun=.3;burst('star',f.x,f.y+1.2,30,8,.6,.4,C.gold);burst('shard',f.x,f.y+1.2,24,8,.7,.3,C.gold,{g:-10});Snd.play('shatter');fx({k:'ring',x:f.x,y:f.y+1.2,r:2.2,l:.4,c:C.gold});if(s>0){f.store=0;const a=d;strike(a,f,{d:s/(a.form==='b'&&a.k==='r'?1.2:1),c:C.gold,big:1.8,up:3.4,kb:2.5,hs:.1,sh:.16})}}}
 else if(f.st==='ice'){f.vx=0;f.vy=0;if((f.ice-=dt)<=0){f.st='free'}}
 /* 位置 */
 const hold=f.st==='shell'||f.st==='ice'||f.st==='act'&&f.an==='ult';if(!hold){if(f.y>0||f.vy>0){f.vy-=(f.st==='air'?13:17)*dt;f.y=Math.max(0,f.y+f.vy*dt);if(f.y<=0&&f.st!=='air'){f.vy=0;dust(f.x,4);f.sy=.92;f.sx=1.05;f.air=0;if(f.st==='act'&&f.an==='air'){f.act=null;f.st='free'}}}}
 if(f.st==='air'&&Math.abs(f.x+f.vx*dt)>=HALF&&Math.abs(f.vx)>2.2&&!f.wb){f.wb=1;const s=Math.sign(f.x);fx({k:'shk',x:s*HALF,y:f.y+1.1,r:1.8,l:.4,c:C.w,a:0});fx({k:'imp',x:s*HALF,y:f.y+1.1,r:1.4,l:.2,c:C.w,a:1});f.vx*=-.35;f.vy=3.4;hitstop(.09);shake(.2);W.ca=.5;W.zp=.08;Snd.play('wall');say(f,'撞墙','#fff')}
 f.x=clamp(f.x+f.vx*dt,-HALF,HALF);f.lean=lerp(f.lean,tl,Math.min(1,dt*12));
 if(f.buf&&(f.buf.t-=dt)<=0)f.buf=null;if(f.buf&&command(f,f.buf.c))f.buf=null;
 /* 协同攻击 */
 if(f.last!==d.hurtId){f.last=d.hurtId}
}
const ask=(f,c)=>{if(!command(f,c))f.buf={c,t:c==='ult'?.45:.3}};
/* 普攻打中以后，冰刺和悬停的羽毛跟着出手 */
function follow(a,d){if(a.act&&/^[ns]\d$|^air$/.test(a.an||'')){if(a.spk&&a.spk.icd<=0&&a.spk.n>0){a.spk.icd=2;for(let i=0;i<a.spk.n;i++)W.pr.push({f:a,k:'spk',x:a.x+rnd(-.7,.7),y:a.y+rnd(1,2.1),vx:0,vy:0,l:1,t:0,dl:.05+i*.06,r:9,home:1,d:18,o:{ice:1,hs:.02,sh:.03,ch:1,st:.3,kb:.3}})}
 if(a.fea&&a.fea.n>0){a.fea.n--;W.pr.push({f:a,k:'fea',form:a.form,x:a.x+rnd(-1,1),y:a.y+2.7,vx:0,vy:0,l:1,t:0,dl:.04,r:9,home:1,d:16,o:{hs:.02,sh:.03,ch:1,st:.3,kb:.3}});if(!a.fea.n)a.fea=null}}}
function stepPr(dt){for(const p of W.pr){if(p.dl>0){p.dl-=dt;continue}p.t+=dt;p.l-=dt;const d=oth(p.f);if(p.home){const k=Math.min(1,p.t/.16),tx=d.x,ty=d.y+1.25;if(p.x0===undefined){p.x0=p.x;p.y0=p.y}p.a=Math.atan2(ty-p.y0,tx-p.x0);p.x=lerp(p.x0,tx,k*k);p.y=lerp(p.y0,ty,k*k);if(k>=1){p.l=0;Snd.play('feather');strike(p.f,d,{d:p.d,...p.o,y:ty})}continue}
  p.x+=p.vx*dt;p.y+=p.vy*dt;p.a=Math.atan2(p.vy,p.vx);
  if(p.k==='lance'){if((p.rg=(p.rg||0)-dt)<0){p.rg=.045;fx({k:'shk',x:p.x,y:p.y,r:.55,l:.25,c:C.ice,a:0,sq:.35})}for(let i=0;i<5;i++)pt('flake',p.x-p.face*rnd(0,1.2),p.y+rnd(-.08,.08),p.vx*.1,rnd(-.4,.4),.4,.14,C.ice)}else if(p.k==='cres')pt('star',p.x,p.y+rnd(-.5,.5),p.vx*.2,0,.25,.16,wing(p.f)?C.vio:C.lum);
  if(d.dg>0&&!p.near&&Math.abs(p.x-d.x)<.8&&Math.abs(p.y-d.y-1.2)<1.3){p.near=1;perfect(d)}
  if(Math.abs(p.x-d.x)<p.r+.3&&p.y>d.y-.1&&p.y<d.y+(d.st==='down'?.3:2.25)&&canHurt(d)){p.l=0;strike(p.f,d,{d:p.d,...p.o,x:d.x-p.face*.2,y:p.y});if(p.k==='cres')follow(p.f,d)}
  if(Math.abs(p.x)>7.5)p.l=0}W.pr=W.pr.filter(p=>p.l>0)}
function stepZ(dt){for(const z of W.Z){z.t+=dt;const d=oth(z.f);if(z.k==='rain'){if(z.t<z.l-.3)for(let i=0;i<5;i++)pt('streak',z.x+rnd(-1.5,1.5),rnd(3.4,4.4),-.6,-13,.3,rnd(.35,.7),C.rain,{r:-1.62,al:0,vr:0,a:.55,dr:0});if(rnd()<.6)fx({k:'ring',x:z.x+rnd(-1.5,1.5),y:rnd(-.35,.15),r:.22,l:.3,c:C.rain,flat:1});if(Math.abs(d.x-z.x)<1.6&&d.y<3){d.wet=5;d.slow=4;if(!z.hit){z.hit=1;strike(z.f,d,{d:20,ice:1,st:.18,kb:.2,c:C.rain,hs:.02,sh:.03,ch:1,s:'ice'});say(d,'淋湿','#bcd6ff')}}}
  if(z.k==='storm'){z.x+=z.v*dt;for(let i=0;i<4;i++){const h=rnd(0,2.9),a=rnd(TAU),r=.25+h*.27;pt(rnd()<.4?(z.form==='b'?'fb':'fw'):'streak',z.x+Math.cos(a)*r,h,-Math.sin(a)*5+z.v,1.6,.3,rnd(.2,.5),z.form==='b'?C.w:C.w,{add:rnd()<.5?.6:0,al:0,vr:9,a:.8,dr:0})}
   if(Math.abs(d.x-z.x)<.95&&d.y<2.4){z.next-=dt;if(z.next<=0&&z.n<6){z.next=.125;z.n++;strike(z.f,d,{d:13,up:d.guard?0:2.4,kb:Math.abs(z.v)*.62,hs:.012,sh:.03,ch:1,s:'slash',c:z.form==='b'?C.vio:C.lum,st:.4})}}
   if((z.n>=6||z.t>=z.l-.02)&&!z.end){z.end=1;z.l=Math.min(z.l,z.t+.12);Snd.play('slash');for(let i=0;i<10;i++){const a=i/10*TAU;fx({k:'blade',x:z.x+Math.cos(a)*.6,y:1.3+Math.sin(a)*.8,a,l:.26,c:z.form==='b'?C.vio:C.lum,len:2.4})}plume(z.x,1.3,22,z.form,8);if(z.n>0&&Math.abs(d.x-z.x)<1.6)strike(z.f,d,{d:36,up:4.2,kb:3,big:1.5,hs:.08,sh:.12})}}}
 W.Z=W.Z.filter(z=>z.t<z.l)}
function stepP(dt){const P=W.P;for(let i=P.length;i--;){const p=P[i];if(W.stop>0&&!p.live)continue;p.l-=dt;if(p.l<=0){P[i]=P[P.length-1];P.pop();continue}if(p.hold)continue;const k=1-Math.min(.9,p.dr*dt);p.vx*=k;p.vy=p.vy*k+p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;p.s+=p.gr*dt;if(p.y<0&&p.g<0&&p.vy<0){p.y=0;p.vy*=-.3;p.vx*=.6}}}
/* ---- 系统控制的那一边 ---- */
function think(f,dt){const d=oth(f),g=Math.abs(d.x-f.x),ez=W.easy;if((f.aT=(f.aT||0)-dt)>0)return;f.dy=0;
 const go=v=>f.dx=v*f.face,r=rnd();
 if(ez){if(d.st==='down'||d.st==='up'){f.dx=g<2.6?-f.face:0;f.aT=.9;return}if(f.st==='act'){f.dx=0;if(f.an==='n1'&&f.at>f.act.q-.12&&d.st==='hit'&&g<3.2&&r<.2)ask(f,'atk');f.aT=.1;return}if(f.st==='free'&&r<.42){f.dx=rnd()<.3&&g>2?f.face*.6:0;f.aT=rnd(.5,1);return}}
 if(d.st==='act'&&d.an!=='ult'&&d.at<.3&&g<3.6&&f.st==='free'&&f.gR!==d.act+d.ei){f.gR=d.act+d.ei;if(r<(ez?.12:.42)){go(-1);f.aT=.38;return}if(!ez&&r<.52&&f.k==='r'){ask(f,'dashb');f.aT=.3;return}if(!ez&&r<.62){f.dx=rnd()<.4?f.face:-f.face;ask(f,'dodge');f.aT=.35;return}}
 if(W.pr.some(p=>p.f===d&&!p.home&&Math.abs(p.x-f.x)<3.2)&&rnd()<(ez?.03:.12)){{const q=rnd();q<.45?go(-1):q<.7||ez?ask(f,'jump'):(f.dx=f.face,ask(f,'dodge'))}f.aT=.35;return}
 if(f.en>=100&&d.st!=='down'&&(f.k==='r'||d.wet>0||f.cd.up>1)&&rnd()<(ez?.05:.2)){ask(f,'ult');f.aT=.5;return}
 if(f.st==='act'){if(f.at>f.act.q-.12&&/^[ns]\d/.test(f.an)&&(d.st==='hit'||d.st==='air'||rnd()<.3)&&g<(f.k==='y'?3.2:5.6))ask(f,'atk');f.aT=.05;return}
 if(f.st!=='free'){f.aT=.08;return}
 const slow=ez?rnd(.8,1.5):rnd(.08,.3),c=k=>!(f.cd[k]>0);
 if(f.k==='y'){
  if(g>3.3){if(c('back')&&r<.35){ask(f,'back');go(0)}else if(c('up')&&r<.6){ask(f,'up');go(0)}else if(c('skill')&&r<.72)ask(f,'skill');else go(r<.93?1:-1);f.aT=slow+.1}
  else{if(c('down')&&r<.2&&g>1)ask(f,'down');else if(c('skill')&&r<.32)ask(f,'skill');else if(f.wep==='lance'&&r<.42){ask(f,'heavy')}else if(r<.86)ask(f,'atk');else if(g<1.6&&r<.94)ask(f,'dashb');else go(-1);if(f.wep==='sword'&&g>2)go(1);else if(r<.86)go(0);f.aT=slow}
 }else{
  if(c('swap')&&(f.form==='l'?(f.hp>=HP-f.frost-30&&r<.3||f.hp<350&&r<.12):(f.hp<450&&HP-f.frost-f.hp>220&&r<.25))){ask(f,'swap');f.aT=.4;return}
  const hide=f.form==='l'&&f.hp<HP-f.frost-200&&r<.13;
  if(hide&&g<5){go(-1);f.aT=.35;return}
  if(g>3.4){if(c('up')&&r<.18)ask(f,'up');else if(c('back')&&r<.36)ask(f,'back');else if(r<.5)ask(f,'heavy');else if(r<.68&&g<6)ask(f,'atk');else if(r<.8)ask(f,'dashf');else go(1);f.aT=slow+.05}
  else{if(c('skill')&&r<.3&&(f.form==='l'||g<2.5))ask(f,'skill');else if(c('down')&&(W.Z.length&&r<.6||r<.38))ask(f,'down');else if(r<.85)ask(f,'atk');else if(r<.92)ask(f,'jump');else ask(f,'dashb');if(g>2.2)go(1);else go(0);f.aT=slow}}}
function update(dt){
 W.flash=Math.max(0,W.flash-dt*3.2);W.ca=Math.max(0,W.ca-dt*2);W.shake=Math.max(0,W.shake-dt*.6);W.imp=Math.max(0,W.imp-dt);const dk=Math.exp(-dt*11);W.kx*=dk;W.ky*=dk;W.zp*=Math.exp(-dt*9);W.dim=W.dimT>W.dim?lerp(W.dim,W.dimT,Math.min(1,dt*9)):Math.max(W.dimT,W.dim-dt*1.1);if(W.slc&&(W.slc.t-=dt)<=0)W.slc=null;if(rnd()<dt*22)pt('dot',W.cam.x+rnd(-5.5,5.5),rnd(-.2,4.4),rnd(-.25,.1),rnd(.05,.3),rnd(2,4),rnd(.02,.05),hot(C.gold,1.5),{dr:0,a:.75});if(W.wv){W.wv.t+=dt;if(W.wv.t>.7)W.wv=null}
 if(W.cut){W.cut.t+=dt;stepP(dt*.15);if(W.cut.t>=1.02){const f=W.cut.f;W.cut=null;begin(f,'ult');Snd.duck(.2)}return}
 if(W.slow>0){W.slow-=dt;dt*=.28}if(W.hs>0){W.hs-=dt;stepP(dt*.22);for(const e of W.F)e.t+=dt*(e.live?.55:.22);W.F=W.F.filter(e=>e.t<e.l);return}
 W.t+=dt;if(W.stop>0)W.stop-=dt;if(W.tt){W.tt.l-=dt;if(W.tt.l<=0)W.tt=null}
 if(W.over)W.over+=dt;
 for(const f of[A,B])if(f.ai&&!W.over&&!W.lock)think(f,dt);else if(f.ai)f.dx=f.dy=0;
 const wt=W.witch;if(wt){wt.t-=dt;if(wt.t<=0||W.stop>0)W.witch=null}const ts=f=>wt&&wt.f!==f?.22:1;stepF(A,dt*ts(A));stepF(B,dt*ts(B));
 const dx=B.x-A.x,m=.95;if(Math.abs(dx)<m&&A.y<1.2&&B.y<1.2&&!(A.dg>0)&&!(B.dg>0)&&A.st!=='down'&&B.st!=='down'){const s=dx>=0?1:-1,q=(m-Math.abs(dx))/2;A.x=clamp(A.x-s*q,-HALF,HALF);B.x=clamp(B.x+s*q,-HALF,HALF)}
 if(W.stop<=0){const all=[W.pr,W.Z];for(const f of[A,B]){W.pr=all[0].filter(p=>p.f===f);W.Z=all[1].filter(z=>z.f===f);stepPr(dt*ts(f));stepZ(dt*ts(f));f._p=W.pr;f._z=W.Z}W.pr=A._p.concat(B._p);W.Z=A._z.concat(B._z)}stepP(dt*(wt?.45:1));for(const e of W.F)if(e.dl>0)e.dl-=dt;else e.t+=dt;W.F=W.F.filter(e=>e.t<e.l);
 for(const f of[A,B])f.lag=f.hurt>.5||f.hp>f.lag?lerp(f.lag,f.hp,Math.min(1,dt*7)):f.lag;
}
/* strike 成功后触发协同 */
{const s0=strike;strike=function(a,d,o){const r=s0(a,d,o);if(r&&!o.ch&&!o.ult&&!o.t)follow(a,d);return r}}
