"use client";

import { useState } from "react";
import { Bot, Send } from "lucide-react";
import { queryAskRonan, type AskRonanResponse } from "@/lib/askRonan";

export default function AskRonanPanel({ lang }: { lang: "fr" | "en" }) {
  const [question, setQuestion] = useState("");
  const [response, setResponse] = useState<AskRonanResponse>(() =>
    queryAskRonan(lang === "fr" ? "Présente Aether Quant AI" : "Summarize Aether Quant AI", lang),
  );

  const presets =
    lang === "fr"
      ? [
          "Quelle est sa disponibilité de stage en 2027 ?",
          "Quels sont les résultats vérifiés d'Aether Quant AI ?",
          "Comment fonctionne la fusion CLIP / SigLIP2 ?",
          "Quelles contributions sur Le Dôme ?",
        ]
      : [
          "When is his internship availability in 2027?",
          "What are Aether Quant AI's verified results?",
          "How does CLIP / SigLIP2 multimodal fusion work?",
          "What were his contributions to Le Dôme?",
        ];

  const submit = (q: string) => {
    setQuestion(q);
    setResponse(queryAskRonan(q, lang));
  };

  return (
    <section id="ask-ronan" className="space-y-4 rounded-3xl border border-[var(--border)] bg-[var(--surface-card)] p-6 sm:p-8">
      <div className="flex items-center gap-2">
        <Bot className="h-5 w-5 text-[var(--accent-hero)]" />
        <h2 className="text-2xl font-bold">
          Ask Ronan — {lang === "fr" ? "Guide documentaire public" : "Public Documentary Guide"}
        </h2>
      </div>
      <p className="text-xs text-[var(--muted)]">
        {lang === "fr"
          ? "Assistant client-side sans clé API ni stockage de conversation, fondé uniquement sur les données publiques vérifiées de ce portfolio."
          : "100% client-side assistant with zero API keys and zero stored conversations, grounded strictly in verified public portfolio records."}
      </p>

      <div className="flex flex-wrap gap-2">
        {presets.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => submit(p)}
            className="rounded-full border border-[var(--border)] px-3 py-1 text-xs hover:bg-[var(--surface-elev)]"
          >
            {p}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(question);
        }}
        className="flex gap-2"
      >
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={lang === "fr" ? "Poser une question sur le parcours..." : "Ask a question about projects or skills..."}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-elev)] px-3 py-2 text-sm outline-none"
        />
        <button
          type="submit"
          className="flex items-center gap-1 rounded-xl bg-[var(--accent-hero)] px-4 py-2 text-sm font-semibold text-white"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>

      <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-elev)] p-4 text-sm">
        <p className="whitespace-pre-line">{response.answer}</p>
        {response.citations.length > 0 && (
          <div className="flex flex-wrap gap-2 border-t border-[var(--border)] pt-2 text-xs">
            <span className="text-[var(--muted)]">{lang === "fr" ? "Sources :" : "Sources:"}</span>
            {response.citations.map((c) => (
              <a key={c.href} href={c.href} className="font-semibold text-[var(--accent-hero)] underline">
                {c.title}
              </a>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
