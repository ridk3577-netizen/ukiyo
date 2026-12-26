/* 声音全部现场合成 */
const Snd=(()=>{let ac,out,mus,nb,drv,rev,mute=false;
const init=()=>{if(ac){if(ac.state!=='running')ac.resume();return}try{ac=new(window.AudioContext||webkitAudioContext)();out=ac.createGain();out.gain.value=mute?0:.6;const c=ac.createDynamicsCompressor();c.threshold.value=-14;c.ratio.value=5;c.attack.value=.002;out.connect(c).connect(ac.destination);drv=ac.createWaveShaper();{const k=new Float32Array(512);for(let i=0;i<512;i++){const v=i/255.5-1;k[i]=Math.tanh(v*3.2)}drv.curve=k}drv.connect(out);rev=ac.createConvolver();{const n=ac.sampleRate*1.3|0,b=ac.createBuffer(2,n,ac.sampleRate);for(let q=0;q<2;q++){const z=b.getChannelData(q);for(let i=0;i<n;i++)z[i]=(Math.random()*2-1)*(1-i/n)**3.2}rev.buffer=b}const rg=ac.createGain();rg.gain.value=.5;rev.connect(rg).connect(out);mus=ac.createGain();mus.gain.value=.55;mus.connect(out);nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){ac=null}};
const hz=m=>440*2**((m-69)/12);
const nz=(f0,f1,d,v,ty='bandpass',q=1,t=0,to)=>{if(!ac)return;t=t||ac.currentTime;const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;s.loop=true;b.type=ty;b.Q.value=q;b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b).connect(g).connect(to||out);s.start(t,Math.random()*.5);s.stop(t+d)};
const tone=(f0,f1,d,v,ty='sine',t=0,to)=>{if(!ac)return;t=t||ac.currentTime;const o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(to||out);o.start(t);o.stop(t+d)};
const bell=(m,v=.1,l=1.2,t=0,to)=>{for(const[r,g]of[[1,1],[2.76,.35],[5.4,.15]])tone(hz(m)*r,hz(m)*r,l/r**.5,v*g,'sine',t,to)};
const S={
 swing:()=>nz(500*rnd(.9,1.2),4200,.13,.45,'bandpass',1.1),big:()=>{nz(260,3200,.26,.7,'bandpass',.8);tone(90,200,.2,.3)},
 /* 一拳三层：脆的、肉的、低频的 */
 hit:()=>{const p=rnd(.88,1.14);tone(1900*p,240,.03,.35,'square');nz(3800*p,420,.1,.75,'bandpass',.7,0,drv);tone(210*p,46,.18,.95,'triangle',0,drv);nz(900,120,.14,.5,'lowpass')},
 ice:()=>{const p=rnd(.9,1.12);tone(2600*p,500,.025,.3,'square');nz(8200*p,2400,.16,.55,'highpass');nz(2600*p,500,.09,.55,'bandpass',.8,0,drv);bell(90+rnd(8)|0,.07,.45);tone(200*p,44,.17,.85,'triangle',0,drv)},
 heavy:()=>{tone(2200,120,.05,.5,'square',0,drv);nz(5200,90,.3,1,'lowpass',.8,0,drv);tone(150,26,.6,1.2,'sine',0,drv);nz(1400,60,.6,.8,'lowpass',1,0,rev);tone(70,30,.8,.7)},
 wall:()=>{nz(2400,60,.4,1,'lowpass',.8,0,drv);tone(110,30,.4,1);nz(6000,900,.3,.3,'bandpass',1,0,rev)},
 dodge:()=>{nz(900,6200,.2,.5,'bandpass',1.6);nz(6200,1200,.22,.2,'bandpass',2,ac.currentTime+.08)},
 witch:()=>{for(const m of[73,80,88,92])bell(m,.1,2);nz(7000,180,.9,.55,'bandpass',.8,0,rev);tone(240,40,.9,.5)},
block:()=>{tone(900,640,.09,.2,'square');nz(4200,1800,.1,.3,'bandpass',3)},
 shatter:()=>{nz(9000,2200,.55,.7,'highpass');nz(7000,1500,.5,.5,'bandpass',.7,0,rev);for(let i=0;i<6;i++)bell(84+rnd(16)|0,.05,.6,ac&&ac.currentTime+i*.035)},
 rain:()=>nz(5200,3800,1.8,.16,'highpass'),rock:()=>{nz(500,50,.7,1,'lowpass');tone(80,28,.5,.9)},throw:()=>nz(900,5200,.28,.4,'bandpass',2),
 feather:()=>nz(3200,6200,.14,.22,'bandpass',3),wind:()=>nz(260,1300,.6,.5,'bandpass',.8),storm:()=>nz(220,900,1.3,.55,'bandpass',.7),
 shell:()=>{for(const m of[73,80,85])bell(m,.09,1.4)},morph:()=>{nz(200,5000,.35,.35,'bandpass',2);for(const m of[61,64,67,70])tone(hz(m),hz(m-12),.5,.07,'sawtooth')},
 jump:()=>nz(500,1400,.13,.16),dash:()=>nz(1800,400,.18,.26),down:()=>{nz(500,60,.25,.6,'lowpass')},
 cut:()=>{nz(9000,400,.5,.5,'bandpass',.6);tone(60,40,.8,.8)},stop:()=>{for(const m of[88,95,100])bell(m,.1,2.4);nz(12000,300,1,.35,'bandpass',1)},
 slash:()=>{const p=rnd(.8,1.25);nz(6800*p,1500,.1,.6,'bandpass',1.8,0,drv);tone(1500*p,300,.04,.2,'square')},bell:m=>bell(m,.12,2),ko:()=>{nz(5000,40,1.4,1,'lowpass',.8,0,drv);nz(3000,60,1.2,1,'lowpass',1,0,rev);tone(110,24,1.4,1.2,'sine',0,drv)}};
/* 音乐：升 C 小调，弦乐急拍加太鼓 */
const CH=[[49,[61,64,68]],[45,[61,64,69]],[52,[59,64,68]],[47,[59,63,66]],[49,[61,64,68]],[45,[57,61,64]],[42,[57,61,66]],[44,[56,60,63]]];
let st=0,next=0,on=false;
setInterval(()=>{if(!ac||!on||ac.state!=='running'){next=0;return}if(!next||next<ac.currentTime-.3)next=ac.currentTime+.06;while(next<ac.currentTime+.2){const b=st>>4&7,i=st&15,[r,c]=CH[b],t=next;
 const m=c[[0,1,2,1][i&3]]+(i>7?12:0);{const o=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain();o.type='sawtooth';o.frequency.value=hz(m);f.type='lowpass';f.frequency.setValueAtTime(2200,t);f.frequency.exponentialRampToValueAtTime(500,t+.13);g.gain.setValueAtTime(i%4?.05:.085,t);g.gain.exponentialRampToValueAtTime(.001,t+.15);o.connect(f).connect(g).connect(mus);o.start(t);o.stop(t+.16)}
 if(i%8===0){for(const d of[0,.12]){const o=ac.createOscillator(),g=ac.createGain(),f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=320;o.type='sawtooth';o.frequency.value=hz(r-12)+d;g.gain.setValueAtTime(.16,t);g.gain.exponentialRampToValueAtTime(.001,t+.75);o.connect(f).connect(g).connect(mus);o.start(t);o.stop(t+.8)}}
 if([0,3,6,10,12].includes(i)){tone(110,44,.22,i?.3:.55,'sine',t,mus)}if(i%4===2)nz(8000,6000,.05,.07,'highpass',1,t,mus);if(i===4||i===12)nz(1800,900,.12,.14,'bandpass',.8,t,mus);
 if(i===0&&!(b&1))bell(c[2]+12,.045,2.2,t,mus);if(i===8)bell(c[1]+12,.03,1.6,t,mus);
 st++;next+=60/148/4}},50);
return{init,play:k=>{if(ac&&!mute)try{S[k]&&S[k]()}catch(e){}},bell:m=>ac&&bell(m,.12,2),music:v=>{on=v;if(v)st=0},duck:(v,s=.1)=>{if(ac)mus.gain.setTargetAtTime(v,ac.currentTime,s)},mute:v=>{mute=v;if(ac)out.gain.setTargetAtTime(v?0:.6,ac.currentTime,.03)}}})();
