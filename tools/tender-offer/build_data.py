# Monthly series for Tender Offer's history mode, 1860-01 to 1979-12 (1440 months; 1860-70 added Dec 2026: Macaulay railroad stock index for share prices, calendar series for the long rate and prices), in the units of the game's own 1980+ tables.
# Run: python3 -I build_data.py   (reads /home/claude/cal/dl, dl2 and the existing tables in src/worker.min.js)
import csv, json, re, math, collections
D1='/home/claude/cal/dl/'; D2='/home/claude/cal/dl2/'
Y0,Y1=1860,1979
MONTHS=[(y,m) for y in range(Y0,Y1+1) for m in range(1,13)]
def mon(fn, col=1, d=D2):
    o={}
    for i,r in enumerate(csv.reader(open(d+fn))):
        if i==0 or len(r)<=col or r[col] in ('','.'): continue
        try: o[(int(r[0][:4]),int(r[0][5:7]))]=float(r[col])
        except ValueError: pass
    return o
w=open('/home/claude/to/src/worker.min.js').read()
def table(name):
    m=re.search(r'[,; ]'+re.escape(name)+r'=\[([^\]]*)\]',w); return [float(x) for x in m.group(1).split(',')]
T={k:table(k) for k in ['rt','Nt','xo','$o','Mo','To','So','Fo','Co','Eo','so']}
sh=list(csv.reader(open(D1+'shiller.csv'))); H=sh[0]; ix={h:i for i,h in enumerate(H)}
def shcol(name):
    o={}
    for r in sh[1:]:
        v=r[ix[name]]
        if v!='': o[(int(r[0][:4]),int(r[0][5:7]))]=float(v)
    return o
SP=shcol('SP500'); CPI=shcol('Consumer Price Index'); LONG=shcol('Long Interest Rate'); PE10=shcol('PE10'); RP=shcol('Real Price'); RE=shcol('Real Earnings')
cal=json.load(open('/home/claude/cal/cal_data.json'))
def calq(series,y,m):   # quarterly calendar value for months before the monthly sources begin
    return cal[series][(y-cal['y0'])*4+(m-1)//3]
cp=mon('M13002US35620M156NNBR.csv'); ff=mon('FEDFUNDS.csv'); baa=mon('BAA.csv'); aaa=mon('AAA.csv')
out={}; notes={}
# short rate: commercial paper to mid-1954, then federal funds
out['rt']=[cp[k] if k<(1954,7) else ff[k] for k in MONTHS]
out['Nt']=[LONG[k] if k in LONG else calq('long',k[0],k[1]) for k in MONTHS]
# junk-style spread: fitted to the game's own 1980+ table from Baa less Aaa; before 1919 held at the 1919-29 average
xs=[];ys=[]
for i,v in enumerate(T['xo'][:563]):
    k=(1980+i//12,i%12+1)
    if k in baa and k in aaa: xs.append(baa[k]-aaa[k]); ys.append(v)
n=len(xs); mx=sum(xs)/n; my=sum(ys)/n; b=sum((x-mx)*(y-my) for x,y in zip(xs,ys))/sum((x-mx)**2 for x in xs); a=my-b*mx
fit=lambda s: min(22,max(1.8,a+b*s))
held=sum(fit(baa[(y,m)]-aaa[(y,m)]) for y in range(1919,1930) for m in range(1,13))/132
out['xo']=[fit(baa[k]-aaa[k]) if k in baa else held for k in MONTHS]
notes['xo']=f'spread = {a:.2f} + {b:.2f} x (Baa-Aaa), n={n}; held {held:.2f} before 1919; 1979-12 {out["xo"][-1]:.2f} vs table 1980-01 {T["xo"][0]}'
# prices
def cpi(y,m): return CPI[(y,m)] if (y,m) in CPI else calq('cpi',y,m)
out['$o']=[(cpi(y,m)/cpi(y-1,m)-1)*100 if y-1>=cal['y0'] else 0.0 for y,m in MONTHS]
kM=T['Mo'][0]/CPI[(1980,1)]; out['Mo']=[cpi(k[0],k[1])*kM for k in MONTHS]
# real growth, year on year: quarterly from 1948, yearly before (BEA from 1930, Maddison Project before)
g={}  # (year fraction) -> growth
q=mon('GDPC1.csv')
for (y,m),v in q.items():
    if (y-1,m) in q and y>=1948: g[y+(m+0.5)/12]=(v/q[(y-1,m)]-1)*100
ann=mon('A191RL1A225NBEA.csv')
for (y,m),v in ann.items():
    if y<1948: g[y+.5]=v
mad={}
for r in csv.reader(open(D2+'maddison.csv')):
    if r and r[0]=='United States' and r[4]: mad[int(r[1])]=float(r[4])
for y in range(1859,1930):
    if y in mad and y-1 in mad: g[y+.5]=(mad[y]/mad[y-1]-1)*100
gx=sorted(g)
def gat(t):
    if t<=gx[0]: return g[gx[0]]
    for i in range(1,len(gx)):
        if t<=gx[i]: a0,b0=gx[i-1],gx[i]; return g[a0]+(g[b0]-g[a0])*(t-a0)/(b0-a0)
    return g[gx[-1]]
out['To']=[gat(y+(m-.5)/12) for y,m in MONTHS]
# oil: US first purchase price by year to 1945, West Texas Intermediate spot by month from 1946
oilA={}
for r in list(csv.reader(open(D1+'oil_rt.csv')))[1:]:
    try: oilA[int(r[0])]=float(r[2])
    except (ValueError,IndexError): pass
wti=mon('WTISPLC.csv'); out['So']=[wti[k] if k in wti else oilA[k[0]] if k[0] in oilA else calq('oil',k[0],k[1]) for k in MONTHS]
gold=mon('gold_m.csv'); out['Fo']=[gold[k] for k in MONTHS]
# copper, dollars a tonne: Lake copper to 1910, electrolytic to mid-1955, then the producer price index for copper mill shapes scaled to join both ends
lake=mon('M0415AUS35620M267NNBR.csv'); el=mon('M0415BUS000NYM267NNBR.csv'); ppi=mon('WPU102502.csv'); LB=22.0462
cu=[]
k55=el[(1955,7)]*LB/ppi[(1955,7)]; raw80=ppi[(1980,1)]*k55; fix=math.log(T['Co'][0]/raw80); span=(1980-1955)*12-6
for (y,m) in MONTHS:
    if (y,m)<(1911,1): cu.append(lake[(y,m)]*LB)
    elif (y,m)<=(1955,7): cu.append(el[(y,m)]*LB)
    else:
        f=((y-1955)*12+m-7)/span; cu.append(ppi[(y,m)]*k55*math.exp(fix*f))
out['Co']=cu; notes['Co']=f'index bridge 1955-08 to 1979-12 lands at {raw80:.0f} vs table {T["Co"][0]:.0f} in 1980-01 before the join correction'
# valuation: Shiller's ten-year price/earnings; before 1881 the average runs over the years available
pe={}
re_hist=[]
for k in sorted(RE):
    re_hist.append(RE[k])
    if k in PE10: pe[k]=PE10[k]
    else: pe[k]=RP[k]/(sum(re_hist)/len(re_hist))
# before 1871 there is no all-share index: Macaulay's railroad share index (NBER m11005), joined to Shiller's level in 1871-01; valuation moves with the real share price (flat real earnings)
rail=mon('M11005USM293NNBR.csv'); kR=SP[(1871,1)]/rail[(1871,1)]
for k in MONTHS:
    if k<(1871,1):
        SP[k]=rail[k]*kR; pe[k]=pe[(1871,1)]*(SP[k]/cpi(k[0],k[1]))/(SP[(1871,1)]/cpi(1871,1))
kE=T['Eo'][0]/pe[(1980,1)]; out['Eo']=[pe[k]*kE for k in MONTHS]
kS=T['so'][0]/SP[(1980,1)]; out['so']=[SP[k]*kS for k in MONTHS]
# regimes from NBER dates: recession from two months after the peak to the month after the trough; slowdown around the peak; recovery for nine months after
REC=[('1860-10','1861-06'),('1865-04','1867-12'),('1869-06','1870-12'),('1873-10','1879-03'),('1882-03','1885-05'),('1887-03','1888-04'),('1890-07','1891-05'),('1893-01','1894-06'),('1895-12','1897-06'),('1899-06','1900-12'),('1902-09','1904-08'),('1907-05','1908-06'),('1910-01','1912-01'),('1913-01','1914-12'),('1918-08','1919-03'),('1920-01','1921-07'),('1923-05','1924-07'),('1926-10','1927-11'),('1929-08','1933-03'),('1937-05','1938-06'),('1945-02','1945-10'),('1948-11','1949-10'),('1953-07','1954-05'),('1957-08','1958-04'),('1960-04','1961-02'),('1969-12','1970-11'),('1973-11','1975-03')]
idx=lambda s:(int(s[:4])-Y0)*12+int(s[5:7])-1
reg=['e']*len(MONTHS)
def put(a,b,c,soft=False):
    for i in range(a,b+1):
        if 0<=i<len(reg) and (not soft or reg[i]=='e'): reg[i]=c
for p,t in REC: put(idx(t)+2,idx(t)+10,'v')
for p,t in REC: put(idx(p)-1,idx(p)+1,'s')
for p,t in REC: put(idx(p)+2,idx(t)+1,'r')
# the game's own table opens 1980 in a slowdown
put(len(reg)-3,len(reg)-1,'s')
out['Io']=''.join(reg)
def fmt(v,d):
    s=f'{v:.{d}f}'.rstrip('0').rstrip('.') if d else str(int(round(v)))
    if s.startswith('0.'): s=s[1:]
    if s.startswith('-0.'): s='-'+s[2:]
    return s or '0'
DEC={'rt':2,'Nt':2,'xo':2,'$o':1,'Mo':4,'To':1,'So':2,'Fo':2,'Co':0,'Eo':2,'so':2}
res={k:([fmt(v,DEC[k]) for v in out[k]] if k!='Io' else out[k]) for k in out}
assert all(len(res[k])==1440 for k in res), {k:len(res[k]) for k in res}
json.dump({'tables':res,'notes':notes,'k71':out['Mo'][132],'k60':out['Mo'][0]},open('/home/claude/to/out/pre1980.json','w'))
for k in ['rt','Nt','xo','$o','Mo','To','So','Fo','Co','Eo','so']:
    print(k,'1860-01',res[k][0],'| 1865-01',res[k][60],'| 1871-01',res[k][132],'| 1929-09',res[k][idx('1929-09')],'| 1933-03',res[k][idx('1933-03')],'| 1974-12',res[k][idx('1974-12')],'| 1979-12',res[k][-1],'| table 1980-01',T[k][0])
print(notes); print('Io 1929-33',out['Io'][idx('1929-06'):idx('1934-03')])
