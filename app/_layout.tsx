import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { colors } from "../constants/theme";

export default function RootLayout() {
  return (
    <>
      <Stack
        screenOptions={{
          headerShown: false,
          // color de fondo global para TODAS las pantallas
          contentStyle: { backgroundColor: colors.bg },
        }}
      />
      <StatusBar style="light" />
    </>
  );
}