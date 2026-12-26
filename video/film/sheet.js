import { Canvas, C, paper, flat, speed, dither, clamp, rage, text } from "./lib.js"
import { argghh, yay, paru, spoon, SPOON, card } from "./cast.js"
const c = new Canvas(1920, 1080), x = c.getContext("2d")
paper(x); x.fillStyle = C.blood; x.fillRect(960, 0, 960, 540); x.fillStyle = C.ink; x.fillRect(960, 540, 960, 540)
argghh(x, { x: 230, y: 500, s: 0.9, heat: 0.3 })
argghh(x, { x: 680, y: 500, s: 0.9, heat: 0.75, lid: 0.7, lidRot: 0.2, seed: 5, eyeL: 1.25, eyeR: 0.8, pupil: 0.5, vein: 1 })
argghh(x, { x: 1210, y: 500, s: 0.95, heat: 1, lid: 1, mouth: 1, seed: 9, eyeL: 1.3, eyeR: 1, pupil: 0.3, armL: [-250, -380, -0.4], armR: [250, -380, 0.4], openL: true, openR: true })
spoon(x, { x: 1850, y: 520, s: 0.4, up: SPOON.len, glint: 1.2 }); argghh(x, { x: 1650, y: 520, s: 0.7, heat: 0.5, goo: 1, gooFace: true, tongue: 0.7, mouth: 0.1 })
yay(x, { x: 200, y: 1000, sparkle: 1, armR: [190, -330] }); yay(x, { x: 560, y: 1000, mouth: 0.8, sweat: 1, eye: 1.5, look: [0.6, 0] })
yay(x, { x: 1240, y: 1000, s: 0.9, dead: true, empty: true, piece: [-250, 120, 0.3] }); paru(x, { x: 1650, y: 1000, look: [-1, 0] })
card(x, "Diffs to show?", 60, 560, 32, { ans: "y" })
await c.toFile("out/sheet.png")
