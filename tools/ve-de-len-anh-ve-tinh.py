# ov.py <anh ve tinh> <cx> <cz> <m/px> <ra.jpg> : chong vien duong/dai phan cach/nha len anh ve tinh
import json,sys
from PIL import Image,ImageDraw
f,cx,cz,s,out=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),float(sys.argv[4]),sys.argv[5]
im=Image.open(f).convert('RGB'); D=ImageDraw.Draw(im); T=lambda p:((p[0]-cx)/s+503,(p[1]-cz)/s+448)
def dec(r):
    o=[];x=z=0
    for i in range(0,len(r),2): x+=r[i]; z+=r[i+1]; o.append((x/100,z/100))
    return o
R=520*s+60
def inb(p): return any(abs(x-cx)<R*1.8 and abs(z-cz)<R for x,z in p)
g=json.load(open('game/data/ground.json'))
for t in g:
    for k,c in (('r','#ffe000'),('m','#00ff40'),('s','#ff8000')):
        for q in t.get(k,[]):
            for ring in q:
                p=dec(ring)
                if inb(p): D.line([T(a) for a in p+p[:1]],fill=c,width=2)
b=json.load(open('game/data/buildings.json')); b=b if isinstance(b,list) else b.get('b',b)
for q in b:
    p=dec(q[3])
    if inb(p): D.line([T(a) for a in p+p[:1]],fill='#40c0ff',width=1)
im.save(out,quality=88)
