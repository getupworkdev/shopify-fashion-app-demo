import { CormorantGaramond_400Regular_Italic, CormorantGaramond_500Medium } from '@expo-google-fonts/cormorant-garamond';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Intro } from '@/components/intro';
import { CartProvider } from '@/state/cart';
import { WishlistProvider } from '@/state/wishlist';
import { color } from '@/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded] = useFonts({
    CormorantGaramond_500Medium,
    CormorantGaramond_400Regular_Italic,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync();
  }, [loaded]);

  if (!loaded) return null;

  return (
    <SafeAreaProvider>
      <CartProvider>
        <WishlistProvider>
          <StatusBar style="dark" />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.ground }, animation: 'slide_from_right' }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="product/[handle]" options={{ animation: 'fade_from_bottom' }} />
            <Stack.Screen name="collection/[handle]" />
            <Stack.Screen name="account" />
            <Stack.Screen name="order" />
            <Stack.Screen name="lookbook" options={{ animation: 'fade' }} />
          </Stack>
          <Intro />
        </WishlistProvider>
      </CartProvider>
    </SafeAreaProvider>
  );
}
