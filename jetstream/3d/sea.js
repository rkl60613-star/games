// f = how far back from the bow (0 to 1), w = meters out from the middle (+ starboard), y = meters above the water.
const Sea=(()=>{
const {lerp,cl,curve,Mesh,rev,man}=Kit,{sym,loft,pr,cy,hz,bx,two,tb,lid,disc,band,walls,I,TAU,RAD}=Arms.t;
const KINDS=[{id:"main",n:"Main guns",c:"#F08A1D",d:"#A85A0E"},{id:"sec",n:"Secondary guns",c:"#2F78D8",d:"#1D4F96"},{id:"light",n:"Small guns",c:"#F3D33E",d:"#A88C14"},{id:"launch",n:"Missile launchers",c:"#A06BDB",d:"#6A3DA3"},{id:"dir",n:"Aiming gear",c:"#4CC8DA",d:"#25818F"}];
const KC={};for(const k of KINDS)KC[k.id]=k;
// deck shapes: share of full width at each point along the ship
const PLAN={
 pre:[[0,.03],[.03,.16],[.06,.28],[.1,.43],[.15,.6],[.2,.73],[.27,.87],[.35,.95],[.45,1],[.55,1],[.65,.97],[.75,.88],[.83,.74],[.9,.55],[.95,.36],[.98,.19],[1,.05]],
 us:[[0,.03],[.03,.15],[.06,.27],[.1,.42],[.15,.59],[.2,.73],[.27,.87],[.35,.96],[.45,1],[.58,1],[.68,.97],[.77,.9],[.85,.76],[.91,.59],[.955,.4],[.985,.22],[1,.05]],
 fr:[[0,.03],[.04,.13],[.08,.3],[.12,.48],[.18,.66],[.25,.82],[.35,.95],[.45,1],[.55,1],[.66,.95],[.76,.84],[.85,.65],[.92,.42],[.97,.2],[1,.04]],
 dn:[[0,.03],[.03,.15],[.06,.27],[.1,.43],[.15,.59],[.2,.71],[.28,.85],[.38,.96],[.48,1],[.6,1],[.7,.96],[.8,.84],[.88,.64],[.94,.43],[.975,.25],[1,.06]],
 ru:[[0,.03],[.03,.17],[.06,.33],[.1,.5],[.15,.67],[.2,.79],[.28,.92],[.38,.99],[.48,1],[.64,1],[.74,.96],[.82,.86],[.9,.64],[.95,.44],[.98,.27],[1,.06]],
 fast:[[0,.02],[.03,.15],[.08,.24],[.13,.38],[.165,.54],[.2,.69],[.24,.78],[.28,.84],[.325,.9],[.38,.97],[.42,1],[.75,1],[.8,.99],[.865,.95],[.914,.86],[.963,.68],[.988,.49],[1,.24]],
 nel:[[0,.02],[.03,.11],[.06,.21],[.1,.34],[.15,.48],[.2,.61],[.3,.82],[.4,.95],[.5,1],[.6,1],[.7,.97],[.8,.83],[.9,.53],[.95,.34],[.98,.19],[1,.06]],
 yam:[[0,.03],[.017,.2],[.05,.34],[.096,.47],[.175,.63],[.254,.81],[.333,.93],[.41,.99],[.46,1],[.72,1],[.78,.98],[.84,.93],[.88,.86],[.92,.72],[.955,.53],[.985,.3],[1,.08]],
 mod:[[0,.02],[.02,.1],[.05,.21],[.1,.38],[.15,.54],[.2,.68],[.26,.82],[.32,.92],[.39,.985],[.45,1],[.84,1],[.93,.97],[1,.93]],
 dd:[[0,.02],[.03,.09],[.07,.24],[.12,.44],[.18,.65],[.25,.83],[.33,.95],[.42,1],[.72,1],[.83,.965],[.92,.91],[1,.85]],
 dd0:[[0,.02],[.03,.11],[.07,.25],[.12,.42],[.18,.6],[.26,.79],[.35,.93],[.45,1],[.6,1],[.72,.95],[.82,.84],[.9,.68],[.96,.45],[1,.12]],
 cru:[[0,.02],[.03,.12],[.07,.26],[.12,.44],[.18,.63],[.25,.8],[.33,.93],[.42,1],[.68,1],[.78,.95],[.87,.83],[.94,.62],[.98,.38],[1,.14]],
 cvh:[[0,.02],[.03,.13],[.07,.3],[.12,.5],[.18,.7],[.25,.87],[.33,.97],[.42,1],[.78,1],[.88,.96],[.95,.9],[1,.84]],
 box:[[0,.06],[.02,.3],[.05,.58],[.09,.82],[.14,.96],[.2,1],[.84,1],[.92,.94],[.97,.84],[1,.74]],
 sail:[[0,.1],[.015,.34],[.04,.58],[.08,.79],[.13,.92],[.2,.985],[.3,1],[.66,1],[.8,.96],[.9,.86],[.96,.76],[1,.68]],
 clip:[[0,.03],[.04,.17],[.09,.37],[.15,.58],[.23,.79],[.33,.94],[.43,1],[.6,1],[.73,.95],[.84,.82],[.92,.66],[.97,.52],[1,.42]],
 boat:[[0,.03],[.05,.26],[.12,.52],[.2,.74],[.3,.9],[.42,.99],[.55,1],[.85,.97],[1,.92]],
 mon:[[0,.04],[.04,.3],[.1,.6],[.18,.83],[.28,.96],[.38,1],[.62,1],[.72,.96],[.82,.83],[.9,.6],[.96,.3],[1,.04]],
 dunk:[[0,.03],[.03,.14],[.06,.23],[.1,.34],[.15,.48],[.2,.61],[.3,.83],[.4,.97],[.5,1],[.6,.97],[.7,.87],[.8,.69],[.9,.44],[.95,.3],[.98,.18],[1,.06]]};
// how the waterline compares with the deck edge, for each kind of hull
const WET={pre:[[0,.95],[.3,1.02],[.7,1.02],[1,.85]],us:[[0,.95],[.3,1.01],[.7,1.01],[1,.8]],fr:[[0,1],[.3,1.02],[.7,1.02],[1,.9]],dn:[[0,.7],[.1,.78],[.22,.92],[.35,1],[.75,1],[.9,.9],[1,.7]],ru:[[0,.75],[.1,.85],[.25,1],[.75,1],[.9,.88],[1,.7]],fast:[[0,.15],[.08,.45],[.16,.66],[.25,.84],[.36,.97],[.45,1],[.8,1],[.9,.84],[1,.4]],yam:[[0,.1],[.05,.42],[.1,.56],[.18,.74],[.28,.9],[.4,1],[.76,1],[.88,.86],[.95,.72],[1,.4]],mod:[[0,.1],[.05,.45],[.1,.58],[.18,.74],[.3,.9],[.42,.98],[.85,.98],[1,.92]],nel:[[0,.5],[.1,.72],[.25,.92],[.4,1],[.75,1],[.9,.88],[1,.6]],dd:[[0,.1],[.05,.42],[.1,.56],[.18,.72],[.3,.88],[.42,.97],[.75,.99],[.9,.95],[1,.9]],dd0:[[0,.35],[.1,.66],[.2,.82],[.34,.96],[.5,1],[.75,.98],[.9,.9],[1,.7]],cru:[[0,.2],[.08,.5],[.16,.7],[.26,.88],[.4,1],[.75,1],[.9,.88],[1,.6]],cvh:[[0,.08],[.05,.36],[.12,.56],[.2,.72],[.3,.87],[.42,.97],[.8,.98],[.92,.92],[1,.86]],box:[[0,.4],[.06,.72],[.14,.92],[.24,1],[.85,1],[.94,.94],[1,.84]],sail:[[0,.9],[.1,1],[.3,1.06],[.7,1.06],[.9,.98],[1,.5]],clip:[[0,.4],[.1,.72],[.24,.9],[.4,1],[.7,1],[.88,.9],[1,.5]],boat:[[0,.2],[.15,.6],[.35,.85],[.6,.94],[1,.94]],mon:[[0,.9],[.3,.98],[.7,.98],[1,.9]],dunk:[[0,.35],[.1,.6],[.22,.82],[.36,1],[.78,1],[.9,.85],[1,.5]]};

function lines(S){const{L,B,T}=S,hb=B/2,CX=L/2,secs=S.dk.map(d=>({a:d[0]*L,b:d[1]*L,c:curve(d[2].map(([f,h])=>[f*L,h]))})),end=secs[secs.length-1];
 const top=s=>{for(const q of secs)if(s<q.b)return q.c(s);return end.c(s)};
 const pc=curve(PLAN[S.pl]),wc=curve(WET[S.pl]),th=S.th||0,bump=curve([[0,.1],[.15,.6],[.3,1],[.75,1],[.9,.7],[1,.3]]);
 const t0=top(0),bow=S.bow,ds=bow.k==="ram"?bow.ds:0,tip=bow.k==="ram"?-(bow.y??3):0,ke=bow.ke||L*.1;
 const hiB=bow.hi?curve(bow.hi):bow.k==="ram"?curve([[0,tip],[ds*.25,tip+1.5],[ds*.55,tip*.25+.6],[ds*.82,top(ds)*.55],[ds,top(ds)]]):null;
 const loB=bow.k==="ram"?curve(bow.lo||[[0,tip],[ds*.6,tip-1.1],[ds*.6+2.4,lerp(tip,-T,.5)],[ke*.62,-T*.93],[ke,-T]]):curve([[0,t0],[bow.r*.55,t0*.42],[bow.r,0],[bow.r*1.25+.6,-T*.42],[bow.r*1.5+2,-T*.78],[ke,-T]]);
 const st=S.stern||"old",os=st==="old"?1.3:0;
 const loS=st==="old"?curve([[L*.86,-T],[L-7.5,-T*.9],[L-6,-T*.52],[L-4.2,-2.1],[L-2,-.9],[L-.7,.6],[L,2]]):st==="flat"?curve([[L*.8,-T],[L*.88,-T*.74],[L*.94,-T*.34],[L*.985,-.7],[L,-.4]]):curve([[L*.76,-T],[L*.85,-T*.72],[L*.92,-T*.34],[L*.965,-.9],[L-2.2,.6],[L-.6,2.4],[L,top(L-.1)*.72]]);
 const lo=s=>s<ke?loB(s):s>L*.75?loS(s):-T, de=L-os, hi=s=>s<ds?hiB(s):s>de?lerp(top(de),2.4,Math.pow((s-de)/os,2)):top(s);
 const D=s=>{const f=s/L,c=s<ds?0:Math.min(1,Math.pow((s-ds)/3.2+.01,.62)),e=s>de?.0:Math.min(1,Math.pow((de-s)/3.4+.03,.5));return hb*pc(f)*(1-th*bump(f))*c*e};
 const W=s=>{const f=s/L,e=Math.min(1,Math.pow((L-s)/3.4+.02,.5));return Math.min(hb,hb*pc(f)*wc(f))*e};
 const fp=curve([[0,1],[L*.08,1.25],[L*.2,2],[L*.35,3.6],[L*.5,5],[L*.68,4],[L*.82,2.2],[L*.92,1.5],[L,1.2]]);
 const we=s=>s<ds?lerp(.12,Math.max(.5,W(ds)*.8),s/ds):lerp(Math.max(D(de-.05),1.2),.3,cl((s-de)/os,0,1));
 const half=(s,y)=>{const t=top(s),h=hi(s),k=lo(s);if(s<ds||s>de){const m=(h+k)/2,r=Math.max(.01,(h-k)/2);return we(s)*Math.sqrt(Math.max(0,1-((y-m)/r)**2))}
  if(k>=0)return D(s)*Math.pow(cl((y-k)/Math.max(.01,t-k),0,1),.62);
  if(y>=0)return lerp(W(s),D(s),Math.pow(cl((y-(th>.1?1.6:0))/(t-(th>.1?1.6:0)),0,1),th>.1?.85:1.15));
  return W(s)*Math.pow(Math.max(0,1-Math.pow(cl(y/k,0,1),fp(s))),1/fp(s))};
 return{L,CX,top,hi,lo,D,W,half,ds,de,secs,T}}

// one paint scheme: hull, upperworks, funnels and masts
const GRAY={k:{hull:"#848F98",hull2:"#737E87",wall:"#98A3AB",wall2:"#89949D",top:"#66717A",fun:"#8B969F",mast:"#7F8A93"}};
const mix=(a,b,t)=>"#"+[1,3,5].map(i=>Math.round(lerp(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),t)).toString(16).padStart(2,"0")).join("");
const NAVY={uk:["#7E8991","#929DA5"],us:["#949EA6","#A5AFB6"],jp:["#78838B","#8B969E"],fr:["#87929B","#9BA6AE"],de:["#98A1A7","#AAB3B8"],ru:["#838D92","#98A3A8"]};
const PERIOD={uk:["#343A40","#CFCCC1","#B9A273"],us:["#D5D6D1","#BFAA80","#BFAA80"],jp:["#343A40","#CFCCC1","#B9A273"],fr:["#3A4046","#B9B39F","#B9B39F"],de:["#CFD1CC","#BBA67B","#BBA67B"]};
function paint(S,period){const p=period&&S.yr<1904&&PERIOD[S.nv],n=NAVY[S.nv],h=p?p[0]:n[0],u=p?p[1]:n[1],f=p?p[2]:mix(n[0],n[1],.4);
 return{hull:h,hull2:mix(h,"#20262C",p?.12:.16),wall:u,wall2:mix(u,"#30383F",.14),top:p?mix(u,"#4A4238",.34):mix(u,"#30383F",.42),fun:f,mast:mix(f,"#30383F",.08),cap:"#353C43",deck:"#AE9468",edge:p?"#7D7362":mix(h,"#30383F",.3),steel:"#59626A",dark:"#2A3138",glass:"#26333F",boot:"#23292F",anti:"#6E4A44",boat:p?"#D9D6CB":"#A9B2B8",cover:"#8C8571",bronze:"#B98A35",lou:"#555F68",p:!!p}}

// M: the model. S: the hull and its numbers. draw(b) adds everything above the deck. Call b.sec() before each block, funnel, mast or gun group
function ship(M,S,draw,o={}){const hi=!M.lite,K={...paint(S,o.period),...(S.yr>=1946&&!S.wood?{deck:"#5E676F",edge:"#6B757D"}:{}),...(S.colors||{})},H=lines(S),{L,CX,T}=H,hull=M.part("bottom","Keel and bottom",0,[0,-3,0]),side=M.part("sides","Hull sides",1,[0,L*.05,0]),dk=M.part("deck","Decks",1,[0,L*.12,0]),P=new Mesh(),X=f=>CX-f*L,pt=(f,y,w)=>[CX-f*L,y,w],cnt={};
 const ps=(s,y,w)=>[CX-s,y,w],out=a=>sym(a.map(([f,w])=>[X(f),w])),dkY=f=>H.top(cl(f*L,H.ds,H.de-.05));let B=dk,A=dk;
 // ---------- hull ----------
 {const St=[];const n0=hi?14:5;if(H.ds)for(let i=0;i<=(hi?7:3);i++)St.push(lerp(.01,H.ds-.02,(i/(hi?7:3))**1.2));for(let i=0;i<=n0;i++)St.push(lerp(H.ds+.02,L*.13,(i/n0)**1.35));const step=hi?L/46:L/16;for(let s=L*.13+step;s<L*.93;s+=step)St.push(s);for(let i=0;i<=(hi?10:4);i++)St.push(lerp(L*.935,H.de-.02,(i/(hi?10:4))**.8));if(H.de<L)for(const k of hi?[.15,.4,.65,.85,1]:[.5,1])St.push(lerp(H.de,L-.005,k));for(const q of H.secs.slice(0,-1)){St.push(q.b-.01,q.b+.01)}{let k=H.lo(H.ds+.05);for(let s=H.ds+.1;s<H.de;s+=.05){const v=H.lo(s);if(v<0!==k<0)St.push(s-.05,s);k=v}}St.sort((a,b)=>a-b);
  const U=hi?7:3,V=hi?6:3,BT=.7;
  for(const g of[1,-1]){const R_=St.map(s=>{const k=H.lo(s),t=H.hi(s),r=[];for(let j=0;j<=U;j++){const y=k<0?Math.min(t,0)+(k-Math.min(t,0))*(1-(j/U)**1.35):k;r.push(ps(s,y,g*H.half(s,y)))}const b0=Math.max(k,0);for(let j=0;j<=V;j++){const y=t<=.01?t:j?lerp(Math.max(b0,Math.min(BT,t)),t,j/V):Math.min(t,Math.max(b0,Math.min(BT,t)));r.push(ps(s,y,g*H.half(s,y)))}return r}),rf=i=>ps(St[i],(H.lo(St[i])+H.hi(St[i]))/2,0);hull.grid(R_.map(r=>r.slice(0,U+2)),rf,(i,j)=>j<U?[S.copper||K.anti,2]:[K.boot,3],2);side.grid(R_.map(r=>r.slice(U+1)),rf,(i,j)=>S.band&&S.band(j/(V-1),St[i]/L)||[K.hull,1],1)}
  // close the very end
  {const s=L-.005,k=H.lo(s),t=H.hi(s);if(st2(S))for(let j=0;j<6;j++){const a=lerp(k,t,j/6),b=lerp(k,t,(j+1)/6);(b>.3?side:hull).quad(ps(s,a,-H.half(s,a)),ps(s,a,H.half(s,a)),ps(s,b,H.half(s,b)),ps(s,b,-H.half(s,b)),K.hull,1,[-1,0,0])}}
  if(S.bulb&&hi){const[x0,r,y]=S.bulb;rev(hull,[[CX-x0,.05],[CX-x0-r*.35,r*.55],[CX-x0-r*1.1,r*.92],[CX-x0-r*2.4,r],[CX-x0-r*4.4,r*.8],[CX-x0-r*7,r*.3],[CX-x0-r*8,.05]],K.anti,5,16,y,0)}
 // armor belt: a strip standing a little proud of the side
  if(S.belt){const[f0,f1,y1,c]=S.belt,id=I(),n=hi?26:8;for(const g of[1,-1])for(let i=0;i<n;i++){const a=lerp(f0,f1,i/n)*L,b=lerp(f0,f1,(i+1)/n)*L,e=.16,q=(s,y,d)=>ps(s,y,g*(H.half(s,y)+d)),y0=.72;side.quad(q(a,y0,e),q(b,y0,e),q(b,y1,e),q(a,y1,e),c||K.hull2,id,[0,0,g]);side.quad(q(a,y1,e),q(b,y1,e),q(b,y1,-.1),q(a,y1,-.1),K.hull,id,[0,1,0])}}
  // decks, with a gray gutter round the planking
  H.secs.forEach((q,n)=>{const a=Math.max(q.a,H.ds+.02),b=Math.min(q.b,H.de)-.011,N=Math.max(3,Math.round((b-a)/(hi?4:12))),S_=[];for(let i=0;i<=N;i++)S_.push(lerp(a,b,i/N));if(n===0)for(const d of[.4,1.1,2.2])S_.push(a+d);if(n===H.secs.length-1)for(const d of[.3,1,2.2])S_.push(b-d);S_.sort((x,y)=>x-y);const i1=I(),i2=I(),i3=I();
   for(let i=0;i<S_.length-1;i++){const s=S_[i],e=S_[i+1],m=(s+e)/2/L,ys=q.c(s),ye=q.c(e),d0=H.D(s),d1=H.D(e),g=.55,steel=(S.steel||[]).some(([u,v])=>m>u&&m<v),u0=Math.max(0,d0-g),u1=Math.max(0,d1-g);dk.quad(ps(s,ys-.02,-u0),ps(e,ye-.02,-u1),ps(e,ye-.02,u1),ps(s,ys-.02,u0),steel?K.steel:K.deck,steel?i3:i1,[0,1,0]);two(k=>dk.quad(ps(s,ys-.02,k*u0),ps(e,ye-.02,k*u1),ps(e,ye-.02,k*d0*0+k*d1),ps(s,ys-.02,k*d0),K.edge,i2,[0,1,0]))}
   if(n){const s=q.a,y0=Math.min(q.c(s),H.secs[n-1].c(s)),y1=Math.max(q.c(s),H.secs[n-1].c(s)),w=H.D(s-.02);dk.quad(ps(s,y0,-w),ps(s,y0,w),ps(s,y1,w),ps(s,y1,-w),K.wall2,I(),[q.c(s)<H.secs[n-1].c(s)?-1:1,0,0])}});
  // rudder, shafts, propellers
  if(hi){const r=S.rud||1,sh=S.sh||2;const rs=S.stern&&S.stern!=="old"?L*.955:L-5.6,ry=Math.min(-1,H.lo(rs+1.5)+.6);(r===2?[-3.2,3.2]:[0]).forEach(w=>{const q=[[rs,ry],[rs+5,ry+.2],[rs+4.6,-T*.86],[rs+.4,-T*.9]];two(g=>hull.quad(...q.map(([s,y])=>ps(s,y,w+g*.3)),K.anti,I(),[0,0,g]));hull.quad(ps(rs+5,ry,w-.3),ps(rs+5,ry,w+.3),ps(rs+4.6,-T*.86,w+.3),ps(rs+4.6,-T*.86,w-.3),K.anti,I(),[-1,0,0])});
   const pr_=(s,w,y,R)=>{tb(hull,ps(s-16,y+1,w*.86),ps(s,y,w),.28,K.anti,6);tb(hull,ps(s-2.4,y,w),ps(s-2.9,Math.min(-.5,H.lo(s-3)+.8),w*.7),.2,K.anti,4);rev(hull,[[CX-s+.5,.45],[CX-s-.7,.4],[CX-s-1.5,.03]],K.bronze,I(),8,y,w);const id=I();for(let b=0;b<4;b++){const a=b*TAU/4+.4,u=[Math.sin(a),Math.cos(a)],v=[Math.cos(a),-Math.sin(a)],q=(r,t,x)=>[CX-s+x,y+u[0]*r+v[0]*t,w+u[1]*r+v[1]*t];hull.quad(q(.35,-.3,.25),q(.35,.3,-.25),q(R,R*.34,-.25),q(R,-R*.28,.25),K.bronze,id,[1,0,0])}};
   const R=sh>2?2:2.5,y=-T*.62;if(sh===2)two(g=>pr_(rs-1.8,g*Math.min(4,S.B*.17),y,R));else if(sh===3){two(g=>pr_(rs-5,g*S.B*.22,y,R));pr_(rs-1.2,0,y,R)}else if(sh===1)pr_(rs-1.2,0,y,R);else two(g=>{pr_(rs-2.4,g*S.B*.11,y-.2,R);pr_(rs-15,g*S.B*.25,y,R)})}}
 // ---------- parts ----------
 const b={f:f=>X(f),top:dkY,K,S,L,M,
  // start a new section: everything after this goes into it, until the next one. from: where the crane brings it in from
  sec(id,name,from,opt){B=A=M.part(id,name,opt&&opt.st!==undefined?opt.st:2,from||[0,Math.max(12,L*.16),0],opt);b.B=b.A=B;return B},
  get mesh(){return B},side,hull,dk,ps,half:H.half,deckW:H.D,
  // any armory weapon at true size. deg: which way it points, 0 is the bow, 90 starboard. mirror it to the other side when w isn't 0
  weapon(id,f,w=0,y,deg=0,p={}){two(g=>{if(!w&&g<0)return;if(p.one&&g<0)return;const Y=y===undefined?dkY(f):y;if(hi||p.big)A.stamp(tint(BG.full(id,p.raise)),X(f),Y,w*g,-deg*g*RAD);else{const q=BG.full(id,p.raise),k=Math.min(3.2,.5+(Math.max(...q.p.filter((v,i)=>i%3===2&&i<3000))||1));bx(A,X(f)-k*.9,X(f)+k*.9,Y,Y+k*1.1,w*g-k*.8,w*g+k*.8,GC.g);if(p.brl){const a=deg*g*RAD;tb(A,[X(f),Y+k*.7,w*g],[X(f)+p.brl*Math.cos(a),Y+k*.9,w*g+p.brl*Math.sin(a)],.16,GC.g,4)}}add(p.kind||"light",p.n||id,id);M.spot((p.id||id)+(g<0?"_p":""),p.n||(Arms.LIST.find(z=>z.id===id)||{}).n||id,p.kind||"light",[X(f),Y,w*g],p.tall||9)})},
  // a flat rectangle of paint on a deck
  paint(f0,f1,w0,w1,y,c,id){B.quad([X(f0),y,w0],[X(f1),y,w0],[X(f1),y,w1],[X(f0),y,w1],c,id||I(),[0,1,0])},
  blk(a,y0,y1,p={}){const i=p.i===undefined?.25:p.i,top=p.up?out(p.up):out(a.map(([f,w],n)=>[f+(n===0?i/L:n===a.length-1?-i/L:0),Math.max(0,w-(w>.01?i:0))]));pr(B,out(a),y0,y1,p.c||K.wall,{o1:top,top:p.top||K.top})},
  house(f0,f1,w,y0,y1,p={}){b.blk([[f0,0],[f0,w*.86],[f0+.6/L,w],[f1,w],[f1,0]],y0,y1,{i:.12,...p});if(p.win){const h=Math.min(.95,(y1-y0)*.42),y=y1-.55-h;pr(B,out([[f0-.04/L,0],[f0-.04/L,w*.86],[f0+.6/L,w+.05],[lerp(f0,f1,p.win),w+.05],[lerp(f0,f1,p.win),0]]),y,y+h,K.glass,{top:K.glass})}},
  plat(f0,f1,w,y,p={}){const o=[[f0,0],[f0,w*.8],[f0+.8/L,w],[f1,w],[f1,0]];pr(B,out(o),y-.22,y,p.c||K.wall2,{top:K.top});if(hi&&p.rail!==0)walls(B,out(o),y,y+(p.rail||1),.08,p.canvas||K.wall,{in:K.wall2})},
  legs(f0,f1,w,y0,y1){if(hi)two(g=>{for(const f of[f0,f1])tb(B,pt(f,y0,g*w),pt(f,y1,g*w),.14,K.mast,4)})},
  ct(f,y0,y1,r=1.7){cy(B,X(f),0,r,y0,y1,K.wall2,{n:hi?16:8,top:K.top});if(hi){cy(B,X(f),0,r+.03,y1-.85,y1-.6,K.dark,{n:16});cy(B,X(f),0,r*1.06,y1-.12,y1+.1,K.wall,{n:16})}},
  fun(f,w,y0,y1,rl,rw,p={}){const n=hi?16:8,ov=(k,y)=>{const o=[];for(let i=0;i<n;i++){const a=i/n*TAU;o.push([X(f)+(p.rake||0)*(y-y0)*-1+rl*k*Math.cos(a),y,w+rw*k*Math.sin(a)])}return o},c=p.c||K.fun,bs=p.base===undefined?1.7:p.base;if(bs)bx(B,X(f)-rl-.7,X(f)+rl+.7,y0,y0+bs,w-rw-.6,w+rw+.6,K.wall);
   loft(B,ov(1,y0),ov(p.tp||1,y1),c);const b_=(y,k,h,cc)=>loft(B,ov(k,y),ov(k,y+h),cc,{top:cc});b_(y1-.1,1.07,.55,p.cap===0?c:K.cap);{const id=I(),q=ov(.86,y1+.47),m=[X(f)-(p.rake||0)*(y1-y0),y1+.47,w];for(let i=0;i<n;i++)B.tri(m,q[i],q[(i+1)%n],"#14181C",id,[0,1,0])}
   if(hi){for(const t of p.hoops||[.35,.7])b_(lerp(y0+bs,y1,t),1.03,.18,mix(c,"#20262C",.16));if(p.pipe!==0)for(const g of p.pipe||[1])tb(B,[X(f)+g*(rl+.28),y0+bs,w],[X(f)+g*(rl+.28)-(p.rake||0)*(y1-y0),y1+.9,w],.2,c,6)}},
  yard(f,y,w,r=.11){tb(B,pt(f,y,-w),pt(f,y,w),r,K.mast,4,r)},
  // military mast: a fat tube with round fighting tops
  mil(f,y0,ys,tops,p={}){const r0=p.r0||.62,r1=p.r1||.42;tb(B,pt(f,y0,0),pt(f,ys,0),r0,K.mast,hi?10:6,r1);for(const[y,r,h=1.05]of tops){cy(B,X(f),0,r,y,y+h,K.mast,{n:hi?14:8,top:K.top});if(hi){cy(B,X(f),0,r*.45,y-r*.75,y,K.mast,{r1:r*.96,n:14});cy(B,X(f),0,r*1.05,y+h-.14,y+h,K.wall2,{n:14,top:K.top})}}const tp=p.tp||ys+12;tb(B,pt(f+(p.off||0)/L,ys-1,0),pt(f+(p.off||0)/L,tp,0),hi?.22:.42,K.mast,5,hi?.11:.4);for(const[y,w]of p.yd||[])b.yard(f+(p.off||0)/L,y,w);},
  tri(f,y0,ys,sp,p={}){const k=p.r||.55,d=(p.back===-1?-1:1)*(p.run||7)/L;tb(B,pt(f,y0,0),pt(f,ys,0),k,K.mast,hi?9:5,k*.8);two(g=>tb(B,pt(f+d,y0,g*sp),pt(f+.3*d/(p.run||7),ys-.5,g*.4),k*.74,K.mast,hi?8:5,k*.55));const r=p.top||2.1;cy(B,X(f),0,r,ys,ys+1.5,K.mast,{n:hi?14:8,top:K.top,r1:r*1.06});if(hi){cy(B,X(f),0,r*.4,ys-1.2,ys,K.mast,{r1:r*.95,n:14});cy(B,X(f),0,r*.7,ys+1.5,ys+2.4,K.wall2,{n:12,top:K.top});if(p.mid){cy(B,X(f),0,r*.95,p.mid,p.mid+.25,K.mast,{n:12,top:K.top})}}tb(B,pt(f,ys+1,0),pt(f,p.tp||ys+16,0),hi?.24:.42,K.mast,5,hi?.11:.4);for(const[y,w]of p.yd||[])b.yard(f,y,w)},
  pole(f,y0,y1,p={}){tb(B,pt(f,y0,0),pt(f+(p.rake||0)/L,y1,0),p.r||.38,K.mast,hi?7:5,hi?Math.max(.11,(p.r||.38)*.35):.4);if(p.top){cy(B,X(f),0,p.tr||1.5,p.top,p.top+1.1,K.mast,{n:hi?12:7,top:K.top});if(hi)cy(B,X(f),0,.5,p.top-.9,p.top,K.mast,{r1:(p.tr||1.5)*.95,n:12})}for(const[y,w]of p.yd||[])b.yard(f,y,w)},
  // basket mast: straight steel tubes leaning round in a twist, tied with rings
  cage(f,y0,y1,r0,r1,p={}){const n=hi?12:6,tw=TAU*.2,c=K.mast;for(let i=0;i<n;i++)for(const g of[1,-1]){const a=i/n*TAU,e=a+g*tw;tb(B,[X(f)+r0*Math.cos(a),y0,r0*Math.sin(a)],[X(f)+r1*Math.cos(e),y1,r1*Math.sin(e)],hi?.1:.13,c,3)}
   const rr=t=>{const x=lerp(1,Math.cos(tw),t),y=lerp(0,Math.sin(tw),t);return Math.hypot(lerp(r0,r1*Math.cos(tw),t),r1*Math.sin(tw)*t)};if(hi)for(const t of[.12,.27,.42,.57,.72,.87]){const r=rr(t),y=lerp(y0,y1,t);for(let i=0;i<12;i++){const a=i/12*TAU,e=(i+1)/12*TAU;tb(B,[X(f)+r*Math.cos(a),y,r*Math.sin(a)],[X(f)+r*Math.cos(e),y,r*Math.sin(e)],.08,c,3)}}
   cy(B,X(f),0,r1+.7,y1,y1+1.9,K.wall2,{n:hi?14:8,top:K.top});if(hi){cy(B,X(f),0,r1+.74,y1+.9,y1+1.4,K.glass,{n:14});for(const t of p.slt||[])for(const g of[1,-1]){const y=lerp(y0,y1,t),r=rr(t)+.9;cy(B,X(f),0,r+.5,y-.2,y,K.wall2,{n:12,top:K.top});b.slt(f,g*r*.7,y)}}tb(B,pt(f,y1+1.8,0),pt(f,y1+(p.up||13),0),hi?.22:.42,c,5,hi?.1:.4);b.yard(f,y1+6,p.yw||6)},
  boat(f,w,y,len=9,p={}){const sides=w?[1,-1]:[0];for(const g of sides){const q=(k,h,e)=>[[len/2*e,0],[len*.3*e,k*.75],[0,k],[-len*.36*e,k*.8],[-len/2*e,k*.35]].map(([x,z])=>[x,z]),W=len*.13,x=X(f),z=w*g,mv=o=>sym(o).map(([a,c])=>[x+a,z+c]);if(!hi){bx(B,x-len*.42,x+len*.42,y,y+len*.11,z-W*.8,z+W*.8,K.boat);continue}loft(B,mv(q(W*.4,0,.8)).map(([a,c])=>[a,y+.25,c]),mv(q(W,0,1)).map(([a,c])=>[a,y+len*.125,c]),K.boat,{top:p.open?"#8A7350":K.cover});if(p.fun){cy(B,x+len*.05,z,.28,y+len*.1,y+len*.1+1.5,K.fun,{n:8});bx(B,x+len*.1,x+len*.28,y+len*.1,y+len*.1+.7,z-W*.5,z+W*.5,K.boat)}for(const k of[-.25,.25])bx(B,x+k*len-.12,x+k*len+.12,y-.05,y+.5,z-W*.9,z+W*.9,K.wall2)}},
  skids(f0,f1,w,y,n=4){for(let i=0;i<n;i++){const f=lerp(f0,f1,i/(n-1));bx(B,X(f)-.16,X(f)+.16,y-.25,y,-w,w,K.wall2)}},
  davit(f,w,y,h=3.4){if(hi)two(g=>{for(const k of[-3,3]){const x=X(f)+k;tb(B,[x,y,g*w],[x,y+h,g*w],.11,K.mast,4);tb(B,[x,y+h,g*w],[x,y+h+.3,g*(w+1.5)],.1,K.mast,4)}})},
  cowl(f,w,y,h=2.6,r=.62,d=1){if(!hi)return;two(g=>{if(!w&&g<0)return;const x=X(f),z=w*g;cy(B,x,z,r*.62,y,y+h,K.wall,{n:8});hx2(B,[x-.1*d,y+h+r*.15,z],[x+r*1.15*d,y+h+r*.45,z],r*.7,r,K.wall)})},
  slt(f,w,y,s){const q=g=>{const x=X(f);if(hi){cy(B,x,w*g,.3,y,y+.5,K.mast,{n:8});Arms.t.hx(B,x-.35,x+.4,y+1.05,w*g,.55,K.wall2,{n:10});disc(B,x+.42,y+1.05,w*g,.46,"#C9D2D6",1,10)}};s?two(q):q(1)},
  slt2(f,w,y){b.slt(f,w,y,1)},
  cap(f,w=0,y){if(hi){const q=g=>{const h=y===undefined?dkY(f):y;cy(B,X(f),g*w,.75,h-.05,h+.25,K.lou,{n:12});cy(B,X(f),g*w,.45,h+.2,h+1,K.dark,{n:10,r1:.6})};w?two(q):q(1)}},
  chains(f0,f1,w){if(hi)two(g=>{tb(B,pt(f0,dkY(f0)+.12,g*w*.5),pt(f1,dkY(f1)+.12,g*w),.13,K.dark,4);b.cap(f1,w)})},
  wave(f,k=.75){const s=f*L,w=H.D(s)*k,y=dkY(f);two(g=>B.quad(pt(f,y,0),pt(f+5/L,y,g*w),pt(f+5/L,y+1,g*w),pt(f,y+1.1,0),K.wall2,I(),[1,0,g*.2]))},
  sky(f,w,l=2.4,k=1.6){if(hi){const y=dkY(f),q=z=>{bx(B,X(f)-l/2,X(f)+l/2,y-.05,y+.45,z-k/2,z+k/2,K.wall2);bx(B,X(f)-l/2+.25,X(f)+l/2-.25,y+.45,y+.5,z-k/2+.2,z+k/2-.2,K.glass)};w?two(g=>q(g*w)):q(0)}},
  staff(){if(hi){const a=(H.ds+1.2)/L,e=(H.de-1)/L;tb(B,pt(a,dkY(a),0),pt(a-.3/L,dkY(a)+5,0),.13,K.mast,3);tb(B,pt(e,dkY(e),0),pt(e+.6/L,dkY(e)+6,0),.14,K.mast,3)}},
  // swan-neck boat crane of the old American ships
  goose(f,w,y,h,d=1,run=8){two(g=>{const p=[[0,0],[0,h*.6],[d*run*.12,h*.9],[d*run*.4,h*1.05],[d*run*.75,h*.98],[d*run,h*.82]];for(let i=0;i<(hi?5:0);i++)tb(B,[X(f)+p[i][0],y+p[i][1],g*w],[X(f)+p[i+1][0],y+p[i+1][1],g*w*(1-.05*i)],.42-.05*i,K.mast,6,.37-.05*i)})},
  derr(f,y,d,run,rise,w=0){tb(B,pt(f,y,w),pt(f+d*run/L,y+rise,w),.2,K.mast,5,.13)},
  crane(f,w,y,h,run,ang){if(!hi)return;const x=X(f);cy(B,x,w,.7,y,y+h,K.mast,{n:8});const a=ang*RAD,e=[x+run*Math.cos(a),y+h+2.4,w+run*Math.sin(a)];for(const d of[0,1])tb(B,[x,y+h-d*.9,w],[e[0],e[1]-d*.5,e[2]],.12,K.mast,4);for(let i=1;i<6;i++){const t=i/6;tb(B,[lerp(x,e[0],t),lerp(y+h-.9,e[1]-.5,t),lerp(w,e[2],t)],[lerp(x,e[0],t),lerp(y+h,e[1],t),lerp(w,e[2],t)],.07,K.mast,3)}},
  nets(f0,f1,n=12){if(hi)two(g=>{for(let i=0;i<n;i++){const f=lerp(f0,f1,i/(n-1)),s=f*L,a=s+5.5,y0=1.5,y1=Math.min(dkY(f),dkY(a/L))-.9;tb(side,ps(s,y0,g*(H.half(s,y0)+.22)),ps(a,y1,g*(H.half(a,y1)+.22)),.13,K.mast,4)}})},
  ports(f0,f1,y,n){if(hi){const id=I();two(g=>{for(let i=0;i<n;i++){const s=lerp(f0,f1,i/(n-1))*L,h=H.half(s,y)+.05,h2=H.half(s+.42,y)+.05;side.quad(ps(s,y,g*h),ps(s+.42,y,g*h2),ps(s+.42,y+.42,g*(H.half(s+.42,y+.42)+.05)),ps(s,y+.42,g*(H.half(s,y+.42)+.05)),K.dark,id,[0,0,g])}})}},
  tub(f,w,y,r=1.6){two(g=>{if(!w&&g<0)return;if(hi){walls(B,Kit.ring(X(f),g*w,r,12),y,y+1,.1,K.wall,{in:K.wall2});cy(B,X(f),g*w,r,y-.15,y+.02,K.wall2,{n:12,top:K.top})}})},
  box(f,w,l,k,y0,y1,c){const q=g=>bx(B,X(f)-l/2,X(f)+l/2,y0,y1,g*w-k/2,g*w+k/2,c||K.wall);w?two(q):q(1)},
  // ---------- weapons and the spots they sit on ----------
  // main or secondary turret: y is the height of the gun barrels
  gun(id,f,w,y,deg=0,kind="main",ry){const o=BG.S[id],y0=y-o.py,x=X(f),dy=w?H.top(f*L):dkY(f),by=ry===undefined?Math.min(dy,y0):ry,r=(o.rb||4.4)*.98,base=Math.max(y0+.05,dy+.05);if(!o.open&&y0>by+.1)cy(B,x,w,r,by-.1,y0+.06,K.wall2,{n:hi?22:10,top:K.top});else if(o.open&&y0>dy+.1)pr(B,id==="benbow"?Kit.ring(0,0,6.1,14).map(([a,c])=>[a*Math.cos(Math.PI/14)-c*Math.sin(Math.PI/14),a*Math.sin(Math.PI/14)+c*Math.cos(Math.PI/14)]).map(([a,c])=>[x+a,w+c]):sym(o.open===2?[[5.7,0],[5.2,2.4],[3.9,4.1],[1.4,5.2],[-1.6,4.9],[-6.4,2.9],[-8.8,1.3],[-9.3,0]]:[[4.6,0],[3.2,3.3],[0,4.7],[-3.2,3.4],[-5.9,0]]).map(([a,c])=>{const t=deg*RAD;return[x+a*Math.cos(t)-c*Math.sin(t),w+a*Math.sin(t)+c*Math.cos(t)]}),dy-.1,y0+.05,K.wall2,{top:K.top});
   A.stamp(tint(hi?BG.full(id):BG.lite(id)),x,y0,w,-deg*RAD);add(kind,o,id);well(x,Math.max(base,o.open?y0+.1:y0),w,r,kind)},
  gun2(id,f,w,y,deg,kind,ry){b.gun(id,f,w,y,deg,kind,ry);b.gun(id,f,-w,y,-deg,kind,ry)},
  // a gun poking out of the ship's side, in a rounded armored bulge
  cas(f,y,deg=90,p={}){const s=f*L,r=p.r||1.55,len=p.len||5,br=p.br||.2;two(g=>{const z=g*(p.w===undefined?H.half(s,y):p.w),x=X(f),a=deg*RAD,d=[Math.cos(a),0,g*Math.sin(a)],e=p.e===undefined?.35:p.e;if(p.flat)B.box(x-1.1,x+1.1,y-.65,y+.65,z-.12,z+.12,K.dark,I());else{cy(B,x,z-g*(r-e*r),r,y-1.15,y+1.1,p.c||K.wall2,{n:hi?14:8,top:K.top});if(hi){const q=[x+d[0]*(r+.02)*.99,y,z-g*(r-e*r)+d[2]*(r+.02)];cyl(B,q,d,.62,.1,K.dark)}}
    const o=[x,y,z-g*(p.flat?.2:r-e*r)],at=(t,u=0)=>[o[0]+d[0]*t,y+u,o[2]+d[2]*t],R=p.flat?.3:r;tb(A,at(R-.4),at(R+len*.45,.05),br*1.25,GC.g,hi?8:5,br);tb(A,at(R+len*.45,.05),at(R+len,.12),br*.9,GC.g,hi?8:5,br*.72);add(p.kind||"sec",p.g||S.sec,p.g||S.sec);cyl(P,at(R+.04),d,.78,.28,KC[p.kind||"sec"].c);cyl(P,at(R+.34),d,.4,.04,KC[p.kind||"sec"].d)})},
  // a gun on deck behind a curved shield
  shd(f,w,y,deg=90,p={}){const len=p.len||4.6,br=p.br||.19,m=small(len,br,p.k||1);const q=g=>{const x=X(f),z=w*g;if(hi||p.big)A.stamp(tint(m),x,y,z,-deg*g*RAD);add(p.kind||"sec",p.g||S.sec,p.g||S.sec);ring(x,y,z,.9*(p.k||1),p.kind||"sec")};w?two(q):q(1)},
  lg(f,w,y,deg=90,p={}){const q=g=>{if(hi)A.stamp(p.id?tint(BG.full(p.id,p.e)):tint(small(2.5,.07,.55)),X(f),y,w*g,-deg*g*RAD);else if(p.id)bx(A,X(f)-.8,X(f)+.8,y,y+1.4,w*g-.8,w*g+.8,GC.g);add("light",p.g||S.lg,p.g||S.lg);ring(X(f),y,w*g,p.r||.55,"light")};w?two(q):q(1)},
  // later fits
  arm(id,kind,f,w,y,deg,r,g,e){two(s=>{if(!w&&s<0)return;if(hi)A.stamp(BG.full(id,e),X(f),y,w*s,-deg*s*RAD);else bx(A,X(f)-1.4,X(f)+1.4,y,y+1.8,w*s-1.2,w*s+1.2,GC.g);add(kind,g,id);ring(X(f),y,w*s,r,kind)})},
  // gun director: a turning box with a wide rangefinder
  dir(f,w,y,p={}){const r=p.r||1.5,h=p.h||1.7,bar=p.bar||5;two(g=>{if(!w&&g<0)return;const x=X(f),z=w*g;cy(B,x,z,r*.9,y-.1,y+.35,K.wall2,{n:hi?14:8,top:K.top});if(p.face===-1){}const M=new Mesh();cy(M,0,0,r,.35,.35+h,GC.w,{n:hi?14:8,top:GC.t});M.tube([.1,.35+h*.6,-bar/2],[.1,.35+h*.6,bar/2],.38,GC.w,I(),hi?8:5);if(hi){bx(M,r*.8,r+.1,.35+h*.35,.35+h*.8,-.7,.7,K.dark);if(p.rad==="mk8"){bx(M,-.3,.5,.35+h,.35+h+1.2,-1.6,1.6,"#AEB6BC")}if(p.rad==="mk12"){bx(M,-.2,.1,.35+h,.35+h+1.3,-1.1,1.1,"#AEB6BC")}if(p.rad==="dish"){rev(M,[[.5,.05],[.55,.6],[.9,1.15]],"#C7CDD1",I(),14,.35+h+1,0)}}A.stamp(M,x,y,z,(p.deg||0)*-RAD);add("dir",p.g||"gun director",p.g||"gun director");ring(x,y+.36,z,r*.85,"dir")})},
  // a block whose walls lean: outline a at the bottom, c at the top, with an optional strip of windows
  lean(a,c,y0,y1,p={}){b.blk(a,y0,y1,{up:c,...p});for(const[u,v,fm]of p.win||[]){const at=t=>a.map(([f,w],i)=>[Math.min(fm||9,lerp(f,c[i][0],t)),lerp(w,c[i][1],t)+(w>.01?.06:0)]).map(([f,w],i)=>[i===0?f-.05/L:f,w]),t0=(u-y0)/(y1-y0),t1=(v-y0)/(y1-y0);pr(B,out(at(t0)),u,v,K.glass,{o1:out(at(t1)),top:K.glass})}},
  // eight-sided radar face: yaw 0 looks at the bow, 90 to starboard
  oct(f,w,y,r,yaw,tilt=12){two(g=>{const a=yaw*RAD,e=tilt*RAD,n=[Math.cos(a)*Math.cos(e),Math.sin(e),g*Math.sin(a)*Math.cos(e)],u=[-Math.sin(a),0,g*Math.cos(a)],v=[-Math.cos(a)*Math.sin(e),Math.cos(e),-g*Math.sin(a)*Math.sin(e)],c=[X(f),y,g*w];for(const[k,d,col]of hi?[[1,.16,K.wall2],[.86,.24,"#C7CDD1"]]:[[1,.2,"#C7CDD1"]]){const id=I(),q=[];for(let i=0;i<8;i++){const t=(i+.5)*TAU/8;q.push([0,1,2].map(j=>c[j]+n[j]*d+(u[j]*Math.cos(t)+v[j]*Math.sin(t))*r*k))}const m=c.map((z,j)=>z+n[j]*d);for(let i=0;i<8;i++)B.tri(m,q[i],q[(i+1)%8],col,id,n)}if(w<.01&&g<0)return})},
  // vertical missile cells in blocks of eight: nx blocks along the ship, ny side by side
  vls(f,w,y,nx,ny,g="Mark 41 missile cells"){const PX=2.24,PZ=3.5,lx=nx*PX+.5,lz=ny*PZ+.3,x0=X(f)-nx*PX/2,z0=w-ny*PZ/2;bx(B,X(f)-lx/2,X(f)+lx/2,y-.1,y+.22,w-lz/2,w+lz/2,K.wall2);
   if(!hi)bx(A,X(f)-lx/2+.4,X(f)+lx/2-.4,y+.2,y+.45,w-lz/2+.4,w+lz/2-.4,"#C7CDD1");else for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const x=x0+i*PX,z=z0+j*PZ,id=I();bx(A,x+PX/2-.14,x+PX/2+.14,y+.2,y+.3,z+.2,z+PZ-.2,"#8E99A2");for(const a of[.47,1.77])for(let k=0;k<4;k++){const c=z+PZ/2+(k-1.5)*.79;A.box(x+a-.31,x+a+.31,y+.2,y+.36,c-.31,c+.31,"#C7CDD1",id+(k+(a>1?1:0))%2)}}
   add("launch",g,g,8*nx*ny);{const c=KC.launch;bx(P,X(f)-lx/2,X(f)+lx/2,y+.2,y+.34,w-lz/2,w+lz/2,c.c);P.quad([X(f)-lx/2+.35,y+.36,w-lz/2+.35],[X(f)+lx/2-.35,y+.36,w-lz/2+.35],[X(f)+lx/2-.35,y+.36,w+lz/2-.35],[X(f)-lx/2+.35,y+.36,w+lz/2-.35],"#2B2018",I(),[0,1,0]);if(hi)for(let i=1;i<nx*2;i++)bx(P,X(f)-lx/2+i*lx/nx/2-.1,X(f)-lx/2+i*lx/nx/2+.1,y+.3,y+.4,w-lz/2+.3,w+lz/2-.3,c.d)}},
  // big round hatches over hypersonic missiles, three to a hatch
  tubes(f,w,y,nx,ny,g="hypersonic missile tubes"){const q=3.1;bx(B,X(f)-nx*q/2-.3,X(f)+nx*q/2+.3,y-.1,y+.25,w-ny*q/2-.3,w+ny*q/2+.3,K.wall2);for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const x=X(f)+(i-(nx-1)/2)*q,z=w+(j-(ny-1)/2)*q;cy(A,x,z,1.32,y+.2,y+.55,"#C7CDD1",{n:hi?20:8,top:"#D5DADD"});if(hi){cy(A,x,z,.6,y+.55,y+.64,"#8E99A2",{n:14});bx(A,x-1.75,x-1.1,y+.2,y+.6,z-.35,z+.35,"#8E99A2")}add("launch",g,g);ring(x,y+.25,z,1.35,"launch")}},
  // hull number in white blocks
  num(t,f,y,u=.8){if(!hi)return;const F={0:"111101101101111",1:"010110010010111",2:"111001111100111",3:"111001111001111",4:"101101111001001",5:"111100111001111",6:"111100111101111",7:"111001010010010",8:"111101111101111",9:"111101111001111"},id=I();two(g=>[...t].forEach((ch,n)=>[...F[ch]].forEach((b1,i)=>{if(b1==="0")return;const m=g>0?t.length-1-n:n,c=i%3,r=Math.floor(i/3),s=f*L+m*4*u+(g>0?2-c:c)*u,Y=y+(4-r)*u,q=(a,e)=>ps(a,e,g*(H.half(a,e)+.07));side.quad(q(s,Y),q(s+u,Y),q(s+u,Y+u),q(s,Y+u),"#E6EBEE",id,[0,0,g])})))},
  hi,H,X,pt,man(f,w,y){if(hi)man(B,X(f),y===undefined?dkY(f):y,w)},tb:(a,c,r,n)=>tb(B,a,c,r,K.mast,n||4)};
 const GC={g:K.p?"#5B646C":"#727D86",w:K.p?K.wall:"#98A3AB",t:"#66717A"};
 const add=(k,o,id,c=1)=>{const g=cnt[k]||(cnt[k]={});const n=typeof o==="string"?o:id;g[n]=(g[n]||0)+c};
 // recolor an armory gun to match old paint
 const tint=m=>{if(!K.p)return m;if(m["_"+S.nv])return m["_"+S.nv];const d=new Mesh(),a=Kit.hex("#929DA7"),c=Kit.hex(K.wall),c2=Kit.hex(K.wall2);d.p=m.p;d.n=m.n;d.i=m.i;d.c=m.c.slice();for(let i=0;i<d.c.length;i+=3){const l=d.c[i+1],near=Math.abs(d.c[i]-d.c[i+2])<.14;if(!near)continue;if(l>.58){d.c[i]=c[0];d.c[i+1]=c[1];d.c[i+2]=c[2]}else if(l>.5){d.c[i]=c2[0];d.c[i+1]=c2[1];d.c[i+2]=c2[2]}}return m["_"+S.nv]=d};
 const ring=(x,y,z,r,k)=>{const c=KC[k];cy(P,x,z,r,y-.05,y+.24,c.c,{n:hi?14:8,top:c.c});if(hi)lid(P,x,y+.26,z,r*.5,c.d,10)};
 const well=(x,y,z,r,k)=>{const c=KC[k],o=I(),n=hi?22:10,p=(q,a,h)=>[x+q*Math.cos(a),h,z+q*Math.sin(a)],ri=r*.66;for(let i=0;i<n;i++){const a=i*TAU/n,e=(i+1)*TAU/n,m=(a+e)/2;P.quad(p(r,a,y-.1),p(r,e,y-.1),p(r,e,y+.5),p(r,a,y+.5),c.c,o,[Math.cos(m),0,Math.sin(m)]);P.quad(p(ri,a,y+.02),p(ri,e,y+.02),p(ri,e,y+.5),p(ri,a,y+.5),c.d,o+1,[-Math.cos(m),0,-Math.sin(m)])}band(P,x,z,ri,r,y+.5,c.c,0,TAU,n);lid(P,x,y+.03,z,ri,"#2B2018",n)};
 b.B=B;draw(b);if(o.staff!==0){b.sec("staffs","Flagstaffs");b.staff()}
 M.pads=P;M.counts=cnt;return b}
const st2=S=>S.stern==="flat";
const small=(()=>{const c={};return(len,br,k)=>{const q=len+"/"+br+"/"+k;if(c[q])return c[q];const M=new Mesh(),C=Arms.t,g="#929DA7",d="#626D77";C.cy(M,0,0,.62*k,0,1*k,d,{n:8,r1:.36*k});C.loft(M,[[.75*k,.35*k,-1.05*k],[.75*k,.35*k,1.05*k],[-.7*k,.35*k,1.15*k],[-.7*k,.35*k,-1.15*k]],[[.35*k,2.05*k,-.8*k],[.35*k,2.05*k,.8*k],[-.9*k,2.05*k,.9*k],[-.9*k,2.05*k,-.9*k]],g);M.tube([-.6*k,1.25*k,0],[len*.5,1.3*k,0],br*1.3,d,C.I(),7,br);M.tube([len*.5,1.3*k,0],[len,1.34*k,0],br*.95,d,C.I(),7,br*.75);return c[q]=M}})();
const cyl=(M,p,d,r,h,c)=>{const q=[p[0]+d[0]*h,p[1],p[2]+d[2]*h],id=I(),n=10,u=[-d[2],0,d[0]];M.tube(p,q,r,c,id,n);for(let i=0;i<n;i++){const a=i/n*TAU,e=(i+1)/n*TAU,z=t=>[q[0]+u[0]*r*Math.cos(t),q[1]+r*Math.sin(t),q[2]+u[2]*r*Math.cos(t)];M.tri(q,z(a),z(e),c,id,d)}};
const hx2=(M,a,b,r0,r1,c)=>{M.tube(a,b,r0,c,I(),8,r1);const d=[b[0]-a[0],0,b[2]-a[2]],l=Math.hypot(...d)||1;cyl(M,[b[0]-d[0]/l*.02,b[1],b[2]],d.map(v=>v/l),r1*.82,.03,"#23292F")};
// real proportions: beam and draft for a length, by kind of hull. The game's own beam is drawn wide to read on small pictures, so use these for your sizes
const RATIO={dd:[9.3,3.1],dd0:[10.2,3.2],cru:[9.6,3.1],cvh:[7.9,3.5],box:[6.8,2.9],sail:[3.75,2.3],clip:[5.6,2.1],boat:[5.9,3.4],mon:[4.4,3.9],pre:[5.3,2.9],dn:[6.9,3.1],fast:[7.6,3.2]};
const size=(k,L,bk=1)=>{const[a,b]=RATIO[k]||RATIO.cru,B=L/a*bk;return{B,T:B/b}};
return{ship,lines,paint,KINDS,KC,PLAN,PERIOD,size,mix,t:Arms.t,BG}})();
