/* @ds-bundle: {"format":3,"namespace":"CasinoshkaDesignSystem_292b41","components":[],"sourceHashes":{"ui_kits/landing/AuthModal.jsx":"705018f1b33a","ui_kits/landing/Footer.jsx":"18b9eb9fd6d8","ui_kits/landing/GameGrid.jsx":"5cce08d3cae2","ui_kits/landing/Header.jsx":"c7413a520397","ui_kits/landing/Hero.jsx":"46f8a39d3df4","ui_kits/landing/PromoStack.jsx":"354be42e3b52","ui_kits/landing/TrustStrip.jsx":"508abd8a4fe4","ui_kits/landing/app.jsx":"299544596057","ui_kits/landing/primitives.jsx":"0782ba345094"},"inlinedExternals":[],"unexposedExports":[]} */

(() => {

const __ds_ns = (window.CasinoshkaDesignSystem_292b41 = window.CasinoshkaDesignSystem_292b41 || {});

const __ds_scope = {};

(__ds_ns.__errors = __ds_ns.__errors || []);

// ui_kits/landing/AuthModal.jsx
try { (() => {
// ===== Auth modal (Join / Log In) =====
function AuthModal({
  open,
  mode,
  onMode,
  onClose,
  onAuth
}) {
  if (!open) return null;
  const join = mode === 'join';
  return /*#__PURE__*/React.createElement("div", {
    className: "scrim",
    onClick: onClose
  }, /*#__PURE__*/React.createElement("div", {
    className: "modal",
    onClick: e => e.stopPropagation()
  }, /*#__PURE__*/React.createElement("div", {
    className: "mhead"
  }, /*#__PURE__*/React.createElement(Emblem, {
    size: 40
  }), /*#__PURE__*/React.createElement("span", {
    className: "wm foil",
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 600,
      fontSize: 19,
      letterSpacing: '1.5px'
    }
  }, "CASINOSHKA"), /*#__PURE__*/React.createElement("button", {
    className: "mclose",
    onClick: onClose,
    "aria-label": "Close"
  }, "\xD7")), /*#__PURE__*/React.createElement("h3", null, join ? 'Take Your Seat' : 'Welcome Back'), /*#__PURE__*/React.createElement("div", {
    className: "msub"
  }, join ? 'Your welcome is waiting at the table.' : 'The house has missed you.'), /*#__PURE__*/React.createElement("div", {
    className: "mtabs"
  }, /*#__PURE__*/React.createElement("div", {
    className: `mtab ${join ? 'active' : ''}`,
    onClick: () => onMode('join')
  }, "Join"), /*#__PURE__*/React.createElement("div", {
    className: `mtab ${!join ? 'active' : ''}`,
    onClick: () => onMode('login')
  }, "Log In")), join && /*#__PURE__*/React.createElement("div", {
    className: "bonusline"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "gift",
    size: 16,
    color: "var(--gold-400)"
  }), " Unlock ", /*#__PURE__*/React.createElement("b", null, "\u20AC1,500\xA0+\xA0200\xA0spins"), " on sign-up"), /*#__PURE__*/React.createElement("form", {
    onSubmit: e => {
      e.preventDefault();
      onAuth();
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "Email"), /*#__PURE__*/React.createElement("input", {
    type: "email",
    placeholder: "guest@casinoshka.com",
    defaultValue: "guest@casinoshka.com"
  })), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "Password"), /*#__PURE__*/React.createElement("input", {
    type: "password",
    placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022",
    defaultValue: "royaleflush"
  })), join && /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "Promo Code ", /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--fg-3)',
      fontWeight: 400,
      textTransform: 'none',
      letterSpacing: 0
    }
  }, "(optional)")), /*#__PURE__*/React.createElement("input", {
    type: "text",
    placeholder: "WELCOME1500"
  })), /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    type: "submit",
    style: {
      width: '100%',
      justifyContent: 'center',
      marginTop: 6
    }
  }, join ? '♠ Create Account & Claim' : 'Log In')), /*#__PURE__*/React.createElement("div", {
    className: "cap",
    style: {
      marginTop: 14,
      fontSize: 11,
      color: 'var(--fg-3)',
      textAlign: 'center'
    }
  }, "By continuing you confirm you are 18+ and accept the House Rules.")));
}
Object.assign(window, {
  AuthModal
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/landing/AuthModal.jsx", error: String((e && e.message) || e) }); }

// ui_kits/landing/Footer.jsx
try { (() => {
// ===== Footer =====
function Footer() {
  const cols = [{
    h: 'Casino',
    items: ['Slots', 'Live Dealer', 'Table Games', 'Jackpots', 'New Releases']
  }, {
    h: 'The House',
    items: ['About Casinoshka', 'VIP Salon', 'Promotions', 'Careers']
  }, {
    h: 'Support',
    items: ['Help Centre', 'Payments', 'Responsible Gaming', 'Contact Concierge']
  }];
  return /*#__PURE__*/React.createElement("footer", {
    className: "ftr"
  }, /*#__PURE__*/React.createElement("div", {
    className: "wrap"
  }, /*#__PURE__*/React.createElement("div", {
    className: "ftr-top"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("a", {
    className: "brand",
    href: "#"
  }, /*#__PURE__*/React.createElement(Emblem, {
    size: 36
  }), /*#__PURE__*/React.createElement("span", {
    className: "wm foil",
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 600,
      fontSize: 20,
      letterSpacing: '1.5px'
    }
  }, "CASINOSHKA")), /*#__PURE__*/React.createElement("p", {
    className: "blurb"
  }, "The house that welcomes you. Live dealers, 4,000+ games, and a seat with your name on it \u2014 played responsibly, always.")), cols.map(c => /*#__PURE__*/React.createElement("div", {
    key: c.h
  }, /*#__PURE__*/React.createElement("h4", null, c.h), /*#__PURE__*/React.createElement("ul", null, c.items.map(i => /*#__PURE__*/React.createElement("li", {
    key: i
  }, /*#__PURE__*/React.createElement("a", {
    href: "#"
  }, i))))))), /*#__PURE__*/React.createElement("div", {
    className: "suit-div",
    style: {
      marginTop: 24
    }
  }, /*#__PURE__*/React.createElement("span", null, "\u2660"), /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--red-500)'
    }
  }, "\u2665"), /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--red-500)'
    }
  }, "\u2666"), /*#__PURE__*/React.createElement("span", null, "\u2663")), /*#__PURE__*/React.createElement("div", {
    className: "ftr-bottom"
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "eighteen"
  }, "18+"), /*#__PURE__*/React.createElement("span", null, "Play responsibly. Gambling can be addictive. \xA9 2026 Casinoshka. Licensed by the MGA.")), /*#__PURE__*/React.createElement("div", {
    className: "pay"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "wallet",
    size: 16
  }), " ", /*#__PURE__*/React.createElement("span", null, "Visa \xB7 Mastercard \xB7 Skrill \xB7 Crypto")))));
}
Object.assign(window, {
  Footer
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/landing/Footer.jsx", error: String((e && e.message) || e) }); }

// ui_kits/landing/GameGrid.jsx
try { (() => {
// ===== Game Grid =====
const GAMES = [{
  nm: 'Lightning Baccarat',
  cat: 'Live Dealer',
  suit: '♠',
  badge: 'live',
  sub: 'Live Dealer · €5–10k',
  rtp: '98.9%',
  art: 'a-green'
}, {
  nm: 'Crimson Fortune',
  cat: 'Slots',
  suit: '♥',
  badge: 'hot',
  sub: 'Slots · Megaways',
  rtp: '96.4%',
  art: 'a-red'
}, {
  nm: 'Golden Roulette',
  cat: 'Table Games',
  suit: '♦',
  badge: 'new',
  sub: 'European · Single Zero',
  rtp: '97.3%',
  art: 'a-gold'
}, {
  nm: 'Royal Blackjack',
  cat: 'Table Games',
  suit: '♣',
  badge: null,
  sub: 'Table · €1–5k',
  rtp: '99.5%',
  art: 'a-green'
}, {
  nm: 'Mega Moolah Salon',
  cat: 'Jackpots',
  suit: '♦',
  badge: 'hot',
  sub: 'Progressive Jackpot',
  rtp: '€2.4M pool',
  art: 'a-gold'
}, {
  nm: 'Velvet Dragon',
  cat: 'Slots',
  suit: '♥',
  badge: 'new',
  sub: 'Slots · 243 ways',
  rtp: '95.8%',
  art: 'a-red'
}, {
  nm: 'Monte Carlo Hold’em',
  cat: 'Live Dealer',
  suit: '♠',
  badge: 'live',
  sub: 'Live Poker · VIP',
  rtp: '99.1%',
  art: 'a-green'
}, {
  nm: 'Diamond Sevens',
  cat: 'Jackpots',
  suit: '♦',
  badge: null,
  sub: 'Classic Jackpot',
  rtp: '€840k pool',
  art: 'a-gold'
}];
const CATS = ['All', 'Slots', 'Live Dealer', 'Table Games', 'Jackpots'];
function GameTile({
  g,
  onPlay
}) {
  return /*#__PURE__*/React.createElement("div", {
    className: "tile",
    onClick: () => onPlay(g)
  }, /*#__PURE__*/React.createElement("div", {
    className: `art ${g.art}`
  }, g.badge && /*#__PURE__*/React.createElement("span", {
    className: "topbadge"
  }, /*#__PURE__*/React.createElement(Badge, {
    kind: g.badge
  }, g.badge === 'live' ? 'Live' : g.badge)), /*#__PURE__*/React.createElement("span", {
    className: "rtp num"
  }, g.rtp), /*#__PURE__*/React.createElement(Suit, {
    s: g.suit
  }), /*#__PURE__*/React.createElement("div", {
    className: "play"
  }, /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    size: "sm"
  }, "Play Now"))), /*#__PURE__*/React.createElement("div", {
    className: "meta"
  }, /*#__PURE__*/React.createElement("div", {
    className: "nm"
  }, g.nm), /*#__PURE__*/React.createElement("div", {
    className: "sub"
  }, g.sub)));
}
function GameGrid({
  onPlay
}) {
  const [cat, setCat] = useState('All');
  const shown = cat === 'All' ? GAMES : GAMES.filter(g => g.cat === cat);
  return /*#__PURE__*/React.createElement("section", {
    className: "sec wrap",
    id: "games"
  }, /*#__PURE__*/React.createElement("div", {
    className: "sec-head"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(Eyebrow, null, "4,000+ Games"), /*#__PURE__*/React.createElement("h2", null, "The Floor")), /*#__PURE__*/React.createElement("div", {
    className: "tabs"
  }, CATS.map(c => /*#__PURE__*/React.createElement("button", {
    key: c,
    className: `tab ${cat === c ? 'active' : ''}`,
    onClick: () => setCat(c)
  }, c)))), /*#__PURE__*/React.createElement("div", {
    className: "games"
  }, shown.map((g, i) => /*#__PURE__*/React.createElement(GameTile, {
    key: g.nm,
    g: g,
    onPlay: onPlay
  }))));
}
Object.assign(window, {
  GameGrid,
  GameTile,
  GAMES,
  CATS
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/landing/GameGrid.jsx", error: String((e && e.message) || e) }); }

// ui_kits/landing/Header.jsx
try { (() => {
// ===== Header =====
function Header({
  activeNav,
  onNav,
  isAuthed,
  balance,
  onJoin,
  onLogin,
  onLogout
}) {
  const links = ['Casino', 'Live', 'Promotions', 'VIP'];
  return /*#__PURE__*/React.createElement("header", {
    className: "hdr"
  }, /*#__PURE__*/React.createElement("div", {
    className: "wrap hdr-in"
  }, /*#__PURE__*/React.createElement("a", {
    className: "brand",
    href: "#",
    onClick: e => {
      e.preventDefault();
      onNav('Casino');
    }
  }, /*#__PURE__*/React.createElement(Emblem, {
    size: 38
  }), /*#__PURE__*/React.createElement("span", {
    className: "wm foil"
  }, "CASINOSHKA")), /*#__PURE__*/React.createElement("nav", {
    className: "nav"
  }, links.map(l => /*#__PURE__*/React.createElement("a", {
    key: l,
    href: "#",
    className: activeNav === l ? 'active' : '',
    onClick: e => {
      e.preventDefault();
      onNav(l);
    }
  }, l))), /*#__PURE__*/React.createElement("div", {
    className: "hdr-right"
  }, isAuthed ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "balance"
  }, /*#__PURE__*/React.createElement("span", {
    className: "amt num"
  }, "\u20AC", balance.toLocaleString('en-IE', {
    minimumFractionDigits: 2
  })), /*#__PURE__*/React.createElement(Button, {
    size: "sm",
    variant: "green",
    onClick: () => {}
  }, "Deposit")), /*#__PURE__*/React.createElement("div", {
    className: "avatar",
    title: "Account",
    onClick: onLogout
  }, "\u2660")) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Button, {
    variant: "ghost",
    size: "sm",
    onClick: onLogin
  }, "Log In"), /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    size: "sm",
    onClick: onJoin
  }, "Join the Table")))));
}
Object.assign(window, {
  Header
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/landing/Header.jsx", error: String((e && e.message) || e) }); }

// ui_kits/landing/Hero.jsx
try { (() => {
// ===== Hero =====
function CardFan() {
  const cards = [{
    r: '♠',
    c: 'blk',
    rot: -16,
    y: 18
  }, {
    r: '♥',
    c: 'red',
    rot: -6,
    y: 4
  }, {
    r: '♦',
    c: 'red',
    rot: 6,
    y: 4
  }, {
    r: '♣',
    c: 'blk',
    rot: 16,
    y: 18
  }];
  return /*#__PURE__*/React.createElement("div", {
    className: "cardfan"
  }, cards.map((c, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    className: `playing ${c.c}`,
    style: {
      transform: `rotate(${c.rot}deg) translateY(${c.y}px)`
    }
  }, c.r)));
}
function Hero({
  jackpot,
  onJoin,
  onExplore
}) {
  return /*#__PURE__*/React.createElement("section", {
    className: "hero"
  }, /*#__PURE__*/React.createElement("div", {
    className: "wrap hero-grid"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(Eyebrow, null, "The House Welcomes You"), /*#__PURE__*/React.createElement("h1", null, "Take Your Seat", /*#__PURE__*/React.createElement("br", null), "at the ", /*#__PURE__*/React.createElement("span", {
    className: "shimmer"
  }, "Table.")), /*#__PURE__*/React.createElement("p", {
    className: "lede"
  }, "Live dealers, 4,000+ games, and a welcome worth dressing up for. Discreet, generous, and always in play."), /*#__PURE__*/React.createElement("div", {
    className: "hero-cta"
  }, /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    onClick: onJoin
  }, "\u2660 Claim Your \u20AC1,500 Welcome"), /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    onClick: onExplore
  }, "Explore Games")), /*#__PURE__*/React.createElement("div", {
    className: "hero-trust"
  }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement(Icon, {
    name: "shield-check",
    size: 16,
    color: "var(--gold-400)"
  }), " Licensed & audited"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement(Icon, {
    name: "lock",
    size: 16,
    color: "var(--gold-400)"
  }), " Instant payouts"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement(Icon, {
    name: "headphones",
    size: 16,
    color: "var(--gold-400)"
  }), " 24/7 concierge"))), /*#__PURE__*/React.createElement("div", {
    className: "hero-art"
  }, /*#__PURE__*/React.createElement("div", {
    className: "filigree"
  }, "\u2660"), /*#__PURE__*/React.createElement("div", {
    className: "jackpot-card"
  }, /*#__PURE__*/React.createElement("div", {
    className: "k"
  }, "Mega Jackpot \xB7 Live"), /*#__PURE__*/React.createElement("div", {
    className: "v shimmer num"
  }, "\u20AC", jackpot.toLocaleString('en-IE')), /*#__PURE__*/React.createElement("div", {
    className: "sub"
  }, /*#__PURE__*/React.createElement("span", {
    className: "live-dot",
    style: {
      background: 'var(--red-400)',
      boxShadow: '0 0 0 3px rgba(240,68,90,.25)'
    }
  }), " Climbing now \xB7 3,872 members seated")), /*#__PURE__*/React.createElement(CardFan, null))));
}
Object.assign(window, {
  Hero,
  CardFan
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/landing/Hero.jsx", error: String((e && e.message) || e) }); }

// ui_kits/landing/PromoStack.jsx
try { (() => {
// ===== Promo / Bonus stack =====
const PROMOS = [{
  id: 'welcome',
  feat: true,
  fil: '♠',
  eyebrow: 'Welcome Package',
  amt: '€1,500',
  amtSub: '+ 200 Free Spins',
  desc: 'Matched across your first three deposits. No fine print at the table.',
  cta: 'Claim Your Welcome',
  cap: 'Play responsibly. 18+.'
}, {
  id: 'cashback',
  feat: false,
  fil: '♦',
  eyebrow: 'Weekly Cashback',
  amt: 'x2',
  amtSub: 'On every net loss',
  desc: 'Get a portion of your week back, every Monday — automatically credited, no wagering.',
  cta: 'Opt In',
  cap: 'T&Cs apply. 18+.'
}, {
  id: 'vip',
  feat: false,
  fil: '♥',
  eyebrow: 'VIP Salon',
  amt: 'By Invitation',
  amtSub: 'A dedicated host',
  desc: 'Private tables, faster payouts, and a host who knows your name. Earn your seat.',
  cta: 'Enter the Salon',
  cap: 'By invitation. 18+.'
}];
function PromoCard({
  p,
  claimed,
  onClaim
}) {
  const isAmtNumber = p.amt.startsWith('€') || p.amt.startsWith('x');
  return /*#__PURE__*/React.createElement("div", {
    className: `promo ${p.feat ? 'feat' : ''}`
  }, /*#__PURE__*/React.createElement("div", {
    className: "fil"
  }, p.fil), /*#__PURE__*/React.createElement(Eyebrow, null, p.eyebrow), /*#__PURE__*/React.createElement("div", {
    className: `amt ${isAmtNumber ? 'foil' : ''}`,
    style: isAmtNumber ? null : {
      color: 'var(--fg-1)',
      fontSize: 30
    }
  }, p.amt), /*#__PURE__*/React.createElement(Eyebrow, {
    style: {
      color: 'var(--fg-2)',
      letterSpacing: '.14em'
    }
  }, p.amtSub), /*#__PURE__*/React.createElement("p", {
    className: "desc"
  }, p.desc), /*#__PURE__*/React.createElement("div", {
    className: "foot"
  }, claimed ? /*#__PURE__*/React.createElement(Button, {
    variant: "green",
    size: "sm",
    onClick: () => {}
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "check",
    size: 15,
    color: "#fff"
  }), " Claimed") : /*#__PURE__*/React.createElement(Button, {
    variant: p.feat ? 'primary' : 'secondary',
    size: "sm",
    onClick: () => onClaim(p.id)
  }, p.cta), /*#__PURE__*/React.createElement("span", {
    className: "cap"
  }, p.cap)));
}
function PromoStack({
  claimed,
  onClaim
}) {
  return /*#__PURE__*/React.createElement("section", {
    className: "sec wrap",
    id: "promos"
  }, /*#__PURE__*/React.createElement("div", {
    className: "sec-head"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(Eyebrow, null, "Generous by House Rule"), /*#__PURE__*/React.createElement("h2", null, "Bonuses & Rewards"))), /*#__PURE__*/React.createElement("div", {
    className: "promos"
  }, PROMOS.map(p => /*#__PURE__*/React.createElement(PromoCard, {
    key: p.id,
    p: p,
    claimed: !!claimed[p.id],
    onClaim: onClaim
  }))));
}
Object.assign(window, {
  PromoStack,
  PromoCard,
  PROMOS
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/landing/PromoStack.jsx", error: String((e && e.message) || e) }); }

// ui_kits/landing/TrustStrip.jsx
try { (() => {
// ===== Trust strip + live stat strip =====
function StatStrip({
  jackpot,
  wonTonight,
  players
}) {
  return /*#__PURE__*/React.createElement("div", {
    className: "strip"
  }, /*#__PURE__*/React.createElement("div", {
    className: "wrap strip-in"
  }, /*#__PURE__*/React.createElement("div", {
    className: "item"
  }, /*#__PURE__*/React.createElement("span", {
    className: "k"
  }, "Mega Jackpot"), /*#__PURE__*/React.createElement("span", {
    className: "v foil num"
  }, "\u20AC", jackpot.toLocaleString('en-IE'))), /*#__PURE__*/React.createElement("div", {
    className: "item"
  }, /*#__PURE__*/React.createElement("span", {
    className: "k"
  }, "Won Tonight"), /*#__PURE__*/React.createElement("span", {
    className: "v num",
    style: {
      color: 'var(--fg-1)'
    }
  }, "\u20AC", wonTonight.toLocaleString('en-IE'))), /*#__PURE__*/React.createElement("div", {
    className: "item"
  }, /*#__PURE__*/React.createElement("span", {
    className: "k"
  }, "Members Seated"), /*#__PURE__*/React.createElement("span", {
    className: "v num",
    style: {
      color: 'var(--fg-1)'
    }
  }, players.toLocaleString('en-IE'))), /*#__PURE__*/React.createElement("div", {
    className: "item"
  }, /*#__PURE__*/React.createElement("span", {
    className: "k"
  }, "Biggest Win Today"), /*#__PURE__*/React.createElement("span", {
    className: "v num",
    style: {
      color: 'var(--green-400)'
    }
  }, "\u20AC214,800"))));
}
function TrustStrip() {
  return /*#__PURE__*/React.createElement("div", {
    className: "trust"
  }, /*#__PURE__*/React.createElement("div", {
    className: "wrap trust-in"
  }, /*#__PURE__*/React.createElement("div", {
    className: "grp"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "shield-check",
    size: 18,
    color: "var(--gold-400)"
  }), " Licensed by the Malta Gaming Authority"), /*#__PURE__*/React.createElement("div", {
    className: "prov"
  }, /*#__PURE__*/React.createElement("span", null, "Evolution"), /*#__PURE__*/React.createElement("span", null, "Pragmatic"), /*#__PURE__*/React.createElement("span", null, "NetEnt"), /*#__PURE__*/React.createElement("span", null, "Hacksaw")), /*#__PURE__*/React.createElement("div", {
    className: "grp"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "lock",
    size: 18,
    color: "var(--gold-400)"
  }), " 256-bit encrypted \xB7 Instant payouts")));
}
Object.assign(window, {
  StatStrip,
  TrustStrip
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/landing/TrustStrip.jsx", error: String((e && e.message) || e) }); }

// ui_kits/landing/app.jsx
try { (() => {
// ===== App — assembles the Casinoshka landing kit =====
function App() {
  const [activeNav, setActiveNav] = useState('Casino');
  const [authed, setAuthed] = useState(false);
  const [balance, setBalance] = useState(0);
  const [claimed, setClaimed] = useState({});
  const [modal, setModal] = useState({
    open: false,
    mode: 'join'
  });
  const [toast, setToast] = useState(null);

  // live jackpot ticker
  const [jackpot, setJackpot] = useState(2481930);
  const [wonTonight, setWonTonight] = useState(48210);
  const [players, setPlayers] = useState(3872);
  useEffect(() => {
    const t = setInterval(() => {
      setJackpot(j => j + Math.floor(Math.random() * 24) + 4);
      setWonTonight(w => w + Math.floor(Math.random() * 180));
      setPlayers(p => p + (Math.random() > 0.5 ? 1 : -1));
    }, 1300);
    return () => clearInterval(t);
  }, []);
  const flash = msg => {
    setToast(msg);
    clearTimeout(window.__cToast);
    window.__cToast = setTimeout(() => setToast(null), 3200);
  };
  const openModal = mode => setModal({
    open: true,
    mode
  });
  const closeModal = () => setModal(m => ({
    ...m,
    open: false
  }));
  const auth = () => {
    setAuthed(true);
    setBalance(1500);
    closeModal();
    flash(/*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("span", {
      className: "foil"
    }, "\u2660 Welcome to the table."), " \u20AC1,500 is in your balance."));
  };
  const logout = () => {
    setAuthed(false);
    setBalance(0);
    setClaimed({});
    flash('You’ve left the table. See you soon.');
  };
  const claim = id => {
    if (!authed) {
      openModal('join');
      return;
    }
    setClaimed(c => ({
      ...c,
      [id]: true
    }));
    flash(/*#__PURE__*/React.createElement("span", null, "Bonus claimed. ", /*#__PURE__*/React.createElement("span", {
      className: "foil"
    }, "Good luck.")));
  };
  const play = g => {
    if (!authed) {
      openModal('join');
      return;
    }
    flash(/*#__PURE__*/React.createElement("span", null, "Dealing you in to ", /*#__PURE__*/React.createElement("span", {
      className: "foil"
    }, g.nm), "\u2026"));
  };
  const scrollTo = id => {
    const el = document.getElementById(id);
    if (el) window.scrollTo({
      top: el.offsetTop - 80,
      behavior: 'smooth'
    });
  };
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Header, {
    activeNav: activeNav,
    onNav: l => {
      setActiveNav(l);
      if (l === 'Promotions') scrollTo('promos');else if (l === 'Casino' || l === 'Live') scrollTo('games');
    },
    isAuthed: authed,
    balance: balance,
    onJoin: () => openModal('join'),
    onLogin: () => openModal('login'),
    onLogout: logout
  }), /*#__PURE__*/React.createElement(Hero, {
    jackpot: jackpot,
    onJoin: () => openModal('join'),
    onExplore: () => scrollTo('games')
  }), /*#__PURE__*/React.createElement(StatStrip, {
    jackpot: jackpot,
    wonTonight: wonTonight,
    players: players
  }), /*#__PURE__*/React.createElement(GameGrid, {
    onPlay: play
  }), /*#__PURE__*/React.createElement(PromoStack, {
    claimed: claimed,
    onClaim: claim
  }), /*#__PURE__*/React.createElement(TrustStrip, null), /*#__PURE__*/React.createElement(Footer, null), /*#__PURE__*/React.createElement(AuthModal, {
    open: modal.open,
    mode: modal.mode,
    onMode: m => setModal({
      open: true,
      mode: m
    }),
    onClose: closeModal,
    onAuth: auth
  }), toast && /*#__PURE__*/React.createElement("div", {
    className: "toast"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "sparkles",
    size: 16,
    color: "var(--gold-400)"
  }), toast));
}
ReactDOM.createRoot(document.getElementById('root')).render(/*#__PURE__*/React.createElement(App, null));
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/landing/app.jsx", error: String((e && e.message) || e) }); }

// ui_kits/landing/primitives.jsx
try { (() => {
// ===== Casinoshka Landing Kit — primitives =====
// Button, Badge, Icon (Lucide-backed inline SVG), Eyebrow, Suit

const {
  useState,
  useEffect,
  useRef
} = React;
function toPascal(name) {
  return name.split('-').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join('');
}

// Lucide icon rendered as inline React SVG (no data-lucide DOM mutation).
function Icon({
  name,
  size = 20,
  stroke = 2,
  color = 'currentColor',
  style,
  className
}) {
  const lib = typeof lucide !== 'undefined' && lucide.icons ? lucide.icons : null;
  const node = lib ? lib[name] || lib[toPascal(name)] : null;
  if (!node) {
    return /*#__PURE__*/React.createElement("span", {
      style: {
        display: 'inline-block',
        width: size,
        height: size,
        ...style
      }
    });
  }
  return /*#__PURE__*/React.createElement("svg", {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: color,
    strokeWidth: stroke,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className: className,
    style: style,
    "aria-hidden": "true"
  }, node.map((tuple, i) => {
    const [tag, attrs] = tuple;
    return React.createElement(tag, {
      key: i,
      ...attrs
    });
  }));
}
function Button({
  variant = 'primary',
  size,
  children,
  onClick,
  type,
  style
}) {
  const cls = ['btn', `btn-${variant}`, size === 'sm' ? 'btn-sm' : ''].filter(Boolean).join(' ');
  return /*#__PURE__*/React.createElement("button", {
    type: type || 'button',
    className: cls,
    onClick: onClick,
    style: style
  }, children);
}
function Badge({
  kind = 'new',
  children
}) {
  return /*#__PURE__*/React.createElement("span", {
    className: `badge badge-${kind}`
  }, kind === 'live' && /*#__PURE__*/React.createElement("span", {
    className: "live-dot"
  }), children);
}
function Eyebrow({
  children,
  style
}) {
  return /*#__PURE__*/React.createElement("div", {
    className: "eyebrow",
    style: style
  }, children);
}

// Card-suit glyph with brand coloring
function Suit({
  s,
  size = 56,
  style
}) {
  const red = s === '♥' || s === '♦';
  return /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: size,
      color: red ? 'var(--red-400)' : 'var(--gold-400)',
      lineHeight: 1,
      ...style
    }
  }, s);
}

// Brand chip emblem as inline SVG (no external file — survives bundling).
let __embId = 0;
function Emblem({
  size = 38,
  style
}) {
  const uid = useRef('em' + ++__embId).current;
  const g = `${uid}-gold`,
    f = `${uid}-felt`;
  return /*#__PURE__*/React.createElement("svg", {
    width: size,
    height: size,
    viewBox: "0 0 200 200",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg",
    style: style,
    "aria-label": "Casinoshka"
  }, /*#__PURE__*/React.createElement("defs", null, /*#__PURE__*/React.createElement("linearGradient", {
    id: g,
    x1: "34",
    y1: "20",
    x2: "170",
    y2: "186",
    gradientUnits: "userSpaceOnUse"
  }, /*#__PURE__*/React.createElement("stop", {
    offset: "0",
    stopColor: "#F8E7A6"
  }), /*#__PURE__*/React.createElement("stop", {
    offset: "0.34",
    stopColor: "#D4AF37"
  }), /*#__PURE__*/React.createElement("stop", {
    offset: "0.62",
    stopColor: "#A8801F"
  }), /*#__PURE__*/React.createElement("stop", {
    offset: "1",
    stopColor: "#E9C969"
  })), /*#__PURE__*/React.createElement("radialGradient", {
    id: f,
    cx: "0.42",
    cy: "0.36",
    r: "0.8"
  }, /*#__PURE__*/React.createElement("stop", {
    offset: "0",
    stopColor: "#13402A"
  }), /*#__PURE__*/React.createElement("stop", {
    offset: "1",
    stopColor: "#0A1A11"
  }))), /*#__PURE__*/React.createElement("circle", {
    cx: "100",
    cy: "100",
    r: "98",
    fill: `url(#${f})`
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "100",
    cy: "100",
    r: "86",
    fill: "none",
    stroke: `url(#${g})`,
    strokeWidth: "17",
    strokeDasharray: "27 40.5",
    strokeDashoffset: "13.5"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "100",
    cy: "100",
    r: "70",
    fill: "none",
    stroke: `url(#${g})`,
    strokeWidth: "2.5"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "100",
    cy: "100",
    r: "66",
    fill: `url(#${f})`
  }), /*#__PURE__*/React.createElement("g", {
    transform: "translate(58,50) scale(0.84)",
    fill: `url(#${g})`
  }, /*#__PURE__*/React.createElement("path", {
    d: "M50 8 C50 8 18 40 18 60 C18 74 28 82 40 82 C45 82 49 80 51 77 C50 88 45 93 38 97 L62 97 C55 93 50 88 49 77 C51 80 55 82 60 82 C72 82 82 74 82 60 C82 40 50 8 50 8 Z"
  })));
}
Object.assign(window, {
  Icon,
  Button,
  Badge,
  Eyebrow,
  Suit,
  Emblem,
  toPascal
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/landing/primitives.jsx", error: String((e && e.message) || e) }); }

})();
