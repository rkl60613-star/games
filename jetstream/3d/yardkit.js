// ---------- the shipyard scenery: docks, quays, workshops, cranes, material and workers, in five eras ----------
// ground(l), crane(l,k) and truck(l) are all dock.js needs. Everything is in meters at real size; bigger yards get more things, not bigger ones.
// The picture is always taken from the same side (bow to the right, seen from the front right and above), so boxes only get the three faces that show: top, front (+z) and right (+x).
// Set ALL to 1 to draw every face (used here for the truck and the tug, which turn).
const YK=(()=>{const {Mesh,lerp,cl}=Kit,AZ=1.2,EL=.64,CAM=[Math.cos(AZ)*Math.cos(EL),Math.sin(EL),Math.sin(AZ)*Math.cos(EL)],PI=Math.PI;
let ALL=0,n0=0,seed=1,Y=0,PX=.15,FAR=0;// FAR: a yard so big that a barrel is a pixel or two
// part numbers 1 to 199, without the workers' own 60 and 61
const I=()=>{n0=n0%197+1;return n0<60?n0:n0+2};
const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},rr=(a,b)=>a+(b-a)*rnd(),pick=a=>a[Math.floor(rnd()*a.length)];
const HX=new Map(),rgb=(c,f=1)=>{const k=f===1?c:c+f;let v=HX.get(k);if(!v)HX.set(k,v=[1,3,5].map(i=>Math.min(1,parseInt(c.slice(i,i+2),16)/255*f)));return v};
const nrm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sb=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
// ---- shapes ----
function Q(M,a,b,c,d,n,k,id){M.p.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2],a[0],a[1],a[2],c[0],c[1],c[2],d[0],d[1],d[2]);for(let i=0;i<6;i++){M.n.push(n[0],n[1],n[2]);M.c.push(k[0],k[1],k[2]);M.i.push(id)}}
function T3(M,a,b,c,n,k,id){M.p.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);for(let i=0;i<3;i++){M.n.push(n[0],n[1],n[2]);M.c.push(k[0],k[1],k[2]);M.i.push(id)}}
const UP=[0,1,0],FZ=[0,0,1],FX=[1,0,0];
const top=(M,x0,x1,z0,z1,y,c,id=250)=>Q(M,[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],UP,rgb(c),id);
const fr=(M,x0,x1,y0,y1,z,c,id)=>Q(M,[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],FZ,rgb(c),id);
const rt=(M,x,z0,z1,y0,y1,c,id,f=.9)=>Q(M,[x,y0,z0],[x,y0,z1],[x,y1,z1],[x,y1,z0],FX,rgb(c,f),id);
function box(M,x0,x1,y0,y1,z0,z1,c,id=I(),tc=c){top(M,x0,x1,z0,z1,y1,tc,id);fr(M,x0,x1,y0,y1,z1,c,id);rt(M,x1,z0,z1,y0,y1,c,id);if(ALL){Q(M,[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[0,0,-1],rgb(c),id);Q(M,[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0],rgb(c,.9),id)}return id}
// any flat face; its light side points at the camera (or at out)
const P4=(M,a,b,c,d,col,id,out=CAM,f=1)=>{let n=nrm(crs(sb(b,a),sb(d,a)));if(dt(n,out)<0)n=[-n[0],-n[1],-n[2]];Q(M,a,b,c,d,n,rgb(col,f),id)};
const P3=(M,a,b,c,col,id,out=CAM,f=1)=>{let n=nrm(crs(sb(b,a),sb(c,a)));if(dt(n,out)<0)n=[-n[0],-n[1],-n[2]];T3(M,a,b,c,n,rgb(col,f),id)};
// a bar, rope or rail: one ribbon that faces the camera
const SN=nrm([.35,.45,.82]);
const bar=(M,a,b,w,c,id=I())=>{if(ALL)return M.tube(a,b,w/2,c,id,4);const d=sb(b,a),s=nrm(crs(d,CAM)),h=Math.max(w,PX)/2;Q(M,[a[0]-s[0]*h,a[1]-s[1]*h,a[2]-s[2]*h],[b[0]-s[0]*h,b[1]-s[1]*h,b[2]-s[2]*h],[b[0]+s[0]*h,b[1]+s[1]*h,b[2]+s[2]*h],[a[0]+s[0]*h,a[1]+s[1]*h,a[2]+s[2]*h],SN,rgb(c),id);return id};
// round things. ax: "y" upright, "x" or "z" lying down. Only the side that shows is made
function cyl(M,ax,u,v,a,b,r,c,o={}){const far=FAR&&!ALL;if(far&&ax==="y"&&r<.5)return box(M,u-r*.85,u+r*.85,a,b,v-r*.85,v+r*.85,c,o.id||I(),o.cap||c);const id=o.id||I(),n=far?(r<.5?4:Math.min(o.n||8,r<1.3?6:8)):o.n||8,r1=o.r1===undefined?r:o.r1,mid=ax==="y"?AZ:ax==="x"?Math.atan2(CAM[1],CAM[2]):Math.atan2(CAM[1],CAM[0]),P=ax==="y"?(h,t,q)=>[u+q*Math.cos(t),h,v+q*Math.sin(t)]:ax==="x"?(h,t,q)=>[h,u+q*Math.sin(t),v+q*Math.cos(t)]:(h,t,q)=>[u+q*Math.cos(t),v+q*Math.sin(t),h],N=t=>ax==="y"?[Math.cos(t),0,Math.sin(t)]:ax==="x"?[0,Math.sin(t),Math.cos(t)]:[Math.cos(t),Math.sin(t),0];
 const m=ALL?n:Math.ceil(n/2)+1,w=ALL?PI*2:PI*1.1,k=rgb(c);for(let i=0;i<m;i++){const s=mid-w/2+w*i/m,t=mid-w/2+w*(i+1)/m,e=N(s),f=N(t),A=P(a,s,r),B=P(a,t,r),C=P(b,t,r1),D=P(b,s,r1);M.p.push(...A,...B,...C,...A,...C,...D);M.n.push(...e,...f,...f,...e,...f,...e);for(let j=0;j<6;j++){M.c.push(k[0],k[1],k[2]);M.i.push(id)}}
 if(r1>.03&&!o.open){const cc=rgb(o.cap||c),z=P(b,0,0),ci=o.cid||id,nn=ax==="y"?UP:ax==="x"?FX:FZ;let q=P(b,0,r1);for(let i=1;i<=n;i++){const s=P(b,i/n*PI*2,r1);T3(M,z,q,s,nn,cc,ci);q=s}if(ALL&&ax!=="y"){const z2=P(a,0,0);let q=P(a,0,r);for(let i=1;i<=n;i++){const s=P(a,i/n*PI*2,r);T3(M,z2,q,s,nn.map(v=>-v),cc,ci);q=s}}}return id}
// a box that narrows or leans: two rectangles [x0,x1,z0,z1,y]
function lean(M,a,b,c,id=I(),tc=c){const p=(q,i,j)=>[q[i],q[4],q[2+j]];P4(M,p(a,0,1),p(a,1,1),p(b,1,1),p(b,0,1),c,id,[0,.01,1]);P4(M,p(a,1,0),p(a,1,1),p(b,1,1),p(b,1,0),c,id,[1,.01,0],.9);if(b[1]-b[0]>.01)top(M,b[0],b[1],b[2],b[3],b[4],tc,id);if(ALL||a[0]>b[0]+.5)P4(M,p(a,0,0),p(a,0,1),p(b,0,1),p(b,0,0),c,id,[-1,.01,0],.9);if(ALL)P4(M,p(a,0,0),p(a,1,0),p(b,1,0),p(b,0,0),c,id,[0,.01,-1]);return id}
// a lattice girder from a to b. wa, wb: half sizes [across, sideways] at each end
function lattice(M,a,b,wa,wb,n,c,w,id=I()){const d=nrm(sb(b,a)),p=nrm(crs(d,[1,0,0])),q=nrm(crs(d,p)),sp=dt(p,CAM)<0?-1:1,sq=dt(q,CAM)<0?-1:1,at=(t,i,j)=>[0,1,2].map(k=>lerp(a[k],b[k],t)+p[k]*i*lerp(wa[0],wb[0],t)+q[k]*j*lerp(wa[1],wb[1],t));
 for(const i of[1,-1])for(const j of[1,-1])bar(M,at(0,i,j),at(1,i,j),w*1.25,c,id);for(let i=0;i<n;i++){const s=i/n,t=(i+1)/n,g=i%2?1:-1;bar(M,at(s,sp,g),at(t,sp,-g),w*.8,c,id);bar(M,at(s,g,sq),at(t,-g,sq),w*.8,c,id);if(i%2){bar(M,at(t,sp,1),at(t,sp,-1),w*.8,c,id);bar(M,at(t,1,sq),at(t,-1,sq),w*.8,c,id)}}return id}
const man=(M,x,y,z)=>Kit.man(M,x,y,z,pick(CREW));let CREW=["#4B5660"];
// ---- what each era is made of ----
const ER=[
 {g:"#A09A8C",g2:"#979081",seam:"#8F8878",cope:"#83735F",wall:"#786A58",floor:"#85796A",gate:"#6A5C4B",rail:"#6E6250",crew:["#5A5348","#6B6254","#47525C","#7A6F5E"],crane:"#80694E"},
 {g:"#9B9A95",g2:"#929089",seam:"#8B8A84",cope:"#B3B0A7",wall:"#97948B",floor:"#85837D",gate:"#5A5249",rail:"#5F646A",crew:["#47505A","#5B5449","#3F474E","#6A655B"],crane:"#5C6064"},
 {g:"#A1A5A5",g2:"#989C9C",seam:"#8F9394",cope:"#B2B5B4",wall:"#8D9192",floor:"#7D8183",gate:"#5D6163",rail:"#73797D",crew:["#4E5A66","#5F6459","#6B6658","#454E57"],crane:"#8A8269"},
 {g:"#A6ABAE",g2:"#9EA3A7",seam:"#969CA0",cope:"#B9BDBF",wall:"#90969A",floor:"#7C8388",gate:"#5C656C",rail:"#B9B091",crew:["#50606E","#7D7560","#4A555F","#6E7377"],crane:"#AD955D"},
 {g:"#B0B5B8",g2:"#A9AEB2",seam:"#A0A6AA",cope:"#C3C7C9",wall:"#9BA2A6",floor:"#868D92",gate:"#69737A",rail:"#C2C7CA",crew:["#5A6872","#6F7A80","#4D5962"],crane:"#B4BABD"}];
const WD=["#8C7A63","#7E6D58","#96846B","#76654F"],STEEL=["#70777D","#666D73","#7B8287"],RUST=["#7C6254","#735A4E","#846A5B"],DARK="#2F353A",CANVAS="#8D8878",PRIMER="#7D6054",DRUM=["#5D6A73","#746654","#6A7068"],OCH="#A48F5E";
// ---- where the crane stands: bands of z (from the dock's middle) that stay clear ----
const wide=l=>l.W/2>l.hw+.4;
const legAt=l=>Math.max(l.hw+1.35,l.W/2+1.3),towAt=l=>Math.max(l.hw+2.15,l.W/2+2.45);
const bands=l=>{const e=l.era,a=legAt(l),t=towAt(l);return e===1||e===2?[[-t-1.75,-t+1.75]]:[[-a-.85,-a+.85],[a-.85,a+.85]]};
// ================= things that lie about =================
// each one: [width along x, depth along z, draw(M,x,z)] with x,z its back left corner. Nothing here is over 2.5 m unless it says so
const IT={
 logs:(n=4,len=9)=>[len,n*.74,(M,x,z)=>{for(let j=0,m=n;m>0&&j<3;j++,m--)for(let i=0;i<m;i++){const e=rr(-.3,.3);cyl(M,"x",Y+.36+j*.63,z+.37+j*.37+i*.74,x+.3+e,x+len-.3+e,.36,pick(WD),{n:6,cap:"#B39F80"})}}],
 baulks:(len=8,h=3,n=4)=>[len,n*.52,(M,x,z)=>{for(let j=0;j<h;j++)for(let i=0;i<n;i++){const e=rr(-.25,.25);box(M,x+.25+e,x+len-.25+e,Y+.12+j*.48,Y+.56+j*.48,z+i*.52,z+i*.52+.47,pick(WD))}}],
 planks:(len=7,h=3)=>[len,1.7,(M,x,z)=>{for(let j=0;j<h;j++){box(M,x,x+len,Y+.14+j*.5,Y+.52+j*.5,z,z+1.7,WD[(j+Math.floor(x))&3]);}}],
 // curved ribs of a wooden or iron ship, lying in a nest
 ribs:(iron,n=3)=>[6.8,1.4+n*1.3,(M,x,z)=>{const r=3.3;for(let i=0;i<n;i++){const c=iron?pick(RUST):pick(WD),id=I(),o=i*1.3,y0=Y+.08,y1=Y+(iron?.34:.46),w=iron?.3:.42,K=8;let p=null;for(let j=0;j<=K;j++){const t=PI*(.06+.88*j/K),a=[x+r+.1-r*Math.cos(t),z+o+r*.68*Math.sin(t)],b=[x+r+.1-(r-w)*Math.cos(t),z+o+(r*.68-w)*Math.sin(t)];if(p){Q(M,[p[0][0],y1,p[0][1]],[a[0],y1,a[1]],[b[0],y1,b[1]],[p[1][0],y1,p[1][1]],UP,rgb(c),id);P4(M,[p[0][0],y0,p[0][1]],[a[0],y0,a[1]],[a[0],y1,a[1]],[p[0][0],y1,p[0][1]],c,id,CAM,.92)}p=[a,b]}}}],
 sawpit:()=>[7.5,3,(M,x,z)=>{top(M,x+.3,x+7.2,z+.6,z+2.4,Y+.03,"#3B362F");for(const e of[.3,6.9])box(M,x+e,x+e+.3,Y,Y+.3,z+.2,z+2.8,WD[1]);for(const a of[1.6,5.4])box(M,x+a,x+a+.25,Y,Y+.9,z+.5,z+2.5,WD[1]);cyl(M,"x",Y+1.3,z+1.5,x+.6,x+7,.42,WD[0],{n:8,cap:"#B39F80"});man(M,x+3.4,Y+1.7,z+1.5);bar(M,[x+3.9,Y+2.5,z+1.5],[x+3.9,Y+.1,z+1.5],.1,"#8B9297")}],
 steambox:()=>[10,2.2,(M,x,z)=>{for(const a of[.6,3,5.6])box(M,x+a,x+a+.4,Y,Y+.8,z+.4,z+1.8,WD[3]);box(M,x+.2,x+7.2,Y+.8,Y+1.8,z+.5,z+1.7,WD[1]);cyl(M,"x",Y+1,z+1.1,x+7.6,x+9.6,.85,"#565B5F",{n:10,cap:"#3F4448"});cyl(M,"y",x+8,z+1,Y+1.6,Y+2.5,.2,"#4B4F53",{n:6});bar(M,[x+7.1,Y+1.4,z+1.2],[x+7.8,Y+1.4,z+1.2],.18,"#6D7275")}],
 barrels:(n=6,c="#7B6852")=>[Math.ceil(n/2)*.82,1.64,(M,x,z)=>{for(let i=0;i<n;i++){const u=x+.41+(i>>1)*.82,v=z+.41+(i&1)*.82,id=I();cyl(M,"y",u,v,Y,Y+.95,.36,i%3?c:"#6C5B48",{n:8,id,cap:"#8D7B62"})}}],
 guns:(n=5)=>[3.6,n*1,(M,x,z)=>{for(const a of[.7,2.3])box(M,x+a,x+a+.25,Y,Y+.25,z,z+n*1-.2,WD[3]);for(let i=0;i<n;i++)cyl(M,"x",Y+.5,z+.4+i*1,x+.2,x+3.3,.3,"#474D51",{n:8,r1:.17,cap:"#23282C"})}],
 anchor:()=>[4.4,3,(M,x,z)=>{const c="#50565A",id=I(),y=Y+.3;bar(M,[x+.3,y,z+1.5],[x+3.7,y,z+1.5],.38,c,id);bar(M,[x+3.7,y,z+1.5],[x+2.7,y,z+.3],.4,c,id);bar(M,[x+3.7,y,z+1.5],[x+2.7,y,z+2.7],.4,c,id);bar(M,[x+.8,y+.1,z+.4],[x+.8,y+.1,z+2.6],.3,l0<2?WD[1]:c,I())}],
 coil:(c="#A3957A")=>[1.9,1.9,(M,x,z)=>{const id=I();cyl(M,"y",x+.95,z+.95,Y,Y+.42,.9,c,{n:10,id});cyl(M,"y",x+.95,z+.95,Y+.42,Y+.44,.38,"#5E574A",{n:8})}],
 spars:(len=14,n=3)=>[len,n*.9,(M,x,z)=>{for(const a of[.14,.5,.84])box(M,x+len*a,x+len*a+.3,Y,Y+.55,z,z+n*.9-.1,WD[3]);for(let i=0;i<n;i++)cyl(M,"x",Y+.82,z+.42+i*.9,x+rr(0,.6),x+len-rr(0,1.5),.3,i%2?"#9B8768":"#8B785C",{n:6,r1:.2})}],
 kettle:()=>[2.4,2,(M,x,z)=>{box(M,x+.3,x+2.1,Y,Y+.7,z+.2,z+1.8,"#7E685B");cyl(M,"y",x+1.2,z+1,Y+.7,Y+1.25,.62,"#3C4145",{n:10,cap:"#1F2225"})}],
 crates:(n=4,c)=>[3.4,1.8,(M,x,z)=>{const k=c||"#8F7F68";box(M,x,x+1.5,Y+.1,Y+1.35,z+.1,z+1.5,k);if(n>1)box(M,x+1.7,x+3.2,Y+.1,Y+1.05,z+.2,z+1.6,WD[1]);if(n>2)box(M,x+.2,x+1.2,Y+1.35,Y+2.1,z+.3,z+1.2,WD[2]);if(n>3)box(M,x+2,x+2.9,Y+1.05,Y+1.7,z+.4,z+1.3,k)}],
 tarp:(w=4,d=2,h=1.9,c=CANVAS)=>[w,d,(M,x,z)=>{const id=I();lean(M,[x,x+w,z,z+d,Y],[x+w*.07,x+w*.93,z+d*.08,z+d*.92,Y+h*.72],c,id);lean(M,[x+w*.07,x+w*.93,z+d*.08,z+d*.92,Y+h*.72],[x+w*.2,x+w*.8,z+d*.32,z+d*.68,Y+h],c,id);for(const a of[.34,.66])bar(M,[x+w*a,Y+h*.72,z+d*.93],[x+w*a,Y,z+d+.02],.08,"#7E7868")}],
 gunTarp:(len=10)=>[len,1.9,(M,x,z)=>{for(const a of[.15,.62])box(M,x+len*a,x+len*a+.5,Y,Y+.5,z+.1,z+1.8,WD[3]);cyl(M,"x",Y+1.1,z+.95,x,x+len*.45,.78,CANVAS,{n:10,r1:.6});cyl(M,"x",Y+1.1,z+.95,x+len*.45,x+len,.5,"#837E70",{n:8,r1:.3})}],
 plates:(len=7,h=3)=>[len,2.3,(M,x,z)=>{for(const a of[.1,.82])box(M,x+len*a,x+len*a+.3,Y,Y+.16,z,z+2.3,WD[3]);for(let j=0;j<h;j++){const e=rr(-.2,.2);box(M,x+.25+e,x+len-.25+e,Y+.16+j*.3,Y+.43+j*.3,z+.05+e*.4,z+2.2+e*.4,j%2?pick(STEEL):pick(RUST))}}],
 rack:(len=6.5)=>[len,2.6,(M,x,z)=>{for(let i=0;i<5;i+=FAR?2:1)lean(M,[x+.2,x+len-.2,z+.35+i*.45,z+.5+i*.45,Y+.15],[x+.2,x+len-.2,z+.15+i*.45,z+.3+i*.45,Y+2.05-(i%2)*.25],i%2?RUST[i%3]:STEEL[i%3]);for(const a of[0,.5,1])box(M,x+a*(len-.2),x+a*(len-.2)+.2,Y,Y+2.3,z+2.35,z+2.5,"#5A6065")}],
 bars:(len=10)=>[len,1.5,(M,x,z)=>{for(const a of[.12,.5,.85])box(M,x+len*a,x+len*a+.25,Y,Y+.25,z,z+1.5,WD[3]);for(let i=0;i<3;i++)box(M,x+rr(0,.5),x+len-rr(0,.8),Y+.25,Y+.55+(i%2)*.15,z+.08+i*.48,z+.46+i*.48,i%2?RUST[0]:STEEL[1])}],
 coal:(r=2.6)=>[r*2,r*1.7,(M,x,z)=>{const id=I(),n=9,cx=x+r,cz=z+r*.85,h=r*.62;let p=null,q=null;for(let i=0;i<=n;i++){const t=i/n*PI*2,k=i%n,f=[1,.9,1.02,.88,.97,.92,1.04,.9,.98][k],a=[cx+r*f*Math.cos(t),Y,cz+r*.85*f*Math.sin(t)],b=[cx+r*.45*f*Math.cos(t),Y+h*.72,cz+r*.38*f*Math.sin(t)];if(p){P4(M,p,a,b,q,i%2?"#3A3E41":"#34383B",id,[(p[0]+a[0])/2-cx,1,(p[2]+a[2])/2-cz]);P3(M,q,b,[cx,Y+h,cz],"#404447",id,UP)}p=a;q=b}}],
 boiler:()=>[5.4,3.5,(M,x,z)=>{for(const a of[.7,4.1])box(M,x+a,x+a+.5,Y,Y+.9,z+.5,z+3,WD[3]);cyl(M,"x",Y+2,z+1.75,x+.2,x+5,1.65,"#6E6660",{n:14,cap:"#5C5551"});for(const[a,b]of[[-.62,-.5],[.62,-.5],[0,-.72]])cyl(M,"x",Y+2+b,z+1.75+a,x+5,x+5.06,.42,"#2B2F33",{n:8});for(const a of[1.6,3.5])cyl(M,"x",Y+2,z+1.75,x+a,x+a+.16,1.7,"#5F5853",{n:14,open:1})}],
 prop:(r=1.9,c="#8A7A58")=>[r*2,r*2,(M,x,z)=>{const X=x+r,Z=z+r;for(const[a,b]of[[-.5,0],[.5,.2]])box(M,X+a-.25,X+a+.25,Y,Y+.45,Z-.9,Z+.9,WD[3]);for(let i=0;i<4;i++){const t=i*PI/2+.5,id=I(),p=(q,w,y)=>[X+q*r*Math.cos(t)-w*Math.sin(t),Y+y,Z+q*r*Math.sin(t)+w*Math.cos(t)];P4(M,p(.1,-.2,.5),p(.58,-.44*r,.56),p(.58,.4*r,.86),p(.1,.22,.8),c,id,UP);P4(M,p(.58,-.44*r,.56),p(.98,-.2*r,.6),p(.98,.2*r,.76),p(.58,.4*r,.86),c,id,UP)}cyl(M,"y",X,Z,Y+.45,Y+1.15,.32*Math.max(1,r*.5),c,{n:8,r1:.2})}],
 pipes:(len=7,n=4,r=.27,c)=>[len,n*r*2+.3,(M,x,z)=>{for(const a of[.1,.8])box(M,x+len*a,x+len*a+.25,Y,Y+.18,z,z+n*r*2+.2,WD[3]);if(FAR){for(let j=0;j<2;j++)box(M,x+.2+j*.1,x+len-.2-j*.1,Y+.18+j*r*2,Y+.18+(j+1)*r*2,z+.1+j*r,z+.1+n*r*2-j*r,c||STEEL[j]);return}for(let j=0,m=n;m>n-3&&m>0;j++,m--)for(let i=0;i<m;i++){const e=rr(-.15,.15);cyl(M,"x",Y+.18+r+j*r*1.75,z+.1+r+j*r+i*r*2,x+.2+e,x+len-.2+e,r,c||pick(STEEL),{n:6,cap:"#33393E"})}}],
 // cable drums standing on their edges
 reels:(n=3,r=1,c="#8A7B65")=>[n*(r*2+.3),1.3,(M,x,z)=>{for(let i=0;i<n;i++){const u=x+r+i*(r*2+.3),q=i%3===1?r*.8:r;if(FAR){cyl(M,"z",u,Y+q,z+.2,z+1,q*.8,"#3E454B",{n:6,open:1});cyl(M,"z",u,Y+q,z+1,z+1.14,q,c,{n:8});continue}cyl(M,"z",u,Y+q,z+.1,z+.22,q,c,{n:12,open:1});cyl(M,"z",u,Y+q,z+.22,z+1,q*.72,"#3E454B",{n:10,open:1});cyl(M,"z",u,Y+q,z+1,z+1.14,q,c,{n:12});cyl(M,"z",u,Y+q,z+1.14,z+1.17,q*.2,"#4A4339",{n:6})}}],
 drums:(n=6,c)=>[Math.ceil(n/2)*.7+.2,1.5,(M,x,z)=>{const w=Math.ceil(n/2)*.7+.2;box(M,x,x+w,Y,Y+.14,z,z+1.5,WD[1]);if(FAR){for(let i=0;i<2;i++)box(M,x+.1,x+w-.1,Y+.14,Y+1.03,z+.1+i*.7,z+.7+i*.7,c||DRUM[i],I(),"#7C858B");return}for(let i=0;i<n;i++)cyl(M,"y",x+.43+(i>>1)*.7,z+.4+(i&1)*.7,Y+.14,Y+1.03,.3,c||DRUM[(i*5+Math.floor(x*3))%3===0?1:0],{n:8,cap:"#7C858B"})}],
 hose:()=>[3.6,1.8,(M,x,z)=>{for(const a of[.1,1.35])box(M,x+a,x+a+.12,Y,Y+1.5,z+.5,z+1.3,"#596067");cyl(M,"x",Y+.95,z+.9,x+.24,x+1.34,.62,"#47433D",{n:10});const id=I();let p=null;for(let i=0;i<=9;i++){const t=i/9*PI*1.7,q=[x+2.6+.8*Math.cos(t+PI*.9)*(1-.03*i),Y+.1,z+.9+.75*Math.sin(t+PI*.9)*(1-.03*i)];if(p)bar(M,p,q,.16,"#4A463F",id);p=q}}],
 // a welded hull section. big ones stand on trestles at the dock heads, w along the ship, d across
 block:(w,d,h,c=PRIMER)=>[w,d,(M,x,z)=>{const y=Y+.9,id=I(),t=Math.max(.35,h*.1);for(const a of[.08,.5,.92])for(const b of[.12,.88])box(M,x+w*a-.3,x+w*a+.3,Y,y,z+d*b-.3,z+d*b+.3,"#8C9093");
   fr(M,x,x+w,y,y+h,z+d,c,id);rt(M,x+w,z,z+d,y,y+h,c,id,.92);top(M,x,x+w,z,z+d,y+h,c,id);
   // the open end: decks and web frames with dark spaces between them
   const nz=Math.max(2,Math.round(d/3)),ny=Math.max(1,Math.round(h/2.6)),dk=I();for(let i=0;i<nz;i++)for(let j=0;j<ny;j++)rt(M,x+w+.03,z+d*(i+.1)/nz,z+d*(i+.9)/nz,y+(h-.25)*(j+.14)/ny,y+(h-.25)*(j+.98)/ny,"#4A3C37",dk,1);
   // stiffeners on top and one side
   const ns=Math.max(2,Math.round(w/1.9)),s=I();for(let i=1;i<ns;i++)top(M,x+w*i/ns-.1,x+w*i/ns+.1,z+.15,z+d-.15,y+h+.04,"#6B5248",s);fr(M,x+.1,x+w-.1,y+h*.5,y+h*.5+.18,z+d+.03,"#6B5248",s)}],
 // an egg-crate bottom panel
 panel:(w=6,d=3.4)=>[w,d,(M,x,z)=>{for(const a of[.12,.84])box(M,x+w*a,x+w*a+.35,Y,Y+.4,z+.1,z+d-.1,WD[3]);box(M,x,x+w,Y+.4,Y+1.35,z,z+d,RUST[0]);const q=FAR?1.7:1,n=Math.round(w/1.2/q),m=Math.round(d/1.1/q),id=I();for(let i=0;i<n;i++)for(let j=0;j<m;j++)top(M,x+w*(i+.13)/n,x+w*(i+.9)/n,z+d*(j+.13)/m,z+d*(j+.9)/m,Y+1.37,"#4E403A",id)}],
 // flat bulkheads standing in a frame
 walls:(w=5.5)=>[w,2.4,(M,x,z)=>{for(let i=0;i<3;i++){const z1=z+.5+i*.75;box(M,x+.1+i*.15,x+w-.3+i*.15,Y+.15,Y+2.3-i*.15,z1,z1+.1,RUST[i]);const id=I();for(let j=1;j<5;j++)fr(M,x+.1+w*j/5.2,x+.24+w*j/5.2,Y+.15,Y+2.25-i*.15,z1+.14,RUST[(i+1)%3],id)}for(const a of[.05,.93])box(M,x+w*a,x+w*a+.2,Y,Y+.3,z+.2,z+2.4,"#5A6065")}],
 engine:()=>[4.6,2.2,(M,x,z)=>{box(M,x,x+4.6,Y,Y+.3,z+.2,z+2,WD[3]);box(M,x+.3,x+3.7,Y+.3,Y+1.5,z+.45,z+1.75,"#68716F");const id=I();for(let i=0;i<5;i++)box(M,x+.45+i*.63,x+.93+i*.63,Y+1.5,Y+1.85,z+.6,z+1.5,"#7B8482",id);cyl(M,"x",Y+1,z+1.1,x+3.7,x+4.3,.55,"#555D60",{n:10});bar(M,[x+.4,Y+2.05,z+.6],[x+3.5,Y+2.05,z+.6],.22,"#8C7D6A")}],
 genset:()=>[3.6,1.7,(M,x,z)=>{box(M,x,x+3.6,Y+.1,Y+1.75,z,z+1.7,"#7D8788");const id=I();for(let i=0;i<4;i++)fr(M,x+.3+i*.42,x+.6+i*.42,Y+.5,Y+1.45,z+1.74,"#59626A",id);cyl(M,"y",x+3,z+.6,Y+1.75,Y+2.15,.12,"#555C61",{n:6})}],
 box20:(c,st=1)=>[6.06,2.44,(M,x,z)=>{for(let j=0;j<st;j++){const y=Y+.05+j*2.6,k=j?"#7A6A60":c,id=I(),s=I();box(M,x,x+6.06,y,y+2.55,z,z+2.44,k,id);for(let i=0;i<7;i+=FAR?3:1)fr(M,x+.5+i*.8,x+.72+i*.8,y+.2,y+2.35,z+2.47,shadeOf(k),s);rt(M,x+6.09,z+1.17,z+1.27,y+.15,y+2.4,shadeOf(k),s,1)}}],
 lift:(h=1.45)=>[2.6,1.3,(M,x,z)=>{for(const a of[.3,2.1])cyl(M,"z",x+a,Y+.28,z+.05,z+1.25,.28,"#2E3337",{n:8});box(M,x+.1,x+2.5,Y+.3,Y+.75,z+.15,z+1.15,OCH);const n=Math.max(1,Math.round((h-1)/1.1)),id=I();for(let i=0;i<n;i++){const a=Y+.75+(h-.95)*i/n,b=Y+.75+(h-.95)*(i+1)/n;bar(M,[x+.3,a,z+1],[x+2.3,b,z+1],.13,"#6E767C",id);bar(M,[x+2.3,a,z+1],[x+.3,b,z+1],.13,"#6E767C",id)}box(M,x+.05,x+2.55,Y+h-.2,Y+h,z+.1,z+1.2,"#8C9297");const r=I();bar(M,[x+.1,Y+h+1,z+1.2],[x+2.5,Y+h+1,z+1.2],.07,"#B9BDBF",r);for(const a of[.1,1.3,2.5])bar(M,[x+a,Y+h,z+1.2],[x+a,Y+h+1,z+1.2],.07,"#B9BDBF",r)}],
 fork:()=>[3.8,1.4,(M,x,z)=>{for(const a of[.5,2])cyl(M,"z",x+a,Y+.34,z+.05,z+1.35,.34,"#2B3034",{n:8});box(M,x+.1,x+2.4,Y+.35,Y+1.1,z+.12,z+1.28,OCH);box(M,x+.1,x+.7,Y+1.1,Y+1.35,z+.15,z+1.25,"#4D5459");const r=I();for(const a of[.75,2.15])for(const b of[.18,1.2])bar(M,[x+a,Y+1.1,z+b],[x+a,Y+2.1,z+b],.1,"#4D5459",r);box(M,x+.7,x+2.2,Y+2.1,Y+2.2,z+.15,z+1.25,"#4D5459");box(M,x+2.4,x+2.6,Y+.1,Y+2.3,z+.3,z+1.1,"#5D656B");for(const b of[.35,.9])box(M,x+2.6,x+3.7,Y+.1,Y+.18,z+b,z+b+.14,"#3D4449")}],
 tubes:()=>[4,1.4,(M,x,z)=>{for(const a of[.05,3.75])box(M,x+a,x+a+.16,Y,Y+1.3,z,z+1.35,"#5C6469");const id=I();for(let j=0;j<3;j++)box(M,x-.1,x+4.1,Y+.2+j*.34,Y+.46+j*.34,z+.1,z+1.25,j%2?"#949B9F":"#868D92",j?I():id)}],
 tent:(w=4)=>[w,3,(M,x,z)=>{const c="#86836F",id=I(),y=Y+1.5,r=Y+2.4;fr(M,x,x+w,Y,y,z+3,c,id);P4(M,[x-.1,y,z+3.1],[x+w+.1,y,z+3.1],[x+w+.1,r,z+1.5],[x-.1,r,z+1.5],"#8B887A",I());P4(M,[x-.1,y,z-.1],[x+w+.1,y,z-.1],[x+w+.1,r,z+1.5],[x-.1,r,z+1.5],"#8B887A",I());rt(M,x+w,z,z+3,Y,y,"#3E4347",id,1);P3(M,[x+w,y,z],[x+w,y,z+3],[x+w,r,z+1.5],"#3E4347",id)}],
 welder:()=>[2.2,1.2,(M,x,z)=>{cyl(M,"z",x+.9,Y+.3,z+.1,z+1.1,.3,"#2B3034",{n:8});box(M,x+.1,x+1.7,Y+.45,Y+1.25,z+.15,z+1.05,"#6C756F");bar(M,[x+1.7,Y+.5,z+.6],[x+2.2,Y+.2,z+.6],.1,"#4D5459")}],
 // later things: a robot welder, a self-driving carrier with a block, sealed modules
 robot:()=>[3,2.2,(M,x,z)=>{box(M,x+.2,x+2.8,Y,Y+.35,z+.2,z+2,"#8D969B");cyl(M,"y",x+1,z+1.1,Y+.35,Y+.9,.45,"#5F6A71",{n:8});bar(M,[x+1,Y+.9,z+1.1],[x+1.3,Y+2.1,z+1.1],.38,"#C2C7CA");bar(M,[x+1.3,Y+2.1,z+1.1],[x+2.4,Y+1.8,z+1.2],.3,"#C2C7CA");bar(M,[x+2.4,Y+1.8,z+1.2],[x+2.6,Y+1,z+1.2],.18,"#5F6A71")}],
 carrier:(w,d,h)=>[w+1,d,(M,x,z)=>{const nw=Math.round(w/1.5),id=I();for(let i=0;i<nw;i++)box(M,x+.6+i*(w/nw),x+.6+i*(w/nw)+.85,Y,Y+.8,z+d-.5,z+d-.15,"#2E3439",id);box(M,x,x+w+1,Y+.8,Y+1.25,z,z+d,"#8E989E");fr(M,x+.3,x+w+.7,Y+.95,Y+1.07,z+d+.03,OCH,I());if(h>0){const s=Y;Y=Y+.35;IT.block(w,d-.8,h,"#7F6459")[2](M,x+.5,z+.4);Y=s}}],
 pod:(c="#A9B0B4")=>[4.2,2.3,(M,x,z)=>{for(const a of[.4,3.4])box(M,x+a,x+a+.4,Y,Y+.25,z+.1,z+2.2,"#59636A");lean(M,[x,x+4.2,z,z+2.3,Y+.25],[x,x+4.2,z,z+2.3,Y+1.9],c);lean(M,[x,x+4.2,z,z+2.3,Y+1.9],[x+.25,x+3.95,z+.35,z+1.95,Y+2.2],c);fr(M,x+.4,x+2.2,Y+.7,Y+1.5,z+2.33,"#5B666E",I())}],
 tank:()=>[2.4,2.4,(M,x,z)=>{cyl(M,"y",x+1.2,z+1.2,Y,Y+2.1,1.1,"#9DA4A7",{n:12,cap:"#B0B6B8"});cyl(M,"y",x+1.2,z+1.2,Y+.9,Y+1.05,1.12,"#7E868B",{n:12,open:1})}]
};
for(const k of["sawpit","steambox","anchor","kettle","coil","hose","fork","robot","lift","welder","prop","tent","coal","block","carrier"]){const f=IT[k];IT[k]=(...a)=>{const q=f(...a);q[3]=1;return q}}
// a big yard keeps its stock in tidy lots, several alike side by side
const lot=(f,W=15,D=8)=>()=>{const a=f();if(a[3])return a;const nx=cl(Math.round(W/a[0]),1,4),nz=cl(Math.round(D/a[1]),1,3),gx=.9,gz=.7;return[nx*a[0]+(nx-1)*gx,nz*a[1]+(nz-1)*gz,(M,x,z)=>{for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)a[2](M,x+i*(a[0]+gx),z+j*(a[1]+gz))}]};
let l0=0;const SHD=new Map(),shadeOf=c=>{let v=SHD.get(c);if(!v)SHD.set(c,v="#"+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*.86).toString(16).padStart(2,"0")).join(""));return v};
// what waits beside each dock: 0 keel, 1 hull, 2 outfitting, 3 paint and trials. Second list: bigger things for the open ground at the dock heads
function stock(l,k){const e=l.era,J=IT;
 return[
 [[()=>J.logs(3),()=>J.baulks(8,2),()=>J.ribs(0),()=>J.logs(3,7)],[()=>J.planks(),()=>J.planks(8,4),()=>J.barrels(4),()=>J.baulks(6,2)],[()=>J.crates(3),()=>J.coil(),()=>J.barrels(6),()=>J.spars(12,2),()=>J.guns(2)],[()=>J.barrels(6,"#5C5347"),()=>J.coil(),()=>J.kettle(),()=>J.barrels(4),()=>J.spars(9,2)]],
 [[()=>J.plates(6),()=>J.bars(8),()=>J.ribs(1),()=>J.rack(5.5)],[()=>J.plates(7,4),()=>J.bars(10),()=>J.barrels(4),()=>J.plates(6,2)],[()=>J.crates(4),()=>J.pipes(6,3),()=>J.barrels(4),()=>J.coil()],[()=>J.barrels(6,"#5C5750"),()=>J.coil("#5B5F62"),()=>J.hose(),()=>J.crates(2)]],
 [[()=>J.plates(7,4),()=>J.panel(5,2.3),()=>J.bars(9),()=>J.welder(),()=>J.rack(6)],[()=>J.walls(5),()=>J.plates(6,2),()=>J.welder(),()=>J.tubes()],[()=>J.crates(4),()=>J.reels(3,.9),()=>J.pipes(6,4),()=>J.engine(),()=>J.drums(6)],[()=>J.drums(8),()=>J.hose(),()=>J.tubes(),()=>J.drums(4)]],
 [[()=>J.plates(8,4),()=>J.bars(10),()=>J.welder(),()=>J.fork()],[()=>J.walls(6),()=>J.tubes(),()=>J.welder(),()=>J.lift()],[()=>J.reels(3,1),()=>J.pipes(7,4),()=>J.genset(),()=>J.crates(3),()=>J.fork()],[()=>J.drums(8),()=>J.hose(),()=>J.lift(),()=>J.tubes()]],
 [[()=>J.plates(8,3),()=>J.robot(),()=>J.bars(8)],[()=>J.robot(),()=>J.walls(5)],[()=>J.pod(),()=>J.reels(2,1,"#8E979C"),()=>J.pipes(6,4)],[()=>J.drums(6,"#77838A"),()=>J.hose(),()=>J.robot()]]
 ][e][k];}
function bigStock(l,k){const e=l.era,J=IT,bw=cl(l.L/17,4.5,13),bd=cl(l.B*.62,3.4,15),bh=cl(l.D*.42,2.2,6);
 return[
 [[()=>J.logs(5),()=>J.sawpit(),()=>J.ribs(0),()=>J.baulks(8,3,5),()=>J.ribs(0,2),()=>J.logs(4,8)],[()=>J.steambox(),()=>J.planks(8,4),()=>J.planks(7,3),()=>J.ribs(0),()=>J.planks(8,3),()=>J.logs(4)],[()=>J.guns(5),()=>J.anchor(),()=>J.spars(14,3),()=>J.crates(4),()=>J.coil(),()=>J.barrels(8),()=>J.guns(4)],[()=>J.kettle(),()=>J.barrels(8,"#5C5347"),()=>J.spars(12,2),()=>J.coil(),()=>J.anchor(),()=>J.barrels(6,"#5C5347")]],
 [[()=>J.rack(),()=>J.coal(2.8),()=>J.ribs(1),()=>J.plates(7,4),()=>J.rack(7),()=>J.bars(10)],[()=>J.ribs(1),()=>J.plates(7,4),()=>J.coal(2.4),()=>J.rack(6),()=>J.bars(9),()=>J.plates(6,3)],[()=>J.boiler(),()=>J.prop(1.9),()=>J.gunTarp(9),()=>J.crates(4),()=>J.pipes(7,4),()=>J.boiler()],[()=>J.anchor(),()=>J.barrels(8,"#5C5750"),()=>J.hose(),()=>J.coil("#5B5F62"),()=>J.coal(2.2),()=>J.crates(3)]],
 [[()=>J.panel(7,4.4),()=>J.plates(8,4),()=>J.rack(7),()=>J.tent(),()=>J.panel(6,3.4),()=>J.bars(10)],[()=>J.block(bw*.8,Math.min(bd,6),Math.min(bh,3)),()=>J.walls(6),()=>J.panel(6,4),()=>J.tent(),()=>J.walls(5),()=>J.plates(7,3)],[()=>J.gunTarp(11),()=>J.reels(4),()=>J.tarp(4.5,2.4,2.2),()=>J.pipes(7,5),()=>J.crates(4),()=>J.engine(),()=>J.prop(2)],[()=>J.drums(10),()=>J.hose(),()=>J.tarp(3.6,2,1.8),()=>J.tubes(),()=>J.drums(8),()=>J.crates(3)]],
 [[()=>J.panel(8,5),()=>J.plates(9,4),()=>J.fork(),()=>J.panel(7,4),()=>J.bars(11),()=>J.plates(8,3)],[()=>J.block(bw,bd,bh),()=>J.lift(),()=>J.block(bw*.8,bd*.8,bh*.8),()=>J.walls(6)],[()=>J.box20(c20(0),l.L>90?2:1),()=>J.reels(4,1.15),()=>J.pipes(8,5,.3),()=>J.tarp(5,2.4,2.3,"#8D9396"),()=>J.box20(c20(1)),()=>J.genset(),()=>J.crates(4)],[()=>J.box20(c20(2)),()=>J.drums(10),()=>J.lift(),()=>J.hose(),()=>J.tubes(),()=>J.drums(8)]],
 [[()=>J.carrier(bw*.8,Math.min(bd,7),0),()=>J.plates(9,3),()=>J.robot(),()=>J.panel(7,4),()=>J.robot()],[()=>J.carrier(bw,bd,bh),()=>J.robot(),()=>J.carrier(bw*.8,bd*.8,bh*.8)],[()=>J.pod(),()=>J.pod("#9CA5AA"),()=>J.reels(3,1.1,"#8E979C"),()=>J.box20("#8D979C"),()=>J.pipes(7,4)],[()=>J.tank(),()=>J.tank(),()=>J.drums(8,"#77838A"),()=>J.robot(),()=>J.hose()]]
 ][e][k]}
const c20=i=>["#6F7B82","#7B6A5F","#6E7670","#858B8D"][i%4];
// keeps track of what stands where, so nothing overlaps
let occ=[];const free=(x0,x1,z0,z1)=>{for(const o of occ)if(x1>o[0]&&x0<o[1]&&z1>o[2]&&z0<o[3])return false;return true},keep=(x0,x1,z0,z1)=>occ.push([x0,x1,z0,z1]);
// lays things out in rows from left to right
function lay(M,x0,x1,z0,z1,list,gx,gz,skip=0,max=99){let z=z0,i=Math.floor(rnd()*list.length),n=0;const D=z1-z0,used=list.map(()=>0),most=Math.max(2,Math.ceil(max/list.length)+(D<7?9:0));if(D<1.2)return n;while(z<z1-1.2&&n<max){let x=x0+rr(0,gx*.4),deep=0;while(x<x1-1.8&&n<max){if(rnd()<skip){x+=rr(3,8);continue}let it=null;for(let t=0;t<list.length&&!it;t++){const u=(i+t)%list.length;if(used[u]>=most)continue;const q=list[u]();if(q[0]<=x1-x&&q[1]<=z1-z&&free(x-.5,x+q[0]+.5,z-.35,z+q[1]+.35)){it=q;used[u]++;i+=t+1}}if(!it){x+=1.5;continue}const dz=D<5?Math.min((z1-z-it[1])*.5,.8):0;it[2](M,x,z+dz);keep(x,x+it[0],z+dz,z+dz+it[1]);deep=Math.max(deep,it[1]+dz);x+=it[0]+gx*rr(.7,1.3);n++}z+=Math.max(deep,1)+gz}return n}
// ================= workshops =================
// o: roof (x ridge along the row, z gables to the docks, saw, arch, flat, mon), rise, wall, base, roofC, bay, win, door, and extras
function house(M,x0,x1,z0,z1,H,o){const w=x1-x0,d=z1-z0,y=Y,f=.35,rs=Math.min(o.rise,H*.42),h=H-(o.roof==="flat"?0:rs),id=I(),rid=I(),wl=o.wall,rc=o.roofC,g=z1+.06,eave=y+h,nb=Math.max(1,Math.round(w/o.bay)),bw=w/nb;
 fr(M,x0,x1,y,eave,z1,wl,id);rt(M,x1,z0,z1,y,eave,wl,id,.9);if(o.base){fr(M,x0,x1,y,y+o.bh,z1+.03,o.base,id);rt(M,x1+.03,z0,z1,y,y+o.bh,o.base,id,.9)}
 const ln=(M,a,b,c,w,id)=>{const s=nrm(crs(sb(b,a),CAM)),h=PX*w/2;Q(M,[a[0]-s[0]*h,a[1]-s[1]*h,a[2]-s[2]*h],[b[0]-s[0]*h,b[1]-s[1]*h,b[2]-s[2]*h],[b[0]+s[0]*h,b[1]+s[1]*h,b[2]+s[2]*h],[a[0]+s[0]*h,a[1]+s[1]*h,a[2]+s[2]*h],[0,.8,.6],rgb(c),id)};
 const seam=shadeOf(rc);
 if(o.roof==="x"||o.roof==="mon"){const nz=Math.max(1,Math.round(d/20)),dz=d/nz;for(let j=0;j<nz;j++){const a=z0+j*dz,b=a+dz,m=(a+b)/2,r=y+H+.06,e=.3,k=rid,lo=eave+.06-e*rs/(dz/2);P4(M,[x0-e,lo,b+e],[x1+e,lo,b+e],[x1+e,r,m],[x0-e,r,m],rc,k);P4(M,[x0-e,lo,a-e],[x1+e,lo,a-e],[x1+e,r,m],[x0-e,r,m],rc,k);P3(M,[x1,eave,a],[x1,eave,b],[x1,r,m],wl,id,FX,.9);
   const ns=Math.round(w/o.seam);for(let i=1;i<ns;i++){const x=x0+w*i/ns,t=.02;P4(M,[x-PX/2,lo+t,b+e],[x+PX/2,lo+t,b+e],[x+PX/2,r+t,m],[x-PX/2,r+t,m],seam,k)}
   if(o.sky){const n=Math.max(2,Math.round(w/11)),s=I(),p=t=>[lerp(lo,r,t)+.05,lerp(b+e,m,t)];for(let i=0;i<n;i++){const x=x0+w*(i+.5)/n,A=p(.3),B=p(.72);P4(M,[x-1.4,A[0],A[1]],[x+1.4,A[0],A[1]],[x+1.4,B[0],B[1]],[x-1.4,B[0],B[1]],o.sky,s)}}
   if(o.roof==="mon"){const q=dz*.17,t=r-rs*.34,u=r+rs*.16;const k=I();box(M,x0+w*.05,x1-w*.05,t,u,m-q,m+q,rc,rid);fr(M,x0+w*.05+.3,x1-w*.05-.3,t+.25,u-.25,m+q+.04,o.glass,k);const mm=I(),n=Math.round(w*.9/3);for(let i=1;i<n;i++)fr(M,x0+w*.05+w*.9*i/n-PX/2,x0+w*.05+w*.9*i/n+PX/2,t+.25,u-.25,m+q+.07,wl,mm);top(M,x0+w*.05-.3,x1-w*.05+.3,m-q-.3,m+q+.3,u+.1,rc,I())}
   if(o.vent){const n=Math.max(1,Math.round(w/16));for(let i=0;i<n;i++){const x=x0+w*(i+.5)/n;box(M,x-.9,x+.9,r-.4,r+.7,m-.7,m+.7,o.vent)}}}}
 else if(o.roof==="z"){for(let i=0;i<nb;i++){const a=x0+i*bw,b=a+bw,m=(a+b)/2,r=y+H+.06,e=.35,k=I(),sl=rs/(bw/2),ea=i?0:e,eb=i===nb-1?e:0;P3(M,[a,eave,z1],[b,eave,z1],[m,y+H,z1],wl,id,FZ);P4(M,[a-ea,eave+.06-ea*sl,z1+e],[m,r,z1+e],[m,r,z0-e],[a-ea,eave+.06-ea*sl,z0-e],rc,k);P4(M,[b+eb,eave+.06-eb*sl,z1+e],[m,r,z1+e],[m,r,z0-e],[b+eb,eave+.06-eb*sl,z0-e],rc,k);
   const ns=Math.round(d/o.seam);for(let j=1;j<ns;j++){const z=z0+d*j/ns,t=.02;P4(M,[a,eave+t+.06,z-PX],[m,r+t,z-PX],[m,r+t,z+PX*.6],[a,eave+t+.06,z+PX*.6],seam,k);P4(M,[b,eave+t+.06,z-PX],[m,r+t,z-PX],[m,r+t,z+PX*.6],[b,eave+t+.06,z+PX*.6],seam,k)}
   if(o.sky){const s=I();for(let j=0;j<Math.max(1,Math.round(d/14));j++){const z=z0+d*(j+.5)/Math.max(1,Math.round(d/14)),A=lerp(a,m,.3),B=lerp(a,m,.75),ya=lerp(eave,r,.3)+.12,yb=lerp(eave,r,.75)+.12;P4(M,[A,ya,z-2],[B,yb,z-2],[B,yb,z+2],[A,ya,z+2],o.sky,s)}}
   if(o.fan)fan(M,m,y+h+rs*.16,g,Math.min(bw*.13,rs*.5),o.glass,o.trim);
   if(o.vent)box(M,m-.6,m+.6,r-.35,r+.75,(z0+z1)/2-1,(z0+z1)/2+1,o.vent)}}
 else if(o.roof==="saw"){const n=Math.max(2,Math.round(w/o.tooth)),s=w/n,gl=I(),gm=I();for(let i=0;i<n;i++){const a=x0+i*s,b=a+s,k=I();P3(M,[a,eave,z1],[b,eave,z1],[b,eave+rs,z1],wl,id,FZ);P4(M,[a,eave+.06,z1+.25],[b,eave+rs+.06,z1+.25],[b,eave+rs+.06,z0],[a,eave+.06,z0],rc,k);rt(M,b,z0,z1+.25,eave,eave+rs+.06,wl,id,.9);rt(M,b+.05,z0+.4,z1-.4,eave+.3,eave+rs-.3,o.glass,gl,1);const m=Math.round(d/2.6);for(let j=1;j<m;j++)rt(M,b+.08,z0+d*j/m-PX*.6,z0+d*j/m+PX*.6,eave+.3,eave+rs-.3,o.trim,gm,1)}}
 else if(o.roof==="arch"){for(let i=0;i<nb;i++){const a=x0+i*bw,b=a+bw,m=(a+b)/2,n=8,k=I();let p=null;for(let j=0;j<=n;j++){const t=PI*j/n,q=[m-bw/2*Math.cos(t),eave+rs*Math.sin(t)];if(p){P3(M,[m,eave,z1],[p[0],p[1],z1],[q[0],q[1],z1],wl,id,FZ);P4(M,[p[0],p[1]+.07,z1+.3],[q[0],q[1]+.07,z1+.3],[q[0],q[1]+.07,z0],[p[0],p[1]+.07,z0],rc,k,[q[0]+p[0]-2*m,q[1]+p[1]-2*eave+.01,0])}p=q}
   if(o.fan)fan(M,m,eave+.4,g,Math.min(bw*.3,rs*.72),o.glass,o.trim);if(i===nb-1)rt(M,x1,z0,z1+.3,eave,eave+.07,rc,k,.9);const ns=Math.round(d/o.seam);for(let j=1;j<ns;j++){let p=null;const z=z0+d*j/ns;for(let u=1;u<=n;u++){const t=PI*u/n,q=[m-bw/2*Math.cos(t),eave+rs*Math.sin(t)+.09];if(p)P4(M,[p[0],p[1],z-PX],[q[0],q[1],z-PX],[q[0],q[1],z+PX*.6],[p[0],p[1],z+PX*.6],seam,k,[q[0]+p[0]-2*m,1,0]);p=q}}}}
 else{top(M,x0,x1,z0,z1,eave,o.trim||wl,id);top(M,x0+.35,x1-.35,z0+.35,z1-.35,eave+.02,rc,rid);
  if(o.solar){const nx=Math.max(1,Math.floor((w-3)/4.2)),nz=Math.max(1,Math.floor((d-2.5)/3.1)),s=I(),q=I();for(let j=0;j<nz;j++){const z=z0+1.6+j*3.1;P4(M,[x0+1.5,eave+.25,z+2],[x0+1.5+nx*4.2-.4,eave+.25,z+2],[x0+1.5+nx*4.2-.4,eave+.95,z],[x0+1.5,eave+.95,z],o.solar,s);for(let i=1;i<nx;i++)P4(M,[x0+1.3+i*4.2-PX*.5,eave+.28,z+2],[x0+1.3+i*4.2+PX*.5,eave+.28,z+2],[x0+1.3+i*4.2+PX*.5,eave+.98,z],[x0+1.3+i*4.2-PX*.5,eave+.98,z],"#59656E",q)}}
  if(o.units){const n=Math.max(1,Math.round(w/13));for(let i=0;i<n;i++){const x=x0+w*(i+.5)/n;box(M,x-1.5,x+1.5,eave,eave+1.2,z0+d*.35,z0+d*.35+2.2,o.units)}}}
 // doors and windows, one set per bay
 const wi=I(),di=I(),li=I(),W=o.win,D=o.door;
 for(let i=0;i<nb;i++){const a=x0+i*bw,m=a+bw/2,has=D&&(i%(D.every||1)===0),dw=D?Math.min(D.w,bw-1.6):0,dh=D?Math.min(D.h,h-.7):0;
  if(has){if(D.kind==="arch"){fan(M,m,y+dh-dw/2,g,dw/2,D.c,null,di);fr(M,m-dw/2,m+dw/2,y,y+dh-dw/2,g,D.c,di)}else fr(M,m-dw/2,m+dw/2,y,y+dh,g,D.c,di);
   if(D.kind==="roll"){const n=Math.max(2,Math.round(dh/1.1));for(let j=1;j<n;j++)fr(M,m-dw/2,m+dw/2,y+dh*j/n-PX*.4,y+dh*j/n+PX*.4,g+.03,shadeOf(D.c),di);fr(M,m-dw/2-.25,m+dw/2+.25,y+dh,y+dh+.35,g+.02,o.trim,li)}
   else if(D.kind==="slide"){fr(M,m-dw*.5,m-dw*.1,y+.05,y+dh,g+.15,D.leaf,li);fr(M,m-dw*.5-.6,m+dw*.5+.6,y+dh,y+dh+.28,g+.2,o.trim,I())}
   else if(D.kind==="leaf"){fr(M,m-dw/2,m-dw*.06,y+.05,y+dh-.1,g+.04,D.leaf,li);fr(M,m-PX*.4,m+PX*.4,y,y+dh,g+.06,"#3A352E",di);if(D.half)fr(M,m+dw*.06,m+dw/2,y+.05,y+dh-.1,g+.04,D.leaf,li)}}
  if(W)for(const[wy,wh,ww,gap]of W){if(wy+wh>h-.2&&!(o.roof==="z"&&wy+wh<H*.8))continue;const n=Math.max(1,Math.floor((bw-.8)/gap));for(let j=0;j<n;j++){const c=a+bw*(j+.5)/n;if(has&&Math.abs(c-m)<dw/2+ww/2+.25&&wy<dh+.5)continue;if(o.arched&&PX<.25)fan(M,c,y+wy+wh-ww/2,g,ww/2,o.glass,null,wi);fr(M,c-ww/2,c+ww/2,y+wy,y+wy+wh-(o.arched?ww/2:0),g,o.glass,wi);if(o.mull&&PX<.24){fr(M,c-ww/2,c+ww/2,y+wy+wh*.5-PX*.35,y+wy+wh*.5+PX*.35,g+.03,o.mull,wi);if(ww>1.6)fr(M,c-PX*.35,c+PX*.35,y+wy,y+wy+wh,g+.03,o.mull,wi)}}}}
 // right hand end: the same windows
 if(W&&d>5)for(const[wy,wh,ww,gap]of W){if(wy+wh>h-.2)continue;const n=Math.max(1,Math.floor((d-1)/gap));for(let j=0;j<n;j++){const c=z0+d*(j+.5)/n;rt(M,x1+.06,c-ww/2,c+ww/2,y+wy,y+wy+wh,o.glass,wi,1)}}
 // upright joints: brick piers, steel posts or cladding lines
 if(o.pier){const[pw,pt,pc]=o.pier,n=o.pn?Math.round(w/o.pn):nb,p=I();for(let i=0;i<=n;i++){const x=cl(x0+w*i/n,x0+pw/2,x1-pw/2);fr(M,x-pw/2,x+pw/2,y,eave-(o.roof==="x"?.3:0),z1+pt,pc,p);rt(M,x+pw/2,z1,z1+pt,y,eave-(o.roof==="x"?.3:0),pc,p)}}
 if(o.boards){const n=Math.round((h-(o.bh||0))/.75),p=id;for(let j=1;j<n;j++){const v=y+(o.bh||0)+(h-(o.bh||0))*j/n;fr(M,x0,x1,v-PX*.35,v+PX*.35,z1+.02,shadeOf(wl),p);rt(M,x1+.02,z0,z1,v-PX*.35,v+PX*.35,shadeOf(wl),p,.9)}}
 if(o.chim)for(const[t,s,hh]of o.chim){const x=x0+w*t,z=z0+d*.3;stack(M,x,z,s,y,Math.min(y+H+hh,hcap(x,z)+y),o.chimC)}}
function fan(M,x,y,z,r,c,trim,id=I()){let p=null;const n=8;for(let j=0;j<=n;j++){const t=PI*j/n,q=[x-r*Math.cos(t),y+r*Math.sin(t),z];if(p)T3(M,[x,y,z],p,q,FZ,rgb(c),id);p=q}if(trim&&PX<.24){for(const t of[.25,.5,.75]){const a=PI*t;bar(M,[x,y,z+.04],[x-r*Math.cos(a),y+r*Math.sin(a),z+.04],.1,trim,id)}}}
function stack(M,x,z,s,y0,y1,c){const id=I();if(y1-y0<4)return;lean(M,[x-s,x+s,z-s,z+s,y0],[x-s*.72,x+s*.72,z-s*.72,z+s*.72,y1-.6],c,id);box(M,x-s*.92,x+s*.92,y1-.6,y1,z-s*.92,z+s*.92,shadeOf(c));top(M,x-s*.5,x+s*.5,z-s*.5,z+s*.5,y1+.03,"#2B2F32",I())}
// an open timber or steel shelter with stock under it
function shelter(M,x0,x1,z0,z1,H,c,rc,stuff){const y=Y,n=Math.max(2,Math.round((x1-x0)/5)),r=y+H,e=y+H*.68,id=I(),k=I();top(M,x0,x1,z0,z1,y+.03,shadeOf(ER[l0].g2));fr(M,x0,x1,y,e,z0+.1,"#5A554B",I());stuff&&stuff(M,x0+.6,x1-.6,z0+1,z1-.8);for(let i=0;i<=n;i++){const x=lerp(x0+.2,x1-.2,i/n);box(M,x-.17,x+.17,y,e,z1-.35,z1,c,id)}const m=(z0+z1)/2;P4(M,[x0-.3,e-.1,z1+.4],[x1+.3,e-.1,z1+.4],[x1+.3,r,m],[x0-.3,r,m],rc,k);P4(M,[x0-.3,e-.1,z0-.4],[x1+.3,e-.1,z0-.4],[x1+.3,r,m],[x0-.3,r,m],rc,k);P3(M,[x1,e,z0],[x1,e,z1],[x1,r,m],c,id,FX,.9);rt(M,x1-.05,z0,z1-.3,y,e,"#55504699".slice(0,7),I(),1)}
// the styles of each era. low: small ones for the left end, where the picture is cut close
const BR="#84736A",BR2="#796A62",SL="#646B70",TAR="#57514A",CG="#87908A",CG2="#8D8F88",MOD="#AFB5B8",MOD2="#9CA4A9";
const ST=[
 {low:{roof:"x",rise:2,wall:"#82725E",roofC:SL,bay:5,seam:4,glass:"#4B545A",win:[[1.3,1.1,.9,2.5]],door:{w:1.6,h:2.3,every:4,kind:"leaf",c:"#4A4238",leaf:"#67594A"},boards:1,trim:"#9A8D78"},lowH:5,
  seq:[[26,.95,{roof:"x",rise:4.2,wall:"#8B7F6E",base:BR,bh:3.4,roofC:SL,bay:6.5,seam:3.2,glass:"#4B5860",mull:"#A89C86",win:[[.9,1.7,1.1,2.1],[4.4,1.9,1.5,2.2]],door:{w:3.4,h:3.1,every:2,kind:"leaf",c:"#4A4238",leaf:"#67594A",half:1},boards:1,trim:"#9A8D78",vent:"#8B7F6E"}],
   [18,.62,"shelter"],
   [17,.72,{roof:"z",rise:3,wall:BR2,roofC:SL,bay:8.5,seam:2.4,glass:"#4A535A",mull:"#8E8371",win:[[1.2,1.9,1.2,2.2]],arched:1,door:{w:2.8,h:3.2,kind:"arch",c:"#332F2B"},fan:1,trim:"#8E8371",chim:[[.2,.7,1.5],[.72,.7,1.5]],chimC:BR}],
   [22,.85,{roof:"x",rise:4,wall:TAR,base:"#77695F",bh:1,roofC:"#70695F",bay:7,seam:2.8,glass:"#565D60",mull:"#8E8371",win:[[1.5,1.5,1.2,2.3],[4.6,1.2,1.2,2.3]],door:{w:3.6,h:4,every:3,kind:"leaf",c:"#2D2A26",leaf:"#6A5D4D"},boards:1,trim:"#8E8371"}]]},
 {low:{roof:"x",rise:2,wall:BR2,roofC:SL,bay:6,seam:3.5,glass:"#4A565E",arched:1,mull:"#8B8980",win:[[1.1,1.7,1,2.4]],door:{w:2,h:2.6,every:3,kind:"leaf",c:"#3A3D3E",leaf:"#565D61"},trim:"#A7A195",chim:[[.3,.4,.8]],chimC:BR},lowH:5.5,
  seq:[[30,.78,{roof:"saw",rise:3,tooth:6,wall:BR,base:"#9A968C",bh:.9,roofC:SL,bay:6,glass:"#56666F",arched:1,mull:"#8B8980",win:[[1.5,3.2,1.5,2.6]],door:{w:3.4,h:4.4,every:3,kind:"arch",c:"#2C3033"},trim:"#80868A",pier:[.55,.3,"#786860"]}],
   [26,.95,{roof:"arch",rise:3.4,wall:BR2,base:"#9A968C",bh:.9,roofC:"#6C7377",bay:13,seam:3,glass:"#56666F",arched:1,mull:"#8B8980",win:[[1.6,3.4,1.5,2.5]],door:{w:4.6,h:5.6,kind:"arch",c:"#2C3033"},fan:1,trim:"#8B8980",pier:[.7,.35,"#6F615B"]}],
   [22,.85,{roof:"z",rise:3.6,wall:BR,base:"#9A968C",bh:.9,roofC:SL,bay:11,seam:2.6,glass:"#56666F",arched:1,mull:"#8B8980",win:[[1.5,2.9,1.4,2.3]],door:{w:4,h:4.8,kind:"arch",c:"#2C3033"},fan:1,trim:"#8B8980",chim:[[.25,.9,4]],chimC:"#786860",pier:[.6,.3,"#786860"]}]]},
 {low:{roof:"arch",rise:2.6,wall:"#7A817B",roofC:"#7F8681",bay:8,seam:2.2,glass:"#4A565E",door:{w:3,h:2.3,kind:"leaf",c:"#3A3F42",leaf:"#687069",half:1},trim:"#9EA39D"},lowH:4.6,
  seq:[[34,.95,{roof:"mon",rise:3.6,wall:CG,base:"#8C7A6E",bh:2.2,roofC:"#727A7C",bay:11,seam:2.4,glass:"#55656E",mull:"#8F9792",win:[[2.8,1.8,2.6,3.1]],door:{w:6.6,h:6.4,every:2,kind:"slide",c:"#2E3438",leaf:"#767F79"},trim:"#6C7478",pier:[.3,.14,"#7A837D"],pn:5.5,vent:"#7E8684"}],
   [28,.8,{roof:"saw",rise:2.8,tooth:7,wall:CG2,base:"#8C7A6E",bh:1.6,roofC:"#747B7D",bay:9.3,glass:"#5B6B73",mull:"#9A9C95",win:[[2.3,2,2.4,2.9]],door:{w:5.4,h:5,every:2,kind:"slide",c:"#2E3438",leaf:"#7B7E77"},trim:"#7C8386",pier:[.3,.14,"#80827B"],pn:4.7}],
   [18,.62,{roof:"flat",rise:0,wall:"#80726B",roofC:"#83888A",bay:6,glass:"#4D5C66",mull:"#9EA3A5",win:[[1,1.5,1.9,2.6],[4.2,1.5,1.9,2.6]],door:{w:1.8,h:2.5,every:3,kind:"leaf",c:"#3A3F42",leaf:"#5C6468"},trim:"#A1A19A",units:"#8E9496"}]]},
 {low:{roof:"flat",rise:0,wall:MOD2,roofC:"#9AA1A5",bay:7,glass:"#465661",win:[[1.3,1.2,2.2,3.2]],door:{w:3,h:3,every:2,kind:"roll",c:"#87919A"},trim:"#C2C6C8",units:"#8A9297"},lowH:4.4,
  seq:[[44,.95,{roof:"x",rise:1.9,wall:MOD,base:"#7E8A93",bh:2.4,roofC:"#98A0A4",bay:14,seam:3.4,sky:"#A2ADB3",glass:"#465661",door:{w:9,h:9,kind:"roll",c:"#8D979D"},trim:"#6F7B84",pier:[.16,.07,"#9FA6AA"],pn:3.6,vent:"#8A9297"}],
   [18,.66,{roof:"flat",rise:0,wall:"#A9AEAF",roofC:"#90979B",bay:9,glass:"#445560",mull:"#7C8A94",win:[[1.1,1.5,7.6,8.6],[4.2,1.5,7.6,8.6],[7.3,1.5,7.6,8.6]],door:{w:2.2,h:2.6,every:2,kind:"leaf",c:"#39464F",leaf:"#50606B",half:1},trim:"#C2C6C8",units:"#8A9297"}],
   [34,.82,{roof:"z",rise:1.7,wall:MOD2,base:"#75818A",bh:2,roofC:"#A4ABAE",bay:17,seam:3.4,sky:"#A2ADB3",glass:"#465661",door:{w:10,h:8.4,kind:"roll",c:"#7F8A92"},trim:"#68747D",pier:[.16,.07,"#8D969B"],pn:3.4}]]},
 {low:{roof:"flat",rise:0,wall:"#B9BEC1",roofC:"#A4ABAF",bay:8,glass:"#44545F",win:[[1.2,1.3,6.8,8]],trim:"#CED2D3",solar:"#3F4D59"},lowH:4.2,
  seq:[[38,.72,{roof:"flat",rise:0,wall:"#BBC0C3",base:"#8B969D",bh:1.3,roofC:"#A4ABAF",bay:12.6,glass:"#44545F",door:{w:9,h:7.4,every:1,kind:"roll",c:"#A1A9AE"},trim:"#CED2D3",pier:[.14,.06,"#ABB1B5"],pn:4.2,solar:"#3F4D59"}],
   [20,.55,{roof:"flat",rise:0,wall:"#AEB5B9",roofC:"#9AA2A7",bay:10,glass:"#42535F",win:[[.9,2.2,9.2,10],[4,2,9.2,10]],door:{w:2.4,h:2.9,every:2,kind:"leaf",c:"#37454F",leaf:"#4E5F6A",half:1},trim:"#CED2D3",units:"#919A9F"}],
   [30,.64,{roof:"x",rise:1.2,wall:"#B2B8BB",base:"#8B969D",bh:1.3,roofC:"#3F4D59",bay:10,seam:2.1,glass:"#44545F",door:{w:7.4,h:6.6,kind:"roll",c:"#99A2A8"},trim:"#7D8991",pier:[.14,.06,"#A2A9AD"],pn:3.3}]]}];
let hcap=()=>20;
// the row of workshops along the back
function row(M,F,l,zf,hmax){const e=l.era,S=ST[e],x0=l.x0-2,z0=l.zTop+.5,zb=Math.max(z0,zf-46);let R=l.xR-1.5;if(typeof Yard!=="undefined"){const v=Yard.view(l),s=Math.sin(AZ),c=Math.cos(AZ),r=v.at[0]*s-v.at[2]*c+v.w/2;R=Math.min(R,(r-.8+z0*c)/s)}
 let x=x0,i=0,lows=0;const alley=e<2?2:3;
 while(x<R-7){const[len,f,o]=S.seq[i%S.seq.length],want=Math.max(6,hmax*f),hc=hcap(x+1,zb)-.4,rest=R-x;let w=Math.min(len*(l.L>200?1.35:1)*rr(.92,1.08),rest);if(rest-w<22)w=rest;
  if(hc<Math.max(5.6,want*.72)){// not enough sky: a low store in front, stock behind it
   const d=Math.min(8,zf-zb),hl=hcap(x+1,zf-d)-.4,wl=Math.min(e===2?16:20,rest);if(hl<3.4){lay(M,x,x+wl*.5,zf-Math.min(9,zf-zb),zf-.5,stock(l,0),1.6,1,0,6);x+=wl*.5+1;continue}house(M,x,x+wl,zf-d,zf,Math.min(hl,S.lowH),S.low);keep(x,x+wl,zf-d,zf);if(hcap(x,zf-d-3)>2)lay(M,x,x+wl,Math.max(zb,zf-d-6),zf-d-1,stock(l,lows%2),2,1,.1,4);x+=wl+alley;lows++;continue}
  const H=Math.min(want,hc);if(o==="shelter"){shelter(M,x,x+w,zf-Math.min(12,zf-zb),zf,Math.min(H,7.5),WD[3],"#6E675C",(M,a,b,c,d)=>lay(M,a,b,Math.max(c,d-4.6),d,[()=>IT.logs(4),()=>IT.planks(7,4),()=>IT.baulks(8,3)],.8,.6))}else house(M,x,x+w,Math.max(zb,zf-(o.roof==="flat"&&!o.solar?16:99)),zf,H,o);keep(x,x+w,zb,zf);x+=w+alley;i++}}
// ================= the ground, docks and everything on it =================
function ground(l){const G=new Mesh(),W=new Mesh(),S=new Mesh(),N=new Mesh(),e=l.era,C=ER[e],y=l.yq;Y=y;l0=e;n0=0;seed=Math.round(l.L*7+e*131+l.B*3)+11;occ=[];CREW=C.crew;ALL=0;
 let uTop=1e9;PX=Math.max(.13,l.L*.00115);if(typeof Yard!=="undefined"){const v=Yard.view(l),U=p=>-Math.cos(AZ)*Math.sin(EL)*p[0]+Math.cos(EL)*p[1]-Math.sin(AZ)*Math.sin(EL)*p[2];PX=v.w/1280;uTop=U(v.at)+v.h/2}FAR=PX>.24
 // how tall a thing at x,z may be before the top of the picture cuts it off
 hcap=(x,z)=>(uTop+Math.cos(AZ)*Math.sin(EL)*x+Math.sin(AZ)*Math.sin(EL)*z)/Math.cos(EL)-y;
 const {x0,x1,xR,xL,z,hw,y0}=l,xl=x0-3,big=l.L>200,bn=bands(l),leg=Math.max(...bn.flat().map(Math.abs)),zShop=Math.min(l.zBack,z[0]-leg-(e===1||e===2?2.9:.9)),hmax=cl(l.D+8-y,8,17.5);
 const flat=(a,b,c,d,k=C.g,h=y)=>top(G,a,b,c,d,h,k);
 // ---- the quay surface ----
 flat(xl,xR,l.zTop,z[0]-hw);for(let k=0;k<4;k++){flat(x1,xR,z[k]-hw,z[k]+hw);flat(xl,xR,z[k]+hw,k<3?z[k+1]-hw:l.zf)}
 const strips=[[l.zTop,z[0]-hw],...[0,1,2].map(k=>[z[k]+hw,z[k+1]-hw]),[z[3]+hw,l.zf]],inDock=(a,b,c,d)=>z.some(q=>a<x1+1&&b>xl&&c<q+hw+1&&d>q-hw-1);
 // wear: patches of slightly different ground
 const np=Math.round(cl(l.L/4,22,90));for(let i=0;i<np;i++){const w=rr(3,13),d=rr(2,7),a=rr(xl,xR-w),c=rr(l.zTop,l.zf-d);if(!inDock(a,a+w,c,c+d))flat(a,a+w,c,c+d,rnd()<.6?C.g2:C.seam,y+.008+i*.0002)}
 // joints between slabs, or cart tracks before there was paving
 if(e){const st=e===1?cl(l.L/22,5,12):cl(l.L/16,6,15),w=PX*.5;for(let a=xl+st;a<xR;a+=st)for(const[c,d]of strips)flat(a-w,a+w,c,d,C.seam,y+.035);for(let c=l.zTop+st;c<l.zf;c+=st)flat(z.some(q=>Math.abs(c-q)<hw)?x1:xl,xR,c-w,c+w,C.seam,y+.035)}
 else for(const c of[zShop+1.6,zShop+3])for(let a=xl;a<xR-8;a+=rr(9,15))flat(a,a+rr(6,10),c,c+.25,C.seam,y+.03);
 // dock edge: timber sill, cut stone or concrete lip
 const cw=e===0?1.05:e===1?1:.55;for(let k=0;k<4;k++){for(const s of[1,-1])flat(x0,x1+cw,z[k]+s*hw-(s<0?cw:0),z[k]+s*hw+(s>0?cw:0),C.cope,y+.04);flat(x1,x1+cw,z[k]-hw,z[k]+hw,C.cope,y+.04);if(e<2){const st=e?2.2*(big?2:1):3.4,w=PX*.45;for(let a=x0+st;a<x1;a+=st)for(const s of[1,-1])flat(a-w,a+w,z[k]+s*hw-(s<0?cw:0),z[k]+s*hw+(s>0?cw:0),shadeOf(C.cope),y+.05)}}
 flat(xl,xR,l.zf-cw,l.zf,C.cope,y+.04);
 // crane rails (sleds on planks in the first era), and the railway on the front quay in the steam years
 for(let k=0;k<3;k++)for(const[a,b]of bn){const c=(a+b)/2+z[k],xe=Math.min(xR-.5,x1+11);if(e===0)flat(xl,xe,c-.55,c+.55,"#8D7E68",y+.045);else if(e===1||e===2)for(const s of[-1.15,1.15])flat(xl,xe,c+s-.11,c+s+.11,"#4E5459",y+.05);else{flat(xl,xe,c-.42,c+.42,C.g2,y+.045);flat(xl,xe,c-.1,c+.1,"#4E5459",y+.05)}}
 const zT=l.zf-l.road*.36;if(e===1){for(const s of[-.72,.72])flat(xl,xR,zT+s-.07,zT+s+.07,"#4E5459",y+.05);for(let a=xl+1;a<xR;a+=big?2.4:1.5)flat(a,a+.3,zT-1.15,zT+1.15,"#847B6D",y+.045)}
 // painted lines
 if(e>2){const pc=e===3?"#B5A880":"#C9CDCF",w=Math.max(.14,PX*.5);for(let k=0;k<3;k++)for(const[a,b]of bn)for(const q of[a+z[k],b+z[k]])for(let u=xl+1,v=big?2.4:1;u<x1+10-2.6*v;u+=4.5*v)flat(u,u+2.6*v,q-w/2,q+w/2,pc,y+.055);const lane=xR-cl((xR-x1)*.2,3.4,8);flat(lane,lane+w,zShop+1,l.zf-1.2,pc,y+.055);flat(xl,lane,zShop+1,zShop+1+w,pc,y+.055)}
 // puddles
 if(e>0&&e<4)for(let i=0;i<7;i++){const r=rr(.8,1.9),a=rr(x0,xR-6),c=i%2?rr(zShop+1.5,z[0]-hw-2):rr(z[i>>1]+hw+1.2,z[i>>1]+hw+2),k=e===1?"#858B8D":"#929A9F";if(a<x1+6||i%2){const id=250;let p=null;for(let j=0;j<=8;j++){const t=j/8*PI*2,f=[1,.8,1.05,.9,1,.75,1.1,.9][j%8],q=[a+r*1.7*f*Math.cos(t),y+.06,c+r*.55*f*Math.sin(t)];if(p)T3(G,[a,y+.06,c],p,q,UP,rgb(k),id);p=q}}}
 // ---- the docks ----
 for(let k=0;k<4;k++){const zk=z[k],zb=zk-hw,wet=k===3,yb=wet?-.4:y0,H=y-yb;
  const dq=(a,b,c,d,n,k2,f=1)=>Q(W,a,b,c,d,n,rgb(k2,f),251);
  dq([x0,yb,zk+hw],[x1,yb,zk+hw],[x1,y,zk+hw],[x0,y,zk+hw],[0,0,-1],C.wall);dq([x1,yb,zb],[x1,yb,zk+hw],[x1,y,zk+hw],[x1,y,zb],[-1,0,0],C.wall);
  const strip=(a,b,ya,yc,d,c)=>fr(W,a,b,ya,yc,zb+d,c,251);
  if(!wet){flat(x0,x1,zb,zk+hw,C.floor,y0);// floor: drains, planks or panels
   for(const s of[-1,1])flat(x0,x1,zk+s*(hw-.95)-.22,zk+s*(hw-.95)+.22,shadeOf(shadeOf(C.floor)),y0+.02);const st=e===0?2.6:7;for(let a=x0+st;a<x1;a+=st*(big?1.8:1))flat(a-PX*.45,a+PX*.45,zb+1.3,zk+hw-1.3,shadeOf(C.floor),y0+.015);
   for(let i=0;i<9;i++){const w=rr(3,9),a=rr(x0,x1-w),c=rr(zb+1.4,zk+hw-5);flat(a,a+w,c,c+rr(1,3),e>1?"#747B80":shadeOf(C.floor),y0+.008+i*.0005)}}
  // the back wall, which is the one you see
  if(e===0){const n=Math.max(1,Math.round(H/.75));for(let j=0;j<n;j++)strip(x0,x1,yb+H*j/n,yb+H*(j+1)/n,0,["#7B6C59","#726451","#82735F"][(j*2+k)%3]);const id=I();for(let a=x0+2;a<x1;a+=big?7:4.2)box(N,a,a+.38,yb,y+.03,zb,zb+.3,"#675A49",id);box(N,x0,x1,y-.34,y+.05,zb,zb+.36,"#82725D",I())}
  else if(e===1){const n=wet?2:Math.max(3,Math.round(H/1.35)),o=.58/n;for(let j=0;j<n;j++){const a=yb+H*(n-1-j)/n,b=yb+H*(n-j)/n,d=wet?0:j*o;strip(x0,x1,a,b,d,j%2?"#96938A":"#9D9A91");if(j&&!wet)top(W,x0,x1,zb+d-o,zb+d,b,"#BDBAB1",251);strip(x0,x1,b-Math.max(.22,PX*1.2),b,d+.012,"#B5B2A8");const w=PX*.4,s=cl(PX*20,2.8,9);for(let u=x0+s*(j%2?.5:1);u<x1;u+=s)strip(u-w,u+w,a,b-.25,d+.015,"#85827A")}}
  else{strip(x0,x1,yb,y,0,C.wall);if(!wet){strip(x0,x1,yb,yb+H*.3,.01,shadeOf(C.wall));strip(x0,x1,yb+H*.3,yb+H*.36,.012,e===2?"#858887":"#899095")}const s=cl(l.L/13,7,16),w=PX*.45;for(let u=x0+s;u<x1;u+=s)strip(u-w,u+w,yb,y,.02,shadeOf(shadeOf(C.wall)));
   if(e===3&&!wet){strip(x0+3,x1-3,y-1.9,y-1.15,.03,"#4C555B");for(let u=x0+6;u<x1-3;u+=s/2)strip(u-.14,u+.14,y-1.9,y-1.15,.05,C.wall)}if(e===4&&!wet)strip(x0+2,x1-2,y-1.25,y-1.05,.03,"#D3D9DA");if(e===2)box(N,x0,x1,y-.75,y-.35,zb,zb+.25,"#6E6353",I())}
  // the gate at the left end
  const gid=I(),gy=yb,wd=C.gate;rt(W,x0,zb,zk+hw,yb,y,wd,251,1);
  if(e<2){const n=Math.max(1,Math.round(H/1.1));for(let j=0;j<n;j++){const v=gy+H*(j+.5)/n;box(N,x0,x0+.3,v-.18,v+.18,zb+.3,zk+hw-.3,e?"#6A6157":"#7C6C57",gid)}for(const q of[-hw+.25,-.45,.05,hw-.65])box(N,x0,x0+.45,gy,y+.05,zk+q,zk+q+.4,e?"#62594F":"#705F4B",I());if(!wet)for(const s of[-1,1])bar(N,[x0+.5,gy+.3,zk+s*hw*.94],[x0+.5,y-.3,zk+s*.6],.3,e?"#6A6157":"#7C6C57")}
  else{const n=Math.max(3,Math.round(hw*2/2.6)),r=I();for(let j=0;j<=n;j++){const q=zb+.15+(2*hw-.5)*j/n;box(N,x0,x0+.34,gy,y,q,q+.2,shadeOf(wd),r)}for(const t of wet?[.5]:[.25,.5,.75])box(N,x0,x0+.4,gy+H*t,gy+H*t+.24,zb+.1,zk+hw-.1,wd,I())}
  flat(xl,x0,zb,zk+hw,e<2?"#7E705C":e===4?"#8C969C":"#737B80",y+.02);for(const q of[zb,zk+hw])flat(xl,x0,q-.12,q+.12,"#3B4146",y+.03);flat(xl+1,x0-1,zb+.2,zk+hw-.2,e<2?"#8B7C67":e===4?"#A0A8AC":"#838A8F",y+.05);
  const gr=I();for(const q of[xl+.35,x0-.3]){for(let j=0,n=Math.max(3,Math.round(hw/1.6));j<=n;j++){const c=zb+.3+(2*hw-.6)*j/n;bar(S,[q,y,c],[q,y+1.05,c],.09,C.rail,gr)}bar(S,[q,y+1.05,zb+.3],[q,y+1.05,zk+hw-.3],.08,C.rail,gr)}keep(xl,x0,zb,zk+hw)}
 // ladders and stairs in the docks
 for(let k=0;k<3;k++){const zb=z[k]-hw,H=y-y0,ns=Math.round(H/.42),run=ns*.46,xa=x1-1.6-run,sc=e<1?"#85745E":e===1?"#A9A69D":C.cope,id=I();const sw=Math.min(1.3,(hw-l.B/2)*.42);
  const solid=e===1||e===2,wc=e===1?"#8F8C83":shadeOf(C.wall);for(let i=0;i<ns;i++){const a=xa+i*.46,v=y-(i+1)*.42;if(solid)box(N,a,a+.46,y0,v,zb+(e===1?.58:.02),zb+.02+sw,wc,id,sc);else box(N,a,a+.5,v-.09,v,zb+.02,zb+.02+sw,sc,id)}if(!solid){const u=I(),c2=e?"#6B757C":"#6C5C49";for(const d of[.1,sw])bar(N,[xa,y-.3,zb+d],[xa+run,y0,zb+d],.26,c2,u);for(const t of[.3,.65])bar(N,[xa+run*t,y0,zb+sw-.05],[xa+run*t,y-H*t-.3,zb+sw-.05],.2,c2,u)}const q=zb+sw+.02,r=I();bar(N,[xa,y+1,q],[x1-1.7,y0+1,q],.09,C.rail,r);for(let i=0;i<=4;i++)bar(N,[xa+(run-.1)*i/4,y-H*i/4+.05,q],[xa+(run-.1)*i/4,y-H*i/4+1,q],.08,C.rail,r);keep(xa-.8,xa+.6,zb-1.6,zb);
  const n=Math.round(cl(l.L/38,2,7));for(let i=0;i<n;i++){const a=lerp(x0+3,xa-4,(i+.5)/n),d=zb+(e===1?.66:.34),c=e<2?"#5B5146":"#565E64",q=I();for(const s of[-.24,.24])bar(N,[a+s,y0,d],[a+s,y+.1,d],.08,c,q);for(let v=y0+.5;v<y;v+=big?1.6:.8)bar(N,[a-.24,v,d],[a+.24,v,d],.07,c,q)}
  // blocks down the middle, and cribs under the turn of the bilge
  const sp=Math.max(2.1,l.L/58),nb=Math.floor(l.L*.96/sp),zw=cl(l.B*.07,.7,1.5),b0=I(),b1=I(),hc=e<2?"#8B7A62":"#7E7460",lc=e<2?"#75664F":"#90979B";for(let i=0;i<nb;i++){const a=-l.L*.48+i*sp;box(N,a,a+Math.min(1.1,sp*.45),y0,y0+.8,z[k]-zw,z[k]+zw,lc,b0);box(N,a+.05,a+Math.min(1.05,sp*.43),y0+.8,y0+1.38,z[k]-zw*.85,z[k]+zw*.85,hc,b1)}
  const nc=Math.round(l.L*.55/sp/2.2),c0=I();for(const s of[-1,1])for(let i=0;i<nc;i++){const a=-l.L*.26+i*sp*2.2;box(N,a,a+.9,y0,y0+1.05,z[k]+s*l.B*.27-.7,z[k]+s*l.B*.27+.7,lc,c0)}
  // the first yards: poles and planks up the dock sides, and spare shores leaning there
  if(e===0){const p=I(),q=I(),st=big?8:5.2;for(let a=x0+4;a<xa-1;a+=st){bar(N,[a,y0,zb+.5],[a,y+2.1,zb+.5],.2,"#8E7C62",p);bar(S,[a,y,zb-.1],[a,y+2.1,zb-.1],.16,"#8E7C62",p)}for(const v of[y0+H*.48,y+.62]){box(N,x0+3.6,xa-1.5,v,v+.09,zb+.02,zb+.56,"#9A896E",I())}for(let a=x0+6.5;a<xa-3;a+=st)bar(N,[a,y0+.1,zb+.58],[a+1.5,y-.9,zb+.34],.24,pick(WD),q)}}
 // ---- front wall, water edges and the cut sides of the picture ----
 const dep=Math.max(1.8,l.L*.014),sea="#5B7482";Q(W,[xl,-dep,l.zf],[xR,-dep,l.zf],[xR,y,l.zf],[xl,y,l.zf],FZ,rgb(C.wall),251);rt(W,xR,l.zTop,l.zf,-dep,y,e<2?"#7B7467":"#7A7F82",251,1);fr(W,xL,xR,-dep,0,l.zEnd,sea,251);rt(W,xR,l.zf,l.zEnd,-dep,0,sea,251,1);
 top(G,xl-y*.42,xl,l.zTop,l.zf,.025,"#62798A");
 {const s=e<3?cl(l.L/36,3,7):cl(l.L/11,9,24),id=I();fr(W,xl,xR,-.1,.35,l.zf+.02,shadeOf(shadeOf(C.wall)),251);if(e<3){for(let a=xl+1;a<xR;a+=s)box(N,a,a+.4,-.1,y+.12,l.zf,l.zf+.4,"#5F5446",id);box(N,xl,xR,y-.55,y-.2,l.zf,l.zf+.2,"#6D6150",I())}else for(let a=xl+3;a<xR;a+=s){box(N,a-.7,a+.7,.15,y-.1,l.zf,l.zf+.55,"#383F44",id)}}
 // ---- bollards, railings ----
 const boll=(a,c,r=.26)=>{if(e===0){box(S,a-.18,a+.18,y,y+.8,c-.18,c+.18,"#6B5D4A")}else{const id=I();cyl(S,"y",a,c,y,y+.5,r,"#454C51",{n:6,id});cyl(S,"y",a,c,y+.5,y+.66,r*1.35,"#454C51",{n:6,id})}keep(a-.4,a+.4,c-.4,c+.4)};
 const bs=cl(l.L/9,9,24);for(let a=x0+3;a<xR-1;a+=bs)boll(a,l.zf-.55,.34);for(let k=0;k<4;k++)for(const s of[-1,1])for(let a=x0+bs*.6;a<x1;a+=bs*1.15)if(s>0||Math.abs(a-(x1-8))>2)boll(a,z[k]+s*(hw+.55));
 if(e>0)for(let k=0;k<4;k++){const sp=big?6:3.2,id=I(),h=y+1.05;for(const s of[1,-1]){const c=z[k]+s*(hw+.18),xe=s<0&&k<3?x1-2.2-Math.round((y-y0)/.42)*.46:x1+.2;for(let a=x0+.4;a<xe;a+=sp)bar(S,[a,y,c],[a,h,c],.09,C.rail,id);bar(S,[x0+.4,h,c],[xe,h,c],e===1?.07:.08,C.rail,id);if(s<0&&k<3){bar(S,[x1-.6,h,c],[x1+.2,h,c],.08,C.rail,id)}}const c=x1+.25;for(let a=-hw-.15;a<hw+.3;a+=sp)bar(S,[c,y,z[k]+a],[c,h,z[k]+a],.09,C.rail,id);bar(S,[c,h,z[k]-hw-.15],[c,h,z[k]+hw+.15],.08,C.rail,id)}
 // ---- lights ----
 const lamp=(a,c)=>{const H=e===1?4.2:e===2?Math.min(9,l.D+5-y):e===3?cl(l.top*.72,15,34):12,id=I(),w=e===3?.34:.2,k=e===1?"#4B5156":e===2?"#6B7276":e===3?"#8B9398":"#AEB5B9",h2=Math.min(H,hcap(a,c)-.5);if(h2<3||!free(a-.5,a+.5,c-.5,c+.5))return;box(S,a-.35,a+.35,y,y+.4,c-.35,c+.35,"#838A8E");bar(S,[a,y+.4,c],[a,y+h2,c],w,k,id);if(e===1){lean(S,[a-.16,a+.16,c-.16,c+.16,y+h2],[a-.28,a+.28,c-.28,c+.28,y+h2+.55],"#B9B49F");}else if(e===2){bar(S,[a,y+h2,c],[a-1.3,y+h2+.2,c],.14,k,id);box(S,a-1.9,a-1.1,y+h2,y+h2+.25,c-.25,c+.25,"#59605F")}else if(e===3){box(S,a-1.5,a+1.5,y+h2-.2,y+h2,c-.3,c+.3,"#6E767B");const g=I();for(const q of[-1.2,-.4,.4,1.2])box(S,a+q-.3,a+q+.3,y+h2-.85,y+h2-.2,c-.1,c+.25,"#C3C9CB",g)}else box(S,a-.9,a+.9,y+h2-.15,y+h2,c-.22,c+.22,"#CED3D5");keep(a-.6,a+.6,c-.6,c+.6)};
 // open strips of quay: between docks, clear of the crane legs
 const gaps=k=>{const B=[[-1e9,z[k]+hw+1.05],[z[k+1]-hw-1.05,1e9]];for(const[a,b]of bn){if(k<3)B.push([a+z[k],b+z[k]]);if(k+1<3)B.push([a+z[k+1],b+z[k+1]])}B.sort((a,b)=>a[0]-b[0]);const o=[];let c=-1e9;for(const[a,b]of B){if(a-c>1.3&&c>-1e8)o.push([c,a]);c=Math.max(c,b)}return o};
 if(e)for(let k=0;k<3;k++){const g=gaps(k),q=g.length?(g[0][0]+g[0][1])/2:z[k]+hw+1.2,n=e===3?1:2;for(let i=0;i<n;i++)lamp(lerp(x0,x1,n===1?.14:.1+.55*i),q)}
 if(e){const q=x1+(xR-x1)*.5;for(let k=0;k<3;k++)lamp(x1+13<xR-4?x1+12.5:q,z[k]+hw+(z[k+1]-z[k]-2*hw)*.5)}
 // ---- workshops ----
 row(S,G,l,zShop,hmax);
 // ---- material ----
 const g=cl(l.pitch/26,1,2),lane=cl((xR-x1)*.22,3.6,9),W2=wide(l),L1=f=>big?f.map(q=>lot(q,11,2)):f,L2=f=>big?f.map(q=>lot(q)):f;
 for(let k=0;k<4;k++){const a=x1+1.9,b=xR-lane,zc=z[k];let c=zc-hw+.2,d=zc+hw-.2;if(W2){c=zc-l.pitch*.47;d=zc+(k<3?l.pitch*.47:hw);for(const[u,v]of bn)if(k<3)keep(x1,Math.min(xR,x1+11),u+zc,v+zc)}lay(S,a,b,c,d,L2(bigStock(l,k)),big?3:1.5*g,big?3.4:1.5*g,big?.06:0,big?12:12)}
 if(!W2&&xR-x1>24)for(let k=0;k<3;k++)lay(S,x1+12.5,xR-lane,z[k]+hw+.6,z[k+1]-hw-.6,L2(bigStock(l,k)),3,2,.1,4);
 for(let k=0;k<3;k++)for(const[a,b]of gaps(k).slice(0,2))lay(S,x0+2,x1-3,a+.1,Math.min(b-.1,a+5.5),L1(stock(l,k)),big?15:3.2*g,1.6,.18,big?7:14);
 // the strip in front of the workshops, and under the first crane where that stands far back
 {const a=zShop+.9,q=bn[0][0]+z[0]-.2;if(q-a>1.4)lay(S,x0+4,x1,a,q,L1(stock(l,0)),7*g,1,.3,10);const c=bn[0][1]+z[0]+.5,d=z[0]-hw-1.2;if(d-c>2)lay(S,x0+5,x1-4,c,Math.min(d,c+6),L1(stock(l,0)),16,1,.2,9)}
 // ---- the pier: a way aboard, and a tug off the bow ----
 pier(N,G,l);
 // ---- workers ----
 const nm=Math.round(14+l.L/11);for(let i=0,t=0;i<nm&&t<nm*8;t++){const k=i%4;let a,c;const q=rnd();if(q<.42){a=rr(x1+1.2,xR-1);c=rr(z[0]-hw,l.zf-1.2)}else if(q<.78){const u=gaps(k%3);if(!u.length)continue;const v=u[Math.floor(rnd()*Math.min(2,u.length))];a=rr(x0+1,x1);c=rr(v[0],v[1])}else if(q<.9){a=rr(x0,xR-8);c=rr(zShop+.6,zShop+2.4)}else{const j=i%3;a=rr(x0+2,x1-9);c=z[j]-hw+1.7;man(N,a,y0,c);i++;continue}if(!free(a-.45,a+.45,c-.45,c+.45)||inBand(a,c,l,bn)||Math.abs(c-zT)<1.8)continue;man(S,a,y,c);keep(a-.4,a+.4,c-.4,c+.4);i++}
 return[[G,0],[W,0],[N,0],[S,1]]}
const inBand=(x,c,l,bn)=>x<l.x1+10&&[0,1,2].some(k=>bn.some(([a,b])=>c>l.z[k]+a-.3&&c<l.z[k]+b+.3));
// hull outline for the small boats, bow toward +x
const boat=(L,B,f=1)=>[[-L*.5,B*.34*f],[-L*.46,B*.45*f],[-L*.1,B*.5*f],[L*.22,B*.46*f],[L*.4,B*.26*f],[L*.5,B*.03]];
function hull(M,L,B,ys,c,dc,id=I()){const P=ys.map(([y,f,s])=>{const o=boat(L*(s||1),B,f);return[...o,...o.slice().reverse().map(([x,z])=>[x,-z])].map(([x,z])=>[x,y+(x>0?(x/L)**2*B*.55*(y>0?1:0):0),z])});for(let j=0;j<P.length-1;j++)for(let i=0;i<P[j].length;i++){const k=(i+1)%P[j].length,a=P[j][i],b=P[j][k],m=[(a[0]+b[0])/2,0,(a[2]+b[2])/2];P4(M,a,b,P[j+1][k],P[j+1][i],ys[j+1][3]||c,ys[j+1][3]?id+1:id,[m[0]*.3,.1,m[2]])}const t=P[P.length-1],h=t.length;const did=I();for(let i=0;i<h/2-1;i++)P4(M,t[i],t[i+1],t[h-2-i],t[h-1-i],dc,did,UP)}
function pier(N,G,l){const e=l.era,y=Y,gap=l.pier-l.W/2-l.zf,C=ER[e];// gangway beside the quay, up to a door in the ship's side
 {const a=-l.L*.14,h=Math.min(l.D*.55,y+3.2),z0=l.zf+.15,z1=l.zf+Math.min(gap-.3,1.15),n=Math.max(4,(h-y)*1.9),c=e<2?"#8A7860":"#A3AAAE";const id=I();P4(N,[a,h,z0],[a,h,z1],[a+n,y+.1,z1],[a+n,y+.1,z0],c,id,UP);fr(N,a+n,a+n+1.1,y-.1,y+.1,z1,c,id);top(N,a+n,a+n+1.1,l.zf-.4,z1,y+.1,c,id);top(N,a-1.1,a,z0,l.zf+gap+.2,h,c,id);for(const q of[-1,-.1])bar(N,[a+q,-.1,z1-.15],[a+q,h-.02,z1-.15],.26,e<2?"#6B5D4A":"#6B757C",I());const r=I();for(const q of[z0,z1]){bar(N,[a,h+1,q],[a+n,y+1.1,q],.08,C.rail,r);for(let i=0;i<=3;i++)bar(N,[a+n*i/3,lerp(h,y+.1,i/3),q],[a+n*i/3,lerp(h,y+.1,i/3)+1,q],.07,C.rail,r)}}
 // a tug (a rowing launch in the first era) lying off the bow
 const room=l.xR-l.L/2-4,T=e===0?Math.min(11,room*.6):cl(l.L*.13,13,26),B=e===0?2.9:T*.3,M=new Mesh(),x=l.L/2+Math.max(3+T*.45,room*.5),z=Math.min(l.pier+l.W*.1,l.zEnd-T*.35-2),rot=-2.75,f=T*.05;ALL=1;const px=PX;PX=.1;
 if(e===0){hull(M,T,B,[[-.1,.7],[.45,.95],[.95,1,1,"#8A785E"]],"#5F5344","#6F614E");for(const q of[-.3,-.12,.06,.24])box(M,T*q-.14,T*q+.14,1,1.08,-B*.42,B*.42,"#9A8A6E");for(const q of[-.3,-.12,.06])for(const s of[1,-1]){M.tube([T*q,1.15,s*B*.3],[T*q-.5,.15,s*(B*.5+2.1)],.06,"#9A8A6E",I(),4)}man(M,-T*.36,.95,0)}
 else{const hc=e===1?"#3A3F43":e===2?"#41474B":e===3?"#4B555C":"#66727A",dk=e===1?"#8A7C66":e===4?"#8E989D":"#6D6A62",hs=e===1?"#8B7A62":e===2?"#9A9C97":e===3?"#B3B9BB":"#BFC5C8",d=T*.085+.3;hull(M,T,B,[[-.15,.9],[d*.3,.97],[d,1],[d+.45,1.02,1,e===4?"#8A959B":"#54504A"]],hc,dk);
  const w=B*.27,D=d+.2;if(e===4){lean(M,[-T*.2,T*.2,-w,w,D],[-T*.14,T*.13,-w*.8,w*.8,D+2.4],hs);lean(M,[-T*.178,T*.174,-w*.93,w*.93,D+1.15],[-T*.158,T*.15,-w*.87,w*.87,D+1.95],"#3C4A55");bar(M,[-T*.02,D+2.4,0],[-T*.02,D+4.2,0],.14,"#7D888E")}
  else{box(M,-T*.2,T*.17,D,D+2.1,-w,w,hs);const g=I();for(const q of[-.13,-.05,.03,.11])for(const s of[1,-1])box(M,T*q-.25,T*q+.25,D+1.05,D+1.5,s*w-.03,s*w+.03,"#3A454D",g);if(e===1)box(M,T*.05,T*.16,D+2.1,D+3.3,-w*.8,w*.8,hs);else box(M,-T*.02,T*.15,D+2.1,D+4.4,-w*.85,w*.85,hs);
   const a=e===1?[T*.05,T*.16,D+2.55,D+3.05,.84]:[-T*.02,T*.15,D+3.1,D+3.9,.89];box(M,a[0]-.04,a[1]+.05,a[2],a[3],-w*a[4],w*a[4],"#39454E");if(e===1)cyl(M,"y",-T*.06,0,D+2.1,D+6.2,T*.036,"#45423D",{n:10,cap:"#1F2325"});else if(e===2)cyl(M,"y",-T*.11,0,D+2.1,D+4.6,T*.05,"#6E6250",{n:10,cap:"#1F2325"});else for(const s of[1,-1])box(M,-T*.14,-T*.09,D+2.1,D+4,s*w*.6-.35,s*w*.6+.35,"#5A646B");
   M.tube([e===1?T*.2:T*.06,D+(e===1?0:4.4),0],[e===1?T*.2:T*.06,D+(e===1?7:8),0],.09,"#7D7868",I(),4)}
  box(M,-T*.33,-T*.29,D,D+.9,-.5,.5,"#454C51");for(const s of[1,-1])for(let i=0;i<4;i++)box(M,-T*.3+i*T*.17-.35,-T*.3+i*T*.17+.35,.15,d*.9,s*B*.5-.16,s*B*.5+.16,"#2B3034")}
 ALL=0;PX=px;const so=boat(T,B),c=Math.cos(rot),s=Math.sin(rot),W=([a,b])=>[x+a*c+b*s,z-a*s+b*c],O=[...so,...so.slice().reverse().map(([a,b])=>[a,-b])].map(W),hh=e?3:1;// its shadow on the water
 for(const[q,r]of[[0,0],[-.42*hh*.5,-.5*hh*.5],[-.42*hh,-.5*hh]])for(let i=0;i<O.length/2-1;i++){const n=O.length,p=j=>[O[j][0]+q,.03,O[j][1]+r];Q(G,p(i),p(i+1),p(n-2-i),p(n-1-i),UP,rgb("#5A6F7D"),250)}N.stamp(M,x,0,z,rot)}
// ================= cranes =================
// body slides along the dock; dock.js hangs the rope and hook from y = top
function crane(l,k){const M=new Mesh(),e=l.era,y=l.yq,t=l.top,C=ER[e].crane,C2=shadeOf(C),px=PX;ALL=0;Y=y;l0=e;n0=40*k+9;const lw=Math.max(.16,Math.min(.34,px*1.3)),clear=l.D+4;
 if(e===0){// sheerlegs: two spars over the dock, lashed at the top, on greased timber sleds
  const a=legAt(l),need=(clear-y)/(t-y),f=a-l.hw,hb=Math.max(.7,(clear-y-(t-y)*f/a)/(1-f/a));for(const s of[1,-1]){const c=s*a;box(M,-3.6,3.6,y,y+.45,c-.5,c+.5,"#6F604C");if(hb>1.6){for(const q of[-1.5,1.5])for(const r of[-.35,.35])bar(M,[q,y+.45,c+r],[q*.5,y+hb,c+r],.28,"#7B6A53",I());for(let v=1;v<hb/2.2;v++)box(M,-1.45,1.45,y+v*2.1,y+v*2.1+.22,c-.45,c+.45,"#857259")}box(M,-.9,.9,y+hb-.35,y+hb,c-.5,c+.5,"#857259");
    cyl3(M,[0,y+hb,c],[s>0?-.22:.22,t+1.3,-s*.35],.34,.2,C);for(const q of[-3.3,3.3])bar(M,[q,y+.45,c],[0,t+.2,0],.07,"#8B7F69",I())}
  const v=lerp(y+hb,t,.72),w=a*(1-.72);if(v>clear)bar(M,[0,v,-w],[0,v,w],.3,C2);box(M,-.45,.45,t-.1,t+.55,-.4,.4,"#9A8C70");box(M,-.3,.3,t-.7,t-.1,-.28,.28,"#4D4539");
  // the windlass that hauls the tackle
  cyl(M,"z",2.4,y+1,-a-.5,-a+.5,.34,"#8B7A62",{n:8});for(const s of[-.5,.42])box(M,2.2,2.6,y+.45,y+1.1,-a+s,-a+s+.1,"#6F604C");bar(M,[2.4,y+1.2,-a+.3],[0,t-.2,-.3],.07,"#8B7F69");return{body:M,trolley:null,top:t}}
 if(e===1||(e===2&&k<2)){// a revolving crane on a tall base behind the dock, its jib reaching over the middle
  const s=e===1,c=-towAt(l),w=1.15,yb=Math.max(clear+.4,lerp(y,t,.42)),n=Math.round((yb-y)/(big1(l)?4.5:3));
  for(const q of[-1,1]){box(M,-2.9,2.9,y+.15,y+1.05,c+q*w-.35,c+q*w+.35,"#41484D");const id=I();for(const r of[-2.2,-1,1,2.2])cyl(M,"z",r,y+.38,c+q*w-.1,c+q*w+.4,.38,"#2D3236",{n:8,id})}
  lattice(M,[0,y+1,c],[0,yb,c],[w,2],[w*.9,1.35],n,C,lw);box(M,-1.9,1.9,yb,yb+.5,c-1.7,c+1.7,C2);cyl(M,"y",0,c,yb+.5,yb+1.1,1.35,"#454C51",{n:12});const f=yb+1.1;
  box(M,-1.5,1.5,f,f+.3,c-4.1,c+1.9,C2);if(s){box(M,-1.3,1.3,f+.3,f+2.6,c-1.3,c+.9,"#6E6A61",I(),"#5C6265");fr(M,-.9,.9,f+1.3,f+2.1,c+.94,"#3A444B",I());rt(M,1.33,c-.9,c+.4,f+1.3,f+2.1,"#3A444B",I(),1);cyl(M,"y",0,c-2.6,f+.3,f+3.1,.85,"#4C5054",{n:12});cyl(M,"y",0,c-2.6,f+3.1,f+4.9,.24,"#3C4043",{n:8});box(M,-1.4,1.4,f+.3,f+1.2,c-4.1,c-3.5,"#3F4549")}
  else{box(M,-1.5,1.5,f+.3,f+3,c-3.4,c+.6,C,I(),C2);const g=I();fr(M,-1.3,1.3,f+1.5,f+2.4,c+.64,"#3D4A53",g);for(const q of[-2.7,-1.5,-.3])rt(M,1.53,c+q,c+q+.8,f+1.5,f+2.3,"#3D4A53",g,1);box(M,-1.5,1.5,f+.3,f+2.2,c-4.3,c-3.4,"#4B5257")}
  // jib, mast and ropes
  const J=[0,t+.3,0],A=[0,f+.5,c+1.5],L=Math.hypot(J[1]-A[1],J[2]-A[2]);lattice(M,A,[0,lerp(A[1],J[1],.5),lerp(A[2],J[2],.5)],[.25,.9],[.62,.75],Math.max(3,Math.round(L/2/1.9)),C,lw*.9);lattice(M,[0,lerp(A[1],J[1],.5),lerp(A[2],J[2],.5)],J,[.62,.75],[.22,.35],Math.max(3,Math.round(L/2/1.9)),C,lw*.9);
  const H=Math.min(t+1,f+Math.max(5,(t-f)*.34)),m=[0,H,c-.9];for(const q of[-1,1]){bar(M,[q*.9,f+.4,c+.6],m,.2,C2);bar(M,[q*.9,f+.4,c-3.4],m,.2,C2);bar(M,[q*.25,m[1],m[2]],[q*.2,J[1],J[2]],.06,"#40474C")}cyl(M,"x",t+.35,0,-.32,.32,.42,"#3B4247",{n:8});return{body:M,trolley:null,top:t}}
 if(e===2){// hammerhead: the fitting-out crane, its trolley running out over the ship
  const c=-towAt(l),w=1.2,n=Math.round((t-y)/(big1(l)?5.5:3.6)),b=t+.7,d=cl((t-y)*.07,1.5,3.4),out=l.hw*.92,back=c-Math.min(9,l.hw*.55+3);
  for(const q of[-1,1]){box(M,-3.1,3.1,y+.15,y+1.15,c+q*w-.38,c+q*w+.38,"#41484D");const id=I();for(const r of[-2.4,-1.1,1.1,2.4])cyl(M,"z",r,y+.4,c+q*w-.1,c+q*w+.45,.4,"#2D3236",{n:8,id})}
  lattice(M,[0,y+1.1,c],[0,t-1,c],[w,2.3],[w*.85,1.3],n,C,lw*1.1);box(M,-1.6,1.6,t-1,t-.4,c-1.5,c+1.5,C2);cyl(M,"y",0,c,t-.4,b,1.3,"#454C51",{n:12});
  lattice(M,[0,b+d/2,back],[0,b+d/2,out],[d/2,1],[d*.28,.8],Math.max(8,Math.round((out-back)/2.6)),C,lw*1.1);box(M,-1.5,1.5,b+.1,b+d+1.3,back,back+3,"#7C7766",I(),C2);box(M,-1.1,1.1,b-.9,b+.1,back+.2,back+1.8,"#4B5257");const m=[0,b+d+Math.max(3,d*1.3),c];for(const q of[-.8,.8]){bar(M,[q,b+d,c-1],m,.22,C2);bar(M,[q,b+d,c+1],m,.22,C2)}bar(M,m,[0,b+d,out*.7],.12,C2);bar(M,m,[0,b+d+1.3,back+1.5],.12,C2);
  const tr=new Mesh();box(tr,-1,1,t-.1,t+.6,-1.1,1.1,"#4B5257");box(tr,-.6,.6,t-.45,t-.1,-.5,.5,"#383F44");return{body:M,trolley:tr,top:t-.4}}
 // ---- portals: the big striped goliath, and the lighter robot gantry after it ----
 const a=legAt(l),sp=2*a,big=sp>34,n3=e===4,gd=n3?cl(sp*.045,1,2.6):cl(sp*.07,1.5,4.6),gw=cl(sp*.03,.9,2),b=t+.25,q=big?gw*1.25:0,bs=cl((t-y)*.13,2.6,5.2),end=cl(bs+1.2,3.8,6.2),th=cl(sp*.02,.5,.62),ov=cl(l.pitch/2-a-.15,.7,1.6);
 for(const s of[1,-1]){const c=s*a,w=th;// end trucks
  box(M,-end,end,y+.45,y+1.35,c-.62,c+.62,n3?"#8B969C":"#565F66");if(!n3){const u=I(),n=Math.round(end*2/.9);for(let i=0;i<n;i+=2)P4(M,[-end+i*end*2/n,y+.5,c+.65],[-end+(i+1)*end*2/n,y+.5,c+.65],[-end+(i+1)*end*2/n+.35,y+1.3,c+.65],[-end+i*end*2/n+.35,y+1.3,c+.65],"#B7A06A",u,FZ)}const id=I();for(const r of[-.86,-.62,.62,.86])box(M,r*end-.36,r*end+.36,y+.04,y+.5,c-.3,c+.45,"#2C3236",id);
  const hid=I(),top1=b+.1,g=q+gw*.5;if(n3){for(const r of[-1,1])lean(M,[r*bs-.4,r*bs+.4,c-w,c+w,y+1.35],[r*g*.9-.5,r*g*.9+.5,c-w,c+w,top1],C,r<0?hid:I());box(M,-.5*bs-.2,.5*bs+.2,lerp(y,t,.5),lerp(y,t,.5)+.5,c-w*.7,c+w*.7,"#7D888F")}
  else if(s<0){lean(M,[-bs*.62,bs*.62,c-w,c+w,y+1.35],[-g-.2,g+.2,c-w,c+w,top1],C,hid);for(const v of[.33,.66])fr(M,-lerp(bs*.62,g,v)+.1,lerp(bs*.62,g,v)-.1,lerp(y,t,v),lerp(y,t,v)+.3,c+w+.03,C2,I())}
  else{for(const r of[-1,1])lean(M,[r*bs-.45,r*bs+.45,c-w*.85,c+w*.85,y+1.35],[r*g*.6-.45,r*g*.6+.45,c-w*.85,c+w*.85,top1],C,r<0?hid:I());const v=lerp(y,t,.42),u=lerp(bs,g*.6,.42);box(M,-u,u,v,v+.55,c-w*.5,c+w*.5,C2)}}
 // girders
 for(const s of big?[-1,1]:[0]){const c=s*q;box(M,c-gw/2-.1,c+gw/2+.1,b,b+gd,-a-ov,a+ov,C,I(),n3?"#C6CBCD":C);if(!n3)for(let v=-a+1.5,u=I();v<a;v+=cl(sp/9,2.4,6))rt(M,c+gw/2+.13,v,v+Math.max(.14,px*.9),b+.15,b+gd-.15,C2,u,1)}
 const top2=b+gd;if(big)for(const s of[-1,1])box(M,-q,q,b+gd*.25,b+gd*.75,s*(a+ov-.55)-.5,s*(a+ov-.55)+.5,C2);
 // walkway rail on top, machine house and cab
 if(!n3){const r=I(),x=q+gw/2;bar(M,[x,top2+1,-a-ov+.1],[x,top2+1,a+ov-.1],.08,"#B9B091",r);for(let v=-a-ov+.1;v<a+ov;v+=cl(sp/8,2.2,6))bar(M,[x,top2,v],[x,top2+1,v],.08,"#B9B091",r);box(M,-q-.9,q+.9,top2,top2+2,-a-ov+.3,-a+2,"#8F979B",I(),"#7F878C");const cy0=b-2.5;if(cy0>clear)box(M,gw*.5+q+.1,gw*.5+q+1.7,cy0,b-.1,-a+1.2,-a+3,"#A9AFB1",I()),rt(M,gw*.5+q+1.73,-a+1.4,-a+2.8,cy0+.9,b-.5,"#3E4B55",I(),1),fr(M,gw*.5+q+.25,gw*.5+q+1.55,cy0+.9,b-.5,-a+3.03,"#3E4B55",I());
  // access ladder up the rigid leg
  const g2=I();bar(M,[bs*.62+.35,y+1.4,-a+.3],[q+gw*.5+.5,b,-a+.3],.16,"#7C848A",g2)}
 else{for(const s of[-1,1])box(M,-.5,.5,top2,top2+.7,s*a-.5,s*a+.5,"#5D6971");fr(M,-gw*.5-q,gw*.5+q,b+gd*.35,b+gd*.6,a+ov+.04,"#4C5A64",I());rt(M,q+gw/2+.13,-a,a,b+gd*.4,b+gd*.52,"#5D6971",I(),1)}
 // trolley, drawn about its own middle
 const tr=new Mesh(),w=q+gw/2+.35;if(n3){box(tr,-w,w,b-.55,b+.05,-1.3,1.3,"#6B777E");for(const s of[-1,1]){bar(tr,[s*.7,b-.5,s*.5],[s*1.5,b-2.1,s*1],.34,"#C6CBCD");if(b-3.4>clear)bar(tr,[s*1.5,b-2.1,s*1],[s*.9,b-3.3,s*.7],.24,"#7D888F")}}
 else{box(tr,-w,w,top2+.1,top2+1.2,-1.7,1.7,"#616A70");box(tr,-w*.6,w*.6,top2+1.2,top2+2.1,-1.1,.7,"#7B8388");box(tr,-Math.min(.8,w),Math.min(.8,w),b-.6,b-.02,-1.1,1.1,"#4A5257")}
 return{body:M,trolley:tr,top:t-.4}}
const big1=l=>l.L>180;
// a round spar at any slant
const cyl3=(M,a,b,r0,r1,c)=>M.tube(a,b,r0,c,I(),6,r1);
// ================= what drives along the front quay. It turns round, so it has all its sides =================
function truck(l){const M=new Mesh(),e=l.era,px=PX;ALL=1;n0=150;l0=e;PX=.1;const wh=(x,r,w=.75,c="#2C3135",t=.14)=>{for(const s of[1,-1])cyl(M,"z",x,r,s>0?w-t:-w,s>0?w:-w+t,r,c,{n:10,cap:"#5F656A"})};
 if(e===0){// horse and timber cart
  const h="#6B5544",m="#4A3B30",id=I();box(M,-3.6,-.1,.95,1.12,-.8,.8,WD[0]);for(const s of[1,-1])box(M,-3.6,-.1,1.12,1.5,s*.8-.05,s*.8+.05,WD[1]);wh(-2.9,.68,1,"#6A5B48",.1);wh(-.8,.55,1,"#6A5B48",.1);for(const s of[1,-1])M.tube([-.1,1,s*.42],[2.5,1.15,s*.42],.06,WD[1],I(),4);for(const z of[-.45,0,.45])cyl(M,"x",1.34,z,-4.1,.1,.2,WD[2],{n:6,cap:"#B39F80"});
  box(M,.75,2.35,1,1.68,-.32,.32,h,id);lean(M,[2.15,2.55,-.2,.2,1.3],[2.6,2.95,-.16,.16,2.15],h,id);box(M,2.65,3.3,1.9,2.2,-.15,.15,h,id);for(const[x,s]of[[.9,.2],[.9,-.2],[2.15,.2],[2.15,-.2]])box(M,x-.1,x+.1,0,1.05,s-.09,s+.09,m,id+1);box(M,.6,.76,.7,1.5,-.06,.06,m);box(M,1.9,2.2,1.05,1.78,-.37,.37,"#5B4A39");ALL=0;CREW=ER[0].crew;Kit.man(M,-.45,1.12,0,"#5A5348")}
 else if(e===1){// yard engine with a flat wagon
  const b="#474D50";box(M,.4,6.2,.75,1.05,-1.15,1.15,"#3A3F42");for(const x of[1.3,2.9,4.6])wh(x,.52,.85);cyl(M,"x",1.85,0,2.3,5.9,.62,b,{n:12,cap:"#33383B"});box(M,2.5,4.9,1.1,2.35,-1.05,1.05,"#535A5D");cyl(M,"y",5.4,0,2.35,3.5,.2,"#33383B",{n:8});cyl(M,"y",3.7,0,2.35,2.85,.28,"#6D6552",{n:8});box(M,.5,2.2,1.05,2,-1.1,1.1,b);for(const[x,z]of[[.6,1.03],[2.1,1.03],[.6,-1.03],[2.1,-1.03]])box(M,x-.06,x+.06,2,2.95,z-.06,z+.06,b);box(M,.3,2.4,2.95,3.08,-1.2,1.2,"#3A3F42");box(M,-6.4,-.4,.8,1.02,-1.15,1.15,"#6B5D4C");for(const x of[-5.4,-1.4])wh(x,.45,.85);box(M,-.4,.4,.85,.95,-.1,.1,"#2C3135");for(let j=0;j<4;j++)box(M,-6+j*.12,-.9+j*.1,1.02+j*.16,1.16+j*.16,-1,1,j%2?RUST[1]:STEEL[1])}
 else if(e===2){// army-pattern truck with plates
  const c="#6C7163";box(M,-3.6,2.9,.7,.9,-.5,.5,"#373D3F");for(const x of[-2.7,-1.6,2.1])wh(x,.48,1.1,"#2C3135",.3);box(M,1.45,3.1,.9,1.65,-.62,.62,c);box(M,.2,1.45,.9,1.7,-1,1,c);box(M,.2,1.4,1.7,2.4,-.95,.95,"#5F6458");box(M,1.3,1.44,1.75,2.25,-.8,.8,"#3A444B");for(const s of[1,-1]){box(M,1.5,2.75,.95,1.1,s*.82-.25,s*.82+.25,c);box(M,.45,1.2,1.75,2.2,s*.96-.02,s*.96+.02,"#3A444B")}box(M,-3.7,0,1.05,1.25,-1.15,1.15,"#6D6451");box(M,-.1,.02,1.25,1.95,-1.15,1.15,"#5F6458");for(let j=0;j<3;j++)box(M,-3.5+j*.1,-.3-j*.1,1.25+j*.15,1.38+j*.15,-1,1,j%2?STEEL[0]:RUST[0])}
 else if(e===3){// flatbed with pipe and a crate
  const c="#8E979C";box(M,-4,3.9,.65,.9,-.5,.5,"#373D41");for(const x of[-3,-1.8,2.9])wh(x,.5,1.2,"#2A2F33",.34);box(M,2,4,.75,2.85,-1.2,1.2,c);box(M,3.85,4.04,1.6,2.45,-1.05,1.05,"#36434C");for(const s of[1,-1])box(M,2.7,3.6,1.65,2.4,s*1.21-.02,s*1.21+.02,"#36434C");box(M,-4.1,1.8,1,1.2,-1.24,1.24,"#5E666B");box(M,1.66,1.8,1.2,2.2,-1.2,1.2,"#747C81");for(let j=0;j<2;j++)for(let i=0;i<4-j;i++)cyl(M,"x",1.45+j*.44,-.8+i*.5+j*.25,-3.9,-.3,.24,STEEL[(i+j)%3],{n:8,cap:"#33393E"});box(M,-.05,1.4,1.2,2.3,-.85,.85,"#85765F")}
 else{// low self-driving carrier with a module on it
  const id=I();for(let i=0;i<6;i++)for(const s of[1,-1])box(M,-3.5+i*1.3-.38,-3.5+i*1.3+.38,0,.75,s*.95-.2,s*.95+.2,"#2C3236",id);box(M,-4,4,.75,1.15,-1.25,1.25,"#A7AFB3");for(const s of[1,-1])box(M,-3.9,3.9,.88,1,s*1.26-.02,s*1.26+.02,"#5D6971");for(const s of[1,-1])box(M,s*3.7-.2,s*3.7+.2,1.15,1.5,-.9,.9,"#4C5A64");box(M,-2.6,2.5,1.2,2.9,-1.05,1.05,"#8D979C");for(const q of[-1.7,-.4,.9])for(const s of[1,-1])box(M,q,q+.7,1.5,2.5,s*1.06-.02,s*1.06+.02,"#68747B")}
 ALL=0;PX=px;return M}
return{ground,crane,truck}})();
