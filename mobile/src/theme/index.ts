import { createContext, createElement, useContext, type ReactNode } from 'react';
import { useRoomStore } from '@/store/room.store';
import { darkPalette, lightPalette, whitePalette, type Palette } from './colors';

export * from './colors';
export * from './spacing';
export * from './typography';

const FixedPalette = createContext<Palette | null>(null);

/**
 * The current palette. Inside <WhiteTheme> (every screen but the landing page)
 * it is the plain white one; on the landing page it follows the lamp:
 * daylight, or evening when the lamp is on.
 */
export function usePalette(): Palette {
  const fixed = useContext(FixedPalette);
  const lampOn = useRoomStore((state) => state.lampOn);
  return fixed ?? (lampOn ? darkPalette : lightPalette);
}

/** Gives everything inside the app's white look, whatever the landing page's lamp is doing. */
export function WhiteTheme({ children }: { children: ReactNode }) {
  return createElement(FixedPalette.Provider, { value: whitePalette }, children);
}
