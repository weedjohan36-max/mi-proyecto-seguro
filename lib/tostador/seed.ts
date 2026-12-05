import type { AppDatabase } from "./types";

const seed: AppDatabase = {
  ingredients: [
    { id: "ING-TOM-001", name: "Jitomate", unit: "g", qty: 5000, min: 1000, costPack: 32, packSize: 1000, supplier: "Proveedor A" },
    { id: "ING-CEB-002", name: "Cebolla", unit: "g", qty: 3000, min: 500, costPack: 24, packSize: 1000, supplier: "Proveedor A" },
    { id: "ING-POL-003", name: "Pollo", unit: "g", qty: 8000, min: 2000, costPack: 115, packSize: 1000, supplier: "Proveedor B" },
    { id: "ING-ARR-004", name: "Arroz", unit: "g", qty: 4000, min: 1000, costPack: 28, packSize: 1000, supplier: "Proveedor A" },
  ],
  recipes: [
    { id: "REC-POLLO", name: "Platillo de pollo", price: 180, items: { "ING-TOM-001": 200, "ING-CEB-002": 150, "ING-POL-003": 250 } },
    { id: "REC-ARROZ", name: "Arroz preparado", price: 65, items: { "ING-ARR-004": 180, "ING-CEB-002": 30 } },
  ],
  suppliers: [
    { item: "Jitomate", supplier: "Proveedor A", price: 32, unit: "kg" },
    { item: "Jitomate", supplier: "Proveedor B", price: 28, unit: "kg" },
    { item: "Pollo", supplier: "Proveedor A", price: 119, unit: "kg" },
    { item: "Pollo", supplier: "Proveedor B", price: 115, unit: "kg" },
  ],
  sales: [],
  wastes: [],
  movements: [],
};

export function createSeedDatabase(): AppDatabase {
  return JSON.parse(JSON.stringify(seed)) as AppDatabase;
}
