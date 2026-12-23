import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { CirclePlus, House, User, Users, type LucideIcon } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { ComponentProps } from 'react';
import type { Tabs } from 'expo-router';
import { Floor } from '@/components/room/Floor';
import { fonts } from '@/theme';
// The same floor height as the landing page (single source of truth).
import { APP_LAYOUT, layoutRoom } from '../../../../../frontend/src/components/Landing/roomLayout';

/** Height of the floor tab bar, safe area included. Shared with the furniture standing on it. */
export function useTabFloorHeight() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const layout = layoutRoom(width, height - insets.top - insets.bottom, APP_LAYOUT);
  return { floorHeight: Math.max(64, layout.floorHeight) + insets.bottom, layout };
}

type BottomTabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

export const TABS: { name: string; label: string; icon: LucideIcon }[] = [
  { name: 'home', label: 'Home', icon: House },
  { name: 'create', label: 'Create', icon: CirclePlus },
  { name: 'friends', label: 'Friends', icon: Users },
  { name: 'profile', label: 'Profile', icon: User },
];

const ON = '#fff7ec';
const OFF = 'rgba(255, 240, 222, 0.62)';

/**
 * The tab bar is the landing page's wooden floor, split into four boards:
 * Home, Create, Friends and Profile. The chosen board is lit and underlined.
 */
export function FloorTabBar({ state, navigateToTab }: BottomTabBarProps) {
  const { floorHeight } = useTabFloorHeight();
  const insets = useSafeAreaInsets();

  return (
    <View style={{ height: floorHeight }}>
      <Floor height={floorHeight} sections={TABS.length}>
        <View style={[styles.row, { paddingBottom: insets.bottom }]}>
          {state.routes.map((route, index) => {
            const tab = TABS.find((t) => t.name === route.name);
            if (!tab) return null;
            const focused = state.index === index;
            const Icon = tab.icon;
            return (
              <Pressable
                key={route.key}
                onPress={() => !focused && navigateToTab(route.key)}
                accessibilityRole="tab"
                accessibilityState={{ selected: focused }}
                accessibilityLabel={tab.label}
                style={({ pressed }) => [styles.tab, pressed && { opacity: 0.7 }]}
                testID={`tab-${tab.name}`}
              >
                {focused && <View style={styles.glow} />}
                <Icon size={24} color={focused ? ON : OFF} strokeWidth={focused ? 2.3 : 1.9} />
                <Text style={[styles.label, { color: focused ? ON : OFF, fontFamily: focused ? fonts.sansSemiBold : fonts.sansMedium }]}>{tab.label}</Text>
                <View style={[styles.mark, { opacity: focused ? 1 : 0 }]} />
              </Pressable>
            );
          })}
        </View>
      </Floor>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, flexDirection: 'row' },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4, paddingTop: 6 },
  glow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 214, 160, 0.12)',
  },
  label: { fontSize: 11.5, letterSpacing: 0.3 },
  mark: { width: 18, height: 2.5, borderRadius: 2, backgroundColor: '#e4502a', marginTop: 2 },
});
