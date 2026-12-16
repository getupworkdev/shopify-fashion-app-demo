import {
  activeFilterCount,
  collectOptions,
  colourSwatches,
  emptyFilters,
  matchesFilters,
  sortVariables,
  toggleValue,
  toProductFilters,
} from '@/lib/catalog';
import { formatMoney, isDiscounted } from '@/lib/money';
import type { ProductSummary } from '@/lib/shopify/types';

function product(handle: string, variants: [string, string, boolean][], swatches: Record<string, string> = {}): ProductSummary {
  const colours = [...new Set(variants.map(([c]) => c))];
  const sizes = [...new Set(variants.map(([, s]) => s))];
  return {
    id: handle,
    handle,
    title: handle,
    availableForSale: variants.some(([, , a]) => a),
    featuredImage: null,
    priceRange: { minVariantPrice: { amount: '100.0', currencyCode: 'USD' } },
    options: [
      { name: 'Color', optionValues: colours.map((name) => ({ name, swatch: swatches[name] ? { color: swatches[name] } : null })) },
      { name: 'Size', optionValues: sizes.map((name) => ({ name, swatch: null })) },
    ],
    variants: {
      nodes: variants.map(([c, s, a]) => ({
        availableForSale: a,
        selectedOptions: [
          { name: 'Color', value: c },
          { name: 'Size', value: s },
        ],
      })),
    },
  };
}

const hoodie = product('hoodie', [
  ['Black', 'M', true],
  ['Black', 'L', false],
  ['Olive', 'L', true],
]);
const tee = product('tee', [['Bone', 'M', false]]);

describe('filters', () => {
  test('no filters match everything', () => {
    expect(matchesFilters(hoodie, emptyFilters)).toBe(true);
    expect(matchesFilters(tee, emptyFilters)).toBe(true);
  });

  test('values within one option are OR', () => {
    const f = { options: { Color: ['Olive', 'Bone'] }, inStockOnly: false };
    expect(matchesFilters(hoodie, f)).toBe(true);
    expect(matchesFilters(tee, f)).toBe(true);
  });

  test('options are AND, and must be met by the same variant', () => {
    // Hoodie has Black and has L, but Black L is a real variant, so it matches...
    expect(matchesFilters(hoodie, { options: { Color: ['Black'], Size: ['L'] }, inStockOnly: false })).toBe(true);
    // ...but not once in-stock is required, because Black L is sold out.
    expect(matchesFilters(hoodie, { options: { Color: ['Black'], Size: ['L'] }, inStockOnly: true })).toBe(false);
    // Olive only comes in L.
    expect(matchesFilters(hoodie, { options: { Color: ['Olive'], Size: ['M'] }, inStockOnly: false })).toBe(false);
  });

  test('in stock only hides products with nothing to buy', () => {
    expect(matchesFilters(tee, { options: {}, inStockOnly: true })).toBe(false);
    expect(matchesFilters(hoodie, { options: {}, inStockOnly: true })).toBe(true);
  });

  test('toggling adds and removes values and drops empty options', () => {
    let f = toggleValue(emptyFilters, 'Size', 'M');
    f = toggleValue(f, 'Size', 'L');
    expect(f.options).toEqual({ Size: ['M', 'L'] });
    expect(activeFilterCount({ ...f, inStockOnly: true })).toBe(3);
    f = toggleValue(toggleValue(f, 'Size', 'M'), 'Size', 'L');
    expect(f.options).toEqual({});
  });

  test('builds Storefront API ProductFilter input', () => {
    expect(toProductFilters({ options: { Size: ['M'], Color: ['Olive'] }, inStockOnly: true })).toEqual([
      { variantOption: { name: 'Size', value: 'M' } },
      { variantOption: { name: 'Color', value: 'Olive' } },
      { available: true },
    ]);
  });

  test('collects filter values across products without duplicates', () => {
    expect(collectOptions([hoodie, tee])).toEqual([
      { name: 'Color', values: [{ value: 'Black', swatch: null }, { value: 'Olive', swatch: null }, { value: 'Bone', swatch: null }] },
      { name: 'Size', values: [{ value: 'M', swatch: null }, { value: 'L', swatch: null }] },
    ]);
  });
});

test('sort keys map to the Storefront API', () => {
  expect(sortVariables('price-desc')).toEqual({ sortKey: 'PRICE', reverse: true });
  expect(sortVariables('newest')).toEqual({ sortKey: 'CREATED', reverse: true });
  expect(sortVariables('featured')).toEqual({ sortKey: 'COLLECTION_DEFAULT', reverse: false });
});

test('colour swatches cap at five with a count of the rest', () => {
  const many = product('many', ['A', 'B', 'C', 'D', 'E', 'F', 'G'].map((c) => [c, 'M', true] as [string, string, boolean]), { A: '#000000' });
  const { swatches, more } = colourSwatches(many);
  expect(swatches).toHaveLength(5);
  expect(swatches[0]).toEqual({ name: 'A', color: '#000000' });
  expect(more).toBe(2);
});

describe('money', () => {
  test('whole amounts drop the cents, others keep two places', () => {
    expect(formatMoney({ amount: '185.0', currencyCode: 'USD' })).toBe('$185');
    expect(formatMoney({ amount: '19.5', currencyCode: 'USD' })).toBe('$19.50');
    expect(formatMoney({ amount: '120.0', currencyCode: 'EUR' }, 'en-IE')).toBe('€120');
  });

  test('a compare-at price only counts when it is higher', () => {
    const p = { amount: '90', currencyCode: 'USD' };
    expect(isDiscounted(p, { amount: '120', currencyCode: 'USD' })).toBe(true);
    expect(isDiscounted(p, { amount: '90', currencyCode: 'USD' })).toBe(false);
    expect(isDiscounted(p, null)).toBe(false);
  });
});

test('no dots when the store has not set swatch colours', () => {
  expect(colourSwatches(hoodie)).toEqual({ swatches: [], more: 0 });
});

test('numeric sizes are listed low to high after letter sizes', () => {
  const shoes = product('shoes', [['Black', '10', true], ['Black', '7', true], ['Black', '8.5', true]]);
  const sizes = collectOptions([hoodie, shoes]).find((o) => o.name === 'Size')!.values.map((v) => v.value);
  expect(sizes).toEqual(['M', 'L', '7', '8.5', '10']);
});
