import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { GridSkeleton, ProductGrid } from '@/components/product-grid';
import { Header, Message } from '@/components/ui';
import { getProductsByHandle } from '@/lib/shopify/api';
import { useQuery } from '@/lib/use-query';
import { useWishlist } from '@/state/wishlist';
import { color, space, type } from '@/theme';

export default function Wishlist() {
  const { handles } = useWishlist();
  const key = handles.join(',');
  const { data, loading, error, reload } = useQuery(() => getProductsByHandle(handles), [key]);
  // Keep the order the customer saved in, and drop a piece the moment it is un-hearted.
  const products = (data ?? []).filter((p) => handles.includes(p.handle));

  return (
    <View style={{ flex: 1, backgroundColor: color.ground }}>
      <Header />
      {handles.length === 0 ? (
        <Message title="Your wishlist is empty" body="Tap the heart on any piece to keep it here." action="Browse the collection" onAction={() => router.push('/shop')} />
      ) : error ? (
        <Message title="We couldn't load your wishlist" body={error} action="Try again" onAction={reload} />
      ) : loading && !data ? (
        <GridSkeleton count={Math.min(4, handles.length)} />
      ) : (
        <ProductGrid
          products={products}
          header={
            <View style={{ paddingHorizontal: space.xl, paddingBottom: space.lg, gap: 4 }}>
              <Text style={type.title}>Wishlist</Text>
              <Text style={type.small}>{products.length} saved · prices and stock are live</Text>
            </View>
          }
        />
      )}
    </View>
  );
}
