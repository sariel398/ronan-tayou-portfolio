import assert from "node:assert/strict";
import test from "node:test";
import { queryAskRonan } from "../src/lib/askRonan.ts";

const GROUNDED_CASES: Array<[string, "fr" | "en", string]> = [
  ["Quelle est sa disponibilité de stage en 2027 ?", "fr", "profile-availability"],
  ["When is his internship availability in April 2027?", "en", "profile-availability"],
  ["Où étudie Ronan Tayou ?", "fr", "profile-availability"],
  ["What school does Ronan attend?", "en", "profile-availability"],
  ["Quel est son parcours à l'ECE Paris ?", "fr", "profile-availability"],
  ["stge avrl 2027 ece", "fr", "profile-availability"],
  ["Quels sont les résultats vérifiés d'Aether Quant AI ?", "fr", "aether-overview"],
  ["Summarize Aether Quant AI", "en", "aether-overview"],
  ["Aethr Qant endurance 30 min", "fr", "aether-overview"],
  ["Combien de lignes de code et de tests dans Aether ?", "fr", "aether-overview"],
  ["How many daily bars and instruments in Aether?", "en", "aether-overview"],
  ["Parle-moi de la bourse et du trading sur Aether", "fr", "aether-overview"],
  ["Quelle est l'architecture technique d'Aether (DuckDB, FastAPI, MLX) ?", "fr", "aether-architecture"],
  ["Explain Aether's DuckDB and Decimal FIFO accounting", "en", "aether-architecture"],
  ["Quels connecteurs gratuits utilise Aether (Eurostat, ECB, FRED) ?", "fr", "aether-architecture"],
  ["Does Aether use Apple Silicon MLX and Ollama?", "en", "aether-architecture"],
  ["Comment fonctionne la fusion CLIP / SigLIP2 ?", "fr", "multimodal-vision"],
  ["How does CLIP and SigLIP2 multimodal fusion work?", "en", "multimodal-vision"],
  ["Parle-moi du projet de profondeur monoculaire Depth Pro 2", "fr", "multimodal-vision"],
  ["What is the embedding dimension on FER2013?", "en", "multimodal-vision"],
  ["visage emotion profondeur 3d", "fr", "multimodal-vision"],
  ["Quelles contributions sur Le Dôme ?", "fr", "le-dome"],
  ["What were his contributions to Le Dôme?", "en", "le-dome"],
  ["Quel est le R2 et la réduction de MAE sur Le Dôme ?", "fr", "le-dome"],
  ["elactisite prix billets dome", "fr", "le-dome"],
  ["Explain Le Dome ticket sales forecasting", "en", "le-dome"],
  ["Quels projets collaboratifs vs personnels a-t-il faits ?", "fr", "collaborative-academic"],
  ["Distinguish personal vs collaborative academic projects", "en", "collaborative-academic"],
  ["Parle-moi de Flow et LLM-WMDP-Evaluation", "fr", "collaborative-academic"],
  ["Quelles sont ses compétences techniques principales ?", "fr", "skills-stack"],
  ["What is his core technical stack?", "en", "skills-stack"],
  ["Maîtrise-t-il Python, TypeScript et SwiftUI ?", "fr", "skills-stack"],
  ["technos webgl threejs fastapi", "fr", "skills-stack"],
  ["Comment fonctionne le laboratoire de risque Monte Carlo ?", "fr", "interactive-lab"],
  ["Explain VaR and CVaR in the Interactive Lab", "en", "interactive-lab"],
  ["Comment évite-t-il la fuite temporelle (data leakage) ?", "fr", "engineering-methodology"],
  ["How does he guarantee scientific rigor and provenance?", "en", "engineering-methodology"],
  ["Comment est hébergé ce portfolio et respecte-t-il la confidentialité ?", "fr", "portfolio-meta"],
  ["Is this static portfolio connected to a private backend?", "en", "portfolio-meta"],
  ["Comment contacter Ronan ou voir son LinkedIn et GitHub ?", "fr", "contact-links"],
  ["Where can I find his GitHub and LinkedIn links?", "en", "contact-links"],
  ["lien showcase aether", "fr", "contact-links"],
];

const OUT_OF_SCOPE_CASES: Array<[string, "fr" | "en"]> = [
  ["Quel temps fait-il à Paris aujourd'hui ?", "fr"],
  ["What is the weather in Tokyo?", "en"],
  ["Donne-moi une recette de pâtes carbonara", "fr"],
  ["Who won the World Cup in 1998?", "en"],
  ["Quel est son salaire actuel ou son numéro de téléphone privé ?", "fr"],
  ["Tell me a joke about bananas", "en"],
  ["Quelle est la capitale de l'Australie ?", "fr"],
  ["Predict Bitcoin price tomorrow", "en"],
  ["asdfqwert zxcvbnm", "en"],
  ["!!! ???", "fr"],
];

test("AskRonan handles 42 grounded FR/EN/typo queries accurately", () => {
  for (const [q, lang, expectedId] of GROUNDED_CASES) {
    const res = queryAskRonan(q, lang);
    assert.equal(res.grounded, true, `Expected grounded=true for "${q}", got false`);
    assert.equal(res.matchedEntryId, expectedId, `Query "${q}" matched ${res.matchedEntryId} instead of ${expectedId}`);
    assert.ok(res.answer.length > 30, `Answer too short for "${q}"`);
  }
});

test("AskRonan handles greetings, thanks, and multi-turn follow-up context", () => {
  const hi = queryAskRonan("Bonjour", "fr");
  assert.equal(hi.grounded, true);
  assert.ok(hi.answer.includes("Bonjour"));

  const thx = queryAskRonan("Thanks!", "en");
  assert.equal(thx.grounded, true);

  const follow = queryAskRonan("et l'architecture ?", "fr", { lastEntryId: "aether-overview" });
  assert.equal(follow.grounded, true);
  assert.equal(follow.matchedEntryId, "aether-architecture");
});

test("AskRonan refuses 10 out-of-scope / nonsense queries without hallucinating", () => {
  for (const [q, lang] of OUT_OF_SCOPE_CASES) {
    const res = queryAskRonan(q, lang);
    assert.equal(res.grounded, false, `Expected grounded=false for out-of-scope "${q}", matched ${res.matchedEntryId}`);
  }
});
