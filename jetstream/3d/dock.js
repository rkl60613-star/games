// ---------- the shipyard in 3D: one scene per build line, seen from an angle ----------
// Each line has five places side by side, far to near: 0 keel, 1 hull, 2 outfitting, 3 paint and trials in a flooded dock, 4 the pier on open water.
// x runs fore and aft with the bow to the right, y is up with the water at 0, z runs from the back of the yard (workshops) to the front (harbor).
// YK (yardkit.js) draws the ground, docks, sheds, piles and cranes. Yard puts the ships in and moves things.
const Yard=(()=>{
const {Mesh,lerp,cl}=Kit,TAU=Math.PI*2,ERA=y=>y<1860?0:y<1915?1:y<1960?2:y<2015?3:4;
// how big a ship is where it matters: under water, at the deck and overall
function size(m){if(m.dk)return m.dk;let B=0,W=0,T=0,D=0;for(const q of m.parts){const p=q.m.p,[X,Y,Z]=q.at;for(let i=0;i<p.length;i+=3){const y=p[i+1]+Y,z=Math.abs(p[i+2]+Z);if(z>W)W=z;if(q.st<2){if(y<1&&z>B)B=z;if(y>D)D=y}if(q.st===0&&-y>T)T=-y}}
 const b=m.box;for(const q of m.parts){const p=q.m.p,c=q.bb=[1e9,-1e9,1e9,-1e9,1e9,-1e9];for(let i=0;i<p.length;i+=3)for(let k=0;k<3;k++){const v=p[i+k]+q.at[k];if(v<c[2*k])c[2*k]=v;if(v>c[2*k+1])c[2*k+1]=v}}
 return m.dk={L:b.x1-b.x0,cx:(b.x0+b.x1)/2,B:2*(B||W),W:2*W,T:Math.max(.6,T),D,H:b.y1}}
// turns a ship made before the shared system (one big mesh plus fittings) into one that can be built up: hull blocks, then deckhouse blocks, then every gun and mast by itself
function slice(G,name){const M=new G3.Model({seg:"ship",name},{});G.updateMatrixWorld(true);const v=new THREE.Vector3(),n3=new THREE.Matrix3(),kids=G.children.filter(c=>c.visible),read=(o,fn)=>o.traverse(m=>{for(let q=m;q&&q!==G;q=q.parent)if(!q.visible)return;const g=m.geometry,a=g&&g.attributes;if(!a||!a.pid||!a.col)return;n3.getNormalMatrix(m.matrixWorld);const c=a.position.count,P=[],N=[];for(let i=0;i<c;i++){v.fromBufferAttribute(a.position,i).applyMatrix4(m.matrixWorld);P.push(v.x,v.y,v.z);v.fromBufferAttribute(a.normal,i).applyMatrix3(n3).normalize();N.push(v.x,v.y,v.z)}
   for(let t=0;t<c;t+=3){if(a.pid.array[t]===50||a.pid.array[t]===51)continue;fn(P,N,a.col.array,a.pid.array,t)}}),add=(D,P,N,C,I,t)=>{for(let i=t*3;i<t*3+9;i++){D.p.push(P[i]);D.n.push(N[i]);D.c.push(C[i])}D.i.push(I[t],I[t+1],I[t+2])};
 let x0=1e9,x1=-1e9,y0=1e9;read(kids[0],(P,N,C,I,t)=>{for(let i=t*3;i<t*3+9;i+=3){x0=Math.min(x0,P[i]);x1=Math.max(x1,P[i]);y0=Math.min(y0,P[i+1])}});const L=x1-x0;
 let top=-1e9;read(kids[0],(P,N,C,I,t)=>{top=Math.max(top,P[t*3+1])});const yb=Math.min(.3,(y0+top)/2),up=L*.12,bot={},side={},hs={};
 bot[0]=M.part("b","Bottom",0,[0,up,0]);side[0]=M.part("h","Hull",1,[0,up,0]);side[1]=M.part("h2","Decks",1,[0,up,0]);hs[0]=M.part("u","Deckhouses",2,[0,up,0]);
 read(kids[0],(P,N,C,I,t)=>add((P[t*3+1]+P[t*3+4]+P[t*3+7])/3<yb?bot[0]:side[0],P,N,C,I,t));if(kids[1])read(kids[1],(P,N,C,I,t)=>add(side[1],P,N,C,I,t));if(kids[2])read(kids[2],(P,N,C,I,t)=>add(hs[0],P,N,C,I,t));
 // the rest: each fitting is its own lift, and a group spread along the ship goes on a stretch at a time
 const F=[];kids.slice(3).forEach((o,j)=>{const T=[];let a=1e9,b=-1e9;read(o,(P,N,C,I,t)=>{const D=new Mesh();add(D,P,N,C,I,t);const x=(D.p[0]+D.p[3]+D.p[6])/3;T.push([x,D]);a=Math.min(a,x);b=Math.max(b,x)});if(!T.length)return;const k=Math.round(cl((b-a)/(L*.16),1,6)),S=[...Array(k)].map(()=>new Mesh());for(const[x,D]of T){const s=S[Math.min(k-1,Math.floor((x-a)/Math.max(.01,b-a)*k))];for(const q of["p","n","c","i"])for(const z of D[q])s[q].push(z)}S.forEach((s,i)=>s.p.length&&F.push([a+(b-a)*(i+.5)/k,s,j+"_"+i]))});
 F.sort((a,b)=>b[1].p.length-a[1].p.length);F.forEach(([x,s,id])=>{const m=M.part("f"+id,"Fitting",2,[0,up,0],{bare:1});Object.assign(m,s)});M.parts=M.parts.filter(p=>p.m.p.length);return M.done()}
// where everything goes, in meters, for the biggest ship on the line
function layout(D,era,up={},lev=0){const{L,B,W,T,H}=D,gap=Math.max(3.2,B*.2),hw=B/2+gap,y0=-(T+1.4),yq=lev||Math.max(1.5,B*.045+.9),road=Math.max(7,B*.34),pitch=Math.max(2*hw+road,W+5),x0=-L/2-Math.max(5,L*.045),x1=L/2+Math.max(5,L*.045),z=[0,1,2,3].map(k=>k*pitch),zf=z[3]+hw+road*.75,pier=zf+W/2+Math.max(2,B*.12),back=hw+road*.8,shed=Math.max(14,pitch*.5);
 return{era,up,L,B,W,T,H,D:D.D,hw,y0,yq,x0,x1,z,pitch,road,zf,pier,zBack:z[0]-back,shed,zTop:z[0]-back-shed,zEnd:pier+W/2+Math.max(7,B*.55),xL:x0-Math.max(12,L*.11),xR:x1+Math.max(16,L*.13)}}
let AZ=1.2,EL=.64,R_,U_;
// look from another side: az turns, el tilts
function aim(az=1.2,el=.64){AZ=az;EL=el;const S=Math.sin(az),C=Math.cos(az),E=Math.sin(el),K=Math.cos(el);R_=[S,0,-C];U_=[-C*E,K,-S*E]}aim();
// the picture that shows the whole line: its middle, its size in meters, and height over width
function view(l){const vk=AZ+"|"+EL;if(l.vw&&l.vk===vk)return l.vw;l.vk=vk;let a=1e9,b=-1e9,c=1e9,d=-1e9;const P=[];for(const x of[l.xL,l.xR])for(const z of[l.zTop,l.zEnd])P.push([x,l.yq,z]);P.push([l.x0*.8,l.top+1,l.z[0]],[0,l.top*.92,l.z[0]],[l.L*.2,l.H*.9+l.yq,l.z[0]],[-l.L/2,Math.min(l.H,l.D*2),l.z[0]]);for(const p of P){const r=p[0]*R_[0]+p[2]*R_[2],u=p[0]*U_[0]+p[1]*U_[1]+p[2]*U_[2];a=Math.min(a,r);b=Math.max(b,r);c=Math.min(c,u);d=Math.max(d,u)}
 // cut the empty corners: the yard may run off the picture a little at both ends
 const w=(b-a)*.93,h=(d-c)*.965,r=(a+b)/2,u=(c+d)/2,y=l.yq,s=(u-y*U_[1]);const det=R_[0]*U_[2]-R_[2]*U_[0],x=(r*U_[2]-R_[2]*s)/det,z=(R_[0]*s-r*U_[0])/det;return l.vw={w,h,at:[x,y,z],r:h/w}}
let V=null,V0=null,now=-1;const LN=new Map();
function open(){if(V0)return V=V0;const o={stage:document.createElement("div"),range:[-1600,1600],dist:800,cell:3,home:()=>[0,0,0],points:()=>[[1,0,0]]};V=V0=Kit.viewer(o);V.addSet({ground:{sx:1,sz:1,kind:"floor",y:-500}});V.sets[0].G.visible=false;return V}
const shade=new Map();
// shadow on one level of the yard: inside = a test on q.x and q.z for where that level is
function shadeOn(y,test){const k=y.toFixed(2)+test;let m=shade.get(k);if(!m){if(shade.size>40)shade.clear();shade.set(k,m=V.shadowM(y,`!(${test})`))}return m}
const n1=v=>{const s=(+v).toFixed(2);return s.includes(".")?s:s+"."};
// builds the ground, docks and cranes of a line
function raise(id,lay,O={}){V=O.V||open();const G=new THREE.Group(),l=lay,of=O.at||[0,0,0];l.top=Math.max(l.H+5,l.D+l.L*.1+6);const A={id,l,G,V,slots:[null,null,null,null,null],cr:[],t:0};G.position.set(...of);
 const pit=l.z.map(z=>[l.x0,l.x1,z-l.hw,z+l.hw]),land=[l.x0-3,l.xR,l.zTop,l.zf];
 A.sh={land:V.shadowR(l.yq,land,pit,of),sea:V.shadowR(.02,[l.xL,l.xR,l.zTop,l.zEnd],[land],of),pit:pit.map((p,k)=>V.shadowR(k===3?.02:l.y0,p,[],of))};
 const put=(M,sh,P=G)=>{const x=V.mesh(M.geo2?M.geo2():M);if(M.geo2)x.geometry.userData.keep=0;P.add(x);for(const s of sh)V.castWith(x,s);return x};
 scenery(A,YK.ground(l).map(([M,s])=>[M,s?[A.sh.land]:[]]),O.was&&YK.ground(O.was),put);
 // water: the harbor in front and along the gates, and the flooded dock
 const wm=O.wm||V.ground({kind:"water",cell:Math.max(.8,l.L/170),y:0}),wq=(x0,x1,z0,z1)=>{const m=new Mesh();m.quad([x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1],"#ffffff",250,[0,1,0]);const x=V.mesh(m,wm);G.add(x)};if(O.front!==false)wq(l.xL,l.xR,l.zf,l.zEnd);wq(l.xL,l.x0-3,l.zTop,l.zf);wq(l.x0,l.x1,l.z[3]-l.hw,l.z[3]+l.hw);
 for(let k=0;k<3;k++){const c=YK.crane(l,k),g=new THREE.Group(),b=put(c.body,[A.sh.land],g),q={...c,g,x:l.x1,z:0,y:c.top,tx:null};if(c.trolley){q.tr=new THREE.Group();put(c.trolley,[],q.tr);g.add(q.tr)}const cb=new Mesh();cb.box(-.16,.16,-1,0,-.16,.16,"#2A2F33",200);q.cab=V.mesh(cb);const hk=new Mesh();hk.box(-.7,.7,-1,.2,-.7,.7,"#3A4046",201);q.hook=V.mesh(hk);g.add(q.cab,q.hook);g.position.set(q.x,0,l.z[k]);G.add(g);A.cr.push(q)}
 if(YK.truck){const t=new THREE.Group();put(YK.truck(l),[A.sh.land],t);A.truck=t;G.add(t)}
 V.scene.add(G);return A}
// puts the scenery in. was = the scenery before an upgrade: then everything that is new goes in a group of its own (A.rise), so it can come up out of the ground
function scenery(A,list,was,put){if(!was){for(const[M,s]of list)put(M,s);return}const old=new Set(),key=(p,t)=>{let h=0;for(let i=t*3;i<t*3+9;i++)h=(h*31.7+Math.round(p[i]*50))%9007199254740;return h};for(const q of was){const p=(q.m||q[0]).p;for(let t=0;t<p.length/3;t+=3)old.add(key(p,t))}
 A.rise=new THREE.Group();let top=0;const B=[1e9,-1e9,1e9,-1e9];for(const[M,s]of list){const a=new Mesh(),b=new Mesh();for(let t=0;t<M.i.length;t+=3){const n=!old.has(key(M.p,t)),D=n?b:a;for(let i=t*3;i<t*3+9;i++){D.p.push(M.p[i]);D.n.push(M.n[i]);D.c.push(M.c[i])}D.i.push(M.i[t],M.i[t+1],M.i[t+2]);if(n)for(let j=0;j<3;j++){top=Math.max(top,M.p[(t+j)*3+1]);B[0]=Math.min(B[0],M.p[(t+j)*3]);B[1]=Math.max(B[1],M.p[(t+j)*3]);B[2]=Math.min(B[2],M.p[(t+j)*3+2]);B[3]=Math.max(B[3],M.p[(t+j)*3+2])}}if(a.p.length)put(a,s);if(b.p.length)put(b,s,A.rise)}A.riseTop=top;A.riseBox=B;A.G.add(A.rise)}
const SPAN=.86;
function drop(A){V=A.V;A.slots.forEach((s,k)=>s&&unseat(A,k));V.drop(A.G)}
function unseat(A,k){const o=A.slots[k];if(!o)return;o.h.drop();if(o.sd)A.V.drop(o.sd);o.mk.use--;o.mk.t=performance.now();A.slots[k]=null;tidy()}
// the cut-up stages of each design are kept while they stand somewhere, and the last ones used for a while after
const STG=new Set();
function tidy(){if(STG.size<70)return;const Q=[...STG].filter(q=>!q.use).sort((a,b)=>a.t-b.t);while(STG.size>50&&Q.length){const q=Q.shift();STG.delete(q);for(const p of q.parts)p.m.geo().dispose();delete q.own[q.nk]}}
function take(m,k){const q=stageOf(m,k);if(!STG.has(q)){share(q);STG.add(q);q.own=m.yd;q.nk=k;q.use=0}q.use++;q.t=performance.now();return q}
// what one dock needs of a ship: everything from the finished stages as one piece, and the stage in hand cut into blocks that the crane can lift
const bake=(D,p)=>{const q=p.m,[X,Y,Z]=p.at,a=(p.tilt||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);for(let i=0;i<q.p.length;i+=3){D.p.push(q.p[i]+X,q.p[i+1]*c-q.p[i+2]*s+Y,q.p[i+1]*s+q.p[i+2]*c+Z);D.n.push(q.n[i],q.n[i+1]*c-q.n[i+2]*s,q.n[i+1]*s+q.n[i+2]*c)}for(const v of q.c)D.c.push(v);for(const v of q.i)D.i.push(v)};
const put3=(D,v,id)=>{for(let k=1;k<v.length-1;k++)for(const q of[v[0],v[k],v[k+1]]){D.p.push(q[0],q[1],q[2]);D.n.push(q[3],q[4],q[5]);D.c.push(q[6],q[7],q[8]);D.i.push(id)}};
const cut=(v,x,g)=>{const o=[];for(let j=0;j<v.length;j++){const a=v[j],b=v[(j+1)%v.length],da=g*(a[0]-x),db=g*(b[0]-x);if(da>=0)o.push(a);if(da>=0!==db>=0){const k=da/(da-db);o.push(a.map((q,i)=>q+(b[i]-q)*k))}}return o};
function stageOf(m,k){const C=m.yd||(m.yd={});if(C[k])return C[k];const done=[new Mesh(),new Mesh()],parts=[],L=m.box.x1-m.box.x0,x0=m.box.x0;for(const p of m.parts)if(p.st<k)bake(done[p.bare?1:0],p);done.forEach((D,i)=>{if(D.p.length)parts.push({id:"done"+i,name:"",st:0,from:[0,0,0],at:[0,0,0],bare:i===1,m:D})});
 for(const p of m.parts){if(p.st!==k)continue;const D=new Mesh();bake(D,p);let a=1e9,b=-1e9;for(let i=0;i<D.p.length;i+=3){a=Math.min(a,D.p[i]);b=Math.max(b,D.p[i])}const w=b-a,n=w>L*(k<2?.16:.4)?Math.round(cl(w/cl(L*(k<2?.085:.16),12,34),2,12)):1,add=(M,j)=>parts.push({...p,id:p.id+"_"+j,spin:0,tilt:0,at:[0,0,0],m:M});if(n===1){add(D,0);continue}
  const S=[...Array(n)].map(()=>new Mesh()),d=w/n,at=x=>cl(Math.floor((x-a)/d),0,n-1);for(let t=0;t<D.i.length;t+=3){const v=[0,1,2].map(j=>[...D.p.slice((t+j)*3,(t+j)*3+3),...D.n.slice((t+j)*3,(t+j)*3+3),...D.c.slice((t+j)*3,(t+j)*3+3)]),lo=at(Math.min(v[0][0],v[1][0],v[2][0])+1e-4),hi=at(Math.max(v[0][0],v[1][0],v[2][0])-1e-4);if(hi<=lo){put3(S[lo],v,D.i[t]);continue}for(let j=lo;j<=hi;j++){let q=v;if(j>lo)q=cut(q,a+j*d,1);if(j<hi&&q.length>2)q=cut(q,a+(j+1)*d,-1);if(q.length>2)put3(S[j],q,D.i[t])}}
  // from the middle of the ship out to both ends
  [...S.keys()].sort((x,y)=>Math.abs(x-(n-1)*.48)-Math.abs(y-(n-1)*.48)).forEach(j=>S[j].p.length&&add(S[j],j))}
 for(const p of parts){const q=p.m.p,c=p.bb=[1e9,-1e9,1e9,-1e9,1e9,-1e9];for(let i=0;i<q.length;i+=3)for(let j=0;j<3;j++){const v=q[i+j];if(v<c[2*j])c[2*j]=v;if(v>c[2*j+1])c[2*j+1]=v}}
 return C[k]=Object.assign(Object.create(Object.getPrototypeOf(m)),m,{parts,yd:null,dk:null,hk:null,row:undefined})}
// sister ships in the same yard share one copy of their shapes on the graphics card
const share=m=>{for(const p of m.parts)if(!p.m.one){const g=p.m.geo2();p.m.one=1;p.m.geo=()=>g;p.m.p=p.m.n=p.m.c=p.m.i=null}};
// the room a line needs: enough for the biggest ship on it
function room(ms){const big={L:20,B:3,W:4,T:1,D:2,H:5};let any=false;for(const m of ms)if(m){any=true;const d=size(m);for(const k in big)big[k]=Math.max(big[k],d[k])}return any?big:Object.assign(big,{L:110,B:14,W:14,T:4.5,D:6,H:22})}
// a ship in one of the five places. s: {m: model, key, st: stage, f: how far along}
function seat(A,k,s){V=A.V;const o=A.slots[k],l=A.l;if(o&&(!s||o.key!==s.key))unseat(A,k);if(!s)return;let q=A.slots[k];
 if(!q){const m=s.m,d=size(m),mk=take(m,Math.min(k,3));const lift=p=>{const b=p.bb,h=b?b[3]-b[2]:4,top=b?b[3]:0;return[0,Math.max(4,Math.min(l.L*.1+4,A.cr[Math.min(k,2)].top-3-top)),0]},h=G3.put(V,mk,{shadow:false,from:lift});const sh=k===4?[A.sh.sea]:[A.sh.land,A.sh.pit[k]];h.list.forEach(p=>sh.forEach(t=>V.castWith(p.x,t)));h.G.position.set(-d.cx,0,k===4?l.pier:l.z[k]);A.G.add(h.G);q=A.slots[k]={key:s.key,h,m,mk,f:-1}}
 const f=s.f;if(q.f!==f){q.f=f;if(k===0)q.h.set(0,f,0);else if(k===1)q.h.set(1,f,0);else if(k===2)q.h.set(2,f,0);else if(k===3)q.h.set(9,1,cl(f*1.35,0,1));else q.h.set(9,1,1)}}
const ez=(a,b,d,k)=>a+(b-a)*(1-Math.exp(-d*k));
// moves the cranes toward the piece they are working on. dt in seconds; 0 puts them straight there
function cranes(A,dt){let busy=false;A.cr.forEach((c,k)=>{const s=A.slots[k],mv=s&&s.h.moving,l=A.l;let X=l.x1-2,Y=c.top-2,Z=0;if(mv){const b=mv.q.p.bb||[0,0,0,0,0,0],o=mv.q.fr,t=1-mv.k,d=size(s.m);X=(b[0]+b[1])/2-d.cx+o[0]*t;Z=(b[4]+b[5])/2+o[2]*t;Y=b[3]+o[1]*t}else if(s&&s.f>0){X=c.x;Y=c.top-2}
  X=cl(X,l.x0+2,l.x1+4);Y=Math.min(Y,c.top-1.5);Z=c.trolley?cl(Z,-l.hw*.8,l.hw*.8):0;const q=dt?v=>v:null;if(!dt||c.tx==null){c.x=X;c.y=Y;c.z=Z;c.tx=X}else{c.x=ez(c.x,X,dt,2.2);c.y=ez(c.y,Y,dt,5);c.z=ez(c.z,Z,dt,3)}if(Math.abs(c.x-X)+Math.abs(c.y-Y)+Math.abs(c.z-Z)>.15)busy=true;
  c.g.position.x=c.x;if(c.tr)c.tr.position.z=c.z;const z=c.z+(c.trolley?0:0);c.cab.position.set(0,c.top,z);c.cab.scale.y=Math.max(.5,c.top-c.y-.6);c.hook.position.set(0,c.y+.9,z)});return busy}
// cranes and the truck on the quay. Tells whether a crane is still on its way
function move(A,dt,t){const busy=cranes(A,dt);if(A.truck){const l=A.l,T=(t/26+.3)%2,u=T<1?T:2-T;A.truck.position.set(lerp(l.x0+6,l.xR-8,u),l.yq,l.zf-l.road*.36);A.truck.rotation.y=T<1?0:Math.PI}return busy}
// draws a line. id: which line, o: {era, slots: [{m,key,f}|null x5]}, w and h in pixels, dt seconds since last time. Gives the canvas and a way to place labels
function draw(id,o,w,h,dt=0,t=0){open();const big=room(o.slots.concat(o.also||[]).map(s=>s&&s.m));
 if(o.az!=null)aim(o.az,o.el);else if(AZ!==1.2||EL!==.64)aim();const key=o.era+"|"+JSON.stringify(o.up||0)+Object.values(big).map(v=>v.toFixed(1)).join();let A=LN.get(id);if(A&&A.key!==key){drop(A);LN.delete(id);A=null}if(!A){A=raise(id,layout(big,o.era,o.up));A.key=key;LN.set(id,A);while(LN.size>6){const[k0,a0]=LN.entries().next().value;if(k0===id)break;drop(a0);LN.delete(k0)}}else{LN.delete(id);LN.set(id,A)}
 for(const[k,a]of LN)a.G.visible=k===id;o.slots.forEach((s,k)=>seat(A,k,s));const busy=move(A,dt,t);open();
 const q=view(A.l),tall=Math.max(q.h,q.w*h/w),pic=V.draw(w,h,AZ,EL,tall,q.at),k=h/tall,at=(x,y,z)=>{const d=[x-q.at[0],y-q.at[1],z-q.at[2]];return[w/2+(d[0]*R_[0]+d[2]*R_[2])*k,h/2-(d[0]*U_[0]+d[1]*U_[1]+d[2]*U_[2])*k]};return{pic,at,l:A.l,busy,A}}
// how tall the picture of a line should be next to its width
function ratio(D,era){const l=layout(D,era);l.top=Math.max(l.H+5,l.D+l.L*.1+6);return view(l).r}
return{t:{stageOf,share,take,unseat,scenery,shadeOn,n1,ez,bake,cut,put3,ERA},raise,drop,seat,move,draw,ratio,room,open,size,slice,layout,view,ERA,forget:id=>{const A=LN.get(id);if(A){drop(A);LN.delete(id)}},lines:LN,clear:()=>{LN.forEach(drop);LN.clear()}}})();
