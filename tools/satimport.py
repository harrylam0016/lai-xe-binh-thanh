# gom ket qua doi chieu ve tinh 2026 -> tools/sat.json (chay: python3 -I tools/satimport.py <journal.jsonl>)
import json,sys
lab={};R={}
for l in open(sys.argv[1]):
    d=json.loads(l);k=d.get('key')
    if d.get('type')=='started': lab[k]=d.get('label')
    elif d.get('type')=='result' and d.get('result'): R[lab[k]]=d['result']
nb=[];dm=[];tr=[];bad=set(sys.argv[2:])
def area(p): return abs(sum(p[i-1][0]*p[i][1]-p[i][0]*p[i-1][1] for i in range(len(p)))/2)
for k,r in R.items():
    if not k.startswith('check:'): continue
    for q in r['no_build']:
        if q['id'] in bad or area(q['polygon'])<60: continue
        nb.append({'id':q['id'],'kind':q['kind'],'polygon':q['polygon'],'note':q['note'][:90]})
    tr+=r['street_trees']
    for q in r['dense_missing']:
        if q['id'] not in bad: dm.append({'id':q['id'],'polygon':q['polygon']})
json.dump({'no_build':nb,'dense':dm,'trees':tr},open('tools/sat.json','w'),ensure_ascii=False)
print('cay',len(tr));print('vung trong',len(nb),'vung day nha',len(dm),'tu',[k for k in R if k.startswith('check:')])
