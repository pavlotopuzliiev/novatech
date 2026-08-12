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

## Phase 3 — Theme, Global Styles, styled-components SSR

Track **B** (full ceremony — design-system foundation) · Tasks T-010 … T-016 (partial) · Status: **approved** (both reviews + QA gate)

> **Change freeze.** The outward approval is explicitly conditional on nothing further changing under `src/styles/**`, `src/shared/**` or `src/views/StyleGuide/**` before the QA gate — the focus-ring failure was invisible to both axe and source review, so any further edit requires re-measuring the built CSS. Carried warnings are therefore **not** to be opportunistically fixed in this phase.

### Requirements

- `docs/requirements/phase-3-design-system.md` — user stories, acceptance criteria (written before implementation), business rules, edge cases, QA scenarios, and a table of known gaps in the source design documents.
- Definition of Ready: 8/8 checklist items drafted; **pending maintainer sign-off** on the `styled-components` dependency and the three scope decisions below.

### Decisions recorded (2026-08-12, maintainer)

- **Primitive set for Phase 3** = the `IMPLEMENTATION_PLAN.md` list (Button, Input, Card, Badge, Skeleton) plus the theme/GlobalStyle/registry/typed-augmentation foundation. `TASK_BREAKDOWN.md` Phase B lists a larger set; the two docs disagreed. **Toast and Modal deferred to Phase 4**, where `Drawer` needs the same focus-trap / Escape / focus-return / scroll-lock machinery — building the overlay a11y surface once instead of twice. Select, Textarea, Tag, Avatar, Chip, Checkbox, Radio, RangeSlider, QuantityStepper and Rating are deferred until their first real consumer, so their APIs are designed against a use rather than guessed.
- **No `warning` / `info` semantic colors invented.** `DESIGN_TOKENS.md` defines only `success` and `danger`. Order-status "shipped" reuses `gold.400` and "processing" reuses `text.muted`, per `DESIGN_IMPLEMENTATION_BRIEF.md` §3. Adding brand colors no designer approved was rejected.
- **`Tooltip` dropped from V1.** It has no visual spec in any design document (no colors, sizes, offsets, or delays), and its only named use — social sign-in — is on the V1-removed list, `RELEASE_ROADMAP.md` §6.5. Reinstating it is a scope change, not a bug fix.

### Handoff chain

- **2026-08-12 — main session → phase-reviewer + devils-advocate (phase 3).**
  - **What changed:** `theme.ts` (full NovaTech token set, canonical scales, `mq` helpers, keyframes), `GlobalStyle.ts`, `registry.tsx` (SSR registry + `StyleProvider`), `shared/theme/typed.ts`, five primitives (Button, Input, Card, Badge, Skeleton), root layout wiring with `next/font` (Cyrillic subsets), and a temporary `src/views/StyleGuide` demo surface.
  - **Intentionally not changed:** `src/lib/env.ts` remains unwired (T-006 still open); Toast/Modal/Tooltip and the remaining primitives are out of scope per the recorded decisions.
  - **Validation:** lint · typecheck · format:check · build · test (placeholder) all pass.

### Testing notes

- No automated tests — the stack lands in Phase 7.5 (T-045/T-047). Verified manually instead:
  - **SSR/no-FOUC:** `curl` on the production build shows `data-styled` tags containing literal token values (`#08080A`, `#141317`, `#F6F1E4`, the full gold gradient), so styles ship with the document.
  - **axe** (wcag2a/2aa/21a/21aa/22aa/best-practice): **0 violations, 33 passes**, in default and input-error states, before and after the fix round.
  - **Keyboard:** focus ring measured live per variant; disabled excluded from tab order; loading button retains focus.
  - **Contrast:** every `colors.text.*` pair measured against `pageBase`/`surface`; control boundaries measured for SC 1.4.11.
- **Coverage deferred → Phase 7.5:** `Input` label/`aria-describedby`/`aria-invalid` composition, `Button` loading/disabled semantics, `Skeleton` reduced-motion. These are exactly the contracts that regressed easily during this phase.

### Code review

**Track B step 6 (`phase-reviewer`, inward) — first pass: not approved, 6 blockers.** All fixed:

- **B1 Button radius was `md` (10px), design specifies pill.** Verified independently: `DESIGN_TOKENS.md` §4 assigns `radii.pill` to "Buttons, chips, pills, badges", and the prototype uses `border-radius:999px` 51 times. → now `radii.pill`.
- **B2 User-facing text below the 12px floor** this phase itself set (Badge, Input help + error at 11px). → all raised to `fontSize.sm`.
- **B3 Hardcoded visual values** — inline `style={{}}` in StyleGuide, `700ms` spinner, control heights, skeleton sweep width. → new `sizes` token group + `motion.duration.spin`; grep for `style={{`, hex, and `ms` outside `theme.ts` now returns only explanatory comments.
- **B4 Input boundary failed SC 1.4.11** — `line.control` measured **1.37:1** against the field fill (3:1 required), and the fill itself is 1.04:1 against the page, so the only form control in the system was effectively invisible to low-vision users. No existing `line.*` token could reach 3:1. → added `line.controlContrast` `rgba(255,255,255,.36)`, the lowest alpha clearing 3:1 against both the fill (3.31:1) and the card surface (3.18:1). Error state now uses `state.danger`.
- **B5 Button never exposed `aria-disabled`, and `loading` dropped focus** — the native `disabled` attribute on a focused button throws a keyboard user back to `<body>` mid-submit. → `loading` now uses `aria-disabled` + `aria-busy` and stays focusable, with the click handler blocking the action; `disabled` keeps the native attribute plus `aria-disabled`.
- **B6 `styled-components` had no dependency record.** → added to `README.md`, including why `@types/styled-components` is deliberately not installed (v6 ships its own types; the v5 package would conflict with the module augmentation).

### Devil's Advocate review

**Track B step 7 (`devils-advocate`, outward) — first pass: not approved, 4 blockers.** Two overlapped with the inward pass (11px text, hardcoded values). The other two:

- **B1 Keyboard focus was invisible on the `primary` and `gold` CTAs.** The inverted dark ring was correct in colour but the global `outline-offset: 2px` drew it *outside* the button, onto the near-black page — **1.09:1**. axe does not test focus indicators, and my own earlier check verified the ring's colour but not where it landed. → ring is now inset (`outline-offset: -4px`), measured at **16.35:1** against the ivory fill. This would have shipped into every Add-to-cart and the checkout CTA.
- **B2 `text.subtle` and `text.muted2` are sub-AA for normal text** (3.12:1 and 4.32:1 on `pageBase`, worse on `surface`), yet `DESIGN_TOKENS.md` §1.2 assigns them to captions, footer legal, metadata, and the VAT hint — all normal-size text. Same defect class as the placeholder bug already fixed this phase. → both re-scoped in `theme.ts` to large-text/decorative use with the reasoning inline; captions and legal copy must use `text.muted`. **`DESIGN_TOKENS.md` §1.2 still needs the same amendment — carried below.**

Upheld on challenge: reusing `gold.400` for the "shipped" order-status pill does **not** breach the gold rule — "once per view" governs the foil gradient fill, not gold text on a tinted hairline (measured 8.49:1). Dropping `Tooltip` also upheld.

### Decisions recorded (2026-08-12, maintainer)

- **Primitive set for Phase 3** = the `IMPLEMENTATION_PLAN.md` list (Button, Input, Card, Badge, Skeleton) plus the theme/GlobalStyle/registry/typed-augmentation foundation. `TASK_BREAKDOWN.md` Phase B lists a larger set; the two docs disagreed. **Toast and Modal deferred to Phase 4.** Select, Textarea, Tag, Avatar, Chip, Checkbox, Radio, RangeSlider, QuantityStepper and Rating deferred until their first real consumer.
- **No `warning` / `info` semantic colors invented.** Order-status "shipped" reuses `gold.400`, "processing" `text.muted`.
- **`Tooltip` dropped from V1** — no visual spec exists, and its only named use is on the V1-removed list.

### Implementation additions to the token set

Each is an addition to `DESIGN_TOKENS.md`'s values and needs design sign-off:

| Token | Why |
| --- | --- |
| `colors.line.controlContrast` `rgba(255,255,255,.36)` | Nothing in the `line.*` scale reaches the 3:1 required for control boundaries (SC 1.4.11). |
| `colors.ivoryHover` `#C7BFA8` | `Button primary:hover` was using a *text* token as a surface fill. |
| `colors.line.dashed` | Specified in `DESIGN_TOKENS.md` §1.5 but omitted from the first transcription; needed by empty states. |
| `sizes` group | No size scale exists in the design docs; without it control heights and widths get re-typed as literals in every component. |
| `colors.line.controlContrastOn` `rgba(255,255,255,.5)` | Hover boundary. Must be brighter than the resting one — the first fix left hover on `line.controlOn` (.14), which *dropped* contrast to 1.47:1 and re-created the defect on hover. |
| `motion.duration.spin` `700ms` | §8.3 defines the `spin` keyframe but no duration. |

### Accepted literal values (not token categories)

Recorded so the "no hardcoded visual values" grep is not re-litigated in later phases. Everything else resolves from the theme:

`1px` / `2px` hairline and outline widths · `translateY(1px)` press nudge · `-4px` focus-ring inset · `10px` scrollbar width · `0.001ms` reduced-motion overrides (the documented `!important` exception) · `Skeleton` demo dimensions in `StyleGuide` · `60ch` measure on the lede.

### Design-token amendment landed this phase

`DESIGN_TOKENS.md` §1.2 was amended (not just annotated) because Phase 4's footer legal row is the first consumer, and the token doc is what an implementer reads before `theme.ts` — a warning falling due in the same phase as the defect would not have prevented it. `text.subtle` and `text.muted2` were re-scoped away from caption / footer-legal / VAT-hint / metadata roles, which now point at `text.muted`. **Hex values are unchanged** — a role re-scope, not a colour re-pick; choosing a dimmer informational tone that still clears 4.5:1 remains open as a design decision.

### Carried-forward warnings

| ID | Warning | Owner | Due phase |
| --- | --- | --- | --- |
| ~~W-A~~ | ~~`DESIGN_TOKENS.md` §1.2 sub-AA text roles.~~ **Closed in-phase** — the outward reviewer correctly argued a Phase 4 due date could not prevent a Phase 4 defect. §1.2 amended; see above. | — | closed |
| W-I | `radii` role conflict: §4 assigns `pill` to "Buttons, chips, pills, badges" but also `lg 12px` to "Input, **secondary buttons**, dropdown menu". All four Button variants currently use `pill`. Needs one line of confirmation so the secondary variant is not re-litigated later. | Design System | before Phase 4 |
| W-J | Enter pressed inside a text field submits a form without touching the submit button, so `Button`'s in-flight guard is bypassed. Each form needs its own `onSubmit` guard. | Feature Module (Auth/Checkout) | Phase 12 |
| W-K | Fixed display sizes from `DESIGN_TOKENS.md` §2.3 (`authTitle` 26px, `pdpPrice` 30px, `orderPlaced` 32px) have no home — `fontSize` tops out at 24 and `display` holds only h1/h2/hero/pdpTitle. | Design System | Phase 10 |
| W-L | `theme.focus` hardcodes `#E4C45C` / `#15140f` rather than composing `gold[400]` / `text.onGold`, so moving a brand value would silently not move the focus ring. Deliberately **not** fixed in-phase — see the change freeze above. | Design System | Phase 17 |
| W-B | Overlay a11y machinery (focus trap, Escape, focus return, scroll lock) has no owner in `src/shared/`, yet Drawer (Ph 4), FilterDrawer (Ph 9) and CartDrawer (Ph 11) all need it and modules may not import each other. Phase 4's scope and track need restating before it begins. | Frontend Architect | before Phase 4 |
| W-C | 207KB of fonts preloaded on every route — both families × Latin, Latin-ext **and** Cyrillic, so `/en` pays for Cyrillic. Fix with per-locale loading once Phase 5 lands routing. | Frontend Architect | Phase 5 |
| W-D | `StyleGuide` is mounted at `/` with hardcoded English and is not removed until Phase 8 — but Phase 5 adds locale routing first, so `/uk` would serve untranslated content in between. Remove or move behind a dev-only route by the Phase 5 QA gate. | Frontend Architect | Phase 5 |
| W-E | `Button size="sm"` is 36px; mitigated by a `pointer: coarse` bump to 44px, but the desktop visual remains below the 44px guidance. | Design System | Phase 4 |
| W-F | No automated tests for any primitive; T-045's criteria do not require backfilling `src/shared/ui`. | Testing | Phase 7.5 |
| W-G | `import/no-named-as-default` disabled repo-wide rather than scoped to styled-components importers. | Frontend Architect | Phase 4 |
| W-H | `Badge` has no `delivered`/`shipped`/`processing` variants, so Phase 13 must extend it rather than fork an `OrderStatusPill`. | Design System | Phase 13 |

### Review outcomes

- **Code review (inward): approved** after two fix rounds. Six blockers filed, all cleared. Round two caught a regression inside my own round-one fix — the Input hover state still dropped the boundary to 1.47:1 and erased the error colour — which is a fair argument for why the "re-review scoped to filed blockers" step exists.
- **Devil's Advocate (outward): approved** after two fix rounds. Four blockers filed, all cleared. It found the phase's most serious defect (invisible focus ring on the primary and gold CTAs) and successfully changed an implementation decision, moving the `DESIGN_TOKENS.md` amendment from a carried warning into this phase.
- Neither reviewer could approve its own findings; both verified the fixes against the **built CSS**, not the source.

### QA approval

`/qa-gate 3` — 2026-08-12. **Final status: approved.**

**Preconditions:** phase section present with both review reports · no open blockers (both reviews approved) · `__TODO__` count 0 (`src/i18n/` does not exist until Phase 5).

**Acceptance criteria — `IMPLEMENTATION_PLAN.md` Phase 3, all verified by running the built app, not by reading code:**

| # | Criterion | Result |
| --- | --- | --- |
| 1 | Demo page renders without FOUC on hard refresh | **PASS** — 26 `data-styled` tags in the SSR payload carrying literal token values (`#08080A`, `#141317`, `#F6F1E4`, the full foil gradient). Styles ship with the document. |
| 2 | Theme values typed inside styled callbacks | **PASS** — a probe file proved both directions: real tokens resolve with literal types, and an invented token (`text.doesNotExist`) is rejected by the compiler. |
| 3 | Values match `DESIGN_TOKENS.md`, not the stale casinoshka DS | **PASS** — no `#11261C` in `src/`; zero import statements referencing `_ds` (the single grep hit is prose in a comment warning against it); ESLint blocks it independently. |

**Requirements-doc criteria (§5) beyond the plan's three:** canonical `fontSize` and `radii` scales match the mandated sets byte-for-byte · `mq.up/down/only` verified including the `wide` tail and the exclusive `down` boundary · `space(2,4)` → `'8px 16px'` · Cyrillic subsets emitted (13 font files) · reduced-motion rules present in shipped CSS with the skeleton shimmer and card lift both opting out.

**Validation commands:** `lint` · `typecheck` · `format:check` · `build` · `test` · `test:e2e` — all green. `test`/`test:e2e` remain placeholders (T-045/T-047); this criterion means "the placeholder exits 0", not "unit tests exist".

**Accessibility — WCAG 2.2 AA hard gate:**

- **axe: 0 violations, 33 passes.** One `incomplete` (`color-contrast`, gradient background) resolved by hand: the checkout label `#1A1206` measures 13.37 / 8.81 / **5.09**:1 across the three foil stops — worst case above the 4.5:1 normal-text bar.
- **Focus visible on all 9 tabbable elements**, none with `outline: none`. Rings measured against their true adjacent colour: ivory variants 16.35:1 (inset), dark-surface variants 11.77:1, gold **5.07:1 worst-case** against the foil stops. A naive audit reports 1.14 for the gold button because a gradient background makes `backgroundColor` transparent — measurement artifact, not a defect.
- **No keyboard traps:** natural DOM tab order, no positive `tabindex`, no overlays in this phase.
- **Disabled vs loading behave differently and correctly:** "Unavailable" is natively disabled and out of the tab order; "Saving" stays focusable with `aria-disabled` + `aria-busy`.
- **Control boundaries (SC 1.4.11):** input resting 3.31 · hover 5.36 · error 4.91 · error+hover 4.91 — every state above 3:1, and hover brightens rather than dims.
- Semantics: `main` landmark present, heading order h1 → h2 → h3 with no skips, 4 skeletons `aria-hidden`, error text in a `role="alert"` region with `aria-invalid` and a resolving `aria-describedby`.

**No user-visible defects.** Carried warnings are approved to carry per the table above; none is user-visible, and all have a named owner and due phase. **W-B** (overlay a11y primitive ownership) and **W-D** (StyleGuide on the public route past Phase 5) come due next and should be settled before Phase 4 begins.

### Escalations

- None. Every blocker was resolved within the 3-attempt cap (B4 took two; all others one).
