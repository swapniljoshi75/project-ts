import { useEffect, useState, type ComponentType } from 'react';
import { StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { PressableScale } from '@/components/common/PressableScale';
import { brand, fonts, usePalette } from '@/theme';

export type FloorTab = {
  key: string;
  label: string;
  icon: ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
};

type Props = {
  tabs: FloorTab[];
  activeIndex: number;
  onSelect: (index: number) => void;
  /** Space kept clear at the bottom (home indicator). */
  bottomInset: number;
};

const SPRING = { damping: 18, stiffness: 180, mass: 0.9 };

/**
 * The floor of the room, split into four areas, one per tab. The selected
 * area gets a round woven rug that slides across the floorboards to it.
 */
export function FloorNav({ tabs, activeIndex, onSelect, bottomInset }: Props) {
  const palette = usePalette();
  const [width, setWidth] = useState(0);
  const zone = width / tabs.length;
  const x = useSharedValue(0);
  const first = useSharedValue(true);

  useEffect(() => {
    if (!zone) return;
    if (first.value) {
      x.value = activeIndex * zone;
      first.value = false;
    } else {
      x.value = withSpring(activeIndex * zone, SPRING);
    }
  }, [activeIndex, zone, x, first]);

  const rugStyle = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const evening = palette.mode === 'dark';

  return (
    <View
      style={[styles.root, { paddingBottom: bottomInset }]}
      onLayout={(event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width)}
      accessibilityRole="tablist"
    >
      {/* Four floor areas: alternate boards a touch darker, with a groove between areas. */}
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {tabs.map((tab, i) => (
          <View key={tab.key} style={[styles.area, { left: i * zone, width: zone }, i % 2 === 1 && styles.areaAlt]}>
            {i > 0 && <View style={styles.groove} />}
          </View>
        ))}
      </View>

      {/* The rug under the selected area. */}
      {zone > 0 && (
        <Animated.View pointerEvents="none" style={[styles.rugWrap, { width: zone, bottom: bottomInset }, rugStyle]}>
          <Svg width="100%" height="100%" viewBox="0 0 100 60" preserveAspectRatio="none">
            <Defs>
              <RadialGradient id="rugShadow" cx="50%" cy="50%" r="50%">
                <Stop offset="0.6" stopColor="#1e0f05" stopOpacity={0.45} />
                <Stop offset="1" stopColor="#1e0f05" stopOpacity={0} />
              </RadialGradient>
              <RadialGradient id="rugFill" cx="50%" cy="40%" r="60%">
                <Stop offset="0" stopColor={evening ? '#f3dfc0' : '#fbf6ee'} />
                <Stop offset="1" stopColor={evening ? '#d9c09b' : '#eadfce'} />
              </RadialGradient>
            </Defs>
            <Ellipse cx={50} cy={33} rx={47} ry={26} fill="url(#rugShadow)" />
            <Ellipse cx={50} cy={30} rx={43} ry={24} fill="url(#rugFill)" />
            <Ellipse cx={50} cy={30} rx={37} ry={19} fill="none" stroke={brand.accent} strokeOpacity={0.55} strokeWidth={1.2} strokeDasharray="2.4 2.2" />
            <Ellipse cx={50} cy={30} rx={41} ry={22.4} fill="none" stroke="#c9b79c" strokeWidth={0.7} />
          </Svg>
        </Animated.View>
      )}

      {tabs.map((tab, i) => {
        const active = i === activeIndex;
        const Icon = tab.icon;
        return (
          <PressableScale
            key={tab.key}
            pressedScale={0.9}
            onPress={() => {
              if (!active) Haptics.selectionAsync().catch(() => undefined);
              onSelect(i);
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={tab.label}
            style={styles.zone}
            testID={`tab-${tab.key}`}
          >
            <Icon size={22} color={active ? brand.accent : 'rgba(255, 240, 222, 0.82)'} strokeWidth={active ? 2.4 : 2} />
            <Text style={[styles.label, active ? styles.labelActive : styles.labelIdle]} numberOfLines={1}>
              {tab.label}
            </Text>
          </PressableScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { ...StyleSheet.absoluteFill, flexDirection: 'row' },
  area: { position: 'absolute', top: 0, bottom: 0 },
  areaAlt: { backgroundColor: 'rgba(40, 18, 4, 0.07)' },
  groove: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 2,
    borderLeftWidth: 1,
    borderLeftColor: 'rgba(40, 18, 4, 0.35)',
    borderRightWidth: 1,
    borderRightColor: 'rgba(255, 220, 180, 0.12)',
  },
  rugWrap: { position: 'absolute', left: 0, top: 4, paddingHorizontal: 4 },
  zone: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3, paddingTop: 6, minHeight: 48 },
  label: { fontFamily: fonts.sansSemiBold, fontSize: 11.5, letterSpacing: 0.3 },
  labelActive: { color: '#2b2420' },
  labelIdle: { color: 'rgba(255, 240, 222, 0.82)' },
});
