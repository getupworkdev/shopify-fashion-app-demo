import { Image } from 'expo-image';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeOut, LinearTransition } from 'react-native-reanimated';

import { LockIcon } from '@/components/icons';
import { enterAt } from '@/components/motion';
import { Button, Header, Message } from '@/components/ui';
import { formatMoney } from '@/lib/money';
import { useCart } from '@/state/cart';
import { color, font, space, type } from '@/theme';

export default function Bag() {
  const { cart, ready, busy, error, setQuantity, remove, applyCode, removeCodes, clearError } = useCart();
  const [code, setCode] = useState('');
  const lines = cart?.lines.nodes ?? [];

  if (!ready) return <ActivityIndicator style={{ flex: 1 }} color={color.ink} />;

  return (
    <View style={{ flex: 1, backgroundColor: color.ground }}>
      <Header title={<Text style={type.heading}>Your bag</Text>} right={<Text style={[type.small, { textAlign: 'right' }]}>{cart?.totalQuantity === 1 ? '1 item' : `${cart?.totalQuantity ?? 0} items`}</Text>} />
      {lines.length === 0 ? (
        <Message title="Your bag is empty" body="Pieces you add appear here, kept in sync with the store." action="Start shopping" onAction={() => router.push('/shop')} />
      ) : (
        <>
          <ScrollView contentContainerStyle={{ paddingHorizontal: space.xl, paddingBottom: 24, maxWidth: 720, width: '100%', alignSelf: 'center' }}>
            {lines.map((line, i) => (
              <Animated.View key={line.id} entering={enterAt(i)} exiting={FadeOut.duration(200)} layout={LinearTransition} style={styles.line}>
                <Pressable onPress={() => router.push({ pathname: '/product/[handle]', params: { handle: line.merchandise.product.handle } })} accessibilityRole="link" accessibilityLabel={line.merchandise.product.title}>
                  <View style={styles.thumb}>
                    {line.merchandise.image && <Image source={line.merchandise.image.url} alt={line.merchandise.product.title} style={StyleSheet.absoluteFill} contentFit="cover" transition={300} />}
                  </View>
                </Pressable>
                <View style={{ flex: 1, gap: 4 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                    <Text style={[type.body, { flex: 1 }]} numberOfLines={2}>
                      {line.merchandise.product.title}
                    </Text>
                    <Text style={type.body}>{formatMoney(line.cost.totalAmount)}</Text>
                  </View>
                  <Text style={type.small}>{line.merchandise.selectedOptions.filter((o) => o.name !== 'Title').map((o) => o.value).join(' · ')}</Text>
                  {line.quantity > 1 && <Text style={type.small}>{line.quantity} × {formatMoney(line.merchandise.price)}</Text>}
                  <View style={styles.lineActions}>
                    <View style={styles.stepper}>
                      <Pressable onPress={() => setQuantity(line.id, line.quantity - 1)} disabled={busy} accessibilityRole="button" accessibilityLabel="Decrease quantity" style={styles.step}>
                        <Text style={styles.stepText}>−</Text>
                      </Pressable>
                      <Text style={[type.body, { width: 24, textAlign: 'center' }]}>{line.quantity}</Text>
                      <Pressable onPress={() => setQuantity(line.id, line.quantity + 1)} disabled={busy} accessibilityRole="button" accessibilityLabel="Increase quantity" style={styles.step}>
                        <Text style={styles.stepText}>+</Text>
                      </Pressable>
                    </View>
                    <Pressable onPress={() => remove(line.id)} disabled={busy} accessibilityRole="button" hitSlop={10}>
                      <Text style={[type.small, { textDecorationLine: 'underline' }]}>Remove</Text>
                    </Pressable>
                  </View>
                </View>
              </Animated.View>
            ))}

            <View style={{ gap: space.sm, marginTop: space.xl }}>
              <Text style={type.small}>Discount code</Text>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <TextInput
                  value={code}
                  onChangeText={setCode}
                  placeholder="Enter code"
                  placeholderTextColor={color.muted}
                  autoCapitalize="characters"
                  accessibilityLabel="Discount code"
                  style={styles.input}
                />
                <Button label="Apply" variant="outline" onPress={async () => (await applyCode(code)) && setCode('')} style={{ paddingHorizontal: 18, height: 46 }} />
              </View>
              {cart?.discountCodes
                .filter((d) => d.applicable)
                .map((d) => (
                  <Text key={d.code} style={[type.small, { color: color.accent }]} onPress={removeCodes}>
                    {d.code} applied · remove
                  </Text>
                ))}
              {error && (
                <Text style={[type.small, { color: color.danger }]} onPress={clearError}>
                  {error}
                </Text>
              )}
            </View>
          </ScrollView>

          <View style={styles.summary}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={type.body}>Subtotal</Text>
              <Text style={[type.body, { fontFamily: font.semibold }]}>{cart && formatMoney(cart.cost.subtotalAmount)}</Text>
            </View>
            <Text style={type.small}>Shipping, taxes and discounts are calculated at checkout.</Text>
            <Button
              label="Checkout"
              icon={<LockIcon color={color.inverse} />}
              loading={busy}
              onPress={() => cart && WebBrowser.openBrowserAsync(cart.checkoutUrl, { presentationStyle: WebBrowser.WebBrowserPresentationStyle.PAGE_SHEET })}
            />
            <Text style={[type.small, { textAlign: 'center' }]}>Secure checkout by Shopify</Text>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', gap: 14, paddingVertical: space.lg, borderBottomWidth: 1, borderBottomColor: color.line },
  thumb: { width: 96, height: 120, backgroundColor: color.tile, overflow: 'hidden' },
  lineActions: { marginTop: 'auto', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  stepper: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: color.border },
  step: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  stepText: { fontFamily: font.body, fontSize: 18, color: color.ink },
  input: { flex: 1, height: 46, borderWidth: 1, borderColor: color.border, paddingHorizontal: 12, fontFamily: font.body, fontSize: 14, color: color.ink },
  summary: { paddingHorizontal: space.xl, paddingTop: space.lg, paddingBottom: space.lg, gap: 10, borderTopWidth: 1, borderTopColor: color.line, backgroundColor: color.ground },
});
