# Ronan Tayou — Exploring Intelligence (V1.1)

**Interactive Scientific Monograph · Artificial Intelligence, Data Science & Quantitative Finance**

- **Live Portfolio (GitHub Pages):** https://sariel398.github.io/ronan-tayou-portfolio/
- **Recruiter Fast-Brief Mode:** https://sariel398.github.io/ronan-tayou-portfolio/?mode=recruiter
- **V1.1 Demo Videos (Release `v1.1.0`):** https://github.com/sariel398/ronan-tayou-portfolio/releases/tag/v1.1.0
- **Internship Availability:** Starting **April 5, 2027** (Data Science, AI Engineering, Quantitative Finance)

---

## V1.0 vs V1.1 Creative Direction Overhaul (*Kinetic Scientific Monograph*)

| V1.0 (Initial Dashboard Layout) | V1.1 (Kinetic Scientific Monograph) |
| --- | --- |
| ![V1.0 Before](docs/previews/v1_0_before/desktop_1920_dark.png) | ![V1.1 Dark](docs/previews/desktop_1920_dark.png) |

| Alabaster Monograph (Light) | Projects Universe (Visual Plates) |
| --- | --- |
| ![V1.1 Light](docs/previews/desktop_1920_light.png) | ![V1.1 Projects](docs/previews/projects_universe.png) |

| Recruiter Mode (`?mode=recruiter`) | Mobile (`390×844` + Floating Dock) |
| --- | --- |
| ![Recruiter Mode](docs/previews/recruiter_mode.png) | ![Mobile](docs/previews/mobile_390.png) |

---

## Architecture & Highlights

- **Monumental Editorial Typography & `RT` Identity:** `Instrument Serif` + `Space Grotesk` + `JetBrains Mono` paired with a custom geometric `RT` SVG monogram (`RTMonogram.tsx`) and frameless full-bleed WebGL `RTParticleStage.tsx` (1,800 particles, 6 morph states, `IntersectionObserver` pause, `prefers-reduced-motion`, `Skip` button).
- **Dual Art Directions:** *Obsidian Gallery* (`#07080B`) and *Alabaster Monograph* (`#F7F4ED`), asymmetric spreads, hairline dividers, and progressive disclosure across case studies.
- **Visual Project Universe (`ProjectUniverse.tsx`):** Exploration & Collection modes featuring isolated Aether V1.5.3 captures, procedural 3D Vision & Le Dôme editorial plates, and horizontal snap-scroll on mobile.
- **Deterministic Scientific Labs & Ask Ronan (`labMath.ts`, `askRonan.ts`):** 100% client-side VaR/CVaR Monte Carlo simulator, Le Dôme elasticity explorer (`R² = 0.692`, `-40.48%` MAE), multimodal CLIP (`1,044-D`) / SigLIP2 (`788-D`) + Depth Pro 2 (`20-D`) calculator, and bilingual FR/EN documentary assistant.

---

## Local Verification

```bash
npm ci
npx tsc --noEmit
npm run lint
npm test
npm run build
```
