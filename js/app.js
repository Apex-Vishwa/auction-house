// IPL auction room: screens and game flow. Players and rules are in engine.js, card types in styles.js.

const FR=[
 {s:'CSK',n:'Chennai Super Kings',c:'#f2c200',k:'#1b3f8b'},
 {s:'MI',n:'Mumbai Indians',c:'#0b4ea2',k:'#d1ab3e'},
 {s:'RCB',n:'Royal Challengers Bengaluru',c:'#c8102e',k:'#141414'},
 {s:'KKR',n:'Kolkata Knight Riders',c:'#3a225d',k:'#d4a935'},
 {s:'SRH',n:'Sunrisers Hyderabad',c:'#f26522',k:'#141414'},
 {s:'DC',n:'Delhi Capitals',c:'#1f4fa3',k:'#e0262b'},
 {s:'PBKS',n:'Punjab Kings',c:'#d71920',k:'#d9d9d9'},
 {s:'RR',n:'Rajasthan Royals',c:'#e4157f',k:'#2a3990'},
 {s:'GT',n:'Gujarat Titans',c:'#1c2c4c',k:'#b9975b'},
 {s:'LSG',n:'Lucknow Super Giants',c:'#0057b8',k:'#f47b20'}];
const lum=h=>{const n=parseInt(h.slice(1),16),f=x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4};return .2126*f(n>>16)+.7152*f(n>>8&255)+.0722*f(n&255)};
const txt=h=>lum(h)>.4?'#14110a':'#ffffff';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=l=>l>=100?'₹'+(l/100).toFixed(2).replace(/\.?0+$/,'')+' Cr':'₹'+l+' L';
const big=l=>fmt(l).replace(/ (Cr|L)$/,'<small> $1</small>');
const $=id=>document.getElementById(id);
const K='ipl-auction-room-v3';
const PRESETS={real:{format:'mega',purse:120,minSquad:18,maxSquad:25,maxOS:8,timer:10,pool:'all',retain:true,rtm:true},mini:{format:'mini',purse:120,minSquad:18,maxSquad:25,maxOS:8,timer:10,pool:'all',retain:false,rtm:false},quick:{format:'mega',purse:60,minSquad:11,maxSquad:15,maxOS:4,timer:8,pool:'70',retain:false,rtm:false}};
const APP_VERSION='1.0.0';
const SKEY='ipl-settings';
let ST={timer:0,diff:'normal',speed:'fast'};
try{Object.assign(ST,JSON.parse(localStorage.getItem(SKEY)||'{}'))}catch(e){}
const DIFF={easy:.85,normal:1,hard:1.15};
AIMULT=DIFF[ST.diff]||1;
const saveST=()=>{try{localStorage.setItem(SKEY,JSON.stringify(ST))}catch(e){}};
const freshForm=()=>({preset:'real',...PRESETS.real,...(ST.timer?{timer:ST.timer}:{}),shuffle:true,
 sel:{CSK:true,MI:true,RCB:true,KKR:true},names:Object.fromEntries(FR.map(f=>[f.s,f.n])),ai:{RCB:true,KKR:true}});
let S={phase:'setup',form:freshForm()};
let callKey='',left=0,hold=false,stampT=0,aiT=0,rtmT=0,finishArm=0,newArm=0;
const PHASES=['setup','lobby','retain','nominate','room','results'];

function save(){
 if(isGuest())return;
 if(isHost()){S.net={code:NET.code,cid:NET.cid,nm:NET.nm,last:NET.last,seats:NET.seats};netPublish()}
 try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}}
function show(){
 for(const id of PHASES)$(id).hidden=S.phase!==id;
 $('bFinish').hidden=!(S.phase==='room'||S.phase==='nominate');$('livePill').hidden=S.phase!=='room';document.body.dataset.phase=S.phase;$('bidbar').hidden=S.phase!=='room';
 if(!finishArm)$('bFinish').textContent=isGuest()?'Leave':'Finish';
 if(S.phase==='lobby')renderLobby();
 if(S.phase==='setup')renderSetup();
 if(S.phase==='retain')renderRetain();
 if(S.phase==='nominate')renderNominate();
 if(S.phase==='room')renderRoom();
 if(S.phase==='results')renderResults();
}
const T=()=>S.cfg.timer?Math.max(NET?7:0,S.round>0?Math.max(4,Math.round(S.cfg.timer*.6)):S.cfg.timer):0;

/* ---------- player pictures ----------
   Drop a picture named after the player (for example "Virat Kohli.jpg") into assets/www/players/
   and run tool/sync_pictures.ps1. It writes players/manifest.js, which maps each name to its file.
   Spaces, capitals and punctuation in the name do not matter. Players without a picture get a placeholder. */
const slug=s=>String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]/g,'');
const PICS=window.PLAYER_PICS||{};
const FACES=window.PLAYER_FACES||{cols:1,rows:1,names:[]};
const FACE=Object.fromEntries(FACES.names.map((n,i)=>[n,`background-position:${(i%FACES.cols)/(FACES.cols-1)*100}% ${Math.floor(i/FACES.cols)/(FACES.rows-1)*100}%`]));
{const im=new Image();im.onload=()=>document.body.classList.add('faces');im.src='players/faces.webp'} // initials show until the sheet is here
P.forEach(p=>p.slug=slug(p.name));
const picUrl=p=>PICS[p.slug]?'players/'+encodeURIComponent(PICS[p.slug]):'';
const preImgs=new Map(); // the next players' pictures, fetched before they come up
function preload(){for(const id of S.queue.slice(S.idx+1,S.idx+4)){const u=P[id]&&picUrl(P[id]);if(u&&!preImgs.has(u)){const im=new Image();im.src=u;preImgs.set(u,im);if(preImgs.size>8)preImgs.delete(preImgs.keys().next().value)}}}
const initials=n=>{const w=n.replace(/[^A-Za-z\s-]/g,' ').split(/[\s-]+/).filter(Boolean);return((w[0]||'?')[0]+(w.length>1?w[w.length-1][0]:'')).toUpperCase()};
const gone="this.parentNode.classList.remove('has');this.remove()";
function photo(p,col){
 const u=picUrl(p);
 return `<div class="photo${u?' has':''}" style="--pc:${col}">${u?`<img src="${u}" alt="${esc(p.name)}" decoding="async" onerror="${gone}">`:''}<div class="ph"><b>${esc(initials(p.name))}</b>${fig(p.role,col)}</div><span class="tagc">${RSHORT[p.role]}</span><span class="rate"><b>${p.rt}</b><small>RTG</small></span></div>`;
}
function ava(p){
 const f=FACE[p.slug],col=(CTRY[p.ctry]||[0,'#555'])[1];
 return `<span class="ava${f?' has':''}" style="--pc:${col}">${f?`<i style="${f}"></i>`:''}<b>${esc(initials(p.name))}</b></span>`;
}

/* ---------- setup ---------- */
function renderSetup(){
 const f=S.form;
 $('frList').innerHTML=FR.map(x=>{const on=!!f.sel[x.s],ai=!!f.ai[x.s];return `<div class="fr${on?'':' off'}" style="--tb:${x.c};--tk:${x.k}">
  <button class="chip" data-tog="${x.s}" aria-pressed="${on}" aria-label="${on?'Remove':'Add'} ${x.s}" style="background:${x.c};color:${txt(x.c)};border-color:${x.k}">${x.s}</button>
  <input id="n-${x.s}" value="${esc(f.names[x.s]??x.n)}" aria-label="${x.s} team name" ${on?'':'disabled'}>
  <span class="seg" role="group" aria-label="Who bids for ${x.s}"><button data-ai="${x.s}" data-v="0" class="${ai?'':'on'}" ${on?'':'disabled'}>Friend</button><button data-ai="${x.s}" data-v="1" class="${ai?'on':''}" ${on?'':'disabled'}>Computer</button></span></div>`}).join('');
 $('fPurse').value=f.purse;$('fTimer').value=f.timer;$('fMin').value=f.minSquad;$('fMax').value=f.maxSquad;$('fOs').value=f.maxOS;$('fPool').value=f.pool;
 $('fSound').checked=SFX.enabled();$('fShuffle').checked=!!f.shuffle;$('fRetain').checked=!!f.retain;$('fRtm').checked=!!f.rtm;
 const mini=f.format==='mini';
 for(const id of['fPurse','fMin','fMax','fOs','fPool','fRetain','fRtm'])$(id).disabled=mini;
 poolHint();
 $('pFull').classList.toggle('on',f.preset==='real');$('pMini').classList.toggle('on',f.preset==='mini');$('pQuick').classList.toggle('on',f.preset==='quick');
}
function poolHint(){
 const f=S.form,sel=FR.filter(x=>f.sel[x.s]),n=sel.length,mp=P.length,pool=f.pool==='all'?mp:Math.min(mp,+f.pool);
 if(f.format==='mini'){$('poolHint').textContent=`Mini auction: ${P.filter(p=>p.inAuc).length} players from the real December 16, 2026 auction list. Each team starts with its real squad and purse, so the purse and squad fields are fixed. `+sel.map(x=>`${x.s} ${fmt(MINI[x.s])} for ${25-P.filter(p=>p.kept&&p.team===x.s).length} slots`).join(', ')+'.';return}
 $('poolHint').textContent=`The pool has ${pool} players.`+(n*f.minSquad>pool?` That isn't enough to give ${n} teams ${f.minSquad} players each, so some squads will finish short. A bigger pool or a smaller minimum fixes that.`:` That's enough for ${n} teams of ${f.minSquad} or more.`);
}
function readFields(){
 const f=S.form;
 f.purse=+$('fPurse').value;f.timer=+$('fTimer').value;f.minSquad=+$('fMin').value;f.maxSquad=+$('fMax').value;f.maxOS=+$('fOs').value;f.pool=$('fPool').value;
 f.shuffle=$('fShuffle').checked;f.retain=$('fRetain').checked;f.rtm=$('fRtm').checked;
}
$('setup').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const f=S.form;
 if(b.dataset.tog){f.sel[b.dataset.tog]=!f.sel[b.dataset.tog];renderSetup();save()}
 else if(b.dataset.ai){f.ai[b.dataset.ai]=b.dataset.v==='1';renderSetup();save()}
 else if(b.id==='pFull'||b.id==='pQuick'||b.id==='pMini'){const k={pFull:'real',pQuick:'quick',pMini:'mini'}[b.id];Object.assign(f,PRESETS[k],{preset:k},ST.timer?{timer:ST.timer}:{});renderSetup();save()}
 else if(b.id==='bStart')startSetup();
});
$('setup').addEventListener('input',e=>{
 const t=e.target;
 if(t.id==='fSound'){SFX.set(t.checked);return}
 if(t.id&&t.id.startsWith('n-'))S.form.names[t.id.slice(2)]=t.value;
 else{readFields();poolHint();if(t.id!=='fTimer'&&t.id!=='fShuffle'){S.form.preset=S.form.format==='mini'?'mini':'';if(S.form.format!=='mini'){$('pFull').classList.remove('on');$('pQuick').classList.remove('on')}}}
 save();
});
function startSetup(){
 readFields();const f=S.form;for(const k of['purse','timer','minSquad','maxSquad','maxOS'])f[k]=Math.round(f[k]);
 const err=$('setupErr');
 const picked=FR.filter(x=>f.sel[x.s]);
 const bad=picked.length<2?'Pick at least two franchises.':
  !(f.purse>=20&&f.purse<=300)?'Set a purse between ₹20 Cr and ₹300 Cr.':
  !(f.maxSquad>=5&&f.maxSquad<=25)?'Set a maximum squad between 5 and 25.':
  !(f.minSquad>=1&&f.minSquad<=f.maxSquad)?'The minimum squad has to be between 1 and the maximum.':
  !(f.maxOS>=0&&f.maxOS<=f.maxSquad)?'Overseas players allowed has to be between 0 and the maximum squad.':
  !(f.timer>=0&&f.timer<=60)?'Set the timer between 0 and 60 seconds.':
  f.minSquad*30>f.purse*100?'That purse is too small for the minimum squad at ₹30 L each.':'';
 err.textContent=bad;if(bad)return;
 if(f.format==='mini'){beginMini(picked);return}
 applyBase('mega');
 const cfg={format:'mega',purse:Math.round(f.purse*100),minSquad:f.minSquad,maxSquad:f.maxSquad,maxOS:f.maxOS,timer:f.timer,retain:f.retain,rtm:f.rtm,pool:f.pool,shuffle:f.shuffle};
 S={phase:'retain',form:f,cfg,round:0,unsold:[],log:[],paused:false,noms:{},rest:[],queue:[],sets:[],idx:0,cur:null,ret:{},
  teams:picked.map(x=>({s:x.s,name:(f.names[x.s]||x.n).trim()||x.n,c:x.c,k:x.k,ai:!!f.ai[x.s],...seatOf(x.s),purse:cfg.purse,start:cfg.purse,squad:[],rtm:{left:0,c:0,u:0}}))};
 S.teams.forEach(t=>S.ret[t.s]=t.ai&&cfg.retain?aiRetain(t.s,cfg):[]);
 if(!cfg.retain)beginAuction();else{save();show();scrollTo(0,0)}
}

/* ---------- retentions ---------- */
function renderRetain(){
 setList($('rgrid'),S.teams.map(t=>{
  const ids=S.ret[t.s],pr=retPrices(ids,S.cfg),cost=retCost(ids,S.cfg),c=ids.filter(i=>P[i].capped).length,u=ids.length-c;
  const rtm=S.cfg.rtm?`${6-ids.length} Right to Match card${6-ids.length===1?'':'s'}`:'No Right to Match';
  const my=mine(S.teams.indexOf(t)),own=P.filter(p=>p.mega&&p.team===t.s).sort((a,b)=>b.rt-a.rt);
  return `<div class="rcard"><header style="--tb:${t.c};--tc:${txt(t.c)}"><b>${esc(t.name)}${t.ai?' · computer':NET?' · '+esc(my?'you':t.who):''}</b>
   <span>Keeping ${c} capped, ${u} uncapped · ${fmt(cost)} spent · ${fmt(S.cfg.purse-cost)} left</span><span>${rtm}</span></header>
   ${own.map(p=>{const on=ids.includes(p.id),why=on?'':retWhy(ids,p.id,S.cfg);
    return `<button class="rrow" data-ret="${t.s}" data-pid="${p.id}" aria-pressed="${on}" ${!my||(!on&&why)?'disabled':''}>
     <span>${ava(p)}${esc(p.name)}<span class="cap">${p.capped?(p.os?'overseas':'capped'):'uncapped'}</span></span>
     <small>${on?fmt(pr[p.id]):why||RSHORT[p.role]+' · '+p.rt}</small></button>`}).join('')}</div>`}));
}
$('retain').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.ret){const l=S.ret[b.dataset.ret],id=+b.dataset.pid,i=l.indexOf(id);
  if(i>=0)l.splice(i,1);else if(!retWhy(l,id,S.cfg))l.push(id);if(isGuest()){NET.ret=l;guestAct({k:'ret',ids:l})}save();renderRetain()}
 else if(b.id==='bRetGo')beginAuction();
 else if(b.id==='bRetBack'){S={phase:'setup',form:S.form};save();show()}
});
function beginAuction(){
 const cfg=S.cfg,kept=new Set();
 S.teams.forEach(t=>{
  const ids=cfg.retain?S.ret[t.s]:[],pr=retPrices(ids,cfg);
  t.squad=ids.map(id=>({pid:id,price:pr[id],how:'ret'}));t.purse=cfg.purse-retCost(ids,cfg);ids.forEach(id=>kept.add(id));
  const c=ids.filter(i=>P[i].capped).length,u=ids.length-c;
  t.rtm=cfg.rtm?{left:6-ids.length,c:5-c,u:2-u}:{left:0,c:0,u:0};
 });
 let pool=P.filter(p=>!kept.has(p.id)).sort((a,b)=>b.rt-a.rt).map(p=>p.id);
 if(cfg.pool!=='all')pool=pool.slice(0,+cfg.pool);
 const{queue,sets,rest}=buildQueue(pool,cfg.shuffle,Math.random);
 Object.assign(S,{phase:'room',queue,sets,rest,idx:0,round:0});
 if(queue.length)startPlayer(S,Math.random);else S.cur=null;
 left=T();save();show();aiSchedule();scrollTo(0,0);
}

function beginMini(picked){
 const f=S.form;applyBase('mini');
 const cfg={format:'mini',purse:12000,minSquad:18,maxSquad:25,maxOS:8,timer:f.timer,retain:false,rtm:false,pool:'all',shuffle:f.shuffle};
 S={phase:'room',form:f,cfg,round:0,unsold:[],log:[],paused:false,noms:{},ret:{},
  teams:picked.map(x=>({s:x.s,name:(f.names[x.s]||x.n).trim()||x.n,c:x.c,k:x.k,ai:!!f.ai[x.s],...seatOf(x.s),purse:MINI[x.s],start:MINI[x.s],
   squad:P.filter(p=>p.kept&&p.team===x.s).map(p=>({pid:p.id,price:0,how:'ret'})),rtm:{left:0,c:0,u:0}}))};
 const pool=P.filter(p=>p.inAuc).map(p=>p.id);
 const{queue,sets,rest}=buildQueue(pool,f.shuffle,Math.random,false);
 Object.assign(S,{queue,sets,rest,idx:0});
 if(queue.length)startPlayer(S,Math.random);else S.cur=null;
 left=T();save();show();aiSchedule();scrollTo(0,0);
}

/* ---------- drawing ---------- */
// Placeholder figure shown on a player's card until his picture is added.
function fig(role,col){
 const skin='#b97a56',glove='#f4f4f4';
 let s=`<svg class="fig" viewBox="0 0 140 170" aria-hidden="true"><ellipse cx="70" cy="164" rx="46" ry="6" fill="#000" opacity=".3"/>`;
 s+=`<path d="M58 108 L52 158 M82 108 L88 158" stroke="#f3f3f3" stroke-width="13" stroke-linecap="round"/>`;
 if(role!=='BOWL')s+=`<rect x="44" y="122" width="15" height="38" rx="6" fill="#fff" stroke="#c9c9c9"/><rect x="81" y="122" width="15" height="38" rx="6" fill="#fff" stroke="#c9c9c9"/>`;
 s+=`<path d="M50 160 h-12 q-4 0 -4 -4 h16z M90 160 h12 q4 0 4 -4 h-16z" fill="#222"/>`;
 s+=`<path d="M46 60 Q70 50 94 60 L91 112 L49 112 Z" fill="${col}"/><path d="M48 80 H92" stroke="#fff" stroke-opacity=".35" stroke-width="5"/><path d="M60 56 L70 66 L80 56" stroke="#fff" stroke-opacity=".6" stroke-width="3" fill="none"/>`;
 if(role==='BAT'||role==='AR'){
  s+=`<path d="M50 66 Q60 84 86 60 M90 66 L88 58" stroke="${col}" stroke-width="10" stroke-linecap="round" fill="none"/>`;
  s+=`<g transform="rotate(32 92 56)"><rect x="88" y="54" width="8" height="18" rx="3" fill="#333"/><rect x="85" y="4" width="14" height="52" rx="5" fill="#e6c88f" stroke="#a7834f" stroke-width="2"/></g><circle cx="88" cy="58" r="6" fill="${glove}"/>`;
  if(role==='AR')s+=`<circle cx="36" cy="96" r="6" fill="#c62828"/><path d="M33 93 q3 3 6 6" stroke="#fff" stroke-width="1"/>`;
 }else if(role==='WK'){
  s+=`<path d="M50 66 Q38 84 34 96 M90 66 Q102 84 106 96" stroke="${col}" stroke-width="10" stroke-linecap="round" fill="none"/>`;
  s+=`<ellipse cx="32" cy="102" rx="11" ry="13" fill="${glove}" stroke="#bbb" stroke-width="2"/><ellipse cx="108" cy="102" rx="11" ry="13" fill="${glove}" stroke="#bbb" stroke-width="2"/>`;
 }else{
  s+=`<path d="M90 64 Q104 38 100 14 M50 66 Q36 78 30 70" stroke="${col}" stroke-width="10" stroke-linecap="round" fill="none"/>`;
  s+=`<circle cx="100" cy="10" r="7" fill="#c62828"/><path d="M95 7 q5 3 10 6" stroke="#fff" stroke-width="1.2"/><circle cx="29" cy="70" r="5" fill="${skin}"/>`;
 }
 s+=`<rect x="64" y="46" width="12" height="10" fill="${skin}"/><circle cx="70" cy="38" r="15" fill="${skin}"/>`;
 if(role==='BOWL')s+=`<path d="M54 36 Q70 16 86 36 L94 38 L54 38Z" fill="${col}"/><path d="M54 37 H94" stroke="#000" stroke-opacity=".25" stroke-width="2"/>`;
 else s+=`<path d="M53 40 Q53 19 70 19 Q87 19 87 40Z" fill="#1d2433"/><path d="M54 42 H86 M57 47 H83 M62 41 V52 M70 41 V53 M78 41 V52" stroke="#a3abbd" stroke-width="2"/>`;
 return s+'</svg>';
}
const chip=(t,big)=>`<span class="chip" style="background:${t.c};color:${txt(t.c)};border-color:${t.k}${big?'':';min-height:28px'}">${esc(t.s)}</span>`;

/* ---------- room ---------- */
function setInfo(){let n=null;for(const s of S.sets)if(s.from<=S.idx)n=s;return n||{code:'',name:''}}
function renderRoom(){renderLot();renderTiles();renderSquads($('squads'),false);renderUpNext();renderLog()}
const waitFor=t=>t.ai?'<span>The computer is deciding…</span>':`<span>Waiting for ${esc(t.who||t.s)} to decide…</span>${isHost()?`<button class="soft" data-skip="1">Skip ${esc(t.s)}</button>`:''}`;
function rtmPanel(){
 const c=S.cur,r=c.rtm,R=S.teams[r.t],L=S.teams[c.leader],p=P[c.pid];
 let msg='',btns='';
 if(r.stage==='ask'){
  msg=`<b>Right to Match.</b> ${esc(p.name)} played for ${esc(R.name)}, which can buy the player back for ${fmt(r.amt)} with one of its ${R.rtm.left} RTM card${R.rtm.left===1?'':'s'}.`;
  btns=!mine(r.t)?waitFor(R):`<button class="sell" data-rtm="use">Use RTM for ${esc(R.s)}</button><button class="soft" data-rtm="pass">Let ${esc(L.s)} have the player</button>`;
 }else if(r.stage==='raise'){
  msg=`<b>${esc(R.s)} used its RTM card.</b> ${esc(L.name)} gets one final raise. If it doesn't raise, ${esc(R.s)} gets the player for ${fmt(r.amt)}.`;
  btns=!mine(c.leader)?waitFor(L):raiseOpts(S).map(a=>`<button class="soft" data-raise="${a}">Raise to ${fmt(a)}</button>`).join('')+`<button class="sell uns" data-raise="none">No raise</button>`;
 }else{
  const can=roomFor(S,r.t,c.pid,r.amt);
  msg=`<b>${esc(L.s)} raised to ${fmt(r.amt)}.</b> ${esc(R.name)} can match it and take the player, or pass.`;
  btns=!mine(r.t)?waitFor(R):`<button class="sell" data-match="1" ${can?'':'disabled'}>${can?'Match '+fmt(r.amt):'Can\'t afford to match'}</button><button class="soft" data-match="0">Pass</button>`;
 }
 return `<div class="rtmbox"><p>${msg}</p><div class="ctrls">${btns}</div></div>`;
}
function renderLot(stamp){
 const lot=$('lot');
 if(!S.cur){
  const n=isGuest()?S.candN:accelCands(S).length,main=S.round===0;
  lot.innerHTML=`<div class="done"><h2>${main?'The main sets are done':'Accelerated round '+S.round+' is done'}</h2>
   <p>${n?`${n} player${n>1?'s are':' is'} still available, counting the unsold ones. In the real auction they go into the accelerated process, where each franchise names the players it wants called.`:'No one is left in the pool.'}</p>
   ${isGuest()?'<p><b>Waiting for the host to carry on.</b></p>':''}<div class="ctrls hostonly">${n?`<button class="sell" id="bAccel">Name players for accelerated round ${S.round+1}</button>`:''}<button class="soft" id="bEnd">See the final squads</button></div></div>`;
  return;
 }
 const c=S.cur,p=P[c.pid],ct=CTRY[p.ctry]||[p.ctry,'#666'],ld=c.leader!=null?S.teams[c.leader]:null,si=setInfo();
 const shown=c.rtm?c.rtm.amt:c.bid;
 const old=S.teams.find(t=>t.s===p.team);
 const type=playerType(p);
 lot.innerHTML=`<div class="meta"><span>${si.code?esc(si.code)+' · ':''}${esc(si.name)}</span><span>Player ${S.idx+1} of ${S.queue.length}</span></div>
 <div class="card" style="--pc:${ct[1]}">${photo(p,ct[1])}<div class="who"><h2>${esc(p.name)}</h2>
  <div class="tags"><span class="tag role">${ROLE[p.role]}</span>${type?`<span class="tag">${esc(type)}</span>`:''}<span class="tag"><i style="background:${ct[1]}"></i>${ct[0]}</span><span class="tag">${p.capped?'Capped':'Uncapped'}</span></div>
  <div class="base">Base price ${fmt(p.base)}${S.cfg.format==='mega'&&p.team?` · last team ${esc(p.team)}${old&&S.cfg.rtm&&old.rtm.left>0?' (has RTM)':''}`:''}</div></div>
  ${stamp?`<div class="stamp" style="color:${stamp.t!=null?'var(--green)':'var(--mut)'}"><div>${stamp.t!=null?'SOLD':'UNSOLD'}${stamp.t!=null?`<small>${esc(S.teams[stamp.t].s)} · ${fmt(stamp.price)}${stamp.how==='rtm'?' · RTM':''}</small>`:''}</div></div>`:''}
 </div>
 <div class="bidbox"><div class="bidL"><span class="lbl">${shown!=null?'Current bid':'Opening bid'}</span><div class="amt" id="amt">${big(shown!=null?shown:p.base)}</div></div>
  <div class="ldr">${ld?'<span class="lbl">Leading</span>'+chip(ld,1):'<span class="lbl">Leading</span><span class="none">No bids yet</span>'}</div>
  <div class="call" id="call" aria-live="polite"></div>
  ${T()&&!c.rtm?'<div class="bar"><i id="barI"></i></div>':''}</div>
 ${c.rtm&&!stamp?rtmPanel():`<div class="ctrls">
  <button class="hostonly sell${ld?'':' uns'}" id="bSell" ${stamp?'disabled':''}>${ld?'Sold to '+esc(ld.s):'Unsold, next player'}</button>
  <button class="soft hostonly" id="bUndo" ${c.hist.length&&!stamp?'':'disabled'}>Undo bid</button>
  ${T()?`<button class="soft hostonly" id="bPause">${S.paused?'Resume':'Pause'}</button>`:''}
  <button class="soft" id="bSnd">${SFX.enabled()?'Sound on':'Sound off'}</button>
 </div>`}`;
 updateTimer();
}
function setHtml(el,html){if(el._h!==html){el._h=html;el._l=null;el.innerHTML=html}}
// Redraws only the items of a list that changed.
function setList(el,list){
 const old=el._l;el._h=null;el._l=list;
 if(!old||old.length!==list.length||el.children.length!==list.length){el.innerHTML=list.join('');return}
 const kids=[...el.children],tp=document.createElement('template');
 list.forEach((h,i)=>{if(h!==old[i]){tp.innerHTML=h;kids[i].replaceWith(tp.content.firstElementChild)}});
}
function renderTiles(){
 setList($('tiles'),S.teams.map((t,i)=>{
  const busy=!S.cur||hold||S.cur.rtm;
  const r=!busy?check(S,i):null,lead=S.cur&&S.cur.leader===i;
  const can=r&&r.ok&&mine(i);
  const act=!S.cur?'':lead?'Highest bid':r&&r.ok?(mine(i)?'Bid ':'Next bid ')+fmt(r.amt):r?r.why:'';
  return `<button class="tile${lead?' lead':''}" data-bid="${i}" style="--tb:${t.c};--tc:${txt(t.c)}" ${can?'':'disabled'} aria-label="${esc(t.name)}: ${esc(act)}">
   <span class="nm">${esc(t.s)}<em>${t.ai?'Computer':NET?(mine(i)?'You':esc(t.who)+((isHost()?seatAway(t.own):t.away)?' (away)':'')):''}</em></span>
   <span class="act">${esc(act)}</span>
   <span class="st">${fmt(t.purse)} left${S.cfg.rtm?' · RTM '+t.rtm.left:''}</span>
   <span class="st">${t.squad.length}/${S.cfg.maxSquad} players · ${osCount(t)}/${S.cfg.maxOS} overseas</span></button>`}));
 renderBar();
}
// The BID button stays at the bottom of the screen, so it is never below the fold.
function renderBar(){
 const bar=$('bidbar'),c=S.cur;bar.hidden=S.phase!=='room'||(!c&&!hold);if(bar.hidden)return;
 const mi=S.teams.map((t,i)=>i).filter(mine),one=mi.length===1;
 let h='';
 if(NET&&!mi.length){const f=S.teams.filter(t=>t.ai||t.away);h=f.length?`<p>You're watching. Take over a team to bid:</p><div class="bb">${f.map(t=>`<button data-take="${t.s}" style="--tb:${t.c};--tc:${txt(t.c)}"><b>${t.s}</b></button>`).join('')}</div>`:'<p>You\'re watching. Every team is taken.</p>'}
 else if(!mi.length)h='<p>Every team is a computer team, so there is nothing for you to bid on. Set one to Friend on the start page to play.</p>';
 else h=(S.idle>=3&&S.paused?'<p class="warnp">Paused: nobody bid on the last 3 players. Tap to bid and carry on.</p>':'')+`<div class="bb${one?' one':''}">${mi.map(i=>{const t=S.teams[i],st=`--tb:${t.c};--tc:${txt(t.c)}`;
  if(hold||!c||c.rtm)return `<button disabled style="${st}"><b>${esc(t.s)}</b><span>${c&&c.rtm&&!hold?'Right to Match':'Next player…'}</span></button>`;
  const r=check(S,i),lead=c.leader===i,pend=NET&&NET.pend;
  return `<button data-bid="${i}" class="${lead?'lead':''}" style="${st}" ${r.ok&&!pend?'':'disabled'}><b>${one&&r.ok?'BID '+fmt(r.amt):esc(t.s)}</b><span>${NET&&NET.late&&r.ok?'Someone was faster. Tap to bid again':pend?'Sending…':lead?'Highest bid':r.ok?(one?'for '+esc(t.s):'Bid '+fmt(r.amt)):r.why}</span></button>`}).join('')}</div>`;
 setHtml(bar,h);
}
const HOW={ret:'kept',rtm:'RTM'};
function renderSquads(el,final){
 setList(el,S.teams.map(t=>{
  const cnt={BAT:0,WK:0,AR:0,BOWL:0};t.squad.forEach(x=>cnt[P[x.pid].role]++);
  const list=t.squad.slice().sort((a,b)=>b.price-a.price);
  const short=t.squad.length<S.cfg.minSquad;
  return `<div class="sq"><header style="--tb:${t.c};--tc:${txt(t.c)}"><b>${esc(t.name)}</b><span>${fmt(t.start-t.purse)} spent${S.cfg.format==='mini'?' at the auction':''} · ${fmt(t.purse)} left · ${t.squad.length} players</span></header>
  <div class="roles">${Object.keys(cnt).map(r=>`<span>${cnt[r]} ${ROLE[r].toLowerCase()}${cnt[r]===1?'':'s'}</span>`).join('<span>·</span>')}<span>·</span><span>${osCount(t)} overseas</span></div>
  ${final&&short?`<div class="short">${S.cfg.minSquad-t.squad.length} short of the ${S.cfg.minSquad}-player minimum</div>`:''}
  <ul>${list.length?list.map(x=>{const p=P[x.pid];return `<li><span>${ava(p)}<span class="rt">${RSHORT[p.role]}</span>${esc(p.name)}${p.os?' ✈︎':''}${HOW[x.how]&&x.price?`<span class="howtag">${HOW[x.how]}</span>`:''}</span><span>${x.price?fmt(x.price):'kept'}</span></li>`}).join(''):'<li class="empty">No players yet</li>'}</ul></div>`}));
 if(!final)$('sqNote').textContent='✈︎ marks overseas players';
}
function renderUpNext(){
 preload();
 const ids=S.queue.slice(S.idx+1,S.idx+7),more=S.queue.length-S.idx-7;
 const nextSet=S.sets.find(s=>s.from>S.idx);
 $('upnext').innerHTML=(ids.length?ids.map(id=>{const p=P[id];return `<li><span>${ava(p)}${esc(p.name)}</span><span>${RSHORT[p.role]} · ${fmt(p.base)}</span></li>`}).join('')+(more>0?`<li><span>and ${more} more${nextSet?', next set '+esc(nextSet.code):''}</span><span></span></li>`:''):'<li><span>Nobody left in this round</span><span></span></li>')
  +(S.round===0&&(S.restN||S.rest.length)?`<li><span>${S.restN||S.rest.length} more wait for the accelerated round</span><span></span></li>`:'');
}
function renderLog(){
 const sold=S.log.filter(x=>x.t!=null);
 const ln=S.logN||[S.log.length,sold.length];
 $('logNote').textContent=ln[0]?`${ln[1]} sold · ${ln[0]-ln[1]} unsold`:'';
 $('log').innerHTML=S.log.length?S.log.slice(0,24).map(x=>{const p=P[x.pid];return x.t!=null?`<li><b>${esc(p.name)}</b><span>${esc(S.teams[x.t].s)} · ${fmt(x.price)}${x.how==='rtm'?' · RTM':''}</span></li>`:`<li class="u"><span>${esc(p.name)}</span><span>Unsold</span></li>`}).join(''):'<li class="u"><span>Nothing sold yet</span></li>';
}
function updateTimer(){
 const call=$('call');if(!call||!S.cur)return;
 const t=T(),ld=S.cur.leader!=null;
 let msg='';
 if(S.cur.rtm)msg='Bidding closed, Right to Match';
 else if(S.paused)msg='Paused';
 else if(!t)msg=ld?'Bring the hammer down when the bidding stops':'Waiting for an opening bid';
 else if(ld)msg=left<=t/3?'Going twice…':left<=2*t/3?'Going once…':'Any advance?';
 else msg=left<=t/3?'Last call for an opening bid…':'Waiting for an opening bid';
 call.textContent=msg;
 if(msg.startsWith('Going')){const key=S.cur.pid+':'+S.cur.bid+':'+msg;if(callKey!==key){callKey=key;if(msg==='Going once…')SFX.once();else SFX.twice()}}
 const b=$('barI');if(b){b.style.transform=`scaleX(${Math.max(0,left/t)})`;const lo=left<=t/3;if(b.parentNode.classList.contains('low')!==lo)b.parentNode.classList.toggle('low',lo)}
}

function doBid(ti,ai){
 if(!S.cur||hold||S.cur.rtm)return;
 if(isGuest()){const r=check(S,ti);if(!r.ok||!mine(ti)||NET.pend)return;NET.late=false;const pd=NET.pend={};guestAct({k:'bid',lot:lotKey(),amt:r.amt});SFX.buzz(30);renderTiles();setTimeout(()=>{if(NET&&NET.pend===pd){NET.pend=null;if(S.phase==='room')renderTiles()}},2500);return}
 if(!placeBid(S,ti))return;
 const woke=!ai&&S.idle>=3&&S.paused;S.idle=0;if(woke)S.paused=false;
 SFX.click();SFX.buzz(ai?12:30);
 left=T();save();if(woke)renderLot();else patchBid();renderTiles();aiSchedule();
}
// A bid only changes the amount, the leader and the buttons: patch those instead of rebuilding the card and its picture.
function patchBid(){
 const c=S.cur,amt=$('amt'),sell=$('bSell'),undo=$('bUndo');
 if(!c||c.rtm||!amt||!sell||!undo||!document.querySelector('#lot .ldr')){renderLot();return}
 const ld=c.leader!=null?S.teams[c.leader]:null;
 amt.innerHTML=big(c.bid);amt.classList.remove('pop');void amt.offsetWidth;amt.classList.add('pop');
 const lb=document.querySelector('#lot .bidL .lbl');if(lb)lb.textContent='Current bid';
 document.querySelector('#lot .ldr').innerHTML=ld?'<span class="lbl">Leading</span>'+chip(ld,1):'<span class="lbl">Leading</span><span class="none">No bids yet</span>';
 sell.className='hostonly sell'+(ld?'':' uns');sell.textContent=ld?'Sold to '+ld.s:'Unsold, next player';
 undo.disabled=!c.hist.length;
 updateTimer();
}
function hammer(){ // the hammer comes down: check for a Right to Match first
 if(isGuest()||!S.cur||hold||S.cur.rtm)return;
 clearTimeout(aiT);
 const c=S.cur;
 if(c.leader!=null){const r=rtmTeam(S);if(r!=null){c.rtm={t:r,stage:'ask',amt:c.bid};save();renderLot();renderTiles();rtmAI();return}}
 finalize(c.leader,c.bid,'bid');
}
function finalize(ti,price,how){
 clearTimeout(aiT);clearTimeout(rtmT);
 netStamp={pid:S.cur.pid,t:ti,price:price||0,how};
 settleTo(S,ti,price,how);
 if(ti!=null)S.idle=0;else{S.idle=(S.idle||0)+1;if(S.idle%3===0&&S.cfg.timer&&S.teams.some(t=>!t.ai)){S.idle=3;S.paused=true}}
 if(ti!=null)SFX.gavel();else SFX.unsold();
 hold=true;renderLot({t:ti,price,how});
 advance(S,Math.random);left=T();save();
 renderTiles();renderSquads($('squads'),false);renderLog();
 clearTimeout(stampT);
 stampT=setTimeout(()=>{hold=false;netPublish();renderRoom();aiSchedule()},!NET&&ST.speed==='fast'?1100:1600);
}
function rtmAct(kind,val){
 const c=S.cur;if(!c||!c.rtm||hold)return;const r=c.rtm;
 if(isGuest()){guestAct({k:'rtm',lot:lotKey(),stage:r.stage,amt:r.amt,act:kind,v:val==null?null:val});return}
 if(kind==='use'&&r.stage==='ask'){r.stage='raise';save();renderLot();rtmAI()}
 else if(kind==='pass'&&r.stage==='ask')finalize(c.leader,r.amt,'bid');
 else if(kind==='raise'&&r.stage==='raise'){
  if(val==null)finalize(r.t,r.amt,'rtm');
  else{r.amt=val;r.stage='match';save();renderLot();rtmAI()}}
 else if(kind==='match'&&r.stage==='match'){
  if(val&&roomFor(S,r.t,c.pid,r.amt))finalize(r.t,r.amt,'rtm');else finalize(c.leader,r.amt,'bid')}
}
function rtmAI(){
 clearTimeout(rtmT);
 const c=S.cur;if(isGuest()||S.phase!=='room'||!c||!c.rtm)return;const r=c.rtm;
 const who=r.stage==='raise'?S.teams[c.leader]:S.teams[r.t];if(!who.ai)return;
 rtmT=setTimeout(()=>{
  if(!S.cur||!S.cur.rtm||hold)return;
  if(r.stage==='ask')rtmAct(aiUseRtm(S,r.t)?'use':'pass');
  else if(r.stage==='raise')rtmAct('raise',aiRaise(S));
  else rtmAct('match',aiMatch(S,r.t));
 },1400);
}
function aiSchedule(){
 clearTimeout(aiT);
 if(isGuest()||S.phase!=='room'||!S.cur||S.paused||hold||S.cur.rtm)return;
 aiT=setTimeout(()=>{
  if(S.phase!=='room'||!S.cur||S.paused||hold||S.cur.rtm)return;
  const ti=aiPick(S,Math.random);if(ti!=null)doBid(ti,true);
 },!NET&&ST.speed==='fast'?300+Math.random()*450:650+Math.random()*1200);
}
let tickAt=performance.now(); // the countdown follows the real clock, so a busy phone doesn't stretch it
setInterval(()=>{
 const now=performance.now(),dt=Math.min(2,(now-tickAt)/1000);tickAt=now;
 if(S.phase!=='room'||!S.cur||S.paused||hold||S.cur.rtm||!T())return;
 left-=dt;
 if(isGuest()){left=Math.max(0,left);updateTimer()}
 else if(left<=0)hammer();else updateTimer();
},100);
// If the app goes to the background mid-lot, pause the countdown so nobody loses a player.
document.addEventListener('visibilitychange',()=>{
 if(isGuest())return;
 if(document.hidden&&S.phase==='room'&&S.cur&&S.cfg.timer&&!S.cur.rtm&&!hold){S.paused=true;save()}
 else if(!document.hidden&&S.phase==='room'&&S.cur&&!hold)renderLot();
});

document.addEventListener('pointerdown',()=>SFX.unlock(),{passive:true});
$('room').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.dataset.bid!=null)doBid(+b.dataset.bid);
 else if(b.dataset.skip){const s=S.cur&&S.cur.rtm&&S.cur.rtm.stage;if(s==='ask')rtmAct('pass');else if(s==='raise')rtmAct('raise',null);else if(s)rtmAct('match',false)}
 else if(b.dataset.rtm)rtmAct(b.dataset.rtm);
 else if(b.dataset.raise)rtmAct('raise',b.dataset.raise==='none'?null:+b.dataset.raise);
 else if(b.dataset.match)rtmAct('match',b.dataset.match==='1');
 else if(b.id==='bSell')hammer();
 else if(b.id==='bUndo'){if(undoBid(S)){left=T();save();renderLot();renderTiles();aiSchedule()}}
 else if(b.id==='bPause'){S.paused=!S.paused;S.idle=0;save();renderLot();renderBar();aiSchedule()}
 else if(b.id==='bSnd'){SFX.set(!SFX.enabled());b.textContent=SFX.enabled()?'Sound on':'Sound off'}
 else if(b.id==='bAccel')openNominate();
 else if(b.id==='bEnd')finish();
});
$('bFinish').addEventListener('click',()=>{
 const b=$('bFinish');
 if(!finishArm){finishArm=setTimeout(()=>{finishArm=0;b.textContent=isGuest()?'Leave':'Finish';b.classList.remove('warn')},3000);b.textContent='Confirm';b.classList.add('warn');return}
 clearTimeout(finishArm);finishArm=0;b.textContent='Finish';b.classList.remove('warn');if(isGuest())leaveRoom();else finish();
});
function finish(){clearTimeout(aiT);clearTimeout(stampT);clearTimeout(rtmT);hold=false;S.phase='results';save();show();scrollTo(0,0)}

/* ---------- accelerated round nominations ---------- */
const nomLimit=()=>S.round===0?8:4;
function openNominate(){
 const cands=accelCands(S),lim=nomLimit();S.noms={};
 S.teams.forEach((t,i)=>S.noms[i]=t.ai?aiNominate(S,i,cands,lim):[]);
 S.phase='nominate';save();show();scrollTo(0,0);
}
function renderNominate(){
 const cands=accelCands(S),lim=nomLimit(),n=S.round+1,humans=S.teams.filter(t=>!t.ai);
 const named=new Set();Object.values(S.noms).forEach(l=>l.forEach(id=>named.add(id)));
 $('nTitle').textContent='Accelerated round '+n;
 $('nHint').textContent=`${cands.length} players are still available. As in the real auction, each franchise names the players it wants called, up to ${lim} each this round, and only named players come up. Anyone not named waits for the next round.${humans.length<S.teams.length?' Computer teams have named theirs.':''}`;
 $('nCount').innerHTML=S.teams.map((t,i)=>`<span class="tag" style="background:${t.c};color:${txt(t.c)}">${esc(t.s)} ${S.noms[i].length}/${lim}</span>`).join('');
 $('bNomGo').textContent=named.size?`Start accelerated round ${n} (${named.size} player${named.size>1?'s':''})`:'Name at least one player first';
 $('bNomGo').disabled=!named.size;
 setList($('nlist'),cands.map(id=>{const p=P[id],ty=playerType(p);
  const chips=S.teams.map((t,i)=>{const on=S.noms[i].includes(id),st=`--tb:${t.c};--tc:${txt(t.c)}`;
   if(!mine(i))return on?`<span style="${st}">${esc(t.s)}</span>`:'';
   const full=!on&&S.noms[i].length>=lim;
   return `<button data-nom="${i}" data-pid="${id}" aria-pressed="${on}" style="${st}" ${full?'disabled':''} aria-label="${esc(t.s)} names ${esc(p.name)}">${esc(t.s)}</button>`}).join('');
  return `<li><span class="who2">${ava(p)}<span class="nm">${esc(p.name)}<small>${ROLE[p.role]}${ty?' · '+esc(ty):''} · ${p.capped?'capped':'uncapped'}${p.os?' · overseas':''} · base ${fmt(p.base)}${S.unsold.includes(id)?' · unsold earlier':''}</small></span></span><span class="nchips">${chips}</span></li>`}));
}
$('nominate').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.dataset.nom!=null){const l=S.noms[+b.dataset.nom],id=+b.dataset.pid,i=l.indexOf(id);
  if(i>=0)l.splice(i,1);else if(l.length<nomLimit())l.push(id);if(isGuest()){NET.nom={rd:S.round,ids:l};guestAct({k:'nom',rd:S.round,ids:l})}save();renderNominate()}
 else if(b.id==='bNomGo'){startAccel(S,Math.random);S.phase='room';left=T();save();show();aiSchedule();scrollTo(0,0)}
 else if(b.id==='bNomEnd')finish();
});

/* ---------- results ---------- */
function renderResults(){
 const sold=S.log.filter(x=>x.t!=null),spent=S.teams.reduce((a,t)=>a+t.start-t.purse,0);
 const top=sold.slice().sort((a,b)=>b.price-a.price)[0];
 const remain=(isGuest()?S.candN:accelCands(S).length)+(S.cur?S.queue.length-S.idx:0);
 $('rTitle').textContent=S.cur?'Auction paused here':'Auction complete';
 $('rStats').innerHTML=[[fmt(spent),S.cfg.format==='mini'?'spent at the auction':'spent, retentions included'],[sold.length,'players bought at the auction'],[remain,'players unsold or never called'],[top?fmt(top.price):'—',top?'top buy: '+esc(P[top.pid].name)+' to '+esc(S.teams[top.t].s):'no sales yet']]
  .map(([b,s])=>`<div class="stat"><b>${b}</b><span>${s}</span></div>`).join('');
 $('rBars').innerHTML=S.teams.map(t=>{const mx=t.start,sp=mx-t.purse;return `<div class="brow"><span>${chip(t)}</span><span class="tr"><i style="width:${(mx?sp/mx*100:0).toFixed(1)}%;background:${t.c}"></i></span><span>${fmt(sp)}</span></div>`}).join('');
 renderSquads($('rSquads'),true);
 renderStrength();renderSeason();
 renderReal();
 $('bBack').hidden=!!NET||(!S.cur&&!remain);$('rExp').hidden=!NET;
 $('copyMsg').textContent='';
}
/* ---------- team strength and season ---------- */
function renderStrength(){
 const rows=S.teams.map(t=>({t,s:teamStrength(t,S.cfg.minSquad)})).sort((a,b)=>b.s.overall-a.s.overall||(b.s.bat+b.s.bowl)-(a.s.bat+a.s.bowl));
 const w=rows[0];
 $('rWin').innerHTML=w&&w.s.overall?`<div class="winner" style="--tb:${w.t.c};--tc:${txt(w.t.c)}"><span class="eyebrow">Strongest squad</span><b>${esc(w.t.name)}</b><span class="wn">${w.s.overall}<small>/100</small></span></div>`:'<p class="note">No squads to rate yet.</p>';
 $('rStr').innerHTML=rows.map((r,i)=>{const s=r.s,bar=(l,v,c)=>`<span class="sl">${l}</span><span class="sbar"><i style="width:${v}%;background:${c}"></i></span><span class="sv">${v}</span>`;
  return `<div class="srow"><div class="sh2"><span class="rk">${i+1}</span>${chip(r.t)}<span class="sn">${esc(r.t.name)}</span><b class="so">${s.overall}</b></div>
   <div class="sg">${bar('Batting',s.bat,'var(--blue)')}${bar('Bowling',s.bowl,'var(--cyan)')}${bar('Balance',s.bal,'var(--green)')}</div></div>`}).join('');
}
const TROPHY='<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M18 8h28v16a14 14 0 0 1-28 0z" fill="#ffc53d"/><path d="M18 12H8c0 10 4 16 12 18M46 12h10c0 10-4 16-12 18" fill="none" stroke="#ffc53d" stroke-width="4"/><rect x="28" y="38" width="8" height="10" fill="#e8a600"/><rect x="20" y="48" width="24" height="8" rx="3" fill="#ffc53d"/><path d="M24 12v12a8 8 0 0 0 4 7" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/></svg>';
function renderSeason(){
 const el=$('rSeason'),sn=S.season,minP=11,short=S.teams.filter(t=>t.squad.length<minP);
 if(!sn){
  el.innerHTML=`<div class="panel season0"><p>Play a quick season with these squads: every team plays each other, the top four go to the playoffs, and one team lifts the trophy. The better your batting, bowling and balance, the better the odds.</p>
   ${short.length?`<div class="short">Every team needs at least ${minP} players. ${short.map(t=>esc(t.s)+' has '+t.squad.length).join(', ')}.</div>`:''}
   ${isGuest()?'<p><b>The host can start the season.</b></p>':''}<button class="bigbtn hostonly" id="bSeason" ${short.length?'disabled':''}>Play the season</button></div>`;return}
 const T2=i=>S.teams[i],sc=m=>`${esc(T2(m[0]).s)} ${m[2]} – ${m[3]} ${esc(T2(m[1]).s)}`;
 const fin=sn.po[sn.po.length-1],ch=T2(sn.champ),ru=T2(sn.runner),pos=sn.table.findIndex(r=>r.i===sn.champ)+1,row=sn.table.find(r=>r.i===sn.champ);
 const q=sn.table.length>=4?4:sn.table.length>=3?3:2;
 el.innerHTML=`<div class="champ" style="--tb:${ch.c};--tc:${txt(ch.c)}">${TROPHY}<div><span class="eyebrow">Champions</span><h4>${esc(ch.name)}</h4><p>Beat ${esc(ru.name)} in the final, ${sc(fin.m)}. Finished ${pos}${['st','nd','rd'][pos-1]||'th'} in the league on ${row.pts} points.</p></div></div>
  <h4 class="sub">League table</h4>
  <div class="tbl panel"><div class="tr th"><span>#</span><span>Team</span><span>P</span><span>W</span><span>L</span><span>Pts</span><span>NRR</span></div>
  ${sn.table.map((r,k)=>`<div class="tr${k<q?' q':''}"><span>${k+1}</span><span>${chip(T2(r.i))}</span><span>${r.p}</span><span>${r.w}</span><span>${r.l}</span><b>${r.pts}</b><span>${r.nrr>0?'+':''}${r.nrr.toFixed(2)}</span></div>`).join('')}</div>
  <h4 class="sub">Playoffs</h4>
  <ul class="log">${sn.po.map(x=>`<li><b>${x.label}</b><span>${sc(x.m)} · ${esc(T2(x.m[4]).s)} won</span></li>`).join('')}</ul>
  <details class="more"><summary>All ${sn.league.length} league matches</summary><ul class="log">${sn.league.map(m=>`<li><span>${sc(m)}</span><span>${esc(T2(m[4]).s)} won</span></li>`).join('')}</ul></details>
  <button class="ghost hostonly" id="bSeasonAgain">Play the season again</button>`;
}
$('results').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.id==='bSeason'||b.id==='bSeasonAgain'){S.season=simSeason(S.teams,Math.random,S.cfg.minSquad);save();renderSeason();$('rSeasonWrap').scrollIntoView()}
});
function renderReal(){
 const on=S.cfg.format==='mini';$('rRealWrap').hidden=!on;if(!on)return;
 const game={};S.teams.forEach((t,i)=>t.squad.forEach(x=>{if(x.how!=='ret')game[x.pid]={t:t.s,price:x.price}}));
 const ids=P.filter(p=>p.inAuc).sort((a,b)=>(b.real.sold?b.real.price:0)-(a.real.sold?a.real.price:0)||b.rt-a.rt).slice(0,20);
 $('rReal').innerHTML=ids.map(p=>{const g=game[p.id];
  return `<li><b>${esc(p.name)}</b><span>You: ${g?esc(g.t)+' '+fmt(g.price):'not bought'} · Real: ${p.real.sold?esc(p.real.team)+' '+fmt(p.real.price):'unsold'}</span></li>`}).join('');
}
function summary(){
 return 'IPL auction squads\n\n'+S.teams.map(t=>`${t.name} (${t.squad.length} players, ${fmt(t.start-t.purse)} spent, ${fmt(t.purse)} left)\n`+
  t.squad.slice().sort((a,b)=>b.price-a.price).map(x=>`- ${P[x.pid].name} (${ROLE[P[x.pid].role]}${P[x.pid].os?', overseas':''}): ${x.price?fmt(x.price):'kept'}${x.how==='ret'&&x.price?', retained':x.how==='rtm'?', RTM':''}`).join('\n')).join('\n\n');
}
// Inside the Android app the copy goes through the "Native" channel; in a browser it falls back to the clipboard.
$('bCopy').addEventListener('click',async()=>{
 try{
  if(window.Native){Native.postMessage('copy:'+summary());$('copyMsg').textContent='Copied. Paste it into your group chat.'}
  else{await navigator.clipboard.writeText(summary());$('copyMsg').textContent='Copied. Paste it into your group chat.'}
 }catch(e){$('copyMsg').textContent='Copying was blocked here. Select the squads below and copy them by hand.'}
});
$('bBack').addEventListener('click',()=>{S.season=null;S.phase='room';S.paused=!!S.cfg.timer;left=T();save();show();rtmAI()});
$('bNew').addEventListener('click',()=>{
 const b=$('bNew');
 if(!newArm){newArm=setTimeout(()=>{newArm=0;b.textContent='Start a new auction';b.classList.remove('warn')},3000);b.textContent='Tap again to clear this auction';b.classList.add('warn');return}
 clearTimeout(newArm);newArm=0;b.textContent='Start a new auction';b.classList.remove('warn');
 if(isGuest()){leaveRoom();return}
 dropNet();S={phase:'setup',form:S.form||freshForm()};save();show();scrollTo(0,0);
});

/* ---------- Android back button ----------
   The app calls this when Back is pressed. It returns 'exit' when the app may close. */
window.appBack=function(){
 if(!$('settings').hidden){stClose();return 'handled'}
 if(S.phase==='lobby'){$('lbLeave').click();return 'handled'}
 if(S.phase==='retain'&&!NET){$('bRetBack').click();return 'handled'}
 if(S.phase==='results'&&!$('bBack').hidden){$('bBack').click();return 'handled'}
 if(S.phase==='room'||S.phase==='nominate'){$('bFinish').click();return 'handled'}
 if(S.phase==='results'){return 'exit'}
 return 'exit';
};


/* ---------- settings ---------- */
let clearArm=0;
function stRender(){
 $('stSound').checked=SFX.enabled();$('stVib').checked=SFX.vibEnabled();
 $('stTimer').value=String(ST.timer||0);$('stDiff').value=ST.diff;$('stSpeed').value=ST.speed;
 $('stVer').textContent='version '+APP_VERSION;
 const live=S.phase!=='setup';
 $('stSaved').textContent=live?'An auction is saved on this device ('+({lobby:'open room',retain:'retentions',nominate:'accelerated round',room:'live auction',results:'final squads'}[S.phase]||S.phase)+').':'No unfinished auction is saved.';
 $('stClear').disabled=!live||!!NET;$('stClear').textContent='Clear saved auction';clearTimeout(clearArm);clearArm=0;
}
function stOpen(){
 if(!NET&&S.phase==='room'&&S.cfg&&S.cfg.timer&&!S.paused){S.paused=true;save();if(typeof renderRoom==='function')renderRoom()}
 stRender();$('settings').hidden=false;document.body.style.overflow='hidden';$('settings').scrollTop=0;$('stClose').focus({preventScroll:true});
}
function stClose(){$('settings').hidden=true;document.body.style.overflow='';$('bSet').focus({preventScroll:true})}
$('bSet').addEventListener('click',stOpen);
$('stClose').addEventListener('click',stClose);
$('stSound').addEventListener('change',e=>{SFX.set(e.target.checked);$('fSound').checked=SFX.enabled();if($('bSnd'))$('bSnd').textContent=SFX.enabled()?'Sound on':'Sound off'});
$('stVib').addEventListener('change',e=>SFX.setVib(e.target.checked));
$('stTimer').addEventListener('change',e=>{
 ST.timer=+e.target.value;saveST();
 if(S.phase==='setup'){const f=S.form;f.timer=ST.timer||PRESETS[f.preset||'real'].timer;renderSetup();save()}
});
$('stSpeed').addEventListener('change',e=>{ST.speed=e.target.value;saveST()});
$('stDiff').addEventListener('change',e=>{ST.diff=e.target.value;AIMULT=DIFF[ST.diff]||1;saveST()});
$('stClear').addEventListener('click',()=>{
 const b=$('stClear');
 if(!clearArm){b.textContent='Tap again to clear it';clearArm=setTimeout(()=>{clearArm=0;b.textContent='Clear saved auction'},4000);return}
 clearTimeout(clearArm);clearArm=0;clearTimeout(aiT);clearTimeout(rtmT);
 S={phase:'setup',form:freshForm()};callKey='';left=0;hold=false;save();show();stClose();scrollTo(0,0);
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('settings').hidden)stClose()});

/* ---------- boot ---------- */
function loadSaved(){
 S={phase:'setup',form:S.form||freshForm()};
 let st=null;
 try{st=JSON.parse(localStorage.getItem(K)||'null')}catch(e){st=null}
 if(st&&st.phase&&st.form&&PHASES.includes(st.phase)){S=st;if(S.phase==='room'){S.paused=!!S.cfg.timer;left=T()}}
 applyBase(S.cfg&&S.cfg.format==='mini'?'mini':'mega');
}
loadSaved();if(!S.net)show();netInit();aiSchedule();rtmAI();

