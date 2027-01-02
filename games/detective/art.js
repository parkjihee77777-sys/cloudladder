// 그림: 동물, 물건, 무늬를 모두 코드로 빚는다 (three.js 기본 도형)
import * as T from 'three';
const SPH=new T.SphereGeometry(1,26,18),CAP=new T.CapsuleGeometry(1,1,6,14),mats={};SPH.userData.keep=CAP.userData.keep=true; // 함께 쓰는 모양은 장면이 바뀌어도 지우지 않는다
export const mat=(c,r=.62)=>mats[c+'|'+r]??=new T.MeshStandardMaterial({color:c,roughness:r});
export const mesh=(p,g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,typeof m=='object'?m:mat(m));o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p?.add(o);return o};
export const ball=(p,c,x,y,z,a,b=a,d=a)=>{const o=mesh(p,SPH,c,x,y,z);o.scale.set(a,b,d);return o};
export const cyl=(p,c,x,y,z,r1,r2,h,n=28)=>mesh(p,new T.CylinderGeometry(r1,r2,h,n),c,x,y,z);
const boxes={};
export function box(p,c,x,y,z,w,h,d,r=.08){
  const k=[w,h,d,r].join();let g=boxes[k];
  if(!g){r=Math.min(r,w/2.01,h/2.01,d/2.01);const s=new T.Shape(),a=w/2-r,b=h/2-r,q=r;
    s.moveTo(-a,-b-q+q);s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);s.closePath();
    g=new T.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*r),bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:4});g.translate(0,0,-(d-2*r)/2);g.userData.keep=true;boxes[k]=g}
  return mesh(p,g,c,x,y,z)}
export const COL={blue:'#2f7de0',red:'#e2383f',yellow:'#f6b91f',green:'#35a552'};
export function canvas(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c}
export function tex(c){const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
export function plane(p,t,x,y,z,w,h,o={}){const m=new T.Mesh(new T.PlaneGeometry(w,h),new (o.lit?T.MeshStandardMaterial:T.MeshBasicMaterial)({map:t,transparent:true,depthWrite:o.dw??false,roughness:.8}));m.position.set(x,y,z);p?.add(m);return m}
// 장화 바닥 무늬
function star(g,x,y,r){g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.46:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath();g.fill()}
function heart(g,x,y,r){g.beginPath();g.moveTo(x,y+r);g.bezierCurveTo(x-r*1.7,y-r*.1,x-r*.8,y-r*1.25,x,y-r*.4);g.bezierCurveTo(x+r*.8,y-r*1.25,x+r*1.7,y-r*.1,x,y+r);g.fill()}
export function pattern(g,k,x,y,r){if(k=='star')star(g,x,y,r);else if(k=='heart')heart(g,x,y,r*.85);else{g.lineWidth=r*.34;g.lineCap='round';g.strokeStyle=g.fillStyle;for(const d of[-.6,0,.6]){g.beginPath();for(let i=0;i<=24;i++){const t=i/12-1;g.lineTo(x+t*r,y+d*r+Math.sin(t*6.3)*r*.2)}g.stroke()}}}
export const soleC=(k,bg,fg)=>canvas(200,300,(g,w,h)=>{
  const shape=()=>{g.beginPath();g.ellipse(100,92,80,84,0,0,7);g.fill();g.beginPath();g.ellipse(100,220,64,70,0,0,7);g.fill();g.fillRect(46,110,108,100)};
  g.fillStyle=bg;shape();g.fillStyle=fg;
  if(k=='?'){g.font='150px Jua,sans-serif';g.textAlign='center';g.fillText('?',100,200)}else{pattern(g,k,100,90,58);pattern(g,k,100,222,44)}});
// 동물 ---------------------------------------------------------------
const K={bear:{b:'#9a5a33',l:'#e9c49a'},fox:{b:'#f07f2c',l:'#fff3e2'},duck:{b:'#ffd23f',l:'#fff0b0'},cat:{b:'#8d93a8',l:'#f2f2f7'},raccoon:{b:'#8b7f86',l:'#f3ece6'},crow:{b:'#34304a',l:'#5a5478'},rabbit:{b:'#fbf4f4',l:'#ffe1e6'},dog:{b:'#e8b97c',l:'#fff6e6'},squirrel:{b:'#b9683a',l:'#ffe6c8'},penguin:{b:'#33507c',l:'#ffffff'},pig:{b:'#f7a8b4',l:'#ffd0d6'},hedgehog:{b:'#7b5a48',l:'#f4d9b8'}};
export const KINDS=Object.keys(K);
const arc=new T.TorusGeometry(.1,.021,8,18,Math.PI);arc.userData.keep=true;
export function animal(kind,o={}){
  const g=new T.Group(),k=K[kind],ink='#2b1a22';g.kind=kind;
  const body=new T.Group();g.add(body);g.body=body;
  const bm=ball(body,k.b,0,.72,0,.43,.5,.38);ball(body,k.l,0,.68,.13,.31,.38,.28);g.bm=bm;
  // 다리와 장화
  g.legs=[-1,1].map(s=>{const l=new T.Group();l.position.set(s*.2,.42,0);g.add(l);const c=mesh(l,CAP,k.b,0,-.12,0);c.scale.set(.11,.1,.11);
    const bt=o.boots||(kind=='duck'||kind=='crow'||kind=='penguin'?'#f39a2b':k.b);
    if(o.boots){cyl(l,bt,0,-.22,0,.14,.15,.18);cyl(l,'#fff6e6',0,-.13,0,.155,.155,.05)}
    const f=ball(l,bt,0,-.335,.07,.15,.085,.22);l.foot=f;
    if(o.sole){const s2=plane(l,tex(soleC(o.sole,'#4a2c36','#ffe9b8')),0,-.45,.07,.42,.6,{dw:true});s2.rotation.x=Math.PI/2;s2.rotation.z=Math.PI;s2.renderOrder=3;s2.visible=false;l.sole=s2}
    return l});
  g.arms=[-1,1].map(s=>{const a=new T.Group();a.position.set(s*.37,.96,.04);g.add(a);const w=kind=='duck'||kind=='crow'||kind=='penguin';const c=mesh(a,CAP,k.b,s*.04,-.2,0);c.scale.set(w?.07:.1,.15,w?.15:.1);ball(a,w?k.b:k.l,s*.05,-.42,0,.1,.09,.1);a.rotation.z=s*.35;a.s=s;return a});
  // 머리
  const h=new T.Group();h.position.y=1.5;g.add(h);g.head=h;
  ball(h,k.b,0,0,0,.56,.51,.48);
  const ear=(x,y,a,b,c,c2,rot)=>{ball(h,c,x,y,-.04,a,b,.1).rotation.z=rot;ball(h,c2,x,y,.03,a*.6,b*.6,.06).rotation.z=rot};
  const cone=(x,y,r,l,rot,c,c2)=>{for(const[q,cc,z]of[[1,c,0],[.6,c2,.06]]){const e=mesh(h,new T.ConeGeometry(r*q,l*q,20),cc,x,y-(1-q)*.05,z);e.scale.z=.45;e.rotation.z=rot}};
  const muz=(c,w=.26,y=-.15)=>ball(h,c,0,y,.37,w,.18,.16);
  const nose=(c='#2b1a22',y=-.07,z=.53)=>ball(h,c,0,y,z,.066,.048,.04);
  let eyeY=.06,eyeX=.2,eyeZ=.43,my=-.19,mz=.525;
  if(kind=='bear'){for(const s of[-1,1])ear(s*.42,.4,.17,.17,k.b,k.l,0);muz(k.l);nose()}
  if(kind=='fox'){for(const s of[-1,1]){cone(s*.34,.52,.2,.46,-s*.25,k.b,'#4a2331');ball(h,k.l,s*.29,-.16,.24,.25,.22,.2)}muz(k.l,.2);nose()}
  if(kind=='cat'){for(const s of[-1,1]){cone(s*.34,.48,.2,.38,-s*.3,k.b,'#f6a9b6');for(const d of[-.03,.05]){const w=mesh(h,CAP,'#fff',s*.43,-.13+d,.36);w.scale.set(.008,.12,.008);w.rotation.z=Math.PI/2+s*d*3}}for(const x of[-.11,0,.11])ball(h,'#5f6478',x,.37,.3,.03,.12,.06);muz(k.l,.2);nose('#f2899a')}
  if(kind=='raccoon'){for(const s of[-1,1]){ear(s*.4,.4,.16,.17,k.b,'#f3ece6',0);ball(h,'#3d3340',s*.23,.03,.31,.21,.15,.14).rotation.z=-s*.35;ball(h,k.l,s*.2,.24,.33,.15,.05,.1).rotation.z=-s*.2}muz(k.l);nose()}
  if(kind=='rabbit'){for(const s of[-1,1])ear(s*.2,.76,.13,.4,k.b,'#f8b3bf',-s*.12);muz('#fff',.19);nose('#f2899a')}
  if(kind=='dog'){for(const s of[-1,1])ball(h,'#a8713f',s*.5,.02,.04,.14,.32,.16).rotation.z=s*.28;ball(h,'#a8713f',.2,.1,.3,.19,.2,.16);muz(k.l,.25);nose()}
  if(kind=='squirrel'){for(const s of[-1,1]){cone(s*.34,.5,.13,.36,-s*.15,k.b,k.l);ball(h,k.l,s*.24,-.18,.27,.24,.2,.18)}nose('#5a2c20',-.09,.5)}
  if(kind=='pig'){for(const s of[-1,1])cone(s*.36,.42,.17,.28,-s*.6,k.b,'#ef8495');ball(h,'#ef8495',0,-.1,.46,.17,.125,.1);for(const s of[-1,1])ball(h,'#a94458',s*.06,-.1,.555,.025,.04,.02);my=-.29;mz=.45}
  if(kind=='penguin'){for(const s of[-1,1])ball(h,k.l,s*.19,-.03,.2,.27,.32,.27);my=-.3;mz=.44}
  if(kind=='hedgehog'){ball(h,k.l,0,-.06,.14,.43,.38,.38);for(let i=0;i<46;i++){const a=i*2.4,y=-.5+i/46*1.45,r=Math.sqrt(Math.max(0,1-y*y));const v=new T.Vector3(Math.cos(a)*r,y,Math.sin(a)*r);if(v.z>.45&&y<.72)continue;const e=mesh(h,new T.ConeGeometry(.07,.26,6),'#5a4034');e.position.copy(v).multiplyScalar(.53);e.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v)}nose('#2b1a22',-.1,.52)}
  if(kind=='duck'||kind=='penguin'||kind=='crow'){const cr=kind=='crow',c=cr?'#f4a51e':'#ff8a1f';
    const u=ball(h,c,0,-.1,.53,cr?.13:.2,.06,cr?.3:.17),d=ball(h,'#e06d10',0,-.16,.5,cr?.1:.15,.04,cr?.22:.13);g.beak=d;g.beakU=u;eyeX=.19;eyeY=.1;
    if(kind=='duck'){for(const[x,r]of[[-.05,.3],[.06,-.3]])ball(h,k.b,x,.56,0,.05,.15,.05).rotation.z=r}
    if(cr){for(const[x,r]of[[-.1,.5],[0,.1],[.11,-.35]])ball(h,k.b,x,.57,-.02,.055,.2,.055).rotation.z=r;for(const s of[-1,1])ball(h,'#fff',s*.19,.1,.36,.15,.16,.1)}}
  // 눈
  g.eyes=[-1,1].map(s=>{const e=new T.Group();e.position.set(s*eyeX,eyeY,eyeZ);h.add(e);const b=ball(e,mat(ink,.15),0,0,0,.078,.1,.05);b.castShadow=false;ball(e,new T.MeshBasicMaterial({color:'#fff'}),.025,.04,.04,.026,.03,.02);ball(e,new T.MeshBasicMaterial({color:'#fff'}),-.025,-.035,.042,.013);return e});
  g.brows=[-1,1].map(s=>{const b=mesh(h,CAP,ink,s*eyeX,eyeY+.17,eyeZ+.02);b.scale.set(.02,.06,.02);b.rotation.z=Math.PI/2;b.s=s;b.visible=false;return b});
  for(const s of[-1,1]){const c=ball(h,new T.MeshStandardMaterial({color:'#ff7d84',transparent:true,opacity:.5}),s*.36,-.1,.335,.085,.055,.05);c.castShadow=false}
  const beak=!!g.beak;
  g.mouth=mesh(h,arc,ink,0,my,mz);g.mouth.visible=!beak;
  g.open=ball(h,'#8d2438',0,my-.03,mz-.01,.09,.07,.04);g.open.visible=false;
  g.tongue=ball(h,'#ff6f86',0,my-.1,mz+.01,.06,.1,.035);g.tongue.visible=false;
  // 꼬리
  const t=new T.Group();t.position.set(0,.5,-.3);g.add(t);g.tail=t;
  if(kind=='fox'||kind=='squirrel'||kind=='raccoon'){const big=kind=='raccoon'?.8:1;for(let i=0;i<6;i++)ball(t,i>4?(kind=='fox'?'#fff3e2':k.b):(kind=='raccoon'&&i%2?'#3d3340':k.b),.1+i*.085,i*.15,-.14-i*.01,(.13+Math.sin(i/5*2.6)*.12)*big)}
  else if(kind=='cat')for(let i=0;i<9;i++)ball(t,k.b,.1+Math.sin(i/3)*.18,i*.11,-.14,.065);
  else ball(t,k.b,0,.02,-.1,.12);
  // 목도리, 외투
  if(o.scarf)scarf(g,COL[o.scarf]);
  if(o.coat){const c=new T.Group();c.position.y=1.13;g.add(c);g.cape=c;
    for(const s of[-1,1]){const f=new T.Group();f.position.set(s*.03,.07,.1);c.add(f);const m=mesh(f,new T.CylinderGeometry(.33,.6,.98,18,1,true,s>0?0:Math.PI,Math.PI),new T.MeshStandardMaterial({color:o.coat,roughness:.9,side:T.DoubleSide}),-s*.03,-.45,-.06);f.s=s;c['f'+s]=f;ball(f,'#ffe9b8',s*.02,-.16,.35,.045)}}
  if(o.shirt){const c=mesh(body,SPH,o.shirt,0,.7,0);c.scale.set(.455,.47,.405);box(body,'#ffe9b8',0,.88,.36,.1,.1,.06,.03)}
  if(o.hat)hat(g,o.hat);
  g.scale.setScalar(o.s||1);g.t0=Math.random()*9;mood(g,o.mood||'smile');return g}
export function scarf(g,c){const s=new T.Group();s.position.y=1.1;g.add(s);const r=mesh(s,new T.TorusGeometry(.31,.105,12,30),c,0,.02,.02);r.rotation.x=Math.PI/2;r.scale.z=1.15;const a=box(s,c,.16,-.2,.38,.19,.42,.07,.03);a.rotation.z=.12;for(const y of[-.1,-.3])box(s,'#fff6e6',.16+(-.2-y)*-.1,y,.392,.2,.045,.07,.02).rotation.z=.12;g.scarf=s;return s}
export function hat(g,k){if(g.hat)g.head.remove(g.hat);const h=new T.Group();h.position.set(0,.43,-.02);h.rotation.x=-.08;g.head.add(h);g.hat=h;
  const up=g.kind=='rabbit'?.02:0;h.position.y+=up;
  if(k=='detective'){ball(h,'#a8703c',0,.06,0,.45,.27,.43);for(const z of[1,-1]){const b=ball(h,'#8a5729',0,-.03,z*.4,.3,.045,.2);b.rotation.x=z*.25}const r=mesh(h,new T.TorusGeometry(.44,.035,8,30),'#5b3320',0,0,0);r.rotation.x=Math.PI/2;ball(h,'#5b3320',0,.33,0,.055)}
  if(k=='party'){const c=mesh(h,new T.ConeGeometry(.27,.62,26),'#ff5d7c',0,.27,0);for(const[y,a]of[[.05,0],[.12,2],[.2,4],[.3,1]])ball(h,'#fff',Math.sin(a)*(.24-y*.42),y+.06,Math.cos(a)*(.24-y*.42),.045);ball(h,'#ffd23f',0,.6,0,.09)}
  if(k=='crown'){cyl(h,mat('#ffc52e',.25),0,.1,0,.32,.3,.18,24);for(let i=0;i<6;i++){const a=i/6*6.283;const c=mesh(h,new T.ConeGeometry(.09,.24,10),mat('#ffc52e',.25),Math.sin(a)*.28,.28,Math.cos(a)*.28);ball(h,['#e2383f','#2f7de0','#35a552'][i%3],Math.sin(a)*.32,.1,Math.cos(a)*.32,.045)}}
  if(k=='chef'){cyl(h,'#fff',0,.1,0,.3,.29,.28);for(let i=0;i<5;i++)ball(h,'#fff',Math.sin(i*1.26)*.18,.32,Math.cos(i*1.26)*.18,.2);ball(h,'#fff',0,.4,0,.22)}
  if(k=='pirate'){const b=ball(h,'#3a2b4f',0,.08,0,.56,.24,.34);ball(h,'#3a2b4f',0,.22,0,.34,.2,.28);ball(h,'#fff',0,.16,.33,.085,.08,.03);ball(h,'#ffc52e',0,-.04,.05,.57,.05,.34)}
  if(k=='flower'){for(let i=0;i<7;i++){const a=-1.2+i*.4;const c=['#ff5d7c','#ffd23f','#fff','#a468e0'][i%4];for(let j=0;j<5;j++)ball(h,c,Math.sin(a)*.42+Math.cos(j*1.26)*.06,Math.cos(a)*.16-.02+Math.sin(j*1.26)*.06,.22,.05,.05,.03);ball(h,'#f39a2b',Math.sin(a)*.42,Math.cos(a)*.16-.02,.25,.035)}}
  return h}
export function mood(g,m){
  g.mood=m;const M=g.mouth,b=!!g.beak;M.visible=!b&&!['surprise','laugh','tongue'].includes(m);g.open.visible=!b&&['surprise','laugh','tongue'].includes(m);g.tongue.visible=m=='tongue';
  M.rotation.z=['sad','sweat','angry'].includes(m)?0:Math.PI;M.scale.set(m=='sad'||m=='sweat'?.9:1,m=='smug'?.5:1,1);
  g.open.scale.set(m=='surprise'?.07:.11,m=='surprise'?.09:.075,.04);if(b)g.beak.position.y=['surprise','laugh','tongue'].includes(m)?-.22:-.16;
  g.brows.forEach(w=>{w.visible=['sweat','sad','angry','smug'].includes(m);w.rotation.z=Math.PI/2+w.s*(m=='angry'||m=='smug'?.35:-.35)});
  const big=m=='surprise'?1.25:1;g.eyes.forEach(e=>e.scale.set(big,m=='smug'?.6:big,1));
  if(m=='sweat'||m=='sad'&&g.cul){if(!g.sweat){g.sweat=[];for(let i=0;i<7;i++){const d=new T.Group();const c=mat('#5cc8ff',.15);ball(d,c,0,0,0,.055,.07,.04);ball(d,c,0,.07,0,.022,.05,.02);g.head.add(d);g.sweat.push(d);d.i=i}}g.sweat.forEach(d=>d.visible=true)}else g.sweat?.forEach(d=>d.visible=false)}
export function live(g,t,k=1){ // 숨쉬기, 깜박임, 땀
  const q=t+g.t0;g.body.scale.set(1,1+Math.sin(q*2.6)*.018*k,1);g.head.position.y=1.5+Math.sin(q*2.6)*.018*k;g.head.rotation.z=Math.sin(q*1.3)*.035*k;
  const bl=(q%3.7)<.12&&g.mood!='smug';if(bl!=g.bl){g.bl=bl;g.eyes.forEach(e=>e.scale.y=bl?.1:(g.mood=='surprise'?1.25:g.mood=='smug'?.6:1))}
  g.tail.rotation.z=Math.sin(q*3)*.1;
  if(g.sweat&&g.sweat[0].visible){g.sweat.forEach(d=>{const p=(q*.75+d.i/7)%1,s=d.i%2?1:-1;d.position.set(s*(.3+p*.24+(d.i%3)*.04),.34-p*.62,.34-p*.1);d.scale.setScalar(Math.min(1,p*5)*(1-p*.3)*1.25)});g.head.rotation.z+=Math.sin(q*34)*.018}}
// 솔방울
export function cone(s=1){const g=new T.Group();ball(g,'#6d3f22',0,.2,0,.15,.22,.15);for(let r=0;r<6;r++)for(let i=0;i<8;i++){const a=i*.785+r*.39,R=.19*Math.sin(.55+r*.43);const b=ball(g,r%2?'#a4673a':'#8b5430',Math.sin(a)*R,.05+r*.068,Math.cos(a)*R,.055,.032,.05);b.rotation.y=a;b.castShadow=false}cyl(g,'#5b3a1f',0,.46,0,.02,.025,.08,8);g.scale.setScalar(s);return g}
export function cream(p,x,y,z,r,c='#fff6e6'){const g=new T.Group();g.position.set(x,y,z);ball(g,c,0,0,0,r,r*.45,r);ball(g,c,r*.5,r*.02,r*.3,r*.55,r*.35,r*.55);ball(g,c,-r*.1,r*.3,0,r*.55,r*.35,r*.55);p.add(g);return g}
export function cake(face){const g=new T.Group();cyl(g,'#fff',0,.03,0,.85,.8,.06,40);cyl(g,'#ffe3ea',0,.35,0,.7,.7,.58,40);cyl(g,'#fff6ef',0,.68,0,.73,.73,.12,40);const r=mesh(g,new T.TorusGeometry(.7,.055,10,40),'#ff6f8f',0,.3,0);r.rotation.x=Math.PI/2;for(let i=0;i<10;i++){const a=i*.628;ball(g,'#fff6ef',Math.sin(a)*.72,.6-(i%3)*.05,Math.cos(a)*.72,.09,.15,.06);straw(g,Math.sin(a)*.6,.76,Math.cos(a)*.6,.1)}if(face){const f=new T.Group();f.position.set(0,1.28,-.1);g.add(f);const d=cyl(f,'#fff6ef',0,0,-.03,.5,.5,.06,40);d.rotation.x=Math.PI/2;const e=mesh(f,new T.TorusGeometry(.5,.05,10,40),'#ffc52e',0,0,0);plane(f,tex(face),0,0,.02,.95,.95)}return g}
export function straw(p,x,y,z,s){const g=new T.Group();g.position.set(x,y,z);const c=mesh(g,new T.ConeGeometry(s,s*1.9,16),mat('#ef2f45',.35),0,s*.3,0);ball(g,mat('#ef2f45',.35),0,-s*.5,0,s*1.02,s*.6,s*1.02);ball(g,'#3fae4b',0,-s*.95,0,s*.75,s*.2,s*.75);g.rotation.z=Math.PI;p.add(g);return g}
// 소품
export function bread(k){const g=new T.Group(),c='#d9924a',d='#c0752f';
  if(k==0){ball(g,c,0,.16,0,.4,.2,.2);for(const x of[-.2,0,.2])ball(g,'#f4cf95',x,.32,.06,.035,.04,.14).rotation.y=.5}
  else if(k==1){for(const[x,s]of[[-.16,.17],[0,.21],[.16,.17]])ball(g,c,x,s*.8,0,.13,s,.18)}
  else if(k==2){const t=mesh(g,new T.TorusGeometry(.19,.1,12,26),'#f3b6cf',0,.27,0);const u=mesh(g,new T.TorusGeometry(.19,.105,12,26),c,0,.27,-.03)}
  else{ball(g,c,0,.13,0,.25,.17,.22);ball(g,'#7a4020',0,.24,0,.18,.09,.16)}return g}
export function table(p,y,w=4.6,c='#b9683a'){const t=box(p,c,0,y-.1,0,w,.2,1.5,.06);box(p,'#8f4a27',0,y-.95,-.05,w-.2,1.5,1.2,.04);return t}
export function book(c,icon){const g=new T.Group();box(g,c,0,0,-.16,.98,1.3,.06,.03);box(g,'#fff6e6',.03,0,-.07,.88,1.2,.15,.02);const h=new T.Group();h.position.set(-.48,0,.03);g.add(h);box(h,c,.48,0,.02,.98,1.3,.06,.03);box(h,'#ffe9b8',.03,0,.03,.08,1.3,.07,.02);plane(h,tex(icon),.52,0,.062,.78,.78);g.cover=h;g.page=new T.Group();g.page.position.z=.02;g.add(g.page);return g}
export const icons={
  noodle:()=>canvas(200,200,g=>{g.fillStyle='#fff';g.beginPath();g.arc(100,100,96,0,7);g.fill();g.strokeStyle='#f6b91f';g.lineWidth=11;g.lineCap='round';for(let i=0;i<4;i++){g.beginPath();g.arc(58+i*28,92,22,Math.PI,0);g.stroke()}g.fillStyle='#e2383f';g.beginPath();g.arc(100,98,70,0,Math.PI);g.fill();g.fillRect(70,160,60,12);g.strokeStyle='#8f4a27';g.lineWidth=8;g.beginPath();g.moveTo(110,86);g.lineTo(165,28);g.moveTo(96,86);g.lineTo(145,22);g.stroke()}),
  star:()=>canvas(200,200,g=>{g.fillStyle='#2a2a63';g.beginPath();g.arc(100,100,96,0,7);g.fill();g.fillStyle='#ffd23f';star(g,100,104,62);star(g,42,70,16);star(g,160,62,13);star(g,150,150,15)}),
  faces:f=>canvas(200,200,g=>{g.fillStyle='#fff';g.beginPath();g.arc(100,100,96,0,7);g.fill();g.drawImage(f[0],56,14,88,88);g.drawImage(f[1],16,88,88,88);g.drawImage(f[2],98,88,88,88)}),
};
export {T};
