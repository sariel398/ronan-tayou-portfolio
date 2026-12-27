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
    <section id="case-dome" className="hairline-t pt-20 sm:pt-28">
      <div className="reading-veil space-y-10 rounded-3xl px-5 py-6 sm:px-8 sm:py-8">
      <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="space-y-3 lg:col-span-8">
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[var(--accent-dome)]">
            {lang === "fr"
              ? "04 · Étude de cas · Data Mining collaboratif"
              : "04 · Case Study · Collaborative Data Mining"}
          </span>
          <h2 className="font-editorial text-4xl tracking-tight sm:text-6xl">
            Le Dôme — Ticket Sales &amp; Price Elasticity
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
            {lang === "fr"
              ? "9 commits et 3 Pull Requests fusionnées (#1, #2, #3) sur 92 événements. Prévision temporelle sans fuite à 3 mois réduisant l'erreur moyenne absolue de 40,48 %."
              : "9 commits and 3 merged Pull Requests (#1, #2, #3) across 92 events. Leak-free 3-month temporal forecasting reducing MAE by 40.48%."}
          </p>
        </div>
        <div className="flex gap-6 font-mono-tech text-xs lg:col-span-4 lg:justify-end">
          <div>
            <div className="text-[var(--muted)]">3-Month R²</div>
            <div className="text-lg font-semibold text-[var(--accent-dome)]">{sim.rSquared}</div>
          </div>
          <div>
            <div className="text-[var(--muted)]">MAE Delta</div>
            <div className="text-lg font-semibold text-[var(--accent-vision)]">-{sim.maeReductionPct}%</div>
          </div>
        </div>
      </div>

      <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
        <div className="space-y-4 lg:col-span-6">
          <div className="flex items-center justify-between font-mono-tech text-xs">
            <span>{lang === "fr" ? "Occupation stylisée de la salle" : "Stylized Venue Occupancy"}</span>
            <span className="text-[var(--accent-dome)]">
              {filledSeats}/{seatCount} ({Math.round((filledSeats / seatCount) * 100)}%)
            </span>
          </div>
          <div className="grid grid-cols-10 gap-2 py-2" aria-label="Auditorium seat occupancy visualization">
            {Array.from({ length: seatCount }).map((_, idx) => {
              const occupied = idx < filledSeats;
              return (
                <div
                  key={idx}
                  className={`h-4 rounded-t-md transition-colors ${
                    occupied ? "bg-[var(--accent-dome)]" : "bg-[var(--surface-subtle)]"
                  }`}
                />
              );
            })}
          </div>
          <label className="block pt-2 font-mono-tech text-xs">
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
              className="mt-2 w-full accent-[#F59E0B]"
            />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-6 lg:col-span-6">
          <div className="hairline-t pt-4">
            <div className="font-mono-tech text-[11px] uppercase text-[var(--muted)]">R² (3-Month Temporal)</div>
            <div className="mt-1 font-editorial text-4xl text-[var(--accent-dome)]">{sim.rSquared}</div>
          </div>
          <div className="hairline-t pt-4">
            <div className="font-mono-tech text-[11px] uppercase text-[var(--muted)]">MAE Reduction</div>
            <div className="mt-1 font-editorial text-4xl text-[var(--accent-vision)]">-{sim.maeReductionPct}%</div>
            <div className="font-mono-tech text-[11px] text-[var(--muted)]">
              {sim.modelMae} vs {sim.baselineMae} baseline
            </div>
          </div>
          <div className="hairline-t pt-4">
            <div className="font-mono-tech text-[11px] uppercase text-[var(--muted)]">
              {lang === "fr" ? "Impact fréquentation" : "Attendance Delta"}
            </div>
            <div className="mt-1 font-editorial text-4xl">
              {sim.projectedAttendanceChangePct > 0 ? "+" : ""}
              {sim.projectedAttendanceChangePct}%
            </div>
          </div>
          <div className="hairline-t pt-4">
            <div className="font-mono-tech text-[11px] uppercase text-[var(--muted)]">
              {lang === "fr" ? "Classifieur d'occupation" : "Occupancy Classifier"}
            </div>
            <div className="mt-1 font-editorial text-4xl">F1 = 0.69</div>
            <div className="font-mono-tech text-[11px] text-[var(--muted)]">5-fold stratified CV</div>
          </div>
          <p className="col-span-2 text-[11px] leading-relaxed text-[var(--muted)]">
            {lang === "fr"
              ? "Limite méthodologique : l'élasticité (-0,11 pt/€) reflète une corrélation statistique observée sur 92 événements, non une causalité expérimentale pure."
              : "Methodological limit: elasticity (-0.11 pt/€) reflects observed statistical correlation across 92 events, not pure experimental causality."}
          </p>
        </div>
      </div>
      </div>
    </section>
  );
}
