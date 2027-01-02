// PROPELLER AIRLINERS: every airliner with a propeller, from the first mail planes to the ATR and the big turboprops.
// Real ones are described below at their true size, then the finished model is scaled to the length the game gives it.
// Player designs are described the same way by gen(), from their year, size, engines and layout.
// In a description: s = meters back from the nose, y = meters above the middle of the cabin, z = meters out to the side. gy = how high the middle of the cabin stands.
G3.add("propliners",({Kit,Air,I,FTR})=>{
const{Mesh,lerp,cl,curve,foil}=Kit,{K,two,RAD,TAU,rod,drum,mix}=Air,SEG=/^(regional|narrow|xlr|wide|jumbo)$/;
// ---------- body ----------
// stations [s, half width, top, bottom, n]. Measured along the square root of s so that noses come out round. lin: a pointed front instead
function mk(sec,g,lin){const q=sec.map(([s,w,t,b,n=2])=>[s,w,t+g,b+g,n]),s0=q[0][0],u=lin?s=>s:s=>Math.sqrt(Math.max(0,s-s0)),f={};["w","t","b","n"].forEach((k,i)=>{const c=curve(q.map(r=>[u(r[0]),r[i+1]]));f[k]=s=>c(u(s))});const F=Air.at({at:s=>({s,w:f.w(s),t:f.t(s),b:f.b(s),n:f.n(s)})});F.s0=s0;F.s1=q[q.length-1][0];F.keys=q.map(r=>r[0]);return F}
const cuts=(F,a,b,lite)=>{const o=[],L=F.s1-F.s0,st=L/(lite?20:78);let s=a;if(a<=F.s0+1e-6){const e=Math.min(b,F.s0+L*.1),n=lite?5:11;for(let i=0;i<n;i++)o.push(F.s0+(e-F.s0)*(i/n)**2);s=e}const n=Math.max(1,Math.ceil((b-s)/st));for(let i=0;i<=n;i++)o.push(lerp(s,b,i/n));return o.map(F.at)};
// ridged metal skin (Junkers, Ford): fine lines running back along the body
const ridged=(c,N)=>{const d=mix(c,"#3B434A",.15);return a=>Math.round((a+Math.PI/2)/TAU*N-.5)%2?c:d};
function tube(m,X,F,a,b,C,o={}){const N=o.corr&&!o.lite?64:o.lite?16:36;FTR.t.skin(m,X,cuts(F,a,b,o.lite),o.corr&&!o.lite?ridged(C,N):C,{N,nose:a<=F.s0+1e-6,z:F.z||0,id:o.id})}
// a round or oval window laid on the side
const port=(m,X,F,s,y,rw,rh,g,id,lite)=>{const n=lite?6:12,q=t=>{const a=s+rw*Math.cos(t),e=y+rh*Math.sin(t);return[X(a),e,F.z+g*(F.half(a,e)+.035)]},c=[X(s),y,F.z+g*(F.half(s,y)+.035)];for(let i=0;i<n;i++)m.tri(c,q(i/n*TAU),q((i+1)/n*TAU),K.glass,id,[0,0,g])};
// ---------- wings ----------
// points [z, front edge s, chord, thickness share, y]
const W=(p,g)=>p.map(([z,le,c,t,y])=>({z,le,te:le+c,t:c*t,y:y+g}));
// ribs under fabric, or ridged metal: split the wing into strips and shade every other one
function strips(S,w){const o=[],at=z=>{for(let i=1;i<S.length;i++)if(z<=S[i].z){const a=S[i-1],b=S[i],k=(z-a.z)/Math.max(1e-6,b.z-a.z);return{z,le:lerp(a.le,b.le,k),te:lerp(a.te,b.te,k),t:lerp(a.t,b.t,k),y:lerp(a.y,b.y,k)}}return S[S.length-1]},z1=S[S.length-1].z;for(let i=0;i*w<z1;i++)o.push(at(i*w));o.push(S[S.length-1]);for(const q of S)if(!o.some(r=>Math.abs(r.z-q.z)<1e-4))o.push(q);return o.sort((a,b)=>a.z-b.z)}
function shade(m,from,ax,w,k=.87){const p=m.p,c=m.c;for(let i=from;i<p.length;i+=9){const v=Math.abs((p[i+ax]+p[i+3+ax]+p[i+6+ax])/3);if(Math.floor(v/w+1e-4)%2)for(let j=0;j<9;j++)c[i+j]*=k}}
// a fin or an end plate from its outline [[y, front, back], ...], smoothed
function fin(m,X,pts,g,C,o={}){const L=curve(pts.map(p=>[p[0],p[1]])),T=curve(pts.map(p=>[p[0],p[2]])),a=pts[0][0],b=pts[pts.length-1][0],n=o.lite?7:16,S=[];for(let i=0;i<=n;i++){let k=i/n;k=o.both?(1-Math.cos(k*Math.PI))/2:Math.sin(k*Math.PI/2);const y=lerp(a,b,k),l=L(y),t=T(y);S.push({z:y+g,le:l,te:t,t:Math.min((t-l)*(o.tr||.1),o.tm||9)})}
 return Air.wing(m,X,S,{...C,w:o.c||C.a},{fin:1,y0:a+g,x:o.x||0,ail:o.rud===0?0:[o.rud||.62,lerp(a,b,o.r0===undefined?.08:o.r0)+g,lerp(a,b,.93)+g],slat:o.boot&&!o.lite?[.055,lerp(a,b,.35)+g,lerp(a,b,.97)+g]:0,lite:o.lite})}
// an egg-shaped end plate fin: middle y, half height, front and back at its widest
const egg=(y,h,a,b,top=1)=>{const o=[];for(let i=0;i<=8;i++){const t=-Math.PI/2+i/8*Math.PI,k=Math.pow(Math.max(.002,Math.cos(t)),.75),m=lerp(a,b,.55);o.push([y+h*Math.sin(t)*(t>0?top:1),m-(m-a)*k,m+(b-m)*k])}return o};
// ---------- flying boat hulls ----------
// T top, W half width, seg: [{a,b,c:[[s,chine y]],k:[[s,keel y]]}], r: chine half width as a share of W
function hull(m,X,H,g,c,cb,lite,part){const T=curve(H.T),Wd=curve(H.W),E=H.E||2.4,R=curve(H.r),seg=H.seg.map(q=>({...q,C:curve(q.c),Q:curve(q.k)})),sg=s=>seg.find(q=>s<=q.b+1e-6)||seg[seg.length-1],sec=(s,q=sg(s))=>{const t=T(s)+g,w=Wd(s),c=q.C(s)+g,k=q.Q(s)+g;return{t,w,c,k,wc:w*R(s),m:lerp(c,t,H.mid||.6)}};
 const half=(s,y)=>{const q=sec(s);return y<q.m?lerp(q.wc,q.w,Math.sin(cl((y-q.c)/(q.m-q.c),0,1)*Math.PI/2)):q.w*Math.pow(Math.max(0,1-Math.pow(cl((y-q.m)/(q.t-q.m),0,1),E)),1/E)},roof=(s,z)=>{const q=sec(s);return q.m+(q.t-q.m)*Math.pow(Math.max(0,1-Math.pow(cl(Math.abs(z)/q.w,0,1),E)),1/E)};
 const at=s=>{const q=sec(s);return{s,w:q.w,t:q.t,b:2*q.m-q.t,n:E}},F={at,half,roof,z:0,top:s=>sec(s).t,bot:s=>sec(s).k,w:s=>sec(s).w,mid:s=>sec(s).m,s0:H.T[0][0],s1:H.T[H.T.length-1][0]};
 const A=lite?4:8,B=lite?5:12,hoop=(s,q0)=>{const q=sec(s,q0),h=[];for(let j=0;j<=A;j++){const t=j/A;h.push([lerp(q.wc,q.w,Math.sin(t*Math.PI/2)),lerp(q.c,q.m,t)])}for(let j=1;j<=B;j++){const a=j/B*Math.PI/2;h.push([q.w*Math.pow(Math.max(0,Math.cos(a)),2/E),q.m+(q.t-q.m)*Math.pow(Math.sin(a),2/E)])}return[...h.map(([w,y])=>[X(s),y,-w]),...h.slice(0,-1).reverse().map(([w,y])=>[X(s),y,w])]};
 const L=F.s1-F.s0,st=L/(lite?22:80);
 for(const[M,a,b]of part){const id=I(),ib=I();for(const q of seg){const s0=Math.max(a,q.a),s1=Math.min(b,q.b);if(s1-s0<.01)continue;const S=[];if(s0<=F.s0+.01){const e=Math.min(s1,F.s0+L*.1);for(let i=0;i<(lite?4:9);i++)S.push(F.s0+(e-F.s0)*(i/(lite?4:9))**2);S.push(e)}else S.push(s0);const z=S[S.length-1],n=Math.max(1,Math.ceil((s1-z)/st));for(let i=1;i<=n;i++)S.push(lerp(z,s1,i/n));
   M.grid(S.map(s=>hoop(s,q)),i=>[X(S[i]),sec(S[i],q).m,0],()=>c,id);for(const gg of[1,-1])M.grid(S.map(s=>{const p=sec(s,q);return[0,.33,.66,1].map(t=>[X(s),lerp(p.k,p.c,Math.pow(t,1.2)),gg*p.wc*t])}),i=>[X(S[i]),sec(S[i],q).m,0],()=>cb,ib)}
  for(let i=0;i<seg.length-1;i++){const s=seg[i].b;if(s<a||s>b)continue;const p=sec(s,seg[i]),q=sec(s,seg[i+1]);for(const gg of[1,-1]){M.quad([X(s),p.k,0],[X(s),p.c,gg*p.wc],[X(s),q.c,gg*q.wc],[X(s),q.k,0],K.dark,ib,[-1,0,0])}}
  if(a<=F.s0+.01){const h=hoop(F.s0),q=sec(F.s0),o=[X(F.s0)+.01,q.m,0];for(let j=0;j<h.length-1;j++)M.tri(o,h[j],h[j+1],c,id,[1,0,0]);for(const gg of[1,-1])M.tri([X(F.s0),q.k,0],[X(F.s0),q.c,gg*q.wc],[X(F.s0)+.01,q.m,0],c,id,[1,0,0])}
  if(b>=F.s1-.01){const h=hoop(F.s1),q=sec(F.s1),o=[X(F.s1)-.01,q.m,0];for(let j=0;j<h.length-1;j++)M.tri(o,h[j],h[j+1],c,id,[-1,0,0])}}
 return F}
// ---------- cockpits ----------
// an open cockpit: a dark hole in the roof with a padded rim and a small windscreen
function pit(m,X,F,s,l,w,lite,z=0){const n=lite?8:16,q=(t,k=1,d=.03)=>{const a=s+l/2*k*Math.cos(t),b=w*k*Math.sin(t);return[X(a),F.roof(a,z+b)+d,z+b]},i1=I(),i2=I();for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU;m.tri([X(s),F.roof(s,z)+.03,z],q(a),q(b),K.black,i1,[0,1,0]);rod(m,q(a,1.05,.05),q(b,1.05,.05),.045,"#5A4A3C",i2,lite?4:6)}
 const sw=s-l/2-.03,y=F.roof(sw,z)+.02,h=.34,i3=I();m.quad([X(sw),y,z-w*.8],[X(sw),y,z+w*.8],[X(sw+.16),y+h,z+w*.62],[X(sw+.16),y+h,z-w*.62],K.glass,i3,[1,1,0]);two(g=>m.quad([X(sw),y,z+g*w*.8],[X(sw+.34),F.roof(sw+.34,z+w*.9)+.02,z+g*w*.97],[X(sw+.3),F.roof(sw+.34,z+w*.9)+h*.7,z+g*w*.85],[X(sw+.16),y+h,z+g*w*.62],K.glass,i3,[0,0,g]))}
// ---------- engines ----------
// a plain radial for the small pictures, where real cylinders would cost too much
function lowRad(E){const m=new Mesh(),R=E.D/2,n=Math.min(9,E.cyl);drum(m,-.15,-.85,R*.42,R*.45,K.steelD,{n:8});for(let i=0;i<n;i++){const t=i/n*TAU+Math.PI/2;rod(m,[-.45,R*.4*Math.sin(t),R*.4*Math.cos(t)],[-.45,R*Math.sin(t),R*Math.cos(t)],R*.15,i%2?"#5E676E":"#727B82",I(),4)}return m}
// a thin painted line along the side that stays on the skin where the body narrows
function band(m,X,F,a,b,y0,y1,c,lite){const n=Math.max(2,Math.ceil((b-a)/(lite?2.2:.55))),id=I(),h=(y1-y0)/2,mid=s=>{const t=F.top(s),q=F.bot(s);return cl((y0+y1)/2,lerp(q,t,.3),lerp(q,t,.72))},p=(s,d,f)=>{const y=mid(s)+d*h;return[X(s),y,F.z+f*(F.half(s,y)+.022)]};two(f=>{for(let i=0;i<n;i++){const u=lerp(a,b,i/n),v=lerp(a,b,(i+1)/n);m.quad(p(u,-1,f),p(v,-1,f),p(v,1,f),p(u,1,f),c,id,[0,0,f])}})}
// a patch on the side of the body that bends with it, so that it never sinks into a small round cabin
function lay(m,X,F,s0,s1,y0,y1,c,g,id,d,lite){const n=Math.max(1,Math.ceil((y1-y0)/Math.sqrt(Math.max(.25,F.w((s0+s1)/2))*(lite?.24:.1)))),k=Math.max(1,Math.ceil((s1-s0)/1.2)),q=(s,y)=>[X(s),y,F.z+g*(F.half(s,y)+d)];for(let j=0;j<k;j++)for(let i=0;i<n;i++){const a=lerp(s0,s1,j/k),b=lerp(s0,s1,(j+1)/k),e=lerp(y0,y1,i/n),f=lerp(y0,y1,(i+1)/n);m.quad(q(a,e),q(b,e),q(b,f),q(a,f),c,id,[0,0,g])}}
function door(m,X,F,s,y0,y1,w,sides,c){const t=.055;for(const g of sides){const i1=I(),i2=I();lay(m,X,F,s-w/2,s+w/2,y0,y1,c,g,i1,.028);for(const[a,b,d,e]of[[s-w/2,s-w/2+t,y0,y1],[s+w/2-t,s+w/2,y0,y1],[s-w/2,s+w/2,y1-t,y1],[s-w/2,s+w/2,y0,y0+t]])lay(m,X,F,a,b,d,e,K.line,g,i2,.04);if(w>.6)lay(m,X,F,s-.13,s+.13,y1-.6,y1-.3,K.glass,g,I(),.045)}}
// flight deck glass that follows the skin closely. Same numbers as Air.glass, but each pane bends with the body
function panes(m,X,F,q,lite){const{s0,s1,n=2,wrap=.5}=q,A=(q.a||70)*RAD,id=I(),N=lite?2:4,d=.035,fr=.055,P=(u,v,g)=>{const s=lerp(s0,s1,v)+(s1-s0)*wrap*u,k=F.at(s),y=(k.t+k.b)/2,h=(k.t-k.b)/2,e=2/k.n,a=Math.PI/2-A*u,S=Math.sin(a),C=Math.cos(a);return[X(s)+d*.7,y+(h+d)*Math.sign(S)*Math.abs(S)**e,F.z+g*(k.w+d)*Math.abs(C)**e]};
 two(g=>{for(let i=0;i<n;i++)for(let j=0;j<N;j++)for(let k=0;k<N;k++){const U=t=>(i+lerp(fr,1-fr,t/N))/n;m.quad(P(U(j),k/N,g),P(U(j+1),k/N,g),P(U(j+1),(k+1)/N,g),P(U(j),(k+1)/N,g),!lite&&i===0&&j===1&&k>1?K.glint:K.glass,id,[1,.6,g*.5])}})}
const ring=(part,id,nm,from)=>part("cover"+id,nm+" ring",2,from);
// ---------- putting one together ----------
// a pusher engine: s is where its propeller turns, the pod runs forward from there
function pusher(x,id,nm,z,y,s){const{M,E,C,X,g,lite,part,L}=x,R=E.D/2,Lp=Math.max(E.L*1.15,E.D*2.6),m=part("engine"+id,nm,2,[-L*.1,0,0]),a=s-Lp,u=x.S.pods;x.fus(m,[[a,R*.66,y+R*.66,y-R*.66],[a+Lp*.1,R*.9,y+R*.9,y-R*.9],[a+Lp*.3,R*1.02,y+R*1.02,y-R*1.02],[a+Lp*.66,R*.96,y+R*.96,y-R*.96],[s-.14,R*.46,y+R*.46,y-R*.46]],C.a2||C.b,{z});
 Air.rev(m,[[X(a)+.0,R*.66,y+g],[X(a)+.07,R*.6,y+g],[X(a)-.03,R*.54,y+g]],K.lip,I(),lite?12:26,0,z);Air.ringd(m,X(a)-.02,0,R*.56,K.black,I(),1,lite?12:24,y+g,z);
 const p=Air.pod(E,C,{lite:1,yr:x.yr}).prop;for(const k of["p","n"])for(let i=0;i<p[k].length;i+=3){p[k][i]*=-1;p[k][i+2]*=-1}Air.merge(part("prop"+id,nm+" propeller",2,[-L*.16,0,0],{at:[X(s),y+g,z],spin:"x",rps:2.2,bare:1}),p);M.spot("engine"+id,nm,"engine",[X(s-Lp*.5),y+g,z],3)}
function draw(M,P,S){const lite=M.lite,L=S.L,g=S.gy,X=s=>L/2-s,C=Air.paint({...P,yr:S.py||P.yr},"civil",M.o);let E=S.E&&typeof S.E==="string"?{id:S.E,...Air.ENG[S.E]}:S.E||Air.engOf(P);if(S.p)E={...E,p:S.p};if(S.rough)C.fabric=true;if(S.cw!==undefined)C.fabric=!S.cw;
 const yr=S.yr||P.yr,pod=()=>{const q=Air.pod(E,C,{lite,yr,cowled:S.cw===undefined?undefined:S.cw});if(E.k==="rad"&&lite&&!q.cowl.p.length)q.hot=lowRad(E);return q},q0=pod(),bk=q0.back?(q0.back.r?{s:q0.back.s,w:q0.back.r,t:q0.back.r,b:-q0.back.r,n:2}:q0.back):{s:E.L*.42,w:E.D*.508,t:E.D*.508,b:-E.D*.508,n:2};
 const x={M,P,S,C,E,X,L,g,lite,bk,yr,parts:{},w:{}},part=(id,n,st,from,o)=>x.parts[id]||(x.parts[id]=M.part(id,n,st,from,o));x.part=part;
 // a strut between two points given as [s, y, z], on both sides when it stands off the middle
 x.st=(m,a,b,w=.06,c=K.steel)=>two(f=>{if(f<0&&!a[2]&&!b[2])return;const p=q=>[X(q[0]),q[1]+g,f*q[2]];Air.strut(m,p(a),p(b),w,c)});
 x.wr=(m,a,b)=>{if(!lite)two(f=>m.tube([X(a[0]),a[1]+g,f*a[2]],[X(b[0]),b[1]+g,f*b[2]],.016,"#7E868B",I(),3))};
 x.fus=(m,st,c,o={})=>Air.fus(m,X,st.map(([s,w,t,b,n=2])=>[s,w,t+g,b+g,n]),c||C.b,{lite,cap:0,N:lite?12:28,...o});
 // body
 const cb=S.c||C.a,[c1,c2]=S.cut||[L*.24,L*.62];let F;
 if(S.make)x.F=F=S.make(x);else for(const zb of S.twin?[S.twin,-S.twin]:[0]){const tg=zb?zb>0?"R":"L":"",nn=zb?zb>0?"Right ":"Left ":"",nm=q=>nn?nn+q:q[0].toUpperCase()+q.slice(1),nose=part("nose"+tg,nm("nose"),0,[L*.22,0,0]),mid=part("mid"+tg,nm("center body"),0,[0,L*.12,0]),tail=part("tail"+tg,nm("rear body"),0,[-L*.22,0,0]),sect=s=>s<c1?nose:s<c2?mid:tail;x.sect=sect;
 if(S.hull)F=hull(M,X,S.hull,g,cb,S.hull.c||mix(C.b,"#3B434A",.35),lite,[[nose,S.hull.T[0][0],c1],[mid,c1,c2],[tail,c2,S.hull.T[S.hull.T.length-1][0]]]);
 else{let B=S.body;if(S.nose){const[y,s]=S.nose;const vee=E.k==='vee'||E.k==='inl',sb=s+(vee?.42:bk.s),kw=vee?1.1:.98;B=[[sb,bk.w*kw,y+bk.t*kw,y+bk.b*kw,bk.n],...B.filter(r=>r[0]>sb+.12)];x.vee=vee?[sb,s+bk.s]:0}
  F=mk(B,g,S.lin||S.nose?1:0);F.z=zb;const o={corr:S.corr,lite};if(c1>F.s0)tube(nose,X,F,F.s0,c1,cb,o);tube(mid,X,F,Math.max(F.s0,c1),c2,cb,o);tube(tail,X,F,c2,F.s1,cb,o);const e=F.at(F.s1);if(e.w>.07)Air.cap(tail,X,{...e,s:F.s1},cb,-1,F.z)}
 x.F=F;
 if(x.vee&&!lite){const id=I(),y=S.nose[0]+g+.12;two(f=>{for(let i=0;i<6;i++){const s=lerp(x.vee[0]+.35,x.vee[1]+.1,i/5);nose.box(X(s)-.05,X(s)+.05,y-.05,y+.05,f*(F.half(s,y)-.03),f*(F.half(s,y)+.09),K.hot,id)}})}
 for(const b of S.fair||[])x.fus(b.at?part(b.at+tg,nm(b.n.toLowerCase()),b.stg||0,b.from||[0,-2,0]):mid,b.st,b.c==="a"?C.a:b.c||C.b,{z:(b.z||0)+zb});
 if(S.glass)for(const q of[].concat(S.glass))panes(nose,X,F,q,lite);
 {const id=I();for(const[a,b,y0,y1]of S.side||[])two(f=>lay(sect((a+b)/2),X,F,a,b,y0+g,y1+g,K.glass,f,id,.03,lite))}
 if(S.stripe){const[a,b0,y0,y1]=S.stripe,b=S.tp&&!S.tpn&&S.tp[0][4]+g<F.top(S.tp[0][1])+.2?Math.min(b0,S.tp[0][1]+.1):b0;for(const[m,p,q]of[[nose,F.s0,c1],[mid,c1,c2],[tail,c2,F.s1]]){const u=Math.max(a,p),v=Math.min(b,q);if(v>u+.05)band(m,X,F,u,v,y0+g,y1+g,C.s,lite)}}
 for(const w of S.win||[]){const ids=new Map(),n=Math.round((w.s1-w.s0)/w.st);for(let i=0;i<=n;i++){const s=lerp(w.s0,w.s1,i/Math.max(1,n));if((w.skip||[]).some(([a,b])=>s>a&&s<b))continue;const m=sect(s);if(!ids.has(m))ids.set(m,I());two(f=>{if(w.k==="oval")port(m,X,F,s,w.y+g,w.w/2,w.h/2,f,ids.get(m),lite);else lay(m,X,F,s-w.w/2,s+w.w/2,w.y+g-w.h/2,w.y+g+w.h/2,K.glass,f,ids.get(m),.03,lite)})}}
 if(!lite)for(const[s,side,y0,y1,w]of S.door||[])door(sect(s),X,F,s,y0+g,y1+g,w,side?[side]:[1,-1],mix(cb,"#3B434A",.07));
 if(S.pit&&!S.hull)for(const[s,l,w]of S.pit)pit(sect(s),X,F,s,l,w,lite);}
 if(S.pre)S.pre(x);
 // wings. Every one is a left and a right section
 const wing=(key,nm,pts,o={},from)=>{let Sx=W(pts,g);const rib=!lite&&(o.corr?.2:o.rib?o.rib:0);if(rib)Sx=strips(Sx,rib);let r;const Z=pts[pts.length-1][0];two(f=>{const m=part(key+(f>0?"R":"L"),(f>0?"Right ":"Left ")+nm,1,from?from(f):[0,0,f*Math.max(3,Z*.35)]),n=m.p.length;r=Air.wing(m,X,Sx,{...C,slat:"#59626A"},{side:f,lite,tip:o.tip===undefined?"round":o.tip,flap:o.flap||0,ail:o.ail||0,slat:o.boot?[.05,o.boot,Z*.97]:0,spoil:o.spoil});if(rib)shade(m,n,2,rib,o.corr?.88:.955)});return r};
 x.wing=wing;
 if(S.wing){x.w.up=wing("wing",S.low?"upper wing":"wing",S.wing,S.wo,S.wfrom)}
 if(S.low)x.w.lo=wing("low","lower wing",S.low,S.lo);
 const w=x.w.main=S.nacOn==="lo"?x.w.lo:x.w.up||x.w.lo;
 if(S.tp){const m=part("tailplane",S.tpn||"Tailplane",1,S.tpf||[-L*.1,0,0]);let Sx=W(S.tp,g);const o=S.tpo||{},rib=!lite&&(o.corr?.2:o.rib||0),n=m.p.length,Z=S.tp[S.tp.length-1][0];if(rib)Sx=strips(Sx,rib);Air.wing(m,X,Sx,{...C,slat:"#59626A"},{lite,tip:o.tip===undefined?"round":o.tip,ail:o.ail===0?0:[o.hinge||.6,o.z0||Z*.06,Z*.95],slat:o.boot?[.055,Z*.15,Z*.97]:0});if(rib)shade(m,n,2,rib,o.corr?.88:.955);x.tpm=m}
 if(S.tp2){Air.wing(x.tpm,X,W(S.tp2,g),C,{lite,tip:"round",ail:[.6,.1,S.tp2[S.tp2.length-1][0]*.95]})}
 if(S.fin){const o=S.fo||{},m=part("fin",S.fins?"Middle fin":"Fin",1,[0,L*.1,0]);fin(m,X,S.fin,g,C,{lite,...o});if(o.corr&&!lite)shade(m,0,1,.2,.88)}
 if(S.fins){const m=part("fins",S.fin?"Outer fins":"Twin fins",1,[-L*.1,0,0]);for(const q of S.fins)two(f=>fin(m,X,q.pts,g,C,{lite,both:q.both===undefined?1:q.both,x:f*q.z,tr:q.tr||.08,...(q.o||{})}))}
 // engine housings
 const list=S.eng||[],nn=list.length,label=i=>nn<2?"":nn===2?["inner ","outer "][i]:["inner ","middle ","outer "][i]||i+1+" ";
 const house=(m,f,e)=>{if(S.push)return;const[z,y,s]=e,N=e[3]||S.nac;if(!N)return;let st;if(N.egg)st=[[s+bk.s,bk.w,y+bk.t,y+bk.b,bk.n],...N.egg.map(([d,w,t,b,n])=>[s+bk.s+d,w,y+t,y+b,n||2])];else{const le=w.le(z),c=w.te(z)-le,R=Math.max(bk.w,bk.t),y0=y;st=[[s+bk.s,bk.w,y+bk.t,y+bk.b,bk.n],...N.map(([u,a,t,b,n])=>[le+u*c,R*a,y0+R*t,y0-R*b,n||2]).filter(r=>r[0]>s+bk.s+.1)]}x.fus(m,st,S.nc||C.b,{z:f*z})};
 if(S.nac||list.some(e=>e[3])){if(nn<=1)list.forEach((e,i)=>two(f=>house(part("housing"+i+(f>0?"R":"L"),(f>0?"Right":"Left")+" engine housing",1,[0,-2,0]),f,e)));else two(f=>{const m=part("housing"+(f>0?"R":"L"),(f>0?"Right":"Left")+" engine housings",1,[0,-2,0]);list.forEach(e=>house(m,f,e))})}
 if(S.odd&&S.nac)for(const e of S.odd)house(part("housingC","Center engine housing",1,[0,-2,0]),0,e.slice(0,3));
 if(S.more)S.more(x);
 // engines, covers, propellers
 const fit=(id,nm,z,y,s)=>{if(S.push&&id!=="N"){pusher(x,id,nm,z,y,s);return}const q=pod(),at=[X(s),y+g,z],from=[L*.1,0,0],bare=E.k==="rad";if(bare)Air.merge(part("engine"+id,nm,2,from,{bare:1}),q.hot,...at);if(q.cowl.p.length)Air.merge(part((bare?"cover":"engine")+id,nm+(bare?" cover":""),2,from),q.cowl,...at);if(bare&&S.ring&&(S.ring===1||S.ring.includes(id[0]))){const r=E.D*.5,m=ring(part,id,nm,from),i1=I();for(const p of[[[-.2,1.06],[-.27,1.13],[-.55,1.15],[-.85,1.08]],[[-.2,1.06],[-.35,1.04],[-.85,1.05]]])Air.rev(m,p.map(([d,k])=>[X(s)+d,r*k,y+g]),C.b,i1,lite?14:28,0,z)};if(!bare)Air.merge(part("engine"+id,nm,2,from),q.hot,...at);if(q.prop)Air.merge(part("prop"+id,nm+" propeller",2,[L*.16,0,0],{at:E.k==="vee"||E.k==="inl"?[at[0]+.15,at[1],at[2]]:at,spin:"x",rps:2.2,bare:1}),q.prop);if(E.k==="vee"||E.k==="inl")rod(part("engine"+id,nm,2,from),[at[0]-.1,at[1],at[2]],[at[0]+.12,at[1],at[2]],.07,K.steelD,I(),8);M.spot("engine"+id,nm,"engine",[X(s+E.L*.4),y+g,z],3)};
 x.fit=fit;
 if(S.nose)fit("N",nn?"Nose engine":"Engine",0,S.nose[0],S.nose[1]);
 list.forEach((e,i)=>two(f=>fit((f>0?"R":"L")+(nn>1?i+1:""),(f>0?"Right ":"Left ")+label(i)+"engine",f*e[0],e[1],e[2])));
 if(S.odd)for(const e of S.odd)fit(e[3]||"C",e[4]||"Center engine",e[0],e[1],e[2]);
 // wheels
 const G=S.gear||{};
 for(const[i,q]of[].concat(G.m||[]).entries())two(f=>{const m=part("gear"+(i||"")+(f>0?"R":"L"),(f>0?"Right":"Left")+(i?" inner":"")+" wheels",2,[0,-2.2,0],{bare:1});if(q.fix){for(const d of q.dz||[0])Air.wheel(m,X(q.s),q.r,f*(q.z+d),q.r,q.w||q.r*.16)}else Air.gear(m,X,q.s,f*q.z,q.top+g,{r:q.r,n:q.n||1,rows:q.rows||1,w:q.w,gap:q.gap,tz:q.tz===undefined?undefined:f*q.tz,brace:q.brace,rake:q.rake,door:q.door,dc:C.b,lite})});
 if(G.n)for(const zb of S.twin?[S.twin,-S.twin]:[0]){const q=G.n;Air.gear(part("gearN"+(zb?zb>0?"R":"L":""),(zb?zb>0?"Right nose":"Left nose":"Nose")+" wheel",2,[0,-2.2,0],{bare:1}),X,q.s,zb,(q.top===undefined?F.bot(q.s)-g+.25:q.top)+g,{r:q.r,n:q.n||2,brace:q.brace===undefined?-q.r*1.6:q.brace,rake:q.rake,lite})}
 if(G.t){const q=G.t,b=F.bot(q.s),ty=b-q.drop,m=part("tailwheel",q.skid?"Tail skid":"Tail wheel",2,[0,-2,0],{bare:1}),ms=[].concat(G.m)[0].s;if(q.skid){rod(m,[X(q.s-.35),b+.08,0],[X(q.s+.12),ty+.11,0],.05,K.wood,I(),6);rod(m,[X(q.s),ty+.1,0],[X(q.s+.2),ty+.08,0],.055,K.steelD,I(),6)}else{Air.wheel(m,X(q.s),ty+q.r,0,q.r,q.r*.3);two(f=>rod(m,[X(q.s),ty+q.r,f*q.r*.42],[X(q.s-q.r*.5),ty+q.r*2.3,f*q.r*.42],.03,K.steel,I(),5));rod(m,[X(q.s-q.r*.5),ty+q.r*2.2,0],[X(q.s-q.r*.9),b+.15,0],.055,K.steel,I(),6)}M.pivot=[X(ms),0];M.pitch=Math.atan2(ty,q.s-ms)*180/Math.PI}
 if(S.last)S.last(x);
 // to the length the game gives it
 const k=P.L/L;if(Math.abs(k-1)>1e-6){for(const p of M.parts){const a=p.m.p;for(let i=0;i<a.length;i++)a[i]*=k;p.at=p.at.map(v=>v*k);p.from=p.from.map(v=>v*k)}for(const q of M.spots){q.at=q.at.map(v=>v*k);q.tall*=k}M.pivot=M.pivot.map(v=>v*k)}
 return x}
// ---------- the real ones, at true size ----------
// a round pressure cabin's tail: L length, R half width, lt how long the taper is, top where it ends up
const taper=(L,R,lt,yt=.62,yb=.45,h=1)=>[[L-lt,R,R*h,-R*h],[L-lt*.52,R*.74,R*.98*h,-R*.5*h],[L-lt*.2,R*.34,R*.88*h,R*.12*h],[L-lt*.03,R*.08,R*(yt+.1)*h,R*(yb-.02)*h],[L,R*.03,R*yt*h,R*yb*h]];
// engine housings behind the cowl: [how far back along the wing (0 front edge, 1 back edge), half width, up, down] in cowl sizes
const NAC={dc3:[[.12,1,.95,1.03],[.45,.9,.72,1.05],[.8,.55,.3,.85],[1.03,.06,.05,.3]],big:[[.05,1,.98,1.05],[.4,.95,.85,1.15],[.75,.72,.5,1.0],[1.0,.4,.2,.7],[1.16,.05,-.1,.25]],out:[[.05,1,.95,1],[.4,.85,.75,.9],[.75,.5,.4,.55],[.98,.06,.05,.1]],
 dart:[[-.1,1,1,1.05],[.25,1,.95,1.2],[.6,.8,.7,1.05],[.95,.5,.45,.6],[1.12,.12,.1,.2]],over:[[0,1,1,1],[.35,.98,1,.95],[.75,.72,.95,.6],[1.02,.4,.85,.1],[1.1,.28,.75,-.1]],hang:[[-.05,1,1,1],[.3,1.02,1.05,1.05],[.7,.85,.95,.95],[1.05,.45,.8,.3],[1.25,.06,.6,-.35]]};
const win=(s0,s1,st,y,w,h,k,skip)=>({s0,s1,st,y,w,h,k,skip});
const REAL={
"Junkers F 13":()=>({L:9.6,gy:1.72,corr:1,cut:[3.0,6.4],nose:[.05,0],body:[[1.5,.5,.48,-.62,3.6],[2.6,.6,.62,-.74,4],[3.55,.64,.7,-.78,4.5],[3.95,.66,.94,-.78,4.5],[5.7,.64,.94,-.78,4.5],[6.7,.55,.74,-.64,4.5],[8.9,.16,.5,-.08,4],[9.35,.05,.42,.05,3]],
 pit:[[3.15,.78,.42]],win:[win(4.35,5.75,.7,.42,.4,.42)],door:[[5.05,-1,-.55,.7,.02]],
 wing:[[0,2.15,2.95,.19,-.62],[1.1,2.2,2.85,.18,-.58],[7.6,2.75,1.95,.13,-.3],[8.87,3.05,1.5,.12,-.25]],wo:{corr:1,ail:[.76,4.6,8.3]},tp:[[0,8.1,1.35,.1,.4],[2.3,8.35,1.15,.08,.42]],tpo:{corr:1,hinge:.55},fin:[[.4,8.2,9.3],[.8,8.45,9.55],[1.35,8.8,9.6],[1.62,9.05,9.4]],fo:{corr:1,rud:.35,r0:0},
 gear:{m:{s:2.35,z:1.15,r:.42,fix:1,w:.07},t:{s:8.75,r:.1,drop:.5,skid:1}},
 more:x=>{const m=x.part("struts","Wheel struts",1,[0,-1.5,0]),y=.42-x.g;two(f=>{});x.st(m,[2.35,y,1.08],[2.1,-.6,.45]);x.st(m,[2.35,y,1.08],[2.95,-.6,.5]);x.st(m,[2.35,y,1.06],[2.35,-.45,1.3],.05);rod(m,[x.X(2.35),.42,-1.15],[x.X(2.35),.42,1.15],.045,K.steel,I(),6)}}),
"Fokker F.II":()=>({L:11.65,gy:2.2,rough:1,cut:[3.3,6.8],nose:[-.1,.05],body:[[1.3,.46,.42,-.66,3.6],[2.4,.62,.62,-.98,4.5],[3.0,.68,.74,-1.08,5.5],[3.9,.72,.86,-1.15,7],[6.6,.7,.86,-1.15,7],[9.5,.4,.72,-.72,7],[11.2,.08,.6,-.25,5]],
 pit:[[3.15,.72,.42]],win:[win(4.5,6.1,.8,.1,.5,.5)],door:[[6.55,-1,-.95,.55,.6]],
 wing:[[0,3.55,3.2,.2,.98],[3.5,3.62,2.9,.19,1.0],[7.0,3.95,2.3,.15,1.06],[8.05,4.3,1.85,.13,1.08]],wo:{tip:"flat",ail:[.74,5.3,8.0]},tp:[[0,9.85,1.5,.09,.68],[2.2,10.15,1.25,.08,.68]],tpo:{hinge:.55},fin:[[.1,10.9,11.5],[.6,10.75,11.65],[1.15,10.75,11.75],[1.55,11.0,11.5]],fo:{rud:0,tr:.07},
 gear:{m:{s:3.1,z:1.12,r:.42,fix:1,w:.07},t:{s:10.9,r:.1,drop:.42,skid:1}},
 more:x=>{const m=x.part("struts","Wheel struts",1,[0,-1.5,0]),y=.42-x.g;x.st(m,[3.1,y,1.02],[2.75,-1.0,.6]);x.st(m,[3.1,y,1.02],[4.05,-1.1,.66]);x.wr(m,[3.1,y,1.0],[3.3,-1.05,-.6]);rod(m,[x.X(3.1),.42,-1.12],[x.X(3.1),.42,1.12],.045,K.steel,I(),6)}}),
"Handley Page W.8":()=>({L:18.29,gy:2.75,rough:1,cut:[4.4,10.2],lin:0,body:[[0,.06,-.1,-.3,2.4],[.35,.52,.32,-.78,2.8],[1.2,.72,.62,-.95,4],[2.4,.76,.8,-1.0,6],[9.6,.74,.86,-1.0,7],[14,.48,.74,-.55,7],[17.2,.12,.6,.05,5],[17.6,.05,.55,.15,4]],
 pit:[[1.75,.95,.5]],win:[win(3.3,8.55,.75,.28,.46,.46,"oval")],door:[[9.3,-1,-.75,.72,.72]],
 wing:[[0,4.75,2.95,.1,2.35],[10.6,4.75,2.95,.1,2.35],[11.43,5.0,2.3,.08,2.35]],wo:{rib:.5,ail:[.74,7.2,11.0]},low:[[0,4.85,2.95,.1,-1.02],[3.1,4.85,2.95,.1,-1.02],[10.6,4.85,2.95,.1,-.62],[11.43,5.1,2.3,.08,-.58]],lo:{rib:.5,ail:[.74,7.2,11.0]},nacOn:"lo",
 eng:[[2.95,.72,3.75,{egg:[[.5,.48,.5,-.5,2.2],[1.5,.44,.46,-.46],[2.6,.06,.1,-.1]]}]],
 tp:[[0,15.55,2.1,.08,.78],[2.6,15.75,1.9,.07,.78],[2.95,16.0,1.5,.06,.78]],fin:[[.55,15.5,17.75],[1.1,15.9,18.2],[2.0,16.35,18.29],[2.55,16.7,18.15],[2.75,17.1,17.8]],fo:{rud:.48,r0:0},
 gear:{m:{s:5.0,z:2.95,r:.5,fix:1,w:.08,dz:[-.42,.42]},t:{s:17,r:.1,drop:.55,skid:1}},
 more:x=>{const m=x.part("struts","Wing struts",1,[0,1.5,0]);for(const z of[1.35,5.6,8.6])for(const s of[5.2,7.1])x.st(m,[s,-.95+Math.max(0,z-3.1)*.053,z],[s-.1,2.32,z],.07,K.wood);for(const s of[5.2,7.1]){x.st(m,[s,-.95,2.45],[s-.1,2.32,2.45],.06,K.wood);x.st(m,[s,-.95,3.45],[s-.1,2.32,3.45],.06,K.wood);x.st(m,[s,.85,.6],[s-.1,2.3,.6],.05,K.wood)}
  for(const[a,b]of[[1.35,2.45],[3.45,5.6],[5.6,8.6]])for(const s of[5.2,7.1]){x.wr(m,[s,-.95,a],[s-.1,2.3,b]);x.wr(m,[s,-.9,b],[s-.1,2.3,a])}
  const u=x.part("undercart","Wheel struts",1,[0,-1.5,0]),y=.5-x.g;for(const s of[5.0])for(const d of[-.3,.3]){x.st(u,[s,y,2.95+d*.8],[s-.15,-.98,2.95+d*1.6],.055);x.st(u,[s,y,2.95+d*.8],[s+1.9,-.98,2.95+d*1.6],.05)}two(f=>rod(u,[x.X(5),.5,f*2.5],[x.X(5),.5,f*3.4],.05,K.steel,I(),6));
  const t=x.part("tanks","Fuel tanks",2,[0,1.5,0]);two(f=>x.fus(t,[[4.9,.06,2.95,2.75],[5.3,.3,3.1,2.5],[6.6,.3,3.05,2.5],[7.4,.06,2.85,2.65]],x.C.b,{z:f*2.95}))}}),
"Fokker F.VII":()=>fokker(),
"Ford Trimotor":()=>({L:15.32,gy:2.35,corr:1,cut:[4.1,9.2],nose:[-.1,0],cw:0,body:[[1.25,.62,.5,-.72,2.6],[2.0,.72,.62,-.9,4],[2.75,.76,.72,-.98,6],[3.55,.78,1.28,-1.0,6],[4.1,.78,1.36,-1.0,7],[9.2,.76,1.36,-1.0,7],[12.5,.42,1.18,-.25,7],[14.7,.1,1.02,.45,5]],
 side:[[3.15,3.95,.5,1.12]],win:[win(5.0,9.3,.86,.5,.62,.52)],door:[[10.1,1,-.72,.95,.7]],
 wing:[[0,3.35,4.0,.2,1.5],[2.8,3.45,3.75,.19,1.56],[10.6,4.2,2.45,.12,1.86],[11.86,4.7,1.7,.1,1.9]],wo:{corr:1,ail:[.76,6.2,11.2]},
 eng:[[2.75,-.25,1.95,{egg:[[.35,.5,.45,-.5],[1.1,.3,.25,-.32],[1.7,.05,.05,-.1]]}]],
 tp:[[0,12.55,2.1,.1,1.12],[2.9,12.85,1.75,.08,1.12],[3.3,13.05,1.3,.07,1.12]],tpo:{corr:1},fin:[[1.05,12.5,14.9],[1.5,12.95,15.2],[2.3,13.4,15.32],[2.75,13.75,15.25],[2.95,14.1,14.95]],fo:{corr:1,rud:.5},
 gear:{m:{s:3.75,z:2.75,r:.55,fix:1,w:.12},t:{s:14.0,r:.2,drop:.62}},
 more:x=>{const m=x.part("struts","Engine and wheel struts",1,[0,-1.5,0]),y=.55-x.g;
  x.st(m,[2.95,.15,2.75],[3.75,1.25,2.75],.07);x.st(m,[3.5,.02,2.75],[5.3,1.3,2.75],.06);x.st(m,[3.0,.1,2.6],[3.6,1.28,1.6],.05);x.st(m,[3.75,y,2.62],[3.15,-.5,2.7],.09);x.st(m,[3.75,y,2.6],[3.45,-.88,.74],.07);x.st(m,[3.75,y,2.6],[5.6,-.9,.74],.06);x.st(m,[3.2,-.35,2.55],[3.4,-.75,.74],.05);
  const q=x.part("nose");panes(q,x.X,x.F,{s0:2.85,s1:3.5,n:2,a:62,wrap:.1},x.lite)}}),
"Boeing 40":()=>({L:10.13,gy:1.95,rough:1,cut:[2.9,6.1],nose:[0,0],body:[[1.3,.62,.62,-.68,2.6],[2.3,.66,.78,-.84,4],[4.4,.64,.82,-.86,4.5],[6.0,.55,.74,-.72,4],[8.7,.2,.5,-.12,3],[9.7,.05,.4,.1,2.4]],
 pit:[[5.5,.8,.4]],win:[win(2.75,3.95,.6,.34,.4,.4)],door:[[3.35,1,-.66,.62,.02]],
 wing:[[0,2.3,1.83,.1,1.62],[5.9,2.3,1.83,.1,1.68],[6.73,2.5,1.3,.08,1.7]],wo:{rib:.4,ail:[.74,3.6,6.3]},low:[[0,2.85,1.83,.1,-.72],[.8,2.85,1.83,.1,-.72],[5.9,2.85,1.83,.1,-.42],[6.73,3.05,1.3,.08,-.38]],lo:{rib:.4,ail:[.74,3.6,6.3]},
 tp:[[0,8.0,1.5,.08,.42],[1.75,8.25,1.2,.07,.42],[1.95,8.4,.9,.06,.42]],fin:[[.35,8.2,9.75],[.8,8.55,10.0],[1.3,8.85,10.13],[1.65,9.1,10.0],[1.8,9.35,9.8]],fo:{rud:.42,r0:0},
 gear:{m:{s:2.15,z:1.12,r:.45,fix:1,w:.08},t:{s:9.2,r:.1,drop:.45,skid:1}},
 more:x=>{const m=x.part("struts","Wing struts",1,[0,1.5,0]),y=.45-x.g;for(const z of[4.35]){const e=-.68+(z-.8)*.059;x.st(m,[3.15,e,z],[2.6,1.6,z]);x.st(m,[4.2,e,z],[3.65,1.6,z]);x.st(m,[4.2,e,z],[2.6,1.6,z],.045)}for(const s of[[2.5,2.6],[3.9,3.65]])x.st(m,[s[0],.74,.45],[s[1],1.58,.75],.05);x.st(m,[2.5,.74,.45],[3.65,1.58,.75],.04);
  x.wr(m,[3.2,-.6,.8],[2.65,1.55,4.3]);x.wr(m,[4.2,-.6,.8],[3.65,1.55,4.3]);x.wr(m,[3.2,-.45,4.3],[2.65,1.5,.8]);x.wr(m,[4.2,-.45,4.3],[3.65,1.5,.8]);
  const u=x.part("undercart","Wheel struts",1,[0,-1.5,0]);x.st(u,[2.15,y,1.02],[1.75,-.68,.5]);x.st(u,[2.15,y,1.02],[2.9,-.78,.55]);x.st(u,[2.15,y,1.02],[2.2,-.8,.1],.045)}}),
"Boeing 80":()=>({L:17.22,gy:2.35,rough:1,cut:[4.6,9.8],nose:[-.2,0],cw:0,body:[[1.3,.62,.42,-.82,2.6],[2.2,.8,.62,-1.02,4],[3.0,.86,.78,-1.1,6],[3.75,.88,1.3,-1.12,6],[4.6,.9,1.42,-1.14,7],[9.8,.88,1.42,-1.12,7],[13.5,.5,1.22,-.42,7],[16.4,.1,1.0,.42,5]],
 side:[[3.35,4.1,.55,1.14]],win:[win(5.3,10.1,.96,.42,.6,.6)],door:[[10.9,1,-.85,.95,.72]],
 wing:[[0,4.15,2.55,.11,2.28],[11.2,4.15,2.55,.11,2.42],[12.2,4.45,1.8,.08,2.44]],wo:{rib:.5,ail:[.74,7.2,11.6]},low:[[0,5.05,2.3,.11,-.98],[3.0,5.05,2.3,.11,-.98],[9.0,5.05,2.3,.11,-.68],[9.85,5.3,1.6,.08,-.64]],lo:{rib:.5},nacOn:"lo",
 eng:[[3.0,.12,3.65,{egg:[[.4,.55,.5,-.5],[1.4,.36,.32,-.32],[2.3,.05,.06,-.06]]}]],
 tp:[[0,13.9,2.3,.09,1.05],[3.1,14.2,1.9,.08,1.05],[3.45,14.45,1.4,.07,1.05]],fin:[[1.0,13.4,16.6],[1.6,14.3,17.0],[2.6,15.0,17.22],[3.3,15.5,17.1],[3.55,15.9,16.8]],fo:{rud:.56},fins:[{z:2.2,pts:egg(1.55,.85,14.3,16.0)}],
 gear:{m:{s:4.55,z:2.95,r:.55,fix:1,w:.1},t:{s:15.6,r:.2,drop:.6}},
 more:x=>{const m=x.part("struts","Wing and engine struts",1,[0,1.5,0]),y=.55-x.g,lo=z=>-.9+Math.max(0,z-3)*.05,up=z=>2.24+z*.0125;for(const z of[2.55,3.45]){x.st(m,[5.3,lo(z),z],[4.5,up(z),z],.055);x.st(m,[6.8,lo(z),z],[6.1,up(z),z],.055)}for(const z of[7.6]){x.st(m,[5.3,lo(z),z],[4.5,up(z),z],.07);x.st(m,[6.8,lo(z),z],[6.1,up(z),z],.07);x.st(m,[6.8,lo(z),z],[4.5,up(z),z],.045)}x.st(m,[4.5,1.3,.7],[4.45,2.2,.95],.05);x.st(m,[6.4,1.36,.7],[6.1,2.2,.95],.05);
  for(const s of[[5.3,4.5],[6.8,6.1]]){x.wr(m,[s[0],-.85,3.5],[s[1],2.25,7.5]);x.wr(m,[s[0],-.65,7.5],[s[1],2.25,3.5]);x.wr(m,[s[0],-.9,1],[s[1],2.2,2.5])}
  const u=x.part("undercart","Wheel struts",1,[0,-1.5,0]);x.st(u,[4.55,y,2.85],[4.65,-.35,2.95],.09);x.st(u,[4.55,y,2.82],[5.2,-.95,1.0],.06);x.st(u,[4.55,y,2.82],[6.6,-.95,1.0],.055);
  panes(x.part("nose"),x.X,x.F,{s0:3.1,s1:3.7,n:2,a:62,wrap:.08},x.lite)}}),
"Lockheed Vega":()=>({L:8.38,gy:1.55,cut:[2.7,5.2],nose:[0,0],cw:1,body:[[1.25,.66,.66,-.66],[2.2,.7,.74,-.72],[3.4,.68,.74,-.7],[5.2,.5,.66,-.48],[7.0,.22,.46,-.14],[8.1,.04,.3,.06]],
 glass:{s0:1.62,s1:2.05,a:60,n:2,wrap:.5},win:[win(3.0,5.05,.68,.12,.44,.4)],door:[[5.0,-1,-.3,.42,.02]],stripe:[1.3,7.6,-.14,-.02],
 wing:[[0,1.95,2.6,.17,.72],[5.0,2.4,1.75,.12,.84],[6.24,2.8,1.1,.1,.87]],wo:{ail:[.76,3.2,5.9]},tp:[[0,6.75,1.25,.1,.32],[1.75,7.05,.8,.08,.32]],fin:[[.25,6.7,8.0],[.6,7.1,8.25],[1.05,7.4,8.38],[1.35,7.65,8.25],[1.45,7.85,8.1]],fo:{rud:.5},
 gear:{m:{s:1.95,z:1.25,r:.4,fix:1,w:.09},t:{s:7.6,r:.12,drop:.32}},
 more:x=>{const m=x.part("struts","Wheel struts and covers",1,[0,-1.2,0]),y=.4-x.g;x.st(m,[1.95,y+.1,1.2],[1.75,-.5,.45],.07,x.C.a);x.st(m,[1.95,y+.1,1.2],[2.6,-.6,.35],.06,x.C.a);two(f=>x.fus(m,[[1.38,.03,y+.05,y-.02],[1.6,.15,y+.34,y-.16],[1.95,.17,y+.42,y-.2],[2.45,.12,y+.25,y-.08],[2.85,.02,y+.08,y+.04]],x.C.a,{z:f*1.25}))}}),
"Handley Page H.P.42":()=>({L:28.09,gy:3.35,rough:1,cut:[9.2,16.2],body:[[0,.06,-.1,-.4,2.4],[.4,.62,.3,-.95,2.6],[1.5,.98,.72,-1.25,3.4],[2.3,1.06,1.02,-1.34,4],[3.0,1.1,1.42,-1.38,4.5],[4.0,1.12,1.48,-1.4,5],[15.8,1.1,1.48,-1.4,5],[21,.7,1.3,-.55,5],[26.4,.2,1.05,.35,4],[27.2,.06,.95,.5,3]],
 glass:{s0:2.05,s1:2.9,a:66,n:3,wrap:.15},win:[win(4.9,7.7,1.05,.3,.82,.62),win(12.2,16.3,1.05,.3,.82,.62)],door:[[8.75,-1,-1.05,.85,.8],[11.2,-1,-1.05,.85,.8]],stripe:[3.2,24.5,-.42,-.3],
 wing:[[0,9.0,3.95,.13,4.6],[18.2,9.0,3.95,.13,4.75],[19.81,9.5,2.9,.1,4.78]],wo:{rib:.6,ail:[.76,12.5,19.0],slat:0},low:[[0,9.9,2.95,.13,1.3],[1.1,9.9,2.95,.13,1.3],[3.7,9.9,2.95,.13,-.35],[13.2,9.9,2.95,.13,.15],[14.3,10.3,2.1,.1,.2]],lo:{rib:.6},nacOn:"lo",p:[3.5,4],
 eng:[[2.35,4.35,7.25,{egg:[[.5,.62,.6,-.6],[1.5,.5,.5,-.48],[3.0,.06,.2,-.05]]}],[3.95,.1,8.35,{egg:[[.5,.62,.6,-.6],[1.6,.5,.45,-.5],[3.2,.06,0,-.2]]}]],
 tp:[[0,23.6,2.6,.09,1.25],[4.7,23.8,2.4,.08,1.25],[5.1,24.1,1.9,.07,1.25]],tpo:{rib:.6,ail:0},tp2:[[0,23.5,2.6,.09,3.5],[4.7,23.7,2.4,.08,3.5],[5.1,24.0,1.9,.07,3.5]],
 fin:[[1.0,23.6,27.2],[1.8,23.9,27.9],[3.6,24.0,28.09],[4.5,24.5,27.9],[4.75,25,27.4]],fo:{rud:.5},fins:[{z:2.6,pts:[[1.3,23.8,27.2],[2,23.7,27.8],[3.6,23.9,27.9],[4.4,24.5,27.7],[4.65,25,27.2]],both:0}],
 gear:{m:{s:10.3,z:3.95,r:.8,fix:1,w:.14},t:{s:26,r:.28,drop:.75}},
 more:x=>{const m=x.part("struts","Wing struts",1,[0,2,0]),lo=z=>-.25+(z-3.7)*.053,up=4.45,V=(z0,z1,w)=>{for(const[a,b]of[[10.6,9.9],[12.0,11.9]])x.st(m,[a,lo(z0),z0],[b,up,z1],w,x.C.b)};V(5.0,7.2,.1);V(9.4,7.2,.1);V(9.4,11.6,.09);V(13.2,11.6,.08);V(3.3,2.35,.09);V(3.3,5.0,.07);
  for(const s of[10.2,12.0])x.st(m,[s,1.5,.85],[s-.2,up,1.5],.08,x.C.b);x.st(m,[24.3,1.3,4.4],[24.2,3.45,4.4],.05,x.C.b);x.st(m,[25.4,1.3,4.4],[25.3,3.45,4.4],.05,x.C.b);
  const u=x.part("undercart","Wheel struts",1,[0,-2,0]),y=.8-x.g;x.st(u,[10.3,y,3.75],[10.2,-.35,3.9],.1);x.st(u,[10.3,y,3.7],[10.0,-1.2,1.05],.08);x.st(u,[10.3,y,3.7],[12.4,-1.2,1.05],.07)}}),
"Junkers Ju 52/3m":()=>({ring:1,L:18.9,gy:2.4,corr:1,cut:[5.0,10.6],nose:[-.05,0],cw:0,yr:1932,body:[[1.3,.68,.64,-.72,2.6],[2.4,.78,.8,-.95,4],[3.2,.8,.92,-1.02,5],[4.3,.82,1.55,-1.05,4.5],[5.0,.82,1.62,-1.05,4.5],[10.6,.82,1.36,-1.05,4.5],[14.5,.5,1.16,-.4,4.5],[18.0,.12,.96,.3,4]],
 side:[[3.9,4.75,.85,1.34]],win:[win(5.7,10.9,.98,.42,.5,.44)],door:[[11.9,-1,-.7,.75,.95]],
 wing:[[0,4.15,4.9,.18,-.72],[2.9,4.55,4.4,.18,-.62],[12.9,6.65,1.95,.12,.35],[14.62,7.1,1.35,.11,.5]],wo:{corr:1},
 eng:[[3.7,-.38,2.85]],nac:[[.05,.95,.95,.95],[.25,.7,.65,.75],[.5,.08,.12,.1]],
 tp:[[0,15.45,2.1,.09,.95],[3.6,15.7,1.85,.08,.95],[3.95,15.75,1.8,.07,.95]],tpo:{corr:1,tip:"flat"},fin:[[.9,15.2,18.2],[1.35,15.6,18.7],[2.6,16.2,18.9],[3.0,16.45,18.85],[3.15,16.8,18.6]],fo:{corr:1,rud:.5},
 gear:{m:{s:4.5,z:2.05,r:.55,fix:1,w:.12},t:{s:17.1,r:.22,drop:.6}},
 pre:x=>panes(x.part("nose"),x.X,x.F,{s0:3.45,s1:4.2,n:3,a:58,wrap:.06},x.lite),
 more:x=>{two(f=>{const m=x.part("flap"+(f>0?"R":"L"),(f>0?"Right":"Left")+" hinged flap",1,[-2,0,f*3]),S=[[1.0,-.85],[2.9,-.79],[13.0,.2],[14.9,.38]].map(([z,y])=>{const le=lerp(9.05,8.42,(z-1)/13.9)+.06;return{z,le,te:le+lerp(.95,.5,(z-1)/13.9),t:lerp(.13,.06,(z-1)/13.9),y:y+x.g}});Air.wing(m,x.X,S,{...x.C,w:x.C.c,w2:x.C.c},{side:f,lite:x.lite,tip:"flat"})});
  const m=x.part("struts","Wheel struts",1,[0,-1.5,0]),y=.55-x.g;x.st(m,[4.5,y,1.9],[4.55,-.85,1.95],.1);x.st(m,[4.5,y,1.85],[4.0,-.95,.78],.07);x.st(m,[4.5,y,1.85],[5.9,-.98,.8],.07)}}),
"Boeing 247":()=>({L:15.72,gy:2.35,cut:[3.7,9.0],body:[[0,.03,-.3,-.36],[.35,.38,-.02,-.68],[1.2,.66,.28,-.92],[2.15,.8,.5,-1.0],[2.75,.86,1.02,-1.04],[3.7,.9,1.14,-1.05,2.4],[8.6,.88,1.12,-1.0,2.4],[12.2,.5,.96,-.35],[14.6,.14,.78,.25],[15.2,.04,.68,.45]],
 glass:{s0:2.18,s1:2.66,a:66,n:2,wrap:.2},win:[win(4.5,8.3,.95,.42,.52,.42)],door:[[9.55,1,-.72,.75,.68]],stripe:[2.9,13.6,.05,.14],
 wing:[[0,4.0,4.6,.17,-.72],[3.1,4.35,4.0,.16,-.62],[10.2,5.9,1.95,.1,.1],[11.28,6.35,1.3,.09,.2]],wo:{ail:[.77,6.2,10.6],boot:3.6},
 eng:[[2.85,-.42,2.55]],cw:1,nac:NAC.dc3,tp:[[0,12.95,2.1,.1,.55],[3.0,13.5,1.25,.08,.55]],tpo:{boot:1},fin:[[.8,12.6,15.1],[1.3,13.3,15.5],[2.2,13.95,15.72],[2.75,14.35,15.5],[2.95,14.7,15.2]],fo:{rud:.5,boot:1},
 gear:{m:{s:4.7,z:2.75,r:.52,top:-.6},t:{s:14.0,r:.2,drop:.5}}}),
"DH.84 Dragon":P=>dragon(P,0),"DH.89 Dragon Rapide":P=>dragon(P,1),
"DC-2":()=>({...dc3(),L:18.89,cut:[3.7,10.4],body:[[0,.03,-.2,-.28],[.3,.42,.08,-.66],[1.0,.66,.36,-.9],[1.75,.78,.54,-1.02],[2.45,.84,1.06,-1.08,2.3],[3.8,.88,1.22,-1.12,2.7],[9.4,.88,1.22,-1.12,2.7],[13,.68,1.14,-.66,2.4],[16.2,.36,1.0,-.02],[18.0,.12,.84,.4],[18.6,.04,.74,.52]],win:[win(4.5,10.1,.94,.28,.5,.44)],
 wing:[[0,4.55,4.3,.17,-.78],[4.0,4.6,4.15,.16,-.78],[11.7,6.55,1.95,.11,-.1],[12.95,7.1,1.25,.1,0]],wo:{flap:[.8,1.1,6.4],ail:[.77,6.9,12.2],boot:4.2},eng:[[2.7,-.55,2.5]],tp:[[0,15.75,2.2,.11,.5],[3.9,16.5,1.15,.09,.5]],fin:[[.9,15.2,18.2],[1.4,16.0,18.55],[2.4,16.6,18.85],[3.2,17.1,18.75],[3.5,17.5,18.4]],gear:{m:{s:5.05,z:2.7,r:.56,top:-.7},t:{s:16.5,r:.24,drop:.55}}}),
"DC-3":()=>dc3(),
"Lockheed Electra 10":()=>({L:11.76,gy:2.05,cut:[3.0,6.6],body:[[0,.03,-.3,-.35],[.35,.34,-.05,-.6],[1.1,.54,.2,-.78],[1.75,.64,.34,-.84],[2.3,.68,.76,-.88,2.2],[3.2,.71,.86,-.9,2.5],[5.8,.7,.86,-.88,2.5],[8.6,.42,.7,-.36],[10.8,.13,.48,.08],[11.35,.04,.4,.2]],
 glass:{s0:1.8,s1:2.24,a:66,n:2,wrap:.25},win:[win(3.65,6.5,.72,.28,.42,.36)],door:[[7.35,-1,-.5,.55,.56]],stripe:[2.4,10.2,.0,.07],
 wing:[[0,3.05,3.25,.17,-.62],[2.3,3.2,2.9,.16,-.56],[7.4,4.3,1.35,.1,-.05],[8.38,4.65,.9,.09,.05]],wo:{flap:[.8,.9,4.4],ail:[.77,4.7,7.9],boot:2.7},eng:[[2.2,-.3,1.45]],cw:1,nac:NAC.dc3,tp:[[0,9.75,1.35,.1,.42],[2.45,9.95,1.1,.08,.42]],tpo:{tip:"flat"},fins:[{z:2.42,pts:egg(.52,.86,9.8,11.45,1.15)}],
 gear:{m:{s:3.35,z:2.2,r:.42,top:-.4},t:{s:10.6,r:.16,drop:.42}}}),
"Lockheed 14 Super Electra":()=>({L:13.51,gy:2.3,cut:[3.5,8.2],body:[[0,.03,-.3,-.36],[.35,.44,.05,-.74],[1.15,.72,.36,-1.02],[1.85,.84,.5,-1.1],[2.5,.9,1.08,-1.14],[3.6,.95,1.22,-1.18],[7.2,.94,1.2,-1.12],[10.2,.56,.98,-.48],[12.6,.17,.66,.06],[13.2,.05,.54,.24]],
 glass:{s0:1.92,s1:2.42,a:70,n:3,wrap:.25},win:[win(3.9,7.7,.76,.42,.44,.4)],door:[[8.75,-1,-.7,.75,.66]],stripe:[2.6,11.8,.08,.16],
 wing:[[0,3.5,3.85,.17,-.42],[2.7,3.75,3.3,.16,-.3],[8.9,5.0,1.5,.1,.3],[9.98,5.35,1.0,.09,.42]],wo:{flap:[.76,1.1,5.6],ail:[.77,5.9,9.4],boot:3.2},eng:[[2.75,-.25,1.85]],cw:1,nac:NAC.dc3,tp:[[0,11.0,1.7,.1,.5],[3.0,11.3,1.3,.08,.5]],tpo:{tip:"flat"},fins:[{z:2.98,pts:egg(.72,1.08,11.15,13.1,1.15)}],
 more:x=>{if(x.lite)return;const w=x.w.up;for(const z of[1.5,3.9,5.3])two(f=>x.fus(x.part(f>0?"wingR":"wingL"),[[w.te(z)-.5,.05,w.y(z)-x.g+.02,w.y(z)-x.g-.12],[w.te(z),.07,w.y(z)-x.g+.05,w.y(z)-x.g-.1],[w.te(z)+.62,.02,w.y(z)-x.g+.02,w.y(z)-x.g-.02]],x.C.b,{z:f*z}))},
 gear:{m:{s:3.95,z:2.75,r:.48,top:-.4},t:{s:12.2,r:.18,drop:.5}}}),
"Boeing 307 Stratoliner":()=>({L:22.66,gy:3.1,cut:[5.0,12.0],body:[[0,.03,-.1,-.18],[.3,.66,.48,-.84],[1.2,1.2,1.0,-1.28],[2.4,1.53,1.42,-1.56],[4.5,1.74,1.72,-1.75],[9,1.75,1.75,-1.75],[12.5,1.6,1.68,-1.4],[17,1.0,1.4,-.45],[21,.36,1.02,.32],[22.3,.06,.78,.58]],
 glass:[{s0:1.15,s1:1.75,a:84,n:4,wrap:.35}],win:[win(6.0,14.2,1.16,.35,.5,.42)],door:[[15.4,-1,-.55,1.0,.75]],stripe:[2.9,20.3,-.12,0],
 wing:[[0,6.55,5.75,.18,-1.05],[1.8,6.75,5.45,.17,-.98],[14.4,9.0,2.5,.11,.1],[16.34,9.6,1.6,.1,.28]],wo:{flap:[.8,2,8.2],ail:[.78,8.8,15.4],boot:4.4},eng:[[3.75,-.72,4.15],[7.45,-.42,4.95,NAC.out]],cw:1,nac:NAC.dc3,
 tp:[[0,17.9,3.1,.11,.85],[5.4,19.0,1.9,.08,.85]],tpo:{boot:1},fin:[[1.05,15.0,21.9],[1.55,16.9,22.3],[2.6,18.5,22.62],[4.0,19.6,22.55],[4.7,20.2,22.2],[4.95,20.8,21.7]],fo:{rud:.55,boot:1},
 gear:{m:{s:7.35,z:3.7,r:.68,top:-1.0,brace:1.4},t:{s:20.3,r:.28,drop:.75}}}),
"Martin 2-0-2":()=>martin(21.74,0),"Martin 4-0-4":()=>martin(22.73,1),"CV-340":()=>convair(24.13,0),"CV-440 Metropolitan":()=>convair(24.84,1),
"Viscount":()=>({L:24.9,gy:3.0,cut:[5.2,16.2],p:[3.05,4],body:[[0,.03,-.42,-.5],[.25,.52,-.02,-.98],[1,.98,.4,-1.32],[1.8,1.22,.7,-1.46],[2.6,1.4,1.3,-1.54],[4.3,1.6,1.6,-1.6],[5.2,1.62,1.62,-1.62],[14.8,1.62,1.62,-1.62],[19,1.16,1.58,-.78],[22.5,.5,1.38,.35],[24.3,.06,1.1,.85]],
 glass:{s0:1.86,s1:2.5,a:74,n:3,wrap:.35},win:[win(5.9,15.9,1.11,.28,.5,.68,"oval")],door:[[4.75,-1,-.75,1.0,.9],[17.3,-1,-.7,1.05,.85]],stripe:[2.7,23.4,-.2,-.06],
 wing:[[0,8.3,4.7,.15,-1.1],[1.6,8.5,4.4,.15,-.98],[7.0,9.3,3.05,.13,-.45],[14.28,10.45,1.35,.1,.28]],wo:{flap:[.78,1.8,9.2],ail:[.77,9.6,13.6],boot:2.4},eng:[[3.6,-.5,5.95],[7.05,-.15,6.7]],nac:NAC.dart,
 tp:[[0,20.5,2.75,.1,1.0],[5.55,22.0,1.3,.09,2.45]],tpo:{boot:1},fin:[[1.45,17.4,24.0],[1.8,19.2,24.3],[3.2,21.0,24.75],[4.6,22.2,24.75],[5.0,22.7,24.5],[5.15,23.2,24.1]],fo:{rud:.58,boot:1},
 gear:{m:{s:10.4,z:3.6,r:.46,n:2,top:-.9},n:{s:3.1,r:.34,n:2}}}),
"F27 Friendship":()=>({L:23.56,gy:2.3,cut:[4.6,15.4],p:[3.66,4],body:[[0,.03,-.32,-.4],[.25,.4,-.02,-.76],[1.1,.84,.34,-1.08],[1.9,1.06,.58,-1.24],[2.65,1.2,1.1,-1.3],[4,1.34,1.34,-1.34],[14,1.35,1.35,-1.35],[18.4,.95,1.3,-.52],[21.8,.38,1.14,.42],[23.1,.05,.95,.74]],
 glass:{s0:1.95,s1:2.55,a:76,n:3,wrap:.3},win:[win(4.9,16.0,.99,.28,.38,.5,"oval",[[7.1,7.9]])],door:[[3.95,-1,-.8,.7,1.0],[17.0,-1,-.62,.9,.75]],stripe:[2.9,22.0,-.16,-.03],
 fair:[{st:[[6.9,.05,1.36,1.2],[7.8,.95,1.5,1.0],[9.5,1.12,1.55,1.0],[11.4,.9,1.5,1.0],[13.4,.05,1.33,1.2]],c:"a"}],
 wing:[[0,8.0,3.45,.19,1.5],[3.7,8.0,3.4,.18,1.5],[13.4,9.15,1.55,.13,1.95],[14.5,9.4,1.1,.12,2.0]],wo:{flap:[.76,1.4,9.0],ail:[.77,9.4,13.8],boot:4.5},eng:[[3.6,.95,5.3]],nac:NAC.hang,
 tp:[[0,19.55,2.65,.11,.85],[4.87,20.75,1.2,.1,1.35]],tpo:{boot:1},fin:[[1.2,14.6,22.8],[1.6,17.0,23.1],[2.6,18.7,23.35],[4.6,20.2,23.56],[5.9,21.1,23.4],[6.2,21.6,22.95]],fo:{rud:.62,boot:1},
 gear:{m:{s:9.9,z:3.6,r:.45,n:2,top:.5,brace:1.5},n:{s:2.7,r:.32,n:1}}}),
"L-188 Electra":()=>({L:31.9,gy:3.1,cut:[6.2,20.8],body:[[0,.03,-.32,-.42],[.3,.62,.1,-1.0],[1.2,1.1,.5,-1.4],[2.1,1.37,.78,-1.58],[3.0,1.54,1.42,-1.66],[4.8,1.72,1.73,-1.73],[20.5,1.73,1.73,-1.73],[25,1.26,1.68,-.75],[29.2,.55,1.5,.42],[31.3,.06,1.2,.95]],
 glass:{s0:2.16,s1:2.88,a:76,n:3,wrap:.3},win:[win(6.4,24.2,1.0,.32,.36,.48,undefined,[[9.3,10.4]])],door:[[5.0,-1,-.75,1.1,.85],[22.6,-1,-.6,1.15,.8]],stripe:[3.1,30.2,-.16,-.02],
 wing:[[0,11.0,5.6,.15,-1.15],[1.7,11.1,5.45,.15,-1.0],[14.0,12.5,2.75,.12,.3],[15.09,13.0,2.0,.11,.42]],wo:{flap:[.76,1.9,10.0],ail:[.77,10.4,14.3],boot:2.4},eng:[[4.75,-.05,7.45],[9.45,.38,8.05]],nac:NAC.over,
 tp:[[0,26.1,3.6,.11,1.05],[6.55,27.9,1.75,.09,1.95]],tpo:{boot:1},fin:[[1.5,22.6,30.9],[1.95,24.8,31.2],[3.4,26.8,31.65],[6.2,28.5,31.9],[6.8,29.0,31.75],[7.0,29.6,31.3]],fo:{rud:.62,boot:1},
 gear:{m:{s:13.6,z:4.75,r:.55,n:2,top:-.7},n:{s:3.6,r:.38,n:2}}}),
"Il-18":()=>({L:35.9,gy:3.25,cut:[7.0,23.5],body:[[0,.03,-.62,-.7],[.4,.44,-.28,-1.0],[1.7,.96,.18,-1.42],[2.8,1.28,.56,-1.6],[3.6,1.45,1.22,-1.68],[5.6,1.72,1.72,-1.75],[23.5,1.75,1.75,-1.75],[28.6,1.25,1.7,-.74],[33,.55,1.5,.45],[35.2,.06,1.25,1.0]],
 glass:{s0:2.9,s1:3.55,a:78,n:4,wrap:.3},win:[win(6.6,27.0,1.03,.3,.42,.42,"oval",[[11.9,13.0]])],door:[[7.6,-1,-.75,1.0,.8],[21.9,-1,-.75,1.0,.8]],stripe:[4.0,34.0,-.16,-.02],
 wing:[[0,12.5,5.75,.15,-1.05],[1.7,12.7,5.45,.15,-.95],[5.0,13.15,4.6,.14,-.78],[17.5,15.2,2.05,.11,-.1],[18.7,15.6,1.4,.1,-.04]],wo:{flap:[.76,1.9,12.2],ail:[.77,12.6,17.8],boot:2.4},eng:[[5.1,-.08,9.3],[9.95,.12,10.1]],nac:NAC.over,
 tp:[[0,30.2,3.4,.11,.95],[5.9,31.7,1.75,.09,1.05]],tpo:{boot:1},fin:[[1.5,25.2,34.4],[2.0,28.2,34.8],[3.4,30.5,35.3],[6.2,32.3,35.7],[6.8,32.8,35.6],[7.0,33.4,35.2]],fo:{rud:.6,boot:1},
 gear:{m:{s:15.4,z:5.1,r:.47,n:2,rows:2,top:-.7},n:{s:4.5,r:.36,n:2}}}),
"EMB 120 Brasilia":()=>({L:20,gy:2.15,cut:[4.9,13.4],p:[3.2,4],body:[[0,.03,-.42,-.48],[.45,.3,-.18,-.7],[1.7,.72,.16,-.98],[2.7,.92,.36,-1.06],[3.55,1.02,.9,-1.1],[4.9,1.14,1.14,-1.14],[12.5,1.14,1.14,-1.14],[16,.76,1.1,-.38],[18.7,.28,.98,.4],[19.5,.04,.86,.66]],
 glass:{s0:2.78,s1:3.42,a:80,n:3,wrap:.25},win:[win(5.7,14.0,.8,.3,.3,.4)],door:[[4.95,-1,-.72,.72,.72]],stripe:[3.6,18.4,-.1,0],
 wing:[[0,8.0,3.0,.16,-.82],[1.1,8.1,2.85,.16,-.72],[3.3,8.3,2.4,.15,-.5],[9.3,9.05,1.35,.12,.2],[9.89,9.3,1.0,.11,.27]],wo:{flap:[.76,1.2,6.4],ail:[.77,6.7,9.4],boot:3.9},eng:[[3.3,-.32,5.5]],nac:NAC.dart,
 tp:[[0,17.95,1.85,.1,4.05],[3.47,18.6,1.1,.09,4.05]],tpo:{boot:.3},fin:[[1.0,13.0,19.0],[1.35,15.0,19.2],[2.4,16.3,19.5],[3.9,17.6,19.85],[4.12,17.8,19.85]],fo:{rud:.66,tr:.1,boot:1},
 gear:{m:{s:9.4,z:3.3,r:.4,n:2,top:-.6},n:{s:3.0,r:.25,n:2}}}),
"ATR 42":P=>atr(P,0,0),"ATR 72":P=>atr(P,4.5,0),"ATR EVO":P=>atr(P,4.6,1),"ATR EVO Hybrid":P=>atr(P,.6,1),"Heart ES-30":P=>heart(P,0),"Heart X2":P=>heart(P,3.4),
"DC-6B":()=>douglas(0),"DC-7C":()=>douglas(1),"377 Stratocruiser":()=>strato(),"L-1049 Super Constellation":()=>connie(),
"Sikorsky S-38":()=>s38(),"Sikorsky S-42":()=>s42(),"Martin M-130":()=>m130(),"Boeing 314 Clipper":()=>b314()};
function dc3(){return{L:19.66,gy:2.8,cw:1,cut:[3.9,10.6],body:[[0,.03,-.2,-.3],[.3,.58,.2,-.8],[1.0,.9,.48,-1.04],[1.75,1.03,.62,-1.13],[2.5,1.1,1.14,-1.17],[3.9,1.2,1.28,-1.22,2.15],[9.6,1.2,1.28,-1.22,2.15],[13.2,.94,1.2,-.72],[16.6,.5,1.06,-.04],[18.7,.16,.92,.42],[19.3,.04,.8,.56]],
 glass:{s0:1.82,s1:2.38,a:72,n:2,wrap:.3},side:[[2.72,3.15,.55,.9]],win:[win(4.55,10.3,.96,.3,.5,.44)],door:[[12.1,-1,-.62,.95,1.05]],stripe:[2.7,17.4,-.02,.08],
 wing:[[0,4.72,4.45,.17,-.88],[4.3,4.75,4.35,.16,-.88],[12.9,7.0,1.95,.11,-.12],[14.48,7.6,1.2,.1,.02]],wo:{flap:[.8,1.3,7.2],ail:[.77,7.7,13.6],boot:4.5},eng:[[2.9,-.58,2.6]],nac:NAC.dc3,
 tp:[[0,16.35,2.4,.11,.55],[4.06,17.2,1.2,.09,.55]],tpo:{boot:1},fin:[[.95,15.6,18.8],[1.45,16.6,19.25],[2.4,17.3,19.6],[3.4,17.85,19.6],[3.9,18.3,19.3],[4.05,18.6,19.05]],fo:{rud:.52,boot:1},
 gear:{m:{s:5.3,z:2.85,r:.57,top:-.75},t:{s:17.15,r:.26,drop:.62}}}}
function fokker(){return{L:14.57,gy:2.35,rough:1,cw:0,cut:[3.9,8.6],nose:[-.12,0],body:[[1.15,.56,.45,-.66,2.6],[1.9,.72,.64,-.88,4],[2.7,.78,.76,-.98,6],[3.35,.8,1.06,-1.0,7],[8.4,.78,1.06,-1.0,7],[11.6,.42,.92,-.36,7],[14.0,.08,.78,.3,5]],
 side:[[2.85,3.45,.3,.86]],win:[win(4.4,7.6,.8,.3,.52,.5)],door:[[8.3,-1,-.8,.8,.72]],
 pre:x=>panes(x.part("nose"),x.X,x.F,{s0:2.72,s1:3.3,n:2,a:58,wrap:.05},x.lite),
 wing:[[0,3.45,3.95,.2,1.28],[3,3.5,3.8,.19,1.3],[8.2,3.95,2.9,.14,1.4],[10.0,4.35,2.1,.11,1.43],[10.86,4.85,1.2,.1,1.44]],wo:{rib:0,ail:[.76,6.2,10.0]},
 eng:[[2.55,-.5,2.3,{egg:[[.35,.48,.42,-.46],[1.0,.3,.24,-.3],[1.6,.05,.05,-.1]]}]],
 tp:[[0,12.1,1.85,.09,.86],[2.3,12.45,1.4,.08,.86],[2.7,12.7,1.0,.07,.86]],fin:[[.8,12.1,14.1],[1.15,12.8,14.45],[1.8,13.3,14.57],[2.3,13.6,14.5],[2.5,13.9,14.3]],fo:{rud:.35,r0:0},
 gear:{m:{s:3.35,z:2.25,r:.5,fix:1,w:.09},t:{s:13.2,r:.1,drop:.5,skid:1}},
 more:x=>{const m=x.part("struts","Engine and wheel struts",1,[0,-1.5,0]),y=.5-x.g;x.st(m,[3.05,-.15,2.55],[3.85,1.1,2.55],.06);x.st(m,[3.6,-.3,2.55],[5.6,1.12,2.55],.055);x.st(m,[3.35,y,2.12],[3.15,-.72,2.52],.08);x.st(m,[3.35,y,2.1],[3.2,-.95,.76],.06);x.st(m,[3.35,y,2.1],[5.1,-.98,.76],.055);x.st(m,[3.1,-.5,2.3],[3.1,-.8,.76],.045);x.st(m,[3.05,-.1,2.45],[3.7,1.08,1.1],.045)}}}
function dragon(P,rap){const R=rap;return{L:10.52,gy:1.62,rough:1,cut:[1.75,5.9],body:[[0,.05,-.22,-.38,2.4],[.25,.3,.02,-.6,2.6],[.7,.46,.26,-.7,3],[1.15,.53,.56,-.74,4],[1.75,.58,.82,-.76,5],[5.6,.56,.84,-.74,6],[8.2,.3,.68,-.28,5],[9.9,.07,.56,.1,4]],
 glass:{s0:.5,s1:1.35,a:66,n:3,wrap:.2},side:[[1.3,1.72,.1,.56]],win:[win(2.15,5.3,.58,.34,.46,.42)],door:[[5.95,-1,-.55,.66,.62]],stripe:rap?[.9,9.4,-.12,-.03]:undefined,
 wing:R?[[0,1.95,1.75,.1,.98],[1.9,2.05,1.65,.1,1.02],[6.5,2.6,.85,.08,1.3],[7.31,2.75,.55,.07,1.34]]:[[0,2.0,1.35,.1,.98],[6.4,2.0,1.35,.1,1.16],[7.2,2.2,.95,.08,1.18]],wo:{rib:R?0:.35,ail:[.74,3.6,6.6]},
 low:R?[[0,2.25,1.75,.1,-.68],[1.75,2.35,1.65,.1,-.66],[6.3,2.85,.85,.08,-.3],[7.1,3.0,.55,.07,-.25]]:[[0,2.3,1.35,.1,-.68],[1.7,2.3,1.35,.1,-.68],[6.4,2.3,1.35,.1,-.4],[7.2,2.5,.95,.08,-.36]],lo:{rib:R?0:.35,ail:[.74,3.6,6.4]},nacOn:"lo",
 eng:[[1.78,-.4,.8]],nac:[[.1,1,1.0,1.0],[.5,.7,.6,1.0],[1.05,.06,0,.6]],
 tp:[[0,8.5,1.3,.09,.5],[2.2,8.85,.8,.07,.5]],fin:[[.45,8.2,9.6],[.8,8.75,10.1],[1.3,9.1,10.45],[1.85,9.4,10.4],[2.1,9.7,10.1]],fo:{rud:.45,r0:0},
 gear:{m:{s:2.2,z:1.78,r:.38,fix:1,w:.08},t:{s:9.1,r:.1,drop:.36,skid:0}},
 more:x=>{const m=x.part("struts","Wing struts",1,[0,1.5,0]),B=R?[[4.6,1,2.45,3.0,2.75,3.3]]:[[3.6],[5.9]];
  const lo=x.w.lo,up=x.w.up;for(const[z]of R?[[4.9]]:[[3.5],[5.8]]){for(const u of[.2,.68])x.st(m,[lerp(lo.le(z),lo.te(z),u),lo.y(z)-x.g,z],[lerp(up.le(z),up.te(z),u),up.y(z)-x.g,z],.055,x.C.b);x.wr(m,[lerp(lo.le(z),lo.te(z),.2),lo.y(z)-x.g,z],[lerp(up.le(z),up.te(z),.68),up.y(z)-x.g,z])}
  for(const u of[.2,.68])x.st(m,[lerp(lo.le(1.78),lo.te(1.78),u),-.45,1.78],[lerp(up.le(1.78),up.te(1.78),u),.98,1.78],.05,x.C.b);
  for(const u of[.2,.68])for(const[a,b]of R?[[1.9,4.8]]:[[1.9,3.45],[3.55,5.75]]){x.wr(m,[lerp(lo.le(a),lo.te(a),u),lo.y(a)-x.g,a],[lerp(up.le(b),up.te(b),u),up.y(b)-x.g,b]);x.wr(m,[lerp(lo.le(b),lo.te(b),u),lo.y(b)-x.g,b],[lerp(up.le(a),up.te(a),u),up.y(a)-x.g,a])}
  const t=x.part("spats","Wheel covers",1,[0,-1.2,0]);two(f=>x.fus(t,[[1.35,.03,-.75,-.95],[1.6,.15,-.55,-1.22],[2.1,.2,-.5,-1.34],[2.7,.15,-.5,-1.15],[3.3,.03,-.62,-.8]],x.C.b,{z:f*1.78}))}}}
// Martin 2-0-2 and 4-0-4. d: how much longer than the first one
function martin(L,v){const d=L-21.74,R=1.5,q=s=>s+d;return{L,gy:2.75,cw:1,cut:[4.8,13.5+d],body:[[0,.03,-.32,-.42],[.28,.58,.05,-.95],[1.1,1.02,.42,-1.3],[1.85,1.24,.66,-1.42],[2.6,1.38,1.26,-1.47],[4.2,1.5,1.5,-1.5],[q(12.6),R,R,-R],[q(16.4),1.08,1.45,-.72],[q(19.8),.42,1.28,.36],[q(21.3),.05,1.0,.78]],
 glass:{s0:1.9,s1:2.5,a:74,n:3,wrap:.3},win:[win(4.9,15.2+d,1.02,.3,.42,.44)],door:[[4.0,-1,-.8,.9,.8]],stripe:[2.8,20.2+d,-.14,0],
 wing:[[0,q(6.9)-d*.4,4.3,.17,-1.12],[3.9,q(7.3)-d*.4,3.65,.16,-.95],[12.9,q(8.55)-d*.4,1.9,.12,.35],[14.21,q(8.95)-d*.4,1.25,.11,.52]],wo:{flap:[.78,1.7,8.4],ail:[.77,8.8,13.4],boot:5},eng:[[3.95,-.62,4.2+d*.6]],nac:NAC.big,p:[3.96,3],
 tp:[[0,q(17.6),2.9,.11,1.0],[4.7,q(18.6),1.5,.09,1.75]],tpo:{boot:1},fin:[[1.35,q(14.0),q(20.9)],[1.75,q(16.4),q(21.2)],[3.0,q(18.2),q(21.55)],[5.0,q(19.3),q(21.74)],[5.7,q(19.8),q(21.5)],[5.9,q(20.3),q(21.1)]],fo:{rud:.6,boot:1},
 gear:{m:{s:q(9.3)-d*.4,z:3.95,r:.5,n:2,top:-.7},n:{s:2.9,r:.36,n:2}}}}
// Convair 340 and 440. The 440 has the longer radar nose
function convair(L,v){const d=v?.71:0,q=s=>s+d,R=1.47;return{L,gy:2.85,cw:1,cut:[5.0+d,15+d],body:v?[[0,.03,-.52,-.6],[.35,.42,-.22,-.92],[1.5,.95,.25,-1.3],[2.5,1.22,.6,-1.42],[3.25,1.34,1.22,-1.45],[4.9,R,R,-R],[q(14.2),R,R,-R],[q(18.4),1.08,1.44,-.74],[q(22),.42,1.28,.34],[q(23.7),.05,1.02,.8]]:[[0,.03,-.42,-.5],[.3,.52,-.05,-.95],[1.1,1.0,.34,-1.3],[1.8,1.22,.6,-1.42],[2.55,1.34,1.22,-1.45],[4.2,R,R,-R],[14.2,R,R,-R],[18.4,1.08,1.44,-.74],[22,.42,1.28,.34],[23.7,.05,1.02,.8]],
 glass:{s0:1.86+d,s1:2.46+d,a:74,n:3,wrap:.3},win:[win(5.3+d,16.9+d,1.0,.3,.4,.44)],door:[[4.1+d,-1,-.8,.9,.8]],stripe:[2.9+d,22.6+d,-.14,0],
 wing:[[0,q(8.5),3.75,.17,-1.12],[3.9,q(8.8),3.3,.16,-.92],[14.7,q(10.1),1.6,.12,.2],[16.05,q(10.45),1.05,.11,.34]],wo:{flap:[.78,1.7,9.6],ail:[.77,10,15.2],boot:5},eng:[[3.95,-.6,q(5.5)]],nac:[[.05,1,.98,1.05],[.4,.97,.85,1.1],[.8,.85,.6,.9],[1.15,.62,.35,.55],[1.42,.5,.25,.42]],p:[4.0,3],
 tp:[[0,q(20.3),2.8,.11,1.0],[5.55,q(21.4),1.35,.09,1.6]],tpo:{boot:1},fin:[[1.35,q(16.3),q(23.4)],[1.75,q(18.9),q(23.6)],[3.0,q(20.6),q(23.95)],[4.9,q(21.7),q(24.13)],[5.5,q(22.2),q(23.9)],[5.73,q(22.7),q(23.4)]],fo:{rud:.6,boot:1},
 more:x=>{const w=x.w.up,te=w.te(3.95),m=x.parts;two(f=>{const h=x.part("housing0"+(f>0?"R":"L")),S=te+(te-w.le(3.95))*.42;Air.ringd(h,x.X(S)-.01,0,.001,K.black,I(),-1,6);for(const e of[-.17,.17])rod(h,[x.X(S-.5),x.g-.62,f*3.95+e],[x.X(S+.22),x.g-.64,f*3.95+e],.15,K.hotD,I(),x.lite?6:10)})},
 gear:{m:{s:q(10.9),z:3.95,r:.48,n:2,top:-.7},n:{s:2.9+d,r:.35,n:2}}}}
// the ATR family. d: longer body. evo: the planned new one with sharper nose, winglets and eight blades
function atr(P,d,evo){const a=d*.5,L=22.67+d,q=s=>s+a,t=s=>s+d,hs=evo?(d>2?14.3:13.2):d>2?13.52:12.28,R=1.43;const S={L,gy:2.15,cut:[5.0,13.6+d*.8],
 body:evo?[[0,.03,-.62,-.7],[.45,.36,-.34,-.94],[1.9,.9,.16,-1.26],[3.0,1.2,.72,-1.36],[3.9,1.34,1.2,-1.39],[5.2,R,1.4,-1.4],[t(13.2),R,1.4,-1.4],[t(17.4),1.02,1.35,-.55],[t(20.8),.4,1.18,.48],[t(22.2),.05,1.02,.82]]:[[0,.03,-.56,-.64],[.3,.42,-.26,-.94],[1.35,.92,.18,-1.26],[2.2,1.15,.42,-1.35],[2.95,1.28,1.04,-1.38],[4.3,R,1.4,-1.4],[t(13.2),R,1.4,-1.4],[t(17.4),1.02,1.35,-.55],[t(20.8),.4,1.18,.48],[t(22.2),.05,1.02,.82]],
 glass:evo?{s0:2.45,s1:3.3,a:78,n:3,wrap:.2}:{s0:2.28,s1:2.86,a:78,n:3,wrap:.3},win:[win(5.3,15.3+d,.8,.3,.28,.4,undefined)],door:[[3.9+(evo?.5:0),-1,-.7,.55,1.0],[t(16.6),-1,-.55,1.05,.75]],stripe:[3.1,t(21.0),-.14,-.03],
 fair:[{st:[[q(7.2),.05,1.42,1.3],[q(8.0),.9,1.62,1.0],[q(9.6),1.12,1.72,1.0],[q(11.2),.9,1.6,1.0],[q(13.4),.05,1.38,1.28]],c:"a"},{at:"sponson",n:"Wheel housing",stg:1,st:[[q(7.9),.05,-.85,-1.0],[q(8.7),1.3,-.4,-1.5,2.6],[q(9.6),1.78,-.22,-1.56,2.8],[q(11.9),1.78,-.22,-1.56,2.8],[q(13.2),1.2,-.4,-1.45,2.6],[q(14.4),.05,-.85,-1.0]]}],
 wing:[[0,q(8.35),2.65,.18,1.62],[4.9,q(8.35),2.6,.18,1.62],[hs-1,q(9.1),1.5,.14,1.9],[hs,q(9.35),evo?1.05:1.2,.13,1.93]],wo:{flap:[.74,1.5,8.8],ail:[.75,9.1,hs-.5],boot:4.9,tip:evo?"flat":"round"},eng:[[4.05,1.08,q(5.7)]],nac:NAC.hang,
 tp:[[0,t(19.85),1.95,.1,5.2],[3.66,t(20.45),1.1,.09,5.2]],tpo:{boot:.35},fin:[[1.15,t(14.6),t(21.7)],[1.5,t(16.7),t(21.75)],[2.5,t(18.0),t(21.95)],[4.9,t(19.55),t(22.5)],[5.3,t(19.8),t(22.5)]],fo:{rud:.66,tr:.11,boot:1},
 more:x=>{const m=x.part("fin");x.fus(m,[[t(19.3),.03,5.3,5.12],[t(19.9),.17,5.42,5.0],[t(21.6),.15,5.36,5.02],[t(22.67),.02,5.24,5.14]],x.C.a);if(evo)winglet(x,hs,q(9.35),1.05,1.93,1.15)},
 gear:{m:{s:q(10.75),z:2.05,r:.42,n:2,top:-.9,brace:0,tz:1.5},n:{s:2.4,r:.24,n:2}}};return S}
// a turned-up wing tip
function winglet(x,z,le,c,y,h,lean=14){two(f=>Air.wing(x.part(f>0?"wingR":"wingL"),x.X,[{z:0,le,te:le+c,t:c*.13},{z:h*.25,le:le+c*.22,te:le+c*1.02,t:c*.1},{z:h,le:le+c*.75,te:le+c*1.16,t:c*.05}],{...x.C,w:x.C.a},{fin:1,y0:y+x.g,x:f*(z-.04),g:f,lean,tip:"round",lite:x.lite}))}
function heart(P,d){const t=s=>s+d,q=s=>s+d*.5,hs=14.6+d*.5;return{L:23+d,gy:2.1,cut:[4.9,13.8+d],p:[3.35,7],body:[[0,.03,-.55,-.63],[.4,.38,-.26,-.9],[1.7,.88,.2,-1.2],[2.7,1.14,.66,-1.3],[3.6,1.27,1.14,-1.33],[4.9,1.36,1.34,-1.34],[t(13.6),1.36,1.34,-1.34],[t(18),.95,1.3,-.5],[t(21.3),.36,1.14,.5],[t(22.5),.05,.98,.8]],
 glass:{s0:2.2,s1:3.05,a:80,n:3,wrap:.2},win:[win(5.4,15.4+d,.84,.3,.3,.42)],door:[[4.3,-1,-.7,.9,.75],[t(16.6),-1,-.5,1.0,.75]],stripe:[3.5,t(21.2),-.14,-.03],
 fair:[{st:[[q(7.6),.05,1.38,1.25],[q(8.4),.9,1.58,1.0],[q(9.9),1.1,1.66,1.0],[q(11.6),.85,1.56,1.0],[q(13.8),.05,1.32,1.22]],c:"a"},{at:"sponson",n:"Battery and wheel housing",stg:1,st:[[q(6.9),.05,-.85,-1.0],[q(8.0),1.25,-.5,-1.52,2.8],[q(9.4),1.68,-.3,-1.6,3],[q(12.4),1.68,-.3,-1.6,3],[q(13.9),1.1,-.5,-1.48,2.8],[q(15.2),.05,-.85,-1.0]]}],
 wing:[[0,q(8.6),2.5,.18,1.56],[3.6,q(8.6),2.45,.18,1.58],[hs-1,q(9.55),1.35,.13,2.0],[hs,q(9.85),.95,.12,2.05]],wo:{flap:[.74,1.5,9.4],ail:[.75,9.8,hs-.6],tip:"flat"},eng:[[3.5,1.15,q(6.3)],[7.35,1.3,q(6.75)]],nac:NAC.hang,
 E:{k:"tp",D:.78,L:3.1},tp:[[0,t(20.2),1.85,.1,5.0],[3.7,t(20.8),1.05,.09,5.0]],fin:[[1.15,t(15.4),t(21.9)],[1.5,t(17.2),t(22)],[2.5,t(18.4),t(22.25)],[4.7,t(19.9),t(22.85)],[5.1,t(20.1),t(22.85)]],fo:{rud:.66,tr:.11},
 more:x=>{x.fus(x.part("fin"),[[t(19.7),.03,5.1,4.92],[t(20.3),.16,5.2,4.82],[t(22),.14,5.16,4.84],[t(22.98),.02,5.04,4.95]],x.C.a);winglet(x,hs,q(9.85),.95,2.05,.95)},
 gear:{m:{s:q(11.0),z:1.95,r:.42,n:2,top:-.9,brace:0,tz:1.4},n:{s:2.5,r:.26,n:2}}}}
// DC-6B, and the DC-7C with its longer body, wider wing, radar nose and engines moved out
function douglas(v){const d=v?2.03:0,t=s=>s+d,q=s=>s+d*.55,R=1.59,z1=v?5.35:4.15,z2=v?10.0:8.75,hs=v?19.43:17.9;return{L:v?34.21:32.18,gy:3.35,cw:1,cut:[6.2,t(19.5)],E:v?"r3350":undefined,p:v?[4.27,4]:[3.99,3],
 body:[...(v?[[0,.03,-.5,-.6],[.35,.5,-.12,-1.05],[1.3,1.02,.3,-1.45],[2.2,1.3,.62,-1.6]]:[[0,.03,-.36,-.46],[.28,.62,.08,-1.04],[1.1,1.08,.44,-1.42],[1.95,1.32,.68,-1.58]]),[2.8+d*.1,1.45,1.38,-1.65],[4.5,R,1.68,-1.72],[t(19.2),R,1.68,-1.72],[t(24),1.18,1.62,-.86],[t(28.6),.5,1.44,.3],[t(31),.1,1.2,.84],[t(31.5),.04,1.1,.94]],
 glass:{s0:2.0+d*.11,s1:2.66+d*.1,a:76,n:3,wrap:.3},win:[win(6.0,t(22.6),1.02,.32,.42,.44)],door:[[5.1,-1,-.8,1.0,.9],[t(21.2),-1,-.7,1.05,.9]],stripe:[3.1,t(30.0),-.16,0],
 wing:[[0,q(10.5),v?6.1:5.9,.17,-1.15],[1.6,q(10.6),v?5.95:5.65,.16,-1.0],[v?4.0:1.7,q(10.75),v?5.5:5.6,.16,v?-.72:-.98],[hs-1.6,q(12.45),2.15,.12,v?.85:.72],[hs,q(12.85),1.4,.11,v?1.02:.9]],wo:{flap:[.78,1.8,10.6],ail:[.78,11,hs-.8],boot:2.5},
 eng:[[z1,-.5,q(7.1)],[z2,-.08,q(7.95),[[.05,1,.95,1],[.4,.88,.72,.95],[.75,.55,.4,.62],[1.0,.06,.05,.1]]]],nac:[[.05,1,.98,1.08],[.4,1,.85,1.2],[.75,.8,.5,1.05],[1.02,.4,.2,.65],[1.16,.05,0,.3]],
 tp:[[0,t(26.6),3.45,.11,1.05],[7.0,t(28.3),1.6,.09,1.6]],tpo:{boot:1},fin:[[1.5,t(23.2),t(31.2)],[1.95,t(25.8),t(31.6)],[3.2,t(27.6),t(32.0)],[4.9,t(28.8),t(32.18)],[5.35,t(29.2),t(31.95)],[5.5,t(29.8),t(31.4)]],fo:{rud:.62,boot:1},
 gear:{m:{s:q(13.0),z:z1,r:.6,n:2,top:-.9,w:.3,gap:.6},n:{s:3.3,r:.42,n:v?2:1}}}}
function strato(){return{L:33.63,gy:3.85,E:"r4360",p:[5.0,4],cw:1,cut:[6.4,19.5],
 body:[[0,.05,-.25,-.55],[.25,.85,.55,-1.15],[.9,1.35,1.28,-1.5],[1.8,1.6,1.86,-1.6],[3.0,1.68,2.2,-1.2],[4.6,1.68,2.34,-1.02],[19.5,1.68,2.34,-1.02],[24,1.35,2.28,-.45],[29.3,.55,2.0,.75],[32,.12,1.7,1.25],[32.5,.05,1.6,1.35]],
 fair:[{at:"belly",n:"Lower deck",stg:0,c:"#AEB7BD",st:[[.55,.05,-.6,-.9],[1.2,.9,-.3,-1.72],[2.6,1.3,0,-2.16],[4.6,1.45,.1,-2.3],[18.5,1.45,.1,-2.3],[23,1.05,-.1,-1.5],[26.6,.05,-.05,-.35]]}],
 glass:[{s0:.52,s1:1.12,a:92,n:5,wrap:.25},{s0:1.3,s1:1.78,a:66,n:4,wrap:.25}],win:[win(6.0,24.6,1.0,.98,.36,.44),win(14.9,17.7,1.0,-1.05,.4,.32)],door:[[5.0,-1,-.4,1.5,.95],[22.4,-1,-.3,1.55,.9]],stripe:[2.6,31.0,.42,.6],
 wing:[[0,10.9,5.3,.18,-1.3],[1.8,11.1,5.05,.17,-1.15],[20.0,13.3,2.3,.12,.3],[21.52,13.75,1.5,.11,.42]],wo:{flap:[.76,2,11.6],ail:[.78,12,20.4],boot:2.6},eng:[[4.85,-.75,7.9],[9.85,-.35,8.6]],nac:[[.05,1,.95,1.15],[.35,.95,.8,1.25],[.7,.72,.5,1.05],[1.0,.35,.2,.6],[1.12,.05,0,.3]],
 tp:[[0,27.6,3.7,.11,1.55],[6.6,29.2,1.9,.09,1.75]],tpo:{boot:1},fin:[[2.0,23.6,32.3],[2.5,26.2,32.8],[4.2,28.1,33.4],[6.6,29.5,33.63],[7.4,30.1,33.3],[7.65,30.8,32.5]],fo:{rud:.66,boot:1},
 gear:{m:{s:13.3,z:4.85,r:.7,n:2,top:-1.1,w:.34,gap:.7},n:{s:4.4,r:.45,n:2,top:-2.0}}}}
function connie(){return{L:34.62,gy:3.75,p:[4.62,3],cw:1,cut:[6.0,19.5],body:[[0,.03,-.78,-.88],[.35,.5,-.4,-1.22],[1.3,.96,.06,-1.58],[2.1,1.2,.36,-1.72],[2.9,1.34,.98,-1.78],[4.6,1.55,1.32,-1.84],[7.5,1.72,1.64,-1.82],[12,1.77,1.84,-1.7],[18.5,1.74,1.98,-1.42],[24,1.34,2.04,-.56],[29,.72,1.94,.46],[32.4,.25,1.72,1.06],[33.6,.05,1.5,1.24]],
 glass:{s0:2.16,s1:2.78,a:78,n:4,wrap:.3},win:[win(6.3,24.8,.98,.42,.4,.44)],door:[[5.3,-1,-.75,1.0,.85],[23.2,-1,-.35,1.3,.85]],stripe:[3.1,32.0,-.02,.14],
 wing:[[0,10.9,5.75,.17,-1.15],[1.7,11.1,5.45,.16,-.95],[17.2,13.15,1.95,.12,.82],[18.75,13.6,1.2,.11,1.0]],wo:{flap:[.76,1.9,10.6],ail:[.78,11,17.8],boot:2.5},eng:[[4.75,-.42,7.35],[9.3,.02,8.25,[[.05,1,.95,1.05],[.4,.9,.75,1],[.75,.55,.4,.65],[1.0,.06,.05,.1]]]],nac:[[.05,1,.95,1.12],[.4,1,.8,1.3],[.75,.82,.5,1.15],[1.05,.4,.2,.75],[1.2,.05,0,.35]],
 tp:[[0,29.0,3.0,.11,1.62],[6.6,30.25,1.8,.09,2.27],[6.93,30.3,1.75,.09,2.3]],tpo:{boot:1,tip:"flat"},fin:[[1.7,27.0,33.0],[2.05,28.9,33.5],[2.9,30.3,33.9],[3.6,31.1,33.9],[3.85,31.7,33.5]],fo:{rud:.58,boot:1},fins:[{z:6.9,pts:egg(2.05,1.85,30.0,33.5,1),tr:.1,o:{rud:.58}}],
 gear:{m:{s:13.5,z:4.75,r:.6,n:2,top:-.9,w:.3,gap:.62},n:{s:3.5,r:.42,n:2,top:-1.5}}}}
// ---------- flying boats: y is measured up from the keel. Each one stands on the wheeled cradle it was hauled out on ----------
function cradle(x,sets){const m=x.part("cradle","Hauling wheels",2,[0,-2,0],{bare:1}),F=x.F,g=x.g;for(const[s,z,r,y,n=2]of sets){const zz=z||0;if(!zz){const b=F.bot(s),h=b-r;two(f=>{Air.wheel(m,x.X(s),r,f*(.3+h*.16),r,r*.3);rod(m,[x.X(s),r,f*(.3+h*.16)],[x.X(s-h*.12),b+.15,f*.1],.075,K.steel,I(),6);rod(m,[x.X(s),r,f*(.3+h*.16)],[x.X(s+h*.35),F.bot(s+h*.35)+.12,f*.08],.06,K.steelD,I(),6)});rod(m,[x.X(s),r,-.3-h*.16],[x.X(s),r,.3+h*.16],.07,K.steelD,I(),6)}else two(f=>{for(let i=0;i<n;i++)Air.wheel(m,x.X(s),r,f*(zz+(i-(n-1)/2)*r*.95),r,r*.3);rod(m,[x.X(s),r,f*(zz-r*.7)],[x.X(s),r,f*(zz+r*.6)],.08,K.steelD,I(),6);const h=F.half(s,y+g);rod(m,[x.X(s),r,f*zz],[x.X(s),y+g,f*(h-.04)],.09,K.steel,I(),7);rod(m,[x.X(s),r,f*(zz-r*.4)],[x.X(s),y*.45+g,f*(F.half(s,y*.45+g)*.9)],.07,K.steel,I(),7)})}}
function s38(){return{L:12.32,gy:.58,cw:0,rough:1,cut:[2.9,6.0],p:[2.75,2],hull:{T:[[0,1.02],[.25,1.28],[1.0,1.5],[1.75,1.6],[2.3,2.14],[3.0,2.32],[5.4,2.3],[6.6,1.8],[8.8,1.38]],W:[[0,.1],[.2,.34],[1,.66],[2.2,.8],[5.4,.8],[7.2,.5],[8.8,.08]],r:[[0,.6],[1.5,.82],[5.4,.94],[8.8,.7]],E:2.8,mid:.55,seg:[{a:0,b:5.3,c:[[0,.86],[.5,.66],[1.6,.42],[3,.32],[5.3,.3]],k:[[0,.8],[.5,.42],[1.6,.1],[3,0],[5.3,0]]},{a:5.3,b:8.8,c:[[5.3,.4],[8.8,1.02]],k:[[5.3,.16],[8.8,.82]]}]},
 glass:{s0:1.84,s1:2.3,a:70,n:2,wrap:.2},win:[win(2.75,5.2,.7,1.68,.44,.4)],
 wing:[[0,3.0,2.54,.12,3.6],[9.8,3.0,2.54,.12,3.64],[10.92,3.35,1.6,.1,3.65]],wo:{rib:.5,ail:[.74,6,10.4]},low:[[0,3.55,1.5,.12,1.45],[4.8,3.55,1.5,.12,1.5],[5.48,3.8,1.0,.1,1.5]],lo:{rib:.5},nacOn:"up",
 eng:[[1.95,2.92,2.35,{egg:[[.4,.45,.42,-.42],[1.1,.3,.26,-.28],[1.7,.05,.05,-.06]]}]],
 tp:[[0,10.55,1.6,.08,3.05],[2.9,10.75,1.35,.07,3.05],[3.2,10.95,1.0,.06,3.05]],fins:[{z:1.45,pts:[[2.55,10.4,11.9],[3.0,10.45,12.2],[3.7,10.7,12.32],[4.05,11.0,12.1]],both:0}],
 more:x=>{const b=x.part("booms","Tail booms",1,[-3,0,0]);two(f=>x.fus(b,[[3.6,.05,3.55,3.45],[4.4,.13,3.52,3.22],[6,.14,3.42,3.08],[11.3,.07,2.98,2.78],[11.5,.02,2.92,2.84]],x.C.b,{z:f*1.45}));x.st(b,[8.2,1.4,.15],[9.9,2.9,1.45],.05);x.st(b,[7.2,1.55,.4],[7.4,3.12,1.45],.05);
  const m=x.part("struts","Wing and engine struts",1,[0,1.5,0]);for(const s of[3.35,4.75]){x.st(m,[s,1.48,4.4],[s-.05,3.56,5.4],.06);x.st(m,[s,1.48,1.95],[s-.05,3.56,1.95],.06);x.st(m,[s,2.2,.6],[s-.05,3.56,1.2],.055)}x.st(m,[4.75,1.48,4.4],[3.3,3.56,5.4],.04);x.wr(m,[3.4,1.5,2],[3.3,3.5,5.3]);x.wr(m,[4.7,1.5,2],[4.7,3.5,5.3]);x.wr(m,[3.4,1.5,4.3],[3.3,3.5,2]);x.st(m,[4.1,3.56,7.6],[4.0,1.5,4.9],.05);
  const t=x.part("floats","Wing floats",1,[0,-1.5,0]);Air.float(t,x.X,3.0,5.2,1.05+x.g,.5,.24,4.75,x.C.b);for(const s of[3.6,4.5])x.st(t,[s,1.0,4.75],[s+.1,1.45,4.75],.045)},
 gear:{m:{s:4.3,z:1.28,r:.42,fix:1,w:.09},t:{s:7.9,r:.14,drop:.42}},
 last:x=>{const u=x.part("undercart","Wheel struts",1,[0,-1,0]),y=.42-x.g;x.st(u,[4.3,y,1.18],[4.2,1.42,1.5],.07);x.st(u,[4.3,y,1.16],[4.2,.42,.74],.06);x.st(u,[4.3,y,1.16],[5.1,.45,.7],.05)}}}
function s42(){return{L:20.95,gy:.55,cw:1,cut:[4.9,11.6],p:[3.5,3],hull:{T:[[0,1.75],[.25,2.1],[1.2,2.5],[2.7,2.8],[3.3,3.34],[4.2,3.6],[10.5,3.6],[14.5,3.36],[20.2,3.1]],W:[[0,.12],[.25,.5],[1.2,1.05],[3,1.42],[5,1.5],[10.5,1.48],[14.5,1.08],[18,.52],[20.2,.1]],r:[[0,.6],[2,.8],[5,.94],[11,.94],[20.2,.7]],E:2.6,mid:.58,seg:[{a:0,b:9.5,c:[[0,1.5],[.4,1.25],[1.5,.94],[3,.72],[5,.6],[9.5,.56]],k:[[0,1.4],[.4,.95],[1.5,.42],[3,.12],[5,0],[9.5,0]]},{a:9.5,b:14.6,c:[[9.5,.74],[14.6,1.14]],k:[[9.5,.2],[14.6,.66]]},{a:14.6,b:20.2,c:[[14.6,1.5],[20.2,2.78]],k:[[14.6,1.2],[20.2,2.62]]}]},
 glass:{s0:2.78,s1:3.32,a:72,n:3,wrap:.3},win:[win(5.3,13.4,1.15,2.3,.5,.44)],door:[[12.4,-1,1.6,3.0,.02]],stripe:[2.2,18.8,1.62,1.74],
 wing:[[0,5.3,4.15,.16,5.0],[12.4,5.3,4.15,.14,5.12],[15.6,5.75,3.1,.12,5.15],[17.3,6.4,1.8,.1,5.17],[18.01,6.9,.7,.09,5.17]],wo:{tip:"flat",flap:[.78,1.4,9],ail:[.78,9.3,15.4]},
 eng:[[2.55,5.02,3.5],[6.45,5.06,3.5]],nac:[[.02,1,.95,1],[.25,.8,.75,.85],[.5,.06,.1,.1]],
 tp:[[0,17.3,2.45,.09,4.1],[4.0,17.5,2.1,.08,4.1],[4.7,17.9,1.4,.07,4.1]],fins:[{z:2.5,pts:[[3.5,17.6,19.9],[4.1,17.3,20.5],[5.2,17.7,20.95],[6.1,18.5,20.7],[6.3,18.9,20.3]],both:1,o:{rud:.5}}],
 more:x=>{const p=x.part("pylon","Wing mount",1,[0,2,0]);x.fus(p,[[4.7,.05,4.4,3.5],[5.5,.5,4.95,3.3,2.6],[8.6,.45,4.9,3.3,2.6],[10.0,.05,4.6,3.5]],x.C.b);
  const m=x.part("struts","Wing and tail struts",1,[0,1,0]);for(const s of[6.1,8.2]){x.st(m,[s,1.5,1.44],[s+.1,4.9,7.6],.1);x.st(m,[s,3.1,1.3],[s+.1,4.85,2.55],.07)}x.st(m,[6.1,1.5,1.44],[8.3,4.9,7.6],.05);
  x.fus(m,[[17.2,.03,4.0,3.2],[17.9,.2,4.1,3.0],[19.2,.14,4.05,2.95],[19.9,.02,3.9,3.1]],x.C.b);x.st(m,[18.0,2.9,.42],[18.0,4.05,2.5],.06);x.st(m,[19.0,3.0,.28],[19.0,4.05,2.5],.055);
  const t=x.part("floats","Wing floats",1,[0,-2,0]);Air.float(t,x.X,5.3,9.3,2.1+x.g,.85,.42,10.4,x.C.b);for(const s of[6.3,8.1]){x.st(t,[s,2.0,10.4],[s+.2,4.95,10.4],.075);x.st(t,[s,2.0,10.4],[s+.2,4.95,8.4],.06)}x.wr(t,[6.3,2.05,10.4],[8.3,4.9,10.4])},
 gear:{},last:x=>cradle(x,[[7.6,1.95,.42,1.35],[16.6,0,.3]])}}
function m130(){return{L:27.7,gy:.6,cw:1,cut:[5.6,15.2],p:[3.5,3],hull:{T:[[0,2.35],[.3,2.75],[1.5,3.3],[3.4,3.62],[4.0,4.2],[5.0,4.5],[7.5,4.72],[12,4.72],[15,4.42],[20,4.1],[26.6,3.85]],W:[[0,.14],[.3,.62],[1.5,1.2],[4,1.56],[6.5,1.66],[14,1.62],[19,1.15],[24,.52],[26.6,.12]],r:[[0,.6],[2.5,.82],[6,.95],[14,.95],[26.6,.7]],E:2.6,mid:.58,seg:[{a:0,b:12.6,c:[[0,2.0],[.5,1.66],[2,1.2],[4,.9],[6.5,.74],[12.6,.7]],k:[[0,1.9],[.5,1.3],[2,.58],[4,.16],[6.5,0],[12.6,0]]},{a:12.6,b:20.4,c:[[12.6,.9],[20.4,1.75]],k:[[12.6,.24],[20.4,1.3]]},{a:20.4,b:26.6,c:[[20.4,2.0],[26.6,3.5]],k:[[20.4,1.7],[26.6,3.35]]}]},
 glass:{s0:3.48,s1:4.05,a:72,n:3,wrap:.3},win:[win(6.6,8.0,1.3,2.9,.6,.52),win(13.4,19.6,1.55,2.95,.6,.52)],door:[[12.3,-1,2.1,3.75,.02]],stripe:[2.6,25.2,2.1,2.24],
 wing:[[0,6.9,5.6,.17,5.0],[8.6,6.95,5.3,.15,5.28],[17.6,8.1,3.3,.12,5.58],[19.85,8.8,1.9,.1,5.64]],wo:{flap:0,ail:[.78,9.6,18.6]},
 eng:[[4.0,5.12,4.55],[8.3,5.26,4.6]],nac:[[.02,1,.95,1],[.25,.82,.78,.85],[.55,.06,.1,.1]],
 tp:[[0,22.9,3.2,.09,4.55],[5.4,23.5,2.2,.08,4.65],[6.1,23.8,1.6,.07,4.66]],fin:[[3.85,21.6,26.9],[4.6,22.9,27.3],[5.8,23.9,27.65],[6.6,24.5,27.6],[7.1,25.1,27.2],[7.25,25.6,26.8]],fo:{rud:.58},
 more:x=>{const p=x.part("pylon","Wing mount",1,[0,2,0]);x.fus(p,[[5.9,.06,4.6,4.3],[7.3,1.1,5.1,3.9,2.8],[11,1.0,5.05,3.9,2.8],[13.2,.05,4.65,4.3]],x.C.a);
  two(f=>{const m=x.part("seawing"+(f>0?"R":"L"),(f>0?"Right":"Left")+" sea wing",1,[0,0,f*3]),S=[[1.2,7.3,5.4,.22],[3.6,7.7,4.6,.2],[4.5,8.1,3.7,.17]].map(([z,le,c,t])=>({z,le,te:le+c,t:c*t,y:1.55+x.g+(z-1.2)*.07}));Air.wing(m,x.X,S,{...x.C,w2:mix(x.C.b,"#3B434A",.3)},{side:f,lite:x.lite,tip:"round",up:1.05})});
  const m=x.part("struts","Wing and tail struts",1,[0,1,0]);for(const s of[8.6,10.9]){x.st(m,[s,1.95,3.9],[s+.05,5.1,7.0],.11)}x.st(m,[23.9,3.1,.6],[24.0,4.58,3.0],.07);x.st(m,[25.1,3.35,.4],[25.1,4.58,3.0],.06)},
 gear:{},last:x=>cradle(x,[[9.9,2.1,.45,1.2],[21.6,0,.34]])}}
function b314(){return{L:32.31,gy:.65,cw:1,E:"r2600",p:[4.26,3],cut:[6.6,19.2],hull:{T:[[0,3.5],[.25,3.84],[.8,4.1],[2.1,4.5],[4.55,4.9],[5.6,5.5],[6.3,5.68],[8.5,5.76],[17.6,5.68],[25.6,5.5],[30,5.48],[32.1,5.3]],W:[[0,.2],[.25,.62],[.8,.96],[2.7,1.42],[5.1,1.74],[7.5,1.88],[10,1.93],[18.4,1.93],[22,1.74],[24.6,1.5],[27.2,1.14],[30.3,.5],[32.1,.1]],r:[[0,.8],[6,.95],[14.35,.95],[20,.84],[26,.74],[32.1,.7]],E:2.35,mid:.62,
  seg:[{a:0,b:14.35,c:[[0,3.05],[.3,2.62],[1.1,2.1],[2.4,1.59],[4.1,1.12],[6.1,.84],[14.35,.77]],k:[[0,2.95],[.3,2.3],[1.06,1.43],[2.4,.71],[3.8,.26],[6.1,.03],[14.35,0]]},{a:14.35,b:32.1,c:[[14.35,1.25],[18,1.63],[22,2.14],[30.9,4.55],[32.1,5.05]],k:[[14.35,.95],[18,1.2],[22,1.62],[30.9,4.23],[32.1,4.85]]}]},
 glass:{s0:4.72,s1:5.5,a:66,n:4,wrap:.35},side:[[5.5,6.0,4.66,5.02],[6.12,6.6,4.66,5.02],[6.72,7.2,4.66,5.02]],win:[win(3.6,15.6,2.4,3.78,.4,.32),win(4.75,5.5,.75,2.32,.6,.64),win(8.95,9.7,.75,2.42,.6,.64),win(14.5,15.25,.75,2.62,.6,.64),win(16.85,17.6,.75,3.2,.6,.64),win(19.1,19.85,.75,3.2,.6,.64),win(21.45,22.2,.75,3.5,.6,.64),win(23.85,24.6,.75,3.75,.6,.64)],door:[[12.15,-1,2.0,3.75,.9]],stripe:[6.4,30.6,4.26,4.42],
 wing:[[0,8.08,9.75,.166,5.08],[20.7,12.47,2.95,.12,6.74],[22.3,13.1,1.9,.11,6.86],[23.16,13.9,.6,.1,6.93]],wo:{tip:"flat",flap:[.8,2,12],ail:[.8,12.3,20.7]},
 eng:[[4.15,5.34,6.75],[8.5,5.72,7.05]],nac:[[.05,1,1,1],[.18,1,.98,1],[.34,.85,.8,.9],[.56,.06,.05,.15]],
 tp:[[0,26.57,5.6,.095,5.72],[5.8,28.94,3.2,.08,5.84],[6.96,30.2,1.2,.06,5.86]],tpo:{tip:"flat"},fin:[[5.3,26.9,32.1],[6.3,27.7,32.31],[7.4,28.75,32.1],[8.5,29.7,31.45],[8.85,30.1,31.1],[9.04,30.45,30.75]],fo:{rud:.6},fins:[{z:6.2,pts:egg(6.37,2.14,28.8,32.25,1),tr:.08,o:{rud:.58}}],
 more:x=>{{const m=x.part("keel","Rear keel",0,[0,-3,0]),c=mix(x.C.b,"#3B434A",.35),B=[],id=I(),bw=s=>lerp(1.78,.08,Math.pow((s-14.35)/8.25,1.5)),bk=s=>lerp(.3,1.3,(s-14.35)/8.25)+x.g;for(let i=0;i<=(x.lite?6:16);i++)B.push(lerp(14.35,22.6,i/(x.lite?6:16)));for(const f of[1,-1]){m.grid(B.map(s=>[[x.X(s),bk(s),0],[x.X(s),bk(s)+.22*bw(s),f*bw(s)]]),i=>[x.X(B[i]),9,0],()=>c,id);m.grid(B.map(s=>[[x.X(s),bk(s)+.22*bw(s),f*bw(s)],[x.X(s),x.F.bot(s)+.3,f*bw(s)]]),i=>[x.X(B[i]),bk(B[i])+.3,0],()=>c,id)}}two(f=>{const m=x.part("seawing"+(f>0?"R":"L"),(f>0?"Right":"Left")+" sea wing",1,[0,0,f*3]),S=[[1.5,9.75,6.35,.19],[4.9,10.35,4.9,.17],[5.87,11.2,3.2,.15]].map(([z,le,c,t])=>({z,le,te:le+c,t:c*t,y:1.5+x.g+(z-1.4)*.03}));Air.wing(m,x.X,S,{...x.C,w2:mix(x.C.b,"#3B434A",.3)},{side:f,lite:x.lite,tip:"round",up:1.1});if(!x.lite)m.quad([x.X(10.9),1.5+x.g+.66,f*1.9],[x.X(13.4),1.5+x.g+.66,f*1.9],[x.X(13.4),1.5+x.g+.58,f*4.9],[x.X(10.9),1.5+x.g+.58,f*4.9],K.line,I(),[0,1,0])})},
 gear:{},last:x=>cradle(x,[[11.6,2.5,.5,1.4],[24.6,0,.36]])}}
// ---------- player designs: the same description, worked out from year, size, engines and layout ----------
const NOSE={
 mid:{p:[[0,.03,-.17,-.25],[.25,.5,.17,-.66],[.83,.76,.4,-.86],[1.5,.87,.52,-.94],[2.05,.93,.95,-.97],[3.2,1,1.05,-1]],g:[1.53,1.98]},
 post:{p:[[0,.02,-.24,-.3],[.18,.4,.05,-.66],[.7,.69,.28,-.9],[1.24,.84,.44,-.97],[1.75,.92,.86,-1],[2.85,1,1.03,-1]],g:[1.27,1.7]},
 tp:{p:[[0,.02,-.19,-.24],[.17,.36,.06,-.58],[.7,.64,.29,-.81],[1.22,.8,.45,-.92],[1.74,.89,.82,-.96],[2.8,1,1,-1]],g:[1.25,1.68]},
 mod:{p:[[0,.02,-.39,-.45],[.21,.3,-.18,-.66],[.94,.64,.13,-.88],[1.54,.8,.29,-.94],[2.06,.9,.73,-.97],[3,1,.98,-.98]],g:[1.58,2.02]},
 neu:{p:[[0,.02,-.43,-.49],[.31,.25,-.24,-.66],[1.33,.63,.11,-.88],[2.1,.84,.5,-.95],[2.73,.94,.84,-.97],[3.64,1,.98,-.98]],g:[1.72,2.3]},
 big:{p:[[0,.02,-.3,-.35],[.15,.28,-.02,-.56],[.6,.58,.32,-.82],[1.1,.77,.6,-.93],[1.8,.92,.85,-.98],[3.3,1,1,-1]],g:null}};
const RAB=curve([[1,.78],[2,1.0],[3,1.2],[4,1.45],[5,1.7],[6,1.95],[8,2.55],[10,3.05],[14,3.6]]);
// fin outlines, in shares: [height, front, back] of the fin's own height and root chord, from its own back edge
const FIN={
 old:[[0,-1,-.3],[.22,-.72,-.06],[.6,-.5,0],[.88,-.3,-.03],[1,-.14,-.08]],
 mid:[[0,-1.25,-.22],[.16,-.92,-.06],[.45,-.66,0],[.78,-.42,-.02],[.95,-.27,-.12],[1,-.18,-.14]],
 post:[[0,-1.5,-.12],[.1,-1.02,-.06],[.37,-.7,-.02],[.8,-.43,0],[.95,-.32,-.05],[1,-.2,-.1]],
 sq:[[0,-1.6,-.14],[.09,-1.1,-.1],[.34,-.78,-.04],[.86,-.44,0],[.97,-.36,-.03],[1,-.28,-.08]],
 tee:[[0,-1.62,-.15],[.08,-1.18,-.14],[.32,-.9,-.1],[.9,-.58,0],[1,-.53,0]],
 swept:[[0,-1.45,-.3],[.1,-1.14,-.27],[.5,-.78,-.14],[.93,-.46,-.02],[1,-.38,0]]};
const finOf=(k,y0,h,c,s1)=>FIN[k].map(([a,f,b])=>[y0+a*h,s1+f*c,s1+b*c]);
function gen(P){const Y=P.yr,L=P.L,E=Air.engOf(P),tp=E.k==="tp",rad=E.k==="rad",cfg=P.cfg||0,ne=Math.max(1,Math.min(8,P.ne||2)),bi=(P.wing===6||P.bi)&&cfg===0,old=Y<1930,mid=Y<1946,pr=E.p[0]/2,D=E.D,lw=P.wing>0&&P.wing<6?P.wing:0;
 const canard=cfg===5||P.canard&&!cfg,box=cfg===2||P.box,d8=cfg===3,twin=cfg===4||P.twin;if(cfg===1||cfg===6)return bwb(P,E,pr);
 const seats=twin?P.seats/2:P.seats,ab=seats*.84/(L*.64),R=Math.max(cl(RAB(Math.max(1,ab)),L/32,L/11.5)*(old?.92:1),ne%2===1&&!twin?D*(rad?.58:.66):0),two2=seats>500,wR=d8?R*1.3:R,hR=two2?R*1.14:d8?R*.98:R;
 const oddC=twin&&ne%2===1,nEng=ne%2===1&&!twin,pairs=Math.floor(ne/2),push=canard,swept=!old&&!mid&&L>50&&tp,big=(R>2.25||L>50)&&!old;
 const high=!canard&&!box&&!bi&&!d8&&!twin&&!swept&&(old||lw===4||tp&&L<48&&(ne<=3||Y>=1990)),tw=!canard&&(Y<1946||nEng&&Y<1951);
 const S={L,rough:old?1:0,cw:rad?old?0:1:undefined,win:[],door:[],gear:{}};
 // ----- body -----
 const lt=old?L*.42:cl(R*5.6,L*.24,L*.38),box4=old||bi&&Y<1936;let nl,gl;
 const end=box4?[[L-lt,.98*R,1.12*R,-1.05*R,6],[L-lt*.45,.56*R,.98*R,-.5*R,6],[L-lt*.1,.14*R,.82*R,.2*R,5],[L-lt*.04,.05*R,.74*R,.34*R,4]]:taper(L-L*.015,1,lt,.62,.45).map(([s,w,t,b])=>[s,w*(d8?lerp(wR,wR*.9,cl((s-L+lt)/lt*1.4,0,1)):R),t*hR*(two2&&0?1:1),b*hR]);
 if(box4){if(nEng){nl=R*2.6;S.body=[[R*1.3,.72*R,.5*R,-.72*R,3],[R*2.3,.92*R,.68*R,-.98*R,5],[R*3.15,.98*R,Y<1926?.9*R:1.06*R,-1.04*R,6],[R*4,1*R,1.12*R,-1.05*R,6],...end];if(Y<1926)S.pit=[[R*3.1,.8,.42]];else gl=[R*2.35,R*3.05]}
  else{S.body=[[0,.06*R,-.1*R,-.3*R,2.4],[.3*R,.62*R,.32*R,-.78*R,2.8],[1.1*R,.88*R,.66*R,-1*R,4],[2*R,.96*R,Y<1926?.96*R:.74*R,-1.04*R,5],[2.9*R,1*R,1.12*R,-1.05*R,6],...end];if(Y<1926)S.pit=[[Math.max(1.3,R*1.35),.9,Math.min(.5,R*.5)]];else gl=[R*2.05,R*2.75]}}
 else{const k=nEng?"mid":big?"big":tp?Y<1980?"tp":Y<2015?"mod":"neu":mid?"mid":"post",N=NOSE[k],kl=big?1:1;
  if(nEng){S.body=[[R*1.35,.7*R,.5*R,-.7*R,2.2],[R*2.2,.88*R,.68*R,-.9*R],[R*2.95,.96*R,1.0*R,-.98*R],[R*4.2,R,1.04*R,-R],...end];gl=[R*2.4,R*2.88]}else{S.body=[...N.p.map(([s,w,t,b])=>[s*R*(d8?.9:1),w*wR,t*hR,b*hR,d8?2.3:2]),...end];gl=N.g?[N.g[0]*R,N.g[1]*R]:[R*.78,R*.78+.8]}}
 if(gl&&gl[1]-gl[0]>.95){const q=(gl[1]-gl[0]-.95)*.45;gl=[gl[0]+q,gl[0]+q+.95]}
 if(nEng){const lim=(rad?1.3:tp?E.L*.42:E.L*.7)+.35;S.body=S.body.map(([s,...r])=>[s<L*.5?s+Math.max(0,lim-R*.9):s,...r]);if(gl)gl=gl.map(s=>s+Math.max(0,lim-R*.9));if(S.pit)S.pit[0][0]+=Math.max(0,lim-R*.9);S.nose=[-.12*R,.02];const rn=D*.5*(rad?.99:.9),yn=-.12*R;S.body=S.body.map(r=>r[0]<lim+R*2?[r[0],Math.max(r[1],rn),Math.max(r[2],yn+rn),Math.min(r[3],yn-rn),r[4]]:r)}
 if(gl)S.glass={s0:gl[0],s1:gl[1],a:box4?60:big?62:74,n:big?3:tp||!mid?3:2,wrap:box4?.08:.3};
 const c0=(gl?gl[1]:S.pit?S.pit[0][0]+.6:R*3)+R*.5,c9=L-lt*.66;
 // ----- wing -----
 const t01=(a,b)=>cl((L-a)/(b-a),0,1),rat=(bi?lerp(1.3,1.05,t01(15,40)):old?lerp(1.45,1.1,t01(15,42)):mid?lerp(1.46,1.15,t01(18,46)):swept?.92:tp?lerp(1.22,.93,t01(20,38)):lerp(1.34,1.02,t01(20,46)))*(lw===4?1.28:lw===3?1.1:lw?1.03:1)*(box?.94:twin?1.15:1),AR=box?7.4:bi?7.2:old?6.6:mid?8.4:swept?8.6:tp?11:9.8;
 const zf=twin?R+1+(oddC||ne<3?pr:pr*2+.3):0,z1=(twin?pr+.55:Math.max((high&&!old?R*.98:wR)+pr+.4,rat*L/2*.25)),out=twin?zf+R+pr+.6:0,stepz=pr*2+Math.max(.45,pr*.28);let Z=[];
 if(twin){const k=pairs;if(k<1)Z=[];else if(k===1||oddC)for(let i=0;i<k;i++)Z.push(out+i*stepz);else{Z=[z1];for(let i=1;i<k;i++)Z.push(out+(i-1)*stepz)}}else for(let i=0;i<pairs;i++)Z.push(z1+i*Math.max(stepz,i===1&&pairs===2?rat*L/2*.27:0));
 const hs=Math.max(rat*L/2,(Z.length?Z[Z.length-1]:0)+pr+.9+(twin?3:0)),c=Math.min(2*hs/AR,L*.2)*(bi?.98:1),ct=bi?c:old?c*.72:2*c*.3,cr=bi?c:old?c*1.22:2*c*.7,sw=(swept?32:canard?17:box?24:bi?0:old?2.5:mid?9:5)*RAD,T=Math.tan(sw),dh=Math.tan((high?1.5:swept?3:bi?1.5:6)*RAD);
 const q=canard?.68:box?.34:nEng&&old?.31:old?.34:mid||tw?.345:swept?.46:tp?.42:.405,mz=hs*.42,mc=lerp(cr,ct,.42),le0=q*L-.25*mc-T*mz,yw=high?hR*(old?1.14:1.12):-hR*.7,tip=lw===2?"flat":"round",raked=lw===3||lw===5;
 const le=z=>le0+T*z+(swept&&z<hs*.3?0:0),ch=z=>lerp(cr,ct,z/hs),yz=z=>yw+(twin?Math.max(0,z-zf):z)*dh;
 const pts=bi?[[0,le0,c,.1,0],[hs*.92,le0,c,.1,0],[hs,le0+c*.1,c*.78,.08,0]]:raked?[[0,le0,cr,.15,yz(0)],[hs*.88,le(hs*.88),ch(hs*.88),.11,yz(hs*.88)],[hs,le(hs)+ct*.45,ct*.5,.09,yz(hs)]]:[[0,le0,cr,old?.2:.155,yz(0)],[hs*.5,le(hs*.5),ch(hs*.5),old?.17:.135,yz(hs*.5)],[hs*.93,le(hs*.93),ch(hs*.93),.11,yz(hs*.93)],[hs,le(hs)+ct*.12,ct*.8,.1,yz(hs)]];if(twin)pts.splice(1,0,[zf,le(zf),ch(zf),.14,yz(zf)]);
 const boot=!old&&Y<2000?(Z.length?Math.min(Z[Z.length-1]+D*.7,hs*.8):wR+.3):0;
 if(bi){const gap=Math.max(c*1.08,hR*2.1,old&&Z.length?pr*2+.1:0),yl=-hR*.96,yu=yl+gap;S.wing=pts.map(r=>[...r.slice(0,4),yu+r[0]*.008]);S.low=pts.map(r=>[r[0]*.97,r[1]+c*.16,r[2],r[3],yl+Math.max(0,r[0]-wR)*.035]);S.wo={rib:old?.5:0,ail:[.74,hs*.6,hs*.94]};S.lo={rib:old?.5:0,ail:[.74,hs*.6,hs*.9]};S.nacOn="lo";S.bi={yl,yu,c,gap}}
 else{S.wing=pts;S.wo={tip:raked?"round":tip,flap:lw===5?0:[.77,(twin?0:wR)+.3,hs*.58],ail:lw===5?0:[.77,hs*.62,hs*.93],boot,spoil:tp&&Y>1975?[.55,hs*.3,hs*.56]:0}}
 // ----- engines -----
 const over=tp&&!high,ye=z=>bi?old?(S.bi.yl+S.bi.yu)/2-.1:S.bi.yl+D*.3:high?old?yz(z)-D*.12-.1:yz(z)-D*.52:tp?swept?yz(z)+D*.12:yz(z)+D*.5:yz(z)+(rad?D*.3:D*.18),ahead=rad?1.3+Math.max(.75,R*.62)*(old?.5:1):tp?E.L*(high?.76:swept?.72:.9):E.L+.35;
 S.eng=Z.map(z=>[z,ye(z),push?le(z)+ch(z)+.55:bi&&old?le0-.5:le(z)-ahead]);S.push=push;if(oddC)S.odd=[[0,ye(0),le(0)-ahead,'C','Center engine']];
 if(!push){if(bi&&old)S.nac={egg:[[.5,D*.5,D*.46,-D*.48,2.2],[1.8,D*.44,D*.42,-D*.44],[3.2,.06,.1,-.1]]};else S.nac=high?old?[[.02,1,.95,1],[.25,.85,.8,.95],[.6,.07,.1,.3]]:NAC.hang:tp?swept?[[0,1,1,1],[.3,.95,.85,1.1],[.65,.8,.5,1.15],[1,.5,.2,.9],[1.22,.06,0,.4]]:NAC.over:mid?NAC.dc3:NAC.big}
 // ----- standing height and wheels -----
 const yB=Math.min(...S.eng.map(e=>e[1]),nEng?S.nose[0]:99),clr=tw||old?.4:.55;let gy=Math.max((S.eng.length||nEng?pr-yB+clr:0),hR*1.05+(high&&!old?cl(R*.55,.7,1.3):cl(R*.5,.65,1.5)),bi?hR*.96+.9:0);if(!Number.isFinite(gy))gy=hR*1.05+.9;S.gy=gy;
 const wr=cl(L*(mid&&!old?.026:.02),.36,mid&&!old?1.05:.72)*(old?1.1:1),zg=high&&!old?Y<1980&&Z.length?Z[0]:wR*1.1:Z.length?(twin?zf:Z[0]):wR+1.2,sg=tw||old?le(zg)+(bi?c*.08:ch(zg)*.13):le(zg)+ch(zg)*(swept?.72:.56);S.sg=sg;
 const nW=L>22?2:1,rows=tw?1:L>62?3:L>38?2:1;
 if(old||bi&&Y<1936){const two4=L>24,zz=pairs?Z[0]:Math.max(1.1,wR+.35);S.gear.m={s:sg,z:zz,r:wr,fix:1,w:wr*.17,dz:two4?[-wr*.85,wr*.85]:[0]};S.fixz=zz;if(canard)S.gear.n={s:R*2.2,r:wr*.8,n:1};else S.gear.t={s:L-lt*.2,r:.12,drop:Math.max(.45,wr),skid:Y<1926?1:0};if(Y>=1926&&!canard)S.gear.t.r=.22}
 else{const top=high?Y<1980&&Z.length?S.eng[0][1]:-hR*.55:S.eng.length&&!twin?S.eng[0][1]-D*.1:yz(zg);S.gear.m={s:sg,z:zg,r:wr,n:nW,rows,top,brace:high&&Y>=1980?0:undefined,tz:high&&Y>=1980?wR*.75:undefined};if(L>62&&!twin){S.gear.m=[S.gear.m,{s:sg+wr*3,z:wR*.45,r:wr,n:2,rows:2,top:-hR*.6}]}
  if(tw){const ts=L-lt*.34,bt=gy+curve(end.map(r=>[r[0],r[3]]))(ts),mx=(gy-hR-.3)/Math.max(1,L-lt*.92-sg)*(ts-sg);S.gear.t={s:ts,r:cl(L*.014,.18,.4),drop:Math.max(cl(L*.032,.45,1.1),bt-mx)}}else S.gear.n={s:nEng?Math.max(ahead,R*2.3):R*(big?1.6:1.75),r:wr*.7,n:L>22?2:1}}
 if(high&&!old){S.fair=[{st:[[le0-cr*.35,.05,hR*.97,hR*.85],[le0,R*.62,yw+.02,hR*.7],[le0+cr*.5,R*.8,yw+.12,hR*.7],[le0+cr*1.05,R*.6,yw,hR*.7],[le0+cr*1.8,.05,hR*.97,hR*.88]],c:"a"}];if(Y>=1980)S.fair.push({at:"sponson",n:"Wheel housing",stg:1,st:[[sg-R*2.1,.05,-hR*.6,-hR*.72],[sg-R*1.4,wR*.92,-hR*.32,-hR*1.06,2.6],[sg-R*.7,wR*1.24,-hR*.16,-hR*1.1,2.8],[sg+R*.7,wR*1.24,-hR*.16,-hR*1.1,2.8],[sg+R*1.5,wR*.86,-hR*.32,-hR*1.04,2.6],[sg+R*2.4,.05,-hR*.6,-hR*.72]]})}
 else if(!old&&!bi&&!twin&&!mid)S.fair=[{st:[[le0-cr*.28,.06,-hR*.5,-hR*.7],[le0+cr*.1,wR*.84,-hR*.3,-hR*1.04,2.3],[le0+cr*.85,wR*.84,-hR*.3,-hR*1.05,2.3],[le0+cr*1.35,.06,-hR*.5,-hR*.72]]}];
 // ----- tail -----
 const style=old?"old":mid?"mid":swept||Y>=1995&&!tp?"swept":tp?high&&Y>=1980?"tee":"sq":E.id==="r4360"||Y>=1958?"sq":"post",hf=L*(old?.12:mid?.155:swept?.15:tp?high?lerp(.2,.15,t01(20,38)):lerp(.2,.145,t01(22,44)):lerp(.172,.125,t01(20,46))),y0=(box4?.76:.86)*hR,cf=hf*(style==="tee"?.92:old?1.05:style==="swept"?1.05:.95),hsT=hs*(swept?.36:old||mid?.29:tp&&high?.29:lerp(.34,.4,t01(20,44))),cT=hsT*(old?.68:.56),tT=Math.tan((swept?30:old?5:12)*RAD),yT=(box4?.8:.55)*hR;
 const conn=E.id==="r3350"&&ne===4&&!twin&&cfg===0,twinT=Y>=1930&&Y<1946&&ne===2&&L<16&&!bi;
 S.tp=[[0,L-cT*1.25,cT,.1,yT],[hsT*.9,L-cT*1.25+tT*hsT*.9,cT*.62,.09,yT+hsT*(old||mid?0:.09)],[hsT,L-cT*1.25+tT*hsT+cT*.1,cT*.46,.08,yT+hsT*(old||mid?0:.1)]];S.tpo={boot:boot?1:0};
 S.fin=finOf(style,y0,hf,cf,L);S.fo={rud:style==="old"?.5:.62,boot:boot?1:0};
 if(style==="tee"){const y=y0+hf*.965,b=S.fin[3][1];S.tp=[[0,b+cf*.06,cT*.9,.1,y],[hsT*.92,b+cf*.06+tT*hsT*.92,cT*.58,.09,y],[hsT,b+cf*.1+tT*hsT,cT*.42,.08,y]];S.top=[b-.1,b+cf*.6,y]}
 if(conn||twinT){const zt=hsT*.93,h=hf*(conn?.5:.5),q=S.tp[1];S.tpo.tip="flat";S.tp[2][1]=S.tp[1][1]+tT*hsT*.07;S.tp[2][2]=q[2]*.94;S.tp[2][0]=zt+.02;S.tp[1][0]=zt*.95;const a=q[1]-.12*cT,b=q[1]+q[2]*1.15;S.fins=[{z:zt,pts:egg(q[4]+h*(twinT?.42:.12),h,a,b,1.1),o:{rud:.55}}];if(twinT)S.fin=null;else{S.fin=finOf("post",y0,hf*.68,cf*.8,L)}}
 if(d8){const zt=wR*.72,pz=finOf("tee",y0*.55,hf*.98,cf*.85,L);S.fin=null;S.fins=[{z:zt,pts:pz,both:0,o:{rud:.66,r0:.12}}];const b=pz[3][1],y=y0*.55+hf*.96;S.tp=[[0,b-.1,cT,.1,y],[zt*1.15,b+cf*.02,cT*.95,.1,y],[hsT*1.15,b+cf*.25,cT*.55,.08,y]]}
 if(twin){const zt=zf,pz=finOf(swept?"swept":"sq",y0,hf,cf,L);S.fin=null;S.fins=[{z:zt,pts:pz,both:0,o:{rud:.62}}];S.tp=[[0,L-cT*1.25,cT,.1,yT],[zt+hsT*.3,L-cT*1.2,cT*.9,.1,yT],[zt+hsT*.8,L-cT*.98,cT*.5,.08,yT+.2]];S.twin=zf}
 if(canard){S.tpn="Front wing";S.tpf=[L*.1,0,0];const s0=Math.max((gl?gl[1]:R*3)+.3,L*.1),h=hs*.38,c2=h*.42;S.tp=[[0,s0,c2,.11,-hR*.25],[h*.92,s0+h*.18,c2*.62,.1,-hR*.25+h*.06],[h,s0+h*.24,c2*.42,.09,-hR*.25+h*.065]];S.fin=finOf("swept",y0,hf*1.1,cf*1.1,L)}
 if(box){const s1=L*.985,hF=hf*1.18,yf=yz(hs),yr=y0+hF*.97,cb=c*.95,tr=Math.tan(20*RAD);S.fin=finOf("swept",y0,hF,cf*1.25,L);S.tp=null;const r0=S.fin[4][1]-cb*.1,a=le(hs),b=r0-tr*hs;S.box={yf,yr,hs,a,ca:ct*.8,b:Math.max(a+ct*.6,b),cb:cb*.62,r0,cr:cb};S.wo.tip="flat"}
 // ----- windows and doors -----
 {const st=box4?cl(R*.75,.75,1):tp&&Y>1980?.82:1,w=box4?.5:tp&&Y>1980?.3:.4,h=box4?.46:.46,yw2=two2?-hR*.08:hR*(box4?.28:.2),s0=c0+1.2,s1=c9;if(s1>s0+1)S.win.push(win(s0,s1,st,yw2,w,h,tp&&Y<1980&&!big?"oval":undefined));if(two2)S.win.push(win(s0+R*.6,s1-R*.8,st,hR*.5,w,h));
  const y1=two2?-hR*.5:-hR*.52,dt=Math.min(y1+1.95,hR*.72);S.door.push([c0+.45,-1,y1,dt,box4?.7:.85]);if(L>19)S.door.push([Math.min(c9+1.1,L-lt*.55),-1,y1,dt,box4?.7:.85]);if(L>50)S.door.push([lerp(c0,c9,.36),0,y1,dt,1]);S.win.forEach(q=>q.skip=S.door.map(d=>[d[0]-d[4]*.9,d[0]+d[4]*.9]))}
 if(!old)S.stripe=[gl?gl[1]+.25:R*3,L-lt*.12,hR*(two2?-.24:.2)-.36-.06*R,hR*(two2?-.24:.2)-.36+.01*R];
 S.cut=[c0+.05,L-lt*.94];
 S.more=x=>extras(x,{bi,old,high,pairs,Z,hs,R,hR,wR,c,cr,ct,le,ch,yz,yw,lw,Y,pr,D,tp,nEng,wr,zg,sg,le0,box,S});
 return S}
// struts, wing tips and the joined rear wing
function extras(x,o){const{bi,old,high,Z,hs,R,hR,wR,c,lw,Y,pr,D,S,sg}=o,g=x.g;
 if(bi){const m=x.part("struts","Wing struts",1,[0,1.5,0]),{yl,yu}=S.bi,lo=x.w.lo,up=x.w.up,C=Y<1926?K.wood:x.C.b,n=Math.max(2,Math.round(hs/c*.75)),z0=Z.length?Math.max(Z[Z.length-1]+(old?D*.6:.1),hs*.3):wR+.6,P=(z,u,w)=>[lerp(w.le(z),w.te(z),u),w.y(z)-g,z],zs=[];if(old)for(const z of Z){zs.push(z-D*.58);zs.push(z+D*.58)}else Z.forEach(z=>zs.push(z));for(let i=1;i<=n-1;i++)zs.push(lerp(z0,hs*.95,i/(n-1)));
  for(const z of zs)for(const u of[.14,.72])x.st(m,P(z,u,lo),P(z,u,up),.045+.018*R,C);for(const u of[.14,.72])x.st(m,[lerp(up.le(0),up.te(0),u),hR*1.05,wR*.7],[lerp(up.le(0),up.te(0),u),yu,wR*1.05],.05,C);
  const q=[wR+.2,...zs.slice(Z.length?(old?1:0):0)];for(let i=0;i<q.length-1;i++)for(const u of[.14,.72])if(q[i+1]-q[i]>D*1.3){x.wr(m,P(q[i],u,lo),P(q[i+1],u,up));x.wr(m,P(q[i+1],u,lo),P(q[i],u,up))}}
 if(S.fixz){const m=x.part("undercart","Wheel struts",1,[0,-1.5,0]),r=S.gear.m.r,y=r-g,z=S.fixz,wide=S.gear.m.dz.length>1,zi=wide?z:z-r*.25,w=.05+.016*R;if(wide)two(f=>rod(m,[x.X(sg),r,f*(z-r*.85)],[x.X(sg),r,f*(z+r*.85)],.07,K.steelD,I(),6));
  const to=Z.length&&!bi?S.eng[0][1]-D*.3:bi?S.bi.yl:0;if(Z.length){x.st(m,[sg,y,zi],[sg-.1,to,z-(bi?D*.5:.1)],w*1.3);if(bi)x.st(m,[sg,y,zi],[sg-.1,to,z+D*.5],w*1.1);x.st(m,[sg,y,zi],[sg+R*1.5,bi?S.bi.yl:-hR*.96,bi?z:wR*.82],w)}x.st(m,[sg,y,zi],[sg-.05,-hR*.96,wR*.8],w);if(!Z.length){x.st(m,[sg,y,zi],[sg+R*1.2,-hR*1.0,wR*.8],w);rod(m,[x.X(sg),r,-zi],[x.X(sg),r,zi],.05,K.steel,I(),6)}}
 if(old&&high&&!bi&&Z.length){const m=x.part("struts","Engine struts",1,[0,1,0]),w=x.w.up;for(const z of Z){x.st(m,[w.le(z)+.15*o.cr,-hR*.55,wR*.97],[w.le(z)+.15*o.cr,w.y(z)-g-.1,z-D*.55],.05+.012*R);x.st(m,[w.le(z)+.55*o.cr,-hR*.55,wR*.97],[w.le(z)+.5*o.cr,w.y(z)-g-.1,z-D*.4],.045+.012*R);break}}
 if(lw===4){const m=x.part("struts","Wing braces",1,[0,-1.5,0]),w=x.w.up,zz=hs*.52,a=w.le(zz)+.4*o.ch(zz),b=sg;two(f=>{const S2=[[wR*(Y>=1980?1.1:.94),b-.5*R,1.3,-hR*.5],[zz,a-.3,.9,w.y(zz)-g-.12]].map(([z,l,c,y])=>({z,le:l,te:l+c,t:c*.14,y:y+g}));Air.wing(m,x.X,S2,x.C,{side:f,tip:"flat",lite:x.lite})})}
 if(lw===2&&!bi&&!o.box)winglet(x,hs,o.le(hs)+o.ct*.12,o.ct*.8,o.yz(hs),cl(hs*.075,.7,2.6),S.twin?10:14);
 if(S.top){const[a,b,y]=S.top,h=.1+R*.07;x.fus(x.part("fin"),[[a-.35,.03,y+.06,y-.06],[a+.3,h*.8,y+h*1.1,y-h],[b-.3,h*.75,y+h,y-h*.9],[b+.35,.02,y+.04,y-.05]],x.C.a)}
 if(S.box){const q=S.box,m=(f)=>x.part("rear"+(f>0?"R":"L"),(f>0?"Right":"Left")+" rear wing",1,[-3,2,f*4]);two(f=>{Air.wing(m(f),x.X,[{z:0,le:q.r0,te:q.r0+q.cr,t:q.cr*.12,y:q.yr+g},{z:q.hs,le:q.b,te:q.b+q.cb,t:q.cb*.1,y:q.yr+g-.02*q.hs}],x.C,{side:f,tip:"flat",lite:x.lite,ail:[.75,q.hs*.15,q.hs*.85]});
  const e=x.part("join"+(f>0?"R":"L"),(f>0?"Right":"Left")+" wing link",1,[0,0,f*4]),y1=q.yr-.02*q.hs,n=x.lite?4:9,St=[];for(let i=0;i<=n;i++){const t=i/n,k=t;St.push({z:lerp(q.yf,y1,t)+g,le:lerp(q.a,q.b,k),te:lerp(q.a+q.ca,q.b+q.cb,k),t:lerp(q.ca,q.cb,t)*.1})}Air.wing(e,x.X,St,{...x.C,w:x.C.a},{fin:1,y0:q.yf+g,x:f*(q.hs-.02),lite:x.lite})})}}
// a blended wing with propellers behind it
function bwb(P,E,pr){const L=P.L,fw=P.cfg===6,ne=Math.max(1,Math.min(8,P.ne||2)),R=E.D/2,hs=L*(fw?.98:.8),zb=L*(fw?.2:.235),tk=Math.max(2.3,L*.092)*(fw?.85:1),le=z=>z<zb?L*.04*(1-Math.cos(cl(z/zb,0,1)*Math.PI/2))+z*1.18:L*.04+zb*1.18+(z-zb)*Math.tan(31*RAD),teIn=L*.965,c1=L*.27,S={L,cut:[L*.3,L*.6],push:1,gear:{}};
 const mid=[[0,0,L*.965,tk],[zb*.35,0,0,tk*.99],[zb*.7,0,0,tk*.84],[zb,0,0,tk*.55]].map(([z,,,t])=>({z,le:z?le(z):0,te:teIn-(z/zb)**2*L*.09,t,y:0})),tipz=hs,wing=[[zb,le(zb),mid[3].te-le(zb),tk*.55],[zb*1.55,le(zb*1.55),c1*1.0,c1*.15],[hs*.94,le(hs*.94),c1*.34,c1*.34*.11],[hs,le(hs),c1*.25,c1*.25*.1]];
 const n2=Math.floor(ne/2),gap=pr*2+.5,odd=ne%2,Z=[];for(let i=0;i<n2;i++)Z.push(odd?gap*(i+1):gap*(i+.5));const sp=L*.985,yp=tk*.42+Math.min(R*1.25,pr*.5);S.eng=Z.map(z=>[z,yp,sp]);if(odd)S.odd=[[0,yp,sp,"C","Center engine"]];
 S.gy=Math.max(tk*.55+1.4,pr-yp+.8);S.sec=mid;
 S.make=x=>{const{X,g,C,lite}=x,cc={...C,w:C.a,w2:C.b};two(f=>Air.wing(x.part("body"+(f>0?"R":"L"),(f>0?"Right":"Left")+" body half",0,[0,0,f*4]),X,mid.map(q=>({...q,y:q.y+g})),cc,{side:f,tip:"flat",lite,ail:[.9,zb*.05,zb*.95]}));
  // flight deck glass on the front edge, and a row of cabin windows along it
  const af=Kit.af,sec=z=>{const i=z<mid[1].z?0:z<mid[2].z?1:2,a=mid[i],b=mid[i+1],k=cl((z-a.z)/(b.z-a.z),0,1);return{le:lerp(a.le,b.le,k),te:lerp(a.te,b.te,k),t:lerp(a.t,b.t,k)}},pt=(s,z,d)=>{const q=sec(Math.abs(z));return[X(s)+d*.6,g+af(cl((s-q.le)/(q.te-q.le),0,1))*q.t*1.15+d,z]},m=x.part("glass","Flight deck glass",0,[2,1,0]),id=I(),N=lite?3:5,s0=L*.018,s1=s0+Math.max(.75,L*.013);for(let i=0;i<N;i++)two(f=>{const w=Math.min(2.1,L*.045)/N,a=f*(i+.08)*w,b=f*(i+.92)*w,qa=sec(Math.abs(a)).le,qb=sec(Math.abs(b)).le;m.quad(pt(s0+qa,a,.04),pt(s0+qb,b,.04),pt(s1+qb,b,.04),pt(s1+qa,a,.04),K.glass,id,[1,1,0])});return null};
 S.wing=wing.map(([z,l,c,t])=>[z,l,c,t/c,(z-zb)*.03]);S.wo={tip:"flat",flap:[.78,zb*1.3,hs*.55],ail:[.78,hs*.6,hs*.93]};
 const wr=cl(L*.02,.36,.72);S.gear={m:{s:L*.6,z:Math.max(2,zb*.5),r:wr,n:2,rows:L>45?3:2,top:-.1}};
 S.more=x=>{const{X,g,lite}=x;winglet(x,hs,le(hs),c1*.25,(hs-zb)*.03,Math.max(1,hs*.09),12);two(f=>{const m=x.part("fins",  "Twin fins",1,[-L*.1,2,0]);fin(m,X,finOf("swept",tk*.18,L*.095,L*.085,L*.95),g,x.C,{lite,x:f*Math.max(zb*.86,(Z[Z.length-1]||0)+pr+.35)})});
  const p=x.part("pylons","Engine mounts",1,[-3,2,0]);for(const z of[...Z.flatMap(z=>[z,-z]),...(odd?[0]:[])])Air.pylon(p,X,sp-E.L*.95,sp-E.L*.25,yp+g-R*.5,sp-E.L*1.05,sp-E.L*.3,g+tk*.05,z,Math.max(.14,R*.3),x.C.b)};
 S.last=x=>Air.gear(x.part("gearN","Nose wheel",2,[0,-2.2,0],{bare:1}),x.X,L*.11,0,x.g-.1,{r:wr*.75,n:2,lite:x.lite});
 return S}
return{n:"Propeller airliners",on:P=>!!(P.eng&&P.eng.prop&&SEG.test(P.seg)),build(M,P){const k=P.hist&&REAL[P.name];const S=k?k(P):gen(P);if(S.build)return S.build(M,P);draw(M,P,S)}}});
