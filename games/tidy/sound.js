/* 소리: 효과음과 음악은 모두 즉석에서 만든다. 목소리만 mp3 */
let ac,master,music,duck,muted=false,lang='ko';const vbuf={ko:{},en:{}},VR=Math.random;
function audioOn(){if(ac){if(ac.state!='running')ac.resume();return}
  ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=muted?0:1;
  const l=ac.createDynamicsCompressor();l.threshold.value=-8;l.ratio.value=10;master.connect(l);l.connect(ac.destination);
  duck=ac.createGain();music=ac.createGain();music.gain.value=.15;music.connect(duck);duck.connect(master);loadVoice(lang)}
const vload={};
function loadVoice(g){if(vload[g])return vload[g];return vload[g]=new Promise((ok,no)=>{if(window.VOICES&&VOICES[g])return ok();const s=document.createElement('script');s.src='voice_'+g+'.js';s.onload=ok;s.onerror=no;document.head.append(s)}).catch(()=>{delete vload[g]})}
const dec=(g,k)=>vbuf[g][k]||(vbuf[g][k]=new Promise(ok=>{const b=atob(VOICES[g][k]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);ac.decodeAudioData(u.buffer,ok,()=>ok(null))}));
let curV,vTok=0,talkTill=0;
/* 말이 끝나는 때(초)를 돌려준다 */
async function voice(k){const my=++vTok;if(curV)try{curV.stop()}catch(e){}curV=null;const est=(LINES[k][lang=='ko'?0:1].length)*(lang=='ko'?.16:.075)+.4;talkTill=performance.now()+est*1000;
  if(!ac)return;await loadVoice(lang);if(!window.VOICES||!VOICES[lang]||my!=vTok)return;const b=await dec(lang,k);if(!b||my!=vTok)return;
  curV=ac.createBufferSource();curV.buffer=b;const g=ac.createGain();g.gain.value=1.7;curV.connect(g);g.connect(master);curV.start();talkTill=performance.now()+b.duration*1000;
  const t=ac.currentTime;duck.gain.cancelScheduledValues(t);duck.gain.setTargetAtTime(.25,t,.04);duck.gain.setTargetAtTime(1,t+b.duration,.2)}
function tone(f,d,ty='square',v=.1,to,w=0,out){if(!ac)return;const t=ac.currentTime+w,o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(out||master);o.start(t);o.stop(t+d+.02)}
let nb;function noise(d,f0,f1,v=.3,w=0,out,q=1){if(!ac)return;if(!nb){nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const x=nb.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=VR()*2-1}
  const t=ac.currentTime+w,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;s.loop=true;f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f);f.connect(g);g.connect(out||master);s.start(t,VR()*.5);s.stop(t+d)}
const nt=n=>261.6*Math.pow(2,n/12);
const sfx={
 grab:()=>{tone(520,.07,'sine',.22,780)},put:()=>{tone(190,.1,'sine',.5,90);noise(.05,2400,1200,.25);tone(880,.05,'triangle',.1,0,.02)},
 no:()=>{tone(300,.16,'sine',.2,640);tone(560,.2,'sine',.16,230,.13)}, // 틀림 소리가 아니라 「뿅」 튕기는 소리
 pack:n=>{const b=Math.min(n,7)*2;[0,4,7,12].forEach((x,i)=>tone(nt(x+b+12),.16,'square',.09,0,i*.05));noise(.18,3000,7000,.25);tone(120,.15,'sine',.6,50)},
 ding:n=>{tone(nt(24+(n||0)*2),.3,'sine',.2);tone(nt(31+(n||0)*2),.35,'sine',.1,0,.03)},
 combo:n=>{[0,4,7,11,14,16,19].slice(0,3+n).forEach((x,i)=>tone(nt(x+12),.13,'triangle',.18,0,i*.045))},
 star:()=>tone(1400+VR()*500,.1,'sine',.12,2200),swish:()=>noise(.18,700,3200,.35),boing:()=>{tone(170,.3,'sine',.35,520);tone(340,.2,'sine',.12,900,.05)},
 vroom:()=>{[0,.13].forEach((w,i)=>tone(75+i*30,.45,'sawtooth',.16,260+i*80,w));noise(.5,300,1800,.25);tone(620,.09,'square',.07,0,.05);tone(620,.14,'square',.07,0,.18)},
 cheer:()=>[0,1,2].forEach(i=>tone(660+i*130,.18,'triangle',.14,990+i*140,i*.07)),rocket:()=>{noise(.7,300,4200,.5);tone(200,.6,'triangle',.18,1200)},slide:()=>{tone(1100,.45,'sine',.2,260)},
 ribbon:p=>tone(500+p*700,.06,'sine',.12),tie:()=>{noise(.12,1500,5000,.5);tone(1046,.25,'triangle',.2);tone(1568,.3,'triangle',.16,0,.07)},
 meow:()=>{if(!ac)return;const t=ac.currentTime,o=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain();o.type='sawtooth';o.frequency.setValueAtTime(520,t);o.frequency.linearRampToValueAtTime(860,t+.14);o.frequency.linearRampToValueAtTime(430,t+.5);f.type='bandpass';f.Q.value=2.5;f.frequency.setValueAtTime(900,t);f.frequency.linearRampToValueAtTime(2000,t+.16);f.frequency.linearRampToValueAtTime(700,t+.5);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.4,t+.05);g.gain.exponentialRampToValueAtTime(.001,t+.52);o.connect(f);f.connect(g);g.connect(master);o.start(t);o.stop(t+.55)},
 flip:()=>{noise(.3,400,2600,.45);tone(330,.1,'square',.1);tone(440,.1,'square',.1,0,.1);tone(660,.2,'square',.1,0,.2)},splash:()=>noise(.6,2600,400,.5),stomp:()=>[0,.22,.44].forEach(w=>{tone(90,.18,'sine',.8,38,w);noise(.1,200,90,.5,w)}),
 drums:()=>[0,.1,.2,.35,.5].forEach((w,i)=>{tone(i==4?300:160,.12,'sine',.5,60,w);noise(.06,4000,3000,.2,w)}),fire:()=>{noise(.3,900,3800,.3);noise(.5,2000,300,.5,.28);tone(90,.3,'sine',.6,40,.28)},
 tick:()=>tone(1200,.04,'square',.07),bell:()=>[0,.16,.32].forEach((w,i)=>{tone(nt(19+i*5),.6,'sine',.22,0,w);tone(nt(31+i*5),.4,'sine',.08,0,w)}),
 win:()=>[0,0,0,5,9,7,9,12].forEach((n,i)=>tone(nt(n+12),.22,'square',.1,0,[0,.1,.2,.3,.5,.7,.8,.92][i])),lose:()=>[7,5,4,0].forEach((n,i)=>tone(nt(n),.25,'triangle',.16,0,i*.16)),ice:()=>[0,7,12,19].forEach((n,i)=>tone(nt(n+24),.5,'sine',.12,0,i*.06)),
 horn:()=>{[0,4,7].forEach(n=>tone(nt(n),.3,'sawtooth',.06));[5,9,12].forEach(n=>tone(nt(n),.5,'sawtooth',.06,0,.28))}};
/* 배경 음악: 부가 올라갈수록 빨라진다 */
let mStep=0,mNext=0,bpm=0;
const BA=[0,7,4,7, 5,0,9,0, 2,9,5,9, 7,2,11,2],ME=[16,0,19,16,0,12,14,16, 17,0,21,17,0,12,0,0, 14,0,17,21,0,17,14,17, 19,0,23,19,14,0,11,0];
function beat(){if(!ac||!bpm||ac.state!='running')return;if(mNext<ac.currentTime)mNext=ac.currentTime+.04;
  while(mNext<ac.currentTime+.2){const w=mNext-ac.currentTime,s=mStep%32,sw=s%2?.03:0;
    if(s%2==0)tone(nt(BA[s>>1]-24),.2,'triangle',1,0,w,music);if(ME[s])tone(nt(ME[s]+(mStep%64>31?12:0)),.16,'square',.2,0,w+sw,music);
    if(s%4==2)[0,4,7].forEach(n=>tone(nt(BA[s>>3<<2]+n),.09,'triangle',.28,0,w,music));
    if(s%8==0)tone(140,.11,'sine',1.1,45,w,music);if(s%8==4)noise(.1,1900,1100,.8,w,music);noise(.03,8000,7000,s%2?.35:.16,w+sw,music);mStep++;mNext+=60/bpm/2}}
