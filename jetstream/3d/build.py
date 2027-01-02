# builds ../models3d.js from the files in this folder. Run it here: python3 build.py
import os
H=os.path.dirname(os.path.abspath(__file__)); rd=lambda f:open(os.path.join(H,f),encoding='utf8').read().rstrip()+'\n'
CORE='core air sea oak way burn yardkit dock hallkit hall'.split()
TYPES='bombers propliners jetliners bizjets transports helicopters airships carriers cruisers escorts support ironclads sail cargo liners xair xdeep xodd xnew'.split()
HEAD='// Jetstream Tycoon: every plane, ship and shipyard in 3D. Built from jetstream/3d/ on GitHub; the rules are in jetstream/3D.md. The game page hands over its 3D kit and gets the models back.\n'
m=HEAD+'window.JT3D=({THREE,Kit,Arms,FIT,FTR,BG})=>{\n'+''.join(rd(f+'.js') for f in CORE)+'// ---- types ----\n'+''.join('// ---- '+t+' ----\n'+rd('types/'+t+'.js') for t in TYPES)+'return{G3,Air,Sea,Way,Burn,Yard,Hall}};\n'
open(os.path.join(H,'..','models3d.js'),'w',encoding='utf8').write(m); print(len(m.encode()),'bytes')
