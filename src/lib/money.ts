import type { Money } from './shopify/types';

/** Prices come from Shopify as decimal strings in the customer's market currency. */
export function formatMoney(money: Money, locale = 'en-US') {
  const amount = Number(money.amount);
  const whole = Number.isInteger(amount);
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: money.currencyCode,
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function isDiscounted(price: Money, compareAt: Money | null) {
  return !!compareAt && Number(compareAt.amount) > Number(price.amount);
}
