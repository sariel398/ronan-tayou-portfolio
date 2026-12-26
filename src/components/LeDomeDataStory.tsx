"use client";

import { useState } from "react";
import { computeLeDomeElasticity } from "@/lib/labMath";

export default function LeDomeDataStory({ lang }: { lang: "fr" | "en" }) {
  const [priceDelta, setPriceDelta] = useState(10);
  const sim = computeLeDomeElasticity(priceDelta);
  const seatCount = 60;
  const baseFill = 0.74;
  const filledSeats = Math.max(
    6,
    Math.min(seatCount, Math.round(seatCount * (baseFill + sim.projectedAttendanceChangePct / 100))),
  );

  return (
    <section id="case-dome" className="space-y-6 rounded-3xl border border-[var(--border)] bg-[var(--surface-card)] p-6 sm:p-8">
      <div className="space-y-2">
        <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#B45309]">
          Case Study 03 · Collaborative Data Mining (Tier C)
        </span>
        <h2 className="text-3xl font-bold">Le Dôme — Ticket Sales &amp; Price Elasticity</h2>
        <p className="max-w-3xl text-sm text-[var(--muted)]">
          {lang === "fr"
            ? "Contributions vérifiées : 9 commits et 3 Pull Requests fusionnées (#1, #2, #3) sur 92 événements exploitables. Régression temporelle à 3 mois sans fuite : R² = 0,692 et réduction de MAE de 40,48 % (827 vs 1 390 billets baseline)."
            : "Verified contributions: 9 commits and 3 merged Pull Requests (#1, #2, #3) across 92 valid events. Leak-free 3-month temporal regression: R² = 0.692 and 40.48% MAE reduction (827 vs 1,390 baseline tickets)."}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-elev)] p-5 lg:col-span-6">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span>{lang === "fr" ? "Salle stylisée (Occupation illustrée)" : "Stylized Venue (Illustrative Occupancy)"}</span>
            <span className="font-mono text-[#B45309]">
              {filledSeats}/{seatCount} ({Math.round((filledSeats / seatCount) * 100)}%)
            </span>
          </div>
          <div className="grid grid-cols-10 gap-2 pt-2" aria-label="Auditorium seat occupancy visualization">
            {Array.from({ length: seatCount }).map((_, idx) => {
              const occupied = idx < filledSeats;
              return (
                <div
                  key={idx}
                  className={`h-4 rounded-t-md transition-colors ${
                    occupied ? "bg-[#B45309]" : "border border-[var(--border)] bg-transparent"
                  }`}
                />
              );
            })}
          </div>
          <label className="block pt-3 text-xs font-medium">
            {lang === "fr"
              ? `Variation tarifaire simulée (${priceDelta >= 0 ? "+" : ""}${priceDelta}%)`
              : `Simulated Price Delta (${priceDelta >= 0 ? "+" : ""}${priceDelta}%)`}
            <input
              type="range"
              min={-20}
              max={25}
              step={5}
              value={priceDelta}
              onChange={(e) => setPriceDelta(Number(e.target.value))}
              className="mt-1 w-full"
            />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:col-span-6">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-elev)] p-4">
            <div className="text-xs text-[var(--muted)]">R² (3-Month Temporal)</div>
            <div className="mt-1 font-mono text-2xl font-bold text-[#B45309]">{sim.rSquared}</div>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-elev)] p-4">
            <div className="text-xs text-[var(--muted)]">MAE Reduction</div>
            <div className="mt-1 font-mono text-2xl font-bold text-[#0F766E]">-{sim.maeReductionPct}%</div>
            <div className="font-mono text-[11px] text-[var(--muted)]">
              {sim.modelMae} vs {sim.baselineMae} baseline
            </div>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-elev)] p-4">
            <div className="text-xs text-[var(--muted)]">
              {lang === "fr" ? "Impact fréquentation estimé" : "Estimated Attendance Delta"}
            </div>
            <div className="mt-1 font-mono text-2xl font-bold">
              {sim.projectedAttendanceChangePct > 0 ? "+" : ""}
              {sim.projectedAttendanceChangePct}%
            </div>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-elev)] p-4">
            <div className="text-xs text-[var(--muted)]">Occupancy Classifier</div>
            <div className="mt-1 font-mono text-2xl font-bold">F1 = 0.69</div>
            <div className="font-mono text-[11px] text-[var(--muted)]">5-fold stratified CV</div>
          </div>
          <p className="col-span-2 text-[11px] text-[var(--muted)]">
            {lang === "fr"
              ? "Limite méthodologique : l'élasticité (-0,11 pt/€) reflète une corrélation statistique observée sur 92 événements, non une causalité expérimentale pure."
              : "Methodological limit: elasticity (-0.11 pt/€) reflects observed statistical correlation across 92 events, not pure experimental causality."}
          </p>
        </div>
      </div>
    </section>
  );
}
