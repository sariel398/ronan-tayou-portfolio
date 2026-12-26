# V1.2.3 & V1.3 Report — Readability Veil, Esoptron Identity & Interactive Research Bench

**Date:** 2026-12-26  
**Baseline Tag:** `v1.2.2-approved` (`b4e8df7`)  
**Live Portfolio (V1.3):** https://sariel398.github.io/ronan-tayou-portfolio/  

---

## 1. Translucent Readability Veil (Dark & Light Themes)

- Added `.reading-veil` in `src/app/globals.css`: borderless radial feathering with `backdrop-filter: blur(5px)` and soft edge fade (`rgba(5,7,14,0.76 -> 0.18)` in Dark mode, `rgba(248,249,250,0.88 -> 0.24)` in Light mode), ensuring WCAG AA contrast across text, captions, percentages, and charts without opaque boxes or heavy borders, while leaving `LivingBackground` vibrant in open areas and behind the 3D `RT` stage.

## 2. Esoptron Identity & Full Link Compatibility

- Renamed **Ask Ronan** to **ESOPTRON — Assistant personnel de Ronan Tayou** (`ESOPTRON — Ronan Tayou's personal assistant`) across `AskRonanPanel.tsx`, `CommandPalette.tsx`, `page.tsx` (header, desktop pill, mobile dock), `layout.tsx`, and `knowledgeBase.ts`.
- Preserved `#ask-ronan` alongside `#esoptron` so all existing links continue to work.
- Added the requested greeting (`"Bonjour, je suis Esoptron, l'assistant numérique de Ronan..."`) and honest disclosure that this is the **100% client-side public documentary edition** of the assistant developed for Aether Quant AI (not connected to Aether's private AI backend).

## 3. V1.3 Interactive Research Bench (`InteractiveLab.tsx`)

- Enriched `#lab` with 3 interactive tabs powered by deterministic `labMath.ts` functions:
  1. **Risk & Monte Carlo** (`computePortfolioLab`)
  2. **Multimodal Fusion** (`computeMultimodalFusion` — `CLIP ViT-L/14` `1,044-D` vs `SigLIP2 B/16` `788-D` + `20-D` Depth Pro 2)
  3. **Le Dôme Elasticity** (`computeLeDomeElasticity` — `R² = 0.692`, `-40.48%` MAE reduction)

## 4. Verification Summary

- `npx tsc --noEmit`: 0 errors
- `npm run lint`: 0 errors, 0 warnings
- `npm test`: 8/8 suites (57+ assertions) passing
- `npm run build`: clean static export (`output: "export"`, `trailingSlash: true`)
- 5-Viewport Playwright (`1920`, `1440`, `1280`, `768`, `390`): `0` `pageerror`, `0` console errors, `0` broken images, `0` overflow, `hasEsoptron: true`, `fusionOk: true`, `domeOk: true`.
