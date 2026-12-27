# PORTFOLIO V2.0 — FULL RECONSTRUCTION REPORT

## 1. Branch, Baseline & Rollback Procedure
- **Working Branch:** `feat/v2-full-reconstruction` merged (`--no-ff`) into `main`.
- **Preserved Rollback Points (untouched):** `v2.0-fidelity-baseline` (`a72760e`), `v1.3-approved` (`5f60583`), `v1.2.2-approved`.
- **Rollback Procedure:** `git checkout main && git revert -m 1 HEAD && git push origin main` (or redeploy `v2.0-fidelity-baseline`). No existing tags or releases were moved or deleted.
- **Budget & Isolation:** `0 €` spent; zero changes to `chatbot-ia-local`, LinkedIn, CVs, or applications; all public URLs preserved.

## 2. Requirements & Verification Status Matrix

| Exigence / Chapitre | État | Preuve consultable | Écart / Note |
|---|---|---|---|
| **Ch. 1** Lecture des références | Vérifié localement | Décompression `Portfolio-V2-Antigravity.zip` dans `scratch/portfolio_v2_refs` | Libellés factuels préservés (`Aether Quant AI`, `Vision multimodale`, `Le Dôme`) |
| **Ch. 2** Sécurisation & branche | Vérifié localement | Branche `feat/v2-full-reconstruction`, tag `v2.0-fidelity-baseline` préservé | Aucun |
| **Ch. 3** Restauration `LivingBackground` V1.3 | Vérifié en production | `src/components/LivingBackground.tsx` (`z-0` fix), `v1_3_historical_bg.mp4`, `v2_bg_restored.mp4` | Aucun — correction du bug d'empilement `-z-10` derrière `body` |
| **Ch. 4** Mesures `1672×941` & `.page-shell` | Vérifié localement | `shellWidthPx = 1560`, `h1FontPx = 84`, `ctaHeightPx = 48`, `firstCardBottomPx = 832 <= 941` | Aucun score global fabriqué |
| **Ch. 5** Accueil & 3 cartes `2.8:1` (A) | Vérifié en production | `docs/v2_reconstruction/compare_A.png`, `overlay_A.png`, `public/media/v2/card_*.png` | Cartes complémentaires visibles juste en dessous |
| **Ch. 6** `RT` vectoriel & chorégraphie GPU | Vérifié en production | `src/components/RTParticleStage.tsx`, `v2_rt_autonomous_30s.mp4`, `v2_rt_6modes.mp4` | Flux tangents `R` (`50.8–54.9%`), `T` (`55.3–59.6%`), rubans (`50.7–54.9%`), Pause `0.0%` |
| **Ch. 7** Vision 3D `facecap.glb` & comparateur (B) | Vérifié en production | `src/components/MultimodalVisionStudy.tsx`, `compare_B.png`, `v2_vision_7expr_demo.mp4` | Yeux ouverts, 52 blendshapes ARKit, comparateur côte à côte par défaut + curseur |
| **Ch. 8** Esoptron, Parcours & Contact (C) | Vérifié en production | `src/components/AskRonanPanel.tsx`, `compare_C.png`, `EsoptronOrb` | Réponse concise + 3 liens + `Approfondir`, aucun `...` mécanique |
| **Ch. 9** Autres sections & thèmes | Vérifié en production | `AetherCaseStudy.tsx`, `InteractiveLab.tsx`, `LeDomeDataStory.tsx`, `dark_hero_1672.png` | Cohérence claire/sombre et `FR/EN` |
| **Ch. 10** Preuve de mouvement 30 s | Vérifié localement | `scripts/verify_v2_motion.mjs`, `scripts/analyze_v2_motion.py`, `v2_rt_autonomous_30s.mp4` | Fond `2.3–2.8%`, `R` `50.8–54.9%`, `T` `55.3–59.6%`, pause `0.0%` |
| **Ch. 11** 10 résolutions, WCAG AA, Perf | Vérifié localement | `360×800` à `1920×1080` (`overflow: false`), `60.3 FPS` (`p95 = 16.7 ms`), AA `>= 5.12:1` | Chromium Metal/ANGLE testé ; Firefox/WebKit Playwright non installés localement |
| **Ch. 12** Déploiement & vérification live | Vérifié en production | `https://sariel398.github.io/ronan-tayou-portfolio/`, `scripts/verify_live_prod.mjs` | Validation visuelle finale réservée au propriétaire |
