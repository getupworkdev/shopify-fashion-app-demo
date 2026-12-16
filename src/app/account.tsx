import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { enterAt } from '@/components/motion';
import { Button, Header } from '@/components/ui';
import { customerAccountConfig } from '@/lib/customer-account';
import { color, space, type } from '@/theme';

const STEPS = [
  ['Sign in', 'Shopify Customer Account API, OAuth 2.0 with PKCE. The customer signs in on Shopify’s own page; the app never sees a password.'],
  ['Tokens', 'Access and refresh tokens are kept in the iOS Keychain and Android Keystore (expo-secure-store), never in plain storage.'],
  ['Orders', 'Order history, order details and fulfilment status with tracking numbers come from the same API.'],
  ['Addresses', 'Saved addresses are read and edited on the customer’s Shopify record.'],
  ['Wishlist', 'Moves from the device to a customer metafield at sign-in, so it follows the customer.'],
  ['Account deletion', 'In-app request, as Apple requires wherever accounts can be created (guideline 5.1.1).'],
];

export default function Account() {
  const configured = customerAccountConfig() !== null;
  return (
    <View style={{ flex: 1, backgroundColor: color.ground }}>
      <Header back title={<Text style={type.heading}>Account</Text>} />
      <ScrollView contentContainerStyle={{ padding: space.xl, gap: space.lg, maxWidth: 720, width: '100%', alignSelf: 'center' }}>
        <View style={styles.notice}>
          <Text style={type.eyebrow}>{configured ? 'Ready' : 'Needs a real store'}</Text>
          <Text style={type.body}>
            {configured
              ? 'Customer accounts are configured for this store.'
              : 'Customer accounts need a real Shopify store with new customer accounts turned on, so they are not available on the public demo catalogue. The sign-in flow is implemented in src/lib/customer-account.ts and covered by tests.'}
          </Text>
        </View>
        <Button label="Preview order tracking" variant="outline" onPress={() => router.push('/order')} />
        {STEPS.map(([title, body], i) => (
          <Animated.View key={title} entering={enterAt(i)} style={styles.row}>
            <Text style={[type.heading, { fontSize: 20 }]}>{title}</Text>
            <Text style={type.small}>{body}</Text>
          </Animated.View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  notice: { backgroundColor: color.surface, padding: space.lg, gap: 6 },
  row: { gap: 4, paddingBottom: space.lg, borderBottomWidth: 1, borderBottomColor: color.line },
});
