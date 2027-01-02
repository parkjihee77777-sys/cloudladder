const $=i=>document.getElementById(i),R=Math.random,rnd=(a,b)=>a+R()*(b-a),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),pickOne=a=>a[R()*a.length|0],lerp=(a,b,t)=>a+(b-a)*t,hyp=Math.hypot;
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem('pdcn3.'+k));return v??d}catch{return d}},set(k,v){try{localStorage.setItem('pdcn3.'+k,JSON.stringify(v))}catch{}}};
