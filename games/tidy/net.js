/* 친구랑: 방 번호로 모인다. 서로의 「지금 상태」만 주고받는다.
   홈페이지·컴퓨터에서는 방 서버(/ws), claude.ai 링크에서는 그 페이지의 함께 보기 기능(room)을 쓴다 */
const Net={on:false,me:'',peers:[],st:{},code:'',cb:null,
  async open(code,cb){this.close();this.cb=cb;this.code=code;this.st={t:Date.now()+Math.random()};
    if(this.room){const r=await this.room.join('sort'+code);this.h=r;r.onPeers(c=>{if(this.h!=r)return;const m=c.peers.find(p=>p.sameTab);if(m)this.me=m.peer;this.peers=c.peers.filter(p=>p.presence&&p.presence.t).map(p=>({id:p.peer,s:p.presence}));this.on=true;cb()},()=>this.lost());await r.presence({...this.st});return}
    await new Promise((ok,no)=>{const w=new WebSocket((location.protocol=='https:'?'wss://':'ws://')+location.host+'/ws?c='+code);this.w=w;
      w.onopen=()=>{w.send(JSON.stringify(this.st));ok()};w.onerror=()=>no('net');
      w.onmessage=e=>{const m=JSON.parse(e.data);if(m.full){this.full=true;return}this.me=m.me;this.peers=m.l.filter(x=>x[1]&&x[1].t).map(x=>({id:x[0],s:x[1]}));this.on=true;cb()};
      w.onclose=()=>{if(this.w==w)this.lost()}})},
  set(o){Object.assign(this.st,o);if(this.h)this.h.presence(o).catch(()=>{});else if(this.w&&this.w.readyState==1)this.w.send(JSON.stringify(this.st))},
  sorted(){return this.peers.slice().sort((a,b)=>a.s.t-b.s.t||(a.id<b.id?-1:1))},
  lost(){const c=this.cb;this.close();if(c)c('lost')},
  close(){const w=this.w,h=this.h;this.w=this.h=null;this.cb=null;this.on=false;this.full=false;this.peers=[];if(w){w.onclose=null;w.close()}if(h)h.leave().catch(()=>{})}};
if(window.claude&&claude.use)claude.use('room').then(r=>{Net.room=r}).catch(()=>{});
