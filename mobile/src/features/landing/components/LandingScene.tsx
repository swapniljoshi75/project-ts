import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { SampleWall } from '@/components/room/SampleWall';
import { Vignette as VignetteLayer, WallSurface } from '@/components/room/WallSurface';
import { useRoomStore } from '@/store/room.store';
import { IntroCard } from './IntroCard';
import { LivingRoom } from './LivingRoom';

/** How far the couch back rises above the bottom of the screen, in room-scene units (as on the web). */
const COUCH_TOP = 433;

/**
 * The web landing page, rebuilt with native components: the slowly scrolling
 * sample wall, the living room in front of it and the welcome card. The
 * sizing rules match the web's useWallFit (Landing.jsx), phone layout.
 */
export function LandingScene({ onGetStarted, onLogin }: { onGetStarted: () => void; onLogin: () => void }) {
  const { width: w, height: h } = useWindowDimensions();
  const lampOn = useRoomStore((state) => state.lampOn);
  const roomScale = Math.min(0.6, h / 1500, Math.max(0.3, w / 2400));
  const pad = Math.round(Math.min(16, Math.max(8, h * 0.012)));
  const wallBottom = h - COUCH_TOP * roomScale - Math.max(16, h * 0.035);
  const wide = w >= 640;

  return (
    <WallSurface vignette={false}>
      <SampleWall width={w} top={pad} height={wallBottom - pad} dimmed={lampOn} />
      <VignetteLayer />
      <LivingRoom scale={roomScale} floorHeight={120 * roomScale} base={89 * roomScale} />
      <View pointerEvents="box-none" style={[styles.center, { paddingBottom: 300 * roomScale }]}>
        <IntroCard onGetStarted={onGetStarted} onLogin={onLogin} wide={wide} />
      </View>
    </WallSurface>
  );
}


const styles = StyleSheet.create({
  center: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
});
