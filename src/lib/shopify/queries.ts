const IMAGE = `url altText width height`;
const MONEY = `amount currencyCode`;

export const PRODUCT_SUMMARY = `
  fragment ProductSummary on Product {
    id handle title availableForSale
    featuredImage { ${IMAGE} }
    priceRange { minVariantPrice { ${MONEY} } }
    options { name optionValues { name swatch { color } } }
    variants(first: 100) { nodes { availableForSale selectedOptions { name value } } }
  }
`;

export const HOME_QUERY = `
  ${PRODUCT_SUMMARY}
  query Home {
    collections(first: 6) { nodes { id handle title image { ${IMAGE} } } }
    newArrivals: products(first: 8, sortKey: CREATED_AT, reverse: true) { nodes { ...ProductSummary } }
  }
`;

export const COLLECTION_QUERY = `
  ${PRODUCT_SUMMARY}
  query Collection($handle: String!, $filters: [ProductFilter!], $sortKey: ProductCollectionSortKeys, $reverse: Boolean) {
    collection(handle: $handle) {
      id handle title description
      image { ${IMAGE} }
      products(first: 48, filters: $filters, sortKey: $sortKey, reverse: $reverse) { nodes { ...ProductSummary } }
    }
  }
`;

export const PRODUCT_QUERY = `
  query Product($handle: String!) {
    product(handle: $handle) {
      id handle title description descriptionHtml availableForSale
      featuredImage { ${IMAGE} }
      images(first: 10) { nodes { ${IMAGE} } }
      priceRange { minVariantPrice { ${MONEY} } }
      options { name optionValues { name swatch { color } } }
      variants(first: 100) {
        nodes {
          id title availableForSale quantityAvailable
          selectedOptions { name value }
          price { ${MONEY} }
          compareAtPrice { ${MONEY} }
          image { ${IMAGE} }
        }
      }
    }
  }
`;

export const SEARCH_QUERY = `
  ${PRODUCT_SUMMARY}
  query Search($query: String!) {
    search(query: $query, first: 30, types: PRODUCT) { nodes { ... on Product { ...ProductSummary } } }
  }
`;

export const PRODUCTS_BY_HANDLE_QUERY = `
  ${PRODUCT_SUMMARY}
  query ProductsByHandle($query: String!) {
    products(first: 50, query: $query) { nodes { ...ProductSummary } }
  }
`;

const CART = `
  fragment CartFields on Cart {
    id checkoutUrl totalQuantity
    discountCodes { code applicable }
    cost { subtotalAmount { ${MONEY} } totalAmount { ${MONEY} } }
    lines(first: 100) {
      nodes {
        id quantity
        cost { totalAmount { ${MONEY} } }
        merchandise {
          ... on ProductVariant {
            id title
            selectedOptions { name value }
            image { ${IMAGE} }
            price { ${MONEY} }
            product { handle title }
          }
        }
      }
    }
  }
`;

export const CART_QUERY = `${CART} query Cart($id: ID!) { cart(id: $id) { ...CartFields } }`;

export const CART_CREATE = `${CART}
  mutation CartCreate($lines: [CartLineInput!]) {
    cartCreate(input: { lines: $lines }) { cart { ...CartFields } userErrors { message } }
  }`;

export const CART_LINES_ADD = `${CART}
  mutation CartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
    cartLinesAdd(cartId: $cartId, lines: $lines) { cart { ...CartFields } userErrors { message } }
  }`;

export const CART_LINES_UPDATE = `${CART}
  mutation CartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
    cartLinesUpdate(cartId: $cartId, lines: $lines) { cart { ...CartFields } userErrors { message } }
  }`;

export const CART_LINES_REMOVE = `${CART}
  mutation CartLinesRemove($cartId: ID!, $lineIds: [ID!]!) {
    cartLinesRemove(cartId: $cartId, lineIds: $lineIds) { cart { ...CartFields } userErrors { message } }
  }`;

export const CART_DISCOUNT_CODES_UPDATE = `${CART}
  mutation CartDiscountCodesUpdate($cartId: ID!, $discountCodes: [String!]) {
    cartDiscountCodesUpdate(cartId: $cartId, discountCodes: $discountCodes) { cart { ...CartFields } userErrors { message } }
  }`;
