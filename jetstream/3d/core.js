// ---------- the shared 3D system ----------
// A model is plain data: named sections, each with its own mesh, a build stage and a direction it arrives from.
// Models never touch the screen themselves. G3 puts them in a live view, builds them up piece by piece, or takes a still picture.
// x runs forward (nose or bow), y up, z to the right (starboard), all in meters. Planes stand on y = 0. Ships float with the water at y = 0.
const G3=(()=>{
const {Mesh,lerp,cl}=Kit,defs=[],made=new Map();
class Model{
 // pitch: degrees the nose is up as it stands, turned about pivot [x, y]. For planes that sit on a tail wheel
 constructor(P,o={}){this.P=P;this.pitch=0;this.pivot=[0,0];this.o=o;this.lite=!!o.lite;this.parts=[];this.spots=[];this.sea=P.seg==="ship"||!!P.sea;this.nuk=P.seg==="ship"&&/nuke|ok650/.test((P.eng||{}).id||"");this.note=""}
 // a section. st: build stage it goes on in. from: how far away it starts, in meters, before it slides into place.
 // opt.at: where its own origin sits. opt.spin: "x", "y" or "z" for things that turn, with opt.rps turns a second. opt.tilt: degrees it leans about the fore and aft line, top to the right. opt.bare: never shown in primer
 part(id,name,st=0,from=[0,0,0],opt={}){const p={id,name,st,from,m:new Mesh(),at:[0,0,0],...opt};this.parts.push(p);return p.m}
 // a place where something can be fitted or looked at
 spot(id,name,kind,at,tall=6,o={}){this.spots.push({id,name,kind,at,tall,...o})}
 turn(x,y){const a=this.pitch*Math.PI/180,c=Math.cos(a),s=Math.sin(a),[px,py]=this.pivot;x-=px;y-=py;return[px+x*c-y*s,py+x*s+y*c]}
 done(){if(this.arms)this.arms.seal();const b=[1e9,-1e9,1e9,-1e9,1e9,-1e9],E=DIRS.map(()=>[-1e9,null]);let n=0;for(const q of this.parts){const p=q.m.p,[X,Y,Z]=q.at,tc=Math.cos((q.tilt||0)*Math.PI/180),ts=Math.sin((q.tilt||0)*Math.PI/180);n+=p.length/9;for(let i=0;i<p.length;i+=3){let x=p[i]+X,y=p[i+1]*tc-p[i+2]*ts+Y,z=p[i+1]*ts+p[i+2]*tc+Z;if(this.pitch){const q=this.turn(x,y);x=q[0];y=q[1]}if(x<b[0])b[0]=x;if(x>b[1])b[1]=x;if(y<b[2])b[2]=y;if(y>b[3])b[3]=y;if(z<b[4])b[4]=z;if(z>b[5])b[5]=z;if(i%3===0)for(let k=0;k<DIRS.length;k++){const d=DIRS[k],v=x*d[0]+y*d[1]+z*d[2];if(v>E[k][0])E[k]=[v,[x,y,z]]}}}
  this.box={x0:b[0],x1:b[1],y0:b[2],y1:b[3],z0:b[4],z1:b[5]};this.L=b[1]-b[0];this.H=b[3]-b[2];this.W=b[5]-b[4];this.tris=n;this.pts=E.map(e=>e[1]).filter(Boolean);this.home=[(b[0]+b[1])/2,(b[2]+b[3])/2,(b[4]+b[5])/2];this.stages=Math.max(0,...this.parts.map(p=>p.st))+1;this.keel=b[2];if(this.sea){let k=0;for(const q of this.parts)if(q.st<1){const p=q.m.p;for(let i=0;i<p.length;i+=3)if(Math.abs(p[i]+q.at[0]-this.home[0])<this.L*.2&&p[i+1]+q.at[1]<k)k=p[i+1]+q.at[1]}this.keel=k||b[2]}return this}}
const DIRS=[];for(const x of[-1,0,1])for(const y of[-1,0,1])for(const z of[-1,0,1])if(x||y||z){const l=Math.hypot(x,y,z);DIRS.push([x/l,y/l,z/l])}
// a nuclear ship burns nothing, so it has no smokestack. Any section a type made as a funnel becomes a low reactor house with vents. M.nuk tells a type the same thing early
function noStacks(M){for(const p of M.parts){if(p.st!==2||!/^(isl_)?funnels?|^exhaust$/.test(p.id)||/reactor/i.test(p.name))continue;const q=p.m.p,b=[1e9,-1e9,1e9,-1e9,1e9,-1e9];for(let i=0;i<q.length;i+=3)for(let k=0;k<3;k++){const v=q[i+k];if(v<b[2*k])b[2*k]=v;if(v>b[2*k+1])b[2*k+1]=v}if(b[1]<b[0])continue;
  const C=p.m.c,n=C.length/9;let col="#8B969F",best=0;const S=new Map();for(let i=0;i<C.length;i+=9){const k=[C[i],C[i+1],C[i+2]].join();S.set(k,(S.get(k)||0)+1)}for(const[k,v]of S){const a=k.split(",").map(Number);if(v>best&&a[0]+a[1]+a[2]>.9){best=v;col="#"+a.map(x=>Math.round(x*255).toString(16).padStart(2,"0")).join("")}}
  const m=new Mesh(),cx=(b[0]+b[1])/2,cz=(b[4]+b[5])/2,hx=Math.max(1,(b[1]-b[0])*.42),hz=Math.max(.8,(b[5]-b[4])*.42),y=b[2],H=b[3]-y,h=Math.min(2.6,H*.36),D="#2A3138";
  m.box(cx-hx,cx+hx,y,y+h,cz-hz,cz+hz,col,I());m.box(cx-hx*.6,cx+hx*.6,y+h,y+h*1.28,cz-hz*.6,cz+hz*.6,col,I());
  for(const g of[1,-1]){const z=cz+g*(hz+.03);for(let i=0;i<3;i++){const t=y+h*(.3+.2*i);m.quad([cx-hx*.7,t,z],[cx+hx*.7,t,z],[cx+hx*.7,t+h*.1,z],[cx-hx*.7,t+h*.1,z],D,I(),[0,0,g])}}
  p.m=m;p.name="Reactor house"}}
// types: {id, n, on(P), build(M,P,o)}. The newest one that says yes wins
const add=(id,make)=>{defs.unshift({id,make,t:null})};
const get=d=>d.t||(d.t={...d.make({Kit,Mesh,I,...lib()}),id:d.id});
const lib=()=>({Air:typeof Air!=="undefined"?Air:null,Sea:typeof Sea!=="undefined"?Sea:null,Arms,FTR,FIT,weapon:(id,loaded=true,raise)=>FIT.weapon(id,loaded,raise).m||FIT.weapon(id,loaded,raise)});
const typeOf=P=>{for(const d of defs){const t=get(d);if(t.on(P))return t}return null};
let n0=0;const I=()=>n0=n0%229+1;
const keyOf=(P,o)=>{const{id,name,hist,from,to,maker,...k}=P;return JSON.stringify([P.hist?name:"",k,o.lite?1:0,o.livery||0,...(o.pads?[1]:[]),...(o.open?["open"]:[]),...(/^(loco|railcar|shipeng)$/.test(P.seg)?[id]:[])])};
function build(P,o={}){const t=typeOf(P);if(!t)return null;const k=t.id+keyOf(P,o);let m=made.get(k);if(m){made.delete(k);made.set(k,m);return m}n0=0;FTR.t.reset();m=new Model(P,o);m.type=t.id;t.build(m,P,o);if(m.nuk)noStacks(m);m.parts=m.parts.filter(p=>p.m.p.length);m.done();made.set(k,m);while(made.size>24)made.delete(made.keys().next().value);return m}
// ---------- in a live view ----------
const ease=t=>t*t*(3-2*t);
function put(V,m,o={}){const G=new THREE.Group(),T=new THREE.Group(),pc=o.primer||(m.sea?"#8A6A5E":"#8F9A7C"),pr=V.primer(pc),list=m.parts.map(p=>{const g=new THREE.Group(),x=V.mesh(p.m);g.position.set(...p.at);g.rotation.x=(p.tilt||0)*Math.PI/180;const w=new THREE.Group();w.add(x);g.add(w);T.add(g);if(o.shadow!==false)V.cast(x);return{p,g,x,w,fr:o.from?o.from(p):p.from}});G.add(T);if(m.pitch){const[x,y]=m.turn(0,0);T.position.set(x,y,0);T.rotation.z=m.pitch*Math.PI/180}
 // order within a stage is the order the sections were made
 const by={};list.forEach(q=>(by[q.p.st]=by[q.p.st]||[]).push(q));let spin=0,turn=0;
 // how far along the build is: s whole stages done, f of the next one. paint 0 to 1
 let mov=null;const set=(s,f=1,paint=1)=>{mov=null;pr.uniforms.pk.value=1-paint;for(const st in by){const A=by[st],n=A.length,d=+st<s?1:+st>s?0:f;A.forEach((q,i)=>{const t=cl(d*(n+.6)-i,0,1)/1,k=ease(Math.min(1,t/.9));q.g.visible=t>0;if(t>0&&t<1)mov={q,k,t};q.g.position.set(...[0,1,2].map(j=>q.p.at[j]+q.fr[j]*(1-k)));q.x.material=paint<1&&!q.p.bare?pr:V.plain})}};
 const tick=dt=>{if(!(spin||turn>.01))return;turn+=((spin?1:0)-turn)*Math.min(1,dt*1.5);for(const q of list)if(q.p.spin)q.w.rotation[q.p.spin]-=dt*turn*(q.p.rps||2)*Math.PI*2};
 V.scene.add(G);return{G,m,list,set,tick,spin:on=>{spin=on},get busy(){return spin||turn>.01},get moving(){return mov},part:id=>list.find(q=>q.p.id===id),drop:()=>{V.drop(G);pr.dispose()}}}
// everything that stands still, as one mesh: quicker to draw
function flat(m,s=9,f=1){const M=new Mesh();for(const p of m.parts){if(p.st>s)continue;const[X,Y,Z]=p.at,a=p.m,tc=Math.cos((p.tilt||0)*Math.PI/180),ts=Math.sin((p.tilt||0)*Math.PI/180);for(let i=0;i<a.p.length;i+=3){let x=a.p[i]+X,y=a.p[i+1]*tc-a.p[i+2]*ts+Y;if(m.pitch)[x,y]=m.turn(x,y);M.p.push(x,y,a.p[i+1]*ts+a.p[i+2]*tc+Z)}for(const k of["n","c","i"]){const b=a[k],o=M[k];if(k==="n"&&ts)for(let i=0;i<b.length;i+=3)o.push(b[i],b[i+1]*tc-b[i+2]*ts,b[i+1]*ts+b[i+2]*tc);else for(let i=0;i<b.length;i++)o.push(b[i])}}return M}
// ---------- still pictures ----------
const ANG={angle:[.78,.42],side:[Math.PI/2,.05],top:[Math.PI/2,1.5],front:[.02,.1],back:[2.4,.4],bow:[.3,.2],low:[.7,.12]};
// also look for the outermost points along each of these views, so nothing long and thin gets cut off at the edge
for(const k in ANG){const[a,e]=ANG[k],s=Math.sin(a),c=Math.cos(a),E=Math.sin(e),C=Math.cos(e);for(const g of[1,-1])DIRS.push([s*g,0,-c*g],[-c*E*g,C*g,-s*E*g])}
let ST=null;
function studio(){if(ST)return ST;const o={stage:document.createElement("div"),range:[-700,900],dist:300,home:()=>ST.home,points:()=>ST.pts};ST={home:[0,0,0],pts:[[1,0,0]]};const V=ST.V=Kit.viewer(o);V.addSet({ground:{sx:1,sz:1,kind:"floor",y:-50}});V.sets[0].G.visible=false;return ST}
// draws one now. o: {w, h, view, tall: meters the picture is high, stage, f, paint, livery, lite}. Gives a canvas
function still(P,o={}){const m=build(P,{lite:o.lite,livery:o.livery,...(o.open?{open:o.open}:{})});if(!m)return null;return stillOf(m,o)}
function stillOf(m,o={}){const S=studio(),[az,el]=Array.isArray(o.view)?o.view:ANG[o.view||"angle"],w=Math.round(o.w||256),h=Math.round(o.h||128);S.home=m.home;S.pts=m.pts;const x=put(S.V,m,{shadow:false});if(o.stage!=null)x.set(o.stage,o.f==null?1:o.f,o.paint==null?1:o.paint);else if(o.paint!=null)x.set(99,1,o.paint);
 const d=S.V.shot(w,h,az,el,o.tall,o.at),c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").putImageData(d,0,0);x.drop();return c}
// pictures for lists and floors: asked for by key, drawn one at a time when the game is idle, then reused
const pics=new Map(),wait=new Map();let busy=0,px=0;const PXMAX=24e6;
function pic(P,o={},ready){const t=typeOf(P);if(!t)return null;const p=structuredClone(P),q={...o};return later(t.id+keyOf(P,o)+JSON.stringify([o.w,o.h,o.view,o.tall,o.stage,o.f,o.paint]),()=>still(p,q),ready)}
// the same for anything that can draw itself: fn gives a canvas. Returns the picture, or null until it is ready (then ready() is called)
function later(k,fn,ready){const c=pics.get(k);if(c){pics.delete(k);pics.set(k,c);return c}if(c===null)return null;let q=wait.get(k);if(!q)wait.set(k,q={fn,cb:new Set()});if(ready)q.cb.add(ready);if(!busy){busy=1;soon(work)}return null}
// a still of something built straight into a view, like the destroyers and fighters: make(V) gives {G, pts, home}
function snap(make,o={}){const S=studio(),[az,el]=Array.isArray(o.view)?o.view:ANG[o.view||"angle"],x=make(S.V),w=Math.round(o.w||256),h=Math.round(o.h||128);try{
 // leave out the dry dock's wooden blocks, and frame the picture on what is really there
 const E=DIRS.map(()=>[-1e9,null]),v=new THREE.Vector3(),b=[1e9,-1e9,1e9,-1e9,1e9,-1e9];x.G.updateMatrixWorld(true);x.G.traverse(m=>{const g=m.geometry,d=g&&g.attributes.pid;if(!d)return;if(d.count&&d.array.every(i=>i===50||i===51)){m.visible=false;return}for(let q=m;q;q=q.parent)if(!q.visible)return;const p=g.attributes.position;for(let i=0;i<p.count;i+=2){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);const a=[v.x,v.y,v.z];for(let k=0;k<3;k++){if(a[k]<b[2*k])b[2*k]=a[k];if(a[k]>b[2*k+1])b[2*k+1]=a[k]}for(let k=0;k<DIRS.length;k++){const w=a[0]*DIRS[k][0]+a[1]*DIRS[k][1]+a[2]*DIRS[k][2];if(w>E[k][0])E[k]=[w,a]}}});
 S.pts=E.map(e=>e[1]).filter(Boolean);S.home=[0,1,2].map(k=>(b[2*k]+b[2*k+1])/2);const d=S.V.shot(w,h,az,el,o.tall,o.at),c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").putImageData(d,0,0);return c}finally{S.V.drop(x.G)}}
const soon=f=>typeof requestIdleCallback==="function"?requestIdleCallback(f,{timeout:400}):setTimeout(f,24);
function work(){const e=wait.entries().next().value;if(!e){busy=0;return}const[k,q]=e;wait.delete(k);let c=null;try{c=q.fn()}catch(x){console.error(x)}pics.set(k,c);if(c){px+=c.width*c.height;while(px>PXMAX&&pics.size>8){const k0=pics.keys().next().value,o=pics.get(k0);if(o)px-=o.width*o.height;pics.delete(k0)}for(const f of q.cb)try{f(c)}catch(x){console.error(x)}}soon(work)}
return{add,build,put,flat,still,stillOf,pic,later,snap,typeOf,Model,I,ANG,defs,get,clear:()=>{made.clear();pics.clear();px=0}}})();
