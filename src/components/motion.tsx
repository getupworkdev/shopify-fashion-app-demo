import { useEffect, type ReactNode } from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { color } from '@/theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** Pressable that settles down slightly under the finger, like pressing fabric. */
export function PressableScale({
  children,
  style,
  scaleTo = 0.97,
  ...props
}: PressableProps & { style?: StyleProp<ViewStyle>; scaleTo?: number; children: ReactNode }) {
  const pressed = useSharedValue(0);
  const animated = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(pressed.value, [0, 1], [1, scaleTo]) }],
  }));
  return (
    <AnimatedPressable
      {...props}
      onPressIn={(e) => {
        pressed.value = withTiming(1, { duration: 120 });
        props.onPressIn?.(e);
      }}
      onPressOut={(e) => {
        pressed.value = withSpring(0, { damping: 14, stiffness: 220 });
        props.onPressOut?.(e);
      }}
      style={[style, animated]}>
      {children}
    </AnimatedPressable>
  );
}

/** Staggered rise-and-fade for items in a grid or list. */
export function enterAt(index: number) {
  return FadeInDown.delay(Math.min(index, 8) * 60).duration(420);
}

/** Shimmering placeholder block shown while Shopify responds. */
export function Skeleton({ style }: { style?: StyleProp<ViewStyle> }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withRepeat(withTiming(1, { duration: 900, easing: Easing.inOut(Easing.quad) }), -1, true);
  }, [t]);
  const animated = useAnimatedStyle(() => ({ opacity: interpolate(t.value, [0, 1], [0.55, 1]) }));
  return <Animated.View style={[{ backgroundColor: color.tile }, style, animated]} />;
}

/** A quick scale bump, used by the bag badge and the wishlist heart. */
export function usePop(trigger: unknown, to = 1.35) {
  const s = useSharedValue(1);
  useEffect(() => {
    if (trigger === undefined || trigger === 0) return;
    s.value = withSequence(withTiming(to, { duration: 140 }), withSpring(1, { damping: 8, stiffness: 260 }));
  }, [trigger, s, to]);
  return useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
}
