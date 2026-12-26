"""Mix dry voices and recorded screams with the existing score and effects. Reads out/cues.json."""
import json, os
from voices import R, VOICE, voice_path
from functools import lru_cache
import numpy as np, soundfile as sf
from scipy.signal import lfilter, butter, sosfilt, resample_poly, iirpeak
SR = 44100
Q = json.load(open(f"{R}/out/cues.json")); N = int(Q["end"] * SR)
rng = np.random.default_rng(7)
T = lambda d: np.arange(int(d * SR)) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], "band", fs=SR, output="sos"), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, "low", fs=SR, output="sos"), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, "high", fs=SR, output="sos"), x)
def noise(d): return rng.standard_normal(int(d * SR))
def fade(x, a=0.004, r=0.01):
    x = x.copy(); n, m = int(a * SR), int(r * SR); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
def bus(): return np.zeros((N, 2))
def put(b, x, t, g=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N: return
    x = x[: N - i]; b[i:i + len(x), 0] += x * g * np.sqrt((1 - pan) / 2 * 1.0) * 1.414; b[i:i + len(x), 1] += x * g * np.sqrt((1 + pan) / 2) * 1.414
def verb(x, d=1.2, mix=0.25):
    ir = noise(d) * np.exp(-T(d) * 5 / d); ir = hp(lp(ir, 5000), 200); ir /= np.sqrt(np.sum(ir ** 2)); n = len(x) + len(ir)
    return np.concatenate([x, np.zeros(len(ir))]) + mix * np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(ir, n), n)

# instruments
@lru_cache(None)
def pluck(m, d, damp=0.996, bright=6000):
    f = hz(m); n = int(SR / f); x = np.zeros(int(d * SR)); x[:n] = np.random.default_rng(int(m)).uniform(-1, 1, n)
    a = np.zeros(n + 2); a[0] = 1; a[n] = -0.5 * damp; a[n + 1] = -0.5 * damp; return lp(lfilter([1], a, x), bright)
@lru_cache(None)
def chug(m, d, mute=False, drive=14):
    x = sum(pluck(m + k, d, 0.93 if mute else 0.9985) for k in (0, 7, 12)); x = np.tanh(hp(x, 90) * drive); x = np.tanh(1.5 * lp(x, 5200))
    x = lp(hp(x, 85), 4300, 3) + 0.5 * bp(x, 1800, 3200); return fade(x, 0.002, min(0.03, d / 4)) * 0.4
@lru_cache(None)
def lead(m, d):
    t = T(d); f = hz(m) * (1 + 0.006 * np.sin(2 * np.pi * 6 * t) * np.clip(t * 5, 0, 1)); p = 2 * np.pi * np.cumsum(f) / SR
    x = np.tanh(5 * (np.sin(p) + 0.6 * np.sin(2 * p) + 0.4 * np.sin(3 * p + 0.4))); return fade(lp(x, 4200) * np.exp(-t * 0.8), 0.004, 0.04) * 0.3
@lru_cache(None)
def rhodes(m, d):
    t = T(d); f = hz(m); return fade((np.sin(2 * np.pi * f * t + 1.1 * np.exp(-t * 5) * np.sin(2 * np.pi * f * t)) + 0.15 * np.sin(2 * np.pi * f * 14 * t) * np.exp(-t * 22)) * np.exp(-t * 2.1), 0.003, 0.06) * 0.22
@lru_cache(None)
def whistle(m, d):
    t = T(d); f = hz(m) * (1 + 0.012 * np.sin(2 * np.pi * 5.4 * t) * np.clip(t * 4, 0, 1)); return fade(np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.05 * bp(noise(d), 1500, 3500), 0.03, 0.07) * 0.2
@lru_cache(None)
def organ(m, d):
    t = T(d); f = hz(m); return fade(sum(a * np.sin(2 * np.pi * f * k * t + k) for k, a in ((0.5, .5), (1, 1), (2, .6), (3, .3), (4, .25), (6, .12))) * (1 + 0.12 * np.sin(2 * np.pi * 6 * t)), 0.03, 0.12) * 0.13
@lru_cache(None)
def box(m, d): t = T(d); f = hz(m); return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 8)) * np.exp(-t * 4) * 0.22
@lru_cache(None)
def bass(m, d): t = T(d); f = hz(m); return fade(np.tanh(1.6 * np.sin(2 * np.pi * f * t) + 0.4 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 2.4), 0.004, 0.04) * 0.4
@lru_cache(None)
def kick(): t = T(0.28); return np.tanh(3 * np.sin(2 * np.pi * (46 * t + 9 * (1 - np.exp(-t * 34)))) * np.exp(-t * 14)) * 0.85 + 0.35 * bp(noise(0.28), 2500, 6000) * np.exp(-t * 260)
@lru_cache(None)
def snare(): t = T(0.24); return np.tanh(2.2 * (0.7 * hp(noise(0.24), 1200) * np.exp(-t * 19) + 0.8 * np.sin(2 * np.pi * (190 * t + 3 * (1 - np.exp(-t * 60)))) * np.exp(-t * 24))) * 0.6
@lru_cache(None)
def hat(d=0.05): t = T(d); return hp(noise(d), 7000) * np.exp(-t * 4 / d) * 0.2
@lru_cache(None)
def crash(): t = T(1.6); return hp(noise(1.6), 3500) * np.exp(-t * 3.6) * 0.26
@lru_cache(None)
def taiko(): t = T(0.8); return np.tanh(2.6 * np.sin(2 * np.pi * (58 * t + 5 * (1 - np.exp(-t * 18)))) * np.exp(-t * 5.5)) * 0.9 + 0.3 * lp(noise(0.8), 900) * np.exp(-t * 40)
@lru_cache(None)
def shaker(): t = T(0.06); return bp(noise(0.06), 4500, 9000) * np.sin(np.pi * t / 0.06) * 0.12
@lru_cache(None)
def rim(): t = T(0.05); return np.sin(2 * np.pi * 1700 * t) * np.exp(-t * 110) * 0.22

def pitched(a, ratio):
    # Change register without moving consonants off their animation frames.
    import subprocess
    args = ["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
            "-af", f"asetrate={round(SR * ratio)},aresample={SR},atempo={1 / ratio}", "-f", "f32le", "-"]
    padded = np.pad(a, (0, SR // 5))
    data = subprocess.run(args, input=padded.astype("float32").tobytes(), stdout=subprocess.PIPE, check=True)
    return np.frombuffer(data.stdout, "float32")[:len(a)]

# How each voice is treated: register of the cries, LANGUAGE, the shouts and the quiet lines, then
# LANGUAGE's restored consonants, the level of the cries' reflections, and room on shouts and quiet lines.
K = {"local": dict(cry=0.96, lang=0.94, loud=0.91, calm=0.95, crisp=0.30, echo=(0.14, 0.11), room=(0.12, 0.08)),
     "eleven": dict(cry=0.89, lang=0.88, loud=0.85, calm=0.87, crisp=0.48, echo=(0.04, 0.03), room=(0.025, 0.012))}[VOICE]
def character_voice(a, ratio, clear=False):
    # Keep consonants on the lead. Only the lower part of the voice gets the heavy modulation.
    lead = pitched(a, ratio)
    pulse = np.sin(2 * np.pi * 47 * np.arange(len(a)) / SR)
    if clear: pulse *= np.interp(np.arange(len(a)) / SR, [.4, .52], [1, .2])
    if VOICE == "eleven":
        low = lp(pitched(a, ratio * 0.72), 1550)
        return fade(lead + .28 * lp(lead, 1800) * pulse + .19 * low * (1 + .36 * pulse), .002, .008)
    low = lp(pitched(a, ratio * 0.80), 1550)
    return fade(lead * (1 + .12 * pulse) + .14 * low * (1 + .42 * pulse), .002, .008)

# Blend in the first cut’s distortion, synthetic shriek and room.
CHAOS = float(os.environ.get("ARGGHH_CHAOS", 0.5))
# The long scream is the recorded one and the first cut's synthetic one at once. OVERLAP 1 is the level the
# synthetic one had there; FUSE is how hard the two are overdriven together, 0 for not at all.
OVERLAP, FUSE = float(os.environ.get("ARGGHH_OVERLAP", 0.9)), float(os.environ.get("ARGGHH_FUSE", 1.5))
def shriek(d, big, surge=False):
    n = int(d * SR); t = np.arange(n) / SR; u = t / d; r = np.random.default_rng(3)
    f = (190 + 190 * np.clip(u * 5, 0, 1) + 60 * np.sin(u * 3.0)) * (1 + 0.035 * np.sin(2 * np.pi * 7.3 * t)) * np.where(u > 0.86, 1 - (u - 0.86) * 3, 1)
    if surge: f *= np.interp(t, [2, 2.26, 2.43, 2.85, 3.85, 4.55], [1, .91, 1.15, 1, 1.08, 1])
    f *= 1 + 0.03 * lp(r.standard_normal(n), 60) * 12; p = np.cumsum(f) / SR
    g = 2 * (p % 1) - 1 + 0.9 * (2 * ((p * 0.5) % 1) - 1) + 0.6 * (2 * ((p * 1.007) % 1) - 1); src = g * (1 + 0.6 * np.sign(np.sin(2 * np.pi * p / 3))) + 0.3 * r.standard_normal(n)
    y = sum(a * bp(src, c - w, c + w, 1) for c, w, a in ((880, 130, 1.0), (1350, 150, 0.8), (2700, 260, 0.75), (3700, 350, 0.5))) + 0.12 * lp(src, 400)
    y = np.tanh(3.4 * y / np.std(y) * 0.6); return fade(lp(hp(y, 160), 6200), 0.015, 0.18) * 0.52 * (0.75 + 0.25 * big)
def blown(a):
    # The first cut's overdriven megaphone.
    ring = a * (1 + 0.5 * np.sin(2 * np.pi * 47 * np.arange(len(a)) / SR))
    return np.tanh(5.5 * (ring + 0.4 * hp(a, 1800))) * 0.42

def recorded(name, duration=None):
    a, sr = sf.read(f"{R}/audio/takes/{name}.wav")
    assert sr == SR and a.ndim == 1
    if duration is None: return a
    n = round(duration * SR)
    return fade(np.pad(a[:n], (0, max(0, n - len(a)))), 0.002, 0.012)

def foley(name, old_duration):
    # Keep the seeded noise sequence for subsequent effects and dialogue reverb.
    noise(old_duration)
    return recorded(name)

def sfx(k):
    r = {"key": lambda: 0.45 * bp(noise(0.05), 1500, 6000) * np.exp(-T(0.05) * 120),
     "enter": lambda: 0.7 * bp(noise(0.09), 700, 4500) * np.exp(-T(0.09) * 60),
     "pop": lambda: np.sin(2 * np.pi * np.cumsum(380 + 900 * T(0.09) / 0.09) / SR) * np.exp(-T(0.09) * 32) * 0.4,
     "boing": lambda: np.sin(2 * np.pi * np.cumsum(170 + 90 * np.sin(2 * np.pi * 13 * T(0.5)) * np.exp(-T(0.5) * 5)) / SR) * np.exp(-T(0.5) * 6) * 0.4,
     "ding": lambda: sum(np.sin(2 * np.pi * f * T(0.9)) for f in (1318, 1976, 2637)) * np.exp(-T(0.9) * 5) * 0.12,
     "tink": lambda: sum(np.sin(2 * np.pi * f * T(0.6)) for f in (3140, 4710, 6230)) * np.exp(-T(0.6) * 9) * 0.16,
     "blink": lambda: np.sin(2 * np.pi * np.cumsum(np.where(T(0.09) < 0.04, 900, 1300)) / SR) * np.exp(-T(0.09) * 25) * 0.25,
     "lick": lambda: foley("lick", 0.3),
     "drip": lambda: np.sin(2 * np.pi * np.cumsum(600 + 1400 * (T(0.1) / 0.1) ** 2) / SR) * np.exp(-T(0.1) * 28) * 0.4,
     "rumble": lambda: fade(lp(noise(1.2), 90, 3) * np.linspace(0.6, 3.6, int(1.2 * SR)), 0.1, 0.02) * 1.5,
     "stab": lambda: sum(chug(m, 0.55) for m in (30, 31)) * 0.6 + np.pad(taiko(), (0, 0))[: int(0.55 * SR)] * 0.8,
     "kettle": lambda: fade(np.sin(2 * np.pi * np.cumsum(1500 + 1500 * (T(1.0)) ** 1.5 + 60 * np.sin(2 * np.pi * 22 * T(1.0))) / SR) * np.linspace(0.05, 0.5, SR) + bp(noise(1.0), 3000, 8000) * np.linspace(0.02, 0.25, SR), 0.02, 0.004),
     "impact": lambda: np.tanh(2.5 * np.sin(2 * np.pi * (38 * T(1.4) + 14 * (1 - np.exp(-T(1.4) * 16)))) * np.exp(-T(1.4) * 3.2)) + 0.6 * lp(noise(1.4), 3800) * np.exp(-T(1.4) * 9) + crash()[: int(1.4 * SR)] * 0.7,
     "slam": lambda: taiko()[: int(0.45 * SR)] + 0.6 * snare_pad(0.45),
     "wind": lambda: fade(bp(noise(1.4), 350, 2600) * (0.6 + 0.3 * np.sin(2 * np.pi * 9 * T(1.4))), 0.05, 0.02) * 0.6,
     "whoosh": lambda: bp(noise(0.4), 500, 5000) * np.sin(np.pi * T(0.4) / 0.4) ** 3 * 0.8,
     "scrape": lambda: fade(sum(np.sin(2 * np.pi * np.cumsum(f * (1 + 0.5 * T(0.42))) / SR) for f in (2100, 2790, 3930, 5170)) * (0.6 + 0.4 * np.abs(lp(noise(0.42), 60) * 9)) * 0.09 + hp(noise(0.42), 5000) * 0.16, 0.01, 0.05),
     "gleam": lambda: sum(np.sin(2 * np.pi * f * T(1.8) + f) for f in (2093, 3136, 4186, 6272)) * np.exp(-T(1.8) * 2.2) * (0.7 + 0.3 * np.sin(2 * np.pi * 11 * T(1.8))) * 0.1,
     "heart": lambda: np.concatenate([kick(), np.zeros(int(0.02 * SR)), kick() * 0.7]) * 0.9,
     "crack": lambda: bp(noise(0.7), 900, 6000) * (np.random.default_rng(2).random(int(0.7 * SR)) > 0.985) * np.exp(-T(0.7) * 4) * 3,
     "slash": lambda: fade(hp(noise(0.45), 3000) * np.exp(-T(0.45) * 9), 0.001, 0.02) * 0.7 + sum(np.sin(2 * np.pi * f * T(0.45)) for f in (2900, 4350, 5870)) * np.exp(-T(0.45) * 7) * 0.14,
     "lonely": lambda: fade(bp(noise(3.4), 250, 900) * (0.5 + 0.4 * np.sin(2 * np.pi * 0.45 * T(3.4))), 0.4, 0.05) * 0.4,
     "slide": lambda: fade(bp(noise(0.5), 1500, 4500) * np.linspace(0.1, 0.4, int(0.5 * SR)), 0.05, 0.03) * 0.7,
     "splort": lambda: fade(lp(noise(2.2), 900) * (1 + 0.8 * np.sin(2 * np.pi * 17 * T(2.2))) * np.exp(-T(2.2) * 0.7) * 0.9 + np.sin(2 * np.pi * np.cumsum(90 + 60 * np.sin(2 * np.pi * 11 * T(2.2))) / SR) * 0.35, 0.004, 0.12),
     "squirt": lambda: fade(lp(noise(0.7), 2600) * (1 + 0.9 * np.sin(2 * np.pi * 26 * T(0.7))) * np.exp(-T(0.7) * 4.5) * 0.7 + np.sin(2 * np.pi * np.cumsum(420 - 380 * T(0.7)) / SR) * np.exp(-T(0.7) * 9) * 0.3, 0.004, 0.1),
     "stamp": lambda: taiko()[: int(0.3 * SR)] * 0.8 + bp(noise(0.3), 300, 2500) * np.exp(-T(0.3) * 50) * 0.8,
     "beep": lambda: fade(np.sign(np.sin(2 * np.pi * 1050 * T(0.38))) * 0.13, 0.005, 0.01),
     "clank": lambda: sum(np.sin(2 * np.pi * f * T(0.5)) for f in (410, 1130, 1870, 2960)) * np.exp(-T(0.5) * 11) * 0.22,
     "clunk": lambda: taiko()[: int(0.4 * SR)] * 0.7 + sum(np.sin(2 * np.pi * f * T(0.4)) for f in (230, 610, 940)) * np.exp(-T(0.4) * 16) * 0.3,
     "creak": lambda: foley("creak", 0.6)}
    return r[k]()
def snare_pad(d): s = snare(); return np.pad(s, (0, int(d * SR) - len(s)))

# the tune: one eight-bar elevator melody that keeps coming back in worse moods. (beat, midi, beats)
TUNE = [(0, 76, 1.5), (1.5, 79, .5), (2, 78, 1), (3, 76, 1), (4, 74, 1.5), (5.5, 71, .5), (6, 74, 2), (8, 72, 1.5), (9.5, 76, .5), (10, 74, 1), (11, 72, 1), (12, 71, 1.5), (13.5, 74, .5), (14, 69, 2)]
CH = [(52, (64, 67, 71, 74)), (57, (61, 67, 71, 76)), (50, (62, 66, 69, 73)), (47, (62, 66, 69, 74))]
def lounge(b, t0, t1, origin, g=1.0, bpm=112):
    e = 60 / bpm; tmp = bus(); k = 0
    while origin + k * e < t1:
        t = origin + k * e
        if t >= t0 - 1e-6:
            root, ch = CH[(k // 4) % 4]
            if k % 4 in (0, 2): put(tmp, bass(root - 12 + (7 if k % 4 == 2 else 0), e * 1.6), t, 0.9)
            for o in ((0,) if k % 2 == 0 else (0.5,)): [put(tmp, rhodes(m, e * 1.6), t + o * e, 0.8, -0.3 + 0.2 * i) for i, m in enumerate(ch)]
            put(tmp, shaker(), t, 1, 0.4); put(tmp, shaker(), t + e / 2, 0.6, 0.4)
            if k % 4 in (1, 3): put(tmp, rim(), t + (e / 2 if k % 4 == 3 else 0), 1, -0.3)
            for (bt, m, d) in TUNE:
                if int(bt) == k % 16: put(tmp, whistle(m, d * e), t + (bt % 1) * e, 0.9, 0.1)
        k += 1
    a, z = int(t0 * SR), int(t1 * SR); seg = tmp[a:z] * g; m = int(0.005 * SR); seg[-m:] *= np.linspace(1, 0, m)[:, None]; b[a:z] += seg   # hard cut on purpose, without the click
RIFF = [(0, 0), (.5, 0), (.75, 0), (1, 1), (1.5, 0), (1.75, 0), (2, 3), (2.5, 0), (2.75, 0), (3, 6), (3.5, 5)]
def thrash(b, t0, t1, root=28, bpm=184, g=1.0, tune=None, blast=False):
    e = 60 / bpm; tmp = bus(); k = 0
    while t0 + k * e * 4 < t1:
        t = t0 + k * 4 * e; up = [0, 0, 3, 1][k % 4]
        for i, (bt, iv) in enumerate(RIFF):
            d = ((RIFF[i + 1][0] if i + 1 < len(RIFF) else 4) - bt) * e; c = chug(root + up + iv, round(d * 0.98, 4), iv == 0)
            put(tmp, c, t + bt * e, 0.85, -0.75); put(tmp, c, t + bt * e + 0.011, 0.85, 0.75); put(tmp, bass(root + up + iv, round(d, 4)), t + bt * e, 0.55)
        for s in range(16): put(tmp, kick(), t + s * e / 4, 0.62 if s % 4 else 0.85) if (blast or s % 8 not in (4, 5)) else None
        for s in ((0.5, 1.5, 2.5, 3.5) if blast else (1, 3)): put(tmp, snare(), t + s * e, 0.95)
        for s in range(8): put(tmp, hat(), t + s * e / 2, 0.9, 0.35)
        if k % 2 == 0: put(tmp, crash(), t, 0.7, -0.3)
        if tune is not None:
            for (bt, m, d) in TUNE:
                if int(bt * tune) // 4 == k % int(16 * tune // 4 or 1): put(tmp, lead(m, round(d * tune * e, 4)), t0 + (k - k % int(16 * tune // 4 or 1)) * 4 * e + bt * tune * e, 0.8, 0.1)
        k += 1
    a, z = int(t0 * SR), int(t1 * SR); seg = tmp[a:z] * g; m = int(0.012 * SR); seg[-m:] *= np.linspace(1, 0, m)[:, None]; b[a:z] += seg
def hit(b, t, root=28, d=1.0, g=1.0): c = chug(root, d); put(b, c, t, g, -0.7); put(b, c, t + 0.012, g, 0.7); put(b, crash(), t, g * 0.8); put(b, kick(), t, g)
def choir(d, notes):
    t = T(d); x = np.zeros(len(t))
    for m in notes:
        for det in (-0.12, 0, 0.13): p = (np.cumsum(hz(m + det) * (1 + 0.006 * np.sin(2 * np.pi * 5.2 * t + m + det * 20))) / SR) % 1; x += 2 * p - 1
    x = bp(x, 600, 1100, 1) + 0.6 * bp(x, 2400, 3200, 1) + 0.25 * lp(x, 500); return fade(x / np.std(x) * 0.12, 0.05, 0.25)

M, S, V = bus(), bus(), bus()
O = 1.62
lounge(M, 1.62, 12.5, O, 0.5); lounge(M, 14.3, 16.2, O, 0.5)
for i in range(16): put(M, snare(), 20.3 + i * 0.0625, 0.25 + i * 0.03)
thrash(M, 22.7, 25.85, 28, 184, 0.75); hit(M, 27.3, 28, 1.3, 0.8)
for i in range(18): put(M, taiko(), 28.6 + i * 0.15, 0.25 + i * 0.035, (-1) ** i * 0.4)
for i, m in enumerate((28, 29, 31, 34)): c = chug(m, 0.48); put(M, c, 29.3 + i * 0.5, 0.6, -0.6); put(M, c, 29.312 + i * 0.5, 0.6, 0.6)
c = verb(choir(1.75, (52, 59, 64, 68, 71, 76)), 1.6, 0.5); c = c[: int(1.9 * SR)]; put(M, fade(c, 0.01, 0.1), 31.3, 1.5); hit(M, 31.3, 28, 1.6, 0.55); hit(M, 34.92, 28, 0.75, 0.85)
thrash(M, 38.4, 40.2, 28, 208, 0.85, blast=True)
u = bus(); thrash(u, 40.2, 42.22, 23, 92, 0.9); M += np.stack([lp(u[:, i], 260) for i in (0, 1)], 1) * 1.1
hit(M, 42.9, 23, 0.7, 0.70)
for bt, m, d in ((0, 76, 1.1), (1.15, 71, .5), (1.6, 72, 1.3)): put(M, verb(whistle(m, d) * 0.9 + bp(noise(d), 900, 2600) * np.hanning(int(d * SR)) * 0.06, 1.5, 0.6), 44.2 + bt * (0.55), 0.8, 0.2)
thrash(M, 47.5, 50.0, 40, 224, 0.72, tune=0.5, blast=True)
for bt, m, d in TUNE[:6]: put(M, box(m + 12, 1.0), 51.0 + bt * 0.36, 0.55, 0.2)
thrash(M, 53.7, 55.3, 28, 208, 0.8, blast=True)
lounge(M, 55.3, 60.95, O - 6.0, 0.46)
for bt, m, d in TUNE:   # the same tune at its own funeral
    mm = {76: 76, 79: 79, 78: 77, 74: 74, 71: 71, 72: 72, 69: 69}[m]; t = 61.45 + bt * 0.35
    if t < 66.8: put(M, organ(mm - 12, d * 0.35), t, 0.9)
for i, ch in enumerate(((40, 52, 55, 59), (38, 50, 53, 57), (36, 48, 52, 57), (35, 47, 51, 54))): [put(M, organ(n, 1.38), 61.45 + i * 1.4, 0.55) for n in ch if 61.45 + i * 1.4 < 66.7]
thrash(M, 67.0, 70.95, 28, 184, 0.72, tune=0.5); hit(M, 72.9, 23, 0.7, 0.9)

for name, (t, d, intensity) in zip(("scream", "strike", "snap"), Q["scream"], strict=True):
    cry = recorded(name, d) * (0.75 + 0.25 * intensity)
    cry = character_voice(cry, K["cry"])
    wild = shriek(d, intensity, name == "scream"); wild = np.pad(wild, (0, max(0, len(cry) - len(wild))))[:len(cry)]
    over = OVERLAP if name == "scream" else CHAOS   # the big one gets the first cut's whole scream on top
    if name == "scream":
        # Pull back for a beat before the letters hit, then strain harder into the gale.
        sec = np.arange(len(cry)) / SR
        wild *= np.interp(sec, [1.8, 2.24, 2.3, 2.65, 4.55], [.9, .45, 1.35, 1, 1])
        cry *= np.interp(sec, [2, 2.25, 2.3, 3.3, 4.55], [1, .65, 1.45, 1.2, 1.3])
    both = 0.94 * cry + 1.15 * over * wild
    if name == "strike": both *= .8
    if name == "scream" and FUSE:
        # Overdrive the two together, so they growl against each other like one throat.
        hot = np.tanh(FUSE * both); both = hot * np.sqrt(np.mean(both ** 2) / np.mean(hot ** 2))
    put(S, both, t); put(S, wild, t + 0.017, 0.6 * over, 0.8); put(S, wild, t + 0.031, 0.35 * over, -0.9)
    # Short reflections leave the attack in the centre and the cut to the next gag dry.
    put(S, lp(cry, 4800), t + 0.029, K["echo"][0], -0.9)
    put(S, lp(cry, 3900), t + 0.046, K["echo"][1], 0.9)
G = {"key": .8, "pop": .8, "impact": .85, "slam": .8, "beep": .9, "wind": .8, "kettle": .8}
memo = {}
for k, t, *gain in Q["sfx"]:   # an optional third value turns one effect down
    memo.setdefault(k, sfx(k)); put(S, memo[k], t, G.get(k, 1.0) * (gain[0] if gain else 1))

LOUD = {"a_lang", "a_yes", "a_hate"}
hold = np.zeros(N)
for k, t in Q["voice"].items():
    a, sr = sf.read(voice_path(k)); a = resample_poly(a, SR // 100, sr // 100) if sr % 100 == 0 else np.interp(np.arange(0, len(a) / sr, 1 / SR), np.arange(len(a)) / sr, a)
    if k.startswith("a_"):
        if k == "a_lang":
            a = character_voice(a, K["lang"]) + K["crisp"] * hp(a, 2700)
        elif k == "a_next":
            a = fade(pitched(a, (1 + K["calm"]) / 2), .002, .008)
        else:
            a = character_voice(a, K["loud"] if k in LOUD else K["calm"], k == "a_hate")
    a = hp(a, 110) / (np.sqrt(np.mean(a[np.abs(a) > 0.02] ** 2)) + 1e-6) * 0.17
    if k in LOUD:
        # Hold the duck through unvoiced consonants, especially the /str/ under the drums.
        i = int(t * SR)
        hold[i:i + len(a)] = fade(np.ones(len(a)), 0.025, 0.08)
        drive = grit = CHAOS * .65
        if k == "a_hate":  # Keep the attack, ease off the megaphone on strawberry.
            sec = np.arange(len(a)) / SR
            grit *= np.interp(sec, [.4, .52], [1, .25])
            M[i:i + len(a)] *= np.interp(sec, [.35, .45, sec[-1] - .1, sec[-1]], [1, .68, .68, 1])[:, None]
        a = (1 - grit) * (a + 0.12 * hp(a, 2300)) + grit * 0.71 * blown(a)
        a = verb(a, 0.5, K["room"][0] + drive * .18)
    elif k == "d_death": a = verb(a, 1.8, 0.35)
    else: a = verb(a, 0.35, K["room"][1] if k.startswith("a_") else 0.08) * 1.15
    if k == "y_yay":   # Carry the end of the vowel over the fountain.
        a *= np.interp(np.arange(len(a)) / SR, [0, .5, 1.75, 2], [1.23, 1.12, 1.45, 1])
        i = int(t * SR)
        M[i:i + len(a)] *= (1 - .23 * fade(np.ones(len(a)), .05, .55))[:, None]
    put(V, a, t, 2.0 if k in LOUD else 1.0)
env = np.abs(V).max(1); w = int(0.06 * SR); env = np.convolve(env, np.ones(w) / w, "same")
M *= (1 - 0.62 * np.maximum(hold * (1 - CHAOS), np.clip(env / 0.07, 0, 1)))[:, None]
S *= (1 - 0.48 * (1 - CHAOS) * hold)[:, None]
mix = 0.72 * M + 0.62 * S + 1.0 * V
for a, z in ((17.22, 17.7), (72.95 + 0.6, 73.6)): i, j = int(a * SR), int(z * SR); mix[i:j] *= 0.0 if a < 20 else np.linspace(1, 0, j - i)[:, None]
push = np.zeros(N)   # keep the extra drive on the long scream alone
push[int(18.0 * SR):int(22.7 * SR)] = 1
push = np.convolve(push, np.ones(441) / 441, "same")
mix = np.tanh(mix * (1.15 + 0.6 * CHAOS * push)[:, None]) * 0.9
# Headphones: the long scream comes straight out of silence, so take it down as a whole and soften its piercing top.
EASE = float(os.environ.get("ARGGHH_EASE", 2))   # dB
i, j = int(18.0 * SR), int(22.7 * SR); cut = mix[i:j]
edge = np.interp(np.arange(j - i) / SR, [2, 3], [.4, .58])   # more so as it wears on
soft = np.stack([cut[:, c] - edge * bp(cut[:, c], 2300, 5500, 1) for c in (0, 1)], 1) * 10 ** (-EASE / 20)
back = np.interp(np.arange(j - i) / SR, [4.6, 4.7], [1, 0])[:, None]; mix[i:j] = soft * back + cut * (1 - back)
sf.write(f"{R}/out/mix.wav", mix, SR, subtype="PCM_24"); print("peak", np.abs(mix).max().round(3))
for n, b in (("music", M), ("voice", V)): sf.write(f"{R}/out/stem-{n}.wav", np.clip(b, -1, 1), SR)
