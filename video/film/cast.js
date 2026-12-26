import { C, Path2D, smooth, goo, poly, ellipse, shape, ditherIn, text, at, lerp, clamp, rnd, hash, measure } from "./lib.js"

export function limb(ctx, a, b, c, w, col, key) {
  const p = new Path2D(); p.moveTo(...a); p.quadraticCurveTo(...b, ...c)
  ctx.lineCap = ctx.lineJoin = "round"
  ctx.strokeStyle = key; ctx.lineWidth = w + 14; ctx.stroke(p)
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(p)
}
/** A hand. side -1 is the mirrored left one, so both thumbs point at the body. */
export function mitt(ctx, x, y, rot, s, seed, col, key, open, side = 1) {
  at(ctx, x, y, s, rot, () => {
    ctx.scale(side, 1)
    const f = open
      ? poly([[-34, 40], [-46, -10], [-62, -48], [-34, -40], [-24, -84], [-4, -46], [16, -88], [26, -42], [56, -66], [46, -4], [34, 40]], { r: 8, wob: 2, seed })
      : poly([[-46, 38], [-52, -30], [-24, -46], [30, -46], [54, -26], [48, 38]], { r: 14, wob: 2, seed })
    shape(ctx, f, col, key, 14)
    if (!open) { ctx.strokeStyle = key; ctx.lineWidth = 6; for (const i of [-22, 3, 28]) { ctx.beginPath(); ctx.moveTo(i, -44); ctx.lineTo(i, -18); ctx.stroke() }
      ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-46, -4); ctx.lineTo(-4, -4); ctx.quadraticCurveTo(12, 6, -4, 17); ctx.lineTo(-20, 18); ctx.stroke() }
  })
}

/**
 * argghh: a heart, the organ, that has had enough. Arteries on top vent his blood pressure.
 * heat 0..1 pumps bright blood up through him, lid 0..2 is how hard the pipes spray, mouth 0..1.6. Origin between the feet.
 * spoon {rot, up, ...} puts the weapon in his right hand, or the left one with left: true; behindR hides that hand behind his back, elbowR sticks the elbow out.
 */
const PIPES = [
  { a: [-88, -330], b: [-108, -424], c: [-154, -452], w: 42, dir: -2.55, vein: 1 },
  { a: [88, -330], b: [108, -424], c: [154, -452], w: 42, dir: Math.PI + 2.55, vein: 1 },
  { a: [0, -330], b: [-14, -460], c: [34, -494], w: 60, dir: -0.85, vein: 0 },
]
const VEINS = [...[-1, 1].flatMap((s) => [[[s * 204, -296], [s * 156, -232], [s * 180, -158], [s * 118, -84]], [[s * 170, -214], [s * 188, -196], [s * 194, -160]]]),
  [[0, -346], [7, -326], [0, -304]], [[0, 0], [0, -44], [-44, -78]], [[-3, -34], [6, -56], [38, -76]]]
export function argghh(ctx, o = {}) {
  const p = { x: 0, y: 0, s: 1, rot: 0, sx: 1, sy: 1, heat: 0.2, lid: 0, mouth: 0, jaw: 1, anger: 1, eyeL: 1, eyeR: 1, pupil: 1, look: [0, 0], twitch: 0,
    armL: null, armR: null, openL: false, openR: false, step: 0, shake: 0, seed: 0, key: C.bone, body: null, goo: 0, vein: 0, silhouette: false, blink: 0, tooth: C.bone, pulse: 0, spoon: null, behindR: false, elbowR: 1, ...o }
  const sd = p.seed, j = (k) => rnd(sd * 1.7 + k) * p.shake
  ctx.save(); ctx.translate(p.x + j(1), p.y + j(2)); ctx.rotate(p.rot); ctx.scale(p.s * p.sx, p.s * p.sy)
  const mono = p.silhouette ? C.ink : p.body, { key } = p, flesh = mono || C.muscle, dark = mono || C.vein
  const open = Math.max(0, p.mouth), B0 = 1 + p.pulse * 0.07
  // stubby legs
  for (const s of [-1, 1]) { const u = Math.max(0, s * p.step) * 46; limb(ctx, [s * 62, -84], [s * 74, -50], [s * 78, -20 - u], 34, dark, key); shape(ctx, poly([[s * 48, 2 - u], [s * 48, -34 - u], [s * 104, -36 - u], [s * 148, 3 - u]], { r: 9, wob: 2, seed: sd + s }), dark, key, 14) }
  const LS = [-150, -214], RS = [150, -214], aL = p.armL || [-262, -110], aR = p.armR || [262, -110]
  const elbow = (s, h, d) => [(s[0] + h[0]) / 2 + d * 46, (s[1] + h[1]) / 2 + 46]
  if (!p.silhouette || p.armL) limb(ctx, LS, elbow(LS, aL, -1), aL, 30, dark, key)
  if (!p.silhouette || p.armR) limb(ctx, RS, elbow(RS, aR, p.elbowR), aR, 30, dark, key)
  if (p.behindR) mitt(ctx, aR[0], aR[1], aR[2] || 0, 1, sd + 17, dark, key, p.openR)
  // pipes
  for (const [i, q] of PIPES.entries()) {
    const k = 1 + p.lid * 0.12, c = [q.c[0] * k + rnd(sd + i) * p.lid * 8, q.c[1] * k + rnd(sd + i * 3) * p.lid * 8], path = new Path2D(); path.moveTo(...q.a); path.quadraticCurveTo(q.b[0], q.b[1] * k, ...c)
    ctx.lineCap = "butt"; ctx.strokeStyle = key; ctx.lineWidth = q.w + 20; ctx.stroke(path); ctx.strokeStyle = q.vein ? dark : flesh; ctx.lineWidth = q.w; ctx.stroke(path)
    const E = ellipse(c[0], c[1], q.w * 0.3, q.w * 0.68, q.dir), sw = p.lid * 0.25 + 1
    shape(ctx, ellipse(c[0], c[1], q.w * 0.34 * sw, q.w * 0.74 * sw, q.dir), q.vein ? dark : flesh, key, 16); if (!mono) shape(ctx, E, p.lid > 0.05 ? C.hot : C.wine)
    if (p.lid <= 0.05 && !mono && !q.vein) { // blood hangs off the big one until it starts to spray
      const g = Math.sign(Math.cos(q.dir)), w = q.w * 0.15, X = c[0] - Math.sin(q.dir) * g * q.w * 0.62, Y = c[1] + Math.cos(q.dir) * g * q.w * 0.62, L = q.w * (0.22 + 0.2 * hash(Math.floor(sd / 3) + i))
      const D = new Path2D(); D.moveTo(X - w * 0.7, Y); D.lineTo(X - w, Y + L); D.arc(X, Y + L, w, Math.PI, 0, true); D.lineTo(X + w * 0.7, Y); D.closePath(); shape(ctx, D, C.blood, key, 12); shape(ctx, ellipse(X, Y, w * 1.5, w * 0.8), C.blood)
    }
    if (p.lid > 0.05 && !p.silhouette) { const D = []; for (let n = 0; n < 12; n++) { const u = hash(sd * 3 + n + i * 40), a = q.dir + rnd(sd + n * 7 + i) * 0.4, v = 90 + p.lid * 230; D.push([c[0] + Math.cos(a) * v * u * 1.3, c[1] + Math.sin(a) * v * u * 1.3 - u * v * 0.5 + u * u * v * 0.5, (1.1 - u * 0.8) * q.w * 0.42 * (0.6 + p.lid * 0.35), n, Math.cos(a) * 0.9, Math.sin(a) * 0.9]) } goo(ctx, D, { fill: mono || C.blood, edge: mono ? key : C.vein, lw: 10 }) }
  }
  // after the pipes, so their spray never lands on the bowl
  if (p.spoon) { const [hx, hy] = p.spoon.left ? aL : aR; spoon(ctx, { x: hx, y: hy, s: SPOON.k, ...p.spoon }) }
  // the muscle
  const jit = (x, y, i) => [x * B0 + rnd(sd + i * 3.1) * 2.5, (y + 215) * B0 - 215 + rnd(sd + i * 5.7) * 2.5]
  const B = smooth([[0, -330], [54, -426], [166, -424], [228, -336], [212, -218], [154, -124], [72, -46], [0, 8], [-72, -46], [-154, -124], [-212, -218], [-228, -336], [-166, -424], [-54, -426]].map(([x, y], i) => jit(x, y, i)))
  shape(ctx, B, flesh, key, 20)
  if (!mono) {
    const top = lerp(-10, -520, p.heat)
    ditherIn(ctx, B, [-230, -430, 460, 440], (x, y) => clamp((y - top) / 240) * 0.98, C.blood, 7)
    if (p.heat > 0.6) ditherIn(ctx, B, [-230, -430, 460, 440], (x, y) => clamp((y - top - 260) / 260) * 0.8, C.hot, 7)
    ditherIn(ctx, B, [-230, -430, 460, 440], (x, y) => clamp((x * 0.8 + (y + 215) * 0.5 - 60) / 200) * 0.8, C.deep, 7)
    ctx.save(); ctx.clip(B); ctx.lineCap = "round"
    for (const [w, c] of [[15, C.vein], [6, p.heat > 0.6 ? C.hot : C.deep]]) for (const v of VEINS) { const q = new Path2D(); q.moveTo(...v[0]); if (v[3]) q.bezierCurveTo(...v[1], ...v[2], ...v[3]); else q.quadraticCurveTo(...v[1], ...v[2]); ctx.strokeStyle = c; ctx.lineWidth = w * (1 + p.vein * 0.4); ctx.stroke(q) }
    ctx.restore()
    // wet
    shape(ctx, ellipse(-140, -376, 34, 9, -0.55), C.bone); shape(ctx, ellipse(-186, -334, 12, 6, -1.1), C.bone); shape(ctx, ellipse(148, -378, 18, 6, 0.5), C.bone)
  }
  if (!p.silhouette && !p.gooFace) face(ctx, p, open, sd)
  if (p.goo > 0) gooOn(ctx, p, sd)
  mitt(ctx, aL[0], aL[1], aL[2] || 0, 1, sd + 7, dark, key, p.openL, -1)
  if (!p.behindR) mitt(ctx, aR[0], aR[1], aR[2] || 0, 1, sd + 17, dark, key, p.openR)
  ctx.restore()
}

function face(ctx, p, open, sd) {
  const ey = -272 - open * 36
  // mouth
  const mw = 116 + open * 62, mt = -190 - open * 34, mh = 44 + open * 150 * p.jaw
  if (open < 0.12) {
    const g = poly([[-mw, mt + 26], [-mw + 10, mt - 6], [0, mt + 6], [mw - 10, mt - 6], [mw, mt + 26], [mw - 22, mt + 54], [-mw + 22, mt + 54]], { r: 8, wob: 3, seed: sd + 3 })
    shape(ctx, g, p.tooth, C.ink, 10)
    ctx.save(); ctx.clip(g); ctx.strokeStyle = C.ink; ctx.lineWidth = 6
    ctx.beginPath(); for (let x = -96; x <= 96; x += 24) { ctx.moveTo(x + rnd(sd + x) * 1.5, mt - 20); ctx.lineTo(x + rnd(sd + x + 1) * 1.5, mt + 70) }
    ctx.moveTo(-130, mt + 24); for (let x = -120; x < 130; x += 24) ctx.lineTo(x, mt + 24 + (x % 48 ? 4 : -4)); ctx.stroke(); ctx.restore()
  } else {
    const M = poly([[-mw, mt + 6], [-mw * 0.5, mt - 16], [mw * 0.5, mt - 16], [mw, mt + 6], [mw * 0.88, mt + mh * 0.6], [mw * 0.5, mt + mh], [-mw * 0.5, mt + mh], [-mw * 0.88, mt + mh * 0.6]], { r: 26, wob: 4 + open * 4, seed: sd + 3 })
    shape(ctx, M, C.wine, p.key, 16); shape(ctx, M, C.wine, C.ink, 8)
    ctx.save(); ctx.clip(M)
    ditherIn(ctx, M, [-mw - 10, mt - 20, mw * 2 + 20, mh + 40], (x, y) => clamp(1 - Math.hypot(x / mw, (y - mt - mh * 0.45) / (mh * 0.55))) < 0.32 ? 0.75 : 0.15, C.deep, 6)
    shape(ctx, ellipse(rnd(sd) * 8, mt + mh * 0.98, mw * 0.55, mh * 0.3), C.hot)
    ctx.strokeStyle = C.deep; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(rnd(sd) * 8, mt + mh); ctx.lineTo(rnd(sd) * 5, mt + mh * 0.76); ctx.stroke()
    if (open > 0.5) { shape(ctx, ellipse(rnd(sd * 3) * 14, mt + mh * 0.34, 13, 24 + open * 8), C.hot); ctx.strokeStyle = C.hot; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, mt); ctx.lineTo(rnd(sd * 3) * 14, mt + mh * 0.3); ctx.stroke() }
    // saw teeth
    const n = 8, tw = (mw * 2) / n, th = 26 + open * 18; ctx.fillStyle = p.tooth
    ctx.beginPath(); ctx.moveTo(-mw - 10, mt - 40)
    for (let i = 0; i <= n; i++) { ctx.lineTo(-mw + i * tw, mt - 2); if (i < n) ctx.lineTo(-mw + (i + 0.5) * tw, mt + th * (0.8 + hash(Math.abs(i + 0.5 - n / 2) + 2) * 0.6)) }
    ctx.lineTo(mw + 10, mt - 40); ctx.fill()
    ctx.beginPath(); ctx.moveTo(-mw - 10, mt + mh + 40)
    for (let i = 0; i <= n; i++) { ctx.lineTo(-mw + i * tw, mt + mh + 2 - Math.abs(i - n / 2) * mh * 0.055); if (i < n) ctx.lineTo(-mw + (i + 0.5) * tw, mt + mh - th * (0.5 + hash(Math.abs(i + 0.5 - n / 2) + 9) * 0.5) - Math.abs(i + 0.5 - n / 2) * mh * 0.055) }
    ctx.lineTo(mw + 10, mt + mh + 40); ctx.fill(); ctx.restore()
  }
  // eyes: a matched pair until a shot winds one up; allowed to leave the head
  for (const [side, k] of [[-1, p.eyeL], [1, p.eyeR]]) {
    const r = 47 * k, cx = side * (58 + 10 * k), cy = ey
    const tw = p.twitch * rnd(sd * 3 + side) * 7
    const E = ellipse(cx, cy + tw, r, r * (1 - 0.82 * p.blink))
    shape(ctx, E, C.bone, C.ink, 13)
    ctx.save(); ctx.clip(E)
    if (p.pupil > 0) {
      const px = cx + p.look[0] * r * 0.5, py = cy + tw + p.look[1] * r * 0.5, pr = 9 * p.pupil + 2
      ctx.strokeStyle = C.hot; ctx.lineWidth = 5; ctx.stroke(ellipse(px, py, pr + 7, pr + 7)); shape(ctx, ellipse(px, py, pr, pr), C.ink)
      ctx.strokeStyle = C.hot; ctx.lineWidth = 3
      for (let i = 0; i < 3 * p.anger; i++) { const a = -0.1 + i * 0.4, X = side * Math.cos(a), X2 = side * Math.cos(a + 0.1); ctx.beginPath(); ctx.moveTo(cx + X * r, cy + Math.sin(a) * r); ctx.lineTo(cx + X2 * r * 0.66, cy + Math.sin(a - 0.1) * r * 0.66); ctx.stroke() }
    }
    ctx.restore()
    // brow slab, slammed down toward the middle
    ctx.save(); ctx.translate(cx + side * 4, cy + tw - r * lerp(1.15, 0.62, p.anger)); ctx.rotate(side * -0.5 * p.anger)
    shape(ctx, poly([[-r * 1.15, -15], [r * 1.15, -15], [r * 1.05, 15], [-r * 1.05, 15]], { r: 5, wob: 3, seed: sd + side * 5 }), C.ink, p.key, 9); ctx.restore()
  }
  if (p.vein) at(ctx, 186, -372, p.vein, 0.3 + rnd(sd) * 0.1, () => {
    ctx.strokeStyle = C.ink; ctx.lineWidth = 26; ctx.lineCap = "round"
    for (const [c, w] of [[p.key, 26], [C.hot, 13]]) { ctx.strokeStyle = c; ctx.lineWidth = w; for (let i = 0; i < 4; i++) { ctx.save(); ctx.rotate(i * Math.PI / 2); ctx.beginPath(); ctx.moveTo(10, 40); ctx.quadraticCurveTo(12, 12, 40, 10); ctx.stroke(); ctx.restore() } }
  })
}
function gooOn(ctx, p, sd) {
  const g = p.goo, d = [[212, -150], [168, -96], [120, -190], [74, -70], [30, -150], [-24, -60], [-70, -140], [-120, -40], [-160, -160], [-214, -110]]
  const S = smooth([[-262, -300], [-222, -440], [-170, -510], [-84, -440], [-20, -560], [84, -560], [92, -440], [170, -510], [222, -440], [262, -300], ...d.map(([x, y]) => [x, lerp(-330, y, g)])])
  shape(ctx, S, C.goo, C.ink, 12)
  ditherIn(ctx, S, [-230, -530, 460, 520], (x, y) => clamp((x - 20) / 260) * 0.6, C.deep, 7)
  for (const [x, y] of [[-140, -350], [-96, -404], [40, -450], [120, -360], [-10, -390], [150, -250], [-170, -240], [6, -110], [84, -330]]) shape(ctx, ellipse(x, y, 5, 9, x), C.honey)
  shape(ctx, ellipse(-120, -392, 30, 8, -0.6), C.bone); shape(ctx, ellipse(30, -496, 22, 7, -0.2), C.bone)
  for (const [side, k] of [[-1, p.eyeL], [1, p.eyeR]]) {
    const r = 46 * k, cx = side * 66, E = ellipse(cx, -272, r, Math.max(3, r * (1 - p.blink)))
    shape(ctx, E, p.blink > 0.9 ? C.ink : C.bone, C.ink, 10)
    if (p.blink < 0.9) shape(ctx, ellipse(cx + p.look[0] * r * 0.5, -272 + p.look[1] * r * 0.5, 10 * p.pupil + 2, 10 * p.pupil + 2), C.ink)
  }
  const o = p.mouth, M = o > 0.05 ? ellipse(0, -176, 26 + o * 20, 8 + o * 34) : poly([[-44, -182], [44, -182], [44, -170], [-44, -170]], { r: 4 }); shape(ctx, M, C.wine, C.ink, 11)
  if (p.tongue) { const T = poly([[-22, -176], [22, -176], [26, -176 + 60 * p.tongue], [0, -164 + 66 * p.tongue], [-26, -176 + 60 * p.tongue]], { r: 14 }); shape(ctx, T, C.pink, C.ink, 10) }
}

/** Where the spoon goes through yay: from the lid's right corner down between his eyes. x, y is the middle, a the slope, l half its length. */
export const CUT = { x: 8.5, y: -246, a: 0.555, l: 151 }
/** Along the cut (u) and across it (v, down is positive), in yay's own space. */
const onCut = (u, v) => [CUT.x + u * Math.cos(CUT.a) + v * Math.sin(CUT.a), CUT.y - u * Math.sin(CUT.a) + v * Math.cos(CUT.a)]
const side = (v) => { const q = new Path2D(); for (const c of [[-500, 0], [500, 0], [500, v], [-500, v]]) q.lineTo(...onCut(...c)); q.closePath(); return q }
/**
 * yay: Yet Another Yogurt. Service-desk smile, strawberry flavour, foil lid for hair. Origin at base centre.
 * empty: true is yay after the kill, without the piece above CUT. piece [dx, dy, rot] draws that piece too, moved. cut 0..1 draws the hairline.
 */
export function yay(ctx, o = {}) {
  const p = { x: 0, y: 0, s: 1, rot: 0, sx: 1, sy: 1, mouth: 0, look: [0, 0], eye: 1, blink: 0, smile: 1, sweat: 0, lid: 0, piece: null, pieceFace: {}, cut: 0, armL: [-168, -80], armR: [168, -80], feet: true, step: 0, dead: false, seed: 0, sparkle: 0, blush: 1, empty: false, shake: 0, wind: 0, label: true, waveCut: 0, ...o }
  const sd = p.seed, tilt = p.wind * 40
  ctx.save(); ctx.translate(p.x + rnd(sd) * p.shake, p.y + rnd(sd + 5) * p.shake); ctx.rotate(p.rot); ctx.scale(p.s * p.sx, p.s * p.sy)
  const ink = C.ink
  if (p.feet) for (const s of [-1, 1]) { const u = Math.max(0, s * p.step) * 22; ctx.lineCap = "round"; const q = new Path2D(); q.moveTo(s * 42, -34); q.lineTo(s * 44, -8 - u); if (p.halo) { shape(ctx, q, null, p.halo, 25); shape(ctx, ellipse(s * 54, -6 - u, 26, 12), null, p.halo, 14) } shape(ctx, q, null, ink, 11); shape(ctx, ellipse(s * 54, -6 - u, 26, 12), ink) }
  const arm = (a, s) => { const q = new Path2D(); q.moveTo(s * 112, -150); q.quadraticCurveTo(s * 150, (a[1] - 150) / 2 + 26, a[0], a[1]); if (p.halo) { shape(ctx, q, null, p.halo, 25); shape(ctx, ellipse(a[0], a[1], 17, 17), null, p.halo, 26) } shape(ctx, q, null, ink, 11); shape(ctx, ellipse(a[0], a[1], 17, 17), C.bone, ink, 14); shape(ctx, ellipse(a[0], a[1], 17, 17), C.bone) }
  arm(p.armL, -1)
  const cup = poly([[-138, -330], [138, -330], [104, -30], [-104, -30]], { r: 18, wob: 1.2, seed: sd })
  const L = onCut(-CUT.l, 0), R = onCut(CUT.l, 0), low = poly([L, R, [104, -30], [-104, -30]], { r: 8 }), high = poly([[-150, -346], [150, -346], R, L], { r: 8 })
  const lidS = poly([[-152, -326], [-152, -350], [152, -350], [152, -326]], { r: 9, wob: 1.5, seed: sd + 9 })
  const body = () => {
  shape(ctx, cup, C.bone, ink, 18); shape(ctx, cup, C.bone)
  ctx.save(); ctx.clip(cup)
  // label band
  shape(ctx, poly([[-150, -134], [150, -134], [150, -20], [-150, -20]], { r: 1 }), C.blue)
  ditherIn(ctx, cup, [-140, -340, 280, 320], (x, y) => clamp((x - 40) / 120) * 0.55, "#2f5fb8", 7)
  shape(ctx, poly([[-150, -330], [-60, -330], [-60, -136], [-150, -136]], { r: 1 }), C.bone)
  ctx.strokeStyle = ink; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-150, -134); ctx.lineTo(150, -134); ctx.stroke()
  ctx.restore()
  if (p.label) {
    text(ctx, "yay", -22, -72, 70, C.bone, { align: "center" }); text(ctx, "YOGURT", -22, -42, 19, C.bone, { align: "center" })
    ctx.save(); ctx.translate(80, -84)
    const berry = smooth([[-22, -14], [0, -20], [22, -14], [20, 6], [4, 26], [-4, 26], [-20, 6]]); shape(ctx, berry, C.hot, ink, 9)
    for (const [a, b] of [[-9, -4], [4, 0], [-3, 10], [12, -8]]) shape(ctx, ellipse(a, b, 1.8, 3), C.bone)
    shape(ctx, poly([[-18, -17], [-8, -28], [0, -20], [8, -29], [18, -17], [0, -11]], { r: 3 }), C.leaf, ink, 5); ctx.restore()
  }
  ctx.strokeStyle = ink; ctx.lineWidth = 9; ctx.lineJoin = "round"; ctx.stroke(cup)
  }
  const face = (p) => {
  const ex = 50, ey = -236, lx = p.look[0] * 14, ly = p.look[1] * 12
  if (p.dead) { ctx.strokeStyle = ink; ctx.lineWidth = 11; ctx.lineCap = "round"; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * ex - 15, ey - 15); ctx.lineTo(s * ex + 15, ey + 15); ctx.moveTo(s * ex + 15, ey - 15); ctx.lineTo(s * ex - 15, ey + 15); ctx.stroke() } }
  else for (const s of [-1, 1]) {
    if (p.blink > 0.5) { ctx.strokeStyle = ink; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(s * ex, ey + 6, 17, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke() }
    else if (p.eye > 1.3) { const E = ellipse(s * ex, ey, 24 * p.eye, 26 * p.eye); shape(ctx, E, C.bone, ink, 10); shape(ctx, ellipse(s * ex + lx, ey + ly, 8, 9), ink) }
    else { shape(ctx, ellipse(s * ex + lx, ey + ly, 17 * p.eye, 21 * p.eye), ink); shape(ctx, ellipse(s * ex + lx - 6, ey + ly - 8, 6, 7), C.bone); if (p.sparkle) shape(ctx, ellipse(s * ex + lx + 7, ey + ly + 7, 4, 4), C.sky) }
  }
  if (p.blush) for (const s of [-1, 1]) shape(ctx, ellipse(s * 88 + lx * 0.5, ey + 34, 17, 9), "#ff8fa0")
  const my = ey + 40 + ly * 0.6
  if (p.mouth > 0.08) { const M = new Path2D(); const w = 27 + p.mouth * 7, h = 10 + p.mouth * 42; M.moveTo(-w + lx, my); M.quadraticCurveTo(lx, my - 4, w + lx, my); M.quadraticCurveTo(w * 0.8 + lx, my + h, lx, my + h); M.quadraticCurveTo(-w * 0.8 + lx, my + h, -w + lx, my); shape(ctx, M, C.wine, ink, 9); ctx.save(); ctx.clip(M); shape(ctx, ellipse(lx, my + h, w * 0.7, h * 0.4), "#ff7d90"); ctx.restore() }
  else { ctx.strokeStyle = ink; ctx.lineWidth = 9; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-28 + lx, my + (1 - p.smile) * 8); ctx.quadraticCurveTo(lx, my + 26 * p.smile + (1 - p.smile) * 2, 28 + lx, my + (1 - p.smile) * 8); ctx.stroke() }
  if (p.sweat) for (let i = 0; i < 3; i++) { const q = new Path2D(), x = [-112, 108, 92][i], y = [-292, -276, -200][i] + ((sd * 5 + i * 20) % 46) * p.sweat; q.moveTo(x, y - 20); q.quadraticCurveTo(x + 14, y + 6, x, y + 9); q.quadraticCurveTo(x - 14, y + 6, x, y - 20); shape(ctx, q, C.sky, ink, 7) }
  }
  // foil lid with its quiff of a pull-tab
  const lid = () => {
    ctx.save(); ctx.translate(-130, -330); ctx.rotate(-p.lid - Math.abs(p.wind) * (0.5 + 0.25 * rnd(sd * 2))); ctx.translate(130, 330)
    const tab = new Path2D(); tab.moveTo(66, -348); tab.bezierCurveTo(90, -424 - tilt, 180 + tilt, -430, 178, -376); tab.bezierCurveTo(168, -404, 128, -388, 138, -348); tab.closePath()
    if (p.halo && p.piece) shape(ctx, tab, null, p.halo, 38)
    shape(ctx, tab, C.pink, ink, 16); shape(ctx, tab, C.pink); shape(ctx, lidS, C.pink, ink, 16); shape(ctx, lidS, C.pink)
    ditherIn(ctx, lidS, [-150, -350, 300, 26], (x) => clamp((x + 20) / 260), C.hot, 6); ctx.restore()
  }
  const kept = (v, fn) => { ctx.save(); ctx.clip(side(v)); fn(); ctx.restore() }
  if (!p.empty) {
    if (p.halo) for (const q of [cup, lidS]) shape(ctx, q, null, p.halo, 38)
    body(); face(p)
    if (p.cut) { const q = new Path2D(); q.moveTo(...L); q.lineTo(...onCut(lerp(-CUT.l, CUT.l, p.cut), 0)); shape(ctx, q, null, C.blood, 7) }
    arm(p.armR, 1); lid()
  } else {
    if (p.halo) shape(ctx, low, null, p.halo, 38)
    kept(700, body)
    const [ox, oy] = onCut(0, -11); for (const [w, h, c, k] of [[CUT.l + 3, 18, C.bone, ink], [CUT.l - 13, 11, C.goo], [CUT.l - 44, 6, C.deep]]) shape(ctx, ellipse(ox, oy, w, h, -CUT.a), c, k, 14)
    kept(700, () => face(p)); arm(p.armR, 1)
    if (p.piece) {
      ctx.save(); ctx.translate(CUT.x + p.piece[0], CUT.y + p.piece[1]); ctx.rotate(p.piece[2]); ctx.translate(-CUT.x, -CUT.y)
      if (p.halo) shape(ctx, high, null, p.halo, 38)
      kept(-700, () => { body(); face({ ...p, ...p.pieceFace }) })
      const q = new Path2D(); q.moveTo(...L); q.lineTo(...R); shape(ctx, q, null, ink, 15); shape(ctx, q, null, C.goo, 6); lid(); ctx.restore()
    }
  }
  ctx.restore()
}

/** paru: a parcel that would rather not be involved. */
export function paru(ctx, o = {}) {
  const p = { x: 0, y: 0, s: 1, rot: 0, close: 0, look: [0, 0], blink: 0, seed: 0, shake: 0, ...o }, ink = C.ink
  ctx.save(); ctx.translate(p.x + rnd(p.seed) * p.shake, p.y); ctx.rotate(p.rot); ctx.scale(p.s, p.s)
  const flap = lerp(2.3, 0.0, p.close)
  for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * 120, -210); ctx.rotate(s * flap); shape(ctx, poly(s < 0 ? [[0, -10], [122, -10], [122, 8], [0, 8]] : [[0, -10], [-122, -10], [-122, 8], [0, 8]], { r: 4 }), "#dcb17c", ink, 15); ctx.restore() }
  const b = poly([[-126, -208], [126, -208], [122, 0], [-122, 0]], { r: 8, wob: 1.2, seed: p.seed })
  shape(ctx, b, C.kraft, ink, 18); shape(ctx, b, C.kraft)
  ditherIn(ctx, b, [-130, -215, 260, 220], (x) => clamp((x - 20) / 150) * 0.6, "#a87643", 7)
  text(ctx, "paru", 0, -26, 58, ink, { align: "center" })
  for (const s of [-1, 1]) if (p.blink > 0.5) { ctx.strokeStyle = ink; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(s * 44 - 16, -130); ctx.lineTo(s * 44 + 16, -130); ctx.stroke() } else { shape(ctx, ellipse(s * 44, -134, 25, 27), C.bone, ink, 9); shape(ctx, ellipse(s * 44 + p.look[0] * 13, -134 + p.look[1] * 12, 9, 10), ink) }
  ctx.restore()
}

/** One spoon, one size: k is its scale against argghh, len its handle. Bowl included it is 1.4 times his height: too big for a spoon, small enough to swing by the end of the handle. */
export const SPOON = { k: 0.74, len: 620 }
/** The weapon. Origin at the grip, bowl points up (-y). up is how much handle lies between grip and bowl, the rest trails behind. */
export function spoon(ctx, { x = 0, y = 0, s = 1, rot = 0, up = SPOON.len - 110, tail = SPOON.len - up, bend = 0, bowl = true, key = C.ink, glint = 0 } = {}) {
  at(ctx, x, y, s, rot, () => {
    const a = bend / SPOON.len ** 2, h = new Path2D(); h.moveTo(a * tail * tail, tail); h.quadraticCurveTo(-a * tail * up, (tail - up) / 2, a * up * up, -up)
    const line = (w, c, dx = 0) => { ctx.save(); ctx.translate(dx, 0); ctx.lineCap = "round"; ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(h); ctx.restore() }
    const B = new Path2D(); B.moveTo(0, 40); B.bezierCurveTo(-60, -10, -132, -90, -122, -200); B.bezierCurveTo(-112, -310, 112, -310, 122, -200); B.bezierCurveTo(132, -90, 60, -10, 0, 40)
    const onBowl = (fn) => bowl && at(ctx, a * up * up, -up, 1, Math.atan(2 * a * up), fn)
    line(56, key); onBowl(() => shape(ctx, B, C.steel, key, 18)); line(38, C.steel); line(7, C.bone, -8); line(6, "#8794a3", 12)
    onBowl(() => {
      const inn = ellipse(0, -176, 84, 98)
      shape(ctx, inn, "#98a4b1"); ditherIn(ctx, inn, [-90, -280, 180, 210], (X, Y) => clamp((X + Y + 240) / 200), C.bone, 7)
      ditherIn(ctx, B, [-130, -300, 70, 330], () => 0.4, C.bone, 7)
      if (glint) at(ctx, 52, -238, glint, glint, () => { ctx.fillStyle = "#fff"; for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, -190); ctx.lineTo(17, 0); ctx.lineTo(-17, 0); ctx.fill() } })
    })
  })
}
/** A Hyprland-ish prompt card carrying one of yay's questions. */
export function card(ctx, q, x, y, size, { hint = "[Y/n]", ans = "", w = null, fg = C.ink, bg = "#ffffff", border = C.blue, rot = 0, s = 1 } = {}) {
  const pad = size * 0.75, tw = measure(ctx, "==> " + q + " " + hint + "  ", size), cw = w || tw + pad * 2, h = size * 2.3
  at(ctx, x, y, s, rot, () => {
    const b = new Path2D(); b.roundRect(0, 0, cw, h, 12); shape(ctx, b, bg, C.ink, 13); ctx.strokeStyle = border; ctx.lineWidth = 6; ctx.stroke(b)
    const ty = h * 0.63, u = size * 0.6
    text(ctx, "==>", pad, ty, size, border); text(ctx, q, pad + u * 4, ty, size, fg)
    text(ctx, hint, pad + u * (5 + q.length), ty, size, C.blue); if (ans) text(ctx, ans, pad + u * (6 + q.length + hint.length), ty, size, C.blood)
  })
  return [cw, h]
}
