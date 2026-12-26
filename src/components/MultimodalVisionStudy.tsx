"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Box, Database, GitBranch, Image as ImageIcon, Layers, Pause, Play, ScanFace } from "lucide-react";
import * as THREE from "three";

type VisionLayer = "rgb" | "depth" | "mesh" | "pointcloud";
type ExpressionId = "Neutral" | "Happy" | "Surprise" | "Sad" | "Angry" | "Fear" | "Disgust";

const EXPRESSIONS: Array<{
  id: ExpressionId;
  labelFr: string;
  labelEn: string;
  color: string;
  browLift: number;
  mouthCurve: number;
  jawDrop: number;
}> = [
  { id: "Neutral", labelFr: "Neutre", labelEn: "Neutral", color: "#008C96", browLift: 0.0, mouthCurve: 0.0, jawDrop: 0.0 },
  { id: "Happy", labelFr: "Joie", labelEn: "Happy", color: "#0EA5E9", browLift: 0.06, mouthCurve: 0.16, jawDrop: 0.04 },
  { id: "Surprise", labelFr: "Surprise", labelEn: "Surprise", color: "#14B8A6", browLift: 0.22, mouthCurve: 0.05, jawDrop: 0.18 },
  { id: "Sad", labelFr: "Tristesse", labelEn: "Sad", color: "#2353C6", browLift: -0.08, mouthCurve: -0.14, jawDrop: 0.0 },
  { id: "Angry", labelFr: "Colère", labelEn: "Angry", color: "#4338CA", browLift: -0.16, mouthCurve: -0.08, jawDrop: 0.02 },
  { id: "Fear", labelFr: "Peur", labelEn: "Fear", color: "#6D28D9", browLift: 0.16, mouthCurve: -0.1, jawDrop: 0.12 },
  { id: "Disgust", labelFr: "Dégoût", labelEn: "Disgust", color: "#7C3AED", browLift: -0.09, mouthCurve: -0.05, jawDrop: 0.05 },
];

const PIPELINE_STAGES = [
  {
    num: 1,
    shortFr: "Image",
    shortEn: "Image",
    Icon: ImageIcon,
    detailFr: "Image visage (FER2013 / Flux isolé)",
    detailEn: "Input face frame (FER2013 / isolated stream)",
  },
  {
    num: 2,
    shortFr: "Détection",
    shortEn: "Detection",
    Icon: ScanFace,
    detailFr: "OpenCV YuNet : détection multi-visages & alignement",
    detailEn: "OpenCV YuNet: multi-face detection & alignment",
  },
  {
    num: 3,
    shortFr: "Encodage",
    shortEn: "Encoding",
    Icon: Layers,
    detailFr: "CLIP ViT-L/14 (1 024-D) ou SigLIP2 B/16 (768-D)",
    detailEn: "CLIP ViT-L/14 (1,024-D) or SigLIP2 B/16 (768-D)",
  },
  {
    num: 4,
    shortFr: "Profondeur",
    shortEn: "Depth",
    Icon: Box,
    detailFr: "Depth Pro 2 : 20 descripteurs géométriques de relief",
    detailEn: "Depth Pro 2: 20-D monocular relief descriptors",
  },
  {
    num: 5,
    shortFr: "Fusion & classification",
    shortEn: "Fusion & classifier",
    Icon: GitBranch,
    detailFr: "StandardScaler (X_train) → 7 classes FER2013",
    detailEn: "Leak-free StandardScaler (X_train) → 7 FER2013 classes",
  },
];

function buildSyntheticProjection(mode: "pca" | "umap") {
  const pts: Array<{ x: number; y: number; expr: ExpressionId; color: string }> = [];
  const centers: Array<[number, number]> =
    mode === "umap"
      ? [
          [75, 48],
          [148, 38],
          [214, 62],
          [48, 128],
          [122, 134],
          [184, 114],
          [226, 150],
        ]
      : [
          [92, 68],
          [142, 62],
          [178, 86],
          [82, 112],
          [128, 120],
          [164, 108],
          [194, 132],
        ];

  EXPRESSIONS.forEach((exp, cIdx) => {
    const [cx, cy] = centers[cIdx];
    const spread = mode === "umap" ? 14 : 22;
    for (let k = 0; k < 14; k++) {
      const s1 = Math.sin((cIdx + 1) * 13.7 + k * 7.3);
      const s2 = Math.cos((cIdx + 1) * 9.1 + k * 11.9);
      pts.push({
        x: Math.max(20, Math.min(268, cx + s1 * spread)),
        y: Math.max(18, Math.min(168, cy + s2 * (spread * 0.72))),
        expr: exp.id,
        color: exp.color,
      });
    }
  });
  return pts;
}

export default function MultimodalVisionStudy({ lang }: { lang: "fr" | "en" }) {
  const [layer, setLayer] = useState<VisionLayer>("mesh");
  const [encoder, setEncoder] = useState<"CLIP ViT-L/14" | "SigLIP2 B/16">("CLIP ViT-L/14");
  const [expression, setExpression] = useState<ExpressionId>("Neutral");
  const [splitPct, setSplitPct] = useState(50);
  const [projMode, setProjMode] = useState<"pca" | "umap">("umap");
  const [pipeIdx, setPipeIdx] = useState(3);
  const [pipePlaying, setPipePlaying] = useState(false);

  const canvasRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ layer, expression });

  const mediaPrefix =
    typeof window !== "undefined" && window.location.pathname.startsWith("/ronan-tayou-portfolio")
      ? "/ronan-tayou-portfolio/media/v2"
      : "/media/v2";

  useEffect(() => {
    stateRef.current = { layer, expression };
  }, [layer, expression]);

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
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      return;
    }

    const w = el.clientWidth || 540;
    const h = el.clientHeight || 300;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.setClearColor(0x000000, 0);
    el.innerHTML = "";
    el.appendChild(renderer.domElement);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 50);
    camera.position.set(0, 0.04, 3.65);

    const ambient = new THREE.AmbientLight("#FFFFFF", 0.9);
    scene.add(ambient);
    const keyLight = new THREE.DirectionalLight("#FFFFFF", 1.25);
    keyLight.position.set(-2.0, 2.0, 3.0);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight("#22D3EE", 0.85);
    rimLight.position.set(2.5, 0.6, 1.8);
    scene.add(rimLight);

    const loader = new THREE.TextureLoader();
    const prefix =
      window.location.pathname.startsWith("/ronan-tayou-portfolio")
        ? "/ronan-tayou-portfolio/media/v2"
        : "/media/v2";

    const rgbTex = loader.load(`${prefix}/synthetic_face_rgb.png`);
    rgbTex.colorSpace = THREE.SRGBColorSpace;
    const depthTex = loader.load(`${prefix}/synthetic_face_depth.png`);
    depthTex.colorSpace = THREE.SRGBColorSpace;
    const heightTex = loader.load(`${prefix}/synthetic_face_height.png`);

    // Displaced 3D portrait relief mesh
    const segs = 72;
    const geo = new THREE.PlaneGeometry(2.5, 2.5, segs, segs);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const baseZ = new Float32Array(pos.count);
    const baseY = new Float32Array(pos.count);

    // Fallback anatomical relief until heightTex loads
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      baseY[i] = y;
      const r = Math.hypot(x / 0.58, (y + 0.1) / 0.78);
      const z = Math.max(0, 1 - r * r) * 0.42;
      baseZ[i] = z;
      pos.setZ(i, z);
    }

    // Build right-half-only sparse triangulated wireframe over the sculpted head/face
    const wireBaseGeo = new THREE.PlaneGeometry(1.75, 2.15, 16, 18);
    const wPos = wireBaseGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < wPos.count; i++) {
      const wx = wPos.getX(i);
      const wy = wPos.getY(i);
      const wr = Math.hypot(wx / 0.56, (wy + 0.08) / 0.74);
      wPos.setZ(i, Math.max(0, 1 - wr * wr) * 0.44);
    }
    const wIdx = wireBaseGeo.index;
    const rightIndices: number[] = [];
    if (wIdx) {
      for (let i = 0; i < wIdx.count; i += 3) {
        const a = wIdx.getX(i);
        const b = wIdx.getX(i + 1);
        const c = wIdx.getX(i + 2);
        const avgX = (wPos.getX(a) + wPos.getX(b) + wPos.getX(c)) / 3;
        const avgY = (wPos.getY(a) + wPos.getY(b) + wPos.getY(c)) / 3;
        if (avgX >= -0.01 && Math.hypot(avgX / 0.54, (avgY + 0.08) / 0.72) < 0.96) {
          rightIndices.push(a, b, c);
        }
      }
    }
    const rightWireGeo = new THREE.BufferGeometry();
    rightWireGeo.setAttribute("position", wireBaseGeo.attributes.position.clone());
    rightWireGeo.setIndex(rightIndices);
    wireBaseGeo.dispose();

    const solidMat = new THREE.MeshStandardMaterial({
      map: rgbTex,
      displacementMap: heightTex,
      displacementScale: 0.48,
      roughness: 0.45,
      metalness: 0.18,
    });
    const portraitMesh = new THREE.Mesh(geo, solidMat);
    scene.add(portraitMesh);

    const wireMat = new THREE.MeshBasicMaterial({
      color: "#E0F2FE",
      wireframe: true,
      transparent: true,
      opacity: 0.58,
    });
    const wireOverlay = new THREE.Mesh(rightWireGeo, wireMat);
    wireOverlay.position.z = 0.24;
    scene.add(wireOverlay);

    const ptsMat = new THREE.PointsMaterial({
      color: "#008C96",
      size: 0.026,
      transparent: true,
      opacity: 0.85,
    });
    const ptsCloud = new THREE.Points(geo, ptsMat);
    ptsCloud.visible = false;
    scene.add(ptsCloud);

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      pointer.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      pointer.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    };
    el.addEventListener("pointermove", onMove, { passive: true });

    let rafId = 0;
    let time = 0;
    const tick = () => {
      rafId = requestAnimationFrame(tick);
      time += 0.016;

      const { layer: curLayer, expression: curExpr } = stateRef.current;
      const expObj = EXPRESSIONS.find((e) => e.id === curExpr) ?? EXPRESSIONS[0];

      // Real-time brow, mouth, and jaw expression vertex morphing
      const pAttr = geo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pAttr.count; i++) {
        const x = pAttr.getX(i);
        const by = baseY[i];
        let dy = 0;
        let dz = baseZ[i];
        // Brow region
        if (Math.abs(x) < 0.42 && by > 0.14 && by < 0.34) {
          dy += expObj.browLift * 0.26;
        }
        // Mouth & jaw region
        if (Math.abs(x) < 0.3 && by < -0.1 && by > -0.45) {
          dy -= expObj.jawDrop * 0.28;
          dy += expObj.mouthCurve * (x * x * 1.4);
          dz += expObj.mouthCurve * 0.05;
        }
        pAttr.setY(i, by + dy);
        pAttr.setZ(i, dz);
      }
      pAttr.needsUpdate = true;

      if (curLayer === "rgb") {
        solidMat.map = rgbTex;
        solidMat.needsUpdate = true;
        portraitMesh.visible = true;
        wireOverlay.visible = false;
        ptsCloud.visible = false;
      } else if (curLayer === "depth") {
        solidMat.map = depthTex;
        solidMat.needsUpdate = true;
        portraitMesh.visible = true;
        wireOverlay.visible = false;
        ptsCloud.visible = false;
      } else if (curLayer === "mesh") {
        solidMat.map = rgbTex;
        solidMat.needsUpdate = true;
        portraitMesh.visible = true;
        wireOverlay.visible = true;
        ptsCloud.visible = false;
      } else {
        portraitMesh.visible = false;
        wireOverlay.visible = false;
        ptsCloud.visible = true;
      }

      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;
      const rotY = pointer.x * 0.22 + Math.sin(time * 0.4) * 0.05;
      const rotX = -pointer.y * 0.1;
      portraitMesh.rotation.set(rotX, rotY, 0);
      wireOverlay.rotation.copy(portraitMesh.rotation);
      ptsCloud.rotation.copy(portraitMesh.rotation);

      renderer?.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(rafId);
      el.removeEventListener("pointermove", onMove);
      geo.dispose();
      rightWireGeo.dispose();
      rgbTex.dispose();
      depthTex.dispose();
      heightTex.dispose();
      solidMat.dispose();
      wireMat.dispose();
      ptsMat.dispose();
      renderer?.dispose();
    };
  }, []);

  const scatterPts = useMemo(() => buildSyntheticProjection(projMode), [projMode]);
  const activeStage = PIPELINE_STAGES[pipeIdx];

  return (
    <section className="hairline-t py-14">
      <div className="reading-veil space-y-8 rounded-3xl px-5 py-7 sm:px-8 sm:py-9">
        {/* Reference B Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span className="mt-1 h-12 w-1 rounded-full bg-[var(--accent-cyan)]" aria-hidden="true" />
            <div>
              <h2 className="font-editorial text-4xl font-bold tracking-tight text-[var(--text)] sm:text-[2.6rem]">
                {lang === "fr" ? "Vision multimodale" : "Multimodal Vision"}
              </h2>
              <p className="mt-1 text-base text-[var(--text-muted)]">
                {lang === "fr"
                  ? "Expressions faciales & profondeur monoculaire"
                  : "Facial expressions & monocular depth"}
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] shadow-sm">
            <Database className="h-3.5 w-3.5 text-[var(--accent-teal)]" />
            <span>{lang === "fr" ? "Données synthétiques" : "Synthetic data"}</span>
          </span>
        </div>

        {/* Top Row: Left 3D Face + Single-Row 7 Expression Pills | Right Mode Tabs + RGB/Depth Comparator */}
        <div className="grid items-start gap-8 lg:grid-cols-12">
          <div className="min-w-0 space-y-4 lg:col-span-6">
            <div
              ref={canvasRef}
              className="relative h-[290px] w-full overflow-hidden rounded-2xl border border-[var(--border)] bg-[#DCE3EC]"
            />

            {/* Single-row 7 Expression pills */}
            <div
              role="radiogroup"
              aria-label={lang === "fr" ? "Expressions faciales" : "Facial expressions"}
              className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-1"
            >
              {EXPRESSIONS.map((exp) => {
                const active = expression === exp.id;
                return (
                  <button
                    key={exp.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setExpression(exp.id)}
                    className={`shrink-0 rounded-lg border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                      active
                        ? "border-[var(--accent-teal)] bg-[var(--accent-teal)] text-white shadow-sm"
                        : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                    }`}
                  >
                    {lang === "fr" ? exp.labelFr : exp.labelEn}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="min-w-0 space-y-4 lg:col-span-6">
            {/* 4-segment modality bar */}
            <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1 sm:grid-cols-4">
              {(
                [
                  ["rgb", "RGB"],
                  ["depth", lang === "fr" ? "Profondeur" : "Depth"],
                  ["mesh", lang === "fr" ? "Maillage 3D" : "3D Mesh"],
                  ["pointcloud", lang === "fr" ? "Nuage de points" : "Point Cloud"],
                ] as const
              ).map(([id, label]) => {
                const active = layer === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setLayer(id)}
                    className={`rounded-lg px-2.5 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                      active
                        ? "bg-[var(--accent-teal)] text-white shadow-sm"
                        : "text-[var(--text-secondary)] hover:bg-[var(--bg-soft)]"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Pixel-Aligned RGB / Profondeur split comparator */}
            <div className="relative h-[268px] w-full overflow-hidden rounded-2xl border border-[var(--border)] bg-[#0A1772] shadow-[var(--shadow-soft)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`${mediaPrefix}/synthetic_face_depth.png`}
                alt={lang === "fr" ? "Carte de profondeur synthétique" : "Synthetic depth map"}
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`${mediaPrefix}/synthetic_face_rgb.png`}
                  alt={lang === "fr" ? "Portrait studio RGB synthétique" : "Synthetic RGB studio portrait"}
                  className="h-full w-full object-cover object-center"
                />
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 w-0.5 bg-white/95 shadow"
                style={{ left: `${splitPct}%` }}
              >
                <div className="absolute top-1/2 -left-4 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--border)] bg-white text-xs font-bold text-[#080F2D] shadow-md">
                  ‹ ›
                </div>
              </div>

              <span className="pointer-events-none absolute top-3 left-3 rounded bg-white/90 px-2.5 py-0.5 text-xs font-semibold text-[#080F2D]">
                RGB
              </span>
              <span className="pointer-events-none absolute top-3 right-3 rounded bg-[#080F2D]/80 px-2.5 py-0.5 text-xs font-semibold text-white">
                {lang === "fr" ? "Profondeur" : "Depth"}
              </span>

              <input
                type="range"
                min={10}
                max={90}
                value={splitPct}
                onChange={(e) => setSplitPct(Number(e.target.value))}
                aria-label={lang === "fr" ? "Comparateur RGB et Profondeur" : "RGB and Depth comparator"}
                className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
              />
            </div>
          </div>
        </div>

        {/* Bottom Row: Pipeline multimodal + Projection pédagogique */}
        <div className="hairline-t grid gap-8 pt-8 lg:grid-cols-12">
          <div className="min-w-0 space-y-4 lg:col-span-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <h3 className="font-editorial text-2xl font-bold text-[var(--text)]">
                  {lang === "fr" ? "Pipeline multimodal" : "Multimodal pipeline"}
                </h3>
                <span className="h-[2px] w-10 bg-[var(--accent-cyan)]" aria-hidden="true" />
              </div>

              <button
                type="button"
                onClick={() => setPipePlaying((p) => !p)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)]"
              >
                {pipePlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                <span>{pipePlaying ? "Pause" : lang === "fr" ? "Animer" : "Play"}</span>
              </button>
            </div>

            <div className="flex items-start justify-between gap-1 overflow-x-auto pb-1">
              {PIPELINE_STAGES.map((st, idx) => {
                const active = pipeIdx === idx;
                const Icon = st.Icon;
                return (
                  <React.Fragment key={st.num}>
                    <button
                      type="button"
                      onClick={() => setPipeIdx(idx)}
                      className="group flex min-w-[66px] flex-1 flex-col items-center gap-1.5 text-center"
                    >
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-full border text-xs font-semibold transition-colors ${
                          active
                            ? "border-[var(--accent-teal)] bg-[var(--accent-teal)] text-white"
                            : "border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text-secondary)] group-hover:border-[var(--accent-teal)]"
                        }`}
                      >
                        {st.num}
                      </span>
                      <Icon
                        className={`h-4 w-4 ${
                          active ? "text-[var(--accent-teal)]" : "text-[var(--text-muted)]"
                        }`}
                        aria-hidden="true"
                      />
                      <span
                        className={`text-[11px] leading-tight font-medium ${
                          active ? "text-[var(--accent-teal)]" : "text-[var(--text-secondary)]"
                        }`}
                      >
                        {lang === "fr" ? st.shortFr : st.shortEn}
                      </span>
                    </button>
                    {idx < PIPELINE_STAGES.length - 1 && (
                      <ArrowRight
                        className="mt-2.5 h-3.5 w-3.5 shrink-0 text-[var(--border-strong)]"
                        aria-hidden="true"
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-xs text-[var(--text-secondary)]">
              <span>{lang === "fr" ? activeStage.detailFr : activeStage.detailEn}</span>
              <div className="flex items-center gap-1.5">
                {(["CLIP ViT-L/14", "SigLIP2 B/16"] as const).map((enc) => (
                  <button
                    key={enc}
                    type="button"
                    onClick={() => setEncoder(enc)}
                    className={`rounded px-2 py-0.5 font-mono-tech text-[11px] ${
                      encoder === enc
                        ? "bg-[var(--accent-teal)] text-white"
                        : "bg-[var(--bg-soft)] text-[var(--text-muted)]"
                    }`}
                  >
                    {enc}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="min-w-0 space-y-4 lg:col-span-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <h3 className="font-editorial text-2xl font-bold text-[var(--text)]">
                  {lang === "fr" ? "Projection pédagogique" : "Pedagogical projection"}
                </h3>
                <span className="h-[2px] w-10 bg-[var(--accent-cyan)]" aria-hidden="true" />
              </div>

              <div className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--surface)] p-0.5">
                {(["pca", "umap"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setProjMode(m)}
                    className={`rounded-md px-3 py-1 text-xs font-semibold uppercase transition-colors ${
                      projMode === m
                        ? "bg-[var(--accent-teal)] text-white"
                        : "text-[var(--text-muted)] hover:text-[var(--text)]"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid items-center gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:grid-cols-12">
              <div className="sm:col-span-9">
                <svg viewBox="0 0 288 188" className="h-44 w-full">
                  <line x1="26" y1="16" x2="26" y2="168" stroke="var(--border-strong)" strokeWidth="1.2" />
                  <line x1="26" y1="168" x2="276" y2="168" stroke="var(--border-strong)" strokeWidth="1.2" />
                  {scatterPts.map((pt, idx) => {
                    const isSelected = pt.expr === expression;
                    return (
                      <circle
                        key={idx}
                        cx={pt.x}
                        cy={pt.y}
                        r={isSelected ? 3.5 : 2.4}
                        fill={pt.color}
                        fillOpacity={isSelected ? 0.96 : 0.68}
                      />
                    );
                  })}
                  <text x="150" y="183" textAnchor="middle" fill="var(--text-muted)" fontSize="9">
                    {lang === "fr" ? "Composante 1" : "Component 1"}
                  </text>
                  <text
                    x="11"
                    y="94"
                    textAnchor="middle"
                    transform="rotate(-90 11 94)"
                    fill="var(--text-muted)"
                    fontSize="9"
                  >
                    {lang === "fr" ? "Composante 2" : "Component 2"}
                  </text>
                </svg>
              </div>

              <div className="space-y-1.5 sm:col-span-3">
                {EXPRESSIONS.map((exp) => (
                  <button
                    key={exp.id}
                    type="button"
                    onClick={() => setExpression(exp.id)}
                    className={`flex w-full items-center gap-2 rounded px-1.5 py-0.5 text-left text-[11px] transition-colors ${
                      expression === exp.id
                        ? "bg-[var(--bg-soft)] font-semibold text-[var(--text)]"
                        : "text-[var(--text-muted)] hover:text-[var(--text)]"
                    }`}
                  >
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: exp.color }}
                    />
                    <span>{lang === "fr" ? exp.labelFr : exp.labelEn}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
