//app/borrarRegistro.tsx
import React from "react";
import { View, Text, TouchableOpacity, Alert, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function BorrarRegistro() {
  const router = useRouter();

  const borrarTodoDirectamente = async () => {
    try {
      await AsyncStorage.clear();
      
      // Opcional: mostrar un mensaje breve que desaparece automáticamente
      Alert.alert("Datos borrados", "Los registros han sido eliminados", [
        { text: "OK", onPress: () => router.push("/") }
      ]);
      
      // Alternativa: redirigir directamente sin mostrar alerta
      // router.push("/");
    } catch (error) {
      console.error("Error al borrar datos:", error);
    }
  };

  // Luego, agrega este botón al final de tu JSX, dentro del ScrollView principal:

  return (
    <TouchableOpacity 
      style={styles.botonContainer}
      onPress={borrarTodoDirectamente}
    >
      <Text style={styles.textoBoton}>BORRAR TODOS LOS DATOS</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  botonContainer: {
    backgroundColor: "#FF3B30",
    borderRadius: 10,
    padding: 15,
    margin: 20,
    alignItems: "center",
  },
  textoBoton: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16,
  }
});