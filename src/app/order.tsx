import { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, interpolate, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated';

import { Header } from '@/components/ui';
import { color, font, space, type } from '@/theme';

// A sample order, shaped like the Customer Account API's order and fulfilment data,
// so the tracking screen can be seen without signing in to a real store.
const ORDER = {
  name: '#1042',
  placed: '12 December',
  summary: '2 items',
  carrier: 'UPS',
  tracking: '1Z 999 AA1 0123 4567 84',
  eta: 'Thursday, 18 December',
  current: 2,
  steps: [
    { title: 'Order confirmed', detail: '12 Dec, 14:20' },
    { title: 'Packed', detail: '13 Dec, 10:05' },
    { title: 'Shipped', detail: '14 Dec, 09:40 · Push notification sent' },
    { title: 'Out for delivery', detail: 'Expected 18 Dec' },
    { title: 'Delivered', detail: '' },
  ],
};

const STEP_HEIGHT = 64;

function Pulse() {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withDelay(1500, withRepeat(withTiming(1, { duration: 1400 }), -1, false));
  }, [t]);
  const ring = useAnimatedStyle(() => ({
    opacity: interpolate(t.value, [0, 1], [0.5, 0]),
    transform: [{ scale: interpolate(t.value, [0, 1], [1, 3]) }],
  }));
  return <Animated.View style={[styles.pulse, ring]} />;
}

export default function OrderTracking() {
  // The line draws itself down to the current step when the screen opens.
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.value = withDelay(350, withTiming(1, { duration: 1300 }));
  }, [progress]);
  const lineStyle = useAnimatedStyle(() => ({ height: progress.value * ORDER.current * STEP_HEIGHT }));

  return (
    <View style={{ flex: 1, backgroundColor: color.ground }}>
      <Header back title={<Text style={type.heading}>Order {ORDER.name}</Text>} />
      <ScrollView contentContainerStyle={{ padding: space.xl, gap: space.xl, maxWidth: 720, width: '100%', alignSelf: 'center' }}>
        <Text style={type.small}>
          Placed {ORDER.placed} · {ORDER.summary} · sample order
        </Text>

        <Animated.View entering={FadeInDown.duration(500)} style={styles.card}>
          <Text style={[type.eyebrow, { color: color.accent }]}>On its way</Text>
          <Text style={[type.heading, { fontSize: 26, lineHeight: 30 }]}>Arriving {ORDER.eta}</Text>
          <Text style={type.small}>
            {ORDER.carrier} · {ORDER.tracking}
          </Text>
        </Animated.View>

        <View>
          <View style={styles.track} />
          <Animated.View style={[styles.trackFill, lineStyle]} />
          {ORDER.steps.map((s, i) => {
            const done = i <= ORDER.current;
            return (
              <Animated.View key={s.title} entering={FadeInDown.delay(300 + i * 220).duration(420)} style={styles.step}>
                <View style={styles.dotBox}>
                  {i === ORDER.current && <Pulse />}
                  <View style={[styles.dot, done ? styles.dotDone : styles.dotTodo]} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[type.body, { fontFamily: i === ORDER.current ? font.semibold : font.body, color: done ? color.ink : color.muted }]}>{s.title}</Text>
                  {!!s.detail && <Text style={type.small}>{s.detail}</Text>}
                </View>
              </Animated.View>
            );
          })}
        </View>

        <Text style={type.small}>
          A sample order to show the tracking screen. For a signed-in customer the same screen is filled from Shopify's Customer Account API: order, fulfilment status, carrier and tracking number, with a push
          notification at each step.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: color.surface, padding: space.lg, gap: 4 },
  step: { flexDirection: 'row', gap: 14, height: STEP_HEIGHT },
  dotBox: { width: 16, height: 20, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5 },
  dotDone: { backgroundColor: color.ink },
  dotTodo: { backgroundColor: color.ground, borderWidth: 1, borderColor: '#8A847B' },
  pulse: { position: 'absolute', width: 10, height: 10, borderRadius: 5, backgroundColor: color.accent },
  track: { position: 'absolute', left: 7.5, top: 10, width: 1, height: STEP_HEIGHT * 4, backgroundColor: color.border },
  trackFill: { position: 'absolute', left: 7, top: 10, width: 2, backgroundColor: color.ink },
});
