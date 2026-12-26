"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import * as THREE from "three";

type VisionLayer = "rgb" | "depth" | "mesh" | "pointcloud";
type ExpressionId = "Neutral" | "Happy" | "Surprise" | "Sad" | "Angry" | "Fear" | "Disgust";

const EXPRESSIONS: Array<{
  id: ExpressionId;
  color: string;
  browLift: number;
  mouthCurve: number;
  jawDrop: number;
}> = [
  { id: "Neutral", color: "#94A3B8", browLift: 0.0, mouthCurve: 0.0, jawDrop: 0.0 },
  { id: "Happy", color: "#22D3EE", browLift: 0.06, mouthCurve: 0.16, jawDrop: 0.04 },
  { id: "Surprise", color: "#38BDF8", browLift: 0.22, mouthCurve: 0.05, jawDrop: 0.18 },
  { id: "Sad", color: "#818CF8", browLift: -0.08, mouthCurve: -0.14, jawDrop: 0.0 },
  { id: "Angry", color: "#F43F5E", browLift: -0.16, mouthCurve: -0.08, jawDrop: 0.02 },
  { id: "Fear", color: "#A78BFA", browLift: 0.16, mouthCurve: -0.1, jawDrop: 0.12 },
  { id: "Disgust", color: "#14B8A6", browLift: -0.09, mouthCurve: -0.05, jawDrop: 0.05 },
];

const PIPELINE_STAGES = [
  { step: "Input Frame", detailFr: "Image visage (FER2013 / Flux isolé)", detailEn: "Input face frame (FER2013 / isolated stream)" },
  { step: "OpenCV YuNet", detailFr: "Détection multi-visages & recadrage aligné", detailEn: "Multi-face detection & aligned crop" },
  { step: "Dual Encoders", detailFr: "CLIP ViT-L/14 (1 024-D) ou SigLIP2 B/16 (768-D)", detailEn: "CLIP ViT-L/14 (1,024-D) or SigLIP2 B/16 (768-D)" },
  { step: "Depth Pro 2", detailFr: "20 descripteurs géométriques de relief monoculaire", detailEn: "20-D monocular depth relief descriptors" },
  { step: "Classifier", detailFr: "StandardScaler (X_train) → 7 classes FER2013", detailEn: "Leak-free StandardScaler (X_train) → 7 FER2013 classes" },
];

function buildSyntheticProjection(mode: "pca" | "umap") {
  const pts: Array<{ x: number; y: number; expr: ExpressionId; color: string }> = [];
  EXPRESSIONS.forEach((exp, cIdx) => {
    const angle = (cIdx / EXPRESSIONS.length) * Math.PI * 2;
    const radius = mode === "umap" ? 68 : 48;
    const cx = 140 + Math.cos(angle) * radius;
    const cy = 95 + Math.sin(angle) * (radius * 0.72);
    const spread = mode === "umap" ? 11 : 19;
    for (let k = 0; k < 10; k++) {
      const s1 = Math.sin((cIdx + 1) * 13.7 + k * 7.3);
      const s2 = Math.cos((cIdx + 1) * 9.1 + k * 11.9);
      pts.push({
        x: Math.max(14, Math.min(266, cx + s1 * spread)),
        y: Math.max(14, Math.min(176, cy + s2 * spread)),
        expr: exp.id,
        color: exp.color,
      });
    }
  });
  return pts;
}

export default function MultimodalVisionStudy({ lang }: { lang: "fr" | "en" }) {
  const [layer, setLayer] = useState<VisionLayer>("depth");
  const [encoder, setEncoder] = useState<"CLIP ViT-L/14" | "SigLIP2 B/16">("CLIP ViT-L/14");
  const [expression, setExpression] = useState<ExpressionId>("Neutral");
  const [splitPct, setSplitPct] = useState(52);
  const [projMode, setProjMode] = useState<"pca" | "umap">("umap");
  const [pipeIdx, setPipeIdx] = useState(0);
  const [pipePlaying, setPipePlaying] = useState(false);
  const [yaw, setYaw] = useState(0);
  const [zoom, setZoom] = useState(4.2);
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ layer, yaw, zoom, expression });

  useEffect(() => {
    stateRef.current = { layer, yaw, zoom, expression };
  }, [layer, yaw, zoom, expression]);

  useEffect(() => {
    if (!pipePlaying) return;
    const id = window.setInterval(() => {
      setPipeIdx((p) => (p + 1) % PIPELINE_STAGES.length);
    }, 1500);
    return () => window.clearInterval(id);
  }, [pipePlaying]);

  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }

    const w = el.clientWidth || 520;
    const h = el.clientHeight || 300;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    el.innerHTML = "";
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 50);

    const geo = new THREE.SphereGeometry(1.15, 36, 36);
    const basePos = new Float32Array((geo.attributes.position as THREE.BufferAttribute).array);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const applyDeformation = (exprId: ExpressionId, modeLayer: VisionLayer) => {
      const cfg = EXPRESSIONS.find((e) => e.id === exprId) ?? EXPRESSIONS[0];
      for (let i = 0; i < pos.count; i++) {
        const bx = basePos[i * 3];
        const by = basePos[i * 3 + 1] * (1.25 + cfg.jawDrop * 0.12);
        let bz = basePos[i * 3 + 2];
        if (bz > 0) {
          const nose = Math.exp(-(bx * bx * 18 + (by + 0.05) * (by + 0.05) * 6)) * 0.34;
          const browY = 0.32 + cfg.browLift * 0.45;
          const brow = Math.exp(-((by - browY) * (by - browY) * 20)) * (0.1 + Math.abs(cfg.browLift) * 0.2);
          const mouth =
            Math.exp(-(bx * bx * 8 + (by + 0.48 - cfg.mouthCurve * bx * bx) ** 2 * 24)) *
            (0.06 + Math.abs(cfg.mouthCurve) * 0.4);
          bz += nose + brow + mouth;
        }
        pos.setXYZ(i, bx, by, bz);
        const d = Math.max(0, Math.min(1, (bz + 1.1) / 2.6));
        if (modeLayer === "rgb") {
          colors[i * 3] = 0.45 + d * 0.35;
          colors[i * 3 + 1] = 0.48 + d * 0.32;
          colors[i * 3 + 2] = 0.56 + d * 0.3;
        } else {
          colors[i * 3] = 0.06 + d * 0.15;
          colors[i * 3 + 1] = 0.48 + d * 0.42;
          colors[i * 3 + 2] = 0.52 + (1 - d) * 0.42;
        }
      }
      pos.needsUpdate = true;
      (geo.attributes.color as THREE.BufferAttribute).needsUpdate = true;
      geo.computeVertexNormals();
    };

    applyDeformation("Neutral", "depth");

    const meshMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      wireframe: false,
      roughness: 0.45,
      metalness: 0.1,
    });
    const mesh = new THREE.Mesh(geo, meshMat);
    const ptsMat = new THREE.PointsMaterial({ size: 0.045, vertexColors: true });
    const pts = new THREE.Points(geo, ptsMat);
    scene.add(mesh);
    scene.add(pts);

    const light = new THREE.DirectionalLight(0xffffff, 1.4);
    light.position.set(2, 3, 4);
    scene.add(light);
    scene.add(new THREE.AmbientLight(0xffffff, 0.5));

    let visible = true;
    const obs = new IntersectionObserver((e) => {
      visible = e[0]?.isIntersecting ?? true;
    });
    obs.observe(el);

    let lastExpr: ExpressionId = "Neutral";
    let lastLayer: VisionLayer = "depth";
    let raf = 0;
    const tick = () => {
      raf = window.requestAnimationFrame(tick);
      if (!visible || !renderer) return;
      const st = stateRef.current;
      if (st.expression !== lastExpr || st.layer !== lastLayer) {
        applyDeformation(st.expression, st.layer);
        lastExpr = st.expression;
        lastLayer = st.layer;
      }
      camera.position.z = st.zoom;
      mesh.visible = st.layer !== "pointcloud";
      meshMat.wireframe = st.layer === "mesh";
      pts.visible = st.layer === "pointcloud";
      const rotY = (st.yaw * Math.PI) / 180;
      mesh.rotation.y = rotY;
      pts.rotation.y = rotY;
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      window.cancelAnimationFrame(raf);
      obs.disconnect();
      geo.dispose();
      meshMat.dispose();
      ptsMat.dispose();
      renderer?.dispose();
    };
  }, []);

  const rgbDim = encoder === "CLIP ViT-L/14" ? 1024 : 768;
  const projPts = useMemo(() => buildSyntheticProjection(projMode), [projMode]);

  return (
    <section id="case-vision" className="hairline-t pt-20 sm:pt-28">
      <div className="reading-veil space-y-10 rounded-3xl px-5 py-6 sm:px-8 sm:py-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="space-y-3 lg:col-span-8">
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[var(--accent-vision)]">
              03 · Case Study · Computer Vision &amp; ML (Tier B)
            </span>
            <h2 className="font-editorial text-4xl tracking-tight sm:text-6xl">
              Multimodal Facial Expression &amp; Monocular Depth
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
              {lang === "fr"
                ? "Fusion de descripteurs visuels CLIP / SigLIP2 et de 20 descripteurs géométriques de profondeur monoculaire (Apple Depth Pro 2), illustrée par une suite de recherche synthétique interactive."
                : "Fusing CLIP / SigLIP2 embeddings with 20-D monocular depth descriptors (Apple Depth Pro 2), illustrated via an interactive synthetic research suite."}
            </p>
          </div>
          <div className="flex gap-6 font-mono-tech text-xs lg:col-span-4 lg:justify-end">
            <div>
              <div className="text-[var(--muted)]">CLIP + Depth</div>
              <div className="text-lg font-semibold text-[var(--accent-vision)]">1,044-D</div>
            </div>
            <div>
              <div className="text-[var(--muted)]">SigLIP2 + Depth</div>
              <div className="text-lg font-semibold text-[var(--accent-vision)]">788-D</div>
            </div>
          </div>
        </div>

        {/* 3D Relief + 7-Expression Explorer + Controls */}
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="space-y-4 lg:col-span-7">
            <div ref={canvasRef} className="h-[320px] w-full overflow-hidden rounded-2xl bg-[#07080B]" />
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {(
                [
                  ["rgb", "RGB Concept"],
                  ["depth", "Depth Map"],
                  ["mesh", "3D Mesh"],
                  ["pointcloud", "Point Cloud"],
                ] as const
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setLayer(k)}
                  className={`rounded-full px-3.5 py-1.5 font-mono-tech text-[11px] transition ${
                    layer === k
                      ? "bg-[var(--accent-vision)] text-white"
                      : "bg-[var(--surface-subtle)] text-[var(--muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>

            {/* 7-Expression Explorer */}
            <div className="space-y-2 pt-2">
              <div className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--muted)]">
                {lang === "fr"
                  ? "Explorateur 7 expressions FER2013 (déformation géométrique synthétique)"
                  : "7-Class FER2013 Explorer (synthetic geometric relief)"}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {EXPRESSIONS.map((exp) => (
                  <button
                    key={exp.id}
                    type="button"
                    onClick={() => setExpression(exp.id)}
                    className={`rounded-full px-3 py-1 font-mono-tech text-[11px] transition ${
                      expression === exp.id
                        ? "bg-[var(--ink)] text-[var(--bg)]"
                        : "bg-[var(--surface-subtle)] text-[var(--muted)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {exp.id}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-5 lg:col-span-5">
            <div className="space-y-3 text-xs">
              <label className="block font-mono-tech">
                {lang === "fr" ? `Rotation (${yaw}°)` : `Orbit Yaw (${yaw}°)`}
                <input
                  type="range"
                  min={-60}
                  max={60}
                  value={yaw}
                  onChange={(e) => setYaw(Number(e.target.value))}
                  className="mt-1.5 w-full accent-[#14B8A6]"
                />
              </label>
              <label className="block font-mono-tech">
                {lang === "fr" ? `Zoom (${zoom.toFixed(1)})` : `Zoom (${zoom.toFixed(1)})`}
                <input
                  type="range"
                  min={2.6}
                  max={6.0}
                  step={0.1}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="mt-1.5 w-full accent-[#14B8A6]"
                />
              </label>
            </div>

            {/* RGB vs Depth Split Comparator */}
            <div className="hairline-t space-y-2.5 pt-4">
              <div className="flex items-center justify-between font-mono-tech text-[11px] uppercase text-[var(--muted)]">
                <span>{lang === "fr" ? "Comparateur RGB / Profondeur" : "RGB / Depth Comparator"}</span>
                <span>{splitPct}%</span>
              </div>
              <div className="relative h-28 w-full overflow-hidden rounded-xl border border-[var(--rule)] bg-[#07080B]">
                {/* Depth side (full background) */}
                <div
                  className="absolute inset-0 flex items-center justify-end pr-4 font-mono-tech text-[11px] text-[#22D3EE]"
                  style={{ background: "radial-gradient(circle at 60% 50%, #14B8A6 0%, #0E7490 45%, #07080B 85%)" }}
                >
                  Depth Pro 2 (20-D)
                </div>
                {/* RGB side (clipped) */}
                <div
                  className="absolute inset-y-0 left-0 flex items-center pl-4 font-mono-tech text-[11px] text-[#F8FAFC]"
                  style={{
                    width: `${splitPct}%`,
                    background: "radial-gradient(circle at 45% 50%, #64748B 0%, #1E293B 55%, #07080B 90%)",
                    borderRight: "2px solid #22D3EE",
                    overflow: "hidden",
                  }}
                >
                  RGB ({encoder})
                </div>
              </div>
              <input
                type="range"
                min={10}
                max={90}
                value={splitPct}
                onChange={(e) => setSplitPct(Number(e.target.value))}
                aria-label="RGB Depth Split Comparator"
                className="w-full accent-[#22D3EE]"
              />
            </div>

            <div className="hairline-t space-y-2.5 pt-4">
              <div className="flex gap-2 text-xs">
                {(["CLIP ViT-L/14", "SigLIP2 B/16"] as const).map((enc) => (
                  <button
                    key={enc}
                    type="button"
                    onClick={() => setEncoder(enc)}
                    className={`rounded-full px-3.5 py-1.5 font-mono-tech text-[11px] ${
                      encoder === enc ? "bg-[var(--accent-vision)] text-white" : "bg-[var(--surface-subtle)] text-[var(--muted)]"
                    }`}
                  >
                    {enc}
                  </button>
                ))}
              </div>
              <div className="font-mono-tech text-xs text-[var(--muted)]">
                {rgbDim}-D RGB + 20-D Depth Pro 2 = <span className="font-semibold text-[var(--accent-vision)]">{rgbDim + 20}-D Fused</span>
              </div>
              <p className="text-[11px] leading-relaxed text-[var(--muted)]">
                {lang === "fr"
                  ? "Note scientifique : illustration géométrique synthétique (aucune biométrie réelle ni prédiction live du modèle)."
                  : "Scientific note: synthetic geometric illustration (zero real biometrics or live trained model predictions)."}
              </p>
            </div>
          </div>
        </div>

        {/* Animated Pipeline + 2D PCA / UMAP Embedding Explorer */}
        <div className="hairline-t grid gap-8 pt-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <div className="flex items-center justify-between">
              <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--muted)]">
                {lang === "fr" ? "Pipeline Multimodal (5 étapes)" : "Animated Multimodal Pipeline"}
              </span>
              <button
                type="button"
                onClick={() => setPipePlaying((p) => !p)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-subtle)] px-3 py-1 font-mono-tech text-[11px]"
              >
                {pipePlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                {pipePlaying ? "Pause" : "Play"}
              </button>
            </div>
            <div className="grid gap-2">
              {PIPELINE_STAGES.map((st, idx) => (
                <button
                  key={st.step}
                  type="button"
                  onClick={() => setPipeIdx(idx)}
                  className={`flex items-center justify-between rounded-xl border px-3.5 py-2 text-left font-mono-tech text-xs transition ${
                    pipeIdx === idx
                      ? "border-[var(--accent-vision)] bg-[var(--surface-elev)] text-[var(--ink)]"
                      : "border-[var(--rule)] text-[var(--muted)]"
                  }`}
                >
                  <span>
                    0{idx + 1}. {st.step}
                  </span>
                  <span className="text-[11px] opacity-80">{lang === "fr" ? st.detailFr : st.detailEn}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 lg:col-span-6">
            <div className="flex items-center justify-between">
              <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--muted)]">
                {lang === "fr" ? "Projection synthétique d'embeddings" : "Synthetic Embedding Projection"}
              </span>
              <div className="flex gap-1.5 font-mono-tech text-[11px]">
                {(["pca", "umap"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setProjMode(m)}
                    className={`rounded-full px-3 py-1 uppercase ${
                      projMode === m ? "bg-[var(--ink)] text-[var(--bg)]" : "bg-[var(--surface-subtle)] text-[var(--muted)]"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
            <svg
              viewBox="0 0 280 190"
              className="h-48 w-full rounded-2xl border border-[var(--rule)] bg-[#07080B]"
              aria-label="Synthetic PCA UMAP projection"
            >
              {projPts.map((pt, idx) => {
                const active = pt.expr === expression;
                return (
                  <circle
                    key={idx}
                    cx={pt.x}
                    cy={pt.y}
                    r={active ? 4.2 : 2.6}
                    fill={pt.color}
                    fillOpacity={active ? 0.95 : 0.35}
                  />
                );
              })}
            </svg>
            <p className="text-[11px] text-[var(--muted)]">
              {lang === "fr"
                ? `Cluster mis en évidence : ${expression} (${projMode.toUpperCase()} pédagogique synthétique).`
                : `Highlighted cluster: ${expression} (pedagogical synthetic ${projMode.toUpperCase()}).`}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
