import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Couch } from '@/components/room/Couch';
import { Floor } from '@/components/room/Floor';
import { Sideboard } from '@/components/room/Sideboard';
import { useRoomStore } from '@/store/room.store';
import { usePalette } from '@/theme';

type Props = {
  /** Furniture size (the web's --room-scale). */
  scale: number;
  /** Height of the floor in points. */
  floorHeight: number;
  /** Where the furniture's legs stand, in points above the bottom of the screen. */
  base: number;
  /** Distance of the sideboard from the right edge. */
  sideboardRight?: number;
  /** What sits on the floor (the tab navigation, in the app). */
  floorContent?: ReactNode;
  /** How much of the couch is hidden past the left edge, in scene units. */
  couchCut?: number;
};

/**
 * The living room in front of the wall: floor, couch and sideboard with the
 * lamp that switches day and evening. Shared by the landing page and the
 * signed-in app, so both are the same place.
 */
export function LivingRoom({ scale, floorHeight, base, sideboardRight = 16, floorContent, couchCut }: Props) {
  const lampOn = useRoomStore((state) => state.lampOn);
  const toggleLamp = useRoomStore((state) => state.toggleLamp);
  const palette = usePalette();
  return (
    <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
      <Floor height={floorHeight}>{floorContent}</Floor>
      <Couch scale={scale} base={base} brightness={palette.roomBrightness} cut={couchCut} />
      <Sideboard scale={scale} base={base} right={sideboardRight} lampOn={lampOn} onToggleLamp={toggleLamp} />
    </View>
  );
}
