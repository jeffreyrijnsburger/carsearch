#!/bin/bash
# Builds the pages and runs every check. Screenshots land in test/out. Usage: bash test/run.sh
set -u; cd "$(dirname "$0")/.."; . test/browser.sh || exit 1
python3 build.py || exit 1
out=test/out; rm -rf $out; mkdir -p $out
python3 test/serve.py 8137 & server=$!; trap 'kill $server 2>/dev/null' EXIT
for _ in $(seq 100); do curl -sf -o /dev/null http://127.0.0.1:8137/ && break; sleep .1; done
kill -0 $server 2>/dev/null || { echo 'Port 8137 is in use. Stop the other server first.'; exit 1; }

python3 test/pages.py > $out/pages.txt 2>&1 & pages=$!
"$CHROME" --headless --no-sandbox --disable-gpu --user-data-dir=$PWD/$out/logic --virtual-time-budget=8000 --dump-dom http://127.0.0.1:8137/test/index.html > $out/logic.html 2> $out/logic.log & logic=$!
python3 test/ui.py $out > $out/ui.txt 2>&1 & ui=$!
wait $pages; a=$?; wait $logic; wait $ui; c=$?
grep -q 'ALL PASSED' $out/logic.html; b=$?

cat $out/pages.txt; echo "LOGIC: $(sed 's/<title>.*<\/title>//; s/<[^>]*>//g' $out/logic.html | grep -E 'PASSED|FAIL|got |want |INFO')"; grep -v '^ok' $out/ui.txt
[ $a = 0 ] && [ $b = 0 ] && [ $c = 0 ]
