import type { ProductSummary, SortKey } from './shopify/types';

export type FilterState = {
  /** Option name → chosen values, e.g. { Size: ['Medium'], Color: ['Olive', 'Ocean'] } */
  options: Record<string, string[]>;
  inStockOnly: boolean;
};

export const emptyFilters: FilterState = { options: {}, inStockOnly: false };

export function activeFilterCount(f: FilterState) {
  return Object.values(f.options).reduce((n, values) => n + values.length, 0) + (f.inStockOnly ? 1 : 0);
}

export function toggleValue(f: FilterState, name: string, value: string): FilterState {
  const current = f.options[name] ?? [];
  const values = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
  const options = { ...f.options, [name]: values };
  if (values.length === 0) delete options[name];
  return { ...f, options };
}

/** Storefront API `ProductFilter` input for the same filters, so the server does the work on a real store. */
export function toProductFilters(f: FilterState) {
  const filters: Record<string, unknown>[] = [];
  for (const [name, values] of Object.entries(f.options)) {
    for (const value of values) filters.push({ variantOption: { name, value } });
  }
  if (f.inStockOnly) filters.push({ available: true });
  return filters;
}

/**
 * The same rule applied on the device: a product matches when one of its variants has a
 * chosen value for every filtered option (values within one option are OR, options are AND)
 * and, with "in stock only", that variant can be bought. It keeps the list right even where
 * a store's search filters are not configured for an option.
 */
export function matchesFilters(product: ProductSummary, f: FilterState) {
  const entries = Object.entries(f.options).filter(([, values]) => values.length > 0);
  if (entries.length === 0 && !f.inStockOnly) return true;
  return product.variants.nodes.some(
    (v) =>
      (!f.inStockOnly || v.availableForSale) &&
      entries.every(([name, values]) => v.selectedOptions.some((o) => o.name === name && values.includes(o.value))),
  );
}

export function sortVariables(sort: SortKey): { sortKey: string; reverse: boolean } {
  switch (sort) {
    case 'newest':
      return { sortKey: 'CREATED', reverse: true };
    case 'price-asc':
      return { sortKey: 'PRICE', reverse: false };
    case 'price-desc':
      return { sortKey: 'PRICE', reverse: true };
    default:
      return { sortKey: 'COLLECTION_DEFAULT', reverse: false };
  }
}

export const sortLabels: Record<SortKey, string> = {
  featured: 'Featured',
  newest: 'Newest',
  'price-asc': 'Price, low to high',
  'price-desc': 'Price, high to low',
};

/** Every value of every option across a list of products, in first-seen order, for the filter sheet. */
export function collectOptions(products: ProductSummary[]) {
  const map = new Map<string, { value: string; swatch: string | null }[]>();
  for (const p of products) {
    for (const option of p.options) {
      if (option.name === 'Title') continue; // Shopify's placeholder option for single-variant products
      const list = map.get(option.name) ?? [];
      for (const v of option.optionValues) {
        if (!list.some((x) => x.value === v.name)) list.push({ value: v.name, swatch: v.swatch?.color ?? null });
      }
      map.set(option.name, list);
    }
  }
  // Letter sizes keep the store's order; numeric sizes (shoes) go low to high after them.
  const numeric = (v: string) => /^\d+(\.\d+)?$/.test(v);
  return [...map.entries()].map(([name, values]) => ({
    name,
    values: [
      ...values.filter((v) => !numeric(v.value)),
      ...values.filter((v) => numeric(v.value)).sort((a, b) => Number(a.value) - Number(b.value)),
    ],
  }));
}

/** Colour values a card shows as dots. */
export function colourSwatches(product: ProductSummary, max = 5) {
  const colour = product.options.find((o) => /colou?r/i.test(o.name));
  if (!colour) return { swatches: [] as { name: string; color: string | null }[], more: 0 };
  const all = colour.optionValues.map((v) => ({ name: v.name, color: v.swatch?.color ?? null }));
  // Without swatch colours set in Shopify, grey dots say nothing: show none.
  if (!all.some((s) => s.color)) return { swatches: [], more: 0 };
  return { swatches: all.slice(0, max), more: Math.max(0, all.length - max) };
}
