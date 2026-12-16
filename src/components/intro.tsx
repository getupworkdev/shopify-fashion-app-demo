import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

import { color, font } from '@/theme';

const LETTERS = 'ATELIER'.split('');

/**
 * Opening sequence: the wordmark sets itself letter by letter, a hairline draws
 * underneath, then the curtain lifts onto the shop. Plays once per launch.
 */
export function Intro() {
  const [done, setDone] = useState(false);
  const line = useSharedValue(0);

  useEffect(() => {
    line.value = withDelay(650, withTiming(1, { duration: 700 }));
    const t = setTimeout(() => setDone(true), 2100);
    return () => clearTimeout(t);
  }, [line]);

  const lineStyle = useAnimatedStyle(() => ({ width: 180 * line.value, opacity: line.value }));

  if (done) return null;

  return (
    <Animated.View exiting={FadeOut.duration(500)} style={styles.curtain} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={styles.row}>
        {LETTERS.map((l, i) => (
          <Animated.Text key={i} entering={FadeInDown.delay(120 + i * 75).duration(520)} style={styles.letter}>
            {l}
          </Animated.Text>
        ))}
      </View>
      <Animated.View style={[styles.line, lineStyle]} />
      <Animated.View entering={FadeIn.delay(1000).duration(600)}>
        <Text style={styles.tag}>New season</Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  curtain: { ...StyleSheet.absoluteFill, backgroundColor: color.ink, alignItems: 'center', justifyContent: 'center', gap: 16, zIndex: 100 },
  row: { flexDirection: 'row', gap: 14 },
  letter: { fontFamily: font.display, fontSize: 38, color: color.inverse },
  line: { height: 1, backgroundColor: '#C9A97A' },
  tag: { fontFamily: font.medium, fontSize: 11, letterSpacing: 3, textTransform: 'uppercase', color: '#C9C2B8' },
});
