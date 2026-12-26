"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Layers, Sparkles } from "lucide-react";
import { PROJECTS, type ProjectDomain, type ProjectEntry, type ProjectOrigin } from "@/data/projects";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";

function ProjectVisualPlate({ project }: { project: ProjectEntry }) {
  if (project.id === "aether-quant-ai") {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={`${BASE}/media/aether/desktop/01_global_markets_1920x1080.webp`}
        alt={project.name}
        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
      />
    );
  }
  if (project.id === "multimodal-vision-depth") {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={`${BASE}/media/editorial/vision_depth_editorial.png`}
        alt={project.name}
        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
      />
    );
  }
  if (project.id === "le-dome") {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={`${BASE}/media/editorial/ledome_elasticity_editorial.png`}
        alt={project.name}
        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
      />
    );
  }
  if (project.id === "flow-transit") {
    return (
      <svg viewBox="0 0 640 400" className="h-full w-full bg-[#07080B]" aria-label={project.name}>
        <defs>
          <radialGradient id="flowGlow" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#14B8A6" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#07080B" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="640" height="400" fill="#07080B" />
        <rect width="640" height="400" fill="url(#flowGlow)" />
        <path d="M60 280 C180 120, 290 320, 410 150 S540 180, 590 90" stroke="#14B8A6" strokeWidth="2.5" fill="none" />
        <path d="M60 150 C170 250, 310 90, 440 240 S540 290, 590 210" stroke="#3B82F6" strokeWidth="1.8" strokeDasharray="6 6" fill="none" />
        {[120, 240, 360, 480].map((cx, idx) => (
          <circle key={cx} cx={cx} cy={idx % 2 === 0 ? 195 : 215} r="7" fill="#F4F1EA" stroke="#14B8A6" strokeWidth="3" />
        ))}
      </svg>
    );
  }
  if (project.id === "llm-wmdp-eval") {
    return (
      <svg viewBox="0 0 640 400" className="h-full w-full bg-[#07080B]" aria-label={project.name}>
        <defs>
          <radialGradient id="wmdpGlow" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#07080B" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="640" height="400" fill="#07080B" />
        <rect width="640" height="400" fill="url(#wmdpGlow)" />
        {[80, 125, 170].map((r, i) => (
          <circle
            key={r}
            cx="320"
            cy="200"
            r={r}
            stroke="#8B5CF6"
            strokeOpacity={0.25 + i * 0.2}
            strokeWidth="1.5"
            strokeDasharray={i === 1 ? "5 5" : undefined}
            fill="none"
          />
        ))}
        <path d="M170 200 H470 M320 50 V350" stroke="rgba(244,241,234,0.16)" strokeWidth="1" />
        <circle cx="320" cy="200" r="10" fill="#E05A33" />
      </svg>
    );
  }
  // ProofMatch
  return (
    <svg viewBox="0 0 640 400" className="h-full w-full bg-[#07080B]" aria-label={project.name}>
      <rect width="640" height="400" fill="#07080B" />
      <rect x="130" y="95" width="160" height="210" rx="14" stroke="#E05A33" strokeOpacity="0.6" strokeWidth="1.8" fill="rgba(224,90,51,0.06)" />
      <rect x="350" y="95" width="160" height="210" rx="14" stroke="#3B82F6" strokeOpacity="0.6" strokeWidth="1.8" fill="rgba(59,130,246,0.06)" />
      <path d="M290 200 H350" stroke="#F4F1EA" strokeOpacity="0.5" strokeWidth="2" strokeDasharray="4 4" />
      <circle cx="320" cy="200" r="6" fill="#E05A33" />
    </svg>
  );
}

export default function ProjectUniverse({ lang }: { lang: "fr" | "en" }) {
  const [mode, setMode] = useState<"exploration" | "collection">("collection");
  const [domainFilter, setDomainFilter] = useState<"All" | ProjectDomain>("All");
  const [originFilter, setOriginFilter] = useState<"All" | ProjectOrigin>("All");
  const [selected, setSelected] = useState<ProjectEntry>(PROJECTS[0]);

  const filtered = useMemo(() => {
    return PROJECTS.filter((p) => {
      if (domainFilter !== "All" && p.domain !== domainFilter) return false;
      if (originFilter !== "All" && p.origin !== originFilter) return false;
      return true;
    });
  }, [domainFilter, originFilter]);

  return (
    <section id="projects" className="hairline-t pt-20 sm:pt-28">
      <div className="reading-veil space-y-10 rounded-3xl px-5 py-6 sm:px-8 sm:py-8">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="space-y-3">
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[var(--accent-hero)]">
            01 · {lang === "fr" ? "Catalogue & Galaxies" : "Curated Index"}
          </p>
          <h2 className="font-editorial text-4xl tracking-tight sm:text-6xl">
            {lang === "fr" ? "Univers des Projets" : "Projects Universe"}
          </h2>
        </div>

        <div className="flex gap-1.5 rounded-full bg-[var(--surface-subtle)] p-1 text-xs">
          <button
            type="button"
            onClick={() => setMode("collection")}
            className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 font-medium transition ${
              mode === "collection" ? "bg-[var(--ink)] text-[var(--bg)]" : "text-[var(--muted)] hover:text-[var(--ink)]"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            {lang === "fr" ? "Mode Collection" : "Collection Mode"}
          </button>
          <button
            type="button"
            onClick={() => setMode("exploration")}
            className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 font-medium transition ${
              mode === "exploration" ? "bg-[var(--ink)] text-[var(--bg)]" : "text-[var(--muted)] hover:text-[var(--ink)]"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {lang === "fr" ? "Mode Constellation" : "Constellation Mode"}
          </button>
        </div>
      </div>

      {mode === "exploration" ? (
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="flex flex-wrap content-start gap-3 lg:col-span-5">
            {PROJECTS.map((p) => {
              const active = selected.id === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelected(p)}
                  className={`w-full border-b py-3 text-left transition ${
                    active ? "border-[var(--accent-hero)] opacity-100" : "border-[var(--rule)] opacity-60 hover:opacity-100"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tech text-[11px]" style={{ color: p.accent }}>
                      Tier {p.tier} · {p.domain}
                    </span>
                    <span className="font-mono-tech text-[11px] text-[var(--muted)]">{p.year}</span>
                  </div>
                  <div className="mt-1 text-lg font-semibold">{p.name}</div>
                </button>
              );
            })}
          </div>
          <div className="space-y-5 lg:col-span-7">
            <div className="group aspect-[16/10] overflow-hidden rounded-2xl bg-[#07080B]">
              <ProjectVisualPlate project={selected} />
            </div>
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-3 font-mono-tech text-[11px] uppercase tracking-wider text-[var(--muted)]">
                <span style={{ color: selected.accent }}>Tier {selected.tier}</span>
                <span>·</span>
                <span>{selected.origin}</span>
                <span>·</span>
                <span>{selected.technologies.slice(0, 4).join(" / ")}</span>
              </div>
              <h3 className="font-editorial text-3xl sm:text-4xl">{selected.name}</h3>
              <p className="max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
                {lang === "fr" ? selected.subtitleFr : selected.subtitleEn}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                {selected.caseStudyAnchor && (
                  <a
                    href={selected.caseStudyAnchor}
                    className="rounded-full bg-[var(--ink)] px-5 py-2 text-xs font-semibold text-[var(--bg)]"
                  >
                    {lang === "fr" ? "Explorer l'étude de cas →" : "Explore Case Study →"}
                  </a>
                )}
                {selected.publicUrl && (
                  <a
                    href={selected.publicUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full px-4 py-2 text-xs font-medium text-[var(--muted)] hover:text-[var(--ink)]"
                  >
                    GitHub <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {(["All", "Quantitative Finance", "Computer Vision & ML", "Data Science", "Mobile & Systems"] as const).map(
              (d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDomainFilter(d)}
                  className={`rounded-full px-3.5 py-1.5 font-mono-tech text-[11px] transition ${
                    domainFilter === d
                      ? "bg-[var(--ink)] text-[var(--bg)]"
                      : "bg-[var(--surface-subtle)] text-[var(--muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {d}
                </button>
              ),
            )}
            <span className="mx-1 text-[var(--rule)]">/</span>
            {(["All", "Personal", "Collaborative", "Academic"] as const).map((o) => (
              <button
                key={o}
                type="button"
                onClick={() => setOriginFilter(o)}
                className={`rounded-full px-3.5 py-1.5 font-mono-tech text-[11px] transition ${
                  originFilter === o
                    ? "bg-[var(--accent-hero)] text-white"
                    : "bg-[var(--surface-subtle)] text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                {o}
              </button>
            ))}
          </div>

          {/* Mobile horizontal snap gallery; Desktop asymmetric editorial grid */}
          <div className="no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 md:grid md:grid-cols-2 md:gap-10 md:overflow-visible md:pb-0 lg:grid-cols-3">
            {filtered.map((p, idx) => (
              <article
                key={p.id}
                className={`group flex min-w-[82vw] snap-center flex-col justify-between space-y-4 md:min-w-0 ${
                  idx === 0 ? "md:col-span-2 lg:col-span-2" : ""
                }`}
              >
                <div className="space-y-4">
                  <div
                    className={`overflow-hidden rounded-2xl bg-[#07080B] ${
                      idx === 0 ? "aspect-[16/9]" : "aspect-[16/10]"
                    }`}
                  >
                    <ProjectVisualPlate project={p} />
                  </div>
                  <div className="flex items-center justify-between font-mono-tech text-[11px] uppercase tracking-wider">
                    <span style={{ color: p.accent }}>
                      Tier {p.tier} · {p.domain}
                    </span>
                    <span className="text-[var(--muted)]">{p.origin} · {p.year}</span>
                  </div>
                  <h3 className={idx === 0 ? "font-editorial text-3xl sm:text-4xl" : "font-editorial text-2xl"}>
                    {p.name}
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--muted)]">
                    {lang === "fr" ? p.subtitleFr : p.subtitleEn}
                  </p>
                </div>

                <div className="hairline-t flex items-center justify-between pt-3 text-xs">
                  {p.caseStudyAnchor ? (
                    <a href={p.caseStudyAnchor} className="font-mono-tech text-[11px] font-medium uppercase tracking-wider text-[var(--accent-hero)] hover:underline">
                      {lang === "fr" ? "Étude complète →" : "Full Study →"}
                    </a>
                  ) : (
                    <span className="font-mono-tech text-[11px] text-[var(--muted)]">
                      {p.technologies.slice(0, 3).join(" · ")}
                    </span>
                  )}
                  {p.publicUrl && (
                    <a
                      href={p.publicUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-[var(--muted)] hover:text-[var(--ink)]"
                    >
                      GitHub <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
      </div>
    </section>
  );
}
