import { useState } from "react";
import { View, Text, Platform } from "react-native";
import * as Print from "expo-print";
import QRCode from "qrcode";
import { useTostadorStore } from "@/components/tostador/store-provider";
import { notify } from "@/lib/tostador/format";
import { Button, Card, C, Notice, SectionTitle } from "./ui";
import { QRCodeView } from "./qr-code";

export function LabelsSection() {
  const { database } = useTostadorStore();
  const [printing, setPrinting] = useState(false);
  const printLabels = async () => {
    if (!database.ingredients.length) return;
    setPrinting(true);
    try {
      const labels = await Promise.all(database.ingredients.map(async (item) => {
        const svg = await QRCode.toString(item.id, { type: "svg", errorCorrectionLevel: "M", margin: 2, color: { dark: "#163D35", light: "#FFFFFF" } });
        return `<article class="label"><h2>${escapeHtml(item.name)}</h2><div class="qr">${svg}</div><p>${escapeHtml(item.id)}</p></article>`;
      }));
      const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><style>
        @page{margin:10mm}*{box-sizing:border-box}body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#17231e;margin:0;display:flex;flex-wrap:wrap;gap:10mm}.label{border:1px dashed #a7b5ab;border-radius:10px;padding:7mm;text-align:center;width:48mm;break-inside:avoid}.label h2{font-size:12pt;margin:0 0 3mm}.qr svg{width:32mm;height:32mm}.label p{font-size:8pt;color:#65756d;margin:2mm 0 0;word-break:break-all}
      </style></head><body>${labels.join("")}</body></html>`;
      if (Platform.OS === "web" && typeof window !== "undefined") {
        await Print.printAsync({ html });
      } else {
        await Print.printAsync({ html, width: 612, height: 792 });
      }
    } catch (error) { notify("No se pudo abrir la impresión", error instanceof Error ? error.message : "Inténtalo de nuevo."); }
    finally { setPrinting(false); }
  };

  return <>
    <Card>
      <SectionTitle title="Etiquetas QR" detail={`${database.ingredients.length} ingredientes`} />
      <Notice>El QR contiene el identificador interno del ingrediente. Esta versión no escanea con la cámara.</Notice>
      <Button title={printing ? "Preparando…" : "Imprimir etiquetas"} onPress={() => void printLabels()} disabled={printing || database.ingredients.length === 0} />
    </Card>
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, justifyContent: "center" }}>
      {database.ingredients.map((item) => <Card key={item.id} style={{ width: "47%", minWidth: 145, alignItems: "center", padding: 12, gap: 8 }}>
        <Text numberOfLines={1} style={{ color: C.ink, fontWeight: "800", fontSize: 13, alignSelf: "stretch", textAlign: "center" }}>{item.name}</Text>
        <QRCodeView value={item.id} size={105} />
      </Card>)}
    </View>
  </>;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" })[char] ?? char);
}
