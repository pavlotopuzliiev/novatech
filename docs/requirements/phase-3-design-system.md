# Phase 3 — Theme, Global Styles, styled-components SSR

**Track:** B (full ceremony — design-system foundation)
**Tasks:** T-010, T-011, T-012, T-013, T-014, T-015 (Input only), T-016 (Card/Badge/Skeleton only)
**Status:** Requirements ready — awaiting Definition of Ready sign-off
**Date:** 2026-08-12

Scope authority: `docs/claude/RELEASE_ROADMAP.md`. Value authority: `docs/claude/design/DESIGN_TOKENS.md`. Shape authority: `docs/claude/TECHNICAL_ARCHITECTURE.md` §10–§11.

---

## 1. Why this phase exists

Every later phase renders UI, and none of it can start until there is a typed theme, an SSR-safe styled-components pipeline, and a small set of primitives to compose from. This is the phase that makes `CLAUDE.md` rule 2 ("theme tokens only — no hardcoded visual values") enforceable in practice rather than aspirationally.

It is Track B because a mistake here is expensive: a misconfigured SSR registry produces hydration mismatches and a flash of unstyled content on every page; a wrong theme shape propagates into hundreds of call sites; and token values transcribed from the wrong source (the stale casinoshka DS) would silently make the whole store the wrong brand.

## 2. User stories

- **As a visitor**, I see the page fully styled on first paint, with no flash of unstyled content on a hard refresh, so the store feels finished rather than broken.
- **As a keyboard user**, every interactive element shows a clearly visible focus ring, so I always know where I am.
- **As a user with `prefers-reduced-motion` enabled**, animations are suppressed but nothing becomes invisible or unusable — state changes still happen, they just don't animate.
- **As a developer**, `theme.colors.text.primary` autocompletes inside a `styled.div` callback and fails typecheck when I invent a token, so the design system is enforced by the compiler rather than by review.

## 3. Scope

### In scope

**Foundation**
- `src/styles/theme.ts` — the full token set, transcribed from `DESIGN_TOKENS.md`, collapsed into the canonical scales that document mandates (§2.3 note for sizes, §4 note for radii).
- `src/styles/GlobalStyle.ts` — reset, base body styles, focus-visible ring, selection colors, reduced-motion block.
- `src/styles/registry.tsx` — `StyledComponentsRegistry` for SSR streaming.
- `src/shared/theme/typed.ts` — `DefaultTheme` module augmentation.
- `src/app/layout.tsx` — mount registry + `ThemeProvider` + `GlobalStyle`; load Manrope and Inter via `next/font` with the **mandatory Cyrillic subset**.
- `next.config.mjs` — already has `compiler.styledComponents` from Phase 1; verify only.

**Primitives** (`src/shared/ui/`) — decided 2026-08-12, the `IMPLEMENTATION_PLAN.md` Phase 3 list:
- `Button` — variants `primary` (ivory), `gold` (foil gradient, checkout only), `secondary` (transparent + border), `ghost`; sizes `sm | md | lg`; states default/hover/focus-visible/active/disabled/loading.
- `Input` — label association, error + help text, `aria-invalid` / `aria-describedby`.
- `Card` — surface, hairline border, hover lift.
- `Badge` — `new | sale | sold-out | in-stock`.
- `Skeleton` — shimmer block, suppressed under reduced motion.

### Explicitly out of scope

- **`Toast` and `Modal`** — deferred to Phase 4, where `Drawer` needs the same focus-trap / Escape / focus-return / scroll-lock machinery. Building all overlay primitives together means implementing and testing that a11y surface once rather than twice.
- **`Tooltip`** — dropped from V1 (decided 2026-08-12). It has no visual spec in any design document, and its only named use (social sign-in) is on the V1-removed list, `RELEASE_ROADMAP.md` §6.5. Reinstating it is a scope change.
- **`Select`, `Textarea`, `Tag`, `Avatar`, `Chip`, `Checkbox`, `Radio`, `RangeSlider`, `QuantityStepper`, `Rating`** — built when their first consumer arrives, so their API is designed against a real use rather than guessed.
- **Light mode / theme switching** — `TECHNICAL_ARCHITECTURE.md` §11: "V1 ships one theme as defined by the design."
- **`warning` / `info` semantic colors** — not added (decided 2026-08-12). No such token exists in the design; order-status "shipped" reuses `gold.400` and "processing" reuses `text.muted`, per `DESIGN_IMPLEMENTATION_BRIEF.md` §3.
- Any real page content. The demo surface that proves SSR works is temporary and replaced in Phase 8.

## 4. Business rules

1. **Gold appears at most once per view.** Only `Button variant="gold"` exists for the checkout CTA. There is no gold `Card` background. Ivory (`#F6F1E4`) is the workhorse primary CTA color, not gold.
2. **Token values come from `DESIGN_TOKENS.md`, never from `docs/design/novatech/_ds/`.** Where the vendored DS and the prototype disagree, the prototype wins (surface is `#141317`, not the DS's `#11261C`). ESLint already blocks importing from `_ds`.
3. **No hardcoded visual values** outside `theme.ts` — colors, spacing, typography, shadows, radii, breakpoints, durations, easings.
4. **Variants use transient props** (`$variant`, `$size`) so they never leak to the DOM.
5. **Money, i18n, and data are not this phase's concern.** Primitives take their text as children/props; they contain no hardcoded user-facing strings of their own.

## 5. Acceptance criteria

Each is binary and independently verifiable.

**Foundation**
1. `npm run build && npm run start`, then a hard refresh of `/`, shows **no flash of unstyled content** and **no hydration mismatch warning** in the console.
2. `theme.colors.text.primary` autocompletes inside a `styled.div` callback; referencing a non-existent token fails `npm run typecheck`.
3. Every value in `theme.ts` traces to `DESIGN_TOKENS.md`. Spot-check: `pageBase` = `#08080A`, `surface` = `#141317`, `text.primary` = `#F6F1E4`, `gold.500` = `#D4AF37`, `gold.foil` = `linear-gradient(135deg, #F1DA8C 0%, #D4AF37 60%, #A8801F 100%)`. **No casinoshka value (e.g. `#11261C`) appears anywhere.**
4. Size and radius scales use the mandated canonical collapse — `fontSize` `{xxs:10, xs:11, sm:12, md:13, base:14, lg:15, xl:17, '2xl':20, '3xl':24}`, `radii` `{none:0, sm:6, md:10, lg:12, xl:16, '2xl':20, pill:9999}` — not the raw prototype extraction.
5. Manrope and Inter load via `next/font` with `subsets` including `cyrillic`, exposed as `--font-display` / `--font-ui`.
6. `theme.mq.up/down/only` generate correct media queries from `breakpoints` (`down` is `max-width: bp - 1`).

**Global styles**
7. Tabbing through the demo surface shows a visible `2px solid #E4C45C` ring with `2px` offset on every interactive element; on ivory and gold CTAs the ring inverts to a dark ink color for contrast. No element has `outline: none` without a replacement.
8. With `prefers-reduced-motion: reduce`, the skeleton shimmer and card hover-lift stop animating, but every element remains visible and operable — the state change still happens, only the animation is dropped.

**Primitives**
9. `Button` renders all four variants in all three sizes; disabled sets `aria-disabled`, loading sets `aria-busy`; both remain perceivable and are not focus traps.
10. `Input` associates its label via `htmlFor`/`id`; in the error state it sets `aria-invalid="true"` and points `aria-describedby` at the error message, and the error is conveyed by **text**, not color alone.
11. `Badge` variants are distinguishable without color alone (each carries text).
12. `Skeleton` exposes no misleading semantics to a screen reader (it is decorative while loading).
13. **axe reports zero serious/critical violations** on the demo surface, and it is fully keyboard operable.

**Gates**
14. `lint`, `typecheck`, `format:check`, `build`, `test` all pass. (`test:e2e` is still a placeholder until T-047.)

## 6. Edge cases

- **Hard refresh mid-scroll** — styles must be present in the SSR payload, not applied after hydration.
- **JavaScript disabled** — the page must still render styled, since styles are server-rendered.
- **Cyrillic glyphs** — Ukrainian text must not fall back to a system font; the `cyrillic` subset is mandatory.
- **Long button labels** — Ukrainian strings run noticeably longer than English; buttons must not clip or overflow.
- **`Button` as a link** — needs an `as`/`asChild` story, or an explicit decision that links are styled separately.
- **Loading + disabled together** — must not produce contradictory ARIA.
- **Reduced motion + skeleton** — the skeleton must still read as "loading" without its shimmer.
- **Nested `ThemeProvider`** — must not be needed anywhere; one provider at the root.

## 7. QA scenarios

1. Build, start, hard-refresh `/` — no FOUC, no hydration warning, no console errors.
2. Keyboard-only pass over the demo surface: every control reachable, focus always visible, no traps.
3. Run axe on the demo surface — zero serious/critical.
4. Toggle OS reduced-motion, reload — animations suppressed, nothing hidden or broken.
5. Set the browser to a Ukrainian locale sample string — Cyrillic renders in Manrope/Inter, not a fallback.
6. Resize through 320 / 768 / 1024 / 1440 — no horizontal scroll, primitives adapt.
7. Grep the diff for hardcoded hex, px, ms, and font-family values outside `theme.ts` — expect none.
8. Confirm gold appears exactly once on the demo surface (the single `variant="gold"` button).

## 8. Dependencies and assumptions

- **Depends on:** Phase 1 scaffold and Phase 2 tooling (both landed). `next.config.mjs` already enables the styled-components SWC transform.
- **New dependencies required:** `styled-components` and `@types/styled-components` (named in T-010; both need the dependency-decision record in `README.md` per Universal Rule #5).
- **Assumes:** the demo surface is throwaway and replaced by the real Home view in Phase 8; `src/lib/env.ts` stays unwired this phase (T-006 remains open — see the Phase 2 log entry).

## 9. Known gaps in the source documents

Recorded so implementation decisions are traceable rather than silent:

| Gap | Resolution |
| --- | --- |
| No `warning` / `info` semantic colors exist | Not invented. Gold + muted cover the cases (decided 2026-08-12). |
| `Tooltip` has no visual spec | Dropped from V1 (decided 2026-08-12). |
| `Card` has no explicit spec | Derived from `ProductCard` in `DESIGN_IMPLEMENTATION_BRIEF.md`: surface `#141317`, border `line.card`, radius `xl`, `shadow.md` → `shadow.lg` on hover, `translateY(-4px)`, 220ms `ease.lux`. |
| `theme.mq` helpers required by TOKENS §6 but absent from the architecture sketch | Implemented as functions on the theme; typed explicitly since `as const` does not infer them usefully. |
| Keyframes required by TOKENS §8.3 with no key path given | Placed at `motion.keyframes.*` as styled-components `keyframes`. |
| `caption` floor conflict (`xxs: 10` vs "production floor should be 12px") | Both kept: `xxs`/`xs` exist in the scale, but **no V1 UI may use below `sm` (12px)** for user-facing text. |
| `radii.pill` is `999px` (raw) vs `9999` (canonical) | Canonical `9999`. |
| Reduced-motion snippet uses `!important`, which §10.2 bans | Kept — it is the recognized exception for an accessibility override, and documented inline so review does not re-litigate it. |
| Focus-ring inverse color on ivory/gold CTAs unspecified | Uses `text.onGold` (`#15140f`), the existing token for dark-on-gold. |

## 10. Definition of Ready

Per `docs/claude/process/FEATURE_DELIVERY_WORKFLOW.md` §4.

- [x] Requirements documented — this file
- [x] Acceptance criteria written before implementation — §5
- [x] Edge cases listed — §6
- [x] Out-of-scope explicit — §3
- [x] Design reference linked — `DESIGN_TOKENS.md`, `DESIGN_IMPLEMENTATION_BRIEF.md`, `INTERACTION_SPEC.md`
- [x] Release scope confirmed against `RELEASE_ROADMAP.md` — foundation work, no V2/V3 features pulled in
- [x] Dependencies known — §8 (needs `styled-components` approval)
- [x] Test scenarios listed — §7

**Open for maintainer sign-off:** approval of `styled-components` + `@types/styled-components` as new dependencies (§8), and confirmation of the three scope decisions recorded on 2026-08-12 (primitive set, no invented semantic colors, Tooltip dropped).
