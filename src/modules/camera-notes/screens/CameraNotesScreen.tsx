import { AppCard, AppHeader, AppInput, Screen } from "@/components";
import { colors } from "@/theme";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import {
  Alert,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface NoteItem {
  id: string;
  text: string;
  imageUri: string | null;
  createdAt: string;
  isConfirmingDelete?: boolean;
}

const MAX_SIZE = 6 * 1024 * 1024; // 6 MB

export function CameraNotesScreen() {
  const [noteText, setNoteText] = useState("");
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [savedNotes, setSavedNotes] = useState<NoteItem[]>([]);
  const [confirmRemove, setConfirmRemove] = useState(false);

  const pickImage = async (useCamera: boolean) => {
    const perm = useCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!perm.granted) {
      Alert.alert("Permiso denegado", "Se necesitan permisos para continuar.");
      return;
    }

    const res = useCamera
      ? await ImagePicker.launchCameraAsync({
          mediaTypes: ["images"],
          allowsEditing: true,
          aspect: [4, 3],
          quality: 0.8,
        })
      : await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          allowsEditing: true,
          aspect: [4, 3],
          quality: 0.8,
        });

    if (!res.canceled && res.assets?.[0]) {
      if (res.assets[0].fileSize && res.assets[0].fileSize > MAX_SIZE) {
        Alert.alert("Archivo muy pesado", "El límite máximo es de 6 MB.");
        return;
      }
      setImageUri(res.assets[0].uri);
      setConfirmRemove(false);
    }
  };

  const saveNote = () => {
    if (!noteText.trim() && !imageUri) {
      Alert.alert("Campos vacíos", "Escribe una nota o adjunta una imagen.");
      return;
    }
    setSavedNotes([
      {
        id: Date.now().toString(),
        text: noteText.trim() || "Captura sin descripción",
        imageUri,
        createdAt: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
      ...savedNotes,
    ]);
    setNoteText("");
    setImageUri(null);
    setConfirmRemove(false);
  };

  return (
    <Screen scrollable>
      <AppHeader
        title="Cámara y notas"
        subtitle="Capturas, adjuntos y apuntes"
        showBack
      />

      <View style={styles.container}>
        <AppCard style={styles.card}>
          <Text style={styles.title}>Nota u Observación</Text>
          <AppInput
            placeholder="Escribe los detalles..."
            value={noteText}
            onChangeText={setNoteText}
          />
        </AppCard>

        <AppCard style={styles.card}>
          <Text style={styles.title}>Evidencia Fotográfica (Máx. 6 MB)</Text>
          {imageUri ? (
            <View style={styles.center}>
              <Image source={{ uri: imageUri }} style={styles.preview} />
              <View style={styles.row}>
                <TouchableOpacity
                  style={styles.btnBlue}
                  onPress={() => pickImage(true)}
                >
                  <Text style={styles.txtWhite} numberOfLines={1}>
                    Cambiar foto
                  </Text>
                </TouchableOpacity>
                {confirmRemove ? (
                  <View style={styles.confirmBox}>
                    <Text style={styles.confirmTxt}>¿Quitar?</Text>
                    <View style={styles.row}>
                      <TouchableOpacity
                        style={styles.btnBlue}
                        onPress={() => setConfirmRemove(false)}
                      >
                        <Text style={styles.txtWhite}>No</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.btnRed}
                        onPress={() => {
                          setImageUri(null);
                          setConfirmRemove(false);
                        }}
                      >
                        <Text style={styles.txtDark}>Sí</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ) : (
                  <TouchableOpacity
                    style={styles.btnRed}
                    onPress={() => setConfirmRemove(true)}
                  >
                    <Text style={styles.txtDark} numberOfLines={1}>
                      Quitar foto
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ) : (
            <View style={styles.row}>
              <TouchableOpacity
                style={styles.btnPrimary}
                onPress={() => pickImage(true)}
              >
                <Text style={styles.txtWhite}>Cámara</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.btnPrimary}
                onPress={() => pickImage(false)}
              >
                <Text style={styles.txtWhite}>Galería</Text>
              </TouchableOpacity>
            </View>
          )}
        </AppCard>

        <TouchableOpacity style={styles.btnGreen} onPress={saveNote}>
          <Text style={styles.txtGreen}>Guardar Registro</Text>
        </TouchableOpacity>

        {savedNotes.length > 0 && (
          <View style={styles.container}>
            <Text style={styles.title}>
              Registros recientes ({savedNotes.length})
            </Text>
            {savedNotes.map((item) => (
              <AppCard key={item.id} style={styles.card}>
                <Text style={styles.subtext}>Hoy a las {item.createdAt}</Text>
                <Text style={styles.body}>{item.text}</Text>
                {item.imageUri && (
                  <Image
                    source={{ uri: item.imageUri }}
                    style={styles.preview}
                  />
                )}
                {item.isConfirmingDelete ? (
                  <View style={styles.confirmBox}>
                    <Text style={styles.confirmTxt}>
                      ¿Eliminar este registro?
                    </Text>
                    <View style={styles.row}>
                      <TouchableOpacity
                        style={styles.btnBlue}
                        onPress={() =>
                          setSavedNotes(
                            savedNotes.map((n) =>
                              n.id === item.id
                                ? { ...n, isConfirmingDelete: false }
                                : n,
                            ),
                          )
                        }
                      >
                        <Text style={styles.txtWhite}>Cancelar</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.btnRed}
                        onPress={() =>
                          setSavedNotes(
                            savedNotes.filter((n) => n.id !== item.id),
                          )
                        }
                      >
                        <Text style={styles.txtDark}>Eliminar</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ) : (
                  <TouchableOpacity
                    style={styles.btnRed}
                    onPress={() =>
                      setSavedNotes(
                        savedNotes.map((n) =>
                          n.id === item.id
                            ? { ...n, isConfirmingDelete: true }
                            : n,
                        ),
                      )
                    }
                  >
                    <Text style={styles.txtDark}>Eliminar registro</Text>
                  </TouchableOpacity>
                )}
              </AppCard>
            ))}
          </View>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 16 },
  card: { marginBottom: 4 },
  title: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.text,
    marginBottom: 12,
  },
  subtext: { fontSize: 12, color: colors.muted },
  body: { fontSize: 15, color: colors.text, marginVertical: 4 },
  row: { flexDirection: "row", gap: 10, width: "100%" },
  center: { alignItems: "center", gap: 12, width: "100%" },
  preview: { width: "100%", height: 180, borderRadius: 8, resizeMode: "cover" },
  btnPrimary: {
    flex: 1,
    backgroundColor: "#2563eb",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  btnBlue: {
    flex: 1,
    backgroundColor: "#3b82f6",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  btnGreen: {
    backgroundColor: "#00a669",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  btnRed: {
    flex: 1,
    backgroundColor: "#f74b4b",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  txtWhite: { color: "#ffffff", fontSize: 14, fontWeight: "600" },
  txtDark: { color: "#ffffff", fontSize: 14, fontWeight: "700" },
  txtGreen: { color: "#ffffff", fontSize: 16, fontWeight: "bold" },
  confirmBox: {
    flex: 1,
    backgroundColor: "#fef2f2",
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#fca5a5",
    gap: 6,
  },
  confirmTxt: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#991b1b",
    textAlign: "center",
  },
});
