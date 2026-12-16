# Shopify fashion app (React Native + Expo)

A native iOS and Android shopping app for a fashion brand, built on Shopify. Shopify stays the
single source of truth: products, stock, the bag, discount codes and checkout all come from the
store, so nothing is duplicated in a second database and the app can never sell something
Shopify would not.

**Try it:** https://getupworkdev.github.io/shopify-fashion-app-demo/ (open on a phone, or narrow
your browser window). It runs on Shopify's public demo catalogue, so prices are in CAD and the
checkout is Shopify's demo checkout.

![Walkthrough: opening sequence, parallax hero, filtering a collection, choosing colour and size, the product flying into the bag](docs/media/walkthrough.gif)

| Home | Collection | Filters | Product | Bag |
|---|---|---|---|---|
| ![](docs/media/home.png) | ![](docs/media/collection.png) | ![](docs/media/filter.png) | ![](docs/media/product.png) | ![](docs/media/bag.png) |

| Drop countdown | Lookbook | Order tracking |
|---|---|---|
| ![](docs/media/countdown.png) | ![](docs/media/lookbook.png) | ![](docs/media/order.png) |

The styling is a neutral placeholder. A brand's own Figma screens replace the theme and component
styles; the data flow underneath stays the same.

## What works

- **Home**: hero collection, horizontally scrolling new arrivals, collection tiles.
- **Collections**: product grid with filters (any product option such as size or colour, plus
  "in stock only") and sorting (featured, newest, price). Filters are sent to the Storefront API
  and the same rule is applied on the device, so the list is right even where a store's search
  filters are not set up for an option.
- **Product**: image gallery, colour swatches from Shopify's swatch data, sizes that are sold out
  for the chosen colour shown struck through, "only 3 left" from live stock, size guide sheet,
  wishlist heart, add to bag. Changing colour keeps the size when that combination exists and
  otherwise moves to one that can be bought.
- **Bag**: Shopify Cart API. Quantities, remove, discount codes checked by Shopify, subtotal from
  Shopify, then Shopify's own checkout in an in-app browser sheet. The cart id is the only thing
  stored on the phone, so the bag survives restarts.
- **Search**: Storefront API search with a short debounce.
- **Wishlist**: saved on the device for guests, with live prices and stock.
- **Lookbook**: a full-screen editorial in chapters. Each photo moves at a quarter of the page
  speed so chapters slide over one another, the text fades through, story-style progress bars
  fill as you go, and every chapter ends in "Shop the look".
- **Limited-release countdown**: days, hours, minutes and seconds to the next drop, each digit
  rolling as it changes, with a "Notify me" switch that is remembered. The time here is a
  stand-in; in production it is a date on a Shopify collection and the switch registers the
  device for a push.
- **Order tracking**: the timeline draws itself down to the current step, the steps arrive one
  after another and the current one pulses. It shows a sample order (open it from Account);
  real orders come from the Customer Account API.
- **Account**: the Customer Account API sign-in (OAuth 2.0 with PKCE) is implemented and tested in
  `src/lib/customer-account.ts`. It needs a real store with new customer accounts, so the demo
  shows what it covers instead.
- **Motion** (all on the UI thread with Reanimated, and all honouring the phone's "reduce
  motion" setting):
  - an opening sequence where the wordmark sets itself letter by letter and the curtain lifts;
  - a hero photo that settles in with a slow zoom, then drifts slower than the page (parallax)
    and stretches when you pull down;
  - "fly to bag": a copy of the product photo arcs from the button into the bag icon, and the
    count pops when it lands;
  - a product gallery that parallaxes under the details as you scroll;
  - staggered product entrances, press feedback on every tappable element, a heart "pop",
    shimmering placeholders while Shopify responds, spring-in bottom sheets.

## Run it

```bash
npm install
npm start          # then press i (iOS simulator), a (Android emulator) or w (web)
npm test           # 38 unit tests for variants, filters, money, the countdown and the sign-in flow
npm run typecheck
```

### Point it at a real store

Create a `.env` file (see `.env.example`):

```bash
EXPO_PUBLIC_SHOPIFY_STORE_DOMAIN=your-store.myshopify.com
EXPO_PUBLIC_SHOPIFY_STOREFRONT_TOKEN=public-storefront-access-token
# optional, for customer accounts
EXPO_PUBLIC_SHOPIFY_SHOP_ID=12345678
EXPO_PUBLIC_SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID=shp_...
```

The Storefront token is Shopify's public token for apps: it can read the catalogue and manage
carts, never orders, customers or admin data. No admin key ever goes into the app.

## How it is built

- **Expo SDK 58, React Native 0.88, TypeScript strict**, Expo Router for screens.
- **`src/lib/shopify/`**: a small typed GraphQL client, the queries, and one function per
  operation (`getCollection`, `getProduct`, `addLine`, `setDiscountCodes`…).
- **`src/lib/variants.ts`, `src/lib/catalog.ts`**: the rules (which variant is selected, which
  sizes are available, how filters match) as plain functions with unit tests.
- **`src/state/cart.tsx`**: the bag. Changes are queued so two fast taps cannot race, and the
  screen always shows the cart Shopify returns.
- **`src/components/motion.tsx`**: the animation pieces, built on Reanimated so they run on the
  UI thread.

More detail, including what a production build adds (push notifications, customer accounts,
crash reporting, store submission), is in [docs/architecture.md](docs/architecture.md).

## Licence

MIT, see [LICENSE](LICENSE).
