import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, usePalette } from '@/theme';

type Props = {
  title: string;
  /** A short handwritten line under the title. */
  note?: string;
  children?: ReactNode;
  /** Shown on the right of the title row. */
  accessory?: ReactNode;
};

/** The frame of each tab: a title on the wall, and the tab's content below it. */
export function TabScreen({ title, note, children, accessory }: Props) {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={styles.fill}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 14 }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.titleRow}>
        <View style={styles.fill}>
          <Text style={[styles.title, { color: palette.ink }]} accessibilityRole="header">
            {title}
          </Text>
          {note ? <Text style={[styles.note, { color: palette.inkSoft }]}>{note}</Text> : null}
        </View>
        {accessory}
      </View>
      <Animated.View entering={FadeInDown.duration(380)} style={styles.body}>
        {children}
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 28, width: '100%', maxWidth: 640, alignSelf: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { fontFamily: fonts.serif, fontSize: 32, lineHeight: 38, letterSpacing: -0.4 },
  note: { fontFamily: fonts.hand, fontSize: 21, lineHeight: 24, marginTop: 2 },
  body: { flex: 1, marginTop: 18 },
});
