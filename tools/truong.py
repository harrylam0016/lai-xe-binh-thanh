# Truong pho thong khong co bai rieng: lay khu dat, nha, cong tu OpenStreetMap va Overture, cao do ve tinh, ghi game/js/mocschool.js. Chay lai khi doi du lieu ban do: python3 tools/truong.py
import json,re,os,gzip,math
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); F=lambda lon,lat:(round((lon-106.7165)*109362,1),round((10.8025-lat)*110608,1))
H=json.load(open(f'{R}/tools/height2023.json')); HB=gzip.open(f'{R}/tools/height2023.bin.gz').read()
# ma khu dat -> cong o duong nao (rong: duong gan nhat). Truong co bai rieng (truong.js, truongpt.js, thpt.js) khong nam o day
CONG=json.load(open(f'{R}/tools/truong.json',encoding='utf-8'))
def cao(x,z):
    i=int(H['A'][0][0]*x+H['A'][0][1]*z+H['O'][0]); j=int(H['A'][1][0]*x+H['A'][1][1]*z+H['O'][1]); return HB[j*H['w']+i]*H['step'] if 0<=i<H['w'] and 0<=j<H['h'] else 0
A=lambda q:abs(sum(q[i-1][0]*q[i][1]-q[i][0]*q[i-1][1] for i in range(len(q))))/2
def inp(q,x,z):
    c=False
    for i in range(len(q)):
        a,b=q[i],q[i-1]
        if (a[1]>z)!=(b[1]>z) and x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]: c=not c
    return c
def luoi(q,s):
    xs=[p[0] for p in q];zs=[p[1] for p in q];o=[];x=min(xs)+s/2
    while x<max(xs):
        z=min(zs)+s/2
        while z<max(zs):
            if inp(q,x,z): o.append((x,z))
            z+=s
        x+=s
    return o
def doan(p,a,b):
    dx,dz=b[0]-a[0],b[1]-a[1]; t=max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/((dx*dx+dz*dz) or 1))); return math.hypot(a[0]+dx*t-p[0],a[1]+dz*t-p[1])
bien=lambda p,q:min(doan(p,q[i-1],q[i]) for i in range(len(q)))
def cn(q): # hinh chu nhat nho nhat bao quanh, theo huong mot canh
    b=None
    for i in range(len(q)):
        dx,dz=q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]; l=math.hypot(dx,dz)
        if l<2: continue
        u=(dx/l,dz/l);v=(-u[1],u[0]); s=[p[0]*u[0]+p[1]*u[1] for p in q];t=[p[0]*v[0]+p[1]*v[1] for p in q]; a=(max(s)-min(s))*(max(t)-min(t))
        if not b or a<b[0]: b=(a,[(round(x*u[0]+y*v[0],1),round(x*u[1]+y*v[1],1)) for x,y in ((min(s),min(t)),(max(s),min(t)),(max(s),max(t)),(min(s),max(t)))])
    return b
def gon(q,e=.8): # bo dinh gan thang hang
    while len(q)>4:
        d=[(doan(q[i],q[i-1],q[(i+1)%len(q)]),i) for i in range(len(q))]; m=min(d)
        if m[0]>e: break
        q=q[:m[1]]+q[m[1]+1:]
    return q
def tach(q,h): # khoi lon om san trong: tim san bang vong trong OSM hoac cho thap tren anh ve tinh, tach thanh cac day
    a,r=cn(q); o=r[0]; W=math.hypot(r[1][0]-o[0],r[1][1]-o[1]);D=math.hypot(r[3][0]-o[0],r[3][1]-o[1]); u=((r[1][0]-o[0])/W,(r[1][1]-o[1])/W);v=((r[3][0]-o[0])/D,(r[3][1]-o[1])/D)
    P=lambda s,t:(round(o[0]+u[0]*s+v[0]*t,1),round(o[1]+u[1]*s+v[1]*t,1)); B=[]
    for l in LO:
        c=(sum(p[0] for p in l)/len(l),sum(p[1] for p in l)/len(l))
        if A(l)>60 and inp(q,*c): S=[(p[0]-o[0])*u[0]+(p[1]-o[1])*u[1] for p in l];T=[(p[0]-o[0])*v[0]+(p[1]-o[1])*v[1] for p in l]; B.append((min(S),max(S),min(T),max(T)))
    if not B and A(q)>800:
        e=2; nu,nv=int(W/e),int(D/e); M=[[0 if inp(q,*P((i+.5)*e,(j+.5)*e)) and cao(*P((i+.5)*e,(j+.5)*e))>h*.42+.6 else 1 for i in range(nu)] for j in range(nv)]; best=(0,)
        cot=[0]*nu
        for j in range(nv): # hinh chu nhat thap lon nhat
            for i in range(nu): cot[i]=cot[i]+1 if M[j][i] else 0
            for i in range(nu):
                m=99
                for k in range(i,nu):
                    m=min(m,cot[k])
                    if not m: break
                    if m*(k-i+1)>best[0] and m*e>5 and (k-i+1)*e>5: best=(m*(k-i+1),i*e,(k+1)*e,(j-m+1)*e,(j+1)*e)
        if best[0]*e*e>.1*W*D: B=[best[1:]]
    if not B: return None
    B=max(B,key=lambda b:(b[1]-b[0])*(b[3]-b[2])); s0,s1,t0,t1=B; K=[]
    if t0>3.5: K.append((0,W,0,t0))
    if D-t1>3.5: K.append((0,W,t1,D))
    a0=t0 if t0>3.5 else 0; a1=t1 if D-t1>3.5 else D
    if s0>3.5: K.append((0,s0,a0,a1))
    if W-s1>3.5: K.append((s1,W,a0,a1))
    return [[P(k[0],k[2]),P(k[1],k[2]),P(k[1],k[3]),P(k[0],k[3])] for k in K if (k[1]-k[0])*(k[3]-k[2])>45]
def catmep(q,P): # hinh chu nhat loi ra ngoai khu dat hoac lan duong: cat bot canh loi
    if len(q)!=4: return q
    q=list(q)
    for _ in range(40):
        L=luoi(q,1.2); ng=[p for p in L if not inp(P,*p) or any(min(doan(p,d[3][j-1],d[3][j]) for j in range(1,len(d[3])))<d[2]+.9 for d in GAN)]
        if len(ng)<=.02*len(L): return [(round(x,1),round(z,1)) for x,z in q]
        c=[sum(doan(p,q[k],q[(k+1)%4]) for p in ng)/len(ng) for k in range(4)]; k=c.index(min(c)); a,b,e,f=q[k],q[(k+1)%4],q[(k+2)%4],q[(k+3)%4]; l=math.hypot(f[0]-a[0],f[1]-a[1])
        if l<5: return None
        t=.8/l; q[k]=(a[0]+(f[0]-a[0])*t,a[1]+(f[1]-a[1])*t); q[(k+1)%4]=(b[0]+(e[0]-b[0])*t,b[1]+(e[1]-b[1])*t)
    return None
E=json.load(open(f'{R}/data/osm.json'))['elements']; khu={}; nha=[]; LO=[]
for e in E:
    t=e.get('tags') or {}
    if e['type']!='way' or not e.get('geometry'): continue
    q=[F(p['lon'],p['lat']) for p in e['geometry']]; q=q[:-1] if q[0]==q[-1] else q
    if str(e['id']) in CONG: khu[str(e['id'])]=(t.get('name') or '',q)
    if 'building' in t and len(q)>2: nha.append((0,q))
for e in E:
    if e['type']=='relation' and 'building' in (e.get('tags') or {}):
        for m in e.get('members',[]):
            if m.get('geometry'):
                q=[F(p['lon'],p['lat']) for p in m['geometry'] if p]; q=q[:-1] if q[0]==q[-1] else q
                if m.get('role')=='inner': LO.append(q)
                else: nha.append((0,q))
for b in json.load(open(f'{R}/data/overture.json')):
    s=b['src'][0]
    if s=='O': continue
    g=b['g']; g=json.loads(g) if isinstance(g,str) else g
    for r in ([g['coordinates'][0]] if g['type']=='Polygon' else [p[0] for p in g['coordinates']]): nha.append(({'G':1,'M':2}.get(s,3),[F(*p[:2]) for p in r][:-1]))
RD=json.load(open(f'{R}/game/data/roads.json')); NM=json.load(open(f'{R}/game/data/meta.json'))[0]['names']; duong=[]
for e in RD:
    if 'h' in e: continue
    x=z=0;o=[]
    for i in range(0,len(e['p']),2): x+=e['p'][i];z+=e['p'][i+1];o.append((x/100,z/100))
    duong.append((NM[e['n']] if e['n']>=0 else '',e['c'],e['w']/200,o))
GAN=[]; O=[]
for i,cf in CONG.items():
    if i not in khu: print('khong thay',i); continue
    ten,P=khu[i]; P=gon(P,.5); S=A(P); c=(sum(p[0] for p in P)/len(P),sum(p[1] for p in P)/len(P)); chon=[]; GAN[:]=[d for d in duong if min(math.hypot(p[0]-c[0],p[1]-c[1]) for p in d[3])<math.sqrt(S)+70]
    ds=sorted([(k,q) for k,q in nha if 45<A(q)<.62*S and inp(P,sum(p[0] for p in q)/len(q),sum(p[1] for p in q)/len(q))],key=lambda v:(v[0],-A(v[1])))
    for k,q in ds:
        L=luoi(q,1.5)
        if not L or sum(inp(P,*p) for p in L)<.6*len(L): continue
        if sum(any(inp(r,*p) for _,r in chon) for p in L)>.25*len(L): continue
        v=sorted(cao(*p) for p in L); h=v[int(len(v)*.8)]
        if h<2.6: continue
        a,r=cn(q); g=r if A(q)/a>.8 else gon(q,1.8); n=max(1,min(5,round((h-.4)/3.6))); T=tach(q,h) if A(q)>420 else None
        if T:
            for w in T:
                z=sorted(cao(*p) for p in luoi(w,1.5)); z=z[int(len(z)*.75)] if z else h
                if z>2.4: chon.append((round(max(1,min(5,round((z-.4)/3.6)))*3.6+.5,1),w))
        else: chon.append((round(n*3.6+.5,1),g))
    if not chon and S<900: L=luoi(P,1.5); v=sorted(cao(*p) for p in L); chon=[(round(max(1,min(5,round((v[int(len(v)*.7)]-.4)/3.6)))*3.6+.5,1),gon(P,2.5))]
    chon=[(h,catmep(q,P)) for h,q in chon]; chon=[(h,q) for h,q in chon if q]
    if cf.get('tang'): m=max((A(q) for _,q in chon),default=0); chon=[(round(cf['tang']*3.6+.5,1) if A(q)>max(170,m*.3) else h,q) for h,q in chon]
    trong=[p for p in luoi(P,2) if not any(inp(q,*p) for _,q in chon)]; san=max(trong,key=lambda p:min([bien(p,q) for _,q in chon]+[bien(p,P)])) if trong else c
    # cong: diem tren ranh gan duong nhat, khong vuong nha
    best=None; duoc=[d for d in duong if min(math.hypot(p[0]-c[0],p[1]-c[1]) for p in d[3])<math.sqrt(S)*1.6+60]; loc=[d for d in duoc if cf.get('duong') and re.search(cf['duong'],d[0])] or [d for d in duoc if d[1]>=2] or duoc
    for lan in (loc,duoc):
        for k in range(len(P)):
            a,b=P[k-1],P[k]; l=math.hypot(b[0]-a[0],b[1]-a[1])
            if l<8: continue
            u=((b[0]-a[0])/l,(b[1]-a[1])/l); n=(u[1],-u[0]); m=((a[0]+b[0])/2+n[0]*.5,(a[1]+b[1])/2+n[1]*.5); n=(-n[0],-n[1]) if inp(P,*m) else n
            s=4.2
            while s<l-4.1:
                p=(a[0]+u[0]*s,a[1]+u[1]*s); d,w,q0=min(((doan(p,q[j-1],q[j]),w,(q[j-1],q[j])) for _,_,w,q in lan for j in range(1,len(q))),default=(99,0,None)); d-=w
                if q0 and d<26:
                    r=(p[0]+n[0]*max(1,d+w*.5),p[1]+n[1]*max(1,d+w*.5)); huong=doan(r,*q0)<w+3; vuong=any(inp(q,p[0]-n[0]*t+u[0]*o,p[1]-n[1]*t+u[1]*o) for _,q in chon for t in (.6,3,5) for o in (-2.6,0,2.6)); dc=cf.get('cong'); f=d+(0 if huong else 30)+(14 if vuong else 0)+(math.hypot(p[0]-dc[0],p[1]-dc[1])*3 if dc else 0)+abs(s-l/2)*.02
                    if not best or f<best[0]: best=(f,p,u,n,round(d,1))
                s+=1.5
        if best and best[0]<25: break
    f,p,u,n,d=best; phai=(-n[1],n[0]) # nhin tu duong vao: ben phai = quay phap tuyen
    lui=max(0,1.6-d); p=(p[0]-n[0]*lui,p[1]-n[1]*lui) # ranh khu dat ve lan duong: lui cong vao
    r=(n[1],-n[0]); g=[round(p[0]-r[0]*3+n[0]*.2,1),round(p[1]-r[1]*3+n[1]*.2,1),round(p[0]+r[0]*3+n[0]*.2,1),round(p[1]+r[1]*3+n[1]*.2,1)]
    # doan rao: bo khuc nam tren duong
    O.append({'i':int(i),'t':ten,'p':P,'n':chon,'g':g,'s':[round(san[0],1),round(san[1],1)]}); print(i,ten,round(S),'m2','nha',[(h,round(A(q)),len(q)) for h,q in chon],'cong',g,'cach duong',d,'diem',round(f,1))
open(f'{R}/game/js/mocschool.js','w',encoding='utf-8').write('// Khu dat, nha va cho dat cong cac truong pho thong (© OpenStreetMap contributors, Overture Maps Foundation, ODbL; cao do Google Open Buildings 2.5D, CC BY 4.0). Sinh boi tools/truong.py, dung sua tay.\n// i ma OSM, t ten, p khu dat, n [[cao, hinh bao]], g cong [ax, az, bx, bz] (trai, phai nhin tu duong), s giua san\nexport const TRUONG = [\n'+',\n'.join(json.dumps(q,ensure_ascii=False,separators=(',',':')) for q in O)+'\n];\n')
