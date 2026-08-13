import type { Currency, Money } from '@/models';

/**
 * Integer money arithmetic — CLAUDE.md rule 8.
 *
 * Every helper takes and returns minor units. There is no `toFloat` here on purpose: the only
 * place a division by 100 is legal is the `Intl.NumberFormat` call at the display edge, and
 * putting the inverse in this module would make it easy to do the wrong thing quietly.
 */

const DEFAULT_CURRENCY: Currency = 'EUR';

export function money(amount: number, currency: Currency = DEFAULT_CURRENCY): Money {
  if (!Number.isInteger(amount)) {
    // A fractional cent means someone did float math upstream; failing loudly beats rounding it away.
    throw new TypeError(`Money.amount must be an integer minor unit, received ${amount}`);
  }
  return { amount, currency };
}

/** Guards against silently summing mixed currencies — impossible in V1, cheap insurance for V2. */
function assertSameCurrency(a: Money, b: Money): void {
  if (a.currency !== b.currency) {
    throw new TypeError(`Cannot combine ${a.currency} with ${b.currency}`);
  }
}

export function addMoney(a: Money, b: Money): Money {
  assertSameCurrency(a, b);
  return money(a.amount + b.amount, a.currency);
}

export function subtractMoney(a: Money, b: Money): Money {
  assertSameCurrency(a, b);
  return money(a.amount - b.amount, a.currency);
}

/** Quantity must be an integer, so the product is exact and no rounding is involved. */
export function multiplyMoney(value: Money, quantity: number): Money {
  if (!Number.isInteger(quantity)) {
    throw new TypeError(`Quantity must be an integer, received ${quantity}`);
  }
  return money(value.amount * quantity, value.currency);
}

export function sumMoney(values: Money[], currency: Currency = DEFAULT_CURRENCY): Money {
  return values.reduce((total, value) => addMoney(total, value), money(0, currency));
}

/**
 * Percentage of an amount, rounded half-up to the nearest cent.
 *
 * `Math.round` is asymmetric for negatives (−0.5 rounds to −0), which would matter if this were
 * ever used on a discount; it is not, and the caller list is short enough to keep it that way.
 */
export function percentOf(value: Money, numerator: number, denominator: number): Money {
  return money(Math.round((value.amount * numerator) / denominator), value.currency);
}

export const isZeroMoney = (value: Money): boolean => value.amount === 0;
