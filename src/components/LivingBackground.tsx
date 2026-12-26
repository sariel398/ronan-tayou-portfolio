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
  home: { amplitude: 0.72, frequency: 0.55, speed: 0.42, wireOpacity: 0.16, pointOpacity: 0.42 },
  projects: { amplitude: 0.65, frequency: 0.65, speed: 0.36, wireOpacity: 0.14, pointOpacity: 0.36 },
  aether: { amplitude: 0.84, frequency: 0.74, speed: 0.45, wireOpacity: 0.16, pointOpacity: 0.40 },
  lab: { amplitude: 0.76, frequency: 0.68, speed: 0.40, wireOpacity: 0.14, pointOpacity: 0.38 },
  vision: { amplitude: 0.68, frequency: 0.60, speed: 0.38, wireOpacity: 0.13, pointOpacity: 0.36 },
  esoptron: { amplitude: 0.58, frequency: 0.52, speed: 0.34, wireOpacity: 0.12, pointOpacity: 0.34 },
  about: { amplitude: 0.60, frequency: 0.50, speed: 0.32, wireOpacity: 0.14, pointOpacity: 0.38 },
};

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

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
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

    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 2.2, 8.8);
    camera.lookAt(0, -0.4, 0);

    const isMobile = window.innerWidth < 768;
    const segX = isMobile ? 36 : 58;
    const segY = isMobile ? 22 : 34;
    const planeGeo = new THREE.PlaneGeometry(24, 14, segX, segY);
    planeGeo.rotateX(-Math.PI * 0.44);

    const posAttr = planeGeo.attributes.position as THREE.BufferAttribute;
    const baseCoords = new Float32Array(posAttr.array.length);
    baseCoords.set(posAttr.array);

    const colors = new Float32Array(posAttr.count * 3);
    planeGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const updateVertexColors = (isDark: boolean) => {
      const cA = new THREE.Color(isDark ? "#22D3EE" : "#008C96");
      const cB = new THREE.Color(isDark ? "#60A5FA" : "#2353C6");
      const cC = new THREE.Color(isDark ? "#818CF8" : "#171D76");
      for (let i = 0; i < posAttr.count; i++) {
        const x = baseCoords[i * 3];
        const t = (x + 12) / 24;
        const mixed = t < 0.5 ? cA.clone().lerp(cB, t * 2) : cB.clone().lerp(cC, (t - 0.5) * 2);
        colors[i * 3] = mixed.r;
        colors[i * 3 + 1] = mixed.g;
        colors[i * 3 + 2] = mixed.b;
      }
      planeGeo.attributes.color.needsUpdate = true;
    };
    updateVertexColors(themeRef.current === "dark");

    const wireMat = new THREE.MeshBasicMaterial({
      vertexColors: true,
      wireframe: true,
      transparent: true,
      opacity: SECTION_MOODS.home.wireOpacity,
    });
    const wireMesh = new THREE.Mesh(planeGeo, wireMat);
    wireMesh.position.y = -0.35;
    scene.add(wireMesh);

    const pointMat = new THREE.PointsMaterial({
      size: isMobile ? 0.055 : 0.048,
      vertexColors: true,
      transparent: true,
      opacity: SECTION_MOODS.home.pointOpacity,
      depthWrite: false,
    });
    const points = new THREE.Points(planeGeo, pointMat);
    points.position.y = -0.35;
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
        updateVertexColors(lastTheme === "dark");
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
      wireMat.opacity = isDark ? cur.wireOpacity * 1.15 : cur.wireOpacity * 0.72;
      pointMat.opacity = isDark ? cur.pointOpacity * 1.15 : cur.pointOpacity * 0.78;

      for (let i = 0; i < posAttr.count; i++) {
        const bx = baseCoords[i * 3];
        const by = baseCoords[i * 3 + 1];
        const bz = baseCoords[i * 3 + 2];
        const wave =
          Math.sin(bx * cur.frequency + elapsed * 1.6) *
            Math.cos(bz * cur.frequency * 0.8 + elapsed * 1.1) *
            cur.amplitude +
          Math.sin((bx + bz) * 0.35 - elapsed * 0.9) * (cur.amplitude * 0.35);
        posAttr.setY(i, by + wave);
      }
      posAttr.needsUpdate = true;

      camera.position.x = pointer.x * 0.45;
      camera.position.y = 2.2 - pointer.y * 0.25;
      camera.lookAt(0, -0.4, 0);

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
      planeGeo.dispose();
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
              ? "radial-gradient(circle at 75% 22%, rgba(34,211,238,0.12), transparent 45%), radial-gradient(circle at 20% 75%, rgba(59,73,223,0.12), transparent 50%)"
              : "radial-gradient(circle at 75% 22%, rgba(0,140,150,0.08), transparent 45%), radial-gradient(circle at 20% 75%, rgba(35,83,198,0.07), transparent 50%)",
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
