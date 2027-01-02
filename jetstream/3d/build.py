# builds ../models3d.js from the files in this folder. Run it here: python3 build.py
# kit.js is the viewer. It lives inside index.html (const Kit=...); the copy here is for reading. Change both.
import os
H=os.path.dirname(os.path.abspath(__file__)); rd=lambda f:open(os.path.join(H,f),encoding='utf8').read().rstrip()+'\n'
CORE='core air sea oak way burn yardkit dock hallkit spacekit railkit hall lots rigs works'.split()
TYPES='bombers propliners jetliners bizjets transports helicopters airships carriers cruisers escorts support ironclads sail cargo liners xair xdeep xodd xnew rockets missiles craft radars steam dielec trainsets shipeng'.split()
FTR='jets_a jets_b props extras'.split()
HEAD='// Jetstream Tycoon: every plane, ship and shipyard in 3D. Built from jetstream/3d/ on GitHub; the rules are in jetstream/3D.md. The game page hands over its 3D kit and gets the models back.\n'
m=HEAD+'window.JT3D=({THREE,Kit,Arms,FIT,FTR,BG})=>{\n'+''.join(rd(f+'.js') for f in CORE)+'// ---- types ----\n'+''.join('// ---- '+t+' ----\n'+rd('types/'+t+'.js') for t in TYPES)+'return{G3,Air,Sea,Way,Burn,Yard,Hall,Works,RK}};\n'
# the fighters: engines, canopies and landing gear (ftr.js), and a shape for every real one
L=rd('fighters/ftr.js').strip(); K='// ---------- put it in the picture ----------'; B='function FTR3_LIB(THREE,Kit){'; P='m=isP(E)?piston(P,E,e,C):jet(P,E,e,C)'
assert L.count(K)==1 and L.count(P)==1 and L.startswith(B)
L=L.replace(K,'// ---------- real fighters, each with its own shape ----------\nconst JETS=[],PROPS=[];\n'+''.join(rd('fighters/'+f+'.js') for f in FTR)+'const jetOf=(P,E,e,C)=>{const j=JETS.find(j=>j.on(P,E));return j?j.build(P,E,e,C):jet(P,E,e,C)},propOf=(P,E,e,C)=>{const j=PROPS.find(j=>j.on(P,E));return j?j.build(P,E,e,C):piston(P,E,e,C)};\n'+K).replace(P,'m=isP(E)?propOf(P,E,e,C):jetOf(P,E,e,C)')
m+='// ---------- fighters ----------\nwindow.JT3D_FTR=(THREE,Kit)=>{'+L[len(B):]+';\n'
open(os.path.join(H,'..','models3d.js'),'w',encoding='utf8').write(m); print(len(m.encode()),'bytes')
