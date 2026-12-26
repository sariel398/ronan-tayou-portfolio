# Ronan Tayou — Exploring Intelligence (V1.2.2)

**Interactive Scientific Monograph · Artificial Intelligence, Data Science & Quantitative Finance**

- **Live Portfolio (GitHub Pages):** https://sariel398.github.io/ronan-tayou-portfolio/
- **Recruiter Fast-Brief Mode:** https://sariel398.github.io/ronan-tayou-portfolio/?mode=recruiter
- **V1.2.2 Demo Videos (Release `v1.2.2`):** https://github.com/sariel398/ronan-tayou-portfolio/releases/tag/v1.2.2
- **Internship Availability:** Starting **April 5, 2027** (Data Science, AI Engineering, Quantitative Finance)

---

## V1.0 vs V1.2.2 Visual Evolution

| V1.0 (Initial Dashboard Layout) | V1.2.2 (Living Wave Terrain & Monograph) |
| --- | --- |
| ![V1.0 Before](docs/previews/v1_0_before/desktop_1920_dark.png) | ![V1.2.2 Dark](docs/previews/desktop_1920_dark.png) |

| Alabaster Monograph (Light) | Ask Ronan (Client-Side Conversational Guide) |
| --- | --- |
| ![V1.2.2 Light](docs/previews/desktop_1920_light.png) | ![Ask Ronan](docs/previews/ask_ronan_chat.png) |

| Projects Universe (Visual Plates) | Mobile (`390×844` + Floating Dock) |
| --- | --- |
| ![Projects](docs/previews/projects_universe.png) | ![Mobile](docs/previews/mobile_390.png) |

---

## Architecture & Highlights

- **Shared WebGL Living Background (`LivingBackground.tsx`):** Single GPU `ShaderMaterial` terrain combining ordered dot-matrix wave fields (`64×44` desktop / `36×26` mobile) and a synchronized wireframe ridge mesh (`#22D3EE` → `#3B82F6` → `#818CF8`), pointer-reactive, section-choreographed across 8 anchors, paused on `document.hidden`, `prefers-reduced-motion` aware, and toggleable from the header.
- **Intelligent Client-Side Ask Ronan (`askRonan.ts`, `AskRonanPanel.tsx`):** Bilingual FR/EN documentary retrieval with stop-word filtering, accent/typo tolerance (Levenshtein), synonym expansion, multi-turn session context, confidence gating, progressive typing, clickable citations, and 57+ automated tests (`tests/askRonan50.test.ts` + `tests/portfolio.test.ts`).
- **Monumental Editorial Typography & `RT` Identity:** `Instrument Serif` + `Space Grotesk` + `JetBrains Mono`, geometric `RT` SVG monogram (`RTMonogram.tsx`), and frameless 3D WebGL `RTParticleStage.tsx`.
- **Deterministic Scientific Labs (`labMath.ts`):** Client-side VaR/CVaR Monte Carlo simulator, Le Dôme elasticity explorer (`R² = 0.692`, `-40.48%` MAE), and multimodal CLIP (`1,044-D`) / SigLIP2 (`788-D`) + Depth Pro 2 (`20-D`) calculator.

---

## Local Verification

```bash
npm ci
npx tsc --noEmit
npm run lint
npm test
npm run build
```
