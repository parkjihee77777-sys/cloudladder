/* 장난감 모형: 모두 코드로 빚는다. 바닥 가운데가 원점, 크기는 대략 1.2 */
const T=THREE,INK=0x3b1f3f;
const grad=new T.DataTexture(new Uint8Array([120,190,255]),3,1,T.LuminanceFormat);grad.minFilter=grad.magFilter=T.NearestFilter;grad.needsUpdate=true;
const toon=new T.MeshToonMaterial({vertexColors:true,gradientMap:grad});
const lineMat=(w,c=INK)=>{const m=new T.MeshBasicMaterial({color:c,side:T.BackSide});m.onBeforeCompile=s=>{s.vertexShader='#define LW '+w.toFixed(4)+'\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normalize(normal)*LW;').replace('#include <beginnormal_vertex>','vec3 objectNormal=normal;')};m.customProgramCacheKey=()=>'L'+w;return m};
const ink=lineMat(.032),glow=lineMat(.1,0xffffff),goldGlow=lineMat(.075,0xffc400);
const M4=new T.Matrix4(),Q=new T.Quaternion(),E3=new T.Euler(),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
function part(g,c,p=[0,0,0],r=[0,0,0],s=[1,1,1]){g=g.index?g.toNonIndexed():g.clone();if(typeof s=='number')s=[s,s,s];r=r||[0,0,0];
  M4.compose(V(...p),Q.setFromEuler(E3.set(...r)),V(...s));g.applyMatrix4(M4);const n=g.attributes.position.count,a=new Float32Array(n*3),k=new T.Color(c);
  for(let i=0;i<n;i++){a[i*3]=k.r;a[i*3+1]=k.g;a[i*3+2]=k.b}g.setAttribute('color',new T.BufferAttribute(a,3));g.deleteAttribute('uv');return g}
function merge(l){const o=new T.BufferGeometry();for(const k of['position','normal','color']){let n=0;l.forEach(g=>n+=g.attributes[k].array.length);const a=new Float32Array(n);n=0;l.forEach(g=>{a.set(g.attributes[k].array,n);n+=g.attributes[k].array.length});o.setAttribute(k,new T.BufferAttribute(a,3))}o.computeBoundingSphere();return o}
const gS=new T.SphereGeometry(1,20,14),gs=new T.SphereGeometry(1,10,8);
const S=(r,c,p,s=1,rot)=>part(r<.12?gs:gS,c,p,rot,(typeof s=='number'?[s,s,s]:s).map(v=>v*r));
function rgeo(w,h,d,r){const g=new T.BoxGeometry(w,h,d,6,6,6).toNonIndexed(),p=g.attributes.position,n=g.attributes.normal,a=V(),b=V();r=Math.min(r,w/2,h/2,d/2);
  for(let i=0;i<p.count;i++){a.fromBufferAttribute(p,i);b.set(Math.max(-w/2+r,Math.min(w/2-r,a.x)),Math.max(-h/2+r,Math.min(h/2-r,a.y)),Math.max(-d/2+r,Math.min(d/2-r,a.z)));
    const q=a.clone().sub(b);if(q.lengthSq()<1e-9)continue;q.normalize();p.setXYZ(i,b.x+q.x*r,b.y+q.y*r,b.z+q.z*r);n.setXYZ(i,q.x,q.y,q.z)}return g}
const B=(w,h,d,c,p,rot,r=.09)=>part(rgeo(w,h,d,r),c,p,rot);
const Cy=(a,b,h,c,p,rot,n=20)=>part(new T.CylinderGeometry(a,b,h,n),c,p,rot);
const To=(R,r,c,p,rot,arc=Math.PI*2)=>part(new T.TorusGeometry(R,r,8,26,arc),c,p,rot);
const Tube=(pts,r,c,n=18)=>part(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>V(...q))),n,r,8),c);
const PI=Math.PI,H=PI/2,BK=0x2c1836,WH=0xffffff;
const eyes=(y,z,dx=.17,r=.065)=>[-1,1].flatMap(k=>[S(r,BK,[dx*k,y,z],[1,1.15,.6]),S(r*.36,WH,[dx*k-r*.3,y+r*.45,z+r*.5])]);
const cheeks=(y,z,dx=.3,c=0xff9aa8)=>[-1,1].map(k=>S(.07,c,[dx*k,y,z],[1,.7,.5]));
/* 앉은 동물 인형 */
function animal(o){const c=o.c,b=o.b||0xfff3dc,l=[S(.38,c,[0,.36,0],[1,.95,.85]),S(.25,b,[0,.34,.17],[1,1.05,.7]),S(.42,c,[0,.9,.03],[1.06,.94,.94]),
  ...[-1,1].flatMap(k=>[S(.15,c,[.3*k,.12,.24],[.9,.8,1.2]),S(.12,c,[.38*k,.5,.14],[.85,1.3,.85],[0,0,.5*k])])];
  if(o.ear=='round')[-1,1].forEach(k=>l.push(S(.155,c,[.32*k,1.22,0]),S(.09,o.in||b,[.32*k,1.22,.1],[1,1,.6])));
  if(o.ear=='long')[-1,1].forEach(k=>l.push(S(.13,c,[.17*k,1.5,-.02],[.85,2.5,.6],[0,0,-.14*k]),S(.08,0xffb3c1,[.17*k,1.5,.06],[.7,2.6,.4],[0,0,-.14*k])));
  if(o.ear=='flop')[-1,1].forEach(k=>l.push(S(.16,o.in||0x8a5230,[.42*k,.96,.02],[.6,1.5,.9],[0,0,.25*k])));
  if(o.ear=='point')[-1,1].forEach(k=>l.push(part(new T.ConeGeometry(.17,.34,14),c,[.27*k,1.3,0],[0,0,-.3*k])));
  if(o.beak)l.push(S(.17,o.beak,[0,.8,.44],[1.15,.42,.9]));else if(o.muz!==0)l.push(S(.19,o.muz||b,[0,.79,.34],[1.1,.78,.7]),S(.062,o.nose||BK,[0,.86,.49],[1.25,.85,.7]));
  l.push(...eyes(.97,.4),...cheeks(.82,.37));return l.concat(o.x||[])}
const car=(c,x=[])=>[B(1.24,.36,.66,c,[0,.36,0],0,.14),B(.74,.36,.56,c,[-.05,.66,0],0,.13),B(.6,.2,.6,0xcdf3ff,[-.05,.68,0],0,.05),S(.07,0xffe46b,[.6,.4,.2]),S(.07,0xffe46b,[.6,.4,-.2]),
  ...[-1,1].flatMap(k=>[-.36,.36].flatMap(w=>[Cy(.19,.19,.15,BK,[w,.2,.3*k],[H,0,0]),Cy(.09,.09,.17,WH,[w,.2,.3*k],[H,0,0])])),...x];
const wheels=(xs,z=.3,r=.19)=>[-1,1].flatMap(k=>xs.flatMap(w=>[Cy(r,r,.15,BK,[w,r,z*k],[H,0,0]),Cy(r*.45,r*.45,.17,WH,[w,r,z*k],[H,0,0])]));
const ico=[];{const f=(1+Math.sqrt(5))/2;for(const a of[-1,1])for(const b of[-f,f])ico.push([0,a,b],[a,b,0],[b,0,a])}
const ball=(c,x)=>[S(.5,c,[0,.5,0]),...x];
const spots=c=>ico.map(n=>{const v=V(n[0]+.25*n[2],n[1],n[2]).normalize();return S(.165,c,[v.x*.37,.5+v.y*.37,v.z*.37])});
const pencil=(x=0,z=0,c=0x3d8bff)=>[Cy(.105,.105,.86,c,[x,.55,z],0,6),part(new T.ConeGeometry(.105,.22,6),0xffdca8,[x,1.09,z]),part(new T.ConeGeometry(.042,.09,6),c,[x,1.17,z]),Cy(.11,.11,.1,0xe9e9f2,[x,.16,z]),S(.11,0xff8fa3,[x,.1,z],[1,.9,1])];
const bow=(y,z,c=0xff4f7b,s=1)=>[...[-1,1].map(k=>S(.15*s,c,[.16*s*k,y+.02,z],[1.15,.75,.45],[0,0,.4*k])),S(.075*s,0xffd23f,[0,y,z+.05])];
const face=(y,z)=>[...eyes(y,z,.14,.05),...cheeks(y-.1,z-.03,.23),To(.055,.016,BK,[0,y-.09,z+.01],[0,0,PI],PI)];
const person=(shirt,x=[])=>[B(.56,.5,.4,shirt,[0,.34,0],0,.18),S(.36,0xffd3ad,[0,.86,0],[1.04,.98,.95]),...[-1,1].flatMap(k=>[S(.13,shirt,[.34*k,.42,.06],[.8,1.4,.9],[0,0,.5*k]),S(.09,0xffd3ad,[.42*k,.26,.1]),S(.13,0x51405e,[.15*k,.07,.05],[1,.6,1.4])]),...face(.87,.33),...x];
const robot=c=>[B(.74,.56,.5,c,[0,.5,0],0,.12),B(.6,.46,.46,0xf4f7ff,[0,1.02,0],0,.14),B(.46,.24,.1,0x2b2450,[0,1.04,.21],0,.05),S(.06,0x7dffcf,[-.12,1.05,.27]),S(.06,0x7dffcf,[.12,1.05,.27]),Cy(.02,.02,.16,BK,[0,1.3,0]),S(.07,0xffd23f,[0,1.4,0]),S(.1,0xffd23f,[0,.54,.25],[1,1,.4]),
  ...[-1,1].flatMap(k=>[B(.16,.4,.2,0xf4f7ff,[.46*k,.5,0],0,.08),S(.1,c,[.46*k,.27,.02]),B(.24,.22,.34,BK,[.18*k,.12,.03],0,.08)])];
const marb=(p,c,r)=>[S(r,c,p),S(r*.32,WH,[p[0]-r*.36,p[1]+r*.42,p[2]+r*.68])];
const KIT={
 bear:c=>animal({c:c||0xc98443,ear:'round'}),rabbit:()=>animal({c:0xfff0f4,ear:'long',b:WH}),duck:()=>animal({c:0xffd83d,beak:0xff8a1f,b:0xfff3b0}),
 puppy:()=>animal({c:0xf2c48a,ear:'flop',b:WH}),tiger:()=>animal({c:0xff9a2e,ear:'round',b:WH,x:[[-.1,1.28,.2],[0,1.3,.2],[.1,1.28,.2]].map(p=>B(.05,.16,.1,BK,p,[-.5,0,0],.02)).concat([-1,1].flatMap(k=>[.94,.82].map(y=>B(.14,.045,.1,BK,[.38*k,y,.2],[0,.6*k,0],.02))))}),
 elephant:()=>animal({c:0x93b4dc,muz:0,b:0xb9d1ee,x:[...[-1,1].flatMap(k=>[S(.27,0x93b4dc,[.48*k,.96,-.04],[1,1.15,.35]),S(.19,0xffb9c6,[.49*k,.95,.04],[1,1.15,.3])]),Tube([[0,.86,.38],[0,.7,.56],[0,.52,.58],[.04,.46,.7]],.085,0x93b4dc)]}),
 penguin:()=>animal({c:0x3a4a86,beak:0xffa51f,b:WH,x:[-1,1].map(k=>S(.2,WH,[.15*k,.93,.235],[1,1.15,.8]))}),
 car:c=>car(c||0xf23b3b),taxi:()=>car(0xffc928,[B(.3,.13,.2,WH,[-.05,.9,0],0,.04),B(1.2,.06,.69,BK,[0,.38,0],0,.02)]),
 bus:()=>[B(1.3,.72,.62,0x36b36b,[0,.55,0],0,.14),B(1.2,.26,.66,0xcdf3ff,[0,.7,0],0,.05),...[-.3,.02,.34].map(x=>B(.07,.28,.67,0x36b36b,[x,.7,0],0,.02)),B(1.26,.07,.65,WH,[0,.46,0],0,.02),...wheels([-.38,.38])],
 truck:()=>[B(.78,.62,.64,0xff8b3d,[-.24,.62,0],0,.07),B(.42,.56,.58,0x3d8bff,[.42,.54,0],0,.12),B(.2,.22,.6,0xcdf3ff,[.52,.64,0],0,.05),B(1.2,.12,.5,BK,[0,.28,0],0,.04),...wheels([-.38,.4])],
 soccer:()=>ball(WH,spots(BK)),basket:()=>ball(0xff8a2b,[To(.5,.02,BK,[0,.5,0]),To(.5,.02,BK,[0,.5,0],[0,H,0]),To(.5,.02,BK,[0,.5,0],[H,0,0]),To(.37,.02,BK,[-.34,.5,0],[0,H,0]),To(.37,.02,BK,[.34,.5,0],[0,H,0])]),
 baseball:()=>ball(WH,[To(.36,.022,0xf23b3b,[-.35,.5,0],[0,H,0]),To(.36,.022,0xf23b3b,[.35,.5,0],[0,H,0]),...[-1,1].flatMap(k=>[-.5,-.2,.1,.4].map(a=>B(.12,.03,.03,0xf23b3b,[.35*k,.5+Math.sin(a)*.36,Math.cos(a)*.37],[0,0,.5*k],.01)))]),
 ball:c=>ball(c,[To(.5,.035,WH,[0,.5,0],[H,.35,0]),S(.13,WH,[-.17,.74,.35],[1,.7,.5],[-.5,-.4,0])]),
 pencil:()=>pencil(),pencils:()=>[...pencil(-.2,0),...pencil(.2,0),...pencil(0,.17),To(.28,.055,0xff4f7b,[0,.55,.05],[H,0,0]),...bow(.58,.36)],
 robot:c=>robot(c||0x6f7bff),
 fireman:()=>person(0xf2433b,[S(.37,0xf2433b,[0,1.0,-.02],[1.05,.72,1]),Cy(.47,.47,.05,0xf2433b,[0,1.0,.03]),B(.17,.17,.08,0xffd23f,[0,1.14,.3],[-.35,0,0],.04),B(.6,.07,.43,0xfff06b,[0,.3,0],0,.02)]),
 cook:()=>person(WH,[Cy(.27,.25,.24,WH,[0,1.24,0]),S(.17,WH,[-.18,1.42,0]),S(.17,WH,[.18,1.42,0]),S(.2,WH,[0,1.47,.04]),B(.34,.1,.1,0xff4f4f,[0,.58,.2],0,.04)]),
 kicker:()=>person(0x2f8dff,[S(.37,0x5b3520,[0,.98,-.06],[1.04,.82,1]),B(.56,.16,.41,WH,[0,.17,0],0,.06),B(.05,.2,.03,WH,[0,.4,.21],0,.01)]),
 firetruck:()=>[B(1.28,.4,.62,0xf2433b,[0,.44,0],0,.1),B(.4,.4,.6,0xf2433b,[.42,.74,0],0,.1),B(.2,.2,.62,0xcdf3ff,[.5,.78,0],0,.04),...[-.1,.1].map(z=>B(.84,.05,.05,0xf4f7ff,[-.2,.86,z],[0,0,.1],.02)),...[-.5,-.3,-.1,.1].map(x=>B(.04,.05,.24,0xf4f7ff,[x,.83+x*.1+.03,0],0,.02)),S(.08,0x4fc3ff,[.42,.98,0]),...wheels([-.38,.38])],
 helmet:()=>[S(.46,0xf2433b,[0,.36,-.02],[1,.95,1.05]),Cy(.62,.64,.07,0xf2433b,[0,.24,.04]),B(.1,.14,.8,0xffd23f,[0,.77,0],0,.05),B(.28,.28,.1,0xffd23f,[0,.5,.43],[-.3,0,0],.07)],
 pan:()=>[Cy(.5,.42,.16,0x51556b,[-.14,.5,.0],[H,0,0]),Cy(.4,.4,.03,0x2c2f42,[-.14,.5,.08],[H,0,0]),B(.62,.13,.11,0xb0602c,[.6,.72,0],[0,0,.38],.05),S(.27,WH,[-.14,.5,.1],[1,.85,.2]),S(.12,0xffc928,[-.12,.52,.15],[1,1,.6])],
 chefhat:()=>[Cy(.38,.35,.34,WH,[0,.24,0]),S(.27,WH,[-.27,.62,0]),S(.27,WH,[.27,.62,0]),S(.32,WH,[0,.72,.06]),B(.06,.2,.03,0xdfe3f5,[-.14,.28,.36],0,.01),B(.06,.2,.03,0xdfe3f5,[.14,.28,.36],0,.01)],
 cleat:()=>[B(.62,.28,.36,0x22c17b,[.14,.3,0],0,.13),B(.4,.48,.36,0x22c17b,[-.3,.42,0],0,.13),Cy(.15,.15,.06,BK,[-.3,.67,0]),B(1.02,.08,.36,WH,[-.02,.15,0],0,.03),...[.0,.14,.28].map(x=>B(.045,.08,.24,WH,[x-.04,.46-x*.1,0],[0,0,-.3],.02)),...[-.4,-.1,.2,.38].map(x=>Cy(.06,.045,.1,BK,[x,.06,0]))],
 marble:()=>[...marb([0,.3,0],0x49c6ff,.3),S(.14,0xff6fae,[.03,.28,.2],[1.3,.5,.6],[0,0,.6])],
 pouch:()=>[S(.44,0xb9f0ff,[0,.42,0],[1.05,.92,.85]),...marb([-.17,.36,.24],0x49c6ff,.17),...marb([.17,.36,.24],0xff6fae,.17),...marb([0,.6,.22],0xffd23f,.16),To(.19,.055,0xff4f7b,[0,.84,0],[H,0,0]),part(new T.ConeGeometry(.3,.28,16),0xb9f0ff,[0,1.0,0],[PI,0,0]),...bow(.85,.22,0xff4f7b,.9)],
 drum:()=>[Cy(.48,.48,.5,0xf2433b,[0,.36,0]),Cy(.52,.52,.08,0xffd23f,[0,.12,0]),Cy(.52,.52,.08,0xffd23f,[0,.6,0]),Cy(.45,.45,.05,WH,[0,.65,0]),...[-1,1].flatMap(k=>[Cy(.03,.03,.6,0xb0602c,[.2*k,.86,.08],[.5,0,.75*k]),S(.07,0xffe9c4,[-.03*k,1.0,-.03])])],
 flute:()=>[Cy(.1,.1,1.15,0xffe9c4,[0,.58,0],[0,0,-.7]),Cy(.13,.12,.16,0xb0602c,[.3,.94,0],[0,0,-.7]),Cy(.12,.15,.16,0xb0602c,[-.34,.18,0],[0,0,-.7]),...[-.3,-.14,.02,.18].map(q=>S(.045,BK,[q*.64,.58+q*.76,.095]))],
 trumpet:()=>[Cy(.05,.05,.95,0xffc928,[-.05,.6,0],[0,0,H]),part(new T.ConeGeometry(.3,.45,20,1,true),0xffc928,[.5,.6,0],[0,0,H]),Cy(.3,.28,.05,0xffe07a,[.72,.6,0],[0,0,H]),To(.18,.045,0xffc928,[-.05,.42,0]),...[-.17,-.03,.11].flatMap(x=>[Cy(.05,.05,.34,0xffe07a,[x,.66,0]),S(.06,WH,[x,.86,0])]),S(.08,0xffe07a,[-.55,.6,0])],
 plane:()=>[S(.3,0xf4f7ff,[0,.55,0],[2.1,.95,.95]),B(.36,.07,1.2,0xff5a5f,[.02,.5,0],0,.03),B(.2,.36,.07,0xff5a5f,[-.52,.82,0],[0,0,.25],.03),B(.2,.06,.5,0xff5a5f,[-.52,.6,0],0,.03),S(.14,0x8fe3ff,[.34,.68,0],[1.3,.8,1.1]),S(.08,0xffd23f,[.64,.55,0]),B(.03,.62,.07,BK,[.7,.55,0],[.5,0,0],.01)],
 ship:()=>[part(new T.CylinderGeometry(.62,.42,.34,20),0xf2433b,[0,.24,0],0,[1,1,.55]),part(new T.CylinderGeometry(.64,.64,.07,20),WH,[0,.43,0],0,[1,1,.55]),B(.62,.28,.36,WH,[-.04,.6,0],0,.06),B(.34,.2,.3,0xffd23f,[-.06,.82,0],0,.05),Cy(.09,.09,.3,0xf2433b,[-.1,1.02,0]),Cy(.095,.095,.08,BK,[-.1,1.14,0]),...[-.22,0,.2].map(x=>S(.06,0x49b6ff,[x,.6,.18],[1,1,.5]))],
 train:()=>[Cy(.25,.25,.7,0x2f8dff,[.18,.54,0],[0,0,H]),B(.44,.68,.56,0xf2433b,[-.38,.62,0],0,.07),B(.28,.22,.58,0xcdf3ff,[-.38,.76,0],0,.04),B(.54,.07,.64,BK,[-.38,.98,0],0,.03),Cy(.1,.07,.28,0xffd23f,[.36,.88,0]),S(.1,0xffd23f,[.08,.8,0]),S(.1,0xffe46b,[.55,.54,0]),B(1.2,.1,.46,BK,[0,.26,0],0,.04),...wheels([-.38,0,.38],.27,.17)],
 balloon:c=>[S(.4,c||0xff5fa2,[0,.86,0],[1,1.15,1]),part(new T.ConeGeometry(.08,.1,10),c||0xff5fa2,[0,.38,0]),Tube([[0,.36,0],[.06,.24,0],[-.05,.12,0],[.02,0,0]],.02,WH),S(.09,WH,[-.16,1.06,.28],[.8,1.3,.5])],
 lolly:()=>[Cy(.045,.045,.62,WH,[0,.3,0]),Cy(.36,.36,.16,0xffb02e,[0,.84,0],[H,0,0]),To(.25,.05,WH,[0,.84,.06]),To(.12,.045,WH,[0,.84,.07]),S(.05,0xff4f7b,[0,.84,.09])],
 balloons:()=>[-.3,.3,0].flatMap((x,i)=>[S(.28,[0xff5fa2,0xff5fa2,0xff5fa2][i],[x,i<2?.95:1.2,i<2?0:.1],[1,1.15,1]),Tube([[x,.66,0],[x*.4,.35,0],[0,.06,0]],.018,WH)]).concat(bow(.26,.06)),
 lollies:()=>[-.28,.28,0].flatMap((x,i)=>[Cy(.035,.035,.6,WH,[x*.5,.32,i*.02],[0,0,-x]),Cy(.25,.25,.13,0xffb02e,[x,i<2?.82:1.06,.05*i],[H,0,0]),To(.15,.035,WH,[x,i<2?.82:1.06,.06+.05*i])]).concat(bow(.3,.1)),
 fish:()=>[S(.42,0xff8b3d,[.06,.5,0],[1.2,.85,.6]),part(new T.ConeGeometry(.3,.4,14),0xffb02e,[-.56,.5,0],[0,0,-H],[1,1,.35]),part(new T.ConeGeometry(.18,.3,12),0xffb02e,[.02,.92,0],[0,0,.3],[1,1,.4]),B(.1,.58,.5,WH,[.1,.5,0],0,.05),S(.09,WH,[.37,.6,.19]),S(.05,BK,[.4,.6,.26])],
 shell:()=>[S(.5,0xff9ec4,[0,.44,0],[1,.88,.4]),...[-.5,-.25,0,.25,.5].map(a=>B(.06,.66,.1,0xffd3e3,[Math.sin(a)*.3,.47,.17],[0,0,-a],.03)),B(.34,.14,.24,0xff9ec4,[0,.08,0],0,.05)],
 snowman:x=>[S(.4,WH,[0,.36,0]),S(.3,WH,[0,.92,0]),...eyes(.98,.27,.11,.045),part(new T.ConeGeometry(.055,.24,10),0xff8a1f,[0,.9,.38],[H,0,0]),S(.045,BK,[0,.5,.38]),S(.045,BK,[0,.3,.4]),Cy(.34,.34,.05,BK,[0,1.16,0]),Cy(.22,.22,.24,BK,[0,1.28,0])],
 rocket:()=>[S(.3,0xf4f7ff,[0,.68,0],[1,1.95,1]),part(new T.ConeGeometry(.21,.34,18),0xf2433b,[0,1.2,0]),S(.12,0x49b6ff,[0,.8,.25],[1,1,.5]),To(.13,.03,0xf2433b,[0,.8,.27]),...[0,1,2].map(i=>{const a=i*PI*2/3+H;return B(.1,.38,.28,0xf2433b,[Math.cos(a)*.3,.24,Math.sin(a)*.3],[0,-a+H,0],.05)}),part(new T.ConeGeometry(.15,.26,12),0xffb02e,[0,.02,0],[PI,0,0])],
 scarf:()=>[To(.36,.13,0xf2433b,[0,.82,0],[1.0,0,0]),...[[-.1,-.12],[.2,.1]].flatMap(([x,a],i)=>[B(.24,.6-i*.1,.12,0xf2433b,[x,.34+i*.06,.3],[0,0,a],.05),B(.25,.08,.13,WH,[x,.24+i*.06,.3],[0,0,a],.03),B(.25,.08,.13,WH,[x,.42+i*.06,.3],[0,0,a],.03)])],
 bone:()=>[Cy(.11,.11,.72,0xfff7e8,[0,.45,0],[0,0,1.22]),...[[-.36,.58],[.36,.32]].flatMap(([x,y])=>[S(.16,0xfff7e8,[x-.05,y-.12,0]),S(.16,0xfff7e8,[x+.05,y+.12,0])])],
 umbrella:()=>[part(new T.SphereGeometry(.58,16,8,0,PI*2,0,H),0x9b6bff,[0,.62,0],0,[1,.85,1]),...[0,1,2,3].map(i=>S(.1,WH,[Math.cos(i*H+.8)*.42,.86,Math.sin(i*H+.8)*.42],[1,.8,1])),Cy(.03,.03,.9,BK,[0,.55,0]),To(.1,.032,BK,[.1,.1,0],[0,0,PI],PI),S(.05,0xffd23f,[0,1.13,0])],
 glasses:()=>[To(.25,.05,BK,[-.3,.5,0]),To(.25,.05,BK,[.3,.5,0]),Cy(.23,.23,.03,0xcdf3ff,[-.3,.5,0],[H,0,0]),Cy(.23,.23,.03,0xcdf3ff,[.3,.5,0],[H,0,0]),B(.14,.05,.05,BK,[0,.55,0],0,.02)],
 star:c=>[star3(c||0xffd23f)],
 gift:c=>[B(.86,.7,.7,c||0xff6fae,[0,.36,0],0,.06),B(.94,.18,.78,c||0xff6fae,[0,.74,0],0,.05),B(.16,.86,.8,0xffe46b,[0,.42,0],0,.03),...bow(.92,.1,0xffe46b,1.3)],
 rod:()=>[Cy(.025,.035,1.5,0xb0602c,[0,.75,0],[0,0,-.5]),Tube([[.36,1.4,0],[.55,1.0,0],[.56,.5,0]],.012,WH),To(.06,.018,0x9aa3c0,[.52,.45,0],[0,0,PI],PI)],
 bigbox:()=>[B(3.2,1.7,1.3,0xd99a55,[0,.85,0],0,.05),B(.34,1.74,1.34,0xf3cf8e,[0,.86,0],0,.02),B(1.5,.1,.7,0xe7ae6b,[-.95,1.78,.5],[.9,0,.0],.03),B(1.5,.1,.7,0xe7ae6b,[.95,1.78,.5],[.9,0,.0],.03)],
};
function star3(c,r=.5,d=.22){const s=new T.Shape();for(let i=0;i<10;i++){const a=i*PI/5+H,q=i%2?r*.52:r;s[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}s.closePath();return part(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.06,bevelThickness:.06,bevelSegments:2}),c,[0,r,-d/2])}
const geoC={};
const geo=(k,c)=>geoC[k+(c||'')]||(geoC[k+(c||'')]=merge(KIT[k](c)));
/* toy(): 겉모습 메시. m.body 를 흔들고 늘린다 */
function toy(k,c,o={}){const g=new T.Group(),b=new T.Group(),ge=geo(k,c),m=new T.Mesh(ge,o.mat||toon);m.castShadow=!o.ns;b.add(m);if(!o.nl)b.add(new T.Mesh(ge,ink));if(o.gold){const h=new T.Mesh(ge,goldGlow);h.renderOrder=-1;b.add(h)}g.add(b);g.body=b;g.mesh=m;return g}
/* 자동차처럼 옆을 보는 것은 살짝 돌려서 입체로 */
const YAW={car:-.45,taxi:-.45,bus:-.4,truck:-.45,firetruck:-.45,ship:-.35,train:-.4,plane:-.5,fish:-.3,cleat:-.45,trumpet:-.3,basket:.5,baseball:.3};

/* 문어 점장 */
const HATS=[null,()=>[Cy(.32,.5,.34,0x2f8dff,[0,.16,0]),B(.7,.08,.4,0x2f8dff,[0,.02,.5],0,.04),S(.09,0xffd23f,[0,.36,0])],()=>[Cy(.5,.5,.06,0xff8b3d,[0,0,0]),part(new T.ConeGeometry(.4,.8,20),0xff8b3d,[0,.4,0]),S(.12,WH,[0,.82,0]),To(.3,.05,WH,[0,.2,0],[H,0,0])],
 ()=>[...Array(7).keys()].map(i=>S(.16,0xff7ab8,[Math.cos(i*PI*2/7)*.24,.05,Math.sin(i*PI*2/7)*.24])).concat(S(.16,0xffe46b,[0,.12,0])),()=>[Cy(.4,.4,.26,0xffc928,[0,.1,0]),...[0,1,2,3,4,5].map(i=>part(new T.ConeGeometry(.12,.3,8),0xffc928,[Math.cos(i*PI/3)*.33,.34,Math.sin(i*PI/3)*.33])),S(.09,0xf2433b,[0,.12,.4])],
 ()=>[Cy(.3,.3,.6,BK,[0,.34,0]),Cy(.52,.52,.07,BK,[0,.05,0]),Cy(.31,.31,.12,0xf2433b,[0,.16,0])]];
function makeOcto(){const c=0xff6b86,g=new T.Group(),b=new T.Group();g.add(b);
  const add=l=>{const ge=merge(l),m=new T.Group();const q=new T.Mesh(ge,toon);q.castShadow=true;m.add(q,new T.Mesh(ge,ink));b.add(m);return m};
  add([S(.92,c,[0,1.25,0],[1,1.06,.92]),S(.62,c,[0,.45,0],[1.1,.7,.9]),...[[-.5,1.75,.56],[.45,1.95,.5],[.68,1.5,.5]].map(p=>S(.1,0xff9db0,p,[1,1,.5]))]);
  const ey=add([-1,1].flatMap(k=>[S(.235,WH,[.33*k,1.18,.76],[1,1.12,.55]),S(.125,BK,[.3*k,1.17,.9],[1,1.15,.5]),S(.045,WH,[.3*k-.05,1.24,.96])]));
  const mo=add([S(.12,0x7a1f3d,[0,0,0],[1.2,1,.5]),S(.07,0xff9db0,[0,-.05,.04],[1,.6,.5])]);mo.position.set(0,.82,.84);
  add([-1,1].map(k=>S(.12,0xff9db0,[.62*k,.9,.66],[1,.65,.4])));
  const arms=[];for(let i=0;i<6;i++){const a=(i-2.5)*.5,x=Math.sin(a)*.75,d=new T.Group();const ge=merge([Tube([[0,.3,.2],[x*.5,-.05,.55],[x*1.0,-.12,.8],[x*1.45,.0,.85],[x*1.55,.2,.8]],.15,c),S(.15,c,[x*1.55,.2,.8]),S(.06,0xffc2cc,[x*1.0,-.06,.94]),S(.06,0xffc2cc,[x*1.4,.05,.98])]);const q=new T.Mesh(ge,toon);d.add(q,new T.Mesh(ge,ink));b.add(d);arms.push(d)}
  const hat=new T.Group();hat.position.set(0,2.16,0);b.add(hat);g.hat=n=>{hat.clear();if(HATS[n]){const ge=merge(HATS[n]());hat.add(new T.Mesh(ge,toon),new T.Mesh(ge,ink))}};
  return Object.assign(g,{b,ey,mo,arms})}
/* 고양이: 몸·머리·꼬리·다리를 따로 움직인다 */
const CHAT=[['ribbon',0xff4f7b],['cap',0x2f8dff],['cone',0xff8b3d],['flower',0xff7ab8],['crown',0xffc928],['top',0x3b1f3f],['chef',0xffffff],['star',0xffd23f],['fire',0xf2433b],['snow',0x8fe3ff],['leaf',0x36b36b],['bow2',0x9b6bff]];
function catHat(n){const[k,c]=CHAT[n];return k=='ribbon'||k=='bow2'?bow(.02,.1,c,1.3):k=='cap'?[S(.26,c,[0,0,0],[1,.7,1]),B(.34,.05,.24,c,[0,0,.28],0,.02)]:k=='cone'||k=='snow'?[part(new T.ConeGeometry(.22,.46,16),c,[0,.18,0]),S(.08,WH,[0,.42,0])]:k=='flower'?[0,1,2,3,4].map(i=>S(.1,c,[Math.cos(i*1.256)*.13,.06,Math.sin(i*1.256)*.13])).concat(S(.09,0xffe46b,[0,.1,0])):k=='crown'?[Cy(.2,.2,.14,c,[0,.06,0]),...[0,1,2,3,4].map(i=>part(new T.ConeGeometry(.07,.18,8),c,[Math.cos(i*1.256)*.16,.2,Math.sin(i*1.256)*.16]))]:k=='top'?[Cy(.17,.17,.34,c,[0,.2,0]),Cy(.28,.28,.05,c,[0,.03,0]),Cy(.175,.175,.07,0xf2433b,[0,.1,0])]:k=='chef'?[Cy(.17,.16,.16,c,[0,.06,0]),S(.13,c,[-.1,.22,0]),S(.13,c,[.1,.22,0]),S(.14,c,[0,.26,.02])]:k=='star'?[star3(c,.2,.08)]:k=='fire'?[S(.25,c,[0,0,0],[1,.75,1]),Cy(.33,.33,.04,c,[0,0,.03]),B(.1,.1,.06,0xffd23f,[0,.1,.22])]:[S(.12,c,[-.1,.1,0],[.6,1.3,.4],[0,0,.5]),S(.12,c,[.1,.1,0],[.6,1.3,.4],[0,0,-.5]),Cy(.02,.02,.14,0xb0602c,[0,.02,0])]}
function makeCat(hat=-1){const c=0x59608f,w=0xf4f2ff,g=new T.Group(),b=new T.Group();g.add(b);const add=(l,p)=>{const ge=merge(l),d=new T.Group(),q=new T.Mesh(ge,toon);q.castShadow=true;d.add(q,new T.Mesh(ge,ink));d.position.set(...p);b.add(d);return d};
  add([S(.34,c,[0,0,0],[1.45,.9,.9]),S(.24,w,[.2,-.1,.06],[1.1,.8,.9])],[0,.48,0]);
  const hd=add([S(.33,c,[0,0,0],[1.1,.95,.95]),...[-1,1].flatMap(k=>[part(new T.ConeGeometry(.13,.27,12),c,[.2*k,.3,0],[0,0,-.25*k]),part(new T.ConeGeometry(.07,.16,10),0xff9db0,[.2*k,.29,.05],[0,0,-.25*k]),S(.09,0xffe24a,[.14*k,.04,.27],[1,1.15,.5]),S(.045,BK,[.14*k,.04,.32],[.7,1.5,.5]),...[-.02,-.1].map(y=>B(.2,.018,.018,w,[.3*k,y-.03,.24],[0,0,-k*(y+.05)*2],.008))]),S(.13,w,[0,-.1,.24],[1.2,.8,.7]),S(.035,0xff7a95,[0,-.05,.34])],[.42,.78,.08]);
  const tl=add([Tube([[0,0,0],[-.25,.1,0],[-.36,.36,0],[-.24,.58,0]],.075,c),S(.085,w,[-.24,.58,0])],[-.42,.54,0]);
  const lg=[[-.3,.1],[-.3,-.1],[.3,.12],[.3,-.1]].map(([x,z])=>add([Cy(.075,.075,.28,c,[0,-.12,0]),S(.09,w,[0,-.26,.02],[1,.7,1.1])],[x,.34,z]));
  if(hat>=0){const ge=merge(catHat(hat)),h=new T.Group();h.add(new T.Mesh(ge,toon),new T.Mesh(ge,ink));h.position.set(0,.3,.02);hd.add(h)}
  return Object.assign(g,{b,hd,tl,lg})}
