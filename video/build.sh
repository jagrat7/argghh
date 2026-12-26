#!/usr/bin/env bash
# Rebuild the film. `./build.sh voices` also regenerates the spoken lines (needs models/, see README).
# ARGGHH_VOICE=eleven ./build.sh uses the ElevenLabs takes. They are not in git and have licence limits, see README.
set -euo pipefail; cd "$(dirname "$0")"; PY=.venv/bin/python; mkdir -p out/voice
[[ "${1:-}" == voices ]] && $PY audio/voices.py
$PY audio/env.py
node -e 'import("./film/cues.js").then(c=>require("fs").writeFileSync("out/cues.json",JSON.stringify({end:c.END,voice:c.VOICE,scream:c.SCREAM,sfx:c.SFX})))'
$PY audio/mix.py & A=$!; node film/render.js full; wait $A; node film/render.js thumb out/thumbnail.png
[[ "${ARGGHH_VOICE:-local}" == eleven ]] && TAG="" || TAG=-local-voice
NAME=$(node -p 'JSON.parse(require("fs").readFileSync("film/data.json")).name')
ffmpeg -v error -y -i out/picture.mp4 -i out/mix.wav -c:v libx264 -preset fast -crf 15 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
  -af volume=-2.9dB,alimiter=limit=0.68:level=false -ar 48000 -c:a aac -b:a 256k -movflags +faststart "out/$NAME-kills-yay$TAG.mp4"
ls -la "out/$NAME-kills-yay$TAG.mp4"
