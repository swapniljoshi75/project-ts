import { House } from 'lucide-react-native';
import { PinnedNote } from '@/components/common/PinnedNote';
import { TabScreen } from '@/components/layout/TabScreen';
import { useUserStore } from '@/store/user.store';

/** Tab 1 — Home. Placeholder: the wall feature is built here next. */
export default function HomeTab() {
  const username = useUserStore((state) => state.user?.username);
  return (
    <TabScreen title="Your wall" note={username ? `welcome home, @${username}` : undefined}>
      <PinnedNote icon={House} title="your wall lives here" message="Your moments will hang on this wall. This space is ready for the first feature." />
    </TabScreen>
  );
}
