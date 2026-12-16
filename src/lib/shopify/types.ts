export type Money = { amount: string; currencyCode: string };

export type Image = { url: string; altText: string | null; width?: number | null; height?: number | null };

export type SelectedOption = { name: string; value: string };

export type Variant = {
  id: string;
  title: string;
  availableForSale: boolean;
  quantityAvailable: number | null;
  selectedOptions: SelectedOption[];
  price: Money;
  compareAtPrice: Money | null;
  image: Image | null;
};

export type ProductOption = {
  name: string;
  optionValues: { name: string; swatch: { color: string | null } | null }[];
};

export type ProductSummary = {
  id: string;
  handle: string;
  title: string;
  availableForSale: boolean;
  featuredImage: Image | null;
  priceRange: { minVariantPrice: Money };
  options: ProductOption[];
  variants: { nodes: Pick<Variant, 'availableForSale' | 'selectedOptions'>[] };
};

export type Product = Omit<ProductSummary, 'variants'> & {
  description: string;
  descriptionHtml: string;
  images: { nodes: Image[] };
  variants: { nodes: Variant[] };
};

export type CollectionSummary = {
  id: string;
  handle: string;
  title: string;
  image: Image | null;
};

export type CartLine = {
  id: string;
  quantity: number;
  cost: { totalAmount: Money };
  merchandise: {
    id: string;
    title: string;
    selectedOptions: SelectedOption[];
    image: Image | null;
    price: Money;
    product: { handle: string; title: string };
  };
};

export type Cart = {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  discountCodes: { code: string; applicable: boolean }[];
  cost: { subtotalAmount: Money; totalAmount: Money };
  lines: { nodes: CartLine[] };
};

export type SortKey = 'featured' | 'newest' | 'price-asc' | 'price-desc';
