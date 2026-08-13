# Phase 4 — Layout (App Shell, Header, Footer, Drawer)

**Track:** B — **escalated from A on 2026-08-13.** Escalating A→B needs no sign-off (`AGENTS_PLAN.md` → Two review tracks); the reason is recorded in §2.
**Tasks:** T-023 (Header), T-024 (Drawer + mobile nav), T-025 (Footer), T-026 (AppShell)
**Status:** Requirements ready — awaiting Definition of Ready sign-off
**Date:** 2026-08-13

Runs **after** Phase 5, per the resequencing recorded in both plan blocks. Scope authority: `RELEASE_ROADMAP.md`. Design authority: `DESIGN_IMPLEMENTATION_BRIEF.md` + the prototype it cites. Behaviour: `INTERACTION_SPEC.md`.

---

## 1. Why this phase exists

Every screen from Phase 8 onward renders inside this shell. It also lands the accessibility machinery — focus trap, Escape, focus return, scroll lock — that three separate modules will reuse: Layout's Drawer, Products' FilterDrawer (Phase 9), and Cart's CartDrawer (Phase 11). Those modules may not import one another, so if this phase puts the machinery in the wrong place, it gets written three times and diverges.

## 2. Why Track B

`CLAUDE.md` lists Track B phases as design-system, i18n/routing, auth, cart, checkout — Layout is not among them. Escalating anyway, because:

- Rule 12 names "broken focus management in drawers/modals/menus" as blocker-level, and this phase builds the first overlay in the project **plus** the shared hooks three later modules inherit.
- It is the first `src/modules/` code, so it sets the module-structure precedent.
- The research below found **14 contradictions and 11 spec gaps** across the source documents — more unresolved design surface than any previous phase. Track A's "requirements-lite" step assumes the plan already defines the phase; here it demonstrably does not.

## 3. User stories

- **As any visitor**, I can reach every part of the store from a header that stays available as I scroll.
- **As a keyboard user**, I can skip past the navigation straight to the page content, and when I open the mobile menu my focus goes into it, Escape closes it, and focus returns to the button I opened it with.
- **As a screen-reader user**, the page has proper landmarks, the icon-only buttons announce what they do, and the cart button tells me how many items are in it.
- **As a Ukrainian speaker on a phone**, I can change language from inside the mobile menu.

## 4. Scope

### In scope

**Shared foundations** (`src/shared/`) — these exist for three modules, not just this one:
- `hooks/useFocusTrap.ts`, `useScrollLock.ts`, `useEscapeKey.ts` — the overlay a11y machinery (decision 2026-08-12, closes W-B).
- `hooks/useMediaQuery.ts` — with a stable server value, updated on mount (the plan's named hydration risk).
- `components/Container.tsx` — max-width + gutters.
- `icons/` — the ~7 icons the shell needs, hand-rolled (decision 2026-08-13).
- `ui/IconButton/` — round icon button; the Header needs it and no primitive exists.

**Layout module** (`src/modules/Layout/`):
- `components/Header/` — desktop 68px and mobile 56px, sticky, blurred.
- `components/Drawer/` — left slide-in mobile menu, 80% width capped at 320px.
- `components/Footer/`, `components/LanguageSwitcher/`, `components/UserMenu/`.
- `hooks/useDrawer.ts` — local state for now (see §5.7).
- `feature/AppShell/` + `index.ts` barrel.

**Wiring:** `src/app/[locale]/layout.tsx` mounts `AppShell`; skip-link and the `<main>` landmark land here.

### Explicitly out of scope

- **Search submit and typeahead** — the input renders and is labelled, but Enter does not navigate and there is no suggestions dropdown. Both are Phase 15 (T-121, T-122).
- **Cart badge count** — the button renders; the count comes from `cartSlice` (Phase 11). Badge is suppressed until then.
- **Authenticated `UserMenu`** — only the unauthenticated variant ("Sign in" / "Create account"), per `INTERACTION_SPEC.md` §10's edge case. `authSlice` is Phase 12.
- **`StoreProvider`** — Phase 7. The Phase 4 file list mentions it; Redux does not exist yet (§5.7).
- **Toast and Modal** — deferred by the 2026-08-12 decision.
- **`useScrollDirection`** — not built (§5.3).
- **`LocaleProbe` deletion** — stays until Phase 8 (§5.8).

## 5. Decisions (the source documents conflict or are silent)

**5.1 Nav collapses to a drawer below 1024px.** `DESIGN_IMPLEMENTATION_BRIEF.md` §5 says tablet gets a "condensed" desktop nav; `PROJECT_SPEC.md` §10, `TASK_BREAKDOWN.md` T-023, `IMPLEMENTATION_PLAN.md` Phase 4 and `DESIGN_TOKENS.md` §6 all say drawer below 1024. Four to one — drawer wins, and 768–1023 gets the mobile header.

**5.2 `Container` max-width is 1240px, and the theme is wrong.** The design says 1240 (site); `theme.sizes.containerMax` currently says **1080**, a value that appears in no design document — it was invented in Phase 3 for the style-guide page. Corrected to 1240, with `narrow: 1180` (cart/account) and `wide: 1320` (listing-with-sidebar) added for their later consumers.

**5.3 The header is plain sticky; `useScrollDirection` is not built** (decision 2026-08-13). No document defines any scroll-dependent behaviour, so building hide-on-scroll would be inventing UX nobody signed off, plus a scroll listener and a reduced-motion variant. Acceptance criterion reworded to something verifiable: the header stays pinned and legible over scrolled content.

**5.4 Footer ships only the columns whose links resolve** (decision 2026-08-13): brand + Shop (real `?cat=` links) + legal row. Support and Company are dropped until those pages exist, on the same reasoning as the V1-removed list — no affordance in the DOM that leads nowhere.

**5.5 Icons are hand-rolled** in `src/shared/icons/` (decision 2026-08-13). No `lucide-react` dependency; the architecture doc already reserves the directory.

**5.6 `UserMenu` has no Wishlist item.** `DESIGN_IMPLEMENTATION_BRIEF.md` §3 and `INTERACTION_SPEC.md` §10 both list it, but `RELEASE_ROADMAP.md` §6.5 is the scope authority and removes wishlist from the V1 DOM entirely. Both design lines are stale.

**5.7 Dropdown and drawer state is local `useState`, not Redux.** `INTERACTION_SPEC.md` §9/§10 put it in `ui.*`, but the store does not exist until Phase 7 and T-042 explicitly depends on T-024. §9 already permits local state. Mutual exclusion between the language and user menus is handled within the Header. T-042 rewires it.

**5.8 `LocaleProbe` survives this phase.** The Phase 5 requirements said "deleted or replaced in Phase 4"; the code, the review log and T-055 all say Phase 8. Phase 8 wins — nothing in T-023…T-026 touches `page.tsx`, and deleting it here would leave `/en` blank.

**5.9 Translation namespaces follow `INTERACTION_SPEC.md` §25** — `nav.*`, `header.*`, `footer.*`, `common.*` at top level, not T-023's `layout.header.*`. §25 is the catalogue the whole project will use, and the existing message files are already flat.

**5.10 The fifth nav item is "Smart Home", and the set is the five real categories.** The prototype's labels and category ids disagree (`Gaming` label over a `tablets` id). Fixtures do not exist until Phase 6, so this phase links `?cat=` to the five ids the design's category list actually contains and defers the sixth.

**5.11 `@/router` must not be imported from client components** (carried warning W-M). The barrel re-exports `guards.ts`, which imports `next/headers`. Client code imports `@/router/routes` directly; the barrel is fixed so this cannot bite silently.

**5.12 Footer legal text uses `text.muted`, not `text.subtle`.** The prototype uses `#5b5f66`, which the 2026-08-12 token amendment forbids for text at any size — and the amendment was made precisely because this footer row was the first consumer.

## 6. Acceptance criteria

1. `AppShell` renders on every route: `header` / `nav` / `main` / `footer` landmarks present, exactly one `h1` per page, no skipped heading levels.
2. A "Skip to main content" link is the **first** focusable element, visible on focus, and moves focus to `<main>`.
3. Header is sticky and stays legible over scrolled content (blur + hairline). No scroll listener exists.
4. At ≥1024px the full nav renders; below 1024px it collapses to a hamburger and the desktop nav is not in the DOM.
5. The mobile drawer: opens from the hamburger, has `role="dialog"` + `aria-modal="true"` + an accessible name, moves focus inside on open, **traps focus**, closes on Escape **and** on scrim click, **returns focus to the hamburger**, and locks body scroll while open.
6. Every icon-only control has an accessible name; the cart button's name includes its state.
7. All touch targets are ≥44px at coarse pointers.
8. Every user-facing string comes from a message file; `en`/`uk` key sets identical; zero `__TODO__`; `npm run check:i18n` green.
9. `LanguageSwitcher` works from both the header and the drawer: preserves pathname **and** query, sets the cookie, closes on Escape and outside click, and marks the active locale non-visually.
10. Opening one header dropdown closes the other.
11. No V1-removed affordance is in the DOM: no wishlist, no promo input, no social sign-in, no Buy Now, no add-address, no Reorder.
12. Every footer link resolves to a real V1 route.
13. No hydration mismatch on either locale at any breakpoint.
14. axe reports zero serious/critical on `/en` and `/uk`, at mobile and desktop widths, **with the drawer both closed and open**.
15. `lint`, `typecheck`, `format:check`, `check:i18n`, `build`, `test` all pass.

## 7. Edge cases

- Drawer open, then the viewport resizes past 1024px → drawer closes and focus is not lost.
- Drawer open during a route change → closes.
- Escape with a dropdown open inside the drawer → closes the dropdown first, not the drawer.
- Focus trap with only one focusable element, and with the trap's first/last elements disabled.
- Scroll lock must restore the previous scroll position and not shift layout (scrollbar-width compensation); iOS Safari needs `overscroll-behavior: contain`.
- Ukrainian nav labels run 15–30% longer — the header must not overflow at 1024px exactly.
- Long locale names in the switcher at 320px width.
- Keyboard-only user tabbing past the header with the drawer closed must never reach drawer contents.
- `prefers-reduced-motion` → drawer appears without sliding, but still appears.

## 8. QA scenarios

1. Keyboard-only from page load: first Tab reveals the skip link; activating it lands focus in `<main>`.
2. At 375px: open the drawer, Tab through every item and confirm focus never escapes; Escape closes; focus is back on the hamburger.
3. Same, closing via scrim click instead of Escape.
4. Confirm body scroll is locked while the drawer is open and restored after.
5. Switch language from the drawer on `/uk/products?cat=phones` — lands on `/en/products?cat=phones` with the drawer closed.
6. Open the language menu, then the user menu — the first closes.
7. Resize from 375px to 1440px with the drawer open.
8. axe at 375px and 1440px, drawer closed and open, both locales.
9. Screen-reader pass: landmarks announced, cart button announces its state, drawer announces as a dialog.
10. Grep the rendered DOM for every V1-removed affordance.

## 9. Dependencies and assumptions

- **Depends on:** Phase 3 (primitives, theme) and Phase 5 (i18n, routing) — both landed.
- **No new dependencies.** Icons are hand-rolled by decision 5.5.
- **Assumes** no test stack (T-045/T-047 pending), so verification is manual + axe, with a deferred-coverage list. This is the third phase running that way; the focus-trap logic is the strongest candidate yet for regression tests.
- **Assumes** Redux absence is temporary and `useDrawer` will be rewired at T-042.

## 10. Contradictions resolved (recorded so the choices are traceable)

| # | Conflict | Resolution |
| --- | --- | --- |
| C-1 | Tablet: condensed nav vs drawer | Drawer below 1024 (§5.1) |
| C-2 | Container 1240 vs theme's 1080 | 1240; theme corrected (§5.2) |
| C-3 | `layout.header.*` vs `header.*` | §25 catalogue (§5.9) |
| C-4 | Does the drawer contain search? | No — brief and prototype agree; T-024's "search" is the outlier |
| C-5 | `useScrollDirection` location | Not built (§5.3) |
| C-6 | UserMenu Wishlist | Dropped — roadmap is scope authority (§5.6) |
| C-7 | Phase 4 mounts `StoreProvider` | Deferred to Phase 7 (§5.7) |
| C-8 | `LocaleProbe` deleted Phase 4 or 8 | Phase 8 (§5.8) |
| C-9 | Cart badge 10.5px vs 12px floor | 12px floor wins |
| C-10 | Design touch targets below 44px | `@media (pointer: coarse)` bump, the pattern `Button` set |
| C-11 | Footer grid 1.4fr vs 1.5fr | Moot — 2 columns now (§5.4) |
| C-13 | Nav label "Gaming" vs id `tablets` | Five real categories (§5.10) |
| C-14 | `@/router` barrel breaks client code | Fixed (§5.11) |

## 11. Definition of Ready

- [x] Requirements documented — this file
- [x] Acceptance criteria written before implementation — §6
- [x] Edge cases listed — §7
- [x] Out-of-scope explicit — §4
- [x] Design reference linked — brief §2–§6, `INTERACTION_SPEC.md` §1/§9/§10/§25
- [x] Release scope confirmed against `RELEASE_ROADMAP.md` — shell is V1; search wiring, cart count and auth menu are later phases
- [x] Dependencies known — §9, none new
- [x] Test scenarios listed — §8

**Open for maintainer sign-off:** the Track B escalation (§2) and the twelve decisions in §5 — particularly **5.2** (correcting a shipped theme value), **5.4** (dropping two footer columns from the design) and **5.3** (not building a file the phase's own list names).
