const fs=require('fs'),{chromium}=require('playwright');
const j=JSON.parse(fs.readFileSync(require.resolve('@iconify-json/fluent-emoji/icons.json')));
const PAL={K:'#1c1b26',I:'#24406b',B:'#a9c3c1',P:'#f0e2c4',S:'#d9b67a',O:'#c98a2b',V:'#c8391f',R:'#7c1f1d',M:'#4f6b45',T:'#3f8f86',N:'#6b4327',G:'#6d7480',A:'#c6f24e'};
const cus=require('./custom.js').split('\n').map(l=>{const p=l.split('|');const[id,n,c,r,s]=p;let g=p.slice(5).join('|').replace(/ L /g,' fill="none" ').replace(/<(\w+) n /g,'<$1 stroke="none" ').replace(/stroke="none" (fill="none" )?stroke="#/g,'$1stroke="#').replace(/f=(\w)/g,(m,k)=>`fill="${PAL[k]}"`);
 return{id,n,c,r,s:+s,svg:`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="-6 -6 112 112"><g stroke="#1c1b26" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${g}</g></svg>`,own:1}});
const ic=i=>`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="512" height="512" viewBox="-1.5 -1.5 35 35">${j.icons[i].body}</svg>`;
const fl=fs.readFileSync(__dirname+'/items.txt','utf8').trim().split('\n').map(l=>{const[id,n,c,r,s]=l.split('|');if(!j.icons[id]){console.log('MISSING',id);return}return{id,n,c,r,s:+(s||1),svg:ic(id)}}).filter(Boolean);
const list=[...cus,...fl];const C=224,N=5; // keep sheets small (1120px): iPhones shrink very large images in memory
(async()=>{const b=await chromium.launch();// one page per sheet, in parallel
const parts=[];for(let i=0;i<list.length;i+=N*N)parts.push(list.slice(i,i+N*N));
const done=await Promise.all(parts.map(async part=>{const p=await b.newPage();p.on('console',m=>console.log(m.text()));
await p.setContent('<body></body>');
return p.evaluate(async({L,C,N,PAL})=>{
 const lin=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4;
 const lab=(r,g,b)=>{r=lin(r);g=lin(g);b=lin(b);const l=Math.cbrt(.4122*r+.5363*g+.0815*b),m=Math.cbrt(.2119*r+.6807*g+.1074*b),s=Math.cbrt(.0883*r+.2817*g+.63*b);return[.2105*l+.7936*m-.0041*s,1.978*l-2.4286*m+.4506*s,.0259*l+.7828*m-.8087*s]};
 const pal=Object.entries(PAL).filter(e=>e[0]!='A').map(([k,h])=>{const c=[1,3,5].map(i=>parseInt(h.substr(i,2),16));return[...c,...lab(...c)]});
 const sheets=[],meta=[];const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
 for(let i=0;i<L.length;i++){const im=new Image;im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(L[i].svg);await im.decode();
  const S=512,t=mk(S,S),x=t.getContext('2d',{willReadFrequently:true});if(!L[i].own)x.filter='blur(2.2px)';x.drawImage(im,0,0,S,S);x.filter='none';
  const D=x.getImageData(0,0,S,S),d=D.data;
  if(!L[i].own){const cache=new Map,ix=new Uint8Array(S*S);
   for(let q=0;q<S*S;q++){const o=q*4;if(d[o+3]<110){ix[q]=255;continue}const k=(d[o]>>3)<<10|(d[o+1]>>3)<<5|d[o+2]>>3;let v=cache.get(k);if(v===undefined){let c=lab(d[o],d[o+1],d[o+2]);let bd=9;pal.forEach((p,n)=>{const e=(c[0]-p[3])**2*1.1+((c[1]-p[4])**2+(c[2]-p[5])**2)*2.2;if(e<bd){bd=e;v=n}});cache.set(k,v)}ix[q]=v}
   // majority filter to get clean flat shapes
   for(let pass=0;pass<2;pass++){const src=ix.slice();const cnt=new Uint8Array(256);for(let y=5;y<S-5;y++)for(let q=5;q<S-5;q++){const o=y*S+q;if(src[o]==255)continue;cnt.fill(0);let bv=src[o],bc=0;for(let a=-5;a<=5;a+=2)for(let e=-5;e<=5;e+=2){const v=src[o+a*S+e];if(v==255)continue;if(++cnt[v]>bc){bc=cnt[v];bv=v}}ix[o]=bv}}
   for(let q=0;q<S*S;q++){const o=q*4,v=ix[q];if(v==255){d[o+3]=0;continue}d[o]=pal[v][0];d[o+1]=pal[v][1];d[o+2]=pal[v][2];d[o+3]=255}
   // thin ink lines between colour areas of clearly different lightness
   const E=new Uint8Array(S*S);for(let y=2;y<S-2;y++)for(let q=2;q<S-2;q++){const o=y*S+q;if(ix[o]==255)continue;for(const k of[2,2*S]){const v=ix[o+k];if(v!=255&&v!=ix[o]&&Math.abs(pal[v][3]-pal[ix[o]][3])>.17)E[o]=1}}
   for(let q=0;q<S*S;q++)if(E[q]){const o=q*4;d[o]=28;d[o+1]=27;d[o+2]=38}
   x.putImageData(D,0,0)}
  // ink outline
  const o=mk(S,S),ox=o.getContext('2d',{willReadFrequently:true});const w0=L[i].own?3:7;for(let a=0;a<24;a++)ox.drawImage(t,Math.cos(a*Math.PI/12)*w0,Math.sin(a*Math.PI/12)*w0);ox.globalCompositeOperation='source-in';ox.fillStyle='#1c1b26';ox.fillRect(0,0,S,S);ox.globalCompositeOperation='source-over';ox.drawImage(t,0,0);
  // woodblock shading: hatched shadow lower right, worn light edge upper left, a few nicks
  const layer=(dx,dy,fn)=>{const m=mk(S,S),q=m.getContext('2d');fn(q);q.globalCompositeOperation='destination-in';q.drawImage(t,0,0);q.globalCompositeOperation='destination-out';q.drawImage(t,dx,dy);return m};
  const lines=(q,gap,w,c)=>{q.strokeStyle=c;q.lineWidth=w;q.beginPath();for(let a=-S;a<S*2;a+=gap){q.moveTo(a,0);q.lineTo(a-S*.7,S)}q.stroke()};
  ox.drawImage(layer(-62,-44,q=>lines(q,15,4.5,'#1c1b26b0')),0,0);ox.drawImage(layer(-26,-20,q=>{q.fillStyle='#1c1b2655';q.fillRect(0,0,S,S)}),0,0);
  ox.drawImage(layer(13,13,q=>{q.fillStyle='#fff3d880';q.fillRect(0,0,S,S)}),0,0);
  {const m=mk(S,S),q=m.getContext('2d');let sd=i*97+13;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;q.strokeStyle='#1c1b2690';q.lineWidth=3.5;q.lineCap='round';for(let n=0;n<26;n++){const X=rnd()*S,Y=rnd()*S,l=8+rnd()*26,g=rnd()*3;q.beginPath();q.moveTo(X,Y);q.lineTo(X+l*Math.cos(g),Y+l*Math.sin(g));q.stroke()}q.fillStyle='#fff3d870';for(let n=0;n<60;n++){q.beginPath();q.arc(rnd()*S,rnd()*S,1.5+rnd()*3.5,0,7);q.fill()}q.globalCompositeOperation='destination-in';q.drawImage(t,0,0);ox.drawImage(m,0,0)}
  const e2=ox.getImageData(0,0,S,S).data;let a=S,bb=S,c=0,e=0;for(let y=0;y<S;y++)for(let q=0;q<S;q++)if(e2[(y*S+q)*4+3]>60){a=Math.min(a,q);c=Math.max(c,q);bb=Math.min(bb,y);e=Math.max(e,y)}
  const w=c-a+1,h=e-bb+1,k=(C-6)/Math.max(w,h),W=w*k,H=h*k,s=Math.floor(i/(N*N)),n=i%(N*N);
  if(!sheets[s])sheets[s]=mk(C*N,C*N);const sx=sheets[s].getContext('2d');sx.imageSmoothingQuality='high';sx.drawImage(o,a,bb,w,h,(n%N)*C+(C-W)/2,Math.floor(n/N)*C+(C-H)/2,W,H);
  let bits='',hx='';for(let y=0;y<24;y++)for(let q=0;q<24;q++){const X=Math.min(S-1,Math.floor(a+(q+.5)*w/24)),Y=Math.min(S-1,Math.floor(bb+(y+.5)*h/24));bits+=e2[(Y*S+X)*4+3]>90?1:0}
  for(let z=0;z<576;z+=4)hx+=parseInt(bits.substr(z,4),2).toString(16);meta.push([Math.round(W),Math.round(H),hx])}
 return{meta,sheets:sheets.map(s=>s.toDataURL('image/webp',.9))}},{L:part,C,N,PAL})}));
const res={meta:done.flatMap(d=>d.meta),sheets:done.flatMap(d=>d.sheets)};
const out=__dirname+'/../game/';
res.sheets.forEach((s,i)=>{const f=Buffer.from(s.split(',')[1],'base64');fs.writeFileSync(out+`art-${i}.webp`,f);console.log(i,f.length)});
fs.writeFileSync(out+'items.js','// Objects: [id, name, riddle, chapters, scale, width, height, 24x24 hit mask as hex]. Same order as the sprite sheets (5 x 5 cells of 224px).\nconst ITEMS=[\n'+list.map((i,k)=>JSON.stringify([i.id,i.n,i.c,i.r,i.s,...res.meta[k]])).join(',\n')+'\n];\n');
const ids=list.map(i=>i.id);console.log(list.length,'dups',ids.filter((x,i)=>ids.indexOf(x)!=i));for(const r of '12345')console.log(r,list.filter(i=>i.r.includes(r)).length);
await b.close()})();
