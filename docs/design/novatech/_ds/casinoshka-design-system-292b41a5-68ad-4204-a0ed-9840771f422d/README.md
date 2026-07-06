# Casinoshka — Design System

> Luxury, high-roller **online casino / iGaming** brand. Deep felt-green and gold over
> near-black, with red reserved for *live* and *heat*. Monte-Carlo elegance meets modern
> iGaming. The name **Casinoshka** carries a warm Slavic diminutive ("-shka") — premium, but
> never cold; the house that knows your name.

This is a **greenfield brand** generated for this project. There was **no source codebase,
Figma file, or existing brand** — all identity, color, type, voice, and components below were
created from a single brief: *"luxury gold & black online casino, felt-green + gold + red."*
Treat everything here as the canonical reference until real brand assets supersede it.

**Sources provided:** none (brief only). If you have real Casinoshka assets — logo files,
licensed fonts, marketing copy, product screenshots — share them and this system should be
re-anchored to match.

---

## What Casinoshka is

A premium online casino platform. The core surface is a **marketing landing page** that sells
the experience and funnels to sign-up: a cinematic hero, a curated game grid (slots, live
dealer, table games), a stack of **promo & bonus** offers (welcome package, weekly cashback,
VIP), trust/licensing strip, and footer. The product voice is that of a discreet, generous host
at a private table — confident, warm, a little theatrical, never desperate or spammy.

The system is **dark-first**. There is no light mode; the felt is always green and the room is
always dim and gilded.

---

## CONTENT FUNDAMENTALS — how Casinoshka writes

**Voice:** the gracious high-roller host. Generous, assured, a touch of old-world glamour.
Sells the *feeling* of arrival and reward, not odds or mechanics.

- **Person:** Speaks to **you** ("Your seat is waiting", "Claim your welcome"). The house refers
  to itself sparingly as **we / the house**. Never "users" or "players" in marketing copy — they
  are **members** or **guests**.
- **Casing:** Display headlines are **Title Case** or elegant sentence case. UI labels,
  eyebrows, and CTAs use **letterspaced UPPERCASE** ("JOIN THE TABLE", "CLAIM BONUS",
  "LIVE NOW"). Body copy is sentence case.
- **Length:** Headlines are short and declarative (3–6 words). Body is one or two tight
  sentences. No paragraphs of marketing prose.
- **Numbers are heroes.** Bonus amounts, multipliers, and jackpots are set large in the Didone
  numerals with the gold foil: **"€1,500 + 200 Spins"**, **"x2 Cashback"**, **"€48,210 won
  tonight"**. Always format currency with the symbol leading and thousands separators.
- **Tone of CTAs:** invitational, not pushy. "Take Your Seat", "Claim Your Welcome",
  "Spin Now", "Enter the VIP Salon" — over "SIGN UP NOW!!!".
- **Emoji:** **No emoji.** Ever. Heat and delight come from gold, motion, and the card suits
  (♠ ♥ ♦ ♣), not 🎰🤑.
- **Punctuation:** Restrained. No exclamation-mark spam — at most one, for a genuine win moment.
  Em-dashes and thin spaces are welcome for elegance.
- **Compliance, handled gracefully:** Responsible-gambling and 18+/licensing lines are present
  but quiet — set in `--fg-3`, small, never shouting, always honest ("Play responsibly. 18+.").

**Examples**
- Hero: *"The House Always Welcomes You."* / sub: *"Live dealers, 4,000+ games, and a welcome
  worth taking your seat for."*
- Promo: eyebrow `WELCOME PACKAGE` → headline *"€1,500 + 200 Spins"* → body *"Matched across
  your first three deposits. No fine print at the table."*
- Badge microcopy: `LIVE NOW` · `HOT` · `NEW` · `VIP ONLY` · `x2`
- Empty/holding: *"Shuffling the deck…"*

---

## VISUAL FOUNDATIONS

**Overall feel:** a dim, gilded room. Near-black backgrounds with a **green undertone** (the
felt), gold as the precious accent, deep red for live energy. High contrast between the dark
field and bright gold. Calm and expensive at rest; theatrical at the win.

**Color**
- Base is `--ink-800 #0A0F0C` (near-black, faintly green). Felt greens (`--felt-900/800`,
  `--green-700 #0E5C3A`) build depth. Gold (`--gold-500 #D4AF37`, champagne `--gold-300 #F1DA8C`)
  is the hero accent. Red (`--red-500 #D7263D`) is **only** for live/hot/loss/danger.
- Text is **warm ivory** (`--fg-1 #F6F1E4`), never pure white. Muted text is warm taupe.
- **Gold is precious — use it sparingly.** One gold focal point per view (the CTA, the jackpot,
  the wordmark). When everything is gold, nothing is. Surfaces are felt/dark; gold is the jewel.

**Type**
- Display & headings: **Bodoni Moda** (high-contrast Didone) — drama and fashion-luxury. Used
  for hero headlines and big numerals.
- UI & body: **Hanken Grotesk** — clean, legible humanist grotesque. Used for everything
  functional: nav, buttons, labels, body, tables.
- Eyebrows/labels: Hanken, UPPERCASE, `letter-spacing: 0.22em`, gold.
- The **gold-foil text clip** (`.foil`) is reserved for the wordmark and the single biggest
  number on a view.

**Backgrounds**
- Layered near-black with subtle radial felt-green glow toward the top/center (vignette inward).
- A faint **felt texture** and a low-opacity **gold filigree / art-deco** motif may sit behind
  hero and section dividers — always low contrast, never busy.
- No bluish-purple gradients. No stock photography of dice/cash. Imagery, when used, is
  **cinematic, warm, low-key**: a baccarat table edge in shadow, gold light, shallow depth of
  field, deep blacks. B-roll mood, not literal slot machines.

**Radii** — soft but architectural. Cards `--r-lg 18px`, tiles/buttons `--r-md 12px`, chips/pills
fully round (`--r-pill`). Nothing sharp-cornered; nothing bubbly.

**Borders & hairlines** — gold at low opacity (`--hairline rgba(212,175,55,.16)`). Cards get a
1px gold hairline + an inner top sheen (`--inset-sheen`) to read like polished surfaces.

**Shadows / elevation** — deep, soft, black drop shadows for lift (`--shadow-2/3`). The special
move is the **gold glow** (`--glow-gold`) on the primary CTA and on a hovered/active feature
tile — a ring of gold light. Green and red glows exist for success/live states.

**Cards** — felt/dark surface (`--surface-1`), 1px gold hairline, `--r-lg`, `--shadow-2`, inner
sheen on top edge. On hover they lift (translateY −4px) and the hairline brightens toward
`--hairline-strong`. Feature/bonus cards may carry a faint gold filigree corner.

**Buttons**
- **Primary** = gold foil fill, dark ink text, `--glow-gold`, weight 700. The single most
  important action. Hover brightens the foil + lifts; press shrinks `scale(.97)`.
- **Secondary** = transparent with gold hairline + gold text; hover fills `rgba(gold,.08)`.
- **Ghost** = ivory text, no border; hover ivory at low alpha.
- Pill or `--r-md` depending on context; CTAs in hero are pill.

**Hover** — lift + brighten (gold hairline → strong, foil → lighter), `--dur 220ms --ease-lux`.
**Press** — `scale(.97)`, no color inversion. **Focus** — 2px gold ring offset for accessibility.

**Motion** — restrained and luxurious. Fades and short rises (`translateY 8–16px → 0`) on
entrance, `--ease-out`. The one indulgence: a slow **gold shimmer sweep** across the wordmark /
primary CTA / jackpot numerals (a diagonal highlight that drifts every few seconds). Live badges
get a soft pulsing red dot. No bounces, no spinners-as-decoration, respect
`prefers-reduced-motion`.

**Transparency / blur** — sticky header is `backdrop-filter: blur` over the dim field with a
hairline bottom border. Modals/drawers dim the room behind with a black scrim + slight blur.

**Layout** — generous, centered, max content width ~1240px with comfortable gutters. Strong
vertical rhythm via the spacing scale. Sticky top nav. Asymmetry is fine in the hero; grids are
tidy.

---

## ICONOGRAPHY

- **Card suits are the native icon language.** Use the **Unicode suits ♠ ♥ ♦ ♣** for brand
  flourishes, list bullets, dividers, and decoration. Spades/clubs render gold or ivory; hearts/
  diamonds may take red. They are the most "Casinoshka" mark after the chip emblem.
- **UI icons: [Lucide](https://lucide.dev) via CDN** (`https://unpkg.com/lucide@latest`).
  Chosen for its consistent 2px stroke and rounded joins, which sit well against the refined type.
  Casino-relevant glyphs in use: `dice-5`, `spade`, `club`, `diamond`, `heart`, `crown`, `gem`,
  `coins`, `trophy`, `wallet`, `gift`, `sparkles`, `shield-check`, `lock`, `headphones`,
  `chevron-right`, `user`, `bell`. **SUBSTITUTION FLAG:** Lucide is a stand-in icon set selected
  for fit — there is no original Casinoshka icon library. Swap if a real one is provided.
- Icons are **monoline**, sized 18–24px in UI, gold or ivory, never multicolor.
- **No emoji as icons.** No random Unicode dingbats beyond the four suits.
- The **chip emblem** (`assets/casinoshka-emblem.svg`) is the master mark; the spade inside it is
  the reusable monogram for favicons and avatars.

---

## FONTS (substitution notice)

There are no licensed Casinoshka fonts. Both families are **Google Fonts**, chosen to fit the
luxury direction and loaded via CDN `@import` in `colors_and_type.css`:

| Role | Family | Why |
|---|---|---|
| Display / headings / numerals | **Bodoni Moda** | High-contrast Didone — fashion-luxury drama |
| UI / body / labels | **Hanken Grotesk** | Clean, legible humanist grotesque |

⚠️ **If you have brand-licensed typefaces, send them** — drop the files in `fonts/` and update
the `@import` + `--font-*` vars. Until then these substitutes are canonical.

---

## INDEX — what's in this system

| Path | What |
|---|---|
| `README.md` | This file — context, voice, visual foundations, iconography, index |
| `colors_and_type.css` | All design tokens: color, type, spacing, radii, shadow, motion (CSS vars) |
| `SKILL.md` | Agent-Skill manifest for using this system in Claude Code |
| `assets/casinoshka-emblem.svg` | Master chip mark (spade monogram) |
| `assets/casinoshka-wordmark.svg` | Emblem + wordmark lockup |
| `assets/` | + imagery direction notes |
| `preview/` | Design-System-tab cards (type, color, spacing, components, brand) |
| `ui_kits/landing/` | Landing-page UI kit — React/JSX components + interactive `index.html` |

**Start here if you're an agent:** read `SKILL.md`, then this README, then
`colors_and_type.css`, then open `ui_kits/landing/index.html` to see the components assembled.
