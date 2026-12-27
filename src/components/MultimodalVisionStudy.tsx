"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Box, Database, GitBranch, Image as ImageIcon, Layers, Pause, Play, RotateCcw, ScanFace } from "lucide-react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { KTX2Loader } from "three/examples/jsm/loaders/KTX2Loader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { ParticleWave } from "@/components/ParticleWave";
import { assetPath } from "@/lib/assetPath";

type VisionLayer = "rgb" | "depth" | "mesh" | "pointcloud";
type ExpressionId = "Neutral" | "Happy" | "Surprise" | "Sad" | "Angry" | "Fear" | "Disgust";
type CompareMode = "side" | "slider";

const EXPRESSIONS: Array<{
  id: ExpressionId;
  labelFr: string;
  labelEn: string;
  color: string;
  targets: Record<string, number>;
}> = [
  {
    id: "Neutral",
    labelFr: "Neutre",
    labelEn: "Neutral",
    color: "#008C96",
    targets: {},
  },
  {
    id: "Happy",
    labelFr: "Joie",
    labelEn: "Happy",
    color: "#0EA5E9",
    targets: {
      mouthSmile_L: 0.85,
      mouthSmile_R: 0.85,
      cheekSquint_L: 0.55,
      cheekSquint_R: 0.55,
      eyeSquint_L: 0.28,
      eyeSquint_R: 0.28,
      jawOpen: 0.14,
      browOuterUp_L: 0.15,
      browOuterUp_R: 0.15,
    },
  },
  {
    id: "Surprise",
    labelFr: "Surprise",
    labelEn: "Surprise",
    color: "#14B8A6",
    targets: {
      browInnerUp: 0.85,
      browOuterUp_L: 0.8,
      browOuterUp_R: 0.8,
      eyeWide_L: 0.78,
      eyeWide_R: 0.78,
      jawOpen: 0.58,
      mouthFunnel: 0.22,
    },
  },
  {
    id: "Sad",
    labelFr: "Tristesse",
    labelEn: "Sad",
    color: "#2353C6",
    targets: {
      browInnerUp: 0.72,
      browDown_L: 0.22,
      browDown_R: 0.22,
      mouthFrown_L: 0.78,
      mouthFrown_R: 0.78,
      mouthPress_L: 0.25,
      mouthPress_R: 0.25,
    },
  },
  {
    id: "Angry",
    labelFr: "Colère",
    labelEn: "Angry",
    color: "#4338CA",
    targets: {
      browDown_L: 0.9,
      browDown_R: 0.9,
      eyeSquint_L: 0.55,
      eyeSquint_R: 0.55,
      noseSneer_L: 0.45,
      noseSneer_R: 0.45,
      mouthFrown_L: 0.45,
      mouthFrown_R: 0.45,
      mouthPress_L: 0.65,
      mouthPress_R: 0.65,
    },
  },
  {
    id: "Fear",
    labelFr: "Peur",
    labelEn: "Fear",
    color: "#6D28D9",
    targets: {
      browInnerUp: 0.82,
      browOuterUp_L: 0.52,
      browOuterUp_R: 0.52,
      eyeWide_L: 0.85,
      eyeWide_R: 0.85,
      mouthStretch_L: 0.62,
      mouthStretch_R: 0.62,
      jawOpen: 0.36,
    },
  },
  {
    id: "Disgust",
    labelFr: "Dégoût",
    labelEn: "Disgust",
    color: "#7C3AED",
    targets: {
      noseSneer_L: 0.88,
      noseSneer_R: 0.88,
      browDown_L: 0.52,
      browDown_R: 0.52,
      eyeSquint_L: 0.48,
      eyeSquint_R: 0.48,
      mouthUpperUp_L: 0.62,
      mouthUpperUp_R: 0.62,
      mouthFrown_L: 0.4,
      mouthFrown_R: 0.4,
    },
  },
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

// Camera-space linear depth shader supporting morphTargets cleanly via Three.js shader chunks
const DEPTH_VERT = `
  #include <common>
  #include <morphtarget_pars_vertex>
  varying float vViewZ;
  void main() {
    #include <begin_vertex>
    #include <morphtarget_vertex>
    vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0);
    vViewZ = -mvPosition.z;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const DEPTH_FRAG = `
  uniform float uNearZ;
  uniform float uFarZ;
  varying float vViewZ;
  void main() {
    // 1.0 = closest (nose tip), 0.0 = farthest (ears / perimeter)
    float t = clamp((uFarZ - vViewZ) / max(0.01, uFarZ - uNearZ), 0.0, 1.0);
    vec3 c0 = vec3(0.039, 0.098, 0.184); // #0a192f deep midnight navy (far)
    vec3 c1 = vec3(0.043, 0.235, 0.365); // #0b3c5d marine blue (mid)
    vec3 c2 = vec3(0.020, 0.560, 0.670); // transitional cyan-teal
    vec3 c3 = vec3(0.000, 0.824, 0.827); // #00d2d3 luminous turquoise (near)
    vec3 col = t < 0.32
      ? mix(c0, c1, t / 0.32)
      : t < 0.70
      ? mix(c1, c2, (t - 0.32) / 0.38)
      : mix(c2, c3, (t - 0.70) / 0.30);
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
  const [compareMode, setCompareMode] = useState<CompareMode>("side");
  const [projMode, setProjMode] = useState<"pca" | "umap">("umap");
  const [pipeIdx, setPipeIdx] = useState(3);
  const [pipePlaying, setPipePlaying] = useState(false);
  const [modelLoaded, setModelLoaded] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const rgbCompRef = useRef<HTMLCanvasElement | null>(null);
  const depthCompRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ layer, expression, compareMode });
  const viewControlRef = useRef<{ yaw: number; pitch: number; zoom: number }>({ yaw: 0, pitch: 0, zoom: 4.55 });

  useEffect(() => {
    stateRef.current = { layer, expression, compareMode };
  }, [layer, expression, compareMode]);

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
    const h = el.clientHeight || 340;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h);
    renderer.setClearColor(0x000000, 0);
    el.innerHTML = "";
    el.appendChild(renderer.domElement);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";

    const compW = 480;
    const compH = 340;
    compRenderer.setPixelRatio(1);
    compRenderer.setSize(compW, compH);

    // Main interactive 3D stage scene (transparent background, seamless on page)
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(27, w / h, 0.1, 50);
    camera.position.set(0, 0.06, viewControlRef.current.zoom);
    camera.lookAt(0, 0.04, 0);

    scene.add(new THREE.AmbientLight("#E2E8F0", 0.95));
    const keyLight = new THREE.DirectionalLight("#FFFFFF", 1.85);
    keyLight.position.set(-3.8, 2.5, 5.2);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight("#CBD5E1", 0.85);
    fillLight.position.set(3.2, 0.8, 4.0);
    scene.add(fillLight);
    const rimCyan = new THREE.DirectionalLight("#22D3EE", 2.1);
    rimCyan.position.set(-3.6, 0.6, -1.0);
    scene.add(rimCyan);

    // Locked frontal comparator scene (shares same morphed model -> 100% aligned RGB + Depth)
    const compScene = new THREE.Scene();
    const compCam = new THREE.PerspectiveCamera(27, compW / compH, 0.1, 50);
    compCam.position.set(0, 0.06, 4.55);
    compCam.lookAt(0, 0.04, 0);
    compScene.add(new THREE.AmbientLight("#E2E8F0", 0.95));
    const cKey = new THREE.DirectionalLight("#FFFFFF", 1.85);
    cKey.position.set(-3.8, 2.5, 5.2);
    compScene.add(cKey);
    const cRim = new THREE.DirectionalLight("#22D3EE", 1.55);
    cRim.position.set(-3.4, 0.6, -0.8);
    compScene.add(cRim);

    const silverMat = new THREE.MeshStandardMaterial({
      color: "#0a192f",
      roughness: 0.9,
      metalness: 0.1,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });
    const eyeMat = new THREE.MeshStandardMaterial({
      color: "#0a192f",
      roughness: 0.9,
      metalness: 0.1,
    });
    const depthMat = new THREE.ShaderMaterial({
      vertexShader: DEPTH_VERT,
      fragmentShader: DEPTH_FRAG,
      uniforms: {
        uNearZ: { value: 3.45 },
        uFarZ: { value: 4.85 },
      },
    });
    const wireMat = new THREE.MeshBasicMaterial({
      color: "#00d2d3",
      wireframe: true,
      transparent: true,
      opacity: 0.35,
    });
    const ptsMat = new THREE.PointsMaterial({
      color: "#008C96",
      size: 0.025,
      transparent: true,
      opacity: 0.9,
    });

    let headGroup: THREE.Group | null = null;
    let compGroup: THREE.Group | null = null;
    let headMesh: THREE.Mesh | null = null;
    let compHeadMesh: THREE.Mesh | null = null;
    let wireMesh: THREE.Mesh | null = null;
    let compWireMesh: THREE.Mesh | null = null;
    let ptsCloud: THREE.Points | null = null;
    const eyeMeshes: THREE.Mesh[] = [];
    const compEyeMeshes: THREE.Mesh[] = [];
    let disposed = false;
    let compNeedsRefresh = true;

    const renderComparators = () => {
      if (!compRenderer || !compGroup || !compHeadMesh) return;
      const rgbC = rgbCompRef.current;
      const depthC = depthCompRef.current;
      if (rgbC) {
        compRenderer.setClearColor(0xE8EDF5, 1);
        compHeadMesh.material = silverMat;
        if (compWireMesh) compWireMesh.visible = true;
        compEyeMeshes.forEach((m) => (m.visible = false));
        compRenderer.render(compScene, compCam);
        const ctx = rgbC.getContext("2d");
        if (ctx) {
          ctx.clearRect(0, 0, rgbC.width, rgbC.height);
          ctx.drawImage(compRenderer.domElement, 0, 0, rgbC.width, rgbC.height);
        }
      }
      if (depthC) {
        compRenderer.setClearColor(0x0A192F, 1);
        compHeadMesh.material = depthMat;
        if (compWireMesh) compWireMesh.visible = false;
        compEyeMeshes.forEach((m) => (m.visible = false));
        compRenderer.render(compScene, compCam);
        const ctx = depthC.getContext("2d");
        if (ctx) {
          ctx.clearRect(0, 0, depthC.width, depthC.height);
          ctx.drawImage(compRenderer.domElement, 0, 0, depthC.width, depthC.height);
        }
      }
    };

    const ktx2Loader = new KTX2Loader()
      .setTranscoderPath(assetPath("/basis/"))
      .detectSupport(renderer);

    const loader = new GLTFLoader();
    loader.setKTX2Loader(ktx2Loader);
    loader.setMeshoptDecoder(MeshoptDecoder);
    loader.load(assetPath("/models/facecap.glb"), (gltf) => {
      if (disposed) return;

      const root = gltf.scene;
      root.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(root);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);

      const scale = 2.45 / Math.max(0.01, size.y);
      root.scale.multiplyScalar(scale);
      root.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
      root.updateMatrixWorld(true);

      // Compute exact camera-space Z span of the normalized face for linear depth colormap
      const normBox = new THREE.Box3().setFromObject(root);
      depthMat.uniforms.uNearZ.value = 4.55 - normBox.max.z;
      depthMat.uniforms.uFarZ.value = 4.55 - normBox.min.z * 0.45;

      headGroup = new THREE.Group();
      headGroup.add(root);
      scene.add(headGroup);

      root.traverse((obj) => {
        const m = obj as THREE.Mesh;
        if (!m.isMesh) return;
        if (m.morphTargetDictionary && m.morphTargetInfluences) {
          headMesh = m;
          m.material = silverMat;

          wireMesh = new THREE.Mesh(m.geometry, wireMat);
          wireMesh.name = "face_wire_overlay";
          wireMesh.morphTargetInfluences = m.morphTargetInfluences;
          wireMesh.morphTargetDictionary = m.morphTargetDictionary;
          wireMesh.scale.setScalar(1.002);
          m.parent?.add(wireMesh);

          ptsCloud = new THREE.Points(m.geometry, ptsMat);
          ptsCloud.name = "face_pts_overlay";
          ptsCloud.visible = false;
          m.parent?.add(ptsCloud);
        } else if (m.name.toLowerCase().includes("eye") || (m.parent && m.parent.name.toLowerCase().includes("eye"))) {
          m.visible = false;
          m.material = eyeMat;
          eyeMeshes.push(m);
        } else {
          m.material = silverMat;
        }
      });

      // Clone normalized scene for locked frontal comparator
      compGroup = new THREE.Group();
      const compRoot = root.clone(true);
      compGroup.add(compRoot);
      compScene.add(compGroup);
      compRoot.traverse((obj) => {
        if ((obj as THREE.Points).isPoints || obj.name === "face_pts_overlay") {
          obj.visible = false;
          return;
        }
        const m = obj as THREE.Mesh;
        if (!m.isMesh) return;
        if (m.name === "face_wire_overlay") {
          compWireMesh = m;
          m.material = wireMat;
        } else if (m.morphTargetDictionary && m.morphTargetInfluences) {
          compHeadMesh = m;
        } else if (m.name.toLowerCase().includes("eye") || (m.parent && m.parent.name.toLowerCase().includes("eye"))) {
          m.visible = false;
          compEyeMeshes.push(m);
        }
      });
      if (compHeadMesh && compWireMesh) {
        (compWireMesh as THREE.Mesh).morphTargetInfluences = (compHeadMesh as THREE.Mesh).morphTargetInfluences;
        (compWireMesh as THREE.Mesh).morphTargetDictionary = (compHeadMesh as THREE.Mesh).morphTargetDictionary;
      }

      setModelLoaded(true);
      compNeedsRefresh = true;
    });

    const pointer = { x: 0, y: 0, tx: 0, ty: 0, dragging: false, lastX: 0, lastY: 0 };
    const onDown = (e: PointerEvent) => {
      pointer.dragging = true;
      pointer.lastX = e.clientX;
      pointer.lastY = e.clientY;
    };
    const onUp = () => {
      pointer.dragging = false;
    };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      if (pointer.dragging) {
        viewControlRef.current.yaw = Math.max(-0.9, Math.min(0.9, viewControlRef.current.yaw + (e.clientX - pointer.lastX) * 0.008));
        viewControlRef.current.pitch = Math.max(-0.45, Math.min(0.45, viewControlRef.current.pitch + (e.clientY - pointer.lastY) * 0.006));
        pointer.lastX = e.clientX;
        pointer.lastY = e.clientY;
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
      const nh = el.clientHeight || 340;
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
    let lastMode = stateRef.current.compareMode;
    const tick = () => {
      rafId = requestAnimationFrame(tick);
      if (!inView || document.hidden) return;
      time += 0.016;

      const { layer: curLayer, expression: curExpr, compareMode: curCmp } = stateRef.current;
      if (lastMode !== curCmp) {
        lastMode = curCmp;
        compNeedsRefresh = true;
      }

      if (headGroup && headMesh && headMesh.morphTargetDictionary && headMesh.morphTargetInfluences) {
        const expObj = EXPRESSIONS.find((e) => e.id === curExpr) ?? EXPRESSIONS[0];
        const dict = headMesh.morphTargetDictionary;
        const inf = headMesh.morphTargetInfluences;
        const compInf = compHeadMesh?.morphTargetInfluences;

        let maxDelta = 0;
        for (const key of Object.keys(dict)) {
          const idx = dict[key];
          const target = expObj.targets[key] ?? 0;
          const prev = inf[idx];
          const next = prev + (target - prev) * 0.16;
          inf[idx] = next;
          if (compInf) compInf[idx] = next;
          maxDelta = Math.max(maxDelta, Math.abs(target - next));
        }
        if (maxDelta > 0.008 || compNeedsRefresh) {
          compNeedsRefresh = maxDelta > 0.008;
          renderComparators();
        }

        if (curLayer === "rgb") {
          headMesh.material = silverMat;
          headMesh.visible = true;
          eyeMeshes.forEach((m) => (m.visible = false));
          if (wireMesh) wireMesh.visible = true;
          if (ptsCloud) ptsCloud.visible = false;
        } else if (curLayer === "depth") {
          headMesh.material = depthMat;
          headMesh.visible = true;
          eyeMeshes.forEach((m) => (m.visible = false));
          if (wireMesh) wireMesh.visible = false;
          if (ptsCloud) ptsCloud.visible = false;
        } else if (curLayer === "mesh") {
          headMesh.material = silverMat;
          headMesh.visible = true;
          eyeMeshes.forEach((m) => (m.visible = false));
          if (wireMesh) wireMesh.visible = true;
          if (ptsCloud) ptsCloud.visible = false;
        } else {
          headMesh.visible = false;
          eyeMeshes.forEach((m) => (m.visible = false));
          if (wireMesh) wireMesh.visible = false;
          if (ptsCloud) ptsCloud.visible = true;
        }

        pointer.x += (pointer.tx - pointer.x) * 0.07;
        pointer.y += (pointer.ty - pointer.y) * 0.07;
        headGroup.rotation.y = viewControlRef.current.yaw + pointer.x * 0.16 + Math.sin(time * 0.45) * 0.04;
        headGroup.rotation.x = viewControlRef.current.pitch - pointer.y * 0.08;
        camera.position.z = viewControlRef.current.zoom;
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
      if (wireMesh && wireMesh.geometry !== headMesh?.geometry) wireMesh.geometry.dispose();
      silverMat.dispose();
      eyeMat.dispose();
      depthMat.dispose();
      wireMat.dispose();
      ptsMat.dispose();
      ktx2Loader.dispose();
      renderer?.dispose();
      compRenderer?.dispose();
    };
  }, []);

  const handleStageKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") viewControlRef.current.yaw = Math.max(-0.9, viewControlRef.current.yaw - 0.12);
    else if (e.key === "ArrowRight") viewControlRef.current.yaw = Math.min(0.9, viewControlRef.current.yaw + 0.12);
    else if (e.key === "ArrowUp") viewControlRef.current.pitch = Math.max(-0.45, viewControlRef.current.pitch - 0.08);
    else if (e.key === "ArrowDown") viewControlRef.current.pitch = Math.min(0.45, viewControlRef.current.pitch + 0.08);
    else if (e.key === "+" || e.key === "=") viewControlRef.current.zoom = Math.max(3.4, viewControlRef.current.zoom - 0.25);
    else if (e.key === "-") viewControlRef.current.zoom = Math.min(6.0, viewControlRef.current.zoom + 0.25);
  };

  const resetView = () => {
    viewControlRef.current = { yaw: 0, pitch: 0, zoom: 4.55 };
  };

  const scatterPts = useMemo(() => buildSyntheticProjection(projMode), [projMode]);
  const activeStage = PIPELINE_STAGES[pipeIdx];

  return (
    <section className="hairline-t relative py-5">
      <div className="relative space-y-4">
        {/* Reference B Header with subtle ParticleWave */}
        <div className="relative flex flex-wrap items-start justify-between gap-4 overflow-hidden pb-1">
          <ParticleWave
            theme={theme}
            className="absolute inset-y-0 right-0 h-full w-full lg:w-3/5"
            strands={13}
            centerY={0.48}
            amplitude={0.34}
            fadeStart={0.1}
            intensity={0.95}
          />

          <div className="relative flex items-start gap-4 rounded-2xl bg-[var(--bg)]/80 px-3 py-2 backdrop-blur-[2px]">
            <span className="mt-1 h-14 w-1 rounded-full bg-[var(--accent-cyan)]" aria-hidden="true" />
            <div>
              <h2 className="font-editorial text-[2.3rem] leading-none font-bold tracking-tight text-[var(--text)] sm:text-[2.9rem]">
                {lang === "fr" ? "Vision multimodale" : "Multimodal Vision"}
              </h2>
              <p className="mt-1 text-[16px] text-[var(--text-muted)]">
                {lang === "fr"
                  ? "Expressions faciales & profondeur monoculaire"
                  : "Facial expressions & monocular depth"}
              </p>
            </div>
          </div>

          <span className="relative inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-1.5 text-[13px] font-medium text-[var(--text-secondary)] shadow-sm">
            <Database className="h-4 w-4 text-[var(--accent-teal)]" />
            <span>{lang === "fr" ? "Données synthétiques" : "Synthetic data"}</span>
          </span>
        </div>

        {/* Top Row: Left Seamless 3D Face + Single-Row 7 Expressions | Right Modality Tabs + Side-by-Side/Slider Comparator */}
        <div className="grid items-start gap-7 lg:grid-cols-12">
          <div className="min-w-0 space-y-2.5 lg:col-span-6">
            <div className="relative">
              <div
                ref={stageRef}
                tabIndex={0}
                onKeyDown={handleStageKeyDown}
                aria-label={
                  lang === "fr"
                    ? "Modèle facial 3D interactif (glisser ou flèches pour pivoter, +/- pour zoomer)"
                    : "Interactive 3D head mesh (drag or arrow keys to rotate, +/- to zoom)"
                }
                className="relative h-[290px] w-full cursor-grab rounded-xl focus:ring-2 focus:ring-[var(--accent-teal)] focus:outline-none active:cursor-grabbing sm:h-[315px]"
              />
              <button
                type="button"
                onClick={resetView}
                aria-label={lang === "fr" ? "Réinitialiser la vue 3D" : "Reset 3D view"}
                title={lang === "fr" ? "Réinitialiser la vue 3D" : "Reset 3D view"}
                className="absolute right-2 bottom-2 inline-flex h-7 items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface)]/90 px-2 text-[11px] font-medium text-[var(--text-muted)] hover:text-[var(--text)]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset</span>
              </button>
            </div>

            {/* Single-row 7 Expression pills */}
            <div
              role="radiogroup"
              aria-label={lang === "fr" ? "Expressions faciales" : "Facial expressions"}
              className="flex flex-nowrap items-center justify-between gap-2 overflow-x-auto pb-0.5"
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

          <div className="min-w-0 space-y-2.5 lg:col-span-6">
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

            {/* Comparator: Default Side-by-Side (two complete faces matching B-Vision.png) OR Overlay Slider */}
            {compareMode === "side" ? (
              <div className="relative grid h-[270px] grid-cols-2 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-soft)]">
                <div className="relative h-full bg-[#E8EDF5]">
                  <canvas ref={rgbCompRef} width={360} height={270} className="h-full w-full object-cover" />
                  <span className="absolute top-3 left-3 rounded bg-white/90 px-2.5 py-0.5 text-xs font-semibold text-[#0a192f]">
                    RGB
                  </span>
                </div>
                <div className="relative h-full border-l border-white/60 bg-[#0a192f]">
                  <canvas ref={depthCompRef} width={360} height={270} className="h-full w-full object-cover" />
                  <span className="absolute top-3 right-3 rounded bg-[#0a192f]/85 px-2.5 py-0.5 text-xs font-semibold text-white">
                    {lang === "fr" ? "Profondeur" : "Depth"}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setCompareMode("slider")}
                  aria-label={lang === "fr" ? "Basculer vers le curseur superposé" : "Switch to overlay slider"}
                  className="absolute top-1/2 left-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--border)] bg-white text-xs font-bold text-[#080F2D] shadow-md hover:scale-105"
                >
                  ‹ ›
                </button>
              </div>
            ) : (
              <div className="relative h-[270px] w-full overflow-hidden rounded-2xl border border-[var(--border)] bg-[#0a192f] shadow-[var(--shadow-soft)]">
                <canvas ref={depthCompRef} width={540} height={270} className="absolute inset-0 h-full w-full object-cover" />
                <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}>
                  <canvas ref={rgbCompRef} width={540} height={270} className="h-full w-full object-cover" />
                </div>

                <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-0.5 bg-white/95 shadow" style={{ left: `${splitPct}%` }}>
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
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
              <span>
                {modelLoaded
                  ? lang === "fr"
                    ? "Modèle 3D FaceCap (Three.js MIT · 52 blendshapes)"
                    : "3D FaceCap Mesh (Three.js MIT · 52 blendshapes)"
                  : lang === "fr"
                  ? "Chargement du modèle 3D…"
                  : "Loading 3D head mesh…"}
              </span>
              <div className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--surface)] p-0.5">
                <button
                  type="button"
                  onClick={() => setCompareMode("side")}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium ${
                    compareMode === "side" ? "bg-[var(--accent-teal)] text-white" : "text-[var(--text-muted)]"
                  }`}
                >
                  {lang === "fr" ? "Côte à côte" : "Side by side"}
                </button>
                <button
                  type="button"
                  onClick={() => setCompareMode("slider")}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium ${
                    compareMode === "slider" ? "bg-[var(--accent-teal)] text-white" : "text-[var(--text-muted)]"
                  }`}
                >
                  {lang === "fr" ? "Curseur superposé" : "Overlay slider"}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Row: Frameless Pipeline multimodal + Enlarged Projection pédagogique */}
        <div className="hairline-t grid gap-8 pt-4 lg:grid-cols-12">
          <div className="min-w-0 space-y-3 rounded-2xl bg-[var(--bg)]/78 p-3 backdrop-blur-[2px] lg:col-span-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <h3 className="font-editorial text-[1.65rem] font-bold text-[var(--text)]">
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

            <div className="flex items-start justify-between gap-1.5 overflow-x-auto pb-0.5">
              {PIPELINE_STAGES.map((st, idx) => {
                const active = pipeIdx === idx;
                const Icon = st.Icon;
                return (
                  <React.Fragment key={st.num}>
                    <button
                      type="button"
                      onClick={() => setPipeIdx(idx)}
                      className="group flex min-w-[72px] flex-1 flex-col items-center gap-2 text-center"
                    >
                      <span
                        className={`flex h-8 w-8 items-center justify-center rounded-full border text-sm font-semibold transition-colors ${
                          active
                            ? "border-[var(--accent-teal)] bg-[var(--accent-teal)] text-white shadow-sm"
                            : "border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text-secondary)] group-hover:border-[var(--accent-teal)]"
                        }`}
                      >
                        {st.num}
                      </span>
                      <Icon className={`h-7 w-7 stroke-[1.6] ${active ? "text-[var(--accent-teal)]" : "text-[var(--text)]"}`} aria-hidden="true" />
                      <span className={`text-[12.5px] leading-tight font-medium ${active ? "font-semibold text-[var(--accent-teal)]" : "text-[var(--text-secondary)]"}`}>
                        {lang === "fr" ? st.shortFr : st.shortEn}
                      </span>
                    </button>
                    {idx < PIPELINE_STAGES.length - 1 && (
                      <ArrowRight className="mt-10 h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-[var(--text-secondary)]">
              <span>{lang === "fr" ? activeStage.detailFr : activeStage.detailEn}</span>
              <div className="flex items-center gap-1.5">
                {(["CLIP ViT-L/14", "SigLIP2 B/16"] as const).map((enc) => (
                  <button
                    key={enc}
                    type="button"
                    onClick={() => setEncoder(enc)}
                    className={`rounded-md px-2.5 py-0.5 font-mono-tech text-xs ${
                      encoder === enc ? "bg-[var(--accent-teal)] text-white" : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)]"
                    }`}
                  >
                    {enc}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="min-w-0 space-y-2 rounded-2xl bg-[var(--bg)]/78 p-3 backdrop-blur-[2px] lg:col-span-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <h3 className="font-editorial text-[1.65rem] font-bold text-[var(--text)]">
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
                    className={`rounded-md px-3.5 py-1 text-xs font-semibold uppercase transition-colors ${
                      projMode === m ? "bg-[var(--accent-teal)] text-white" : "text-[var(--text-muted)] hover:text-[var(--text)]"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid items-center gap-3 sm:grid-cols-12">
              <div className="sm:col-span-9">
                <svg viewBox="0 0 300 176" className="h-44 w-full">
                  <line x1="28" y1="10" x2="28" y2="156" stroke="var(--text-muted)" strokeWidth="1.2" />
                  <line x1="28" y1="156" x2="290" y2="156" stroke="var(--text-muted)" strokeWidth="1.2" />
                  {scatterPts.map((pt, idx) => {
                    const isSelected = pt.expr === expression;
                    return (
                      <circle
                        key={idx}
                        cx={pt.x}
                        cy={Math.min(150, pt.y)}
                        r={isSelected ? 3.5 : 2.4}
                        fill={pt.color}
                        fillOpacity={isSelected ? 0.96 : 0.72}
                      />
                    );
                  })}
                  <text x="158" y="172" textAnchor="middle" fill="var(--text-secondary)" fontSize="10" fontWeight="500">
                    {lang === "fr" ? "Composante 1" : "Component 1"}
                  </text>
                  <text x="12" y="84" textAnchor="middle" transform="rotate(-90 12 84)" fill="var(--text-secondary)" fontSize="10" fontWeight="500">
                    {lang === "fr" ? "Composante 2" : "Component 2"}
                  </text>
                </svg>
              </div>

              <div className="space-y-1 sm:col-span-3">
                {EXPRESSIONS.map((exp) => (
                  <button
                    key={exp.id}
                    type="button"
                    onClick={() => setExpression(exp.id)}
                    className={`flex w-full items-center gap-2 rounded px-2 py-0.5 text-left text-xs transition-colors ${
                      expression === exp.id ? "bg-[var(--bg-soft)] font-semibold text-[var(--text)]" : "text-[var(--text-secondary)] hover:text-[var(--text)]"
                    }`}
                  >
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: exp.color }} />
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
