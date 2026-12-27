/* 真正的对打：状态、招式、规则、电脑对手。世界单位=原图像素，地面 y=0，往上是负数 */
const ORG=[1010,1810],WALL=1600,HP=1000;let YX=-640,RX=640;
let T=0,RT=0,hs=0,shake=0,flash=0,cold=0,coldT=0,dusk=0,duskT=0,kick=0,airK=0,frz=0,frzT=0,ca=0,au=0,auT=0,mo=0,moT=0,sea=0,seaT=0,sl=0,YT=0,frozen=0,zoom=0,camX=0,who='Y',cut=null,WQ=[],cur=null,curK='',over=0,slow=0,mode='menu',me=null,diff='n',clock=75,round=1,flow=0,flowF=null,paused=false;
const base=()=>({n:0,ct:-9,x:0,xv:0,xt:0,vx:0,tilt:0,tv:0,tt:0,hit:0,bn:0,bv:0,bt:0,sq:0,sv:0,old:null,oT:9,q:[],act:null,st:'free',stun:0,dt:0,dn:0,dead:0,hp:HP,lag:HP,en:0,inv:0,dg:0,pf:0,crit:0,sw:0,sf:1,mx:0,gd:0,gT:0,cd:{},buf:null,cN:0,cD:0,hN:0,hT:0,nohit:9,wet:0,frost:0,fast:0,wins:0,z:0,vz:0,air:0,adg:0,ws:0,wh:0,gh:[],gc:0});
const Y={name:'尤利特拉',...base(),form:'L',pose:'L_idle',gust:0,gv:0,lift:0,wep:1,wT:1,wr:0,cr:null,pr:null,spk:null,trap:0,store:0,orb:[]};
const R={name:'Raz',...base(),form:'l',pose:'l',y:0,yv:0,yt:0,tw:0,ph:0,sp:.95,spv:0,spT:.95,rot:0,rv:0,tip:0,tipV:0,wind:.05,lid:[1,1,1,1,1],lt:[1,2,3,1.5,2.5],eye:0,fea:null,orb:[]};
const opp=f=>f===Y?R:Y,gap=()=>RX+R.x-YX-Y.x;
/* at：跟着招式走，被打断就没了。later：飞出去的东西，打断也收不回来 */
const at=(t,f)=>cur.q.push({t,f,k:curK}),later=(t,f)=>WQ.push({t,f,k:curK,a:cur});
const rxy=()=>[RX+R.x,-900+R.y+R.z],yxy=()=>[YX+Y.x,-960+Y.z],u0=()=>YX+Y.x;
const cmY=()=>{YX+=Y.x;Y.x=0;Y.xt=0;Y.xv*=.2},cmR=()=>{RX+=R.x;R.x=0;R.xt=0;R.xv*=.2};
const pose=(p,sq=.06)=>{if(Y.pose===p)return;Y.old=Y.pose;Y.oT=0;const w=/idle/.test(p)?-260:/jump/.test(p)?-420:/hurt/.test(p)?-1500:/throw/.test(p)?-900:/cast|raise/.test(p)?-700:/up/.test(p)?-1100:1900;Y.bv+=w;Y.pose=p;Y.sv+=sq*22};
const rpose=p=>{p=R.form+p.slice(1);if(R.pose===p)return;R.old=R.pose;R.oT=0;R.pose=p;R.bv+=/hurt/.test(p)?-1500:/slash|dash/.test(p)?1700:p.length===1?-260:800;R.sv+=1.3};
const hand=()=>{const m=META[Y.pose].d?META[Y.form+'_idle']:META[Y.pose];return[YX+Y.x+m.gx-ORG[0],m.gy-ORG[1]+Y.z]};
const grow=(x,y,s=300)=>{for(let i=0;i<14;i++){const a=rnd(TAU);add(17,x+Math.cos(a)*s,y+Math.sin(a)*s,rnd(30,80),rnd(30,80),.34,hot(SN,1.5),{vx:-Math.cos(a)*s*3,vy:-Math.sin(a)*s*3,fi:.1})}SF.grow()};
const shardHold=(x,y)=>{const s=rnd(60,170);add(2+(rnd(6)|0),x,y,s,s,9,hot(ICE,1.15),{hold:1,r:rnd(TAU),vr:rnd(-9,9),tm:rnd(5,14),tp:rnd(TAU)})};

/* ---- 规则表 ---- */
const ULT={storm:1,six:1,tide:1},GB={spike:1,cut:1,shell:1},LOW={spike:1,sweep:1,throw:1},SOFT={gale:1,six:1,rain:1,shoot:1,dart:1},MULT={air:.95,atk:.95,throw:1.05,sweep:.95,spike:1.2,rain:.22,dash:.9,shoot:.72,storm:1,swap:1.1,rush:.57,cut:1.25,dart:.62,gale:.66,gust:1,form:1,shell:1.1,six:1.14,spk:.5,call:.5};
const CD={throw:3,spike:4,rain:6,dash:4,shoot:4,spk:14,swap:4,dart:3,call:10,gust:5,gale:6,cut:10,shell:12,form:5,dodge:.7};
const reach=(a,k)=>k==='atk'?a===Y?Y.form==='L'?1500:1130:R.n===3?1150:2050:({air:1330,sweep:1500,dash:1250,swap:1350,cut:1500,gust:1550,shell:2000,form:900}[k]||1e9);
/* 基础伤害 */
const POW={Y:33,R:29};
const DIF={e:[.4,1.35,.55],n:[1,1,1],h:[1.25,.92,1.5]};
const hold=v=>hs=Math.max(hs,v),jolt=(p,x,y,s=1)=>{const soft=SOFT[curK]&&p<1.2;Y.oT=R.oT=9;hold(soft?.022:.045+.052*Math.min(p,2.3));shake=Math.max(shake,(calm?8:24)*p);if(!calm)kick+=s*(soft?18:75)*p;zoom=Math.max(zoom,(soft?.02:.038)*p);ca=Math.max(ca,.007*p);SF.hit(p);buzz((s>0?R:Y)===me?p>1.4?6:5:p>1.4?3:1);
 /* 挨打的人被砸扁一下再弹回来；一道光从伤口贯穿过去 */
 if(!soft){const v=s>0?R:Y,c=s>0?SN:RP();v.sv+=2.6+2.2*p;v.bv-=700*p;add(15,x+s*260,y,1500+700*p,70+40*p,.15,hot(c,1.3),{r:s>0?-.12:3.02,vx:s*2600});add(16,x,y,150*p+120,150*p+120,.2,hot(c,1),{gr:5});if(v.z>=0)fog(x+s*140,10,2,300+120*p,{vx:s*900*p})}
 /* 重击：顿帧之后再慢半拍，四周甩出一圈速度线 */
 if(p>1.35&&!soft){slow=Math.max(slow,.05+.05*p);const c=s>0?SN:RP();for(let i=0;i<14;i++){const a=i/14*TAU+rnd(-.16,.16),d=rnd(520,760)*(.7+.3*p);add(15,x+Math.cos(a)*d,y+Math.sin(a)*d*.8,rnd(420,900),rnd(12,26),.2,hot(c,1.25),{r:a,vx:Math.cos(a)*2400,vy:Math.sin(a)*2000,dr:3})}}
 if(p>1)add(14,x,60,1300*p,220,.24,[.1,.2,.42],{z:0})};
let dmg=function(d,v,quiet){if(over&&!d.dead)return;const a=opp(d);v*=d===me?DIF[diff][0]:mode==='fight'?DIF[diff][1]:1;v=Math.max(1,Math.round(v));const was=d.hp;d.hp=Math.max(mode==='train'?1:0,d.hp-v);d.nohit=0;if(d===R&&a===Y)R.frost=Math.min(HP*.7,R.frost+v*.4);if(!quiet)num(d,v);
 if(d===Y){const q=h=>h>750?0:h>500?1:h>250?2:3;if(q(d.hp)>q(was)&&!Y.cr){const m=META[Y.pose];if(!m.d){const x=YX+Y.x+m.kx-ORG[0],y=m.ky-ORG[1]-60;shards(x,y,12,1300,.7);glint(x,y,10,220);SF.ice(1.2);pop(d,'冰冠断了')}}}
 if(d.hp<=0&&!d.dead)ko(d)}
/* 0 没碰到 1 打中 2 被挡住 3 打中但没打断 */
function land(d,p){const a=opp(d),k=curK,U=ULT[k];if(over||d.st==='down'&&!U)return 0;if(LOW[k]&&d.z<-230){if(!d.jp){d.jp=1;d.en=Math.min(100,d.en+8);pop(d,'跳开了')}return 0}if(!U&&gap()>reach(a,k))return 0;
 if(d.inv>0&&!U){if(d.dg>0)perfect(d);return 0}
 let v=p*(a===Y?POW.Y:POW.R)*(MULT[k]??1);if(a===R&&R.form==='b'&&!U)v*=1.2;if(a.crit>0&&!U){v*=1.5;a.crit=0;pop(a,'反击')}
 /* 破招：抢在对方出手之前打中 */
 const ch=!U&&d.st==='act'&&!ULT[d.act.k]&&!d.act.hit&&d.act.t<.3&&k!=='rain'&&k!=='gale';
 if(d===Y&&Y.trap>0&&k!=='shell'){Y.store=Math.min(160,Y.store+v);return 3}
 if(d.gd&&!GB[k]&&!U){d.gT=.32;d.vx+=(d===R?1:-1)*260;a.en=Math.min(100,a.en+2);dmg(d,v*.16,1);return 2}
 if(d.gd&&GB[k])pop(d,'破防');if(ch&&!d.gd){v*=1.25;a.en=Math.min(100,a.en+6);if(p>.5)pop(a,'破招')}
 if(d.st!=='hurt'&&d.st!=='lock'){d.cN=0;d.cD=0}d.cN++;if(!U&&d.cN>5)v*=Math.max(.4,1-.1*(d.cN-5));
 let kd=U?p>=2.3:p>=1.9||k==='swap'||k==='spike'||d.z<0&&!U;if(!U&&d.cD+v>430){v=Math.max(0,430-d.cD);kd=1}d.cD+=v;
 if(!U)a.en=Math.min(100,a.en+5);d.en=Math.min(100,d.en+3);if(a.act)a.act.hit=1;combo(a,d);dmg(d,v);if(d.dead)return 1;
 if(k==='atk'){if(a===Y&&Y.spk&&Y.spk.icd<=0){Y.spk.icd=.45;stab()}if(a===R&&R.fea&&R.fea.n>0)plume()}
 if(U&&!kd)return 1;if(d.act&&ULT[d.act.k])return 3;
 if(d===Y&&Y.spk&&(Y.spk.gr>0||Y.spk.n>0)&&!U){if(Y.spk.gr>0)return 3;Y.spk.gr=.3;Y.spk.n--;const[x,y]=yxy();shards(x+rnd(-300,300),y,8,1300,.8);SF.ice(.9);pop(Y,'冰刺挡下');return 3}
 d.wh=.055;stunD(d,p,kd);if(ch)d.stun+=.16;return 1}
function stunD(d,p,kd){stop(d);d.st=kd?'down':'hurt';d.dt=0;d.dn=0;d.stun=.27+.11*Math.min(p,2);d.ws=0;d.vx=(d===R?1:-1)*(kd?2500:260+480*p);if(kd&&!d.dead)d.vz=Math.min(d.vz,-1500)}
const guardFx=(d,x,y,p)=>{const c=d===Y?CY:RC();add(16,x,y,260,460,.26,hot(c,1.3),{gr:1.6});add(14,x,y,420,520,.18,hot(c,.4));sparks(x,y,7,2400,d===Y?0:Math.PI,1.1,c);hold(.03);SF.block()};
function hurtR(p,x,y,up=0,dir=0){const r=land(R,p);if(!r)return 0;const[a,b]=rxy();x??=a-60;y??=b-100;if(r===2){guardFx(R,a-230,b-60,p);return r}if(r===1&&!frozen){R.xv+=500*p;R.yv-=up+200*p;R.tv+=2.4*p;R.spv+=3*p;R.rv+=2.2*p;if(R.st!=='down'||!R.dn)rpose('b_hurt');feathers(a,b,4+6*p|0,900)}R.hit=.16;jolt(p,x,y,1);boom(x,y,p,dir);SF.ice(.5+.3*p);return r}
function hurtY(p,x,y,dir=Math.PI){const r=land(Y,p);if(!r)return 0;const[a,b]=yxy();x??=a+60;y??=b;if(r===2){guardFx(Y,a+260,b,p);return r}if(r===1){Y.xv-=400*p;Y.tv-=1.4*p;Y.gv+=5*p;if(Y.st!=='down'||!Y.dn)pose(Y.form+'_hurt',.08);feathers(x,y,3+5*p|0,1100)}Y.hit=.16;jolt(p,x,y,-1);boom(x,y,p,dir,RD());SF.dark();return r}
const perfect=d=>{if(d.pf>0)return;d.pf=1.3;const a=opp(d);a.sw=1.2;a.sf=.3;d.crit=2.4;d.inv=Math.max(d.inv,.45);d.en=Math.min(100,d.en+15);pop(d,'极限闪避');SF.stop();slow=Math.max(slow,.3);zoom=.07;if(d===Y)cold=.85;else dusk=.8;const[x,y]=d===Y?yxy():rxy();wave(x,y,1);glint(x,y,18,500,d===Y?SN:RP());buzz(2)};
const lockD=d=>{const dn=d.st==='down';stop(d);d.st='lock';d.gd=0;d.cN=0;d.cD=0;if(d===Y){if(dn){Y.cr=null}Y.wT=1;pose(Y.form+'_hurt',.05);Y.spk=null;Y.trap=0}else{R.y=dn?-20:R.y;rpose('b_hurt');R.fea=null}};
/* 被打断时，把招式留在场上的尾巴收干净 */
function stop(f){f.q=[];f.act=null;f.buf=null;f.gd=0;f.fast=0;f.tt=0;for(const p of P)if(p.own===f&&p.l>5){p.l=p.m=.2}
 if(f===Y){Y.wT=1;cmY();Y.tt=0}else{cmR();R.yt=0;R.spT=.95;if(!WQ.some(e=>e.a===R)){duskT=0;auT=0}R.eye=0}}
function ko(d){d.dead=1;over=1;WQ=[];frozen=0;coldT=frzT=duskT=seaT=moT=auT=0;const a=opp(d);for(const p of P)if(p.hold){p.hold=0;p.g=600;p.l=Math.min(p.l,1);p.m=Math.max(p.m,p.l)}a.act&&ULT[a.act.k]||0;stunD(d,2.4,1);slow=1.5;flash=calm?.1:.3;ca=.03;zoom=.09;const[x,y]=d===Y?yxy():rxy();wave(x,y,1.8);later2(.1,()=>wave(x,y,1));SF.ko();buzz(4);if(d===Y)shards(x,y,26,2200,1.1);else feathers(x,y,36,2400);big('K.O.');a.wins++;flow=3.1;flowF=nextRound}
const later2=(t,f)=>setTimeout(()=>!paused&&f(),t*1000);
/* ---- 尤利特拉 ---- */
const YM={
 atk(){if(Y.form==='S')return YM.satk();Y.n=T-(Y.ct||-9)<.75&&Y.n<4?Y.n+1:1;const n=Y.n;Y.ct=T+[0,.5,.5,.52,1][n];CUT.atk=n===4?.72:.58;
  if(n===1){pose('L_raise',.03);Y.tt=-.05;SF.grow();
   at(.1,()=>{pose('L_chop',.12);Y.wr=-1.5;Y.tt=.05;Y.gv+=9;Y.xt=90;SF.whoosh();slash(YX+430,-930,1050,{sq:.86,r:.25,a0:-1.9,sp:2.7,l:.3,w:.34})});
   at(.15,()=>hurtR(.8,RX+R.x-110,-1050,0,.9));at(.44,()=>{pose('L_idle');Y.tt=0;cmY()});return .52}
  if(n===2){pose('L_up',.1);Y.wr=1.9;Y.tt=-.03;Y.gv-=8;Y.xt=130;SF.whoosh();slash(YX+470,-900,1120,{sq:.84,r:-.2,dir:-1,a0:1.5,sp:2.9,l:.32,w:.34});
   at(.07,()=>{hurtR(.8,RX+R.x-90,-980,260,-1.1);shards(YX+760,-40,5,1300,.6,{dir:-1.2,arc:.5})});at(.44,()=>{pose('L_idle');Y.tt=0;cmY()});return .52}
  if(n===3){Y.tt=-.08;Y.x-=60;
   at(.09,()=>{pose('L_sweep',.12);Y.wr=0;Y.tt=.09;Y.gv+=10;Y.xt=clamp(gap()-820,60,330);Y.fast=1;SF.throw();const h=hand();trail(h[0]+1080,h[1]+40,820,130,.045,{l:.26});add(16,h[0]+780,h[1]+30,70,260,.24,hot(CY,1),{gr:2.4});for(let i=0;i<9;i++)add(15,h[0]+rnd(100,700),h[1]+rnd(-120,150),500,10,.18,hot(SN,.9),{vx:2600,r:.045,dr:2})});
   at(.15,()=>hurtR(1.05,RX+R.x-60,-1000,0,.05));at(.46,()=>{Y.fast=0;pose('L_idle');Y.tt=0;cmY()});return .54}
  pose('L_raise',.05);Y.tt=-.12;Y.gv-=5;Y.xt=-40;{const h=hand();grow(h[0],h[1],340);add(14,h[0]-300,h[1],1100,150,.3,hot(CY,.5),{fi:.1})}
  at(.3,()=>{pose('L_chop',.2);Y.wr=-1.9;Y.tt=.12;Y.gv+=16;Y.xt=clamp(gap()-900,0,330);Y.fast=1;SF.whoosh();SF.throw();ca=.01;slash(YX+620,-900,1420,{sq:.84,r:.2,a0:-2.1,sp:3,l:.44,w:.42});slash(YX+600,-880,1130,{sq:.8,r:.28,a0:-1.9,sp:2.8,l:.36,w:.6})});
  at(.37,()=>{hurtR(2,RX+R.x-80,-900,300,.9);R.xv+=500;crack(RX-120,1700,1.5);wave(RX,-200,.8);for(let i=0;i<6;i++)spike(RX-480+i*170,260+rnd(260),-1.5708+(i-2.5)*.16,.62,{dk:i%3===1});shards(RX-100,-60,18,2100,1,{dir:-1.4,arc:.9});fog(RX-100,-40,4,460)});
  at(.95,()=>{Y.fast=0;pose('L_idle');Y.tt=0;cmY()});return 1.15},
 satk(){Y.n=T-(Y.ct||-9)<.7&&Y.n<5?Y.n+1:1;const n=Y.n,back=t=>at(t,()=>{Y.fast=0;pose('S_idle');Y.tt=0;cmY()});Y.ct=T+[0,.38,.38,.42,.42,1][n];CUT.atk=n===5?.7:.56;
  if(n===1){pose('S_raise',.03);Y.tt=-.04;
   at(.07,()=>{pose('S_chop',.1);Y.wr=-1.4;Y.tt=.05;Y.gv+=7;Y.xt=230;Y.fast=1;SF.whoosh();slash(YX+520,-1010,900,{sq:.8,r:.25,a0:-1.9,sp:2.7,l:.26,w:.36})});
   at(.11,()=>hurtR(.55,RX+R.x-120,-1050,0,.8));back(.33);return .4}
  if(n===2){pose('S_up',.08);Y.wr=1.8;Y.gv-=7;Y.xt=290;Y.fast=1;SF.whoosh();slash(YX+560,-980,940,{sq:.82,r:-.25,dir:-1,a0:1.5,sp:2.9,l:.28,w:.36});
   at(.06,()=>hurtR(.55,RX+R.x-100,-1000,160,-1));back(.33);return .4}
  if(n===3){pose('S_slash',.12);Y.tt=.06;Y.gv+=9;Y.xt=310;Y.fast=1;SF.whoosh();slash(YX+700,-920,980,{sq:.36,r:-.12,a0:-2.5,sp:3.8,l:.32});
   at(.07,()=>hurtR(.7,RX+R.x-60,-960,0,-.1));back(.36);return .44}
  if(n===4){pose('S_up',.1);Y.wr=-2.4;Y.gv+=12;Y.xt=330;Y.fast=1;SF.whoosh();at(.06,()=>{pose('S_chop',.14);Y.wr=-1.6});for(const d of[1,-1])slash(YX+640,-960,1020,{sq:.6,r:.5*d,dir:d,a0:-1.9*d,sp:3,l:.32,w:.38});
   at(.09,()=>hurtR(.85,RX+R.x-60,-980,0,.5));back(.36);return .44}
  pose('S_raise',.05);Y.tt=-.1;Y.gv-=5;{const h=hand();grow(h[0],h[1]-200,320);add(14,h[0],h[1]-350,170,900,.28,hot(CY,.5),{fi:.1})}
  at(.24,()=>{pose('S_slash',.2);Y.tt=.1;Y.gv+=16;Y.xt=400;Y.fast=1;SF.whoosh();SF.throw();ca=.012;trail(YX+800,-880,760,420,.02,{l:.34,o:.5});for(const[a,z]of[[.55,1500],[-.5,1300]])slash(YX+900,-900,z,{sq:.42,r:a,dir:a>0?1:-1,a0:a>0?-2.4:2.4,sp:3.8,l:.44,w:.46})});
  at(.3,()=>{const[a,b]=rxy();for(const r of[.72,-.62])add(15,a,b-60,3000,60,.26,hot(SN,1.2),{r,gr:.2});hurtR(2.2,a-20,b-80,420,-.2);R.xv+=700;wave(a,b,1);crack(a-60,1500,1.4);shards(a,b,26,2400,1.1);fog(a,b+200,4,500)});
  back(.95);return 1.15},
 sweep(){Y.tt=-.09;Y.gv-=5;SF.grow();
  at(.2,()=>{pose('L_sweep',.1);Y.wr=-1.25;Y.tt=.03;Y.gv+=13;Y.x=30;Y.xt=70;SF.whoosh();const h=hand();slash(h[0]-120,h[1]+70,1330,{sq:.42,r:.1,a0:-2.35,sp:3.5,l:.42,w:.36});slash(h[0]-120,h[1]+110,1100,{sq:.36,r:.14,a0:-2.2,sp:3.3,l:.36,w:.5});fog(h[0]+500,-60,4,420,{vx:700})});
  at(.27,()=>{hurtR(1.9,RX+R.x-120,-1000,120,.15);R.xv+=500;crack(420,1100,1.4);shards(520,-40,14,1700,.9,{dir:-.7,arc:.6})});
  at(.95,()=>{pose('L_idle');Y.tt=0;cmY()});return 1.4},
 throw(){pose('L_throw');Y.tt=-.07;Y.gv-=2;const q=hand();grow(q[0]+500,q[1]+20,420);
  at(.34,()=>{Y.tt=.13;Y.wep=0;Y.wT=0;Y.gv+=9;const h=hand();SF.throw();shake=10;ca=.006;const tr={k:'tr',x:h[0],y:h[1],w:850,h:210,r:.04,t:0,l:9,live:1,d:0,seed:1};E.push(tr);Y.pr={x:h[0]+300,y:h[1]+20,v:8600,tr};wave(h[0]+500,h[1],.35);add(16,h[0]+350,h[1]+15,90,300,.3,hot(CY,1.5),{gr:3});add(16,h[0]+700,h[1]+25,70,240,.34,hot(CY,1.2),{gr:3});fog(h[0]+200,h[1],3,300,{vx:900})});
  at(1,()=>{pose('L_idle');Y.tt=0});at(1.2,()=>{Y.wT=1;const h=hand();grow(h[0],h[1],260);add(14,h[0],h[1]-200,220,1300,.4,hot(CY,.4))});return 1.6},
 dash(){Y.tt=-.05;grow(YX,-700,420);
  at(.14,()=>{pose('S_slash',.1);{const g=clamp(gap()-950,0,1300);Y.x=lerp(Y.x,g*.9,.35);Y.xt=g}Y.fast=1;Y.tt=.05;Y.gv+=12;SF.whoosh();ca=.012;trail(YX+720,-900,760,560,.02,{l:.42,o:.5});trail(YX+650,-420,800,360,0,{l:.5,o:.4});crack(YX+200,900,1.1);fog(YX,-40,5,420,{vx:-500});shards(YX,-40,8,1000,.6);wave(YX+100,-800,.5)});
  at(.25,()=>{const[a,b]=rxy();slash(a-330,b+20,900,{sq:.72,r:-.5,a0:-2.4,sp:3.6,l:.36});hurtR(1.05,a-40,b-60,0,-.3)});
  at(.43,()=>{const[a,b]=rxy();slash(a-260,b-20,1080,{sq:.6,r:.55,dir:-1,a0:-2.4,sp:3.7,l:.42,w:.46});slash(a-240,b-10,820,{sq:.5,r:.5,dir:-1,a0:-2.2,sp:3.4,l:.34,w:.6});hurtR(1.6,a,b-80,500,.5);Y.tt=.12;Y.gv+=6});
  at(.72,()=>{Y.fast=0;cmY();Y.gv-=6;pose('S_idle');Y.tt=0});return 1},
 storm(){if(Y.form==='L'){Y.form='S';ui()}pose('S_cast');Y.tt=.04;SF.stop();flash=calm?.1:.35;coldT=1;moT=1;frzT=1;frozen=1;lockD(R);shake=14;ca=.02;wave(YX+390,-1080,1.2);crack(0,2600,3,CY);
  for(let i=0;i<110;i++){const b=i%9===0,q=b?rnd(140,260):rnd(26,84);add(b?14:i%3?17:9,rnd(-1700,1700),rnd(-2300,0),q,q,2.9,hot(SN,b?.28:.9),{hold:1,r:rnd(TAU),z:i%2?2:0,fi:.2,...(i%3||b?{}:{tw:rnd(9)})})}SF.wind(2.6);
  const ln=[];for(let i=0;i<10;i++)at(.6+i*.165,()=>{const[a,b]=rxy(),r=rnd(.15,.75)*(i%2?1:-1),y=b-60+rnd(-300,300);const p={k:15,x:a,y,w:3000,h:26,l:9,m:9,c:hot(SN,1.5),vx:0,vy:0,r,vr:0,g:0,dr:0,a:.75,ad:1,gr:0,z:2,cl:0,hold:1};P.push(p);ln.push(p);add(15,a,y,3600,110,.16,hot(CY,1.9),{r,gr:.2});slash(a+rnd(-100,100),y,rnd(700,950),{sq:rnd(.25,.5),r,dir:i%2?1:-1,l:.3});R.hit=.09;dmg(R,24*(R.wet>0?1.25:1));combo(Y,R);shake=Math.max(shake,12);ca=.008;for(let j=0;j<5;j++)shardHold(a+rnd(-420,420),y+rnd(-260,260));SF.whoosh();SF.ice(.4)});
  at(2.4,()=>{pose('S_slash',.1);Y.gv+=10;SF.whoosh()});
  at(2.58,()=>{frozen=0;coldT=0;frzT=0;flash=calm?.05:.1;ca=.03;const[a,b]=rxy();for(const p of P)if(p.hold){if(ln.includes(p)){p.l=p.m=.3;p.h=44;p.c=hot(SN,1.5);p.a=1}else{const d=Math.atan2(p.y-b,p.x-a),v=rnd(900,2600);p.hold=0;p.vx=Math.cos(d)*v;p.vy=Math.sin(d)*v;p.g=p.k<8?2200:200;p.dr=1.5;p.l=p.m=rnd(.7,1.6);if(p.k<8)p.fl=1}}
   shards(a,b,54,3000,1.35);boom(a,b-60,2.4);wave(a,b,2);at(.09,()=>wave(a,b,1.2));fog(a,b,8,800);slash(a-200,b+20,1350,{sq:.62,r:-.35,l:.5,w:.5});hurtR(2.4,a,b-60,900,-.4);SF.ice(1.4)});
  at(3.05,()=>{pose('S_idle');Y.tt=0});later(4.2,()=>moT=0);return 3.1},
 swap(){const to=Y.form==='L'?'S':'L';SF.ice(1.2);const h=hand(),m=META[Y.pose],d=(m.a+(Y.form==='L'?180:0))*D;
  for(let i=0;i<30;i++){const q=(i/29-.3)*(Y.form==='L'?1500:800),s=rnd(60,150),x=h[0]+Math.cos(d)*q,y=h[1]+Math.sin(d)*q;add(2+(rnd(6)|0),x,y,s,s,rnd(1,1.7),hot(ICE,1.15),{tm:rnd(3,8),tp:rnd(6),r:rnd(6),vr:rnd(-3,3),or:{x:YX,y,a:rnd(TAU),d:rnd(200,380),v:rnd(5,8),dv:rnd(60,260),vy:rnd(-500,-60)}})}
  add(14,h[0],h[1],300,1500,.25,hot(CY,.5));crack(YX,1300,2);Y.wep=0;Y.wT=0;moT=1;Y.gv+=5;Y.lift=.6;coldT=.35;
  at(.22,()=>{flash=calm?.1:.3;Y.form=to;pose(to+'_idle',.1);SF.grow();wave(YX,-900,1);add(14,YX,-900,1900,2400,.5,hot(CY,.26));add(16,YX,40,500,130,.7,hot(CY,1.6),{gr:5});fog(YX,-30,6,700);glint(YX,-900,34,560,SN,{g:-120});for(let i=0;i<14;i++)add(9,YX+rnd(-400,400),rnd(-1700,-100),rnd(50,120),rnd(50,120),rnd(1,2),hot(SN,1),{vx:rnd(-200,200),vy:-rnd(100,400),vr:rnd(-2,2),dr:1});ui();if(to==='S')hurtR(2.6,RX+R.x-120,-900,500,-.4)});
  at(.5,()=>{Y.wT=1;coldT=0});later(1.5,()=>moT=0);return .75},
 /* 冰刺：破防。从脚下一路扎到对手脚底 */
 spike(){pose('L_cast');Y.tt=.04;Y.gv+=3;const h=hand(),x0=u0(),g=clamp(gap(),700,2100);grow(x0+390,-1080,260);crack(x0+500,700,1.5);at(.2,()=>crack(x0+g*.55,1100,1.5));at(.34,()=>crack(x0+g,1400,1.4));
  for(let i=0;i<8;i++)at(.24+i*.032,()=>{const x=x0+400+i*(g-330)/7,b=i>5,l=1-i*.035;spike(x+40,b?760:260+i*50,-1.5708+rnd(-.2,.2),l+.05,{dk:1});if(b)spike(x-40,900,-1.8,l,{dk:1});spike(x,b?1180:330+i*85,-1.5708+rnd(-.1,.18),l);spike(x+rnd(-80,80),rnd(150,260),-1.5708+rnd(-.5,.5),l);SF.ice(.35);shake=Math.max(shake,9)});
  at(.5,()=>{if(Math.abs(RX+R.x-x0-g)<520)hurtR(1.6,RX+R.x-40,-650,900,-1.5708)});at(.85,()=>{pose('L_idle');Y.tt=0});return .95},
 /* 冰雨：打湿，走不快，大招更疼 */
 rain(){pose(Y.form+'_cast');Y.tt=.03;coldT=.6;frzT=.35;SF.wind(2.2);grow(u0()+390,-1080,260);const cx=()=>RX+R.x;let X=cx();
  for(let i=0;i<40;i++)later(.25+i*.045,()=>{X+=(cx()-X)*.08;for(let j=0;j<2;j++)add(15,X+rnd(-1500,900),-2500,rnd(420,800),9,.55,hot(CY,.55),{r:1.62,vx:-260,vy:rnd(5200,6600),z:j?2:0});
   const gx=X+rnd(-620,560),far=i%3===0,v=4800,s=far?rnd(200,280):rnd(330,470);add(0,gx+130,-2500,s,s*.27,.52,hot(ICE,far?.6:1.1),{r:1.625,vx:-260,vy:v,z:far?0:2});trail(gx+130,-2500,300,44,1.625,{vx:-260,vy:v,l:.52});
   later(.51,()=>{fog(gx,0,1,190,{vy:-120});shards(gx,-20,far?2:3,800,.55,{dir:-1.57,arc:1.1});glint(gx,-20,2,120);add(16,gx,30,150,44,.4,hot(CY,.9),{gr:2,z:0});SF.ice(.16)});
   if(i%6===5)later(.3,()=>{if(R.inv>0||R.st==='down'||over||Math.abs(cx()-X)>800)return;const[a,b]=rxy(),x=a+rnd(-180,180),y=b-rnd(60,420);R.wet=5;R.sw=Math.max(R.sw,1.2);R.sf=Math.min(R.sw>1.2?R.sf:1,.65);dmg(R,R.gd?2:6);R.hit=.1;boom(x,y,.45,1.5);SF.ice(.35)})});
  later(2.4,()=>{coldT=0;frzT=0});at(.6,()=>{pose(Y.form+'_idle');Y.tt=0});return .7},
 shoot(){pose('S_cast');Y.tt=.03;const x0=u0();
  for(let i=0;i<5;i++){const a=-2.62+i*.42,x=x0+Math.cos(a)*700+60,y=-1330+Math.sin(a)*600;at(.03+i*.04,()=>{grow(x,y,150);add(14,x,y,420,420,.4,hot(CY,.3));const p={k:0,x,y,w:560,h:150,l:9,m:9,c:hot(ICE,1.12),vx:0,vy:0,r:.12+i*.05,vr:0,g:0,dr:0,a:1,ad:0,gr:0,z:2,cl:0,fi:.12,own:Y};P.push(p);
    at(.36+i*.05,()=>{const[u,v]=rxy(),ty=v-60+(i-2)*40,d=Math.atan2(ty-y,u-x),l=Math.hypot(u-x,ty-y)/7000;p.own=0;p.r=d;p.vx=Math.cos(d)*7000;p.vy=Math.sin(d)*7000;p.l=l;p.m=l+.3;add(16,x,y,60,200,.25,hot(CY,1.3),{r:d,gr:2.5});trail(x,y,420,90,d,{vx:p.vx,vy:p.vy,l});SF.whoosh();later(l,()=>{if(Math.abs(RX+R.x-u)<420)hurtR(i>3?1.5:.5,RX+R.x-80,ty,i>3?300:0,d)})})})}
  at(.85,()=>{pose('S_idle');Y.tt=0});return .95},
 /* 五冰刺：绕着她转，替她挡打断，普攻打中就跟着一起扎 */
 spk(){pose(Y.form+'_cast');SF.grow();SF.ice(1);Y.spk={n:5,t:8,icd:0};const x=u0();grow(x,-900,520);crack(x,900,1.2);wave(x,-800,.5);add(14,x,-850,1500,1900,.4,hot(CY,.2));at(.3,()=>pose(Y.form+'_idle'));return .36}};
const stab=()=>{const n=Y.spk.n,[a,b]=rxy();for(let i=0;i<n;i++){const y=b-60+(i-2)*130,x=a-rnd(700,900);add(0,x,y,460,125,.16,hot(ICE,1.15),{r:.1*(2-i)*.4,vx:4200,own:0});trail(x,y,300,60,0,{vx:4200,l:.16})}SF.ice(.5);const k=curK;later(.13,()=>{if(R.dead||over)return;dmg(R,7*n);shards(a,b,6,1300,.7);glint(a,b,6,240)})};
/* 空中普攻：从上面劈下来 */
YM.air=()=>{const L=Y.form==='L';pose(Y.form+'_raise',.04);Y.tt=-.08;Y.vz=Math.min(Y.vz,-300);SF.grow();
 at(.09,()=>{pose(L?'L_chop':'S_chop',.16);Y.wr=-2.1;Y.tt=.16;Y.vz=3600;Y.vx=1500;Y.gv+=14;SF.whoosh();SF.throw();const x=u0(),y=-900+Y.z;slash(x+470,y,1300,{sq:.86,r:.35,a0:-2.1,sp:3,l:.36,w:.42});slash(x+450,y+20,1020,{sq:.8,r:.42,a0:-1.9,sp:2.8,l:.3,w:.6})});
 at(.15,()=>{if(hurtR(1.5,RX+R.x-100,-1020+R.z,200,1.1)){shards(RX+R.x-100,-900,14,1900,.9,{dir:.9,arc:.9})}});return .4};
/* ---- Raz ---- */
const RM={
 atk(){R.n=T-R.ct<.8&&R.n<3?R.n+1:1;const n=R.n;R.ct=T+[0,.44,.44,1.1][n];CUT.atk=n===3?.66:.56;
  if(n===3){const l=RM.rush();return l}
  rpose(n===1?'b_slash':'b_cast');SF.wing();R.rv+=n===1?5:-5;R.tt=n===1?.05:-.06;const[a,b]=rxy();
  slash(a-160,b-90,820,{d:RD(),sq:.7,r:n===1?.25:-.2,dir:n===1?-1:1,a0:n===1?.7:1.7,sp:n===1?3.4:2.9,l:.3});
  at(.09,()=>{const[u,v]=yxy();slash(u+320,v,980,{d:RD(),sq:n===1?.42:.8,r:n===1?-.25:.2,dir:n===1?-1:1,a0:n===1?.6:1.6,sp:n===1?3.7:3,l:.34,w:.4});SF.whoosh()});
  at(.14,()=>hurtY(.6,u0()+50,-980+(n===1?0:-60),n===1?3.1:-2.2));at(.38,()=>{rpose('b');R.tt=0});return .46},
 rush(){rpose('b_dash');R.tt=-.1;R.rv+=5;SF.wing();
  at(.16,()=>{R.xt=clamp(YX+Y.x+640-RX,-1500,0);R.fast=1;SF.whoosh();ca=.012;const[a,b]=rxy();trail(a-1000,b-60,900,700,Math.PI,{d:RD(),l:.45});trail(a-900,b+300,820,300,Math.PI,{d:RD(),l:.5});feathers(a,b,10,1200);wave(a,b,.6)});
  at(.3,()=>{rpose('b_slash');R.rv-=16;const[u,v]=yxy();slash(u+420,v+20,1250,{d:RD(),sq:.66,r:.2,dir:-1,a0:.5,sp:4,l:.46,w:.5});hurtY(1.6,u+80,v-40,3)});
  at(.47,()=>{R.tw=6.2832;R.rv+=14;SF.wing()});
  at(.6,()=>{rpose('b_kick');R.bv*=.2;R.xt=Math.min(0,YX+Y.x+830-RX);R.yt=-30;const[u,v]=yxy();SF.whoosh();slash(u+640,v+30,1350,{d:RD(),sq:.34,r:.1,dir:-1,a0:.9,sp:4.3,l:.46,w:.44});slash(u+560,v+40,1050,{d:RD(),sq:.3,r:-.05,dir:-1,a0:.7,sp:4,l:.36,w:.6})});
  at(.67,()=>{const[u,v]=yxy();hurtY(2.1,u+70,v+20,3.2);Y.xv-=500;feathers(u,v,14,1700);trail(u-500,v+10,800,150,3.14,{d:RD(),l:.3})});
  at(1.2,()=>{rpose('b');cmR();R.yt=0;R.fast=0;R.tt=0});return 1.45},
 cut(){rpose('b_slash');R.tt=-.08;SF.wing();R.rv-=3;
  at(.16,()=>{const[u,v]=yxy(),[a,b]=rxy();R.rv+=8;R.tt=.08;slash(a-180,b-60,900,{d:RD(),sq:.62,r:.3,dir:-1,a0:.7,sp:3.6,l:.34});slash(u+330,v,1000,{d:RD(),sq:.5,r:-.45,dir:-1,a0:.6,sp:3.7,l:.38});at(.05,()=>hurtY(.9,u+40,v-60,2.8))});
  at(.42,()=>{const[u,v]=yxy();R.rv-=8;R.tt=-.05;slash(u+300,v,1180,{d:RD(),sq:.55,r:.6,a0:.4,sp:3.9,l:.44,w:.5});slash(u+280,v,900,{d:RD(),sq:.4,r:.5,a0:.6,sp:3.6,l:.36,w:.6});at(.05,()=>hurtY(1.5,u+40,v,3.5))});
  at(.95,()=>{rpose('b');R.tt=0});return 1.4},
 form(){const to=R.form==='l'?'b':'l',[a,b]=rxy();rpose('b_cast');R.rv-=6;R.spT=.35;feathers(a,b-100,22,2200);SF.wing();if(to==='b'){duskT=.7;SF.dark()}else{auT=.9;SF.grow()}
  at(.24,()=>{R.form=to;R.pose=to;rpose('b');R.spT=1.2;R.spv+=9;R.rv+=9;flash=calm?.06:to==='l'?.3:.12;const[a,b]=rxy(),c=RC();wave(a,b,1.1);feathers(a,b-100,30,2600);add(14,a,b,2300,2300,.5,hot(c,.32),{z:0});add(16,a,60,420,110,.7,hot(c,1.3),{gr:6});add(16,a,b,300,300,.4,hot(c,.9),{gr:6});glint(a,b,26,600,RP());if(to==='b')R.eye=1;ui()});
  at(.42,()=>{R.spT=.95});later(.6,()=>{R.eye=0;duskT=0;auT=0});return .5},
 six(){duskT=1;lockD(Y);R.eye=1;R.yt=-120;R.spT=1.25;R.rv+=6;SF.dark();SF.stop();shake=14;ca=.02;const[a,b]=rxy();wave(a,b-300,1.2);feathers(a,b-200,18,1500);add(14,a,b-300,2600,2600,.7,hot(RC(),.3),{z:0});
  at(.55,()=>{rpose('b_dash');R.xt=YX+Y.x+720-RX;R.fast=1;SF.whoosh();trail(RX+R.x-900,-960,950,800,Math.PI,{d:RD(),l:.5})});
  const ln=[];for(let i=0;i<12;i++)at(.72+i*.12,()=>{const[u,v]=yxy(),r=rnd(.1,.8)*(i%2?1:-1),y=v+rnd(-380,380);rpose(i%2?'b_slash':'b_dash');R.xt=YX+Y.x+(i%2?-480:720)-RX;R.rv+=i%2?9:-9;slash(u+rnd(-60,200),y,rnd(800,1150),{d:RD(),sq:rnd(.3,.6),r,dir:i%2?1:-1,a0:i%2?.4:.6,sp:3.8,l:.36,w:.5});const p={k:15,x:u,y,w:2800,h:24,l:9,m:9,c:hot(RP(),1.1),vx:0,vy:0,r,vr:0,g:0,dr:0,a:.7,ad:RD(),gr:0,z:2,cl:0,hold:RD()};P.push(p);ln.push(p);add(15,u,y,3400,90,.15,hot(RP(),1.7),{r});hurtY(.5,u+rnd(-120,120),y,r);Y.xv+=330});
  at(2.3,()=>{R.fast=0;R.xt=0;rpose('b_cast');R.yt=0});
  at(2.75,()=>{const[u,v]=yxy();flash=calm?.05:.12;ca=.03;for(const p of ln){p.l=p.m=.32;p.h=46;p.c=hot(RP(),1.5);p.a=1}hurtY(2.6,u,v,3.1);wave(u,v,2);at(.09,()=>wave(u,v,1.2));feathers(u,v,40,2600);fog(u,v,6,800,{c:[.22,.1,.42],ad:.1});R.rv-=12});
  at(3.2,()=>{duskT=0;R.eye=0;R.spT=.95;rpose('b')});return 3.25},
 dart(){rpose('b_cast');R.rv+=2;SF.wing();const x0=RX+R.x;
  for(let i=0;i<5;i++){const a=-.52-i*.42,x=x0+Math.cos(a)*760-40,y=-1080+Math.sin(a)*700;at(.03+i*.04,()=>{add(14,x,y,420,300,.4,hot(RC(),.4));glint(x,y,4,160,RP());const p={k:FK(),x,y,w:560,h:270,l:9,m:9,c:R.form==='l'?[1.2,1.22,1.35]:[1.7,1.5,2.4],vx:0,vy:0,r:3.1-i*.05,vr:0,g:0,dr:0,a:1,ad:0,gr:0,z:2,cl:0,fi:.1,own:R};P.push(p);
    at(.32+i*.05,()=>{const[u,v]=yxy(),ty=v+(i-2)*60,d=Math.atan2(ty-y,u-x),l=Math.hypot(u-x,ty-y)/7200;p.own=0;p.r=d;p.vx=Math.cos(d)*7200;p.vy=Math.sin(d)*7200;p.l=l;p.m=l+.3;trail(x,y,520,110,d,{vx:p.vx,vy:p.vy,l,d:RD()});SF.whoosh();later(l,()=>{if(Math.abs(u0()-u)<420)hurtY(i>3?1.4:.5,u0()+70,ty,d)})})})}
  at(.8,()=>rpose('b'));return .9},
 gale(){rpose('b_cast');R.rv+=5;SF.wing();if(R.form==='b')duskT=.45;else auT=.4;SF.wind(2);const e={k:'to',x:RX+R.x-420,y:-800,w:620,h:1000,vx:-1050,t:0,l:2.1,d:RD()};
  at(.18,()=>{E.push(e);for(let i=0;i<34;i++)add(FK(),0,0,rnd(150,290),rnd(80,140),2,FC(),{fi:.3,tm:rnd(2,6),tp:rnd(6),r:rnd(6),vr:rnd(-4,4),z:i%2?2:1,or:{x:e.x,y:-rnd(50,1500),a:rnd(TAU),d:rnd(130,480),v:-rnd(6,9),dv:rnd(-20,60),vy:-rnd(20,160),e}});
   let c=0;for(let i=0;i<16;i++)later(.15+i*.12,()=>{if(c>=7||over)return;const u=u0();if(Math.abs(e.x-u)<620){e.vx=-160;c++;const v=-900+rnd(-300,300);slash(u+rnd(-60,120),v,rnd(560,800),{d:RD(),sq:rnd(.25,.45),r:rnd(-.6,.6),dir:c%2?1:-1,l:.3});if(c===7)hurtY(1.7,u,v,-1.6);else hurtY(.42,u+rnd(-60,60),v)}});later(2.1,()=>{duskT=0;auT=0})});
  at(.62,()=>rpose('b'));return .75},
 /* 气流：推开，吹散对面放出来的东西 */
 gust(){rpose('b_slash');R.rv+=12;R.tt=-.06;SF.wing();SF.wind(.7);const[a,b]=rxy();
  at(.1,()=>{for(let i=0;i<4;i++){add(16,a-300-i*230,b+40,120,420,.5,hot(RC(),.8),{gr:2.6,vx:-1500});trail(a-700-i*120,b-400+i*260,800,150,Math.PI,{vx:-1900,d:RD(),l:.45,o:.8})}for(let i=0;i<26;i++)add(FK(),a-rnd(100,500),b+rnd(-600,600),rnd(120,220),rnd(60,110),rnd(.6,1.1),FC(),{vx:-rnd(1800,4200),vy:rnd(-200,200),dr:1.2,tm:rnd(3,8),tp:rnd(6),r:rnd(6),vr:rnd(-5,5)});fog(a-500,b+300,5,500,{vx:-1800});wave(a-300,b,.8);
   let c=0;if(Y.pr){const p=Y.pr;Y.pr=null;p.tr.live=0;p.tr.t=0;p.tr.l=.3;shards(p.x,p.y,16,1800);c=1}const n=WQ.length;WQ=WQ.filter(e=>e.a!==Y||e.k==='storm'||e.k==='swap');if(WQ.length<n){coldT=0;frzT=0;c=1}if(c)pop(R,'吹散')});
  at(.16,()=>{if(hurtY(.7,u0()+60,-900,3.1)){Y.vx-=2600;Y.gv+=12}});at(.45,()=>{rpose('b');R.tt=0});return .55},
 /* 天降羽毛：悬在头顶，普攻打中就射一枚 */
 call(){rpose('b_cast');SF.wing();SF.grow();R.fea={n:6,t:9};const[a,b]=rxy();feathers(a,b-500,14,900);add(14,a,b-600,1400,700,.4,hot(RC(),.3));at(.34,()=>rpose('b'));return .4},
 shell(){rpose('b_cast');R.tt=-.04;SF.grow();const[a,b]=rxy();add(16,a-420,b-180,80,240,.3,hot(LU,1.2),{gr:3});trail(a-900,b-120,620,120,3.08,{d:2,l:.3});
  at(.2,()=>{if(gap()>2000||Y.st==='down'||Y.inv>0){if(Y.dg>0)perfect(Y);return}Y.spk=null;hurtY(1,u0(),-900,3.1);if(Y.dead)return;stop(Y);Y.st='lock';Y.trap=1.85;Y.store=0;const u=u0();const e={k:'bu',x:u+20,y:-870,w:1010,h:1010,t:0,l:1.9};E.push(e);Y.vx=0;glint(u,-900,20,900,LP);auT=.4;
   later(1.86,()=>{if(Y.st!=='lock'||over)return;Y.trap=0;auT=0;const u=u0(),k=curK;SF.ice(1.4);wave(u,-880,1.3);for(let i=0;i<34;i++){const a=rnd(TAU);add(2+(rnd(6)|0),u+Math.cos(a)*880,-870+Math.sin(a)*880,rnd(90,220),rnd(90,220),rnd(.6,1.2),[1.15,1.1,1.35],{vx:Math.cos(a)*rnd(300,1500),vy:Math.sin(a)*rnd(300,1300),g:1500,tm:rnd(4,12),tp:rnd(6),r:rnd(6),vr:rnd(-6,6),fl:1})}Y.st='hurt';Y.stun=.3;if(Y.store)dmg(Y,Y.store);Y.store=0;hurtY(1,u+40,-900,3.1);feathers(u,-900,18,2200)})});
  at(.5,()=>{rpose('b');R.tt=0});return .6},
 /* 极光：伤害低，慢五秒，自己回血 */
 tide(){rpose('b_open');R.bv=0;R.rv-=3;R.spT=1.18;R.yt=-70;SF.wing();SF.grow();tone(220,.18,4.6,330,0,'triangle');tone(330,.14,4.6,440,.3,'triangle');noise(700,1.5,.10,5,1600);const[a,b]=rxy();seaT=1;wave(a,b,.8);add(16,a,60,420,110,.9,hot(LP,.9),{gr:7});
  for(let i=0;i<16;i++)add(18,a+rnd(-300,300),b+rnd(-200,500),rnd(150,260),rnd(75,130),rnd(3,4.8),[1.12,1.14,1.25],{vx:rnd(-420,120),vy:-rnd(60,240),dr:.35,g:-26,tm:rnd(.8,2),tp:rnd(6),r:rnd(6),vr:rnd(-.7,.7),fi:.4});
  later(.5,()=>{Y.sw=5.2;Y.sf=.5});for(let i=0;i<20;i++)later(.5+i*.24,()=>{const x=(YX+RX)/2+rnd(-1500,1500);add(18,x,rnd(-300,60),rnd(130,250),rnd(65,125),rnd(2,3.2),[1.12,1.14,1.25],{vx:rnd(-70,70),vy:-rnd(140,320),dr:.12,tm:rnd(.8,1.8),tp:rnd(6),r:rnd(6),vr:rnd(-.6,.6),fi:.4,z:i%3?2:0});glint(x,rnd(-1300,0),2,200,LP,{g:-60})});
  for(let i=0;i<10;i++)later(.7+i*.5,()=>{if(over)return;if(Y.st!=='down'){dmg(Y,12);Y.hit=.06;const[u,v]=yxy();glint(u+rnd(-160,160),v+rnd(-300,400),6,220,LP,{g:-90})}heal(R,10);const[a,b]=rxy();for(let k=0;k<4;k++)add(17,a+rnd(-300,300),b+rnd(200,700),rnd(40,90),rnd(40,90),1,hot([1.3,1.25,.9],1.2),{vy:-rnd(300,600),fi:.15})});
  later(5.7,()=>{seaT=0});at(1.35,()=>{R.yt=0;R.spT=.95;rpose('b')});return 1.45}};
/* 空中普攻：斜着踹下来 */
RM.air=()=>{rpose('b_jump');R.tt=-.12;R.vz=Math.min(R.vz,-300);R.rv+=8;SF.wing();
 at(.09,()=>{rpose('b_kick');R.tt=.28;R.vz=3600;R.vx=-1900;SF.whoosh();const[a,b]=rxy();trail(a-300,b+260,820,340,2.6,{d:RD(),l:.34});slash(a-420,b+180,1200,{d:RD(),sq:.4,r:-.5,dir:-1,a0:.8,sp:4,l:.38,w:.46});feathers(a,b,8,1300)});
 at(.15,()=>{const[u,v]=yxy();if(hurtY(1.4,u+80,v-60,2.4))feathers(u,v,10,1600)});return .4};
const heal=(f,v)=>{f.hp=Math.min(HP-f.frost,Math.max(f.hp,Math.min(HP-f.frost,f.hp+v)))};
const plume=()=>{R.fea.n--;const o=R.orb[R.fea.n],[u,v]=yxy(),x=o?o.x:RX+R.x,y=o?o.y:-1700,d=Math.atan2(v-y,u-x),l=Math.hypot(u-x,v-y)/6500;add(FK(),x,y,460,220,l,FC(),{r:d,vx:Math.cos(d)*6500,vy:Math.sin(d)*6500});trail(x,y,380,80,d,{vx:Math.cos(d)*6500,vy:Math.sin(d)*6500,l,d:RD()});later(l,()=>{if(Y.dead||over)return;dmg(Y,16);const[u,v]=yxy();glint(u,v,8,240,RP());add(12,u,v,340,340,.12,hot(RP(),.8))})};
/* ---- 出招 ---- */
const CUT={atk:.6,throw:.66,sweep:.6,spike:.72,rain:.8,dash:.6,shoot:.86,spk:.8,swap:.8,cut:.6,dart:.86,gale:.8,gust:.8,call:.8,shell:.8,form:.75,rush:.9};
const slot=(f,s)=>f===Y?{atk:'atk',hold:'swap',m1:Y.form==='L'?'throw':'dash',m2:Y.form==='L'?'spike':'shoot',m3:'rain',skill:'spk',ult:'storm',alt:'swap',dodge:'dodge',jump:'jump'}[s]:{atk:'atk',hold:'gale',m1:'dart',m2:'call',m3:'gust',skill:R.form==='b'?'cut':'shell',ult:R.form==='b'?'six':'tide',alt:'form',dodge:'dodge',jump:'jump'}[s];
const CI={storm:['时停暴风雪','face_y'],six:['六翼乱切','face_b'],tide:['极光','face_l']};
const press=(f,k)=>{f.buf={k,t:.32}};
function exec(f,k){if(over||cut||mode!=='fight'&&mode!=='train'||flow>0)return false;const A=f.act;
 if(k==='jump'){if(f.z<0||!(f.st==='free'||f.st==='act'&&!ULT[A.k]&&(A.t>=A.len*(A.cut||.7)||A.hit&&A.k==='atk'&&A.t>.16)))return false;if(f.act)fin(f);cur=f;f.z=-1;f.vz=-3650;f.air=f.adg=f.jp=0;f.vx=Math.abs(f.mx)>.25?Math.sign(f.mx)*1650:f.vx*.5;SF.jump(f);const x=f===Y?u0():RX+R.x;add(16,x,50,420,110,.4,hot(f===Y?CY:RC(),1),{gr:3,z:0});fog(x,0,4,420,{vx:-f.vx*.3});if(f===Y){Y.sv-=2.4;Y.lift=-.5;crack(x,700,.7);shards(x,-20,7,1300,.6,{dir:-1.57,arc:.9});for(let i=0;i<3;i++)spike(x-200+i*200,230+rnd(90),-1.57+(i-1)*.3,.32)}else{R.rv-=11;R.spv+=7;feathers(x,-500,9,1300)}return true}
 if(f.z<0&&k!=='dodge'){if(k!=='atk'||f.air||f.st!=='free')return false;f.air=1;begin(f,'air');return true}
 if(k==='dodge'){cur=f;curK=k;if(f.z<0&&f.adg)return false;if(f.st==='hurt'&&f.cN>=4&&f.en>=40){burst(f);return true}if(f.cd.dodge>0||!(f.st==='free'||f.st==='act'&&!ULT[A.k]))return false;stop(f);f.st='free';f.cd.dodge=CD.dodge;const s=Math.abs(f.mx)>.3?Math.sign(f.mx):f===Y?-1:1;f.vx=s*(f===Y?5600:6000);f.inv=.36;f.dg=.32;f.gc=0;f.gds=s;if(f.z<0){f.adg=1;f.vz=0}SF.dodge(f);zoom=Math.max(zoom,.025);const[x,y]=f===Y?yxy():rxy();add(14,x,y,1500,1900,.22,hot(f===Y?CY:RC(),.5));add(16,x,y+100,260,900,.3,hot(f===Y?CY:RP(),1),{gr:1.8});if(f.z>=0)crack(x,900,.8,f===Y?CY:RC());if(f===Y){shards(x,y+200,16,1500,.8,{dir:s>0?Math.PI:0,arc:1});pose(Y.form+'_idle');Y.gv+=s*9;Y.bv+=s*900}else{feathers(x,y,16,1500);rpose(f.z<0?'b_jump':s<0?'b_dash':'b_cast');later(.3,()=>{if(R.st==='free')rpose('b')});R.rv+=8}for(const[h,w,q]of[[-320,150,.8],[60,480,.7],[480,190,.8]])trail(x+s*520,y+h,980,w,s>0?0:Math.PI,{d:f===Y?0:RD(),l:.42,o:q,vx:s*900});fog(x,f.z,4,420,{vx:-s*800});return true}
 if(!(f.st==='free'||f.st==='act'&&!ULT[A.k]&&(A.t>=A.len*(A.cut||.7)||A.hit&&k!=='atk'&&A.k==='atk'&&A.t>.16&&!(f===R&&R.n===3))))return false;
 if(ULT[k]){if(f.en<100||sea>.3||frozen||opp(f).act&&ULT[opp(f).act.k])return false;f.en=0;fin(f);cut={k,f,t:0,l:calm?.7:1.05,n:CI[k][1]};who=f===Y?'Y':'R';SF.whoosh();k==='six'?SF.dark():k==='tide'?SF.grow():SF.ice(1);noise(3000,.6,.25,.7,300);const c=$('ct');c.textContent=CI[k][0];c.style.fontSize=H*.15+'px';c.className='on '+CI[k][1];$('game').classList.add('cut');buzz(3);return true}
 if(f.cd[k]>0)return false;if(f.act)fin(f);if(CD[k])f.cd[k]=CD[k];begin(f,k);return true}
/* 收招可以被下一招接掉：剩下的收尾动作一次做完 */
function fin(f){cur=f;for(const e of f.q.splice(0)){curK=e.k;e.f()}f.q=[];f===Y?cmY():cmR();f.act=null;f.st='free'}
let begin=function(f,k){cur=f;curK=k;f.q=[];f.gd=0;f.act={t:0,k,hit:0};f.st='act';who=f===Y?'Y':'R';const l=(f===Y?YM:RM)[k]();if(f.act){f.act.len=l;f.act.cut=CUT[k]}}
const burst=f=>{f.en-=40;stop(f);f.st='free';f.inv=.8;f.cN=0;const[x,y]=f===Y?yxy():rxy(),o=opp(f);pop(f,'挣脱');wave(x,y,1.3);add(16,x,y,300,300,.4,hot(f===Y?CY:RC(),1.2),{gr:6});SF.hit(1.6);SF.ice(1);if(f===Y){shards(x,y,24,2400);pose(Y.form+'_idle')}else{feathers(x,y,24,2400);rpose('b')}if(!(o.act&&ULT[o.act.k])&&o.st!=='down'){stop(o);o.st='hurt';o.stun=.4;o.vx=(o===R?1:-1)*2600;o===Y?pose(Y.form+'_hurt'):rpose('b_hurt')}};
/* ---- 每个人的一步 ---- */
function tick(f,dt){const d=opp(f),S=f===Y?1:-1;for(const k in f.cd)if(f.cd[k]>0)f.cd[k]-=dt;for(const k of['inv','dg','pf','crit','wet','gT','gho'])if(f[k]>0)f[k]-=dt;f.nohit+=dt;if(f.sw>0)f.sw-=dt;for(const g of f.gh)g.t+=dt;f.gh=f.gh.filter(g=>g.t<.42);if(f.dg>0)wake(f,dt);const s=f.sw>0?f.sf:1;
 if(f===R&&R.form==='l'&&f.nohit>3&&f.hp>0&&!over)heal(R,12*dt);if(f===Y&&Y.trap>0)Y.trap-=dt;
 f.lag+=(f.hp-f.lag)*Math.min(1,dt*(f.st==='hurt'||f.st==='lock'?.6:4));if(mode==='train'&&f.st==='free'&&f.nohit>1.2){f.hp=Math.min(HP,f.hp+900*dt);f.frost=0}if(mode==='train')f.en=100;
 if(f===R&&frozen)return;dt*=s;fall(f,dt);
 if(f.buf){f.buf.t-=dt/s;const k=f.buf.k;if(exec(f,k))f.buf=f.buf&&f.buf.k===k?null:f.buf;else if(f.buf&&f.buf.t<=0)f.buf=null}
 if(f.st==='act'){const A=f.act;A.t+=dt;cur=f;const q=f.q;f.q=[];for(const e of q){if(f.act!==A)break;if((e.t-=dt)<=0){curK=e.k;cur=f;e.f()}else f.q.push(e)}if(f.act===A&&!ULT[A.k]&&!f.buf&&f.z>=0&&Math.abs(f.mx)>.4&&A.t>=A.len*(A.cut||.7)+.05){fin(f);f.fast=0;f.tt=0}else if(f.act===A&&A.t>=A.len&&!f.q.length){f.act=null;f.st='free';f.fast=0;f.tt=0;f===Y?cmY():cmR()}}
 else if(f.st==='hurt'){f.stun-=dt;if(f.stun<=0)f.st='free'}
 else if(f.st==='down'){f.dt+=dt;if(!f.dn){f.dn=1;if(f===Y){Y.tt=-.3;Y.wep=0;Y.wT=0;const m=META[Y.pose];if(!m.d)Y.cr={x:u0()+m.kx-ORG[0],y:m.ky-ORG[1]+Y.z,vx:Y.form==='L'?560:-380,vy:-1500,r:0,b:0}}else{R.yt=-190;R.tt=.45}}
  {const x=f===Y?u0():RX+R.x;if(!f.ws&&f.dn===1&&(f===Y?x<=-WALL+20:x>=WALL-20)){f.ws=1;const y=-900+f.z,o=f===Y?-1:1;f.vx*=-.35;if(!f.dead)dmg(f,28);pop(f,'撞墙');curK='wall';cur=opp(f);jolt(1.8,x,y,o);boom(x+o*160,y,1.5,o>0?Math.PI:0,f===Y?RD():0);wave(x+o*200,y,1)}}
  if(f.dn===1&&f.dt>.3&&f.z>=0){f.dn=2;const x=f===Y?u0():RX+R.x;if(f===Y){pose(Y.form+'_down',.14);Y.tt=0;Y.tilt=0;Y.tv=0;fog(x,60,6,700,{c:[.8,.85,1.1]});glint(x,20,12,700)}else{rpose('b_down');R.y=R.yv=R.yt=0;R.tt=R.tilt=R.tv=0;fog(x,60,6,700,{c:[.5,.45,.8]});feathers(x,-60,14,1200)}SF.hit(.9);shake=Math.max(shake,calm?5:18);wave(x,60,.4)}
  if(f.dn===2&&f.dt>(f.dead?1e9:1.05)){f.st='free';f.inv=.75;f.cN=0;if(f===Y){Y.cr=null;Y.wT=1;pose(Y.form+'_idle',.12);Y.gv+=6;Y.lift=.5;const x=u0();for(let i=0;i<5;i++)spike(x-420+i*210,340+300*Math.sin(i/4*3.14),-1.5708+(i-2)*.16,.45,{dk:i%2});SF.ice(.8)}else{rpose('b');R.y=-20;R.yv=-900;R.rv+=8;feathers(RX+R.x,-700,12,1500);SF.wing()}}}
 /* 走路、防御 */
 const free=f.st==='free',back=f.mx*S<-.35;f.gd=free&&back&&f.dg<=0&&f.z>=0;const thr=d.st==='act'||WQ.some(e=>e.a===d)||d===Y&&Y.pr,stance=f.gT>0||f.gd&&thr;
 /* 轻推就是全速；防御时也能慢慢退；空中能微调 */
 const ax=Math.abs(f.mx),mv=free&&f.dg<=0&&ax>.18?Math.sign(f.mx)*Math.min(1,ax*1.6)*(f===Y?1480:1640)*(stance?.34:back?.86:1):0;if(f.dg>0)f.vx*=Math.exp(-dt*5);else f.vx+=(mv-f.vx)*Math.min(1,dt*(f.z<0?(mv?6:1.2):f.st==='down'?4:mv?24:16));
 const m=f.vx*dt;if(f===Y)YX+=m;else RX+=m;
 if(free&&f.z<0){const up=f.vz<0;if(f===Y){pose(Y.form+'_jump',.03);Y.tt=clamp(f.vx/9000,-.14,.14)+(up?-.05:.04);Y.lift=up?-.35:.7}else if(f.dg<=0){rpose('b_jump');if(R.form==='b'){R.tt=clamp(-.42+f.vz/6200,-.95,.12);R.spT=up?.72:.95}else{R.tt=clamp(f.vz/26000,-.13,.1);R.spT=up?.8:1.15}}}
 else if(free){if(f===R&&R.spT>1&&!R.eye)R.spT=.95;if(f===Y){pose(stance?Y.form+'_guard':Y.form+'_idle',.03);Y.tt=stance?-.03:clamp(f.vx/9000,-.09,.09);Y.gv+=clamp(f.vx/900,-1,1)*dt*9;if(Math.abs(f.vx)>300&&rnd()<dt*26){const x=u0()-Math.sign(f.vx)*rnd(100,500);add(17,x,rnd(-60,50),rnd(30,80),rnd(30,80),.7,hot(SN,1.1),{vy:-rnd(20,120)});if(rnd()<.3)crack(x,rnd(200,340),.7)}}else if(f.dg<=0){rpose(stance?'b_guard':'b');R.tt=stance?.02:clamp(f.vx/8000,-.1,.1)}}}
/* 重力和落地 */
function fall(f,dt){if(f.z>=0&&f.vz>=0){f.z=0;return}if(f.dg>0&&f.st==='free')return;f.vz+=10400*dt;f.z+=f.vz*dt;if(f.z>=0){const v=f.vz,hd=v>3300&&f.st==='act';f.z=0;f.vz=0;const x=f===Y?u0():RX+R.x,c=f===Y?CY:RC();if(f===R){R.spT=.95;R.yv+=260}else Y.sv+=2.6;if(f.st==='down')return;SF.land(hd);fog(x,20,hd?6:3,hd?560:360);add(16,x,55,340,90,.36,hot(c,.9),{gr:hd?6:3.4,z:0});if(hd){shake=Math.max(shake,calm?4:15);crack(x+(f===Y?260:-260),1300,1.1,c);if(f===Y)for(let i=0;i<4;i++)spike(x+260+i*150,260+i*40,-1.4+rnd(-.2,.2),.4,{dk:i%2})}}}
/* 闪避路上留下的东西：残影，加上她脚下一路冒出来的冰、Raz 一路掉的羽毛 */
function wake(f,dt){if((f.gc-=dt)>0)return;f.gc=.03;const x=f===Y?u0():RX+R.x,s=f.gds,y=-900+f.z;f.gh.push({x,z:f.z,p:f.pose,t:0,tl:f===Y?Y.tilt:R.tilt});if(f===Y){if(f.z>=0)spike(x-s*180,rnd(240,430),-1.5708-s*.42,.34,{dk:rnd()<.4});glint(x,y+rnd(-300,500),4,240);for(let i=0;i<2;i++)add(9,x+rnd(-200,200),y+rnd(-500,700),rnd(50,110),rnd(50,110),.8,hot(SN,1),{vx:-s*rnd(200,700),vr:rnd(-3,3),dr:2})}else{feathers(x,y,3,520,{vx:-s*rnd(100,600)});glint(x,y+rnd(-400,400),4,240,RP())}for(let i=0;i<3;i++)add(15,x-s*rnd(100,500),y+rnd(-620,760),rnd(500,900),rnd(8,16),.24,hot(f===Y?SN:RP(),.9),{vx:-s*1600,r:s>0?Math.PI:0,dr:2})}
function step(dt){if(paused)return;if(cut){cut.t+=dt;T+=dt*.15;FT=dt*.15;if(cut.t>=cut.l){const c=cut;cut=null;$('ct').className='';$('game').classList.remove('cut');if(!over)begin(c.f,c.k)}else return}
 if(flow>0&&(flow-=dt)<=0&&flowF){const f=flowF;flowF=null;f()}if(slow>0){slow-=dt;dt*=slow>.35?.28:.6}
 for(const f of[Y,R])if(f.wh>0)f.wh-=dt;kick*=Math.exp(-dt*11);airK+=(clamp(Math.max(-Y.z,-R.z)/640,0,1)-airK)*Math.min(1,dt*9);const kx=k=>Math.min(1,dt*k);shake*=Math.exp(-dt*9);zoom*=Math.exp(-dt*6);ca*=Math.exp(-dt*7);flash=Math.max(0,flash-dt*1.7);cold+=(coldT-cold)*kx(7);dusk+=(duskT-dusk)*kx(6);frz+=(frzT-frz)*kx(frzT?3:7);au+=(auT-au)*kx(2.4);mo+=(moT-mo)*kx(2.2);sea+=(seaT-sea)*kx(seaT?1.25:2.1);sl+=((Y.sw>0?Y.sf<.7?1:.35:0)-sl)*kx(4);const fd=hs>0?dt*.45:dt;if(hs>0){hs-=dt;dt*=.06}T+=dt;FT=fd;
 if(mode==='fight'&&!over&&!frozen&&flow<=0&&sea<.02||mode==='fight'&&sea>=.02&&!over)if((clock-=dt)<=0){clock=0;timeUp()}
 if(mode!=='menu'&&flow<=0||over){for(const f of[Y,R])if(f.cpu&&!over)ai(f,dt);tick(Y,dt);tick(R,dt)}else{for(const f of[Y,R]){f.lag=f.hp;f.mx=0;f.buf=null}}
 if(WQ.length){const q=WQ;WQ=[];for(const e of q){if(frozen&&e.a===R){WQ.push(e);continue}if((e.t-=dt)<=0){cur=e.a;curK=e.k;e.f()}else WQ.push(e)}}
 const p=Y.pr;if(p){p.x+=p.v*dt;const[a,b]=rxy();p.y+=(b-120-p.y)*Math.min(1,dt*9);p.tr.x=p.x+430;p.tr.y=p.y+20;if(rnd()<.8)glint(p.x-300,p.y,2,120);if(!p.ps&&p.x>a-620){curK='throw';cur=Y;if(hurtR(2.1,a-40,b-120,300)){Y.pr=null;p.tr.live=0;p.tr.t=0;p.tr.l=.3;shards(a-160,b-120,30,2300,1.2,{dir:.1,arc:1.5});fog(a,b-100,4,600,{vx:500})}else p.ps=1}if(p.x>RX+3500){Y.pr=null;p.tr.live=0;p.tr.l=p.tr.t+.1}}
 /* 不重叠、不出界 */
 const ult=Y.act&&ULT[Y.act.k]||R.act&&ULT[R.act.k];YX=clamp(YX,-WALL-Y.x,WALL-620-Y.x);RX=clamp(RX,-WALL+620-R.x,WALL-R.x);const g=gap();if(g<620&&!ult){const k=(620-g);const a=Math.min(k/2,Math.max(0,YX+Y.x+WALL));YX-=a;RX+=k-a;if(RX+R.x>WALL){const o=RX+R.x-WALL;RX-=o;YX-=o}}
 const spr=(o,k,v,t,a,b)=>{for(let i=3;i--;){o[v]+=((t-o[k])*a-o[v]*b)*dt/3;o[k]+=o[v]*dt/3}};
 const Dt=dt;dt*=1-.55*sl;YT+=dt;spr(Y,'tilt','tv',Y.tt,140,17);spr(Y,'gust','gv',0,34,5);spr(Y,'sq','sv',0,300,18);spr(Y,'bn','bv',0,210,15);spr(Y,'x','xv',Y.xt,Y.fast?900:150,Y.fast?48:22);dt=Dt;Y.lift*=Math.exp(-dt*2);Y.wr*=Math.exp(-dt*22);Y.hit=Math.max(0,Y.hit-dt);Y.oT+=dt;Y.wep+=(Y.wT-Y.wep)*Math.min(1,dt*13);
 const mid=(YX+Y.x+RX+R.x)/2;camX+=(clamp(mid,-1000,1000)-camX)*Math.min(1,dt*5);if(Y.cr){const c=Y.cr;c.vy+=3600*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;if(c.y>165){c.y=165;if(c.b++<3&&c.vy>200){SF.ice(.3);glint(c.x,c.y,5,120)}c.vy*=-.38;c.vx*=.6}c.r=c.b>2?c.r+(.12-c.r)*Math.min(1,dt*9):c.r+c.vx*dt*.004}
 R.hit=Math.max(0,R.hit-dt);R.tw*=Math.exp(-dt*13);if(R.tw<.03)R.tw=0;const rd=frozen?0:dt*(R.sw>0?.4+.6*R.sf:1);RT+=rd;R.oT+=dt;
 if(rd){spr(R,'bn','bv',0,210,15);spr(R,'sq','sv',0,300,18);spr(R,'x','xv',R.xt,R.fast?700:120,R.fast?42:20);spr(R,'y','yv',R.yt,46,8);spr(R,'tilt','tv',R.tt,60,9);spr(R,'sp','spv',R.spT,60,8);R.ph+=rd*(.42+Math.abs(R.vx)/2600)*TAU;const f=Math.sin(R.ph+.45*Math.sin(R.ph));spr(R,'rot','rv',.02+.13*f,90,12);for(let i=3;i--;){R.tipV+=((R.rot-R.tip)*150-R.tipV*13)*rd/3;R.tip+=R.tipV*rd/3}R.wind=.05+clamp((R.xv+R.vx)/2600,-.5,.6);for(let i=0;i<5;i++){if((R.lt[i]-=rd)<-.16)R.lt[i]=rnd(1.6,5.5);const o=RAZ[R.pose].d&&!R.eye?0:R.eye?1:R.lt[i]<0?0:R.hit>0?1:.8;R.lid[i]+=(o-R.lid[i])*Math.min(1,rd*30)}}
 orbits(dt);if(rnd()<dt*9)add(17,camX+rnd(-1500,1500),rnd(-2100,-50),rnd(16,46),rnd(16,46),rnd(1.5,3),hot(SN,.9),{vx:rnd(-50,10),vy:rnd(20,70),tw:rnd(9),fi:.5});
 for(const p of P)if(p.or&&p.or.e)p.or.x=p.or.e.x;stepFx(fd)}
/* 绕身的冰刺、头顶的羽毛 */
function orbits(dt){const keep=(f,n,mk)=>{while(f.orb.length<n){const p=mk();P.push(p);f.orb.push(p)}while(f.orb.length>n)f.orb.pop().l=0;for(const p of f.orb)p.l=p.m=9};
 const mk=(k,w,h,c)=>()=>({k,x:0,y:-9e3,w,h,l:9,m:9,c,vx:0,vy:0,r:0,vr:0,g:0,dr:0,a:1,ad:0,gr:0,z:2,cl:0});
 if(Y.spk){Y.spk.t-=dt;Y.spk.icd-=dt;Y.spk.gr=(Y.spk.gr||0)-dt;if(Y.spk.t<=0||Y.spk.n<=0||Y.st==='down')Y.spk=null}keep(Y,Y.spk?Y.spk.n:0,mk(0,430,116,hot(ICE,1.12)));Y.orb.forEach((p,i)=>{const a=T*2.4+i*TAU/Y.orb.length;p.x=u0()+Math.cos(a)*470;p.y=-820+Y.z+Math.sin(a)*120+Math.sin(T*3+i)*20;p.r=-1.45+Math.cos(a)*.16;p.z=Math.sin(a)>0?2:0;p.c=hot(ICE,Math.sin(a)>0?1.15:.75)});
 if(R.fea){R.fea.t-=dt;if(R.fea.t<=0||R.fea.n<=0)R.fea=null}keep(R,R.fea?R.fea.n:0,mk(8,330,160,[1.5,1.4,2]));R.orb.forEach((p,i)=>{const a=-1.5708+(i-(R.orb.length-1)/2)*.3;p.k=FK();p.c=FC();p.x=RX+R.x+Math.cos(a)*760;p.y=-1130+R.y+R.z+Math.sin(a)*640+Math.sin(T*2.4+i)*22;p.r=2.2+(i-2.5)*.12})}
/* ---- 电脑 ---- */
function ai(f,dt){const d=opp(f),g=gap(),L=DIF[diff][2],S=f===Y?1:-1;f.aT=(f.aT||0)-dt;f.gW=(f.gW||0)-dt;
 /* 看到你出手，来得及就挡或者闪 */
 const key=d.act&&d.act.id;if(d.st==='act'&&d.act!==f.seen){f.seen=d.act;const x=rnd();if(f.st==='free'||f.st==='act'){if(x<.15*L&&f.cd.dodge<=0||x<.15*L&&!f.cd.dodge)f.plan={t:rnd(.03,.12),k:'dodge'};else if(LOW[d.act.k]&&x<.6*L)f.plan={t:d.act.k==='spike'?.2:rnd(.06,.16),k:'jump'};else if(x<.15*L+.34*L)f.gW=rnd(.35,.8)}}
 if((d===Y&&Y.pr||WQ.some(e=>e.a===d))&&rnd()<dt*2.2*L)f.gW=.4;
 if(f.st==='hurt'&&f.cN>=4&&f.en>=40&&rnd()<dt*3.2*L)press(f,'dodge');
 if(f.plan&&(f.plan.t-=dt)<=0){press(f,f.plan.k);f.plan=null}
 if(f.gW>0&&f.st==='free'){f.mx=-S;return}
 if(f.st==='act'&&f.act.k==='atk'&&f.act.hit&&!f.buf&&rnd()<dt*14*(.5+.5*L)){press(f,rnd()<.82?'atk':slot(f,rnd()<.5?'m1':'skill'));return}
 if(f.st!=='free'){f.mx=0;return}
 if(f.z<0){f.mx=f.jd?-S:g>800?S:0;if(!f.air&&!f.jd&&g<1450&&f.vz>-1100&&rnd()<dt*16*L)press(f,'atk');return}
 const want=f===Y?Y.form==='L'?1250:920:R.form==='b'?1150:1650;f.mx=g>want+140?S:g<want-330?-S*.7:f.mx*.9;if(Math.abs(f.mx)<.3)f.mx=0;if(f.mx*S<0&&d.st!=='act'&&g>900)f.mx=0;
 if(f.aT>0)return;f.aT=rnd(.28,.75)/(.45+.55*L);if(d.st==='down')return;
 if(f.en>=100&&rnd()<.6){press(f,slot(f,'ult'));return}
 if(g>850&&g<2100&&rnd()<.12){f.jd=0;press(f,'jump');f.mx=S;return}
 const o=[],a=(k,w)=>{if(!(f.cd[k]>0))o.push([k,w])};
 if(f===Y){if(Y.form==='L'){if(g<1450)a('atk',5);a('throw',g>1200?3:.6);if(g<1900)a('spike',2);if(g<1250)a('swap',.8)}else{if(g<1080)a('atk',5);if(g<2000)a('dash',2.4);a('shoot',g>1200?2:.7);if(g>1700)a('swap',.8)}a('rain',R.wet>0?0:1);if(!Y.spk)a('spk',1.1)}
 else{if(g<2000)a('atk',4);a('dart',g>1200?2.2:.6);if(!R.fea)a('call',1);if(g<1100||Y.pr)a('gust',1.3);a('gale',1.1);if(R.form==='b'){if(g<1450)a('cut',2.6);if(f.hp<380)a('form',2)}else{if(g<1900)a('shell',2.2);if(f.hp>450)a('form',1.2)}}
 let s=o.reduce((x,e)=>x+e[1],0)*rnd();for(const[k,w]of o)if((s-=w)<=0){press(f,k);break}}
/* ---- 回合 ---- */
const reset=()=>{for(const f of[Y,R]){const w=f.wins,c=f.cpu,e=f.en;Object.assign(f,base(),{wins:w,cpu:c,en:e,aT:.6,gW:0,plan:null,seen:null,gho:0});f.orb.forEach(p=>p.l=0);f.orb=[]}Object.assign(Y,{form:'L',pose:'L_idle',cr:null,pr:null,spk:null,trap:0,store:0,wep:1,wT:1,wr:0});Object.assign(R,{form:'l',pose:'l',y:0,yv:0,yt:0,spT:.95,eye:0,fea:null,tw:0});YX=-640;RX=640;camX=0;WQ=[];E=[];P=P.filter(p=>!p.hold&&p.l<5);over=0;slow=0;hs=0;frozen=0;coldT=duskT=frzT=auT=moT=seaT=0;clock=75;cut=null;$('ct').className='';$('game').classList.remove('cut');ui()};
function startRound(){reset();if(mode==='train'){flow=0;big('练习');return}big('第'+'一二三四五'[round-1]+'回合');flow=1.15;flowF=()=>{big('开始');SF.hit(1);flow=0}}
function timeUp(){over=1;const a=Y.hp>=R.hp?Y:R;if(Y.hp===R.hp){Y.wins++;R.wins++}else a.wins++;big('时间到');flow=2.2;flowF=nextRound}
function nextRound(){if(Y.wins>=2||R.wins>=2){const w=Y.wins===R.wins?null:Y.wins>R.wins?Y:R;Y.wins=R.wins=0;showEnd(w)}else{round++;startRound()}}
function play(f,m){mode=m;me=f;Y.cpu=m==='fight'&&f!==Y;R.cpu=m==='fight'&&f!==R;Y.wins=R.wins=0;Y.en=R.en=0;round=1;paused=false;P=[];startRound()}
