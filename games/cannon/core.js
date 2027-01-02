// 놀이 규칙만. 화면도 소리도 모른다. 지형은 재료 번호로 적는다
let SEA=620;const SEA0=620;// 물 높이는 자연재해 때 올라간다
let W=1500;const H=700,CR=33,GR=900,DT=1/120,VMAX=890;
// 재료: v 걷는 빠르기, k 밀리고 끌릴 때 드는 힘(클수록 금방 멈춘다)
const MT={1:{n:'grass',v:125,k:1},3:{n:'mud',v:46,k:2.1},4:{n:'ice',v:185,k:.6},5:{n:'rock',v:120,k:1},6:{n:'wood',v:125,k:1},7:{n:'sand',v:78,k:1.15},8:{n:'snow',v:105,k:1},9:{n:'boat',v:125,k:1},10:{n:'basalt',v:120,k:1},11:{n:'soft',v:115,k:1.1},12:{n:'hard',v:120,k:1},13:{n:'steel',v:130,k:.9},14:{n:'stone',v:125,k:1}};
// 지층마다 파이는 정도가 다르다
const CUT={11:1.3,12:.55,13:.5,14:.8};
// 0~2 는 늘 있고, 나머지는 둘씩 돌아가며 들어온다. free 는 쓰고 나서 한 번 더
const WP=[{k:'충격',r:120,cut:60,dmg:42},{k:'밀어내기',r:70,dmg:8},{k:'끌어당기기',r:70,dmg:6},{k:'용수철',r:75,dmg:8},{k:'이동 수단',free:1},{k:'터널'},{k:'붙이기',r:80,dmg:6},{k:'잇기',free:1},{k:'받침점',r:150,cut:76,dmg:58},{k:'평균',free:1},{k:'모형',free:1},{k:'압축'},{k:'직각'},{k:'예각'},{k:'둔각'},{k:'반사'},{k:'굴절'},{k:'평행'},{k:'수직'},{k:'대칭'},{k:'반지름'},{k:'지름'},{k:'둘레'},{k:'넓이'}];
const WALK=5;
function rngOf(s){let a=s>>>0||1;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// 왼쪽과 오른쪽이 똑같아야 공평하다. p 는 바깥 끝에서 잰 [거리, 높이, 재료], 재료 0 은 물
const MAPS=[
 {n:'운하',p:[[0,0,0],[40,508,1],[120,488,1],[215,500,1],[245,538,3],[405,546,3],[420,540,1],[525,392,5],[560,380,5],[685,380,0],[750,380,0]],home:[600,330],far:[480,230],bridge:[]},
 {n:'얼음',p:[[0,0,0],[40,446,8],[130,430,8],[250,436,4],[252,545,4],[560,545,4],[640,520,4],[686,520,0],[750,520,0]],home:[400,150],far:[130,190],bridge:[[240,365,432,26,8],[1134,1259,432,26,8]]},
 {n:'계곡',wind:1,p:[[0,0,0],[40,500,7],[110,455,7],[190,505,7],[270,462,7],[350,500,7],[400,490,5],[455,420,5],[575,412,5],[590,412,0],[665,440,5],[750,430,5]],home:[520,300],far:[430,230],bridge:[]},
 {n:'어촌',rain:1,fisher:1,p:[[0,0,0],[40,535,7],[130,520,7],[260,470,1],[440,470,1],[540,532,7],[575,540,0],[750,540,0]],home:[430,250],far:[330,200],bridge:[[560,692,538,15,6],[807,939,538,15,6]]},
 {n:'농촌',rain:1,food:[130,300,400,620],p:[[0,0,0],[40,500,1],[180,490,1],[215,520,3],[310,520,3],[345,490,1],[500,480,1],[535,512,3],[600,512,3],[635,485,1],[698,485,0],[750,485,0]],home:[480,250],far:[400,200],bridge:[]},
 {n:'산지촌',rain:1,high:1,p:[[0,0,0],[40,520,1],[140,505,1],[310,340,5],[430,325,5],[570,490,1],[650,510,1],[692,510,0],[750,510,0]],home:[400,610],far:[380,130],bridge:[]}];
// 모험섬: 한 줄로 이어진 여러 땅. 무전이 시키는 곳으로 제때 가야 산다. p 는 [자리, 높이, 재료]
MAPS.push({n:'모험섬',W:2230,sp:1.3,lives:2,p:[[0,0,0],[245,548,3],[430,548,1],[620,345,5],[740,345,5],[895,540,5],[1130,540,1],[1180,515,1],[1320,515,5],[1400,575,5],[1485,575,5],[1560,498,1],[1830,490,7],[1900,455,7],[1970,500,7],[2050,460,7],[2120,502,7],[2190,500,0],[2230,500,0]],bridge:[[60,252,535,15,6]],roof:[900,1120,456,130],food:[1625,1700,1775],at:[[1150,1300],[1150,1300,870,1600]],
 zone:{고원:[590,765],동굴:[912,1108],계곡:[1365,1525],갯벌:[245,440],농촌:[1560,1830],사막:[1830,2190],부두:[60,245]}});
MAPS[6].ops=[{k:'flood',z:'고원',fx:'flood'},{k:'ash',z:'동굴',fx:'hit'},{k:'wind',z:'계곡',fx:'blow'},{k:'tide',z:'갯벌',fx:'drown',out:1,r:1},{k:'mud',z:'갯벌',gift:340},{k:'farm',z:'농촌',gift:1660},{k:'sand',z:'사막',gift:2005},{k:'dock',z:'부두',gift:150}];
MAPS[0].rain=MAPS[0].high=MAPS[0].boat=1;
class Core{
 constructor(seed,map,on,o={}){SEA=SEA0;W=MAPS[map].W||1500;this.order=this.hz=this.crate=null;this.opAt=0;this.last='';this.pw=1;this.pads=[];this.dums=[];this.rain=0;this.wind=0;this.boat=0;this.again=false;this.food=(MAPS[map].food||[]).flatMap(u=>MAPS[map].W?[u]:[u,W-1-u]).map(x=>({x,y:0,on:1}));const pool=o.pool||MAPS[map].pool||[3,4,5,6,7,8,9,10];this.M=MAPS[map];this.as=this.M.as??map;this.base=this.M.base||3;this.logs=[];this.ice=0;this.kg=1;this.rule=0;this.tilt=0;this.rng=rngOf(seed);this.on=on||(()=>{});this.map=map;const M=MAPS[map],n=o.n||2;this.m=new Uint8Array(W*H);this.p=null;this.sl=null;this.n=0;this.t=0;this.over=-1;
  const sm=t=>t*t*(3-2*t);for(let x=0;x<W;x++){const u=M.W?x:Math.min(x,W-1-x);let i=0;while(i<M.p.length-2&&M.p[i+1][0]<=u)i++;const[a,ya,k]=M.p[i],[b,yb]=M.p[i+1];if(!k)continue;const y=ya+(yb-ya)*sm((u-a)/(b-a));for(let j=y|0;j<H;j++)this.m[j*W+x]=k}
  this.roofs=[...(M.roof?[M.roof]:[]),...(M.roofs||[]).flatMap(([a,b,y,h])=>b>W/2?[[a,b,y,h]]:[[a,b,y,h],[W-1-b,W-1-a,y,h]])];
  if(M.layers)for(let i=0;i<W*H;i++)if(this.m[i])for(const[y,k]of M.layers)if((i/W|0)>=y)this.m[i]=k;
  for(const[a,b,y,h]of this.roofs){for(let x=a;x<=b;x++){const t=y-16-(h-16)*Math.sqrt(1-((x-(a+b)/2)/((b-a)/2+2))**2);for(let j=t|0;j<y;j++)this.m[j*W+x]=M.rm||5}}
  for(const[a,b,rx,ry]of M.cave||[])for(let y=b-ry|0;y<=b+ry;y++)for(let x=a-rx;x<=a+rx;x++)if(((x-a)/rx)**8+((y-b)/ry)**2<1)this.m[y*W+x]=0;
  for(const[a,b,y,h,k]of M.bridge)for(let j=y;j<y+h;j++)for(let x=a;x<=b;x++)if(!this.m[j*W+x])this.m[j*W+x]=k;
  this.zones={};for(const z in M.zone||{}){const q=M.zone[z],l=Array.isArray(q[0])?q:[q];this.zones[z]=M.W?l:l.flatMap(([a,b])=>b>W/2&&a<W/2?[[a,b]]:[[a,b],[W-1-b,W-1-a]])}
  if(M.ops){this.m0=this.m.slice();this.eta0=[0];for(let x=10;x<W;x+=10){const g=q=>this.top(q,this.under(q))??600,k=MT[this.at(x,g(x)+3)]||MT[1];this.eta0.push(this.eta0.at(-1)+(10+.65*Math.abs(g(x)-g(x-10)))/k.v/(M.sp||1)+(this.top(x,this.under(x))==null&&!M.W?9:0))}}
  this.c=[];for(let i=0;i<n;i++){const L=i%2==0,u=M.at?M.at[n>>2][i]:n==2?M.home[0]:M.home[i>>1],x=L||M.at?u:W-1-u,f=M.at?(L?u:W-1-u):M.far[i>>1];this.c.push({i,team:i%2,x,y:(this.top(x,this.under(x))??400)-CR,vx:0,vy:0,rot:0,dmg:0,lives:(i%2&&o.foe)||o.lives||3,home:L?f:W-1-f,sleep:true,st:0,wet:0,wv:0,acc:0,slope:0,walkT:0,dir:L?1:-1,glue:0,stuck:0,power:0,used:0,saved:0,spring:0,ex:[-1,-1],bag:o.lead?[o.lead,...this.mix(pool.filter(w=>w!=o.lead))]:this.mix(pool),bi:0})}for(const f of this.food)f.y=this.top(f.x)??0;
  this.ptr=[n-2,n-1];this.turn=0;this.start(o.first||0);this.plan()}
 start(i){this.turn=i;this.ptr[i%2]=i;this.ready()}
 mix(a){const q=[...a];for(let i=q.length;i-->1;){const j=this.rng()*(i+1)|0;[q[i],q[j]]=[q[j],q[i]]}return q}
 ready(){const c=this.c[this.turn];c.stuck=c.glue;c.glue=0;c.walkT=c.stuck?0:WALK;this.free(c);c.wv=c.acc=0;c.used=0;if(c.cd>0)c.cd--;for(let i=0;i<2;i++)if(c.ex[i]<0)for(let k=0;k<c.bag.length;k++){const w=c.bag[c.bi++%c.bag.length];if(!c.ex.includes(w)&&!(w==3&&c.cd>0)){c.ex[i]=w;break}}}
 can(c,w){return w>=0&&w<this.base||w>2&&c.ex.includes(w)&&!(WP[w].free&&c.used)}
 // 높은 땅에서는 멀리, 받침점은 더 멀리 날린다
 high(c){return!!MAPS[this.map].high&&this.matOf(c)==5}
 speed(c,w){return VMAX*(this.high(c)?1.14:1)*(this.M.hgt?1+Math.min(.34,Math.max(0,(520-c.y)/620)):1)*(w==8?(this.M.wt?1.45-.13*this.kg:1.3):w==11?1.2:w==13?1.36:w==12||w>13&&w<17?1.25:1)}
 under(x){for(const[a,b,y]of this.roofs)if(x>=a-8&&x<=b+8)return y+14;return 0}
 rect(a,b,y,h,f,t){for(let j=y|0;j<y+h;j++)for(let i=a|0;i<=b;i++)if(i>=0&&i<W&&j<H&&this.m[j*W+i]==f)this.m[j*W+i]=t}
 // 차례가 바뀔 때 벌어지는 일: 비, 바람, 배, 차오르는 물
 weather(){const M=MAPS[this.map],n=this.n,N=this.c.length;this.change();if(this.rain)this.rain--;if(M.rain&&n%(M.rain>1?M.rain:10)==4){this.rain=4;this.on('rain',{})}
  if(M.wind&&n%3==2||M.wind>1&&!this.wind){this.wind=(this.rng()<.5?-1:1)*(110+this.rng()*120|0);this.on('wind',{w:this.wind})}
  if(M.boat&&n%8==5){this.boat=1;this.rect(688,811,386,H-386,0,9);this.on('boat',{on:1})}if(M.boat&&this.boat&&n%8==0){this.boat=0;this.rect(680,820,380,H-380,9,0);this.on('boat',{on:0})}
  if(!M.W&&!M.ops&&!M.scale&&n>=(M.early||(M.st?10:N==2?14:20))&&n%2==0&&SEA>455){SEA-=16;this.on('flood',{first:SEA==SEA0-16})}}
 // 땅이 바뀌어 발밑이 비면 떨어진다
 wake(){for(const c of this.alive)if(!c.wet&&c.sleep&&!this.ground(c)){c.sleep=false;c.st=0;c.vx=c.vy=0}}
 // 얼음, 지층, 모래처럼 땅 자체가 변하는 일
 change(){const M=this.M,n=this.n,N=this.c.length;let hit=0;if(!n)return;
  if(M.melt&&n%2==0){for(let x=0;x<W;x++){const y=this.top(x);if(y!=null&&this.m[y*W+x]==4)for(let j=y;j<y+M.melt&&this.m[j*W+x]==4;j++)this.m[j*W+x]=0}hit=1;this.on('melt',{})}
  if(M.freeze){const[a,b]=M.freeze;if(n%8==2){this.rect(a,b,SEA-34,44,0,4);this.ice=1;hit=1;this.on('freeze',{on:1,x:(a+b)/2})}if(n%8==7&&this.ice){for(let y=SEA-34;y<SEA+10;y++)for(let x=a;x<=b;x++)if(this.m[y*W+x]==4)this.m[y*W+x]=0;this.ice=0;hit=1;this.on('freeze',{on:0,x:(a+b)/2})}}
  if(M.logs&&n%3==1){const[a,b]=M.logs,x=a+this.rng()*(b-a)|0,log=this.rng()<.65;if(log){this.rect(x-52,x+52,SEA-32,22,0,6);hit=1}this.on(log?'log':'rock',{x})}
  if(M.basalt&&n%6==4){const[a,b]=M.basalt,y=n<8?572:530;this.rect(a,b,y,H-y,0,10);if(this.m0){for(let j=y;j<H;j++)for(let x=a;x<=b;x++)if(!this.m0[j*W+x])this.m0[j*W+x]=10}if(n<14){hit=1;this.on('basalt',{x:(a+b)/2})}}
  if(M.scale&&n%N==0){const d=[0,0];for(const c of this.alive)d[c.team]+=c.dmg;const t=Math.sign(d[1]-d[0]);if(t){this.shift(0,W/2|0,-t*13);this.shift(W/2|0,W,t*13);this.tilt+=t;hit=1;this.on('scale',{t})}}
  if(M.wt)this.kg=1+(n/N|0)%3;if(M.rule)this.rule=(n/N|0)%2;
  if(M.ratio&&n>=M.ratio&&this.over<0){const q=this.ratio();this.over=q>=50?0:1;this.on('ratio',{q})}
  if(hit)this.wake()}
 shift(a,b,d){for(let x=a;x<b;x++){if(d>0){for(let y=H-1;y>=d;y--)this.m[y*W+x]=this.m[(y-d)*W+x];for(let y=0;y<d;y++)this.m[y*W+x]=0}else for(let y=0;y<H+d;y++)this.m[y*W+x]=this.m[(y-d)*W+x]}for(const c of this.alive)if(!c.wet&&c.x>=a&&c.x<b)c.y+=d}
 // 왼쪽 땅이 차지하는 비율(%)
 ratio(){let l=0,r=0;for(let y=0;y<SEA;y+=4)for(let x=0;x<W;x+=4)if(this.m[y*W+x])x<W/2?l++:r++;return Math.round(l/(l+r||1)*100)}
 // 모래는 쌓이지 못하고 흘러내린다
 settle(a,b){for(let k=0;k<40;k++){let mv=0;for(let x=Math.max(1,a|0);x<Math.min(W-1,b);x++){const y=this.top(x);if(y==null||this.m[y*W+x]!=7)continue;for(const d of k%2?[1,-1]:[-1,1]){const z=this.top(x+d)??SEA;if(z-y>5){for(let i=0;i<2;i++){this.m[(y+i)*W+x]=0;if(z-1-i<SEA-9)this.m[(z-1-i)*W+x+d]=7}mv++;break}}}if(!mv)break}this.wake()}
 // 작전: 어느 땅으로 가야 하는지 정하고, 차례가 두 번씩 돌면 정말 벌어진다
 eta(x,z,s=0){let m=99;for(let[a,b]of this.zones[z]){const k=(b-a)*s;a+=k;b-=k;if(x>=a&&x<=b)return 0;const q=x<a?a:b,e=v=>this.eta0[Math.min(this.eta0.length-1,Math.max(0,Math.round(v/10)))];m=Math.min(m,Math.abs(e(x)-e(q)))}return m}
 inZone(c,z){return this.zones[z].some(([a,b])=>c.x>=a&&c.x<=b)&&(z!='고원'||c.y<420)}
 plan(){if(!this.m0||this.order||this.n<this.opAt||this.over>=0)return;const A=this.alive,O=this.M.ops,one=O.length<2,ok=o=>(one||o.k!=this.last)&&(o.out||A.every(c=>this.eta(Math.round(c.x),o.z)<4.1*(o.r||2))),W0=O.filter(o=>!o.gift&&(this.map!=6||o.k!='tide')),d=W0.filter(ok),L=O.find(o=>o.k==this.last),s=this.crate||!L||L.gift?[]:O.filter(o=>o.gift&&A.every(c=>this.eta(Math.round(c.x),o.z)<11)),r=this.rng(),r2=this.rng(),r3=this.rng();let o;if(this.map==6&&this.last!='tide'&&A.some(c=>this.inZone(c,'갯벌')))o=O[3];else if(d.length&&(r<.8||!s.length))o=d[r2*d.length|0];else if(s.length)o=s[r2*s.length|0];else{const q=W0.filter(q=>one||q.k!=this.last);o=q[r2*q.length|0]}
  this.last=o.k;this.order={...o,due:this.n+(o.r||2)*this.c.length,dir:r3<.5?-1:1};this.on('order',this.order)}
 safe(c,o){return o.fx=='flood'?c.y<SEA0-176:o.out?!this.inZone(c,o.z):this.inZone(c,o.z)&&(o.z!='동굴'&&o.z!='cave'||this.roofed(c))||(o.fx=='hit'||o.fx=='blow')&&this.roofed(c)}
 roofed(c){for(let y=c.y-CR-6|0;y>0;y--)if(this.at(c.x,y)&&this.at(c.x-14,y)&&this.at(c.x+14,y))return true;return false}
 strike(){const o=this.order;this.order=null;this.hz={...o,t:0,hit:0};this.opAt=this.n+2;this.n++;this.t=0;this.hits=0;this.pads=[];this.on('strike',this.hz);return'strike'}
 hazard(){const h=this.hz;h.t+=DT;const k=h.fx,t=h.t,sm=u=>u*u*(3-2*u),c1=u=>Math.min(1,Math.max(0,u));
  if(k=='flood')SEA=SEA0-180*sm(c1(t/1.5))*(1-sm(c1((t-2.5)/1.2)));
  if(!h.hit&&t>(k=='drown'?1.1:k=='blow'?.9:.8)){h.hit=1;h.ok=this.alive.filter(c=>this.safe(c,h)).map(c=>c.i);
   if(k!='flood'&&!h.gift)for(const c of this.alive){if(h.ok.includes(c.i))continue;if(k=='drown'){this.sink(c);continue}if(k=='cut')continue;if(c.dmg>=60&&k!='quake'&&k!='drop'){this.on('struck',{c,k:h.k});c.ko=1;this.sink(c);c.ko=0;continue}
    c.dmg=Math.min(150,c.dmg+(k=='hit'?55:20)+(this.n*60/this.c.length/10|0));c.sleep=false;c.st=0;const dir=h.to=='mid'?Math.sign(W/2-c.x)||1:h.to=='rim'?Math.sign(c.x-W/2)||1:h.to=='hill'?(this.zones[h.z].reduce((m,[a,b])=>Math.abs((a+b)/2-c.x)<Math.abs(m-c.x)?(a+b)/2:m,1e9)<c.x?1:-1):h.dir;c.vx=k=='hit'?(this.rng()<.5?-1:1)*(230+c.dmg*2):k=='drop'?0:dir*((k=='quake'?300:430)+c.dmg*3);c.vy=k=='hit'?-430:k=='drop'?0:k=='quake'?-240:-340;c.y-=4;this.on('struck',{c,k:h.k})}
   if(k=='cut'||k=='drop'){for(const[a,b]of this.zones[h.z])if(k=='drop'){for(let x=a;x<=b;x++){for(let y=H-1;y>=64;y--)this.m[y*W+x]=this.m[(y-64)*W+x];for(let y=0;y<64;y++)this.m[y*W+x]=0}}else for(let y=0;y<H;y++)for(let x=a;x<=b;x++)this.m[y*W+x]=0;
    for(const[a,b]of this.M.dep?[this.M.dep,[W-1-this.M.dep[1],W-1-this.M.dep[0]]]:[]){for(let x=a;x<=b;x++){const y=this.top(x);if(y!=null){const q=26*Math.sin(Math.PI*(x-a)/(b-a))|0;for(let j=y-q;j<y;j++)this.m[j*W+x]=this.m[y*W+x]}}for(const c of this.alive)for(let i=0;i<40&&!c.wet&&this.hitG(c.x,c.y);i++)c.y--}
    this.on('ground',h);for(const c of this.alive)if(!c.wet&&!this.ground(c)){c.sleep=false;c.st=0}}
   if(h.gift){const x=h.gift;this.crate={x,y:this.top(x)??SEA-20}}}
  this.wind=k=='blow'&&t<2.2?h.dir*420:0;if(t>(k=='flood'?3.8:h.gift?1:2.6)){this.hz=null;this.wind=0;SEA=SEA0;if(!h.gift&&k!='drop'){this.m.set(this.m0);for(const c of this.alive)if(!c.wet)for(let i=0;i<260&&this.hitG(c.x,c.y);i++)c.y--}if(this.crate)this.crate.y=this.top(this.crate.x)??this.crate.y;this.on('calm',h)}}
 take(c){const q=this.crate;if(q&&!c.wet&&Math.abs(q.x-c.x)<46&&Math.abs(q.y-c.y-CR)<50){this.crate=null;c.power=1;c.dmg=Math.max(0,c.dmg-40);this.on('crate',{c,x:q.x,y:q.y})}}
 get alive(){return this.c.filter(c=>c.lives>0)}
 top(x,from=0){x=Math.round(x);if(x<0||x>=W)return null;for(let y=from;y<SEA-8;y++)if(this.m[y*W+x])return y;return null}
 at(x,y){x|=0;y|=0;return x>=0&&x<W&&y>=0&&y<H?this.m[y*W+x]:0}
 disc(a,b,r){for(let y=Math.max(0,b-r|0);y<=Math.min(H-1,b+r);y++)for(let x=Math.max(0,a-r|0);x<=Math.min(W-1,a+r);x++){const k=this.m[y*W+x],q=CUT[k]||1;if(k&&k!=9&&(x-a)**2+(y-b)**2<r*r*q*q)this.m[y*W+x]=0}}
 norm(x,y,r){let a=0,b=0;for(let k=0;k<16;k++){const u=Math.cos(k*.3927),v=Math.sin(k*.3927);if(this.at(x+u*r,y+v*r)){a-=u;b-=v}}const l=Math.hypot(a,b);return l>.01?[a/l,b/l]:null}
 hitG(x,y){for(let k=0;k<16;k++)if(this.at(x+Math.cos(k*.3927)*31.5,y+Math.sin(k*.3927)*31.5))return true;return false}
 matOf(c){for(let y=c.y+CR-8|0;y<c.y+CR+16;y++){const k=this.at(c.x,y);if(k)return k}return this.at(c.x-18,c.y+CR)||this.at(c.x+18,c.y+CR)||1}
 // 땅을 따라 dx 만큼. 2씩 나누어 오르내린다
 // 땅에 박힌 몸은 위로 올리고, 양쪽이 다 막힌 구덩이면 이번 차례에 기어오를 수 있게 한다
 free(c){c.pit=null;if(!this.m||c.wet||c.lives<=0)return;const y=c.y;let i=0;while(this.hitG(c.x,c.y)&&i++<160)c.y--;if(this.hitG(c.x,c.y))c.y=y;const open=d=>{const g={x:c.x,y:c.y,acc:0,slope:0};for(let k=0;k<20;k++){const r=this.move(g,d*2);if(r=='air')return true;if(r=='wall')return false}return true};if(!open(-1)&&!open(1))c.pit=c.x}
 move(o,dx){const up=o.pit!=null&&Math.abs(o.x-o.pit)<80?60:7;o.acc+=dx;if(Math.abs(o.acc)>=2)for(let i=0;i<16&&this.hitG(o.x,o.y);i++)o.y--;while(Math.abs(o.acc)>=2){const s=Math.sign(o.acc)*2;o.acc-=s;const y0=o.y;o.x+=s;let i=0;while(this.hitG(o.x,o.y)&&i<up){o.y--;i++}if(i==up&&this.hitG(o.x,o.y)){o.x-=s;o.y=y0;o.acc=0;o.slope=1;return'wall'}if(!i){while(!this.hitG(o.x,o.y+1)&&i<9){o.y++;i++}if(i==9){o.acc=0;return'air'}}o.slope+=((y0-o.y)/2-o.slope)*.12}return'ok'}
 // 내 차례에 걷기. 걷는 동안에만 시간이 준다
 walk(c,dir){if(!c.sleep){c.wv=0;return'air'}if(c.walkT<=0)dir=0;const k=this.matOf(c),q=MT[k],up=c.slope*Math.sign(dir||c.wv),v=q.v*(MAPS[this.map].sp||1)*(up>0?1/(1+1.3*up):Math.min(1.35,1-.35*up));c.mat=k;c.up=up;if(dir){c.walkT=Math.max(0,c.walkT-DT);c.dir=dir}c.wv+=(dir*v-c.wv)*(1-Math.exp(-DT*(k==4?1.7:16)));if(!dir&&Math.abs(c.wv)<5){c.wv=0;return'stop'}const r=this.move(c,c.wv*DT);if(r=='air'&&!c.ghost){c.sleep=false;c.vx=c.wv;c.vy=0;c.wv=0;c.st=0}if(r=='wall')c.wv=0;if(!c.ghost&&c.sleep){this.eat(c);this.take(c);if(this.onPad(c,c.dir*250))return'air'}return r}
 eat(c){for(const f of this.food)if(f.on&&Math.abs(f.x-c.x)<30&&Math.abs(f.y-c.y-CR)<40){f.on=0;const d=c.dmg;c.dmg=Math.max(0,c.dmg-35);this.on('food',{c,f,d:d-c.dmg})}}
 onPad(c,vx){const q=this.pads.find(q=>Math.abs(q.x-c.x)<24&&Math.abs(q.y-c.y-CR)<16);if(!q)return false;this.launch(c,vx,-640);this.on('pad',{c,q});return true}
 launch(c,vx,vy){c.sleep=false;c.st=0;c.vx=vx;c.vy=vy;c.y-=4;c.wv=0;c.spring=3}
 goTo(c,q){if(c.wet)return true;if(!c.sleep){this.t=0;this.body(c);return false}if(q.d&&c.walkT>0&&(q.x-c.x)*q.d>2&&!q.stuck){if(this.walk(c,q.d)=='wall')q.stuck=1;return false}return this.walk(c,0)=='stop'&&c.sleep}
 far(dmg){return Math.min(700,150+dmg*4)}
 // 밀고 끌기 한 걸음. 미리 보기와 진짜가 같은 길을 쓴다
 slide(o,s){const k=MT[this.matOf(o)].k,x0=o.x,r=this.move(o,s.dir*350*DT),d=Math.abs(o.x-x0);s.left-=d*k*(this.rain?.55:1)*(1+Math.max(0,o.slope)*.8);if(r!='ok')return r;if(s.stop!=null&&(s.stop-o.x)*s.dir<82)return'end';return s.left<=0?'end':'ok'}
 // 밀거나 끌면 어디까지 갈까
 guess(c,dir,stop){const o={x:c.x,y:c.y,acc:0,slope:0},s={dir,left:this.far(c.dmg),stop};let r='ok',i=0;while(r=='ok'&&i++<900)r=this.slide(o,s);if(r=='air'){let vx=dir*330,vy=-40;for(i=0;i<500;i++){o.x+=vx*DT;vy+=GR*DT;o.y+=vy*DT;if(o.y>SEA-4)return{x:o.x,y:o.y,sea:true};const n=this.norm(o.x,o.y,CR-2);if(n){if(n[1]<-.5)break;vx=0;o.x+=n[0]*2;o.y+=Math.max(0,n[1])*2}}}return{x:o.x,y:o.y,sea:false,wall:r=='wall'}}
 dirs(c,t,w){const s=Math.sign(t.x-c.x)||1;return w==1?[s,null]:[-s,c.x]}
 shoot(ang,pow,w){const c=this.c[this.turn];c.wv=c.acc=0;this.t=0;this.hits=0;if(w>2){const k=c.ex.indexOf(w);if(k>=0)c.ex[k]=-1;if(w==3&&this.M.st)c.cd=2}this.pow=pow;this.again=!!WP[w].free&&!c.used;if(WP[w].free)c.used=1;this.pw=1;if(c.power&&w!=9&&!WP[w].free){c.power=0;this.pw=1.7}this.on('fire',{c,w});if(w==9){const t=this.rival(c);if(t){const m=Math.round((c.dmg+t.dmg)/2),o=[c.dmg,t.dmg];c.dmg=t.dmg=m;this.on('avg',{c,t,m,o})}return}
  this.p=this.ball(c,ang,pow,w)}
 rival(c){return this.alive.filter(q=>q.team!=c.team).sort((a,b)=>Math.abs(a.x-c.x)-Math.abs(b.x-c.x))[0]}
 // 거의 수평으로 쏘면 곧게 날아간다
 ball(c,ang,pow,w){const a=Math.cos(ang),b=-Math.sin(ang),v=this.speed(c,w)*pow;return{x:c.x+a*38,y:c.y-4+b*38,vx:a*v,vy:b*v,w,t:0,i:c.i,g:w==16?0:Math.abs(b)<.045?.18:1,b:w==15?3:0,x0:c.x,pow}}
 flyStep(p){const M=this.M;p.vy+=GR*p.g*DT;p.vx+=this.wind*DT;
  if(M.fall&&p.x>M.fall[0]&&p.x<M.fall[1]&&p.y>M.fall[2])p.vy+=3600*DT;
  if(M.mag)for(const[x,y,f]of M.mag){const a=x-p.x,b=y-p.y,l=Math.hypot(a,b);if(l<330){const q=f*(1-l/330)*DT/(l||1);p.vx+=a*q;p.vy+=b*q}}
  if(M.glass&&p.w==16&&!p.bent&&p.x>M.glass[0]&&p.x<M.glass[1]&&p.y>M.glass[2]&&p.y<M.glass[3]){p.bent=1;const v=Math.hypot(p.vx,p.vy),a=Math.atan2(p.vy,Math.abs(p.vx))+.85;p.vx=Math.sign(p.vx)*Math.cos(a)*v;p.vy=Math.sin(a)*v;if(p==this.p)this.on('bend',p)}
  if(p.w>11&&p.w<15&&!p.bent&&p.vy>=0){p.bent=1;const s=Math.sign(p.vx)||1;[p.vx,p.vy,p.g]=p.w==12?[0,620,1]:p.w==13?[-s*430,560,.3]:[s*560,420,.3];if(p==this.p)this.on('bend',p)}
  p.x+=p.vx*DT;p.y+=p.vy*DT;p.t+=DT}
 // 0 계속, 1 땅, 2 사람, 3 바다나 밖
 touch(p){const sw=this.M.sw;if(sw&&(sw[0]-p.x)**2+(sw[1]-p.y)**2<34**2)return 5;if(p.x<-300||p.x>W+300||p.y>SEA)return 3;for(const c of this.c)if(c.lives>0&&!c.wet&&(c.i!=p.i||p.t>.25)&&(c.x-p.x)**2+(c.y-p.y)**2<(CR+10)**2){p.hit=c;return 2}for(const d of this.dums)if(d.i%2!=p.i%2&&(d.x-p.x)**2+(d.y-p.y)**2<(CR+10)**2){p.dum=d;return 4}for(let k=0;k<8;k++)if(this.at(p.x+Math.cos(k*.7854)*7,p.y+Math.sin(k*.7854)*7)){if(p.b>0){p.b--;const n=this.norm(p.x,p.y,16)||[0,-1],d=p.vx*n[0]+p.vy*n[1];if(d<0){p.vx-=1.86*d*n[0];p.vy-=1.86*d*n[1]}p.x+=n[0]*9;p.y+=n[1]*9;if(p==this.p)this.on('bounce',p);return 0}return 1}return 0}
 near(p,i){let b=null,d=WP[1].r;for(const c of this.c){if(c.i==i||c.lives<=0||c.wet)continue;const l=p.hit==c?0:Math.hypot(c.x-p.x,c.y-p.y);if(l<d){d=l;b=c}}return b}
 step(){this.t+=DT;if(this.hz)this.hazard();if(this.crate)for(const c of this.alive)this.take(c);const p=this.p;if(p){if(p.dig)this.dig(p);else{this.flyStep(p);const k=this.touch(p);if(k)this.land(p,k)}}
  const s=this.sl;if(s){s.t+=DT;if(s.t>.18){const r=this.slide(s.c,s);if(r!='ok'){this.sl=null;const c=s.c;if(r=='air'){c.sleep=false;c.st=0;c.vx=s.dir*330;c.vy=-40}if(r=='wall')c.dmg+=8;this.on('let',{s,r})}}}
  for(const c of this.c)if(c.lives>0||c.wet)this.body(c)}
 land(p,k){const w=p.w,c=this.c[p.i],dir=Math.sign(p.vx)||1;this.p=null;if(k==4){this.dums=this.dums.filter(d=>d!=p.dum);this.on('fake',{...p.dum,by:p.i});return}
  if(w==7){if(p.x<0||p.x>W){this.on('plop',p);return}const y=Math.min(p.y+2,SEA-46)|0,x=p.x|0;this.rect(dir>0?x-30:x-210,dir>0?x+210:x+30,y,16,0,6);for(const q of this.alive)for(let i=0;i<30&&!q.wet&&this.hitG(q.x,q.y);i++)q.y--;this.on('plank',{x:x+dir*90,y});return}
  if(k==5){const t=this.rival(c),x=this.M.sw[0];this.on('switch',{x,y:this.M.sw[1]});if(t){this.hits++;t.dmg+=6;this.sl={c:t,by:p.i,w:2,mag:[x,this.M.sw[1]],dir:Math.sign(x-t.x)||1,stop:null,left:this.far(t.dmg)+120,t:0};t.acc=t.slope=0;t.sleep=true;this.on('grab',this.sl)}return}
  if(k==3){this.on('plop',p);return}if(w==0||w==8||w>10){this.blast(p);return}
  if(w==5){if(k==2){p.hit.dmg+=14;this.hits++;this.on('drillhit',{c:p.hit})}const s=Math.hypot(p.vx,p.vy)||1;p.dx=p.vx/s;p.dy=Math.min(.5,Math.max(-.3,p.vy/s));p.dig=330;this.p=p;this.on('dig',p);return}
  if(w==4||w==10){const o={x:p.x,y:p.y};for(let i=0;i<60;i++){const n=this.norm(o.x,o.y,CR);if(!n)break;o.x+=n[0]*2;o.y+=n[1]*2}const t=this.top(o.x,Math.max(0,o.y|0));if(t==null){this.on('plop',p);return}for(const q of this.alive)if(q!=c&&Math.hypot(q.x-o.x,q.y-o.y)<CR*2)o.x+=(Math.sign(o.x-q.x)||1)*CR*1.3;if(w==10){this.dums=this.dums.filter(d=>d.i!=c.i);const d={i:c.i,x:o.x,y:(this.top(o.x,Math.max(0,o.y-20|0))??t)-CR};this.dums.push(d);this.on('dum',{c,d});return}const from={x:c.x,y:c.y};c.x=o.x;c.y=o.y;c.vx=c.vy=0;c.sleep=false;c.st=0;this.on('move',{c,from});return}
  const t=this.near(p,p.i);if(w==3&&!t){const y=this.top(p.x,Math.max(0,p.y-30|0));if(y==null){this.on('plop',p);return}this.pads=[...this.pads.slice(-3),{x:p.x,y,t:0}];this.on('padset',{x:p.x,y});return}
  if(!t){this.on('slap',p);return}this.hits+=t.team!=c.team;if(w==3){t.dmg+=WP[3].dmg;this.launch(t,(Math.sign(t.x-c.x)||1)*(170+t.dmg*2.4),-690);this.on('sprung',{c:t});return}
  if(w==6){t.glue=1;t.dmg+=WP[6].dmg;this.on('glue',{c:t});return}
  const[d,stop]=this.dirs(c,t,w);this.sl={c:t,by:p.i,w,dir:d,stop,left:this.far(t.dmg)*this.pw,t:0};t.acc=t.slope=0;t.sleep=true;t.dmg+=WP[w].dmg;this.on('grab',this.sl)}
 // 땅속을 뚫고 나아간다. 걸어 다닐 만큼 넓다
 dig(p){const d=430*DT;p.x+=p.dx*d;p.y+=p.dy*d;p.dig-=d;p.t+=DT;this.disc(p.x,p.y,42);this.on('digging',p);for(const q of this.alive)if(q.i!=p.i&&q!=p.hit&&Math.hypot(q.x-p.x,q.y-p.y)<CR+30){p.hit=q;q.dmg+=14;q.sleep=false;this.hits++;this.on('drillhit',{c:q})}if(p.dig<=0||p.x<0||p.x>W||p.y>SEA-20){this.p=null;this.on('dug',p)}}
 // 어디에 얼마나 터지나. 컴퓨터의 생각과 진짜가 같이 쓴다
 spots(w,x,y,p){const q=WP[w],o={x,y,r:q.r||120,cut:q.cut||60,dmg:q.dmg||40};
  if(w==8&&this.M.wt){const k=[.7,1,1.4][this.kg-1];return[{...o,r:o.r*k,cut:o.cut*k,dmg:o.dmg*k}]}
  if(w==11)return[{...o,dmg:18+62*p.pow*p.pow,r:110+40*p.pow,cut:40+40*p.pow}];
  if(w>11&&w<17)return[{...o,dmg:50,cut:55}];
  if(w==17)return[-95,0,95].map(d=>({...o,x:x+d,y:this.top(x+d)??y,r:80,cut:34,dmg:30}));
  if(w==18)return[{...o,r:88,cut:34,dmg:62,col:1}];
  if(w==19)return[{...o,dmg:46},{...o,x:W-1-x,y:this.top(W-1-x,Math.max(0,y-160))??y,dmg:46}];
  if(w==20)return[{...o,r:133,cut:100,dmg:38}];if(w==21)return[{...o,r:83,cut:50,dmg:74}];
  if(w==22)return[{...o,r:165,cut:0,dmg:58,ring:60}];if(w==23)return[{...o,r:200,cut:0,dmg:34,flat:1}];return[o]}
 harm(o,c,hit){const l=hit?0:Math.hypot(c.x-o.x,c.y-o.y);if(l>o.r||o.ring&&l<o.ring||o.col&&Math.abs(c.x-o.x)>62)return 0;return o.ring||o.flat?.8:1-l/o.r*.6}
 blast(p){const M=this.M,kd=M.rule?(Math.abs(p.x-p.x0)>=450)==(this.rule==0)?1.7:.5:1;if(M.rule)this.on('rule',{p,ok:kd>1});for(const o of this.spots(p.w,p.x,p.y,p)){const hit=[];if(o.cut)this.disc(o.x,o.y-14,o.cut);
   if(o.col)for(let y=0;y<H;y++)for(let x=Math.max(0,o.x-26|0);x<=Math.min(W-1,o.x+26);x++)if(y>o.y-40&&y<o.y+130)this.m[y*W+x]=0;
   if(o.ring)for(let y=Math.max(0,o.y-130|0);y<Math.min(H,o.y+130);y++)for(let x=Math.max(0,o.x-130|0);x<=Math.min(W-1,o.x+130);x++){const l=Math.hypot(x-o.x,y-o.y);if(l<125&&l>88)this.m[y*W+x]=0}
   if(o.flat)for(let x=Math.max(0,o.x-150|0);x<=Math.min(W-1,o.x+150);x++){const t=this.top(x,Math.max(0,o.y-120|0));if(t!=null)for(let y=t;y<t+26;y++)this.m[y*W+x]=0}
   let best=0;for(const c of this.c){if(c.lives<=0||c.wet)continue;const f=this.harm(o,c,p.hit==c);if(!f)continue;best=Math.max(best,f);c.dmg=Math.min(150,c.dmg+Math.round(o.dmg*f*this.pw*kd));c.vx=(Math.sign(c.x-o.x)||1)*70*f;c.vy=-190*f;c.sleep=false;c.st=0;hit.push(c);if(c.team!=p.i%2)this.hits++}
   this.on('blast',{w:p.w,x:o.x,y:o.y,hit,best,r:o.r,cut:o.cut,o});if(M.ko)for(const c of hit)if(c.dmg>=M.ko&&!c.wet){c.ko=1;this.sink(c);c.ko=0}}
  if(M.settle)this.settle(p.x-190,p.x+190);this.wake()}
 body(c){if(c.wet){c.wet+=DT;if(c.wet>.5&&c.lives>0&&!this.hz)this.back(c);return}if(this.sl&&this.sl.c==c)return;if(c.sleep){if(c.y>SEA-4){this.sink(c);return}if(!this.ground(c))c.sleep=false;else return}
  c.vy+=GR*DT;if(c.chute){c.vy=Math.min(c.vy,330);c.vx=0}const s=Math.hypot(c.vx,c.vy);if(s>1100){c.vx*=1100/s;c.vy*=1100/s}c.x+=c.vx*DT;c.y+=c.vy*DT;c.rot+=c.vx*DT/CR*.8;
  if(c.y>SEA-4){this.sink(c);return}
  const n=this.norm(c.x,c.y,CR);if(n){if(c.chute){c.chute=false;c.vx=c.vy=0}for(let i=0;i<14;i++){const q=this.norm(c.x,c.y,CR-.6);if(!q)break;c.x+=q[0]*1.2;c.y+=q[1]*1.2}const d=c.vx*n[0]+c.vy*n[1];if(d<-200&&c.spring>0&&n[1]<-.3){c.spring--;c.vx-=1.72*d*n[0];c.vy-=1.72*d*n[1];c.vx*=.85;this.on('boing',{c,n:3-c.spring});return}if(d<0){const e=d<-140?1.35:1;c.vx-=e*d*n[0];c.vy-=e*d*n[1];if(d<-160)this.on('bump',{c,v:-d})}
   const sp=Math.hypot(c.vx,c.vy),ice=this.matOf(c)==4,f=n[1]<-.55?(ice?.992:sp<85?.88:.965):.99;c.vx*=f;if(n[1]<-.3)c.vy*=f;if(sp<48){c.st+=DT;if(c.st>.16)this.rest(c)}else c.st=0}if(this.t>7&&!c.sleep&&!this.p&&(this.ground(c)||this.t>9))this.rest(c)}
 rest(c){c.spring=0;c.sleep=true;c.vx=c.vy=c.rot=c.wv=c.slope=0}
 sink(c){c.wet=.001;const sv=MAPS[this.map].fisher&&!c.saved;if(sv)c.saved=1;else c.lives--;c.glue=0;this.rest(c);const a=this.alive;if(!a.some(q=>q.team==0))this.over=1;else if(!a.some(q=>q.team==1))this.over=0;this.on('splash',{c,sv})}
 ground(c){for(let k=3;k<14;k++){const a=k*.1848;if(this.at(c.x+Math.cos(a)*(CR+2),c.y+Math.sin(a)*(CR+2)))return true}return false}
 back(c){let b=null,bd=1e9;for(let x=60;x<W-60;x+=5){const y=this.top(x);if(y==null||y<160||this.top(x-26)==null||this.top(x+26)==null||this.at(x,y)==6||this.c.some(o=>o!=c&&o.lives>0&&Math.abs(x-o.x)<100))continue;const d=Math.abs(x-c.home);if(d<bd){bd=d;b=[x,y]}}if(!b){const x=c.home;for(let y=SEA-60;y<H;y++)for(let i=x-50;i<=x+50;i++)this.m[y*W+i]=1;this.on('raft',{x});b=[x,SEA-60]}Object.assign(c,{x:b[0],y:b[1]-CR-150,vx:0,vy:0,rot:0,dmg:0,wet:0,sleep:false,chute:true,st:0,wv:0});this.on('back',{c})}
 get calm(){return!this.p&&!this.sl&&!this.hz&&(this.over>=0||this.c.every(c=>c.lives<=0||c.sleep&&!c.wet))}
 next(){if(this.over>=0)return;if(this.again){this.again=false;if(this.order)this.order.due++;const c=this.c[this.turn];if(!c.wet&&c.lives>0){this.n++;this.t=0;return}}if(this.order&&this.n+1>=this.order.due)return this.strike();for(const d of this.dums){const y=this.top(d.x,Math.max(0,d.y|0));if(y==null)d.gone=1;else d.y=y-CR}this.dums=this.dums.filter(d=>!d.gone&&this.c[d.i].lives>0);for(const q of this.pads)q.y=this.top(q.x,Math.max(0,q.y-4|0))??-99;this.pads=this.pads.filter(q=>q.y>0);const t=1-this.turn%2,N=this.c.length;let i=this.ptr[t];for(let k=1;k<=N/2;k++){const j=(this.ptr[t]+k*2)%N;if(this.c[j].lives>0){i=j;break}}if(this.c[i].lives<=0)i=this.c.findIndex(c=>c.team==t&&c.lives>0);this.ptr[t]=i;this.turn=i;this.n++;this.t=0;this.ready();this.weather();this.plan()}
 trace(c,ang,pow,max=4,dt=2,w=0){const pts=[],p=this.ball(c,ang,pow,w);for(let k=0;k<max/DT;k++){this.flyStep(p);if(k%5==0)pts.push([p.x,p.y]);if(k%dt==0){const q=this.touch(p);if(q)return{x:p.x,y:p.y,q,hit:p.hit,pts}}}return{x:p.x,y:p.y,q:3,pts}}
 arc(c,dir){const o={x:c.x,y:c.y-6},v={x:dir*(170+(c.dmg+8)*2.4),y:-690};let b=3;for(let i=0;i<700;i++){v.y+=GR*DT;o.x+=v.x*DT;o.y+=v.y*DT;if(o.y>SEA-4)return{x:o.x,y:o.y,sea:true};const n=this.norm(o.x,o.y,CR-2);if(n&&i>20){const d=v.x*n[0]+v.y*n[1];if(d<0){if(d<-200&&b-->0&&n[1]<-.3){v.x=(v.x-1.72*d*n[0])*.85;v.y-=1.72*d*n[1]}else if(n[1]<-.5)break;else{v.x-=d*n[0];v.y-=d*n[1]}}o.x+=n[0]*3;o.y+=n[1]*3}}return{x:o.x,y:o.y,sea:false}}
 // 컴퓨터의 생각: 걸어갈 수 있는 자리마다 쏴 보고 가장 좋은 것을 고른다
 think(err,rnd,o={}){const c=this.c[this.turn],foes=this.alive.filter(q=>q.team!=c.team),pos=[{x:c.x,y:c.y,d:0,t:0}],memo={};
  for(const d of[-1,1]){const g={x:c.x,y:c.y,acc:0,slope:0,wv:0,walkT:o.walk??3,sleep:true,ghost:1,pit:c.pit};for(let k=1;k<=(o.walk??3)/DT;k++){const r=this.walk(g,d);if(r=='air'){const y=this.top(g.x,Math.max(0,g.y+CR-4|0));if(y==null||this.top(g.x+d*30,Math.max(0,g.y|0))==null){if(pos.at(-1).d==d)pos.pop();break}g.y=y-CR;for(let i=0;i<30&&this.hitG(g.x,g.y);i++)g.y--}if(r=='wall')break;if(k%85==0)pos.push({x:g.x,y:g.y,d,t:k*DT})}}
  const od=this.order;if(od&&rnd()>(od.gift?.45:.1+.05*err)){const e=p=>od.out?(this.inZone({x:p.x,y:p.y},od.z)?9-p.t:0):this.eta(p.x,od.z,.22),m=Math.min(...pos.map(e)),k=pos.filter(p=>e(p)<=m+.35);pos.length=0;pos.push(...k)}
  const val=(q,at,w)=>{const s=Math.sign(q.x-at.x)||1,key=q.i+','+s+','+w,dir=w==1?s:-s,g=memo[key+(w==2?at.x:'')]??=this.guess(q,dir,w==2?at.x:null);const v=g.sea?100+(q.lives==1?30:0):od&&!od.gift&&!od.out&&this.inZone(q,od.z)&&!this.inZone({x:g.x,y:0},od.z)?46:Math.min(12,Math.abs(g.x-q.x)*.04)+q.dmg*.03;return q.team==c.team?(g.sea?-150:-10):v};
  const ex=c.ex.filter(w=>w>2&&this.can(c,w)),has=w=>ex.includes(w),foe=this.rival(c),sd=Math.sign(foe.x-c.x)||1,edge=x=>{let l=0,q=0;while(l<160&&this.top(x-l)!=null)l+=8;while(q<160&&this.top(x+q)!=null)q+=8;return Math.min(l,q)},at0={x:c.x,y:c.y,d:0,t:0},grid=(w,f,n=40)=>{let b=null;for(let k=0;k<n;k++){const a=(20+rnd()*60)*Math.PI/180,r=rnd()<.75==sd>0?a:Math.PI-a,p=.25+rnd()*.7,q=this.trace(c,r,p,3.4,3,w);const v=f(q);if(v>0&&(!b||v>b.v))b={v,a:r,p,w,...at0}}return b};
  if(has(9)&&c.dmg>foe.dmg+30)return{...at0,a:1.57,p:.5,w:9,v:50};
  if(has(4)&&!od&&(c.dmg>50&&edge(c.x)<90||rnd()<.25)){const b=grid(4,q=>q.q==1?edge(q.x)+(Math.abs(q.x-foe.x)<650?30:0)-(Math.abs(q.x-c.x)<90?200:0):0);if(b&&b.v>90)return b}
  if(has(10)&&rnd()<.4){const b=grid(10,q=>q.q==1?300-Math.abs(q.x-c.x-sd*110):0);if(b)return b}
  if(has(7)&&rnd()<.3){const b=grid(7,q=>q.x>0&&q.x<W?300-Math.abs(q.x-c.x-sd*190):0);if(b)return b}
  const fk=this.dums.find(d=>d.i%2!=c.team);if(fk&&rnd()<.5)foes.push({...fk,i:99,team:1-c.team,dmg:40,lives:2});
  let best=null;for(const at of pos){const sides=new Set(foes.map(f=>Math.sign(f.x-at.x)||1)),me={...at,i:c.i};for(const s of sides)for(let a=9;a<=84;a+=7.5)for(let p=.28;p<=1.001;p+=.065){const r=(s>0?a:180-a)*Math.PI/180,q=this.trace(me,r,p,3.4,3);if(q.q==3)continue;const t=this.near({x:q.x,y:q.y,hit:q.hit==c?null:q.hit},c.i);let v0=0,mind=1e9;for(const f of this.alive){const fx=f==c?at.x:f.x,fy=f==c?at.y:f.y,l=q.hit==f?0:Math.hypot(fx-q.x,fy-q.y);if(f.team!=c.team)mind=Math.min(mind,l);if(l<WP[0].r){const z=36*(1-l/WP[0].r*.6);v0+=f.team==c.team?-z*1.4:z*(f.dmg>95?.4:1.1)}}
    for(const w of[...[0,1,2].slice(0,this.base),...ex.filter(w=>w==3||w==5||w==6)]){if(q.q==5){v0=0}let v=w==0?v0:w==3?(t?(t.team==c.team?-50:this.arc(t,Math.sign(t.x-at.x)||1).sea?92:16):-20):w==5?(t&&t.team!=c.team?24:-20):w==6?(t&&t.team!=c.team?26:-20):t?val(t,at,w):-20;if(q.q==5)v=w?-99:this.guess(foe,Math.sign(this.M.sw[0]-foe.x)||1,null).sea?104:14;v+=rnd()*12-at.t*1.5-mind*(v0>0||t?.02:.12)+(o.wish==w&&v>8?45:0);if(!best||v>best.v)best={v,a:r,p,w,x:at.x,d:at.d,t:at.t}}}}
  for(const w of ex.filter(w=>w>10||w==8&&this.M.st)){for(let k=0;k<46;k++){const at=pos[k%3?rnd()*pos.length|0:0];c.x=at.x;c.y=at.y;const a=(12+rnd()*68)*Math.PI/180,r=(rnd()<.85)==sd>0?a:Math.PI-a,p=.35+rnd()*.65,q=this.trace(c,r,p,4,3,w);if(q.q==3)continue;let v=10;for(const o of this.spots(w,q.x,q.y,{pow:p}))for(const f of this.alive){const h=this.harm(o,f,q.hit==f)*o.dmg;v+=f.team==c.team?-h*1.5:h*(f.dmg+h>=(this.M.ko||999)?2.2:1)}if(v>22&&(!best||v>best.v-26&&best.w<11||v>best.v))best={v,a:r,p,w,...at}}}c.x=at0.x;c.y=at0.y;
  const g=()=>(rnd()+rnd()+rnd()-1.5)*1.2;if(has(8)&&!(od&&this.M.st)&&(!best||best.v<26)){for(const s of[1,-1])for(let a=20;a<=75;a+=5)for(let p=.4;p<=1;p+=.05){const r=(s>0?a:180-a)*Math.PI/180,q=this.trace(c,r,p,4,3,8);if(q.q==3)continue;let v=0;for(const f of this.alive){const l=q.hit==f?0:Math.hypot(f.x-q.x,f.y-q.y);if(l<150)v+=(f.team==c.team?-1.5:1)*55*(1-l/250)}if(v>25&&(!best||v>best.v))best={v,a:r,p,w:8,...at0}}}if(!best||!this.can(c,best.w)){const f=foes[0],s=Math.sign(f.x-c.x)||1,l=(od?pos.at(-1):pos.filter(q=>q.d==s).at(-1))||pos[0];best={v:-99,a:s>0?.8:2.34,p:.95,w:0,x:l.x,d:l.d,t:l.t}}
  return{...best,a:Math.min(Math.PI,Math.max(0,best.a+g()*err*.075)),p:Math.min(1,Math.max(.2,best.p+g()*err*.05))}}
}
if(typeof module!='undefined')module.exports={Core,DT,WP,MAPS,W,H,CR,WALK,MT};
