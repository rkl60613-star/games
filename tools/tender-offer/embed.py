# Packs Tender Offer (out/index.html from build.py) so Jetstream can run it inside its own page: out/to_embed.js defines TO_PARTS (css, worker source)
# and TO_BOOT(root, wrap, opt), which mounts the terminal in a shadow root. Run: python3 -I build.py && python3 -I embed.py
import json, re
h=open('/home/claude/to/out/index.html').read()
i=h.find('<style'); j=h.find('</style>'); css=h[h.find('>',i)+1:j]
a=h.find('<script type="module">')+len('<script type="module">'); b=h.rfind('</script>'); js=h[a:b]
m=re.search(r'const __WORKER_SRC__\s*=\s*',js); w,end=json.JSONDecoder().raw_decode(js[m.end():]); ui=js[m.end()+end:]
pre=js[:m.start()]
def U(x,y,n=1):
    global ui
    assert ui.count(x)==n,(ui.count(x),x[:80]); ui=ui.replace(x,y)
# the Vite preload polyfill runs before the worker constant: it needs the real document, so it is dropped
ui=ui.lstrip(';\n ')
assert ui.startswith('(function(){const e=document.createElement("link").relList'), ui[:60]
k=ui.find('})();'); assert 0<k<1200 and 'modulepreload' in ui[:k]; ui=ui[k+5:]; assert 'modulepreload' not in ui
# ---- css: the terminal lives in a shadow root under a wrapper instead of owning the page
def C(x,y,n=1):
    global css
    assert css.count(x)==n,(css.count(x),x[:60]); css=css.replace(x,y)
C(':root{',':host{')
C('html,body{margin:0;height:100%;','.tobody{margin:0;height:100%;')
C('body{overscroll-behavior:none}','.tobody{overscroll-behavior:none}')
css=css.replace('100dvh','var(--toh,100dvh)')
css+='\n:host{display:block}.tobody{position:relative;height:var(--toh,100dvh);overflow:hidden;transform:translateZ(0)}#speed,#mnew,#mimp,#mexp{display:none!important}.toclosed{display:grid;place-items:center;height:100%;padding:24px;text-align:center;color:var(--label);font-family:var(--mono)}.toclosed b{color:var(--amber);font-size:18px;display:block;margin-bottom:8px}'
# ---- ui: one save per Jetstream game, no new-game dialog, the host owns the clock, and nothing is drawn while the screen is hidden
U('new Worker(URL.createObjectURL(new Blob([__WORKER_SRC__],{type:"text/javascript"})),{type:"module"})','new Worker(URL.createObjectURL(new Blob([__WORKER_SRC__],{type:"text/javascript"})))')
U('Dt("auto",e.state)','Dt(TOOPT.key,e.state)'); U('await It("auto")','await It(TOOPT.key)',2); U('await Dt("auto",o)','await Dt(TOOPT.key,o)')
U('t?(z({t:"load",state:t}),C(`Welcome back. Resumed at day ${t.day}. Press a speed to play`,!0)):Ut(!0)','t&&TOOPT.accept(t)?z({t:"load",state:t}):TOOPT.fresh(z),TOOPT.ready&&TOOPT.ready()')
U('case"save":Dt(TOOPT.key,e.state).catch(()=>{});break;','case"save":Dt(TOOPT.key,e.state).catch(()=>{});break;case"snap":try{TOOPT.onSnap&&TOOPT.onSnap(e.js,e.day,e.f)}catch(s){}break;')
U('t&&TOOPT.accept(t)?z({t:"load",state:t}):TOOPT.fresh(z),TOOPT.ready&&TOOPT.ready()','TOOPT.pick&&(t=TOOPT.pick(t)),t&&TOOPT.accept(t)?z({t:"load",state:t}):TOOPT.fresh(z),TOOPT.ready&&TOOPT.ready()')
U('m.onView=t=>{ve(t),t.dilemma&&t.dilemma.id!==dt&&Yt(t),ht||(ht=requestAnimationFrame(()=>{ht=0,rt(t)}))};','m.onView=t=>{try{TOOPT.onView&&TOOPT.onView(t)}catch(e){}if(!TOOPT.visible())return;ve(t),t.dilemma&&t.dilemma.id!==dt&&Yt(t),ht||(ht=requestAnimationFrame(()=>{ht=0,rt(t)}))};')
U('window.addEventListener("resize",()=>{m.view&&rt(m.view,!0)});','window.addEventListener("resize",()=>{TOOPT.visible()&&m.view&&rt(m.view,!0)});')
out='''// ---------- Tender Offer, embedded: the market and deal engine that sits over every company ----------
const TO_PARTS={css:%s,worker:%s};
function TO_DOC(root,wrap){ const D=document; return { querySelector:s=>root.querySelector(s), querySelectorAll:s=>root.querySelectorAll(s), getElementById:id=>root.getElementById(id), createElement:t=>D.createElement(t),
  body:{append:(...n)=>wrap.append(...n)}, addEventListener:(ev,fn,o)=>root.addEventListener(ev,fn,o), get activeElement(){ return root.activeElement; } }; }
function TO_BOOT(TOROOT,TOWRAP,TOOPT){ const document=TO_DOC(TOROOT,TOWRAP), __WORKER_SRC__=TO_PARTS.worker;
%s
  function TOEXT(v){ const L=(v.player&&v.player.ext)||[]; if(!L.length) return ""; return `<h2>Your companies</h2><div class="panel">${L.map(x=>`<div style="display:flex;gap:10px;align-items:center;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--line)"><div><b>${h(String(x.n))}</b><div class="note">${h(String(x.kind||""))}${x.debt>0?` · debt ${r(x.debt)}`:""}${x.cash!=null?` · cash ${r(x.cash)}`:""}</div></div><div style="display:flex;gap:10px;align-items:center"><span class="num">${x.rep?"":r(x.v)}</span><button class="btn" data-ext="${h(String(x.k))}">OPEN</button></div></div>`).join("")}<div class="note" style="margin-top:6px">Companies you run yourself. Open one to step inside it. Each also has its own page here, under your private companies or in the market list, for debt, payouts, listing and sale.</div></div>`; }
  TOROOT.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("[data-ext]"); if(b&&TOOPT.open) TOOPT.open(b.dataset.ext); });
  return { cmd:c=>f(c), tab:t=>{ try{ P(t); }catch(e){ console.error(e); } }, openCo:(id,tab)=>{ try{ bt(id,tab||"overview"); }catch(e){ console.error(e); } }, post:z, view:()=>m.view, redraw(){ if(m.view){ try{ ve(m.view); rt(m.view,!0); }catch(e){ console.error(e); } } }, stop(){ try{ Bt.terminate(); }catch(e){} } }; }
''' % (json.dumps(css), json.dumps(w).replace('</','<\\/'), ui.replace('</','<\\/'))
open('/home/claude/to/out/to_embed.js','w').write(out)
print('embed ok', len(out))
