"use client";

import { useState } from "react";
import { ExternalLink, Play } from "lucide-react";

const WORKSPACE_SCREENS = [
  {
    id: "gm",
    label: "Global Markets",
    file: "media/aether/desktop/01_global_markets_1920x1080.webp",
    badge: "1,811 Instruments · Multi-Exchange Pulse",
    summaryFr: "Vue macro mondiale, heatmap sectorielle/géographique et statut des places boursières en temps réel.",
    summaryEn: "Global macro pulse, sector/country heatmaps, and live exchange session status.",
  },
  {
    id: "pi",
    label: "Portfolio Intelligence",
    file: "media/aether/desktop/06_portfolio_intelligence_1920x1080.webp",
    badge: "Decimal FIFO · Multi-Currency",
    summaryFr: "Comptabilité exacte en centimes entiers/Decimal, valorisation multidevise (GBX, JPY, KRW, EUR, USD) et TWR/XIRR.",
    summaryEn: "Exact integer-cent/Decimal FIFO accounting, multi-currency FX (GBX, JPY, KRW, EUR, USD), and TWR/XIRR.",
  },
  {
    id: "qr",
    label: "Quantitative Research",
    file: "media/aether/desktop/07_quantitative_research_1920x1080.webp",
    badge: "725,605 DuckDB Bars · Leak-Free",
    summaryFr: "Exploration factorielle, backtesting événementiel sans fuite temporelle et métriques de robustesse.",
    summaryEn: "Factor research, leak-free event-driven backtesting, and out-of-sample robustness metrics.",
  },
  {
    id: "rm",
    label: "Risk Management",
    file: "media/aether/desktop/08_risk_management_1920x1080.webp",
    badge: "VaR / CVaR 95% · Stress Tests",
    summaryFr: "Décomposition du risque, frontière efficiente, matrices de corrélation et simulations de scénarios.",
    summaryEn: "Risk decomposition, efficient frontier, correlation matrices, and scenario stress testing.",
  },
  {
    id: "sm",
    label: "Sentinel Monitoring",
    file: "media/aether/desktop/09_sentinel_monitoring_1920x1080.webp",
    badge: "30m Endurance · 0 Errors",
    summaryFr: "Surveillance proactive des marchés, alertes de dérive et contrôle de santé des connecteurs.",
    summaryEn: "Proactive market surveillance, drift alerts, and institutional connector health monitoring.",
  },
  {
    id: "es",
    label: "Esoptron Research",
    file: "media/aether/desktop/10_esoptron_research_1920x1080.webp",
    badge: "MLX / Ollama · Tool-Grounded",
    summaryFr: "Assistant IA local Apple Silicon connecté aux outils quantitatifs déterministes d'Aether.",
    summaryEn: "Apple Silicon local AI research assistant grounded in Aether's deterministic quantitative tools.",
  },
] as const;

const PIPELINE_STEPS = [
  { step: "Acquisition", detail: "Eurostat, ECB SDMX, FRED/ALFRED, World Bank, SEC EDGAR, OpenFIGI" },
  { step: "Validation", detail: "Pydantic contracts, normalizeApi.ts, zero-coercion missing guards" },
  { step: "Stockage", detail: "DuckDB (725,605 market bars) + SQLite integer-cent FIFO ledger" },
  { step: "Traitement", detail: "Decimal FX (GBX/JPY/KRW/EUR/USD), NAV/TWR/XIRR, VaR/CVaR" },
  { step: "Valorisation", detail: "Point-in-time marks, corporate actions, benchmark attribution" },
  { step: "Analyse", detail: "Deterministic tools + local MLX/Ollama Esoptron reasoning" },
  { step: "Interface", detail: "Next.js 16 (6 workspaces, 9 languages + RTL) & SwiftUI core" },
] as const;

export default function AetherCaseStudy({ lang }: { lang: "fr" | "en" }) {
  const [activeWs, setActiveWs] = useState(0);
  const [activePipe, setActivePipe] = useState(0);
  const [showDeepDive, setShowDeepDive] = useState(false);

  return (
    <section id="case-aether" className="hairline-t pt-20 sm:pt-28">
      <div className="reading-veil space-y-10 rounded-3xl px-5 py-6 sm:px-8 sm:py-8">
      <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="space-y-3 lg:col-span-8">
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[var(--accent-quant)]">
            {lang === "fr"
              ? "02 · Étude de cas · Finance quantitative"
              : "02 · Case Study · Quantitative Finance"}
          </span>
          <h2 className="font-editorial text-4xl tracking-tight sm:text-6xl">
            Aether Quant AI — V1.5.3
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
            {lang === "fr"
              ? "Plateforme local-first de finance quantitative, comptabilité multidevise exacte et intelligence artificielle. Captures issues d'une instance isolée de démonstration."
              : "Local-first quantitative finance platform, exact multi-currency accounting, and local AI. Authentic captures from an isolated synthetic demo instance."}
          </p>
        </div>
        <div className="flex flex-wrap gap-3 text-xs lg:col-span-4 lg:justify-end">
          <a
            href="https://github.com/sariel398/aether-quant-ai-showcase/releases/download/v1.5.3-showcase/AETHER_QUANT_AI_V1.5.3_OFFICIAL_SHOWCASE.mp4"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-quant)] px-5 py-2.5 font-semibold text-white transition hover:opacity-90"
          >
            <Play className="h-3.5 w-3.5" />
            {lang === "fr" ? "Vidéo officielle" : "Official Video"}
          </a>
          <a
            href="https://sariel398.github.io/aether-quant-ai-showcase/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-subtle)] px-5 py-2.5 font-semibold transition hover:opacity-80"
          >
            Showcase <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Headline Metrics Strip (Level 1) */}
      <div className="hairline-t hairline-b grid grid-cols-2 gap-6 py-5 sm:grid-cols-4">
        <div>
          <div className="font-mono-tech text-[11px] uppercase text-[var(--muted)]">Codebase</div>
          <div className="mt-1 font-editorial text-3xl">124,059 LOC</div>
        </div>
        <div>
          <div className="font-mono-tech text-[11px] uppercase text-[var(--muted)]">
            {lang === "fr" ? "Données de marché" : "Market Data"}
          </div>
          <div className="mt-1 font-editorial text-3xl">725,605 bars</div>
        </div>
        <div>
          <div className="font-mono-tech text-[11px] uppercase text-[var(--muted)]">
            {lang === "fr" ? "Suite de tests" : "Test Suite"}
          </div>
          <div className="mt-1 font-editorial text-3xl">1,090 checks</div>
        </div>
        <div>
          <div className="font-mono-tech text-[11px] uppercase text-[var(--muted)]">Endurance</div>
          <div className="mt-1 font-editorial text-3xl">30m · 0 err</div>
        </div>
      </div>

      {/* Interactive Device Frame */}
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {WORKSPACE_SCREENS.map((ws, idx) => (
            <button
              key={ws.id}
              type="button"
              onClick={() => setActiveWs(idx)}
              className={`rounded-full px-3.5 py-1.5 font-mono-tech text-[11px] transition ${
                activeWs === idx
                  ? "bg-[var(--accent-quant)] text-white"
                  : "bg-[var(--surface-subtle)] text-[var(--muted)] hover:text-[var(--ink)]"
              }`}
            >
              {ws.label}
            </button>
          ))}
        </div>

        <div className="overflow-hidden rounded-2xl bg-[#07080B] shadow-2xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/${WORKSPACE_SCREENS[activeWs].file}`}
            alt={WORKSPACE_SCREENS[activeWs].label}
            className="w-full object-cover"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--rule)] bg-[var(--surface-elev)] px-5 py-4 text-xs">
          <div className="space-y-1">
            <span className="font-mono-tech text-[11px] font-semibold text-[var(--accent-quant)]">
              {WORKSPACE_SCREENS[activeWs].label} · {WORKSPACE_SCREENS[activeWs].badge}
            </span>
            <p className="text-[var(--muted)]">
              {lang === "fr" ? WORKSPACE_SCREENS[activeWs].summaryFr : WORKSPACE_SCREENS[activeWs].summaryEn}
            </p>
          </div>
          <a href="#lab" className="font-mono-tech text-[11px] font-semibold text-[var(--accent-hero)] hover:underline">
            {lang === "fr" ? "Tester le Labo Quant →" : "Open Quant Lab →"}
          </a>
        </div>
      </div>

      {/* Progressive Disclosure for Full Pipeline */}
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => setShowDeepDive((v) => !v)}
          className="font-mono-tech text-xs uppercase tracking-wider text-[var(--accent-quant)] underline-offset-4 hover:underline"
        >
          {showDeepDive
            ? lang === "fr"
              ? "− Masquer le pipeline technique"
              : "− Hide Technical Pipeline"
            : lang === "fr"
              ? "+ Explorer l'architecture & le pipeline (7 étapes)"
              : "+ Inspect Architecture & 7-Stage Pipeline"}
        </button>

        {showDeepDive && (
          <div className="space-y-4 rounded-2xl bg-[var(--surface-subtle)] p-6">
            <div className="flex flex-wrap gap-2">
              {PIPELINE_STEPS.map((st, idx) => (
                <button
                  key={st.step}
                  type="button"
                  onClick={() => setActivePipe(idx)}
                  className={`rounded-full px-3.5 py-1.5 font-mono-tech text-[11px] transition ${
                    activePipe === idx
                      ? "bg-[var(--ink)] text-[var(--bg)]"
                      : "bg-[var(--surface-subtle)] text-[var(--muted)]"
                  }`}
                >
                  {idx + 1}. {st.step}
                </button>
              ))}
            </div>
            <p className="text-sm font-medium">{PIPELINE_STEPS[activePipe].detail}</p>
          </div>
        )}
      </div>
      </div>
    </section>
  );
}
