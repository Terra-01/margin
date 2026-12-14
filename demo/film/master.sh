#!/bin/bash
# Masters a render to -14 LUFS integrated, true peak -1.5 dBTP, two-pass loudnorm, linear (the mix's balance kept),
# AAC 256k, the video stream copied (after film 1's master.sh, read only).  ./master.sh in.mp4 out.mp4
# Remotion's AAC carries 2048 samples of encoder priming at its head with no edit list, so the sound plays about 43 ms
# late; the master trims them first (PRIME=0 to keep them), so the voice lands where it was placed. A limiter at -4 dBFS
# shaves the few peaks that would stop loudnorm from staying linear (it falls back to dynamic when the gain would push
# the true peak over the target).
set -euo pipefail
pre="atrim=start_sample=${PRIME:-2048},asetpts=PTS-STARTPTS,alimiter=limit=0.63:attack=2:release=50:level=false"
m=$(ffmpeg -hide_banner -nostats -i "$1" -af "$pre,loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json" -f null - 2>&1 | sed -n '/^{/,/^}/p')
v(){ echo "$m" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -hide_banner -loglevel error -y -i "$1" -c:v copy -af "$pre,loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(v input_i):measured_TP=$(v input_tp):measured_LRA=$(v input_lra):measured_thresh=$(v input_thresh):offset=$(v target_offset):linear=true,aresample=48000" -c:a aac -b:a 256k "$2"
