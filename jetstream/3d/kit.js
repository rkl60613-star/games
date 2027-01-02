// Shared by the model pages: a small mesh builder and the pixel-art viewer (flat shade steps, dark edges, hard shadows).
const Kit=(()=>{
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255), lerp=(a,b,t)=>a+(b-a)*t, cl=(x,a,b)=>Math.min(b,Math.max(a,x));
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], norm=a=>{const l=Math.hypot(...a);return l>1e-9?a.map(v=>v/l):[0,1,0]};
// smooth curve through measured points, with no overshoot
function curve(k){const n=k.length,d=[],m=[];for(let i=0;i<n-1;i++)d[i]=(k[i+1][1]-k[i][1])/(k[i+1][0]-k[i][0]);m[0]=d[0];m[n-1]=d[n-2];for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]);
 return x=>{if(x<=k[0][0])return k[0][1];if(x>=k[n-1][0])return k[n-1][1];let i=0;while(x>k[i+1][0])i++;const h=k[i+1][0]-k[i][0],t=(x-k[i][0])/h,t2=t*t,t3=t2*t;return (2*t3-3*t2+1)*k[i][1]+(t3-2*t2+t)*h*m[i]+(3*t2-2*t3)*k[i+1][1]+(t3-t2)*h*m[i+1]}}

class Mesh{constructor(){this.p=[];this.n=[];this.c=[];this.i=[]}
 v(p,n,c,id){this.p.push(p[0],p[1],p[2]);this.n.push(n[0],n[1],n[2]);this.c.push(c[0],c[1],c[2]);this.i.push(id)}
 quad(a,b,c,d,col,id,out){let n=norm(cross(sub(b,a),sub(d,a)));if(out&&dot(n,out)<0)n=n.map(v=>-v);const k=hex(col);for(const q of[a,b,c,a,c,d])this.v(q,n,k,id)}
 tri(a,b,c,col,id,out){let n=norm(cross(sub(b,a),sub(c,a)));if(out&&dot(n,out)<0)n=n.map(v=>-v);const k=hex(col);for(const q of[a,b,c])this.v(q,n,k,id)}
 // a sheet of points with smooth normals that face away from ref(row)
 grid(R,ref,colr,id){const I=R.length,J=R[0].length,N=[];let f=0;
  for(let i=0;i<I;i++){N[i]=[];for(let j=0;j<J;j++){const a=sub(R[Math.min(I-1,i+1)][j],R[Math.max(0,i-1)][j]),b=sub(R[i][Math.min(J-1,j+1)],R[i][Math.max(0,j-1)]);let n=cross(a,b);const o=sub(R[i][j],ref(i));if(Math.hypot(...n)<1e-7){N[i][j]=[norm(o),1];continue}n=norm(n);f+=dot(n,o);N[i][j]=[n,0]}}
  const g=f<0?-1:1,nn=(i,j)=>N[i][j][1]?N[i][j][0]:N[i][j][0].map(v=>v*g);
  for(let i=0;i<I-1;i++)for(let j=0;j<J-1;j++){const c=colr(i,j);if(!c)continue;const two=Array.isArray(c),k=hex(two?c[0]:c),d=two?c[1]:id;for(const[a,b]of[[i,j],[i+1,j],[i+1,j+1],[i,j],[i+1,j+1],[i,j+1]])this.v(R[a][b],nn(a,b),k,d)}}
 box(x0,x1,y0,y1,z0,z1,c,id){const q=(a,b,d,e,o)=>this.quad(a,b,d,e,c,id,o);q([x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1],[0,1,0]);q([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0]);q([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1]);q([x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[0,0,-1]);q([x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1],[1,0,0]);q([x0,y0,z0],[x0,y1,z0],[x0,y1,z1],[x0,y0,z1],[-1,0,0])}
 tube(a,b,r,c,id,n=5,r1=r){const d=norm(sub(b,a)),u=norm(cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),v=cross(d,u),R=(p,r)=>{const o=[];for(let j=0;j<=n;j++){const t=j/n*Math.PI*2;o.push([0,1,2].map(k=>p[k]+r*(u[k]*Math.cos(t)+v[k]*Math.sin(t))))}return o};this.grid([R(a,r),R(b,r1)],i=>i?b:a,()=>c,id)}
 // a flat-topped block from an outline of [x,z] points
 prism(o,y0,y1,c,id,top=c){let cx=0,cz=0;o.forEach(p=>{cx+=p[0]/o.length;cz+=p[1]/o.length});o.forEach((a,i)=>{const b=o[(i+1)%o.length];this.quad([a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],c,id,[(a[0]+b[0])/2-cx,0,(a[1]+b[1])/2-cz]);this.tri([cx,y1,cz],[a[0],y1,a[1]],[b[0],y1,b[1]],top,id,[0,1,0]);this.tri([cx,y0,cz],[a[0],y0,a[1]],[b[0],y0,b[1]],c,id,[0,-1,0])})}
 stamp(m,x,y,z,r=0){const c=Math.cos(r),s=Math.sin(r);for(let i=0;i<m.p.length;i+=3){const a=m.p[i],b=m.p[i+2],e=m.n[i],f=m.n[i+2];this.p.push(x+a*c+b*s,y+m.p[i+1],z-a*s+b*c);this.n.push(e*c+f*s,m.n[i+1],-e*s+f*c)}for(const v of m.c)this.c.push(v);for(const v of m.i)this.i.push(v);return this}
 // the same, packed small and not kept on our side once the graphics card has it. Never dispose one that is still used
 geo2(){const g=new THREE.BufferGeometry(),n=this.i.length,N=new Int8Array(n*4),C=new Uint8Array(n*4),b=(A,a,z)=>{const q=new THREE.BufferAttribute(A,a,z);q.onUpload(function(){this.array=null});return q};for(let i=0,j=0,k=0;i<n;i++,j+=3,k+=4){N[k]=Math.round(this.n[j]*127);N[k+1]=Math.round(this.n[j+1]*127);N[k+2]=Math.round(this.n[j+2]*127);C[k]=cl(this.c[j]*255+.5,0,255);C[k+1]=cl(this.c[j+1]*255+.5,0,255);C[k+2]=cl(this.c[j+2]*255+.5,0,255);C[k+3]=255}
  const P=new THREE.BufferAttribute(new Float32Array(this.p),3);g.setAttribute("position",P);g.computeBoundingSphere();P.onUpload(function(){this.array=null});g.setAttribute("normal",b(N,4,true));g.setAttribute("col",b(C,4,true));g.setAttribute("pid",b(new Float32Array(this.i),1));g.userData.keep=1;return g}
 geo(){const g=new THREE.BufferGeometry(),F=(a,n)=>new THREE.Float32BufferAttribute(a,n);g.setAttribute("position",F(this.p,3));g.setAttribute("normal",F(this.n,3));g.setAttribute("col",F(this.c,3));g.setAttribute("pid",F(this.i,1));return g}}
const ring=(x,z,r,n=12)=>{const o=[];for(let i=0;i<n;i++){const t=i/n*Math.PI*2;o.push([x+r*Math.cos(t),z+r*Math.sin(t)])}return o};
const rect=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]];
// stacked airfoil sections: S = [{le,te,t,a}], map(s,height,a) places a point
const af=f=>5*(.2969*Math.sqrt(Math.max(0,f))-.126*f-.3516*f*f+.2843*f*f*f-.1036*f*f*f*f);
const foil=(M,S,map,colr,id,up=1.15,PH=22)=>{const R=S.map(q=>{const r=[];for(let j=0;j<=2*PH;j++){const f=(1+Math.cos(j/PH*Math.PI))/2;r.push(map(lerp(q.le,q.te,f),af(f)*q.t*(j<PH?up:-(2-up)),q.a))}return r});
 const fr=j=>(1+Math.cos((j+.5)/PH*Math.PI))/2;M.grid(R,i=>map(lerp(S[i].le,S[i].te,.45),0,S[i].a),(i,j)=>colr(fr(j),(S[i].a+S[i+1].a)/2,j<PH),id)};
// a turned shape around the x axis: pr = [[x, radius, drop]]
const rev=(M,pr,colr,id,n=20,y=0,z=0)=>M.grid(pr.map(([x,r,d=0])=>{const a=[];for(let j=0;j<=n;j++){const t=j/n*Math.PI*2;a.push([x,y+d+r*Math.sin(t),z+r*Math.cos(t)])}return a}),i=>{const a=pr[Math.max(0,i-1)][0],b=pr[Math.min(pr.length-1,i+1)][0];return[pr[i][0]-(Math.abs(b-a)<.02?0:0),y+(pr[i][2]||0),z]},typeof colr==="string"?()=>colr:colr,id);
const man=(M,x,y,z,c="#2F4156")=>{M.box(x-.24,x+.24,y,y+1.42,z-.24,z+.24,c,60);M.box(x-.2,x+.2,y+1.42,y+1.82,z-.2,z+.2,"#D9C79B",61)};

const SUN=norm([.42,1,.5]);
// one 3D engine for the whole game: every picture is drawn here and copied to its own canvas
let REN=null,RW=0,RH=0;const VIEWS=new Set();
function renderer(){if(REN)return REN;REN=new THREE.WebGLRenderer({alpha:true,antialias:false});REN.autoClear=false;REN.setPixelRatio(1);REN.setClearColor(0,0);const c=REN.domElement;c.addEventListener("webglcontextlost",e=>e.preventDefault());c.addEventListener("webglcontextrestored",()=>setTimeout(()=>VIEWS.forEach(v=>v()),60));return REN}
const room=(w,h)=>{if(w>RW||h>RH){RW=Math.max(RW,w);RH=Math.max(RH,h);REN.setSize(RW,RH,false)}};
function viewer(o){
const {stage,range=[-140,180],dist=60}=o;let span=range[1]-range[0],far=dist;
const U={sun:{value:new THREE.Vector3(...SUN)},t:{value:0}};
const VS=`attribute vec3 col;attribute float pid;varying vec3 c,n,l;varying float id;void main(){c=col;id=pid;l=position;n=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
// shade: GLSL for "bool shaded()", true where something stands between this point and the sun
const mat=(shade="")=>new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:U,vertexShader:VS,fragmentShader:`uniform vec3 sun;varying vec3 c,n,l;varying float id;
 bool hit(vec3 a,vec3 b){vec3 p=(a-l)/sun,q=(b-l)/sun;vec3 m=min(p,q),x=max(p,q);float e=max(max(m.x,m.y),m.z),f=min(min(x.x,x.y),x.z);return f>e&&e>.25;}
 ${shade}
 void main(){vec3 m=normalize(n);float d=dot(m,sun);float v=d>.86?1.1:d>.5?1.:d>.12?.87:.74;if(m.y<-.35)v*=.86;${shade?"if(v>.8&&shaded())v=.74;":""}gl_FragColor=vec4(c*v,1.);}`});
const plain=mat();
// bare metal or primer: pk 1 hides the finished colors, 0 shows them
const primer=(c="#8F9A7C")=>new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{...U,pc:{value:new THREE.Vector3(...hex(c))},pk:{value:1}},vertexShader:VS,fragmentShader:`uniform vec3 sun,pc;uniform float pk;varying vec3 c,n,l;varying float id;void main(){vec3 m=normalize(n);float d=dot(m,sun);float v=d>.86?1.1:d>.5?1.:d>.12?.87:.74;if(m.y<-.35)v*=.86;float g=dot(c,vec3(.3,.59,.11));gl_FragColor=vec4(mix(c,pc*(.72+.42*g),pk)*v,1.);}`});
const ID=new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexShader:VS,fragmentShader:`varying float id;void main(){float z=gl_FragCoord.z*255.;gl_FragColor=vec4(id/255.,floor(z)/255.,fract(z),1.);}`});
const shadowM=(y,inside,yf)=>new THREE.ShaderMaterial({side:THREE.DoubleSide,transparent:true,depthWrite:false,uniforms:{...U,y:{value:y},b:{value:new THREE.Vector2(1,1)}},stencilWrite:true,stencilRef:1,stencilFunc:THREE.NotEqualStencilFunc,stencilZPass:THREE.ReplaceStencilOp,
 vertexShader:`uniform vec3 sun;uniform float y;varying vec3 q;varying float h;float Y(float x){return ${yf||"y"};}void main(){vec4 p=modelMatrix*vec4(position,1.);h=p.y-Y(p.x);h=p.y-Y(p.x-sun.x*h/sun.y);p.xyz-=sun*(h/sun.y);p.y=Y(p.x)+${inside?".07":".03"};q=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragmentShader:`uniform vec2 b;varying vec3 q;varying float h;void main(){if(h<0.||${inside||"abs(q.x)>b.x||abs(q.z)>b.y"})discard;gl_FragColor=vec4(.07,.1,.14,.3);}`});
const shadowR=(y,inc,exc=[],of=[0,0,0])=>{const R=[inc,...exc].slice(0,6);while(R.length<6)R.push([1e9,1e9,1e9,1e9]);return new THREE.ShaderMaterial({side:THREE.DoubleSide,transparent:true,depthWrite:false,uniforms:{...U,y:{value:y+of[1]},of:{value:new THREE.Vector2(of[0],of[2])},R:{value:R.map(r=>new THREE.Vector4(...r))}},stencilWrite:true,stencilRef:1,stencilFunc:THREE.NotEqualStencilFunc,stencilZPass:THREE.ReplaceStencilOp,
 vertexShader:`uniform vec3 sun;uniform float y;varying vec3 q;varying float h;void main(){vec4 p=modelMatrix*vec4(position,1.);h=p.y-y;p.xyz-=sun*(h/sun.y);p.y=y+.07;q=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragmentShader:`uniform vec2 of;uniform vec4 R[6];varying vec3 q;varying float h;bool in_(vec4 r,vec2 w){return w.x>r.x&&w.x<r.y&&w.y>r.z&&w.y<r.w;}void main(){vec2 w=q.xz-of;if(h<0.||!in_(R[0],w)||in_(R[1],w)||in_(R[2],w)||in_(R[3],w)||in_(R[4],w)||in_(R[5],w))discard;gl_FragColor=vec4(.07,.1,.14,.3);}`})};
const ground=(g)=>{const cell=g.cell||o.cell||2.5,C=cell.toFixed(2);return new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{...U,sp:{value:g.speed||0}},vertexShader:`attribute float pid;varying vec3 q;varying float id;void main(){id=pid;q=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float t,sp;varying vec3 q;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
 void main(){vec2 p=floor(q.xz*${C})/${C};vec3 c;float k=${(2.5/cell).toFixed(3)};${g.kind==="water"?`float u=floor(t*4.)*.25;vec2 w=vec2(p.x+u*sp,p.y)/k;float a=h(floor(w*vec2(.5,1.25)+.01)),b=h(floor(w*vec2(.25,2.5)+7.));c=vec3(.447,.545,.596);if(a>.86)c*=.94;if(b>.95)c=c*1.1;if(a>.9&&b>.86)c*=1.1;float d=9.;${g.foam||""}if(d<.9&&h(p*3.+floor(t*${g.speed>3?"5.":"2."}))>.35)c=mix(c,vec3(.86,.9,.92),.75);`
 :`c=vec3(.663,.678,.686);vec2 g=abs(mod(p+.2*k,10.*k)-.2*k);if(g.x<.25*k||g.y<.25*k)c*=.93;vec2 r0=vec2(5.,2.)*k;float n=h(floor(p/r0));vec2 f=mod(p,r0);if(n>.88&&f.y<1.2*k&&f.x>h(vec2(n,f.y))*2.*k)c*=.955;
  if(abs(abs(p.y)-${(g.sz-2.4*(2.5/cell)).toFixed(2)})<.25*k&&mod(p.x,2.4*k)<1.3*k)c=vec3(.36,.455,.533);vec2 r=abs(p)-vec2(${(g.sx-5*(2.5/cell)).toFixed(2)},${(g.sz-4.4*(2.5/cell)).toFixed(2)});if(max(r.x,r.y)<.25*k&&max(r.x,r.y)>-.25*k&&min(r.x,r.y)>-2.4*k)c=vec3(.424,.459,.49);`}
 gl_FragColor=vec4(c,1.);}`})};

const A_={also:null},scene=new THREE.Scene(), ren=renderer(),pic=document.createElement("canvas"),pen=pic.getContext("2d");stage.prepend(pic);
const sets=[], casters=[], noId=[], extra=[], q={az:0,el:.4,z:1,x:0,y:0,zz:0,set:0,spin:false,to:null};
const SH=shadowM(0);
const mesh=(m,mt=plain)=>new THREE.Mesh(m instanceof Mesh?m.geo():m,mt);
const cast=(m)=>{const t=new THREE.Mesh(m.geometry,SH);t.matrixAutoUpdate=false;t.frustumCulled=false;t.userData.sh=1;scene.add(t);casters.push([m,t]);return m};
const castOn=(m,y,inside,yf)=>{const t=new THREE.Mesh(m.geometry,shadowM(y,inside,yf));t.matrixAutoUpdate=false;t.frustumCulled=false;t.userData.sh=1;scene.add(t);casters.push([m,t]);return m};
const shown=m=>{for(let p=m;p;p=p.parent)if(!p.visible)return false;return true};
function addSet({model,ground:g,extras=[]}){const G=new THREE.Group(),f=new Mesh(),{sx,sz,y}=g;f.quad([-sx,y,-sz],[sx,y,-sz],[sx,y,sz],[-sx,y,sz],"#ffffff",250,[0,1,0]);G.add(mesh(f,g.mat||ground(g)));
 const e=new Mesh(),c=g.kind==="water"?"#546C7A":"#565B62",y0=y-(g.deep||1.6);for(const s of[1,-1]){e.quad([-sx,y0,s*sz],[sx,y0,s*sz],[sx,y,s*sz],[-sx,y,s*sz],c,251,[0,0,s]);e.quad([s*sx,y0,-sz],[s*sx,y0,sz],[s*sx,y,sz],[s*sx,y,-sz],c,251,[s,0,0])}G.add(mesh(e));
 if(model){const m=mesh(model);G.add(m);cast(m)}extras.forEach(m=>G.add(m));scene.add(G);sets.push({G,g});return G}

const cam=new THREE.OrthographicCamera(-1,1,1,-1,range[0],range[1]);let still=0,rt,idt,px=2,LW=1,LH=1,H=1;
const post=new THREE.Scene(),pm=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,transparent:true,blending:THREE.NoBlending,uniforms:{a:{value:null},b:{value:null},r:{value:new THREE.Vector2()},e:{value:.002},ku:{value:1}},vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`uniform sampler2D a,b;uniform vec2 r;uniform float e,ku;varying vec2 u;vec2 S(vec2 o){vec4 k=texture2D(b,u+o/r);return vec2(floor(k.r*255.+.5),k.g+k.b/255.);}
 void main(){vec4 c=texture2D(a,u);vec2 m=S(vec2(0.));float f=1.;for(int i=0;i<4;i++){vec2 o=i==0?vec2(1.,0.):i==1?vec2(-1.,0.):i==2?vec2(0.,1.):vec2(0.,-1.);vec2 k=S(o);if(k.x==m.x||m.x<.5)continue;
  bool bg=k.x<.5||k.x>249.;if(m.x>249.){if(k.x<.5)f=min(f,.8);}else if(bg)f=min(f,.42);else if(m.y<k.y-e)f=min(f,.6);else if(abs(m.y-k.y)<=e&&m.x>k.x)f=min(f,.84);}f=mix(1.,f,ku);
  gl_FragColor=vec4(mix(vec3(.067,.1,.14),c.rgb,f)*c.a,c.a);}`});
post.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),pm));const pc=new THREE.Camera();
function size(){const r=stage.getBoundingClientRect();if(r.width<2||r.height<2)return;px=o.px?o.px(r):r.width<620?1.5:2;LW=Math.ceil(r.width/px);LH=Math.ceil(r.height/px);room(LW,LH);pic.width=LW;pic.height=LH;pic.style.width=LW*px+"px";pic.style.height=LH*px+"px";
 rt&&rt.dispose();idt&&idt.dispose();const k={minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,stencilBuffer:true};rt=new THREE.WebGLRenderTarget(LW,LH,k);idt=new THREE.WebGLRenderTarget(LW,LH,k);pm.uniforms.a.value=rt.texture;pm.uniforms.b.value=idt.texture;pm.uniforms.r.value.set(LW,LH);wake()}
// how tall the picture must be for every key point of the model to fit, from this angle
const axes=(az,el)=>{const s=Math.sin(az),c=Math.cos(az),e=Math.sin(el),k=Math.cos(el);return{r:[s,0,-c],u:[-c*e,k,-s*e],d:[c*k,e,s*k]}};
function fit(az,el){const{r,u}=axes(az,el);let a=0,b=0;for(const p of o.points(q.set)){const v=sub(p,o.home(q.set));a=Math.max(a,Math.abs(dot(v,r)));b=Math.max(b,Math.abs(dot(v,u)))}return Math.max(b*1.08,a*1.05/(LW/LH))}
function frame(dt,out=null){if(q.spin&&!q.to)q.az+=dt*.3;
 if(q.to){const k=1-Math.exp(-dt*9);let m=0;for(const n in q.to){const d=q.to[n]-q[n];q[n]+=d*k;m=Math.max(m,Math.abs(d)/(n==="z"?q.to.z:1))}if(m<.004){Object.assign(q,q.to);q.to=null}}
 U.t.value+=dt;if(!still&&o.tick)o.tick(dt,U.t.value,q);if(!still&&A_.also)A_.also.tick(dt);
 H=(still&&still.H||fit(q.az,q.el))/q.z;const asp=LW/LH,{d}=axes(q.az,q.el),h=o.home(q.set);cam.top=H;cam.bottom=-H;cam.left=-H*asp;cam.right=H*asp;const t=[h[0]+q.x,h[1]+q.y,h[2]+q.zz];cam.position.set(t[0]+d[0]*far,t[1]+d[1]*far,t[2]+d[2]*far);cam.lookAt(...t);cam.updateProjectionMatrix();pm.uniforms.e.value=Math.max(.00012,H*.025/span);pm.uniforms.ku.value=o.soft&&!still?cl(1.25-2*H/LH*.75,.3,1):1;
 scene.updateMatrixWorld();const g=sets[q.set].g;SH.uniforms.y.value=g.y;SH.uniforms.b.value.set(g.sx,g.sz);for(const[m,s]of casters){s.visible=shown(m);s.geometry=m.geometry;s.matrix.copy(m.matrixWorld);s.matrixWorld.copy(m.matrixWorld)}
 ren.setRenderTarget(rt);ren.clear();ren.render(scene,cam);
 const off=[];scene.traverse(x=>{if(x.visible&&(x.userData.sh||x.userData.noId)){off.push(x);x.visible=false}});scene.overrideMaterial=ID;ren.setRenderTarget(idt);ren.clear();ren.render(scene,cam);scene.overrideMaterial=null;off.forEach(x=>x.visible=true);
 ren.setRenderTarget(out);if(!out){room(LW,LH);ren.setViewport(0,0,LW,LH)}ren.clear();ren.render(post,pc);if(!out){pen.clearRect(0,0,LW,LH);pen.drawImage(ren.domElement,0,RH-LH,LW,LH,0,0,LW,LH)}if(!still&&o.after)o.after()}
const under=(x,y,Y=o.level||0)=>{const{r,u,d}=axes(q.az,q.el),h=o.home(q.set),k=2*H/(LH*px),a=(x-LW*px/2)*k,b=(LH*px/2-y)*k,p=[0,1,2].map(i=>h[i]+[q.x,q.y,q.zz][i]+r[i]*a+u[i]*b),t=(Y-p[1])/Math.max(.05,d[1]);return p.map((v,i)=>v+d[i]*t)};
const reach=(a,b,c)=>{cam.near=a;cam.far=b;span=b-a;far=c;wake()};
// where a point of the scene lands on the stage, in CSS pixels
const spot=p=>{const{r,u}=axes(q.az,q.el),h=o.home(q.set),v=[p[0]-h[0]-q.x,p[1]-h[1]-q.y,p[2]-h[2]-q.zz],k=LH*px/(2*H);return[LW*px/2+dot(v,r)*k,LH*px/2-dot(v,u)*k]};
// a small still picture of whatever is showing, as canvas pixels
function shot(w,h,az,el,tall,at){const k={minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,stencilBuffer:true},A=[rt,idt,LW,LH,{...q}],T=[0,1,2].map(()=>new THREE.WebGLRenderTarget(w,h,k)),use=(a,b,x,y)=>{rt=a;idt=b;LW=x;LH=y;pm.uniforms.a.value=a&&a.texture;pm.uniforms.b.value=b&&b.texture;pm.uniforms.r.value.set(x,y)};
 use(T[0],T[1],w,h);Object.assign(q,{az,el,z:1,x:0,y:0,zz:0,spin:false,to:null});still={H:tall?tall/2:0};if(at){const h=o.home(q.set);q.x=at[0]-h[0];q.y=at[1]-h[1];q.zz=at[2]-h[2]}frame(0,T[2]);still=0;const b=new Uint8Array(w*h*4);ren.readRenderTargetPixels(T[2],0,0,w,h,b);ren.setRenderTarget(null);use(A[0],A[1],A[2],A[3]);Object.assign(q,A[4]);T.forEach(t=>t.dispose());
 const d=new ImageData(w,h);for(let y=0;y<h;y++)d.data.set(b.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4);return d}
// draws one picture of the scene now and hands back the canvas it is on. Quick enough to call many times a second: nothing is read back from the graphics card
function draw(w,h,az,el,tall,at){if(LW!==w||LH!==h||!rt){LW=w;LH=h;room(w,h);pic.width=w;pic.height=h;rt&&rt.dispose();idt&&idt.dispose();const k={minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,stencilBuffer:true};rt=new THREE.WebGLRenderTarget(w,h,k);idt=new THREE.WebGLRenderTarget(w,h,k)}
 pm.uniforms.a.value=rt.texture;pm.uniforms.b.value=idt.texture;pm.uniforms.r.value.set(w,h);const p=o.home(q.set);Object.assign(q,{az,el,z:1,x:at[0]-p[0],y:at[1]-p[1],zz:at[2]-p[2],spin:false,to:null});still={H:tall/2};frame(0,null);still=0;return pic}
const castWith=(m,mt)=>{const t=new THREE.Mesh(m.geometry,mt);t.matrixAutoUpdate=false;t.frustumCulled=false;t.userData.sh=1;scene.add(t);casters.push([m,t]);return m};
// forget a model and free its memory
function drop(G){const S=new Set();G.traverse(m=>{S.add(m);m.geometry&&!m.geometry.userData.keep&&m.geometry.dispose()});for(let i=casters.length-1;i>=0;i--)if(S.has(casters[i][0])){scene.remove(casters[i][1]);casters[i][1].material!==SH&&casters[i][1].material.dispose();casters.splice(i,1)}G.parent&&G.parent.remove(G)}
let run=0,last=0;
function tick(n){const dt=Math.min(o.dtmax||.05,(n-last)/1000||.016);last=n;frame(dt);run=(q.spin||q.to||o.live&&o.live(q)||A_.also&&A_.also.live())&&!document.hidden?requestAnimationFrame(tick):0}
function wake(){if(!run&&rt&&!(o.off&&o.off())){last=performance.now();run=requestAnimationFrame(tick)}}
document.addEventListener("visibilitychange",wake);
const spin=on=>{q.spin=on;o.onSpin&&o.onSpin(on);wake()};
const ZM=()=>o.zmax||5, zoom=(f,at)=>{q.to=null;const z=q.z,g=at&&o.flat&&under(...at);q.z=cl(q.z*f,o.zmin||.75,ZM());if(g){const k=1-z/q.z,h=o.home(q.set);q.x+=(g[0]-h[0]-q.x)*k;q.zz+=(g[2]-h[2]-q.zz)*k;o.flat(q)}wake()};
const pan=(x,y)=>{if(o.flat){const{r}=axes(q.az,q.el),k=2*H/(LH*px),s=Math.sin(q.az),c=Math.cos(q.az),e=Math.max(.25,Math.sin(q.el));q.x+=-r[0]*x*k-c*y*k/e;q.zz+=-r[2]*x*k-s*y*k/e;o.flat(q);return}const{r,u}=axes(q.az,q.el),k=2*H/(LH*px),B=o.bound||25,lim=(v)=>cl(v,-B,B);q.x=lim(q.x-r[0]*x*k+u[0]*y*k);q.y=lim(q.y+u[1]*y*k);q.zz=lim(q.zz-r[2]*x*k+u[2]*y*k)};
// go to a named view: turn, tilt, and optionally a spot to look at and how many meters tall the picture is
function go(v){const T=Math.PI*2,az=v.az+Math.round((q.az-v.az)/T)*T,h=o.home(q.set),p=v.at||h;q.to={az,el:v.el,z:v.tall?cl(fit(az,v.el)/(v.tall/2),o.zmin||.75,ZM()):1,x:p[0]-h[0],y:p[1]-h[1],zz:p[2]-h[2]};spin(false)}
function set(i){q.set=i;sets.forEach((s,n)=>s.G.visible=n===i);wake()}
const pts=new Map();let gap=0,mid=null,tapd=null,ang=null;
stage.addEventListener("pointerdown",e=>{stage.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);gap=0;mid=null;tapd=pts.size===1?[e.clientX,e.clientY,performance.now()]:null;q.to=null;o.onDrag&&o.onDrag();spin(false)});
stage.addEventListener("pointermove",e=>{const a=pts.get(e.pointerId);if(!a)return;const b=[e.clientX,e.clientY];if(pts.size===1){if(tapd&&Math.hypot(b[0]-tapd[0],b[1]-tapd[1])<7)return;tapd=null;if(!!(e.buttons&2||e.shiftKey||e.ctrlKey&&o.twist)!==(q.hand==="move"))pan(b[0]-a[0],b[1]-a[1]);else{q.az+=(b[0]-a[0])*.008;q.el=cl(q.el+(b[1]-a[1])*.006,o.low==null?-.6:o.low,1.55)}}pts.set(e.pointerId,b);
 if(pts.size===2){const[m,n]=[...pts.values()],d=Math.hypot(m[0]-n[0],m[1]-n[1]),c=[(m[0]+n[0])/2,(m[1]+n[1])/2];const an=Math.atan2(m[1]-n[1],m[0]-n[0]);if(o.twist&&gap&&ang!=null){let t=an-ang;if(t>Math.PI)t-=6.2832;if(t<-Math.PI)t+=6.2832;q.az-=t}ang=an;if(gap){q.z=cl(q.z*d/gap,o.zmin||.75,ZM());pan(c[0]-mid[0],c[1]-mid[1])}gap=d;mid=c}wake()});
for(const k of["pointerup","pointercancel"])stage.addEventListener(k,e=>{if(k==="pointerup"&&tapd&&o.onTap&&performance.now()-tapd[2]<600){const r=stage.getBoundingClientRect();o.onTap(e.clientX-r.left,e.clientY-r.top)}tapd=null;pts.delete(e.pointerId);gap=0;mid=null;ang=null});
stage.addEventListener("contextmenu",e=>e.preventDefault());
stage.addEventListener("wheel",e=>{if(o.wheel===false&&!e.ctrlKey)return;e.preventDefault();const r=stage.getBoundingClientRect();zoom(Math.exp(-e.deltaY*(e.ctrlKey?.01:.0015)),[e.clientX-r.left,e.clientY-r.top])},{passive:false});
// pinching on a Mac trackpad in Safari
let gs=1;stage.addEventListener("gesturestart",e=>{e.preventDefault();gs=e.scale||1});stage.addEventListener("gesturechange",e=>{e.preventDefault();if(pts.size)return;const r=stage.getBoundingClientRect();zoom((e.scale||1)/gs,[e.clientX-r.left,e.clientY-r.top]);gs=e.scale||1});stage.addEventListener("gestureend",e=>e.preventDefault());
stage.addEventListener("keydown",e=>{const d={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key];if(!d)return;e.preventDefault();spin(false);q.to=null;q.az+=d[0];q.el=cl(q.el+d[1],-.6,1.55);wake()});
VIEWS.add(()=>{if(stage.isConnected)size()});
const begin=()=>{new ResizeObserver(size).observe(stage);size()};
return Object.assign(A_,{primer,fit,pic,axes,reach,spot,frame,size,mperpx:()=>2*H/(LH*px),q,U,scene,mat,plain,mesh,cast,castOn,addSet,sets,go,set,spin,zoom,wake,begin,shot,draw,castWith,shadowM,shadowR,under,pan,ground,drop,busy:()=>!!run})}
return{hex,lerp,cl,curve,Mesh,ring,rect,af,foil,rev,man,viewer,norm}})();
