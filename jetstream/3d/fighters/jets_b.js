// Agent B: fighters from the 1970s on. Every plane is written down in real meters (s = meters back from the nose, y up, z out)
// and the whole thing is scaled to the length the game gives it at the end. Engines are never scaled.
{
const DG=Math.PI/180,HI=Math.max,LO=Math.min,sgn=Math.sign,pw=(v,e)=>sgn(v)*Math.pow(Math.abs(v),e),up1=(i,k=1)=>(i-1+k)%229+1,st3=t=>{t=cl(t,0,1);return t*t*(3-2*t)},uq=a=>{a.sort((p,q)=>p-q);return a.filter((v,i)=>!i||v-a[i-1]>1e-3)};
const mixc=(a,b,t)=>{const h=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),p=h(a),q=h(b);return"#"+p.map((v,i)=>Math.round(lerp(v,q[i],t)).toString(16).padStart(2,"0")).join("")};
const DUCT="#2B3238",DEEP="#14191D",FRAME="#6F7F72",GOLD="#3A3B38",TYREW=.11;
// ---------- the drawing board for one plane ----------
function rig(P,E,e,C,o){
 const k=P.L/o.L,L=o.L,X=s=>L/2-s,A=new Mesh(),lids=new Mesh(),fix=new Mesh(),engs=[],kind=E.k,pod=kind==="tf34"||!!o.pods,scr=kind==="scr",peg=kind==="peg",inn=!pod&&!scr,ne=o.ne||(P.ne>1?2:1),ab=!!E.ab;
 const Rb=(e.R+(kind==="ax"?(E.third?.22:E.up?.17:.14):.1))/k,Le=E.L/k,nzl=ab?(E.nl||(E.nz==="2d"?e.R*1.5:e.R*.95))/k:0,rk=(ab?e.rb+.05:peg?.1:e.rn+.07)/k,e0=o.e0||.42*L;
 let sN=o.en[2],sE,sK;const zc=ne===2?HI(o.en[0],Rb+(o.gap===undefined?.05:o.gap)+(peg?.2/k:0)):0,yc=o.en[1]-(peg?.28/k:0),dz=ne===2?zc-o.en[0]:0;
 if(peg){sE=o.pegs||cl(.4*L,e0-.6,L);sK=sE+Le+.1;sN=sK}else if(ab){sE=sN-Le;if(sE<e0){sE=e0;sN=e0+Le}sK=sN-nzl*.92}else{sE=HI(e0,sN-Le-1.6/k);sN=HI(sN,sE+Le+.1);sK=sN-.06}
 const sB=sE-.08,sT=ab?sK-(sK-sE)*.42:sE+Le*.8,need=s=>!inn?0:s<sB?Rb*st3((s-sB+1.9)/1.9):s<sT?Rb:s<sK+.02?lerp(Rb,rk,st3((s-sT)/HI(.2,sK-sT))):0;
 const J={P,E,e,C,o,k,L,X,A,lids,fix,engs,kind,pod,scr,peg,inn,ne,ab,Rb,Le,sE,sK,sN,sB,rk,zc,yc,dz,need,low:0,hi:0,tz:0,far:L,gh:o.gh,skins:[]};
 const ax=ne===2?[zc,-zc]:[0];
 // where a body would cut into the engine, it swells around it; hydrogen planes get a fat back
 let pn=0;const push=(p,fat,pu=0)=>{if(E.h2&&fat){const b=st3((p[0]-.27*L)/(.19*L))*st3((.86*L-p[0])/(.2*L));if(p[1]>0)p[1]*=1+.34*b;p[2]*=1+.07*b}
  const r0=need(p[0]),r=r0>.05?r0+pu:0;if(r)for(const z of ax){const a=p[2]-z,b=p[1]-yc,d=Math.hypot(a,b);if(d<r&&d>1e-4){p[2]=z+a/d*r;p[1]=yc+b/d*r}}return p};
 // pt(s,j) gives a point of a skin; runs are the stretches between sharp edges, each shaded on its own
 const shell=(pt,N,S,runs,o={})=>{if(o.side&&dz>.2&&inn){const p0=pt;pt=(s,j)=>{const p=p0(s,j);p[2]+=(dz-.2)*st3((p[0]-sB+2)/2);return p}}const pu=(pn++%6)*.014,cuts=(o.cut||[]).filter(s=>s>S[0]+.05&&s<S[S.length-1]-.05),bay=inn&&o.bay!==0&&!o.nopu&&S[0]<sK&&S[S.length-1]>sB;S=uq([...S,...cuts,...(bay?[cl(sB,S[0],S[S.length-1]),cl(sK-.01,S[0],S[S.length-1])]:[])]);
  const memo=new Map();J.skins.push({a:S[0],b:S[S.length-1],side:!!o.side,f:s=>{const k=Math.round(s*200);let r=memo.get(k);if(!r){r=[];for(let j=0;j<=N;j++){const p=pt(s,j);r.push(o.nopu?p:push(p,o.fat,pu))}memo.set(k,r)}return r}});
  const lidS=s=>bay&&s>=sB-.002&&s<sK-.012;
  for(const g of o.side?[1,-1]:[1]){const R=S.map(s=>{const r=[];for(let j=0;j<=N;j++){const p=pt(s,j);p[2]*=g;if(!o.nopu)push(p,o.fat,pu);if(Math.abs(p[2])<1.1&&p[0]>.3*L&&p[0]<.34*L+Le)J.low=LO(J.low,p[1]);J.hi=HI(J.hi,p[1]);r.push(p)}return r}),Q=R.map(r=>r.map(p=>[X(p[0]),p[1],p[2]])),ce=Q.map(r=>{const c=[0,0,0];for(let j=0;j<N;j++)for(const i of[0,1,2])c[i]+=r[j][i]/N;return c});
   const mid=S.reduce((b,s,i)=>Math.abs(s-(sB+sT)/2)<Math.abs(S[b]-(sB+sT)/2)?i:b,0),over=j=>{if(!bay)return false;const a=R[mid][j],b=R[mid][j+1],y=(a[1]+b[1])/2,z=(a[2]+b[2])/2;return ax.some(q=>Math.abs(z-q)<Rb*.97&&y>yc+Rb*.22)};
   const ny=j=>{let t=0;for(const r of R)t+=g*(r[j+1][2]-r[j][2]);return t/R.length},lenj=j=>{let t=0;for(const r of R)t+=Math.hypot(r[j+1][2]-r[j][2],r[j+1][1]-r[j][1]);return t/R.length+1e-6};
   for(const[a,b]of runs){const q=Q.map(r=>r.slice(a,b+1)),id=I(),i2=I(),low=[],ov=[];for(let j=a;j<b;j++){low.push(ny(j)/lenj(j)>.38);ov.push(over(j))}
    const col=(i,j)=>{const s=(S[i]+S[i+1])/2,n=cuts.filter(c=>c<s).length,lo=low[j],c=o.c?typeof o.c==="function"?o.c(s,lo,j+a):o.c:o.rad&&s<o.rad?C.r:lo?C.u:C.a,h=ab&&o.hot&&s>sK-o.hot?"#8F8C86":c;return[h,up1(lo?i2:id,n*2)]};
    M2(A,q,ce,(i,j)=>lidS((S[i]+S[i+1])/2)&&ov[j]?null:col(i,j),id);if(ov.some(Boolean)){M2(lids,q,ce,(i,j)=>lidS((S[i]+S[i+1])/2)&&ov[j]?col(i,j):null,id);
     // the frames under the panels
     const n=5;for(let t=0;t<n;t++){const s=lerp(HI(sB,S[0])+.1,LO(sK,S[S.length-1])-.12,t/(n-1)),z0=s=>{const r=[];for(let j=a;j<=b;j++){const p=pt(s,j);p[2]*=g;push(p,o.fat,pu);const z=ax.reduce((u,v)=>Math.abs(v-p[2])<Math.abs(u-p[2])?v:u),f=.975;r.push([X(p[0]),yc+(p[1]-yc)*f,z+(p[2]-z)*f])}return r},hid=I();M2(fix,[z0(s-.045),z0(s+.045)],[[X(s),yc,0],[X(s),yc,0]],(i,j)=>ov[j]?FRAME:null,hid)}}}
   if(o.end)for(let j=0;j<N;j++)A.tri(ce[ce.length-1],Q[Q.length-1][j],Q[Q.length-1][j+1],o.end===1?C.e:o.end,I.end||(I.end=226),[-1,0,0]);if(o.front)for(let j=0;j<N;j++)A.tri(ce[0],Q[0][j],Q[0][j+1],o.front===1?C.a:o.front,225,[1,0,0])}};
 const M2=(M,q,ce,col,id)=>M.grid(q,i=>ce[i],col,id);
 const marks=(a,b,step,more)=>{const r=[...more],n=HI(2,Math.ceil((b-a)/step));for(let i=0;i<=n;i++)r.push(lerp(a,b,i/n));return uq(r).filter(s=>s>=a-1e-6&&s<=b+1e-6)};
 // round and boxy bodies: [s, half width, top, bottom, n, height of the widest line, n below, z, rake]. n = 2 is round, more is boxier, less is pointed
 J.hull=(Q,o={})=>{const N=o.N||28,f=["w","t","b","n","m","nb","z","rk"].map((_,i)=>curve(Q.map(q=>{const v=q[i+1];return[q[0],v!==undefined?v:i===3?2:i===4?(q[2]+q[3])/2:i===5?(q[4]||2):0]}))),
  pt=(s,j)=>{const a=-Math.PI/2+j/N*Math.PI*2,S=Math.sin(a),c=Math.cos(a),[w,t,b,n,m,nb,z,rk]=f.map(g=>g(s)),e=2/(S>0?n:nb),v=pw(S,e);return[s-rk*v,m+v*(S>0?t-m:m-b),z+w*pw(c,e)]};
  J.at=s=>({w:f[0](s),t:f[1](s),b:f[2](s),z:f[6](s)});
  shell(pt,N,marks(Q[0][0],Q[Q.length-1][0],o.step||.34,Q.map(q=>q[0])),[[0,N]],{...o,side:o.side||Q.some(q=>q[7])});if(o.mouth)lip((j,d,w)=>{const p=pt(Q[0][0],j),z=f[6](Q[0][0]),m=(f[1](Q[0][0])+f[2](Q[0][0]))/2;return[p,z,m]},N,o)};
 // a dark opening with a lip, for any intake outline
 const lip=(F,N,o)=>{const t=o.lip||.035,d=o.mouth===1?.9:o.mouth,cs=o.lc||C.l;for(const g of[1,-1]){if(!o.side&&g<0&&!F(0)[1])break;const pts=[];for(let j=0;j<=N;j++){const[p,z,m]=F(j);pts.push([p[0],p[1],p[2],z,m])}const sm=HI(...pts.map(p=>p[0])),ins=(p,w,s)=>{const a=p[2]-p[3],b=p[1]-p[4],l=Math.hypot(a,b)||1,k=HI(.1,1-w/l);return[X(s),p[4]+b*k,g*(p[3]+a*k)]},r0=pts.map(p=>[X(p[0]),p[1],g*p[2]]),r1=pts.map(p=>ins(p,t,p[0]-.01)),r2=pts.map(p=>ins(p,t*1.3,lerp(p[0],sm,.5)+d*.3)),r3=pts.map(p=>ins(p,t*2.2+d*.07,sm+d)),c=pts.reduce((a,p)=>[a[0]+p[3]/pts.length,a[1]+p[4]/pts.length],[0,0]),i0=I(),i1=I(),i2=I();
   for(let j=0;j<N;j++){A.quad(r0[j],r0[j+1],r1[j+1],r1[j],cs,i0,[1,0,0]);A.tri([X(sm+d),c[1],g*c[0]],r3[j],r3[j+1],DEEP,i2,[1,0,0])}const ref=r=>[r[0][0],c[1],g*c[0]];A.grid([r1,r2],i=>ref(r1),()=>o.in||DUCT,i1);A.grid([r2,r3],i=>ref(r2),()=>DEEP,i2)}};
 // shapes with edges: each row is [s, [z,y], [z,y], ...] from the bottom middle around to the top middle. sh lists the points that are sharp
 const spline=(P_,sh,m,closed)=>{const n=P_.length,S=i=>sh.includes(i),at=i=>closed?P_[(i+n)%n]:P_[cl(i,0,n-1)],segs=closed?n:n-1,out=[];
  const tan=(i,side)=>{const p=at(i),a=i>0||closed?at(i-1):[-at(1)[0],at(1)[1],0],b=i<n-1||closed?at(i+1):[-at(n-2)[0],at(n-2)[1],0];if(S(i%n))return side>0?[b[0]-p[0],b[1]-p[1]]:[p[0]-a[0],p[1]-a[1]];return[(b[0]-a[0])/2,(b[1]-a[1])/2]};
  for(let i=0;i<segs;i++){const p=at(i),q=at(i+1),u=tan(i,1),v=tan((i+1)%(closed?n:n+1),-1),l=Math.hypot(q[0]-p[0],q[1]-p[1]),fu=Math.hypot(...u),fv=Math.hypot(...v),ku=fu>1e-6?LO(1,l*1.15/fu):0,kv=fv>1e-6?LO(1,l*1.15/fv):0;for(let j=0;j<m;j++){const t=j/m,t2=t*t,t3=t2*t,h=[2*t3-3*t2+1,t3-2*t2+t,3*t2-2*t3,t3-t2];out.push([0,1].map(x=>h[0]*p[x]+h[1]*u[x]*ku+h[2]*q[x]+h[3]*v[x]*kv).concat(lerp(p[2]||0,q[2]||0,t)))}}
  if(!closed){const p=at(n-1);out.push([p[0],p[1],p[2]||0])}return out};
 const keyf=(Q,lin)=>{const K=Q[0].length-1,f=[];for(let i=0;i<K;i++)f.push([0,1,2].map(x=>{const t=Q.map(q=>[q[0],q[i+1][x]||0]);return lin?s=>lp(t,s):curve(t)}));return s=>f.map(g=>g.map(h=>h(s)))};
 J.lines=(Q,o={})=>{const f=keyf(Q,o.lin),m=o.m||4,sh=o.sh||[],K=Q[0].length-1,half=(K-1)*m,N=half*2,memo=new Map(),row=s=>{let r=memo.get(s);if(!r)memo.set(s,r=spline(f(s),sh,m,false));return r},pt=(s,j)=>{const a=j<=half,p=row(s)[a?j:N-j];return[s+p[2],p[1],a?p[0]:-p[0]]};
  const b=uq([...sh.map(i=>i*m),...sh.map(i=>N-i*m)]).filter(j=>j>0&&j<N),runs=[];let a=0;for(const j of b){runs.push([a,j]);a=j}runs.push([a,N]);shell(pt,N,marks(Q[0][0],Q[Q.length-1][0],o.step||.36,Q.map(q=>q[0])),runs,o);J.row=s=>row(s)};
 J.chin=(Q,d,o={})=>{const s=Q[0][0],r=spline(keyf([Q[0],[Q[0][0]+1,...Q[0].slice(1)]],1)(s),o.sh||[],o.m||5,false),h=r.length-1,N=h*2,pt=j=>{const a=j<=h,p=r[a?j:N-j];return[s+p[2],p[1],a?p[0]:-p[0]]},ys=r.map(p=>p[1]),m=(HI(...ys)+LO(...ys))/2;lip(j=>{const p=pt(j);return[p,p[2]*.45,m]},N,{mouth:d,lip:.04,...o})};
 // the same for a closed outline on each side (intakes, tail booms): [s, [z,y,back], ...] all the way around
 J.loop=(Q,o={})=>{if(o.sh&&o.sh[0]){const r=o.sh[0];Q=Q.map(q=>[q[0],...q.slice(1+r),...q.slice(1,1+r)]);o={...o,sh:o.sh.map(i=>i-r)}}const f=keyf(Q,o.lin!==0),m=o.m||2,K=Q[0].length-1,sh=o.sh||[...Array(K).keys()],N=K*m,memo=new Map(),row=s=>{let r=memo.get(s);if(!r)memo.set(s,r=spline(f(s),sh,m,true));return r},pt=(s,j)=>{const p=row(s)[j%N];return[s+p[2],p[1],p[0]]},b=sh.map(i=>i*m),runs=[];for(let i=0;i<b.length;i++){const a=b[i],c=i+1<b.length?b[i+1]:N;runs.push([a,c])}if(!b.length)runs.push([0,N]);
  shell(pt,N,marks(Q[0][0],Q[Q.length-1][0],o.step||.45,Q.map(q=>q[0])),runs,{side:!o.mid,...o});if(o.mouth){const s=Q[0][0],r=row(s),c=[0,0];for(let j=0;j<N;j++){c[0]+=r[j][0]/N;c[1]+=r[j][1]/N}lip(j=>[pt(s,j),c[0]||(o.mid?0:1e-6),c[1]],N,{...o,side:!o.mid})}};
 // wings, tails and fins: [distance out, front, back]. cant 0 lies flat, 90 stands up. fl: moving parts [front edge of it, from, to] as shares of chord and distances out
 J.surf=(Q,o={})=>{const ca=Math.cos((o.cant||0)*DG),sa=Math.sin((o.cant||0)*DG),t0=o.t||.05,z0=o.z||0,y0=o.y||0,h0=o.abs?Q[0][0]:0,fl=o.fl||[],sl=o.sl,sp=uq([...Q.map(q=>q[0]),...fl.flatMap(f=>[f[1],f[2]]),...(sl?[sl[1],sl[2]]:[]),...(o.more||[])]),QL_=Q.map(q=>[q[0],q[1]]),QT_=Q.map(q=>[q[0],q[2]]),le=h=>lp(QL_,h),te=h=>lp(QT_,h),hx=uq([...new Set(fl.map(f=>f[0]))]);
  const fr=uq([0,.012,.045,...(sl?[sl[0]]:[.13]),.26,.42,.58,...hx,...(hx.length?[]:[.74]),.88,1]),n=fr.length,F=[...fr.slice().reverse(),...fr.slice(1)],top=j=>j<n-1,th=h=>{const c=te(h)-le(h);return LO(c*t0,o.tm||.4)*lerp(1,o.tt||.75,(h-sp[0])/(sp[sp.length-1]-sp[0]||1))},rows=[...sp.map(h=>[h,th(h)]),[sp[sp.length-1],0]];
  if(o.tail){const a=Q[0],b=Q[Q.length-1];if((o.cant||0)>35){if(!J.fin)J.fin={cant:o.cant,z:z0+HI(0,a[0])*ca,z1:z0+b[0]*ca,s0:a[1],s1:a[2],t0:b[1],t1:b[2],y0:y0+HI(0,a[0])*sa,y1:y0+b[0]*sa}}else if(o.abs&&!J.flat&&b[0]>1.6)J.flat={Q,le,te,th,y:h=>y0+(h-h0)*sa/HI(.2,ca),hs:b[0]}}
  const gs=o.one?[1]:[1,-1],id=I(),ids=fl.map(()=>I()),is=I(),ie=I(),cw=o.col===C.a&&(o.cant||0)>35?C.f:o.col||C.w;
  for(const g of gs){const mp=(h,f,n_)=>{const s=lerp(le(h),te(h),f),d=h-h0;return[X(s),y0+d*sa+n_*ca+(o.bend?o.bend(h):0),g*((o.abs?h0:0)+z0+d*ca-n_*sa)]},R=rows.map(([h,t])=>F.map((f,j)=>mp(h,f,Kit.af(f)*t*(top(j)?1.1:-.9))));
   for(const r of R)for(const p of r){J.hi=HI(J.hi,p[1]);J.tz=HI(J.tz,o.tail?Math.abs(p[2]):0)}J.far=HI(J.far,...sp.map(te));
   A.grid(R,i=>mp(rows[i][0],.45,0),(i,j)=>{const f=(F[j]+F[j+1])/2,h=(rows[i][0]+rows[i+1][0])/2;for(let q=0;q<fl.length;q++)if(f>fl[q][0]&&h>fl[q][1]&&h<fl[q][2])return[C.c,ids[q]];if(sl&&f<sl[0]&&h>sl[1]&&h<sl[2])return[o.sc||cw,is];if(o.ed&&(f<.045||f>.96))return[o.ed,ie];return[o.two&&!top(j)?C.b:cw,id]},id)}
  return{le,te,th,y:h=>y0+(h-h0)*sa/HI(.2,ca)+(o.bend?o.bend(h):0)}};
 // the main wing keeps its numbers so that the fold can be cut later
 J.wing=(Q,o)=>{const w=J.surf(Q,{abs:1,two:1,t:.045,...o,cant:o.dh||0});J.W={z0:Q[0][0],hs:Q[Q.length-1][0],y:u=>w.y(HI(u*Q[Q.length-1][0],Q[0][0])),sec:u=>{const h=HI(u*Q[Q.length-1][0],Q[0][0]);return{le:w.le(h),te:w.te(h),t:w.th(h),a:u}},...w};return w};
 // height of the outside skin at a spot: up = the top, down = the belly or the bottom of the wing
 const skinAt=(s,z,up)=>{z=Math.abs(z);let y=null;for(const q of J.skins)if(s>=q.a-.02&&s<=q.b+.02){const r=q.f(cl(s,q.a,q.b));for(let j=1;j<r.length;j++){const a=r[j-1],b=r[j];if((a[2]-z)*(b[2]-z)>0||a[2]===b[2])continue;const v=lerp(a[1],b[1],cl((z-a[2])/(b[2]-a[2]),0,1));if(y===null||(up?v>y:v<y))y=v}}
  if(!up&&J.W&&z>.02){const W=J.W,u=z/W.hs;if(u<1){const c=W.sec(u);if(s>c.le&&s<c.te){const v=wingUnder(W)(s,z);if(y===null||v<y)y=v}}}return y};
 J.roof=(s,z=0)=>skinAt(s,z,1);J.floor=(s,z=0)=>skinAt(s,z,0);
 // glass: [s, half width, sill height, top height], drawn with the shared canopy(). fr: where the frames cross (the first one ends the windscreen). kind: round, one, stealth or facet
 J.half=(s,y)=>{let w=.05;for(const q of J.skins)if(s>=q.a-.02&&s<=q.b+.02){const r=q.f(cl(s,q.a,q.b));for(let j=1;j<r.length;j++){const a=r[j-1],b=r[j];if((a[1]-y)*(b[1]-y)>0||a[1]===b[1])continue;w=HI(w,Math.abs(lerp(a[2],b[2],cl((y-a[1])/(b[1]-a[1]),0,1))))}}return w};
 J.glass=(Q,o={})=>{J.gl=[Q[0][0],Q[Q.length-1][0]];const s0=Q[0][0],s1=Q[Q.length-1][0],wc=curve(Q.map(q=>[q[0],q[1]])),top=s=>{const y=J.roof(s,0);return y===null?curve(Q.map(q=>[q[0],q[2]]))(s):y},a=top(s0),b=top(s1),fr=o.fr||[],kind=o.kind||"round",
  // the body near the cockpit as an oval that touches the real skin on the middle line and under the edge of the glass
  at=s=>{const z=wc(s),t=top(s);let y=J.roof(s,z);if(y===null)y=t-.12;const d=HI(.003,t-y),h=HI(1,d/.5);return{w:z/Math.sqrt(1-(1-d/h)**2),t,b:t-2*h,n:2}};
  for(const q of Q)J.hi=HI(J.hi,q[3]);
  // the heads, where the shared canopy puts its seats, and the height of the glass over them
  {const one=kind!=="round",w2=(o.seats||1)>1,e1=one?lerp(s0,s1,w2?.25:.34):s0+(fr.length?fr[0]-s0:.8)+.1;J.gt=curve(Q.map(q=>[q[0],q[3]]));J.pil=[e1+.54,...(w2?[e1+.54+LO(1.5,(s1-e1)*.48)]:[])]}
  canopy(A,X,s0,s1,top,1,1,{kind,at,prof:Q.map((q,i)=>[q[0],(i===0?0:q[3]-lerp(a,b,(q[0]-s0)/(s1-s0))),q[1],o.n||2.15]),ws:fr.length?fr[0]-s0:.8,bows:kind==="round"?fr.slice(1):fr,flat:o.flat||0,seats:o.seats||1,fc:o.fc||C.a,bc:C.a,cc:C.c,hud:kind==="round"?1:0,inner:o.inner,...(o.gc?{tint:o.gc}:{}),...o.o})};
 // the round end of the body around each engine, or a plain cone when nothing blows out there
 J.tail=(s0,r0,o={})=>{const q=ax.map(z=>z);if(inn&&!peg){const r=HI(r0,rk+.02);for(const z of q.slice(0,1))J.hull([[LO(s0,sK-.6),r,yc+r,yc-r,2,yc,2,z],[lerp(LO(s0,sK-.6),sK,.55),lerp(r,rk,.35),yc+lerp(r,rk,.35),yc-lerp(r,rk,.35),2,yc,2,z],[sK,rk,yc+rk,yc-rk,2,yc,2,z]],{side:ne===2,hot:ab?.42/k:0,N:26,...o});for(const z of q){ringd(A,X(sK),rk-.14/k,rk,K.hotD,I(),-1,22,yc,z)}}
  else{const e1=o.close||o_.en[2]-.3;for(const z of q.slice(0,1))J.hull([[s0,r0,yc+r0,yc-r0,2,yc,2,z],[lerp(s0,e1,.5),r0*.78,yc+r0*.78,yc-r0*.66,2,yc,2,z],[e1,.07,yc+.2,yc+.06,2,yc+.13,2,z]],{side:ne===2,N:22,bay:0})}};
 const o_=o;
 // puts the engine in: in the body, in pods outside, or under the belly
 J.engine=()=>{};const putEngine=ns=>{const ae=(z,y=yc,s=sE,r=e)=>engs.push({r,at:[X(s)*k,y*k,z*k],E});
  if(inn){const rf=(E.f||E.D*.86)/2/k;for(const z of ax){ringd(A,X(sB)-.02,rf,Rb*.97,"#59626A",I(),-1,24,yc,z);ringd(A,X(sB)-.025,0,rf,DEEP,I(),-1,20,yc,z);
    // cradle under the engine, seen when the panels are off
    const n=6,N=12,r=[];for(let i=0;i<=n;i++){const s=lerp(sB,sK-.05,i/n),q=need(s)*.955,w=[];for(let j=0;j<=N;j++){const a=-Math.PI+j/N*Math.PI;w.push([X(s),yc+q*Math.sin(a),z+q*Math.cos(a)])}r.push(w)}fix.grid(r,i=>[r[i][0][0],yc,z],()=>FRAME,I())}
   if(peg){// push the swiveling nozzles out to the side of a wide body
    const Re=E.D/2,sides=[1,2.8].map(x=>{let w=Rb;for(const d of[-.35,0,.35])for(const q of J.skins){const t=sE+(x+d)/k;if(t>q.a&&t<q.b)for(const p of q.f(t))if(Math.abs(p[1]-yc+.1)<.34/k)w=HI(w,Math.abs(p[2]))}return w}),mk=g=>{const B=new Mesh(),b=e.B;for(const q of["p","n","c","i"])B[q]=b[q].slice();for(let i=0;i<B.p.length;i+=3){const d=HI(0,(sides[B.p[i]>-1.9?0:1]-zc)*k-Re-.02);if(B.p[i+2]*g>Re*.96&&Math.abs(B.p[i+1])<.95&&(Math.abs(B.p[i]+1)<.75||Math.abs(B.p[i]+2.8)<.75))B.p[i+2]+=g*d}return B};if(ne===2)for(const g of[1,-1])ae(g*zc,yc,sE,{...e,B:mk(g)});else{const b=mk(1),B=new Mesh();const t=e.B;e.B=b;const c=mk(-1);e.B=t;ae(0,yc,sE,{...e,B:c})}}
   else for(const z of ax){ae(z);if(!ab&&sN-sE-Le>.3){const a=sE+Le-.03,rn=e.rn/k;drum(fix,X(a),X(sN-.02),rn+.05,rn+.02,K.hotL,{n:22,a:0,b:0,y:yc,z});for(let i=1;i<4;i++)band(fix,X(lerp(a,sN,i/4)),.03,rn+.06,K.hot,22,yc,z);rev(fix,[[X(sN-.02),rn],[X(sN-.7),rn*.96]],K.black,206,22,yc,z);ringd(fix,X(sN-.7),0,rn*.96,K.black,207,-1,20,yc,z)}}}
  else if(scr){const H=E.H/k,Wd=E.W/k,s0=HI(.36*L,ns+.75),y=J.low-H/2+.06;for(const z of ne===2?[Wd*.57,-Wd*.57]:[0]){ae(z,y,s0);for(const g of[1,-1])if(ne===1||sgn(z)===g){const zz=z+g*(Wd/2+.12),yt=J.low+.34;lids.quad([X(s0+Le*.3),yt,zz],[X(s0+Le*.3),y-H/2-.05,zz],[X(s0+Le*.84),y-H/2-.05,zz],[X(s0+Le*.84),yt,zz],C.b,I(),[0,0,g]);lids.quad([X(s0+Le*.3),yt,zz],[X(s0+Le*.3),y-H/2-.05,zz],[X(s0+.3),y-H/2-.05,zz],[X(s0+.02),yt-.1,zz],C.c,I(),[0,0,g])}lids.box(X(s0+Le*.84),X(s0+.45),y-H/2-.07,y-H/2-.04,z-Wd/2-.12,z+Wd/2+.12,C.b,I())}J.gh=HI(J.gh,-(y-H/2)+.55)}
  else{const R=e.R/k,T=kind==="tf34",q=o.pods?o.pods(R,Le,J):{s:o.ps||.47*L,y:ne===2?(o.py===undefined?J.pt+.1:o.py)+R*.35:J.pt+R+.26,z:ne===2?J.pw+R+.3:0},zs=q.z?[q.z,-q.z]:[0],s0=q.s;
   for(const z of zs){const g=sgn(z)||1;if(T){const t=.04/k;rev(lids,[[.08,R*.95],[.13,R+t],[.06,R+t*2.4],[-.3,R+t*3.6],[-.8,R+t*4]].map(([x,r])=>[X(s0)+x/k,r]),C.a,I(),30,q.y,z);rev(lids,[[-.8,R+t*4],[-1.3,R+t*3.2],[-1.75,R*.9],[-2.08,R*.66],[-2.1,R*.56]].map(([x,r])=>[X(s0)+x/k,r]),C.a,I(),30,q.y,z);ae(z,q.y,s0)}
     else if(peg){const a=s0-.25;rev(lids,[[X(a)+.05,R*.96],[X(a)+.09,R+.05],[X(a)-.1,R+.11],[X(a)-1.2,R+.1],[X(a)-Le*.7,R*.9],[X(a)-Le-.5,.1]],C.a,I(),28,q.y,z);ae(z,q.y,s0)}
     else{const r1=R+.1/k,a=s0-.3,en=ab?s0+Le-nzl*.92:s0+Le+.06,ri=HI((E.f||E.D*.8)/2/k,.3)+.02,re=rk;rev(lids,[[X(a)+.02,ri],[X(a)+.06,ri+.05],[X(a)-.12,lerp(ri+.07,r1,.5)],[X(a)-.5,r1]],C.a,I(),30,q.y,z);rev(lids,[[X(a)-.5,r1],[X(lerp(a,en,.35)),r1+.02],[X(lerp(a,en,.72)),r1],[X(en),re]],C.a,I(),30,q.y,z);rev(A,[[X(a)+.02,ri],[X(s0),ri*.98]],DUCT,I(),26,q.y,z);ae(z,q.y,s0);J.far=HI(J.far,s0+Le)}
     if(z){const zi=g*J.pw*.55,zo=z-g*R*.9,y1=q.yb===undefined?J.pt*.7:q.yb,c=C.w;J.slab([[s0+.35,y1,zi],[s0+2.1,y1,zi]],[[s0+.6,q.y-.05,zo],[s0+1.9,q.y-.05,zo]],.16,c)}else J.slab([[s0+.35,J.pt-.25,0],[s0+2.1,J.pt-.25,0]],[[s0+.45,q.y-R*.85,0],[s0+1.6,q.y-R*.85,0]],.16,C.a,1)}
   J.hi=HI(J.hi,q.y+R+.1)}};
 // flat plates for a body made of facets, mirrored left and right
 J.facet=(V,c,M=A)=>{const n=V.length,m=[0,1,2].map(i=>V.reduce((a,p)=>a+p[i]/n,0));for(const g of[1,-1]){const id=I(),q=p=>[X(p[0]),p[1],p[2]*g],o=[.02*(L/2-m[0])*0,m[1]-.1,m[2]*g*.35];for(let i=0;i<n;i++)M.tri(q(m),q(V[i]),q(V[(i+1)%n]),c,id,Math.abs(m[2])<.01?[0,sgn(m[1]||1),0]:[0,sgn(m[1]-.03||1),0])}for(const p of V)J.hi=HI(J.hi,p[1])};
 J.ring=(s,z,y,r)=>{const n=18,id=I();for(let j=0;j<n;j++){const a=j/n*Math.PI-.0,b=(j+1)/n*Math.PI,q=(t,d,f)=>[X(s+d),y+r*f*Math.sin(t),z+r*f*Math.cos(t)];fix.quad(q(a,-.05,1),q(a,.05,1),q(b,.05,1),q(b,-.05,1),FRAME,id,[0,Math.sin(a),Math.cos(a)])}};
 // a flat strut between two edges, thick in y (or in z when it stands up)
 J.slab=(a,b,t,c,stand)=>{const id=I(),n=stand?[0,0,t/2]:[0,t/2,0],q=(p,g)=>[X(p[0]),p[1]+g*n[1],p[2]+g*n[2]];for(const g of[1,-1])A.quad(q(a[0],g),q(a[1],g),q(b[1],g),q(b[0],g),c,id,n.map(v=>v*g));for(const i of[0,1])A.quad(q(a[i],1),q(b[i],1),q(b[i],-1),q(a[i],-1),c,id,[i?-1:1,0,0])};
 J.rod=(a,b,r,c,r1)=>rod(A,[X(a[0]),a[1],a[2]],[X(b[0]),b[1],b[2]],r,c,I(),8,r1);J.rod2=(a,b,r,c,r1)=>two(g=>J.rod([a[0],a[1],a[2]*g],[b[0],b[1],b[2]*g],r,c,r1));
 J.turn=(pr,c,y,z)=>{for(const g of z?[1,-1]:[1])rev(A,pr.map(([s,r])=>[X(s),r]),c,I(),14,y,g*(z||0))};
 // ---------- paint: marks are cut into the finished skin, so every edge is sharp and nothing lies on top of anything ----------
 // a mark: h = list of straight edges, each a function (s,y,z) that is positive inside; ok(nx,ny,nz) picks surfaces by the way they face; b = [s0,s1] to skip the rest quickly;
 // to = new color, or a table {old: new}; pid = 1 draws a thin line around it; sub = cut big faces into smaller ones first, for wavy edges
 J.marks=[];const mark=(h,o)=>J.marks.push({h,...o}),in_=(a,b)=>[s=>s-a,s=>b-s],az=(a,b)=>[...(a>0?[(s,y,z)=>Math.abs(z)-a]:[]),(s,y,z)=>b-Math.abs(z)],ya=(a,b)=>[(s,y)=>y-a,(s,y)=>b-y];J.mark=mark;
 const UPW=(x,y)=>y>.3,DNW=(x,y)=>y<-.3,SDW=(x,y,z)=>Math.abs(z)>.42;
 const poly=(P_,f)=>{const n=P_.length;let A2=0;for(let i=0;i<n;i++){const a=P_[i],b=P_[(i+1)%n];A2+=a[0]*b[1]-b[0]*a[1]}const w=A2>0?1:-1;return P_.map((a,i)=>{const b=P_[(i+1)%n],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return(s,y,z)=>w*(dx*(f(y,z)-a[1])-dy*(s-a[0]))/l})};
 // a panel on the back, on the flank or under the belly. to: color or nothing for a thin outline only. o.one: 1 right side only, -1 left side only. o.z / o.y: limits to keep it off fins and pods
 const lim=o=>[...(o.z?az(o.z[0],o.z[1]):[]),...(o.y?ya(o.y[0],o.y[1]):[]),...(o.one?[(s,y,z)=>z*o.one]:[])];
 J.back=(a,b,z0,z1,to,o={})=>mark([...in_(a,b),...az(z0,z1),...lim(o)],{b:[a,b],ok:UPW,to,pid:1,...o.m});J.belly=(a,b,z0,z1,to,o={})=>mark([...in_(a,b),...az(z0,z1),...lim(o)],{b:[a,b],ok:DNW,to,pid:1,...o.m});
 J.side=(a,b,y0,y1,to,o={})=>mark([...in_(a,b),...ya(y0,y1),...lim(o)],{b:[a,b],ok:SDW,to,pid:1,...o.m});
 J.backP=(P_,to,o={})=>mark([...poly(P_,(y,z)=>Math.abs(z)),...lim(o)],{b:[LO(...P_.map(p=>p[0])),HI(...P_.map(p=>p[0]))],ok:UPW,to,pid:1,...o.m});J.sideP=(P_,to,o={})=>mark([...poly(P_,y=>y),...lim(o)],{b:[LO(...P_.map(p=>p[0])),HI(...P_.map(p=>p[0]))],ok:SDW,to,pid:1,...o.m});
 J.louver=(f,a,b,c,d,n,o)=>{for(let i=0;i<n;i++){const t=lerp(a,b,(i+.2)/n),u=lerp(a,b,(i+.72)/n);J[f](t,u,c,d,dark(C.a,.36),{...o,m:{pid:0}})}};
 // a wing panel: shares of the chord and distances out, on top (u=1) or below
 J.wingP=(f0,f1,z0,z1,to,o={})=>{const W=o.W||J.W,F=(s,z)=>{z=Math.abs(z);return(s-W.le(z))/HI(.05,W.te(z)-W.le(z))};mark([...(f0>0?[(s,y,z)=>F(s,z)-f0]:[]),...(f1<1?[(s,y,z)=>f1-F(s,z)]:[]),...az(z0,z1),(s,y,z)=>.5-Math.abs(y-W.y(Math.abs(z)))],{b:[W.le(z0)-.2,HI(W.te(z0),W.te(z1))+.2],ok:o.low?DNW:UPW,to,pid:1,only:o.only||[C.w,C.b,C.c],...o.m})};
 // soft patches of another tone. th: how much of the surface stays as it is
 const blot=(sd,sc,th)=>{let r=sd*7919+13;const q=()=>{r=(r*16807)%2147483647;return r/2147483647*6.283},a=[q(),q(),q(),q()],k=1/sc;return(s,y,z)=>Math.sin(s*k*1.7+z*k*.8+a[0])+Math.sin(z*k*1.9-s*k*.7+y*k*1.2+a[1])+.7*Math.sin(y*k*1.6+s*k*2.6-z*k*.9+a[2])+.5*Math.sin(s*k*3.3+z*k*2.7+a[3])-th};
 J.blot=(sd,sc,th,to,o={})=>mark([blot(sd,sc,th),...(o.h||[])],{to,sub:o.sub||sc*.42,pid:0,...o});
 // straight-edged patches: flat cuts through the whole plane, each piece takes one of the colors
 J.splinter=(cuts_,cols,o={})=>J.marks.push({cuts:cuts_,cols,...o});
 J.paintNow=()=>{const kh=c=>parseInt(c.slice(1),16),H2=L/2,MK=J.marks.map(m=>({...m,only:m.only?new Set(m.only.map(kh)):null,T:m.cuts?new Map(Object.entries(m.cols).map(([a,b])=>[kh(a),b.map(kh)])):m.to&&typeof m.to==="object"?new Map(Object.entries(m.to).map(([a,b])=>[kh(a),kh(b)])):null,to1:typeof m.to==="string"?kh(m.to):-1,b0:m.b?m.b[0]:-1e9,b1:m.b?m.b[1]:1e9}));
  const at6=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,a[3]+(b[3]-a[3])*t,a[4]+(b[4]-a[4])*t,a[5]+(b[5]-a[5])*t],val=(f,v)=>f(H2-v[0],v[1],v[2]);
  // cuts one triangle along an edge: the parts inside go to I_, the parts outside to O_
  const cut=(T,f,I_,O_)=>{const d=[val(f,T[0]),val(f,T[1]),val(f,T[2])];if(d[0]>=-1e-5&&d[1]>=-1e-5&&d[2]>=-1e-5){I_.push(T);return}if(d[0]<=1e-5&&d[1]<=1e-5&&d[2]<=1e-5){O_.push(T);return}const A_=[],B_=[];for(let i=0;i<3;i++){const j=(i+1)%3,a=T[i],b=T[j],p=d[i],q=d[j];(p>=0?A_:B_).push(a);if(p>=0!==q>=0){const m=at6(a,b,p/(p-q));A_.push(m);B_.push(m)}}for(let i=1;i<A_.length-1;i++)I_.push([A_[0],A_[i],A_[i+1]]);for(let i=1;i<B_.length-1;i++)O_.push([B_[0],B_[i],B_[i+1]])};
  const halve=(T,d,out)=>{let m=0,k=0;for(let i=0;i<3;i++){const a=T[i],b=T[(i+1)%3],l=(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2;if(l>m){m=l;k=i}}if(m<=d){out.push(T);return}const a=T[k],b=T[(k+1)%3],c=T[(k+2)%3],h=at6(a,b,.5);halve([a,h,c],d,out);halve([h,b,c],d,out)};
  const apply=(m,q,R)=>{const to=m.T?m.T.get(q.k):m.to1;
   if(m.cuts){let P_=[[q.T,0]];m.cuts.forEach((f,i)=>{const r=[];for(const[T,b]of P_){const x=[],y=[];cut(T,f,x,y);for(const k of x)r.push([k,b|1<<i]);for(const k of y)r.push([k,b])}P_=r});for(const[T,b]of P_)R.push({T,k:to[((Math.imul(b,0x9E3779B1)>>>0)>>>7)%to.length],id:q.id});return}
   let S_=[q.T];if(m.sub){S_=[];halve(q.T,m.sub*m.sub,S_)}const keep=[];for(const f of m.h){const r=[];for(const T of S_)cut(T,f,r,keep);S_=r;if(!S_.length)break}if(!S_.length){R.push(q);return}const k=to>=0?to:q.k,id=m.pid?up1(q.id,97+(m.pid-1)*31):q.id;if(!keep.length){R.push({T:q.T,k,id});return}for(const T of keep)R.push({T,k:q.k,id:q.id});for(const T of S_)R.push({T,k,id})};
  for(const M of[A,lids]){const Mp=M.p,Mn=M.n,Mc=M.c,Mi=M.i,n=Mp.length/9,p=[],nn=[],c=[],ii=[];for(let t=0;t<n;t++){const a=t*9,k0=Math.round(Mc[a]*255)*65536+Math.round(Mc[a+1]*255)*256+Math.round(Mc[a+2]*255),s0=H2-Mp[a],s1=H2-Mp[a+3],s2=H2-Mp[a+6],lo=s0<s1?s0<s2?s0:s2:s1<s2?s1:s2,hi=s0>s1?s0>s2?s0:s2:s1>s2?s1:s2,y0=Mp[a+1],y1=Mp[a+4],y2=Mp[a+7],z0=Mp[a+2],z1=Mp[a+5],z2=Mp[a+8],nx=(Mn[a]+Mn[a+3]+Mn[a+6])/3,ny=(Mn[a+1]+Mn[a+4]+Mn[a+7])/3,nz=(Mn[a+2]+Mn[a+5]+Mn[a+8])/3;let L_=null;
    for(const m of MK){if(hi<m.b0||lo>m.b1||m.ok&&!m.ok(nx,ny,nz))continue;
     if(!L_){if(m.only&&!m.only.has(k0)||m.T&&!m.T.has(k0))continue;if(!m.sub&&!m.cuts){let no=false;for(const f of m.h)if(f(s0,y0,z0)<=0&&f(s1,y1,z1)<=0&&f(s2,y2,z2)<=0){no=true;break}if(no)continue}L_=[{T:[0,3,6].map(j=>[Mp[a+j],Mp[a+j+1],Mp[a+j+2],Mn[a+j],Mn[a+j+1],Mn[a+j+2]]),k:k0,id:Mi[t*3]}]}
     const R=[];for(const q of L_)if(m.only&&!m.only.has(q.k)||m.T&&!m.T.has(q.k))R.push(q);else apply(m,q,R);L_=R}
    if(!L_){for(let j=0;j<9;j++){p.push(Mp[a+j]);nn.push(Mn[a+j]);c.push(Mc[a+j])}ii.push(Mi[t*3],Mi[t*3+1],Mi[t*3+2])}
    else for(const q of L_){const r=(q.k>>16)/255,g=(q.k>>8&255)/255,b=(q.k&255)/255;for(const v of q.T){p.push(v[0],v[1],v[2]);nn.push(v[3],v[4],v[5]);c.push(r,g,b);ii.push(q.id)}}}
   M.p=p;M.n=nn;M.c=c;M.i=ii}};
 // ---------- landing gear, drawn with the shared gearLeg(), gearBay() and gearDoor(). n = nose [s, where the leg starts, wheel radius], m = main [s, leg start z, y, wheel z, radius, top of the leg ahead of the wheel] ----------
 // k: kind of main leg. nb, mb: which way the wheels fold, -1 forward, 1 back. tand: two wheels in a row, which the shared legs don't have
 J.gear=(n,m,o={})=>{putEngine(n[0]);if(inn)J.gh=HI(J.gh,Rb-yc+(P.st?.66:.3)/k,peg?(P.st?1.1:.85)/k-yc:0);if(scr){const z=(ne===2?E.W*1.07:E.W*.5)/k+.3;if(m[1]<z+.1){m=[m[0],z+.1,m[2],HI(m[3],z+.35),...m.slice(4)];o={...o,zb:z+.3,bw:.2,k:"leg",tand:o.tand}}}const gh=J.gh,navy=P.naval,tw=o.twin||navy,nz=o.nz||0,s=n[0],rn=n[2],saw=P.st?.1:0,dc={c:C.b,saw},fl=(a,z)=>{const y=J.floor(a,z);return y===null?n[1]:y},y0=fl(s-.1,nz)+.14,nb=o.nb||-1,nw=navy||tw?.24:.19,a=nb<0?s-1.05:s-.14,b=nb<0?s+.14:s+1.05;
  gearLeg(A,X,s,y0,nz,-gh,nz,rn,tw?rn*.27:rn*.33,C,{kind:tw?"twin":"fork",th:navy?1.6:1.05,fw:.1,drag:o.back||-.75,sc:1,light:1,launch:navy&&P.yr>=1962,hub:"#AFB5B5",bay:{s0:a,s1:b,z0:nz-nw,z1:nz+nw,y:fl}});two(g=>gearDoor(A,X,a+.04,b-.04,nz+g*nw,fl,LO(.38,(y0+gh)*.4),{...dc,out:g,lean:7,saw:saw*.7}));
  const[ms,mz0,my,mz,mr,ln=0]=m,mb=o.mb||-1,bw=o.bw||.27,w=mr*.31,fm=(a,z)=>{const y=J.floor(a,z);return y===null?my:y},m0=mb<0?ms-mr*2-.35:ms-.25,m1=mb<0?ms+.25:ms+mr*2+.35,zb=o.zb===undefined?mz0:o.zb;
  two(g=>{const bay=o.bay===0?null:{s0:m0,s1:m1,z0:g*HI(.06,zb-bw),z1:g*(zb+bw),y:fm},yt=HI(my,fm(ms-ln,mz0)+.1),doors=o.bay===0||o.md===0?[]:[{...dc,s0:m0+.04,s1:m1-.04-(mb<0?mr*.8:0),z:g*(zb+bw),y:fm,d:LO(.5,(fm(ms,zb)+gh)*.45),lean:o.dl===undefined?10:o.dl}];
   if(o.tand){if(bay)gearBay(A,X,bay.s0,bay.s1,bay.z0,bay.z1,bay.y);doors.forEach(d=>gearDoor(A,X,d.s0,d.s1,d.z,d.y,d.d,d));const zi=g*(mz-w-.11),y=-gh+mr,mid=[X(ms),y,zi];for(const d of[-1,1]){wheel(A,X(ms+d*mr*1.05),y,g*mz,mr,w,"#AFB5B5",{});rod(A,[X(ms+d*mr*1.05),y,zi],[X(ms+d*mr*1.05),y,g*mz],.045,K.steelD,I(),7)}rod(A,[X(ms-mr*1.15),y,zi],[X(ms+mr*1.15),y,zi],.06,K.steelL,I(),8);const t=[X(ms-ln),yt,g*mz0],h=[0,1,2].map(i=>lerp(t[i],mid[i],.5));rod(A,t,h,.09,K.steelL,I(),10);rod(A,h,mid,.055,"#DCE1E3",I(),8);rod(A,[X(ms-ln+.9),yt,g*mz0],h,.035,K.steel,I(),6);rod(A,[X(ms-.25),yt,g*(mz0-.45)],h,.03,K.steel,I(),6)}
   else gearLeg(A,X,ms,yt,g*mz0,-gh,g*mz,mr,w,C,{kind:o.k||"leg",th:(navy?1.3:1)*(o.th||1),fw:ln+(o.k==="trail"?.3:.06),brace:o.br===undefined?0:o.br,drag:o.dg===undefined?mb<0?.8:-.8:o.dg,twin2:o.twin2,wh:o.wh,hub:"#AFB5B5",lo:o.lo,cover:o.cover,...(bay?{bay}:{}),doors})});
  if(navy){const h=o.hook||[L*.74,-.5,L*.95];hook(A,[X(h[0]),h[1],0],[X(h[2]),HI(-gh+.36,h[1]-.55),0],.045)}};
 return J}
const scale=(M,k)=>{for(let i=0;i<M.p.length;i++)M.p[i]*=k;return M};
const dark=(c,t)=>mixc(c,"#2E363C",t),pale=(c,t)=>mixc(c,"#E6EAEA",t);
// the quiet lines and small things nearly every plane has. o.tr overrides or switches off ("0") any of them, all in real meters
const finish=(J,C,o)=>{const t=o.tr||{},g=J.gl||[.2*J.L,.3*J.L],r=o.rad||t.rad||.1*J.L,y=J.P.yr,st=J.P.st,W=J.W,hs=W.hs,z0=W.z0;
 // wing: a line along the main spar, a few across, and a walkway beside the body
 if(t.wing!==0){const zs=t.ribs||[.36,.62,.85];J.wingP(.16,.44,z0,lerp(z0,hs,zs[0]));J.wingP(.16,.44,lerp(z0,hs,zs[0]),lerp(z0,hs,zs[1]),null,{m:{pid:2}});J.wingP(.16,.44,lerp(z0,hs,zs[1]),lerp(z0,hs,zs[2]));J.wingP(.44,.72,lerp(z0,hs,zs[0]*.5),lerp(z0,hs,zs[1]*.92),null,{m:{pid:2}});J.wingP(.2,.6,lerp(z0,hs,.1),lerp(z0,hs,.52),null,{low:1});if(!st&&t.walk!==0)J.wingP(.3,.72,z0,lerp(z0,hs,.1)+.25,{[C.w]:dark(C.w,.13)})}
 // back: doors along the spine
 const s0=g[1]+.25,s1=J.fin?J.fin.s0+.3:.72*J.L,n=t.spine===undefined?4:t.spine,w=t.sw||.3;for(let i=0;i<n;i++)J.back(lerp(s0,s1,i/n)+.06,lerp(s0,s1,(i+1)/n)-.06,0,w*(i%2?1.25:1),null,{m:{pid:i%2+1}});
 // nose: electronics doors and a darker sheet ahead of the glass against glare
 if(t.avi!==0){const a=r+.18,b=g[0]+.25,ym=t.ay===undefined?.05:t.ay;if(b-a>.5){J.side(a,lerp(a,b,.52),ym-.2,ym+.24,null,{z:[.1,2]});J.side(lerp(a,b,.58),b,ym-.24,ym+.2,null,{z:[.1,2],m:{pid:2}})}J.side(g[0]+.45,g[0]+1.5,ym-.34,ym+.06,null,{z:[.1,2]})}
 if(!st&&t.glare!==0)J.backP([[LO(r+.05,g[0]-.5),0],[LO(r+.05,g[0]-.5),.16],[g[0]+.32,.44],[g[0]+.32,0]],dark(C.a,t.gk||.42));
 // belly: bay doors along the middle
 if(t.keel!==0)for(let i=0;i<3;i++)J.belly(lerp(.36,.66,i/3)*J.L+.05,lerp(.36,.66,(i+1)/3)*J.L-.05,0,.42,null,{m:{pid:i%2+1}});
 // hot metal around the exhaust
 if(t.hot!==0&&J.inn&&J.ab){const a=J.sK-(t.hot||.55),hs_=t.hc||["#8D8982","#7F7A72"],R=J.rk+.22/J.k+(t.hr||0);J.mark([s=>s-a,s=>J.sK+.03-s,(s,q,z)=>R-Math.hypot(Math.abs(z)-J.zc,q-J.yc)],{b:[a,J.sK+.1],to:{[C.a]:hs_[0],[C.u]:hs_[1],[C.b]:hs_[1]},pid:1})}
 // pale light strips used for flying close together at night
 if(y>=1978&&t.strips!==0&&st<3){const c="#CDCFB9",S=t.strips||[[g[0]-.05,g[0]+.75,.3]];for(const[a,b,h]of S)J.side(a,b,h-.04,h+.04,c,{m:{pid:0}});if(J.fin&&!st){const f=J.fin,h=lerp(f.y0,f.y1,.56),a=lerp(lerp(f.s0,f.t0,.56),lerp(f.s1,f.t1,.56),.3);J.side(a,a+.62,h-.045,h+.045,c,{m:{pid:0}})}}
 // another tone on the fin tip, where the aerials are
 if(J.fin&&t.cap!==0&&!st){const f=J.fin,c=lerp(f.y0,f.y1,t.cap||.9);J.mark([(s,q)=>q-c],{b:[f.s0,f.t1+.5],to:{[C.f]:t.cc||dark(C.a,.3)},pid:1,ok:SDW_});}};
const SDW_=(x,y,z)=>true;
// where things sit, for the parts that are added later: same axes and size as the finished mesh
const places=(J,C,o,k)=>{const q=o.at||{},P=J.P,sc=p=>p.map((v,i)=>typeof v==="number"?v*k:v),W=J.W,T=J.flat,F=J.fin,gl=J.gl||[.2*J.L,.32*J.L],cs=s=>cl(s/k,.03,J.L*.97),surf=(w,z0)=>({hs:w.hs*k,z0:z0*k,le:z=>w.le(z/k)*k,te:z=>w.te(z/k)*k,y:z=>w.y(z/k)*k,t:z=>w.th(z/k)*.5*k}),nn=(v,d)=>(v===null?d:v)*k,wide=new Map(),
 half=s=>{const t=cs(s),key=Math.round(t*50);let w=wide.get(key);if(w===undefined){w=.05;for(const q of J.skins)if(t>=q.a&&t<=q.b)for(const p of q.f(t))w=HI(w,Math.abs(p[2]));wide.set(key,w)}return w*k},sov=/^(Su|MiG)/.test(P.name||""),eu=/^(Torn|Mir|Grip|Raf|Typh|Vigg|GCAP|FCAS|Flyg)/.test(P.name||""),seat=(gl[0]+(gl[1]-gl[0])*.42),heads=J.pil||(P.seats>1?[gl[0]+(gl[1]-gl[0])*.34,gl[0]+(gl[1]-gl[0])*.62]:[seat]);
 return{s0:0,L:J.L*k,k,made:P.name&&(PL[P.name]||NEXT[P.name])?0:1,sov,eu,top:(s,z=0)=>nn(J.roof(cs(s),0),.3),bot:s=>nn(J.floor(cs(s),0),-.3),half,on:(s,y)=>J.half(cs(s),y/k)*k,roof:(s,z)=>nn(J.roof(cs(s),z/k),.3),floor:(s,z)=>nn(J.floor(cs(s),z/k),-.3),
  wing:surf(W,W.z0),tail:T?surf(T,T.Q[0][0]):null,fin:F?{z:F.z*k,lean:F.z?Math.asin(LO(1,Math.tan((90-F.cant)*DG)))/DG:0,s0:F.s0*k,s1:F.s1*k,tip:[F.t0*k,F.t1*k],y0:F.y0*k,y1:F.y1*k}:null,nose:(q.nose===0?0:o.rad||q.nose||.1*J.L)*k,glass:sc(gl),pilot:heads.map(s=>[s*k,J.gt?LO(...[-.19,-.1,0,.1,.19].map(d=>J.gt(s+d/k)))*k-.235:(J.roof(s,0)||.9)*k+.3]),
  pyl:(q.pyl||[.42,.66].map(u=>{const z=lerp(W.z0,W.hs,u);return[z,lerp(W.le(z),W.te(z),.35)]})).map(sc),rails:(q.rails||[]).map(sc),...(q.mis?{mis:q.mis.map(([a,z,t,h,y])=>[a,z*k,t*k,h,...(y===undefined?[]:[y*k])])}:{}),bay:q.bay?sc(q.bay):P.st?sc([.42*J.L,.62*J.L]):null,boom:q.boom&&!(P.naval&&/^F-35/.test(P.name))?q.boom*k:0,ground:q.ground||0,quiet:{strips:1,...(F&&F.z&&F.cant<72?{lights:1}:{}),...(P.st?{aerial:1,vanes:1}:{}),...q.quiet}}};
// ---------- the planes ----------
const PL={};
// the fold has to take the rails on the wing tips along, and they are longer than the wing is there
const tipW=W=>({...W,y:u=>W.y(HI(W.z0,LO(1,u*1.04)*W.hs)),sec:u=>{const c=W.sec(LO(1,u*1.04));return u>.93?{...c,le:c.le-1.6,te:c.te+.9}:c}});
const near=c=>c.slice(0,5)+(parseInt(c.slice(5),16)^1).toString(16).padStart(2,"0");
const made=(P,E,e,C0_,o)=>{let C0={...C0_};if(o.gray)C0=paint({...P,naval:false,yr:HI(1985,P.yr)});const C={...C0,r:o.rc||mixc(C0.a,C0.e,P.st?0:.55),l:mixc(C0.a,"#DDE2E4",.25),g:mixc(C0.w,"#C9D0D4",.35),...o.pal};C.u=near(C.b);C.f=near(C.a);const J=rig(P,E,e,C,o);J.pw=o.pw||.7;J.pt=o.pt||.8;o.draw(J,C);if(o.skin)o.skin(J,C);finish(J,C,o);J.paintNow();
 const k=J.k,fold=P.naval&&J.W&&!o.nofold?foldCut(J.A,tipW(J.W),{hs:J.W.hs*1.04,L:J.L},J.X,(o.fu||.64)/1.04):null;for(const M of[J.A,J.lids,J.fix,...(GLS?[GLS]:[])])scale(M,k);if(fold){fold.O.forEach(M=>scale(M,k));fold.y*=k;fold.z*=k}
 Object.assign(C0_,{a:C.a,b:C.b,w:C.w,c:C.c,e:C.e});return{fold,A:J.A,lids:J.lids,fix:J.fix,engs:J.engs,tilt:0,piv:[0,-J.gh*k],dir:-1,L:P.L,top:J.hi*k,tz:HI(J.tz,J.W?J.W.hs:0)*k,len0:0,len1:HI(J.far,J.inn?J.sN:0)*k,R:e.R,gh:J.gh*k,hs:(J.W?J.W.hs:.3*J.L)*k,g:places(J,C,o,k)}};

PL["F-15 Eagle"]={L:19.43,en:[.74,.1,17.95],gh:1.87,e0:8.6,pw:1.9,pt:.9,side:1.98,draw(J,C){
 J.hull([[0,.02,.03,-.03],[.25,.14,.17,-.13],[.8,.31,.37,-.26],[1.6,.47,.6,-.35],[2.6,.6,.82,-.41],[3.4,.66,.94,-.45],[4.6,.71,1,-.48,2.2],[6.4,.74,1.06,-.5,2.4],[7.1,.72,1.26,-.5,2.3],[8.4,.7,1.2,-.5,2.2],[10.5,.66,1.04,-.48,2.2],[12.6,.6,.86,-.45,2.2]],{rad:1.55,cut:[1.55,3.1,5.2],fat:1,N:30});
 J.hull([[5.85,.48,.76,-.54,9,.11,9,1.13,.5],[6.6,.5,.82,-.55,9,.13,9,1.15,.2],[7.7,.56,.88,-.56,8,.16,8,1.17],[9.4,.78,.9,-.54,7,.18,7,1.14],[12,.86,.89,-.52,6,.18,6,1.07],[14.6,.84,.86,-.53,5,.16,4,.98],[16,.74,.8,-.55,3.2,.12,2.6,.8]],{mouth:1.3,cut:[7.7,10.2,13.2],fat:1,lip:.03});
 J.tail(15.2,.69);J.hull([[12.6,.2,.84,.3,4,.57,4,1.72+J.dz],[15,.24,.84,.2,4,.52,4,1.73+J.dz],[17,.21,.72,.1,3.4,.42,3.4,1.72+J.dz],[18.5,.07,.46,.2,2,.33,2,1.7+J.dz]],{N:18,end:1});
 J.wing([[1.55,8.94,15.05],[4,11.44,15.05],[5.85,13.34,15.5],[6.52,14.02,14.5]],{y:.7,dh:-1,t:.058,tm:.34,fl:[[.84,2.1,3.95],[.82,4.05,5.75]]});
 J.surf([[0,15.7,18.6],[2.95,18.02,18.86]],{y:.78,z:1.74+J.dz,cant:88,t:.05,col:C.a,fl:[[.7,.55,2.1]],tail:1});J.turn([[17.6,.01],[17.72,.07],[18.85,.07],[18.95,.02]],C.e,3.74,1.84+J.dz);
 J.surf([[1.6,15.95,18.7],[2.85,17.05,19.03],[2.95,16.78,19.06],[3.75,17.82,19.25],[4.31,18.5,18.66]],{abs:1,z:J.dz,y:.25,dh:0,t:.045,tail:1});
 J.glass([[3.1,.16,.9,.93],[3.7,.42,.93,1.33],[4.5,.5,.98,1.62],[5.3,.5,1.02,1.69],[6.3,.44,1.06,1.55],[7.3,.34,1.1,1.28]],{fr:[3.95]});
 J.rod2([11.3,-.5,.36],[9.6,-.5,.36],.03,C.e);J.engine();J.gear([5.75,-.42,.28],[11.35,1.15,-.35,1.37,.44,.06],{})}};

PL["F-16 Fighting Falcon"]={L:15.03,en:[0,.02,14.5],gh:1.8,e0:6.6,pw:.75,pt:.8,side:.82,draw(J,C){const q=(s,r,y)=>[s,[0,y-r],[r*.71,y-r*.71],[r,y],[r*.71,y+r*.71],[0,y+r]];
 J.rod([0,-.245,0],[.62,-.235,0],.016,K.steelL,.03);
 J.lines([q(.5,.035,-.235),q(.9,.14,-.19),q(1.4,.27,-.1),[2.2,[0,-.41],[.36,-.3],[.52,0],[.37,.28],[0,.4]],[2.9,[0,-.42],[.4,-.31],[.6,0],[.42,.36],[0,.54]],[4,[0,-.37],[.43,-.28],[.72,0],[.46,.43],[0,.63]],[4.9,[0,-.33],[.46,-.25],[.87,0],[.49,.47],[0,.68]],[5.9,[0,-.36],[.52,-.3],[1.13,0],[.5,.52],[0,.9]],[7.1,[0,-.6],[.66,-.46],[1.36,0],[.54,.5],[0,.85]],[8.2,[0,-.88],[.74,-.62],[1.38,0],[.6,.48],[0,.78]],[10.8,[0,-.84],[.72,-.58],[1.32,0],[.64,.5],[0,.8]],[12.1,[0,-.76],[.6,-.54],[1.06,.0],[.6,.52],[0,.79]],[13.3,[0,-.64],[.47,-.45],[.66,.02],[.47,.49],[0,.68]]],{sh:[2],m:5,rad:2.2,cut:[2.2,5.2,8.2,10.9],fat:1});
 J.lines([[4.5,[0,-.94,.12],[.5,-.84,.1],[.74,-.56,0],[.5,-.38,-.1],[0,-.45,-.2]],[5.3,[0,-.95],[.54,-.86],[.79,-.56],[.56,-.3],[0,-.3]],[7.2,[0,-.93],[.55,-.84],[.82,-.5],[.6,-.2],[0,-.2]],[9.4,[0,-.86],[.5,-.76],[.74,-.5],[.5,-.2],[0,-.2]]],{m:5,mouth:0,bay:0});
 J.chin([[4.5,[0,-.94,.12],[.5,-.84,.1],[.74,-.56,0],[.5,-.38,-.1],[0,-.45,-.2]]],1.1);
 J.tail(12.4,.66);J.loop([[11,[.5,-.16],[1.3,-.04],[1.3,.06],[.5,.16]],[12.1,[.5,-.15],[1.06,-.06],[1.06,.08],[.5,.17]],[14.25,[.52,-.03],[1.05,-.02],[1.05,.03],[.52,.05]]],{bay:0,end:1});
 J.wing([[.9,6.74,10.85],[1.36,7.11,10.85],[4.6,9.71,10.85]],{y:0,t:.042,fl:[[.77,1.45,3.45]],sl:[.13,1.5,4.55]});J.turn([[8.35,.01],[8.55,.045],[10.9,.05],[11.05,.02]],C.e,0,4.66);
 J.surf([[-.5,9.1,13.95],[0,11.4,13.95],[2.14,13.8,15.03]],{one:1,y:1.18,cant:90,t:.05,col:C.a,fl:[[.72,.1,1.9]],tail:1});J.surf([[.9,12,14.5],[2.5,13.37,14.5],[2.8,13.66,14.26]],{abs:1,y:.02,cant:-10,t:.04,tail:1});
 J.surf([[0,10.45,11.9],[.66,10.9,11.86]],{y:-.55,z:.45,cant:-72,t:.04,col:C.b});
 J.glass([[2.75,.14,.5,.54],[3.2,.4,.55,.85],[3.9,.5,.6,1.13],[4.5,.51,.64,1.21],[5.15,.46,.7,1.15],[5.8,.33,.8,1.01],[6.35,.1,.87,.9]],{kind:"one",fr:[5.15],gc:GOLD});
 J.engine();J.gear([5.25,-.86,.24,.15],[9.25,.5,-.62,1.18,.35,.1],{nb:1,back:-.8,k:"splay",lo:{y:-.8,z:.46},dg:-.7,zb:.36,bw:.22,dl:4})}};

PL["F-22 Raptor"]={L:18.92,en:[.74,.14,16.85],gh:1.76,e0:8.2,pw:2,pt:.9,side:2.25,draw(J,C){
 J.lines([[0,[0,-.01],[.01,-.01],[.015,0],[.01,.01],[0,.015]],[.6,[0,-.2],[.12,-.19],[.28,.02],[.15,.16],[0,.22]],[1.95,[0,-.5],[.32,-.47],[.69,.12],[.42,.46],[0,.62]],[3.3,[0,-.61],[.44,-.58],[.84,.22],[.56,.68],[0,.92]],[4.7,[0,-.64],[.5,-.61],[.94,.34],[.62,.82],[0,1.06]],[5.9,[0,-.66],[.5,-.62],[.98,.38],[.66,.9],[0,1.16]],[7.6,[0,-.66],[.5,-.62],[1.1,.38],[.66,.84],[0,1.02]]],{sh:[1,2],m:5,fat:1,cut:[1.3,2.9]});
 J.loop([[4.9,[.58,-.47,.66],[1.16,-.6,1.34],[1.82,.34,.9],[1.02,.4,0]],[6.9,[.4,-.64],[1.2,-.68],[2.06,.4],[.9,.9]],[7.4,[.4,-.64],[1.2,-.68],[2.1,.41],[.9,.9]]],{mouth:1.2,bay:0,lip:.05});
 J.lines([[6.7,[0,-.67],[1.19,-.67],[2.05,.4],[.95,.88],[0,1.04]],[8.4,[0,-.7],[1.26,-.69],[2.2,.42],[1,.88],[0,1]],[11,[0,-.68],[1.36,-.66],[2.36,.42],[1.1,.88],[0,.95]],[13.2,[0,-.6],[1.38,-.56],[2.46,.42],[1.2,.84],[0,.9]],[15.2,[0,-.42],[1.3,-.38],[2.5,.42],[1.15,.7],[0,.72]]],{sh:[1,2],m:5,fat:1,cut:[8.9,11.3,13.1],end:1});
 J.tail(14.6,.74);J.loop([[13,[1.3,-.1],[2.3,.3],[2.45,.44],[1.3,.6]],[15.6,[1.36,-.02],[2.6,.3],[2.6,.44],[1.36,.5]],[17.5,[1.36,.3],[1.9,.34],[1.9,.4],[1.36,.42]]],{bay:0,end:1});J.hull([[14.8,.16,.55,-.3,3],[16.6,.1,.3,-.1,3],[17.7,.04,.2,.06,2]],{N:12,bay:0});
 J.wing([[2.1,8.3,15.8],[2.95,9.09,15.5],[6.02,11.9,14.5],[6.78,12.6,13.72]],{y:.42,dh:-3.2,t:.045,tm:.3,fl:[[.82,3,4.55],[.8,4.65,5.95]],sl:[.09,2.7,6.6],ed:C.g});
 J.surf([[0,13.05,17.25],[3.25,14.5,15.8]],{y:.42,z:1.5+J.dz*.6,cant:62,t:.045,col:C.a,fl:[[.62,.35,2.95]],tail:1,ed:C.g});
 J.surf([[1.85,15.45,17.95],[2.9,15.8,18.92],[4.5,17.2,18.4]],{abs:1,y:.36,cant:-1,t:.04,tail:1,ed:C.g});
 J.glass([[2.5,.1,.78,.8],[3.1,.4,.82,1.16],[3.9,.5,.9,1.52],[4.5,.5,.98,1.57],[5.2,.42,1.06,1.44],[5.95,.12,1.14,1.2]],{kind:"stealth"});
 J.engine();J.gear([5.35,-.6,.29],[11.3,1.25,-.5,1.62,.46,0],{})}};

// ---------- swing wings: o.w = outer wing with the front edge swept as it stands on the ground ----------
PL["F-14 Tomcat"]={L:19.1,en:[1.52,-.12,18.95],gh:1.58,e0:8.6,pw:2.5,pt:.75,side:2.15,nofold:1,draw(J,C){
 J.hull([[0,.02,.03,-.03],[.4,.17,.17,-.17],[1.3,.4,.42,-.4],[2.4,.56,.68,-.54],[3.2,.62,.86,-.6],[4.6,.68,.98,-.62,2.2],[6.4,.7,1.02,-.6,2.3],[7.6,.7,1.34,-.56,2.2],[9,.68,1.25,-.5,2.2],[11,.62,1.02,-.3,2.2],[13.4,.5,.84,-.1,2.3]],{rad:1.5,cut:[1.5,3,5.4],fat:1,N:30});J.rod([0,0,0],[-.45,0,0],.03,K.steelL,.012);
 J.rod([1.75,-.56,0],[1.75,-.72,0],.07,C.e);J.turn([[1.45,.02],[1.55,.13],[2.5,.14],[2.7,.03]],C.e,-.76);
 // the flat pancake between the engines, and the gloves
 J.lines([[6.9,[0,.1],[.7,.12],[1.78,.52],[1.7,.7],[.7,.74],[0,.8]],[8.6,[0,.06],[.9,.1],[2.35,.5],[2.2,.72],[.8,.8],[0,.86]],[10.4,[0,.04],[.9,.08],[3.3,.5],[3.2,.76],[.9,.82],[0,.86]],[11.3,[0,.03],[.9,.06],[3.55,.5],[3.45,.78],[.9,.82],[0,.85]],[13.6,[0,.02],[.9,.05],[2.85,.45],[2.7,.76],[.9,.78],[0,.8]],[15.2,[0,0],[.9,.04],[2.3,.35],[2.2,.58],[.9,.66],[0,.68]],[17.4,[0,.02],[.72,.05],[.8,.2],[.78,.3],[.6,.36],[0,.38]],[18.8,[0,.1],[.6,.11],[.66,.16],[.64,.2],[.5,.24],[0,.25]]],{sh:[2,3],m:3,fat:1,cut:[8.6,11.3,14],end:1});
 J.loop([[6.05,[.9,-.78,.55],[1.98,-.62,.5],[2.14,.42,0],[1.06,.5,0]],[7.6,[.92,-.82],[2.08,-.68],[2.24,.5],[.98,.6]],[10.5,[.84,-.84],[2.16,-.76],[2.28,.55],[.86,.66]],[13.2,[.84,-.8],[2.1,-.76],[2.26,.5],[.84,.6]],[14,[.86,-.78],[2.1,-.74],[2.22,.48],[.86,.58]]],{mouth:1.5,m:4,cut:[7.6,10.4]});
 J.hull([[12.6,.72,.58,-.84,4.5,-.1,4.5,1.52],[14.6,.72,.58,-.83,3,-.12,3,1.52],[16.4,.69,.56,-.8,2.1,-.12,2.1,1.52]],{fat:1,cut:[14.4]});J.tail(16,.68);
 J.loop([[11.8,[2,-.1],[2.5,.1],[2.5,.5],[2,.66]],[16,[2,-.05],[2.42,.05],[2.42,.3],[2,.5]],[18.4,[2.02,.02],[2.34,.06],[2.34,.14],[2.02,.2]]],{bay:0,end:1});
 J.wing([[2.1,10.3,13.55],[3.4,10.72,13.72],[9.2,12.9,14.02],[9.7,13.25,13.98]],{y:.66,dh:.6,t:.085,tm:.3,fl:[[.8,3.2,8.7]],sl:[.13,3.9,9.2]});
 J.surf([[0,14.5,18.05],[2.65,18.05,19.15]],{y:.56,z:1.62+J.dz,cant:85,t:.05,col:C.a,fl:[[.7,.35,2.3]],tail:1});
 J.surf([[2,15.3,18.55],[2.5,15.75,18.75],[4.55,17.85,19.15],[5,18.35,18.95]],{abs:1,y:.12,cant:-2,t:.045,tail:1});
 J.surf([[0,13.9,16.6],[.62,14.9,16.4]],{y:-.72,z:1.75+J.dz,cant:-80,t:.04,col:C.b});
 J.glass([[2.9,.14,.78,.81],[3.5,.4,.84,1.3],[4.3,.5,.94,1.72],[5.1,.52,.99,1.84],[6,.51,1,1.84],[6.9,.47,1.04,1.68],[7.75,.36,1.16,1.36]],{fr:[3.6,5,5.22,6.55],flat:1,seats:2});
 J.engine();J.gear([4.95,-.58,.28],[12,2.25,.05,2.5,.47,-.1],{hook:[15.4,-.05,18.3],zb:1.6})}};

// ---------- the Flanker family: one body, different cockpits, tails and details ----------
const flanker=o=>({L:21.94,en:[1.2,-.36,20.05],gh:2.3,e0:10.6,pw:2.2,pt:.6,side:2.05,...o.p,draw(J,C){const two=o.two;
 if(!o.nopit)J.rod([0,-.5,0],[-.75,-.58,0],.035,K.steelL,.014);
 J.lines([[0,[0,-.52],[.015,-.51],[.02,-.5],[.015,-.49],[0,-.48]],[.5,[0,-.7],[.14,-.65],[.2,-.49],[.14,-.34],[0,-.27]],[1.3,[0,-.78],[.3,-.68],[.43,-.36],[.31,-.03],[0,.13]],[2.7,[0,-.74],[.44,-.58],[.66,-.13],[.47,.38],[0,.57]],[4,[0,-.66],[.5,-.5],[.78,.0],[.52,.56],[0,.84]],[5.6,[0,-.55],[.52,-.38],[.95,.06],[.54,.68],[0,1]],[7.3,[0,-.42],[.55,-.28],[1.2,.08],[.56,.72],[0,two?1.5:1.2]],[9,[0,-.3],[.6,-.24],[1.56,.08],[.6,.62],[0,two?1.34:1.04]],[10.4,[0,-.24],[.7,-.24],[2.06,.07],[.7,.48],[0,two?1.02:.84]],[12.6,[0,-.2],[.7,-.2],[2.28,.06],[.72,.36],[0,.56]],[14.6,[0,-.2],[.6,-.2],[2.3,.05],[.66,.24],[0,.3]],[15.4,[0,-.2],[.5,-.2],[2.24,.03],[.56,.18],[0,.24]]],{sh:[2],m:5,rad:2.7,cut:[2.7,5.2,8.2,11.2,13.4],fat:1,end:1});
 J.loop([[8.75,[.7,-.98,1.45],[1.56,-1.12,1.45],[1.72,-.24,0],[.78,-.2,0]],[10.9,[.66,-1.14],[1.66,-1.18],[1.78,-.1],[.68,-.1]],[13.4,[.64,-1.06],[1.7,-1.08],[1.78,0],[.66,0]],[14.2,[.7,-1],[1.66,-1.02],[1.72,0],[.7,0]]],{mouth:1.6,m:4,cut:[10.6]});
 J.hull([[12.8,.55,.2,-1.1,3.6,-.4,3.6,1.2],[14.8,.66,.38,-1.02,2.3,-.32,2.3,1.2],[17,.68,.4,-.98,2,-.28,2,1.2]],{fat:1,cut:[14.6,16.4]});J.tail(16.6,.68);
 J.hull([[13.6,.5,.3,-.3,2.6],[16,.42,.28,-.38,2.4],[19,.34,.26,-.32,2.2],[20.6,o.sting||.24,.2,-.22,2],[21.6,.12,.1,-.12,2],[21.94,.02,.0,-.04,2]],{N:20,bay:0,cut:[19.4]});
 J.loop([[14,[1.7,-.5],[2.34,-.34],[2.36,.04],[1.8,.1]],[17,[1.84,-.52],[2.36,-.44],[2.34,-.1],[1.84,-.04]],[18.8,[2.02,-.42],[2.28,-.4],[2.28,-.26],[2.02,-.24]]],{bay:0,end:1});
 J.wing([[1.7,10.3,14.5],[2.1,10.7,14.68],[7.15,15.27,17.2]],{y:.06,dh:0,t:.05,fl:[[.76,2.4,5.35]],sl:[.12,2.3,7.05]});if(o.ecm)J.turn([[13.5,.02],[13.8,.14],[17.3,.14],[17.6,.03]],C.e,.06,7.28);else J.turn([[13.75,.02],[13.9,.06],[17.1,.06],[17.27,.02]],C.e,.06,7.24);
 J.surf(o.fin||[[0,14.6,18.15],[3.25,17.35,18.42],[3.6,17.62,18.44]],{y:-.05,z:2.18+J.dz*.5,cant:90,t:.05,col:C.a,fl:[[.72,.45,3]],tail:1});
 J.surf([[2.1,16.55,20.02],[4.33,18.82,20.3],[4.9,19.4,19.95]],{abs:1,z:J.dz*.5,y:-.34,t:.04,tail:1});
 if(!o.nov)J.surf([[0,15.95,17.85],[.92,16.6,17.8]],{y:-.5,z:2.1+J.dz*.5,cant:-88,t:.04,col:C.b});
 if(o.can)J.surf([[1.05,7.5,9.3],[1.6,7.95,9.35],[3.15,9.3,10.15]],{abs:1,y:.14,cant:3,t:.045});
 if(two)J.glass([[3.75,.14,.76,.79],[4.3,.4,.84,1.18],[5.1,.5,.96,1.55],[6,.52,1.1,1.78],[6.9,.52,1.24,1.86],[7.7,.46,1.3,1.8],[8.6,.32,1.34,1.52]],{fr:[4.4,6.15,7.75],seats:2});else J.glass([[3.7,.14,.74,.77],[4.2,.4,.82,1.16],[4.9,.5,.9,1.5],[5.6,.5,.98,1.56],[6.5,.4,1.05,1.42],[7.3,.24,1.1,1.24]],{fr:[4.32]});
 J.turn([[3.5,.02],[3.58,.1],[3.75,.1],[3.86,.02]],K.black,.84+.04);
 J.engine();J.gear([7.9,-.4,.33],[13.8,1.95,-.45,2.16,.5,0],{twin:o.twn,zb:2.08,bw:.2})}});
PL["Su-27"]=flanker({});PL["Su-30"]=flanker({two:1});
PL["Su-35"]=flanker({nopit:1,twn:1,nov:1,sting:.28,ecm:1,fin:[[0,14.6,18.15],[3,17.2,18.4],[3.3,17.5,18.42]]});

PL["Gripen"]={L:14.1,en:[0,.03,14.1],gh:1.7,e0:6.4,pw:.95,pt:.68,side:.98,draw(J,C){
 J.rod([0,-.47,0],[.5,-.41,0],.014,K.steelL,.03);
 J.hull([[.45,.02,-.38,-.43],[.8,.15,-.22,-.52],[1.4,.32,.0,-.6],[2.1,.45,.18,-.64],[2.7,.5,.34,-.66],[3.6,.52,.44,-.67,2.2],[4.6,.54,.48,-.67,2.4],[5.5,.58,.72,-.67,2.6],[7,.62,.68,-.67,2.6],[9,.62,.66,-.66,2.5],[11,.6,.64,-.6,2.3],[12.3,.58,.58,-.52,2.05]],{rad:2.05,cut:[2.05,3.9,5.5,8],fat:1,N:30});
 J.hull([[4.15,.22,.18,-.48,7,-.15,7,.76,-.1],[4.6,.24,.24,-.54,7,-.15,7,.76,-.03],[5.6,.36,.38,-.63,5,-.13,5,.66],[7.4,.42,.42,-.64,4,-.12,4,.58],[9.2,.4,.4,-.6,3.4,-.1,3.4,.48],[11,.4,.36,-.5,3,-.07,3,.44],[12.6,.34,.3,-.38,2.6,-.04,2.6,.38]],{mouth:.9,cut:[5.5,7.6,9.8],fat:1,lip:.03});
 for(const g of[1,-1])J.slab([[4.02,.14,g*.535],[4.5,.14,g*.545]],[[4.08,-.44,g*.535],[4.5,-.44,g*.545]],.03,C.e,1);
 J.tail(11.8,.58);J.hull([[10.6,.1,.18,-.2,3,0,3,.84],[12.2,.13,.16,-.2,3,0,3,.82],[13.15,.05,.08,-.1,2,0,2,.72]],{N:12,bay:0});
 J.wing([[.75,6.5,12],[1.14,7.02,11.8],[2.96,9.12,11.68],[3.02,8.95,11.68],[3.95,10.35,11.6],[4.05,10.45,11.6]],{y:-.02,dh:-.5,t:.045,fl:[[.86,1.2,2.5],[.83,2.56,3.85]],sl:[.09,1.3,3.95]});J.turn([[9,.02],[9.2,.06],[12.05,.06],[12.25,.02]],C.e,-.06,4.13);
 J.surf([[.8,4.5,6.62],[1.2,5,6.68],[2.26,6.68,7.14]],{cn:1,abs:1,y:.24,cant:6,t:.045});
 J.surf([[-.3,9.2,13.1],[0,9.9,13.1],[1.3,11.6,13.05],[1.95,12.48,13.05]],{one:1,y:.66,cant:90,t:.05,col:C.a,fl:[[.72,.12,1.25]],tail:1});J.turn([[11.35,.02],[11.5,.07],[13,.07],[13.1,.04]],C.e,2.14);
 J.glass([[2.55,.12,.3,.33],[3.05,.36,.4,.62],[3.6,.44,.44,.86],[4.05,.45,.47,.93],[4.7,.42,.54,.89],[5.4,.3,.64,.8]],{fr:[3.55]});
 J.engine();J.gear([4,-.66,.19],[9,.72,-.5,1.17,.33,.1],{twin:1,nb:1,zb:.72,bw:.2})}};

PL["Tornado"]={L:16.72,en:[.53,.44,14.85],gh:1.83,e0:7.4,pw:1.35,pt:.95,side:1.5,draw(J,C){
 J.rod([0,-.1,0],[.6,-.1,0],.015,K.steelL,.03);
 J.hull([[.56,.02,-.07,-.13],[.9,.15,.07,-.26],[1.5,.36,.34,-.44],[2.15,.53,.58,-.54],[3,.62,.72,-.58,2.3],[4.3,.72,.84,-.61,2.8],[5.6,.77,.92,-.62,3.2],[7.4,.78,.96,-.62,3.2]],{rad:2.1,cut:[2.1,3.4,5],fat:1,N:30});
 J.hull([[5.95,.37,.9,.0,9,.45,9,1.19,.46],[6.6,.38,.94,-.06,9,.44,9,1.18,.2],[7.4,.5,.95,-.3,8,.33,8,1.05]],{mouth:.6,cut:[6.9]});
 J.hull([[5,.7,.1,-.6,5],[6,.95,.08,-.62,5],[7,1.34,.06,-.63,6],[8,1.38,.06,-.62,6]],{N:24});J.hull([[7.05,1.4,.93,-.6,7],[7.6,1.42,.95,-.63,7],[9,1.36,.95,-.63,6.5],[11.5,1.28,.94,-.6,6],[13,1.15,.93,-.3,4.5],[14.1,1.02,.9,.0,3.6]],{N:36,fat:1,cut:[8.6,10.4,12.2],end:1,front:1});J.tail(13,.54);
 J.hull([[6.2,.4,1.42,.5,2.2],[7.2,.4,1.42,.5,2.2],[9,.3,1.36,.5,2.4],[11.2,.22,1.3,.5,2.4],[13,.16,1.16,.5,2.4],[14.7,.08,.9,.6,2]],{N:16,fat:1,bay:0,cut:[8.4]});
 J.surf([[1.2,6.8,9.8],[1.5,7.1,9.9],[2.15,8.22,10],[2.3,8.5,9.9]],{gl:1,abs:1,y:.66,t:.13,tm:.4,two:1,tt:.9});
 J.wing([[1.35,7.95,10.22],[2.2,8.32,10.45],[6.58,10.27,11.73],[6.95,10.75,11.83]],{y:.68,dh:-3.5,t:.1,tm:.28,fl:[[.76,1.7,6.5]],sl:[.13,2.4,6.5]});
 J.surf([[-.1,10.2,14.4],[.35,11.15,14.5],[1,12.05,14.85],[2.85,14.6,16.12],[3.1,14.95,16.5],[3.22,15.4,16.72]],{one:1,y:1.05,cant:90,t:.055,tm:.26,col:C.a,fl:[[.72,.5,2.5]],tail:1});J.turn([[13.9,.01],[14.1,.07],[16.3,.07],[16.5,.03]],C.e,3.72);
 J.hull([[10.75,.1,1.95,1.1,4],[10.9,.14,1.97,1.1,4],[12,.13,1.95,1.1,4],[12.6,.06,1.8,1.1,3]],{N:12,bay:0,front:1});
 J.surf([[.95,11.1,14.9],[1.3,11.6,15],[3.42,14.9,15.72]],{abs:1,y:.12,cant:-1,t:.045,tail:1});
 J.glass([[2.5,.15,.62,.65],[3.2,.42,.7,1.0],[3.9,.53,.78,1.3],[5,.55,.86,1.49],[6,.52,.93,1.49],[6.9,.42,.98,1.43]],{fr:[3.85,5.3],flat:1,seats:2});
 J.engine();J.gear([4.3,-.58,.23],[9.5,.95,-.5,1.5,.38,0],{twin:1,hook:[11.5,-.55,14.6],zb:.85})}};

PL["F/A-18 Hornet"]={gray:1,L:17.06,en:[.52,-.06,16.65],gh:1.82,e0:9.6,pw:1.2,pt:.85,side:1.3,fu:.69,draw(J,C){
 J.hull([[0,.02,.03,-.03],[.4,.2,.2,-.17],[1.1,.4,.44,-.33],[2,.53,.64,-.42],[3.1,.57,.78,-.46],[4.5,.6,.92,-.5],[6.3,.6,1.06,-.52],[7,.6,1.22,-.52],[8.6,.62,1.14,-.55],[10.5,.62,.98,-.55],[12.6,.55,.76,-.5],[14,.4,.56,-.4]],{rad:1.7,cut:[1.7,3,4.8,7.4,9.8],fat:1,N:30});
 J.surf([[.35,2.85,9.8],[.62,3.3,9.9],[.84,3.72,10],[.96,4.25,10],[1.04,5.7,10.1],[1.28,7.5,10.1],[1.42,8.9,10.2]],{abs:1,y:.34,t:.022,tm:.17,tt:.9,two:1});
 J.hull([[8.95,.4,.24,-.68,3,-.16,2.5,.83,.14],[9.6,.46,.3,-.76,3,-.16,2.5,.83,.03],[11,.54,.48,-.78,3.2,-.1,2.6,.8],[12.6,.56,.6,-.72,3,-.05,2.4,.72],[14.4,.52,.52,-.6,2.3,-.05,2.2,.6]],{mouth:1,cut:[10.2,12.2],fat:1});J.tail(14,.56);
 for(const g of[1,-1])J.slab([[8.5,.2,g*.66],[9.1,.24,g*.66]],[[8.75,-.55,g*.6],[9.3,-.6,g*.6]],.04,C.e,1);
 J.hull([[9,1,.5,.1,4],[11,1.15,.62,.1,4.5],[13,1.05,.66,.1,4.5],[15,.86,.48,.1,3.6],[15.9,.6,.34,.05,3]],{N:26,fat:1,cut:[12.2],end:1});
 J.wing([[1.2,8.72,13],[1.4,8.82,13],[5.45,11.05,12.68]],{y:.38,dh:-3,t:.05,fl:[[.74,1.5,3.7],[.72,3.85,5.3]],sl:[.14,1.6,5.35]});J.turn([[9.95,.02],[10.15,.06],[12.75,.06],[12.95,.02]],C.e,.16,5.52);
 J.surf([[-.15,11.7,14.9],[2.35,14,15.06]],{y:.5,z:.88+J.dz*.5,cant:70,t:.05,col:C.a,fl:[[.66,.2,1.5]],tail:1});
 J.surf([[.95,13.6,16],[3.15,16.15,17.06],[3.28,16.35,16.95]],{abs:1,y:-.04,cant:-2,t:.045,tail:1});
 J.glass([[3,.14,.76,.79],[3.5,.4,.82,1.13],[4.2,.48,.89,1.47],[5,.49,.97,1.58],[5.9,.44,1.04,1.48],[6.9,.3,1.12,1.25]],{fr:[3.9]});
 J.engine();J.gear([4.9,-.48,.27],[10.3,.95,-.55,1.55,.37,.12],{k:"trail",hook:[14,-.62,16.6],zb:.85,mb:1})}};

PL["F/A-18E Super Hornet"]={L:18.31,en:[.6,-.08,17.75],gh:1.95,e0:10.2,pw:1.6,pt:.85,side:1.72,fu:.68,draw(J,C){const two=J.P.seats>1;
 J.hull([[0,.02,.03,-.03],[.4,.21,.2,-.17],[1.1,.41,.45,-.34],[2,.55,.66,-.44],[3.1,.59,.8,-.48],[4.5,.62,.94,-.52],[6.4,.62,1.08,-.55],[two?8:7.2,.62,two?1.36:1.24,-.56],[9.6,.64,1.14,-.58],[11.6,.64,.98,-.58],[13.6,.57,.76,-.52],[15,.42,.56,-.42]],{rad:1.75,cut:[1.75,3,4.8,7.8,10.4],fat:1,N:30});
 J.surf([[.35,2.8,10.6],[.62,3.15,10.7],[1,3.85,10.8],[1.32,4.9,10.9],[1.6,6.4,10.9],[1.84,8.1,11],[1.96,9.7,11]],{abs:1,y:.34,t:.022,tm:.18,tt:.9,two:1});
 J.loop([[9.1,[.78,-.8,.62],[1.42,-.8,.72],[1.74,.24,.1],[.86,.24,0]],[10.6,[.68,-.84],[1.46,-.84],[1.76,.3],[.72,.4]],[12.6,[.4,-.82],[1.4,-.8],[1.72,.34],[.5,.6]],[14,[.3,-.74],[1.3,-.7],[1.5,.34],[.4,.58]]],{mouth:1.2,m:3,cut:[10.4,12.3],fat:1});
 for(const g of[1,-1])J.slab([[8.75,.2,g*.7],[9.3,.24,g*.7]],[[9.1,-.62,g*.65],[9.8,-.66,g*.65]],.04,C.e,1);
 J.hull([[12.8,.6,.6,-.76,3,-.06,2.6,.78],[15.2,.58,.52,-.64,2.3,-.06,2.2,.66]],{fat:1});J.tail(14.8,.6);
 J.hull([[9.6,1.3,.52,.1,4],[11.8,1.45,.62,.1,4.5],[14,1.25,.66,.1,4.5],[16,.95,.48,.1,3.6],[16.9,.66,.34,.05,3]],{N:26,fat:1,cut:[13],end:1});
 J.wing([[1.7,9.35,13.95],[1.96,9.52,13.95],[4.62,11.15,13.7],[4.7,10.88,13.7],[6.45,12,13.55]],{y:.38,dh:-3,t:.05,fl:[[.76,2.05,4.4],[.72,4.75,6.3]],sl:[.13,2.1,6.35]});J.turn([[10.8,.02],[11,.06],[13.65,.06],[13.85,.02]],C.e,.12,6.53);
 J.surf([[-.15,12.35,15.95],[2.6,14.85,16.25]],{y:.5,z:1.02+J.dz*.5,cant:70,t:.05,col:C.a,fl:[[.66,.2,1.75]],tail:1});
 J.surf([[1.1,14.55,17],[3.5,17,18.31],[3.68,17.25,18.2]],{abs:1,y:-.04,cant:-2,t:.045,tail:1});
 if(two)J.glass([[3,.14,.78,.81],[3.5,.41,.84,1.15],[4.3,.5,.92,1.53],[5.3,.51,1,1.69],[6.3,.5,1.08,1.67],[7.2,.42,1.16,1.55],[8,.28,1.28,1.37]],{fr:[3.9,5.75],seats:2});else J.glass([[3,.14,.78,.81],[3.5,.41,.84,1.15],[4.3,.5,.92,1.5],[5.1,.5,1,1.61],[6,.45,1.06,1.5],[7.1,.3,1.14,1.28]],{fr:[3.9]});
 J.engine();J.gear([5,-.5,.28],[11.2,1.05,-.6,1.62,.38,.12],{k:"trail",hook:[15,-.64,17.8],zb:.95,mb:1})}};

PL["MiG-29"]={gray:1,L:17.32,en:[.875,-.24,15.9],gh:1.89,e0:8.8,pw:1.65,pt:.45,side:1.48,draw(J,C){
 J.rod([0,-.19,0],[1.2,-.1,0],.016,K.steelL,.035);
 J.lines([[1.15,[0,-.13],[.02,-.12],[.025,-.1],[.02,-.08],[0,-.07]],[1.6,[0,-.27],[.17,-.21],[.24,-.06],[.17,.1],[0,.16]],[2.2,[0,-.34],[.31,-.24],[.42,0],[.31,.28],[0,.38]],[2.95,[0,-.36],[.36,-.25],[.49,.03],[.38,.42],[0,.55]],[4.1,[0,-.33],[.4,-.22],[.53,.04],[.44,.56],[0,.79]],[5,[0,-.28],[.42,-.18],[.7,.05],[.48,.66],[0,.94]],[6.5,[0,-.18],[.42,-.12],[1.13,.04],[.5,.72],[0,1.27]],[7.6,[0,-.12],[.42,-.1],[1.43,.03],[.52,.62],[0,1.12]],[9,[0,-.1],[.44,-.1],[1.67,.02],[.58,.5],[0,.9]],[11,[0,-.1],[.44,-.1],[1.74,.02],[.62,.42],[0,.64]],[13,[0,-.12],[.44,-.12],[1.74,0],[.62,.34],[0,.46]],[14.9,[0,-.1],[.4,-.1],[1.3,0],[.42,.18],[0,.26]],[15.5,[0,-.06],[.2,-.06],[.34,0],[.2,.1],[0,.12]]],{sh:[2],m:5,rad:2.95,cut:[2.95,5.2,7.4,10.2,12.4],fat:1,end:1});
 J.loop([[6.85,[.44,-.82,1.75],[1.26,-.88,1.75],[1.43,-.06,0],[.48,-.06,0]],[8.9,[.4,-.93],[1.36,-.95],[1.5,0],[.42,0]],[11.5,[.4,-.88],[1.4,-.88],[1.48,0],[.42,0]],[12.6,[.44,-.8],[1.36,-.8],[1.44,0],[.46,0]]],{mouth:1.4,m:4,sh:[2,3],cut:[8.9,10.8]});
 J.hull([[10.6,.5,.2,-.88,3.2,-.32,2.8,.9],[12.8,.55,.36,-.84,2.4,-.26,2.3,.88],[14.3,.55,.32,-.78,2,-.24,2,.88]],{fat:1,cut:[12.4]});J.tail(14,.55);
 J.loop([[10.6,[1.4,-.2],[1.86,-.06],[1.86,.14],[1.46,.3]],[14,[1.42,-.2],[1.88,-.06],[1.86,.14],[1.46,.26]],[16,[1.62,-.06],[1.82,-.03],[1.82,.06],[1.62,.08]]],{bay:0,end:1});
 J.wing([[1.5,8.7,13.05],[1.7,8.95,13.08],[5.2,12.1,13.66],[5.5,12.48,13.7],[5.68,12.95,13.7]],{y:.04,dh:-2,t:.05,fl:[[.76,1.85,3.55],[.76,3.65,5.1]],sl:[.12,1.8,5.1]});
 J.surf([[-.1,10.7,15.6],[.25,12,15.75],[.55,13.05,15.8],[2.35,15.18,15.92],[2.6,15.5,15.95]],{y:.24,z:1.66+J.dz*.5,cant:84,t:.045,tm:.2,col:C.a,fl:[[.68,.7,1.95]],tail:1});
 J.surf([[1.5,13.7,16.2],[1.8,14.02,16.4],[3.62,16.1,17.24],[3.78,16.4,17.3]],{abs:1,y:.03,cant:-3.5,t:.045,tail:1});
 J.glass([[3.95,.14,.78,.81],[4.4,.38,.84,1.1],[4.95,.47,.91,1.4],[5.55,.49,1,1.47],[6.2,.43,1.09,1.39],[6.9,.26,1.17,1.26]],{fr:[4.85]});J.turn([[3.66,.02],[3.72,.09],[3.9,.09],[4,.02]],C.e,.84);
 J.engine();J.gear([7.1,-.14,.28],[10.85,1.35,-.3,1.55,.4,0],{twin:1,nb:1,hook:[13.6,-.3,15.9],zb:1.05})}};

const felon=m=>({L:20.1,en:[1.4,-.18,18.7],gh:2.35,e0:9.8,pw:2.9,pt:.5,side:2.2,draw(J,C){
 J.lines([[0,[0,-.14],[.01,-.14],[.015,-.12],[.01,-.1],[0,-.1]],[.7,[0,-.36],[.17,-.31],[.26,-.1],[.17,.05],[0,.11]],[1.6,[0,-.52],[.33,-.44],[.5,-.06],[.33,.22],[0,.32]],[2.7,[0,-.58],[.48,-.48],[.74,0],[.48,.42],[0,.54]],[4.2,[0,-.57],[.54,-.46],[.9,.06],[.55,.66],[0,.86]],[5.9,[0,-.54],[.58,-.42],[1.02,.1],[.62,.84],[0,1.08]],[7.75,[0,-.48],[.6,-.3],[2.54,.06],[.8,.72],[0,1.02]],[10.1,[0,-.4],[.6,-.3],[3.14,.02],[1,.5],[0,.74]],[13,[0,-.35],[.6,-.3],[3.2,.02],[1.1,.36],[0,.48]],[15.2,[0,-.32],[.55,-.27],[2.9,.02],[.95,.3],[0,.44]],[16.8,[0,-.3],[.5,-.25],[2,.04],[.62,.32],[0,.42]]],{sh:[2],m:5,cut:[1.9,4.9,7.75,10.1,12.6],fat:1,end:1});
 J.lines([[15.5,[0,-.3],[.5,-.25],[.74,.04],[.5,.32],[0,.42]],[17.6,[0,-.26],[.5,-.2],[.7,.05],[.5,.3],[0,.38]],[18.9,[0,-.12],[.32,-.08],[.46,.07],[.32,.22],[0,.26]],[19.7,[0,0],[.12,.02],[.2,.08],[.12,.15],[0,.16]],[20.1,[0,.07],[.01,.07],[.015,.08],[.01,.09],[0,.09]]],{sh:[2],m:3,bay:0});
 J.loop([[7.85,[.78,-.84,1.6],[1.78,-.88,1.75],[2.16,-.04,.15],[.68,-.1,0]],[10.1,[.76,-.96],[1.8,-.98],[2.2,-.02],[.68,-.04]],[12.6,[.76,-.9],[1.86,-.92],[2.16,0],[.7,0]],[14,[.8,-.84],[1.9,-.86],[2.06,0],[.76,0]]],{mouth:1.5,m:3,cut:[10.1,12.2],lip:.05});
 J.hull([[11.2,.62,.34,-.92,3.2,-.3,3,1.4],[13.6,.68,.56,-.86,2.5,-.14,2.4,1.4],[16.6,.66,.56,-.72,2,-.08,2,1.4]],{fat:1,cut:[13.4,15.6]});J.tail(16,.66);
 J.loop([[13.2,[2,-.16],[2.72,-.04],[2.78,.14],[2.1,.32]],[17.2,[2.02,-.1],[2.66,-.02],[2.66,.12],[2.05,.24]],[19.15,[2.36,-.02],[2.56,.0],[2.56,.05],[2.36,.07]]],{bay:0,end:1});
 J.hull([[9.9,.03,-.06,-.12,2,-.09,2,2.62],[10.6,.17,.02,-.3,2.4,-.1,2.4,2.62],[13.2,.17,.02,-.3,2.4,-.1,2.4,2.62],[14.1,.03,-.06,-.12,2,-.09,2,2.62]],{N:14,bay:0});
 J.wing([[2.9,9.8,16.7],[3.16,10.1,16.65],[6.4,13.72,16.05],[7.08,14.47,15.5]],{y:.02,dh:0,t:.045,tm:.28,fl:[[.82,3.7,5],[.8,5.1,6.3]],sl:[.1,3.3,6.9],ed:C.g});
 J.surf([[0,14.65,17.75],[2.28,16.5,17.12]],{y:.16,z:2.4+J.dz*.5,cant:64,t:.06,col:C.a,tail:1,ed:C.g});
 J.surf([[1.95,15,17.3],[2.5,15.2,19.2],[2.95,15.55,19.12],[4.87,17.7,18.8],[5.1,17.97,18.68]],{abs:1,y:.03,cant:-1,t:.035,tail:1,ed:C.g});
 J.glass([[2.5,.14,.48,.51],[3.1,.42,.58,.94],[3.85,.5,.68,1.31],[4.5,.5,.8,1.37],[5.3,.42,.94,1.26],[6.2,.2,1.06,1.12]],{fr:[3.9],gc:"#4B483C"});if(!m)J.turn([[2.3,.02],[2.36,.09],[2.5,.1],[2.62,.02]],C.e,.58,0);
 if(m&&J.inn&&J.ab){const w=J.rk*1.12,h=J.rk*.98;J.loop([[16.9,[J.zc-w,J.yc-h],[J.zc+w,J.yc-h],[J.zc+w,J.yc+h],[J.zc-w,J.yc+h]],[J.sN-.5,[J.zc-w*1.02,J.yc-h*.9],[J.zc+w*1.02,J.yc-h*.9],[J.zc+w*1.02,J.yc+h*.9],[J.zc-w*1.02,J.yc+h*.9]],[J.sN+.22,[J.zc-w*.98,J.yc-h*.72],[J.zc+w*.98,J.yc-h*.72],[J.zc+w*.98,J.yc+h*.72],[J.zc-w*.98,J.yc+h*.72]]],{bay:0,nopu:1,c:(a,lo)=>a>J.sN-.5?"#6F6A62":lo?C.u:C.a,cut:[J.sN-.5]})}
 J.engine();J.gear([6.3,-.42,.32],[11.9,2.1,-.35,2.35,.5,0],{twin:1,zb:2.42,bw:.22})}});
PL["Su-57"]=felon(0);PL["Su-57M"]=felon(1);

PL["Rafale"]={L:15.27,en:[.7,.3,14.25],gh:1.65,e0:7.2,pw:1.4,pt:.9,side:1.55,nofold:1,draw(J,C){
 J.lines([[0,[0,-.015],[.01,-.01],[.015,0],[.01,.01],[0,.015]],[.7,[0,-.1],[.15,-.06],[.21,.07],[.15,.2],[0,.26]],[1.5,[0,-.2],[.28,-.13],[.39,.15],[.28,.42],[0,.53]],[2.4,[0,-.26],[.35,-.17],[.5,.22],[.37,.58],[0,.74]],[3.7,[0,-.3],[.42,-.2],[.82,.36],[.47,.76],[0,1]],[5,[0,-.32],[.46,-.2],[1.16,.42],[.56,.86],[0,1.14]],[6,[0,-.35],[.55,-.22],[1.34,.42],[.63,.93],[0,1.36]],[7.8,[0,-.42],[.8,-.3],[1.54,.34],[.72,.9],[0,1.17]],[9.6,[0,-.46],[.95,-.36],[1.55,.3],[.82,.85],[0,1.03]],[11.5,[0,-.4],[.95,-.3],[1.5,.28],[.86,.8],[0,.98]],[13.35,[0,-.18],[.9,-.12],[1.3,.28],[.84,.7],[0,.8]]],{sh:[2],m:5,rad:1.5,cut:[1.5,3,5.6,7.8,10,12],fat:1,end:1});
 J.loop([[5,[.3,-.52,.2],[.84,-.44,.2],[1.2,.3,0],[.5,-.16,-.1]],[6.4,[.25,-.54],[.94,-.46],[1.36,.28],[.45,-.1]],[9.2,[.2,-.52],[1,-.42],[1.46,.22],[.45,0]],[11,[.2,-.44],[.95,-.34],[1.4,.2],[.45,0]]],{mouth:1,m:4,sh:[2,3],cut:[6.6],lip:.045});
 J.hull([[10.6,.5,.82,-.4,3,.25,2.8,.7],[12.6,.5,.78,-.26,2.3,.26,2.3,.7]],{fat:1});J.tail(12.6,.46);J.hull([[13,.14,.92,.5,4],[14.2,.13,.88,.66,4],[14.5,.12,.86,.7,4]],{N:12,bay:0,end:1});
 J.wing([[1.3,7.1,12.97],[1.86,7.78,12.94],[5.2,11.28,12.7]],{y:.26,dh:-3.6,t:.045,tm:.26,fl:[[.84,1.95,3.4],[.8,3.5,5.1]],sl:[.09,2,5.1]});J.turn([[10.3,.03],[10.5,.08],[12.8,.08],[13,.04]],C.e,.02,5.32);
 J.surf([[1.1,5,6.55],[1.38,5.3,6.52],[2.55,6.18,6.9],[2.66,6.4,6.94]],{cn:1,abs:1,y:.56,cant:4,t:.045});
 J.surf([[-.12,9.7,14.1],[.15,10.7,14.1],[.5,11.45,14.25],[1.98,13.4,14.9],[2.38,13.95,15.05],[2.6,14.4,14.95]],{one:1,y:1,cant:90,t:.05,tm:.2,col:C.a,fl:[[.74,.3,1.85]],tail:1});J.hull([[13.4,.1,3.28,3.02,5],[14.1,.11,3.3,3,5],[15.27,.1,3.28,3.02,5]],{N:12,bay:0,front:C.e,end:1,c:C.e});
 J.glass([[2.3,.14,.72,.75],[2.9,.4,.8,1.08],[3.6,.5,.92,1.45],[4.2,.52,1,1.56],[4.9,.5,1.08,1.54],[5.6,.38,1.2,1.42]],{fr:[3.3,4.95]});
 J.rod([2.55,.62,.36],[2.25,1.16,.62],.035,C.e);J.rod([2.25,1.16,.62],[1.72,1.2,.66],.035,C.e,.025);J.turn([[2.02,.02],[2.08,.08],[2.25,.08],[2.32,.02]],C.e,.7);
 J.engine();J.gear([4.86,-.3,.2],[9.6,1,-.4,1.52,.38,0],{twin:1,hook:[12.2,-.4,14.5],zb:.9})}};

PL["Typhoon"]={L:15.96,en:[.42,.02,14.95],gh:1.85,e0:7.4,pw:1.05,pt:.85,side:1.1,draw(J,C){
 J.hull([[0,.02,.02,-.02],[.5,.2,.2,-.08],[1.2,.38,.43,-.17],[2.15,.54,.69,-.25],[3.2,.66,.84,-.28],[4.4,.76,.94,-.3],[5.3,.84,1.03,-.32,2.1],[6.2,.92,1.22,-.45,2.2],[7.5,.98,1.04,-.72,2.5],[9.3,1.04,.88,-.84,2.8],[11.9,1.07,.84,-.72,3],[13.4,1.03,.7,-.56,3],[14.2,.9,.52,-.46,3]],{N:34,rad:2.1,cut:[2.1,4.2,6.4,8.6,11,13],fat:1,end:1});
 const q=[4.6,[0,-1,.4],[.62,-.93,.36],[1.07,-.56,.12],[.97,-.3,-.1],[0,-.4,-.3]];J.lines([q,[6,[0,-1.02],[.7,-.95],[1.17,-.6],[1.06,-.2],[0,-.3]],[8,[0,-.97],[.76,-.9],[1.17,-.5],[1,0],[0,0]],[10.4,[0,-.86],[.76,-.8],[1.1,-.4],[.9,0],[0,0]]],{m:4,sh:[2,3],bay:0,cut:[6.2,8.2]});J.chin([q],1,{sh:[2,3],m:4});J.slab([[4.3,-.36,0],[5.6,-.36,0]],[[4.98,-.99,0],[5.6,-1,0]],.07,C.b,1);
 J.tail(13,.5);J.surf([[.95,6.9,12.9],[1.3,7.5,12.6],[1.6,8.2,11.9]],{abs:1,y:-.2,t:.07,tm:.42,tt:.8,two:1});
 J.wing([[.95,5.95,13.14],[1.16,6.2,13.12],[5.35,11.55,12.87]],{y:-.24,dh:0,t:.04,tm:.24,fl:[[.86,1.3,3.1],[.8,3.2,5.2]],sl:[.09,1.8,5.3]});J.turn([[10.85,.02],[11.1,.09],[13,.1],[13.25,.06]],C.e,-.24,5.44);
 J.surf([[.42,2.25,3.96],[.56,2.4,3.94],[1.85,3.76,4.32],[1.95,3.95,4.34]],{cn:1,abs:1,y:.12,cant:-12,t:.045});
 J.surf([[-.15,11.5,14.45],[.35,11.85,14.6],[2.75,14.9,15.82],[2.93,15.25,15.94]],{one:1,y:.66,cant:90,t:.05,tm:.18,col:C.a,fl:[[.72,.3,2.55]],tail:1});J.hull([[10.95,.14,1.14,.6,5],[12.3,.15,1.14,.6,5],[12.8,.08,1,.6,3]],{N:12,bay:0,front:DUCT});
 J.glass([[2.05,.14,.66,.69],[2.7,.42,.74,1.06],[3.5,.53,.84,1.44],[4.3,.54,.93,1.56],[5.2,.48,1.02,1.46],[6.2,.34,1.12,1.25]],{fr:[3.2]});
 J.engine();J.gear([5.4,-.95,.23],[9.6,.95,-.6,1.94,.34,0],{nb:1,hook:[12.5,-.6,14.8],mb:1})}};

PL["Viggen"]={L:16.4,en:[0,.2,15.95],gh:1.95,e0:8.2,pw:.9,pt:1.2,side:1.15,draw(J,C){const gap=(s,lo)=>s>14.42&&s<14.8?K.black:s<2.55?C.r:lo?C.b:C.a;
 J.rod([0,-.48,0],[1.05,-.4,0],.015,K.steelL,.03);
 J.hull([[1,.02,-.38,-.42],[1.5,.22,-.14,-.56],[2.55,.49,.25,-.68],[3.5,.58,.5,-.73],[4.6,.64,.76,-.74,2.2],[5.8,.67,1.02,-.75,2.2],[6.7,.68,1.18,-.76,2.2],[8.7,.72,1.2,-.78,2.2],[11.3,.76,1.44,-.72,2.1],[13,.78,1.34,-.62,2.1],[14.4,.8,1.12,-.55,2.1],[15.85,.76,.98,-.52,2]],{N:32,c:gap,cut:[2.55,4,6.7,8.7,11.8,14.42,14.8],fat:1});ringd(J.A,J.X(15.83),.2,.74,"#30373D",I(),-1,26,.22);
 J.hull([[5,.3,.57,-.5,3.6,.03,3.6,.92,.08],[6,.35,.66,-.54,3.6,.06,3.6,.9],[8.7,.46,.74,-.58,3.2,.08,3.2,.7],[11.8,.44,.62,-.54,3,.04,3,.5],[13.6,.38,.5,-.46,2.6,.02,2.6,.42]],{mouth:.9,cut:[6.6,8.7],fat:1});
 J.hull([[6.55,.36,-.4,-.93,5],[8.4,.36,-.4,-.94,5],[10.4,.3,-.4,-.9,4],[12.4,.08,-.4,-.6,3]],{N:16,front:1});
 J.tail(14.5,.66,{hot:0});J.hull([[12.6,.16,1.38,.8,2.6],[15,.15,1.22,.8,2.6],[16.4,.07,1.18,.98,2]],{N:14,bay:0,end:1});
 J.wing([[.62,8.35,15.66],[1.1,8.9,15.61],[2.6,10.4,15.47],[5.1,14.52,15.26],[5.28,14.95,15.24]],{y:-.34,dh:0,t:.04,tm:.26,fl:[[.86,1.15,3.3],[.7,3.4,5.05]]});J.turn([[11.8,.02],[12.2,.07],[13,.07],[13.5,.02]],C.e,-.4,4.1);
 J.surf([[1,5.05,8.76],[1.19,5.4,8.72],[2.65,7.8,8.6],[2.77,8.05,8.56]],{cn:1,abs:1,y:.42,cant:-2,t:.045,fl:[[.8,1.25,2.6]]});
 J.surf([[-.25,10.8,15.45],[.02,11.8,15.4],[2.62,14.42,15.22],[2.8,14.62,15.2]],{one:1,y:1.26,cant:90,t:.05,col:C.a,fl:[[.72,.15,2.2]],tail:1});J.turn([[13.3,.01],[13.7,.07],[14.7,.07],[15.3,.01]],C.e,1.9);
 J.surf([[0,11.95,13.35],[.3,12.3,13.2],[.6,12.65,12.85]],{one:1,y:-.58,cant:-90,t:.05,col:C.b});
 J.glass([[3.3,.14,.48,.51],[3.9,.45,.6,.86],[4.4,.52,.7,1.1],[5.2,.53,.84,1.27],[6,.48,.96,1.27],[6.75,.4,1.06,1.22]],{fr:[4.4,5.6]});
 J.engine();J.gear([4.95,-.68,.25],[10.62,2.3,-.36,2.38,.32,0],{twin:1,tand:1,hook:[13.6,-.55,15.8],bw:.2})}};

const light2=u=>({L:15.67,en:[0,.03,14.2],gh:1.76,e0:6.6,pw:1.6,pt:1.1,side:1.85,fu:.69,draw(J,C){const c=J.P.naval;
 J.lines([[0,[0,-.01],[.008,-.01],[.012,0],[.008,.01],[0,.01]],[.5,[0,-.28],[.11,-.23],[.18,-.03],[.12,.12],[0,.17]],[1.3,[0,-.5],[.25,-.43],[.39,.02],[.26,.33],[0,.43]],[2,[0,-.58],[.33,-.5],[.51,.08],[.35,.5],[0,.64]],[3.3,[0,-.68],[.43,-.6],[.67,.2],[.47,.78],[0,.96]],[4.6,[0,-.72],[.5,-.66],[.8,.28],[.58,.94],[0,1.22]],[6.4,[0,-.76],[.6,-.7],[.95,.3],[.7,.94],[0,1.2]]],{sh:[2],m:5,fat:1,cut:[1.25,2.6]});
 J.loop([[4.3,[.74,-.62,1.05],[1.3,-.67,.95],[1.63,.3,0],[.84,.4,.4]],[6,[.7,-.76],[1.33,-.79],[1.79,.2],[.95,.88]],[6.5,[.7,-.76],[1.33,-.79],[1.79,.2],[.95,.88]]],{mouth:1.1,lip:.05,bay:0});
 J.lines([[5.95,[0,-.8],[1.3,-.77],[1.76,.19],[1.06,.86],[0,1.2]],[7,[0,-.82],[1.34,-.79],[u?1.95:1.79,.2],[1.1,.86],[0,1.17]],[8,[0,-.85],[1.38,-.8],[2.14,.25],[1.14,.82],[0,1.12]],[10.4,[0,-.92],[1.36,-.85],[2.06,.25],[1.1,.78],[0,1.05]],[11.5,[0,-.97],[1.2,-.85],[1.9,.25],[1,.72],[0,1]],[12.9,[0,-.68],[.9,-.55],[1.66,.22],[.86,.6],[0,.84]],[13.5,[0,-.5],[.6,-.42],[.95,.12],[.64,.5],[0,.66]]],{sh:[1,2],m:5,fat:1,cut:[7.3,9.2,11.2],end:1});
 J.hull([[10.2,.1,-.7,-.92,2.4,-.8,2.4,.5],[11.4,.16,-.7,-1.04,2.4,-.8,2.4,.5],[12.6,.06,-.55,-.66,2,-.6,2,.5]],{N:12,bay:0});
 J.tail(12.6,.72);J.loop([[11.6,[.95,-.4],[1.78,.08],[1.78,.28],[1,.48]],[13.4,[.98,-.14],[1.62,.12],[1.62,.26],[1,.38]],[15,[1.06,.1],[1.5,.14],[1.5,.2],[1.06,.24]]],{bay:0,end:1});
 J.wing(c?[[1.7,7.5,12.92],[2.36,8,12.8],[6.4,10.82,11.9],[6.55,10.98,11.86]]:[[1.7,7.6,12.5],[2.36,8,12.33],[5.33,10,11.6]],{y:.28,dh:-1.2,t:.045,tm:.24,fl:c?[[.8,2.4,4.35],[.78,4.55,6.3]]:[[.8,2.4,5]],sl:[.11,2.5,c?6.4:5.25],ed:C.g});
 J.surf([[0,11.5,13.4],[2.36,13.56,14.94]],{y:.38,z:1.4,cant:70,t:.05,col:C.a,fl:[[.66,.25,2.05]],tail:1,ed:C.g});
 J.surf(c?[[1.05,12.5,15.67],[2.17,13,15.5],[4,14.35,15.1]]:[[1.05,12.55,15.67],[2.17,13.1,15.4],[3.66,14.15,15.05]],{abs:1,y:.18,cant:0,t:.04,tail:1,ed:C.g});
 J.glass([[1.75,.12,.56,.59],[2.3,.38,.66,.95],[3,.49,.79,1.31],[3.55,.5,.87,1.38],[4.2,.44,.98,1.33],[4.9,.28,1.12,1.22]],{kind:"stealth",inner:1});
 J.loop([[1.25,[0,-.5],[.06,-.46],[.06,-.42],[0,-.4]],[1.55,[.02,-.68],[.13,-.52],[.13,-.4],[0,-.4]],[1.95,[0,-.64],[.1,-.54],[.1,-.45],[0,-.45]]],{c:GOLD,bay:0,m:1});
 if(u){J.hull([[5.6,.1,.95,.7,2,.8,2,.72],[6.6,.42,1.22,.5,2.3,.8,2.3,.86],[8.6,.5,1.26,.4,2.3,.75,2.3,.9],[10.4,.4,1.1,.4,2.2,.7,2.2,.86],[11.6,.1,.84,.6,2,.7,2,.78]],{N:20,cut:[7.4,9.4],bay:0,nopu:1});if(J.inn&&J.ab){const w=J.rk*1.14,h=J.rk;J.loop([[12.7,[0,J.yc-h*1.02],[w,J.yc-h],[w,J.yc+h],[0,J.yc+h*1.02]],[J.sN-.35,[0,J.yc-h*.92],[w*1.05,J.yc-h*.9],[w*1.05,J.yc+h*.9],[0,J.yc+h*.92]],[J.sN+.25,[0,J.yc-h*.9],[w,J.yc-h*.74],[w,J.yc+h*.74],[0,J.yc+h*.9]]],{bay:0,nopu:1,sh:[1,2],c:(a,lo)=>a>J.sN-.35?"#5F5C57":lo?C.u:C.a,cut:[J.sN-.35]})}}
 J.engine();J.gear([4,-.7,.28],[10.1,1.15,-.72,1.72,.44,0],{k:J.P.naval?"trail":"leg",hook:[12.4,-.72,14.6]})}});
PL["F-35 Lightning II"]=light2(0);PL["F-35 NGAP"]=light2(1);

PL["Su-24"]={L:22.53,en:[.8,.28,21.6],gh:2.05,e0:12.2,pw:1.7,pt:1.3,side:1.72,draw(J,C){
 J.rod([0,-.05,0],[.9,-.05,0],.02,K.steelL,.05);
 J.hull([[.85,.03,-.02,-.08],[1.3,.2,.14,-.25],[2.2,.52,.5,-.5],[3.1,.76,.76,-.62],[3.9,.9,.95,-.68,2.2],[5,.95,1.05,-.7,2.6],[6.6,.96,1.3,-.72,2.8],[8.6,.96,1.42,-.74,3.2],[10.4,.94,1.42,-.75,3.4]],{rad:3.8,cut:[3.8,6.6,8.4],fat:1,N:30});
 J.hull([[8.9,.35,1.12,-.66,10,.23,10,1.34,.28],[9.6,.36,1.15,-.7,10,.22,10,1.34,.06],[10.8,.46,1.16,-.72,9,.22,9,1.22]],{mouth:.9,cut:[9.7]});for(const g of[1,-1])J.slab([[8.3,1.1,g*.985],[9,1.1,g*.985]],[[8.75,-.62,g*.985],[9.3,-.64,g*.985]],.04,C.e,1);
 J.hull([[10.2,1.62,1.16,-.74,9],[12,1.66,1.18,-.76,8],[15.5,1.64,1.14,-.74,7],[18,1.6,1.08,-.62,5],[20,1.45,1.02,-.42,4],[21,1.3,.96,-.32,3.2]],{N:36,fat:1,cut:[12.6,15,17.4,19.4],end:1,front:1});J.tail(19.4,.7);
 J.hull([[9.5,.62,1.5,.9,2.4],[12,.5,1.5,.9,2.4],[16,.36,1.5,.9,2.4],[20,.22,1.42,.8,2.4],[21.6,.12,1.3,.85,2]],{N:16,fat:1,bay:0,cut:[13.4]});J.turn([[20.6,.1],[21.6,.12],[22.1,.05]],C.e,1.42);
 J.surf([[1.3,11,16.4],[1.64,11.5,16.5],[2.85,13.2,16.4],[3.05,13.6,16.2]],{abs:1,y:1,t:.1,tm:.42,two:1,tt:.85});
 J.wing([[1.55,12.95,16.3],[2.9,13.25,16.25],[8.5,14.85,15.95],[8.82,15.1,15.92]],{y:1,dh:-4,t:.11,tm:.3,fl:[[.74,2.9,8.2]],sl:[.14,3.1,8.4]});for(const g of[1,-1])J.slab([[12.6,.98,g*3.02],[16.5,.98,g*3.02]],[[12.9,.6,g*3.02],[16.3,.6,g*3.02]],.09,C.e,1);
 J.surf([[-.1,14.9,21.7],[.15,16.2,21.7],[2.5,20,22.05],[2.75,20.5,22.53]],{one:1,y:1.42,cant:90,t:.055,tm:.28,col:C.a,fl:[[.74,.3,2.2]],tail:1});
 J.surf([[1.3,16.6,21.6],[1.65,17.1,21.7],[4.2,20.75,21.95],[4.5,21.25,21.7]],{abs:1,y:.3,cant:0,t:.045,tail:1});J.surf([[0,15.4,19],[.55,16.3,18.85]],{y:-.62,z:1.35,cant:-75,t:.04,col:C.b});
 J.hull([[10.4,.2,-.66,-.95,4,-.8,4,.55],[14,.2,-.66,-.95,4,-.8,4,.55]],{N:12,bay:0,front:1,end:1});
 J.glass([[3.6,.3,.86,.89],[4.2,.62,.95,1.28],[4.9,.78,1.08,1.66],[5.7,.8,1.16,1.74],[6.5,.72,1.25,1.66],[7.3,.55,1.32,1.5]],{fr:[4.75,5.9],n:2.5,flat:1,seats:1});
 J.engine();J.gear([6.3,-.66,.33],[14.4,1.25,-.66,1.68,.48,0],{twin:1,nb:1,twin2:1,hook:[17,-.7,21]})}};

PL["MiG-31"]={L:22.69,en:[.72,.1,22.75],gh:2.25,e0:11.2,pw:1.7,pt:1,side:1.75,draw(J,C){
 J.rod([0,-.02,0],[1,-.01,0],.016,K.steelL,.035);
 J.hull([[.95,.03,.02,-.04],[1.5,.2,.24,-.2],[2.4,.42,.5,-.38],[3.3,.58,.7,-.47],[4,.66,.83,-.52],[5.2,.68,.94,-.56,2.2],[6.4,.69,1.02,-.58,2.5],[8.6,.72,1.05,-.62,3],[10.5,.74,1.05,-.64,3]],{rad:4,cut:[4,6.5,8.2],fat:1,N:28});
 J.loop([[6.75,[.84,-.66,2.75],[1.5,-.62,2.65],[1.69,.0,1.45],[1.69,.88,0],[.84,.9,0]],[9.5,[.6,-.68],[1.5,-.66],[1.7,-.1],[1.7,.9],[.6,.94]],[10.2,[.6,-.68],[1.5,-.68],[1.7,-.1],[1.7,.9],[.6,.95]]],{mouth:1.2,sh:[0,3,4],m:3,cut:[9.5],lip:.05});
 J.lines([[9.9,[0,-.68],[1.3,-.68],[1.7,-.1],[1.7,.88],[.5,.98],[0,1]],[13,[0,-.78],[1.3,-.76],[1.72,-.1],[1.7,.88],[.5,.97],[0,1]],[17,[0,-.9],[1.25,-.86],[1.68,-.1],[1.62,.86],[.5,.94],[0,.96]],[20,[0,-.74],[1.15,-.7],[1.55,.0],[1.45,.8],[.5,.88],[0,.9]],[21.4,[0,-.5],[1,-.5],[1.4,.1],[1.25,.7],[.5,.76],[0,.78]]],{sh:[3],m:5,fat:1,cut:[12.4,15,17.6,19.6],end:1});J.tail(20,.7);
 J.hull([[7.4,.52,1.46,.7,2.2],[9,.5,1.44,.7,2.3],[11,.36,1.38,.7,2.4],[15.5,.26,1.32,.7,2.4],[19,.22,1.28,.6,2.4],[21.8,.12,.95,.5,2]],{N:16,fat:1,bay:0,cut:[11.2,15.2]});
 J.surf([[1.5,10.8,18],[1.7,11.15,18],[2.42,12.85,18],[2.6,13.3,18]],{abs:1,y:.76,t:.035,two:1});
 J.wing([[1.5,11.9,17.98],[2.42,12.9,18.12],[6.5,16.45,18.8],[6.72,16.7,18.84]],{y:.74,dh:-5,t:.045,tm:.3,fl:[[.78,1.75,4.2],[.78,4.3,6.2]],sl:[.1,2.5,6.5]});J.turn([[16.3,.02],[16.5,.06],[18.95,.06],[19.1,.02]],C.e,.3,6.76);
 J.surf([[-.5,15.6,21.55],[0,17.5,21.6],[.18,18,21.62],[2.48,21.3,21.98],[2.6,21.5,21.95]],{y:1.1,z:1.5+J.dz*.5,cant:82,t:.045,tm:.24,col:C.a,fl:[[.72,.5,2]],tail:1});
 J.surf([[1.3,18.3,21.55],[1.66,18.8,21.7],[3.85,21.5,22.69],[4.3,22.06,22.5]],{abs:1,y:-.16,cant:-1,t:.04,tail:1});J.surf([[0,17.3,20.95],[.66,18.3,20.8]],{y:-.7,z:1.25,cant:-78,t:.035,col:C.b});
 J.glass([[5.3,.14,.94,.97],[5.8,.34,.98,1.28],[6.3,.44,1.02,1.58],[7.2,.46,1.06,1.64],[8.2,.44,1.12,1.62],[9,.36,1.28,1.5]],{fr:[6.2,7.15,7.35,8.3],n:2.6,flat:1,seats:2});
 J.engine();J.gear([7.7,-.56,.36],[14.7,1.35,-.7,1.85,.47,0],{twin:1,nb:1,tand:1,hook:[18,-.8,21.6]})}};

PL["Mirage 2000"]={L:14.36,en:[0,.44,14.36],gh:1.5,e0:6.6,pw:.95,pt:1.1,side:1,draw(J,C){
 J.hull([[0,.02,.02,-.02],[.5,.16,.18,-.12],[1.2,.33,.39,-.23],[1.93,.46,.57,-.29],[2.7,.5,.7,-.31],[3.6,.52,.84,-.32],[4.6,.54,.95,-.32],[5.2,.56,1.24,-.32,2.1],[7,.62,1.16,-.32,2.1],[9,.66,1.1,-.3,2],[11,.66,1.08,-.22,2],[12.4,.62,1.06,-.12,2]],{rad:1.9,cut:[1.9,3.4,5.2,8],fat:1,N:30});
 J.hull([[4.75,.28,.76,-.14,2.2,.31,2.2,.68,-.05],[5.4,.33,.84,-.22,2.3,.31,2.3,.66],[7,.44,.9,-.27,2.4,.32,2.4,.5],[9,.5,.94,-.26,2.3,.34,2.3,.36],[11,.5,.94,-.16,2.1,.4,2.1,.22],[12.4,.5,.96,-.06,2,.45,2,.1]],{mouth:.8,cut:[6.8,9.4],fat:1});
 for(const g of[1,-1])rev(J.A,[[J.X(4.32),.01],[J.X(4.75),.16],[J.X(5.1),.24]],C.e,I(),14,.31,g*.58);
 J.tail(11.8,.62);
 J.wing([[.55,4.9,12.28],[1.1,5.7,12.25],[4.3,10.85,12.02],[4.57,11.5,12]],{y:-.06,dh:-1.6,t:.045,tm:.34,fl:[[.86,1.05,2.4],[.8,2.5,4.45]],sl:[.1,1.6,4.4]});
 J.surf([[.9,4.98,5.9],[1.32,5.55,5.9]],{abs:1,y:.56,cant:8,t:.05});
 J.surf([[-.15,8.6,13.55],[.1,9.6,13.55],[.5,10.5,13.6],[2.2,12.75,13.95],[2.5,13.25,14.05]],{one:1,y:1.05,cant:90,t:.05,tm:.22,col:C.a,fl:[[.74,.35,1.85]],tail:1});J.turn([[12.3,.02],[12.5,.06],[13.95,.06],[14.05,.02]],C.e,2.92);J.hull([[11.2,.1,1.3,.9,2.4],[13.4,.12,1.38,1,2.4],[14.15,.07,1.36,1.16,2]],{N:12,bay:0,end:1});
 J.glass([[2.5,.14,.66,.69],[3,.38,.74,.98],[3.5,.46,.82,1.24],[4,.46,.9,1.34],[4.6,.42,.98,1.33],[5.2,.32,1.1,1.24]],{fr:[3.45]});J.rod([2.1,.58,0],[1.9,.72,.06],.02,C.e);
 J.engine();J.gear([3.9,-.3,.19],[8.9,1.1,-.24,1.75,.36,0],{twin:1,nb:1,bw:.2,hook:[11.4,-.2,13.6]})}};

PL["A-10 Thunderbolt II"]={L:16.26,en:[1.46,.72,12.9],gh:2.4,pw:.7,pt:.75,
 pods:(R,Le,J)=>({s:Le<4?9.75:cl(13-Le,7.8,9.75),y:HI(.74,.2+R*.8),z:HI(1.46,.76+R+.16),yb:.3}),draw(J,C){
 J.hull([[.18,.1,-.18,-.5],[.35,.28,.02,-.68],[.7,.45,.2,-.86],[1.3,.58,.36,-.94,2.1],[2,.66,.5,-.94,2.4],[3,.71,.66,-.92,2.7],[4.9,.72,.92,-.9,2.7],[6.2,.72,.84,-.86,2.9],[8.8,.71,.74,-.78,2.9],[10.5,.66,.66,-.66,2.7],[12.4,.56,.56,-.56,2.4],[14,.46,.45,-.5,2.2],[15.4,.34,.3,-.36,2.1],[16,.2,.14,-.2,2],[16.2,.04,-.02,-.08,2]],{cut:[1.3,3,5.2,7.6,10,12.6],fat:1,N:30,c:(t,lo)=>lo?C.b:C.a});
 J.turn([[-.0,.0],[-.0,.13],[1.2,.14]],K.steelD,-.74);for(let i=0;i<7;i++){const a=i/7*Math.PI*2;J.rod([-.1,-.74+.075*Math.sin(a),.075*Math.cos(a)],[.3,-.74+.075*Math.sin(a),.075*Math.cos(a)],.024,K.dark)}
 J.wing([[.3,6.9,9.97],[3.15,6.92,9.95],[8.5,7.5,9.63],[8.76,7.68,9.6],[8.83,7.95,9.55]],{y:-.5,dh:0,t:.15,tm:.5,tt:.66,fl:[[.63,.9,2.9],[.63,3.2,5.05],[.63,5.15,8.1]],bend:h=>HI(0,h-3.15)*.122});
 J.hull([[5.85,.04,-.72,-.84,2,-.78,2,2.62],[6.15,.26,-.5,-1.02,2.5,-.78,2.5,2.62],[7,.34,-.4,-1.14,2.8,-.8,2.8,2.62],[8.6,.33,-.42,-1.08,2.6,-.78,2.6,2.62],[9.9,.2,-.46,-.84,2.2,-.66,2.2,2.62],[10.6,.03,-.54,-.62,2,-.58,2,2.62]],{N:18});
 J.surf([[.15,14.05,16],[2.8,14.1,15.98]],{abs:1,y:-.12,t:.1,tm:.22,fl:[[.62,.5,2.6]],tail:1});
 J.surf([[-.72,14.1,15.7],[-.5,13.92,15.92],[.3,13.95,15.98],[2.05,14.3,15.68],[2.28,14.55,15.55]],{y:-.12,z:2.84,cant:90,t:.09,tm:.2,col:C.a,fl:[[.66,-.4,1.9]],tail:1});
 J.glass([[1.55,.18,.36,.39],[2.1,.5,.46,.86],[2.7,.58,.56,1.3],[3.2,.59,.64,1.39],[4,.54,.74,1.24],[4.8,.4,.84,1.02]],{fr:[2.55],flat:1});
 J.engine();J.gear([3.1,-.86,.34,.12],[8.3,2.62,-.95,2.76,.48,.3],{nz:.34,bay:0,hook:[11,-.6,14]})}};

PL["F-117 Nighthawk"]={L:20.09,en:[.8,.2,12.55],gh:1.5,e0:7.9,pw:1.6,pt:1.1,side:2,draw(J,C){
 const fy=HI(1,J.inn&&!J.peg?J.Rb/.66:J.peg?1.05:1),w=mixc(C.w,"#59626A",.2),V=(t,y,z)=>[t,(y>.2?.2+(y-.2)*fy:y<0?y*fy:y),z],tile=mixc(C.b,"#8C8277",.35);
 const N=V(1,0,0),L1=V(4.2,0,1.33),L2=V(7.2,0,2.57),A=V(4.1,.72,.3),B=V(5.05,.66,1),Cc=V(6.1,1.74,.2),D=V(7,1.02,1.16),E=V(7.35,1.64,.26),Ia=V(7.65,.5,2.3),Ib=V(8.35,.95,2.05),Ic=V(7.75,1.42,1.12),G=V(11.8,1,.5),K_=V(11.5,.94,1.35),M=V(12.3,.55,2.25),R=V(13.45,.06,2.4),X1=V(13.75,.1,2.3),X0=V(16.3,.06,.3),T=V(15,.52,.3);
 const A0=V(4.1,.72,0),C0=V(6.1,1.74,0),E0=V(7.35,1.64,0),G0=V(11.8,1,0),T0=V(15,.52,0),Z=V(17.6,.05,0),F=J.facet;
 F([N,A,A0],C.a);F([N,L1,B,A],C.a);F([L1,L2,Ia,D,B],C.a);F([D,Ia,Ib,Ic],DEEP);F([D,Ic,E],C.a);F([Ib,Ia,L2],C.a);F([L2,R,M,Ib],C.a);
 J.pil=[5.94];J.gt=curve([A,Cc,E].map(q=>[q[0],q[1]]));{const gl=GLS||J.A,c=GLS?"#4B483C":GOLD;F([A0,A,Cc,C0],c,gl);F([A,B,Cc],c,gl);F([B,D,E,Cc],c,gl);F([[4.2,.68,0],[4.2,.68,.28],[5.05,.62,.95],[6.98,.98,1.1],[7.3,1,.2],[7.3,1,0]],"#1B2126");slab(J.A,[[J.X(5.8),.7],[J.X(6.15),1.5],[J.X(6.27),1.48],[J.X(5.98),.7]],-.19,.19,"#4D5459");slab(J.A,[[J.X(5.74),.72],[J.X(6.02),1.3],[J.X(6.1),1.3],[J.X(5.86),.72]],-.16,.16,"#6E7059");slab(J.A,[[J.X(4.6),.66],[J.X(5.1),1.02],[J.X(5.3),.66]],-.4,.4,"#272E34")}F([C0,Cc,E,E0],C.a);
 for(const[a,b]of[[A,Cc],[B,Cc],[B,A],[D,B],[E,Cc],[D,E]])J.rod2(a,b,.03,C.a);J.rod(A,[A[0],A[1],-A[2]],.03,C.a);J.rod(Cc,[Cc[0],Cc[1],-Cc[2]],.03,C.a);
 for(let i=1;i<6;i++){const q=(a,b,t)=>a.map((v,n)=>lerp(v,b[n],t));J.rod2(q(D,Ia,i/6),q(Ic,Ib,i/6),.016,C.e);if(i<4)J.rod2(q(D,Ic,i/4),q(Ia,Ib,i/4),.016,C.e)}
 F([E0,E,G,G0],C.a,J.lids);F([E,Ic,K_,G],C.a,J.lids);F([Ic,Ib,M,K_],C.a,J.lids);F([G0,G,T,T0],C.a);F([G,K_,[13.6,lerp(K_[1],.16,.5),1.35],T],C.a);F([K_,M,X1,[13.6,lerp(K_[1],.16,.5),1.35]],C.a);
 const P1=[13.6,lerp(K_[1],.16,.5),1.35],Q1=[14.9,.12,1.3];F([T,P1,Q1,X0],tile);F([P1,X1,Q1],tile);F([T0,T,X0,Z],C.a);F([X0,Q1,X1,[13.6,-.12,2.2],[14.8,-.12,1.3],[16,-.1,.3]],C.e);
 const U0=V(4,-.34,0),U1=V(8,-.56,0),U2=V(13,-.42,0),b1=V(8,-.56,1.1),b2=V(12.9,-.42,1.3);F([N,L1,U0],C.b);F([L1,L2,b1,U1,U0],C.b);F([L2,R,b2,b1],C.b);F([U1,b1,b2,U2],C.b);F([R,X1,[13.6,-.1,2.2],b2],C.b);F([b2,[13.6,-.1,2.2],[14.8,-.1,1.3],[16,-.08,.3],Z,U2],C.b);
 if(J.inn)for(const z of[J.zc,-J.zc])for(let i=0;i<4;i++)J.ring(lerp(J.sB+.4,J.sK-1.1,i/3),z,J.yc,J.Rb*.99);
 J.wing([[2.1,6.07,13.3],[6.35,16.33,17.82],[6.6,16.95,18.05]],{y:.03,dh:0,t:.035,tm:.22,fl:[[.8,2.7,4.4],[.76,4.5,6.1]]});
 J.surf([[-.1,14.2,16.9],[.75,15.5,17.5],[.77,15.45,17.9],[2.75,18.5,20.05],[2.85,18.75,20.09]],{y:.3,z:.12,cant:48,t:.045,tm:.18,col:C.a,tail:1});
 for(const z of[.16,.5])J.rod2([1.05+z*2.2,0,z],[.05+z*2.1,-.02,z],.022,C.e);
 J.low=-.56*fy;J.hi=HI(J.hi,1.74*fy);J.pt=1.3;J.engine();J.gear([4.6,-.35,.3],[10.9,1.5,-.45,2.4,.42,0],{hook:[14,-.3,17]})}};

// ---------- stealth planes that have no published drawings: one body made of flat sides, shaped by a few choices ----------
// g: nose "chine", "duck" (wide and flat) or "needle"; air "side", "top" or "chin"; wing, fins, canards in shares of the length
const ghost=(J,C,g)=>{const L=J.L,q=L/18,w0=J.ne===2?J.zc+J.Rb+.26*q:HI(1.3*q,J.Rb+.42*q),n=g.nose||"chine",nw=n==="duck"?1.32:n==="needle"?.82:1,nh=n==="duck"?.84:1,sh=.8*q,P2=J.P.seats>1&&!g.solo,cw=g.cw||.235,Y=v=>v*q,row=(f,b,be,c,cy,u,uy,t)=>[f*L,[0,Y(b)],[be,Y(b*.95)],[c,Y(cy)],[u,Y(uy)],[0,Y(t)]];
 J.pw=w0*.9;J.pt=.9*q;
 // the front half, in shares: [place, bottom, half width of the flat belly, half width of the edge, its height, shoulder, its height, top]
 const FR={chine:[[0,-.012,.008,.02,0,.008,.012,.015],[.035,-.19,.13,.3,0,.17,.14,.19],[.1,-.42,.34,.76,.07,.46,.4,.53],[.17,-.56,.48,.94,.18,.57,.66,.86],[.25,-.63,.54,1.06,.28,.66,.86,1.09],[.33,-.65,.56,1.16,.33,.72,.93,1.14],[.42,-.65,.56,1.1,.33,.7,.88,1.04]],
  needle:[[0,-.012,.008,.02,0,.008,.012,.015],[.04,-.15,.1,.2,0,.12,.11,.15],[.11,-.36,.26,.5,.05,.32,.32,.42],[.19,-.52,.42,.76,.14,.5,.58,.74],[.27,-.61,.5,.94,.26,.62,.84,1.05],[.34,-.64,.54,1.08,.32,.7,.92,1.12],[.43,-.65,.56,1.1,.33,.7,.88,1.04]],
  shovel:[[0,-.03,.05,.1,0,.05,.02,.03],[.028,-.12,.34,.78,0,.42,.07,.1],[.07,-.27,.66,1.34,.03,.66,.22,.28],[.125,-.44,.8,1.56,.09,.74,.44,.56],[.19,-.56,.84,1.6,.17,.76,.68,.88],[.27,-.63,.8,1.52,.27,.76,.84,1.07],[.35,-.66,.72,1.36,.33,.78,.9,1.08],[.43,-.66,.6,1.2,.33,.74,.86,1.02]],
  manta:[[0,-.02,.02,.05,0,.02,.02,.02],[.035,-.19,.2,.52,0,.24,.13,.18],[.1,-.42,.52,1.2,.04,.56,.36,.48],[.17,-.55,.74,1.72,.1,.72,.6,.82],[.25,-.63,.88,2.16,.18,.84,.82,1.08],[.33,-.67,.95,2.46,.25,.92,.94,1.18],[.43,-.69,.95,2.5,.3,.95,.88,1.06]],
  long:[[0,-.012,.008,.02,0,.008,.012,.015],[.045,-.18,.12,.26,0,.15,.12,.16],[.12,-.4,.32,.66,.06,.42,.34,.44],[.2,-.54,.46,.94,.14,.55,.58,.74],[.28,-.62,.54,1.14,.24,.66,.82,1.04],[.36,-.66,.58,1.3,.31,.74,.94,1.16],[.45,-.66,.58,1.2,.33,.72,.88,1.04]]}[n];
 J.lines(FR.map(([f,b,be,c,cy,u,uy,t])=>row(f,b,be*q,c*q,cy,u*q,uy,t)),{sh:[1,2],m:5,fat:1,cut:[.065*L,.15*L]});
 const c0=g.air==="top"?.27:.345,ch=f=>w0+(g.glove||.18)*q*st3((f-.3)/.2);
 J.lines([...(g.air==="top"?[row(.27,-.63,.56*q,1.08*q,.29,.68*q,.84,.98),row(.34,-.67,w0*.5,lerp(1.2*q,w0,.55),.33,.8*q,.86,1.04)]:[row(.345,-.66,w0*.6,n==="manta"?2.44*q:w0*.985,.34,.8*q,.86,1.06)]),row(.42,-.69,w0*.64,ch(.42),.36,.86*q,.84,1.02),row(.54,-.7,w0*.68,ch(.54),.36,.9*q,.8,.97),row(.68,-.62,w0*.68,ch(.68),.34,.9*q,.78,.92),row(.81,-.42,w0*.64,ch(.7)*.98,.32,.86*q,.64,.76),row(.885,-.22,w0*.58,w0*.94,.27,.8*q,.44,.5)],{sh:[1,2],m:5,fat:1,cut:[.45*L,.58*L,.7*L,.8*L],end:1});
 J.tail(.8*L,.72*q);
 const pl=[w0*.3,w0*.62];if(g.air==="side"){const i=.9*q,s0=(g.as||.255)*L;J.loop([[s0,[i*.62,-.5*q,.75*q],[w0*.58,-.58*q,1.25*q],[w0*.93,.34*q,.75*q],[i*1.16,.44*q,0]],[.37*L,[i*.4,-.64*q],[w0*.6,-.65*q],[w0*.97,.345*q],[i*.85,.84*q]],[.4*L,[i*.4,-.64*q],[w0*.6,-.65*q],[w0*.97,.345*q],[i*.85,.84*q]]],{mouth:1.1*q,lip:.05,bay:0})}
 else if(g.air==="top"){J.loop([[.335*L,[.62*q,.84*q,.5*q],[w0*.82,.52*q,.9*q],[w0*.8,.78*q,.35*q],[.66*q,1.2*q,0]],[.43*L,[.5*q,.7*q],[w0*.9,.36*q],[w0*.84,.72*q],[.6*q,1.16*q]],[.53*L,[.4*q,.3*q],[w0*.85,.2*q],[w0*.75,.3*q],[.5*q,.55*q]]],{mouth:.4*q,lip:.04,fat:1,cut:[.5*L]})}
 else{const a=w0*.98,q0=[.27*L,[0,-.98*q,.5*q],[a*.5,-.96*q,.45*q],[a*.96,-.28*q,0],[a*.9,-.1*q,-.1*q],[0,-.56*q,-.35*q]];J.lines([q0,[.38*L,[0,-.98*q],[a*.56,-.96*q],[a*1.0,-.2*q],[a*.94,.3*q],[0,0]],[.5*L,[0,-.9*q],[a*.6,-.86*q],[a*.98,-.1*q],[a*.9,.3*q],[0,0]],[.64*L,[0,-.68*q],[a*.5,-.64*q],[a*.8,0],[a*.7,.2*q],[0,0]]],{sh:[1,2,3],m:3,bay:0,cut:[.4*L]});J.chin([q0],1.1*q,{sh:[1,2,3],m:3})}
 // the flat deck behind the engines
 if(g.deck!==0&&J.inn){const y=J.yc-J.rk-.03*q,z1=w0*.96,mid=J.ne===2?z1*.5:z1*.45,e=(g.de||.965)*L;J.surf(J.ne===2?[[0,.74*L,e-.02*L],[mid,.74*L,e],[z1,.74*L,.9*L]]:[[0,.74*L,e],[mid,.76*L,e-.03*L],[z1,.76*L,.9*L]],{abs:1,y,t:.02,tm:.14,col:C.b,tail:1,ed:C.g});
  // and the lid and cheeks that hide the nozzles from above and from the side
  if(J.ab&&J.P.st>=3&&!g.bare){const yt=J.yc+J.rk+.03*q,f=e-.022*L,zt=J.zc+J.rk*.72;J.surf(J.ne===2?[[0,.76*L,f-.02*L],[zt*.5,.77*L,f],[zt,.78*L,.905*L]]:[[0,.76*L,f],[zt,.78*L,.91*L]],{abs:1,y:yt,t:.02,tm:.12,col:C.a,tail:1,ed:C.g});for(const k of[1,-1])J.slab([[.79*L,yt,k*zt*.99],[.79*L,y,k*z1*.99]],[[.905*L,yt-.01*q,k*zt*.99],[.905*L,y,k*z1*.99]],.07*q,C.a,1)}}
 const r0=w0*.9;if(g.wing){const m=([z,a,b])=>[z*L,a*L,b*L];J.wing(g.wing.map(m),{y:.33*q,dh:g.dh||0,t:.042,tm:.3*q,ed:C.g,...(g.wo||{}),fl:(g.fl||[]).map(([f,a,b])=>[f,a*L,b*L])})}
 (g.fins||[]).forEach(f=>{const y=J.roof(f.s*L,f.z*L);J.surf(f.q.map(([h,a,b])=>[h*L,a*L,b*L]),{one:f.one,y:(y===null?.35*q:y)-.06*q,z:f.z*L,cant:f.cant,t:.045,col:C.a,tail:1,ed:C.g,fl:f.fl?[[f.fl,f.q[0][0]*L+.3,f.q[f.q.length-1][0]*L-.25]]:[]})});
 if(g.tails)J.surf([[w0*.7,.79*L,.95*L],[w0*1.15,.82*L,.995*L],[w0*1.15+.1*L,.915*L,.975*L],[w0*1.15+.104*L,.92*L,.972*L]],{abs:1,y:.2*q,cant:-1,t:.04,tail:1,ed:C.g});
 if(g.can)J.surf(g.can.q.map(([z,a,b])=>[z*L,a*L,b*L]),{abs:1,y:(g.can.y||.34)*q,cant:g.can.cant||0,t:.045,ed:C.g});
 const a=(g.cs||.145)*L,len=g.cl?g.cl*L:(P2?.24:.185)*L,G=f=>a+len*f,ws=.5*q,t=(f,h)=>(J.roof(G(f),0)||Y(.9))+h*q,hs=P2?[[0,0,.25],[.12,.27,.72],[.3,.5,.95],[.5,.58,1],[.72,.5,.95],[.88,.24,.7],[1,.02,.3]]:[[0,0,.25],[.14,.27,.72],[.33,.5,.96],[.5,.54,1],[.7,.42,.92],[.87,.18,.66],[1,.02,.3]];
 const line=f=>lerp(J.roof(G(0),0),J.roof(G(1),0),f);J.glass(hs.map(([f,h,w])=>[G(f),w*ws,line(f)-.05,line(f)+h*q*(g.bh||1)]),{kind:"stealth",seats:P2?2:1,...(g.tint?{gc:g.tint}:{})});
 J.engine();const mz=HI(w0*.62,.9*q);J.gear([.285*L,-.64*q,.29*q],[.6*L,mz*.9,-.5*q,mz+.28*q,.44*q,0],{twin:g.twn,zb:w0*.45,bw:w0*.16,hook:[.72*L,-.5*q,.88*L]})};
const far=(f)=>P=>({L:P.L,en:[.72*P.L/18,.1*P.L/18,.935*P.L],gh:1.72*P.L/18,e0:.4*P.L,...f.p,draw(J,C){ghost(J,C,typeof f.g==="function"?f.g(P,J):f.g)}});
const gone={glare:0,hot:0,cap:0,strips:0};
// edges in another tone, bay doors and thin saw-tooth joints: what shows on a stealth skin up close
const coat=(J,C,g={})=>{const L=J.L,c=pale(C.a,g.j||.17);for(const f of g.at||[.1,.44,.58,.72])joint(J,C,f*L,f<.2?.03*L:.085*L,c,.055,.24);J.belly(.42*L,.62*L,.02*L,.075*L,null);J.back(.46*L,.5*L,.02*L,.06*L,null,{m:{pid:2}});J.louver("back",.62*L,.66*L,.02*L,.055*L,4)};
const NEXT={
// the Air Force pictures: a wide, flat shovel of a nose, copper glass, small foreplanes beside the cockpit, wings that rise, and no tail
"F-47":far({p:{pal:{a:"#9AA0A3",b:"#858C91",w:"#959C9F",c:"#878F93"},tr:gone,skin(J,C){J.backP([[.02*J.L,0],[.07*J.L,.072*J.L],[.13*J.L,.03*J.L],[.13*J.L,0]],pale(C.a,.1));coat(J,C,{at:[.13,.44,.58,.72]})}},g:{nose:"shovel",air:"side",as:.3,cs:.16,cl:.17,bh:1.12,tint:"#6A4A2E",wing:[[.08,.43,.91],[.118,.47,.895],[.25,.625,.785],[.395,.8,.86],[.41,.82,.846]],dh:9,fl:[[.78,.13,.24],[.74,.26,.38]],can:{q:[[.06,.2,.285],[.085,.215,.287],[.155,.27,.315],[.16,.277,.314]],y:.3,cant:12}}}),
// Boeing's picture for the Navy: a broad, smooth body like a manta ray, one big bubble, wings that rise a little and fold, heavy landing gear
"F/A-XX":far({p:{fu:.6,pal:{a:"#A3A7A6",b:"#8E9496",w:"#9EA3A2",c:"#8F9595"},tr:gone,skin(J,C){coat(J,C,{at:[.12,.42,.56,.7]})}},g:{nose:"manta",solo:1,glove:1.25,air:"side",as:.335,cs:.13,cl:.19,bh:1.35,tint:"#565A46",wing:[[.1,.42,.93],[.17,.5,.915],[.26,.6,.845],[.385,.735,.875],[.4,.76,.862]],dh:5,fl:[[.82,.17,.255],[.77,.27,.37]],twn:1}}),
// the 2024 show model: one huge delta with blunt tips and a straight back edge, two six-sided fins leaning out, and a pattern of triangles
"GCAP Tempest":far({p:{pal:{a:"#929A9F",b:"#7E878D",w:"#929A9F",c:"#868F94",g:"#B9C1C4"},tr:gone,skin(J,C){splint(J,C,["#929A9F","#868F95","#9CA4A8","#7C858B","#929A9F","#A2A9AC"],12,1234);coat(J,C,{at:[.44,.6],j:.12})}},g:{nose:"chine",air:"side",as:.25,wing:[[.08,.37,.955],[.12,.41,.952],[.35,.685,.928],[.375,.745,.905],[.4,.815,.838]],wo:{t:.046},fl:[[.89,.13,.235],[.86,.25,.345]],fins:[{s:.82,z:.1,cant:50,q:[[-.01,.765,.925],[.07,.825,.965],[.13,.875,.95],[.165,.905,.925]]}]}}),
// the 2019 full-size model: a very long sharp nose, smooth dark gray, air taken in far back under the edge, and a low butterfly tail
"FCAS New Generation Fighter":far({p:{pal:{a:"#69727A",b:"#555E66",w:"#66707A",c:"#5C666E",g:"#7C868D"},tr:gone,skin(J,C){coat(J,C,{at:[.48,.64],j:.1})}},g:{nose:"long",air:"side",as:.35,glove:.55,cs:.205,cl:.18,bh:.82,wing:[[.08,.43,.905],[.135,.515,.9],[.235,.62,.86],[.37,.795,.855],[.385,.82,.84]],fl:[[.8,.14,.22],[.76,.245,.355]],fins:[{s:.84,z:.095,cant:33,q:[[-.01,.775,.93],[.11,.87,.985],[.145,.91,.975]]}]}}),
// Mikoyan's older studies for a MiG-31 successor: both engines ride on top of the tail beside one tall fin, like the Tu-22, over a plain steep delta
"MiG-41":P=>({L:P.L,en:[.8*P.L/18,1.02*P.L/18,.955*P.L],gh:1.8*P.L/18,e0:.45*P.L,rc:"#4E565B",rad:.1*P.L,pal:{a:"#7C868C",b:"#8D979C",w:"#788389",c:"#6C777D",g:"#8E877C"},tr:{glare:0,strips:0,hot:0,sw:.22,cc:"#4E565B"},at:{bay:[.4*P.L,.6*P.L]},skin(J,C){const L=J.L;steel(J,C,.72*L,J.sK-.1,J.Rb+.4,["#8B857A","#7B756B","#979082"]);J.wingP(0,.07,.1*L,.29*L,"#8E877C");J.wingP(.88,1,.1*L,.28*L,null,{low:1});J.side(.2*L,.3*L,-.3,.1,null);J.side(.32*L,.46*L,-.4,.2,null,{m:{pid:2}})},draw(J,C){const L=J.L,q=L/18,R=J.Rb,zc=J.zc,y=J.yc;
  J.rod([0,0,0],[-.045*L,0,0],.03*q,K.steelL,.012*q);
  J.lines([[0,-.012,.01,.02,0,.01,.012,.015],[.04,-.16,.1,.2,0,.12,.12,.17],[.11,-.38,.28,.52,.05,.34,.34,.46],[.19,-.55,.45,.78,.13,.5,.6,.8],[.27,-.66,.58,1,.22,.62,.82,1.04],[.36,-.72,.74,1.25,.27,.72,.84,1.02],[.5,-.76,.9,1.55,.26,.9,.74,.84],[.66,-.72,.9,1.62,.22,.95,.66,.72],[.8,-.52,.8,1.45,.18,.85,.55,.6],[.92,-.2,.55,1.05,.16,.6,.4,.42],[.965,-.02,.35,.6,.16,.4,.28,.3]].map(([f,b,be,c,cy,u,uy,t])=>[f*L,[0,b*q],[be*q,b*.95*q],[c*q,cy*q],[u*q,uy*q],[0,t*q]]),{sh:[1,2],m:5,rad:.1*L,cut:[.1*L,.2*L,.34*L,.5*L,.64*L,.8*L],nopu:1,end:1});
  // the two engine housings on its back, each with its own mouth
  J.hull([[.4*L,R*.72,y+R*.82,y-R*.5,2.6,y+.1*q,2.4,zc,.16*q],[.44*L,R*.86,y+R*.98,y-R*.8,2.4,y,2.4,zc,.04*q],[.54*L,R*1.02,y+R*1.04,y-R*1.1,2.2,y,2.4,zc],[.72*L,R*1.02,y+R*1.03,y-R*1.1,2.1,y,2.3,zc],[.84*L,R*.96,y+R*.97,y-R,2,y,2.1,zc]],{mouth:1.2*q,lip:.05,cut:[.44*L,.56*L,.7*L]});J.tail(.82*L,R*.95);
  J.lines([[.37*L,[0,.5*q],[.2*q,.6*q],[.16*q,.9*q],[0,1*q]],[.5*L,[0,.5*q],[zc,.6*q],[zc*.6,y+R*.45],[0,y+R*.5]],[.74*L,[0,.4*q],[zc,.5*q],[zc*.6,y+R*.4],[0,y+R*.45]],[.9*L,[0,.3*q],[zc*.5,.4*q],[zc*.3,y+R*.1],[0,y+R*.2]]],{m:3,nopu:1});
  J.wing([[.065*L,.41*L,.925*L],[.1*L,.475*L,.925*L],[.27*L,.8*L,.93*L],[.285*L,.835*L,.928*L]],{y:.1*q,dh:-2,t:.036,tm:.3*q,ed:C.g,fl:[[.86,.11*L,.18*L],[.8,.19*L,.265*L]]});
  J.surf([[-.02*L,.58*L,.93*L],[.02*L,.68*L,.945*L],[.15*L,.88*L,.985*L],[.158*L,.9*L,.98*L]],{one:1,y:y+R*.35,cant:90,t:.05,tm:.3*q,col:C.a,tail:1,fl:[[.74,.035*L,.135*L]]});
  J.surf([[0,.72*L,.86*L],[.045*L,.8*L,.87*L]],{y:-.45*q,z:.062*L,cant:-62,t:.05,col:C.b});
  J.glass([[.17,.16,0],[.195,.4,.3],[.225,.47,.5],[.255,.47,.56],[.3,.45,.5],[.345,.34,.26]].map(([f,w,h])=>[f*L,w*q,(J.roof(f*L,0)||.9)-.05,(J.roof(f*L,0)||.9)+h*q]),{kind:"round",fr:[.208*L,.265*L],seats:J.P.seats});
  J.engine();J.gear([.25*L,-.6*q,.34*q],[.6*L,1*q,-.5*q,1.45*q,.46*q,0],{twin:1,tand:1,nb:1,zb:.9*q,hook:[.7*L,-.6*q,.9*L]})}}),
// Saab's own slide of a crewed future fighter: a double delta like the old Draken, short splayed tails at the very back, one engine, and Swedish splinter paint
"Flygsystem 2020":far({p:{pal:{a:"#5D6662",b:"#7E878A",w:"#5D6662",c:"#5D6662",g:"#737C78"},tr:gone,skin(J,C){splint(J,C,["#4E5754","#6E6C64","#8B918E","#5C6964","#6E6C64","#4E5754"],10,505);coat(J,C,{at:[.45],j:.08})}},g:{nose:"chine",air:"side",as:.27,glove:.95,deck:0,wing:[[.08,.25,.83],[.1,.3,.83],[.15,.49,.825],[.28,.685,.775],[.3,.725,.765]],fl:[[.8,.12,.185],[.76,.195,.275]],fins:[{s:.86,z:.072,cant:34,q:[[-.01,.8,.94],[.105,.9,1],[.115,.915,.998]]}]}})};
PL["Su-75 Checkmate"]={L:17.5,en:[0,.06,17.35],gh:1.95,e0:7.2,pw:1.5,pt:.9,side:1.7,draw(J,C){
 J.lines([[0,[0,-.02],[.01,-.02],[.02,0],[.01,.02],[0,.02]],[.6,[0,-.2],[.14,-.18],[.3,0],[.17,.15],[0,.2]],[1.8,[0,-.42],[.36,-.38],[.7,.06],[.42,.4],[0,.54]],[3.1,[0,-.52],[.48,-.47],[.92,.14],[.55,.68],[0,.9]],[4.6,[0,-.55],[.56,-.5],[1.15,.22],[.68,.92],[0,1.14]],[6,[0,-.55],[.6,-.5],[1.5,.26],[.8,.94],[0,1.18]],[8,[0,-.7],[.9,-.66],[1.95,.22],[.9,.82],[0,1.04]],[11,[0,-.86],[.95,-.8],[2,.18],[.9,.74],[0,.94]],[13.6,[0,-.78],[.85,-.7],[1.7,.14],[.84,.68],[0,.86]],[15.4,[0,-.62],[.6,-.52],[.95,.1],[.64,.56],[0,.7]]],{sh:[2],m:5,fat:1,cut:[1.3,3.6,7,9.6,12.4],end:1});
 const q0=[4.3,[0,-1.06,.75],[.62,-1.02,.65],[1.36,-.3,.1],[1.2,.06,-.1],[.5,-.5,-.45],[0,-.56,-.5]];J.lines([q0,[6.3,[0,-1.08],[.72,-1.04],[1.46,-.24],[1.36,.2],[.5,-.3],[0,-.3]],[9,[0,-1],[.8,-.94],[1.5,-.1],[1.3,.2],[.5,-.2],[0,-.2]],[11.6,[0,-.84],[.7,-.76],[1.2,0],[1,.1],[.5,-.1],[0,-.1]]],{sh:[1,2,3],m:3,bay:0,cut:[6.3,8.8]});J.chin([q0],1.3,{sh:[1,2,3],m:3});
 J.tail(14.4,.68);J.loop([[11.6,[1,-.2],[2.1,.06],[2.1,.24],[1,.42]],[15,[1.05,-.08],[2.0,.08],[2.0,.2],[1.05,.28]],[17,[1.2,.06],[1.75,.1],[1.75,.15],[1.2,.18]]],{bay:0,end:1});
 J.wing([[1.5,7.1,13.9],[2,7.9,13.75],[5.5,11.7,13.05],[5.95,12.25,12.9]],{y:.17,dh:0,t:.042,tm:.28,fl:[[.82,2.1,3.7],[.78,3.8,5.3]],sl:[.09,2.1,5.7],ed:C.g});
 J.surf([[-.05,13.3,16.5],[2.9,15.9,17.5],[3.05,16.15,17.4]],{y:.18,z:1.5,cant:50,t:.045,col:C.a,tail:1,ed:C.g});
 J.glass([[2.55,.14,.72,.75],[3.1,.4,.84,1.14],[3.8,.49,.98,1.46],[4.4,.5,1.06,1.52],[5.2,.42,1.14,1.42],[6.1,.2,1.17,1.22]],{kind:"round",fr:[3.7],gc:"#4B483C"});
 J.engine();J.gear([5.6,-1,.3],[10.9,1.15,-.66,1.6,.44,0],{twin:0,nb:1,zb:.72,bw:.2})}};

// ---------- player designs from 1973 on: the body of a real plane of that kind, with the wing, tails, seats and engines the player chose ----------
const body4=(P,E)=>{const two=P.ne>1,y=P.yr;if(E.k==="tf34"&&P.plan===0&&two)return"A-10 Thunderbolt II";if(P.plan===3)return two?(P.L>17.5||y>=1988?"F-14 Tomcat":"Tornado"):"Gripen";if(P.plan===2)return two?(y<1998?"Typhoon":"Rafale"):P.canard?(y<1985?"Viggen":"Gripen"):"Mirage 2000";if(P.plan===4)return two?(y<1981?"F-15 Eagle":y<1995?"F/A-18 Hornet":"MiG-29"):"F-16 Fighting Falcon";if(P.plan===1)return two?"F-15 Eagle":y<1990?"Mirage 2000":"Gripen";return two?"F/A-18 Hornet":y<1990?"Mirage 2000":"Gripen"};
const planform=(P,J,z0)=>{const k=J.k,H=P.hs/k,us=uq([...P.le.map(p=>p[0]),...P.te.map(p=>p[0])]),le=u=>(1-lp(P.le,u))*J.L,te=u=>(1-lp(P.te,u))*J.L,u0=LO(.45,z0/H),r=[[z0,le(u0),te(u0)]];for(const u of us)if(u>u0+.02)r.push([u*H,le(u),te(u)]);const n=r[r.length-1];if(n[0]<H-.01)r.push([H,le(1),te(1)]);return r.map(q=>[q[0],q[1],HI(q[2],q[1]+.25)])};
const own=(P,E)=>{const nm=body4(P,E),B=PL[nm];return{...B,ne:P.ne>1?2:1,gray:1,at:{},tr:{...B.tr,strips:undefined},draw(J,C){const surf=J.surf,turn=J.turn,glass=J.glass,wing=J.wing,hull=J.hull,L=J.L;let wo={y:0,dh:0},z0=.8;const done=()=>{const el=P.plan===8,n0=planform(P,J,z0),H=n0[n0.length-1][0];let Q=n0;if(el){Q=[];for(let i=0;i<=10;i++){const u=i/10,z=lerp(z0,H,Math.sin(u*Math.PI/2)),c=Math.sqrt(HI(.02,1-Math.pow(z/H,2)))*(n0[0][2]-n0[0][1]),m=n0[0][1]+(n0[0][2]-n0[0][1])*.33;Q.push([z,m-c*.33,m+c*.67])}}
   const fl=[[.78,lerp(z0,H,.1),lerp(z0,H,.5)],[.76,lerp(z0,H,.54),lerp(z0,H,.92)]];wing(Q,{y:wo.y,dh:wo.dh,t:P.plan===0||P.plan===3||el||P.bi?.095:.046,tm:.36,fl,sl:P.plan===0||el||P.bi?null:[.11,lerp(z0,H,.14),lerp(z0,H,.95)]});
   if(P.plan===3)surf([[z0*.9,Q[0][1]-1.5,Q[0][2]-.6],[z0+.5,Q[0][1]-.7,Q[0][2]-.5],[z0+1.3,Q[0][1]+.55,Q[0][2]-.4]],{abs:1,y:wo.y,t:.09,tm:.44,two:1});
   if(P.bi){const u=1.55;surf(Q,{abs:1,y:wo.y+u+.25,cant:wo.dh,t:.09,tm:.3,two:1});const W=J.W;for(const f of[.16,.72]){const z=lerp(z0,H,f),a=W.le(z),c=W.te(z)-a;for(const q of[.2,.62])J.rod2([a+c*q,W.y(z),z],[a+c*q,W.y(z)+u+.25,z],.05,C.e)}surf([[0,W.le(z0),W.te(z0)],[z0,W.le(z0),W.te(z0)]],{abs:1,y:wo.y+u+.25,t:.09,tm:.3})}
   // tails
   const t=P.tail,zc=J.ne===2?J.zc:0,zf=t===0?0:J.pod&&nm==="A-10 Thunderbolt II"?2.2:HI(zc+.1,.75),h=(t===0?.17:.145)*L,at=s=>{const y=J.roof(s,zf);return y===null?.3:y},y=LO(at(.8*L),at(.9*L)||9)-.12,F=t===0?[[-.25,.7*L,.955*L],[.1,.755*L,.96*L],[h*.94,.895*L,.985*L],[h,.915*L,.98*L]]:[[-.15,.735*L,.945*L],[h*.95,.87*L,.98*L],[h,.885*L,.975*L]];
   if(t!==3)surf(F,{one:t===0,y,z:zf,cant:t===0?90:t===1?84:62,t:.05,col:C.a,fl:[[.7,.3,h*.86]],tail:1});
   if(!P.noTail&&!P.canard&&t!==3){const zr=HI(.45,zc*.9),z1=zr+.19*L;surf([[zr,.785*L,.955*L],[lerp(zr,z1,.92),.925*L,.995*L],[z1,.945*L,.99*L]],{abs:1,y:nm==="A-10 Thunderbolt II"?0:J.yc-.04,cant:-1,t:.045,tail:1})}
   if(P.canard){const s=.27*L,zr=.5,y=J.pt*.45;surf([[zr,s,s+.1*L],[zr+.1*L,s+.075*L,s+.112*L],[zr+.108*L,s+.085*L,s+.111*L]],{abs:1,y,cant:3,t:.045,fl:[]})}};
  let wd=0;J.wing=(Q,w)=>{wo=w;z0=Q[0][0];if(!wd){wd=1;done()}return J.W};
  J.surf=(Q,w={})=>{if(w.tail||w.cn||w.gl||w.one&&!(w.cant<0))return;if(w.cant<-45&&P.tail===3)return;return surf(Q,w)};
  J.turn=(pr,c,y,z)=>{if((z||0)>2.3||(y||0)>1.6)return;turn(pr,c,y,z)};J.hull=(Q,w)=>{const m=Q[0];if(w&&w.N===12&&(m[2]>1.05||w.front===C.e))return;return hull(Q,w)};
  // one seat or two: the glass grows back along the spine
  J.glass=(Q,w={})=>{const have=w.seats>1?2:1,want=P.seats>1?2:1;if(have!==want){const a=Q[0][0],fr=w.fr&&w.fr[0]?w.fr[0]:a+.8,d=want>have?1.5:-1.25,e=Q[Q.length-1][0],m=s=>s<=fr?s:fr+(s-fr)*(e-fr+d)/(e-fr),G=Q.map(q=>[m(q[0]),q[1],q[2],q[3]]);return glass(G,{...w,seats:want,fr:want>1?[fr,fr+(e-fr+d)*.46]:[fr]})}return glass(Q,w)};
  B.draw(J,C)}}};
const ownStealth=(P,E)=>{const y=P.yr,pl=P.plan,two=P.ne>1;
 if(pl===5)return{...PL["F-117 Nighthawk"],ne:two?2:1,made:1};
 const pals=[["#8B959C","#7A848D","#778189"],["#7F8990","#707A82","#8D969C"],["#99A0A3","#868D92","#8A9296"],["#6F787F","#616A72","#7C858B"]],pc=pals[Math.round(P.L*10+P.yr)%4];return far({p:{ne:two?2:1,pal:{a:pc[0],b:pc[1],w:pc[0],c:dark(pc[0],.1)},tr:gone,skin(J,C){if(pl===11)splint(J,C,[pc[0],pc[2],pc[0]],7,P.yr);else duo(J,C,[[pc[2],P.yr,3.2,.5]]);coat(J,C)}},g:(P,J)=>{const L=P.L,q=L/18,w0=two?J.zc+J.Rb+.26*q:HI(1.3*q,J.Rb+.42*q),z0=w0*.86,Q=planform(P,J,z0).map(r=>r.map(v=>v/L)),H=Q[Q.length-1][0],a=z0/L,t=P.tail,morph=pl===9||pl===11,hT=t===1?.14:.155;
  const fins=t===3?[]:t===0?[{s:.82,z:0,one:1,cant:90,fl:.7,q:[[-.01,.74,.93],[.15,.875,.965],[.158,.89,.96]]}]:[{s:.82,z:two?J.zc/L+.02:.075,cant:t===1?84:60,fl:.67,q:[[-.01,.745,.925],[hT,.87,.965],[hT+.008,.885,.96]]}];
  return{nose:pl===11?"manta":y>=2032&&pl===7?"shovel":pl===9?"long":"chine",air:pl===6?"side":pl===7?(y<2032?"side":"top"):pl===11?"chin":"top",glove:pl===11?.7:.2,wing:Q,fl:morph?[]:[[.8,lerp(a,H,.1),lerp(a,H,.48)],[.76,lerp(a,H,.52),lerp(a,H,.93)]],fins,
   wo:morph?{fl:[],more:[.3,.45,.6,.7,.8,.88,.95].map(u=>lerp(a,H,u)*L),bend:pl===9?h=>Math.pow(HI(0,(h/L-a)/(H-a)),3)*.9*q:h=>{const u=HI(0,(h/L-a)/(H-a));return(Math.sin(u*Math.PI*1.1)*.5-u*u*.75)*q}}:{},
   tails:!P.noTail&&t!==3,can:P.canard?{q:[[.05,.28,.37],[.15,.37,.405]],y:.4,cant:6}:null}}})(P)};

// ---------- the paint and the real small parts of each plane ----------
// waves: a soft edge that wanders; tone: one color on every painted part; duo: blotches of a second and third tone
const wob=(a,f,p=0)=>(s,z)=>a*Math.sin(s*f+p)+a*.6*Math.sin(Math.abs(z)*f*1.4+s*f*.5+p),tone=(C,c)=>({[C.a]:c,[C.w]:c,[C.f]:c,[C.c]:dark(c,.1)});
const duo=(J,C,L_)=>L_.forEach(([c,sd,sc,th,low])=>J.blot(sd,sc,th,{...tone(C,c),...(low?{[C.b]:c,[C.u]:c}:{})}));
// the belly color reaches up the sides to height y0 and the edge wanders a little
const split=(J,C,y0,a=.05,f=1.6)=>{const w=wob(a,f),Y=typeof y0==="function"?y0:()=>y0;J.mark([(s,y,z)=>Y(s)+w(s,z)-y],{to:{[C.a]:C.u},sub:.9,pid:0});J.mark([(s,y,z)=>y-Y(s)-w(s,z)],{to:{[C.u]:C.a},sub:.9,pid:0})};
const splint=(J,C,cols,n,seed,low)=>{let r=seed;const q=()=>{r=(r*16807+11)%2147483647;return r/2147483647},L=J.L,c=[];for(let i=0;i<n;i++){const a=(q()-.5)*2.3+(i%2?1.25:0),s0=L*(.1+.86*(i+.5)/n),y=(q()-.5)*.9,ca=Math.cos(a),sa=Math.sin(a),z0=(q()-.5)*.4*L;c.push((s,Y,z)=>(s-s0)*ca+(z-z0)*sa+Y*y)}J.splinter(c,{[C.a]:cols,[C.w]:cols,[C.f]:cols,[C.c]:cols,...(low?{[C.b]:cols,[C.u]:cols}:{})})};
// a gun port: a bare metal sheet with a dark slot in it. sd: 1 right, -1 left, 0 both
const gun=(J,s,y,sd=0,l=.9,h=.13)=>{const o=sd?{one:sd}:{};J.side(s-l*.35,s+l,y-h,y+h,"#8C8A84",o);J.side(s,s+l*.55,y-h*.36,y+h*.36,"#1F252A",{...o,m:{pid:0}})};
const pylons=(J,C,L_)=>{for(const[z,t,d,l]of L_)for(const g of[1,-1]){const y=J.W.y(z),a=t-l/2,X=J.X,u=g*z;slab(J.A,[[X(a),y+.02],[X(a+l),y+.02],[X(a+l-.14),y-d],[X(a+.06),y-d],[X(a-.14),y-d*.6]],u-.055,u+.055,C.e)}};
const steel=(J,C,a,b,r,cols=["#8D8A83","#7F7B74","#969389"])=>{const n=4;for(let i=0;i<n;i++){const u=lerp(a,b,i/n),v=lerp(a,b,(i+1)/n),c=cols[i%cols.length];J.mark([s=>s-u,s=>v-s,(s,y,z)=>r-Math.hypot(Math.abs(z)-J.zc,y-J.yc)],{b:[u,v],to:{[C.a]:c,[C.u]:dark(c,.08),[C.b]:dark(c,.08)},pid:1})}};
// a thin pale joint across a stealth skin, with saw teeth
const joint=(J,C,s0,z1,c,w=.05,te=.22)=>{for(let i=0;i<Math.ceil(z1/te);i++){const a=i*te,b=(i+1)*te,u=i%2?0:te*.5,v=i%2?te*.5:0;J.backP([[s0+u,a],[s0+v,b],[s0+v+w,b],[s0+u+w,a]],c,{m:{pid:0}})}};
const SKIN={
"F-15 Eagle":{pal:{a:"#9BA6AC",b:"#A6B0B5",w:"#9BA6AC",c:"#8B979F"},tr:{hot:.35,strips:[[2.75,3.5,.42]]},at:{boom:8.3,mis:[["ir",2.95,11.9,"twin"],["rad",1.5,9.6,"rail",-.34],["rad",1.5,13.3,"rail",-.34]],pyl:[[2.95,11.9]],rails:[[2.72,11.7],[3.18,11.7]],body:[[1.5,8.9],[1.5,12.9]],gun:[9,.78,1.9]},skin(J,C){duo(J,C,[["#86939C",5,3.4,.55]]);steel(J,C,14.9,J.sK-.3,.95);J.back(8.1,11.6,0,.44,null,{m:{pid:3}});J.back(8.15,8.6,1.25,1.5,dark(C.a,.25),{one:-1});gun(J,8.7,.72,1,1.1);J.louver("back",12.1,13,.75,1.35,5);J.side(9.3,12.4,-.42,.2,null);J.side(12.5,14.7,-.42,.3,null,{m:{pid:2}});J.belly(12.6,16.2,.25,1.25,null);J.backP([[5.7,.72],[5.75,1.58],[7.6,1.66],[7.6,.72]],dark(C.a,.1))}},
"F-16 Fighting Falcon":{pal:{a:"#9AA5AC",b:"#AEB7BB",w:"#9AA5AC",c:"#8D999F"},rc:"#747F86",tr:{strips:[[3.1,3.9,.2]],hot:.3,glare:0},at:{boom:8.1,mis:[["ir",4.66,9.8,"tip"],["rad",3.95,9.9,"pyl"],["ir",3,9.6,"pyl"]],pyl:[[3.95,9.9],[3,9.5],[1.85,9]],rails:[[4.66,9.75]],gun:[6.3,.16,1.15]},skin(J,C){const c="#77838C",w=wob(.28,1.5);J.mark([(s,y,z)=>s-4.7-w(s,z),(s,y,z)=>12-s+w(s,z),(s,y,z)=>2.7-Math.abs(z)+w(s+2,z)],{ok:(x,y)=>y>.25,to:{[C.a]:c,[C.w]:c},sub:.7});gun(J,5.95,.2,-1,1,.12);J.back(8.1,8.75,0,.2,pale(c,.1));J.louver("back",9.3,10,.5,.8,4);J.side(7.4,8.9,-.72,-.28,null);J.side(9.9,11.6,-.6,-.15,null,{m:{pid:2}});J.belly(5.4,8.4,0,.45,null);J.side(4.45,4.95,-.95,-.3,dark(C.a,.22),{z:[.1,1]})}},
"F-22 Raptor":{pal:{a:"#929CA3",b:"#7D8790",w:"#929CA3",c:"#838E96"},tr:{ay:-.15},at:{boom:8.9,bay:[7.5,11.2],pyl:[[3.6,11.5],[5.1,12.6]],gun:[8.2,.82,1]},skin(J,C){const g=(s,y,z)=>.9*Math.sin(s*.8+1)+.7*Math.sin(Math.abs(z)*1.3+s*.5);J.mark([(s,y,z)=>3.3-Math.abs(z)+.55*g(s,y,z),(s,y,z)=>s-6.3-.5*g(s+2,y,z),(s,y,z)=>14.6-s+.4*g(s,y,z)],{ok:(x,y)=>y>.2,to:{[C.a]:"#7B868F",[C.w]:"#7B868F"},sub:.8});for(const[a,z]of[[6.6,1.7],[9.3,2],[12.2,2]])joint(J,C,a,z,pale(C.a,.22));joint(J,C,1.5,.45,pale(C.a,.2),.04,.15);J.back(7.2,7.75,.55,1,"#56616A");J.louver("back",7.25,7.7,.58,.97,4);J.back(9.9,10.5,.5,1.05,null);J.louver("back",9.95,10.4,.55,1,4);J.sideP([[7.2,-.5],[7.4,.15],[10.6,.15],[10.9,-.5]],null);J.belly(7.5,11.2,.1,1.15,null)}},
"F-14 Tomcat":{rc:"#C6C3B4",tr:{gk:.78,strips:[[3.4,4.2,.34]]},at:{mis:[["ir",3.55,12,"pyl"],["big",2.78,11.5,"pyl"],["big",.45,9.2,"belly"],["big",.45,13.1,"belly"]],pyl:[[2.9,10.6]],rails:[[3.2,10.3]],body:[[.42,8.8],[.42,12.4]],gun:[3.6,-.12,.62]},skin(J,C){gun(J,2.9,-.18,-1,1.5,.14);J.back(16.6,18.3,0,.5,null,{m:{pid:3}});J.back(8.2,13,.95,2.1,dark(C.a,.1));J.louver("back",13.9,14.8,1.05,1.9,5);J.side(7.9,10.6,-.6,.25,null);J.side(10.8,14,-.6,.25,null,{m:{pid:2}});J.belly(12.5,16.6,.95,2.05,null);J.backP([[6.3,1.05],[6.2,2.05],[7.7,2.15],[7.7,1.05]],dark(C.a,.16));steel(J,C,16.3,J.sK-.3,.85);J.side(5.2,5.35,-.2,.55,"#8B918F");J.back(10.6,11.5,2.6,3.3,dark(C.a,.07))}},
"Su-24":{pal:{a:"#A5ADAD",b:"#CDD2D1",w:"#A5ADAD",c:"#959E9F"},rc:"#CFD3D0",tr:{gk:.5},at:{mis:[["ir",3.02,14.5,"twin",.6],["big",1.3,12.4,"belly"],["big",0,12,"belly"]],pyl:[[3.02,14.5],[1.3,12.5]],body:[[.55,12.2]],rails:[[3.02,14.5]],gun:[11,-.8,.5]},skin(J,C){split(J,C,-.1,.07,1.2);J.side(6.7,8.2,-.35,.5,null);J.side(11,14,-.45,.7,null);J.side(14.2,17,-.4,.7,null,{m:{pid:2}});J.louver("side",17.3,18.3,.2,.65,5);steel(J,C,19,J.sK-.3,1.05);J.side(1.2,3.75,-.68,-.5,null)}},
"A-10 Thunderbolt II":{pal:{a:"#66715D",b:"#66715D",w:"#66715D",c:"#5A6553",e:"#4B544A"},tr:{gk:.25,hot:0,ay:-.2,strips:0,keel:0,cap:0},at:{boom:1.05,mis:[["ir",6.7,8.5,"twin",-.42],["big",3.5,8.4,"pyl",-.84],["big",4.7,8.5,"pyl",-.72]],nose:.6,pyl:[[1.2,8],[2.05,8],[3.4,8.2],[4.6,8.3],[5.7,8.4]],body:[[.3,8.2]],rails:[[6.6,8.5]],gun:[0,-.74,0]},skin(J,C){duo(J,C,[["#4C564E",3,2.1,.1,1],["#6E7674",11,2.3,.75,1]]);J.side(.2,1.1,-.92,-.5,"#474C4C");J.side(1.9,2.5,-.5,.0,null);J.side(5,6.4,-.7,.1,null);J.side(7.4,9.4,-.1,.45,null,{m:{pid:2}});J.belly(3.6,6,0,.5,null);J.louver("side",11.4,12.2,-.2,.15,4);J.back(.75,1.3,0,.16,null);pylons(J,C,[[1.15,8.1,.4,2],[2.02,8.1,.4,2],[3.5,8.3,.38,1.9],[4.7,8.4,.36,1.8],[5.7,8.5,.34,1.6],[6.7,8.5,.34,1.5]])}},
"Tornado":{pal:{a:"#727C7E",b:"#727C7E",w:"#727C7E",c:"#677173",e:"#535C5E"},rc:"#555E60",tr:{strips:0},at:{mis:[["ir",2.6,10,"twin",.22],["big",.62,8.4,"belly"],["big",.62,11.6,"belly"]],pyl:[[2.5,10],[4,10.9]],rails:[[2.5,9.9]],body:[[.55,8.6]],gun:[4.1,-.42,.7]},skin(J,C){duo(J,C,[["#5B675B",7,3,.15,1]]);gun(J,3.3,-.42,0,1.2,.11);J.side(8,10,-.5,.4,null);J.side(10.2,12.4,-.45,.4,null,{m:{pid:2}});J.back(10.2,11.8,.55,1.05,null,{m:{pid:3}});J.louver("side",12.6,13.4,.35,.7,4);steel(J,C,13.4,J.sK-.1,.7);pylons(J,C,[[2.6,10,.4,2.3],[4.2,10.7,.34,2]])}},
"MiG-31":{pal:{a:"#9AA4A7",b:"#A6AFB1",w:"#9AA4A7",c:"#8B9699"},rc:"#66716D",tr:{strips:0,cc:"#6B7672"},at:{mis:[["ir",4.9,17.2,"twin"],["big",.62,10.4,"belly"],["big",.62,15,"belly"]],pyl:[[2.95,14.6],[4.9,16.2]],rails:[[4.9,16.2]],body:[[.62,10.8],[.62,14.6]],gun:[15,-.3,1.7]},skin(J,C){steel(J,C,17.6,J.sK-.3,1.25,["#8C867B","#7D776D","#98917F"]);J.side(9.8,12.6,-.5,.7,null);J.side(12.8,15.6,-.5,.7,null,{m:{pid:2}});gun(J,14.6,-.35,1,1.3,.12);J.louver("back",10.4,11.6,.85,1.5,6);J.side(7.3,9.1,.0,.6,null,{z:[.1,3]});J.backP([[7,.9],[7,1.6],[9.6,1.64],[9.6,.9]],dark(C.a,.09))}},
"F/A-18 Hornet":{pal:{a:"#8896A0",b:"#AEB7BB",w:"#8896A0",c:"#7D8B95"},rc:"#8A949A",tr:{strips:[[3,3.8,.24]]},at:{mis:[["ir",5.52,11.4,"tip"],["rad",1.3,12,"rail",-.36],["rad",3.55,11.7,"twin"]],pyl:[[2.35,11.3],[3.55,11.7]],rails:[[5.52,11.5]],body:[[1.15,11.6]],gun:[1.9,.6,0]},skin(J,C){split(J,C,.22,.03);J.back(1.75,2.5,0,.13,"#23292E");J.back(1.72,2.95,.13,.26,"#8C8A84",{m:{pid:0}});J.back(11.7,13.7,0,.36,null,{m:{pid:3}});J.side(4.6,6.4,-.4,.1,null);J.louver("back",8.95,9.5,.72,1.15,5);J.side(10.3,12.1,-.55,.05,null);J.side(12.3,14,-.5,.05,null,{m:{pid:2}});J.belly(12,15.4,.2,.95,null);steel(J,C,14.9,J.sK-.3,.62)}},
"F-117 Nighthawk":{tr:{wing:1,spine:0,avi:0,strips:0,keel:0,glare:0,hot:0,cap:0,walk:0},at:{boom:9.6,bay:[8,12.4],pyl:[[3,13]],nose:1},skin(J,C){for(const a of[3.1,5.4,8.9,10.4])J.side(a,a+.9,-.05,1.5,null);J.back(8.6,10,.1,1.1,null);J.back(10.1,11.6,.1,1.2,null,{m:{pid:2}});J.back(12.2,13.4,.2,1.5,null);J.belly(8,12.2,.05,.95,null);J.mark([(s,y,z)=>Math.abs(z)*2.414+1.35-s],{ok:(x,y)=>y>.2,to:{[C.a]:dark(C.a,.2),[C.w]:dark(C.w,.2)},pid:1})}},
"MiG-29":{pal:{a:"#A3ABA8",b:"#AEB8BA",w:"#A3ABA8",c:"#8F9996"},rc:"#8D9996",tr:{strips:0,cc:"#5E6B64",hot:.5},at:{mis:[["ir",4.6,12.5,"pyl"],["ir",3.7,11.8,"pyl"],["rad",2.75,11.2,"pyl"]],pyl:[[2.75,11.1],[3.7,11.7],[4.6,12.3]],rails:[[4.6,12.3]],body:[],gun:[7.2,.18,1]},skin(J,C){duo(J,C,[["#7C8985",4,2.5,.35]]);gun(J,6.2,.2,-1,1.1,.12);J.louver("back",7.2,8.4,.75,1.35,5);J.side(9.1,10.9,-.75,-.15,null);J.side(11.1,13.4,-.7,-.1,null,{m:{pid:2}});steel(J,C,13.3,J.sK-.3,.8);J.back(13.2,14.7,0,.34,null,{m:{pid:3}})}},
"Mirage 2000":{pal:{a:"#8E9EA9",b:"#A9B4BB",w:"#8E9EA9",c:"#7F8F9B"},rc:"#454D53",tr:{gk:.5,cc:"#6F7D78"},at:{mis:[["ir",3.3,10.1,"pyl"],["rad",1.9,8.9,"pyl"],["rad",.62,7.8,"belly"]],pyl:[[1.9,8.6],[3.3,9.9]],rails:[[3.3,9.9]],body:[[.55,7.2],[.55,10]],gun:[5.4,-.22,.5]},skin(J,C){duo(J,C,[["#647583",9,3.3,.05]]);split(J,C,.05,.06,1.4);gun(J,5.2,-.16,0,.9,.1);J.side(7.2,9,.0,.6,null);J.side(9.2,11.4,.05,.65,null,{m:{pid:2}});J.wingP(.3,.46,1.6,2.4,null,{m:{pid:3}});steel(J,C,12,J.sK-.2,.8);J.louver("side",6,6.5,.55,.8,4)}},
"Su-27":{pal:{a:"#A6B4BC",b:"#B7C3C9",w:"#A6B4BC",c:"#93A3AD"},rc:"#8C9892",tr:{strips:0,cc:"#66736B",hot:.9},at:{mis:[["ir",7.24,15.5,"tip"],["rad",1.2,12.8,"belly"],["rad",0,11.6,"belly"],["ir",6.2,15.4,"pyl"],["rad",3.9,13.7,"pyl"]],pyl:[[3.6,13.4],[5,14.5],[6.2,15.3]],rails:[[7.24,15.4]],body:[[1.2,12.4],[0,11.3],[0,14.6]],gun:[7.6,.2,1.2]},skin(J,C){duo(J,C,[["#8098A7",6,2.9,.4]]);gun(J,6.9,.22,1,1.3,.13);J.back(8,10.4,0,.42,null,{m:{pid:3}});steel(J,C,16.4,J.sK-.3,1,["#8F8C86","#827D75","#9A968C"]);J.louver("back",12.2,13,.9,1.5,4);J.side(11,13,-.95,-.25,null);J.side(13.2,15.6,-.9,-.3,null,{m:{pid:2}});J.belly(5.6,7.2,0,.4,null)}},
"Su-30":{pal:{a:"#93A5B1",b:"#B2BFC6",w:"#93A5B1",c:"#8496A2"},rc:"#B6BDBA",tr:{strips:0,cc:"#5F6C69",hot:.9},at:{mis:[["ir",7.24,15.5,"tip"],["rad",1.2,12.8,"belly"],["rad",0,11.6,"belly"],["ir",6.2,15.4,"pyl"],["rad",3.9,13.7,"pyl"]],pyl:[[3.6,13.4],[5,14.5],[6.2,15.3]],rails:[[7.24,15.4]],body:[[1.2,12.4],[0,11.3],[0,14.6]],gun:[7.6,.2,1.2]},skin(J,C){duo(J,C,[["#6E8594",8,2.6,.15],["#B0BFC7",13,2.8,.95]]);gun(J,7.2,.22,1,1.3,.13);J.back(9.2,11.3,0,.42,null,{m:{pid:3}});steel(J,C,16.4,J.sK-.3,1,["#8F8C86","#827D75","#9A968C"]);J.louver("back",12.2,13,.9,1.5,4);J.side(11,13,-.95,-.25,null);J.side(13.2,15.6,-.9,-.3,null,{m:{pid:2}})}},
"Su-35":{pal:{a:"#66727B",b:"#9DAEB9",w:"#66727B",c:"#5C6871"},rc:"#AEB5B4",tr:{strips:0,cc:"#4F5A5E",hot:.9,gk:.3},at:{mis:[["ir",7.24,15.5,"tip"],["rad",1.2,12.8,"belly"],["rad",0,11.6,"belly"],["ir",6.2,15.4,"pyl"],["rad",3.9,13.7,"pyl"]],pyl:[[3.6,13.4],[5,14.5],[6.2,15.3]],rails:[[7.28,15.4]],body:[[1.2,12.4],[0,11.3],[0,14.6]],gun:[7.6,.2,1.2]},skin(J,C){split(J,C,-.02,.05,1.3);gun(J,6.9,.22,1,1.3,.13);steel(J,C,16.4,J.sK-.3,1,["#8A8884","#7C7974","#95928A"]);J.louver("back",12.2,13,.9,1.5,4);J.side(11,13,-.95,-.25,null);J.side(13.2,15.6,-.9,-.3,null,{m:{pid:2}});J.back(8,10.2,0,.4,null)}},
"Gripen":{pal:{a:"#8D989F",b:"#A9B2B6",w:"#8D989F",c:"#808C93"},rc:"#7A858B",tr:{strips:[[2.3,2.9,.02]]},at:{mis:[["ir",4.13,10.3,"tip"],["rad",3,10,"pyl"],["rad",2.05,9.5,"pyl"]],pyl:[[2.05,9.4],[3,9.9]],rails:[[4.13,10.3]],body:[[.55,6.4]],gun:[4.6,-.5,-.5]},skin(J,C){split(J,C,-.08,.04);gun(J,4.3,-.5,-1,1.2,.1);J.side(5.7,7.3,-.45,.2,null);J.side(7.5,9.4,-.45,.2,null,{m:{pid:2}});J.side(11,12.4,-.25,.3,null,{m:{pid:3}});J.louver("back",7,7.6,.3,.5,4);steel(J,C,11.9,J.sK-.15,.62);J.belly(9.5,12.2,0,.45,null)}},
"F/A-18E Super Hornet":{pal:{a:"#8E9AA2",b:"#B1B9BD",w:"#8E9AA2",c:"#82909A"},rc:"#87929A",tr:{strips:[[3.1,3.9,.24]]},at:{mis:[["ir",6.53,12.3,"tip"],["rad",1.4,12.6,"rail",-.4],["rad",3.85,12.4,"twin"]],pyl:[[2.75,12.1],[3.85,12.4],[5,12.7]],rails:[[6.53,12.3]],body:[[1.3,12.4]],gun:[1.9,.6,0]},skin(J,C){split(J,C,.22,.03);J.back(1.8,2.55,0,.13,"#23292E");J.back(1.75,3,.13,.27,"#8C8A84",{m:{pid:0}});J.louver("back",9.9,10.9,.85,1.4,5);J.side(4.8,6.8,-.42,.1,null);J.side(11,13,-.6,.05,null);J.side(13.2,15,-.5,.05,null,{m:{pid:2}});J.belly(12.8,16.4,.2,1.05,null);steel(J,C,15.8,J.sK-.3,.66);J.back(12.4,14,0,.34,null,{m:{pid:3}})}},
"Rafale":{pal:{a:"#838D93",b:"#8E989E",w:"#838D93",c:"#788389"},rc:"#747E84",tr:{glare:0,strips:[[2.9,3.6,.42]],cc:"#6C7673"},at:{mis:[["ir",5.32,11.5,"tip"],["rad",3.4,10.2,"pyl"],["rad",.8,9.8,"belly"],["ir",4.4,11,"pyl"]],pyl:[[2.3,9.3],[3.3,10],[4.3,10.7]],rails:[[5.32,11.4]],body:[[.75,8.6],[.75,12]],gun:[5.3,.1,1.1]},skin(J,C){gun(J,4.9,.12,1,.9,.1);J.side(6.6,8.4,-.35,.2,null);J.side(8.6,10.8,-.35,.2,null,{m:{pid:2}});J.louver("back",9.8,10.6,.55,.95,4);J.back(7.2,9.2,.35,.95,null,{m:{pid:3}});steel(J,C,12.5,J.sK-.1,.52);J.belly(9,12.6,.25,1.1,null)}},
"Typhoon":{pal:{a:"#9AA4A9",b:"#A3ADB1",w:"#9AA4A9",c:"#8D989D"},rc:"#7E898E",tr:{strips:[[2.4,3.1,.3]],cc:"#7A857E"},at:{mis:[["ir",4.6,12,"pyl"],["rad",.9,7.6,"belly"],["rad",.9,11.2,"belly"],["rad",3.1,10.6,"pyl"]],pyl:[[2.1,9.6],[3.1,10.4],[4.1,11.2]],rails:[[4.55,11.5]],body:[[.8,7.2],[.8,10.6]],gun:[6.2,-.05,1.1]},skin(J,C){gun(J,5.7,.05,1,1,.11);J.back(6.5,8.4,0,.46,null,{m:{pid:3}});J.side(7.2,9,-.45,.35,null);J.side(9.2,11.4,-.45,.35,null,{m:{pid:2}});J.wingP(0,.07,1.4,5.2,{[C.w]:dark(C.w,.2)});J.louver("back",9.4,10.2,.45,.85,4);steel(J,C,13.1,J.sK-.15,.56);J.belly(8.4,12.6,.15,.9,null)}},
"Viggen":{pal:{a:"#6B7862",b:"#A1AAAD",w:"#6B7862",c:"#6B7862",e:"#525C54"},rc:"#4A524C",tr:{glare:0,strips:0,hot:0,cap:0},at:{mis:[["ir",4.1,13.4,"pyl"],["rad",2.5,11.9,"pyl",-.72],["rad",.95,8,"belly"]],pyl:[[2.5,11.6],[4.1,13.2]],rails:[[4.1,13.2]],body:[[1,8.2],[0,8.6]],gun:[6.6,-.85,.2]},skin(J,C){splint(J,C,["#4D564E","#68755C","#868F70","#948A71","#68755C","#4D564E"],11,77);split(J,C,-.42,.0);J.side(6.2,8,-.3,.5,null);J.side(8.9,11,-.3,.5,null,{m:{pid:2}});J.side(11.9,14.2,-.3,.6,null);J.louver("side",13.2,13.9,.7,1,4);pylons(J,C,[[2.5,11.9,.38,2.2]])}},
"Su-57":{pal:{a:"#6F7B84",b:"#A3B1B9",w:"#6F7B84",c:"#66727B"},tr:{glare:0,ay:-.1},at:{bay:[7.9,12.4],pyl:[[4,12.6],[5.4,13.8]],gun:[5.6,.2,1]},skin(J,C){const W=J.W,n=(s,z)=>.45*Math.sin(s*1.5+.6)+.4*Math.sin(Math.abs(z)*2+s),c="#A6B4BC";J.mark([(s,y,z)=>1+n(s,z)-LO(s-W.le(Math.abs(z)),(W.hs-Math.abs(z))*1.1)],{only:[C.w,C.c],ok:(x,y)=>y>.2,to:c,sub:.6});J.mark([(s,y,z)=>Math.abs(z)-1.75-.35*n(s,z),(s,y,z)=>11.2-s],{only:[C.a],ok:(x,y)=>y>.3,to:c,sub:.5});J.mark([(s,y,z)=>y-1.45-.2*Math.sin(s*3)],{only:[C.f],to:c,sub:.5});gun(J,5.3,.22,1,1,.1);for(const a of[5.2,9,12.4])joint(J,C,a,1.2,pale(C.a,.18));J.louver("back",11,11.9,.9,1.5,4);J.belly(7.9,12.4,0,.55,null);steel(J,C,16.1,J.sK-.3,.84)}},
"Su-57M":{pal:{a:"#5D6973",b:"#8E9DA7",w:"#5D6973",c:"#55616B"},tr:{glare:0,ay:-.1},at:{bay:[7.9,12.4],pyl:[[4,12.6],[5.4,13.8]],gun:[5.6,.2,1]},skin(J,C){splint(J,C,["#5D6973","#5D6973","#73808A","#8797A1","#5D6973","#66737D"],9,41);gun(J,5.3,.22,1,1,.1);for(const a of[5.2,9,12.4])joint(J,C,a,1.2,pale(C.a,.2));J.belly(7.9,12.4,0,.55,null)}},
"F-35 Lightning II":{pal:{a:"#828C93",b:"#77818A",w:"#828C93",c:"#7A848C"},tr:{ay:-.1},at:{boom:7.9,bay:[6.7,10.6],pyl:[[3.2,10.5],[4.3,11.1]],gun:[6.2,.8,-1]},skin(J,C){const c=pale(C.a,.2);for(const[a,z]of[[1.9,.5],[5.5,.9],[7.6,1.9],[9.6,2],[11.6,1.9]])joint(J,C,a,z,c,.06,.2);J.back(5.6,11.4,.16,.2,c,{m:{pid:0}});J.sideP([[6.6,-.6],[6.9,.0],[10.2,.0],[10.5,-.6]],null);J.belly(6.7,10.6,.12,1.1,null);J.back(6.2,7,.5,.95,null);J.louver("back",10.9,11.6,.45,.9,4);gun(J,6,.72,-1,.9,.1);J.wingP(.0,.1,2.5,J.W.hs-.1,c,{m:{pid:0}})}},
"F-35 NGAP":{pal:{a:"#7E868A",b:"#6F777C",w:"#7E868A",c:"#757D82"},tr:{ay:-.1},at:{boom:7.9,bay:[6.7,10.6],pyl:[[3.2,10.5],[4.3,11.1]]},skin(J,C){const q=[];for(let i=0;i<10;i++)q.push((s,y,z)=>s-2.6-i*1.15-.18*Math.abs(z));for(let i=0;i<5;i++)q.push((s,y,z)=>Math.abs(z)-.45-i*1.05);const k=["#7E868A","#8C9396","#767E83","#858C90","#7E868A","#94999A"];J.splinter(q,{[C.a]:k,[C.w]:k,[C.f]:k,[C.c]:k})}},
"Su-75 Checkmate":{pal:{a:"#A7B0AE",b:"#B2BAB9",w:"#A7B0AE",c:"#9BA5A4"},tr:{glare:0},at:{bay:[6.4,10],pyl:[[3.1,11.2],[4.4,11.9]]},skin(J,C){duo(J,C,[["#8A9693",5,1.25,1.15],["#BDC2B9",12,1.2,1.35],["#98A3A3",21,1.5,1.2]]);joint(J,C,1.5,.5,dark(C.a,.2),.04,.16);J.side(4.9,6.6,-.9,-.35,null);J.side(7,9.6,-.8,-.2,null,{m:{pid:2}});J.belly(6.4,10,0,.7,null);steel(J,C,14.6,J.sK-.3,.85);J.louver("back",10.4,11.2,.4,.8,4)}}};
for(const k in SKIN)if(PL[k]){const q=SKIN[k];Object.assign(PL[k],q,{gray:0,pal:{...PL[k].pal,...q.pal}})}
JETS.push({on:P=>!!PL[P.name]||!!NEXT[P.name],build:(P,E,e,C)=>made(P,E,e,C,PL[P.name]||NEXT[P.name](P))});
JETS.push({on:(P,E)=>P.yr>=1973&&!isP(E)&&!PL[P.name]&&!NEXT[P.name],build:(P,E,e,C)=>made(P,E,e,C,P.plan>=5&&P.plan!==8&&P.plan!==10?ownStealth(P,E):own(P,E))});
}
