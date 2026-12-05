import { useState } from "react";
import { router } from "expo-router";
import { View, Text } from "react-native";
import { Button, Card, C, LoadingScreen, Notice, PageHeader, Pill, Screen, SectionTitle, SelectField, TextField } from "@/components/tostador/ui";
import { useTostadorStore } from "@/components/tostador/store-provider";
import { addIngredient, moveStock, unitCost } from "@/lib/tostador/domain";
import { money, notify, quantity } from "@/lib/tostador/format";
import type { IngredientUnit } from "@/lib/tostador/types";

const unitOptions = [{ label: "Gramos (g)", value: "g" }, { label: "Mililitros (ml)", value: "ml" }, { label: "Pieza (pza)", value: "pza" }];

export default function InventoryScreen() {
  const { database, ready, updateDatabase, persistenceError } = useTostadorStore();
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [unit, setUnit] = useState<IngredientUnit>("g");
  const [qty, setQty] = useState("");
  const [cost, setCost] = useState("");
  const [packSize, setPackSize] = useState("1000");
  const [min, setMin] = useState("500");
  const [supplier, setSupplier] = useState("");
  const [movementTarget, setMovementTarget] = useState<{ id: string; type: "entrada" | "ajuste" } | null>(null);
  const [movementQty, setMovementQty] = useState("");
  if (!ready) return <LoadingScreen />;

  const saveIngredient = async () => {
    try {
      await updateDatabase((current) => addIngredient(current, { name, unit, qty: Number(qty), costPack: Number(cost), packSize: Number(packSize), min: Number(min), supplier }));
      setName(""); setQty(""); setCost(""); setSupplier(""); setPackSize("1000"); setMin("500"); setShowForm(false);
      notify("Ingrediente guardado", "Ya forma parte de tu inventario local.");
    } catch (error) { notify("No se pudo guardar", error instanceof Error ? error.message : "Revisa los datos."); }
  };
  const saveMove = async () => {
    if (!movementTarget) return;
    try {
      await updateDatabase((current) => moveStock(current, movementTarget.id, movementTarget.type, Number(movementQty)));
      setMovementTarget(null); setMovementQty("");
    } catch (error) { notify("No se pudo registrar", error instanceof Error ? error.message : "Revisa la cantidad."); }
  };

  return <Screen>
    <PageHeader eyebrow="Almacén" title="Inventario" subtitle="Existencias y costos base de cada ingrediente." right={<Button title={showForm ? "Cerrar" : "Añadir"} compact kind={showForm ? "ghost" : "primary"} onPress={() => setShowForm(!showForm)} />} />
    {persistenceError ? <Notice tone="red">{persistenceError}</Notice> : null}
    {showForm ? <Card>
      <SectionTitle title="Nuevo ingrediente" detail="Se guardará en este dispositivo" />
      <TextField label="Nombre" value={name} onChangeText={setName} placeholder="Ej. Zanahoria" />
      <SelectField label="Unidad base" value={unit} options={unitOptions} onChange={(value) => setUnit(value as IngredientUnit)} />
      <View style={{ flexDirection: "row", gap: 10 }}>
        <TextField label="Existencia inicial" value={qty} onChangeText={setQty} keyboardType="decimal-pad" placeholder="0" />
        <TextField label="Stock mínimo" value={min} onChangeText={setMin} keyboardType="decimal-pad" placeholder="500" />
      </View>
      <View style={{ flexDirection: "row", gap: 10 }}>
        <TextField label="Costo del paquete (MXN)" value={cost} onChangeText={setCost} keyboardType="decimal-pad" placeholder="0.00" />
        <TextField label="Tamaño del paquete en unidad base" value={packSize} onChangeText={setPackSize} keyboardType="decimal-pad" placeholder="1000" />
      </View>
      <TextField label="Proveedor habitual (opcional)" value={supplier} onChangeText={setSupplier} placeholder="Nombre del proveedor" />
      <Notice>Ejemplo: paquete de 1 kg por $32 → costo $32 y tamaño 1.000 g.</Notice>
      <Button title="Guardar ingrediente" onPress={saveIngredient} />
    </Card> : null}

    {movementTarget ? <Card>
      <SectionTitle title={movementTarget.type === "entrada" ? "Entrada de mercancía" : "Ajuste por conteo físico"} />
      <Text style={{ color: C.muted, fontSize: 13 }}>{database.ingredients.find((item) => item.id === movementTarget.id)?.name} · {movementTarget.type === "entrada" ? "cantidad recibida" : "nueva existencia real"}</Text>
      <TextField label={`Cantidad (${database.ingredients.find((item) => item.id === movementTarget.id)?.unit})`} value={movementQty} onChangeText={setMovementQty} keyboardType="decimal-pad" placeholder="0" />
      <View style={{ flexDirection: "row", gap: 8 }}><Button title="Guardar movimiento" onPress={saveMove} /><Button title="Cancelar" kind="ghost" onPress={() => setMovementTarget(null)} /></View>
    </Card> : null}

    <Card>
      <SectionTitle title="Existencias" detail={`${database.ingredients.length} ingredientes`} />
      {database.ingredients.map((item) => {
        const isLow = item.qty <= item.min;
        const costPerPurchaseUnit = unit === "pza" ? unitCost(item) : unitCost(item) * 1000;
        const purchaseUnit = item.unit === "g" ? "kg" : item.unit === "ml" ? "L" : "pza";
        return <View key={item.id} style={{ borderTopWidth: 1, borderTopColor: C.line, paddingTop: 13, gap: 9 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
            <View style={{ flex: 1, gap: 4 }}><Text style={{ color: C.ink, fontWeight: "800", fontSize: 16 }}>{item.name}</Text><Text style={{ color: C.muted, fontSize: 11 }}>{item.supplier || "Sin proveedor habitual"} · {money(costPerPurchaseUnit)}/{purchaseUnit}</Text></View>
            <Pill tone={isLow ? "amber" : "green"}>{isLow ? "REPONER" : "DISPONIBLE"}</Pill>
          </View>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" }}>
            <Text style={{ color: C.ink, fontSize: 20, fontWeight: "800" }}>{quantity(item.qty)} <Text style={{ color: C.muted, fontSize: 12, fontWeight: "600" }}>{item.unit}</Text></Text>
            <Text style={{ color: C.muted, fontSize: 12 }}>Valor estimado <Text style={{ color: C.ink, fontWeight: "800" }}>{money(item.qty * unitCost(item))}</Text></Text>
          </View>
          <Text style={{ color: C.muted, fontSize: 11 }}>Mínimo {quantity(item.min)} {item.unit} · {item.id}</Text>
          <View style={{ flexDirection: "row", gap: 7, flexWrap: "wrap" }}>
            <Button title="+ Entrada" compact kind="soft" onPress={() => { setMovementTarget({ id: item.id, type: "entrada" }); setMovementQty(""); }} />
            <Button title="Ajustar" compact kind="ghost" onPress={() => { setMovementTarget({ id: item.id, type: "ajuste" }); setMovementQty(String(item.qty)); }} />
            <Button title="Etiqueta QR" compact kind="ghost" onPress={() => router.push({ pathname: "/(tabs)/more", params: { section: "labels" } })} />
          </View>
        </View>;
      })}
    </Card>
  </Screen>;
}
