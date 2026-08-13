import { keyframes } from 'styled-components';

/**
 * NovaTech design tokens.
 *
 * Values are transcribed from `docs/claude/design/DESIGN_TOKENS.md`, which is the single
 * source of truth. Near-neighbour values are collapsed into the canonical scales that
 * document mandates (§2.3 for sizes, §4 for radii) — the raw prototype extraction is
 * provenance, not the production scale.
 *
 * Never take values from `docs/design/novatech/_ds/**` — that is a stale, casino-tinted
 * design system. Where it and the prototype disagree, the prototype wins.
 */

const breakpoints = {
  mobile: 0,
  tablet: 768,
  desktop: 1024,
  wide: 1440,
} as const;

type Breakpoint = keyof typeof breakpoints;

const BREAKPOINT_ORDER: readonly Breakpoint[] = ['mobile', 'tablet', 'desktop', 'wide'];

/**
 * Media-query helpers required by DESIGN_TOKENS.md §6. `down` is exclusive so `up`/`down`
 * on the same breakpoint never both match.
 */
const mq = {
  up: (bp: Breakpoint) => `@media (min-width: ${breakpoints[bp]}px)`,
  down: (bp: Breakpoint) => `@media (max-width: ${breakpoints[bp] - 1}px)`,
  only: (bp: Breakpoint) => {
    const next = BREAKPOINT_ORDER[BREAKPOINT_ORDER.indexOf(bp) + 1];
    const min = `(min-width: ${breakpoints[bp]}px)`;
    return next ? `@media ${min} and (max-width: ${breakpoints[next] - 1}px)` : `@media ${min}`;
  },
} as const;

const spacing = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  7: 28,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
  20: 80,
  24: 96,
} as const;

/** `spacing` holds raw numbers per the spec; this appends units. `space(2, 4)` → `'8px 16px'`. */
const space = (...steps: (keyof typeof spacing)[]) => steps.map((s) => `${spacing[s]}px`).join(' ');

const motionKeyframes = {
  shimmer: keyframes`
    0% { background-position: -360px 0; }
    100% { background-position: 360px 0; }
  `,
  rise: keyframes`
    from { opacity: 0; transform: translateY(14px); }
    to { opacity: 1; transform: none; }
  `,
  fade: keyframes`
    from { opacity: 0; }
    to { opacity: 1; }
  `,
  slideIn: keyframes`
    from { transform: translateX(100%); }
    to { transform: translateX(0); }
  `,
  slideUp: keyframes`
    from { transform: translateY(100%); }
    to { transform: translateY(0); }
  `,
  spin: keyframes`
    to { transform: rotate(360deg); }
  `,
} as const;

export const theme = {
  colors: {
    pageBase: '#08080A',
    background: '#0D0D0F',
    surface: '#141317',
    surfaceAlt: '#17161A',
    raised: '#1c1b20',
    raisedAlt: '#221F26',
    drawer: '#101013',
    dropdown: '#141318',
    inputBg: '#0f0e12',
    inputBgAlt: '#121115',
    overlay: 'rgba(4,4,6,.6)',
    headerFill: 'rgba(10,10,12,.82)',
    headerFillMob: 'rgba(10,10,12,.9)',

    /** `backdrop-filter` values — grouped here to mirror DESIGN_TOKENS.md §1.1. */
    blur: {
      overlay: 'blur(3px)',
      header: 'blur(16px)',
    },

    /** Radial-gradient stops for product media tiles. */
    media: {
      from: '#26242c',
      to: '#121116',
      fromWarm: '#23222c',
    },

    text: {
      primary: '#F6F1E4',
      secondary: '#C7BFA8',
      muted: '#9a9ea4',
      /**
       * Large text only (≥24px, or ≥18.66px bold). Measures 4.32:1 on pageBase and 3.99:1 on
       * surface — below the 4.5:1 AA minimum for normal-size text. Use `text.muted` for body
       * copy, captions, and metadata.
       */
      muted2: '#71757B',
      /**
       * Decorative / non-informational use only — not text at any size. Measures 3.12:1 on
       * pageBase, 2.88:1 on surface and 2.67:1 on raised, so it fails the normal-text bar
       * everywhere and the large-text bar on every surface except pageBase.
       * Role re-scoped 2026-08-12; see DESIGN_TOKENS.md §1.2 amendment.
       */
      subtle: '#5b5f66',
      /** Inactive controls are exempt from contrast minimums (WCAG 1.4.3). */
      disabled: '#5b5f66',
      onGold: '#15140f',
      onGoldDeep: '#1A1206',
      inverse: '#0D0D0F',
    },

    /** The workhorse primary-CTA background. Ivory does the job gold is often misused for. */
    ivory: '#F6F1E4',
    /** Hover fill for ivory CTAs. Shares the secondary-text value pending a design token. */
    ivoryHover: '#C7BFA8',

    /**
     * Gold is spent once per view. Only `Button variant="gold"` uses `foil` — there is no
     * gold Card background (DESIGN_IMPLEMENTATION_BRIEF.md §9.4).
     */
    gold: {
      200: '#FBEFC4',
      300: '#F1DA8C',
      400: '#E4C45C',
      500: '#D4AF37',
      600: '#B8902F',
      foil: 'linear-gradient(135deg, #F1DA8C 0%, #D4AF37 60%, #A8801F 100%)',
      badgeBg: 'rgba(212,175,55,.14)',
      badgeBd: 'rgba(212,175,55,.3)',
    },

    /**
     * Only success and danger exist in the design. `warning`/`info` are deliberately absent:
     * order-status "shipped" reuses gold.400 and "processing" reuses text.muted
     * (decision 2026-08-12, docs/requirements/phase-3-design-system.md §9).
     */
    state: {
      success: '#5FD79E',
      successBg: 'rgba(24,154,94,.14)',
      successBd: 'rgba(24,154,94,.3)',
      danger: '#E5484D',
      dangerBg: 'rgba(229,72,77,.08)',
      dangerBd: 'rgba(229,72,77,.3)',
      dangerMuted: '#F0A0A2',
      dangerText: '#d6a6a8',
    },

    line: {
      default: 'rgba(255,255,255,.08)',
      card: 'rgba(255,255,255,.07)',
      soft: 'rgba(255,255,255,.06)',
      control: 'rgba(255,255,255,.12)',
      controlOn: 'rgba(255,255,255,.14)',
      strong: 'rgba(255,255,255,.16)',
      stronger: 'rgba(255,255,255,.18)',
      brightHover: 'rgba(255,255,255,.2)',
      avatarOn: 'rgba(255,255,255,.28)',
      gold: 'rgba(212,175,55,.16)',
      goldStrong: 'rgba(212,175,55,.3)',
      goldRing: 'rgba(212,175,55,.4)',
      goldFocus: 'rgba(212,175,55,.5)',
      dashed: '1px dashed rgba(255,255,255,.12)',
      /**
       * Boundary of an interactive control, where WCAG 2.2 AA SC 1.4.11 requires 3:1 against
       * adjacent colours. The scale above tops out at `.28`, which measures 2.4:1 on the input
       * fill — the control is effectively invisible to low-vision users. `.36` is the lowest
       * alpha that clears 3:1 against both the input fill (3.31:1) and the card surface
       * (3.18:1).
       *
       * Not present in DESIGN_TOKENS.md — added to satisfy the hard accessibility gate
       * (CLAUDE.md rule 12) and flagged for design sign-off.
       */
      controlContrast: 'rgba(255,255,255,.36)',
      /** Hover/active boundary. Must be brighter than `controlContrast`, never dimmer — a
       *  hover state that lowers contrast reintroduces the 1.4.11 failure it was added to fix. */
      controlContrastOn: 'rgba(255,255,255,.5)',
    },

    selection: {
      bg: '#D4AF37',
      text: '#15140f',
    },
  },

  typography: {
    fontFamily: {
      display: 'var(--font-display)',
      ui: 'var(--font-ui)',
      mono: 'ui-monospace, Menlo, monospace',
    },
    /**
     * Canonical scale (DESIGN_TOKENS.md §2.3 note). Raw numbers — px is appended at use.
     * `xxs`/`xs` exist for parity with the extraction, but no user-facing V1 text may go
     * below `sm` (12px), which the same section names as the production floor.
     */
    fontSize: {
      xxs: 10,
      xs: 11,
      sm: 12,
      md: 13,
      base: 14,
      lg: 15,
      xl: 17,
      '2xl': 20,
      '3xl': 24,
    },
    /** Fluid display sizes stay as clamp() rather than collapsing into the step scale. */
    display: {
      h1: 'clamp(30px, 4vw, 44px)',
      h2: 'clamp(24px, 3vw, 32px)',
      hero: 'clamp(38px, 5vw, 64px)',
      pdpTitle: 'clamp(26px, 3vw, 36px)',
    },
    fontWeight: {
      regular: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
      extrabold: 800,
    },
    lineHeight: {
      tight: 1.0,
      snug: 1.05,
      tightUI: 1.1,
      normal: 1.5,
      relaxed: 1.6,
      loose: 1.7,
    },
    letterSpacing: {
      tight: '-0.03em',
      heading: '-0.02em',
      subtle: '-0.01em',
      normal: '0',
      button: '0.03em',
      pill: '0.12em',
      tag: '0.14em',
      label: '0.16em',
      eyebrow: '0.22em',
    },
  },

  spacing,
  space,

  gutter: {
    mobile: '16px',
    desktop: '28px',
  },

  /**
   * Dimensions that would otherwise be re-typed as literals in component styles. Values are
   * observed from the prototype; DESIGN_TOKENS.md has no size scale of its own (§4 covers
   * radii only), so this group is an implementation addition.
   */
  sizes: {
    /** Visual control heights. `touchMin` is the floor enforced on coarse pointers. */
    control: { sm: 36, md: 44, lg: 52 },
    touchMin: 44,
    /** Matches the -360px → 360px sweep of the shimmer keyframe. */
    skeletonSweep: 720,

    /**
     * Content widths — DESIGN_IMPLEMENTATION_BRIEF.md §4.
     * `containerMax` previously read 1080, a value that appears in no design document; it was
     * invented in Phase 3 for the style-guide page. Corrected 2026-08-13.
     */
    containerMax: 1240,
    containerNarrow: 1180,
    containerWide: 1320,
    formMax: 420,

    /** Sticky header heights, and the sidebar offset that clears the desktop header + 16px. */
    headerHeight: 68,
    headerHeightMobile: 56,
    stickyOffset: 84,

    /** Mobile menu drawer: 80% of the viewport, capped. */
    drawerWidth: '80%',
    drawerMaxWidth: 320,

    /** Desktop header search field. */
    searchWidth: 230,

    /** Round icon buttons — DESIGN_IMPLEMENTATION_BRIEF.md §3. */
    iconButton: { sm: 32, md: 36, lg: 38 },

    /** Brand mark square, mobile / desktop header and footer. */
    brandMark: { sm: 26, md: 28, lg: 30 },

    /** Footer brand column measure. */
    footerBrandMax: 280,

    /** Header dropdown panels. */
    dropdownMin: 168,
    dropdownWide: 200,
  },

  radii: {
    none: 0,
    sm: 6,
    md: 10,
    lg: 12,
    xl: 16,
    '2xl': 20,
    pill: 9999,
  },

  shadows: {
    sm: '0 1px 2px rgba(0,0,0,.45)',
    md: '0 10px 28px rgba(0,0,0,.45)',
    lg: '0 20px 44px rgba(0,0,0,.4)',
    xl: '0 22px 56px rgba(0,0,0,.6)',
    '2xl': '0 24px 60px rgba(0,0,0,.28)',
    drawerRight: '-30px 0 70px rgba(0,0,0,.6)',
    drawerLeft: '18px 0 40px rgba(0,0,0,.5)',
    dropdown: '0 22px 56px rgba(0,0,0,.6)',
    dropdownSm: '0 20px 50px rgba(0,0,0,.6)',
    toast: '0 18px 44px rgba(0,0,0,.5)',
    goldGlow: '0 0 0 1px rgba(212,175,55,.4), 0 10px 26px rgba(212,175,55,.16)',
    goldGlowStrong: '0 0 0 1px rgba(212,175,55,.45), 0 10px 34px rgba(212,175,55,.20)',
    insetSheen: 'inset 0 1px 0 rgba(246,241,228,.06)',
  },

  breakpoints,
  mq,

  z: {
    base: 0,
    header: 60,
    dropdown: 70,
    scrim: 100,
    drawer: 101,
    toast: 110,
    modal: 1100,
  },

  motion: {
    ease: {
      lux: 'cubic-bezier(.2,.7,.2,1)',
      out: 'cubic-bezier(.16,1,.3,1)',
      smooth: 'ease',
    },
    duration: {
      instant: '120ms',
      base: '220ms',
      card: '220ms',
      fadeSm: '250ms',
      drawer: '300ms',
      rise: '300ms',
      route: '350ms',
      skeleton: '1400ms',
      /** DESIGN_TOKENS.md §8.3 defines the `spin` keyframe but no duration for it. */
      spin: '700ms',
    },
    keyframes: motionKeyframes,
  },

  /** Global focus ring — DESIGN_TOKENS.md §12. Never remove an outline without a replacement. */
  focus: {
    ring: '2px solid #E4C45C',
    offset: '2px',
    /** Inverted for ivory/gold CTAs, where the gold ring would not meet contrast. */
    ringInverse: '2px solid #15140f',
  },
} as const;

export type AppTheme = typeof theme;
