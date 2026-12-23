// Engine, screens and statistics. Plain script: items.js, story.js and scenes.js load first.
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const ID=Object.fromEntries(ITEMS.map((x,i)=>[x[0],i]));
const MASK=ITEMS.map(x=>{const b=new Uint8Array(576);for(let i=0;i<144;i++){const v=parseInt(x[7][i],16);for(let k=0;k<4;k++)b[i*4+k]=v>>(3-k)&1}return b});
const sp=(i,c='')=>{if(typeof i=='string')i=ID[i];const s=i/25|0,o=i%25;return `<span class="sp ${c}" style="background-image:url(art-${s}.webp);background-position:${o%5*25}% ${(o/5|0)*25}%"></span>`};
const fmt=t=>{t=Math.max(0,Math.round(t));return (t/60|0)+':'+String(t%60).padStart(2,'0')};
const day=(d=new Date)=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const shuf=(a,R)=>{for(let i=a.length-1;i>0;i--){const j=R()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};

/* ---------- save ---------- */
const KEY='stolen-hours-1';
const fresh=()=>({v:1,era:0,n:0,intro:0,seen:{},lv:{},items:{},modes:{},reg:Array.from({length:12},()=>[0,0]),days:{},log:[],daily:{},tot:{found:0,miss:0,time:0,hints:0,score:0,fast:0,combo:0,wins:0,runs:0},snd:1,amb:1,voice:1,sky:'auto'});
let S=fresh();try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&o.v)S={...fresh(),...o}}catch(e){}
let ref=null,saving=false,dirty=false;
async function push(){if(!ref)return;if(saving){dirty=true;return}saving=true;try{await ref.set(JSON.parse(JSON.stringify(S)))}catch(e){}saving=false;if(dirty){dirty=false;push()}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}push()}
(async()=>{try{const [db,u]=await Promise.all([claude.use('db'),claude.use('user')]);const id=u&&await u.id();if(!db||!id)return;
 const r=db.doc('data/users/'+id+'/save'),q=await r.get();if(q.metadata&&q.metadata.fromCache&&!q.exists)return;const d=q.exists?q.data():null;ref=r;
 if(d&&(d.era>S.era||(d.era===S.era&&d.n>S.n))){const o=JSON.parse(JSON.stringify(d));S={...fresh(),...o};try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}if(!G){if(S.intro&&$('.story')){hush();ambOff();close()}setPhase();show(tab)}}else if(S.n||S.era)push()}catch(e){}})();

/* ---------- time of day ---------- */
const autoPhase=()=>{const h=new Date().getHours();return h<5||h>=20?'night':h<8?'dawn':h<17?'day':'dusk'};
let phase='day';const setPhase=()=>{const p=S.sky=='auto'?autoPhase():S.sky,c=p!=phase;phase=p;document.documentElement.dataset.phase=p;return c};setPhase();
setInterval(()=>{if(setPhase()&&!G&&!$('#over').firstChild)show(tab)},30000);

/* ---------- sound ---------- */
let AC;const SCALE=[0,1,5,7,8,12,13,17,19,20,24];
const ctx=()=>{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state!='running'&&!document.hidden)AC.resume().catch(()=>{});return AC};
function tone(f,t=0,d=.5,v=.16,type='triangle'){if(!S.snd)return;try{ctx();const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime+t;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(v,n+.008);g.gain.exponentialRampToValueAtTime(.0005,n+d);o.connect(g).connect(AC.destination);o.start(n);o.stop(n+d)}catch(e){}}
const note=k=>293.7*2**(SCALE[Math.min(k,10)]/12);
const sfx={hit:c=>{tone(note(c),0,.6);tone(note(c)*2,.02,.35,.06)},miss:()=>tone(95,0,.18,.22,'square'),win:()=>{[146.8,293.7,440,587].forEach((f,i)=>tone(f,i*.12,2.6,.14,'sine'))},lose:()=>[220,207,146].forEach((f,i)=>tone(f,i*.18,.6)),tick:()=>tone(880,0,.05,.05,'square')};

// Soundscape: filtered noise for air, water and fire, plus small sounds now and then. No music.
let amb=null,NB;const noise=()=>{if(!NB){NB=AC.createBuffer(1,AC.sampleRate*3,AC.sampleRate);const d=NB.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;b=b*.97+w*.03;d[i]=w*.35+b*3}const m=AC.sampleRate*.05|0;for(let i=0;i<m;i++){const k=i/m;d[i]=d[i]*k+d[d.length-m+i]*(1-k)}}const n=AC.createBufferSource();n.buffer=NB;n.loop=true;n.loopEnd=2.95;return n};
function burst(f,d,v,q=1,to=f,t=0){if(!AC)return;const n=noise(),b=AC.createBiquadFilter(),g=AC.createGain(),s=AC.currentTime+t;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,s);b.frequency.exponentialRampToValueAtTime(to,s+d);g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+d*.15);g.gain.exponentialRampToValueAtTime(.0005,s+d);n.connect(b).connect(g).connect(AC.destination);n.start(s,Math.random()*2);n.stop(s+d+.05)}
const rnd=(a,b)=>a+Math.random()*(b-a);
const LITTLE={ // occasional sounds: [shortest gap, longest gap, what happens]
 crackle:[.1,.7,()=>burst(rnd(1400,4200),.035,rnd(.05,.16),3)],drip:[1.2,4,()=>{const f=rnd(700,1300);tone(f,0,.12,.05,'sine');tone(f*1.6,.05,.1,.03,'sine')}],
 cricket:[1,3.5,()=>{const f=rnd(3900,4500);for(let i=0;i<5;i++)tone(f,i*.055,.04,.018,'sine')}],crow:[7,16,()=>[0,.28,.56].slice(0,2+Math.random()*2|0).forEach(t=>burst(900,.17,.12,7,620,t))],
 chime:[4,11,()=>[0,.13,.31].forEach(t=>tone(note(5+Math.random()*5|0)*2,t+Math.random()*.1,1.6,.028,'sine'))],pluck:[7,15,()=>{const k=Math.random()*6|0;tone(note(k)/2,0,1.6,.055);if(Math.random()<.5)tone(note(k+2)/2,.35,1.4,.04)}],
 bell:[13,26,()=>[1,2.01,2.74,3.9].forEach((m,i)=>tone(98*m,0,4.5-i*.8,.075/(i+1),'sine'))],thunder:[8,17,()=>burst(150,2.6,.5,.7,50)],clack:[2.5,7,()=>{const n=1+Math.random()*3|0;for(let i=0;i<n;i++)burst(rnd(1000,1500),.05,.12,8,900,i*.16)}],
 taiko:[5,11,()=>[0,.42,.63].forEach((t,i)=>tone(62-i*3,t,.5,.13,'sine'))],servo:[5,12,()=>burst(420,.5,.05,14,900)],whale:[8,17,()=>{tone(116,0,2.6,.035,'sine');tone(123.5,.5,2.8,.03,'sine')}]};
const AIR={ // weather: [noise filter Hz, loudness, slow swell, little sounds]
 dust:[260,.035,.3,['pluck','clack']],petals:[420,.05,.6,['chime','pluck']],leaves:[520,.07,.8,['crow','clack']],steam:[1500,.02,.3,['drip','clack']],fireflies:[240,.03,.3,['cricket','pluck']],embers:[360,.06,.3,['crackle','bell']],fog:[230,.06,.8,['bell','drip']],rain:[2400,.09,.15,['drip','pluck']],storm:[1500,.13,.4,['thunder','drip']],bubbles:[190,.07,.5,['drip','whale']],rocks:[170,.1,.7,['clack','taiko']],crows:[480,.06,.8,['crow','chime']],lanterns:[620,.025,.3,['taiko','chime']],confetti:[700,.03,.3,['taiko','clack']],snow:[340,.07,.9,['chime','bell']],sparks:[300,.06,.2,['crackle','servo']],spores:[130,.12,.6,['whale','servo']],rise:[200,.09,.9,['whale','chime']]};
function ambOff(){if(!amb)return;const a=amb;amb=null;clearTimeout(a.t1);clearTimeout(a.t2);try{a.g.gain.setTargetAtTime(0,AC.currentTime,.25);setTimeout(()=>{a.n.stop();a.l.stop()},1500)}catch(e){}}
function ambOn(w){ambOff();if(!S.snd||!S.amb||!AIR[w])return;try{ctx();const [f,v,sw,L]=AIR[w],n=noise(),b=AC.createBiquadFilter(),g=AC.createGain(),l=AC.createOscillator(),lg=AC.createGain();b.type='lowpass';b.frequency.value=Math.max(420,f*1.7);g.gain.value=0;g.gain.setTargetAtTime(v*3.2,AC.currentTime,1.2);l.frequency.value=.09;lg.gain.value=f*.5*sw;l.connect(lg).connect(b.frequency);n.connect(b).connect(g).connect(AC.destination);n.start();l.start();const a=amb={n,l,g};L.forEach((k,i)=>{const [x,y,fn]=LITTLE[k],go=()=>{a['t'+(i+1)]=setTimeout(()=>{if(amb!=a)return;if(!document.hidden&&AC.state=='running'&&!speaking)fn();go()},rnd(x,y)*1000)};go()})}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(!AC)return;if(document.hidden)AC.suspend().catch(()=>{});else AC.resume().catch(()=>{})});
const doorSound=()=>{if(S.snd)try{ctx();burst(500,.7,.22,1.2,1100);burst(180,.12,.5,2,120,.72)}catch(e){}};
// Narration: a Claude voice reads the story panels, if this app offers one
let TTS=null,speaking=false;(async()=>{try{TTS=await claude.use('tts');if(TTS){TTS.onState(({state})=>{speaking=state=='speaking';const b=$('#say');if(b)b.textContent=speaking?'Stop voice':'Read aloud'});const b=$('#say');if(b)b.hidden=false;const q=$('#voiced');if(q)q.hidden=false}}catch(e){}})();
const hush=()=>{try{TTS&&speaking&&TTS.stop()}catch(e){}speaking=false};
async function narrate(p){if(!TTS)return;try{await TTS.speak(p.t+'. '+p.x,{voice:'buttery',rate:.92,language:'en'})}catch(e){if(e&&e.code=='not_granted'){TTS=null;const b=$('#say');if(b)b.hidden=true}}}

/* ---------- levels ---------- */
const lvId=(c,l)=>c*8+l,seals=b=>(b&1)+(b>>1&1)+(b>>2&1);
const done=k=>!!(S.lv[k]&&S.lv[k].b&1);
const nextLv=()=>{for(let k=0;k<40;k++)if(!done(k))return k;return 40};
const totSeals=()=>Object.values(S.lv).reduce((a,x)=>a+seals(x.b),0);
function config(mode,g,chap){ // g: 0 easiest .. 1 hardest
 const n={list:7+5*g,shape:6+5*g,clock:7+5*g,count:0,lantern:5+4*g,riddle:4+4*g,memory:4+2*g,rush:8+7*g,final:12+3*g}[mode]|0;
 const c={mode,g,chap,n:mode=='final'?n-n%3:n,objs:128+34*g|0,size:120-26*g,rot:.12+.55*g,vis:[.86-.22*g,1.01],maxMiss:mode=='final'?8:0};
 if(mode=='count')c.copies=4+3*g|0;
 const per={list:9,shape:10,clock:0,count:6,lantern:15,riddle:14,memory:10,rush:0,final:0}[mode]*(1+.4*g);
 const N=mode=='count'?c.copies*3:c.n;
 if(mode=='clock')c.limit=Math.round(N*(13-1.5*g)/5)*5;if(mode=='final')c.limit=Math.round(N*(15-1.5*g)/5)*5;if(mode=='rush'){c.limit=28;c.add=9-3*g}
 c.par=per?Math.round(N*per/5)*5:0;c.left=c.limit?mode=='rush'?15:Math.round(c.limit*.2/5)*5:0;return c}
const goals=c=>['Clear the level','No more than 3 wrong taps',c.par?`Finish within ${fmt(c.par)}`:`Finish with ${c.left} seconds left`];

/* ---------- scene building ---------- */
function buildObjects(c,surf,R,place){
 const slots=[],z=c.size;
 surf.forEach(s=>{const w=s.x1-s.x0;if(s.f){const rows=Math.max(1,Math.round((s.y1-s.y0)/(z*.5)));for(let r=0;r<rows;r++){const y=rows==1?s.y1:s.y0+z*.2+(s.y1-s.y0-z*.2)*r/(rows-1),k=Math.max(1,Math.round(w/(z*.8)));for(let i=0;i<k;i++)slots.push({x:s.x0+w*(i+.5+(R()-.5)*.6)/k,y:y+(R()-.5)*12,up:0,d:r/rows,h:300})}}
  else{const k=Math.max(1,Math.round(w/(z*.72))),rows=Math.max(1,Math.min(3,Math.floor(s.h/(z*.72))+1));for(let r=rows-1;r>=0;r--)for(let i=0;i<k-(r?1:0);i++)slots.push({x:s.x0+w*(i+.5+(r?.5:0)+(R()-.5)*.35)/k,y:s.y-r*z*.4,up:r,d:1-r*.4,h:s.h-r*z*.4+18})}});
 const over=slots.length-c.objs;if(over>0){const o=shuf(slots.map((s,i)=>i),R).sort((a,b)=>slots[b].up-slots[a].up||0).slice(0,over*1.0|0);const kill=new Set(o);for(let i=slots.length-1;i>=0;i--)if(kill.has(i))slots.splice(i,1)}
 const tag=String(c.chap+1),A=shuf(ITEMS.map((x,i)=>i).filter(i=>ITEMS[i][3].includes(tag)),R),B=shuf(ITEMS.map((x,i)=>i).filter(i=>!ITEMS[i][3].includes(tag)),R);
 let pool=[...A.slice(0,Math.ceil(slots.length*.7)),...B].slice(0,slots.length),kinds=[];
 if(c.mode=='count'){kinds=A.filter(i=>![...BACKDROP,...(PAINTED[place]||[])].includes(ITEMS[i][0])).slice(0,3);pool=pool.filter(i=>!kinds.includes(i));for(const k of kinds)for(let q=0;q<c.copies+7;q++)pool.unshift(k);pool=pool.slice(0,slots.length)}
 shuf(pool,R);
 const obj=slots.map((s,k)=>{const i=pool[k];if(i===undefined)return;const it=ITEMS[i];let m=z*it[4]*(.92+R()*.18)/218,w=it[5]*m,h=it[6]*m;if(h>s.h){w*=s.h/h;h=s.h}const r=(R()-.5)*2*c.rot*(R()<.75?.5:1.6);return{i,x:Math.max(w/2+6,Math.min(994-w/2,s.x)),y:s.y-h/2,w,h,r,f:R()<.4?-1:1,d:s.d}}).filter(Boolean);
 return{obj,kinds}}
function inside(o,x,y){let a=x-o.x,b=y-o.y;const c=Math.cos(-o.r),s=Math.sin(-o.r);let u=(a*c-b*s)*o.f/o.w+.5,v=(a*s+b*c)/o.h+.5;return u>=0&&u<1&&v>=0&&v<1&&MASK[o.i][(v*24|0)*24+(u*24|0)]}
function visibility(obj){const W=125,H=175,b=new Int16Array(W*H).fill(-1),tot=[];obj.forEach((o,k)=>{const q=Math.hypot(o.w,o.h)/2;let n=0;for(let y=Math.floor((o.y-q)/8);y<=(o.y+q)/8;y++)for(let x=Math.floor((o.x-q)/8);x<=(o.x+q)/8;x++)if(inside(o,x*8+4,y*8+4)){n++;if(x>=0&&y>=0&&x<W&&y<H)b[y*W+x]=k}tot[k]=n||1;o.v=0});for(const k of b)if(k>=0)obj[k].v++;obj.forEach((o,k)=>o.v/=tot[k])}
// never ask for something that is also painted into the backdrop
const BACKDROP=['red-paper-lantern','spider-web'];
const PAINTED={shrine:['torii','stonelantern','kitsune','fox'],garden:['stonelantern','rock','bonsai'],canal:['canoe'],belfry:['templebell','bell'],armoury:['greathelm','kabuto','naginata','trident-emblem'],dolls:['robot','kokeshi','servo'],capsules:['capsule'],kitchen:['pot-of-food'],helm:['greathelm'],cellar:['wood'],nave:['pagoda'],press:['gear'],cubby:['gear'],terrace:['sheaf-of-rice'],field:['sheaf-of-rice','blackbird'],street:['wagasa'],reactor:['compass'],kitchenclock:[]};
function pickTargets(c,obj,kinds,R,land,place){const ban=new Set([...BACKDROP,...(PAINTED[place]||[]),...({torii:['torii'],bell:['templebell'],dish:['satellite-antenna']}[land]||[])].map(x=>ID[x]).filter(x=>x!=null));
 if(c.mode=='count'){const out=[];for(const k of kinds){const all=obj.filter(o=>o.i==k).sort((a,b)=>b.v-a.v);all.forEach((o,q)=>{if(o.v>.64&&q<c.copies)out.push(o);else o.kill=1})}return out}
 let cand=shuf(obj.filter(o=>!ban.has(o.i)&&o.v>=c.vis[0]&&o.v<=c.vis[1]),R);if(cand.length<c.n+4)cand=obj.filter(o=>!ban.has(o.i)&&o.v>.62).sort((a,b)=>b.v-a.v);
 const out=[];for(const d of[200,120,0])for(const o of cand){if(out.length>=c.n)break;if(!out.includes(o)&&out.every(p=>Math.hypot(p.x-o.x,p.y-o.y)>d))out.push(o)}return out}

/* ---------- drawing ---------- */
const loadImg=u=>new Promise((ok,no)=>{const m=new Image;m.onload=()=>ok(m);m.onerror=no;m.src=u});
const mkc=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
// Each sheet is copied whole into a canvas of its true size, and objects are cut from that copy.
// Cutting straight from the image goes wrong on iPhones, which may hold a shrunken version of it.
const SHEET=1120,sheets=[];const loadSheets=Promise.all(Array.from({length:Math.ceil(ITEMS.length/25)},async(_,i)=>{const m=await loadImg(`art-${i}.webp`),c=mkc(SHEET,SHEET);c.getContext('2d').drawImage(m,0,0,SHEET,SHEET);sheets[i]=c}));
const shc=mkc(260,260),sx=shc.getContext('2d');
function drawObj(g,o){const it=ITEMS[o.i],s=o.i/25|0,q=o.i%25,W=it[5],H=it[6],ox=q%5*224+(224-W)/2,oy=(q/5|0)*224+(224-H)/2;
 sx.globalCompositeOperation='source-over';sx.clearRect(0,0,260,260);sx.drawImage(sheets[s],ox,oy,W,H,0,0,W,H);sx.globalCompositeOperation='source-in';sx.fillStyle='#14131f';sx.fillRect(0,0,260,260);
 g.save();g.translate(o.x+9,o.y+8);g.rotate(o.r);g.scale(o.f,1);g.globalAlpha=.32;g.drawImage(shc,0,0,W,H,-o.w/2,-o.h/2,o.w,o.h);g.restore();
 g.save();g.translate(o.x,o.y);g.rotate(o.r);g.scale(o.f,1);g.drawImage(sheets[s],ox,oy,W,H,-o.w/2,-o.h/2,o.w,o.h);const dk=(1-o.d)*.3;if(dk>.02){g.globalAlpha=dk;g.drawImage(shc,0,0,W,H,-o.w/2,-o.h/2,o.w,o.h)}g.restore()}
function grade(g,glow){const P=PHASES[phase];g.globalCompositeOperation='multiply';g.fillStyle=P.g;g.fillRect(0,0,1000,1400);
 if(P.lit){g.globalCompositeOperation='soft-light';for(const [x,y,r] of glow){const q=g.createRadialGradient(x,y,10,x,y,r*1.3);q.addColorStop(0,`rgba(255,196,110,${.95*P.lit})`);q.addColorStop(1,'rgba(255,170,80,0)');g.fillStyle=q;g.fillRect(x-r*1.3,y-r*1.3,r*2.6,r*2.6)}}g.globalCompositeOperation='source-over'}
const SC=1.8;let G=null;
function renderScene(){const g=G.scene.getContext('2d');g.setTransform(SC,0,0,SC,0,0);g.drawImage(G.bg,0,0,1000,1400);for(const o of G.obj)drawObj(g,o);grade(g,G.glow);G.need=1}

/* ---------- play ---------- */
const cv=$('#cv'),cx=cv.getContext('2d');
async function start(job){ // job:{c,layout,land,v,seed,title,key?,daily?}
 close();$('#play').hidden=false;$('#app').hidden=true;const R=rng(job.seed),P=paint(job.layout,job.land,job.v,phase);
 const bg=await loadImg(svgURL(P.svg));let c=job.c,b,t,tries=0;do{b=buildObjects(c,P.surf,R,job.layout);visibility(b.obj);t=pickTargets(c,b.obj,b.kinds,R,job.land,job.layout)}while(c.mode!='count'&&t.length<c.n&&++tries<6);
 b.obj=b.obj.filter(o=>!o.kill);if(c.mode=='final')t.forEach((o,k)=>o.kind=['name','shape','clue'][k/(t.length/3)|0]);
 G={job,c,bg,obj:b.obj,glow:P.glow,all:t.slice(),left:t.slice(),kinds:b.kinds,scene:mkc(1000*SC,1400*SC),t:0,limit:c.limit||0,miss:0,hints:3,used:0,combo:0,best:0,score:0,finds:[],last:0,recent:[],z:1,px:0,py:0,fx:[],lan:{x:500,y:700},run:0,over:0,block:0,peek:c.mode=='memory'?6+c.n*.8:0,stage:0,wx:weather(job.w)};
 renderScene();size();slots();hud();$('#banner').innerHTML='';$('#combo').textContent='';
 doors(job.title,MODES[c.mode].n);doorSound();ambOn(job.w);if(c.mode=='final')setTimeout(()=>G&&G.job==job&&taunt(0),1300);const me=G;setTimeout(()=>{if(G==me&&!over.firstChild)G.run=1},reduce?500:1100);prev=performance.now();requestAnimationFrame(loop)}
const TAUNT=['Name what is mine.','Now their shadows. You will not know them.','Last, my riddles. Nobody has ever got this far.'];
function taunt(i){const ch=CHAPTERS[G.c.chap];$('#banner').innerHTML=`<p>${mask(ch.id)}<span>${TAUNT[i]}</span></p>`;const g=G;setTimeout(()=>{if(G==g)$('#banner').innerHTML=''},3200)}
let VW=1,VH=1,DPR=1,B=1;
function size(){const r=$('#stage').getBoundingClientRect();if(!r.width)return;VW=r.width;VH=r.height;DPR=Math.min(3,devicePixelRatio||1);cv.width=VW*DPR;cv.height=VH*DPR;B=Math.min(VW/1000,VH/1400);if(G){clamp();G.need=1}}
const ro=new ResizeObserver(size);ro.observe($('#stage'));
const view=()=>{const s=B*G.z;return{s,x:(VW-1000*s)/2+G.px,y:(VH-1400*s)/2+G.py}};
function clamp(){const s=B*G.z,mx=Math.max(0,(1000*s-VW)/2),my=Math.max(0,(1400*s-VH)/2);G.px=Math.max(-mx,Math.min(mx,G.px));G.py=Math.max(-my,Math.min(my,G.py))}
function zoomAt(z,x,y){z=Math.max(1,Math.min(4,z));const v=view(),wx=(x-v.x)/v.s,wy=(y-v.y)/v.s;G.z=z;const n=view();G.px+=x-(n.x+wx*n.s);G.py+=y-(n.y+wy*n.s);clamp();G.need=1}
const beam=()=>225-50*G.c.g;
let prev=0,lastSec=-1;
function loop(now){if(!G)return;const dt=Math.min(.1,(now-prev)/1000);prev=now;
 if(G.run&&!G.over){if(G.peek>0){G.peek-=dt;if(G.peek<=0)slots()}else{G.t+=dt;if(!G.hints&&!G.limit){G.wait=(G.wait||0)+dt;if(G.wait>40){G.wait=0;G.hints=1;hud()}}if(G.limit){const l=G.limit-G.t;if(l<=0)return end(false,'The bell rang first');if(l<10&&(l|0)!=lastSec){lastSec=l|0;sfx.tick()}}}hudTime()}
 G.acc=(G.acc||0)+dt;const amb=!reduce&&G.acc>.03;if(G.need||G.fx.length||amb){const adt=Math.min(.1,G.acc);G.acc=0;G.need=0;const v=view();cx.setTransform(DPR,0,0,DPR,0,0);cx.fillStyle='#12121c';cx.fillRect(0,0,VW,VH);cx.drawImage(G.scene,v.x,v.y,1000*v.s,1400*v.s);ambient(v,adt,now);
  if(G.c.mode=='lantern'&&!G.over){const x=v.x+G.lan.x*v.s,y=v.y+G.lan.y*v.s,r=beam()*v.s,q=cx.createRadialGradient(x,y,r*.55,x,y,r*1.15);q.addColorStop(0,'rgba(8,8,20,0)');q.addColorStop(.55,'rgba(8,8,20,.35)');q.addColorStop(1,'rgba(8,8,20,.975)');cx.fillStyle=q;cx.fillRect(0,0,VW,VH);cx.strokeStyle='#ffc04a66';cx.lineWidth=2;cx.beginPath();cx.arc(x,y,r,0,7);cx.stroke()}
  G.fx=G.fx.filter(f=>(f.t+=dt)<f.d);for(const f of G.fx){const k=f.t/f.d,x=v.x+f.x*v.s,y=v.y+f.y*v.s;cx.globalAlpha=1-k;cx.lineWidth=5;
   if(f.k=='hit'){cx.fillStyle='#c8391f';for(let i=0;i<9;i++){const a=i*.7+f.a*2,d=(14+(i*37%23)*2.4)*Math.sqrt(k)*1.5;cx.globalAlpha=(1-k)*.85;cx.beginPath();cx.arc(x+Math.cos(a)*d,y+Math.sin(a)*d,(3+i*5%7)*(1-k*.6),0,7);cx.fill()}cx.globalAlpha=1-k;cx.strokeStyle='#ffd070';cx.beginPath();cx.arc(x,y,18+k*50,0,7);cx.stroke();cx.fillStyle='#ffd070';for(let i=0;i<10;i++){const a=i*.628+f.a,d=22+k*70;cx.save();cx.translate(x+Math.cos(a)*d,y+Math.sin(a)*d);cx.rotate(a);cx.fillRect(-7,-2.5,14,5);cx.restore()}}
   else if(f.k=='miss'){cx.strokeStyle='#ff5a35';cx.beginPath();cx.moveTo(x-13,y-13);cx.lineTo(x+13,y+13);cx.moveTo(x+13,y-13);cx.lineTo(x-13,y+13);cx.stroke()}
   else if(f.k=='hint'){cx.globalAlpha=Math.min(1,(1-k)*2);cx.strokeStyle='#c6f24e';cx.lineWidth=6;const r=34+Math.sin(f.t*7)*7;cx.beginPath();cx.arc(x,y,r,0,7);cx.stroke()}cx.globalAlpha=1}
  if(G.fx.length)G.need=1;else if(!G.idle)G.need=1;G.idle=!G.fx.length}
 requestAnimationFrame(loop)}
function hudTime(){const t=G.limit?G.limit-G.t:G.t;$('#time').textContent=G.peek>0?'Memorise':fmt(t);const full=G.c.mode=='rush'?40:G.c.limit||G.c.par;$('#bar span').style.transform=`scaleX(${G.peek>0?1:Math.max(0,Math.min(1,G.limit?t/full:1-G.t/full))})`;$('#clock').classList.toggle('low',!!G.limit&&t<15)}
function hud(){hudTime();$('#count').textContent=`${G.all.length-G.left.length} / ${G.all.length}`+(G.c.maxMiss?` · ${G.c.maxMiss-G.miss} lives`:'');$('#hint').innerHTML=sp('light-bulb')+`${G.hints} left`;$('#hint').disabled=!G.hints||G.peek>0}
// which targets count right now
const active=()=>{const m=G.c.mode;if(m=='riddle'||m=='rush')return G.left.slice(0,1);if(m=='final'){const k=G.left[0]?.kind;return k=='clue'?G.left.slice(0,1):G.left.filter(o=>o.kind==k)}if(m=='memory')return G.left;if(m=='count')return G.left;return G.left.slice(0,6)};
function slots(){const m=G.c.mode,el=$('#slots'),a=active();let h='';const nm=o=>`<div class="slot" data-k="${G.obj.indexOf(o)}">${esc(ITEMS[o.i][1])}</div>`,sh=o=>`<div class="slot" data-k="${G.obj.indexOf(o)}">${sp(o.i,'sil')}</div>`,cl=o=>`<div class="slot" data-k="${G.obj.indexOf(o)}"><span>${esc(ITEMS[o.i][2])}</span>${G.left.length>1?'<button class="skip" id="skip">Skip</button>':''}</div>`;
 el.className='';const kind=m=='final'?a[0]?.kind:0;
 if(m=='riddle'||kind=='clue'){el.className='one';h=a.map(cl).join('')}
 else if(m=='rush'){el.className='one';h=a.map(o=>`<div class="slot name" data-k="${G.obj.indexOf(o)}">${esc(ITEMS[o.i][1])}</div>`).join('')}
 else if(m=='count'){el.className='trio';h=G.kinds.map(k=>{const n=G.all.filter(o=>o.i==k).length,l=G.left.filter(o=>o.i==k).length;return `<div class="slot" data-i="${k}">${sp(k)}<span>${n-l} of ${n}</span></div>`}).join('')}
 else if(m=='memory')h=G.all.map(o=>G.peek>0||!G.left.includes(o)?`<div class="slot" data-k="${G.obj.indexOf(o)}">${sp(o.i)}${G.peek>0?esc(ITEMS[o.i][1]):''}</div>`:'<div class="slot q">?</div>').join('');
 else h=a.map(m=='shape'||kind=='shape'?sh:nm).join('');
 el.innerHTML=h;const s=$('#skip');if(s)s.onclick=()=>{const n=G.left.findIndex((o,i)=>i&&(m!='final'||o.kind=='clue'));if(n>0){G.left.push(G.left.shift());slots()}}}
function hitTest(x,y){const act=active(),tol=20/(B*G.z);const top=(px,py)=>{for(let k=G.obj.length-1;k>=0;k--)if(inside(G.obj[k],px,py))return G.obj[k]};
 for(const r of[0,.35,.7,1])for(let a=0;a<(r?12:1);a++){const o=top(x+Math.cos(a*.5236)*tol*r,y+Math.sin(a*.5236)*tol*r);if(o&&act.includes(o))return o}return null}
function tap(sxp,syp){if(!G||G.over||!G.run||G.peek>0)return;const v=view(),x=(sxp-v.x)/v.s,y=(syp-v.y)/v.s,now=performance.now();if(x<-20||y<-20||x>1020||y>1420||now<G.block)return;
 if(G.c.mode=='lantern'&&Math.hypot(x-G.lan.x,y-G.lan.y)>beam()*1.08){G.lan={x,y};G.need=1;return}
 const o=hitTest(x,y);if(o)return found(o);
 G.miss++;G.combo=0;G.fx.push({k:'miss',x,y,t:0,d:.6});sfx.miss();if(!reduce)cv.animate([{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'none'}],{duration:140});if(G.limit)G.t+=5;G.recent=G.recent.filter(t=>now-t<2500);G.recent.push(now);if(G.recent.length>=5){G.block=now+2000;G.recent=[];flash('Slow down')}
 hud();if(G.c.maxMiss&&G.miss>=G.c.maxMiss)end(false,'Thrown out')}
let flT;function flash(s){$('#combo').textContent=s;clearTimeout(flT);flT=setTimeout(()=>$('#combo').textContent='',1100)}
function found(o){const dt=G.t-G.last;G.last=G.t;G.combo=dt<6?G.combo+1:1;G.best=Math.max(G.best,G.combo);const pts=100*Math.min(8,G.combo)+Math.max(0,Math.round(60-dt*4));G.score+=pts;G.finds.push([o.i,dt,(o.y/350|0)*3+Math.min(2,o.x/333.4|0)]);
 sfx.hit(G.combo-1);G.fx.push({k:'hit',x:o.x,y:o.y,t:0,d:.7,a:Math.random()*6});G.fx=G.fx.filter(f=>f.k!='hint'||f.o!=o);if(G.combo>1)flash(`${G.combo} in a row`);if(G.c.mode=='rush')G.limit+=G.c.add;
 fly(o);const kind=o.kind;G.left.splice(G.left.indexOf(o),1);G.obj.splice(G.obj.indexOf(o),1);renderScene();slots();hud();
 if(!G.left.length)return end(true);if(kind&&G.left[0].kind!=kind)taunt(kind=='name'?1:2)}
function fly(o){if(reduce)return;const v=view(),r=$('#stage').getBoundingClientRect(),q=(document.querySelector(`.slot[data-k="${G.obj.indexOf(o)}"],.slot[data-i="${o.i}"]`)||$('#slots')).getBoundingClientRect(),d=document.createElement('div');d.className='fly';d.innerHTML=sp(o.i);d.firstChild.style.cssText+=';width:64px;height:64px';document.body.append(d);const x=r.left+v.x+o.x*v.s,y=r.top+v.y+o.y*v.s;d.animate([{transform:`translate(${x}px,${y}px)`},{transform:`translate(${x}px,${y-46}px) scale(1.5)`,offset:.35},{transform:`translate(${q.left+q.width/2}px,${q.top+q.height/2}px) scale(.4)`,opacity:.4}],{duration:620,easing:'ease-in'}).onfinish=()=>d.remove()}
$('#hint').onclick=()=>{if(!G||!G.hints||G.over||G.peek>0)return;G.hints--;G.used++;G.t+=G.limit?5:10;const o=active()[Math.random()*active().length|0];if(!o)return;G.fx.push({k:'hint',x:o.x,y:o.y,o,t:0,d:3.5});if(G.c.mode=='lantern')G.lan={x:o.x+30,y:o.y+20};if(G.z>1){G.z=1;clamp()}sfx.hit(5);hud()};
$('#zoom').onclick=()=>{if(G)zoomAt(G.z>1.05?1:2.2,VW/2,VH/2)};
$('#pause').onclick=()=>pause();
function pause(){if(!G||G.over||over.firstChild)return;G.run=0;sheet(`<h2>Paused</h2><p>${esc(G.job.title)}</p><div class="acts"><button class="btn wide" data-a="resume">Keep looking</button><button class="btn alt" data-a="again">Start over</button><button class="btn alt" data-a="quit">Leave</button></div>`)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
// pointers: tap, drag, pinch
const pts=new Map;let gest=null;const loc=e=>{const r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
cv.onpointerdown=e=>{if(!G)return;try{cv.setPointerCapture(e.pointerId)}catch(q){}pts.set(e.pointerId,loc(e));if(pts.size==1)gest={...loc(e),t:performance.now(),mv:0,multi:0};else if(gest)gest.multi=1};
cv.onpointermove=e=>{const p=pts.get(e.pointerId);if(!G||!p||!gest)return;const n=loc(e);if(pts.size==2){const o=[...pts].find(q=>q[0]!=e.pointerId)[1],d0=Math.hypot(p.x-o.x,p.y-o.y),d1=Math.hypot(n.x-o.x,n.y-o.y);G.px+=(n.x-p.x)/2;G.py+=(n.y-p.y)/2;zoomAt(G.z*d1/(d0||1),(n.x+o.x)/2,(n.y+o.y)/2)}
 else{if(!gest.mv&&Math.hypot(n.x-gest.x,n.y-gest.y)<9)return;gest.mv=1;if(G.c.mode=='lantern'&&!gest.multi){const s=B*G.z;G.lan.x=Math.max(0,Math.min(1000,G.lan.x+(n.x-p.x)*1.35/s));G.lan.y=Math.max(0,Math.min(1400,G.lan.y+(n.y-p.y)*1.35/s))}else{G.px+=n.x-p.x;G.py+=n.y-p.y;clamp()}G.need=1}pts.set(e.pointerId,n)};
cv.onpointerup=cv.onpointercancel=e=>{const had=pts.delete(e.pointerId);if(!had||!G||!gest)return;if(!pts.size){if(e.type=='pointerup'&&!gest.mv&&!gest.multi)tap(gest.x,gest.y);gest=null}};
cv.addEventListener('wheel',e=>{if(!G)return;e.preventDefault();const p=loc(e);zoomAt(G.z*Math.exp(-e.deltaY*.003),p.x,p.y)},{passive:false});

/* ---------- living scenery: weather, lantern flicker, passing things ---------- */
const WX={ // [count, colour(s), speed x, speed y, size, shape, glow]
 dust:[34,['#ffe9bd'],6,-5,2.6,'dot',1],petals:[34,['#f2b8b0','#e88f86'],36,46,8,'petal'],leaves:[26,['#c8391f','#c98a2b','#8a5a2b'],60,58,9,'petal'],steam:[16,['#ffffff'],8,-42,46,'puff'],fireflies:[26,['#d8ff6a'],16,-10,4.5,'fly',1],embers:[44,['#ffb347','#ff6a3a'],14,-74,3.6,'dot',1],fog:[9,['#dfe6f0'],22,0,230,'puff'],rain:[90,['#cfe2f2'],-70,1050,34,'rain'],storm:[110,['#cfe2f2'],-190,1150,38,'rain'],bubbles:[26,['#cdeef0'],6,-58,9,'ring'],rocks:[16,['#6b5d4c','#8a7a68'],10,430,11,'rock'],crows:[14,['#c7a24c'],70,24,7,'petal'],lanterns:[13,['#ffb347'],9,-26,13,'lamp',1],confetti:[46,['#c8391f','#f0e2c4','#3f8f86','#ffc04a'],20,74,8,'rock'],snow:[70,['#ffffff'],-16,58,4.4,'dot'],sparks:[40,['#fff0a0','#ffb347'],70,150,4,'spark',1],spores:[36,['#c6f24e','#8fe0c8'],10,-22,4.5,'fly',1],rise:[30,['#8f86b8','#c6f24e'],6,-120,10,'rock']};
function weather(w){const d=WX[w];if(!d||reduce)return[];return Array.from({length:d[0]},()=>({x:Math.random()*1000,y:Math.random()*1400,k:Math.random(),p:Math.random()*6.3,c:d[1][Math.random()*d[1].length|0]}))}
function ambient(v,dt,now){const d=WX[G.job.w],lit=PHASES[phase].lit,T=now/1000;
 if(lit||['reactor','hive','organ','engine'].includes(G.job.layout)){cx.globalCompositeOperation='lighter';G.glow.slice(0,5).forEach(([x,y,r],i)=>{const f=.10+.05*Math.sin(T*3.1+i*2)+.03*Math.sin(T*11+i*5),q=cx.createRadialGradient(v.x+x*v.s,v.y+y*v.s,2,v.x+x*v.s,v.y+y*v.s,r*.8*v.s);q.addColorStop(0,`rgba(255,180,90,${f*Math.max(lit,.6)})`);q.addColorStop(1,'rgba(255,150,60,0)');cx.fillStyle=q;cx.fillRect(v.x+(x-r)*v.s,v.y+(y-r)*v.s,2*r*v.s,2*r*v.s)});cx.globalCompositeOperation='source-over'}
 if(d&&!reduce)for(const p of G.wx){const sp=.6+p.k*.8;p.x+=(d[2]*sp+Math.sin(T+p.p)*8)*dt;p.y+=d[3]*sp*dt;const m=d[5]=='puff'?240:50;if(p.y>1400+m)p.y=-m;if(p.y<-m)p.y=1400+m;if(p.x>1000+m)p.x=-m;if(p.x<-m)p.x=1000+m;
  const x=v.x+p.x*v.s,y=v.y+p.y*v.s,z=d[4]*(.6+p.k*.8)*v.s*1.25;if(x<-90||y<-90||x>VW+90||y>VH+90)continue;cx.fillStyle=cx.strokeStyle=p.c;const s=d[5];
  if(s=='dot'||s=='fly'){const a=s=='fly'?.35+.65*Math.abs(Math.sin(T*1.6+p.p)):.75;if(d[6]){cx.globalAlpha=a*.25;cx.beginPath();cx.arc(x,y,z*3,0,7);cx.fill()}cx.globalAlpha=a;cx.beginPath();cx.arc(x,y,z,0,7);cx.fill()}
  else if(s=='petal'){cx.globalAlpha=.9;cx.save();cx.translate(x,y);cx.rotate(T*(.6+p.k)+p.p);cx.scale(1,.35+.6*Math.abs(Math.sin(T*1.7+p.p)));cx.beginPath();cx.ellipse(0,0,z,z*.55,0,0,7);cx.fill();cx.restore()}
  else if(s=='puff'){const q=cx.createRadialGradient(x,y,1,x,y,z*1.4);cx.globalAlpha=.13;q.addColorStop(0,p.c);q.addColorStop(1,'rgba(255,255,255,0)');cx.fillStyle=q;cx.fillRect(x-z*1.4,y-z*1.4,z*2.8,z*2.8)}
  else if(s=='rain'){cx.globalAlpha=.34;cx.lineWidth=1.3;cx.beginPath();cx.moveTo(x,y);cx.lineTo(x-d[2]/d[3]*z,y-z);cx.stroke()}
  else if(s=='ring'){cx.globalAlpha=.6;cx.lineWidth=1.6;cx.beginPath();cx.arc(x,y,z,0,7);cx.stroke();cx.beginPath();cx.arc(x-z*.3,y-z*.3,z*.2,0,7);cx.fill()}
  else if(s=='rock'){cx.globalAlpha=.85;cx.save();cx.translate(x,y);cx.rotate(T*(1+p.k*2)+p.p);cx.fillRect(-z*.7,-z*.45,z*1.4,z*.9);cx.restore()}
  else if(s=='lamp'){cx.globalAlpha=.18;cx.beginPath();cx.arc(x,y,z*2.2,0,7);cx.fill();cx.globalAlpha=.95;cx.fillRect(x-z*.6,y-z*.8,z*1.2,z*1.6);cx.fillStyle='#fff0c0';cx.fillRect(x-z*.3,y+z*.1,z*.6,z*.5)}
  else if(s=='spark'){cx.globalAlpha=.4+.6*Math.random();cx.lineWidth=2;cx.beginPath();cx.moveTo(x,y);cx.lineTo(x-z*2*sp,y-z*3*sp);cx.stroke()}}
 cx.globalAlpha=1;if(G.job.w=='storm'&&!reduce){G.bolt=(G.bolt??3)-dt;if(G.bolt<.14){cx.fillStyle=`rgba(225,235,255,${.28*(G.bolt>0?1:0)})`;cx.fillRect(0,0,VW,VH);if(G.bolt<0)G.bolt=6+Math.random()*7}}
 // something crosses the sky now and then
 if(!reduce){const c=T%19/7;if(c<1){const x=v.x+(-80+1160*c)*v.s,y=v.y+(150+Math.sin(c*9)*26)*v.s,w=22*v.s*1.4,fl=Math.sin(T*13)*w*.7,bot=G.c.chap>=3;cx.fillStyle=cx.strokeStyle='#14131f';cx.lineWidth=2.4;if(bot){cx.beginPath();cx.ellipse(x,y,w*.8,w*.45,0,0,7);cx.fill();cx.fillRect(x-w*1.3,y-w*.6,w*2.6,2.5);cx.fillStyle='#c6f24e';cx.beginPath();cx.arc(x+w*.3,y,w*.17,0,7);cx.fill()}else{cx.beginPath();cx.moveTo(x-w,y-fl);cx.quadraticCurveTo(x-w*.4,y-w*.2,x,y);cx.quadraticCurveTo(x+w*.4,y-w*.2,x+w,y-fl);cx.stroke()}}}}
function doors(title,sub){const s=$('#stage'),d=document.createElement('div');d.className='doors';d.innerHTML=`<i></i><i></i><p><b>${esc(title)}</b>${esc(sub)}</p>`;s.append(d);setTimeout(()=>d.classList.add('open'),reduce?500:900);setTimeout(()=>d.remove(),reduce?700:1900)}

/* ---------- end of a level ---------- */
function end(win,why){if(G.over)return;G.over=1;G.need=1;ambOff();win?sfx.win():sfx.lose();const g=G,c=g.c,j=g.job,secs=g.t,n=g.finds.length,T=S.tot,d=day();
 let b=0;if(win){b=1;if(g.miss<=3)b|=2;if(c.par?secs<=c.par:g.limit-g.t>=c.left)b|=4}
 S.n++;T.runs++;if(win)T.wins++;T.found+=n;T.miss+=g.miss;T.time+=secs;T.hints+=g.used;T.score+=g.score;T.combo=Math.max(T.combo,g.best);
 const m=S.modes[c.mode]=S.modes[c.mode]||{r:0,w:0,n:0,t:0};m.r++;if(win)m.w++;m.n+=n;
 for(const [i,t,q] of g.finds){m.t+=t;const id=ITEMS[i][0],x=S.items[id]=S.items[id]||[0,0,0];x[0]++;x[1]=+(x[1]+t).toFixed(1);if(!x[2]||t<x[2])x[2]=+t.toFixed(1);S.reg[q][0]++;S.reg[q][1]+=t;if(t>.3&&(!T.fast||t<T.fast))T.fast=+t.toFixed(1)}
 S.days[d]=(S.days[d]||0)+n;if(n)S.log.push([Date.now(),c.mode,j.key??-1,win?1:0,+(g.finds.reduce((a,f)=>a+f[1],0)/n).toFixed(1),n,g.miss]);S.log=S.log.slice(-120);
 let first=false;if(j.key!=null&&win){const o=S.lv[j.key];first=!o;S.lv[j.key]={b:(o?.b||0)|b,s:Math.max(o?.s||0,g.score),t:o?.t?Math.min(o.t,secs):secs}}
 if(j.daily&&win){const o=S.daily[d]||0;S.daily[d]=Math.max(o,g.score)}
 save();setTimeout(()=>{if(G!=g)return;g.run=0;result(win,why,b,first,secs)},win?900:300)}
function result(win,why,b,first,secs){const g=G,c=g.c,j=g.job,L=j.key!=null?CHAPTERS[j.key/8|0].levels[j.key%8]:0,acc=g.finds.length+g.miss?Math.round(100*g.finds.length/(g.finds.length+g.miss)):0;
 const boss=c.mode=='final'&&j.key!=null;
 sheet(`<div class="hd">${mask(c.mode=='final'&&!win?CHAPTERS[c.chap].id:j.key!=null&&j.key%8>CHAPTERS[c.chap].turn?CHAPTERS[c.chap].friend:'tomo')}<div><h2>${win?(boss?'The hour is yours':'Cleared'):esc(why)}</h2><p>${esc(j.title)}</p></div></div>${win&&L&&L[2]?`<p>${esc(L[2])}</p>`:win?'':`<p>${g.left.length} left to find. The room rearranges itself every time, so look with fresh eyes.</p>`}
 ${win?`<ul class="goals">${goals(c).map((t,i)=>`<li class="${b>>i&1?'on':''}"><span class="seal ${b>>i&1?'on':''}"></span>${t}</li>`).join('')}</ul>`:''}
 <div class="kv"><div><b>${fmt(secs)}</b><span>Time</span></div><div><b>${acc}%</b><span>Accuracy</span></div><div><b>${g.best}</b><span>Best run</span></div><div><b>${g.score}</b><span>Score</span></div></div>
 ${win&&first?`<p class="rule">${sp('templebell')}<span><b>Bell fragment ${Object.keys(S.lv).length} of 40</b>${boss?`The ${CHAPTERS[j.key/8|0].hour} has been returned.`:'It hums a little louder.'}</span></p>`:''}
 <div class="acts">${win&&j.key!=null?`<button class="btn wide" data-a="next">Continue</button>`:`<button class="btn wide" data-a="again">${win?'Play again':'Try again'}</button>`}${win&&j.key!=null?'<button class="btn alt" data-a="again">Play again</button>':''}<button class="btn alt" data-a="quit"${win&&j.key!=null?'':' style="grid-column:1/-1"'}>${j.key!=null?'Back to the map':'Done'}</button></div>`)}

/* ---------- overlays ---------- */
const over=$('#over');function close(){over.innerHTML='';over.onclick=null}
let job=null;
function sheet(h){over.innerHTML=`<div class="sheet" role="dialog" aria-modal="true">${h}</div>`;(over.querySelector('.btn:not(.alt)')||over.querySelector('.btn'))?.focus({preventScroll:true});
 over.onclick=e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(e.target==over&&!G)return close();if(!a)return;
  if(a=='resume'){close();G.run=1;prev=performance.now()}
  else if(a=='again'){const j=G.job;G=null;start({...j,seed:j.daily?j.seed:Math.random()*1e9|0})}
  else if(a=='quit')leave();else if(a=='close')close();else if(a=='go')start(job);
  else if(a=='next'){const k=G.job.key;leave();if(k%8==7){const c=k/8|0,C=CHAPTERS[c],L=[{l:C.map[0],k:C.map[1],m:C.id,t:`The ${C.hour} returns`,x:C.outro}];if(c==4)story([...L,...ENDING],()=>{tab='stats';show('stats')});else story(L,()=>openChapter(c+1))}else{const c=k/8|0,C=CHAPTERS[c];if(k%8==C.turn&&!S.seen['m'+c]){S.seen['m'+c]=1;save();story(C.mid,()=>brief(k+1))}else brief(k+1)}}}}
function leave(){ambOff();G=null;close();$('#play').hidden=true;$('#app').hidden=false;setPhase();show(tab)}
function story(P,then){let i=0;ambOn(P[0].l=='gate'||P[0].l=='terrace'?'fog':'spores');const fin=()=>{hush();ambOff();close();then()};const draw=()=>{const p=P[i],o=paint(p.l,p.k,i*2+1,phase,1);over.innerHTML=`<div class="story" role="dialog" aria-modal="true"><img alt="" src="${svgURL(o.svg)}"><div class="tx">${p.m?`<div class="who">${mask(p.m)}</div>`:''}<h2>${esc(p.t)}</h2><p>${esc(p.x)}</p><button class="say" id="say" ${TTS?'':'hidden'}>Read aloud</button><div class="acts">${i<P.length-1?'<button class="btn alt" id="sk">Skip</button>':''}<button class="btn" id="nx">${i<P.length-1?'Next':'Go on'}</button></div></div></div>`;
  over.onclick=null;$('#nx').onclick=()=>{hush();sfx.hit(i%5);if(++i<P.length)draw();else fin()};const s=$('#sk');if(s)s.onclick=fin;
  $('#say').onclick=()=>{if(speaking){hush();S.voice=0}else{S.voice=1;narrate(p)}save()};if(S.voice)narrate(p)};draw()}
// Title card: the first tap also unlocks sound and voice, which phones only allow after a touch
function title(then){const o=paint('gate','spire',3,phase,1);over.innerHTML=`<div class="story title" role="dialog" aria-modal="true"><img alt="" src="${svgURL(o.svg)}"><div class="tx"><h2>The stolen hours</h2><p>Five hours were taken from the night. One small tea servant is going to find them.</p><div class="acts"><button class="btn wide" id="voiced" ${TTS?'':'hidden'}>Begin, and read it to me</button><button class="btn wide alt" id="plain">Begin and read it myself</button></div></div></div>`;over.onclick=null;const go=v=>{S.voice=v;ctx();sfx.win();story(PROLOGUE,then)};$('#voiced').onclick=()=>go(1);$('#plain').onclick=()=>go(0)}
const beginning=()=>title(()=>{S.intro=1;save();if(!S.lv[0])brief(0)});
function openChapter(c){const C=CHAPTERS[c],go=()=>{S.seen[c]=1;save();brief(c*8)};story([{l:C.levels[1][3],k:C.levels[1][4],t:C.name,x:C.intro},{l:C.levels[7][3],k:C.levels[7][4],m:C.id,t:C.keeper,x:`Keeper of the ${C.hour}. Seven doors stand between you.`}],go)}
function brief(k){const c=k/8|0,l=k%8,C=CHAPTERS[c],L=C.levels[l];if(!S.seen[c]&&l==0)return openChapter(c);const cfg=config(L[5],Math.min(1,(c*7+l*1.4)/38),c),M=MODES[L[5]],o=S.lv[k];
 job={c:cfg,layout:L[3],land:L[4],w:L[6],v:k,seed:Math.random()*1e9|0,title:L[0],key:k};
 sheet(`<img class="scene" alt="" src="${svgURL(paint(L[3],L[4],k,phase).svg)}"><div class="hd">${mask(l==7?C.id:l>=C.turn?C.friend:'tomo')}<div><p>Chapter ${c+1}, level ${l+1}</p><h2>${esc(L[0])}</h2></div></div><p>${esc(L[1])}</p><div class="rule">${sp(M.i)}<span><b>${M.n}</b>${M.d}</span></div><ul class="goals">${goals(cfg).map((t,i)=>`<li class="${o&&o.b>>i&1?'on':''}"><span class="seal ${o&&o.b>>i&1?'on':''}"></span>${t}</li>`).join('')}</ul>${o?`<p class="s">Best score ${o.s}, best time ${fmt(o.t)}</p>`:''}<div class="acts"><button class="btn alt" data-a="close">Not yet</button><button class="btn" data-a="go">Begin</button></div>`)}
$('#gear').onclick=settings;
// Progress as one line of text, to carry between the Claude version and the home-screen app
const packSave=()=>'HOURS1.'+btoa(JSON.stringify(S));
function readSave(t){try{t=t.replace(/\s+/g,'');if(!t.startsWith('HOURS1.'))return null;const o=JSON.parse(atob(t.slice(7)));if(o.v!==1||typeof o.n!='number'||!o.lv||!o.tot||!Array.isArray(o.log)||!Array.isArray(o.reg))return null;
 const ok=x=>x===null||typeof x=='number'||typeof x=='boolean'||(typeof x=='string'?/^[\w:-]*$/.test(x):Array.isArray(x)?x.every(ok):typeof x=='object'&&Object.entries(x).every(([k,v])=>/^[\w:-]*$/.test(k)&&ok(v)));return ok(o)?o:null}catch(e){return null}}
function moveSheet(){sheet(`<h2>Move progress</h2><p>Copy your progress here, then paste it on this same page in the other version.</p><button class="btn" id="cp">Copy my progress</button><label for="pv">Paste progress from the other version</label><textarea id="pv" rows="3" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea><p class="s" id="pm">Loading it replaces the progress in this version.</p><button class="btn alt" id="ld">Load pasted progress</button><div class="acts"><button class="btn alt wide" data-a="close">Close</button></div>`);
 $('#cp').onclick=async e=>{const t=packSave(),b=e.target;try{await navigator.clipboard.writeText(t);b.textContent='Copied'}catch(q){$('#pv').value=t;$('#pv').select();$('#pm').textContent='Copy the selected text above.'}};
 $('#ld').onclick=()=>{const o=readSave($('#pv').value);if(!o){$('#pm').textContent='That is not a progress code. Copy it again in the other version, then paste all of it here.';return}S={...fresh(),...o,era:Math.max(S.era,o.era||0)+1};save();close();setPhase();show('map')}}
function settings(){sheet(`<h2>Settings</h2><div class="sw">Sound effects<button id="snd">${S.snd?'On':'Off'}</button></div><div class="sw">Background sounds<button id="amb">${S.amb?'On':'Off'}</button></div>${TTS?`<div class="sw">Story voice<button id="vox">${S.voice?'On':'Off'}</button></div>`:''}<div><p>Sky</p><div class="chips three" style="margin-top:8px">${[['auto','My clock'],['dawn','Dawn'],['day','Day'],['dusk','Dusk'],['night','Night']].map(([k,n])=>`<button data-sky="${k}" aria-pressed="${S.sky==k}">${n}</button>`).join('')}</div></div><button class="btn alt" id="replay">Watch the intro again</button><button class="btn alt" id="move">Move progress to another version</button><claude-share></claude-share><button class="btn alt" id="wipe">Start over from the beginning</button><p class="s" id="wn" hidden>This erases your levels, seals, relics and records${window.STANDALONE?'':' on every device'}, then plays the intro. It can't be undone.</p><p class="s" style="font-size:14px">Some of the art is adapted from Microsoft Fluent Emoji (MIT licence).</p><div class="acts"><button class="btn" data-a="close">Done</button></div>`);
 $('#snd').onclick=e=>{S.snd=S.snd?0:1;save();e.target.textContent=S.snd?'On':'Off';if(S.snd)sfx.hit(3)};over.querySelectorAll('[data-sky]').forEach(b=>b.onclick=()=>{S.sky=b.dataset.sky;save();setPhase();show(tab);settings()});
 $('#amb').onclick=e=>{S.amb=S.amb?0:1;save();e.target.textContent=S.amb?'On':'Off'};if($('#vox'))$('#vox').onclick=e=>{S.voice=S.voice?0:1;save();e.target.textContent=S.voice?'On':'Off'};$('#replay').onclick=()=>title(()=>{});$('#move').onclick=moveSheet;let arm=0;$('#wipe').onclick=e=>{if(!arm){arm=1;e.target.textContent='Yes, erase everything and start over';$('#wn').hidden=false;return}S={...fresh(),era:S.era+1,snd:S.snd,amb:S.amb,sky:S.sky};save();close();setPhase();show('map');beginning()}}

/* ---------- screens ---------- */
let tab='map';const TABS=[['map','Journey','torii'],['dojo','Practice','bow-and-arrow'],['album','Relics','codex'],['stats','Records','abacus']];
function ringSVG(){const n=Object.keys(S.lv).length;let s='';for(let i=0;i<40;i++){const a=(i*9-90)*Math.PI/180,c=Math.cos(a),d=Math.sin(a),r=i%8==7?21:22.500;s+=`<path d="M${27+c*r} ${27+d*r}L${27+c*26} ${27+d*26}" stroke="${done(i)?'#ffc04a':'#ffffff40'}" stroke-width="${i%8==7?4:2.600}"/>`}return `<svg viewBox="0 0 54 54">${s}<path d="M17 38q0-22 10-24 10 2 10 24z" fill="${n==40?'#ffc04a':'#3f8f86'}" stroke="#1c1b26" stroke-width="2"/><path d="M18 30h18M27 14v24" stroke="#1c1b26" stroke-width="1.500"/></svg>`}
$('#bellBtn').onclick=()=>{tab='map';show('map')};
function show(t){tab=t;$('#ring').innerHTML=ringSVG();const n=Object.keys(S.lv).length;$('#topSub').textContent=`${n} of 40 bell fragments, ${totSeals()} of 120 seals`;
 $('#tabs').innerHTML=TABS.map(([k,l,i])=>`<button data-t="${k}" ${k==t?'aria-current="page"':''}>${sp(i)}${l}</button>`).join('');$('#tabs').querySelectorAll('button').forEach(b=>b.onclick=()=>show(b.dataset.t));
 const v=$('#view');v.scrollTop=0;({map:mapView,dojo:dojoView,album:albumView,stats:statsView})[t](v)}
const PT=[[22,33],[52,38],[80,45],[60,54],[27,58],[20,70],[48,76],[78,87]];
function mapView(v){const cur=nextLv();v.innerHTML=CHAPTERS.map((C,c)=>{const lock=c*8>cur,o=paint(C.map[0],C.map[1],c*2+1,phase,1);let d='';PT.forEach(([x,y],i)=>{if(!i)d=`M${x} ${y}`;else{const [a,b]=PT[i-1];d+=`Q${(a+x)/2+(i%2?5:-5)} ${(b+y)/2+(i%2?-3:3)} ${x} ${y}`}});
 return `<section class="chap ${lock?'lock':''}"><img alt="" src="${svgURL(o.svg)}"><svg class="path" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${d}" fill="none" stroke="#1c1b26" stroke-width="11" vector-effect="non-scaling-stroke" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#f0e2c4" stroke-width="5" stroke-dasharray="2 13" vector-effect="non-scaling-stroke" stroke-linecap="round"/></svg><div class="plate"><b lang="ja">${C.kanji}</b><h2>${C.name}</h2><p>Chapter ${c+1}. ${lock?'Free the hour before it to enter.':C.hour}</p>${lock||!done(c*8)?'':`<button class="log" data-log="${c}">Story so far</button>`}</div>${PT.map(([x,y],l)=>{const k=c*8+l,D=done(k),sh=k>cur;return `<button class="node ${D?'done':k==cur?'cur':sh?'shut':''} ${l==7?'boss':''}" style="left:${x}%;top:${y}%" data-k="${k}" ${sh?'disabled':''} aria-label="Level ${l+1}, ${esc(C.levels[l][0])}${D?', cleared':sh?', locked':''}">${l==7?mask(C.id):l+1}${k==cur?`<span class="tomo">${mask('tomo')}</span>`:''}${D?`<i>${[0,1,2].map(i=>`<span class="seal ${S.lv[k].b>>i&1?'on':''}"></span>`).join('')}</i>`:''}</button>`}).join('')}</section>`}).join('');
 v.querySelectorAll('[data-log]').forEach(b=>b.onclick=()=>log(+b.dataset.log));v.querySelectorAll('.node').forEach(b=>b.onclick=()=>brief(+b.dataset.k));const q=v.querySelector('.cur');if(q){const go=()=>{const s=q.closest('section'),t=s.offsetTop+q.offsetTop-v.clientHeight*.6;v.scrollTop=q.dataset.k%8<3?s.offsetTop:t};requestAnimationFrame(go);v.querySelectorAll('img').forEach(i=>i.onload=go)}}
function log(c){const C=CHAPTERS[c];let h=`<p>${esc(C.intro)}</p>`;C.levels.forEach((L,l)=>{if(!done(c*8+l))return;h+=`<h3>${esc(L[0])}</h3><p>${esc(L[1])}${L[2]?' '+esc(L[2]):''}</p>`;if(l==C.turn)h+=C.mid.map(p=>`<h3>${esc(p.t)}</h3><p>${esc(p.x)}</p>`).join('')});if(done(c*8+7))h+=`<p>${esc(C.outro)}</p>`;sheet(`<div class="hd">${mask(C.friend)}<div><h2>${esc(C.name)}</h2><p>With ${esc(C.friendName)}</p></div></div>${h}<div class="acts"><button class="btn wide" data-a="close">Close</button></div>`)}
let dj={m:'list',d:0,c:0};
function dailyJob(){const d=day();let h=0;for(const c of d)h=(h*31+c.charCodeAt(0))|0;const R=rng(h),L=Object.keys(LAYOUT),K=Object.keys(LAND),m=['list','shape','clock','count','riddle','rush','lantern'][R()*7|0],c=R()*5|0;return{c:config(m,.5,c),layout:L[R()*L.length|0],land:K[R()*K.length|0],w:Object.keys(WX)[R()*Object.keys(WX).length|0],v:R()*30|0,seed:h,title:'Today\'s watch',daily:1}}
function streak(){let n=0,d=new Date;if(!S.daily[day(d)])d.setDate(d.getDate()-1);while(S.daily[day(d)]){n++;d.setDate(d.getDate()-1)}return n}
function dojoView(v){const J=dailyJob(),best=S.daily[day()],o=paint(J.layout,J.land,J.v,phase),st=streak(),max=Math.min(4,nextLv()/8|0);
 v.innerHTML=`<div class="page"><section class="card daily"><img alt="" src="${svgURL(o.svg)}"><div><h3>Today's watch</h3><p>${MODES[J.c.mode].n}. ${MODES[J.c.mode].d}</p><p class="s">${best?`Best today ${best}. `:''}${st?`${st} day${st>1?'s':''} in a row.`:'Clear it each day to build a streak.'}</p><button class="btn" id="dgo">${best?'Improve your score':'Start today\'s watch'}</button></div></section>
 <section class="card"><h3>Free practice</h3><p class="s">Any search, any room, a new arrangement every time. It counts in your records but not in the story.</p><div class="chips three" id="dm">${Object.entries(MODES).filter(e=>e[0]!='final').map(([k,m])=>`<button data-v="${k}" aria-pressed="${dj.m==k}">${sp(m.i)}${m.n}</button>`).join('')}</div><p>Place</p><div class="chips three" id="dc">${CHAPTERS.map((C,i)=>`<button data-v="${i}" aria-pressed="${dj.c==i}" ${i>max?'disabled':''}>${C.name}</button>`).join('')}</div><p>Difficulty</p><div class="chips three" id="dd">${['Gentle','Steady','Cruel'].map((n,i)=>`<button data-v="${i}" aria-pressed="${dj.d==i}">${n}</button>`).join('')}</div><button class="btn" id="fgo">Practise</button></section></div>`;
 $('#dgo').onclick=()=>start(J);for(const [id,k] of[['#dm','m'],['#dc','c'],['#dd','d']])$(id).querySelectorAll('button').forEach(b=>b.onclick=()=>{dj[k]=k=='m'?b.dataset.v:+b.dataset.v;$(id).querySelectorAll('button').forEach(q=>q.setAttribute('aria-pressed',q==b))});
 $('#fgo').onclick=()=>{const L=CHAPTERS[dj.c].levels[Math.random()*8|0];start({c:config(dj.m,[.1,.5,1][dj.d],dj.c),layout:L[3],land:L[4],w:L[6],v:(dj.c*8+Math.random()*8|0),seed:Math.random()*1e9|0,title:`Practice in ${CHAPTERS[dj.c].name.toLowerCase()}`})}}
function albumView(v){const n=ITEMS.filter(i=>S.items[i[0]]).length;v.innerHTML=`<div class="page"><div><h2>Relics</h2><p class="s">${n} of ${ITEMS.length} found. Tap an outline to read its riddle.</p></div><div class="album">${ITEMS.map((x,i)=>`<button data-i="${i}" class="${S.items[x[0]]?'':'un'}" aria-label="${S.items[x[0]]?esc(x[1]):'Not found yet'}">${sp(i,S.items[x[0]]?'':'sil')}</button>`).join('')}</div></div>`;
 v.querySelector('.album').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i,x=ITEMS[i],q=S.items[x[0]];sheet(`<div class="hd">${sp(i,q?'':'sil')}<div><h2>${q?esc(x[1]):'Not found yet'}</h2><p>${esc(x[2])}</p></div></div>${q?`<div class="kv" style="grid-template-columns:repeat(3,1fr)"><div><b>${q[0]}</b><span>Times found</span></div><div><b>${(q[1]/q[0]).toFixed(1)}s</b><span>Average</span></div><div><b>${q[2]}s</b><span>Fastest</span></div></div>`:''}<div class="acts"><button class="btn" data-a="close">Close</button></div>`)}}
function statsView(v){const T=S.tot;if(!T.runs){v.innerHTML=`<div class="page"><div><h2>Records</h2><p>Nothing here yet. Clear one level and this page starts filling: your speed, your accuracy, the parts of a scene your eyes skip, and the things that hide from you best.</p></div>${sp('telescope').replace('class="sp','style="" class="sp')}<button class="btn" id="go1">Play the next level</button></div>`;v.querySelector('.sp').style.cssText+=';width:200px;height:200px;margin:auto';$('#go1').onclick=()=>brief(Math.min(39,nextLv()));return}
 const acc=Math.round(100*T.found/(T.found+T.miss||1)),timed=Object.values(S.modes).reduce((a,m)=>a+m.t,0),avg=timed/(T.found||1),R=S.reg.map(r=>r[0]?r[1]/r[0]:0),mx=Math.max(...R),mn=Math.min(...R.filter(Boolean));
 const worst=R.indexOf(mx),pos=['left','middle','right'][worst%3],ht=['top','upper half','lower half','bottom'][worst/3|0];
 const it=ITEMS.map((x,i)=>[i,S.items[x[0]]]).filter(x=>x[1]).map(([i,q])=>[i,q[1]/q[0]]).sort((a,b)=>b[1]-a[1]),k=Math.min(5,Math.floor(it.length/2)),li=a=>`<ul>${a.map(([i,t])=>`<li>${sp(i)}<span>${esc(ITEMS[i][1])}<br>${t.toFixed(1)}s</span></li>`).join('')}</ul>`;
 const ms=Object.entries(MODES).filter(([m])=>S.modes[m]&&S.modes[m].n),mm=Math.max(...ms.map(([m])=>S.modes[m].t/S.modes[m].n));
 const wk=[],d=new Date;d.setDate(d.getDate()-7*14+1+(6-(d.getDay()+6)%7));for(let i=0;i<98;i++){wk.push(day(d));d.setDate(d.getDate()+1)}const dm=Math.max(1,...wk.map(w=>S.days[w]||0)),now=day();
 v.innerHTML=`<div class="page"><h2>Records</h2><section class="card big"><div><b>${T.found}</b><span>objects found</span></div><div><b>${avg.toFixed(1)}s</b><span>average per find</span></div><div><b>${acc}%</b><span>of taps were right</span></div><div><b>${T.fast||'–'}s</b><span>fastest find</span></div><div><b>${T.combo}</b><span>longest quick run</span></div><div><b>${T.time>=3600?(T.time/3600).toFixed(1)+'h':Math.max(1,Math.round(T.time/60))+'m'}</b><span>spent looking</span></div></section>
 <section class="card"><h3>Seconds per find, last ${Math.min(30,S.log.length)} games</h3><svg class="line" id="ln" role="img" aria-label="Seconds per find over recent games"></svg><p id="tip">Lower is faster. Tap the line for a game.</p></section>
 <section class="card"><h3>Where your eyes are slow</h3><p>You take longest at the ${ht}, ${pos}: ${mx.toFixed(1)} seconds against ${mn.toFixed(1)} in your quickest spot.</p><div class="heat"><img alt="" src="${svgURL(paint('shed','pagoda',0,'day').svg)}"><div>${R.map((r,i)=>`<button style="background:color-mix(in srgb,var(--acc) ${r?Math.round(12+68*(r-mn)/(mx-mn||1)):0}%,transparent)" aria-label="${r?r.toFixed(1)+' seconds, '+S.reg[i][0]+' finds':'no finds yet'}">${r?r.toFixed(1):'–'}</button>`).join('')}</div></div></section>
 <section class="card"><h3>By kind of search</h3><p class="s">Average seconds per find, and games won</p>${ms.map(([m,M])=>{const q=S.modes[m],a=q.t/q.n;return `<div class="row"><span>${M.n}</span><i><span style="width:${100*a/mm}%"></span></i><em>${a.toFixed(1)}s, ${Math.round(100*q.w/q.r)}%</em></div>`}).join('')}</section>
 ${k?`<section class="card"><div class="duo"><div><h3>Hides from you</h3>${li(it.slice(0,k))}</div><div><h3>You spot at once</h3>${li(it.slice(-k).reverse())}</div></div></section>`:''}
 <section class="card"><h3>Last 14 weeks</h3><div class="cal">${wk.map(w=>`<button ${w>now?'style="visibility:hidden"':S.days[w]?`style="background:color-mix(in srgb,var(--acc) ${Math.round(30+70*S.days[w]/dm)}%,var(--bg))"`:''} data-d="${w}" aria-label="${w}: ${S.days[w]||0} found"></button>`).join('')}</div><p class="s" id="ctip">${Object.keys(S.days).length} day${Object.keys(S.days).length>1?'s':''} played. Darker means more found.</p></section>
 <section class="card"><h3>Seals by chapter</h3>${CHAPTERS.map((C,c)=>{let n=0;for(let l=0;l<8;l++)n+=seals(S.lv[c*8+l]?.b||0);return `<div class="row"><span>${C.hour.replace('Hour of the ','')}</span><i><span style="width:${n/24*100}%"></span></i><em>${n} of 24</em></div>`}).join('')}</section></div>`;
 v.querySelector('.cal').onclick=e=>{const w=e.target.dataset.d;if(w)$('#ctip').textContent=`${new Date(w+'T12:00').toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short'})}: ${S.days[w]||0} found`};line()}
function line(){const el=$('#ln'),L=S.log.slice(-30);if(!el||!L.length)return;const W=el.clientWidth||300,H=150,mx=Math.max(...L.map(l=>l[4]),4)*1.1,X=i=>L.length<2?W/2:36+i*(W-50)/(L.length-1),Y=y=>H-22-(H-36)*y/mx,P=L.map((l,i)=>[X(i),Y(l[4])]);
 const draw=k=>{el.innerHTML=[0,mx/2,mx].map(y=>`<path d="M34 ${Y(y)}H${W}" stroke="var(--soft)" opacity=".25"/><text x="0" y="${Y(y)+4}">${y.toFixed(0)}s</text>`).join('')+`<path d="M${P.map(p=>p.join(' ')).join('L')}" fill="none" stroke="var(--acc)" stroke-width="2.500" stroke-linejoin="round"/>`+P.map((p,i)=>i==k||i==P.length-1?`<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="var(--acc)" stroke="var(--panel)" stroke-width="2"/>`:'').join('')+(k!=null?`<path d="M${P[k][0]} 8V${H-22}" stroke="var(--ink)" opacity=".5"/>`:'')};draw();
 el.onpointerdown=el.onpointermove=e=>{const x=e.clientX-el.getBoundingClientRect().left;let k=0;P.forEach((p,i)=>{if(Math.abs(p[0]-x)<Math.abs(P[k][0]-x))k=i});draw(k);const l=L[k];$('#tip').textContent=`${new Date(l[0]).toLocaleDateString(undefined,{day:'numeric',month:'short'})}, ${MODES[l[1]].n}: ${l[4]}s per find, ${l[5]} found, ${l[6]} wrong taps`}}

/* ---------- boot ---------- */
loadSheets.then(()=>{show('map');if(!S.intro)beginning()}).catch(()=>{$('#view').innerHTML='<p class="load">The artwork did not load. Check your connection and reopen the game.</p>'});
