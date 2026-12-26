# V1.2.2 Living Background Study & Architecture

**Date:** 2026-12-26  
**Objective:** Replace the static radial backdrop with a living, low-overhead, section-choreographed WebGL background that preserves V1.2 readability, colors (`#050608` / `#F8F9FA`, `#22D3EE`, `#818CF8`, `#E2E8F0`), and Apple Silicon thermal/GPU efficiency.

---

## 1. Three Prototypes Evaluated

1. **Prototype A — *Quantum Field*:** 3D GPU particle field with cyan & indigo energy pulses propagating across silver nodes.
2. **Prototype B — *Living Matrix*:** Procedural wave pulses and pointer-reactive ripples across the architectural dot-matrix plane.
3. **Prototype C — *Liquid Geometry*:** Drifting silver polygonal Delaunay wireframe surface in depth with parallax.

## 2. Unified Composition (`src/components/LivingBackground.tsx`)

Rather than mounting multiple competing WebGL contexts, `LivingBackground.tsx` runs **one shared Three.js WebGL context** (`fixed inset-0 -z-10 pointer-events-none`) combining:
- A GPU `ShaderMaterial` particle field (`1,100` points desktop / `450` mobile) merging **Quantum Field** and **Living Matrix** wave ripples.
- A depth-layered silver polygonal `LineSegments` lattice (**Liquid Geometry**) that drifts gently and tilts with pointer parallax.

## 3. Section Choreography & Resource Governance

- **Continuous Section Lerping:** Smoothly interpolates `uWaveAmp`, `uSpeed`, `uAccentMix`, and `uMorph` across `#home`, `#projects`, `#case-aether`, `#case-vision`, `#case-dome`, `#lab`, `#ask-ronan`, and `#about`.
- **Resource Controls:** `dpr <= 1.5`, automatic pause on `document.hidden` (`visibilitychange`), `prefers-reduced-motion` detection, user **Animations On/Off** header toggle, and CSS fallback if WebGL is unavailable.
