import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("/Users/ronan.tayou/Developer/Aether/apps/frontend/node_modules/playwright");

const ROOT = "/Users/ronan.tayou/Developer/ronan-tayou-portfolio";
const EDITORIAL_DIR = path.join(ROOT, "public", "media", "editorial");
const BRANDING_DIR = path.join(ROOT, "media_exports", "branding");
fs.mkdirSync(EDITORIAL_DIR, { recursive: true });
fs.mkdirSync(BRANDING_DIR, { recursive: true });

async function renderCanvas(browser, width, height, html, outPng) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.setContent(html, { waitUntil: "load" });
  await page.waitForTimeout(250);
  await page.screenshot({ path: outPng });
  await ctx.close();
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  try {
    // 1. LinkedIn Banner 1584x396
    const bannerPng = path.join(BRANDING_DIR, "linkedin_banner_1584x396.png");
    await renderCanvas(
      browser,
      1584,
      396,
      `<!doctype html><html><body style="margin:0;background:#07080B;overflow:hidden;">
      <canvas id="c" width="1584" height="396"></canvas>
      <script>
        const ctx = document.getElementById('c').getContext('2d');
        const g = ctx.createRadialGradient(1120, 198, 20, 1120, 198, 680);
        g.addColorStop(0, 'rgba(224,90,51,0.18)');
        g.addColorStop(0.5, 'rgba(37,99,235,0.10)');
        g.addColorStop(1, 'rgba(7,8,11,0)');
        ctx.fillStyle = '#07080B';
        ctx.fillRect(0, 0, 1584, 396);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 1584, 396);

        // Subtle scientific coordinate grid on right two-thirds
        ctx.strokeStyle = 'rgba(244,241,234,0.045)';
        ctx.lineWidth = 1;
        for (let x = 360; x < 1584; x += 64) {
          ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 396); ctx.stroke();
        }
        for (let y = 36; y < 396; y += 64) {
          ctx.beginPath(); ctx.moveTo(320, y); ctx.lineTo(1584, y); ctx.stroke();
        }

        // Flowing kinetic manifold waves
        for (let k = 0; k < 22; k++) {
          ctx.beginPath();
          const alpha = 0.08 + (k / 22) * 0.28;
          ctx.strokeStyle = k % 3 === 0 ? \`rgba(224,90,51,\${alpha})\` : \`rgba(59,130,246,\${alpha * 0.85})\`;
          ctx.lineWidth = k % 5 === 0 ? 1.8 : 1;
          for (let x = 340; x <= 1584; x += 6) {
            const t = (x - 340) / 1244;
            const y = 210 + Math.sin(t * 7.5 + k * 0.24) * (42 + k * 2.1) + Math.cos(t * 3.2 - k * 0.15) * 28;
            if (x === 340) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }

        // Particle nodes
        for (let i = 0; i < 420; i++) {
          const x = 380 + ((i * 73) % 1180);
          const t = (x - 340) / 1244;
          const y = 198 + Math.sin(t * 7.5 + (i % 19) * 0.26) * 85 + ((i * 29) % 70 - 35);
          ctx.fillStyle = i % 4 === 0 ? 'rgba(224,90,51,0.72)' : i % 3 === 0 ? 'rgba(20,184,166,0.65)' : 'rgba(244,241,234,0.45)';
          ctx.beginPath(); ctx.arc(x, y, (i % 3) + 0.8, 0, Math.PI * 2); ctx.fill();
        }

        // Clean right-aligned typography (left side clear for LinkedIn avatar)
        ctx.textAlign = 'right';
        ctx.fillStyle = '#E05A33';
        ctx.font = '500 13px monospace';
        ctx.fillText('EXPLORING INTELLIGENCE · ECE PARIS', 1510, 128);

        ctx.fillStyle = '#F4F1EA';
        ctx.font = '700 52px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.fillText('RONAN TAYOU', 1510, 192);

        ctx.fillStyle = 'rgba(244,241,234,0.75)';
        ctx.font = '400 20px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.fillText('AI Engineering · Data Science · Quantitative Finance', 1510, 232);

        ctx.fillStyle = 'rgba(244,241,234,0.48)';
        ctx.font = '400 14px monospace';
        ctx.fillText('sariel398.github.io/ronan-tayou-portfolio', 1510, 274);
      </script></body></html>`,
      bannerPng
    );

    // 2. Multimodal Vision Editorial Plate (1600x1000)
    const visionPng = path.join(EDITORIAL_DIR, "vision_depth_editorial.png");
    await renderCanvas(
      browser,
      1600,
      1000,
      `<!doctype html><html><body style="margin:0;background:#07080B;overflow:hidden;">
      <canvas id="c" width="1600" height="1000"></canvas>
      <script>
        const ctx = document.getElementById('c').getContext('2d');
        ctx.fillStyle = '#07080B';
        ctx.fillRect(0, 0, 1600, 1000);
        const rad = ctx.createRadialGradient(800, 480, 40, 800, 480, 620);
        rad.addColorStop(0, 'rgba(20,184,166,0.22)');
        rad.addColorStop(0.6, 'rgba(34,211,238,0.08)');
        rad.addColorStop(1, 'rgba(7,8,11,0)');
        ctx.fillStyle = rad;
        ctx.fillRect(0, 0, 1600, 1000);

        // 3D isometric topographic relief mesh (synthetic depth manifold)
        const rows = 44, cols = 68;
        for (let r = 0; r < rows; r++) {
          ctx.beginPath();
          const v = (r / rows) * 2 - 1;
          for (let c = 0; c < cols; c++) {
            const u = (c / cols) * 2 - 1;
            const dist = u * u * 1.4 + v * v * 1.1;
            const relief = Math.exp(-dist * 3.6) * 210 + Math.exp(-((u - 0.12) ** 2 * 14 + (v + 0.08) ** 2 * 8)) * 95;
            const x = 800 + u * 540 + v * 120;
            const y = 560 + v * 210 - relief;
            if (c === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          const t = r / rows;
          ctx.strokeStyle = \`rgba(\${Math.round(20 + t * 14)}, \${Math.round(184 + t * 27)}, \${Math.round(166 + t * 72)}, \${0.25 + Math.sin(t * Math.PI) * 0.55})\`;
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
      </script></body></html>`,
      visionPng
    );

    // 3. Le Dôme Statistical Elasticity Plate (1600x1000)
    const domePng = path.join(EDITORIAL_DIR, "ledome_elasticity_editorial.png");
    await renderCanvas(
      browser,
      1600,
      1000,
      `<!doctype html><html><body style="margin:0;background:#07080B;overflow:hidden;">
      <canvas id="c" width="1600" height="1000"></canvas>
      <script>
        const ctx = document.getElementById('c').getContext('2d');
        ctx.fillStyle = '#07080B';
        ctx.fillRect(0, 0, 1600, 1000);
        const rad = ctx.createRadialGradient(800, 560, 40, 800, 560, 650);
        rad.addColorStop(0, 'rgba(245,158,11,0.20)');
        rad.addColorStop(0.55, 'rgba(224,90,51,0.10)');
        rad.addColorStop(1, 'rgba(7,8,11,0)');
        ctx.fillStyle = rad;
        ctx.fillRect(0, 0, 1600, 1000);

        // Minimalist acoustic dome ribs
        for (let i = -8; i <= 8; i++) {
          ctx.beginPath();
          ctx.strokeStyle = 'rgba(244,241,234,0.08)';
          ctx.lineWidth = 1.2;
          ctx.ellipse(800, 740, Math.abs(i) * 62 + 80, 480, 0, Math.PI, 0);
          ctx.stroke();
        }
        // Confidence interval band
        ctx.beginPath();
        for (let x = 200; x <= 1400; x += 10) {
          const t = (x - 200) / 1200;
          const y = 260 + Math.pow(t, 1.45) * 440 - Math.sin(t * Math.PI) * 35;
          if (x === 200) ctx.moveTo(x, y - 55); else ctx.lineTo(x, y - 55);
        }
        for (let x = 1400; x >= 200; x -= 10) {
          const t = (x - 200) / 1200;
          const y = 260 + Math.pow(t, 1.45) * 440 - Math.sin(t * Math.PI) * 35;
          ctx.lineTo(x, y + 55);
        }
        ctx.closePath();
        ctx.fillStyle = 'rgba(245,158,11,0.10)';
        ctx.fill();

        // Luminous regression curve
        ctx.beginPath();
        for (let x = 200; x <= 1400; x += 8) {
          const t = (x - 200) / 1200;
          const y = 260 + Math.pow(t, 1.45) * 440 - Math.sin(t * Math.PI) * 35;
          if (x === 200) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = '#F59E0B';
        ctx.lineWidth = 3.5;
        ctx.stroke();

        // Event scatter observations
        for (let i = 0; i < 92; i++) {
          const t = (i * 0.6180339) % 1;
          const x = 220 + t * 1160;
          const base = 260 + Math.pow(t, 1.45) * 440 - Math.sin(t * Math.PI) * 35;
          const jitter = Math.sin(i * 12.7) * 44;
          ctx.fillStyle = i % 3 === 0 ? '#E05A33' : '#F4F1EA';
          ctx.beginPath(); ctx.arc(x, base + jitter, 3.5, 0, Math.PI * 2); ctx.fill();
        }
      </script></body></html>`,
      domePng
    );
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
