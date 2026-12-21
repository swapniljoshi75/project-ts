import { useRoomStore } from '@/store/room.store';
import { darkPalette, lightPalette, type Palette } from './colors';

export * from './colors';
export * from './spacing';
export * from './typography';

/** The current palette: daylight, or evening when the lamp is on. */
export function usePalette(): Palette {
  const lampOn = useRoomStore((state) => state.lampOn);
  return lampOn ? darkPalette : lightPalette;
}
