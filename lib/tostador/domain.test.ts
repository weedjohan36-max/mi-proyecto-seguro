import { describe, expect, it } from "vitest";
import { createSale, createWaste, dailySummary, isAppDatabase, moveStock, recipeCost, unitCost } from "./domain";
import { createSeedDatabase } from "./seed";

const fixedDate = new Date(2026, 11, 5, 12, 30);

describe("reglas de Tostador QR", () => {
  it("calcula el costo unitario y teórico de la receta de pollo", () => {
    const database = createSeedDatabase();
    const tomato = database.ingredients.find((item) => item.id === "ING-TOM-001")!;
    const recipe = database.recipes.find((item) => item.id === "REC-POLLO")!;
    expect(unitCost(tomato)).toBeCloseTo(0.032);
    expect(recipeCost(recipe, database.ingredients)).toBeCloseTo(38.75);
  });

  it("no modifica stock ni ventas si falta cualquier ingrediente", () => {
    const database = createSeedDatabase();
    database.ingredients.find((item) => item.id === "ING-POL-003")!.qty = 100;
    expect(() => createSale(database, "REC-POLLO", 1, fixedDate)).toThrow(/Stock insuficiente/);
    expect(database.ingredients.find((item) => item.id === "ING-TOM-001")!.qty).toBe(5000);
    expect(database.sales).toHaveLength(0);
    expect(database.movements).toHaveLength(0);
  });

  it("registra una venta y descuenta los tres ingredientes de forma atómica", () => {
    const database = createSeedDatabase();
    const next = createSale(database, "REC-POLLO", 2, fixedDate);
    expect(next.ingredients.find((item) => item.id === "ING-TOM-001")!.qty).toBe(4600);
    expect(next.ingredients.find((item) => item.id === "ING-CEB-002")!.qty).toBe(2700);
    expect(next.ingredients.find((item) => item.id === "ING-POL-003")!.qty).toBe(7500);
    expect(next.sales[0]).toMatchObject({ total: 360, cost: 77.5, count: 2 });
    expect(next.movements).toHaveLength(3);
    expect(database.ingredients[0].qty).toBe(5000);
  });

  it("rechaza una entrada para un ID desconocido sin alterar el inventario", () => {
    const database = createSeedDatabase();
    const tomato = database.ingredients.find((item) => item.id === "ING-TOM-001")!;
    const originalQty = tomato.qty;
    const originalMovementCount = database.movements.length;

    expect(() => moveStock(database, "ING-UNKNOWN-999", "entrada", 100, fixedDate)).toThrow(/Ingresa una cantidad válida/);
    expect(tomato.qty).toBe(originalQty);
    expect(database.movements).toHaveLength(originalMovementCount);
  });

  it("rechaza cantidades inválidas en entradas sin alterar el inventario", () => {
    const invalidCases = [
      { quantity: -1, error: /Ingresa una cantidad válida/ },
      { quantity: Number.NaN, error: /Ingresa una cantidad válida/ },
      { quantity: Number.POSITIVE_INFINITY, error: /Ingresa una cantidad válida/ },
      { quantity: 0, error: /mayor que cero/ },
    ];

    for (const { quantity, error } of invalidCases) {
      const database = createSeedDatabase();
      const tomato = database.ingredients.find((item) => item.id === "ING-TOM-001")!;
      const originalQty = tomato.qty;
      const originalMovementCount = database.movements.length;

      expect(() => moveStock(database, tomato.id, "entrada", quantity, fixedDate)).toThrow(error);
      expect(tomato.qty).toBe(originalQty);
      expect(database.movements).toHaveLength(originalMovementCount);
    }
  });

  it("rechaza una merma superior al stock y registra el costo de una merma válida", () => {
    const database = createSeedDatabase();
    expect(() => createWaste(database, "ING-ARR-004", 4001, "Caducidad", fixedDate)).toThrow(/Cantidad inválida/);
    const next = createWaste(database, "ING-ARR-004", 500, "Caducidad", fixedDate);
    expect(next.ingredients.find((item) => item.id === "ING-ARR-004")!.qty).toBe(3500);
    expect(next.wastes[0].cost).toBe(14);
    expect(next.movements[0]).toMatchObject({ type: "merma", qty: -500 });
  });

  it("resume únicamente el día solicitado y alerta cuando el stock es igual al mínimo", () => {
    const database = createSeedDatabase();
    database.sales.push({ id: "s1", day: "2026-12-05", time: "12:00", name: "Arroz", count: 1, total: 65, cost: 5.76 });
    database.sales.push({ id: "s2", day: "2026-12-04", time: "12:00", name: "Pollo", count: 1, total: 180, cost: 38.75 });
    database.wastes.push({ id: "w1", day: "2026-12-05", name: "Arroz", qty: 100, unit: "g", reason: "Caducidad", cost: 2.8 });
    database.ingredients.find((item) => item.id === "ING-ARR-004")!.qty = 1000;
    const summary = dailySummary(database, "2026-12-05");
    expect(summary).toMatchObject({ salesTotal: 65, theoreticalCost: 5.76, wasteCost: 2.8 });
    expect(summary.lowStock.map((item) => item.id)).toContain("ING-ARR-004");
  });

  it("valida respaldos incompatibles antes de importarlos", () => {
    expect(isAppDatabase(createSeedDatabase())).toBe(true);
    expect(isAppDatabase({ ingredients: [], recipes: [] })).toBe(false);
    const malformed = createSeedDatabase();
    malformed.suppliers[0].price = -1;
    expect(isAppDatabase(malformed)).toBe(false);
  });
});
