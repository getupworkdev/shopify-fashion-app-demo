import AsyncStorage from '@react-native-async-storage/async-storage';

/** Small wrapper so a storage failure never takes the shop down with it. */
export async function readJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export async function writeJson(key: string, value: unknown) {
  try {
    if (value == null) await AsyncStorage.removeItem(key);
    else await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Not fatal: the cart lives in Shopify, this only remembers its id.
  }
}
