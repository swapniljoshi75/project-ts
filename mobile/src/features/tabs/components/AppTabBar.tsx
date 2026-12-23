import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Tabs } from 'expo-router';
import { CirclePlus, House, User, Users, type LucideIcon } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { brand, fonts, usePalette } from '@/theme';

type BottomTabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

export const TABS: { name: string; label: string; icon: LucideIcon }[] = [
  { name: 'home', label: 'Home', icon: House },
  { name: 'create', label: 'Create', icon: CirclePlus },
  { name: 'friends', label: 'Friends', icon: Users },
  { name: 'profile', label: 'Profile', icon: User },
];

/** Height of the bar above the safe area. */
export const TAB_BAR_HEIGHT = 60;

/**
 * The bottom tab bar: white in daylight, charcoal in the evening (lamp on),
 * with a hairline on top. The active tab is in the
 * brand colour.
 */
export function AppTabBar({ state, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const palette = usePalette();
  const dark = palette.mode === 'dark';
  return (
    <View
      style={[
        styles.bar,
        {
          height: TAB_BAR_HEIGHT + insets.bottom,
          paddingBottom: insets.bottom,
          backgroundColor: dark ? '#222428' : '#ffffff',
          borderTopColor: dark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(43, 36, 32, 0.12)',
        },
      ]}
    >
      {state.routes.map((route, index) => {
        const tab = TABS.find((t) => t.name === route.name);
        if (!tab) return null;
        const focused = state.index === index;
        const color = focused ? brand.accent : palette.inkSoft;
        const Icon = tab.icon;
        return (
          <Pressable
            key={route.key}
            onPress={() => !focused && navigateToTab(route.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={tab.label}
            style={({ pressed }) => [styles.tab, pressed && { opacity: 0.6 }]}
            testID={`tab-${tab.name}`}
          >
            <Icon size={24} color={color} strokeWidth={focused ? 2.3 : 1.9} />
            <Text style={[styles.label, { color, fontFamily: focused ? fonts.sansSemiBold : fonts.sansMedium }]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3, paddingTop: 6 },
  label: { fontSize: 11.5, letterSpacing: 0.2 },
});
