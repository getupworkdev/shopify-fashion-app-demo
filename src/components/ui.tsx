import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useCart } from '@/state/cart';
import { color, font, space, type } from '@/theme';
import { BackIcon, BagIcon } from './icons';
import { PressableScale, usePop } from './motion';

export function Wordmark({ size = 20 }: { size?: number }) {
  return (
    <Text accessibilityRole="header" style={{ fontFamily: font.display, fontSize: size, letterSpacing: size * 0.38, paddingLeft: size * 0.38, color: color.ink }}>
      ATELIER
    </Text>
  );
}

/** Bag icon whose count pops each time something is added. */
export function BagButton() {
  const { cart, addedTick } = useCart();
  const pop = usePop(addedTick);
  const count = cart?.totalQuantity ?? 0;
  return (
    <Pressable
      onPress={() => router.push('/bag')}
      accessibilityRole="button"
      accessibilityLabel={count ? `Bag, ${count} items` : 'Bag, empty'}
      hitSlop={8}
      style={styles.iconButton}>
      <BagIcon />
      {count > 0 && (
        <Animated.View style={[styles.badge, pop]}>
          <Text style={styles.badgeText}>{count}</Text>
        </Animated.View>
      )}
    </Pressable>
  );
}

export function Header({ title, back, left, right }: { title?: ReactNode; back?: boolean; left?: ReactNode; right?: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top + 6 }]}>
      <View style={styles.side}>
        {left}
        {back && (
          <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} accessibilityRole="button" accessibilityLabel="Back" hitSlop={8} style={styles.iconButton}>
            <BackIcon />
          </Pressable>
        )}
      </View>
      <View style={styles.center}>{title ?? <Wordmark />}</View>
      <View style={[styles.side, { alignItems: 'flex-end' }]}>{right ?? <BagButton />}</View>
    </View>
  );
}

export function Button({
  label,
  onPress,
  disabled,
  loading,
  variant = 'solid',
  icon,
  style,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'solid' | 'outline';
  icon?: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const solid = variant === 'solid';
  const fg = solid ? color.inverse : color.ink;
  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled, busy: !!loading }}
      style={[
        styles.button,
        solid ? { backgroundColor: disabled ? '#8A847B' : color.ink } : { borderWidth: 1, borderColor: color.ink },
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          {icon}
          <Text style={[type.button, { color: fg }]}>{label}</Text>
        </View>
      )}
    </PressableScale>
  );
}

export function Chip({ label, selected, onPress, icon }: { label: string; selected?: boolean; onPress: () => void; icon?: ReactNode }) {
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      style={[styles.chip, selected && { backgroundColor: color.ink, borderColor: color.ink }]}>
      {icon}
      <Text style={{ fontFamily: font.medium, fontSize: 12, color: selected ? color.inverse : color.ink }}>{label}</Text>
    </PressableScale>
  );
}

export function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.sectionTitle}>
      <Text style={type.heading}>{title}</Text>
      {action && (
        <Pressable onPress={onAction} accessibilityRole="link" hitSlop={10}>
          <Text style={type.eyebrow}>{action}</Text>
        </Pressable>
      )}
    </View>
  );
}

export function Message({ title, body, action, onAction }: { title: string; body?: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.message}>
      <Text style={[type.heading, { textAlign: 'center' }]}>{title}</Text>
      {body && <Text style={[type.small, { textAlign: 'center', maxWidth: 280 }]}>{body}</Text>}
      {action && onAction && <Button label={action} onPress={onAction} variant="outline" style={{ marginTop: space.md, paddingHorizontal: 28 }} />}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.xl, paddingBottom: 8, backgroundColor: color.ground },
  side: { width: 56 },
  center: { flex: 1, alignItems: 'center' },
  iconButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  badge: {
    position: 'absolute',
    top: 4,
    right: 2,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: color.ink,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: { color: color.inverse, fontFamily: font.semibold, fontSize: 10 },
  button: { height: 52, alignItems: 'center', justifyContent: 'center' },
  chip: {
    height: 36,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: color.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionTitle: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingHorizontal: space.xl, marginBottom: space.md },
  message: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.sm, padding: space.xxl },
});
