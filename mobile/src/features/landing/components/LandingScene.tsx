import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SampleWall } from '@/components/room/SampleWall';
import { Vignette as VignetteLayer, WallSurface } from '@/components/room/WallSurface';
import { useRoomStore } from '@/store/room.store';
import { IntroCard } from './IntroCard';
import { LivingRoom } from './LivingRoom';

/** How far the couch back rises above the bottom of the screen, in room-scene units (as on the web). */
const COUCH_TOP = 433;
/** Height of the floor in front of the furniture on phones, in points (room for tabs). */
const FLOOR_MIN = 76;

/**
 * The web landing page, rebuilt with native components: the slowly scrolling
 * sample wall, the living room in front of it and the welcome card. The
 * sizing rules match the web's useWallFit (Landing.jsx), phone layout.
 */
export function LandingScene() {
  const { width: w, height: h } = useWindowDimensions();
  const lampOn = useRoomStore((state) => state.lampOn);
  const roomScale = Math.min(0.6, h / 1500, Math.max(0.3, w / 2400));
  const insets = useSafeAreaInsets();
  // The wall starts below the status bar / notch, with a little bare wall above it.
  const pad = insets.top + Math.round(Math.min(38, Math.max(26, h * 0.024 + 10)));
  // The floor is taller than on the web (at least FLOOR_MIN above the home indicator), so the
  // tabs can sit on it later. The furniture moves up with it; the wall keeps its size
  // (its lowest photos just sit a little further behind the couch).
  const floorHeight = Math.max(120 * roomScale, FLOOR_MIN) + insets.bottom;
  const lift = floorHeight - 120 * roomScale;
  const wallBottom = h - COUCH_TOP * roomScale - Math.max(16, h * 0.035);
  const wide = w >= 640;

  return (
    <WallSurface vignette={false}>
      <SampleWall width={w} top={pad} height={wallBottom - pad} dimmed={lampOn} />
      <VignetteLayer />
      <LivingRoom scale={roomScale} floorHeight={floorHeight} base={89 * roomScale + lift} />
      <View pointerEvents="box-none" style={[styles.center, { paddingBottom: 300 * roomScale + lift }]}>
        <IntroCard wide={wide} />
      </View>
    </WallSurface>
  );
}


const styles = StyleSheet.create({
  center: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
});
