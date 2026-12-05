import { useEffect, useState } from "react";
import { useLocalSearchParams } from "expo-router";
import { ScrollView, View } from "react-native";
import { BackupSection } from "@/components/tostador/backup-section";
import { HistorySection } from "@/components/tostador/history-section";
import { LabelsSection } from "@/components/tostador/labels-section";
import { SuppliersSection } from "@/components/tostador/suppliers-section";
import { Button, PageHeader, Screen } from "@/components/tostador/ui";

const sections = [
  { key: "suppliers", label: "Proveedores" },
  { key: "history", label: "Movimientos" },
  { key: "labels", label: "Etiquetas QR" },
  { key: "backup", label: "Respaldo" },
] as const;
type SectionKey = (typeof sections)[number]["key"];

export default function MoreScreen() {
  const params = useLocalSearchParams<{ section?: string }>();
  const [active, setActive] = useState<SectionKey>(isSection(params.section) ? params.section : "suppliers");
  useEffect(() => {
    const requestedSection = params.section;
    if (!isSection(requestedSection)) return;
    const frame = requestAnimationFrame(() => setActive(requestedSection));
    return () => cancelAnimationFrame(frame);
  }, [params.section]);

  return <Screen>
    <PageHeader eyebrow="Herramientas" title="Más" subtitle="Precios, trazabilidad, etiquetas y copias locales." />
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ flexDirection: "row", gap: 7, paddingBottom: 2 }}>
      {sections.map((section) => <Button key={section.key} title={section.label} compact kind={active === section.key ? "primary" : "ghost"} onPress={() => setActive(section.key)} />)}
    </ScrollView>
    <View>
      {active === "suppliers" ? <SuppliersSection /> : null}
      {active === "history" ? <HistorySection /> : null}
      {active === "labels" ? <LabelsSection /> : null}
      {active === "backup" ? <BackupSection /> : null}
    </View>
  </Screen>;
}

function isSection(value: unknown): value is SectionKey {
  return typeof value === "string" && sections.some((section) => section.key === value);
}
