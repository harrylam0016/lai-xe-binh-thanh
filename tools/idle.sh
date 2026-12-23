#!/bin/sh
# do xe dung yen du phia truoc trong: tools/idle.sh <gio>
cd "$(dirname "$0")/.."; T=$(mktemp -d); r() { J=$(sed -e "s/HOUR/$1/g" -e "s/PX/$2/" -e "s/PZ/$3/" -e "s/PN/$4/" tools/idle.js | grep -v '^//' | tr '\n' ' ' | sed 's/|/¦/g'); Q="?q=low" node tools/play.mjs "$T" 320 180 "$4|$J|1" </dev/null | grep -v "^load" & }
H=${1:-17.5}; r $H -157 160 "Nguyễn Gia Trí"; r $H 290 60 "Nguyễn Văn Thương"; r $H -200 -560 "Ung Văn Khiêm"; r $H -556 -120 "Xô Viết Nghệ Tĩnh"; wait
