import { Alert, Platform } from "react-native";

export const money = (value: number) => new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(Number(value) || 0);
export const quantity = (value: number) => new Intl.NumberFormat("es-MX", { maximumFractionDigits: 2 }).format(Number(value) || 0);

export function notify(title: string, message: string): void {
  if (Platform.OS === "web" && typeof window !== "undefined") window.alert(`${title}\n\n${message}`);
  else Alert.alert(title, message);
}

export function confirmAction(title: string, message: string, onConfirm: () => void): void {
  if (Platform.OS === "web" && typeof window !== "undefined") {
    if (window.confirm(`${title}\n\n${message}`)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: "Cancelar", style: "cancel" },
    { text: "Confirmar", style: "destructive", onPress: onConfirm },
  ]);
}
