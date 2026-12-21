import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { LogOut, Pencil } from 'lucide-react-native';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { TabScreen } from '@/components/layout/TabScreen';
import { Avatar } from '@/features/profile/components/Avatar';
import { ProfileDetails } from '@/features/profile/components/ProfileDetails';
import { useAuthStore } from '@/store/auth.store';
import { useUserStore } from '@/store/user.store';
import { fonts, usePalette } from '@/theme';
import { GENDER_LABELS } from '@/types/user';
import { formatDisplayDate } from '@/utils/date';
import { formatPhone } from '@/utils/phone';

const MONTH_YEAR = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' });

/** Tab 4 — Profile: your details, edit profile, log out. */
export default function ProfileTab() {
  const router = useRouter();
  const palette = usePalette();
  const user = useUserStore((state) => state.user);
  const signOut = useAuthStore((state) => state.signOut);
  const [confirming, setConfirming] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  if (!user) return null;

  const logOut = async () => {
    setSigningOut(true);
    await signOut();
    // The navigation guards return to the landing page.
  };

  return (
    <TabScreen title="Profile" note="this is you">
      <Card>
        <View style={styles.header}>
          <Avatar username={user.username} size={84} />
          <View style={styles.headerText}>
            <Text style={[styles.username, { color: palette.ink }]} numberOfLines={1}>
              @{user.username}
            </Text>
            <Text style={[styles.since, { color: palette.inkMuted }]}>On touchstack since {MONTH_YEAR.format(new Date(user.createdAt))}</Text>
          </View>
        </View>
        <ProfileDetails
          rows={[
            { key: 'mobile', label: 'Mobile number', value: formatPhone(user) },
            { key: 'gender', label: 'Gender', value: GENDER_LABELS[user.gender] },
            { key: 'dateOfBirth', label: 'Date of birth', value: formatDisplayDate(user.dateOfBirth) },
          ]}
        />
        <View style={styles.actions}>
          <Button label="Edit profile" variant="secondary" icon={Pencil} onPress={() => router.push('/profile/edit')} testID="edit-profile" />
          <Button label="Log out" variant="ghost" icon={LogOut} onPress={() => setConfirming(true)} testID="logout" />
        </View>
      </Card>

      <ConfirmDialog
        visible={confirming}
        title="Log out?"
        message="Your profile stays saved. Log in again any time with your mobile number or username."
        confirmLabel="Log out"
        destructive
        loading={signingOut}
        onConfirm={logOut}
        onCancel={() => setConfirming(false)}
      />
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 18, marginBottom: 22 },
  headerText: { flex: 1 },
  username: { fontFamily: fonts.serif, fontSize: 24, lineHeight: 30 },
  since: { fontFamily: fonts.sans, fontSize: 13, marginTop: 4 },
  actions: { marginTop: 20, gap: 8 },
});
