import { Image } from 'expo-image';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { enterAt, PressableScale, Skeleton } from '@/components/motion';
import { Header, Message } from '@/components/ui';
import { getHome } from '@/lib/shopify/api';
import { useQuery } from '@/lib/use-query';
import { color, font, space, type } from '@/theme';

export default function Shop() {
  const { data, error, loading, reload } = useQuery(getHome, []);
  return (
    <View style={{ flex: 1, backgroundColor: color.ground }}>
      <Header />
      {error ? (
        <Message title="We couldn't reach the store" body={error} action="Try again" onAction={reload} />
      ) : (
        <ScrollView contentContainerStyle={{ paddingHorizontal: space.xl, paddingBottom: 40, gap: 12, maxWidth: 720, width: '100%', alignSelf: 'center' }}>
          <Text style={[type.title, { marginBottom: space.sm }]}>Shop</Text>
          {loading
            ? [0, 1, 2, 3].map((i) => <Skeleton key={i} style={{ height: 120 }} />)
            : data?.collections.map((c, i) => (
                <Animated.View key={c.id} entering={enterAt(i)}>
                  <PressableScale
                    onPress={() => router.push({ pathname: '/collection/[handle]', params: { handle: c.handle } })}
                    accessibilityRole="link"
                    accessibilityLabel={c.title}
                    style={styles.row}>
                    <View style={styles.thumb}>
                      {c.image && <Image source={c.image.url} alt={c.image.altText ?? c.title} style={StyleSheet.absoluteFill} contentFit="cover" transition={300} />}
                    </View>
                    <Text style={styles.title}>{c.title}</Text>
                    <Text style={type.eyebrow}>Shop</Text>
                  </PressableScale>
                </Animated.View>
              ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.lg, borderBottomWidth: 1, borderBottomColor: color.line, paddingBottom: 12 },
  thumb: { width: 96, height: 108, backgroundColor: color.tile, overflow: 'hidden' },
  title: { flex: 1, fontFamily: font.display, fontSize: 26, color: color.ink },
});
