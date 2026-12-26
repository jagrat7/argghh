// node film/render.js            full film (picture only) -> out/picture.mp4
// node film/render.js sheet 0.5  contact sheets every 0.5 s -> out/sheets/
// node film/render.js still 47.9 out/x.png
import { spawn, execFileSync } from "node:child_process"
import { mkdirSync, writeFileSync, rmSync } from "node:fs"
import { cpus } from "node:os"
import { Canvas, W, H, FPS } from "./lib.js"
import { frame, thumb, FRAMES } from "./scenes.js"
const [mode = "full", a, b, c] = process.argv.slice(2)
const draw = (cv, f) => { const x = cv.getContext("2d"); x.reset?.(); frame(x, f / FPS) }
const N = Math.max(2, Math.min(9, cpus().length - 3))
const fork = (args) => new Promise((ok, no) => spawn(process.execPath, [process.argv[1], ...args], { stdio: "inherit" }).on("exit", (k) => (k ? no(new Error(args.join(" "))) : ok())))
if (mode === "thumb") { const cv = new Canvas(W, H); thumb(cv.getContext("2d")); await cv.toFile(a) }
else if (mode === "still") { const cv = new Canvas(W, H); draw(cv, Math.round(+a * FPS)); await cv.toFile(b) }
else if (mode === "part") {
  const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${W}x${H}`, "-r", `${FPS}`, "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-threads", "2", "-c:v", "libx264", "-preset", "veryfast", "-crf", "8", "-pix_fmt", "yuv420p", c], { stdio: ["pipe", "inherit", "inherit"] })
  for (let f = +a; f < +b; f++) { const cv = new Canvas(W, H); draw(cv, f); if (!ff.stdin.write(cv.toBufferSync("raw", { colorType: "rgba" }))) await new Promise((r) => ff.stdin.once("drain", r)) }
  ff.stdin.end(); await new Promise((r) => ff.on("exit", r))
} else if (mode === "full") {
  rmSync("out/parts", { recursive: true, force: true }); mkdirSync("out/parts", { recursive: true })
  const n = N * 4, jobs = [...Array(n).keys()].map((i) => [Math.floor((i * FRAMES) / n), Math.floor(((i + 1) * FRAMES) / n), `out/parts/${String(i).padStart(2, "0")}.mp4`]), q = [...jobs]
  await Promise.all([...Array(N)].map(async () => { while (q.length) { const j = q.shift(); await fork(["part", ...j.map(String)]) } }))
  writeFileSync("out/parts/list.txt", jobs.map((j) => `file '${j[2].split("/").pop()}'`).join("\n"))
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-i", "out/parts/list.txt", "-c", "copy", "out/picture.mp4"])
} else if (mode === "sheet" || mode === "sheetpart") {
  const step = +a || 0.5, per = 30, total = Math.ceil(FRAMES / FPS / step / per)
  if (mode === "sheet") { mkdirSync("out/sheets", { recursive: true }); await Promise.all([...Array(total).keys()].map((i) => fork(["sheetpart", String(step), String(i)]))) }
  else { const s = new Canvas(5 * 480, 6 * 270), g = s.getContext("2d"); for (let k = 0; k < per; k++) { const T = (+b * per + k) * step; if (T * FPS >= FRAMES) break; const cv = new Canvas(W, H); draw(cv, Math.round(T * FPS)); g.drawImage(cv, (k % 5) * 480, Math.floor(k / 5) * 270, 480, 270); g.fillStyle = "#000"; g.fillRect((k % 5) * 480, Math.floor(k / 5) * 270, 74, 24); g.fillStyle = "#ff0"; g.font = "18px Mono"; g.fillText(T.toFixed(1), (k % 5) * 480 + 5, Math.floor(k / 5) * 270 + 18) } await s.toFile(`out/sheets/s${b}.png`) }
}
