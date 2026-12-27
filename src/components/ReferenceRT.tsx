"use client";

import { useEffect, useRef, useState } from "react";
import { buildShapeTargets, type StageShape } from "./RTParticleStage";
import { createRTCompositor } from "./rtCompositor";

interface Particle {
  x: number;
  y: number;
  phase: number;
  strength: number;
  detailPhase: number;
  dx: number;
  dy: number;
  vx: number;
  vy: number;
}

export default function ReferenceRT({ dark, playing, shape, label }: {
  dark: boolean;
  playing: boolean;
  shape: StageShape;
  label: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [canvasFallback, setCanvasFallback] = useState(false);
  const props = useRef({ dark, playing, shape });
  useEffect(() => { props.current = { dark, playing, shape }; }, [dark, playing, shape]);

  useEffect(() => {
    const canvas = ref.current;
    const picture = canvas?.parentElement?.querySelector("img");
    if (!canvas || !picture) return;
    const gl = canvasFallback ? null : canvas.getContext("webgl2", { alpha: true, antialias: false });
    const compositor = gl ? createRTCompositor(gl) : undefined;
    const context = !gl ? canvas.getContext("2d", { alpha: true }) : undefined;
    if (!context && !compositor) return;

    const base = document.createElement("canvas");
    const atlas = document.createElement("canvas");
    const matte = base.getContext("2d", { willReadFrequently: true });
    const ink = atlas.getContext("2d");
    const nightAtlas = document.createElement("canvas");
    const nightBase = document.createElement("canvas");
    const nightInk = nightAtlas.getContext("2d");
    const nightMatte = nightBase.getContext("2d");
    if (!matte || !ink || !nightInk || !nightMatte) return;
    const tile = 3;
    let particles: Particle[] = [];
    let regions = new Float32Array();
    let source = "";
    let checkedRender = false;
    let frame = 0;
    let width = 0;
    let height = 0;
    let time = 0;
    let previous = 0;
    let visible = true;
    let mix = 0;
    let lastMode: StageShape = "rt";
    let targets: Float32Array | undefined;
    let pointer: { x: number; y: number } | null = null;

    let disposed = false;
    let pending = "";
    let retryAfter = 0;
    async function load() {
      const url = picture!.currentSrc;
      if (!url || url === source || url === pending || performance.now() < retryAfter) return;
      pending = url;
      let bitmap: ImageBitmap;
      try {
        const response = await fetch(url);
        if (!response.ok) throw new Error("RT artwork could not be loaded");
        bitmap = await createImageBitmap(await response.blob());
      } catch {
        if (pending === url) pending = "";
        retryAfter = performance.now() + 600;
        return;
      }
      if (disposed || url !== picture!.currentSrc) {
        bitmap.close();
        return;
      }
      source = url;
      base.width = atlas.width = nightAtlas.width = nightBase.width = bitmap.width;
      base.height = atlas.height = nightAtlas.height = nightBase.height = bitmap.height;
      matte!.drawImage(bitmap, 0, 0);
      bitmap.close();
      const background = matte!.getImageData(0, 0, base.width, base.height);
      const foreground = ink!.createImageData(base.width, base.height);
      particles = [];
      for (let y = 0; y < base.height; y += tile) {
        for (let x = 0; x < base.width; x += tile) {
          let strength = 0;
          for (let j = y; j < Math.min(y + tile, base.height); j++) {
            for (let i = x; i < Math.min(x + tile, base.width); i++) {
              const pixel = (j * base.width + i) * 4;
              const a = background.data[pixel + 3];
              const light = (background.data[pixel] + background.data[pixel + 1] + background.data[pixel + 2]) / 3;
              if (light > 198 || a < 12) continue;
              foreground.data.set(background.data.subarray(pixel, pixel + 4), pixel);
              background.data[pixel + 3] = 0;
              strength = Math.max(strength, (1 - light / 255) * a / 255);
            }
          }
          if (strength) particles.push({ x, y, strength, phase: (x * 0.028 + y * 0.042) % (2 * Math.PI), detailPhase: (x * 17.37 + y * 28.41) % (2 * Math.PI), dx: 0, dy: 0, vx: 0, vy: 0 });
        }
      }
      matte!.putImageData(background, 0, 0);
      ink!.putImageData(foreground, 0, 0);
      for (let i = 0; i < foreground.data.length; i += 4) {
        const [r, g, b] = [foreground.data[i], foreground.data[i + 1], foreground.data[i + 2]];
        const intensity = 1 - (r + g + b) / 765;
        foreground.data[i] = 60 + intensity * 110;
        foreground.data[i + 1] = 85 + (g / Math.max(25, b)) * 135;
        foreground.data[i + 2] = 215 + intensity * 40;

        const shade = (background.data[i] + background.data[i + 1] + background.data[i + 2]) / 3;
        background.data[i] = 70;
        background.data[i + 1] = 170;
        background.data[i + 2] = 240;
        background.data[i + 3] *= Math.max(0, (244 - shade) / 46);
      }
      nightInk!.putImageData(foreground, 0, 0);
      nightMatte!.putImageData(background, 0, 0);
      regions = new Float32Array(particles.length * 8);
      compositor?.upload([base, atlas, nightBase, nightAtlas]);
      checkedRender = false;
    }

    const observer = new ResizeObserver(() => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      context?.setTransform(canvas.width / Math.max(1, width), 0, 0, canvas.height / Math.max(1, height), 0, 0);
      load();
    });
    observer.observe(canvas);
    const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    intersection.observe(canvas);

    const move = (event: PointerEvent) => { pointer = { x: event.clientX, y: event.clientY }; };
    const leave = () => { pointer = null; };
    for (const event of ["pointermove", "pointerdown"] as const) canvas.addEventListener(event, move, { passive: true });
    for (const event of ["pointerleave", "pointerup", "pointercancel"]) canvas.addEventListener(event, leave);
    window.addEventListener("scroll", leave, { passive: true });
    const loseContext = () => { delete canvas.dataset.ready; };
    canvas.addEventListener("webglcontextlost", loseContext);
    picture.addEventListener("load", load);
    load();

    function draw(now: number) {
      frame = requestAnimationFrame(draw);
      const dt = Math.min((now - previous) / 1000, 0.035);
      previous = now;
      const { dark, playing, shape } = props.current;
      if (!source) load();
      if (!visible || document.hidden || gl?.isContextLost() || !particles.length || !width || !height) return;
      if (shape !== "rt" && shape !== lastMode) {
        lastMode = shape;
        targets = buildShapeTargets(particles.length, shape);
      }
      const goal = shape === "rt" ? 0 : 1;
      if (mix === 1 && goal === 1) return;
      mix = playing ? Math.max(0, Math.min(1, mix + dt * (goal === 1 ? 2.35 : -2.35))) : goal;
      const easedMix = mix * mix * (3 - 2 * mix);
      if (playing) time += dt;
      const sx = width / base.width;
      const sy = height / base.height;
      const rect = pointer ? canvas!.getBoundingClientRect() : null;
      const px = pointer && rect ? pointer.x - rect.left : -9999;
      const py = pointer && rect ? pointer.y - rect.top : -9999;
      context?.clearRect(0, 0, width, height);
      context?.drawImage(dark ? nightBase : base, 0, 0, width, height);
      const sprites = dark ? nightAtlas : atlas;
      let index = 0;
      for (const p of particles) {
        const target = index * 3;
        index++;
        const focal = targets && easedMix > 0
          ? height / (2 * Math.tan(Math.PI / 10) * (7.15 - targets[target + 2]))
          : 0;
        const x = targets && focal ? p.x * sx * (1 - easedMix) + (width / 2 + targets[target] * focal) * easedMix : p.x * sx;
        const y = targets && focal ? p.y * sy * (1 - easedMix) + (height / 2 - targets[target + 1] * focal) * easedMix : p.y * sy;
        const flowX = playing
          ? Math.sin(time * 1.45 + p.phase) * (0.33 + 0.9 * p.strength) + Math.sin(time * 1.9 + p.detailPhase) * 0.14
          : 0;
        const flowY = playing
          ? Math.cos(time * 1.25 + p.phase) * (0.28 + 0.64 * p.strength) + Math.cos(time * 1.7 + p.detailPhase) * 0.14
          : 0;
        const rx = x + flowX - px;
        const ry = y + flowY - py;
        const distance = Math.hypot(rx, ry);
        const displacement = playing ? 42 * Math.max(0, 1 - distance / 68) ** 2 : 0;
        const inverse = 1 / Math.max(1, distance);
        if (playing) {
          p.vx += ((displacement * rx * inverse - p.dx) * 125 - p.vx * 13) * dt;
          p.vy += ((displacement * ry * inverse - p.dy) * 125 - p.vy * 13) * dt;
          p.dx += p.vx * dt;
          p.dy += p.vy * dt;
        }
        const tw = Math.min(tile, base.width - p.x);
        const th = Math.min(tile, base.height - p.y);
        const feather = playing ? 0.18 : 0;
        const left = x + flowX + p.dx - feather;
        const top = y + flowY + p.dy - feather;
        const sw = tw * sx + 2 * feather;
        const sh = th * sy + 2 * feather;
        if (context) {
          context.drawImage(sprites, p.x, p.y, tw, th, left, top, sw, sh);
        } else {
          const offset = (index - 1) * 8;
          regions[offset] = left;
          regions[offset + 1] = top;
          regions[offset + 2] = sw;
          regions[offset + 3] = sh;
          regions[offset + 4] = p.x / base.width;
          regions[offset + 5] = p.y / base.height;
          regions[offset + 6] = tw / base.width;
          regions[offset + 7] = th / base.height;
        }
      }
      compositor?.render(width, height, dark, regions);
      if (!checkedRender) {
        checkedRender = true;
        if (gl && !dark) {
          const pixel = new Uint8Array(4);
          gl.readPixels(Math.floor(gl.drawingBufferWidth * 0.9), Math.floor(gl.drawingBufferHeight * 0.5), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
          if (!pixel[3]) {
            setCanvasFallback(true);
            return;
          }
        }
        canvas!.dataset.ready = "true";
      }
    }
    frame = requestAnimationFrame(draw);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      compositor?.dispose();
      observer.disconnect();
      intersection.disconnect();
      for (const event of ["pointermove", "pointerdown"] as const) canvas.removeEventListener(event, move);
      for (const event of ["pointerleave", "pointerup", "pointercancel"]) canvas.removeEventListener(event, leave);
      window.removeEventListener("scroll", leave);
      canvas.removeEventListener("webglcontextlost", loseContext);
      picture.removeEventListener("load", load);
    };
  }, [canvasFallback]);

  return <canvas key={String(canvasFallback)} ref={ref} className="portfolio-rt-canvas" role="img" aria-label={label} />;
}
