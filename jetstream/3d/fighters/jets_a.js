// Fighter jets up to 1972: 28 real ones and every player design of those years.
// Each real plane is a table of measurements read off three-view drawings, in real meters: s = back from the nose, y = above the body's center line, z = out from the middle.
// make() scales the table to the length the game gives, swells the body around whatever engine is inside, and draws it.
{
// ---------- small helpers ----------
const pw=(v,e)=>Math.sign(v)*Math.abs(v)**e,sm=t=>{t=cl(t,0,1);return t*t*(3-2*t)},smax=(a,b,d=.05)=>(a+b+Math.sqrt((a-b)*(a-b)+d*d))/2,uniq=a=>a.sort((p,q)=>p-q).filter((v,i)=>!i||v-a[i-1]>1e-3),mixc=(a,b,t)=>"#"+[1,3,5].map(i=>Math.round(lerp(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),t)).toString(16).padStart(2,"0")).join("");
// V(pixel of the zero point, meters per pixel): turns a spot on a drawing into meters
const V=(o,k)=>x=>(x-o)*k;
// a body from stations [s, half width, top, bottom, n, widest height, n below, middle z]. n = 2 is round, more is boxier, under 2 is a V
const form=Q=>{const f={},set=(k,g)=>{f[k]=Q.length>1?curve(Q.map(q=>[q[0],g(q)])):()=>g(Q[0])};set("w",q=>q[1]);set("t",q=>q[2]);set("b",q=>q[3]);set("n",q=>q[4]||2);set("m",q=>q[5]===undefined||q[5]===null?(q[2]+q[3])/2:q[5]);set("nb",q=>q[6]||q[4]||2);set("z",q=>q[7]||0);
 return wrap(s=>({w:f.w(s),t:f.t(s),b:f.b(s),n:f.n(s),m:f.m(s),nb:f.nb(s),z:f.z(s)}),Q[0][0],Q[Q.length-1][0])};
function wrap(at,s0,s1){const o={at,s0,s1};
 // the point on the skin at turn a: 0 is straight out to the side, pi/2 is the top
 o.pt=(s,a,d=0)=>{const q=at(s),C=Math.cos(a),S=Math.sin(a),u=S>=0,e=2/(u?q.n:q.nb);return[q.m+pw(S,e)*((u?q.t-q.m:q.m-q.b)+d),q.z+pw(C,e)*(q.w+d)]};
 o.half=(s,y)=>{if(s<s0-.02||s>s1+.02)return 0;const q=at(cl(s,s0,s1)),u=y>=q.m,h=Math.max(1e-4,u?q.t-q.m:q.m-q.b),k=Math.abs(y-q.m)/h;return k>=1?0:q.w*Math.pow(1-Math.pow(k,u?q.n:q.nb),1/(u?q.n:q.nb))};
 o.roof=(s,z=0)=>{const q=at(cl(s,s0,s1)),k=cl(Math.abs(z-q.z)/Math.max(1e-4,q.w),0,1);return q.m+(q.t-q.m)*Math.pow(1-Math.pow(k,q.n),1/q.n)};
 o.floor=(s,z=0)=>{const q=at(cl(s,s0,s1)),k=cl(Math.abs(z-q.z)/Math.max(1e-4,q.w),0,1);return q.m-(q.m-q.b)*Math.pow(1-Math.pow(k,q.nb),1/q.nb)};return o}
// how far an engine reaches from its own middle line, every 10 cm from its front face back
function envel(e,E){const n=Math.ceil(E.L/.1)+1,r=new Array(n).fill(0);for(const M of[e.B,e.S])for(let i=0;i<M.p.length;i+=3){const k=cl(Math.round(-M.p[i]/.1),0,n-1),d=Math.hypot(M.p[i+1],M.p[i+2]);if(d>r[k])r[k]=d}
 const a=r.map((_,i)=>Math.max(...r.slice(Math.max(0,i-3),i+4))),b=a.map((_,i)=>{const q=a.slice(Math.max(0,i-3),i+4);return q.reduce((x,y)=>x+y,0)/q.length});return x=>{const k=cl(x/.1,0,n-1.001),i=Math.floor(k);return lerp(b[i],b[Math.min(n-1,i+1)],k-i)}}
// scale a table of measurements
const scl=(T,k)=>{const S=q=>[q[0]*k,q[1]*k,q[2]*k,q[3]*k,q[4],q[5]===undefined||q[5]===null?undefined:q[5]*k,q[6],(q[7]||0)*k],W=q=>[q[0]*k,q[1]*k,q[2]*k,(q[3]||0)*k,q[4]],F=q=>[q[0]*k,q[1]*k,q[2]*k,q[3]],o={...T};o.body=T.body.map(S);o.trunk=(T.trunk||[]).map(t=>({...t,q:t.q.map(S),d:t.d&&t.d*k}));o.add=(T.add||[]).map(t=>({...t,q:t.q.map(S)}));if(T.wing)o.wing={...T.wing,q:T.wing.q.map(W),rt:(T.wing.rt||0)*k,el:(T.wing.el||[]).map(e=>[e[0],e[1],e[2]*k,e[3]*k,e[4]]),fence:(T.wing.fence||[]).map(f=>[f[0]*k,f[1],f[2],f[3]*k])};if(T.tail)o.tail={...T.tail,q:T.tail.q.map(W),rt:(T.tail.rt||0)*k};o.fin=(T.fin||[]).map(f=>({...f,q:f.q.map(F),z:(f.z||0)*k,rt:(f.rt||0)*k,r:f.r&&f.r.map(v=>v*k)}));return o};

// ---------- paint and panels: a skin that is cut along every line, so edges are clean wherever they fall ----------
// A corner of a skin: [x,y,z, normal, s, y, z, d, h]: 6 = meters back from the nose, 7 = height, 8 = out (+ right), 9 = degrees from the top (bodies) or share of the chord (wings), 10 = span or height
// A layer: {f:[tests, each > 0 inside], c: color or a change of the color below, id: part number, m: which mesh, s:[from,to] to skip quickly, up: only the top (1) or bottom (0) of a wing}
const HX=new Map(),hx=c=>{let q=HX.get(c);if(!q)HX.set(c,q=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255));return q},TN=new Map(),tn=t=>{let f=TN.get(t);if(!f){const m=new Map();TN.set(t,f=o=>{let q=m.get(o);if(!q)m.set(o,q=t<0?mixc(o,"#2B343B",-t):mixc(o,"#F4F5F2",t));return q})}return f};
const cutp=(p,f)=>{const n=p.length,w=p.map(f);let a=0;for(const v of w)if(v>0)a++;if(a===n)return[p,null];if(!a)return[null,p];const A=[],B=[];for(let i=0;i<n;i++){const q=p[i],r=p[(i+1)%n],u=w[i],v=w[(i+1)%n];(u>0?A:B).push(q);if(u>0!==v>0){const t=u/(u-v),m=q.map((x,k)=>x+(r[k]-x)*t);A.push(m);B.push(m)}}return[A.length>2?A:null,B.length>2?B:null]};
function sheet(Ms,R,V,ref,base,LY,flag){const n=R.length,J=R[0].length,N=[],sb=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],nm=a=>{const l=Math.hypot(a[0],a[1],a[2]);return l>1e-9?[a[0]/l,a[1]/l,a[2]/l]:[0,1,0]};let sg=0;
 for(let i=0;i<n;i++){N[i]=[];for(let j=0;j<J;j++){const a=sb(R[Math.min(n-1,i+1)][j],R[Math.max(0,i-1)][j]),b=sb(R[i][Math.min(J-1,j+1)],R[i][Math.max(0,j-1)]),c=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],o=sb(R[i][j],ref(i));if(Math.hypot(...c)<1e-7){N[i][j]=[nm(o),1];continue}const q=nm(c);sg+=q[0]*o[0]+q[1]*o[1]+q[2]*o[2];N[i][j]=[q,0]}}
 const g=sg<0?-1:1,C=[];for(let i=0;i<n;i++){C[i]=[];for(let j=0;j<J;j++){const q=N[i][j],k=q[1]?1:g;C[i][j]=[...R[i][j],q[0][0]*k,q[0][1]*k,q[0][2]*k,...V[i][j]]}}
 for(let i=0;i<n-1;i++){const LI=LY.filter(l=>!l.s||Math.max(C[i][0][6],C[i+1][0][6])>l.s[0]&&Math.min(C[i][0][6],C[i+1][0][6])<l.s[1]);for(let j=0;j<J-1;j++){const b=base(i,j);if(!b)continue;let P=[[[C[i][j],C[i+1][j],C[i+1][j+1],C[i][j+1]],b[0],b[1],b[2]||0]];const fl=flag&&flag(i,j);
  for(const l of LI){if(l.up!==undefined&&l.up!==fl)continue;const O=[];for(const q of P){let c=q[0];const keep=[];for(const f of l.f){const[a,o]=cutp(c,f);c=a;if(!c)break;if(o)keep.push(o)}if(!c){O.push(q);continue}O.push([c,l.c?typeof l.c==="function"?l.c(q[1]):l.c:q[1],l.id||q[2],l.m===undefined?q[3]:l.m]);for(const o of keep)O.push([o,q[1],q[2],q[3]])}P=O}
  for(const q of P){const M=Ms[q[3]],k=hx(q[1]),c=q[0];for(let t=1;t<c.length-1;t++)for(const v of[c[0],c[t],c[t+1]]){M.p.push(v[0],v[1],v[2]);M.n.push(v[3],v[4],v[5]);M.c.push(k[0],k[1],k[2]);M.i.push(q[2])}}}}}
// the real color schemes, in quiet tones: a top, a2 and a3 the patches, b belly, dl where the belly color starts (degrees from the top), wv how wavy that edge is
const SCH={metal:{a:"#B9C1C6",w:"#B4BCC1",b:"#AEB6BB",c:"#A6AFB5",e:"#8E98A0",dl:180,metal:1},sea:{a:"#6C7563",a2:"#515A4F",a3:"#958B79",w:"#6C7563",b:"#BBC0BB",c:"#66715A",e:"#565F54",dl:112,wv:6,o3:-.12},seab:{a:"#67705F",a2:"#4D564C",a3:"#8D8473",w:"#67705F",b:"#474D50",c:"#616C57",e:"#4E574E",dl:112,wv:3},raf:{a:"#5F6B5D",a2:"#7C858A",w:"#5F6B5D",b:"#B6BDBF",c:"#58635A",e:"#565F58",dl:112,wv:0},raf44:{a:"#66705D",a2:"#7B8489",w:"#66705D",b:"#A2ABB0",c:"#5E6857",e:"#5B645A",dl:105,wv:0},swe:{a:"#5B655C",a2:"#525D67",w:"#5B655C",b:"#9BA7AD",c:"#525F55",e:"#4B5751",dl:118,wv:4},
 fra:{a:"#6C7C88",w:"#6C7C88",b:"#BCC4C8",c:"#647480",e:"#5A6974",dl:112,wv:0},sov:{a:"#89846E",a2:"#656F5D",a3:"#776B5D",w:"#89846E",b:"#A3B0B6",c:"#848060",e:"#6B6B55",dl:112,wv:9},sov2:{a:"#7B8470",a2:"#938974",w:"#7B8470",b:"#A6B3B9",c:"#748062",e:"#666F5C",dl:112,wv:8},gray2:{a:"#8F9AA0",w:"#8C979D",b:"#BAC2C5",c:"#848F95",e:"#77828A",dl:108,wv:4},pvo:{a:"#A3ACB0",w:"#9FA9AD",b:"#B4BCBF",c:"#97A1A6",e:"#7F898F",dl:118,wv:0}};
const SOVTIP="#66726C";
// ---------- the builder ----------
function make(T0,P,E,e,C){
 const sch=(!P.naval||T0.ptn)&&SCH[T0.pt]||{dl:P.naval&&P.yr>=1956?98:115,wv:P.naval&&P.yr>=1956?3:0};C={...C,...sch};
 const L=P.L,k=L/T0.L,T=scl(T0,k),X=s=>L/2-s,A=new Mesh(),lids=new Mesh(),fix=new Mesh(),engs=[],ne=P.ne>1?2:1,kd=E.k,ab=!!E.ab,Le=E.L,peg=kd==="peg",scr=kd==="scr",pod=kd==="tf34",out=pod||scr,nacs=!!T.nac&&!scr,inb=!out&&!nacs,c={split:pod&&ne===1,T,P,E,e,C,L,k,X,A,y:P.yr,out,naval:P.naval,ne};
 const ev=out?()=>0:envel(e,E),nzl=ab?(E.nl||(E.nz==="2d"?e.R*1.5:e.R*.95)):0,rk=out||peg?.1:ab?e.rb+.06:e.rn+.07,Rm=out?0:peg?e.R+.03:Math.max(...[.1,.3,.5,.7,.85].map(f=>ev(Le*f)))+.03;
 // a second seat pushes the spine behind the cockpit back
 if(P.seats>1&&T.can&&!T.can.two&&T.can.sol)for(const t of T.add){const s0=t.q[0][0],d=(T.can.sol-T.can.ws)*.42*k,r=3*k;if(Math.abs(s0-T.can.sol*k)<.7*k)t.q.forEach(q=>{if(q[0]<s0+r)q[0]=s0+d+(q[0]-s0)*(r-d)/r})}
 // ----- where the engine sits -----
 const te=T.eng,nv=te.nv===undefined?.92:te.nv;let sK=te.end*k,sN=ab?sK+nzl*nv:sK,sE=ab?sN-Le:Math.min((te.s||te.end*.55)*k,sK-Le-.12);if(peg)sE=Math.min((te.ps||.36*T0.L)*k,sK-Le-.3);const emin=(te.min?te.min*k:L*.33),dl=inb?Math.max(0,emin-sE):0,sK0=sK;sE+=dl;sN+=dl;sK+=dl;
 const stacked=te.stack&&ne===2,ez=ne===2&&!stacked?Math.max((te.z||0)*k,Rm+(peg?.47:.03)):0,ey=te.y*k,slots=ne===2?stacked?[[ey+Math.max(te.stack*k,Rm+.03),.001],[ey-Math.max(te.stack*k,Rm+.03),-.001]]:[[ey,ez],[ey,-ez]]:[[ey,0]];
 const yHi=Math.max(...slots.map(q=>q[0])),yLo=Math.min(...slots.map(q=>q[0])),rp=te.rp||1.9,need=s=>{if(!inb)return 0;const x=s-sE;if(x<-rp)return 0;if(x<0)return(ev(0)+.03)*sm((x+rp)/(rp*.85));if(peg&&x>Le*.62)return x>Le+1.6?0:(ev(Le*.5)+.03)*(1-.62*sm((x-Le*.62)/(Le*.38+1.4)));if(x>Le-nzl)return ab?rk:e.rn+.08;return ev(x)+.03};
 // the body's own shape, then stretched, closed or swollen to suit the engine
 const twinPeg=peg&&ne===2&&inb&&!stacked,host=(te.host===undefined?-1:te.host),tb=(te.tb||1.5)*k,tb2=out||peg?Math.max(tb,L*.2):tb,sw0=(te.sw||T.L*.62/1)*k,
 fitF=(F0,isHost,twinIn)=>{const s1=isHost&&inb?F0.s1+dl:F0.s1,un=s=>!isHost||!dl||s<sE?s:lerp(sE,F0.s1,(s-sE)/(s1-sE)),endq=F0.at(F0.s1),nat=isHost&&Math.abs(F0.s1-sK0)<.5*k;
  return wrap(s=>{const q={...F0.at(un(s))};if(isHost){
   if(nat&&!(out&&pod&&0)){const g=sm((s-(s1-tb2))/tb2);if(g>0){const closed=out||peg,rz=twinIn?ez-q.z*(twinIn===2?1:0):0,W=closed?.08:(twinIn===1?ez+rk:rk),t=(closed?(endq.t+endq.b)/2+.07:yHi+rk),b=(closed?(endq.t+endq.b)/2-.07:yLo-rk);q.w+=(W-endq.w)*g;q.t+=(t-endq.t)*g;q.b+=(b-endq.b)*g;q.m=lerp(q.m,(t+b)/2,g);if(!closed&&twinIn!==1&&!stacked){q.n=lerp(q.n,2,g);q.nb=lerp(q.nb,2,g)}if(twinIn===2)q.z=lerp(q.z,ez,g)}}
   if(inb&&!(twinPeg&&twinIn===1)){const r=need(s);if(r>0){const a=sm((s-(sE-rp))/(rp*.9));if(twinIn===2)q.z=lerp(q.z,Math.max(q.z,ez),a);const w=(twinIn===1?ez:0)+r,act=cl(1-(q.w-w)/.25,0,1);q.w=smax(q.w,w*(stacked?1.06:1));{const r2=r*(twinIn===1?1.06:1);q.t=smax(q.t,yHi+r2);q.b=-smax(-q.b,-(yLo-r2))}q.m=cl(q.m,yLo-.05,yHi+.05);const nn=twinIn===1||stacked?3:2;q.n=Math.max(q.n,lerp(q.n,nn,act));q.nb=Math.max(q.nb,lerp(q.nb,nn,act))}}}
   if(peg&&inb){const g=sm((s-sE-.1)/.5)*(1-sm((s-sE-3.3)/.7)),cap=(twinIn===1?99:e.R+.05);if(g>0&&q.z+q.w>cap&&!(isHost&&twinIn===2)){if(q.z>.01){const o2=Math.min(q.z+q.w,cap);q.w=lerp(q.w,Math.max(.05,Math.min(q.w,o2*.5)),g);q.z=lerp(q.z,o2-q.w,g)}else q.w=lerp(q.w,Math.min(q.w,cap),g)}if(twinIn===1){const u=yHi+.34;q.b=lerp(q.b,Math.max(q.b,Math.min(u,q.t-.2)),g);q.m=Math.max(q.m,q.b+.02)}}
   if(scr){const g=sm((s-L*.28)/(L*.07))*(1-sm((s-(L*.36+Le*.86))/(L*.1)));if(g>0&&!F0.side){const yb=scrY;q.b=lerp(q.b,yb,g);q.t=Math.max(q.t,lerp(q.t,yb+.72,g));q.m=cl(q.m,q.b+.1,q.t-.1);q.nb=lerp(q.nb,7,g);q.w=Math.max(q.w,lerp(q.w,E.W/2*(ne===2?2.1:1)+.15,g))}}
   if(out&&F0.cap!==undefined){const u=(s-F0.cap0)/F0.cap,f=u<1?Math.sqrt(Math.max(.0004,1-(1-u)*(1-u))):1;q.w*=f;q.t=lerp(q.m,q.t,f);q.b=lerp(q.m,q.b,f)}
   return q},out&&F0.cap!==undefined?F0.cap0:F0.s0,s1)};
 const midq=form(T.body).at(.5*L),scrY=Math.min(midq.m-.12,lerp(midq.m,midq.b,.75));
 const B0=form(T.body);if(out&&T.nose&&T.nose.open){B0.cap=Math.max(B0.s0+.2*k,B0.at(B0.s0).w*2.4);B0.cap0=0}
 const body=fitF(B0,!nacs&&(host<0||twinPeg),ne===2&&!stacked?1:0),parts=[{F:body,main:1}];
 T.trunk.forEach((t,i)=>{if(out&&!t.hold)return;const F0=form(t.q);F0.side=1;if(out){F0.cap=1.5*k;F0.cap0=F0.s0}const F=fitF(F0,host===i&&!twinPeg,2);parts.push({F,t,sh:out?null:t.sh,mir:!t.one,mouth:!out&&t.mouth!==0})});
 T.add.forEach(t=>parts.push({F:form(t.q),t,mir:!!(t.q[0][7]||t.q[1][7]),add:1,cap:1}));
 if(twinPeg){const s1=sE+Le+1.1,R=e.R+.05;parts.push({F:form([[sE-1.6,R*.7,ey+R*.7,ey-R*.7,2.4,null,2.4,ez*.75],[sE-.1,R,ey+R,ey-R,2.1,null,2.1,ez],[sE+Le-.6,R,ey+R,ey-R,2,null,2,ez],[s1,.06,ey+.16,ey+.04,2,null,2,ez]]),t:{},mir:1,cap:1})}
 // ----- skin -----
 const bid=I(),bid2=I(),bel=I(),rid=I(),hid=I(),agi=I(),lines=(T.lines||[]).map(v=>v*k),rad=T.rad&&T.rad[0]*k,radc=T.rad&&T.rad[1]||"#5D666D",hot=!out&&T.hot?T.hot*k+dl:1e9,ag=T.ag&&T.ag.map((v,i)=>i<2?v*k:v*k);c.bid=bid;
 const sB=inb?sE-.1:1e9,eB=inb?(peg?sE+Le+.12:sK+.01):1e9,yl=yLo-.3*Rm*(stacked?0:1),sp=Math.max(.1,(T.spine||.1)*k);
 // paint, in the order it goes on. fld: big soft patches, the same ones on the body, wing and fins
 const sd=[...(P.name||"d"+P.plan+P.yr)].reduce((a,q)=>(a*31+q.charCodeAt(0))%997,7),rnd=(()=>{let q=sd*7919+13;return()=>{q=(q*16807+11)%2147483647;return q/2147483647}})(),fld=(o,q)=>v=>{const u=(v[6]+.5*v[7])/(2.0*k),w=v[8]/(1.45*k);return Math.sin(u*1.8+1.5*Math.sin(w*1.2+q)+q*2.1)+.8*Math.sin(w*2.1+1.3*Math.sin(u*1.15+q*3)+q)+o};
 const camo=up=>[...(C.a2?[{c:C.a2,f:[fld(C.a3?-.1:.0,sd%7+.3)],up}]:[]),...(C.a3?[{c:C.a3,f:[fld(C.o3===undefined?-.42:C.o3,sd%5+2.7)],up}]:[])],box=(s0,s1,d0,d1)=>[v=>v[6]-s0,v=>s1-v[6],...(d0>0?[v=>v[9]-d0]:[]),...(d1<180?[v=>d1-v[9]]:[])],edge_=C.dl+(T.dl||0),belly_=edge_<180?[{c:C.b,f:[C.wv?v=>v[9]-edge_-C.wv*(Math.sin(v[6]/k*1.05+sd)+.6*Math.sin(v[6]/k*2.3)):v=>v[9]-edge_]}]:[];
 c.camo=camo;c.C=C;c.rnd=rnd;c.sd=sd;c.coat=()=>[...camo(),...belly_];
 const sec=[F0_(),...lines,1e9],secI=sec.slice(1).map((_,i)=>[bid,bid2,bel][i%3]);function F0_(){return-9}
 const rings=sec.slice(1).map((v,i)=>({s:[sec[i],v],f:[q=>q[6]-sec[i],...(v<1e8?[q=>v-q[6]]:[])],id:secI[i]}));
 // metal planes: every sheet has its own tone. The other ones: a few quiet panels
 const tones=[],auto=[];{const end=body.s1,ed=[...lines.filter(v=>v>.5*k&&v<end-.5*k),end];let a=rad>0&&rad<1e8?rad:body.s0+.3*k;ed.forEach((b,i)=>{if(b-a>.5*k){if(C.metal)for(const[d0,d1]of[[0,42+rnd()*16],[56,112],[112,180]]){const m=a+(b-a)*(rnd()>.55?.35+.3*rnd():1);tones.push({s:[a,m],f:box(a,m,d0,d1),c:tn(Math.round((rnd()*.27-.17)*50)/50)});if(m<b)tones.push({s:[m,b],f:box(m,b,d0,d1),c:tn(Math.round((rnd()*.27-.17)*50)/50)})}
  const n=b-a>1.6*k?2:1;for(let q=0;q<n;q++){const l=(.34+rnd()*.42)*k,x=a+(b-a-l)*(q+.15+.7*rnd())/n,d=q%2?118+rnd()*20:58+rnd()*26,h=10+rnd()*12;auto.push({s:[x,x+l],f:box(x,x+l,d,d+h),c:tn(rnd()>.5?-.05:.05),id:I()})}}a=b})}
 // the panels of the real plane: [from, to, degrees from the top, to, tone, kind]. kind: "k" dark opening, "v" louvers, "h" small holes, "L" or "R" one side only, or a color
 const panel=(q,kk=k)=>{const[a,b,d0,d1,t,kd=""]=q,A_=a*kk,B_=b*kk,sideF=/L/.test(kd)?[v=>-v[8]]:/R/.test(kd)?[v=>v[8]]:[],o=[{s:[A_,B_],f:[...box(A_,B_,d0,d1),...sideF],c:/^#/.test(kd)?kd:/k/.test(kd)?mixc(C.a,"#2B3238",.72):typeof t==="string"?t:t?tn(t):null,id:I()}];if(/v/.test(kd)){const n=Math.max(3,Math.round((b-a)/.11));for(let i=0;i<n;i++){const u=lerp(A_,B_,(i+.3)/n),w=lerp(A_,B_,(i+.68)/n);o.push({s:[u,w],f:[...box(u,w,lerp(d0,d1,.12),lerp(d0,d1,.88)),...sideF],c:"#3A4248",id:I()})}}if(/h/.test(kd)){const n=Math.max(2,Math.round((b-a)/.16)),m=Math.max(2,Math.round((d1-d0)/9));for(let i=0;i<n;i++)for(let j=0;j<m;j++){const u=lerp(A_,B_,(i+.28)/n),w=lerp(A_,B_,(i+.72)/n),e=lerp(d0,d1,(j+.25)/m),h=lerp(d0,d1,(j+.75)/m);o.push({s:[u,w],f:[...box(u,w,e,h),...sideF],c:tn(-.5),id:219+(i+j)%2})}}return o},pans=(T.pan||[]).flatMap(q=>panel(q)),pansD=(T.pan||[]).filter(q=>q[2]<=0&&!/B/.test(q[5]||"")).flatMap(q=>panel(q)),xlay=[...(ag?[{s:ag,f:[v=>v[6]-ag[0],v=>ag[1]-v[6],v=>ag[2]-Math.abs(v[8]),v=>80-v[9]],c:C.metal||P.naval||!C.a2?mixc(C.a,"#343D43",.62):tn(-.3),id:agi}]:[])];
 const hotL=hot<1e8?[{s:[hot,99],f:[v=>v[6]-hot],c:"#918D85",id:hid},...[[.35,"#8A837A"],[.72,"#7C756C"]].map(([t,q])=>{const h=lerp(hot,body.s1+.02,t);return{s:[h,99],f:[v=>v[6]-h],c:q,id:I()}})]:[],lidL=inb?[{s:[sB,eB],f:[v=>v[6]-sB,v=>eB-v[6],v=>v[7]-yl],m:1},{s:[sB,eB],f:[v=>v[6]-sB,v=>eB-v[6],v=>sp-Math.abs(v[8]),v=>v[7]-yHi],m:0}]:[];
 const shell=(part,g)=>{const F=part.F,N=part.main?48:part.add?22:34,st=[F.s0],dz=(F.s1-F.s0),n=Math.max(4,Math.ceil(dz/.26));for(let i=1;i<=n;i++)st.push(lerp(F.s0,F.s1,i/n));for(const f of part.add?[.03,.12]:[.02,.06,.13,.25,.45])st.push(F.s0+f*Math.min(1,dz*.5));if(part.cap)st.push(F.s1-.03,F.s1-.12);const ss=uniq(st.filter(v=>v<=F.s1+1e-6)),sh=part.sh,dec=(part.t&&part.t.d)||1.2,m0=F.at(F.s0),V=[];
  const R=ss.map(s=>{const r=[],w=[],f=sh?Math.max(0,1-(s-F.s0)/dec):0;for(let j=0;j<=N;j++){const a=ang(j,N),[y,z]=F.pt(s,a);r.push([X(s+(sh?f*((sh[0]||0)*(y-m0.m)+(sh[1]||0)*(z-m0.z)):0)),y,g*z]);let d=90-a/RAD_;if(d>180)d=360-d;w.push([s,y,g*z,Math.abs(d),0])}V.push(w);return r});
  const ref=i=>{const q=F.at(ss[i]);return[X(ss[i])+(i===0?.3:0)-(i===ss.length-1?.2:0),q.m,g*q.z]},t=part.t||{},hit=F.s1>sB&&F.s0<eB,own=t.c?typeof t.c==="function"?t.c(C):t.c:C.a,cid=t.c?I():bid;
  sheet([A,lids],R,V,ref,()=>[own,cid,0],[...(t.c?[]:[...c.coat(),...tones,...(part.main?xlay:[]),...rings,...(part.main&&rad>0&&rad<1e8?[{s:[-9,rad],f:[v=>rad-v[6]],c:radc,id:rid}]:[]),...(part.main?pans:t.deck?pansD:[]),...(part.main?auto:[]),...(t.pan||[]).flatMap(q=>panel(q)),...(t.cool?[]:hotL)]),...(hit?lidL:[])]);return{R,ss,N}};
 // the dark mouth of an intake: a rounded lip, then walls you can see into
 const mouthOf=(part,g,o)=>{const F=part.F,N=32,sh=part.sh,s0=F.s0,q0=F.at(s0),s1=Math.min(s0+(o.d||.9)*k,F.s1),q1=F.at(s1),lp_=(o.lip===undefined?.035:o.lip),f=Math.max(.5,1-lp_/Math.max(.05,Math.min(q0.w,(q0.t-q0.b)/2))),row=(s,F2,fx,sx)=>{const r=[],q=F2.at(s);for(let j=0;j<=N;j++){let[y,z]=F2.pt(s,ang(j,N));y=q.m+(y-q.m)*fx;z=q.z+(z-q.z)*fx;r.push([X(sx+(sh?((sh[0]||0)*(y-q.m)+(sh[1]||0)*(z-q.z)):0)),y,g*z])}return r};
  const r0=row(s0,F,1,s0),r1=row(s0,F,f,s0+.012),kk=Math.min(1,q0.w/q1.w),kh=Math.min(1,(q0.t-q0.b)/(q1.t-q1.b)),q2={...q1,...(T.made&&q0.z?{z:Math.min(q0.z,q1.z+q1.w*(1-Math.min(1,q0.w/q1.w))-.03)}:{}),w:q1.w*kk,t:q1.m+(q1.t-q1.m)*kh,b:q1.m-(q1.m-q1.b)*kh},F2=wrap(()=>q2,0,99),r2=[];for(let j=0;j<=N;j++){let[y,z]=F2.pt(1,ang(j,N));r2.push([X(s1),q2.m+(y-q2.m)*.9,g*(q2.z+(z-q2.z)*.9)])}
  A.grid([r0,r1],()=>[X(s0+1),q0.m,g*q0.z],()=>o.c||mixc(C.a,"#FFFFFF",.22),I());A.grid([r1,r2],()=>[X(s0),q0.m,g*q0.z],()=>"#262D33",228);const id=227;for(let j=0;j<N;j++)A.tri([X(s1),q2.m,g*q2.z],r2[j],r2[j+1],"#14191D",id,[1,0,0])};
 for(const p of parts)for(const g of p.mir?[1,-1]:[1]){shell(p,g);if(p.mouth)mouthOf(p,g,p.t)}
 if(!out&&T.nose&&T.nose.open){mouthOf({F:body,sh:T.nose.sh},1,T.nose);if(T.nose.cone){const q=T.nose.cone;rev(A,q.p.map(([s,r])=>[X(s*k),Math.max(.008,r*k)]),q.c||"#5D666D",I(),26,(q.y||0)*k)}if(T.nose.split==="v"){const q=body.at(body.s0+.3*k),s=body.s0+(T.nose.ss||.25)*k;A.box(X(s+.7*k),X(s),q.b*.94+q.t*.06,q.t*.94+q.b*.06,-.022,.022,"#8E979D",I())}if(T.nose.split==="h"){const q=body.at(body.s0+.3*k),s=body.s0+(T.nose.ss||.25)*k;A.box(X(s+.7*k),X(s),q.m-.02,q.m+.02,-q.w*.94,q.w*.94,"#8E979D",I())}}
 if(T.nose&&T.nose.open&&T.nose.sh&&0);
 // ends that face back: a dark plate behind twin nozzles, and a rounded stop where no engine is
 const solidH=(s,y)=>{let h=0;for(const p of parts)if(!p.add){const q=p.F.half(s,y);if(q>0)h=Math.max(h,p.F.at(cl(s,p.F.s0,p.F.s1)).z+q)}return h},bodyTop=s=>{let t=-9;for(const p of parts)if((p.main||p.t&&p.t.deck)&&s>=p.F.s0&&s<=p.F.s1)t=Math.max(t,p.F.at(s).t);return t>-9?t:body.at(cl(s,body.s0,body.s1)).t};c.F=body;c.half=solidH;c.top=bodyTop;c.parts=parts;c.k=k;
 if(inb&&!peg){const hp=twinPeg?null:parts[host<0?0:1+T.trunk.slice(0,host).length]||parts[0],F=hp.F,s=Math.min(sK-.02,F.s1),id=I();for(const g of hp.mir?[1,-1]:[1]){const q=F.at(s),r=[];for(let j=0;j<=32;j++){const[y,z]=F.pt(s,ang(j,32));r.push([X(s-.05),q.m+(y-q.m)*.97,g*(q.z+(z-q.z)*.97)])}if(ne===2&&host<0)for(let j=0;j<32;j++)A.tri([X(s-.05),q.m,g*q.z],r[j],r[j+1],"#3E464D",id,[-1,0,0]);}}
 // ----- frames and mounts you see with the covers off -----
 if(inb){const rows=[];for(let i=0;i<5;i++)rows.push(lerp(sB+.06,eB-.1,i/4));for(const p of parts){if(p.add||p.F.s1<sE+.4)continue;const hold=p.main&&host<0||p.t&&p.t.hold;if(!hold&&!p.main)continue;for(const g of p.mir?[1,-1]:[1]){for(const s of rows){if(s<p.F.s0||s>p.F.s1)continue;const R=[-.035,.035].map(d=>{const r=[],q=p.F.at(s);for(let j=0;j<=36;j++){const[y,z]=p.F.pt(s,ang(j,36));r.push([X(s+d),q.m+(y-q.m)*.955,g*(q.z+(z-q.z)*.955)])}return r});fix.grid(R,()=>[X(s),p.F.at(s).m,g*p.F.at(s).z],()=>"#6F7F72",226)}
    for(const q0 of[yl]){const id=I();for(const h of p.mir?[1]:[1,-1])for(let i=0;i<4;i++){const q=s=>{const w=p.F.half(s,q0);return w>0?[X(s),q0,g*h*(p.F.at(s).z+w*.93)]:null},a=q(rows[i]),b=q(rows[i+1]);if(a&&b)fix.tube(a,b,.028,"#7D8D80",id,5)}}}}
  // the wall in front of the engine
  const id=I(),s=sB+.02,q=body.at(s);for(const p of parts)if(!p.add&&s>p.F.s0&&s<p.F.s1)for(const g of p.mir?[1,-1]:[1]){const q=p.F.at(s);let a=null;for(let j=0;j<=32;j++){const[y,z]=p.F.pt(s,ang(j,32)),b=[X(s),q.m+(y-q.m)*.97,g*(q.z+(z-q.z)*.97)];if(a)A.tri([X(s),q.m,g*q.z],a,b,"#56616A",id,[-1,0,0]);a=b}}}
 // ----- engines inside the body -----
 if(inb)slots.forEach(([y,z])=>{engs.push({r:e,at:[X(sE),y,z],E});const s0=sE+Le;if(!ab&&!peg&&sN-s0>.25){drum(fix,X(s0-.03),X(sN-.02),e.rn+.045,e.rn+.02,K.hotL,{n:22,a:0,b:0,y,z});for(let i=1;i<4;i++)band(fix,X(lerp(s0,sN,i/4)),.03,e.rn+.05,K.hot,22,y,z);rev(fix,[[X(sN-.02),e.rn],[X(sN-Math.min(.7,sN-s0)),e.rn*.96]],K.black,206,22,y,z);ringd(fix,X(sN-Math.min(.7,sN-s0)),0,e.rn*.96,K.black,207,-1,20,y,z)}
  if(!ab&&!peg){const id=I();rev(A,[[X(sN),rk-.0],[X(sN+.015),e.rn+.03],[X(sN-.35),e.rn+.02]],K.hotD,id,24,y,z)}});
 // ----- wings, tail, fins -----
 const W=surfWing(c,T.wing);c.W=W;
 const fins=T.fin.slice(),podTop=pod&&ne===1;let tail=T.tail;
 if(podTop){fins.forEach((f,i)=>{if(!f.z&&!f.vent)fins[i]={...f,z:e.R+.12,q:f.q.map(q=>[f.q[0][0]+(q[0]-f.q[0][0])*.8,q[1],q[2],q[3]]),lone:1}});if(tail&&tail.q[0][3]>body.at(Math.min(tail.q[0][1]+.2,body.s1)).t+.25){const y0=body.at(L*.9<body.s1?L*.9:body.s1-.1).m-tail.q[0][3];tail={...tail,q:tail.q.map(q=>[q[0],q[1],q[2],q[3]+y0,q[4]])}}}
 if(tail)surfTail(c,tail);if(T.canard)surfTail(c,T.canard);if(T.wing2)upperWing(c,T.wing2);fins.forEach(f=>surfFin(c,f));
 // ----- engines outside the body -----
 if(nacs)nacelles(c,{ev,nzl,rk,Rm,lids,fix,engs,sNmax:v=>{sN=Math.max(sN,v)}});
 let lowE=0;if(pod&&!nacs)pods(c,lids,engs);if(scr)lowE=scram_(c,lids,engs,scrY);
 // ----- cockpit, wheels and the rest -----
 if(T.can)canop(c,T.can);
 const g0=T.gear,minLow=Math.min(...parts.map(p=>{let b=0;for(let i=0;i<=12;i++){const s=lerp(p.F.s0,p.F.s1,i/12);if(s<L*.8)b=Math.min(b,p.F.at(s).b)}return b}),-(c.nacLow||0)),gh=Math.max(g0.gh*k,-minLow+.42,lowE+.34);c.gh=gh;wheels(c,g0);
 const fu=P.naval&&T.fold!==0?cl((T.fold||.62*T.wing.q[T.wing.q.length-1][0])*k/W.hs,.3,.85):0;if(T.x)T.x(c);for(const q of T.scp||[])scoop(c,...q);
 if(P.naval&&!(peg&&T.vtol)){const h=T.hook||[.74*T.L,.95*T.L],b=s=>{let v=0;for(const p of parts)if(s>=p.F.s0&&s<=p.F.s1&&(p.main||!p.add)&&p.F.at(s).z<.3)v=Math.min(v,p.F.at(s).b);return v};const a=h[0]*k,z=Math.min(h[1]*k,(out?sK:sN)-.05),ya=b(a)+.03;hook(A,[X(a),ya,0],[X(z),Math.max(-gh+.3,Math.min(ya-.12,b(Math.min(z,body.s1))-.1)),0],.042)}
 // tanks on the wing tips reach past the wing: the picture has to fit them too
 const far=[];{let z=0,x0=9e9,x1=-9e9,y=0;for(let i=0;i<A.p.length;i+=3){const q=Math.abs(A.p[i+2]);if(q>W.hs*.96){if(q>z){z=q;y=A.p[i+1]}x0=Math.min(x0,A.p[i]);x1=Math.max(x1,A.p[i])}}if(z>W.hs+.05||x1-x0>(W.it(W.hs)[2]-W.it(W.hs)[1])*1.3)for(const g of[1,-1])far.push([x0,y,g*z],[x1,y,g*z])}
 const fold=fu?foldCut(A,W,{...P,hs:W.hs},X,fu):null;
 let top=Math.max(.95,c.podTop||0);for(const f of fins)if(!f.vent)top=Math.max(top,f.q[f.q.length-1][0]);
 const g=where(c,{tail,fins,engs,sK,sN,rk,yHi});return{g,C,pts:far,hs:W.hs,fold,A,lids,fix,engs,tilt:0,piv:[0,-gh],dir:-1,L,top,tz:tail?tail.q[tail.q.length-1][0]:0,len0:0,len1:Math.max(L,sN,c.far||0),R:e.R,gh}}

// what sits where, in the form extras() asks for
function where(c,o){const{T,P,E,e,k,L,F,W,parts}=c,cs=s=>cl(s,F.s0,F.s1),own=parts.filter(p=>!p.add&&!(p.t&&p.t.c)),yb=(s,z)=>{let y=9;for(const p of own)if(s>=p.F.s0&&s<=p.F.s1){const q=p.F.at(s);for(const zz of p.mir?[Math.abs(z)]:[z])if(Math.abs(zz-q.z)<q.w*.995)y=Math.min(y,p.F.floor(s,zz))}return y===9?F.at(cs(s)).b:y},yt=(s,z)=>{let y=-9;for(const p of parts)if(s>=p.F.s0&&s<=p.F.s1){const q=p.F.at(s);for(const zz of p.mir?[Math.abs(z)]:[z])if(Math.abs(zz-q.z)<q.w*.995)y=Math.max(y,p.F.roof(s,zz))}return y===-9?F.roof(cs(s),z):y},fm=o.fins.find(f=>!f.vent),w=(q,hs,it)=>({hs,le:z=>it(z)[1],te:z=>it(z)[2],y:z=>it(z)[3],t:z=>{const a=it(z);return(a[2]-a[1])*(a[4]||.06)*.5}}),tq=o.tail&&o.tail.q,lin=Q=>z=>{z=Math.abs(z);if(z<=Q[0][0])return Q[0];for(let i=1;i<Q.length;i++)if(z<=Q[i][0])return Q[i].map((v,j)=>lerp(Q[i-1][j],v,(z-Q[i-1][0])/Math.max(1e-6,Q[i][0]-Q[i-1][0])));return Q[Q.length-1]},q=fm&&fm.q,n=q&&q.length-1,op=!c.out&&T.nose&&T.nose.open,m0=op&&F.at(F.s0);
 const sc=a=>a&&a.map(([z,s,y])=>[z*k,s*k,y===undefined?undefined:y*k]);
 return{k,s0:F.s0,s1:F.s1,L,chin:T.chin,made:T.made?1:0,sov:T.sov?1:0,eu:T.eu?1:0,top:s=>Math.max(F.at(cs(s)).t,c.top(cs(s))),bot:s=>yb(cs(s),0),half:s=>{const q=F.at(cs(s));return Math.max(q.w,c.half(cs(s),q.m))},on:(s,y)=>c.half(cs(s),y)||F.at(cs(s)).w*.3,roof:(s,z)=>yt(cs(s),z),floor:(s,z)=>yb(cs(s),z),wing:{...w(null,W.hs,z=>W.it(cl(Math.abs(z),0,W.hs))),rt:T.wing.rt||0,ra:T.wing.ra},tail:tq?w(null,tq[tq.length-1][0],lin(tq)):null,
  fin:q?{rt:(fm.rt||0),te:y=>lin(fm.q)(y)[2],z:fm.z||0,lean:fm.lean||0,s0:q[0][1],s1:Math.max(...q.map(a=>a[2])),y0:q[0][0],y1:q[n][0],tip:[q[n][1],q[n][2]]}:null,nose:c.out||op?(op?0:L*.06):T.rad?T.rad[0]*k:L*.07,mouth:op?{s:F.s0,y:(m0.t+m0.b)/2,w:m0.w,h:(m0.t-m0.b)/2,cone:T.nose.cone?Math.max(...T.nose.cone.p.filter(a=>a[0]*k<=F.s0+.05).map(a=>a[1]))*k:0}:null,glass:c.glass||[L*.16,L*.3],pilot:c.pilot,pyl:(c.pyl||[]).concat(sc(T.pyl)||[]),rails:sc(T.rails)||[],mis:T.mis&&T.mis.map(([a,z,s,h,y])=>{const q=W.it(Math.min(z*k,W.hs));return[a,z*k,s?s*k:lerp(q[1],q[2],.44),h,y===undefined?undefined:y*k]}),boom:P.naval?0:T.boom&&T.boom*k,irst:T.irst?T.irst.map(v=>v*k):0,quiet:T.quiet,bay:null,noz:o.engs.map(a=>({s:E.ab?c.X(0)-a.at[0]+E.L:Math.max(c.X(0)-a.at[0]+E.L,c.nacF?c.far||0:o.sN||0),y:a.at[1],z:a.at[2],r:e.rn||.4,rb:e.rb})).filter(()=>!["peg","tf34","scr"].includes(E.k))}}

// ---------- wings and tails ----------
// sections between the measured ones, with the tip rounded off over the last rt meters
function cuts(Q,o,st){const z0=Q[0][0],z1=Q[Q.length-1][0],rt=o.rt||0,a=[...Q.map(q=>q[0])];for(let i=1;i<Q.length;i++){const d=Q[i][0]-Q[i-1][0],n=Math.ceil(d/st);for(let j=1;j<n;j++)a.push(lerp(Q[i-1][0],Q[i][0],j/n))}for(const e of o.el||[])for(const v of[e[2],e[3]])if(v>z0&&v<z1)a.push(v);if(rt)for(const u of[0,.25,.45,.62,.76,.87,.95,1])a.push(z1-rt+u*rt);
 const it=z=>{if(z<=z0)return[z,...Q[0].slice(1)];for(let i=1;i<Q.length;i++)if(z<=Q[i][0]+1e-9){const t=(z-Q[i-1][0])/Math.max(1e-6,Q[i][0]-Q[i-1][0]);return Q[i].map((v,j)=>j?lerp(Q[i-1][j],v,t):z)}return Q[Q.length-1]};
 const S=uniq(a).map(z=>{const q=it(z).slice(),u=rt?cl((z-(z1-rt))/rt,0,1):0;if(u>0){const kk=Math.max(.12,Math.sqrt(1-u*u)),ch=q[2]-q[1],r=o.ra===undefined?.72:o.ra;q[1]+=ch*(1-kk)*r;q[2]-=ch*(1-kk)*(1-r);q.k=kk}return q});return{S,it}}
function surfWing(c,w){const{C,X,A,L}=c,Q=w.q.map(q=>[q[0],q[1],q[2],q[3],q[4]||.07]),hs=Q[Q.length-1][0],up=1.1,ids=(w.el||[]).map(()=>I()),i0=I(),i1=I(),PH=16;
 // steps in the front edge (dogteeth) are two sections at the same place
 const{S,it}=cuts(Q,w,hs/9),yAt=z=>it(cl(z,0,hs))[3],sec=u=>{const q=it(cl(u,0,1)*hs);return{le:q[1],te:q[2],t:(q[2]-q[1])*q[4],a:u}},F=S.map(q=>({le:q[1],te:q[2],t:(q[2]-q[1])*q[4]*(q.k?Math.max(.4,q.k):1),a:q[0]})),end={...F[F.length-1],t:0};F.push(end);const a0=F[0].a,cen=w.thru;
 // the first section follows the side of the body
 const root=(s,y)=>{if(cen)return 0;const h=c.half(s,y);return h>0?Math.max(h-.05,0):w.root0===undefined?a0*.0+Math.max(0,c.half(cl(s,F[0].le+.1,F[0].te-.1),yAt(0))-.05):w.root0*c.k};
 const k=c.k,rn=c.rnd,ly=[];{const cc=C.a2||C.metal||!c.P.naval?tn(-.07):C.c,bay=uniq([a0+.02,...[.3,.52,.76].map(u=>lerp(a0,hs,u)),hs-.14*k]),F_=(f0,f1,z0,z1)=>[v=>v[9]-f0,v=>f1-v[9],v=>v[10]-z0,v=>z1-v[10]];
  // spars and ribs, as sheets between them. Then a door or two, and the walkway beside the body
  for(let i=0;i<bay.length-1;i++){const t=C.metal?()=>Math.round((rn()*.22-.14)*50)/50:()=>0;for(const[f0,f1]of[[.14,.42],[.42,.74]]){const q=t();ly.push({f:F_(f0,f1,bay[i],bay[i+1]),c:q?tn(q):null,id:[I(),0][(i+(f0>.2))%2]})}}
  ly.push({f:F_(.2,.66,Math.max(a0,w.thru?.1:a0)+.05*k,a0+(w.walk||.34)*k),c:tn(C.metal?-.06:-.11),id:I(),up:1});for(let i=0;i<3;i++){const z=lerp(a0,hs,.24+.24*i+.1*rn()),f=.24+.26*rn();ly.push({f:F_(f,f+.09,z,z+.3*k),c:tn(rn()>.5?-.07:.07),id:I(),up:i%2})}
  (w.el||[]).forEach((q,i)=>{ly.push({f:F_(q[0],q[1]+.01,q[2],q[3]),c:q[4]?C.metal?tn(.05):null:cc,id:ids[i]});if(!q[4]&&q[3]-q[2]>1.2*k&&i===(w.el.findIndex(e=>!e[4])===i?i:-1)){const z=q[2]+(q[3]-q[2])*.14;ly.push({f:F_(lerp(q[0],1,.55),1.01,z,z+.5*k),c:tn(-.08),id:I()})}});
  (w.pan||[]).forEach(q=>ly.push({f:F_(q[0],q[1],q[2]*k,q[3]*k),c:typeof q[4]==="string"?q[4]:tn(q[4]),id:I(),up:q[5]}));ly.push({f:[v=>v[10]-hs+.1*k],c:tn(-.12),id:I()})}
 const LY=[...c.camo(1),...ly];two(g=>airfoil(A,F,(s,n,a)=>{const y=yAt(a)+n;return[X(s),y,g*(a===a0?root(s,y):a)]},u=>[u?C.w:C.b,u?i0:i1],up,PH,LY,c.L,g));
 const yT=(f,z)=>{const q=it(z);return q[3]+Kit.af(f)*(q[2]-q[1])*q[4]*up},yB=(f,z)=>{const q=it(z);return q[3]-Kit.af(f)*(q[2]-q[1])*q[4]*(2-up)};
 for(const[z,f0,f1,h]of w.fence||[]){const q=it(z),n=8,p=(i,d)=>{const f=lerp(f0,f1,i/n);return[lerp(q[1],q[2],f),yT(Math.max(0,f),z)+d]};two(g=>{const id=I();for(let i=0;i<n;i++){const a=p(i,-.02),b=p(i+1,-.02),hh=j=>h*Math.min(1,.45+j/n*2.2,.45+(n-j)/n*1.6),d=p(i+1,hh(i+1)),e=p(i,hh(i));for(const t of[-.012,.012])A.quad([X(a[0]),a[1],g*z+t],[X(b[0]),b[1],g*z+t],[X(d[0]),d[1],g*z+t],[X(e[0]),e[1],g*z+t],C.c,id,[0,0,t])}})}
 return{sec,y:u=>yAt(u*hs),hs,it,yT,yB,at:(f,z)=>{const q=it(z);return lerp(q[1],q[2],f)}}}
// a wing, tail or fin made of sections, painted in layers
function airfoil(M,S,map,base,up,PH,LY,L,g){const R=[],V=[];for(const q of S){const r=[],v=[];for(let j=0;j<=2*PH;j++){const f=(1+Math.cos(j/PH*Math.PI))/2,p=map(lerp(q.le,q.te,f),Kit.af(f)*q.t*(j<PH?up:-(2-up)),q.a);r.push(p);v.push([L/2-p[0],p[1],p[2],f,q.a])}R.push(r);V.push(v)}sheet([M],R,V,i=>map(lerp(S[i].le,S[i].te,.45),0,S[i].a),(i,j)=>base(j<PH?1:0),LY,(i,j)=>j<PH?1:0)}
function surfTail(c,w){const{C,X,A}=c,Q=w.q.map(q=>[q[0],q[1],q[2],q[3],q[4]||.06]),hs=Q[Q.length-1][0],{S}=cuts(Q,w,hs/5),F=S.map(q=>({le:q[1],te:q[2],t:(q[2]-q[1])*q[4]*(q.k?Math.max(.4,q.k):1),a:q[0],y:q[3]}));F.push({...F[F.length-1],t:0});const a0=F[0].a,i0=I(),i1=I(),ih=I(),yA=z=>{for(let i=1;i<S.length;i++)if(z<=S[i][0]+1e-9)return lerp(S[i-1][3],S[i][3],(z-S[i-1][0])/Math.max(1e-6,S[i][0]-S[i-1][0]));return S[S.length-1][3]};
 const k=c.k,cc=C.a2||C.metal||!c.P.naval?tn(-.07):C.c,F_=(f0,f1,z0,z1)=>[v=>v[9]-f0,v=>f1-v[9],v=>v[10]-z0,v=>z1-v[10]],mz=lerp(a0,hs,.52),LY=[...c.camo(1),{f:F_(.12,w.h||.72,a0+.06*k,mz),c:C.metal?tn(-.05):null,id:I()},{f:F_(.12,w.h||.72,mz,hs-.1*k),c:C.metal?tn(.04):null,id:I()},...(w.h?[{f:F_(w.h,1.01,a0+(hs-a0)*.06,hs-(w.rt||.03)),c:cc,id:ih},{f:F_(lerp(w.h,1,.5),1.01,lerp(a0,hs,.16),lerp(a0,hs,.48)),c:tn(-.08),id:I()}]:[{f:[v=>v[9]-.93,v=>v[10]-a0-.1*k],c:tn(-.06),id:I()}]),{f:[v=>v[10]-hs+.08*k],c:tn(-.1),id:I()}];
 two(g=>airfoil(A,F,(s,n,a)=>{const y=yA(a)+n;let z=a;if(a===a0&&!w.top){const h=c.half(s,y);z=h>0?Math.max(0,h-.04):w.gap!==undefined?w.gap*c.k:a0}return[X(s),y,g*z]},u=>[u?C.w:C.b,u?i0:i1],1.05,12,LY,c.L,g))}
function surfFin(c,f){const{C,X,A,T}=c,Q=f.q.map(q=>[q[0],q[1],q[2],0,q[3]||.07]),h0=Q[0][0],h1=Q[Q.length-1][0],{S}=cuts(Q,f,Math.max(.12,Math.abs(h1-h0)/8)),F=S.map(q=>({le:q[1],te:q[2],t:Math.min(.22*c.k,(q[2]-q[1])*q[4])*(q.k?Math.max(.4,q.k):1),a:q[0]}));F.push({...F[F.length-1],t:0});if(f.vent)F.unshift({...F[0],t:0});const i0=I(),ih=I(),ln=(f.lean||0)*RAD_,cs=Math.cos(ln),sn=Math.sin(ln),a0=h0,r=f.r||[h0+(h1-h0)*.08,h1-(h1-h0)*.06];
 const k=c.k,hh=h1-h0,F_=(f0,f1,a,b)=>[v=>v[9]-f0,v=>f1-v[9],v=>v[10]-a,v=>b-v[10]],cc=C.a2||C.metal||!c.P.naval?tn(-.08):C.c,mt=()=>C.metal?tn(Math.round((c.rnd()*.2-.13)*50)/50):null,tip=f.tip===undefined?T.fint===undefined?c.P.yr>=1957&&!f.vent?"d":0:T.fint:f.tip,hg=f.h||.74,LY=f.vent?[{f:F_(.2,.8,lerp(h0,h1,.15),lerp(h0,h1,.8)),c:tn(-.06),id:I()}]:[...c.camo(),{f:F_(.1,hg,h0+hh*.1,h0+hh*.42),c:mt(),id:I()},{f:F_(.1,hg,h0+hh*.42,h0+hh*.72),c:mt()},{f:F_(.42,.56,h0+hh*.2,h0+hh*.3),c:tn(.06),id:I()},...(f.h?[{f:F_(f.h,1.01,r[0],r[1]),c:cc,id:ih},{f:F_(lerp(f.h,1,.58),1.01,lerp(r[0],r[1],.1),lerp(r[0],r[1],.38)),c:tn(-.08),id:I()}]:[]),...(tip?[{f:[v=>v[10]-h1+hh*(f.tl||T.tipl||.075)],c:tip==="d"?tn(-.32):tip,id:I()}]:[])];
 for(const g of f.z?[1,-1]:[1])airfoil(A,F,(s,n,h)=>{let y=h0+(h-h0)*cs-n*sn*g*0;let z=f.z+(h-h0)*sn+n*cs;if(!f.vent&&h===a0&&!f.keep){const t=c.top(s);if(s<=c.F.s1&&t>h0-.6)y=Math.min(h0+.3*(h1-h0),t-.06)}if(f.vent&&h===F[F.length-1].a&&s<=c.F.s1)y=Math.max(y,c.F.at(s).b+.05);return[X(s),y-n*sn,g*z]},()=>[f.c?f.c:f.vent&&!C.metal?C.b:C.a,i0],1,12,LY,c.L,g)}
const RAD_=Math.PI/180;
// a jet with two wings: the second one stands above the body on struts
function upperWing(c,w){const W=c.W,U=surfWing({...c,half:()=>0},{...w,thru:1}),{A,X,C,F}=c;for(const u of[.34,.72])two(g=>{const z=u*U.hs;for(const[f,h]of[[.15,.15],[.7,.7]])rod(A,[X(W.at(f,z)),W.yT(f,z)-.02,g*z],[X(U.at(h,z)),U.yB(h,z)+.03,g*z],.035,C.e,I(),7)});two(g=>{for(const f of[.18,.68]){const s=U.at(f,.3);rod(A,[X(s),F.roof(s,.2)-.06,g*.2],[X(s),U.yB(f,.35)+.03,g*.35],.032,C.e,I(),7)}})}

// ---------- cockpit ----------
// q: [s, half width, top, n] measured off the drawings. ws: where the windscreen meets the part that opens. fr: [s, width] frames. sol: back from here it is metal. All of it goes through the shared canopy()
function canop(c,o){const{A,X,C,P,F,k}=c,ex=P.seats>1&&!o.two?1.42:1,ws0=o.ws*k,map=s=>s<=ws0?s:ws0+(s-ws0)*ex,Q=o.q.map(q=>[map(q[0]*k),q[1]*k,q[2]*k,q[3]||2.2]),s0=Q[0][0],sL=Q[Q.length-1][0],s1=o.sol?map(o.sol*k):sL,sE=sL,top=s=>F.roof(s,0),line=s=>lerp(top(s0),top(sE),cl((s-s0)/(sE-s0),0,1)),two2=P.seats>1||o.two,
  prof=Q.map((q,i)=>[q[0],i?i===Q.length-1&&!o.sol?-.02:q[2]-line(q[0]):0,i?q[1]:Math.max(q[1],Q[2][1]*.5),q[3]>2.5?2.15:q[3]]),fr=(o.fr||[]).map(v=>map((Array.isArray(v)?v[0]:v)*k)).filter(v=>v>ws0+.25&&(v<s1-.3)&&!(o.split&&Math.abs(v-o.split[0]*k)<.4)),kind=o.kind||(o.split?"tandem":o.sol?"spine":"bubble");
 if(!fr.some(v=>v>ws0+.5)&&two2&&!o.split&&!o.wide)fr.push(lerp(ws0,s1,.5));
 canopy(A,X,s0,s1,top,.5*k,.4*k,{kind,at:s=>{const q=F.at(s);return{w:q.w,t:q.t,b:2*q.m-q.t,n:q.n}},ws:ws0-s0,flat:o.flat,s2:o.sol?sE:undefined,seats:two2&&!o.wide?2:1,bows:fr,split:o.split&&o.split.map(v=>map(v*k)),fc:C.a,bc:C.a,prof,hud:P.yr>=1965?1:0,...(o.wide?{seat:[]}:{})});
 c.glass=[s0,s1];{const h=curve(prof.map(q=>[q[0],q[1]])),e1=ws0+.1,a=[e1+.62];if(two2&&!o.wide)a.push(o.split?map(o.split[1]*k)+.72:e1+.62+Math.min(1.5,(s1-e1)*.48));c.pilot=a.map(s=>[s-.2,line(s)+h(s)-.25])}
 if(o.wide)o.wide(c,prof,line);c.canEnd=sE}

// ---------- landing gear. Every leg in the file is drawn here, with the shared gearLeg() ----------
function wheels(c,g){const{A,X,C,k,P,W,F,gh,parts}=c,n=g.n,m=g.m,sn=n.s*k,rn=n.r*k,wn=(n.w||.09)*k*.8,rm=m.r*k,wm=(m.w||.11)*k*.8,navy=P.naval&&P.yr>=1948&&!g.bike,th=P.naval?1.35:1.1;
 // the lowest skin at a spot, body or intake or wing
 const belly=(s,z)=>{let y=9;for(const p of parts)if(!p.add&&s>=p.F.s0&&s<=p.F.s1){const q=p.F.at(s);for(const zz of p.mir?[Math.abs(z)]:[z])if(Math.abs(zz-q.z)<q.w*.995)y=Math.min(y,p.F.floor(s,zz))}return y===9?F.at(cl(s,F.s0,F.s1)).m:y},wb=(s,z)=>{const q=W.it(Math.abs(z));return s>q[1]&&s<q[2]?W.yB((s-q[1])/(q[2]-q[1]),Math.abs(z)):9},low=(s,z)=>{let inB=false;for(const p of parts)if(!p.add&&s>=p.F.s0&&s<=p.F.s1&&Math.abs(Math.abs(z)-p.F.at(s).z)<p.F.at(s).w*.97)inB=true;const w=wb(s,z),b=inB?belly(s,z):9;const y=Math.min(w,b);if(y<9)return y;const q=W.it(Math.abs(z));return Math.abs(z)>c.half(s,0)+.02?W.yB(cl((s-q[1])/(q[2]-q[1]),.03,.97),Math.abs(z)):belly(s,z*.8)};
 // nose: a fork, or two wheels. The bay runs forward or back from the leg, whichever way the real one folds
 const back=(n.d1||.95)>.3,dn=Math.min((n.door===undefined?.2:n.door)*k,F.at(sn).w*.45),len=Math.min(1.25*k,-gh*-.62),a=back?sn+.08:sn-len,b=back?sn+len:sn-.08,yb=low(sn,0)+.1;
 if(dn>.03)gearLeg(A,X,sn,yb,0,-gh,0,rn,wn*(navy&&!n.sg||n.twin?.85:1),C,{kind:navy&&!n.sg||n.twin?"twin":"fork",th:navy?1.4:1.05,fw:(n.fw===undefined?.1:n.fw)*k,drag:(back?1:-1)*Math.min(.6*k,len*.6),light:P.yr>1950?1:0,launch:navy&&P.yr>=1962&&n.bar?1:0,sc:back?-1:1,bay:{s0:a,s1:b,z0:-dn*.85,z1:dn*.85,y:low}});
 for(const q of n.one?[1]:[1,-1])gearDoor(A,X,a+.03,b-.03,q*dn*.9,low,Math.min(.36*k,gh*.25),{c:C.b,lean:10,out:q});
 const s=m.s*k;if(g.bike){g.bike(c,{low,rm,wm,th});return}
 two(q=>{const z1=Math.max(m.z*k,c.zmin||0),dz=z1-m.z*k;let z0=(m.z0===undefined?m.z*.94:m.z0)*k+dz;
  if(m.y!==undefined){// the leg comes out of the body
   const ys0=m.y*k,h=c.half(s,ys0),zi=Math.min(z0,Math.max(.2*k,h-.1)),yi=Math.max(ys0,low(s,zi)+.06),bz0=Math.max(.1*k,zi-.42*k),bz1=Math.max(bz0+.25*k,Math.min(zi+.06,h-.04));gearLeg(A,X,s,yi,q*zi,-gh,q*z1,rm,wm,C,{kind:m.crank?"crank":"leg",wh:1,th,fw:(m.fw||0)*k,brace:Math.min(.3*k,zi*.6),by:low(s,Math.max(.05,zi-.3*k))+.05,drag:-.7*k,sc:1,bay:{s0:s-.95*k,s1:s+.28*k,z0:q*bz0,z1:q*bz1,y:low}});gearDoor(A,X,s-.9*k,s+.22*k,q*(bz1+.01),low,Math.min(.5*k,gh*.3),{c:C.b,lean:26});return}
  // the leg comes out of the wing and folds in toward the body
  const ys=low(s,z0)+.05,L=ys+gh-rm,hb=c.half(s,low(s,0)*.5)||.5*k,zd0=Math.max(.3*k+rm*.6,z0-L),zd=zd0<hb+rm*1.1&&Math.abs(low(s,zd0)-low(s,hb+rm*1.1))>.22*k?hb+rm*1.1:zd0,out_=m.out?1:0,wz=out_?Math.min(z0+L,(m.wz||99)*k,W.hs*.8):zd,qw=W.it(wz),sw=cl(s+(m.ws||.05)*k,qw[1]+rm*1.15,qw[2]-rm*1.1);gearLeg(A,X,s,ys,q*z0,-gh,q*z1,rm,wm,C,{wh:out_?1:-1,th,cover:m.door===0?0:1,brace:Math.min(.55*k,Math.max(.15,z0-hb*.7))*(out_?-1:1),sc:1,fw:(m.fw||0)*k,bay:{s0:s-.1*k,s1:s+.16*k,z0:q*Math.min(wz,z0),z1:q*(Math.max(wz*out_,z0)+.06),y:low,d:.022,wheel:{s:sw,z:q*wz,r:rm*1.04}}})})}

// two seats next to each other and the beam between their two lids (F-111)
function sideBySide(c,prof,line){const{A,X,C,k}=c,h=curve(prof.map(q=>[q[0],q[1]])),t=s=>line(s)+h(s),s=5.75*k;two(g=>{const z=.34*k,y=c.F.roof(s,z)-.05,y1=t(s)-.14*k,b=(a,e,u,v,w,col)=>A.box(X(e),X(a),u,v,g*z-w,g*z+w,col,I());b(s-.12*k,s-.02,y,lerp(y,y1,.75),.17*k,"#6E7059");b(s-.02,s+.1*k,y,y1,.19*k,"#4D5459");b(s-.1*k,s-.02,lerp(y,y1,.78),y1,.11*k,"#5F4A3C")});const id=I();for(let i=0;i<10;i++){const a=lerp(5.2,6.45,i/10)*k,b=lerp(5.2,6.45,(i+1)/10)*k;for(const d of[.02])A.quad([X(a),t(a)+d,-.05*k],[X(b),t(b)+d,-.05*k],[X(b),t(b)+d,.05*k],[X(a),t(a)+d,.05*k],C.a,id,[0,1,0])}}

// ---------- engines that hang outside ----------
// a round pod in the wing for each engine (Meteor and early twins)
function nacelles(c,o){const{T,P,E,e,C,X,A,W,k}=c,{ev,nzl,rk,Rm,lids,fix,engs}=o,N=T.nac,ab=!!E.ab,Le=E.L,kd=E.k,pod=kd==="tf34",peg=kd==="peg",z=Math.max(N.z*k,Rm+(c.half(N.s*k+1,0)||.6)+(peg?.55:.2)),q=W.it(z),yn=q[3]+(N.y||0)*k-(peg?Rm*.75:pod?.35:0),ri=(kd==="cen"?E.D*.34:pod?E.D/2:(E.f||E.D*.85)/2)+.03,s0=Math.min(N.s*k,q[1]-.3),sEn=s0+(pod?.08:N.in===undefined?.35:N.in*k),tail=ab?sEn+Le-nzl*.92:peg?sEn+Le+.9:Math.max(sEn+Le+.03,N.end*k),R=s=>{const x=s-sEn;return x>=0&&x<=Le?ev(x)+.035:0},r0=ri+.045;c.zmin=0;
 const at=s=>{const f=(s-s0)/(tail-s0),a=s<s0+.6?lerp(r0,Rm,sm((s-s0)/.6)):Rm,rb=peg?.06:rk,b=lerp(a,rb,sm((s-lerp(s0,tail,.5))/(tail-lerp(s0,tail,.5)))),r=Math.max(b,s<tail-.02?Math.min(R(s),a>b?Math.max(b,R(s)):b):rb);return{w:r,t:yn+r,b:yn-r,n:2,nb:2,m:yn,z}},F=wrap(at,s0,tail);c.nacLow=Math.max(c.nacLow||0,-(yn-Rm));c.nacF=F;
 if(pod){two(g=>{rev(lids,[[.06,.95],[.1,1.05],[0,1.13],[-.35,1.16],[-1,1.08],[-1.28,.86]].map(([x,r])=>[X(s0)+x,r*e.R]),C.a,I(),32,yn,g*z);rev(lids,[[-1.15,.6],[-1.7,.56],[-2.18,.5]].map(([x,r])=>[X(s0)+x,r*e.R]),C.e,I(),24,yn,g*z);engs.push({r:e,at:[X(s0),yn,g*z],E});A.box(X(s0+1.9),X(s0+.35),yn+e.R*.3,q[3]+.02,g*z-.07,g*z+.07,C.w,I())});c.nacLow=-(yn-e.R*1.16);return}
 const keep=(s,y,zz)=>y>yn-.3*Rm,N2=34,ids=[I(),I()];two(g=>{const ss=[];for(let i=0;i<=20;i++)ss.push(lerp(s0,tail,i/20));ss.push(s0+.03,s0+.1,s0+.2,s0+.45);const S=uniq(ss),V=[],R0=S.map(s=>{const r=[],w=[];for(let j=0;j<=N2;j++){const a=ang(j,N2),[y,zz]=F.pt(s,a);r.push([X(s),y,g*zz]);let d=90-a/RAD_;if(d>180)d=360-d;w.push([s,y,g*zz,Math.abs(d),0])}V.push(w);return r}),pn=(a,b,d0,d1,t)=>({s:[a,b],f:[v=>v[6]-a,v=>b-v[6],v=>v[9]-d0,v=>d1-v[9]],c:t?tn(t):null,id:I()}),q1=s0+.45,q2=lerp(s0,tail,.45),q3=lerp(s0,tail,.74);sheet([A,lids],R0,V,i=>[X(S[i]),yn,g*z],()=>[C.a,ids[0],0],[...c.coat(),{s:[s0,q1],f:[v=>q1-v[6]],id:ids[1],c:C.metal?tn(.06):null},pn(q2,q3,-1,181,C.metal?-.07:0),pn(q1+.15,q2-.15,40,98,-.05),pn(q2+.2,q3-.25,62,108,.05),...(ab?[{s:[tail-.6,99],f:[v=>v[6]-tail+.5],c:"#8F8C86",id:I()}]:[{s:[tail-.4,99],f:[v=>v[6]-tail+.3],c:"#99958D",id:I()}]),{s:[q1,99],f:[v=>v[6]-q1,v=>108-v[9]],m:1}]);
  rev(A,[[X(s0),r0],[X(s0+.02),r0-.035],[X(s0+.3),ri*.98]],mixc(C.a,"#FFFFFF",.2),I(),30,yn,g*z);rev(A,[[X(s0+.03),r0-.036],[X(sEn),ri]],"#262D33",228,30,yn,g*z);if(N.bullet&&!E.spike&&kd!=="peg"){rev(A,[[X(s0+.0),.01],[X(s0+.1),ri*.28],[X(sEn-.02),ri*.42]],C.e,I(),18,yn,g*z)}if(E.spike)rev(A,[[X(s0-.75),.01],[X(s0-.1),ri*.52],[X(s0+.35),ri*.64]],"#5D666D",I(),20,yn,g*z);
  for(const t of[.2,.45,.7,.95]){const s=lerp(s0+.45,tail,t);hoop(fix,X,{s,...F.at(s),z:g*z})}engs.push({r:e,at:[X(sEn),yn,g*z],E});if(!ab&&!peg&&tail-sEn-Le>.15){drum(fix,X(sEn+Le-.02),X(tail-.02),e.rn+.03,e.rn+.02,K.hotL,{n:22,a:0,b:0,y:yn,z:g*z});rev(A,[[X(tail),rk],[X(tail+.015),e.rn+.03],[X(tail-.25),e.rn+.02]],K.hotD,I(),24,yn,g*z)}});o.sNmax(ab?sEn+Le:tail);c.far=ab?sEn+Le:tail}
// fan engines too wide to bury: on top of the back, or one on each side
function pods(c,lids,engs){const{T,P,E,e,C,X,A,L,ne,F}=c,R=e.R,s0=L*(ne===2?.56:.5),W=c.W;let yw=-9;for(const s of[s0,s0+1])if(s<W.it(0)[2])yw=Math.max(yw,W.y(.15)+.15);const P0=ne===2?[1,-1].map(g=>[Math.max(F.at(s0).m+.35,yw+R+.12),g*(c.half(s0+.6,F.at(s0).m)+R+.28)]):[[c.top(s0+.5)+R+.24,0]];c.podTop=P0[0][0]+R+.15;
 P0.forEach(([yy,z])=>{rev(lids,[[.06,R*.95],[.1,R+.03],[0,R+.08],[-.35,R+.1],[-1,R+.05],[-1.28,R*.86]].map(([x,r])=>[X(s0)+x,r]),C.a,I(),32,yy,z);rev(lids,[[-1.15,R*.6],[-1.7,R*.56],[-2.18,R*.5]].map(([x,r])=>[X(s0)+x,r]),C.e,I(),24,yy,z);engs.push({r:e,at:[X(s0),yy,z],E});
  if(z){const g=Math.sign(z),zi=c.half(s0+1,F.at(s0+1).m)*.7,ym=lerp(F.at(s0).m,F.at(s0).t,.5);for(const d of[.07,-.07])A.quad([X(s0+.3),ym+d,g*zi],[X(s0+1.7),ym+d,g*zi],[X(s0+1.5),yy+d,z-g*R*.9],[X(s0+.5),yy+d,z-g*R*.9],C.w,I(),[0,d,0])}else{const y0=c.top(s0+.3)-.1,y1=c.top(s0+1.8)-.1;two(g=>A.quad([X(s0+.3),y0,g*.1],[X(s0+1.9),y1,g*.1],[X(s0+1.3),yy-R*.85,g*.08],[X(s0+.45),yy-R*.9,g*.08],C.a,I(),[0,0,g]))}})}
// box-shaped engines for very high speed lie flat under the belly
function scram_(c,lids,engs,yb){const{E,e,C,X,L,ne,A}=c,H=E.H,Wd=E.W,Le=E.L,s0=L*.36,yy=yb+.03-H/2,P0=ne===2?[Wd*.56,-Wd*.56]:[0];P0.forEach(z=>{engs.push({r:e,at:[X(s0),yy,z],E});for(const g of[1,-1])if(ne===1||Math.sign(z)===g){const zz=z+g*(Wd/2+.13),h=yb+.12;lids.quad([X(s0+Le*.3),h,zz],[X(s0+Le*.3),yy-H/2-.05,zz],[X(s0+Le*.84),yy-H/2-.05,zz],[X(s0+Le*.84),h,zz],C.b,I(),[0,0,g]);lids.quad([X(s0+Le*.3),h,zz],[X(s0+Le*.3),yy-H/2-.05,zz],[X(s0+.3),yy-H/2-.05,zz],[X(s0+.02),h-.1,zz],C.c,I(),[0,0,g])}lids.box(X(s0+Le*.84),X(s0+.45),yy-H/2-.07,yy-H/2-.04,z-Wd/2-.13,z+Wd/2+.13,C.b,I())});c.zmin=Wd*(ne===2?1.06:.5)+.45;return-(yy-H/2)}

// ---------- bits and pieces for the one-off details (measurements in real meters, like the tables) ----------
// things on top of the middle fin go when that fin makes room for an engine on the back
const offFin=(c,s0,s1,y,z)=>c.split&&!z&&y*c.k>c.top(Math.min((s0+s1)/2*c.k,c.F.s1))+.25;
// a patch lying on the side of the body
const patch=(c,s0,s1,y0,y1,col,o={})=>{const{A,X,k,F}=c,id=o.id||I(),n=o.n||4,m=3,G=o.F||F;for(const g of o.one?[o.one]:[1,-1]){const R=[];for(let i=0;i<=n;i++){const r=[],s=lerp(s0,s1,i/n)*k,d=o.round?Math.sqrt(Math.max(0,1-(2*i/n-1)**2)):1,yc=(y0+y1)/2;for(let j=0;j<=m;j++){const y=(yc+(lerp(y0,y1,j/m)-yc)*d)*k;r.push([X(s),y,g*(G.at(s).z+G.half(s,y)+(o.d||.014))])}R.push(r)}A.grid(R,i=>[R[i][0][0],y0*k,0],()=>col,id)}};
// a small air scoop on the skin, one each side: open at the front, fading out at the back
const scoop=(c,s0,d,l,w,h)=>{l*=1.35;w*=1.35;h*=1.4;const{A,X,C,k,F}=c,a=(90-d)*RAD_;for(const g of d<2?[1]:[1,-1]){const id=I(),R=[0,.25,.6,1].map(t=>{const s=(s0+l*t)*k,[y,z]=F.pt(s,a),[y1,z1]=F.pt(s,a+.05),[y2,z2]=F.pt(s,a-.05),L=Math.hypot(y1-y2,z1-z2)||1,ty=(y1-y2)/L,tz=(z1-z2)/L,u=1-t*t*.97,nn=nrm(ty,tz,y,z,F,s),r=[];for(let j=0;j<=8;j++){const b=j/8*Math.PI,e=Math.cos(b)*w*k*.5*(1-.35*t),f=Math.sin(b)**.7*h*k*u-.015;r.push([X(s),y+ty*e+nn[0]*f,g*(z+tz*e+nn[1]*f)])}return r});A.grid(R,i=>{const s=(s0+l*[0,.25,.6,1][i])*k,q=F.at(s);return[X(s),q.m,g*q.z]},()=>C.a,id);const m=R[0][4],b0=R[0][0],b8=R[0][8],c0=[b0[0]-.03,(b0[1]+b8[1])/2,(b0[2]+b8[2])/2];for(let j=0;j<8;j++)A.tri(c0,[R[0][j][0]-.02,R[0][j][1],R[0][j][2]],[R[0][j+1][0]-.02,R[0][j+1][1],R[0][j+1][2]],"#2E363C",228,[1,0,0])}},nrm=(ty,tz,y,z,F,s)=>{const q=F.at(s),n=[tz,-ty],o=(y-q.m)*n[0]+(z-q.z)*n[1];return o<0?[-n[0],-n[1]]:n};
// a round tank or pod: nose, belly, tail
const tank=(c,s0,s1,y,z,r,o={})=>{if(offFin(c,s0,s1,y,z))return;const{X,k,C}=c,A=c.A,pr=[[0,.02],[.04,.38],[.12,.7],[.24,.93],[.38,1],[.58,1],[.74,.86],[.88,.52],[.97,.16],[1,.02]];for(const g of z?[1,-1]:[1]){rev(A,pr.map(([t,q])=>[X(lerp(s0,s1,t)*k),q*r*k]),o.c||C.b,I(),18,y*k,g*z*k);if(o.fins)for(const a of o.fins){const d=[Math.sin(a),Math.cos(a)],L0=s1-s0,p=(f,q)=>[X((s0+L0*f)*k),(y+d[0]*q*r)*k,g*(z+d[1]*q*r)*k];A.quad(p(.8,.5),p(1,.2),p(1.02,1.5),p(.92,1.5),C.c,I(),[0,d[1],-d[0]])}}};
// a flat plate cut to an outline of [s,y] points, standing at z
const slab=(c,pts,z0,z1,col,o={})=>{const{A,X,k}=c,id=I();for(const g of o.one?[1]:[1,-1]){const P=(p,z)=>[X(p[0]*k),p[1]*k,g*z*k],m=pts.reduce((a,p)=>[a[0]+p[0]/pts.length,a[1]+p[1]/pts.length],[0,0]);pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];A.tri(P(m,z0),P(p,z0),P(q,z0),col,id,[0,0,g*(z0-z1)]);A.tri(P(m,z1),P(p,z1),P(q,z1),col,id,[0,0,g*(z1-z0)]);A.quad(P(p,z0),P(q,z0),P(q,z1),P(p,z1),col,id,[-(p[0]+q[0])/2+m[0],(p[1]+q[1])/2-m[1],0])})}};
const pylon=(c,z,s0,s1,y1,o={})=>{(c.pyl||(c.pyl=[])).push([z*c.k,(s0+s1)/2*c.k,y1*c.k]);const{W,k,C,X}=c,A=c.A;two(g=>{const t=s=>W.yB(cl((s*k-W.it(z*k)[1])/(W.it(z*k)[2]-W.it(z*k)[1]),.02,.98),z*k)+.03;for(const d of[-.05,.05])A.quad([X(s0*k),t(s0),g*z*k+d],[X(s1*k),t(s1),g*z*k+d],[X((s1-.2)*k),y1*k,g*z*k+d],[X((s0-.1)*k),y1*k,g*z*k+d],C.b,I(),[0,0,d]);A.quad([X(s0*k),t(s0),g*z*k-.05],[X(s0*k),t(s0),g*z*k+.05],[X((s0-.1)*k),y1*k,g*z*k+.05],[X((s0-.1)*k),y1*k,g*z*k-.05],C.b,I(),[1,0,0])})};
const spike=(c,s0,s1,y,z,r=.022,y1=y,col=K.steelL,one=0)=>{if(offFin(c,s0,s1,y,z))return;for(const g of z&&!one?[1,-1]:[1])rod(c.A,[c.X(s0*c.k),y*c.k,g*z*c.k],[c.X(s1*c.k),y1*c.k,g*z*c.k],r*.5,col,I(),6,r)};
const cone=(c,p,y,z,col="#5D666D")=>{if(!c.out)for(const g of z?[1,-1]:[1])rev(c.A,p.map(([s,r])=>[c.X(s*c.k),Math.max(.006,r*c.k)]),col,I(),22,y*c.k,g*z*c.k)};
const gun=(c,s0,s1,y,z,r=.03)=>{for(const g of z?[1,-1]:[1])rod(c.A,[c.X(s0*c.k),y*c.k,g*z*c.k],[c.X(s1*c.k),y*c.k,g*z*c.k],r,K.black,I(),7)};

// ---------- the real planes ----------
const REAL={};
{const s=V(558,.01644),y=V(728,-.01644),t=V(736,-.01641),z=V(450,-.01676);
REAL["F-86 Sabre"]={L:11.44,lines:[2.65,4.45,6.35,9.3],ag:[.25,2.05,.2],
 body:[[.1,.37,.33,-.66,2.3,-.18,2.8],[.3,.46,.37,-.76,2.3,-.24,3],[.72,.55,.46,-.84,2.25,-.28,3],[1.4,.64,.57,-.89,2.2,-.28,3],[2.2,.69,.64,-.91,2.2,-.26,3],[3.3,.71,.68,-.91,2.2,-.22,2.9],[4.6,.71,.7,-.9,2.2,-.15,2.8],[6,.66,.72,-.85,2.1,-.07,2.5],[7.4,.57,.73,-.68,2.05,.02,2.2],[8.9,.45,.7,-.44,2,.12,2],[9.7,.37,.6,-.27,2,.16,2],[10.49,.28,.42,-.1,2,.16,2]],
 nose:{open:1,sh:[-.17],lip:.05,d:1,split:"v",ss:.55,c:"#D0D6DA"},
 add:[{q:[[8.4,.12,.8,.3,2],[9.3,.26,.84,.3,2],[10.2,.24,.79,.36,2],[10.9,.16,.7,.45,2],[11.24,.04,.64,.55,2]],deck:1}],
 eng:{end:10.49,y:.14,s:5.1,tb:2.2},
 wing:{q:[[0,2.2,5.9,-.74,.11],[.72,2.86,5.72,-.7,.11],[5.66,6.8,8.26,-.33,.1]],rt:.4,ra:.8,el:[[.76,1,.85,2.95],[.74,1,3,5.2],[0,.13,.95,5.2,1]]},
 fin:[{q:[[.72,8.55,10.55,.09],[1.02,8.95,10.72,.09],[2.72,10.2,11.1,.08]],h:.68,rt:.14,ra:.9}],
 tail:{q:[[.1,9.1,10.75,.55,.09],[.42,9.35,10.75,.55,.09],[2.34,10.75,11.44,.9,.09]],rt:.2,h:.68},
 can:{ws:2.02,q:[[1.18,.12,.5,2.6],[1.5,.3,.72,2.8],[2.02,.42,1.02,2.3],[2.6,.45,1.09,2.1],[3.2,.42,1.03,2],[3.75,.3,.88,2],[4.3,.06,.7,2]],fr:[[2.0,.09],[3.72,.05]],arc:52},
 gear:{gh:1.79,n:{s:.66,r:.24,w:.08,d0:.15,d1:1.1},m:{s:5.35,z:1.16,z0:1.75,r:.34,w:.11}},
 x(c){for(const[q,d]of[[.28,1.06],[.1,.98],[-.1,1.02]]){patch(c,d,d+.42,q-.05,q+.05,"#3A4248",{round:1,n:6});}pitotWing(c,5.0,.9)}};
}
// a thin speed probe on the front edge of each wing
function pitotWing(c,z,l,one=1){const{W,X,k}=c,A=c.A,zz=z*k,q=W.it(zz);for(const g of one?[1]:[1,-1])rod(A,[X(q[1]-l*k),q[3]-.02,g*zz],[X(q[1]+.1),q[3],g*zz],.014,K.steelL,I(),5,.022)}

REAL["F-4 Phantom II"]={L:17.6,spine:.2,hot:null,lines:[1.94,3.5,7.2,10.2,12.6],rad:[1.94,"#434B52"],
 body:[[0,.02,-.75,-.79,2],[.12,.13,-.63,-.88,2],[.41,.27,-.42,-.96,2],[.97,.43,-.14,-1.03,2],[1.94,.6,.16,-1.08,2],[2.5,.65,.26,-1.08,2.1],[3.5,.7,.42,-1.03,2.2],[4.7,.7,.62,-.93,2.3],[6.1,.68,1.02,-.86,2.1],[7.1,.66,1.17,-.84,2.1,.3],[9.8,.66,1.2,-.82,2.2,.3],[12.4,.62,1.21,-.72,2.2,.3],[13.5,.53,1.2,-.5,2.2,.35],[14.5,.42,1.19,-.28,2.1,.5],[15.7,.3,1.15,.12,2,.65],[16.6,.2,1.1,.42,2,.78],[17.35,.08,1.03,.68,2,.85]],
 trunk:[{hold:1,sh:[-.14,-.05],d:1.6,lip:.03,q:[[4.78,.3,.62,-.64,6,null,6,1],[5.6,.33,.67,-.7,5.5,null,5.5,1],[6.6,.36,.7,-.76,5,null,5,.97],[8.2,.5,.72,-.8,4,null,3.4,.8],[9.8,.54,.7,-.82,3.4,-.15,2.6,.68],[11.6,.52,.62,-.82,3,-.22,2.3,.66],[12.6,.48,.4,-.8,2.4,-.26,2.1,.67],[13.25,.44,.16,-.72,2,-.28,2,.68]]}],
 eng:{end:13.25,y:-.28,z:.68,s:8.4,host:0,tb:1.4,nv:.8},
 wing:{q:[[0,5.1,11.6,-.62,.06],[1.28,6.52,11.85,-.58,.06],[4.17,9.7,12.48,-.56,.05],[4.18,9.38,12.48,-.56,.05],[5.85,11.42,12.82,-.2,.04]],el:[[.76,1,1.5,2.9],[.76,1,2.95,4.12],[0,.1,1.6,4.1,1],[0,.12,4.25,5.8,1]]},
 fold:4.18,
 fin:[{q:[[1.1,12.4,17.1,.05],[1.25,12.7,17.22,.05],[2.75,15.6,17.24,.05]],h:.74,rt:.0}],
 tail:{q:[[.1,14.5,17.0,.72,.05],[.42,14.78,17.04,.62,.05],[2.41,16.63,17.28,-.38,.04]],gap:.18},
 can:{two:1,ws:3.3,q:[[2.36,.14,.24,2.6],[2.8,.34,.48,2.8],[3.3,.45,.76,2.5],[4,.49,.97,2.2],[4.7,.48,1.09,2.2],[5.5,.46,1.19,2.2],[6.1,.42,1.22,2.1],[7,.3,1.2,2]],fr:[[3.3,.1]],split:[4.5,4.8],sol:6.02},
 gear:{gh:2.2,n:{s:3.02,r:.24,w:.08,twin:1,fw:-.1,d0:.2,d1:1.2},m:{s:9.85,z:2.73,r:.4,w:.13,fw:.05}},hook:[12.6,14.9],
 x(c){const{C,k}=c;if(!c.out)slab(c,[[4.05,-.62],[4.14,.62],[4.95,.66],[4.95,-.66]],.755,.785,C.e);tank(c,.95,2.6,-1.13,0,.13,{c:"#565F66"});
  // bare metal behind the hot nozzles, and the vents above the intakes
  spike(c,17.3,17.75,.84,0,.03);pylon(c,2.05,8.6,10.6,-.95);pylon(c,3.4,9.9,11.6,-.92)}};

{const s=V(39,.01484),y=V(254,-.01484);
REAL["MiG-21"]={L:14.56,spine:.12,lines:[2.3,4.3,7.2,9.65,12.4],
 body:[[1.02,.43,.36,-.52,2],[1.3,.47,.4,-.54,2],[1.9,.53,.46,-.58,2],[2.9,.56,.55,-.61,2],[4.3,.59,.62,-.63,2],[5.8,.63,.64,-.64,2],[9.6,.63,.63,-.65,2],[11.3,.58,.55,-.62,2],[12.4,.5,.44,-.55,2],[13.06,.44,.38,-.5,2]],
 nose:{open:1,lip:.03,d:.9,c:"#C4CCD0",cone:{y:-.08,p:[[0,.01],[.35,.11],[1.02,.3],[1.45,.36],[1.9,.34]],c:"#5E6A66"}},
 add:[{q:[[4.56,.35,1.035,.2,2.3],[5.2,.33,1.02,.2,2.4],[6.4,.27,.97,.2,2.3],[7.6,.15,.91,.3,2.2],[9.6,.1,.89,.3,2.2],[11,.06,.86,.3,2]],deck:1}],
 eng:{end:13.06,y:-.06,s:7.6,tb:1.6,nv:.3},
 wing:{q:[[0,4.1,10.03,-.14,.045],[.55,4.95,10.03,-.16,.045],[3.58,9.56,10.03,-.27,.045]],el:[[.82,1,.7,1.95],[.66,1,2,3.35]],fence:[[2.92,.3,.92,.1]]},
 fin:[{q:[[.8,9.5,12.7,.06],[1,10.05,13.1,.06],[2.2,12.72,14.28,.06],[2.36,13.4,14.56,.05]],h:.72,r:[1.02,2.1]},{vent:1,q:[[-1.02,10.45,11.5,.05],[-.95,10.0,11.75,.05],[-.5,9.65,12.3,.05]]}],
 tail:{q:[[.3,10.85,13.1,.04,.05],[.58,11.17,13.2,.04,.05],[1.84,13.22,14.14,.0,.05]],gap:.4},
 can:{ws:3.55,q:[[2.92,.1,.6,2.6],[3.2,.27,.82,2.8],[3.55,.34,1,2.4],[4,.37,1.05,2.3],[4.56,.36,1.04,2.3],[5.0,.34,1.02,2.3]],fr:[[3.55,.07],[4.52,.06]],sol:4.56,arc:54},
 gear:{gh:1.57,n:{s:3.43,r:.25,w:.085,d0:-.9,d1:-.15},m:{s:8,z:1.36,z0:1.5,r:.4,w:.1,y:-.3}},
 x(c){spike(c,-.42,1.25,.46,0,.03,.42);tank(c,12.8,14.25,0,1.84,.05);two(g=>0);pylon(c,2.0,7.4,8.9,-.5)}};
}

REAL["P-80 Shooting Star"]={L:10.52,lines:[1.6,2.9,6.6,8.6],ag:[.5,2.7,.17],
 body:[[0,.03,-.22,-.32,2],[.12,.15,-.08,-.47,2],[.5,.28,.13,-.6,2],[1.2,.43,.36,-.7,2],[2.2,.56,.55,-.76,2],[3.3,.65,.66,-.78,2.05],[4.6,.69,.71,-.78,2.1],[6,.68,.71,-.74,2.1],[7.6,.59,.66,-.62,2],[9,.45,.55,-.45,2],[10.5,.31,.38,-.28,2]],
 trunk:[{sh:[-.12,.12],lip:.03,q:[[3.02,.25,.14,-.58,2.8,null,2.8,.7],[3.4,.29,.18,-.62,2.8,null,2.8,.68],[4.3,.28,.18,-.62,2.5,null,2.5,.63],[5.6,.18,.08,-.54,2.3,null,2.3,.57],[6.8,.06,-.1,-.4,2,null,2,.5]]}],
 eng:{end:10.5,y:.05,s:5.1,tb:2.6},
 wing:{q:[[0,3.5,6.95,-.55,.11],[.72,3.62,6.9,-.5,.11],[1.05,4.06,6.62,-.48,.12],[5.2,4.76,5.93,-.2,.12],[5.92,4.88,5.8,-.15,.12]],rt:.62,ra:.5,el:[[.76,1,1.1,3.2],[.74,1,3.3,5.1]]},
 fin:[{q:[[.58,8.45,10.45,.1],[.85,8.95,10.44,.1],[2.1,9.55,10.28,.1],[2.4,9.66,10.18,.1]],h:.72,rt:.4,ra:.6,r:[.8,2.2]}],
 tail:{q:[[.1,8.65,9.95,.46,.09],[.42,8.8,9.92,.46,.09],[2.3,9.4,9.8,.5,.09]],rt:.3,ra:.5,h:.7},
 can:{ws:3.0,q:[[2.52,.1,.64,2.6],[2.75,.27,.84,2.6],[3.0,.34,.97,2.3],[3.5,.37,1.03,2.1],[4.05,.3,.93,2],[4.6,.05,.73,2]],fr:[[3.0,.07],[4.0,.05]],arc:50},
 gear:{gh:1.5,n:{s:1.64,r:.25,w:.08,d0:.1,d1:1},m:{s:5.28,z:1.33,z0:1.75,r:.33,w:.09}},
 x(c){for(const[a,y]of[[.42,-.02],[.34,-.18],[.5,-.33]])patch(c,a,a+.3,y-.035,y+.035,"#3A4248",{round:1,n:5});tank(c,3.5,7.3,-.52,5.45,.33,{fins:[0]});spike(c,9.25,9.9,2.15,0,.02)}};

REAL.Meteor={L:12.5,lines:[1.05,3.5,5.4,7.6,10],
 body:[[0,.06,.02,-.12,2],[.12,.19,.12,-.25,2.1],[.5,.35,.32,-.42,2.3],[1.05,.48,.5,-.54,2.5],[2,.61,.69,-.61,2.6],[3.4,.66,.77,-.6,2.6],[5.3,.64,.75,-.5,2.5],[7.4,.5,.67,-.35,2.2],[9.9,.31,.55,-.1,2],[11.3,.14,.46,.08,2],[11.7,.04,.35,.2,2]],
 nac:{s:2.29,z:2.35,end:7.5,y:0,in:.5,bullet:1},eng:{end:11.7,y:0},
 wing:{q:[[0,3.2,6.9,-.27,.12],[.66,3.26,6.8,-.27,.12],[1.1,3.3,6.45,-.27,.12],[2.35,3.4,6.45,-.27,.12],[3,3.48,6.42,-.24,.12],[5.2,4.0,5.82,-.07,.11],[5.66,4.14,5.72,-.03,.1]],rt:.55,ra:.5,el:[[.77,1,3.15,5.1],[.78,1,.95,1.68]]},
 fold:3.4,
 fin:[{keep:1,q:[[-.26,10.55,10.95,.1],[-.1,10.32,11.55,.1],[.2,10.1,11.98,.09],[.62,10.2,12.26,.09],[1.34,10.66,12.33,.08],[1.85,10.97,12.15,.08],[2.15,11.2,11.92,.08],[2.26,11.4,11.72,.08]],h:.62,r:[.1,1.9]}],
 tail:{q:[[.04,10.4,12.15,1.34,.09],[.3,10.48,12.18,1.34,.09],[1.7,10.9,12.1,1.34,.09],[2.42,11.12,11.95,1.34,.09]],top:1,rt:.6,ra:.45,h:.6},
 can:{ws:1.97,q:[[1.36,.14,.55,2.6],[1.62,.31,.82,2.6],[1.97,.39,1.02,2.3],[2.4,.4,1.06,2.1],[2.9,.35,1,2],[3.55,.08,.77,2]],fr:[[1.97,.08],[2.55,.07]],arc:50},
 gear:{gh:1.52,n:{s:.66,r:.29,w:.1,d0:.2,d1:1.1},m:{s:4.54,z:1.5,z0:1.5,r:.4,w:.11}},
 x(c){for(const y of[.06,-.24])patch(c,.85,1.4,y-.05,y+.05,"#3A4248",{round:1,n:6});tank(c,10.2,12.5,1.34,0,.11,{c:c.C.a})}};

REAL["F-84 Thunderjet"]={L:11.61,lines:[.28,2.2,5.6,9],ag:[.3,2.2,.2],
 body:[[0,.33,.34,-.24,2],[.1,.38,.41,-.29,2],[.35,.44,.5,-.38,2],[1,.54,.65,-.55,2],[2.1,.63,.76,-.69,2],[4,.7,.83,-.78,2],[5.5,.7,.84,-.78,2],[7,.64,.75,-.62,2],[9,.48,.6,-.46,2],[10.3,.37,.48,-.47,2],[11.61,.29,.35,-.28,2]],
 nose:{open:1,lip:.04,d:1,split:"h",ss:.4,c:"#D0D6DA"},
 eng:{end:11.6,y:.03,s:5.4,tb:2},
 wing:{q:[[0,3.95,6.92,-.2,.12],[.7,4.07,6.79,-.17,.12],[5.5,4.57,6.22,.27,.11]],el:[[.78,1,.95,2.75],[.76,1,2.85,5.3]]},
 fin:[{q:[[.58,9.05,11.5,.09],[.8,9.62,11.5,.09],[1.6,10.1,11.42,.09],[2.3,10.42,11.28,.09],[2.62,10.6,11.18,.09]],h:.66,rt:.34,ra:.55,r:[.72,2.4]}],
 tail:{q:[[.1,9.7,11.02,.74,.09],[.4,9.76,11.0,.75,.09],[2.3,10.1,10.86,.93,.09]],rt:.18,ra:.5,h:.6},
 can:{ws:2.93,q:[[2.2,.14,.74,2.8],[2.5,.31,1,2.8],[2.93,.39,1.22,2.4],[3.5,.4,1.3,2.1],[4.3,.37,1.2,2],[5,.24,1.02,2],[5.5,.05,.85,2]],fr:[[2.93,.09],[4.95,.06]],arc:52},
 gear:{gh:1.7,n:{s:.5,r:.25,w:.09,d0:.1,d1:1.1},m:{s:5.65,z:2.66,z0:2.75,r:.36,w:.11}},
 x(c){for(const[a,y]of[[.22,.34],[.45,.38]])patch(c,a,a+.26,y-.045,y+.045,"#3A4248",{round:1,n:5});tank(c,3.22,7.68,.33,5.86,.38,{fins:[0,Math.PI]});gun(c,3.8,4.3,-.16,.95,.03)}};

REAL["F9F Panther"]={L:11.84,lines:[.95,2.3,5.6,7.6],
 body:[[0,.03,.01,-.05,2],[.12,.15,.14,-.18,2],[.45,.33,.31,-.37,2],[.95,.48,.43,-.5,2],[2.3,.69,.62,-.65,2],[4,.79,.79,-.73,2],[5.9,.76,.85,-.77,2],[7.7,.65,.8,-.74,2],[9.2,.48,.55,-.58,2],[10.43,.32,.26,-.38,2]],
 trunk:[{sh:[0,.2],lip:.035,d:1,q:[[4.88,.7,.34,-.4,1.5,null,1.5,.83],[5.6,.75,.34,-.41,1.5,null,1.5,.82],[7,.72,.24,-.32,1.5,null,1.5,.72],[8.3,.5,.12,-.22,1.6,null,1.6,.55],[9.5,.16,.0,-.1,2,null,2,.42]]}],
 add:[{q:[[7.7,.22,.84,.2,2],[8.8,.24,.95,.05,2],[9.8,.2,1.08,.1,2.1],[10.45,.16,1.12,.33,2.2],[11.1,.1,1.1,.52,2.2],[11.8,.05,1.05,.68,2.2]],deck:1}],
 eng:{end:10.43,y:-.06,s:5.6,tb:2},
 wing:{q:[[0,5.8,9.4,-.05,.07],[.55,5.8,9.4,-.05,.07],[1.42,5.7,7.9,-.05,.11],[1.5,5.1,7.78,-.05,.12],[1.85,5.12,7.62,-.03,.12],[5.3,5.3,6.7,.2,.1]],el:[[.76,1,1.95,3.4],[.74,1,3.5,5.1],[0,.14,1.9,5.1,1]]},
 fold:2.25,
 fin:[{q:[[.9,8.5,11.84,.05],[1.35,9.4,11.82,.06],[2.15,10.3,11.76,.07],[2.77,10.92,11.7,.07],[3.0,11.15,11.6,.07]],h:.74,rt:.22,ra:.5,r:[1.05,2.85]}],
 tail:{q:[[.04,10.28,11.66,1.55,.08],[.2,10.35,11.66,1.55,.08],[2.68,11.0,11.67,1.55,.08]],top:1,rt:.4,ra:.5,h:.64},
 can:{ws:3.25,q:[[2.48,.12,.64,2.8],[2.8,.29,.94,2.8],[3.25,.37,1.14,2.4],[3.7,.39,1.2,2.1],[4.4,.35,1.12,2],[5.3,.06,.86,2]],fr:[[3.25,.09],[4.25,.08],[4.72,.05]],arc:50},
 gear:{gh:1.5,n:{s:2.19,sg:1,r:.24,w:.08},m:{s:5.95,z:1.34,z0:1.62,r:.36,w:.11}},hook:[9,10.35],
 x(c){for(const[a,y]of[[.34,-.1],[.55,-.16]])patch(c,a,a+.26,y-.045,y+.045,"#3A4248",{round:1,n:5});tank(c,4.69,7.48,.2,5.5,.26)}};

REAL["MiG-15"]={L:10.1,lines:[.28,2.75,5.1,6.9],
 body:[[0,.45,.54,-.48,2],[.1,.49,.56,-.52,2],[.35,.54,.59,-.57,2],[1.2,.66,.69,-.66,2],[2.7,.72,.75,-.7,2],[4.5,.73,.77,-.69,2],[5.9,.68,.73,-.58,2],[7,.53,.65,-.42,2],[8.1,.31,.45,-.21,2]],
 nose:{open:1,lip:.03,d:.9,split:"v",ss:.4,c:"#D0D6DA"},
 add:[{q:[[6.6,.14,.76,.2,2],[7.6,.2,.7,.2,2],[8.3,.13,.62,.3,2],[8.72,.03,.56,.42,2]],deck:1}],
 eng:{end:8.1,y:.1,s:4.4,tb:2.2},
 wing:{q:[[0,1.5,5.04,.06,.1],[.75,2.53,5.04,.05,.1],[1.22,3.15,5.04,.03,.1],[4.72,5.34,7.07,-.08,.09],[5.04,5.55,7.17,-.1,.09]],rt:.34,ra:.5,el:[[.77,1,1.3,3.05],[.72,1,3.15,4.6]],fence:[[1.62,.0,.9,.12],[2.75,.0,.9,.12]]},
 fin:[{q:[[.68,5.9,8.55,.09],[.82,6.25,8.66,.09],[1.6,7.5,9.42,.08],[2.37,8.7,10.02,.08],[2.55,9.0,9.95,.08]],h:.66,rt:.2,ra:.6,r:[.85,2.3]}],
 tail:{q:[[.03,8.0,9.62,1.65,.08],[.15,8.19,9.62,1.65,.08],[1.64,9.67,10.1,1.65,.08]],top:1,rt:.16,ra:.7,h:.66},
 can:{ws:2.42,q:[[1.32,.14,.66,2.8],[1.6,.31,.9,2.8],[1.95,.38,1.08,2.5],[2.42,.41,1.19,2.2],[2.85,.4,1.21,2.1],[3.3,.31,1.08,2],[3.95,.04,.77,2]],fr:[[1.97,.07],[2.42,.09],[3.3,.07]],arc:50},
 gear:{gh:1.34,n:{s:1.2,r:.24,w:.08,d0:-.5,d1:.2},m:{s:4.3,z:1.93,z0:1.95,r:.33,w:.09}},
 x(c){gun(c,.05,1.6,-.6,.0,.04);c.A;for(const z of[.24])gun(c,.15,1.5,-.52,z,.03);pitotWing(c,3.9,.6)}};

REAL["MiG-17"]={L:11.26,lines:[.3,2.75,6,7.7],
 body:[[0,.45,.47,-.52,2],[.1,.5,.51,-.57,2],[.35,.55,.55,-.62,2],[1.25,.65,.66,-.69,2],[2.8,.71,.73,-.73,2],[4.2,.72,.74,-.73,2],[6,.69,.69,-.67,2],[7.7,.55,.55,-.53,2],[9.05,.31,.28,-.27,2]],
 nose:{open:1,lip:.03,d:.9,split:"v",ss:.4,c:"#D0D6DA"},
 add:[{q:[[6.9,.14,.7,.2,2],[8.2,.22,.58,.0,2],[9.1,.16,.5,.1,2],[9.75,.04,.42,.25,2]],deck:1}],
 eng:{end:9.05,y:.0,s:4.9,tb:2.2},
 wing:{q:[[0,1.15,5.23,.02,.08],[.7,1.9,5.23,.01,.08],[1.37,2.62,5.23,0,.08],[2.7,4.1,6.3,-.04,.08],[4.1,5.4,7.38,-.08,.07],[4.82,6.05,7.95,-.1,.07]],rt:.75,ra:.35,el:[[.77,1,1.45,2.9],[.74,1,3,4.3]],fence:[[1.62,0,.9,.12],[2.68,0,.9,.12],[3.75,0,.85,.11]]},
 fin:[{q:[[.55,6.3,9.4,.08],[.66,6.9,9.68,.08],[1.5,8.35,10.5,.07],[2.4,9.9,11.15,.07],[2.54,10.15,11.12,.07]],h:.68,rt:.2,ra:.65,r:[.72,2.3]}],
 tail:{q:[[.03,8.85,10.05,1.58,.07],[.18,9.05,10.07,1.58,.07],[1.64,10.66,11.26,1.58,.07]],top:1,rt:.16,ra:.7,h:.66},
 can:{ws:1.9,q:[[1.22,.14,.64,2.8],[1.5,.33,.9,2.8],[1.9,.4,1.1,2.3],[2.3,.4,1.12,2.1],[2.75,.3,1.0,2],[3.3,.05,.76,2]],fr:[[1.9,.09],[2.72,.07]],arc:50},
 gear:{gh:1.4,n:{s:1.35,r:.24,w:.08,d0:-.5,d1:.2},m:{s:4.75,z:1.92,z0:1.95,r:.33,w:.09}},
 x(c){gun(c,.0,1.6,-.63,0,.04);gun(c,.1,1.5,-.55,.24,.03);pitotWing(c,4.4,1);slab(c,[[7.1,-.55],[8.6,-.4],[8.7,-.5],[7.2,-.78]],-.02,.02,c.C.b,{one:1})}};

REAL["MiG-19"]={L:12.6,lines:[.3,2.6,5.1,8.8],
 body:[[0,.47,.49,-.54,2],[.1,.5,.52,-.57,2],[.35,.54,.57,-.6,2],[1.3,.63,.69,-.66,2],[2.6,.72,.74,-.69,2],[4.3,.79,.78,-.71,2.1],[6.1,.81,.77,-.7,2.2],[8.8,.77,.6,-.6,2.6],[9.8,.75,.47,-.43,2.9],[10.45,.73,.35,-.31,3]],
 nose:{open:1,lip:.03,d:1,split:"v",ss:.3,c:"#D0D6DA"},
 add:[{q:[[8,.12,.74,.3,2],[9.4,.22,.62,.2,2],[10.3,.2,.52,.1,2],[11,.05,.42,.3,2]],deck:1}],
 eng:{end:10.45,y:.02,z:.36,s:5,tb:1.8,nv:.7},hot:9.5,
 wing:{q:[[0,1.0,5.5,-.06,.08],[.72,2.2,6.05,-.08,.08],[2.67,5.28,7.92,-.19,.08],[4.54,8.3,9.69,-.3,.07]],rt:.1,el:[[.77,1,.95,2.6],[.72,1,2.75,4.35]],fence:[[1.5,.08,.82,.24]]},
 fin:[{q:[[.66,7.1,10.4,.06],[1.0,8.6,10.9,.07],[2.2,10.6,12.4,.06],[2.32,10.82,12.54,.06]],h:.7,r:[1.05,2.1]},{vent:1,q:[[-.9,8.05,9.0,.05],[-.82,7.6,9.4,.05],[-.45,7.0,9.9,.05]]}],
 tail:{q:[[.4,8.6,10.7,.27,.06],[.75,9.1,11.07,.27,.06],[2.3,11.3,12.6,.27,.05]]},
 can:{ws:1.95,q:[[1.28,.14,.68,2.8],[1.6,.32,.92,2.8],[1.95,.38,1.06,2.4],[2.35,.38,1.09,2.1],[3.1,.3,.96,2],[4,.05,.79,2]],fr:[[1.95,.09],[3.15,.07]],arc:50},
 gear:{gh:1.5,n:{s:1.65,r:.25,w:.08,d0:-.5,d1:.2},m:{s:5.5,z:2.08,z0:2.1,r:.34,w:.1}},
 x(c){spike(c,-1.5,.5,-.46,.14,.025,-.5);gun(c,1.35,2.9,-.07,.9,.045);tank(c,1.9,3.3,-.07,.9,.13,{c:c.C.a});gun(c,.2,1.7,-.5,.3,.035);tank(c,11.2,12.75,.27,2.3,.05)}};

REAL["F-100 Super Sabre"]={L:14.57,lines:[.7,2.9,5,9.7,12.3],ag:[.1,2.1,.24],hot:11.9,
 body:[[0,.52,.15,-.46,2.2],[.1,.55,.19,-.48,2.2],[.35,.58,.25,-.52,2.2],[.8,.62,.33,-.57,2.2],[2.1,.74,.55,-.66,2.2],[3.3,.82,.73,-.72,2.15,0],[4.5,.86,.88,-.78,2.1,0],[6,.87,.95,-.84,2.1,0],[8,.86,.95,-.89,2.1,0],[9.7,.81,.9,-.89,2.1,0],[11.3,.69,.73,-.84,2.05],[12.5,.58,.56,-.74,2],[13.6,.5,.42,-.57,2]],
 nose:{open:1,lip:.035,d:1.2,c:"#D0D6DA"},
 eng:{end:13.6,y:-.08,s:7.5,tb:1.4,nv:.55},
 wing:{q:[[0,4.1,9.7,-.42,.07],[.86,5.05,9.7,-.42,.07],[2.19,6.53,9.95,-.43,.07],[5.9,10.66,11.9,-.48,.06]],rt:.22,ra:.85,el:[[.77,1,1,2.1],[.72,1,2.3,4.5],[0,.14,1.2,5.6,1]],fence:[[4.6,.4,1,.12]]},
 fin:[{q:[[.8,9.6,13.0,.045],[1.25,11.0,13.38,.05],[3.15,13.45,14.5,.05],[3.32,13.8,14.57,.05]],h:.7,r:[1.3,2.5]}],
 tail:{q:[[.3,10.6,12.9,-.56,.05],[.76,11.1,13.0,-.56,.05],[2.85,13.35,14.13,-.56,.045]],rt:.12,ra:.9},
 can:{ws:3.19,q:[[2.1,.14,.56,2.8],[2.6,.33,.83,2.8],[3.19,.43,1.06,2.4],[3.7,.46,1.18,2.2],[4.4,.44,1.19,2.1],[5,.4,1.15,2.1],[6,.33,1.06,2],[7.2,.2,.96,2]],fr:[[3.19,.1],[4.95,.06]],sol:4.98,arc:50},
 gear:{gh:2.05,n:{s:3.72,r:.24,w:.08,twin:1,d0:-1,d1:-.1},m:{s:8.2,z:1.87,z0:1.9,r:.38,w:.12}},
 x(c){spike(c,-1.6,.8,-.62,0,.028,-.52);patch(c,1.75,2.3,-.5,-.43,"#3A4248",{round:1,n:5});patch(c,1.95,2.5,-.38,-.31,"#3A4248",{round:1,n:5});pylon(c,2.9,8.2,9.7,-.85)}};

REAL.Hunter={L:14.05,lines:[.79,2.1,6.7,8.6,11.4],
 body:[[0,.03,.02,-.04,2],[.12,.16,.16,-.17,2],[.4,.32,.31,-.33,2],[.79,.43,.41,-.42,2],[1.5,.51,.5,-.49,2],[2.2,.58,.56,-.54,2],[3.9,.65,.62,-.63,2],[6.7,.66,.63,-.69,2],[8.6,.66,.63,-.69,2],[11.4,.56,.52,-.58,2],[12.7,.42,.42,-.44,2],[13.73,.31,.31,-.3,2]],
 trunk:[{sh:[0,.8],d:1.6,lip:.03,q:[[3.98,.74,.33,-.32,1.7,null,1.7,.78],[4.8,.8,.34,-.33,1.7,null,1.7,.8],[6.2,.76,.25,-.27,1.6,null,1.6,.72],[7.6,.5,.12,-.16,1.7,null,1.7,.6],[8.7,.18,.02,-.08,2,null,2,.5]]}],
 add:[{q:[[3.9,.33,.78,.3,2.2],[5,.2,.745,.3,2.2],[7,.14,.745,.3,2.2],[9.5,.13,.76,.3,2.2],[11,.09,.78,.3,2.2]],deck:1}],
 eng:{end:13.73,y:.0,s:7.2,tb:2.2,nv:.3},
 wing:{q:[[0,5.1,8.7,0,.07],[.66,5.1,8.5,0,.07],[1.0,5.1,8.1,0,.08],[1.5,5.0,8.25,-.01,.085],[1.56,4.64,8.29,-.01,.085],[2.8,5.82,8.87,-.09,.085],[4.9,7.85,9.82,-.24,.08],[5.13,8.07,9.9,-.25,.08]],rt:.3,ra:.9,el:[[.74,1,1.05,2.75],[.74,1,2.85,4.85]]},
 fin:[{q:[[.66,9.2,12.9,.05],[.8,9.9,13.08,.06],[1.02,10.6,13.15,.07],[1.5,11.4,13.33,.07],[2.3,12.65,13.58,.07],[2.5,12.98,13.64,.07]],h:.68,rt:.15,ra:.85,r:[1.1,2.35]}],
 tail:{q:[[.05,11.35,13.3,.96,.07],[.2,11.5,13.35,.96,.07],[1.71,13.1,14.05,.96,.06]],top:1,rt:.18,ra:.85,h:.66},
 can:{ws:2.33,q:[[1.5,.13,.52,2.8],[1.85,.32,.78,2.8],[2.33,.4,.97,2.3],[2.75,.41,1.01,2.1],[3.4,.37,.93,2],[3.95,.32,.8,2],[4.3,.27,.74,2]],fr:[[2.33,.09],[3.55,.07]],sol:3.6,arc:48},
 gear:{gh:1.72,n:{s:2.0,r:.23,w:.08},m:{s:6.55,z:2.2,z0:2.25,r:.36,w:.1}},
 x(c){tank(c,2.9,4.95,-.62,.3,.2,{c:c.C.b});tank(c,11.2,14.1,.98,0,.1,{c:c.C.a});for(const y of[-.34,-.48])patch(c,1.25,1.95,y-.035,y+.035,"#3A4248",{round:1,n:6});pitotWing(c,4.75,.9);pylon(c,2.55,5.3,7.4,-.55)}};

REAL["Mystère IV"]={L:12.85,lines:[.35,2.2,5.5,7.7,10],ag:[.3,1.5,.2],
 body:[[0,.44,.36,-.46,2],[.1,.48,.4,-.5,2],[.35,.52,.46,-.56,2],[1.1,.63,.63,-.71,2],[2.2,.73,.82,-.85,2],[3.5,.79,.91,-.93,2],[5.5,.8,.94,-.96,2],[7.5,.77,.93,-.92,2],[9,.68,.89,-.82,2],[10.5,.53,.74,-.62,2],[11.65,.36,.42,-.38,2]],
 nose:{open:1,sh:[.04],lip:.035,d:1,split:"v",ss:.4,c:"#D0D6DA"},
 eng:{end:11.65,y:.03,s:5.4,tb:2.2,nv:.35},
 wing:{q:[[0,3.2,7.7,-.33,.075],[.8,3.9,7.7,-.34,.075],[1.05,4.13,7.72,-.35,.075],[4.9,7.66,9.65,-.47,.07],[5.56,8.26,9.98,-.5,.07]],rt:.5,ra:.95,el:[[.75,1,1.15,2.9],[.74,1,3,5]]},
 fin:[{q:[[.8,8.6,11.55,.07],[1.02,9.1,11.75,.08],[2.6,11.3,12.72,.07],[2.78,11.55,12.83,.07]],h:.7,rt:.12,ra:.9,r:[1.25,2.6]}],
 tail:{q:[[.06,9.75,11.8,1.13,.07],[.2,9.88,11.8,1.13,.07],[2.0,11.5,12.6,1.13,.07]],top:1,rt:.3,ra:.9,h:.66},
 can:{ws:2.26,q:[[1.3,.14,.66,2.8],[1.7,.32,.88,2.8],[2.26,.39,1.12,2.3],[2.65,.39,1.15,2.1],[3.2,.35,1.08,2],[3.7,.24,.97,2],[4.1,.1,.92,2]],fr:[[2.26,.1],[3.45,.06]],sol:3.6,arc:50},
 gear:{gh:1.75,n:{s:1.9,r:.23,w:.08},m:{s:6.5,z:1.85,z0:2,r:.37,w:.1}},
 x(c){for(const y of[-.42,-.54])patch(c,1.1,1.7,y-.04,y+.03,"#3A4248",{round:1,n:5});pitotWing(c,5.0,1,0)}};

REAL["A-4 Skyhawk"]={L:12.25,lines:[.65,1.9,5,8.7],rad:[.3,"#565F66"],
 body:[[0,.06,-.59,-.7,2],[.06,.11,-.54,-.75,2],[.25,.19,-.44,-.8,2],[.65,.31,-.28,-.85,2],[1.3,.42,-.03,-.86,2],[1.9,.49,.17,-.86,2],[2.5,.53,.37,-.86,2],[3.3,.56,.66,-.86,2.1],[4.1,.57,.88,-.86,2.1],[5.3,.58,.96,-.86,2.1],[7,.6,1.02,-.83,2.1],[8.7,.59,1.07,-.56,2],[10,.51,1.08,-.27,2],[11.2,.39,.97,.05,2],[11.88,.32,.84,.2,2]],
 trunk:[{sh:[-.16,.1],lip:.03,d:1.2,q:[[3.88,.26,.58,-.16,2.5,null,2.5,.66],[4.3,.29,.62,-.2,2.5,null,2.5,.66],[5.4,.27,.62,-.22,2.3,null,2.3,.58],[6.8,.16,.5,-.12,2,null,2,.5],[8,.05,.3,.05,2,null,2,.5]]}],
 eng:{end:11.88,y:.52,s:6.2,tb:2.4},
 wing:{q:[[0,3.65,8.6,-.7,.06],[.55,4.15,8.6,-.69,.065],[4.19,7.34,8.62,-.58,.06]],rt:.36,ra:1,el:[[.74,1,.9,2.45],[.76,1,2.55,4.0],[0,.13,.95,3.8,1]]},
 fold:0,
 fin:[{q:[[1.0,8.5,12.05,.05],[1.3,9.15,12.12,.055],[3.05,11.2,12.2,.055],[3.3,11.5,12.22,.05]],h:.76,r:[1.45,3.1]}],
 tail:{q:[[.02,10.0,12.2,1.2,.06],[.45,10.45,12.25,1.2,.06],[1.86,11.8,12.27,1.2,.06]],top:1,h:.74},
 can:{ws:2.77,q:[[2.05,.12,.24,2.8],[2.35,.27,.5,2.8],[2.77,.34,.79,2.3],[3.15,.35,.9,2.1],[3.6,.33,.95,2],[4.1,.28,.95,2],[4.8,.16,.96,2]],fr:[[2.77,.09],[3.95,.06]],sol:3.98,arc:50},
 gear:{gh:2.15,n:{s:2.65,sg:1,r:.26,w:.08,fw:-.15},m:{s:5.4,z:1.2,z0:1.25,r:.32,w:.1,fw:-.1}},hook:[8.9,11.4],
 x(c){gun(c,3.7,4.7,-.5,.62,.032);pylon(c,2.0,5.5,7,-1);tank(c,11.9,12.3,1.2,0,.05);two(g=>{const{W,A,X,k,C}=c,z=1.25*k,q=W.it(z);rev(A,[[X(q[1]-.1),.02],[X(q[1]+.35*k),.13*k],[X(q[1]+1.7*k),.16*k],[X(q[1]+2.6*k),.03]],C.b,I(),14,q[3]-.1*k,g*z)})}};

REAL["F-8 Crusader"]={L:16.54,lines:[.85,3.75,6.5,10.5,13.9],rad:[.85,"#565F66"],spine:.16,
 body:[[0,.02,.48,.44,2],[.12,.07,.54,.38,2],[.35,.16,.62,.29,2],[.85,.33,.8,.08,2],[1.6,.5,.88,-.25,2.1,.3,2.4],[2.4,.62,.95,-.55,2.1,.1,3],[3.7,.77,1.15,-.72,2.1,-.1,3.4],[5.5,.83,1.18,-.79,2.1,-.1,3.4],[6.6,.85,1.08,-.84,2.2,-.05,3.2],[9,.86,.95,-.95,2.4,-.05,3],[12,.82,.86,-.99,2.2,-.05,2.8],[14,.69,.6,-.96,2.1],[15.55,.52,.18,-.87,2]],
 trunk:[{one:1,sh:[-.2],d:1.2,lip:.03,q:[[.86,.52,.13,-.53,2.9,-.18,2.4],[1.3,.57,.2,-.57,2.9,-.18,2.5],[2.2,.65,.3,-.62,2.9,-.15,2.8],[3.6,.72,.3,-.68,3,-.15,3.2],[5,.6,.2,-.6,3]]}],
 eng:{end:15.55,y:-.36,s:8,tb:1.7,nv:.6},hot:14.6,
 wing:{thru:1,q:[[0,5.75,11.0,.94,.065],[.93,6.75,11.37,.86,.065],[3.24,9.22,12.14,.62,.06],[3.25,8.97,12.14,.62,.06],[5.43,11.6,12.95,.38,.055]],rt:.08,el:[[.76,1,1,3.1],[.74,1,3.35,5.2],[0,.13,1.1,3.1,1],[0,.14,3.4,5.3,1]]},
 fold:3.24,
 fin:[{q:[[.86,10.9,15.5,.04],[1.1,11.5,15.6,.045],[1.27,12,15.72,.045],[1.66,13.05,15.9,.05],[3.3,15.2,16.47,.05],[3.49,15.5,16.54,.05]],h:.78,r:[1.1,2.9]},{vent:1,z:.98,lean:-42,q:[[-1.26,11,14.1,.02],[-.8,10.6,14.3,.02]]}],
 tail:{q:[[.4,12.9,15.35,-.28,.05],[.81,13.44,15.42,-.25,.05],[2.77,15.4,15.87,-.06,.045]]},
 can:{ws:1.96,q:[[.92,.14,.84,2.8],[1.4,.32,1.1,2.8],[1.96,.4,1.31,2.3],[2.5,.42,1.39,2.1],[3.4,.4,1.38,2.05],[4.4,.36,1.3,2],[6,.22,1.2,2]],fr:[[1.96,.09],[3.48,.07]],sol:3.5,arc:50},
 gear:{gh:1.76,n:{s:4.2,sg:1,r:.28,w:.085,d0:.1,d1:1.3},m:{s:9.9,z:1.5,z0:.9,y:-.45,r:.37,w:.11}},hook:[11.8,15.2],
 x(c){for(const[y,a]of[[.12,1.75],[-.12,1.6]])patch(c,a,a+1.0,y-.04,y+.03,"#3A4248",{round:1,n:7,F:c.parts[1]&&!c.out?c.parts[1].F:c.F});0}};

REAL["F-104 Starfighter"]={L:16.66,lines:[1.85,5.1,8.2,12.1,13.9],rad:[1.85,"#7B858B"],ag:[1.9,2.5,.2],hot:14.0,
 body:[[0,.02,-.24,-.28,2],[.15,.07,-.18,-.33,2],[.45,.15,-.08,-.41,2],[.95,.25,.04,-.49,2],[1.85,.41,.26,-.61,2],[3.3,.53,.54,-.73,2],[5,.6,.72,-.78,2],[8,.63,.73,-.76,2],[10.5,.66,.74,-.72,2],[12.3,.66,.74,-.64,2],[13.8,.6,.72,-.48,2],[15.05,.49,.66,-.29,2]],
 trunk:[{sh:[.06,.1],lip:.03,d:1,q:[[6.85,.37,.53,-.55,2.2,null,2.2,.63],[7.2,.395,.55,-.57,2.2,null,2.2,.63],[8.6,.4,.55,-.57,2.2,null,2.2,.62],[10.4,.34,.45,-.48,2.2,null,2.2,.58],[11.8,.2,.28,-.3,2,null,2,.52],[12.9,.06,.12,-.12,2,null,2,.55]]}],
 add:[{q:[[13.6,.2,.79,.4,2],[14.8,.2,.84,.4,2],[15.5,.13,.9,.6,2],[16.05,.03,.93,.82,2]],deck:1}],
 eng:{end:15.05,y:.19,s:8.5,tb:1.8,nv:.55},
 wing:{q:[[0,8.25,12.1,.02,.034],[1.0,8.77,11.94,.0,.034],[3.32,9.97,11.5,-.43,.034]],el:[[.76,1,1.1,2.1],[.76,1,2.2,3.2],[0,.14,1.1,3.2,1]]},
 fin:[{q:[[.72,11.7,15.8,.04],[.9,12.6,15.83,.045],[1.26,13.2,15.82,.05],[2.45,14.4,15.76,.05],[2.66,14.75,15.6,.05]],h:.76,r:[1,2.1]},{vent:1,q:[[-1.05,10.75,12.5,.02],[-.62,10.55,13.1,.02]]}],
 tail:{q:[[.04,14.9,16.66,2.39,.05],[1.77,15.4,16.02,2.39,.05]],top:1},
 can:{ws:3.03,q:[[2.12,.14,.32,2.8],[2.5,.33,.53,2.9],[3.03,.43,.74,2.4],[3.5,.45,.83,2.2],[4.1,.45,.83,2.1],[4.75,.43,.8,2.1],[6.2,.36,.75,2]],fr:[[3.03,.1],[4.12,.07],[4.7,.05]],sol:4.72,arc:50},
 gear:{gh:1.56,n:{s:5.1,r:.24,w:.08,d0:-.95,d1:-.1},m:{s:9.75,z:1.37,z0:.45,y:-.5,r:.33,w:.09}},
 x(c){cone(c,[[6.28,.01],[6.85,.26],[7.3,.34],[7.9,.3]],-.01,.6,"#7E888E");spike(c,-1.1,.1,-.26,0,.022)}};

REAL["F-105 Thunderchief"]={L:19.63,lines:[1.9,4.2,8.3,13,16.6],rad:[1.9,"#3C444B"],ag:[2.2,4.3,.22],hot:17.3,
 body:[[0,.02,.06,.02,2],[.15,.06,.12,-.03,2],[.45,.14,.21,-.11,2],[.95,.25,.34,-.23,2],[1.9,.41,.52,-.43,2],[3.2,.57,.68,-.69,2],[4.4,.66,.8,-.83,2],[6,.69,.95,-.93,2],[8.5,.68,1.03,-1.0,2],[10.5,.69,1.0,-1.07,2],[12.5,.75,.93,-1.15,2],[14.8,.81,.84,-1.21,2],[16.5,.8,.66,-1.17,2],[18,.65,.37,-1.0,2],[18.95,.5,.14,-.84,2]],
 trunk:[{sh:[.35,-1.3],d:1.5,lip:.025,q:[[7.66,.54,.44,-.2,2.2,null,2.2,1.09],[8.4,.57,.42,-.18,2.2,null,2.2,1.08],[9.8,.56,.34,-.1,2,null,2,1.0],[11.4,.42,.27,-.05,2,null,2,.85],[12.9,.14,.17,.05,2,null,2,.7]]}],
 eng:{end:18.95,y:-.35,s:10.5,tb:2.2,nv:.95},
 wing:{q:[[0,8.0,12.3,.14,.05],[.7,8.35,12.7,.13,.05],[1.55,8.8,13.2,.1,.05],[1.8,9.06,13.35,.09,.05],[5.32,13.2,15.45,-.18,.045]],rt:.3,ra:.55,el:[[.78,1,1.0,3.5],[.76,1,3.6,5],[0,.13,2,5.1,1]]},
 fin:[{q:[[.78,14.3,17.75,.04],[1.0,14.9,17.85,.05],[1.45,15.5,18.0,.05],[3.55,18.05,19.5,.05],[3.68,18.4,19.53,.05]],h:.7,r:[1.1,2.7]},{vent:1,q:[[-1.75,14.9,16.5,.03],[-1.65,14.5,16.9,.03],[-1.1,13.7,17.4,.03]]}],
 tail:{q:[[.4,15.7,17.8,-.7,.05],[.78,16.1,18.0,-.7,.05],[2.65,18.05,19.12,-.7,.045]],rt:.1,ra:.6},
 can:{ws:5.3,q:[[3.95,.14,.76,2.8],[4.5,.33,1.03,2.8],[5.3,.43,1.34,2.3],[5.9,.44,1.38,2.1],[6.7,.41,1.34,2.05],[8,.32,1.21,2],[10.5,.16,1.06,2]],fr:[[5.3,.1],[6.66,.07]],sol:6.7,arc:48},
 gear:{gh:2.3,n:{s:5.2,r:.3,w:.09,d0:-1.1,d1:-.1},m:{s:11.6,z:2.62,z0:2.3,r:.42,w:.13}},
 x(c){spike(c,-1,.2,.04,0,.025);patch(c,2.5,3.1,-.25,-.12,"#3A4248",{round:1,n:5,one:-1});pylon(c,2.1,9.9,12.2,-.45);0}};

REAL["Su-7"]={L:16.53,lines:[1.2,2.1,5.4,9.9,12.9],hot:14.2,
 body:[[.39,.47,.36,-.6,2],[.5,.49,.39,-.62,2],[.8,.54,.44,-.67,2],[1.3,.61,.51,-.72,2],[2.2,.7,.64,-.76,2],[3.7,.75,.76,-.77,2],[5.3,.78,.81,-.78,2],[9,.79,.83,-.77,2],[12.3,.79,.84,-.77,2],[14.2,.72,.79,-.67,2],[15.3,.62,.7,-.53,2]],
 nose:{open:1,lip:.03,d:1,c:"#C4CCD0",cone:{y:-.12,p:[[0,.01],[.39,.2],[.9,.31],[1.4,.3]],c:"#5E6A66"}},
 eng:{end:15.3,y:.06,s:8,tb:1.8,nv:.3},
 wing:{q:[[0,3.2,10.36,-.12,.06],[.77,4.68,10.36,-.12,.06],[1.37,5.8,10.36,-.15,.06],[2.8,8.48,11.9,-.26,.06],[4.66,11.95,13.62,-.42,.05]],rt:.12,ra:.9,el:[[.8,1,.95,2.7],[.72,1,2.9,4.45]],fence:[[2.8,-.02,.84,.14],[4.5,-.02,.8,.12]]},
 fin:[{q:[[.78,9.5,15.15,.035],[.98,11.0,15.33,.045],[1.35,12.3,15.58,.05],[2.8,14.86,16.33,.05],[3.02,15.4,16.53,.05]],h:.74,rt:.0,r:[1.05,2.7]}],
 tail:{q:[[.4,12.2,15.3,-.05,.05],[.81,12.9,15.48,-.06,.05],[2.33,15.65,16.32,-.08,.05]]},
 can:{ws:2.66,q:[[2.05,.14,.6,2.8],[2.35,.32,.88,2.8],[2.66,.39,1.04,2.3],[3.2,.41,1.1,2.1],[3.75,.37,1.04,2],[4.2,.22,.94,2],[4.65,.04,.8,2]],fr:[[2.66,.09],[3.75,.07]],sol:3.8,arc:52},
 gear:{gh:2.0,n:{s:3.65,r:.27,w:.1,d0:.1,d1:1},m:{s:8.76,z:1.94,z0:2.05,r:.43,w:.12}},
 x(c){spike(c,-1.4,.7,.47,0,.028,.42);gun(c,4.1,5.6,-.1,.86,.04);tank(c,14.8,15.75,-.08,2.3,.055);pylon(c,2.35,8.0,9.9,-.62);for(const z of[.16])tank(c,5.2,10.2,-.98,.36,.24,{c:c.C.b,fins:[-.8]});two(g=>c.A.box(c.X(7.9*c.k),c.X(6.9*c.k),-.9*c.k,-.7*c.k,g*.3*c.k,g*.42*c.k,c.C.b,I()))}};

REAL.Lightning={L:15.2,spine:.16,lines:[1.3,3.5,6.6,10.2,13.2],
 body:[[.66,.57,.66,-.5,2],[.76,.585,.68,-.53,2],[1.1,.6,.74,-.6,2],[1.95,.64,.85,-.77,2.2],[3.5,.67,.92,-.95,2.4],[4.8,.68,.94,-1.02,2.5],[6.2,.69,.94,-1.35,2.6],[7.7,.69,.94,-1.55,2.6],[10,.69,.94,-1.51,2.6],[12.1,.66,.94,-1.2,2.7],[13.9,.57,.93,-1.0,2.8],[14.95,.47,.9,-.88,2.8]],
 nose:{open:1,lip:.03,d:1,c:"#D0D6DA",cone:{y:.08,p:[[0,.01],[.66,.34],[1.2,.43],[1.6,.42]],c:"#4E575E"}},
 add:[{q:[[4.3,.37,1.37,.5,2.1],[5.6,.3,1.27,.5,2.1],[8,.22,1.24,.5,2.1],[11,.17,1.22,.5,2.1],[12.6,.05,1.1,.5,2.1]],deck:1}],
 eng:{end:14.95,y:.0,stack:.44,s:7,tb:1.6,nv:.5},hot:14.2,
 wing:{q:[[0,2.55,8.45,.38,.05],[.7,3.77,9.4,.33,.05],[2.92,7.64,12.24,.06,.05],[2.94,7.68,12.26,.06,.05],[3.64,8.9,12.25,-.02,.05],[5.31,11.22,12.2,-.22,.045]],rt:.08,el:[[.76,1,1.0,2.75],[.7,1,3.05,5.15]]},
 fin:[{q:[[1.0,11.0,14.48,.05],[1.25,11.3,14.55,.05],[3.85,14.0,15.03,.05],[3.98,14.2,15.05,.05]],h:.78,r:[1.3,3.1]},{vent:1,z:.72,lean:-24,q:[[-1.75,10.6,12.0,.03],[-1.68,10.4,12.15,.03],[-1.05,10.1,12.3,.03]]}],
 tail:{q:[[.3,11.6,14.6,-.68,.05],[.57,12.2,14.5,-.68,.05],[2.24,14.85,15.2,-.68,.045]],rt:.22,ra:.6},
 can:{ws:2.94,q:[[1.88,.14,.84,2.8],[2.4,.34,1.2,2.8],[2.94,.42,1.45,2.3],[3.5,.43,1.53,2.1],[4.05,.4,1.46,2],[4.45,.36,1.36,2.1]],fr:[[2.94,.1],[4.1,.08]],sol:4.16,arc:52},
 gear:{gh:2.13,n:{s:2.98,r:.28,w:.085,d0:.1,d1:1.1},m:{s:8.3,z:2.07,z0:2.1,r:.44,w:.09,out:1,ws:.45,wz:3.05}},
 x(c){spike(c,-1.5,.75,-.55,0,.026,-.48);for(const[a,b]of[[3.0,6.8]])patch(c,a,b,-.4,-.28,"#8E98A0",{n:8});two(g=>0);spike(c,1.5,5.3,-.12,.78,.03)}};

REAL.Draken={L:14.38,lines:[1.2,4.9,8.2,11.2],rad:[1.2,"#565F66"],ag:[1.25,2.0,.2],hot:13.3,
 body:[[0,.02,-.22,-.26,2],[.15,.07,-.13,-.32,2],[.5,.18,.02,-.43,2],[1.2,.36,.23,-.56,2],[1.9,.47,.38,-.64,2],[3,.57,.6,-.72,2],[4.5,.65,.79,-.78,2],[7,.75,.9,-.8,2],[10,.81,.92,-.76,2],[12,.75,.92,-.5,2],[13.3,.65,.9,-.3,2],[14.1,.56,.85,-.26,2]],
 trunk:[{sh:[-.1,.45],d:1.2,lip:.03,q:[[3.22,.42,.22,-.34,2.3,null,2.3,1.0],[3.7,.47,.26,-.37,2.3,null,2.3,1.0],[5,.56,.29,-.37,2.2,null,2.2,1.02],[7.5,.7,.3,-.35,2,null,2,1.0],[10.2,.6,.24,-.27,2,null,2,.95],[12.6,.2,.08,-.1,2,null,2,.8]]}],
 eng:{end:14.1,y:.29,s:7.4,tb:1.8,nv:.4},
 wing:{q:[[0,3.5,13.1,-.05,.04],[1.1,3.6,12.85,-.05,.038],[1.36,3.95,12.72,-.05,.036],[2.16,8.0,12.34,-.04,.05],[4.72,11.95,12.3,-.03,.05]],rt:.12,ra:.8,el:[[.86,1,2.3,4.5],[.93,1,1.15,2.1]],fence:[[2.2,.3,.72,.1],[3.4,.25,.95,.1]]},
 fin:[{q:[[.78,8.4,13.15,.035],[1.0,9.0,13.27,.045],[2.42,12.3,13.62,.05],[2.54,12.66,13.66,.05]],h:.78,r:[1.1,2.1]}],
 can:{ws:2.86,q:[[1.88,.13,.4,2.8],[2.3,.32,.66,2.8],[2.86,.4,.84,2.3],[3.3,.42,.9,2.1],[4.4,.42,.93,2.1],[5.6,.38,.93,2]],fr:[[2.3,.05],[2.86,.09],[3.67,.06],[4.45,.07]],sol:4.5,arc:50},
 gear:{gh:1.55,n:{s:3.35,r:.25,w:.08,d0:-.95,d1:-.1},m:{s:8.75,z:1.35,z0:1.5,r:.36,w:.1,y:-.3}},
 x(c){spike(c,-.95,.05,-.24,0,.024);spike(c,12.0,12.7,2.46,0,.025);for(const g of[1])for(const z of[.16]){const M=c.A,y=-c.gh;rod(M,[c.X(12.6*c.k),-.42*c.k,0],[c.X(13.05*c.k),-.95*c.k,0],.04,K.steelD,I(),6);two(q=>wheel(M,c.X(13.1*c.k),-1.0*c.k,q*.09,.13,.04))}}};

REAL["Mirage III"]={L:15,lines:[1.7,4.3,7,10,12.8],rad:[1.3,"#565F66"],ag:[1.35,2.0,.18],hot:13.7,
 body:[[0,.02,-.45,-.49,2],[.15,.06,-.39,-.54,2],[.4,.14,-.28,-.62,2],[.9,.26,-.11,-.72,2],[1.73,.38,.12,-.83,2],[2.6,.44,.38,-.85,2],[4,.52,.66,-.8,2],[6,.62,.76,-.78,2],[8.5,.71,.78,-.79,2],[11,.71,.78,-.75,2],[13.2,.6,.73,-.54,2],[14.5,.49,.63,-.35,2]],
 trunk:[{sh:[.02,.12],lip:.03,d:1,q:[[4.15,.33,.36,-.58,2.1,null,2.1,.55],[4.6,.36,.39,-.61,2.1,null,2.1,.55],[6,.36,.42,-.63,2.1,null,2.1,.53],[8,.24,.34,-.55,2,null,2,.52],[9.6,.08,.15,-.35,2,null,2,.55]]}],
 eng:{end:14.5,y:.14,s:7.6,tb:1.8,nv:.55},
 wing:{q:[[0,4.2,12.15,-.56,.04],[.72,5.55,12.12,-.57,.042],[4.11,11.7,12.0,-.63,.04]],rt:.16,ra:.85,el:[[.9,1,.85,3.85]]},
 fin:[{q:[[.66,9.8,13.6,.04],[.9,10.35,13.7,.05],[2.68,13.72,14.94,.05],[2.8,14.0,15,.05]],h:.76,r:[.98,2.55]}],
 can:{ws:2.75,q:[[1.92,.12,.22,2.8],[2.3,.28,.48,2.8],[2.75,.35,.69,2.3],[3.3,.37,.79,2.1],[4.15,.36,.8,2.1],[5.4,.3,.79,2],[6.6,.2,.79,2]],fr:[[2.75,.09],[4.12,.07]],sol:4.16,arc:48},
 gear:{gh:1.7,n:{s:3.9,r:.24,w:.08,d0:.1,d1:1.1},m:{s:8.75,z:1.57,z0:1.65,r:.38,w:.11}},
 x(c){spike(c,-1.2,.05,-.47,0,.026);cone(c,[[3.62,.01],[4.15,.2],[4.5,.28],[5,.25]],-.1,.46,"#7E888E");pylon(c,2.3,8.6,10.6,-.98);tank(c,11.7,14.3,-.72,0,.12);gun(c,4.3,5.4,-.72,.3,.035)}};

REAL["F-5 Freedom Fighter"]={L:13.7,lines:[1.15,3.5,7,9.9,12.2],rad:[1.15,"#7B858B"],ag:[1.2,3.5,.2],
 body:[[0,.02,-.35,-.39,2],[.12,.06,-.3,-.43,2],[.4,.14,-.2,-.49,2],[1.15,.31,-.01,-.56,2],[2.4,.45,.17,-.6,2],[3.6,.52,.34,-.63,2],[5.5,.58,.6,-.66,2.1],[7,.69,.64,-.66,2.3],[8.7,.76,.61,-.63,2.5],[10,.76,.5,-.58,2.6],[11.5,.71,.37,-.5,2.8],[13,.58,.24,-.36,3],[13.45,.53,.18,-.3,3]],
 trunk:[{sh:[-.15,.35],lip:.022,d:1,q:[[5.62,.2,.18,-.46,3.6,null,3.6,.72],[6.1,.225,.21,-.49,3.4,null,3.4,.71],[7.3,.22,.2,-.48,3,null,3,.67],[8.8,.14,.1,-.38,2.4,null,2.4,.67],[10,.05,-.05,-.25,2,null,2,.68]]}],
 add:[{q:[[5.9,.41,.9,.2,2.1],[7,.31,.79,.2,2.1],[8.5,.23,.67,.2,2.1],[10,.14,.55,.1,2.1],[11,.05,.4,.1,2]],deck:1}],
 eng:{end:13.45,y:-.06,z:.27,s:9.6,tb:2.2,nv:.5},hot:12.6,
 wing:{q:[[0,6.05,9.73,-.33,.045],[.8,6.25,9.67,-.33,.045],[1.25,7.14,9.63,-.33,.048],[3.78,8.74,9.42,-.33,.048]],el:[[.76,1,1.0,2.1],[.76,1,2.2,3.1],[0,.12,1.3,3.7,1]]},
 fin:[{q:[[.42,9.8,12.9,.035],[.62,10.35,12.84,.04],[.9,10.7,12.76,.045],[2.47,11.67,12.46,.04]],h:.74,r:[.55,1.5]}],
 tail:{q:[[.3,10.9,12.72,-.4,.045],[.76,11.2,12.7,-.4,.045],[2.17,12.13,12.6,-.4,.04]]},
 can:{ws:4.42,q:[[3.5,.14,.38,2.8],[3.95,.36,.66,2.8],[4.42,.45,.86,2.3],[5,.47,.93,2.1],[5.6,.45,.92,2.1],[6.1,.4,.89,2.1]],fr:[[4.42,.09],[5.6,.07]],sol:5.64,arc:50},
 gear:{gh:1.6,n:{s:3.67,r:.22,w:.075,d0:.1,d1:1},m:{s:8.4,z:1.66,z0:1.6,r:.28,w:.09}},
 x(c){spike(c,-.75,.05,-.37,0,.022);if(!(c.P.up&&c.P.up.missiles))tank(c,6.9,10.2,-.34,3.93,.19);patch(c,1.7,2.15,-.06,.04,"#3A4248",{round:1,n:5});pylon(c,2.2,7.7,9,-.66)}};

REAL["F-111 Aardvark"]={L:21.1,lines:[2.5,6.6,9,13.6,17.6],rad:[2.5,"#363D43"],ag:[2.55,4.1,.3],
 body:[[0,.02,-.38,-.42,2],[.15,.08,-.32,-.49,2],[.5,.2,-.19,-.61,2],[1.2,.42,.01,-.78,2],[2.5,.66,.25,-.9,2],[4.1,.78,.45,-.92,2.1],[6.7,.84,.96,-.93,2.2],[8.5,.92,1.02,-.92,2.3],[10.5,1.15,.95,-.93,2.6],[13,1.42,.85,-1.02,2.9],[15,1.5,.78,-1.13,3],[17.5,1.47,.66,-1.02,3],[19,1.36,.55,-.74,3],[19.9,1.25,.47,-.53,3]],
 trunk:[{sh:[.45,.35],d:1.6,lip:.03,q:[[9.3,.46,.38,-.74,2.1,null,2.1,1.24],[9.9,.5,.4,-.78,2.1,null,2.1,1.24],[11.2,.5,.4,-.82,2.3,null,2.3,1.22],[13,.4,.3,-.75,2.5,null,2.5,1.2],[14.5,.1,0,-.3,2,null,2,1.3]]}],
 add:[{q:[[18.4,.25,.55,-.1,2.2],[19.9,.2,.45,-.15,2.2],[20.6,.13,.35,-.05,2.2],[21.05,.03,.22,.1,2]],deck:1}],
 eng:{end:19.9,y:-.3,z:.74,s:14,tb:2,nv:.85},hot:19.2,
 wing:{q:[[0,5.9,14.0,.5,.045],[.8,6.7,13.9,.5,.045],[2.15,10.5,13.85,.45,.07],[2.3,10.75,13.86,.45,.09],[9.55,13.05,14.45,.32,.09]],rt:.4,ra:.85,el:[[.76,1,2.6,7.2],[.7,1,7.3,9.1],[0,.1,2.5,9.3,1]]},
 fin:[{q:[[.6,14.7,19.9,.03],[.85,15.3,20.0,.04],[2.95,18.5,20.55,.045],[3.08,18.75,20.6,.045]],h:.78,r:[1.05,2.8]},{vent:1,z:1.3,lean:-25,q:[[-1.5,16.8,18.7,.02],[-.9,16.2,19,.02]]}],
 tail:{q:[[1.3,15.6,20.2,.16,.035],[1.56,16,20.25,.16,.035],[3.2,18.6,20.75,.12,.035],[4.1,20.05,20.3,.1,.03]]},
 can:{two:1,wide:sideBySide,ws:5.2,q:[[4.0,.2,.5,2.8],[4.6,.53,.83,2.8],[5.2,.66,1.06,2.5],[5.8,.7,1.18,2.3],[6.5,.69,1.21,2.2],[8,.58,1.14,2.1],[10,.4,1.04,2]],fr:[[5.2,.12],[6.42,.1]],sol:6.5,arc:62},
 gear:{gh:1.95,n:{s:6.1,r:.3,w:.1,twin:1,d0:.15,d1:1.6},m:{s:12.9,z:1.45,z0:.9,y:-.75,r:.55,w:.18}},
 x(c){spike(c,-1.2,.05,-.4,0,.032);cone(c,[[8.75,.01],[9.4,.24],[10,.34],[10.6,.3]],.22,.95,"#7E888E")}};

REAL["A-7 Corsair II"]={L:14.06,lines:[.5,3.0,5.6,8.9,11.6],rad:[.5,"#565F66"],spine:.16,
 body:[[0,.04,.04,-.05,2],[.06,.15,.16,-.17,2],[.2,.28,.3,-.3,2],[.5,.43,.49,-.36,2],[1.5,.6,.72,-.62,2.1],[3,.74,1.04,-.95,2.1,0,2.8],[5,.81,1.08,-1.12,2.1,0,3],[8.5,.84,1.06,-1.15,2.2,0,3],[10.8,.79,.93,-.98,2.1,0,2.6],[12.6,.64,.68,-.6,2],[13.45,.5,.5,-.42,2]],
 trunk:[{one:1,sh:[-.15],d:1,lip:.03,q:[[.5,.56,-.13,-.95,2.9,null,2.6],[.9,.6,-.1,-1.01,2.9,null,2.7],[2,.68,.05,-1.09,2.9,null,2.9],[3.6,.73,.1,-1.1,3],[5,.6,0,-1,3]]}],
 eng:{end:13.45,y:.05,s:8.2,tb:2.2},
 wing:{thru:1,q:[[0,4.5,8.95,1.06,.07],[.93,5.26,9.2,.99,.07],[3.26,7.1,9.9,.68,.065],[3.27,6.86,9.9,.68,.065],[5.9,9.42,10.72,.34,.06]],rt:.22,ra:.8,el:[[.74,1,1,3.1],[.72,1,3.4,5.5],[0,.13,1.1,3.1,1],[0,.14,3.4,5.6,1]]},
 fold:3.265,
 fin:[{q:[[.86,9.1,13.15,.04],[1.1,9.9,13.3,.05],[1.5,10.7,13.43,.06],[3.1,12.85,13.9,.06],[3.3,13.15,13.95,.055]],h:.74,r:[1.2,2.7]}],
 tail:{q:[[.35,11.25,13.3,.0,.05],[.78,11.67,13.4,.03,.05],[2.62,13.45,14.05,.2,.045]]},
 can:{ws:1.72,q:[[.48,.16,.52,2.8],[1,.37,.86,2.8],[1.72,.48,1.14,2.4],[2.3,.5,1.22,2.1],[3.05,.48,1.2,2.1],[4,.4,1.13,2],[5,.28,1.1,2]],fr:[[1.72,.1],[3.0,.07]],sol:3.04,arc:54},
 gear:{gh:1.78,n:{s:3.1,bar:1,r:.26,w:.085,twin:1,d0:.1,d1:1.2},m:{s:8.2,z:1.45,z0:.85,y:-.75,r:.37,w:.12}},hook:[10.2,13],
 x(c){for(const[z,s0,s1,y]of[[2.25,6.6,8.7,.25],[2.9,7.1,9,.2],[4.1,8,9.8,.08]])pylon(c,z,s0,s1,y);const F=c.parts[1]&&!c.out?c.parts[1].F:c.F;patch(c,1.2,1.75,-.45,-.33,"#3A4248",{round:1,n:5,F,one:-1});tank(c,13.0,14.0,3.2,0,.1,{c:"#565F66"})}};

REAL["MiG-23"]={L:15.68,lines:[1.9,4,7.2,11.4,13.2],rad:[1.9,"#6B757C"],ag:[1.95,2.8,.18],hot:13.9,
 body:[[0,.02,-.29,-.33,2],[.1,.05,-.24,-.37,2],[.3,.12,-.14,-.44,2],[.8,.24,.02,-.54,2],[1.9,.38,.17,-.64,2],[2.75,.43,.29,-.67,2],[4,.48,.5,-.69,2],[5.5,.54,.67,-.7,2.1],[7.5,.66,.7,-.71,2.3],[9.5,.74,.7,-.74,2.3],[11.4,.75,.66,-.77,2.2],[13.2,.67,.53,-.7,2],[14.5,.53,.41,-.6,2]],
 trunk:[{sh:[-.14,.1],d:1.2,lip:.022,q:[[4.72,.2,.36,-.46,5,null,5,.74],[5.3,.22,.4,-.5,4.6,null,4.6,.72],[6.6,.23,.45,-.54,4,null,4,.66],[8.4,.18,.45,-.54,3.2,null,3.2,.66],[10.4,.06,.2,-.35,2.4,null,2.4,.66]]}],
 eng:{end:14.5,y:-.1,s:9,tb:1.8,nv:.6},
 wing:{q:[[0,4.3,12.0,.52,.03],[.75,4.75,11.9,.5,.03],[1.1,5.55,11.2,.47,.035],[1.78,7.75,10.45,.43,.07],[1.9,7.84,10.38,.42,.095],[6.9,9.52,10.34,-.03,.095]],rt:.2,ra:.7,el:[[.74,1,2.1,6.6],[0,.12,3.2,6.6,1]]},
 fin:[{q:[[.66,8.1,14.4,.018],[.9,9.5,14.95,.03],[1.43,11.96,15.06,.045],[2.4,14.2,15.2,.05],[2.54,14.5,15.08,.05]],h:.77,r:[1.0,2.2]},{vent:1,q:[[-1.08,12.0,13.7,.03],[-.6,11.4,13.9,.03]]}],
 tail:{q:[[.4,11.9,15.05,.25,.035],[.8,12.4,15.1,.25,.04],[2.16,14.3,15.5,.24,.04],[2.74,15.08,15.25,.24,.03]]},
 can:{ws:3.67,q:[[2.75,.14,.3,2.8],[3.2,.33,.53,2.8],[3.67,.4,.69,2.3],[4.1,.41,.73,2.1],[4.48,.4,.73,2.1],[5.6,.3,.72,2],[7,.15,.72,2]],fr:[[3.67,.09]],sol:4.5},
 gear:{gh:1.85,n:{s:3.8,r:.26,w:.09,twin:1,d0:.1,d1:1.1},m:{s:9.3,z:1.41,y:-.5,z0:.62,r:.4,w:.13,crank:1}},
 x(c){const{k,A,X}=c;if(!c.out)slab(c,[[4.2,-.42],[4.3,.34],[4.95,.38],[4.95,-.48]],.5,.53,c.C.e);spike(c,-1.05,.05,-.31,0,.024);tank(c,12.8,15.5,.78,0,.1,{c:c.C.a});const p=[[11.6,-1.02],[13.1,-1.06],[13.95,-1.06],[13.9,-1.02]].map(q=>q[0]),id=I(),y=-1.07*k;for(const d of[.02,-.02])A.quad([X(12.0*k),y+d,0],[X(13.7*k),y+d,0],[X(13.85*k),y+d,.62*k],[X(13.0*k),y+d,.62*k],c.C.e,id,[0,d,0]);pylon(c,1.3,6.9,9.0,-.05);gun(c,5.2,6.6,-.74,.12,.04)}};

REAL["MiG-25"]={L:21.1,spine:.3,lines:[3,5,9.4,13.2,16.6],rad:[3,"#565F66"],hot:18.6,
 body:[[0,.02,-.37,-.41,2],[.15,.08,-.3,-.47,2],[.5,.2,-.14,-.6,2],[1.5,.43,.17,-.74,2],[3,.6,.4,-.82,2],[4.8,.62,.6,-.83,2],[6.3,.56,.82,-.83,2],[8,.56,.84,-.86,2.2],[9.8,.62,.83,-.92,2.4],[10.6,.9,.83,-.96,3],[11.6,1.55,.82,-1.0,4],[13,1.68,.8,-1.03,4.4],[16,1.6,.74,-1.0,4.4],[18,1.48,.66,-.88,4],[19.45,1.35,.52,-.7,3.4]],
 trunk:[{sh:[-1.84,0],d:3.4,lip:.025,q:[[7.7,.43,.67,-.86,10,null,10,1.07],[9.2,.5,.75,-.93,8,null,8,1.1],[11,.55,.84,-1.0,7,null,7,1.13],[12.8,.5,.82,-1.0,6,null,6,1.15]]}],
 add:[{q:[[6.3,.44,1.1,.3,2.3],[9,.44,1.07,.3,2.3],[14,.4,1.0,.3,2.3],[18,.27,.85,.1,2.2],[19.8,.12,.62,-.1,2.1],[20.5,.02,.5,.2,2]],deck:1}],
 eng:{end:19.45,y:-.1,z:.96,s:13,rp:.9,tb:1.8,nv:.5},
 wing:{q:[[0,9.4,16.1,.66,.04],[1.7,10.8,16.35,.54,.04],[6.95,15.2,17.28,.1,.04]],el:[[.8,1,1.9,3.7],[.78,1,3.8,6.0]],fence:[[3.4,.06,.9,.14]]},
 fin:[{z:1.36,lean:8,q:[[.6,14.4,19.3,.035],[.8,14.9,19.35,.045],[3.1,18.35,19.85,.045],[3.6,19.1,19.35,.04]],h:.76,r:[.95,2.6]},{vent:1,z:1.5,lean:-6,q:[[-1.38,16.9,18.3,.03],[-.8,15.8,19.3,.03]]}],
 tail:{q:[[1.2,16.9,20.1,-.36,.04],[1.58,17.3,20.05,-.37,.04],[3.9,19.95,21.07,-.4,.04],[4.36,20.5,20.75,-.41,.03]]},
 can:{ws:5.8,q:[[4.85,.14,.62,2.8],[5.3,.35,.92,2.8],[5.8,.43,1.08,2.3],[6.2,.45,1.12,2.1],[6.65,.45,1.12,2.1],[7.6,.42,1.1,2.1]],fr:[[5.8,.1]],sol:6.7},
 gear:{gh:2.35,n:{s:8.2,r:.34,w:.1,twin:1,d0:-1.1,d1:-.1},m:{s:13.1,z:1.92,y:-.7,z0:1.45,r:.62,w:.19}},
 x(c){spike(c,-1.2,.05,-.39,0,.032);tank(c,13.7,17.5,.1,6.97,.09,{c:c.C.a});pylon(c,3.35,11.9,15.5,0);pylon(c,4.6,13,16,-.1);if(!c.out)slab(c,[[6.75,.5],[6.95,.5],[9.6,.1],[9.3,-.8],[9.0,-.8]],.66,.69,c.C.e)}};

REAL["Mirage F1"]={L:15.2,lines:[2.35,3.6,6.4,9.5,12.3],rad:[2.35,"#565F66"],ag:[2.4,2.9,.18],hot:14.2,
 body:[[0,.02,-.48,-.52,2],[.15,.05,-.43,-.55,2],[.45,.12,-.34,-.59,2],[1,.24,-.19,-.66,2],[2.35,.45,.1,-.74,2],[3.5,.5,.46,-.77,2],[5,.56,.71,-.78,2],[6.3,.64,.77,-.78,2],[9.4,.74,.77,-.8,2.05],[12.4,.67,.7,-.71,2],[14.5,.52,.6,-.47,2]],
 trunk:[{sh:[.02,.1],lip:.03,d:1,q:[[5.45,.36,.38,-.6,2.1,null,2.1,.62],[5.9,.39,.42,-.63,2.1,null,2.1,.62],[7.3,.38,.46,-.64,2.1,null,2.1,.6],[9.2,.24,.4,-.55,2,null,2,.57],[10.8,.07,.2,-.3,2,null,2,.62]]}],
 eng:{end:14.5,y:.06,s:8.4,tb:1.8,nv:.55},
 wing:{q:[[0,6.5,11.0,.5,.045],[.95,7.5,11.15,.43,.045],[2.2,8.72,11.42,.3,.045],[2.21,8.42,11.42,.3,.045],[4.2,10.62,11.9,.1,.04]],rt:.06,el:[[.74,1,1.05,2.9],[.74,1,3,4.05],[0,.12,2.25,4.1,1]]},
 fin:[{q:[[.68,10.5,14.6,.04],[.9,11.2,14.72,.05],[2.8,14.1,15.15,.05],[2.95,14.5,15.2,.05]],h:.74,r:[1.0,2.6]},{vent:1,z:.68,lean:-30,q:[[-1.3,12.3,13.9,.03],[-.7,11.9,14.2,.03]]}],
 tail:{q:[[.35,12.1,14.55,-.07,.045],[.7,12.5,14.65,-.07,.045],[2.5,14.3,15.1,-.07,.04]],rt:.06,ra:.9},
 can:{ws:3.9,q:[[2.78,.13,.26,2.8],[3.3,.34,.55,2.8],[3.9,.41,.76,2.3],[4.4,.42,.82,2.1],[5.05,.41,.82,2.1],[6,.33,.8,2],[7,.2,.79,2]],fr:[[3.9,.09]],sol:5.08},
 gear:{gh:1.65,n:{s:4.35,r:.21,w:.075,twin:1,d0:.1,d1:1.1},m:{s:9.35,z:1.2,y:-.4,z0:.62,r:.32,w:.1}},
 x(c){spike(c,-.75,.05,-.5,0,.024);cone(c,[[5.0,.01],[5.45,.18],[5.8,.25],[6.3,.22]],-.1,.52,"#7E888E");two(g=>wheel(c.A,c.X(9.35*c.k),-c.gh+.32*c.k,g*1.48*c.k,.32*c.k,.08*c.k,"#A9B0B3",{}));pylon(c,2.1,8.9,10.6,-.25);if(!(c.P.up&&c.P.up.missiles))tank(c,10.0,12.0,.1,4.24,.05);gun(c,6.8,8.0,-.74,.3,.035)}};

REAL.Harrier={L:13.87,vtol:1,fold:0,lines:[1,3.4,5.2,8.6,10.6],rad:[.35,"#565F66"],ag:[.6,1.9,.16],
 body:[[0,.04,-.19,-.27,2],[.1,.09,-.13,-.34,2],[.35,.19,0,-.46,2],[1,.36,.22,-.63,2],[2,.51,.46,-.77,2],[3,.57,.66,-.82,2],[3.8,.6,.8,-.84,2],[5,.64,.86,-.85,2],[7,.65,.88,-.85,2.1],[8.5,.68,.8,-.82,2.1],[10,.57,.64,-.52,2],[11.5,.4,.52,-.12,2],[13,.2,.43,.13,2],[13.8,.07,.35,.22,2]],
 trunk:[{sh:[-.06,.3],d:1.2,lip:.05,c:null,q:[[3.5,.43,.6,-.68,2.2,null,2.2,.66],[3.95,.5,.68,-.75,2.2,null,2.2,.66],[4.9,.52,.72,-.77,2.2,null,2.2,.62],[6,.4,.66,-.7,2.2,null,2.2,.5],[7.5,.14,.4,-.4,2,null,2,.48]]}],
 eng:{end:13.35,y:-.02,ps:4.6,s:6,tb:2.6,nv:.5},
 wing:{thru:1,q:[[0,5.1,8.85,.9,.075],[.7,5.58,8.9,.82,.08],[1.24,6.0,9.0,.7,.085],[3.3,7.52,9.38,.27,.08],[3.85,7.93,9.5,.15,.075]],rt:.6,ra:.95,el:[[.76,1,.8,2.2],[.76,1,2.3,3.3]],fence:[[2.55,-.01,.4,.1]]},
 fin:[{q:[[.5,9.5,12.6,.035],[.7,10.5,12.85,.05],[.95,11.25,12.95,.065],[1.75,12.3,13.35,.065],[1.92,12.62,13.42,.06]],h:.74,rt:.08,r:[.8,1.7]},{vent:1,q:[[-.58,11.5,12.5,.04],[0,10.9,12.7,.04]]}],
 tail:{q:[[.15,11.1,12.8,.36,.06],[.42,11.36,12.85,.3,.06],[2.12,12.6,13.15,-.18,.05]],rt:.22,ra:.9},
 can:{ws:2.62,q:[[1.85,.13,.44,2.8],[2.25,.33,.76,2.8],[2.62,.42,.96,2.3],[3.05,.45,1.05,2.1],[3.7,.42,1.02,2.05],[4.5,.32,.94,2],[5.4,.18,.88,2]],fr:[[2.62,.08]],sol:3.8},
 gear:{gh:1.62,n:{s:3.75,r:.27,w:.09,d0:-1.1,d1:-.1},m:{s:7.95,r:.3,w:.1},bike:harrierGear},
 x(c){spike(c,-.75,.05,-.23,0,.022);for(const a of[4.15,4.45])for(const y of[-.35,.0,.33])patch(c,a,a+.2,y-.11,y+.11,"#7E888C",{F:c.parts[1]&&!c.out?c.parts[1].F:c.F,d:.01});pylon(c,1.75,7,8.7,.1);pylon(c,2.75,7.6,9,.0);tank(c,12.9,13.95,.3,0,.07,{c:c.C.a});for(const z of[.34])tank(c,5.2,8.2,-.92,z,.15,{c:c.C.b});two(g=>c.A.box(c.X(7*c.k),c.X(6*c.k),-.95*c.k,-.75*c.k,g*.28*c.k,g*.4*c.k,c.C.b,I()))}};
// one wheel in front, a pair behind it, and a thin leg with a small wheel near each wing tip
function harrierGear(c,o){const{A,X,C,k,gh,W}=c,s=7.95*k;gearLeg(A,X,s,o.low(s,0)+.1,0,-gh,0,o.rm,o.wm,C,{kind:"twin",th:1.15,fw:.05,drag:-.7*k,bay:{s0:s-1.0*k,s1:s-.05,z0:-.2*k,z1:.2*k,y:o.low}});for(const q of[1,-1])gearDoor(A,X,s-.95*k,s-.1*k,q*.21*k,o.low,.3*k,{c:C.b,out:q,lean:12});const z=3.28*k,so=9.25*k,y=W.y(z/W.hs);two(g=>{rev(A,[[.75,.02],[.6,.07],[.2,.11],[-.35,.1],[-.55,.03]].map(([x,r])=>[X(so)+x*k,r*k]),C.b,I(),14,y-.03*k,g*z);gearLeg(A,X,so,y-.05,g*z,-gh,g*z,.17*k,.05*k,C,{kind:"fork",th:1.05,fw:0,drag:.28*k})})}


// ---------- skin details and weapons, plane by plane ----------
// pt paint, pan panels [from, to, degrees from the top, to, tone or color, kind], tpan the same for the first intake trunk, wpan wing panels [chord share from, to, out from, to, tone, top 1 or bottom 0]
// scp scoops, mis what it carries [kind, out, back (0 = middle of the wing), how, bottom of the pylon]
const T_="#99968F",B_="#A9AEAD",DET={
"P-80 Shooting Star":{pt:"metal",pan:[[.4,1.2,50,118,.06],[1.75,2.75,0,46,.05],[2.35,2.95,62,112,-.05],[3.35,3.55,58,72,0,"k"],[4.9,5.7,158,181,-.1],[6.75,7.9,60,112,-.06],[9.6,10.5,-1,181,-.1],[10.1,10.5,-1,181,-.12]],mis:[["ir",2.3,0,"pyl"],["ir",3.4,0,"pyl"],["ir",4.4,0,"pyl"]]},
"Meteor":{pt:"raf44",pan:[[.75,1.75,84,128,.07],[2.95,4.1,0,44,-.07],[4.2,5.2,0,40,.05],[5.7,7.2,62,104,-.05],[8.2,9.2,70,110,.05],[1.2,1.8,0,38,-.06]],wpan:[[.5,.66,1.1,1.75,-.12,1],[.5,.66,1.1,1.75,-.12,0]],mis:[["ir",3.7,0,"pyl"],["ir",4.5,0,"pyl"],["ir",.0,5.2,"belly"]]},
"F-84 Thunderjet":{pt:"metal",pan:[[.35,1.75,18,60,.07],[.9,1.8,66,108,-.05],[4.45,4.72,66,80,0,"k"],[4.85,5.12,66,80,0,"k"],[5.1,6.5,158,181,-.1],[6.2,7.8,62,112,.05],[10.6,11.61,-1,181,-.1],[11.15,11.61,-1,181,-.12]],mis:[["ir",2.0,0,"pyl"],["ir",3.5,0,"pyl"],["ir",4.5,0,"pyl"]]},
"F9F Panther":{pan:[[.3,.95,-1,181,.05],[1.1,2.2,30,112,.06],[6.2,7.5,140,168,-.1,"h"],[6.0,7.2,58,100,.05],[8.0,9.2,60,118,-.06],[9.75,10.43,-1,181,"#8E8C86","B"]],wpan:[[.12,.5,2.0,2.3,.1]],mis:[["ir",2.9,0,"pyl"],["ir",3.7,0,"pyl"],["ir",4.5,0,"pyl"]]},
"F-86 Sabre":{pt:"metal",pan:[[.1,.5,0,20,"#4A535A"],[.95,2.02,56,114,.07],[2.1,2.85,92,124,-.06],[2.95,3.9,60,96,-.04],[6.6,6.86,72,84,0,"k"],[7.1,8.35,84,140,-.1],[7.3,8.1,40,66,.05],[9.55,10.49,-1,181,"#A09F99","B"],[10.1,10.49,-1,181,"#86827B","B"],[3.2,5.0,156,181,-.06]],mis:[["ir",2.35,0,"pyl"],["ir",3.15,0,"pyl"],["ir",3.95,0,"pyl"]]},
"MiG-15":{pt:"metal",sov:1,pan:[[.95,2.55,138,181,-.1],[.45,1.25,16,58,.07],[3.2,4.3,58,104,.05],[5.85,6.0,-1,181,-.06],[6.72,7.5,84,142,-.12],[7.1,7.9,40,66,.05],[7.72,8.1,-1,181,-.2,"B"]],mis:[["ir",2.6,0,"pyl"],["ir",3.3,0,"pyl"],["ir",4.0,0,"pyl"]]},
"MiG-17":{pt:"metal",sov:1,pan:[[1.0,2.7,138,181,-.1],[.45,1.2,16,58,.07],[3.3,4.5,58,104,-.05],[6.0,6.16,-1,181,-.06],[7.58,8.55,84,142,-.12],[6.5,7.3,62,100,.05],[8.62,9.05,-1,181,-.2,"B"]],scp:[[6.6,30,.35,.15,.09]],mis:[["ir",2.35,0,"pyl"],["ir",3.15,0,"pyl"],["ir",3.95,0,"pyl"]]},
"Hunter":{pt:"raf",pan:[[2.25,3.95,116,181,-.07],[1.2,2.0,104,128,B_],[4.4,5.6,40,78,-.06],[6.9,8.5,62,112,.05],[9.0,10.4,150,181,-.14],[9.1,9.9,60,90,-.05],[12.85,13.73,-1,181,"#A4A9A9"],[13.35,13.73,-1,181,T_]],scp:[[9.25,38,.45,.16,.1]],mis:[["ir",3.5,0,"pyl"],["fs",2.55,6.35,"pyl",-.55],["ir",4.4,0,"pyl"]]},
"F-100 Super Sabre":{pt:"metal",pan:[[1.55,2.9,106,152,B_],[3.3,4.7,52,104,.07],[3.9,5.0,112,150,-.05],[5.7,7.35,150,181,-.12],[6.6,8.2,60,100,-.05],[9.8,11.8,60,128,-.08],[10.4,11.2,20,48,.05]],scp:[[10.5,34,.5,.18,.1]],mis:[["ir",2.9,8.95,"twin",-.85],["ir",4.3,0,"pyl"],["ir",1.45,7.6,"pyl"]]},
"MiG-19":{pt:"metal",sov:1,pan:[[1.15,2.95,82,112,"#A3A8A8"],[.5,1.2,16,58,.06],[4.6,5.9,56,98,-.05],[7.25,8.3,100,142,-.12],[8.95,9.35,44,64,0,"v"],[6.3,7.0,60,86,.05]],scp:[[6.2,30,.4,.16,.1]],mis:[["ir",2.75,0,"pyl"],["ir",3.5,0,"pyl"],["ir",1.4,4.6,"pyl"]]},
"Mystère IV":{pt:"metal",eu:1,pan:[[.95,2.0,110,152,-.06],[2.9,3.9,58,104,.06],[4.4,5.4,112,148,-.05],[7.9,9.0,60,110,.05],[9.25,10.35,88,138,-.12],[10.95,11.65,-1,181,-.14]],scp:[[8.8,40,.4,.16,.09]],mis:[["ir",2.7,0,"pyl"],["ir",3.6,0,"pyl"],["ir",4.5,0,"pyl"]]},
"A-4 Skyhawk":{pan:[[.7,1.3,30,122,.06],[1.35,2.0,84,124,-.06],[3.2,4.7,110,140,B_],[5.8,7.3,54,98,-.05],[7.5,8.5,60,104,.06],[8.75,9.95,64,130,-.1],[11.25,11.88,-1,181,"#9D9B95","B"]],scp:[[8.95,12,.5,.16,.1]],mis:[["ir",3.1,0,"pyl"],["ir",2.0,6.25,"pyl",-1],["rad",0,5.7,"pyl"]]},
"F-8 Crusader":{chin:1,pan:[[1.65,3.2,80,124,B_],[4.1,5.4,60,106,-.06],[6.6,8.4,150,181,-.12],[7.7,8.8,84,118,0,"v"],[9.4,11.0,62,104,.05],[12.1,13.7,58,112,-.06],[14.0,14.5,-1,181,-.05]],scp:[[14.05,48,.5,.18,.11]],irst:[1.62,0],mis:[["ir",.9,5.3,"rail",.12],["ir",.9,5.3,"rail",-.42],["rad",2.5,0,"pyl"]]},
"F-104 Starfighter":{pt:"metal",pan:[[4.2,5.6,104,140,B_,"L"],[2.5,3.2,60,116,.06],[5.2,6.3,0,40,.07],[5.3,6.2,60,100,-.05],[8.5,10.1,36,64,-.05],[10.6,12.2,84,128,.05],[12.95,14.0,66,118,-.12],[9.0,10.6,150,181,-.07]],wpan:[[-.1,1.1,0,9,.12,1]],mis:[["ir",3.32,0,"tip"],["ir",.3,6.6,"belly"],["ir",2.1,0,"pyl"]]},
"F-105 Thunderchief":{pt:"sea",boom:2.3,pan:[[2.3,4.2,100,138,B_,"L"],[4.3,6.3,62,112,-.08],[2.3,3.4,40,84,.06,"R"],[7.7,11.7,150,181,-.12],[9.0,10.6,30,58,-.06],[13.2,15.6,62,96,-.06],[14.0,15.3,104,126,0,"v"],[15.8,17.2,30,70,.06],[17.4,18.95,45,135,-.08]],scp:[[12.9,40,.7,.24,.14]],mis:[["ir",3.7,0,"pyl"],["rad",2.1,11.05,"pyl",-.45],["rad",0,9.2,"belly"]]},
"MiG-21":{pt:"metal",sov:1,fint:SOVTIP,tipl:.12,pan:[[1.95,2.22,62,88,0,"k"],[4.88,5.3,58,78,0,"k"],[2.35,3.3,100,140,.06],[5.5,6.9,126,160,-.1],[5.9,7.1,62,92,.05],[7.5,8.9,54,84,-.05],[9.65,9.8,-1,181,-.06],[10.3,11.7,58,106,.05],[11.9,12.35,60,120,-.06],[12.45,13.06,-1,181,-.13]],scp:[[9.0,48,.35,.14,.09]],mis:[["ir",2.0,8.15,"twin",-.5],["ir",2.75,0,"pyl"]]},
"Su-7":{pt:"sov2",sov:1,fint:SOVTIP,tipl:.1,pan:[[2.65,3.0,58,78,0,"k"],[2.65,3.0,98,114,0,"k"],[4.2,5.7,82,114,"#A0A29C"],[1.35,2.0,40,90,.06],[6.2,7.6,56,86,-.07],[8.2,9.4,100,136,.06],[10.9,12.2,40,76,-.12],[10.9,12.2,106,140,-.12],[13.0,14.1,60,120,-.06]],scp:[[9.5,44,.45,.18,.11]],mis:[["ir",3.3,0,"pyl"],["ir",2.35,8.95,"pyl",-.62],["ir",3.9,0,"pyl"]]},
"F-4 Phantom II":{pt:"sea",boom:7.3,pan:[[2.05,2.5,96,140,.07],[3.6,4.6,86,126,-.07],[7.5,9.0,0,30,-.08],[9.4,10.6,0,26,.06],[13.3,16.75,94,181,"#938F87"],[13.9,15.3,112,181,"#847E75"],[15.5,16.7,100,140,"#8B867D"]],tpan:[[5.35,6.15,20,56,0,"v"],[7.2,8.7,58,104,-.07],[9.5,10.3,134,166,0,"h"],[10.6,12.3,60,118,.05],[12.7,13.25,-1,181,T_]],scp:[[13.3,40,.5,.2,.12]],wpan:[[.45,.6,1.5,2.6,-.14,0]],mis:[["ir",2.05,9.6,"twin2",-.95],["rad",.55,7.7,"belly"],["rad",.5,11.3,"belly"]]},
"Lightning":{pt:"metal",eu:1,pan:[[2.1,3.0,70,120,.06],[3.3,4.9,96,140,-.05],[5.5,11.9,140,181,-.08],[5.1,6.4,60,90,.06],[7.2,9.0,92,126,-.05],[10.3,11.6,26,54,-.13],[12.1,13.1,84,104,0,"v"],[10.6,12.0,70,120,.04]],scp:[[9.3,24,.6,.2,.12]],mis:[["fs",.7,3.9,"rail",-.3],["ir",3.9,0,"pyl"],["ir",2.9,0,"pyl"]]},
"Draken":{pt:"swe",eu:1,pan:[[1.25,1.9,60,130,.07],[2.3,3.1,100,140,-.06],[5.2,6.4,26,56,.06],[6.9,8.0,20,44,-.07],[8.6,10.2,30,58,.05],[11.25,12.3,30,62,-.14],[11.25,12.3,116,150,-.14],[9.2,11.0,150,181,-.07]],scp:[[9.1,22,.7,.22,.13]],mis:[["ir",3.3,0,"pyl"],["rad",2.3,0,"pyl"],["ir",.35,7.2,"belly"]]},
"Mirage III":{pt:"fra",eu:1,pan:[[1.75,2.6,96,142,.07],[2.8,4.0,100,146,-.06],[5.2,6.5,20,48,.05],[7.2,8.6,54,92,-.06],[9.2,10.3,20,46,.06],[10.2,12.5,54,108,-.05],[12.85,13.65,-1,181,-.08],[7.0,9.6,154,181,-.07]],scp:[[8.3,20,.5,.2,.12]],wpan:[[.3,.42,1.0,1.9,-.14,1],[.3,.42,1.0,1.9,-.14,0]],mis:[["ir",3.1,0,"pyl"],["rad",0,8.4,"pyl"],["ir",2.3,9.6,"pyl",-.98]]},
"F-5 Freedom Fighter":{pt:"gray2",pan:[[1.25,3.0,18,64,.08],[1.3,2.1,86,126,-.06],[5.8,7.0,150,181,-.14],[6.3,7.6,40,66,.05],[7.9,9.3,62,104,-.06],[10.1,10.7,54,92,0,"v"],[10.9,12.3,60,118,.05]],scp:[[9.6,24,.45,.16,.09]],mis:[["ir",3.78,0,"tip"],["ir",2.2,8.35,"pyl",-.66],["ir",2.95,0,"pyl"]]},
"F-111 Aardvark":{pt:"seab",boom:10.1,pan:[[2.6,3.9,92,142,.07],[3.95,4.05,-1,181,-.12],[6.9,8.3,60,112,-.08],[7.55,7.65,0,80,-.14],[9.8,11.8,150,181,.08],[9.4,10.8,12,40,-.06],[12.0,13.3,16,44,.06],[14.2,16.6,58,86,-.07],[15.0,16.8,10,38,-.06],[17.7,19.0,30,80,.05]],scp:[[13.9,14,.8,.26,.15]],mis:[["ir",5.5,0,"pyl"],["big",3.8,0,"pyl"],["rad",.55,10.9,"belly"]]},
"A-7 Corsair II":{chin:1,pan:[[1.6,3.4,104,138,B_,"L"],[1.7,2.5,96,132,.06,"R"],[3.3,4.2,104,140,-.06],[4.3,5.7,80,126,.07],[6.1,8.3,150,181,-.13],[6.4,7.8,70,106,-.05],[9.2,11.2,98,148,-.07],[9.6,11.0,50,84,.05],[12.85,13.45,-1,181,T_]],scp:[[9.9,26,.55,.2,.12]],irst:0,boom:0,mis:[["ir",.9,5.2,"rail",.32],["rad",2.25,7.65,"pyl",.25],["rad",2.9,8.05,"pyl",.2]]},
"Harrier":{pt:"raf",ptn:1,pan:[[1.15,1.9,92,138,.07],[2.1,3.1,104,142,-.06],[5.2,6.2,26,56,-.07],[6.6,7.9,24,52,.06],[7.9,9.9,84,138,"#9C9A92"],[8.6,9.9,96,126,"#8A857C"],[9.5,10.5,152,181,-.16],[10.7,11.6,60,110,-.06]],scp:[[9.2,12,.55,.2,.13]],mis:[["ir",2.75,8.3,"twin",0],["rad",1.75,7.85,"pyl",.1],["ir",.0,7.0,"belly"]]},
"MiG-23":{pt:"sov",sov:1,fint:SOVTIP,tipl:.1,pan:[[2.0,2.7,92,140,.07],[4.0,4.9,20,70,-.05],[5.6,7.0,0,34,-.07],[7.4,9.0,12,40,.05],[9.4,11.2,58,108,-.06],[11.9,13.0,44,76,-.15],[11.9,13.0,112,146,-.15],[6.2,8.8,154,181,-.07]],tpan:[[5.35,5.75,62,88,0,"k"],[5.35,5.75,96,118,0,"k"],[7.0,8.2,70,110,.05]],scp:[[11.4,30,.5,.2,.12]],mis:[["ir",.72,7.4,"belly"],["rad",1.3,7.95,"pyl",-.05],["ir",3.2,0,"pyl"]]},
"MiG-25":{pt:"pvo",sov:1,fint:SOVTIP,tipl:.14,pan:[[3.1,4.3,92,140,.06],[4.0,4.8,40,86,-.05],[7.0,8.9,0,36,-.05],[11.0,13.6,8,34,-.05],[14.0,15.2,10,34,.05],[15.5,16.5,16,40,0,"v"],[12.2,15.0,66,112,.05],[16.0,18.0,60,118,-.06],[17.0,18.5,10,48,-.07]],tpan:[[9.4,10.6,66,112,-.06],[11.0,11.9,90,122,0,"v"]],scp:[[14.6,8,.9,.26,.16]],mis:[["ir",4.6,14.5,"twin",-.1],["big",3.35,13.7,"pyl",0]]},
"Mirage F1":{pt:"fra",eu:1,pan:[[2.5,3.4,92,142,.07],[3.7,4.9,102,146,-.06],[6.5,7.9,18,46,.05],[7.5,8.7,112,142,0,"h"],[8.6,9.8,54,90,-.06],[10.2,12.2,58,112,-.05],[12.5,13.9,40,120,.05]],scp:[[9.0,18,.5,.2,.12]],mis:[["ir",4.24,0,"tip"],["rad",2.1,9.75,"pyl",-.25],["rad",0,8.8,"pyl"]]}};
for(const n in DET){const R=REAL[n],d=DET[n];Object.assign(R,d);if(d.wpan)R.wing.pan=d.wpan;if(d.tpan&&R.trunk)R.trunk[0].pan=d.tpan}

// ---------- planes the player draws up ----------
// Turns the design form's choices into the same kind of table. The wing comes straight from the form; the rest follows what planes of that year, wing and engine count looked like
function design(P,E){const L=P.L,y=P.yr,hs=P.hs,ne=P.ne>1?2:1,kd=E.k,peg=kd==="peg",late=y>=1957,nac=ne===2&&!late||ne===2&&(kd==="cen"||kd==="j58"),age=cl((y-1945)/22,0,1),Rb=cl(L*lerp(.053,.043,age),.56,.78),plan=P.plan,nose=!nac&&!late&&(plan!==0&&plan!==8)||!nac&&late&&y<1964&&plan===2&&ne===1,spk=nose&&y>=1955,fat=E.h2?1.16:1,rf=(E.f||E.D*.82||1)/2,
  le=u=>(1-lp(P.le,u))*L,te=u=>(1-lp(P.te,u))*L,r0=cl(rf*(ne===2?1.15:.95)+.05,.34,.62),s0=spk?L*.055:0,end=L*.982,hi=peg||plan===3||late&&plan===1&&y>=1962,wy=peg?.5:hi?Rb*.45:plan===2?-Rb*.35:y<1955?-Rb*.5:-.05,dh=y<1952?.05:hi?-.06:late?-.02:.01,
  B=nose?[[s0,r0,r0*.95,-r0*1.05,2],[s0+.012*L,r0*1.05,r0,-r0*1.1,2],[.1*L,lerp(r0,Rb,.6),Math.max(r0,Rb*.72),-lerp(r0,Rb,.75)*1.05,2],[.24*L,Rb,Rb*.98,-Rb*1.05,2]]:[[0,.02,-.1,-.14,2],[.01*L,.1,-.02,-.22,2],[.035*L,.22,.1,-.34,2],[.09*L,Rb*.63,Rb*.42,-Rb*.78,2],[.17*L,Rb*.85,Rb*.74,-Rb*.96,2],[.27*L,Rb*.95,Rb*.98,-Rb*1.02,2]];
 B.push([.42*L,Rb*fat,Rb*1.04*fat,-Rb*1.03,2.05],[.62*L,Rb*fat,Rb*1.02*fat,-Rb*.98,2.05],[.82*L,Rb*.78,Rb*.9,-Rb*.72,2],[end,nac?.07:Rb*.6,nac?Rb*.62:Rb*.62,nac?Rb*.4:-Rb*.5,2]);
 const waist=(P.up||{}).area&&y>=1954&&y<=1975;if(waist){const q=B.findIndex(b=>Math.abs(b[0]-.42*L)<.01);B.splice(q,1,[.33*L,Rb*1.08*fat,Rb*1.04*fat,-Rb*1.05,2.05],[.47*L,Rb*.7*fat,Rb*.92*fat,-Rb*.92,2.05]);B.sort((a,b)=>a[0]-b[0])}
 const us=[...new Set([...P.le.map(p=>p[0]),...P.te.map(p=>p[0])])].sort((a,b)=>a-b),tf=y<1950?.11:y<1956?.085:y<1964?.055:.045,wq=us.map(u=>[u*hs,le(u),te(u),wy+dh*u*hs,tf]),T={L,made:1,pt:P.st?0:y<1960?"metal":plan===0?"sea":plan===3?"gray2":plan===2?y<1966?"pvo":"fra":ne===2?"sea":"gray2",pan:[[.36*L,.43*L,62,98,-.07],[.45*L,.53*L,112,150,.06],[.57*L,.66*L,58,104,-.06],[.68*L,.74*L,96,138,-.12],[.3*L,.34*L,20,52,.06],[.4*L,.52*L,154,181,-.07],[.76*L,.84*L,40,78,.05],...(y>=1950?[[.61*L,.64*L,84,112,0,"v"]]:[])],scp:y>=1950?[[.7*L,34,.45,.18,.1]]:[],body:B,lines:[.17*L,.3*L,.5*L,.66*L,.8*L],trunk:[],add:[],nose:nose?{open:1,lip:.035,d:1,c:"#D0D6DA",split:spk?0:ne===2?"v":"h",ss:.3,cone:spk?{y:0,p:[[0,.01],[s0,r0*.6],[s0+.45,r0*.78],[s0+.9,r0*.74]]}:0}:{},rad:!nose&&y>=1955?[.085*L,"#565F66"]:0,hot:y>=1954&&E.ab?end-.6:0,eng:{end,y:0,z:0,s:.47*L,tb:.14*L,nv:.7,rp:.2*L,ps:.36*L}};
 if(y<1955)T.ag=[nose?.02*L:.05*L,.15*L,.17];
 // where the air goes in
 const bw=curve(B.map(q=>[q[0],q[1]])),mid=(z0)=>Rb*.62;
 if(!nose&&!nac){const box=y>=1961,ar=Math.PI*rf*rf*(ne===2?1:.56)*(peg?1.2:1),asp=peg?1.5:box?ne===2?1.5:2:1.7,w=Math.sqrt(ar/asp)/2*(box?1:1.1),h=w*asp*(box?1:.95),S=(peg?.25:late?.31:.27)*L,yc=late?-.06:-.16,zc=bw(S)+(box?.07+w:w*.55),n=box?6:2.3;
  T.trunk.push({sh:[box?y>=1966?-.35:-.14:-.05,box?.05:.2],d:1.3,lip:.03,q:[[S,w,yc+h,yc-h,n,null,n,zc],[S+.05*L,w*1.08,yc+h*1.05,yc-h*1.05,n*.85,null,n*.85,zc],[S+.15*L,w*(waist?.72:1.05),yc+h,yc-h,3,null,3,lerp(zc,Rb*.75,waist?.9:.45)],[S+.28*L,w*.7,yc+h*.7,yc-h*.7,2.4,null,2.4,Rb*.7],[S+.4*L,w*.25,yc+.2,yc-.2,2,null,2,Rb*.7]]});
  T.x=c=>{if(c.out)return;if(box)slab(c,[[S-.55,yc-h*.95],[S-.42,yc+h*.95],[S+.15,yc+h],[S+.15,yc-h]],zc-w-.05,zc-w-.02,c.C.e);else if(late)cone(c,[[S-.55,.01],[S,w*.55],[S+.4,w*.72],[S+.8,w*.6]],yc,bw(S)*.95,"#7E888E")}}
 if(nac){const z=Math.max(hs*.33,1.5),u=z/hs;T.nac={s:le(u)-Math.min(1.1,E.L*.3),z,end:te(u)+.5,y:0,in:.35,bullet:1};T.eng.end=end;T.fold=Math.min(hs*.78,z+1.15)}
 // wing, tail, fins
 const el=plan===2?[[.88,1,hs*.16,hs*.9]]:[[.76,1,hs*.16,hs*.53],[.75,1,hs*.56,hs*.94]];if(y>=1955&&plan!==2)el.push([0,.12,hs*.24,hs*.96,1]);T.wing={q:wq,el,rt:plan===8||P.bi?hs*.3:plan===0&&y<1955?hs*.09:y<1957?.25:.05,ra:plan===8?.5:y<1957?.75:.6,fence:y>=1949&&y<1962&&plan===1?[[hs*.45,0,.85,.1],[hs*.68,0,.85,.1]]:[]};if(P.bi){T.wing2={...T.wing,fence:[],q:wq.map(q=>[q[0],q[1]-L*.05,q[2]-L*.05,Rb+.75+.01*q[0],q[4]])}}
 const tl=P.tail===undefined?0:P.tail,hasH=!P.noTail&&!P.canard&&tl!==3,fh=L*(tl===0?.155:.13),sw=y<1950?.035:y<1957?.1:.125,up=Rb*.8,end2=Math.min(L,end+.25),ht=y<1951&&!nac?up+.06:late?nac?.1:-.08:up+fh*.34;
 const f0=(z,lean)=>({z,lean,h:y<1962?.66:.74,rt:y<1952?fh*.3:.08,ra:y<1952?.55:.8,r:[up+fh*.12,up+fh*.86],q:[[up*.92,L*.74,L*.955,.05],[up+fh*.13,L*.785,L*.965,.06],[up+fh*.92,L*(.825+sw),L*.992,.065],[up+fh,L*(.85+sw),L,.06]]});
 T.fin=tl===3?[]:tl===0?[f0(0,0)]:[f0(tl===2?Rb*.75:Math.max(.55,Rb*.95),tl===2?26:y>=1968?6:0)];if(late&&y<1970&&tl===0&&!hi)T.fin.push({vent:1,q:[[-Rb-.28,L*.8,L*.88,.03],[-Rb*.55,L*.74,L*.9,.03]]});
 if(hasH){const z1=Rb*.8+L*.155,mf=ht>up;T.tail={top:mf?1:0,gap:Rb*.5,h:y<1955?.64:0,rt:y<1952?.3:.06,ra:.6,q:[[mf?.03:Rb*.4,L*.805,L*.965,ht,.07],[z1*.97,L*(.845+sw),L*.988,ht+(late?-.02:.04),.055],[z1,L*(.86+sw),L*.985,ht+(late?-.02:.04),.05]]}}
 if(P.canard){const z0=bw(.25*L)*.8;T.canard={gap:z0,q:[[z0,.235*L,.335*L,Rb*.35,.05],[z0+L*.1,.315*L,.355*L,Rb*.35+.03,.045]],rt:.04}}
 // cockpit: a bubble at first, then glass that runs into the spine
 const c0=L*(nose?.145:.15),ct=curve(B.map(q=>[q[0],q[2]])),hh=.42,t=s=>ct(s);T.can=y<1955?{ws:c0+.72,q:[[c0,.14,t(c0)+.02,2.8],[c0+.36,.31,t(c0+.36)+hh*.62,2.8],[c0+.72,.38,t(c0+.72)+hh,2.3],[c0+1.2,.4,t(c0+1.2)+hh*1.04,2.1],[c0+1.9,.33,t(c0+1.9)+hh*.66,2],[c0+2.7,.05,t(c0+2.7),2]],fr:[c0+.72]}:{ws:c0+.72,sol:c0+2.05,q:[[c0,.14,t(c0)+.02,2.8],[c0+.36,.31,t(c0+.36)+.27,2.8],[c0+.72,.38,t(c0+.72)+.4,2.3],[c0+1.3,.4,t(c0+1.3)+.38,2.1],[c0+2.05,.37,t(c0+2.05)+.29,2.1],[c0+3.2,.24,t(c0+3.2)+.14,2],[c0+4.5,.08,t(c0+4.5)+.0,2]],fr:[c0+.72]};
 // wheels
 const zg=nac?Math.max(1.05,Math.min(hs*.2,T.nac.z-.95)):Math.max(1.15,Math.min(hs*.34,2.2)),u=zg/hs,a=le(u)+.62,b=te(u)-.4,sg=cl(L*.575,a,Math.max(a,b)),inW=b>a+.05&&sg>L*.5&&!hi&&!peg,r=y<1955?.36:.4;T.gear={gh:Rb+.72+(y<1955?0:.1),n:{s:L*(nose?.115:.19),r:.27,w:.085,twin:y>=1962?1:0,d0:.1,d1:1.05},m:inW?{s:sg,z:zg,z0:zg+.1,r,w:.11}:{s:L*.575,z:Math.max(1.2,Rb+.55),y:-Rb*.45,z0:Rb*.85,r,w:.11}};return T}

// ---------- hand it to the game ----------
JETS.push({on:(P,E)=>!!REAL[P.name],build:(P,E,e,C)=>make(REAL[P.name],P,E,e,C)});
const TAKEN=new Set(["Viggen","Su-24","F-14 Tomcat","F-15 Eagle","A-10 Thunderbolt II","F-16 Fighting Falcon","Tornado","MiG-31","F/A-18 Hornet","F-117 Nighthawk","MiG-29","Mirage 2000","Su-27","Gripen","Su-30","F/A-18E Super Hornet","Rafale","Typhoon","F-22 Raptor","Su-35","F-35 Lightning II","Su-57","Su-75 Checkmate","F-47","Su-57M","F/A-XX","GCAP Tempest","F-35 NGAP","MiG-41","Flygsystem 2020","FCAS New Generation Fighter"]);
JETS.push({on:(P,E)=>P.yr<1973&&!TAKEN.has(P.name),build:(P,E,e,C)=>make(design(P,E),P,E,e,C)});
}
