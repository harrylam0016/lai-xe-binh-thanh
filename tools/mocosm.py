# Lay hinh bao OpenStreetMap (ODbL) cua cac cong trinh dung rieng: doc cac ma OS[...] trong game/js/mocdl.js, ghi game/js/mocosm.js. Chay lai khi them ma moi: python3 tools/mocosm.py
import json,re,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); ids=set(map(int,re.findall(r'OS\[(\d+)\]',open(f'{R}/game/js/mocdl.js',encoding='utf-8').read()))); O={}
for e in json.load(open(f'{R}/data/osm.json'))['elements']:
    if e['id'] in ids and e['type']=='way' and e.get('geometry'):
        p=[[round((g['lon']-106.7165)*109362,1),round((10.8025-g['lat'])*110608,1)] for g in e['geometry']]; p=p[:-1] if p[0]==p[-1] else p
        q=[]
        for i,a in enumerate(p): # bo diem gan thang hang
            b,c=p[i-1],p[(i+1)%len(p)]; l=((c[0]-b[0])**2+(c[1]-b[1])**2)**.5 or 1
            if abs((a[0]-b[0])*(c[1]-b[1])-(a[1]-b[1])*(c[0]-b[0]))/l>.12: q.append(a)
        O[e['id']]=q
print(len(O),'thieu',sorted(ids-set(O)))
open(f'{R}/game/js/mocosm.js','w',encoding='utf-8').write('// Hinh bao OpenStreetMap (© OpenStreetMap contributors, ODbL) cua cac cong trinh dung rieng. Sinh boi tools/mocosm.py, dung sua tay.\nexport const OS = {\n'+',\n'.join(f'{k}: {json.dumps(v,separators=(",",":"))}' for k,v in sorted(O.items()))+'\n};\n')
