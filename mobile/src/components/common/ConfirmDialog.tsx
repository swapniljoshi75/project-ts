import { StyleSheet, Text, View } from 'react-native';
import { fonts, usePalette } from '@/theme';
import { Button } from './Button';
import { Sheet } from './Sheet';

type Props = {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

/** A confirmation sheet; works the same on iOS, Android and web. */
export function ConfirmDialog({ visible, title, message, confirmLabel, cancelLabel = 'Cancel', destructive, loading, onConfirm, onCancel }: Props) {
  const palette = usePalette();
  return (
    <Sheet visible={visible} onClose={onCancel} accessibilityLabel={title}>
      <Text style={[styles.title, { color: palette.ink }]}>{title}</Text>
      <Text style={[styles.message, { color: palette.inkSoft }]}>{message}</Text>
      <View style={styles.actions}>
        <Button label={confirmLabel} variant={destructive ? 'danger' : 'primary'} onPress={onConfirm} loading={loading} />
        <Button label={cancelLabel} variant="ghost" onPress={onCancel} disabled={loading} />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: fonts.serif, fontSize: 24, lineHeight: 30, textAlign: 'center', marginTop: 4 },
  message: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 22, textAlign: 'center', marginTop: 8, marginHorizontal: 8 },
  actions: { marginTop: 22, gap: 6 },
});
