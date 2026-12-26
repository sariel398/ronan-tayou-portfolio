"use client";

import { useEffect, useState } from "react";
import { Bot, Briefcase, Command, ExternalLink, FileText, Moon, Sparkles, Sun } from "lucide-react";
import LivingBackground from "@/components/LivingBackground";
import RTParticleStage from "@/components/RTParticleStage";
import RTMonogram from "@/components/RTMonogram";
import ScrollReveal from "@/components/ScrollReveal";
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
  const [motionEnabled, setMotionEnabled] = useState(true);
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
    { href: "#projects", label: lang === "fr" ? "Projets" : "Projects" },
    { href: "#case-aether", label: "Aether" },
    { href: "#lab", label: lang === "fr" ? "Labo" : "Lab" },
    { href: "#esoptron", label: "Esoptron" },
    { href: "#about", label: lang === "fr" ? "Parcours" : "About" },
    { href: "#contact", label: "Contact" },
  ];

  return (
    <div className="relative min-h-screen pb-24 md:pb-0">
      <LivingBackground theme={theme} motionEnabled={motionEnabled && !recruiterMode} />

      <CommandPalette lang={lang} open={paletteOpen} onClose={() => setPaletteOpen(false)} />

      {/* Minimal Floating Header */}
      <header className="sticky top-0 z-30 bg-[var(--bg)]/80 backdrop-blur-xl">
        <div className="hairline-b mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-8">
          <a href="#home" className="flex items-center gap-3">
            <RTMonogram size={32} className="text-[var(--ink)]" />
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[var(--muted)] hidden lg:inline">
              Exploring Intelligence
            </span>
          </a>

          <nav className="hidden items-center gap-6 text-xs font-medium lg:flex" aria-label="Primary Navigation">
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
              className="flex items-center gap-1 rounded-full bg-[var(--surface-subtle)] px-3 py-1.5 font-mono-tech text-[11px] text-[var(--muted)] hover:text-[var(--ink)]"
              aria-label="Open Command Palette"
            >
              <Command className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">⌘K</span>
            </button>

            <button
              type="button"
              onClick={() => setRecruiterMode((r) => !r)}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono-tech text-[11px] font-medium transition ${
                recruiterMode
                  ? "bg-[var(--accent-hero)] text-white"
                  : "bg-[var(--surface-subtle)] text-[var(--muted)] hover:text-[var(--ink)]"
              }`}
            >
              <Briefcase className="h-3.5 w-3.5" />
              <span>{lang === "fr" ? "Mode Recruteur" : "Recruiter Mode"}</span>
            </button>

            <button
              type="button"
              onClick={() => setLang((l) => (l === "fr" ? "en" : "fr"))}
              className="rounded-full bg-[var(--surface-subtle)] px-3 py-1.5 font-mono-tech text-[11px] font-medium"
            >
              {lang.toUpperCase()}
            </button>

            <button
              type="button"
              onClick={() => setMotionEnabled((m) => !m)}
              className={`rounded-full p-2 transition ${
                motionEnabled
                  ? "bg-[var(--surface-subtle)] text-[var(--accent-hero)]"
                  : "bg-[var(--surface-subtle)] text-[var(--muted)]"
              }`}
              aria-label="Toggle background motion"
              title={lang === "fr" ? "Activer / réduire les animations" : "Toggle background motion"}
            >
              <Sparkles className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
              className="rounded-full bg-[var(--surface-subtle)] p-2"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-24 px-4 pt-10 pb-20 sm:space-y-32 sm:px-8 sm:pt-16">
        {/* Recruiter Fast-Access Banner */}
        {recruiterMode && (
          <section
            data-testid="recruiter-summary"
            className="rounded-2xl border border-[var(--accent-hero)] bg-[var(--surface-elev)] p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1.5">
                <span className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[var(--accent-hero)]">
                  {lang === "fr" ? "Mode Recruteur · Accès Direct" : "Recruiter Mode · Fast Brief"}
                </span>
                <h2 className="font-editorial text-3xl">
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
                  className="inline-flex items-center gap-1 rounded-full bg-[var(--ink)] px-4 py-2 font-semibold text-[var(--bg)]"
                >
                  GitHub <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <a
                  href="https://www.linkedin.com/in/ronan-tayou-3a7915335/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-subtle)] px-4 py-2 font-semibold"
                >
                  LinkedIn <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <a
                  href="https://sariel398.github.io/aether-quant-ai-showcase/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-subtle)] px-4 py-2 font-semibold"
                >
                  Aether Showcase <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
            <div className="hairline-t mt-4 grid gap-4 pt-4 text-xs sm:grid-cols-3">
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

        {/* Monumental Editorial Hero + Frameless 3D RT Stage */}
        <section id="home" className="space-y-8">
          <div className="reading-veil space-y-6 rounded-3xl px-5 py-6 sm:px-8 sm:py-8">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[var(--muted)]">
              <span className="text-[var(--accent-hero)]">
                Artificial Intelligence · Data Science · Quantitative Finance
              </span>
              <span>ECE Paris · Stage Avril 2027</span>
            </div>

            <h1
              className="font-editorial leading-[0.9] tracking-[-0.03em]"
              style={{ fontSize: "clamp(3.6rem, 11vw, 9.2rem)" }}
            >
              RONAN <span className="italic text-[var(--accent-hero)]">TAYOU</span>
            </h1>

            <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
              <p className="text-base leading-relaxed text-[var(--muted)] sm:text-lg lg:col-span-7">
                {lang === "fr"
                  ? "Explorer l'intelligence par l'ingénierie interactive. Systèmes quantitatifs déterministes, vision par ordinateur multimodale et interfaces scientifiques vérifiables."
                  : "Exploring intelligence through interactive engineering. Deterministic quantitative systems, multimodal computer vision, and verifiable scientific interfaces."}
              </p>
              <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
                <a
                  href="#projects"
                  className="rounded-full bg-[var(--ink)] px-6 py-3 text-sm font-semibold text-[var(--bg)] transition hover:opacity-90"
                >
                  {lang === "fr" ? "Explorer les projets" : "Explore Projects"}
                </a>
                <a
                  href="#lab"
                  className="rounded-full bg-[var(--surface-subtle)] px-6 py-3 text-sm font-semibold transition hover:opacity-80"
                >
                  {lang === "fr" ? "Ouvrir le Labo" : "Open Lab"}
                </a>
              </div>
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
        <ScrollReveal>
          <ProjectUniverse lang={lang} />
        </ScrollReveal>

        {/* Case Studies */}
        <ScrollReveal>
          <AetherCaseStudy lang={lang} />
        </ScrollReveal>
        <ScrollReveal>
          <MultimodalVisionStudy lang={lang} />
        </ScrollReveal>
        <ScrollReveal>
          <LeDomeDataStory lang={lang} />
        </ScrollReveal>

        {/* Interactive Engineering Lab */}
        <ScrollReveal>
          <InteractiveLab lang={lang} />
        </ScrollReveal>

        {/* Ask Ronan Assistant */}
        <ScrollReveal>
          <AskRonanPanel lang={lang} />
        </ScrollReveal>

        {/* Personal & About Section */}
        <ScrollReveal>
          <section id="about" className="hairline-t pt-20 sm:pt-28">
            <div className="reading-veil grid gap-10 rounded-3xl px-5 py-6 sm:grid-cols-12 sm:px-8 sm:py-8">
            <div className="space-y-5 sm:col-span-8">
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[var(--accent-hero)]">
                07 · {lang === "fr" ? "À propos & Parcours" : "About & Background"}
              </span>
              <h2 className="font-editorial text-4xl tracking-tight sm:text-5xl">
                {lang === "fr" ? "Rigueur quantitative & curiosité technique" : "Quantitative rigor & engineering curiosity"}
              </h2>
              <p className="text-sm leading-relaxed text-[var(--muted)] sm:text-base">
                {lang === "fr"
                  ? "Ce qui m'intéresse, c'est de relier la théorie mathématique et la réalité des systèmes en production : calculer une valorisation multidevise sans erreur d'arrondi, éviter toute fuite temporelle dans un backtest ou un scaler ML, et rendre ces mécanismes inspectables."
                  : "What drives my work is bridging mathematical theory and production systems: computing multicurrency valuations without rounding drift, preventing temporal leakage in backtests or ML scalers, and making complex mechanisms inspectable."}
              </p>

              <div id="resume" className="hairline-t grid gap-6 pt-6 sm:grid-cols-2">
                <div>
                  <div className="flex items-center gap-2 font-semibold">
                    <FileText className="h-4 w-4 text-[var(--accent-hero)]" />
                    <span>ECE Paris — Bachelor 3 Data &amp; IA</span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    {lang === "fr" ? "Stage recherché dès le 5 avril 2027" : "Seeking internship from April 5, 2027"} · Python, ML, Quantitative Finance, SQL, TypeScript, Swift.
                  </p>
                </div>
                <div className="flex items-start justify-start sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setRecruiterMode(true)}
                    className="rounded-full bg-[var(--surface-subtle)] px-5 py-2.5 font-mono-tech text-xs font-medium hover:opacity-80"
                  >
                    {lang === "fr" ? "Activer la vue recruteur" : "Enable Recruiter View"}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center rounded-2xl bg-[var(--surface-subtle)] p-8 text-center sm:col-span-4">
              <RTMonogram size={68} className="text-[var(--ink)]" />
              <p className="mt-4 font-editorial text-2xl">Ronan Tayou</p>
            </div>
            </div>
          </section>
        </ScrollReveal>

        {/* Contact */}
        <ScrollReveal>
          <section id="contact" className="hairline-t pt-20 sm:pt-28">
            <div className="reading-veil space-y-6 rounded-3xl px-5 py-6 sm:px-8 sm:py-8">
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[var(--accent-hero)]">
              08 · Contact
            </span>
            <h2 className="font-editorial text-4xl tracking-tight sm:text-6xl">
              {lang === "fr" ? "Échanger sur un stage (Avril 2027)" : "Discuss an April 2027 Internship"}
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
              {lang === "fr"
                ? "Disponible à partir du 5 avril 2027 en Intelligence Artificielle, Data Science, Data Engineering ou Finance Quantitative."
                : "Available from April 5, 2027 across Artificial Intelligence, Data Science, Data Engineering, or Quantitative Finance."}
            </p>
            <div className="flex flex-wrap gap-3 text-sm">
              <a
                href="https://www.linkedin.com/in/ronan-tayou-3a7915335/"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-[var(--accent-hero)] px-6 py-3 font-semibold text-white"
              >
                LinkedIn
              </a>
              <a
                href="https://github.com/sariel398"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-[var(--surface-subtle)] px-6 py-3 font-semibold"
              >
                GitHub (@sariel398)
              </a>
              <a
                href="https://sariel398.github.io/aether-quant-ai-showcase/"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-[var(--surface-subtle)] px-6 py-3 font-semibold"
              >
                Aether Showcase
              </a>
            </div>
            </div>
          </section>
        </ScrollReveal>
      </main>

      {/* Discreet Desktop Esoptron Quick Access */}
      <a
        href="#esoptron"
        className="fixed bottom-6 right-6 z-40 hidden items-center gap-2 rounded-full border border-[var(--rule)] bg-[var(--bg)]/85 px-4 py-2 font-mono-tech text-xs shadow-lg backdrop-blur-md transition hover:border-[var(--accent-hero)] md:inline-flex"
      >
        <Bot className="h-3.5 w-3.5 text-[var(--accent-hero)]" />
        <span>Esoptron</span>
      </a>

      {/* Dedicated Mobile Floating Navigation Dock */}
      <nav
        aria-label="Mobile Quick Navigation"
        className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 rounded-full border border-[var(--rule)] bg-[var(--bg)]/90 px-3 py-1.5 shadow-xl backdrop-blur-lg md:hidden"
      >
        <a href="#projects" className="rounded-full px-3 py-1.5 font-mono-tech text-[11px]">
          {lang === "fr" ? "Projets" : "Work"}
        </a>
        <a href="#lab" className="rounded-full px-3 py-1.5 font-mono-tech text-[11px]">
          {lang === "fr" ? "Labo" : "Lab"}
        </a>
        <a href="#esoptron" className="rounded-full px-3 py-1.5 font-mono-tech text-[11px]">
          Esoptron
        </a>
        <button
          type="button"
          onClick={() => setPaletteOpen(true)}
          className="rounded-full bg-[var(--accent-hero)] px-3 py-1.5 font-mono-tech text-[11px] font-medium text-white"
        >
          ⌘K
        </button>
      </nav>

      <footer className="hairline-t py-10 text-center font-mono-tech text-[11px] uppercase tracking-widest text-[var(--muted)]">
        RONAN TAYOU · EXPLORING INTELLIGENCE · V1.3 MONOGRAPH · ZERO BACKEND · ZERO SPEND
      </footer>
    </div>
  );
}
