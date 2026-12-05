import { useState } from "react";
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type KeyboardTypeOptions, type TextInputProps } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export const C = {
  bg: "#F3F6F4", panel: "#FFFFFF", ink: "#17231E", muted: "#65756D", line: "#DCE6DF",
  green: "#163D35", mint: "#E7F2EC", red: "#A43A32", paleRed: "#FBE9E7", amber: "#875414", paleAmber: "#FFF0DF",
  terracotta: "#B96B4D", paleTerracotta: "#FAEEE9", sage: "#9FB8AA", gold: "#D4A461",
};

export function Screen({ children }: { children: React.ReactNode }) {
  return <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}><ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>{children}</ScrollView></SafeAreaView>;
}

export function PageHeader({ eyebrow, title, subtitle, right }: { eyebrow?: string; title: string; subtitle?: string; right?: React.ReactNode }) {
  return <View style={styles.pageHeader}>
    <View style={{ flex: 1 }}>
      {eyebrow ? <Text style={styles.eyebrow}>{eyebrow.toUpperCase()}</Text> : null}
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
    {right}
  </View>;
}

export function Card({ children, style }: { children: React.ReactNode; style?: object }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function SectionTitle({ title, detail }: { title: string; detail?: string }) {
  return <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>{title}</Text>{detail ? <Text style={styles.sectionDetail}>{detail}</Text> : null}</View>;
}

export function Button({ title, onPress, kind = "primary", disabled = false, compact = false, icon }: { title: string; onPress: () => void; kind?: "primary" | "soft" | "ghost" | "danger"; disabled?: boolean; compact?: boolean; icon?: React.ReactNode }) {
  return <Pressable accessibilityRole="button" onPress={onPress} disabled={disabled} style={({ pressed }) => [styles.button, styles[`button_${kind}`], compact && styles.buttonCompact, disabled && styles.buttonDisabled, pressed && !disabled && styles.pressed]}>
    {icon}{<Text style={[styles.buttonText, kind === "primary" && styles.buttonTextPrimary, kind === "danger" && styles.buttonTextDanger, compact && styles.buttonTextCompact]}>{title}</Text>}
  </Pressable>;
}

export function TextField({ label, value, onChangeText, placeholder, keyboardType = "default", multiline = false, maxLength, ...props }: { label: string; value: string; onChangeText: (value: string) => void; placeholder?: string; keyboardType?: KeyboardTypeOptions; multiline?: boolean; maxLength?: number } & Omit<TextInputProps, "value" | "onChangeText" | "placeholder" | "keyboardType" | "multiline" | "maxLength">) {
  return <View style={styles.field}>
    <Text style={styles.fieldLabel}>{label}</Text>
    <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor="#91A098" keyboardType={keyboardType} multiline={multiline} maxLength={maxLength} style={[styles.input, multiline && styles.inputMultiline]} {...props} />
  </View>;
}

export function SelectField({ label, value, options, onChange, placeholder = "Selecciona una opción" }: { label: string; value: string; options: { label: string; value: string }[]; onChange: (value: string) => void; placeholder?: string }) {
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value);
  return <View style={styles.field}>
    <Text style={styles.fieldLabel}>{label}</Text>
    <Pressable accessibilityRole="button" onPress={() => setOpen(true)} style={({ pressed }) => [styles.select, pressed && styles.pressed]}>
      <Text style={[styles.selectText, !selected && { color: C.muted }]} numberOfLines={1}>{selected?.label ?? placeholder}</Text>
      <Text style={styles.chevron}>⌄</Text>
    </Pressable>
    <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
      <Pressable style={styles.modalBackdrop} onPress={() => setOpen(false)}>
        <Pressable style={styles.modalSheet} onPress={() => undefined}>
          <Text style={styles.modalTitle}>{label}</Text>
          <ScrollView style={{ maxHeight: 360 }}>
            {options.map((option) => <Pressable key={option.value} onPress={() => { onChange(option.value); setOpen(false); }} style={styles.option}>
              <Text style={[styles.optionText, option.value === value && { color: C.green, fontWeight: "800" }]}>{option.label}</Text>
              {option.value === value ? <Text style={styles.selectedMark}>✓</Text> : null}
            </Pressable>)}
          </ScrollView>
          <Pressable onPress={() => setOpen(false)} style={styles.modalClose}><Text style={styles.modalCloseText}>Cerrar</Text></Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  </View>;
}

export function Pill({ children, tone = "green" }: { children: React.ReactNode; tone?: "green" | "amber" | "red" | "neutral" }) {
  return <View style={[styles.pill, styles[`pill_${tone}`]]}><Text style={[styles.pillText, tone === "amber" && { color: C.amber }, tone === "red" && { color: C.red }, tone === "neutral" && { color: C.muted }]}>{children}</Text></View>;
}

export function MetricCard({ label, value, footnote, tone = "green" }: { label: string; value: string; footnote?: string; tone?: "green" | "terracotta" | "amber" }) {
  return <Card style={styles.metricCard}>
    <View style={[styles.metricAccent, { backgroundColor: tone === "green" ? C.green : tone === "amber" ? C.gold : C.terracotta }]} />
    <Text style={styles.metricLabel}>{label}</Text>
    <Text style={styles.metricValue}>{value}</Text>
    {footnote ? <Text style={styles.metricFootnote}>{footnote}</Text> : null}
  </Card>;
}

export function EmptyState({ title, detail }: { title: string; detail: string }) {
  return <View style={styles.empty}><Text style={styles.emptyTitle}>{title}</Text><Text style={styles.emptyDetail}>{detail}</Text></View>;
}

export function LoadingScreen() {
  return <SafeAreaView style={styles.loading}><ActivityIndicator color={C.green} size="large"/><Text style={styles.loadingText}>Preparando tu cocina…</Text></SafeAreaView>;
}

export function Notice({ children, tone = "green" }: { children: React.ReactNode; tone?: "green" | "amber" | "red" }) {
  return <View style={[styles.notice, tone === "amber" && { backgroundColor: C.paleAmber }, tone === "red" && { backgroundColor: C.paleRed }]}><Text style={[styles.noticeText, tone === "amber" && { color: C.amber }, tone === "red" && { color: C.red }]}>{children}</Text></View>;
}

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  content: { paddingHorizontal: 18, paddingTop: 10, paddingBottom: 30, gap: 14, maxWidth: 760, width: "100%", alignSelf: "center" },
  pageHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, paddingTop: 7, paddingBottom: 4 },
  eyebrow: { color: C.terracotta, fontWeight: "800", letterSpacing: 1.4, fontSize: 10, marginBottom: 5 },
  title: { color: C.ink, fontWeight: "800", fontSize: 29, letterSpacing: -0.7 },
  subtitle: { color: C.muted, fontSize: 14, lineHeight: 20, marginTop: 4, maxWidth: 560 },
  card: { backgroundColor: C.panel, borderColor: C.line, borderWidth: 1, borderRadius: 17, padding: 16, gap: 12, shadowColor: "#142B20", shadowOpacity: 0.035, shadowRadius: 9, shadowOffset: { width: 0, height: 3 }, elevation: 1 },
  sectionHeader: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 8, flexWrap: "wrap" },
  sectionTitle: { color: C.ink, fontSize: 17, fontWeight: "800", letterSpacing: -0.2 },
  sectionDetail: { color: C.muted, fontSize: 12 },
  button: { minHeight: 46, paddingHorizontal: 15, borderRadius: 12, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  button_primary: { backgroundColor: C.green }, button_soft: { backgroundColor: C.mint }, button_ghost: { backgroundColor: "#EFF2F0", borderWidth: 1, borderColor: C.line }, button_danger: { backgroundColor: C.paleRed },
  buttonCompact: { minHeight: 38, paddingHorizontal: 11, borderRadius: 10 }, buttonDisabled: { opacity: 0.45 }, pressed: { opacity: 0.72 },
  buttonText: { color: C.green, fontSize: 14, fontWeight: "700" }, buttonTextPrimary: { color: "#FFFFFF" }, buttonTextDanger: { color: C.red }, buttonTextCompact: { fontSize: 12 },
  field: { flex: 1, minWidth: 130, gap: 6 }, fieldLabel: { color: C.muted, fontSize: 12, fontWeight: "700" },
  input: { minHeight: 46, borderWidth: 1, borderColor: "#CBD8D0", borderRadius: 11, backgroundColor: "#FFFFFF", color: C.ink, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15 },
  inputMultiline: { minHeight: 86, textAlignVertical: "top" },
  select: { minHeight: 46, borderWidth: 1, borderColor: "#CBD8D0", borderRadius: 11, backgroundColor: "#FFFFFF", flexDirection: "row", alignItems: "center", paddingHorizontal: 12, gap: 8 },
  selectText: { flex: 1, color: C.ink, fontSize: 14 }, chevron: { color: C.green, fontSize: 22, lineHeight: 23 },
  modalBackdrop: { flex: 1, backgroundColor: "#091D18AA", justifyContent: "flex-end", padding: 12 },
  modalSheet: { backgroundColor: C.panel, borderRadius: 20, padding: 18, maxWidth: 560, width: "100%", alignSelf: "center", gap: 10 },
  modalTitle: { color: C.ink, fontSize: 19, fontWeight: "800", paddingBottom: 6 }, option: { minHeight: 48, borderBottomWidth: 1, borderBottomColor: C.line, flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 12 },
  optionText: { color: C.ink, fontSize: 15 }, selectedMark: { color: C.green, fontWeight: "800" }, modalClose: { alignItems: "center", paddingVertical: 10 }, modalCloseText: { color: C.green, fontWeight: "800" },
  pill: { borderRadius: 99, alignSelf: "flex-start", paddingHorizontal: 9, paddingVertical: 5, backgroundColor: C.mint }, pill_green: { backgroundColor: C.mint }, pill_amber: { backgroundColor: C.paleAmber }, pill_red: { backgroundColor: C.paleRed }, pill_neutral: { backgroundColor: "#EFF2F0" }, pillText: { color: C.green, fontSize: 10, fontWeight: "800", letterSpacing: 0.2 },
  metricCard: { flex: 1, minWidth: 148, position: "relative", overflow: "hidden", paddingLeft: 18 }, metricAccent: { position: "absolute", width: 4, top: 0, left: 0, bottom: 0, borderTopLeftRadius: 16, borderBottomLeftRadius: 16 }, metricLabel: { color: C.muted, fontSize: 12, fontWeight: "700" }, metricValue: { color: C.ink, fontSize: 22, fontWeight: "800", letterSpacing: -0.5 }, metricFootnote: { color: C.muted, fontSize: 11, lineHeight: 16 },
  empty: { paddingVertical: 16, alignItems: "center", gap: 5 }, emptyTitle: { color: C.ink, fontWeight: "800", fontSize: 14 }, emptyDetail: { color: C.muted, textAlign: "center", fontSize: 12, lineHeight: 18 },
  loading: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: C.bg, gap: 12 }, loadingText: { color: C.muted, fontSize: 14 },
  notice: { padding: 12, borderRadius: 12, backgroundColor: C.mint }, noticeText: { color: C.green, fontSize: 12, lineHeight: 18 },
});
