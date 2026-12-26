"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface SectionMood {
  id: string;
  waveAmp: number;
  speed: number;
  accentMix: number; // 0 = cyan-dominant, 1 = indigo-dominant
  morph: number;
}

const SECTION_MOODS: SectionMood[] = [
  { id: "home", waveAmp: 0.95, speed: 0.72, accentMix: 0.25, morph: 0.0 },
  { id: "projects", waveAmp: 1.15, speed: 0.85, accentMix: 0.45, morph: 0.4 },
  { id: "case-aether", waveAmp: 1.35, speed: 1.05, accentMix: 0.35, morph: 0.75 },
  { id: "case-vision", waveAmp: 1.25, speed: 0.82, accentMix: 0.15, morph: 1.1 },
  { id: "case-dome", waveAmp: 1.3, speed: 0.78, accentMix: 0.85, morph: 0.55 },
  { id: "lab", waveAmp: 1.4, speed: 0.95, accentMix: 0.92, morph: 1.25 },
  { id: "ask-ronan", waveAmp: 0.75, speed: 0.48, accentMix: 0.4, morph: 0.2 },
  { id: "about", waveAmp: 0.85, speed: 0.55, accentMix: 0.3, morph: 0.15 },
];

const TERRAIN_WAVE_GLSL = `
  float computeWave(vec2 xy, float t, float amp, float morph, vec2 pointer) {
    float w1 = sin(xy.x * 0.38 + t * 0.95) * cos(xy.y * 0.34 + t * 0.75);
    float w2 = sin((xy.x + xy.y) * 0.26 - t * 0.65 + morph * 1.4) * 0.55;
    float ridge = cos(xy.x * 0.62 - t * 0.5) * sin(xy.y * 0.52 + t * 0.6) * 0.32;
    float dist = length(xy - pointer * vec2(8.0, 5.0));
    float ripple = exp(-dist * 0.32) * 0.65;
    return (w1 + w2 + ridge) * amp + ripple;
  }
`;

const POINTS_VERT = `
  uniform float uTime;
  uniform float uWaveAmp;
  uniform float uMorph;
  uniform vec2 uPointer;
  uniform float uPixelRatio;
  varying float vCrest;
  varying float vSpanX;

  ${TERRAIN_WAVE_GLSL}

  void main() {
    vec3 pos = position;
    float h = computeWave(pos.xy, uTime, uWaveAmp, uMorph, uPointer);
    pos.z += h;

    vCrest = clamp((h / max(uWaveAmp, 0.2) + 1.0) * 0.5, 0.0, 1.0);
    vSpanX = clamp((pos.x + 12.0) / 24.0, 0.0, 1.0);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = (2.2 + vCrest * 2.4) * uPixelRatio;
  }
`;

const POINTS_FRAG = `
  uniform vec3 uCyan;
  uniform vec3 uBlue;
  uniform vec3 uIndigo;
  uniform float uAccentMix;
  uniform float uAlphaScale;
  varying float vCrest;
  varying float vSpanX;

  void main() {
    vec2 d = gl_PointCoord - vec2(0.5);
    if (dot(d, d) > 0.25) discard;
    vec3 grad = mix(uCyan, mix(uBlue, uIndigo, uAccentMix), vSpanX);
    vec3 col = mix(grad * 0.65, grad * 1.25, vCrest);
    float alpha = (0.14 + pow(vCrest, 1.5) * 0.68) * uAlphaScale;
    gl_FragColor = vec4(col, alpha);
  }
`;

const MESH_VERT = `
  uniform float uTime;
  uniform float uWaveAmp;
  uniform float uMorph;
  uniform vec2 uPointer;
  varying float vCrest;
  varying float vSpanX;

  ${TERRAIN_WAVE_GLSL}

  void main() {
    vec3 pos = position;
    float h = computeWave(pos.xy, uTime, uWaveAmp, uMorph, uPointer);
    pos.z += h;
    vCrest = clamp((h / max(uWaveAmp, 0.2) + 1.0) * 0.5, 0.0, 1.0);
    vSpanX = clamp((pos.x + 12.0) / 24.0, 0.0, 1.0);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const MESH_FRAG = `
  uniform vec3 uCyan;
  uniform vec3 uBlue;
  uniform vec3 uIndigo;
  uniform float uAccentMix;
  uniform float uMeshAlpha;
  varying float vCrest;
  varying float vSpanX;

  void main() {
    vec3 grad = mix(uCyan, mix(uBlue, uIndigo, uAccentMix), vSpanX);
    float alpha = (0.04 + vCrest * 0.16) * uMeshAlpha;
    gl_FragColor = vec4(grad, alpha);
  }
`;

export default function LivingBackground({
  theme,
  motionEnabled,
}: {
  theme: "light" | "dark";
  motionEnabled: boolean;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [webglOk, setWebglOk] = useState(true);
  const themeRef = useRef(theme);
  const motionRef = useRef(motionEnabled);

  useEffect(() => {
    themeRef.current = theme;
    motionRef.current = motionEnabled;
  }, [theme, motionEnabled]);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      queueMicrotask(() => setWebglOk(false));
      return;
    }

    const isMobile = window.innerWidth < 768;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    el.innerHTML = "";
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 80);
    camera.position.set(0, 1.6, 11.5);
    camera.lookAt(0, -1.2, 0);

    const uniforms = {
      uTime: { value: 0 },
      uWaveAmp: { value: 0.95 },
      uMorph: { value: 0.0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uPixelRatio: { value: dpr },
      uCyan: { value: new THREE.Color("#22D3EE") },
      uBlue: { value: new THREE.Color("#3B82F6") },
      uIndigo: { value: new THREE.Color("#818CF8") },
      uAccentMix: { value: 0.3 },
      uAlphaScale: { value: 0.88 },
      uMeshAlpha: { value: 1.0 },
    };

    // Layer 1: Ordered Dot-Matrix Wave Terrain (64x44 desktop / 36x26 mobile)
    const cols = isMobile ? 36 : 64;
    const rows = isMobile ? 26 : 44;
    const pGeo = new THREE.PlaneGeometry(24, 15, cols - 1, rows - 1);
    const pMat = new THREE.ShaderMaterial({
      vertexShader: POINTS_VERT,
      fragmentShader: POINTS_FRAG,
      uniforms,
      transparent: true,
      depthWrite: false,
    });
    const pointTerrain = new THREE.Points(pGeo, pMat);
    pointTerrain.rotation.x = -0.96;
    pointTerrain.position.y = -2.1;
    scene.add(pointTerrain);

    // Layer 2: Wireframe Ridge Mesh sharing exact wave function (32x22 desktop / 20x14 mobile)
    const mGeo = new THREE.PlaneGeometry(24, 15, isMobile ? 20 : 32, isMobile ? 14 : 22);
    const mMat = new THREE.ShaderMaterial({
      vertexShader: MESH_VERT,
      fragmentShader: MESH_FRAG,
      uniforms,
      wireframe: true,
      transparent: true,
      depthWrite: false,
    });
    const wireTerrain = new THREE.Mesh(mGeo, mMat);
    wireTerrain.rotation.x = -0.96;
    wireTerrain.position.y = -2.12;
    scene.add(wireTerrain);

    const pointerTarget = { x: 0, y: 0 };
    const onPointer = (e: PointerEvent) => {
      pointerTarget.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerTarget.y = -(e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    const onResize = () => {
      if (!renderer) return;
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", onResize);

    let targetMood = SECTION_MOODS[0];
    const updateMood = () => {
      const mid = window.innerHeight * 0.45;
      for (const m of SECTION_MOODS) {
        const sec = document.getElementById(m.id);
        if (!sec) continue;
        const rect = sec.getBoundingClientRect();
        if (rect.top <= mid && rect.bottom >= mid) {
          targetMood = m;
          break;
        }
      }
    };
    window.addEventListener("scroll", updateMood, { passive: true });

    let hidden = document.hidden;
    const onVis = () => {
      hidden = document.hidden;
    };
    document.addEventListener("visibilitychange", onVis);

    let raf = 0;
    let simTime = 0;
    let lastTs = performance.now();
    let currentSpeed = 0.72;

    const tick = (now: number) => {
      raf = window.requestAnimationFrame(tick);
      if (hidden || !renderer) return;

      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const isDark = themeRef.current === "dark";
      uniforms.uCyan.value.set(isDark ? "#22D3EE" : "#0891B2");
      uniforms.uBlue.value.set(isDark ? "#3B82F6" : "#1D4ED8");
      uniforms.uIndigo.value.set(isDark ? "#818CF8" : "#4F46E5");
      uniforms.uAlphaScale.value = isDark ? 0.88 : 0.42;
      uniforms.uMeshAlpha.value = isDark ? 1.0 : 0.55;

      const active =
        motionRef.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (active) {
        currentSpeed += (targetMood.speed - currentSpeed) * 0.04;
        simTime += dt * currentSpeed;
      }

      uniforms.uTime.value = simTime;
      uniforms.uWaveAmp.value += (targetMood.waveAmp - uniforms.uWaveAmp.value) * 0.04;
      uniforms.uAccentMix.value += (targetMood.accentMix - uniforms.uAccentMix.value) * 0.04;
      uniforms.uMorph.value += (targetMood.morph - uniforms.uMorph.value) * 0.04;
      uniforms.uPointer.value.x += (pointerTarget.x - uniforms.uPointer.value.x) * 0.06;
      uniforms.uPointer.value.y += (pointerTarget.y - uniforms.uPointer.value.y) * 0.06;

      pointTerrain.rotation.z = uniforms.uPointer.value.x * 0.04;
      wireTerrain.rotation.z = uniforms.uPointer.value.x * 0.04;

      renderer.render(scene, camera);
    };

    raf = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", updateMood);
      document.removeEventListener("visibilitychange", onVis);
      pGeo.dispose();
      pMat.dispose();
      mGeo.dispose();
      mMat.dispose();
      renderer?.dispose();
    };
  }, []);

  if (!webglOk) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 opacity-45"
        style={{
          background:
            theme === "dark"
              ? "radial-gradient(circle at 75% 18%, rgba(34,211,238,0.14), transparent 45%), radial-gradient(circle at 20% 72%, rgba(129,140,248,0.10), transparent 48%)"
              : "radial-gradient(circle at 75% 18%, rgba(8,145,178,0.09), transparent 45%), radial-gradient(circle at 20% 72%, rgba(79,70,229,0.06), transparent 48%)",
        }}
      />
    );
  }

  return (
    <div
      ref={hostRef}
      data-testid="living-background"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10"
    />
  );
}
