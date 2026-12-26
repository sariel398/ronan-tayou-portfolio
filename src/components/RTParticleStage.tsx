"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

export type StageShape =
  | "rt"
  | "cloud"
  | "neural"
  | "surface"
  | "financial"
  | "constellation";

interface RTParticleStageProps {
  theme: "dark" | "light";
  lang: "fr" | "en";
  shape?: StageShape;
  onShapeChange?: (shape: StageShape) => void;
  hideBar?: boolean;
}

interface ShapeOption {
  id: StageShape;
  labelFr: string;
  labelEn: string;
  icon: string;
}

export const SHAPE_OPTIONS: ShapeOption[] = [
  { id: "rt", labelFr: "Monogramme RT", labelEn: "RT Monogram", icon: "◈" },
  { id: "cloud", labelFr: "Nuage de points", labelEn: "Point Cloud", icon: "⠿" },
  { id: "neural", labelFr: "Réseau neuronal", labelEn: "Neural Network", icon: "☍" },
  { id: "surface", labelFr: "Surface mathématique", labelEn: "Math Surface", icon: "◫" },
  { id: "financial", labelFr: "Surface financière", labelEn: "Financial Surface", icon: "▁▃▆" },
  { id: "constellation", labelFr: "Constellation", labelEn: "Constellation", icon: "✦" },
];

export function RTParticleMorphBar({
  shape,
  onSelect,
  lang,
}: {
  shape: StageShape;
  onSelect: (s: StageShape) => void;
  lang: "fr" | "en";
}) {
  return (
    <div
      role="tablist"
      aria-label={lang === "fr" ? "Formes du champ de particules" : "Particle field shapes"}
      className="flex flex-wrap items-center justify-between gap-2.5 lg:flex-nowrap"
    >
      {SHAPE_OPTIONS.map((opt) => {
        const active = shape === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelect(opt.id)}
            className={`inline-flex flex-1 items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium whitespace-nowrap transition-all ${
              active
                ? "border-[var(--accent-teal)] bg-[var(--accent-teal)] text-white shadow-sm"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
            }`}
          >
            <span aria-hidden="true" className="text-[11px] opacity-85">
              {opt.icon}
            </span>
            <span>{lang === "fr" ? opt.labelFr : opt.labelEn}</span>
          </button>
        );
      })}
    </div>
  );
}

function sampleSerifRTPoints(count: number): Float32Array {
  const out = new Float32Array(count * 3);
  if (typeof document === "undefined") return out;

  const canvas = document.createElement("canvas");
  canvas.width = 520;
  canvas.height = 300;
  const ctx = canvas.getContext("2d");
  if (!ctx) return out;

  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#fff";
  ctx.font = "700 235px 'Playfair Display', Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("RT", canvas.width / 2, canvas.height / 2 + 12);

  const img = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const hits: Array<[number, number]> = [];
  for (let y = 0; y < canvas.height; y += 2) {
    for (let x = 0; x < canvas.width; x += 2) {
      const idx = (y * canvas.width + x) * 4;
      if (img[idx] > 110) {
        hits.push([x, y]);
      }
    }
  }

  if (hits.length === 0) return out;

  // Reserve 16% of particles for two sweeping orbital particle ribbons across RT
  const ribbonCount = Math.floor(count * 0.16);
  const letterCount = count - ribbonCount;

  for (let i = 0; i < letterCount; i++) {
    const pick = hits[(i * 7919) % hits.length];
    const jitterX = ((i % 7) - 3) * 0.012;
    const jitterY = (((i * 3) % 7) - 3) * 0.012;
    const nx = (pick[0] / canvas.width - 0.5) * 6.9 + jitterX;
    const ny = (0.5 - pick[1] / canvas.height) * 4.05 + jitterY;
    const nz = Math.sin(nx * 0.7 + ny * 0.5) * 0.36 + ((i % 11) - 5) * 0.025;
    out[i * 3] = nx;
    out[i * 3 + 1] = ny;
    out[i * 3 + 2] = nz;
  }

  for (let j = 0; j < ribbonCount; j++) {
    const idx = letterCount + j;
    const t = j / Math.max(1, ribbonCount - 1);
    const angle = (t - 0.5) * 3.15;
    const band = j % 2 === 0 ? 1 : -1;
    const rx = angle * 1.32;
    const ry = Math.sin(angle * 0.95) * 0.85 * band + Math.cos(j * 0.7) * 0.11;
    const rz = Math.cos(angle * 1.1) * 0.65 * band + ((j % 5) - 2) * 0.04;
    out[idx * 3] = rx;
    out[idx * 3 + 1] = ry;
    out[idx * 3 + 2] = rz;
  }

  return out;
}

function buildShapeTargets(count: number, shape: StageShape): Float32Array {
  if (shape === "rt") return sampleSerifRTPoints(count);
  const out = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const t = i / count;
    const phi = Math.acos(1 - 2 * t);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    let x = 0;
    let y = 0;
    let z = 0;

    if (shape === "cloud") {
      const r = 1.95 + Math.sin(i * 0.37) * 0.85;
      x = r * Math.sin(phi) * Math.cos(theta) * 1.35;
      y = r * Math.cos(phi) * 0.92;
      z = r * Math.sin(phi) * Math.sin(theta);
    } else if (shape === "neural") {
      const layer = i % 5;
      const lx = (layer - 2) * 1.35;
      const angle = (i * 0.47) % (Math.PI * 2);
      const rad = 0.55 + ((i * 13) % 10) * 0.12;
      x = lx + Math.sin(i) * 0.08;
      y = Math.cos(angle) * rad;
      z = Math.sin(angle) * rad;
    } else if (shape === "surface") {
      const gx = ((i % 66) / 65 - 0.5) * 6.0;
      const gz = (Math.floor(i / 66) / Math.ceil(count / 66) - 0.5) * 4.0;
      x = gx;
      z = gz;
      y = Math.sin(gx * 1.1) * Math.cos(gz * 1.2) * 1.1;
    } else if (shape === "financial") {
      const gx = ((i % 70) / 69 - 0.5) * 6.2;
      const gz = (Math.floor(i / 70) / Math.ceil(count / 70) - 0.5) * 3.8;
      x = gx;
      z = gz;
      y = Math.exp(-0.22 * (gx * gx + gz * gz)) * 1.85 - 0.55 + Math.sin(gx * 1.8) * 0.22;
    } else {
      const cluster = i % 7;
      const cx = Math.cos(cluster * 0.9) * 2.4;
      const cy = Math.sin(cluster * 1.3) * 1.2;
      const cz = Math.sin(cluster * 0.7) * 1.3;
      x = cx + Math.sin(i * 1.7) * 0.65;
      y = cy + Math.cos(i * 1.3) * 0.55;
      z = cz + Math.sin(i * 2.1) * 0.65;
    }

    out[i * 3] = x;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = z;
  }
  return out;
}

export function RTParticleStage({
  theme,
  lang,
  shape: controlledShape,
  onShapeChange,
  hideBar = false,
}: RTParticleStageProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [internalShape, setInternalShape] = useState<StageShape>("rt");
  const shape = controlledShape ?? internalShape;
  const setShape = (next: StageShape) => {
    setInternalShape(next);
    onShapeChange?.(next);
  };

  const shapeRef = useRef<StageShape>(shape);
  const themeRef = useRef(theme);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    shapeRef.current = shape;
  }, [shape]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  const shapeLabel = useMemo(() => {
    const found = SHAPE_OPTIONS.find((s) => s.id === shape);
    return found ? (lang === "fr" ? found.labelFr : found.labelEn) : "";
  }, [shape, lang]);

  useEffect(() => {
    const host = mountRef.current;
    if (!host) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      requestAnimationFrame(() => setFallback(true));
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      requestAnimationFrame(() => setFallback(true));
      return;
    }

    const width = host.clientWidth || 600;
    const height = host.clientHeight || 360;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    host.innerHTML = "";
    host.appendChild(renderer.domElement);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0.05, 6.8);

    const isMobile = window.innerWidth < 768;
    const count = isMobile ? 1800 : 4500;

    const targetCache: Record<StageShape, Float32Array> = {
      rt: buildShapeTargets(count, "rt"),
      cloud: buildShapeTargets(count, "cloud"),
      neural: buildShapeTargets(count, "neural"),
      surface: buildShapeTargets(count, "surface"),
      financial: buildShapeTargets(count, "financial"),
      constellation: buildShapeTargets(count, "constellation"),
    };

    const currentPos = new Float32Array(targetCache.rt);
    const colors = new Float32Array(count * 3);

    const paintColors = (isDark: boolean) => {
      const c1 = new THREE.Color(isDark ? "#E2E8F0" : "#080F2D");
      const c2 = new THREE.Color(isDark ? "#60A5FA" : "#171D76");
      const c3 = new THREE.Color(isDark ? "#38BDF8" : "#2353C6");
      const c4 = new THREE.Color(isDark ? "#22D3EE" : "#008C96");
      for (let i = 0; i < count; i++) {
        const mixT = (i % 101) / 100;
        const c =
          mixT < 0.35
            ? c1.clone().lerp(c2, mixT / 0.35)
            : mixT < 0.7
            ? c2.clone().lerp(c3, (mixT - 0.35) / 0.35)
            : c3.clone().lerp(c4, (mixT - 0.7) / 0.3);
        colors[i * 3] = c.r;
        colors[i * 3 + 1] = c.g;
        colors[i * 3 + 2] = c.b;
      }
    };
    paintColors(themeRef.current === "dark");

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(currentPos, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const ptsMat = new THREE.PointsMaterial({
      size: isMobile ? 0.05 : 0.044,
      vertexColors: true,
      transparent: true,
      opacity: 0.94,
      depthWrite: false,
    });
    const pointCloud = new THREE.Points(geo, ptsMat);
    scene.add(pointCloud);

    const linkPairs = 260;
    const linePos = new Float32Array(linkPairs * 6);
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.BufferAttribute(linePos, 3));
    const lineMat = new THREE.LineBasicMaterial({
      color: themeRef.current === "dark" ? "#60A5FA" : "#394663",
      transparent: true,
      opacity: themeRef.current === "dark" ? 0.22 : 0.14,
    });
    const lineSegments = new THREE.LineSegments(lineGeo, lineMat);
    scene.add(lineSegments);

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointerMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointer.tx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.ty = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    host.addEventListener("pointermove", onPointerMove, { passive: true });

    const onResize = () => {
      if (!host) return;
      const w = host.clientWidth || 600;
      const h = host.clientHeight || 360;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    let lastTheme = themeRef.current;
    let paused = document.hidden;
    const onVis = () => {
      paused = document.hidden;
    };
    document.addEventListener("visibilitychange", onVis);

    let rafId = 0;
    const clock = new THREE.Clock();
    let time = 0;

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.05);
      if (paused) return;
      time += dt;

      if (lastTheme !== themeRef.current) {
        lastTheme = themeRef.current;
        paintColors(lastTheme === "dark");
        geo.attributes.color.needsUpdate = true;
        lineMat.color.set(lastTheme === "dark" ? "#60A5FA" : "#394663");
        lineMat.opacity = lastTheme === "dark" ? 0.22 : 0.14;
      }

      const target = targetCache[shapeRef.current];
      const posAttr = geo.attributes.position as THREE.BufferAttribute;
      const k = 1 - Math.exp(-dt * 4.2);

      for (let i = 0; i < count; i++) {
        const ix = i * 3;
        const breathe = Math.sin(time * 1.1 + i * 0.02) * 0.022;
        currentPos[ix] += (target[ix] - currentPos[ix]) * k;
        currentPos[ix + 1] += (target[ix + 1] + breathe - currentPos[ix + 1]) * k;
        currentPos[ix + 2] += (target[ix + 2] - currentPos[ix + 2]) * k;
      }
      posAttr.needsUpdate = true;

      for (let l = 0; l < linkPairs; l++) {
        const a = ((l * 17) % count) * 3;
        const b = ((l * 17 + 23) % count) * 3;
        const base = l * 6;
        linePos[base] = currentPos[a];
        linePos[base + 1] = currentPos[a + 1];
        linePos[base + 2] = currentPos[a + 2];
        linePos[base + 3] = currentPos[b];
        linePos[base + 4] = currentPos[b + 1];
        linePos[base + 5] = currentPos[b + 2];
      }
      lineGeo.attributes.position.needsUpdate = true;

      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;

      pointCloud.rotation.y = pointer.x * 0.22 + Math.sin(time * 0.35) * 0.06;
      pointCloud.rotation.x = -pointer.y * 0.12;
      lineSegments.rotation.copy(pointCloud.rotation);

      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(rafId);
      host.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
      geo.dispose();
      ptsMat.dispose();
      lineGeo.dispose();
      lineMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div className="relative w-full">
      <div
        ref={mountRef}
        aria-label={shapeLabel}
        className="relative h-[270px] w-full sm:h-[320px] lg:h-[360px]"
      >
        {fallback && (
          <div className="flex h-full items-center justify-center">
            <span className="font-editorial text-[9rem] font-bold tracking-tight text-[var(--accent-indigo)]">
              RT
            </span>
          </div>
        )}
      </div>

      {!hideBar && (
        <div className="mt-2">
          <RTParticleMorphBar shape={shape} onSelect={setShape} lang={lang} />
        </div>
      )}
    </div>
  );
}
