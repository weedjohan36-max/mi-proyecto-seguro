export type IngredientUnit = "g" | "ml" | "pza";
export type MovementType = "alta" | "entrada" | "ajuste" | "venta" | "merma";

export interface Ingredient {
  id: string;
  name: string;
  unit: IngredientUnit;
  qty: number;
  min: number;
  costPack: number;
  packSize: number;
  supplier: string;
}

export interface Recipe {
  id: string;
  name: string;
  price: number;
  items: Record<string, number>;
}

export interface SupplierQuote {
  item: string;
  supplier: string;
  price: number;
  unit: string;
}

export interface Sale {
  id: string;
  day: string;
  time: string;
  name: string;
  count: number;
  total: number;
  cost: number;
}

export interface Waste {
  id: string;
  day: string;
  name: string;
  qty: number;
  unit: IngredientUnit;
  reason: string;
  cost: number;
}

export interface Movement {
  id: string;
  date: string;
  item: string;
  type: MovementType;
  qty: number;
  unit: IngredientUnit;
  note: string;
}

export interface AppDatabase {
  ingredients: Ingredient[];
  recipes: Recipe[];
  suppliers: SupplierQuote[];
  sales: Sale[];
  wastes: Waste[];
  movements: Movement[];
}

export interface DailySummary {
  salesTotal: number;
  theoreticalCost: number;
  wasteCost: number;
  lowStock: Ingredient[];
}
