"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Box, Database, GitBranch, Image as ImageIcon, Layers, Pause, Play, ScanFace } from "lucide-react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { ParticleWave } from "@/components/ParticleWave";
import { assetPath } from "@/lib/assetPath";

type VisionLayer = "rgb" | "depth" | "mesh" | "pointcloud";
type ExpressionId = "Neutral" | "Happy" | "Surprise" | "Sad" | "Angry" | "Fear" | "Disgust";
type CompareMode = "slider" | "side";

const EXPRESSIONS: Array<{
  id: ExpressionId;
  labelFr: string;
  labelEn: string;
  color: string;
  browLift: number;
  browPinch: number;
  eyeSquint: number;
  mouthCurve: number;
  jawDrop: number;
  lipPress: number;
}> = [
  { id: "Neutral", labelFr: "Neutre", labelEn: "Neutral", color: "#008C96", browLift: 0.0, browPinch: 0.0, eyeSquint: 0.0, mouthCurve: 0.0, jawDrop: 0.0, lipPress: 0.0 },
  { id: "Happy", labelFr: "Joie", labelEn: "Happy", color: "#0EA5E9", browLift: 0.08, browPinch: 0.0, eyeSquint: 0.25, mouthCurve: 0.34, jawDrop: 0.08, lipPress: 0.0 },
  { id: "Surprise", labelFr: "Surprise", labelEn: "Surprise", color: "#14B8A6", browLift: 0.34, browPinch: 0.0, eyeSquint: -0.25, mouthCurve: 0.04, jawDrop: 0.42, lipPress: 0.0 },
  { id: "Sad", labelFr: "Tristesse", labelEn: "Sad", color: "#2353C6", browLift: -0.14, browPinch: 0.22, eyeSquint: 0.12, mouthCurve: -0.28, jawDrop: 0.02, lipPress: 0.05 },
  { id: "Angry", labelFr: "Colère", labelEn: "Angry", color: "#4338CA", browLift: -0.26, browPinch: 0.36, eyeSquint: 0.32, mouthCurve: -0.18, jawDrop: 0.03, lipPress: 0.25 },
  { id: "Fear", labelFr: "Peur", labelEn: "Fear", color: "#6D28D9", browLift: 0.26, browPinch: 0.24, eyeSquint: -0.22, mouthCurve: -0.22, jawDrop: 0.28, lipPress: 0.0 },
  { id: "Disgust", labelFr: "Dégoût", labelEn: "Disgust", color: "#7C3AED", browLift: -0.16, browPinch: 0.28, eyeSquint: 0.34, mouthCurve: -0.14, jawDrop: 0.1, lipPress: 0.18 },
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

const DEPTH_VERT = `
  varying float vZ;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vZ = position.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const DEPTH_FRAG = `
  varying float vZ;
  void main() {
    // Frontal LeePerrySmith.glb spans z ~ 0.45 (cheeks/ears) to z ~ 2.60 (nose tip)
    float t = clamp((vZ - 0.45) / 2.15, 0.0, 1.0);
    vec3 c0 = vec3(0.031, 0.078, 0.431); // #08146E deep indigo
    vec3 c1 = vec3(0.114, 0.306, 0.847); // #1D4ED8 cobalt
    vec3 c2 = vec3(0.024, 0.714, 0.831); // #06B6D4 cyan
    vec3 c3 = vec3(0.369, 0.918, 0.831); // #5EEAD4 mint nose tip
    vec3 col = t < 0.34
      ? mix(c0, c1, t / 0.34)
      : t < 0.72
      ? mix(c1, c2, (t - 0.34) / 0.38)
      : mix(c2, c3, (t - 0.72) / 0.28);
    gl_FragColor = vec4(col, 1.0);
  }
`;

function buildSyntheticProjection(mode: "pca" | "umap") {
  const pts: Array<{ x: number; y: number; expr: ExpressionId; color: string }> = [];
  const centers: Array<[number, number]> =
    mode === "umap"
      ? [
          [82, 46],
          [160, 40],
          [228, 62],
          [52, 130],
          [128, 136],
          [194, 114],
          [238, 148],
        ]
      : [
          [98, 68],
          [148, 62],
          [186, 86],
          [86, 112],
          [134, 122],
          [172, 108],
          [202, 134],
        ];

  EXPRESSIONS.forEach((exp, cIdx) => {
    const [cx, cy] = centers[cIdx];
    const spread = mode === "umap" ? 16 : 24;
    for (let k = 0; k < 20; k++) {
      const s1 = Math.sin((cIdx + 1) * 13.7 + k * 7.3);
      const s2 = Math.cos((cIdx + 1) * 9.1 + k * 11.9);
      pts.push({
        x: Math.max(24, Math.min(282, cx + s1 * spread)),
        y: Math.max(18, Math.min(168, cy + s2 * (spread * 0.74))),
        expr: exp.id,
        color: exp.color,
      });
    }
  });
  return pts;
}

/** Smoothly deform frontal facial vertices of LeePerrySmith.glb for the 7 expressions. */
function gauss(d: number, s: number) {
  const u = d / s;
  return Math.exp(-(u * u));
}

function applyExpressionMorph(
  posAttr: THREE.BufferAttribute,
  base: Float32Array,
  exp: (typeof EXPRESSIONS)[number]
) {
  for (let i = 0; i < posAttr.count; i++) {
    const bx = base[i * 3];
    const by = base[i * 3 + 1];
    const bz = base[i * 3 + 2];
    if (bz < 0.15) {
      posAttr.setXYZ(i, bx, by, bz);
      continue;
    }

    let dx = 0;
    let dy = 0;
    let dz = 0;

    // Brow ridge & forehead (y ~ 1.7..2.5, |x| < 1.55)
    const browW = gauss(by - 2.05, 0.42) * gauss(bx, 1.45);
    dy += browW * exp.browLift * 0.55;
    dx -= Math.sign(bx) * browW * exp.browPinch * 0.22 * (1 - Math.min(1, Math.abs(bx) / 1.2));

    // Eyelids & squint (y ~ 1.45..1.85, |x| ~ 0.3..1.25)
    const eyeW = gauss(by - 1.65, 0.22) * gauss(Math.abs(bx) - 0.75, 0.45);
    dy -= eyeW * exp.eyeSquint * 0.14;

    // Cheekbones (y ~ 0.7..1.35, |x| ~ 0.6..1.6)
    const cheekW = gauss(by - 0.95, 0.45) * gauss(Math.abs(bx) - 1.1, 0.55);
    dz += cheekW * Math.max(0, exp.mouthCurve) * 0.22;
    dy += cheekW * Math.max(0, exp.mouthCurve) * 0.12;

    // Mouth corners & lips (y ~ -0.15..0.55, |x| < 1.05)
    const cornerW = gauss(by - 0.15, 0.34) * gauss(Math.abs(bx) - 0.62, 0.42);
    dy += cornerW * exp.mouthCurve * 0.48;
    dx += Math.sign(bx) * cornerW * Math.max(0, exp.mouthCurve) * 0.22;

    // Lower jaw & chin (y < 0.18, |x| < 1.45)
    if (by < 0.18) {
      const jawT = Math.min(1, (0.18 - by) / 1.8) * gauss(bx, 1.45);
      dy -= jawT * exp.jawDrop * 0.58;
      dz -= jawT * exp.jawDrop * 0.14;
      dy += jawT * exp.lipPress * 0.12;
    }

    posAttr.setXYZ(i, bx + dx, by + dy, bz + dz);
  }
  posAttr.needsUpdate = true;
}

export default function MultimodalVisionStudy({
  lang,
  theme = "light",
}: {
  lang: "fr" | "en";
  theme?: "light" | "dark";
}) {
  const [layer, setLayer] = useState<VisionLayer>("mesh");
  const [encoder, setEncoder] = useState<"CLIP ViT-L/14" | "SigLIP2 B/16">("CLIP ViT-L/14");
  const [expression, setExpression] = useState<ExpressionId>("Neutral");
  const [splitPct, setSplitPct] = useState(50);
  const [compareMode, setCompareMode] = useState<CompareMode>("slider");
  const [projMode, setProjMode] = useState<"pca" | "umap">("umap");
  const [pipeIdx, setPipeIdx] = useState(3);
  const [pipePlaying, setPipePlaying] = useState(false);
  const [modelLoaded, setModelLoaded] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const rgbCompRef = useRef<HTMLCanvasElement | null>(null);
  const depthCompRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ layer, expression });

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
    const el = stageRef.current;
    if (!el) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let compRenderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
      compRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    } catch {
      return;
    }

    const w = el.clientWidth || 580;
    const h = el.clientHeight || 390;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h);
    renderer.setClearColor(0x000000, 0);
    el.innerHTML = "";
    el.appendChild(renderer.domElement);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";

    const compW = 540;
    const compH = 340;
    compRenderer.setPixelRatio(1);
    compRenderer.setSize(compW, compH);

    // Main interactive 3D stage scene (transparent background, seamless on page!)
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(29, w / h, 0.1, 50);
    camera.position.set(0, 0.95, 9.6);
    camera.lookAt(0, 0.95, 0);

    scene.add(new THREE.AmbientLight("#E2E8F0", 0.85));
    const keyLight = new THREE.DirectionalLight("#FFFFFF", 2.1);
    keyLight.position.set(-4.2, 3.0, 5.5);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight("#93C5FD", 0.95);
    fillLight.position.set(3.5, 1.0, 4.0);
    scene.add(fillLight);
    const rimCyan = new THREE.DirectionalLight("#22D3EE", 2.3);
    rimCyan.position.set(-3.8, 0.8, -1.2);
    scene.add(rimCyan);

    // Locked frontal comparator scene (same deformed 3D geometry -> 100% aligned RGB + Depth!)
    const compScene = new THREE.Scene();
    const compCam = new THREE.PerspectiveCamera(28, compW / compH, 0.1, 50);
    compCam.position.set(0, 0.95, 9.35);
    compCam.lookAt(0, 0.95, 0);
    compScene.add(new THREE.AmbientLight("#E2E8F0", 0.9));
    const cKey = new THREE.DirectionalLight("#FFFFFF", 2.0);
    cKey.position.set(-3.8, 2.8, 5.5);
    compScene.add(cKey);
    const cRim = new THREE.DirectionalLight("#22D3EE", 1.5);
    cRim.position.set(3.6, 0.6, 2.5);
    compScene.add(cRim);

    const silverMat = new THREE.MeshPhysicalMaterial({
      color: "#C4CEDB",
      metalness: 0.48,
      roughness: 0.3,
      clearcoat: 0.25,
    });
    const depthMat = new THREE.ShaderMaterial({
      vertexShader: DEPTH_VERT,
      fragmentShader: DEPTH_FRAG,
    });
    const wireMat = new THREE.MeshBasicMaterial({
      color: "#E0F2FE",
      wireframe: true,
      transparent: true,
      opacity: 0.48,
    });
    const ptsMat = new THREE.PointsMaterial({
      color: "#008C96",
      size: 0.045,
      transparent: true,
      opacity: 0.9,
    });

    let activeGeo: THREE.BufferGeometry | null = null;
    let rightWireGeo: THREE.BufferGeometry | null = null;
    let baseCoords: Float32Array | null = null;
    let headMesh: THREE.Mesh | null = null;
    let wireMesh: THREE.Mesh | null = null;
    let ptsCloud: THREE.Points | null = null;
    let compMesh: THREE.Mesh | null = null;
    let lastRenderedExpr: ExpressionId | null = null;
    let disposed = false;

    const renderComparators = () => {
      if (!compRenderer || !compMesh) return;
      const rgbC = rgbCompRef.current;
      const depthC = depthCompRef.current;
      if (rgbC) {
        compRenderer.setClearColor(0xD8E0EC, 1);
        compMesh.material = silverMat;
        compRenderer.render(compScene, compCam);
        const ctx = rgbC.getContext("2d");
        if (ctx) {
          ctx.clearRect(0, 0, rgbC.width, rgbC.height);
          ctx.drawImage(compRenderer.domElement, 0, 0, rgbC.width, rgbC.height);
        }
      }
      if (depthC) {
        compRenderer.setClearColor(0x08146E, 1);
        compMesh.material = depthMat;
        compRenderer.render(compScene, compCam);
        const ctx = depthC.getContext("2d");
        if (ctx) {
          ctx.clearRect(0, 0, depthC.width, depthC.height);
          ctx.drawImage(compRenderer.domElement, 0, 0, depthC.width, depthC.height);
        }
      }
    };

    const loader = new GLTFLoader();
    loader.load(assetPath("/models/lee_perry_smith.glb"), (gltf) => {
      if (disposed) return;
      let loadedGeo: THREE.BufferGeometry | null = null;
      gltf.scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh && !loadedGeo) {
          loadedGeo = (obj as THREE.Mesh).geometry.clone();
        }
      });
      if (!loadedGeo) return;

      const geoRef: THREE.BufferGeometry = loadedGeo;
      activeGeo = geoRef;
      const pos = geoRef.attributes.position as THREE.BufferAttribute;
      baseCoords = new Float32Array(pos.array.length);
      baseCoords.set(pos.array);

      // Build right-half-only triangulated wireframe index buffer (x >= 0) sharing the live deformed position attribute!
      const srcIdx = geoRef.index;
      const rightIdx: number[] = [];
      if (srcIdx) {
        for (let i = 0; i < srcIdx.count; i += 3) {
          const a = srcIdx.getX(i);
          const b = srcIdx.getX(i + 1);
          const c = srcIdx.getX(i + 2);
          const avgX = (pos.getX(a) + pos.getX(b) + pos.getX(c)) / 3;
          if (avgX >= -0.04) rightIdx.push(a, b, c);
        }
      }
      rightWireGeo = new THREE.BufferGeometry();
      rightWireGeo.setAttribute("position", pos);
      rightWireGeo.setIndex(rightIdx);

      headMesh = new THREE.Mesh(geoRef, silverMat);
      scene.add(headMesh);

      wireMesh = new THREE.Mesh(rightWireGeo, wireMat);
      wireMesh.scale.setScalar(1.004);
      scene.add(wireMesh);

      ptsCloud = new THREE.Points(geoRef, ptsMat);
      ptsCloud.visible = false;
      scene.add(ptsCloud);

      compMesh = new THREE.Mesh(geoRef, silverMat);
      compScene.add(compMesh);

      setModelLoaded(true);
      renderComparators();
    });

    const pointer = { x: 0, y: 0, tx: 0, ty: 0, dragging: false, dragYaw: 0, lastX: 0 };
    const onDown = (e: PointerEvent) => {
      pointer.dragging = true;
      pointer.lastX = e.clientX;
    };
    const onUp = () => {
      pointer.dragging = false;
    };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      if (pointer.dragging) {
        pointer.dragYaw = Math.max(-0.85, Math.min(0.85, pointer.dragYaw + (e.clientX - pointer.lastX) * 0.008));
        pointer.lastX = e.clientX;
      }
      pointer.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      pointer.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    };
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    el.addEventListener("pointermove", onMove, { passive: true });

    const onResize = () => {
      if (!el || !renderer) return;
      const nw = el.clientWidth || 580;
      const nh = el.clientHeight || 390;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", onResize);

    let inView = true;
    const io = new IntersectionObserver((entries) => {
      inView = entries[0]?.isIntersecting ?? true;
    });
    io.observe(el);

    let rafId = 0;
    let time = 0;
    const tick = () => {
      rafId = requestAnimationFrame(tick);
      if (!inView || document.hidden) return;
      time += 0.016;

      const { layer: curLayer, expression: curExpr } = stateRef.current;

      if (activeGeo && baseCoords && headMesh && wireMesh && ptsCloud) {
        if (lastRenderedExpr !== curExpr) {
          lastRenderedExpr = curExpr;
          const expObj = EXPRESSIONS.find((e) => e.id === curExpr) ?? EXPRESSIONS[0];
          applyExpressionMorph(activeGeo.attributes.position as THREE.BufferAttribute, baseCoords, expObj);
          activeGeo.computeVertexNormals();
          renderComparators();
        }

        if (curLayer === "rgb") {
          headMesh.material = silverMat;
          headMesh.visible = true;
          wireMesh.visible = false;
          ptsCloud.visible = false;
        } else if (curLayer === "depth") {
          headMesh.material = depthMat;
          headMesh.visible = true;
          wireMesh.visible = false;
          ptsCloud.visible = false;
        } else if (curLayer === "mesh") {
          headMesh.material = silverMat;
          headMesh.visible = true;
          wireMesh.visible = true;
          ptsCloud.visible = false;
        } else {
          headMesh.visible = false;
          wireMesh.visible = false;
          ptsCloud.visible = true;
        }

        pointer.x += (pointer.tx - pointer.x) * 0.07;
        pointer.y += (pointer.ty - pointer.y) * 0.07;
        const rotY = pointer.dragYaw + pointer.x * 0.24 + Math.sin(time * 0.45) * 0.06;
        const rotX = -pointer.y * 0.1;
        headMesh.rotation.set(rotX, rotY, 0);
        wireMesh.rotation.copy(headMesh.rotation);
        ptsCloud.rotation.copy(headMesh.rotation);
      }

      renderer?.render(scene, camera);
    };
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      io.disconnect();
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
      activeGeo?.dispose();
      rightWireGeo?.dispose();
      silverMat.dispose();
      depthMat.dispose();
      wireMat.dispose();
      ptsMat.dispose();
      renderer?.dispose();
      compRenderer?.dispose();
    };
  }, []);

  const scatterPts = useMemo(() => buildSyntheticProjection(projMode), [projMode]);
  const activeStage = PIPELINE_STAGES[pipeIdx];

  return (
    <section className="hairline-t relative py-6">
      <div className="relative space-y-5">
        {/* Reference B Header with ParticleWave */}
        <div className="relative flex flex-wrap items-start justify-between gap-4 overflow-hidden pb-2">
          <ParticleWave
            theme={theme}
            className="absolute inset-y-0 right-0 h-full w-full lg:w-3/5"
            strands={13}
            centerY={0.48}
            amplitude={0.34}
            fadeStart={0.1}
            intensity={0.95}
          />

          <div className="relative flex items-start gap-4">
            <span className="mt-1 h-14 w-1 rounded-full bg-[var(--accent-cyan)]" aria-hidden="true" />
            <div>
              <h2 className="font-editorial text-[2.4rem] leading-none font-bold tracking-tight text-[var(--text)] sm:text-[3.1rem]">
                {lang === "fr" ? "Vision multimodale" : "Multimodal Vision"}
              </h2>
              <p className="mt-1.5 text-[17px] text-[var(--text-muted)]">
                {lang === "fr"
                  ? "Expressions faciales & profondeur monoculaire"
                  : "Facial expressions & monocular depth"}
              </p>
            </div>
          </div>

          <span className="relative inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-[13px] font-medium text-[var(--text-secondary)] shadow-sm">
            <Database className="h-4 w-4 text-[var(--accent-teal)]" />
            <span>{lang === "fr" ? "Données synthétiques" : "Synthetic data"}</span>
          </span>
        </div>

        {/* Top Row: Left Seamless 3D Head + Single-Row 7 Expressions | Right Modality Tabs + Aligned RGB/Depth */}
        <div className="grid items-start gap-8 lg:grid-cols-12">
          <div className="min-w-0 space-y-3 lg:col-span-6">
            <div
              ref={stageRef}
              aria-label={lang === "fr" ? "Modèle facial 3D interactif (glisser pour pivoter)" : "Interactive 3D head mesh (drag to rotate)"}
              className="relative h-[290px] w-full cursor-grab active:cursor-grabbing sm:h-[320px]"
            />

            {/* Single-row 7 Expression pills */}
            <div
              role="radiogroup"
              aria-label={lang === "fr" ? "Expressions faciales" : "Facial expressions"}
              className="flex flex-nowrap items-center justify-between gap-2 overflow-x-auto pb-1"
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
                    className={`h-9 shrink-0 rounded-lg border px-3.5 text-[13px] font-medium whitespace-nowrap transition-colors ${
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

          <div className="min-w-0 space-y-3 lg:col-span-6">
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
                    className={`h-9 rounded-lg px-3 text-[13px] font-medium whitespace-nowrap transition-colors ${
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

            {/* Comparator (Slider OR Side-by-Side) rendered from the exact same 3D geometry */}
            {compareMode === "slider" ? (
              <div className="relative h-[256px] w-full overflow-hidden rounded-2xl border border-[var(--border)] bg-[#08146E] shadow-[var(--shadow-soft)]">
                <canvas
                  ref={depthCompRef}
                  width={540}
                  height={300}
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div
                  className="absolute inset-0 overflow-hidden"
                  style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
                >
                  <canvas
                    ref={rgbCompRef}
                    width={540}
                    height={300}
                    className="h-full w-full object-cover"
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
            ) : (
              <div className="grid h-[256px] grid-cols-2 gap-3">
                <div className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[#D8E0EC]">
                  <canvas ref={rgbCompRef} width={270} height={300} className="h-full w-full object-cover" />
                  <span className="absolute top-3 left-3 rounded bg-white/90 px-2.5 py-0.5 text-xs font-semibold text-[#080F2D]">
                    RGB
                  </span>
                </div>
                <div className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[#08146E]">
                  <canvas ref={depthCompRef} width={270} height={300} className="h-full w-full object-cover" />
                  <span className="absolute top-3 right-3 rounded bg-[#080F2D]/80 px-2.5 py-0.5 text-xs font-semibold text-white">
                    {lang === "fr" ? "Profondeur" : "Depth"}
                  </span>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
              <span>
                {modelLoaded
                  ? lang === "fr"
                    ? "Maillage 3D CC-BY-3.0 Lee Perry-Smith (9 279 sommets) · Glisser pour pivoter"
                    : "3D Scan CC-BY-3.0 Lee Perry-Smith (9,279 vertices) · Drag to rotate"
                  : lang === "fr"
                  ? "Chargement du modèle 3D…"
                  : "Loading 3D head mesh…"}
              </span>
              <div className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--surface)] p-0.5">
                <button
                  type="button"
                  onClick={() => setCompareMode("slider")}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium ${
                    compareMode === "slider"
                      ? "bg-[var(--accent-teal)] text-white"
                      : "text-[var(--text-muted)]"
                  }`}
                >
                  {lang === "fr" ? "Curseur superposé" : "Overlay slider"}
                </button>
                <button
                  type="button"
                  onClick={() => setCompareMode("side")}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium ${
                    compareMode === "side"
                      ? "bg-[var(--accent-teal)] text-white"
                      : "text-[var(--text-muted)]"
                  }`}
                >
                  {lang === "fr" ? "Côte à côte" : "Side by side"}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Row: Frameless Pipeline multimodal + Enlarged Projection pédagogique */}
        <div className="hairline-t grid gap-8 pt-5 lg:grid-cols-12">
          <div className="min-w-0 space-y-5 lg:col-span-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <h3 className="font-editorial text-[1.75rem] font-bold text-[var(--text)]">
                  {lang === "fr" ? "Pipeline multimodal" : "Multimodal pipeline"}
                </h3>
                <span className="h-[2px] w-14 bg-[var(--accent-cyan)]" aria-hidden="true" />
              </div>

              <button
                type="button"
                onClick={() => setPipePlaying((p) => !p)}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--text-secondary)]"
              >
                {pipePlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{pipePlaying ? "Pause" : lang === "fr" ? "Animer" : "Play"}</span>
              </button>
            </div>

            <div className="flex items-start justify-between gap-1.5 overflow-x-auto pb-1">
              {PIPELINE_STAGES.map((st, idx) => {
                const active = pipeIdx === idx;
                const Icon = st.Icon;
                return (
                  <React.Fragment key={st.num}>
                    <button
                      type="button"
                      onClick={() => setPipeIdx(idx)}
                      className="group flex min-w-[74px] flex-1 flex-col items-center gap-2.5 text-center"
                    >
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-full border text-sm font-semibold transition-colors ${
                          active
                            ? "border-[var(--accent-teal)] bg-[var(--accent-teal)] text-white shadow-sm"
                            : "border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text-secondary)] group-hover:border-[var(--accent-teal)]"
                        }`}
                      >
                        {st.num}
                      </span>
                      <Icon
                        className={`h-8 w-8 stroke-[1.6] ${
                          active ? "text-[var(--accent-teal)]" : "text-[var(--text)]"
                        }`}
                        aria-hidden="true"
                      />
                      <span
                        className={`text-[13px] leading-tight font-medium ${
                          active ? "font-semibold text-[var(--accent-teal)]" : "text-[var(--text-secondary)]"
                        }`}
                      >
                        {lang === "fr" ? st.shortFr : st.shortEn}
                      </span>
                    </button>
                    {idx < PIPELINE_STAGES.length - 1 && (
                      <ArrowRight
                        className="mt-12 h-4 w-4 shrink-0 text-[var(--text-muted)]"
                        aria-hidden="true"
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[13px] text-[var(--text-secondary)]">
              <span>{lang === "fr" ? activeStage.detailFr : activeStage.detailEn}</span>
              <div className="flex items-center gap-1.5">
                {(["CLIP ViT-L/14", "SigLIP2 B/16"] as const).map((enc) => (
                  <button
                    key={enc}
                    type="button"
                    onClick={() => setEncoder(enc)}
                    className={`rounded-md px-2.5 py-1 font-mono-tech text-xs ${
                      encoder === enc
                        ? "bg-[var(--accent-teal)] text-white"
                        : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)]"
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
              <div className="flex items-center gap-3.5">
                <h3 className="font-editorial text-[1.75rem] font-bold text-[var(--text)]">
                  {lang === "fr" ? "Projection pédagogique" : "Pedagogical projection"}
                </h3>
                <span className="h-[2px] w-14 bg-[var(--accent-cyan)]" aria-hidden="true" />
              </div>

              <div className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--surface)] p-0.5">
                {(["pca", "umap"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setProjMode(m)}
                    className={`rounded-md px-3.5 py-1.5 text-xs font-semibold uppercase transition-colors ${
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

            <div className="grid items-center gap-4 sm:grid-cols-12">
              <div className="sm:col-span-9">
                <svg viewBox="0 0 300 188" className="h-52 w-full">
                  <line x1="28" y1="12" x2="28" y2="168" stroke="var(--text-muted)" strokeWidth="1.2" />
                  <line x1="28" y1="168" x2="290" y2="168" stroke="var(--text-muted)" strokeWidth="1.2" />
                  {scatterPts.map((pt, idx) => {
                    const isSelected = pt.expr === expression;
                    return (
                      <circle
                        key={idx}
                        cx={pt.x}
                        cy={pt.y}
                        r={isSelected ? 3.6 : 2.5}
                        fill={pt.color}
                        fillOpacity={isSelected ? 0.96 : 0.72}
                      />
                    );
                  })}
                  <text x="158" y="184" textAnchor="middle" fill="var(--text-secondary)" fontSize="10" fontWeight="500">
                    {lang === "fr" ? "Composante 1" : "Component 1"}
                  </text>
                  <text
                    x="12"
                    y="92"
                    textAnchor="middle"
                    transform="rotate(-90 12 92)"
                    fill="var(--text-secondary)"
                    fontSize="10"
                    fontWeight="500"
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
                    className={`flex w-full items-center gap-2 rounded px-2 py-1 text-left text-xs transition-colors ${
                      expression === exp.id
                        ? "bg-[var(--bg-soft)] font-semibold text-[var(--text)]"
                        : "text-[var(--text-secondary)] hover:text-[var(--text)]"
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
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
