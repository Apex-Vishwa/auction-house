// Online rooms. The host's page runs the auction and shares its state; everyone else sends what they tap.
// Both travel as room "presence", which anyone admitted to the page may set and newcomers receive at once.
// The state is packed small because one person's presence may hold at most 4 KB.
const PAGE_URL=location.origin+location.pathname.replace(/index\.html$/,'');
const NKEY='ah-room-seat',NICK='ah-nick';
let NET=null; // null when playing on one phone; otherwise {host,code,cid,nm,room,...}
let netRoom=null;
const isGuest=()=>!!NET&&!NET.host;
const isHost=()=>!!NET&&NET.host;
const mine=i=>{const t=S.teams[i];return !t.ai&&(!NET||t.own===NET.cid)};
const lotKey=()=>S.round+':'+S.idx;
const clean=(s,n)=>String(s==null?'':s).replace(/[\u0000-\u001f\u007f<>"\\]/g,'').trim().slice(0,n);
const newId=()=>Math.random().toString(36).slice(2,10);
const FORMATS={real:'Mega auction',mini:'Mini auction',quick:'Quick game'};

/* ---------- packing ---------- */
const b36=(n,w)=>Math.max(0,Math.round(n)).toString(36).padStart(w,'0');
const packIds=l=>l.map(i=>b36(i,2)).join('');
const cut=(s,w)=>{const o=[];for(let i=0;i+w<=String(s||'').length;i+=w)o.push(s.slice(i,i+w));return o};
const unId=s=>{const n=parseInt(s,36);if(!P[n])throw Error('bad player');return n};
const unIds=s=>cut(s,2).map(unId);
const HC={ret:'k',rtm:'r',bid:'b'},HU={k:'ret',r:'rtm',b:'bid'};
let netStamp=null;
function packState(){
 if(S.phase==='lobby')return{p:'lobby',fm:S.fmt,fl:S.fill,se:Object.entries(S.seats).map(([s,x])=>[s,x.cid,x.nm,seatAway(x.cid)?1:0])};
 const c=S.cur,cf=S.cfg,si=S.sets&&S.sets.length?setInfo():null,nx=S.sets?S.sets.find(s=>s.from>S.idx):null;
 const o={p:S.phase,f:cf.format,cf:[cf.purse,cf.minSquad,cf.maxSquad,cf.maxOS,cf.timer,cf.rtm?1:0],r:S.round,i:S.idx,ql:S.queue.length,pa:S.paused?1:0,id:S.idle||0,l:Math.round(left*10)/10,
  T:S.teams.map(t=>[t.s,clean(t.name,24),t.ai?1:seatAway(t.own)?2:0,t.own||'',t.who||'',t.purse,t.start,t.rtm.left,t.squad.map(x=>b36(x.pid,2)+b36(x.price,3)+HC[x.how]).join('')])};
 if(S.phase==='retain')o.re=S.teams.map(t=>packIds(S.ret[t.s]||[]));
 if(S.phase==='nominate')o.no=S.teams.map((t,i)=>packIds(S.noms[i]||[]));
 if(S.phase==='lineup'||S.phase==='results')o.x=S.teams.map(t=>(t.xiOk?1:0)+(t.xi||Array(12).fill(null)).map(i=>i==null?'--':b36(i,2)).join(''));
 if(S.phase==='nominate')o.ca=packIds(accelCands(S));else o.cn=accelCands(S).length;
 if(S.phase==='room'){
  o.nq=packIds(S.queue.slice(S.idx+1,S.idx+7));o.rn=S.rest.length;
  if(si)o.st=[si.code,si.name];if(nx)o.ns=nx.code;
  if(c)o.c=[c.pid,c.bid,c.leader,c.rtm?[c.rtm.t,c.rtm.stage,c.rtm.amt]:0];
  if(hold&&netStamp)o.sp=[netStamp.pid,netStamp.t,netStamp.price,netStamp.how];
  o.lg=S.log.slice(0,24).map(x=>b36(x.pid,2)+(x.t==null?'-':b36(x.t,1))+b36(x.price,3)+(HC[x.how]||'b')).join('');
  o.ln=[S.log.length,S.log.filter(x=>x.t!=null).length];
 }
 if(S.phase==='results'&&S.season){const n=S.season,m=x=>b36(x[0],1)+b36(x[1],1)+b36(x[2],2)+b36(x[3],2)+b36(x[4],1);
  o.sn=[n.table.map(r=>[r.i,r.p,r.w,r.l,r.pts,r.nrr]),n.po.map(x=>[x.label,m(x.m)]),n.league.map(m).join(''),n.champ,n.runner]}
 return o;
}
function unpackState(o){
 if(o.p==='lobby')return{phase:'lobby',form:S.form,fmt:FORMATS[o.fm]?o.fm:'real',fill:+o.fl||0,seats:Object.fromEntries(o.se.map(x=>[x[0],{cid:x[1],nm:clean(x[2],14),away:!!x[3]}]))};
 if(!['retain','nominate','room','lineup','results'].includes(o.p))throw Error('bad phase');
 const cf=o.cf.map(Number),s={phase:o.p,form:S.form,round:+o.r||0,idx:+o.i||0,paused:!!o.pa,idle:+o.id||0,unsold:[],rest:[],noms:{},ret:{},sets:[],log:[],cur:null,
  cfg:{format:o.f==='mini'?'mini':'mega',purse:cf[0],minSquad:cf[1],maxSquad:cf[2],maxOS:cf[3],timer:cf[4],rtm:!!cf[5],retain:true}};
 s.teams=o.T.slice(0,10).map(t=>{const f=FR.find(x=>x.s===t[0]);if(!f)throw Error('bad team');
  return{s:f.s,c:f.c,k:f.k,name:clean(t[1],24)||f.n,ai:t[2]===1,away:t[2]===2,own:t[3],who:clean(t[4],14),purse:+t[5],start:+t[6],rtm:{left:+t[7],c:0,u:0},
   squad:cut(t[8],6).map(x=>({pid:unId(x.slice(0,2)),price:parseInt(x.slice(2,5),36),how:HU[x[5]]||'bid'}))}});
 const n=s.teams.length,ti=x=>x==null?null:(x=+x,x>=0&&x<n?x:null);
 s.queue=Array(Math.min(400,+o.ql||0)).fill(0);
 if(o.re)s.teams.forEach((t,i)=>s.ret[t.s]=unIds(o.re[i]));
 if(o.no)s.teams.forEach((t,i)=>s.noms[i]=unIds(o.no[i]));
 if(o.x)s.teams.forEach((t,i)=>{const x=String(o.x[i]);t.xi=cut(x.slice(1),2).map(v=>v==='--'?null:unId(v));t.xiOk=x[0]==='1';if(!xiValid(t,t.xi))t.xi=Array(12).fill(null)});
 if(o.ca)s.rest=unIds(o.ca);
 s.candN=+o.cn||0;s.restN=+o.rn||0;
 if(o.nq)unIds(o.nq).forEach((id,k)=>s.queue[s.idx+1+k]=id);
 if(o.st)s.sets.push({code:String(o.st[0]),name:String(o.st[1]),from:0});
 if(o.ns)s.sets.push({code:String(o.ns),name:'',from:s.idx+1});
 if(o.c&&P[o.c[0]]){const r=o.c[3];s.cur={pid:+o.c[0],bid:o.c[1]==null?null:+o.c[1],leader:ti(o.c[2]),hist:[],vals:[],rtm:r?{t:ti(r[0]),stage:String(r[1]),amt:+r[2]}:null}}
 if(o.lg)s.log=cut(o.lg,7).map(x=>({pid:unId(x.slice(0,2)),t:x[2]==='-'?null:ti(parseInt(x[2],36)),price:parseInt(x.slice(3,6),36),how:HU[x[6]]}));
 if(o.ln)s.logN=o.ln.map(Number);
 if(o.p==='results')s.teams.forEach((t,i)=>t.squad.forEach(x=>{if(x.how!=='ret')s.log.push({pid:x.pid,t:i,price:x.price,how:x.how})}));
 if(o.sp&&P[o.sp[0]])s.stamp={pid:+o.sp[0],t:ti(o.sp[1]),price:+o.sp[2],how:String(o.sp[3])};
 if(o.sn){const m=x=>[parseInt(x[0],36),parseInt(x[1],36),parseInt(x.slice(2,4),36),parseInt(x.slice(4,6),36),parseInt(x[6],36)];
  s.season={table:o.sn[0].map(r=>({i:+r[0],p:+r[1],w:+r[2],l:+r[3],pts:+r[4],nrr:+r[5]})),po:o.sn[1].map(x=>({label:clean(x[0],20),m:m(x[1])})),league:cut(o.sn[2],7).map(m),champ:+o.sn[3],runner:+o.sn[4]}}
 return s;
}

/* ---------- connection ---------- */
const WHYNOT='Online rooms can\'t connect here. You can still play on one phone below.';
async function getRoom(){
 if(netRoom)return netRoom;
 return netRoom=ROOMS;
}
async function joinRoom(code){
 const r=await getRoom();
 for(let k=0;;k++)try{return await r.join('auction-'+code)}catch(e){
  if(e&&['not_granted','not_permitted','revoked','capability_disabled','capability_removed'].includes(e.code))throw Error(WHYNOT);
  if(k>=2)throw Error('Could not reach the room. Check your internet and try again.');
  await wait(900*(k+1))}
}
const wait=ms=>new Promise(k=>setTimeout(k,ms));
const hostPeer=room=>room.peers().find(p=>p.presence&&p.presence.r==='h'&&p.presence.st);
const newCode=()=>{const a=new Uint32Array(1);crypto.getRandomValues(a);return String(100000+a[0]%900000)};
const seatAway=cid=>!!NET&&cid!==NET.cid&&!(NET.here&&NET.here.has(cid));
let netBusy=false;
function netMsg(t,bad){const e=$('netMsg');e.textContent=t||'';e.classList.toggle('bad',!!bad)}
function nick(){
 const v=clean($('nNick').value,14);
 if(!v){netMsg('Type your name first, so your friends know who is bidding.',1);$('nNick').focus();return ''}
 try{localStorage.setItem(NICK,v)}catch(e){}
 return v;
}

/* ---------- host ---------- */
async function createRoom(){
 if(netBusy)return;const nm=nick();if(!nm)return;
 netBusy=true;netMsg('Creating your room…');
 try{
  let code,room;
  for(let k=0;;k++){code=newCode();room=await joinRoom(code);await wait(700);if(!hostPeer(room)||k>3)break;await room.leave()}
  const fmt=FORMATS[S.form.preset]?S.form.preset:'custom';
  S={phase:'lobby',form:S.form,seats:{},fill:4,fmt};
  hostStart(room,{code,cid:newId(),nm,last:{}});
  netMsg('');save();show();scrollTo(0,0);
 }catch(e){netMsg(e.message||WHYNOT,1)}
 netBusy=false;
}
function hostStart(room,o){
 NET={host:true,room,here:new Set(),...o};document.body.classList.add('online','host');
 room.onPeers(ch=>hostPeers(ch.peers),()=>netBanner('The online room lost its connection. Reload this page to reconnect.'));
 room.onConnection(ok=>netBanner(ok?'':'Reconnecting…'));
 netPublish();
}
let pubT=0;
function netPublish(){ // several changes in one tick become one update
 if(!isHost()||pubT)return;
 pubT=setTimeout(()=>{pubT=0;if(!isHost())return;
  let st=packState();
  if(JSON.stringify(st).length>3900&&st.sn)st.sn[2]='';
  NET.room.presence({r:'h',hid:NET.cid,st}).catch(()=>{});
 },0);
}
setInterval(()=>{if(isHost()&&S.phase==='room'&&S.cur&&!S.paused)netPublish()},2000);
function hostPeers(peers){
 if(!isHost())return;
 const here=new Set(),was=[...NET.here].sort().join();let changed=false;
 for(const p of peers)if(p.presence&&p.presence.r==='p'&&typeof p.presence.cid==='string')here.add(p.presence.cid);
 NET.here=here;if([...here].sort().join()!==was)changed=true;
 for(const p of peers){
  const q=p.presence;if(!q||q.r!=='p'||typeof q.cid!=='string'||q.cid.length>12)continue;
  const nm=clean(q.nm,14)||'Friend',want=typeof q.want==='string'?q.want:'';
  if(S.phase==='lobby'){
   const has=Object.keys(S.seats).find(s=>S.seats[s].cid===q.cid);
   if(want!==(has||'')){
    const free=FR.some(f=>f.s===want)&&(!S.seats[want]||seatAway(S.seats[want].cid));
    if(!want||free){if(has)delete S.seats[has];if(free)S.seats[want]={cid:q.cid,nm};changed=true}}
  }else if(want&&S.phase!=='results'&&!S.teams.some(t=>t.own===q.cid)){ // a late friend takes over a computer or empty team
   const t=S.teams.find(t=>t.s===want);
   if(t&&(t.ai||seatAway(t.own))){t.ai=false;t.own=q.cid;t.who=nm;changed=true}
  }
  const a=q.act;
  if(a&&typeof a==='object'&&+a.n>(NET.last[q.cid]||0)){NET.last[q.cid]=+a.n;try{hostAct(q.cid,a)}catch(e){console.error(e)}}
 }
 if(changed){save();if(S.phase==='lobby')renderLobby();else if(S.phase==='room'){renderTiles();if(S.cur&&S.cur.rtm&&!hold)renderLot()}else if(S.phase!=='results')show()}
}
function hostAct(cid,a){
 const ti=S.teams?S.teams.findIndex(t=>t.own===cid&&!t.ai):-1;if(ti<0)return;const t=S.teams[ti];
 const ids=Array.isArray(a.ids)?[...new Set(a.ids)].filter(i=>P[i]):[];
 if(a.k==='bid'&&S.phase==='room'&&S.cur&&!hold&&!S.cur.rtm&&a.lot===lotKey()){
  const r=check(S,ti);if(r.ok&&r.amt===a.amt)doBid(ti);else netPublish();
 }else if(a.k==='rtm'&&S.phase==='room'&&S.cur&&S.cur.rtm&&a.lot===lotKey()){
  const r=S.cur.rtm;if(a.stage!==r.stage||a.amt!==r.amt)return;
  if(ti!==(r.stage==='raise'?S.cur.leader:r.t))return;
  if(r.stage==='raise'&&a.v!=null&&!raiseOpts(S).includes(a.v))return;
  if(['use','pass','raise','match'].includes(a.act))rtmAct(a.act,a.v);
 }else if(a.k==='ret'&&S.phase==='retain'){
  const l=[];ids.forEach(i=>{const p=P[i];if(p.mega&&p.team===t.s&&!retWhy(l,i,S.cfg))l.push(i)});
  S.ret[t.s]=l;save();renderRetain();
 }else if(a.k==='nom'&&S.phase==='nominate'&&a.rd===S.round){
  const c=new Set(accelCands(S));S.noms[ti]=ids.filter(i=>c.has(i)).slice(0,nomLimit());save();renderNominate();
 }else if(a.k==='xi'&&S.phase==='lineup')hostXI(ti,a);
}
function startOnline(){
 const f=S.form,seats=S.seats,fmt=S.fmt,lobby=S,taken=FR.filter(x=>seats[x.s]&&!seatAway(seats[x.s].cid)).map(x=>x.s);
 if(!seats[Object.keys(seats).find(s=>seats[s].cid===NET.cid)]){$('lbErr').textContent='Pick your own team first.';return}
 const all=taken.slice();for(const x of FR)if(all.length<Math.max(S.fill,taken.length)&&!all.includes(x.s))all.push(x.s);
 if(all.length<2){$('lbErr').textContent='You need at least two teams. Wait for a friend, or add computer teams.';return}
 const g={...f,...(PRESETS[fmt]&&fmt!==f.preset?{...PRESETS[fmt],preset:fmt,timer:ST.timer||PRESETS[fmt].timer}:{}),sel:{},ai:{}};
 all.forEach(s=>{g.sel[s]=true;g.ai[s]=!taken.includes(s)});
 NET.seats=Object.fromEntries(taken.map(s=>[s,seats[s]]));
 S={phase:'setup',form:g};renderSetup();startSetup();
 if(S.phase==='setup'){S=lobby;$('lbErr').textContent=$('setupErr').textContent;show();return}
 S.form=f;save();
}
const seatOf=s=>isHost()&&NET.seats&&NET.seats[s]?{own:NET.seats[s].cid,who:NET.seats[s].nm}:{own:'',who:''};

/* ---------- guest ---------- */
async function enterRoom(code,back){
 if(netBusy)return;code=String(code||'').replace(/\D/g,'');
 if(code.length!==6){netMsg('The code has 6 digits.',1);return}
 const nm=back?back.nm:nick();if(!nm)return;
 netBusy=true;netMsg('Looking for room '+code+'…');
 try{
  const room=await joinRoom(code);let h=null;
  for(let k=0;k<20&&!(h=hostPeer(room));k++)await wait(300);
  const over=h&&h.presence.st.p==='results';
  if(!h||over){await room.leave().catch(()=>{});forgetSeat();throw Error(over?'That auction has finished, so its code and link have expired.':'No open room has that code. It may be mistyped, or the auction is over and the code has expired.')}
  clearTimeout(aiT);clearTimeout(rtmT);clearTimeout(stampT);
  NET={host:false,room,code,nm,cid:back?back.cid:newId(),want:back?back.want:'',hid:h.presence.hid,sig:'',n:0,seen:Date.now()};
  document.body.classList.add('online','guest');remember();
  room.presence({r:'p',cid:NET.cid,nm,want:NET.want});
  room.onPeers(()=>guestSync(),()=>netBanner('You lost the connection to this room. Reload to rejoin.'));
  netMsg('');guestSync();scrollTo(0,0);
 }catch(e){netMsg(e.message||WHYNOT,1);if(NET&&!NET.host)leaveRoom()}
 netBusy=false;
}
const remember=()=>{try{sessionStorage.setItem(NKEY,JSON.stringify({code:NET.code,nm:NET.nm,cid:NET.cid,want:NET.want}))}catch(e){}};
const forgetSeat=()=>{try{sessionStorage.removeItem(NKEY)}catch(e){}};
function guestAct(a){NET.n=Math.max(Date.now(),NET.n+1);NET.room.presence({act:{...a,n:NET.n}}).catch(()=>netBanner('That did not go through. Try again.'))}
function setWant(s){NET.want=s;NET.room.presence({want:s}).catch(()=>{});remember()}
function guestSync(){
 if(!isGuest())return;
 const h=NET.room.peers().find(p=>p.presence&&p.presence.r==='h'&&p.presence.hid===NET.hid&&p.presence.st);
 if(!h){if(NET.done)return;clearTimeout(NET.gone);NET.gone=setTimeout(()=>{if(isGuest()&&!NET.done&&!NET.room.peers().some(p=>p.presence&&p.presence.hid===NET.hid))netBanner('The host is offline. Waiting for them to come back…')},2500);return}
 clearTimeout(NET.gone);netBanner('');
 const st=h.presence.st;if(st===NET.raw)return;NET.raw=st;
 if(st.p==='closed'){leaveRoom();netMsg('The host closed that room, so the code has expired.',1);return}
 try{applyState(st)}catch(e){console.error(e);netBanner('This room sent something this page could not read. Reload to rejoin.')}
}
function applyState(st){
 const old=S,n=unpackState(st),sig=JSON.stringify({...st,l:0});
 left=+st.l||0;
 if(sig===NET.sig){if(S.phase==='room')updateTimer();return}
 NET.sig=sig;S=n;hold=!!n.stamp;
 if(S.phase==='room'){const c=S.cur,me=c&&c.leader!=null&&S.teams[c.leader].own===NET.cid;if(NET.pend&&c&&!hold&&!me)NET.late=true;else if(me||hold||!c)NET.late=false}
 NET.pend=null;
 applyBase(S.cfg&&S.cfg.format==='mini'?'mini':'mega');
 const me=S.teams?S.teams.findIndex(t=>t.own===NET.cid):-1;
 if(S.phase==='retain'&&me>=0&&NET.ret)S.ret[S.teams[me].s]=NET.ret;
 if(S.phase==='nominate'&&me>=0&&NET.nom&&NET.nom.rd===S.round)S.noms[me]=NET.nom.ids;
 if(S.phase==='lobby'&&NET.want){const x=S.seats[NET.want];if(x&&x.cid!==NET.cid&&!x.away){setWant('');$('lbErr').textContent=x.nm+' took that team first. Pick another.'}}
 if(S.phase==='results'&&!NET.done){NET.done=true;forgetSeat()}
 if(S.phase!==old.phase){show();scrollTo(0,0);if(S.phase!=='room')return}
 if(S.phase==='lobby')renderLobby();
 else if(S.phase==='retain')renderRetain();
 else if(S.phase==='nominate')renderNominate();
 else if(S.phase==='lineup')renderLineup();
 else if(S.phase==='results')renderResults();
 else{
  const c=S.cur,o=old.cur,sm=S.stamp;
  if(sm){
   const next=S.cur;S.cur={pid:sm.pid,bid:sm.price||null,leader:sm.t,hist:[],vals:[],rtm:null};S.idx--;renderLot(sm);S.idx++;S.cur=next;
   if(!old.stamp){if(sm.t!=null)SFX.gavel();else SFX.unsold()}
  }else if(c&&o&&!old.stamp&&!c.rtm&&!o.rtm&&c.pid===o.pid&&old.phase==='room'&&S.paused===old.paused&&S.idle===old.idle){if(c.bid!==o.bid||c.leader!==o.leader){SFX.click();patchBid()}else updateTimer()}
  else renderLot();
  renderTiles();renderSquads($('squads'),false);renderUpNext();renderLog();
 }
}

/* ---------- leaving ---------- */
function dropNet(){
 const n=NET;NET=null;if(n){clearTimeout(n.gone);const go=()=>n.room.leave().catch(()=>{});
  if(n.host)n.room.presence({st:S.phase==='results'?packState():{p:'closed'}}).catch(()=>{}).then(()=>setTimeout(go,900));else go()}
 document.body.classList.remove('online','host','guest');netBanner('');
}
function leaveRoom(){ // a friend goes back to their own saved auction, if they had one
 forgetSeat();dropNet();hold=false;clearTimeout(stampT);loadSaved();show();scrollTo(0,0);aiSchedule();rtmAI();
}
function closeLobby(){const f=S.form;dropNet();S={phase:'setup',form:f};save();show();scrollTo(0,0)}
function netBanner(t){const e=$('netBan');if(e.textContent!==t)e.textContent=t;e.hidden=!t}

/* ---------- lobby ---------- */
function renderLobby(){
 const me=Object.keys(S.seats).find(s=>S.seats[s].cid===NET.cid),host=NET.host;
 $('lbCode').textContent=NET.code.slice(0,3)+' '+NET.code.slice(3);
 $('lbLink').textContent=PAGE_URL+'#join-'+NET.code;
 $('lbFmt').value=S.fmt;$('lbFill').value=String(S.fill);$('lbFmt').disabled=$('lbFill').disabled=!host;
 $('lbTitle').textContent=host?'Your room is open':'You\'re in the room';
 $('lbHint').textContent=me?(host?'Start when your friends have picked their teams. Keep this page open: your phone runs the auction.':'You have '+me+'. The host will start the auction.'):'Tap the team you want to bid for.';
 setHtml($('lbTeams'),FR.map(f=>{const x=S.seats[f.s],away=x&&(host?seatAway(x.cid):x.away),my=f.s===me,busy=x&&!away&&!my;
  return `<button class="ltile${my?' my':''}" data-seat="${f.s}" aria-pressed="${my}" ${busy?'disabled':''} style="--tb:${f.c};--tc:${txt(f.c)}"><b>${crest(f)}${f.s}</b><span>${my?'You':busy?esc(x.nm):'Free'}</span></button>`}).join(''));
}
function takeSeat(s){
 $('lbErr').textContent='';
 if(NET.host){const has=Object.keys(S.seats).find(k=>S.seats[k].cid===NET.cid);if(S.seats[s]&&!seatAway(S.seats[s].cid)&&has!==s)return;if(has)delete S.seats[has];if(has!==s)S.seats[s]={cid:NET.cid,nm:NET.nm};save();renderLobby()}
 else setWant(NET.want===s?'':s);
}
async function copyText(t,btn,label){
 let ok=true;try{await navigator.clipboard.writeText(t)}catch(e){ok=false}
 btn.textContent=ok?'Copied':'Hold the text to copy';setTimeout(()=>btn.textContent=label,2200);
}
function hashJoin(){
 const m=/^#join-(\d{6})$/.exec(location.hash);if(!m||NET)return false;
 $('nCode').value=m[1];if(S.phase!=='setup')return enterRoomAsk(m[1]);
 netMsg('You\'re invited to room '+m[1]+'. Type your name and tap Join.');$('online').scrollIntoView();return true;
}
function enterRoomAsk(code){ // an invite opened while an old auction is on screen: show the start page, the saved auction stays saved
 S={phase:'setup',form:S.form||freshForm()};show();netMsg('You\'re invited to room '+code+'. Type your name and tap Join. Your saved auction is kept unless you start a new one.');return true;
}
function netInit(){
 try{$('nNick').value=localStorage.getItem(NICK)||''}catch(e){}
 $('bCreate').addEventListener('click',createRoom);
 $('joinForm').addEventListener('submit',e=>{e.preventDefault();enterRoom($('nCode').value)});
 $('lobby').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.seat)takeSeat(b.dataset.seat);
  else if(b.id==='lbCopyCode')copyText(NET.code,b,'Copy code');
  else if(b.id==='lbCopyLink')copyText(PAGE_URL+'#join-'+NET.code,b,'Copy invite link');
  else if(b.id==='lbStart')startOnline();
  else if(b.id==='lbLeave')NET.host?closeLobby():leaveRoom()});
 $('lbFmt').addEventListener('change',e=>{if(isHost()){S.fmt=e.target.value;save()}});
 $('lbFill').addEventListener('change',e=>{if(isHost()){S.fill=+e.target.value;save()}});
 // Bids count the moment the finger lands: waiting for the full tap can lose it when the button changes underneath.
 $('bidbar').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-bid]'),bar=$('bidbar');
  if(!b||b.disabled||e.button||bar.scrollHeight>bar.clientHeight+1)return;bar._t=performance.now();doBid(+b.dataset.bid)});
 $('bidbar').addEventListener('click',e=>{if(e.detail&&performance.now()-($('bidbar')._t||-1e4)<900)return;const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.bid!=null)doBid(+b.dataset.bid);else if(b.dataset.take)setWant(b.dataset.take);else if(b.dataset.role!=null)chooseRole(b.dataset.role)});
 addEventListener('hashchange',hashJoin);
 let seat=null;try{seat=JSON.parse(sessionStorage.getItem(NKEY)||'null')}catch(e){}
 if(seat&&seat.code){if(S.net)S={phase:'setup',form:S.form};show();enterRoom(seat.code,seat);return}
 if(S.net){const n=S.net; // the host reloaded: reopen the same room
  const inv=/^#join-(\d{6})$/.exec(location.hash);
  if(S.phase==='results'||S.phase==='setup'){delete S.net;save();show()}
  else if(inv&&inv[1]!==n.code){hashJoin();return}
  else{document.body.classList.add('online','host');NET={host:true,...n,here:new Set(),room:{presence:async()=>{},leave:async()=>{}}};show();netBanner('Reconnecting your room…');
   joinRoom(n.code).then(async r=>{
    await wait(700);for(let k=0;k<12&&hostPeer(r);k++)await wait(800); // our own page from before the reload fades out; one that stays is another open tab
    if(!isHost())return r.leave();
    if(hostPeer(r)){r.leave();NET=null;document.body.classList.remove('online','host');netBanner('');S={phase:'setup',form:S.form};show();netMsg('This room is already open in another tab or window. Go back to that one to run the auction.',1);return}
    hostStart(r,n);netBanner('');show()},e=>netBanner('Could not reopen the online room. Reload to try again.'))}
  return}
 hashJoin();
}
