"use client";

import { useMemo, useState } from "react";
import { ExternalLink, Layers, Sparkles } from "lucide-react";
import { PROJECTS, type ProjectDomain, type ProjectEntry, type ProjectOrigin } from "@/data/projects";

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
    <section id="projects" className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-hero)]">
            {lang === "fr" ? "Catalogue structuré (Tiers A–E)" : "Structured Catalog (Tiers A–E)"}
          </p>
          <h2 className="text-3xl font-bold tracking-tight">
            {lang === "fr" ? "Univers des Projets" : "Projects Universe"}
          </h2>
        </div>
        <div className="flex gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-card)] p-1 text-xs">
          <button
            type="button"
            onClick={() => setMode("collection")}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 font-medium ${
              mode === "collection" ? "bg-[var(--ink)] text-[var(--bg)]" : "text-[var(--muted)]"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            {lang === "fr" ? "Mode Collection" : "Collection Mode"}
          </button>
          <button
            type="button"
            onClick={() => setMode("exploration")}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 font-medium ${
              mode === "exploration" ? "bg-[var(--ink)] text-[var(--bg)]" : "text-[var(--muted)]"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {lang === "fr" ? "Mode Constellation" : "Constellation Mode"}
          </button>
        </div>
      </div>

      {mode === "exploration" ? (
        <div className="grid gap-6 rounded-3xl border border-[var(--border)] bg-[var(--surface-card)] p-6 lg:grid-cols-12">
          <div className="relative flex min-h-[300px] flex-wrap items-center justify-center gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface-elev)] p-6 lg:col-span-7">
            {PROJECTS.map((p) => {
              const active = selected.id === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelected(p)}
                  style={{ borderColor: active ? p.accent : undefined }}
                  className={`rounded-2xl border px-4 py-3 text-left transition ${
                    active ? "scale-105 bg-[var(--surface-card)] shadow-md" : "border-[var(--border)] opacity-85 hover:opacity-100"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: p.accent }} />
                    <span className="font-mono text-[11px] text-[var(--muted)]">Tier {p.tier}</span>
                  </div>
                  <div className="mt-1 font-semibold">{p.name}</div>
                  <div className="text-xs text-[var(--muted)]">{p.domain}</div>
                </button>
              );
            })}
          </div>
          <div className="flex flex-col justify-between space-y-4 lg:col-span-5">
            <div className="space-y-3">
              <span
                className="inline-block rounded-full px-3 py-1 font-mono text-xs text-white"
                style={{ backgroundColor: selected.accent }}
              >
                Tier {selected.tier} · {selected.origin} · {selected.year}
              </span>
              <h3 className="text-2xl font-bold">{selected.name}</h3>
              <p className="text-sm text-[var(--muted)]">
                {lang === "fr" ? selected.subtitleFr : selected.subtitleEn}
              </p>
              <p className="text-sm">
                <strong>{lang === "fr" ? "Contribution :" : "Contribution:"}</strong>{" "}
                {lang === "fr" ? selected.personalContributionFr : selected.personalContributionEn}
              </p>
              <ul className="space-y-1 text-xs text-[var(--muted)]">
                {selected.verifiedMetrics.map((m) => (
                  <li key={m}>• {m}</li>
                ))}
              </ul>
            </div>
            <div className="flex flex-wrap gap-2">
              {selected.caseStudyAnchor && (
                <a
                  href={selected.caseStudyAnchor}
                  className="rounded-xl bg-[var(--ink)] px-4 py-2 text-xs font-semibold text-[var(--bg)]"
                >
                  {lang === "fr" ? "Ouvrir l'étude de cas →" : "Open Case Study →"}
                </a>
              )}
              {selected.publicUrl && (
                <a
                  href={selected.publicUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 rounded-xl border border-[var(--border)] px-4 py-2 text-xs font-semibold"
                >
                  GitHub <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2 text-xs">
            {(["All", "Quantitative Finance", "Computer Vision & ML", "Data Science", "Mobile & Systems"] as const).map(
              (d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDomainFilter(d)}
                  className={`rounded-full px-3 py-1 font-medium ${
                    domainFilter === d
                      ? "bg-[var(--ink)] text-[var(--bg)]"
                      : "border border-[var(--border)] text-[var(--muted)]"
                  }`}
                >
                  {d}
                </button>
              ),
            )}
            <span className="mx-1 self-center text-[var(--border)]">|</span>
            {(["All", "Personal", "Collaborative", "Academic"] as const).map((o) => (
              <button
                key={o}
                type="button"
                onClick={() => setOriginFilter(o)}
                className={`rounded-full px-3 py-1 font-medium ${
                  originFilter === o
                    ? "bg-[var(--accent-hero)] text-white"
                    : "border border-[var(--border)] text-[var(--muted)]"
                }`}
              >
                {o}
              </button>
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((p) => (
              <article
                key={p.id}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface-card)] p-5"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-semibold" style={{ color: p.accent }}>
                      Tier {p.tier} · {p.domain}
                    </span>
                    <span className="text-[var(--muted)]">{p.origin}</span>
                  </div>
                  <h3 className="text-lg font-bold">{p.name}</h3>
                  <p className="text-xs text-[var(--muted)]">
                    {lang === "fr" ? p.subtitleFr : p.subtitleEn}
                  </p>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {p.technologies.slice(0, 5).map((t) => (
                      <span
                        key={t}
                        className="rounded-md border border-[var(--border)] px-2 py-0.5 font-mono text-[10px] text-[var(--muted)]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <p className="pt-1 text-xs">
                    {lang === "fr" ? p.personalContributionFr : p.personalContributionEn}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 border-t border-[var(--border)] pt-3 text-xs">
                  {p.caseStudyAnchor && (
                    <a href={p.caseStudyAnchor} className="font-semibold text-[var(--accent-hero)]">
                      {lang === "fr" ? "Étude de cas →" : "Case study →"}
                    </a>
                  )}
                  {p.publicUrl && (
                    <a
                      href={p.publicUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-auto flex items-center gap-1 text-[var(--muted)] hover:text-[var(--ink)]"
                    >
                      GitHub <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
