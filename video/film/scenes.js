import { readFileSync, existsSync } from "node:fs"
import { C, W, H, FPS, Path2D, clamp, lerp, prog, ease, hash, rnd, dither, poly, ellipse, shape, at, text, measure, rage, paper, flat, speed, arrows, goo, splat } from "./lib.js"
import { argghh, yay, paru, spoon, card, SPOON, CUT, mitt, limb } from "./cast.js"
import { VOICE, END } from "./cues.js"
const url = (p) => new URL(p, import.meta.url)
export const DATA = JSON.parse(readFileSync(url("./data.json")))
const NAME = DATA.name.toUpperCase()
const ENV = existsSync(url("../out/env.json")) ? JSON.parse(readFileSync(url("../out/env.json"))) : {}
const say = (k, T) => { const e = ENV[k], i = Math.round((T - VOICE[k]) * FPS); return e && i >= 0 && i < e.length ? e[i] : 0 }
const beat = (T) => { const u = (T * 2.6) % 1; return Math.exp(-u * 7) + 0.6 * Math.exp(-(((u + 0.72) % 1)) * 9) }
const boil = (T) => Math.floor(T * 12)
const drop = (t) => (t <= 0 ? null : t < 0.17 ? { y: lerp(-1100, 0, (t / 0.17) ** 2), sx: 0.86, sy: 1.18 } : { y: 0, ...squash((t - 0.17) / 0.5) })
const squash = (u) => (u >= 1 ? { sx: 1, sy: 1 } : { sx: 1 + 0.3 * Math.cos(u * 11) * (1 - u) ** 2, sy: 1 - 0.32 * Math.cos(u * 11) * (1 - u) ** 2 })
const shadow = (x, cx, cy, rx) => dither(x, [cx - rx, cy - rx * 0.13, rx * 2, rx * 0.26], (a, b) => 0.75 * clamp(1.25 - Math.hypot((a - cx) / rx, (b - cy) / (rx * 0.13)) * 1.1), "#8fa79d", null, 6)
const kick = (x, T, amt) => { x.translate(W / 2, H / 2); x.rotate(rnd(T * 91) * amt * 0.0006); x.scale(1 + amt * 0.0016, 1 + amt * 0.0016); x.translate(-W / 2 + rnd(T * 77) * amt, -H / 2 + rnd(T * 53) * amt) }
const bloodwash = (x, T, k, fg = C.blood, bg = C.ink) => dither(x, [0, 0, W, H], (a, b) => k * (b / H) * 1.3 + 0.16 * Math.sin(a / 130 + T * 3) * Math.sin(b / 90 - T * 5), fg, bg, 8)
const burst = (x, T, fg, bg, cx = 960, cy = 540, n = 9, spin = 0.35) => dither(x, [0, 0, W, H], (a, b) => { const A = Math.atan2(b - cy, a - cx), r = Math.hypot(a - cx, b - cy) / 1100; return Math.sin(A * n + T * spin * n) > 0 ? 1.05 - r * 0.75 : 0.06 + r * 0.1 }, fg, bg, 8)
const drips = (x, T, col, n = 13, len = 1) => { x.fillStyle = col; x.fillRect(0, 0, W, 26); for (let i = 0; i < n; i++) { const cx = (i + 0.5 + rnd(i) * 0.3) * (W / n), l = (60 + hash(i * 3) * 190) * len * (0.75 + 0.25 * Math.sin(T * 1.3 + i)), w = 20 + hash(i * 7) * 22; const p = new Path2D(); p.moveTo(cx - w * 1.8, 20); p.quadraticCurveTo(cx - w * 0.8, 30, cx - w * 0.55, l); p.arc(cx, l, w * 0.55, Math.PI, 0, true); p.quadraticCurveTo(cx + w * 0.8, 30, cx + w * 1.8, 20); x.fill(p) } }

// all of them real. He can never remember which is which
const FLAGS = ["-S", "-Ss", "-Si", "-Sii", "-Syu", "-Syyu", "-Rns", "-Qu", "-Yc", "-Qm", "-Ql"]
const QS = [["Packages to cleanBuild?", "[N]one [A]ll", 4.55], ["Diffs to show?", "[N]one [A]ll", 6.1], ["Remove make dependencies after install?", "[y/N]", 7.25], ["Proceed with install?", "[Y/n]", 9.4], ["Proceed with proceeding?", "[Y/n]", 10.8]]

function hello(x, t, T) {
  paper(x)
  text(x, "$", 140, 190, 64, C.blue)
  const typed = "yay".slice(0, [0.35, 0.5, 0.65].filter((k) => t > k).length); text(x, typed, 220, 190, 64, C.ink)
  if (T % 0.8 < 0.45 || t < 1) { x.fillStyle = C.ink; x.fillRect(222 + typed.length * 38.4, 138, 34, 62) }
  ;[..."yay"].forEach((c, i) => { const u = prog(t, 1.3 + i * 0.12, 1.65 + i * 0.12); if (u > 0) at(x, 140 + i * 245, 650, 1, 0, () => text(x, c, 0, 0, 420, C.blue), 1, ease.back(u)) })
  const s = "yet another yogurt", n = Math.floor(prog(t, 2.45, 3.3) * s.length); text(x, s.slice(0, n), 150, 850, 62, C.ink)
  const d = drop(t - 1.45)
  if (d) { shadow(x, 1430, 952, 330); yay(x, { x: 1430, y: 950 + d.y, s: 1.95, sx: d.sx, sy: d.sy, seed: boil(T), mouth: say("y_hi", T), sparkle: 1, blink: t > 3.9 && t < 4.05 ? 1 : 0, armR: [200 + Math.sin(T * 14) * 26, -330], rot: Math.sin(T * 5) * 0.025 }) }
}
const askWidth = (x, q, h, size) => measure(x, `==> ${q} ${h}  `, size) + size * 1.5
function questions(x, t, T) {
  paper(x, -T * 14)
  const k = QS.filter((q) => T >= q[2]).length, nag = ["y_clean", "y_diffs", "y_deps", "y_install", "y_proceed"].reduce((a, v) => a + say(v, T), 0)
  // nobody has noticed the guy at the back yet
  if (T > 7.6) { const u = prog(T, 7.6, 12.4), hop = T > 9.6 ? 0.36 : 0.2; const s = T > 11 ? 0.49 : hop; shadow(x, 1560, 1036, 210 * s); argghh(x, { pulse: beat(T), x: 1560, y: 1034, s, heat: u * 0.5, shake: u * 9, seed: Math.floor(T * 24), lid: u > 0.6 ? 0.3 * Math.abs(rnd(boil(T))) : 0 }) }
  const near = lerp(1.55, 1.22, ease.back(prog(T, QS[2][2] + 0.08, QS[2][2] + 0.4)))
  shadow(x, 360, 992, 175 * near)
  yay(x, { x: 360, y: 990, s: near, seed: boil(T), mouth: nag, sparkle: 1, look: [0.5, -0.1], blink: T % 1.7 < 0.1 ? 1 : 0, rot: Math.sin(T * 7) * 0.04, step: Math.sin(T * 14), armR: [170, -210 - 90 * Math.abs(Math.sin(T * 7))] })
  QS.forEach(([q, h, at0], i) => { const u = prog(T, at0, at0 + 0.25); if (u <= 0) return; const end = QS[i + 1]?.[2] ?? 12.35; card(x, q, lerp(2000, 1864 - askWidth(x, q, h, 50), ease.back(u)), 48 + i * 134, 50, { hint: h, ans: T > end - 0.17 ? (h[1] === "N" ? "N" : "y") : "", rot: rnd(i + 2) * 0.005 }) })
}
function simmer(x, t, T) {
  dither(x, [0, 0, W, H], (a, b) => clamp((b - lerp(1000, 420, prog(t, 0, 1.2))) / 700) * 0.9, C.blood, C.paper, 8)
  argghh(x, { pulse: beat(T), x: 960, y: 1290, s: 2.5 + t * 0.12, heat: 0.2 + t * 0.25, shake: 3 + t * 4, seed: Math.floor(T * 24), twitch: 1, eyeL: 1 + t * 0.1, eyeR: 0.9, pupil: 0.8, vein: t > 0.6 ? 0.9 : 0, armL: [-215, -70], armR: [215, -70] })
}
function eye(x, t, T) {
  flat(x, C.ink); const s = 8.4 + t * 1.5
  argghh(x, { pulse: beat(T), x: 960 + 58 * s, y: 560 + 272 * s, s, seed: Math.floor(T * 24), shake: 1, twitch: 0.9, pupil: 0.55 - t * 0.3, heat: 0.5, anger: 1 })
}
function okay(x, t, T) {
  paper(x); yay(x, { x: 960, y: 1290 + Math.sin(T * 3) * 10, s: 2.9, seed: boil(T), sparkle: 1, label: false, mouth: say("y_ok", T), rot: 0.05 * Math.sin(T * 3.4), blink: t > 1.55 && t < 1.7 ? 1 : 0 })
  card(x, "Are you okay?", 960 - askWidth(x, "Are you okay?", "[Y/n]", 62) / 2, 905 + (1 - ease.back(prog(t, 0, 0.25))) * 260, 62, {})
}
function boiling(x, t, T) {
  const u = prog(t, 0, 0.95); bloodwash(x, T, 0.35 + u * 0.75, C.blood, C.paper)
  kick(x, T, u * 16)
  argghh(x, { pulse: beat(T), x: 960, y: 1130, s: 2.1 + u * 0.25, heat: 0.55 + u * 0.45, shake: 6 + u * 16, seed: Math.floor(T * 24), lid: 0.25 + u * 0.6 * Math.abs(rnd(Math.floor(T * 24) + 3)) + u * 0.2, lidRot: rnd(Math.floor(T * 24)) * 0.35 * u, twitch: 1 + u, eyeL: 1.1 + u * 0.5, eyeR: 0.9 - u * 0.2, pupil: 0.6 - u * 0.4, vein: 0.8 + u * 0.8, armL: [-230, -150 - 30 * u], armR: [230, -150 - 30 * u] })
}
function calm(x, t, T) {
  paper(x); shadow(x, 1130, 902, 90); shadow(x, 830, 902, 70)
  argghh(x, { pulse: beat(T), x: 1130, y: 900, s: 0.46, heat: 1, eyeL: 1.3, pupil: 0.3, lid: t > 0.52 ? 0.4 : 0, look: [-0.8, 0], anger: 0.6 }); yay(x, { x: 830, y: 900, s: 0.5, sparkle: 1, look: [0.8, 0], seed: 2 })
}
// Full-screen inversions are held for several frames: no more than three flashes in any second.
function impact(x, t, T) {
  const k = Math.floor(t * 8) % 2; flat(x, k ? C.ink : C.bone); speed(x, 960, 560, k ? C.bone : C.ink, { seed: k * 9 + 3, inner: 420, n: 80, width: 0.05 })
  argghh(x, { pulse: beat(T), x: 960, y: 1080, s: 2.2, silhouette: false, heat: 0, mouth: 1.3, body: k ? C.bone : C.ink, key: k ? C.ink : C.bone, eyeL: 1.5, pupil: 0.1, lid: 1.6, armL: [-280, -400, -0.4], armR: [280, -400, 0.4], openL: true, openR: true })
}
function scream(x, t, T) {
  const f = Math.floor(T * 24); burst(x, T, C.blood, C.deep, 960, 640, 11, 1.4); speed(x, 960, 640, C.ink, { seed: boil(T) * 3, inner: 760, n: 70, width: 0.035 })
  kick(x, T, 26)
  const s = 1.95 + t * 0.42
  argghh(x, { pulse: beat(T), x: 960, y: 1120 + t * 60, s, heat: 1, mouth: 1.25 + 0.3 * Math.abs(Math.sin(T * 31)) + t * 0.12, shake: 14, seed: f, lid: 1.4 + Math.abs(rnd(f)) * 1.6, lidRot: T * 9, eyeL: 1.5 + rnd(f) * 0.1, eyeR: 1.1, pupil: 0.15, twitch: 2, armL: [-290 + rnd(f) * 14, -390, -0.4], armR: [290, -390 + rnd(f + 3) * 14, 0.4], openL: true, openR: true })
  drips(x, T, C.blood, 15, ease.out(prog(t, 0.2, 2)) * 1.5)
  const n = Math.floor(t / 0.13)
  for (let i = Math.max(0, n - 8); i <= n; i++) { const u = (t - i * 0.13) / 0.95; if (u <= 0 || u >= 1) continue; const a = (i % 2 ? -0.22 : Math.PI + 0.22) + rnd(i * 5) * 0.4, d = 160 + u ** 1.5 * 1250; rage(x, i < NAME.length ? NAME[i] : NAME.at(-1), 960 + Math.cos(a) * d, 800 - Math.sin(a) * d * 0.7, 90 + u * 640, { fill: i % 3 ? C.bone : C.ink, stroke: i % 3 ? C.ink : C.bone, amt: 1.3, seed: f + i }) }
}
function letters(x, t, T) {
  const i = Math.min(NAME.length - 1, Math.floor(t / (1 / NAME.length))), u = (t - i / NAME.length) * NAME.length
  const [bg, fg, ed] = [[C.ink, C.blood, C.bone], [C.blood, C.bone, C.ink], [C.bone, C.ink, C.blood], [C.hot, C.ink, C.bone], [C.ink, C.bone, C.blood], [C.blood, C.ink, C.bone]][i % 6]
  dither(x, [0, 0, W, H], (a, b) => Math.hypot(a - 960, b - 540) / 1500 - 0.12, ed === C.bone && bg === C.ink ? C.wine : ed, bg, 10)
  kick(x, T, 24 * (1 - u)); at(x, 960, 540, 1.25 - 0.22 * ease.out(u), rnd(i + 2) * 0.13, () => rage(x, NAME[i], 0, 365, 1000, { fill: fg, stroke: ed, amt: 0.45 + u * 0.3, seed: Math.floor(T * 24), squeeze: 1.35 }))
}
function gale(x, t, T) {
  paper(x, T * 2600); const f = Math.floor(T * 24)
  for (let r = 0; r < 3; r++) { const s = NAME.at(-1).repeat(12), z = 330 + r * 30; rage(x, s, 900 + ((T * 2100 + r * 300) % (z * 0.6)), [330, 690, 1060][r], z, { fill: r === 1 ? C.blood : C.ink, stroke: C.paper, amt: 1.2, seed: f + r, edge: 0.03 }) }
  QS.forEach(([q, h], i) => { const u = t * 1.5 - i * 0.22; if (u > 0) card(x, q, lerp(-300, 2300, u), 130 + hash(i) * 720 - u * 200, 28, { hint: h, rot: u * 5 + i }) })
  kick(x, T, 14); const lean = 0.42 + rnd(f) * 0.03
  yay(x, { x: 1080 + t * 120 + rnd(f) * 6, y: 1010, s: 1.75, rot: lean, wind: 1.1, seed: f, shake: 7, mouth: 0.25, blink: 1, armL: [-230, -30], armR: [260, -250 + rnd(f) * 30], sweat: 0 }); lens(x, T, 21.0, 9, 5)
}
function radar(x, cx, cy, r, u, T) {
  const ax = [["rage", 1], ["blood pressure", 0.97], ["patience", 0.05], ["memory for flags", 0.02], ["inside voice", 0.03], ["teeth", 0.9]], P = (i, k) => { const a = -Math.PI / 2 + (i / ax.length) * Math.PI * 2; return [cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k] }
  x.strokeStyle = "#5d6b86"; x.lineWidth = 3
  for (const k of [0.33, 0.66, 1]) x.stroke(poly(ax.map((_, i) => P(i, k)), { r: 0.1 }))
  ax.forEach((_, i) => { x.beginPath(); x.moveTo(cx, cy); x.lineTo(...P(i, 1)); x.stroke() })
  const S = poly(ax.map(([, v], i) => P(i, v * u)), { r: 0.1 }); x.save(); x.clip(S); dither(x, [cx - r, cy - r, r * 2, r * 2], (a, b) => 0.35 + (Math.hypot(a - cx, b - cy) / r) * 0.75, C.blood, C.deep, 7); x.restore(); x.strokeStyle = C.hot; x.lineWidth = 6; x.stroke(S)
  ax.forEach(([l], i) => { const [a, b] = P(i, 1.14), al = Math.abs(a - cx) < 30 ? "center" : a > cx ? "left" : "right"; text(x, l, a, b + 12, 38, C.bone, { align: al }) })
}
function nameCard(x, t, T) {
  const f = boil(T); flat(x, C.ink); x.save(); x.beginPath(); x.moveTo(0, 0); x.lineTo(900, 0); x.lineTo(700, H); x.lineTo(0, H); x.clip(); burst(x, T, C.blood, C.deep, 400, 640, 8, 0.25); x.restore()
  x.fillStyle = C.bone; x.beginPath(); x.moveTo(900, 0); x.lineTo(916, 0); x.lineTo(716, H); x.lineTo(700, H); x.fill()
  kick(x, T, 30 * (1 - prog(t, 0, 0.3)))
  argghh(x, { pulse: beat(T), x: 410, y: 1080 - 20 * Math.sin(Math.min(1, t) * 3.1), s: 1.72, heat: 0.75, seed: f, eyeL: 1.15, pupil: 0.45, look: [0.5, 0], armL: [-190, -90, 0.2], armR: [240, -330, 0.2], shake: 2, lid: 0.12, vein: 1 })
  const u = prog(t, 0.02, 0.25); rage(x, NAME, 1382, 320, (880 / (0.6 * NAME.length)) * ease.slam(u), { fill: C.bone, stroke: C.blood, amt: 1, seed: f, edge: 0.05 })
  if (t > 0.35) radar(x, 1290, 735, 225, ease.back(prog(t, 0.35, 0.75)) * (1 + 0.015 * Math.sin(T * 40)), T)
}
function written(x, t, T) {
  const f = boil(T); dither(x, [0, 0, W, H], (a, b) => 0.5 * (b / H) ** 3, "#f0a3a8", C.bone, 8); kick(x, T, 26 * (1 - prog(t % 0.33, 0, 0.2)) * (t < 0.66 ? 1 : 0))
  rage(x, "WRITTEN IN", 960, 330, 230, { fill: C.ink, stroke: null, amt: 0.8, seed: f })
  if (t > 0.33) {
    const k = ease.slam(prog(t, 0.33, 0.55)); at(x, 960, 760, k, 0, () => rage(x, "BLOOD", 0, 90, 540, { fill: C.blood, stroke: null, amt: 0.7, seed: f, fat: 0.07, squeeze: 1.02 }))
    x.fillStyle = C.blood; for (let i = 0; i < 12; i++) { const cx = 210 + i * 137 + rnd(i) * 26, l = ease.out(prog(t, 0.55, 1.6)) * (60 + hash(i * 3) * 170), w = 9 + hash(i) * 11; x.beginPath(); x.moveTo(cx - w, 800); x.lineTo(cx - w * 0.7, 850 + l); x.arc(cx, 850 + l, w * 0.9, Math.PI, 0, true); x.lineTo(cx + w, 800); x.fill() }
    const u = ease.out(prog(t, 0.6, 1.35)); if (u > 0) goo(x, [...Array(14).keys()].map((i) => [i * 150, H + 130 - u * (120 + 30 * Math.sin(T * 5 + i * 1.7)), 130, i]), { fill: C.blood, edge: null })
  }
}
function whose(x, t, T) {
  paper(x); yay(x, { x: 960, y: 1290, s: 3, seed: boil(T), eye: 1.35, look: [Math.sin(t * 5) * 0.5, -0.9], mouth: say("y_whose", T) * 0.7, smile: 0.35, sweat: 0.6, armL: [-150, -190], armR: [150, -190] }); drips(x, T, C.blood, 13, ease.out(prog(t, 0, 0.7)) * 1.15)
  card(x, "Whose blood?", 960 - 400, 885, 56, { hint: "", w: 800, s: 1 })
}
function language(x, t, T) {
  const f = Math.floor(T * 24), m = say("a_lang", T); burst(x, T, C.deep, C.ink, 960, 420, 10, 1); kick(x, T, 8 + 24 * m)
  argghh(x, { pulse: beat(T), x: 960, y: 1360, s: 2.3, heat: 1, mouth: 0.15 + m * 0.95, seed: f, shake: 10, eyeL: 1.35, eyeR: 1, pupil: 0.25, twitch: 1.5, armL: [-270, -390, -0.4], armR: [270, -390, 0.4], openL: true, openR: true })
  if (t < 0.42) rage(x, "IT'S A", 960, 270, 260 * ease.slam(prog(t, 0.08, 0.22)), { seed: f, amt: 1 }); else rage(x, "LANGUAGE!!", 960, 285, 285 * ease.slam(prog(t, 0.42, 0.6)), { seed: f, amt: 1.2, fill: C.bone })
}
function reach(x, t, T) {
  const f = boil(T), u = ease.io(prog(t, 0.1, 0.42)), dig = u === 1 ? Math.sin(t * 60) : 0; burst(x, T, C.deep, C.ink, 960, 560, 8, 0.3)
  argghh(x, { pulse: beat(T), x: 960, y: 1060, s: 1.85, heat: 0.5, seed: f, look: [lerp(0.8, 0.95, u), 0.1], pupil: 0.5, behindR: u > 0.3, elbowR: lerp(1, 6.6, u) + dig * 0.35, armR: [lerp(262, 50, u), lerp(-110, -130, u) + dig * 14, 0], armL: [-215, -90], rot: -0.05 * u + dig * 0.008, eyeL: 1.1 })
}
function pull(x, t, T) {
  const k = Math.min(3, Math.floor(t / 0.5)), u = (t - k * 0.5) / 0.5, f = Math.floor(T * 24), [bg, fg] = [[C.blood, C.hot], [C.ink, C.wine], [C.hot, C.bone], [C.paper, C.rule]][k]
  if (k < 3) {
    flat(x, bg); at(x, 960, 540, 1, [-0.12, 1.32, -1.05][k], () => { for (let i = -9; i < 10; i++) { x.fillStyle = fg; x.fillRect(((i * 340 + hash(i) * 300 + u * 1700) % 3600) - 1800, i * 74, 300 + hash(i * 3) * 500, 12) }
      const hx = lerp(-230, 230, ease.io(u)), end = k ? 1700 : hx + 330 // the first grab is at the very end of the handle, and all three together are one handle long
      const bar = poly([[-1700, -38], [end, -38], [end, 38], [-1700, 38]], { r: k ? 4 : 36 }); shape(x, bar, C.steel, C.ink, 26); x.fillStyle = C.bone; x.fillRect(-1700, -22, end + 1670, 13); dither(x, [-1700, 8, end + 1670, 28], (a) => 0.45 + 0.3 * Math.sin((a - u * 1400) / 90), "#8794a3", null, 8)
      at(x, hx, 0, 2.7, 0, () => { shape(x, poly([[-52, -46], [52, -46], [56, 44], [-56, 44]], { r: 16, wob: 3, seed: f }), C.vein, C.bone, 12); x.strokeStyle = C.bone; x.lineWidth = 6; for (const i of [-24, 2, 28]) { x.beginPath(); x.moveTo(i, -44); x.lineTo(i, 26); x.stroke() } })
      for (let i = 0; i < 9; i++) { x.fillStyle = i % 2 ? C.hot : C.bone; at(x, hx - 180 - hash(f + i) * 330, rnd(f + i * 3) * 160, 1, hash(i) * 6, () => x.fillRect(0, 0, 46, 9)) } })
  } else { paper(x); shadow(x, 560, 984, 230); argghh(x, { pulse: beat(T), x: 560, y: 980, s: 1.1, heat: 0.7, seed: f, shake: 5, armR: [258, -400 + Math.sin(u * 40) * 12, 0.3], armL: [-200, -120], look: [0.7, -0.7], spoon: { rot: 0.42 + Math.PI, up: 230, tail: lerp(0.12, 0.63, ease.io(u)) * SPOON.len, bowl: false } }); shadow(x, 1420, 984, 190); yay(x, { x: 1420, y: 980, s: 1.1, look: [-0.7, -0.9 * u], seed: 2, eye: 1 + u * 0.4, sparkle: 1 }) }
}
function hero(x, t, T) {
  // opens on his face, then has to back off until the whole spoon fits
  const f = boil(T), u = ease.io(prog(t, 0.08, 0.5)), z = lerp(1.7, 1, u); burst(x, T, C.blood, C.deep, 960, 420, 12, 0.3); kick(x, T, 26 * (1 - prog(t, 0, 0.3)))
  at(x, lerp(960, 850, u), lerp(1370, 1030, u), 1.32 * z, 0, () => {
    argghh(x, { pulse: beat(T), heat: 1, seed: f, look: [0.45, -0.95], armR: [262, -250, 0], armL: [-215, -120, 0.3], eyeL: 1.2, pupil: 0.4, spoon: { up: SPOON.len - 250 / SPOON.k, glint: t > 0.45 ? 1.5 * Math.sin(prog(t, 0.45, 1.4) * Math.PI) : 0 } })
  })
}
function isSpoon(x, t, T) { paper(x); shadow(x, 960, 992, 250); yay(x, { x: 960, y: 990, s: 1.65, seed: boil(T), eye: t > 0.3 ? 1.4 : 1, look: [-0.75 + 0.35 * prog(t, 0.3, 1), lerp(0.2, -1, ease.io(prog(t, 0.3, 1)))], mouth: say("y_spoon", T) * 0.8, smile: 0.6, armR: [150, -190] }); card(x, "Is that... a spoon?", 960 - 505, 80 + (1 - ease.back(prog(t, 0.1, 0.35))) * -260, 48, {}); }
function yes(x, t, T) { const f = Math.floor(T * 24), m = say("a_yes", T); flat(x, C.ink); speed(x, 960, 500, C.wine, { seed: f, inner: 560 }); kick(x, T, 22 * m); argghh(x, { pulse: beat(T), x: 960, y: 1290, s: 2.9, heat: 0.8, mouth: t < 0.03 ? 0 : 0.14 + m * 0.7, seed: f, shake: 5, eyeL: 1.1, pupil: 0.4, armR: [262, -130, 0], spoon: { up: SPOON.len - 130 / SPOON.k } }); rage(x, "YES.", 960, 1015, 350 * ease.slam(prog(t, 0, 0.2)), { seed: f, amt: 0.9, fill: C.bone, stroke: C.ink }) }
function label(x, t, T) { const s = lerp(3.4, 8.6, ease.io(prog(t, 0.45, 0.85))), ly = lerp(-170, -52, ease.io(prog(t, 0.45, 0.85))); paper(x); yay(x, { x: 960 + lerp(0, 22 * s, prog(t, 0.45, 0.85)), y: 540 - ly * s, s, seed: 2, look: [0, 1.2], eye: 1.4, smile: 0.3 }) }
function oh(x, t, T) { paper(x); const z = 3.1 + t * 0.25; yay(x, { x: 960, y: 640 + 215 * z, s: z, seed: boil(T), eye: 1.45, look: [0, t < 0.35 ? 0.9 : 0], mouth: say("y_oh", T) * 0.6, smile: 0, sweat: 1, blush: 0 }); card(x, t < 0.68 ? "Oh." : "Oh. I'm yogurt.", 960 - 440, 890, 56, { hint: "", w: 880 }) }
function charge(x, t, T) {
  const f = Math.floor(T * 24); dither(x, [0, 0, W, H], (a, b) => 0.3 + 0.25 * Math.sin((a + T * 2600) / 210) + (b / H) * 0.3, C.blood, C.deep, 9); arrows(x, T, C.ink, { rows: 13, seed: 4, vel: 4200 }); arrows(x, T, C.hot, { rows: 13, seed: 60, vel: 7000, gapFrom: 3, gapTo: 11 })
  kick(x, T, 14); const st = Math.sin(T * 30), bx = lerp(430, 740, ease.io(prog(t, 0, 1.8)))
  at(x, bx, 1010 - Math.abs(st) * 46, 1, 0.1, () => argghh(x, { pulse: beat(T), x: 0, y: 0, s: 1.5, heat: 1, seed: f, step: st, mouth: 0.75 + 0.3 * Math.sin(T * 40), eyeL: 1.35, eyeR: 1, pupil: 0.2, look: [0.7, 0], lid: 0.8 + rnd(f) * 0.4, armL: [-265, -180 + st * 40, -0.3], armR: [268, -215, 0.15], spoon: { rot: 1.3 + Math.sin(T * 26) * 0.03, up: 330, bend: Math.sin(T * 30) * 40 } }))
  glass(x, T)
}
function murder(x, t, T) {
  dither(x, [0, 0, W, H], (a) => clamp((lerp(420, 1020, t / 2) - a) / 900) * 0.95, C.blood, C.paper, 9)
  const f = Math.floor(T * 6), up = ease.back(prog(t, 0, 0.3)); shadow(x, 1650, 1002, 200)
  yay(x, { x: 1650, y: 1000, s: 1.3, seed: boil(T), mouth: say("y_murder", T), eye: 1.4, look: [-0.9, -0.4], sweat: 1, smile: 0.7 })
  // held by the end of the handle, wound up behind his head: the bowl is the part that hits
  at(x, lerp(450, 490, t / 2), 1110, 1, 0.05, () => argghh(x, { pulse: beat(T), x: 0, y: 0, s: 1.42, heat: 1, seed: f, mouth: 1.1, eyeL: 1.4, eyeR: 1.05, pupil: 0.2, look: [0.8, 0.1], armL: [-262, -300, -0.5], armR: [lerp(268, 286, up), lerp(-215, -400, up), 0.3], step: 0.8, lid: 0.5, spoon: { rot: lerp(0.4, -1.02, up) - t * 0.04 + rnd(T * 24) * 0.01, up: 460, bend: 30 } }))
  card(x, "Proceed with murder?", 975, 60 + (1 - ease.back(prog(t, 0, 0.22))) * -250, 44, {}); glass(x, T)
}
function keyY(x, t, T) {
  const hit = t >= 0.68, f = Math.floor(T * 24), u = t - 0.68
  if (hit && u < 0.1) flat(x, C.bone); else dither(x, [0, 0, W, H], (a, b) => Math.hypot(a - 960, b - 800) / 1500, hit ? C.hot : C.wine, hit ? C.blood : C.ink, 9)
  if (hit) speed(x, 960, 760, C.ink, { seed: f, inner: 560, n: 60 }); kick(x, T, hit ? 44 * (1 - prog(u, 0, 0.6)) + 6 : t * 14)
  const d = hit ? 78 : 0
  shape(x, poly([[560, 560], [1360, 560], [1450, 1040], [470, 1040]], { r: 40 }), "#b9b09c", C.ink, 30); shape(x, poly([[620, 500 + d], [1300, 500 + d], [1370, 900 + d], [550, 900 + d]], { r: 46 }), C.bone, C.ink, 22)
  at(x, 960, 800 + d, 1, 0, () => text(x, "Y", 0, 40, 330, C.ink, { align: "center" }), 1.15, 0.95)
  if (hit) { x.strokeStyle = C.ink; x.lineWidth = 13; for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.28 + 0.3; x.beginPath(); let px = 960, py = 720; for (let k = 1; k < 6; k++) { x.lineTo(px, py); px += Math.cos(a + rnd(i * 7 + k) * 0.8) * 150; py += Math.sin(a + rnd(i * 7 + k) * 0.8) * 100 } x.stroke() } }
  const fy = hit ? 560 : lerp(60, -70, prog(t, 0, 0.6)); at(x, 960 + rnd(f) * (hit ? 0 : 10), fy, 5, Math.PI, () => { shape(x, poly([[-26, -20], [26, -20], [40, -300], [-40, -300]].map(([a, b]) => [a, -b]), { r: 6 }), C.vein, C.bone, 10); shape(x, poly([[-52, 38], [-56, -34], [-24, -48], [30, -48], [56, -30], [50, 38]], { r: 14, wob: 2, seed: f }), C.vein, C.bone, 10) })
  if (hit) { goo(x, [...Array(30).keys()].map((i) => { const a = hash(i * 2) * 6.28, r = 330 + u * (700 + hash(i * 3) * 1700); return [960 + Math.cos(a) * r, 700 + Math.sin(a) * r * 0.75, 18 + hash(i * 7) * 46, i, Math.cos(a) * 1.8, Math.sin(a) * 1.8] }), { fill: C.blood, lw: 16 }) }
  if (hit) for (let i = 0; i < 26; i++) { const a = hash(i) * 6.28, r = 300 + u * (900 + hash(i * 3) * 1500); at(x, 960 + Math.cos(a) * r, 700 + Math.sin(a) * r * 0.8, 1, a + T * 9, () => text(x, "y", 0, 0, 90 + hash(i * 9) * 130, i % 2 ? C.bone : C.ink)) }
}
function slash(x, t, T) {
  // five frames of the bowl going through him edge first, then the held inversion
  const k = Math.floor(t * 24 + 1e-6), inv = k > 4, s = 1.5, Y = 940, cut = (fn) => at(x, 960 + CUT.x * s, Y + CUT.y * s, 1, -CUT.a, fn), edge = inv ? 1300 : [-640, -300, 60, 450, 900][k]
  flat(x, inv ? C.ink : C.bone)
  cut(() => { x.fillStyle = inv ? C.bone : C.ink; const w = 170 * (1 - prog(t, 0.1, 0.4)) + 8; x.beginPath(); x.moveTo(-1300, 0); x.quadraticCurveTo((edge - 1300) / 2, -w * 1.7, edge, 0); x.quadraticCurveTo((edge - 1300) / 2, w * 0.4, -1300, 0); x.fill() })
  yay(x, { x: 960, y: Y, s, seed: 1, eye: 1.2, look: [0, 0], smile: 0.8, halo: inv ? C.bone : null })
  cut(() => {
    x.fillStyle = C.blood; x.fillRect(-1300, -7, edge + 1300, 14)
    if (!inv && k > 1) goo(x, [...Array(9).keys()].map((i) => [edge - 190 - hash(i) * 330, -30 - hash(i * 3 + k) * 130, 12 + hash(i * 7) * 22, i, 1.4, -0.3]), { fill: C.blood, lw: 14 })
    if (!inv) at(x, edge, 0, 1.2, lerp(-0.5, 0.55, k / 4), () => { limb(x, [0, 730], [60, 900], [300, 1200], 44, C.vein, C.bone); spoon(x, { y: 176 + SPOON.len - 60, up: SPOON.len - 60 }); mitt(x, 0, 730, 0, 1.3, k, C.vein, C.bone) })
  })
}
// where the cut-off piece comes to rest, in yay's own space: flat on its cut side
const REST = [-385, -CUT.y - 12, CUT.a]
function sunset(x, t, T) {
  const f = boil(T), G = 872; flat(x, C.ink); dither(x, [440, 90, 1040, 780], (a, b) => { const r = Math.hypot(a - 960, b - 560); return r > 470 ? clamp(0.4 - (r - 470) / 170) : 0.55 + (b - 200) / 900 }, C.blood, C.ink, 9); dither(x, [500, 90, 940, 520], (a, b) => (Math.hypot(a - 960, b - 560) < 462 ? 0.95 - (b - 90) / 420 : 0), C.hot, null, 9)
  x.fillStyle = C.ink; x.fillRect(0, G - 2, W, H); x.fillStyle = C.blood; x.fillRect(0, G - 4, W, 5)
  for (let i = 0; i < 9; i++) { const a = ((T * 420 * (0.6 + hash(i)) + i * 460) % 2500) - 300; x.fillStyle = i % 2 ? C.blood : C.hot; at(x, a, 260 + hash(i * 5) * 560 + Math.sin(T * 3 + i) * 26, 1, T * 2 + i, () => x.fillRect(-9, -5, 18, 10)) }
  // follow-through: gripped by the end of the handle, the bowl still up where the swing left it
  const rot = 0.6 + 0.02 * Math.sin(T * 1.6)
  argghh(x, { pulse: beat(T), x: 1210, y: G, s: 1.02, sx: 1.04, sy: 0.93, silhouette: true, armR: [205, -250, 0.6], armL: [-245, -170, 0], heat: 0, seed: f, spoon: { rot, up: SPOON.len - 90, key: C.bone } })
  // slides down the cut, tips off the edge, lands on the line, rocks once
  const lt = T - 46.5, sl = ease.in(prog(lt, 0, 0.42)) * 165, fall = prog(lt, 0.36, 0.6), S = [-Math.cos(CUT.a) * sl, Math.sin(CUT.a) * sl], rock = lt > 0.6 ? Math.exp(-(lt - 0.6) * 9) * Math.sin((lt - 0.6) * 26) : 0
  const piece = lt > 0 ? [lerp(S[0], REST[0], fall), lerp(S[1], REST[1], fall ** 2) - Math.abs(rock) * 26, lerp(-0.1 * prog(lt, 0.2, 0.42), REST[2], ease.io(fall)) + rock * 0.12] : null
  yay(x, { x: 640, y: G - 2, s: 1.1, seed: 2, halo: C.bone, mouth: say("y_work", T), look: [lt > 0.1 ? -0.4 : T > 45 && T < 46 ? -0.8 + (T - 45) * 1.6 : 0, lt > 0.5 ? 0.8 : 0], blink: (T > 44.6 && T < 44.75) || (T > 46.2 && T < 46.3) ? 1 : 0, cut: 1, empty: !!piece, piece, pieceFace: { eye: 0.9, look: [0.8, -0.7], blink: lt > 0.72 && lt < 0.84 ? 1 : 0 } })
  if (t > 1.2 && t < 2.6) card(x, "Did it work?", 300, 935, 42, {})
}
function geyser(x, t, T) {
  const f = Math.floor(T * 24); burst(x, T, C.bone, C.sky, 960, 760, 9, 1.2); kick(x, T, 30)
  // the fountain leaves the cut square on, then bends upright
  const s = 1.35, X = 1000, Y = 1050, cx = X + CUT.x * s, cy = Y + CUT.y * s, w = 104 + prog(t, 0, 0.5) * 60, D = [], jet = (h) => [cx - 150 * (1 - Math.exp(-h / 190)), cy - h]
  for (let i = 0; i < 26; i++) { const h = i * 40 - 20 + ((T * 900) % 40), [a, b] = jet(h); D.push([a + (Math.sin(i * 0.9 - T * 26) * 26 + rnd(i) * 20) * Math.min(1, i / 5), b, w * (0.8 + i * 0.022 + hash(i) * 0.2), i]) }
  for (let i = 0; i < 46; i++) { const u = (t * (0.8 + hash(i) * 0.7) + hash(i * 3)) % 1, a = rnd(i * 5) * 1.3, vx = Math.sin(a) * 1500, vy = -Math.cos(a) * 760 + 2100 * u; D.push([cx - 110 + vx * u, 500 - Math.cos(a) * 760 * u + u * u * 1050, 16 + hash(i * 7) * 48, i, vx / 1500, vy / 1500]) }
  goo(x, D, { shine: true })
  // she was full of them
  for (let i = 0; i < 7; i++) { const u = (t * 0.75 + i / 7) % 1, a = (i % 2 ? 1 : -1) * (0.55 + hash(i * 7) * 0.6); at(x, cx - 60 + Math.sin(a) * 1350 * u, 640 - Math.cos(a) * 900 * u + u * u * 900, 1, (u - 0.35) * (i % 2 ? 1.6 : -1.6), () => rage(x, FLAGS[(i * 4 + 4) % FLAGS.length], 0, 30, 96, { fill: C.honey, stroke: C.ink, amt: 0.3, seed: i, edge: 0.08 })) }
  const mouth = 0.6 + say("y_yay", T) * 0.6
  yay(x, { x: X, y: Y, s, seed: f, shake: 16, empty: true, mouth, blink: 1, halo: C.bone, armL: [-215, -290], armR: [215, -330], piece: [REST[0] - 10, REST[1] - Math.abs(Math.sin(T * 17)) * 34, REST[2] + Math.sin(T * 17) * 0.07] })
  const word = "y" + "a".repeat(2 + Math.floor(prog(t, 0, 1.4) * 7)) + "y"; rage(x, word, 960, 330, Math.min(330, 1540 / (0.6 * word.length)), { fill: C.bone, stroke: C.ink, amt: 0.6, seed: f, edge: 0.07 })
  if (t > 1.5) { const u = prog(t, 1.5, 2.1), S = []; for (let i = 0; i < 48; i++) { const k = prog(u, hash(i * 11) * 0.6, hash(i * 11) * 0.6 + 0.4); if (k > 0) S.push([(i % 8 + 0.5 + rnd(i) * 0.4) * 240, (Math.floor(i / 8) + 0.5 + rnd(i * 3) * 0.4) * 180, 40 + ease.out(k) * 230, i * 3]) } goo(x, S) }
}
function flood(x, t, T) { flat(x, C.goo); for (let i = 0; i < 16; i++) shape(x, ellipse(hash(i) * W, hash(i * 3) * H + t * 60, 12, 22, i), C.honey) }
function berry(x, t, T) {
  const f = boil(T), tw = prog(t, 2.95, 3.4); dither(x, [0, 0, W, H], (a, b) => (b / H) * 0.55, "#ffd0d6", C.sky, 9)
  const bl = [0.45, 0.75].some((k) => t > k && t < k + 0.13) ? 1 : 0, tg = t > 1.05 && t < 1.6 ? Math.sin(prog(t, 1.05, 1.6) * Math.PI) : 0
  if (tw) x.translate(rnd(T * 60) * 9 * tw, rnd(T * 71) * 9 * tw)
  argghh(x, { pulse: beat(T), x: 880, y: 1130, s: 2.05, heat: tw * 0.9, seed: f, goo: 1, gooFace: true, blink: bl, tongue: tg, mouth: say("a_berry", T), eyeL: 1 + tw * 0.4, eyeR: 1 - tw * 0.2, pupil: 1.4 - tw * 1.2, look: [t > 1.7 && t < 2.6 ? 0.5 : 0, t > 1.7 && t < 2.6 ? -0.6 : 0], armL: [-215, -70], armR: [215, -70], shake: tw * 6 })
  if (t > 2.05) text(x, "strawberry.", 1330, 195, 78, C.ink)
}
function hate(x, t, T) {
  const f = Math.floor(T * 24), m = Math.max(say("a_hate", T), t > 0.95 ? 0.7 : 0); burst(x, T, C.blood, C.ink, 960, 540, 12, 1.6); speed(x, 960, 540, C.hot, { seed: f, inner: 800, n: 40, width: 0.02 }); kick(x, T, 32)
  argghh(x, { pulse: beat(T), x: 960, y: 1240, s: 2.1, heat: 1, mouth: 0.35 + m * 1.1, seed: f, shake: 14, eyeL: 1.5, eyeR: 1.1, pupil: 0.12, twitch: 2, armL: [-290, -390, -0.4], armR: [290, -390, 0.4], openL: true, openR: true })
  goo(x, [...Array(26).keys()].map((i) => { const a = hash(i) * 6.28, r = 200 + t * (1500 + hash(i * 3) * 1500); return [960 + Math.cos(a) * r, 560 + Math.sin(a) * r * 0.7, 26 + hash(i * 5) * 46, i, Math.cos(a), Math.sin(a) * 0.7] }))
  if (t < 0.5) rage(x, "I HATE", 960, 290, 320 * ease.slam(prog(t, 0.05, 0.25)), { seed: f, amt: 1.1 }); else rage(x, "STRAWBERRY!!", 960, 300, 236 * ease.slam(prog(t, 0.5, 0.7)), { seed: f, amt: 1.1 })
}
const RACE = { y: [465, 710, 925], hit: 2.0, still: 2.6 }
function autopsy(x, t, T) {
  const b = DATA.benchmark, f = Math.floor(Math.min(t, RACE.still) * 12), ms = (v) => `${v.toFixed(1)} ${b.unit}`, val = (id) => b.rows.find((r) => r.id === id).value
  const rows = [...b.rows].sort((p, q) => q.value - p.value), last = rows.length - 1, { hit, y: Y } = RACE, arrive = (i) => 0.3 + i * 0.65
  const climb = (i) => (i === last ? prog(t, hit, hit + 0.125) ** 2 : i ? ease.io(prog(t, arrive(i) + 0.33, arrive(i) + 0.6)) : 0)
  const shove = (i) => (i === last ? ease.back(prog(t, hit + 0.04, hit + 0.36)) : climb(i))
  const slot = (i) => rows.reduce((n, _, j) => n + (j > i ? shove(j) : 0), i * (1 - climb(i))), yAt = (n) => { const k = clamp(Math.floor(n), 0, last - 1); return lerp(Y[k], Y[k + 1], n - k) }
  paper(x); splat(x, 1800, 85, 150, 3, C.blood, 0.15); splat(x, 1660, 40, 60, 9)
  kick(x, T, 22 * (1 - prog(t, 0.05, 0.25)) + (t > hit + 0.1 ? 46 * (1 - prog(t, hit + 0.1, hit + 0.34)) : 0) + (t > hit + 0.35 ? 18 * (1 - prog(t, hit + 0.35, RACE.still)) : 0))
  at(x, 960, 155, lerp(1, ease.slam(prog(t, 0, 0.2)), 0.12), 0, () => text(x, "TIME OF DEATH", 0, 10, 150, C.ink, { align: "center" }))
  text(x, `${b.what}, median of ${b.runs} runs`, 960, 268, 48, C.ink, { align: "center" })
  const max = rows[0].value, col = { yay: [C.blue, "#2f5fb8"], paru: [C.kraft, "#8a5c30"], argghh: [C.blood, C.deep] }
  if (t > hit) {
    const from = yAt(last), to = yAt(slot(last)), gone = prog(t, hit + 0.12, hit + 0.4)
    if (gone < 1) dither(x, [95, to, 230, from - to + 60], (a, c) => (1 - gone) * 1.1 * (1 - ((c - to) / (from - to + 60)) * 0.6) - Math.abs(a - 210) / 260, C.blood, null, 8)
    if (t > hit + 0.1) splat(x, 210, Y[0] - 14, 98 * ease.out(prog(t, hit + 0.1, hit + 0.22)), 21)
  }
  rows.forEach((r, i) => {
    const t0 = arrive(i), u = ease.out(prog(t, t0, t0 + 0.22)); if (!u) return
    const hurt = rows.reduce((n, _, j) => { const h = j === last ? hit + 0.04 : t0 + 9, k = prog(t, h, h + 0.5); return n + (j > i && k > 0 ? Math.sin(k * 15) * (1 - k) ** 2 : 0) }, 0)
    const hop = i && i < last ? Math.sin(climb(i) * Math.PI) : 0, wind = i === last ? prog(t, t0 + 0.2, hit) : 0, fly = i === last && t > hit && t < hit + 0.14, land = i === last ? squash(prog(t, hit + 0.125, RACE.still)) : { sx: 1, sy: 1 }, calm = i === last && t > hit + 0.3
    at(x, lerp(-1700, 0, u) + hop * 40, yAt(slot(i)), 1, 0, () => {
      const overtaking = climb(i) > 0 && climb(i) < 1
      if (overtaking) { x.fillStyle = C.paper; x.fillRect(385, -66, 1480, 132) }
      if (r.id === "yay") at(x, 210, 0, 1, hurt * 0.5, () => yay(x, { x: 0, y: 80, s: 0.46, dead: true, empty: true, seed: 2 }))
      else if (r.id === "paru") at(x, 210, -hop * 10, 1, hurt * 0.35 + hop * 0.12, () => paru(x, { x: 0, y: 82, s: 0.54, look: [0.2, t < arrive(last) ? 0.9 : t < hit + 0.3 ? 1 : T % 1.4 < 0.7 ? -1 : 1], seed: 2, shake: t > arrive(last) && t < hit ? 7 : 0 }))
      else argghh(x, { pulse: beat(T), x: 210, y: 112 + wind * (t < hit ? 16 : 0), s: 0.45, sx: fly ? 0.8 : t < hit ? 1 + wind * 0.14 : land.sx, sy: fly ? 1.35 : t < hit ? 1 - wind * 0.2 : land.sy, heat: 0.7 + wind * 0.3, seed: calm ? 4 : Math.floor(T * 24), shake: calm ? 0 : 3 + wind * 14, pupil: 0.6 - wind * 0.3, lid: t < hit + 0.3 ? wind * 0.9 : 0, mouth: t >= hit && !calm ? 1 : 0, ...(fly ? { armL: [-190, -430, 0], armR: [190, -430, 0] } : {}) })
      text(x, r.command, 384, 16, 44, C.ink)
      const bw = 580 * (r.value / max) * ease.out(prog(t, t0 + 0.08, t0 + 0.4)), bar = poly([[870, -48], [870 + bw, -48], [870 + bw, 48], [870, 48]], { r: 3 })
      shape(x, bar, col[r.id][0], C.ink, 14); x.save(); x.clip(bar); dither(x, [870, -48, bw + 2, 96], (a) => (a - 870) / 660, col[r.id][1], col[r.id][0], 7); x.restore()
      text(x, ms(r.value), 870 + bw + 34, 24, 68, C.ink)
    })
  })
  // scoped to this one command on purpose: it is not true of argghh in general
  if (t > hit + 0.35) { rage(x, `${(val("yay") / val("argghh")).toFixed(0)}x`, 1520, 530, 200 * lerp(1, ease.slam(prog(t, hit + 0.35, hit + 0.55)), 0.4), { fill: C.blood, stroke: C.ink, amt: 0.6, seed: f, edge: 0.05 }); text(x, "faster than yay at this", 1520, 612, 44, C.ink, { align: "center" }) }
}
function truck(x, ox, T) {
  at(x, ox, 960, 1, 0, () => {
    const b = poly([[0, -560], [760, -560], [760, -90], [0, -90]], { r: 26 }); shape(x, b, C.blue, C.ink, 26); x.save(); x.clip(b); dither(x, [0, -560, 760, 480], (a, c) => clamp((c + 330) / 260) * 0.6, "#2f5fb8", C.blue, 8); x.restore()
    shape(x, poly([[-40, -500], [60, -520], [60, -110], [-40, -110]], { r: 10 }), "#27497f", C.ink, 20)
    shape(x, poly([[780, -400], [960, -400], [1040, -230], [1040, -90], [780, -90]], { r: 22 }), C.bone, C.ink, 24); shape(x, poly([[820, -360], [940, -360], [990, -240], [820, -240]], { r: 10 }), C.sky, C.ink, 14)
    text(x, "GARBAGE", 410, -340, 128, C.bone, { align: "center" }); text(x, "COLLECTOR", 410, -210, 114, C.bone, { align: "center" }); text(x, "go runtime", 410, -470, 44, C.bone, { align: "center" })
    for (const w of [170, 560, 900]) { shape(x, ellipse(w, -56, 74, 74), C.ink); shape(x, ellipse(w, -56, 32, 32), C.steel); at(x, w, -56, 1, -ox / 74, () => { x.fillStyle = C.ink; x.fillRect(-4, -30, 8, 30) }) }
    if (T % 0.8 < 0.4) shape(x, ellipse(300, -590, 34, 24), C.honey, C.ink, 14); else shape(x, ellipse(300, -590, 34, 24), C.deep, C.ink, 14)
  })
}
const crane = (ox, angle, claw, open) => ({ shoulder: [ox + 120, 440], elbow: [ox + 120 + Math.cos(angle) * 330, 440 + Math.sin(angle) * 330], claw, open })
const swing = (ox, unfolded, stowed, raised, [hx, hy]) => {
  const c = crane(ox, lerp(stowed, raised, unfolded), [0, 0], lerp(0.12, 0.75, prog(unfolded, 0.6, 1))), [ex, ey] = crane(ox, raised).elbow
  const forearm = lerp(350, Math.hypot(hx - ex, hy - ey), unfolded), dangling = 1.6, a = unfolded < 0.6 ? lerp(Math.PI, dangling, prog(unfolded, 0, 0.6)) : lerp(dangling, Math.atan2(hy - ey, hx - ex), ease.io(prog(unfolded, 0.6, 1)))
  return { ...c, claw: [c.elbow[0] + Math.cos(a) * forearm, c.elbow[1] + Math.sin(a) * forearm] }
}
function drawCrane(x, { shoulder, elbow, claw, open }) {
  x.lineCap = x.lineJoin = "round"; x.beginPath(); x.moveTo(...shoulder); x.lineTo(...elbow); x.lineTo(claw[0], claw[1] - 30)
  x.strokeStyle = C.ink; x.lineWidth = 40; x.stroke(); x.strokeStyle = C.honey; x.lineWidth = 22; x.stroke()
  for (const k of [-1, 1]) at(x, claw[0], claw[1], 1, k * open, () => shape(x, poly([[0, -20], [k * 80, 40], [k * 50, 150], [k * 36, 60], [0, 20]], { r: 6 }), C.honey, C.ink, 14))
}
function collect(x, t, T) {
  const GRAB = 3.65, DROP = 4.3, FREE = 4.55, AWAY = 4.8, stow = 0.05, reach = -2.775, over = -1.9
  paper(x); x.fillStyle = C.ink; x.fillRect(0, 958, W, 8)
  const ox = (t < AWAY ? lerp(2150, 1010, ease.out(prog(t, 0.05, 2.5))) : lerp(1010, 2500, ease.in(prog(t, AWAY, 5.7)))) + Math.sin(t * 50) * 2
  const lift = ease.io(prog(t, GRAB, DROP - 0.1)), fall = prog(t, DROP, FREE) ** 2, held = t >= GRAB, cx = lerp(700, 1470, ease.io(prog(t, GRAB + 0.12, DROP))), cy = lerp(868, 256, lift) + fall * 420
  for (const [k, c] of [[C.ink, 9], [C.goo, 0]]) for (const [a, b, w, h] of [[250, 968, 210, 34], [150, 984, 110, 22], [370, 962, 90, 26], [330, 990, 130, 22], [452, 966, 40, 14]]) shape(x, ellipse(a, b, w + c, h + c), k)
  for (const p of [[186, 958], [260, 958], [350, 982]]) shape(x, ellipse(...p, 9, 5), C.honey)
  for (const [s, a, b, r] of [["-Syu", 118, 984, 0.12], ["-Rns", 262, 1002, -0.1], ["-Yc", 400, 990, 0.2]]) at(x, a, b, 1, r, () => text(x, s, 0, 0, 34, C.bone, { align: "center" }))
  if (t < FREE) yay(x, { x: cx, y: cy, s: 1.15, rot: -1.42 + (held ? Math.sin(t * 14) * 0.09 * lift * (1 - fall) : 0), dead: t > 3.45, eye: 0.9, blink: t < 3.45 && (t + 1.3) % 1.5 < 0.5 ? 1 : 0, look: [0, 0], empty: true, seed: 2, mouth: say("y_remove", T) * 0.7, smile: 0.7, feet: true, armL: [-160, -60], armR: [168, -80] })
  const hold = [cx - 210, cy - 185], out = ease.io(prog(t, 2.45, GRAB - 0.1)), back = ease.io(prog(t, FREE, FREE + 0.45))
  if (out > 0 && back < 1) drawCrane(x, !held ? swing(ox, out, stow, reach, hold) : t < FREE ? crane(ox, lerp(reach, over, lift), hold, 0.25) : swing(ox, 1 - back, stow, over, [ox + 250, 490]))
  truck(x, ox, t - 0.1)
  const cardY = lerp(-150, 48, ease.back(prog(t, 1.35, 1.55))) - 230 * ease.in(prog(t, GRAB - 0.05, GRAB + 0.12))
  if (t > 1.35 && t < GRAB + 0.12) card(x, "Remove yay?", 56, cardY, 54, { ans: t > 3.3 ? "y" : "" })
}
function end(x, t, T) {
  const f = boil(T); burst(x, T, C.blood, C.deep, 960, 430, 12, 0.12); kick(x, T, 30 * (1 - prog(t, 0.05, 0.4)))
  drips(x, T, C.blood, 13, ease.out(prog(t, 0.3, 5)) * 0.9)
  const stare = ease.io(prog(T, 70.95, 71.4)), nx = say("a_next", T)
  const z = 1560 / (0.6 * NAME.length); const d = drop(t - 0.2)
  if (d) { const sx = d.sx, sy = d.sy; argghh(x, { pulse: beat(T), x: 960, y: 562 + d.y, s: 1.06, sx, sy, heat: 0.85, seed: f, eyeL: 1.15 + stare * 0.2, eyeR: 0.95 + stare * 0.2, pupil: 0.55, look: [stare * 0.95, stare * 0.75], mouth: nx > 0.05 ? 0.13 + nx * 0.25 : 0, armR: [258, -196, 0], armL: [-262, -196, 0], spoon: { rot: 1.12, up: 500, bend: 40 * Math.sin(T * 9) * (1 - prog(t, 0.3, 1.6)) }, lid: T % 1.1 < 0.12 ? 0.25 : 0, vein: stare ? 0 : 0.9 }) }
  rage(x, NAME, 960, 830, z * ease.slam(prog(t, 0, 0.2)), { fill: C.bone, stroke: C.ink, amt: 0.75, seed: f })
  if (t > 0.9) { const w = measure(x, DATA.tagline, 54) + 90, u = ease.back(prog(t, 0.9, 1.15)); at(x, 960, 950, 1, 0, () => { shape(x, poly([[-w / 2, -50], [w / 2, -50], [w / 2, 50], [-w / 2, 50]], { r: 6 }), C.ink); text(x, DATA.tagline, 0, 19, 54, C.bone, { align: "center" }) }, u, 1) }
  if (T > 71.5) text(x, "next.", 1470, 425, 110, C.bone)
  if (T > 70.2) { const u = ease.back(prog(T, 70.2, 70.55)), cl = ease.io(prog(T, 72.15, 72.45)); paru(x, { x: lerp(2150, 1745, u), y: 1050, s: 0.98, look: [T < 71.1 ? -0.4 : -0.9, T < 71.1 ? 0.2 : -0.9], close: cl, blink: cl > 0.6 ? 1 : 0, shake: T > 71.9 ? 6 : 0, seed: Math.floor(T * 24) }) }
}
// blood on the glass: builds up while he is screaming, stays through the murder
const lens = (x, T, a, n, sd = 0) => { for (let i = 0; i < n; i++) { const u = T - a - i * 0.16; if (u > 0) { const e = hash(sd + i * 5); splat(x, (i % 2 ? 0.98 - e * 0.05 : 0.02 + e * 0.3) * W, (0.08 + hash(sd + i * 9) * 0.8) * H, (70 + hash(sd + i) * 130) * ease.out(clamp(u / 0.12)), sd + i * 31, C.blood, ease.out(clamp(u / 1.6)) * 0.9) } } }
// blood on the glass in the charge and the murder: over everything, along the left and bottom edges, clear of yay
const GLASS = [[30, 230, 100, 77, 38.7], [40, 760, 150, 108, 39.0], [560, 1070, 90, 139, 39.35]]
const glass = (x, T) => { for (const [a, b, r, sd, at0] of GLASS) { const u = T - at0; if (u > 0) splat(x, a, b, r * ease.out(clamp(u / 0.12)), sd, C.blood, ease.out(clamp(u / 1.6)) * 0.8) } }
const black = (x) => flat(x, "#000000")

export function thumb(x) {
  dither(x, [0, 0, W, H], (a) => clamp((a - 620) / 700) * 1.05, C.blood, C.paper, 9)
  splat(x, 130, 200, 130, 77, C.blood, 0.9); splat(x, 820, 130, 80, 12, C.blood, 0.6)
  argghh(x, { x: 1450, y: 930, s: 1.42, heat: 1, seed: 14, mouth: 1.15, eyeL: 1.45, eyeR: 1.08, pupil: 0.2, look: [-0.8, 0.2], armL: [-286, -400, -0.3], armR: [292, -300, 0.4], openR: true, lid: 0.6, spoon: { left: true, rot: 1.17, up: 440 } })
  yay(x, { x: 430, y: 742, s: 1.3, seed: 3, eye: 1.4, look: [0.9, -0.4], sweat: 1, smile: 0.8 }); card(x, "Proceed with murder?", 60, 60, 46, {})
  rage(x, NAME, 960, 1010, 1500 / (0.6 * NAME.length) * 0.92, { fill: C.bone, stroke: C.ink, amt: 0.75, seed: 5 })
}
export const SHOTS = [
  [0, hello], [4.4, questions], [12.5, simmer], [13.7, eye], [14.3, okay], [16.2, boiling], [17.2, calm], [18.0, impact], [18.25, scream], [20.3, letters], [21.3, gale],
  [22.7, nameCard], [24.5, written], [25.85, whose], [27.3, language], [28.6, reach], [29.3, pull], [31.3, hero], [33.2, isSpoon], [34.92, yes], [35.7, label], [36.8, oh],
  [38.4, charge], [40.2, murder], [42.22, keyY], [43.6, slash], [44.0, sunset], [47.5, geyser], [49.75, flood], [50.0, berry], [53.7, hate], [55.3, collect], [61.0, autopsy], [67.0, end], [72.9, black],
]
export function frame(x, T) {
  let i = SHOTS.length - 1; while (i && T < SHOTS[i][0] - 1e-6) i--
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); flat(x, C.ink); SHOTS[i][1](x, T - SHOTS[i][0], T); x.restore()
}
export const FRAMES = Math.round(END * FPS)
