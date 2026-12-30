// Auction sounds. Everything is made in code with the Web Audio API (no audio files, nothing to license):
// a gavel bang, a "going once / going twice" call, a bid click and a short phone buzz.
// Two switches (saved on this device): sounds, and phone vibration. They work independently.
const SFX=(()=>{
 const KEY='ipl-sound';
 const VKEY='ipl-vib';
 let on=true,vib=true,ctx=null,voices=0;
 try{on=localStorage.getItem(KEY)!=='0';vib=localStorage.getItem(VKEY)!=='0'}catch(e){}
 const AC=window.AudioContext||window.webkitAudioContext;
 const log=[]; // the last few sounds asked for, so tests can check the right ones fire
 const note=n=>{log.push(n);if(log.length>60)log.shift()};
 function ac(){
  if(!AC)return null;
  if(!ctx){try{ctx=new AC()}catch(e){return null}}
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  return ctx;
 }
 function tone(f0,f1,dur,type,vol,at=0){
  const c=ac();if(!c)return;
  const t=c.currentTime+at,o=c.createOscillator(),g=c.createGain();
  o.type=type;o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g).connect(c.destination);o.start(t);o.stop(t+dur+.02);
 }
 function noise(dur,vol,freq,at=0){
  const c=ac();if(!c)return;
  const n=Math.max(1,Math.floor(c.sampleRate*dur)),buf=c.createBuffer(1,n,c.sampleRate),d=buf.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);
  const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),t=c.currentTime+at;
  s.buffer=buf;f.type='bandpass';f.frequency.value=freq;f.Q.value=.9;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  s.connect(f).connect(g).connect(c.destination);s.start(t);
 }
 // Spoken call if the device has a voice; otherwise one or two chimes.
 function loadVoices(){try{voices=speechSynthesis.getVoices().length}catch(e){voices=0}}
 try{if('speechSynthesis' in window){loadVoices();speechSynthesis.addEventListener('voiceschanged',loadVoices)}}catch(e){}
 function say(text,chimes){
  try{
   if('speechSynthesis' in window&&voices>0){
    speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(text);u.rate=1.05;u.pitch=.75;u.volume=.9;speechSynthesis.speak(u);return;
   }
  }catch(e){}
  for(let i=0;i<chimes;i++)tone(880,880,.22,'sine',.22,i*.28);
 }
 return{
  enabled:()=>on,
  vibEnabled:()=>vib,
  setVib(v){vib=!!v;try{localStorage.setItem(VKEY,vib?'1':'0')}catch(e){}if(vib){note('vib on');try{if(navigator.vibrate)navigator.vibrate(15)}catch(e){}}},
  status:()=>({audio:ctx?ctx.state:(AC?'not started':'unsupported'),voices,vibrate:!!navigator.vibrate}),
  set(v){on=!!v;try{localStorage.setItem(KEY,on?'1':'0')}catch(e){}if(on){ac();note('on')}else{try{speechSynthesis.cancel()}catch(e){}}},
  log,
  // call from a tap so the browser lets sound start
  unlock(){if(on)ac()},
  gavel(){if(!on)return;note('gavel');noise(.09,.9,1400);tone(190,55,.2,'sine',.9);tone(95,45,.25,'triangle',.5)},
  unsold(){if(!on)return;note('unsold');tone(330,220,.28,'triangle',.25);tone(247,165,.34,'triangle',.22,.2)},
  click(){if(!on)return;note('click');tone(1500,900,.05,'triangle',.16)},
  once(){if(!on)return;note('once');say('Going once',1)},
  twice(){if(!on)return;note('twice');say('Going twice',2)},
  buzz(ms){if(!vib)return;note('buzz');try{if(navigator.vibrate)navigator.vibrate(ms||25)}catch(e){}}
 };
})();
