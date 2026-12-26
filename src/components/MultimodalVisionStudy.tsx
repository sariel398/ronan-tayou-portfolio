"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Database, Pause, Play } from "lucide-react";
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
    detailFr: "Image visage (FER2013 / Flux isolé)",
    detailEn: "Input face frame (FER2013 / isolated stream)",
  },
  {
    num: 2,
    shortFr: "Détection",
    shortEn: "Detection",
    detailFr: "OpenCV YuNet : détection multi-visages & alignement",
    detailEn: "OpenCV YuNet: multi-face detection & alignment",
  },
  {
    num: 3,
    shortFr: "Encodage",
    shortEn: "Encoding",
    detailFr: "CLIP ViT-L/14 (1 024-D) ou SigLIP2 B/16 (768-D)",
    detailEn: "CLIP ViT-L/14 (1,024-D) or SigLIP2 B/16 (768-D)",
  },
  {
    num: 4,
    shortFr: "Profondeur",
    shortEn: "Depth",
    detailFr: "Depth Pro 2 : 20 descripteurs géométriques de relief",
    detailEn: "Depth Pro 2: 20-D monocular relief descriptors",
  },
  {
    num: 5,
    shortFr: "Fusion & classification",
    shortEn: "Fusion & classifier",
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

function drawComparatorCanvases(
  rgbCanvas: HTMLCanvasElement | null,
  depthCanvas: HTMLCanvasElement | null,
  expr: ExpressionId
) {
  const expObj = EXPRESSIONS.find((e) => e.id === expr) ?? EXPRESSIONS[0];
  const drawFace = (ctx: CanvasRenderingContext2D, isDepth: boolean, W: number, H: number) => {
    ctx.clearRect(0, 0, W, H);
    const bg = ctx.createLinearGradient(0, 0, W, H);
    if (isDepth) {
      bg.addColorStop(0, "#0A1772");
      bg.addColorStop(0.5, "#0D36B2");
      bg.addColorStop(1, "#0B1976");
    } else {
      bg.addColorStop(0, "#CBD5E1");
      bg.addColorStop(0.5, "#E2E8F0");
      bg.addColorStop(1, "#B8C4D4");
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const cx = W / 2;
    const cy = H / 2 - 6;

    // Neck & shoulders
    const neckGrad = ctx.createRadialGradient(cx, cy + 88, 12, cx, cy + 95, 110);
    if (isDepth) {
      neckGrad.addColorStop(0, "#0EA5E9");
      neckGrad.addColorStop(1, "#0E2D92");
    } else {
      neckGrad.addColorStop(0, "#CBD5E1");
      neckGrad.addColorStop(1, "#64748B");
    }
    ctx.fillStyle = neckGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 106, 72, 46, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sculpted head silhouette
    const headGrad = ctx.createRadialGradient(cx - 8, cy - 10, 14, cx, cy, 112);
    if (isDepth) {
      headGrad.addColorStop(0, "#5EEAD4");
      headGrad.addColorStop(0.38, "#06B6D4");
      headGrad.addColorStop(0.75, "#1D4ED8");
      headGrad.addColorStop(1, "#11227A");
    } else {
      headGrad.addColorStop(0, "#F8FAFC");
      headGrad.addColorStop(0.45, "#CBD5E1");
      headGrad.addColorStop(0.82, "#64748B");
      headGrad.addColorStop(1, "#334155");
    }
    ctx.fillStyle = headGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 74, 96, 0, 0, Math.PI * 2);
    ctx.fill();

    // Nose bridge highlight (highest depth relief)
    const noseGrad = ctx.createRadialGradient(cx, cy + 6, 3, cx, cy + 8, 36);
    if (isDepth) {
      noseGrad.addColorStop(0, "#A7F3D0");
      noseGrad.addColorStop(0.5, "#2DD4BF");
      noseGrad.addColorStop(1, "rgba(6, 182, 212, 0)");
    } else {
      noseGrad.addColorStop(0, "rgba(255,255,255,0.92)");
      noseGrad.addColorStop(0.55, "rgba(226,232,240,0.5)");
      noseGrad.addColorStop(1, "rgba(203,213,225,0)");
    }
    ctx.fillStyle = noseGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 6, 16, 34, 0, 0, Math.PI * 2);
    ctx.fill();

    // Brows & Eyes
    const browY = cy - 26 - expObj.browLift * 28;
    ctx.strokeStyle = isDepth ? "#1E3A8A" : "#334155";
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    [-1, 1].forEach((side) => {
      ctx.beginPath();
      ctx.moveTo(cx + side * 14, browY + (side === -1 ? expObj.browLift * 6 : 0));
      ctx.quadraticCurveTo(cx + side * 28, browY - 5, cx + side * 42, browY + 2);
      ctx.stroke();

      // Eye socket
      ctx.fillStyle = isDepth ? "rgba(15, 23, 85, 0.58)" : "rgba(51, 65, 85, 0.45)";
      ctx.beginPath();
      ctx.ellipse(cx + side * 27, cy - 14, 12, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Iris
      ctx.fillStyle = isDepth ? "#0EA5E9" : "#1E293B";
      ctx.beginPath();
      ctx.arc(cx + side * 27, cy - 14, 4.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // Mouth contour reacting to expression
    const mouthY = cy + 44 + expObj.jawDrop * 16;
    ctx.strokeStyle = isDepth ? "#2DD4BF" : "#334155";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 24, mouthY);
    ctx.quadraticCurveTo(cx, mouthY + expObj.mouthCurve * 42, cx + 24, mouthY);
    ctx.stroke();
  };

  if (rgbCanvas) {
    const ctx = rgbCanvas.getContext("2d");
    if (ctx) drawFace(ctx, false, rgbCanvas.width, rgbCanvas.height);
  }
  if (depthCanvas) {
    const ctx = depthCanvas.getContext("2d");
    if (ctx) drawFace(ctx, true, depthCanvas.width, depthCanvas.height);
  }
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
  const rgbCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const depthCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ layer, expression });

  useEffect(() => {
    stateRef.current = { layer, expression };
  }, [layer, expression]);

  useEffect(() => {
    drawComparatorCanvases(rgbCanvasRef.current, depthCanvasRef.current, expression);
  }, [expression]);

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
    const camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 50);
    camera.position.set(0, 0.05, 4.35);

    const ambient = new THREE.AmbientLight("#E2E8F0", 0.75);
    scene.add(ambient);
    const keyLight = new THREE.DirectionalLight("#FFFFFF", 1.8);
    keyLight.position.set(-2.5, 2.2, 3.5);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight("#22D3EE", 1.5);
    rimLight.position.set(2.8, 0.8, 1.8);
    scene.add(rimLight);

    // Sculpted silver 3D face geometry
    const geo = new THREE.SphereGeometry(1.18, 44, 34);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const base = new Float32Array(pos.array.length);

    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i) * 0.86;
      const y = pos.getY(i) * 1.18;
      let z = pos.getZ(i) * 0.88;

      if (z > 0) {
        // Nose bridge relief
        const noseDist = Math.abs(x) / 0.17;
        const noseY = (y - 0.02) / 0.34;
        if (noseDist < 1 && Math.abs(noseY) < 1) {
          z += (1 - noseDist) * (1 - Math.abs(noseY)) * 0.28;
        }
        // Eye sockets
        const eyeL = Math.hypot((x + 0.33) / 0.18, (y - 0.22) / 0.12);
        const eyeR = Math.hypot((x - 0.33) / 0.18, (y - 0.22) / 0.12);
        if (eyeL < 1) z -= (1 - eyeL) * 0.12;
        if (eyeR < 1) z -= (1 - eyeR) * 0.12;
        // Cheekbones
        const cheekL = Math.hypot((x + 0.44) / 0.26, (y + 0.06) / 0.22);
        const cheekR = Math.hypot((x - 0.44) / 0.26, (y + 0.06) / 0.22);
        if (cheekL < 1) z += (1 - cheekL) * 0.09;
        if (cheekR < 1) z += (1 - cheekR) * 0.09;
        // Chin taper
        if (y < -0.55) {
          x *= 0.88;
        }
      }
      pos.setXYZ(i, x, y, z);
    }
    base.set(pos.array);
    geo.computeVertexNormals();

    const solidMat = new THREE.MeshPhysicalMaterial({
      color: "#CBD5E1",
      metalness: 0.42,
      roughness: 0.32,
      clearcoat: 0.25,
    });
    const headMesh = new THREE.Mesh(geo, solidMat);
    scene.add(headMesh);

    // Right-half polygonal wireframe split overlay (matching Reference B!)
    const wireGeo = geo.clone();
    const wireMat = new THREE.MeshBasicMaterial({
      color: "#E0F2FE",
      wireframe: true,
      transparent: true,
      opacity: 0.42,
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    wireMesh.scale.setScalar(1.006);
    scene.add(wireMesh);

    const ptsMat = new THREE.PointsMaterial({
      color: "#22D3EE",
      size: 0.035,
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

      // Morph brow & jaw vertices subtly
      const pAttr = geo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pAttr.count; i++) {
        const bx = base[i * 3];
        const by = base[i * 3 + 1];
        const bz = base[i * 3 + 2];
        let dy = 0;
        if (bz > 0.25 && by > 0.24 && by < 0.48 && Math.abs(bx) < 0.52) {
          dy += expObj.browLift * 0.28;
        }
        if (bz > 0.2 && by < -0.26 && by > -0.68 && Math.abs(bx) < 0.36) {
          dy -= expObj.jawDrop * 0.32;
        }
        pAttr.setY(i, by + dy);
      }
      pAttr.needsUpdate = true;

      if (curLayer === "rgb") {
        solidMat.color.set("#CBD5E1");
        headMesh.visible = true;
        wireMesh.visible = false;
        ptsCloud.visible = false;
      } else if (curLayer === "depth") {
        solidMat.color.set("#0EA5E9");
        headMesh.visible = true;
        wireMesh.visible = false;
        ptsCloud.visible = false;
      } else if (curLayer === "mesh") {
        solidMat.color.set("#CBD5E1");
        headMesh.visible = true;
        wireMesh.visible = true;
        ptsCloud.visible = false;
      } else {
        headMesh.visible = false;
        wireMesh.visible = false;
        ptsCloud.visible = true;
      }

      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;
      const rotY = pointer.x * 0.26 + Math.sin(time * 0.4) * 0.08;
      const rotX = -pointer.y * 0.12;
      headMesh.rotation.set(rotX, rotY, 0);
      wireMesh.rotation.copy(headMesh.rotation);
      ptsCloud.rotation.copy(headMesh.rotation);

      renderer?.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(rafId);
      el.removeEventListener("pointermove", onMove);
      geo.dispose();
      wireGeo.dispose();
      solidMat.dispose();
      wireMat.dispose();
      ptsMat.dispose();
      renderer?.dispose();
    };
  }, []);

  const scatterPts = useMemo(() => buildSyntheticProjection(projMode), [projMode]);
  const activeStage = PIPELINE_STAGES[pipeIdx];

  return (
    <section className="hairline-t py-16">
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

        {/* Top Row: Left 3D Face + 7 Expression Pills | Right Mode Tabs + RGB/Depth Comparator */}
        <div className="grid items-start gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <div
              ref={canvasRef}
              className="relative h-[280px] w-full overflow-hidden rounded-2xl border border-[var(--border)] bg-gradient-to-b from-[#0C1D3D] via-[#142F5C] to-[#0B1733]"
            />

            {/* 7 Expression pills */}
            <div
              role="radiogroup"
              aria-label={lang === "fr" ? "Expressions faciales" : "Facial expressions"}
              className="flex flex-wrap items-center gap-2"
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
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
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

          <div className="space-y-4 lg:col-span-6">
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
                    className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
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

            {/* Interactive RGB / Profondeur split comparator */}
            <div className="relative h-[252px] w-full overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-soft)]">
              <canvas
                ref={depthCanvasRef}
                width={520}
                height={252}
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ width: `${splitPct}%` }}
              >
                <canvas
                  ref={rgbCanvasRef}
                  width={520}
                  height={252}
                  className="h-full w-[520px] max-w-none object-cover"
                />
              </div>

              {/* Divider + Handle */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 w-0.5 bg-white/95 shadow"
                style={{ left: `${splitPct}%` }}
              >
                <div className="absolute top-1/2 -left-4 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--border)] bg-white text-xs font-bold text-[#080F2D] shadow-md">
                  ‹ ›
                </div>
              </div>

              <span className="pointer-events-none absolute top-3 left-3 rounded bg-white/85 px-2 py-0.5 text-xs font-semibold text-[#080F2D]">
                RGB
              </span>
              <span className="pointer-events-none absolute top-3 right-3 rounded bg-[#080F2D]/75 px-2 py-0.5 text-xs font-semibold text-white">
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
          {/* 5-stage horizontal pipeline */}
          <div className="space-y-4 lg:col-span-6">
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

            <div className="grid grid-cols-5 gap-2">
              {PIPELINE_STAGES.map((st, idx) => {
                const active = pipeIdx === idx;
                return (
                  <button
                    key={st.num}
                    type="button"
                    onClick={() => setPipeIdx(idx)}
                    className="group flex flex-col items-center gap-2 text-center"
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
                    <span
                      className={`text-[11px] leading-tight font-medium ${
                        active ? "text-[var(--accent-teal)]" : "text-[var(--text-secondary)]"
                      }`}
                    >
                      {lang === "fr" ? st.shortFr : st.shortEn}
                    </span>
                  </button>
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

          {/* PCA / UMAP Pedagogical Scatter */}
          <div className="space-y-4 lg:col-span-6">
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
