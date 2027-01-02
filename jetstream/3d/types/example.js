// EXAMPLE: a two-engined propeller airliner and a small warship, to show how a type is written. Not used in the game.
G3.add("example_plane",({Kit,Air,lib})=>{const {lerp,cl}=Kit,{K,two}=Air;return{n:"Example plane",
 on:P=>P.seg==="regional"||P.seg==="narrow",
 build(M,P){const lite=M.lite,L=P.L,X=s=>L/2-s,C=Air.paint(P,"civil",M.o),E=Air.engOf(P);
  // sizes first, from the design: body width, wing span, ground clearance
  const R=cl(L*.055,.9,1.9),hs=L*.74,pr=E.p?E.p[0]/2:0,wy=Math.max(R*.55+1.1,pr*1.12+.35),yb=wy+R*.35,top=yb+R,bot=yb-R;
  const secs=[[0,.05,yb-.1,yb-.2,2],[L*.03,R*.42,yb+R*.3,yb-R*.62,2],[L*.09,R*.82,yb+R*.72,yb-R*.9,2],[L*.17,R,top,bot,2],[L*.56,R,top,bot,2],[L*.8,R*.66,top-.05,yb-R*.3,2],[L*.95,R*.24,top-.2,yb+R*.32,2],[L,.05,top-.4,yb+R*.5,2]];
  // stage 0: the body, in three sections that slide together
  const part=(a,b)=>secs.filter(q=>q[0]>a&&q[0]<b),F=Air.at(Air.body(0,L,secs)),q=s=>{const k=F.at(s);return[s,k.w,k.t,k.b,k.n]};
  const nose=M.part("nose","Nose",0,[L*.25,0,0]),mid=M.part("mid","Center body",0),tail=M.part("tail","Rear body",0,[-L*.25,0,0]);
  Air.fus(nose,X,[...part(-1,L*.24),q(L*.24)],C.a,{lite,cap:0});Air.fus(mid,X,[q(L*.24),...part(L*.24,L*.62),q(L*.62)],C.a,{lite,cap:0});Air.fus(tail,X,[q(L*.62),...part(L*.62,L*2)],C.a,{lite});
  Air.glass(nose,X,F,L*.05,L*.085,{n:2,a:75,lite});Air.windows(mid,X,F,L*.26,L*.6,yb+R*.25,{step:lite?1.8:1.1,w:.42,h:.4});if(!lite)Air.door(tail,X,F,L*.66,yb-R*.45,yb+R*.5,.8,{sides:[-1]});
  // stage 1: wing and tail
  const W=Air.plan({hs,cr:L*.2,ct:L*.085,le:L*.3,sw:8,dh:5,y:bot+R*.45,tr:.14,z0:0});
  const wing=M.part("wing","Wing",1,[0,-wy*.9,0]),w=Air.wing(wing,X,W,C,{flap:[.76,R*1.3,hs*.55],ail:[.76,hs*.6,hs*.95],tip:"round",lite});
  const tp=M.part("tailplane","Tailplane",1,[-L*.12,0,0]);Air.wing(tp,X,Air.plan({hs:L*.2,cr:L*.1,ct:L*.05,le:L*.87,sw:14,y:yb+R*.45,tr:.09}),C,{ail:[.62,L*.02,L*.19],tip:"round",lite});
  const fin=M.part("fin","Fin",1,[0,L*.12,0]);Air.wing(fin,X,[{z:0,le:L*.8,te:L*.965,t:.22},{z:L*.06,le:L*.85,te:L*.98,t:.18},{z:L*.155,le:L*.91,te:L*.985,t:.1}],{...C,w:C.a},{fin:1,y0:top-R*.25,ail:[.6,.4,L*.14],tip:"round",lite});
  // stage 2: engines and wheels. Engines are bare metal parts, so they skip the primer
  const ez=Math.max(R+pr+.35,hs*.27),es=w.le(ez)-E.L*.75,ey=w.y(ez)-.05;
  two(g=>{const n=Air.pod(E,C,{lite,yr:P.yr,cowled:P.yr>=1930?1:0}),s=g>0?"R":"L",at=[X(es),ey,g*ez],nm=g>0?"Right engine":"Left engine",from=[L*.12,0,0];
   Air.merge(M.part("engine"+s,nm,2,from),n.cowl,...at);Air.merge(M.part("hot"+s,nm+" insides",2,from,{bare:1}),n.hot,...at);
   // the housing behind it, blended into the wing
   Air.fus(M.part("nacelle"+s,nm+" housing",1,[0,-wy*.9,0]),X,[[es+E.L*.5,E.D*.5,ey+E.D*.5,ey-E.D*.5,2],[lerp(es,w.te(ez),.6),E.D*.42,ey+E.D*.4,ey-E.D*.46,2],[w.te(ez)+E.L*.3,.05,ey+.05,ey-.05,2]],C.b,{z:g*ez,lite});
   if(n.prop)Air.merge(M.part("prop"+s,nm+" propeller",2,[L*.2,0,0],{at:[...at],spin:"x",rps:2.2,bare:1}),n.prop);
   Air.gear(M.part("gear"+s,g>0?"Right wheels":"Left wheels",2,[0,-2,0],{bare:1}),X,w.le(ez)+.4,g*ez,ey-.2,{r:cl(L*.022,.38,.75),n:L>20?2:1,lite})});
  // it sits on its tail: draw the plane level with the tail wheel tucked up close, then let the nose rise until both wheels touch
  const ts=L*.9,ty=F.bot(ts)-.75,ms=w.le(ez)+.4;Air.wheel(M.part("tailwheel","Tail wheel",2,[0,-2,0],{bare:1}),X(ts),ty+.22,0,.22,.07);Air.rod(M.parts[M.parts.length-1].m,[X(ts),ty+.22,0],[X(ts-.3),F.bot(ts)+.1,0],.05,K.steel);
  M.pivot=[X(ms),0];M.pitch=Math.atan2(ty,ts-ms)*180/Math.PI}}});
G3.add("example_ship",({Kit,Sea})=>{const {lerp}=Kit;return{n:"Example ship",on:P=>P.seg==="ship"&&P.cfg===21,
 build(M,P){const L=P.L,{B,T}=Sea.size("dd",L),h=L*.06;
  Sea.ship(M,{L,B,T,pl:"dd",yr:P.yr,nv:"us",sh:2,stern:"flat",bow:{k:"rake",r:L*.05},dk:[[0,1,[[0,h*1.5],[.25,h*1.08],[1,h]]]]},b=>{
   b.sec("bridge","Bridge block");const d=b.top(.3);b.house(.27,.44,B*.4,d,d+2.6);b.house(.29,.4,B*.33,d+2.6,d+5.2,{win:.5});b.house(.31,.38,B*.24,d+5.2,d+7.4,{win:.8});
   b.sec("mast","Mast");b.pole(.39,d+7,d+19,{yd:[[d+14,3]]});b.sec("funnel","Funnel");b.fun(.52,0,d,d+7,2.3,1.5,{rake:.15});b.sec("hangar","Hangar");b.house(.6,.74,B*.38,b.top(.67),b.top(.67)+4.6);
   b.sec("gun","Deck gun",[0,20,0]);b.weapon("oto76",.16,0,undefined,0,{kind:"main",tall:12});b.sec("ciws","Close-in gun",[0,20,0]);b.weapon("phx",.71,0,b.top(.67)+4.6,180,{kind:"light"})})}}});
