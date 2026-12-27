#!/bin/bash
# join segments + mix -> final mp4
set -e; cd "$(dirname "$0")"; for i in $(seq -w 0 16); do echo "file 'seg/$i.mp4'"; done > build/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i build/list.txt -i build/mix.wav -vf scale=1280:-2:flags=lanczos -c:v libx264 -preset ${PRESET:-fast} -b:v 950k -maxrate 3M -bufsize 6M -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart -shortest build/site/prophet.mp4
ffprobe -v error -show_entries format=duration,size -of csv=p=0 build/site/prophet.mp4
