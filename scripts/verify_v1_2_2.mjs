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

fs.mkdirSync(PREV_DIR, { recursive: true });
fs.mkdirSync(VIDEO_DIR, { recursive: true });
fs.mkdirSync(RAW_DIR, { recursive: true });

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

function startServer(port = 4175) {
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

async function main() {
  const server = await startServer(4175);
  const browser = await chromium.launch({ headless: true });
  const report = { viewports: [], interactions: {} };

  try {
    // 1. 5-Viewport Audit
    for (const [name, vp, shot] of [
      ["desktop_1920", { width: 1920, height: 1080 }, "desktop_1920_dark.png"],
      ["desktop_1440", { width: 1440, height: 900 }, null],
      ["desktop_1280", { width: 1280, height: 800 }, null],
      ["tablet_768", { width: 768, height: 1024 }, null],
      ["mobile_390", { width: 390, height: 844 }, "mobile_390.png"],
    ]) {
      const ctx = await browser.newContext({ viewport: vp });
      const page = await ctx.newPage();
      const pageErrors = [], consoleErrors = [];
      page.on("pageerror", (e) => pageErrors.push(e.message));
      page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(m.text()); });

      await page.goto("http://127.0.0.1:4175/", { waitUntil: "networkidle" });
      await page.waitForTimeout(800);

      const m = await page.evaluate(() => {
        const imgs = Array.from(document.querySelectorAll("img"));
        const bgCanvas = document.querySelector('[data-testid="living-background"] canvas');
        const aboutText = document.getElementById("about")?.innerText || "";
        return {
          overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
          brokenImages: imgs.filter((i) => !i.complete || i.naturalWidth === 0).length,
          imgCount: imgs.length,
          livingBgMounted: Boolean(bgCanvas && bgCanvas.width > 0 && bgCanvas.height > 0),
          hasPlaceholderText: /emplacement|portrait slot|future photo/i.test(aboutText),
        };
      });
      report.viewports.push({ name, pageErrors, consoleErrors, ...m });
      if (shot) await page.screenshot({ path: path.join(PREV_DIR, shot) });
      if (pageErrors.length || consoleErrors.length || m.overflow || m.brokenImages || m.hasPlaceholderText || !m.livingBgMounted) {
        process.exitCode = 1;
      }
      await ctx.close();
    }

    // 2. Interactive Controls + Ask Ronan Multi-turn + Light/Recruiter captures
    {
      const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
      const page = await ctx.newPage();
      await page.goto("http://127.0.0.1:4175/", { waitUntil: "networkidle" });
      await page.waitForTimeout(600);

      await page.locator("#projects").scrollIntoViewIfNeeded();
      await page.waitForTimeout(500);
      await page.screenshot({ path: path.join(PREV_DIR, "projects_universe.png") });

      // Exercise Ask Ronan multi-turn + typo + out-of-scope
      const askInput = page.locator("input[aria-label*='Ask Ronan']");
      await askInput.scrollIntoViewIfNeeded();
      await askInput.fill("Aethr Qant endurance 30 min");
      await askInput.press("Enter");
      await page.waitForTimeout(900);
      await askInput.fill("et l'architecture ?");
      await askInput.press("Enter");
      await page.waitForTimeout(900);
      await askInput.fill("Quel temps fait-il à Paris ?");
      await askInput.press("Enter");
      await page.waitForTimeout(800);
      const chatText = await page.locator("#ask-ronan").innerText();
      await page.screenshot({ path: path.join(PREV_DIR, "ask_ronan_chat.png") });

      // Reset Ask Ronan
      await page.locator("#ask-ronan button", { hasText: /Réinitialiser|Reset/ }).click();
      await page.waitForTimeout(300);

      // Motion toggle + Light theme
      await page.locator("button[aria-label='Toggle background motion']").click();
      await page.locator("button[aria-label='Toggle theme']").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(450);
      await page.screenshot({ path: path.join(PREV_DIR, "desktop_1920_light.png") });

      // Recruiter Mode
      await page.goto("http://127.0.0.1:4175/?mode=recruiter", { waitUntil: "networkidle" });
      await page.waitForTimeout(500);
      await page.screenshot({ path: path.join(PREV_DIR, "recruiter_mode.png") });

      report.interactions = {
        askAetherMatched: chatText.includes("124 059") || chatText.includes("124,059"),
        askFollowUpMatched: chatText.includes("FastAPI") || chatText.includes("DuckDB"),
        askOutOfScopeRefused: chatText.includes("ne figure pas") || chatText.includes("not present"),
      };
      await ctx.close();
    }

    // 3. Record 3 V1.2.2 Videos
    // Video 1: Living Background Choreography (1920x1080)
    {
      const ctx = await browser.newContext({
        viewport: { width: 1920, height: 1080 },
        recordVideo: { dir: RAW_DIR, size: { width: 1920, height: 1080 } },
      });
      const page = await ctx.newPage();
      await page.goto("http://127.0.0.1:4175/", { waitUntil: "networkidle" });
      await page.mouse.move(960, 540);
      await page.waitForTimeout(3500);
      for (const anchor of ["#projects", "#case-aether", "#case-vision", "#case-dome", "#lab", "#about"]) {
        await page.locator(anchor).scrollIntoViewIfNeeded();
        await page.mouse.move(1100, 420, { steps: 12 });
        await page.waitForTimeout(3200);
      }
      const p = await page.video().path();
      await ctx.close();
      fs.renameSync(p, path.join(RAW_DIR, "living_bg_raw.webm"));
    }

    // Video 2: Ask Ronan Multi-turn Demo (1440x900)
    {
      const ctx = await browser.newContext({
        viewport: { width: 1440, height: 900 },
        recordVideo: { dir: RAW_DIR, size: { width: 1440, height: 900 } },
      });
      const page = await ctx.newPage();
      await page.goto("http://127.0.0.1:4175/", { waitUntil: "networkidle" });
      const askInput = page.locator("input[aria-label*='Ask Ronan']");
      await askInput.scrollIntoViewIfNeeded();
      await page.waitForTimeout(1500);
      for (const q of [
        "Bonjour",
        "Quels sont les résultats vérifiés d'Aether Quant AI ?",
        "et l'architecture ?",
        "What were his contributions to Le Dôme?",
        "Quel temps fait-il à Paris ?",
      ]) {
        await askInput.fill(q);
        await askInput.press("Enter");
        await page.waitForTimeout(2600);
      }
      const p = await page.video().path();
      await ctx.close();
      fs.renameSync(p, path.join(RAW_DIR, "ask_ronan_raw.webm"));
    }

    // Video 3: Mobile Demo (390x844)
    {
      const ctx = await browser.newContext({
        viewport: { width: 390, height: 844 },
        recordVideo: { dir: RAW_DIR, size: { width: 390, height: 844 } },
      });
      const page = await ctx.newPage();
      await page.goto("http://127.0.0.1:4175/", { waitUntil: "networkidle" });
      await page.waitForTimeout(2000);
      for (const anchor of ["#projects", "#case-aether", "#lab", "#ask-ronan"]) {
        await page.locator(anchor).scrollIntoViewIfNeeded();
        await page.waitForTimeout(2000);
      }
      const p = await page.video().path();
      await ctx.close();
      fs.renameSync(p, path.join(RAW_DIR, "mobile_v122_raw.webm"));
    }

    for (const [src, dst] of [
      ["living_bg_raw.webm", "portfolio_v1_2_2_living_background.mp4"],
      ["ask_ronan_raw.webm", "portfolio_v1_2_2_ask_ronan_demo.mp4"],
      ["mobile_v122_raw.webm", "portfolio_v1_2_2_mobile_demo.mp4"],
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

    console.log(JSON.stringify(report, null, 2));
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
