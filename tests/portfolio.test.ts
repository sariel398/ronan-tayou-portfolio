import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  computeLeDomeElasticity,
  computeMultimodalFusion,
  computePortfolioLab,
} from "../src/lib/labMath.ts";
import { queryAskRonan } from "../src/lib/askRonan.ts";

describe("labMath", () => {
  it("computes deterministic portfolio risk and Monte Carlo bounds", () => {
    const res = computePortfolioLab([40, 30, 20, 10], 3.0, 12, 42);
    assert.ok(res.expectedReturnPct > 0);
    assert.ok(res.volatilityPct > 0);
    assert.ok(res.monteCarloEndP10 <= res.monteCarloEndMedian);
    assert.ok(res.monteCarloEndMedian <= res.monteCarloEndP90);
    assert.equal(res.samplePaths.length, 8);
  });

  it("reproduces Le Dôme verified elasticity and MAE reduction", () => {
    const sim = computeLeDomeElasticity(10);
    assert.equal(sim.projectedAttendanceChangePct, -1.5);
    assert.equal(sim.rSquared, 0.692);
    assert.equal(sim.maeReductionPct, 40.48);
  });

  it("computes exact CLIP and SigLIP2 multimodal dimensions", () => {
    const clip = computeMultimodalFusion("CLIP ViT-L/14", 35);
    assert.equal(clip.totalDim, 1044);
    const sig = computeMultimodalFusion("SigLIP2 B/16", 50);
    assert.equal(sig.totalDim, 788);
  });
});

describe("askRonan", () => {
  it("answers verified Aether and April 2027 questions with citations", () => {
    const fr = queryAskRonan("Parle-moi d'Aether Quant AI et FastAPI", "fr");
    assert.equal(fr.grounded, true);
    assert.ok(fr.answer.includes("124 059"));
    assert.ok(fr.citations.length >= 1);

    const en = queryAskRonan("When is his internship availability in 2027?", "en");
    assert.equal(en.grounded, true);
    assert.ok(en.answer.includes("April 5, 2027"));
  });

  it("refuses to fabricate unlisted facts", () => {
    const unknown = queryAskRonan("xyzzy_nonexistent_secret_company_999", "en");
    assert.equal(unknown.grounded, false);
    assert.ok(unknown.answer.includes("not present"));
  });
});
