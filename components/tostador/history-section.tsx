import { View, Text } from "react-native";
import { useTostadorStore } from "@/components/tostador/store-provider";
import { quantity } from "@/lib/tostador/format";
import { Card, C, EmptyState, Pill, SectionTitle } from "./ui";

const labels: Record<string, string> = { alta: "Alta", entrada: "Entrada", ajuste: "Ajuste", venta: "Venta", merma: "Merma" };

export function HistorySection() {
  const { database } = useTostadorStore();
  return <Card>
    <SectionTitle title="Movimientos de inventario" detail={`${database.movements.length} registros`} />
    {database.movements.length ? database.movements.map((movement) => {
      const tone = movement.type === "merma" ? "red" : movement.type === "ajuste" ? "amber" : "green";
      return <View key={movement.id} style={{ borderTopWidth: 1, borderTopColor: C.line, paddingTop: 11, gap: 6 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 }}><Text style={{ color: C.ink, fontWeight: "800", fontSize: 14, flex: 1 }}>{movement.item}</Text><Pill tone={tone}>{labels[movement.type] ?? movement.type}</Pill></View>
        <Text style={{ color: C.ink, fontSize: 13 }}>{movement.qty > 0 ? "+" : ""}{quantity(movement.qty)} {movement.unit} · {movement.note}</Text>
        <Text style={{ color: C.muted, fontSize: 11 }}>{movement.date}</Text>
      </View>;
    }) : <EmptyState title="Aún no hay movimientos" detail="Las altas, entradas, ventas y mermas aparecerán aquí." />}
  </Card>;
}
