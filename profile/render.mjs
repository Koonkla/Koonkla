import fs from "node:fs";
const cfg=JSON.parse(fs.readFileSync(new URL("config.json",import.meta.url),"utf8").replace(/^\uFEFF/,""));
let data=null;try{data=JSON.parse(fs.readFileSync(new URL("data.json",import.meta.url),"utf8"));}catch{}
const dir=new URL("cards/",import.meta.url);fs.mkdirSync(dir,{recursive:true});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));
const rect=(x,y,w,h,fill,r=4,more="")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${more}/>`;
let p;
const tx=(x,y,s,z=20,color=p.text,weight=400,more="")=>`<text x="${x}" y="${y}" font-size="${z}" fill="${color}" font-weight="${weight}" ${more}>${esc(s)}</text>`;
const block=(x,y,size,fill,i)=>rect(x,y,size,size,fill,3,`class="pixel" style="--i:${i%45}"`);
const colors=(dark)=>dark?{bg:"#101714",line:"#263c31",text:"#eaf5ed",dim:"#92a99a",panel:"#18251e",empty:"#202e25",accent:cfg.accent,pal:["#202e25","#28543a","#2e7949","#36a95f",cfg.accent]}:{bg:"#f3faf5",line:"#cbded1",text:"#173323",dim:"#587365",panel:"#e7f1e9",empty:"#dcebe0",accent:"#168447",pal:["#dcebe0","#b5e0c0","#75c891","#32a55f","#168447"]};
const font={
 K:["10001","10010","10100","11000","10100","10010","10001"],
 O:["01110","10001","10001","10001","10001","10001","01110"],
 N:["10001","11001","10101","10011","10001","10001","10001"],
 L:["10000","10000","10000","10000","10000","10000","11111"],
 A:["01110","10001","10001","11111","10001","10001","10001"],
 B:["11110","10001","10001","11110","10001","10001","11110"],
 I:["11111","00100","00100","00100","00100","00100","11111"],
 R:["11110","10001","10001","11110","10100","10010","10001"]
};
const title=(label,tag)=>tx(32,39,label,23,p.text,700)+tx(1260,39,tag,15,p.dim,500,'text-anchor="end"');
const wrap=(w,h,s)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img"><style>text{font-family:ui-monospace,Consolas,monospace}.pixel{animation:build 12s ease infinite;animation-delay:calc(var(--i)*18ms);transform-box:fill-box;transform-origin:center}@keyframes build{0%,100%{opacity:.2;transform:scale(.7)}12%,88%{opacity:1;transform:scale(1)}95%{opacity:.2}}@media(prefers-reduced-motion:reduce){.pixel{animation:none}}</style>${rect(1,1,w-2,h-2,p.bg,16,`stroke="${p.line}" stroke-width="2"`)}${s}</svg>`;
function header(){let s=tx(32,38,"// ENGINEERING JOURNAL",16,p.dim,600)+tx(1248,38,"PROFILE / 01",16,p.dim,600,'text-anchor="end"');
for(let y=0;y<15;y++)for(let x=0;x<15;x++){const dx=x-7,dy=y-7;const shape=Math.abs(dx)+Math.abs(dy)<10 && ((Math.abs(dx)<2)||(dy===dx)||(dy===-dx));s+=block(34+x*19,68+y*19,15,shape?p.pal[2+(x+y)%3]:p.empty,x+y*2)}
const name=cfg.displayName.toUpperCase().slice(0,8);const scale=16;for(let n=0;n<name.length;n++){let f=font[name[n]];for(let y=0;y<7;y++)for(let x=0;x<5;x++)s+=block(365+n*6*scale+x*scale,85+y*scale,13,f?.[y]?.[x]==="1"?p.accent:p.empty,n*5+x+y);}
s+=tx(365,240,cfg.headline,27,p.text,700)+tx(365,278,cfg.subtitle,20,p.dim)+tx(365,323,"@"+cfg.username,21,p.accent,700);return wrap(1280,378,s)}
function about(){let s=title("01 / About","git log --graph");cfg.about.forEach(([tag,text],i)=>{const y=85+i*59;s+=rect(43,y-12,2,59,p.line,0)+block(36,y-16,16,p.accent,i*6)+tx(72,y,tag,16,p.accent,700)+tx(155,y,text,24,p.text,500)});return wrap(1280,255,s)}
function stack(){let s=title("02 / Toolkit","01–"+cfg.stack.length);cfg.stack.forEach((v,i)=>{let x=32+(i%6)*204,y=68+Math.floor(i/6)*95;s+=rect(x,y,190,75,p.panel,8)+block(x+17,y+19,14,p.accent,i)+tx(x+17,y+54,v,19,p.text,600)});return wrap(1280,277,s)}
function stats(){let s=tx(30,41,"03 / GitHub",23,p.text,700)+tx(600,41,data?"PUBLIC DATA":"AWAITING DATA",14,p.dim,500,'text-anchor="end"');const items=[["Commits",data?.commits],["PRs",data?.prs],["Issues",data?.issues],["Repos",data?.repos],["Stars*",data?.stars]];items.forEach(([v,n],i)=>{const x=36+i*115;let h=n==null?0:Math.min(8,Math.max(n===0?0:1,Math.round(Math.log10(n+1)*2.5)));for(let j=0;j<8;j++)s+=block(x,235-j*18,15,j<h?p.pal[3+j%2]:p.empty,i+j);s+=tx(x,267,n??"—",22,p.text,700)+tx(x,294,v,16,p.dim)});s+=tx(30,325,"*Stars across fetched public repositories",12,p.dim);return wrap(630,350,s)}
function langs(){let s=tx(30,41,"04 / Languages",23,p.text,700);let arr=data?.languages??[];let total=arr.reduce((a,b)=>a+b[1],0);let cells=[];if(total)arr.forEach(([name,amount],i)=>{let n=Math.round(100*amount/total);for(let j=0;j<n;j++)cells.push(i)});for(let i=0;i<100;i++)s+=block(30+(i%10)*25,65+Math.floor(i/10)*25,20,cells[i]==null?p.empty:p.pal[1+(cells[i]%4)],i);arr.slice(0,6).forEach(([n,a],i)=>{s+=block(307,76+i*38,13,p.pal[1+i%4],i)+tx(334,88+i*38,n,16,p.text)+tx(600,88+i*38,Math.round(a/total*100)+"%",16,p.dim,400,'text-anchor="end"')});if(!total)s+=tx(307,100,"Awaiting public data",17,p.dim);return wrap(630,350,s)}
function activity(){let s=title("05 / Contribution grid",data?"LAST 365 DAYS":"AWAITING DATA");let days=data?.days??[];for(let i=0;i<371;i++){const d=days[i];s+=block(32+Math.floor(i/7)*22,78+(i%7)*22,17,d?p.pal[Math.min(4,d.count?Math.ceil(Math.log2(d.count+1)):0)]:p.empty,i)}s+=tx(32,262,data?String(data.total)+" contributions":"Connect GitHub Actions to load contribution activity.",19,p.dim,600);return wrap(1280,290,s)}
function projects(){let s=title("06 / Selected projects","BUILD LOG");cfg.projects.forEach((v,i)=>{const x=32+(i%2)*615,y=68+Math.floor(i/2)*122;s+=rect(x,y,595,108,p.panel,9)+tx(x+18,y+26,v.type,13,p.accent,700)+tx(x+18,y+57,v.name,23,p.text,700)+tx(x+18,y+88,v.description,16,p.dim)});return wrap(1280,323,s)}
function footer(){let s=tx(32,40,"git push origin main",20,p.text,700)+tx(1248,40,"Everything up-to-date",18,p.accent,700,'text-anchor="end"');for(let i=0;i<48;i++)s+=block(32+i*25,65,17,p.pal[2+i%3],i);return wrap(1280,112,s)}
const cards={header,about,stack,stats,langs,activity,projects,footer};
for(const mode of ["dark","light"]){p=colors(mode==="dark");for(const [name,render] of Object.entries(cards))fs.writeFileSync(new URL(name+"-"+mode+".svg",dir),render());}
const picture=(n,w)=>`<picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/${n}-dark.svg"><img src="profile/cards/${n}-light.svg" alt="${n}" width="${w}"></picture>`;
const readme=`# ${cfg.username}\n<div align="center">\n\n${["header","about","stack"].map(n=>picture(n,"100%")).join("\n\n")}\n\n${picture("stats","49%")} ${picture("langs","49%")}\n\n${["activity","projects","footer"].map(n=>picture(n,"100%")).join("\n\n")}\n\n</div>\n`;
fs.writeFileSync(new URL("../README.md",import.meta.url),readme);
const inline=(name,mode)=>fs.readFileSync(new URL(name+"-"+mode+".svg",dir),"utf8");
const preview=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Koonkla Profile Preview</title><style>body{margin:0;background:#080d0b;color:#edf5ef;font:14px system-ui}header{position:sticky;top:0;z-index:10;background:#111b16;padding:13px 20px;display:flex;justify-content:space-between;align-items:center}button{background:#274735;border:1px solid #477257;color:white;padding:8px 15px;border-radius:6px;cursor:pointer}main{max-width:896px;margin:22px auto;padding:0 12px;display:grid;gap:9px}svg{display:block;width:100%;height:auto}.pair{display:grid;grid-template-columns:1fr 1fr;gap:9px}.light{display:none}body.lightmode{background:#e8f3eb;color:#163322}.lightmode .light{display:grid}.lightmode .dark{display:none}</style><header><strong>GitHub Profile · Koonkla</strong><button onclick="document.body.classList.toggle('lightmode')">Toggle light / dark</button></header>${["dark","light"].map(m=>`<main class="${m}">${["header","about","stack"].map(n=>inline(n,m)).join("")}<div class="pair">${inline("stats",m)}${inline("langs",m)}</div>${["activity","projects","footer"].map(n=>inline(n,m)).join("")}</main>`).join("")}</html>`;
fs.writeFileSync(new URL("../preview.html",import.meta.url),preview);
