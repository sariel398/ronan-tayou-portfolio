# PORTFOLIO V2.0 — VISUAL FIDELITY RECOVERY REPORT

## 1. Baseline & Scope
- **Baseline Tag:** `v2.0-fidelity-baseline` (`a72760e`)
- **Repository:** `/Users/ronan.tayou/Developer/ronan-tayou-portfolio` (`main`)
- **Live URL:** `https://sariel398.github.io/ronan-tayou-portfolio/` (all public URLs preserved; `0 €` spend; no external repositories modified)

## 2. Structural & Visual Recovery Summary
- **Global ~92%–100% Shell Width (`src/app/globals.css`, `src/app/page.tsx`):** Replaced narrow `max-w-6xl` containers with `.page-shell` (`max-width: 1560px`, responsive horizontal padding), enlarged Hero H1 to `84px` (`font-extrabold`), 2-line editorial signature, `48px` primary/secondary CTAs, and `752×375` RT particle canvas at `1408×792` so `Projets` + 3 cards appear in the initial frame.
- **Monumental RT Particle Monogram (`src/components/RTParticleStage.tsx`):** Upgraded to custom GPU `THREE.ShaderMaterial` circular particles (`8,800` desktop / `3,200` mobile) sampled from interlocking `Playfair Display` `R` & `T` (re-sampled on `document.fonts.ready`), 2 sweeping orbital ribbons, 1 lower horizon wave, 72-node 3D polygonal network, and full-width 6-column `RTParticleMorphBar`.
- **Dynamic Scientific Background (`src/components/LivingBackground.tsx`, `src/components/ParticleWave.tsx`):** Upgraded `LivingBackground` to custom GPU `ShaderMaterial` circular particle waves + coarse wireframe mesh, and added `ParticleWave` ribbons behind `Vision multimodale`, `Esoptron`, and `À propos & parcours`.
- **Editorial Project Illustrations (`src/components/ProjectUniverse.tsx`, `public/media/v2/`):** Generated 3 original editorial illustrations (`card_aether.png`, `card_vision.png`, `card_ledome.png`, `1200×490`) via `image-generator` and cropped cleanly to `aspect-[2.35/1]`.
- **Genuine 3D Head & Pixel-Aligned Depth Comparator (`src/components/MultimodalVisionStudy.tsx`, `public/models/lee_perry_smith.glb`):** Replaced the procedural sphere with the CC-BY-3.0 `LeePerrySmith.glb` 3D scan (`9,279` vertices), right-half-only triangulated wireframe overlay, interactive drag rotation, 7 real-time anatomical facial expression morphs (`Neutre`–`Dégoût`), and dual-pass WebGL RGB + GLSL camera-space depth comparator (`Curseur superposé` & `Côte à côte` modes).
- **Esoptron, Parcours & Contact (`src/components/AskRonanPanel.tsx`, `src/app/page.tsx`):** Added animated filament `EsoptronOrb`, `ParticleWave` behind the monumental `Esoptron` heading, concise initial response with `Approfondir` toggle, `#171D76` `Envoyer` button, and tight Reference C framing with `À propos & parcours` + orbital `RT` + `LinkedIn | GitHub | Aether Showcase`.

## 3. Verified Measurements (`scripts/verify_v2_fidelity.mjs`)
- **Code & Unit Tests:** `npx tsc --noEmit` (`0` errors), `npm run lint` (`0` errors, `0` warnings), `npm test` (`9/9` passed), `npm run build` (static export succeeded).
- **DOM Metrics at `1408×792`:** `containerWidthPx = 1408`, `h1FontPx = 84`, `rtCanvasPx = 752×375`, `ctaHeightPx = 48`, `firstCardPx = 418×260`.
- **Hardware-Accelerated WebGL (`--use-gl=angle --use-angle=metal`):** `avgFps = 60.3 FPS`, `p95FrameMs = 16.8 ms`, `usedJsHeapMb = 15 MB`.
- **10-Resolution Overflow Audit (`overflow: false` on all 10):** `360×800`, `390×844`, `430×932`, `768×1024`, `1024×768`, `1280×720`, `1366×768`, `1440×900`, `1512×982`, `1920×1080`.
- **WCAG AA Contrast (Default, Selected, Hovered):**
  - Light mode: `6.94:1` to `18.81:1` (all `>= 4.5:1`).
  - Dark mode: `5.05:1` to `17.94:1` (all `>= 4.5:1`).
- **Console / Page Errors:** `0`.
- **Browser Availability:** Verified end-to-end in Playwright Chromium (`chromium-1255` with Metal/ANGLE). Firefox and WebKit Playwright binaries are not installed in `~/Library/Caches/ms-playwright/`.

## 4. Deliverables & Media
- Side-by-side comparisons: `docs/v2_fidelity/compare_{A_hero,B_vision,C_esoptron}.png`
- 50%-opacity alignment overlays: `docs/v2_fidelity/overlay_{A_hero,B_vision,C_esoptron}.png`
- Full-page & theme captures: `docs/v2_fidelity/full_desktop_1440.png`, `full_mobile_390.png`, `dark_mode_1440.png`, `public/media/og-preview.png` (`1200×630`)
- MP4 demos: `docs/previews/v2_navigation_demo.mp4`, `docs/previews/v2_rt_monogram_demo.mp4`, `docs/previews/v2_vision_expressions_demo.mp4`
