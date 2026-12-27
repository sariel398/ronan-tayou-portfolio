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
  motionEnabled?: boolean;
  active?: boolean;
}

interface ShapeOption {
  id: StageShape;
  labelFr: string;
  labelEn: string;
}

export const SHAPE_OPTIONS: ShapeOption[] = [
  { id: "rt", labelFr: "Monogramme RT", labelEn: "RT Monogram" },
  { id: "cloud", labelFr: "Nuage de points", labelEn: "Point Cloud" },
  { id: "neural", labelFr: "Réseau neuronal", labelEn: "Neural Network" },
  { id: "surface", labelFr: "Surface mathématique", labelEn: "Math Surface" },
  { id: "financial", labelFr: "Surface financière", labelEn: "Financial Surface" },
  { id: "constellation", labelFr: "Constellation", labelEn: "Constellation" },
];

function ShapeIcon({ id, active }: { id: StageShape; active: boolean }) {
  const stroke = active ? "currentColor" : "var(--shape-ink)";
  const accent = active ? "currentColor" : "var(--shape-accent)";
  switch (id) {
    case "rt":
      return (
        <svg className="portfolio-shape-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 5L5.5 18M12 5L18.5 18" stroke={stroke} strokeWidth="1.5" />
          <circle cx="12" cy="5" r="2.2" fill={stroke} />
          <circle cx="5.5" cy="18" r="2.2" fill={stroke} />
          <circle cx="18.5" cy="18" r="2.2" fill={stroke} />
        </svg>
      );
    case "cloud":
      return (
        <svg className="portfolio-shape-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="7" cy="9" r="1.6" fill={stroke} />
          <circle cx="12" cy="6.5" r="1.3" fill={accent} />
          <circle cx="16.5" cy="9.5" r="1.8" fill={stroke} />
          <circle cx="10.5" cy="12.5" r="2" fill={stroke} />
          <circle cx="15" cy="14.5" r="1.4" fill={accent} />
          <circle cx="7.5" cy="16.5" r="1.4" fill={stroke} />
          <circle cx="12.5" cy="18" r="1.2" fill={stroke} />
          <circle cx="18.5" cy="13.5" r="1.1" fill={accent} />
        </svg>
      );
    case "neural":
      return (
        <svg className="portfolio-shape-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M3 19L10 11L19 4M10 11L21 18" stroke={stroke} strokeWidth="1.35" />
          <circle cx="3" cy="19" r="2" fill={stroke} />
          <circle cx="10" cy="11" r="1.7" fill={accent} />
          <circle cx="12" cy="17" r="1.7" fill={stroke} />
          <circle cx="19" cy="4" r="1.7" fill={stroke} />
          <circle cx="21" cy="18" r="1.7" fill={accent} />
        </svg>
      );
    case "surface":
      return (
        <svg className="portfolio-shape-icon portfolio-shape-icon-surface" viewBox="0 0 42 27" fill="none" aria-hidden="true">
          <path
            d="M1 22Q12 11 21 3Q30 9 41 22Q29 23 21 27Q10 22 1 22ZM7 23Q14 13 25 6M13 24Q19 15 29 9M18 26Q24 18 34 15M35 23Q28 13 17 6M29 24Q23 15 13 9M24 26Q18 18 7 15M7 16Q21 14 35 16M12 11Q21 10 30 11"
            stroke={stroke}
            strokeWidth="1.05"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "financial":
      return (
        <svg className="portfolio-shape-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M3 22v-6m4 4v-8m4 6V9m4 7V5m4 9V2" stroke={accent} strokeWidth="1" strokeLinecap="round" />
          <path d="M3 21v-3m4 1v-5m4 2v-5m4 4V8m4 3V4" stroke={accent} strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      );
    case "constellation":
      return (
        <svg className="portfolio-shape-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M3 20L11 11L14 19M11 11L21 6" stroke={stroke} strokeWidth="1.4" />
          <circle cx="3" cy="20" r="1.7" fill={stroke} />
          <circle cx="11" cy="11" r="2" fill={accent} />
          <circle cx="14" cy="19" r="1.6" fill={stroke} />
          <circle cx="21" cy="6" r="1.9" fill={stroke} />
        </svg>
      );
  }
}

export function RTParticleMorphBar({
  shape,
  onSelect,
  lang,
  panelId,
}: {
  shape: StageShape;
  onSelect: (s: StageShape) => void;
  lang: "fr" | "en";
  panelId?: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={lang === "fr" ? "Formes du champ de particules" : "Particle field shapes"}
      className="portfolio-shape-grid"
    >
      {SHAPE_OPTIONS.map((opt, index) => {
        const active = shape === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={active}
            aria-controls={panelId}
            id={panelId ? panelId + "-" + opt.id : undefined}
            tabIndex={active ? 0 : -1}
            onKeyDown={(event) => {
              const last = SHAPE_OPTIONS.length - 1;
              const nextIndex = {
                ArrowRight: index === last ? 0 : index + 1,
                ArrowLeft: index === 0 ? last : index - 1,
                Home: 0,
                End: last,
              }[event.key];
              if (nextIndex === undefined) return;
              event.preventDefault();
              onSelect(SHAPE_OPTIONS[nextIndex].id);
              event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[nextIndex]?.focus();
            }}
            onClick={() => onSelect(opt.id)}
            className="portfolio-shape-button"
          >
            <ShapeIcon id={opt.id} active={active} />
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
  uniform float uMorphMix; // 1.0 in RT mode, 0.0 in other shapes
  uniform vec2 uPointer;
  uniform float uHoverActive;
  uniform vec2 uViewport;
  uniform float uMode;

  attribute float aSize;
  attribute float aPhase;
  attribute float aKind; // 0 = letter body, 1 = edge halo, 2 = orbital ribbon
  attribute vec3 aTangent;

  varying vec3 vColor;
  varying float vDepth;
  varying float vKind;

  vec3 evalRibbon(float u, float strand) {
    float x = (u - 0.5) * 9.2;
    float y = 0.0;
    float z = 0.0;
    if (strand < 0.5) {
      // Upper-left sweeping crest across R & T
      y = sin(u * 4.4 + 0.5) * 1.15 - (u - 0.5) * 0.7;
      z = cos(u * 4.8) * 0.92;
    } else if (strand < 1.5) {
      // Lower-left to upper-right orbital trajectory passing in front & behind
      y = sin(u * 3.8 - 0.9) * 1.05 + (u - 0.5) * 0.85;
      z = -cos(u * 4.2) * 0.88;
    } else {
      // Sweeping lower horizon ribbon
      y = -1.55 + sin(u * 5.2) * 0.45;
      z = sin(u * 3.6) * 0.65;
    }
    return vec3(x, y, z);
  }

  void main() {
    vColor = color;
    vKind = aKind;
    vec3 p = position;

    if (aKind > 1.5 && uMorphMix > 0.5) {
      // Continuous parametric circulation along the 3 orbital ribbons
      float strand = floor(aSize * 3.0);
      float u = fract(aPhase + uTime * (0.085 + strand * 0.018));
      p = evalRibbon(u, strand) + aTangent * 0.08;
    } else if (aKind > 0.5 && uMorphMix > 0.5) {
      // Edge halo particles gently detach and rejoin along smooth elliptical loops
      float ang = aPhase * 6.2831 + uTime * 1.35;
      p += aTangent * (sin(ang) * 0.14) + vec3(cos(ang), sin(ang), cos(ang * 0.7)) * 0.055;
    } else {
      // Autonomous flow inside the R and T strokes + active circulation in other modes
      float flow = sin(aPhase * 6.2831 + uTime * 1.65);
      p += aTangent * (flow * 0.085);
      p.z += cos(aPhase * 6.2831 + uTime * 1.1) * 0.045;
    }

    if (uMode == 1.0) {
      float angle = uTime * 0.13;
      p.xz = mat2(cos(angle), sin(angle), -sin(angle), cos(angle)) * p.xz;
      p.xyz *= 1.0 + 0.045 * sin(uTime * 0.85 + p.z * 1.4);
    } else if (uMode == 2.0) {
      float signal = pow(max(0.0, sin(p.x * 2.2 - uTime * 3.0)), 8.0);
      vColor = mix(vColor, vec3(0.1, 0.82, 0.98), signal * 0.82);
    } else if (uMode == 3.0) {
      p.y += 0.32 * sin(p.x * 1.15 + p.z * 0.5 - uTime * 1.4);
    } else if (uMode == 4.0) {
      p.y += 0.23 * cos(p.x * 0.9 - uTime * 1.0) * exp(-0.2 * p.z * p.z);
    } else if (uMode == 5.0) {
      p.x += 0.19 * cos(uTime * 0.9 + aPhase * 6.283);
      p.y += 0.19 * sin(uTime * 0.9 + aPhase * 6.283);
    }

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vec4 projected = projectionMatrix * mv;
    vec2 delta = (projected.xy / projected.w - uPointer) * uViewport * 0.5;
    float distancePx = length(delta);
    float push = pow(max(0.0, 1.0 - distancePx / 66.0), 2.0) * 44.0 * uHoverActive;
    projected.xy += delta / max(1.0, distancePx) * push * 2.0 / uViewport * projected.w;
    gl_Position = projected;
    float dist = max(1.5, -mv.z);
    gl_PointSize = clamp(uBaseSize * aSize * uDpr * (6.6 / dist), 1.6, 10.5);
    vDepth = clamp((p.z + 1.4) / 2.8, 0.25, 1.0);
  }
`;

const PARTICLE_FRAG = `
  varying vec3 vColor;
  varying float vDepth;
  varying float vKind;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float core = smoothstep(0.5, 0.18, d);
    float alpha = core * (0.76 + 0.24 * vDepth);
    gl_FragColor = vec4(vColor, alpha);
  }
`;

function sampleVectorRTPoints(count: number): {
  positions: Float32Array;
  tangents: Float32Array;
  phases: Float32Array;
  sizes: Float32Array;
  kinds: Float32Array;
  shades: Float32Array;
} {
  const positions = new Float32Array(count * 3);
  const tangents = new Float32Array(count * 3);
  const phases = new Float32Array(count);
  const sizes = new Float32Array(count);
  const kinds = new Float32Array(count);
  const shades = new Float32Array(count);
  if (typeof document === "undefined") {
    return { positions, tangents, phases, sizes, kinds, shades };
  }

  // Vectorial rasterization matching Cibles/RT-Detail.png:
  // R on the left with sharp serifs, curved bowl, and a LONG sweeping diagonal leg reaching beneath T.
  // T tucked right & slightly lower with horizontal crossbar, drooping serif tips, and central stem.
  const canvas = document.createElement("canvas");
  canvas.width = 900;
  canvas.height = 520;
  const ctx = canvas.getContext("2d");
  if (!ctx) return { positions, tangents, phases, sizes, kinds, shades };

  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#fff";

  // Draw R vector silhouette
  ctx.beginPath();
  // Left vertical stem & top/bottom serifs
  ctx.moveTo(155, 86);
  ctx.lineTo(318, 86);
  ctx.bezierCurveTo(398, 86, 442, 128, 442, 186);
  ctx.bezierCurveTo(442, 238, 400, 272, 344, 280);
  // Long sweeping diagonal leg with flared foot extending right beneath T
  ctx.bezierCurveTo(390, 326, 442, 378, 502, 404);
  ctx.lineTo(486, 418);
  ctx.bezierCurveTo(418, 410, 354, 346, 294, 284);
  ctx.lineTo(266, 284);
  ctx.lineTo(266, 378);
  ctx.lineTo(304, 396);
  ctx.lineTo(155, 396);
  ctx.lineTo(196, 376);
  ctx.lineTo(196, 106);
  ctx.closePath();

  // Counterform (inner bowl of R)
  ctx.moveTo(266, 118);
  ctx.lineTo(266, 254);
  ctx.lineTo(312, 254);
  ctx.bezierCurveTo(360, 254, 384, 224, 384, 186);
  ctx.bezierCurveTo(384, 146, 358, 118, 312, 118);
  ctx.closePath();
  ctx.fill("evenodd");

  // Draw T vector silhouette (interlocking right & slightly lower)
  ctx.beginPath();
  ctx.moveTo(450, 178);
  ctx.lineTo(476, 144);
  ctx.lineTo(726, 144);
  ctx.lineTo(752, 178);
  ctx.lineTo(728, 198);
  ctx.lineTo(712, 174);
  ctx.lineTo(632, 174);
  ctx.lineTo(632, 434);
  ctx.lineTo(676, 456);
  ctx.lineTo(520, 456);
  ctx.lineTo(564, 434);
  ctx.lineTo(564, 174);
  ctx.lineTo(488, 174);
  ctx.lineTo(472, 198);
  ctx.closePath();
  ctx.fill();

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
  if (allHits.length === 0) return { positions, tangents, phases, sizes, kinds, shades };

  const ribbonCount = Math.floor(count * 0.18);
  const edgeCount = Math.floor(count * 0.08);
  const bodyCount = count - ribbonCount - edgeCount;

  const toWorld = (px: number, py: number) => [
    (px / canvas.width - 0.5) * 8.2,
    (0.5 - py / canvas.height) * 4.8,
  ];

  // Stroke tangent direction helper so particles flow along R & T letterforms
  const strokeTangent = (px: number, py: number): [number, number, number] => {
    if (px < 460) {
      // R: left stem flows up, bowl flows clockwise, diagonal leg flows down-right
      if (px < 275) return [0.05, 0.98, 0.12];
      if (py < 270) {
        const angle = Math.atan2(py - 186, px - 310) + Math.PI / 2;
        return [Math.cos(angle), -Math.sin(angle), 0.15];
      }
      return [0.76, -0.64, 0.1];
    }
    // T: crossbar flows left-to-right, stem flows downward
    if (py < 195) return [0.98, -0.05, 0.12];
    return [0.05, -0.98, 0.12];
  };

  for (let i = 0; i < bodyCount; i++) {
    const pick = allHits[(i * 7919 + (i % 13) * 31) % allHits.length];
    const [wx, wy] = toWorld(pick[0], pick[1]);
    const h1 = Math.sin(i * 12.9898) * 43758.5453;
    const h2 = Math.sin(i * 78.233) * 12543.113;
    const r1 = h1 - Math.floor(h1);
    const r2 = h2 - Math.floor(h2);
    const [tx, ty, tz] = strokeTangent(pick[0], pick[1]);

    positions[i * 3] = wx + (r1 - 0.5) * 0.04;
    positions[i * 3 + 1] = wy + (r2 - 0.5) * 0.04;
    positions[i * 3 + 2] = Math.sin((wx + 3.5) * 0.6) * 0.25 + (r1 - 0.5) * 0.28;
    tangents[i * 3] = tx;
    tangents[i * 3 + 1] = ty;
    tangents[i * 3 + 2] = tz;
    phases[i] = r1;
    sizes[i] = 0.62 + r2 * 0.92;
    kinds[i] = 0.0;
    const band = Math.sin(wx * 1.15 - wy * 0.72) * 0.5 + 0.5;
    shades[i] = Math.min(1, Math.max(0, band * 0.85 + r1 * 0.2));
  }

  const edgePool = edge.length > 0 ? edge : allHits;
  for (let i = 0; i < edgeCount; i++) {
    const idx = bodyCount + i;
    const pick = edgePool[(i * 4999) % edgePool.length];
    const [wx, wy] = toWorld(pick[0], pick[1]);
    const ang = i * 2.39996;
    const dist = 0.03 + ((i * 19) % 100) / 100 * 0.22;
    positions[idx * 3] = wx + Math.cos(ang) * dist;
    positions[idx * 3 + 1] = wy + Math.sin(ang) * dist;
    positions[idx * 3 + 2] = Math.sin(ang) * 0.36;
    tangents[idx * 3] = Math.cos(ang);
    tangents[idx * 3 + 1] = Math.sin(ang);
    tangents[idx * 3 + 2] = 0.2;
    phases[idx] = (i % 100) / 100;
    sizes[idx] = 0.44 + ((i * 7) % 10) * 0.055;
    kinds[idx] = 1.0;
    shades[idx] = 0.6 + ((i * 13) % 100) / 250;
  }

  for (let j = 0; j < ribbonCount; j++) {
    const idx = bodyCount + edgeCount + j;
    const t = j / Math.max(1, ribbonCount - 1);
    const strand = j % 3;
    const u = (t - 0.5) * 2.0;
    positions[idx * 3] = u * 4.6;
    positions[idx * 3 + 1] = Math.sin(u * 2.2 + strand) * 0.9;
    positions[idx * 3 + 2] = Math.cos(u * 2.2) * 0.85;
    tangents[idx * 3] = 0.0;
    tangents[idx * 3 + 1] = Math.sin(j * 0.7) * 0.8;
    tangents[idx * 3 + 2] = Math.cos(j * 0.9) * 0.6;
    phases[idx] = t;
    sizes[idx] = (strand + 0.32) / 3.0; // encodes strand (0,1,2) + size
    kinds[idx] = 2.0;
    shades[idx] = 0.38 + t * 0.62;
  }

  return { positions, tangents, phases, sizes, kinds, shades };
}

export function buildShapeTargets(count: number, shape: StageShape): Float32Array {
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const t = i / count;
    const phi = Math.acos(1 - 2 * t);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    let x = 0;
    let y = 0;
    let z = 0;

    if (shape === "cloud") {
      const r = 2.2 + Math.sin(i * 0.37) * 0.95;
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
  motionEnabled = true,
  active = true,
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
  const motionRef = useRef(motionEnabled);
  const activeRef = useRef(active);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    shapeRef.current = shape;
  }, [shape]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    motionRef.current = motionEnabled;
    activeRef.current = active;
  }, [motionEnabled, active]);

  const shapeLabel = useMemo(() => {
    const found = SHAPE_OPTIONS.find((s) => s.id === shape);
    return found ? (lang === "fr" ? found.labelFr : found.labelEn) : "";
  }, [shape, lang]);

  useEffect(() => {
    const host = mountRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      requestAnimationFrame(() => setFallback(true));
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = host.clientWidth || 720;
    const height = host.clientHeight || 400;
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
    const count = isMobile ? 4000 : 12000;

    const rtData = sampleVectorRTPoints(count);
    const targetCache: Record<StageShape, Float32Array> = {
      rt: rtData.positions,
      cloud: buildShapeTargets(count, "cloud"),
      neural: buildShapeTargets(count, "neural"),
      surface: buildShapeTargets(count, "surface"),
      financial: buildShapeTargets(count, "financial"),
      constellation: buildShapeTargets(count, "constellation"),
    };

    const currentPos = new Float32Array(targetCache[shapeRef.current]);
    const colors = new Float32Array(count * 3);

    const paintColors = (isDark: boolean) => {
      const c1 = new THREE.Color(isDark ? "#F8FAFC" : "#080F2D");
      const c2 = new THREE.Color(isDark ? "#818CF8" : "#171D76");
      const c3 = new THREE.Color(isDark ? "#38BDF8" : "#2353C6");
      const c4 = new THREE.Color(isDark ? "#22D3EE" : "#008C96");
      for (let i = 0; i < count; i++) {
        const t = rtData.shades[i];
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
    geo.setAttribute("aSize", new THREE.BufferAttribute(rtData.sizes, 1));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(rtData.phases, 1));
    geo.setAttribute("aKind", new THREE.BufferAttribute(rtData.kinds, 1));
    geo.setAttribute("aTangent", new THREE.BufferAttribute(rtData.tangents, 3));

    const uniforms = {
      uDpr: { value: dpr },
      uBaseSize: { value: isMobile ? 3.5 : 3.9 },
      uTime: { value: 0 },
      uMorphMix: { value: 1.0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uHoverActive: { value: 0.0 },
      uViewport: { value: new THREE.Vector2(width, height) },
      uMode: { value: 0 },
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

    // Subtle animated polygonal constellation mesh behind & around RT
    const meshNodeCount = 72;
    const meshNodesBase: Array<[number, number, number]> = [];
    const meshNodesLive: Array<[number, number, number]> = [];
    const meshEdges: Array<[number, number]> = [];

    for (let i = 0; i < meshNodeCount; i++) {
      const r1 = Math.abs(Math.sin(i * 12.9898 + 1.1) * 43758.5453) % 1;
      const r2 = Math.abs(Math.sin(i * 78.233 + 2.3) * 12543.113) % 1;
      const r3 = Math.abs(Math.sin(i * 39.425 + 0.7) * 28411.73) % 1;
      const pt: [number, number, number] = [(r1 - 0.44) * 9.8, (r2 - 0.5) * 5.2, -0.55 - r3 * 1.1];
      meshNodesBase.push([...pt]);
      meshNodesLive.push([...pt]);
    }
    for (let i = 0; i < meshNodeCount; i++) {
      for (let j = i + 1; j < meshNodeCount; j++) {
        const d = Math.hypot(
          meshNodesBase[i][0] - meshNodesBase[j][0],
          meshNodesBase[i][1] - meshNodesBase[j][1],
          meshNodesBase[i][2] - meshNodesBase[j][2]
        );
        if (d < 1.85) meshEdges.push([i, j]);
      }
    }

    const linePos = new Float32Array(meshEdges.length * 6);
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.BufferAttribute(linePos, 3));
    const lineMat = new THREE.LineBasicMaterial({
      color: themeRef.current === "dark" ? "#60A5FA" : "#64748B",
      transparent: true,
      opacity: themeRef.current === "dark" ? 0.28 : 0.26,
    });
    const lineSegments = new THREE.LineSegments(lineGeo, lineMat);
    scene.add(lineSegments);

    const nodePos = new Float32Array(meshNodeCount * 3);
    const nodeGeo = new THREE.BufferGeometry();
    nodeGeo.setAttribute("position", new THREE.BufferAttribute(nodePos, 3));
    const nodeMat = new THREE.PointsMaterial({
      color: themeRef.current === "dark" ? "#38BDF8" : "#334155",
      size: 0.065,
      transparent: true,
      opacity: 0.48,
    });
    const meshPoints = new THREE.Points(nodeGeo, nodeMat);
    scene.add(meshPoints);

    const pointer = { x: 0, y: 0, target: 0, velocity: 0 };
    const canvas = renderer.domElement;
    const onPointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = (event.clientX - rect.left) / rect.width * 2 - 1;
      pointer.y = 1 - (event.clientY - rect.top) / rect.height * 2;
      pointer.target = 1;
    };
    const onPointerLeave = () => { pointer.target = 0; };
    canvas.addEventListener("pointermove", onPointerMove, { passive: true });
    canvas.addEventListener("pointerdown", onPointerMove, { passive: true });
    canvas.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("pointerup", onPointerLeave);
    canvas.addEventListener("pointercancel", onPointerLeave);
    window.addEventListener("scroll", onPointerLeave, { passive: true });

    const onResize = () => {
      if (!host) return;
      const w = host.clientWidth || 720;
      const h = host.clientHeight || 400;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      uniforms.uDpr.value = renderer.getPixelRatio();
      uniforms.uViewport.value.set(w, h);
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
      if (paused || !inView || !activeRef.current) return;

      if (motionRef.current) {
        time += dt;
      }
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
      uniforms.uMorphMix.value = shapeRef.current === "rt" ? 1.0 : 0.0;
      uniforms.uMode.value = SHAPE_OPTIONS.findIndex(option => option.id === shapeRef.current);

      if (settling > 0) {
        settling -= 1;
        const target = targetCache[shapeRef.current];
        const k = !motionRef.current || settling === 0 ? 1 : 1 - Math.exp(-dt * 5.2);
        for (let i = 0; i < count * 3; i++) {
          currentPos[i] += (target[i] - currentPos[i]) * k;
        }
        (geo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      }

      // Update drifting polygonal nodes & edges
      for (let i = 0; i < meshNodeCount; i++) {
        const nx = meshNodesBase[i][0] + Math.sin(time * 0.55 + i) * 0.14;
        const ny = meshNodesBase[i][1] + Math.cos(time * 0.48 + i * 1.3) * 0.12;
        const nz = meshNodesBase[i][2] + Math.sin(time * 0.4 + i * 0.7) * 0.1;
        meshNodesLive[i][0] = nx;
        meshNodesLive[i][1] = ny;
        meshNodesLive[i][2] = nz;
        nodePos[i * 3] = nx;
        nodePos[i * 3 + 1] = ny;
        nodePos[i * 3 + 2] = nz;
      }
      (nodeGeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;

      for (let e = 0; e < meshEdges.length; e++) {
        const [a, b] = meshEdges[e];
        const base = e * 6;
        linePos[base] = meshNodesLive[a][0];
        linePos[base + 1] = meshNodesLive[a][1];
        linePos[base + 2] = meshNodesLive[a][2];
        linePos[base + 3] = meshNodesLive[b][0];
        linePos[base + 4] = meshNodesLive[b][1];
        linePos[base + 5] = meshNodesLive[b][2];
      }
      (lineGeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;

      if (motionRef.current) {
        uniforms.uPointer.value.set(pointer.x, pointer.y);
        pointer.velocity += ((pointer.target - uniforms.uHoverActive.value) * 135 - pointer.velocity * 16) * dt;
        uniforms.uHoverActive.value += pointer.velocity * dt;
      }

      const showMesh = lastShape === "rt" || lastShape === "constellation" || lastShape === "neural";
      lineSegments.visible = showMesh;
      meshPoints.visible = showMesh;
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerdown", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("pointerup", onPointerLeave);
      canvas.removeEventListener("pointercancel", onPointerLeave);
      window.removeEventListener("scroll", onPointerLeave);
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
        data-testid="rt-particle-stage"
        aria-label={shapeLabel}
        className="rt-particle-canvas relative h-[280px] w-full sm:h-[330px] lg:h-[380px]"
      >
        {fallback && (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
            <span className="font-editorial text-3xl font-semibold">{shapeLabel}</span>
            <span className="text-sm text-[var(--text-muted)]">
              {lang === "fr" ? "Rendu 3D indisponible sur ce navigateur" : "3D rendering unavailable in this browser"}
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
