"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export type MorphShape =
  | "rt"
  | "cloud"
  | "neural"
  | "surface"
  | "financial"
  | "constellation";

const SHAPE_LABELS: Record<MorphShape, { fr: string; en: string }> = {
  rt: { fr: "Monogramme RT", en: "RT Monogram" },
  cloud: { fr: "Nuage de points", en: "Point Cloud" },
  neural: { fr: "Réseau neuronal", en: "Neural Network" },
  surface: { fr: "Surface mathématique", en: "Math Surface" },
  financial: { fr: "Surface financière", en: "Vol Surface" },
  constellation: { fr: "Constellation", en: "Constellation" },
};

const COUNT = 1800;

function sampleMonogramRT(count: number): Float32Array {
  const out = new Float32Array(count * 3);
  const segs: Array<[number, number, number, number]> = [
    // R
    [-2.4, -1.4, -2.4, 1.4],
    [-2.4, 1.4, -1.1, 1.4],
    [-1.1, 1.4, -1.1, 0.1],
    [-1.1, 0.1, -2.4, 0.1],
    [-1.8, 0.1, -0.9, -1.4],
    // T
    [0.2, 1.4, 2.5, 1.4],
    [1.35, 1.4, 1.35, -1.4],
  ];
  for (let i = 0; i < count; i++) {
    const s = segs[i % segs.length];
    const t = ((i * 0.6180339887) % 1);
    const jitter = () => (Math.sin(i * 12.9898 + t * 78.233) * 0.08);
    out[i * 3] = s[0] + (s[2] - s[0]) * t + jitter();
    out[i * 3 + 1] = s[1] + (s[3] - s[1]) * t + jitter();
    out[i * 3 + 2] = Math.cos(i * 0.37) * 0.28;
  }
  return out;
}

function buildTargets(): Record<MorphShape, Float32Array> {
  const rt = sampleMonogramRT(COUNT);
  const cloud = new Float32Array(COUNT * 3);
  const neural = new Float32Array(COUNT * 3);
  const surface = new Float32Array(COUNT * 3);
  const financial = new Float32Array(COUNT * 3);
  const constellation = new Float32Array(COUNT * 3);

  const clusters = [
    [-2.2, 1.0, 0.2],
    [0.0, 1.3, -0.4],
    [2.1, 0.6, 0.3],
    [-1.4, -1.0, -0.3],
    [1.6, -1.1, 0.5],
    [0.1, -0.1, 0.8],
  ];

  for (let i = 0; i < COUNT; i++) {
    const u = (i / COUNT) * Math.PI * 2;
    const v = ((i * 7) % COUNT) / COUNT;
    const phi = Math.acos(1 - 2 * ((i + 0.5) / COUNT));
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;

    // Point cloud sphere
    const r = 1.9 + 0.45 * Math.sin(i * 0.13);
    cloud[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    cloud[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    cloud[i * 3 + 2] = r * Math.cos(phi);

    // Neural layers (4 vertical columns)
    const layer = i % 4;
    const nodeInLayer = Math.floor(i / 4) % 9;
    neural[i * 3] = (layer - 1.5) * 1.45 + Math.sin(i) * 0.08;
    neural[i * 3 + 1] = ((nodeInLayer - 4) / 4) * 1.55 + Math.cos(i * 1.3) * 0.08;
    neural[i * 3 + 2] = Math.sin(u * 3 + layer) * 0.45;

    // Mathematical saddle / wave surface
    const gx = ((i % 45) / 44 - 0.5) * 5.0;
    const gz = (Math.floor(i / 45) / 40 - 0.5) * 4.0;
    surface[i * 3] = gx;
    surface[i * 3 + 1] = Math.sin(gx * 1.3) * Math.cos(gz * 1.3) * 1.05;
    surface[i * 3 + 2] = gz;

    // Financial implied volatility smile surface
    const strike = ((i % 45) / 44 - 0.5) * 4.8;
    const tenor = (Math.floor(i / 45) / 40 - 0.5) * 3.8;
    financial[i * 3] = strike;
    financial[i * 3 + 1] = 0.25 * (strike * strike) - 0.22 * tenor - 0.65;
    financial[i * 3 + 2] = tenor;

    // Constellation of 6 project clusters
    const c = clusters[i % clusters.length];
    const cr = 0.45 * Math.pow(v, 0.5);
    constellation[i * 3] = c[0] + cr * Math.cos(theta);
    constellation[i * 3 + 1] = c[1] + cr * Math.sin(theta);
    constellation[i * 3 + 2] = c[2] + cr * Math.cos(phi);
  }

  return { rt, cloud, neural, surface, financial, constellation };
}

export default function RTParticleStage({
  lang,
  reducedMotion,
  onSkip,
}: {
  lang: "fr" | "en";
  reducedMotion: boolean;
  onSkip: () => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [shape, setShape] = useState<MorphShape>("rt");
  const [webglActive, setWebglActive] = useState(true);
  const shapeRef = useRef<MorphShape>("rt");
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    shapeRef.current = shape;
  }, [shape]);

  useEffect(() => {
    if (reducedMotion) return;
    const order: MorphShape[] = ["rt", "cloud", "neural", "surface", "financial", "constellation"];
    const id = window.setInterval(() => {
      setShape((prev) => order[(order.indexOf(prev) + 1) % order.length]);
    }, 3600);
    return () => window.clearInterval(id);
  }, [reducedMotion]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      queueMicrotask(() => setWebglActive(false));
      return;
    }

    const width = el.clientWidth || 800;
    const height = el.clientHeight || 420;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    el.innerHTML = "";
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    camera.position.z = 6.2;

    const targets = buildTargets();
    const positions = new Float32Array(targets.rt);
    const colors = new Float32Array(COUNT * 3);
    const c1 = new THREE.Color("#D94E28");
    const c2 = new THREE.Color("#2563EB");
    const c3 = new THREE.Color("#0F766E");
    for (let i = 0; i < COUNT; i++) {
      const mix = i % 3 === 0 ? c1 : i % 3 === 1 ? c2 : c3;
      colors[i * 3] = mix.r;
      colors[i * 3 + 1] = mix.g;
      colors[i * 3 + 2] = mix.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.055,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    let visible = true;
    const obs = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    obs.observe(el);

    const onResize = () => {
      if (!el || !renderer) return;
      const w = el.clientWidth || 800;
      const h = el.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    let raf = 0;
    const animate = () => {
      raf = window.requestAnimationFrame(animate);
      if (!visible || !renderer) return;
      const target = targets[shapeRef.current];
      const attr = geometry.getAttribute("position") as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      const speed = reducedMotion ? 0.25 : 0.08;
      for (let i = 0; i < arr.length; i++) {
        arr[i] += (target[i] - arr[i]) * speed;
      }
      attr.needsUpdate = true;
      points.rotation.y += (pointerRef.current.x * 0.45 - points.rotation.y) * 0.05 + (reducedMotion ? 0 : 0.0022);
      points.rotation.x += (-pointerRef.current.y * 0.3 - points.rotation.x) * 0.05;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      obs.disconnect();
      geometry.dispose();
      material.dispose();
      renderer?.dispose();
    };
  }, [reducedMotion]);

  return (
    <div className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface-card)] shadow-sm">
      <div
        ref={containerRef}
        className="h-[340px] w-full sm:h-[420px]"
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          pointerRef.current = {
            x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
            y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
          };
        }}
        aria-label={lang === "fr" ? "Scène interactive de particules RT" : "Interactive RT particle stage"}
      />
      {!webglActive && (
        <div className="flex h-[340px] items-center justify-center p-6 text-center text-sm text-[var(--muted)]">
          RT · Exploring Intelligence (2D Fallback)
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] px-4 py-3 text-xs">
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(SHAPE_LABELS) as MorphShape[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setShape(key)}
              className={`rounded-full px-3 py-1 font-medium transition ${
                shape === key
                  ? "bg-[var(--accent-hero)] text-white"
                  : "border border-[var(--border)] text-[var(--muted)] hover:text-[var(--ink)]"
              }`}
            >
              {SHAPE_LABELS[key][lang]}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onSkip}
          className="rounded-full border border-[var(--border)] px-3 py-1 font-medium text-[var(--muted)] hover:text-[var(--ink)]"
        >
          {lang === "fr" ? "Passer l'intro ↓" : "Skip intro ↓"}
        </button>
      </div>
    </div>
  );
}
