"use client";

import React, { useEffect, useRef } from "react";

interface ParticleWaveProps {
  theme: "light" | "dark";
  className?: string;
  strands?: number;
  network?: boolean;
  centerY?: number;
  amplitude?: number;
  fadeStart?: number;
  intensity?: number;
}

interface NetNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

const LIGHT = { a: [23, 29, 118], b: [35, 83, 198], c: [0, 140, 150], line: "rgba(100,116,139," };
const DARK = { a: [129, 140, 248], b: [96, 165, 250], c: [34, 211, 238], line: "rgba(148,163,184," };

function mix(a: number[], b: number[], t: number) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

export function ParticleWave({
  theme,
  className = "",
  strands = 16,
  network = true,
  centerY = 0.5,
  amplitude = 0.22,
  fadeStart = 0.0,
  intensity = 1,
}: ParticleWaveProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const themeRef = useRef(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let nodes: NetNode[] = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      nodes = [];
      const count = Math.round(Math.min(46, Math.max(14, (w * h) / 9000)));
      for (let i = 0; i < count; i++) {
        const r1 = Math.abs(Math.sin(i * 12.9898 + 4.1) * 43758.5453) % 1;
        const r2 = Math.abs(Math.sin(i * 78.233 + 1.7) * 12543.113) % 1;
        nodes.push({
          x: w * (0.55 + r1 * 0.45),
          y: h * (0.04 + r2 * 0.92),
          vx: (r2 - 0.5) * 0.08,
          vy: (r1 - 0.5) * 0.08,
        });
      }
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let visible = true;
    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
    });
    io.observe(canvas);

    let raf = 0;
    let last = 0;
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (!visible || document.hidden) return;
      if (now - last < 33) return;
      last = now;
      const t = reduced ? 0 : now * 0.00035;
      const pal = themeRef.current === "dark" ? DARK : LIGHT;
      ctx.clearRect(0, 0, w, h);

      if (network) {
        for (const n of nodes) {
          if (!reduced) {
            n.x += n.vx;
            n.y += n.vy;
            if (n.x < w * 0.5 || n.x > w) n.vx *= -1;
            if (n.y < 0 || n.y > h) n.vy *= -1;
          }
        }
        const maxD = Math.min(220, Math.max(110, w * 0.14));
        ctx.lineWidth = 0.8;
        for (let i = 0; i < nodes.length; i++) {
          for (let j = i + 1; j < nodes.length; j++) {
            const dx = nodes[i].x - nodes[j].x;
            const dy = nodes[i].y - nodes[j].y;
            const d = Math.hypot(dx, dy);
            if (d < maxD) {
              ctx.strokeStyle = `${pal.line}${(0.34 * (1 - d / maxD) * intensity).toFixed(3)})`;
              ctx.beginPath();
              ctx.moveTo(nodes[i].x, nodes[i].y);
              ctx.lineTo(nodes[j].x, nodes[j].y);
              ctx.stroke();
            }
          }
        }
        ctx.fillStyle = `${pal.line}${(0.55 * intensity).toFixed(3)})`;
        for (const n of nodes) {
          ctx.beginPath();
          ctx.arc(n.x, n.y, 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      const step = Math.max(5, w / 210);
      const cy = h * centerY;
      const amp = h * amplitude;
      for (let s = 0; s < strands; s++) {
        const sv = strands > 1 ? (s / (strands - 1)) * 2 - 1 : 0;
        for (let x = 0; x <= w; x += step) {
          const u = x / w;
          const env =
            Math.min(1, Math.max(0, (u - fadeStart) / 0.25)) *
            (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, u * 1.05)));
          if (env <= 0.02) continue;
          const y =
            cy +
            Math.sin(u * 5.2 + t * 2.0) * amp * 0.75 +
            sv * amp * 0.55 * Math.cos(u * 3.4 - t * 1.4) +
            Math.sin(u * 13 + s * 0.6 + t * 3) * 2.2;
          const twist = Math.abs(Math.cos(u * 3.4 - t * 1.4));
          const col = u < 0.5 ? mix(pal.a, pal.b, u / 0.5) : mix(pal.b, pal.c, (u - 0.5) / 0.5);
          const alpha = (0.18 + 0.62 * twist) * env * intensity * (0.55 + 0.45 * (1 - Math.abs(sv)));
          const r = 0.6 + 1.5 * twist * env;
          ctx.fillStyle = `rgba(${col[0] | 0},${col[1] | 0},${col[2] | 0},${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [strands, network, centerY, amplitude, fadeStart, intensity]);

  return <canvas ref={canvasRef} aria-hidden="true" className={`pointer-events-none block ${className}`} />;
}
