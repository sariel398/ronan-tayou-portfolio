import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("/Users/ronan.tayou/Developer/Aether/apps/frontend/node_modules/playwright");

const OUT_DIR = path.resolve(process.cwd(), "out");
const FID_DIR = path.resolve(process.cwd(), "docs/v2_fidelity");
const FRAMES_NAV = path.join(FID_DIR, "frames_nav");
const FRAMES_RT = path.join(FID_DIR, "frames_rt");
const FRAMES_VISION = path.join(FID_DIR, "frames_vision");
for (const d of [FID_DIR, FRAMES_NAV, FRAMES_RT, FRAMES_VISION]) fs.mkdirSync(d, { recursive: true });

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

async function measureControlsContrast(page) {
  const selectors = [
    { name: "Hero H1", sel: "#home h1", hover: false },
    { name: "Hero Primary CTA", sel: "#home a[href='#projects']", hover: true },
    { name: "Hero Secondary CTA", sel: "#home a[href='#lab']", hover: true },
    { name: "Morph Active Tab", sel: "button[role='tab'][aria-selected='true']", hover: false },
    { name: "Morph Inactive Tab", sel: "button[role='tab'][aria-selected='false']", hover: true },
    { name: "Vision Active Expression", sel: "#vision button[role='radio'][aria-checked='true']", hover: false },
    { name: "Vision Inactive Expression", sel: "#vision button[role='radio'][aria-checked='false']", hover: true },
    { name: "Esoptron Bubble", sel: "#esoptron .rounded-tl-sm", hover: false },
    { name: "Esoptron Send Button", sel: "#esoptron button[type='submit']", hover: false },
  ];

  const evalRatio = async (sel) =>
    page.evaluate((s) => {
      const parseRgb = (str) => {
        const m = str.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
        if (!m) return [255, 255, 255, 1];
        return [Number(m[1]), Number(m[2]), Number(m[3]), m[4] !== undefined ? Number(m[4]) : 1];
      };
      const lum = ([r, g, b]) => {
        const v = [r, g, b].map((x) => {
          const c = x / 255;
          return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
        });
        return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
      };
      const ratio = (a, b) => {
        const l1 = lum(a);
        const l2 = lum(b);
        return Number(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2));
      };
      const effectiveBg = (node) => {
        let cur = node;
        while (cur) {
          const bg = parseRgb(getComputedStyle(cur).backgroundColor);
          if (bg[3] > 0.85) return bg;
          cur = cur.parentElement;
        }
        return parseRgb(getComputedStyle(document.body).backgroundColor);
      };
      const el = document.querySelector(s);
      if (!el) return null;
      return ratio(parseRgb(getComputedStyle(el).color), effectiveBg(el));
    }, sel);

  const results = [];
  for (const item of selectors) {
    const baseRatio = await evalRatio(item.sel);
    let hoverRatio = null;
    if (item.hover) {
      const loc = page.locator(item.sel).first();
      await loc.scrollIntoViewIfNeeded();
      await loc.hover();
      await page.waitForTimeout(150);
      hoverRatio = await evalRatio(item.sel);
    }
    results.push({
      name: item.name,
      ratio: baseRatio,
      hoverRatio,
      ok: baseRatio !== null && baseRatio >= 4.5 && (hoverRatio === null || hoverRatio >= 4.5),
    });
  }
  return results;
}

async function main() {
  const { server, port } = await startServer();
  const baseUrl = `http://127.0.0.1:${port}`;

  // Launch Chromium with Apple Silicon Metal/ANGLE GPU acceleration when available
  const browser = await chromium.launch({
    headless: true,
    args: ["--use-gl=angle", "--use-angle=metal", "--enable-webgl"],
  });

  const consoleErrors = [];
  const pageErrors = [];
  const viewports = [
    [360, 800],
    [390, 844],
    [430, 932],
    [768, 1024],
    [1024, 768],
    [1280, 720],
    [1366, 768],
    [1440, 900],
    [1512, 982],
    [1920, 1080],
  ];

  try {
    // Use 1408x768 (16:9-ish reference ratio matching mockups) for exact Reference A/B/C framing
    const context = await browser.newContext({ viewport: { width: 1408, height: 792 }, deviceScaleFactor: 2 });
    const page = await context.newPage();
    page.on("console", (m) => {
      if (m.type() === "error") consoleErrors.push(m.text());
    });
    page.on("pageerror", (e) => pageErrors.push(e.message));

    await page.goto(baseUrl, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1000);

    // 1. Capture live Reference A
    await page.screenshot({ path: path.join(FID_DIR, "live_A_hero.png") });

    // Structural DOM measurements at 1408px
    const domMetrics = await page.evaluate(() => {
      const shell = document.querySelector("#home.page-shell");
      const h1 = document.querySelector("#home h1");
      const rtCanvas = document.querySelector("#home canvas");
      const cta = document.querySelector("#home a[href='#projects']");
      const card = document.querySelector("#projects a");
      const vw = window.innerWidth;
      const shellRect = shell?.getBoundingClientRect();
      const rtRect = rtCanvas?.getBoundingClientRect();
      const ctaRect = cta?.getBoundingClientRect();
      const cardRect = card?.getBoundingClientRect();
      return {
        viewportWidth: vw,
        containerWidthPx: shellRect ? Math.round(shellRect.width) : 0,
        containerWidthPct: shellRect ? Number(((shellRect.width / vw) * 100).toFixed(1)) : 0,
        h1FontPx: h1 ? parseFloat(getComputedStyle(h1).fontSize) : 0,
        rtCanvasPx: rtRect ? { w: Math.round(rtRect.width), h: Math.round(rtRect.height) } : null,
        ctaHeightPx: ctaRect ? Math.round(ctaRect.height) : 0,
        firstCardPx: cardRect ? { w: Math.round(cardRect.width), h: Math.round(cardRect.height) } : null,
      };
    });

    // RT monogram animation frames (cycle through 6 morph shapes)
    await page.evaluate(() => window.scrollTo(0, 0));
    const morphNames = ["Monogramme RT", "Nuage de points", "Réseau neuronal", "Surface mathématique", "Surface financière", "Constellation"];
    let rtIdx = 0;
    for (const label of morphNames) {
      await page.getByRole("tab", { name: label }).click();
      for (let sub = 0; sub < 3; sub++) {
        await page.waitForTimeout(220);
        await page.screenshot({ path: path.join(FRAMES_RT, `rt_${String(rtIdx++).padStart(2, "0")}.png`) });
      }
    }
    await page.getByRole("tab", { name: "Monogramme RT" }).click();
    await page.waitForTimeout(500);

    // 2. Capture live Reference B (Vision Multimodale + LeePerrySmith.glb)
    await page.locator("#vision").scrollIntoViewIfNeeded();
    await page.waitForTimeout(1600); // allow GLB load + initial render
    await page.evaluate(() => {
      const v = document.getElementById("vision");
      if (v) window.scrollTo(0, v.getBoundingClientRect().top + window.scrollY - 64);
    });
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(FID_DIR, "live_B_vision.png") });

    // 7 expressions video frames
    const exprs = ["Neutre", "Joie", "Surprise", "Tristesse", "Colère", "Peur", "Dégoût"];
    let vIdx = 0;
    for (const ex of exprs) {
      await page.getByRole("radio", { name: ex }).click();
      await page.waitForTimeout(250);
      await page.screenshot({ path: path.join(FRAMES_VISION, `vis_${String(vIdx++).padStart(2, "0")}.png`) });
      await page.waitForTimeout(200);
      await page.screenshot({ path: path.join(FRAMES_VISION, `vis_${String(vIdx++).padStart(2, "0")}.png`) });
    }
    await page.getByRole("radio", { name: "Neutre" }).click();

    // 3. Capture live Reference C (Esoptron + About + Contact)
    await page.locator("#esoptron").scrollIntoViewIfNeeded();
    await page.waitForTimeout(700);
    await page.getByPlaceholder(/Interroger Esoptron/i).fill("Quels sont ses projets principaux ?");
    await page.getByRole("button", { name: /Envoyer/i }).click();
    await page.waitForTimeout(800);
    await page.locator("#contact").scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
    await page.evaluate(() => {
      const es = document.getElementById("esoptron");
      if (es) window.scrollTo(0, es.getBoundingClientRect().top + window.scrollY - 62);
    });
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(FID_DIR, "live_C_esoptron.png") });

    // 4. Full-page desktop capture + Dark mode capture + OG preview
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(FID_DIR, "full_desktop_1440.png"), fullPage: true });

    await page.getByRole("button", { name: /Switch to dark mode/i }).click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(FID_DIR, "dark_mode_1440.png") });
    const darkContrast = await measureControlsContrast(page);

    await page.getByRole("button", { name: /Switch to light mode/i }).click();
    await page.waitForTimeout(400);
    const lightContrast = await measureControlsContrast(page);

    // 5. Navigation video frames
    const maxY = await page.evaluate(() => document.body.scrollHeight - 900);
    for (let f = 0; f < 18; f++) {
      await page.evaluate((y) => window.scrollTo(0, y), Math.round((maxY * f) / 17));
      await page.waitForTimeout(220);
      await page.screenshot({ path: path.join(FRAMES_NAV, `nav_${String(f).padStart(2, "0")}.png`) });
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);

    // 6. Measure WebGL FPS over 2 seconds
    const perfMetrics = await page.evaluate(() => {
      return new Promise((resolve) => {
        const deltas = [];
        let last = performance.now();
        const start = last;
        function step(now) {
          deltas.push(now - last);
          last = now;
          if (now - start >= 2000) {
            const sorted = [...deltas].sort((a, b) => a - b);
            const avg = deltas.reduce((a, b) => a + b, 0) / deltas.length;
            const p95 = sorted[Math.floor(sorted.length * 0.95)] || avg;
            const mem = performance.memory ? Math.round(performance.memory.usedJSHeapSize / (1024 * 1024)) : null;
            resolve({
              frames: deltas.length,
              avgFps: Number((1000 / avg).toFixed(1)),
              p95FrameMs: Number(p95.toFixed(2)),
              usedJsHeapMb: mem,
            });
            return;
          }
          requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    });

    // 7. OG preview 1200x630
    await page.setViewportSize({ width: 1200, height: 630 });
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.resolve(process.cwd(), "public/media/og-preview.png") });

    // 8. 10-resolution overflow audit + mobile full-page screenshot at 390px
    const viewportResults = [];
    for (const [w, h] of viewports) {
      await page.setViewportSize({ width: w, height: h });
      await page.waitForTimeout(220);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      viewportResults.push({ width: w, height: h, overflow });
      if (overflow) throw new Error(`Horizontal overflow at ${w}x${h}`);
    }

    const mobContext = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
    const mobPage = await mobContext.newPage();
    await mobPage.goto(baseUrl, { waitUntil: "networkidle" });
    await mobPage.evaluate(() => document.fonts.ready);
    await mobPage.waitForTimeout(600);
    await mobPage.screenshot({ path: path.join(FID_DIR, "full_mobile_390.png"), fullPage: true });
    await mobContext.close();

    if (consoleErrors.length > 0) throw new Error(`Console errors: ${consoleErrors.join(" | ")}`);
    if (pageErrors.length > 0) throw new Error(`Page errors: ${pageErrors.join(" | ")}`);

    console.log(
      JSON.stringify(
        {
          domMetrics,
          perfMetrics,
          viewportResults,
          lightContrast,
          darkContrast,
          consoleErrors: 0,
          pageErrors: 0,
        },
        null,
        2
      )
    );
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
