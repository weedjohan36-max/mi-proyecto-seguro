import { createSeedDatabase } from "./seed";
import type { AppDatabase, DailySummary, Ingredient, IngredientUnit, Movement, MovementType, Recipe, SupplierQuote, Waste } from "./types";

export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DomainError";
  }
}

export function localDay(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function unitCost(ingredient: Ingredient): number {
  return ingredient.packSize > 0 ? ingredient.costPack / ingredient.packSize : 0;
}

export function recipeCost(recipe: Recipe, ingredients: Ingredient[]): number {
  return Object.entries(recipe.items).reduce((sum, [ingredientId, quantity]) => {
    const ingredient = ingredients.find((item) => item.id === ingredientId);
    return sum + (ingredient ? quantity * unitCost(ingredient) : 0);
  }, 0);
}

export function dailySummary(database: AppDatabase, day = localDay()): DailySummary {
  const sales = database.sales.filter((sale) => sale.day === day);
  const wastes = database.wastes.filter((waste) => waste.day === day);
  return {
    salesTotal: sales.reduce((sum, sale) => sum + sale.total, 0),
    theoreticalCost: sales.reduce((sum, sale) => sum + sale.cost, 0),
    wasteCost: wastes.reduce((sum, waste) => sum + waste.cost, 0),
    lowStock: database.ingredients.filter((ingredient) => ingredient.qty <= ingredient.min),
  };
}

function copyDatabase(database: AppDatabase): AppDatabase {
  return {
    ingredients: database.ingredients.map((item) => ({ ...item })),
    recipes: database.recipes.map((item) => ({ ...item, items: { ...item.items } })),
    suppliers: database.suppliers.map((item) => ({ ...item })),
    sales: database.sales.map((item) => ({ ...item })),
    wastes: database.wastes.map((item) => ({ ...item })),
    movements: database.movements.map((item) => ({ ...item })),
  };
}

function makeId(prefix: string, date = new Date()): string {
  return `${prefix}-${date.getTime()}-${Math.random().toString(36).slice(2, 6)}`;
}

function movement(ingredient: Ingredient, type: MovementType, qty: number, note: string, date = new Date()): Movement {
  return {
    id: makeId("MOV", date),
    date: date.toLocaleString("es-MX"),
    item: ingredient.name,
    type,
    qty,
    unit: ingredient.unit,
    note,
  };
}

export function addIngredient(database: AppDatabase, input: Omit<Ingredient, "id">, date = new Date()): AppDatabase {
  const name = input.name.trim();
  if (!name) throw new DomainError("Escribe el nombre del ingrediente.");
  if (database.ingredients.some((item) => item.name.toLocaleLowerCase() === name.toLocaleLowerCase())) {
    throw new DomainError("Ese ingrediente ya existe.");
  }
  if (![input.qty, input.min, input.costPack].every((value) => Number.isFinite(value) && value >= 0) || !Number.isFinite(input.packSize) || input.packSize <= 0) {
    throw new DomainError("Revisa las cantidades, el costo y el tamaño del paquete.");
  }
  const next = copyDatabase(database);
  const ingredient: Ingredient = { ...input, name, supplier: input.supplier.trim(), id: makeId("ING", date) };
  next.ingredients.push(ingredient);
  next.movements.unshift(movement(ingredient, "alta", ingredient.qty, "Inventario inicial", date));
  return next;
}

export function moveStock(database: AppDatabase, ingredientId: string, type: "entrada" | "ajuste", quantity: number, date = new Date()): AppDatabase {
  const current = database.ingredients.find((item) => item.id === ingredientId);
  if (!current || !Number.isFinite(quantity) || quantity < 0) throw new DomainError("Ingresa una cantidad válida.");
  if (type === "entrada" && quantity === 0) throw new DomainError("La entrada debe ser mayor que cero.");
  const next = copyDatabase(database);
  const ingredient = next.ingredients.find((item) => item.id === ingredientId)!;
  const difference = type === "entrada" ? quantity : quantity - ingredient.qty;
  ingredient.qty = type === "entrada" ? ingredient.qty + quantity : quantity;
  next.movements.unshift(movement(ingredient, type, difference, type === "entrada" ? "Recepción de mercancía" : "Conteo físico / corrección", date));
  return next;
}

export function createSale(database: AppDatabase, recipeId: string, count: number, date = new Date()): AppDatabase {
  const recipe = database.recipes.find((item) => item.id === recipeId);
  if (!recipe) throw new DomainError("Selecciona una receta disponible.");
  if (!Number.isInteger(count) || count < 1 || count > 500) throw new DomainError("La cantidad debe ser un número entero entre 1 y 500.");
  const requirements = Object.entries(recipe.items).map(([id, quantity]) => ({
    ingredient: database.ingredients.find((item) => item.id === id),
    required: quantity * count,
  }));
  const missing = requirements.find(({ ingredient, required }) => !ingredient || ingredient.qty < required);
  if (missing) throw new DomainError(`Stock insuficiente: ${missing.ingredient?.name ?? "ingrediente no disponible"}. No se registró la venta.`);

  const next = copyDatabase(database);
  for (const { ingredient: original, required } of requirements) {
    const ingredient = next.ingredients.find((item) => item.id === original!.id)!;
    ingredient.qty -= required;
    next.movements.unshift(movement(ingredient, "venta", -required, `${recipe.name} × ${count}`, date));
  }
  const cost = recipeCost(recipe, database.ingredients) * count;
  next.sales.unshift({
    id: makeId("VEN", date),
    day: localDay(date),
    time: date.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" }),
    name: recipe.name,
    count,
    total: recipe.price * count,
    cost,
  });
  return next;
}

export function createWaste(database: AppDatabase, ingredientId: string, quantity: number, reason: string, date = new Date()): AppDatabase {
  const current = database.ingredients.find((item) => item.id === ingredientId);
  if (!current || !Number.isFinite(quantity) || quantity <= 0 || quantity > current.qty) {
    throw new DomainError("Cantidad inválida o superior a las existencias.");
  }
  const next = copyDatabase(database);
  const ingredient = next.ingredients.find((item) => item.id === ingredientId)!;
  ingredient.qty -= quantity;
  const waste: Waste = {
    id: makeId("WST", date),
    day: localDay(date),
    name: ingredient.name,
    qty: quantity,
    unit: ingredient.unit,
    reason,
    cost: quantity * unitCost(ingredient),
  };
  next.wastes.unshift(waste);
  next.movements.unshift(movement(ingredient, "merma", -quantity, reason, date));
  return next;
}

export function createRecipe(database: AppDatabase, name: string, price: number, ingredientId: string, quantity: number, date = new Date()): AppDatabase {
  const normalizedName = name.trim();
  if (!normalizedName || !Number.isFinite(price) || price < 0 || !database.ingredients.some((item) => item.id === ingredientId) || !Number.isFinite(quantity) || quantity <= 0) {
    throw new DomainError("Completa el nombre, precio e ingrediente con cantidades válidas.");
  }
  const next = copyDatabase(database);
  next.recipes.push({ id: makeId("REC", date), name: normalizedName, price, items: { [ingredientId]: quantity } });
  return next;
}

export function addRecipeIngredient(database: AppDatabase, recipeId: string, ingredientId: string, quantity: number): AppDatabase {
  if (!Number.isFinite(quantity) || quantity <= 0 || !database.ingredients.some((item) => item.id === ingredientId)) {
    throw new DomainError("Selecciona un ingrediente y una cantidad mayor que cero.");
  }
  const next = copyDatabase(database);
  const recipe = next.recipes.find((item) => item.id === recipeId);
  if (!recipe) throw new DomainError("La receta ya no está disponible.");
  recipe.items[ingredientId] = (recipe.items[ingredientId] ?? 0) + quantity;
  return next;
}

export function addSupplierQuote(database: AppDatabase, quote: SupplierQuote): AppDatabase {
  if (!quote.item.trim() || !quote.supplier.trim() || !Number.isFinite(quote.price) || quote.price < 0) {
    throw new DomainError("Completa ingrediente, proveedor y precio válidos.");
  }
  const next = copyDatabase(database);
  next.suppliers.push({ ...quote, item: quote.item.trim(), supplier: quote.supplier.trim() });
  return next;
}

export function isAppDatabase(value: unknown): value is AppDatabase {
  if (!value || typeof value !== "object") return false;
  const data = value as Partial<AppDatabase>;
  const validDay = (day: string) => /^\d{4}-\d{2}-\d{2}$/.test(day);
  return Array.isArray(data.ingredients)
    && Array.isArray(data.recipes)
    && Array.isArray(data.suppliers)
    && Array.isArray(data.sales)
    && Array.isArray(data.wastes)
    && Array.isArray(data.movements)
    && data.ingredients.every((item) => Boolean(item && typeof item.id === "string" && typeof item.name === "string" && item.name.trim() && ["g", "ml", "pza"].includes(item.unit as IngredientUnit) && Number.isFinite(item.qty) && item.qty >= 0 && Number.isFinite(item.min) && item.min >= 0 && Number.isFinite(item.costPack) && item.costPack >= 0 && Number.isFinite(item.packSize) && item.packSize > 0))
    && data.recipes.every((item) => Boolean(item && typeof item.id === "string" && typeof item.name === "string" && item.name.trim() && Number.isFinite(item.price) && item.price >= 0 && item.items && typeof item.items === "object" && Object.values(item.items).every((amount) => Number.isFinite(amount) && amount > 0)))
    && data.suppliers.every((item) => Boolean(item && typeof item.item === "string" && item.item.trim() && typeof item.supplier === "string" && item.supplier.trim() && Number.isFinite(item.price) && item.price >= 0 && typeof item.unit === "string"))
    && data.sales.every((item) => Boolean(item && typeof item.id === "string" && validDay(item.day) && typeof item.time === "string" && typeof item.name === "string" && Number.isInteger(item.count) && item.count > 0 && Number.isFinite(item.total) && item.total >= 0 && Number.isFinite(item.cost) && item.cost >= 0))
    && data.wastes.every((item) => Boolean(item && typeof item.id === "string" && validDay(item.day) && typeof item.name === "string" && Number.isFinite(item.qty) && item.qty > 0 && ["g", "ml", "pza"].includes(item.unit as IngredientUnit) && typeof item.reason === "string" && Number.isFinite(item.cost) && item.cost >= 0))
    && data.movements.every((item) => Boolean(item && typeof item.id === "string" && typeof item.date === "string" && typeof item.item === "string" && ["alta", "entrada", "ajuste", "venta", "merma"].includes(item.type as MovementType) && Number.isFinite(item.qty) && ["g", "ml", "pza"].includes(item.unit as IngredientUnit) && typeof item.note === "string"));
}

export function createEmptyDatabase(): AppDatabase {
  return createSeedDatabase();
}
