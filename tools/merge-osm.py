# Gop cac phan OSM tai ve thanh data/osm.json. $1 = thu muc chua osm_*.json
import json,sys
seen={};ts=[]
for q in 'adebc':
    d=json.load(open(f'{sys.argv[1]}/osm_{q}.json')); ts.append(d['osm3s']['timestamp_osm_base'])
    for e in d['elements']:
        k=(e['type'],e['id'])
        if k not in seen or len(json.dumps(e))>len(json.dumps(seen[k])): seen[k]=e
json.dump({'osm_base':ts,'elements':list(seen.values())},open('data/osm.json','w'),ensure_ascii=False)
print(len(seen),ts)
print('Nho chay: python3 tools/loc.py de bo the lien he truoc khi commit')
