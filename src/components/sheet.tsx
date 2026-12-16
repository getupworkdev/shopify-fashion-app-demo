import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { color, space, type } from '@/theme';
import { CloseIcon } from './icons';

/** Bottom sheet for filters and the size guide. */
export function Sheet({ visible, title, onClose, children, footer }: { visible: boolean; title: string; onClose: () => void; children: ReactNode; footer?: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <Animated.View entering={FadeIn.duration(200)} style={styles.scrim}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close" />
      </Animated.View>
      <Animated.View entering={SlideInDown.springify().damping(18)} style={[styles.panel, { paddingBottom: insets.bottom + space.lg }]}>
        <View style={styles.head}>
          <Text style={type.heading}>{title}</Text>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close" hitSlop={10} style={{ width: 44, height: 44, alignItems: 'flex-end', justifyContent: 'center' }}>
            <CloseIcon />
          </Pressable>
        </View>
        <ScrollView style={{ maxHeight: 460 }} contentContainerStyle={{ paddingHorizontal: space.xl, gap: space.xl, paddingBottom: space.lg }}>
          {children}
        </ScrollView>
        {footer && <View style={{ paddingHorizontal: space.xl, paddingTop: space.md }}>{footer}</View>}
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(20,19,18,0.45)' },
  panel: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: color.ground, maxWidth: 720, alignSelf: 'center', width: '100%' },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: space.xl, paddingTop: space.lg },
});
