import { useState } from "react";
import { View, Text } from "react-native";
import { Button, Card, C, LoadingScreen, PageHeader, Screen, SectionTitle, SelectField, TextField } from "@/components/tostador/ui";
import { useTostadorStore } from "@/components/tostador/store-provider";
import { createWaste } from "@/lib/tostador/domain";
import { money, notify, quantity } from "@/lib/tostador/format";

const reasons = ["Caducidad", "Preparación", "Producto dañado", "Error de cocina", "Otro"].map((reason) => ({ label: reason, value: reason }));

export default function WasteScreen() {
  const { database, ready, updateDatabase } = useTostadorStore();
  const [ingredientId, setIngredientId] = useState("");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("Caducidad");
  if (!ready) return <LoadingScreen />;
  const options = database.ingredients.map((item) => ({ label: `${item.name} · ${quantity(item.qty)} ${item.unit} disponibles`, value: item.id }));
  const register = async () => {
    try {
      await updateDatabase((current) => createWaste(current, ingredientId || current.ingredients[0]?.id || "", Number(amount), reason));
      setAmount("");
      notify("Merma registrada", "Se actualizó el inventario y se guardó el costo de la pérdida.");
    } catch (error) { notify("No se pudo registrar", error instanceof Error ? error.message : "Revisa la cantidad."); }
  };

  return <Screen>
    <PageHeader eyebrow="Control de pérdidas" title="Mermas" subtitle="Registra desperdicios y mantenlos visibles en el costo diario." />
    <Card>
      <SectionTitle title="Nueva merma" detail="Se descuenta del stock al guardar" />
      <SelectField label="Ingrediente" value={ingredientId || database.ingredients[0]?.id || ""} options={options} onChange={setIngredientId} />
      <TextField label="Cantidad perdida" value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder="0" />
      <SelectField label="Motivo" value={reason} options={reasons} onChange={setReason} />
      <Button title="Registrar merma" onPress={register} />
      <Text style={{ color: C.muted, fontSize: 11, lineHeight: 16 }}>La cantidad debe ser mayor que cero y no puede superar las existencias.</Text>
    </Card>
    <Card>
      <SectionTitle title="Mermas de hoy" detail={`${database.wastes.filter((item) => item.day === localToday()).length} registros`} />
      {database.wastes.filter((item) => item.day === localToday()).length ? database.wastes.filter((item) => item.day === localToday()).map((item) => <View key={item.id} style={{ borderTopWidth: 1, borderTopColor: C.line, paddingTop: 11, flexDirection: "row", justifyContent: "space-between", gap: 10 }}>
        <View style={{ flex: 1, gap: 3 }}><Text style={{ color: C.ink, fontSize: 14, fontWeight: "800" }}>{item.name}</Text><Text style={{ color: C.muted, fontSize: 12 }}>{quantity(item.qty)} {item.unit} · {item.reason}</Text></View><Text style={{ color: C.red, fontWeight: "800" }}>{money(item.cost)}</Text>
      </View>) : <Text style={{ color: C.muted, fontSize: 13 }}>Sin mermas registradas hoy.</Text>}
    </Card>
  </Screen>;
}

function localToday() { const date = new Date(); return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`; }
