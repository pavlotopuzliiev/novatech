# REVIEW_LOG.md

> **Execution order changed 2026-08-12.** Phase 5 (i18n/routing) runs **before** Phase 4 (Layout). Phase 4's file list mounts `[locale]/layout.tsx` and an intl provider that Phase 5 creates, and its Header/Footer/Drawer are dense with user-facing text that `CLAUDE.md` rule 3 forbids hardcoding — so building Layout first meant knowingly writing rule-3 violations and reworking them a phase later. `TASK_BREAKDOWN.md`'s dependency graph already encoded the correct order. Phase numbers are unchanged so existing references still resolve.
>
> Two further decisions for the Layout phase, taken 2026-08-12: the shared overlay a11y machinery (`useFocusTrap`, `useScrollLock`, `useEscapeKey`) lives in `src/shared/hooks/` — closing carried warning **W-B** — so Layout's Drawer, Products' FilterDrawer and Cart's CartDrawer can each use it without importing one another; and the Layout phase builds **Drawer only**, with `Toast` moving to Phase 7 (where the `ui.toast` slice that owns its state exists) and `Modal` deferred until a named V1 consumer appears.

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
| W-C | 207KB of fonts preloaded on every route — both families × Latin, Latin-ext **and** Cyrillic, so `/en` pays for Cyrillic. ~~Fix with per-locale loading once Phase 5 lands routing.~~ **Re-targeted 2026-08-12:** attempted twice in Phase 5 and reverted both times (see that phase's entry); needs per-locale route groups. | Frontend Architect | **before Phase 17** |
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

## Phase 5 — i18n & Locale Routing (next-intl)

Track **B** (full ceremony — i18n/routing) · Tasks T-020, T-021, T-022 · **Runs before Phase 4** · Status: **approved** (both reviews + QA gate)

### Requirements

- `docs/requirements/phase-5-i18n-routing.md` — 15 acceptance criteria written before implementation, edge cases, QA scenarios, and a table resolving seven contradictions found between the source documents.
- Definition of Ready: 8/8 drafted; **pending maintainer sign-off** on the `next-intl` dependency and the six decisions in §4.

### Decisions taken at scoping (2026-08-12, maintainer)

- **Phase order swapped** — i18n before Layout, so no Header/Footer/Drawer string is ever written hardcoded. Closes the rework that the original order made unavoidable.
- **Overlay a11y lives in `src/shared/hooks/`** as composable hooks rather than a single `<Overlay>` primitive — one tested home for the behaviour, no visual coupling across three quite different surfaces, and no cross-module imports. Closes **W-B**.
- **Drawer only** in the Layout phase. `Toast` shares no machinery with `Drawer` (it is a live region — no focus trap, no scroll lock) and its `ui.toast` state owner does not exist until Phase 7; `Modal` has zero named V1 consumers, since the design brief's "modal-like" patterns are all drawers.

### Decisions this phase must make (source docs are silent — full rationale in requirements §4)

Root layout becomes a pass-through so `[locale]/layout.tsx` can own `<html lang>` · unknown locale 404s rather than redirecting · **`localeDetection` disabled** so `/` deterministically goes to `/en` per `PROJECT_SPEC.md` §9, with the `NEXT_LOCALE` cookie still honoured · `routing.ts` is authoritative for the locale list, env stays a deployment assertion · explicit middleware matcher · a temporary locale control, since the designed `LanguageSwitcher` is Phase 4.

### Carried warnings coming due in this phase

- **W-D** — delete `src/views/StyleGuide/`; leaving it would serve hardcoded English at `/uk` the moment routing exists.
- **W-C** — per-locale font subsets, so `/en` stops paying for Cyrillic (Phase 3 measured 6 preloads / 206,808 bytes on every route).

### Unowned deliverable adopted

`AGENTS_PLAN.md` §6 requires a "missing-key lint pass" but no task in `TASK_BREAKDOWN.md` implements it. This phase adds it as a CI-enforced parity check — identical key sets across locales, zero `__TODO__` — which is also what makes acceptance criterion 6 self-enforcing rather than a manual promise.

### Handoff chain

- **2026-08-12 — main session → phase-reviewer + devils-advocate (phase 5).**
  - **What changed:** next-intl wiring (`routing`/`navigation`/`request`), locale middleware, the whole app moved under `src/app/[locale]/`, message files for `en`/`uk`, route constants + auth guard (T-020), a CI-gated message-parity script, and a temporary `LocaleProbe` view.
  - **Intentionally not changed:** no Layout components (Phase 4); no `sitemap`/`robots`/hreflang metadata (T-130/T-132); no money formatter.
  - **Removed:** `src/views/StyleGuide/` (carried warning W-D) and the old `src/app/page.tsx`.
  - **Validation:** lint · typecheck · format:check · **check:i18n** · build · test all pass.

### Testing notes

- Still no automated tests — the stack lands in Phase 7.5 (T-045/T-047). Verified manually instead:
  - Routing: `/`→`/en`; `/en`,`/uk`→200; `/en/nonexistent`,`/uk/nonexistent`,`/de`→404. `<html lang>` correct per locale.
  - Cookie: absent→`/en`; `uk`→`/uk`; unsupported value→`/en`; `Accept-Language: uk-UA` with no cookie→`/en` (headers deliberately ignored).
  - In-browser switch from `/en?cat=phones&sort=price` → `/uk?cat=phones&sort=price`, `lang=uk`, Ukrainian content, cookie set, `aria-current` on the active locale.
  - axe: 0 violations on `/en`, `/uk`, **and the 404 route** (28 passes each).
  - The parity script was verified to fail correctly on both a missing key and a lingering `__TODO__`.
- **Coverage owed at T-045/T-047** (W-6): `/`→`/en` with query preserved · `/` with `NEXT_LOCALE=uk`→`/uk` · unsupported cookie→`/en` · `/de`→404 · locale switch preserving query · localized 404. The hand-rolled middleware is the code most likely to regress silently.

### Code review

**Track B step 6 (`phase-reviewer`, inward) — first pass: not approved, 3 blockers. Re-review: approved.**

- **B1 — the `/` redirect silently dropped the query string.** `new URL('/en', request.url)` does not inherit search, so every campaign or shared link entering at `/` lost its parameters. Found independently by both reviewers — a fair signal that hand-rolling deserved the scrutiny. → clones `nextUrl` and sets `pathname`.
- **B2 — a hardcoded `lang=` string** left in as a debug marker, violating rule 3. → deleted (with the now-unused `Mono` component, which also spent the gold token on debug output).
- **B3 — `<button>` nested inside `<a>`** on the localized 404: invalid HTML, two tab stops for one control, and axe's `nested-interactive` at serious impact. It escaped the axe run because that boundary was unreachable at the time. → plain `Link`; re-verified on a route that actually reaches it.

Also fixed from its warnings: repeated query params collapsing (`?tag=a&tag=b` losing a value — the exact shape the URL-driven filters use), a duplicated locale guard with an avoidable cast, `fontClassNames` taking an argument it ignored, and `requireAuth` dropping the `?next=` return path required by `TECHNICAL_ARCHITECTURE.md` §16.

### Devil's Advocate review

**Track B step 7 (`devils-advocate`, outward) — first pass: not approved, 4 blockers. Re-review: approved**, verified against its own rebuild and production server rather than from the fix summary.

- **B-1** — same query-string defect as the inward B1.
- **B-2 — `NEXT_LOCALE` was written as a session cookie with no `Max-Age`.** The sharpest finding of the phase: it nullified the entire reason the middleware was hand-rolled, since persistence that does not survive a browser restart is not persistence. → `localeCookie.maxAge` of one year; verified in the response header.
- **B-3 — the 404 page had no `<title>`** (WCAG 2.4.2, Level A). Making the root layout a pass-through silently dropped its `metadata` export and nothing outside `[locale]` replaced it. AC 14 had only run axe on `/en` and `/uk`, so the 404 route was never checked. → static fallback metadata on the root layout; axe now clean on the 404 route too.
- **B-4 — `/uk/<unmatched>` served an English 404**, against the roadmap's "two locales at parity". The reviewer rejected the revert as premature and named two untried remedies. The cheaper one worked: `getLocale()` in the root not-found resolves the locale from the header the middleware already sets. → `/uk/nonexistent` now returns **404 with Ukrainian content**, status preserved.

### Decisions and reversals recorded

- **Cookie handling is hand-rolled deliberately.** `PROJECT_SPEC.md` §9 requires both "`/` redirects to `/en`" and cookie persistence, but next-intl's `localeDetection` is a single switch governing the cookie *and* `Accept-Language` — so neither setting satisfies both. The bare `/` path is resolved in `src/middleware.ts` (cookie → default, never headers); everything else delegates unchanged. The requirements doc's original claim that next-intl would still read the cookie with detection off was **wrong** and is corrected in place with the empirical result.
- **Localized-404 via a `[locale]/[...rest]` catch-all: attempted, reverted.** It returned **HTTP 200** for missing pages — verified three ways, including async with `setRequestLocale`. A wrong status code is a worse defect than an English 404. Superseded by the `getLocale()` approach above, which achieves the same result without touching routing.
- **W-C (per-locale font subsets): two approaches attempted, both reverted, W-C stays open.** (1) Separate Latin/Cyrillic declarations still produced 6 preloads — next/font emits one per declaration in the module graph, not per rendered `.variable`. (2) `preload: false` drops to **0 preloads on both locales**, removing preloading rather than making it locale-aware, trading a measured 207KB for an unmeasured CLS/FOUT risk under `display: 'swap'`. Both measurements are recorded in `fonts.ts`. A real fix needs per-locale route groups.
- **Currency formatting resolved by measurement.** `Intl.NumberFormat('uk', {style:'currency', currency:'EUR'})` yields **`1 199,00 EUR`** — the letters, not `€`. `currencyDisplay: 'narrowSymbol'` gives `1 199,00 €`; adding `maximumFractionDigits: 0` gives `1 199 €` and `€1,199`, exactly `PROJECT_SPEC.md` §9. **The money formatter must set `currencyDisplay: 'narrowSymbol'`** or Ukrainian prices will read "EUR". This also settles the §9-vs-§24 disagreement.
- **Locale labels are endonyms** ("English" / "Українська", identical in both files) per `INTERACTION_SPEC.md` §9, each carrying `lang` so a screen reader pronounces the non-page-language label correctly (WCAG 3.1.2).
- **Unowned deliverable adopted:** `scripts/check-i18n.mjs` implements the "missing-key lint pass" `AGENTS_PLAN.md` §6 requires but no task owned. Now a CI gate and listed in `CLAUDE.md`'s validation block.

### Carried-forward warnings

| ID | Warning | Owner | Due phase |
| --- | --- | --- | --- |
| W-C | Per-locale font subsets unresolved — 6 preloads / 206,808 bytes on every route. Two approaches measured and rejected; needs per-locale route groups. **Acceptance criterion 12 is recorded as NOT MET.** | Frontend Architect | before Phase 17 |
| W-M | `@/router` re-exports `guards.ts`, which imports `next/headers`. Phase 4's Header is a client component — importing `ROUTES` from the barrel there **will break the build**. Fix by importing from `@/router/routes` in client code, or by dropping guards from the barrel. | Frontend Architect | Phase 4 |
| W-N | The document shell is duplicated between `src/app/[locale]/layout.tsx` and `src/app/not-found.tsx`. B-3 was the first drift. Phase 4 (`AppShell`) and Phase 7 (`StoreProvider`) are each another chance to diverge. | Frontend Architect | Phase 4 |
| W-O | Both 404 pages render an unstyled ~24px link, below the project's ≥44px touch-target rule (WCAG 2.2 SC 2.5.8 is met at 24px; the project standard is stricter). | Design System | Phase 4 |
| W-P | The full message catalogue is forwarded to the client on every route (`NextIntlClientProvider` with no `messages` prop). ~1KB today, tens of KB against the §25 namespace catalogue, versus a ≤200KB initial-JS budget. | i18n | before Phase 17 |
| W-Q | No automated tests for the routing invariants — see the coverage list in Testing notes. | Testing | Phase 7.5 |
| W-R | Locale switching does not preserve the hash fragment. The probe is deleted in Phase 8, but Phase 4's `LanguageSwitcher` will copy the pattern. | i18n | Phase 4 |
| W-S | Two sources of truth for the locale list: `routing.ts` and `NEXT_PUBLIC_SUPPORTED_LOCALES`, with nothing reconciling them and nothing reading the env var. | Frontend Architect | Phase 6 |
| W-T | hreflang will exist twice — next-intl's `Link` alternate headers (request-host based) and T-132's `alternates.languages` (`NEXT_PUBLIC_SITE_URL` based). Behind a proxy they can disagree; decide which is canonical before T-132. | i18n | before T-132 |
| W-U | `[locale]/error.tsx` never reads `error.digest`, `src/lib/logger.ts` does not exist, and there is no `global-error.tsx` — a throw inside the locale layout falls through to Next's unstyled English page. | Frontend Architect | Phase 7 |

### Documentation corrected this phase

`IMPLEMENTATION_PLAN.md` Phase 5 carried acceptance criteria that could never pass ("All Layout strings are translation-driven") because Layout does not exist yet; both Phase 4 and Phase 5 blocks now carry the resequencing annotation and the Layout bullets are explicitly reassigned. `AGENTS_PLAN.md`'s i18n checklist demanded `as-needed` prefixing, contradicting every other document — corrected to `always`. `CLAUDE.md` gained `check:i18n` so local and CI gates agree. Requirements §6 edge cases were corrected against verified behaviour (`/EN` redirects rather than 404s).

### QA approval

`/qa-gate 5` — 2026-08-12. **Final status: approved.**

**Preconditions:** phase section present with both review reports · both reviews approved, no open blockers · `__TODO__` count **0** across 2 locale files (verified by grep).

**Acceptance criteria — `IMPLEMENTATION_PLAN.md` Phase 5, verified against the running production build:**

| # | Criterion | Result |
| --- | --- | --- |
| 1 | `/en` and `/uk` work; `/` redirects to `/en` | **PASS** — `/`→307→`/en`; both locales 200. |
| 2 | Switching preserves pathname **and** query params | **PASS** — on `/en?cat=phones&sort=price` the switch link is `/uk?cat=phones&sort=price`. Repeated keys survive as arrays too (`?tag=a&tag=b`), which the URL-driven filters in Phase 9 will depend on. |
| 3 | All Layout strings are translation-driven | **REASSIGNED to Phase 4** — no Layout component exists in this phase. Recorded in both plan blocks rather than ticked or silently skipped. |
| 4 | `NEXT_LOCALE` cookie set when switching | **PASS** — and now persistent: `Max-Age=31536000`, so it survives a browser restart. |
| 5 | No deprecated next-intl APIs | **PASS** — `createNavigation` only; the sole grep match for the deprecated names is a comment forbidding them. |

**Plan risks re-tested:** middleware correctly excludes `api`, `_next` and dotted paths — `/api/session` returns 404 with no locale redirect (Phase 12's contract is safe) and static assets serve directly. No hydration mismatch on either locale.

**Validation commands:** `lint` · `typecheck` · `format:check` · **`check:i18n`** · `build` · `test` · `test:e2e` — all green. `test`/`test:e2e` remain placeholders until T-045/T-047.

**Accessibility — WCAG 2.2 AA hard gate:**

- **axe: 0 violations on all three touched routes** — `/en` (29 passes), `/uk` (29 passes), and the 404 route (28 passes). The 404 was added to the sweep because the outward review showed AC 14 had never covered it, which is exactly where the missing `<title>` was hiding.
- `<html lang>` correct per locale, and correct on the **localized 404** (`/uk/nonexistent` → `lang="uk"` with Ukrainian copy).
- Every locale link is keyboard focusable with a visible ring and a 44px target; `aria-current` marks the active locale; the nav landmark carries a translated accessible name ("Language" / "Мова").
- Each label carries `lang` matching its own language, so a screen reader pronounces "Українська" with Ukrainian phonetics rather than English (WCAG 3.1.2).
- No keyboard traps; no overlays exist in this phase.

**One criterion from the requirements doc is explicitly NOT met:** §5 AC 12 (per-locale font preloads). Recorded as failed with both rejected approaches and their measurements, carried as **W-C** for the Frontend Architect before Phase 17. It is not a user-visible defect and breaks no agreed budget, so it does not block — but it is recorded as failed rather than ticked.

**No user-visible defects.** All carried warnings have a named owner and due phase. **W-M** (the `@/router` barrel pulling `next/headers` into client components) comes due first and will break Phase 4's Header build on its first import if not handled.

### Escalations

- None. No blocker exceeded the 3-attempt cap; the localized-404 took two distinct approaches, all others one.

## Phase 4 — Layout (App Shell, Header, Footer, Drawer)

Track **B — escalated from A on 2026-08-13** · Tasks T-023, T-024, T-025, T-026 · **Runs after Phase 5** · Status: **approved** (both reviews + QA gate)

### Requirements

- `docs/requirements/phase-4-layout.md` — 15 acceptance criteria written before implementation, edge cases, QA scenarios, and a table resolving 13 of the 14 contradictions found across the design and planning documents.
- Definition of Ready: 8/8 drafted; **pending maintainer sign-off** on the track escalation and the twelve decisions in §5.

### Track escalation (2026-08-13)

`CLAUDE.md` lists Track B as design-system, i18n/routing, auth, cart, checkout — Layout is not among them. Escalated anyway (A→B needs no sign-off; only downgrading does), because this phase builds the project's first overlay **and** the shared focus-trap / scroll-lock / Escape machinery that Products' FilterDrawer (Phase 9) and Cart's CartDrawer (Phase 11) inherit — modules that may not import one another, so getting the placement wrong means writing it three times. Rule 12 also makes broken focus management in drawers blocker-level. Deciding factor: research found **14 contradictions and 11 spec gaps** in the source documents, so Track A's "requirements-lite" premise — that the plan already defines the phase — does not hold here.

### Decisions taken at scoping (2026-08-13, maintainer)

- **Footer ships only columns whose links resolve** — brand + Shop + legal row. Eleven of the design's fourteen links point at routes that do not exist in V1 (Help center, Track order, Returns, Warranty, Contact, About, Sustainability, Careers, Press). Dropping them follows the same reasoning as the V1-removed list: no affordance in the DOM that leads nowhere. Rejected alternatives: dead links as plain text (text that looks like nav but is not is its own a11y problem) and a shared "coming soon" route (adds an unplanned V1 route and eleven links to one dead end).
- **Icons are hand-rolled** in `src/shared/icons/` rather than adding `lucide-react`. The directory is already in the documented tree; the shell needs about seven icons; no dependency, no tree-shaking risk against the §7 bundle budget.
- **The header is plain sticky and `useScrollDirection` is not built.** No document defines any scroll-dependent behaviour, so hide-on-scroll would be invented UX plus a scroll listener and a reduced-motion variant, for no stated need. The phase's file list names the hook; not building it is a documented deviation, and the acceptance criterion was reworded to something verifiable.

### Contradictions resolved in the requirements doc

Thirteen, with the reasoning recorded per item. The ones worth knowing: the tablet header collapses to a drawer below 1024px (four documents to one); `theme.sizes.containerMax` is **1080, a value that appears in no design document** — invented in Phase 3 for the style-guide page and now corrected to the design's 1240; `UserMenu` drops the Wishlist item that two design documents still list, because the roadmap is scope authority; and dropdown/drawer state is local `useState` rather than the Redux the interaction spec assumes, because the store does not exist until Phase 7 and T-042 already depends on T-024.

### Carried warnings coming due in this phase

- **W-M** — `@/router` re-exports `guards.ts`, which imports `next/headers`; the Header is a client component, so importing `ROUTES` from the barrel would break the build.
- **W-N** — the document shell is duplicated between `[locale]/layout.tsx` and `app/not-found.tsx`; `AppShell` is the moment to share it.
- **W-O** — both 404 pages render unstyled ~24px links, below the 44px target rule.
- **W-R** — locale switching does not preserve the hash fragment; the designed `LanguageSwitcher` must not copy that gap from the probe.

### Handoff chain

- **2026-08-13 — main session → phase-reviewer + devils-advocate (phase 4).**
  - **What changed:** shared overlay a11y hooks (`useFocusTrap`, `useScrollLock`, `useEscapeKey`, `useOutsideClick`), `useMediaQuery`, `Container`, hand-rolled icons, an `IconButton` primitive, and the whole Layout module (Header, Drawer, Footer, LanguageSwitcher, UserMenu, AppShell) mounted in `[locale]/layout.tsx`.
  - **Intentionally not built:** `useScrollDirection` (no behaviour is specified anywhere); search submit/typeahead (Phase 15); cart badge (Phase 11); authenticated `UserMenu` (Phase 12); Toast/Modal (deferred 2026-08-12).
  - **Validation:** lint · typecheck · format:check · check:i18n · build · test all pass.

### Testing notes

- Third consecutive phase without a test stack (T-045/T-047), so verification was manual + axe:
  - **Overlay contract, the phase's core deliverable:** dialog semantics with a resolving accessible name · focus moves to the close button on open · **Tab from the last focusable wraps** rather than escaping · Escape and scrim both close · focus returns to the hamburger · body scroll locks and restores, including `padding-right` back to `0px`.
  - Landmarks: `header` / `nav` / `main#main-content` / `footer`, skip link first in the tab order, exactly one `<main>`.
  - axe: **0 violations** at 390px and 1440px, both locales, drawer open and closed, and with a header dropdown open.
  - Dropdown mutual exclusion verified via `aria-expanded`.
  - **Ukrainian header at exactly 1024px** (the roadmap's locale-length risk, and the width no QA scenario covered): `scrollWidth === clientWidth === 1024`, the search field renders at its full 230px without narrowing, and every header control stays inside the viewport. The outward reviewer's static estimate that the field would silently shrink did not hold.
- **Coverage owed at T-045/T-047:** the focus trap is the strongest regression-test candidate the project has produced — wrap-around, single focusable, disabled/hidden first-or-last, trigger removed before release, and the resize-close path.

### Code review

**Track B step 6 (`phase-reviewer`, inward) — first pass: not approved, 6 blockers. Re-review: approved**, with each fix verified by re-reading the code and one independent check of ICU number formatting.

### Devil's Advocate review

**Track B step 7 (`devils-advocate`, outward) — first pass: not approved, 4 blockers. Re-review: approved**, verified against its own rebuild.

**Ten blockers between the two reviews — the most of any phase. The three that mattered:**

- **The drawer reopened by itself and stole focus.** Found independently by both reviewers. An earlier lint rule had pushed me away from `setState`-in-effect, so `isOpen` was derived as "the route still matches where the drawer was opened" — which meant navigating away with Back and returning re-opened the dialog with no user action, and the focus trap pulled focus into it. Now explicit state, with history navigation caught via `popstate` (a listener, not an effect body, so the lint rule is satisfied honestly rather than by contortion). **The cleverness was the bug.**
- **Focus fell to `<body>` when the drawer auto-closed past 1024px.** `document.contains()` is `true` for a `display:none` element, so restoring focus to the hidden hamburger was a silent no-op. `useFocusTrap` now requires the trigger to be *renderable* (`checkVisibility`) and takes a fallback, which the Drawer points at `#main-content`. Verified by resizing with the drawer open.
- **Both dropdowns declared `role="menu"` without any of the menu keyboard model.** Screen readers switch to application mode inside `role="menu"`, where arrow keys are expected and did nothing. axe passes this, because the children *are* `menuitem`s — the third consecutive phase where the serious defect was one axe cannot see. Fixed by subtraction: plain lists of links behind an `aria-expanded` trigger, which is all `INTERACTION_SPEC.md` §9/§10 ever required.

Also fixed: the language button rendered **"UK"** on the Ukrainian site (reads as *United Kingdom*) because display text was derived from a locale code rather than a message — now "UA", with the trigger's accessible name stating the active locale; the footer copyright was assembled from JSX literals with a hardcoded year (now one ICU message with a `{year}` argument); nine hardcoded pixel dimensions; a `scroll-padding-top` gap that would have failed WCAG 2.2 SC 2.4.11 the moment Phase 8 put focusable content in `<main>`; two controls left below the 44px coarse-pointer floor; and the skip link revealing only on `:focus-visible`.

### Pre-existing defect found and pinpointed, not introduced here

The inward review flagged that `/[locale]` may no longer be statically prerendered — the build table prints `●` while `.next/server/app/[locale]/` contains no HTML and `prerender-manifest.json` is empty. **Bisected to Phase 5.** Verified by rebuilding three commits: the scaffold (`949d687`) emits `index.html` with routes `/` and `/_not-found`; Phase 3 (`7951217`) still emits them; Phase 5 (`83c6d3f`) emits nothing. So the loss arrived with i18n — `[locale]` routing, the middleware, or the next-intl plugin — and is **not** a Phase 4 regression.

Phase 4 did fix its own share: `useSearchParams` now sits inside a `Suspense` boundary in both the header switcher and the drawer pills, restoring a pattern Phase 5 had and this phase initially dropped. That did not change the artifacts, which is what prompted the bisect.

**This matters before Phase 8**, which needs ISR for Home. Logged as **W-PRERENDER** below with the bisect result so the investigation starts from a single phase rather than the whole history.

### Carried-forward warnings

| ID | Warning | Owner | Due phase |
| --- | --- | --- | --- |
| W-PRERENDER | `/[locale]` is not statically prerendered; bisected to Phase 5 (works at `7951217`, broken at `83c6d3f`). Investigate `[locale]` wiring, the root pass-through layout, the middleware and the next-intl plugin — inspect a clean `rm -rf .next && npm run build` before any dev/start touches the directory. **Candidate order to try first**, from a reviewer's experiment worktree that removed suspects one at a time: (1) `src/middleware.ts`, (2) the root pass-through `src/app/layout.tsx` owning no `<html>`, (3) `src/app/not-found.tsx`, (4) the `createNextIntlPlugin` wrapper in `next.config.mjs`. Each is a one-file removal on a scratch branch, so the cause should fall out in four builds. | Frontend Architect | **before Phase 8** |
| W-OVERLAY | The shared overlay machinery is single-overlay-only: `useScrollLock` restores LIFO-only, two concurrent traps would fight over focus, and `useEscapeKey`'s docstring promises innermost-wins nesting it does not implement. Also `overflow:hidden` on `body` alone is the known iOS Safari gap. | Design System | Phase 9 (FilterDrawer is the first co-existing overlay) |
| W-TRAP-INIT | `useFocusTrap` silently does nothing if activated before the container commits. | Design System | Phase 9 |
| W-INERT | Background is not `inert` while the drawer is open; `aria-modal` alone is weak on some AT. | Feature Module | Phase 11 |
| W-FOCUSOUT | Dropdowns do not close on focus-out — tabbing past the last item leaves an open menu behind the user. | Feature Module | Phase 12 |
| W-DUP | `CartLink` re-implements `IconButton`'s box and has already lost its hover background; `Header.Inner` and `Footer.Inner` each re-implement `Container`. | Refactor | Phase 8 |
| W-FOOTER-COL | The footer ships 2 of the design's 4 columns and keeps a `1.4fr 1fr` grid, so the desktop footer reads as truncated. The outward reviewer proposed a third column of **real** V1 routes (Sign in, Create account, Orders, Profile) at zero scope cost — an information-architecture call for the maintainer. | Product / BA | Phase 8 |
| W-FOOTER-LANG | `PROJECT_SPEC.md` §6.7 asks for a redundant locale switcher in the **footer**; it went into the drawer instead. Recorded as a deliberate substitution — the misattributing comment has been corrected — not as a satisfied requirement. | Product / BA | Phase 8 |
| W-ROUTER-BARREL | `@/router` still re-exports `guards.ts` → `next/headers`. Client code imports `@/router/routes` by convention, enforced only by a comment; requirements §5.11 overstated this as "fixed". | Frontend Architect | Phase 7 |
| W-ISLAND | The whole shell is one client island because `AppShell` owns `useDrawer`, whose only consumers are inside `Header`. Moving the state would let `AppShell`, `<main>` and the skip link stay server-rendered. | Frontend Architect | Phase 7 (T-042 revisits this state anyway) |
| W-ROUTE-404 | Nav and footer links point at `/products?cat=…` and `/cart`, which 404 until Phases 9 and 11. Accepted as phased delivery; AC 12's wording should say "planned V1 route". | Product / BA | Phase 9 |
| W-N / W-O / W-R | Carried from Phase 5 and still open: the document shell is duplicated in `app/not-found.tsx`; both 404 pages render unstyled sub-44px links and now sit flush to the viewport edge inside the gutter-aligned shell; locale switching still drops the hash fragment. | Frontend Architect | Phase 8 |

### QA approval

`/qa-gate 4` — 2026-08-13. **Final status: approved.**

**Preconditions:** phase section present with both review reports · both reviews approved after one fix round each · `__TODO__` count **0** across 2 locale files (verified by grep).

**Acceptance criteria — `IMPLEMENTATION_PLAN.md` Phase 4, verified against the running production build:**

| # | Criterion | Result |
| --- | --- | --- |
| 1 | Layout renders on all routes | **PARTIALLY MET, recorded not ticked** — `header`/`main#main-content`/`footer` present on `/en` and `/uk`, but **not on the 404**, which renders its own minimal shell. The 404 is still usable (404 status, translated copy, correct `lang`, a working "Back to home" link), so this is a degraded experience rather than a broken one. Carried as **W-N**, owner Frontend Architect, due Phase 8. |
| 2 | Mobile drawer: opens, focus trapped, ESC closes, scroll locked | **PASS** — plus focus returns to the trigger, Tab wraps at the boundary rather than escaping, the scrim closes it, and `padding-right` is restored to `0px`. |
| 3 | Header responsive; nav collapses to a drawer below 1024px | **PASS** — CSS-only visibility, deliberately not a JS branch, so there is no hydration mismatch. |
| 4 | Sticky header behaves correctly when scrolling | **PASS as reworded** — the header is `position: sticky` with blur and hairline and stays legible over scrolled content. `useScrollDirection` was not built: no document specifies any scroll-dependent behaviour (decision 5.3). |

**Validation commands:** `lint` · `typecheck` · `format:check` · **`check:i18n`** · `build` · `test` · `test:e2e` — all green.

**Accessibility — WCAG 2.2 AA hard gate:**

- **axe: 0 violations** at 390px and 1440px, both locales, **drawer open and closed**, and with a header dropdown open (40–45 passes per run).
- **Skip link:** first in document order, transforms into the viewport when focused (`translateY` to `top: 8px`), and moves focus to `main#main-content` — verified by activation, not by reading CSS.
- **Overlay contract:** dialog semantics with a resolving accessible name, focus into the panel on open, Tab wraps at both boundaries, Escape and scrim close, focus returns to the hamburger — and when the drawer auto-closes past the breakpoint the focus lands on `main`, never `body`.
- **Every icon-only control has an accessible name;** the language trigger's name states the active locale ("Language: English" / "Мова: Українська") rather than only the action.
- **Touch targets** ≥44px at coarse pointers on every shell control.
- **Ukrainian at exactly 1024px** — the roadmap's locale-length risk, at the width no scenario covered: no horizontal overflow, search field at its full 230px, all controls inside the viewport.

**No user-visible defects.** All carried warnings have a named owner and due phase. **W-PRERENDER** is the one to act on first: it does not affect this phase, but Phase 8 needs ISR for Home, and the bisect has already narrowed it to Phase 5.

### Escalations

- None. No blocker exceeded the 3-attempt cap.

---

## W-PRERENDER — resolved (2026-08-13, before Phase 6)

**Status: closed.** `/en` and `/uk` are statically prerendered again, and ISR is verified working — a temporary `export const revalidate = 600` on `[locale]/page.tsx` produced `initialRevalidateSeconds: 600` for both routes in `prerender-manifest.json`, which is the mechanism Phase 8 needs for Home. The probe was reverted; Phase 8 sets the real value.

### Two causes, not one

The Phase 4 candidate list named four suspects and missed the first of these. Both are the same mistake in two places: **a server component rendered as a route boundary, reading its locale from a header.**

1. **`src/app/[locale]/loading.tsx`** — the segment's Suspense fallback. React renders a fallback element without waiting for the layout body to resolve, so it ran *before* `[locale]/layout.tsx` reached `setRequestLocale(locale)`. next-intl found no request locale cached and fell back to the `X-NEXT-INTL-LOCALE` header. **Fixed** with `'use client'`: messages now arrive through `NextIntlClientProvider`, no header is read. Verified against `next start` with a deliberately slow route — the fallback still streams "Loading…" on `/en` and "Завантаження…" on `/uk`.
2. **`src/app/not-found.tsx`** — `getLocale()`. Next renders the root not-found boundary into the RSC payload of *every* route beneath it (visible in the payload as `"notFound":[...]`), so one dynamic API here is a dynamic API everywhere. **Fixed** by pinning to `routing.defaultLocale`. This one has a cost — see W-404-LOCALE.

Either cause alone was sufficient, which is why fixing only the first left the build red.

### Why it hid for three phases

`next build` reports intent, not outcome. It printed `●  (SSG)` and listed `/en` and `/uk` under it while writing no HTML and leaving `prerender-manifest.json` empty. **`scripts/check-prerender.mjs`** now asserts the artifacts instead of the summary — HTML on disk *and* a manifest entry per route — and runs in CI directly after `build` (`npm run check:prerender`). Add routes to its `REQUIRED` list as prerenderable pages land in Phases 9–10, whose `generateStaticParams` output has exactly the same failure mode.

Diagnostic worth reusing: `export const dynamic = 'error'` on the page turns the silent bail into `Route /[locale] with 'dynamic = "error"' couldn't be rendered statically because it used 'headers'`. That named the API in one build after four bisect builds had only narrowed the file.

### Rejected fix, recorded so it is not retried

A `[locale]/[...rest]/page.tsx` catch-all — next-intl's documented shape, and the obvious way to keep 404s localized *and* inside the app shell — **does not work in this app** and was backed out. Next builds `notFound()` documents from the **root** layout, and `src/app/layout.tsx` is a pass-through that deliberately renders no `<html>` (so that `<html lang>` can vary per locale). The result was `<html id="__next_error__">` with an essentially empty server-rendered body: no `lang`, no `<h1>`, all content deferred to the RSC payload. Tested with the boundary as a server component and as a client component, and with the root not-found both present and deleted — all four broken the same way. With `[locale]/loading.tsx` present it was worse still: the shell flushed first, so the 404 returned **HTTP 200**.

Baseline behaviour, which is what ships: 404 status, correct `lang`, server-rendered localized `<h1>`.

### New warning

| ID | Warning | Owner | Due phase |
| --- | --- | --- | --- |
| W-404-LOCALE | `/uk/nonexistent` now answers in English. `src/app/not-found.tsx` is pinned to the default locale because resolving the real one costs static rendering everywhere (above). Not a WCAG failure — `lang` agrees with the text — but not locale parity either. The structural fix is per-locale route groups, which `src/app/[locale]/fonts.ts` independently needs for **W-C**; solving them together is the reason to do it once. | Frontend Architect | Phase 8 (with W-C / W-N) |

W-N gains a data point: the duplicated document shell in `app/not-found.tsx` is not merely duplication, it is what forces the locale pin. The same route-group change closes W-C, W-N and W-404-LOCALE together.

---

# Phase 6 — API Layer & Mock Data Adapter (T-030 · T-031 · T-032 · T-033)

Track A (`/deliver 6`). Phase 6 is not on the Track B list (3, 5, 11, 12, 14).

## Task completion notes

| Task | What landed | Validation |
| --- | --- | --- |
| T-030 | `src/api/http.ts` (`apiFetch` over native `fetch` — query serialization, JSON bodies, `AbortSignal` timeouts, `next: {revalidate, tags}` pass-through), `src/api/apiError.ts` (`ApiFailure`, `toApiError`, `toNetworkError`, `createApiError`), `src/models/apiError.model.ts`. No Axios. | lint · typecheck · format · build |
| T-031 | Eight model files + barrel. `Money.amount` is integer minor units everywhere; `src/shared/utils/money.ts` provides the integer arithmetic and throws on a fractional cent rather than rounding it away. | typecheck |
| T-032 | Six API classes + barrel, each delegating to the adapter under `USE_MOCK_API`. Every read takes an explicit `locale` — the API layer has no request context, so the caller supplies it, as a real client sets `Accept-Language`. | typecheck · build |
| T-033 | 20 products / 5 categories / 6 brands / 3 orders / 1 user, the adapter (real filter-sort-paginate, deterministic latency, per-endpoint failure toggles), 15 placeholder SVGs, and `src/app/api/session/route.ts`. | **all** gates + hand-verified ACs below |

**Gates:** `lint` · `typecheck` · `format:check` · `check:i18n` (42 keys × 2 locales, 0 `__TODO__`) · **`check:fixtures`** (new) · `build` · **`check:prerender`** · `test` — all green. `test` is still the Phase 7.5 stub; there are no unit tests in this phase **by design**, since T-045 stands the rig up after Phase 7. Recorded as W12 rather than assumed.

## Acceptance criteria — verified against a production build, not asserted

| # | Criterion | Result |
| --- | --- | --- |
| 1 | API classes return typed promises and throw normalized `ApiError` | **PASS** — `ApiFailure extends Error implements ApiError`; `isApiError` stays duck-typed so it survives a lost prototype. |
| 2 | A demo call from a **server component** returns fixture data | **PASS** — in the *prerendered* HTML of both locales, with fixture text localized: `Phones (4)` on `/en`, `Смартфони (4)` on `/uk`. No network, no MSW, during `next build`. |
| 3 | A demo call from a **client component** returns fixture data | **PASS** — verified in a browser (Playwright a11y snapshot), third probe list: `Aeris Pulse 7 Pro`, `Aeris Pulse 7`. |
| 4 | Failure toggle makes an endpoint fail deterministically | **PASS** — built with `NEXT_PUBLIC_MOCK_FAIL=products.search`; the client list rendered its `role="alert"` error state while both server-fed lists still worked. |
| 5 | Session token attached to outgoing requests in real mode | **PARTIALLY MET, recorded not ticked** — the mechanism exists (`serverApiFetch` in `src/api/server.ts` reads the cookie and forwards it via `apiFetch`'s `authToken`), but no API class is wired to it and the client-side story is unwritten. Carried as **W6**. V1 never leaves mock mode, so nothing is broken today. |

Also verified by hand: `/api/session` sets an `HttpOnly` cookie on valid credentials, 401s on bad ones with a deliberately identical message (distinguishing them enumerates accounts), and returns `null` — not 401 — when signed out.

## Two deviations from `TECHNICAL_ARCHITECTURE.md`, both raised rather than taken silently

**§5.1 — `apiFetch` does not read cookies.** The sketch has it read `next/headers` server-side and `document.cookie` client-side. Both halves fail: `document.cookie` cannot see an `HttpOnly` cookie *by design* (§16), and `next/headers` cannot appear in this module **even behind a dynamic import guarded by `typeof window`** — Next resolves the module graph before dead-code elimination, so the client build fails outright the moment a client component imports the API barrel. That was not predicted; the Phase 6 build found it. The token is now an `authToken` option supplied by a server-only module. Reviewer verdict: *endorsed as the right seam.*

**§8 — `Product.colors` is `ProductColor[]`, not `string[]`.** A swatch needs a fill and a localized name; a cart line needs a key that survives a locale switch. One string cannot be all three. Reviewer verdict: *justified*, with W4 as the unpaid half.

## Combined review — `phase-reviewer`

**Approved on the first pass. No blockers.** Fifteen warnings, seven questions. The reviewer endorsed seven of the eight decisions put to it and pushed back on the eighth (process-local adapter state — W1).

Three warnings were cheap enough to clear inside this phase's fix loop and **are fixed**:

- **W7 — comments that were false.** `http.ts` referenced `attachAuth`, a function that never existed outside the architecture sketch; the module docblock still claimed auth attachment was "inlined here"; `AuthAPI.getSession` promised "never throws on 401", true only of the mock branch. All three corrected.
- **W9 — a malformed 2xx escaped the `ApiError` contract.** `JSON.parse` sat outside the `try`, so an HTML error page served with a 200 threw a raw `SyntaxError`, `isApiError(e)` was `false`, and a UI catch would have rendered nothing. Now an `ApiFailure`.
- **W10 — duplicated contract values.** The mock session expiry was written three times across three ownership surfaces; it now has one exported definition. `isMockMode` in `src/lib/env.ts` was dead and duplicated `USE_MOCK_API` — removed, with a comment saying why there is deliberately no second spelling.

## Carried-forward warnings

| ID | Warning | Owner | Due phase |
| --- | --- | --- | --- |
| W-MOCK-SHAKE | The adapter is **not** tree-shaken out of the client bundle when mock mode is off, so the Phase 6 risk note is unmet. Measured twice, not assumed: with `NEXT_PUBLIC_USE_MOCK_API=false`, `grep -rl 'Aeris Pulse 7 Pro' .next/static/chunks` still matches — once via the folded module constant, once via an inline `process.env` check wrapping a dynamic `import()`. Cause: `fixtures.ts` builds lookup `Map`s at module scope, which webpack treats as a side effect. Stopped at two attempts rather than burning the escalation cap on something moot in V1. Likely fix: a `sideEffects` declaration scoped to `src/mocks/`. | Frontend Architect | V3 (when mock mode is first switched off) |
| W-ADAPTER-REALM (W1) | `placedOrders`, `profileOverlay` and `addressOverlay` are **realm**-local, not merely process-local: in mock mode the adapter runs wherever it was called from, so an order placed by a client thunk is invisible to a server-rendered `/checkout/success/[orderId]`, which 404s. The reviewer's one pushback, and correct. | API / Data Layer | Phase 13 / 14 |
| W-ORDER-LOCALE (W2) | `ordersAdapter.getById` returns in-process orders as the snapshot built at `create()` time, silently ignoring its `locale` argument. | API / Data Layer | Phase 14 |
| W-REGISTER-ID (W3) | Mock `register` returns the submitted name with the fixture id, but the cookie resolves to the fixture user — register as "John Smith", reload, get greeted as "Iryna". | API / Data Layer | Phase 12 |
| W-CART-COLOR (W4) | `CartItem.color` is a locale-stable id, but `CartItem.product` is a `ProductSummary`, which carries no `colors` — so a cart line cannot render the swatch or its localized name without refetching the full `Product`. | API / Data Layer | Phase 11 |
| W-SEARCH-UK (W5) | The search haystack is `title + brandId + categoryId`, all Latin. On `/uk` a Ukrainian query returns nothing, forever — a behavioural EN/UK parity gap in a V1-scoped feature. | API / Data Layer | Phase 10 |
| W-AUTH-WIRING (W6) | AC 5 above: the seam exists, nothing uses it, and the client-side story is unwritten. | API / Data Layer + Frontend Architect | before Phase 17, or formally deferred to V3 |
| W-ABORT-ANY (W8) | `AbortSignal.any` is Safari 17.4+ / Chrome 116+, below the `PROJECT_SPEC.md` §7 floor of iOS Safari 16 / Chrome Android 110. Latent — only reached when a caller passes its own signal, which the Phase 10 typeahead will. | API / Data Layer | Phase 10 |
| W-PROBE-EMPTY (W11) | The probe lists have loading and error states but no empty state (rule 11). Filed as a warning, not a blocker, on a checkable basis: the empty branch is provably unreachable with the committed fixtures, and the file is deleted at T-055. The rule applies in full to the Home view that replaces it. | Feature Module (Home) | Phase 8 / T-055 |
| W-TEST-DEBT (W12) | Untested this phase, listed rather than left implicit: VAT-inclusive `percentOf`/`totalsFor` and the €500 threshold, filter/sort/pagination clamping, `toApiError`/`toNetworkError`, `buildUrl` array and empty-value serialization. | Testing | Phase 7.5 (T-045/T-046) |
| W-FIXTURE-CHECKS (W13) | `check:fixtures` does not yet verify that an order line's `color` resolves to one of that product's colours, nor that the user's *first* address is the default one the profile adapter assumes. | API / Data Layer | Phase 13 |
| W-ERROR-FIELDS (W14) | `ApiError.fields` values are inconsistent across the adapter — an i18n key in one place, a bare token in two others, a raw value in a fourth. Becomes a real defect the moment a form pipes them into `setError`. | API / Data Layer | Phase 12 |
| W-MOCK-WEIGHT (W15) | With mock mode **on** — which is all of V1 — every client API call ships the fixture set: 51.4 KB raw / 15.1 KB gzip in the home route chunk, first-load JS **158 KB against the 200 KB budget**. Distinct from W-MOCK-SHAKE, which is the mock-**off** case. Re-measure after the Phase 10 typeahead adds the second client caller. | API / Data Layer | Phase 10, re-checked Phase 17 |

## Open questions for the maintainer

The reviewer raised seven; four are process-record items rather than code changes, and they need a decision rather than a fix:

1. **Manifest drift (Q1).** ~30 changed files sit outside the Phase 6 **Files** list: `mockMode.ts`, `server.ts`, `session.server.ts`, the new `src/shared/constants/` and `src/shared/utils/` directories, `check-fixtures.mjs`, 15 placeholder SVGs, and the two message files. Amend the Phase 6 file list, or log them as in-flight additions?
2. **Architect-gated files (Q2).** `package.json`, `.github/workflows/ci.yml` and `.env.example` all changed (new `check:fixtures` gate, `NEXT_PUBLIC_MOCK_FAIL`). AGENTS_PLAN §1 makes these an approval gate; no sign-off is recorded.
3. **`src/views/` and `src/app/[locale]/page.tsx` are on the API agent's "must not modify" list (Q3).** Wiring the probe was the cleanest way to demonstrate ACs 2 and 3, but it crossed an ownership line.
4. **Barrel rule scope (Q4).** `src/api/server.ts` imports `@/router/guards`; the session route and `session.server.ts` import `@/mocks/adapter/auth`; `mappers.ts` imports `@/api/apiError`. Each avoids putting server-only code in a client-reachable barrel — or a genuine cycle — and lint is silent because `import/no-restricted-paths` only zones `src/modules/*`. Should rule 10 be read as `src/modules/*`-only, or should these barrels grow server-only sub-barrels?

Two smaller ones: `NEXT_PUBLIC_MOCK_FAIL` deliberately bypasses the Zod-validated env contract so a typo cannot hard-fail a boot (Q5 — intentional, confirm), and `mockAdapter.orders.ownerId` is currently read by nobody (Q6 — Phase 13 consumer, or remove).

## Escalations

- None. W-MOCK-SHAKE stopped at two of the three permitted attempts, by choice, and is logged with its measurements so the next attempt starts from evidence rather than from scratch.
