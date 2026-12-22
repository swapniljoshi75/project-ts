import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Logo } from '@/components/brand/Logo';
import { SampleWall, type Wall } from '@/components/room/SampleWall';
// The same layout rules as the web landing page (single source of truth).
import { layoutRoom } from '../../../../../frontend/src/components/Landing/roomLayout';
import { Vignette as VignetteLayer, WallSurface } from '@/components/room/WallSurface';
import { useRoomStore } from '@/store/room.store';
import { FloorSignIn, IntroCard, WallHeading } from './IntroCard';
import { LivingRoom } from './LivingRoom';

/**
 * The landing page, built with native components from the same layout rules
 * as the web (layoutRoom). Phones and tablets stack it: the logo on top, the
 * slowly scrolling photo wall, the heading on the bare wall, the living room,
 * and the Google button on the floor. Wide screens use the welcome card. The
 * app only adds the safe areas (status bar, notch, home indicator).
 */
export function LandingScene() {
  const { width: w, height: h } = useWindowDimensions();
  const lampOn = useRoomStore((state) => state.lampOn);
  const insets = useSafeAreaInsets();
  const layout = layoutRoom(w, h - insets.top - insets.bottom);
  const { roomScale, floorLift } = layout;
  const lift = floorLift + insets.bottom;
  const floorHeight = layout.floorHeight + insets.bottom;

  return (
    <WallSurface vignette={false}>
      {layout.stacked ? (
        <Animated.View entering={FadeInDown.duration(600).delay(150)} style={[styles.logo, { top: insets.top + layout.logoTop }]}>
          <Logo size={layout.tablet ? 80 : 54} />
        </Animated.View>
      ) : null}
      <SampleWall
        width={w}
        wall={layout.wall as unknown as Wall}
        scale={layout.scale}
        copies={layout.copies}
        top={insets.top + layout.pad}
        dimmed={lampOn}
      />
      <VignetteLayer />
      {layout.stacked ? (
        <View pointerEvents="none" style={[styles.heading, { top: insets.top + layout.headingTop, height: layout.headingHeight }]}>
          <WallHeading wide={layout.tablet} />
        </View>
      ) : null}
      <LivingRoom
        scale={roomScale}
        floorHeight={floorHeight}
        base={89 * roomScale + lift}
        couchCut={layout.couchCut}
        floorContent={
          layout.stacked ? (
            <View pointerEvents="box-none" style={[styles.floor, { paddingBottom: insets.bottom }]}>
              <FloorSignIn />
            </View>
          ) : undefined
        }
      />
      {layout.stacked ? null : (
        <View
          pointerEvents="box-none"
          style={[styles.center, { paddingTop: insets.top, paddingBottom: layout.cardBottom + insets.bottom }]}
        >
          <IntroCard wide />
        </View>
      )}
    </WallSurface>
  );
}

const styles = StyleSheet.create({
  logo: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  heading: { position: 'absolute', left: 24, right: 24, justifyContent: 'center' },
  floor: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  center: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
});
