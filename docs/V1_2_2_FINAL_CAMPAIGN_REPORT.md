# Final Campaign Report — V1.2.1 Ecosystem Sync & V1.2.2 Living Background / Ask Ronan

**Date:** 2026-12-26  
**Live Portfolio (V1.2.2):** https://sariel398.github.io/ronan-tayou-portfolio/  
**Release `v1.2.2` (H.264 Videos):** https://github.com/sariel398/ronan-tayou-portfolio/releases/tag/v1.2.2  
**GitHub Profile:** https://github.com/sariel398  
**LinkedIn Profile (FR + EN):** https://www.linkedin.com/in/ronan-tayou-3a7915335/  

---

## 1. V1.2.2 — Ask Ronan, Placeholder Removal & Living Background

- **Ask Ronan (`src/data/knowledgeBase.ts`, `src/lib/askRonan.ts`, `src/components/AskRonanPanel.tsx`):**
  - Expanded to 11 verified public entries (zero fabricated facts).
  - Re-engineered retrieval with FR/EN stop-word filtering, accent normalization, synonym expansion, bounded Levenshtein typo tolerance, greeting/thanks intent handling, multi-turn conversational context (`lastEntryId`), confidence gating (`>= 4.5`), and honest out-of-scope refusals.
  - Overhauled chat UI with session history, user/assistant bubbles, clear Send button & Enter key, progressive typing (`prefers-reduced-motion` aware), clickable follow-up chips, clickable citations, Reset button, and discreet desktop quick-access pill.
  - Verified with **57+ automated tests** (`tests/askRonan50.test.ts` + `tests/portfolio.test.ts`), all passing.
- **Placeholder Removal (LOT 3):** Removed all `"Emplacement portrait authentique"` / `"Authentic portrait slot"` text from `#about`; preserved clean `RTMonogram` integration.
- **Living Dynamic Background (`src/components/LivingBackground.tsx`):**
  - Single shared Three.js WebGL context (`fixed inset-0 -z-10 pointer-events-none`) rendering a tilted 3D undulating dot-matrix wave field (`64×44` desktop / `36×26` mobile) + synchronized wireframe ridge mesh (`32×22` / `20×14`) in cyan (`#22D3EE`) → electric blue (`#3B82F6`) → indigo (`#818CF8`), with pointer parallax, 8-section scroll choreography, `visibilitychange` pause, `prefers-reduced-motion`, header **Motion On/Off** toggle, Light/Dark luminance adaptation, and CSS fallback.

---

## 2. Verification & Production Proof

- **Code Quality:** `npx tsc --noEmit` (0 errors), `npm run lint` (0 errors, 0 warnings), `npm test` (8/8 suites), `npm run build` (`output: "export"`, `trailingSlash: true`).
- **5-Viewport Playwright (`1920×1080`, `1440×900`, `1280×800`, `768×1024`, `390×844`):** `0` `pageerror`, `0` console errors, `0` broken images, `0` horizontal overflow, `livingBgMounted: true`, `hasPlaceholderText: false`.
- **Live GitHub Pages Verification (`https://sariel398.github.io/ronan-tayou-portfolio/`):**
  - Workflow `52002639026` (`success`), `HTTP/2 200`, `og-preview.png` `HTTP/2 200`.
  - Anonymous Playwright (`1920×1080` & `390×844`): `0` errors, `livingBg: true`, `askLiveOk: true`, `og:title` & `og:image` verified.
- **V1.2.2 H.264 Videos (Release `v1.2.2`):** `portfolio_v1_2_2_living_background.mp4`, `portfolio_v1_2_2_ask_ronan_demo.mp4`, `portfolio_v1_2_2_mobile_demo.mp4`.

---

## 3. V1.2.1 Ecosystem Synchronization & Remaining Platform Notes

- **LinkedIn (FR + EN):**
  - English secondary profile (`?locale=en-US`) updated with coherent English Headline and English About (`Infos`), Featured (`Sélection`) updated to Release `v1.2.2` (`Portfolio V1.2.2 — Living Background & Ask Ronan Demos`), and `Exploring Intelligence` project updated to V1.2.2. Primary language restored to `Français`.
- **GitHub (`sariel398/sariel398`):** `README.md` synchronized (`5525516`) with V1.2.2 portfolio links and consistent DuckDB counts (`725,605` `market_daily_bars` / `1,811` instruments).
- **2027 Internship Handoff:** `docs/ECOSYSTEM_SYNTHESIS_FOR_APPLICATIONS.md` finalized (zero modifications made to CVs, cover letters, or internship automations).
- **Manual 1-Step Item (GitHub Website `blog` field):** Neither `gh api -X PATCH /user` (missing `user` OAuth scope in CLI token) nor browser `/settings/profile` (redirected to GitHub login) had write access to the GitHub account Website field. You can set `Website` to `https://sariel398.github.io/ronan-tayou-portfolio/` in GitHub Profile Settings or run `gh auth refresh -h github.com -s user && gh api -X PATCH /user -f blog="https://sariel398.github.io/ronan-tayou-portfolio/"`.
