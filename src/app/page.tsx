"use client";

import React, { useEffect, useState } from "react";
import { ArrowRight, Briefcase, ChevronDown, FileText, FlaskConical, Github, Landmark, Linkedin, Mail, Menu, Moon, Pause, Play, Search, Sparkles, Sun } from "lucide-react";
import Image from "next/image";
import { assetPath } from "@/lib/assetPath";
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
import ReferenceRT from "@/components/ReferenceRT";
import ScrollReveal from "@/components/ScrollReveal";

function closeMenuOnEscape(event: React.KeyboardEvent<HTMLDetailsElement>) {
  if (event.key === "Escape" && event.currentTarget.open) {
    event.currentTarget.open = false;
    event.currentTarget.querySelector("summary")?.focus();
  }
}

export default function HomePage() {
  const [lang, setLang] = useState<"fr" | "en">("fr");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [recruiterMode, setRecruiterMode] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [heroShape, setHeroShape] = useState<StageShape>("rt");
  const [motionEnabled, setMotionEnabled] = useState(true);
  const french = lang === "fr";

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.style.colorScheme = theme;
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", theme === "dark" ? "#060A16" : "#EFF2F7");
    }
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
      const qTheme = params.get("theme");
      const savedTheme = window.localStorage.getItem("rt_theme_pref");
      if (qTheme === "light" || qTheme === "dark") {
        setTheme(qTheme);
      } else if (savedTheme === "light" || savedTheme === "dark") {
        setTheme(savedTheme);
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

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === "light" ? "dark" : "light";
      window.localStorage.setItem("rt_theme_pref", next);
      return next;
    });
  };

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

      <header className="portfolio-header">
        <div className="portfolio-header-inner">
          <a href="#home" className="portfolio-brand">
            <span className="portfolio-brand-mark">RT</span>
            <span className="portfolio-brand-name">Exploring Intelligence</span>
          </a>
          <nav aria-label={french ? "Navigation principale" : "Main navigation"} className="portfolio-nav">
            {navItems.map((item) => (
              <a key={item.href} href={item.href}>{item.label}</a>
            ))}
          </nav>
          <div className="portfolio-header-tools">
            <button type="button" className="portfolio-recruiter" onClick={() => setRecruiterMode((v) => !v)} aria-pressed={recruiterMode}>
              <Briefcase aria-hidden="true" size={18} />
              {french ? "Mode recruteur" : "Recruiter mode"}
            </button>
            <details name="preferences-navigation" className="portfolio-menu" onKeyDown={closeMenuOnEscape}>
              <summary aria-label={french ? "Langue et préférences" : "Language and preferences"}>
                <span>{lang.toUpperCase()}</span>
                <ChevronDown aria-hidden="true" className="portfolio-menu-chevron" />
              </summary>
              <div className="portfolio-menu-panel">
                <button type="button" onClick={() => setLang(french ? "en" : "fr")}>
                  {french ? "English" : "Français"}
                </button>
                <button type="button" onClick={toggleTheme}>
                  {theme === "light" ? <Moon size={16} aria-hidden="true" /> : <Sun size={16} aria-hidden="true" />}
                  {theme === "light" ? (french ? "Thème sombre" : "Dark theme") : (french ? "Thème clair" : "Light theme")}
                </button>
                <button type="button" onClick={toggleMotion}>
                  {motionEnabled ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
                  {motionEnabled ? (french ? "Suspendre les animations" : "Pause animations") : (french ? "Lire les animations" : "Play animations")}
                </button>
                <button type="button" onClick={(event) => {
                  event.currentTarget.closest("details")!.open = false;
                  setPaletteOpen(true);
                }}>
                  <Search size={16} aria-hidden="true" />
                  {french ? "Recherche rapide" : "Quick search"}
                </button>
              </div>
            </details>
            <details name="preferences-navigation" className="portfolio-menu portfolio-mobile-nav" onKeyDown={closeMenuOnEscape}>
              <summary aria-label={french ? "Menu de navigation" : "Navigation menu"}>
                <Menu size={23} aria-hidden="true" />
              </summary>
              <div className="portfolio-menu-panel">
                <nav aria-label={french ? "Navigation principale" : "Main navigation"}>
                  {navItems.map((item) => (
                    <a key={item.href} href={item.href} onClick={(event) => {
                      event.currentTarget.closest("details")!.open = false;
                    }}>{item.label}</a>
                  ))}
                </nav>
                <button type="button" onClick={() => setRecruiterMode((v) => !v)} aria-pressed={recruiterMode}>
                  <Briefcase size={16} aria-hidden="true" />
                  {french ? "Mode recruteur" : "Recruiter mode"}
                </button>
              </div>
            </details>
          </div>
        </div>
      </header>

      {recruiterMode && (
        <div className="border-b border-[var(--border)] bg-[var(--bg-soft)] px-5 py-2.5 text-center text-xs text-[var(--text-secondary)]">
          <span className="font-semibold text-[var(--accent-teal-fg)]">
            {lang === "fr" ? "Mode Recruteur actif :" : "Recruiter Mode active:"}
          </span>{" "}
          {lang === "fr"
            ? "Recherche d'un stage à partir du 5 avril 2027 (IA, Data Science & Finance Quantitative) — faits vérifiables & preuves techniques."
            : "Seeking an internship from April 5, 2027 (AI, Data Science & Quantitative Finance) — verified facts & technical evidence."}
        </div>
      )}

      <main className="relative z-10 pb-16">
        <div className="portfolio-intro">
          <section id="home" className="portfolio-shell">
            <div className="portfolio-hero">
              <div className="portfolio-hero-copy">
                <h1 className="font-editorial">Ronan Tayou</h1>
                <p className="portfolio-hero-signature font-editorial">
                  {french ? (
                    <>Explorer l’intelligence<br />par l’ingénierie interactive.</>
                  ) : (
                    <>Exploring intelligence<br />through interactive engineering.</>
                  )}
                </p>
                <p className="portfolio-hero-profile">
                  {french
                    ? "IA, Data Science & Finance Quantitative · ECE Paris"
                    : "AI, Data Science & Quantitative Finance · ECE Paris"}
                </p>
                <div className="portfolio-hero-actions">
                  <a href="#projects">
                    {french ? "Explorer les projets" : "Explore projects"}
                    <ArrowRight aria-hidden="true" />
                  </a>
                  <a href="#lab">
                    <FlaskConical aria-hidden="true" />
                    {french ? "Ouvrir le labo" : "Open the lab"}
                  </a>
                </div>
              </div>
              <div
                className="portfolio-hero-scene"
                id="home-particle-scene"
                role="tabpanel"
                aria-labelledby={"home-particle-scene-" + heroShape}
              >
                <div className="portfolio-rt-layer" data-active={heroShape === "rt"} aria-hidden={heroShape !== "rt"}>
                  <picture className="portfolio-rt-reference">
                    <source media="(min-width: 1051px)" srcSet={assetPath("/media/v2/accueil-rt-desktop.webp")} />
                    <source media="(max-width: 600px)" srcSet={assetPath("/media/v2/accueil-rt-mobile.webp")} />
                    <Image
                      src={assetPath("/media/v2/accueil-rt.webp")}
                      alt={french ? "Monogramme RT en particules bleues et turquoise" : "RT monogram in blue and turquoise particles"}
                      width={1860}
                      height={845}
                      loading="eager"
                      unoptimized
                    />
                  </picture>
                  <ReferenceRT dark={theme === "dark"} playing={motionEnabled} shape={heroShape} label={french ? "Monogramme RT interactif" : "Interactive RT monogram"} />
                </div>
                <div className="portfolio-mode-layer" data-active={heroShape !== "rt"} aria-hidden={heroShape === "rt"}>
                  <RTParticleStage
                    theme={theme}
                    lang={lang}
                    shape={heroShape === "rt" ? "cloud" : heroShape}
                    onShapeChange={setHeroShape}
                    hideBar
                    motionEnabled={motionEnabled}
                    active={heroShape !== "rt"}
                  />
                </div>
              </div>
            </div>
            <div className="portfolio-shapes">
              <RTParticleMorphBar shape={heroShape} onSelect={setHeroShape} lang={lang} panelId="home-particle-scene" />
            </div>
          </section>
          <ProjectUniverse lang={lang} recruiterMode={recruiterMode} />
        </div>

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
                <div className="space-y-3 rounded-2xl bg-[var(--bg)]/80 px-4 py-3 backdrop-blur-[2px] lg:col-span-9">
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
                  href="mailto:ronan.tayou@gmail.com?subject=Stage%20Avril%202027%20%E2%80%94%20Ronan%20Tayou"
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--accent-indigo)] px-4 text-[13.5px] font-medium text-white shadow-sm transition-colors hover:bg-[var(--accent-indigo-hover)]"
                >
                  <Mail className="h-4 w-4" />
                  <span>{lang === "fr" ? "Me contacter" : "Email me"}</span>
                </a>
                <a
                  href="mailto:ronan.tayou@gmail.com?subject=Demande%20de%20CV%20PDF%20%E2%80%94%20Ronan%20Tayou"
                  title={lang === "fr" ? "CV PDF disponible sur demande directe" : "Resume PDF available on direct request"}
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 text-[13.5px] font-medium text-[var(--text)] transition-colors hover:border-[var(--accent-teal)]"
                >
                  <FileText className="h-4 w-4 text-[var(--accent-teal-fg)]" />
                  <span>{lang === "fr" ? "CV PDF (sur demande)" : "Resume PDF (on request)"}</span>
                </a>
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
