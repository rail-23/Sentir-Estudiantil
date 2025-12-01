import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Dimensions } from "react-native";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import BorrarRegistro from './borrarRegistro';

interface Emocion {
  id: string;
  emoji: string;
  nombre: string;
  nivel: number;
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

interface ConteoEmocion {
  nombre: string;
  emoji: string;
  conteo: number;
}

export default function Estadisticas() {
  const router = useRouter();
  const [registros, setRegistros] = useState<Registro[]>([]);
  const [conteoEmociones, setConteoEmociones] = useState<ConteoEmocion[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const registrosGuardados = await AsyncStorage.getItem('registrosEmociones');
      if (registrosGuardados) {
        const registrosParseados: Registro[] = JSON.parse(registrosGuardados).map((r: any) => ({
          ...r,
          emociones: r.emociones ?? [], // asegura que emociones siempre sea un array
        }));
        setRegistros(registrosParseados);

        const conteo: Record<string, ConteoEmocion> = {};
        registrosParseados.forEach((registro) => {
          registro.emociones?.forEach((emocion) => {
            const key = `${emocion.nombre}_${emocion.emoji}`;
            if (!conteo[key]) {
              conteo[key] = { nombre: emocion.nombre, emoji: emocion.emoji, conteo: 0 };
            }
            conteo[key].conteo += 1;
          });
        });

        setConteoEmociones(Object.values(conteo).sort((a, b) => b.conteo - a.conteo));
      }
    } catch (error) {
      console.error("Error cargando datos:", error);
    } finally {
      setCargando(false);
    }
  };

  const obtenerPorcentaje = (conteo: number): number => {
    if (registros.length === 0) return 0;
    return Math.round((conteo / registros.length) * 100);
  };

  const formatearFecha = (fechaIso: string): string => {
    const fecha = new Date(fechaIso);
    return fecha.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const volverAInicio = () => router.push("/");

  const todasLasEmociones = registros.flatMap(r => r.emociones ?? []);

  if (cargando) {
    return (
      <View style={styles.contenedorCentrado}>
        <Text style={styles.textoCargando}>Cargando estadísticas...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.contenedor}>
      <View style={styles.header}>
        <Text style={styles.titulo}>Estadísticas de Emociones</Text>
        <Text style={styles.subtitulo}>Total de registros: {registros.length}</Text>
      </View>

      {registros.length > 0 ? (
        <>
          {/* Emociones más populares */}
          <View style={styles.seccion}>
            <Text style={styles.tituloSeccion}>Emociones más populares</Text>
            {conteoEmociones.map((emocion, index) => (
              <View key={index} style={styles.tarjetaEmocion}>
                <View style={styles.infoEmocion}>
                  <Text style={styles.emoji}>{emocion.emoji}</Text>
                  <View>
                    <Text style={styles.nombreEmocion}>{emocion.nombre}</Text>
                    <Text style={styles.conteoEmocion}>{emocion.conteo} registros</Text>
                  </View>
                </View>
                <View style={styles.barraContenedor}>
                  <View style={[styles.barraProgreso, { width: `${obtenerPorcentaje(emocion.conteo)}%` }]} />
                  <Text style={styles.porcentaje}>{obtenerPorcentaje(emocion.conteo)}%</Text>
                </View>
              </View>
            ))}
          </View>

          {/* Emociones seleccionadas */}
          <View style={styles.seccion}>
            <Text style={styles.tituloSeccion}>Emociones seleccionadas</Text>
            <View style={styles.emocionesContainer}>
              {todasLasEmociones.map((emocion, index) => (
                <View key={index} style={styles.emocionChip}>
                  <Text style={styles.emojiChip}>{emocion.emoji}</Text>
                  <Text style={styles.nombreEmocionChip}>{emocion.nombre}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Usuarios y sus emociones */}
          <View style={styles.seccion}>
            <Text style={styles.tituloSeccion}>Usuarios y sus emociones</Text>
            {registros.map((registro, index) => (
              <View key={index} style={styles.tarjetaUsuario}>
                <View style={styles.headerUsuario}>
                  <Text style={styles.nombreUsuario}>{registro.nombreCompleto}</Text>
                  <Text style={styles.fechaRegistro}>{formatearFecha(registro.fecha)}</Text>
                </View>
                <View style={styles.contenidoUsuario}>
                  <View style={styles.emocionesContainer}>
                    {registro.emociones?.map((emocion, emoIndex) => (
                      <View key={emoIndex} style={styles.emocionChip}>
                        <Text style={styles.emojiChip}>{emocion.emoji}</Text>
                        <Text style={styles.nombreEmocionChip}>{emocion.nombre}</Text>
                      </View>
                    ))}
                  </View>

                  <Text style={styles.motivoTitulo}>Motivo:</Text>
                  <Text style={styles.motivoTexto}>{registro.motivoEmocion}</Text>

                  <Text style={styles.motivacionTitulo}>
                    Motivación para el día siguiente: {registro.motivacion}%
                  </Text>
                </View>
              </View>
            ))}
          </View>

          {/* Botones */}
          <BorrarRegistro />
          <TouchableOpacity style={styles.botonVolver} onPress={volverAInicio}>
            <Text style={styles.textoBotonVolver}>Volver al Inicio</Text>
          </TouchableOpacity>
        </>
      ) : (
        <View style={styles.mensajeVacio}>
          <Text style={styles.textoVacio}>Aún no hay registros de emociones.</Text>
          <TouchableOpacity style={styles.botonVolver} onPress={volverAInicio}>
            <Text style={styles.textoBotonVolver}>Volver</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: "#FF9800" },
  contenedorCentrado: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#FF9800" },
  textoCargando: { fontSize: 18, color: "#FFF" },
  header: { padding: 20, alignItems: "center" },
  titulo: { fontSize: 24, fontWeight: "bold", color: "#FFF" },
  subtitulo: { fontSize: 16, color: "#FFF" },
  seccion: { marginBottom: 20, padding: 15 },
  tituloSeccion: { fontSize: 18, fontWeight: "bold", color: "#FFF", marginBottom: 10 },
  tarjetaEmocion: { backgroundColor: "#FFF", borderRadius: 10, padding: 15, marginBottom: 10 },
  infoEmocion: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  emoji: { fontSize: 30, marginRight: 10 },
  nombreEmocion: { fontSize: 16, fontWeight: "bold" },
  conteoEmocion: { fontSize: 14, color: "#666" },
  barraContenedor: { height: 20, backgroundColor: "#F0F0F0", borderRadius: 10, overflow: "hidden", position: "relative" },
  barraProgreso: { height: "100%", backgroundColor: "#4CAF50", borderRadius: 10 },
  porcentaje: { position: "absolute", right: 10, top: 1, fontSize: 12, fontWeight: "bold", color: "#333" },
  emocionesContainer: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  emocionChip: { flexDirection: "row", alignItems: "center", backgroundColor: "#FFF", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5, marginBottom: 6, marginRight: 8 },
  emojiChip: { fontSize: 18, marginRight: 5 },
  nombreEmocionChip: { fontSize: 14, fontWeight: "500" },
  tarjetaUsuario: { backgroundColor: "#FFF", borderRadius: 10, marginBottom: 15 },
  headerUsuario: { backgroundColor: "#EFEFEF", padding: 10, flexDirection: "row", justifyContent: "space-between" },
  nombreUsuario: { fontSize: 16, fontWeight: "bold" },
  fechaRegistro: { fontSize: 12, color: "#666" },
  contenidoUsuario: { padding: 15 },
  motivoTitulo: { fontSize: 14, fontWeight: "bold", marginTop: 10, marginBottom: 5 },
  motivoTexto: { fontSize: 14, color: "#333" },
  motivacionTitulo: { fontSize: 14, fontWeight: "bold", color: "#4CAF50", marginTop: 10 },
  mensajeVacio: { backgroundColor: "#FFF", borderRadius: 10, padding: 20, margin: 15, alignItems: "center" },
  textoVacio: { textAlign: "center", fontSize: 16, color: "#666" },
  botonVolver: { backgroundColor: "#FFF", borderRadius: 10, padding: 15, margin: 20, marginTop: 0, alignItems: "center" },
  textoBotonVolver: { color: "#FF9800", fontWeight: "bold", fontSize: 16 },
});

