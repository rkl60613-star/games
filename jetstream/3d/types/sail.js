// SAILING SHIPS: ships of the line, frigates and brigs, sailing merchants and clippers, and the first steamers of the 1840s and 50s.
// Each real ship is a row of real measurements in meters. finish() then scales the whole ship so it is as long as the game says, tip of the jib boom to end of the spanker boom.
G3.add("sail",({Kit,Sea})=>{const {lerp,cl,curve}=Kit,K=G3.oak,{C,fit,gunRow,mix}=K,{bx,tb,two,cy}=Arms.t;
// hull paint. band: the strip along the gun ports
const PAINT={uk:{hull:"#2F3439",band:"#B39C6B",trim:"#B9A26C",inn:"#A48C5E",wall:"#A99365",lid:"#2F3439"},us:{hull:"#2F3439",band:"#CFCDC2",trim:"#CFCDC2",inn:"#9C9F92",wall:"#C9C6B9",lid:"#2F3439",low:"#CBC7B8"},us0:{hull:"#2F3439",band:"#B8A47A",trim:"#BBA676",inn:"#8F8C74",wall:"#AD9B72",lid:"#2F3439"},fr:{hull:"#30353A",band:"#A98F68",trim:"#B7A277",inn:"#8E6F52",wall:"#9F865F",lid:"#30353A"},fr2:{hull:"#2F3439",band:"#CFCABB",trim:"#C9C3B0",inn:"#A79E86",wall:"#C4BEAB",lid:"#2F3439"},
 mer:{hull:"#33373A",band:"#B7A47C",trim:"#B7A47C",inn:"#B9B29C",wall:"#C4BDA8"},oak:{hull:"#7E664A",band:"#8F7756",trim:"#B7A47C",inn:"#A9966F",wall:"#B3A07A"},clip:{hull:"#2C3135",band:"#2C3135",trim:"#B9A878",inn:"#C6C2B4",wall:"#CBC7B9",cap:"#8B6B4A"},iron:{hull:"#2E3337",band:"#2E3337",trim:"#B9A878",inn:"#B7B3A4",wall:"#C6C2B3",cap:"#8B6B4A"}};
// ---------- warships ----------
// L planked hull, B beam, T draft, yU height of the top full gun deck's ports, g guns a side on each full deck, qd and fc guns on the decks above, ht mast tops above the water [fore, main, mizzen], y main yard
const WAR={
 victory:{nd:3,L:64.5,B:15.8,T:7.6,yU:6.4,g:[15,14,15],qd:6,fc:2,ht:[57,62.5,47],y:31.2,c:"uk",beam3:1,lan:3,sprit:19,poop:.79},
 caledonia:{nd:3,L:70,B:16.5,T:7.7,yU:6.6,g:[16,17,17],qd:7,fc:2,ht:[59,65,49],y:32.5,c:"uk",lan:3,sprit:0,poop:.8},
 seventy:{nd:2,L:57,B:14.2,T:6.5,yU:4.2,g:[14,14],qd:7,fc:2,ht:[51,56,42.5],y:29.6,c:"uk",lan:1,sprit:18,poop:.8},
 temeraire:{nd:2,L:60,B:14.7,T:7.1,yU:4.35,g:[14,15],qd:7,fc:3,ht:[53,59,44],y:30.5,c:"fr",lan:3,sprit:18,poop:.79,th:.19},
 franklin:{nd:2,L:61.5,B:15.2,T:7.3,yU:4.3,g:[15,16],spar:13,ht:[54,60,46],y:31,c:"us",lan:1,sprit:0,th:.1},
 ohio:{nd:2,L:64,B:16.3,T:7,yU:4.5,g:[17,17],spar:16,ht:[56,63,48],y:32.4,c:"us",lan:1,sprit:0,th:.08},
 suffren:{nd:2,L:64,B:16.28,T:7.4,yU:4.5,g:[15,16],spar:14,ht:[56,62,48],y:32,c:"fr2",lan:1,sprit:0,th:.03},
 constitution:{nd:1,L:59.5,B:13.5,T:6.6,yU:2.9,g:[15],spar:[6,8],ht:[51.5,58,44],y:28.9,c:"us",lan:1,sprit:0,th:.12},
 states:{nd:1,L:58.5,B:13.3,T:6.9,yU:2.9,g:[15],spar:[5,8],ht:[51,57,43.5],y:28.5,c:"us0",lan:1,sprit:17,th:.12,poop:.84},
 leda:{nd:1,L:50,B:12.2,T:5.5,yU:2.65,g:[14],qd:7,fc:2,ht:[43,48,36],y:25.6,c:"uk",lan:1,sprit:15},
 pallas:{nd:1,L:50.5,B:11.9,T:5.8,yU:2.6,g:[14],qd:8,fc:3,ht:[43.5,48.5,37],y:25.8,c:"fr",lan:1,sprit:15,th:.19},
 cruizer:{nd:0,L:33,B:9.3,T:3.7,yU:1.95,g:[9],ht:[32.5,35.5],y:19,c:"uk",lan:0,sprit:0,brig:1}};
const NAMES=[["Victory","victory"],["Caledonia","caledonia"],["74-gun","seventy"],["Téméraire","temeraire"],["Franklin","franklin"],["Ohio","ohio"],["Suffren","suffren"],["Constitution","constitution"],["United States","states"],["President","constitution",{c:"us0",sprit:17}],["Leda","leda"],["Pallas","pallas"],["Cruizer","cruizer"]];
function war(M,V,o){const lite=M.lite,hi=!lite,{nd,L,B,T,yU}=V,pal={...PAINT[V.c||"uk"],...V.pal},flush=!!V.spar||nd===0,Hm=nd?yU+1.45:yU+1.2,yb=.45,rise=V.rise||1;
 const sheer=[[0,Hm+.9*rise],[.15,Hm+.42*rise],[.4,Hm],[.6,Hm+.08],[.8,Hm+.55*rise],[1,Hm+1.35*rise]],dW=nd?-2.5:-2.15,dQ=-.4,fcE=V.fcE||.25,qdS=V.qdS||.5,poop=V.poop||0,R=nd===0?[]:flush?[[0,1,1.55]]:[[0,fcE,1.3],[qdS,1,1.55]];if(poop)R.push([poop,1,2.75]);if(poop&&V.high)R.push([poop,1,3.3]);
 const v=y=>(y-yb)/(Hm-yb),yp=[];for(let i=0;i<Math.max(1,nd);i++)yp.push(yU-(Math.max(1,nd)-1-i)*2.13);
 const bands=[];for(const y of yp){bands.push([v(y-.62),pal.hull],[v(y+.62),pal.band])}bands.push([1,pal.hull]);
 const decks=nd===0?[[0,1,dW]]:flush?[[0,poop||1,dQ]]:[[0,fcE,dQ],[fcE,qdS,dW],[qdS,poop||1,dQ]];if(poop)decks.push([poop,1,1.7]);
 const F=K.form({sh:"line",L,B,T,Hm,yb,sheer,rails:R,bands,decks,c:pal,th:V.th===undefined?.16:V.th,rudTop:Math.min(yp[0]+.4,Hm*.36),kw:.24,...V.form});
 const H=K.hull(M,F),{dk}=H,yv=(f,y)=>lerp(yb,F.sheer(f),v(y)),X=F.x;
 // heavy planking along the widest part, and the gold lines above it
 K.strake(H.low,F,.006,.965,f=>yv(f,yp[0]-1.05),f=>yv(f,yp[0]-.7),pal.hull,{n:hi?36:10,e:.1});if(hi){K.strake(H.low,F,.01,.985,f=>F.sheer(f)-.14,f=>F.sheer(f)+.02,pal.trim,{n:36,e:.07});}
 const hy=F.sheer(0)-(nd===0?.9:1.5),hd=K.head(M,F,{p:L*.062,y0:-.6,y1:hy,rise:.9,rails:nd?3:2,fig:nd>1?1.5:nd?1.25:.9,e:1.9,n:nd===0?"Head and figurehead":undefined});
 // stern rows sit level with the decks they light
 const row=y=>lerp(yb,F.sheer(1),v(y))+.25,rows=nd===0?[[yv(1,yU)+.1,.95,5]]:nd===1?(poop||V.qd&&V.ht[1]>52?[[row(yU),1.25,6]]:[[row(yU),1.2,6]]):yp.slice(1).map(y=>[row(y),1.3,nd===3?9:8]);if(nd>1&&!V.spar||poop&&nd)rows.push([F.sheer(1)+dQ+1.35,1.2,nd===3?8:nd===2?7:6]);
 K.stern(M,F,{rows,qg:[nd===0?2.3:L*.068,nd===0?.5:.95],arch:nd===0?.35:nd>1?1.05:.75,lan:V.lan===3?[-F.at(1,F.rail(1)).w*.72,0,F.at(1,F.rail(1)).w*.72]:V.lan?[0]:[]});
 // gun ports: every deck in its own painted strip, each row set half a step from the one below
 const all=[];yp.forEach((y,i)=>{const n=V.g[i]||V.g[V.g.length-1],a=i%2?.135:.115,b=nd===0?.86:i===0&&nd>1?.85:i%2?.875:.855;all.push({fs:gunRow(a,b,n),y:f=>yv(f,y),w:nd===0?1.05:1.15,h:nd===0?.9:1,i,n})});
 const top=[];if(nd){const sp=V.spar?(Array.isArray(V.spar)?V.spar:null):null;if(V.spar&&!sp)top.push(...gunRow(.15,.88,V.spar));else if(sp)top.push(...gunRow(.13,.3,sp[0]),...gunRow(.58,.9,sp[1]));else top.push(...gunRow(.13,fcE-.03,V.fc||0).slice(0,V.fc||0),...gunRow(qdS+.045,poop?Math.min(.88,poop+.07):.89,V.qd||0).slice(0,V.qd||0))}
 if(top.length)all.push({fs:top,y:f=>F.sheer(f)+dQ+1.05,w:1,h:.95,i:9,n:top.length,open:1});
 // which guns stand on each deck, and how many of the ports are used
 const AR=Sea.arms,nm=nd===0?["Carronades"]:nd===1?["Gun deck guns"]:nd===2?["Lower deck guns","Upper deck guns"]:["Lower deck guns","Middle deck guns","Upper deck guns"];
 if(V.arms!==0)all.forEach(a=>{const q=a.i===9,late=M.P.yr>=1838,us=V.c&&V.c[0]==="u"&&V.c[1]==="s",ids=q||nd===0?["lg12","lg18","lg24","car32","car68",...(late?["sh8"]:[])]:nd>1&&a.i===nd-1?["lg12","lg18","lg24","car32","car68",...(nd===2||late?["lg32","sh8"]:[])]:nd===3&&a.i===1?["lg18","lg24","lg32","car68","sh8"]:["lg18","lg24","lg32","lg42","car68","sh8","p68","r65","ar7"],std=q?(V.spar&&M.P.yr>=1779?"car32":"lg12"):nd===0?(M.P.yr<1779?"lg12":"car32"):nd===1?(us?"lg24":"lg18"):nd===2?(a.i?(us?"lg32":"lg18"):"lg32"):["lg32","lg24","lg12"][a.i],y=a.y(.5);
  a.got=M.arms.own(q?"dt":"d"+a.i,{name:q?(V.spar?"Spar deck guns":"Quarterdeck guns"):nd===0?"Side guns":nm[a.i],list:AR.old(ids),std,n:a.n*2,at:[X(q?.68:.5),y,F.at(.5,y).w],tall:nd>1?30:24});a.std=AR.old([std])[0];if(M.arms.pd)M.arms.holes(q?"dt":"d"+a.i,F,a.fs,a.y,a.w,a.h)});
 all.forEach(a=>{const use=a.got?AR.spread(a.fs,a.got.n/2):a.fs,shut=a.fs.filter(f=>!use.includes(f));a.use=use;K.ports(H.low,F,use,a.y,a.w,a.h,{hi,lid:a.open||nd===0||V.arms===0?0:pal.lid,c:V.arms===0?"#23282C":0});if(shut.length)K.ports(H.low,F,shut,a.y,a.w,a.h,{hi,c:mix(pal.lid||pal.hull,"#8A9298",.16)})});
 // ---- above the hull ----
 const yD=f=>F.sheer(f)+(nd===0?dW:flush?dQ:f<fcE||f>qdS?(poop&&f>poop?1.7:dQ):dW),fm=V.fm||(V.brig?[.2,.6]:[.135,.525,.775]);
 {const m=M.part("fittings","Hatches, capstan and wheel",2,[0,F.L*.15,0]),G=(a,b,w)=>fit.grating(m,X(b),X(a),w,Math.max(yD(a),yD(b)),{hi}),s=1/L;
  if(nd===0){G(.3,.36,1);G(.42,.49,1.1);G(.66,.7,.8);fit.capstan(m,X(.75),yD(.75),{hi});fit.sky(m,X(.85),X(.8),.9,yD(.82),{hi});fit.wheel(m,X(.915),yD(.915),{hi});fit.bitts(m,X(.1),yD(.1),.6);cy(m,X(.255),0,.28,yD(.25),yD(.25)+1.6,C.iron,{n:hi?8:5})}
  else{G(.165,.2,1);cy(m,X(.215),0,.32,yD(.2),yD(.2)+1.9,C.iron,{n:hi?8:5});fit.bitts(m,X(.075),yD(.075),.9);if(hi)fit.belfry(m,X(flush?.235:fcE-.012),yD(.2),.75);
   if(!flush){G(.28,.33,1.3);G(.36,.45,1.5);// gangways along both sides of the waist, and beams across it that carry the boats
    const id=K.I(),n=hi?6:2;two(g=>{for(let i=0;i<n;i++){const a=lerp(fcE,qdS,i/n),b=lerp(fcE,qdS,(i+1)/n),y=f=>F.sheer(f)+dQ,A=F.at(a,y(a)),Q=F.at(b,y(b)),w=1.55;m.quad([A.x,A.y,g*(A.w-.28)],[Q.x,Q.y,g*(Q.w-.28)],[Q.x,Q.y,g*(Q.w-w)],[A.x,A.y,g*(A.w-w)],C.deck,id,[0,1,0]);m.quad([A.x,A.y,g*(A.w-w)],[Q.x,Q.y,g*(Q.w-w)],[Q.x,Q.y-.25,g*(Q.w-w)],[A.x,A.y-.25,g*(A.w-w)],C.wood,id+1,[0,0,-g])}});for(const f of[.285,.33,.375,.42,.465]){const y=F.sheer(f)+dQ;bx(m,X(f)-.17,X(f)+.17,y-.3,y-.02,-F.at(f,y).w+1.5,F.at(f,y).w-1.5,C.wood)}
    if(hi)two(g=>fit.ladder(m,X(qdS)+1.5,yD(.45),X(qdS)+.05,yD(.52),g*2.2,.5,{hi}))}
   else{G(.3,.35,1.3);G(.38,.47,1.5)}
   G(.575,.61,1.1);fit.capstan(m,X(.645),yD(.645),{hi});fit.wheel(m,X(.73),yD(.73),{hi});if(poop){fit.sky(m,X(.93),X(.87),1.1,yD(.9),{hi});if(hi)two(g=>fit.ladder(m,X(poop)+1.7,yD(poop-.03),X(poop)+.05,yD(poop+.01),g*F.B*.24,.5,{hi}))}else{fit.sky(m,X(.89),X(.83),1,yD(.86),{hi});G(.67,.7,.9)}}}
 if(nd&&V.arms!==0){const m=M.part("nets","Hammocks along the rails",2,[0,F.L*.1,0]);if(flush)fit.nets(m,F,.03,poop?poop-.01:.975,{hi});else{fit.nets(m,F,.03,fcE-.004,{hi});fit.nets(m,F,qdS+.004,poop?poop-.01:.97,{hi})}if(poop)fit.rails(m,F,poop+.01,.97,F.rail(.9)+.11,{hi:0})}
 // masts, then yards, sails and rope
 const a=Hm,yards=[1,.715,.475,.335],mk=[.88,1,.72],mz=V.brig?[1,1]:mk,mm=(V.brig?["Foremast","Mainmast"]:["Foremast","Mainmast","Mizzen mast"]),ids=V.brig?["fore","main"]:["fore","main","mizzen"],cY=f=>F.sheer(f)-.5;
 const masts=mm.map((n,i)=>{const last=i===mm.length-1,Yl=V.y*mz[i];return{id:ids[i],n,f:fm[i],y0:yD(fm[i]),y1:V.ht[i],rk:[0,.012,.03][i],k:"war",yd:(last&&!V.brig?[V.y*.7,V.y*.5,V.y*.34]:yards.map(q=>q*Yl)).slice(0,nd===0?4:nd===1||V.y>25?4:3),bare:last&&!V.brig,sh:V.brig?5:last?5:nd>1?8:7,gap:nd>1?.95:.85,ch:[cY(fm[i]),nd>1?.95:.75],step:nd===0?1.2:2.5,...(last?{gaff:V.y*(V.brig?.52:.46),boom:L*(1-fm[i])+L*(V.brig?.09:.06),by:poop?4.4:2.5}:{})}});
 K.rig(M,F,{masts,bow:{at:[-L*.03,F.rail(0)-(nd===0?.1:.7)],up:V.up||(nd>1?33:nd?29:25),len:V.y*.6,jib:V.y*.93,fly:V.y*1.12,r:V.y*.0145,sprit:V.sprit},c:{low:pal.low||"#B09A6B",...V.rc},...V.rig},{set:o.set});
 // steam: a funnel between the fore and main masts
 if(V.steam){const m=M.part("funnel",V.steam>1?"Funnels":"Funnel",2,[0,F.L*.15,0]),br=nd===0,f0=br?.5:.405;for(let i=0;i<V.steam;i++){const f=f0+(i-(V.steam-1)/2)*(br?.07:.055);fit.funnel(m,X(f),yD(f),yD(f)+(br?5.6:8.5),br?.55:1.05,{hi,c:"#2F3438",b:"#3A4046"})}if(!br)for(const g of[1,-1]){fit.cowl(m,X(.345),yD(.345),g*1.9,3.2,.45,"#C3BDA9")}}
 // the guns run out through the ports, one section a side so each can slide in
 const cnt={};
 if(V.arms!==0)yp.forEach((y,i)=>{let r=nd===0?.2:[.27,.24,.21][nd===3?i:nd===2?i:0],l=nd===0?.75:[1.5,1.35,1.2][i]||1.4,k9=.9;const gt=all[i].got;if(!gt.n)return;if(!gt.same){r=gt.o.r;l=gt.o.l;k9=.9*gt.o.k/all[i].std.k}for(const g of[1,-1]){const m=M.part("guns"+i+(g>0?"R":"L"),nm[i]+(g>0?", right side":", left side"),2,[0,0,g*F.B*.9],{bare:1});if(nd===0)for(const f of all[i].use){const p=F.at(f,yD(f));K.deckgun(m,p.x,yD(f),g*(p.w-1),g*90,{hi,k:k9})}else K.barrels(m,F,all[i].use,all[i].y,g,{hi,r,l})}cnt[nm[i]]=gt.n;M.spot("deck"+i,nm[i],"sec",[X(.5),y,F.at(.5,y).w],8)});
 const tg=(all.find(a=>a.i===9)||{}).got,tu=(all.find(a=>a.i===9)||{}).use,tk=tg&&tg.o&&!tg.same?tg.o:0;if(V.arms!==0&&top.length&&tg.n){const m=M.part("topguns",V.spar?"Spar deck guns":"Quarterdeck and forecastle guns",2,[0,F.L*.2,0],{bare:1});for(const f of tu)two(g=>{const y=yD(f)>F.sheer(f)+1?F.sheer(f)+dQ:yD(f),p=F.at(f,y);if(yD(f)>F.sheer(f)+1)K.barrels(m,F,[f],q=>F.sheer(q)+dQ+1.05,g,{hi,r:tk?tk.r:.19,l:tk?tk.l*.8:.9});else K.deckgun(m,p.x,y,g*(p.w-1.05),g*90,{hi,k:tk?tk.k:.95})});cnt[V.spar?"Spar deck guns":"Quarterdeck guns"]=tg.n;M.spot("topguns",V.spar?"Spar deck guns":"Quarterdeck guns","light",[X(.68),F.sheer(.68)+1,0],7)}
 // boats on the beams over the waist, and hung at the quarters
 {const m=M.part("boats","Boats",2,[0,F.L*.15,0]);if(nd===0){fit.boat(m,X(.45),yD(.45)+.55,0,6.4,{hi});fit.davits(m,F,[.74],5,[...fit.ropes(F,masts),[L*.88,L]],{hi,up:.5})}else{const y=F.sheer(.38)+(flush?dQ+.45:dQ),bl=nd>1?9.4:8.4;two(g=>fit.boat(m,X(.375)+.2,y,g*bl*.285,bl,{hi}));if(hi||nd>1)fit.boat(m,X(.375),y,0,bl*.94,{hi});if(!V.old)fit.davits(m,F,[.7],nd>1?6.6:6,[...fit.ropes(F,masts),[L*.84,L]],{hi,up:.55})}}
 {const m=M.part("anchors","Anchors",2,[F.L*.08,0,0],{bare:0});fit.cathead(m,F,.05,{});fit.anchor(m,F,.062,F.sheer(.06)-(nd?1.2:.75),{hi,l:nd>1?4.6:nd?4:2.9})}
 M.counts={sec:cnt}}
// which warship a player's design is closest to, by length, weight, year and hull choice
function pick(P){const S=P.sv||{},L=P.L,steam=P.eng&&/steam/i.test(P.eng.n||P.eng.t||""),sz=L*(S.hull==="beamy"?1.04:S.hull==="fine"?.96:1)+(P.kt-2.4)*4;let V;
 if(L<66)V={...WAR.cruizer};else if(sz<92)V={...WAR[P.yr>=1812?"constitution":"leda"]};else if(sz<112||P.yr>1845&&sz<118)V={...WAR[P.yr>=1815?"ohio":"seventy"]};else V={...WAR[P.yr>=1800?"caledonia":"victory"]};
 V.c=P.yr>=1815?"us":"uk";if(P.yr<1790)V.old=1;V.sprit=P.yr<1810?V.sprit||V.L*.3:0;
 // hull choices: beam, bow, where the high decks sit, and how the guns are laid out
 V.B*=S.hull==="beamy"?1.07:S.hull==="fine"?.93:1;V.up=(V.nd>1?32:V.nd?28:24)+(S.bow==="clip"?-5:S.bow==="blunt"?4:0);V.form=S.bow==="clip"?{eb:[[-1,.44],[0,.34],[.5,.28],[1,.22]],mb:[[-1,1],[0,1.25],[1,1.7]]}:S.bow==="blunt"?{eb:[[-1,.3],[0,.21],[.5,.16],[1,.14]]}:{};
 if(V.nd&&S.sup==="aft"){V.poop=.78;V.high=1}else if(S.sup==="fwd"){V.poop=0;V.fcE=.31}if(V.nd===0&&S.sup!=="mid")V.rise=S.sup==="aft"?1.5:1.15;
 if(S.arm==="gun"){V.g=V.g.map(n=>n+1);if(V.qd)V.qd+=1;if(V.spar)V.spar=Array.isArray(V.spar)?[7,9]:V.spar+1}else if(S.arm==="msl"){if(V.spar)V.spar=Array.isArray(V.spar)?[4,6]:V.spar-3;if(V.qd)V.qd=5}
 if(steam)V.steam=(P.ne||1)>2?2:1;return V}
// ---------- merchants and early steamers ----------
const MER={
 china:{sh:"line",L:33,B:9.5,T:4.5,Hm:3.7,ht:[28.5,31.5,24],y:16.5,c:"oak",ports:6,qd:.66,win:4,old:1},
 newyork:{sh:"line",L:31.5,B:9,T:4.3,Hm:3.5,ht:[26.5,29.5,23],y:15.6,c:"oak",ports:0,qd:.7,win:4,old:1},
 packet:{sh:"line",L:37,B:8.9,T:4.6,Hm:3.6,ht:[32,35,27.5],y:17.5,c:"mer",strake:1,ports:0,house:1,win:4,fine:1},
 philly:{sh:"line",L:35,B:8.9,T:4.6,Hm:3.7,ht:[30,33,26],y:16.8,c:"mer",strake:1,ports:0,house:1,win:4},
 newworld:{sh:"clip",L:57.5,B:12.3,T:6.6,Hm:5.9,ht:[49.5,54,43],y:25,c:"clip",ports:14,white:1,house:1,win:5,full:1,poop:.8},
 cloud:{sh:"clip",L:69.5,B:12.4,T:6.1,Hm:5.5,ht:[50.5,54.5,45.5],y:25,c:"clip",house:1,poop:.79,fc:.09,sky:1},
 challenge:{sh:"clip",L:70.2,B:13.1,T:6.2,Hm:5.6,ht:[57,61.5,50],y:27.8,c:"clip",house:1,poop:.84,fc:.09,sky:1},
 republic:{sh:"clip",L:101,B:16.2,T:7.6,Hm:7.6,ht:[65,70,58,41],y:35,c:"clip",house:2,poop:.86,fc:.08,sky:1},
 himalaya:{sh:"clip",L:103.7,B:14,T:6.2,Hm:7.2,ht:[43,46.5,38],y:23,c:"iron",house:3,fc:.07,poop:0,fun:1,rig:"iron",dav:4,fm:[.2,.52,.79]},
 steam:{sh:"clip",L:84,B:12,T:5.6,Hm:6,ht:[36,39,32],y:19.5,c:"iron",house:3,fc:.08,poop:0,fun:1,rig:"iron",dav:3,fm:[.2,.55,.8]}};
const MNAMES=[["East Indiaman",0,{nd:1,L:50.5,B:13,T:6.2,yU:4.5,g:[13],qd:5,fc:1,ht:[43.5,48.5,37],y:25.5,c:"uk",lan:1,sprit:15,poop:.8,ind:1}],["Blackwall",0,{nd:1,L:49,B:11.2,T:5.8,yU:4.3,g:[13],qd:0,fc:0,arms:0,ht:[42,46.5,36],y:23.5,c:"fr2",lan:0,sprit:0,th:.07,rise:.8}],["China trader","china"],["New York merch","newyork"],["Philadelphia merch","philly"],["Black Ball","packet"],["New World","newworld"],["Challenge","challenge"],["Flying Cloud","cloud"],["Great Republic","republic"],["Himalaya","himalaya"]];
function pickM(P){const S=P.sv||{},steam=P.eng&&/steam/i.test((P.eng.n||"")+(P.eng.t||"")),L=P.L;let V;if(steam)V={...MER.steam,fun:(P.ne||1)>2?2:1};else if(P.yr<1812)V={...MER[L>52?"china":"newyork"]};else if(P.yr<1843||L<46)V={...MER.packet};else V={...MER[S.hull==="beamy"?"newworld":L>95?"republic":"cloud"]};
 const r=L/(V.L*1.3);if(r>1.25){V.L*=Math.min(r,1.7)**.75;V.ht=V.ht.map(h=>h*Math.min(r,1.5)**.6);V.y*=Math.min(r,1.5)**.5;if(V.ht.length===3&&V.L>86&&!steam){V.ht=[...V.ht,V.ht[2]*.72]}}
 V.B*=S.hull==="beamy"?1.1:S.hull==="fine"?.92:1;V.up=S.bow==="blunt"?27:S.bow==="clip"?16:0;if(S.bow==="blunt")V.form={eb:[[-1,.34],[0,.27],[.6,.22],[1,.19]]};if(S.bow==="rake"&&V.sh==="clip")V.form={stem:[[-1,.13],[-.6,.09],[0,.07],[.4,.058],[.75,.032],[1,0],[1.3,-.02]]};
 if(V.sh==="clip"){if(S.sup==="fwd"){V.fc=.16}else if(S.sup==="aft"){V.poop=.7}}else V.qd=S.sup==="aft"?.58:S.sup==="fwd"?0:V.qd;if(S.arm==="gun")V.ports=Math.max(V.ports||0,Math.round(V.L/5));return V}
function merchant(M,P,o){if(P.cfg===51&&P.yr>1815||P.name.includes("Laird"))return ferry(M,P,o);if(P.L>150)return giant(M,P,o);const r=P.hist&&MNAMES.find(n=>P.name.includes(n[0]));if(r&&!r[1])return war(M,r[2],o);return mer(M,r?{...MER[r[1]]}:pickM(P),o)}
function mer(M,V,o){const hi=!M.lite,{L,B,T,Hm}=V,line=V.sh==="line",pal={...PAINT[V.c],...V.pal},rise=V.rise||1,dW=-1.25,yb=.4,poop=V.poop||0,fc=V.fc||0,qd=V.qd||0;
 const sheer=[[0,Hm+L*.021*rise],[.15,Hm+L*.011*rise],[.45,Hm],[.6,Hm+.05],[.8,Hm+L*.006*rise],[1,Hm+L*.0155*rise]],v=y=>(y-yb)/(Hm-yb),R=[],bands=[],yP=Hm-dWp(V);
 if(qd)R.push([qd,1,.75]);if(poop)R.push([poop,1,.12]);if(fc)R.push([0,fc,.1]);
 if(V.ports||V.strake||V.white||V.c==="oak"){const h=V.white?.75:V.strake?.3:.62;if(V.c==="oak")bands.push([v(Hm*.34),"#2F3439"]);bands.push([v(yP-h),V.c==="oak"?pal.hull:pal.hull],[v(yP+h),V.white?"#CFCCC0":pal.band],[1,V.c==="oak"?"#33383B":pal.hull])}else bands.push([1,pal.hull]);
 const decks=[];if(fc)decks.push([0,fc,-.12]);decks.push([fc,qd||poop||1,dW]);if(qd)decks.push([qd,1,-.45]);if(poop)decks.push([poop,1,-.12]);
 const F=K.form({sh:V.sh,L,B,T,Hm,yb,sheer,rails:R,bands,decks,c:pal,copper:V.c==="iron"?"#6A4F49":undefined,th:line?.09:.05,...V.form,...(V.full&&!V.form?{eb:[[-1,.36],[0,.3],[.6,.25],[1,.22]]}:V.fine&&!V.form?{eb:[[-1,.4],[0,.31],[.5,.25],[1,.2]]}:{})});
 const H=K.hull(M,F,V.c==="iron"?{names:{keel:"Keel, stem and rudder",frames:"Iron frames",bottom:"Hull bottom",sides:"Iron hull sides"}}:{}),X=F.x,yv=(f,y)=>lerp(yb,F.sheer(f),v(y)),yD=f=>F.sheer(f)+(f<fc?-.12:qd&&f>qd?-.45:poop&&f>poop?-.12:dW);
 // a moulding along the side at deck level, in a worn gilt
 K.strake(H.low,F,.012,line?.985:.97,f=>F.sheer(f)-1.3,f=>F.sheer(f)-1.16,pal.trim,{n:hi?34:8,e:hi?.06:.04});if(line)K.strake(H.low,F,.01,.965,f=>yv(f,Hm*.3),f=>yv(f,Hm*.3)+.32,V.c==="oak"?"#2F3439":pal.hull,{n:hi?30:8,e:.09});
 if(V.ports)K.ports(H.low,F,gunRow(.15,.86,V.ports),f=>yv(f,yP),.8,.72,{hi,c:"#23282C"});
 K.head(M,F,line?{p:L*.07,y0:.1,y1:F.sheer(0)-1.3,rise:.7,rails:2,fig:.85,e:1.7,n:"Head and figurehead"}:{p:L*.035,y0:F.sheer(0)*.45,y1:F.sheer(0)-.75,rise:.75,rails:hi?1:0,fig:V.c==="iron"?1:1.05,e:1.3,n:"Cutwater and figurehead"});
 if(line)K.stern(M,F,{rows:[[F.sheer(1)-.95,.85,V.win||4]],arch:.4,lan:[0],n:"Stern windows and quarter pieces",qg:[1.9,.38]});
 else{const m=M.part("stern","Stern carving and cabin windows",1,[-L*.1,0,0]),y=F.sheer(1)-.85,id=K.I();for(let i=0;i<(hi?5:0);i++){const f=.987-i*.016,q=(a,b,e)=>{const p=F.at(f+a*.35/L,y+b*.26);return[p.x,p.y,p.w+e]};two(g=>{const k=(a,b)=>{const p=q(a,b,.05);return[p[0],p[1],g*p[2]]};m.quad(k(-1,-1),k(1,-1),k(1,1),k(-1,1),C.glass,id,[0,0,g])})}K.strake(m,F,.955,.999,f=>F.sheer(f)-.42,f=>F.sheer(f)-.28,pal.trim,{n:6,e:.07})}
 // ---- on deck ----
 const nm=V.ht.length,fm=V.fm||(nm===4?[.19,.42,.64,.84]:line?[.17,.52,.78]:[.215,.505,.745]),hs=L/60;
 {const m=M.part("fittings","Hatches, windlass and wheel",2,[0,L*.15,0]),s=1/L,hat=(f,l,w)=>fit.hatch(m,X(f)-l/2,X(f)+l/2,w,yD(f)),yh=f=>yD(f);
  // windlass: a thick barrel across the deck behind the head
  {const f=Math.max(fc+.02,.085),y=yh(f);tb(m,[X(f),y+.6,-B*.17],[X(f),y+.6,B*.17],.34,C.wood2,hi?8:5);two(g=>bx(m,X(f)-.2,X(f)+.2,y,y+1.2,g*B*.17-.12,g*B*.17+.12,C.wood))}
  if(L>45)hat(fm[0]-.05,1.9*hs**.5,.9);hat(lerp(fm[0],fm[1],.72),3*hs**.5,1.35*hs**.4);hat(lerp(fm[1],fm[2],.5),2.3*hs**.5,1.1*hs**.4);if(nm>3)hat(.73,3,1.4);
  const c=qd||poop?.9:.88;fit.sky(m,X(c)-1.1,X(c)+1.1,.85,yh(c),{hi});fit.wheel(m,X(.955),yh(.955),{hi});if(hi){{const e=c-2.5/L;fit.comp(m,X(e)-.7,X(e)+.7,.65,yh(e),{hi})};fit.capstan(m,X((qd||poop||.8)-.035),yh((qd||poop||.8)-.035),{hi});if(fc)fit.capstan(m,X(fc*.62),yh(fc*.62),{hi});fit.belfry(m,X(Math.max(fc,.12)),yh(Math.max(fc,.12)+.001),.5);const y=yh(fm[1]+.025);for(const g of[1,-1])cy(m,X(fm[1]+.022),g*.45,.16,y,y+.95,C.wood2,{n:6});
   if(qd||poop)two(g=>fit.ladder(m,X(qd||poop)+1.1,yD((qd||poop)-.02),X(qd||poop)+.02,yD((qd||poop)+.002),g*B*.26,.4,{hi}));if(poop)fit.rails(m,F,poop+.004,.985,F.rail(.92)+.08,{hi,n:14})}}
 const yh0=f=>yD(f);
 if(V.house){const m=M.part("house",V.house>2?"Saloon deckhouse":"Deckhouses",2,[0,L*.16,0]),w=B*.19;if(V.house===1){const a=fm[0]+.045,b=a+(line?.085:.125);if(hi)fit.house(m,X(b),X(a),w,yh0(b),2.1,{hi});else fit.house(m,X(b),X(a),w,yh0(b),2.1,{});cy(m,X(a+.012),w*.5,.13,yh0(a)+2.2,yh0(a)+3.1,C.iron,{n:6});if(line&&!qd&&!poop)fit.house(m,X(.84),X(.775+.03),B*.2,yh0(.82),1.7,{hi})}
  else if(V.house===2){fit.house(m,X(fm[0]+.13),X(fm[0]+.03),w,yh0(.3),2.2,{hi});fit.house(m,X(fm[1]+.12),X(fm[1]+.045),w,yh0(.5),2.2,{hi})}
  else{const a=fm[0]+.055,b=V.fun?(V.fun>1?.345:.365):.4,w2=B*.24;fit.house(m,X(b),X(a),w2,yh0(b),2.3,{hi});fit.house(m,X(fm[1]-.025),X(.45),w2,yh0(.45),2.3,{hi});fit.house(m,X(fm[2]-.03),X(fm[1]+.05),w2,yh0(.62),2.3,{hi});fit.house(m,X(.885),X(fm[2]+.03),w2*.85,yh0(.85),2.2,{hi});if(hi){fit.sky(m,X(.68),X(.61),.8,yh0(.62)+2.4,{hi});}}}
 const masts=V.ht.map((h,i)=>{const last=i===nm-1,jig=nm===4&&last,k=V.rig||"clip",yl=V.y*(jig?0:[.9,1,nm===4?.86:.76][i]||1),n=V.rig==="iron"?4:line?4:5,sh=k==="clip"?[1,.79,.58,.43,.3]:[1,.76,.54,.38];return{id:["fore","main","mizzen","spanker"][i],n:["Foremast","Mainmast","Mizzen mast","Spanker mast"][i],f:fm[i],y0:yD(fm[i]),y1:h,rk:line?[0,.015,.03][i]:[.055,.065,.075,.08][i]*(V.rig==="iron"?.9:1),k,yd:jig?[]:sh.slice(0,n).map(q=>q*yl),fa:jig,top3:0,sh:line?5:6,gap:line?.7:.85,ch:[F.sheer(fm[i])-.55,line?.42:.24],step:1.4,...(last?{gaff:V.y*(jig?.5:.44),boom:L*(1-fm[i])+L*.055,by:2.3,gt:jig?.49:.27}:{})}});
 K.rig(M,F,{masts,bow:{at:[-L*(line?.03:.045),F.rail(0)-(line?.2:fc?.0:.55)],up:V.up||(line?26:V.rig==="iron"?14:19),len:V.y*(line?.52:.46),jib:V.y*(line?.86:.8),fly:V.y*(line?0:1)||0,r:V.y*.0145},c:{low:line?"#AF9868":"#CBC7B9",up:"#AC8C5C",topd:"#B9B5A7",top:line?C.tar:"#BDB8A8",...V.rc}},{set:o.set});
 if(V.fun){const m=M.part("funnel",V.fun>1?"Funnels":"Funnel",2,[0,L*.14,0]);for(let i=0;i<V.fun;i++){const f=.405+(V.fun>1?(i-.5)*.05:0);fit.funnel(m,X(f),yD(f),yD(f)+L*.095+1,Math.min(1.35,L*.0125),{hi,c:"#2F3438",b:"#C6C2B3",rk:.07})}for(const f of[.375,.437])two(g=>fit.cowl(m,X(f),yD(f),g*B*.2,3.1,.45,"#C6C2B3"))}
 {const m=M.part("boats","Boats",2,[0,L*.15,0]);if(V.dav){fit.davits(m,F,[.34,.455,.66,.9].slice(V.dav<4?1:0),7.4,fit.ropes(F,masts),{hi,up:.7})}else if(V.house){const f=fm[0]+(line?.087:V.house===2?.08:.108),y=yh0(f)+2.28;two(g=>{fit.boat(m,X(f),y,g*B*.1,line?4.6:6.6,{hi});if(hi)for(const d of[-1.5,1.5])bx(m,X(f)+d-.07,X(f)+d+.07,y-.05,y+.35,g*B*.1-.7,g*B*.1+.7,C.wood)});if(!line)fit.davits(m,F,[.68],6.2,[...fit.ropes(F,masts),[L*.86,L]],{hi,up:.5})}else{{const f=lerp(fm[0],fm[1],.34);fit.boat(m,X(f),yh0(.3)+.35,0,5.4,{hi});if(hi)for(const d of[-1.4,1.4])bx(m,X(f)+d-.1,X(f)+d+.1,yh0(.3),yh0(.3)+.42,-.8,.8,C.wood)}}}
 {const m=M.part("anchors","Anchors",2,[L*.08,0,0]);fit.cathead(m,F,line?.06:.07,{c:pal.hull});fit.anchor(m,F,line?.07:.085,F.sheer(.07)-.5,{hi,l:line?2.8:3.6})}
 M.spot("hold","Cargo hold","hold",[X(.45),F.sheer(.45),0],5)}
const dWp=V=>V.white?1.95:V.strake?1.75:1.35;
// ---------- a small iron paddle steamer for rivers, the same at both ends ----------
function ferry(M,P,o){const hi=!M.lite,L=36,B=6.2,T=1.5,Hm=1.75,ps=P.sv||{},hist=!!P.hist,pal={...PAINT.iron,band:"#C6C2B3"},sheer=[[0,Hm+.55],[.2,Hm+.15],[.5,Hm],[.8,Hm+.15],[1,Hm+.55]],big=Math.min(1.5,Math.max(1,(P.kt||1)**.2));
 const ends={stem:[[-1,.05],[0,.012],[1,0]],post:[[-1,.95],[0,.988],[1,1]],eb:[[-1,.42],[0,.38],[1,.34]],er:[[-1,.42],[0,.38],[1,.34]],mb:[[-1,1],[1,1.15]],ns:[[-1,2],[1,2]],ms:[[-1,1],[1,1.15]],wt:[[-1,.02],[1,.03]]};
 const F=K.form({sh:"iron",L,B,T,Hm,yb:.25,ym:.3,p:4,sheer,rails:[],bands:[[.52,pal.hull],[.7,"#C6C2B3"],[1,pal.hull]],decks:[[0,1,-.75]],c:pal,copper:"#6A4F49",th:.02,tw:.16,kw:.12,stemTop:Hm+.5,rudTop:.9,...ends}),H=K.hull(M,F,{names:{keel:"Keel, stems and rudder",bottom:"Flat iron bottom",sides:"Iron hull sides"}}),X=F.x,yD=f=>F.sheer(f)-.75,mid=.5;
 K.strake(H.low,F,.02,.98,f=>F.sheer(f)-.2,f=>F.sheer(f)-.06,C.wood,{n:hi?26:8,e:.12});
 // platforms in front of and behind the paddle boxes, carried out over the water
 const r=2.15,pw=1.9,zi=F.at(.5,Hm).w+.06,zo=zi+pw,ay=1.15;
 {const m=M.part("sponsons","Side platforms",1,[0,5,0]);two(g=>{const o=[[.34,.02],[.40,pw],[.60,pw],[.66,.02]].map(([f,w])=>[X(f),g*(F.at(f,Hm).w+w)]);Arms.t.loft(m,o.map(([x,z])=>[x,Hm-.32,z]),o.map(([x,z])=>[x,Hm-.02,z]),pal.hull,{top:C.deck})})}
 {const m=M.part("cabin","Cabin skylights and companions",2,[0,7,0]);fit.house(m,X(.31),X(.19),1.35,yD(.25),1.5,{hi});fit.house(m,X(.81),X(.69),1.35,yD(.75),1.5,{hi});fit.sky(m,X(.645),X(.585),.9,yD(.6),{hi});two(g=>{for(const f of[.14,.86])bx(m,X(f)-1.3,X(f)+1.3,yD(f),yD(f)+.45,g*1.3-.22,g*1.3+.22,C.wood);if(hi)for(const f of[.25,.75])bx(m,X(f)-2,X(f)+2,yD(f),yD(f)+.45,g*(F.at(f,Hm).w-.55)-.2,g*(F.at(f,Hm).w-.55)+.2,C.wood)});if(hi){fit.bitts(m,X(.07),yD(.07),.35);fit.bitts(m,X(.93),yD(.93),.35)}}
 {const m=M.part("engine","Engine and boiler casing",2,[0,6,0]);bx(m,X(.56),X(.42),yD(.5)-.02,yD(.5)+1.15,-1.15,1.15,"#3A4046");if(hi){fit.grating(m,X(.55),X(.505),.75,yD(.5)+1.15,{hi});for(const g of[1,-1])bx(m,X(.535),X(.52),yD(.5)+1.1,yD(.5)+1.9,g*.55-.12,g*.55+.12,C.steel)}}
 // paddle wheels: two rims, spokes and flat boards
 two(g=>{const z=g*(zi+pw*.5),m=M.part("wheel"+(g>0?"R":"L"),g>0?"Right paddle wheel":"Left paddle wheel",2,[0,0,g*6],{at:[X(mid),ay,z],spin:"z",rps:.35,bare:1}),n=hi?12:8,R_=r*.9,id=K.I();for(let i=0;i<n;i++){const a=i/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a),a2=(i+1)/n*Math.PI*2;const b=pw*.36,t=[-s*.05,c*.05],q=(k,w,e)=>[c*k+t[0]*e,s*k+t[1]*e,w];for(const e of[1,-1])m.quad(q(R_*.7,-b,e),q(R_*.7,b,e),q(R_,b,e),q(R_,-b,e),C.wood2,id+i%2,[t[0]*e,t[1]*e,0]);for(const w of hi?[-b,b]:[0]){tb(m,[0,0,w],[c*R_*.95,s*R_*.95,w],.05,"#7A4B40",3);tb(m,[c*R_*.8,s*R_*.8,w],[Math.cos(a2)*R_*.8,Math.sin(a2)*R_*.8,w],.06,"#7A4B40",3)}}tb(m,[0,0,-pw*.45],[0,0,pw*.45],.16,C.steel,6)});
 {const m=M.part("boxes","Paddle boxes",2,[0,8,0]);two(g=>{const n=hi?16:8,R=r*1.06,id=K.I(),a0=-.02,z0=g*zi,z1=g*zo,P_=t=>[X(mid)+R*Math.cos(t),Math.max(Hm-.02,ay+R*Math.sin(t))];for(let i=0;i<n;i++){const a=lerp(a0,Math.PI-a0,i/n),b=lerp(a0,Math.PI-a0,(i+1)/n),p=P_(a),q=P_(b),c=[X(mid),Hm-.02];m.quad([p[0],p[1],z0],[q[0],q[1],z0],[q[0],q[1],z1],[p[0],p[1],z1],pal.hull,id,[Math.cos((a+b)/2),Math.sin((a+b)/2),0]);m.tri([c[0],c[1],z1],[p[0],p[1],z1],[q[0],q[1],z1],i%2?"#C6C2B3":"#B5B1A2",id+1,[0,0,g]);m.tri([c[0],c[1],z0],[p[0],p[1],z0],[q[0],q[1],z0],"#C6C2B3",id+1,[0,0,-g])}
   // sides below the box carry the outer end of the shaft
   bx(m,X(mid)-r*1.05,X(mid)+r*1.05,Hm-.34,Hm,Math.min(z1,z1-g*.12),Math.max(z1,z1-g*.12),pal.hull)})}
 {const m=M.part("bridge","Bridge between the paddle boxes",2,[0,8,0]),y=ay+r*1.06;bx(m,X(mid)-.75,X(mid)+.75,y-.12,y+.06,-zo+.1,zo-.1,C.wood);if(hi)for(const d of[-.7,.7]){const n=12;for(let i=0;i<=n;i++){const z=lerp(-zo+.15,zo-.15,i/n);tb(m,[X(mid)+d,y,z],[X(mid)+d,y+1,z],.035,C.iron,3)}for(const h of[.5,1])tb(m,[X(mid)+d,y+h,-zo+.15],[X(mid)+d,y+h,zo-.15],.035,C.iron,3)}fit.wheel(m,X(mid)-.2,y+.06,{hi})}
 {const m=M.part("funnel","Funnel",2,[0,11,0]);fit.funnel(m,X(.445),yD(.44)+1.1,yD(.44)+9.6,.52,{hi,c:"#2F3438",b:"#3A4046",rk:.03})}
 {const m=M.part("mast","Mast",2,[0,11,0]),f=.17,y=yD(f);tb(m,[X(f),y-.3,0],[X(f)-.5,y+11.5,0],.14,"#AC8C5C",hi?8:5,.08);two(g=>tb(m,[X(f)-.45,y+9.8,0],[X(f)-1.2,Hm+.3,g*(F.at(f,Hm).w-.1)],.05,C.rope,3));tb(m,[X(f)-.45,y+9.8,0],[X(.01),F.sheer(.01)+.1,0],.05,C.rope,3);const f2=.9;tb(m,[X(f2),yD(f2)-.1,0],[X(f2),yD(f2)+3.4,0],.07,"#AC8C5C",5,.05)}
 if(hi||1){const m=M.part("rails","Deck rails and seats",2,[0,5,0]);if(hi)for(const[a,b]of[[.03,.335],[.665,.97]])two(g=>{const n=12;for(let i=0;i<=n;i++){const f=lerp(a,b,i/n),p=F.at(f,F.sheer(f));tb(m,[p.x,p.y,g*(p.w-.1)],[p.x,p.y+.75,g*(p.w-.1)],.035,C.iron,3);if(i<n){const f2=lerp(a,b,(i+1)/n),q=F.at(f2,F.sheer(f2));for(const h of[.4,.75])tb(m,[p.x,p.y+h,g*(p.w-.1)],[q.x,q.y+h,g*(q.w-.1)],.035,C.iron,3)}}});fit.boat(m,X(.875),yD(.87)+.3,0,3.4,{hi})}}
// ---------- the giant iron liner: six masts, five funnels, paddles and a screw ----------
function giant(M,P,o){const hi=!M.lite,S=P.sv||{},L=207,B=25.3*(S.hull==="beamy"?1.07:S.hull==="fine"?.94:1),T=8.5,Hm=9.6,pal={...PAINT.iron,inn:"#B7B3A4"},sheer=[[0,Hm+.9],[.2,Hm+.2],[.5,Hm],[.8,Hm+.2],[1,Hm+.9]],str={stem:S.bow==="clip"?[[-1,.05],[0,.03],[.6,.02],[1,0]]:[[-1,.035],[0,.008],[1,0]],eb:S.bow==="blunt"?[[-1,.34],[0,.28],[1,.22]]:[[-1,.42],[0,.36],[1,.3]]};
 const F=K.form({sh:"iron",L,B,T,Hm,yb:.5,sheer,rails:[],bands:[[.9,pal.hull],[.94,"#C6C2B3"],[1,pal.hull]],decks:[[0,1,-1.3]],c:pal,copper:"#6A4F49",th:.02,tw:.3,kw:.3,stemTop:Hm+.8,...str}),H=K.hull(M,F,{names:{keel:"Keel, stem and rudder",bottom:"Double iron bottom",sides:"Iron hull sides"}}),X=F.x,yD=f=>F.sheer(f)-1.3,mid=.47,r=8.4,pw=4.2,ay=3.4,zi=F.at(mid,Hm).w+.1,zo=zi+pw;
 if(hi)K.ports(H.low,F,gunRow(.07,.37,26),f=>F.sheer(f)-3.1,.5,.5,{hi,c:C.glass}),K.ports(H.low,F,gunRow(.57,.93,30),f=>F.sheer(f)-3.1,.5,.5,{hi,c:C.glass}),K.ports(H.low,F,gunRow(.09,.37,24),f=>F.sheer(f)-5.4,.5,.5,{hi,c:C.glass}),K.ports(H.low,F,gunRow(.57,.91,28),f=>F.sheer(f)-5.4,.5,.5,{hi,c:C.glass});
 two(g=>{const z=g*(zi+pw*.5),m=M.part("wheel"+(g>0?"R":"L"),g>0?"Right paddle wheel":"Left paddle wheel",2,[0,0,g*18],{at:[X(mid),ay,z],spin:"z",rps:.16,bare:1}),n=hi?24:10,R=r*.92,id=K.I(),b=pw*.4;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,a2=(i+1)/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a);for(const e of[1,-1]){const q=(k,w)=>[c*k-s*.08*e,s*k+c*.08*e,w];m.quad(q(R*.84,-b),q(R*.84,b),q(R,b),q(R,-b),C.wood2,id+i%2,[-s*e,c*e,0])}for(const w of hi?[-b,b]:[0]){tb(m,[0,0,w],[c*R*.96,s*R*.96,w],.13,"#7A4B40",3);tb(m,[c*R*.88,s*R*.88,w],[Math.cos(a2)*R*.88,Math.sin(a2)*R*.88,w],.16,"#7A4B40",3)}}tb(m,[0,0,-pw*.47],[0,0,pw*.47],.6,C.steel,8)});
 {const m=M.part("boxes","Paddle boxes",2,[0,26,0]);two(g=>{const n=hi?20:9,R=r*1.05,id=K.I(),z0=g*zi,z1=g*zo,P_=t=>[X(mid)+R*Math.cos(t),ay+R*Math.sin(t)],t0=Math.asin((Hm-3.4-ay)/R);for(let i=0;i<n;i++){const a=lerp(t0,Math.PI-t0,i/n),b=lerp(t0,Math.PI-t0,(i+1)/n),p=P_(a),q=P_(b),c=[X(mid),Hm-3.4];m.quad([p[0],p[1],z0],[q[0],q[1],z0],[q[0],q[1],z1],[p[0],p[1],z1],pal.hull,id,[Math.cos((a+b)/2),Math.sin((a+b)/2),0]);m.tri([c[0],c[1],z1],[p[0],p[1],z1],[q[0],q[1],z1],i%2?"#3A4046":"#333A3F",id+1,[0,0,g]);m.tri([c[0],c[1],z0],[p[0],p[1],z0],[q[0],q[1],z0],"#3A4046",id+1,[0,0,-g])}})}
 {const m=M.part("houses","Skylights and deckhouses",2,[0,26,0]),w=2.6;for(const[a,b]of[[.13,.18],[.205,.255],[.3,.34],[.385,.43],[.505,.545],[.585,.63],[.68,.73],[.77,.82]])fit.house(m,X(b),X(a),w,yD(a),2.5,{hi});if(hi)for(const f of[.09,.275,.36,.655,.75,.875])fit.hatch(m,X(f)-2,X(f)+2,1.8,yD(f));fit.capstan(m,X(.055),yD(.055),{hi});fit.sky(m,X(.93),X(.9),1.4,yD(.91),{hi})}
 {const m=M.part("bridge","Bridge between the paddle boxes",2,[0,26,0]),y=ay+r*1.05;bx(m,X(mid)-1.2,X(mid)+1.2,y-.2,y+.05,-zo+.3,zo-.3,C.wood);two(g=>{for(const d of[-1,1])tb(m,[X(mid)+d,yD(mid),g*3.4],[X(mid)+d,y-.1,g*3.4],.16,C.iron,5)});if(hi)for(const d of[-1.15,1.15])for(const h of[.55,1.1])tb(m,[X(mid)+d,y+h,-zo+.3],[X(mid)+d,y+h,zo-.3],.06,C.iron,3)}
 [.235,.35,.45,.565,.655].forEach((f,i)=>{const m=M.part("funnel"+i,["First","Second","Third","Fourth","Fifth"][i]+" funnel",2,[0,40,0]);fit.funnel(m,X(f),yD(f),yD(f)+18,1.45,{hi,c:"#B5A888",b:"#C6C2B3"})});
 const fm=[.115,.285,.405,.525,.745,.845],ht=[39,47,49,42,39,35],nm=["First mast","Second mast","Third mast","Fourth mast","Fifth mast","Sixth mast"];
 const masts=fm.map((f,i)=>{const sq=i===1||i===2;return{id:"m"+i,n:nm[i],f,y0:yD(f),y1:ht[i],rk:.03,k:"iron",yd:sq?[32,24.5,18]:[],fa:!sq,top3:0,fat:1.5,sh:5,gap:1.1,ch:[F.sheer(f)-.5,.15],step:1,gaff:sq?0:9,boom:sq?0:i===5?17:13,by:3.2,gt:.49}});K.rig(M,F,{masts,bow:0,stem:1,nohead:1,c:{low:"#B5A888",up:"#AC8C5C"}},{set:o.set});
 {const m=M.part("boats","Boats",2,[0,24,0]);fit.davits(m,F,[.16,.22,.28,.34,.6,.66,.72,.78,.84],8.6,[...fit.ropes(F,masts),[(mid-.05)*L,(mid+.05)*L]],{hi,up:1.1})}
 M.spot("hold","Cargo hold","hold",[X(.3),Hm,0],8)}

const isWar=P=>P.cfg===53;
return{n:"Sailing ships",on:P=>P.seg==="ship"&&(P.cfg===53||(P.cfg===46||P.cfg===50||P.cfg===51)&&P.yr<1870),
 build(M,P,o={}){Sea.arms(M,P);const set=o.livery==="sails"||o.sails==="set"||P.sails==="set",q={set};
  if(isWar(P)){const r=P.hist&&NAMES.find(n=>P.name.includes(n[0]));war(M,r?{...WAR[r[1]],...r[2]}:pick(P),q)}
  else merchant(M,P,q);
  M.arms.done();K.finish(M,P.L)}}});
