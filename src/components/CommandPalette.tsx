"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { PROJECTS } from "@/data/projects";

export interface PaletteItem {
  label: string;
  category: string;
  href: string;
}

export default function CommandPalette({
  lang,
  open,
  onClose,
}: {
  lang: "fr" | "en";
  open: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const items = useMemo<PaletteItem[]>(() => {
    const base: PaletteItem[] = [
      { label: lang === "fr" ? "Accueil · Scène RT" : "Home · RT Stage", category: "Section", href: "#home" },
      { label: lang === "fr" ? "Univers des Projets" : "Projects Universe", category: "Section", href: "#projects" },
      { label: "Aether Quant AI — Case Study", category: "Case Study", href: "#case-aether" },
      { label: "Multimodal Vision — 3D Explorer", category: "Case Study", href: "#case-vision" },
      { label: "Le Dôme — Data Story", category: "Case Study", href: "#case-dome" },
      { label: lang === "fr" ? "Laboratoire Interactif" : "Interactive Lab", category: "Lab", href: "#lab" },
      { label: lang === "fr" ? "ESOPTRON — Assistant de Ronan" : "ESOPTRON — Personal Assistant", category: "AI", href: "#esoptron" },
      { label: lang === "fr" ? "Parcours & CV" : "About & Resume", category: "Profile", href: "#about" },
      { label: "Contact", category: "Profile", href: "#contact" },
    ];
    for (const p of PROJECTS) {
      base.push({
        label: `${p.name} — ${p.technologies.slice(0, 3).join(", ")}`,
        category: `${p.domain} (${p.tier})`,
        href: p.caseStudyAnchor || "#projects",
      });
    }
    return base;
  }, [lang]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) => i.label.toLowerCase().includes(q) || i.category.toLowerCase().includes(q),
    );
  }, [items, query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-4 pt-20 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={lang === "fr" ? "Palette de commandes" : "Command Palette"}
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface-card)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 border-b border-[var(--border)] px-4 py-3">
          <Search className="h-4 w-4 text-[var(--muted)]" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              lang === "fr"
                ? "Rechercher un projet, une compétence, une étude de cas..."
                : "Search a project, skill, case study, or lab..."
            }
            className="w-full bg-transparent text-sm outline-none"
          />
          <button type="button" onClick={onClose} aria-label="Close">
            <X className="h-4 w-4 text-[var(--muted)]" />
          </button>
        </div>
        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.map((item) => (
            <a
              key={`${item.category}-${item.label}`}
              href={item.href}
              onClick={onClose}
              className="flex items-center justify-between rounded-xl px-3 py-2 text-sm hover:bg-[var(--surface-elev)]"
            >
              <span>{item.label}</span>
              <span className="font-mono text-xs text-[var(--muted)]">{item.category}</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
