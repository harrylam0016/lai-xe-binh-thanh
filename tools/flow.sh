S="$(cd "$(dirname "$0")" && pwd)/.tam"; mkdir -p "$S"
fl(){ sed "s/LEVEL/$1/;s/HOUR/$2/g;s/PLACE\]/$3]/;s/CX/$4/;s/CZ/$5/;s/EDGES/$6/" tools/flow.js | tr '\n' ' ' | sed 's/|/¦/g'; }
J=135,134,1427,169,450,451,156,1670
(node tools/play.mjs "$S" 640 360 "z0|$(fl .5 12 0 -150 170 $J)|0" </dev/null >"$S/f1.txt" 2>&1) & (node tools/play.mjs "$S" 640 360 "z2|$(fl 1 17.4 4 -560 110 1149,1151,454,424,415,1462,1222,577)|0" </dev/null >"$S/f3.txt" 2>&1) & : >"$S/f2.txt"; wait; cat "$S/f1.txt" "$S/f2.txt" "$S/f3.txt" | grep -v load
