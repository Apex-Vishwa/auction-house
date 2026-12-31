// Auction room: player data and auction rules (no screen code in this file).
// Base prices, ratings and capped status are this game's own estimates.
const RAW=`Jasprit Bumrah|BOWL|IND|99|MUM|mk|
Virat Kohli|BAT|IND|97|BLR|mk|
Shubman Gill|BAT|IND|94|AHM|mk|
Rashid Khan|BOWL|AFG|94|AHM|smk|
Abhishek Sharma|BAT|IND|92|HYD|mk|
Suryakumar Yadav|BAT|IND|92|MUM|mk|
Heinrich Klaasen|WK|SA|92|HYD|mk|
Rohit Sharma|BAT|IND|91|MUM|mk|
Hardik Pandya|AR|IND|91|PUN|mk|
Jos Buttler|WK|ENG|91|AHM|mk|
Yashasvi Jaiswal|BAT|IND|91|JAI|mk|
Rishabh Pant|WK|IND|90|DEL|mk|
Shreyas Iyer|BAT|IND|90|PUN|mk|
Pat Cummins|BOWL|AUS|90|HYD|mk|
Nicholas Pooran|WK|WI|90|LKO|mk|
KL Rahul|WK|IND|89|DEL|mk|
Arshdeep Singh|BOWL|IND|89|MUM|mk|
Sai Sudharsan|BAT|IND|89|AHM|mk|
Ravindra Jadeja|AR|IND|88|JAI|mk|
Sanju Samson|WK|IND|88|CHE|mk|
Sunil Narine|AR|WI|88|KOL|mk|
Kagiso Rabada|BOWL|SA|88|AHM|mk|
Josh Hazlewood|BOWL|AUS|88|BLR|mk|
Varun Chakaravarthy|BOWL|IND|88|KOL|smk|
Kuldeep Yadav|BOWL|IND|88|LKO|smk|
Phil Salt|WK|ENG|88|BLR|mk|
Axar Patel|AR|IND|87|DEL|mk|
Cameron Green|AR|AUS|87|KOL|mk|
Ruturaj Gaikwad|BAT|IND|87|CHE|mk|
Tilak Varma|BAT|IND|87|MUM|mk|
Ben Stokes|AR|ENG|86|KOL|ma|KOL:1400:200
Jofra Archer|BOWL|ENG|86|JAI|mk|
Mohammad Siraj|BOWL|IND|86|AHM|mk|
Trent Boult|BOWL|NZ|86|PUN|ma|PUN:520:200
Ishan Kishan|WK|IND|86|HYD|mk|
Noor Ahmad|BOWL|AFG|86|CHE|smk|
Matheesha Pathirana|BOWL|SL|85|MUM|ma|MUM:2800:200
Rinku Singh|BAT|IND|85|KOL|mk|
Yuzvendra Chahal|BOWL|IND|85|PUN|smk|
Marco Jansen|AR|SA|85|PUN|mk|
Vaibhav Sooryavanshi|BAT|IND|85|JAI|umk|
Quinton de Kock|WK|SA|84|MUM|mk|
Aiden Markram|BAT|SA|84|LKO|mk|
Tim David|BAT|AUS|84|BLR|mk|
Shivam Dube|AR|IND|84|CHE|mk|
Mohammed Shami|BOWL|IND|84|JAI|mk|
Riyan Parag|BAT|IND|84|JAI|mk|
Will Jacks|AR|ENG|84|MUM|mk|
Dewald Brevis|BAT|SA|84|CHE|mk|
Tristan Stubbs|WK|SA|84|DEL|mk|
Rajat Patidar|BAT|IND|83|BLR|mk|
Marcus Stoinis|AR|AUS|83|PUN|mk|
Josh Inglis|WK|AUS|83|LKO|mk|
Prabhsimran Singh|WK|IND|83|PUN|umk|
Prasidh Krishna|BOWL|IND|83|AHM|mk|
Ravi Bishnoi|BOWL|IND|82|JAI|smk|
Washington Sundar|AR|IND|82|AHM|mk|
Glenn Phillips|AR|NZ|82|AHM|mk|
Sam Curran|AR|ENG|82|LKO|mk|
Mitchell Santner|AR|NZ|82|MUM|mk|
Rachin Ravindra|AR|NZ|82|HYD|ma|HYD:200:200
David Miller|BAT|SA|82|DEL|mk|
Ryan Rickelton|WK|SA|82|MUM|mk|
Dhruv Jurel|WK|IND|82|JAI|mk|
Priyansh Arya|BAT|IND|82|PUN|umk|
Bhuvneshwar Kumar|BOWL|IND|82|BLR|mk|
Krunal Pandya|AR|IND|81|BLR|mk|
Nitish Kumar Reddy|AR|IND|81|HYD|mk|
Shashank Singh|BAT|IND|81|PUN|umk|
Jason Holder|AR|WI|80|AHM|mk|
Azmatullah Omarzai|AR|AFG|80|PUN|mk|
Ayush Mhatre|BAT|IND|80|CHE|umk|
Venkatesh Iyer|AR|IND|80|BLR|mk|
Jitesh Sharma|WK|IND|80|BLR|mk|
Finn Allen|BAT|NZ|80|KOL|mk|
Shimron Hetmyer|BAT|WI|80|HYD|ma|HYD:200:200
Harshal Patel|BOWL|IND|80|AHM|mk|
Harshit Rana|BOWL|IND|80|KOL|mk|
Lungi Ngidi|BOWL|SA|80|DEL|mk|
Sonny Baker|BOWL|ENG|80|DEL|ma|DEL:2400:200
Devdutt Padikkal|BAT|IND|79|BLR|mk|
Ashutosh Sharma|BAT|IND|79|DEL|umk|
Ayush Badoni|BAT|IND|79|LKO|umk|
Romario Shepherd|AR|WI|79|BLR|mk|
Anrich Nortje|BOWL|SA|79|AHM|ma|AHM:320:200
Nathan Ellis|BOWL|AUS|79|HYD|mk|
Angkrish Raghuvanshi|BAT|IND|78|KOL|umk|
Nehal Wadhera|BAT|IND|78|KOL|uma|KOL:600:30
Shai Hope|WK|WI|78|HYD|ma|HYD:380:200
Sherfane Rutherford|BAT|WI|78|MUM|mk|
Rahul Tewatia|AR|IND|78|AHM|umk|
Khaleel Ahmed|BOWL|IND|78|HYD|mk|
Deepak Chahar|BOWL|IND|78|LKO|ma|LKO:400:200
Mayank Yadav|BOWL|IND|78|LKO|mk|
Nahid Rana|BOWL|BAN|78|JAI|ma|JAI:1500:200
Rovman Powell|BAT|WI|77|KOL|mk|
Jamie Overton|AR|ENG|77|CHE|mk|
Shardul Thakur|AR|IND|77|MUM|mk|
Avesh Khan|BOWL|IND|77|CHE|ma|CHE:320:200
Akash Deep|BOWL|IND|77|PUN|ma|PUN:320:100
Kyle Jamieson|BOWL|NZ|77|DEL|mk|
Dushmantha Chameera|BOWL|SL|77|LKO|ma|LKO:100:100
Xavier Bartlett|BOWL|AUS|77|PUN|mk|
Brydon Carse|BOWL|ENG|77|HYD|mk|
Shamar Joseph|BOWL|WI|77|KOL|ma|KOL:75:75
Akeal Hosein|BOWL|WI|77|CHE|smk|
Sarfaraz Khan|BAT|IND|76|CHE|mk|
Dan Lawrence|BAT|ENG|76|KOL|ma|KOL:900:200
Mahli Beardman|BOWL|AUS|76|DEL|ma|DEL:440:200
T Natarajan|BOWL|IND|76|HYD|mk|
Yash Dayal|BOWL|IND|76|BLR|umk|
Sandeep Sharma|BOWL|IND|76|JAI|mk|
Anshul Kamboj|BOWL|IND|76|CHE|mk|
Digvesh Rathi|BOWL|IND|76|LKO|usmk|
Spencer Johnson|BOWL|AUS|76|LKO|ma|LKO:200:200
Nuwan Thushara|BOWL|SL|76|BLR|mk|
Jacob Duffy|BOWL|NZ|76|BLR|mk|
Nandre Burger|BOWL|SA|76|JAI|mk|
R Sai Kishore|BOWL|IND|76|AHM|smk|
Corbin Bosch|AR|SA|75|MUM|mk|
Ramandeep Singh|AR|IND|75|KOL|mk|
Abdul Samad|BAT|IND|75|LKO|umk|
Nitish Rana|BAT|IND|75|CHE|ma|CHE:50:50
Mukesh Kumar|BOWL|IND|75|DEL|mk|
Tushar Deshpande|BOWL|IND|75|CHE|ma|CHE:320:100
Vaibhav Arora|BOWL|IND|75|KOL|umk|
Eshan Malinga|BOWL|SL|75|HYD|mk|
Prithvi Shaw|BAT|IND|74|DEL|mk|
Vipraj Nigam|AR|IND|74|DEL|umk|
Ashwani Kumar|BOWL|IND|74|MUM|umk|
Tom Curran|AR|ENG|74|BLR|ma|BLR:200:200
Rahul Chahar|BOWL|IND|74|CHE|smk|
Suyash Sharma|BOWL|IND|74|BLR|usmk|
Mohsin Khan|BOWL|IND|74|LKO|umk|
Naman Dhir|AR|IND|74|MUM|umk|
Abishek Porel|WK|IND|74|HYD|uma|HYD:300:40
Jordan Cox|WK|ENG|74|BLR|mk|
Tom Banton|WK|ENG|74|AHM|mk|
Tim Seifert|WK|NZ|74|KOL|mk|
Cooper Connolly|AR|AUS|74|PUN|mk|
Ben Dwarshuis|BOWL|AUS|74|PUN|mk|
Harpreet Brar|AR|IND|73|PUN|umk|
Aniket Verma|BAT|IND|73|HYD|umk|
Lhuan-dre Pretorius|WK|SA|73|JAI|mk|
Paul Walter|AR|ENG|73|DEL|ma|DEL:520:50
Jack Edwards|AR|AUS|73|CHE|mk|
Manish Pandey|BAT|IND|72|KOL|mk|
Rahul Tripathi|BAT|IND|72|KOL|ma|KOL:75:75
Urvil Patel|WK|IND|72|CHE|umk|
Kartik Sharma|WK|IND|72|CHE|umk|
Prashant Veer|AR|IND|72|CHE|uma|CHE:30:30
Sameer Rizvi|BAT|IND|72|DEL|umk|
Donovan Ferreira|WK|SA|72|JAI|mk|
Dasun Shanaka|AR|SL|72|JAI|mk|
James Coles|AR|ENG|72|JAI|ma|JAI:720:75
Nathan Smith|AR|NZ|72|CHE|ma|CHE:200:100
Richard Gleeson|BOWL|ENG|72|PUN|ma|PUN:150:150
Musheer Khan|AR|IND|70|PUN|umk|
Mukesh Choudhary|BOWL|IND|70|CHE|umk|
Kumar Kushagra|WK|IND|70|AHM|umk|
Anuj Rawat|WK|IND|70|AHM|umk|
Kartik Tyagi|BOWL|IND|70|KOL|umk|
Siddharth Joon|BAT|IND|79|LKO|ua|LKO:1975:30
Bailapudi Yeswanth|BOWL|IND|78|HYD|ua|HYD:1525:30
Uday Saharan|BAT|IND|74|LKO|ua|LKO:640:30
Samant Jakhar|AR|IND|74|CHE|ua|CHE:520:30
Jaydev Unadkat|BOWL|IND|73|DEL|a|DEL:100:100
Ravi Singh|WK|IND|73|HYD|ua|HYD:320:30
Vikalp Tiwari|BAT|IND|71|JAI|ua|JAI:260:30
Shahrukh Khan|BAT|IND|72|BLR|ua|BLR:160:30
Sukhdeep Singh Bajwa|BOWL|IND|68|DEL|ua|DEL:100:30
Nikhil Chaudhary|AR|IND|69|PUN|ua|PUN:100:100
Tejasvi Dahiya|WK|IND|68|PUN|ua|PUN:80:30
Kartik Chadha|BAT|IND|67|PUN|ua|PUN:65:30
Pukhraj Mann|BOWL|IND|65|JAI|ua|JAI:30:30
Sahil Parakh|BAT|IND|66|DEL|ua|DEL:30:30
Krish Bhagat|BOWL|IND|65|MUM|ua|MUM:30:30
Manvanth Kumar|AR|IND|66|BLR|ua|BLR:30:30
SDNV Prasad|BAT|IND|65|MUM|ua|MUM:30:30
Abhilash Shetty|BOWL|IND|66|HYD|ua|HYD:30:30
Onkar Tarmale|BOWL|IND|65|KOL|ua|KOL:30:30
Pratyush Kumar|BAT|IND|64|BLR|ua|BLR:30:30
Raj Limbani|BOWL|IND|66|LKO|ua|LKO:30:30
Badal Rawat|BAT|IND|64|BLR|ua|BLR:30:30
Ashwin Hebbar|BAT|IND|65|DEL|ua|DEL:30:30
Kodimela Himateja|BAT|IND|65|JAI|ua|JAI:30:30
Emanjot Singh Chahal|BAT|IND|64|LKO|ua|LKO:30:30
Md Kounain Quraishi|BOWL|IND|64|AHM|usa|AHM:30:30
Yudhvir Singh|BOWL|IND|66|KOL|ua|KOL:30:30
Vivek Shelar|AR|IND|64|DEL|ua|DEL:30:30
Jhathavedh Subramanyan|BOWL|IND|65|MUM|usa|MUM:30:30
Rahul Kumar|BAT|IND|64|MUM|ua|MUM:30:30
Kartik Yadav|BOWL|IND|64|MUM|ua|MUM:30:30
Navpreet Singh|BOWL|IND|64|MUM|ua|MUM:30:30
Aryaman Singh|BAT|IND|64|DEL|ua|DEL:30:30
JJ Basson|AR|SA|66|JAI|a|JAI:30:30
Daksh Kamra|AR|IND|64|CHE|ua|CHE:30:30
Sairaj Patil|AR|IND|65|KOL|ua|KOL:30:30
Aman Khan|AR|IND|66|PUN|ua|PUN:30:30
Divyansh Joshi|BAT|IND|64|MUM|ua|MUM:30:30
Yash Rathod|BAT|IND|65|AHM|ua|AHM:30:30
Rohan Rana|BOWL|IND|64|LKO|ua|LKO:30:30
Mayank Agarwal|BAT|IND|72||a|U:75
Connor Esterhuizen|WK|SA|68||a|U:75
Dian Forrester|AR|SA|67||a|U:50
Deepak Hooda|AR|IND|70||a|U:75
Sineth Jayawardena|AR|SL|65||a|U:50
Karun Nair|BAT|IND|72||a|U:75
Shamar Springer|AR|WI|67||a|U:75
Duan Jansen|BOWL|SA|68||a|U:75
Devon Conway|BAT|NZ|78||a|U:200
Rahmanullah Gurbaz|WK|AFG|78||a|U:200
Maheesh Theekshana|BOWL|SL|77||sa|U:200
Arab Gul|BOWL|AFG|65||sa|U:50
Mujeeb Ur Rahman|BOWL|AFG|74||sa|U:100
Allah Ghazanfar|BOWL|AFG|75||sa|U:100
Keemo Paul|AR|WI|68||a|U:75
Wiaan Mulder|AR|SA|76||a|U:150
Will Sutherland|AR|AUS|69||a|U:75
Umran Malik|BOWL|IND|70||a|U:75
Kuldeep Sen|BOWL|IND|69||a|U:75
Shivam Mavi|BOWL|IND|68||a|U:75
Billy Stanlake|BOWL|AUS|66||a|U:75
Kwena Maphaka|BOWL|SA|74||a|U:100
Yash Dhull|BAT|IND|66||ua|U:30
Mahipal Lomror|AR|IND|68||ua|U:30
Himmat Singh|BAT|IND|65||ua|U:30
M Hemanth Reddy|AR|IND|63||ua|U:30
Khilan Patel|AR|IND|63||ua|U:30
Mohammed Azharuddeen|WK|IND|65||ua|U:30
Bipin Saurabh|BAT|IND|62||ua|U:30
Yash Dalal|BAT|IND|62||ua|U:30
Satyanarayana Raju|BOWL|IND|64||ua|U:30
Naman Tiwari|BOWL|IND|64||ua|U:30
Money Grewal|BOWL|IND|63||ua|U:30
Mohammed Izhar|BOWL|IND|62||ua|U:30
Satvik Deswal|BAT|IND|62||ua|U:30
Mayank Markande|BOWL|IND|66||usa|U:30
Harvik Desai|WK|IND|64||ua|U:30
Harsh Raj|BAT|IND|62||ua|U:30
Safvan Patel|BAT|IND|62||ua|U:30
Gurjapneet Singh|BOWL|IND|68|CHE|uk|
Ramakrishna Ghosh|AR|IND|67|CHE|uk|
Shreyas Gopal|AR|IND|68|CHE|uk|
Auqib Dar|BOWL|IND|68|DEL|uk|
Madhav Tiwari|AR|IND|66|DEL|uk|
Tripurana Vijay|AR|IND|65|DEL|uk|
Zeeshan Ansari|BOWL|IND|67|DEL|usk|
Ashok Sharma|BOWL|IND|65|AHM|uk|
Jayant Yadav|AR|IND|67|AHM|k|
Manav Suthar|BOWL|IND|66|AHM|usk|
Mohd Arshad Khan|AR|IND|66|AHM|uk|
Nishant Sindhu|AR|IND|66|AHM|uk|
Suryansh Shedge|AR|IND|65|AHM|uk|
Anukul Roy|AR|IND|66|KOL|uk|
Prashant Solanki|BOWL|IND|64|KOL|usk|
Sarthak Ranjan|BAT|IND|64|KOL|uk|
Saurabh Dubey|BOWL|IND|64|KOL|uk|
Akash Singh|BOWL|IND|66|LKO|uk|
Akshat Raghuwanshi|BAT|IND|65|LKO|uk|
Arjun Tendulkar|AR|IND|65|LKO|uk|
Arshin Kulkarni|AR|IND|65|LKO|uk|
Mukul Choudhary|WK|IND|64|LKO|uk|
Prince Yadav|BOWL|IND|65|LKO|uk|
Shahbaz Ahmed|AR|IND|69|LKO|k|
Raghu Sharma|BOWL|IND|64|MUM|usk|
Raj Angad Bawa|AR|IND|65|MUM|uk|
Gurnoor Brar|BOWL|IND|65|PUN|uk|
Harnoor Pannu|BAT|IND|65|PUN|uk|
Vishnu Vinod|WK|IND|65|PUN|uk|
Vyshak Vijaykumar|BOWL|IND|68|PUN|uk|
Yash Thakur|BOWL|IND|68|PUN|uk|
Aman Rao Perala|BAT|IND|65|JAI|uk|
Brijesh Sharma|BOWL|IND|64|JAI|uk|
Manimaran Siddharth|BOWL|IND|66|JAI|usk|
Shubham Dubey|BAT|IND|67|JAI|uk|
Sushant Mishra|BOWL|IND|65|JAI|uk|
Yash Raj Punja|BOWL|IND|63|JAI|usk|
Abhinandan Singh|BOWL|IND|64|BLR|uk|
Kanishk Chouhan|AR|IND|64|BLR|uk|
Rasikh Dar|BOWL|IND|68|BLR|uk|
Vicky Ostwal|BOWL|IND|64|BLR|usk|
Harsh Dubey|AR|IND|66|HYD|uk|
Krains Fuletra|BOWL|IND|63|HYD|usk|
Praful Hinge|BOWL|IND|64|HYD|uk|
Sakib Hussain|BOWL|IND|65|HYD|uk|
Salil Arora|WK|IND|64|HYD|uk|
Shivang Kumar|AR|IND|64|HYD|uk|
Smaran Ravichandran|BAT|IND|65|HYD|uk|`;
const ROLE={BAT:'Batter',WK:'Wicketkeeper',AR:'All-rounder',BOWL:'Bowler'};
const RSHORT={BAT:'BAT',WK:'WK',AR:'AR',BOWL:'BOWL'};
const CAT={BA:'batters',AL:'all-rounders',WK:'wicketkeepers',FA:'fast bowlers',SP:'spinners'};
const CTRY={IND:['India','#1f6feb'],AUS:['Australia','#f5c400'],ENG:['England','#cf142b'],SA:['South Africa','#007a4d'],NZ:['New Zealand','#222'],WI:['West Indies','#8a1538'],AFG:['Afghanistan','#0033a0'],SL:['Sri Lanka','#13307a'],BAN:['Bangladesh','#006a4e']};
const basePrice=(r,capped)=>!capped?30:r>=88?200:r>=84?150:r>=81?100:r>=78?75:r>=75?50:30;
const P=RAW.trim().split('\n').map((l,i)=>{const[n,r,c,g,tm,fl='',rl='']=l.split('|');const rt=+g,capped=!fl.includes('u');
 const x=rl.split(':'),real=!rl?null:x[0]==='U'?{sold:false,base:+x[1]}:{sold:true,team:x[0],price:+x[1],base:+x[2]};
 const est=basePrice(rt,capped);
 return{id:i,name:n,role:r,ctry:c,os:c!=='IND',rt,team:tm,capped,spin:fl.includes('s'),mega:fl.includes('m'),kept:fl.includes('k'),inAuc:fl.includes('a'),real,est,base:est}});
// Mini auction: purses and squads at the start of the mini auction
const MINI={LKO:5085,DEL:3950,HYD:4015,CHE:3405,MUM:3025,KOL:4165,JAI:2705,PUN:2460,BLR:1415,AHM:905};
function applyBase(fmt){P.forEach(p=>p.base=fmt==='mini'&&p.real?p.real.base:p.est)}
const cat=p=>p.role==='BAT'?'BA':p.role==='AR'?'AL':p.role==='WK'?'WK':p.spin?'SP':'FA';
const inc=b=>b<100?5:b<200?10:b<500?20:25;
const nextBid=(cur,p)=>cur==null?p.base:cur+inc(cur);
const osCount=t=>t.squad.filter(x=>P[x.pid].os).length;
const reserve=(t,cfg)=>Math.max(0,cfg.minSquad-t.squad.length-1)*30;
const maxBid=(t,cfg)=>t.purse-reserve(t,cfg);
const SLABS=[1800,1400,1100,1800,1400];
function retCost(ids,cfg){
 const sc=cfg.purse/12000,c=ids.filter(i=>P[i].capped).length,u=ids.length-c;
 return Math.round((SLABS.slice(0,c).reduce((a,b)=>a+b,0)+u*400)*sc);
}
function retPrices(ids,cfg){ // slab per player, best-rated capped players take the dearest slabs
 const sc=cfg.purse/12000,out={},sl=SLABS.slice(0,ids.filter(i=>P[i].capped).length).sort((a,b)=>b-a);
 ids.filter(i=>P[i].capped).sort((a,b)=>P[b].rt-P[a].rt).forEach((id,k)=>out[id]=Math.round(sl[k]*sc));
 ids.filter(i=>!P[i].capped).forEach(id=>out[id]=Math.round(400*sc));
 return out;
}
function retWhy(ids,pid,cfg){ // reason a player can't be added, or ''
 const p=P[pid],c=ids.filter(i=>P[i].capped).length,u=ids.length-c;
 if(ids.length>=6)return 'Six already kept';
 if(p.capped&&c>=5)return 'Five capped already';
 if(!p.capped&&u>=2)return 'Two uncapped already';
 if(p.os&&ids.filter(i=>P[i].os).length>=cfg.maxOS)return 'Overseas limit';
 if(ids.length>=cfg.maxSquad)return 'Squad full';
 const after=ids.concat(pid),left=cfg.purse-retCost(after,cfg);
 if(left<Math.max(0,cfg.minSquad-after.length)*30)return 'Too dear';
 return '';
}
function aiRetain(s,cfg){
 const ids=[];
 P.filter(p=>p.mega&&p.team===s).sort((a,b)=>b.rt-a.rt).forEach(p=>{
  if((p.capped&&p.rt>=86)||(!p.capped&&p.rt>=79))if(!retWhy(ids,p.id,cfg))ids.push(p.id)});
 return ids;
}
function check(S,ti){
 const t=S.teams[ti],c=S.cur,p=P[c.pid],amt=nextBid(c.bid,p);
 if(c.leader===ti)return{ok:false,amt,why:'Highest bid'};
 if(t.squad.length>=S.cfg.maxSquad)return{ok:false,amt,why:'Squad full'};
 if(p.os&&osCount(t)>=S.cfg.maxOS)return{ok:false,amt,why:'Overseas slots full'};
 if(amt>maxBid(t,S.cfg))return{ok:false,amt,why:'Not enough purse'};
 return{ok:true,amt,why:''};
}
function shuffle(a,rng){for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
// Auction order: marquee sets, capped sets (batters, all-rounders, wicketkeepers, fast bowlers, spinners),
// uncapped sets in the same order, the second capped sets, then the accelerated process for everyone else.
function buildQueue(ids,doShuffle,rng,marquee=true){
 const pool=ids.map(i=>P[i]).sort((a,b)=>b.rt-a.rt);
 const capped=pool.filter(p=>p.capped),unc=pool.filter(p=>!p.capped);
 const nm=marquee?Math.min(12,Math.floor(capped.length/4)):0;
 const mq=capped.slice(0,nm),rest=capped.slice(nm);
 const by=(list,c)=>list.filter(p=>cat(p)===c);
 const queue=[],sets=[],used=new Set();
 const add=(code,name,list)=>{if(!list.length)return;sets.push({code,name,from:queue.length});(doShuffle?shuffle(list.slice(),rng):list).forEach(p=>{queue.push(p.id);used.add(p.id)})};
 add('M1','Marquee set 1',mq.slice(0,6));add('M2','Marquee set 2',mq.slice(6));
 const order=['BA','AL','WK','FA','SP'];
 for(const c of order)add(c+'1','Capped '+CAT[c]+' 1',by(rest,c).slice(0,6));
 for(const c of order)add('U'+c+'1','Uncapped '+CAT[c]+' 1',by(unc,c).slice(0,5));
 for(const c of order)add(c+'2','Capped '+CAT[c]+' 2',by(rest,c).slice(6,12));
 const left=pool.filter(p=>!used.has(p.id)).map(p=>p.id);
 return{queue,sets,rest:left};
}
function value(S,ti,pid,rng){
 const t=S.teams[ti],p=P[pid],cfg=S.cfg;
 if(t.squad.length>=cfg.maxSquad)return 0;
 const scale=cfg.purse/12000;
 let v=30+Math.pow(Math.max(0,p.rt-65)/35,2.5)*3200*scale;
 const role=p.role==='BOWL'?'BOWL':p.role;
 const tgt=Math.ceil({BAT:.28,WK:.12,AR:.26,BOWL:.34}[role]*cfg.maxSquad);
 const have=t.squad.filter(x=>P[x.pid].role===p.role).length;
 v*=have>=tgt?0.55:1+0.08*Math.min(3,tgt-have);
 const slots=Math.max(1,cfg.maxSquad-t.squad.length);
 v=Math.min(v,(t.purse/slots)*5,t.purse*0.45);
 v*=0.75+rng()*0.6;
 if(p.os&&osCount(t)>=cfg.maxOS-1)v*=0.8;
 if(t.squad.length<cfg.minSquad)v=Math.max(v,p.base);
 return Math.round(v);
}
var AIMULT=1; // computer difficulty: easy .85, normal 1, hard 1.15 (how far computer teams will bid)
function startPlayer(S,rng){
 const pid=S.queue[S.idx];
 S.cur={pid,bid:null,leader:null,hist:[],rtm:null,vals:S.teams.map((t,i)=>{if(!t.ai)return 0;const v=value(S,i,pid,rng),b=P[pid].base;return v>=b?Math.max(b,Math.round(v*AIMULT)):0})};
}
function placeBid(S,ti){const r=check(S,ti);if(!r.ok)return false;S.cur.hist.push([S.cur.bid,S.cur.leader]);S.cur.bid=r.amt;S.cur.leader=ti;return true}
function undoBid(S){const h=S.cur&&!S.cur.rtm&&S.cur.hist.pop();if(!h)return false;S.cur.bid=h[0];S.cur.leader=h[1];return true}
function roomFor(S,ti,pid,amt){const t=S.teams[ti],p=P[pid];return t.squad.length<S.cfg.maxSquad&&(!p.os||osCount(t)<S.cfg.maxOS)&&amt<=maxBid(t,S.cfg)}
function rtmTeam(S){ // which franchise, if any, can use a Right to Match card on this lot
 const c=S.cur;if(!S.cfg.rtm||c.leader==null)return null;
 const p=P[c.pid],ti=S.teams.findIndex(t=>t.s===p.team);
 if(ti<0||ti===c.leader)return null;
 const r=S.teams[ti].rtm;if(!r||r.left<=0||(p.capped?r.c<=0:r.u<=0))return null;
 return roomFor(S,ti,c.pid,c.bid)?ti:null;
}
function raiseOpts(S){
 const c=S.cur,L=S.teams[c.leader],mx=maxBid(L,S.cfg),b=c.rtm.amt;
 return[...new Set([b+inc(b),b+100,b+200,b+500])].filter(a=>a<=mx).sort((x,y)=>x-y);
}
function settleTo(S,ti,price,how){
 const c=S.cur;
 if(ti==null){S.unsold.push(c.pid);S.log.unshift({pid:c.pid,t:null,price:0});return}
 const t=S.teams[ti];t.purse-=price;t.squad.push({pid:c.pid,price,how});
 if(how==='rtm'){t.rtm.left--;if(P[c.pid].capped)t.rtm.c--;else t.rtm.u--}
 S.log.unshift({pid:c.pid,t:ti,price,how});
}
function advance(S,rng){S.idx++;if(S.idx<S.queue.length)startPlayer(S,rng);else S.cur=null}
function aiPick(S,rng){
 const c=[];S.teams.forEach((t,i)=>{if(!t.ai)return;const r=check(S,i);if(r.ok&&r.amt<=S.cur.vals[i])c.push(i)});
 return c.length?c[Math.floor(rng()*c.length)]:null;
}
// RTM decisions for computer teams
const aiUseRtm=(S,ti)=>S.cur.rtm.amt<=S.cur.vals[ti]*1.1;
function aiRaise(S){const c=S.cur,L=S.teams[c.leader],v=c.vals[c.leader],b=c.rtm.amt;
 const amt=Math.min(maxBid(L,S.cfg),Math.floor(v/5)*5);return amt>=b+inc(b)?amt:null}
const aiMatch=(S,ti)=>roomFor(S,ti,S.cur.pid,S.cur.rtm.amt)&&S.cur.rtm.amt<=S.cur.vals[ti]*1.15;
function accelCands(S){return[...new Set(S.rest.concat(S.unsold))].sort((a,b)=>P[b].rt-P[a].rt)}
function aiNominate(S,ti,cands,limit){
 const t=S.teams[ti];if(t.squad.length>=S.cfg.maxSquad)return[];
 return cands.filter(id=>!(P[id].os&&osCount(t)>=S.cfg.maxOS)).map(id=>[id,value(S,ti,id,()=>.5)-P[id].base])
  .filter(x=>x[1]>=0).sort((a,b)=>b[1]-a[1]).slice(0,limit).map(x=>x[0]);
}
function startAccel(S,rng){
 const cands=accelCands(S),named=new Set();Object.values(S.noms).forEach(l=>l.forEach(id=>named.add(id)));
 const q=cands.filter(id=>named.has(id));
 S.rest=cands.filter(id=>!named.has(id));S.unsold=[];S.round++;
 S.queue=q;S.sets=[{code:'AR'+S.round,name:'Accelerated round '+S.round,from:0}];S.idx=0;S.noms={};S.ord=S.lab=null;S.role='';
 if(q.length)startPlayer(S,rng);else S.cur=null;
}

/* ---------- squad strength and the simulated season ----------
   Strength is out of 100. It uses the XI each team chose, or its best XI (one keeper, four bowlers, at most four
   overseas players, then the best of the rest). Batting is the average of the best seven batting values,
   bowling the average of the best five bowling values (all-rounders count for both, a little less).
   Balance rewards a sensible mix and a full squad. Overall = 40% batting, 40% bowling, 20% balance. */
const BATW={BAT:1,WK:1,AR:.85,BOWL:.3},BOWW={BOWL:1,AR:.8,BAT:0,WK:0};
function pickXI(squad){
 const pl=squad.map(x=>P[x.pid]).sort((a,b)=>b.rt-a.rt),xi=[],has=p=>xi.includes(p);
 const os=()=>xi.filter(p=>p.os).length,add=(p,relax)=>{if(!p||has(p)||xi.length>=11)return false;if(p.os&&os()>=4&&!relax)return false;xi.push(p);return true};
 add(pl.find(p=>p.role==='WK'));
 pl.filter(p=>p.role==='BOWL').slice(0,4).forEach(p=>add(p));
 pl.forEach(p=>add(p));
 pl.forEach(p=>add(p,true)); // only if overseas players are all that is left
 return xi;
}
function teamStrength(t,minSquad=11){
 const chosen=t.xi&&t.xi.some(x=>x!=null),xi=chosen?t.xi.slice(0,11).filter(x=>x!=null).map(x=>P[x]):pickXI(t.squad);
 const fit=p=>chosen?fitAt(p,t.xi.indexOf(p.id)):1; // batting out of place costs runs
 const top=(f,n)=>{const v=xi.map(f).sort((a,b)=>b-a).slice(0,n);while(v.length<n)v.push(0);return v.reduce((a,b)=>a+b,0)/n};
 const bat=top(p=>p.rt*BATW[p.role]*fit(p),7),bowl=top(p=>p.rt*BOWW[p.role],5);
 const n=r=>xi.filter(p=>p.role===r).length;
 let bal=100;
 if(!n('WK'))bal-=25;
 bal-=Math.max(0,4-n('BOWL'))*12;
 bal-=Math.max(0,4-(n('BAT')+n('WK')))*10;
 bal-=Math.max(0,2-n('AR'))*8;
 bal-=Math.max(0,11-xi.length)*9;
 bal-=Math.max(0,minSquad-t.squad.length)*3;
 bal=Math.max(0,bal);
 const R=Math.round,overall=R(.4*bat+.4*bowl+.2*bal);
 return{bat:R(bat),bowl:R(bowl),bal:R(bal),overall,xi:xi.length};
}
const gauss=rng=>{let u=0;for(let i=0;i<6;i++)u+=rng();return(u-3)/.707}; // sum of six random numbers, scaled to a standard deviation of about 1
function playMatch(str,a,b,rng){
 let ra=Math.round(166+1.8*(str[a].bat-str[b].bowl)+24*gauss(rng)),rb=Math.round(166+1.8*(str[b].bat-str[a].bowl)+24*gauss(rng));
 ra=Math.max(70,Math.min(260,ra));rb=Math.max(70,Math.min(260,rb));
 if(ra===rb){const better=str[a].overall+rng()*6>=str[b].overall+rng()*6;if(better)ra++;else rb++} // a super over in real life
 return[a,b,ra,rb,ra>rb?a:b];
}
function simSeason(teams,rng=Math.random,minSquad=11){
 const n=teams.length,str=teams.map(t=>teamStrength(t,minSquad));
 const rows=teams.map((t,i)=>({i,p:0,w:0,l:0,pts:0,rf:0,ra:0}));
 const rounds=Math.max(2,Math.round(14/(n-1))),league=[];
 for(let r=0;r<rounds;r++)for(let a=0;a<n;a++)for(let b=a+1;b<n;b++){
  const m=r%2?playMatch(str,b,a,rng):playMatch(str,a,b,rng);league.push(m);
  const[x,y,rx,ry,w]=m,l=w===x?y:x;
  rows[x].p++;rows[y].p++;rows[x].rf+=rx;rows[x].ra+=ry;rows[y].rf+=ry;rows[y].ra+=rx;
  rows[w].w++;rows[w].pts+=2;rows[l].l++;
 }
 rows.forEach(r=>{r.nrr=r.p?(r.rf-r.ra)/(20*r.p):0});
 const table=rows.slice().sort((x,y)=>y.pts-x.pts||y.nrr-x.nrr||str[y.i].overall-str[x.i].overall);
 const po=[],q=table.map(r=>r.i),loser=m=>m[4]===m[0]?m[1]:m[0];
 const play=(label,a,b)=>{const m=playMatch(str,a,b,rng);po.push({label,m});return m};
 let champ,runner;
 if(n>=4){
  const q1=play('Qualifier 1',q[0],q[1]),el=play('Eliminator',q[2],q[3]);
  const q2=play('Qualifier 2',loser(q1),el[4]),f=play('Final',q1[4],q2[4]);champ=f[4];runner=loser(f);
 }else if(n===3){
  const el=play('Eliminator',q[1],q[2]),f=play('Final',q[0],el[4]);champ=f[4];runner=loser(f);
 }else{const f=play('Final',q[0],q[1]);champ=f[4];runner=loser(f)}
 return{str,table:table.map(r=>({i:r.i,p:r.p,w:r.w,l:r.l,pts:r.pts,nrr:Math.round(r.nrr*1000)/1000})),rounds,league,po,champ,runner};
}
