// The line-up screen after the auction, its scores on the results page, and the picture to share.
let luTab=null,luArm=0,picUrl='',picBlob=null,picN=0;
const placeName=i=>i===11?'IMP':String(i+1);

/* ---------- choosing the line-up ---------- */
function openLineup(){
 S.teams.forEach(t=>{
  if(t.ai){t.xi=fillXI(t.squad);t.xiOk=true}
  else{if(!xiValid(t,t.xi))t.xi=Array(12).fill(null);t.xiOk=!t.squad.length}
 });
 S.season=null;S.phase='lineup';
 if(S.teams.every(t=>t.xiOk)){showResults();return}
 luTab=null;save();show();scrollTo(0,0);
}
function showResults(){ // teams that did not finish keep their choices, and the empty places are filled for them
 S.teams.forEach(t=>{t.xi=fillXI(t.squad,xiValid(t,t.xi)?t.xi:null);t.xiOk=true});
 S.phase='results';save();show();scrollTo(0,0);
}
function setXI(ti,xi,ok){
 const t=S.teams[ti];t.xi=xi;t.xiOk=!!ok;
 if(isGuest())guestAct({k:'xi',xi:xi.map(x=>x==null?-1:x),ok:!!ok});
 save();renderLineup();
}
function hostXI(ti,a){ // a friend's line-up, checked here before it counts
 if(!Array.isArray(a.xi)||a.xi.length!==12)return;
 const t=S.teams[ti],xi=a.xi.map(x=>Number.isInteger(x)&&P[x]?x:null);
 if(!xiValid(t,xi)){netPublish();return}
 t.xi=xi;t.xiOk=!!a.ok&&xiFull(t,xi);save();renderLineup();
}
function luDisarm(){clearTimeout(luArm);luArm=0}
function renderLineup(){
 const my=S.teams.map((t,i)=>i).filter(mine),wait=S.teams.filter(t=>!t.xiOk);
 if(!my.includes(luTab))luTab=my.find(i=>!S.teams[i].xiOk)??my[0]??null;
 setHtml($('luState'),S.teams.map(t=>`<span class="tag" style="background:${t.c};color:${txt(t.c)}">${esc(t.s)} ${t.xiOk?'ready':'choosing'}</span>`).join(''));
 $('luGo').textContent=!wait.length?'See the scores':luArm?'Tap again: fill the gaps and see the scores':'Waiting for '+wait.map(t=>t.s).join(', ');
 $('luBack').hidden=!S.cur&&!accelCands(S).length;
 setHtml($('luTabs'),my.length>1?my.map(i=>{const t=S.teams[i];return `<button data-lutab="${i}" aria-pressed="${i===luTab}" style="--tb:${t.c};--tc:${txt(t.c)}">${esc(t.s)}${t.xiOk?' ✓':''}</button>`}).join(''):'');
 $('luEdit').hidden=luTab==null;$('luWatch').hidden=luTab!=null;
 if(luTab==null)return;
 const t=S.teams[luTab],xi=t.xi&&t.xi.length===12?t.xi:Array(12).fill(null),used=new Set(xi.filter(x=>x!=null)),os=xiOS(xi);
 const free=t.squad.map(x=>P[x.pid]).filter(p=>!used.has(p.id)).sort((a,b)=>b.rt-a.rt),sc=scoreXI(xi),full=xiFull(t,xi);
 setHtml($('luHead'),`<div class="winner" style="--tb:${t.c};--tc:${txt(t.c)}">${crest(t)}<b>${esc(t.name)}</b><span class="wn">${sc.total}<small>/100</small></span></div>
  <p class="note">${used.size} of 12 chosen · ${os} of ${XIOS} overseas${sc.notes.length&&used.size>=5?'<br>'+sc.notes.map(esc).join('<br>'):''}</p>`);
 setList($('luList'),xi.map((id,i)=>{
  const p=id==null?null:P[id],opt=q=>`<option value="${q.id}"${q.id===id?' selected':''}${q.os&&!(p&&p.os)&&os>=XIOS?' disabled':''}>${esc(q.name)} · ${RSHORT[q.role]} · ${i===11?q.rt:slotScore(q,i)}${q.os?' · overseas':''}</option>`;
  return `<li class="${p?'':'empty'}"><b class="no">${placeName(i)}</b><span class="lw"><small>${SLOT(i)}</small><select data-slot="${i}" aria-label="${i===11?'Impact player':'Batting place '+(i+1)}"><option value="">Choose a player</option>${p?opt(p):''}${free.map(opt).join('')}</select>${p?`<small>${i===11?'Can come in for anyone':placeText(p)} · scores ${slotScore(p,i)} here</small>`:''}</span>
   <span class="mv"><button data-up="${i}" ${i&&p?'':'disabled'} aria-label="Move ${p?esc(p.name):'place '+(i+1)} up">▲</button><button data-down="${i}" ${i<11&&p?'':'disabled'} aria-label="Move ${p?esc(p.name):'place '+(i+1)} down">▼</button></span></li>`}));
 $('luOk').disabled=!full||t.xiOk;$('luOk').textContent=t.xiOk?'Line-up confirmed':full?'Confirm this line-up':'Choose all 12 players first';
 $('luFill').disabled=full;$('luClear').disabled=!used.size;
 $('luMsg').textContent=t.xiOk?(S.teams.every(x=>x.xiOk)?(isGuest()?'Everyone is ready. The host will show the scores.':'Everyone is ready.'):'Waiting for the other teams. You can still change it.'):'';
}
$('lineup').addEventListener('change',e=>{
 const s=e.target.closest('select[data-slot]');if(!s)return;
 const xi=S.teams[luTab].xi.slice();xi[+s.dataset.slot]=s.value===''?null:+s.value;setXI(luTab,xi,false);
});
$('lineup').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;const t=S.teams[luTab],d=b.dataset;
 const swap=(i,j)=>{const xi=t.xi.slice();[xi[i],xi[j]]=[xi[j],xi[i]];setXI(luTab,xi,false)};
 if(d.lutab!=null){luTab=+d.lutab;renderLineup()}
 else if(d.up!=null)swap(+d.up,+d.up-1);
 else if(d.down!=null)swap(+d.down,+d.down+1);
 else if(b.id==='luFill')setXI(luTab,fillXI(t.squad,t.xi),false);
 else if(b.id==='luClear')setXI(luTab,Array(12).fill(null),false);
 else if(b.id==='luOk'){setXI(luTab,t.xi,true);const n=S.teams.findIndex((x,i)=>mine(i)&&!x.xiOk);if(n>=0){luTab=n;renderLineup();$('luHead').scrollIntoView()}}
 else if(b.id==='luBack')backToRoom();
 else if(b.id==='luGo'){
  if(S.teams.every(x=>x.xiOk)||luArm){luDisarm();showResults()}
  else{luArm=setTimeout(()=>{luArm=0;if(S.phase==='lineup')renderLineup()},4000);renderLineup()}
 }
});

/* ---------- scores on the results page ---------- */
const luRank=()=>S.teams.map((t,i)=>({t,i,xi:xiOf(t)})).map(r=>({...r,s:scoreXI(r.xi)})).sort((a,b)=>b.s.total-a.s.total);
function renderScores(){
 const rows=luRank(),w=rows[0];
 $('xWin').innerHTML=w&&w.s.total?`<div class="winner" style="--tb:${w.t.c};--tc:${txt(w.t.c)}"><span class="eyebrow">Best line-up</span><b>${esc(w.t.name)}</b><span class="wn">${w.s.total}<small>/100</small></span></div>`:'<p class="note">No line-ups to score.</p>';
 $('xList').innerHTML=rows.map((r,k)=>`<details class="xi"${k===0||(NET&&r.t.own===NET.cid)?' open':''}><summary><span class="rk">${k+1}</span>${chip(r.t)}<span class="sn">${esc(r.t.name)}</span><b class="so">${r.s.total}</b></summary>
  <ol>${r.xi.map((id,i)=>{const p=id==null?null:P[id];return `<li><b class="no">${placeName(i)}</b><span>${p?esc(p.name)+(p.os?' ✈︎':'')+`<small>${RSHORT[p.role]} · ${i===11?'impact player':placeText(p)}</small>`:'<small>Empty</small>'}</span><b>${p?slotScore(p,i):0}</b></li>`}).join('')}</ol>${r.s.notes.map(n=>`<p class="short">${esc(n)}</p>`).join('')}</details>`).join('');
 const sel=$('picTeam'),was=sel.value,me=S.teams.findIndex((t,i)=>mine(i));
 sel.innerHTML=S.teams.map((t,i)=>`<option value="${i}">${esc(t.name)}</option>`).join('');
 sel.value=was!==''&&S.teams[was]?was:String(me>=0?me:w?w.i:0);
 drawPic();
}

/* ---------- the picture ---------- */
async function drawPic(){
 const n=++picN,ti=+$('picTeam').value,t=S.teams[ti];if(!t)return;
 const rows=luRank(),k=rows.findIndex(r=>r.i===ti),r=rows[k],W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
 try{await Promise.all(['800 80px "Barlow Condensed"','600 34px Barlow'].map(f=>document.fonts.load(f)))}catch(e){}
 const img=new Image();img.src='data:image/svg+xml,'+encodeURIComponent(crest(t).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="150" height="180" '));
 try{await img.decode()}catch(e){}
 if(n!==picN)return;
 const disp=s=>`800 ${s}px "Barlow Condensed",sans-serif`,text=(s,x,y,f,col,al='left',max)=>{g.font=f;g.fillStyle=col;g.textAlign=al;let u=String(s);if(max){while(u.length>1&&g.measureText(u).width>max)u=u.slice(0,-1);if(u!==String(s))u=u.trimEnd()+'…'}g.fillText(u,x,y)};
 const ink=txt(t.c);g.fillStyle='#f2f5fc';g.fillRect(0,0,W,H);g.fillStyle=t.c;g.fillRect(0,0,W,270);g.fillStyle=t.k;g.fillRect(0,270,W,10);
 if(img.naturalWidth)g.drawImage(img,56,44,150,180);
 text(t.name,236,128,disp(72),ink,'left',560);
 text((S.season&&S.season.champ===ti?'Season champions · ':'')+`Line-up ranked ${k+1} of ${rows.length}`,238,184,'600 32px Barlow,sans-serif',ink,'left',560);
 text(r.s.total,W-56,150,disp(120),ink,'right');text('out of 100',W-56,196,'600 30px Barlow,sans-serif',ink,'right');
 r.xi.forEach((id,i)=>{const p=id==null?null:P[id],y=304+i*76;
  g.fillStyle=i===11?'#e8edff':'#fff';g.fillRect(48,y,W-96,68);
  text(placeName(i),104,y+47,disp(38),'#2f5bff','center');
  text(p?p.name+(p.os?' ✈︎':''):'Empty',160,y+47,disp(42),'#111936','left',520);
  if(p){text(i===11?'Impact player':ROLE[p.role],W-160,y+45,'600 28px Barlow,sans-serif','#56628c','right');text(slotScore(p,i),W-76,y+47,disp(42),'#0b7a48','right')}});
 text('AUCTION HOUSE',56,1284,disp(40),'#111936');text('Unofficial fan game. Not connected to the IPL or the BCCI.',56,1322,'600 25px Barlow,sans-serif','#56628c');
 text(PAGE_URL.replace(/^https?:\/\/|\/$/g,''),W-56,1284,'600 28px Barlow,sans-serif','#2f5bff','right');
 const blob=await new Promise(q=>c.toBlob(q,'image/png'));if(n!==picN||!blob)return;
 if(picUrl)URL.revokeObjectURL(picUrl);picBlob=blob;picUrl=URL.createObjectURL(blob);
 $('picImg').src=picUrl;$('picImg').alt=`${t.name} line-up, ${r.s.total} out of 100`;$('picSave').href=picUrl;$('picSave').download='auction-house-'+t.s.toLowerCase()+'.png';
 let can=false;try{can=!!navigator.canShare&&navigator.canShare({files:[new File([blob],'a.png',{type:'image/png'})]})}catch(e){}
 $('picShare').hidden=!can;
}
$('picTeam').addEventListener('change',drawPic);
$('picShare').addEventListener('click',async()=>{
 try{await navigator.share({files:[new File([picBlob],$('picSave').download,{type:'image/png'})]})}
 catch(e){if(e.name!=='AbortError')$('picMsg').textContent='Sharing was blocked here. Save the picture and send it from your gallery.'}
});

/* ---------- boot ---------- */
loadSaved();if(!S.net)show();netInit();aiSchedule();rtmAI();
