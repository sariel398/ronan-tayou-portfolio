import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("/Users/ronan.tayou/Developer/Aether/apps/frontend/node_modules/playwright");

const ROOT = "/Users/ronan.tayou/Developer/ronan-tayou-portfolio";
const BRANDING_DIR = path.join(ROOT, "media_exports", "branding");
const CAROUSEL_DIR = path.join(ROOT, "media_exports", "linkedin_carousel");
const EDITORIAL_DIR = path.join(ROOT, "public", "media", "editorial");

fs.mkdirSync(BRANDING_DIR, { recursive: true });
fs.mkdirSync(CAROUSEL_DIR, { recursive: true });
fs.mkdirSync(EDITORIAL_DIR, { recursive: true });

async function renderHtml(browser, width, height, html, outPath, scale = 1) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale });
  const page = await ctx.newPage();
  await page.setContent(html, { waitUntil: "load" });
  await page.waitForTimeout(200);
  await page.screenshot({ path: outPath });
  await ctx.close();
}

function bannerHtml(variant) {
  return `<!doctype html><html><body style="margin:0;background:#050608;overflow:hidden;">
  <canvas id="c" width="1584" height="396"></canvas>
  <script>
    const ctx = document.getElementById('c').getContext('2d');
    ctx.fillStyle = '#050608';
    ctx.fillRect(0, 0, 1584, 396);

    // Subtle Lumos dot-matrix
    for (let x = 24; x < 1584; x += 28) {
      for (let y = 20; y < 396; y += 28) {
        ctx.fillStyle = 'rgba(226,232,240,0.08)';
        ctx.fillRect(x, y, 1.5, 1.5);
      }
    }

    const variant = "${variant}";
    if (variant === "B" || variant === "C") {
      const g = ctx.createRadialGradient(1260, 198, 20, 1260, 198, 520);
      g.addColorStop(0, 'rgba(34,211,238,0.18)');
      g.addColorStop(0.5, 'rgba(129,140,248,0.12)');
      g.addColorStop(1, 'rgba(5,6,8,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 1584, 396);
    }

    // 3D Polygonal Wireframe Mesh (right side, inspired by Reference 3)
    if (variant === "A" || variant === "C") {
      const cols = 14, rows = 9;
      const pts = [];
      for (let r = 0; r < rows; r++) {
        pts[r] = [];
        for (let c = 0; c < cols; c++) {
          const bx = 940 + c * 52 + Math.sin(r * 1.9 + c * 0.7) * 16;
          const by = -20 + r * 54 + Math.cos(c * 1.4 + r * 0.9) * 14;
          pts[r][c] = [bx, by];
        }
      }
      for (let r = 0; r < rows - 1; r++) {
        for (let c = 0; c < cols - 1; c++) {
          const fade = Math.min(1, c / 4);
          ctx.strokeStyle = variant === "C" && (r + c) % 5 === 0
            ? \`rgba(34,211,238,\${0.28 * fade})\`
            : \`rgba(226,232,240,\${0.18 * fade})\`;
          ctx.lineWidth = 1;
          const [x0, y0] = pts[r][c];
          const [x1, y1] = pts[r][c + 1];
          const [x2, y2] = pts[r + 1][c];
          const [x3, y3] = pts[r + 1][c + 1];
          ctx.beginPath();
          ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x3, y3); ctx.lineTo(x2, y2); ctx.closePath();
          ctx.moveTo(x0, y0); ctx.lineTo(x3, y3);
          ctx.stroke();
        }
      }
    }

    // Luminous Quant Trajectory (for B and C) — sweeping into the right polygonal mesh cleanly
    if (variant === "B" || variant === "C") {
      ctx.beginPath();
      for (let x = 860; x <= 1560; x += 8) {
        const t = (x - 860) / 700;
        const y = 330 - t * 175 + Math.sin(t * 7.5) * 24;
        if (x === 860) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(34,211,238,0.68)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      for (let x = 860; x <= 1560; x += 8) {
        const t = (x - 860) / 700;
        const y = 350 - t * 130 + Math.cos(t * 6.2) * 20;
        if (x === 860) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(129,140,248,0.48)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    // Safe Zone: Left 0..420px kept dark & unobstructed for LinkedIn profile photo
    // Center-Left/Center Typography (460..1480px)
    // Crisp RT Monogram at x=470, y=106
    ctx.strokeStyle = 'rgba(226,232,240,0.28)';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(470, 106, 56, 56, 12); ctx.stroke();
    ctx.strokeStyle = '#F8FAFC';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(483, 147); ctx.lineTo(483, 121); ctx.lineTo(494, 121);
    ctx.arc(494, 127.5, 6.5, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(483, 134);
    ctx.moveTo(493, 134); ctx.lineTo(501, 147);
    ctx.stroke();

    ctx.strokeStyle = variant === "A" ? '#94A3B8' : '#22D3EE';
    ctx.beginPath();
    ctx.moveTo(503, 121); ctx.lineTo(516, 121);
    ctx.moveTo(509.5, 121); ctx.lineTo(509.5, 147);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = variant === "A" ? '#94A3B8' : '#22D3EE';
    ctx.font = '500 13px ui-monospace, SFMono-Regular, monospace';
    ctx.fillText('EXPLORING INTELLIGENCE  ·  ECE PARIS', 546, 124);

    ctx.fillStyle = '#F8FAFC';
    ctx.font = '700 50px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText('RONAN TAYOU', 544, 174);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '400 22px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText('AI Engineering · Data Science · Quantitative Finance', 470, 224);

    ctx.fillStyle = 'rgba(248,250,252,0.55)';
    ctx.font = '400 14px ui-monospace, SFMono-Regular, monospace';
    ctx.fillText('sariel398.github.io/ronan-tayou-portfolio   |   Internship April 2027', 470, 264);
  </script></body></html>`;
}

function cardHtml(kicker, title, subtitle, metric, accent) {
  return `<!doctype html><html><body style="margin:0;background:#050608;color:#F8FAFC;font-family:-apple-system,BlinkMacSystemFont,sans-serif;overflow:hidden;">
  <div style="position:relative;width:100vw;height:100vh;padding:64px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-between;background-image:radial-gradient(rgba(226,232,240,0.09) 1px, transparent 1px);background-size:28px 28px;">
    <div style="position:absolute;inset:0;background:radial-gradient(circle at 82% 24%, ${accent}30, transparent 48%);pointer-events:none;"></div>
    <div style="display:flex;justify-content:space-between;align-items:center;z-index:1;">
      <span style="font-family:monospace;font-size:18px;letter-spacing:0.18em;color:${accent};text-transform:uppercase;">${kicker}</span>
      <span style="font-family:monospace;font-size:16px;color:#94A3B8;">RONAN TAYOU · RT</span>
    </div>
    <div style="z-index:1;max-width:85%;">
      <h1 style="font-size:58px;line-height:1.05;margin:0 0 20px 0;font-weight:700;letter-spacing:-0.02em;">${title}</h1>
      <p style="font-size:26px;line-height:1.4;color:#94A3B8;margin:0;">${subtitle}</p>
    </div>
    <div style="z-index:1;border-top:1px solid rgba(226,232,240,0.14);padding-top:24px;display:flex;justify-content:space-between;align-items:center;">
      <span style="font-family:monospace;font-size:24px;color:#F8FAFC;font-weight:600;">${metric}</span>
      <span style="font-family:monospace;font-size:16px;color:${accent};">sariel398.github.io/ronan-tayou-portfolio</span>
    </div>
  </div></body></html>`;
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  try {
    // 1. 3 LinkedIn Banner Proposals + 2x HD
    await renderHtml(browser, 1584, 396, bannerHtml("A"), path.join(BRANDING_DIR, "banner_proposal_A.png"));
    await renderHtml(browser, 1584, 396, bannerHtml("B"), path.join(BRANDING_DIR, "banner_proposal_B.png"));
    await renderHtml(browser, 1584, 396, bannerHtml("C"), path.join(BRANDING_DIR, "banner_proposal_C_selected_1584x396.png"));
    await renderHtml(browser, 1584, 396, bannerHtml("C"), path.join(BRANDING_DIR, "banner_proposal_C_hd_3168x792.png"), 2);

    // 2. 4 LinkedIn Featured Thumbnails (1200x627)
    const thumbs = [
      ["thumb_portfolio.png", "INTERACTIVE PORTFOLIO · V1.2", "Ronan Tayou — Exploring Intelligence", "Frameless 3D WebGL stage, deterministic Quant Lab & bilingual Ask Ronan.", "Next.js 16 · Three.js · TypeScript · Zero Backend", "#22D3EE"],
      ["thumb_aether.png", "FLAGSHIP QUANT PLATFORM · V1.5.3", "Aether Quant AI", "Local-first quantitative finance, multi-currency Decimal accounting & AI.", "124,059 LOC · 725,605 bars · 1,090 checks · 30m 0 err", "#3B82F6"],
      ["thumb_vision.png", "COMPUTER VISION & ML", "Multimodal Expression & Monocular Depth", "CLIP ViT-L/14 & SigLIP2 B/16 fused with 20-D Depth Pro 2 relief.", "1,044-D & 788-D Fused Embeddings · CI Passing", "#14B8A6"],
      ["thumb_ledome.png", "COLLABORATIVE DATA MINING", "Le Dôme — Ticket Sales & Elasticity", "Leak-free 3-month temporal forecasting across 92 live events.", "R² = 0.692 · -40.48% MAE · 9 commits & 3 PRs", "#818CF8"],
    ];
    for (const [file, k, t, s, m, acc] of thumbs) {
      await renderHtml(browser, 1200, 627, cardHtml(k, t, s, m, acc), path.join(BRANDING_DIR, file));
    }

    // 3. 4 LinkedIn Carousel Slides (1080x1350)
    const slides = [
      ["slide_01_cover.png", "01 / 04 · EXPLORING INTELLIGENCE", "Ronan Tayou — Interactive Portfolio", "Bridging AI Engineering, Data Science & Quantitative Finance in a verifiable monograph.", "ECE Paris · Seeking Internship April 2027", "#22D3EE"],
      ["slide_02_aether.png", "02 / 04 · QUANTITATIVE FINANCE", "Aether Quant AI (V1.5.3)", "6 autonomous workspaces, DuckDB + SQLite integer-cent ledger, MLX/Ollama local AI.", "124,059 LOC · 725,605 bars · 30m Endurance (0 err)", "#3B82F6"],
      ["slide_03_vision_dome.png", "03 / 04 · COMPUTER VISION & DATA", "Multimodal Vision & Le Dôme", "CLIP (1,044-D) / SigLIP2 (788-D) + Depth Pro 2, plus 3-month forecasting (-40.48% MAE).", "R² = 0.692 · F1 = 0.69 · Ethical Model Card", "#818CF8"],
      ["slide_04_links.png", "04 / 04 · PUBLIC ARTIFACTS", "Explore Live & Verify", "Interactive portfolio, Aether Showcase, 1080p H.264 demos & reproducible CI.", "sariel398.github.io/ronan-tayou-portfolio", "#22D3EE"],
    ];
    for (const [file, k, t, s, m, acc] of slides) {
      await renderHtml(browser, 1080, 1350, cardHtml(k, t, s, m, acc), path.join(CAROUSEL_DIR, file));
    }

    // 4. Harmonize Portfolio Editorial Plates (#050608 + Silver Polygonal Mesh + Cyan/Indigo)
    await renderHtml(
      browser,
      1600,
      1000,
      `<!doctype html><html><body style="margin:0;background:#050608;overflow:hidden;"><canvas id="c" width="1600" height="1000"></canvas>
      <script>
        const ctx = document.getElementById('c').getContext('2d');
        ctx.fillStyle = '#050608'; ctx.fillRect(0,0,1600,1000);
        const rad = ctx.createRadialGradient(800,480,40,800,480,620);
        rad.addColorStop(0,'rgba(34,211,238,0.22)'); rad.addColorStop(0.6,'rgba(129,140,248,0.08)'); rad.addColorStop(1,'rgba(5,6,8,0)');
        ctx.fillStyle = rad; ctx.fillRect(0,0,1600,1000);
        const rows = 42, cols = 64;
        for (let r = 0; r < rows; r++) {
          ctx.beginPath(); const v = (r/rows)*2 - 1;
          for (let c = 0; c < cols; c++) {
            const u = (c/cols)*2 - 1;
            const relief = Math.exp(-(u*u*1.4 + v*v*1.1)*3.6)*220 + Math.exp(-((u-0.12)**2*14 + (v+0.08)**2*8))*95;
            const x = 800 + u*540 + v*120, y = 560 + v*210 - relief;
            if (c===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
          }
          const t = r/rows;
          ctx.strokeStyle = r%3===0 ? \`rgba(34,211,238,\${0.28+Math.sin(t*Math.PI)*0.5})\` : \`rgba(226,232,240,\${0.18+Math.sin(t*Math.PI)*0.35})\`;
          ctx.lineWidth = 1.5; ctx.stroke();
        }
      </script></body></html>`,
      path.join(EDITORIAL_DIR, "vision_depth_editorial.png")
    );

    await renderHtml(
      browser,
      1600,
      1000,
      `<!doctype html><html><body style="margin:0;background:#050608;overflow:hidden;"><canvas id="c" width="1600" height="1000"></canvas>
      <script>
        const ctx = document.getElementById('c').getContext('2d');
        ctx.fillStyle = '#050608'; ctx.fillRect(0,0,1600,1000);
        const rad = ctx.createRadialGradient(800,560,40,800,560,650);
        rad.addColorStop(0,'rgba(129,140,248,0.22)'); rad.addColorStop(0.55,'rgba(34,211,238,0.10)'); rad.addColorStop(1,'rgba(5,6,8,0)');
        ctx.fillStyle = rad; ctx.fillRect(0,0,1600,1000);
        for (let i=-8;i<=8;i++){ctx.beginPath();ctx.strokeStyle='rgba(226,232,240,0.09)';ctx.lineWidth=1.2;ctx.ellipse(800,740,Math.abs(i)*62+80,480,0,Math.PI,0);ctx.stroke();}
        ctx.beginPath();
        for (let x=200;x<=1400;x+=10){const t=(x-200)/1200;const y=260+Math.pow(t,1.45)*440-Math.sin(t*Math.PI)*35;if(x===200)ctx.moveTo(x,y-55);else ctx.lineTo(x,y-55);}
        for (let x=1400;x>=200;x-=10){const t=(x-200)/1200;const y=260+Math.pow(t,1.45)*440-Math.sin(t*Math.PI)*35;ctx.lineTo(x,y+55);}
        ctx.closePath(); ctx.fillStyle='rgba(129,140,248,0.12)'; ctx.fill();
        ctx.beginPath();
        for (let x=200;x<=1400;x+=8){const t=(x-200)/1200;const y=260+Math.pow(t,1.45)*440-Math.sin(t*Math.PI)*35;if(x===200)ctx.moveTo(x,y);else ctx.lineTo(x,y);}
        ctx.strokeStyle='#818CF8'; ctx.lineWidth=3.5; ctx.stroke();
        for (let i=0;i<92;i++){const t=(i*0.6180339)%1;const x=220+t*1160;const base=260+Math.pow(t,1.45)*440-Math.sin(t*Math.PI)*35;const j=Math.sin(i*12.7)*44;ctx.fillStyle=i%3===0?'#22D3EE':'#F8FAFC';ctx.beginPath();ctx.arc(x,base+j,3.5,0,Math.PI*2);ctx.fill();}
      </script></body></html>`,
      path.join(EDITORIAL_DIR, "ledome_elasticity_editorial.png")
    );
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
