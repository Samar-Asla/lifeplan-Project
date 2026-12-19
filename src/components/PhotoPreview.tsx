import { darkTheme, lightTheme } from "@/constants/theme";
import { ThemeContext } from "@/context/ThemeContext";
import { useContext } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text } from "react-native";

interface PhotoPreviewProps {
  uri: string;
  category: string;
  saving: boolean;
  message: string;
  onSave: () => void;
  onCancel: () => void;
}

const PhotoPreview = ({
  uri,
  category,
  saving,
  message,
  onSave,
  onCancel,
}: PhotoPreviewProps) => {
  const { theme } = useContext(ThemeContext);
  const colors = theme === "dark" ? darkTheme : lightTheme;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.title, { color: colors.text }]}>
        Foto controleren
      </Text>

      <Image
        source={{ uri: uri }}
        style={styles.preview}
        resizeMode="contain"
      />

      <Text style={{ color: colors.text }}>Categorie: {category}</Text>

      <Pressable
        style={[styles.saveButton, saving && styles.disabledButton]}
        onPress={onSave}
        disabled={saving}
      >
        <Text style={styles.saveButtonText}>
          {saving ? "Opslaan..." : "Foto opslaan"}
        </Text>
      </Pressable>

      <Pressable
        style={[styles.cancelButton, saving && styles.disabledButton]}
        onPress={onCancel}
        disabled={saving}
      >
        <Text style={styles.cancelButtonText}>Annuleren</Text>
      </Pressable>

      {message !== "" && <Text style={{ color: colors.text }}>{message}</Text>}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    padding: 24,
    gap: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
  },
  preview: {
    width: "100%",
    height: 180,
  },
  saveButton: {
    minHeight: 50,
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#37654F",
    alignItems: "center",
    justifyContent: "center",
  },
  saveButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  cancelButton: {
    minHeight: 50,
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#E3EFE7",
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#37654F",
  },
  disabledButton: {
    opacity: 0.5,
  },
});

export default PhotoPreview;
