# ghep anh ve tinh (chi de nhin) voi mat bang cua game, cung khung, co luoi toa do 50 m
import sys,site; sys.path.append(site.getusersitepackages())
import json
from PIL import Image,ImageDraw,ImageFont
dbg,out,sat,k=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]); d=json.load(open(dbg)); S=1.10
cx=-860+900*(k%3)-112; cz=-1160+600*(k//3); W,H=1326,896; T=lambda p:((p[0]-cx)*S+503,(p[1]-cz)*S+448)
f=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Unicode.ttf',11); f2=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Unicode.ttf',12)
def grid(im,c):
    g=ImageDraw.Draw(im,'RGBA')
    for x in range(-1400,1500,50):
        X=T((x,0))[0]
        if 0<X<W: g.line([(X,0),(X,H)],fill=c+((150,) if x%100==0 else (60,)),width=1); 
        if 0<X<W and x%100==0: g.rectangle([X+1,44,X+36,57],fill=(0,0,0,170)); g.text((X+3,43),str(x),fill=(255,255,0,255),font=f)
    for z in range(-1700,2400,50):
        Z=T((0,z))[1]
        if 0<Z<H: g.line([(0,Z),(W,Z)],fill=c+((150,) if z%100==0 else (60,)),width=1)
        if 0<Z<H and z%100==0: g.rectangle([1,Z+1,36,Z+14],fill=(0,0,0,170)); g.text((3,Z),str(z),fill=(255,255,0,255),font=f)
a=Image.open(sat).convert('RGB').resize((W,H)); grid(a,(255,255,0)); a.save(f'{out}/sat{k}.jpg',quality=88)
b=Image.new('RGB',(W,H),'#fff'); g=ImageDraw.Draw(b)
for m in d['M']: g.polygon([T(q) for q in m],fill='#6b6')
for c,w,el,n,p in d['R']: g.line([T(q) for q in p],fill='#c33' if el else ['#ddd','#ccc','#bbb','#aaa','#999','#999'][c],width=max(1,int(w*S)))
vis=lambda p:-60<T(p[0])[0]<W+60 and -60<T(p[0])[1]<H+60
for s,t,h,p,n in d['B']:
    if vis(p): g.polygon([T(q) for q in p],fill={'O':'#d98','M':'#9bd','G':'#cb9','E':'#f5e04a'}[s],outline='#666')
for q in d['BAR']: g.line([T(v) for v in q[2]],fill='#a0a',width=2)
seen=set()
for c,w,el,n,p in d['R']:
    q=T(p[len(p)//2])
    if n and c>=1 and n not in seen and 0<q[0]<W and 0<q[1]<H: seen.add(n); g.text(q,n,fill='#003' if c>1 else '#446',font=f2 if c>1 else f)
grid(b,(0,0,0)); b.save(f'{out}/game{k}.jpg',quality=88)
