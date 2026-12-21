import { StyleSheet, View, useWindowDimensions } from 'react-native';
import type { BottomTabBarProps } from 'expo-router/tabs';
import { Compass, House, SquarePlus, UserRound } from 'lucide-react-native';
import { LivingRoom } from '@/features/landing/components/LivingRoom';
import { FloorNav, type FloorTab } from './FloorNav';

const TAB_META: Record<string, Omit<FloorTab, 'key'>> = {
  home: { label: 'Home', icon: House },
  explore: { label: 'Explore', icon: Compass },
  create: { label: 'Create', icon: SquarePlus },
  profile: { label: 'Profile', icon: UserRound },
};

/** Floor height (without the home-indicator inset). */
const FLOOR = 76;
/** Furniture height above its legs, in room-scene units (couch back top at 20, legs at 364). */
const FURNITURE_UNITS = 344;

/** Furniture size for the app: a little smaller than on the landing page, to leave room for content. */
export function roomScaleFor(height: number) {
  return Math.min(0.34, Math.max(0.22, height / 3000));
}

/**
 * The app's tab bar is the room itself: the couch and sideboard from the
 * landing page stand at the back, and the floor in front of them is divided
 * into the four tabs.
 */
export function RoomTabBar({ state, descriptors, navigateToTab, insets }: BottomTabBarProps) {
  const { height } = useWindowDimensions();
  const scale = roomScaleFor(height);
  const floorHeight = FLOOR + insets.bottom;
  const base = floorHeight - 8;
  const barHeight = base + FURNITURE_UNITS * scale;

  const tabs: FloorTab[] = state.routes.map((route) => ({
    key: route.name,
    label: TAB_META[route.name]?.label ?? descriptors[route.key]?.options.title ?? route.name,
    icon: TAB_META[route.name]?.icon ?? House,
  }));

  const select = (index: number) => {
    const route = state.routes[index];
    if (route && state.index !== index) navigateToTab(route.key);
  };

  return (
    <View style={[styles.bar, { height: barHeight }]} pointerEvents="box-none">
      <LivingRoom
        scale={scale}
        floorHeight={floorHeight}
        base={base}
        floorContent={<FloorNav tabs={tabs} activeIndex={state.index} onSelect={select} bottomInset={insets.bottom} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { overflow: 'visible', backgroundColor: 'transparent' },
});
