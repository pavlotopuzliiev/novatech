# DESIGN_IMPLEMENTATION_BRIEF.md — NovaTech Store

Source assets: `docs/design/novatech/`
- `NovaTech Store.dc.html` — the interactive prototype (7 screens, both locales, all states). Canonical source of truth for structure, copy, and interactions.
- `NovaTech Explorations.dc.html` — design rationale + 3 alternate directions each for Home hero (1a/1b/1c), listing filter layout (2a/2b/2c), and product card (3a/3b/3c).
- `_ds/casinoshka-design-system-.../` — **stale / inherited scaffold**. It is loaded by the `.dc.html` file only for CSS variable scaffolding; NovaTech overrides fonts and repurposes only the color palette hues that fit the electronics brand. Do **not** implement casino iconography (playing-card suits, "felt-green" backgrounds, Bodoni Moda serif, luxury casino copy). See §8 "Implementation Risks."
- `screenshots/` — small typography direction thumbnails (Manrope + Inter chosen).

---

## 1. Overall Design Direction

Quoting the Explorations file verbatim, this is the design intent:

> "A premium dark-first storefront for **NovaTech**. I've taken the bound design system's bones — near-black surfaces, gold as a precious accent, the Manrope / Inter pairing, and its spacing, radii & shadow scales — and **neutralised the casino felt-green into a clean charcoal**, dialling gold back to a single quiet accent, with a clean modern sans type system in place of the dramatic serif. The result reads like Apple-grade minimalism with a boutique-electronics warmth (B&O / Nothing), not iGaming."

Distilled:
- **Dark-first**, near-black (`#0D0D0F`) charcoal — not the DS's felt-green.
- **Ivory (`#F6F1E4`) is the workhorse CTA color**, not gold. Ivory is the "primary" button background across Home, PDP, Cart, Account, Empty states.
- **Gold appears once per view** — reserved for the single most important action (the **Checkout** CTA in cart drawer + cart summary uses a gold gradient with glow), plus filter chip active fill, eyebrow labels, in-stock/new accent badges, and the Order-Placed confirmation halo. Never as a decorative flourish.
- **Manrope (display) + Inter (UI)** — clean, modern, humanist sans. Full Cyrillic support for Ukrainian.
- Currency: **EUR (€)** with `Intl.NumberFormat('en-US')` grouping.
- Locales: **`en`** (default) and **`uk`** — both present in the prototype dictionary.

---

## 2. Pages / Screens Found

Seven top-level screens (matches `docs/claude/PROJECT_SPEC.md` §4):

| # | Screen               | Prototype tab | Route (planned)                          |
| - | -------------------- | ------------- | ---------------------------------------- |
| 1 | Home                 | `home`        | `/`                                      |
| 2 | Shop / Listing (PLP) | `plp`         | `/products` (and category variants)      |
| 3 | Product Details (PDP)| `pdp`         | `/products/[slug]`                       |
| 4 | Cart                 | `cart`        | `/cart` (+ header drawer overlay)        |
| 5 | Checkout             | `checkout`    | `/checkout` and `/checkout/success/[id]` |
| 6 | Sign in / Register   | `auth`        | `/login`, `/register`                    |
| 7 | Account              | `account`     | `/profile`, `/profile/orders`, etc.      |

Cross-screen fragments present in the prototype:
- Desktop **header** (68px sticky, blur + hairline)
- Mobile **header** (56px sticky, blur + hairline)
- **Mobile menu drawer** (left slide-in with locale switcher)
- **Cart drawer** (right slide-in overlay)
- **Mobile filter drawer** (bottom sheet, 82% max-height)
- **Toast** (fixed, gold ✓ + fade-rise animation)
- **Footer** (grid of brand + 3 link columns + legal row)

The prototype navigator (top black bar with tab pills, "States ▾" dropdown, Desktop/Mobile toggle) is **not** part of the product — it is a Claude Design harness only. Do not port it.

---

## 3. Component Inventory

Extracted from the prototype. Names in bold are the components we will build; the file paths are the intended homes per `docs/claude/TECHNICAL_ARCHITECTURE.md`.

### Layout / Chrome (module: `Layout`)
- **`Header`** (desktop) — logo, primary nav, search, language switcher, profile menu, cart button + badge.
- **`MobileHeader`** — hamburger, logo, quick search icon, cart button + badge.
- **`Drawer`** (mobile menu) — nav list + language pill switcher.
- **`Footer`** — brand column + 3 link columns + legal row + payment strip.
- **`LanguageSwitcher`** — dropdown (EN / Українська); toggle set to `en` or `uk` and mirrored into `NEXT_LOCALE` cookie.
- **`UserMenu`** — avatar button + dropdown (name, email, links to My account / Orders / Wishlist / Sign out).
- **`Toast`** — bottom-center pill, gold check icon + text, 2200ms auto-dismiss.

### Primitives (module: `shared/ui`)
- **`Button`** — variants `primary` (ivory fill), `gold` (gold-foil gradient CTA — only used for Checkout), `secondary` (transparent + border), `ghost` (text-only).
- **`IconButton`** — round 32/36/38 px, transparent bg, ring border on hover.
- **`Input`** — dark bg `#0f0e12` / `#121115`, 1px hairline border, focus ring gold, error state red.
- **`Select`** — native `<select>` styled to match Input.
- **`Checkbox`** — 18×18 square, gold fill when checked with dark check icon.
- **`Radio`** — 18×18 circle with 5px gold ring when checked (payment method).
- **`Chip`** — filter chip (pill, active gold; inactive dark surface with hairline).
- **`Badge`** — pill, `new` (gold hairline + gold text), `sale` (red solid), `sold-out` (neutral), `in-stock` (green tint).
- **`Skeleton`** — `.nt-skel` shimmering block (720px linear gradient sweep, 1.4s).
- **`RangeSlider`** — native `<input type="range">` with `accent-color: #D4AF37`.
- **`QuantityStepper`** — pill-rounded − / value / + control (two sizes: 42×46 PDP, 32×32 cart page, 26×26 cart drawer).
- **`Rating`** — gold ★★★★★ glyphs + `(count)` in muted text.

### Products (module: `Products`)
- **`ProductCard`** — image area (radial gradient), badge slot, wishlist heart top-right, name, rating, price + compare (strike-through), add-to-cart button. Hover: `translateY(-4px)` + border brightens + shadow deepens. Uses `--card-border` = `rgba(212,175,55,.18)` when badge is "New".
- **`ProductGallery`** — hero (440px height desktop) + 4 thumbnails (74×74, border ring when active).
- **`SpecsTable`** — rows of key / value separated by hairline.
- **`PriceTag`** — big price + optional strike-through compare + optional "save −13%" green pill.
- **`AddToCartBar` / `AddToCartArea`** — sticky region on mobile PDP with quantity stepper + Add + Buy Now.
- **`FilterPanel`** (desktop sidebar) — sticky at 84px offset. Category checkboxes with counts, price range slider, brand checkboxes, rating radios, in-stock toggle.
- **`FilterDrawer`** (mobile bottom sheet) — same sections rendered as chip toggles (not checkboxes) with Clear / Show-results footer.
- **`SortDropdown`** — native `select` (Featured / Price low→high / Price high→low / Top rated / Newest).
- **`ActiveFilterChips`** — row of dismissible pills with "✕" character; "Clear all" text link.
- **`RelatedProducts`** — 4-across desktop, 2-across mobile; smaller card variant (150px image, no CTA).
- **`ProductTabs`** — Overview / Specifications / In the box.
- **`WishlistHeart`** — inline in card; filled red `#E5484D` when active.
- **`ColorSwatch`** — 24×24 dot inside a 32×32 ring; ring turns gold when selected. Also used in cart line to display color choice as text.

### Cart / Checkout (module: `Cart`)
- **`CartDrawer`** — right slide-in (400px width desktop, 100% mobile). Header, scroll list, sticky bottom with subtotal + shipping + gold checkout CTA + "View cart" ghost.
- **`CartPage`** — 2-column layout: items list on left, sticky order summary on right (top:84px).
- **`CartLine`** — 84×84 image, name + line total, color + each-price, quantity stepper, remove text button.
- **`MiniCartCount`** — number bubble on cart icon, gold pill, cap at 99+.
- **`OrderSummary`** — subtotal, discount (green), shipping (Free / €9), total, VAT-included caption, gold "Proceed to checkout" CTA, secure-checkout badge.
- **`PromoInput`** — inline input + Apply button.
- **`CheckoutStepper`** — 3 steps: Shipping → Payment → Review; done step shows check.
- **`CheckoutShippingStep`** — contact (email, phone) + address form (first/last name, address, city, postal, country select).
- **`CheckoutPaymentStep`** — card radio (selected default) + PayPal (disabled/dim); card number, expiry, CVC, name on card fields.
- **`CheckoutReviewStep`** — three collapsed summary sections with "Edit" links + item list.
- **`OrderPlaced`** — gold halo check icon, headline, order number in gold display font, primary "View order" + secondary "Continue shopping".

### Home (module: `Home`)
- **`Hero`** — eyebrow + display headline + subhead + primary + secondary CTA + "From €349" hint + product artwork tile with corner badge.
- **`CategoryStrip`** — 6-column desktop grid, 3-column mobile, icon + label per tile.
- **`FeaturedGrid`** — 4-across desktop / 2-across mobile of ProductCard.
- **`TradeInBand`** — dark gradient banner with gold hairline, eyebrow + heading + subhead + ivory "Get an estimate" CTA.
- **`TrustStrip`** — 4-column desktop / 2-column mobile of icon + title + subtitle.

### Auth (module: `Auth`)
- **`AuthShell`** — split layout (desktop only): left brand panel with benefits list, right form pane. Mobile: form only.
- **`AuthTabs`** — pill segmented control: Sign in / Create account.
- **`LoginForm`** — email + password, Remember me + Forgot password row, primary submit, "or continue with" divider, Apple + Google buttons.
- **`RegisterForm`** — full name + email + password + confirm + agree-to-terms checkbox.
- **`SocialButtons`** — Apple, Google, transparent + hairline border.

### Profile (module: `Profile`)
- **`AccountShell`** — 2-column: left nav (Orders / Wishlist / Profile / Addresses / Sign out) + right content pane.
- **`OrdersList`** — cards per order: order number, status pill (delivered / shipped / processing), date, item count, total, item thumbnails row, View / Buy again buttons.
- **`OrderStatusPill`** — colored by status (green tint delivered, gold shipped, muted processing).
- **`WishlistGrid`** — same product card, red heart toggles removal.
- **`ProfileForm`** — avatar circle with monogram + name / status line + editable fields.
- **`AddressCard`** — default address with gold hairline border + edit action; "add address" empty card with dashed border.

### Special-purpose / state components
- **`EmptyState`** — icon circle, title, subtext, primary CTA. Used for: empty cart (drawer and page), empty wishlist, no orders, no products found (PLP dashed border).
- **`ErrorState`** — red circle icon, title, subtext, "Try again" primary CTA. PLP variant is a rounded red-tinted card.
- **`Breadcrumbs`** — text buttons separated by `/`, muted color, hover ivory.
- **`SearchSuggestions`** — dropdown 320px below input, list of matches (icon + name + category + price).

---

## 4. Layout Notes

| Item                          | Value                                    |
| ----------------------------- | ---------------------------------------- |
| Content max-width             | `1240px` (site) / `1180px` (cart, account) / `1320px` (2-column listing with sidebar) |
| Desktop gutter                | `28px`                                   |
| Mobile gutter                 | `16px`                                   |
| Sticky header height (desktop)| `68px`                                   |
| Sticky header height (mobile) | `56px`                                   |
| Sticky sidebar top offset     | `84px` (header + 16px)                   |
| PLP grid columns (desktop)    | 3 in the main pane (sidebar + 3-across); on wide, product grid can be 3 or 4 |
| PLP grid columns (tablet)     | 2                                        |
| PLP grid columns (mobile)     | 2 (or 1 for smallest widths)             |
| Home featured grid            | 4 across desktop / 2 mobile              |
| Home category strip           | 6 across desktop / 3 mobile              |
| Footer                        | 4 columns desktop `1.4fr 1fr 1fr 1fr` / 2 mobile |
| PDP layout                    | 2 columns desktop (gallery + info), stacked mobile |
| Cart layout                   | 2 columns desktop (list + sticky summary), stacked mobile |
| Checkout layout               | 2 columns desktop (form + sticky summary), stacked mobile |
| Auth layout                   | Split card desktop (brand + form), single form mobile |
| Cart drawer width             | 400px desktop / full-width mobile        |
| Mobile menu drawer            | `80%` viewport, max `320px`              |

Rhythm:
- Section vertical padding is generous (34–60px between sections).
- Horizontal card padding: 14–24px depending on density.
- Line heights: 1.0–1.15 for display headings; 1.5–1.6 for body.

---

## 5. Responsive Behavior

Two viewports are explicit in the prototype (`desktop`, `mobile`) via the `viewport` state. Real breakpoints must interpolate a tablet band.

| Breakpoint   | Range         | Behavior                                                                        |
| ------------ | ------------- | ------------------------------------------------------------------------------- |
| Mobile       | 320–767px     | Mobile header (hamburger + logo + search icon + cart), mobile menu drawer, 2-col PLP grid, bottom-sheet filter drawer, stacked hero (art below copy), stacked cart / checkout / account, single-form auth (no brand panel) |
| Tablet       | 768–1023px    | Desktop header collapses nav to condensed. PLP: sidebar hidden, top filter bar + chips. Grids drop to 3 or 2 across. Hero grid remains 1-column-ish. |
| Desktop      | 1024–1439px   | Full sticky header with nav + search 230px + language + profile + cart. Sidebar sticky. 4-across featured. 2-column PDP. |
| Wide         | 1440px+       | Content stays at max-width; extra whitespace on either side.                    |

The mobile filter drawer uses bottom-sheet animation (`nt-slideup`, 300ms). The cart drawer uses right-side slide (`nt-slidein`, 300ms). The mobile menu drawer uses left-side slide (also `nt-slidein`).

Hero title uses `clamp(...)` at `--h1-size: clamp(36px, 4.4vw, 60px)` and a locally tighter `clamp(44px, 5.4vw, 76px)` in the explorations DS. In production we resolve responsive typography via theme tokens + `clamp()` inside styled-components.

---

## 6. Accessibility Notes

Positive signals in the prototype:
- Buttons carry visible focus outlines by default (browser); the DS's landing CSS defines `outline: 2px solid var(--gold-400); outline-offset: 2px` for `.btn:focus-visible` — this token to be reused.
- Form fields have associated `<label>` elements above the input (see `lblStyle` and per-field `label` markup).
- Error state has an `aria-invalid`-worthy visual (red border) and a red 11.5px caption below. In production wire `aria-describedby` to the caption.
- Toast has a check icon before text; announce with `aria-live="polite"`.
- Reduced motion is honored in the DS landing CSS (`@media (prefers-reduced-motion: reduce)` disables `.shimmer` and `.live-dot`). Extend this to `.nt-skel` shimmer, drawer/slide animations, and hero shimmer.

Gaps the design leaves for us to close:
- Icon-only buttons (wishlist heart, close ×, hamburger, cart, avatar) need `aria-label`.
- Cart badge showing count needs `aria-label="Cart, N items"` on the whole button.
- Drawer close: focus must return to the button that opened it. Focus trap while open.
- Modal-like patterns: cart drawer, mobile menu, filter drawer — all need `role="dialog"` + `aria-modal="true"` + focus trap + Escape closes + scroll lock.
- Skip-to-main link — not shown; add it as the first focusable element.
- Text on dark backgrounds is ivory (`#F6F1E4`) which reads AA against the charcoal base. Muted text tiers (`#71757B`, `#9a9ea4`, `#5b5f66`) must be verified against their background contexts — some of the lightest greys used for captions (12px, 11px) risk falling below 4.5:1. Verify in QA.
- Gold text on charcoal: `#E4C45C` on `#0D0D0F` is ~7.7:1 (safe). `#F1DA8C` on `#0D0D0F` is ~10:1. Both AA.
- Rating stars use color-only encoding — accompany with `aria-label="Rated 4.8 of 5"` on Rating component.
- Focus outline `outline: 2px solid var(--gold-400)` risks vanishing on gold backgrounds — swap to inverse ring (ink) on gold surfaces.

---

## 7. What Must Match the Design Exactly

These are not to be simplified without a signed decision, because they are load-bearing for the brand or the spec:

1. **Palette base** — charcoal `#0D0D0F` page, `#141317` cards, `#F6F1E4` ivory CTA, gold used only for the single most important CTA + eyebrows + accent badges. No felt-green anywhere.
2. **Typography** — Manrope (display) + Inter (UI). Weights: Manrope 500/600/700/800 and Inter 400/500/600/700 (as loaded in the Google Fonts URL). Cyrillic-ready.
3. **Currency** — EUR (`€`) with `Intl.NumberFormat` thousands separator.
4. **Locales** — `en` and `uk` at parity for every string listed in the `T` dictionary (see keys in §11 of INTERACTION_SPEC).
5. **Screens** — the seven pages in §2 are the shipping surface; nothing shorter for V1.
6. **All UI states** — every data-loading screen has loading skeleton, empty state, and error state. All three variants exist in the prototype:
   - PLP: `plpLoading`, `isNoResults`, `isApiError`.
   - PDP: `pdpLoadingNow`, `pdpReady`.
   - Cart: `hasCart` vs `cartEmpty`.
   - Checkout: `checkoutError` (payment declined banner), `orderPlaced` confirmation.
   - Account: `hasOrders` / `noOrders`, `hasWish` / `wishEmpty`.
7. **Cart drawer** — right-slide overlay with backdrop-blur scrim, animated in 300ms `cubic-bezier(.2,.7,.2,1)`.
8. **Mobile filter drawer** — bottom sheet with `nt-slideup` animation; 82% max-height; sticky footer with Clear + Show-results (item count).
9. **Prices with `compareFmt` strike-through** — visible on the card when discounted.
10. **Order status pills** — three tiers (delivered / shipped / processing) with distinct colors.
11. **Checkout gold CTA** — the `linear-gradient(135deg,#F1DA8C,#D4AF37 60%,#A8801F)` with `box-shadow: 0 0 0 1px rgba(212,175,55,.4), 0 10px 26px rgba(212,175,55,.16)`. This is the single "spend the gold" moment.
12. **Toast** — appears bottom-center after add-to-cart, wishlist toggle, sign-in, order-placed. `nt-rise` 300ms animation.

---

## 8. What Can Be Simplified Only with Approval

Any deviation from the above requires the change to be logged in `docs/reviews/REVIEW_LOG.md` under the responsible phase with sign-off per the AGENTS_PLAN rules. Candidates that a Feature Module Agent might reasonably propose to defer:

- **Wishlist feature** — present in the prototype (heart on card, "Wishlist" account tab). ✅ **Resolved 2026-07-06: deferred to V2** (`docs/claude/RELEASE_ROADMAP.md` §6.5). Absent from the V1 DOM entirely — no hearts, no tab.
- **Trade-in banner CTA** — the home band navigates to PLP. If we later add a trade-in flow, this becomes its own module. For V1, the banner is decorative and the CTA links to `/products`.
- **Social sign-in (Apple / Google)** — buttons present in the prototype. ✅ **Resolved 2026-07-06: removed from the V1 DOM entirely** (not disabled-with-tooltip); introduced in V2 with real OAuth (`docs/claude/RELEASE_ROADMAP.md` §6.5).
- **"Buy now" button on PDP** — jumps straight to `/checkout` after adding. ✅ **Resolved 2026-07-06: dropped from the V1 DOM entirely**; V2 optional after UX validation (`docs/claude/RELEASE_ROADMAP.md` §6.5).
- **PDP tabs (Overview / Specs / In the box)** — must ship. The `apSpecs` table content is generated by `specsFor(cat, glyph)` which is a stub; production wires to the real product spec structure from the API.
- **Prototype decorative SVG glyphs** — the inline `<svg>` used to represent phones/laptops/headphones/etc. in the prototype are placeholders. Production must use `next/image` with real product photos. Placeholder art can be reused in loading skeletons but should not ship as final imagery.
- **Trust strip content, Trade-in copy** — final marketing copy comes from the client; the strings we have are placeholder-quality but usable as fallback for V1.
- **Prototype navigator, "States ▾" dropdown, Desktop / Mobile switch** — Claude Design harness, not part of the product. Remove.

---

## 9. Implementation Risks

1. **Casinoshka DS is a red herring.** The folder name, README, and CSS variables (`--felt-*`, `--green-*`, "gold as jewel," playing-card suits) come from a leftover luxury-casino scaffold. The `.dc.html` files override typography and re-purpose only the palette hues that fit electronics. If an implementer follows the DS README literally, they will build a casino site. **Mitigation:** In our `theme.ts`, we author fresh token names (`colors.background`, `colors.surface`, `colors.brand.gold`) and do not import the casinoshka DS at runtime. The DS files stay under `docs/design/novatech/_ds/` for reference only.
2. **Prototype template syntax is not React.** The `.dc.html` uses `<sc-if>`, `<sc-for>`, `{{ expr }}`, `style-hover="..."`, and `data-props` — this is Claude Design's rendering DSL, not JSX. **Do not copy-paste the markup into components.** Re-implement in React with styled-components using the theme.
3. **Inline pixel values everywhere.** Nearly every measurement in the prototype is a hardcoded pixel or hex (`background:#141317`, `padding:14px 15px 16px`, `border-radius:16px`). These map to our design tokens as: raw hex → theme colors; raw pixels → nearest `spacing[N]`; raw radii → `radii.sm/md/lg/xl`. Devil's Advocate will block any component that keeps raw values instead of theme tokens.
4. **Gold overuse temptation.** The DS was designed for a casino, so gold is everywhere in DS previews. NovaTech's rule is the opposite — gold appears once per view. Design System Agent must gate this via component-level rules (e.g., only `Button variant="gold"` exists for the Checkout button; there is no gold `Card` background).
5. **Non-token colors.** The prototype uses raw hex values that are close to but not exactly the DS tokens (e.g. `#141317` vs `--surface-1: #11261C`). Our `theme.ts` must snapshot the **actual NovaTech values** (from the prototype), not the DS tokens (which are casino-tinted).
6. **Prototype uses inline event handlers with pseudo-hover (`style-hover`).** These are not real CSS. In production, hover states live in styled-components via `&:hover { ... }`. Every `style-hover="…"` in the prototype must translate to a proper `:hover` rule with `transition` from the theme's motion tokens.
7. **`<select>` element in Sort dropdown and Country picker.** Native selects are used, which is accessible and fast. Do not replace with AntD or a custom listbox unless the design later demands specific styling.
8. **Search input has no debounce in prototype.** Add 300ms idle debounce before showing suggestions or navigating; per `docs/claude/PROJECT_SPEC.md` §5.3.
9. **Auth "social" buttons are stubbed.** They call `noop`. If we don't wire OAuth in V1, present them as disabled with a tooltip.
10. **Sample data leak.** Prototype ships hardcoded profile values (`olena@novatech.eu`, `+380 67 123 4567`, Kyiv). These must not survive into production seed data. Use MSW fixtures only.
11. **`nt-scroll` custom scrollbar** styling assumes WebKit. Firefox users get default scrollbars. Acceptable.
12. **Reduced motion coverage** — the DS honors `prefers-reduced-motion` only for `.shimmer` and `.live-dot`. Our implementation must extend this to skeleton shimmer, drawer/slide animations, hero art motion, and toast rise.

---

## 10. Content & Copy Rules Extracted from the Prototype

- Currency prefix `€`, thousands with commas: `€1,199`.
- Ratings shown as `4.8 (212)` — one decimal, review count in parens.
- Star display: five glyphs, filled ★ + empty ☆ based on rounded rating.
- Order numbers formatted `NV-YYYY-NNNN` (e.g. `NV-2026-4815`).
- Status labels are localized (`Delivered` / `Доставлено`, etc.).
- Eyebrows are `12px 700 letter-spacing 0.22em UPPERCASE gold`.
- Buttons never end with `!!!`. Copy is calm and direct.
- Ukrainian copy honors apostrophe `’` and Cyrillic quotes `«»` where applicable.

---

## 11. Handoff Notes

- The Design System Agent should ingest `docs/claude/design/DESIGN_TOKENS.md` first and produce `src/styles/theme.ts` that exactly reflects the token table there.
- The Layout Feature Module Agent should implement Header + MobileHeader + Drawer + Footer + Toast + language switcher against the prototype references cited in this brief.
- The Products, Cart, Auth, Profile module agents each own the components listed in §3 within their module.
- All copy strings referenced in the prototype's `T.en` / `T.uk` dictionaries become `src/i18n/messages/en.json` + `uk.json`. i18n Agent transposes them; the key namespaces are outlined in `docs/claude/design/INTERACTION_SPEC.md` §12.
