import AsyncStorage from "@react-native-async-storage/async-storage";
import { createSeedDatabase } from "./seed";
import { isAppDatabase } from "./domain";
import type { AppDatabase } from "./types";

export const STORAGE_KEY = "tostador_qr_mvp_01";

export async function loadDatabase(): Promise<AppDatabase> {
  const saved = await AsyncStorage.getItem(STORAGE_KEY);
  if (!saved) return createSeedDatabase();
  try {
    const parsed: unknown = JSON.parse(saved);
    return isAppDatabase(parsed) ? parsed : createSeedDatabase();
  } catch {
    return createSeedDatabase();
  }
}

export async function saveDatabase(database: AppDatabase): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(database));
}

export function parseBackup(json: string): AppDatabase {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    throw new Error("El archivo no contiene JSON válido.");
  }
  if (!isAppDatabase(parsed)) throw new Error("El respaldo no es compatible con Tostador QR.");
  return parsed;
}
