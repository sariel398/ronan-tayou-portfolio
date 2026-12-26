export interface LabAsset {
  symbol: string;
  name: string;
  expectedReturnPct: number;
  volatilityPct: number;
}

export const SYNTHETIC_ASSETS: readonly LabAsset[] = [
  { symbol: "EQ-TECH", name: "Global Tech Index (Synthetic)", expectedReturnPct: 12.5, volatilityPct: 19.0 },
  { symbol: "EQ-EU", name: "Euro Large Cap (Synthetic)", expectedReturnPct: 8.2, volatilityPct: 14.5 },
  { symbol: "BOND-SOV", name: "Sovereign Duration (Synthetic)", expectedReturnPct: 3.8, volatilityPct: 5.5 },
  { symbol: "GOLD-REF", name: "Real Asset Hedge (Synthetic)", expectedReturnPct: 5.4, volatilityPct: 11.0 },
];

const CORR_MATRIX: readonly (readonly number[])[] = [
  [1.0, 0.65, -0.15, 0.1],
  [0.65, 1.0, -0.1, 0.15],
  [-0.15, -0.1, 1.0, 0.25],
  [0.1, 0.15, 0.25, 1.0],
];

export interface FrontierPoint {
  volPct: number;
  retPct: number;
  sharpe: number;
  weights: number[];
}

export function getCorrelationMatrix(): { assets: readonly LabAsset[]; matrix: readonly (readonly number[])[] } {
  return { assets: SYNTHETIC_ASSETS, matrix: CORR_MATRIX };
}

/**
 * Computes an illustrative Markowitz efficient frontier over the 4 synthetic assets
 * by sampling simplex weights and keeping the upper non-dominated return-per-risk envelope.
 */
export function computeEfficientFrontier(
  steps = 12,
  riskFreePct = 3.0,
): { frontier: FrontierPoint[]; tangency: FrontierPoint } {
  const candidates: FrontierPoint[] = [];
  const evalWeights = (w: number[]) => {
    let ret = 0;
    let varSum = 0;
    for (let i = 0; i < 4; i++) {
      ret += w[i] * SYNTHETIC_ASSETS[i].expectedReturnPct;
      for (let j = 0; j < 4; j++) {
        varSum +=
          w[i] *
          w[j] *
          (SYNTHETIC_ASSETS[i].volatilityPct / 100) *
          (SYNTHETIC_ASSETS[j].volatilityPct / 100) *
          CORR_MATRIX[i][j];
      }
    }
    const volPct = Number((Math.sqrt(Math.max(1e-8, varSum)) * 100).toFixed(2));
    const retPct = Number(ret.toFixed(2));
    const sharpe = Number(((retPct - riskFreePct) / Math.max(0.01, volPct)).toFixed(2));
    return { volPct, retPct, sharpe, weights: w.map((x) => Math.round(x * 100)) };
  };

  for (let a = 0; a <= steps; a++) {
    for (let b = 0; b <= steps - a; b++) {
      for (let c = 0; c <= steps - a - b; c++) {
        const d = steps - a - b - c;
        candidates.push(evalWeights([a / steps, b / steps, c / steps, d / steps]));
      }
    }
  }

  candidates.sort((x, y) => x.volPct - y.volPct || y.retPct - x.retPct);
  const frontier: FrontierPoint[] = [];
  let maxRet = -Infinity;
  for (const pt of candidates) {
    if (pt.retPct > maxRet) {
      frontier.push(pt);
      maxRet = pt.retPct;
    }
  }
  const tangency = frontier.reduce((best, cur) => (cur.sharpe > best.sharpe ? cur : best), frontier[0]);
  return { frontier, tangency };
}

export interface PortfolioLabResult {
  expectedReturnPct: number;
  volatilityPct: number;
  sharpeRatio: number;
  var95Pct: number;
  cvar95Pct: number;
  monteCarloEndMedian: number;
  monteCarloEndP10: number;
  monteCarloEndP90: number;
  samplePaths: number[][];
}

function seededRandom(seed: number): () => number {
  let state = seed >>> 0 || 1;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function boxMuller(rand: () => number): number {
  const u1 = Math.max(1e-7, rand());
  const u2 = rand();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

/**
 * Deterministic pedagogical portfolio risk & seeded Monte Carlo calculator.
 * Uses synthetic asset assumptions only; never represents live market guarantees.
 */
export function computePortfolioLab(
  rawWeights: readonly number[],
  riskFreePct = 3.0,
  horizonMonths = 12,
  seed = 42,
): PortfolioLabResult {
  const clean = rawWeights.map((w) => (Number.isFinite(w) && w > 0 ? w : 0));
  const total = clean.reduce((a, b) => a + b, 0);
  const weights = total > 0 ? clean.map((w) => w / total) : clean.map(() => 1 / clean.length);

  let expRet = 0;
  let variance = 0;
  for (let i = 0; i < SYNTHETIC_ASSETS.length; i++) {
    expRet += weights[i] * SYNTHETIC_ASSETS[i].expectedReturnPct;
    for (let j = 0; j < SYNTHETIC_ASSETS.length; j++) {
      const vi = SYNTHETIC_ASSETS[i].volatilityPct / 100;
      const vj = SYNTHETIC_ASSETS[j].volatilityPct / 100;
      variance += weights[i] * weights[j] * vi * vj * CORR_MATRIX[i][j];
    }
  }

  const volPct = Math.sqrt(Math.max(0, variance)) * 100;
  const sharpe = volPct > 1e-6 ? (expRet - riskFreePct) / volPct : 0;

  // Parametric 1-year 95% normal VaR and CVaR (Expected Shortfall)
  const z95 = 1.64485;
  const phiZ95 = 0.103135; // standard normal PDF at z=1.64485
  const var95 = Math.max(0, z95 * volPct - expRet);
  const cvar95 = Math.max(0, (phiZ95 / 0.05) * volPct - expRet);

  const rand = seededRandom(seed);
  const dt = 1 / 12;
  const mu = expRet / 100;
  const sigma = volPct / 100;
  const numPaths = 40;
  const allPaths: number[][] = [];
  const finals: number[] = [];

  for (let p = 0; p < numPaths; p++) {
    const path = [100];
    let val = 100;
    for (let m = 0; m < horizonMonths; m++) {
      const z = boxMuller(rand);
      val = val * Math.exp((mu - 0.5 * sigma * sigma) * dt + sigma * Math.sqrt(dt) * z);
      path.push(Number(val.toFixed(2)));
    }
    allPaths.push(path);
    finals.push(val);
  }

  finals.sort((a, b) => a - b);
  return {
    expectedReturnPct: Number(expRet.toFixed(2)),
    volatilityPct: Number(volPct.toFixed(2)),
    sharpeRatio: Number(sharpe.toFixed(2)),
    var95Pct: Number(var95.toFixed(2)),
    cvar95Pct: Number(cvar95.toFixed(2)),
    monteCarloEndMedian: Number(finals[Math.floor(finals.length * 0.5)].toFixed(1)),
    monteCarloEndP10: Number(finals[Math.floor(finals.length * 0.1)].toFixed(1)),
    monteCarloEndP90: Number(finals[Math.floor(finals.length * 0.9)].toFixed(1)),
    samplePaths: allPaths.slice(0, 8),
  };
}

export interface LeDomeSimulation {
  priceDeltaPct: number;
  projectedAttendanceChangePct: number;
  baselineMae: number;
  modelMae: number;
  maeReductionPct: number;
  rSquared: number;
}

/**
 * Reproduces Le Dôme verified statistical findings:
 * -1.5% attendance per +10% ticket price, R²=0.692, MAE 827 vs 1,390 (-40.48%).
 */
export function computeLeDomeElasticity(priceDeltaPct: number): LeDomeSimulation {
  const clamped = Math.max(-30, Math.min(30, priceDeltaPct));
  const attendanceChange = Number(((clamped / 10) * -1.5).toFixed(2));
  return {
    priceDeltaPct: clamped,
    projectedAttendanceChangePct: attendanceChange,
    baselineMae: 1390,
    modelMae: 827,
    maeReductionPct: 40.48,
    rSquared: 0.692,
  };
}

export interface MultimodalFusionSummary {
  encoder: "CLIP ViT-L/14" | "SigLIP2 B/16";
  rgbDim: number;
  depthDim: number;
  totalDim: number;
  depthWeightPct: number;
}

export function computeMultimodalFusion(
  encoder: "CLIP ViT-L/14" | "SigLIP2 B/16",
  depthEmphasis: number,
): MultimodalFusionSummary {
  const rgbDim = encoder === "CLIP ViT-L/14" ? 1024 : 768;
  const depthDim = 20;
  return {
    encoder,
    rgbDim,
    depthDim,
    totalDim: rgbDim + depthDim,
    depthWeightPct: Math.max(0, Math.min(100, Math.round(depthEmphasis))),
  };
}
