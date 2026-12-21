import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CircleAlert, CircleCheck, Info } from 'lucide-react-native';
import { useToastStore } from '@/store/toast.store';
import { brand, fonts, radius, shadows, usePalette } from '@/theme';

const DURATION_MS = 3200;

/** Shows the current toast at the top of the screen; it disappears by itself. */
export function ToastHost() {
  const toast = useToastStore((state) => state.toast);
  const hide = useToastStore((state) => state.hide);
  const insets = useSafeAreaInsets();
  const palette = usePalette();

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(hide, DURATION_MS);
    return () => clearTimeout(timer);
  }, [toast, hide]);

  if (!toast) return null;
  const Icon = toast.tone === 'success' ? CircleCheck : toast.tone === 'error' ? CircleAlert : Info;
  const color = toast.tone === 'success' ? brand.success : toast.tone === 'error' ? brand.danger : palette.inkSoft;
  return (
    <View pointerEvents="none" style={[styles.host, { top: insets.top + 8 }]}>
      <Animated.View
        key={toast.id}
        entering={FadeInUp.springify().damping(18)}
        exiting={FadeOutUp.duration(200)}
        accessibilityLiveRegion="polite"
        accessibilityRole="alert"
        style={[styles.toast, { backgroundColor: palette.card, borderColor: palette.cardBorder }]}
      >
        <Icon size={18} color={color} strokeWidth={2.2} />
        <Text style={[styles.text, { color: palette.ink }]}>{toast.message}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  host: { position: 'absolute', left: 16, right: 16, alignItems: 'center', zIndex: 100 },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    maxWidth: 480,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    ...shadows.soft,
  },
  text: { fontFamily: fonts.sansMedium, fontSize: 14, flexShrink: 1 },
});
