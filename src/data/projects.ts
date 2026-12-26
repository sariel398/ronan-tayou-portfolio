export type ProjectTier = "A" | "B" | "C" | "D" | "E";
export type ProjectDomain = "Quantitative Finance" | "Computer Vision & ML" | "Data Science" | "Mobile & Systems";
export type ProjectOrigin = "Personal" | "Collaborative" | "Academic";

export interface ProjectEntry {
  id: string;
  tier: ProjectTier;
  name: string;
  subtitleFr: string;
  subtitleEn: string;
  problemFr: string;
  problemEn: string;
  domain: ProjectDomain;
  origin: ProjectOrigin;
  year: string;
  status: string;
  accent: string;
  technologies: string[];
  personalContributionFr: string;
  personalContributionEn: string;
  verifiedMetrics: string[];
  limitsFr: string;
  limitsEn: string;
  publicUrl?: string;
  liveUrl?: string;
  caseStudyAnchor?: string;
  isPublicCode: boolean;
}

export const PROJECTS: readonly ProjectEntry[] = [
  {
    id: "aether-quant-ai",
    tier: "A",
    name: "Aether Quant AI",
    subtitleFr: "Plateforme local-first de finance quantitative, comptabilité multidevise & IA",
    subtitleEn: "Local-first quantitative finance, multicurrency accounting & AI platform",
    problemFr:
      "Unifier données de marché hétérogènes, comptabilité FIFO multidevise exacte et copilote IA sans fuite vers le cloud.",
    problemEn:
      "Unify heterogeneous market feeds, exact multicurrency FIFO accounting, and local AI without cloud leakage.",
    domain: "Quantitative Finance",
    origin: "Personal",
    year: "2026",
    status: "V1.5.3 Approved Baseline",
    accent: "#2563EB",
    technologies: [
      "Python 3.12",
      "FastAPI",
      "Next.js 16",
      "TypeScript",
      "DuckDB",
      "SQLite",
      "Apple MLX",
      "Ollama",
      "Swift 6",
    ],
    personalContributionFr:
      "Architecture complète (124 059 lignes, 559 fichiers), 6 workspaces autonomes, moteur Decimal, connecteurs Eurostat/BCE/FRED/Banque mondiale.",
    personalContributionEn:
      "Full architecture (124,059 LOC, 559 files), 6 autonomous workspaces, Decimal ledger, Eurostat/ECB/FRED/World Bank connectors.",
    verifiedMetrics: [
      "1,040 Python tests + 44 frontend + 6 Swift passing",
      "725,605 DuckDB daily bars across 1,811 instruments",
      "30-min endurance: 14,734 requests, 0 errors",
      "4/4 GitHub Actions CI checks passing",
    ],
    limitsFr: "Application principale privée ; vitrine statique publique avec données synthétiques.",
    limitsEn: "Core application repository is private; public showcase uses synthetic demo data.",
    publicUrl: "https://github.com/sariel398/aether-quant-ai-showcase",
    liveUrl: "https://sariel398.github.io/aether-quant-ai-showcase/",
    caseStudyAnchor: "#case-aether",
    isPublicCode: true,
  },
  {
    id: "multimodal-vision-depth",
    tier: "B",
    name: "Multimodal Facial Expression & Monocular Depth",
    subtitleFr: "Fusion CLIP ViT-L/14, SigLIP2 B/16 & relief 3D monoculaire sur FER2013",
    subtitleEn: "CLIP ViT-L/14, SigLIP2 B/16 & 20-D monocular depth fusion on FER2013",
    problemFr:
      "Enrichir la classification d'expressions faciales RGB par des descripteurs géométriques de profondeur sans fuite de normalisation.",
    problemEn:
      "Augment RGB facial expression classification with 3D monocular depth descriptors without scaler data leakage.",
    domain: "Computer Vision & ML",
    origin: "Personal",
    year: "2026",
    status: "Public & CI Verified",
    accent: "#0F766E",
    technologies: ["Python", "PyTorch", "Apple MLX", "CLIP ViT-L/14", "SigLIP2 B/16", "Depth Pro 2", "OpenCV YuNet"],
    personalContributionFr:
      "Pipeline complet, fusion 1 044-D (CLIP) et 788-D (SigLIP2), StandardScaler strictement ajusté sur X_train, Model Card éthique.",
    personalContributionEn:
      "End-to-end pipeline, 1,044-D (CLIP) & 788-D (SigLIP2) fusion, leak-free X_train StandardScaler, ethical Model Card.",
    verifiedMetrics: [
      "CLIP ViT-L/14 (1,024-D) + 20-D depth = 1,044-D",
      "SigLIP2 B/16 (768-D) + 20-D depth = 788-D",
      "7 FER2013 classes · weights_only=True / safetensors",
      "GitHub Actions CI passing (2 passed)",
    ],
    limitsFr: "Les expressions faciales ne mesurent pas avec certitude un état émotionnel interne.",
    limitsEn: "Facial expressions do not equate to ground-truth internal emotional states.",
    publicUrl: "https://github.com/sariel398/multimodal-facial-expression-depth",
    caseStudyAnchor: "#case-vision",
    isPublicCode: true,
  },
  {
    id: "le-dome",
    tier: "C",
    name: "Le Dôme — Billetterie & Élasticité Prix",
    subtitleFr: "Prévision de fréquentation à 3 mois et modélisation tarifaire (Data Mining)",
    subtitleEn: "3-month attendance forecasting & price elasticity modeling (Data Mining)",
    problemFr:
      "Anticiper les ventes de billets à 3 mois sans biais temporel et quantifier la sensibilité au prix.",
    problemEn:
      "Forecast 3-month ticket sales without temporal leakage and quantify price sensitivity.",
    domain: "Data Science",
    origin: "Collaborative",
    year: "2026",
    status: "Academic Research Completed",
    accent: "#B45309",
    technologies: ["Python", "scikit-learn", "Pandas", "Temporal CV", "Logistic Regression"],
    personalContributionFr:
      "9 commits + 3 Pull Requests fusionnées (#1, #2, #3) sur 12 commits main ; ingénierie des variables et régression sans fuite.",
    personalContributionEn:
      "9 commits + 3 merged Pull Requests (#1, #2, #3) out of 12 main commits; leak-free feature engineering & regression.",
    verifiedMetrics: [
      "R² = 0.692 (3-month leak-free temporal regression)",
      "MAE reduced by 40.48% (827 vs 1,390 tickets baseline)",
      "Price elasticity: -0.11 pt/€ (-1.5% tickets for +10% price)",
      "Occupancy classifier F1 = 0.69 (5-fold stratified CV)",
    ],
    limitsFr: "92 événements exploitables ; corrélation tarifaire observée non équivalente à une causalité pure.",
    limitsEn: "92 valid events; observed price elasticity is correlational rather than pure causal intervention.",
    publicUrl: "https://github.com/angelol707/Le_Dome",
    caseStudyAnchor: "#case-dome",
    isPublicCode: true,
  },
  {
    id: "proofmatch",
    tier: "D",
    name: "ProofMatch (PFE ECE)",
    subtitleFr: "Plateforme explicable d'analyse des écarts de compétences et préparation de candidature",
    subtitleEn: "Explainable skill-gap analysis & internship application platform (Capstone)",
    problemFr:
      "Aligner objectivement un profil technique avec des fiches de poste sans score opaque.",
    problemEn:
      "Objectively align a technical profile with job descriptions without opaque black-box scoring.",
    domain: "Data Science",
    origin: "Academic",
    year: "2026",
    status: "Private Academic Repo",
    accent: "#6D28D9",
    technologies: ["Python", "NLP", "Explainable Scoring"],
    personalContributionFr: "Conception académique en équipe PFE ECE 2026-2027 (code source conservé privé).",
    personalContributionEn: "Academic capstone collaboration at ECE Paris 2026-2027 (source code kept private).",
    verifiedMetrics: ["Private academic repository (no public code export)"],
    limitsFr: "Dépôt privé ; présenté uniquement au niveau conceptuel.",
    limitsEn: "Private repository; presented at conceptual level only.",
    isPublicCode: false,
  },
  {
    id: "flow-transit",
    tier: "E",
    name: "Flow (Écosystème académique)",
    subtitleFr: "Application mobilité Île-de-France / SNCF en SwiftUI & Rust (projet de promotion)",
    subtitleEn: "Île-de-France / SNCF transit app in SwiftUI & Rust (cohort repository)",
    problemFr: "Suivi temps réel des transports franciliens sur iOS.",
    problemEn: "Real-time Paris region transit tracking on iOS.",
    domain: "Mobile & Systems",
    origin: "Collaborative",
    year: "2026",
    status: "Peer Academic Reference",
    accent: "#475569",
    technologies: ["SwiftUI", "Rust"],
    personalContributionFr: "Référence de promotion (attribution transparente : 0 commit, 0 PR par sariel398 sur main).",
    personalContributionEn: "Cohort reference (transparent attribution: 0 commits, 0 PRs by sariel398 on main).",
    verifiedMetrics: ["7 repository branches · Attribution: 0 commits by sariel398"],
    limitsFr: "Projet d'un pair de promotion ; non développé par Ronan Tayou.",
    limitsEn: "Peer cohort project; not authored by Ronan Tayou.",
    publicUrl: "https://github.com/AntoineBleuze/Flow",
    isPublicCode: true,
  },
  {
    id: "llm-wmdp-eval",
    tier: "E",
    name: "LLM-WMDP-Evaluation (Écosystème académique)",
    subtitleFr: "Pipeline d'évaluation sécurité & latence sur 3 668 questions WMDP",
    subtitleEn: "Automated LLM safety & latency evaluation on 3,668 WMDP questions",
    problemFr: "Mesurer la sûreté et la latence de modèles locaux sur benchmark standardisé.",
    problemEn: "Measure safety and latency of local models on a standardized benchmark.",
    domain: "Computer Vision & ML",
    origin: "Collaborative",
    year: "2026",
    status: "Peer Academic Reference",
    accent: "#475569",
    technologies: ["Python", "Elasticsearch", "Kibana"],
    personalContributionFr: "Référence de promotion (attribution transparente : 0 commit, 0 PR par sariel398 sur main).",
    personalContributionEn: "Cohort reference (transparent attribution: 0 commits, 0 PRs by sariel398 on main).",
    verifiedMetrics: ["3,668 WMDP questions · Attribution: 0 commits by sariel398"],
    limitsFr: "Projet d'un pair de promotion ; cité pour transparence académique.",
    limitsEn: "Peer cohort project; cited transparently.",
    publicUrl: "https://github.com/angelol707/LLM-WMDP-Evaluation",
    isPublicCode: true,
  },
];
