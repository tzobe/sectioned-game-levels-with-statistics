// Draws app/icons/*.png from icon.svg. Only needed after changing the icon.
const fs=require('fs'),{chromium}=require('playwright'),svg=fs.readFileSync(__dirname+'/icon.svg','utf8');
(async()=>{fs.mkdirSync(__dirname+'/icons',{recursive:true});const b=await chromium.launch();
 for(const [f,s,box] of[['apple-touch-icon.png',180,'0 0 1024 1024'],['icon-192.png',192,'0 0 1024 1024'],['icon-512.png',512,'0 0 1024 1024'],['icon-maskable.png',512,'-98 -98 1220 1220']]){const p=await b.newPage({viewport:{width:s,height:s}});await p.setContent('<body style="margin:0">'+svg.replace('viewBox="0 0 1024 1024" width="1024" height="1024"',`viewBox="${box}" width="${s}" height="${s}" style="display:block"`));await p.screenshot({path:__dirname+'/icons/'+f});await p.close()}
 await b.close()})();
