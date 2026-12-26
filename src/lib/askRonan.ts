import { KNOWLEDGE_BASE, type KnowledgeEntry } from "../data/knowledgeBase.ts";

export interface AskRonanResponse {
  answer: string;
  citations: Array<{ title: string; href: string }>;
  followUps: string[];
  grounded: boolean;
  matchedEntryId?: string;
  confidence: number;
  detectedLang: "fr" | "en";
}

export interface AskRonanContext {
  lastEntryId?: string;
}

const STOP_WORDS = new Set([
  "le", "la", "les", "un", "une", "des", "du", "de", "d", "et", "ou", "en", "dans", "sur", "pour", "par",
  "avec", "sans", "est", "sont", "etait", "etre", "avoir", "il", "elle", "ils", "elles", "on", "nous", "vous",
  "qui", "que", "quoi", "quel", "quelle", "quels", "quelles", "comment", "pourquoi", "quand", "ou", "ce", "cet",
  "cette", "ces", "mon", "ton", "son", "sa", "ses", "mes", "tes", "nos", "vos", "se", "ne", "pas", "plus", "moins",
  "tres", "bien", "fait", "faire", "peut", "peux", "veux", "parle", "moi", "presente", "dis", "savoir",
  "the", "a", "an", "and", "or", "in", "on", "at", "to", "for", "of", "by", "with", "from", "is", "are", "was",
  "were", "be", "been", "have", "has", "do", "does", "did", "can", "could", "what", "which", "who", "how", "when",
  "where", "why", "this", "that", "these", "those", "his", "her", "its", "my", "your", "our", "their", "about",
  "tell", "me", "summarize", "explain", "show", "give", "more", "details", "info",
]);

const SYNONYMS: Record<string, string[]> = {
  stage: ["internship", "avril", "april", "2027", "disponibilite"],
  internship: ["stage", "april", "avril", "2027", "availability"],
  ecole: ["ece", "paris", "formation", "bachelor"],
  school: ["ece", "paris", "education", "bachelor"],
  etudes: ["ece", "formation", "bachelor", "parcours"],
  studies: ["ece", "education", "bachelor"],
  bourse: ["aether", "quant", "finance"],
  trading: ["aether", "quant", "finance"],
  finance: ["aether", "quant", "decimal"],
  billets: ["dome", "billetterie", "tickets"],
  spectacle: ["dome", "billetterie"],
  visage: ["vision", "facial", "clip", "siglip2", "depth"],
  emotion: ["vision", "facial", "fer2013"],
  profondeur: ["depth", "vision", "3d"],
  joindre: ["contact", "linkedin", "github"],
  mail: ["contact", "linkedin"],
  reseaux: ["contact", "linkedin", "github"],
  technos: ["skills", "stack", "competences", "technologies"],
  tech: ["skills", "stack", "technologies"],
  equipe: ["collaborative", "dome"],
  team: ["collaborative", "dome"],
  groupe: ["collaborative", "dome"],
  risk: ["var", "cvar", "sharpe", "lab", "monte"],
  risque: ["var", "cvar", "sharpe", "labo", "monte"],
  monte: ["carlo", "lab", "simulation"],
  cv: ["profile", "availability", "skills", "ece"],
  resume: ["profile", "availability", "skills", "ece"],
};

const GREETINGS = new Set(["bonjour", "salut", "coucou", "hello", "hi", "hey", "bonsoir"]);
const THANKS = new Set(["merci", "thanks", "thank", "top", "super", "parfait"]);
const FOLLOW_UP_MARKERS = new Set(["technos", "technologies", "stack", "resultats", "results", "metrics", "metriques", "lien", "liens", "link", "links", "architecture", "details", "encore"]);

const EN_MARKERS = new Set(["what", "when", "where", "how", "who", "his", "her", "internship", "skills", "projects", "results", "contact", "link", "links", "summarize", "explain", "tell"]);
const FR_MARKERS = new Set(["quel", "quelle", "quels", "quelles", "quand", "comment", "pourquoi", "stage", "competences", "projets", "resultats", "parcours", "disponibilite", "presente", "bonjour", "merci"]);

function normalizeText(text: string): string[] {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .split(/[^a-z0-9.]+/)
    .map((t) => t.replace(/^\.+|\.+$/g, ""))
    .filter((t) => t.length >= 2);
}

function detectLanguage(rawTokens: string[], fallback: "fr" | "en"): "fr" | "en" {
  let enScore = 0;
  let frScore = 0;
  for (const t of rawTokens) {
    if (EN_MARKERS.has(t)) enScore += 1;
    if (FR_MARKERS.has(t)) frScore += 1;
  }
  if (enScore > frScore) return "en";
  if (frScore > enScore) return "fr";
  return fallback;
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > 2) return 3;
  const dp: number[] = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j];
      dp[j] = a[i - 1] === b[j - 1] ? prev : 1 + Math.min(prev, dp[j], dp[j - 1]);
      prev = tmp;
    }
  }
  return dp[b.length];
}

function fuzzyMatch(token: string, target: string): boolean {
  if (token === target) return true;
  if (token.length >= 4 && target.startsWith(token)) return true;
  const maxDist = token.length >= 7 ? 2 : token.length >= 4 ? 1 : 0;
  if (maxDist === 0) return false;
  return levenshtein(token, target) <= maxDist;
}

/**
 * 100% client-side, zero-API-key documentary assistant over verified public portfolio facts.
 * Never fabricates unlisted experience and clearly identifies itself as a documentary guide.
 */
export function queryAskRonan(
  question: string,
  lang: "fr" | "en",
  context?: AskRonanContext,
): AskRonanResponse {
  const rawTokens = normalizeText(question);
  const detectedLang = detectLanguage(rawTokens, lang);

  if (rawTokens.length === 0) {
    return {
      grounded: false,
      confidence: 0,
      detectedLang,
      answer:
        detectedLang === "fr"
          ? "Posez une question sur le parcours de Ronan Tayou, Aether Quant AI, la Vision Multimodale, Le Dôme ou sa disponibilité (stage avril 2027)."
          : "Ask a question about Ronan Tayou's background, Aether Quant AI, Multimodal Vision, Le Dôme, or April 2027 internship availability.",
      citations: [],
      followUps:
        detectedLang === "fr"
          ? ["Quels sont les résultats d'Aether Quant AI ?", "Quelle est sa disponibilité de stage ?"]
          : ["What are Aether Quant AI's verified results?", "When is his internship availability?"],
    };
  }

  const contentTokens = rawTokens.filter((t) => !STOP_WORDS.has(t));

  // Greetings & thanks intent
  if (contentTokens.length > 0 && contentTokens.every((t) => GREETINGS.has(t))) {
    return {
      grounded: true,
      confidence: 1,
      detectedLang,
      answer:
        detectedLang === "fr"
          ? "Bonjour ! Je suis le guide documentaire public de ce portfolio. Vous pouvez m'interroger sur Aether Quant AI, la Vision Multimodale, Le Dôme, les compétences techniques ou le stage d'avril 2027."
          : "Hello! I am the public documentary guide for this portfolio. Ask me about Aether Quant AI, Multimodal Vision, Le Dôme, core technical skills, or April 2027 internship availability.",
      citations: [],
      followUps:
        detectedLang === "fr"
          ? ["Quelle est sa disponibilité de stage en 2027 ?", "Quels sont les résultats d'Aether Quant AI ?"]
          : ["When is his internship availability in 2027?", "What are Aether Quant AI's verified results?"],
    };
  }

  if (contentTokens.length > 0 && contentTokens.every((t) => THANKS.has(t))) {
    return {
      grounded: true,
      confidence: 1,
      detectedLang,
      answer:
        detectedLang === "fr"
          ? "Avec plaisir ! N'hésitez pas si vous souhaitez explorer un projet en détail ou accéder aux liens GitHub et LinkedIn."
          : "You're welcome! Feel free to ask about any project in detail or request GitHub and LinkedIn links.",
      citations: [{ title: detectedLang === "fr" ? "Contact & Liens" : "Contact & Links", href: "#contact" }],
      followUps:
        detectedLang === "fr"
          ? ["Quels sont les liens publics ?", "Quels résultats pour Le Dôme ?"]
          : ["Where are the public links?", "What were Le Dôme's statistical results?"],
    };
  }

  // Expand synonyms
  const expandedTokens = new Set<string>(contentTokens);
  for (const tok of contentTokens) {
    const syns = SYNONYMS[tok];
    if (syns) syns.forEach((s) => expandedTokens.add(s));
  }

  const isFollowUp =
    Boolean(context?.lastEntryId) &&
    contentTokens.length <= 3 &&
    contentTokens.some((t) => FOLLOW_UP_MARKERS.has(t));

  const scored: Array<{ entry: KnowledgeEntry; score: number }> = [];
  for (const entry of KNOWLEDGE_BASE) {
    const bodyTokens = normalizeText(
      `${entry.titleFr} ${entry.titleEn} ${entry.answerFr} ${entry.answerEn}`,
    ).filter((t) => !STOP_WORDS.has(t));
    const bodySet = new Set(bodyTokens);

    let score = 0;
    for (const tok of expandedTokens) {
      const isOriginal = contentTokens.includes(tok);
      const weight = isOriginal ? 1 : 0.65;

      // Exact tag match (highest signal)
      if (entry.tags.includes(tok)) {
        score += 4.5 * weight;
        continue;
      }
      // Fuzzy tag match (typo tolerance)
      if (entry.tags.some((tag) => fuzzyMatch(tok, tag))) {
        score += 3.2 * weight;
        continue;
      }
      // Exact body token match
      if (bodySet.has(tok)) {
        score += 1.5 * weight;
        continue;
      }
      // Fuzzy body token match
      if (tok.length >= 5 && bodyTokens.some((bt) => fuzzyMatch(tok, bt))) {
        score += 1.0 * weight;
      }
    }

    if (isFollowUp && context?.lastEntryId) {
      if (entry.id === context.lastEntryId) score += 3.0;
      if (context.lastEntryId === "aether-overview" && entry.id === "aether-architecture") score += 3.5;
    }

    if (score > 0) scored.push({ entry, score });
  }

  scored.sort((a, b) => b.score - a.score);
  const top = scored[0];

  if (!top || top.score < 4.5) {
    return {
      grounded: false,
      confidence: 0,
      detectedLang,
      answer:
        detectedLang === "fr"
          ? "Cette information ne figure pas dans les documents publics vérifiés de ce portfolio. Je préfère ne pas extrapoler. Vous pouvez explorer les études de cas ou contacter Ronan directement via LinkedIn."
          : "This information is not present in the verified public records of this portfolio. I will not fabricate unlisted details. Please explore the case studies or reach out directly via LinkedIn.",
      citations: [{ title: detectedLang === "fr" ? "Contact & Liens" : "Contact & Links", href: "#contact" }],
      followUps:
        detectedLang === "fr"
          ? ["Présente Aether Quant AI", "Quelle est sa disponibilité de stage ?"]
          : ["Summarize Aether Quant AI", "When is his internship availability?"],
    };
  }

  // Only include a second entry if it is genuinely close in relevance (>= 72% of top score)
  const selected = [top.entry];
  if (scored[1] && scored[1].score >= top.score * 0.72 && scored[1].score >= 4.0) {
    selected.push(scored[1].entry);
  }

  const confidence = Math.min(1, Number((top.score / 12).toFixed(2)));
  return {
    grounded: true,
    matchedEntryId: top.entry.id,
    confidence,
    detectedLang,
    answer: selected.map((e) => (detectedLang === "fr" ? e.answerFr : e.answerEn)).join("\n\n"),
    citations: selected.map((e) => ({
      title: detectedLang === "fr" ? e.titleFr : e.titleEn,
      href: e.sectionHref,
    })),
    followUps: detectedLang === "fr" ? top.entry.followUpsFr : top.entry.followUpsEn,
  };
}
