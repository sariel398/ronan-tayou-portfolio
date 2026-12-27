"use client";

import { useEffect, useRef, useState } from "react";
import { buildShapeTargets, type StageShape } from "./RTParticleStage";
import { flux, tips } from "./rtFlux.mjs";
import { createRTCompositor } from "./rtCompositor";

interface Particle {
  x: number;
  y: number;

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
  const lightRef = useRef<HTMLCanvasElement>(null);
  const [canvasFallback, setCanvasFallback] = useState(false);
  const props = useRef({ dark, playing, shape });
  useEffect(() => { props.current = { dark, playing, shape }; }, [dark, playing, shape]);

  useEffect(() => {
    const canvas = ref.current;
    const picture = canvas?.parentElement?.querySelector("img");
    const lightCanvas = lightRef.current;
    const overlay = lightCanvas?.getContext("2d");
    if (!canvas || !picture || !lightCanvas || !overlay) return;

    const sheen = document.createElement("canvas");
    const sheenContext = sheen.getContext("2d")!;
    let sheenPixels: ImageData;
    let highlights: { pixel: number; phase: number; weight: number }[] = [];
    let sparkleAnchors: { bx: number; by: number; phase: number }[] = [];
    const orbitMotion = Array.from({ length: 215 }, () => ({ dx: 0, dy: 0, vx: 0, vy: 0 }));
    let tipAreas: { left: number; top: number; width: number; height: number }[] = [];

    function spring(p: { dx: number; dy: number; vx: number; vy: number }, x: number, y: number, px: number, py: number, dt: number) {
      const rx = x - px;
      const ry = y - py;
      const distance = Math.hypot(rx, ry);
      const force = 42 * Math.max(0, 1 - distance / 68) ** 2 / Math.max(1, distance);
      p.vx += ((force * rx - p.dx) * 125 - p.vx * 13) * dt;
      p.vy += ((force * ry - p.dy) * 125 - p.vy * 13) * dt;
      p.dx += p.vx * dt;
      p.dy += p.vy * dt;
    }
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
      const fitX = base.width / 1048;
      const fitY = base.height / 462;
      tipAreas = tips.map(([x, y]) => ({
        left: (x - 624 - 12) * fitX,
        top: (y - 54 - 12) * fitY,
        width: 25 * fitX,
        height: 25 * fitY,
      }));
      sheen.width = base.width;
      sheen.height = base.height;
      sheenPixels = sheenContext.createImageData(base.width, base.height);
      highlights = [];
      const strideX = Math.max(1, Math.round(fitX * 2));
      const strideY = Math.max(1, Math.round(fitY * 2));
      const protectedPixel = (x: number, y: number) => tipAreas.some(area =>
        x >= area.left && x < area.left + area.width && y >= area.top && y < area.top + area.height);

      for (let y = Math.max(strideY * 6, Math.round(56 * fitY)); y < Math.min(base.height - strideY * 6, 414 * fitY); y++) {
        for (let x = Math.max(strideX * 6, Math.round(287 * fitX)); x < Math.min(base.width - strideX * 6, 796 * fitX); x++) {
          const pixel = (y * base.width + x) * 4;
          const red = background.data[pixel];
          if (red > 110 || background.data[pixel + 2] - red < 14 || protectedPixel(x, y)) continue;
          let neighbours = 0;
          for (let dy = -6; dy <= 6; dy++) {
            for (let dx = -6; dx <= 6; dx++) {
              const sample = ((y + dy * strideY) * base.width + x + dx * strideX) * 4;
              if (background.data[sample] < 158 && background.data[sample + 3] > 0) neighbours++;
            }
          }
          if (neighbours <= 110) continue;
          const strength = Math.min(1, (neighbours - 110) / 42);
          highlights.push({
            pixel,
            phase: 0.025 * (624 + x / fitX) + 0.033 * (54 + y / fitY) + 0.18 * Math.sin(x * 47 + y * 31),
            weight: 51 * strength * strength * (3 - 2 * strength),
          });
          sheenPixels.data.set([16, 195, 222], pixel);
        }
      }
      sparkleAnchors = [];
      const sparkleStep = Math.max(1, Math.floor(highlights.length / 45));
      for (let k = 0; k < highlights.length && sparkleAnchors.length < 45; k += sparkleStep) {
        const pxIdx = highlights[k].pixel / 4;
        sparkleAnchors.push({
          bx: pxIdx % base.width,
          by: Math.floor(pxIdx / base.width),
          phase: (k * 1.6180339) % (2 * Math.PI),
        });
      }
      particles = [];
      for (let y = 0; y < base.height; y += tile) {
        for (let x = 0; x < base.width; x += tile) {
          let hasGrain = false;
          for (let j = y; j < Math.min(y + tile, base.height); j++) {
            for (let i = x; i < Math.min(x + tile, base.width); i++) {
              const pixel = (j * base.width + i) * 4;
              const a = background.data[pixel + 3];
              const light = (background.data[pixel] + background.data[pixel + 1] + background.data[pixel + 2]) / 3;
              if (light > 198 || a < 12 || protectedPixel(i, j)) continue;
              foreground.data.set(background.data.subarray(pixel, pixel + 4), pixel);
              background.data[pixel + 3] = 0;
              hasGrain = true;
            }
          }
          if (hasGrain) particles.push({ x, y, dx: 0, dy: 0, vx: 0, vy: 0 });
        }
      }
      matte!.putImageData(background, 0, 0);
      ink!.putImageData(foreground, 0, 0);
      for (let i = 0; i < foreground.data.length; i += 4) {
        const [r, g, b] = [foreground.data[i], foreground.data[i + 1], foreground.data[i + 2]];
        const intensity = 1 - (r + g + b) / 765;
        foreground.data[i] = Math.round((60 + intensity * 110) * 0.82);
        foreground.data[i + 1] = Math.round((85 + (g / Math.max(25, b)) * 135) * 0.82);
        foreground.data[i + 2] = Math.round((215 + intensity * 40) * 0.82);

        const shade = (background.data[i] + background.data[i + 1] + background.data[i + 2]) / 3;
        background.data[i] = 56;
        background.data[i + 1] = 136;
        background.data[i + 2] = 192;
        background.data[i + 3] *= Math.max(0, (244 - shade) / 46) * 0.78;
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
      lightCanvas.width = canvas.width;
      lightCanvas.height = canvas.height;
      overlay.setTransform(canvas.width / Math.max(1, width), 0, 0, canvas.height / Math.max(1, height), 0, 0);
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
    const resetClock = () => { previous = 0; };
    document.addEventListener("visibilitychange", resetClock);
    const loseContext = () => { delete canvas.dataset.ready; };
    canvas.addEventListener("webglcontextlost", loseContext);
    picture.addEventListener("load", load);
    load();

    function draw(now: number) {
      frame = requestAnimationFrame(draw);
      const previousFrame = previous;
      const dt = previousFrame ? Math.min((now - previousFrame) / 1000, 0.035) : 0;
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
      if (playing) time = (time + (previousFrame ? (now - previousFrame) / 1000 : 0)) % 18;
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
        if (playing && (pointer || Math.abs(p.dx) + Math.abs(p.dy) + Math.abs(p.vx) + Math.abs(p.vy) > 0.001)) {
          spring(p, x + tile * sx / 2, y + tile * sy / 2, px, py, dt);
        }
        const tw = Math.min(tile, base.width - p.x);
        const th = Math.min(tile, base.height - p.y);
        const left = x + p.dx;
        const top = y + p.dy;
        const sw = tw * sx;
        const sh = th * sy;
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
      overlay!.clearRect(0, 0, width, height);
      if (shape === "rt") {
        const orbitScale = Math.min(width / 1048, height / 462);
        for (const { pixel, phase, weight } of highlights) {
          const pulse = 0.5 + 0.5 * Math.cos(phase - 4 * Math.PI * time / 18);
          sheenPixels.data[pixel + 3] = weight * (dark ? 0.78 : 1) * pulse ** 3;
        }
        sheenContext.putImageData(sheenPixels, 0, 0);
        overlay!.drawImage(sheen, 0, 0, width, height);
        const drawGlint = (gx: number, gy: number, arm: number, alphaVal: number) => {
          overlay!.save();
          overlay!.strokeStyle = dark
            ? `rgba(224,250,255,${(alphaVal * 0.78).toFixed(3)})`
            : `rgba(255,255,255,${(alphaVal * 0.92).toFixed(3)})`;
          overlay!.lineWidth = 0.85;
          overlay!.beginPath();
          overlay!.moveTo(gx - arm, gy);
          overlay!.lineTo(gx + arm, gy);
          overlay!.moveTo(gx, gy - arm);
          overlay!.lineTo(gx, gy + arm);
          overlay!.stroke();
          overlay!.fillStyle = `rgba(235,252,255,${alphaVal.toFixed(3)})`;
          overlay!.beginPath();
          overlay!.arc(gx, gy, 1.05, 0, 2 * Math.PI);
          overlay!.fill();
          overlay!.restore();
        };
        const cycleRad = time * (2 * Math.PI / 18);
        for (const a of sparkleAnchors) {
          const glint = Math.pow(0.5 + 0.5 * Math.sin(cycleRad * 4 + a.phase), 14);
          if (glint > 0.25) {
            drawGlint(a.bx * sx, a.by * sy, (2.2 + glint * 2.4) * orbitScale, glint * 0.85);
          }
        }
        let orbitIndex = 0;
        flux(time, (x, y, radius, red, green, blue, alpha) => {
          const idx = orbitIndex++;
          const p = orbitMotion[idx];
          if (x < 676 || x > 1667 || y < 63 || y > 506 || alpha < 0.01) return;
          const cx = (x - 624) * width / 1048;
          const cy = (y - 54) * height / 462;
          if (playing) spring(p, cx, cy, px, py, dt);
          const glint = Math.pow(0.5 + 0.5 * Math.sin(cycleRad * 3 + idx * 1.7), 10);
          const pxPos = cx + p.dx;
          const pyPos = cy + p.dy;
          const rScaled = radius * orbitScale * (1 + glint * 0.22);
          overlay!.fillStyle = dark
            ? `rgba(${Math.round(Math.min(255, red + 90 + glint * 35) * 0.84)},${Math.round(Math.min(255, green + 74 + glint * 35) * 0.84)},${Math.round(Math.min(255, blue + 65 + glint * 25) * 0.84)},${Math.min(1, alpha * (1.06 + glint * 0.25)).toFixed(3)})`
            : `rgba(${Math.min(255, Math.round(red + glint * 55))},${Math.min(255, Math.round(green + glint * 65))},${Math.min(255, Math.round(blue + glint * 40))},${Math.min(1, alpha * (1.08 + glint * 0.28)).toFixed(3)})`;
          overlay!.beginPath();
          overlay!.arc(pxPos, pyPos, rScaled, 0, 2 * Math.PI);
          overlay!.fill();
          if (glint > 0.38) {
            drawGlint(pxPos, pyPos, (2.0 + glint * 2.5) * orbitScale, glint * alpha * 0.9);
          }
        });
        for (const area of tipAreas) {
          const { left, top, width: tipWidth, height: tipHeight } = area;
          overlay!.clearRect(left * sx, top * sy, tipWidth * sx, tipHeight * sy);
          overlay!.drawImage(dark ? nightBase : base, left, top, tipWidth, tipHeight,
            left * sx, top * sy, tipWidth * sx, tipHeight * sy);
        }
      }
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
      document.removeEventListener("visibilitychange", resetClock);
      picture.removeEventListener("load", load);
    };
  }, [canvasFallback]);

  return (
    <>
      <canvas key={String(canvasFallback)} ref={ref} className="portfolio-rt-canvas" role="img" aria-label={label} />
      <canvas ref={lightRef} className="portfolio-rt-canvas portfolio-rt-light" aria-hidden="true" />
    </>
  );
}
