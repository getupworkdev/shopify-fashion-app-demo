import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { FlatList, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { DropCountdown } from '@/components/drop-countdown';
import { PersonIcon } from '@/components/icons';
import { enterAt, PressableScale, Skeleton } from '@/components/motion';
import { ProductCard } from '@/components/product-card';
import { Header, Message, SectionTitle } from '@/components/ui';
import { getHome } from '@/lib/shopify/api';
import { isDemoStore } from '@/lib/shopify/client';
import { useQuery } from '@/lib/use-query';
import { color, font, space, type } from '@/theme';

export default function Home() {
  const { width } = useWindowDimensions();
  const { data, error, loading, reload } = useQuery(getHome, []);
  const heroWidth = Math.min(width, 720) - space.xl * 2;
  const hero = data?.collections[0];
  const cardWidth = Math.round(heroWidth * 0.44);

  // Hero motion: a slow settle-in zoom on arrival, then the photo drifts slower than
  // the page as you scroll (parallax) and stretches if you pull down.
  const scrollY = useSharedValue(0);
  const zoom = useSharedValue(1.12);
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });
  useEffect(() => {
    if (hero) zoom.value = withTiming(1, { duration: 2200 });
  }, [hero, zoom]);
  const heroImageStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: interpolate(scrollY.value, [0, 600], [0, 110], 'clamp') },
      { scale: zoom.value * interpolate(scrollY.value, [-200, 0], [1.35, 1], { extrapolateRight: 'clamp' }) },
    ],
  }));
  const heroTextStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [0, 320], [1, 0], 'clamp'),
    transform: [{ translateY: interpolate(scrollY.value, [0, 320], [0, -24], 'clamp') }],
  }));

  return (
    <View style={{ flex: 1, backgroundColor: color.ground }}>
      <Header
        left={
          <Pressable onPress={() => router.push('/account')} accessibilityRole="button" accessibilityLabel="Account" hitSlop={8} style={styles.account}>
            <PersonIcon />
          </Pressable>
        }
      />

      {error ? (
        <Message title="We couldn't reach the store" body={error} action="Try again" onAction={reload} />
      ) : (
        <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ paddingBottom: 48, maxWidth: 720, width: '100%', alignSelf: 'center' }}>
          {loading || !hero ? (
            <View style={{ paddingHorizontal: space.xl, gap: space.lg }}>
              <Skeleton style={{ height: heroWidth * 1.15 }} />
              <Skeleton style={{ height: 20, width: '40%' }} />
            </View>
          ) : (
            <Animated.View entering={FadeIn.duration(600)} style={{ paddingHorizontal: space.xl }}>
              <PressableScale
                scaleTo={0.985}
                onPress={() => router.push({ pathname: '/collection/[handle]', params: { handle: hero.handle } })}
                accessibilityRole="link"
                accessibilityLabel={`Shop ${hero.title}`}
                style={[styles.hero, { height: heroWidth * 1.15 }]}>
                <Animated.View style={[StyleSheet.absoluteFill, heroImageStyle]}>
                  {hero.image && <Image source={hero.image.url} alt={hero.image.altText ?? hero.title} style={StyleSheet.absoluteFill} contentFit="cover" transition={500} />}
                </Animated.View>
                <View style={styles.heroShade} />
                <Animated.View entering={FadeInDown.delay(250).duration(600)} style={[styles.heroText, heroTextStyle]}>
                  <Text style={[type.eyebrow, { color: color.inverse }]}>New season · Limited release</Text>
                  <Text style={styles.heroTitle}>{hero.title}</Text>
                  <Text style={styles.heroCta}>Shop the collection</Text>
                </Animated.View>
              </PressableScale>
            </Animated.View>
          )}

          <DropCountdown />

          <View style={{ marginTop: space.xxl }}>
            <SectionTitle title="New arrivals" action="View all" onAction={() => router.push('/shop')} />
            {loading ? (
              <View style={{ flexDirection: 'row', gap: 12, paddingHorizontal: space.xl }}>
                {[0, 1].map((i) => (
                  <Skeleton key={i} style={{ width: cardWidth, height: cardWidth * 1.25 }} />
                ))}
              </View>
            ) : (
              <FlatList
                horizontal
                data={data?.newArrivals ?? []}
                keyExtractor={(p) => p.id}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 12, paddingHorizontal: space.xl }}
                renderItem={({ item, index }) => <ProductCard product={item} index={index} width={cardWidth} />}
              />
            )}
          </View>

          <PressableScale onPress={() => router.push('/lookbook')} accessibilityRole="link" accessibilityLabel="Open the lookbook" scaleTo={0.985} style={styles.lookbook}>
            {data?.collections[1]?.image && <Image source={data.collections[1].image.url} alt="" style={StyleSheet.absoluteFill} contentFit="cover" transition={400} />}
            <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(20,19,18,0.5)' }]} />
            <Text style={[type.eyebrow, { color: '#E3C28F' }]}>Editorial</Text>
            <Text style={styles.lookbookTitle}>The Lookbook</Text>
            <Text style={styles.heroCta}>View the story</Text>
          </PressableScale>

          <View style={{ marginTop: space.xxl }}>
            <SectionTitle title="Collections" />
            <View style={styles.collections}>
              {(data?.collections ?? []).slice(1).map((c, i) => (
                <Animated.View key={c.id} entering={enterAt(i)} style={{ width: (heroWidth - 12) / 2 }}>
                  <PressableScale
                    onPress={() => router.push({ pathname: '/collection/[handle]', params: { handle: c.handle } })}
                    accessibilityRole="link"
                    accessibilityLabel={c.title}
                    style={styles.collectionTile}>
                    {c.image && <Image source={c.image.url} alt={c.image.altText ?? c.title} style={StyleSheet.absoluteFill} contentFit="cover" transition={400} />}
                    <View style={styles.tileShade} />
                    <Text style={styles.tileTitle}>{c.title}</Text>
                  </PressableScale>
                </Animated.View>
              ))}
            </View>
          </View>

          {isDemoStore && (
            <Text style={[type.small, { paddingHorizontal: space.xl, marginTop: space.xxl, textAlign: 'center' }]}>
              Running on Shopify's public demo catalogue. Set two environment variables to show a real store.
            </Text>
          )}
        </Animated.ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  account: { width: 44, height: 44, alignItems: 'flex-start', justifyContent: 'center' },
  hero: { overflow: 'hidden', backgroundColor: color.tile, justifyContent: 'flex-end' },
  heroShade: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(20,19,18,0.28)' },
  heroText: { padding: space.xl, gap: 6 },
  heroTitle: { fontFamily: font.display, fontSize: 44, lineHeight: 46, color: color.inverse },
  heroCta: { ...type.button, color: color.inverse, textDecorationLine: 'underline', marginTop: 6 },
  lookbook: { marginHorizontal: space.xl, marginTop: space.xxl, height: 220, overflow: 'hidden', backgroundColor: '#141312', justifyContent: 'flex-end', padding: space.xl, gap: 4 },
  lookbookTitle: { fontFamily: font.display, fontSize: 38, lineHeight: 42, color: color.inverse },
  collections: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingHorizontal: space.xl },
  collectionTile: { height: 150, backgroundColor: color.tile, overflow: 'hidden', justifyContent: 'flex-end', padding: space.md },
  tileShade: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(20,19,18,0.22)' },
  tileTitle: { fontFamily: font.display, fontSize: 24, color: color.inverse },
});
