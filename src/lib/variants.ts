import type { SelectedOption, Variant } from './shopify/types';

export type Selection = Record<string, string>;

type VariantLike = Pick<Variant, 'availableForSale' | 'selectedOptions'>;

function matches(variant: VariantLike, selection: Selection) {
  return Object.entries(selection).every(([name, value]) =>
    variant.selectedOptions.some((o) => o.name === name && o.value === value),
  );
}

/** The variant whose options equal the full selection, if there is one. */
export function findVariant<V extends VariantLike>(variants: V[], selection: Selection): V | undefined {
  return variants.find(
    (v) => v.selectedOptions.length === Object.keys(selection).length && matches(v, selection),
  );
}

/**
 * The selection a product page opens with: the first variant that can be bought,
 * so a customer never lands on a sold-out size; otherwise the first variant.
 */
export function initialSelection(variants: VariantLike[]): Selection {
  const first = variants.find((v) => v.availableForSale) ?? variants[0];
  return toSelection(first?.selectedOptions ?? []);
}

export function toSelection(options: SelectedOption[]): Selection {
  return Object.fromEntries(options.map((o) => [o.name, o.value]));
}

/**
 * Whether choosing `value` for option `name`, keeping the customer's other choices,
 * leads to a variant that can be bought. Drives the struck-through sizes.
 */
export function isValueAvailable(variants: VariantLike[], selection: Selection, name: string, value: string) {
  const next = { ...selection, [name]: value };
  return variants.some((v) => v.availableForSale && matches(v, next));
}

/** Changing one option keeps the others when that combination exists, else picks the nearest one that does. */
export function selectOption(variants: VariantLike[], selection: Selection, name: string, value: string): Selection {
  const next = { ...selection, [name]: value };
  if (variants.some((v) => matches(v, next))) return next;
  const fallback =
    variants.find((v) => v.availableForSale && matches(v, { [name]: value })) ??
    variants.find((v) => matches(v, { [name]: value }));
  return fallback ? toSelection(fallback.selectedOptions) : next;
}

/** "Only 2 left" under the add button, never for plenty of stock or unknown stock. */
export function lowStockMessage(quantityAvailable: number | null, threshold = 5): string | null {
  if (quantityAvailable == null || quantityAvailable <= 0 || quantityAvailable > threshold) return null;
  return quantityAvailable === 1 ? 'Only 1 left' : `Only ${quantityAvailable} left`;
}
