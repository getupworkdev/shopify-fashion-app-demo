# Architecture

## Principles

1. **Shopify is the source of truth.** The app reads and writes through Shopify's APIs and keeps
   no copy of products, prices, stock or orders. The only things stored on the phone are the cart
   id, the guest wishlist and, once signed in, the customer's tokens in secure storage.
2. **Prices are Shopify's answer.** Every bag change goes through the Cart API and the screen shows
   the cart Shopify returns. Discount codes are validated by Shopify. Checkout is Shopify's own.
3. **Rules are plain functions.** Variant selection, availability and filter matching live in
   `src/lib` with unit tests, so the screens stay thin and a redesign cannot break the logic.

## Data flow

```
Screens (Expo Router)
   │  useQuery / useCart / useWishlist
   ▼
src/lib/shopify/api.ts ──► Storefront API (GraphQL)
   │                         products, collections, search, cart, discount codes
   │
src/lib/customer-account.ts ──► Customer Account API (OAuth 2.0 + PKCE)
                                 profile, addresses, orders, fulfilment tracking
```

## APIs used

| Need | Shopify API |
|---|---|
| Collections, products, variants, swatches, stock | Storefront API: `collection`, `product`, `products` |
| Filters and sorting | Storefront API: `ProductFilter`, `ProductCollectionSortKeys` |
| Search | Storefront API: `search` |
| Bag | Storefront API: `cartCreate`, `cartLinesAdd`, `cartLinesUpdate`, `cartLinesRemove` |
| Discount codes | Storefront API: `cartDiscountCodesUpdate` |
| Checkout | `cart.checkoutUrl`, Shopify's hosted checkout in an in-app browser sheet |
| Sign-in, orders, addresses | Customer Account API |

## What a production build adds

- **Customer accounts**: `expo-auth-session` for the browser hand-off, `expo-crypto` for the PKCE
  challenge, `expo-secure-store` for tokens (iOS Keychain, Android Keystore), refresh a minute
  before expiry. The pure parts of this flow are already in `src/lib/customer-account.ts`.
- **Wishlist sync**: on sign-in the guest list moves to a customer metafield so it follows the
  customer to a new phone.
- **Push notifications**: Expo Notifications over APNs and FCM. A small serverless function
  receives Shopify order webhooks, verifies the HMAC signature, and sends "shipped" and
  "delivered" messages. New-release announcements go out the same way.
- **Size guides per product**: read from a product metafield instead of the sample table.
- **Crash reporting and analytics** from the first test build.
- **Release**: EAS Build and Submit to TestFlight and Google Play internal testing, then the
  stores. In-app account deletion is included because Apple requires it wherever accounts can be
  created.

## Why React Native with Expo

One TypeScript codebase for iOS and Android with native navigation and native-thread animation,
over-the-air updates for small fixes, and a stack that most mobile developers already know, so
the brand is never dependent on one person to maintain it.
