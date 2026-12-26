# V1.1 Creative Direction Research & Concept Selection

**Date:** 2026-12-26  
**Objective:** Transform `ronan-tayou-portfolio` from a structured technical dashboard (V1.0) into an editorial, spatial, interactive creative-engineering exhibition while preserving 100% of its scientific rigor, deterministic labs, and Recruiter Mode.

---

## 1. Benchmark Analysis (International Creative Engineering)

| Reference | Core Strengths Observed | Adaptation for Ronan Tayou (`Exploring Intelligence`) |
| --- | --- | --- |
| **Lusion** | Full-bleed WebGL depth, organic particle/fluid motion, zero boxed containers, cinematic scroll pacing | Frameless WebGL `RT` particle stage integrated directly into the hero canvas (`min-h-[92vh]`), ambient radial depth |
| **Bruno Simon** | Interactive playground that proves engineering skill immediately through direct manipulation | Interactive `RT` particle morphing + live Quant/Elasticity/Multimodal labs embedded cleanly in the narrative |
| **Bartosz Ciechanowski** | Explorable explanations with crisp mathematical diagrams and progressive visual clarity | Progressive disclosure: clean visual + mathematical essence first, expandable technical/pipeline deep-dive on demand |
| **Aristide Benoist** | Monumental editorial typography, generous negative space, asymmetric grid rhythm, subtle parallax | `Instrument Serif` + `Space Grotesk` + `JetBrains Mono`, `RONAN TAYOU` monumental hero, asymmetric `5/7` and `7/5` spreads |
| **Awwwards / GSAP Showcase** | Scroll-triggered choreography (`IntersectionObserver` + CSS transitions) without hijacking native scroll | Non-blocking `ScrollReveal` transitions, chapter numbering (`01`–`05`), mobile-first bottom dock + snap-scroll gallery |

---

## 2. Three Comparable Artistic Proposals

### Concept A — *Kinetic Scientific Monograph* (Selected)
- **Aesthetic:** Museum-grade editorial typography (`Instrument Serif` + `Space Grotesk`) paired with frameless WebGL particle physics (`RT` monogram), hairline dividers (`1px` subtle rules), generous negative space, and bespoke domain plates (Cobalt for Quant, Botanical Emerald for Vision, Warm Amber for Le Dôme, Slate Violet for Alignment).
- **Strengths:** Balances recruiter legibility and scientific credibility with unmistakable artistic personality; avoids looking like a SaaS dashboard; performs smoothly at 60fps in static export (`$0.00` hosting).

### Concept B — *Spatial Observatory*
- **Aesthetic:** Pure dark-only 3D orbital universe where every project is a floating planet/node in a continuous WebGL canvas.
- **Trade-off:** Visually striking, but weakens light-mode editorial elegance, complicates mobile touch ergonomics, and risks burying verified metrics behind heavy 3D camera navigation.

### Concept C — *Interactive Instrument*
- **Aesthetic:** Precision Dieter Rams / Teenage Engineering hardware console with tactile dials, modular racks, and oscilloscopes.
- **Trade-off:** Very cohesive for engineering tools, but retains a boxed/grid-heavy visual rhythm similar to the V1.0 dashboard look we are intentionally moving away from.

---

## 3. Decision: *Kinetic Scientific Monograph*

**Concept A** is selected and implemented in V1.1:
1. **Monumental Identity:** `RONAN TAYOU` in expressive serif/sans scale (`clamp(3.6rem, 11vw, 9.5rem)`) with a custom geometric `RT` SVG monogram.
2. **Frameless Hero:** Full-bleed WebGL `RT` particle stage without rectangular borders.
3. **Asymmetric Editorial Flow:** Eliminates repetitive `rounded-3xl border` card grids in favor of open spreads, hairline dividers, visual project plates, and progressive disclosure (`Inspect Architecture & Metrics`).
4. **Dual Art Directions:** *Obsidian Gallery* (`#07080B`) and *Alabaster Monograph* (`#F7F4ED`).
