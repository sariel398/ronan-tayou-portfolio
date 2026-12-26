# Browser-Local AI & Vision Inference Feasibility Study (Static GitHub Pages)

**Date:** 2026-12-26  
**Scope:** Evaluating client-side neural inference (`Transformers.js`, `ONNX Runtime Web`, `WebGPU`, `WebAssembly`) for this `$0.00` static GitHub Pages portfolio.

---

## 1. Model Footprint & Runtime Constraints

| Workload | Candidate Runtime | Approximate Weight Size | Mobile Safari / 8–16 GB RAM Risk | Verdict for Static Portfolio |
| --- | --- | --- | --- | --- |
| **CLIP ViT-L/14** / **SigLIP2 B/16** | ONNX Runtime Web / WebGPU | `350 MB – 1.2 GB` | High cold-start latency & mobile tab memory crash | **Not shipped by default**; represented via deterministic dimension/projection explorers |
| **Apple Depth Pro 2** | CoreML / PyTorch MPS (native) | `>1.5 GB` | No native browser CoreML; WebGPU/WASM infeasible for mobile | **Offline-only**; illustrated via synthetic 3D relief & split comparator |
| **Multilingual Embedding / MiniLM** | Transformers.js (WASM quantized) | `23 – 90 MB` | Moderate (`3–8s` first-visit download) | Optional enhancement; outperformed in latency (`<2 ms`) and determinism by our custom zero-download FR/EN retriever (`askRonan.ts`) |
| **Local LLM (Qwen / Gemma 4)** | WebLLM / MLX (local native) | `2 – 8 GB` | Exceeds mobile browser heap limits | **Native-only** (used inside private Aether Quant AI on Apple Silicon, never in public static site) |

## 2. Architectural Conclusion

1. **Zero-Cost Determinism Wins for Public Portfolio:** Shipping multi-hundred-megabyte ONNX weights on GitHub Pages would degrade Time-to-Interactive on mobile and risk WebAssembly OOM errors.
2. **Honest Separation:** Keep **Esoptron** (`src/lib/askRonan.ts`) and **InteractiveLab** (`src/lib/labMath.ts`) 100% deterministic (`<2 ms` response, `0` external weights, `57+` unit tests), while clearly labeling all synthetic visual demos as pedagogical illustrations rather than live trained model predictions.
