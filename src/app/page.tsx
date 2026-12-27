"use client";

import React, { useEffect, useState } from "react";
import { ArrowRight, Briefcase, FlaskConical, Github, Landmark, Linkedin, Moon, Pause, Play, Search, Sparkles, Sun } from "lucide-react";
import AetherCaseStudy from "@/components/AetherCaseStudy";
import AskRonanPanel from "@/components/AskRonanPanel";
import CommandPalette from "@/components/CommandPalette";
import InteractiveLab from "@/components/InteractiveLab";
import LeDomeDataStory from "@/components/LeDomeDataStory";
import { LivingBackground } from "@/components/LivingBackground";
import MultimodalVisionStudy from "@/components/MultimodalVisionStudy";
import { ParticleWave } from "@/components/ParticleWave";
import { ProjectUniverse } from "@/components/ProjectUniverse";
import { RTMonogram } from "@/components/RTMonogram";
import { RTParticleMorphBar, RTParticleStage, type StageShape } from "@/components/RTParticleStage";
import ScrollReveal from "@/components/ScrollReveal";

export default function HomePage() {
  const [lang, setLang] = useState<"fr" | "en">("fr");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [recruiterMode, setRecruiterMode] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [heroShape, setHeroShape] = useState<StageShape>("rt");
  const [motionEnabled, setMotionEnabled] = useState(true);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const params = new URLSearchParams(window.location.search);
      if (params.get("mode") === "recruiter") {
        setRecruiterMode(true);
      }
      const qLang = params.get("lang");
      if (qLang === "en" || qLang === "fr") {
        setLang(qLang);
      }
      const savedMotion = window.localStorage.getItem("rt_motion");
      if (savedMotion === "paused") {
        setMotionEnabled(false);
      } else if (savedMotion === "playing") {
        setMotionEnabled(true);
      } else if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setMotionEnabled(false);
      }
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const toggleMotion = () => {
    setMotionEnabled((prev) => {
      const next = !prev;
      window.localStorage.setItem("rt_motion", next ? "playing" : "paused");
      return next;
    });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const ids = ["home", "projects", "aether", "lab", "vision", "esoptron", "about"];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: "-35% 0px -45% 0px" }
    );

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const navItems = [
    { href: "#projects", label: lang === "fr" ? "Projets" : "Projects" },
    { href: "#aether", label: "Aether" },
    { href: "#lab", label: lang === "fr" ? "Labo" : "Lab" },
    { href: "#esoptron", label: "Esoptron" },
    { href: "#about", label: lang === "fr" ? "Parcours" : "About" },
    { href: "#contact", label: "Contact" },
  ];

  return (
    <div className="relative min-h-screen text-[var(--text)]">
      <LivingBackground theme={theme} activeSection={activeSection} motionEnabled={motionEnabled} />

      {/* Reference A Header */}
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/88 backdrop-blur-md">
        <div className="page-shell flex items-center justify-between gap-4 py-3.5">
          <a href="#home" className="flex items-center gap-3.5">
            <RTMonogram size={34} variant="header" />
            <span className="h-5 w-px bg-[var(--border-strong)]" aria-hidden="true" />
            <span className="font-mono-tech text-[12px] font-medium tracking-[0.22em] text-[var(--text-muted)] uppercase">
              Exploring Intelligence
            </span>
          </a>

          <nav aria-label="Primary navigation" className="hidden items-center gap-7 lg:flex">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-[14.5px] font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-indigo)]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setRecruiterMode((v) => !v)}
              aria-pressed={recruiterMode}
              className={`hidden h-9 items-center gap-2 rounded-lg border px-3.5 text-[13px] font-medium transition-colors sm:inline-flex ${
                recruiterMode
                  ? "border-[var(--accent-teal)] bg-[var(--accent-teal)] text-white"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
              }`}
            >
              <Briefcase className="h-3.5 w-3.5" />
              <span>{lang === "fr" ? "Mode recruteur" : "Recruiter mode"}</span>
            </button>

            <button
              type="button"
              onClick={() => setLang((l) => (l === "fr" ? "en" : "fr"))}
              className="h-9 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[13px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)]"
              aria-label="Toggle language"
            >
              {lang.toUpperCase()}
            </button>

            <button
              type="button"
              onClick={toggleMotion}
              aria-pressed={!motionEnabled}
              aria-label={motionEnabled ? (lang === "fr" ? "Suspendre les animations" : "Pause animations") : (lang === "fr" ? "Lire les animations" : "Play animations")}
              title={motionEnabled ? (lang === "fr" ? "Suspendre les animations" : "Pause animations") : (lang === "fr" ? "Lire les animations" : "Play animations")}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)]"
            >
              {motionEnabled ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>

            <button
              type="button"
              onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)]"
              aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
            >
              {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="hidden h-9 items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] md:inline-flex"
              aria-label="Open command palette"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="font-mono-tech">⌘K</span>
            </button>
          </div>
        </div>
      </header>

      {recruiterMode && (
        <div className="border-b border-[var(--border)] bg-[var(--bg-soft)] px-5 py-2.5 text-center text-xs text-[var(--text-secondary)]">
          <span className="font-semibold text-[var(--accent-teal)]">
            {lang === "fr" ? "Mode Recruteur actif :" : "Recruiter Mode active:"}
          </span>{" "}
          {lang === "fr"
            ? "Recherche d'un stage à partir du 5 avril 2027 (IA, Data Science & Finance Quantitative) — faits vérifiables & preuves techniques."
            : "Seeking an internship from April 5, 2027 (AI, Data Science & Quantitative Finance) — verified facts & technical evidence."}
        </div>
      )}

      <main className="relative z-10 pb-16">
        {/* Reference A Asymmetric Hero — 92% width, tight vertical framing so Projets sits above fold */}
        <section
          id="home"
          className="page-shell pt-2 pb-2 lg:pt-3 lg:pb-3"
        >
          <div className="grid grid-cols-1 items-center gap-4 lg:grid-cols-12">
            <div className="reading-veil min-w-0 space-y-4 rounded-3xl px-4 py-3 lg:col-span-5">
              <h1 className="font-editorial text-5xl leading-[0.94] font-extrabold tracking-tight text-[var(--text)] sm:text-6xl lg:text-[5.25rem]">
                Ronan Tayou
              </h1>

              <p className="font-editorial text-[1.75rem] leading-[1.15] font-semibold text-[var(--text-secondary)] sm:text-[2.1rem] lg:text-[2.38rem]">
                {lang === "fr" ? (
                  <>
                    Explorer l&apos;intelligence
                    <br className="hidden sm:inline" /> par l&apos;ingénierie interactive.
                  </>
                ) : (
                  <>
                    Exploring intelligence
                    <br className="hidden sm:inline" /> through interactive engineering.
                  </>
                )}
              </p>

              <p className="text-[15.5px] font-normal text-[var(--text-muted)] sm:text-[17px]">
                {lang === "fr"
                  ? "IA, Data Science & Finance Quantitative · ECE Paris"
                  : "AI, Data Science & Quantitative Finance · ECE Paris"}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <a
                  href="#projects"
                  className="inline-flex h-12 items-center gap-2.5 rounded-lg bg-[var(--accent-indigo)] px-7 text-[15px] font-semibold text-white shadow-sm transition-colors hover:bg-[var(--accent-indigo-hover)]"
                >
                  <span>{lang === "fr" ? "Explorer les projets" : "Explore projects"}</span>
                  <ArrowRight className="h-4 w-4" />
                </a>

                <a
                  href="#lab"
                  className="inline-flex h-12 items-center gap-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-7 text-[15px] font-semibold text-[var(--text)] transition-colors hover:border-[var(--accent-indigo)]"
                >
                  <FlaskConical className="h-4 w-4 text-[var(--accent-teal)]" />
                  <span>{lang === "fr" ? "Ouvrir le labo" : "Open the lab"}</span>
                </a>
              </div>
            </div>

            <div className="min-w-0 lg:col-span-7">
              <RTParticleStage
                theme={theme}
                lang={lang}
                shape={heroShape}
                onShapeChange={setHeroShape}
                hideBar
                motionEnabled={motionEnabled}
              />
            </div>
          </div>

          <div className="mt-2">
            <RTParticleMorphBar shape={heroShape} onSelect={setHeroShape} lang={lang} />
          </div>
        </section>

        {/* Reference A Illustrated Projects */}
        <ScrollReveal>
          <ProjectUniverse lang={lang} recruiterMode={recruiterMode} />
        </ScrollReveal>

        {/* Aether Quant AI Flagship Case Study */}
        <ScrollReveal>
          <div id="aether" className="page-shell">
            <AetherCaseStudy lang={lang} />
          </div>
        </ScrollReveal>

        {/* Interactive Scientific Lab (InteractiveLab already defines id="lab") */}
        <ScrollReveal>
          <div className="page-shell">
            <InteractiveLab lang={lang} />
          </div>
        </ScrollReveal>

        {/* Le Dôme Empirical Econometrics Story */}
        <ScrollReveal>
          <div className="page-shell">
            <LeDomeDataStory lang={lang} />
          </div>
        </ScrollReveal>

        {/* Multimodal Vision Section — Reference B */}
        <ScrollReveal>
          <div id="vision" className="page-shell">
            <MultimodalVisionStudy lang={lang} theme={theme} />
          </div>
        </ScrollReveal>

        {/* Esoptron Section — Reference C */}
        <ScrollReveal>
          <div id="esoptron" className="page-shell">
            <div id="ask-ronan">
              <AskRonanPanel lang={lang} theme={theme} />
            </div>
          </div>
        </ScrollReveal>

        {/* Reference C À PROPOS & PARCOURS */}
        <ScrollReveal>
          <section id="about" className="page-shell relative pt-4">
            <div className="hairline-t relative overflow-hidden pt-5 pb-3">
              <ParticleWave
                theme={theme}
                className="absolute inset-y-0 right-0 h-full w-full lg:w-3/4"
                strands={14}
                centerY={0.55}
                amplitude={0.34}
                fadeStart={0.18}
                intensity={0.95}
              />

              <div className="relative grid items-center gap-6 lg:grid-cols-12">
                <div className="space-y-3 lg:col-span-9">
                  <div className="flex items-center gap-4">
                    <span className="font-mono-tech text-xs font-medium tracking-[0.22em] text-[var(--text-muted)] uppercase">
                      {lang === "fr" ? "À propos & parcours" : "About & Background"}
                    </span>
                    <span className="h-[2px] w-14 bg-[var(--accent-cyan)]" aria-hidden="true" />
                  </div>

                  <h2 className="font-editorial text-3xl font-bold tracking-tight text-[var(--text)] sm:text-[2.4rem]">
                    {lang === "fr"
                      ? "Rigueur quantitative & curiosité technique"
                      : "Quantitative rigor & technical curiosity"}
                  </h2>

                  <div className="flex items-start gap-3 text-[16px] text-[var(--text-secondary)]">
                    <Landmark className="mt-1 h-4 w-4 shrink-0 text-[var(--accent-teal)]" />
                    <p>
                      <strong className="font-semibold text-[var(--text)]">ECE Paris</strong> —{" "}
                      {lang === "fr"
                        ? "Bachelor Data & IA · Stage recherché dès le 5 avril 2027 (IA, Data Science & Finance Quantitative)."
                        : "Bachelor Data & AI · Seeking an internship from April 5, 2027 (AI, Data Science & Quantitative Finance)."}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-center gap-8 lg:col-span-3 lg:justify-end">
                  <span className="hidden h-24 w-px bg-[var(--border-strong)] lg:block" aria-hidden="true" />
                  <RTMonogram variant="orbital" size={196} />
                </div>
              </div>
            </div>
          </section>
        </ScrollReveal>

        {/* Reference C Compact Contact Strip */}
        <section id="contact" className="page-shell pt-2">
          <div className="hairline-t flex flex-wrap items-center justify-between gap-4 pt-4">
            <div className="flex flex-wrap items-center gap-4">
              <span className="font-editorial text-[1.45rem] font-bold text-[var(--text)]">
                {lang === "fr" ? "Échanger sur un stage" : "Discuss an internship"}
              </span>
              <span className="hidden h-5 w-px bg-[var(--border-strong)] sm:inline-block" aria-hidden="true" />
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="https://www.linkedin.com/in/ronan-tayou-3a7915335/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 text-[13.5px] font-medium text-[var(--text)] transition-colors hover:border-[var(--accent-indigo)]"
                >
                  <Linkedin className="h-4 w-4 text-[var(--accent-indigo)]" />
                  <span>LinkedIn</span>
                </a>
                <a
                  href="https://github.com/sariel398"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 text-[13.5px] font-medium text-[var(--text)] transition-colors hover:border-[var(--accent-indigo)]"
                >
                  <Github className="h-4 w-4 text-[var(--text)]" />
                  <span>GitHub</span>
                </a>
                <a
                  href="https://github.com/sariel398/aether-quant-ai-showcase"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-[var(--accent-cyan)]/60 bg-[var(--surface)] px-4 text-[13.5px] font-medium text-[var(--accent-teal)] transition-colors hover:border-[var(--accent-teal)]"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Aether Showcase</span>
                </a>
              </div>
            </div>

            <span className="font-mono-tech text-xs text-[var(--text-muted)]">
              © 2026 Ronan Tayou · Exploring Intelligence
            </span>
          </div>
        </section>
      </main>

      <CommandPalette lang={lang} open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}
