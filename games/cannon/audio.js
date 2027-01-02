// 소리: 효과음과 음악은 그 자리에서 만든다
let ac,master,music,duck,muted=false;
function audioOn(){if(ac){ac.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();
 master=ac.createGain();master.gain.value=muted?0:1;const lim=ac.createDynamicsCompressor();lim.threshold.value=-8;lim.ratio.value=12;master.connect(lim);lim.connect(ac.destination);
 duck=ac.createGain();music=ac.createGain();music.gain.value=.15;music.connect(duck);duck.connect(master)}
function tone(f,d,type='square',v=.12,to,when=0,out){if(!ac)return;const t=ac.currentTime+when,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(out||master);o.start(t);o.stop(t+d)}
function noise(d,f0,f1,v=.3,when=0,out){if(!ac)return;const t=ac.currentTime+when,n=ac.sampleRate*d|0,b=ac.createBuffer(1,n,ac.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=R()*2-1;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type='bandpass';f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f);f.connect(g);g.connect(out||master);s.start(t)}
const sfx={
 step:k=>{if(k==3){noise(.14,420,140,.8);tone(150,.12,'sine',.35,60)}else if(k==4)tone(1500,.05,'sine',.07,1900);else noise(.05,k==7?1500:k==5?2600:1000,500,.28)},grab:()=>{noise(.1,900,250,1);tone(200,.14,'sine',.8,90)},drag:()=>noise(.16,700,420,.45),slap:()=>{noise(.12,1400,300,.9);tone(140,.12,'sine',.5,60)},bonk:()=>{tone(130,.25,'sine',.9,50);noise(.1,600,200,.9)},
 laser:()=>{tone(1500,.5,'sawtooth',.16,180);tone(760,.5,'square',.1,90);noise(.4,5000,900,.5)},drill:()=>{for(let i=0;i<9;i++)tone(95+i%2*40,.07,'sawtooth',.2,70,i*.07);noise(.6,500,300,.6)},saw:()=>{for(let i=0;i<8;i++)tone(700+i%2*160,.06,'sawtooth',.09,520,i*.07)},rain:()=>{noise(1.5,2600,1800,.5);noise(.5,300,90,.5)},stretch:()=>tone(180,.35,'sine',.5,900),pow:()=>{noise(.12,900,200,1.2);tone(160,.25,'sine',.9,45)},beep:()=>tone(1320,.06,'square',.12),stick:()=>{tone(260,.12,'sine',.5,90);noise(.08,700,250,.6)},build:()=>[392,494,587].forEach((f,i)=>tone(f,.1,'triangle',.3,0,i*.07)),puff:()=>noise(.25,900,2600,.5),ding:()=>[880,1320].forEach((f,i)=>tone(f,.5,'sine',.2,0,i*.12)),box:()=>[659,784,988,1319].forEach((f,i)=>tone(f,.16,'triangle',.26,0,i*.06)),
 tick:f=>tone(300+f*6,.03,'square',.05),pick:()=>tone(620,.08,'triangle',.25,930),
 fire:()=>{tone(210,.22,'sine',.7,60);noise(.16,1800,300,.8);tone(900,.25,'sine',.08,300,.05)},
 boing:n=>{const f=150*(1+n*.28);tone(f,.3,'sine',.5,f*4);tone(f*1.5,.3,'triangle',.15,f*5)},
 boom:p=>{tone(120,.55,'sine',1,32);noise(.5,1400,80,1.1);noise(.16,4200,900,.5);if(p>.6)tone(70,.8,'sine',.9,26,.04)},
 push:()=>{noise(.45,300,3400,.9);tone(160,.4,'sawtooth',.14,520)},pull:()=>{noise(.8,3000,260,.7);tone(520,.8,'sine',.3,70)},
 bump:v=>{tone(200,.1,'sine',Math.min(.5,v/900),80)},crack:()=>{for(let i=0;i<4;i++)noise(.06,1200+R()*900,500,.6,i*.06)},
 fall:()=>{for(let i=0;i<8;i++)noise(.12,700+R()*900,200,.7,i*.05);tone(80,.6,'sine',.9,30,.25)},
 whee:()=>tone(1250,.75,'sine',.16,260),splash:()=>{noise(.75,2200,260,1.2);tone(420,.3,'sine',.35,70);[0,.1,.22].forEach((w,i)=>tone(300+i*130,.12,'sine',.2,700+i*160,.25+w))},
 plop:()=>{tone(500,.14,'sine',.3,140);noise(.2,1600,500,.4)},turn:()=>{tone(660,.1,'triangle',.25);tone(990,.14,'triangle',.25,0,.08)},
 win:()=>[523,523,523,698,880,784,880,1047].forEach((f,i)=>{const t=[0,.1,.2,.3,.5,.7,.8,.9][i];tone(f,.24,'square',.09,0,t);tone(f/2,.24,'triangle',.22,0,t)}),lose:()=>[392,370,349,262].forEach((f,i)=>tone(f,.3,'triangle',.25,f*.97,i*.2))};
// 배경 음악: 우쿨렐레처럼 통통 튀는 가락
let step=0,nextT=0;const CH=[[0,4,7],[9,12,16],[5,9,12],[7,11,14]],ML=[12,0,16,19,0,16,12,0,9,0,12,16,0,12,9,0,17,0,16,14,0,12,9,0,14,0,16,19,0,17,14,0];
function beat(on){if(!ac||!on)return;if(nextT<ac.currentTime)nextT=ac.currentTime+.03;while(nextT<ac.currentTime+.18){const w=nextT-ac.currentTime,h=n=>261.6*2**(n/12),s=step%32,c=CH[s>>3];if(s%4==0)tone(h(c[0]-12),.18,'triangle',.8,0,w,music);if(s%4==2)c.forEach((n,i)=>tone(h(n),.07,'triangle',.3,0,w+i*.012,music));if(ML[s])tone(h(ML[s]),.13,'sine',.5,0,w,music);noise(.03,7000,6000,s%2?.2:.08,w,music);step++;nextT+=.2}}
/* 단어 목소리: 방금 일어난 일이 먼저다. 급한 말이 덜 급한 말을 끊는다 */
const VB={},NOW={p:0,end:0,s:null};let SAID=[];
async function loadVoice(){if(loadVoice.on||!ac)return;loadVoice.on=1;for(const k in VOICE){const s=atob(VOICE[k]),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);await new Promise(r=>{const p=ac.decodeAudioData(u.buffer,b=>{VB[k]=b;r()},r);p&&p.catch&&p.catch(()=>r())})}}
// who: 0 해설, 1 나, 2 상대, 3 무전. fx: 'away' 멀어진다, 'near' 다가온다
function voice(k,prio=1,who=0,fx='',delay=0){const t=performance.now();if(t<NOW.end&&prio<NOW.p)return false;SAID.push([Math.round(t),k,SAY[k]]);if(SAID.length>400)SAID.shift();const len=(VB[k]?VB[k].duration:.6);const rate=[1.06,1.3,.84,.98][who];NOW.p=prio;NOW.end=t+(delay+len/rate)*1000;if(!ac||!VB[k])return true;if(NOW.s)try{NOW.s.stop()}catch{}
 const s=NOW.s=ac.createBufferSource(),g=ac.createGain(),w=ac.currentTime+delay;s.buffer=VB[k];s.playbackRate.setValueAtTime(rate,w);let o=s;if(who==3){const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=1500;f.Q.value=1.1;s.connect(f);o=f;noise(.06,2500,2000,.3);}
 g.gain.setValueAtTime(who==3?2.6:1.5,w);if(fx=='away'){s.playbackRate.linearRampToValueAtTime(rate*.62,w+.9);g.gain.linearRampToValueAtTime(.5,w+1)}if(fx=='near'){s.playbackRate.setValueAtTime(rate*.7,w);s.playbackRate.linearRampToValueAtTime(rate*1.25,w+.7);g.gain.setValueAtTime(.6,w);g.gain.linearRampToValueAtTime(2,w+.6)}
 o.connect(g);g.connect(master);duck.gain.cancelScheduledValues(w);duck.gain.setTargetAtTime(.3,w,.04);duck.gain.setTargetAtTime(1,w+len,.25);s.start(w);return true}
