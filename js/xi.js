// Line-ups: eleven players in batting order plus one impact player, scored by how well each one suits the place.
// The best places below are this game's own estimates from general cricket knowledge. Edit them freely.
const PLACES={
 '1-2':'Shubman Gill,Abhishek Sharma,Rohit Sharma,Yashasvi Jaiswal,Vaibhav Sooryavanshi,Priyansh Arya,Ayush Mhatre,Finn Allen,Prithvi Shaw,Phil Salt,Quinton de Kock,Ryan Rickelton,Tim Seifert,Lhuan-dre Pretorius,Rahmanullah Gurbaz,Prabhsimran Singh,Sunil Narine,Harvik Desai,Mayank Agarwal,Devon Conway',
 '1-3':'Virat Kohli,Sai Sudharsan,Ruturaj Gaikwad,Jos Buttler,Sanju Samson,Ishan Kishan,Devdutt Padikkal,Abishek Porel,Urvil Patel,Yash Dhull,Rachin Ravindra,Arshin Kulkarni',
 '1-4':'KL Rahul,Aiden Markram,Tom Banton,Mohammed Azharuddeen,Will Jacks',
 '2-4':'Josh Inglis,Shai Hope,Angkrish Raghuvanshi',
 '3-4':'Suryakumar Yadav,Shreyas Iyer,Rahul Tripathi,Karun Nair',
 '3-5':'Tilak Varma,Riyan Parag,Rajat Patidar,Dan Lawrence,Nitish Rana,Smaran Ravichandran,Nicholas Pooran,Cameron Green,Venkatesh Iyer,Cooper Connolly,Musheer Khan',
 '4-5':'Heinrich Klaasen,Rishabh Pant,Nehal Wadhera,Sarfaraz Khan,Manish Pandey',
 '4-6':'Dewald Brevis,Himmat Singh,Jordan Cox,Kumar Kushagra,Kartik Sharma,Salil Arora,Ben Stokes,Shivam Dube,Marcus Stoinis,Glenn Phillips,Nitish Kumar Reddy,Deepak Hooda,Mahipal Lomror,Nishant Sindhu',
 '4-7':'Axar Patel',
 '5-6':'Tristan Stubbs,Dhruv Jurel,Aniket Verma,Sameer Rizvi,Anuj Rawat,Vishnu Vinod',
 '5-7':'Rinku Singh,Tim David,David Miller,Shashank Singh,Shimron Hetmyer,Ayush Badoni,Sherfane Rutherford,Rovman Powell,Shahrukh Khan,Jitesh Sharma,Hardik Pandya,Ravindra Jadeja,Washington Sundar,Sam Curran,Krunal Pandya,Azmatullah Omarzai,Naman Dhir,Jack Edwards,Dasun Shanaka,Wiaan Mulder',
 '6-7':'Abdul Samad,Shubham Dubey,Donovan Ferreira,Mukul Choudhary,Rahul Tewatia,Suryansh Shedge',
 '6-8':'Ashutosh Sharma,Romario Shepherd,Ramandeep Singh,Will Sutherland,Prashant Veer,Shahbaz Ahmed,Raj Angad Bawa',
 '7-8':'Marco Jansen,Mitchell Santner,Jason Holder,Jamie Overton,Shardul Thakur,Corbin Bosch,Vipraj Nigam,Tom Curran,Harpreet Brar,Nathan Smith,Shamar Springer,Keemo Paul,Shreyas Gopal,Madhav Tiwari,Jayant Yadav,Mohd Arshad Khan,Anukul Roy,Arjun Tendulkar,Harsh Dubey',
 '7-10':'Rashid Khan,Pat Cummins,Jofra Archer,Kyle Jamieson,Brydon Carse,Deepak Chahar,Akeal Hosein'};
const PLACE={};for(const k in PLACES)for(const n of PLACES[k].split(','))PLACE[n]=k.split('-').map(Number);
const placeOf=p=>PLACE[p.name]||{BAT:[3,5],WK:[4,6],AR:[6,8],BOWL:[8,11]}[p.role];
const placeText=p=>'Best at '+placeOf(p).join('–');
const SLOT=i=>i===11?'Impact player':i<2?'Opener':i===2?'No. 3':i<5?'Middle order':i<7?'Finisher':'Lower order';
// 7% is lost for every place away from the player's best places, down to 55%. The impact player has no place.
function fitAt(p,i){if(i===11)return 1;const[a,b]=placeOf(p),n=i+1,d=n<a?a-n:n>b?n-b:0;return Math.max(.55,1-.07*d)}
const slotScore=(p,i)=>Math.round(p.rt*fitAt(p,i));
const XIOS=4;
const xiOS=xi=>xi.filter(id=>id!=null&&P[id].os).length;
function scoreXI(xi){
 const pl=xi.filter(id=>id!=null).map(id=>P[id]),notes=[];
 let v=xi.reduce((a,id,i)=>a+(id==null?0:slotScore(P[id],i)),0)/12;
 if(pl.length&&!pl.some(p=>p.role==='WK')){v-=5;notes.push('No wicketkeeper: 5 points off')}
 const b=pl.filter(p=>p.role==='BOWL'||p.role==='AR').length;
 if(pl.length&&b<5){v-=3*(5-b);notes.push(`Only ${b} bowling option${b===1?'':'s'}, 5 needed: ${3*(5-b)} points off`)}
 return{total:Math.max(0,Math.round(v*10)/10),notes};
}
// Best order for up to eleven players: tries every order by building it up one place at a time.
function bestOrder(ids){
 const n=ids.length,full=1<<n,best=new Float64Array(full).fill(-1),from=new Int8Array(full);best[0]=0;
 for(let m=0;m<full-1;m++){let k=0;for(let x=m;x;x&=x-1)k++;
  for(let j=0;j<n;j++)if(!(m>>j&1)){const q=m|1<<j,v=best[m]+P[ids[j]].rt*fitAt(P[ids[j]],k);if(v>best[q]){best[q]=v;from[q]=j}}}
 const out=[];for(let m=full-1;m;m&=~(1<<from[m]))out.unshift(ids[from[m]]);
 return out;
}
// Fills the empty places of a line-up and never moves a player who is already in it.
function fillXI(squad,xi){
 const out=(xi||Array(12).fill(null)).slice(),used=new Set(out.filter(x=>x!=null));
 const left=squad.map(x=>x.pid).filter(id=>!used.has(id)).sort((a,b)=>P[b].rt-P[a].rt);
 const empty=[];out.forEach((x,i)=>{if(x==null)empty.push(i)});
 let os=xiOS(out);const cnt=r=>[...used].filter(id=>P[id].role===r).length,take=[];
 const add=id=>{if(id==null||used.has(id)||take.length>=empty.length||(P[id].os&&os>=XIOS))return;used.add(id);take.push(id);if(P[id].os)os++};
 if(!cnt('WK'))add(left.find(id=>P[id].role==='WK'&&!(P[id].os&&os>=XIOS)));
 for(const id of left)if(P[id].role==='BOWL'&&cnt('BOWL')<4)add(id);
 for(const id of left)if(cnt('BOWL')+cnt('AR')<5&&(P[id].role==='AR'||P[id].role==='BOWL'))add(id);
 left.forEach(add);
 if(empty.length===12&&take.length){ // a fresh line-up: the last one in is the impact player, the rest go in the best order
  const imp=take.length===12?take.pop():null;bestOrder(take).forEach((id,i)=>out[i]=id);out[11]=imp;return out}
 for(const i of empty){if(!take.length)break;let b=0;take.forEach((id,k)=>{if(slotScore(P[id],i)>slotScore(P[take[b]],i))b=k});out[i]=take.splice(b,1)[0]}
 return out;
}
const xiOf=t=>t.xi&&t.xi.some(x=>x!=null)?t.xi:fillXI(t.squad);
function xiValid(t,xi){
 if(!Array.isArray(xi)||xi.length!==12)return false;
 const ids=xi.filter(x=>x!=null),own=new Set(t.squad.map(x=>x.pid));
 return new Set(ids).size===ids.length&&ids.every(id=>own.has(id))&&xiOS(xi)<=XIOS;
}
const xiFull=(t,xi)=>xi.filter(x=>x!=null).length>=fillXI(t.squad,xi).filter(x=>x!=null).length;

/* ---------- the host chooses which role comes up next ---------- */
function pickRole(S,role,from){ // reorders everyone from place "from" on; an empty role goes back to the usual order
 if(!S.ord){S.ord={};S.lab={};let k=-1;S.queue.forEach((id,i)=>{while(S.sets[k+1]&&S.sets[k+1].from<=i)k++;S.ord[id]=i;S.lab[id]=S.sets[k]?[S.sets[k].code,S.sets[k].name]:['','']})}
 let up=S.queue.slice(from);
 if(role&&!up.some(id=>P[id].role===role)){const more=S.rest.filter(id=>P[id].role===role);S.rest=S.rest.filter(id=>P[id].role!==role);
  more.forEach((id,i)=>{S.ord[id]=1000+Object.keys(S.ord).length;S.lab[id]=['X1','Extra players']});up=up.concat(more)}
 up.sort((a,b)=>S.ord[a]-S.ord[b]);
 if(role)up=up.filter(id=>P[id].role===role).concat(up.filter(id=>P[id].role!==role));
 S.queue=S.queue.slice(0,from).concat(up);S.role=role;
 S.sets=[];S.queue.forEach((id,i)=>{const l=role&&i>=from&&P[id].role===role?[RSHORT[role],ROLE[role]+'s, picked by the host']:S.lab[id],z=S.sets[S.sets.length-1];if(!z||z.code!==l[0])S.sets.push({code:l[0],name:l[1],from:i})});
}
