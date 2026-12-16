import { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { SearchIcon } from '@/components/icons';
import { GridSkeleton, ProductGrid } from '@/components/product-grid';
import { Header, Message } from '@/components/ui';
import { searchProducts } from '@/lib/shopify/api';
import { useQuery } from '@/lib/use-query';
import { color, font, space, type } from '@/theme';

function useDebounced<T>(value: T, ms = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

const SUGGESTIONS = ['Hoodie', 'Sneakers', 'Crewneck', 'Beanie'];

export default function Search() {
  const [text, setText] = useState('');
  const q = useDebounced(text.trim());
  const { data, error, loading } = useQuery(() => searchProducts(q), [q]);

  return (
    <View style={{ flex: 1, backgroundColor: color.ground }}>
      <Header />
      <View style={styles.field}>
        <SearchIcon size={18} color={color.muted} />
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Search the collection"
          placeholderTextColor={color.muted}
          autoCorrect={false}
          returnKeyType="search"
          accessibilityLabel="Search products"
          style={styles.input}
        />
      </View>
      {!q ? (
        <View style={{ paddingHorizontal: space.xl, gap: space.md }}>
          <Text style={type.eyebrow}>Popular</Text>
          {SUGGESTIONS.map((s) => (
            <Text key={s} onPress={() => setText(s)} accessibilityRole="button" style={[type.heading, { paddingVertical: 4 }]}>
              {s}
            </Text>
          ))}
        </View>
      ) : error ? (
        <Message title="Search is unavailable" body={error} />
      ) : loading && !data ? (
        <GridSkeleton />
      ) : (
        <ProductGrid
          products={data ?? []}
          header={<Text style={[type.small, { paddingHorizontal: space.xl, paddingBottom: space.md }]}>{(data ?? []).length} results for “{q}”</Text>}
          empty={<Message title="No matches" body="Try a different word, or browse the collections." />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: space.xl, marginBottom: space.lg, borderBottomWidth: 1, borderBottomColor: color.ink, height: 48 },
  input: { flex: 1, fontFamily: font.body, fontSize: 16, color: color.ink, height: 48 },
});
