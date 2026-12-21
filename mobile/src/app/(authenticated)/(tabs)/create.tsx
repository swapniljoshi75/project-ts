import { SquarePlus } from 'lucide-react-native';
import { PinnedNote } from '@/components/common/PinnedNote';
import { TabScreen } from '@/components/layout/TabScreen';

/** Tab 3 — Create. Placeholder. */
export default function CreateTab() {
  return (
    <TabScreen title="Create" note="add a new moment">
      <PinnedNote icon={SquarePlus} title="a new moment" message="Soon you’ll add photos, captions and stickers from here." paper="#eef1e4" tape="#cfc4e6" tilt={-1.5} />
    </TabScreen>
  );
}
