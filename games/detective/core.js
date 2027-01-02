// 바탕: 무대, 카메라, 누르기, 말풍선, 점수, 친구 방
import {T,animal,hat,mood,live,mesh,ball,canvas,tex,plane,cone,soleC,COL,mat} from './art.js';
import {snd,sfx,voice,stopVoice,music,mute,unlock} from './sound.js';
export const $=(s,p=document)=>p.querySelector(s),W=$('#w');
const el=(h,p=W)=>{const d=document.createElement('div');d.innerHTML=h.trim();const e=d.firstChild;p.append(e);return e};export {el};
let store={};try{store=JSON.parse(localStorage.pinecone||'{}')}catch{}
export const me=Object.assign({lang:'ko',av:'rabbit',hat:'detective',hats:['detective'],pine:0,plays:0,got:[],gold:[],rank:{}},store);
if(!store.lang&&!/^ko/i.test(navigator.language||'ko'))me.lang='en';
if(window.ONLY)me.lang=window.ONLY;const ql=new URLSearchParams(location.search).get('lang');if(ql=='en'||ql=='ko')me.lang=ql;
export const save=()=>{try{localStorage.pinecone=JSON.stringify(me)}catch{}};
export const tr=(k,e)=>me.lang=='ko'?k:e;
export const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),wait=ms=>new Promise(r=>setTimeout(r,ms*(window.FAST||1)));
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const mix=(a,r=Math.random)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
// 무대 ---------------------------------------------------------------
export const R=new T.WebGLRenderer({canvas:$('#c'),antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
export const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,80);
export const hemi=new T.HemisphereLight('#fff6ea','#c98a92',1.9),sun=new T.DirectionalLight('#fff0d6',2.2);sun.position.set(-3,7,7);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-5,right:5,top:7,bottom:-4,near:1,far:24});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;sun.shadow.radius=4;
scene.add(hemi,sun,sun.target);
export let stage=new T.Group();scene.add(stage);
let ticks=[],V={x:0,y:2,d:12,tx:0,ty:2,tz:0},goal={...V},sh=0,time=0;
export const now=()=>time;
export const tick=f=>{ticks.push(f);return()=>ticks=ticks.filter(q=>q!=f)};
export function clear(bg='#ffd9a8'){scene.remove(stage);stage.traverse(o=>{if(!o.geometry?.userData.keep)o.geometry?.dispose();o.material?.map?.dispose();if(o.isLight)o.dispose?.()});stage=new T.Group();scene.add(stage);ticks=[];hits.length=0;on.down=on.move=on.up=null;scene.background=new T.Color(bg);scene.fog=null;hemi.intensity=1.9;sun.intensity=2.2;sun.color.set('#fff0d6');hemi.color.set('#fff6ea');sun.position.set(-3,7,7);sh=0;$('#hand')?.remove();$('#votes')?.remove();$('#talk')?.remove();return stage}
// 가운데 (cx,cy) 에서 w×h 만큼이 위 줄과 말풍선 사이에 들어오게
let last;export function view(cx,cy,w,h,{tilt=.9,snap=true,z=0}={}){last=[cx,cy,w,h,{tilt,snap:false,z}];const a=innerWidth/innerHeight,H=innerHeight,top=78/H,bot=142/H,full=Math.max(h/(1-top-bot),w/a),d=full/2/Math.tan(Math.PI/12),off=((1+top-bot)/2-.5)*full;
  goal={x:cx,y:cy+off+tilt,d:d+z,tx:cx,ty:cy+off,tz:z};if(snap)V={...goal}}
export const shake=v=>sh=Math.max(sh,v);
function size(){R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();if(last){view(...last);V={...goal}}}addEventListener('resize',size);size();
const ease={out:t=>1-(1-t)**3,back:t=>1+2.7*(t-1)**3+1.7*(t-1)**2,io:t=>t<.5?2*t*t:1-(2-2*t)**2/2,lin:t=>t,bounce:t=>{const n=7.56,d=2.75;return t<1/d?n*t*t:t<2/d?n*(t-=1.5/d)*t+.75:t<2.5/d?n*(t-=2.25/d)*t+.9375:n*(t-=2.625/d)*t+.984}};
const tws=new Set;export const tw=(s,f,e='out')=>new Promise(r=>{tws.add({t:0,s:s*(window.FAST||1),f,e:ease[e],r});f(0)});
export const to=(o,p,s=.4,e)=>{const a=Object.entries(p).map(([k,v])=>{const[q,j]=k.split('.');const t=j?o[q]:o;return[t,j||q,t[j||q],v]});return tw(s,t=>a.forEach(([x,k,b,c])=>x[k]=b+(c-b)*t),e)};
export const poof=(x,y,z,c,n=14,v=2.4,s=.09)=>{const g=stage;for(let i=0;i<n;i++){const b=ball(g,Array.isArray(c)?c[i%c.length]:c,x,y,z,s*rnd(.5,1.2));b.castShadow=false;const a=rnd(0,6.3),u=rnd(.4,1)*v,vx=Math.cos(a)*u,vy=Math.sin(a)*u+v*.5,vz=rnd(-.3,1)*v*.5,r=b.scale.x;tw(rnd(.5,.95),t=>{const q=t*.9;b.position.set(x+vx*q,y+vy*q-4.5*q*q,z+vz*q);b.scale.setScalar(r*(1-t*t)+.001)},'lin').then(()=>g.remove(b))}};
let prev=performance.now();
export function step(dt){time+=dt;for(const w of[...tws]){w.t+=dt;const p=Math.min(1,w.t/w.s);w.f(w.e(p));if(p==1){tws.delete(w);w.r()}}for(const f of ticks)f(time,dt);
  const k=1-Math.exp(-dt*5);for(const q in V)V[q]+=(goal[q]-V[q])*k;sh*=Math.exp(-dt*7);cam.position.set(V.x+rnd(-sh,sh),V.y+rnd(-sh,sh),V.d);cam.lookAt(V.tx,V.ty,V.tz);R.render(scene,cam)}
function loop(n){requestAnimationFrame(loop);const dt=Math.min(.05,(n-prev)/1000);prev=n;step(dt)}requestAnimationFrame(loop);
// 얼굴 사진 (동물을 따로 찍어 그림으로 쓴다)
const pcam=new T.PerspectiveCamera(26,1,.1,30),pics={};
export function shot(obj,w=220,{y=1.5,d=4.1,h=w,up=.15}={}){const s=new T.Scene();s.add(new T.HemisphereLight('#fff','#dba0a8',2.3));const l=new T.DirectionalLight('#fff3dd',2.1);l.position.set(-2,4,5);s.add(l,obj);const rt=new T.WebGLRenderTarget(w,h,{samples:4});rt.texture.colorSpace=T.SRGBColorSpace;pcam.aspect=w/h;pcam.updateProjectionMatrix();pcam.position.set(0,y+up,d);pcam.lookAt(0,y,0);const c0=new T.Color();R.getClearColor(c0);const a0=R.getClearAlpha();R.setClearColor(0,0);R.setRenderTarget(rt);R.clear();R.render(s,pcam);const px=new Uint8Array(w*h*4);R.readRenderTargetPixels(rt,0,0,w,h,px);R.setRenderTarget(null);R.setClearColor(c0,a0);rt.dispose();
  return canvas(w,h,g=>{const im=g.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w*4;i++){im.data[j*w*4+i]=px[(h-1-j)*w*4+i]}g.putImageData(im,0,0)})}
export const facec=(k,o={})=>pics[k+JSON.stringify(o)]??=shot(animal(k,o));
const urls={};export const face=(k,o={})=>urls[k+JSON.stringify(o)]??=facec(k,o).toDataURL();
export const pineURL=()=>urls.pine??=shot(cone(4.4),120,{y:1.05,d:5.6}).toDataURL();
export const stampFace=k=>pics['st'+k]??=canvas(220,220,g=>{g.drawImage(facec(k),0,0);const im=g.getImageData(0,0,220,220),d=im.data;for(let i=0;i<d.length;i+=4){const l=(d[i]*.3+d[i+1]*.6+d[i+2]*.1)/255,q=1-l*.85;d[i]=120;d[i+1]=40;d[i+2]=120;d[i+3]=d[i+3]*Math.min(1,.28+q*.95)}g.putImageData(im,0,0)});
// 누르기 --------------------------------------------------------------
export const hits=[],on={};const rc=new T.Raycaster(),m2=new T.Vector2();
export const tappable=(o,v,pad)=>{o.userData.tap=v;if(pad){const h=mesh(o,new T.BoxGeometry(...pad.slice(0,3)),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}),...(pad.slice(3)));h.castShadow=h.receiveShadow=false}hits.push(o);return o};
export function ray(e,list){m2.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);rc.setFromCamera(m2,cam);return rc.intersectObjects(list,true)}
export function at(e,z=0){m2.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);rc.setFromCamera(m2,cam);const o=rc.ray.origin,d=rc.ray.direction,t=(z-o.z)/d.z;return{x:o.x+d.x*t,y:o.y+d.y*t}}
export const shown=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true};
function hit(e){for(const h of ray(e,hits)){let o=h.object;while(o&&o.userData.tap===undefined)o=o.parent;if(o&&shown(o))return o}return null}
let pd=null;const cv=$('#c');
cv.addEventListener('pointerdown',e=>{unlock();pd={x:e.clientX,y:e.clientY,o:hit(e)};on.down?.(e,pd.o)});
addEventListener('pointermove',e=>on.move?.(e,pd));
addEventListener('pointerup',e=>{if(!pd)return;const q=pd;pd=null;const mv=Math.hypot(e.clientX-q.x,e.clientY-q.y);if(on.up?.(e,q,mv))return;const o=hit(e)||q.o;if(mv<26&&o)tap(o.userData.tap)});
addEventListener('pointercancel',()=>pd=null);
document.addEventListener('pointerdown',()=>unlock(),true);
// 행동은 모두 줄을 세워 차례로 처리한다 (친구 방에서는 서버를 한 번 돌아 모두 같은 차례가 된다)
export const G={sc:0,mode:'solo',n:1,mine:0,open:false};let q=[],wake=null;
export function put(a){q.push(a);wake?.();wake=null}
export function tap(v){if(!G.open||v==null)return;sfx.tap();G.idle=0;if(G.net)G.net.send({t:'act',sc:G.sc,v:String(v)});else put({sc:G.sc,v:String(v),who:0})}
export const flush=()=>q=[];
export async function next(){G.open=true;G.idle=0;for(;;){while(!q.length)await new Promise(r=>wake=r);const a=q.shift();if(a.stop)throw'stop';if(a.v=='bye')return a;if(a.sc!=G.sc)continue;if(a.v=='pine'){gotPine();continue}G.open=false;G.idle=0;return a}}
// 말풍선 -------------------------------------------------------------
const SP={d:()=>face('raccoon',{hat:'detective',scarf:'red'}),b:()=>face('pig',{hat:'chef'}),k:()=>face('crow',{hat:'detective'}),s:()=>face(G.sus||'fox')};
let bub,sayT,lastSay;
export async function say(k,rate){const L=window.LINES[k];if(!L){console.error('no line',k);return}lastSay=[k,rate];bub??=el('<button id="say" aria-label="'+tr('다시 듣기','Hear it again')+'"><img alt=""><span></span><svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 8a5 5 0 010 8"/></svg></button>');if(!bub.isConnected)W.append(bub);bub.hidden=false;bub.onclick=()=>{G.idle=0;say(...lastSay)};
  const t=L[me.lang=='ko'?1:2];bub.style.fontSize=me.lang=='ko'||t.length<46?'':'19px';$('img',bub).src=SP[L[0]]();$('span',bub).textContent=t;bub.style.borderColor=L[0]=='k'?'#6a5cb0':'';bub.classList.add('talk');const my=sayT={};const d=await voice(me.lang,k,rate)||t.length*(me.lang=='ko'?.11:.062)+.5;await wait(d*1000+120);if(sayT==my)bub.classList.remove('talk')}
export const hush=()=>{stopVoice();if(bub)bub.hidden=true};
// 위쪽 줄 -------------------------------------------------------------
let bar;export function hud(){bar?.remove();$('#clues')?.remove();bar=el(`<div id="bar"><div id="road"><b></b><i id="rk" style="background-image:url(${face('crow',{hat:'detective'})})"></i><i id="rm" style="background-image:url(${face(me.av,{hat:me.hat})})"></i></div><div class="pill"><img src="${pineURL()}" alt=""><span id="pc">0</span></div><button class="ic" id="mu" aria-label="${tr('소리','Sound')}"><svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path class="w" d="M17 8a5 5 0 010 8"/></svg></button></div>`);el('<div id="clues"></div>');if(!$('#fx'))el('<div id="fx"></div>');
  $('#mu').onclick=()=>{G.muted=!G.muted;mute(G.muted);$('#mu .w').setAttribute('d',G.muted?'M17 9l5 6M22 9l-5 6':'M17 8a5 5 0 010 8')};road()}
export const unhud=()=>{bar?.remove();bar=null;$('#clues')?.remove();$('#fx')?.remove();hush()};
export function road(){if(!bar)return;$('#rm').style.left=G.pos/14*100+'%';$('#rk').style.left=clamp(G.crow,0,14)/14*100+'%';$('#rm').style.zIndex=2}
export function crow(d){G.crow=clamp(G.crow+d,0,13.6);road()}
setInterval(()=>{if(!G.run)return;if(G.open){G.idle+=.5;if(G.idle>=8&&!$('.scr')){G.idle=0;G.onIdle?.();if(lastSay&&!G.onIdleSay)say(...(G.line||lastSay));G.onIdleSay=0}}
  const gap=G.crow-G.pos;G.crow=clamp(G.crow+(gap>1.2?.006:gap<-2.5?.06:.03),0,13.6);road()},500);
export function float(t,x=50,y=36,c){const f=el(`<div class="fl" style="left:${x}%;top:${y}%;${c?'color:'+c:''}">${t}</div>`,$('#fx')||W);setTimeout(()=>f.remove(),1000)}
export function pines(n){for(let i=0;i<n;i++)setTimeout(()=>{const p=el(`<img class="pn" alt="" src="${pineURL()}" style="left:${45+rnd(-16,16)}%;top:${38+rnd(-7,7)}%">`,$('#fx')||W);requestAnimationFrame(()=>requestAnimationFrame(()=>{p.style.left='78%';p.style.top='18px'}));setTimeout(()=>{p.remove();G.pine++;const e=$('#pc');if(e)e.textContent=G.pine;sfx.coin()},700)},i*90+120)}
export function good(x2=1){const f=!G.missed;G.streak=f?G.streak+1:1;G.score+=f?2:1;G.pts+=500*Math.min(3,G.streak)*x2+Math.max(0,300-Math.round((Date.now()-G.ts)/40));if(f)G.first++;const m=Math.min(3,G.streak),n=2*m*x2;G.earn+=n;sfx.good(m);float(f?[tr('좋아!','Nice!'),tr('두 배!','Double!'),tr('세 배!','Triple!')][m-1]:tr('찾았다!','Got it!'));pines(n);G.pos=G.sc;road()}
export function bad(){G.missed=true;G.streak=0;sfx.bad();shake(.07);crow(.5)}
// 숨은 솔방울
export function hide(x,y,z,s=.62,rot=0){if(!G.hid.includes(G.sc))return;const c=cone(s);c.position.set(x,y,z);c.rotation.z=rot;stage.add(tappable(c,'pine',[.62,.75,.5,0,.25,0]));G.pc=c;const t0=rnd(0,5);tick(t=>{const k=(t+t0)%4;c.rotation.z=rot+(k<.5?Math.sin(k*38)*.13:0)})}
function gotPine(){const c=G.pc;if(!c?.visible)return;c.visible=false;G.found++;G.score++;G.pts+=200;G.earn+=3;poof(c.position.x,c.position.y+.2,c.position.z+.3,['#ffd23f','#a4673a'],12);float(tr('숨은 솔방울!','Pinecone!'),50,30,'#ffb36b');pines(3)}
// 손짓 보여 주기
export function hand(path,s=1.5){$('#hand')?.remove();if(G.missed)return;const h=el('<svg id="hand" viewBox="0 0 64 64"><path d="M22 34V12a5 5 0 0110 0v16l14 3c5 1 7 4 6 9l-3 14c-1 4-3 6-7 6H30c-4 0-6-2-8-5L11 42c-2-4 3-8 7-5z" fill="#fff" stroke="#3b1b2b" stroke-width="4" stroke-linejoin="round"/></svg>');const a=h.animate(path.map(([x,y,sc=1])=>({left:x+'%',top:y+'%',transform:`scale(${sc})`})),{duration:s*1000,iterations:2,easing:'ease-in-out'});a.onfinish=()=>h.remove();const k=()=>{h.remove();removeEventListener('pointerdown',k,true)};addEventListener('pointerdown',k,true)}
export const HT=[[56,56],[50,46],[50,46,.8],[50,46],[56,56]],HR=[[28,40],[70,44],[30,50],[68,54]],HS=[[22,46],[80,46],[80,46]];
// 단서 카드 ------------------------------------------------------------
export const know=k=>G.mode=='solo'||(G.net?G.owner[k]==G.mine:false);
export const clueC={0:()=>soleC(G.c.pat,'#4a2c36','#ffe9b8'),1:()=>canvas(120,120,g=>{g.fillStyle=COL[G.c.col];g.beginPath();g.arc(60,62,42,0,7);g.fill();g.strokeStyle='#ffffff66';g.lineWidth=6;g.lineCap='round';for(let i=-2;i<3;i++){g.beginPath();g.arc(60+i*11,62+i*5,38,2.5,4.2);g.stroke()}g.strokeStyle=COL[G.c.col];g.lineWidth=8;g.beginPath();g.moveTo(92,90);g.quadraticCurveTo(116,98,104,116);g.stroke()}),2:()=>canvas(200,200,g=>{G.c.came.forEach((k,i)=>g.drawImage(stampFace(k),[50,2,98][i],[2,92,92][i],100,100))})};
const qC=canvas(120,120,g=>{g.fillStyle='#3b1b2b';g.font='88px Jua,sans-serif';g.textAlign='center';g.fillText('?',60,92)});
export function clue(k){const b=el(`<button class="clue ${G.mode=='solo'?'':'p'+(G.net?G.ids.indexOf(G.owner[k]):G.owner[k])}"><img alt=""></button>`,$('#clues')),im=$('img',b),real=clueC[k]().toDataURL(),q=qC.toDataURL(),see=know(k);im.src=see?real:q;if(G.mode!='solo')b.append(Object.assign(document.createElement('em'),{textContent:G.net?(see?tr('나','me'):'?'):G.owner[k]+1}));
  if(G.mode=='one'){const o=on=>{if(b.on==on)return;b.on=on;b.classList.toggle('big',on);im.src=on?real:q;if(on){sfx.pop();float(tr(`${G.owner[k]+1}번 탐정만 봐!`,`Detective ${G.owner[k]+1} only!`),50,38)}};b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);o(true)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>o(false)}
  sfx.pop();return b}
// 고르기: 혼자면 바로, 친구 방이면 모두 같은 것을 눌러야 한다 -----------------
export async function pick(line,ok,{hit,miss,onGood,onBad,vote,x2,rate,play}){G.line=[line,rate];const seen={};let slow=0;say(line,rate);const V={};let box;const draw=()=>{if(!G.net||!vote)return;box?.remove();box=el('<div id="votes"></div>');for(const p of G.players)el(`<span class="${V[p.id]?'ok':''}" style="background-image:url(${V[p.id]?face(V[p.id]):face(AV[p.id])})"></span>`,box)};if(vote)draw();
  for(;;){const a=await next();let v=a.v;if(vote&&G.net){if(v!='bye')V[a.who]=v;for(const k in V)if(!G.players.some(p=>p.id==k))delete V[k];draw();const s=Object.values(V);if(!s.length||s.length<G.players.length)continue;if(new Set(s).size>1){if(v!='bye')say('vote');continue}v=s[0];for(const k in V)delete V[k]}else if(v=='bye')continue;
    const y=typeof ok=='function'?ok(v):v==ok;if(y==null)continue;G.open=false;
    if(y){box?.remove();$('#talk')?.remove();good(x2);if(play&&!slow){G.earn+=2;G.pts+=300;pines(2);float(tr('한 방에!','First try!'),50,45,'#9df0e6')}const p=onGood?.(v);if(hit)await Promise.all([say(hit),p]);else await p;return v}
    if(play){slow=1;crow(.25);sfx.pop();if(!seen[v]){seen[v]=1;G.earn++;G.pts+=50;pines(1)}}else bad();onBad?.(v);say(miss);await wait(650);draw()}}
export const AV=['rabbit','dog','squirrel','penguin'];
// 친구에게 그림 말 보내기
export function talk(list){if(!G.net)return;$('#talk')?.remove();const d=el('<div id="talk"></div>');for(const[k,c]of list){const b=document.createElement('button');b.setAttribute('aria-label',window.LINES['t_'+k][me.lang=='ko'?1:2]);b.append(c);b.onclick=()=>G.net.send({t:'talk',v:k});d.append(b)}}
export const talkC=k=>COL[k]?canvas(80,80,g=>{g.fillStyle=COL[k];g.fillRect(0,0,80,80)}):['star','wave','heart'].includes(k)?soleC(k,'#4a2c36','#ffe9b8'):(()=>{const c=canvas(220,220,g=>g.drawImage(facec(k),0,0));return c})();
export function heard(who,k){const p=el(`<div class="pop"><img alt="" src="${face(AV[who])}"></div>`);p.append(talkC(k));const L=window.LINES['t_'+k];if(L)voice(me.lang,'t_'+k);setTimeout(()=>p.remove(),2600)}
export async function iris(open,col){const e=$('#iris');const m=Math.hypot(innerWidth,innerHeight)*.62;await tw(.38,t=>e.style.setProperty('--r',(open?t:1-t)*m+'px'),'io');if(open)e.style.setProperty('--r','150vmax')}
