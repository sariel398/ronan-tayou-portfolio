"use client";

import React from "react";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { PROJECTS } from "@/data/projects";
import { assetPath } from "@/lib/assetPath";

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
    image: "/media/v2/accueil-aether.webp",
    mobileImage: "/media/v2/accueil-aether-mobile.webp",
    imageWidth: 502,
    href: "#aether",
  },
  {
    id: "multimodal-vision-depth",
    titleFr: "Vision multimodale",
    titleEn: "Multimodal Vision",
    subtitleFr: "IA multimodale et interaction intelligente",
    subtitleEn: "Multimodal AI and intelligent interaction",
    image: "/media/v2/accueil-vision.webp",
    imageWidth: 488,
    href: "#vision",
  },
  {
    id: "le-dome",
    titleFr: "Le Dôme",
    titleEn: "Le Dôme",
    subtitleFr: "Analyse de données et prédiction de la demande",
    subtitleEn: "Data analytics & demand forecasting",
    image: "/media/v2/accueil-ledome.webp",
    imageWidth: 499,
    href: "#case-dome",
  },
];

const COMPLEMENTARY_IDS = ["flow-transit", "llm-wmdp-eval", "proofmatch"];

const ORIGIN_LABELS_FR: Record<string, string> = {
  Academic: "Académique",
  Collaborative: "Collaboratif",
  Personal: "Personnel",
};

export function ProjectUniverse({ lang, recruiterMode = false }: ProjectUniverseProps) {
  const complementary = PROJECTS.filter((p) => COMPLEMENTARY_IDS.includes(p.id));

  return (
    <section id="projects" className="portfolio-shell portfolio-projects">
      <div className="portfolio-projects-heading">
        <h2 className="font-editorial">
          {lang === "fr" ? "Projets" : "Projects"}
        </h2>
        <div className="portfolio-projects-rule" aria-hidden="true" />
        {recruiterMode && (
          <span className="ml-auto rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1 text-xs font-medium text-[var(--accent-teal)]">
            {lang === "fr" ? "Sélection vérifiée · 3 projets phares" : "Verified selection · 3 flagships"}
          </span>
        )}
      </div>

      {/* 3 Reference A illustrated flagship cards */}
      <div className="portfolio-project-grid">
        {FLAGSHIP_CONFIG.map((card) => {
          const title = lang === "fr" ? card.titleFr : card.titleEn;
          const subtitle = lang === "fr" ? card.subtitleFr : card.subtitleEn;

          return (
            <a
              key={card.id}
              href={card.href}
              className="portfolio-project group"
            >
              <picture className="portfolio-project-art">
                {card.mobileImage && (
                  <source media="(max-width: 600px)" srcSet={assetPath(card.mobileImage)} />
                )}
                <Image
                  src={assetPath(card.image)}
                  width={card.imageWidth}
                  height={175}
                  alt=""
                  loading="eager"
                  unoptimized
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </picture>
              <div className="portfolio-project-caption">
                <div className="min-w-0">
                  <h3 className="font-editorial">
                    {title}
                  </h3>
                  <p className="portfolio-project-description">
                    {subtitle}
                  </p>
                </div>
                <ArrowRight
                  aria-hidden="true"
                  className="portfolio-project-arrow"
                />
              </div>
            </a>
          );
        })}
      </div>

      {/* Compact complementary collaborative strip */}
      <div className="mt-12 grid gap-4 sm:grid-cols-3">
        {complementary.map((proj) => (
          <div
            key={proj.id}
            className="flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)]/92 px-4 py-3.5 transition-colors hover:border-[var(--border-strong)]"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-[var(--text)]">
                  {proj.name}
                </h4>
                <span className="font-mono-tech text-[11px] text-[var(--accent-teal-fg)]">
                  {lang === "fr" ? (ORIGIN_LABELS_FR[proj.origin] ?? proj.origin) : proj.origin}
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
                    className="text-xs font-medium text-[var(--accent-indigo-fg)] hover:underline"
                  >
                    GitHub ↗
                  </a>
                )}
                {proj.liveUrl && (
                  <a
                    href={proj.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-medium text-[var(--accent-teal-fg)] hover:underline"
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
