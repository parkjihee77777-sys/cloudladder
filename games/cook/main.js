// 딱 맞게! 하루: 주방장에게 요리를 배우고 -> 레시피 카드를 받고 -> 카드를 읽으며 손님에게 만들어 판다. 꾹 누르고 있다가 딱 맞을 때 뗀다. 시간제한 없음
const LG=window.EDITION=='en'?1:0,W=390,H=700,$=id=>document.getElementById(id),cv=$('c'),CT=308; // CT: 조리대 윗선
view.mat=1;ANI.push(['#a99bd0','hip','#c9bfe6']);
const pick=a=>a[Math.random()*a.length|0],clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),ease=x=>1-Math.pow(1-clamp(x,0,1),3);
let sc=1,ox=0,oy=0,S={mode:'home',t:0,st:[],coins:[],out:[]},hold=null,last=0;const G=window.G={get S(){return S},err:null};onerror=m=>{G.err=m};
// ---------- 하루 ----------
// tag 가 있는 단계는 만드는 동안 말하지 않고, 완성된 요리(k:'dish')가 웃기게 나온다. 나머지는 바로 봐 준다
// c: 요리마다 만든 횟수, q: 카드를 덮겠다고 알려 준 요리
// 배운 날에는 카드를 보며 만든다. NEED번 만든 요리는 그다음 날부터 카드를 덮고 외워서 만든다. 덮인 카드를 누르면 잠깐 보인다
const SAVE={d:0,m:0,c:{},q:{}},NEED=5,covered=n=>SAVE.c[n]>=NEED&&SAVE.d>DISH.indexOf(n);try{Object.assign(SAVE,JSON.parse(localStorage.getItem('jr1')||'{}'))}catch(e){}
// 익숙한 요리는 장사한 날이 늘 때마다 재료가 조금씩 빨리 나온다. 네 번까지만 (n: 장사를 마친 횟수)
const fast=o=>o.rec&&covered(o.rec)?1+.12*clamp(Math.max(SAVE.n||0,SAVE.d)-DISH.indexOf(o.rec),0,4):1;
const keepSave=()=>{try{localStorage.setItem('jr1',JSON.stringify(SAVE))}catch(e){}},DISH=['milk','coco','pan'];
const ING=o=>o&&(o.k=='cup'||o.k=='scale'),KEY=o=>o.k=='cup'?o.liq:o.kind;
// bat: 배틀이면 배운 날들의 손님 가운데 아무나 한 명
function day(rd,bat){const side=()=>Math.random()<.5,cup=(liq,n,x={})=>({k:'cup',liq,n,cup:3,lo:'xLo'+n,hi:'xHi'+n,...x}),sca=(kind,n,x={})=>({k:'scale',kind,n,side:side(),lo:'yLo'+n,hi:'yHi'+n,no:kind=='pow'?'wP':'wC',...x}),
 // 요리 하나를 만드는 단계들. T: 배우는 중이면 주방장이 불러 준다
 make={milk:T=>{const q=side();return[cup('juice',1,{two:q,no:'wJ',row:0,ask:T&&'jA1'}),cup('milk',5,{two:q,keep:1,layer:1,no:'wM',row:1,ask:T&&'jB5',...T?{}:{hiD:'jHi5',loD:'jLo5',tag:'J'}}),...T?[cup('milk',5,{keep:1,pre:1,two:q,no:'wM',hiD:'jHi5',loD:'jLo5',tag:'J',ask:'jC5'})]:[],{k:'dish',name:'milk',parts:[-1],yes:T&&'jYes'}]},
  coco:(T,pw=10,ch=30)=>{const q=side(),P={side:q,hiD:'kPhi'+pw,loD:'kPlo'+pw,tag:'P',row:1};return[cup('milk',3,{hiD:'kMhi3',loD:'kMlo3',tag:'M',row:0,ask:T&&'kM3'}),sca('pow',pw,T?{side:q,ask:'kP10'}:P),...T?[sca('pow',pw,{...P,keep:1,pre:1,ask:'kS10'})]:[],sca('chk',ch,{hiD:'gHi'+ch,loD:'gLo'+ch,tag:'C',row:2,ask:T&&'kC'+ch}),{k:'dish',name:'coco',ask:T&&'boil',parts:T?[-4,-2,-1]:[-3,-2,-1],yes:T&&'kYes'}]},
  pan:(T,cut=4)=>[sca('pow',60,{sk:'flour',hiD:'fPhi60',loD:'fPlo60',tag:'P',row:0,ask:T&&'fA2'}),cup('milk',2,{sk:'flour',hiD:'fWhi2',loD:'fWlo2',tag:'W',row:1}),sca('chk',20,{sk:'flour',hiD:'gHi20',loD:'gLo20',tag:'C',row:2,ask:T&&'fC20'}),{k:'dish',name:'pan',ask:T&&'fry',parts:[-3,-2,-1],yes:T&&'fYes'},{k:'pie',sk:'pj',n:cut,ask:T&&'fCut',no:'fBig'}],
  big:()=>{const q=side(),x={cup:1,two:q};return[cup('juice',1,{...x,ask:'lJ',lo:'vLo1',hi:'vHi1',no:'wJ'}),cup('milk',5,{...x,keep:1,layer:1,ask:'lM',lo:'vLo5',hi:'vHi5',no:'wM'}),{k:'dish',name:'milk',big:1,parts:[]}]}},
 // 손님 한 명: 주문, 요리들, 받을 돈
 sell=(ord,who,list,pay,ask,x={})=>{const a=list.flatMap(([n,...v])=>{const pm=n=='coco'||n=='pan'?['milk','pow','chk'].sort(()=>Math.random()-.5):0;return make[n](0,...v).map(o=>({...o,rec:n=='big'?null:n,...ING(o)?{pm,bell:n!='big'||!!o.layer}:{}}))});a[0].intro=[ord];if(x.x2){const d=a.find(o=>o.k=='dish');d.x2=1;const c=d.name=='coco'?2:'';d.mk=a.indexOf(d);Object.assign(a[0],{alt:1,cup:4,ask:'dbl'+c,more:'more'+c});if(!c)a[1].cup=4}a.push({k:'pay',n:pay,intro:['how_'+who],ask,yes:'bye_'+who});return a.map(o=>({...o,who,ord}))},
 D=DISH[rd-1],L=make[D](1);L[0].intro=['d'+rd,'p'+rd];L[0].show=D;L.push({k:'card',name:D,ask:'card'});
 const QS=[[['o11','frog',[['milk']],200,'c200'],['o12','bunny',[['milk']],400,'c2x',{x2:1}],['o13','hippo',[['big']],800,'c4x']],
  [['o21','cat',[['coco']],300,'c300'],['o22','bear',[['coco',10,40]],300,'c300'],['o23','fox',[['milk'],['coco']],500,'c23'],['o24','bunny',[['coco']],600,'c3x',{x2:1}]],
  [['o31','bunny',[['pan',2]],400,'c400'],['o32','fox',[['coco',5]],300,'c300'],['o33','elephant',[['pan',4],['milk']],600,'c42'],['o34','hippo',[['big']],800,'c4x']]],Q=QS[rd-1];
 if(bat)return sell(...pick(QS.slice(0,bat).flat()));
 return[...L.map(o=>({...o,who:'chef'})),...Q.flatMap((q,i)=>sell(...q).map(o=>({...o,q:i}))),{who:'chef',k:'sum',ask:'sum'+rd}]}
function start(rd=1){audioOn();S={mode:'play',t:0,i:-1,day:rd,ord:day(rd),st:[],rec:{},redo:null,cut:0,money:0,out:[],hat:0};S.line=S.ord.filter((o,i,a)=>o.q!=null&&(!i||a[i-1].q!==o.q)).map(o=>o.who);PT.length=0;$('go').hidden=$('bat').hidden=true;load(0)}
function load(i,redo){const q0=S.ord[i];if(!redo&&q0&&q0.row===0){S.slip=0;if(covered(q0.rec))S.memo=1}
 const was=S.o;S.i=i;if(S.bat&&i)more();if(i>=S.ord.length)return finish();const o=S.o=S.ord[i],p=S.rec[i-1],same=was&&was.who==o.who;hold=null;S.pour0=0;
 Object.assign(S,{lv:0,base:0,bl:null,got:[],cuts:[0],sw:0,wl:0,coins:[],tk:0,act:null,mood:'wait',late:0,help:0,hint:0,fixes:0,res:null,k:0,needle:0,err:null,shown:0,then:null});
 if(redo){const r=S.rec[i];S.lv=r.lv;S.base=r.base;S.bl=r.bl;S.got=r.got.map(q=>({...q}));S.needle=weight();S.fixes=1;S.res=0;S.ph='play';S.pt=0;S.slide=0;S.lv0=0;return}
 if(o.keep&&p){S.lv=p.lv;S.got=p.got.map(q=>({...q}));S.needle=weight();if(o.layer){S.base=p.lv;S.bl=S.ord[i-1].liq}else{S.base=p.base;S.bl=p.bl}}S.lv0=S.lv;S.slide=o.keep?1:same?.3:0;
 if(!same){S.peeked=S.tip=0;S.memo=o.row===0&&covered(o.rec)?1:0;S.ph='in';S.pt=0;S.black=0;S.milk=0;S.say=null;S.out=[];snd('hop')}else if(o.intro)talk();else enter()}
function talk(){if(S.o.ord)return ask(S.o.intro[0]);S.ph='talk';S.pt=0;S.tk=0;tell(S.o.intro[0]);if(!S.o.ord)snd('bell')}
function enter(){const o=S.o;S.pt=0;if(o.k=='card'||o.k=='sum'||o.k=='cover'||o.k=='ready'){S.ph='show';S.mood='happy';tell(o.ask);snd(o.k=='sum'?'end':'perfect');if(o.k!='sum')burst('star',195,430,18,420,{r:5});else{SAVE.m+=S.money;SAVE.n=Math.max(SAVE.n||0,SAVE.d)+1;SAVE.d=Math.max(SAVE.d,S.day);keepSave()}}else if(o.k=='dish'){if(o.ord){S.say=o.ord;S.sayT=9}S.ph='dish';if(o.ask)tell(o.ask);if(!o.ord)snd({milk:'mix',coco:'boil',pan:'fry'}[o.name])}else if(o.pre){S.ph='oops';S.mood='happy';S.p0=S.lv;tell(o.ask);snd(o.k=='cup'?'spill':'scoop')}else ask()}
// ---------- 팀 배틀 ----------
// 정해진 시간 동안 두 팀이 번 돈을 겨룬다. 팀이 함께 번 돈만 보여 주고, 누가 얼마를 벌었는지와 누가 카드를 봤는지는 어디에도 보이지 않는다
// 팀 친구와 상대 팀은 컴퓨터다. 모두 같은 빠르기로 번다
const BAT=120;
function battle(){audioOn();S={mode:'play',t:0,i:-1,day:clamp(SAVE.d,1,3),bat:1,left:BAT,on:0,us:0,them:0,mates:[],ord:[{who:'chef',k:'ready',ask:'ready'}],st:[],rec:{},redo:null,cut:0,money:0,out:[],hat:0,line:[]};for(let i=0;i<5;i++)S.mates.push({us:i<2,w:8+Math.random()*12});PT.length=0;$('go').hidden=$('bat').hidden=true;more();load(0)}
function more(){while(S.line.length<(S.ord[S.i]&&S.ord[S.i].q||0)+4){let a;do a=day(1,S.day);while(a[0].who==S.line.at(-1));S.ord.push(...a.map(o=>({...o,q:S.line.length})));S.line.push(a[0].who)}}
function earn(v,us=1){S[us?'us':'them']+=v;S[us?'pu':'pt2']=.4}
function clock(dt){for(const k of['pu','pt2'])if(S[k]>0)S[k]-=dt;if(!S.on||S.mode!='play')return;const a=Math.ceil(S.left);S.left-=dt;if(S.left<=10&&Math.ceil(S.left)!=a)snd('tick',.5);for(const m of S.mates)if((m.w-=dt)<=0){m.w=14+Math.random()*14;earn(pick([200,300,300,400,400,500]),m.us)}if(S.left<=0){up();const k=S.us>S.them?'win':S.us<S.them?'lose':'even';S.res=null;finish();tell(k);snd(k=='lose'?'good':'end')}}
// first: 손님 말. 말하는 동안에도 바로 만들 수 있고, 주방장 말은 그다음에 나온다
function ask(first){const o=S.o;S.ph='play';S.pt=0;S.mood='wait';if(o.k=='pay')S.coins=[500,100,100,100,100,100,100].map((v,i)=>({v,on:0,x:GX,y:250,i}));let l=o.pre?null:o.ask;if(!l&&o.row===0&&covered(o.rec)&&!S.mem)l='mem';
 if(first){tell(first);S.then=l}else if(l)tell(l);else if(o.ord){S.say=o.ord;S.sayT=9}}
function tell(k){if(k=='mem')S.mem=1;if(!LINES[k])throw Error('대사 없음 '+k);S.say=k;S.sayT=0;S.dur=LINES[k][1].length*.17+.6;const at0=S;voice(k).then(d=>{if(d&&S==at0&&S.say==k)S.dur=d+.1})}
function finish(){S.mode='end';S.ph='end';S.pt=0;S.o=null;if(S.day==3&&!S.bat)for(let i=0;i<40;i++)setTimeout(()=>pt('star',Math.random()*W,-10,Math.random()*60-30,60,2.4,{g:120,r:5,c:pick(['#ffe04a','#ff8fb0','#7ad0ff','#9be36b'])}),i*70);if(S.bat&&S.us>=S.them)for(let i=0;i<40;i++)setTimeout(()=>pt('star',Math.random()*W,-10,Math.random()*60-30,60,2.4,{g:120,r:5,c:pick(['#ffe04a','#ff8fb0','#7ad0ff','#9be36b'])}),i*50);const me=S;setTimeout(()=>{if(S==me){$('go').hidden=false;$('bat').hidden=SAVE.d<1}},1500)}
const nextDay=()=>S.mode=='end'&&!S.bat?S.day%3+1:SAVE.d%3+1;
const sumOf=()=>S.coins.reduce((a,c)=>a+(c.on?c.v:0),0),spot=c=>c.on?[40+c.i*27,612]:c.i?[95+((c.i-1)%3)*68+34,414+((c.i-1)/3|0)*56]:[66,442];
// ---------- 조작 ----------
const src=()=>{const o=S.o;if(o.pm)return[...o.pm,'ladle','bell'].map((k,i)=>({k,x:[40,115,190,264,343][i],s:.82}));if(o.bell)return[o.two?'milk':'juice','ladle',o.two?'juice':'milk','bell'].map((k,i)=>({k,x:[48,145,240,338][i],s:.95}));if(o.k=='cup')return o.two===undefined?[{k:'ladle',x:80},{k:o.liq,x:310}]:[{k:o.two?'milk':'juice',x:72},{k:'ladle',x:195},{k:o.two?'juice':'milk',x:318}];if(o.k=='scale')return[{k:o.side?'pow':'chk',x:72},{k:'ladle',x:195},{k:o.side?'chk':'pow',x:318}];return o.k=='pie'?[{k:'knife',x:195}]:[]};
const P=e=>({x:(e.clientX-ox)/sc,y:(e.clientY-oy)/sc}),DX=[75,195,315];
cv.addEventListener('pointerdown',e=>{audioOn();const p=P(e);if(S.mode=='home'){const i=DX.findIndex(x=>Math.abs(x-p.x)<56);if(i>=0&&p.y>430&&p.y<555){snd('up');start(i+1)}return}
 // 말이나 장면이 길면 눌러서 넘긴다
 if(S.mode=='play'){if((S.ph=='talk'||S.ph=='show')&&S.pt>.3)S.pt=99;else if(S.ph=='dish'&&S.shown&&S.pt-S.t1>.3)S.t1=-99;else if(S.ph=='yes'&&S.o.k=='pay'&&S.told&&S.pt>1.5)S.pt=99}
 if(S.mode!='play'||hold||S.ph!='play')return;if(p.x<148&&p.y>140&&p.y<304&&S.o.rec&&covered(S.o.rec)){S.peek=3;S.slip=S.peeked=1;snd('up');return}if(p.y<CT){tell(S.fixes?S.say:S.o.k!='pay'&&S.o.ord&&!S.o.ask?S.o.ord:S.o.ask||S.say);S.hint=2.8;S.hop=.3;return}
 if(S.o.k=='pay'){if(p.x>250&&p.y>525&&p.y<645){if(sumOf()){S.press=.18;judge()}return}const c=S.coins.map(c=>({c,d:Math.hypot(c.x-p.x,c.y-p.y)})).sort((u,v)=>u.d-v.d)[0];if(c.d<34){c.c.on=!c.c.on;snd('coin',c.c.on)}return}
 const a=src(),q=S.o.k=='pie'?a[0]:a.map(s=>({...s,d:Math.hypot(s.x-p.x,(615-p.y)*.7)})).sort((u,v)=>u.d-v.d)[0];if(q.d>92)return;if(S.o.k=='pie'&&S.cuts.length>=S.o.n)return;if(q.k=='bell')return ring();if(S.o.pm){if(q.k!='ladle'&&q.k!=KEY(S.o)){const[a,b]=dishOf();let j=a;while(j<b&&KEY(S.ord[j])!=q.k)j++;go(j)}}else if(quick(q.k))return;hold={k:q.k,id:e.pointerId,t:0,tk:0};S.help=-4;S.late=0;S.hint=0;snd('up');try{cv.setPointerCapture(e.pointerId)}catch(_){}});
const up=e=>{if(!hold||e&&hold.id!==e.pointerId)return;const h=hold;hold=null;S.pt=0;S.late=S.o&&S.o.bell&&!S.wl?0:.001;if(S.ph!='play')return;if(S.o.bell&&!S.belled&&!S.wl){const[a,b]=dishOf();let n=0;for(let j=a;j<b;j++)if(j==S.i||S.rec[j])n++;if(n==b-a&&!S.then){S.belled=1;S.then='bell'}}
 if(h.k=='knife'){if(S.sw-S.cuts.at(-1)<8){S.sw=S.cuts.at(-1);S.late=0;return}S.cuts.push(S.sw);S.cut=.3;snd('cut');const a=(S.sw-90)/57.3;for(let i=0;i<9;i++){const r=20+i*9;pt('c',PX+Math.cos(a)*r,PY+Math.sin(a)*r,Math.random()*120-60,-90-Math.random()*90,.5,{r:3,c:'#f0b45a',o:1})}if(S.cuts.length<S.o.n){S.late=0;if(S.sw-S.cuts.at(-2)>360/S.o.n+11)judge()}}}; // 너무 크게 잘랐으면 더 자를 자리가 없으니 바로 알려 준다
for(const k of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(k,up);
addEventListener('blur',()=>up());document.addEventListener('visibilitychange',()=>{if(document.hidden){up();hush()}});
$('go').onclick=()=>start(nextDay());$('bat').onclick=battle;$('bat').hidden=SAVE.d<1;$('bt').textContent=LG?'Battle':'배틀';$('mute').onclick=()=>{setMute(!muted);$('mute').classList.toggle('off',muted);if(muted)hush()};
// ---------- 컵, 저울, 파이의 자리 ----------
const PX=195,PY=438,PR=98,CUP=[{n:5,h:36,w:54,t:64},{n:6,h:33,w:68,t:82,ml:200},0,{n:6,h:31,w:50,t:60},{n:11,h:16.5,w:64,t:80,major:2,sp:1.9,tol:1.8}],CB=540; // 컵 바닥
const TOL=()=>S.o.k=='cup'&&cupOf().tol||1;
const cupOf=()=>CUP[S.o.cup],rimY=c=>CB-c.h*(c.n+.55);
// 덩어리는 통째로, 가루는 알갱이로 날아간다
const fly=(k,x,y,vx,vy,l)=>{if(k=='chk')pt('item',x,y,vx,vy,l,{it:k,r:16});else for(let i=0;i<3;i++)pt('c',x+Math.random()*12-6,y,vx*(.7+Math.random()*.6),vy*(.7+Math.random()*.6),l,{r:3,c:POW[skin()][0],o:1})};
const weight=()=>S.got.reduce((s,q)=>s+q.g,0),topLiq=()=>LIQ[S.wl&&S.o.keep?S.wl:S.wl||S.o.liq];
function run(dt){const h=hold,o=S.o;h.t+=dt;h.tk-=dt;const ramp=Math.min(1,.45+h.t*.9)*(h.k=='ladle'||h.k=='knife'?1:fast(o));
 if(LIQ[h.k]){const c=cupOf(),col=LIQ[h.k][0];if(h.k!=o.liq)S.wl=h.k;S.lv+=dt*1.05*ramp*(c.sp||1);if(S.lv>c.n+.5){S.lv=c.n+.5;if(!(S.sp>0)){S.sp=.35;snd('spill')}for(const s of[-1,1])pt('c',PX+s*c.t,rimY(c)+4,s*(60+Math.random()*60),-40,.6,{r:6,c:col,o:1})}if(h.tk<=0){h.tk=.075;snd('pour',S.lv/c.n);pt('c',PX+Math.random()*16-8,CB-S.lv*c.h,Math.random()*90-45,-90-Math.random()*60,.3,{r:3,c:col,o:1})}}
 else if(h.k=='ladle'){if(o.k=='cup'){if(S.lv>0){S.lv=Math.max(0,S.lv-dt*.62*ramp*(cupOf().sp||1));S.base=Math.min(S.base,S.lv);if(h.tk<=0){h.tk=.3;snd('scoop');pt('c',PX+60,CB-S.lv*cupOf().h-20,120,-120,.5,{r:6,c:topLiq()[0],o:1})}}}
  else if(h.tk<=0&&S.got.length){const q=S.got.at(-1);h.tk=q.k=='pow'?.085:.5;S.got.pop();q.k=='pow'?snd('grain'):snd('scoop');fly(q.k,PX+24,378,140,-160,.6)}}
 else if(h.k=='pow'||h.k=='chk'){if(h.tk<=0&&weight()<78){if(h.k=='pow'){h.tk=.075/ramp;S.got.push({k:'pow',g:1});snd('grain')}else{h.tk=.5/fast(o);S.got.push({k:'chk',g:10,y:-90});snd('chunk')}S.bump=.15}}
 else if(h.k=='knife'){S.sw=Math.min(352,S.sw+dt*62*ramp);const k=S.sw/9|0;if(k!=h.q){h.q=k;snd('tick',S.sw/360)}}}
// 두 컵 주문: 딸기청을 두 배로 부었으면 두 컵을 한꺼번에, 아니면 한 컵씩 두 번 만든다
function aim(i=S.i,lv=S.lv){const o=S.ord[i];if(!o.alt||S.redo!=null)return;const b=o.b||(o.b=o.n),m=lv>b*1.5?2:1,at=(q,n,lo,hi)=>Object.assign(q,{n,loD:lo+n,hiD:hi+n}),A=S.ord;
 if(o.rec=='milk'){o.n=b*m;o.lo='xLo'+o.n;o.hi='xHi'+o.n;at(A[i+1],5*m,'jLo','jHi')}else{at(o,b*m,'kMlo','kMhi');at(A[i+1],10*m,'kPlo','kPhi');at(A[i+2],30*m,'gLo','gHi')}
 A.slice(i).find(q=>q.k=='dish').x2=m>1}
// 기다리지 않고 바로 다음 재료를 집어도 된다. 지금 재료를 그 자리에서 보고, 괜찮으면 다음 단계로 이어서 붓는다
function quick(k){const o=S.o,cup=o.k=='cup',me=cup?o.liq:o.kind;if(!cup&&o.k!='scale'||k=='ladle'||k==me)return false;
 if(cup?S.wl||S.lv<=S.lv0+.05:!S.got.length||S.got.some(q=>q.k!=o.kind))return false;
 aim();const d=cup?S.lv-o.n:weight()-o.n,a=Math.abs(d)/TOL(),r=a<=(cup?.11:1)?2:a<=(cup?.27:3)?1:0,n=S.ord[S.i+1];
 if(n&&S.redo==null&&!n.pre&&n.k==o.k&&(cup?n.liq:n.kind)==k&&(r||o.tag)){S.res=r;S.diff=d;keep();if(r){S.st.push(r);snd('good')}S.late=0;load(S.i+1);return S.ph!='play'}
 S.late=0;judge();return true}
// 한 요리의 재료 단계들 [처음, 완성 단계)
function dishOf(){let a=S.i,b=S.i;while(ING(S.ord[a-1]))a--;while(ING(S.ord[b]))b++;return[a,b]}
// 다른 재료를 집으면 그 컵이나 저울로 바로 바뀐다. 넣던 것은 그대로 남아 있다
function go(j){keep();const c=S.rec[j],f=S.fixes;S.o=S.ord[S.i=j];Object.assign(S,{lv:c?c.lv:0,base:0,bl:null,got:c?c.got.map(q=>({...q})):[],wl:0,late:0,help:0,hint:0,res:null,lv0:0,slide:.45,fixes:f});S.needle=weight()}
const grade=(o,lv,got)=>{const cup=o.k=='cup',tl=cup&&CUP[o.cup].tol||1,d=cup?lv-o.n:got.reduce((s,q)=>s+q.g,0)-o.n,a=Math.abs(d)/tl;return[a<=(cup?.11:1)?2:a<=(cup?.27:3)?1:0,d]};
// 종을 치면 그 자리에서 요리를 낸다
function ring(){const o=S.o;if(!S.rec[S.i]&&S.lv<=S.lv0+.03&&!S.got.length&&!S.rec[S.i-1]&&!o.pm||o.pm&&S.lv<.03&&!S.got.length&&!dishOf().reduce((a,b)=>{for(let j=a;j<b;j++)if(S.rec[j])return 1;return 0})){snd('up');S.hop=.3;return}
 S.late=0;S.ringT=.3;snd('ding');const[a,b]=dishOf();
 if(!o.pm){if(S.wl){S.res=-1;S.diff=0;return verdict()}aim();if(S.i<b-1){const[q,d]=grade(o,S.lv);S.res=q;S.diff=d;if(!q)return verdict();keep();S.st.push(q);S.o=S.ord[++S.i]}const[q,d]=grade(S.o,S.lv);S.res=q;S.diff=d;keep();S.best=q}
 else{keep();for(let j=a;j<b;j++)S.rec[j]=S.rec[j]||{lv:0,got:[],base:0,bl:null};aim(a,S.rec[a].lv);S.best=2;for(let j=a;j<b;j++){const c=S.rec[j];[c.r,c.diff]=grade(S.ord[j],c.lv,c.got);S.best=Math.min(S.best,c.r)}}
 if(S.redo==null)for(let j=o.pm?a:b-1;j<b;j++)if(S.rec[j].r)S.st.push(S.rec[j].r);S.redo=null;load(b)}
// 손을 떼고 잠깐 뒤에 본다 (주방장이 가르칠 때)
function judge(){const o=S.o;let d,r;aim();if(o.k=='cup'){const tl=TOL();d=S.lv-o.n;if(S.lv<.05)return;r=S.wl?-1:Math.abs(d)<=.11*tl?2:Math.abs(d)<=.27*tl?1:0}else if(o.k=='pay'){d=sumOf()-o.n;if(d==-o.n)return;r=d?0:2}else if(o.k=='scale'){if(!S.got.length)return;d=weight()-o.n;r=S.got.some(q=>q.k!=o.kind)?-1:Math.abs(d)<=1?2:Math.abs(d)<=3?1:0}
 else{const a=S.cuts.length<o.n?S.cuts:[...S.cuts,360],e=a.slice(1).map((x,i)=>x-a[i]);d=Math.max(...e.map(x=>Math.abs(x-360/o.n)));S.bigI=e.indexOf(Math.max(...e));r=d<=5?2:d<=11?1:-1}
 S.res=r;S.diff=d;S.ph='look';S.pt=0;verdict()}
const keep=()=>{S.rec[S.i]={r:S.res,diff:S.diff,lv:S.lv,base:S.base,bl:S.bl,got:S.got}};
function verdict(){const o=S.o,r=S.res;S.pt=0;keep();
 if(r==0&&o.tag&&S.redo==null){load(S.i+1);return} // 아무 말 없이 다음으로. 요리가 나와 보면 안다
 if(r>0){if(S.redo==null&&o.k!='pay')S.st.push(r);if(o.k=='pay'){S.money+=o.n;if(S.bat)earn(o.n);if(S.memo){S.tip=!S.peeked;o.yes=(S.tip?'tip_':'slow_')+o.who}}S.ph='yes';S.mood='happy';S.k=0;if(r==2){snd('perfect');S.flash=.5;burst('star',PX,430,16,420,{r:5});pt('ring',PX,430,0,0,.5,{g:0,r:14,big:9,c:'#fff'});try{navigator.vibrate&&navigator.vibrate(40)}catch(_){}}else{snd('good');burst('star',PX,430,5,260,{r:4})}
  if(o.k=='pay'){S.dur=9;S.told=0;S.say=null}else if(o.yes)tell(o.yes);else S.dur=.6}
 else{S.fixes++;S.mood='angry';snd('no');S.ph='fix';S.hop=.3;tell(o.k=='pay'?(S.diff<0?'nLo':'nHi')+o.n:r<0?o.no:S.diff<0?o.lo:o.hi)}}
// 완성된 요리를 내놓는다. 모자라거나 많았으면 웃기게 나오고, 그 재료로 돌아가 고친다
function serve(){const o=S.o,bad=o.parts.map(j=>S.i+j).find(j=>S.rec[j]&&S.rec[j].r==0);S.shown=1;S.t1=S.pt;
 if(bad!=null){const b=S.ord[bad],hi=S.rec[bad].diff>0;S.bad=bad;S.err=b.tag+(hi?'hi':'lo');S.mood='angry';tell(hi?b.hiD:b.loD);
  if(S.err=='Phi'){snd('sneeze');S.shake=.45;S.black=o.name=='coco'?1:0;const c=o.name=='coco'?['#8a5232','#6e3b1e','#a76a42']:['#fff8e8','#f0e2c4'];for(let i=0;i<40;i++)pt('smoke',PX+Math.random()*80-40,400,Math.random()*500-250,-60-Math.random()*300,.7+Math.random()*.8,{g:60,r:8+Math.random()*16,c:pick(c)})}else if(S.err=='Wlo'||S.err=='Mlo'){snd('thud');S.shake=.4}else if(/hi/.test(S.err)){snd('wob');S.shake=.2}else snd('no')}
 else{S.err='';S.black=0;S.mood='happy';snd('perfect');burst('star',PX,430,18,420,{r:5});if(o.yes)tell(o.yes);else{S.dur=.1;if(o.ord)S.flash=.5;if(o.rec&&covered(o.rec)&&!S.slip)burst('star',PX,300,16,380,{r:7})}S.out.push(o);SAVE.c[o.name]=(SAVE.c[o.name]||0)+(o.x2?2:1);keepSave();if(o.mk&&!o.x2)S.ord.splice(S.i+1,0,...S.ord.slice(S.i-o.mk,S.i+1).map(q=>({...q,mk:0,alt:0,intro:null,cup:3,ask:q.more||null})))}}
// 기뻐하는 장면. 끝나면 다음 주문
function party(dt){const o=S.o,t=S.pt,ev=(n,at,f)=>{if(S.k==n&&t>=at){S.k++;f()}};let end=Math.max(2,S.dur+.4);
 if(!o.yes)end=.6;else{const at0=.95,w=o.who,sm=(x,y,vx,vy,c,r=9)=>pt('smoke',x,y,vx,vy,.7+Math.random()*.5,{g:-60,r,c});end=S.told?at0+S.dur+.3:99;S.mood=t<at0?'eat':w=='cat'&&t<at0+.7?'stun':'happy';ev(0,.1,()=>{snd('coin',1);snd('gulp')});ev(1,.6,()=>snd(w=='bear'?'crunch':'gulp'));
  ev(2,at0,()=>{S.told=1;tell(o.yes);if(S.tip){S.tipT=t;S.money+=100;if(S.bat)earn(100);snd('coin',1)};snd({hippo:'burp',elephant:'toot',cat:'boing',frog:'boing',fox:'whistle',bear:'crunch',bunny:'good'}[w]);
   if(w=='hippo'){S.shake=.8;S.hat=.001;for(let i=0;i<34;i++)sm(GX+10,255,120+Math.random()*420,-160+Math.random()*260,pick(['#cfe8b0','#e5f3cf','#ffc9d6']),8+Math.random()*14)}
   if(w=='elephant'){S.shake=.5;for(let i=0;i<40;i++)pt('c',GX,190,Math.random()*360-180,-260-Math.random()*220,1.3,{r:5+Math.random()*5,c:pick(['#ffb3c5','#ff8fb0','#fff']),o:1})}
   if(w=='frog')burst('star',GX,210,16,320,{c:'#ff8fb0'});if(w=='bunny')burst('star',GX,220,18,320,{c:'#ffb3c5'})});
  if(t>at0&&t<at0+1.8){S.tw=(S.tw||0)+dt;if(S.tw>.05){S.tw=0;if(w=='fox')for(const q of[-1,1])sm(GX+q*34,176,q*(120+Math.random()*120),-40-Math.random()*60,'#fff');if(w=='cat')sm(GX,240,Math.random()*160-80,-90,'#fff');if(w=='bear'&&t<at0+1)pt('item',GX+Math.random()*40-20,245,Math.random()*400-200,-200-Math.random()*150,.8,{it:'chk',r:9})}}}
 if(t>end){if(S.redo!=null){const j=S.redo;S.redo=null;load(j)}else{if(o.k=='pay'&&(S.ord[S.i+1]||{}).k=='sum')for(const n of DISH)if(SAVE.c[n]>=NEED&&!SAVE.q[n]){SAVE.q[n]=1;keepSave();S.ord.splice(S.i+1,0,{who:'chef',k:'cover',name:n,ask:'cov_'+n})}load(S.i+1)}}}
function oops(dt){const o=S.o,c=.95;if(o.k=='cup'){const to=Math.min(cupOf().n+.4,o.n+1.3);S.lv=S.p0+(to-S.p0)*ease(S.pt/c)}else if(weight()<o.n+14&&S.pt>S.pour0){S.pour0=S.pt+.045;S.got.push({k:'pow',g:1});S.bump=.1;snd('grain')}if(S.pt>c+.25)ask()}
function step(dt){S.t+=dt;if(S.bat)clock(dt);if(S.mode!='play'){S.pt=(S.pt||0)+dt;S.sayT+=dt;return}S.pt+=dt;S.sayT+=dt;for(const k of['hint','hop','flash','shake','bump','cut','sp','press','peek','ringT'])if(S[k]>0)S[k]-=dt;if(S.hat){S.hat+=dt;if(S.hat>2.6)S.hat=0}S.slide=Math.min(1,(S.slide||0)+dt*2.6);
 S.needle+=(weight()-S.needle)*Math.min(1,dt*14);for(const q of S.got)if(q.y<0)q.y=Math.min(0,q.y+dt*520);
 for(const c of S.coins){const[x,y]=spot(c),k=Math.min(1,dt*14);c.x+=(x-c.x)*k;c.y+=(y-c.y)*k}
 if(S.ph=='in'){if(S.pt>.5){if(S.o.intro)talk();else enter()}}
 else if(S.ph=='talk'){S.mood='happy';if(S.pt>S.dur+.15){if(++S.tk<S.o.intro.length){S.pt=0;tell(S.o.intro[S.tk])}else enter()}}
 else if(S.ph=='show'){if(S.pt>S.dur+.7){if(S.bat)S.on=1;load(S.i+1)}}
 else if(S.ph=='oops')oops(dt);
 else if(S.ph=='play'){if(S.sayT>S.dur+.15){if(S.then){tell(S.then);S.then=null}else if(S.o.bell&&S.o.rec&&!S.fixes&&S.say!=S.o.ord){S.say=S.o.ord;S.sayT=9}}if(hold)run(dt);else{S.help+=dt;if(S.late>0){S.late+=dt;if(S.late>(S.o.k=='pie'?.08:S.o.bell?.2:S.wl||grade(S.o,S.lv,S.got)[0]?.15:1.2)){S.late=0;judge()}}}}
 else if(S.ph=='look'){if(S.pt>.6)verdict()}
 else if(S.ph=='fix'){S.slip=1;S.mood=S.pt<1.2?'angry':'wait';if(S.res<0?S.pt>Math.min(1.5,S.dur):S.pt>.35){S.ph='play';S.help=2;if(S.res<0){if(S.o.k=='scale'){for(const q of S.got.slice(-9))fly(q.k,PX+Math.random()*50-25,372,Math.random()*500-250,-320,.9);snd('scoop');S.got=[]}else if(S.o.k=='cup'){S.wl=0;S.lv=S.lv0;snd('scoop');S.slide=.3}else{S.cuts=[0];S.sw=0;S.slide=0;snd('hop')}}}}
 else if(S.ph=='dish'){if(!S.shown){if(S.pt>(S.o.ask?Math.max(1.6,S.dur+.1):.1))serve()}else if(S.pt-S.t1>S.dur+(S.err?.3:.75)){if(S.err){S.redo=S.i;S.black=0;load(S.bad,1)}else load(S.i+1)}}
 else if(S.ph=='yes')party(dt)}
// ---------- 그림 ----------
function guests(){const o=S.o,m=S.mood,t=S.t;let d=0;if(S.ph=='in'){const u=ease(S.pt/.48);d=(1-u)*190-Math.sin(u*Math.PI)*16}
 if(!o.ord){guest('chef',195,1.62,m,t,0,d);return}
 // 팔 때: 왼쪽에 레시피 카드, 가운데 손님, 오른쪽에 주방장
 const cs=LINES[S.say]&&LINES[S.say][0]=='chef';guest('chef',CX,.86,cs&&(m=='happy'||m=='angry')?m:'wait',t,2);const k={hippo:1.5,elephant:1.5,bear:1.5}[o.who]||1.42,gm=m=='angry'&&cs&&S.ph!='dish'?'wait':m;
 const rx=S.ph=='yes'&&o.k=='pay',u=S.pt-.95;let z=k,dy=d,dx=0;if(rx&&u>0){if(o.who=='frog'){dy=-Math.abs(Math.sin(u*5.5))*62*Math.max(.25,1-u*.3)}if(o.who=='cat'&&u<1){dy=-Math.sin(Math.min(1,u*1.6)*Math.PI)*70;dx=Math.sin(u*60)*5}if(o.who=='fox')dx=Math.sin(u*45)*2}
 if(rx&&o.who=='hippo')z=k*(u<0?1+Math.max(0,S.pt-.2)*.34:1+.43*Math.max(0,1-u*3)+Math.sin(u*18)*.05*Math.max(0,1-u));
 if(o.who=='bunny'){for(const q of[0,1])guest('bunny',GX-38+q*78,1.08,gm,t,q,rx&&u>0?-Math.abs(Math.sin(u*6+q*1.57))*34:d)}
 else{const A=ANI[1],c0=A[0],c1=A[2];if(o.who=='frog'&&rx&&S.pt>.9){A[0]='#ff9dbb';A[2]='#ffd0dd'}guest(o.who,GX+dx,z,gm,t,0,dy);A[0]=c0;A[2]=c1}
 if(S.hat){const q=S.hat;flyHat(CX-4-Math.sin(q*3)*60,212-Math.sin(Math.min(1,q/1.9)*Math.PI)*150+(q>1.9?0:0),q<1.9?q*9:0)}
 if(o.rec&&S.ph!='in'&&S.ph!='talk')card(o.rec,76,222,1,S.ph=='play'&&o.row!=null?o.row:-1,0,covered(o.rec)?1-Math.min(1,Math.max(0,S.peek||0)*5):0)}
function liquid(y,y1,wx,c,sh){g.beginPath();g.moveTo(-wx(y),y);for(let i=0;i<=12;i++){const u=i/12*2-1;g.lineTo(u*wx(y),y+Math.sin(S.t*9+i)*sh*(1-u*u))}g.lineTo(wx(y1),y1);if(y1==CB)g.quadraticCurveTo(0,CB+12,-wx(y1),y1);g.closePath();set(c[0],null);el(0,y+1,wx(y)-2,6,c[1],null);el(0,y+1,wx(y)-2,6,null,c[2],2)}
function cup(){const c=cupOf(),y0=rimY(c),lv=S.lv,wx=q=>c.w+(c.t-c.w)*((CB-q)/(CB-y0)),pour=hold&&LIQ[hold.k]||S.ph=='oops',sh=pour?3:1;
 {g.beginPath();g.ellipse((c.w+c.t)/2-6,(y0+CB)/2,40,c==CUP[1]?48:38,0,-1.5,1.5);set(null,INK,15);set(null,'#dff3fb',6)}
 path(`M${-c.t} ${y0} L${c.t} ${y0} L${c.w} ${CB} Q0 ${CB+12} ${-c.w} ${CB}Z`,'#dff3fb',null);
 if(lv>.02)liquid(CB-lv*c.h,CB,wx,topLiq(),sh);if(S.base>.02&&S.bl)liquid(CB-S.base*c.h,CB,wx,LIQ[S.bl],0);
 path(`M${-c.t} ${y0} L${-c.w} ${CB} Q0 ${CB+12} ${c.w} ${CB} L${c.t} ${y0}`,null,INK,5);el(0,y0,c.t,8,null,INK,4);
 const bl=S.hint>0&&!hold;for(let n=1;n<c.n;n++){const yy=CB-n*c.h,x=-wx(yy),on=bl&&((S.t*5|0)%(c.n-1)+1)==n,mi=c.major&&n%c.major;g.beginPath();g.moveTo(x+3,yy);g.lineTo(x+(on?44:mi?16:30),yy);set(null,INK,on?7:mi?3:4.5);const v=n*(c.ml||50),L=v>=1000;g.textAlign='right';g.textBaseline='middle';g.fillStyle=INK;g.font=`900 ${L?21:mi?9:12}px "Arial Black",system-ui`;const q=L?'L':'mL';g.fillText(q,x-8,yy+(L?0:2));const qw=g.measureText(q).width;g.font=`900 ${L?24:mi?12:17}px "Arial Black",system-ui`;g.fillText(L?v/1000:v,x-10-qw,yy)}
 g.beginPath();g.moveTo(c.t*.62,y0+22);g.lineTo(c.w*.68,CB-22);set(null,'#ffffffaa',7)}
function jar(k,sk){const c=POW[sk||skin()];path('M-34 -26 L34 -26 L38 34 Q0 46 -38 34Z',k=='pow'?c[2]:'#7cc9e8',INK,4.5);el(0,-26,36,11,'#3c1f12',INK,4);if(k=='pow'){path('M-31 -26 Q-16 -46 0 -48 Q16 -46 31 -26 Q0 -14 -31 -26Z',c[0],INK,3.5);for(let i=0;i<14;i++)el((i*37%46)-23,-28-(i*13%12),1.6,1.6,c[1],null)}else for(const[x,y,s]of[[-17,-34,.85],[15,-34,.9],[0,-46,.95]])item('chk',x,y,s,x*.02)}
const ang=n=>(-225+n/80*270)/57.3;
function pile(r,h){const c=POW[skin()];g.beginPath();g.moveTo(-r,376);g.quadraticCurveTo(-r*.45,376-h*.5,-r*.15,376-h);g.quadraticCurveTo(0,376-h*1.12,r*.15,376-h);g.quadraticCurveTo(r*.45,376-h*.5,r,376);g.quadraticCurveTo(0,383,-r,376);set(c[0],INK,3.5);for(let i=0;i<r/3;i++)el(Math.sin(i*7.3)*r*.5,374-(i*5%(h*.45)),1.7,1.7,c[1],null)}
function scale(){const b=S.bump>0?3:0,w=S.hint>0?Math.sin(S.t*22)*3:0;at(195+w,b,1,0,()=>{path('M-62 424 Q-62 408 -46 408 L46 408 Q62 408 62 424 L76 544 L-76 544Z','#ef6b4a',INK,5);rr(-84,540,168,14,7,'#b9452c',INK,4);rr(-10,386,20,24,3,'#8a95a5',INK,4);
  el(0,478,58,58,'#fff',INK,5);for(let n=0;n<=80;n+=5){const a=ang(n),l=n%10?7:12;g.beginPath();g.moveTo(Math.cos(a)*54,478+Math.sin(a)*54);g.lineTo(Math.cos(a)*(54-l),478+Math.sin(a)*(54-l));set(null,INK,n%10?2:3.5);if(n%10==0){g.font='900 13px "Arial Black",system-ui';g.textAlign='center';g.textBaseline='middle';g.fillStyle=INK;g.fillText(n,Math.cos(a)*33,478+Math.sin(a)*33)}}
  g.font='900 15px "Arial Black",system-ui';g.textAlign='center';g.fillStyle='#8a95a5';g.fillText('g',0,508);const a=ang(S.needle);g.beginPath();g.moveTo(-Math.cos(a)*10,478-Math.sin(a)*10);g.lineTo(Math.cos(a)*45,478+Math.sin(a)*45);set(null,'#e8351e',5);el(0,478,7,7,INK,null);
  path('M-88 374 L88 374 Q78 390 0 390 Q-78 390 -88 374Z','#dfe5ee',INK,4.5);el(0,374,88,9,'#f3f6fa',INK,4);
  const p=S.got.filter(q=>q.k=='pow').length,ch=S.got.filter(q=>q.k=='chk');if(p)pile(16+Math.sqrt(p)*6.6,8+Math.sqrt(p)*5.4);ch.forEach((q,i)=>{const row=i<4?0:i<7?1:2,c=[4,3,1][row],j=i-[0,4,7][row];item('chk',(j-(c-1)/2)*36,357-row*25+(q.y||0),1,(i%3-1)*.12)})})}
const tooMuch=()=>S.o.alt?false:S.o.k=='cup'?S.lv>S.o.n+.27*TOL():S.o.k=='scale'&&weight()>S.o.n+3;
function tools(){const o=S.o,t=S.t,on=S.ph=='play',less=tooMuch();for(const s of src()){const use=hold&&hold.k==s.k,help=on&&!hold&&(S.hint>0||S.help>4),want=s.k=='ladle'?less:s.k=='bell'?S.belled&&!less&&S.o.k&&S.help>4:s.k=='knife'||s.k=='milk'&&o.two===undefined&&!less,b=help&&want?-Math.abs(Math.sin(t*6))*12:0;
  el(s.x,658,s.k=='knife'?84:44,9,'#00000022',null);if(use){if(LIQ[s.k]){const c=cupOf(),y0=rimY(c)-34,x=PX+52;at(x+22,y0-6,1,-1.95,()=>bottle(s.k));g.beginPath();g.moveTo(PX+6,y0+10);g.quadraticCurveTo(PX,y0+20,PX,CB-S.lv*c.h);set(null,INK,17);set(null,LIQ[s.k][0],11)}
   else if(s.k=='ladle'){const q=Math.sin(hold.t*11);o.k=='cup'?at(PX+10,CB-S.lv*cupOf().h-8+q*9,.95,.1,()=>ladle(topLiq()[0])):at(PX+34+q*14,352,.9,.5,()=>ladle(S.got.length?POW[skin()][0]:0))}
   else if(s.k!='knife'){const sd=s.x<195?-1:1;at(PX+sd*82,300+Math.sin(hold.t*30)*2,.8,-sd*1.75,()=>jar(s.k));if(s.k=='pow'&&weight()<78)for(let i=0;i<9;i++){const u=(t*3.2+i/9)%1;el(PX+sd*(1-u)*34+Math.sin(i*9)*5,318+u*50,2.8,2.8,POW[skin()][0],INK,1)}}}
  else at(s.x,615+b,s.s||1,0,()=>s.k=='bell'?at(0,8,S.ringT>0?1.12:1,S.ringT>0?Math.sin(S.ringT*50)*.15:0,()=>bell(S.ringT>.2?1:0)):LIQ[s.k]?bottle(s.k):s.k=='ladle'?at(0,18,1,0,ladle):s.k=='knife'?knifeRest():jar(s.k));
  if(use)rr(s.x-34,640,68,14,7,'#00000022',null)}
 // 처음 해 보는 사람에게만: 꾹 누르는 손가락
 if(on&&!hold&&S.help>2.2&&S.i==0&&S.lv<.1||on&&!hold&&o.k=='pie'&&S.help>3.5&&S.cuts.length==1){const x=o.k=='pie'?205:322,u=(t*.7)%1,p=u<.25?1-u*4:u<.8?0:(u-.8)*5;if(!p)el(x-8,612,20+((t*40)%18),undefined,null,'#ffffffcc',5);at(x,632+p*26,1,-.25,()=>path('M-9 28 L-9 -14 Q-9 -24 -1 -24 Q7 -24 7 -14 L7 4 Q20 2 24 10 Q28 22 20 36 L-4 36 Q-18 20 -18 10 Q-14 6 -9 12Z','#ffe0c2',INK,4))}
 // 손님이나 주방장을 누르면 몸짓으로 보여 준다
 if(S.hint>0&&!hold&&on){const u=(t*1.3)%1,ar=(x,y,r,c)=>at(x,y,1.5,r,()=>path('M0 -20 L18 2 L7 2 L7 20 L-7 20 L-7 2 L-18 2Z',c,INK,3.5));if(o.k=='cup')ar(PX+14,CB-130+90*(less?u:1-u),less?Math.PI:0,less?'#ff7a4a':'#5cc95a');
  else if(o.k=='pay'){}else if(o.k=='scale'&&less)ar(PX+50+u*40,340-u*30,.8,'#ff7a4a');else if(o.k=='scale'){if(o.kind=='chk')item('chk',PX,330-Math.abs(Math.sin(t*6))*20,1.3,Math.sin(t*6)*.1);else for(let i=0;i<16;i++){const q=(t*1.1+i/16)%1;el(PX-34+(i*47%68),318+q*54,3.4,3.4,POW[skin()][0],INK,1)}}}}
// 주방장이 실수로 더 붓는다
function oopsArt(){const o=S.o,q=Math.sin(S.t*18)*4;if(o.k=='cup'){const c=cupOf(),y0=rimY(c)-34;at(PX-74,y0-4+q,1,1.95,()=>bottle(o.liq));g.beginPath();g.moveTo(PX-6,y0+10);g.quadraticCurveTo(PX,y0+20,PX,CB-S.lv*c.h);set(null,INK,19);set(null,LIQ[o.liq][0],13)}else{at(PX-80,296+q,.85,1.8,()=>jar('pow'));for(let i=0;i<14;i++){const u=(S.t*3.5+i/14)%1;el(PX-(1-u)*30+Math.sin(i*9)*10,316+u*52,3.2,3.2,POW[skin()][0],INK,1)}}}
function dish(){const o=S.o,t=S.pt;if(!S.shown)return cooking(o.name,t);const u=t-S.t1,p=u<.25?.6+u*1.9:1+Math.max(0,.075-(u-.25)*.3);if(S.err)at(195,478,1.18*p,0,()=>PLATE[o.name](S.err,S.t));else served(o,195,478,p);if(!S.err)for(let i=0;i<8;i++){const a=S.t*.7+i*TAU/8;star(195+Math.cos(a)*150,455+Math.sin(a)*96,7,'#ffe04a',INK,2)}}
// 기다리는 손님, 번 돈, 「딱!」 횟수
const face=(w,x,y,s)=>at(x,y,s,0,()=>w=='hippo'?hippo('wait',S.t):animal(KIND[w],'wait',0,S.t+x));
function tray(){const o=S.o;if(o.q!=null){S.line.slice(o.q+1,o.q+4).forEach((w,i)=>face(w,28+i*40,682,.52));if(!S.bat)num(S.money+WON,222,681,19,'#9dffc4')}const n=S.st.filter(x=>x==2).length;if(n){star(318,679,13,'#ffd21f');num('×'+n,352,680,22,'#ffd92e')}}
// 다 받았다고 직접 누르는 버튼. 동전을 하나라도 받아야 켜진다
function done(){const on=sumOf()>0,d=S.press>0?6:0;rr(252,545,122,82,24,INK,INK,5);rr(252,537+d,122,82,24,on?'#ffcf2e':'#d9c9ad',INK,5);text(LG?'Done!':'계산 끝!',313,578+d,LG?28:26,on?INK:'#9b8a78','center')}
function pay(){const o=S.o;
 // 돈을 받고 나면 손님이 먹는다
 if(S.ph=='yes'){const u=S.pt,z=S.out.length;S.out.forEach((d,i)=>{const k=ease(u/.35),q=clamp(1-(u-.35)/.5,0,1);if(q>0)at(195+(i-(z-1)/2)*110+(GX-195)*k,430-k*105+Math.sin(u*16)*4,.8-k*.25-(1-q)*.3,Math.sin(u*9)*.06,()=>served(d,0,0))});if(S.tip&&S.told){const k=clamp((u-S.tipT)/.5,0,1),z=ease((u-S.tipT-1.3)/.5);if(z<1)coin(100,GX+(195-GX)*k+27*z,300+150*k-70*Math.sin(k*3.14)+230*z,1.5-z)}return}
 // 값이 적힌 쪽지: 무엇을 몇 개 샀는지
 const T=S.out.flatMap(d=>d.big?[['milk',200],['milk',200],['milk',200],['milk',200]]:d.x2?[[d.name,CARD[d.name].p],[d.name,CARD[d.name].p]]:[[d.name,CARD[d.name].p]]);T.forEach(([n,p],i)=>{const x=195+(i-(T.length-1)/2)*84;rr(x-38,334,76,38,9,'#fffdf4',INK,3);plate(n,x-20,355,.2);text(p+(LG?'':'원'),x+33,354,15,'#d8442c','right')});
 if(S.coins.length){at(-71,0,1,0,()=>till(sumOf()));done();for(const c of S.coins)coin(c.v,c.x,c.y,c.on?.72:1)}}
// 두 팀이 번 돈과 남은 시간
function score(y){const box=(x,us)=>{const k=1+Math.max(0,S[us?'pu':'pt2']||0)*.4,c=us?'#ffcf2e':'#9ccdf0';rr(x,y-7,128,26,13,c,INK,3.5);text(LG?(us?'Us':'Them'):us?'우리 팀':'상대 팀',x+10,y+6,LG?12:12.5,INK);text(S[us?'us':'them']+(LG?'':'원'),x+120,y+6,15*k,INK,'right')};box(30,1);box(232,0);const l=Math.max(0,Math.ceil(S.left));el(195,y+6,21,21,l<=10?'#ff9a86':'#fff',INK,4);text(l,195,y+7,l>99?14:17,INK,'center')}
// 배틀 시작과 끝: 팀끼리 나란히 선다
function teams(y,e){const A=[['chef','frog','bunny'],['cat','bear','fox']];for(const q of[0,1]){const x=q?292:98;rr(x-88,y-34,176,e?118:104,18,q?'#9ccdf0':'#ffcf2e',INK,5);text(LG?(q?'Them':'Our team'):q?'상대 팀':'우리 팀',x,y-12,21,INK,'center');A[q].forEach((w,i)=>face2(w,x-50+i*50,y+30,.62));if(e)num((q?S.them:S.us)+WON,x,y+66,24,'#fff')}if(!e)num(LG?'vs':'대',195,y+16,26,'#fff')}
const face2=(w,x,y,s)=>w=='chef'?at(x,y+4,s*.9,0,()=>animal(KIND.chef,'happy',0,S.t)):face(w,x,y,s);
function show(){const o=S.o,u=Math.min(1,S.pt*3),q=u<1?u*1.15:1;if(o.k=='ready')return teams(430,0);if(o.k=='cover'){const k=ease((S.pt-1.1)*2.5);card(o.name,195,452+(k>0&&k<1?-20*Math.sin(k*3.14):0),1.5*q,-1,Math.sin(S.t*2)*.02,k)}else if(o.k=='card')card(o.name,195,452,1.5*q,-1,-.04+Math.sin(S.t*2)*.02);else{const c=DISH.slice(0,Math.max(S.day,SAVE.d));c.forEach((n,i)=>card(n,195+(i-(c.length-1)/2)*122,430,.84*q,-1,(i-(c.length-1)/2)*.06));num(S.money+WON,195,556,44*q+1,'#ffd92e')}}
const title=(T,y,sz)=>at(195,y,1,-.04,()=>{g.font=`900 ${sz}px "Malgun Gothic","Apple SD Gothic Neo","Arial Black",system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=20;g.strokeStyle=INK;g.strokeText(T,0,0);g.fillStyle='#ffd92e';g.fillText(T,0,0)});
const ALL=['frog','bunny','hippo','cat','bear','fox','elephant'];
function crowd(t,n,e){const A=['chef',...ALL.slice(0,n)];A.forEach((w,i)=>guest(w,195+(i-(A.length-1)/2)*Math.min(88,344/A.length),A.length>5?.82:1.02,e?'happy':'wait',t,i))}
// 처음 화면: 배운 요리가 많을수록 손님도 많다
function home(t){crowd(t,[2,3,5,7][SAVE.d],0);table();title(LG?'Just Right!':'딱 맞게!',374+Math.sin(t*2)*4,LG?60:74);DISH.forEach((n,i)=>{const x=DX[i],nx=i==SAVE.d%3;el(x,540,50,10,'#00000018',null);plate(n,x,494+Math.sin(t*2.4+i)*3-(nx?Math.abs(Math.sin(t*4))*6:0),.56,'',t);text(CARD[n].p+WON,x,557,15,INK,'center');at(x-44,450,1,0,()=>{el(0,0,14,14,i<SAVE.d?'#5cc95a':'#ffcf2e',INK,3.5);g.font='900 17px "Arial Black",system-ui';g.textAlign='center';g.textBaseline='middle';g.fillStyle=INK;g.fillText(i+1,0,1)})});if(SAVE.m)num(SAVE.m+WON,52,30,20,'#ffd92e','left')}
function theEnd(t){if(S.bat){const w=S.us>=S.them;guest('chef',195,1.3,w?'happy':'wait',t,0);table();teams(390,1);return}crowd(t,[2,3,5,7][S.day],1);table();const c=DISH.slice(0,S.day);c.forEach((n,i)=>card(n,195+(i-(c.length-1)/2)*122,448,.84,-1,(i-(c.length-1)/2)*.06));num(S.money+WON,195,350,36,'#ffd92e')}
function draw(){const r=devicePixelRatio||1,w=innerWidth,h=innerHeight;if(cv.width!=(w*r|0)||cv.height!=(h*r|0)){cv.width=w*r|0;cv.height=h*r|0}sc=Math.min(w/W,h/H);ox=(w-W*sc)/2;oy=(h-H*sc)/2;const q=S.shake>0?Math.sin(S.t*70)*S.shake*16:0;g.setTransform(r*sc,0,0,r*sc,(ox+q)*r,oy*r);room();
 if(S.mode=='home')return home(S.t);if(S.mode=='end')return theEnd(S.t);guests();table();const o=S.o,u=ease(S.slide),dx=(1-u)*420;
 if(S.ph=='show')show();else if(o.k=='pay')pay();else if(S.ph=='talk'||S.ph=='in'){if(o.show&&S.ph=='talk'){plate(o.show,195,468,1.15+Math.sin(S.t*5)*.02,'',S.t);if(S.tk)at(286,400,1+Math.abs(Math.sin(S.t*5))*.06,.08,()=>{rr(-46,-22,92,44,12,'#ffcf2e',INK,4);text(CARD[o.show].p+WON,0,1,LG?19:23,INK,'center')})}}
 else at(dx,0,1,0,()=>{if(o.k=='cup')at(195,0,1,0,cup);else if(o.k=='scale')scale();else if(o.k=='pie')pie();else dish();if(S.ph=='oops')oopsArt();else if(S.ph!='yes'&&S.ph!='dish')tools()});
 if(o.ord&&o.k!='pay')S.out.slice(0,/top|pie|dish/.test(o.k)&&(o.k!='dish'||S.out.at(-1)==o)?-1:9).forEach(d=>plate(d.name,338,352,.4,'',S.t));bigWord();if(!S.bat)tray();else if(o.k!='ready')score(678)}
g=cv.getContext('2d');function loop(ts){const dt=Math.min(.05,(ts-last)/1000||0);last=ts;now=ts/1000;try{step(dt);draw();parts(dt);if(S.mode!='home')bubble()}catch(e){G.err=G.err||e.stack;console.error(e)}requestAnimationFrame(loop)}requestAnimationFrame(loop);
