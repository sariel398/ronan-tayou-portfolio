import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("/Users/ronan.tayou/Developer/Aether/apps/frontend/node_modules/playwright");

const ROOT = "/Users/ronan.tayou/Developer/ronan-tayou-portfolio";
const OUT_DIR = path.join(ROOT, "out");
const PREV_DIR = path.join(ROOT, "docs", "previews");
const VIDEO_DIR = path.join(ROOT, "media_exports", "videos");
const RAW_DIR = path.join(ROOT, "media_exports", "raw");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".webp": "image/webp",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".woff2": "font/woff2",
};

function startServer(port = 4177) {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      let p = path.join(OUT_DIR, decodeURIComponent((req.url || "/").split("?")[0]));
      if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, "index.html");
      if (!fs.existsSync(p)) p = path.join(OUT_DIR, "404.html");
      res.writeHead(200, { "Content-Type": MIME[path.extname(p)] || "application/octet-stream" });
      fs.createReadStream(p).pipe(res);
    });
    srv.listen(port, "127.0.0.1", () => resolve(srv));
  });
}

async function measureContrast(page, themeName) {
  return page.evaluate((theme) => {
    const parseRgb = (str) => {
      const m = str.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : [0, 0, 0];
    };
    const relLum = ([r, g, b]) => {
      const f = (c) => {
        const s = c / 255;
        return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
      };
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
    };
    const ratio = (c1, c2) => {
      const l1 = relLum(c1), l2 = relLum(c2);
      return Number(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2));
    };
    const bg = parseRgb(getComputedStyle(document.body).backgroundColor);
    const h1 = document.querySelector("h1");
    const heroP = document.querySelector("#home p");
    const cta = document.querySelector("#home a[href='#projects']");
    const h1Col = h1 ? parseRgb(getComputedStyle(h1).color) : [255, 255, 255];
    const pCol = heroP ? parseRgb(getComputedStyle(heroP).color) : [200, 200, 200];
    const ctaBg = cta ? parseRgb(getComputedStyle(cta).backgroundColor) : [255, 255, 255];
    const ctaFg = cta ? parseRgb(getComputedStyle(cta).color) : [0, 0, 0];
    return {
      theme,
      h1Ratio: ratio(h1Col, bg),
      mutedBodyRatio: ratio(pCol, bg),
      ctaRatio: ratio(ctaFg, ctaBg),
    };
  }, themeName);
}

async function main() {
  const srv = await startServer(4177);
  const browser = await chromium.launch({ headless: true });
  const results = { wcag: [], viewports: [], controls: {} };

  try {
    // 1. Quantitative WCAG AA Audit across Dark & Light + 3 animation phases
    {
      const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
      const page = await ctx.newPage();
      await page.goto("http://127.0.0.1:4177/", { waitUntil: "networkidle" });
      for (const phase of ["t0", "t2s", "t4s"]) {
        results.wcag.push({ phase, ...(await measureContrast(page, "dark")) });
        await page.waitForTimeout(2000);
      }
      await page.locator("button[aria-label='Toggle theme']").click();
      await page.waitForTimeout(300);
      results.wcag.push({ phase: "light", ...(await measureContrast(page, "light")) });
      await ctx.close();
    }

    // 2. 5-Viewport Non-Regression
    for (const [name, vp, shot] of [
      ["1920", { width: 1920, height: 1080 }, "desktop_1920_dark.png"],
      ["1440", { width: 1440, height: 900 }, null],
      ["1280", { width: 1280, height: 800 }, null],
      ["768", { width: 768, height: 1024 }, null],
      ["390", { width: 390, height: 844 }, "mobile_390.png"],
    ]) {
      const ctx = await browser.newContext({ viewport: vp });
      const page = await ctx.newPage();
      const pe = [], ce = [];
      page.on("pageerror", (e) => pe.push(e.message));
      page.on("console", (m) => { if (m.type() === "error") ce.push(m.text()); });
      await page.goto("http://127.0.0.1:4177/", { waitUntil: "networkidle" });
      await page.waitForTimeout(700);
      const m = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        brokenImages: Array.from(document.querySelectorAll("img")).filter((i) => !i.complete || i.naturalWidth === 0).length,
      }));
      results.viewports.push({ name, pe, ce, ...m });
      if (shot) await page.screenshot({ path: path.join(PREV_DIR, shot) });
      if (pe.length || ce.length || m.overflow || m.brokenImages) process.exitCode = 1;
      await ctx.close();
    }

    // 3. Exercise all V1.3 research controls & capture dedicated screenshots
    {
      const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
      const page = await ctx.newPage();
      await page.goto("http://127.0.0.1:4177/", { waitUntil: "networkidle" });
      await page.waitForTimeout(600);

      // Vision suite
      await page.locator("#case-vision").scrollIntoViewIfNeeded();
      await page.getByRole("button", { name: "Surprise" }).click();
      await page.getByRole("button", { name: "pca", exact: true }).click();
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(PREV_DIR, "vision_research_lab.png") });

      // Quant Frontier + Correlation Matrix + Cohort tab
      await page.locator("#lab").scrollIntoViewIfNeeded();
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(PREV_DIR, "quant_frontier_corr.png") });
      const hasFrontier = (await page.locator("#lab").innerText()).includes("Tangency Sharpe");
      await page.getByRole("button", { name: /4\. Flow & WMDP/ }).click();
      await page.waitForTimeout(250);
      const hasCohort = (await page.locator("#lab").innerText()).includes("3,668");

      // Light mode hero
      await page.locator("button[aria-label='Toggle theme']").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(PREV_DIR, "desktop_1920_light.png") });

      results.controls = { hasFrontier, hasCohort };
      await ctx.close();
    }

    // 4. Record 2 V1.3 Videos (Desktop Research + Mobile)
    {
      const ctx = await browser.newContext({
        viewport: { width: 1920, height: 1080 },
        recordVideo: { dir: RAW_DIR, size: { width: 1920, height: 1080 } },
      });
      const page = await ctx.newPage();
      await page.goto("http://127.0.0.1:4177/", { waitUntil: "networkidle" });
      await page.waitForTimeout(2500);
      await page.locator("#case-aether").scrollIntoViewIfNeeded();
      await page.getByRole("button", { name: "Risk Management" }).click();
      await page.waitForTimeout(2200);
      await page.locator("#case-vision").scrollIntoViewIfNeeded();
      await page.getByRole("button", { name: "Happy" }).click();
      await page.waitForTimeout(2200);
      await page.locator("#lab").scrollIntoViewIfNeeded();
      await page.waitForTimeout(2200);
      await page.getByRole("button", { name: /2\. Fusion Multimodale|2\. Multimodal Fusion/ }).click();
      await page.waitForTimeout(1800);
      await page.locator("#ask-ronan").scrollIntoViewIfNeeded();
      await page.locator("input[aria-label*='Esoptron']").fill("Quels sont les résultats vérifiés d'Aether Quant AI ?");
      await page.locator("input[aria-label*='Esoptron']").press("Enter");
      await page.waitForTimeout(2600);
      const p = await page.video().path();
      await ctx.close();
      fs.renameSync(p, path.join(RAW_DIR, "v13_research_raw.webm"));
    }

    {
      const ctx = await browser.newContext({
        viewport: { width: 390, height: 844 },
        recordVideo: { dir: RAW_DIR, size: { width: 390, height: 844 } },
      });
      const page = await ctx.newPage();
      await page.goto("http://127.0.0.1:4177/", { waitUntil: "networkidle" });
      await page.waitForTimeout(2000);
      for (const id of ["#case-vision", "#lab", "#ask-ronan"]) {
        await page.locator(id).scrollIntoViewIfNeeded();
        await page.waitForTimeout(2000);
      }
      const p = await page.video().path();
      await ctx.close();
      fs.renameSync(p, path.join(RAW_DIR, "v13_mobile_raw.webm"));
    }

    for (const [src, dst] of [
      ["v13_research_raw.webm", "portfolio_v1_3_interactive_research.mp4"],
      ["v13_mobile_raw.webm", "portfolio_v1_3_mobile_demo.mp4"],
    ]) {
      execFileSync(
        "/opt/homebrew/bin/ffmpeg",
        [
          "-y",
          "-i",
          path.join(RAW_DIR, src),
          "-vf",
          "scale=trunc(iw/2)*2:trunc(ih/2)*2",
          "-c:v",
          "libx264",
          "-pix_fmt",
          "yuv420p",
          "-movflags",
          "+faststart",
          "-crf",
          "20",
          path.join(VIDEO_DIR, dst),
        ],
        { stdio: "inherit" },
      );
    }

    fs.writeFileSync(path.join(ROOT, "media_exports", "wcag_v1_3_report.json"), JSON.stringify(results, null, 2));
    console.log(JSON.stringify(results, null, 2));
  } finally {
    await browser.close();
    srv.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
