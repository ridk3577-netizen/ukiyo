/* 把世界画出来 */
function hand(f){const m=META[P0(f)];return[f.x+f.face*m.hand[0],f.y+m.hand[1]]}
const loc=(f,p)=>{const c=Math.cos(f.lean+f.rot),s=Math.sin(f.lean+f.rot),x=p[0]*f.sx,y=p[1]*f.sy;return[f.x+f.face*(x*c-y*s),f.y+x*s+y*c]};
/* 会飘的人：头发、裙摆、呼吸 */
function sprite(f,key,a,o={}){
 if(key[0]==='g'&&!o.veil){/* 头纱单独一层，飘得比裙子大 */
  const b=f.gOn&&key===P0(f)&&!o.cut?f.gT0:9;if(b<GUP+GVEIL&&!o.old){const l=gLine(f);if(b<GUP)sprite(f,key.replace('g_','y_'),a,{...o,cut:[l,1]});if(b>GUP*.7)sprite(f,'v'+key.slice(1),a,{...o,veil:1,cut:[lerp(2.25,-.3,clamp((b-GUP*.7)/GVEIL,0,1)),1]});if(b<GUP)o={...o,cut:[l,-1]}}
  else sprite(f,'v'+key.slice(1),a,{...o,veil:1})}
 else if(key[0]==='y'&&f.gOn===false&&f.gT0<GDN&&key===P0(f)&&!o.cut){const l=gLine(f),q=key.replace('y_','g_');sprite(f,q,a,{...o,old:1,cut:[l,-1]});o={...o,cut:[l,1]}}
 const m=META[key],face=o.face??f.face,X=o.x??f.x,Y=o.y??f.y,rot=o.rot??(f.lean+f.rot),c=Math.cos(rot),s=Math.sin(rot),sx=f.sx,sy=f.sy,T=W.stop>0&&f.st==='ice'?0:W.t+(f===B?2:0),raz=f.k==='r',lie=/fall$/.test(key),mir=o.mir,veil=o.veil,cut=o.cut,gn=key[0]==='g',v=clamp(f.vx*face,-9,9);
 G.col(o.c||C.w,a,o.add||0);
 G.mesh(TX[key],9,cut?26:14,(u,w)=>{let x=m.l+u*m.w,y=m.t-w*m.h;const yy=lie?y*3:y;if(!lie){const k=clamp(1-y/1.2,0,1),q=k*(1-k*.8)*Math.min(1,Math.abs(x)*2.4);x+=(Math.sin(T*2.3+x*3+y*2.4)*.035-v*.022)*q;y+=Math.sin(T*2.9+x*4)*.012*q;y+=Math.sin(T*1.9)*.011*clamp(y-1,0,1);if(veil){const h=clamp((2.15-y)/1.5,0,1)*clamp(Math.abs(x+.05)*1.7-.25,0,1);x+=(Math.sin(T*1.9+y*2.7+x)*.06-v*.034)*h;y+=(Math.sin(T*2.3+x*3.2)*.04+Math.abs(v)*.02)*h}else if(gn){const h=clamp(1-y/.9,0,1);x+=(Math.sin(T*1.7+y*3+x*2)*.018-v*.012)*h}if(raz&&y>1.05&&x<-.12){const h=clamp((-x-.12)*1.8,0,1);x+=(Math.sin(T*2.1+y*3.4)*.045-v*.03)*h;y+=(Math.sin(T*2.6+x*3)*.035+Math.abs(v)*.022)*h}}
  x*=sx;y*=sy;const px=X+face*(x*c-y*s);let py=Y+x*s+y*c;if(mir)py=-py*.82-.03;return cut?[px,py,clamp((yy-cut[0])*cut[1]*7+.5,0,1)]:[px,py]})}
function wings(f,al,mir){const m=META[P0(f)].wing;if(!m)return;const b=f.form==='b',M=META[b?'wing_b':'wing_l'].root,t=TX[b?'wing_b':'wing_l'],T=W.t,fl=Math.sin(T*(b?3.1:2.1))*.09+f.flapV*-.75+f.gather*2.2,g=ease(f.grow??1),tilt=m[2]*Math.PI/180*-1,set=b?[[.62,.92],[.06,1.02],[-.58,.8]]:[[.0,1.02]];
 const one=(far,r,s)=>{const p=loc(f,[m[0]+(far?.13:0),m[1]]),S=(b?1.5:1.62)*s*g,dir=(far?-1:1)*f.face,R=(tilt+f.lean+f.rot+(far?1:1)*0)*f.face+dir*-(r+fl*(far?.85:1))*1;const y=mir?-p[1]*.82-.03:p[1];G.col(far?[.62,.62,.78]:C.w,al*(b?1:.92),b?0:.42);G.quad(t,p[0],y,S*dir,mir?-S*.82:S,mir?-R:R,G.ONE,M[0],1-M[1]);
  if(b&&f.uE&&!mir){const c=Math.cos(R),s2=Math.sin(R);for(const[ex,ey]of[[795,775],[698,940],[663,1040],[922,1203],[397,1270],[505,1293]]){const lx=(1-ex/1932-M[0])*S*dir,ly=(M[1]-ey/1932)*S;G.col(C.red,.8+.2*Math.sin(T*20+ex),1);const q=S*.13;G.quad(TX.atl,p[0]+lx*c-ly*s2,p[1]+lx*s2+ly*c,q*2,q*2,0,CELL.star)}}};
 for(const[r,s]of set)one(1,r,s*.86);for(const[r,s]of set)one(0,r,s)}
const WA={idle:1.32,raise:2.35,slash:-.42,throw:.06,cast:1.5,guard:1.72,hit:2.1,jump:.95,fall:.05};
function weapon(f,al){if(f.k!=='y'||f.noW>0||f.dead&&f.st!=='free'||f.pose==='fall')return;const h=loc(f,META[P0(f)].hand),s=f.wep==='sword',L=s?1.45:2.25;f.wa=lerp(f.wa,WA[f.pose],f.pose==='slash'||f.pose==='throw'?.5:.3);const r=f.face>0?f.wa:Math.PI-f.wa;G.col(C.w,al,.12);G.quad(TX.atl,h[0],h[1]+Math.sin(W.t*2.4)*.02,L,L/8,r,CELL[s?'sword':'lance'],s?.12:.4)}
function crown(f){if(f.k!=='y'||f.crownless)return;const m=META[P0(f)].crown,p=loc(f,[m[0],m[1]+Math.sin(W.t*2.2)*.02]),h=f.hp,i=h>750?0:h>500?1:h>250?2:3,k=Math.min(1,.35);f.cx=f.cx===undefined?p[0]:lerp(f.cx,p[0],k);f.cy=f.cy===undefined?p[1]:lerp(f.cy,p[1],k);if(Math.hypot(f.cx-p[0],f.cy-p[1])>1){f.cx=p[0];f.cy=p[1]}G.col(C.w,1,.2);G.quad(TX.crown,f.cx,f.cy+.02,.37*f.face,.215,(f.lean+f.rot)*f.face+(f.pose==='fall'?1.2*f.face:f.pose==='hit'?.2*f.face:0),[0,i/4+.002,1,(i+1)/4-.002])}
function person(f){const x0=f.x;if(W.hs>0&&W.vic===f)f.x+=rnd(-1,1)*(f.jit||0);body(f);f.x=x0}
function body(f){
 const key=P0(f),al=f.inv>0&&f.st!=='air'&&!W.over?.62+.3*Math.sin(W.t*50):1,shy=.05,sw=f.pose==='fall'?1.9:1.25;
 G.nomix();G.col([.1,.06,.2],.42*clamp(1-f.y*.22,.2,1),0);G.quad(TX.atl,f.x+(f.pose==='fall'?0:.02),shy-.02,sw*2*(1-f.y*.1),.34,0,CELL.glow);
 sprite(f,key,.17,{mir:1});if(f.k==='r')wings(f,.13,1);
 if(f.en>=100&&!W.over){const c=f.k==='y'?C.ice:f.form==='b'?C.red:C.lum;G.col(DEEP.get(c),.5+.12*Math.sin(W.t*6),1);G.quad(TX.atl,f.x,f.y+1.2,3,3.7,0,CELL.glow)}
 if(f.crit>0){G.col(hot(C.gold,1.3),.5,1);G.quad(TX.atl,f.x,f.y+1.2,2.4,3.2,0,CELL.glow)}
 for(const g of f.gh){const c=f.k==='y'?C.ice:f.form==='b'?C.vio:C.lum;G.mix(c,.85);sprite(f,g.p,g.l*1.7,{x:g.x,y:g.y,face:g.face,rot:g.rot,add:.75});G.nomix()}
 if(f.k==='r')wings(f,al);
 const back=f.pose==='idle'||f.pose==='cast'||f.pose==='jump'||f.pose==='hit';if(back)weapon(f,al);
 orbit(f,0);
 const mx=()=>{if(f.flash>0)G.mix(f.k==='y'?[1,.86,.9]:[.8,.92,1],.38);else if(f.st==='ice'&&!f.bind)G.mix([.62,.88,1],.5);else if(f.slow>0)G.mix([.45,.62,1],.16);else G.nomix()};
 if(f.pp&&f.pT<.085&&META[f.pp]){mx();sprite(f,f.pp,al*(1-f.pT/.085)*.8)}mx();sprite(f,key,al);G.nomix();
 if(f.gT0!==undefined&&gBusy(f)&&f.pose!=='fall'){const y=f.y+gLine(f),w=1.9-(y-f.y)*.38;G.col(DEEP.get(C.ice),.8,1);G.quad(TX.atl,f.x,y,w*1.25,.5,0,CELL.glow);G.col(hot(C.ice,1.3),.9,1);G.quad(TX.atl,f.x,y,w,.16,0,CELL.glow)}
 if(!back)weapon(f,al);crown(f);orbit(f,1);
 if(f.st==='ice'&&!f.bind){for(let i=0;i<9;i++){const a=i/9*TAU,x=f.x+Math.cos(a)*.62,y=f.y+.62+Math.sin(a)*.2+(i%3)*.5;G.col([.8,.95,1],.62,.25);G.quad(TX.atl,x,y,.42,1.15,Math.cos(a)*-.35,CELL.shard)}}
 if(f.st==='shell'){const k=Math.min(1,(1.8-f.shell)*7),R=2.75*ease(k);G.col(C.gold,.75+.2*Math.sin(W.t*9),.8);G.quad(TX.atl,f.x,f.y+1.15,R,R*1.04,W.t*.25,CELL.shell);if(f.store>0){G.col(C.w,f.store/320,1);G.quad(TX.atl,f.x,f.y+1.15,R*1.3,R*1.3,0,CELL.glow)}}
 if(f.uE&&f.k==='r'){}
}
function orbit(f,front){if(f.spk)for(let i=0;i<f.spk.n;i++){const a=W.t*2.1+i/5*TAU,z=Math.sin(a);if((z<0)===!!front){const x=f.x+Math.cos(a)*.98,y=f.y+1.3+z*.2,b=Math.min(1,f.spk.t*2);G.col(C.ice,.35*b,1);G.quad(TX.atl,x,y,.9,.9,0,CELL.glow);G.col(C.w,b*(front?1:.7),.15);G.quad(TX.atl,x,y,.3,.78,-Math.cos(a)*.35,CELL.shard)}}
 if(f.fea&&!front)for(let i=0;i<f.fea.n;i++){const k=(i-(f.fea.n-1)/2),x=f.x-f.face*.1+k*.34,y=f.y+2.72-Math.abs(k)*.1+Math.sin(W.t*3+i)*.05;G.col(f.form==='b'?C.vio:C.lum,.4,1);G.quad(TX.atl,x,y,.7,.7,0,CELL.glow);G.col(C.w,1);G.quad(TX.atl,x,y,.5,.5,-Math.PI/2-k*.12,CELL[f.form==='b'?'fb':'fw'])}}
/* 弧形刀光 */
function drawArc(e){const t=e.t/e.l,n=22,R=e.r,dp=DEEP.get(e.c)||e.c,al=t<.35?1:1-((t-.35)/.65)**1.4,q=R>1.5?.7:.86;
 for(const[w,c,a,lag,cell,rr]of[[e.w*1.75,dp,.95,.16,'wisp',.97],[e.w*.95,hot(e.c,1.18),.72,.05,'slash',1],[e.w*.24,[1.5,1.5,1.6],.9,0,'slash',1.01]]){const T=Math.max(0,t-lag*.35),h=lerp(e.a0,e.a1,ease(Math.min(1,T*2.1))),tl=lerp(e.a0,e.a1,ease(clamp(T*1.7-.62,0,1))*.96),uv=CELL[cell];G.col(c,a*al,.92);
 G.mesh(TX.atl,n,1,(u,v)=>{const an=lerp(tl,h,u),r=R*rr-(v*w)*Math.sin(Math.min(1,.12+u*.95)*Math.PI*.86+.1);return[e.x+e.face*Math.cos(an)*r,e.y+Math.sin(an)*r*q]},uv)}}
const DR={arc:drawArc,
 imp(e){const t=e.t/e.l,s=e.r*2*(.55+.75*ease(t)),a=1-t*t;G.col(DEEP.get(e.c)||e.c,a,1);G.quad(TX.atl,e.x,e.y,s*1.35,s*1.35,e.a+.3,CELL.impact);G.col(hot(e.c,1),a*(e.k2||.6),1);G.quad(TX.atl,e.x,e.y,s*.9,s*.9,e.a,CELL.impact);G.col([1.6,1.6,1.7],a*a*.8,1);G.quad(TX.atl,e.x,e.y,s*.26,s*.26,-e.a,CELL.impact)},
 shk(e){const t=e.t/e.l,s=e.r*2*ease(t),q=e.sq||1,a=(1-t)**1.3*Math.min(1,t*t*22);G.col(DEEP.get(e.c)||e.c,a,1);G.quad(TX.atl,e.x,e.y,s*1.12*q,s*1.12,e.sq?0:e.a,CELL.shock);G.col(hot(e.c,1.5),a,1);G.quad(TX.atl,e.x,e.y,s*q,s,e.sq?0:e.a+.5,CELL.shock)},
 floor(e){const t=e.t/e.l;G.col(DEEP.get(e.c)||e.c,(1-t)*.75,1);G.quad(TX.atl,e.x,-.02,e.r*2.6,e.r*.62,0,CELL.glow)},
 pillar(e){const t=e.t/e.l,a=1-t,w=e.w*(1-t*.55);G.col(DEEP.get(e.c)||e.c,a*.75,1);G.quad(TX.atl,e.x,0,8*ease(Math.min(1,t*4)),w*2,Math.PI/2,CELL.streak,0);G.col(hot(e.c,1.4),a*.6,1);G.quad(TX.atl,e.x,0,8*ease(Math.min(1,t*4)),w*.6,Math.PI/2,CELL.streak,0);for(let i=0;i<5;i++){const k=((i*.37+t*1.6)%1);G.col(e.c,a*.6,1);G.quad(TX.atl,e.x+Math.sin(i*2.4)*w*.4,k*4,1.6,.07,Math.PI/2,CELL.streak)}},
 cracks(e){const t=e.t/e.l,a=t<.6?1:(1-t)/.4;G.col(hot(e.c,1.6),a*.9,1);for(let i=0;i<9;i++){const an=i/9*TAU+.3,L=e.r*(.6+((i*37)%10)/16)*ease(Math.min(1,t*7));G.quad(TX.atl,e.x,-.02,L,.045+.03*(1-t),Math.atan2(Math.sin(an)*.26,Math.cos(an)),CELL.streak,0)}},
 fall(e){const t=e.t/e.l,k=Math.min(1,t*1.7),y=lerp(5.2,.3,k*k),x=e.x-Math.cos(e.a)*(y),a=t>.6?(1-t)/.4:1;G.col(C.ice,a*.8,1);G.quad(TX.atl,x,y,3.4,.5,e.a,CELL.streak,.85);G.col(C.w,a,.2);G.quad(TX.atl,x,y,2.1,.27,e.a,CELL.lance,.85)},
 cryst(e){const f=e.f,t=e.t/e.l;for(let i=0;i<13;i++){const g=ease(clamp(t*2.6-i*.1,0,1)),s=(i%2?1:-1),o=(i+1>>1)*.17*s;G.col([.72,.93,1.15],.5*g,.35);G.quad(TX.atl,f.x+o,f.y-.12,.42,(2.5-Math.abs(o)*1.15)*g,-o*.42,CELL.shard,.5,0)}},
 ring(e){const t=e.t/e.l,s=e.r*2*ease(t);G.col(e.c,1-t,1);G.quad(TX.atl,e.x,e.y,s,e.flat?s*.26:s,0,CELL.ring)},
 thrust(e){const t=e.t/e.l,f=e.f,L=e.len*ease(Math.min(1,t*2.4)),a=1-t,z=e.w||1;for(const[w,c,q]of[[1.9*z,DEEP.get(e.c)||e.c,.9],[.7*z,hot(e.c,1.25),.8],[.17*z,[1.8,1.8,1.8],1]]){G.col(c,a*q,1);G.quad(TX.atl,f.x+f.face*(.4+L),f.y+1.38,L*f.face,w*a+.05,0,CELL.streak,1,.5)}},
 blade(e){const t=e.t/e.l,L=(e.len||4.5)*ease(Math.min(1,t*3)),w=(e.w||1)*.34*(1-t);for(const[q,c]of[[4.2,DEEP.get(e.c||C.ice)||e.c],[1.3,hot(e.c||C.ice,1.25)],[.36,[1.8,1.8,1.9]]]){G.col(c,1-t*t,1);G.quad(TX.atl,e.x,e.y,L/2,w*q,e.a,CELL.streak,1);G.quad(TX.atl,e.x,e.y,L/2,w*q,e.a+Math.PI,CELL.streak,1)}},
 spike(e){if(e.dl>0)return;const t=e.t/e.l,g=ease(Math.min(1,t*6)),a=t>.7?(1-t)/.3:1;G.col(DEEP.get(C.ice),a*.4*(1-t),1);G.quad(TX.atl,e.x,e.h*.45,e.h*1.1,e.h*1.7,0,CELL.glow);G.col([.85,.97,1.12],a,.25);G.quad(TX.atl,e.x,-.05,.3+e.h*.12,e.h*g,(e.x*7%1)*.3,CELL.shard,.5,0)},
 spire(e){if(e.dl>0)return;const t=e.t/e.l,g=ease(Math.min(1,t*7)),a=t>.75?(1-t)/.25:1;G.col(C.w,a);G.quad(TX.atl,e.x,-.1,e.h*g,e.h*.34,Math.PI/2+e.a,CELL.spire,0,.5)},
 crack(e){const t=e.t/e.l;G.col(C.ice,(1-t)*.9,1);G.quad(TX.atl,e.x,0,2*ease(t),.4,0,CELL.magic)},
 magic(e){const t=e.t/e.l,s=e.r*2*ease(Math.min(1,t*3)),a=t>.6?(1-t)/.4:1;G.col(hot(e.c,1.5),a,1);if(e.flat){{const g=e.r*2.8;const cc=DEEP.get(e.c)||e.c;G.col(cc,a*.45,1);G.quad(TX.atl,e.x,e.y,g,g*.27,0,CELL.glow);G.col(hot(e.c,1.5),a,1)}const R=W.t*1.4,u=CELL.magic;G.mesh(TX.atl,1,1,(p,q)=>{const x=(p-.5)*s,y=(q-.5)*s,c=Math.cos(R),d=Math.sin(R);return[e.x+x*c-y*d,e.y+(x*d+y*c)*.26]},u)}else if(e.r>2)for(const[q,r]of[[1,W.t*.35],[.62,-W.t*.6]]){G.col(hot(e.c,.9),a*.5,1);G.quad(TX.atl,e.x,e.y,s*q,s*q,r,CELL.magic)}else G.quad(TX.atl,e.x,e.y,s*.5,s,0,CELL.magic)},
 shield(e){const t=e.t/e.l,f=e.f;G.col(e.c,(1-t)*.9,1);G.quad(TX.atl,f.x+f.face*.45,f.y+1.2,1,2.2,0,CELL.shell)},
 forge(e){const t=e.t/e.l,h=hand(e.f);G.col(C.ice,1-t,1);G.quad(TX.atl,h[0],h[1],3*(1-t),3*(1-t),0,CELL.star)},
 gust(e){const t=e.t/e.l;for(let i=0;i<3;i++){const k=clamp(t*1.4-i*.12,0,1);if(k<=0||k>=1)continue;G.col(C.w,(1-k)*.5,1);G.quad(TX.atl,e.x+e.face*(.6+k*4),1.2,1.1+k,2.3+k,0,CELL.ring)}},
 clock(e){const t=e.t/e.l,a=Math.min(1,t*8)*(t>.85?(1-t)/.15:1),x=W.cam.x,y=2,R=3.5;G.col(C.ice,a*.3,1);G.quad(TX.atl,x,y,R,R,0,CELL.magic);G.col(C.w,a*.7,1);const s=Math.max(0,1-t*9);for(const[l,r]of[[1.5,1.2+s*3],[1,2.6+s]])G.quad(TX.atl,x,y,l,.09,r,CELL.streak,0)}};
function backdrop(c){const t=TX.bg,H=5.75,WW=H*2016/1134,hz=.77,y0=.6,p=.62;G.nomix();const D=1-W.dim*.9,L=k=>[k[0]*D,k[1]*D,k[2]*(1-W.dim*.8)];G.col(L([.66,.6,.78]),1);
 const ox=c.x*p;G.quad(t,ox,y0,WW*3,H*hz,0,[-1,0,2,hz],.5,0);
 /* 地面：越近动得越快 */
 for(let i=0;i<4;i++){G.col([1,.72,.45],(.1+.035*Math.sin(W.t*.5+i*2))*D,1);G.quad(TX.atl,ox-1.6+i*.35,3.9,8.5,.8+i*.35,-.42-i*.17,CELL.streak,0)}G.col(L([.68,.65,.82]),1);const fy=y0-H*(1-hz);G.mesh(t,1,1,(u,v)=>{const q=lerp(p,-.12,v),x=(u-.5)*WW*3*lerp(1,1.12,v);return[x+c.x*q,lerp(y0,fy,v)]},[-1,hz,2,1]);
 G.col([.12,.08,.22],.08);G.quad(TX.atl,c.x,y0-.55,c.w*1.2,1.1,0,CELL.w)}
function parts(){for(const p of W.P){const k=p.l/p.m,a=p.a*Math.min(1,k*2.6)*(p.hold?1:1);if(p.dl>0){p.dl-=.016;continue}G.col(p.col,a,p.add);const long=p.c==='streak',r=p.al?Math.atan2(p.vy,p.vx):p.r,s=p.s;G.quad(TX.atl,p.x,p.y,s,long?s*.16:p.c==='shard'?s*2:s,p.c==='shard'?r-Math.PI/2:r,CELL[p.c],long?1:.5)}}
function projs(){for(const p of W.pr){if(p.dl>0)continue;if(p.k==='lance'){G.col(DEEP.get(C.ice),1,1);G.quad(TX.atl,p.x+p.face*.9,p.y,4.6,1.5,p.a,CELL.streak,1);G.col(hot(C.ice,1.7),.9,1);G.quad(TX.atl,p.x+p.face*.9,p.y,3.6,.5,p.a,CELL.streak,1);G.col(C.w,1,.15);G.quad(TX.atl,p.x,p.y,2.3,.29,p.a,CELL.lance,.8)}
 else if(p.k==='cres'){const c=wing(p.f)?C.vio:C.lum,k=Math.min(1,p.t*14);drawArc({x:p.x-p.face*.75,y:p.y,face:p.face,r:1.1*k,w:.5,a0:p.s*1.05,a1:-p.s*1.05,t:.09,l:.2,c})}
 else if(p.k==='fea'){const b=p.form==='b';G.col(DEEP.get(b?C.vio:C.lum),.9,1);G.quad(TX.atl,p.x,p.y,2,.6,p.a||0,CELL.streak,.88);G.col(hot(b?C.vio:C.lum,1.6),.9,1);G.quad(TX.atl,p.x,p.y,1.5,.16,p.a||0,CELL.streak,.88);G.col(C.w,1);G.quad(TX.atl,p.x,p.y,.55,.55,p.a||0,CELL[b?'fb':'fw'])}
 else if(p.k==='spk'){G.col(C.ice,.6,1);G.quad(TX.atl,p.x,p.y,1.4,.3,p.a||0,CELL.streak,.8);G.col(C.w,1,.15);G.quad(TX.atl,p.x,p.y,.3,.78,(p.a||0)-Math.PI/2,CELL.shard)}}
 for(const z of W.Z)if(z.k==='storm'){const b=z.form==='b',al=Math.min(1,z.t*5,(z.l-z.t)*8),dp=b?DEEP.get(C.vio):DEEP.get(C.lum),hc=hot(b?C.vio:C.lum,1.5);G.col(dp,al*.28,1);G.quad(TX.atl,z.x,1.5,3.6,4.6,0,CELL.glow);G.quad(TX.atl,z.x,0,4.4,.9,0,CELL.glow);
  for(let r=0;r<5;r++){const ph=r/5*TAU-W.t*(9+r),H0=(r*.23+W.t*.55)%1;for(const[w,c,a]of[[.95,dp,.8],[.5,hc,.95]]){G.col(c,al*a*.55*Math.sin(Math.PI*clamp(H0,0,1)),.95);G.mesh(TX.atl,18,1,(u,v)=>{const an=ph+u*4.2,h=(H0*.8+u*.42)*2.9,R=.35+h*.42;return[z.x+Math.cos(an)*R+Math.sin(W.t*7+h)*.08*h,h+Math.sin(an)*R*.2+(v-.5)*w*(.4+h*.35),Math.abs(Math.sin(an))**.8]},CELL[r&1?'wisp':'slash'])}}
  for(let i=0;i<11;i++){const h=i/10*2.9,r=.5+h*.56+Math.sin(W.t*13+i)*.08,x=z.x+Math.sin(W.t*7+i*.7)*.1*h;G.col(b?C.vio:C.lum,al*.55,1);G.quad(TX.atl,x,h,r*1.6,r*.5,0,CELL.ring);G.col(C.w,al*.4,.7);G.quad(TX.atl,x+Math.cos(W.t*15+i*2)*r*.6,h,r,.13,0,CELL.streak);if(i%2)for(let j=0;j<2;j++){const a=W.t*11+i*1.3+j*Math.PI;G.col(C.w,al*(Math.sin(a)<0?1:.45));G.quad(TX.atl,x+Math.cos(a)*r*.75,h+Math.sin(a)*.12,.5,.5,Math.cos(a)>0?.4:2.7,CELL[b?'fb':'fw'])}}}
 else if(z.k==='rain'){const al=Math.min(1,z.t*4,(z.l-z.t)*4);G.col([.3,.36,.6],al*.75,.1);for(let i=0;i<6;i++)G.quad(TX.atl,z.x+(i-2.5)*.55,3.75+Math.sin(i*2+W.t)*.08,1.7,1.1,i,CELL.smoke);G.col(C.deep,al*.13,1);G.quad(TX.atl,z.x,1.8,4.4,5.4,0,CELL.glow);G.col(C.rain,al*.35,1);G.quad(TX.atl,z.x,.02,3.6,.5,0,CELL.glow)}}
function camera(asp,dt){const c=W.cam,dist=Math.abs(A.x-B.x);let h=clamp(Math.max(3.75,(dist+3)/asp),3.75,5.35),x=(A.x+B.x)/2,y=0;const top=Math.max(A.y,B.y);h=clamp(Math.max(h,(top+2.45)/.82),3.75,5.6);if(W.cut){}if(W.over&&W.slow>0){h*=.8;x=lerp(x,(W.winner===A?B:A).x,.6)}if(W.intro>0)h*=1+W.intro*.12;
 const k=Math.min(1,dt*(W.over?3:6));c.vh=lerp(c.vh||h,h,k);c.x=lerp(c.x,x,k);c.h=c.vh;c.w=c.h*asp;const lim=Math.max(0,HALF+1.9-c.w/2);c.x=clamp(c.x,-lim,lim);c.y=-.66+c.h/2+(c.h-3.75)*-.06}
const BK={floor:1,cracks:1,pillar:1};
function render(asp,dt){camera(asp,dt);const c=W.cam,s=W.shake,z=1-Math.min(.22,W.zp),q={...c,w:c.w*z,h:c.h*z,x:c.x+rnd(-s,s)+W.kx,y:c.y+rnd(-s,s)+W.ky-(1-z)*c.h*.12,r:rnd(-s,s)*.05-W.kx*.03};G.begin(q);backdrop(c);
 const st=W.stop>0;for(const e of W.F)if(e.k==='clock'||e.flat||e.k==='crack'||BK[e.k]||e.k==='magic'&&e.r>2)DR[e.k](e);
 const f=[A,B].sort((a,b)=>(a.st==='act'?1:0)-(b.st==='act'?1:0));for(const e of W.F)if(e.k==='spire')DR.spire(e);person(f[0]);person(f[1]);projs();for(const e of W.F)if(!(e.k==='clock'||e.flat||e.k==='crack'||e.k==='spire'||BK[e.k]||e.k==='magic'&&e.r>2))DR[e.k](e);parts();
 const tt=W.tt||(W.witch?{c:[.72,.8,1.25,.62]}:null),T=W.tint;for(let i=0;i<4;i++)T[i]=lerp(T[i],tt?tt.c[i]:i<3?1:0,Math.min(1,dt*(tt?16:6)));const v=W.wv,sx=x=>(x-c.x)/c.w+.5,sy=y=>(y-c.y)/c.h+.5;
 G.end({tint:T,slc:W.slc?[Math.cos(W.slc.a+Math.PI/2),Math.sin(W.slc.a+Math.PI/2),W.slc.o*ease(W.slc.t/W.slc.m),W.slc.t/W.slc.m]:[1,0,0,0],imp:[...W.impC,W.imp>0?1:0],ca:Math.min(1.6,W.ca+W.shake*2),flash:Math.min(.85,W.flash),vig:W.cut?.9:.42+(st?.3:0),bloom:.62,wave:v?[sx(v.x),sy(v.y),v.t*2.2,v.p*(1-v.t/.7)]:[.5,.5,9,0]})}
