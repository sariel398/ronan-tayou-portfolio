import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("/Users/ronan.tayou/Developer/Aether/apps/frontend/node_modules/playwright");

const OUT_DIR = path.resolve("/tmp/portfolio-v1-3-ref/out");
const REC_DIR = path.resolve(process.cwd(), "docs/v2_reconstruction/v1_3_frames");
fs.mkdirSync(REC_DIR, { recursive: true });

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
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    await page.goto(baseUrl, { waitUntil: "networkidle" });
    await page.waitForTimeout(800);

    // 10s static Hero + 5s scroll (15s at 4 fps = 60 frames)
    for (let i = 0; i < 40; i++) {
      await page.screenshot({ path: path.join(REC_DIR, `v13_${String(i).padStart(3, "0")}.png`) });
      await page.waitForTimeout(250);
    }
    const maxScroll = await page.evaluate(() => document.body.scrollHeight - 900);
    for (let i = 40; i < 60; i++) {
      const frac = (i - 40) / 19;
      await page.evaluate((y) => window.scrollTo(0, y), Math.round(maxScroll * frac));
      await page.waitForTimeout(250);
      await page.screenshot({ path: path.join(REC_DIR, `v13_${String(i).padStart(3, "0")}.png`) });
    }
    console.log("Captured 60 frames of historical V1.3 LivingBackground");
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
