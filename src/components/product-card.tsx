import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { colourSwatches } from '@/lib/catalog';
import { formatMoney } from '@/lib/money';
import type { ProductSummary } from '@/lib/shopify/types';
import { useWishlist } from '@/state/wishlist';
import { color, font, space } from '@/theme';
import { HeartIcon } from './icons';
import { enterAt, PressableScale, usePop } from './motion';

export function HeartButton({ handle, size = 20 }: { handle: string; size?: number }) {
  const { has, toggle } = useWishlist();
  const saved = has(handle);
  const pop = usePop(saved ? handle + ':on' : 0, 1.4);
  return (
    <Pressable
      onPress={() => toggle(handle)}
      accessibilityRole="button"
      accessibilityLabel={saved ? 'Remove from wishlist' : 'Add to wishlist'}
      accessibilityState={{ selected: saved }}
      hitSlop={10}
      style={styles.heart}>
      <Animated.View style={pop}>
        <HeartIcon size={size} filled={saved} />
      </Animated.View>
    </Pressable>
  );
}

export function ProductCard({ product, index = 0, width }: { product: ProductSummary; index?: number; width: number }) {
  const { swatches, more } = colourSwatches(product);
  const soldOut = !product.availableForSale;
  return (
    <Animated.View entering={enterAt(index)} style={{ width }}>
      <PressableScale
        onPress={() => router.push({ pathname: '/product/[handle]', params: { handle: product.handle } })}
        accessibilityRole="link"
        accessibilityLabel={`${product.title}, ${formatMoney(product.priceRange.minVariantPrice)}${soldOut ? ', sold out' : ''}`}
        scaleTo={0.98}>
        <View style={[styles.imageBox, { height: width * 1.25 }]}>
          {product.featuredImage && (
            <Image
              source={product.featuredImage.url}
              alt={product.featuredImage.altText ?? product.title}
              style={[StyleSheet.absoluteFill, soldOut && { opacity: 0.45 }]}
              contentFit="cover"
              transition={350}
              recyclingKey={product.id}
            />
          )}
          {soldOut && (
            <View style={styles.soldOut}>
              <Text style={styles.soldOutText}>SOLD OUT</Text>
            </View>
          )}
        </View>
        <View style={styles.meta}>
          <Text style={styles.title} numberOfLines={1}>
            {product.title}
          </Text>
          <Text style={styles.price}>{formatMoney(product.priceRange.minVariantPrice)}</Text>
          {swatches.length > 1 && (
            <View style={styles.swatches} accessibilityLabel={`${swatches.length + more} colours`}>
              {swatches.map((s) => (
                <View key={s.name} style={[styles.swatch, { backgroundColor: s.color ?? color.tile }]} />
              ))}
              {more > 0 && <Text style={styles.more}>+{more}</Text>}
            </View>
          )}
        </View>
      </PressableScale>
      <View style={styles.heartWrap}>
        <HeartButton handle={product.handle} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  imageBox: { backgroundColor: color.tile, overflow: 'hidden' },
  heartWrap: { position: 'absolute', top: 4, right: 4 },
  heart: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  soldOut: { position: 'absolute', top: 10, left: 10, backgroundColor: color.ink, paddingHorizontal: 6, paddingVertical: 4 },
  soldOutText: { color: color.inverse, fontFamily: font.medium, fontSize: 10, letterSpacing: 1.4 },
  meta: { paddingTop: space.sm, gap: 3 },
  title: { fontFamily: font.body, fontSize: 13, color: color.ink },
  price: { fontFamily: font.body, fontSize: 12, color: color.muted },
  swatches: { flexDirection: 'row', gap: 5, alignItems: 'center', marginTop: 4 },
  swatch: { width: 10, height: 10, borderRadius: 5, borderWidth: StyleSheet.hairlineWidth, borderColor: color.border },
  more: { fontFamily: font.body, fontSize: 10, color: color.muted },
});
