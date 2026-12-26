import { KNOWLEDGE_BASE, type KnowledgeEntry } from "../data/knowledgeBase.ts";

export interface AskRonanResponse {
  answer: string;
  citations: Array<{ title: string; href: string }>;
  followUps: string[];
  grounded: boolean;
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 2);
}

/**
 * 100% client-side, zero-API-key documentary assistant over verified public portfolio facts.
 * Never fabricates unlisted experience and clearly identifies itself as a documentary guide.
 */
export function queryAskRonan(question: string, lang: "fr" | "en"): AskRonanResponse {
  const tokens = tokenize(question);
  if (tokens.length === 0) {
    return {
      grounded: false,
      answer:
        lang === "fr"
          ? "Posez une question sur le parcours de Ronan Tayou, Aether Quant AI, Vision Multimodale, Le Dôme ou ses disponibilités (stage avril 2027)."
          : "Ask a question about Ronan Tayou's background, Aether Quant AI, Multimodal Vision, Le Dôme, or April 2027 internship availability.",
      citations: [],
      followUps:
        lang === "fr"
          ? ["Quels sont les résultats d'Aether Quant AI ?", "Quelle est sa disponibilité de stage ?"]
          : ["What are Aether Quant AI's verified results?", "When is his internship availability?"],
    };
  }

  const scored: Array<{ entry: KnowledgeEntry; score: number }> = [];
  for (const entry of KNOWLEDGE_BASE) {
    const haystack = tokenize(
      `${entry.titleFr} ${entry.titleEn} ${entry.tags.join(" ")} ${entry.answerFr} ${entry.answerEn}`,
    );
    const haySet = new Set(haystack);
    let score = 0;
    for (const tok of tokens) {
      if (haySet.has(tok)) score += 1;
      if (entry.tags.some((tag) => tag.includes(tok))) score += 2;
    }
    if (score > 0) scored.push({ entry, score });
  }

  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, 2).map((s) => s.entry);

  if (top.length === 0) {
    return {
      grounded: false,
      answer:
        lang === "fr"
          ? "Cette information ne figure pas dans les documents publics vérifiés de ce portfolio. Je préfère ne pas extrapoler. Vous pouvez consulter les études de cas ou contacter Ronan directement via LinkedIn."
          : "This information is not present in the verified public records of this portfolio. I will not fabricate unlisted details. Please explore the case studies or reach out via LinkedIn.",
      citations: [{ title: lang === "fr" ? "Contact & Liens" : "Contact & Links", href: "#contact" }],
      followUps:
        lang === "fr"
          ? ["Présente Aether Quant AI", "Quelles sont les compétences principales ?"]
          : ["Summarize Aether Quant AI", "What is the core technical stack?"],
    };
  }

  return {
    grounded: true,
    answer: top.map((e) => (lang === "fr" ? e.answerFr : e.answerEn)).join("\n\n"),
    citations: top.map((e) => ({
      title: lang === "fr" ? e.titleFr : e.titleEn,
      href: e.sectionHref,
    })),
    followUps:
      lang === "fr"
        ? ["Quels résultats pour Le Dôme ?", "Comment fonctionne le laboratoire de risque ?"]
        : ["What were Le Dôme's statistical results?", "How does the risk lab work?"],
  };
}
