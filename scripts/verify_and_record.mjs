import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("/Users/ronan.tayou/Developer/Aether/apps/frontend/node_modules/playwright");

const ROOT = "/Users/ronan.tayou/Developer/ronan-tayou-portfolio";
const OUT_DIR = path.join(ROOT, "out");
const SCREENSHOT_DIR = path.join(ROOT, "media_exports", "screenshots");
const VIDEO_DIR = path.join(ROOT, "media_exports", "videos");
const RAW_VIDEO_DIR = path.join(ROOT, "media_exports", "raw");

fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
fs.mkdirSync(VIDEO_DIR, { recursive: true });
fs.mkdirSync(RAW_VIDEO_DIR, { recursive: true });

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".woff2": "font/woff2",
};

function startStaticServer(port = 4173) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqPath = (req.url || "/").split("?")[0];
      let filePath = path.join(OUT_DIR, decodeURIComponent(reqPath));
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, "index.html");
      }
      if (!fs.existsSync(filePath)) {
        filePath = path.join(OUT_DIR, "404.html");
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(port, "127.0.0.1", () => resolve(server));
  });
}

async function auditViewport(browser, name, viewport, screenshotName) {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  const pageErrors = [];
  const consoleErrors = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });

  await page.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle" });
  await page.waitForTimeout(800);

  const metrics = await page.evaluate(() => {
    const imgs = Array.from(document.querySelectorAll("img"));
    const brokenImages = imgs.filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.src);
    const overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
    return {
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      overflow,
      imgCount: imgs.length,
      brokenImages,
    };
  });

  if (screenshotName) {
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, screenshotName), fullPage: false });
  }

  await context.close();
  return { name, viewport, pageErrors, consoleErrors, ...metrics };
}

async function exerciseInteractions(browser) {
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const page = await context.newPage();
  const pageErrors = [];
  const consoleErrors = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });

  await page.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle" });
  await page.waitForTimeout(700);

  // 1. Desktop 1920 dark screenshot
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, "desktop_1920_dark.png"), fullPage: false });

  // 2. Toggle Light theme & capture
  const themeBtn = page.locator("button[aria-label*='theme'], button[aria-label*='thème'], header button").filter({ hasText: /Clair|Light|Sombre|Dark/i }).first();
  if (await themeBtn.count()) {
    await themeBtn.click();
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "desktop_1920_light.png"), fullPage: false });
    await themeBtn.click();
    await page.waitForTimeout(300);
  } else {
    // fallback: click theme toggle via data-theme check
    await page.evaluate(() => document.documentElement.setAttribute("data-theme", "light"));
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "desktop_1920_light.png"), fullPage: false });
    await page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  }

  // 3. Open Cmd+K palette & capture
  await page.keyboard.press("Control+k");
  await page.waitForTimeout(350);
  const paletteVisible = await page.locator("input[placeholder*='Rechercher'], input[placeholder*='Search']").isVisible();
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, "cmd_k_palette.png"), fullPage: false });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(250);

  // 4. Switch ProjectUniverse to Collection Mode & capture visual plates
  const collectionBtn = page.getByRole("button", { name: /Mode Collection|Collection Mode/i });
  await collectionBtn.scrollIntoViewIfNeeded();
  await collectionBtn.click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, "projects_universe.png"), fullPage: false });

  // 5. Switch Aether workspace screen
  const quantBtn = page.getByRole("button", { name: "Quantitative Research" });
  await quantBtn.scrollIntoViewIfNeeded();
  await quantBtn.click();
  await page.waitForTimeout(400);

  // 6. Test AskRonanPanel query
  const askInput = page.locator("input[placeholder*='Poser une question'], input[placeholder*='Ask a question']").first();
  await askInput.scrollIntoViewIfNeeded();
  await askInput.fill("Parle-moi d'Aether Quant AI et du stage d'avril 2027");
  await askInput.press("Enter");
  await page.waitForTimeout(400);
  const askText = await page.locator("#ask-ronan").innerText();

  // 7. Test Recruiter Mode (?mode=recruiter)
  await page.goto("http://127.0.0.1:4173/?mode=recruiter", { waitUntil: "networkidle" });
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, "recruiter_mode.png"), fullPage: false });

  await context.close();
  return {
    paletteVisible,
    askHasAether: askText.includes("Aether") || askText.includes("725"),
    pageErrors,
    consoleErrors,
  };
}

async function recordVideos(browser) {
  // 1. Promo 60s (1920x1080)
  {
    const context = await browser.newContext({
      viewport: { width: 1920, height: 1080 },
      recordVideo: { dir: RAW_VIDEO_DIR, size: { width: 1920, height: 1080 } },
    });
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle" });
    await page.waitForTimeout(4000);
    // Morph RT stages & scroll through sections smoothly (~60s total)
    const anchors = ["#about", "#projects", "#case-aether", "#case-vision", "#case-dome", "#lab", "#ask-ronan", "#contact"];
    for (const anchor of anchors) {
      await page.locator(anchor).scrollIntoViewIfNeeded();
      await page.waitForTimeout(5500);
    }
    // Open Cmd+K briefly and switch to Recruiter mode
    await page.keyboard.press("Control+k");
    await page.waitForTimeout(2500);
    await page.keyboard.press("Escape");
    await page.goto("http://127.0.0.1:4173/?mode=recruiter", { waitUntil: "networkidle" });
    await page.waitForTimeout(6000);
    const videoPath = await page.video().path();
    await context.close();
    fs.renameSync(videoPath, path.join(RAW_VIDEO_DIR, "promo_raw.webm"));
  }

  // 2. Walkthrough Desktop (1440x900)
  {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      recordVideo: { dir: RAW_VIDEO_DIR, size: { width: 1440, height: 900 } },
    });
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle" });
    await page.waitForTimeout(2000);
    for (const anchor of ["#projects", "#case-aether", "#case-vision", "#case-dome", "#lab", "#ask-ronan"]) {
      await page.locator(anchor).scrollIntoViewIfNeeded();
      await page.waitForTimeout(2500);
    }
    const videoPath = await page.video().path();
    await context.close();
    fs.renameSync(videoPath, path.join(RAW_VIDEO_DIR, "walkthrough_raw.webm"));
  }

  // 3. Mobile Demo (390x844)
  {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      recordVideo: { dir: RAW_VIDEO_DIR, size: { width: 390, height: 844 } },
    });
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle" });
    await page.waitForTimeout(2000);
    for (const anchor of ["#projects", "#case-aether", "#lab", "#ask-ronan"]) {
      await page.locator(anchor).scrollIntoViewIfNeeded();
      await page.waitForTimeout(2200);
    }
    const videoPath = await page.video().path();
    await context.close();
    fs.renameSync(videoPath, path.join(RAW_VIDEO_DIR, "mobile_raw.webm"));
  }

  // Transcode with ffmpeg to H.264 yuv420p
  const jobs = [
    ["promo_raw.webm", "portfolio_v1_1_promo_60s.mp4"],
    ["walkthrough_raw.webm", "portfolio_v1_1_walkthrough_desktop.mp4"],
    ["mobile_raw.webm", "portfolio_v1_1_mobile_demo.mp4"],
  ];
  for (const [src, dst] of jobs) {
    execFileSync(
      "/opt/homebrew/bin/ffmpeg",
      [
        "-y",
        "-i",
        path.join(RAW_VIDEO_DIR, src),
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
      { stdio: "inherit" }
    );
  }
}

async function main() {
  const server = await startStaticServer(4173);
  const browser = await chromium.launch({ headless: true });
  try {
    const viewports = [
      ["desktop_1920", { width: 1920, height: 1080 }, null],
      ["desktop_1440", { width: 1440, height: 900 }, "desktop_1440.png"],
      ["desktop_1280", { width: 1280, height: 800 }, "desktop_1280.png"],
      ["tablet_768", { width: 768, height: 1024 }, "tablet_768.png"],
      ["mobile_390", { width: 390, height: 844 }, "mobile_390.png"],
    ];
    const viewportResults = [];
    for (const [name, vp, shot] of viewports) {
      viewportResults.push(await auditViewport(browser, name, vp, shot));
    }
    const interactionResult = await exerciseInteractions(browser);
    await recordVideos(browser);

    const report = { viewportResults, interactionResult };
    fs.writeFileSync(path.join(ROOT, "media_exports", "playwright_report.json"), JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report, null, 2));

    const failed = viewportResults.some(
      (r) => r.pageErrors.length > 0 || r.consoleErrors.length > 0 || r.brokenImages.length > 0 || r.overflow
    );
    if (failed || interactionResult.pageErrors.length > 0 || interactionResult.consoleErrors.length > 0) {
      process.exitCode = 1;
    }
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
