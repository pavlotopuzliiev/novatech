import brandsJson from '@/api/__mocks__/brands.json';
import categoriesJson from '@/api/__mocks__/categories.json';
import ordersJson from '@/api/__mocks__/orders.json';
import productsJson from '@/api/__mocks__/products.json';
import specLabelsJson from '@/api/__mocks__/specLabels.json';
import userJson from '@/api/__mocks__/user.json';

import type {
  BrandFixture,
  CategoryFixture,
  LocalizedText,
  OrderFixture,
  ProductFixture,
  UserFixture,
} from './fixtures.types';

/**
 * The single place fixtures enter the program.
 *
 * They are `import`ed rather than read from disk: `fs` would not survive the Edge runtime or a
 * bundled build, and a static import lets the JSON participate in tree-shaking (see
 * `src/api/mockMode.ts`). MSW handlers in Phase 7.5 must import from *here* too — the whole point
 * of one entry point is that adapter and handler responses cannot drift (§15.2).
 *
 * The casts are the one honest place for them. TypeScript infers a JSON import structurally and
 * per-object, so `badges: ["featured"]` widens to `string[]` and an `attributes` map that differs
 * between products becomes a union of literal shapes whose optional members are `undefined` —
 * neither is comparable to the declared fixture type even though the data is correct. Asserting
 * once at this boundary beats casting at twenty call sites; `npm run check:fixtures` is what
 * actually verifies the shape, at a depth the compiler cannot reach through JSON inference.
 */
export const products = productsJson as unknown as ProductFixture[];
export const categories = categoriesJson as CategoryFixture[];
export const brands = brandsJson as BrandFixture[];
export const orders = ordersJson as OrderFixture[];
export const user = userJson as UserFixture;
export const specLabels = specLabelsJson as Record<string, LocalizedText>;

/** Indexed lookups, built once per module load rather than per request. */
export const productsById = new Map(products.map((product) => [product.id, product]));
export const productsBySlug = new Map(products.map((product) => [product.slug, product]));
export const categoriesById = new Map(categories.map((category) => [category.id, category]));
export const brandsById = new Map(brands.map((brand) => [brand.id, brand]));
export const addressesById = new Map(user.addresses.map((address) => [address.id, address]));
