import { matchesFilters, sortVariables, toProductFilters, type FilterState } from '../catalog';
import { assertNoUserErrors, storefront } from './client';
import {
  CART_CREATE,
  CART_DISCOUNT_CODES_UPDATE,
  CART_LINES_ADD,
  CART_LINES_REMOVE,
  CART_LINES_UPDATE,
  CART_QUERY,
  COLLECTION_QUERY,
  HOME_QUERY,
  PRODUCT_QUERY,
  PRODUCTS_BY_HANDLE_QUERY,
  SEARCH_QUERY,
} from './queries';
import type { Cart, CollectionSummary, Product, ProductSummary, SortKey } from './types';

export async function getHome() {
  const data = await storefront<{
    collections: { nodes: CollectionSummary[] };
    newArrivals: { nodes: ProductSummary[] };
  }>(HOME_QUERY);
  return { collections: data.collections.nodes, newArrivals: data.newArrivals.nodes };
}

export async function getCollection(handle: string, filters: FilterState, sort: SortKey) {
  const data = await storefront<{
    collection: (CollectionSummary & { description: string; products: { nodes: ProductSummary[] } }) | null;
  }>(COLLECTION_QUERY, { handle, filters: toProductFilters(filters), ...sortVariables(sort) });
  if (!data.collection) return null;
  const { products, ...collection } = data.collection;
  return { collection, products: products.nodes.filter((p) => matchesFilters(p, filters)) };
}

export async function getProduct(handle: string) {
  const data = await storefront<{ product: Product | null }>(PRODUCT_QUERY, { handle });
  return data.product;
}

export async function searchProducts(query: string) {
  if (!query.trim()) return [];
  const data = await storefront<{ search: { nodes: ProductSummary[] } }>(SEARCH_QUERY, { query });
  return data.search.nodes.filter((n) => n && 'handle' in n);
}

export async function getProductsByHandle(handles: string[]) {
  if (handles.length === 0) return [];
  const query = handles.map((h) => `handle:${JSON.stringify(h)}`).join(' OR ');
  const data = await storefront<{ products: { nodes: ProductSummary[] } }>(PRODUCTS_BY_HANDLE_QUERY, { query });
  const byHandle = new Map(data.products.nodes.map((p) => [p.handle, p]));
  return handles.map((h) => byHandle.get(h)).filter((p): p is ProductSummary => !!p);
}

type CartPayload = { cart: Cart | null; userErrors: { message: string }[] };

function cartFrom(result: CartPayload) {
  assertNoUserErrors(result);
  if (!result.cart) throw new Error('Shopify returned no cart');
  return result.cart;
}

export async function getCart(id: string) {
  const data = await storefront<{ cart: Cart | null }>(CART_QUERY, { id });
  return data.cart; // null when Shopify has expired the cart or it was checked out
}

export async function createCart(variantId: string, quantity: number) {
  const data = await storefront<{ cartCreate: CartPayload }>(CART_CREATE, {
    lines: [{ merchandiseId: variantId, quantity }],
  });
  return cartFrom(data.cartCreate);
}

export async function addLine(cartId: string, variantId: string, quantity: number) {
  const data = await storefront<{ cartLinesAdd: CartPayload }>(CART_LINES_ADD, {
    cartId,
    lines: [{ merchandiseId: variantId, quantity }],
  });
  return cartFrom(data.cartLinesAdd);
}

export async function updateLine(cartId: string, lineId: string, quantity: number) {
  const data = await storefront<{ cartLinesUpdate: CartPayload }>(CART_LINES_UPDATE, {
    cartId,
    lines: [{ id: lineId, quantity }],
  });
  return cartFrom(data.cartLinesUpdate);
}

export async function removeLine(cartId: string, lineId: string) {
  const data = await storefront<{ cartLinesRemove: CartPayload }>(CART_LINES_REMOVE, { cartId, lineIds: [lineId] });
  return cartFrom(data.cartLinesRemove);
}

export async function setDiscountCodes(cartId: string, codes: string[]) {
  const data = await storefront<{ cartDiscountCodesUpdate: CartPayload }>(CART_DISCOUNT_CODES_UPDATE, {
    cartId,
    discountCodes: codes,
  });
  return cartFrom(data.cartDiscountCodesUpdate);
}
