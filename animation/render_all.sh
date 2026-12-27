#!/bin/bash
# renders missing 10s segments, 4 at a time; delete a segment to redo it
cd "$(dirname "$0")"; mkdir -p build/seg
for i in $(seq 0 16); do f=build/seg/$(printf %02d $i).mp4; [ -f $f ] || echo $i; done | xargs -P 4 -I{} bash -c 'i={}; n=$(printf %02d $i); e=$((i*10+10)); [ $e -gt 167 ] && e=167; node render.mjs video build/seg/tmp$n.mp4 $((i*10)) $e && mv build/seg/tmp$n.mp4 build/seg/$n.mp4'
