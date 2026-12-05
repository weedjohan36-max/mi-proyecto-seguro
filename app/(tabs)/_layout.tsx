import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StoreProvider } from "@/components/tostador/store-provider";
import { C } from "@/components/tostador/ui";

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const bottomPadding = Platform.OS === "web" ? 8 : Math.max(insets.bottom, 8);
  return <StoreProvider>
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: C.green,
      tabBarInactiveTintColor: C.muted,
      tabBarStyle: { height: 57 + bottomPadding, paddingTop: 7, paddingBottom: bottomPadding, backgroundColor: C.panel, borderTopColor: C.line, borderTopWidth: 1 },
      tabBarLabelStyle: { fontSize: 10, fontWeight: "700" },
    }}>
      <Tabs.Screen name="index" options={{ title: "Inicio", tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" size={size} color={String(color)} /> }} />
      <Tabs.Screen name="inventory" options={{ title: "Stock", tabBarIcon: ({ color, size }) => <Ionicons name="cube-outline" size={size} color={String(color)} /> }} />
      <Tabs.Screen name="recipes" options={{ title: "Recetas", tabBarIcon: ({ color, size }) => <Ionicons name="restaurant-outline" size={size} color={String(color)} /> }} />
      <Tabs.Screen name="waste" options={{ title: "Mermas", tabBarIcon: ({ color, size }) => <Ionicons name="remove-circle-outline" size={size} color={String(color)} /> }} />
      <Tabs.Screen name="more" options={{ title: "Más", tabBarIcon: ({ color, size }) => <Ionicons name="grid-outline" size={size} color={String(color)} /> }} />
    </Tabs>
  </StoreProvider>;
}
