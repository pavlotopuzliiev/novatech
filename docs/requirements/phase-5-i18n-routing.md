# Phase 5 — i18n & Locale Routing (next-intl)

**Track:** B (full ceremony — i18n/routing)
**Tasks:** T-020 (route constants), T-021 (next-intl wiring), T-022 (move app under `[locale]`)
**Status:** Requirements ready — awaiting Definition of Ready sign-off
**Date:** 2026-08-12

**Runs before Phase 4 (Layout)** — decided 2026-08-12. Phase 4 mounts `[locale]/layout.tsx` and an intl provider that this phase creates, and its Header/Footer/Drawer are dense with user-facing text that `CLAUDE.md` rule 3 forbids hardcoding. `TASK_BREAKDOWN.md`'s dependency graph (`T-021 → T-022 → T-023`) already encoded this order.

Value authority: `PROJECT_SPEC.md` §9. Architecture authority: `TECHNICAL_ARCHITECTURE.md` §12. Behaviour contract: `INTERACTION_SPEC.md` §9, §25.

---

## 1. Why this phase exists

Every user-facing string in the store must come from a translation file, and every route must carry a locale prefix. Until that exists, no screen can be built without violating `CLAUDE.md` rule 3. This phase also decides the URL shape the entire app lives under, which is why it is Track B: getting `[locale]` routing wrong means re-homing every route later, and a locale resolved differently on server and client produces hydration mismatches that are hard to trace.

## 2. User stories

- **As a Ukrainian-speaking visitor**, I can switch to Ukrainian from the header and stay exactly where I was — same page, same filters — with my choice remembered on my next visit.
- **As any visitor**, the page announces its language correctly so my screen reader pronounces it properly.
- **As a visitor who lands on `/`**, I am sent to a real locale-prefixed URL rather than seeing a bare page.
- **As a developer**, adding a user-facing string without adding it to every locale file fails a check rather than shipping.

## 3. Scope

### In scope

**Routing and wiring**
- `src/i18n/routing.ts` — `defineRouting({ locales: ['en','uk'], defaultLocale: 'en', localePrefix: 'always' })`.
- `src/i18n/navigation.ts` — `createNavigation(routing)` exporting `Link`, `useRouter`, `usePathname`, `redirect`.
- `src/i18n/request.ts` — `getRequestConfig` loading messages per request.
- `src/middleware.ts` — `createMiddleware(routing)`, locale only (never auth — `TECHNICAL_ARCHITECTURE.md` §16).
- `next.config.mjs` — wrap with `createNextIntlPlugin`.
- `src/i18n/messages/en.json`, `uk.json`.

**Route move**
- `src/app/[locale]/layout.tsx`, `page.tsx`, `loading.tsx`, `error.tsx`, `not-found.tsx`.
- Root `src/app/layout.tsx` becomes a pass-through; `src/app/page.tsx` is deleted.

**Route constants (T-020)**
- `src/router/routes.ts`, `guards.ts`, `index.ts`. Guards are written but unused until auth (Phase 12).

**Also landing here** — two carried warnings from Phase 3 that come due now:
- **W-D:** delete `src/views/StyleGuide/` and its route. Leaving it would serve hardcoded English at `/uk`, breaking EN/UK parity the moment routing exists. (Its own docblock says "Phase 8"; W-D is the later, QA-approved decision and wins.)
- **W-C:** per-locale font subsets, so `/en` stops paying for Cyrillic. Phase 3 measured 6 preloads / 206,808 bytes on every route.

**Tooling**
- A message-parity check (`AGENTS_PLAN.md` §6 asks for a "missing-key lint pass" but no task owns it). Runs in CI: identical key sets across locales, and zero `__TODO__`.

### Explicitly out of scope

- **`sitemap.ts`, `robots.ts`, JSON-LD, `generateMetadata` with `alternates`/hreflang** — T-130/T-131/T-132, Phase N. T-130 also depends on the API layer (T-032), so it cannot be pulled forward. Only the metadata that the root-vs-`[locale]` split forces us to place is decided here.
- **Layout components** (Header, Footer, Drawer, LanguageSwitcher chrome) — Phase 4. This phase proves locale switching works via a temporary control, not the designed one.
- **Translating any real screen** — no screens exist yet.
- **Multi-currency** (UAH) — V2. EUR only, via `Intl.NumberFormat`.
- **`Accept-Language` detection** — see §4.3.
- **Additional locales, RTL** — backlog.

## 4. Decisions this phase must make (the source docs do not specify these)

**4.1 Root vs `[locale]` layout split.** `<html lang>` must vary by locale, and only the element that renders `<html>` can set it. Therefore `src/app/[locale]/layout.tsx` renders `<html lang={locale}>`, `<body>`, the fonts and `StyleProvider`; the root `src/app/layout.tsx` becomes a pass-through returning `children`. This is next-intl's documented pattern. The root layout keeps only the static `metadata` that is locale-independent.

**4.2 Unknown locale.** `/de/products` calls `notFound()` rather than redirecting, so a typo is a 404 and not a silent bounce to English. Validate the segment against `routing.locales` in the layout.

**4.3 `localeDetection` disabled, with the cookie handled explicitly.**

`PROJECT_SPEC.md` §9 asks for two things that pull against each other: "`/` redirects to `/en`" **and** "Cookie persistence of selected locale (`NEXT_LOCALE`)". next-intl's `localeDetection` is a single switch covering **both** the cookie and `Accept-Language`, so neither setting satisfies both requirements:

- `true` → the cookie works, but `Accept-Language` also decides the entry point. No document sanctions header sniffing, and the plan's own risk note warns against resolving locale differently on server and client.
- `false` → `/` is deterministic, but the cookie is never read, so "persistence" does nothing.

> **Correction (during implementation).** This section originally claimed next-intl would still read the cookie with detection off. That was wrong — verified empirically: with `localeDetection: false`, a `NEXT_LOCALE=uk` cookie still redirected `/` to `/en`.

Resolution: `localeDetection: false`, and `src/middleware.ts` resolves the bare `/` path itself — cookie if it names a supported locale, default locale otherwise, **never** `Accept-Language`. Everything else delegates to next-intl unchanged. This is the only configuration that satisfies both spec lines.

**4.4 Single source of truth for the locale list.** `src/lib/env.ts` already validates `NEXT_PUBLIC_SUPPORTED_LOCALES` as `z.enum(['en','uk'])`, and `routing.ts` declares the same list. `routing.ts` is authoritative for routing; the env var stays as a deployment-time assertion. `routing.ts` does **not** read from env — middleware runs in a context where a throwing env import is a poor failure mode, and next-intl needs the locale list statically.

**4.5 Middleware matcher.** Exclude `_next`, `api`, and any path containing a dot (static files):
`'/((?!api|_next|_vercel|.*\\..*).*)'`

**4.6 The temporary locale-switch control.** The designed `LanguageSwitcher` is Phase 4. To prove switching works here, `[locale]/page.tsx` renders a minimal, fully accessible pair of locale links — translation-driven, deleted or replaced in Phase 4.

## 5. Acceptance criteria

1. `/en` and `/uk` both render; `/` redirects to `/en`; `/de` returns 404.
2. `<html lang>` is `en` on `/en/...` and `uk` on `/uk/...`.
3. Switching locale from `/en/...?a=1&b=2` lands on `/uk/...?a=1&b=2` — pathname **and** query preserved.
4. Switching sets the `NEXT_LOCALE` cookie; a return visit to `/` honours it.
5. Every string on the rendered page comes from a message file — zero hardcoded user-facing text in `src/`.
6. `en.json` and `uk.json` have identical key sets, and **zero `__TODO__`** (this phase's keys are few enough to translate properly).
7. The parity check fails CI when a key exists in one locale but not the other, and when any `__TODO__` remains.
8. No deprecated next-intl APIs (`createSharedPathnamesNavigation`, `createLocalizedPathnamesNavigation`).
9. Middleware does not run on `_next`, `api`, or static files.
10. No hydration mismatch warning in the console on either locale.
11. `src/views/StyleGuide/` is gone, along with its route.
12. ~~`/en` preloads no Cyrillic font file; total font preload bytes per route drop measurably from the 206,808 measured in Phase 3.~~ — **NOT MET (recorded 2026-08-12, not waived silently).** Two approaches were measured and both rejected: separate Latin/Cyrillic declarations still emit 6 preloads, because next/font emits one per declaration in the module graph rather than per rendered `.variable`; and `preload: false` drops to **0 preloads on both locales**, removing preloading rather than localising it, which trades a measured 207KB for an unmeasured CLS/FOUT risk against the `PROJECT_SPEC.md` §6.9 budget of CLS ≤ 0.1. Preloads remain at the Phase 3 baseline. Carried as **W-C**, owner Frontend Architect, due before Phase 17; a real fix needs per-locale route groups so each locale's module graph contains only its own fonts.
13. Currency formats per locale via `Intl.NumberFormat` — `en` → `€1,199.00`, `uk` → `1 199,00 €` (exact `uk` grouping/decimals to be recorded from real ICU output, not asserted from the doc; `PROJECT_SPEC.md` §9 and `INTERACTION_SPEC.md` §24 disagree on the decimals).
14. axe reports zero serious/critical on `/en` and `/uk`; the locale control is keyboard operable with a visible focus ring.
15. `lint`, `typecheck`, `format:check`, `build`, `test` all pass.

## 6. Edge cases

- `/` with a `NEXT_LOCALE=uk` cookie → `/uk`, not `/en`.
- `/en` and `/uk` with query strings and hash fragments preserved across a switch.
- A locale-like but unsupported segment (`/de`, `/EN`, `/en-US`) → 404, not a crash.
- Trailing slash and double slash normalisation.
- A message key missing at runtime → falls back to the default locale and logs a dev warning; never renders a raw key to the user.
- Ukrainian strings run 15–30% longer than English (`RELEASE_ROADMAP.md` risk) — nothing may clip.
- Middleware must not intercept `/api/session` (Phase 12) or static assets.
- A user with JavaScript disabled must still get correct `lang` and content, since routing is server-side.

## 7. QA scenarios

1. Visit `/` → lands on `/en`. Clear cookies, set `NEXT_LOCALE=uk`, visit `/` → lands on `/uk`.
2. From `/en?x=1#frag`, switch to Ukrainian → `/uk?x=1#frag`.
3. Inspect `<html lang>` on both locales.
4. Visit `/de/anything` → 404 page, no crash.
5. Grep `src/` for user-facing string literals in JSX → none.
6. Delete a key from `uk.json` → the parity check fails. Restore → passes.
7. Run axe on `/en` and `/uk` → zero serious/critical.
8. Keyboard-only: reach and operate the locale control, focus ring visible throughout.
9. Compare font preload count and bytes on `/en` against the Phase 3 baseline.
10. Confirm no hydration warning in the console on either locale.

## 8. Dependencies and assumptions

- **Depends on:** Phase 3 (landed — `StyleProvider` moves into the locale layout).
- **New dependency:** `next-intl` — needs maintainer approval per Universal Rule #5, plus a `README.md` dependency-decision row. It is already named as the chosen library in `CLAUDE.md`, `PROJECT_SPEC.md` §9 and `TECHNICAL_ARCHITECTURE.md` §12, so this is a formality — but Phase 2's blocker B1 was exactly this omission.
- **Assumes:** the test stack still does not exist (T-045/T-047), so Track B's "dedicated test pass" produces manual verification plus the parity check, not automated tests. The parity check is a plain script, not a test-framework dependency.
- **Assumes:** `next.config.mjs` gains the next-intl plugin wrapper while retaining the Phase 1 and Phase 3 settings.

## 9. Contradictions found in the source documents

Resolved here so implementation is traceable rather than silently picking a side:

| Contradiction | Resolution |
| --- | --- |
| `TECHNICAL_ARCHITECTURE.md` §3 folder tree lists `src/i18n/config.ts` and "shared pathnames"; §12 lists `routing.ts`/`navigation.ts`/`request.ts` and bans the deprecated API | §12 wins. §3 is stale and will be corrected. |
| `AGENTS_PLAN.md` i18n checklist required `as-needed` prefixing | Corrected to `always` (2026-08-12) — every other doc mandates it. |
| `IMPLEMENTATION_PLAN.md` Phase 4 puts `[locale]/layout.tsx` in Layout; `TASK_BREAKDOWN.md` orders i18n first | Task order wins; Phase 4 block annotated. |
| `TECHNICAL_ARCHITECTURE.md` §2 calls middleware "locale + auth"; §16 says locale only | Locale only. |
| `PROJECT_SPEC.md` §9 says `uk` → `1 199 €`; `INTERACTION_SPEC.md` §24 says `1 199,00 €` | **Resolved by measurement.** Both are reachable, and both need an option neither doc mentions. Default `Intl.NumberFormat('uk', {style:'currency', currency:'EUR'})` yields **`1 199,00 EUR`** — the letters `EUR`, not the `€` symbol. Adding `currencyDisplay: 'narrowSymbol'` gives `1 199,00 €` (INTERACTION_SPEC's form); adding `maximumFractionDigits: 0` as well gives `1 199 €` and `€1,199` (PROJECT_SPEC's form, both locales). The money formatter must set **`currencyDisplay: 'narrowSymbol'`** or Ukrainian prices will read "EUR". Recorded here because the formatter lands in a later phase. |
| `StyleGuide` docblock says "removed Phase 8"; W-D says by the Phase 5 QA gate | W-D wins — it is the later, QA-approved decision. |
| `INTERACTION_SPEC.md` coverage matrix gives the language switcher no a11y tick, but `PROJECT_SPEC.md` §11 makes menu focus management a hard gate | Treat the matrix as a floor. The control is keyboard operable and axe-clean here; the full dropdown pattern is Phase 4's. |

## 10. Definition of Ready

- [x] Requirements documented — this file
- [x] Acceptance criteria written before implementation — §5
- [x] Edge cases listed — §6
- [x] Out-of-scope explicit — §3
- [x] Design reference linked — `INTERACTION_SPEC.md` §9, §25
- [x] Release scope confirmed against `RELEASE_ROADMAP.md` — EN/UK parity is V1; multi-currency, extra locales, hreflang audit are not
- [x] Dependencies known — §8 (needs `next-intl` approval)
- [x] Test scenarios listed — §7

**Open for maintainer sign-off:** approval of `next-intl` as a new dependency, and confirmation of the six decisions in §4 — particularly **4.3 (no `Accept-Language` detection)** and **4.1 (the root layout becomes a pass-through)**, since both shape every route in the app.
