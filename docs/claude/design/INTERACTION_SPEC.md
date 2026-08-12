# INTERACTION_SPEC.md — NovaTech Store

Behavior contract extracted from the Claude Design prototype (`docs/design/novatech/NovaTech Store.dc.html`) and the design intent captured in the Explorations file. Prototype behavior is a **reference**, not shippable code. Do not paste prototype markup into React components.

> **V1 scope note (2026-07-06):** this spec documents the *full* prototype, which includes V2 features. Sections **§17 (Wishlist)** and **§22 "Buy again"** are **V2** — do not implement in V1; their affordances are absent from the V1 DOM (`docs/claude/RELEASE_ROADMAP.md` §6.5). Social sign-in buttons (§21) are likewise absent from the V1 DOM. State-ownership notes mentioning `profile.*` Redux slices predate the 2026-07-06 Redux trim — V1 Redux is exactly `auth` + `cart` + `ui`; profile/orders data is server/API state via hooks (`docs/claude/TECHNICAL_ARCHITECTURE.md` §6.1). Money amounts are integer minor units (cents).

Each section follows the same shape:

- **User action** — what the user does
- **UI response** — what the interface does
- **Components involved** — from `docs/claude/design/DESIGN_IMPLEMENTATION_BRIEF.md` §3
- **State ownership** — where the state lives (Redux / URL / local / server) per `docs/claude/TECHNICAL_ARCHITECTURE.md` §7
- **Edge cases**
- **Test coverage**

The state-ownership recommendations align with the Store/State-Management agent rules: URL for shareable state (filters, sort, query, page), Redux for cross-page state (auth, cart, ui.drawer, wishlist), local component state for ephemeral (form inputs, hover, focus, PDP tab, PDP color).

---

## 1. Cart drawer open / close

**User action** — Click the cart icon in header, or add-to-cart from any card (implicit auto-open on add is *not* used by the prototype — a toast is shown instead; explicit open only). Also close via the × button, backdrop click, Escape key, or the "View cart" button (which navigates to `/cart` and closes the drawer).

**UI response**
- Backdrop scrim fades in `nt-fade 250ms ease` at `rgba(4,4,6,.6)` with `backdrop-filter: blur(3px)`.
- Drawer slides in from the right `nt-slidein 300ms cubic-bezier(.2,.7,.2,1)`.
- Body scroll is locked while open.
- Focus moves to the close button on open; focus is trapped inside the drawer; on close, focus returns to the trigger (cart icon).
- `Escape` closes the drawer.
- Drawer width: `400px` on desktop, `100vw` on mobile.
- Empty state: dashed-border-less centered layout with cart icon, "Your cart is empty" title, subtext, ivory "Start shopping" CTA.

**Components involved** — `Header.CartButton`, `CartDrawer`, `CartLine`, `Toast` (add-to-cart from other screens), `EmptyState`.

**State ownership**
- `ui.cartDrawerOpen: boolean` in Redux `uiSlice` — drawer is UI-only, cross-page, but never in URL.
- `cart.items[]` in Redux `cartSlice`, persisted to localStorage (see §3).
- `Escape` handler is a local hook (`useEscapeToClose`) inside the drawer.

**Edge cases**
- Adding an item elsewhere with drawer closed: **do not** auto-open; show a toast instead ("`{name}` · Added"). This matches the prototype (`addToCart` calls `this.toast(...)` only).
- Adding an item with drawer open: line item updates in place (no re-mount), quantity + line total animate to new value (color-fade only; no transform).
- Opening drawer while cart has 0 items: renders empty-state variant.
- Screen reader announcement on open: `role="dialog"` + `aria-modal="true"` + `aria-labelledby="cart-drawer-title"`.

**Tests**
- E2E: header cart click opens drawer; backdrop click closes; Escape closes; focus returns to trigger.
- Component: renders items list from Redux; renders empty state when no items.
- A11y: axe scan drawer open/close; focus trap engaged; scroll locked.

---

## 2. Cart quantity increase / decrease

**User action** — Click `+` or `−` on a cart line (in cart drawer, cart page, or PDP add-area). On PDP, the stepper adjusts the PDP-local quantity before add; in cart it adjusts the actual line quantity.

**UI response**
- Value updates instantly (optimistic).
- Line total recomputes (`unitPrice × qty`).
- Order summary subtotal + shipping + total recompute.
- Header cart badge updates.
- If `qty` drops to `0` via `−`, the line is removed (see §3).
- No animation on the number change (fast, tight); button press animates `scale(.97)`.

**Components involved** — `QuantityStepper`, `CartLine`, `OrderSummary`, `MiniCartCount`.

**State ownership**
- `cart.items[]` in Redux (change dispatched via `updateItem({id, color, delta})`).
- PDP-local quantity is `useState` inside `ProductDetailsFeature` (`pdpQty`).
- Totals derived from cart via memoized selector in `Cart/store/selectors.ts` (per `docs/claude/TECHNICAL_ARCHITECTURE.md`).

**Edge cases**
- Product has `stock: false`: stepper is not shown (product renders "Sold out" pill instead).
- Attempt to add above known stock limit (V1: no upper limit in prototype). Add a soft ceiling of 99 in production.
- Rapid clicking on `+`: throttle to one dispatch per animation frame or accept coalescing via Redux batch.
- Decrementing to 0: dispatch `removeItem`, not `updateItem` — cleaner reducer.

**Tests**
- Unit: `updateItem` reducer with `delta: +1`, `-1`, decrement past 0 (should remove).
- Component: `+` click updates value + line total; `−` past 0 removes the line.
- Selectors: `selectSubtotal`, `selectTotal` recompute correctly with rounding.

---

## 3. Cart item removal

**User action** — Click the "Remove" text button on a cart-page line (with trash icon), or decrement quantity to 0 in any stepper.

**UI response**
- Line animates out (200ms opacity + margin-collapse) — production-only; prototype removes instantly.
- Order summary recomputes.
- Header cart badge updates.
- If it was the last item: cart drawer/page transitions to empty state.
- No toast on removal (add-only is toast-worthy per the prototype).

**Components involved** — `CartLine`, `CartDrawer`, `CartPage`, `OrderSummary`, `MiniCartCount`, `EmptyState`.

**State ownership**
- `cart.items[]` in Redux (`removeItem({id, color})`).

**Edge cases**
- Removing an item present in checkout review while user is on checkout step 3: block or warn. Prototype does not handle this; production should redirect back to cart with a toast if cart becomes empty during checkout.
- Persistence: `localStorage` mirror updated via cart persistence middleware.
- Undo: not required in V1; if added, implement as a "Undo" action in the toast for 5 seconds.

**Tests**
- Reducer: `removeItem` removes exact `{id, color}` tuple, leaves same-id other-color alone.
- E2E: remove last item → empty state renders → CTA navigates to `/products`.

---

## 4. Cart count update (header badge)

**User action** — Any change to `cart.items[]` (add, update, remove).

**UI response**
- The circular badge on the cart icon shows the sum of `items[i].qty`.
- Badge is `--gold-500` (`#D4AF37`) with dark text `#15140f`, minimum width 18px (desktop) / 16px (mobile), padding `0 4px` / `0 3px`.
- Badge is not rendered when count is `0`.
- Numbers above `99`: display `99+`.
- No animation on change (avoid drawing attention every keystroke).

**Components involved** — `Header.CartButton`, `MobileHeader.CartButton`, `MiniCartCount`.

**State ownership**
- Derived selector `selectCartCount = state => state.cart.items.reduce((a, c) => a + c.qty, 0)`, memoized.

**Edge cases**
- Cart hydrated from `localStorage` on client mount → to avoid hydration mismatch, render `null` for the badge on the server and show it only after `useEffect` runs on the client. `docs/claude/TECHNICAL_ARCHITECTURE.md` §11 already flags this.
- Locale change while count exists: no change (numeric, locale-independent).
- Accessibility: cart button `aria-label` includes count: `"Cart, {n} items"`.

**Tests**
- Component: renders no badge at count 0; renders count at 1+; renders `99+` at 100+.
- Snapshot the aria-label transitions.

---

## 5. Search input & suggestions

**User action** — Type in the header search input.

**UI response**
- Input border color transitions from `line.control` to a brighter color on focus (`line.strong`).
- Dropdown of up to 5 matches shown when focused and query is non-empty. Each row: 34×34 gradient tile with product icon, name (13px), category (11px muted), price (right-aligned).
- Selecting a suggestion via mousedown navigates to the PDP for that product (`/products/[slug]`) and closes the dropdown, clearing the query.
- Blur closes the dropdown (`onSearchBlur`) — mousedown, not click, so the row still fires.
- Pressing `Enter` navigates to `/search?q={value}` (production behavior — not in prototype which routes on select).
- Pressing `Escape` clears the query and closes the dropdown.

**Components involved** — `Header.SearchInput`, `SearchSuggestions`, `Products` search selector.

**State ownership**
- `searchQ: string` — local `useState` inside the search component. **Do not** put every keystroke in Redux or URL; that would make history noisy and re-render half the app.
- Submitted query lives in the URL (`?q=...`) after Enter or the user navigates to `/search`.
- Suggestions are derived by filtering `PRODUCTS` locally in the prototype; production uses `ProductsAPI.getSuggestions(q)` with 300ms debounce.

**Edge cases**
- Empty query: no suggestions dropdown.
- No matches: show "No suggestions" or hide the dropdown; prototype hides it. Production: hide.
- Debounce: 300ms idle before requesting suggestions.
- IME composition (Ukrainian input via IME): do not fire debounced fetch until `compositionend`.
- Long product names: truncate at one line with ellipsis.
- Click on suggestion vs click outside: mousedown handling matters — use `onMouseDown` for the suggestion row, `onBlur` for the input.

**Tests**
- Component: typing shows suggestions after debounce; blurring hides them; mousedown on row navigates.
- Debounce: does not fire fetch for keystrokes within 300ms.
- E2E: full flow of type → suggestions → click → PDP.

---

## 6. Product filters (PLP)

**User action**
- Toggle a category checkbox (checkboxes on desktop sidebar / chips in mobile drawer).
- Toggle a brand checkbox / chip.
- Drag the price max slider.
- Toggle a rating radio.
- Toggle in-stock only.
- Clear all filters ("Clear all" link at top of sidebar, or "Clear filters" CTA in empty state, or dismiss individual chip).

**UI response**
- Each change updates the URL search params **without full reload** (`router.replace`, `scroll: false`).
- The product grid re-renders. Skeleton is only shown on **initial** navigation to `/products`, not on filter toggle.
- The active filter chip strip above the grid updates in place.
- The filter count badge on the mobile "Filters" button updates.
- If no products match, the empty state ("No products found") renders.
- Sticky sidebar stays in place on scroll (top: 84px).

**Components involved** — `FilterPanel`, `FilterDrawer`, `ActiveFilterChips`, `ProductGrid`, `EmptyState`.

**State ownership**
- **URL search params** are the source of truth:
  - `?cat=phones,laptops` (repeatable)
  - `?brand=Nova,Aura`
  - `?priceMax=1500`
  - `?rating=4`
  - `?stock=1`
  - `?sort=price-asc`
  - `?page=1`
  - `?q=phone`
- `useProductFilters()` hook parses/serializes via Zod. Optional Redux mirror `productsFiltersSlice` for components that don't sit inside a Suspense boundary of the router — read-only.

**Edge cases**
- Filter change while on `/search`: preserve `q`. Clearing `q` navigates back to `/products`.
- Page number is reset to 1 on any filter change.
- URL is normalized: empty filters are omitted, arrays are comma-joined.
- Prototype allows only one selection per rating radio (like radios); model as `rating: 4 | 3 | undefined` in the schema.
- Two devices open: filters aren't shared (URL-driven, per browser tab).

**Tests**
- Zod schema: round-trip parse/serialize preserves all fields.
- Component: toggling a category updates URL; URL change from external nav reflects in UI.
- Empty state: no matches → empty state → Clear-filters CTA resets URL.
- E2E: apply filter, reload page, filter still applied.

---

## 7. Sorting

**User action** — Change value in the Sort `<select>` (Featured / Price low→high / Price high→low / Top rated / Newest).

**UI response**
- URL param `?sort={value}` updates via `router.replace`.
- Grid reorders (may fetch again if server-side).
- Sort dropdown value stays synced.

**Components involved** — `SortDropdown`, `ProductGrid`.

**State ownership** — URL search params (same as §6). No Redux.

**Edge cases**
- Default sort is `featured` (omitted from URL when default).
- Locale change: option labels re-render via translation keys.
- Server-side rendering: read `?sort` in the server component and pass to `ProductsAPI.getList()`.

**Tests**
- Unit: `parseSearchParams` recognizes each sort value; invalid values fall back to `featured`.
- E2E: change sort → URL updates → grid reorders.

---

## 8. Mobile filter drawer

**User action** — Tap "Filters" button on PLP mobile header.

**UI response**
- Backdrop fades in (250ms), drawer slides up from bottom (`nt-slideup 300ms cubic-bezier(.2,.7,.2,1)`).
- Max-height `82%` of viewport, scroll inside.
- Sticky footer with "Clear all" and "Show results ({count})" buttons — count updates live as filters change inside the drawer.
- Filter interactions inside the drawer are chip toggles (not sidebar checkboxes).
- Close via close button, backdrop tap, or Show-results button (which also closes and stays on `/products`).

**Components involved** — `FilterDrawer`, `Chip`, `RangeSlider`, `Backdrop`.

**State ownership**
- `ui.filterDrawerOpen` in Redux `uiSlice`.
- Filter changes still flow to URL (same as §6). Optionally batch changes into a staging state and commit on "Show results" — decide by consulting the design; prototype commits changes immediately.

**Edge cases**
- Focus trap while open, Escape closes.
- Body scroll lock (mobile Safari edge case: use `overscroll-behavior: contain` on the drawer content).
- The chip toggles must match what's in the URL when the drawer opens (rehydrate).
- Landscape mobile: cap the drawer height so filters remain reachable.

**Tests**
- Component: toggling a chip inside the drawer updates URL immediately.
- A11y: focus is trapped; Escape closes; body scroll locked while open.

---

## 9. Language switcher

**User action** — Click the language pill in header ("EN ▾") or in the mobile menu ("EN" / "UA" pill pair).

**UI response**
- Dropdown reveals two options: "English" and "Українська".
- Selecting an option navigates to the same pathname under the new locale prefix (`/en/products` ↔ `/uk/products`).
- Cookie `NEXT_LOCALE` is set for persistence across sessions.
- Content re-renders. Currency label re-formats.
- Dropdown closes.

**Components involved** — `LanguageSwitcher`, `Header`, `MobileMenu`.

**State ownership**
- Active locale is derived from the URL (`[locale]` segment). No Redux.
- The dropdown open state is local (`useState`), or `ui.langMenuOpen` if we want the header actions coordinated (mutually exclusive with `ui.profileMenuOpen`, `ui.statesMenu`).

**Edge cases**
- If the current path has query params or a hash, they must be preserved on locale change (`next-intl` `usePathname` + `useRouter().replace` handles this).
- Server-side redirect for a bare `/` goes to `/{defaultLocale}` (middleware).
- Screen reader announcement on locale change: the whole page re-renders; a11y-wise a fresh navigation is fine.

**Tests**
- E2E: `/en/products?cat=phones` → toggle UA → `/uk/products?cat=phones` with the same filters.
- Component: dropdown closes on outside click and Escape.

---

## 10. Profile menu

**User action** — Click the avatar button in the header (desktop). Mobile: profile items live in the mobile menu drawer.

**UI response**
- Dropdown opens beneath the avatar (46px offset from top of button).
- Header of dropdown: name + email.
- Body: menu items (Orders, Wishlist, Profile, Addresses, Sign out).
- Selecting an item navigates and closes the dropdown.
- Signing out clears the session (dispatch `logout()`) and returns to `/`.
- Dropdown closes on outside click, Escape, and when another header dropdown opens (mutual exclusion).

**Components involved** — `Header.UserMenu`, `Dropdown`.

**State ownership**
- Auth: `auth.user` in Redux `authSlice`.
- Menu open: `ui.profileMenuOpen` in Redux — mutually exclusive with `ui.langMenuOpen` (any open menu closes the others when a new one opens).

**Edge cases**
- Unauthenticated user: avatar button opens a small variant that offers "Sign in" and "Create account" instead. (Prototype shows the full menu; production must guard.)
- Multiple tabs signed in: logout in one tab should surface in the other on next focus (out of scope for V1; note as follow-up).

**Tests**
- Component: outside click closes; Escape closes; item click navigates.
- Guard: unauthenticated user does not see the item list.

---

## 11. Checkout steps

**User action** — Progress through the checkout stepper (Shipping → Payment → Review). Click "Continue" to advance, "Back" to retreat, "Edit" to jump back to a specific step from Review.

**UI response**
- Stepper at top shows current + completed steps (completed = ✓ inside a gold circle; current = filled ivory pill with number; upcoming = outlined circle).
- Continue validates the current step's fields (Zod). Invalid fields show inline error text (`errMsg`) and set border red. Focus moves to the first invalid field.
- On success, next step animates in via `nt-fade 350ms ease`.
- Order summary sidebar (right) stays sticky and updates on any change.
- Review step shows a "Place order" gold-foil CTA. Clicking it either:
  - **Success**: `checkoutError: false; orderPlaced: true`; render Order Confirmed screen with order number `NV-YYYY-NNNN` in gold display font, "View order" (goes to `/profile/orders/{id}`) + "Continue shopping" ghost.
  - **Failure**: banner appears at top of Payment step: "Payment declined — Your card was declined. Check the details or try another card." (auto-back to Payment step in prototype; production: keep on Review with banner and Edit-payment CTA — decide with UX).

**Components involved** — `CheckoutStepper`, `CheckoutShippingStep`, `CheckoutPaymentStep`, `CheckoutReviewStep`, `OrderSummary`, `OrderPlaced`, `ErrorBanner`.

**State ownership**
- Step index and form state: **local** to `CheckoutFeature` (a `useReducer` or `react-hook-form` multi-step pattern).
- Cart items are already in Redux and read from there.
- Placed-order confirmation: pushed to `profile.orders` in Redux (or refetched from API on `/profile/orders` mount).

**Edge cases**
- User backs out to Cart mid-checkout: preserve step state on remount (session storage) so returning to `/checkout` restores the step + form.
- Cart empties mid-checkout: redirect to `/cart` with toast "Your cart is empty."
- Payment error: expose to Testing Agent for MSW test coverage of the failure banner.
- Country field is a native `<select>`: labels localized; value stored as ISO-3166-1 alpha-2 in production even if display label differs.
- Postal code format varies by country: Zod schema branches on `country`.

**Tests**
- Unit: Zod shipping and payment schemas — happy + each field invalid.
- Component: cannot advance with invalid input; error banner shows on server rejection.
- E2E: full flow shipping → payment → review → place → confirmation with order number.
- E2E failure: mock `OrdersAPI.create` to reject → banner appears → user can edit + retry.

---

## 12. Form validation states

**User action** — Type in a form input (auth, checkout, profile), leave the field (blur), or submit the form.

**UI response** — For each field:

| State     | Border                                                                 | Message                              |
| --------- | ---------------------------------------------------------------------- | ------------------------------------ |
| Default   | `1px solid line.control` (`rgba(255,255,255,.12)`)                     | none                                 |
| Focus     | `1px solid gold.500` + `box-shadow: 0 0 0 3px rgba(212,175,55,.18)`    | none                                 |
| Error     | `1px solid danger` (`#E5484D`)                                         | `11.5px danger` caption below field  |
| Disabled  | opacity `.6`                                                            | none                                 |

Error messages come from the prototype schema:
- Email: `"Enter a valid email address"` (regex `/^[^@\s]+@[^@\s]+\.[^@\s]+$/`)
- Required: `"Required"`
- Country: `"Select a country"`
- Card number: `"Enter a valid card number"` (length ≥ 15 after stripping spaces)
- Expiry: `"MM/YY"` (regex `/^\d\d\/\d\d$/`)
- CVC: `"3 digits"` (length ≥ 3)
- Password: `"Use at least 8 characters"`
- Confirm password: `"Passwords don't match"`
- Terms: `"Please accept the terms to continue"`

Localize all messages via translation keys in `src/i18n/messages/{en,uk}.json`.

**Components involved** — `Input`, `Select`, `Checkbox`, `AuthShell`, `CheckoutShippingStep`, `CheckoutPaymentStep`, `ProfileForm`.

**State ownership**
- Field values: `react-hook-form`.
- Schema: Zod, colocated in the module's `validation/` folder.
- Server-side errors: mapped into `setError` on the form from `ApiError.fields`.

**Edge cases**
- Announce error messages via `aria-live="polite"` on the caption element.
- Wire `aria-invalid={hasError}` and `aria-describedby={errorId}` on the input.
- Do not validate on every keystroke — validate on blur + on submit (`mode: 'onBlur'`).
- IME composition on Ukrainian input: schema regex must not misjudge composed characters (all schemas here work on final values, not per-key).

**Tests**
- Unit: Zod schemas exhaustively.
- Component: submit with empty fields → all Required messages; type invalid email → email message on blur; correct all → submit works.
- A11y: axe scan with errors present; screen reader reads `aria-describedby` caption.

---

## 13. Loading states

**User action** — Navigate to a data-fetching page (Home, PLP, PDP, Profile.Orders).

**UI response**
- Route-level `loading.tsx` (App Router) renders instantly.
- Grid content is replaced by `Skeleton` blocks matching final layout (product card skeleton = 184px image + text lines + CTA).
- PDP shows gallery skeleton (440px block + 4×74 thumbs) + info skeleton lines.
- Loading typically resolves in 750ms in the prototype (`setTimeout`). Production uses real network latency + MSW-simulated 200–800ms.
- No spinners — the app uses skeletons; the only spin animation is `nt-spin` reserved for button-inline spinners on submit.

**Components involved** — `Skeleton`, per-route `loading.tsx`.

**State ownership**
- Route-level: handled by App Router Suspense boundaries.
- In-page transitions (filter toggle): typically no skeleton — the change is instant on client data.

**Edge cases**
- Skeleton dimensions must equal final content dimensions to avoid CLS.
- If real data is cached (RSC ISR), skip the skeleton entirely — do not artificially delay.
- Reduced motion: keep the skeleton (it *communicates state*) but disable the shimmer sweep.

**Tests**
- Component: skeleton renders with correct dimensions.
- E2E: navigate to `/products` → skeleton visible for < 1s → grid appears.
- Reduced motion: skeleton visible, no shimmer.

---

## 14. Empty states

Each screen has a designed empty state variant.

| Screen             | Icon                    | Title                          | Subtitle                                                       | CTA                          |
| ------------------ | ----------------------- | ------------------------------ | -------------------------------------------------------------- | ---------------------------- |
| Cart drawer / page | Bag icon in 64/76 circle | "Your cart is empty"          | "Browse the catalog and add something you love."               | "Start shopping" (ivory)     |
| PLP (no results)   | Search icon in 56 circle | "No products found"           | "Try adjusting or clearing your filters."                      | "Clear filters" (ivory)      |
| Search results     | Same as PLP             | (uses PLP empty state — copy substitutes user query into subtitle) | —                              | —                            |
| Wishlist           | (dashed border)          | "Your wishlist is empty"      | "Tap the heart on any product to save it here."                | "Browse products" (ivory)    |
| Orders             | (dashed border)          | "No orders yet"               | (no subtitle)                                                  | "Browse products" (ivory)    |

**Components involved** — `EmptyState` (from `PagesCommon`).

**State ownership** — Derived: emptiness is derived from Redux slices (`cart.items.length === 0`, `profile.orders.length === 0`, `profile.wishlist.length === 0`) or URL query yielding zero results.

**Edge cases**
- Empty state must be selectable/clickable — no dead zone.
- Copy is localized.
- Icon uses stroke width 1.7–1.8 for the muted subdued look.

**Tests**
- Component: renders when relevant slice is empty; CTA navigates correctly.

---

## 15. Error states

**User action** — Encounter a failed fetch (PLP data load, PDP data load, add-to-cart server refusal, order placement failure, etc.).

**UI response**
- **PLP-level fetch error**: red-tinted card with alert icon, "Something went wrong" title, "We couldn't load this page. Check your connection and try again." subtitle, ivory "Try again" CTA that re-triggers the fetch.
- **Payment declined**: red-tinted banner at top of the current checkout step with alert icon, "Payment declined" title, "Your card was declined. Check the details or try another card." body.
- **Route-level error**: App Router `error.tsx` renders a generic error state with retry.
- **Toast for transient errors** (e.g. failed to add wishlist): brief toast in red variant (not implemented in prototype; add for parity with success toast).

**Components involved** — `ErrorState`, `ErrorBanner`, `Toast`.

**State ownership**
- Fetch errors: normalized as `ApiError` in `apiError` state or in the query hook result (RSC: try/catch in the page and pass `error` prop to a client boundary).
- Retry: dispatch or refetch; PLP retry uses `retryApi()`.

**Edge cases**
- Do not leak stack traces to end users. Log via `src/lib/logger.ts`.
- Repeated failure (network offline): after 3 failed retries, show "You appear to be offline" message.
- 401 responses trigger session refresh or logout (see `docs/claude/TECHNICAL_ARCHITECTURE.md` §12).

**Tests**
- MSW: force 500 on `/products` → PLP shows error state → click Try again → recover.
- MSW: force decline on `/orders` POST → payment banner appears.
- Component: `<ErrorState onRetry={fn} />` calls fn on click.

---

## 16. Hover / focus / active / disabled states

**Primary button (ivory)**
- Default: `background: #F6F1E4; color: #15140f`
- Hover: `filter: brightness(1.04)` — no transform (avoid movement on the main CTA).
- Active: `transform: scale(.97)` — instant.
- Disabled: `background: rgba(255,255,255,.06); color: #71757B; cursor: not-allowed;` — matches the "Sold out" card CTA.
- Focus-visible: `outline: 2px solid #E4C45C; outline-offset: 2px`.

**Gold Checkout button**
- Default: gold foil gradient + glow.
- Hover: `filter: brightness(1.05); transform: translateY(-1px)` — slight lift signals importance.
- Active: `scale(.97)`.
- Focus-visible: inverse (dark) ring to preserve contrast against the gold surface.

**Secondary button (transparent + border)**
- Default: `background: transparent; color: #F6F1E4; border: 1px solid rgba(255,255,255,.2)`
- Hover: `border-color: rgba(255,255,255,.4)` — no filter.
- Active: `scale(.97)`.
- Focus-visible: gold outline.

**Ghost button (text-only)**
- Default: `background: transparent; color: #C7BFA8; border: none`.
- Hover: `color: #F6F1E4`.
- Focus-visible: gold outline.

**Product card**
- Default: `border: 1px solid rgba(255,255,255,.07); box-shadow: 0 10px 28px rgba(0,0,0,.45)`.
- Hover: `transform: translateY(-4px); border-color: rgba(255,255,255,.2); box-shadow: 0 20px 44px rgba(0,0,0,.4);` — transition `.22s`.
- Focus-visible (card is `<a>`): gold outline.

**Category tile**
- Default: `border: 1px solid rgba(255,255,255,.07); background: #141317`.
- Hover: `transform: translateY(-3px); border-color: rgba(255,255,255,.18)`.

**Icon button (round)**
- Default: `background: #16151b; border: 1px solid rgba(255,255,255,.12); color: #F6F1E4`.
- Hover: `border-color: rgba(255,255,255,.28)`.
- Active: `scale(.97)`.

**Nav item**
- Default: `color: #9a9ea4`.
- Hover: `color: #F6F1E4`.
- Active (current route): `color: #F6F1E4` with an underline (not present in the prototype header but in the DS landing).

**Checkbox / Radio**
- Unchecked: 1px `rgba(255,255,255,.25)` border, transparent fill.
- Checked: gold `#D4AF37` fill, dark check icon on top.
- Focus-visible: 2px gold outline around the check + its label.

**Wishlist heart**
- Unfilled: stroke `#C7C2B6`, fill `none`.
- Filled: stroke + fill `#E5484D`.
- Hover: subtle scale-up 1.05.

**Input**
- Default: dark bg + hairline border, ivory text.
- Focus: gold border + `box-shadow: 0 0 0 3px rgba(212,175,55,.18)`.
- Error: red border, red caption.
- Disabled: opacity `.6`, cursor `not-allowed`.

**Chip / active-filter chip**
- Off: dark surface + hairline.
- On: `#F6F1E4` background, dark text.
- Dismissible: `✕` character right of text, hover raises to `rgba(255,255,255,.14)`.

**Sort dropdown (native select)**
- Default: dark bg + hairline.
- Focus: gold border (browser default is respected; can override to match focus token).

**Tab (PDP tabs, checkout stepper)**
- Off: `color: #C7BFA8; background: transparent`.
- On: `color: #F6F1E4; background: rgba(255,255,255,.06); border-radius: 999px`.

**Toast**
- Enter: `nt-rise 300ms ease` (opacity + translateY).
- Exit: fade out after 2200ms.
- Only one toast at a time — new toast supersedes old (`clearTimeout(_toast)`).

**Reduced motion** — For every state above, drop the `transform` on hover (keep color changes), skip the toast rise (fade only), and disable card lift. This must be encoded in a shared mixin in the theme.

**Tests**
- Visual regression: capture each primitive's states via Playwright + Percy (or vitest-image-snapshot for critical ones).
- A11y: axe pass over each state with focus present.
- Reduced motion media query: verify hover no longer transforms.

---

## 17. Wishlist toggle — **V2 (not in V1)**

**User action** — Click the heart icon on a product card or the PDP wishlist button. In the profile Wishlist tab, click the heart to remove.

**UI response**
- Heart fill toggles between "unfilled" (`#C7C2B6` stroke, no fill) and "filled" (`#E5484D` fill + stroke).
- Toast confirmation: "Added to wishlist" / "Removed from wishlist" (not present in prototype; add in production for feedback).
- Wishlist count in profile updates.

**Components involved** — `WishlistHeart`, `ProductCard`, `ProductDetailsFeature`, `WishlistGrid`.

**State ownership**
- `profile.wishlist: string[]` (product IDs) in Redux, persisted server-side when authenticated; falls back to localStorage when guest.

**Edge cases**
- Guest wishlist merge on sign-in: dispatch `mergeWishlist` after successful login.
- Duplicate protection: reducer deduplicates.

**Tests**
- Reducer: `toggleWish(id)` adds if absent, removes if present.
- Component: heart icon updates on click; toast fires; profile count updates.

---

## 18. PDP color selection

**User action** — Click a color swatch in the PDP color row.

**UI response**
- The tapped swatch gets a gold ring (`ring` style).
- The color label above the row updates ("Color · Titanium" → "Color · Graphite").
- Gallery images may swap (if the product provides per-color images) — for V1, single image gallery per product.

**Components involved** — `ColorSwatch`, `ProductGallery`, `ProductDetailsFeature`.

**State ownership**
- Local `useState` for `pdpColor` (index into `product.colors[]`) — do not persist across navigations.

**Edge cases**
- If `product.colors.length === 1`, hide the row entirely.
- Add-to-cart carries the selected color into `cart.items[].color`.

**Tests**
- Component: default color is index 0; selecting a swatch updates label and add-to-cart payload.

---

## 19. PDP tabs (Overview / Specifications / In the box)

**User action** — Click a tab.

**UI response**
- Active tab pill fills with `rgba(255,255,255,.06)` + `color: #F6F1E4`.
- Inactive tabs are muted (`#C7BFA8`).
- Body content swaps to the selected tab; no transition (instant).
- Content:
  - Overview: `product.desc + " Engineered in Europe and finished by hand, every NovaTech device is built to last and backed by a 2-year warranty."`
  - Specifications: key/value list from `apSpecs` (mapped per category by `specsFor`).
  - In the box: bullet list from `apInBox` (`[productName, cable, tool, guide]`).

**Components involved** — `ProductTabs`, `SpecsTable`.

**State ownership** — Local `useState` for `pdpTab` (`'overview' | 'specs' | 'inBox'`).

**Edge cases**
- Deep-linking: consider `?tab=specs`. Not in prototype; optional V1.1.
- Keyboard: arrow keys move between tabs (WAI-ARIA tabs pattern), Enter/Space activates.

**Tests**
- A11y: `role="tablist"` / `role="tab"` / `role="tabpanel"` wired.
- Keyboard: arrow navigation works.

---

## 20. Add-to-cart (from any surface) + toast

**User action** — Click "Add to cart" on a product card, PDP, wishlist row, or reorder in orders list.

**UI response**
- Redux `addToCart({id, color, qty})` dispatched.
- Header cart badge increments.
- Toast rises from the bottom center: `"{ProductName} · Added"` — gold ✓ icon + text. Auto-dismisses after 2200ms.
- Card CTA does not change label (stays "Add to cart"). Optional V1.1: switch to "Added" for 1s.
- Sold out: toast "Sold out" instead of an add; no cart mutation.

**Components involved** — `Button` (Add variant), `Toast`, `Header.CartButton`.

**State ownership**
- `cart.items[]` in Redux.
- Toast: `ui.toast` in Redux (short-lived, clears itself via middleware timeout).

**Edge cases**
- Duplicate: same id + color → increment qty on existing line.
- Race: rapid clicks — coalesce via a click handler that dispatches once per animation frame.

**Tests**
- Reducer: adding same id + color increments qty; different color creates new line.
- Component: click → toast appears → toast disappears at 2200ms.

---

## 21. Sign-in / Register submit

**User action** — Fill the auth form and click Sign in / Create account.

**UI response**
- Zod validates. Inline errors appear on invalid fields.
- On success: `auth.user` populates; toast "Signed in" (or "Welcome to NovaTech" on register); navigate to `/profile`.
- On failure: banner above form with server message; leave input values intact.
- Tab pill switches between Sign in and Create account. Switching preserves the email value.
- "Continue with Apple / Google" — **absent from the V1 DOM entirely** (V2 with real OAuth; `docs/claude/RELEASE_ROADMAP.md` §6.5). The "or continue with" divider is likewise omitted in V1.
- "Forgot password" — link only (no page in V1).

**Components involved** — `AuthShell`, `AuthTabs`, `LoginForm`, `RegisterForm`, `Toast`.

**State ownership**
- Form values: `react-hook-form`.
- Auth: `authSlice` in Redux, session cookie handled server-side.

**Edge cases**
- Redirect back to `?next=` param after login.
- Register flow: after success, log the user in and route to `/profile`.
- Server-side error mapping: 401 → banner; 422 → per-field errors.

**Tests**
- Zod: password ≥ 8, matching confirm on register, email format.
- E2E: enter invalid email → error appears → fix → submit → navigate to profile.

---

## 22. Reorder / view-order actions — **"Buy again" is V2; "View order" is V1**

**User action** — Click "Buy again" or "View order" on an order card in Order history.

**UI response**
- "View order": navigate to `/profile/orders/[id]`.
- "Buy again": add all items from that order to the cart (respect stock — skip sold-out lines with a toast summarizing the count added / skipped).

**Components involved** — `OrdersList`, `OrderStatusPill`.

**State ownership** — Reads `profile.orders` from Redux; dispatches `addToCart` batch.

**Edge cases**
- Old products no longer available: skip and toast "N of M items are no longer available."

**Tests**
- Reducer: batch add merges duplicates correctly.

---

## 23. Order-placed confirmation

**User action** — Click "Place order" on Review step of checkout with valid data.

**UI response**
- On success: transition to `/checkout/success/[orderId]`.
- Icon: 84×84 circle with `radial-gradient` gold background + gold check.
- Headline: "Order confirmed" in Manrope 32px 600.
- Body: "Thank you. A confirmation has been sent to your email."
- Order number line: `"Order NV-2026-4815"` with number in gold display font.
- CTAs: ivory "View order" (goes to `/profile/orders/[id]`) + ghost "Continue shopping" (goes to `/`).
- Cart is cleared.
- Toast "Order placed" (optional; the confirmation screen may be enough).

**Components involved** — `OrderPlaced`.

**State ownership**
- Cart clears via `cart/reset` action.
- Order appears in `profile.orders` (server pushes it or client refetches on mount).

**Edge cases**
- Direct navigation to `/checkout/success/[bogusId]`: check server-side that the order exists and belongs to the user; else 404.
- Back button after confirmation: don't allow re-placing the same cart — since cart is cleared, this is naturally guarded.

**Tests**
- E2E: place order → success page → view order navigates to `/profile/orders/{id}` → order visible.

---

## 24. Language + currency formatting interplay

- Numbers/prices are formatted via `Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' })`. Under `en` this yields `€1,199`; under `uk` this may yield `1 199,00 €` (locale-dependent).
- Dates on order cards use `Intl.DateTimeFormat(locale, { day: '2-digit', month: 'short', year: 'numeric' })`.
- Order status labels are keyed and localized (see `T.en` / `T.uk` `delivered`, `shippedS`, `processing`).

**Tests**
- Snapshot: `formatPrice(1199, 'en')` and `formatPrice(1199, 'uk')`.

---

## 25. Translation key namespaces (extracted from prototype)

Suggested namespaces for `src/i18n/messages/{en,uk}.json`:

- `common` — `signIn`, `createAccount`, `back`, `continueBtn`, `edit`, `remove`, `apply`, `retry`
- `nav` — `phones`, `laptops`, `audio`, `watches`, `gaming`, `smarthome`
- `header.search`, `header.suggestions`, `header.langLabel`
- `home.hero.eyebrow`, `home.hero.title`, `home.hero.sub`, `home.hero.shopAura`, `home.hero.learnMore`, `home.hero.fromPrice`, `home.hero.new`
- `home.shopByCategory`, `home.viewAll`, `home.handpicked`, `home.featured`, `home.tradeIn`, `home.tradeTitle`, `home.tradeSub`, `home.estimate`
- `products.filters`, `products.sortBy`, `products.category`, `products.price`, `products.collection`, `products.rating`, `products.inStock`, `products.clearAll`, `products.clearFilters`, `products.upTo`, `products.showResults`, `products.allProducts`, `products.resultsFor`, `products.productsWord`
- `products.noResults.title`, `products.noResults.sub`
- `products.err.title`, `products.err.sub`
- `products.sort.featured`, `products.sort.priceAsc`, `products.sort.priceDesc`, `products.sort.rating`, `products.sort.newest`
- `pdp.details`, `pdp.specs`, `pdp.inBox`, `pdp.color`, `pdp.quantity`, `pdp.buyNow`, `pdp.addedToCart`, `pdp.freeReturns`, `pdp.shipsIn`, `pdp.reviews`, `pdp.relatedTitle`
- `cart.title`, `cart.orderSummary`, `cart.items`, `cart.promo`, `cart.apply`, `cart.estTotal`, `cart.proceedCheckout`, `cart.continueShopping`, `cart.remove`, `cart.vat`, `cart.each`, `cart.secureCheckout`, `cart.emptyTitle`, `cart.emptySub`, `cart.startShopping`, `cart.yourCart`, `cart.viewCart`, `cart.checkout`, `cart.subtotal`, `cart.shipping`, `cart.free`
- `checkout.title`, `checkout.shipping`, `checkout.payment`, `checkout.review`, `checkout.placeOrder`, `checkout.selectCountry`, `checkout.payByCard`, `checkout.contactInfo`, `checkout.deliveryAddr`, `checkout.paymentMethod`, `checkout.firstName`, `checkout.lastName`, `checkout.emailL`, `checkout.phone`, `checkout.address`, `checkout.city`, `checkout.postal`, `checkout.country`, `checkout.cardNumber`, `checkout.expiry`, `checkout.cvc`, `checkout.nameOnCard`, `checkout.payErrTitle`, `checkout.payErrSub`, `checkout.orderPlacedTitle`, `checkout.orderPlacedSub`, `checkout.orderNo`
- `auth.welcomeBack`, `auth.joinNova`, `auth.noAccount`, `auth.haveAccount`, `auth.forgot`, `auth.rememberMe`, `auth.orContinue`, `auth.agree`, `auth.confirmPw`, `auth.fullName`, `auth.passwordL`
- `account.myAccount`, `account.profile`, `account.orders`, `account.addresses`, `account.wishlist`, `account.orderHistory`, `account.delivered`, `account.shipped`, `account.processing`, `account.viewOrder`, `account.reorder`, `account.signOut`, `account.noOrders`, `account.personalInfo`, `account.saveChanges`, `account.addAddress`, `account.defaultAddr`, `account.emptyWishTitle`, `account.emptyWishSub`, `account.browseProducts`
- `errors.invalidEmail`, `errors.required`, `errors.selectCountry`, `errors.invalidCard`, `errors.expiryFormat`, `errors.cvcDigits`, `errors.passwordMin`, `errors.confirmMismatch`, `errors.acceptTerms`
- `toast.added`, `toast.soldOut`, `toast.signedIn`, `toast.welcome`
- `footer.tagline`, `footer.rights`

Both locales must have identical key sets; non-default locales may temporarily use `"__TODO__"` per AGENTS_PLAN §6 — i18n Agent replaces before QA.

---

## 26. What the prototype does that we should NOT literally port

1. `sc-if` / `sc-for` / `{{ }}` — Claude Design template syntax. Re-implement as React conditionals + `.map()`.
2. `style-hover="…"` — pseudo-CSS. Convert to real `:hover` in styled-components.
3. Inline `style="..."` — everywhere. Move to styled-components with theme tokens.
4. `class="nt-scroll"`, `.nt-skel`, `.nt-shimmer`, etc. — global class utilities. Recreate as styled-components or theme-scoped `GlobalStyle`.
5. Prototype navigator, "States ▾" dropdown, viewport toggle — dev harness. Delete.
6. Hardcoded sample data (Olena Kovalenko, Khreshchatyk 12, `4242 4242 4242 4242` card, etc.) — move to MSW fixtures for dev + tests; never seed production.
7. Hardcoded currency string `"€" + Number.toLocaleString('en-US')` — replace with `Intl.NumberFormat(locale, {...})`.
8. Fetch simulation via `setTimeout(750)` — replace with real API + MSW.
9. Inline SVG placeholder art for product images — replace with `next/image` + real photography (fall back to placeholder SVG in skeletons only).
10. No `aria-*` attributes on the prototype's icon-only buttons — production must add them.

---

## 27. Interactions summary (test coverage table)

| # | Interaction                    | Unit | Component | E2E | A11y |
| - | ------------------------------ | ---- | --------- | --- | ---- |
| 1 | Cart drawer open/close         | —    | ✓         | ✓   | ✓    |
| 2 | Cart qty +/−                   | ✓    | ✓         | ✓   | —    |
| 3 | Cart remove                    | ✓    | ✓         | ✓   | —    |
| 4 | Cart badge count               | ✓    | ✓         | —   | ✓    |
| 5 | Search + suggestions           | ✓    | ✓         | ✓   | —    |
| 6 | Filters (URL-driven)           | ✓    | ✓         | ✓   | —    |
| 7 | Sort dropdown                  | ✓    | ✓         | ✓   | —    |
| 8 | Mobile filter drawer           | —    | ✓         | ✓   | ✓    |
| 9 | Language switcher              | —    | ✓         | ✓   | —    |
| 10| Profile menu                   | —    | ✓         | ✓   | ✓    |
| 11| Checkout steps                 | ✓    | ✓         | ✓   | ✓    |
| 12| Form validation                | ✓    | ✓         | —   | ✓    |
| 13| Loading states                 | —    | ✓         | ✓   | —    |
| 14| Empty states                   | —    | ✓         | ✓   | —    |
| 15| Error states                   | —    | ✓         | ✓   | —    |
| 16| Hover/focus/active/disabled    | —    | ✓         | —   | ✓    |
| 17| Wishlist toggle (**V2**)       | —    | —         | —   | —    |
| 18| PDP color select               | —    | ✓         | —   | —    |
| 19| PDP tabs                       | —    | ✓         | —   | ✓    |
| 20| Add-to-cart + toast            | ✓    | ✓         | ✓   | —    |
| 21| Sign-in / register             | ✓    | ✓         | ✓   | ✓    |
| 22| View-order (Reorder is **V2**) | —    | ✓         | ✓   | —    |
| 23| Order-placed                   | —    | ✓         | ✓   | —    |
| 24| Currency / date formatting     | ✓    | —         | —   | —    |

Testing Agent uses this as the initial coverage matrix.
