import json,sys
from PIL import Image,ImageDraw
R=json.load(open('game/data/roads.json')); M=json.load(open('game/data/meta.json'))
m={}
for q in M: m.update(q)
cx,cz,rad,out=float(sys.argv[1]),float(sys.argv[2]),float(sys.argv[3]),sys.argv[4]
def un(p):
    x=z=0;o=[]
    for i in range(0,len(p),2): x+=p[i];z+=p[i+1];o.append((x/100,z/100))
    return o
S=900;k=S/(2*rad);im=Image.new('RGB',(S,S),'#eee');d=ImageDraw.Draw(im)
T=lambda q:((q[0]-cx)*k+S/2,(q[1]-cz)*k+S/2)
sel=[]
for i,r in enumerate(R):
    p=un(r['p'])
    if not any(abs(a-cx)<rad and abs(b-cz)<rad for a,b in p) or r.get('t'): continue
    sel.append((i,r,p))
for i,r,p in sel: d.line([T(q) for q in p],fill={5:'#e9b44c',4:'#f3cf7a',3:'#bcd',2:'#bdc',1:'#ddd'}.get(r['c'],'#f5f5f5'),width=int(r['w']/100*k))
for i,r,p in sel:
    d.line([T(q) for q in p],fill='#234',width=2); mid=p[len(p)//2-1],p[len(p)//2]; a,b=T(mid[0]),T(mid[1]); X,Y=(a[0]+b[0])/2,(a[1]+b[1])/2
    import math
    if r['c']>=1 and -20<X<S and 0<Y<S:
        d.text((X+3,Y),f"{i}{'>' if r['o'] else '='} v{r['v']} {'L' if r['k'] else ''}",fill='#a00')
        l=math.hypot(b[0]-a[0],b[1]-a[1]) or 1; ux,uz=(b[0]-a[0])/l,(b[1]-a[1])/l
        if r['o']: d.polygon([(X+ux*9,Y+uz*9),(X-uz*5,Y+ux*5),(X+uz*5,Y-ux*5)],fill='#06c')
        print(i,m['names'][r['n']],'cls',r['c'],'ow',r['o'],'lanes',r['l'],'w',r['w']/100,'v',r['v'],'k',r['k'],'a',r['a'],'b',r['b'],'cut',[c/100 for c in r['s']],'len',round(sum(math.dist(p[j],p[j+1]) for j in range(len(p)-1))))
for s in m['sig']:
    x,z=T((s['c'][0]/100,s['c'][1]/100))
    if 0<x<S and 0<z<S: d.ellipse([x-6,z-6,x+6,z+6],fill='red'); print('SIG',s)
im.save(out)
