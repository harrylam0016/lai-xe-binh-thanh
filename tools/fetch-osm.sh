#!/bin/bash
# Tai du lieu OSM moi nhat cho tron phuong Thanh My Tay (+ le). $1 = thu muc tam, $2 = ten phan a|b|c
SP=${1:?}; q=${2:?}; B="10.7835,106.7040,10.8160,106.7290"; W="10.7800,106.7010,10.8190,106.7330"
case $q in
a) Q="(way[highway~'^(trunk|primary|secondary|tertiary|residential|unclassified|living_street)']($B););";;
d) Q="(way[highway~'^(service|footway|steps|pedestrian|path|cycleway|corridor|elevator|platform|construction)']($B););";;
e) Q="(way[railway]($B);node[highway]($B);node[railway]($B);node[barrier]($B);relation[type=restriction]($B););";;
b) Q="(way[building]($B);relation[building]($B););";;
c) Q="(way[barrier]($B);way[leisure]($B);way[landuse]($B);way[amenity]($B);way[man_made]($B);way[\"building:part\"]($B);node[amenity]($B);node[shop]($B);node[tourism]($B);node[office]($B);node[natural=tree]($B);way[natural=water]($W);relation[natural=water]($W);way[waterway]($W);relation(19260956););";;
esac
echo "[out:json][timeout:60];${Q}out body geom;" > "$SP/q$q.txt"
for k in $(seq 1 14); do
 u=https://maps.mail.ru/osm/tools/overpass/api/interpreter; [ $((k%4)) = 0 ] && u=https://overpass-api.de/api/interpreter
 curl -sS -m 75 -A "osm-game-prototype/0.1" --data-urlencode "data@$SP/q$q.txt" "$u" -o "$SP/osm_$q.json" -w "$q $k %{http_code} %{size_download} %{time_total}s\n" </dev/null
 python3 -I - "$SP/osm_$q.json" <<'P' && exit 0
import json,sys
try: d=json.load(open(sys.argv[1]))
except Exception: sys.exit(1)
print('ok',len(d['elements']),d['osm3s']['timestamp_osm_base'],d.get('remark')); sys.exit(0 if len(d['elements'])>50 and not d.get('remark') else 1)
P
 sleep $((2+k)); done; exit 1
