import fs from 'fs';
function load(path){ const src=fs.readFileSync(path,'utf8');
  const f=new Function('self','setInterval','performance', src+'\n;return {nr,ur,fr,getH:()=>H,setH:(x)=>{H=x}, $e, dt};');
  return f({postMessage(){}},()=>0,{now:()=>Date.now()}); }
const mode=process.argv[2];
if(mode==='regress'){ const A=load('src/worker.min.js'), B=load('out/worker.js'); const out=[];
  for(const [name,E] of [['old',A],['new',B]]){ const s=E.nr(12345,'associate','y1980'); for(let i=0;i<756;i++) E.ur(s);
    out.push([name,s.day,+s.macro.marketLevel.toFixed(4),s.macro.fedFunds,+s.macro.tenYear.toFixed(4),s.companies.length,+s.companies.reduce((a,c)=>a+c.revenue,0).toFixed(2),s.news.length,+s.holders[0].cash.toFixed(3)].join(' ')); }
  console.log(out.join('\n')); console.log('same:', out[0].slice(4)===out[1].slice(4)); }
else if(mode==='yr'){ const E=load('out/worker.js'); for(const y of process.argv.slice(3)){ const s=E.nr(7,'associate','y'+y); const t0=Date.now(); const p0=E.fr(s); let bad=null; while(s.day<(2027-(+y))*252+260&&!s.gameOver){ E.ur(s); if(s.day%1260===0){ const m=JSON.stringify(E.fr(s)).match(/NaN|Infinity|undefined/); if(m){ bad=m[0]+'@'+s.day; break; } } } const v=E.fr(s); console.log(y,'start',p0.date,'nw0',Math.round(p0.player.netWorth),'| end',v.date,'idx',s.macro.marketLevel.toFixed(1),'cos',s.companies.filter(c=>c.listed).length,'bad',bad,'over',s.gameOver,'news0',s.news[0]&&s.news[0].text.slice(0,60),((Date.now()-t0)/1000).toFixed(0)+'s'); } }
else { const E=load('out/worker.js'); const s=E.nr(+(process.argv[3]||7),'associate','y1871'); const t0=Date.now();
  const snap=()=>{ const L=s.companies.filter(c=>c.listed), rev=L.map(c=>c.revenue).sort((a,b)=>a-b), cap=L.map(c=>c.price*c.shares).sort((a,b)=>a-b); const v=E.fr(s);
    const bad=JSON.stringify(v).match(/NaN|Infinity|undefined/); const sec={}; for(const c of L) sec[c.sector]=(sec[c.sector]||0)+1;
    return `${E.$e(s.day).toISOString().slice(0,10)} idx ${s.macro.marketLevel.toFixed(2)} ff ${s.macro.fedFunds} 10y ${s.macro.tenYear.toFixed(2)} spr ${s.macro.creditSpread.toFixed(1)} ${s.macro.regime.slice(0,4)} oil ${s.macro.commodities.oil.toFixed(2)} listed ${L.length}/${s.companies.length} medRev ${rev[rev.length>>1]?.toFixed(2)} maxCap ${cap[cap.length-1]?.toFixed(0)} medCap ${cap[cap.length>>1]?.toFixed(1)} nw ${v.player.netWorth.toFixed(2)} tax ${v.era.taxRate} ${bad?'BAD '+bad[0]:''} rr ${sec.MID||0} sft ${sec.SFT||0}`; };
  console.log(snap()); console.log('names:', s.companies.slice(0,400).filter((c,i)=>i%13===0).map(c=>c.name+' ['+c.sector+']').slice(0,14).join('; '));
  console.log('sectors:', E.fr(s).macro.sectorPerf.map(x=>x.name).join(' | '));
  const yrs=[1873,1879,1893,1907,1914,1921,1929,1932,1946,1965,1980,2000,2026]; let k=0;
  while(s.day<(2027-1871)*252+300 && !s.gameOver){ E.ur(s); if(k<yrs.length && E.dt(s.day)>=yrs[k] && s.day%252===180){ console.log(snap()); k++; } }
  console.log('end', snap(), 'histDone', s.hist?.done, 'secs', ((Date.now()-t0)/1000).toFixed(0));
  console.log('sectors end:', E.fr(s).macro.sectorPerf.map(x=>x.name).slice(0,6).join(' | '));
  console.log('news sample:', s.news.filter(n=>/Money |Short rates|Panic|Black/.test(n.text)).slice(0,4).map(n=>n.date+' '+n.text.slice(0,70)).join(' // ')); }
