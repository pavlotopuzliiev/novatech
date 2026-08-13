#!/usr/bin/env node
/**
 * Fixture integrity check.
 *
 * `src/mocks/adapter/fixtures.ts` asserts the JSON into typed arrays, because TypeScript infers a
 * JSON import structurally and cannot be told the declared shape. That assertion is a promise the
 * compiler does not keep — a typo in a `brandId`, a missing `uk` translation or a fractional price
 * all typecheck cleanly and then surface as a broken page. This is what keeps the promise.
 *
 * Checks, in the order a reviewer would ask about them:
 *   1. Referential integrity — every brand, category, spec label, product and address id resolves.
 *   2. Locale parity — every localized value has non-empty `en` *and* `uk` (CLAUDE.md rule 3).
 *   3. Money — integer minor units only, and `originalPrice` above `price` (CLAUDE.md rule 8).
 *   4. Uniqueness — ids and slugs.
 *   5. Assets — every referenced image exists under `public/`.
 *
 * Deliberately dependency-free, matching scripts/check-i18n.mjs.
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const FIXTURES = join(ROOT, 'src', 'api', '__mocks__');
const PUBLIC_DIR = join(ROOT, 'public');

const LOCALES = ['en', 'uk'];
const BADGES = new Set(['new', 'sale', 'featured']);
const ORDER_STATUSES = new Set(['pending', 'paid', 'shipped', 'delivered', 'cancelled']);

const problems = [];
const fail = (message) => problems.push(message);

const read = (name) => JSON.parse(readFileSync(join(FIXTURES, `${name}.json`), 'utf8'));

const products = read('products');
const categories = read('categories');
const brands = read('brands');
const orders = read('orders');
const specLabels = read('specLabels');
const user = read('user');

const categoryIds = new Set(categories.map((c) => c.id));
const brandIds = new Set(brands.map((b) => b.id));
const productIds = new Set(products.map((p) => p.id));
const labelIds = new Set(Object.keys(specLabels));
const addressIds = new Set(user.addresses.map((a) => a.id));

/** A localized value must carry every locale, non-empty — this is rule 3 applied to data. */
function checkLocalized(value, where) {
  if (typeof value !== 'object' || value === null) {
    fail(`${where}: expected a localized object, got ${JSON.stringify(value)}`);
    return;
  }
  for (const locale of LOCALES) {
    if (typeof value[locale] !== 'string' || value[locale].trim() === '') {
      fail(`${where}: missing or empty "${locale}"`);
    }
  }
  for (const key of Object.keys(value)) {
    if (!LOCALES.includes(key)) fail(`${where}: unexpected locale "${key}"`);
  }
}

/** Spec values may be a bare string (locale-neutral units) or a fully localized object. */
function checkLocalizedValue(value, where) {
  if (typeof value === 'string') {
    if (value.trim() === '') fail(`${where}: empty value`);
    return;
  }
  checkLocalized(value, where);
}

function checkMinorUnits(amount, where) {
  if (!Number.isInteger(amount)) {
    fail(`${where}: ${amount} is not an integer minor unit (CLAUDE.md rule 8)`);
  }
  if (amount < 0) fail(`${where}: ${amount} is negative`);
}

function checkAsset(url, where) {
  if (!url.startsWith('/')) {
    fail(`${where}: "${url}" must be a root-relative path`);
    return;
  }
  if (!existsSync(join(PUBLIC_DIR, url))) fail(`${where}: no file at public${url}`);
}

// ── Reference tables ─────────────────────────────────────────────────────────
for (const [id, label] of Object.entries(specLabels)) {
  checkLocalized(label, `specLabels.${id}`);
}
for (const category of categories) {
  checkLocalized(category.name, `category "${category.id}".name`);
}

const seenSlugs = new Set();
const seenProductIds = new Set();

// ── Products ─────────────────────────────────────────────────────────────────
for (const product of products) {
  const where = `product "${product.id}"`;

  if (seenProductIds.has(product.id)) fail(`${where}: duplicate id`);
  seenProductIds.add(product.id);

  if (seenSlugs.has(product.slug)) fail(`${where}: duplicate slug "${product.slug}"`);
  seenSlugs.add(product.slug);

  if (!brandIds.has(product.brandId)) fail(`${where}: unknown brandId "${product.brandId}"`);
  if (!categoryIds.has(product.categoryId)) {
    fail(`${where}: unknown categoryId "${product.categoryId}"`);
  }

  checkMinorUnits(product.price, `${where}.price`);
  if (product.originalPrice !== undefined) {
    checkMinorUnits(product.originalPrice, `${where}.originalPrice`);
    if (product.originalPrice <= product.price) {
      fail(`${where}: originalPrice must exceed price, or the strikethrough is a lie`);
    }
  }

  if (product.rating.average < 0 || product.rating.average > 5) {
    fail(`${where}: rating.average ${product.rating.average} is outside 0–5`);
  }
  if (!Number.isInteger(product.rating.count)) fail(`${where}: rating.count must be an integer`);

  for (const badge of product.badges ?? []) {
    if (!BADGES.has(badge)) fail(`${where}: unknown badge "${badge}"`);
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(product.releasedAt)) {
    fail(`${where}: releasedAt "${product.releasedAt}" is not YYYY-MM-DD`);
  }
  if (!Number.isInteger(product.featuredRank)) fail(`${where}: featuredRank must be an integer`);

  checkLocalized(product.description, `${where}.description`);

  for (const color of product.colors ?? []) {
    checkLocalized(color.name, `${where}.colors[${color.id}].name`);
    if (!/^#[0-9A-Fa-f]{6}$/.test(color.hex)) {
      fail(`${where}.colors[${color.id}]: "${color.hex}" is not a 6-digit hex`);
    }
  }

  for (const [index, entry] of (product.inBox ?? []).entries()) {
    checkLocalized(entry, `${where}.inBox[${index}]`);
  }

  if (!Array.isArray(product.images) || product.images.length === 0) {
    // The first image is the card image by contract — a product without one cannot be listed.
    fail(`${where}: needs at least one image`);
  }
  for (const image of product.images ?? []) {
    checkLocalized(image.alt, `${where}.images[${image.id}].alt`);
    checkAsset(image.url, `${where}.images[${image.id}]`);
  }

  for (const group of product.specs ?? []) {
    if (!labelIds.has(group.groupId)) fail(`${where}: unknown spec groupId "${group.groupId}"`);
    for (const entry of group.entries) {
      if (!labelIds.has(entry.labelId)) fail(`${where}: unknown spec labelId "${entry.labelId}"`);
      checkLocalizedValue(entry.value, `${where}.specs.${group.groupId}.${entry.labelId}`);
    }
  }
}

const rankCount = new Set(products.map((p) => p.featuredRank)).size;
if (rankCount !== products.length) {
  fail('products: featuredRank values are not unique, so the default sort is non-deterministic');
}

// ── Orders ───────────────────────────────────────────────────────────────────
const seenOrderIds = new Set();

for (const order of orders) {
  const where = `order "${order.id}"`;

  if (seenOrderIds.has(order.id)) fail(`${where}: duplicate id`);
  seenOrderIds.add(order.id);

  if (!ORDER_STATUSES.has(order.status)) fail(`${where}: unknown status "${order.status}"`);
  if (Number.isNaN(Date.parse(order.placedAt))) {
    fail(`${where}: placedAt "${order.placedAt}" is not a valid ISO timestamp`);
  }
  if (!addressIds.has(order.shippingAddressId)) {
    fail(`${where}: unknown shippingAddressId "${order.shippingAddressId}"`);
  }
  if (!Array.isArray(order.lines) || order.lines.length === 0) fail(`${where}: has no lines`);

  for (const line of order.lines ?? []) {
    if (!productIds.has(line.productId)) fail(`${where}: unknown productId "${line.productId}"`);
    if (!Number.isInteger(line.quantity) || line.quantity < 1) {
      fail(`${where}: quantity for "${line.productId}" must be a positive integer`);
    }
    checkMinorUnits(line.unitPrice, `${where}.lines["${line.productId}"].unitPrice`);
  }
}

// ── User ─────────────────────────────────────────────────────────────────────
if (!user.addresses.some((address) => address.isDefault)) {
  // V1 edits the default address only; without one the profile screen has nothing to render.
  fail('user: no address is marked isDefault');
}
if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(user.email)) fail(`user: "${user.email}" is not an email`);

// ── Report ───────────────────────────────────────────────────────────────────
if (problems.length > 0) {
  console.error('fixtures: integrity check failed\n');
  for (const problem of problems) console.error(`  ✗ ${problem}`);
  console.error(
    `\n${problems.length} problem(s). These are not caught by \`tsc\`: fixtures are asserted ` +
      'into their types in src/mocks/adapter/fixtures.ts.',
  );
  process.exit(1);
}

console.log(
  `fixtures: ${products.length} products, ${categories.length} categories, ${brands.length} brands, ` +
    `${orders.length} orders, ${Object.keys(specLabels).length} spec labels — all valid ✓`,
);
