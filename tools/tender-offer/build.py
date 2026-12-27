# Rebuilds Tender Offer's single file with a start in 1871. The original TypeScript is not in this workspace, so this patches the built bundle:
# src/index.orig.html (artifact 4a408c52, version 1797064420-d4e0) -> out/index.html.   Run: python3 -I build_data.py && python3 -I build.py
import json, re
src=open('/home/claude/to/src/index.orig.html').read()
i=src.find('<script type="module">')+len('<script type="module">'); j=src.rfind('</script>'); js=src[i:j]
m=re.search(r'const __WORKER_SRC__\s*=\s*',js); a=m.end(); w,end=json.JSONDecoder().raw_decode(js[a:]); ui=js[a+end:]
P=json.load(open('/home/claude/to/out/pre1980.json')); TB=P['tables']
def W(x,y,n=1):
    global w
    assert w.count(x)==n,(w.count(x),x[:70]); w=w.replace(x,y)
def U(x,y,n=1):
    global ui
    assert ui.count(x)==n,(ui.count(x),x[:70]); ui=ui.replace(x,y)
# ---- tables: 1,440 months in front of each (1860-01 to 1979-12; the stand-alone game still offers 1871 and 1980, the host game can start any year from 1860)
for k in ['rt','Nt','xo','$o','Mo','To','So','Fo','Co','Eo','so']:
    mm=re.search(r'([,; ])'+re.escape(k)+r'=\[',w); assert mm and len(re.findall(r'[,; ]'+re.escape(k)+r'=\[',w))==1,k
    w=w[:mm.end()]+','.join(TB[k])+','+w[mm.end():]
W('Io="','Io="'+TB['Io'])
EV=[("1860-11-06","Abraham Lincoln is elected president. Southern states talk of leaving the Union and Southern debts to Northern merchants stop being paid",-3),
("1861-04-12","Confederate guns open fire on Fort Sumter. The Civil War begins",-4),
("1861-12-30","New York banks stop paying out gold. The country is off specie",-2),
("1862-02-25","The Legal Tender Act: the Treasury will pay its bills in paper greenbacks",1),
("1863-07-04","Gettysburg is won and Vicksburg has surrendered. The Union holds the Mississippi",3),
("1864-07-11","Gold touches 285 in greenbacks as Early's raiders reach the edge of Washington",-3),
("1865-04-10","Lee has surrendered at Appomattox. The war is all but over",2),
("1865-04-15","President Lincoln dies of his wound. The exchanges close",-3),
("1866-05-11","Overend, Gurney & Company fails in London. British money is called home from New York",-3),
("1869-05-10","The golden spike is driven at Promontory: rails now run from the Atlantic to the Pacific",1),
("1869-09-24","Black Friday: the Gould and Fisk corner in gold breaks when the Treasury sells, and brokers fail by the dozen",-5),
("1873-09-18","Jay Cooke & Company, the banker to the Northern Pacific, shuts its doors. The Panic of 1873 begins",-5),
("1873-09-20","The New York Stock Exchange closes for ten days to stop the selling",0),
("1877-07-16","The Great Railroad Strike spreads from West Virginia across the country",-2),
("1879-01-02","Specie payments resume: a greenback is worth its face in gold again",1),
("1884-05-14","Grant & Ward and the Marine National Bank fail. The Panic of 1884",-4),
("1890-11-15","Barings nearly fails in London. New York sells what London must raise cash on",-3),
("1893-05-05","National Cordage collapses days after raising its dividend. The Panic of 1893",-6),
("1895-02-08","J. P. Morgan's syndicate sells gold bonds to refill the Treasury's reserve",2),
("1896-05-26","Charles Dow publishes the first Dow Jones Industrial Average: twelve stocks",0),
("1898-02-15","The battleship Maine blows up in Havana harbor",-2),
("1901-05-09","The Northern Pacific corner: shorts are squeezed to $1,000 a share and everything else is dumped to pay",-6),
("1901-09-06","President McKinley is shot in Buffalo",-3),
("1906-04-18","An earthquake and fire destroy much of San Francisco. Insurers sell securities to pay claims",-2),
("1907-03-14","The 'silent panic': the Dow loses more than 8% in a day",-8.3),
("1907-10-22","A run closes the Knickerbocker Trust. The Panic of 1907 is on",-3),
("1907-10-24","J. P. Morgan raises a money pool in minutes to keep the Stock Exchange open",2),
("1913-12-23","President Wilson signs the Federal Reserve Act. The country has a central bank again",0),
("1914-07-30","Europe mobilizes for war. Foreign holders dump American securities",-6.9),
("1914-07-31","The New York Stock Exchange shuts. It will stay closed for more than four months",0),
("1915-05-07","A German submarine sinks the Lusitania",-4.5),
("1917-02-01","Germany declares unrestricted submarine warfare",-7.2),
("1917-04-06","The United States declares war on Germany",0),
("1918-11-11","Armistice: the war in Europe is over",0),
("1920-09-16","A bomb goes off outside J. P. Morgan's offices on Wall Street",-1),
("1929-10-24","Black Thursday: a record 12.9 million shares trade before the bankers step in to steady prices",-2.1),
("1929-10-28","Black Monday: the Dow falls nearly 13% in a day",-12.8),
("1929-10-29","Black Tuesday: 16 million shares change hands and the Dow falls almost 12% more",-11.7),
("1929-10-30","A violent rally: the Dow jumps more than 12%",12.3),
("1929-11-06","The selling resumes: the Dow loses almost 10%",-9.9),
("1930-06-16","Congress finishes the Smoot-Hawley tariff. The market falls nearly 8%",-7.9),
("1931-10-06","Hoover's plan to shore up the banks sets off the biggest one-day rally on record",14.9),
("1932-07-08","The Dow closes at 41.22, down 89% from its 1929 peak",0),
("1933-03-06","Roosevelt declares a bank holiday. The exchanges are closed",0),
("1933-03-15","The banks and the exchange reopen: the Dow soars more than 15%",15.3),
("1933-04-19","The United States goes off the gold standard",6),
("1934-06-06","The Securities Exchange Act creates the SEC",0),
("1937-10-18","The recession of 1937 turns into a rout: the Dow drops almost 8%",-7.8),
("1939-09-05","War in Europe. Traders bet on war orders and the Dow jumps 7%",7.3),
("1940-05-14","Germany breaks through in France. The Dow falls almost 7%",-6.8),
("1941-12-08","The day after Pearl Harbor",-3.5),
("1945-08-15","Japan surrenders. The war is over",0),
("1946-09-03","The postwar boom stumbles: the Dow drops more than 5%",-5.6),
("1950-06-26","North Korea invades the South",-4.7),
("1955-09-26","President Eisenhower has had a heart attack. The Dow falls 6.5%",-6.5),
("1962-05-28","The Kennedy slide: the worst day since 1929",-5.7),
("1962-05-29","Buyers rush back in",4.7),
("1963-11-22","President Kennedy is shot in Dallas. The exchange closes early",-2.9),
("1963-11-26","Markets reopen after the funeral with a record rally",4.5),
("1970-05-27","After an 18-month slide, the Dow jumps 5% in a day",5.1),
("1971-08-16","Nixon closes the gold window and freezes wages and prices. Stocks surge",3.9),
("1973-10-17","Arab oil producers cut output and embargo the United States",0),
("1974-12-06","The Dow closes at 577.60, down 45% in under two years",0),
("1975-05-01","May Day: fixed brokerage commissions are abolished",0),
("1978-11-01","Carter's dollar rescue package",4.5),
("1979-10-08","Volcker's Saturday night special: the Fed will target the money supply and let rates go where they go",-1)]
W('at=[{d:"1980-01-21"','at=['+''.join('{d:%s,text:%s%s},'%(json.dumps(d),json.dumps(t),(',shock:%s'%s) if s else '') for d,t,s in EV)+'{d:"1980-01-21"')
# ---- engine: the tables now start in 1871; a game can start in 1871 or 1980
CT='e<1909?0:e<1916?.01:e<1917?.02:e<1918?.06:e<1919?.12:e<1922?.1:e<1925?.125:e<1926?.13:e<1928?.135:e<1929?.12:e<1930?.11:e<1932?.12:e<1936?.1375:e<1938?.15:e<1940?.19:e<1941?.24:e<1942?.31:e<1946?.4:e<1950?.38:e<1951?.42:e<1952?.5075:e<1964?.52:e<1965?.5:e<1968?.48:e<1970?.528:e<1971?.492:e<1979?.48:.46'
ERA='{IND:[[1900,"Iron Works & Machinery"]],AER:[[1915,"Carriages & Car Works"],[1946,"Aircraft & Motors"]],EP:[[1960,"Oil Producers"]],MID:[[1950,"Pipe Lines"]],UTL:[[1890,"Gas Light & Water"],[1935,"Electric Light & Traction"]],REI:[[1960,"Land & Building Trusts"]],PHM:[[1940,"Patent Medicines & Drugs"],[1980,"Pharmaceuticals"]],SFT:[[1900,"Telegraph & Telephone"],[1960,"Business Machines"],[1980,"Computers & Electronics"]],SVC:[[1930,"Express & Forwarding"]],STP:[[1930,"Packers, Sugar & Tobacco"]],RTL:[[1930,"Dry Goods & Mail Order"]]}'
ESUF='{MID:[[1950,["Pipe Line","Canal & Navigation","Gas Light","Express","Oil Transit","Natural Gas"]]],SFT:[[1900,["Telegraph","Telephone","Cable Co"]],[1960,["Business Machines","Instruments","Radio","Electric"]],[1980,["Computer","Data Systems","Electronics","Instruments"]]],AER:[[1915,["Car Works","Car & Foundry","Carriage Co","Wagon Works"]],[1946,["Aircraft","Motors","Aero"]]],REI:[[1960,["Land Co","Realty","Building Trust","Estates"]]],PHM:[[1940,["Drug Co","Chemical & Drug","Remedies","Laboratories"]],[1980,["Pharmaceuticals","Laboratories","Drug Co"]]],UTL:[[1890,["Gas Light","Water Works","Gas & Coke"]],[1935,["Electric Light","Traction","Power & Light","Gas & Electric"]]],SVC:[[1930,["Express","Forwarding Co","Warehouse Co","Trading Co"]]],RTL:[[1930,["Dry Goods","Mercantile","Mail Order","Stores"]]],STP:[[1930,["Packing","Sugar Refining","Tobacco","Flour Mills","Biscuit"]]],IND:[[1900,["Iron Works","Machine Works","Steel","Foundry"]]],EP:[[1960,["Oil","Petroleum","Oil & Refining"]]]}'
W('const Ne=1980,Bt=(2027-Ne)*252,',
  'const Ne=1860,UB0=__UB0__,HY={y1871:1871,y1980:1980},Bt=t=>(2027-(t.startYear??1980))*252,ML0=t=>t.startYear===1980?107.94:z(so,(t.startYear-Ne)*12),'
  'UB=t=>{const y=dt(t.day);return y>=1980?uo.base:y<1946?UB0:UB0+(uo.base-UB0)*(y-1946)/34},SK=t=>{if(!j(t))return 1;const y=dt(t.day);return y>=1980?1:Math.exp(Math.log(.15)*(1980-y)/109)},CT=e=>'+CT+',ERA='+ERA+',ESUF='+ESUF+','
  'SN=(t,e)=>{if(j(t)){const y=dt(t.day);for(const[a,n]of ERA[e]||[])if(y<a)return n}return G[e].name},R71={IND:18,AER:5,CHM:6,CU:10,AU:10,EP:6,MID:30,UTL:8,REI:6,PHM:5,SFT:5,SVC:8,STP:14,RTL:10},')
W('t.day>=Bt||','t.day>=Bt(t)||'); W('(Bt-t.day)/(3*252)','(Bt(t)-t.day)/(3*252)'); W('historyEnds:j(t)?Bt-t.day:0','historyEnds:j(t)?Bt(t)-t.day:0')
W('r=o==="y1980";en(r?Ne:2027)','r=!!HY[o];en(r?HY[o]:2027)'); W('startYear:r?Ne:2027','startYear:r?HY[o]:2027')
W('anchor:{oil:19,gold:230,copper:1550}','anchor:t.startYear===1980?{oil:19,gold:230,copper:1550}:{oil:z(So,e),gold:z(Fo,e),copper:z(Co,e)}')
W('Math.log(z(so,n)/z(so,0))-Math.log(o.marketLevel/107.94)','Math.log(z(so,n)/z(so,(t.startYear-Ne)*12))-Math.log(o.marketLevel/ML0(t))')
W('const u=r?107.94:6e3','const u=r?ML0(s):6e3')
# the growth drag was tuned on 1980-2026; the faster-growing economy before 1946 gets less of it, easing in to the modern value by 1980
W('a-=uo.base+uo.size*c','a-=UB(t)+uo.size*c')
W('return o<198107?.28:','return o<191301?0:o<191601?.07:o<191701?.15:o<191801?.67:o<191901?.77:o<192201?.73:o<193401?.125:o<193601?.177:o<193801?.225:o<194201?.15:o<195201?.25:o<195401?.26:o<196801?.25:o<196901?.269:o<197001?.275:o<197101?.322:o<197201?.343:o<197601?.365:o<197901?.39875:o<198107?.28:')
W('return(e<1987?.36:','return(e<1980?CT(e)*.78:e<1987?.36:')
W('return e<1990?Object.assign(o,{IND:1,','return e<1930?Object.assign(o,{MID:2.2,IND:1.2,CU:1,AU:.9,EP:1,STP:1,RTL:.8,UTL:e<1885?.4:1.1,SFT:.5,SVC:.8}):e<1960?Object.assign(o,{IND:1.3,AER:e<1915?.5:1.2,CHM:1.2,EP:1.2,UTL:1,SFT:.7,PHM:.9,RTL:1,STP:1}):e<1990?Object.assign(o,{IND:1,')
W('function fo(t,e){const o=wo(e);','function fo(t,e){if(j(t)){const y=dt(t.day);for(const[a,l]of ESUF[e]||[])if(y<a)return l}const o=wo(e);')
W('return{id:l.id,name:l.name,month:','return{id:l.id,name:SN(t,l.id),month:'); W('sector:G[a.sector].name','sector:SN(t,a.sector)')
W('q=(t,e)=>e*(t.priceLevel??1)','q=(t,e)=>e*(t.priceLevel??1)*SK(t)')
W('i=t.priceLevel??1,r=M(Math.exp(Math.log(2200*i)','i=(t.priceLevel??1)*SK(t),r=M(Math.exp(Math.log(2200*i)')
W('d=s.priceLevel??1,a=r?yo(et[e]*d)','d=(s.priceLevel??1)*SK(s),a=r?yo(et[e]*d)')
W('const b=r?Ri[m.id]:','const b=XHOSTED&&XN[m.id]?0:r?(s.startYear<1980?R71:Ri)[m.id]:')
mm=re.search(r'h\(s,"January 2, 1980\.[^"]*","macro"\)',w); assert mm
w=w.replace(mm.group(0),'h(s,s.startYear===1980?'+mm.group(0)[4:-9]+':"January 2, 1871. The railroads are pushing west on borrowed money, a dollar is a greenback that will not be redeemed in gold for eight more years, and there is no central bank: when money gets tight in New York it gets very tight. Amounts are in 1871 dollars","macro")')
W('y1980:{name:"1980: real history"','y1871:{name:"1871: real history",blurb:"Start on Jan 2, 1871 in the railroad boom. Panics, wars, the Crash and the Depression arrive on schedule, then everything from 1980 on.",macro:{},regime:"expansion",sentiment:1},y1980:{name:"1980: real history"')
W('Math.abs(T-y)>=.2&&h(t,T>y?`The Fed tightens: fed funds up to ${T.toFixed(2)}%`:`The Fed eases: fed funds down to ${T.toFixed(2)}%`,"macro")',
  '(Y=>Math.abs(T-y)>=(Y<1955?1:.2)&&h(t,Y<1914?(T>y?`Money tightens in New York: short rates up to ${T.toFixed(2)}%`:`Money eases in New York: short rates down to ${T.toFixed(2)}%`):Y<1955?(T>y?`Short rates rise to ${T.toFixed(2)}%`:`Short rates fall to ${T.toFixed(2)}%`):T>y?`The Fed tightens: fed funds up to ${T.toFixed(2)}%`:`The Fed eases: fed funds down to ${T.toFixed(2)}%`,"macro"))($e(t.day).getUTCFullYear())')
# ---- interface
K71=P['k71']*0.15
U('["y1980","1980: real history",','["y1871","1871: real history","Railroads, panics, the Crash, the Depression and two world wars, then everything from 1980 on. Real rates and crashes until 2027. Money in 1871 dollars. New, and still being tuned."],["y1980","1980: real history",')
U('d=o==="y1980"?+(a*.2296).toPrecision(2):a','d=o==="y1980"?+(a*.2296).toPrecision(2):o==="y1871"?+(a*%.5f).toPrecision(2):a'%K71)
U('${b.m.sector===o.id?"selected":""}>${o.name}</option>','${b.m.sector===o.id?"selected":""}>${(t.macro.sectorPerf.find(s=>s.id===o.id)||o).name}</option>')
U('follow the real monthly record from 1980 to 2026','follow the real monthly record from ${t.macro.startYear} to 2026')
# ---- any start year from 1871 on (scenario "yNNNN"), and a clock the host page can drive (Jetstream embeds this engine)
W('HY={y1871:1871,y1980:1980},','HY={y1871:1871,y1980:1980},HYF=o=>HY[o]||(/^y(18[6-9]\\d|19\\d\\d|20[0-2]\\d)$/.test(o)&&+o.slice(1)>=1860&&+o.slice(1)<=2026?+o.slice(1):0),')
W('r=!!HY[o];en(r?HY[o]:2027)','r=!!HYF(o);en(r?HYF(o):Y0||2027)'); W('startYear:r?HY[o]:2027','startYear:r?HYF(o):Y0||2027')
W(':"January 2, 1871. The railroads',':s.startYear!==1871?`January 2, ${s.startYear}. Trading opens. Rates, prices and the big market days follow the real record until 2027. Amounts are in ${s.startYear} dollars`:"January 2, 1871. The railroads')
W('case"new":H=nr(','case"new":Y0=e.y0||0,XHOSTED=e.cash0!=null?1:0,H=nr(')
W('case"speed":Yt=e.daysPerSec;break;','case"speed":Yt=e.daysPerSec;break;case"until":TG=e.day;break;case"vis":VS=!!e.on,VS&&Be();break;')
W('const vo=100;setInterval(()=>{if(!H||Yt<=0||H.gameOver)return;','let Y0=0,TG=-1,VS=!0,LV=0;const vo=100;setInterval(()=>{if(!H||H.gameOver)return;if(TG>=0){if(H.day>=TG)return;const e=performance.now();while(H.day<TG&&!H.gameOver&&performance.now()-e<45)ur(H);(VS||H.day-LV>=21||H.day>=TG)&&(LV=H.day,Be());H.day-ht>=21&&(ht=H.day,nt());return}if(Yt<=0)return;')
# ---- one wallet with the host game: the player's cash follows the host's running total (H.ext.sum), and the host's companies count in net worth (H.ext.items)
W('const d=e.cash-e.marginDebt+o-n+s+i+r;return{longValue:o,shortValue:n,privateValue:s,bondValue:i,optionValue:r,netWorth:d}','const X=e.id==="player"&&t.ext?t.ext.items.reduce((a,b)=>a+(+b.v||0),0):0,d=e.cash-e.marginDebt+o-n+s+i+r+X;return{longValue:o,shortValue:n,privateValue:s,bondValue:i,optionValue:r,extValue:X,netWorth:d}')
W('player:{cash:e.cash,marginDebt:e.marginDebt,netWorth:o.netWorth,','player:{cash:e.cash,marginDebt:e.marginDebt,ext:t.ext?t.ext.items:[],extSum:t.ext?t.ext.sum:0,extGen:t.ext?t.ext.gen||0:0,extValue:o.extValue||0,netWorth:o.netWorth,')
W('case"new":Y0=e.y0||0,XHOSTED=e.cash0!=null?1:0,H=nr(e.seed,e.difficulty,e.scenario??"today"),','case"new":Y0=e.y0||0,XHOSTED=e.cash0!=null?1:0,H=nr(e.seed,e.difficulty,e.scenario??"today"),e.cash0!=null&&(D(H).cash=Math.max(0,e.cash0),H.ext={sum:e.sum0||0,items:e.items||[],gen:e.gen||0},H.stats.startNetWorth=Math.max(.01,ve(H,D(H)).netWorth),H.nwHistory=[H.stats.startNetWorth]),')
W('case"until":TG=e.day;break;','case"until":TG=e.day;break;case"ext":if(H){const E=H.ext||(H.ext={sum:0,items:[]}),P=D(H);e.gen&&(E.gen=e.gen);if(e.set!=null)P.cash=Math.max(0,e.set),E.sum=e.sum||0;else if(e.sum!=null){const d=e.sum-E.sum;d&&x(P,d),E.sum=e.sum}e.items&&(E.items=e.items),e.rebase&&(H.stats.startNetWorth=Math.max(.01,ve(H,D(H)).netWorth),H.nwHistory=[H.stats.startNetWorth]),(VS||e.now)&&Be()}break;')
U('<h2>Net worth</h2><canvas class="chart" id="nwchart"></canvas>','${typeof TOEXT==="function"?TOEXT(t):""}<h2>Net worth</h2><canvas class="chart" id="nwchart"></canvas>')
# ---- sectors that the host game fills with its own companies (airlines, shipbuilders, shipping lines, airports), and companies fed by the host ("xk" = host key). Engine code in xfn.js
XSEC='{id:"AIR",name:"Airlines",margin:.14,growth:.05,cyclicality:1.6,multiple:6.5,leverage:3,ppe:.9,da:.07,wc:.02,vol:.022,beta:1.4,lboMaxLev:4.5,metric:"EV/EBITDA",payout:.1},{id:"SHB",name:"Shipbuilding",margin:.1,growth:.03,cyclicality:1.2,multiple:8,leverage:1.5,ppe:.5,da:.035,wc:.15,vol:.016,beta:1,lboMaxLev:4.5,metric:"EV/EBITDA",payout:.25},{id:"SHP",name:"Shipping",margin:.3,growth:.03,cyclicality:1.8,multiple:6,leverage:3,ppe:1.6,da:.05,wc:.03,vol:.024,beta:1.3,lboMaxLev:4,metric:"EV/EBITDA",payout:.3},{id:"APT",name:"Airports",margin:.5,growth:.04,cyclicality:.7,multiple:14,leverage:4,ppe:2.5,da:.04,wc:.02,vol:.01,beta:.7,lboMaxLev:7,metric:"EV/EBITDA",payout:.5},{id:"RRD",name:"Railroads",margin:.35,growth:.03,cyclicality:1.1,multiple:9,leverage:3,ppe:2.2,da:.04,wc:.02,vol:.014,beta:.9,lboMaxLev:5.5,metric:"EV/EBITDA",payout:.4},{id:"LOC",name:"Locomotive Builders",margin:.16,growth:.03,cyclicality:1.4,multiple:9,leverage:2,ppe:.7,da:.04,wc:.12,vol:.018,beta:1.1,lboMaxLev:4.5,metric:"EV/EBITDA",payout:.3},{id:"ENG",name:"Aero Engine Builders",margin:.18,growth:.04,cyclicality:1.3,multiple:11,leverage:2,ppe:.6,da:.04,wc:.14,vol:.018,beta:1.1,lboMaxLev:4.5,metric:"EV/EBITDA",payout:.3},{id:"MTL",name:"Metals & Mining",margin:.22,growth:.03,cyclicality:1.7,multiple:7,leverage:2,ppe:1.4,da:.05,wc:.08,vol:.022,beta:1.3,lboMaxLev:4,metric:"EV/EBITDA",payout:.3}'
XSEC+=',{id:"BNK",name:"Banks",margin:.3,growth:.04,cyclicality:1.4,multiple:9,leverage:1,ppe:.3,da:.02,wc:.02,vol:.018,beta:1.2,lboMaxLev:3,metric:"EV/EBITDA",payout:.4}'
W('payout:.35}],G=Object.fromEntries(ee.map(t=>[t.id,t]))','payout:.35},'+XSEC+'],XS={AIR:"IND",SHB:"IND",SHP:"MID",APT:"UTL",RRD:"MID",LOC:"IND",ENG:"IND",MTL:"CU",BNK:"SVC"},XN={EP:1,MID:1,CU:1,AU:1,UTL:1},G=Object.fromEntries(ee.map(t=>[t.id,t]))')
mm=re.search(r'\{id:"RTL",name:"Retail"[^\]]*?\}\],U=Object\.fromEntries\(Pt\.map',ui); assert mm
ui=ui.replace(mm.group(0), mm.group(0).replace('}],U=Object','},'+XSEC+'],U=Object'))
W('m.id==="REI"||m.id==="IND"||m.id==="SFT"?18:15','XS[m.id]||(XHOSTED&&XN[m.id])?0:m.id==="REI"||m.id==="IND"||m.id==="SFT"?18:15')
W('o=Object.fromEntries(ee.map(n=>[n.id,.6]));','o=Object.fromEntries(ee.map(n=>[n.id,XS[n.id]?0:.6]));')
W('let c=$(t,ee).id;','let c=$(t,ee.filter(p=>!XS[p.id]&&!(t.ext&&XN[p.id]))).id;if(a&&t.ext)for(const k in XN)a[k]=0;')
W('const U=Jo(n);','const U={...Jo(n)};for(const y of ee)U[y.id]??=U[XS[y.id]||"IND"];')
W('function ir(t){','function ir(t){if(t.macro&&t.macro.sectorFactor)for(const m of ee)t.macro.sectorFactor[m.id]??=0;')
W('function un(t,e,o){','function un(t,e,o){if(e.xk)return{quarter:e.quarters[e.quarters.length-1]||null,surprise:0,raised:0,bankrupt:!1,breach:!1,lendersTookKeys:!1};')
W('d=>d.listed&&!d.controller&&!t.pending.some(a=>a.companyId===d.id)','d=>d.listed&&!d.xk&&!d.controller&&!t.pending.some(a=>a.companyId===d.id)')
W('function fo(t,e){','function fo(t,e){if(XS[e])return["Co"];')
W('const X=e.id==="player"&&t.ext?t.ext.items.reduce((a,b)=>a+(+b.v||0),0):0','const X=e.id==="player"&&t.ext?t.ext.items.reduce((a,b)=>a+(XR(t,b.xk)?0:+b.v||0),0):0')
W('ext:t.ext?t.ext.items:[],','ext:t.ext?t.ext.items.map(b=>({...b,rep:XR(t,b.xk)})):[],xown:XV(t,e),')
W('function pi(t,e,o){if(!o.lbo||o.lbo.owner!==e.id)return g("Not your portfolio company");','function pi(t,e,o){if(!o.lbo||o.lbo.owner!==e.id)return g("Not your portfolio company");if(o.xlast)return g("This is the only company you run. Buy or start another one first, then you can sell it");')
W('if(o.lbo){const s=_(o)/Math.max(1,o.ltm.ebitda);if(o.ltm.ebitda<=0||s>o.lbo.covenant-.5)return g(`Lenders block payouts','if(o.lbo&&!o.xown){const s=_(o)/Math.max(1,o.ltm.ebitda);if(o.ltm.ebitda<=0||s>o.lbo.covenant-.5)return g(`Lenders block payouts')
W('H.nwHistory=[H.stats.startNetWorth]),ht=0','H.nwHistory=[H.stats.startNetWorth],H.settings={...H.settings??{},dilemmas:!1}),ht=0')
W('function un(t,e,o){if(e.xk)return{','function un(t,e,o){if(e.xk&&!e.xfree&&e.lever!=="none"){if(e.lever==="cost"){e.xpm=Math.min(.06,(e.xpm||0)+.006)}--e.leverQuarters<=0&&(e.lever="none")}if(e.xk&&!e.xfree)return{')
# ---- hosted games: the Market never ends or freezes; margin debt follows a buyout onto the company; the worker catches up faster when behind
W('d.netWorth<0&&(t.gameOver=!0,h(t,"You are insolvent. Game over. Start a new game from the menu","alert"))','d.netWorth<0?(XHOSTED||t.ext?XRescue(t):(t.gameOver=!0,h(t,"You are insolvent. Game over. Start a new game from the menu","alert"))):t.xbust&&(t.xbust=void 0)')
W('H=ir(e.state),Kt(H),ht=H.day,Be()','H=ir(e.state),XHOSTED=H.ext?1:0,XHOSTED&&H.gameOver&&(H.gameOver=!1,XRescue(H)),Kt(H),ht=H.day,Be()')
W('t.offers=t.offers.filter(r=>r.cid!==o.id)}const ci=.995','t.offers=t.offers.filter(r=>r.cid!==o.id),e.id==="player"&&XPushBuy(t,o)}const ci=.995')
W('case"lever":return jt(t,o,n,e.lever);','case"lever":return jt(t,o,n,e.lever);case"pushdown":{if(!n||!n.lbo||n.lbo.owner!==o.id)return g("You need to own the company outright");if(!(o.marginDebt>1e-4))return g("You have no margin loan to move");const m=XPush(t,n,0,0);if(!(m>0))return g("Lenders will not put more debt on this company right now");XPushSay(t,n,m,"is now");return V(`Moved ${f(m)} of your margin loan onto ${n.ticker}`)}')
W('while(H.day<TG&&!H.gameOver&&performance.now()-e<45)ur(H)','{const B=TG-H.day>63?85:45;while(H.day<TG&&!H.gameOver&&performance.now()-e<B)ur(H)}')
# ---- interface: decimals for small companies, plainer names for the money panels, the push-down button
U('F=t=>{const e=Math.round(Math.abs(t)).toLocaleString("en-US");return t<-.5?`(${e})`:e}','F=t=>{const a=Math.abs(t),d=a>=100?0:a>=10?1:a>=1?2:a>=5e-4?3:0,e=a.toLocaleString("en-US",{minimumFractionDigits:d,maximumFractionDigits:d});return t<0&&+a.toFixed(d)>0?`(${e})`:e}')
U('["Shares (M)",n=>n.shares.toFixed(1)]','["Shares (M)",n=>n.shares.toFixed(n.shares>=100?1:n.shares>=1?2:3)]')
U('step="10"','step="any"',3)
U('<h2>Cash: company ↔ you</h2>','<h2>Take money out or put money in</h2>')
U('<h2>Lend to the company</h2>','<h2>Lend it your own money</h2>')
U('<h2>Dividend recap</h2>','<h2>Borrow on the company</h2>')
U('<button class="btn primary" id="mrec">Run recap</button>','<div class="btns"><button class="btn primary" id="mrec">Borrow and pay me</button>${e.lbo?\'<button class="btn" id="mpush">Move my margin loan onto it</button>\':""}</div><div class="note">Borrow and pay me is a dividend recap: the company borrows and pays you, and the payout is taxed. Moving your margin loan puts what you borrowed to buy it onto the company instead, with no payout and no tax. That happens by itself when a buyout completes, as far as lenders allow.</div>')
U('o("#mrec",()=>f({t:"recap",id:e.id,lev:+p("#mrl",t).value}))','o("#mrec",()=>f({t:"recap",id:e.id,lev:+p("#mrl",t).value})),o("#mpush",()=>f({t:"pushdown",id:e.id}))')
W('function jt(t,e,o,n){return kt(e,o)?','function jt(t,e,o,n){if(n==="growth"&&o.xk&&!o.xfree)return g(`${o.name} is run in the game, so it grows by what is built there. A cost program does work on it`);return kt(e,o)?')
W('function nt(){H&&Ce({t:"save",state:H})}','let SNP=0;function nt(F){if(!H)return;Ce({t:"save",state:H});if(H.ext){const n=performance.now();if(F||n-SNP>2500){SNP=n;try{Ce({t:"snap",js:XSlim(H),day:H.day,f:F?1:0})}catch(e){}}}}')
W('i.push({id:l.id,ticker:l.ticker,name:l.name,sector:l.sector,price:l.price,','i.push({id:l.id,xk:l.xk,sh:l.shares,ticker:l.ticker,name:l.name,sector:l.sector,price:l.price,')
W('xown:XV(t,e),','xown:XV(t,e),xst:t.xst||0,xsq:t.xsq||0,xsm:t.xsm||"",xm:XM(t),')
W('case"until":TG=e.day;break;','case"until":TG=e.day;break;case"xst":H&&(XSt(H,e),Be(),nt(1));break;')
W('coverage:i.ebitda/Math.max(1,P),','coverage:P>1e-9?i.ebitda/P:99,')
W('F=l/Math.max(1,i.ebitda),P=(n.senior*i.rates.senior','F=l/Math.max(1e-6,i.ebitda),P=(n.senior*i.rates.senior')
W('a=t.growth,c=e/Math.max(1,t.ltm.revenue);let l=t.ltm.revenue,u=o;','a=t.growth,c=e/Math.max(1e-6,t.ltm.revenue);let l=t.ltm.revenue,u=o;')
W('const o=t.companies[e.companyId];if(!o.listed)continue;const n=M(Y(t,o)*1.2/e.price,.3,2.5)','const o=t.companies[e.companyId];if(!o.listed||o.xk)continue;const n=M(Y(t,o)*1.2/e.price,.3,2.5)')
W('function te(t,e){const o=Vi(t,e);return o<=0?Math.max(e.revenue*.25,1):o*ct(t,e)}','function te(t,e){const o=Vi(t,e),v=o<=0?Math.max(e.revenue*.25,e.xk?.01:1):o*ct(t,e);return e.xfl>0?Math.max(v,e.xfl+e.debt-e.cash):v}')
W('function ut(t,e){const o=Zt(t,e);if(!e.lbo)return o;','function ut(t,e){const o=Zt(t,e);if(!e.lbo||e.xown)return o;')
W('Ce({t:"result",reqId:e.reqId,...o}),Be(),nt();break}','Ce({t:"result",reqId:e.reqId,...o}),Be(),nt(1);break}')
W('function ti(t,e,o,n){if(o.id===n.id)return g("Pick two different companies");','function ti(t,e,o,n){if(o.id===n.id)return g("Pick two different companies");{const H=c=>c.xk&&c.xown&&!c.xfree&&!c.xgone;if(H(n)&&!H(o)&&!(o.xk&&!o.xfree&&!o.xgone)){const z=o;o=n;n=z}const m=XMg(o,n);if(m)return g(m)}')
W('function ei(t,e,o,n,i){if(o.id===n.id)return g("Pick two different companies");','function ei(t,e,o,n,i){if(o.id===n.id)return g("Pick two different companies");{const m=XMg(o,n);if(m)return g(m)}')
W('function Ho(t,e,o,n,i,r,s){const d=e.revenue,','function Ho(t,e,o,n,i,r,s){if(XAd(t,e,o,n)){e.debt+=r;e.equity=e.cash+e.ppe+e.nwc+e.goodwill-e.debt;return}const d=e.revenue,')
W('function No(t,e){if(Gt(t)!=="remedy")return"";','function No(t,e){if(Gt(t)!=="remedy"||e.xk)return"";')
W('V(`Merged. ${o.name} now has ${f(o.ltm.ebitda)} of EBITDA (covenant ${i.covenant.toFixed(1)}x)${c}`)','V(n.xmg?XMm(o,n):`Merged. ${o.name} now has ${f(o.ltm.ebitda)} of EBITDA (covenant ${i.covenant.toFixed(1)}x)${c}`)')
W('V(`Merged. ${n.ticker} is now part of ${o.ticker}. You own ${(C(e,o)*100).toFixed(1)}% of the combined company${s}`)','V(n.xmg?XMm(o,n)+`. You own ${(C(e,o)*100).toFixed(1)}% of the combined company`:`Merged. ${n.ticker} is now part of ${o.ticker}. You own ${(C(e,o)*100).toFixed(1)}% of the combined company${s}`)')
# the museum: a seventh screen in the terminal; the host fills in what the group built and sold, the worker lists the companies that are gone
W('xm:XM(t),','xm:XM(t),xmus:XMus(t),')
U('{id:"missions",name:"GOALS",ico:"F6"}]','{id:"missions",name:"GOALS",ico:"F6"},{id:"museum",name:"MUSEUM",ico:"F7"}]')
U('b.tab==="missions"&&xe(t))','b.tab==="missions"&&xe(t),b.tab==="museum"&&XMU(t))')
U('function xe(t){H="missions",',r"""function XMU(t){H="museum";let S=[];try{S=(window.musData?window.musData():[])||[]}catch(e){}const G=(t.player&&t.player.xmus)||[],key=JSON.stringify(S).length+"|"+G.length+"|"+S.map(s=>s.rows.length).join(",");if(x.dataset.musk===key&&x.querySelector("#xmu"))return;x.dataset.musk=key;x.innerHTML=`<div id="xmu"><h2>Museum</h2><div class="panel"><p style="margin:0;opacity:.8">Everything ends up here: every type your works built and retired, every company you sold, and every company in the Market that was bought out or went under.</p></div>`+S.map(s=>`<h2>${h(s.t)}</h2><div class="panel" style="padding:0">${s.floor||""}${s.rows.length?`<table class="tbl"><thead><tr>${s.cols.map((c,i)=>`<th${i?' style="text-align:right"':""}>${h(c)}</th>`).join("")}</tr></thead><tbody>${s.rows.map(r=>`<tr>${r.map((c,i)=>`<td${i?' style="text-align:right"':""}>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`:`<p style="margin:0;padding:12px;opacity:.7">${h(s.none||"Nothing here yet.")}</p>`}</div>`).join("")+`<h2>Gone from the Market</h2><div class="panel" style="padding:0">${G.length?`<table class="tbl"><thead><tr><th>Company</th><th>Sector</th><th>How it ended</th><th style="text-align:right">Year</th></tr></thead><tbody>${G.slice().reverse().map(c=>`<tr><td><b>${h(c.tk)}</b> ${h(c.n)}</td><td>${h(c.s)}</td><td>${c.h==="b"?"Went bankrupt":"Bought out and folded in"}</td><td style="text-align:right">${c.y}</td></tr>`).join("")}</tbody></table>`:`<p style="margin:0;padding:12px;opacity:.7">No company has been bought out or gone under yet.</p>`}</div></div>`}function xe(t){H="missions",""")
# antitrust on the real timeline: no limit before 1904, then 60%, 45% from 1914, 25% from 1950, 35% from 1982
W('if(o/Math.max(1,n)<=Oe)return"";const i=M((o-Oe*n)/((1-Oe)*o)+.01,0,.6)','const Oe=XAT(t);if(o/Math.max(1,n)<=Oe)return"";const i=M((o-Oe*n)/((1-Oe)*o)+.01,0,.6)')
W('r.share>Oe)return h(t,`DOJ','r.share>XAT(t))return h(t,`DOJ')
W('i.share>Oe)return g(`Antitrust','i.share>XAT(t))return g(`Antitrust')
W('(limit 35%)','(limit ${(XAT(t)*100).toFixed(0)}%)',2)
W('block:"Antitrust: deals over 35% are blocked"','block:"Antitrust: deals over the limit of the day are blocked"')
W('d.netWorth<0?(XHOSTED||t.ext?XRescue(t):','XATnews(t),d.netWorth<0?(XHOSTED||t.ext?XRescue(t):')
W('self.onmessage=t=>{',open('/home/claude/to/xfn.js').read().replace('\n','')+'self.onmessage=t=>{')
W('case"until":TG=e.day;break;','case"until":TG=e.day;break;case"xco":H&&(XF(H,e.list||[]),(VS||e.now)&&Be());break;')
# (real company names were tried for the engine's own sectors and taken out: those sectors keep invented names. Real companies come only from
#  businesses the host game builds out. to/names.py keeps the lists, and its railroad list is for the railway game.)
import sys
w=w.replace('__UB0__',sys.argv[1] if len(sys.argv)>1 else '.018')
open('/home/claude/to/out/worker.js','w').write(w)
html=src[:i]+js[:a]+json.dumps(w).replace('</','<\\/')+ui+src[j:]
open('/home/claude/to/out/index.html','w').write(html)
print('ok', len(html), 'worker', len(w))
