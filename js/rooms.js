// Live rooms on Firebase Realtime Database. Each open page keeps one small entry in its room:
// rooms/auction-<code>/peers/<page>. The entry disappears when that page closes, so a finished room leaves nothing behind.
const ROOMS=(()=>{
 let ready=null;
 const script=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{s.remove();no(Error('load'))};document.head.append(s)});
 const soon=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(Error('timeout')),ms))]);
 async function start(){
  const c=window.FIREBASE_CONFIG||{};
  if(!c.apiKey||!c.databaseURL)throw Object.assign(Error('no config'),{code:'not_granted'});
  if(!window.firebase||!firebase.database){await script('vendor/firebase-app-compat.js');await Promise.all([script('vendor/firebase-auth-compat.js'),script('vendor/firebase-database-compat.js')])}
  if(!firebase.apps.length)firebase.initializeApp(c);
  const e=window.FIREBASE_EMULATOR,au=firebase.auth(),db=firebase.database();
  if(e&&!start.emu){start.emu=1;au.useEmulator('http://127.0.0.1:'+e.auth,{disableWarnings:true});db.useEmulator('127.0.0.1',e.db)}
  await soon(au.authStateReady?au.authStateReady():Promise.resolve(),8000);
  const u=au.currentUser||(await soon(au.signInAnonymously(),12000)).user;
  return{db,uid:u.uid};
 }
 const open=()=>ready||(ready=start().catch(e=>{ready=null;throw e}));
 async function join(name){
  const{db,uid}=await open(),room=db.ref('rooms/'+name+'/peers'),id=room.push().key,mine=room.child(id),info=db.ref('.info/connected');
  const peers=new Map(),hs=[],es=[],cs=[];let me={},live=true,on=false,t=0,q=false;
  const list=()=>[...peers.values()];
  const fire=()=>{if(!q){q=true;setTimeout(()=>{q=false;if(live)hs.forEach(h=>h({peers:list()}))},0)}};
  const put=()=>mine.set({d:JSON.stringify(me),u:uid});
  const read=s=>{const v=s.val(),o=peers.get(s.key);if(!v||typeof v.d!=='string')return;if(o&&o.raw===v.d)return;
   try{const p=JSON.parse(v.d);if(p&&typeof p==='object')peers.set(s.key,{peer:s.key,isMe:s.key===id,raw:v.d,presence:p});fire()}catch(e){}};
  const fail=()=>{if(live)es.forEach(f=>f({code:'revoked'}))};
  room.on('child_added',read,fail);room.on('child_changed',read,fail);room.on('child_removed',s=>{peers.delete(s.key);fire()},fail);
  const conn=s=>{on=!!s.val();cs.forEach(h=>h(on));if(on&&live){mine.onDisconnect().remove();put().catch(()=>{})}};
  info.on('value',conn);
  const leave=async()=>{if(!live)return;live=false;clearTimeout(t);info.off('value',conn);room.off();await mine.remove().catch(()=>{});mine.onDisconnect().cancel().catch(()=>{})};
  try{await soon(room.once('value'),10000)}catch(e){leave();throw e&&/permission/i.test(e.message+e.code)?Object.assign(Error('denied'),{code:'not_permitted'}):e}
  return{name,leave,peers:list,connected:()=>on,
   onPeers(h,e){hs.push(h);if(e)es.push(e);fire()},
   onConnection(h){cs.push(h);setTimeout(()=>live&&h(on),0)},
   async presence(x){
    const n={...me,...x};for(const k in n)if(n[k]===null)delete n[k];
    if(JSON.stringify(n).length>4200)throw Object.assign(Error('too big'),{code:'invalid_argument'});
    me=n;if(!t)t=setTimeout(()=>{t=0;if(live&&on)put().catch(()=>{})},30)}};
 }
 return{join};
})();
