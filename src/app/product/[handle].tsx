import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, FadeIn, FadeInDown, FadeOut, interpolate, LinearTransition, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackIcon } from '@/components/icons';
import { PressableScale, Skeleton } from '@/components/motion';
import { HeartButton } from '@/components/product-card';
import { Sheet } from '@/components/sheet';
import { BagButton, Button, Message } from '@/components/ui';
import { formatMoney, isDiscounted } from '@/lib/money';
import { getProduct } from '@/lib/shopify/api';
import { useQuery } from '@/lib/use-query';
import { findVariant, initialSelection, isValueAvailable, lowStockMessage, selectOption, type Selection } from '@/lib/variants';
import { useCart } from '@/state/cart';
import { color, font, space, type } from '@/theme';

const SIZE_GUIDE = [
  ['Size', 'Chest (cm)', 'Length (cm)'],
  ['Small', '96–101', '68'],
  ['Medium', '102–107', '70'],
  ['Large', '108–113', '72'],
  ['X-Large', '114–119', '74'],
];

export default function ProductScreen() {
  const { handle } = useLocalSearchParams<{ handle: string }>();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { data: product, error, loading, reload } = useQuery(() => getProduct(handle), [handle]);
  const { add, busy, error: cartError, clearError } = useCart();
  const [selection, setSelection] = useState<Selection>({});
  const [page, setPage] = useState(0);
  const [sizeGuide, setSizeGuide] = useState(false);
  const [added, setAdded] = useState(false);

  // Gallery drifts slower than the page and stretches on pull-down.
  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });
  const galleryStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [0, 500], [1, 0.55], 'clamp'),
    transform: [
      { translateY: interpolate(scrollY.value, [0, 600], [0, 180], 'clamp') },
      { scale: interpolate(scrollY.value, [-200, 0], [1.4, 1], { extrapolateRight: 'clamp' }) },
    ],
  }));

  // "Fly to bag": a small copy of the product photo arcs from the button to the bag icon.
  const fly = useSharedValue(0);
  const flyStyle = useAnimatedStyle(() => {
    const t = fly.value;
    const startX = width / 2 - 36;
    const startY = height - 210;
    const endX = width - 74;
    const endY = insets.top - 8;
    return {
      opacity: interpolate(t, [0, 0.08, 0.85, 1], [0, 1, 1, 0]),
      transform: [
        { translateX: startX + (endX - startX) * t },
        { translateY: startY + (endY - startY) * t - Math.sin(Math.PI * t) * 70 },
        { scale: interpolate(t, [0, 0.25, 1], [0.7, 1, 0.22]) },
        { rotate: `${interpolate(t, [0, 1], [0, 14])}deg` },
      ],
    };
  });

  const variants = product?.variants.nodes ?? [];
  useEffect(() => {
    if (product) setSelection(initialSelection(product.variants.nodes));
  }, [product]);

  const variant = useMemo(() => findVariant(variants, selection), [variants, selection]);
  const imageWidth = Math.min(width, 720);
  const images = useMemo(() => {
    if (!product) return [];
    // The chosen colour's photo first, then the rest of the gallery.
    const first = variant?.image;
    const rest = product.images.nodes.filter((i) => i.url !== first?.url);
    return first ? [first, ...rest] : product.images.nodes;
  }, [product, variant?.image]);

  if (error) return <Message title="We couldn't load this piece" body={error} action="Try again" onAction={reload} />;

  if (loading || !product) {
    return (
      <View style={{ flex: 1, backgroundColor: color.ground }}>
        <Skeleton style={{ height: imageWidth * 1.2 }} />
        <View style={{ padding: space.xl, gap: 12 }}>
          <Skeleton style={{ height: 28, width: '60%' }} />
          <Skeleton style={{ height: 16, width: '25%' }} />
        </View>
      </View>
    );
  }

  const low = lowStockMessage(variant?.quantityAvailable ?? null);
  const canBuy = !!variant?.availableForSale;
  const sizeOption = product.options.find((o) => /size/i.test(o.name));

  return (
    <View style={{ flex: 1, backgroundColor: color.ground }}>
      <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ paddingBottom: 120 + insets.bottom, maxWidth: 720, width: '100%', alignSelf: 'center' }}>
        <Animated.View style={galleryStyle}>
          <FlatList
            data={images}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            keyExtractor={(img, i) => img.url + i}
            onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / imageWidth))}
            renderItem={({ item }) => (
              <Image
                source={item.url}
                alt={item.altText ?? product.title}
                style={{ width: imageWidth, height: imageWidth * 1.2, backgroundColor: color.tile }}
                contentFit="cover"
                transition={400}
              />
            )}
          />
          <View style={styles.dots}>
            {images.map((img, i) => (
              <View key={img.url + i} style={[styles.dot, i === page && { backgroundColor: color.ink, width: 22 }]} />
            ))}
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(450)} style={{ padding: space.xl, gap: space.xl, backgroundColor: color.ground }}>
          <View style={{ gap: 6 }}>
            <Text style={type.title}>{product.title}</Text>
            <View style={{ flexDirection: 'row', gap: 10, alignItems: 'baseline' }}>
              <Text style={{ fontFamily: font.medium, fontSize: 16, color: color.ink }}>
                {formatMoney(variant?.price ?? product.priceRange.minVariantPrice)}
              </Text>
              {variant && isDiscounted(variant.price, variant.compareAtPrice) && (
                <Text style={{ fontFamily: font.body, fontSize: 14, color: color.muted, textDecorationLine: 'line-through' }}>
                  {formatMoney(variant.compareAtPrice!)}
                </Text>
              )}
            </View>
          </View>

          {product.options
            .filter((o) => o.name !== 'Title')
            .map((option) => {
              const isColour = /colou?r/i.test(option.name);
              return (
                <View key={option.name} style={{ gap: space.md }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text style={type.small}>
                      {option.name}: <Text style={{ color: color.ink }}>{selection[option.name]}</Text>
                    </Text>
                    {option === sizeOption && (
                      <Pressable onPress={() => setSizeGuide(true)} accessibilityRole="button" hitSlop={10}>
                        <Text style={[type.small, { color: color.ink, textDecorationLine: 'underline' }]}>Size guide</Text>
                      </Pressable>
                    )}
                  </View>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: isColour ? 12 : 8 }}>
                    {option.optionValues.map((v) => {
                      const selected = selection[option.name] === v.name;
                      const available = isValueAvailable(variants, selection, option.name, v.name);
                      const pick = () => setSelection(selectOption(variants, selection, option.name, v.name));
                      if (isColour && v.swatch?.color) {
                        return (
                          <PressableScale
                            key={v.name}
                            onPress={pick}
                            accessibilityRole="radio"
                            accessibilityLabel={`${v.name}${available ? '' : ', sold out'}`}
                            accessibilityState={{ selected }}
                            style={[styles.swatchRing, selected && { borderColor: color.ink }]}>
                            <View style={[styles.swatch, { backgroundColor: v.swatch.color, opacity: available ? 1 : 0.35 }]} />
                          </PressableScale>
                        );
                      }
                      return (
                        <PressableScale
                          key={v.name}
                          onPress={pick}
                          accessibilityRole="radio"
                          accessibilityLabel={`${v.name}${available ? '' : ', sold out'}`}
                          accessibilityState={{ selected }}
                          style={[styles.pill, selected && styles.pillOn]}>
                          <Text
                            style={{
                              fontFamily: font.medium,
                              fontSize: 12,
                              color: selected ? color.inverse : available ? color.ink : '#8A847B',
                              textDecorationLine: available ? 'none' : 'line-through',
                            }}>
                            {v.name}
                          </Text>
                        </PressableScale>
                      );
                    })}
                  </View>
                </View>
              );
            })}

          {!!product.description && <Text style={[type.body, { color: '#3A3631' }]}>{product.description}</Text>}

          <View style={{ borderTopWidth: 1, borderTopColor: color.line }}>
            {['Composition & care', 'Shipping & returns'].map((label) => (
              <View key={label} style={styles.infoRow}>
                <Text style={type.body}>{label}</Text>
                <Text style={type.body}>+</Text>
              </View>
            ))}
          </View>
        </Animated.View>
      </Animated.ScrollView>

      <View style={[styles.topBar, { top: insets.top + 6 }]}>
        <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} accessibilityRole="button" accessibilityLabel="Back" style={styles.round}>
          <BackIcon />
        </Pressable>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <View style={styles.round}>
            <HeartButton handle={product.handle} />
          </View>
          <View style={styles.round}>
            <BagButton />
          </View>
        </View>
      </View>

      <Animated.View pointerEvents="none" style={[styles.flyer, flyStyle]}>
        {images[0] && <Image source={images[0].url} style={StyleSheet.absoluteFill} contentFit="cover" />}
      </Animated.View>

      <View style={[styles.buyBar, { paddingBottom: insets.bottom + space.md }]}>
        {(low || !canBuy || cartError) && (
          <Animated.Text entering={FadeIn} exiting={FadeOut} layout={LinearTransition} style={[type.small, { textAlign: 'center', color: cartError ? color.danger : color.accent }]} onPress={clearError}>
            {cartError ?? (!canBuy ? 'This combination is sold out' : low)}
          </Animated.Text>
        )}
        <Button
          label={added ? 'Added to bag' : canBuy ? 'Add to bag' : 'Sold out'}
          disabled={!canBuy}
          loading={busy}
          onPress={async () => {
            if (!variant) return;
            if (await add(variant.id, 1)) {
              fly.value = 0;
              fly.value = withTiming(1, { duration: 800, easing: Easing.bezier(0.3, 0, 0.2, 1) });
              setAdded(true);
              setTimeout(() => setAdded(false), 1600);
            }
          }}
        />
      </View>

      <Sheet visible={sizeGuide} title="Size guide" onClose={() => setSizeGuide(false)}>
        <View>
          {SIZE_GUIDE.map((row, r) => (
            <View key={row[0]} style={[styles.guideRow, r === 0 && { borderBottomColor: color.ink }]}>
              {row.map((cell, c) => (
                <Text key={c} style={[type.body, { flex: 1, fontFamily: r === 0 ? font.semibold : font.body, fontSize: 13 }]}>
                  {cell}
                </Text>
              ))}
            </View>
          ))}
        </View>
        <Text style={type.small}>Measurements per product come from a Shopify metafield, so each piece can carry its own chart.</Text>
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  flyer: { position: 'absolute', left: 0, top: 0, width: 72, height: 90, borderRadius: 6, overflow: 'hidden', backgroundColor: color.tile },
  topBar: { position: 'absolute', left: space.lg, right: space.lg, flexDirection: 'row', justifyContent: 'space-between' },
  round: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(247,245,241,0.85)', alignItems: 'center', justifyContent: 'center' },
  dots: { position: 'absolute', bottom: 14, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { width: 14, height: 2, backgroundColor: 'rgba(28,27,25,0.3)' },
  swatchRing: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: 'transparent', padding: 4 },
  swatch: { flex: 1, borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, borderColor: color.border },
  pill: { minWidth: 56, height: 44, paddingHorizontal: 12, borderWidth: 1, borderColor: color.border, alignItems: 'center', justifyContent: 'center' },
  pillOn: { backgroundColor: color.ink, borderColor: color.ink },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', minHeight: 48, alignItems: 'center', borderBottomWidth: 1, borderBottomColor: color.line },
  buyBar: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: space.xl, paddingTop: space.md, gap: 8, backgroundColor: color.ground, borderTopWidth: 1, borderTopColor: color.line },
  guideRow: { flexDirection: 'row', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: color.line },
});
