S="$(cd "$(dirname "$0")" && pwd)/.tam"; mkdir -p "$S"
fl(){ sed "s/LEVEL/$1/;s/HOUR/$2/g;s/PLACE\]/$3]/;s/CX/$4/;s/CZ/$5/;s/EDGES/$6/" tools/flow.js | tr '\n' ' ' | sed 's/|/¦/g'; }
J=131,130,1379,165,446,447,152,1589
(node tools/play.mjs "$S" 640 360 "z0|$(fl .5 12 0 -150 170 $J)|0" </dev/null >"$S/f1.txt" 2>&1) & (node tools/play.mjs "$S" 640 360 "z2|$(fl 1 17.4 4 -560 110 1103,1105,450,420,411,1414,1175,573)|0" </dev/null >"$S/f3.txt" 2>&1) & : >"$S/f2.txt"; wait; cat "$S/f1.txt" "$S/f2.txt" "$S/f3.txt" | grep -v load
