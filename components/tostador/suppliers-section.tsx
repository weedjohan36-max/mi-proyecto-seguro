import { useState } from "react";
import { View, Text } from "react-native";
import { useTostadorStore } from "@/components/tostador/store-provider";
import { addSupplierQuote } from "@/lib/tostador/domain";
import { money, notify } from "@/lib/tostador/format";
import { Button, Card, C, EmptyState, SectionTitle, TextField, Pill } from "./ui";

export function SuppliersSection() {
  const { database, updateDatabase } = useTostadorStore();
  const [item, setItem] = useState("");
  const [supplier, setSupplier] = useState("");
  const [price, setPrice] = useState("");
  const save = async () => {
    try {
      await updateDatabase((current) => addSupplierQuote(current, { item, supplier, price: Number(price), unit: "kg/L o pieza" }));
      setItem(""); setSupplier(""); setPrice("");
    } catch (error) { notify("No se guardó la cotización", error instanceof Error ? error.message : "Revisa los datos."); }
  };
  const quotes = database.suppliers.slice().sort((a, b) => a.item.localeCompare(b.item, "es") || a.price - b.price);

  return <>
    <Card>
      <SectionTitle title="Guardar cotización" detail="Captura manual" />
      <TextField label="Ingrediente" value={item} onChangeText={setItem} placeholder="Ej. Jitomate" />
      <TextField label="Proveedor" value={supplier} onChangeText={setSupplier} placeholder="Nombre del proveedor" />
      <TextField label="Precio por kg/L o pieza (MXN)" value={price} onChangeText={setPrice} keyboardType="decimal-pad" placeholder="0.00" />
      <Button title="Guardar precio" onPress={save} />
      <Text style={{ color: C.muted, fontSize: 11 }}>La app compara precios guardados aquí; no consulta tiendas automáticamente.</Text>
    </Card>
    <Card>
      <SectionTitle title="Comparación de precios" detail={`${quotes.length} cotizaciones`} />
      {quotes.length ? quotes.map((quote, index) => {
        const lowest = Math.min(...quotes.filter((entry) => entry.item.toLocaleLowerCase() === quote.item.toLocaleLowerCase()).map((entry) => entry.price));
        return <View key={`${quote.item}-${quote.supplier}-${index}`} style={{ borderTopWidth: 1, borderTopColor: C.line, paddingTop: 11, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <View style={{ flex: 1, gap: 4 }}><Text style={{ color: C.ink, fontWeight: "800", fontSize: 14 }}>{quote.item}</Text><Text style={{ color: C.muted, fontSize: 12 }}>{quote.supplier} · por {quote.unit}</Text></View>
          <View style={{ alignItems: "flex-end", gap: 5 }}><Text style={{ color: C.ink, fontSize: 14, fontWeight: "800" }}>{money(quote.price)}</Text>{quote.price === lowest ? <Pill>MEJOR PRECIO</Pill> : null}</View>
        </View>;
      }) : <EmptyState title="Todavía sin cotizaciones" detail="Guarda precios de tus proveedores para compararlos aquí." />}
    </Card>
  </>;
}
