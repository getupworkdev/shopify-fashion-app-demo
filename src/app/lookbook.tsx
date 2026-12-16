import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CloseIcon } from '@/components/icons';
import { PressableScale } from '@/components/motion';
import { getHome } from '@/lib/shopify/api';
import type { CollectionSummary } from '@/lib/shopify/types';
import { useQuery } from '@/lib/use-query';
import { font } from '@/theme';

// Placeholder editorial lines. In production each chapter's copy and imagery come from
// Shopify metaobjects, so the brand publishes a new story without an app update.
const LINES = [
  'Cut for movement. Made to last.',
  'Quiet shapes, considered details.',
  'One wardrobe, worn every way.',
  'The essentials, without the noise.',
  'Weight you can feel in the hand.',
  'Finished pieces for unfinished days.',
];

function Chapter({ item, index, scrollY, height, count }: { item: CollectionSummary; index: number; scrollY: SharedValue<number>; height: number; count: number }) {
  const range = [(index - 1) * height, index * height, (index + 1) * height];
  // The photo moves at a quarter of the page speed, so chapters slide over one another.
  const imageStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: interpolate(scrollY.value, range, [-height * 0.25, 0, height * 0.25]) },
      { scale: interpolate(scrollY.value, range, [1.15, 1, 1.15]) },
    ],
  }));
  const textStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, range, [0, 1, 0]),
    transform: [{ translateY: interpolate(scrollY.value, range, [60, 0, -60]) }],
  }));
  return (
    <View style={{ height, overflow: 'hidden', backgroundColor: '#141312' }}>
      <Animated.View style={[StyleSheet.absoluteFill, imageStyle]}>
        {item.image && <Image source={item.image.url} alt={item.image.altText ?? item.title} style={StyleSheet.absoluteFill} contentFit="cover" transition={500} />}
      </Animated.View>
      <View style={styles.shade} />
      <Animated.View style={[styles.text, textStyle]}>
        <Text style={styles.eyebrow}>
          Chapter {String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
        </Text>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.line}>{LINES[index % LINES.length]}</Text>
        <PressableScale
          onPress={() => router.push({ pathname: '/collection/[handle]', params: { handle: item.handle } })}
          accessibilityRole="link"
          accessibilityLabel={`Shop the look: ${item.title}`}
          style={styles.cta}>
          <Text style={styles.ctaText}>Shop the look</Text>
        </PressableScale>
      </Animated.View>
    </View>
  );
}

function Bar({ index, scrollY, height }: { index: number; scrollY: SharedValue<number>; height: number }) {
  const fill = useAnimatedStyle(() => ({
    width: `${interpolate(scrollY.value, [(index - 1) * height, index * height], [0, 100], 'clamp')}%`,
  }));
  return (
    <View style={styles.bar}>
      <Animated.View style={[styles.barFill, index === 0 && { width: '100%' }, index > 0 && fill]} />
    </View>
  );
}

export default function Lookbook() {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { data } = useQuery(getHome, []);
  const chapters = data?.collections ?? [];
  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });

  return (
    <View style={{ flex: 1, backgroundColor: '#141312' }}>
      <Animated.ScrollView pagingEnabled onScroll={onScroll} scrollEventThrottle={16} showsVerticalScrollIndicator={false} decelerationRate="fast">
        {chapters.map((c, i) => (
          <Chapter key={c.id} item={c} index={i} scrollY={scrollY} height={height} count={chapters.length} />
        ))}
      </Animated.ScrollView>

      <View style={[styles.top, { top: insets.top + 10 }]} pointerEvents="box-none">
        <View style={styles.bars}>
          {chapters.map((c, i) => (
            <Bar key={c.id} index={i} scrollY={scrollY} height={height} />
          ))}
        </View>
        <View style={styles.topRow}>
          <Text style={styles.kicker}>The Lookbook</Text>
          <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} accessibilityRole="button" accessibilityLabel="Close lookbook" hitSlop={10} style={styles.close}>
            <CloseIcon color="#F7F5F1" />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shade: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(20,19,18,0.52)' },
  text: { position: 'absolute', left: 24, right: 24, bottom: 90, gap: 10 },
  eyebrow: { fontFamily: font.semibold, fontSize: 11, letterSpacing: 2.4, textTransform: 'uppercase', color: '#F7F5F1' },
  title: { fontFamily: font.display, fontSize: 56, lineHeight: 58, color: '#F7F5F1' },
  line: { fontFamily: font.displayItalic, fontSize: 22, lineHeight: 28, color: '#F7F5F1' },
  cta: { alignSelf: 'flex-start', marginTop: 10, height: 48, paddingHorizontal: 22, borderWidth: 1, borderColor: '#F7F5F1', justifyContent: 'center' },
  ctaText: { fontFamily: font.medium, fontSize: 12, letterSpacing: 2, textTransform: 'uppercase', color: '#F7F5F1' },
  top: { position: 'absolute', left: 16, right: 16, gap: 8 },
  bars: { flexDirection: 'row', gap: 4 },
  bar: { flex: 1, height: 2, backgroundColor: 'rgba(247,245,241,0.3)' },
  barFill: { height: 2, backgroundColor: '#F7F5F1' },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  kicker: { fontFamily: font.medium, fontSize: 11, letterSpacing: 2.4, textTransform: 'uppercase', color: '#F7F5F1' },
  close: { width: 44, height: 44, alignItems: 'flex-end', justifyContent: 'center' },
});
