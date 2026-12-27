"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface LivingBackgroundProps {
  theme: "dark" | "light";
  activeSection?: string;
}

interface SectionMood {
  amplitude: number;
  frequency: number;
  speed: number;
  wireOpacity: number;
  pointOpacity: number;
}

const SECTION_MOODS: Record<string, SectionMood> = {
  home: { amplitude: 0.9, frequency: 0.48, speed: 0.38, wireOpacity: 0.24, pointOpacity: 0.62 },
  projects: { amplitude: 0.78, frequency: 0.56, speed: 0.34, wireOpacity: 0.20, pointOpacity: 0.52 },
  aether: { amplitude: 0.92, frequency: 0.62, speed: 0.42, wireOpacity: 0.22, pointOpacity: 0.54 },
  lab: { amplitude: 0.85, frequency: 0.58, speed: 0.38, wireOpacity: 0.20, pointOpacity: 0.52 },
  vision: { amplitude: 0.82, frequency: 0.54, speed: 0.36, wireOpacity: 0.22, pointOpacity: 0.56 },
  esoptron: { amplitude: 0.74, frequency: 0.50, speed: 0.32, wireOpacity: 0.22, pointOpacity: 0.58 },
  about: { amplitude: 0.76, frequency: 0.48, speed: 0.30, wireOpacity: 0.22, pointOpacity: 0.58 },
};

const VERT = `
  uniform float uTime;
  uniform float uAmp;
  uniform float uFreq;
  uniform float uSize;
  uniform float uDpr;
  attribute float aScale;
  varying vec3 vColor;
  varying float vFade;

  void main() {
    vColor = color;
    vec3 p = position;
    float w1 = sin(p.x * uFreq + uTime * 1.4) * cos(p.z * uFreq * 0.75 + uTime * 0.95) * uAmp;
    float w2 = sin((p.x * 0.6 - p.z * 0.4) - uTime * 0.8) * (uAmp * 0.45);
    p.y += w1 + w2;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float dist = max(1.5, -mv.z);
    gl_PointSize = clamp(uSize * aScale * uDpr * (10.5 / dist), 1.5, 9.0);
    float edgeFade = smoothstep(-13.0, -4.0, p.x);
    vFade = 0.42 + 0.58 * edgeFade;
  }
`;

const FRAG = `
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vFade;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float alpha = smoothstep(0.5, 0.14, d) * uOpacity * vFade;
    gl_FragColor = vec4(vColor, alpha);
  }
`;

export function LivingBackground({ theme, activeSection = "home" }: LivingBackgroundProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [fallbackMode, setFallbackMode] = useState(false);

  const moodRef = useRef<SectionMood>(SECTION_MOODS.home);
  const currentMoodRef = useRef<SectionMood>({ ...SECTION_MOODS.home });
  const themeRef = useRef(theme);

  useEffect(() => {
    moodRef.current = SECTION_MOODS[activeSection] ?? SECTION_MOODS.home;
  }, [activeSection]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      requestAnimationFrame(() => setFallbackMode(true));
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      requestAnimationFrame(() => setFallbackMode(true));
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 1.35, 8.2);
    camera.lookAt(0, 0.1, 0);

    const isMobile = window.innerWidth < 768;
    const segX = isMobile ? 42 : 74;
    const segY = isMobile ? 24 : 38;
    const planeGeo = new THREE.PlaneGeometry(26, 15, segX, segY);
    planeGeo.rotateX(-Math.PI * 0.36);

    const posAttr = planeGeo.attributes.position as THREE.BufferAttribute;
    const scales = new Float32Array(posAttr.count);
    for (let i = 0; i < posAttr.count; i++) {
      scales[i] = 0.55 + ((i * 37) % 100) / 100 * 1.05;
    }
    planeGeo.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));

    const colors = new Float32Array(posAttr.count * 3);
    planeGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const updateVertexColors = (isDark: boolean) => {
      const cA = new THREE.Color(isDark ? "#22D3EE" : "#008C96");
      const cB = new THREE.Color(isDark ? "#60A5FA" : "#2353C6");
      const cC = new THREE.Color(isDark ? "#818CF8" : "#171D76");
      for (let i = 0; i < posAttr.count; i++) {
        const x = posAttr.getX(i);
        const z = posAttr.getZ(i);
        const t = Math.min(1, Math.max(0, (x + 13) / 26 + Math.sin(z * 0.3) * 0.08));
        const mixed = t < 0.5 ? cC.clone().lerp(cB, t * 2) : cB.clone().lerp(cA, (t - 0.5) * 2);
        colors[i * 3] = mixed.r;
        colors[i * 3 + 1] = mixed.g;
        colors[i * 3 + 2] = mixed.b;
      }
      planeGeo.attributes.color.needsUpdate = true;
    };
    updateVertexColors(themeRef.current === "dark");

    const wireGeo = new THREE.PlaneGeometry(26, 15, isMobile ? 16 : 26, isMobile ? 10 : 14);
    wireGeo.rotateX(-Math.PI * 0.36);
    const wirePos = wireGeo.attributes.position as THREE.BufferAttribute;
    const wireBase = new Float32Array(wirePos.array.length);
    wireBase.set(wirePos.array);

    const wireMat = new THREE.MeshBasicMaterial({
      color: themeRef.current === "dark" ? "#60A5FA" : "#64748B",
      wireframe: true,
      transparent: true,
      opacity: SECTION_MOODS.home.wireOpacity,
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    wireMesh.position.set(1.2, 0.2, -1.2);
    scene.add(wireMesh);

    const uniforms = {
      uTime: { value: 0 },
      uAmp: { value: SECTION_MOODS.home.amplitude },
      uFreq: { value: SECTION_MOODS.home.frequency },
      uSize: { value: isMobile ? 3.2 : 3.6 },
      uDpr: { value: dpr },
      uOpacity: { value: SECTION_MOODS.home.pointOpacity },
    };
    const pointMat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms,
      transparent: true,
      depthWrite: false,
      vertexColors: true,
    });
    const points = new THREE.Points(planeGeo, pointMat);
    points.position.set(0.6, 0.25, -0.6);
    scene.add(points);

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const onPointerMove = (e: PointerEvent) => {
      pointer.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", onResize);

    let lastTheme = themeRef.current;
    let paused = document.hidden;
    const onVis = () => {
      paused = document.hidden;
    };
    document.addEventListener("visibilitychange", onVis);

    let rafId = 0;
    const clock = new THREE.Clock();
    let elapsed = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      if (paused) return;

      if (lastTheme !== themeRef.current) {
        lastTheme = themeRef.current;
        const dark = lastTheme === "dark";
        updateVertexColors(dark);
        wireMat.color.set(dark ? "#60A5FA" : "#64748B");
      }

      const target = moodRef.current;
      const cur = currentMoodRef.current;
      const k = 1 - Math.exp(-dt * 2.5);
      cur.amplitude += (target.amplitude - cur.amplitude) * k;
      cur.frequency += (target.frequency - cur.frequency) * k;
      cur.speed += (target.speed - cur.speed) * k;
      cur.wireOpacity += (target.wireOpacity - cur.wireOpacity) * k;
      cur.pointOpacity += (target.pointOpacity - cur.pointOpacity) * k;

      elapsed += dt * cur.speed;
      pointer.x += (pointer.targetX - pointer.x) * 0.05;
      pointer.y += (pointer.targetY - pointer.y) * 0.05;

      const isDark = themeRef.current === "dark";
      wireMat.opacity = isDark ? cur.wireOpacity * 0.9 : cur.wireOpacity * 0.78;
      uniforms.uTime.value = elapsed;
      uniforms.uAmp.value = cur.amplitude;
      uniforms.uFreq.value = cur.frequency;
      uniforms.uOpacity.value = isDark ? cur.pointOpacity * 1.05 : cur.pointOpacity * 0.88;

      for (let i = 0; i < wirePos.count; i++) {
        const bx = wireBase[i * 3];
        const by = wireBase[i * 3 + 1];
        const bz = wireBase[i * 3 + 2];
        const w1 =
          Math.sin(bx * cur.frequency + elapsed * 1.4) *
          Math.cos(bz * cur.frequency * 0.75 + elapsed * 0.95) *
          cur.amplitude;
        wirePos.setY(i, by + w1);
      }
      wirePos.needsUpdate = true;

      camera.position.x = pointer.x * 0.4;
      camera.position.y = 1.35 - pointer.y * 0.22;
      camera.lookAt(0, 0.1, 0);

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
      planeGeo.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      pointMat.dispose();
      renderer.dispose();
    };
  }, []);

  if (fallbackMode) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          background:
            theme === "dark"
              ? "radial-gradient(circle at 75% 22%, rgba(34,211,238,0.16), transparent 48%), radial-gradient(circle at 20% 75%, rgba(59,73,223,0.16), transparent 52%)"
              : "radial-gradient(circle at 75% 22%, rgba(0,140,150,0.12), transparent 48%), radial-gradient(circle at 20% 75%, rgba(35,83,198,0.10), transparent 52%)",
        }}
      />
    );
  }

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    />
  );
}
