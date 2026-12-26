"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

type VisionLayer = "rgb" | "depth" | "mesh" | "pointcloud";

export default function MultimodalVisionStudy({ lang }: { lang: "fr" | "en" }) {
  const [layer, setLayer] = useState<VisionLayer>("depth");
  const [encoder, setEncoder] = useState<"CLIP ViT-L/14" | "SigLIP2 B/16">("CLIP ViT-L/14");
  const [yaw, setYaw] = useState(0);
  const [zoom, setZoom] = useState(4.2);
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ layer, yaw, zoom });

  useEffect(() => {
    stateRef.current = { layer, yaw, zoom };
  }, [layer, yaw, zoom]);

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

    // Procedural synthetic facial relief ellipsoid (zero real biometric data)
    const geo = new THREE.SphereGeometry(1.15, 36, 36);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);
      y *= 1.25;
      if (z > 0) {
        // Nose bridge + brow + cheek relief (synthetic mathematical surface)
        const nose = Math.exp(-(x * x * 18 + (y + 0.05) * (y + 0.05) * 6)) * 0.34;
        const brow = Math.exp(-((y - 0.32) * (y - 0.32) * 20)) * 0.1;
        z += nose + brow;
      }
      pos.setXYZ(i, x, y, z);
      const d = Math.max(0, Math.min(1, (z + 1.1) / 2.6));
      colors[i * 3] = 0.06 + d * 0.15;
      colors[i * 3 + 1] = 0.45 + d * 0.45;
      colors[i * 3 + 2] = 0.42 + (1 - d) * 0.45;
    }
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();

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

    let raf = 0;
    const tick = () => {
      raf = window.requestAnimationFrame(tick);
      if (!visible || !renderer) return;
      const st = stateRef.current;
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
              ? "Fusion de descripteurs visuels CLIP / SigLIP2 et de 20 descripteurs géométriques de profondeur monoculaire (Apple Depth Pro 2), illustrée par une surface synthétique 3D."
              : "Fusing CLIP / SigLIP2 embeddings with 20-D monocular depth descriptors (Apple Depth Pro 2), illustrated via an interactive synthetic 3D relief."}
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

      <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
        <div className="space-y-4 lg:col-span-7">
          <div ref={canvasRef} className="h-[340px] w-full overflow-hidden rounded-2xl bg-[#07080B]" />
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
        </div>

        <div className="space-y-6 lg:col-span-5">
          <div className="space-y-4 text-xs">
            <label className="block font-mono-tech">
              {lang === "fr" ? `Rotation (${yaw}°)` : `Orbit Yaw (${yaw}°)`}
              <input
                type="range"
                min={-60}
                max={60}
                value={yaw}
                onChange={(e) => setYaw(Number(e.target.value))}
                className="mt-2 w-full accent-[#14B8A6]"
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
                className="mt-2 w-full accent-[#14B8A6]"
              />
            </label>
          </div>

          <div className="hairline-t space-y-3 pt-5">
            <div className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--muted)]">
              {lang === "fr" ? "Architecture d'embedding" : "Embedding Architecture"}
            </div>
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
                ? "Note éthique : surface géométrique synthétique illustrative (aucune donnée biométrique réelle)."
                : "Ethical note: illustrative synthetic relief (zero real biometric data)."}
            </p>
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}
