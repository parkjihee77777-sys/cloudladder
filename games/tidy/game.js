/* 문어네 가게 1탄 「장난감 가게」. 대본: 시나리오.md */
const $=i=>document.getElementById(i),R=Math.random,rnd=(a,b)=>a+R()*(b-a),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),pick=a=>a[R()*a.length|0];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const TX={ko:{name:'문어네<br>가게',solo:'혼자 하기',party:'친구랑 하기',shop:'내 가게',lang:'English',load:'잠깐만…',spd:['느긋한 가게','바쁜 가게','정신없는 가게'],mk:'방 만들기',enter:'친구 방 번호 누르기',del:'지우기',rn:'방 번호',start:'다 모였다, 시작!',back:'처음으로',again:'한 판 더!',
  me:'나',open:'빈자리',wait:'방장이 시작을 누르면 열려요',busy:'친구들이 정리하는 중! 끝나면 같이 해요',full:'방이 꽉 찼어요',none:'그런 방이 없어요',lost:'연결이 끊겼어요',bad:'연결할 수 없어요',pl:r=>r+'등!',rk:r=>r+'등',combo:n=>'콤보 '+n+'!',
  win:'우리 가게가 최고!',gap:(n,d)=>n+' 이기려면 별 '+d+'개!',tie:n=>n+' 바로 뒤! 별 1개 차이',next:'새 꾸미기까지',all:'꾸미기를 다 모았어요',wall:'벽지',hat:'문어 모자',bye:'다 꾸몄다',tap:'톡 눌러!',who:['토끼','곰','펭귄','호랑이'],eul:['토끼를','곰을','펭귄을','호랑이를'],hs:'별 부자',hc:'정리왕',best:'최고',on:'정리 중',mute:'소리 켜고 끄기',quit:'그만하기',say:'다시 듣기'},
 en:{name:'Octo’s<br>Tidy Shop',solo:'Play solo',party:'Play with friends',shop:'My shop',lang:'한국어',load:'Loading…',spd:['Calm shop','Busy shop','Wild shop'],mk:'Make a room',enter:'Or enter a room number',del:'Del',rn:'Room number',start:'Everyone’s here, go!',back:'Home',again:'Play again!',
  me:'You',open:'Empty',wait:'The host will start the game',busy:'Friends are tidying! Join the next one',full:'That room is full',none:'No room with that number',lost:'Connection lost',bad:'Can’t connect',pl:r=>r+['','st','nd','rd','th'][r]+'!',rk:r=>r+['','st','nd','rd','th'][r],combo:n=>'Combo '+n+'!',
  win:'Best shop in town!',gap:(n,d)=>d+' more star'+(d>1?'s':'')+' to beat '+n+'!',tie:n=>'So close! 1 star behind '+n+'!',next:'Next surprise',all:'You have every decoration',wall:'Wallpaper',hat:'Octo’s hat',bye:'All done',tap:'Tap it!',who:['Rabbit','Bear','Penguin','Tiger'],eul:['Rabbit','Bear','Penguin','Tiger'],hs:'Stars',hc:'Tidy champ',best:'Best',on:'tidying',mute:'Sound on or off',quit:'Stop playing',say:'Hear it again'}};
let X=TX.ko;const FACE=['rabbit','bear','penguin','tiger'];

/* ───────── 저장: 이 기기에만. 이름은 받지 않는다 ───────── */
const KEY='octo1';let sv={stars:0,best:0,clean:0,cats:[],toys:[],wall:0,hat:0,shelf:[],spd:1,plays:0};
try{Object.assign(sv,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(sv))}catch(e){}};
const GIFT=[[60,'hat'],[200,'wall'],[400,'hat'],[650,'wall'],[950,'hat'],[1300,'wall'],[1700,'hat'],[2200,'wall'],[2800,'hat']];
const owned=k=>1+GIFT.filter(g=>g[1]==k&&sv.stars>=g[0]).length;

/* ───────── 3D 바탕 ───────── */
const ren=new T.WebGLRenderer({canvas:$('c'),antialias:true,alpha:true});ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(26,1,1,120),VW=6.5,VH=12.2;let camD=30,shake=0;
scene.add(new T.HemisphereLight(0xffffff,0xd8c8ff,.64));const sun=new T.DirectionalLight(0xffffff,.55);sun.position.set(-4,9,11);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-6,right:6,top:8,bottom:-8,near:1,far:40});sun.shadow.bias=-.002;sun.shadow.radius=3;scene.add(sun);
const WALL=[[0x6fd3c6,0x8be0d4,'dot'],[0xffb9cc,0xffd0dd,'heart'],[0x8fb8ff,0xa9c9ff,'cloud'],[0xffd98a,0xffe6ad,'stripe'],[0x6a5acb,0xffe46b,'star']];
function wallTex(n){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),[a,b,k]=WALL[n],h=x=>'#'+x.toString(16).padStart(6,'0');g.fillStyle=h(a);g.fillRect(0,0,128,128);g.fillStyle=h(b);
  const at=(x,y)=>{g.save();g.translate(x,y);g.beginPath();if(k=='dot')g.arc(0,0,11,0,7);else if(k=='heart'){g.moveTo(0,15);g.bezierCurveTo(-24,-4,-10,-20,0,-7);g.bezierCurveTo(10,-20,24,-4,0,15)}else if(k=='cloud'){g.arc(-12,2,9,0,7);g.arc(0,-4,12,0,7);g.arc(13,2,9,0,7)}else if(k=='star'){for(let i=0;i<10;i++){const r=i%2?4:10,t=i*Math.PI/5-Math.PI/2;g.lineTo(Math.cos(t)*r,Math.sin(t)*r)}}g.fill();g.restore()};
  if(k=='stripe'){g.fillRect(0,0,32,128);g.fillRect(64,0,32,128)}else{at(32,32);at(96,96)}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(26,16);return t}
const wallM=new T.MeshBasicMaterial({map:wallTex(0)}),wall=new T.Mesh(new T.PlaneGeometry(60,36),wallM);wall.position.set(0,0,-3);scene.add(wall);
const shade=new T.Mesh(new T.PlaneGeometry(60,40),new T.ShadowMaterial({opacity:.16}));shade.position.z=-2.9;shade.receiveShadow=true;scene.add(shade);
const mesh=(l,o)=>{const g=merge(l),d=new T.Group(),m=new T.Mesh(g,toon);m.castShadow=m.receiveShadow=true;d.add(m);if(o!==0)d.add(new T.Mesh(g,ink));return d};
const counter=mesh([B(60,8,2,0xf2ae70,[0,-5.55,-1.2],0,.1),B(60,.22,2.5,0xffdca8,[0,-1.5,-1.0],0,.1),...[-4,-2,0,2,4].map(x=>B(.05,8,.05,0xe09a5c,[x*1.35+.6,-5.8,-.2],0,.02))]);scene.add(counter);
const deco=new T.Group();scene.add(deco);{const c=[0xff5470,0xffd23f,0x2f8dff,0x36b36b,0xff8b3d];for(let i=-9;i<=9;i++){const f=mesh([part(new T.ConeGeometry(.3,.62,3),c[(i+10)%5],[0,0,0],[Math.PI,0,0],[1,1,.25])]);f.position.set(i*.72,5.0-Math.cos((i%5)*.62)*.28+.1,-2.4);deco.add(f)}}
const stage=new T.Group();scene.add(stage);
let PR=2;function size(){const w=innerWidth,h=innerHeight;ren.setPixelRatio(Math.min(devicePixelRatio||1,PR));ren.setSize(w,h,false);cam.aspect=w/h;const t=Math.tan(13*Math.PI/180);camD=Math.max(VH/2/t,VW/2/(t*Math.min(cam.aspect,.62)));cam.position.set(0,0,camD);cam.updateProjectionMatrix();cam.updateMatrixWorld()}
addEventListener('resize',size);size();
const pv=new T.Vector3();
const toPx=(x,y,z=1)=>{pv.set(x,y,z).project(cam);return[(pv.x+1)/2*innerWidth,(1-pv.y)/2*innerHeight]};
const toW=(px,py,z=1.2)=>{pv.set(px/innerWidth*2-1,1-py/innerHeight*2,.5).unproject(cam).sub(cam.position);const k=(z-cam.position.z)/pv.z;return[cam.position.x+pv.x*k,cam.position.y+pv.y*k]};
const appX=()=>{const r=$('app').getBoundingClientRect();return[r.left,r.top]};

/* ───────── 움직임 도우미 ───────── */
let now=0,jobs=[],gen=0;
const run=(d,f,done,keep)=>{const j={t:0,d,f,done,g:keep?-1:gen};jobs.push(j);return j};
const after=(d,f,keep)=>run(d,null,f,keep);
const eo=u=>1-(1-u)**3,eb=u=>{const c=1.9;return 1+(c+1)*(u-1)**3+c*(u-1)**2},ei=u=>u*u;
function stepJobs(dt){for(const j of jobs.slice()){if(j.g!=-1&&j.g!=gen){j.dead=1;continue}j.t+=dt;const u=Math.min(1,j.t/j.d);if(j.f)j.f(u);if(u>=1){j.dead=1;if(j.done)j.done()}}jobs=jobs.filter(j=>!j.dead)}
/* 조각(별·색종이) */
const NP=260,PA=[],stG=merge([star3(0xffffff,.16,.05)]),cfG=merge([B(.2,.13,.03,0xffffff,[0,0,0],0,.01)]),pm=()=>new T.MeshBasicMaterial({vertexColors:true});
const PS=[stG,cfG].map(g=>{const m=new T.InstancedMesh(g,pm(),NP);m.frustumCulled=false;for(let i=0;i<NP;i++)m.setColorAt(i,new T.Color(1,1,1));m.count=0;scene.add(m);return m});
const CF=[0xff5470,0xffd23f,0x2f8dff,0x45d483,0x9b6bff,0xffffff];
function burst(x,y,n=14,o={}){if(calm)n=n/3|0;for(let i=0;i<n&&PA.length<NP;i++){const a=o.a!==undefined?o.a+rnd(-.5,.5):R()*7,v=rnd(2,o.v||7);PA.push({k:o.k||0,x,y,z:o.z||1.6,vx:Math.cos(a)*v,vy:Math.sin(a)*v+(o.up||2),vz:rnd(-1,2),r:R()*7,w:rnd(-9,9),l:0,d:rnd(.5,o.d||1),s:rnd(.7,1.5)*(o.s||1),c:new T.Color(o.c||(o.k?pick(CF):0xffd23f)),g:o.g===undefined?12:o.g})}}
const rain=n=>{for(let i=0;i<n;i++)after(i*.03,()=>burst(rnd(-3,3),6.2,1,{k:i%3?1:0,v:2,up:-3,d:2.6,g:3,s:1.3}))};
const im=new T.Matrix4(),iq=new T.Quaternion(),ie=new T.Euler();
function stepP(dt){const c=[0,0];for(let i=PA.length-1;i>=0;i--){const p=PA[i];p.l+=dt;if(p.l>p.d){PA.splice(i,1);continue}p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.r+=p.w*dt;const s=p.s*Math.min(1,(1-p.l/p.d)*3);im.compose(pv.set(p.x,p.y,p.z),iq.setFromEuler(ie.set(p.k?p.r:0,p.k?p.r*.7:0,p.r)),new T.Vector3(s,s,s));PS[p.k].setMatrixAt(c[p.k],im);PS[p.k].setColorAt(c[p.k]++,p.c)}
  PS.forEach((m,i)=>{m.count=c[i];m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true})}
function fl(t,x,y,c){const e=document.createElement('div'),a=appX(),[px,py]=toPx(x,y);e.className='fl';e.textContent=t;e.style.left=px-a[0]+'px';e.style.top=py-a[1]+'px';if(c)e.style.color=c;$('app').append(e);setTimeout(()=>e.remove(),1000)}
const flash=(c,o=.5)=>{const e=$('flash');e.style.transition='none';e.style.background=c;e.style.opacity=calm?o/3:o;e.offsetWidth;e.style.transition='opacity .6s';e.style.opacity=0};

/* ───────── 문어와 고양이 ───────── */
const octo=makeOcto();scene.add(octo);const OP={x:-2.5,y:-6.15,s:.8};let hop=0;octo.hat(sv.hat);
const cheer=()=>{hop=.5};
function stepOcto(dt){const talk=performance.now()<talkTill;if(hop>0)hop-=dt;const j=hop>0?Math.sin((1-hop/.5)*Math.PI)*.45:0,b=Math.sin(now*3)*.03+(hop>0?.05:0);
  octo.b.position.y=j;octo.b.scale.set(1-b,1+b,1-b);octo.b.rotation.z=Math.sin(now*1.7)*.03;octo.mo.scale.set(1,talk?.5+Math.abs(Math.sin(now*15))*1.1:.55,1);octo.ey.scale.y=1;octo.ey.position.y=0;const bl=now%3.7;if(bl<.14){octo.ey.scale.y=.12;octo.ey.position.y=1.04}
  octo.arms.forEach((a,i)=>{a.rotation.z=Math.sin(now*3+i*1.3)*.07;a.position.y=Math.max(0,Math.sin(now*3+i*1.9))*.07+(talk&&(i==0||i==5)?Math.abs(Math.sin(now*9+i))*.25:0)})}
/* 늘어나는 팔 */
const armM=new T.MeshToonMaterial({color:0xff6b86,gradientMap:grad}),armIn=lineMat(.04),arm={q:[],o:null,a:new T.Mesh(new T.BufferGeometry(),armM),b:new T.Mesh(new T.BufferGeometry(),armIn),h:mesh([S(.2,0xff6b86,[0,0,0]),S(.07,0xffc2cc,[0,-.03,.17])])};[arm.a,arm.b,arm.h].forEach(m=>{m.visible=false;m.frustumCulled=false;scene.add(m)});
function armDraw(x,y,z){const A=V(octo.position.x+.3,octo.position.y+1.1,1.5),E=V(x,y,z),c=new T.CatmullRomCurve3([A,V(A.x+(x-A.x)*.25-.5,A.y+(y-A.y)*.4,2.3),V(A.x+(x-A.x)*.75-.25,A.y+(y-A.y)*.8,2.1),E]);arm.a.geometry.dispose();arm.a.geometry=arm.b.geometry=new T.TubeGeometry(c,18,.13,7);arm.h.position.copy(E);[arm.a,arm.b,arm.h].forEach(m=>m.visible=true)}
/* 물건 하나를 자리로 옮긴다 */
function armMove(it,to,fast,done){it.arm=1;arm.q.push({it,to,k:fast?.3:1,done,t:0})}
function stepArm(dt){if(!arm.o){arm.o=arm.q.shift()||null;if(!arm.o){[arm.a,arm.b,arm.h].forEach(m=>m.visible=false);return}}
  const o=arm.o,it=o.it;o.t+=dt/o.k;const A=[octo.position.x+.3,octo.position.y+1.2,1.5];if(!it.t.parent){arm.o=null;return}
  const top=.55*it.s;if(o.t<.45){const u=eo(o.t/.45);o.f=[it.p.x,it.p.y+top,it.p.z+.25];armDraw(A[0]+(o.f[0]-A[0])*u,A[1]+(o.f[1]-A[1])*u,A[2]+(o.f[2]-A[2])*u)}
  else if(o.t<1.05){const u=(o.t-.45)/.6,e=u<.5?2*u*u:1-(2-2*u)**2/2,d=o.to();const x=o.f[0]+(d[0]-o.f[0])*e,y=o.f[1]-top+(d[1]-o.f[1]+top)*e+Math.sin(u*Math.PI)*.35;it.to.set(x,y,1.3);it.p.copy(it.to);it.v.set(0,0,0);armDraw(x,y+top,1.55)}
  else{if(!o.d){o.d=1;it.arm=0;o.done()}const u=1-(o.t-1.05)/.35,d=arm.h.position;if(u<=0){arm.o=null;return}o.e=o.e||d.clone();armDraw(A[0]+(o.e.x-A[0])*u,A[1]+(o.e.y-A[1])*u,o.e.z)}}
/* 고양이 */
let cat=makeCat();scene.add(cat);const C={m:'hide',x:-5,y:3.8,z:-.1,d:1,t:4,s:.82,taps:0,carry:null};cat.visible=false;
function catGo(m,o={}){Object.assign(C,{m,t:0},o);if(m=='run'){C.d=R()<.5?1:-1;C.x=-4.4*C.d;cat.visible=true}}
function stepCat(dt){const c=cat;C.t+=dt;if(C.m=='hide'){c.visible=false;if(G.on&&G.st=='play'&&C.t>C.next){C.taps=G.n==11?0:C.taps;catGo('run');C.next=G.n==11?.6:rnd(5,9)}return}
  c.visible=true;if(C.m=='run'){C.x+=C.d*(C.v||2.5)*dt;if(Math.abs(C.x)>4.6){C.m='hide';C.t=0;if(C.carry){c.remove(C.carry);C.carry=null}}}
  const r=C.m=='run',h=C.hop>0?(C.hop-=dt,Math.sin((1-C.hop/.45)*Math.PI)*.7):0;c.position.set(C.x,C.y+h,C.z);c.scale.set(C.s*C.d,C.s,C.s);c.rotation.y=(r?-.15:-.5)*C.d;c.b.position.y=r?Math.abs(Math.sin(now*13))*.1:0;c.b.rotation.z=r?Math.sin(now*13)*.05:0;c.lg.forEach((l,i)=>l.rotation.z=r?Math.sin(now*17+(i%3?0:Math.PI))*.75:0);c.tl.rotation.z=Math.sin(now*(r?9:4))*.3;c.hd.rotation.z=C.m=='sit'?Math.sin(now*6)*.12:0;if(C.m=='sit')c.b.position.y=Math.abs(Math.sin(now*6))*.07}
const loot=toy('star',0,{ns:1});loot.scale.setScalar(.6);
function catSteal(x,y){if(G.stolen||me.st<1)return;G.stolen=1;add(-1,x,y,'#ff8fa3');sfx.meow();if(C.m=='run')C.hop=.45;else catGo('run',{v:4.2});C.v=4.2;if(!C.carry){C.carry=loot;loot.position.set(.75,.95,.3);cat.add(loot)}after(1.6,()=>C.v=2.5,1)}
function catTap(){if(C.taps>=(G.n==11?3:1))return;C.taps++;C.hop=.45;C.v=5;sfx.meow();burst(C.x,C.y+.6,10);add(1,C.x,C.y+.9);after(1.2,()=>C.v=2.5,1);if(C.carry&&C.carry==loot){cat.remove(loot);C.carry=null;add(1,C.x+.6,C.y+1.3);G.stolen=0}}

/* ───────── 물건 ───────── */
let items=[],rows=[];
const FAM={car:'go',taxi:'go',bus:'go',truck:'go',firetruck:'go',train:'go',ship:'go',plane:'go',soccer:'ball',basket:'ball',baseball:'ball',ball:'ball',robot:'stomp',drum:'music',flute:'music',trumpet:'music',balloon:'up',rocket:'up'};
function mk(k,g,o={}){const t=toy(k,o.c,{gold:o.gold});t.mesh.userData=0;const it={k,g,c:o.c,n:o.n,gold:o.gold,t,p:V(0,-9,1),v:V(),to:V(0,-9,1),s:.01,ts:o.s||1,base:o.s||1,w:0,wv:0,yaw:YAW[k]||0,ry:0,row:null};stage.add(t);items.push(it);return it}
const put=(it,x,y,z,s)=>{it.to.set(x,y,z);it.ts=(s||1)*it.base};
const rm=it=>{stage.remove(it.t);items=items.filter(i=>i!=it)};
const jolt=(it,v=6)=>it.wv+=v;
function stepItems(dt){for(const it of items){if(!it.free){const k=it.held?420:170,c=it.held?34:20;for(const a of['x','y','z']){it.v[a]+=((it.to[a]-it.p[a])*k-it.v[a]*c)*dt;it.p[a]+=it.v[a]*dt}}
  it.wv+=(-it.w*260-it.wv*13)*dt;it.w+=it.wv*dt;it.s+=(it.ts-it.s)*Math.min(1,dt*13);const w=cl(it.w*.1,-.35,.35),b=it.t.body;b.scale.set(1-w*.6,1+w,1-w*.6);
  it.t.position.copy(it.p);it.t.scale.setScalar(Math.max(.001,it.s*(it.held?1.14:1)));b.rotation.y=it.yaw+it.ry;b.rotation.z=it.held?cl(-it.v.x*.045,-.5,.5):(it.rz||0);if(it.gold&&R()<dt*5)burst(it.p.x+rnd(-.4,.4),it.p.y+rnd(.2,1.1),1,{v:2.2,up:1,g:0,s:.7})}}
/* 계산대에 흩어 놓기 */
function pool(l,o={}){const n=l.length,rw=o.rows||(n>9?3:n>3?2:1);if(!G.led){G.led=1;for(let k=0;k<rw;k++){const y=(rw==1?o.y||-3.2:rw==2?-2.85-k*1.38:-2.22-k*.92)-.1,b=mesh([B(6.3,.16,1.75,0xffdca8,[0,0,0],0,.07)]);b.position.set(0,y,.72);stage.add(b)}}const per=Math.ceil(n/rw),s=o.s||(n>9?.66:n>8?.84:1),gx=Math.min(1.62,5.9/per);l.forEach((it,i)=>{const r=i/per|0,c=i%per,m=Math.min(per,n-r*per);it.home=[(c-(m-1)/2)*gx+G.sr()*.12-.06,rw==1?o.y||-3.2:rw==2?-2.85-r*1.38:-2.22-r*.92,1+r*.25,s];it.row=null;const d=o.delay===undefined?.25:o.delay;if(!o.stay){it.p.set(it.home[0]*.4,7,1.2);it.v.set(0,0,0)}after(d+i*.05,()=>{if(!it.row&&!it.arm)put(it,...it.home);after(.28,()=>{if(!it.row)jolt(it,-7)})})})}

/* ───────── 선반 ───────── */
const ring=new T.Mesh(new T.RingGeometry(.4,.52,28),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.85,depthWrite:false}));
const WOOD=0xffc77d,WD2=0xe89d55,COL={r:0xf23b3b,y:0xffc928,b:0x2f6bff};
function shelf(hs,o={}){let y=o.top||3.72;const l=[],H=hs.reduce((a,b)=>a+b,0);l.push(B(.2,H+.2,1.5,WD2,[-2.95,y-H/2,-.45],0,.06),B(.2,H+.2,1.5,WD2,[2.95,y-H/2,-.45],0,.06),B(6.1,.2,1.6,WOOD,[0,y+.05,-.45],0,.07),B(5.9,.02,.1,WOOD,[0,y-H/2,-1.2],0,.01));
  const g=mesh(l);stage.add(g);const bk=new T.Mesh(new T.PlaneGeometry(5.9,H),new T.MeshBasicMaterial({color:0xfff3dc}));bk.position.set(0,y-H/2,-1.14);stage.add(bk);const out=[];hs.forEach(h=>{y-=h;const r={y,h,x:0,slots:[],it:[],z:-.15};r.plank=mesh([B(5.8,.16,1.55,WOOD,[0,0,0],0,.05)]);r.plank.position.set(0,y-.08,-.42);stage.add(r.plank);out.push(r)});return out}
function slots(r,n,dx,s=1,y){r.n=n;r.ss=s;r.it=Array(n).fill(null);r.slots=[];for(let i=0;i<n;i++){const x=(r.x||0)+(i-(n-1)/2)*dx,q=ring.clone();q.material=ring.material;q.position.set(x,(y===undefined?r.y:y)+.06,r.z+.35);q.rotation.x=-1.05;q.scale.setScalar(s);stage.add(q);r.slots.push({x,y:y===undefined?r.y:y,q})}rows.push(r);return r}
function edge(r,c){if(r.edge)stage.remove(r.edge);r.edge=null;if(c){r.edge=mesh([B(5.84,.22,.12,c,[0,0,0],0,.05),B(.13,r.h-.16,.12,c,[-2.86,r.h/2+.02,0],0,.05),B(.13,r.h-.16,.12,c,[2.86,r.h/2+.02,0],0,.05)]);r.edge.position.set(0,r.y-.09,.4);stage.add(r.edge)}}
function place(it,r,i,snd=1){unrow(it);it.row=r;it.slot=i;r.it[i]=it;r.slots[i].q.visible=false;put(it,r.slots[i].x,r.slots[i].y,r.z,r.ss);if(snd){sfx.put();after(.12,()=>jolt(it,-9));burst(r.slots[i].x,r.slots[i].y+.1,5,{c:0xffffff,v:3,d:.45,z:.8})}}
function unrow(it){if(it.row){it.row.it[it.slot]=null;it.row.slots[it.slot].q.visible=true;it.row=null}}
const fix=(it,r,i=0)=>{it.fixed=1;it.p.set(r.slots[i].x,7.5,r.z);place(it,r,i,0);r.g=it.g;after(.15,()=>jolt(it,-8))};
const home=it=>{unrow(it);if(it.home)put(it,...it.home)};

/* ───────── 표지판: 그림으로 무엇대로 나누는지 보인다 ───────── */
let sign=null;
function signArt(k){const g=new T.Group();g.add(mesh([B(3.1,1.05,.16,WH,[0,0,0],0,.12),B(3.3,1.25,.08,0xff5470,[0,0,-.06],0,.14)]));
  const add=(l,x,s,y=-.36)=>{l.scale.setScalar(s);l.position.set(x,y,.22);g.add(l)};
  if(k=='color')[COL.r,COL.y,COL.b].forEach((c,i)=>add(mesh([S(.42,c,[0,.4,0],[1,1,.5]),part(new T.ConeGeometry(.34,.5,20),c,[0,.86,0],0,[1,1,.5])]),(i-1)*.95,.66,-.38));
  if(k=='size')[1.0,.68,.4].forEach((s,i)=>add(toy('gift',0xffb02e),(i-1)*1+(i==2?-.1:0),s*.8,-.4));
  if(k=='kind')[['bear'],['car'],['soccer']].forEach((a,i)=>{const t=toy(a[0]);t.body.rotation.y=YAW[a[0]]||0;add(t,(i-1)*.98,.58)});
  if(k=='kind2')['drum','plane','tiger'].forEach((a,i)=>{const t=toy(a);t.body.rotation.y=YAW[a]||0;add(t,(i-1)*.98,.58)});return g}
function setSign(k){if(!sign){sign=new T.Group();sign.add(mesh([Cy(.03,.03,2,INK,[-1.2,1.5,0]),Cy(.03,.03,2,INK,[1.2,1.5,0])],0));sign.f=new T.Group();sign.add(sign.f);sign.position.set(0,7.5,.25);scene.add(sign);sign.y=4.42}
  const first=!sign.k;if(sign.k==k)return;sign.k=k;const a=signArt(k);
  if(first){sign.f.clear();sign.f.add(a);run(.55,u=>sign.position.y=7.5-(7.5-sign.y)*eb(u));sfx.bell()}
  else{sfx.flip();run(.6,u=>{sign.f.rotation.y=eo(u)*Math.PI*4;if(u>.35&&sign.f.children[0]!=a){sign.f.clear();sign.f.add(a)}sign.f.scale.setScalar(1+Math.sin(u*Math.PI)*.25)},()=>{sign.f.rotation.y=0;sign.f.scale.setScalar(1);burst(0,sign.y,14,{k:1})});flash('#fff',.35)}}
function noSign(){if(sign){const s=sign;sign=null;const y=s.position.y;run(.35,u=>s.position.y=y+4*ei(u),()=>scene.remove(s),1)}}

/* ───────── 장면 15개 ───────── */
const NAME=['','sort','kind','tie','flick','color','size','line','pair','guest','box','cat','sea','spin','gift','big'];
const LIM=[0,24,26,28,24,28,26,26,30,20,30,32,24,44,22,56],SPF=[1.7,1,.72];
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=G.sr()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
/* 무리마다 [물건, 색, 번호, 크기] 셋. 하나는 먼저 놓이고 나머지는 계산대로 */
function sort(gr,o={}){const hs=o.hs||[1.6,1.6,1.6],rs=shelf(hs);const ord=o.keep?gr:shuf(gr);let loose=[];
  rs.forEach((r,i)=>{const g=ord[i];slots(r,3,1.8,o.rs||.96);if(g.edge)edge(r,g.edge);const l=o.first?g.l:shuf(g.l.slice()),its=l.map(a=>mk(a[0],g.g,{c:a[1],n:a[2],s:a[3]}));after(.1+i*.1,()=>fix(its[0],r),0);its[0].fixed=1;r.g=g.g;loose.push(its[1],its[2])});
  shuf(loose);if(o.gold)Object.assign(loose[0],{gold:1}),loose[0].t.body.add(new T.Mesh(geo(loose[0].k,loose[0].c),goldGlow));if(!o.hold)pool(loose,{delay:.45});return loose}
const KINDS=['bear','car','ball'],CLR=['r','y','b'];
const bnc=[1.35,.98,.62];
const SC=[null,
 ()=>sort([['bear'],['car'],['soccer']].map(([k])=>({g:k,l:[[k],[k],[k]]}))),
 ()=>sort([{g:'doll',l:[['bear'],['rabbit'],['duck']]},{g:'ride',l:[['bus'],['truck'],['taxi']]},{g:'ball',l:[['soccer'],['basket'],['baseball']]}],{gold:1}),
 ()=>{shelf([1.6,1.6,1.6]).forEach(r=>{slots(r,3,.82,1.04);r.tie='pencils'});pool(shuf(Array.from({length:9},()=>mk('pencil','pencil',{s:1.05}))),{rows:1,s:1})},
 flick,
 ()=>{setSign('color');const pair=shuf(KINDS.slice());return sort(CLR.map((c,i)=>({g:c,edge:COL[c],l:KINDS.map(k=>[k,COL[c]]).sort((a,b)=>(b[0]==pair[i])-(a[0]==pair[i]))})))},
 ()=>{setSign('size');const c=[0x6f7bff,0xff7ab8,0x36b36b],z=shuf([0,1,2]);sort(z.map(i=>({g:'s'+i,l:c.map(q=>['robot',q,i,bnc[i]])})),{hs:z.map(i=>[2.02,1.55,1.18][i]),keep:1,rs:1});rows.forEach((r,i)=>r.max=z[i])},
 line,
 ()=>sort([{g:'fire',l:[['fireman'],['firetruck'],['helmet']]},{g:'cook',l:[['cook'],['pan'],['chefhat']]},{g:'kick',l:[['kicker'],['soccer'],['cleat']]}].map(g=>g),{first:1}),
 ()=>guests(G.v?[['rabbit','pouch'],['bear','marble']]:[['rabbit','marble'],['bear','pouch']],shuf(['marble','pouch','marble','pouch'])),
 ()=>{const l=sort([{g:'mus',l:[['drum'],['flute'],['trumpet']]},{g:'ride',l:[['plane'],['ship'],['train']]},{g:'ani',l:[['tiger'],['elephant'],['penguin']]}],{hold:1,first:1});bigBox(l)},
 ()=>{shelf([1.6,1.6,1.6]).forEach(r=>{slots(r,3,.86,.92);r.tie=1});pool(shuf(['pencil','balloon','lolly'].flatMap(k=>[1,1,1].map(()=>mk(k,k)))),{});C.next=.8},
 sea,spin,
 ()=>guests([['snowman','scarf'],['penguin','fish'],['puppy','bone']],shuf(['scarf','fish','bone','umbrella','glasses'])),
 big];
function line(){const r={y:.35,h:2,x:0,z:.1};const t=mesh([B(6.1,.26,1.6,WOOD,[0,-.13,-.3],0,.08),B(.3,1.5,1,WD2,[-2.5,-1,-.4]),B(.3,1.5,1,WD2,[2.5,-1,-.4])]);t.position.y=r.y;stage.add(t);slots(r,5,1.2,1);r.now=(it,i)=>it.n==i;r.ln=1;
  r.sh=[.52,.7,.88,1.06,1.24].map((s,i)=>{const q=toy('robot',0,{mat:new T.MeshBasicMaterial({color:0x3b1f3f,transparent:true,opacity:.32}),nl:1,ns:1});q.position.set(r.slots[i].x,r.y,-.2);q.scale.setScalar(s*.98);stage.add(q);return q});
  const st=toy('star');st.position.set(1.9,3.75,0);st.scale.setScalar(1.35);stage.add(st);const s2=mesh([Cy(.025,.025,3,INK,[1.9,6.3,0])],0);stage.add(s2);r.star=st;run(99,u=>{if(!r.got){st.rotation.z=Math.sin(now*2)*.12;st.body.rotation.y=Math.sin(now*1.5)*.5}});
  pool(shuf([.52,.7,.88,1.06,1.24].map((s,i)=>mk('robot','r'+i,{s,n:i,c:[0xff7ab8,0xffb02e,0x36b36b,0x2f8dff,0x9b6bff][i]}))),{rows:1})}
function sea(){const r={y:.5,h:2,x:0,z:.2,g:'sea',tie:'box',seaBox:1};const b=mesh([B(5.3,2.1,.16,0x49b6ff,[0,1.1,-.9],0,.06),B(5.3,.8,.16,0x6fd0ff,[0,.2,.95],0,.06),B(.16,1.1,1.9,0x49b6ff,[-2.6,.35,0],0,.06),B(.16,1.1,1.9,0x49b6ff,[2.6,.35,0],0,.06),B(5.3,.16,1.9,0x49b6ff,[0,-.12,0],0,.06),...[-2,-1,0,1,2].flatMap(i=>[To(.3,.06,WH,[i,.22,1.05],0,Math.PI),To(.3,.05,WH,[i,1.75,-.8],0,Math.PI)])]);b.position.y=r.y;stage.add(b);r.box=b;slots(r,3,1.55,1.05);r.now=it=>it.g=='sea';pool(shuf([...['fish','ship','shell'].map(k=>mk(k,'sea')),...['train','snowman','rocket'].map(k=>mk(k,'no'))]))}
function guests(l,stock){const n=l.length,big=n==2?1.75:1.2,dx=n==2?3:2.08;shuf(l).forEach(([a,w],i)=>{const x=(i-(n-1)/2)*dx,r={x,y:-1.38,h:1,z:.1,g:w,who:null,cust:a};slots(r,1,1,n==2?.95:.85,-1.36);const t=toy(a);t.position.set(-6,-1.39,-1);t.scale.setScalar(big);stage.add(t);r.who=t;
   if(a=='penguin'&&n==3){const q=toy('rod');q.position.set(.5,.2,.35);q.scale.setScalar(.85);t.add(q)}
   run(.7,u=>{t.position.set(x-(1-eo(u))*6,-1.39+Math.abs(Math.sin(u*9.4))*.3,-1)},()=>run(99,()=>{if(r.done)return;t.body.rotation.z=a=='snowman'?Math.sin(now*34)*.05:Math.sin(now*2.4+i)*.05;t.body.scale.y=1+Math.sin(now*3+i)*.02}));
   r.now=it=>it.k==w;r.dir=it=>it.k});const s=stock.map(k=>mk(k,k));pool(s,{rows:1,y:-3.4,s:s.length>4?.9:1})}
function bigBox(l){const b=toy('bigbox');b.position.set(0,-4.3,1.2);b.scale.setScalar(.01);stage.add(b);G.box={b,l,t:0};run(.45,u=>b.scale.setScalar(Math.max(.01,1.08*eb(u))),()=>run(99,()=>{if(G.box)b.rotation.z=Math.sin(now*16)*.035*(Math.sin(now*3)>0?1:0)}));l.forEach(it=>it.ts=.001)}
function openBox(){const o=G.box;if(!o)return;G.box=null;sfx.pack(2);shake=.25;run(.3,u=>{o.b.scale.set(1.08+u*.5,1.08*(1-u),1);},()=>stage.remove(o.b));burst(0,-3.2,26,{k:1,v:9});o.l.forEach(it=>{it.p.set(0,-3.4,1.4);it.v.set(rnd(-9,9),rnd(2,9),0);it.s=.2});pool(o.l,{stay:1,delay:0})}
function spin(){const a=shuf(KINDS.slice()),c=shuf(CLR.slice()),col0=!!G.v;G.sp={a,c,col0,ph:0};setSign(col0?'color':'kind');
  const g=col0?c.map(q=>({g:q,edge:COL[q],l:a.map(k=>[k,COL[q]])})):a.map(k=>({g:k,l:c.map(q=>[k,COL[q]])}));sort(g);rows.forEach(r=>r.spin=1);items.forEach(it=>{it.ck=it.k;it.cc=CLR.find(q=>COL[q]==it.c)})}
function spinFlip(gone){const s=G.sp;s.ph=1;const toC=!s.col0;setSign(toC?'color':'kind');say('s13p'+(G.v?'v':''));G.limit+=0;bpm+=14;
  const left=items.filter(it=>!it.dead),nw=[0,1,2].map(i=>toC?mk(gone,'x',{c:COL[CLR[i]]}):mk(KINDS[i],'x',{c:COL[gone]}));nw.forEach((it,i)=>{it.ck=it.k;it.cc=toC?CLR[i]:gone});
  left.forEach(it=>{unrow(it);it.fixed=0;it.ry=0});const all=[...left,...nw];all.forEach(it=>it.g=toC?it.cc:it.ck);
  rows.forEach(r=>{r.done=0;r.it=[null,null,null];r.slots.forEach(q=>q.q.visible=true)});nw.forEach((it,i)=>{const r=rows[i];edge(r,toC?COL[it.cc]:0);fix(it,r)});pool(shuf(left),{stay:1,delay:.2})}
function big(){const K=shuf(['bear','car','soccer','robot','duck','rocket','tiger','train','drum','fish'].slice()).slice(0,6);const rs=shelf([1.6,1.6,1.6]);let loose=[];rs.forEach((r,i)=>{slots(r,3,1.8,.94);const[a,b]=[K[i],K[i+3]].map(k=>[1,1,1].map(()=>mk(k,k)));after(.1*i,()=>fix(a[0],r));a[0].fixed=1;r.g=a[0].g;const q=b[0];q.fixed=1;q.p.set(-1.8,7,-.8);after(.2+.1*i,()=>put(q,-1.45,r.y+.28,-.85,.78));r.next=q;loose.push(a[1],a[2],b[1],b[2])});pool(shuf(loose),{delay:.5});G.line=0}
/* 4번: 위아래로 휙 날리기 */
function flick(){const up=G.v?'pencil':'pencils',dn=G.v?'pencils':'pencil',F=G.fk={up,dn,n:0,all:10,run:0,cur:null,l:[]};let b=0;for(let i=0;i<10;i++){const p=G.sr()<.5;F.l.push(p?'pencils':'pencil')}if(new Set(F.l.slice(0,4)).size<2)F.l[2]=F.l[0]=='pencil'?'pencils':'pencil';
  const rk=toy('rocket');rk.scale.setScalar(2.05);rk.position.set(0,1.75,-.6);stage.add(rk);F.rk=rk;const e1=toy(up);e1.scale.setScalar(.8);e1.position.set(0,2.62,.45);stage.add(e1);
  const sl=mesh([B(2.5,.18,1.1,0xffc928,[0,0,0],[0,0,0],.08),B(2.5,.42,.14,0xff8b3d,[0,.16,.55],0,.06),B(2.5,.42,.14,0xff8b3d,[0,.16,-.55],0,.06),B(1.9,.18,1.1,0xffc928,[2.0,-.5,0],[0,0,-.55],.08),B(1.9,.42,.14,0xff8b3d,[2.0,-.36,.55],[0,0,-.55],.06)]);sl.position.set(-.35,-3.7,.9);stage.add(sl);F.sl=sl;const e2=toy(dn);e2.scale.setScalar(.8);e2.position.set(-1.2,-3.6,1.1);stage.add(e2);F.e=[e1,e2];
  for(const[y,d]of[[1.15,1],[-1.75,-1]]){const a=mesh([part(new T.ConeGeometry(.3,.36,3),WH,[0,0,0],[d>0?0:Math.PI,0,0],[1,1,.3])]);stage.add(a);run(99,()=>a.position.set(1.35,y+Math.abs(Math.sin(now*4))*.25*d,.8))}
  F.next=()=>{if(F.n>=F.all){F.cur=null;return after(.4,finish)}const it=mk(F.l[F.n],F.l[F.n],{s:1.25});it.p.set(-4.5,-.9,1);it.to.set(0,-.95,1);it.ts=1.25;it.fk=1;F.cur=it;sfx.boing()};after(.5,F.next)}
function flickGo(d,auto){const F=G.fk,it=F.cur;if(!it||it.out)return;const ok=it.k==(d>0?F.up:F.dn);if(!ok){miss(0,-.5);it.to.set(0,-.95,1);run(.4,u=>it.rz=Math.sin(u*25)*.35*(1-u));return}
  it.out=1;it.free=1;F.n++;const p=it.p.clone();sfx.swish();if(!auto){F.run++;G.best=Math.max(G.best,F.run)}const s=auto?0:F.run>=5?2:1;
  run(.3,u=>{it.p.set(p.x*(1-u)+(d>0?0:-.3)*u,p.y+((d>0?2.1:-3.5)-p.y)*eo(u),1);it.ts=1.25-u*.7;it.rz=u*(d>0?0:6)},()=>{rm(it);if(d>0){sfx.ding(Math.min(F.run,8));run(.3,u=>F.rk.position.y=1.75+Math.sin(u*Math.PI)*.3);burst(0,1.4,10,{a:-Math.PI/2,c:0xffb02e,up:0})}else{sfx.slide();const q=toy(it.k);q.scale.setScalar(.65);stage.add(q);run(.7,u=>{q.position.set(-.3+u*4,u<.35?-3.5:-3.5-(u-.35)*3.4,1);q.rotation.z=-u*3},()=>stage.remove(q));burst(0,-3,8,{k:1})}
    if(s){if(F.n%2==0||s==2)add(s==2?1:1,d>0?.9:.9,d>0?1.6:-2.6);if(F.run==5)fl(X.combo(5),0,.4,'#ff8fd0')}});after(F.run>=5?.16:.26,F.next)}

/* ───────── 놓고, 맞추고, 포장하기 ───────── */
function add(n,x=0,y=0,c){if(!me)return;if(G.n==15&&n>0)n*=2;me.st=Math.max(0,me.st+n);if(n>0){G.got+=n;for(let i=0;i<Math.min(n,5);i++)after(i*.07,()=>sfx.star(),1);const[px,py]=[-2.3,5.6];const s=toy('star',0,{ns:1});s.scale.setScalar(.42);scene.add(s);const b=rnd(-1.5,1.5);run(.55,u=>{const e=ei(u);s.position.set(x+(px-x)*e+Math.sin(u*Math.PI)*b,y+(py-y)*e,2.4);s.rotation.z=u*8},()=>{scene.remove(s);hud(1)},1)}else hud();if(n>0)fl('+'+n,x,y,c);pub()}
function miss(x,y){sfx.no();shake=Math.max(shake,.22);if(!G.miss){G.miss=1;G.fc=0;say('s'+G.n+'b');}if(G.fk)G.fk.run=0;G.combo=0;catSteal(x,y)}
function drop(it,x,y){const o=rows.filter(r=>!r.done&&!r.rib&&!r.busy);let b=null,bd=1e9;for(const r of o)r.slots.forEach((s,i)=>{if(r.it[i]&&r.it[i].fixed)return;const d=Math.hypot((s.x-x)*.8,s.y+.5-(y+.45))+(r.it[i]&&r.it[i]!=it?.35:0);if(d<bd){bd=d;b=[r,i]}});
  if(!b||bd>1.25)return home(it);tryPut(it,b[0],b[1])}
function tryPut(it,r,i){if(r.max!==undefined&&it.n<r.max){/* 키 큰 로봇은 낮은 칸에 머리가 걸린다 */unrow(it);put(it,r.slots[i].x,r.y-.1,1.1,1);after(.14,()=>{sfx.boing();jolt(it,-16);miss(r.slots[i].x,r.y+.8);after(.25,()=>{if(!it.row)home(it)})});return}
  if(r.now){if(!r.now(it,i)){unrow(it);put(it,r.slots[i].x,r.slots[i].y,r.z+.4,r.ss);after(.22,()=>{miss(r.slots[i].x,r.slots[i].y+1);if(r.seaBox){it.v.set(rnd(-3,3),14,0);burst(it.p.x,it.p.y+.5,10,{c:0x8fe3ff})}if(r.who){const t=r.who;run(.5,u=>t.body.rotation.y=Math.sin(u*19)*.5*(1-u))}home(it)});return}}
  const old=r.it[i],was=it.row,ws=it.slot;if(old&&old!=it){unrow(it);unrow(old);if(was)place(old,was,ws,0);else home(old)}place(it,r,i);check(r);if(was&&was!=r)check(was)}
function check(r){if(r.done||r.busy||r.it.some(a=>!a))return;const g=r.g||r.it[0].g;
  if(!r.now&&!r.it.every(a=>a.g==g)){r.busy=1;after(.25,()=>{r.it.forEach(a=>{if(a)run(.35,u=>a.rz=Math.sin(u*28)*.3*(1-u))});miss(0,r.y+.7);after(.38,()=>{r.busy=0;const bad=r.it.filter(a=>a&&!a.fixed&&(r.g?a.g!=g:1));bad.forEach((a,i)=>after(i*.06,()=>home(a)))})});return}
  if(r.tie){r.rib={p:0,a:null};r.it.forEach(a=>{a.fixed=1;jolt(a,8)});after(.2,()=>ribbon(r));sfx.combo(1);return}
  if(r.ln)return climb(r);if(r.who)return serve(r);pack(r)}
/* 리본: 손가락으로 빙 */
const ribM=new T.MeshToonMaterial({color:0xff4f7b,gradientMap:grad});let handM=null;
function ribbon(r){const b=r.rib;if(!b)return;b.x=r.x;b.y=r.y+(r.seaBox?.9:.62);b.R=r.seaBox?2.35:1.35;b.m=new T.Mesh(new T.BufferGeometry(),ribM);b.g=new T.Mesh(new T.TorusGeometry(1,.035,6,40),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.8}));b.g.position.set(b.x,b.y,1.25);b.g.scale.set(b.R,b.R*.62,1);b.h=mesh([S(.2,0xff4f7b,[0,0,0]),...bow(0,.12,0xff4f7b,1.1)]);stage.add(b.m,b.g,b.h);b.ra=Math.PI/2;drawRib(r,0);b.idle=0}
function drawRib(r,p){const b=r.rib;b.p=cl(p,0,1);if(!b.m)return;if(b.p>.02){b.m.geometry.dispose();b.m.geometry=new T.TorusGeometry(1,.075,7,40,b.p*Math.PI*2);b.m.position.set(b.x,b.y,1.3);b.m.scale.set(b.R,b.R*.62,1);b.m.rotation.z=b.sg>0?Math.PI/2:Math.PI/2-b.p*Math.PI*2}const a=Math.PI/2+(b.sg||-1)*b.p*Math.PI*2;b.h.position.set(b.x+Math.cos(a)*b.R,b.y+Math.sin(a)*b.R*.62,1.5)}
function ribAng(r,px,py){const[x,y]=toW(px,py,1.3),b=r.rib,a=Math.atan2((y-b.y)/.62,x-b.x);return a}
function ribMove(r,px,py){const b=r.rib;if(!b||!b.m||b.ok)return;const a=ribAng(r,px,py);if(b.a!==null){let d=a-b.a;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;if(!b.sg&&Math.abs(d)>.03)b.sg=Math.sign(d);b.acc=(b.acc||0)+d*(b.sg||1);b.acc=Math.max(0,b.acc);const q=b.acc/(Math.PI*2)*1.12;if((q*14|0)>(b.p*14|0))sfx.ribbon(q);drawRib(r,q)}b.a=a;b.idle=0;if(b.p>=1)tied(r)}
function tied(r,auto){const b=r.rib;if(!b||b.ok)return;b.ok=1;if(!auto&&b.one!==0)add(1,r.x+1.2,r.y+1.2);sfx.tie();cheer();burst(r.x,b.y,20,{});const z=b.m.scale.clone();run(.22,u=>{const k=1-u*.45;b.m.scale.set(z.x*k,z.y*k,1);b.h.position.set(r.x,b.y-z.y*k,1.55);b.g.visible=false},()=>{stage.remove(b.m,b.g,b.h);r.rib=null;r.tied=1;pack(r,auto)})}
function gain(r,x,y,auto){if(auto)return add(1,x,y);const c=now-G.last<7?++G.combo:(G.combo=1);G.last=now;G.best=Math.max(G.best,c);add(2+Math.min(c-1,3),x,y+.4);if(c>1){fl(X.combo(c),x,y+1.25,'#ff8fd0');sfx.combo(c)}}
function pack(r,auto){r.done=1;auto=auto||G.auto;const l=r.it.slice(),y=r.y,f=r.tie?(r.seaBox?'sea':r.it[0].k=='balloon'?'up':'tie'):FAM[l.find(a=>a).k]||'dance',gold=l.some(a=>a.gold);l.forEach(a=>{a.dead=1;a.fixed=1;if(!sv.toys.includes(a.k))sv.toys.push(a.k)});cheer();
  if(f=='go')sfx.vroom();else if(f=='ball')sfx.boing();else if(f=='stomp'){sfx.stomp();after(.22,()=>shake=.3);rival('hit')}else if(f=='music')sfx.drums();else if(f=='up')sfx.rocket();else if(f=='sea')sfx.splash();else sfx.cheer();
  const x0=l.map(a=>a.p.x),T0=G.n>=11?.55:.72;l.forEach((a,i)=>{a.free=1;a.v.set(0,0,0);const px=r.slots[i].x,py=r.slots[i].y;run(T0,u=>{const s=Math.sin(u*Math.PI);
    if(f=='go'){a.p.set(px+(u<.5?ei(u*2)*5.4:-5.4*(1-eo(u*2-1))),py+Math.abs(Math.sin(u*40))*.05,r.z+.5);a.rz=u<.5?.12:-.05}
    else if(f=='ball'){const q=(u*2.5+i*.16)%1;a.p.set(px,py+Math.sin(q*Math.PI)*1.15,r.z+.6);a.ry=u*9;a.w=q<.1?-2:1}
    else if(f=='stomp'){const q=(u*3)%1;a.p.set(px,py+Math.sin(q*Math.PI)*.35,r.z+.4);a.rz=Math.sin(u*19)*.2}
    else if(f=='up')a.p.set(px,py+ei(u)*3.2,r.z+.8);
    else if(f=='sea'){a.p.set(px,py+Math.abs(Math.sin(u*9+i))*.5,r.z+.3);a.rz=Math.sin(u*14+i)*.3}
    else if(f=='tie'){a.p.set(px,py+s*.7,r.z+.6);a.ry=u*6.3}
    else{a.p.set(px,py+Math.abs(Math.sin(u*9.4))*.5,r.z+.5);a.rz=Math.sin(u*18.8)*.28;a.ry=Math.sin(u*9.4)*.5}})});
  if(f=='ball'&&C.m=='run'&&C.y-y<2.2)after(.3,()=>{C.hop=.45;C.v=5;sfx.meow();after(1,()=>C.v=2.5,1)});
  if(f=='up'&&r.it[0].k=='balloon'&&cat.visible)liftCat();if(f=='sea'){for(let i=0;i<5;i++)after(i*.08,()=>burst(-2+i,y+.9,10,{c:i%2?0x8fe3ff:0xffffff,v:8,up:6}));flash('#49b6ff',.35);rival('hit')}
  if(G.sp||G.n==5){const ec=G.n==5||r.edge?'#'+new T.Color(COL[r.g]||0xffffff).getHexString():'#fff';flash(ec,.42);for(let i=0;i<3;i++)after(i*.16,()=>{sfx.fire();burst(rnd(-2.4,2.4),rnd(2,4.6),16,{c:COL[r.g],v:8,up:0,z:-1})})}
  after(T0,()=>{const gf=toy('gift',pick([0xff6fae,0x2f8dff,0x36c98b,0x9b6bff,0xff8b3d]));const yy=y+(f=='up'?.9:0);stage.add(gf);gf.position.set(r.x,yy,.8);sfx.pack(G.combo);burst(r.x,yy+.6,18,{});burst(r.x,yy+.6,12,{k:1});run(.16,u=>l.forEach((a,i)=>{a.p.x+=(r.x-a.p.x)*.4;a.ts=.1}),()=>l.forEach(rm));
    gain(r,r.x,yy+.5,auto);if(G.n==8)throwAt(r.g,r.x,yy);if(gold)after(.25,()=>{add(3,r.x+1,yy+1);burst(r.x,yy+.6,20)});
    run(.28,u=>gf.scale.setScalar(Math.max(.01,1.25*eb(u))),()=>after(.1,()=>{const big=G.n==15,tx=big?-2.45+G.line++*.98:3.6,ty=big?3.8:5.2,ts=big?.62:.2;run(.42,u=>{const e=ei(u);gf.position.set(r.x+(tx-r.x)*e,yy+(ty-yy)*e+Math.sin(u*Math.PI)*.8,.8-(big?.9*u:0));gf.scale.setScalar(1.25+(ts-1.25)*e);gf.rotation.z=big?0:-u*5},()=>{if(!big)stage.remove(gf);else sfx.put()})}));
    if(r.seaBox&&r.box)run(.3,u=>r.box.scale.setScalar(1-u*.99),()=>stage.remove(r.box));
    if(G.sp&&!G.sp.ph){after(.3,()=>spinFlip(l[0][G.sp.col0?'cc':'ck']));return}
    if(r.next){const q=r.next;r.next=null;after(.18,()=>{r.it=[null,null,null];r.slots.forEach(s=>s.q.visible=true);r.done=0;q.p.y=r.y+.4;place(q,r,0,1);r.g=q.g});return}
    fin()})}
/* 살아난 인형이 상대 가게로 던진다 */
function throwAt(g,x,y){const o=[...$('top').children].slice(1),a=appX();o.forEach((e,i)=>after(i*.1,()=>{const b=e.getBoundingClientRect(),[tx,ty]=toW(b.left+b.width/2,b.top+b.height/2,2);const t=g=='fire'?mesh([S(.22,0x5fd0ff,[0,0,0]),part(new T.ConeGeometry(.16,.3,12),0x5fd0ff,[0,.24,0])]):g=='cook'?mesh([Cy(.34,.34,.1,0xf5b555,[0,0,0]),Cy(.27,.27,.12,0xb5682e,[0,0,0]),B(.13,.06,.13,0xffe46b,[0,.08,0],0,.02)]):toy('soccer');scene.add(t);t.scale.setScalar(.85);sfx.swish();
  run(.42,u=>{t.position.set(x+(tx-x)*u,y+.7+(ty-y-.7)*u+Math.sin(u*Math.PI)*.8,1.5+u*.5);t.rotation.z=u*9;if(g=='cook')t.rotation.x=u*12},()=>{scene.remove(t);burst(tx,ty,9,g=='fire'?{c:0x5fd0ff}:{k:1});e.classList.add('hit');setTimeout(()=>e.classList.remove('hit'),260);g=='fire'?sfx.splash():sfx.boing()},1)}))}
function liftCat(){const bl=toy('balloon');bl.position.set(0,1.1,0);cat.add(bl);C.m='fly';sfx.meow();const y=C.y;run(1.6,u=>{C.y=y+ei(u)*4;cat.rotation.z=Math.sin(u*12)*.3},()=>{cat.rotation.z=0;cat.remove(bl);C.y=y;C.m='hide';C.t=0;C.next=3},1)}
function climb(r){r.done=1;const l=r.it.slice();sfx.cheer();l.forEach((a,i)=>after(i*.1,()=>{jolt(a,14);run(.5,u=>a.rz=Math.sin(u*19)*.2*(1-u))}));l.forEach(a=>a.fixed=1);r.sh.forEach(s=>stage.remove(s));
  const P=[[OP.x,OP.y,OP.s],...l.map((a,i)=>[r.slots[i].x,r.y+[.52,.7,.88,1.06,1.24][i]*1.4,.5]),[1.9,3.1,.6]];let i=0;const o=octo;G.oct=1;
  const nxt=()=>{const a=P[i],b=P[++i];if(!b){r.got=1;const s=r.star;sfx.win();burst(1.9,4,34);flash('#ffd23f',.5);add(G.auto?1:3,1.5,3.6);gain(r,0,2.4,G.auto);run(.35,u=>s.scale.setScalar(1.35*(1+Math.sin(u*Math.PI))*(1-u*.9)),()=>stage.remove(s));const f=[o.position.x,o.position.y];run(.7,u=>{o.position.set(f[0]+(OP.x-f[0])*u,f[1]+(OP.y-f[1])*ei(u)+Math.sin(u*Math.PI)*1,1.2);o.scale.setScalar(.6+(OP.s-.6)*u)},()=>{G.oct=0;hop=.4;fin()});return}
    sfx.ding(i);run(i==1?.34:.22,u=>{o.position.set(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u+Math.sin(u*Math.PI)*.9,1.2);o.scale.setScalar(a[2]+(b[2]-a[2])*u)},()=>{if(l[i-1])jolt(l[i-1],-10);nxt()})};after(.5,nxt)}
function serve(r){r.done=1;const it=r.it[0],t=r.who,a=r.cust;it.fixed=1;it.free=1;if(!sv.toys.includes(it.k))sv.toys.push(it.k);const f=it.p.clone(),b=t.scale.x,tx=t.position.x,ty=t.position.y;sfx.cheer();cheer();
  const at=a=='snowman'?[0,.25*b+.02,.28]:a=='penguin'?[0,.5*b,.7]:a=='puppy'?[0,.55*b,.8]:[.5,.2,.6];
  run(.32,u=>{it.p.set(f.x+(tx+at[0]-f.x)*u,f.y+(ty+at[1]-f.y)*u+Math.sin(u*Math.PI)*.8,f.z+(at[2]+.4-f.z)*u)},()=>{gain(r,tx,1.4,G.auto);burst(tx,ty+b,16);burst(tx,ty+b,10,{k:1});
    if(r.g=='marble'||r.g=='pouch'){const n=r.g=='pouch'?3:1;rm(it);for(let i=0;i<n;i++)after(i*.13,()=>{const m=toy('marble');m.scale.setScalar(.8);stage.add(m);if(C.m=='hide'){catGo('run',{v:1.4});C.x=-2.5*C.d}const c0=[C.x,C.y];sfx.swish();run(.35,u=>m.position.set(tx+(C.x-tx)*u,ty+1+(C.y+.4-ty-1)*u+Math.sin(u*Math.PI)*.8,1),()=>{stage.remove(m);C.hop=.45;C.v=4.5;sfx.ding(4+i);burst(C.x,C.y+.5,8);if(!i){sfx.meow();if(!G.auto)add(1,C.x,C.y+.9)}after(1,()=>C.v=2.5,1)})})}
    else if(a=='penguin'){sfx.boing();run(.3,u=>it.ts=1-u*.98,()=>rm(it))}else{it.to.copy(it.p);it.ts=a=='snowman'?1.02:.7;run(9,()=>{it.p.set(t.position.x+at[0],t.position.y+at[1]+t.body.position.y*b,t.position.z+at[2]+.3)})}
    run(1.1,u=>{t.body.position.y=Math.abs(Math.sin(u*12.6))*.35;t.body.rotation.y=a=='snowman'||r.g=='marble'?u*Math.PI*4:Math.sin(u*25)*.3;t.body.rotation.z=0},()=>{t.body.rotation.y=0;t.body.position.y=0});after(.55,()=>{if(a=='puppy'&&C.m=='hide'){catGo('run',{v:5});sfx.meow()}fin()})})}
function fin(){if(rows.every(r=>r.done)&&!(G.sp&&!G.sp.ph)&&!rows.some(r=>r.next))finish()}

/* ───────── 도와주는 팔 ───────── */
function want(){for(const r of rows){if(r.done||r.busy||r.rib)continue;const i=r.it.findIndex(a=>!a);if(i<0)continue;let g=r.g;
    if(!g&&r.tie){const a=r.it.find(a=>a);g=a?a.g:null}
    const used=new Set(rows.filter(q=>q!=r&&q.tie&&q.it.some(a=>a)).map(q=>q.it.find(a=>a).g));
    for(const it of items){if(it.row||it.fixed||it.held||it.arm||it.dead||it.fk||!it.home)continue;
      if(r.ln){if(!r.it[it.n])return[it,r,it.n]}else if(r.who){if(it.k==r.g)return[it,r,0]}else if(g?it.g==g:(G.n==3||!used.has(it.g)))return[it,r,i]}}return null}
function help(fast){if(G.box){openBox();return true}if(G.fk){const it=G.fk.cur;if(!it||it.out||it.arm)return false;const d=it.k==G.fk.up?1:-1;if(fast){flickGo(d,1);return true}armMove(it,()=>[0,d>0?1.0:-2.4],0,()=>{const k=G.fk.run;flickGo(d,1)});return true}
  const rb=rows.find(r=>r.rib&&r.rib.m&&!r.rib.ok);if(rb){autoTie(rb,fast);return true}
  const w=want();if(!w)return false;const[it,r,i]=w,z=()=>[r.slots[i].x,r.slots[i].y];armMove(it,z,fast,()=>{if(r.it[i]||r.done){home(it);return}place(it,r,i);check(r)});return true}
function autoTie(r,fast){const b=r.rib;if(b.auto)return;b.auto=1;b.one=0;b.sg=-1;const s=b.p;run(fast?.25:1.1,u=>{if(b.ok)return;drawRib(r,s+(1-s)*u);if(!fast){const p=b.h.position;armDraw(p.x,p.y,1.9)}},()=>tied(r,fast))}

/* ───────── 누르고 끌기 ───────── */
let D=null,sel=null;
function near(px,py){let b=null,bd=Math.max(44,innerHeight*.062);for(const it of items){if(it.fixed||it.dead||it.arm||it.ts<.05)continue;const[x,y]=toPx(it.p.x,it.p.y+.5*it.s,it.p.z),d=Math.hypot(x-px,y-py)/(it.s>1?it.s:1);if(d<bd){bd=d;b=it}}return b}
addEventListener('pointerdown',e=>{audioOn();if(e.target.closest('button,#say,.scr>*'))return;if(D)return;const[x,y]=toW(e.clientX,e.clientY);
  if(G.tap){G.tap();return}if(mode=='shop'){shopTap(e.clientX,e.clientY);return}if(!G.on||G.st!='play'&&G.st!='won')return;G.idle=0;
  if(cat.visible&&C.m=='run'){const[a,b]=toPx(C.x,C.y+.5,C.z);if(Math.hypot(a-e.clientX,b-e.clientY)<innerHeight*.06){catTap();return}}
  if(G.bonus){bonusTap(e.clientX,e.clientY);return}if(G.st!='play'||G.auto)return;
  const it=near(e.clientX,e.clientY),rb=rows.find(r=>r.rib);
  if(G.box){D={id:e.pointerId,box:1,x:e.clientX};return}
  if(sel&&!it){const s=sel;sel=null;s.held=0;drop(s,x,y-.45);return}if(sel&&it!=sel){const s=sel;sel=null;s.held=0;if(it&&it.row){drop(s,it.p.x,it.p.y);return}home(s)}
  if(it){D={id:e.pointerId,it,x:e.clientX,y:e.clientY,t:performance.now()};it.held=1;sel=null;sfx.grab();jolt(it,7);if(!it.fk)unrowSoft(it);drag(x,y);return}
  if(rb){D={id:e.pointerId,rb,n:performance.now()};rb.rib.a=null;if(rb.rib.m)ribMove(rb,e.clientX,e.clientY)}});
const unrowSoft=it=>{it.from=it.row?[it.row,it.slot]:null;unrow(it)};
const drag=(x,y)=>{const it=D.it;if(it.fk)it.to.set(cl(x,-1,1)*.3,y-.5,1.4);else it.to.set(x,y-.42,1.7);it.ts=it.base*(G.n==6||G.n==7?1:1.05)};
addEventListener('pointermove',e=>{if(!D||e.pointerId!=D.id)return;G.idle=0;if(D.it){if(D.it.dead){D=null;return}drag(...toW(e.clientX,e.clientY));if(D.it.fk&&Math.abs(e.clientY-D.y)>innerHeight*.12)rel(e)}else if(D.rb)ribMove(D.rb,e.clientX,e.clientY);else if(D.box&&Math.abs(e.clientX-D.x)>40){D=null;openBox()}});
function rel(e){if(!D||e.pointerId!=D.id)return;const d=D;D=null;if(d.box){openBox();return}if(d.rb){if(d.rb.rib&&d.rb.rib.m&&performance.now()-d.n<220&&!d.rb.rib.ok){const b=d.rb.rib;b.sg=b.sg||-1;b.acc=(b.acc||0)+1.5;drawRib(d.rb,b.acc/(Math.PI*2)*1.12);sfx.ribbon(b.p);if(b.p>=1)tied(d.rb)}return}
  const it=d.it;it.held=0;if(it.dead||!it.t.parent)return;if(it.fk){const dy=d.y-e.clientY;if(Math.abs(dy)>innerHeight*.04)flickGo(dy>0?1:-1);else it.to.set(0,-.95,1);return}
  if(G.st!='play'||G.auto){home(it);return}const mv=Math.hypot(e.clientX-d.x,e.clientY-d.y);if(mv<12&&performance.now()-d.t<350){if(it.from){home(it);return}sel=it;it.held=1;put(it,it.home[0],it.home[1]+.25,1.6,it.home[3]);return}const[x,y]=toW(e.clientX,e.clientY);drop(it,x,y-.45)}
addEventListener('pointerup',rel);addEventListener('pointercancel',e=>{if(D&&D.it&&!D.it.fk){D.it.held=0;home(D.it)}D=null});
addEventListener('contextmenu',e=>e.preventDefault());

/* ───────── 한 판 ───────── */
const G={on:false,n:0,st:'',sr:R},P=[];let me=null,mode='title';
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function say(k){voice(k);G.sk=k;const e=$('say');e.querySelector('p').textContent=LINES[k][lang=='ko'?0:1];e.classList.remove('on');e.offsetWidth;e.classList.add('on')}
$('say').onclick=()=>{audioOn();if(G.sk)say(G.sk)};
const hush=()=>{$('say').classList.remove('on')};
function clear(){gen++;jobs=jobs.filter(j=>j.g==-1);stage.clear();items=[];rows=[];arm.q=[];arm.o=null;D=sel=null;[arm.a,arm.b,arm.h].forEach(m=>m.visible=false);Object.assign(G,{fk:null,sp:null,box:null,bonus:null,oct:0,auto:0,tap:null,led:0});$('tapbox').hidden=true;if(C.carry){cat.remove(C.carry);C.carry=null}C.m='hide';C.t=0;cat.visible=false;cat.rotation.z=0}
function begin(seed,spd,ids,myI){clear();mode='game';noSign();show('');$('hud').hidden=false;$('quit').hidden=false;P.length=0;const s0=rng(seed);for(let i=0;i<4;i++)P.push({i,st:0,cl:0,dn:0,ai:!ids||!ids[i],id:ids&&ids[i],q:s0()});G.hb=[0,0,0,0];me=P[myI];me.ai=false;me.me=1;
  Object.assign(G,{on:true,n:0,st:'intro',seed,spd,tool:null,stolen:0,best:0,got:0,last:-99,combo:0,net:!!ids,at:0,ended:false,over:false,sent:0});top0();hud();$('tool').hidden=true;place0();bpm=116;mStep=0;G.sr=R;
  /* 들어가는 장면: 고양이가 와르르 */
  const rs=shelf([1.6,1.6,1.6]);const ks=['bear','car','soccer','robot','duck','drum','ship','tiger','rocket'];const l=ks.map((k,i)=>{const it=mk(k,k);it.p.set((i%3-1)*1.8,rs[i/3|0].y,-.1);it.to.copy(it.p);it.s=.9;it.ts=.9;return it});$('flash').style.cssText='background:#1c1238;opacity:.72;transition:none';
  after(.5,()=>{catGo('run',{v:5,y:3.8});C.x=-4.4*C.d;sfx.meow()});l.forEach((it,i)=>after(.85+i*.09,()=>{it.free=1;const vx=rnd(-3,3);let vy=rnd(3,6);sfx.put();run(1.3,u=>{vy-=.38;it.p.x+=vx*.016;it.p.y+=vy*.016;it.p.z=1+u;it.rz=u*vx*3})}));
  after(1.5,()=>{shake=.35;$('flash').style.transition='opacity .25s';$('flash').style.opacity=0;say('start');cheer()});
  after(lang=='ko'?4.9:4.7,()=>next(1))}
const place0=()=>{octo.position.set(OP.x,OP.y,1.2);octo.scale.setScalar(OP.s);octo.rotation.y=.12};
function next(n){clear();place0();G.n=n;G.sr=rng(G.seed+n*7919);G.v=[4,9,13].includes(n)?+(G.sr()<.5):0;Object.assign(G,{st:'play',t:0,miss:0,idle:0,limit:LIM[n]*SPF[G.spd],ice:0,helped:0,wonT:0,combo:0,last:-99});Object.assign(C,{y:[4,7,9,14].includes(n)?[4,7].includes(n)?4.1:3.3:3.8,z:-.2,taps:0,next:rnd(3,7),v:2.5,s:.82});if([4,7,9,12,14].includes(n)){const w=mesh([B(14,.16,.9,WOOD,[0,0,0],0,.05)]);w.position.set(0,C.y-.09,-.45);stage.add(w)}
  if(![5,6,10,13].includes(n))noSign();if(n==10){noSign();setSign('kind2')}bpm=n<7?118:n<11?130:n<15?142:156;hush();
  P.forEach(p=>{p.ok=0;if(p.ai){const a=rng(G.seed*3+n*131+p.i*17),q=a();p.ft=G.limit*(.36+.5*q);p.g=Math.round([0,8,9,11,7,9,9,7,9,6,9,11,6,14,9,34][n]*(.5+.55*a()));if(!G.net){const d=me.st-p.st;p.g=Math.round(p.g*(d>14?1.35:d>6?1.12:d<-22?.45:d<-8?.7:1))}p.c=a()<.74-G.spd*.02;p.hf=0;p.hit=0}});
  SC[n]();say('s'+n+'o'+(G.v?'v':''));hud();pub();if(n==15)sfx.horn();
  /* 1부는 문어 팔이 먼저 하나를 옮겨 보여 준다. 10번은 상자를 열어야 한다 */
  if(n<=6)after(n==4?1.6:1.3,()=>{if(G.st=='play'&&!D&&!sel)help()})}
function finish(){if(G.st!='play')return;G.st='won';G.wonT=0;sel=null;me.ok=1;me.dn=G.n;const k='s'+G.n;if(!G.miss){me.cl++;say(k+'g');if(G.stolen){G.stolen=0;after(.5,()=>add(2,0,3),1)}const r=P.filter(p=>p!=me&&p.ok).length;after(.35,()=>add(3-r||1,-1.2,-3.4),1);cheer();sfx.ding(6)}
  bpm=Math.max(0,bpm);pub();hud();if([3,6,9,12].includes(G.n))after(.9,()=>giveTool(),1)}
function timeUp(){if(!G.miss){G.miss=1;say('s'+G.n+'b');}if(D&&D.it){D.it.held=0;if(!D.it.fk)home(D.it)}if(sel){sel.held=0;home(sel);sel=null}D=null;G.auto=1;G.autoT=0;
  rows.forEach(r=>{if(!r.done&&!r.rib&&r.g)r.it.forEach(a=>{if(a&&!a.fixed&&a.g!=r.g&&!r.now)home(a)});else if(!r.done&&!r.rib&&r.tie){const f=r.it.find(a=>a);r.it.forEach(a=>{if(a&&f&&a.g!=f.g)home(a)})}})}
function stepGame(dt){if(G.st=='play'){if(G.ice>0)G.ice-=dt;else G.t+=dt;G.idle+=dt;const f=cl(1-G.t/G.limit,0,1);$('bar').firstChild.style.transform='scaleX('+f+')';$('bar').className=G.ice>0?'ice':f<.25?'low':'';if(f<.25&&f>0&&(G.t*2|0)!=G.tk){G.tk=G.t*2|0;sfx.tick()}
    if(G.t>=G.limit&&!G.auto)timeUp();
    if(G.n==9&&G.t>3.2)bubble();
    if(G.auto){G.autoT-=dt;if(G.autoT<=0&&!arm.o&&!arm.q.length){G.autoT=.05;help(1)}}
    else if(!D&&!sel&&!arm.o&&G.idle>(G.n<7?5.5:G.n<11?5:8)&&jobs.length<400){G.idle=G.n<7?1.5:0;help()}
    rows.forEach(r=>{const b=r.rib;if(b&&b.g&&!b.ok&&!D){b.idle+=dt;const a=now*-3.6,q=.5+.5*Math.sin(now*6);b.g.material.opacity=.45+.5*q;if(b.p<.03){b.h.position.set(b.x+Math.cos(a)*b.R,b.y+Math.sin(a)*b.R*.62,1.5)}}});
    const hold=D&&D.it||sel;rows.forEach(r=>r.slots.forEach(s=>s.q.scale.setScalar((r.ss||1)*(hold&&!r.done?1+Math.sin(now*8)*.13:1))))}
  if(G.st=='play'||G.st=='won'){const tt=G.t+(G.st=='won'?G.wonT:0);P.forEach(p=>{if(!p.ai||p.ok)return;if(!p.hf&&tt>p.ft*.55){p.hf=1;p.st+=p.g>>1;hud()}if(tt>p.ft){aiDone(p)}})}
  if(G.st=='won'){G.wonT+=dt;const wait=G.net&&P.some(p=>!p.ai&&!p.gone&&p!=me&&p.dn<G.n)&&G.t+G.wonT<G.limit+5,min=(talkTill-performance.now()>300&&G.wonT<4.5)||G.wonT<2;
    if(!G.bonus&&G.wonT>1.1&&G.n<15&&!G.auto&&!G.oct)bonus();if(!wait&&!min&&!jobs.some(j=>j.tool)&&!G.oct){P.forEach(p=>{if(p.ai&&!p.ok)aiDone(p)});if(G.n<15)next(G.n+1);else opening()}}}
function aiDone(p){p.ok=1;p.dn=G.n;if(!p.hf)p.st+=p.g>>1;p.st+=p.g-(p.g>>1)-(p.hit?2:0);if(p.c){p.cl++;p.st+=G.net?2:cl(3-P.filter(q=>q!=p&&q.ok).length,1,3)}if(!G.net)p.st=Math.max(0,p.st);hud()}
/* 9번 손님의 생각 풍선: 말이 끝날 즈음 그림으로도 떠서, 알아들은 아이는 먼저 출발하고 못 알아들어도 할 수 있다 */
function bubble(){rows.forEach(r=>{if(r.done||r.bb)return;r.bb=1;const g=mesh([S(.62,WH,[0,.6,0],[1.15,1,.4]),S(.13,WH,[-.42,-.1,0],[1,1,.5]),S(.08,WH,[-.55,-.32,0],[1,1,.5])]);const t=toy(r.g);t.scale.setScalar(.72);t.position.set(0,.22,.3);g.add(t);g.position.set(r.x+.75,.95,.3);stage.add(g);run(.3,u=>g.scale.setScalar(Math.max(.01,eb(u))))})}
/* 기다리는 동안 덤 상자 */
function bonus(){const b=toy('gift',0xffc928);b.position.set(0,-.3,1.6);b.scale.setScalar(.01);stage.add(b);G.bonus={b,n:0};run(.3,u=>b.scale.setScalar(Math.max(.01,1.7*eb(u))));run(99,()=>b.rotation.z=Math.sin(now*9)*.08)}
function bonusTap(px,py){const o=G.bonus;if(o.n>=3)return;const[x,y]=toPx(0,.4,1.6);if(Math.hypot(px-x,py-y)>innerHeight*.13)return;o.n++;sfx.ding(o.n*2);burst(0,.6,12);add(1,rnd(-.8,.8),1);jump(o.b);if(o.n==3){sfx.pack(3);burst(0,.5,24,{k:1});run(.2,u=>o.b.scale.setScalar(1.7*(1-u)+.001))}}
const jump=b=>run(.25,u=>{b.body.scale.set(1+Math.sin(u*Math.PI)*.2,1-Math.sin(u*Math.PI)*.25,1)});
/* 도구: 뒤에 있을수록 좋은 것 */
const TOOL={ice:()=>[Cy(.5,.5,.2,0x49b6ff,[0,.55,0],[H,0,0]),Cy(.4,.4,.22,WH,[0,.55,0],[H,0,0]),B(.07,.3,.05,BK,[0,.67,.13],0,.02),B(.24,.07,.05,BK,[.1,.55,.13],0,.02),S(.09,0x49b6ff,[-.3,1.02,0]),S(.09,0x49b6ff,[.3,1.02,0])],dust:()=>[S(.34,0xead9c0,[-.3,.4,0]),S(.42,0xf3e6d2,[0,.58,.05]),S(.32,0xead9c0,[.34,.42,0]),S(.26,0xf3e6d2,[.1,.32,.2])],apron:()=>[B(.7,.62,.14,0xff5470,[0,.4,0],0,.1),B(.44,.4,.14,0xff5470,[0,.82,0],0,.08),To(.2,.04,0xff5470,[0,1.05,0],0,Math.PI),B(.36,.22,.05,WH,[0,.36,.1],0,.05)]};
const ICON={};
const order=()=>P.slice().sort((a,b)=>b.st-a.st||b.cl-a.cl||a.i-b.i);
function giveTool(){if(!G.on||G.n>=15)return;const r=order().indexOf(me),k=pick(r==0?['dust','apron']:r==1?['dust','ice','cat']:['arm','arm','ice','cat']);G.tool=k;const b=$('tool');b.innerHTML='<img alt="" src="'+ICON[k]+'">';b.hidden=false;b.classList.remove('new');b.offsetWidth;b.classList.add('new');sfx.combo(3)}
$('tool').onclick=()=>{const k=G.tool;if(!k||G.st!='play'||G.auto||k=='apron'){if(k=='apron')sfx.ding(1);return}G.idle=0;
  if(k=='ice'){G.ice=5;sfx.ice();flash('#8fe3ff',.45)}else if(k=='arm'){let n=0;const go=()=>{if(n++<3&&G.st=='play'&&help(1)&&!G.fk)after(.48,go)};go();sfx.cheer()}
  else{const t=order().find(p=>p!=me&&!p.gone);if(t.ai){if(G.net){G.hb[t.i]++;t.st--;Net.set({h:G.hb.slice()})}else{t.hit=1;t.st=Math.max(0,t.st-1)}}else{G.at++;Net.set({at:[G.at,t.i,k]})}sfx.swish();const e=$('top').children[t.pos];if(e){e.classList.add('hit');setTimeout(()=>e.classList.remove('hit'),500)}hud()}
  G.tool=null;$('tool').hidden=true};
function hurt(k){if(G.st!='play')return;if(G.tool=='apron'){G.tool=null;$('tool').hidden=true;sfx.ding(3);flash('#ff5470',.3);return}
  if(k=='dust'){$('dust').classList.add('on');noise(.5,800,300,.5);setTimeout(()=>$('dust').classList.remove('on'),2600)}else{catGo('run',{v:5});sfx.meow();const l=items.filter(i=>i.home&&!i.row&&!i.held&&!i.arm&&!i.dead);if(l.length>1){const[a,b]=[l[0],l[l.length-1]];[a.home,b.home]=[b.home,a.home];home(a);home(b);jolt(a,12);jolt(b,12)}}}
const rival=()=>{const o=$('top').children;for(const e of o)if(!e.classList.contains('me')){e.classList.add('hit');setTimeout(()=>e.classList.remove('hit'),350)}};

/* ───────── 화면 위 숫자 ───────── */
function top0(){const o=[me,...P.filter(p=>p!=me)];$('top').innerHTML=o.map((p,i)=>{p.pos=i;return`<div class="${p==me?'me':''}"><img alt="" src="${ICON[FACE[p.i]]}"><b>0</b></div>`}).join('')}
function hud(b){if(!P.length||!G.on)return;P.forEach(p=>{const e=$('top').children[p.pos];if(!e)return;e.lastChild.textContent=p.st;e.classList.toggle('ok',!!(p.ok||p.dn>=G.n&&G.n));e.classList.toggle('gone',!!p.gone)});if(b){const e=$('top').children[0];e.classList.add('hit');setTimeout(()=>e.classList.remove('hit'),110)}}

/* ───────── 문 열기 · 고양이 상자 · 순위 ───────── */
function opening(){clear();noSign();G.st='open';G.n=16;hush();bpm=150;$('hud').hidden=true;place0();me.fin=1;me.dn=15;pub();
  const fr=mesh([B(4.6,.3,.5,0xff5470,[0,4.6,0],0,.1),B(.3,6,.5,0xff5470,[-2.25,1.6,0],0,.1),B(.3,6,.5,0xff5470,[2.25,1.6,0],0,.1)]);fr.position.z=-1.6;stage.add(fr);const lg=new T.Mesh(new T.PlaneGeometry(4.3,6),new T.MeshBasicMaterial({color:0xfff7c9}));lg.position.set(0,1.6,-1.9);stage.add(lg);
  const ds=[-1,1].map(k=>{const p=new T.Group(),d=mesh([B(2.1,5.9,.2,0x2f8dff,[-k*1.05,0,0],0,.08),B(1.3,2,.24,0xcdf3ff,[-k*1.05,1.2,0],0,.08),S(.13,0xffd23f,[-k*1.85,-.4,.2])]);p.add(d);p.position.set(k*2.1,1.6,-1.5);stage.add(p);return p});
  after(.35,()=>{sfx.horn();sfx.bell();run(.7,u=>ds.forEach((d,i)=>d.rotation.y=(i?1:-1)*eo(u)*1.9));flash('#fff7c9',.7);rain(70);cheer()});
  ['rabbit','bear','puppy','duck','elephant','penguin','tiger'].forEach((k,i)=>after(.7+i*.24,()=>{const t=toy(k);stage.add(t);const x=(i%2?1:-1)*rnd(1.2,2.4);sfx.cheer();run(1.9,u=>{const e=eo(u);t.position.set(x*e,-.9-e*.7+Math.abs(Math.sin(u*19))*.5,-1.5+e*2.6);t.scale.setScalar(.7+e*.75);t.body.rotation.z=Math.sin(u*19)*.15;if(u>.8)t.position.x=x+(u-.8)*12*Math.sign(x)},()=>stage.remove(t))}));
  for(let i=0;i<7;i++)after(.5+i*.38,()=>{sfx.fire();burst(rnd(-2.6,2.6),rnd(2,5),22,{k:i%2,v:9,up:0,c:pick(CF)})});after(3.9,catBox)}
function catBox(){clear();place0();G.st='box';const b=toy('gift',0xff6fae);b.position.set(0,-1.35,.9);stage.add(b);run(.4,u=>b.scale.setScalar(Math.max(.01,2.5*eb(u))));run(99,()=>{const q=Math.sin(now*2.6)>-.2;b.rotation.z=q?Math.sin(now*30)*.07:0;b.position.y=-1.35+(q?Math.abs(Math.sin(now*15))*.12:0)});
  const tb=$('tapbox');tb.textContent=X.tap;tb.hidden=false;const left=CHAT.map((_,i)=>i).filter(i=>!sv.cats.includes(i)),h=left.length?left[sv.plays*5%left.length]:R()*CHAT.length|0;G.hat=h;G.tap=()=>{G.tap=null;tb.hidden=true;gen++;jobs=jobs.filter(j=>j.g==-1);stage.remove(b);sfx.pack(5);sfx.meow();burst(0,0,40,{v:9});burst(0,0,40,{k:1,v:10});flash('#fff',.6);shake=.3;
    const bt=mesh([B(2.2,1.3,1.7,0xff6fae,[0,.65,0],0,.1),B(.4,1.34,1.76,0xffe46b,[0,.67,0],0,.05)]);bt.position.set(0,-1.35,.7);stage.add(bt);scene.remove(cat);cat=makeCat(h);scene.add(cat);cat.visible=true;Object.assign(C,{m:'sit',x:-.25,y:-.6,z:.5,d:1,s:1.9,t:0,carry:null});run(.5,u=>C.y=-2+1.5*eb(u));if(!sv.cats.includes(h))sv.cats.push(h);say('end');cheer();after(lang=='ko'?4:3.6,ended)};
  after(7,()=>{if(G.tap)G.tap()})}
function ended(){G.on=false;G.st='end';G.ended=true;hush();bpm=112;const t0=sv.stars;sv.stars+=me.st;sv.plays++;sv.nb=me.st>sv.best;sv.best=Math.max(sv.best,me.st);sv.clean=Math.max(sv.clean,me.cl);save();G.un=GIFT.filter(g=>t0<g[0]&&sv.stars>=g[0]);if(G.net){const b=Net.st.b||[0,0];Net.set({b:[Math.max(b[0],me.st),Math.max(b[1],me.cl)],go:null})}
  Object.assign(C,{y:-2.55,s:1.25,x:0,z:1});stage.clear();const gb=mesh([B(2.3,1.5,1.5,0xff6fae,[0,.75,0],0,.1),B(.42,1.54,1.56,0xffe46b,[0,.77,0],0,.05)]);gb.position.set(-.1,-4.08,1);stage.add(gb);mode='end';show('end');board();const r=order().indexOf(me);r==0?(sfx.win(),rain(60)):sfx.lose()}
const SVGS='<svg viewBox="0 0 24 24"><path d="M12 2l3 6.6 7 .8-5.200 4.800 1.500 7L12 17.600 5.700 21.200l1.500-7L2 9.400l7-.8z" fill="#ffd23f" stroke="#3b1f3f" stroke-width="2" stroke-linejoin="round"/></svg>',SVGB='<svg viewBox="0 0 24 24"><path d="M3 9h18v12H3z" fill="#ff6fae" stroke="#3b1f3f" stroke-width="2" stroke-linejoin="round"/><path d="M12 9v12M3 9l3-5 6 5 6-5 3 5" fill="none" stroke="#3b1f3f" stroke-width="2" stroke-linejoin="round"/></svg>';
function board(){const o=order(),r=o.indexOf(me);$('place').textContent=X.pl(r+1);const u=o[r-1],nm=p=>p.ai||1?X.who[p.i]:'';if(r==0)$('gap').textContent=X.win;else{const d=u.st-me.st+1;$('gap').textContent=d<=1?X.tie(nm(u)):X.gap(X.eul[u.i],d)}
  const mc=Math.max(...P.map(p=>p.cl));$('hdr').innerHTML=`<span>${X.hs}</span><span>${X.hc}</span>`;
  $('list').innerHTML=o.map((p,i)=>`<li class="${p==me?'me':''}"><b>${X.rk(i+1)}</b><img alt="" src="${ICON[FACE[p.i]]}">${p==me?X.me:X.who[p.i]}${p.ai?'':p==me?'':' ★'}<span>${SVGS}${p.st}</span><span>${p.cl==mc?'<svg viewBox="0 0 24 24"><path d="M3 8l5 4 4-8 4 8 5-4-2 12H5z" fill="#ffd23f" stroke="#3b1f3f" stroke-width="2" stroke-linejoin="round"/></svg>':SVGB}${p.cl}</span></li>`).join('');
  const n=GIFT.find(g=>sv.stars<g[0]),pr=$('prog');pr.children[0].textContent=n?X.next:X.all;const lo=n?(GIFT[GIFT.indexOf(n)-1]||[0])[0]:0;pr.querySelector('i').style.width=n?(sv.stars-lo)/(n[0]-lo)*100+'%':'100%';pr.querySelector('img').src=ICON[n&&n[1]=='wall'?'apron':'hat'];
  $('shop2').textContent=X.shop+(G.un&&G.un.length?' ✦':'');$('shop2').classList.toggle('on',!!(G.un&&G.un.length));const fr=G.net&&P.some(p=>!p.ai&&!p.gone&&p!=me&&!p.fin);$('again').disabled=!!fr;$('again').textContent=fr?X.on:X.again}

/* ───────── 내 가게 ───────── */
let shopR=[];
function openShop(from){clear();noSign();mode='shop';G.back=from;show('shop');$('hud').hidden=true;hush();bpm=104;place0();octo.position.set(-2.1,-4.55,1.2);shopR=[];const rs=shelf([1.55,1.55,1.55],{top:4.6});rs.forEach((r,k)=>{slots(r,3,1.8,.95);r.slots.forEach((s,i)=>{const n=k*3+i,o={s,r,n,t:null};shopR.push(o);shopPut(o)})});
  for(let j=0;j<Math.ceil(Math.min(6,sv.cats.length)/3);j++){const pl=mesh([B(4.1,.16,.9,0xffe2b0,[0,0,0],0,.05)]);pl.position.set(1.05,-2.44-j*1.35,1.0);stage.add(pl)}
  sv.cats.slice(-6).forEach((h,i)=>{const c=makeCat(h);c.scale.setScalar(.78);const x=-.35+(i%3)*1.35,y=-2.35-(i/3|0)*1.35;c.position.set(x,y,1.1);stage.add(c);run(9999,()=>{c.b.position.y=Math.abs(Math.sin(now*4+i))*.06;c.tl.rotation.z=Math.sin(now*3+i)*.35;c.hd.rotation.z=Math.sin(now*2+i*2)*.1})});shopUI()}
function shopPut(o){if(o.t)stage.remove(o.t);const k=sv.shelf[o.n];o.t=null;o.s.q.visible=!k;if(k&&KIT[k]){const t=toy(k,k=='ball'?0xffc928:0);t.body.rotation.y=YAW[k]||0;t.position.set(o.s.x,o.s.y,-.1);stage.add(t);o.t=t;run(.3,u=>t.scale.setScalar(Math.max(.01,.95*eb(u))))}}
function shopTap(px,py){for(const o of shopR){const[x,y]=toPx(o.s.x,o.s.y+.55,0);if(Math.hypot(x-px,y-py)<innerHeight*.065){const l=['',...sv.toys],i=l.indexOf(sv.shelf[o.n]||'');sv.shelf[o.n]=l[(i+1+(l.length>1&&!sv.shelf[o.n]?o.n%(l.length-1):0))%l.length]||'';save();shopPut(o);sfx.put();burst(o.s.x,o.s.y+.5,8);return}}}
function shopUI(){const w=owned('wall'),h=owned('hat');$('wall').textContent=`${X.wall} ${sv.wall+1}/${WALL.length}`;$('hat').textContent=`${X.hat} ${sv.hat+1}/${HATS.length}`;$('wall').disabled=w<2;$('hat').disabled=h<2}
const setWall=n=>{wallM.map=wallTex(n);wallM.needsUpdate=true};setWall(sv.wall);
$('wall').onclick=()=>{sv.wall=(sv.wall+1)%owned('wall');setWall(sv.wall);save();shopUI();sfx.flip()};$('hat').onclick=()=>{sv.hat=(sv.hat+1)%owned('hat');octo.hat(sv.hat);save();shopUI();sfx.boing();cheer()};$('bye').onclick=()=>home0();

/* ───────── 첫 화면과 방 ───────── */
const show=id=>{['title','lobby','end','shop'].forEach(i=>$(i).hidden=i!=id);if(id)$('quit').hidden=true};
function home0(){if(Net.on||Net.w||Net.h)Net.close();G.on=false;G.net=false;clear();noSign();mode='title';show('title');$('hud').hidden=$('quit').hidden=true;hush();bpm=104;G.st='';octo.position.set(0,-2.35,1.2);octo.scale.setScalar(1.75);octo.rotation.y=0;
  const ks=['car','bear','soccer','robot','rabbit','rocket'];ks.forEach((k,i)=>{const t=toy(k),a=i/6*Math.PI*2;stage.add(t);run(9999,()=>{const q=a+now*.55;t.position.set(Math.cos(q)*2.5,-.7+Math.sin(q)*1.25,Math.sin(q)*-1.4+.6);t.scale.setScalar(.95-Math.sin(q)*.18);t.body.rotation.set(0,now+i,Math.sin(now*3+i)*.2)})});texts()}
function texts(){X=TX[lang];document.documentElement.lang=lang;$('name').innerHTML=X.name;for(const k of['solo','party','lang','mk','enter','rn','start','back','again','bye'])$(k).textContent=X[k];$('toshop').textContent=$('shop2').textContent=X.shop;$('home').textContent=X.back;$('mute').ariaLabel=X.mute;$('quit').ariaLabel=X.quit;$('say').ariaLabel=X.say;document.title=lang=='ko'?'문어네 가게':'Octo’s Tidy Shop';
  for(const id of['spd','spd2'])$(id).innerHTML=X.spd.map((t,i)=>`<button class="go s${i==sv.spd?' on':''}" data-i="${i}" style="font-size:17px;padding:5px 11px 7px">${t}</button>`).join('');
  $('pad').innerHTML=[1,2,3,4,5,6,7,8,9,'x',0].map(k=>`<button data-k="${k}"${k=='x'?' style="font-size:18px"':''}>${k=='x'?X.del:k}</button>`).join('')}
for(const id of['spd','spd2'])$(id).onclick=e=>{const i=e.target.dataset.i;if(i===undefined)return;audioOn();sv.spd=+i;save();texts();sfx.grab()};
$('lang').onclick=()=>{lang=lang=='ko'?'en':'ko';sv.lang=lang;save();audioOn();loadVoice(lang);texts()};
const solo=()=>{audioOn();begin(R()*1e9|0,sv.spd,null,R()*4|0)};$('solo').onclick=solo;
$('party').onclick=()=>{audioOn();bpm=104;show('lobby');pickUI()};$('toshop').onclick=()=>{audioOn();openShop('title')};$('shop2').onclick=()=>openShop('end');$('back').onclick=$('home').onclick=home0;$('quit').onclick=home0;
$('mute').onclick=()=>{audioOn();muted=!muted;$('mute').classList.toggle('off',muted);master.gain.value=muted?0:1};
let typed='';function pickUI(m=''){$('pick').hidden=false;$('room').hidden=$('start').hidden=$('waitmsg').hidden=$('spd2').hidden=true;typed='';$('code2').textContent='';$('msg').textContent=m}
$('pad').onclick=e=>{const k=e.target.dataset.k;if(k===undefined)return;sfx.grab();typed=k=='x'?typed.slice(0,-1):(typed+k).slice(0,4);$('code2').textContent=typed;if(typed.length==4&&k!='x')join(typed)};
const code4=()=>String(1000+R()*9000|0);$('mk').onclick=()=>join(code4(),1);
async function join(c,mk,n=0){$('msg').textContent=X.load;G.goN=0;G.inRoom=0;try{await Net.open(c,x=>x=='lost'?lost():netUp())}catch(e){Net.close();pickUI(X.bad);return}
  await new Promise(r=>setTimeout(r,Net.room?1800:450));if(Net.full){Net.close();pickUI(X.full);return}const o=Net.peers.filter(p=>p.id!=Net.me).length;if(mk&&o&&n<5){Net.close();return join(code4(),1,n+1)}if(!mk&&!o){Net.close();pickUI(X.none);return}if(Net.sorted().findIndex(p=>p.id==Net.me)>3){Net.close();pickUI(X.full);return}G.inRoom=1;roomUI()}
function lost(){const k=mode=='game'||mode=='end'||mode=='shop';if(k)P.forEach(p=>{if(!p.ai&&p!=me)p.gone=1});G.inRoom=0;if(mode=='end')board();if(!k){home0();show('lobby');pickUI(X.lost)}}
const host=()=>Net.sorted()[0];
function roomUI(){if(!G.inRoom||G.on||mode=='end'||mode=='shop')return;show('lobby');$('pick').hidden=true;$('room').hidden=false;$('code').textContent=Net.code;const l=Net.sorted().slice(0,4),h=host(),mine=h&&h.id==Net.me,busy=l.some(p=>p.s.n>0);
  $('who').innerHTML=[0,1,2,3].map(i=>{const p=l[i];if(!p)return`<div class="no">${X.open}</div>`;const b=Array.isArray(p.s.b)?p.s.b:null;return`<div class="${p.id==Net.me?'me':''}"><img alt="" src="${ICON[FACE[i]]}">${p.id==Net.me?X.me:X.who[i]}${b?`<br><small>${SVGS.replace('<svg','<svg width="14" style="vertical-align:-2px"')}${b[0]|0} ${SVGB.replace('<svg','<svg width="14" style="vertical-align:-2px"')}${b[1]|0}</small>`:''}</div>`}).join('');
  $('start').hidden=$('spd2').hidden=!mine||busy;$('waitmsg').hidden=mine&&!busy;$('waitmsg').textContent=busy?X.busy:X.wait}
$('start').onclick=()=>{const l=Net.sorted().slice(0,4);const go=[Date.now(),R()*1e9|0,sv.spd,...l.map(p=>p.id)];Net.set({go});netGo(go)};
function netGo(go){if(!Array.isArray(go)||go[0]==G.goN||go[0]<(G.goN||0))return;const ids=go.slice(3,7).map(String),i=ids.indexOf(Net.me);G.goN=go[0];if(i<0||!G.inRoom)return;audioOn();Net.set({n:0,st:0,c:0,f:0,at:null,h:null,g:go[0]});begin(go[1]|0,cl(go[2]|0,0,2),ids,i)}
const pub=()=>{if(G.net&&Net.on)Net.set({n:G.st=='play'?G.n-1:Math.min(G.n,15),st:me.st,c:me.cl,f:me.fin?1:0})};
function netUp(){if(G.net&&P.length&&(G.on||mode=='end')){P.forEach(p=>{if(p.ai||p==me)return;const q=Net.peers.find(x=>x.id==p.id);if(!q||q.s.g&&q.s.g>G.goN){p.gone=1;return}if(q.s.g!=G.goN)return;p.st=cl(q.s.st|0,0,999);p.cl=cl(q.s.c|0,0,15);p.dn=cl(q.s.n|0,0,15);p.fin=!!q.s.f;if(Array.isArray(q.s.h)){p.h=p.h||[0,0,0,0];P.forEach(a=>{if(!a.ai)return;const v=cl(q.s.h[a.i]|0,0,99),d=v-p.h[a.i];if(d>0){a.st-=d;p.h[a.i]=v}})}p.ok=p.dn>=G.n;const a=q.s.at;if(Array.isArray(a)&&a[0]!=p.at){p.at=a[0];if(a[1]==me.i)hurt(a[2]=='dust'?'dust':'cat')}});hud();if(mode=='end')board()}
  if(!G.on&&G.inRoom){const h=host();if(h&&h.id!=Net.me&&h.s.go)netGo(h.s.go);else roomUI()}}
$('again').onclick=()=>{audioOn();if(G.net&&Net.on){mode='title';G.on=false;const g=G.net;home1();G.net=g;roomUI()}else solo()};
function home1(){clear();show('lobby');octo.position.set(0,-2.35,1.2);octo.scale.setScalar(1.75);Net.set({n:0,g:0})}

/* ───────── 그림표(순위·도구에 쓰는 얼굴) ───────── */
function icons(){const s=new T.Scene();s.add(new T.HemisphereLight(0xffffff,0xd8c8ff,.64));const d=new T.DirectionalLight(0xffffff,.55);d.position.set(-3,6,8);s.add(d);const c=new T.PerspectiveCamera(22,1,.1,50);const w=document.createElement('canvas');w.width=w.height=112;const g=w.getContext('2d');ren.setPixelRatio(1);ren.setSize(112,112,false);ren.setClearColor(0,0);
  const snap=(k,o,y,z)=>{s.add(o);c.position.set(0,y,z);c.lookAt(0,y,0);ren.render(s,c);g.clearRect(0,0,112,112);g.drawImage(ren.domElement,0,0);ICON[k]=w.toDataURL();s.remove(o)};
  FACE.forEach(k=>snap(k,toy(k),.97,k=='rabbit'?4.2:3.2));for(const k in TOOL)snap(k,mesh(TOOL[k]()),.58,4);const o=makeOcto();o.scale.setScalar(.6);snap('arm',o,.72,5.2);const q=makeCat();snap('cat',q,.6,4.6);snap('hat',mesh(HATS[1]()),.16,3.6);size()}

/* ───────── 매 순간 ───────── */
function step(dt){now+=dt;stepJobs(dt);if(G.on)stepGame(dt);stepItems(dt);stepArm(dt);stepCat(dt);stepOcto(dt);stepP(dt);if(shake>0){shake-=dt;const k=calm?0:shake*.35;cam.position.x=Math.sin(now*71)*k;cam.position.y=Math.cos(now*83)*k}else cam.position.x=cam.position.y=0}
/* 느린 기기에서는 화면을 조금 덜 곱게 그리고 그림자를 두 번에 한 번만 그린다 */
let last=0,slow=0,fr=0;function loop(t){const raw=(t-last)/1000||0,dt=Math.min(.05,raw);last=t;fr++;if(raw<.3)slow=slow*.98+raw*.02;if(slow>.028&&fr>150&&PR>1){PR=PR>1.5?1.5:1;fr=0;slow=0;size()}if(PR==1){ren.shadowMap.autoUpdate=false;ren.shadowMap.needsUpdate=fr%2==0}if(!window.HOLD){step(dt);ren.render(scene,cam)}requestAnimationFrame(loop)}
setInterval(beat,60);document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume()});
try{lang=window.ONLY||(location.hash=='#en'?'en':location.hash=='#ko'?'ko':sv.lang||'ko')}catch(e){}
$('lang').hidden=!!window.ONLY;icons();home0();$('solo').disabled=false;loadVoice(lang);requestAnimationFrame(loop);
