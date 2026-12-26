import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("/Users/ronan.tayou/Developer/Aether/apps/frontend/node_modules/playwright");

const OUT_DIR = path.resolve(process.cwd(), "public/media/v2");
fs.mkdirSync(OUT_DIR, { recursive: true });

const HTML = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  body { margin: 0; background: #060D1E; overflow: hidden; }
  canvas { display: block; width: 1200px; height: 640px; }
</style>
</head>
<body>
<canvas id="c" width="1200" height="640"></canvas>
<script>
window.renderCard = (kind) => {
  const c = document.getElementById('c');
  const ctx = c.getContext('2d');
  const W = 1200, H = 640;

  // Deep navy gradient base
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#071026');
  bg.addColorStop(0.55, '#0B1B3A');
  bg.addColorStop(1, '#07152B');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle architectural grid
  ctx.strokeStyle = 'rgba(110, 175, 235, 0.08)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 60) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let y = 0; y <= H; y += 60) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }

  if (kind === 'aether') {
    // Ambient teal/cobalt glow
    const glow = ctx.createRadialGradient(780, 260, 40, 780, 260, 440);
    glow.addColorStop(0, 'rgba(34, 211, 238, 0.22)');
    glow.addColorStop(0.5, 'rgba(35, 83, 198, 0.14)');
    glow.addColorStop(1, 'rgba(7, 16, 38, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Candlesticks
    const n = 28;
    const step = 38;
    const startX = 80;
    let price = 420;
    const pts = [];
    for (let i = 0; i < n; i++) {
      const x = startX + i * step;
      const drift = -8.5 + Math.sin(i * 0.55) * 18;
      const open = price;
      const close = price + drift;
      const high = Math.min(open, close) - (14 + (i % 4) * 8);
      const low = Math.max(open, close) + (14 + ((i + 2) % 4) * 7);
      const bull = close < open;

      ctx.strokeStyle = bull ? '#22D3EE' : '#3B82F6';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x, high);
      ctx.lineTo(x, low);
      ctx.stroke();

      ctx.fillStyle = bull ? 'rgba(34, 211, 238, 0.85)' : 'rgba(59, 130, 246, 0.55)';
      const top = Math.min(open, close);
      const bh = Math.max(12, Math.abs(close - open));
      ctx.fillRect(x - 8, top, 16, bh);
      pts.push([x, (open + close) / 2]);
      price = close;
    }

    // Smooth moving average curve
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 3.5;
    ctx.shadowColor = '#22D3EE';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    pts.forEach(([x, y], i) => {
      const sy = y + 32 + Math.sin(i * 0.3) * 12;
      if (i === 0) ctx.moveTo(x, sy);
      else ctx.lineTo(x, sy);
    });
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Secondary baseline curve
    ctx.strokeStyle = 'rgba(0, 140, 150, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    pts.forEach(([x, y], i) => {
      const sy = 500 - i * 5.2 + Math.cos(i * 0.45) * 16;
      if (i === 0) ctx.moveTo(x, sy);
      else ctx.lineTo(x, sy);
    });
    ctx.stroke();
  }

  if (kind === 'vision') {
    const glow = ctx.createRadialGradient(700, 310, 30, 700, 310, 420);
    glow.addColorStop(0, 'rgba(34, 211, 238, 0.25)');
    glow.addColorStop(0.6, 'rgba(59, 130, 246, 0.12)');
    glow.addColorStop(1, 'rgba(7, 16, 38, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Stylized profile silhouette + triangulated mesh
    const profile = [
      [540, 640], [560, 520], [595, 470], [665, 465], [705, 420],
      [718, 385], [705, 360], [728, 342], [720, 320], [755, 290],
      [715, 225], [722, 160], [690, 90], [610, 45], [500, 55],
      [420, 130], [390, 250], [410, 390], [430, 520], [420, 640]
    ];

    const grad = ctx.createLinearGradient(420, 80, 760, 520);
    grad.addColorStop(0, '#122B52');
    grad.addColorStop(0.55, '#27598A');
    grad.addColorStop(1, '#7CE3F4');

    ctx.save();
    ctx.beginPath();
    profile.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.clip();

    // Mesh nodes inside & around face
    const nodes = [];
    for (let r = 0; r < 11; r++) {
      for (let col = 0; col < 14; col++) {
        const nx = 340 + col * 36 + ((r % 2) * 18) + Math.sin(r * 1.7 + col) * 9;
        const ny = 40 + r * 58 + Math.cos(col * 1.3 + r) * 9;
        nodes.push([nx, ny]);
      }
    }
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.55)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i][0] - nodes[j][0];
        const dy = nodes[i][1] - nodes[j][1];
        if (dx * dx + dy * dy < 62 * 62) {
          ctx.beginPath();
          ctx.moveTo(nodes[i][0], nodes[i][1]);
          ctx.lineTo(nodes[j][0], nodes[j][1]);
          ctx.stroke();
        }
      }
    }
    ctx.fillStyle = '#E0F2FE';
    nodes.forEach(([nx, ny]) => {
      ctx.beginPath();
      ctx.arc(nx, ny, 2.2, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // Outer ambient constellation lines
    const ext = [
      [120, 420], [220, 310], [310, 390], [390, 250], [280, 170],
      [180, 220], [820, 240], [920, 180], [1020, 280], [960, 410], [840, 360]
    ];
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 1.3;
    for (let i = 0; i < ext.length; i++) {
      for (let j = i + 1; j < ext.length; j++) {
        const dx = ext[i][0] - ext[j][0];
        const dy = ext[i][1] - ext[j][1];
        if (dx * dx + dy * dy < 190 * 190) {
          ctx.beginPath();
          ctx.moveTo(ext[i][0], ext[i][1]);
          ctx.lineTo(ext[j][0], ext[j][1]);
          ctx.stroke();
        }
      }
    }
    ctx.fillStyle = '#67E8F9';
    ext.forEach(([nx, ny]) => {
      ctx.beginPath(); ctx.arc(nx, ny, 3, 0, Math.PI * 2); ctx.fill();
    });
  }

  if (kind === 'ledome') {
    const glow = ctx.createRadialGradient(840, 360, 40, 840, 360, 420);
    glow.addColorStop(0, 'rgba(34, 211, 238, 0.22)');
    glow.addColorStop(1, 'rgba(7, 16, 38, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Subtle wave contours
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
    ctx.lineWidth = 2;
    for (let k = 0; k < 4; k++) {
      ctx.beginPath();
      for (let x = 0; x <= W; x += 20) {
        const y = 320 + k * 42 + Math.sin(x * 0.006 + k) * 55;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Gradient demand bars
    const bars = 22;
    for (let i = 0; i < bars; i++) {
      const x = 140 + i * 44;
      const h = 48 + Math.pow(i / bars, 1.55) * 320 + Math.sin(i * 0.9) * 26;
      const y = 560 - h;
      const bgGrad = ctx.createLinearGradient(x, y, x, 560);
      bgGrad.addColorStop(0, '#22D3EE');
      bgGrad.addColorStop(1, 'rgba(23, 29, 118, 0.65)');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(x, y, 26, h);
    }

    // Rising forecast curve
    ctx.strokeStyle = '#67E8F9';
    ctx.lineWidth = 3.5;
    ctx.shadowColor = '#22D3EE';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    for (let i = 0; i < bars; i++) {
      const x = 153 + i * 44;
      const y = 510 - Math.pow(i / bars, 1.45) * 330 - Math.cos(i * 0.6) * 18;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Stylized ticket badge top-left
    ctx.save();
    ctx.translate(220, 195);
    ctx.rotate(-0.22);
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.85)';
    ctx.lineWidth = 3;
    ctx.fillStyle = 'rgba(15, 35, 72, 0.72)';
    ctx.beginPath();
    ctx.roundRect(-86, -44, 172, 88, 12);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(32, -36);
    ctx.lineTo(32, 36);
    ctx.stroke();
    ctx.restore();
  }
};
</script>
</body>
</html>`;

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1200, height: 640 } });
  await page.setContent(HTML);

  const cards = [
    ["aether", "card_aether.png"],
    ["vision", "card_vision.png"],
    ["ledome", "card_ledome.png"],
  ];

  for (const [kind, filename] of cards) {
    await page.evaluate((k) => window.renderCard(k), kind);
    await page.screenshot({ path: path.join(OUT_DIR, filename) });
    console.log("Generated", filename);
  }

  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
