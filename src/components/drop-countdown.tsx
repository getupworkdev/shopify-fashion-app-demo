import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeOutUp } from 'react-native-reanimated';

import { nextDrop, remaining, two } from '@/lib/countdown';
import { readJson, writeJson } from '@/state/storage';
import { font, space } from '@/theme';
import { PressableScale, usePop } from './motion';

const KEY = 'drop:notify';

/** One two-digit unit. When the value changes, the old number lifts out and the new one rises in. */
function Unit({ value, label }: { value: number; label: string }) {
  const text = two(value);
  return (
    <View style={styles.unit} accessibilityLabel={`${value} ${label}`}>
      <View style={styles.window}>
        <Animated.Text key={text} entering={FadeInDown.duration(260)} exiting={FadeOutUp.duration(200)} style={styles.digits}>
          {text}
        </Animated.Text>
      </View>
      <Text style={styles.unitLabel}>{label}</Text>
    </View>
  );
}

/**
 * Limited-release countdown. Here the time is a stand-in (next Friday, 19:00). In
 * production it is a date on a Shopify collection, and "Notify me" registers the
 * device for a push when the drop opens.
 */
export function DropCountdown() {
  const target = useMemo(() => nextDrop(new Date()), []);
  const [now, setNow] = useState(() => new Date());
  const [notify, setNotify] = useState(false);
  const pop = usePop(notify ? 'on' : 0, 1.08);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    readJson<boolean>(KEY, false).then(setNotify);
    return () => clearInterval(t);
  }, []);

  const r = remaining(target, now);

  return (
    <View style={styles.box}>
      <Text style={styles.eyebrow}>Next drop · Limited release</Text>
      <Text style={styles.title}>{r.live ? 'The drop is live' : 'Opens Friday, 19:00'}</Text>
      <View style={styles.row}>
        <Unit value={r.days} label="days" />
        <Text style={styles.colon}>:</Text>
        <Unit value={r.hours} label="hrs" />
        <Text style={styles.colon}>:</Text>
        <Unit value={r.minutes} label="min" />
        <Text style={styles.colon}>:</Text>
        <Unit value={r.seconds} label="sec" />
      </View>
      <Animated.View style={pop}>
        <PressableScale
          onPress={() => {
            setNotify(!notify);
            writeJson(KEY, !notify);
          }}
          accessibilityRole="switch"
          accessibilityState={{ checked: notify }}
          accessibilityLabel="Notify me when the drop opens"
          style={[styles.button, notify && styles.buttonOn]}>
          <Text style={[styles.buttonText, notify && { color: '#141312' }]}>{notify ? "You're on the list" : 'Notify me'}</Text>
        </PressableScale>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { marginHorizontal: space.xl, marginTop: space.xxl, padding: space.xl, backgroundColor: '#141312', gap: 10, alignItems: 'center' },
  eyebrow: { fontFamily: font.medium, fontSize: 11, letterSpacing: 2.2, textTransform: 'uppercase', color: '#E3C28F' },
  title: { fontFamily: font.display, fontSize: 26, color: '#F7F5F1' },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginVertical: 6 },
  unit: { alignItems: 'center', gap: 4, width: 54 },
  window: { height: 44, overflow: 'hidden', justifyContent: 'center' },
  digits: { fontFamily: font.display, fontSize: 38, lineHeight: 44, color: '#F7F5F1', fontVariant: ['tabular-nums'] },
  unitLabel: { fontFamily: font.body, fontSize: 10, letterSpacing: 1.4, textTransform: 'uppercase', color: '#C9C2B8' },
  colon: { fontFamily: font.display, fontSize: 30, lineHeight: 42, color: '#8A847B' },
  button: { height: 46, paddingHorizontal: 26, borderWidth: 1, borderColor: '#F7F5F1', justifyContent: 'center', marginTop: 4 },
  buttonOn: { backgroundColor: '#F7F5F1' },
  buttonText: { fontFamily: font.medium, fontSize: 12, letterSpacing: 2, textTransform: 'uppercase', color: '#F7F5F1' },
});
