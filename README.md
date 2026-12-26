# Ronan Tayou — Exploring Intelligence

**Interactive Engineering Portfolio · Artificial Intelligence, Data Science & Quantitative Finance**

- **Live Portfolio (GitHub Pages):** https://sariel398.github.io/ronan-tayou-portfolio/
- **Recruiter Fast-Brief Mode:** https://sariel398.github.io/ronan-tayou-portfolio/?mode=recruiter
- **Internship Availability:** Starting **April 5, 2027** (Data Science, AI Engineering, Quantitative Finance)

---

## Visual Preview

| Obsidian Studio (Dark) | Alabaster Paper (Light) |
| --- | --- |
| ![Desktop Dark](docs/previews/desktop_1920_dark.png) | ![Desktop Light](docs/previews/desktop_1920_light.png) |

| Recruiter Mode (`?mode=recruiter`) | Mobile (`390×844`) |
| --- | --- |
| ![Recruiter Mode](docs/previews/recruiter_mode.png) | ![Mobile](docs/previews/mobile_390.png) |

---

## Architecture & Highlights

- **3D WebGL Particle Stage (`RTParticleStage.tsx`):** 1,800-particle Three.js morphing monogram (`RT` -> Point Cloud -> Neural Graph -> Mathematical Surface -> Financial Manifold -> Constellation), pointer/touch reactive, `IntersectionObserver` pause, `prefers-reduced-motion` support, and instant `Skip` control.
- **Dual-Mode Project Universe (`ProjectUniverse.tsx`):** Exploration Mode + Collection Mode across Tiers A–E (`Aether Quant AI`, `Multimodal Facial Expression & Monocular Depth`, `Le Dôme`, `Flow`, `LLM-WMDP-Evaluation`).
- **Interactive Case Studies:**
  - `AetherCaseStudy.tsx`: 6 isolated V1.5.3 workspace captures + 7-stage financial data pipeline.
  - `MultimodalVisionStudy.tsx`: Procedural 3D Three.js synthetic relief + interactive CLIP (`1,044-D`) / SigLIP2 (`788-D`) + Depth Pro 2 (`20-D`) fusion explorer.
  - `LeDomeDataStory.tsx`: Interactive price-elasticity curve reproducing verified `R² = 0.692` and `-40.48%` MAE reduction.
- **Interactive Engineering Lab (`InteractiveLab.tsx` & `src/lib/labMath.ts`):** Client-side deterministic Portfolio Risk & Monte Carlo simulator, Le Dôme elasticity explorer, and multimodal embedding calculator.
- **Ask Ronan (`AskRonanPanel.tsx` & `src/lib/askRonan.ts`):** Bilingual FR/EN documentary assistant grounded strictly in verified public records (`src/data/knowledgeBase.ts`).
- **Navigation & Accessibility:** `Cmd+K` / `Ctrl+K` Command Palette (`CommandPalette.tsx`), bilingual FR/EN toggle, Light/Dark themes, zero backend dependencies (`output: "export"`).

---

## Local Verification

```bash
npm ci
npx tsc --noEmit
npm run lint
npm test
npm run build
```
