"""Use the edited argghh performances and generate the other dry lines locally with Kokoro."""
import os, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np, soundfile as sf
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
YAY, DOC = "af_heart", "bm_george"
TAKES = {"a_lang", "a_yes", "a_berry", "a_hate", "a_next"}
# argghh's voice: "local" (Qwen, in git) or "eleven" (ElevenLabs, licence-limited and not in git, see README)
VOICE = os.environ.get("ARGGHH_VOICE", "local")
TAKES_DIR = {"local": "audio/takes", "eleven": "audio/takes-eleven"}[VOICE]


def voice_path(name):
    # Both lip sync and the mix must ignore cached Kokoro versions of these lines.
    directory = TAKES_DIR if name in TAKES else "out/voice"
    return f"{R}/{directory}/{name}.wav"


LINES = {
 "y_hi": (YAY, "Hi! I'm yay! Yet another yogurt!", 1.12),
 "y_clean": (YAY, "Packages to clean build?", 1.2),
 "y_diffs": (YAY, "Diffs to show?", 1.2),
 "y_deps": (YAY, "Remove make dependencies after install?", 1.3),
 "y_install": (YAY, "Proceed with install?", 1.2),
 "y_proceed": (YAY, "Proceed with proceeding?", 1.15),
 "y_ok": (YAY, "Are you okay? Yes, or no?", 1.05),
 "y_whose": (YAY, "Um... whose blood?", 1.05),
 "y_spoon": (YAY, "Is that... a spoon?", 1.0),
 "y_oh": (YAY, "Oh. I'm yogurt.", 0.95),
 "y_murder": (YAY, "Proceed with murder? Yes, or no?", 1.1),
 "y_work": (YAY, "Did it work?", 1.0),
 "y_yay": (YAY, "Yay! We did it!", 0.92),
 "d_death": (DOC, "Time of death.", 0.95),
 "y_remove": (YAY, "Remove yay? Yes, or no?", 0.95),
}

def cheer(a, sr):
    # Take just the first word. Follow matching glottal pulses through the vowel,
    # then overlap their windows at the rising pitch of the cheer.
    from scipy.interpolate import PchipInterpolator
    rate = int(sr * 1.09)
    marks = [int(.085 * rate)]
    while marks[-1] < .412 * rate:
        i = marks[-1]
        # Around 173–358 Hz at the final sample rate.
        corr = np.correlate(a[i-65:i+220], a[i-65:i+65], "valid")
        marks.append(i + 73 + corr[73:152].argmax())
    marks = np.asarray(marks)
    samples = np.arange(len(a))
    y = np.zeros(rate * 2)
    y[:marks[0]] = a[:marks[0]]
    pos = marks[0]
    # Let the attack and release move quickly, with a breath of space before the final lift.
    contour = PchipInterpolator([.08, .22, .36, .6, .93, 1.19, 1.48, 1.72, 1.84, 2],
                                [232, 312, 368, 351, 317, 326, 361, 386, 355, 244])
    while pos < len(y):
        t = pos / rate
        src = rate * np.interp(t, [.085, .17, .42, .9, 1.45, 1.76, 1.88, 2],
                               [.085, .155, .194, .245, .282, .312, .348, .412])
        i = marks[np.argmin(abs(marks - src))]
        pitch = contour(t) + (3 + 4*t)*np.sin(29*t + 3*t*t) + 2*np.sin(51*t)
        step = rate / pitch
        j = np.arange(max(marks[0], int(pos-step)+1), min(len(y), int(pos+step)+1))
        y[j] += np.interp(i + j - pos, samples, a) * (.5 + .5 * np.cos(np.pi * (j - pos) / step))
        pos += step
    env = np.sqrt(np.convolve(y*y, np.ones(1600)/1600, "same"))
    gain = np.interp(np.arange(len(y))/rate, [0, .02, .23, .65, 1.2, 1.72, 1.85, 2],
                     [0, .18, .25, .21, .165, .255, .2, 0])
    return y * gain / np.maximum(env, .03)**.8

def run(names):
    from kokoro_onnx import Kokoro
    k = Kokoro(f"{R}/models/kokoro-v1.0.onnx", f"{R}/models/voices-v1.0.bin")
    out = []
    for n in names:
        v, t, s = LINES[n]
        a, sr = k.create(t, voice=v, speed=s, lang="en-gb" if v[0] == "b" else "en-us")
        if n == "y_yay": a = cheer(a, sr)
        sr = int(sr * {YAY: 1.09, DOC: 0.9}[v])
        sf.write(voice_path(n), a, sr); out.append((n, len(a) / sr))
    return out
if __name__ == "__main__":
    todo = sys.argv[1:] or list(LINES)
    for n in todo:
        if n in TAKES:
            print(f"{n:10s} {sf.info(voice_path(n)).duration:.2f} (edited take)")
    todo = [n for n in todo if n not in TAKES]
    if not todo:
        sys.exit(0)
    workers = min(3, len(todo))
    with ProcessPoolExecutor(workers) as ex:
        for r in ex.map(run, [todo[i::workers] for i in range(workers)]):
            for n, d in r: print(f"{n:10s} {d:.2f}")
