import { ComponentProps, ReactNode } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export const colors = {
  background: '#101412', surface: '#1A211D', raised: '#242D27', border: '#334039',
  text: '#F3F5ED', muted: '#A8B5AC', green: '#D3EE9B', amber: '#F2C884', error: '#FFB5A9',
};
export type IconName = ComponentProps<typeof Ionicons>['name'];
export function Icon({ name, color = colors.text, size = 22 }: { name: IconName; color?: string; size?: number }) {
  return <Ionicons name={name} color={color} size={size} />;
}
export function Button({ title, onPress, secondary, icon, disabled, small }: {
  title: string; onPress: () => void; secondary?: boolean; icon?: IconName; disabled?: boolean; small?: boolean;
}) {
  return <Pressable accessibilityRole="button" accessibilityLabel={title} disabled={disabled} onPress={onPress}
    style={({ pressed }) => [styles.button, secondary && styles.secondary, small && { paddingHorizontal: 13 }, { opacity: disabled ? 0.4 : pressed ? 0.7 : 1 }]}>
    {icon && <Icon name={icon} color={secondary ? colors.text : colors.background} size={18} />}
    <Text style={[styles.buttonText, secondary && { color: colors.text }]}>{title}</Text>
  </Pressable>;
}
export function Card({ children, style }: { children: ReactNode; style?: ComponentProps<typeof View>['style'] }) {
  return <View style={[styles.card, style]}>{children}</View>;
}
export function Heading({ title, detail, action }: { title: string; detail?: string; action?: ReactNode }) {
  return <View style={[styles.row, { justifyContent: 'space-between', marginBottom: 16 }]}>
    <View style={{ flex: 1 }}><Text style={styles.heading}>{title}</Text>{!!detail && <Text style={styles.body}>{detail}</Text>}</View>{action}
  </View>;
}
export function Field({ label, value, onChange, numeric, multiline, placeholder }: {
  label: string; value: string; onChange: (value: string) => void; numeric?: boolean; multiline?: boolean; placeholder?: string;
}) {
  return <View style={{ gap: 8, marginBottom: 16 }}><Text style={styles.label}>{label}</Text>
    <TextInput accessibilityLabel={label} value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor={colors.muted}
      keyboardType={numeric ? 'decimal-pad' : 'default'} multiline={multiline} autoCapitalize={numeric ? 'none' : 'sentences'}
      style={[styles.input, multiline && { minHeight: 120, textAlignVertical: 'top' }]} />
  </View>;
}
export function Chip({ label, selected, onPress }: { label: string; selected?: boolean; onPress: () => void }) {
  return <Pressable accessibilityRole="button" accessibilityState={{ selected: !!selected }} onPress={onPress}
    style={[styles.chip, selected && { backgroundColor: colors.green, borderColor: colors.green }]}>
    <Text style={{ color: selected ? colors.background : colors.muted, fontWeight: '600' }}>{label}</Text>
  </Pressable>;
}
export function Sheet({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  return <Modal visible animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={[styles.row, { padding: 20, borderBottomWidth: 1, borderBottomColor: colors.border, justifyContent: 'space-between' }]}>
        <Text style={[styles.heading, { flex: 1 }]}>{title}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Close dialog" onPress={onClose} style={styles.iconButton}><Icon name="close" /></Pressable>
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentContainerStyle={{ padding: 24, gap: 18, width: '100%', maxWidth: 760, alignSelf: 'center', paddingBottom: 50 }}>{children}</ScrollView>
    </SafeAreaView>
  </Modal>;
}
export function ErrorText({ message }: { message: string }) {
  return <Text accessibilityRole="alert" style={{ color: colors.error, lineHeight: 22 }}>{message}</Text>;
}
export function Empty({ title, detail, children }: { title: string; detail: string; children?: ReactNode }) {
  return <Card style={{ alignItems: 'center', paddingVertical: 30, gap: 16 }}>
    <Icon name="leaf-outline" color={colors.green} size={32} /><Text style={styles.heading}>{title}</Text>
    <Text style={[styles.body, { textAlign: 'center' }]}>{detail}</Text>{children}
  </Card>;
}
export const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  stack: { gap: 16 },
  card: { backgroundColor: colors.surface, borderRadius: 22, borderWidth: 1, borderColor: colors.border, padding: 20, gap: 12 },
  heading: { color: colors.text, fontSize: 21, fontWeight: '700', letterSpacing: -0.5 },
  title: { color: colors.text, fontSize: 34, fontWeight: '700', letterSpacing: -1.3 },
  body: { color: colors.muted, fontSize: 14, lineHeight: 22 },
  label: { color: colors.text, fontSize: 14, fontWeight: '600' },
  eyebrow: { color: colors.green, fontSize: 11, letterSpacing: 2, fontWeight: '700' },
  button: { minHeight: 48, backgroundColor: colors.green, borderRadius: 14, paddingHorizontal: 18, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  secondary: { backgroundColor: colors.raised, borderWidth: 1, borderColor: colors.border },
  buttonText: { color: colors.background, fontSize: 14, fontWeight: '700' },
  iconButton: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 14, backgroundColor: colors.raised },
  input: { backgroundColor: colors.raised, borderRadius: 12, borderWidth: 1, borderColor: colors.border, padding: 14, fontSize: 16, color: colors.text, minHeight: 50 },
  chip: { minHeight: 44, paddingVertical: 12, paddingHorizontal: 16, borderWidth: 1, borderColor: colors.border, borderRadius: 24, justifyContent: 'center' },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 6 },
});
