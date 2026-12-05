import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { View, Text, Pressable, Image } from "react-native";
import { useTostadorStore } from "@/components/tostador/store-provider";
import { Button, Card, C, LoadingScreen, MetricCard, Notice, PageHeader, Pill, Screen, SectionTitle } from "@/components/tostador/ui";
import { dailySummary } from "@/lib/tostador/domain";
import { money, quantity } from "@/lib/tostador/format";

export default function HomeScreen() {
  const { database, ready, persistenceError } = useTostadorStore();
  if (!ready) return <LoadingScreen />;
  const summary = dailySummary(database);
  const today = new Intl.DateTimeFormat("es-MX", { weekday: "long", day: "numeric", month: "long" }).format(new Date());

  return <Screen>
    <View style={{ flexDirection: "row", alignItems: "center", gap: 11, paddingVertical: 3 }}>
      <Image source={require("@/assets/images/icon.png")} style={{ width: 42, height: 42, borderRadius: 13 }} />
      <View style={{ flex: 1 }}><Text style={{ color: C.green, fontSize: 15, fontWeight: "900", letterSpacing: 1.5 }}>TOSTADOR QR</Text><Text style={{ color: C.muted, fontSize: 11, marginTop: 2 }}>CONTROL DE COCINA · LOCAL</Text></View>
      <Pill>DEMO 0.1</Pill>
    </View>
    <PageHeader eyebrow={today} title="Tu cocina, al día." subtitle="Un vistazo rápido a ventas, costos y existencias." />
    {persistenceError ? <Notice tone="red">{persistenceError}</Notice> : null}
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
      <MetricCard label="Ventas de hoy" value={money(summary.salesTotal)} footnote={`${database.sales.filter((sale) => sale.day === summaryDate()).length} ventas registradas`} />
      <MetricCard label="Costo vendido" value={money(summary.theoreticalCost)} footnote="Costo teórico de recetas" tone="terracotta" />
      <MetricCard label="Costo de mermas" value={money(summary.wasteCost)} footnote={`${database.wastes.filter((waste) => waste.day === summaryDate()).length} registros hoy`} tone="amber" />
      <MetricCard label="Bajo mínimo" value={String(summary.lowStock.length)} footnote="Ingredientes por reponer" tone={summary.lowStock.length ? "amber" : "green"} />
    </View>
    <Card>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <SectionTitle title="Para reponer" detail={`${summary.lowStock.length} alertas`} />
        <Pressable accessibilityRole="button" onPress={() => router.push("/(tabs)/inventory")}><Text style={{ color: C.green, fontWeight: "800", fontSize: 12 }}>Ver stock ›</Text></Pressable>
      </View>
      {summary.lowStock.length ? summary.lowStock.map((item) => <View key={item.id} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderTopWidth: 1, borderTopColor: C.line, paddingTop: 11, gap: 8 }}>
        <View style={{ flex: 1 }}><Text style={{ fontWeight: "800", color: C.ink, fontSize: 14 }}>{item.name}</Text><Text style={{ color: C.muted, fontSize: 12, marginTop: 2 }}>Mínimo {quantity(item.min)} {item.unit}</Text></View>
        <Pill tone="amber">{quantity(item.qty)} {item.unit}</Pill>
      </View>) : <Text style={{ color: C.muted, fontSize: 13, paddingTop: 4 }}>Todo está sobre el mínimo. Buen trabajo.</Text>}
    </Card>
    <Card>
      <SectionTitle title="Accesos de cocina" detail="Registra una acción" />
      <View style={{ gap: 8 }}>
        <Button title="Registrar entrada de inventario" kind="soft" onPress={() => router.push("/(tabs)/inventory")} icon={<Ionicons name="add-circle-outline" size={18} color={C.green} />} />
        <Button title="Registrar una venta" kind="primary" onPress={() => router.push("/(tabs)/recipes")} icon={<Ionicons name="restaurant-outline" size={18} color="#fff" />} />
        <Button title="Registrar merma" kind="ghost" onPress={() => router.push("/(tabs)/waste")} icon={<Ionicons name="remove-circle-outline" size={18} color={C.green} />} />
        <Button title="Cotizaciones, historial y QR" kind="ghost" onPress={() => router.push("/(tabs)/more")} icon={<Ionicons name="apps-outline" size={18} color={C.green} />} />
      </View>
    </Card>
    <Notice>Los datos de esta prueba viven únicamente en este dispositivo. Exporta un respaldo con frecuencia; no uses datos sensibles.</Notice>
  </Screen>;
}

function summaryDate(): string {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
