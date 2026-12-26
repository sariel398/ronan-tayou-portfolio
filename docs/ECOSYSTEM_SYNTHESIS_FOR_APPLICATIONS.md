# Ecosystem Synthesis for 2027 Internship Applications

**Purpose:** Verified factual synthesis of Ronan Tayou's public projects, technical skills, and links, prepared for handoff to the separate 2027 internship-search Antigravity instance.  
**Target Availability:** Internship starting **April 5, 2027** (AI Engineering, Data Science, Data Engineering, Quantitative Finance).  
**Education:** ECE Paris — Bachelor 3 Informatique (Data & IA).

---

## 1. Public Links

- **Interactive Portfolio (V1.2.2):** https://sariel398.github.io/ronan-tayou-portfolio/
- **Portfolio Recruiter Mode:** https://sariel398.github.io/ronan-tayou-portfolio/?mode=recruiter
- **Portfolio Repository:** https://github.com/sariel398/ronan-tayou-portfolio
- **GitHub Profile:** https://github.com/sariel398
- **Aether Quant AI Showcase (Pages):** https://sariel398.github.io/aether-quant-ai-showcase/
- **Aether Quant AI Showcase (Repo):** https://github.com/sariel398/aether-quant-ai-showcase
- **Multimodal Vision Repo:** https://github.com/sariel398/multimodal-facial-expression-depth
- **LinkedIn Profile:** https://www.linkedin.com/in/ronan-tayou-3a7915335/

---

## 2. Verified Project Summaries & Metrics

### Aether Quant AI (Flagship — V1.5.3, Private Core / Public Showcase)
- **Scale:** `124,059` application LOC across `559` files.
- **Stack:** Python 3.12, FastAPI (`133` OpenAPI paths, `155` HTTP operations), Next.js 16 / TypeScript (`9` languages + RTL Arabic), DuckDB, SQLite, Apple Silicon MLX, Ollama, Swift 6 / SwiftUI.
- **Data & Quant:** `725,605` `market_daily_bars` + `3,895` `market_crypto_daily_bars` across `1,811` cataloged instruments; connectors for Eurostat, ECB SDMX, FRED/ALFRED, World Bank, SEC EDGAR, OpenFIGI; exact `Decimal` multi-currency FX engine (`GBX`/`GBp`, `KRW`, `JPY`, `EUR`, `USD`).
- **Verification:** `1,035` Python tests passing (`pytest -q -m "not hardware"`), `44` frontend tests passing, `6` Swift `AetherCoreTests` passing, `4/4` GitHub Actions CI jobs passing, 30-minute endurance campaign (`1,800.95s`, `1,655` cycles, `14,734` requests, `0` errors).

### Multimodal Facial Expression & Monocular Depth (Public)
- **Architecture:** Fuses **CLIP ViT-L/14** (`1,024`-D + `20`-D depth = `1,044`-D) and **SigLIP2 B/16** (`768`-D + `20`-D depth = `788`-D) with **20-D monocular depth relief features** (Apple Depth Pro 2) and OpenCV YuNet detection on FER2013 (`7` classes).
- **Engineering Rigor:** Leakage-free `StandardScaler` fit strictly on `X_train`, safe checkpoint loading (`weights_only=True` / `.safetensors`), ethical `MODEL_CARD.md`, passing GitHub Actions CI (`2 passed`).

### Le Dôme — Ticket Sales Forecasting & Price Elasticity (Collaborative Data Mining)
- **Verified Contributions (`sariel398`):** `9` commits + `3` merged Pull Requests (`#1`, `#2`, `#3`) (`12` commits total on `main` including merges) across `92` valid events.
- **Statistical Results:** Leak-free 3-month temporal regression achieving **`R² = 0.692`** and **`40.48%` MAE reduction** (`827` vs `1,390` baseline tickets); price elasticity `-0.11` pt/€ (`-1.5%` attendance for +10% price); Logistic Regression occupancy classifier `F1 = 0.69` (5-fold stratified CV).

### Exploring Intelligence — Interactive Personal Portfolio (V1.2.2, Public)
- **Stack:** Next.js 16 static export (`output: "export"`), Three.js WebGL (`LivingBackground` GLSL wave terrain + `RTParticleStage` + `MultimodalVisionStudy`), TypeScript, Tailwind CSS, deterministic client-side simulation (`labMath.ts`), intelligent bilingual FR/EN retrieval (`askRonan.ts`, 57+ unit tests), `Cmd+K` palette, Light/Dark modes, zero backend dependencies.
