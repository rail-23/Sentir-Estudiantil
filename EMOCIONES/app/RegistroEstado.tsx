import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import Slider from "@react-native-community/slider";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface Emocion {
  id: string;
  emoji: string;
  nivel: number;
  nombre: string;
  descripcion: string;
}

interface Registro {
  id: string;
  fecha: string;
  nombreCompleto: string;
  emociones: Emocion[];
  motivoEmocion: string;
  motivacion: number;
}

export default function RegistroEstado() {
  const router = useRouter();
  const [motivacion, setMotivacion] = useState<number>(0);
  const [nombreCompleto, setNombreCompleto] = useState<string>("");
  const [motivoEmocion, setMotivoEmocion] = useState<string>("");
  const [emocionesSeleccionadas, setEmocionesSeleccionadas] = useState<Emocion[]>([]);
  const [mostrarAgradecimiento, setMostrarAgradecimiento] = useState<boolean>(false);

  useEffect(() => {
    cargarEmocionesSeleccionadas();
  }, []);

  const cargarEmocionesSeleccionadas = async (): Promise<void> => {
    try {
      const emocionesGuardadas = await AsyncStorage.getItem("emocionesSeleccionadas");
      if (emocionesGuardadas) {
        setEmocionesSeleccionadas(JSON.parse(emocionesGuardadas));
      }
    } catch (error) {
      console.error("Error al cargar las emociones:", error);
    }
  };

  const guardarRespuestas = async (): Promise<void> => {
    if (!nombreCompleto.trim()) {
      Alert.alert("Campo requerido", "Por favor ingresa tu nombre completo");
      return;
    }

    if (!motivoEmocion.trim()) {
      Alert.alert("Campo requerido", "Por favor explica el motivo de tu emoción");
      return;
    }

    if (emocionesSeleccionadas.length === 0) {
      Alert.alert("Error", "No se han seleccionado emociones");
      return;
    }

    try {
      const registro: Registro = {
        id: Date.now().toString(),
        fecha: new Date().toISOString(),
        nombreCompleto,
        emociones: emocionesSeleccionadas,
        motivoEmocion,
        motivacion,
      };

      const registrosGuardados = await AsyncStorage.getItem("registrosEmociones");
      let registros: Registro[] = registrosGuardados ? JSON.parse(registrosGuardados) : [];

      registros.push(registro);

      await AsyncStorage.setItem("registrosEmociones", JSON.stringify(registros));

      setMostrarAgradecimiento(true);
    } catch (error) {
      console.error("Error al guardar el registro:", error);
      Alert.alert("Error", "No se pudieron guardar tus respuestas.");
    }
  };

  const irAEstadisticas = () => router.push("/estadisticas");
  const volverAInicio = () => router.push("/");

  if (mostrarAgradecimiento) {
    return (
      <View style={styles.contenedor}>
        <View style={styles.tarjetaGracias}>
          <Text style={styles.tituloGracias}>¡Gracias {nombreCompleto}!</Text>
          <Text style={styles.mensajeGracias}>
            Has registrado tu estado de ánimo correctamente.
          </Text>
          <View style={styles.botonesContainer}>
            <TouchableOpacity style={styles.botonEstadisticas} onPress={irAEstadisticas}>
              <Text style={styles.textoBotonEstadisticas}>Ver Estadísticas</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.botonVolver} onPress={volverAInicio}>
              <Text style={styles.textoBotonVolver}>Elegir otra emoción</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.contenedor}>
      {emocionesSeleccionadas.length > 0 ? (
        <>
          <View style={styles.seccionEmocion}>
            <Text style={styles.tituloSeccion}>Tus emociones seleccionadas</Text>
            {emocionesSeleccionadas.map((emocion, index) => (
              <View key={index} style={styles.tarjetaEmocion}>
                <View style={styles.headerEmocion}>
                  <Text style={styles.emojiGrande}>{emocion.emoji}</Text>
                  <Text style={styles.nombreEmocion}>{emocion.nombre}</Text>
                </View>
                <View style={styles.descripcionEmocion}>
                  <Text style={styles.tituloDescripcion}>¿Qué significa esta emoción?</Text>
                  <Text style={styles.textoDescripcion}>{emocion.descripcion}</Text>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.seccionFormulario}>
            <Text style={styles.tituloSeccion}>Cuéntanos más sobre ti</Text>

            <View style={styles.campoFormulario}>
              <Text style={styles.etiquetaCampo}>Nombre Completo:</Text>
              <TextInput
                style={styles.inputTexto}
                placeholder="Escribe tu nombre completo"
                value={nombreCompleto}
                onChangeText={setNombreCompleto}
              />
            </View>

            <View style={styles.campoFormulario}>
              <Text style={styles.etiquetaCampo}>¿Por qué te sientes así hoy?</Text>
              <TextInput
                style={[styles.inputTexto, styles.inputMultilinea]}
                placeholder="Describe el motivo de tu emoción..."
                value={motivoEmocion}
                onChangeText={setMotivoEmocion}
                multiline
                numberOfLines={4}
              />
            </View>

            <View style={styles.campoFormulario}>
              <Text style={styles.etiquetaCampo}>¿Cómo te sentirás mañana?</Text>
              <View style={styles.contenedorSlider}>
                <TouchableOpacity
                  style={styles.botonSlider}
                  onPress={() => setMotivacion(Math.max(0, motivacion - 10))}
                >
                  <Text style={styles.textoBotonSlider}>-</Text>
                </TouchableOpacity>

                {Platform.OS === "web" ? (
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={motivacion}
                    onChange={(e) => setMotivacion(parseInt(e.target.value))}
                    style={{ flex: 1 }}
                  />
                ) : (
                  <Slider
                    style={styles.slider}
                    minimumValue={0}
                    maximumValue={100}
                    step={1}
                    value={motivacion}
                    onValueChange={(value) => setMotivacion(value)}
                    minimumTrackTintColor="#4CAF50"
                    maximumTrackTintColor="#BDBDBD"
                    thumbTintColor="#4CAF50"
                  />
                )}

                <TouchableOpacity
                  style={styles.botonSlider}
                  onPress={() => setMotivacion(Math.min(100, motivacion + 10))}
                >
                  <Text style={styles.textoBotonSlider}>+</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.valorSlider}>Motivación: {motivacion}%</Text>
            </View>

            <TouchableOpacity style={styles.botonEnviar} onPress={guardarRespuestas}>
              <Text style={styles.textoBotonEnviar}>Enviar</Text>
            </TouchableOpacity>
          </View>
        </>
      ) : (
        <View style={styles.contenedorCargando}>
          <Text style={styles.textoCargando}>Cargando emociones...</Text>
          <TouchableOpacity style={styles.botonVolver} onPress={volverAInicio}>
            <Text style={styles.textoBotonVolver}>Volver al Inicio</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: "#FF9800" },
  seccionEmocion: { padding: 15 },
  tituloSeccion: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: 10,
  },
  tarjetaEmocion: {
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    padding: 15,
    marginBottom: 10,
  },
  headerEmocion: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  emojiGrande: { fontSize: 60, marginRight: 15 },
  nombreEmocion: { fontSize: 24, fontWeight: "bold", color: "#FF9800" },
  descripcionEmocion: { marginTop: 10 },
  tituloDescripcion: { fontSize: 16, fontWeight: "bold" },
  textoDescripcion: { fontSize: 14, color: "#333", marginTop: 5 },
  seccionFormulario: { padding: 15 },
  campoFormulario: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    padding: 10,
    marginBottom: 15,
  },
  etiquetaCampo: { fontSize: 14, fontWeight: "bold", marginBottom: 5 },
  inputTexto: {
    backgroundColor: "#F5F5F5",
    borderRadius: 5,
    padding: 10,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#DDD",
  },
  inputMultilinea: { height: 100, textAlignVertical: "top" },
  contenedorSlider: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  botonSlider: {
    width: 40,
    height: 40,
    backgroundColor: "#F5F5F5",
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#DDD",
  },
  textoBotonSlider: { fontSize: 22, fontWeight: "bold", color: "#4CAF50" },
  slider: { flex: 1, marginHorizontal: 10 },
  valorSlider: { fontSize: 16, textAlign: "center", marginTop: 5, color: "#333" },
  botonEnviar: {
    backgroundColor: "#4CAF50",
    borderRadius: 10,
    padding: 15,
    alignItems: "center",
  },
  textoBotonEnviar: { color: "#FFFFFF", fontWeight: "bold", fontSize: 18 },
  contenedorCargando: { flex: 1, justifyContent: "center", alignItems: "center" },
  textoCargando: { fontSize: 18, color: "#FFFFFF", marginBottom: 20 },
  tarjetaGracias: {
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    padding: 20,
    margin: 20,
    alignItems: "center",
  },
  tituloGracias: { fontSize: 24, fontWeight: "bold", color: "#4CAF50", marginBottom: 15 },
  mensajeGracias: { fontSize: 16, textAlign: "center", marginBottom: 30 },
  botonesContainer: { width: "100%", gap: 15 },
  botonEstadisticas: {
    backgroundColor: "#2196F3",
    borderRadius: 10,
    padding: 15,
    alignItems: "center",
  },
  textoBotonEstadisticas: { color: "#FFFFFF", fontWeight: "bold", fontSize: 16 },
  botonVolver: {
    backgroundColor: "#FF9800",
    borderRadius: 10,
    padding: 15,
    alignItems: "center",
  },
  textoBotonVolver: { color: "#FFFFFF", fontWeight: "bold", fontSize: 16 },
});
