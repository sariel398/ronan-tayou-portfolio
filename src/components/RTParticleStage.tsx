"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { BarChart3, Grid3x3, Network, Orbit, Share2, Sparkles } from "lucide-react";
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
  Icon: React.ComponentType<{ className?: string }>;
}

export const SHAPE_OPTIONS: ShapeOption[] = [
  { id: "rt", labelFr: "Monogramme RT", labelEn: "RT Monogram", Icon: Share2 },
  { id: "cloud", labelFr: "Nuage de points", labelEn: "Point Cloud", Icon: Sparkles },
  { id: "neural", labelFr: "Réseau neuronal", labelEn: "Neural Network", Icon: Network },
  { id: "surface", labelFr: "Surface mathématique", labelEn: "Math Surface", Icon: Grid3x3 },
  { id: "financial", labelFr: "Surface financière", labelEn: "Financial Surface", Icon: BarChart3 },
  { id: "constellation", labelFr: "Constellation", labelEn: "Constellation", Icon: Orbit },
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
      className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6"
    >
      {SHAPE_OPTIONS.map((opt) => {
        const active = shape === opt.id;
        const Icon = opt.Icon;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelect(opt.id)}
            className={`inline-flex h-11 items-center justify-center gap-2 rounded-lg border px-3.5 text-[13.5px] font-medium whitespace-nowrap transition-all ${
              active
                ? "border-[var(--accent-teal)] bg-[var(--accent-teal)] text-white shadow-sm"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0 opacity-85" />
            <span>{lang === "fr" ? opt.labelFr : opt.labelEn}</span>
          </button>
        );
      })}
    </div>
  );
}

const PARTICLE_VERT = `
  uniform float uDpr;
  uniform float uBaseSize;
  uniform float uTime;
  attribute float aSize;
  attribute float aSeed;
  varying vec3 vColor;
  varying float vDepth;

  void main() {
    vColor = color;
    vec3 p = position;
    p.y += sin(uTime * 1.15 + aSeed * 6.2831) * 0.018;
    p.z += cos(uTime * 0.9 + aSeed * 6.2831) * 0.016;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float dist = max(1.5, -mv.z);
    gl_PointSize = clamp(uBaseSize * aSize * uDpr * (6.4 / dist), 1.8, 12.0);
    vDepth = clamp((p.z + 1.4) / 2.8, 0.25, 1.0);
  }
`;

const PARTICLE_FRAG = `
  varying vec3 vColor;
  varying float vDepth;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float core = smoothstep(0.5, 0.16, d);
    gl_FragColor = vec4(vColor, core * (0.72 + 0.28 * vDepth));
  }
`;

function sampleSerifRTPoints(
  count: number,
  fontFamily: string
): { positions: Float32Array; sizes: Float32Array; shades: Float32Array } {
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const shades = new Float32Array(count);
  if (typeof document === "undefined") return { positions, sizes, shades };

  const canvas = document.createElement("canvas");
  canvas.width = 760;
  canvas.height = 460;
  const ctx = canvas.getContext("2d");
  if (!ctx) return { positions, sizes, shades };

  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";

  ctx.font = `700 355px ${fontFamily}`;
  ctx.fillText("R", 268, 224);
  ctx.font = `700 340px ${fontFamily}`;
  ctx.fillText("T", 516, 266);

  const img = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const interior: Array<[number, number]> = [];
  const edge: Array<[number, number]> = [];

  for (let y = 2; y < canvas.height - 2; y += 2) {
    for (let x = 2; x < canvas.width - 2; x += 2) {
      const a = img[(y * canvas.width + x) * 4];
      if (a > 110) {
        const up = img[((y - 2) * canvas.width + x) * 4];
        const dn = img[((y + 2) * canvas.width + x) * 4];
        const lf = img[(y * canvas.width + (x - 2)) * 4];
        const rt = img[(y * canvas.width + (x + 2)) * 4];
        if (up < 90 || dn < 90 || lf < 90 || rt < 90) edge.push([x, y]);
        else interior.push([x, y]);
      }
    }
  }
  const allHits = interior.length > 0 ? interior : edge;
  if (allHits.length === 0) return { positions, sizes, shades };

  const ribbonCount = Math.floor(count * 0.18);
  const edgeCount = Math.floor(count * 0.10);
  const bodyCount = count - ribbonCount - edgeCount;

  const toWorld = (px: number, py: number) => [
    (px / canvas.width - 0.5) * 7.6,
    (0.5 - py / canvas.height) * 4.6,
  ];

  for (let i = 0; i < bodyCount; i++) {
    const pick = allHits[(i * 7919 + (i % 13) * 31) % allHits.length];
    const [wx, wy] = toWorld(pick[0], pick[1]);
    const h1 = Math.sin(i * 12.9898) * 43758.5453;
    const h2 = Math.sin(i * 78.233) * 12543.113;
    const r1 = h1 - Math.floor(h1);
    const r2 = h2 - Math.floor(h2);
    const jx = (r1 - 0.5) * 0.055;
    const jy = (r2 - 0.5) * 0.055;
    const wz = Math.sin((wx + 3.5) * 0.65) * 0.28 + (r1 - 0.5) * 0.34;
    positions[i * 3] = wx + jx;
    positions[i * 3 + 1] = wy + jy;
    positions[i * 3 + 2] = wz;
    sizes[i] = 0.72 + r2 * 1.15;
    const band = Math.sin(wx * 1.15 - wy * 0.65) * 0.5 + 0.5;
    shades[i] = Math.min(1, Math.max(0, band * 0.85 + r1 * 0.22));
  }

  const edgePool = edge.length > 0 ? edge : allHits;
  for (let i = 0; i < edgeCount; i++) {
    const idx = bodyCount + i;
    const pick = edgePool[(i * 4999) % edgePool.length];
    const [wx, wy] = toWorld(pick[0], pick[1]);
    const ang = i * 2.39996;
    const dist = 0.04 + ((i * 19) % 100) / 100 * 0.28;
    positions[idx * 3] = wx + Math.cos(ang) * dist;
    positions[idx * 3 + 1] = wy + Math.sin(ang) * dist;
    positions[idx * 3 + 2] = Math.sin(ang) * 0.42;
    sizes[idx] = 0.45 + ((i * 7) % 10) * 0.06;
    shades[idx] = 0.55 + ((i * 13) % 100) / 250;
  }

  for (let j = 0; j < ribbonCount; j++) {
    const idx = bodyCount + edgeCount + j;
    const t = j / Math.max(1, ribbonCount - 1);
    const strand = j % 3;
    const u = (t - 0.5) * 2.0;
    let rx = u * 4.55;
    let ry = 0;
    let rz = 0;
    if (strand === 0) {
      ry = Math.sin(u * 2.4 + 0.6) * 1.05 + (t - 0.5) * -0.55 + Math.sin(j * 0.9) * 0.14;
      rz = Math.cos(u * 2.4) * 0.72;
    } else if (strand === 1) {
      ry = Math.sin(u * 2.1 - 0.7) * 0.95 + (t - 0.5) * 0.65 + Math.cos(j * 0.7) * 0.14;
      rz = -Math.cos(u * 2.1) * 0.68;
    } else {
      rx = u * 4.8;
      ry = -1.45 + Math.sin(u * 3.1) * 0.48 + ((j % 9) - 4) * 0.045;
      rz = Math.sin(u * 2.0) * 0.5;
    }
    positions[idx * 3] = rx;
    positions[idx * 3 + 1] = ry;
    positions[idx * 3 + 2] = rz;
    sizes[idx] = 0.42 + ((j * 11) % 10) * 0.065;
    shades[idx] = 0.35 + t * 0.65;
  }

  return { positions, sizes, shades };
}

function buildShapeTargets(count: number, shape: StageShape): Float32Array {
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const t = i / count;
    const phi = Math.acos(1 - 2 * t);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    let x = 0;
    let y = 0;
    let z = 0;

    if (shape === "cloud") {
      const r = 2.15 + Math.sin(i * 0.37) * 0.95;
      x = r * Math.sin(phi) * Math.cos(theta) * 1.45;
      y = r * Math.cos(phi) * 0.95;
      z = r * Math.sin(phi) * Math.sin(theta);
    } else if (shape === "neural") {
      const layer = i % 5;
      const lx = (layer - 2) * 1.55;
      const angle = (i * 0.47) % (Math.PI * 2);
      const rad = 0.6 + ((i * 13) % 12) * 0.125;
      x = lx + Math.sin(i) * 0.1;
      y = Math.cos(angle) * rad;
      z = Math.sin(angle) * rad;
    } else if (shape === "surface") {
      const cols = Math.round(Math.sqrt(count * 1.5));
      const rows = Math.ceil(count / cols);
      const gx = ((i % cols) / (cols - 1) - 0.5) * 7.2;
      const gz = (Math.floor(i / cols) / Math.max(1, rows - 1) - 0.5) * 4.4;
      x = gx;
      z = gz;
      y = Math.sin(gx * 0.95) * Math.cos(gz * 1.1) * 1.25;
    } else if (shape === "financial") {
      const cols = Math.round(Math.sqrt(count * 1.5));
      const rows = Math.ceil(count / cols);
      const gx = ((i % cols) / (cols - 1) - 0.5) * 7.4;
      const gz = (Math.floor(i / cols) / Math.max(1, rows - 1) - 0.5) * 4.2;
      x = gx;
      z = gz;
      y = Math.exp(-0.18 * (gx * gx + gz * gz)) * 2.0 - 0.6 + Math.sin(gx * 1.5) * 0.25;
    } else {
      const cluster = i % 7;
      const cx = Math.cos(cluster * 0.9) * 2.8;
      const cy = Math.sin(cluster * 1.3) * 1.35;
      const cz = Math.sin(cluster * 0.7) * 1.4;
      x = cx + Math.sin(i * 1.7) * 0.72;
      y = cy + Math.cos(i * 1.3) * 0.62;
      z = cz + Math.sin(i * 2.1) * 0.72;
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

    let disposed = false;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = host.clientWidth || 720;
    const height = host.clientHeight || 420;
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    host.innerHTML = "";
    host.appendChild(renderer.domElement);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 0.0, 7.15);

    const isMobile = window.innerWidth < 768;
    const count = isMobile ? 3200 : 8800;

    const resolvedEditorial =
      getComputedStyle(document.documentElement).getPropertyValue("--font-editorial").trim() ||
      "'Playfair Display', Georgia, serif";

    const initialRT = sampleSerifRTPoints(count, resolvedEditorial);

    const targetCache: Record<StageShape, Float32Array> = {
      rt: initialRT.positions,
      cloud: buildShapeTargets(count, "cloud"),
      neural: buildShapeTargets(count, "neural"),
      surface: buildShapeTargets(count, "surface"),
      financial: buildShapeTargets(count, "financial"),
      constellation: buildShapeTargets(count, "constellation"),
    };

    const currentPos = new Float32Array(targetCache.rt);
    const sizes = new Float32Array(initialRT.sizes);
    const shades = new Float32Array(initialRT.shades);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) seeds[i] = ((i * 2654435761) >>> 0) / 4294967295;
    const colors = new Float32Array(count * 3);

    const paintColors = (isDark: boolean) => {
      const c1 = new THREE.Color(isDark ? "#F8FAFC" : "#080F2D");
      const c2 = new THREE.Color(isDark ? "#818CF8" : "#171D76");
      const c3 = new THREE.Color(isDark ? "#38BDF8" : "#2353C6");
      const c4 = new THREE.Color(isDark ? "#22D3EE" : "#008C96");
      for (let i = 0; i < count; i++) {
        const t = shades[i];
        const c =
          t < 0.35
            ? c1.clone().lerp(c2, t / 0.35)
            : t < 0.72
            ? c2.clone().lerp(c3, (t - 0.35) / 0.37)
            : c3.clone().lerp(c4, (t - 0.72) / 0.28);
        colors[i * 3] = c.r;
        colors[i * 3 + 1] = c.g;
        colors[i * 3 + 2] = c.b;
      }
    };
    paintColors(themeRef.current === "dark");

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(currentPos, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));

    const uniforms = {
      uDpr: { value: dpr },
      uBaseSize: { value: isMobile ? 3.8 : 4.2 },
      uTime: { value: 0 },
    };
    const ptsMat = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERT,
      fragmentShader: PARTICLE_FRAG,
      uniforms,
      transparent: true,
      depthWrite: false,
      vertexColors: true,
    });
    const pointCloud = new THREE.Points(geo, ptsMat);
    scene.add(pointCloud);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (disposed) return;
        const fresh = sampleSerifRTPoints(count, resolvedEditorial);
        targetCache.rt = fresh.positions;
        if (shapeRef.current === "rt") {
          currentPos.set(fresh.positions);
          (geo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
        }
        sizes.set(fresh.sizes);
        (geo.attributes.aSize as THREE.BufferAttribute).needsUpdate = true;
        shades.set(fresh.shades);
        paintColors(themeRef.current === "dark");
        (geo.attributes.color as THREE.BufferAttribute).needsUpdate = true;
      });
    }

    const meshNodeCount = 72;
    const meshNodes: Array<[number, number, number]> = [];
    for (let i = 0; i < meshNodeCount; i++) {
      const r1 = Math.abs(Math.sin(i * 12.9898 + 1.1) * 43758.5453) % 1;
      const r2 = Math.abs(Math.sin(i * 78.233 + 2.3) * 12543.113) % 1;
      const r3 = Math.abs(Math.sin(i * 39.425 + 0.7) * 28411.73) % 1;
      meshNodes.push([(r1 - 0.44) * 9.8, (r2 - 0.5) * 5.2, -0.55 - r3 * 1.1]);
    }
    const edgeVerts: number[] = [];
    for (let i = 0; i < meshNodes.length; i++) {
      for (let j = i + 1; j < meshNodes.length; j++) {
        const d = Math.hypot(
          meshNodes[i][0] - meshNodes[j][0],
          meshNodes[i][1] - meshNodes[j][1],
          meshNodes[i][2] - meshNodes[j][2]
        );
        if (d < 1.85) {
          edgeVerts.push(...meshNodes[i], ...meshNodes[j]);
        }
      }
    }
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(edgeVerts, 3));
    const lineMat = new THREE.LineBasicMaterial({
      color: themeRef.current === "dark" ? "#60A5FA" : "#64748B",
      transparent: true,
      opacity: themeRef.current === "dark" ? 0.28 : 0.26,
    });
    const lineSegments = new THREE.LineSegments(lineGeo, lineMat);
    scene.add(lineSegments);

    const nodeGeo = new THREE.BufferGeometry();
    nodeGeo.setAttribute("position", new THREE.Float32BufferAttribute(meshNodes.flat(), 3));
    const nodeMat = new THREE.PointsMaterial({
      color: themeRef.current === "dark" ? "#38BDF8" : "#334155",
      size: 0.065,
      transparent: true,
      opacity: 0.45,
    });
    const meshPoints = new THREE.Points(nodeGeo, nodeMat);
    scene.add(meshPoints);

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
      const w = host.clientWidth || 720;
      const h = host.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    let lastTheme = themeRef.current;
    let lastShape: StageShape = shapeRef.current;
    let settling = 0;
    let paused = document.hidden;
    const onVis = () => {
      paused = document.hidden;
    };
    document.addEventListener("visibilitychange", onVis);

    let inView = true;
    const io = new IntersectionObserver((entries) => {
      inView = entries[0]?.isIntersecting ?? true;
    });
    io.observe(host);

    let rafId = 0;
    const clock = new THREE.Clock();
    let time = 0;

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.05);
      if (paused || !inView) return;
      time += dt;
      uniforms.uTime.value = time;

      if (lastTheme !== themeRef.current) {
        lastTheme = themeRef.current;
        const dark = lastTheme === "dark";
        paintColors(dark);
        (geo.attributes.color as THREE.BufferAttribute).needsUpdate = true;
        lineMat.color.set(dark ? "#60A5FA" : "#64748B");
        nodeMat.color.set(dark ? "#38BDF8" : "#334155");
      }

      if (lastShape !== shapeRef.current) {
        lastShape = shapeRef.current;
        settling = 90;
      }

      if (settling > 0) {
        settling -= 1;
        const target = targetCache[shapeRef.current];
        const k = 1 - Math.exp(-dt * 5.2);
        for (let i = 0; i < count * 3; i++) {
          currentPos[i] += (target[i] - currentPos[i]) * k;
        }
        (geo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      }

      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;

      pointCloud.rotation.y = pointer.x * 0.24 + Math.sin(time * 0.4) * 0.055;
      pointCloud.rotation.x = -pointer.y * 0.12;
      lineSegments.rotation.y = pointCloud.rotation.y * 0.5;
      lineSegments.rotation.x = pointCloud.rotation.x * 0.5;
      meshPoints.rotation.copy(lineSegments.rotation);

      renderer.render(scene, camera);
    };
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      io.disconnect();
      host.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
      geo.dispose();
      ptsMat.dispose();
      lineGeo.dispose();
      lineMat.dispose();
      nodeGeo.dispose();
      nodeMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div className="relative w-full">
      <div
        ref={mountRef}
        aria-label={shapeLabel}
        className="relative h-[280px] w-full sm:h-[330px] lg:h-[375px]"
      >
        {fallback && (
          <div className="flex h-full items-center justify-center">
            <span className="font-editorial text-[10rem] font-bold tracking-tight text-[var(--accent-indigo)]">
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
