import sys,site; sys.path.append(site.getusersitepackages())
import json
from PIL import Image,ImageDraw,ImageFont
d=json.load(open(sys.argv[1])); cx,cz,r=map(float,sys.argv[3:6]); S=1100; k=S/(2*r); T=lambda p:((p[0]-cx+r)*k,(p[1]-cz+r)*k)
im=Image.new('RGB',(S,S),'#fff'); g=ImageDraw.Draw(im); f=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Unicode.ttf',12)
for c,w,el,n,p in d['R']: g.line([T(q) for q in p],fill='#c33' if el else ['#eee','#ddd','#ccc','#bbb','#aaa','#aaa'][c],width=max(1,int(w*k)))
for m in d['M']: g.polygon([T(q) for q in m],fill='#6b6')
for s,t,h,p,n in d['B']:
    if abs(p[0][0]-cx)<r+60 and abs(p[0][1]-cz)<r+60: g.polygon([T(q) for q in p],fill={'O':'#d98','M':'#9bd','G':'#cb9','E':'#f5e04a'}[s],outline='#555')
for b in d['BAR']: g.line([T(q) for q in b[2]],fill='#a0a',width=2)
for b in d['FB']: g.line([T(q) for q in b[3]],fill='#f0f',width=4)
seen=set()
for c,w,el,n,p in d['R']:
    q=p[len(p)//2]
    if n and c>=2 and n not in seen and abs(q[0]-cx)<r and abs(q[1]-cz)<r: seen.add(n); g.text(T(q),n,fill='#000',font=f)
im.save(sys.argv[2])
