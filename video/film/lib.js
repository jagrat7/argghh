import { Canvas, Path2D, FontLibrary, ImageData } from "skia-canvas"
import { fileURLToPath } from "node:url"
import { dirname, join } from "node:path"
const here = dirname(fileURLToPath(import.meta.url))
FontLibrary.use("Mono", [join(here, "fonts/CommitMono-Regular.ttf"), join(here, "fonts/CommitMono-Bold.ttf")])

export { Canvas, Path2D }
export const W = 1920, H = 1080, FPS = 24
// Paper + ruling from llm-graphs, near-black navy + blue from the portfolio, the all-red commitment of Infrared Snooze, bled out.
export const C = {
  paper: "#f6f1e4", rule: "#cbdcd4", ink: "#0b0f1a", bone: "#fff6e3",
  blood: "#e1061f", hot: "#ff2a3f", deep: "#8c0416", wine: "#33020b", muscle: "#a8071b", vein: "#4d0620",
  blue: "#5b8fe6", sky: "#cfe0fb", pink: "#ff9db0", honey: "#ffc42e", kraft: "#c99a62", steel: "#c8d0d8", goo: "#ee0f2f", leaf: "#4f9a54",
}
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
export const lerp = (a, b, t) => a + (b - a) * t
export const prog = (t, a, b) => clamp((t - a) / (b - a))
export const ease = {
  out: (t) => 1 - (1 - t) ** 3,
  in: (t) => t ** 3,
  io: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
  back: (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2,
  slam: (t) => (t < 0.5 ? 1 + 1.8 * (1 - t / 0.5) ** 2 : 1 - 0.06 * Math.sin((t - 0.5) * Math.PI * 4) * (1 - t)),
}
export const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
export const rnd = (n, a = -1, b = 1) => a + hash(n) * (b - a)

const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]].map((r) => r.map((v) => (v + 0.5) / 16))
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const pool = new Map()
/** Bayer dither (same 4x4 matrix as the portfolio's dither-kit). density(x,y) in px -> 0..1. bg null = transparent. */
export function dither(ctx, box, density, fg, bg = null, cell = 6) {
  const x0 = Math.floor(box[0] / cell), y0 = Math.floor(box[1] / cell)
  const w = Math.max(1, Math.ceil(box[2] / cell) + 1), h = Math.max(1, Math.ceil(box[3] / cell) + 1)
  const key = `${w}x${h}`
  let c = pool.get(key)
  if (!c) { if (pool.size > 40) pool.clear(); c = new Canvas(w, h); pool.set(key, c) }
  const g = c.getContext("2d"), im = new ImageData(w, h), d = im.data, f = rgb(fg), b = bg && rgb(bg)
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
    const on = density((x + x0 + 0.5) * cell, (y + y0 + 0.5) * cell) > BAYER[(y + y0) & 3][(x + x0) & 3]
    const k = on ? f : b
    if (k) { d[i] = k[0]; d[i + 1] = k[1]; d[i + 2] = k[2]; d[i + 3] = 255 }
  }
  g.clearRect(0, 0, w, h); g.putImageData(im, 0, 0)
  ctx.save(); ctx.imageSmoothingEnabled = false
  ctx.drawImage(c, x0 * cell, y0 * cell, w * cell, h * cell); ctx.restore()
}
export function ditherIn(ctx, path, box, density, fg, cell = 6) {
  ctx.save(); ctx.clip(path); dither(ctx, box, density, fg, null, cell); ctx.restore()
}

/** Closed polygon through points, corners rounded by r, edges wobbling per seed. */
export function poly(pts, { r = 10, wob = 0, seed = 0, close = true } = {}) {
  const q = pts.map((p, i) => [p[0] + rnd(seed + i * 3.1) * wob, p[1] + rnd(seed + i * 5.7 + 9) * wob])
  const p = new Path2D(), n = q.length
  if (!close) { p.moveTo(...q[0]); for (let i = 1; i < n - 1; i++) p.arcTo(...q[i], ...q[i + 1], r); p.lineTo(...q[n - 1]); return p }
  const m = [(q[0][0] + q[n - 1][0]) / 2, (q[0][1] + q[n - 1][1]) / 2]
  p.moveTo(...m)
  for (let i = 0; i < n; i++) p.arcTo(...q[i], ...q[(i + 1) % n], r)
  p.closePath(); return p
}
/** Smooth closed blob through points. */
export function smooth(q) {
  const p = new Path2D(), n = q.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  p.moveTo(...m(q[n - 1], q[0])); for (let i = 0; i < n; i++) p.quadraticCurveTo(...q[i], ...m(q[i], q[(i + 1) % n])); p.closePath(); return p
}
/** Liquid: every outline first, then every fill, so touching drops fuse. drops: [x, y, r, seed, vx, vy] */
export function goo(ctx, drops, { lw = 26, fill = C.goo, edge = C.ink, shine = false } = {}) {
  const P = drops.map(([cx, cy, r, sd = 0, vx = 0, vy = 0]) => {
    const n = 9, q = [], sp = Math.hypot(vx, vy), a0 = Math.atan2(vy, vx)
    for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, k = r * (0.92 + hash(sd + i) * 0.16), tail = sp && Math.cos(a - a0) < 0 ? 1 + sp * Math.cos(a - a0) ** 2 : 1; q.push([cx + Math.cos(a) * k * tail, cy + Math.sin(a) * k * tail]) }
    return smooth(q)
  })
  if (edge) for (const p of P) shape(ctx, p, null, edge, lw)
  for (const p of P) shape(ctx, p, fill)
  if (shine) for (const [cx, cy, r] of drops) if (r > 16 && r < 70) shape(ctx, ellipse(cx - r * 0.34, cy - r * 0.38, r * 0.2, r * 0.11, -0.6), C.bone)
}
/** A thrown splat with radial flecks and runs. */
export function splat(ctx, cx, cy, r, sd, fill = C.blood, run = 0) {
  const D = [[cx, cy, r * 0.62, sd]]
  for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283 + rnd(sd + i) * 0.3, d = r * (0.55 + hash(sd + i * 3) * 1.1); D.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d, r * (0.05 + hash(sd + i * 7) * 0.19), sd + i, Math.cos(a) * 1.3, Math.sin(a) * 1.3]) }
  goo(ctx, D, { fill, edge: null })
  ctx.fillStyle = fill; if (run) for (let i = 0; i < 4; i++) { const x = cx + rnd(sd + i * 13) * r * 0.5, w = r * (0.05 + hash(sd + i) * 0.05), l = run * r * (0.8 + hash(sd + i * 5) * 2); ctx.fillRect(x - w, cy, w * 2, l); ctx.fill(ellipse(x, cy + l, w * 1.5, w * 2)) }
}
export const ellipse = (x, y, rx, ry, rot = 0) => { const p = new Path2D(); p.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, 7); return p }
export function shape(ctx, path, fill, stroke, lw = 8) {
  ctx.lineJoin = ctx.lineCap = "round"
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(path) }
  if (fill) { ctx.fillStyle = fill; ctx.fill(path) }
}
export function at(ctx, x, y, s, rot, fn, sx = 1, sy = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(s * sx, s * sy); fn(); ctx.restore()
}
export function text(ctx, s, x, y, size, color, { bold = true, align = "left", base = "alphabetic" } = {}) {
  ctx.font = `${bold ? 700 : 400} ${size}px Mono`; ctx.textAlign = align; ctx.textBaseline = base
  ctx.fillStyle = color; ctx.fillText(s, x, y)
}
export function measure(ctx, s, size, bold = true) { ctx.font = `${bold ? 700 : 400} ${size}px Mono`; return ctx.measureText(s).width }
/** Commit Mono having a breakdown: outlined, fattened, and jittered by rage. */
export function rage(ctx, s, x, y, size, { fill = C.bone, stroke = C.ink, amt = 0.5, seed = 0, fat = 0.05, edge = 0.09, align = "center", squeeze = 1, tall = 1 } = {}) {
  ctx.save(); ctx.font = `700 ${size}px Mono`; ctx.textBaseline = "alphabetic"; ctx.textAlign = "left"
  const w = ctx.measureText(s).width * squeeze
  ctx.translate(x - (align === "center" ? w / 2 : align === "right" ? w : 0), y); ctx.scale(squeeze, tall)
  const p = ctx.outlineText(s).jitter(size * 0.075, size * 0.034 * amt, Math.floor(seed) + 1)
  ctx.lineJoin = "miter"; ctx.miterLimit = 3
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = size * (fat + edge) * 2; ctx.stroke(p) }
  ctx.fillStyle = ctx.strokeStyle = fill; ctx.lineWidth = size * fat; ctx.stroke(p); ctx.fill(p)
  ctx.restore(); return w
}

export function paper(ctx, ox = 0, oy = 0) {
  ctx.fillStyle = C.paper; ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = C.rule
  for (let y = 60 + (((oy % 60) + 60) % 60) - 60; y < H; y += 60) ctx.fillRect(0, y, W, 2)
  for (let x = 60 + (((ox % 60) + 60) % 60) - 60; x < W; x += 60) ctx.fillRect(x, 0, 2, H)
}
export function flat(ctx, c) { ctx.fillStyle = c; ctx.fillRect(0, 0, W, H) }
/** Radial speed wedges. */
export function speed(ctx, cx, cy, color, { n = 60, seed = 0, inner = 340, width = 0.03, vary = 260 } = {}) {
  ctx.fillStyle = color
  for (let i = 0; i < n; i++) {
    const a = ((i + hash(seed + i)) / n) * Math.PI * 2, w = width * (0.3 + hash(seed + i * 2.3)), r = inner + hash(seed + i * 7.1) * vary
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r)
    ctx.lineTo(cx + Math.cos(a - w) * 2600, cy + Math.sin(a - w) * 2600); ctx.lineTo(cx + Math.cos(a + w) * 2600, cy + Math.sin(a + w) * 2600); ctx.fill()
  }
}
/** Speed lines typed in pacman arrows. */
export function arrows(ctx, t, color, { rows = 16, vel = 5200, seed = 0, gapFrom = 9, gapTo = 9, dir = -1 } = {}) {
  for (let i = 0; i < rows; i++) {
    if (i >= gapFrom && i < gapTo) continue
    const size = 46 + hash(seed + i) * 54, len = 7 + Math.floor(hash(seed + i * 3) * 22), v = vel * (0.7 + hash(seed + i * 9) * 0.8)
    const s = dir < 0 ? "=".repeat(len) + "=>" : "<=" + "=".repeat(len), w = size * 0.6 * s.length, span = W + w + 400
    let x = (((hash(seed + i * 5) * span - dir * -1 * t * v) % span) + span) % span - w
    text(ctx, s, x, ((i + 0.8) / rows) * H, size, color)
  }
}
