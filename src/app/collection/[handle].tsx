import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { FilterIcon } from '@/components/icons';
import { GridSkeleton, ProductGrid } from '@/components/product-grid';
import { Sheet } from '@/components/sheet';
import { Button, Chip, Header, Message } from '@/components/ui';
import { activeFilterCount, collectOptions, emptyFilters, sortLabels, toggleValue, type FilterState } from '@/lib/catalog';
import { getCollection } from '@/lib/shopify/api';
import type { ProductSummary, SortKey } from '@/lib/shopify/types';
import { useQuery } from '@/lib/use-query';
import { color, font, space, type } from '@/theme';

export default function CollectionScreen() {
  const { handle } = useLocalSearchParams<{ handle: string }>();
  const [filters, setFilters] = useState<FilterState>(emptyFilters);
  const [draft, setDraft] = useState<FilterState>(emptyFilters);
  const [sort, setSort] = useState<SortKey>('featured');
  const [sheet, setSheet] = useState<'filter' | 'sort' | null>(null);

  const { data, error, loading, reload } = useQuery(() => getCollection(handle, filters, sort), [handle, filters, sort]);
  // Filter choices come from the unfiltered collection, so options never vanish as you select.
  const all = useQuery(() => getCollection(handle, emptyFilters, 'featured'), [handle]);
  const options = useMemo(() => collectOptions(all.data?.products ?? ([] as ProductSummary[])), [all.data]);
  const count = activeFilterCount(filters);

  const header = (
    <View style={{ paddingBottom: space.md }}>
      <View style={{ paddingHorizontal: space.xl, gap: 4 }}>
        <Text style={type.title}>{data?.collection.title ?? all.data?.collection.title ?? ' '}</Text>
        <Text style={type.small}>{loading ? 'Loading…' : `${data?.products.length ?? 0} pieces`}</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: space.xl, paddingTop: space.lg }}>
        <Chip
          label={count ? `Filter (${count})` : 'Filter'}
          selected={count > 0}
          icon={<FilterIcon color={count ? color.inverse : color.ink} />}
          onPress={() => {
            setDraft(filters);
            setSheet('filter');
          }}
        />
        <Chip label={`Sort: ${sortLabels[sort]}`} onPress={() => setSheet('sort')} />
        {Object.entries(filters.options).flatMap(([name, values]) =>
          values.map((v) => <Chip key={name + v} label={`${v}  ×`} onPress={() => setFilters(toggleValue(filters, name, v))} />),
        )}
        {filters.inStockOnly && <Chip label="In stock  ×" onPress={() => setFilters({ ...filters, inStockOnly: false })} />}
      </ScrollView>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: color.ground }}>
      <Header back />
      {error ? (
        <Message title="We couldn't load this collection" body={error} action="Try again" onAction={reload} />
      ) : loading && !data ? (
        <View>
          {header}
          <GridSkeleton />
        </View>
      ) : !data ? (
        <Message title="Collection not found" />
      ) : (
        <ProductGrid
          products={data.products}
          header={header}
          refreshing={loading}
          onRefresh={reload}
          empty={<Message title="Nothing matches" body="Try removing a filter." action="Clear filters" onAction={() => setFilters(emptyFilters)} />}
        />
      )}

      <Sheet
        visible={sheet === 'filter'}
        title="Filter"
        onClose={() => setSheet(null)}
        footer={
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Button label="Clear" variant="outline" onPress={() => setDraft(emptyFilters)} style={{ flex: 1 }} />
            <Button
              label="Show results"
              onPress={() => {
                setFilters(draft);
                setSheet(null);
              }}
              style={{ flex: 2 }}
            />
          </View>
        }>
        <Pressable
          onPress={() => setDraft({ ...draft, inStockOnly: !draft.inStockOnly })}
          accessibilityRole="switch"
          accessibilityState={{ checked: draft.inStockOnly }}
          style={styles.toggleRow}>
          <Text style={type.body}>In stock only</Text>
          <View style={[styles.toggle, draft.inStockOnly && { backgroundColor: color.ink }]}>
            <View style={[styles.knob, draft.inStockOnly && { transform: [{ translateX: 18 }] }]} />
          </View>
        </Pressable>
        {options.map((o) => (
          <View key={o.name} style={{ gap: space.md }}>
            <Text style={type.eyebrow}>{o.name}</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {o.values.map((v) => (
                <Chip
                  key={v.value}
                  label={v.value}
                  selected={draft.options[o.name]?.includes(v.value)}
                  onPress={() => setDraft(toggleValue(draft, o.name, v.value))}
                  icon={v.swatch ? <View style={[styles.dot, { backgroundColor: v.swatch }]} /> : undefined}
                />
              ))}
            </View>
          </View>
        ))}
      </Sheet>

      <Sheet visible={sheet === 'sort'} title="Sort by" onClose={() => setSheet(null)}>
        {(Object.keys(sortLabels) as SortKey[]).map((k) => (
          <Pressable
            key={k}
            onPress={() => {
              setSort(k);
              setSheet(null);
            }}
            accessibilityRole="radio"
            accessibilityState={{ checked: sort === k }}
            style={styles.sortRow}>
            <Text style={[type.body, sort === k && { fontFamily: font.semibold }]}>{sortLabels[k]}</Text>
            {sort === k && <View style={styles.check} />}
          </Pressable>
        ))}
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 44 },
  toggle: { width: 42, height: 24, borderRadius: 12, backgroundColor: color.border, padding: 3 },
  knob: { width: 18, height: 18, borderRadius: 9, backgroundColor: color.ground },
  dot: { width: 12, height: 12, borderRadius: 6, borderWidth: StyleSheet.hairlineWidth, borderColor: color.border },
  sortRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 48, borderBottomWidth: 1, borderBottomColor: color.line },
  check: { width: 8, height: 8, borderRadius: 4, backgroundColor: color.ink },
});
