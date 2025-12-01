import React, { useState } from "react";
import { View, Text, Button, Image, ActivityIndicator, StyleSheet, Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";
import axios from "axios";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { backendUrl } from "./config";

const apiKey = "AKJ3g-1nA6P813PriaYz8WHTJvZnnaQ3";
const apiSecret = "UsgZWjKXMmqWEDGXwYJVQ1v-fx4Nvoov";

export default function ReconocimientoFacial() {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [estadoMensaje, setEstadoMensaje] = useState("");
  const router = useRouter();

  const pickImage = async (fromCamera: boolean) => {
    let result: ImagePicker.ImagePickerResult;

    if (fromCamera) {
      result = await ImagePicker.launchCameraAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, quality: 0.8 });
    } else {
      result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, quality: 0.8 });
    }

    if (!result.canceled) {
      const uri = result.assets?.[0]?.uri || null;
      if (uri) {
        setImageUri(uri);
        analizarImagen(uri);
      }
    }
  };

  const analizarImagen = async (uri: string) => {
    try {
      setLoading(true);
      setEstadoMensaje("Analizando imagen facial...");

      const formData = new FormData();
      formData.append('image_file', {
        uri: uri,
        type: 'image/jpeg',
        name: 'photo.jpg',
      } as any);
      formData.append('api_key', apiKey);
      formData.append('api_secret', apiSecret);
      formData.append('return_attributes', 'emotion');

      const res = await axios.post('https://api-us.faceplusplus.com/facepp/v3/detect', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const faceData = res.data.faces?.[0]?.attributes?.emotion;

      if (!faceData) {
        Alert.alert("Error", "No se detectó ninguna cara en la imagen.");
        return;
      }

      const emocionDetectada = obtenerEmocionMayor(faceData);

      setEstadoMensaje("Generando descripción con IA...");

      // Obtener descripción desde tu backend IA
      let descripcionGenerada = "";
      try {
        const response = await fetch(`${backendUrl}/api/descripcion-emocion`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ emocion: emocionDetectada.nombre }),
        });
        const data = await response.json();
        descripcionGenerada = data.descripcion || "Descripción no generada";
      } catch (error) {
        console.error("Error al obtener descripción IA:", error);
        descripcionGenerada = "No se pudo obtener descripción dinámica.";
      }

      const emocionData = {
        id: Date.now().toString(),
        emoji: emocionDetectada.emoji,
        nivel: 100,
        nombre: emocionDetectada.nombre,
        descripcion: descripcionGenerada,
      };

      await AsyncStorage.setItem('emocionesSeleccionadas', JSON.stringify([emocionData]));

      Alert.alert("Emoción Detectada", `${emocionDetectada.emoji} ${emocionDetectada.nombre}`);
      router.push("/registro-estado");
    } catch (error: any) {
      console.error(error?.response?.data || error);
      Alert.alert("Error", "No se pudo analizar la imagen.");
    } finally {
      setLoading(false);
      setEstadoMensaje("");
    }
  };

  const obtenerEmocionMayor = (emociones: any) => {
    let mayor = { nombre: "", valor: 0 };

    for (const key in emociones) {
      if (emociones[key] > mayor.valor) {
        mayor = { nombre: key, valor: emociones[key] };
      }
    }

    const mapaEmociones: Record<string, string> = {
      happiness: "😃 Felicidad",
      anger: "😡 Enojo",
      sadness: "😢 Tristeza",
      surprise: "😲 Sorpresa",
      fear: "😨 Miedo",
      disgust: "🤢 Disgusto",
      neutral: "😐 Neutral",
    };

    const nombreCompleto = mapaEmociones[mayor.nombre] || "❓ Desconocido";
    const [emoji, ...resto] = nombreCompleto.split(" ");
    const nombre = resto.join(" ");

    return { nombre, emoji };
  };

  return (
    <View style={styles.container}>
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FFF" />
          <Text style={styles.loadingText}>{estadoMensaje}</Text>
        </View>
      ) : (
        <>
          <Text style={styles.title}>Reconocimiento Facial de Emociones</Text>

          <View style={styles.buttonsContainer}>
            <Button title="Tomar Foto" onPress={() => pickImage(true)} />
            <Button title="Elegir de Galería" onPress={() => pickImage(false)} />
          </View>

          {imageUri && (
            <Image source={{ uri: imageUri }} style={styles.image} />
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FF9800",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#FFF",
    marginBottom: 20,
    textAlign: "center",
  },
  buttonsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
    marginBottom: 20,
  },
  image: {
    width: 250,
    height: 250,
    borderRadius: 20,
    marginTop: 20,
  },
  loadingContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    marginTop: 10,
    color: "#FFF",
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
  },
});
