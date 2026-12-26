import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("/Users/ronan.tayou/Developer/Aether/apps/frontend/node_modules/playwright");

const OUT_DIR = path.resolve(process.cwd(), "out");
const ACC_DIR = path.resolve(process.cwd(), "docs/v2_acceptance");
const FRAME_DIR = path.join(ACC_DIR, "frames");
fs.mkdirSync(ACC_DIR, { recursive: true });
fs.mkdirSync(FRAME_DIR, { recursive: true });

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
    server.listen(0, "127.0.0.1", () => {
      resolve({ server, port: server.address().port });
    });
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

  const evalRatio = async (sel) => {
    return page.evaluate((s) => {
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
  };

  const results = [];
  for (const item of selectors) {
    const baseRatio = await evalRatio(item.sel);
    let hoverRatio = null;
    if (item.hover) {
      const loc = page.locator(item.sel).first();
      await loc.scrollIntoViewIfNeeded();
      await loc.hover();
      await page.waitForTimeout(160);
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
  const browser = await chromium.launch({ headless: true });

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
    const context = await browser.newContext({ viewport: { width: 1440, height: 820 } });
    const page = await context.newPage();
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.goto(baseUrl, { waitUntil: "networkidle" });
    await page.waitForTimeout(800);

    // 1. Capture live Reference A (1440x820)
    await page.screenshot({ path: path.join(ACC_DIR, "live_A_hero.png") });

    // Also update og-preview.png at 1200x630
    await page.setViewportSize({ width: 1200, height: 630 });
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.resolve(process.cwd(), "public/media/og-preview.png") });

    // 2. Capture live Reference B (1440x820)
    await page.setViewportSize({ width: 1440, height: 820 });
    await page.locator("#vision").scrollIntoViewIfNeeded();
    await page.waitForTimeout(900);
    await page.screenshot({ path: path.join(ACC_DIR, "live_B_vision.png") });

    // Test all 7 expressions
    for (const expr of ["Joie", "Surprise", "Tristesse", "Colère", "Peur", "Dégoût", "Neutre"]) {
      await page.getByRole("radio", { name: expr }).click();
      await page.waitForTimeout(80);
    }

    // 3. Capture live Reference C (1440x820)
    await page.locator("#esoptron").scrollIntoViewIfNeeded();
    await page.waitForTimeout(700);
    await page.getByPlaceholder(/Interroger Esoptron/i).fill("Quels sont ses projets principaux ?");
    await page.getByRole("button", { name: /Envoyer/i }).click();
    await page.waitForTimeout(900);
    await page.locator("#contact").scrollIntoViewIfNeeded();
    await page.waitForTimeout(700);
    await page.evaluate(() => {
      const es = document.getElementById("esoptron");
      if (es) {
        const top = es.getBoundingClientRect().top + window.scrollY - 68;
        window.scrollTo(0, top);
      }
    });
    await page.waitForTimeout(700);
    await page.screenshot({ path: path.join(ACC_DIR, "live_C_esoptron.png") });

    // 4. Demo walkthrough frames (for ffmpeg mp4)
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
    const totalHeight = await page.evaluate(() => document.body.scrollHeight - 820);
    for (let f = 0; f < 16; f++) {
      const y = Math.round((totalHeight * f) / 15);
      await page.evaluate((scrollY) => window.scrollTo(0, scrollY), y);
      await page.waitForTimeout(180);
      await page.screenshot({ path: path.join(FRAME_DIR, `frame_${String(f).padStart(2, "0")}.png`) });
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);

    // 5. Measure WebGL FPS over 2 seconds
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
            const avgDelta = deltas.reduce((a, b) => a + b, 0) / deltas.length;
            const p95 = sorted[Math.floor(sorted.length * 0.95)] || avgDelta;
            const mem = performance.memory
              ? Math.round(performance.memory.usedJSHeapSize / (1024 * 1024))
              : null;
            resolve({
              frames: deltas.length,
              avgFps: Number((1000 / avgDelta).toFixed(1)),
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

    // 6. WCAG AA Contrast in Light & Dark
    const lightContrast = await measureControlsContrast(page);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.getByRole("button", { name: /Switch to dark mode/i }).click();
    await page.waitForTimeout(450);
    const darkContrast = await measureControlsContrast(page);

    // 7. Bilingual EN check
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.getByRole("button", { name: /Toggle language/i }).click();
    await page.waitForTimeout(300);
    const enHeroText = await page.locator("#home").innerText();
    if (!enHeroText.includes("Explore projects")) throw new Error("EN switch failed on Hero");
    await page.getByRole("button", { name: /Toggle language/i }).click();
    await page.getByRole("button", { name: /Switch to light mode/i }).click();
    await page.waitForTimeout(300);

    // 8. 10-resolution overflow audit
    const viewportResults = [];
    for (const [w, h] of viewports) {
      await page.setViewportSize({ width: w, height: h });
      await page.waitForTimeout(220);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      viewportResults.push({ width: w, height: h, overflow });
      if (overflow) throw new Error(`Horizontal overflow at ${w}x${h}`);
    }

    // 9. Reduced-motion fallback check
    const rmContext = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    const rmPage = await rmContext.newPage();
    await rmPage.goto(baseUrl, { waitUntil: "networkidle" });
    await rmPage.waitForTimeout(300);
    const rmFallbackVisible = await rmPage.locator("#home").innerText();
    await rmContext.close();

    if (consoleErrors.length > 0) throw new Error(`Console errors: ${consoleErrors.join(" | ")}`);
    if (pageErrors.length > 0) throw new Error(`Page errors: ${pageErrors.join(" | ")}`);

    console.log(
      JSON.stringify(
        {
          browser: "Chromium (chromium-1255)",
          viewports: viewportResults,
          perfMetrics,
          lightContrast,
          darkContrast,
          reducedMotionOk: rmFallbackVisible.includes("Ronan Tayou"),
          consoleErrors: consoleErrors.length,
          pageErrors: pageErrors.length,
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
