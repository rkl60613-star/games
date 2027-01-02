// X Lab aircraft: twelve one-off prototypes, and four museum pieces (plain closed casings on cradles).
// Each plane is written in real meters, measured off three-view drawings or the published concept art of the real one it is based on:
// s = meters back from the nose, y = height above the ground, z = meters out from the middle.
//   spy U-2 (15.1 m long, 24.4 m span) · mach3 SR-71 (32.7, 16.9) · fsw X-29 (14.7, 8.3) · stealthx F-117 (20.1, 13.2) · comanche RAH-66 (13.2, rotor 12.2)
//   bwbx X-48B (4.2, 6.2: the real one is a model) · hyper SR-72 concept art (33.5) · d8x D8 (35.5, 36) · boxx Lockheed's box wing (33, 33)
//   blackwing, twinx and advx are our own, in the manner of their time
G3.add("xair",({Kit,Air,FTR,Mesh,I})=>{
const {lerp,cl,curve,foil,af,rev}=Kit,{K,two,rod,mix,merge,TAU}=Air,RAD=Math.PI/180,sg=Math.sign,pw=(v,e)=>sg(v)*Math.abs(v)**e,uniq=a=>{a.sort((p,q)=>p-q);return a.filter((v,i)=>!i||v-a[i-1]>1e-4)},capd=FTR.t.capd,side=g=>g>0?"Right":"Left",RL=g=>g>0?"R":"L";
const pal=c=>({c:mix(c.w,"#22282D",.2),d:mix(c.a,"#22282D",.3),e:mix(c.b,"#22282D",.25),s:mix(c.a,"#22282D",.35),...c});
// ---------- shape helpers, the same ones the bombers use ----------
function form(Q,z=0,up=0){const f={},set=(k,g)=>{f[k]=curve(Q.map(q=>[q[0],g(q)]))};set("w",q=>q[1]);set("t",q=>q[2]+up);set("b",q=>q[3]+up);set("n",q=>q[4]||2);set("m",q=>(q[5]===undefined?(q[2]+q[3])/2:q[5])+up);set("nb",q=>q[6]||q[4]||2);
 const at=s=>({w:f.w(s),t:f.t(s),b:f.b(s),n:f.n(s),m:f.m(s),nb:f.nb(s)}),o={at,z,s0:Q[0][0],s1:Q[Q.length-1][0],top:f.t,bot:f.b,w:f.w,mid:f.m};
 o.half=(s,y)=>{const q=at(s),u=y>q.m,k=cl(Math.abs(y-q.m)/Math.max(1e-6,u?q.t-q.m:q.m-q.b),0,1),n=u?q.n:q.nb;return q.w*Math.pow(1-Math.pow(k,n),1/n)};
 o.roof=(s,x)=>{const q=at(s);return q.m+(q.t-q.m)*Math.pow(1-Math.pow(cl(Math.abs(x-z)/q.w,0,1),q.n),1/q.n)};o.floor=(s,x)=>{const q=at(s);return q.m-(q.m-q.b)*Math.pow(1-Math.pow(cl(Math.abs(x-z)/q.w,0,1),q.nb),1/q.nb)};
 // the skin at a turn of t degrees from straight up, + to the right, d meters off the surface
 o.on=(s,t,d=0)=>{const q=at(s),S=Math.sin(t*RAD),C=Math.cos(t*RAD),e=2/(C>0?q.n:q.nb);return[q.m+pw(C,e)*((C>0?q.t-q.m:q.m-q.b)+d),z+pw(S,e)*(q.w+d)]};return o}
function hull(m,X,F,o,C,lite){const s0=o.s0===undefined?F.s0:o.s0,s1=o.s1===undefined?F.s1:o.s1,len=s1-s0,fw=o.fw||.06,n=o.ns||cl(Math.round(len/(o.step||(lite?1.6:.55))),lite?2:4,lite?14:90),st=[],tt=[],N=o.N||(lite?8:16),G=(o.glz||[]).filter(g=>g.s[1]>s0&&g.s[0]<s1),id=o.id||I(),gi=I(),fc=o.fc||C.d;
 for(let i=0;i<=n;i++)st.push(lerp(s0,s1,i/n));if(o.nose)for(const k of lite?[.03,.14,.4]:[.008,.03,.07,.13,.22,.35,.52,.75])st.push(s0+k*o.nose);if(o.tail)for(const k of lite?[.05,.3]:[.01,.05,.13,.27,.5])st.push(s1-k*o.tail);for(let i=0;i<=N;i++)tt.push(180*i/N);
 for(const g of G){const w=g.fw||fw;g.fd=w/Math.max(.25,F.at(cl((g.s[0]+g.s[1])/2,F.s0,F.s1)).w)/RAD/2;g.R=lite||g.c?[]:[...(g.edge===0?[]:g.s),...(g.r||[])];g.B=lite||g.c?[]:[...(g.edge===0?[]:g.t.filter(v=>v>0&&v<180)),...(g.b||[])];for(const v of g.s)st.push(cl(v-(g.R.includes(v)?w/2:0),s0,s1),cl(v+(g.R.includes(v)?w/2:0),s0,s1));for(const v of g.t)tt.push(cl(v,0,180));for(const r of g.R)st.push(cl(r-w/2,s0,s1),cl(r+w/2,s0,s1));for(const b of g.B)tt.push(cl(b-g.fd,0,180),cl(b+g.fd,0,180))}
 if(o.split)tt.push(o.split);const pl=lite?[]:(o.lines||[]).filter(v=>v>s0+.05&&v<s1-.05);for(const v of pl)st.push(v-.02,v+.02);
 const A=uniq(st),U=uniq(tt),V=[...U.slice(1).reverse().map(v=>-v),...U],sh=o.shear;
 const col=(s,t)=>{t=Math.abs(t);for(let i=G.length-1;i>=0;i--){const g=G[i],w=(g.fw||fw)/2;if(s<g.s[0]-(g.R.length?w:0)||s>g.s[1]+(g.R.length?w:0)||t<g.t[0]-(g.B.length?g.fd:0)||t>g.t[1]+(g.B.length?g.fd:0))continue;if(g.c)return[g.c,id];if(g.R.some(r=>Math.abs(s-r)<w)||g.B.some(b=>Math.abs(t-b)<g.fd))return[g.fc||fc,gi];const a=g.R.filter(r=>r<s).length,b=g.B.filter(r=>r<t).length;return[t<80&&(a+b*2)%5===2&&!lite?"#4C6070":K.glass,gi]}
  if(pl.some(v=>Math.abs(s-v)<.02))return[mix(typeof o.c==="function"?o.c(s,t):o.c||(o.split&&t>o.split?C.b:C.a),"#3B434A",.16),id];return[typeof o.c==="function"?o.c(s,t):o.c||(o.split&&t>o.split?C.b:C.a),id]};
 const row=s=>V.map(t=>{const[y,z]=F.on(s,t);let x=X(s);if(sh){const k=sh(s);x-=k[0]*(y-F.mid(s))+k[1]*(z-F.z)}return[x,y,z]}),R=A.map(row);m.grid(R,i=>[X(A[i])+(o.nose&&i===0?.3:0)-(o.tail&&i===A.length-1?.3:0),F.mid(A[i]),F.z],(i,j)=>col((A[i]+A[i+1])/2,(V[j]+V[j+1])/2),id);
 const end=(r,d,c,inset)=>{const i2=I(),q=[0,1,2].map(k=>r.reduce((a,p)=>a+p[k],0)/r.length);if(inset){const p2=r.map(p=>[p[0]-d*inset[1],lerp(p[1],q[1],inset[0]),lerp(p[2],q[2],inset[0])]),p1=r.map(p=>[p[0],lerp(p[1],q[1],inset[0]),lerp(p[2],q[2],inset[0])]);for(let j=0;j<r.length-1;j++){m.quad(r[j],r[j+1],p1[j+1],p1[j],o.lip||K.lip,i2,[d,0,0]);m.quad(p1[j],p1[j+1],p2[j+1],p2[j],"#4A535B",i2+1>229?1:i2+1)}for(let j=0;j<r.length-1;j++)m.tri([q[0]-d*inset[1],q[1],q[2]],p2[j],p2[j+1],c,i2+2>229?2:i2+2,[d,0,0]);I();I()}else for(let j=0;j<r.length-1;j++)m.tri(q,r[j],r[j+1],c,o.capid||i2,[d,0,0])};
 if(o.cap0)end(R[0],1,o.cap0===1?K.black:o.cap0,o.in0);else if(o.nose&&F.w(s0)>.03){const g0=G.some(g=>!g.c&&s0+.01>=g.s[0]&&g.t[1]>=170),k=g0?[K.glass,gi]:col(s0+.01,60),q=[0,1,2].map(i=>R[0].reduce((a,p)=>a+p[i],0)/R[0].length);for(let j=0;j<R[0].length-1;j++)m.tri(q,R[0][j],R[0][j+1],k[0],k[1],[1,0,0])}if(o.cap1!==0&&F.w(s1)>.03)end(R[R.length-1],-1,o.cap1||C.d,o.in1);return id}
function onskin(m,F,X,s0,s1,t0,t1,c,d=.045,id=I(),both=1){const n=Math.max(1,Math.ceil((s1-s0)/1.1)),k=Math.max(1,Math.ceil(Math.abs(t1-t0)/12));for(const g of both?[1,-1]:[1]){const R=[];for(let i=0;i<=n;i++){const r=[];for(let j=0;j<=k;j++){const s=lerp(s0,s1,i/n),[y,z]=F.on(s,g*lerp(t0,t1,j/k),d);r.push([X(s),y,z])}R.push(r)}m.grid(R,i=>[X(lerp(s0,s1,i/n)),F.mid(lerp(s0,s1,i/n)),F.z],()=>c,id)}return id}
function lift(m,X,Q,o,C,lite){const up=o.up||0,id=o.id||I(),i2=I(),i3=I(),S=[],n=o.n||(lite?2:5);for(let i=0;i<Q.length-1;i++)for(let k=0;k<n;k++){const t=k/n,q=Q[i].map((v,j)=>lerp(v,Q[i+1][j],t));S.push(q)}S.push(Q[Q.length-1]);const T=S.map(q=>({le:q[1],te:q[2],t:q[4],a:q[0]}));if(o.tip!==0){const e=T[T.length-1];T.push({...e,t:0});if(Q[0][0]!==0)T.unshift({...T[0],t:0})}const yf=curve(Q.map(q=>[q[0],q[3]+up])),g=o.g||1,el=lite?[]:o.el||[];
 Kit.foil(m,T,(s,h,z)=>[X(s),yf(z)+h,g*z],(f,z,u)=>{const a=Math.abs(z);for(const e of el)if(f>e[0]&&a>e[1]&&a<e[2])return[C.c,e[3]?i3:i2];return[u?C.w:C.w2,id]},id,o.ub||1.15,lite?7:16);
 if(o.rib)for(const e of[S[0],S[S.length-1]]){const id2=I(),pt=(f,u)=>{const a=.94*Kit.af(f)*e[4]*(u?o.ub||1.15:-(2-(o.ub||1.15)));return[X(lerp(e[1],e[2],f)),yf(e[0])+a,g*e[0]*.997]};for(let i=0;i<12;i++){const a=(i/12)**1.6,b=((i+1)/12)**1.6;m.quad(pt(a,1),pt(b,1),pt(b,0),pt(a,0),mix(C.w2,"#3B434A",.3),id2,[0,0,e[0]])}}
 const it=(z,k)=>{z=Math.abs(z);const q=Q.filter(q=>q[0]>=0);if(z<=q[0][0])return q[0][k];for(let i=1;i<q.length;i++)if(z<=q[i][0])return lerp(q[i-1][k],q[i][k],(z-q[i-1][0])/(q[i][0]-q[i-1][0]));return q[q.length-1][k]};
 return{le:z=>it(z,1),te:z=>it(z,2),t:z=>it(z,4),y:z=>yf(Math.abs(z)),top:(s,z)=>{const a=it(z,1),b=it(z,2);return yf(Math.abs(z))+Kit.af(cl((s-a)/(b-a),0,1))*it(z,4)*(o.ub||1.15)},bot:(s,z)=>{const a=it(z,1),b=it(z,2);return yf(Math.abs(z))-Kit.af(cl((s-a)/(b-a),0,1))*it(z,4)*(2-(o.ub||1.15))}}}
const onlift=(m,X,W,P,c,d=.03,id=I(),k=4)=>{const f=d>0?W.top:W.bot,q=(u,v)=>{const s=lerp(lerp(P[0][0],P[1][0],u),lerp(P[3][0],P[2][0],u),v),z=lerp(lerp(P[0][1],P[1][1],u),lerp(P[3][1],P[2][1],u),v);return[X(s),f(s,z)+d,z]};for(let i=0;i<k;i++)for(let j=0;j<k;j++)m.quad(q(i/k,j/k),q((i+1)/k,j/k),q((i+1)/k,(j+1)/k),q(i/k,(j+1)/k),c,id,[0,d>0?1:-1,0])};
const fin=(le,te,tf=.1,n=9)=>{const a=curve(le),b=curve(te),y0=Math.max(le[0][0],te[0][0]),y1=Math.min(le[le.length-1][0],te[te.length-1][0]),o=[];for(let i=0;i<=n;i++){const y=lerp(y0,y1,1-Math.pow(1-i/n,1.35));o.push([y,a(y),b(y),tf])}return o};
function finny(m,X,Q,o,C,lite){const P1=lite?[0,.12,.45,1]:[0,.03,.1,.22,.4,.65,1],P2=lite?[1]:[.35,1],h=o.h,hs=y=>lerp(h[0][1],h[1][1],cl((y-h[0][0])/(h[1][0]-h[0][0]),-.3,1.3)),ln=(o.lean||0)*RAD,y0=Q[0][0],id=o.id||I(),i2=I(),q=Q.slice(),e=q[q.length-1];q.push([e[0],e[1],e[2],0]);q.unshift([q[0][0],q[0][1],q[0][2],0]);
 const R=q.map(([y,le,te,tf])=>{const c=te-le,t=c*tf,k=h?cl(hs(y),le+c*.05,te-c*.03):le+c*.62,S=[...P1.map(f=>lerp(le,k,f)),...P2.map(f=>lerp(k,te,f))],T=S.map(s=>Kit.af(cl((s-le)/Math.max(1e-6,c),0,1))*t),pt=(s,n)=>[X(s),o.up+y0+(y-y0)*Math.cos(ln)+(o.g||1)*0-n*Math.sin(ln)*(o.g||1),(o.x||0)+(o.g||1)*(y-y0)*Math.sin(ln)+n*Math.cos(ln)];return[...S.map((s,i)=>pt(s,T[i])).reverse(),...S.slice(1).map((s,i)=>pt(s,-T[i+1]))]}),n=P2.length,J=R[0].length-1;
 m.grid(R,i=>{const[y,le,te]=q[i],s=le+(te-le)*.42;return[X(s),o.up+y0+(y-y0)*Math.cos(ln),(o.x||0)+(o.g||1)*(y-y0)*Math.sin(ln)]},(i,j)=>{const y=(q[i][0]+q[i+1][0])/2,b=j<n||j>=J-n;return b&&o.r&&y>o.r[0]&&y<o.r[1]&&!lite?[mix(o.c,"#3B434A",.14),i2]:[o.c,id]},id)}
// ---------- rotor blades and hubs, the same ones the helicopters use ----------
const RB="#353C42",RB2="#434B52",TIP="#8E8768",HUB="#7C868E",HUBD="#596269";
const place=(ax,sd)=>(r,a,v,h)=>{const c=Math.cos(a),s=Math.sin(a),p=r*c-v*s,q=r*s+v*c;return ax==="y"?[p,h,q]:ax==="z"?[p,q,h*sd]:[h,q,p]};
const TIPS={sq:[t=>1,t=>0],round:[t=>t>.94?Math.sqrt(Math.max(.02,1-((t-.94)/.06)**2)):1,t=>0],old:[t=>(t<.22?lerp(.75,1.18,t/.22):lerp(1.18,.52,(t-.22)/.78))*(t>.95?Math.sqrt(Math.max(.05,1-((t-.95)/.05)**2)):1),t=>0],
 sw:[t=>t>.93?lerp(1,.8,(t-.93)/.07):1,t=>t>.93?(t-.93)/.07*.55:0],para:[t=>t>.9?lerp(1,.42,((t-.9)/.1)**1.5):1,t=>t>.9?((t-.9)/.1)**1.7*.42:0],berp:[t=>t>.84&&t<.97?1.38:t>=.97?lerp(1.38,.5,(t-.97)/.03):1,t=>t>.84?(t-.84)*1.9:0],prop:[t=>lerp(1.5,.92,Math.min(1,t/.75)),t=>t>.9?(t-.9)*2:0]};
function rotor(M,o){const{R,n}=o,ax=o.ax||"y",lite=o.lite,q=place(ax,o.side||1),dir=o.dir||1,c=o.c,cut=(o.cut||.13)*R,T=lite?[0,.05,.3,.6,.9,.95,1]:[0,.04,.08,.16,.28,.42,.56,.7,.84,.9,.93,.95,.97,1],[wf,of]=TIPS[o.tip||"sq"],u=o.u||R*.022,A=o.as||Array.from({length:n},(_,i)=>(o.ph||0)+i/n*TAU),th=o.th||.2,tw=o.tw||[9,2],cone=o.cone||0;
 for(const a of A){const id=I(),P=T.map(t=>{const r=lerp(cut,R,t),w=c*wf(t)*(t<.03?.4:t<.06?.75:1),b=of(t)*c,p=lerp(tw[0],tw[1],t)*RAD,h=-(o.droop||0)*R*t*t+cone*(r-cut);const g=(f,y)=>{const v=(f*w+b-.25*w)*1;return q(r,a,v*dir,h-v*Math.tan(p)+y)};return{t,le:g(0,0),te:g(1,0),u:g(.3,th*w*.55),d:g(.3,-th*w*.45)}});
  for(let i=0;i<T.length-1;i++){const p=P[i],s=P[i+1],k=o.tipc!==0&&T[i]>=(o.tb||.95)?o.tipc||TIP:i%2&&T[i]<.9&&0?RB2:o.col||RB,N=q(0,0,0,1),D=N.map(v=>-v);if(lite){const d=R*.009,z=(a,b)=>a.map((v,j)=>v+N[j]*b);M.quad(p.le,s.le,s.te,p.te,k,id,N);if(!o.thin)M.quad(z(p.u,-d),z(s.u,-d),z(s.u,d),z(p.u,d),k,id,p.le.map((v,j)=>v-p.te[j]));continue}M.quad(p.le,s.le,s.u,p.u,k,id,N);M.quad(p.u,s.u,s.te,p.te,k,id,N);M.quad(p.le,s.le,s.d,p.d,k,id,D);M.quad(p.d,s.d,s.te,p.te,k,id,D)}
  const e=P[T.length-1];if(!lite){M.quad(e.le,e.u,e.te,e.d,o.tipc||TIP,id,q(1,a,0,0));const f=P[0];M.quad(f.le,f.u,f.te,f.d,HUBD,id,q(-1,a,0,0))}}
 const axis=q(0,0,0,1),O=[0,0,0],at=h=>q(0,0,0,h),H=o.H||u*4;
 const dr=(h0,h1,r,k=HUB,r1=r,N=lite?8:14)=>{const id=I();M.tube(at(h0),at(h1),r,k,id,N,r1);capd(M,at(h1),axis,r1,k,id,N);capd(M,at(h0),axis.map(v=>-v),r,k,id,N)};
 const hub=o.hub||"art";
 if(hub==="teeter"){for(const a of A)rod(M,q(0,a,0,0),q(cut*1.05,a,0,0),u*.55,HUB,I(),lite?5:8);dr(-u*.7,u*.9,u*.95);dr(u*.9,u*1.6,u*.5);if(!lite)for(const a of A){rod(M,q(cut*.25,a,u*.9*dir,-u*.2),q(cut*.9,a,u*.9*dir,0),u*.16,HUBD,I(),5);rod(M,q(cut*.32,a,u*.9*dir,-u*.2),q(u*1.1,a,u*.9*dir,-H*.72),u*.14,HUBD,I(),5)}
  if(o.bar){const b=o.bar,h=o.bh===undefined?u*1.5:o.bh,a=A[0]+Math.PI/2;two(g=>{rod(M,q(0,a,0,h),q(g*b,a,0,h),u*.16,HUBD,I(),5);rod(M,q(g*b*.9,a,0,h),q(g*b*1.02,a,0,h),u*.48,HUB,I(),lite?5:8);if(!lite)rod(M,q(g*b*.34,a,0,h),q(g*u*1.4,a+.5,0,-H*.6),u*.12,HUBD,I(),4)})}}
 else if(hub==="rigid"){const r=o.dome||u*4.6,id=I(),N=lite?10:22,pr=[[-u*1.3,r*.35],[-u*.7,r*.86],[0,r],[u*.55,r*.84],[u*1.15,r*.45],[u*1.35,.01]].map(([h,k])=>Array.from({length:N+1},(_,j)=>q(k,j/N*TAU,0,h)));M.grid(pr,i=>at([-u*1.3,-u*.7,0,u*.55,u*1.15,u*1.35][i]*.3),()=>o.dc||HUB,id);for(const a of A){rod(M,q(r*.8,a,0,0),q(cut*1.08,a,0,0),u*.75,HUB,I(),lite?5:8,u*.5)}}
 else{dr(-u*1.1,u*1.1,u*1.35);dr(u*1.1,u*1.7,u*.7,HUBD);for(const a of A){rod(M,q(u*.9,a,0,0),q(cut*1.06,a,0,0),u*.5,HUB,I(),lite?5:8,u*.36);if(!lite){const c0=q(cut*.45,a,0,0),id=I();M.tube(q(cut*.36,a,0,0),q(cut*.5,a,0,0),u*.82,HUBD,id,6);capd(M,q(cut*.5,a,0,0),q(1,a,0,0),u*.82,HUBD,id,6);rod(M,q(u*1.3,a,-u*1.05*dir,u*.1),q(cut*.72,a,-u*.75*dir,0),u*.24,K.steel,I(),6);rod(M,q(cut*.62,a,u*1.0*dir,-u*.1),q(u*1.9,a+.12*dir,0,-H*.62),u*.15,HUBD,I(),5)}}
  if(hub==="dome"){const r=o.dome||u*3.4,N=lite?10:20,hs=[u*1.25,u*1.7,u*2.25,u*2.6],rs=[r,r*.93,r*.55,.01],id=I();M.grid(hs.map((h,i)=>Array.from({length:N+1},(_,j)=>q(rs[i],j/N*TAU,0,h))),i=>at(hs[i]-r*.4),()=>o.dc||HUB,id);capd(M,at(u*1.25),axis.map(v=>-v),r,HUBD,I(),N)}}
 if(ax==="y"){dr(-H,-u*.6,u*(o.mr||.62),K.steel);if(!lite&&hub!=="rigid"){dr(-H*.7,-H*.6,u*2,HUBD);dr(-H*.6,-H*.55,u*1.5,HUB)}}}
// ---------- airliner noses, bodies, wings and tips, the same ones the jetliners use ----------
const lin=a=>x=>{if(x<=a[0][0])return a[0][1];for(let i=1;i<a.length;i++)if(x<=a[i][0]){const[p,u]=a[i-1],[q,v]=a[i];return u+(v-u)*(x-p)/Math.max(1e-6,q-p)}return a[a.length-1][1]};
const tan=d=>Math.tan(d*RAD);

const NOSE={
 d8:{t:[[0,.5],[.06,.6],[.2,.675],[.36,.76],[.6,.885],[.95,.97],[1.5,1]],b:[[0,.48],[.08,.33],[.3,.19],[.7,.07],[1.3,0]],w:[[0,0],[.08,.4],[.3,.7],[.62,.9],[1.1,1]],mask:1,f:[[[.02,.69],[.02,.8],[.3,.795],[.33,.675]],[[.37,.67],[.34,.79],[.56,.77],[.64,.64]]],sd:[[[.36,.635],[.48,.76],[.6,.75],[.62,.65]]]},
 b787:{t:[[0,.39],[.084,.52],[.29,.625],[.5,.752],[.77,.895],[1.14,.975],[1.6,1]],b:[[0,.37],[.084,.21],[.42,.07],[.77,0]],w:[[0,0],[.11,.36],[.42,.7],[.77,.9],[1.4,1]],f:[[[.02,.625],[.02,.745],[.33,.738],[.36,.6]]],sd:[[[.4,.585],[.5,.725],[.63,.7],[.66,.6]]]},
 a350:{t:[[0,.4],[.06,.53],[.2,.63],[.38,.765],[.62,.895],[.95,.98],[1.4,1]],b:[[0,.38],[.08,.22],[.3,.09],[.62,.025],[.95,0]],w:[[0,0],[.08,.44],[.3,.74],[.6,.92],[1,1]],mask:1,f:[[[.02,.645],[.02,.76],[.3,.755],[.33,.625]],[[.37,.62],[.34,.752],[.58,.735],[.68,.59]]],sd:[[[.42,.585],[.55,.725],[.64,.715],[.66,.6]]]},
 a220:{t:[[0,.36],[.07,.48],[.28,.585],[.42,.66],[.62,.83],[1,.97],[1.45,1]],b:[[0,.34],[.08,.2],[.36,.06],[.9,0]],w:[[0,0],[.09,.4],[.35,.71],[.7,.91],[1.2,1]],f:[[[.02,.65],[.02,.79],[.36,.775],[.44,.62]]],sd:[[[.51,.61],[.67,.755],[.8,.735],[.82,.63]]]}};
const tipd=a=>[a[0],[a[1][0]*.06,a[0][1]+(a[1][1]-a[0][1])*.27],[a[1][0]*.3,a[0][1]+(a[1][1]-a[0][1])*.58],...a.slice(1)];

const BS=[[.15,.02],[.31,.1],[.59,.42],[.81,.74],[1,1]],WS=[[.1,.985],[.26,.86],[.46,.655],[.72,.39],[.9,.2]];
function shape(S,z0=0){const H=S.h,W=S.w/2,g=S.g,n=NOSE[S.nose],q=H*(S.nk||1),e=S.L+(S.end||0),T=S.T,R=S.hump?.861*H:H,C=(a,k)=>tipd(a).map(([s,v])=>[s*q,k(v)]),t=C(n.t,v=>g+v*H),b=C(n.b,v=>g+v*H),w=C(n.w,v=>Math.max(.012,v*W));
 if(S.hump){const h=S.hump[1],f=L=>L*S.L/70.66;t.push([h,g+H],[h+f(2),g+.976*H],[h+f(4.4),g+.925*H],[h+f(7.4),g+.873*H],[h+f(10.4),g+R])}
 const put=(a,s,v)=>{if(s>a[a.length-1][0]+.05)a.push([s,v])};put(t,e-T.t,g+R);put(t,e-T.t*.5,g+lerp(R,T.yt,.22));put(t,e,g+T.yt);put(b,e-T.b,g);for(const[u,v]of T.bs||BS)put(b,e-T.b+u*T.b,g+v*T.yb);put(w,e-T.w,W);for(const[u,v]of T.ws||WS)put(w,e-T.w+u*T.w,W*Math.max(v,lerp(1,T.e,u)));put(w,e,W*T.e);
 const ft=curve(t),fb=curve(b),fw=curve(w),m0=S.m||.5,nn=S.n||2;
 const at=s=>{const a=ft(s),c=fb(s),k=s<q?lerp(.5,m0,cl(s/q,0,1)):lerp(m0,.5,cl((s-e+T.b)/T.b,0,1));return{w:fw(s),t:a,b:c,m:lerp(c,a,k),n:nn}};
 const half=(s,y)=>{const p=at(s),h=y>p.m?p.t-p.m:p.m-p.b,k=cl(Math.abs(y-p.m)/Math.max(.001,h),0,1);return p.w*Math.pow(Math.max(0,1-Math.pow(k,nn)),1/nn)},rf=(s,z,u)=>{const p=at(s),k=Math.pow(Math.max(0,1-Math.pow(cl(Math.abs(z)/p.w,0,1),nn)),1/nn);return u>0?p.m+(p.t-p.m)*k:p.m-(p.m-p.b)*k};
 return{at,half,roof:(s,z)=>rf(s,z,1),floor:(s,z)=>rf(s,z,-1),top:ft,bot:fb,w:fw,mid:s=>at(s).m,z:z0,e,q,g,H,W,S}}
function jhull(F,X,C,get,cuts,lite,ids){const{e,q,g,H}=F,S=new Set(cuts);for(const k of[0,.004,.014,.032,.06,.1,.15,.21,.28,.36,.45,.55,.66,.79,.94,1.12,1.35,1.6,1.9])if(!lite||[0,.014,.06,.15,.28,.45,.66,.94,1.35,1.9].includes(k))S.add(k*q);const st=lite?F.S.L/22:Math.max(.55,F.S.L/80);for(let s=2.1*q;s<e-.3;s+=st)S.add(s);S.add(e);
 const A=[...S].sort((a,b)=>a-b).filter((s,i,a)=>s<=e&&(!i||s-a[i-1]>1e-4)),NL=lite?8:16,N=lite?20:42,nn=F.S.n||2,pw=(c)=>Math.sign(c)*Math.pow(Math.abs(c),2/nn),hi=g+(F.S.up&&!F.S.hump?.2:.27)*H,ln=s=>hi+.95*Math.max(0,F.bot(s)-g)*(s>e/2?1:0);
 const R=A.map(s=>{const p=F.at(s),d=ln(s)-p.m,a0=Math.asin(cl(d<0?d/Math.max(.001,p.m-p.b):d/Math.max(.001,p.t-p.m),-1,.9)),r=[];for(let j=0;j<=N;j++){const a=j<=NL?lerp(Math.PI-a0,TAU+a0,j/NL):lerp(TAU+a0,3*Math.PI-a0,(j-NL)/(N-NL)),c=Math.cos(a),k=Math.sin(a);r.push([X(s),p.m+(k>0?p.t-p.m:p.m-p.b)*pw(k),F.z+p.w*pw(c)])}return r});
 const sb=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],V=R.map((r,i)=>r.map((p,j)=>{const a=sb(R[Math.min(R.length-1,i+1)][j],R[Math.max(0,i-1)][j]),j0=j?j-1:N-1,j1=j<N?j+1:1,b=sb(r[j1],r[j0]);let n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];const l=Math.hypot(...n),m=F.at(A[i]).m;if(l<1e-8)return[i<3?1:0,p[1]-m,p[2]-F.z];n=n.map(v=>v/l);const d=n[1]*(p[1]-m)+n[2]*(p[2]-F.z);return d<0?n.map(v=>-v):n}));
 V[0]=V[0].map(()=>[1,0,0]);{const p=F.at(A[0]);R[0]=R[0].map(()=>[X(A[0]),p.m,F.z])}const ca=Kit.hex(C.a),cb=Kit.hex(C.b);for(let i=0;i<R.length-1;i++){const m=get((A[i]+A[i+1])/2);for(let j=0;j<N;j++){const k=j<NL;for(const[a,b]of[[i,j],[i+1,j],[i+1,j+1],[i,j],[i+1,j+1],[i,j+1]])m.v(R[a][b],V[a][b],k?cb:ca,k?ids[1]:ids[0])}}
 const r=R[R.length-1],p=F.at(e),m=get(e-.01);for(let j=0;j<N;j++)m.tri([X(e)-.02,(p.t+p.b)/2,F.z],r[j],r[j+1],K.dark,ids[2],[-1,0,0])}
const surf=(M,X,Q,col,o={})=>{const g=o.g||1,z0=o.z||0,E=o.cap===0?[...Q]:[...Q,{...Q[Q.length-1],t:0}];if(o.open)E.unshift({...Q[0],t:0});foil(M,E.map((e,i)=>({le:0,te:e.c,t:e.t,a:i})),(f,n,i)=>{const e=E[i],A=(e.a||0)*RAD;return[X(e.s+f),e.y+n*Math.cos(A),z0+g*(e.z-n*Math.sin(A))]},(f,i,up)=>col(f,(E[Math.floor(i)].u+E[Math.ceil(i)].u)/2,up),I(),o.up||1.15,o.ph||10)};
function secs(W,o){const le=lin(W.le),te=lin(W.te),h=W.le[W.le.length-1][0],Z=new Set([...W.le,...W.te].map(q=>q[0]).filter(z=>z<=h));for(const z of o.at||[])if(z<h)Z.add(z);const n=o.n||12;for(let i=0;i<=n;i++)Z.add(i/n*h);let A=[...Z].filter(z=>z>=(o.z0||0)-1e-6).sort((a,b)=>a-b).filter((z,i,a)=>!i||z-a[i-1]>.02||z===h);
 const ct=te(h)-le(h),R=o.round?Math.min(ct*o.round,h*.12):0;if(R){A=A.filter(z=>z<h-R);for(const k of[0,.35,.6,.8,.93,1])A.push(h-R+R*k)}
 return A.map(z=>{let a=le(z),b=te(z);const k=R&&z>h-R?Math.sqrt(Math.max(0,1-((z-h+R)/R)**2)):1;if(k<1){const c=b-a;a=b-c*lerp(o.keep||.45,1,k);if(o.both)b=a+(b-a)*lerp(.55,1,k)}return{s:(o.s0||0)+a,c:Math.max(.02,b-a),z,y:o.y(z),t:Math.min((te(z)-le(z))*lerp(o.tr||.12,o.tt||.1,z/h),o.tm||9)*Math.max(.25,k),a:o.a||0,u:z}})}
function tipPath(e,t,sw){const c0=t.cant,dn=c0<0,h=t.h,rk={blend:.5,curl:.85,cant:.1,fold:.04,fence:.02}[t.k]||.3,r=h*rk,a0=e.a,Q=[];let{s,y,z}=e,d=0,up=0;const arc=Math.abs(c0-a0)*RAD*r,n=t.k==="blend"||t.k==="curl"?6:2,c1=t.c||e.c,S1=t.sw||52;const st=[];for(let i=1;i<=n;i++)st.push([lerp(a0,c0,(i-.5)/n),arc/n,lerp(a0,c0,i/n)]);for(const[a,l]of st)up+=Math.abs(Math.sin(a*RAD))*l;const rest=Math.max(.05,(h-up)/Math.abs(Math.sin(c0*RAD))),tot=arc+rest;for(let i=1;i<=4;i++)st.push([c0,rest/4,c0]);
 if(t.c)Q.push({...e,s:e.s+(e.c-c1)*(t.back===undefined?.8:t.back),c:c1,t:c1*.1,a:c0});if(t.c)s=Q[0].s;for(const[a,l,b]of st){d+=l;const k=d/tot;z+=Math.cos(a*RAD)*l;y+=Math.sin(a*RAD)*l;s+=l*tan(lerp(sw,S1,Math.min(1,k*2)));const c=lerp(c1,(t.c||e.c)*t.tc,Math.pow(k,t.k==="blend"?.8:1));Q.push({s,y,z,c,t:Math.max(.13,c*.09),a:b,u:e.u+d})}return Q}
const beam=(M,X,pts,w,c)=>{const id=I();let cx=0,cy=0;for(const p of pts){cx+=p[0]/pts.length;cy+=p[1]/pts.length}for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];two(g=>M.tri([X(cx),cy,w[2]+g*w[0]],[X(a[0]),a[1],w[2]+g*w[1]],[X(b[0]),b[1],w[2]+g*w[1]],c,id,[0,0,g]));M.quad([X(a[0]),a[1],w[2]-w[1]],[X(b[0]),b[1],w[2]-w[1]],[X(b[0]),b[1],w[2]+w[1]],[X(a[0]),a[1],w[2]+w[1]],c,id,[-(a[0]+b[0])/2+cx,(a[1]+b[1])/2-cy,0])}};
const POD=[[0,.05],[.04,.36],[.12,.66],[.25,.91],[.4,1],[.58,.95],[.76,.68],[.9,.33],[1,.03]];
const blob=(M,X,s0,s1,y,z,rw,rh,c,o={})=>{const n=o.n||12,P=o.p||POD,dr=o.drop||0;M.grid(P.map(([u,r])=>{const a=[];for(let j=0;j<=n;j++){const t=j/n*TAU;a.push([X(lerp(s0,s1,u)),y-dr*u+rh*r*Math.sin(t),z+rw*r*Math.cos(t)])}return a}),i=>[X(lerp(s0,s1,P[i][0])),y-dr*P[i][0],z],()=>c,I())};
const decal=(M,X,F,p,c,g,id,d=.035)=>{const q=p.map(([s,y])=>[X(s),y,F.z+g*(F.half(s,y)+d)]);let m=[0,0];for(const a of p){m[0]+=a[0]/p.length;m[1]+=a[1]/p.length}const o=[X(m[0]),m[1],F.z+g*(F.half(...m)+d*1.3)];for(let i=0;i<q.length;i++)M.tri(o,q[i],q[(i+1)%q.length],c,id,[0,0,g])};
function cockpit(M,X,F,lite){const n=NOSE[F.S.nose],{q,g,H,W}=F,Y=v=>g+v*H,find=(z,y)=>{let a=0,b=q*2.2;for(let i=0;i<22;i++){const s=(a+b)/2,p=F.at(s);if(y<p.t&&y>p.b&&F.half(s,y)>=z)b=s;else a=s}return b};
 const nrm=(a,b,c)=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],k=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...k)||1;return k.map(x=>x/l)};
 const pane=(c,g,side,col,id,d=.04,nu=3,nv=2)=>{const[a,b,e,f]=c,bi=(u,v)=>[0,1].map(i=>lerp(lerp(a[i],f[i],u),lerp(b[i],e[i],u),v)),P=[];for(let i=0;i<=nu;i++){P.push([]);for(let j=0;j<=nv;j++){const[p,v]=bi(i/nu,j/nv),y=Y(v);if(side){const s=p*q;P[i].push([X(s),y,F.z+g*F.half(s,y)])}else P[i].push([X(find(p*W,y)),y,F.z+g*p*W])}}
  // lift every corner off the skin along its own normal, so neighbouring bits of glass stay joined
  const V=P.map((r,i)=>r.map((p,j)=>{let k=nrm([0,0,0],P[Math.min(nu,i+1)][j].map((x,h)=>x-P[Math.max(0,i-1)][j][h]),P[i][Math.min(nv,j+1)].map((x,h)=>x-P[i][Math.max(0,j-1)][h]));if(k[0]*.6+k[1]*.5+k[2]*g*.6<0)k=k.map(x=>-x);return k})),Q=P.map((r,i)=>r.map((p,j)=>p.map((x,h)=>x+V[i][j][h]*d)));
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)M.quad(Q[i][j],Q[i+1][j],Q[i+1][j+1],Q[i][j+1],col,id,V[i][j])};
 const gl=I(),gi=I();two(s=>{if(n.mask||F.S.mask){const m=I(),a=n.f[0],b=n.f[n.f.length-1],c=n.sd[n.sd.length-1],lo=Math.min(a[0][1],b[3][1])-.03;pane([[.0,a[0][1]-.03],[.0,a[1][1]+.022],[b[2][0]*.98,b[2][1]+.025],[b[3][0]*.98,b[3][1]-.03]],s,0,"#4A545C",m,.02,6,2);pane([[n.sd[0][0][0]-.02,n.sd[0][0][1]-.03],[n.sd[0][1][0]-.03,n.sd[0][1][1]+.025],[c[2][0]+.07,c[2][1]-.015],[c[3][0]+.1,c[3][1]+.01]],s,1,"#4A545C",m,.02,4,2)}
  for(const p of n.f)pane(p,s,0,K.glass,gl);for(const p of n.sd)for(const k of[0])pane(p.length>4?[p[0],p[1],p[2],p[p.length-1]]:p,s,1,K.glass,gl);if(F.S.br!==0&&!lite)for(const p of n.br||[])pane(p,s,0,K.glass,gl,.04,2,1);
  if(!lite){const[a,b,c,d]=n.f[0],m=(u,v)=>[0,1].map(i=>lerp(lerp(a[i],d[i],u),lerp(b[i],c[i],u),v));pane([m(.25,.5),m(.25,.85),m(.62,.85),m(.62,.5)],s,0,K.glint,gi,.06,1,1)}});
 if(n.glaze){const id=I(),a=[0,.014,.05,.1,.16,.22],N=lite?10:16;M.grid(a.map(k=>{const p=F.at(k*q),r=[];for(let j=0;j<=N;j++){const t=j/N*TAU;r.push([X(k*q)+.03,p.m+(Math.sin(t)>0?p.t-p.m:p.m-p.b)*Math.sin(t)*1.01,F.z+p.w*1.02*Math.cos(t)])}return r}),i=>[X(a[i]*q+.5),F.at(a[i]*q).m,0],(i,j)=>!lite&&(i===3||j%4===0)?["#87919A",id]:[K.glass,id],id);blob(M,X,.3*q,1.02*q,F.g+.06*H,0,W*.34,H*.1,F.S.cb)}
 if(F.S.chin)two(s=>pane([[.16,.13],[.17,.2],[.46,.19],[.44,.12]],s,0,K.black,I(),.03,3,2))}

const hoop=(M,X,F,s,w,c,id)=>{const n=32,R=x=>{const p=F.at(x),r=[];for(let j=0;j<=n;j++){const t=j/n*TAU,k=Math.sin(t);r.push([X(x),p.m+(k>0?p.t-p.m:p.m-p.b)*k*1.01,F.z+p.w*1.01*Math.cos(t)])}return r};M.grid([R(s),R(s+w)],()=>[X(s),F.at(s).m,F.z],()=>c,id)};
const blade=(M,X,s,y,z,h,c)=>{const id=I();two(g=>M.quad([X(s),y,z+g*.03],[X(s+Math.abs(h)*1.1),y,z+g*.03],[X(s+Math.abs(h)*1.35),y+h,z+g*.012],[X(s+Math.abs(h)*.75),y+h,z+g*.012],c,id,[0,0,g]))};

// ---------- small tools of my own ----------
const MAKE={};
// glass that still shows on black paint
const LG="#5A7180";
const BLACK=pal({a:"#4B535A",b:"#434A51",w:"#484F57",w2:"#40474E"});
// what every plane needs: lengths into x, and the helpers above with the plane already filled in
function ctx(M,P,L,C){const lite=M.lite,X=s=>L/2-s;return{M,P,L,C,lite,X,part:(...a)=>M.part(...a),hull:(m,F,o={})=>hull(m,X,F,o,C,lite),lift:(m,Q,o={})=>lift(m,X,Q,o,C,lite),onlift:(m,W,P,co,d,id,k)=>onlift(m,X,W,P,co,d,id,k),skin:(m,F,...a)=>onskin(m,F,X,...a),
 rod:(m,a,b,r,c=K.steel,n)=>rod(m,[X(a[0]),a[1],a[2]||0],[X(b[0]),b[1],b[2]||0],r,c,I(),n||(lite?4:7)),
 // wing sections as [z, front, back, height, thickness share]
 wing:(m,q,o={})=>Air.wing(m,X,q.map(([z,le,te,y,tf])=>({z,le,te,t:tf*(te-le),y})),C,{tip:"flat",lite,...o}),
 fin:(m,q,o={})=>finny(m,X,q,{up:0,c:C.a,...o},C,lite),
 // wheels on a leg; doors are thin plates with some thickness, so they show from the front too
 gear:(m,s,z,top,o={})=>{const{door,dc,...q}=o;Air.gear(m,X,s,z,top,{lite,...q});if(!door||lite)return;const r=o.r||.45,w=o.w||r*.32,n=o.n||2,gap=o.gap||w*2.6,rb=(o.rows||1)>1?o.base*.5:0;for(const g of[1,-1]){if(door==="out"&&g*z<0)continue;const zz=z+g*((n-1)*gap/2+w*.5+.08),t=Math.max(.025,r*.07);m.box(X(s)-r*1.15-rb,X(s)+r*1.15+rb,r*2.1,top,zz-t,zz+t,dc||C.b,I())}},p3:q=>[X(q[0]),q[1],q[2]||0]}}
// one flat facet through any number of corners
const poly=(m,p,c,id,out)=>{let n=[0,0,0];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];n[0]+=(a[1]-b[1])*(a[2]+b[2]);n[1]+=(a[2]-b[2])*(a[0]+b[0]);n[2]+=(a[0]-b[0])*(a[1]+b[1])}n=Kit.norm(n);if(out&&n[0]*out[0]+n[1]*out[1]+n[2]*out[2]<0)n=n.map(v=>-v);const k=Kit.hex(c);const o=[0,1,2].map(a=>p.reduce((s,q)=>s+q[a],0)/p.length),far=q=>Math.hypot(q[0]-o[0],q[1]-o[1],q[2]-o[2]);
 // each triangle starts at its outermost corner, because the picture's framing only looks at first corners
 for(let i=1;i<p.length-1;i++){let T=[p[0],p[i],p[i+1]];const b=far(T[1])>=far(T[0])&&far(T[1])>=far(T[2])?1:far(T[2])>far(T[0])?2:0;T=[T[b],T[(b+1)%3],T[(b+2)%3]];for(const q of T)m.v(q,n,k,id)}return n};
const bil=(q,u,v)=>[0,1,2].map(i=>lerp(lerp(q[0][i],q[1][i],u),lerp(q[3][i],q[2][i],u),v));
// a plate lying on a four-cornered facet: corners in shares of its sides, d meters off it
const plate=(m,q,uv,d,c,id,out)=>{const u=Kit.norm([1,2,0].map((a,i)=>{const b=(a+1)%3,e=q[1].map((v,k)=>v-q[0][k]),f=q[3].map((v,k)=>v-q[0][k]);return e[a]*f[b]-e[b]*f[a]})),s=u[0]*out[0]+u[1]*out[1]+u[2]*out[2]<0?-1:1;poly(m,uv.map(([a,b])=>bil(q,a,b).map((v,i)=>v+u[i]*s*d)),c,id,out)};
// a body with sharp edges along its sides, like the SR-71's. stations [s, half width, height of the edge, top, bottom, roundness 0 to 1]
function manta(Q){const f=[1,2,3,4,5].map(k=>curve(Q.map(q=>[q[0],q[k]]))),G=Math.exp(-3.2),bell=(u,e)=>lerp((Math.exp(-3.2*u*u)-G)/(1-G),Math.sqrt(Math.max(0,1-u*u)),e);return{s0:Q[0][0],s1:Q[Q.length-1][0],w:f[0],y:f[1],t:f[2],b:f[3],top:(s,z)=>f[1](s)+(f[2](s)-f[1](s))*bell(cl(Math.abs(z)/f[0](s),0,1),f[4](s)),bot:(s,z)=>f[1](s)-(f[1](s)-f[3](s))*Math.pow(Math.max(0,1-(cl(Math.abs(z)/f[0](s),0,1))**2),.7)}}
function mantaSkin(m,X,F,s0,s1,C,lite,o={}){const n=Math.max(4,Math.round((s1-s0)/(lite?2:.5))),A=[];for(let i=0;i<=n;i++)A.push(lerp(s0,s1,i/n));if(o.nose)for(const k of[.02,.06,.14,.3,.55])A.push(s0+k*o.nose);A.sort((a,b)=>a-b);const N=lite?14:34,U=[...Array(N+1)].map((_,j)=>-Math.cos(j/N*Math.PI)),id=o.id||I();
 for(const up of[1,0])m.grid(A.map(s=>U.map(u=>{const z=u*F.w(s);return[X(s),up?F.top(s,z):F.bot(s,z),z]})),i=>[X(A[i]),F.y(A[i])+(up?-3:3),0],()=>up?C.a:C.b,up?id:o.id2||id)}
// a patch lying on top of (or under) such a body. P: corners [s, z]
const mantaPatch=(m,X,F,P,c,d=.03,id=I(),k=3)=>{const f=d>0?F.top:F.bot,q=(u,v)=>{const s=lerp(lerp(P[0][0],P[1][0],u),lerp(P[3][0],P[2][0],u),v),z=lerp(lerp(P[0][1],P[1][1],u),lerp(P[3][1],P[2][1],u),v);return[X(s),f(s,z)+d,z]};for(let i=0;i<k;i++)for(let j=0;j<k;j++)m.quad(q(i/k,j/k),q((i+1)/k,j/k),q((i+1)/k,(j+1)/k),q(i/k,(j+1)/k),c,id,[0,d>0?1:-1,0])};
// a round pipe or cone along the body, from [s, radius]
const turn=(m,X,pr,y,z,c,n,id=I())=>rev(m,pr.map(([s,r])=>[X(s),r]),c,id,n,y,z);
// a hollow jet pipe: outside, rim and dark inside
const pipe=(m,c,s0,s1,r0,r1,y,z,co="#56524D")=>{const n=c.lite?10:22;turn(m,c.X,[[s0,r0],[lerp(s0,s1,.6),lerp(r0,r1,.45)],[s1,r1]],y,z,co,n);turn(m,c.X,[[s1,r1],[s1-.01,r1*.88],[s1-(s1-s0)*.55,r1*.8]],y,z,"#3A3733",n);capd(m,[c.X(s1-(s1-s0)*.5),y,z],[-1,0,0],r1*.82,K.black,I(),n)};

// ---------- U-2: a jet glider on two wheels in a row, with props under the wings ----------
MAKE.spy=(M,P)=>{const C=BLACK,c=ctx(M,P,15.11,C),{X,lite,part}=c,
 F=form([[0,.03,1.52,1.44],[.1,.13,1.62,1.34],[.35,.22,1.7,1.25],[.7,.29,1.75,1.21],[1.3,.37,1.82,1.14],[2.1,.43,1.89,1.07],[3,.45,1.97,1.01],[3.7,.47,2.17,.97],[4.3,.5,2.17,.94],[5.3,.6,2.1,.89],[7,.65,2,.81],[8.5,.61,1.9,.73],[10.6,.56,1.79,.6],[12.2,.52,1.73,.58],[13.5,.46,1.62,.62],[14.55,.36,1.44,.7]]),id=I();
 const B=[["nose","Nose",0,2.05,3],["bay","Camera and equipment bay",2.05,5.6,1.5],["mid","Center body",5.6,9.4,0],["rear","Rear body",9.4,14.55,-3]].map(([i,n,a,b,d])=>{const m=part(i,n,0,[d,0,0]);c.hull(m,F,{s0:a,s1:b,id,nose:a?0:.8,lines:[.72,2.05,4.25,5.6,9.4,11.2],cap1:b>14?K.black:0,in1:b>14?[.1,.5]:0,lip:K.hotD,step:lite?1.2:.35});return m});
 if(!lite){for(const[s,w]of[[2.75,.2],[3.35,.2]])c.skin(B[1],F,s-.09,s+.09,158,180,K.glass,.02);c.skin(B[0],F,1.25,1.5,0,24,C.c,.012)}
 // the camera bay's hatch with its three windows
 const cam=part("camera","Camera hatch",1,[0,-1.2,0],{bare:1});c.skin(cam,F,4.35,5.45,140,180,C.d,.025);for(const[s,t]of[[4.65,180],[4.9,158],[5.2,178]])c.skin(cam,F,s-.11,s+.11,t-13,Math.min(180,t+13),"#5A6C79",.045);M.spot("camera","Camera bay","camera",[X(4.9),F.bot(4.9),0],3);
 // wing: thin, straight and very long
 const W=[[0,5.85,9.36,1.5,.12],[1,5.98,9.28,1.5,.12],[6.7,6.72,8.86,1.49,.11],[11.9,7.46,8.45,1.47,.09],[12.19,7.52,8.42,1.47,.07]];
 two(g=>{const m=part("wing"+RL(g),side(g)+" wing",1,[0,0,g*7]);c.wing(m,W,{side:g,flap:[.74,1.1,6.5],ail:[.74,6.75,11.3],spoil:[.6,4.6,6.1,.7]});
  // little skids under the tips, where the plane leans when it stops
  c.fin(m,[[1.24,7.95,8.3,.1],[1.36,7.72,8.42,.1],[1.5,7.6,8.46,.1]],{x:g*12.14,c:C.w})});
 // cheek air intakes that melt back into the body
 two(g=>{const m=part("intake"+RL(g),side(g)+" air intake",1,[0,0,g*2]),G=form([[4.4,.27,2.0,1.06,2.6],[4.9,.29,2.02,1.03,2.5],[5.6,.27,1.98,1,2.4],[6.7,.2,1.86,1.04,2.2],[7.9,.05,1.6,1.25,2]],g*.6);c.hull(m,G,{cap0:K.black,in0:[.1,.3],lip:K.steelD,cap1:0,step:lite?.9:.25,shear:s=>[0,g*.35*cl(1-(s-4.4)/1.2,0,1)]})});
 // cockpit
 const cab=part("canopy","Cockpit canopy",1,[0,1.5,0],{bare:1});c.hull(cab,form([[2.22,.05,1.9,1.74],[2.5,.24,2.09,1.7],[2.9,.34,2.24,1.7],[3.35,.38,2.31,1.7],[3.7,.38,2.3,1.7],[4.3,.28,2.24,1.75],[5.1,.05,2.12,1.85]]),{glz:[{s:[2.3,3.62],t:[0,82],r:[2.86],b:[]}],fw:.05,fc:C.a,step:lite?.5:.16});
 // tail
 const sp=part("tailcone","Tail fairing",1,[0,2,0]);c.hull(sp,form([[10.6,.03,1.79,1.6],[11.6,.13,1.9,1.5],[12.8,.2,2.0,1.48],[14.3,.18,1.9,1.5],[14.9,.1,1.78,1.56],[15.11,.02,1.7,1.63]]),{step:lite?.9:.3,cap1:0});
 const tp=part("tailplane","Tailplane",1,[-2,0,0]);c.wing(tp,[[.1,12.52,14.55,1.72,.1],[2.9,13.13,14.13,1.72,.09],[3.03,13.2,14.1,1.72,.08],[3.1,13.34,14.02,1.72,.06]],{ail:[.62,.35,2.85]});
 const fn=part("fin","Fin and rudder",1,[0,2.4,0]);c.fin(fn,[[1.85,12.3,14.86,.07],[2.05,12.95,14.86,.09],[2.3,13.2,14.86,.09],[4.25,14.2,14.9,.09]],{h:[[2,14.35],[4.25,14.62]],r:[2.02,4.1]});c.fin(fn,[[4.22,14.1,15,.12],[4.34,14.12,15.02,.12]],{});
 // the engine's pipe, wheels one behind the other, and the two props that fall away on takeoff
 const ex=part("jet","Engine exhaust",2,[-1.5,0,0],{bare:1});turn(ex,X,[[14.45,.31],[14.72,.29],[14.72,.25],[14.2,.24]],1.07,0,K.hot,lite?10:20);capd(ex,[X(14.3),1.07,0],[-1,0,0],.25,K.black,I(),14);
 const mg=part("maingear","Main wheels",2,[0,-1,0],{bare:1});c.gear(mg,6.48,0,.95,{r:.32,n:2,gap:.3,w:.17,brace:.8,door:lite?0:1,dc:C.b});const tg=part("tailgear","Tail wheels",2,[0,-1,0],{bare:1});c.gear(tg,11.77,0,.72,{r:.14,n:2,gap:.2,w:.1,brace:.35});
 two(g=>{const m=part("pogo"+RL(g),side(g)+" wing prop wheels",2,[0,-1,0],{bare:1});for(const q of[.1,-.1])Air.wheel(m,X(8.3),.14,g*6.3+q,.14,.045);c.rod(m,[8.3,.14,g*6.3-.1],[8.3,.14,g*6.3+.1],.03);c.rod(m,[8.3,.14,g*6.3],[7.85,1.42,g*6.3],.032,K.steel)});
 if(!lite){const a=part("mast","Radio mast",2,[0,1,0]);c.fin(a,[[2.02,6.15,6.55,.1],[2.3,6.45,6.7,.1]],{})}
 M.spot("nosebay","Nose sensors","sensor",[X(.8),1.5,0],3)};

// ---------- SR-71: a flat-edged body, two engines halfway out, two fins leaning in ----------
MAKE.mach3=(M,P)=>{const C=pal({a:"#484F56",b:"#40474D",w:"#454C53",w2:"#3D444A"}),c=ctx(M,P,32.74,C),{X,lite,part}=c,
 F=manta([[1,.02,1.98,2.01,1.95,.8],[1.5,.28,2,2.2,1.86,.6],[2.24,.68,2.03,2.42,1.82,.4],[4.24,1.22,2.06,2.8,1.78,.18],[5.6,1.48,2.08,3.02,1.76,.12],[8,1.74,2.1,3.22,1.75,.1],[10.3,1.86,2.1,3.27,1.75,.1],[16.5,1.86,2.1,3.27,1.75,.12],[19,1.68,2.12,3.27,1.75,.22],[23,1.3,2.16,3.24,1.76,.5],[28,1.02,2.26,3.12,1.86,.8],[30.5,.72,2.36,2.96,1.98,1],[31.8,.4,2.42,2.76,2.16,1],[32.74,.03,2.48,2.52,2.44,1]]),id=I(),id2=I();
 for(const[i,n,a,b,d]of[["nose","Nose",1,4.3,5],["front","Front body",4.3,10.4,3],["mid","Center body",10.4,19.5,0],["rear","Rear body",19.5,26.4,-3],["tail","Tail cone",26.4,32.74,-6]]){const m=part(i,n,0,[d,0,0]);mantaSkin(m,X,F,a,b,C,lite,{id,id2,nose:a===1?2.5:0})}
 const nm=M.parts[0].m,mm=M.parts[2].m;if(!lite){for(const s of[2.3,4.3,10.4,16.5])mantaPatch(M.parts[s<4?0:s<9?1:2].m,X,F,[[s-.03,-F.w(s)*.97],[s+.03,-F.w(s)*.97],[s+.03,F.w(s)*.97],[s-.03,F.w(s)*.97]],C.d,.012,I(),12);mantaPatch(mm,X,F,[[11.6,-.35],[12.5,-.35],[12.5,.35],[11.6,.35]],C.c,.02)}
 c.rod(nm,[0,1.97],[1.15,1.98],.035,K.steelD);
 // wings: a small inner piece to the engine, a bigger one outside it with a round tip
 two(g=>{const m=part("wing"+RL(g),side(g)+" wing",1,[0,0,g*6]);c.wing(m,[[.3,13.9,31.5,2.2,.022],[1.86,16.5,31.15,2.2,.024],[2.7,17.95,30.95,2.2,.026],[3.5,19.35,29.7,2.22,.03],[4.3,19.4,29.6,2.24,.03]],{side:g,ail:[.9,.9,3]});
  c.wing(m,[[4.5,18.3,29.5,2.3,.034],[5,18.55,29.55,2.3,.034],[5.25,19.2,29.9,2.3,.033],[5.53,20.7,30.3,2.3,.032],[5.85,22.6,30.2,2.3,.032],[6.06,24.3,30.13,2.3,.032],[7.2,26.25,29.77,2.3,.034],[7.95,27.52,29.55,2.3,.036],[8.3,28.15,29.35,2.3,.036],[8.47,28.65,29.05,2.3,.05]],{side:g,ail:[.84,5.6,7.6]})});
 // engine pods with their sharp cones
 two(g=>{const z=g*4.3,y=2.5,m=part("pod"+RL(g),side(g)+" engine housing",1,[4,0,0]),G=form([[18.35,.72,y+.72,y-.72],[18.9,.79,y+.8,y-.79],[20.5,.86,y+.88,y-.86],[25.5,.87,y+.9,y-.86],[28,.8,y+.82,y-.79],[29.75,.7,y+.7,y-.7]],z);c.hull(m,G,{cap0:K.black,in0:[.08,.8],lip:K.steelD,cap1:0,step:lite?1.6:.4,lines:[19.6,21.6,25.6,28.2]});
  if(!lite)for(const t of[40,62,300,322])for(const s of[20.2,26.9])onskin(m,G,X,s,s+.55,g*t>180?t-360:t,(g*t>180?t-360:t)+9,K.black,.02,I(),0);
  const h=part("engine"+RL(g),side(g)+" engine",2,[3,0,0],{bare:1}),n=lite?10:24;turn(h,X,[[16.9,.01],[18.1,.27],[18.75,.43],[19.5,.38]],y,z,"#5A626A",n);pipe(h,c,29.7,30.25,.68,.62,y,z);M.spot("eng"+RL(g),side(g)+" engine","engine",[X(24),y,z],6)});
 // fins stand on the pods and lean inward
 two(g=>{const m=part("fin"+RL(g),side(g)+" fin",1,[0,4,0]);c.fin(m,[[3.25,25.7,30.95,.05],[3.68,26.1,30.85,.05]],{x:g*4.3,g,lean:-14,c:C.b});c.fin(m,[[3.64,26.06,30.86,.055],[5.7,27.95,30.42,.05]],{x:g*(4.3-Math.tan(14*RAD)*.44),g,lean:-14})});
 // two cockpits, one behind the other
 const cab=part("canopy","Cockpit canopies",1,[0,3,0],{bare:1});c.hull(cab,form([[4.75,.05,2.9,2.6],[5.25,.3,3.2,2.6],[5.85,.44,3.46,2.7],[6.5,.5,3.54,2.7],[7.5,.5,3.52,2.7],[8.5,.44,3.44,2.7],[9.8,.2,3.32,2.8],[10.3,.05,3.26,2.9]]),{glz:[{s:[4.98,5.74],t:[6,58],c:LG},{s:[5.9,6.55],t:[36,76],c:LG},{s:[7.15,7.7],t:[38,74],c:LG}],fw:.07,step:lite?.6:.2,fc:C.a});
 const ng=part("nosegear","Nose wheels",2,[0,-2,0],{bare:1});c.gear(ng,10.5,0,1.85,{r:.33,n:2,gap:.34,w:.2,brace:1.3,door:1,dc:C.b});two(g=>{const m=part("gear"+RL(g),side(g)+" main wheels",2,[0,-2,0],{bare:1});c.gear(m,22.9,g*2.54,2.2,{r:.36,n:3,gap:.3,w:.22,brace:1.2,tz:g*2.5,door:"out",dc:C.b})});
 M.spot("sensor","Sensor bay","camera",[X(13),F.b(13),0],6)};

// ---------- X-29: wings swept forward, small wings in front ----------
MAKE.fsw=(M,P)=>{const C=pal({a:"#D3D7D9",b:"#B9C0C4",w:"#CBD0D3",w2:"#B4BBC0",s:"#4C5D6E"}),c=ctx(M,P,14.66,C),{X,lite,part}=c,
 F=form([[0,.02,1.37,1.33],[.12,.09,1.43,1.27],[.35,.16,1.5,1.2],[.94,.29,1.68,1.11,2.1],[2,.41,1.89,1.04,2.2],[3.1,.48,2.09,1.02,2.3],[4,.52,2.16,1.01,2.5],[5,.56,2.3,1,2.7],[6,.62,2.5,1,2.8],[7.4,.68,2.45,1,2.8],[9.2,.68,2.44,.94,2.7],[10.5,.6,2.43,.98,2.6],[12,.52,2.4,1.1,2.4],[13.3,.48,2.32,1.25,2.2],[13.9,.47,2.26,1.33,2.1]]),id=I();
 const B=[["nose","Nose",0,2.9,3],["front","Front body",2.9,6.4,1.5],["mid","Center body",6.4,10.4,0],["rear","Rear body",10.4,13.9,-3]].map(([i,n,a,b,d])=>{const m=part(i,n,0,[d,0,0]);c.hull(m,F,{s0:a,s1:b,id,nose:a?0:.9,lines:[.94,2.9,6.4,10.4],split:112,cap1:0,step:lite?1.1:.3});return m});
 c.skin(B[0],F,1.0,2.9,0,26,"#4A545C",.012);c.skin(B[1],F,2.9,3.2,0,26,"#4A545C",.012);c.rod(B[0],[-1.35,1.35],[.06,1.35],.025,K.steelD);if(!lite)two(g=>{c.rod(B[0],[-.95,1.35,0],[-1.1,1.35,g*.09],.012,K.steelD)});
 // air intakes
 two(g=>{const m=part("intake"+RL(g),side(g)+" air intake",1,[0,0,g*2]),G=form([[4.95,.235,2.1,1.2,7],[5.6,.25,2.18,1.16,5],[6.8,.25,2.24,1.12,4],[7.8,.22,2.24,1.1,3.2],[9,.13,2.15,1.16,2.6],[10.3,.03,1.95,1.4,2]],g*.7);c.hull(m,G,{cap0:K.black,in0:[.12,.35],lip:C.s,cap1:0,split:112,step:lite?1:.3,shear:s=>[-.32*cl(1-(s-4.95)/1.5,0,1),0]})});
 // front wings, main wings, and the flat strakes running back to the tail
 two(g=>{const m=part("canard"+RL(g),side(g)+" front wing",1,[0,0,g*2]);c.wing(m,[[.86,5.28,7.8,1.62,.045],[2.1,6.38,7.09,1.62,.05]],{side:g});band(m,c,[[.98,5.5,5.72],[2.08,6.45,6.62]],1.62,.06,C.s,g)});
 two(g=>{const m=part("wing"+RL(g),side(g)+" wing",1,[0,0,g*3.5]),q=[[.55,8.16,11.75,1.5,.06],[.78,8.28,11.7,1.5,.058],[1.54,8.7,11.0,1.5,.055],[4.145,7.3,8.48,1.5,.05]],w=c.wing(m,q,{side:g,flap:[.76,1.15,2.55],ail:[.76,2.62,4.0]});band(m,c,[[1.56,8.72,9.06],[4.12,7.33,7.52]],1.5,.075,C.s,g);if(!lite)c.hull(m,form([[7.9,.03,1.47,1.43],[8.3,.07,1.5,1.37],[9.1,.06,1.48,1.39],[9.5,.02,1.46,1.42]],g*3.25),{c:C.b,cap1:0})});
 two(g=>{const m=part("strake"+RL(g),side(g)+" tail strake",1,[-2,0,g*1.2]);c.wing(m,[[.38,10.2,14.08,1.62,.03],[1.12,10.85,14.08,1.62,.028]],{side:g,ail:[.745,.5,1.1]})});
 // fin on its box
 const fb=part("finbox","Fin base",1,[0,1.6,0]);c.hull(fb,form([[11.15,.13,2.66,2.34,4],[11.35,.2,2.74,2.3,5],[13,.21,2.76,2.2,5],[14.4,.21,2.76,2.26,5],[14.62,.16,2.72,2.34,4]]),{step:lite?1.2:.4});
 const fn=part("fin","Fin and rudder",1,[0,2.4,0]);c.fin(fn,[[2.7,11.95,14.12,.05],[4.51,13.8,14.63,.045]],{h:[[2.7,13.5],[4.51,14.3]],r:[2.8,4.2],c:C.s});
 const cab=part("canopy","Cockpit canopy",1,[0,1.5,0],{bare:1});c.hull(cab,form([[3.05,.05,2.1,1.95],[3.45,.28,2.32,1.9],[4.1,.4,2.56,1.9],[4.75,.43,2.64,1.9],[5.4,.41,2.61,1.9],[6.2,.32,2.53,2],[7.3,.05,2.44,2.2]]),{glz:[{s:[3.15,5.5],t:[0,80],r:[4.0],b:[]}],fw:.06,step:lite?.5:.16});
 // engine and wheels
 const ex=part("engine","Engine nozzle",2,[-2,0,0],{bare:1});pipe(ex,c,13.8,14.66,.47,.34,1.79,0,K.hot);M.spot("engine","Engine","engine",[X(12),1.7,0],4);
 const ng=part("nosegear","Nose wheel",2,[0,-1.4,0],{bare:1});c.gear(ng,3.22,0,1.1,{r:.25,n:1,w:.16,rake:-.12,brace:-.5});two(g=>{const m=part("gear"+RL(g),side(g)+" main wheel",2,[0,-1.4,0],{bare:1});c.gear(m,8.75,g*1.13,1.12,{r:.33,n:1,w:.24,tz:g*.62,rake:.25,brace:-.5})})};
// a painted band across a wing, from [z, front, back] to the next, above and below
const band=(m,c,Q,y,d,col,g)=>{for(const u of[1,-1]){const id=I();for(let i=0;i<Q.length-1;i++){const[a,p,q]=Q[i],[b,r,s]=Q[i+1],n=c.lite?1:4;for(let k=0;k<n;k++){const e=k/n,f=(k+1)/n,P=(t,h)=>[c.X(lerp(h?q:p,h?s:r,t)),y+u*d*lerp(1,.62,t),g*lerp(a,b,t)];m.quad(P(e,0),P(e,1),P(f,1),P(f,0),col,id,[0,u,0])}}}};

// ---------- F-117: flat facets only. Corners are [s, height over the keel, z] ----------
MAKE.stealthx=(M,P)=>{const C=BLACK,c=ctx(M,P,20.09,C),{X,lite,part}=c,g0=.92,gold="#7C7460",
 V={N:[0,.08,0],R:[2.35,.84,0],W:[3.25,1.24,0],W1:[3.35,1.2,.36],A:[4.5,2.22,0],A1:[4.62,2.16,.17],K0:[5.6,2.12,0],K1:[5.6,2.07,.24],K2:[5.35,1.42,1],D:[3.75,.92,1.08],M:[4.35,.19,1.815],E:[6.6,.27,2.75],Q1:[6.1,1.3,1.86],Q2:[9.6,1.3,1.86],Q3:[13.7,.98,1.72],P0:[8.2,1.93,0],P1:[8.2,1.88,.42],P3:[14.2,1.36,0],P2:[14.2,1.3,.62],B1:[9.6,.3,2.86],B2:[13.75,.34,2.66],B3:[14.6,.42,2.5],X1:[14.45,.6,2.3],X0:[16.7,.8,0],L1:[14.52,.42,2.34],L0:[16.78,.6,0],Z:[17.2,.55,0],
  U0:[3.6,0,0],U1:[3.9,0,.7],U2:[7.2,0,2.1],U3:[12.6,0,2.05],U4:[12.6,0,0]},
 pt=(k,g)=>{const q=typeof k==="string"?V[k]:k;return[X(q[0]),q[1]+g0,g*q[2]]},f=(m,ks,o,co=C.a)=>{const i0=I();two(g=>{const i1=g>0?i0:I();poly(m,ks.map(k=>pt(k,g)),co,i1,[o[0],o[1],g*o[2]])})};
 const nose=part("nose","Nose",0,[4,0,0]),front=part("front","Front body",0,[2,0,0]),mid=part("mid","Center body",0),rear=part("rear","Rear body",0,[-4,0,0]);
 f(nose,["N","R","W1","D"],[.3,1,.4]);f(nose,["R","W","W1"],[0,1,.2]);f(nose,["N","D","M"],[.3,.6,1]);f(nose,["N","M","U1"],[0,-1,.2],C.b);f(nose,["N","U1","U0"],[0,-1,0],C.b);
 f(front,["W1","D","K2"],[.2,1,1]);f(front,["D","M","E","Q1"],[1,.4,1]);f(front,["D","K2","Q1"],[0,1,.5]);f(front,["K1","K2","Q1"],[-.2,1,.5]);f(front,["U1","M","E","U2"],[0,-1,.1],C.b);f(front,["U0","U1","U2",[7.2,0,0]],[0,-1,0],C.b);
 f(mid,["K0","K1","P1","P0"],[0,1,0]);f(mid,["K1","Q1","Q2","P1"],[0,1,.5]);f(mid,["Q1","E","B1","Q2"],[0,.6,1]);f(mid,["U2","E","B1"],[0,-1,.1],C.b);f(mid,["U2","B1","B2","U3"],[0,-1,.1],C.b);f(mid,[[7.2,0,0],"U2","U3","U4"],[0,-1,0],C.b);f(mid,["P0","P1","P2","P3"],[0,1,0]);f(mid,["P1","Q2","Q3","P2"],[0,1,.5]);f(mid,["Q2","B1","B2","Q3"],[0,.6,1]);
 f(rear,["P3","P2","X0"],[-.1,1,0]);f(rear,["P2","Q3","X1"],[-.2,1,.3]);f(rear,["P2","X1","X0"],[-.2,1,.1]);f(rear,["Q3","B2","B3","X1"],[0,.5,1]);f(rear,["U4","U3","B2","B3","Z"],[0,-1,0],C.b);
 f(rear,["X1","B3","L1"],[-.2,.3,1]);
 // five flat windows in their frames
 const cab=part("canopy","Cockpit windows",1,[0,2,0],{bare:1});f(cab,["W","W1","A1","A"],[1,.6,0]);f(cab,["W1","K2","K1","A1"],[.3,.5,1]);f(cab,["A","A1","K1","K0"],[0,1,0]);{const id=I();two(g=>{const a=["W","W1","A1","A"].map(k=>pt(k,g)),b=["W1","K2","K1","A1"].map(k=>pt(k,g));plate(cab,a,[[0,.12],[.82,.12],[.72,.82],[0,.82]],.02,gold,id,[1,.6,0]);plate(cab,b,[[.1,.16],[.42,.18],[.4,.82],[.12,.8]],.02,gold,I(),[.3,.5,g]);plate(cab,b,[[.52,.2],[.88,.28],[.84,.84],[.5,.84]],.02,gold,I(),[.3,.5,g])})}
 // intakes behind a fine grid
 const it=part("intakes","Air intake grids",2,[2,1,0],{bare:1});two(g=>{const q=["D","Q1","E","M"].map(k=>pt(k,g)),o=[1,.4,g];plate(it,q,[[.2,.1],[.86,.1],[.84,.62],[.26,.62]],.02,K.black,I(),o);if(!lite){const id=I();for(let i=1;i<9;i++){const t=i/9;plate(it,q,[[lerp(.2,.86,t)-.006,.1],[lerp(.2,.86,t)+.006,.1],[lerp(.26,.84,t)+.006,.62],[lerp(.26,.84,t)-.006,.62]],.032,"#565E65",id,o)}for(let i=1;i<5;i++){const v=lerp(.1,.62,i/5);plate(it,q,[[lerp(.2,.26,i/5),v-.008],[lerp(.86,.84,i/5),v-.008],[lerp(.86,.84,i/5),v+.008],[lerp(.2,.26,i/5),v+.008]],.034,"#565E65",id,o)}}});
 // wings
 two(g=>{const m=part("wing"+RL(g),side(g)+" wing",1,[0,0,g*5]),E=[6.05,.27,2.52],T1=[15.72,.3,6.57],T2=[16.7,.3,6.5],T3=[17.4,.3,5.93],R=[13.6,.34,2.5],mr=[10.1,.5,2.5],mt=[16.3,.38,6.05],lr=[10.1,.13,2.5],lt=[16.3,.22,6.05],q=ks=>ks.map(k=>pt(k,g)),i=()=>I();
  poly(m,q([E,T1,mt,mr]),C.w,i(),[0,1,0]);const r=q([mr,mt,T3,R]);poly(m,r,C.w,i(),[0,1,0]);poly(m,q([mt,T1,T2,T3]),C.w,i(),[0,1,0]);poly(m,q([E,T1,lt,lr]),C.w2,i(),[0,-1,0]);poly(m,q([lr,lt,T3,R]),C.w2,i(),[0,-1,0]);poly(m,q([lt,T1,T2,T3]),C.w2,i(),[0,-1,0]);
  if(!lite)for(const[a,b]of[[.1,.5],[.52,.9]])plate(m,r,[[a,.66],[b,.66],[b,.985],[a,.985]],.02,C.c,i(),[0,1,0])});
 // the two tail fins lean out and back
 two(g=>{const m=part("fin"+RL(g),side(g)+" tail fin",1,[-1,3,0]),b0=[14.2,1.08,.3],t0=[18.3,2.88,1.5],t1=[20.09,2.88,1.42],b1=[17.5,.72,.06],th=.075,n=Kit.norm([0,-.6,1]),q=(k,d)=>{const p=pt(k,g);return[p[0],p[1]+n[1]*d,p[2]+g*n[2]*d]},rb=[15.6,1,.22],rt=[19,2.88,1.47];
  for(const u of[1,-1]){const o=[0,n[1]*u,g*n[2]*u];poly(m,[q(b0,0),q(t0,0),q(rt,u*th*.6),q(rb,u*th)],C.a,I(),o);poly(m,[q(rb,u*th),q(rt,u*th*.6),q(t1,0),q(b1,0)],C.a,I(),o)}poly(m,[q(t0,0),q(rt,th*.6),q(t1,0),q(rt,-th*.6)],C.d,I(),[0,1,0])});
 // wide flat exhausts over the back edge
 const ex=part("exhaust","Flat exhausts",2,[-3,0,0],{bare:1});f(ex,["X1","X0","L0","L1"],[-1,0,0],K.black);f(ex,["L1","L0","Z","B3"],[0,1,0],"#524E4A");if(!lite)two(g=>{const a=pt("X1",g),b=pt("X0",g),d=pt("L1",g),e=pt("L0",g);for(let i=1;i<12;i++){const t=i/12;rod(ex,bil([a,b,e,d],t,.02),bil([a,b,e,d],t,.98),.022,"#6A645C",I(),4)}});
 // bomb bay, probes, wheels
 const bay=part("bay","Bomb bay doors",1,[0,-1.5,0]);two(g=>{const q=[[7.3,-.02,.04],[11.9,-.02,.04],[11.9,-.02,.92],[7.3,-.02,.92]].map(k=>pt(k,g));poly(bay,q,C.c,I(),[0,-1,0])});M.spot("bay","Bomb bay","bomb",[X(9.6),g0,0],6);
 const pr=part("probes","Air data probes",2,[2,0,0],{bare:1});c.rod(pr,[-.55,g0+.1],[.2,g0+.12],.028,K.steelD);two(g=>c.rod(pr,[.15,g0+.16,g*.3],[.95,g0+.22,g*.34],.024,K.steelD));
 const ng=part("nosegear","Nose wheel",2,[0,-1.5,0],{bare:1});c.gear(ng,4.7,0,g0+.1,{r:.3,n:1,w:.19,brace:-.8,door:1,dc:C.b});two(g=>{const m=part("gear"+RL(g),side(g)+" main wheel",2,[0,-1.5,0],{bare:1});c.gear(m,10.5,g*2.33,g0+.25,{r:.4,n:1,w:.27,brace:-.9,tz:g*2.2,door:"out",dc:C.b})})};
// ---------- our own small flying wing: the first try before the big one. One bubble cockpit, two engines, two points at the back ----------
MAKE.blackwing=(M,P)=>{const C=pal({a:"#565E65",b:"#4A5158",w:"#525A61",w2:"#474E55"}),c=ctx(M,P,10.7,C),{X,lite,part}=c,hs=12,T=.7,y=1.62,id=I(),TE=lin([[0,8.45],[1.7,9.6],[5.7,6.85],[hs,10.7]]),tk=curve([[0,1.62],[1.2,1.5],[2.6,1.12],[4.2,.68],[5.7,.44],[9,.3],[hs,.16]]),sec=z=>[z,Math.abs(z)*T,TE(Math.abs(z)),y,tk(Math.abs(z))],
 mid=part("center","Center body",0,[0,2,0]),zs=[0,.6,1.2,1.7,2.3,3,3.7],W=c.lift(mid,[...zs.slice(1).reverse().map(z=>{const q=sec(z);q[0]=-z;return q}),...zs.map(sec)],{id,ub:1.25,tip:0,rib:1,n:lite?1:3,el:[[.9,.2,1.55],[.9,1.85,3.6,1]]});
 if(!lite)for(const g of[1,-1])c.onlift(mid,W,[[2.2,g*1.45],[2.24,g*1.45],[7.2,g*1.45],[7.16,g*1.45]],C.d,.012,I(),8);
 // the cabin sits up on the front of the wing
 const top=(s,z=0)=>W.top(s,z),cb=part("cabin","Cockpit section",0,[2,0,0]),F=form([[.75,.06,top(.75)+.02,y],[1.3,.38,top(1.3)+.2,y],[2,.6,top(2)+.52,y],[2.8,.72,top(2.8)+.66,y],[3.8,.76,top(3.8)+.6,y],[5.4,.62,top(5.4)+.38,y],[7.2,.3,top(7.2)+.1,y-.05],[7.9,.05,top(7.9)+.02,y-.1]]);
 c.hull(cb,F,{id,c:C.w,cap1:0,step:lite?1:.25,nose:.8});
 const gl=part("glass","Cockpit glass",1,[0,1.2,0],{bare:1}),pn=(s0,s1,t0,t1)=>c.skin(gl,F,s0,s1,t0,t1,LG,.02);pn(1.45,2.05,3,40);pn(2.15,2.85,44,68);pn(1.6,2.05,46,68);pn(2.98,3.5,46,68);
 // outer wings
 two(g=>{const m=part("wing"+RL(g),side(g)+" outer wing",1,[0,0,g*5]),z2=[3.7,4.4,5.1,5.7,7.2,8.8,10.4,11.5],Q=z2.map(sec);Q.push([hs,hs*T+.55,TE(hs)-.15,y,.1]);c.lift(m,Q,{id,ub:1.25,g,n:lite?1:2,el:[[.82,5.9,8.6],[.82,8.75,11.3,1],[.9,3.9,5.5,1]]})});
 // engines under low humps, mouths cut to match the wing's edges
 two(g=>{const ez=2.02,h=part("housing"+RL(g),side(g)+" engine housing",1,[0,1.5,0]),G=form([[3.35,.62,top(3.35,ez)+.3,y,5],[4.1,.68,top(4.1,ez)+.38,y,4],[5.6,.68,top(5.6,ez)+.36,y,3.2],[7.1,.58,top(7.1,ez)+.13,y-.05,2.8],[7.7,.5,top(7.7,ez)+.04,y-.1,2.6]],g*ez);c.hull(h,G,{id,c:C.w,cap0:K.black,in0:[.07,.4],lip:C.d,cap1:0,step:lite?1.4:.35,shear:s=>[0,g*T*cl(1-(s-3.35)/1.6,0,1)]});
  const e=part("engine"+RL(g),side(g)+" engine exhaust",2,[-2.5,0,0],{bare:1});c.onlift(e,W,[[7.35,g*(ez-.42)],[8.75,g*(ez-.34)],[8.75,g*(ez+.34)],[7.35,g*(ez+.42)]],"#4A4641",.05,I(),lite?2:5);c.onlift(e,W,[[7.35,g*(ez-.36)],[7.75,g*(ez-.36)],[7.75,g*(ez+.36)],[7.35,g*(ez+.36)]],K.black,.07,I(),2);M.spot("eng"+RL(g),side(g)+" engine","engine",[X(5.6),y,g*ez],3)});
 const bay=part("bay","Bomb bay doors",1,[0,-1.2,0]);two(g=>c.onlift(bay,W,[[3.5,g*.04],[6.9,g*.04],[6.9,g*.72],[3.5,g*.72]],C.c,-.02,I(),lite?2:5));M.spot("bay","Bomb bay","bomb",[X(5.2),W.bot(5.2,0),0],4);
 const b=part("boom","Test boom",2,[2,0,0],{bare:1});c.rod(b,[-1.5,y],[.15,y],.03,K.steelD);if(!lite){c.rod(b,[-1.1,y,.11],[-1.1,y,-.11],.012,K.steelD);c.rod(b,[-1.1,y-.11,0],[-1.1,y+.11,0],.012,K.steelD)}
 const ng=part("nosegear","Nose wheel",2,[0,-1.5,0],{bare:1});c.gear(ng,2.1,0,y-.2,{r:.3,n:2,gap:.26,w:.16,brace:-.6,door:1,dc:C.b});two(g=>{const m=part("gear"+RL(g),side(g)+" main wheels",2,[0,-1.5,0],{bare:1});c.gear(m,5.9,g*2.1,y-.15,{r:.42,n:2,gap:.4,w:.24,brace:.9,door:"out",dc:C.b})})};

// ---------- a body made of flat strips: rows of corners from the top middle to the bottom middle, the same number in each ----------
function strips(m,X,rows,c,o={}){const J=rows[0].p.length,id=o.ids||[...Array(J+1)].map(()=>[I(),I()]),P=(i,j,g)=>[X(rows[i].s),rows[i].p[j][1],g*rows[i].p[j][0]],col=j=>Array.isArray(c)?c[j]:c,my=i=>(rows[i].p[0][1]+rows[i].p[J-1][1])/2;
 for(let i=o.i0||0;i<(o.i1||rows.length-1);i++){m.quad(P(i,0,1),P(i+1,0,1),P(i+1,0,-1),P(i,0,-1),col(0),id[0][0],[0,1,0]);m.quad(P(i,J-1,1),P(i+1,J-1,1),P(i+1,J-1,-1),P(i,J-1,-1),col(J),id[J][0],[0,-1,0]);
  two(g=>{for(let j=0;j<J-1;j++)m.quad(P(i,j,g),P(i+1,j,g),P(i+1,j+1,g),P(i,j+1,g),col(j+1),id[j+1][g>0?0:1],[0,(rows[i].p[j][1]+rows[i].p[j+1][1])/2-my(i),g*(rows[i].p[j][0]+rows[i].p[j+1][0])/2])})}
 const end=(i,d,co)=>{const n=[];for(let j=0;j<J;j++)n.push(P(i,j,1));for(let j=J-1;j>=0;j--)n.push(P(i,j,-1));poly(m,n,co,I(),[d,0,0])};if(o.cap0)end(0,1,o.cap0);if(o.cap1)end(rows.length-1,-1,o.cap1);
 return{ids:id,q:(i,j,g)=>[P(i,j,g),P(i+1,j,g),P(i+1,j+1,g),P(i,j+1,g)]}}
// ---------- RAH-66 Comanche ----------
MAKE.comanche=(M,P)=>{const C=pal({a:"#5B645C",b:"#4F5751",w:"#566058",w2:"#4D554F"}),c=ctx(M,P,13.2,C),{X,lite,part}=c,
 R=[[0,.1,1.2,.17,1.14,.22,1.02,.13,.86],[.35,.17,1.4,.32,1.3,.44,1.04,.24,.72],[.9,.2,1.54,.42,1.44,.62,1.1,.32,.62],[1.36,.23,1.84,.44,1.5,.72,1.18,.36,.6],[2.1,.26,2.36,.52,1.62,.85,1.27,.39,.6],[2.65,.28,2.63,.58,1.72,.93,1.33,.41,.6],[4.0,.3,2.75,.68,1.95,1.01,1.38,.44,.62],[4.45,.34,2.72,.8,2.12,1.03,1.4,.46,.66],[6.2,.38,2.56,.84,2.1,1.03,1.42,.46,.78],[7.9,.28,2.2,.6,1.95,.8,1.46,.35,.9],[9.5,.19,2.07,.36,1.9,.5,1.5,.24,1.02],[10.6,.13,2.02,.24,1.87,.33,1.52,.17,1.1]].map(([s,a,b,d,e,f,g,h,i])=>({s,p:[[a,b],[d,e],[f,g],[h,i]]})),
 cc=[C.a,C.a,C.a,C.b,C.b];let S,ids;
 for(const[id,n,a,b,d]of[["nose","Nose",0,3,3],["cabin","Cockpit section",3,6,1.5],["mid","Center body",6,9,0],["boom","Tail boom",9,11,-3]]){const m=part(id,n,0,[d,0,0]);S=strips(m,X,R,cc,{i0:a,i1:b,ids,cap0:a?0:C.a});ids=S.ids}
 const mid=M.parts[2].m;
 // glass: one behind the other, gunner's seat at the back
 const gl=part("glass","Cockpit glass",2,[0,1.5,0],{bare:1}),G1=K.glass;two(g=>{const o=[.3,.5,g];plate(gl,S.q(3,0,g),[[.14,.1],[.97,.1],[.97,.92],[.3,.86]],.028,G1,I(),o);plate(gl,S.q(4,0,g),[[.03,.1],[.9,.1],[.9,.92],[.03,.92]],.028,G1,I(),o);plate(gl,S.q(5,0,g),[[.04,.1],[.5,.1],[.5,.9],[.04,.9]],.028,G1,I(),o);plate(gl,S.q(5,0,g),[[.54,.1],[.97,.1],[.97,.8],[.54,.9]],.028,G1,I(),o)});
 {const t=(i,u0,u1)=>{const a=R[i],b=R[i+1],f=(u,g)=>[X(lerp(a.s,b.s,u)),lerp(a.p[0][1],b.p[0][1],u)+.028,g*lerp(a.p[0][0],b.p[0][0],u)*.8];gl.quad(f(u0,1),f(u1,1),f(u1,-1),f(u0,-1),K.glass,I(),[.5,1,0])};t(3,.14,.97);t(4,.03,.9);t(5,.04,.95)}
 // rotor tower, engine cheeks with their dark mouths
 const tw=part("tower","Gearbox cover",1,[0,1.6,0]);strips(tw,X,[[3.95,.1,2.78,.2,2.74,.26,2.5],[4.2,.2,3.0,.34,2.88,.44,2.4],[5.85,.2,3.03,.36,2.9,.46,2.4],[6.55,.14,2.66,.28,2.56,.4,2.3],[7.7,.03,2.24,.06,2.22,.1,2.1]].map(([s,...p])=>({s,p:[[p[0],p[1]],[p[2],p[3]],[p[4],p[5]]]})),C.a,{cap0:C.a});
 two(g=>{const m=part("cheek"+RL(g),side(g)+" engine cover",1,[0,1,g*1.5]),q=[[4.35,.6,2.5,.96,2.3,1.02,2.06,.84,1.86],[5.5,.6,2.52,1.02,2.3,1.07,2.02,.9,1.84],[6.9,.5,2.38,.72,2.22,.8,2.02,.74,1.88],[7.5,.4,2.2,.5,2.14,.56,2.04,.52,1.96]].map(([s,...p])=>({s,p:[0,2,4,6].map(i=>[p[i],p[i+1]])})),J=4,Pt=(i,j)=>[X(q[i].s),q[i].p[j][1],g*q[i].p[j][0]];for(let j=0;j<J-1;j++){const id=I();for(let i=0;i<3;i++)m.quad(Pt(i,j),Pt(i+1,j),Pt(i+1,j+1),Pt(i,j+1),C.a,id,[0,1.1-j,g])}
  const e=part("engine"+RL(g),side(g)+" engine intake",2,[1.5,0,0],{bare:1}),F=[0,1,2,3].map(j=>Pt(0,j)),mc=[0,1,2].map(k=>F.reduce((a,p)=>a+p[k],0)/4);poly(e,F,C.d,I(),[1,0,0]);poly(e,F.map(p=>p.map((v,k)=>lerp(mc[k],v,.84)+(k?0:.012))),K.black,I(),[1,0,0]);M.spot("eng"+RL(g),side(g)+" engine","engine",[X(5.6),2.1,g*.8],3)});
 // exhaust slots along the tail boom, hidden under its edge
 const sl=part("slots","Exhaust slots",2,[0,0,0],{bare:1});two(g=>{for(const[i,a,b]of[[8,.35,.97],[9,.03,.9]])plate(sl,S.q(i,2,g),[[a,.06],[b,.06],[b,.24],[a,.24]],.012,K.black,I(),[0,-.6,g])});
 // weapons bay doors, in the lower sides
 two(g=>{const m=part("door"+RL(g),side(g)+" weapons bay door",1,[0,-.6,g*1.5]),q=S.q(7,2,g),o=[0,-.6,g];plate(m,q,[[.02,.1],[.96,.1],[.96,.8],[.02,.8]],.015,C.d,I(),o);plate(m,q,[[.04,.14],[.94,.14],[.94,.76],[.04,.76]],.03,C.b,I(),o);if(!lite)plate(m,q,[[.04,.43],[.94,.43],[.94,.45],[.04,.45]],.04,C.d,I(),o);M.spot("bay"+RL(g),side(g)+" weapons bay","bay",[X(5.3),1.1,g*.9],3)});
 if(!lite)two(g=>{for(const s of[[6,1],[9,1],[9,2]])plate(s[0]>8?M.parts[3].m:M.parts[2].m,S.q(s[0],s[1],g),[[.02,.02],[.05,.02],[.05,.98],[.02,.98]],.012,C.d,I(),[0,.2,g])});
 // nose sensors and the gun in its chin fairing
 const se=part("sensors","Nose sensors",2,[1.5,.5,0],{bare:1});strips(se,X,[[.28,.17,1.42,.22,1.32],[.5,.2,1.64,.27,1.36],[.86,.17,1.66,.27,1.44],[1.02,.12,1.56,.2,1.48]].map(([s,...p])=>({s,p:[[p[0],p[1]],[p[2],p[3]]]})),C.b,{cap0:C.b,cap1:C.b});if(!lite)for(const z of[-.08,.09])capd(se,[X(.385),1.5,z],[1,.9,0],.055,K.glass,I(),10);M.spot("sensor","Nose sensors","sensor",[X(.6),1.6,0],3);
 const gn=part("gun","Chin gun",2,[1,-.8,0],{bare:1});strips(gn,X,[[.95,.13,.7,.15,.5,.1,.42],[1.3,.2,.72,.22,.46,.15,.36],[2.3,.2,.72,.21,.46,.14,.38],[3,.1,.66,.1,.6,.06,.58]].map(([s,...p])=>({s,p:[[p[0],p[1]],[p[2],p[3]],[p[4],p[5]]]})),C.b,{cap0:C.d});for(const q of lite?[[0,0]]:[[0,.028],[.025,-.014],[-.025,-.014]])c.rod(gn,[-.28,.5+q[1],q[0]],[1.1,.5+q[1],q[0]],lite?.03:.02,"#33393E");M.spot("gun","Chin gun","gun",[X(1.3),.5,0],3);
 // tail: everything leans a few degrees, so it is built around the middle of the fan
 const s0=11.72,y0=1.79,Xl=s=>s0-s,at={at:[X(s0),y0,0],tilt:5},N=lite?20:44,r=.79;
 {const m=part("shroud","Tail fan housing",1,[-2,0,0],at),O=[[10.0,1.3],[10.2,1.98],[10.85,2.62],[12.5,2.62],[12.78,2.4],[13.2,1.73],[12.78,1.12],[12.2,.94],[11.2,.92],[10.2,1.08]].map(([s,y])=>[Xl(s),y-y0]),ray=a=>{const dx=Math.cos(a),dy=Math.sin(a);let b=9;for(let i=0;i<O.length;i++){const[p,q]=O[i],[u,v]=O[(i+1)%O.length],ex=u-p,ey=v-q,d=dx*ey-dy*ex;if(Math.abs(d)<1e-9)continue;const t=(p*ey-q*ex)/d,w=(p*dy-q*dx)/d;if(t>0&&w>=-1e-6&&w<=1+1e-6)b=Math.min(b,t)}return b},A=[];for(let i=0;i<=N;i++)A.push(i/N*TAU);
  const cs=A.map(a=>ray(a)),row=(f,z)=>A.map((a,i)=>{const q=f(cs[i]),b=Math.cos(a)>.75?1:0;return[q*Math.cos(a),q*Math.sin(a),z*(b&&q>r*1.2?1.5:1)]}),sh=[[q=>r,.24],[q=>r*1.1,.27],[q=>lerp(r*1.1,q,.55),.22],[q=>q,.1]];
  const rows=[...sh.map(([f,z])=>row(f,z)),...sh.slice().reverse().map(([f,z])=>row(f,-z))];m.grid(rows,()=>[0,0,0],()=>C.a,I());m.grid([row(()=>r,-.24),row(()=>r,.24)],()=>[0,0,0],()=>"#3A4140",I());
  for(let i=0;i<(lite?3:7);i++){const a=i/(lite?3:7)*TAU+.3;rod(m,[0,0,-.16],[r*Math.cos(a),r*Math.sin(a),-.16],.028,C.d,I(),5)}
  const f=part("fan","Tail fan",2,[0,0,2],{...at,spin:"z",rps:4,bare:1});rotor(f,{R:r*.97,n:8,ax:"z",c:.17,cut:.22,u:.08,lite,hub:"rigid",dome:.19,tw:[26,12],tb:2,th:.1,tip:"sq",droop:0});
  finny(part("fin","Tail fin",1,[0,1.6,0],at),Xl,[[2.55,10.8,12.56,.1],[2.66,10.92,12.58,.1],[3.8,12.18,13.03,.09]],{up:-y0,c:C.a},C,lite);
  const t=part("tailplane","Tailplane",1,[-.5,1.6,0],at);Air.wing(t,Xl,[[0,12.14,13.05,3.82],[1.4,12.2,13.02,3.82]].map(([z,le,te,y])=>({z,le,te,y:y-y0,t:.1*(te-le)})),C,{tip:"flat",lite,ail:[.72,.3,1.3]})}
 // main rotor: five blades with swept tips under a flat dome
 const mt=part("mast","Rotor mast",2,[0,1.5,0],{bare:1});turn2(mt,[X(4.8),2.95,0],[[0,.34],[.1,.3],[.22,.2],[.5,.16]],lite?8:16);
 const ro=part("rotor","Main rotor",2,[0,3.4,0],{at:[X(4.8),3.4,0],spin:"y",rps:-1.9,bare:1});rotor(ro,{R:6.1,n:5,c:.34,cut:.15,u:.13,lite,hub:"dome",dome:.76,dc:"#5E676B",tip:"para",ph:.1,th:.14,tw:[9,2],droop:.012,H:.5,tipc:0});
 // it sits tail low on a small tail wheel
 two(g=>{const m=part("gear"+RL(g),side(g)+" main wheel",2,[0,-1,0],{bare:1});Air.wheel(m,X(3.56),.32,g*1.09,.32,.1);c.rod(m,[3.56,.32,g*1.09],[3.56,.32,g*.94],.05,K.steelD);c.rod(m,[3.56,.32,g*.95],[3.1,.95,g*.62],.055);c.rod(m,[3.56,.34,g*.95],[3.95,.95,g*.64],.035,K.steelD)});
 const tg=part("tailwheel","Tail wheel",2,[0,-1,0],{bare:1});Air.wheel(tg,X(10.77),.59,0,.18,.06);two(g=>c.rod(tg,[10.77,.59,g*.1],[10.5,.9,g*.1],.02));c.rod(tg,[10.5,.9,0],[10.35,1.12,0],.045);M.pivot=[X(3.56),0];M.pitch=Math.atan2(.41,10.77-3.56)/RAD};
// a turned shape standing up. pr: [height, radius]
const turn2=(m,o,pr,n,c="#596269",id=I())=>{m.grid(pr.map(([h,r])=>[...Array(n+1)].map((_,j)=>{const a=j/n*TAU;return[o[0]+r*Math.cos(a),o[1]+h,o[2]+r*Math.sin(a)]})),i=>[o[0],o[1]+pr[i][0],o[2]],()=>c,id)};

// ---------- X-48B: a six meter model of a blended wing ----------
MAKE.bwbx=(M,P)=>{const C=pal({a:"#DBDFE1",b:"#4E5F72",w:"#DBDFE1",w2:"#52647A",s:"#4C5D6E",c:"#B9C2C8"}),c=ctx(M,P,4.15,C),{X,lite,part}=c,y=.9,id=I(),sec=z=>{const a=Math.abs(z);return[z,LE(a),TE(a),YY(a),TK(a)]},
 LE=curve([[0,0],[.1,.035],[.22,.13],[.4,.42],[.7,1.1],[1.02,1.84],[1.25,2.14],[1.6,2.45],[2.97,3.6]]),TE=curve([[0,3.86],[.8,3.85],[1.1,3.77],[1.45,3.6],[1.75,3.52],[2.1,3.62],[2.97,4.02]]),TK=curve([[0,.7],[.25,.66],[.5,.58],[.8,.42],[1.05,.3],[1.4,.19],[1.8,.125],[2.97,.05]]),YY=curve([[0,y],[1,y+.02],[1.6,y+.05],[2.97,y+.13]]);
 const mid=part("center","Center body",0,[0,1,0]),zs=[0,.05,.1,.16,.22,.32,.45,.6,.8],W=c.lift(mid,[...zs.slice(1).reverse().map(z=>sec(-z)),...zs.map(sec)],{id,ub:1.2,tip:0,rib:1,n:lite?1:2,el:[[.92,.02,.38],[.92,.42,.78,1]]});
 const sh={};two(g=>{const m=part("shoulder"+RL(g),side(g)+" body side",0,[0,0,g*1.2]);sh[g]=c.lift(m,[.8,.9,1.02,1.15,1.3].map(sec),{id,ub:1.2,tip:0,g,n:lite?1:3,el:[[.88,.84,1.26]]});const w=part("wing"+RL(g),side(g)+" wing",1,[0,0,g*1.8]);c.lift(w,[1.3,1.6,1.9,2.3,2.7,2.97].map(sec),{id,ub:1.2,g,n:lite?1:3,el:[[.74,1.34,1.82],[.74,1.86,2.34,1],[.74,2.38,2.9]]});
  // winglets with rudders
  const f=part("winglet"+RL(g),side(g)+" winglet",1,[0,.8,g*.6]);c.fin(f,[[y+.11,3.6,4.02,.09],[y+.2,3.68,4.06,.08],[y+.78,4.02,4.26,.08]],{x:g*2.95,g,lean:14,c:C.a,h:[[y+.11,3.86],[y+.78,4.17]],r:[y+.2,y+.74]})});
 // painted cockpit windows on the nose
 const gl=part("glass","Painted cockpit windows",2,[.5,.4,0],{bare:1});two(g=>{const id=I();c.onlift(gl,W,[[.05,g*.008],[.13,g*.008],[.145,g*.088],[.075,g*.088]],K.glass,.006,id,3);c.onlift(gl,W,[[.085,g*.1],[.155,g*.1],[.2,g*.155],[.14,g*.16]],K.glass,.006,id,3);c.onlift(gl,W,[[.155,g*.168],[.215,g*.163],[.28,g*.2],[.225,g*.208]],K.glass,.006,id,3)});
 // three little jets on stalks over the back edge
 for(const[i,z]of[[0,0],[1,.66],[-1,-.66]]){const nm=i?side(i)+" engine":"Middle engine",t=i?RL(i):"C",s=3.16,ey=y+.5,n=lite?10:22,m=part("pod"+t,nm+" housing",1,[0,.9,0]);turn(m,X,[[s+.03,.135],[s,.15],[s+.02,.165],[s+.14,.182],[s+.5,.18],[s+.86,.125]],ey,z,C.a,n);turn(m,X,[[s+.86,.125],[s+.84,.108],[s+.6,.1]],ey,z,K.steelD,n);beam(m,X,[[s+.2,ey-.14],[s+.78,ey-.12],[s+.7,W.top(s+.7,z)-.03],[s+.08,W.top(s+.08,z)-.03]],[.025,.035,z],C.a);
  const f=part("fan"+t,nm,2,[.8,0,0],{at:[X(s+.1),ey,z],spin:"x",rps:4,bare:1});capd(f,[-.03,0,0],[1,0,0],.145,K.black,I(),n);FTR.t.vanes(f,0,.04,.135,lite?7:11,K.fan2,K.fan,{tw:.3});turn(f,v=>-v,[[-.05,.004],[-.02,.035],[.02,.045]],0,0,K.steel,10);capd(f,[-(.62),0,0],[-1,0,0],.1,K.black,I(),n);M.spot("eng"+t,nm,"engine",[X(s+.4),ey,z],1)}
 // two long air data booms from the front edges, aerials, wheels on fixed legs
 const b=part("booms","Air data booms",2,[1,0,0],{bare:1});two(g=>{c.rod(b,[1.05,YY(1),g*1.02],[2.0,YY(1),g*1.02],.022,"#C9CED2");c.rod(b,[.82,YY(1),g*1.02],[1.06,YY(1),g*1.02],.009,K.steelD)});
 if(!lite){const a=part("aerials","Aerials",2,[0,.5,0],{bare:1});for(const[s,z]of[[1.3,0],[2.1,.2],[2.1,-.2]])c.rod(a,[s,W.top(s,z)-.01,z],[s+.05,W.top(s,z)+.09,z],.008,K.steelD)}
 const leg=(id,nm,s,z,r,top,ts)=>{const m=part(id,nm,2,[0,-.6,0],{bare:1});Air.wheel(m,X(s),r,z,r,r*.32);two(k=>c.rod(m,[s,r,z+k*r*.45],[s-.02,r*2.3,z+k*r*.45],.014));c.rod(m,[s-.02,r*2.25,z-r*.5],[s-.02,r*2.25,z+r*.5],.018);c.rod(m,[s-.02,r*2.25,z],[ts,top,z],.028)};leg("nosegear","Nose wheel",.52,0,.11,W.bot(.45,0)+.04,.45);two(g=>leg("gear"+RL(g),side(g)+" main wheel",2.35,g*.42,.15,W.bot(2.1,.42)+.04,2.1))};

// ---------- SR-72, after its maker's pictures: one long body, two box engines under the wing, one big fin ----------
MAKE.hyper=(M,P)=>{const C=pal({a:"#565E65",b:"#4A5158",w:"#656E75",w2:"#4D545B"}),c=ctx(M,P,33.5,C),{X,lite,part}=c,
 F=manta([[0,.02,2.5,2.53,2.47,.8],[1,.17,2.5,2.68,2.4,.6],[3.5,.52,2.55,3.05,2.32,.5],[7,.88,2.6,3.45,2.22,.48],[11,1.18,2.65,3.8,2.12,.5],[16,1.38,2.7,4,2.08,.6],[21,1.36,2.75,3.98,2.12,.7],[25,1.1,2.8,3.78,2.25,.85],[28.5,.68,2.9,3.48,2.5,1],[31,.34,3,3.26,2.8,1],[33.5,.03,3.08,3.11,3.05,1]]),id=I(),id2=I();
 for(const[i,n,a,b,d]of[["nose","Nose",0,5,5],["front","Front body",5,12.5,3],["mid","Center body",12.5,20,0],["rear","Rear body",20,27,-3],["tail","Tail spike",27,33.5,-6]]){const m=part(i,n,0,[d,0,0]);mantaSkin(m,X,F,a,b,C,lite,{id,id2,nose:a?0:2})}
 if(!lite)for(const[k,s]of[[0,2.2],[1,5],[1,8.6],[2,12.5]])mantaPatch(M.parts[k].m,X,F,[[s-.03,-F.w(s)*.97],[s+.03,-F.w(s)*.97],[s+.03,F.w(s)*.97],[s-.03,F.w(s)*.97]],C.d,.012,I(),12);
 // the wing starts as a narrow shelf and opens out halfway back
 two(g=>{const m=part("wing"+RL(g),side(g)+" wing",1,[0,0,g*5]);c.wing(m,[[.4,5.6,25.6,2.66,.016],[.75,6.85,25.55,2.66,.017],[3.28,15.7,25.3,2.7,.026],[6.1,21.65,24.25,2.74,.04],[6.27,22.3,24.1,2.74,.045]],{side:g,ail:[.88,3.2,5.8]})});
 // engines: a hump on top, a square duct with a slanted mouth below
 two(g=>{const z=g*1.98,h=part("hump"+RL(g),side(g)+" engine hump",1,[0,2,0]);c.hull(h,form([[13.6,.05,2.84,2.6],[16,.4,3.12,2.5,2.2],[20,.8,3.52,2.4,2.3],[24.5,.92,3.6,2.2,2.6],[27.4,.9,3.34,2.1,4],[28.5,.84,3.16,2.0,6]],z),{c:C.a,cap1:0,step:lite?2.4:.6,nose:2});
  const d=part("duct"+RL(g),side(g)+" engine duct",1,[0,-1.6,0]),D=form([[16.9,.92,2.68,1.3,9],[19,.97,2.68,1.18,8],[24,.97,2.66,1.18,7],[27.2,.9,2.8,1.38,7],[28.5,.84,2.95,1.62,7]],z);c.hull(d,D,{c:C.b,cap0:K.black,in0:[.06,1.4],lip:C.d,cap1:0,step:lite?2.4:.6,shear:s=>[-1.5*cl(1-(s-16.9)/3,0,1),0]});
  const e=part("engine"+RL(g),side(g)+" engine nozzle",2,[-4,0,0],{bare:1});c.hull(e,form([[28.3,.78,3.08,1.7,7],[28.95,.74,2.96,1.84,8]],z),{c:"#55504B",cap0:0,cap1:K.black,in1:[.1,.5],lip:"#625C55",step:.3});M.spot("eng"+RL(g),side(g)+" engine","engine",[X(23),2.2,z],6)});
 const fn=part("fin","Fin and rudder",1,[0,5,0]);c.fin(fn,[[3.3,19.3,29.4,.04],[3.95,20.6,29.3,.05],[7.3,25.6,28.7,.045]],{h:[[3.9,26.9],[7.3,27.9]],r:[4.05,7.1]});
 const sn=part("sensor","Sensor window",2,[0,-1,0],{bare:1});mantaPatch(sn,X,F,[[9.6,-.34],[11.2,-.34],[11.2,.34],[9.6,.34]],K.glass,-.03,I(),4);M.spot("sensor","Sensor bay","camera",[X(10.4),F.b(10.4),0],5);
 const ng=part("nosegear","Nose wheels",2,[0,-2,0],{bare:1});c.gear(ng,8.2,0,2.3,{r:.42,n:2,gap:.42,w:.26,brace:1.3,door:1,dc:C.b});two(g=>{const m=part("gear"+RL(g),side(g)+" main wheels",2,[0,-2,0],{bare:1});c.gear(m,20.6,g*3.35,2.65,{r:.5,n:2,rows:2,base:1.15,gap:.5,w:.3,brace:1.4,door:"out",dc:C.w2})})};
// ---------- airliners: a round body with its windows, doors and flight deck, in four sections ----------
const WHITE=pal({a:"#DCE1E4",b:"#AAB5BE",w:"#BEC7CE",w2:"#AEB8C1",s:"#3F5569",d:"#AEB8C0",c:"#ABB6BF",e:"#98A4AD"});
// S: {L, w, h body width and height, g height of its bottom, nose, T tail shape, win [from, to, height], doors [..]}. a, b: where the middle section starts and ends
function cabin(c,S,z,a,b,tag="",word=""){const{M,X,C,lite}=c;S.cb=C.b;const F=shape(S,z),cuts=[0,F.q*1.6,a,b,F.e],nm=["Nose","Front body","Center body","Rear body"],low=s=>word?word+s.toLowerCase():s,pt=nm.map((n,i)=>M.part("body"+tag+i,low(n),0,[[S.L*.22,0,0],[S.L*.12,0,0],[0,-2,0],[-S.L*.2,0,0]][i])),get=s=>{for(let i=3;i>0;i--)if(s>cuts[i])return pt[i];return pt[0]};
 jhull(F,X,C,get,cuts,lite,[I(),I(),I()]);cockpit(pt[0],X,F,lite);const yw=S.g+S.win[2]*S.h,wn=S.wn||[.27,.38,.54],id=I(),k=lite?2:1,D=S.doors||[];for(let s=S.win[0];s<=S.win[1];s+=wn[2]*k){if(D.some(d=>Math.abs(s-d)<.8))continue;two(g=>Air.patch(get(s),X,F,s-wn[0]*(lite?.8:.5),s+wn[0]*(lite?.8:.5),yw-wn[1]/2,yw+wn[1]/2,K.glass,g,id,.03))}
 if(!lite)for(const s of D)Air.door(get(s),X,F,s,yw-1.05,yw+.75,.84,{c:mix(C.a,"#8D98A2",.28),line:K.line,win:1});
 if(S.line!==0){const ci=I(),y1=yw-wn[1]/2-.3,s1=S.lineEnd||S.win[1]+1.6;for(let i=0;i<4;i++){const p=Math.max(F.q*.75,cuts[i]),q=Math.min(s1,cuts[i+1]);for(let s=p;s<q-.01;){const e=Math.min(q,s+(lite?1.6:s<2*F.q?.5:1.5));two(g=>Air.patch(pt[i],X,F,s,e,y1-.13,y1,C.s,g,ci,.03));s=e}}}
 if(!lite){hoop(pt[0],X,F,F.q*.36,.04,K.line,I());blade(get(F.q*1.9),X,F.q*1.9,F.top(F.q*1.9)-.03,z,.34,C.b);blade(get(S.L*.4),X,S.L*.4,F.top(S.L*.4)-.03,z,.34,C.b);blade(get(F.q*2.2),X,F.q*2.2,F.bot(F.q*2.2)+.03,z,-.28,C.b)}
 return{F,get,pt}}
// colors of a wing: pale front edge, flaps and ailerons a shade darker
const wcol=(c,o)=>{const{C,lite}=c,i0=I(),iS=I(),iF=I(),iA=I(),iP=I(),iT=I(),pale=mix(C.w,"#E6EAED",.55);return(f,u,up)=>u>o.hs+.01?[f<.07?pale:C.s,f<.07?iS:iT]:f<.07?[pale,iS]:!lite&&o.fl&&f>.77&&o.fl.some(([a,b])=>u>a&&u<b)?[C.c,iF]:!lite&&o.ail&&f>.77&&u>o.ail[0]&&u<o.ail[1]?[C.c,iA]:!lite&&o.sp&&up&&f>.62&&f<.75&&o.sp.some(([a,b])=>u>a&&u<b)?[mix(C.w,C.c,.5),iP]:[up?C.w:C.w2,i0]};
// a ducted fan in its housing. pyl: a function that adds what it hangs from
function engine(c,E,id,nm,s,y,z,pyl,o={}){const{M,X,C,lite,P}=c,p=Air.pod(E,C,{lite,yr:P.yr}),m=M.part("pod"+id,nm+" housing",1,o.from||[5,0,0]);if(pyl)pyl(m);merge(m,p.cowl,X(s),y,z);const f=M.part("fan"+id,nm+" and fan",2,[Math.max(3,E.L*1.1),0,0],{at:[X(s),y,z],spin:"x",rps:3,bare:1});merge(f,p.fan);merge(f,p.hot);M.spot("eng"+id,nm,"engine",[X(s+E.L*.5),y,z],E.D*2.2)}
const fairing=(c,F,S,a,b,hi)=>{const m=c.M.part("fair"+(F.z>0?"R":F.z<0?"L":""),hi?"Wing root cover":"Belly fairing",1,[0,hi?3:-2,0]),{X,C,lite}=c,U=[[0,0],[.05,.42],[.13,.8],[.25,1],[.72,1],[.86,.82],[.95,.45],[1,0]],id=I(),N=lite?6:12,H=S.h;two(s=>m.grid(U.map(([u,k])=>{const q=lerp(a,b,u),r=[],hw=F.W*(hi?lerp(.5,.76,k):lerp(.84,1.07,k)),yc=S.g+(hi?.8:.3)*H,dp=lerp(.1*H,.345*H,k),ut=hi?lerp(.14*H,.3*H,k):lerp(.06*H,.2*H,k);for(let j=0;j<=N;j++){const t=hi?j/N*Math.PI/2:-Math.PI/2+j/N*Math.PI*.82,co=Math.cos(t),n=Math.sin(t);r.push([X(q),yc+(n<0?dp:ut)*sg(n)*Math.pow(Math.abs(n),.84),F.z+s*hw*Math.pow(Math.max(0,co),.64)])}return r}),i=>[X(lerp(a,b,U[i][0])),S.g+(hi?.75:.3)*H,F.z],()=>hi?C.a:C.b,id))};

// ---------- D8: a wide double-bubble body, two engines sunk in its flat tail between two fins ----------
MAKE.d8x=(M,P)=>{const C=WHITE,c=ctx(M,P,35.5,C),{X,lite,part}=c,S={L:35.5,w:5.4,h:4.1,g:1.3,n:2.35,nose:"d8",nk:1,end:-.9,T:{b:13.5,t:8,yt:3.3,yb:2.85,w:7,e:.88},win:[5.7,25.4,.62],doors:[4.9,13.6,26.2],wn:[.3,.42,.56]},g0=S.g,hs=18,xw=14.3,
 {F}=cabin(c,S,0,13,21.5),Wy=z=>g0+.15*S.h+Math.tan(4.5*RAD)*Math.max(0,z-2.6),
 W={le:[[0,0],[hs,4.5]],te:[[0,5.3],[4.2,5.2],[hs,5.75]]},Q=secs(W,{s0:xw,y:Wy,at:[3,6.5,6.7,11.5,11.8,16.8],n:lite?6:16,tr:.14,tt:.1,round:.35}).map(q=>({...q,a:q.z>2.6?4.5:0})),wc=wcol(c,{hs,fl:[[3,6.5],[6.7,11.5]],ail:[11.8,16.8],sp:[[3.4,6.3],[7,11.2]]});
 two(s=>{const m=part("wing"+RL(s),side(s)+" wing",1,[0,-1,s*7]);surf(m,X,Q,wc,{g:s,ph:lite?6:11});if(!lite)for(const z of[5.2,8.8,12.2]){const e=xw+lin(W.te)(z);blob(m,X,e-1.9,e+.5,Wy(z)-.32,s*z,.13,.2,C.w2,{n:8,drop:.1})}});
 fairing(c,F,S,12.6,21.6);
 // the tail: two fins carrying one long tailplane
 const ft=g0+7.35,zf=2.34,fl=lin([[3,29.5],[3.5,30],[7.35,32.35]]),fe=lin([[3,34.45],[7.35,35.1]]),i1=I(),i2=I(),i3=I();
 two(s=>{const m=part("fin"+RL(s),side(s)+" fin",1,[0,4,0]),q=[];for(let i=0;i<=(lite?4:10);i++){const y=lerp(3,7.35,i/(lite?4:10));q.push({s:fl(y),c:fe(y)-fl(y),y:g0+y,z:zf+(y-3)*.05,t:.105*(fe(y)-fl(y)),a:87,u:y})}surf(m,X,q,(f,u)=>!lite&&f>.7&&u>3.9&&u<6.9?[mix(C.s,"#22282D",.18),i2]:[C.s,i1],{g:s,ph:lite?5:10,up:1})});
 {const m=part("tailplane","Tailplane",1,[-1,4,0]),T={le:[[0,31.9],[2.5,31.95],[6.9,33.3]],te:[[0,35.05],[2.5,35.1],[6.9,34.95]]},q=secs(T,{s0:0,y:z=>ft+.02*z,at:[.3,6.5],n:lite?4:9,tr:.11,tt:.09,round:.4}),tc=wcol(c,{hs:6.9,ail:[.3,6.5]});two(s=>surf(m,X,q,tc,{g:s,ph:lite?5:9}))}
 // engines half sunk in the deck, so they swallow the slow air along the body
 const E={...Air.ENG.pw1500,D:2.06,L:3.7,f:1.66,n:18,lg:1,ch:0},ze=1.1,se=29.55,ye=g0+4.05;{const h=part("bed","Engine bed",1,[0,2,0]);c.hull(h,form([[30.34,2.13,ye+.06,g0+3,6],[30.6,2.16,ye+.12,g0+3,5],[32,2.14,ye+.02,g0+2.95,5],[33.4,2.05,ye-.45,g0+2.9,5],[34.2,1.95,g0+3.34,g0+2.9,5]]),{c:C.a,cap0:K.black,cap1:0,step:lite?1:.3});
  two(s=>{capd(h,[X(se+E.L*.17+.12),ye,s*ze],[1,0,0],E.f*.49,K.black,I(),lite?14:28);engine(c,E,RL(s),side(s)+" engine",se,ye,s*ze,null,{from:[3,2,0]})})}
 const ng=part("nosegear","Nose wheels",2,[0,-2,0],{bare:1});c.gear(ng,4.4,0,g0+.5,{r:.4,n:2,gap:.44,w:.26,brace:1,door:1,dc:C.b});two(s=>{const m=part("gear"+RL(s),side(s)+" main wheels",2,[0,-2,0],{bare:1});c.gear(m,18.4,s*3,g0+.55,{r:.56,n:2,gap:.66,w:.38,brace:1.1,door:"out",dc:C.b})});M.spot("sat","Antenna dome","antenna",[X(20),F.top(20),0],4)};

// ---------- box wing: the front wing turns up at the tips and comes back as a second wing through the fin ----------
MAKE.boxx=(M,P)=>{const C=WHITE,c=ctx(M,P,33,C),{X,lite,part}=c,S={L:33,w:3.6,h:3.8,g:1.55,nose:"b787",nk:1.05,end:-.5,T:{b:12,t:4.5,yt:3.3,yb:2.75,w:10,e:.14},win:[6,24.6,.63],doors:[4.9,15.9,25.5]},g0=S.g,{F}=cabin(c,S,0,10.6,19),
 zT=16.3,R=1.05,y1=3.45,y2=7.55,yr=7.35,d1=Math.atan2(y1-g0-.62,zT-R-1.8)/RAD,ac=n=>[...Array(n)].map((_,i)=>(i+1)/n),nA=lite?4:8,
 // front wing, its sections worked out by hand so it can run on round the corner
 xw=9.9,le=lin([[0,0],[zT-R,9.9]]),te=lin([[0,5.9],[4.6,6.5],[zT-R,11.8]]),FW=secs({le:[[0,0],[zT-R,9.9]],te:[[0,5.9],[4.6,6.5],[zT-R,11.8]]},{s0:xw,y:z=>g0+.62+Math.tan(d1*RAD)*Math.max(0,z-1.8),at:[2.3,5.4,5.6,10.4,10.7,14.6],n:lite?6:15,tr:.13,tt:.11}).map(q=>({...q,a:q.z>1.8?d1:0})),e0=FW[FW.length-1];
 for(const k of ac(nA)){const a=lerp(d1,90,k);FW.push({s:e0.s+.95*k,c:lerp(1.9,1.85,k),y:e0.y+R*(Math.cos(d1*RAD)-Math.cos(a*RAD)),z:e0.z+R*(Math.sin(a*RAD)-Math.sin(d1*RAD)),t:.19,a,u:zT+k})}
 const fe=FW[FW.length-1],RW=secs({le:[[0,0],[zT-R,-3.4]],te:[[0,3.1],[zT-R,-1.55]]},{s0:28.6,y:z=>lerp(y2,yr,z/(zT-R)),at:[.7,14.4],n:lite?5:12,tr:.11,tt:.1}).map(q=>({...q,a:-.7})),r0=RW[RW.length-1],ex=fe.z-R;r0.z=ex;
 for(const k of ac(nA)){const a=lerp(0,-90,k);RW.push({s:r0.s-.75*k,c:lerp(r0.c,1.85,k),y:r0.y-R*(1-Math.cos(a*RAD)),z:ex-R*Math.sin(a*RAD),t:.18,a,u:zT+k})}const re=RW[RW.length-1];
 two(s=>{surf(part("wing"+RL(s),side(s)+" front wing",1,[0,-1,s*6]),X,FW,wcol(c,{hs:zT,fl:[[2.3,5.4],[5.6,10.4]],ail:[10.7,14.6],sp:[[2.6,5.2],[6,10]]}),{g:s,ph:lite?5:11,cap:0})});
 two(s=>{const m=part("join"+RL(s),side(s)+" wing tip fin",1,[0,1,s*4]),n=lite?3:7,q=[];for(let i=0;i<=n;i++){const k=i/n;q.push({s:lerp(fe.s,re.s,k),c:1.85,y:lerp(fe.y,re.y,k),z:lerp(fe.z,re.z,k),t:.19,a:90,u:k})}const i1=I();surf(m,X,q,()=>[C.s,i1],{g:s,ph:lite?5:10,cap:0,up:1})});
 two(s=>{surf(part("rear"+RL(s),side(s)+" rear wing",1,[-1,3,s*5]),X,RW,wcol(c,{hs:zT,fl:[[.9,7.2]],ail:[7.4,14.4]}),{g:s,ph:lite?5:10,cap:0})});fairing(c,F,S,9.4,18.6);
 // fin, with the rear wing running through it
 const fn=part("fin","Fin and rudder",1,[0,4,0]);{const fl=lin([[2.9,25],[4,26.4],[8.3,31.1]]),ft=lin([[2.9,32.1],[8.3,33]]),q=[],i1=I(),i2=I();for(let i=0;i<=(lite?4:12);i++){const y=lerp(2.9,8.3,i/(lite?4:12));q.push({s:fl(y),c:ft(y)-fl(y),y:g0+y,z:0,t:.1*(ft(y)-fl(y)),a:90,u:y})}surf(fn,X,q,(f,u)=>!lite&&f>.7&&u>4&&u<8&&Math.abs(u+g0-y2)>.5?[mix(C.s,"#22282D",.18),i2]:[C.s,i1],{ph:lite?5:10,up:1});blob(fn,X,27.5,32.6,y2,0,.3,.34,C.s,{n:lite?8:14})}
 // two engines hung from the rear wing, either side of the body
 const E={...Air.ENG.pw1500},ez=3.05,es=25.1,ey=y2-1.55;two(s=>engine(c,E,RL(s),side(s)+" engine",es,ey,s*ez,m=>Air.pylon(m,X,es+.9,es+3.4,ey+1.08,es+2.9,es+5,y2-.05,s*ez,.34,C.b)));
 const ng=part("nosegear","Nose wheels",2,[0,-2,0],{bare:1});c.gear(ng,4.2,0,g0+.5,{r:.38,n:2,gap:.42,w:.24,brace:1,door:1,dc:C.b});two(s=>{const m=part("gear"+RL(s),side(s)+" main wheels",2,[0,-2,0],{bare:1});c.gear(m,16.3,s*2.35,g0+.6,{r:.52,n:2,gap:.6,w:.34,brace:1,tz:s*1.9,door:"out",dc:C.b})})};

// ---------- twin body: two cabins under one very long wing, engines between them ----------
MAKE.twinx=(M,P)=>{const C=WHITE,c=ctx(M,P,27.5,C),{X,lite,part}=c,zc=5.3,S={L:27.5,w:3.1,h:3.3,g:1.15,nose:"a220",nk:1,end:-.5,T:{b:10,t:5,yt:3,yb:2.3,w:8.5,e:.14},win:[5.5,19.4,.62],doors:[4.5,20.2]},g0=S.g,B=[cabin(c,S,zc,9.4,16.2,"R","Right "),cabin(c,S,-zc,9.4,16.2,"L","Left ")],hs=23.5,xw=10.2,wy=g0+S.h*.93,
 Wy=z=>wy+Math.tan(1.5*RAD)*Math.max(0,z-zc),W={le:[[0,0],[zc,0],[hs,3.5]],te:[[0,4.1],[zc,4.1],[11.5,4.35],[hs,5]]},Q=secs(W,{s0:xw,y:Wy,at:[3.2,7.2,12.3,12.6,16.4,16.7,22.2],n:lite?7:18,tr:.14,tt:.11,round:.4}).map(q=>({...q,a:q.z>zc?1.5:0})),wc=wcol(c,{hs,fl:[[.1,3.2],[7.2,12.3],[12.6,16.4]],ail:[16.7,22.2],sp:[[7.6,12],[12.9,16.2]]}),cut=Q.findIndex(q=>q.z>=zc-.01);
 surfMid(c,part("wingC","Center wing",1,[0,4,0]),Q.slice(0,cut+1),wc);two(s=>surf(part("wing"+RL(s),side(s)+" outer wing",1,[0,2,s*8]),X,Q.slice(cut),wc,{g:s,ph:lite?6:11}));for(const b of B)fairing(c,b.F,S,9.3,15.6,1);
 // a fin on each body, joined along the top
 const fl=lin([[2.1,20.7],[3.2,22.2],[6.9,25.1]]),fe=lin([[2.1,26.9],[6.9,27.4]]),i1=I(),i2=I();two(s=>{const m=part("fin"+RL(s),side(s)+" fin",1,[0,4,0]),q=[];for(let i=0;i<=(lite?4:10);i++){const y=lerp(2.1,6.9,i/(lite?4:10));q.push({s:fl(y),c:fe(y)-fl(y),y:g0+y,z:0,t:.095*(fe(y)-fl(y)),a:90,u:y})}surf(m,X,q,(f,u)=>!lite&&f>.7&&u>3.5&&u<6.5?[mix(C.s,"#22282D",.18),i2]:[C.s,i1],{z:s*zc,ph:lite?5:10,up:1})});
 {const m=part("tailplane","Joined tailplane",1,[-1,4,0]),T={le:[[0,24.9],[zc,24.9],[7.6,25.7]],te:[[0,27.3],[zc,27.3],[7.6,27.3]]};surfMid(c,m,secs(T,{s0:0,y:()=>g0+6.9,at:[4.9,5.7,7.3],n:lite?4:9,tr:.11,tt:.1,round:.4}),wcol(c,{hs:7.6,ail:[.05,4.9]}),1)}
 // engines under the middle of the wing
 const E={...Air.ENG.leap,D:2.2,L:3.5,f:1.72},ez=1.5,es=8.5,ey=wy-1.55;two(s=>engine(c,E,RL(s),side(s)+" engine",es,ey,s*ez,m=>Air.pylon(m,X,es+.7,es+3.1,ey+.98,xw+.1,xw+2.7,wy-.05,s*ez,.3,C.b)));
 for(const[z,t]of[[zc,"Right body"],[-zc,"Left body"]]){const n=part("nosegear"+RL(z),t+" nose wheels",2,[0,-2,0],{bare:1});c.gear(n,3.8,z,g0+.45,{r:.34,n:2,gap:.38,w:.22,brace:.9,door:1,dc:C.b});const m=part("gear"+RL(z),t+" main wheels",2,[0,-2,0],{bare:1});c.gear(m,13.4,z,g0+.45,{r:.46,n:2,rows:2,base:1.1,gap:.9,w:.34,brace:1.1})}};
// a wing in one piece from side to side. closed: it has real tips
function surfMid(c,m,Q,col,closed){const Z=[...Q.slice(1).reverse().map(q=>({...q,z:-q.z,a:-(q.a||0),u:q.u})),...Q];surf(m,c.X,Z,col,{ph:c.lite?6:11,cap:closed?1:0,open:closed?1:0})}

// ---------- the clean sheet: a slender airliner with curved wings and a V tail ----------
MAKE.advx=(M,P)=>{const C=WHITE,c=ctx(M,P,41,C),{X,lite,part}=c,S={L:41,w:3.95,h:4.15,g:2.05,nose:"a350",nk:1.18,end:-.1,T:{b:17,t:13,yt:3.35,yb:3.05,w:16,e:.05},win:[7.6,29.5,.64],doors:[6.2,15.6,30.6],wn:[.34,.5,.6]},g0=S.g,{F}=cabin(c,S,0,14.2,24.5),hs=23.6,xw=14.2,
 // the front edge melts into the body, the tips sweep back to a point
 le=curve([[0,-.9],[1.9,.2],[3.2,1.9],[5.5,3.55],[9,5.3],[14,7.85],[19,10.5],[21.6,12.2],[23,13.75],[hs,15]]),te=curve([[0,8.5],[2.5,8.4],[6,8.3],[9.5,8.75],[14,10.3],[19,12.55],[21.6,13.95],[23,14.9],[hs,15.35]]),Wy=z=>{const d=Math.max(0,z-1.9);return g0+.72+.045*d+.0031*d*d},Zs=[...new Set([0,1,1.9,2.5,3.2,4.2,5.5,7,8.4,8.6,10.5,12.5,14.6,14.8,17,19,20.6,21.6,22.4,23,23.4,hs])].filter((z,i,a)=>!lite||i%2===0||i===a.length-1),
 Q=Zs.map(z=>({s:xw+le(z),c:te(z)-le(z),z,y:Wy(z),t:(te(z)-le(z))*lerp(.13,.085,z/hs),a:z>1.9?Math.atan(.045+.0062*(z-1.9))/RAD:0,u:z}));
 const wc=wcol(c,{hs:21.6,fl:[[2.5,8.4],[8.6,14.6]],ail:[14.8,20.6],sp:[[3.2,8.2],[8.9,14.2]]});two(s=>surf(part("wing"+RL(s),side(s)+" wing",1,[0,-1,s*8]),X,Q,wc,{g:s,ph:lite?6:11}));fairing(c,F,S,13.2,24.4);
 // V tail
 const i1=I(),i2=I(),ln=46;two(s=>{const m=part("tail"+RL(s),side(s)+" tail fin",1,[0,4,s*3]),n=lite?5:13,q=[],L0=7.9,a=curve([[0,34.1],[.5,34.75],[1.2,35.35],[4,37.3],[6.8,39.25],[7.5,40],[L0,40.75]]),b=curve([[0,39.6],[4,40.35],[6.8,40.9],[7.5,41.05],[L0,41.15]]);for(let i=0;i<=n;i++){const d=L0*Math.pow(i/n,.85);q.push({s:a(d),c:b(d)-a(d),y:g0+3.05+d*Math.sin(ln*RAD),z:.25+d*Math.cos(ln*RAD),t:(b(d)-a(d))*.1,a:ln,u:d})}surf(m,X,q,(f,u)=>!lite&&f>.68&&u>1.5&&u<6.9?[mix(C.s,"#22282D",.18),i2]:[C.s,i1],{g:s,ph:lite?5:10,up:1})});
 // short, very wide engines close under the wing
 const E={...Air.ENG.ultrafan,D:2.66,L:3.15,f:2.3,n:16,ch:0},ez=6.5,es=xw+le(ez)-2.55,ey=Wy(ez)-1.28;two(s=>engine(c,E,RL(s),side(s)+" engine",es,ey,s*ez,m=>{const a=xw+le(ez);beam(m,X,[[es+.5,ey+1.26],[a-.2,ey+1.42],[a+.6,Wy(ez)+.02],[a+2.9,Wy(ez)-.1],[es+2.6,ey+.6]],[.16,.2,s*ez],C.b)}));
 const ng=part("nosegear","Nose wheels",2,[0,-2,0],{bare:1});c.gear(ng,5.2,0,g0+.5,{r:.4,n:2,gap:.44,w:.26,brace:1.2,door:1,dc:C.b});two(s=>{const m=part("gear"+RL(s),side(s)+" main wheels",2,[0,-2,0],{bare:1});c.gear(m,21.3,s*3.2,g0+.75,{r:.56,n:2,gap:.68,w:.38,brace:1.2,tz:s*2.9,door:"out",dc:C.b})});M.spot("sat","Antenna dome","antenna",[X(20),F.top(20),0],4)};

// ---------- museum pieces: plain closed casings resting on cradles. Nothing inside, nothing marked ----------
const WOOD="#7C6A55",WOOD2="#6B5B49",IRON="#5F686F";
// a cradle block across the piece, hollowed to take a round casing. x: its middle, y: the casing's middle height
function saddle(m,x,w,y,R,hw,y0,c,lite){const id=I(),n=lite?8:16,Y=z=>Math.abs(z)<R*.86?y-Math.sqrt(R*R-z*z):y-Math.sqrt(R*R-(R*.86)**2),a=x-w/2,b=x+w/2;for(let i=0;i<n;i++){const p=lerp(-hw,hw,i/n),q=lerp(-hw,hw,(i+1)/n);m.quad([a,Y(p),p],[b,Y(p),p],[b,Y(q),q],[a,Y(q),q],c,id,[0,1,0]);for(const[k,d]of[[a,-1],[b,1]])m.quad([k,y0,p],[k,y0,q],[k,Y(q),q],[k,Y(p),p],c,id,[d,0,0])}for(const g of[1,-1])m.quad([a,y0,g*hw],[b,y0,g*hw],[b,Y(hw),g*hw],[a,Y(hw),g*hw],c,id,[0,0,g])}
// straps over the top, from one side of the cradle to the other
const strap=(m,x,w,y,R,c,lite,a0=-28)=>{const n=lite?8:18,id=I(),q=(i,k)=>{const a=lerp(a0,180-a0,i/n)*RAD;return[x+k*w/2,y+R*Math.sin(a),R*Math.cos(a)]};for(let i=0;i<n;i++)m.quad(q(i,-1),q(i,1),q(i+1,1),q(i+1,-1),c,id,[0,Math.sin(lerp(a0,180-a0,(i+.5)/n)*RAD),Math.cos(lerp(a0,180-a0,(i+.5)/n)*RAD)])};
// Q: a round casing lying down, [[x, radius]] from front to back, cut in two at x = cut
const lying=(M,Q,y,c,cut,n,nm)=>{const f=curve(Q.slice().reverse()),x0=Q[0][0],x1=Q[Q.length-1][0],id=I(),sh=(m,a,b)=>{const p=[];for(let i=0;i<=(M.lite?8:20);i++){const t=i/(M.lite?8:20),k=a===x0?1-Math.cos(t*Math.PI/2):b===x1?Math.sin(t*Math.PI/2):t,x=lerp(a,b,k);p.push([x,f(x)])}rev(m,p,c,id,n,y)};sh(M.part("front",nm[0],1,[x0*.9,0,0]),x0,cut);sh(M.part("back",nm[1],1,[x1*.9,0,0]),cut,x1);return f};
MAKE.trinity=M=>{const lite=M.lite,n=lite?16:36,y=1.18,c="#84806D";M.ground=1;
 const b=M.part("beams","Cradle beams",0,[0,-.5,0]);for(const g of[1,-1])b.box(-1.25,1.15,0,.2,g*.52-.1,g*.52+.1,WOOD,I());for(const x of[-.5,.55])b.box(x-.13,x+.13,.2,.34,-.78,.78,WOOD2,I());
 const s1=M.part("saddle1","Front cradle block",0,[0,-.4,0]),s2=M.part("saddle2","Rear cradle block",0,[0,-.4,0]);saddle(s1,.55,.16,y,.765,.72,.34,WOOD,lite);saddle(s2,-.5,.16,y,.76,.72,.34,WOOD,lite);
 const f=lying(M,[[1.62,.01],[1.56,.2],[1.35,.44],[1,.65],[.55,.752],[.1,.765],[-.5,.745],[-.9,.63],[-1.2,.44],[-1.32,.33]],y,c,.02,n,["Casing, front half","Casing, rear half"]);
 const t=M.part("tail","Box tail",2,[-1.5,0,0]),h=.56,id=I();for(const u of[1,-1]){t.box(-1.68,-1.08,y+u*h-.02,y+u*h+.02,-h,h,c,id);t.box(-1.68,-1.08,y-h,y+h,u*h-.02,u*h+.02,c,id)}for(const u of[1,-1])for(const v of[1,-1]){const q=(x,r)=>[x,y+u*r,v*r];for(const k of[.012,-.012])t.quad(q(-1.64,.1).map((a,i)=>a+(i?k:0)),q(-1.14,.28).map((a,i)=>a+(i?k:0)),q(-1.14,h).map((a,i)=>a+(i?k:0)),q(-1.64,h).map((a,i)=>a+(i?k:0)),c,I(),[0,k,0])}rev(t,[[-1.3,.34],[-1.5,.24],[-1.66,.12]],c,I(),n,y);capd(t,[-1.66,y,0],[-1,0,0],.12,"#5E5B4E",I(),14);
 const r=M.part("band","Middle band",2,[0,1,0]);rev(r,[[.1,f(.1)+.004],[.09,f(.09)+.022],[-.05,f(-.05)+.022],[-.06,f(-.06)+.004]],"#76725F",I(),n,y);const k=M.part("straps","Tie-down straps",2,[0,.9,0]);for(const x of[.55,-.5])strap(k,x,.07,y,f(x)+.014,"#4B4A43",lite)};
MAKE.ivy=M=>{const lite=M.lite,n=lite?16:36,y=1.5,R=1.02,c="#949C98",c2="#868E8A";M.ground=1;
 const b=M.part("beams","Steel base frame",0,[0,-.6,0]);for(const g of[1,-1]){const i=I();b.box(-2.9,2.9,0,.05,g*.72-.13,g*.72+.13,IRON,i);b.box(-2.9,2.9,.05,.25,g*.72-.03,g*.72+.03,IRON,i);b.box(-2.9,2.9,.25,.3,g*.72-.13,g*.72+.13,IRON,i)}for(const x of[-2.6,0,2.6])b.box(x-.08,x+.08,.06,.24,-.69,.69,IRON,I());
 [1.95,0,-1.95].forEach((x,i)=>saddle(M.part("saddle"+i,["Front","Middle","Rear"][i]+" cradle block",0,[0,-.5,0]),x,.18,y,R+.01,.92,.3,"#6A737A",lite));
 const d=(id,nm,a,b,from)=>rev(M.part(id,nm,1,from),[[a,R],[b,R]],c,I(),n,y);d("front","Drum, front half",3,0,[2,0,0]);d("back","Drum, rear half",0,-3,[-2,0,0]);
 for(const g of[1,-1])rev(M.part("cap"+RL(g),g>0?"Front end cap":"Rear end cap",2,[g*1.5,0,0]),[[g*2.94,R+.03],[g*3.04,R+.03],[g*3.1,R*.96],[g*3.16,R*.7],[g*3.18,.01]],c2,I(),n,y);
 const h=M.part("hoops","Hoops",2,[0,1.4,0]);for(const x of[2.1,1,0,-1,-2.1])rev(h,[[x+.05,R+.002],[x+.045,R+.035],[x-.045,R+.035],[x-.05,R+.002]],c2,I(),n,y)};
MAKE.davy=M=>{const lite=M.lite,n=lite?14:30,y=.33,c="#7F8779";M.ground=1;const b=M.part("base","Cradle board",0,[0,-.15,0]);b.box(-.34,.34,.02,.06,-.17,.17,WOOD,I());for(const x of[-.26,.26])b.box(x-.03,x+.03,0,.02,-.17,.17,WOOD2,I());
 saddle(M.part("saddle1","Front cradle block",0,[0,-.1,0]),.17,.05,y,.14,.13,.06,WOOD,lite);saddle(M.part("saddle2","Rear cradle block",0,[0,-.1,0]),-.17,.05,y,.14,.13,.06,WOOD,lite);
 const f=lying(M,[[.4,.004],[.385,.045],[.33,.095],[.24,.128],[.1,.14],[-.1,.14],[-.25,.138],[-.31,.12]],y,c,0,n,["Casing, front half","Casing, rear half"]);
 const t=M.part("cap","End cap",2,[-.2,0,0]);rev(t,[[-.3,.124],[-.305,.132],[-.34,.13],[-.355,.11],[-.36,.004]],"#6F776A",I(),n,y);const r=M.part("band","Middle band",2,[0,.25,0]);rev(r,[[.02,f(.02)+.001],[.018,f(0)+.006],[-.018,f(0)+.006],[-.02,f(-.02)+.001]],"#6F776A",I(),n,y)};
MAKE.bus=M=>{const lite=M.lite,n=lite?18:40,c="#98A09B",c2="#89918C",o=[0,0,0],R=.66,y0=.34,y1=1.52;M.ground=1;
 // a square steel base, then a plain round shipping drum: two halves, a lid and a floor
 const bm=M.part("base","Steel base frame",0,[0,-.3,0]);for(const g of[1,-1]){const i=I();bm.box(-.8,.8,0,.04,g*.5-.08,g*.5+.08,IRON,i);bm.box(-.8,.8,.04,.15,g*.5-.02,g*.5+.02,IRON,i);bm.box(-.8,.8,.15,.19,g*.5-.08,g*.5+.08,IRON,i)}const cr=M.part("cross","Base cross beams",0,[0,.3,0]);for(const x of[-.5,0,.5])cr.box(x-.07,x+.07,.19,.27,-.66,.66,IRON,I());
 const rg=M.part("ring","Resting ring",0,[0,.4,0]);turn2(rg,o,[[.27,.5],[.27,.68],[y0,.68],[y0,.5],[.27,.5]],n,"#6A737A");
 const half=g=>{const m=M.part(g>0?"front":"back",g>0?"Drum, front half":"Drum, rear half",1,[g*.7,0,0]),k=lite?9:20,id=I();m.grid([y0,y1].map(y=>[...Array(k+1)].map((_,j)=>{const a=-Math.PI/2+j/k*Math.PI;return[g*R*Math.cos(a),y,R*Math.sin(a)]})),i=>[0,i?y1:y0,0],()=>c,id)};half(1);half(-1);
 const fl=M.part("floor","Drum floor",1,[0,-.3,0]);capd(fl,[0,y0+.004,0],[0,-1,0],R,c2,I(),n);
 const hp=M.part("hoops","Hoops",2,[0,.9,0]);for(const y of[y0+.03,.72,1.12])turn2(hp,o,[[y-.035,R+.001],[y-.03,R+.03],[y+.03,R+.03],[y+.035,R+.001]],n,c2);
 const lid=M.part("lid","Lid",2,[0,.7,0]);turn2(lid,o,[[y1-.05,R+.01],[y1-.05,R+.045],[y1+.03,R+.045],[y1+.05,R+.01],[y1+.085,R*.72],[y1+.1,.002]],n,c2);if(!lite)for(let i=0;i<12;i++){const a=(i+.5)/12*TAU;rod(lid,[(R+.02)*Math.cos(a),y1+.02,(R+.02)*Math.sin(a)],[(R+.02)*Math.cos(a),y1+.06,(R+.02)*Math.sin(a)],.014,IRON,I(),6)}};
return{n:"X Lab aircraft",on:P=>P.seg==="xlab"&&!!MAKE[P.x],build(M,P){MAKE[P.x](M,P)}}});
