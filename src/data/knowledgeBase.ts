export interface KnowledgeEntry {
  id: string;
  titleFr: string;
  titleEn: string;
  sectionHref: string;
  tags: string[];
  answerFr: string;
  answerEn: string;
}

export const KNOWLEDGE_BASE: readonly KnowledgeEntry[] = [
  {
    id: "profile-availability",
    titleFr: "Profil & Disponibilité (Stage avril 2027)",
    titleEn: "Profile & Availability (April 2027 Internship)",
    sectionHref: "#about",
    tags: ["stage", "internship", "avril", "april", "2027", "ece", "paris", "ronan", "tayou", "formation", "education", "bachelor"],
    answerFr:
      "Ronan Tayou est étudiant en Bachelor 3 Informatique (Data & IA) à l'ECE Paris. Il recherche un stage à partir du 5 avril 2027 en Intelligence Artificielle, Data Science, Data Engineering ou Finance Quantitative.",
    answerEn:
      "Ronan Tayou is an AI & Data Science student (Bachelor 3) at ECE Paris, seeking an internship starting April 5, 2027 in Artificial Intelligence, Data Science, Data Engineering, or Quantitative Finance.",
  },
  {
    id: "aether-overview",
    titleFr: "Aether Quant AI — Architecture & Résultats",
    titleEn: "Aether Quant AI — Architecture & Results",
    sectionHref: "#case-aether",
    tags: ["aether", "quant", "fastapi", "nextjs", "duckdb", "sqlite", "decimal", "mlx", "ollama", "swift", "endurance", "tests"],
    answerFr:
      "Aether Quant AI est une plateforme local-first de finance quantitative (124 059 lignes, 559 fichiers) combinant Python 3.12 / FastAPI (133 routes OpenAPI), Next.js 16 / TypeScript (6 workspaces autonomes), DuckDB (725 605 barres journalières sur 1 811 instruments), comptabilité FIFO en Decimal et IA locale Apple Silicon (MLX/Ollama). Elle est validée par 1 040 tests Python, 44 tests frontend, 6 tests Swift, 4/4 jobs CI et une campagne d'endurance isolée de 30 minutes (14 734 requêtes, 0 erreur).",
    answerEn:
      "Aether Quant AI is a local-first quantitative finance platform (124,059 LOC, 559 files) combining Python 3.12 / FastAPI (133 OpenAPI paths), Next.js 16 / TypeScript (6 autonomous workspaces), DuckDB (725,605 daily bars across 1,811 instruments), exact Decimal FIFO accounting, and Apple Silicon AI (MLX/Ollama). Verified by 1,040 Python tests, 44 frontend tests, 6 Swift tests, 4/4 CI jobs, and a 30-minute isolated endurance run (14,734 requests, 0 errors).",
  },
  {
    id: "multimodal-vision",
    titleFr: "Vision Multimodale (CLIP, SigLIP2 & Profondeur 3D)",
    titleEn: "Multimodal Vision (CLIP, SigLIP2 & 3D Depth)",
    sectionHref: "#case-vision",
    tags: ["vision", "clip", "siglip", "siglip2", "depth", "profondeur", "fer2013", "yunet", "pytorch", "multimodal"],
    answerFr:
      "Le projet Multimodal Facial Expression & Monocular Depth classifie 7 expressions sur FER2013 en fusionnant les embeddings CLIP ViT-L/14 (1 024-D + 20-D profondeur = 1 044-D) et SigLIP2 B/16 (768-D + 20-D profondeur = 788-D) extraits avec Apple Depth Pro 2 et OpenCV YuNet, avec normalisation StandardScaler ajustée strictement sur X_train.",
    answerEn:
      "Multimodal Facial Expression & Monocular Depth classifies 7 FER2013 classes by fusing CLIP ViT-L/14 (1,024-D + 20-D depth = 1,044-D) and SigLIP2 B/16 (768-D + 20-D depth = 788-D) embeddings with Apple Depth Pro 2 features and OpenCV YuNet, using a leak-free StandardScaler fit strictly on X_train.",
  },
  {
    id: "le-dome",
    titleFr: "Le Dôme — Prévision & Élasticité prix",
    titleEn: "Le Dôme — Forecasting & Price Elasticity",
    sectionHref: "#case-dome",
    tags: ["dome", "billetterie", "elasticite", "elasticity", "mae", "r2", "regression", "data mining"],
    answerFr:
      "Sur le projet collaboratif Le Dôme (92 événements exploitables), Ronan Tayou a contribué 9 commits et 3 Pull Requests fusionnées (#1, #2, #3). La régression temporelle à 3 mois sans fuite atteint R² = 0,692 et réduit la MAE de 40,48 % (827 vs 1 390 billets baseline), avec une élasticité prix de -0,11 pt/€.",
    answerEn:
      "On the collaborative Le Dôme project (92 valid events), Ronan Tayou contributed 9 commits and 3 merged PRs (#1, #2, #3). The leak-free 3-month temporal regression achieves R² = 0.692 and reduces MAE by 40.48% (827 vs 1,390 baseline tickets), with a price elasticity of -0.11 pt/€.",
  },
  {
    id: "skills-stack",
    titleFr: "Compétences & Technologies principales",
    titleEn: "Core Skills & Stack",
    sectionHref: "#lab",
    tags: ["python", "typescript", "sql", "duckdb", "sqlite", "swift", "three", "webgl", "risk", "var", "cvar", "sharpe"],
    answerFr:
      "Compétences vérifiées : Python 3.12, FastAPI, DuckDB, SQLite, PostgreSQL (modèles), TypeScript, Next.js 16, Three.js/WebGL, Swift 6/SwiftUI, PyTorch, Apple MLX, scikit-learn, finance quantitative (NAV, TWR, XIRR, VaR, CVaR, Sharpe, backtesting) et sécurité OWASP.",
    answerEn:
      "Verified stack: Python 3.12, FastAPI, DuckDB, SQLite, PostgreSQL (templates), TypeScript, Next.js 16, Three.js/WebGL, Swift 6/SwiftUI, PyTorch, Apple MLX, scikit-learn, quantitative finance (NAV, TWR, XIRR, VaR, CVaR, Sharpe, backtesting), and OWASP security.",
  },
];
