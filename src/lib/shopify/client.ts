/**
 * Shopify Storefront API client.
 *
 * Point it at a real store with two public environment variables:
 *   EXPO_PUBLIC_SHOPIFY_STORE_DOMAIN       your-store.myshopify.com
 *   EXPO_PUBLIC_SHOPIFY_STOREFRONT_TOKEN   public Storefront API access token
 *
 * Without them it uses Shopify's public demo catalogue (mock.shop), so the app runs
 * out of the box. The Storefront token is designed to ship inside apps: it can read
 * the catalogue and manage carts, never orders, customers or admin data.
 */
const API_VERSION = '2025-10';

const domain = process.env.EXPO_PUBLIC_SHOPIFY_STORE_DOMAIN;
const token = process.env.EXPO_PUBLIC_SHOPIFY_STOREFRONT_TOKEN;

export const isDemoStore = !domain || !token;

const endpoint = isDemoStore
  ? 'https://mock.shop/api'
  : `https://${domain}/api/${API_VERSION}/graphql.json`;

export class ShopifyError extends Error {
  constructor(message: string, readonly details?: unknown) {
    super(message);
    this.name = 'ShopifyError';
  }
}

export async function storefront<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json', Accept: 'application/json' };
  if (!isDemoStore) headers['X-Shopify-Storefront-Access-Token'] = token as string;

  const res = await fetch(endpoint, { method: 'POST', headers, body: JSON.stringify({ query, variables }) });
  if (!res.ok) throw new ShopifyError(`Storefront API responded ${res.status}`);

  const body = (await res.json()) as { data?: T; errors?: { message: string }[] };
  if (body.errors?.length) throw new ShopifyError(body.errors.map((e) => e.message).join('; '), body.errors);
  if (!body.data) throw new ShopifyError('Storefront API returned no data');
  return body.data;
}

/** Cart mutations report problems as userErrors rather than GraphQL errors. */
export function assertNoUserErrors(result: { userErrors?: { message: string }[] }) {
  if (result.userErrors?.length) {
    throw new ShopifyError(result.userErrors.map((e) => e.message).join('; '), result.userErrors);
  }
}
