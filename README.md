<div align="center">
  <br />

  <p align="center">
  <img src="./public/preview.png" width="900" alt="Formation preview" />
  </p>

  <h1>📐 Formation</h1>

  <p>
    A multi-step onboarding wizard, built as a portfolio-grade demo of the part<br/>
    of UX that's easy to get wrong: validation, progress, and resumability.<br/>
    No backend. No auth. Everything runs client-side.
  </p>

  <br />

  <div>
    <img src="https://img.shields.io/badge/-Next.js-black?style=for-the-badge&logoColor=white&logo=next.js&color=000000" alt="next.js" />
    <img src="https://img.shields.io/badge/-React-black?style=for-the-badge&logoColor=white&logo=react&color=61DAFB" alt="react" />
    <img src="https://img.shields.io/badge/-TypeScript-black?style=for-the-badge&logoColor=white&logo=typescript&color=3178C6" alt="typescript" />
    <img src="https://img.shields.io/badge/-Tailwind_CSS_v4-black?style=for-the-badge&logoColor=white&logo=tailwindcss&color=06B6D4" alt="tailwindcss" />
    <img src="https://img.shields.io/badge/-React_Hook_Form-black?style=for-the-badge&logoColor=white&logo=reacthookform&color=EC5990" alt="react hook form" />
    <img src="https://img.shields.io/badge/-Zod_3-black?style=for-the-badge&logoColor=white&color=3E67B1" alt="zod" />
    <img src="https://img.shields.io/badge/-Framer_Motion-black?style=for-the-badge&logoColor=white&logo=framer&color=0055FF" alt="framer motion" />
    <img src="https://img.shields.io/badge/-GSAP-black?style=for-the-badge&logoColor=white&logo=greensock&color=88CE02" alt="gsap" />
    <img src="https://img.shields.io/badge/-Vitest-black?style=for-the-badge&logoColor=white&logo=vitest&color=6E9F18" alt="vitest" />
    <img src="https://img.shields.io/github/actions/workflow/status/&lt;your-username&gt;/formation/ci.yml?style=for-the-badge&label=CI&logo=githubactions&logoColor=white" alt="ci status" />
  </div>
</div>

## 📋 Table of Contents

1. 🤖 [Introduction](#introduction)
2. ⚙️ [Tech Stack](#tech-stack)
3. 🔋 [Features](#features)
4. 🤸 [Quick Start](#quick-start)
5. 🗂️ [Project Structure](#project-structure)
6. 🕸️ [Snippets](#snippets)
7. ♿ [Accessibility](#accessibility)
8. 🧠 [Architecture Notes](#architecture-notes)
9. 🧪 [Testing](#testing)
10. ▲ [Deployment](#deployment)
11. 📌 [Known Limitations](#known-limitations)

## <a name="introduction">🤖 Introduction</a>

Formation is a five-step onboarding wizard — account, profile, preferences, plan, review — built to demonstrate the parts of a "simple form" that are actually the hard part: per-step schema validation, resumable progress, keyboard and screen-reader support, and graceful failure, not just the happy path filled in with placeholder copy.

There's no backend anywhere in the stack. "Create account" doesn't create anything server-side — the project is a frontend-first demo of checkout-grade form UX, and says so plainly rather than pretending otherwise.

## <a name="tech-stack">⚙️ Tech Stack</a>

- **Next.js** (App Router) + **TypeScript**
- **React**
- **Tailwind CSS v4** — theme tokens live in `app/globals.css` via `@theme`, not a JS config file
- **react-hook-form + zod** — per-step, schema-driven validation
- **Framer Motion** — step transitions and micro-interactions
- **GSAP** — the once-a-day loading sequence
- **next-themes** — light/dark mode
- **lucide-react** — icons
- **Vitest + React Testing Library** — unit and component tests
- Hand-rolled shadcn-style primitives (`components/ui/*`) — no CLI/network dependency, just `cva` + `tailwind-merge`

## <a name="features">🔋 Features</a>

👉 **Five-step wizard** with per-step, schema-driven validation via `react-hook-form` + `zod` — nothing advances until the current step actually passes its schema.

👉 **Draft persistence** — progress saves to `localStorage` as you go and is offered back on your next visit via a resume/discard banner. Never silently auto-filled, and passwords are never written to storage — resuming always requires re-entering them.

👉 **Crash recovery** — a top-level error boundary catches render errors without losing saved progress, since that lives in `localStorage` independent of the React tree.

👉 **Full keyboard and screen-reader support** — not just default HTML semantics. See [Accessibility](#accessibility).

👉 **Light & dark mode** via `next-themes`, built on a "blueprint / schematic" visual system — faint graph-paper backdrop, a mono utility face for step counters, a step rail styled like a technical drawing.

👉 **Once-a-day loading sequence** — a GSAP wordmark animation gated on a `localStorage` timestamp, not shown on every visit.

👉 **Zero setup** — no API keys, no `.env` file, no database to provision. Clone it and run it.

## <a name="quick-start">🤸 Quick Start</a>

**Prerequisites:** [Node.js](https://nodejs.org/en) and npm.

```bash
git clone <your-repo-url>
cd formation
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). No environment variables, no API keys, nothing to provision.

```bash
npm test           # run the test suite once
npm run test:watch  # watch mode
npm run lint        # eslint
npm run build       # production build
```

## <a name="project-structure">🗂️ Project Structure</a>

```
app/                       layout, page, theme provider, global styles
components/wizard/          step rail + the five step forms + orchestrator
components/ui/              button, input, checkbox, switch, radio-card,
                             error-boundary, etc.
components/loading-screen.tsx
lib/schema.ts                zod schemas per step + combined form type
lib/utils.ts                  cn() helper
lib/wizard-storage.ts          draft persistence (save / load / clear)
tests/                       schema, utils, and persistence unit tests
tests/components/             component and integration tests
.github/workflows/ci.yml     lint + test + build on push/PR
```

## <a name="snippets">🕸️ Snippets</a>

<details>
<summary><code>lib/wizard-storage.ts</code> — draft persistence that statically excludes passwords</summary>

Writing a password to `localStorage` in plaintext is a real security smell even in a demo with no backend, so the persisted type excludes it — not as a runtime filter, but as a type that makes it a compile error to try:

```typescript
export type WizardDraft = {
  version: number;
  step: number;
  furthestReached: number;
  // Deliberately Partial<FormationValues> minus password fields — those
  // are never written to localStorage at all.
  values: Partial<Omit<FormationValues, "password" | "confirmPassword">>;
  savedAt: string;
};

export function saveDraft(
  draft: Pick<WizardDraft, "step" | "furthestReached" | "values">,
  onError?: (err: unknown) => void
) {
  if (pendingTimer) clearTimeout(pendingTimer);
  pendingTimer = setTimeout(() => {
    try {
      const full: WizardDraft = { ...draft, version: STORAGE_VERSION, savedAt: new Date().toISOString() };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(full));
    } catch (err) {
      onError?.(err);
    }
  }, DEBOUNCE_MS);
}
```

</details>

<details>
<summary><code>components/wizard/steps/step-plan.tsx</code> — a real ARIA radiogroup, not just styled buttons</summary>

The Plan step implements the full WAI-ARIA Authoring Practices radiogroup pattern: roving `tabindex` (only the selected card, or the first if none is selected, sits in the tab order) plus arrow-key navigation between the rest.

```typescript
function handleKeyDown(e: React.KeyboardEvent<HTMLButtonElement>, index: number) {
  if (!ARROW_KEYS.has(e.key)) return;
  e.preventDefault();
  const dir = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
  const nextIndex = (index + dir + PLANS.length) % PLANS.length;
  const next = PLANS[nextIndex];
  setValue("plan", next.value, { shouldValidate: true });
  cardRefs.current[nextIndex]?.focus();
}
```

</details>

<details>
<summary><code>app/globals.css</code> — theme tokens as CSS variables, not duplicated classes</summary>

Every component references the same tokens (`text-ink`, `bg-signal`, `border-line-strong`) in both themes. Instead of `dark:` variants scattered across every file, the tokens resolve differently based on one class on `<html>`:

```css
:root {
  --ink: #14171c;
  --signal: #3a5bf0;
}

.dark {
  --ink: #eef0f2;
  --signal: #5b7bff;
}

@theme inline {
  --color-ink: var(--ink);
  --color-signal: var(--signal);
}
```

</details>

## <a name="accessibility">♿ Accessibility</a>

- **Focus management.** Changing steps moves keyboard focus to the new step's heading, so screen reader users get an announcement of where they landed instead of focus sitting on a now-stale button.
- **Live region announcements.** A visually-hidden `aria-live="polite"` region announces "Step X of Y: \<label\>" on every transition, independent of Framer Motion's DOM churn.
- **Field-level error association.** Every input wires `aria-invalid` and `aria-describedby` to its error message.
- **Full ARIA radiogroup keyboard support** on the Plan step — roving `tabindex` plus arrow-key navigation, per the WAI-ARIA Authoring Practices pattern. The Role and Team-size pickers use correct `role="radio"`/`role="radiogroup"` semantics but stop short of the same roving-tabindex treatment — a scoping call, documented in [Known Limitations](#known-limitations), not an oversight.
- **Reduced motion** respected globally via `prefers-reduced-motion` in `globals.css`.
- **Decorative elements hidden from assistive tech** — e.g. the mobile step progress bar is `aria-hidden`, since the text line beside it says the same thing.

## <a name="architecture-notes">🧠 Architecture Notes</a>

**Why localStorage and not a real backend?** This is a front-end demo — the point is the wizard mechanics, not a persistence layer. `localStorage` gets the meaningful UX (resuming a half-finished signup) without a server, and that scope is disclosed rather than passed off as something it isn't.

**Why doesn't the persisted draft include the password?** Anything else with script access to the page — a browser extension, a future XSS bug — can read `localStorage`. The `WizardDraft["values"]` type statically excludes `password`/`confirmPassword`, so the wizard can't accidentally persist them without a type error. Resuming a draft always requires retyping the password.

**Why a banner instead of silently restoring the draft?** A form that quietly refills itself without being asked is disorienting, and on a shared machine it's a mild privacy leak — the next person to open the tab would see a half-finished signup. Surfacing "found a draft — resume or discard?" keeps the person in control.

**Why a class component for the error boundary in an otherwise all-function-component codebase?** `getDerivedStateFromError` / `componentDidCatch` have no Hook equivalent in React — it's the one place a class component is required, not a style choice.

**Why is the lint script `eslint .` instead of `next lint`?** Because `next lint` has a confirmed CLI bug in current Next.js versions ([vercel/next.js#64402](https://github.com/vercel/next.js/issues/64402)) where it mis-parses the npm script's own name as a positional directory argument — it tries to lint a literal `./lint` folder that doesn't exist and fails with "Invalid project directory provided." Calling `eslint .` directly sidesteps Next's CLI wrapper entirely; since `eslint.config.mjs` already imports `eslint-config-next`'s flat presets directly, nothing else needed to change.

**Why is `zod` pinned to `^3.x` while everything else tracks `latest`?** zod 4 changed some error-customization APIs, and these schemas use the v3-style `errorMap`. Bump deliberately.

## <a name="testing">🧪 Testing</a>

```bash
npm test
```

Coverage focuses on the parts most likely to silently break: validation rules and cross-field refinements (`tests/schema.test.ts`), the draft persistence layer including debounce, corruption handling, versioning, and quota-exceeded failures (`tests/wizard-storage.test.ts`), and integration behavior around resuming/discarding a draft and starting over (`tests/components/wizard.test.tsx`). It isn't exhaustive of every component — see [Known Limitations](#known-limitations).

CI (`.github/workflows/ci.yml`) runs lint, test, and build on every push and PR to `main`.

## <a name="deployment">▲ Deployment</a>

Deployed via [Vercel](https://vercel.com):

1. Push this repo to GitHub.
2. In Vercel, "Add New Project" → import the repo. It auto-detects Next.js — no custom build settings or environment variables needed.
3. Deploy. Every push to `main` redeploys automatically; PRs get preview deployments.

## <a name="known-limitations">📌 Known Limitations</a>

Disclosed on purpose rather than discovered by a reviewer:

- **No backend.** "Create account" doesn't create anything — no server, no persistence beyond the local draft, no real auth.
- **No `package-lock.json` committed yet.** Dependencies are pinned to `"latest"` (except `zod`), so CI uses `npm install` rather than `npm ci` — installs aren't fully reproducible build-to-build yet. Committing a lock file and switching CI to `npm ci` is the natural next step.
- **Draft persistence is per-browser, per-device.** No account to sync across devices — by design, since there's no backend, but worth stating plainly.
- **Roving-tabindex keyboard support is fully implemented only on the Plan step's radiogroup**, as a reference implementation of the pattern. The Role and Team-size pickers get correct ARIA roles/labeling but not the same arrow-key navigation.
- **Test coverage focuses on logic-heavy modules** (schema, persistence) and one full step component; it isn't a component-by-component suite.

---

<p align="center"><sub>Dependencies are set to <code>latest</code> except <code>zod</code>, pinned to <code>^3.x</code> to match the v3-style schema API this project uses. Linting runs via <code>eslint .</code> rather than <code>next lint</code>, which has a known CLI arg-parsing bug in current Next.js versions (see Architecture Notes).</sub></p>