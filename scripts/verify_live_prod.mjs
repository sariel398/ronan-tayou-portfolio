import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("/Users/ronan.tayou/Developer/Aether/apps/frontend/node_modules/playwright");

const PROD_URL = "https://sariel398.github.io/ronan-tayou-portfolio/";

async function main() {
  const browser = await chromium.launch({
    headless: true,
    args: ["--use-gl=angle", "--use-angle=metal", "--enable-webgl"],
  });

  const consoleErrors = [];
  const pageErrors = [];
  const failedAssets = [];

  try {
    const context = await browser.newContext({ viewport: { width: 1672, height: 941 }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    page.on("console", (m) => {
      if (m.type() === "error") consoleErrors.push(m.text());
    });
    page.on("pageerror", (e) => pageErrors.push(e.message));
    page.on("response", (res) => {
      if (res.status() >= 400) failedAssets.push(`${res.status()} ${res.url()}`);
    });

    await page.goto(PROD_URL, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1200);

    const hasHero = (await page.locator("#home h1").innerText()).includes("Ronan Tayou");
    const hasRTCanvas = (await page.locator('[data-testid="rt-particle-stage"] canvas').count()) === 1;
    const hasBgCanvas = (await page.locator('[data-testid="living-background"] canvas').count()) === 1;

    await page.locator("#vision").scrollIntoViewIfNeeded();
    await page.waitForTimeout(1500);
    const faceLoaded = await page.locator("#vision").innerText();

    // Check ?mode=recruiter & #esoptron anchor
    await page.goto(`${PROD_URL}?mode=recruiter#esoptron`, { waitUntil: "networkidle" });
    await page.waitForTimeout(700);
    const bodyText = await page.locator("body").innerText();
    const recruiterOk = bodyText.includes("Mode Recruteur actif");

    if (!hasHero || !hasRTCanvas || !hasBgCanvas) throw new Error("Missing Hero or WebGL canvases in production");
    if (!faceLoaded.includes("52 blendshapes")) throw new Error("facecap.glb did not finish loading in production");
    if (!recruiterOk) throw new Error("Recruiter mode failed in production");
    if (failedAssets.length > 0) throw new Error(`Failed assets: ${failedAssets.join(", ")}`);
    if (consoleErrors.length > 0) throw new Error(`Console errors: ${consoleErrors.join(" | ")}`);
    if (pageErrors.length > 0) throw new Error(`Page errors: ${pageErrors.join(" | ")}`);

    console.log(
      JSON.stringify(
        {
          url: PROD_URL,
          hasHero,
          hasRTCanvas,
          hasBgCanvas,
          facecapLoaded: true,
          recruiterOk,
          failedAssets: 0,
          consoleErrors: 0,
          pageErrors: 0,
        },
        null,
        2
      )
    );
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
