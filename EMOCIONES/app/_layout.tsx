import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack screenOptions={{ 
      headerShown: false,
      animation: "slide_from_right"
    }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="registro-estado" />
      <Stack.Screen name="estadisticas" />
      <Stack.Screen name="ReconocimientoFacial" /> {/* <-- agregado */}
    </Stack>
  );
}
