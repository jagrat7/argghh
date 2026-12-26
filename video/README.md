# argghh kills yay

A 74 second launch film, drawn and scored entirely in code. No paid generation.

- `film/data.json`: the on-screen name, tagline and the measured times of `argh info firefox` against `yay -Si firefox` and `paru -Si firefox` (copied from `bench/2026-12-24.json`). The multiplier in the chart is computed from them and is only true of that command. argh's own commands are plain words on screen; every dash flag in the film is a real yay or pacman one.
- `film/cues.js`: one clock for picture and sound. `film/scenes.js`: the shots. `film/cast.js`: argghh, yay, paru, the spoon.
- `audio/voices.py`: selects edited argghh takes and generates the other voices locally with Kokoro. `audio/mix.py`: mixes the voices and recorded screams with the synthesised score and effects.

```sh
npm ci
uv venv -p 3.12 .venv && uv pip install -p .venv numpy scipy soundfile kokoro-onnx
# models/kokoro-v1.0.onnx and models/voices-v1.0.bin come from the kokoro-onnx GitHub release "model-files-v1.0"
./build.sh voices   # first time, or after changing a line
./build.sh          # picture, sound, thumbnail -> out/
node film/render.js sheet 0.5   # contact sheets for checking
```

Changing the name changes the lettering and tagline card. The voices never say it, so nothing needs re-recording.

## Voice and sound sources

The three scream edits in `audio/takes/` use WelvynZPorterSamples’ dry **Male Yelling out a War Cry** recordings
[1](https://freesound.org/people/WelvynZPorterSamples/sounds/621342/),
[5](https://freesound.org/people/WelvynZPorterSamples/sounds/621338/) and
[7](https://freesound.org/people/WelvynZPorterSamples/sounds/621337/) from Freesound,
all [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).
`scream.wav` crossfades from 1 and 5 to 7 as the letters hit. `strike.wav` uses 1 and 5,
and `snap.wav` uses 5 and 7. The cuts include speed ramps, filtering and soft saturation.
The edited mono files are the masters. No download is needed to rebuild these cues.

The five `audio/takes/a_*.wav` lines are original local text-to-speech performances from
[Qwen3-TTS-12Hz-1.7B-VoiceDesign](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign)
(Apache-2.0), using the [Q8_0 GGUF weights](https://huggingface.co/Serveurperso/Qwen3-TTS-GGUF)
and [qwentts.cpp](https://github.com/ServeurpersoCom/qwentts.cpp/tree/f7e9ad57e01b2fb6a3f55785d683e09a19cc0153)
(MIT). Both sessions used seed 38 and a text description of a gruff middle-aged American cartoon villain.
No reference voice was supplied. The three shouts come from one continuous performance.
The puzzled reaction and deadpan closer come from a quieter read with the same character description.
The edits tighten vowels and pauses and lower the pitch slightly. The dry WAVs are authoritative for
both lip sync and mixing, including when old files exist in `out/voice/`. Rebuilding needs no Qwen installation.

The remaining dialogue uses [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M)
(Apache-2.0), with `af_heart` for yay and `bm_george` for the doctor.

Two trimmed and levelled Foley recordings from Freesound are also [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).
`lick.wav` is Breviceps’ [Cartoon Slurp](https://freesound.org/people/Breviceps/sounds/573583/).
`creak.wav` is a single movement from unkleceeg’s
[Chair creaking back and forth 01](https://freesound.org/people/unkleceeg/sounds/276473/).

The mix lowers argghh's register with FFmpeg and blends in a quieter low voice with
47 Hz amplitude modulation. The scream uses a smaller pitch shift to preserve its upward break.
`CHAOS` in `audio/mix.py` (0 to 1, now 0.5) sets how much of the first cut's distortion, synthetic shriek and
echo goes over those recordings, and how little the band makes way for him.
The dialogue masters stay dry so the same timing drives mouth animation. The long scream at 18 s has its own two settings:
`OVERLAP` is how loud the first cut's synthetic scream is over the recorded one, and `FUSE` is how hard the two are
overdriven together.

## The two voices

`./build.sh` uses the local voice above and writes `argghh-kills-yay-local-voice.mp4`. Everything it needs is in git.

`ARGGHH_VOICE=eleven ./build.sh` uses the voice picked for the film, ElevenLabs' premade Harry voice on Eleven v3,
and writes `argghh-kills-yay.mp4`. Its takes belong in `audio/takes-eleven/`, which is ignored by git: they were made on the
[free plan](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform),
which permits noncommercial use with attribution only.
