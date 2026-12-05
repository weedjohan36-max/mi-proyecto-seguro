import { useState } from "react";
import { View, Text } from "react-native";
import { Button, Card, C, LoadingScreen, Notice, PageHeader, Screen, SectionTitle, SelectField, TextField } from "@/components/tostador/ui";
import { useTostadorStore } from "@/components/tostador/store-provider";
import { addRecipeIngredient, createRecipe, createSale, recipeCost } from "@/lib/tostador/domain";
import { money, notify, quantity } from "@/lib/tostador/format";

export default function RecipesScreen() {
  const { database, ready, updateDatabase } = useTostadorStore();
  const [selectedRecipe, setSelectedRecipe] = useState("");
  const [count, setCount] = useState("1");
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [ingredientId, setIngredientId] = useState("");
  const [ingredientQty, setIngredientQty] = useState("");
  const [extraIngredient, setExtraIngredient] = useState("");
  const [extraQty, setExtraQty] = useState("");
  if (!ready) return <LoadingScreen />;
  const recipeId = selectedRecipe || database.recipes[0]?.id || "";
  const selected = database.recipes.find((recipe) => recipe.id === recipeId);
  const recipeOptions = database.recipes.map((recipe) => ({ label: `${recipe.name} · ${money(recipe.price)}`, value: recipe.id }));
  const ingredientOptions = database.ingredients.map((item) => ({ label: `${item.name} (${item.unit}) · ${quantity(item.qty)} disponibles`, value: item.id }));

  const registerSale = async () => {
    try {
      await updateDatabase((current) => createSale(current, recipeId, Number(count)));
      notify("Venta registrada", "Se descontaron los ingredientes de la receta.");
    } catch (error) { notify("Venta no registrada", error instanceof Error ? error.message : "No se pudo completar la venta."); }
  };
  const saveRecipe = async () => {
    try {
      await updateDatabase((current) => createRecipe(current, name, Number(price), ingredientId || current.ingredients[0]?.id || "", Number(ingredientQty)));
      setName(""); setPrice(""); setIngredientQty("");
      notify("Receta creada", "Puedes añadir más ingredientes desde su tarjeta.");
    } catch (error) { notify("No se pudo crear", error instanceof Error ? error.message : "Revisa los datos de la receta."); }
  };
  const saveExtra = async (targetRecipe: string) => {
    try {
      await updateDatabase((current) => addRecipeIngredient(current, targetRecipe, extraIngredient || current.ingredients[0]?.id || "", Number(extraQty)));
      setExtraQty("");
    } catch (error) { notify("No se pudo añadir", error instanceof Error ? error.message : "Revisa la cantidad."); }
  };

  return <Screen>
    <PageHeader eyebrow="Carta y caja" title="Recetas" subtitle="Vende platillos y descuenta solo lo que la cocina tiene." />
    <Card style={{ backgroundColor: C.green, borderColor: C.green }}>
      <Text style={{ color: "#D5E6DD", fontSize: 11, fontWeight: "800", letterSpacing: 1 }}>NUEVA VENTA</Text>
      {database.recipes.length ? <>
        <SelectField label="Receta" value={recipeId} options={recipeOptions} onChange={setSelectedRecipe} />
        <TextField label="Cantidad de platillos" value={count} onChangeText={setCount} keyboardType="number-pad" placeholder="1" />
        {selected ? <Text style={{ color: "#D5E6DD", fontSize: 13 }}>Venta {money(selected.price * (Number(count) || 0))} · Costo teórico {money(recipeCost(selected, database.ingredients) * (Number(count) || 0))}</Text> : null}
        <Button title="Confirmar venta y descontar receta" kind="soft" onPress={registerSale} />
        <Text style={{ color: "#D5E6DD", fontSize: 11, lineHeight: 16 }}>La venta solo se guarda si hay existencias suficientes de todos los ingredientes.</Text>
      </> : <Notice tone="amber">Crea una receta antes de registrar ventas.</Notice>}
    </Card>

    <Card>
      <SectionTitle title="Crear receta sencilla" detail="Después podrás añadir más ingredientes" />
      <TextField label="Nombre del platillo" value={name} onChangeText={setName} placeholder="Ej. Sopa de verduras" />
      <TextField label="Precio de venta (MXN)" value={price} onChangeText={setPrice} keyboardType="decimal-pad" placeholder="0.00" />
      <SelectField label="Ingrediente inicial" value={ingredientId || database.ingredients[0]?.id || ""} options={ingredientOptions} onChange={setIngredientId} />
      <TextField label="Cantidad por platillo" value={ingredientQty} onChangeText={setIngredientQty} keyboardType="decimal-pad" placeholder="0" />
      <Button title="Crear receta" onPress={saveRecipe} />
    </Card>

    <Card>
      <SectionTitle title="Recetas y costos" detail={`${database.recipes.length} en la carta`} />
      {database.recipes.length ? database.recipes.map((recipe) => {
        const cost = recipeCost(recipe, database.ingredients);
        const margin = recipe.price - cost;
        return <View key={recipe.id} style={{ borderTopWidth: 1, borderTopColor: C.line, paddingTop: 13, gap: 8 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}><Text style={{ color: C.ink, fontSize: 16, fontWeight: "800", flex: 1 }}>{recipe.name}</Text><Text style={{ color: C.green, fontWeight: "800" }}>{money(recipe.price)}</Text></View>
          <Text style={{ color: C.muted, fontSize: 12 }}>Costo {money(cost)} · Margen bruto estimado <Text style={{ color: margin >= 0 ? C.green : C.red, fontWeight: "800" }}>{money(margin)}</Text></Text>
          {Object.entries(recipe.items).map(([id, amount]) => { const item = database.ingredients.find((entry) => entry.id === id); return <Text key={id} style={{ color: C.ink, fontSize: 12 }}>• {item?.name ?? "Ingrediente no disponible"}: {quantity(amount)} {item?.unit ?? ""}</Text>; })}
          <View style={{ gap: 8, marginTop: 3 }}>
            <SelectField label="Añadir ingrediente" value={extraIngredient || database.ingredients[0]?.id || ""} options={ingredientOptions} onChange={setExtraIngredient} />
            <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 8 }}><TextField label="Cantidad por platillo" value={extraQty} onChangeText={setExtraQty} keyboardType="decimal-pad" placeholder="0"/><Button title="Añadir" compact kind="soft" onPress={() => void saveExtra(recipe.id)} /></View>
          </View>
        </View>;
      }) : <Text style={{ color: C.muted, fontSize: 13 }}>Todavía no hay recetas.</Text>}
    </Card>
    <Card>
      <SectionTitle title="Ventas de hoy" />
      {database.sales.filter((sale) => sale.day === localToday()).length ? database.sales.filter((sale) => sale.day === localToday()).map((sale) => <View key={sale.id} style={{ borderTopWidth: 1, borderTopColor: C.line, paddingTop: 10, gap: 3 }}><Text style={{ color: C.ink, fontWeight: "800", fontSize: 13 }}>{sale.time} · {sale.name} × {sale.count}</Text><Text style={{ color: C.muted, fontSize: 12 }}>Venta {money(sale.total)} · Costo {money(sale.cost)}</Text></View>) : <Text style={{ color: C.muted, fontSize: 13 }}>Aún no hay ventas registradas hoy.</Text>}
    </Card>
  </Screen>;
}

function localToday() { const date = new Date(); return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`; }
