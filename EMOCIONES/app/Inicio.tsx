import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import Slider from "@react-native-community/slider";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { backendUrl } from "./config";

interface EstadoAnimo {
  id: string;
  emoji: string;
  nivel: number;
  nombre: string;
}

const estadosAnimo: EstadoAnimo[] = [
  { id: "1", emoji: "😃", nivel: 0, nombre: "Felicidad" },
  { id: "2", emoji: "😍", nivel: 0, nombre: "Amor" },
  { id: "3", emoji: "😞", nivel: 0, nombre: "Tristeza" },
  { id: "4", emoji: "😒", nivel: 0, nombre: "Disgusto" },
];

export default function Inicio() {
  const router = useRouter();
  const [niveles, setNiveles] = useState<EstadoAnimo[]>(estadosAnimo);

  const actualizarNivel = (id: string, valor: number): void => {
    setNiveles((prev) =>
      prev.map((item) => (item.id === id ? { ...item, nivel: valor } : item))
    );
  };

  const guardarYContinuar = async (): Promise<void> => {
    const emocionesFiltradas = niveles.filter((e) => e.nivel > 0);

    if (emocionesFiltradas.length === 0) {
      Alert.alert("Aviso", "Por favor, indica tu nivel de emoción con al menos un slider");
      return;
    }

    try {
      const emocionesConDescripcion = await Promise.all(
        emocionesFiltradas.map(async (emocion) => {
          try {
            const res = await fetch(`${backendUrl}/api/descripcion-emocion`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ emocion: emocion.nombre }),
            });

            const data = await res.json();

            return {
              ...emocion,
              descripcion: data.descripcion || "Descripción no generada",
            };
          } catch (error) {
            console.error("Error al obtener descripción IA:", error);
            return {
              ...emocion,
              descripcion: "No se pudo obtener la descripción.",
            };
          }
        })
      );

      await AsyncStorage.setItem("emocionesSeleccionadas", JSON.stringify(emocionesConDescripcion));
      router.push("/registro-estado");
    } catch (error) {
      console.error("Error al generar descripciones:", error);
      Alert.alert("Error", "No se pudieron generar las descripciones de las emociones.");
    }
  };

  return (
    <View style={styles.contenedor}>
      <Text style={styles.titulo}>¿CÓMO ESTÁ TU ESTADO DE ÁNIMO HOY?</Text>

      <View style={styles.cuadroBlanco}>
        <FlatList
          data={niveles}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.itemEstado}>
              <Text style={styles.emoji}>{item.emoji}</Text>
              <View style={styles.infoContainer}>
                <Text style={styles.nombreEmocion}>{item.nombre}</Text>
                {Platform.OS === "web" ? (
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={item.nivel}
                    onChange={(e) =>
                      actualizarNivel(item.id, parseInt(e.target.value))
                    }
                    style={{ width: "100%" }}
                  />
                ) : (
                  <Slider
                    style={styles.slider}
                    minimumValue={0}
                    maximumValue={100}
                    step={1}
                    minimumTrackTintColor="#FFA500"
                    thumbTintColor="#FFA500"
                    value={item.nivel}
                    onValueChange={(value) =>
                      actualizarNivel(item.id, value)
                    }
                  />
                )}
              </View>
            </View>
          )}
        />
      </View>

      <TouchableOpacity style={styles.botonGracias} onPress={guardarYContinuar}>
        <Text style={styles.textoBoton}>✔️ CONTINUAR</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.botonGracias} onPress={() => router.push("./ReconocimientoFacial")}>
        <Text style={styles.textoBoton}>📷 RECONOCIMIENTO FACIAL</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FF9800",
    padding: 20,
  },
  titulo: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: 20,
  },
  cuadroBlanco: {
    backgroundColor: "#FFFFFF",
    width: "90%",
    borderRadius: 20,
    padding: 20,
    elevation: 5,
  },
  itemEstado: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  emoji: {
    fontSize: 45,
    marginRight: 15,
  },
  infoContainer: {
    flex: 1,
  },
  nombreEmocion: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 5,
  },
  slider: {
    width: "100%",
    height: 40,
  },
  botonGracias: {
    backgroundColor: "#FFFFFF",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
    marginTop: 20,
  },
  textoBoton: {
    color: "#FF9800",
    fontWeight: "bold",
    fontSize: 18,
  },
});
