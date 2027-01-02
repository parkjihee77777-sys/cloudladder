// 소리: 효과음과 배경 음악은 그 자리에서 만들고, 말소리는 voice_*.js 를 튼다
let ac,mas,mus,vo,muted=false,cur;
export const snd={on:()=>!!ac&&ac.state=='running'};
export function unlock(){if(!ac){try{ac=new (window.AudioContext||webkitAudioContext)();mas=ac.createGain();mas.connect(ac.destination);mus=ac.createGain();mus.gain.value=.2;mus.connect(mas);vo=ac.createGain();vo.gain.value=1.15;vo.connect(mas);band()}catch{}}ac?.resume?.()}
export function mute(m){muted=m;if(mas)mas.gain.value=m?0:1}
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume()});
function tone(f,d,{t='sine',v=.25,to,at=0,out}={}){if(!ac)return;const s=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=t;o.frequency.setValueAtTime(f,s);if(to)o.frequency.exponentialRampToValueAtTime(to,s+d);g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+.008);g.gain.exponentialRampToValueAtTime(.001,s+d);o.connect(g);g.connect(out||mas);o.start(s);o.stop(s+d+.02)}
let nb;function noise(d,{f=1200,q=.8,v=.3,to,at=0,type='bandpass',out}={}){if(!ac)return;if(!nb){nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const a=nb.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}const s=ac.currentTime+at,b=ac.createBufferSource(),l=ac.createBiquadFilter(),g=ac.createGain();b.buffer=nb;b.loop=true;l.type=type;l.Q.value=q;l.frequency.setValueAtTime(f,s);if(to)l.frequency.exponentialRampToValueAtTime(to,s+d);g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.001,s+d);b.connect(l);l.connect(g);g.connect(out||mas);b.start(s,Math.random()*.5);b.stop(s+d)}
export const sfx={
  tap:()=>tone(620,.07,{v:.14}),pop:()=>{tone(320,.13,{to:900,v:.25});},
  good(n=1){[0,4,7,12].forEach((k,i)=>tone(523*2**((k+(n-1)*2)/12),.28,{t:'triangle',v:.24,at:i*.065}))},
  bad:()=>{tone(260,.24,{t:'sawtooth',to:120,v:.12});tone(190,.32,{t:'square',to:90,v:.07,at:.13})},
  boing:()=>{for(let i=0;i<5;i++)tone(190+i*50,.11,{to:420-i*40,at:i*.07,v:.24-i*.04})},
  whoosh:()=>noise(.35,{f:400,to:2800,v:.3}),wind:()=>noise(.8,{f:300,to:900,v:.4,q:.5}),
  thud:()=>{tone(130,.35,{to:38,v:.65});noise(.12,{f:300,v:.35,type:'lowpass'})},
  rub:()=>noise(.07,{f:3200,v:.07,q:.4}),splat:()=>{noise(.25,{f:700,to:200,v:.5,type:'lowpass'});tone(210,.2,{to:70,v:.3})},
  slip:()=>{tone(900,.5,{to:180,v:.18});noise(.3,{f:400,at:.48,v:.55,type:'lowpass'});tone(95,.3,{to:40,at:.48,v:.55})},
  caw:()=>{for(const a of[0,.22])tone(520,.17,{t:'sawtooth',to:330,at:a,v:.11})},
  coin:()=>{tone(988,.07,{t:'triangle',v:.16});tone(1319,.22,{t:'triangle',v:.16,at:.07})},
  water:()=>noise(.9,{f:1800,to:500,v:.4,q:.3}),door:()=>{tone(180,.18,{t:'triangle',to:260,v:.25});noise(.15,{f:500,v:.2})},
  drum:()=>{tone(95,.28,{to:50,v:.55})},stamp:()=>{tone(150,.2,{to:45,v:.7});noise(.08,{f:900,v:.35})},
  party:()=>{noise(.5,{f:2400,to:900,v:.4});tone(300,.2,{to:1400,v:.18})},
  cheer(){for(let i=0;i<14;i++)tone(380+Math.random()*420,.35,{t:'triangle',to:600+Math.random()*500,at:Math.random()*.7,v:.045});[0,4,7,12,7,12,16].forEach((k,i)=>tone(523*2**(k/12),.34,{t:'triangle',v:.22,at:i*.11}))},
  shoot:()=>noise(.18,{f:900,to:3500,v:.22}),nom:()=>{for(const a of[0,.15,.3])noise(.08,{f:600,v:.4,at:a})}
};
// 배경 음악: 살금살금 걷는 탐정 곡
export const music={k:'title'};
function band(){let n=0,nx=ac.currentTime+.1;const S={
  title:{b:112,ba:[0,7,5,7],me:[12,0,15,0,19,0,17,15,12,0,10,0,12,0,0,0],r:146.8},
  sneak:{b:100,ba:[0,0,3,2],me:[0,0,12,0,0,15,0,14,0,0,12,0,0,7,0,0],r:130.8},
  tense:{b:132,ba:[0,0,1,1],me:[12,12,0,12,13,0,12,0,12,12,0,15,13,0,12,0],r:123.5},
  run:{b:166,ba:[0,7,3,5],me:[12,15,19,15,12,15,19,24,10,14,17,14,12,15,19,15],r:146.8},
  party:{b:138,ba:[0,5,7,5],me:[12,0,16,19,0,16,24,0,17,0,21,24,0,19,16,14],r:130.8}};
  setInterval(()=>{if(!ac||ac.state!='running')return;if(nx<ac.currentTime)nx=ac.currentTime+.05;while(nx<ac.currentTime+.25){const q=S[music.k]||S.title,st=30/q.b,at=nx-ac.currentTime,i=n%16,b=q.ba[(n>>4)%4];
    if(i%4==0)tone(q.r/2*2**(b/12),st*1.8,{t:'triangle',v:.7,at,out:mus});if(i%4==2)tone(q.r/2*2**((b+7)/12),st*1.3,{t:'triangle',v:.45,at,out:mus});
    if(q.me[i])tone(q.r*2*2**((q.me[i]-12+b*(music.k=='party'||music.k=='title'?0:0))/12),st*1.5,{t:music.k=='tense'?'square':'triangle',v:music.k=='tense'?.14:.34,at,out:mus});
    if(i%2)noise(.04,{f:7000,v:.13,at,type:'highpass',out:mus});if(i%8==4)noise(.1,{f:1800,v:.28,at,out:mus});nx+=st;n++}},90)}
const buf={};
let vtk=0;export async function voice(lang,k,rate=1){stopVoice();const my=++vtk;if(!ac||ac.state!='running')return 0;const id=lang+k;try{if(!buf[id]){const s=atob(window.VOICE[lang][k]),a=new Uint8Array(s.length);for(let i=0;i<a.length;i++)a[i]=s.charCodeAt(i);buf[id]=await ac.decodeAudioData(a.buffer)}if(my!=vtk)return 0;const b=ac.createBufferSource();b.buffer=buf[id];b.playbackRate.value=rate;b.connect(vo);stopVoice();b.start();cur=b;mus.gain.setTargetAtTime(.1,ac.currentTime,.05);b.onended=()=>{if(cur==b)mus.gain.setTargetAtTime(.2,ac.currentTime,.2)};return buf[id].duration/rate}catch{return 0}}
export function stopVoice(){try{cur?.stop()}catch{}cur=null}
