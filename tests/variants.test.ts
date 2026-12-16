import { findVariant, initialSelection, isValueAvailable, lowStockMessage, selectOption } from '@/lib/variants';

const v = (color: string, size: string, availableForSale = true) => ({
  availableForSale,
  selectedOptions: [
    { name: 'Color', value: color },
    { name: 'Size', value: size },
  ],
});

const variants = [
  v('Black', 'S', false),
  v('Black', 'M'),
  v('Black', 'L'),
  v('Bone', 'S'),
  v('Bone', 'M', false),
  // Bone has no L at all
];

describe('variant selection', () => {
  test('opens on the first variant that can be bought, never a sold-out one', () => {
    expect(initialSelection(variants)).toEqual({ Color: 'Black', Size: 'M' });
  });

  test('falls back to the first variant when everything is sold out', () => {
    expect(initialSelection([v('Black', 'S', false)])).toEqual({ Color: 'Black', Size: 'S' });
  });

  test('finds the exact variant for a full selection', () => {
    expect(findVariant(variants, { Color: 'Bone', Size: 'S' })).toBe(variants[3]);
    expect(findVariant(variants, { Color: 'Bone', Size: 'L' })).toBeUndefined();
  });

  test('marks a size sold out for the chosen colour only', () => {
    const sel = { Color: 'Bone', Size: 'S' };
    expect(isValueAvailable(variants, sel, 'Size', 'M')).toBe(false);
    expect(isValueAvailable(variants, { Color: 'Black', Size: 'L' }, 'Size', 'M')).toBe(true);
    expect(isValueAvailable(variants, sel, 'Size', 'L')).toBe(false);
  });

  test('switching colour keeps the size when that combination exists', () => {
    expect(selectOption(variants, { Color: 'Black', Size: 'S' }, 'Color', 'Bone')).toEqual({ Color: 'Bone', Size: 'S' });
  });

  test('switching to a colour without the current size moves to a size that can be bought', () => {
    expect(selectOption(variants, { Color: 'Black', Size: 'L' }, 'Color', 'Bone')).toEqual({ Color: 'Bone', Size: 'S' });
  });
});

describe('low stock message', () => {
  test.each([
    [null, null],
    [0, null],
    [1, 'Only 1 left'],
    [3, 'Only 3 left'],
    [5, 'Only 5 left'],
    [6, null],
  ])('%p in stock → %p', (qty, expected) => {
    expect(lowStockMessage(qty)).toBe(expected);
  });
});
