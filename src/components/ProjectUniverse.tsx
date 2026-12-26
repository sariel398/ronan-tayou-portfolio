"use client";

import React from "react";
import { PROJECTS } from "@/data/projects";

interface ProjectUniverseProps {
  lang: "fr" | "en";
  recruiterMode?: boolean;
}

const FLAGSHIP_CONFIG = [
  {
    id: "aether-quant-ai",
    titleFr: "Aether Quant AI",
    titleEn: "Aether Quant AI",
    subtitleFr: "Recherche quantitative et modélisation des marchés",
    subtitleEn: "Quantitative research & market modeling",
    image: "/ronan-tayou-portfolio/media/v2/card_aether.png",
    localImage: "/media/v2/card_aether.png",
    href: "#aether",
  },
  {
    id: "multimodal-vision-depth",
    titleFr: "Vision multimodale",
    titleEn: "Multimodal Vision",
    subtitleFr: "IA multimodale, expressions faciales & profondeur",
    subtitleEn: "Multimodal AI, facial expressions & depth",
    image: "/ronan-tayou-portfolio/media/v2/card_vision.png",
    localImage: "/media/v2/card_vision.png",
    href: "#vision",
  },
  {
    id: "le-dome",
    titleFr: "Le Dôme",
    titleEn: "Le Dôme",
    subtitleFr: "Analyse de données et prédiction de la demande",
    subtitleEn: "Data analytics & demand forecasting",
    image: "/ronan-tayou-portfolio/media/v2/card_ledome.png",
    localImage: "/media/v2/card_ledome.png",
    href: "#case-dome",
  },
];

const COMPLEMENTARY_IDS = ["flow-transit", "llm-wmdp-eval", "proofmatch"];

export function ProjectUniverse({ lang, recruiterMode = false }: ProjectUniverseProps) {
  const complementary = PROJECTS.filter((p) => COMPLEMENTARY_IDS.includes(p.id));

  return (
    <section id="projects" className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
      <div className="mb-8 flex items-center gap-4">
        <h2 className="font-editorial text-4xl font-bold tracking-tight text-[var(--text)] sm:text-[2.6rem]">
          {lang === "fr" ? "Projets" : "Projects"}
        </h2>
        <div className="h-[2px] w-16 bg-[var(--accent-cyan)]" aria-hidden="true" />
        {recruiterMode && (
          <span className="ml-auto rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-medium text-[var(--accent-teal)]">
            {lang === "fr" ? "Sélection vérifiée · 3 projets phares" : "Verified selection · 3 flagships"}
          </span>
        )}
      </div>

      {/* 3 Reference A illustrated flagship cards */}
      <div className="grid gap-7 md:grid-cols-3">
        {FLAGSHIP_CONFIG.map((card) => {
          const title = lang === "fr" ? card.titleFr : card.titleEn;
          const subtitle = lang === "fr" ? card.subtitleFr : card.subtitleEn;
          const imgSrc =
            typeof window !== "undefined" && window.location.pathname.startsWith("/ronan-tayou-portfolio")
              ? card.image
              : card.localImage;

          return (
            <a
              key={card.id}
              href={card.href}
              className="group block overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-soft)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent-cyan)]"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#071026]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imgSrc}
                  alt={title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-4">
                <div>
                  <h3 className="font-editorial text-xl font-bold text-[var(--text)]">
                    {title}
                  </h3>
                  <p className="mt-0.5 text-sm text-[var(--text-muted)]">
                    {subtitle}
                  </p>
                </div>
                <span
                  aria-hidden="true"
                  className="text-lg font-medium text-[var(--accent-teal)] transition-transform duration-200 group-hover:translate-x-1"
                >
                  →
                </span>
              </div>
            </a>
          );
        })}
      </div>

      {/* Compact complementary collaborative strip */}
      <div className="mt-7 grid gap-4 sm:grid-cols-3">
        {complementary.map((proj) => (
          <div
            key={proj.id}
            className="flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)]/90 px-4 py-3.5 transition-colors hover:border-[var(--border-strong)]"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-[var(--text)]">
                  {proj.name}
                </h4>
                <span className="font-mono-tech text-[11px] text-[var(--accent-teal)]">
                  {proj.origin}
                </span>
              </div>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--text-muted)]">
                {lang === "fr" ? proj.subtitleFr : proj.subtitleEn}
              </p>
            </div>
            {(proj.publicUrl || proj.liveUrl) && (
              <div className="mt-2.5 flex items-center gap-3">
                {proj.publicUrl && (
                  <a
                    href={proj.publicUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-medium text-[var(--accent-indigo)] hover:underline"
                  >
                    GitHub ↗
                  </a>
                )}
                {proj.liveUrl && (
                  <a
                    href={proj.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-medium text-[var(--accent-teal)] hover:underline"
                  >
                    {lang === "fr" ? "Démo" : "Live"} ↗
                  </a>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
