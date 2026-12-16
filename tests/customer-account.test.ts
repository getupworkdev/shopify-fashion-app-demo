import { createHash } from 'node:crypto';

import {
  authorizeUrl,
  codeChallenge,
  createCodeVerifier,
  customerAccountConfig,
  endpoints,
  needsRefresh,
  parseCallback,
  tokenRequestBody,
} from '@/lib/customer-account';

const sha256 = async (data: Uint8Array) => new Uint8Array(createHash('sha256').update(data).digest());

describe('PKCE', () => {
  test('verifier uses only unreserved characters and keeps the length', () => {
    const verifier = createCodeVerifier(new Uint8Array(64).map((_, i) => i * 7));
    expect(verifier).toHaveLength(64);
    expect(verifier).toMatch(/^[A-Za-z0-9\-._~]+$/);
  });

  test('rejects too few random bytes', () => {
    expect(() => createCodeVerifier(new Uint8Array(10))).toThrow();
  });

  test('S256 challenge matches the RFC 7636 example', async () => {
    // Appendix B of RFC 7636
    await expect(codeChallenge('dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk', sha256)).resolves.toBe(
      'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM',
    );
  });
});

test('authorize URL carries the PKCE challenge, state and nonce', () => {
  const url = new URL(
    authorizeUrl({ shopId: '123', clientId: 'abc', redirectUri: 'shop.app://callback', state: 's1', nonce: 'n1', challenge: 'c1' }),
  );
  expect(url.origin + url.pathname).toBe('https://shopify.com/authentication/123/oauth/authorize');
  expect(Object.fromEntries(url.searchParams)).toMatchObject({
    client_id: 'abc',
    response_type: 'code',
    redirect_uri: 'shop.app://callback',
    state: 's1',
    nonce: 'n1',
    code_challenge: 'c1',
    code_challenge_method: 'S256',
  });
});

describe('callback', () => {
  test('accepts the code when state matches', () => {
    expect(parseCallback('shop.app://callback?code=xyz&state=s1', 's1')).toEqual({ code: 'xyz' });
  });

  test('refuses a response for a sign-in this app did not start', () => {
    expect(parseCallback('shop.app://callback?code=xyz&state=other', 's1')).toEqual({ error: 'State mismatch' });
  });

  test('reports an error from Shopify', () => {
    expect(parseCallback('shop.app://callback?error=access_denied&error_description=Cancelled', 's1')).toEqual({ error: 'Cancelled' });
  });
});

test('token request sends the verifier, never a secret', () => {
  const body = new URLSearchParams(tokenRequestBody({ clientId: 'abc', redirectUri: 'r', code: 'xyz', verifier: 'v' }));
  expect(body.get('grant_type')).toBe('authorization_code');
  expect(body.get('code_verifier')).toBe('v');
  expect(body.has('client_secret')).toBe(false);
});

test('tokens refresh a minute before they expire', () => {
  const now = 1_000_000;
  expect(needsRefresh(now + 120_000, now)).toBe(false);
  expect(needsRefresh(now + 30_000, now)).toBe(true);
});

test('config is only present when both values are set', () => {
  expect(customerAccountConfig({})).toBeNull();
  expect(customerAccountConfig({ EXPO_PUBLIC_SHOPIFY_SHOP_ID: '1' })).toBeNull();
  expect(customerAccountConfig({ EXPO_PUBLIC_SHOPIFY_SHOP_ID: '1', EXPO_PUBLIC_SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID: 'c' })).toEqual({ shopId: '1', clientId: 'c' });
  expect(endpoints('1').graphql).toContain('/account/customer/api/');
});
