"use client";

import { useEffect, useState } from "react";
import { Briefcase, Command, ExternalLink, FileText, Moon, Sun } from "lucide-react";
import RTParticleStage from "@/components/RTParticleStage";
import CommandPalette from "@/components/CommandPalette";
import ProjectUniverse from "@/components/ProjectUniverse";
import AetherCaseStudy from "@/components/AetherCaseStudy";
import MultimodalVisionStudy from "@/components/MultimodalVisionStudy";
import LeDomeDataStory from "@/components/LeDomeDataStory";
import InteractiveLab from "@/components/InteractiveLab";
import AskRonanPanel from "@/components/AskRonanPanel";

export default function PortfolioPage() {
  const [lang, setLang] = useState<"fr" | "en">("fr");
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [recruiterMode, setRecruiterMode] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("mode") === "recruiter") {
      queueMicrotask(() => setRecruiterMode(true));
    }
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const navLinks = [
    { href: "#home", label: lang === "fr" ? "Accueil" : "Home" },
    { href: "#about", label: lang === "fr" ? "À propos" : "About" },
    { href: "#projects", label: lang === "fr" ? "Projets" : "Projects" },
    { href: "#lab", label: lang === "fr" ? "Labo" : "Lab" },
    { href: "#ask-ronan", label: "Ask Ronan" },
    { href: "#resume", label: lang === "fr" ? "Parcours" : "Resume" },
    { href: "#contact", label: "Contact" },
  ];

  return (
    <div className="min-h-screen">
      <CommandPalette lang={lang} open={paletteOpen} onClose={() => setPaletteOpen(false)} />

      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--bg)]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <a href="#home" className="flex items-center gap-2.5 font-bold tracking-tight">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent-hero)] font-mono text-xs text-white">
              RT
            </span>
            <span>
              RONAN TAYOU <span className="hidden font-mono text-xs font-normal text-[var(--muted)] sm:inline">· EXPLORING INTELLIGENCE</span>
            </span>
          </a>

          <nav className="hidden items-center gap-5 text-xs font-medium md:flex" aria-label="Primary Navigation">
            {navLinks.map((item) => (
              <a key={item.href} href={item.href} className="text-[var(--muted)] transition hover:text-[var(--ink)]">
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="flex items-center gap-1 rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-[var(--muted)] hover:text-[var(--ink)]"
              aria-label="Open Command Palette"
            >
              <Command className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">⌘K</span>
            </button>

            <button
              type="button"
              onClick={() => setRecruiterMode((r) => !r)}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-semibold ${
                recruiterMode
                  ? "bg-[var(--accent-hero)] text-white"
                  : "border border-[var(--border)] text-[var(--muted)] hover:text-[var(--ink)]"
              }`}
            >
              <Briefcase className="h-3.5 w-3.5" />
              <span>{lang === "fr" ? "Mode Recruteur" : "Recruiter Mode"}</span>
            </button>

            <button
              type="button"
              onClick={() => setLang((l) => (l === "fr" ? "en" : "fr"))}
              className="rounded-lg border border-[var(--border)] px-2.5 py-1.5 font-mono font-semibold"
            >
              {lang.toUpperCase()}
            </button>

            <button
              type="button"
              onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
              className="rounded-lg border border-[var(--border)] p-1.5"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-16 px-4 py-10 sm:px-6">
        {/* Recruiter Fast-Access Banner */}
        {recruiterMode && (
          <section
            data-testid="recruiter-summary"
            className="rounded-3xl border-2 border-[var(--accent-hero)] bg-[var(--surface-card)] p-6 shadow-md"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1.5">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-hero)]">
                  {lang === "fr" ? "Mode Recruteur · Accès Direct" : "Recruiter Mode · Fast Brief"}
                </span>
                <h2 className="text-2xl font-bold">
                  Ronan Tayou — AI, Data Science &amp; Quantitative Finance
                </h2>
                <p className="text-sm text-[var(--muted)]">
                  {lang === "fr"
                    ? "Étudiant Bachelor 3 Data & IA à l'ECE Paris · Disponible pour un stage à partir du 5 avril 2027."
                    : "Bachelor 3 AI & Data Science student at ECE Paris · Seeking an internship from April 5, 2027."}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 text-xs">
                <a
                  href="https://github.com/sariel398"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 rounded-xl bg-[var(--ink)] px-3.5 py-2 font-semibold text-[var(--bg)]"
                >
                  GitHub <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <a
                  href="https://www.linkedin.com/in/ronan-tayou-3a7915335/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 rounded-xl border border-[var(--border)] px-3.5 py-2 font-semibold"
                >
                  LinkedIn <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <a
                  href="https://sariel398.github.io/aether-quant-ai-showcase/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 rounded-xl border border-[var(--border)] px-3.5 py-2 font-semibold"
                >
                  Aether Showcase <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
            <div className="mt-4 grid gap-3 border-t border-[var(--border)] pt-4 text-xs sm:grid-cols-3">
              <div>
                <strong>Aether Quant AI:</strong> 124,059 LOC · 1,040 Python + 44 FE + 6 Swift tests · 30m endurance (0 errors)
              </div>
              <div>
                <strong>Multimodal Vision:</strong> CLIP (1,044-D) &amp; SigLIP2 (788-D) + 20-D Depth Pro 2 on FER2013
              </div>
              <div>
                <strong>Le Dôme (Data Mining):</strong> R² = 0.692 · -40.48% MAE · 9 commits &amp; 3 merged PRs
              </div>
            </div>
          </section>
        )}

        {/* Hero & 3D RT Stage */}
        <section id="home" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="space-y-3 lg:col-span-8">
              <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-hero)]">
                Artificial Intelligence · Data Science · Quantitative Finance · Software Engineering
              </p>
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
                {lang === "fr"
                  ? "Explorer l'intelligence par l'ingénierie interactive."
                  : "Exploring intelligence through interactive engineering."}
              </h1>
              <p className="max-w-2xl text-base text-[var(--muted)]">
                {lang === "fr"
                  ? "Étudiant en Data & IA à l'ECE Paris (stage recherché dès le 5 avril 2027). Je construis des systèmes quantitatifs déterministes, des modèles multimodaux et des interfaces scientifiques vérifiables."
                  : "AI & Data Science student at ECE Paris (seeking an internship from April 5, 2027). Building deterministic quantitative systems, multimodal models, and verifiable scientific interfaces."}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 lg:col-span-4 lg:justify-end">
              <a
                href="#projects"
                className="rounded-xl bg-[var(--accent-hero)] px-4 py-2.5 text-sm font-semibold text-white"
              >
                {lang === "fr" ? "Explorer les projets" : "Explore Projects"}
              </a>
              <a
                href="#lab"
                className="rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm font-semibold"
              >
                {lang === "fr" ? "Ouvrir le Labo" : "Open Lab"}
              </a>
            </div>
          </div>

          <RTParticleStage
            lang={lang}
            reducedMotion={recruiterMode}
            onSkip={() => {
              document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
            }}
          />
        </section>

        {/* Projects Universe */}
        <ProjectUniverse lang={lang} />

        {/* Case Studies */}
        <AetherCaseStudy lang={lang} />
        <MultimodalVisionStudy lang={lang} />
        <LeDomeDataStory lang={lang} />

        {/* Interactive Engineering Lab */}
        <InteractiveLab lang={lang} />

        {/* Ask Ronan Assistant */}
        <AskRonanPanel lang={lang} />

        {/* Personal & About Section */}
        <section id="about" className="grid gap-6 rounded-3xl border border-[var(--border)] bg-[var(--surface-card)] p-6 sm:grid-cols-12 sm:p-8">
          <div className="space-y-4 sm:col-span-8">
            <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent-hero)]">
              {lang === "fr" ? "À propos · Démarche d'ingénierie" : "About · Engineering Mindset"}
            </span>
            <h2 className="text-3xl font-bold">
              {lang === "fr" ? "Rigueur quantitative & curiosité technique" : "Quantitative rigor & engineering curiosity"}
            </h2>
            <p className="text-sm leading-relaxed text-[var(--muted)]">
              {lang === "fr"
                ? "Ce qui m'intéresse, c'est de relier la théorie mathématique et la réalité des systèmes en production : comment calculer une valorisation multidevise sans erreur d'arrondi, comment éviter toute fuite temporelle dans un backtest ou un scaler ML, et comment rendre ces mécanismes lisibles pour un utilisateur."
                : "What drives my work is bridging mathematical theory and production systems: computing multicurrency valuations without rounding drift, preventing temporal leakage in backtests or ML scalers, and making complex mechanisms inspectable."}
            </p>
            <p className="text-sm leading-relaxed text-[var(--muted)]">
              {lang === "fr"
                ? "Je travaille de manière itérative avec des tests automatisés, des jeux de données isolés et une traçabilité stricte des sources — que ce soit pour les marchés financiers, la vision par ordinateur ou l'analyse statistique."
                : "I work iteratively with automated tests, isolated datasets, and strict provenance tracking—across financial markets, computer vision, and statistical modeling."}
            </p>
          </div>
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface-elev)] p-6 text-center sm:col-span-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--accent-hero)]/15 font-mono text-lg font-bold text-[var(--accent-hero)]">
              RT
            </div>
            <p className="mt-3 text-xs font-semibold">Ronan Tayou</p>
            <p className="mt-1 text-[11px] text-[var(--muted)]">
              {lang === "fr"
                ? "Emplacement réservé pour portrait photographique authentique"
                : "Reserved slot for authentic portrait photography"}
            </p>
          </div>
        </section>

        {/* Resume & Experience */}
        <section id="resume" className="space-y-4 rounded-3xl border border-[var(--border)] bg-[var(--surface-card)] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-[var(--accent-hero)]" />
              <h2 className="text-2xl font-bold">{lang === "fr" ? "Formation & Synthèse CV" : "Education & Resume Summary"}</h2>
            </div>
            <button
              type="button"
              onClick={() => setRecruiterMode(true)}
              className="rounded-xl border border-[var(--border)] px-3 py-1.5 text-xs font-semibold"
            >
              {lang === "fr" ? "Activer la vue recruteur" : "Enable Recruiter View"}
            </button>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-elev)] p-4 text-sm">
              <div className="font-bold">ECE Paris — Bachelor 3 Informatique (Data &amp; IA)</div>
              <div className="text-xs text-[var(--muted)]">
                {lang === "fr" ? "Stage recherché à partir du 5 avril 2027" : "Seeking internship from April 5, 2027"}
              </div>
              <p className="mt-2 text-xs text-[var(--muted)]">
                Python, Machine Learning, Data Engineering, Quantitative Finance, SQL, TypeScript, Swift.
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-elev)] p-4 text-sm">
              <div className="font-bold">
                {lang === "fr" ? "Preuves publiques vérifiées" : "Verified Public Artifacts"}
              </div>
              <ul className="mt-2 space-y-1 text-xs text-[var(--muted)]">
                <li>• Aether Quant AI Showcase (`v1.5.3-showcase`, 11 H.264 videos, 32 WebPs)</li>
                <li>• Multimodal Facial Expression &amp; Monocular Depth (`CI passing`)</li>
                <li>• Le Dôme Collaborative Data Mining (`R² = 0.692`, `-40.48%` MAE)</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Contact */}
        <section id="contact" className="rounded-3xl border border-[var(--border)] bg-[var(--surface-card)] p-6 sm:p-8">
          <h2 className="text-2xl font-bold">Contact</h2>
          <p className="mt-2 text-sm text-[var(--muted)]">
            {lang === "fr"
              ? "Disponible pour échanger sur des opportunités de stage (avril 2027) en IA, Data Science, Data Engineering ou Finance Quantitative."
              : "Open to discussing April 2027 internship opportunities in AI, Data Science, Data Engineering, or Quantitative Finance."}
          </p>
          <div className="mt-4 flex flex-wrap gap-3 text-sm">
            <a
              href="https://www.linkedin.com/in/ronan-tayou-3a7915335/"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl bg-[var(--accent-hero)] px-4 py-2 font-semibold text-white"
            >
              LinkedIn
            </a>
            <a
              href="https://github.com/sariel398"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border border-[var(--border)] px-4 py-2 font-semibold"
            >
              GitHub (@sariel398)
            </a>
            <a
              href="https://sariel398.github.io/aether-quant-ai-showcase/"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border border-[var(--border)] px-4 py-2 font-semibold"
            >
              Aether Quant AI Showcase
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--border)] py-8 text-center text-xs text-[var(--muted)]">
        RONAN TAYOU · EXPLORING INTELLIGENCE · Static Portfolio (Zero private backend · Zero paid APIs)
      </footer>
    </div>
  );
}
