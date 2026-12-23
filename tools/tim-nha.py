import json,sys,math
b=json.load(open('game/data/buildings.json'))
def dec(r):
    o=[];x=z=0
    for i in range(0,len(r),2): x+=r[i]; z+=r[i+1]; o.append((x/100,z/100))
    return o
def A(p): return abs(sum(p[i-1][0]*p[i][1]-p[i][0]*p[i-1][1] for i in range(len(p)))/2)
Q=[(q,dec(q[3])) for q in b]
for a in sys.argv[1:]:
    x,z,r,hm=[float(v) for v in a.split(',')]; print('##',a); o=[]
    for q,p in Q:
        cx=sum(v[0] for v in p)/len(p); cz=sum(v[1] for v in p)/len(p); d=min(math.hypot(v[0]-x,v[1]-z) for v in p)
        if d<r and q[1]/10>=hm: o.append((round(d,1),q[0],q[1]/10,round(A(p)),round(cx),round(cz),q[5] if len(q)>5 else ''))
    for v in sorted(o)[:22]: print(v)
