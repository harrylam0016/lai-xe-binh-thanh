import sys,site; sys.path.append(site.getusersitepackages())
import json,math,collections
from PIL import Image,ImageDraw,ImageFont
D=json.load(open('data/osm.json'))['elements']; S=.55; x0,x1,z0,z1=-1330,1370,-1500,2060
T=lambda x,z:((x-x0)*S,(z-z0)*S); X=lambda p:((p['lon']-106.7165)*109362,-(p['lat']-10.8025)*110608)
im=Image.new('RGB',(int((x1-x0)*S),int((z1-z0)*S)),'#f4f2ec'); d=ImageDraw.Draw(im); f=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Unicode.ttf',11)
for e in D:
    t=e.get('tags',{}); g=e.get('geometry')
    if e['type']=='way' and g and e['nodes'][0]==e['nodes'][-1]:
        c={'park':'#cfe6b8','school':'#f2ddb0','kindergarten':'#f2ddb0','construction':'#e8c0c0','brownfield':'#e8c0c0','grass':'#dcecc8','residential':'#ecebf5','commercial':'#f5dede','military':'#e0b0b0','water':'#9cc8e8'}.get(t.get('leisure') or t.get('landuse') or t.get('amenity') or t.get('natural'))
        if c: d.polygon([T(*X(p)) for p in g],fill=c)
    if e['type']=='relation' and t.get('natural')=='water':
        for m in e['members']:
            if m.get('geometry'): d.line([T(*X(p)) for p in m['geometry']],fill='#38c',width=2)
for e in D:
    t=e.get('tags',{})
    if t.get('building') and e.get('geometry'): d.polygon([T(*X(p)) for p in e['geometry']],fill='#cfc6b6')
nm=collections.Counter(); W={'trunk':6,'primary':5,'secondary':4,'tertiary':3,'residential':1,'unclassified':1}; L=[]
for e in D:
    t=e.get('tags',{}); h=t.get('highway','')
    if e['type']=='way' and h and e.get('geometry'):
        b=h.replace('_link',''); c='#d33' if t.get('bridge') else '#e8a030' if b in('trunk','primary') else '#c8b040' if b in('secondary','tertiary') else '#8a8a92' if b in W else '#c4a0c4'
        P=[T(*X(p)) for p in e['geometry']]; d.line(P,fill=c,width=W.get(b,1)); n=t.get('name')
        if n and b in('trunk','primary','secondary','tertiary'):
            nm[n]+=1
            if nm[n]%5==1: L.append((P[len(P)//2],n))
for p,n in L: d.text(p,n,fill='#222',font=f)
for e in D:
    if e['type']=='relation' and e['id']==19260956:
        for m in e['members']:
            if m.get('geometry'): d.line([T(*X(p)) for p in m['geometry']],fill='#00f',width=3)
im.save(sys.argv[1]); print(im.size)
print([(e['tags'].get('highway'),e['tags'].get('oneway'),e['tags'].get('lanes'),e['tags'].get('bridge'),tuple(map(round,X(e['geometry'][0]))),tuple(map(round,X(e['geometry'][-1])))) for e in D if e['type']=='way' and e.get('tags',{}).get('name')=='Xô Viết Nghệ Tĩnh'])
print(collections.Counter((e['tags']['highway'],e['tags'].get('name')) for e in D if e['type']=='way' and e.get('tags',{}).get('highway') and e['tags'].get('bridge')))
print(collections.Counter(e['tags']['highway'] for e in D if e['type']=='way' and e.get('tags',{}).get('highway')))
