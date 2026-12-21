import { Tabs } from 'expo-router/tabs';
import { RoomTabBar } from '@/components/navigation/RoomTabBar';
import { WallSurface } from '@/components/room/WallSurface';

export const unstable_settings = { initialRouteName: 'home' };

/**
 * The four tabs. There is no ordinary tab bar: the room from the landing page
 * is drawn at the bottom and its floor is the navigation (see RoomTabBar).
 * The wall behind shows through every tab.
 */
export default function TabsLayout() {
  return (
    <WallSurface>
      <Tabs
        tabBar={(props) => <RoomTabBar {...props} />}
        screenOptions={{
          headerShown: false,
          animation: 'shift',
          sceneStyle: { backgroundColor: 'transparent' },
        }}
      >
        <Tabs.Screen name="home" options={{ title: 'Home' }} />
        <Tabs.Screen name="explore" options={{ title: 'Explore' }} />
        <Tabs.Screen name="create" options={{ title: 'Create' }} />
        <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
      </Tabs>
    </WallSurface>
  );
}
