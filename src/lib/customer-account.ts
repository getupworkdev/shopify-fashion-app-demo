/**
 * Shopify Customer Account API sign-in for a public (mobile) client: OAuth 2.0
 * authorization code flow with PKCE. Shopify hosts the sign-in page, so the app
 * never handles a customer's password.
 *
 * Needs, from the store's Headless or Hydrogen channel settings:
 *   EXPO_PUBLIC_SHOPIFY_SHOP_ID                    numeric shop id
 *   EXPO_PUBLIC_SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID public client id
 * and the app's redirect URI registered as an allowed callback.
 *
 * The pure helpers below are tested; wiring them to expo-auth-session and
 * expo-secure-store is the screen's job.
 */

export type CustomerAccountConfig = { shopId: string; clientId: string };

export function customerAccountConfig(env: Record<string, string | undefined> = process.env): CustomerAccountConfig | null {
  const shopId = env.EXPO_PUBLIC_SHOPIFY_SHOP_ID;
  const clientId = env.EXPO_PUBLIC_SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID;
  return shopId && clientId ? { shopId, clientId } : null;
}

export const SCOPES = 'openid email customer-account-api:full';

export function endpoints(shopId: string) {
  const base = `https://shopify.com/authentication/${shopId}`;
  return {
    authorize: `${base}/oauth/authorize`,
    token: `${base}/oauth/token`,
    logout: `${base}/logout`,
    graphql: `https://shopify.com/${shopId}/account/customer/api/2025-10/graphql`,
  };
}

const UNRESERVED = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';

/** RFC 7636 code verifier: 43–128 unreserved characters from a secure random source. */
export function createCodeVerifier(randomBytes: Uint8Array) {
  if (randomBytes.length < 43 || randomBytes.length > 128) throw new Error('Verifier needs 43 to 128 random bytes');
  return Array.from(randomBytes, (b) => UNRESERVED[b % UNRESERVED.length]).join('');
}

/** Base64url without padding, as PKCE and JWTs use it. */
export function base64Url(bytes: Uint8Array) {
  let binary = '';
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** S256 code challenge from a verifier, given a SHA-256 implementation (expo-crypto in the app). */
export async function codeChallenge(verifier: string, sha256: (data: Uint8Array) => Promise<Uint8Array>) {
  return base64Url(await sha256(new TextEncoder().encode(verifier)));
}

export function authorizeUrl(opts: { shopId: string; clientId: string; redirectUri: string; state: string; nonce: string; challenge: string }) {
  const params = new URLSearchParams({
    scope: SCOPES,
    client_id: opts.clientId,
    response_type: 'code',
    redirect_uri: opts.redirectUri,
    state: opts.state,
    nonce: opts.nonce,
    code_challenge: opts.challenge,
    code_challenge_method: 'S256',
  });
  return `${endpoints(opts.shopId).authorize}?${params.toString()}`;
}

/**
 * Checks the redirect that comes back from Shopify. A state mismatch means the
 * response did not come from the sign-in this app started, so it is refused.
 */
export function parseCallback(url: string, expectedState: string): { code: string } | { error: string } {
  const query = url.includes('?') ? url.slice(url.indexOf('?') + 1) : '';
  const params = new URLSearchParams(query);
  if (params.get('error')) return { error: params.get('error_description') ?? params.get('error')! };
  if (params.get('state') !== expectedState) return { error: 'State mismatch' };
  const code = params.get('code');
  return code ? { code } : { error: 'No authorization code' };
}

export function tokenRequestBody(opts: { clientId: string; redirectUri: string; code: string; verifier: string }) {
  return new URLSearchParams({
    grant_type: 'authorization_code',
    client_id: opts.clientId,
    redirect_uri: opts.redirectUri,
    code: opts.code,
    code_verifier: opts.verifier,
  }).toString();
}

/** Refresh a minute early so a request never goes out with a token that expires mid-flight. */
export function needsRefresh(expiresAt: number, now = Date.now(), skewMs = 60_000) {
  return now >= expiresAt - skewMs;
}

export const ORDERS_QUERY = `
  query Orders {
    customer {
      firstName
      orders(first: 20, sortKey: PROCESSED_AT, reverse: true) {
        nodes {
          id name processedAt
          totalPrice { amount currencyCode }
          fulfillments(first: 5) {
            nodes { status estimatedDeliveryAt trackingInformation { company number url } }
          }
        }
      }
    }
  }
`;
