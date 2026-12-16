import { Tabs } from 'expo-router';
import { Text, View } from 'react-native';

import { BagIcon, GridIcon, HeartIcon, HomeIcon, SearchIcon } from '@/components/icons';
import { useCart } from '@/state/cart';
import { color, font } from '@/theme';

function BagTabIcon({ tint }: { tint: string }) {
  const { cart } = useCart();
  const n = cart?.totalQuantity ?? 0;
  return (
    <View>
      <BagIcon color={tint} size={20} />
      {n > 0 && (
        <View style={{ position: 'absolute', top: -4, right: -8, minWidth: 15, height: 15, borderRadius: 8, backgroundColor: color.ink, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 }}>
          <Text style={{ color: color.inverse, fontFamily: font.semibold, fontSize: 9 }}>{n}</Text>
        </View>
      )}
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: color.ink,
        tabBarInactiveTintColor: color.muted,
        tabBarStyle: { backgroundColor: color.ground, borderTopColor: color.line },
        tabBarLabelStyle: { fontFamily: font.body, fontSize: 10 },
        sceneStyle: { backgroundColor: color.ground },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: ({ color: c }) => <HomeIcon color={String(c)} size={20} /> }} />
      <Tabs.Screen name="shop" options={{ title: 'Shop', tabBarIcon: ({ color: c }) => <GridIcon color={String(c)} size={20} /> }} />
      <Tabs.Screen name="search" options={{ title: 'Search', tabBarIcon: ({ color: c }) => <SearchIcon color={String(c)} size={20} /> }} />
      <Tabs.Screen name="wishlist" options={{ title: 'Wishlist', tabBarIcon: ({ color: c }) => <HeartIcon color={String(c)} size={20} /> }} />
      <Tabs.Screen name="bag" options={{ title: 'Bag', tabBarIcon: ({ color: c }) => <BagTabIcon tint={String(c)} /> }} />
    </Tabs>
  );
}
