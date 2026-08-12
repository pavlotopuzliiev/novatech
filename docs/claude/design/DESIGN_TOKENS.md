# DESIGN_TOKENS.md — NovaTech Store

**Source of truth.** Values extracted verbatim from `docs/design/novatech/NovaTech Store.dc.html` (inline styles + `<style>` head block) and cross-checked against `docs/design/novatech/NovaTech Explorations.dc.html` and the Casinoshka DS scaffold at `docs/design/novatech/_ds/.../colors_and_type.css`. Where the prototype uses a raw hex that differs from a DS token, we honor the **prototype value** (NovaTech is the target, DS is stale scaffold).

These tokens will map 1:1 into `src/styles/theme.ts` when Phase 3 of `docs/claude/IMPLEMENTATION_PLAN.md` begins.

---

## 1. Colors

### 1.1 Backgrounds & Surfaces (dark-first)

| Token                  | Value       | Role                                              |
| ---------------------- | ----------- | ------------------------------------------------- |
| `colors.pageBase`      | `#08080A`   | Outermost page shell (`body` background)          |
| `colors.appFrame`      | `#0D0D0F`   | The main app frame under the header               |
| `colors.surface`       | `#141317`   | Cards, list rows, panels                          |
| `colors.surfaceAlt`    | `#17161A`   | Slight variant used in category tiles             |
| `colors.raised`        | `#1c1b20`   | Raised elements (filter pills, thumbnails ring)   |
| `colors.raisedAlt`     | `#221F26`   | Highest-lift surface (rare)                       |
| `colors.overlay`       | `rgba(4,4,6,.6)` | Backdrop scrim behind drawers and modals    |
| `colors.overlayBlur`   | `blur(3px)` | `backdrop-filter` applied to scrim                |
| `colors.headerBlur`    | `blur(16px)`| `backdrop-filter` applied to sticky header        |
| `colors.headerFill`    | `rgba(10,10,12,.82)` | Semi-opaque header background (desktop)  |
| `colors.headerFillMob` | `rgba(10,10,12,.9)`  | Semi-opaque header background (mobile)   |
| `colors.drawer`        | `#101013`   | Cart drawer, mobile menu, filter drawer background |
| `colors.dropdown`      | `#141318`   | Dropdown menus (search suggestions, profile, lang)|
| `colors.inputBg`       | `#0f0e12`   | Form input background                             |
| `colors.inputBgAlt`    | `#121115`   | Alternate form input background (Explorations)    |
| `colors.mediaFrom`     | `#26242c`   | Radial-gradient start for product image tiles     |
| `colors.mediaTo`       | `#121116`   | Radial-gradient end for product image tiles       |
| `colors.mediaFromWarm` | `#23222c`   | Alternate media gradient start (auth panel)       |

### 1.2 Text (warm ivory + muted greys)

| Token                | Value       | Role                                             |
| -------------------- | ----------- | ------------------------------------------------ |
| `colors.text.primary`   | `#F6F1E4` | Body text and headings on dark surfaces          |
| `colors.text.secondary` | `#C7BFA8` | Softer secondary text (rarely used)              |
| `colors.text.muted`     | `#9a9ea4` | Muted body text (sub-copy) — **and all captions, footer legal, VAT hints, and metadata** |
| `colors.text.muted2`    | `#71757B` | Large text only (≥24px, or ≥18.66px bold) — **not body text** |
| `colors.text.subtle`    | `#5b5f66` | Decorative / non-informational use only — **not text of any size** |
| `colors.text.disabled`  | `#5b5f66` | Disabled elements only (exempt from contrast minimums, WCAG 1.4.3) |
| `colors.text.onGold`    | `#15140f` | Dark text on the ivory / gold gradient buttons   |
| `colors.text.onGoldDeep`| `#1A1206` | Slightly deeper dark text on gold foil gradient  |
| `colors.text.inverse`   | `#0D0D0F` | Dark text on white "N" logo square               |

> **Amendment 2026-08-12 (Phase 3) — accessibility.** The roles above were re-scoped after the tokens were measured against real surfaces. `text.subtle` renders at **3.12:1** on `pageBase`, **2.88:1** on `surface` and **2.67:1** on `raised`; `text.muted2` at **4.32:1** / **3.99:1**. Both fall below the 4.5:1 AA minimum for normal-size text, and `subtle` fails even the 3:1 large-text bar on `surface` and `raised` — so it is no longer assigned to text at any size. Captions, footer legal, VAT hints and metadata now use `text.muted` (**7.43:1** on `pageBase`, **6.87:1** on `surface`).
>
> The hex values are unchanged: this is a role re-scope, not a colour re-pick. Changing the palette is a design decision and remains open if a dimmer informational tone is wanted — it would need values that clear 4.5:1. Accessibility is a hard V1 requirement (`CLAUDE.md` rule 12), so the roles could not keep pointing at failing pairs. Mirrored in `src/styles/theme.ts`; see `docs/reviews/REVIEW_LOG.md` Phase 3.

### 1.3 Brand — Gold (used sparingly)

| Token                  | Value                                                                | Role                                                      |
| ---------------------- | -------------------------------------------------------------------- | --------------------------------------------------------- |
| `colors.gold.200`      | `#FBEFC4`                                                            | Very lightest tint (unused in NovaTech prototype)          |
| `colors.gold.300`      | `#F1DA8C`                                                            | Champagne highlight; used for gold text on cards (PDP price on 3c) |
| `colors.gold.400`      | `#E4C45C`                                                            | Eyebrow / label text, focus ring, accent icons             |
| `colors.gold.500`      | `#D4AF37`                                                            | Filter chip active fill, range slider thumb, cart badge     |
| `colors.gold.600`      | `#B8902F`                                                            | Not typically used in NovaTech                            |
| `colors.gold.foil`     | `linear-gradient(135deg, #F1DA8C 0%, #D4AF37 60%, #A8801F 100%)`      | The single "hero CTA" — Checkout button background         |
| `colors.gold.glow`     | `0 0 0 1px rgba(212,175,55,.4), 0 10px 26px rgba(212,175,55,.16)`     | Attached to gold CTA button + Order-Placed halo            |
| `colors.gold.badgeBg`  | `rgba(212,175,55,.14)`                                                | "New" badge background                                     |
| `colors.gold.badgeBd`  | `rgba(212,175,55,.3)`                                                 | "New" badge border                                         |

### 1.4 Semantic

| Token                | Value       | Role                                              |
| -------------------- | ----------- | ------------------------------------------------- |
| `colors.success`     | `#5FD79E`   | "Save −13%" pill text, in-stock label text        |
| `colors.successBg`   | `rgba(24,154,94,.14)` | Success pill background                     |
| `colors.successBd`   | `rgba(24,154,94,.3)`  | Success pill border                          |
| `colors.danger`      | `#E5484D`   | Error border, error caption, filled wishlist heart |
| `colors.dangerBg`    | `rgba(229,72,77,.08)` | Payment-declined banner background          |
| `colors.dangerBd`    | `rgba(229,72,77,.3)`  | Payment-declined banner border              |
| `colors.dangerMuted` | `#F0A0A2`   | Muted danger text (banner body)                   |
| `colors.dangerText`  | `#d6a6a8`   | Softest danger text tone (banner secondary)       |

### 1.5 Lines & hairlines

| Token                     | Value                          | Role                                             |
| ------------------------- | ------------------------------ | ------------------------------------------------ |
| `colors.line.default`     | `rgba(255,255,255,.08)`        | Default section border, header bottom            |
| `colors.line.card`        | `rgba(255,255,255,.07)`        | Product card border, footer top rule             |
| `colors.line.soft`        | `rgba(255,255,255,.06)`        | Softest divider inside cards                     |
| `colors.line.control`     | `rgba(255,255,255,.12)`        | Filter input, dropdown container border          |
| `colors.line.controlOn`   | `rgba(255,255,255,.14)`        | Focus / active border on controls                |
| `colors.line.strong`      | `rgba(255,255,255,.16)`        | Quantity stepper, secondary CTA outline          |
| `colors.line.stronger`    | `rgba(255,255,255,.18)`        | Learn-more secondary button                      |
| `colors.line.brightHover` | `rgba(255,255,255,.2)`         | Card border on hover                             |
| `colors.line.avatarOn`    | `rgba(255,255,255,.28)`        | Avatar / cart button border on hover             |
| `colors.line.dashed`      | `1px dashed rgba(255,255,255,.12)` | Empty-state container, add-address card       |
| `colors.line.gold`        | `rgba(212,175,55,.16)`         | Gold hairline (trade-in band, address default)    |
| `colors.line.goldStrong`  | `rgba(212,175,55,.3)`          | Gold hairline strong (badge border, radio ring)   |
| `colors.line.goldFocus`   | `rgba(212,175,55,.5)`          | Gold focus / active border (selected radio row)   |
| `colors.line.goldRing`    | `rgba(212,175,55,.4)`          | Ring shadow around gold CTA                       |

### 1.6 Selection

| Token                    | Value                        | Role                                                     |
| ------------------------ | ---------------------------- | -------------------------------------------------------- |
| `colors.selection.bg`    | `#D4AF37`                    | `::selection` background                                 |
| `colors.selection.text`  | `#15140f`                    | `::selection` text                                       |

### 1.7 Extras seen in decorative artwork

`#C7C2B6`, `#CFCabc`, `#D2CDC0` — used only as SVG stroke colors on placeholder product glyphs. These do **not** enter the theme; they are decorative and will be replaced by product photography.

---

## 2. Typography

### 2.1 Font families

Loaded via Google Fonts in the `.dc.html` head:

```
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@500;600;700;800&family=Inter:wght@400;500;600;700&display=swap">
```

| Token                     | Value                                                                    | Role                                                      |
| ------------------------- | ------------------------------------------------------------------------ | --------------------------------------------------------- |
| `typography.fontFamily.display` | `'Manrope', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif` | H1–H4, wordmark, product headline, big numerals            |
| `typography.fontFamily.ui`      | `'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`    | Body, buttons, nav, labels, inputs, badges, captions       |
| `typography.fontFamily.num`     | `'Manrope', system-ui, sans-serif`                                     | Prices, order totals, order numbers                        |
| `typography.fontFamily.mono`    | `ui-monospace, Menlo, monospace`                                       | Rare — Exploration ID chips (`1a`, `2b`) only              |

Cyrillic coverage: **both Manrope and Inter include full Cyrillic**, honoring the `en` + `uk` locale requirement.

### 2.2 Font weights

| Token                        | Value | Where                                                |
| ---------------------------- | ----- | ---------------------------------------------------- |
| `typography.weight.regular`  | `400` | Body                                                  |
| `typography.weight.medium`   | `500` | Value cells in specs table, secondary form values     |
| `typography.weight.semibold` | `600` | UI buttons, headings, labels, product names           |
| `typography.weight.bold`     | `700` | Section titles ("Order summary"), badges, hero H1     |
| `typography.weight.extrabold`| `800` | Available in Manrope; used sparingly on display H1    |

### 2.3 Font sizes

Extracted from actual inline usage in the prototype. Where the value is fluid (`clamp`), the clamp is preserved.

| Token                          | Value                       | Role                                                  |
| ------------------------------ | --------------------------- | ----------------------------------------------------- |
| `typography.size.caption`      | `9px`–`10.5px`              | Legal / very fine print (footer legal is `12px`; smallest is 9px in prototype nav labels; production floor should be `12px`) |
| `typography.size.caption2`     | `11px`                      | Category counts, badges, order-number code style       |
| `typography.size.small2`       | `11.5px`                    | Card meta (rating count), muted metadata               |
| `typography.size.small`        | `12px`                      | Label text, tertiary captions                          |
| `typography.size.small3`       | `12.5px`                    | Breadcrumbs, footer text, dropdown labels              |
| `typography.size.body-sm`      | `13px`                      | Section subtitles, card CTAs, muted body               |
| `typography.size.body-sm2`     | `13.5px`                    | Nav labels, section sub-copy, footer link text         |
| `typography.size.body`         | `14px`                      | Base UI text (specs value, nav, buttons)               |
| `typography.size.body-lg2`     | `14.5px`                    | PDP tab text, PDP add CTA, footer link                 |
| `typography.size.body-lg`      | `15px`                      | Cart line title, checkout section titles               |
| `typography.size.h4`           | `16px`                      | Small section title ("Order history", "Wishlist")      |
| `typography.size.h3`           | `18px`                      | Cart total emphasis, trade-in title                    |
| `typography.size.price`        | `17px`                      | Card price                                             |
| `typography.size.h2`           | `clamp(24px, 3vw, 32px)`    | Section titles ("Featured", "Shop by category")        |
| `typography.size.h1`           | `clamp(30px, 4vw, 44px)`    | Page titles (Cart, Checkout, My account, PLP title)    |
| `typography.size.pdpTitle`     | `clamp(26px, 3vw, 36px)`    | PDP product title                                      |
| `typography.size.hero`         | `clamp(38px, 5vw, 64px)`    | Home hero H1 headline                                  |
| `typography.size.orderPlaced`  | `32px`                      | Order confirmed headline                               |
| `typography.size.pdpPrice`     | `30px`                      | PDP price                                              |
| `typography.size.authTitle`    | `26px`                      | Auth pane title                                        |

> Note: production `theme.ts` should collapse the many close-neighbor sizes above into a scale. The mapping we propose is:
> `xxs 10 · xs 11 · sm 12 · md 13 · base 14 · lg 15 · xl 17 · 2xl 20 · 3xl 24 · display via clamp()`. Feature Module agents map inline pixel sizes to the nearest step during implementation. Line count in components stays low.

### 2.4 Line heights

| Token                        | Value        | Role                                             |
| ---------------------------- | ------------ | ------------------------------------------------ |
| `typography.lineHeight.tight`| `1.0`        | Hero display                                     |
| `typography.lineHeight.snug` | `1.05`       | Page titles, section H2                          |
| `typography.lineHeight.tightUI` | `1.1`     | PDP title, order-placed title                    |
| `typography.lineHeight.normal` | `1.5`      | Body copy default                                |
| `typography.lineHeight.relaxed`| `1.6`      | Hero lede, description, footer tagline           |
| `typography.lineHeight.loose`| `1.7`        | PDP overview paragraph                           |

### 2.5 Letter spacing

| Token                        | Value        | Role                                             |
| ---------------------------- | ------------ | ------------------------------------------------ |
| `typography.tracking.tight`  | `-.03em`     | Hero H1                                           |
| `typography.tracking.tight2` | `-.02em`     | Global heading default (`h1,h2,h3,h4`)            |
| `typography.tracking.tight3` | `-.01em`     | Wordmark, page titles                             |
| `typography.tracking.normal` | `0`          | Body                                              |
| `typography.tracking.eyebrow`| `.22em`      | Eyebrow / label UPPERCASE                         |
| `typography.tracking.pill`   | `.12em`      | Badge / pill UPPERCASE                            |
| `typography.tracking.tag`    | `.14em`      | Footer h4 UPPERCASE                               |
| `typography.tracking.label`  | `.16em`      | Review-section label UPPERCASE                    |
| `typography.tracking.button` | `.03em`      | Button                                            |
| `typography.tracking.eyebrow2`| `.28em`     | Nothing-style flagship eyebrow (exploration 1b)   |
| `typography.tracking.wordmark`| `.5px`      | Header wordmark tracking                          |

### 2.6 Text transforms

- `text-transform: uppercase` — used on: eyebrow, label, badge, section h4 label, address-section label, order-number label.
- Sentence case elsewhere (headlines, body, buttons).

---

## 3. Spacing Scale (4pt)

All measurements observed in the prototype resolve to multiples of 2–4px on a 4pt base.

| Token         | Value | Common usage                                       |
| ------------- | ----- | -------------------------------------------------- |
| `spacing.0`   | `0`   | —                                                  |
| `spacing.1`   | `4`   | Icon-gap, small chip inner                         |
| `spacing.2`   | `8`   | Chip padding, small stack gap                      |
| `spacing.3`   | `12`  | Card padding-y minor, button gap                   |
| `spacing.4`   | `16`  | Section vertical, card padding, drawer edge        |
| `spacing.5`   | `20`  | Card padding-x, form field gap                     |
| `spacing.6`   | `24`  | Section title spacing, panel padding               |
| `spacing.7`   | `28`  | Site gutter (desktop)                              |
| `spacing.8`   | `32`  | Larger padding, avatar circle                      |
| `spacing.10`  | `40`  | Section rhythm                                     |
| `spacing.12`  | `48`  | Section rhythm (large)                             |
| `spacing.16`  | `64`  | Between major sections                             |
| `spacing.20`  | `80`  | Empty-state vertical padding                       |
| `spacing.24`  | `96`  | Rare                                               |

Gutters:
- `gutter.mobile` = `16px`
- `gutter.desktop` = `28px`

---

## 4. Border Radius

| Token       | Value    | Role                                                            |
| ----------- | -------- | --------------------------------------------------------------- |
| `radii.none`| `0`      | —                                                                |
| `radii.xs`  | `5px`    | Small tag / language pill (rare)                                 |
| `radii.sm`  | `7px`    | Small avatar tile, small brand square                            |
| `radii.md`  | `8px`    | Logo tile 30×30, small chip                                      |
| `radii.md2` | `9px`    | Menu item pill hover                                             |
| `radii.md3` | `10px`   | Input, small badge                                               |
| `radii.md4` | `11px`   | Card-in-order-summary thumbnail                                  |
| `radii.lg`  | `12px`   | Input, secondary buttons, dropdown menu                          |
| `radii.lg2` | `13px`   | Cart line thumbnail (66×66 uses 11px, 84×84 uses 13px)           |
| `radii.xl`  | `14px`   | Card                                                             |
| `radii.xl2` | `16px`   | Product card, category tile, filter drawer top                   |
| `radii.2xl` | `18px`   | Cart summary card, error state container                         |
| `radii.3xl` | `20px`   | PDP gallery, trade-in banner                                     |
| `radii.4xl` | `22px`   | Filter drawer header radius top                                  |
| `radii.pill`| `999px`  | Buttons, chips, pills, badges, quantity stepper                  |

Production `theme.ts` should reduce this to a canonical set: `sm 6 · md 10 · lg 12 · xl 16 · 2xl 20 · pill 9999`. Odd values like 11, 13, 14 collapse into the nearest step.

---

## 5. Shadows / Elevation

| Token                       | Value                                                          | Role                                                |
| --------------------------- | -------------------------------------------------------------- | --------------------------------------------------- |
| `shadow.sm`                 | `0 1px 2px rgba(0,0,0,.45)`                                    | Faint (rarely used)                                  |
| `shadow.md`                 | `0 10px 28px rgba(0,0,0,.45)`                                  | Card default                                         |
| `shadow.lg`                 | `0 20px 44px rgba(0,0,0,.4)`                                   | Card hover                                           |
| `shadow.xl`                 | `0 22px 56px rgba(0,0,0,.6)`                                   | Dropdown, suggestions panel                          |
| `shadow.2xl`                | `0 24px 60px rgba(0,0,0,.28)`                                  | Exploration reference frame outer shadow             |
| `shadow.drawerRight`        | `-30px 0 70px rgba(0,0,0,.6)`                                  | Cart drawer                                          |
| `shadow.drawerLeft`         | `18px 0 40px rgba(0,0,0,.5)`                                   | Mobile menu drawer (Exploration)                     |
| `shadow.dropdown`           | `0 22px 56px rgba(0,0,0,.6)`                                   | Dropdown menus (search, profile)                     |
| `shadow.dropdownSm`         | `0 20px 50px rgba(0,0,0,.6)`                                   | Small dropdown (language, states)                    |
| `shadow.toast`              | `0 18px 44px rgba(0,0,0,.5)`                                   | Toast pill                                           |
| `shadow.glow.gold`          | `0 0 0 1px rgba(212,175,55,.4), 0 10px 26px rgba(212,175,55,.16)` | Gold Checkout button, Order-Placed halo         |
| `shadow.glow.goldStrong`    | `0 0 0 1px rgba(212,175,55,.45), 0 10px 34px rgba(212,175,55,.20)` | Alternate (from DS)                             |
| `shadow.insetSheen`         | `inset 0 1px 0 rgba(246,241,228,.06)`                          | Card polished-surface highlight (Explorations use)   |
| `shadow.thumbShadow`        | `0 12px 30px rgba(0,0,0,.5)`                                   | Playing-card exploration only (unused in NovaTech)   |

---

## 6. Breakpoints

Extracted from the two-state prototype toggle + the DS breakpoints; interpolated to four tiers for production.

| Token                | Min-width | Notes                                            |
| -------------------- | --------- | ------------------------------------------------ |
| `breakpoints.mobile` | `0`       | Base — mobile-first                              |
| `breakpoints.tablet` | `768px`   | Two-column grids kick in, mobile drawer still preferred until 1024 |
| `breakpoints.desktop`| `1024px`  | Full desktop layout, sticky sidebar, 4-across product grid |
| `breakpoints.wide`   | `1440px`  | Content pinned at max-width, extra whitespace    |

Media query helpers to generate from the theme:
```
theme.mq.up(bp)   /* min-width */
theme.mq.down(bp) /* max-width, bp - 1 */
theme.mq.only(bp) /* between bp and next */
```

Explicit reference values in the prototype:
- `@media (max-width:900px)` inside the DS landing CSS collapses navigation to a drawer.
- `@media (max-width: 767px)` in `nt` prototype styles (implied by the `isMobile` state which flips at ~1024 in our production interpretation).

---

## 7. Z-index

Extracted from the prototype:

| Token          | Value | Role                                                              |
| -------------- | ----- | ----------------------------------------------------------------- |
| `z.base`       | `0`   | Default                                                            |
| `z.sticky`     | `40`  | Home header (DS landing)                                           |
| `z.header`     | `60`  | Sticky app header (both desktop and mobile)                        |
| `z.dropdown`   | `70`  | Dropdown menus (search suggestions, profile, language)             |
| `z.scrim`      | `100` | Backdrop scrim (cart drawer, mobile menu, filter drawer)           |
| `z.drawer`     | `101` | Drawer surfaces (cart, mobile menu, filter drawer)                 |
| `z.toast`      | `110` | Toast — above drawers, below modals                                |
| `z.stateMenu`  | `120` | Prototype-only "States ▾" dropdown (not shipped)                   |
| `z.navigator`  | `130` | Prototype-only navigator (not shipped)                             |

Production z-index scale (theme):
```
z: { base: 0, header: 60, dropdown: 70, scrim: 100, drawer: 101, toast: 110, modal: 1100 }
```

---

## 8. Motion / Transitions

### 8.1 Easings

| Token             | Value                                | Role                                                |
| ----------------- | ------------------------------------ | --------------------------------------------------- |
| `motion.ease.lux` | `cubic-bezier(.2,.7,.2,1)`           | Signature ease for drawers, cards, buttons          |
| `motion.ease.out` | `cubic-bezier(.16,1,.3,1)`           | Out-easing for fade / rise (from DS)                |
| `motion.ease.smooth` | `ease`                            | Fallback for simple `nt-fade`                       |

### 8.2 Durations

| Token              | Value    | Role                                          |
| ------------------ | -------- | --------------------------------------------- |
| `motion.duration.instant` | `120ms` | Focus, hover ring, small color transitions   |
| `motion.duration.base`    | `220ms` | Standard hover/lift, tab active               |
| `motion.duration.card`    | `220ms` | Card transform / border / shadow              |
| `motion.duration.route`   | `350ms` | Route enter fade                              |
| `motion.duration.drawer`  | `300ms` | Drawer slide in / out                         |
| `motion.duration.fadeSm`  | `250ms` | Small scrim fade                              |
| `motion.duration.rise`    | `300ms` | Toast rise, order-placed rise                 |
| `motion.duration.skeleton`| `1400ms`| `nt-skel` shimmer sweep                       |

### 8.3 Keyframes (defined in the prototype `<style>` head)

```
@keyframes nt-shimmer { 0%{background-position:-360px 0} 100%{background-position:360px 0} }
@keyframes nt-rise    { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:none} }
@keyframes nt-fade    { from{opacity:0} to{opacity:1} }
@keyframes nt-slidein { from{transform:translateX(100%)} to{transform:translateX(0)} }
@keyframes nt-slideup { from{transform:translateY(100%)} to{transform:translateY(0)} }
@keyframes nt-spin    { to{transform:rotate(360deg)} }
```

Map into styled-components `keyframes` in the theme; consumers reference by name.

### 8.4 Reduced motion

The DS honors `@media (prefers-reduced-motion: reduce)` for `.shimmer` and `.live-dot`. Our implementation extends the rule to:
- `.nt-skel` (skeleton shimmer)
- `nt-slidein`, `nt-slideup` (drawers)
- `nt-rise`, `nt-fade` (toast, route enter)
- Any translateY hover on cards (fall back to color-only hover)

Rule of thumb: under reduced motion, keep the state change (element becomes visible / active) but drop the animation.

---

## 9. Fonts (loading recipe)

Add to `src/app/layout.tsx` (or the locale layout) via `next/font/google`:

```ts
import { Manrope, Inter } from 'next/font/google';

export const manrope = Manrope({
  subsets: ['latin', 'latin-ext', 'cyrillic'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-display',
  display: 'swap',
});
export const inter = Inter({
  subsets: ['latin', 'latin-ext', 'cyrillic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-ui',
  display: 'swap',
});
```

Then in `<html className={`${manrope.variable} ${inter.variable}`}>` and consume via `var(--font-display)` / `var(--font-ui)` from the styled-components theme, or reference the CSS variables directly.

Cyrillic subset is **mandatory** for Ukrainian coverage.

---

## 10. Currency formatting

Prototype uses:
```js
eur(n){ return '€' + Number(n).toLocaleString('en-US'); }
```

Production must instead format via `Intl.NumberFormat` bound to the active locale, with `style: 'currency', currency: 'EUR'`. Money amounts are stored as **integer minor units (cents)** per `docs/claude/TECHNICAL_ARCHITECTURE.md` §8 — divide by 100 only at this display edge:
```ts
new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })
  .format(money.amount / 100)
```

✅ **Decided 2026-07-06:** `en` → `€1,199`; `uk` → `1 199 €` (locale-native placement/grouping from `Intl.NumberFormat`). V1 is EUR-only; UAH multi-currency is V2.

---

## 11. Icon system

Icons in the prototype are **inline stroked SVGs**, not from a package. Stroke width `1.7`–`2.4`, `stroke-linecap="round"`, `stroke-linejoin="round"`, `fill="none"`. This matches the visual language of Lucide.

Production plan:
- Use `lucide-react` for consistency (`search`, `chevron-down`, `x`, `menu`, `heart`, `globe`, `user`, `shopping-bag`, `check`, `alert-triangle`, `trash-2`, `sliders`, `arrow-left`, `arrow-right`, `filter`, `plus`, `minus`, `truck`, `shield-check`, `lock`, `credit-card`).
- Placeholder product art (phone / laptop / headphones / etc.) in the prototype must be replaced by real product images (`next/image`). If used as placeholders in skeletons, keep them as SVG components in `src/shared/icons/`.

---

## 12. Focus & keyboard

Global rule (from the DS): `outline: 2px solid #E4C45C; outline-offset: 2px` on `:focus-visible`. In production:
- Every interactive element must show a focus ring.
- Ring color is `colors.gold.400` on dark surfaces.
- On the ivory / gold CTAs, invert the ring to a dark ink color for contrast.
- Never `outline: none` without a replacement.

---

## 13. Reduced-motion CSS snippet (production)

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
    scroll-behavior: auto !important;
  }
}
```

Then whitelist keyframes that must still run (route enter, toast rise) if UX suffers without them.

---

## 14. Token drift & conflicts to avoid

- **Do not import** `docs/design/novatech/_ds/casinoshka-design-system-.../colors_and_type.css` at runtime. Its tokens include `--felt-*`, `--green-*` which belong to a different brand. Snapshot the values into `src/styles/theme.ts` yourself.
- Where the DS token and the prototype value disagree, **the prototype wins**. Example: DS's `--surface-1: #11261C` is greenish; NovaTech uses `#141317` (charcoal). Use `#141317`.
- Do not carry over the `.foil` shimmer sweep on typography — NovaTech's typography is quiet. Reserve motion-on-type for the Order-Placed check moment only.
