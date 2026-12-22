import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { LogOut } from 'lucide-react-native';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { IconButton } from '@/components/common/IconButton';
import { Screen } from '@/components/layout/Screen';
import { useAuthStore } from '@/store/auth.store';

/** The wall page: empty for now (the wall features come next), with only a log-out button. */
export default function HomeScreen() {
  const signOut = useAuthStore((state) => state.signOut);
  const [confirming, setConfirming] = useState(false);
  const [leaving, setLeaving] = useState(false);

  return (
    <Screen
      scroll={false}
      header={
        <View style={styles.top}>
          <IconButton icon={LogOut} onPress={() => setConfirming(true)} accessibilityLabel="Log out" />
        </View>
      }
    >
      <ConfirmDialog
        visible={confirming}
        title="Log out?"
        message="Your profile stays safe. Sign in with Google again any time to come back."
        confirmLabel="Log out"
        destructive
        loading={leaving}
        onCancel={() => setConfirming(false)}
        onConfirm={async () => {
          setLeaving(true);
          await signOut();
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { alignItems: 'flex-end' },
});
