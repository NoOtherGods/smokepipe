#!/bin/bash
# publish.sh <account id> <kv namespace id>: upload page, poster and video parts to KV
set -e; cd "$(dirname "$0")"; K=https://api.cloudflare.com/client/v4/accounts/$1/storage/kv/namespaces/$2/values
rm -rf build/parts; mkdir build/parts; split -b 4M -d -a 1 build/site/prophet.mp4 build/parts/; stat -c %s build/site/prophet.mp4 | tr -d '\n' > build/parts/size
put(){ curl -sf --retry 3 -X PUT "$K/$1" -H 'content-type: application/octet-stream' --data-binary @"$2" >/dev/null && echo "up $1"; }
for f in build/parts/*; do put "v1%2F$(basename $f)" $f & done; put poster.jpg build/site/poster.jpg & put index.html page.html & for j in $(jobs -p); do wait $j; done
