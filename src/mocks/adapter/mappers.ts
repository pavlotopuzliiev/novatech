import { createApiError } from '@/api/apiError';
import type { Locale } from '@/i18n/routing';
import type { Product, ProductImage, ProductSummary } from '@/models';
import { money } from '@/shared/utils';

import { brandsById, categoriesById, specLabels } from './fixtures';
import { localize, localizeValue } from './localize';

import type { ImageFixture, ProductFixture } from './fixtures.types';

/**
 * Fixture → domain projections. This is the layer that makes the mock indistinguishable from a
 * real backend at the call site: it resolves the locale, joins the brand/category/spec-label
 * tables, and converts prices into `Money`.
 */

/** A dangling id in a fixture is a data bug, and a loud one beats rendering "undefined". */
function requireRef<T>(value: T | undefined, kind: string, id: string): T {
  if (value === undefined) {
    throw createApiError({
      status: 500,
      code: 'SERVER_ERROR',
      message: `Fixture integrity: unknown ${kind} "${id}".`,
    });
  }
  return value;
}

function toImage(image: ImageFixture, locale: Locale): ProductImage {
  return {
    id: image.id,
    url: image.url,
    alt: localize(image.alt, locale),
    width: image.width,
    height: image.height,
  };
}

function toSpecLabel(id: string, locale: Locale): string {
  return localize(requireRef(specLabels[id], 'spec label', id), locale);
}

export function toProductSummary(fixture: ProductFixture, locale: Locale): ProductSummary {
  const brand = requireRef(brandsById.get(fixture.brandId), 'brand', fixture.brandId);

  return {
    id: fixture.id,
    slug: fixture.slug,
    title: fixture.title,
    brand: { id: brand.id, name: brand.name },
    price: money(fixture.price),
    ...(fixture.originalPrice !== undefined && { originalPrice: money(fixture.originalPrice) }),
    // The first image is the card image by contract; every fixture has at least one.
    image: toImage(requireRef(fixture.images[0], 'image for product', fixture.id), locale),
    rating: fixture.rating,
    inStock: fixture.inStock,
    ...(fixture.badges && { badges: fixture.badges }),
  };
}

export function toProduct(fixture: ProductFixture, locale: Locale): Product {
  const category = requireRef(
    categoriesById.get(fixture.categoryId),
    'category',
    fixture.categoryId,
  );

  return {
    ...toProductSummary(fixture, locale),
    description: localize(fixture.description, locale),
    images: fixture.images.map((image) => toImage(image, locale)),
    ...(fixture.colors && {
      colors: fixture.colors.map((color) => ({
        id: color.id,
        name: localize(color.name, locale),
        hex: color.hex,
      })),
    }),
    ...(fixture.inBox && { inBox: fixture.inBox.map((entry) => localize(entry, locale)) }),
    attributes: fixture.attributes,
    category: { id: category.id, slug: category.slug, name: localize(category.name, locale) },
    specs: fixture.specs.map((group) => ({
      group: toSpecLabel(group.groupId, locale),
      entries: group.entries.map((entry) => ({
        label: toSpecLabel(entry.labelId, locale),
        value: localizeValue(entry.value, locale),
      })),
    })),
  };
}
