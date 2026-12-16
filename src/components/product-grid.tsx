import type { ReactElement } from 'react';
import { FlatList, RefreshControl, useWindowDimensions, View } from 'react-native';

import type { ProductSummary } from '@/lib/shopify/types';
import { color, space } from '@/theme';
import { Skeleton } from './motion';
import { ProductCard } from './product-card';

const GAP = 12;

export function useCardWidth(columns = 2) {
  const { width } = useWindowDimensions();
  const content = Math.min(width, 720) - space.xl * 2;
  return Math.floor((content - GAP * (columns - 1)) / columns);
}

export function ProductGrid({
  products,
  header,
  empty,
  refreshing,
  onRefresh,
}: {
  products: ProductSummary[];
  header?: ReactElement;
  empty?: ReactElement;
  refreshing?: boolean;
  onRefresh?: () => void;
}) {
  const cardWidth = useCardWidth();
  return (
    <FlatList
      data={products}
      keyExtractor={(p) => p.id}
      numColumns={2}
      ListHeaderComponent={header}
      ListEmptyComponent={empty}
      columnWrapperStyle={{ gap: GAP, paddingHorizontal: space.xl }}
      contentContainerStyle={{ gap: 22, paddingBottom: 40, flexGrow: 1 }}
      renderItem={({ item, index }) => <ProductCard product={item} index={index} width={cardWidth} />}
      refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={color.ink} /> : undefined}
      style={{ backgroundColor: color.ground }}
    />
  );
}

export function GridSkeleton({ count = 4 }: { count?: number }) {
  const w = useCardWidth();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: GAP, paddingHorizontal: space.xl, rowGap: 22 }}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={{ width: w, gap: 8 }}>
          <Skeleton style={{ height: w * 1.25 }} />
          <Skeleton style={{ height: 12, width: '70%' }} />
          <Skeleton style={{ height: 10, width: '35%' }} />
        </View>
      ))}
    </View>
  );
}
