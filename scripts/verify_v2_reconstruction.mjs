import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("/Users/ronan.tayou/Developer/Aether/apps/frontend/node_modules/playwright");

const OUT_DIR = path.resolve(process.cwd(), "out");
const REC_DIR = path.resolve(process.cwd(), "docs/v2_reconstruction");
const F_RT6 = path.join(REC_DIR, "frames_rt6");
const F_VIS7 = path.join(REC_DIR, "frames_vis7");
for (const d of [REC_DIR, F_RT6, F_VIS7]) fs.mkdirSync(d, { recursive: true });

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
  ".wasm": "application/wasm",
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
      await page.waitForTimeout(140);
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
    // Exact 1672x941 DPR 1 matching Cibles/{A-Accueil,B-Vision,C-Esoptron}.png
    const context = await browser.newContext({ viewport: { width: 1672, height: 941 }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    page.on("console", (m) => {
      if (m.type() === "error") consoleErrors.push(m.text());
    });
    page.on("pageerror", (e) => pageErrors.push(e.message));

    await page.goto(baseUrl, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.mouse.move(2, 2);
    await page.waitForTimeout(900);

    // 1. Capture live Reference A (1672x941)
    await page.screenshot({ path: path.join(REC_DIR, "live_A.png") });

    const domMetrics = await page.evaluate(() => {
      const shell = document.querySelector("#home.page-shell");
      const h1 = document.querySelector("#home h1");
      const rt = document.querySelector('[data-testid="rt-particle-stage"]');
      const cta = document.querySelector("#home a[href='#projects']");
      const card = document.querySelector("#projects a");
      const cardRect = card?.getBoundingClientRect();
      return {
        viewport: { w: window.innerWidth, h: window.innerHeight },
        shellWidthPx: shell ? Math.round(shell.getBoundingClientRect().width) : 0,
        h1FontPx: h1 ? parseFloat(getComputedStyle(h1).fontSize) : 0,
        rtBoxPx: rt ? { w: Math.round(rt.getBoundingClientRect().width), h: Math.round(rt.getBoundingClientRect().height) } : null,
        ctaHeightPx: cta ? Math.round(cta.getBoundingClientRect().height) : 0,
        firstCardBottomPx: cardRect ? Math.round(cardRect.bottom) : 0,
        firstCardFitsIn941: cardRect ? cardRect.bottom <= 941 : false,
      };
    });

    // Verify Pause button freezes pixels cleanly (with mouse moved away)
    await page.getByRole("button", { name: /Suspendre les animations/i }).click();
    await page.mouse.move(2, 2);
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(REC_DIR, "paused_check_0.png") });
    await page.waitForTimeout(2000);
    await page.screenshot({ path: path.join(REC_DIR, "paused_check_2.png") });
    await page.getByRole("button", { name: /Lire les animations/i }).click();
    await page.mouse.move(2, 2);
    await page.waitForTimeout(300);

    // 6 RT morphs video frames
    const morphLabels = ["Monogramme RT", "Nuage de points", "Réseau neuronal", "Surface mathématique", "Surface financière", "Constellation", "Monogramme RT"];
    let rIdx = 0;
    for (const lbl of morphLabels) {
      await page.getByRole("tab", { name: lbl }).click();
      for (let s = 0; s < 4; s++) {
        await page.waitForTimeout(220);
        await page.screenshot({ path: path.join(F_RT6, `rt6_${String(rIdx++).padStart(3, "0")}.png`) });
      }
    }

    // 2. Capture live Reference B (1672x941)
    await page.evaluate(() => {
      const v = document.getElementById("vision");
      if (v) window.scrollTo(0, v.getBoundingClientRect().top + window.scrollY - 62);
    });
    await page.waitForTimeout(1600);
    await page.screenshot({ path: path.join(REC_DIR, "live_B.png") });

    // 7 expressions + 3D rotation + comparator switch video frames
    const exprs = ["Neutre", "Joie", "Surprise", "Tristesse", "Colère", "Peur", "Dégoût", "Neutre"];
    let vIdx = 0;
    for (const ex of exprs) {
      await page.getByRole("radio", { name: ex }).click();
      for (let s = 0; s < 3; s++) {
        await page.waitForTimeout(220);
        await page.screenshot({ path: path.join(F_VIS7, `v7_${String(vIdx++).padStart(3, "0")}.png`) });
      }
    }
    // Drag 3D face + toggle overlay slider comparator
    const stageBox = await page.locator("#vision [tabindex='0']").boundingBox();
    if (stageBox) {
      const cx = stageBox.x + stageBox.width / 2;
      const cy = stageBox.y + stageBox.height / 2;
      await page.mouse.move(cx, cy);
      await page.mouse.down();
      for (let dx = -60; dx <= 60; dx += 30) {
        await page.mouse.move(cx + dx, cy);
        await page.waitForTimeout(160);
        await page.screenshot({ path: path.join(F_VIS7, `v7_${String(vIdx++).padStart(3, "0")}.png`) });
      }
      await page.mouse.up();
      await page.getByRole("button", { name: /Réinitialiser la vue 3D|Reset 3D view/i }).click();
    }
    await page.getByRole("button", { name: "Curseur superposé", exact: true }).click();
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(F_VIS7, `v7_${String(vIdx++).padStart(3, "0")}.png`) });
    await page.getByRole("button", { name: "Côte à côte", exact: true }).click();

    // 3. Capture live Reference C (1672x941)
    await page.evaluate(() => {
      const es = document.getElementById("esoptron");
      if (es) window.scrollTo(0, es.getBoundingClientRect().top + window.scrollY - 62);
    });
    await page.waitForTimeout(700);
    await page.getByPlaceholder(/Interroger Esoptron/i).fill("Quels sont ses projets principaux ?");
    await page.getByRole("button", { name: /Envoyer/i }).click();
    await page.waitForTimeout(900);
    await page.locator("#contact").scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await page.evaluate(() => {
      const es = document.getElementById("esoptron");
      if (es) window.scrollTo(0, es.getBoundingClientRect().top + window.scrollY - 62);
    });
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(REC_DIR, "live_C.png") });

    // 4. Full desktop, Dark hero, OG preview, and WCAG AA contrast
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(REC_DIR, "full_desktop_1672.png"), fullPage: true });

    await page.getByRole("button", { name: /Switch to dark mode/i }).click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(REC_DIR, "dark_hero_1672.png") });
    const darkContrast = await measureControlsContrast(page);

    await page.getByRole("button", { name: /Switch to light mode/i }).click();
    await page.waitForTimeout(400);
    const lightContrast = await measureControlsContrast(page);

    // 5. Hardware WebGL FPS over 2 seconds
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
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
            const median = sorted[Math.floor(sorted.length * 0.5)] || 16.7;
            const p95 = sorted[Math.floor(sorted.length * 0.95)] || median;
            const mem = performance.memory ? Math.round(performance.memory.usedJSHeapSize / (1024 * 1024)) : null;
            resolve({
              frames: deltas.length,
              medianFrameMs: Number(median.toFixed(2)),
              p95FrameMs: Number(p95.toFixed(2)),
              avgFps: Number((1000 / (deltas.reduce((a, b) => a + b, 0) / deltas.length)).toFixed(1)),
              usedJsHeapMb: mem,
            });
            return;
          }
          requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    });

    // 6. OG preview 1200x630
    await page.setViewportSize({ width: 1200, height: 630 });
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.resolve(process.cwd(), "public/media/og-preview.png") });

    // 7. 10-resolution overflow audit + 390px full mobile screenshot
    const viewportResults = [];
    for (const [w, h] of viewports) {
      await page.setViewportSize({ width: w, height: h });
      await page.waitForTimeout(200);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      viewportResults.push({ width: w, height: h, overflow });
      if (overflow) throw new Error(`Horizontal overflow at ${w}x${h}`);
      if (w === 390) {
        await page.screenshot({ path: path.join(REC_DIR, "full_mobile_390.png"), fullPage: true });
      }
    }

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
