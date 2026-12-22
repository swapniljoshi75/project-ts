import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WhiteTheme, whitePalette } from '@/theme';

type Props = {
  children: ReactNode;
  /** Pinned to the top (back button, title). */
  header?: ReactNode;
  /** Pinned to the bottom, above the keyboard (main action). */
  footer?: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  scroll?: boolean;
};

/**
 * The frame for every screen after the landing page: plain white, safe areas
 * respected, content that scrolls and moves clear of the keyboard.
 */
export function Screen({ children, header, footer, contentStyle, scroll = true }: Props) {
  const insets = useSafeAreaInsets();
  const body = scroll ? (
    <ScrollView
      contentContainerStyle={[styles.content, contentStyle]}
      keyboardShouldPersistTaps="handled"
      // Android: 'on-drag' closes the keyboard as soon as it opens (the resize scrolls the page).
      keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'none'}
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.content, styles.fill, contentStyle]}>{children}</View>
  );

  return (
    <WhiteTheme>
      <View style={[styles.fill, { backgroundColor: whitePalette.page }]}>
        <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={[styles.fill, { paddingTop: insets.top }]}>
            {header ? <View style={styles.header}>{header}</View> : null}
            {body}
            {footer ? <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>{footer}</View> : null}
          </View>
        </KeyboardAvoidingView>
      </View>
    </WhiteTheme>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  header: { paddingHorizontal: 16, paddingTop: 8, minHeight: 52, justifyContent: 'center' },
  content: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 12, paddingBottom: 24, width: '100%', maxWidth: 520, alignSelf: 'center' },
  footer: { paddingHorizontal: 24, paddingTop: 12, width: '100%', maxWidth: 520, alignSelf: 'center' },
});
