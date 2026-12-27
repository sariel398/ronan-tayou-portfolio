import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("/Users/ronan.tayou/Developer/Aether/apps/frontend/node_modules/playwright");

const OUT_DIR = path.resolve(process.cwd(), "out");
const REC_DIR = path.resolve(process.cwd(), "docs/v2_reconstruction");
const RT_FRAMES = path.join(REC_DIR, "rt_30s_frames");
const BG_FRAMES = path.join(REC_DIR, "bg_restored_frames");
const KEY_DIR = path.join(REC_DIR, "keyframes");
for (const d of [REC_DIR, RT_FRAMES, BG_FRAMES, KEY_DIR]) fs.mkdirSync(d, { recursive: true });

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".png": "image/png",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".json": "application/json",
  ".woff2": "font/woff2",
  ".glb": "model/gltf-binary",
  ".txt": "text/plain; charset=utf-8",
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || "/").split("?")[0];
      const rel = urlPath === "/" ? "/index.html" : urlPath;
      let filePath = path.join(OUT_DIR, rel);
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        filePath = path.join(OUT_DIR, "index.html");
      }
      const ext = path.extname(filePath);
      res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => resolve({ server, port: server.address().port }));
  });
}

async function main() {
  const { server, port } = await startServer();
  const baseUrl = `http://127.0.0.1:${port}`;
  const browser = await chromium.launch({
    headless: true,
    args: ["--use-gl=angle", "--use-angle=metal", "--enable-webgl"],
  });

  try {
    const context = await browser.newContext({ viewport: { width: 1672, height: 941 }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    await page.goto(baseUrl, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.mouse.move(2, 2);
    await page.waitForTimeout(800);

    // Measure RT stage bounding box for region analysis
    const rtBox = await page.locator('[data-testid="rt-particle-stage"]').boundingBox();

    // 30-second continuous recording at 4 fps (120 frames, 250ms interval), zero mouse/scroll/clicks
    const keyIndices = new Map([
      [0, "t_00_0s.png"],
      [2, "t_00_5s.png"],
      [4, "t_01_0s.png"],
      [8, "t_02_0s.png"],
      [20, "t_05_0s.png"],
      [40, "t_10_0s.png"],
      [80, "t_20_0s.png"],
      [119, "t_30_0s.png"],
    ]);

    const t0 = Date.now();
    for (let i = 0; i < 120; i++) {
      const targetMs = t0 + i * 250;
      const framePath = path.join(RT_FRAMES, `f_${String(i).padStart(3, "0")}.png`);
      await page.screenshot({ path: framePath });
      const kf = keyIndices.get(i);
      if (kf) fs.copyFileSync(framePath, path.join(KEY_DIR, kf));
      const rem = targetMs + 250 - Date.now();
      if (rem > 5) await page.waitForTimeout(rem);
    }

    // Paused control verification: pause animations, wait 2s, compare two frames
    await page.getByRole("button", { name: /Suspendre les animations/i }).click();
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(KEY_DIR, "paused_0.png") });
    await page.waitForTimeout(2000);
    await page.screenshot({ path: path.join(KEY_DIR, "paused_2s.png") });
    await page.getByRole("button", { name: /Lire les animations/i }).click();
    await page.waitForTimeout(300);

    // 10s restored background video across Hero -> Vision -> Lab -> Esoptron (Light + Dark)
    const anchors = ["#home", "#vision", "#lab", "#esoptron"];
    let bgIdx = 0;
    for (const themeMode of ["light", "dark"]) {
      if (themeMode === "dark") {
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.getByRole("button", { name: /Switch to dark mode/i }).click();
        await page.waitForTimeout(400);
      }
      for (const anc of anchors) {
        await page.locator(anc).first().scrollIntoViewIfNeeded();
        await page.waitForTimeout(250);
        for (let k = 0; k < 5; k++) {
          await page.screenshot({ path: path.join(BG_FRAMES, `bg_${String(bgIdx++).padStart(3, "0")}.png`) });
          await page.waitForTimeout(220);
        }
      }
    }

    console.log(JSON.stringify({ rtBox, framesCaptured: 120, bgFrames: bgIdx }, null, 2));
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
