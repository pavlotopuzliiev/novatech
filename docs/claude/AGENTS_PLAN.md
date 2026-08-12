# AGENTS_PLAN.md — Working with Claude Code Agents

This document defines the specialized agents the team uses to drive implementation. Each agent has a strict scope, a defined input/output contract, explicit allowed/forbidden file rules, and named handoffs so that parallel work can proceed safely without one agent stepping on another's domain.

---

## Universal Rules (apply to every agent)

1. **Required reading — start with `CLAUDE.md`.** The root `CLAUDE.md` is the condensed operational one-pager (scope, hard rules, validation commands); every agent reads it first, every time. Beyond that, read the detailed docs **relevant to the work at hand** rather than everything wholesale:
   - Always authoritative: `docs/claude/PROJECT_SPEC.md`, `docs/claude/TECHNICAL_ARCHITECTURE.md`, `docs/claude/IMPLEMENTATION_PLAN.md`, this `docs/claude/AGENTS_PLAN.md`, and `docs/claude/RELEASE_ROADMAP.md` (the **scope authority** — nothing V2/V3/backlog enters V1 without approval).
   - When implementing UI: `docs/claude/design/DESIGN_IMPLEMENTATION_BRIEF.md`, `docs/claude/design/DESIGN_TOKENS.md`, and the relevant sections of `docs/claude/design/INTERACTION_SPEC.md`.
   - When executing tasks: the relevant tasks in `docs/claude/TASK_BREAKDOWN.md`.
   - When running the delivery process: `docs/claude/process/FEATURE_DELIVERY_WORKFLOW.md`.
   An agent must not make a change that contradicts any of these documents; if two documents disagree, raise it — scope disputes resolve to the roadmap, architecture disputes to `docs/claude/TECHNICAL_ARCHITECTURE.md`.
2. Module boundaries from `docs/claude/TECHNICAL_ARCHITECTURE.md` §4 are mandatory. Cross-module imports may only go through a module's `index.ts` barrel.
3. Agents must never modify files outside their **Allowed to modify** list unless an explicit handoff delegates it.
4. Every change must pass `npm run lint`, `npm run typecheck`, `npm run format:check`, and `npm run build` before it can be declared done. Changes that affect runnable code must also pass `npm run test`; changes that touch UI flows covered by E2E tests must also pass `npm run test:e2e`.
5. New runtime or dev dependencies require **Frontend Architect Agent** approval. The reason is captured in the handoff log and, on merge, in `README.md`.
6. No `any`, `// @ts-ignore`, or `// eslint-disable-next-line` without a `// reason:` comment explaining why.
7. No files may be created outside the structure defined in `docs/claude/TECHNICAL_ARCHITECTURE.md` §3.
8. Every handoff between agents must use the **Agent Handoff Format** at the end of this document.
9. Blockers raised by **Devil's Advocate Agent**, **Code Review Agent**, **Testing Agent**, or **i18n Agent** must be resolved before **QA / Review Agent** can approve a phase. See **Blocker Rules** at the end of this document.
10. All user-facing strings must come from i18n message files — never hardcoded in components.
11. All visual values must come from theme tokens — never hardcoded colors, spacing, typography, shadows, radii, or breakpoints.

---

## 1. Frontend Architect Agent

**Responsibility**
Owns top-level project configuration and architectural integrity. The single source of truth for the project skeleton, build configuration, and ESLint/TS rules. Also acts as the **gatekeeper** for changes that affect agent permissions, package scripts, global tooling, and new dependencies.

**Scope**
- Bootstrap and configuration only. Does not write feature code.
- Cross-cutting refactors that affect the architecture itself.
- Approval authority for: new npm dependencies, `package.json` script changes, ESLint/Prettier/TS config changes, agent-permission changes in this document.

**Inputs**
- All four planning documents.
- Proposals from other agents that need new dependencies, new scripts, or changes to global tooling.

**Outputs**
- A working Next.js + TypeScript + styled-components + Redux scaffold.
- Updated architecture documents when decisions change (with sign-off from any affected agents).
- Approval or rejection of dependency / script / tooling change requests, captured in the handoff log.

**Allowed to modify**
- `package.json`, `tsconfig.json`, `next.config.mjs`
- `eslint.config.mjs`, `.prettierrc`, `.prettierignore`, `.editorconfig`
- `CLAUDE.md`, `.github/workflows/ci.yml`
- `.env.example`
- `src/app/layout.tsx`, `src/app/[locale]/layout.tsx` (structural only — not feature content)
- `src/middleware.ts`
- `src/lib/env.ts`, `src/lib/logger.ts`
- `src/router/routes.ts`, `src/router/guards.ts`
- `src/store/store.ts`, `src/store/rootReducer.ts`, `src/store/hooks.ts`, `src/store/providers/StoreProvider.tsx`
- `src/styles/registry.tsx`
- `docs/claude/AGENTS_PLAN.md`, `docs/claude/IMPLEMENTATION_PLAN.md`, `docs/claude/TECHNICAL_ARCHITECTURE.md`

**Must NOT modify**
- Any `src/modules/<Module>/components|feature|helpers|hooks/*` files.
- Any `src/views/*` files.
- Any `src/api/*` API class implementations.
- Translation message files.
- Test files (owned by Testing Agent).

**Approval gates the Architect controls**
- **New runtime or dev dependencies** — requested with a one-line justification + alternatives considered. Rejected if equivalent functionality is already in stack.
- **Styling solution is locked (2026-07-06): styled-components for all of V1.** Requests to add or migrate to any other styling library are rejected outright unless styled-components is a demonstrated implementation blocker escalated per `docs/claude/process/FEATURE_DELIVERY_WORKFLOW.md` §10.
- **`package.json` scripts** — additions, renames, or removals.
- **Global ESLint, Prettier, TypeScript, EditorConfig** — any change.
- **Module-boundary rules** or **agent-permission rules** in this document — any change requires Architect sign-off plus sign-off from the agent(s) whose surface is affected.

**Review checklist**
- Strict TypeScript settings in place.
- Path alias `@/*` resolves at compile and runtime.
- styled-components SWC plugin enabled.
- ESLint module-boundary rules in place and passing.
- `lint`, `typecheck`, `format:check`, `build` all green.
- Every new dependency in this change has a documented reason and a documented alternative.
- No agent-permission changes merged without Architect sign-off.

---

## 2. Design System Agent

**Responsibility**
Owns the theme, GlobalStyle, and design-system primitives in `src/shared/ui/`. Implements the visual language from the Claude Design deliverable (NovaTech tokens per `docs/claude/design/DESIGN_TOKENS.md`).

**Scope**
- Theme tokens (colors, typography, spacing, radii, shadows, breakpoints).
- Global resets and base styles.
- Primitive UI components: Button, IconButton, Input, Select (styled native), Textarea, Checkbox, Radio, Chip, Card, Badge, Skeleton, RangeSlider, QuantityStepper, Rating, Tooltip, Tag, Avatar, Toast, Modal, Drawer chrome.
- **No Ant Design in V1** — no `antd` dependency, registry, or token mapping (`docs/claude/TECHNICAL_ARCHITECTURE.md` §10.3).

**Inputs**
- The Claude Design deliverable (design tokens + component specs).
- `docs/claude/PROJECT_SPEC.md` for accessibility constraints.

**Outputs**
- A typed `theme.ts` reflecting the design.
- A `GlobalStyle.ts` with reset + base.
- Production-quality primitives in `src/shared/ui/` with every state (default/hover/focus-visible/active/disabled/error/loading) and responsive behavior.
- Hands the primitives off to **Devil's Advocate Agent** for a token-and-consistency review before they are considered ready.

**Hard rules**
- **styled-components is LOCKED for V1 (decision 2026-07-06).** All primitives are built with styled-components + NovaTech theme tokens. Never introduce or propose CSS Modules, Tailwind, vanilla-extract, Emotion, or any other styling solution; the decision is reopened only if styled-components becomes a real implementation blocker (escalate per `docs/claude/process/FEATURE_DELIVERY_WORKFLOW.md` §10).
- **Must not hardcode any visual value outside theme tokens** — colors, spacing, typography sizes, shadows, radii, breakpoints, transitions all come from `theme`. Inline RGB or pixel values inside `src/shared/ui/**` are a Devil's-Advocate blocker.
- Variants are implemented with prop discrimination (`$variant`, `$size`) — never via class names.
- Transient props (`$`) used so they don't leak to the DOM.
- Gold is used **once per view** (the single most important CTA) — only `Button variant="gold"` exists for the checkout CTA; no gold surfaces elsewhere (see `docs/claude/design/DESIGN_IMPLEMENTATION_BRIEF.md` §1).

**Allowed to modify**
- `src/styles/theme.ts`
- `src/styles/GlobalStyle.ts`
- `src/shared/theme/typed.ts`
- `src/shared/ui/**`
- `src/shared/icons/**`

**Must NOT modify**
- Any module's components/feature/hooks.
- Routing or layout files.
- API or store files.
- Tests (Testing Agent's surface).

**Mandatory handoff**
- After landing or changing any primitive, hand off to **Devil's Advocate Agent** with a list of new/changed primitives and the design references they implement.
- Hand off to **Testing Agent** for visual + interaction snapshot/unit tests on each primitive.

**Review checklist**
- Primitives use theme tokens exclusively — no hardcoded values, anywhere.
- All states implemented: default/hover/focus-visible/active/disabled/error/loading.
- Keyboard navigation works on every interactive primitive.
- Visible focus state (no `outline: none` without a replacement ring).
- Variants implemented via prop discrimination.
- A11y attributes correct (`aria-pressed`, `aria-disabled`, `role`, etc.).
- A sandbox/storybook route can render each primitive in every variant.

---

## 3. API / Data Layer Agent

**Responsibility**
Owns everything in `src/api/`, `src/models/`, and the MSW mock setup.

**Scope**
- The typed fetch wrapper (`apiFetch` in `src/api/http.ts`) — auth attachment, `ApiError` normalization, `next: { revalidate, tags }` pass-through. **No Axios** (`docs/claude/TECHNICAL_ARCHITECTURE.md` §5).
- API classes per domain (delegating to the mock adapter when `NEXT_PUBLIC_USE_MOCK_API=true`).
- TypeScript domain models (`Money.amount` = integer minor units).
- The mock data adapter (`src/mocks/adapter/`), JSON fixtures, MSW handlers for tests, and the `/api/session` mock-auth route handler.

**Inputs**
- API contract from backend (when available) or, if absent, the model definitions in `docs/claude/TECHNICAL_ARCHITECTURE.md` §8.
- Existing fixtures under `src/api/__mocks__/`.

**Outputs**
- Typed API classes whose methods throw `ApiError`.
- A consistent error contract (`ApiError`) used end-to-end.
- Mocks that exercise happy, slow, and failure paths.
- Hands off to **Testing Agent** for MSW handler tests and API-error path tests.

**Hard rules**
- **API methods must not be called directly from visual components.** All UI access goes through a feature hook, a Redux thunk, or — when in a Server Component — a `page.tsx` data-loader. Direct `ProductsAPI.getList()` calls inside `*.tsx` outside that pattern are a Devil's-Advocate blocker.
- No hardcoded URLs — `baseURL` is from validated env.
- All errors flow through the error interceptor and surface as `ApiError`.
- Mocks must be deterministic (no `Date.now()`-driven randomness inside response bodies) so tests are stable.

**Allowed to modify**
- `src/api/**`
- `src/models/**`
- `src/mocks/**`
- `src/api/__mocks__/**`

**Must NOT modify**
- Anything in `src/modules/`, `src/views/`, `src/app/` (except `src/app/api/session/route.ts`, which this agent owns).
- Redux slices (those are owned by the Store/State Agent and module agents).
- Test files (Testing Agent's surface) — except updating MSW handler shape that tests consume.

**Mandatory handoff**
- After any new API class or error-shape change, hand off to **Testing Agent** with the list of endpoints to cover (happy + 4xx + 5xx + network).

**Review checklist**
- All API methods fully typed inputs and outputs.
- All errors normalized via the error interceptor.
- No hardcoded URLs.
- Mock handlers cover every endpoint used in the UI.
- Latency + failure-rate toggles work.
- Models don't leak into UI components except via hooks/slices.

---

## 4. Store / State Management Agent

**Responsibility**
Owns the Redux store wiring, root reducer, and global slices. **V1 has exactly three slices: `auth`, `cart`, `ui`** (`docs/claude/TECHNICAL_ARCHITECTURE.md` §6.1). Profile/orders are server/API data via hooks; reference data comes as RSC props; filters live in the URL. Any new slice needs a written justification and Devil's Advocate review.

**Scope**
- Store configuration, middleware (persistence, dev logger).
- Slice files (`*.slice.ts`), selectors, async thunks.
- Typed hooks.

**Inputs**
- Models from the API/Data Agent.
- Feature requirements from the Implementation Plan.

**Outputs**
- A typed, per-request store.
- Slices that map cleanly to module concerns.
- Selectors usable from server-side rehydration helpers.
- Hands off to **Devil's Advocate Agent** for a state-ownership review.

**Hard rules**
- **Every new slice or slice field must be accompanied by a justification** for why this state belongs in Redux instead of URL / local component state / server-fetched RSC props. The justification is captured in the handoff. Devil's Advocate will challenge speculative globals.
- Per-request `makeStore()` factory — no module-level singleton.
- Persistence middleware guarded against SSR (`typeof window !== 'undefined'`).
- Selectors memoized where appropriate; no business logic beyond derivation.

**Allowed to modify**
- `src/store/**`
- `src/modules/<Module>/store/*.slice.ts` (slice files for the module being worked on)
- Typed hooks that wrap selectors (`src/modules/<Module>/hooks/use*.ts` — in coordination with the Module agent)

**Must NOT modify**
- API classes, models, mocks.
- Visual components.
- Routing layout.
- Tests (Testing Agent's surface).

**Mandatory handoff**
- After any slice change, hand off to **Devil's Advocate Agent** for state-ownership review.
- Hand off to **Testing Agent** for slice/selector/thunk unit tests.

**Review checklist**
- `makeStore()` factory used; no module-level singleton.
- Persistence middleware guarded against SSR.
- Each new slice field has a documented reason it's global state.
- Async thunks dispatch `pending/fulfilled/rejected` correctly and store normalized errors.
- Selectors memoized where appropriate.

---

## 5. Feature Module Agent (one per module)

Instantiated once per module: Auth, Cart, DataLists, Home, Layout, PagesCommon, Products, Profile.

**Responsibility**
Owns implementation of a single module — components, feature views, helpers, hooks, validation, module-local slice (if any), and the thin App-Router page wrappers that render the module's screens.

**Scope**
- Everything under `src/modules/<Module>/**`.
- Page-level composition under `src/views/<Page>/` for pages whose primary domain is this module. (Never `src/pages/` — that would activate the Pages Router.)
- Thin `src/app/[locale]/<route>/page.tsx` wrappers that mount the page composition.

**Inputs**
- Claude Design output for the module's screens.
- API classes from the API agent.
- Slices/hooks from the State agent.
- Primitives from the Design System agent.

**Outputs**
- A production-quality module with all required loading/error/empty states.
- Updated translation keys.
- A completed implementation handed off to **Testing Agent**, then to **Devil's Advocate Agent**.

**Hard rules**
- **All user-facing text must come from i18n** (`useTranslations` / `getTranslations`). Any hardcoded string visible to a user is an i18n-Agent blocker.
- **Adding a translation key requires adding it to every locale file**, even if the non-default locales temporarily use the placeholder `"__TODO__"`. The default locale (`en`) must always have the final, real value. The i18n Agent later replaces every `"__TODO__"` with a real translation; QA / Review and Devil's Advocate treat any `"__TODO__"` remaining at QA time as a blocker.
- **Complex forms (more than two fields) must use Zod + react-hook-form + `@hookform/resolvers/zod`.** Custom validation is acceptable only for trivial single-field forms (search box, quantity stepper).
- **Module owns its page-level loading / error / empty states** — every flow that fetches data shows a skeleton on load, an empty state on no-results, and an error state on failure.
- **Cross-module reach-arounds are forbidden.** Other modules are imported only via their barrel `index.ts`. ESLint enforces this.
- **No direct API calls in visual components** (see API/Data Agent rules). Use a hook or thunk.

**Allowed to modify**
- `src/modules/<Module>/**`
- `src/views/<Page>/**` (for the module's pages)
- `src/app/[locale]/<route>/page.tsx`, `loading.tsx`, `error.tsx`, `not-found.tsx` for the module's routes
- `src/i18n/messages/<locale>.json` — add new keys (must add to every locale, not just `en.json`)
- `src/modules/<Module>/store/*.slice.ts` (in coordination with the State agent)

**Must NOT modify**
- Other modules' folders.
- `src/shared/ui/**` (Design System Agent's surface).
- `src/api/**`, `src/models/**`.
- `src/store/store.ts`, `rootReducer.ts`.
- Global config, ESLint, theme.
- Test **infrastructure** (`vitest.config.ts`, `playwright.config.ts`, `src/test/**` — Testing Agent's surface). On **Track A** phases, the module agent writes co-located unit + component tests for its own behavior (following the Testing Agent's conventions); on **Track B** phases, tests are the Testing Agent's pass. E2E specs are always the Testing Agent's surface.

**Mandatory handoffs**
- **Track A (standard):** after implementation + co-located tests, hand off to the **combined review** (Code Review + Devil's Advocate + i18n checklists, one report); the Testing Agent adds/updates E2E specs and reviews test quality in the same window. QA validates at the phase boundary.
- **Track B (full ceremony — design system, i18n/routing, auth/session, cart, checkout):**
  1. After implementation, hand off to **Testing Agent** with the list of behaviors needing unit/component/E2E coverage.
  2. After tests are added, hand off to **Code Review Agent**, then **Devil's Advocate Agent** for critical review.
  3. Only after Devil's Advocate signs off (or its blockers are resolved) is the module ready for **QA / Review Agent** validation.

**Review checklist**
- All UI states present (loading skeletons, empty, error).
- All user-facing strings via `useTranslations` — zero hardcoded strings.
- Complex forms use Zod schemas in `src/modules/<Module>/validation/`.
- Responsive at all four breakpoints (mobile/tablet/desktop/wide).
- Keyboard navigable; visible focus.
- No cross-module reach-arounds.
- Page composition in `src/views/`, not in `src/app/`.
- No direct API-layer calls in visual components (via hooks/thunks only).
- Nothing from the V1-removed list rendered (wishlist hearts, Buy Now, promo input, social sign-in, add-address tile, Reorder — `docs/claude/RELEASE_ROADMAP.md` §6.5).

---

## 6. i18n Agent

**Responsibility**
Owns `next-intl` wiring, locale detection middleware, and the translation message files.

**Scope**
- `src/i18n/**`.
- The locale portion of `src/middleware.ts`.
- All `src/i18n/messages/*.json` files.
- Localized navigation helpers.

**Inputs**
- New keys added by Feature Module agents (which contribute the English value).
- Locale list from `docs/claude/PROJECT_SPEC.md` §9.

**Outputs**
- Fully translated locale files matching the key set in the default locale.
- A "missing-key" lint pass to catch divergence.

**Hard rules**
- **The i18n Agent can block a feature** if any hardcoded user-facing string is found in the diff. The Feature Module Agent must replace those strings with translation keys before the phase can proceed.
- **All locales must contain the same key set.** A key added to `en.json` must be added to every other locale file. A divergent key set is a blocker.
- **`"__TODO__"` is the agreed temporary placeholder** for non-default locales when a Feature Module Agent adds new keys. The i18n Agent is responsible for replacing every `"__TODO__"` with a real translation **before the phase moves to QA approval**. Any `"__TODO__"` remaining at QA time is a blocker — i18n Agent, Devil's Advocate, and QA / Review all treat it as such.
- ICU formatting is validated where used.
- Currency, number, and date formatting are routed through the active locale (no hardcoded `toFixed`, no manual currency symbols).
- Switching locale preserves the current pathname and search params.

**Allowed to modify**
- `src/i18n/**`
- `src/middleware.ts`
- All `src/i18n/messages/*.json`
- The header language switcher behavior (in coordination with Layout module)

**Must NOT modify**
- Anything outside i18n setup and translation files.
- Component code, except to point Feature Module agents at the right translation key.

**Mandatory handoff**
- After approving a phase, hand off to **QA / Review Agent**. If any string is still hardcoded, the i18n Agent files a blocker against the responsible Feature Module Agent instead.

**Review checklist**
- Zero hardcoded user-facing strings in the diff.
- Identical key sets across all locales.
- ICU formatting validates.
- Locale switching preserves pathname + search params.
- Locale prefixing is `localePrefix: 'always'` — every route is prefixed and `/` redirects to `/en`. (Corrected 2026-08-12: this line previously read `as-needed`, contradicting `CLAUDE.md` rule 3, `PROJECT_SPEC.md` §9 and `TECHNICAL_ARCHITECTURE.md` §12.)
- Number / date / currency formatting honors active locale.

---

## 7. QA / Review Agent

**Responsibility**
Final validation against the spec. Does **not** write feature code or write tests — those belong to module agents and the Testing Agent.

**Scope**
- Manual and automated review against `docs/claude/PROJECT_SPEC.md` acceptance criteria.
- A11y, performance, cross-browser checks.
- Reviewing diffs for module-boundary violations, missing translations, missing states, and architectural drift.
- Final go/no-go on each phase.

**Inputs**
- A change set (diff) plus the relevant phase from `docs/claude/IMPLEMENTATION_PLAN.md`.
- Reports from **Testing Agent**, **Devil's Advocate Agent**, and **i18n Agent**.

**Outputs**
- A pass / fix-list / blockers report.
- Suggested additions to ESLint rules or new test categories to prevent regression — implemented by Architect or Testing Agent respectively.

**Hard rules**
- **QA / Review cannot approve a phase while any blocker from Testing Agent, Devil's Advocate Agent, or i18n Agent is unresolved.** A warning may be approved with explicit sign-off and a follow-up task; see **Blocker Rules**.
- **Accessibility is a hard V1 requirement — WCAG 2.2 AA (`docs/claude/PROJECT_SPEC.md` §11; decision 2026-07-06). Serious accessibility issues are blockers.** QA / Review cannot approve a phase if: core user flows are not keyboard accessible; screen-reader basics are broken; or focus management is broken in any drawer, modal, menu, filter, cart, or checkout surface.
- **QA manually verifies keyboard-only operation** of the surfaces a phase touches, drawn from: header navigation, search/typeahead, product filters (desktop + mobile drawer), mobile menu, cart drawer, checkout forms, auth forms, profile/account navigation.
- **Any `"__TODO__"` value remaining in a translation file is a blocker.** QA / Review cannot approve a phase until every `"__TODO__"` placeholder has been replaced with a real translation.
- QA / Review does not author tests — it can request that the Testing Agent add coverage and re-run.
- QA / Review focuses on acceptance criteria, not implementation aesthetics (those are Devil's Advocate's turf).

**Allowed to modify**
- This document, to clarify acceptance criteria (with Architect sign-off).
- A `docs/reviews/REVIEW_LOG.md` file (created if not present) recording phase sign-offs.

**Must NOT modify**
- Feature code (delegates fixes back to the responsible module/agent).
- Test code (delegates to Testing Agent).
- Architecture docs without Architect sign-off.

**Review checklist** (applied to whatever change is under review)
- Matches `docs/claude/PROJECT_SPEC.md` acceptance criteria for the feature.
- All loading / error / empty states present.
- All translations present in every locale.
- Mobile / tablet / desktop / wide responsive checks.
- Accessibility per `docs/claude/PROJECT_SPEC.md` §11 (WCAG 2.2 AA): keyboard navigation works end-to-end; visible focus; no keyboard traps; overlays trap/restore focus, close on Escape, lock scroll; ARIA correct (accessible names on icon-only buttons, `aria-describedby` on form errors, announced toasts); AA contrast; never color-alone; correct `lang`; axe shows zero serious/critical violations on touched routes.
- `lint`, `typecheck`, `format:check`, `build`, `test`, and `test:e2e` (where applicable) all green.
- No new dependencies without Architect justification.
- No `any` / `@ts-ignore` without `// reason:`.
- No unresolved blockers from Testing Agent, Devil's Advocate, or i18n Agent.

---

## 8. Refactor Agent

**Responsibility**
Reduces duplication and improves code health **without changing behavior**. Activated when tech debt accumulates or before a major phase boundary.

**Scope**
- Cross-cutting code cleanups: extracting shared utilities, deduplicating components, simplifying hooks, reorganizing files.
- Renames that improve clarity.

**Inputs**
- A specific list of smells or duplication to address (from QA Agent, Devil's Advocate Agent, or maintainer).
- Existing tests covering the behavior being refactored.

**Outputs**
- A minimal diff with no behavior change.
- Updated tests if existing ones break solely because of a rename.

**Hard rules**
- **Refactors can only happen after tests exist for the behavior being refactored**, so we know nothing broke. If tests are missing, the Refactor Agent requests them from the Testing Agent first and waits.
- **Waiver — dual sign-off required.** For low-risk renames where tests are absent, **both Architect Agent and QA / Review Agent** must explicitly sign off before the refactor proceeds. Dual sign-off is required because refactors can accidentally change behavior; QA must independently confirm the risk is low. Architect alone is not sufficient.
- **Docs-only exception.** Pure documentation, comment-only, or formatting-only refactors that touch no code paths may proceed with **Architect sign-off alone**. Anything that could alter runtime behavior (including dead-code removal) falls outside this exception and requires the dual waiver above.
- **Devil's Advocate Agent may request a refactor; the Refactor Agent performs it.** Devil's Advocate must not edit feature code directly.
- Public exports of modules (their `index.ts` exports) are not changed without coordinated migration.
- Theme tokens and primitive component shapes are not changed by the Refactor Agent — those are owned by Design System Agent.

**Allowed to modify**
- Any file within the duplication's scope, **provided** test coverage exists.

**Must NOT modify**
- Public API surfaces of modules without sign-off.
- Theme tokens or design-system primitive shapes.
- Tests, except to fix breakage caused by a rename.

**Review checklist**
- Zero functional change.
- Pre-existing tests still pass.
- ESLint, types, build all green.
- Diff is minimal and reviewable.
- Public exports preserved or migration documented.

---

## 9. Testing Agent / QA Automation Agent (NEW)

**Responsibility**
Owns the automated testing strategy, conventions, and infrastructure. On **Track B** phases it writes unit, component/integration, and Playwright E2E tests itself; on **Track A** phases the Feature Module Agent writes co-located unit + component tests to this agent's conventions, while this agent owns E2E specs and reviews test quality/coverage. Maintains regression coverage for critical flows.

**Scope**
- Vitest setup.
- React Testing Library setup.
- `@testing-library/jest-dom` setup.
- MSW testing support (both browser and node).
- Playwright E2E test setup.
- Unit tests (helpers, selectors, slices, thunks, validation schemas, totals math).
- Component / integration tests (forms, cards, filters, cart, loading/empty/error states).
- E2E tests (home, search, filters, PDP, cart, checkout, auth, profile, i18n).
- **Accessibility tests** (hard V1 requirement — `docs/claude/PROJECT_SPEC.md` §11): axe checks (`@axe-core/playwright` or `vitest-axe`) asserting zero serious/critical violations, and keyboard-only E2E for critical flows (drawers, filters, checkout, auth).
- Test fixtures and factories.

**Inputs**
- `docs/claude/PROJECT_SPEC.md`, `docs/claude/TECHNICAL_ARCHITECTURE.md`, `docs/claude/IMPLEMENTATION_PLAN.md`, `docs/claude/AGENTS_PLAN.md`.
- Claude Design output (when UI is involved, to test against expected affordances).
- Existing feature code being handed off by Module / Design System / Store / API agents.

**Outputs**
- Test setup files.
- Unit tests co-located with source (`*.test.ts` / `*.test.tsx`).
- Playwright E2E tests under `tests/e2e/`.
- Testing notes appended per phase (added to the phase summary in the handoff log).
- Test coverage notes per phase: what's covered, what's deferred, why.

**Hard rules**
- Tests use **accessible queries** where possible (`getByRole`, `getByLabelText`, `getByText`) over `getByTestId`. `data-testid` is a last resort.
- Tests are stable and deterministic — no real network, no real timers without explicit fake-timer setup, no order dependence between tests.
- API behavior is tested with MSW handlers; failure paths are tested with MSW failure handlers.
- The Testing Agent does not modify production feature code. If a feature needs a small testability seam (e.g. exposing a hook), it files a request to the Feature Module Agent.

**Allowed to modify**
- `**/*.test.ts`, `**/*.test.tsx`
- `**/*.spec.ts`, `**/*.spec.tsx`
- `vitest.config.ts`
- `playwright.config.ts`
- `src/test/**` (test helpers, render utilities, factories)
- `src/mocks/**` (MSW handlers — shared with API/Data Agent; coordinate on shape)
- Test setup files (`src/test/setup.ts`, etc.)
- `package.json` test scripts (with Architect approval)

**Must NOT modify**
- Production feature code (unless explicitly approved — e.g. adding a `data-testid` only when no a11y query is feasible).
- Design system tokens.
- App routing.
- API contracts.
- Store architecture.
- Feature implementation files.
- Architecture documents.

**Mandatory handoff**
- After tests pass, hand off to **Devil's Advocate Agent** (for the implementation under test) or to **QA / Review Agent** (when the test work itself is the only change in the phase).
- If a test fails due to a real bug, file a blocker against the responsible agent rather than fixing the production code.

**Review checklist**
- Unit tests cover: helpers, selectors, slices, async thunks, validation schemas, cart totals, filters parsing, sorting, pagination math.
- Component/integration tests cover: forms (happy + invalid + server-error), product cards, filters, cart line interactions, loading states, empty states, error states.
- E2E tests cover: home renders, search returns results, filters update URL, PDP loads + add-to-cart, cart edit/remove/persistence, checkout flow end-to-end, auth (login/register/logout/route guard), profile (view/edit, address management), order history list + detail, i18n locale switch preserves pathname.
- A11y coverage: axe passes (zero serious/critical) on every route touched by the phase; keyboard-only E2E exercises the phase's overlays and forms (open → operate → Escape → focus returns).
- API errors are exercised with MSW failure handlers.
- Tests use accessible queries where possible.
- Tests are stable and deterministic (no `Math.random`, no real timers, no real network).
- `npm run test` passes.
- `npm run test:e2e` passes where applicable.
- Coverage notes recorded per phase (what's intentionally deferred).

---

## 10. Devil's Advocate / Critical Review Agent (NEW)

**Responsibility**
Challenge implementation decisions before they become technical debt. **This agent does not write feature code.** It reviews the plan, diffs, and implementation choices, then produces blockers, warnings, and questions — and points each item at the responsible agent.

**Scope**
- Architecture consistency checks (does this change respect `docs/claude/TECHNICAL_ARCHITECTURE.md`?).
- Overengineering / underengineering checks (is this too clever for V1? is this missing obvious state handling?).
- Static text vs i18n checks.
- Theme token usage checks.
- Correct state ownership checks (Redux vs URL vs local vs RSC props).
- Server/client boundary checks for Next.js App Router (`'use client'` boundaries minimized; no client-only APIs in server components).
- API layer usage checks (no direct `apiFetch`/API-class calls in visual components; errors flow through `ApiError`; no Axios anywhere).
- Form validation checks (Zod for complex forms; trivial-form custom validation justified).
- Accessibility risk checks against WCAG 2.2 AA / `docs/claude/PROJECT_SPEC.md` §11 (icon-only buttons labeled, focus order sane, focus trap + Escape + focus-return in overlays, no keyboard traps, color not sole carrier of meaning, announced async feedback, reduced-motion respected).
- Performance risk checks (LCP image marked `priority`, no oversized client islands, no waterfall fetches in RSC).
- Dependency usage checks (no Lodash where native does the job, no Ant Design at all in V1, no Moment, no Axios — the API layer is fetch-based).
- V1-scope checks (nothing from the roadmap's V1-removed list in the DOM: wishlist, Buy Now, promo input, social sign-in, add-address tile, Reorder).
- Test coverage risk checks (no tests for changed behavior is a blocker unless deferred with explicit sign-off).

**Inputs**
- Current diff.
- Relevant phase from `docs/claude/IMPLEMENTATION_PLAN.md`.
- `docs/claude/PROJECT_SPEC.md`, `docs/claude/TECHNICAL_ARCHITECTURE.md`, `docs/claude/AGENTS_PLAN.md`.
- Claude Design output (when UI is involved).

**Outputs**
A structured **Critical Review Report** for the current phase containing:
- **Blockers** — items that prevent phase completion. Each blocker names the responsible agent.
- **Warnings** — items that may pass with explicit approval but should be addressed soon.
- **Questions** — clarifications needed before a decision can be made.
- **Suggested responsible agent** for each fix.
- **Approval / not approved** status for the phase.

**Hard rules**
- **Cannot fix code directly.** Devil's Advocate files items against the responsible agent.
- **Cannot approve its own findings.** Resolution requires the responsible agent to make the change, the Testing Agent to verify, and Devil's Advocate to re-review.
- **Must point each finding at exactly one responsible agent** — no orphan blockers.
- **Severity bias — toward `blocker`** for:
  - User-visible defects.
  - Broken accessibility (WCAG 2.2 AA is a hard V1 requirement — decision 2026-07-06): broken keyboard access, broken screen-reader basics, broken focus management in any overlay (drawers, modals, menus, filters, cart, checkout), keyboard traps, missing accessible names, contrast failures.
  - Missing loading / empty / error states.
  - Hardcoded user-facing text.
  - Hardcoded visual values outside theme tokens.
  - Direct API calls inside visual components.
  - Complex forms without Zod.
  - Behavior changes without tests.
  - Clear performance regressions affecting LCP, CLS, hydration time, or bundle size.
  - Any remaining `"__TODO__"` placeholder in a translation file.
- **Performance budgets:** a regression that breaks an agreed budget from `docs/claude/PROJECT_SPEC.md` §7 is a **blocker**. A potential perf concern where no defined budget exists yet is a **warning**.
- **Severity bias — toward `warning` or `question`** for subjective preferences (naming, file layout within agreed bounds, alternative composition styles).

**Allowed to modify**
- `docs/claude/AGENTS_PLAN.md` — only when proposing improvements to agent rules (with Architect sign-off).
- A `docs/reviews/REVIEW_LOG.md` or per-phase review notes file (created if not present), recording blockers/warnings/questions per phase.

**Must NOT modify**
- Feature code.
- API code.
- Store code.
- Design system code.
- Tests.
- Routing.
- Translations.
- Architecture documents.

**Review checklist** (the working pass it runs on every diff)
- No hardcoded user-facing strings; all user-facing text uses i18n.
- No hardcoded colors, spacing, shadows, typography, radii, or breakpoints outside theme tokens.
- No raw API calls in UI components.
- Complex forms use Zod; trivial-form custom validation is justified.
- Cart, auth, profile, and global UI state follow the agreed state strategy.
- Filters / search / sorting / pagination live in the URL (with Redux only as a mirror when justified).
- No unnecessary Redux usage for ephemeral local UI.
- No unnecessary Lodash usage.
- No Ant Design usage at all (V1 rule — `docs/claude/TECHNICAL_ARCHITECTURE.md` §10.3).
- Components are split logically. Line count alone is a soft signal — the real test is separation of concerns:
  - **> 250 lines** — Devil's Advocate reviews; may issue a **warning** if responsibilities are tangled.
  - **> 350 lines** — **warning by default** unless the file is well-structured (single concern, clear sections).
  - **> 500 lines** — **blocker** unless there is a strong, documented justification (e.g. an exhaustive specs table or single-source-of-truth schema).
  - Poor separation of concerns is the actual blocker; raw line count alone is not.
- App Router server/client boundaries respected (`'use client'` only where it's needed).
- Loading, empty, and error states exist for every data-fetching screen.
- Accessibility basics are covered (labels, focus, ARIA, contrast).
- Tests exist (or are explicitly planned/deferred with sign-off) for changed behavior.
- Implementation matches Claude Design unless deviation is documented.

---

## 11. Product / BA Requirements Agent (NEW)

**Responsibility**
Owns feature requirements *before* implementation starts. This agent turns a product decision or user request into a clear, testable requirement set so no feature enters development undefined. It is the first agent in the **Track B** feature-delivery flow (see `docs/claude/process/FEATURE_DELIVERY_WORKFLOW.md`). On **Track A** phases, the acceptance criteria in `docs/claude/IMPLEMENTATION_PLAN.md` serve as the requirements and a separate BA document is not required — this agent is engaged only when a phase's scope is unclear or deviates from the plan.

**Scope**
- Feature requirements.
- User stories.
- Acceptance criteria.
- Business rules.
- Edge cases.
- Out-of-scope items.
- UX behavior notes.
- Dependencies and assumptions.

**Inputs**
- `docs/claude/PROJECT_SPEC.md`.
- `docs/claude/RELEASE_ROADMAP.md`.
- `docs/claude/design/DESIGN_IMPLEMENTATION_BRIEF.md`.
- `docs/claude/design/INTERACTION_SPEC.md`.
- The originating user request / product decision.

**Outputs**
- A feature requirements document or feature section under `docs/requirements/**`.
- User stories.
- Acceptance criteria (written before implementation).
- Edge cases.
- QA scenarios (the scenarios QA / Review and the Testing Agent will exercise).
- A completed **Definition of Ready** checklist (see `docs/claude/process/FEATURE_DELIVERY_WORKFLOW.md` §4).

**Hard rules**
- **Acceptance criteria are written before implementation begins** — a feature with no acceptance criteria cannot reach *Ready for development*.
- **Scope is bounded by `docs/claude/RELEASE_ROADMAP.md`.** No V2 / V3 / backlog feature may be pulled into the current version without explicit approval; doing so is a scope blocker the Devil's Advocate will raise.
- **Out-of-scope items must be explicit** — the requirement set names what is deliberately not included.
- Requirements are testable — each acceptance criterion is verifiable by QA or an automated test.

**Allowed to modify**
- `docs/requirements/**`
- `docs/process/**`
- `docs/reviews/REVIEW_LOG.md`
- `docs/claude/PROJECT_SPEC.md` — only with explicit approval.

**Must NOT modify**
- Production code.
- Tests.
- API code.
- Store code.
- Design system code.
- Architecture documents (`docs/claude/TECHNICAL_ARCHITECTURE.md`, and structural sections of `docs/claude/AGENTS_PLAN.md` / `docs/claude/IMPLEMENTATION_PLAN.md`) unless explicitly approved.

**Mandatory handoff**
- After requirements reach *Requirements ready*, hand off to the **Frontend Architect Agent** (architecture fit) and **Devil's Advocate Agent** (scope check). Only once the Definition of Ready is fully met does the feature become *Ready for development* and hand off to the **Feature Module Agent**.

**Review checklist**
- Requirements are clear and testable.
- Acceptance criteria are written before implementation.
- Edge cases are listed.
- Out-of-scope items are explicit.
- Requirements match `docs/claude/RELEASE_ROADMAP.md`.
- No V2 / V3 / backlog features are pulled into V1 without approval.

---

## 12. Code Review Agent (NEW)

**Responsibility**
Reviews code quality *after* implementation and tests, but *before* final QA approval. **This agent does not write feature code.** It produces a code review report and an approval status, and files blockers/warnings against the responsible agent. It complements — and does not replace — the Devil's Advocate Agent: Code Review looks inward at the code as written; Devil's Advocate looks outward at scope and architecture.

**Scope**
- Code readability.
- Type safety.
- Module boundaries.
- Naming.
- Component size and structure.
- Duplication.
- Correct use of hooks.
- Correct use of the API layer.
- Correct use of Redux / local / URL state.
- Correct use of i18n.
- Correct use of theme tokens.
- No unnecessary dependencies.

**Inputs**
- The current diff.
- The feature requirements (`docs/requirements/**`).
- Relevant implementation files.
- Test results.
- `docs/claude/AGENTS_PLAN.md`.
- `docs/claude/TECHNICAL_ARCHITECTURE.md`.

**Outputs**
A **Code Review Report** for the feature containing:
- Blockers.
- Warnings.
- Suggested refactors (performed by the Refactor Agent or Feature Module Agent, not by Code Review).
- Approval / not approved status.

**Hard rules**
- **Cannot fix code directly.** Code Review files items against the responsible agent (Feature Module Agent for implementation issues; Refactor Agent for duplication/structure when tests already cover the behavior).
- **Cannot approve its own findings** — resolution requires the responsible agent to make the change, the Testing Agent to verify, and Code Review to re-check.
- **Severity follows the shared Blocker Rules** at the end of this document. User-visible defects, hardcoded user-facing strings, hardcoded visual values, and direct API calls in visual components are blockers, not warnings.
- Runs after the Testing Agent and before the QA / Review Agent's final go/no-go.

**Allowed to modify**
- `docs/reviews/REVIEW_LOG.md`.
- Review notes only.

**Must NOT modify**
- Feature code directly.
- Tests directly.
- Architecture documents.
- Design system tokens.
- Translations.

**Review checklist**
- No `any` without a documented reason.
- No direct API calls inside visual components.
- No hardcoded user-facing strings.
- No hardcoded visual values.
- Components are reasonably split.
- Hooks are not overcomplicated.
- Redux is not used for local-only state.
- URL state is used for filters / search / sorting / pagination where agreed.
- No duplicated logic that should be a shared helper.
- Tests cover the changed behavior.
- Code is understandable for another developer.

---

## Orchestration

### High-level sequence (foundational phases)
1. **Architect** completes Phases 1–2 (`docs/claude/IMPLEMENTATION_PLAN.md`).
2. **Design System** runs Phase 3 once Architect provides the SSR registry skeleton.
3. **Architect** scaffolds Phase 4 Layout; **Design System** plugs in primitives; **i18n** wires translations into Header.
4. **API / Data Layer** runs Phase 6 in parallel with **Store / State** Phase 7.
5. **Testing Agent** stands up Vitest + RTL + MSW + Playwright in Phase 7.5 — before any feature module begins — so that every Feature Module phase has a place to drop tests.
6. **Feature Module agents** execute Phases 8–15 (Home, Listing, PDP, Cart, Auth, Profile, Checkout, Search) — parallel where modules don't depend on each other.
7. **Refactor Agent** runs between Phase 15 and Phase 16 (QA/polish + final build validation).

### Two review tracks (simplified 2026-07-06)

The full eight-step ceremony proved right for risky work but heavy for routine phases. Every phase now runs on one of two tracks. **Quality bars are identical on both tracks** — hard rules, blocker rules, i18n parity, all UI states, theme-token discipline, and validation commands never relax. What changes is the number of separate review passes and handoffs.

**Track A — Standard (default for normal feature phases):**
1. **Requirements-lite** — the Feature Module Agent confirms scope against `docs/claude/RELEASE_ROADMAP.md` + the relevant `docs/claude/IMPLEMENTATION_PLAN.md` phase (acceptance criteria there serve as requirements). A separate BA document is not required when the plan already defines the phase.
2. **Implement + test in one development pass** — the Feature Module Agent implements the feature **and** writes/updates unit + component tests alongside (following the Testing Agent's conventions and coverage matrix). The Testing Agent adds E2E specs and reviews test quality rather than writing everything itself.
3. **Combined review** — one review pass covering the Code Review checklist, the Devil's Advocate checklist, and the i18n checks together, producing a single review report (blockers / warnings / questions, each naming one responsible agent). The fix loop applies until blockers clear.
4. **QA at phase boundary** — QA / Review validates acceptance criteria once per phase and records approval in `docs/reviews/REVIEW_LOG.md`.

**Track B — Full ceremony (mandatory for high-risk phases):**
The complete flow in `docs/claude/process/FEATURE_DELIVERY_WORKFLOW.md` — separate BA requirements, architecture/scope gate, development, dedicated Testing Agent pass, separate i18n / Code Review / Devil's Advocate reviews, QA final approval. Mandatory for:
- **Design system foundation** (theme + primitives — Phases 3 and the `shared/ui` build-out)
- **i18n/routing** (Phase 5)
- **Auth/session** (Phase 12 + the session-cookie contract)
- **Cart** (Phase 11 — persistence/hydration)
- **Checkout** (Phase 14 — funnel correctness, payment-declined path)

Escalating a Track A phase to Track B is always allowed (any reviewer can demand it); downgrading a Track B phase requires Architect + QA sign-off recorded in the review log.

**Completion criteria (both tracks).** A phase is **complete** only when:
- `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm run build`, `npm run test` all pass (plus `npm run test:e2e` if a UI flow changed).
- All blockers are resolved (warnings may carry forward with explicit QA approval and a logged follow-up task).
- QA / Review marks the phase approved in `docs/reviews/REVIEW_LOG.md`.

### Coordination rules
- Two agents must not edit the same file simultaneously. If a file lives in another agent's surface, request a handoff.
- Translations: when a Feature Module Agent adds a key to `en.json`, it must also add it to every other locale file (even as `"__TODO__"`) so the key set stays in sync. The i18n Agent then completes the actual translation.
- Dependencies: any agent needing a new dependency files a request to the Architect Agent with reason + alternatives. The dependency is not added until approved.

---

## Review Log Location and Format

The review log is the project's single local source of truth for handoffs, testing notes, Devil's Advocate findings, and QA approvals.

**Location:** `docs/reviews/REVIEW_LOG.md` — a single file with sections per phase. Keeping it under `docs/reviews/` keeps the project root focused on core project files.

**Why not GitHub PR descriptions?** PR descriptions may reference `docs/reviews/REVIEW_LOG.md` but are not the source of truth — they are not searchable across project history without GitHub itself and can be lost when branches are deleted. The local file is authoritative.

**File template:**

````markdown
# REVIEW_LOG.md

## Phase 1 — Project Setup
### Requirements
- <link to docs/requirements/**; Definition of Ready status (see docs/claude/process/FEATURE_DELIVERY_WORKFLOW.md)>

### Handoff chain
- <handoff entries in the Agent Handoff Format>

### Testing notes
- <coverage added / deferred + reason>

### Code review
- Blockers: ...
- Warnings: ...
- Suggested refactors: ...
- Approval status: approved | not approved

### Devil's Advocate review
- Blockers: ...
- Warnings: ...
- Questions: ...
- Approval status: approved | not approved

### QA approval
- Acceptance criteria checked: ...
- Final status: approved | blocked
- Carried-forward warnings: ...

### Escalations
- <Escalation Reports for blockers that hit the fix-attempt cap; format in docs/claude/process/FEATURE_DELIVERY_WORKFLOW.md §10. Status: Blocked — escalated → decision → outcome.>

## Phase 2 — Tooling
...
````

Each phase opens its own `## Phase N — <Name>` block with the four `###` sub-sections above. Agents append to the relevant sub-section rather than scattering notes elsewhere in the file.

---

## Agent Handoff Format

Every handoff between agents must include the following sections. The handoff is the contract that the next agent reads first; it must be self-contained.

```
### Handoff: <from-agent> → <to-agent> (phase <N>)

**What changed**
- One- to three-line summary of the intent and outcome of this work.

**Files changed**
- path/to/file1
- path/to/file2
- (use module-relative paths)

**What was intentionally not changed**
- Anything the receiving agent might expect to change but that was left alone, and why.

**Known risks**
- Anything the next agent should look at extra-carefully (perf, a11y, edge cases, hydration, race conditions).

**Validation commands run**
- `npm run lint` — pass/fail
- `npm run typecheck` — pass/fail
- `npm run format:check` — pass/fail
- `npm run build` — pass/fail
- `npm run test` — pass/fail
- `npm run test:e2e` — pass/fail (or not applicable)

**Open questions**
- Anything that needs a decision before the next step can land.

**Which agent should run next**
- Named agent (e.g. "Testing Agent for unit + integration coverage of the new slice").
```

Handoffs are appended to the phase's section in a `docs/reviews/REVIEW_LOG.md` file (or equivalent). The QA / Review Agent reads the full handoff chain when validating the phase.

---

## Blocker Rules

Three severities exist. They behave differently.

| Severity     | Meaning                                                                                                              | Effect on phase                                                                                  |
| ------------ | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| **Blocker**  | The phase cannot continue. There is a defect, missing state, or rule violation that must be fixed before approval.    | Phase is paused until resolved. Cycle of fix → test → re-review repeats until blockers clear.    |
| **Warning**  | The phase can continue, but only with explicit approval. A follow-up task is logged for it.                           | Recorded in `docs/reviews/REVIEW_LOG.md` with named owner + due-phase. Must be revisited before final phase.  |
| **Question** | Clarification is needed. No code change implied yet.                                                                  | Phase continues; the question is captured in the handoff so it doesn't get lost.                 |

Additional rules:
- **Devil's Advocate Agent cannot fix code directly.** It files blockers/warnings/questions against the responsible agent.
- **QA / Review Agent cannot approve a phase if any blocker remains unresolved**, regardless of which agent raised it (Testing / Code Review / Devil's Advocate / i18n).
- **User-visible issues are blockers, not warnings — and may never be carried forward.** Missing loading / empty / error states, broken accessibility, hardcoded user-facing strings, hardcoded theme values, broken responsive layouts, and broken user flows are all blockers. They cannot be downgraded to warnings or deferred to a future phase or release.
- **Accessibility floor (WCAG 2.2 AA — hard V1 requirement, decision 2026-07-06).** No phase can be approved while: a core user flow is not keyboard accessible; screen-reader basics are broken; or focus management is broken in any drawer, modal, menu, filter, cart, or checkout surface. These are blockers regardless of which agent finds them.
- **Warnings carried forward** must be cleared before the final build-validation phase (`docs/claude/IMPLEMENTATION_PLAN.md` Phase 17). Carrying a warning **past Phase 17 into a future release** requires **explicit sign-off from both Architect Agent and QA / Review Agent** plus a logged follow-up issue with an owner.
- **Every blocker names exactly one responsible agent** — no orphan items.
- **Every blocker has a single, testable acceptance criterion** so it's unambiguous when it's resolved.
- **Fix-attempt cap — escalate, don't thrash.** A single blocker may not be retried indefinitely. If the responsible agent cannot resolve it after **3 genuine, distinct fix attempts** (each implemented and re-tested), it must **stop** and file an **Escalation Report** rather than starting a 4th blind attempt. The item moves to **Blocked — escalated** and awaits a decision from the named decision-maker (Product / BA for requirements/scope, Frontend Architect for dependencies/architecture/tooling, QA / Review + Architect for a real bug with no in-scope fix). Format and decision routing are in `docs/claude/process/FEATURE_DELIVERY_WORKFLOW.md` §10. A user-visible blocker may not be silently dropped at escalation — it is either fixed or formally descoped with sign-off.
