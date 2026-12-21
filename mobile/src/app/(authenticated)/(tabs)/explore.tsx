import { Compass } from 'lucide-react-native';
import { PinnedNote } from '@/components/common/PinnedNote';
import { TabScreen } from '@/components/layout/TabScreen';

/** Tab 2 — Explore. Placeholder. */
export default function ExploreTab() {
  return (
    <TabScreen title="Explore" note="ideas for your wall">
      <PinnedNote icon={Compass} title="coming soon" message="Explore is on its way. We’ll build it here, step by step." paper="#fbe0d7" tape="#e9cf9a" tilt={2} />
    </TabScreen>
  );
}
