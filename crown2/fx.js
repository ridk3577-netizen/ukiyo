/* 特效。冰和羽毛都是从立绘上剪下来的，见 img/fx.webp */
let P=[],E=[],WV=[];
const ICE=[1.04,.95,1.13],CY=[.45,.85,1.5],BL=[.16,.42,1.5],SN=[1.1,1.35,1.7],VI=[.75,.32,1.7],PK=[1.7,.45,1.5],LU=[.62,1.0,1.65],LP=[1.55,1.5,1.9],hot=(c,k)=>c.map(v=>v*k);
/* 格子：0 大冰锥 1 刀形冰 2-7 碎片 8 羽毛 9 雪花 10 11 冰雾 12 星芒 13 地面冰裂 14 光晕 15 火线 16 光环 17 闪点 */
const add=(k,x,y,w,h,l,c,o={})=>{if(P.length<1100)P.push({k,x,y,w,h,l,m:l,c,vx:0,vy:0,r:0,vr:0,g:0,dr:0,a:1,ad:k>8&&k!==18?1:0,gr:0,z:2,cl:0,...o})};
const wave=(x,y,s=1)=>{WV.push({x,y,t:0,s});if(WV.length>4)WV.shift()};
const fog=(x,y,n,s,o={})=>{for(let i=0;i<n;i++)add(10+(i&1),x+rnd(-s,s)*.5,y+rnd(-s,s)*.22,s*rnd(.7,1.3),s*rnd(.5,.9),rnd(.7,1.5),[.62,.8,1.05],{vx:rnd(-260,260),vy:-rnd(20,160),r:rnd(TAU),vr:rnd(-.5,.5),gr:.9,dr:1.6,a:.42,ad:.55,...o})};
const glint=(x,y,n,s,c=SN,o={})=>{for(let i=0;i<n;i++){const a=rnd(TAU),v=rnd(.1,1)*s*2.4,q=rnd(26,90);add(17,x+rnd(-s,s)*.4,y+rnd(-s,s)*.4,q,q,rnd(.4,1.5),hot(c,1.5),{vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,dr:2.6,g:160,tw:rnd(9),...o})}};
const sparks=(x,y,n,v0,dir,arc,c,o={})=>{for(let i=0;i<n;i++){const a=dir+rnd(-arc,arc),v=v0*rnd(.3,1);add(15,x,y,60,rnd(7,16),rnd(.18,.5),hot(c,1.8),{vx:Math.cos(a)*v,vy:Math.sin(a)*v,dr:2.6,g:1500,st:.075,...o})}};
/* 碎冰：翻滚着飞，有近有远 */
const shards=(x,y,n,v0,s=1,o={})=>{for(let i=0;i<n;i++){const a=o.dir===undefined?rnd(TAU):o.dir+rnd(-1,1)*(o.arc||.8),v=v0*rnd(.2,1),q=(i%9===0?rnd(190,300):rnd(46,150))*s;add(2+(rnd(6)|0),x+rnd(-60,60)*s,y+rnd(-60,60)*s,q,q,rnd(.6,1.5),hot(ICE,rnd(.95,1.25)),{vx:Math.cos(a)*v,vy:Math.sin(a)*v-v0*.22,g:2300,dr:.7,r:rnd(TAU),vr:rnd(-9,9),tm:rnd(5,16),tp:rnd(TAU),fl:1})}};
const FK=()=>R.form==='l'?18:8,FC=()=>R.form==='l'?[1.12,1.14,1.25]:[1.5,1.4,1.8],RD=()=>R.form==='l'?2:1,RC=()=>R.form==='l'?LU:VI,RP=()=>R.form==='l'?LP:PK;
const feathers=(x,y,n,v0,o={})=>{for(let i=0;i<n;i++){const a=rnd(TAU),v=v0*rnd(.2,1),q=rnd(130,270);add(FK(),x+rnd(-120,120),y+rnd(-180,180),q,q*.5,rnd(1.3,2.8),FC(),{vx:Math.cos(a)*v,vy:Math.sin(a)*v-240,g:300,dr:1.7,r:rnd(TAU),vr:rnd(-2.4,2.4),tm:rnd(1.5,4),tp:rnd(TAU),...o})}};
const crack=(x,s,l,c=CY)=>add(13,x,70,s,s*.27,l,hot(c,.42),{z:0,pop:1,a:.9});
/* 刀光：k 决定颜色，dark 是 Raz 的黑刃 */
const slash=(x,y,s,o={})=>E.push({k:'sl',x,y,s,sq:.5,r:0,t:0,l:.34,d:0,a0:-2.5,sp:3.7,w:.42,dir:1,seed:rnd(9),...o});
const trail=(x,y,w,h,r,o={})=>E.push({k:'tr',x,y,w,h,r,t:0,l:.4,d:0,seed:rnd(9),...o});
/* 一次命中：先一帧亮，再炸，再留余韵 */
function boom(x,y,p,dir=0,d=0){const c=d===2?LU:d?VI:CY,s=d===2?LP:d?PK:SN,q=Math.min(p,2.4);
 /* 一颗小星芒加一道细长的贯穿光，光晕压低，别把人吞掉 */add(12,x,y,300*q+150,300*q+150,.12,hot(s,.55),{r:rnd(TAU),gr:1.5});add(12,x,y,1250*q+400,74,.13,hot(s,.62),{r:dir,gr:1.4});add(14,x,y,430*q+180,430*q+180,.14,hot(c,.13));
 add(16,x,y,260*q,260*q,.24,hot(c,.42),{gr:4});if(p>1)wave(x,y,.6*q)
 sparks(x,y,12*q+4|0,4600*Math.sqrt(q),dir,.85,c);sparks(x,y,8*q|0,2600,dir+3.1,1.3,s);glint(x,y,9*q|0,300*q,s);
 fog(x,y,2+2*q|0,330*q,d===1?{c:[.3,.16,.5],ad:.2}:{});if(!d)shards(x,y,9+12*q|0,1500+800*q,.75+.25*q,{dir,arc:1.35})}
/* 冰锥破土：先裂地，再顶出来，最后碎掉 */
const spike=(x,h,ang,l,o={})=>{add(rnd()<.5?0:1,x,60,h,h*rnd(.23,.3)*(rnd()<.5?-1:1),l,hot(ICE,o.dk?.62:1.06),{sp:1,x0:x,ang,h0:h,cl:78+(o.dk?-34:0),z:1,...o});if(!o.dk){fog(x,20,2,260,{z:2,vy:-60});glint(x,-h*.4,3,180);add(14,x,30,460,120,.3,hot(CY,.35),{z:1})}};
const stepFx=dt=>{for(const w of WV)w.t+=dt;WV=WV.filter(w=>w.t<.6);
 for(const e of E){e.t+=dt;if(e.vx){e.x+=e.vx*dt;e.y+=(e.vy||0)*dt}}E=E.filter(e=>e.t<e.l);
 for(const p of P){p.l-=dt;if(p.sp===1){const t=p.m-p.l,q=clamp(t/.13,0,1),b=1+2.4*(q-1)**3+1.4*(q-1)**2;p.x=p.x0+Math.cos(p.ang)*p.h0*(b*.96-.5);p.y=85+Math.sin(p.ang)*p.h0*(b*.96-.5);p.r=p.ang;if(p.l<=0&&!p.dk){for(let i=0;i<4;i++)shards(p.x0+Math.cos(p.ang)*p.h0*i*.22,Math.sin(p.ang)*p.h0*i*.22,2,900,.8);fog(p.x0,-p.h0*.3,1,300);glint(p.x0,-p.h0*.4,4,300)}continue}
  if(p.hold)continue;const k=Math.exp(-p.dr*dt);p.vx*=k;p.vy=p.vy*k+p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;if(p.or){p.or.a+=p.or.v*dt;p.or.d+=p.or.dv*dt;p.or.y+=p.or.vy*dt;p.x=p.or.x+Math.cos(p.or.a)*p.or.d;p.y=p.or.y+Math.sin(p.or.a)*p.or.d*.24}if(p.fl&&p.y>40&&p.vy>0){p.y=40;p.vy*=-.32;p.vx*=.55;p.vr*=.4;p.tm*=.2}}
 P=P.filter(p=>p.l>0)};
/* ---- 画 ---- */
const NP=1200,pd=new Float32Array(NP*12);let S,pb,sprP,slP,trP,toP,buP,seP;
const fxInit=CAM=>{S=mesh(1,1);pb=gl.createBuffer();gl.bindVertexArray(S.o);gl.bindBuffer(gl.ARRAY_BUFFER,pb);gl.bufferData(gl.ARRAY_BUFFER,pd,gl.DYNAMIC_DRAW);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i+1);gl.vertexAttribPointer(i+1,4,gl.FLOAT,false,48,i*16);gl.vertexAttribDivisor(i+1,1)}
 sprP=prog(`in vec2 a;layout(location=1)in vec4 b;layout(location=2)in vec4 c;layout(location=3)in vec4 d;out vec2 uv;out vec4 col;out float wy;flat out vec3 K;flat out float sd;${CAM}
const vec4 R[15]=vec4[15](vec4(0.,0.,1024.,256.),vec4(0.,256.,1024.,256.),vec4(1024.,0.,256.,256.),vec4(1280.,0.,256.,256.),vec4(1536.,0.,256.,256.),vec4(1792.,0.,256.,256.),vec4(1024.,256.,256.,256.),vec4(1280.,256.,256.,256.),vec4(1536.,256.,256.,128.),vec4(1792.,256.,256.,256.),vec4(0.,512.,512.,512.),vec4(512.,512.,512.,512.),vec4(1024.,512.,512.,512.),vec4(1536.,512.,512.,512.),vec4(1536.,384.,256.,128.));
void main(){vec2 p=(a-.5)*b.zw;float cs=cos(d.x),s=sin(d.x);p=vec2(p.x*cs-p.y*s,p.x*s+p.y*cs)+b.xy;int k=int(d.y+.5);if(k==18)k=14;else if(k>13)k+=20;uv=k<15?(R[k].xy+mix(vec2(1.),R[k].zw-1.,a))/vec2(2048.,1024.):a*2.-1.;col=c;K=vec3(d.y>17.5?8.:d.y,d.z,d.w);wy=p.y;sd=fract(b.z*.137+b.w*.071);gl_Position=pj(p);}`,
`in vec2 uv;in vec4 col;in float wy;flat in vec3 K;flat in float sd;out vec4 o;uniform sampler2D fx;uniform float gt;void main(){vec4 c;if(K.x<13.5){c=texture(fx,uv);if(K.x<7.5){/* 冰面上慢慢滑过去的一道反光 */float g=fract(gt*.42+sd)*2.6-.6-(uv.x*(K.x<1.5?2.:8.)+uv.y*2.2-(K.x<1.5?0.:4.));g=mix(g,fract(g),step(1.5,K.x));c.rgb+=c.a*vec3(.95,1.05,1.3)*exp(-g*g*90.)*(K.x<1.5?.75:.55);}}else{float a,r=length(uv);if(K.x<14.5)a=pow(max(0.,1.-r),2.2);else if(K.x<15.5){float x=abs(uv.x);a=exp(-uv.y*uv.y*7.)*pow(max(0.,1.-x),.6)*(uv.x>0.?1.:.75);}else if(K.x<16.5){float w=.013;a=exp(-pow((r-.86)/w,2.))+.16*smoothstep(.45,.86,r)*smoothstep(.9,.86,r);}else{vec2 q=abs(uv);a=exp(-r*r*26.)+.6*(exp(-q.y*34.)*pow(max(0.,1.-q.x),2.)+exp(-q.x*34.)*pow(max(0.,1.-q.y),2.));a*=smoothstep(1.,.7,r);}c=vec4(a);}
 float m=col.a;if(K.z>0.)m*=smoothstep(K.z+26.,K.z-60.,wy);o=vec4(c.rgb*col.rgb*m,c.a*m*(1.-K.y));}`);
 const QV=`in vec2 a;out vec2 uv;${CAM}uniform vec4 at;uniform vec2 sz;void main(){uv=a*2.-1.;vec2 p=uv*sz;float c=cos(at.z),s=sin(at.z);gl_Position=pj(vec2(p.x*c-p.y*s,p.x*s+p.y*c)+at.xy);}`;
 /* 刀光：沿弧线拉丝的噪声，边缘一条极亮的刃口，尾巴被噪声啃掉 */
 slP=prog(QV,`in vec2 uv;out vec4 o;uniform sampler2D nz;uniform vec4 pr;uniform vec4 ar;uniform float dk,sd;
void main(){float r=length(uv);if(r>1.)discard;float s=(atan(uv.y,uv.x)*ar.z-ar.x);s=mod(s,6.2832)/ar.y;if(s>1.)discard;float hd=pr.x,ag=hd-s;if(ag<0.)discard;float tp=pow(sin(3.1416*clamp(s,0.,1.)),.85)*smoothstep(0.,.05,ag);float w=ar.w*tp*(1.-.35*ag)+.004;float q=(.95-r)/w;if(q<-.25)discard;
 float n=texture(nz,vec2(q*.55+sd,s*.42+sd-pr.y*.25)).g,n2=texture(nz,vec2(q*1.5-sd,s*.22+pr.y*.1)).b,er=texture(nz,vec2(s*1.6+sd,q*.7)).r;
 float ds=smoothstep(pr.y*1.35-.3,pr.y*1.35+.02,er+.25*(1.-ag)-.25*max(q,0.));float bd=smoothstep(1.,.0,q)*smoothstep(-.06,.05,q);float st=mix(.25,1.25,smoothstep(.35,.75,n))*mix(.55,1.3,smoothstep(.4,.7,n2));
 float eg=exp(-pow((q-.03)/.026,2.))*tp,fl=exp(-pow((q-.0)/.16,2.))*tp;vec3 c;float a;
 if(dk<.5){c=mix(vec3(.02,.12,.62),vec3(.30,.72,1.15),pow(max(0.,1.-q),2.2))*bd*st*1.25+vec3(1.0,1.5,2.0)*eg*(.45+.75*st)+vec3(.06,.26,.7)*fl*.5;a=bd*.5*st;}
 else if(dk>1.5){vec3 rb=.56+.44*cos(6.2832*(s*1.3+q*.55+sd)+vec3(0.,2.1,4.2));c=(rb*vec3(.75,.8,1.15)+.12)*bd*st*.95+vec3(1.7,1.75,2.1)*eg*(.45+.7*st)+rb*fl*.55;a=bd*.45*st;}
 else{c=vec3(.10,.02,.24)*bd*st+vec3(1.5,.42,2.1)*eg*(.5+.7*st)+vec3(.35,.07,1.)*fl*.55+vec3(.35,.08,.95)*pow(st,3.)*bd*.2;a=bd*.94;}
 float k=ds*pr.z;o=vec4(c*k,clamp(a*k,0.,1.));}`);
 /* 拖尾：头亮尾散 */
 trP=prog(QV,`in vec2 uv;out vec4 o;uniform sampler2D nz;uniform vec4 pr;uniform float dk,sd;void main(){float x=uv.x*.5+.5;float n=texture(nz,vec2(x*.7-pr.x*2.4+sd,uv.y*.35+sd)).g,n2=texture(nz,vec2(x*1.3-pr.x*3.4,uv.y*.8-sd)).b;float w=mix(1.,.34,x)*(.75+.5*n);float b=pow(max(0.,1.-abs(uv.y)/w),1.5)*pow(x,1.4)*smoothstep(1.,.72,x);float er=smoothstep(.2+(1.-x)*.35+pr.y*.4,.75,n*.6+n2*.55);float cr=exp(-pow(uv.y/(.05+.05*(1.-x)),2.))*pow(x,2.5)*smoothstep(1.,.8,x);vec3 rb=.6+.4*cos(6.2832*(x*1.1+uv.y*.35+sd)+vec3(0.,2.1,4.2));vec3 c=dk>1.5?rb*vec3(.9,.95,1.3)*b*er*1.35+vec3(1.6,1.7,2.)*cr*.7:dk<.5?mix(vec3(.08,.3,1.4),vec3(.6,1.05,1.6),x)*b*er*1.5+vec3(1.4,1.9,2.4)*cr*.8:mix(vec3(.1,.02,.4),vec3(.7,.25,1.6),x)*b*er*1.25+vec3(1.7,.6,2.2)*cr*.7;o=vec4(c,b*er*(dk<.5||dk>1.5?.2:.8))*pr.z;}`);
 /* 光壳：彩虹薄膜，边缘亮，表面有流动的六角纹 */
 buP=prog(QV,`in vec2 uv;out vec4 o;uniform sampler2D nz;uniform vec4 pr;float hx(vec2 p){p=abs(p);return max(dot(p,vec2(.5,.866)),p.x);}void main(){float r=length(uv);float R0=.96*pr.z;if(r>R0)discard;float q=r/R0,z=sqrt(max(0.,1.-q*q)),f=pow(1.-z,2.2);vec2 s=uv/(.55+.6*z);float n=texture(nz,s*.35+pr.x*.05).r;vec2 g=s*6.5+vec2(pr.x*.25,0.),rr=vec2(1.,1.732),h=rr*.5,a=mod(g,rr)-h,b=mod(g-h,rr)-h;vec2 c=dot(a,a)<dot(b,b)?a:b;float e=smoothstep(.40,.5,hx(c));vec3 rb=.58+.42*cos(6.2832*(n*1.6+f*.8+uv.y*.4+pr.x*.12)+vec3(0.,2.1,4.2));float fl=.6+.4*sin(pr.x*5.+n*9.);vec3 k=rb*(f*1.35+.10)+rb*e*(.10+.55*f)*fl+vec3(1.4)*smoothstep(.93,.99,q)*smoothstep(1.,.985,q);o=vec4(k*smoothstep(1.,.93,pr.y),(.10+.22*f));}`);
 /* 极光海：一层层软的光带从地面升起来，颜色在里面慢慢流 */
 seP=prog(QV,`in vec2 uv;out vec4 o;uniform sampler2D nz;uniform vec4 pr;
vec3 pal(float k){return .60+.40*cos(6.2832*(k+vec3(.02,.36,.66)));}
void main(){float t=pr.x*.55,h=(1.-uv.y)*.5,x=uv.x*2.9,lv=pr.z;vec3 c=vec3(0.);float A=0.;
 int N=pr.y>.5?2:5;for(int i=0;i<5;i++){if(i>=N)break;float f=float(i),dp=pr.y>.5?.0:f*.185;
  float b=(dp-.04)*lv+.060*sin(x*(1.15+.17*f)+t*(.55-.07*f)+f*2.1)+.034*sin(x*(2.7-.2*f)-t*.42+f*4.)+.015*sin(x*5.3+t*.6+f);
  float fold=.5+.5*cos(x*(1.15+.17*f)+t*(.55-.07*f)+f*2.1);
  float sx=x+.10*sin(h*3.+t*.3+f);
  float ry=texture(nz,vec2(sx*.62+f*.37+t*.010,.13+f*.19)).g,r2=texture(nz,vec2(sx*1.7-t*.014+f*.21,.55+f*.13)).g;
  float d=h-b;float up=mix(9.5,3.3,smoothstep(.25,.8,ry));
  float v=smoothstep(-.035,.012,d)*exp(-max(d,0.)*up)*(1.-exp(-max(d+.035,0.)*60.));
  v*=smoothstep(lv*1.25,lv*1.25-.35,h);if(i==0)v*=.66;
  float I=v*(.42+.80*smoothstep(.28,.78,ry))*(.70+.45*r2)*(.62+.62*fold);
  float k=f*.17+x*.055+d*1.15+t*.022;vec3 q=mix(pal(k),vec3(.55,1.,.92),.22*exp(-max(d,0.)*13.));q*=vec3(1.02,.94,1.18);
  c+=q*I*(pr.y>.5?.55:.74-.05*f)+vec3(.9,.95,1.)*I*.16*exp(-max(d,0.)*30.);A+=I*.24;}
 float mi=smoothstep(lv*.55+.05,0.,h)*lv;c+=pal(x*.08+h*.8+t*.03)*vec3(.9,.9,1.15)*mi*.12;
 float e=smoothstep(1.,.84,abs(uv.x))*smoothstep(0.,.03,h+.02)*smoothstep(0.,.25,lv);float k=e*pr.w;o=vec4(c*k,clamp(A*k,0.,.42));}`);
 /* 飓风：把噪声卷在一个锥面上 */
 toP=prog(QV,`in vec2 uv;out vec4 o;uniform sampler2D nz;uniform vec4 pr;void main(){float y=uv.y*.5+.5,w=mix(.95,.2,pow(y,.7))*(1.+.07*sin(y*9.-pr.x*7.)),x=(uv.x-.09*sin(y*5.+pr.x*4.)*y)/w;if(abs(x)>1.)discard;float g=asin(x)*.3183;float ed=smoothstep(1.,.55,abs(x)),rim=smoothstep(.55,.97,abs(x))*smoothstep(1.,.965,abs(x));vec3 c=vec3(0.);float a=0.;for(int i=0;i<2;i++){float f=i==0?1.:-1.;vec2 u=vec2(g*f*.8+pr.x*1.5+float(i)*.4,y*1.7+g*f*.55-pr.x*.2);float n=smoothstep(.38,.72,texture(nz,u).g),m=smoothstep(.48,.85,texture(nz,u*vec2(.55,2.6)+.3).g);a+=n*(i==0?.55:.3);c+=vec3(.06,.015,.16)*n+vec3(.42,.12,1.1)*m*(i==0?.7:.3);}c+=vec3(.4,.13,1.)*rim*.28;if(pr.w>.5){vec3 rb=.6+.4*cos(6.2832*(y*1.2+g+pr.x*.3)+vec3(0.,2.1,4.2));c=rb*(c.b*.5+a*.06);a*=.3;}float k=pr.z*smoothstep(0.,.14,y)*smoothstep(1.,.9,y)*(.4+.6*ed+rim);o=vec4(c*k,clamp(a*k,0.,.9));}`)};
const sprites=(z,use)=>{let n=0;for(const p of P){if(p.z!==z)continue;if(n>=NP)break;const q=p.l/p.m,t=1-q;let w=p.w*(1+p.gr*t),h=p.h*(1+p.gr*t),a=p.a,r=p.r;
  if(p.sp){a*=Math.min(1,(p.m-p.l)/.05)}else if(p.pop){const e=ease((p.m-p.l)/.28);w*=e;h*=e;a*=Math.min(1,q*2.2)}else if(p.k===10||p.k===11)a*=Math.min(1,t*9)*q*q*1.5;else if(p.gr)a*=q*q;else a*=Math.min(1,q*3);
  if(p.fi)a*=Math.min(1,(p.m-p.l)/p.fi);if(p.tw!==undefined)a*=.45+.55*Math.sin((p.m-p.l)*17+p.tw)**2;if(p.tm){const c=Math.cos((p.tp+=p.hold?0:p.tm*FT));h*=Math.sign(c||1)*Math.max(.16,Math.abs(c))}if(p.st){r=Math.atan2(p.vy,p.vx);w+=Math.hypot(p.vx,p.vy)*p.st}
  pd.set([p.x,p.y,w,h,...p.c,a,r,p.k,p.ad,p.cl],n++*12)}if(!n)return;gl.uniform1f(use(sprP).gt,T%600);gl.bindVertexArray(S.o);gl.bindBuffer(gl.ARRAY_BUFFER,pb);gl.bufferSubData(gl.ARRAY_BUFFER,0,pd.subarray(0,n*12));gl.drawElementsInstanced(gl.TRIANGLES,6,gl.UNSIGNED_SHORT,0,n)};
const effects=use=>{for(const e of E){const t=e.t/e.l;if(e.k==='sl'){const u=use(slP);gl.uniform4f(u.at,e.x,e.y,e.r,0);gl.uniform2f(u.sz,e.s,e.s*e.sq);gl.uniform4f(u.pr,ease(t/.42)*1.02,clamp((t-.22)/.78,0,1),1,0);gl.uniform4f(u.ar,e.a0*e.dir,e.sp,e.dir,e.w);gl.uniform1f(u.dk,e.d);gl.uniform1f(u.sd,e.seed)}
 else if(e.k==='tr'){const u=use(trP);gl.uniform4f(u.at,e.x-Math.cos(e.r)*e.w,e.y-Math.sin(e.r)*e.w,e.r,0);gl.uniform2f(u.sz,e.w,e.h);gl.uniform4f(u.pr,e.t,t,(e.live?1:(1-t)**1.3)*(e.o||1),0);gl.uniform1f(u.dk,e.d);gl.uniform1f(u.sd,e.seed)}
 else if(e.k==='bu'){const u=use(buP);gl.uniform4f(u.at,e.x,e.y,0,0);gl.uniform2f(u.sz,e.w,e.h);gl.uniform4f(u.pr,e.t,t,ease(e.t/.25),0)}
 else{const u=use(toP);gl.uniform4f(u.at,e.x,e.y,0,0);gl.uniform2f(u.sz,e.w,e.h);gl.uniform4f(u.pr,e.t,t,Math.min(1,t*6)*Math.min(1,(1-t)*5),e.d===2?1:0)}el(Q)}};
let FT=.016;

/* front=1 时只画脚边那一层，盖在人前面 */
const seaDraw=(use,front)=>{if(sea<.01)return;const u=use(seP);gl.uniform4f(u.at,cxNow,-850,0,0);gl.uniform2f(u.sz,3300,1230);gl.uniform4f(u.pr,T*1.6+(front?37:0),front?1:0,sea,front?.62:.84);el(Q)};
let cxNow=0;
