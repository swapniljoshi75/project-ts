import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Screen } from '@/components/layout/Screen';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { Avatar } from '@/features/profile/components/Avatar';
import { ProfileForm } from '@/features/profile/components/ProfileForm';
import { useAuthStore } from '@/store/auth.store';
import { toast } from '@/store/toast.store';

const leave = () => (router.canGoBack() ? router.back() : router.replace('/home'));

/** Edit the profile: the same form as at sign-up, filled in. */
export default function EditProfileScreen() {
  const user = useAuthStore((state) => state.user);
  const saveProfile = useAuthStore((state) => state.saveProfile);
  if (!user) return null;

  return (
    <Screen header={<ScreenHeader onBack={leave} title="Edit profile" />}>
      <View style={styles.avatar}>
        <Avatar name={user.firstName || user.username || '?'} photoUrl={user.avatarUrl} size={76} />
      </View>
      <ProfileForm
        initial={{
          username: user.username ?? '',
          firstName: user.firstName ?? '',
          lastName: user.lastName ?? '',
          dateOfBirth: user.dateOfBirth ?? '',
          gender: user.gender,
        }}
        withUsername
        currentUsername={user.username}
        submitLabel="Save changes"
        onSubmit={async (profile) => {
          await saveProfile(profile);
          toast.success('Profile updated.');
          leave();
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  avatar: { alignItems: 'center', marginTop: 8, marginBottom: 28 },
});
