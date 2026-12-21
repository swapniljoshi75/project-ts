import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { fonts, radius, shadows, usePalette } from '@/theme';

type Option<T extends string> = { value: T; label: string };

type Props<T extends string> = {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel?: string;
};

/** Two or three choices with a paper "thumb" that slides to the selected one. */
export function SegmentedControl<T extends string>({ options, value, onChange, accessibilityLabel }: Props<T>) {
  const palette = usePalette();
  const [width, setWidth] = useState(0);
  const index = Math.max(0, options.findIndex((option) => option.value === value));
  const segment = width / options.length;
  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: withSpring(index * segment, { damping: 20, stiffness: 220 }) }] }), [index, segment]);

  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      onLayout={(event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width - 8)}
      style={[styles.track, { backgroundColor: palette.mode === 'light' ? '#f1e9de' : '#1d1612' }]}
    >
      {width > 0 && <Animated.View style={[styles.thumb, { width: segment, backgroundColor: palette.card }, thumb]} />}
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => {
              if (selected) return;
              Haptics.selectionAsync().catch(() => undefined);
              onChange(option.value);
            }}
            style={styles.segment}
          >
            <Text style={[styles.label, { color: selected ? palette.ink : palette.inkSoft }]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: 'row', borderRadius: radius.pill, padding: 4 },
  thumb: { position: 'absolute', top: 4, bottom: 4, left: 4, borderRadius: radius.pill, ...shadows.soft, shadowOpacity: 0.1 },
  segment: { flex: 1, minHeight: 42, alignItems: 'center', justifyContent: 'center' },
  label: { fontFamily: fonts.sansSemiBold, fontSize: 14 },
});
