// Builds the home-screen app into dist/ from game/: own icon, full screen, offline, no Claude services.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const R=path.join(__dirname,'..'),G=R+'/game/',O=R+'/dist/';
fs.rmSync(O,{recursive:true,force:true});fs.mkdirSync(O);
 for(const f of fs.readdirSync(G))fs.copyFileSync(G+f,O+f);for(const f of['standalone.js','standalone.css'])fs.copyFileSync(__dirname+'/'+f,O+f);
 const F=[['Grenze Gotisch','grenze-gotisch',[600,800]],['Zen Kaku Gothic New','zen-kaku-gothic-new',[400,500,700,900]]];let css='';
 for(const [n,p,w] of F)for(const x of w){const f=`${p}-latin-${x}-normal.woff2`;fs.copyFileSync(`${R}/node_modules/@fontsource/${p}/files/${f}`,O+f);css+=`@font-face{font-family:'${n}';font-weight:${x};font-display:swap;src:url(${f}) format('woff2')}\n`}fs.writeFileSync(O+'fonts.css',css);
 let h=fs.readFileSync(G+'index.html','utf8');const rep=(a,b)=>{if(!h.match(a))throw Error('index.html changed: '+a);h=h.replace(a,b)};
 rep(/<meta name="claude:search"[^>]*>\n/,'<meta name="description" content="A story-driven hidden object game.">\n<meta name="robots" content="noindex">\n');
 rep('content="width=device-width,initial-scale=1"','content="width=device-width,initial-scale=1,viewport-fit=cover"');
 rep(/<link rel="preconnect"[^>]*>\n/,'');rep(/<link rel="stylesheet" href="https:[^>]*>/,'<link rel="stylesheet" href="fonts.css">');
 rep('<link rel="stylesheet" href="style.css">',`<link rel="stylesheet" href="style.css"><link rel="stylesheet" href="standalone.css">
<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Stolen Hours"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="theme-color" content="#12121c">`);
 rep('<script src="items.js">','<script src="standalone.js"></script><script src="items.js">');fs.writeFileSync(O+'index.html',h);
 fs.writeFileSync(O+'manifest.webmanifest',JSON.stringify({name:'The stolen hours',short_name:'Stolen Hours',id:'./',start_url:'./',scope:'./',display:'standalone',orientation:'portrait',background_color:'#12121c',theme_color:'#12121c',icons:[{src:'icon-192.png',sizes:'192x192',type:'image/png'},{src:'icon-512.png',sizes:'512x512',type:'image/png'},{src:'icon-maskable.png',sizes:'512x512',type:'image/png',purpose:'maskable'}]},null,1));
 for(const f of fs.readdirSync(__dirname+'/icons'))fs.copyFileSync(__dirname+'/icons/'+f,O+f);
 const files=fs.readdirSync(O).sort(),hash=crypto.createHash('sha256');files.forEach(f=>hash.update(f).update(fs.readFileSync(O+f)));
 fs.writeFileSync(O+'sw.js',`// Offline copy of the whole game. The name changes with every build, so updates replace it.
const C='stolen-hours-${hash.digest('hex').slice(0,12)}',F=${JSON.stringify(['./',...files])};
addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('stolen-hours-')&&n!=C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{if(e.request.method!='GET'||new URL(e.request.url).origin!=location.origin)return;e.respondWith(caches.open(C).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
`);fs.writeFileSync(O+'.nojekyll','');console.log(files.length+' files, '+(files.reduce((a,f)=>a+fs.statSync(O+f).size,0)/1e6).toFixed(1)+' MB');
