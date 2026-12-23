// Runs before the game in the home-screen app, where Claude's own services don't exist.
// The story is read by the phone's built-in voice, and progress stays on this device.
window.STANDALONE=true;
{
 const synth=window.speechSynthesis;let listen=()=>{},turn=0;
 const pick=()=>{const v=synth.getVoices().filter(v=>/^en/i.test(v.lang)),r=v=>(/premium|enhanced|natural/i.test(v.name)?4:0)+(/daniel|serena|kate|oliver|moira|samantha|karen/i.test(v.name)?2:0)+(/^en[-_]GB/i.test(v.lang)?1:0);return v.sort((a,b)=>r(b)-r(a))[0]};
 const tts=synth&&window.SpeechSynthesisUtterance?{
  speak(text){const me=++turn;synth.cancel();return new Promise((ok,no)=>{const u=new SpeechSynthesisUtterance(text),v=pick();if(v)u.voice=v;u.lang=v?v.lang:'en-GB';u.rate=.9;u.pitch=.92;
   const end=f=>()=>{if(me==turn)listen({state:'idle'});f()};u.onend=end(ok);u.onerror=end(()=>no({code:'failed'}));this.keep=u;listen({state:'speaking'});synth.speak(u)})},
  stop(){turn++;synth.cancel();listen({state:'idle'})},onState(f){listen=f}}:null;
 if(synth)synth.getVoices();
 window.claude={use:async n=>n=='tts'?tts:null};
 if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
 if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
}
