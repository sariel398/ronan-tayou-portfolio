import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("/Users/ronan.tayou/Developer/Aether/apps/frontend/node_modules/playwright");

const OUT_DIR = path.resolve(process.cwd(), "out");
const SHOT_DIR = path.resolve(process.cwd(), "docs/v2_screenshots");
fs.mkdirSync(SHOT_DIR, { recursive: true });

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
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

async function measureContrast(page) {
  return page.evaluate(() => {
    const parseRgb = (str) => {
      const m = str.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
      if (!m) return [255, 255, 255, 1];
      return [Number(m[1]), Number(m[2]), Number(m[3]), m[4] !== undefined ? Number(m[4]) : 1];
    };
    const lum = ([r, g, b]) => {
      const s = [r, g, b].map((v) => {
        const c = v / 255;
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * s[0] + 0.7152 * s[1] + 0.0722 * s[2];
    };
    const ratio = (fg, bg) => {
      const l1 = lum(fg);
      const l2 = lum(bg);
      return Number(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2));
    };
    const effectiveBg = (el) => {
      let cur = el;
      while (cur) {
        const bg = parseRgb(getComputedStyle(cur).backgroundColor);
        if (bg[3] > 0.85) return bg;
        cur = cur.parentElement;
      }
      return parseRgb(getComputedStyle(document.body).backgroundColor);
    };

    const checks = [
      { name: "Hero H1", sel: "#home h1" },
      { name: "Hero Primary CTA", sel: "#home a[href='#projects']" },
      { name: "Hero Secondary CTA", sel: "#home a[href='#lab']" },
      { name: "Projects H2", sel: "#projects h2" },
      { name: "Esoptron Bubble", sel: "#esoptron .rounded-tl-sm" },
      { name: "Esoptron Send Button", sel: "#esoptron button[type='submit']" },
    ];

    return checks.map((c) => {
      const el = document.querySelector(c.sel);
      if (!el) return { name: c.name, ratio: 0, ok: false };
      const fg = parseRgb(getComputedStyle(el).color);
      const bg = effectiveBg(el);
      const r = ratio(fg, bg);
      return { name: c.name, ratio: r, ok: r >= 4.5 };
    });
  });
}

async function main() {
  const { server, port } = await startServer();
  const baseUrl = `http://127.0.0.1:${port}`;
  const browser = await chromium.launch({ headless: true });

  const consoleErrors = [];
  const pageErrors = [];

  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.goto(baseUrl, { waitUntil: "networkidle" });
    await page.waitForTimeout(600);

    const defaultTheme = await page.getAttribute("html", "data-theme");
    if (defaultTheme !== "light") throw new Error(`Expected default data-theme=light, got ${defaultTheme}`);

    // Overflow check 1440x900
    const overflow1440 = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    if (overflow1440) throw new Error("Horizontal overflow at 1440x900");

    await page.screenshot({ path: path.join(SHOT_DIR, "01_light_hero_1440.png") });

    // Light WCAG contrast
    const lightContrast = await measureContrast(page);

    // Interactive checks
    await page.getByRole("tab", { name: /Réseau neuronal|Neural Network/i }).click();
    await page.waitForTimeout(200);

    await page.locator("#vision").scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    await page.getByRole("radio", { name: /Joie|Happy/i }).click();
    await page.locator("#vision input[type='range']").fill("68");
    await page.getByRole("button", { name: "PCA" }).click();
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(SHOT_DIR, "02_light_vision_1440.png") });

    await page.locator("#esoptron").scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    await page.getByPlaceholder(/Interroger Esoptron/i).fill("Quels sont les résultats vérifiés d'Aether Quant AI ?");
    await page.getByRole("button", { name: /Envoyer|Send/i }).click();
    await page.waitForTimeout(900);
    await page.screenshot({ path: path.join(SHOT_DIR, "03_light_esoptron_1440.png") });

    // Dark mode check
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.getByRole("button", { name: /Switch to dark mode/i }).click();
    await page.waitForTimeout(400);
    const darkTheme = await page.getAttribute("html", "data-theme");
    if (darkTheme !== "dark") throw new Error(`Expected data-theme=dark after toggle, got ${darkTheme}`);
    const darkContrast = await measureContrast(page);
    await page.screenshot({ path: path.join(SHOT_DIR, "04_dark_hero_1440.png") });

    // Tablet 1024x768
    await page.getByRole("button", { name: /Switch to light mode/i }).click();
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.waitForTimeout(300);
    const overflow1024 = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    if (overflow1024) throw new Error("Horizontal overflow at 1024x768");

    // Mobile 390x844
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(400);
    const overflow390 = await page.evaluate(() => {
      if (document.documentElement.scrollWidth <= window.innerWidth) return null;
      const offenders = [];
      document.querySelectorAll("*").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.right > window.innerWidth + 1) {
          offenders.push(`${el.tagName}.${el.className?.toString().slice(0, 60)} right=${Math.round(r.right)}`);
        }
      });
      return { scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth, offenders: offenders.slice(0, 8) };
    });
    if (overflow390) throw new Error("Horizontal overflow at 390x844: " + JSON.stringify(overflow390));
    await page.screenshot({ path: path.join(SHOT_DIR, "05_light_mobile_390.png") });

    if (consoleErrors.length > 0) throw new Error(`Console errors: ${consoleErrors.join(" | ")}`);
    if (pageErrors.length > 0) throw new Error(`Page errors: ${pageErrors.join(" | ")}`);

    console.log(
      JSON.stringify(
        {
          defaultTheme,
          darkTheme,
          overflow1440,
          overflow1024,
          overflow390,
          lightContrast,
          darkContrast,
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
