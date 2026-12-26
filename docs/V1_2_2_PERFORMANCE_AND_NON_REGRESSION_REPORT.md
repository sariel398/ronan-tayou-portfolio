# V1.2.2 Performance & Non-Regression Report

**Date:** 2026-12-26  
**Target:** `https://sariel398.github.io/ronan-tayou-portfolio/` (Static Export `output: "export"`, `$0.00` hosting)

---

## 1. Automated Code & Unit Test Verification

| Check | Result | Scope |
| --- | --- | --- |
| `npx tsc --noEmit` | Pass (0 errors) | Full TypeScript codebase |
| `npm run lint` | Pass (0 errors, 0 warnings) | ESLint 9 native Next.js 16 flat config |
| `npm test` | Pass (8/8 suites, 57+ assertions) | `tests/askRonan50.test.ts` (42 grounded FR/EN/typo + greetings/follow-up + 10 out-of-scope) & `tests/portfolio.test.ts` |
| `npm run build` | Pass | Next.js 16 static export (`trailingSlash: true`) |

---

## 2. 5-Viewport Playwright & GPU Resource Verification

| Viewport | `pageerror` | Console `error` | Broken Images | Horizontal Overflow | LivingBg Canvas | Placeholder Text |
| --- | --- | --- | --- | --- | --- | --- |
| `1920×1080` | `0` | `0` | `0` (`4` imgs) | `false` | Mounted (`>0px`) | `false` |
| `1440×900` | `0` | `0` | `0` (`4` imgs) | `false` | Mounted (`>0px`) | `false` |
| `1280×800` | `0` | `0` | `0` (`4` imgs) | `false` | Mounted (`>0px`) | `false` |
| `768×1024` | `0` | `0` | `0` (`4` imgs) | `false` | Mounted (`>0px`) | `false` |
| `390×844` | `0` | `0` | `0` (`4` imgs) | `false` | Mounted (`>0px`) | `false` |

### Resource Governance (`LivingBackground.tsx`)
- **Single shared WebGL context** (`fixed inset-0 -z-10 pointer-events-none`) — never intercepts clicks or blocks controls.
- **Adaptive density:** `64×44` point grid + `32×22` wireframe mesh on desktop; `36×26` point grid + `20×14` mesh on `<768px` mobile; `dpr <= 1.5`.
- **Automatic suspension:** pauses `requestAnimationFrame` on `document.hidden` (`visibilitychange`), respects `prefers-reduced-motion`, provides a header **Animations On/Off** toggle, and falls back to CSS radial gradients if WebGL is unavailable.
