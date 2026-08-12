# REVIEW_LOG.md

Single local source of truth for handoffs, review reports, escalations, and QA approvals — format defined in `docs/claude/AGENTS_PLAN.md` → "Review Log Location and Format". Each phase gets a `## Phase N — <Name>` block; append to the relevant `###` sub-section rather than scattering notes elsewhere. Statuses used here: in progress · changes requested · approved · Blocked — escalated.

## Phase 1 — Project Setup

### Requirements

- Track A; acceptance criteria = `docs/claude/IMPLEMENTATION_PLAN.md` Phase 1. (Landed before this log existed — recorded retroactively on 2026-08-12.)

### Handoff chain

- 2026-08-12 — retroactive note: T-001/T-002 scaffold landed in commit `949d687` (Next.js app shell: config, initial routes, `src/views/` placeholder). `typecheck`/`build` passed at the time; `lint`/`format:check`/`test` scripts did not exist yet (they arrive in Phase 2).

### Testing notes

- None yet — test infrastructure lands in Phase 7.5 (tasks T-045…T-047).

### Code review

- Approval status: pending — covered by the Phase 2 combined review (config-only phases batch their review at the phase boundary).

### Devil's Advocate review

- Not applicable (Track A — covered by the combined review).

### QA approval

- Final status: pending `/qa-gate 1` — will run together with Phase 2 completion, since Phase 1's validation gates depend on the scripts Phase 2 introduces.

### Escalations

- None.

## Phase 2 — Tooling Setup (ESLint, Prettier, EditorConfig)

Track A · Tasks T-003, T-004, T-005, T-007 (+ partial T-006) · Status: **approved** (combined review) — pending `/qa-gate 2` for phase close

### Requirements

- Acceptance criteria = `docs/claude/IMPLEMENTATION_PLAN.md` Phase 2. No BA document required (Track A — the phase block defines the requirements).
- Scope confirmed against `docs/claude/RELEASE_ROADMAP.md`: tooling only, nothing user-facing, no V2/V3 features pulled in.

### Handoff chain

- **2026-08-12 — main session → phase-reviewer (phase 2).**
  - **What changed:** ESLint 9 flat config with module-boundary + banned-package rules; Prettier config + ignore; 13 npm scripts; CI activated (scaffold self-skip removed, full env block, `permissions: contents: read`); VS Code workspace settings; `src/lib/env.ts` (Zod env contract, not yet wired).
  - **Files changed:** `eslint.config.mjs`, `.prettierrc`, `.prettierignore`, `.vscode/settings.json`, `.vscode/extensions.json`, `package.json`, `package-lock.json`, `.github/workflows/ci.yml`, `src/lib/env.ts`, `README.md`, `CLAUDE.md`, `src/app/page.tsx` (Prettier reflow only).
  - **What was intentionally not changed:** `next.config.mjs` (see T-006 decision below); `docs/**` (excluded from both ESLint and Prettier); the optional `husky`/`lint-staged` item from the Phase 2 file list.
  - **Known risks:** `test`/`test:e2e` are green no-op placeholders — CI reports success while running nothing until T-045/T-047.
  - **Validation:** `lint` pass · `typecheck` pass · `format:check` pass · `build` pass · `test` pass (placeholder) · `test:e2e` pass (placeholder).
  - **Which agent ran next:** `phase-reviewer` (combined review).

### Testing notes

- No automated tests added — the test stack does not exist until Phase 7.5 (T-045 Vitest, T-046 MSW, T-047 Playwright).
- Behaviour was verified empirically instead, with temporary fixtures that were deleted afterwards: cross-module deep import (alias **and** relative spelling) blocked, `modules → views` import blocked, view deep-importing a module blocked, barrel import allowed, own-module internal import allowed, any file under `src/pages/` fails lint, `axios`/`lodash` imports blocked, `no-undef` catches a typo in `next.config.mjs`, and `src/lib/env.ts` throws an actionable aggregated error when env is missing while parsing/coercing correctly when present.
- **Coverage deferred:** these boundary rules have no regression test. Worth a lint-fixture suite when the test stack lands (T-045).

### Code review

Combined review (Code Review + Devil's Advocate + i18n checklists) — first pass: **not approved**, 2 blockers, 6 warnings, 7 questions. i18n, a11y, theme-token, Redux/URL-state, API-layer, server/client-boundary and V1-removed-list checks were all **N/A** this phase (no UI, no message files, no store, no API layer). `__TODO__` inventory: 0 locale files, 0 placeholders.

- **B1 — dependency additions undocumented** (Universal Rule #5 requires reason + alternative in the log and README). → **Fixed:** `README.md` § "Dependency decisions" table + accepted-risk note; this entry is the log half (rationale: README → Dependency decisions).
- **B2 — planning docs still prescribed `eslint-config-next`**, which the shipped config deliberately does not use, leaving the named architecture authority describing a non-existent toolchain. → **Fixed:** `TECHNICAL_ARCHITECTURE.md` §17, `IMPLEMENTATION_PLAN.md` Phase 2, `TASK_BREAKDOWN.md` T-003 all reconciled with a dated decision note. `OPTIMIZATION_REPORT.md:70` deliberately left as the historical record that raised the question — confirmed correct on re-review (rewriting past review artifacts to match later outcomes would destroy the audit trail).

**Re-review (same day): approved.** All blockers cleared, no regressions found. The reviewer independently confirmed the `import/no-restricted-paths` semantics against the rule implementation: `except` resolves relative to `from` (giving `src/modules/<Owner>/index.ts`), and zone direction is correct — `target` matches the importing file, `from` matches the imported path.

Two findings the re-review added, both fixed before close rather than carried:

- **W1-residual — `MODULE_CONSUMERS` missed six `src/` layers** (`router`, `lib`, `mocks`, `models`, `styles`, `i18n`), so a future `src/router/guards.ts` could have deep-imported `modules/Auth/helpers/...` unchecked. Exposure was zero (none of those directories exist yet), but the list is now enumerated in full from `TECHNICAL_ARCHITECTURE.md` §3 and verified with a `src/router` fixture: deep import blocked, barrel import clean.
- **Doc drift** — `IMPLEMENTATION_PLAN.md` Phase 2 still offered `no-restricted-imports` patterns as an equivalent alternative for module boundaries. Corrected: they match literal specifiers and miss relative reach-arounds, so they are not equivalent.

Also noted and applied: `NEXT_PUBLIC_IMAGE_CDN` now normalizes `''` → `undefined` via `.transform()`, so consumers test "unset" one way rather than two.

**Open judgment call for the Architect role (not a rule violation):** the current zones permit `src/shared` → `@/modules/<X>` barrel imports. Strict layering would arguably forbid `src/shared` from importing modules at all (it sits below them). Left permissive for now.

### Devil's Advocate review

Not run separately — Track A merges it into the combined review above. The outward checks it contributed (scope vs roadmap, over/under-engineering, dependency justification, security posture) produced B1, W1 and W3.

### Decisions recorded

- **ESLint composition (2026-08-12).** `eslint-config-next` is **not** used. At the pinned 15.5.x it ships only a legacy eslintrc config + `@rushstack/eslint-patch` with no native flat export, so consuming it would require the `FlatCompat`/`extends` bridge that `IMPLEMENTATION_PLAN.md` Phase 2 explicitly forbids. Replaced by `@next/eslint-plugin-next` (native `configs.recommended` + `configs['core-web-vitals']`) plus explicit `eslint-plugin-react`, `eslint-plugin-react-hooks`, `eslint-plugin-jsx-a11y`, `eslint-plugin-import`. Same rule coverage, no legacy bridge. Approved by: maintainer (Architect role).
- **Next.js patch bump 15.5.20 → 15.5.23 (2026-08-12).** Security: clears 8 high-severity advisories (App Router / Server Actions SSRF, cache confusion, DoS, endpoint disclosure). Patch-level, no API change.
- **Module boundaries enforced on resolved paths.** `import/no-restricted-paths` zones replaced the specifier-pattern approach, because specifier patterns match literal text and silently miss relative reach-arounds (`../../Cart/components/X`). `no-restricted-imports` is now reserved for banned packages, `src/pages/`, and the stale `_ds` design system.
- **`docs/**` excluded from ESLint and Prettier.** `docs/design/novatech/**` is a vendored design-tool export (formatting it rewrote 6,785 lines of generated HTML); `docs/claude/**` are hand-authored spec documents whose diffs should reflect decisions, not formatter churn. Root-level `README.md` / `CLAUDE.md` remain formatted.
- **All dependency reasons + alternatives:** `README.md` § "Dependency decisions".

### Carried-forward warnings

| ID | Warning | Owner | Due phase |
| --- | --- | --- | --- |
| W2 | `test` / `test:e2e` are no-op placeholders; CI reports success while running nothing. | Testing Agent | Phase 7.5 (T-045 → `vitest run`, T-047 → `playwright test`) |
| W3 | 3 high-severity advisories remain (`postcss`, `sharp`) — transitive deps pinned inside Next.js, fixable only by the breaking Next 16 major. Assessed low practical risk: postcss processes first-party CSS at build time only; sharp's libvips CVEs need untrusted image input, while V1 ships inline SVG with `images.remotePatterns: []`. `nanoid` was cleared without `--force`. | Architect role | Phase 17 |
| W6 | T-006 incomplete — `src/lib/env.ts` exists and is verified, but nothing imports it, so no validation executes yet. | Architect role | Phase 3 |

W1-residual was raised at re-review and **fixed in-phase**, so it is not carried. Per the Blocker Rules, W2/W3/W6 must all clear before Phase 17.

### Open decision — T-006 wiring

T-006's Files list says "`next.config.mjs` — import `env` at startup", which is **not literally implementable**: Node cannot import a `.ts` module from `.mjs`. Not treated as a blocker (no Phase 2 acceptance criterion depends on it, and `IMPLEMENTATION_PLAN.md` already assigns `src/lib/env.ts` to Phase 3). Options for the maintainer:

1. **Do nothing extra (recommended).** `src/api/http.ts` already does `import { env } from '@/lib/env'` per `TECHNICAL_ARCHITECTURE.md` §5.1, and the RSC/prerender graph executes during `next build` — so that import alone makes the build fail on invalid env, and the `next.config` import is redundant. Cost: none. Risk: validation starts only once the API layer lands (Phase 6).
2. **Rename to `next.config.ts`** (natively supported in Next 15) and import `./src/lib/env` relatively. Earliest possible failure point. Cost: three task manifests name `next.config.mjs`; the `@/` alias may not resolve in the config loader.
3. **Validate in `instrumentation.ts`.** Runs at server startup, but not during `next build`.

### QA approval

- Final status: pending `/qa-gate 2`.

### Escalations

- None. No blocker required more than one fix attempt (cap: 3).
