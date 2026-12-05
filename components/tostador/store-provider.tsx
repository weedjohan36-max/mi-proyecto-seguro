import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type PropsWithChildren } from "react";
import { createSeedDatabase } from "@/lib/tostador/seed";
import { isAppDatabase } from "@/lib/tostador/domain";
import { saveDatabase, STORAGE_KEY } from "@/lib/tostador/storage";
import type { AppDatabase } from "@/lib/tostador/types";

interface StoreContextValue {
  database: AppDatabase;
  ready: boolean;
  persistenceError: string | null;
  updateDatabase: (update: (current: AppDatabase) => AppDatabase) => Promise<void>;
  replaceDatabase: (next: AppDatabase) => Promise<void>;
  resetDemo: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: PropsWithChildren) {
  const [database, setDatabase] = useState<AppDatabase>(createSeedDatabase);
  const [ready, setReady] = useState(false);
  const [persistenceError, setPersistenceError] = useState<string | null>(null);
  const current = useRef(database);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        let loaded = createSeedDatabase();
        if (saved) {
          try {
            const parsed: unknown = JSON.parse(saved);
            if (isAppDatabase(parsed)) loaded = parsed;
          } catch {
            // A damaged local record safely falls back to the demo seed.
          }
        }
        if (active) {
          current.current = loaded;
          setDatabase(loaded);
          setReady(true);
          if (!saved) void saveDatabase(loaded).catch(() => setPersistenceError("No se pudieron guardar los datos en este dispositivo."));
        }
      })
      .catch(() => {
        if (active) {
          setReady(true);
          setPersistenceError("No se pudo leer el almacenamiento local. Revisa el espacio disponible en el dispositivo.");
        }
      });
    return () => { active = false; };
  }, []);

  const persist = useCallback(async (next: AppDatabase) => {
    current.current = next;
    setDatabase(next);
    try {
      await saveDatabase(next);
      setPersistenceError(null);
    } catch {
      setPersistenceError("No se pudieron guardar los cambios en este dispositivo.");
      throw new Error("No se pudo guardar en el almacenamiento local.");
    }
  }, []);

  const updateDatabase = useCallback(async (update: (current: AppDatabase) => AppDatabase) => {
    await persist(update(current.current));
  }, [persist]);

  const replaceDatabase = useCallback(async (next: AppDatabase) => {
    await persist(next);
  }, [persist]);

  const resetDemo = useCallback(async () => {
    await persist(createSeedDatabase());
  }, [persist]);

  return (
    <StoreContext.Provider value={{ database, ready, persistenceError, updateDatabase, replaceDatabase, resetDemo }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useTostadorStore(): StoreContextValue {
  const value = useContext(StoreContext);
  if (!value) throw new Error("useTostadorStore debe usarse dentro de StoreProvider.");
  return value;
}
