# Ronan Tayou — Exploring Intelligence (V1.3)

**Interactive Scientific Monograph · Artificial Intelligence, Data Science & Quantitative Finance**

- **Live Portfolio (GitHub Pages):** https://sariel398.github.io/ronan-tayou-portfolio/
- **Recruiter Fast-Brief Mode:** https://sariel398.github.io/ronan-tayou-portfolio/?mode=recruiter
- **V1.3 Research Demo Videos (Release `v1.3.0`):** https://github.com/sariel398/ronan-tayou-portfolio/releases/tag/v1.3.0
- **Internship Availability:** Starting **April 5, 2027** (Data Science, AI Engineering, Quantitative Finance)

---

## V1.0 vs V1.2.2 Visual Evolution

| V1.0 (Initial Dashboard Layout) | V1.3 (Living Wave Terrain & Esoptron) |
| --- | --- |
| ![V1.0 Before](docs/previews/v1_0_before/desktop_1920_dark.png) | ![V1.3 Dark](docs/previews/desktop_1920_dark.png) |

| Alabaster Monograph (Light) | ESOPTRON (Client-Side Documentary Assistant) |
| --- | --- |
| ![V1.3 Light](docs/previews/desktop_1920_light.png) | ![Esoptron](docs/previews/esoptron_chat.png) |

| Projects Universe (Visual Plates) | Mobile (`390×844` + Floating Dock) |
| --- | --- |
| ![Projects](docs/previews/projects_universe.png) | ![Mobile](docs/previews/mobile_390.png) |

---

## Architecture & Highlights

- **Shared WebGL Living Background (`LivingBackground.tsx`):** Single GPU `ShaderMaterial` terrain combining ordered dot-matrix wave fields (`64×44` desktop / `36×26` mobile) and a synchronized wireframe ridge mesh (`#22D3EE` → `#3B82F6` → `#818CF8`), pointer-reactive, section-choreographed across 8 anchors, paused on `document.hidden`, `prefers-reduced-motion` aware, and toggleable from the header.
- **ESOPTRON — Assistant personnel de Ronan (`askRonan.ts`, `AskRonanPanel.tsx`):** Public client-side documentary edition of the assistant built for Aether Quant AI (zero API keys, not connected to private Aether backend), with `#esoptron` & `#ask-ronan` compatibility, bilingual FR/EN retrieval, typo tolerance, multi-turn context, and 57+ automated tests (`tests/askRonan50.test.ts` + `tests/portfolio.test.ts`).
- **Translucent Readability Veil & 3-Tab Interactive Research Bench (`globals.css`, `InteractiveLab.tsx`):** Feathered `.reading-veil` for WCAG AA contrast over `LivingBackground` in both Light and Dark themes, plus live tabs for Risk/Monte Carlo, CLIP/SigLIP2 Multimodal Fusion, and Le Dôme Elasticity.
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
