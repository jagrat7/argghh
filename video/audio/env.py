"""24 fps loudness envelopes of the dry lines, so mouths move with the words."""
import json
from voices import LINES, R, TAKES, voice_path
import numpy as np, soundfile as sf
o = {}
for name in sorted(LINES.keys() | TAKES):
    a, sr = sf.read(voice_path(name)); h = sr // 24
    e = np.array([np.sqrt(np.mean(a[i:i + h] ** 2)) for i in range(0, len(a), h)]); o[name] = [round(float(v), 3) for v in np.clip(e / (np.percentile(e, 92) + 1e-6), 0, 1) ** 0.8]
json.dump(o, open(f"{R}/out/env.json", "w"))
