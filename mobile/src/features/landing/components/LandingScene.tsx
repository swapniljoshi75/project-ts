import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SampleWall, type Wall } from '@/components/room/SampleWall';
// The same layout rules as the web landing page (single source of truth).
import { APP_LAYOUT, layoutRoom } from '../../../../../src/components/Landing/roomLayout';
import { Vignette as VignetteLayer, WallSurface } from '@/components/room/WallSurface';
import { useRoomStore } from '@/store/room.store';
import { IntroCard } from './IntroCard';
import { LivingRoom } from './LivingRoom';

/**
 * The web landing page, rebuilt with native components: the slowly scrolling
 * sample wall, the living room in front of it and the welcome card. Sizes come
 * from layoutRoom, the same function the web page uses, so the phone view of
 * the web and the app match. The app only adds the safe areas (status bar,
 * notch, home indicator) above and below.
 */
export function LandingScene() {
  const { width: w, height: h } = useWindowDimensions();
  const lampOn = useRoomStore((state) => state.lampOn);
  const insets = useSafeAreaInsets();
  const layout = layoutRoom(w, h - insets.top - insets.bottom, APP_LAYOUT as Parameters<typeof layoutRoom>[2]);
  const { roomScale, roomScaleY, floorLift } = layout;
  const lift = floorLift + insets.bottom;
  const wide = w >= 640;

  return (
    <WallSurface vignette={false}>
      <SampleWall
        width={w}
        wall={layout.wall as unknown as Wall}
        scale={layout.scale}
        copies={layout.copies}
        top={insets.top + layout.pad}
        dimmed={lampOn}
      />
      <VignetteLayer />
      <LivingRoom
        scale={roomScale}
        stretchY={roomScaleY / roomScale}
        floorHeight={layout.floorHeight + insets.bottom}
        base={89 * roomScaleY + lift}
      />
      <View pointerEvents="box-none" style={[styles.center, { paddingTop: insets.top, paddingBottom: 300 * roomScaleY + lift }]}>
        <IntroCard wide={wide} />
      </View>
    </WallSurface>
  );
}

const styles = StyleSheet.create({
  center: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
});
