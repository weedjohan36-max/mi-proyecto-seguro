import { useState } from "react";
import { Platform, Text } from "react-native";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { useTostadorStore } from "@/components/tostador/store-provider";
import { parseBackup } from "@/lib/tostador/storage";
import { confirmAction, notify } from "@/lib/tostador/format";
import { Button, Card, C, Notice, SectionTitle } from "./ui";

export function BackupSection() {
  const { database, replaceDatabase, resetDemo, persistenceError } = useTostadorStore();
  const [working, setWorking] = useState(false);

  const exportBackup = async () => {
    setWorking(true);
    try {
      const contents = JSON.stringify(database, null, 2);
      const filename = `tostador-qr-respaldo-${localDay()}.json`;
      if (Platform.OS === "web" && typeof document !== "undefined") {
        const url = URL.createObjectURL(new Blob([contents], { type: "application/json" }));
        const anchor = document.createElement("a");
        anchor.href = url; anchor.download = filename; anchor.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } else {
        if (!FileSystem.cacheDirectory) throw new Error("No se encontró una carpeta local para el respaldo.");
        const uri = `${FileSystem.cacheDirectory}${filename}`;
        await FileSystem.writeAsStringAsync(uri, contents, { encoding: FileSystem.EncodingType.UTF8 });
        const canShare = await Sharing.isAvailableAsync();
        if (!canShare) throw new Error("El dispositivo no tiene disponible la opción para compartir archivos.");
        await Sharing.shareAsync(uri, { mimeType: "application/json", dialogTitle: "Compartir respaldo de Tostador QR" });
      }
    } catch (error) { notify("No se pudo exportar", error instanceof Error ? error.message : "Inténtalo de nuevo."); }
    finally { setWorking(false); }
  };

  const importBackup = async () => {
    setWorking(true);
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: ["application/json", "text/json"], copyToCacheDirectory: true, multiple: false });
      if (result.canceled) return;
      const asset = result.assets[0];
      const contents = Platform.OS === "web" ? await (await fetch(asset.uri)).text() : await FileSystem.readAsStringAsync(asset.uri, { encoding: FileSystem.EncodingType.UTF8 });
      const parsed = parseBackup(contents);
      await replaceDatabase(parsed);
      notify("Respaldo importado", "Los datos guardados localmente se reemplazaron por el respaldo seleccionado.");
    } catch (error) { notify("No se pudo importar", error instanceof Error ? error.message : "Archivo inválido o incompatible."); }
    finally { setWorking(false); }
  };

  const restoreDemo = () => confirmAction("Restablecer demo", "Se reemplazarán los datos actuales por los ejemplos iniciales. Exporta un respaldo antes si quieres conservarlos.", () => {
    void resetDemo().then(() => notify("Demo restaurada", "Se cargaron nuevamente los ingredientes y recetas de ejemplo.")).catch(() => notify("No se pudo restablecer", "Revisa el almacenamiento local del dispositivo."));
  });

  return <>
    <Card>
      <SectionTitle title="Respaldo local" detail="JSON · solo en este dispositivo" />
      {persistenceError ? <Notice tone="red">{persistenceError}</Notice> : null}
      <Text style={{ color: C.muted, fontSize: 13, lineHeight: 20 }}>Exporta una copia antes de cambiar de teléfono o restablecer la demo. Los respaldos no se sincronizan automáticamente.</Text>
      <Button title={working ? "Procesando…" : "Exportar respaldo JSON"} onPress={() => void exportBackup()} disabled={working} />
      <Button title="Importar respaldo JSON" kind="soft" onPress={() => void importBackup()} disabled={working} />
      <Button title="Restablecer datos demo" kind="danger" onPress={restoreDemo} disabled={working} />
    </Card>
    <Card style={{ backgroundColor: C.paleAmber, borderColor: "#F0D9B7" }}>
      <SectionTitle title="Importante" />
      <Text style={{ color: C.amber, fontSize: 12, lineHeight: 18 }}>Versión de prueba: los datos se guardan únicamente en este dispositivo. No sincroniza entre teléfonos ni se conecta a caja/POS. Exporta respaldos con frecuencia. No uses datos reales sensibles.</Text>
    </Card>
  </>;
}

function localDay() { const date = new Date(); return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`; }
