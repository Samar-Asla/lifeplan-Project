import CategoryCard from "@/components/CategoryCard";
import DocumentItem from "@/components/DocumentItem";
import { darkTheme, lightTheme } from "@/constants/theme";
import { AuthContext } from "@/context/AuthContext";
import { ThemeContext } from "@/context/ThemeContext";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import * as DocumentPicker from "expo-document-picker";
import { Directory, File, Paths } from "expo-file-system";
import * as FileSystem from "expo-file-system/legacy";
import * as ImagePicker from "expo-image-picker";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useContext, useState } from "react";
import {
  FlatList,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  getDocumentExtension,
  getDocuments,
  uploadDocument,
} from "../../lib/documents";
interface SelectedDocument {
  name: string;
  uri: string;
}

interface StoredDocument {
  id: number;
  name: string;
  category: string;
  file_path: string;
  created_at: string;
}

const Documents = () => {
  const { session } = useContext(AuthContext);
  const { theme } = useContext(ThemeContext);
  const [document, setDocument] = useState<SelectedDocument | null>(null);
  const [documents, setDocuments] = useState<StoredDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState<string | null>(null);
  const [trigger, setTrigger] = useState(0);
  const [message, setMessage] = useState("");
  const [category, setCategory] = useState("Overig");
  const [filterCategory, setFilterCategory] = useState("Recent");
  const [showCategories, setShowCategories] = useState(false);
  const [selectedImage, setSelectedImage] =
    useState<ImagePicker.ImagePickerAsset | null>(null);
  const [savingImage, setSavingImage] = useState(false);
  const userId = session?.user.id;

  const colors = theme === "dark" ? darkTheme : lightTheme;

  useFocusEffect(
    useCallback(() => {
      setDocument(null);
      setMessage("");
      let cancelled = false;

      const loadDocuments = async () => {
        setDocuments([]);
        setLoading(true);
        setListError(null);

        if (!userId) {
          setLoading(false);
          return;
        }

        const storageKey = `documents-list-${userId}`;
        let savedListAvailable = false;

        // Lees eerst de opgeslagen lijst op dit toestel.
        try {
          const value = await AsyncStorage.getItem(storageKey);

          if (cancelled) {
            return;
          }

          if (value !== null) {
            const savedDocuments: StoredDocument[] = JSON.parse(value);

            setDocuments(savedDocuments);
            savedListAvailable = true;
            setLoading(false);
          }
        } catch {
          // Probeer de lijst nog via Supabase te laden.
        }

        // Haal daarna de nieuwste lijst op.
        try {
          const { data, error } = await getDocuments();

          if (cancelled) {
            return;
          }

          if (error) {
            throw new Error(error.message);
          }

          if (data !== null) {
            setDocuments(data);

            try {
              await AsyncStorage.setItem(storageKey, JSON.stringify(data));
            } catch {
              if (!cancelled) {
                setListError(
                  "De lijst is geladen, maar kon niet lokaal worden opgeslagen.",
                );
              }
            }
          }
        } catch {
          if (!cancelled) {
            if (savedListAvailable) {
              setListError("Vernieuwen mislukt. Je ziet de opgeslagen lijst.");
            } else {
              setListError("De documenten konden niet worden geladen.");
            }
          }
        } finally {
          if (!cancelled) {
            setLoading(false);
          }
        }
      };

      loadDocuments();

      return () => {
        cancelled = true;
      };
    }, [userId, trigger]),
  );

  const reload = () => {
    setTrigger((previous) => previous + 1);
  };
  const pickDocument = async () => {
    setMessage("");

    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        multiple: false,
        copyToCacheDirectory: false,
      });

      if (result.canceled) {
        setMessage("Geen bestand geselecteerd.");
        return;
      }

      const selectedFile = result.assets[0];

      const folder = new Directory(Paths.document, "LifePlan", "documenten");

      folder.create({
        intermediates: true,
        idempotent: true,
      });

      const savedFile = new File(folder, `${Date.now()}.pdf`);
      await FileSystem.copyAsync({
        from: selectedFile.uri,
        to: savedFile.uri,
      });
      const uploadedDocument = await uploadDocument(
        selectedFile.name,
        savedFile.uri,
        category,
      );

      await AsyncStorage.setItem(
        `document-local-${uploadedDocument.id}`,
        JSON.stringify({
          name: selectedFile.name,
          uri: savedFile.uri,
        }),
      );
      reload();
      setDocument({
        name: selectedFile.name,
        uri: savedFile.uri,
      });

      setMessage("Het document is op dit toestel en in je account opgeslagen.");
    } catch (error) {
      console.error("Document importeren mislukt:", error);

      setMessage("Het bestand kon niet worden geïmporteerd.");
    }
  };
  const pickImage = async () => {
    setMessage("");

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: false,
        quality: 0.8,
      });

      if (result.canceled) {
        return;
      }

      setSelectedImage(result.assets[0]);
    } catch {
      setMessage("De afbeelding kon niet worden geselecteerd.");
    }
  };
  const takePhoto = async () => {
    setMessage("");

    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();

      if (!permission.granted) {
        setMessage(
          "Geen toegang tot de camera. Je kunt toegang toestaan via de instellingen van je telefoon.",
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: false,
        quality: 0.8,
      });

      if (result.canceled) {
        return;
      }

      setSelectedImage(result.assets[0]);
    } catch {
      setMessage("De foto kon niet worden gemaakt.");
    }
  };

  const saveImage = async () => {
    if (!selectedImage || savingImage) {
      return;
    }

    if (!selectedImage.mimeType) {
      setMessage("Het type van deze afbeelding kon niet worden bepaald.");
      return;
    }
    setSavingImage(true);
    setMessage("");

    let uploaded = false;

    try {
      const mimeType = selectedImage.mimeType;
      const extension = getDocumentExtension(mimeType);

      const folder = new Directory(Paths.document, "LifePlan", "documenten");

      folder.create({
        intermediates: true,
        idempotent: true,
      });

      const savedFile = new File(folder, `foto-${Date.now()}.${extension}`);

      await FileSystem.copyAsync({
        from: selectedImage.uri,
        to: savedFile.uri,
      });

      const name = selectedImage.fileName
        ? selectedImage.fileName
        : savedFile.name;

      const uploadedDocument = await uploadDocument(
        name,
        savedFile.uri,
        category,
        mimeType,
      );

      uploaded = true;

      await AsyncStorage.setItem(
        `document-local-${uploadedDocument.id}`,
        JSON.stringify({
          name: name,
          uri: savedFile.uri,
        }),
      );

      setSelectedImage(null);
      reload();
    } catch (error) {
      if (uploaded) {
        setSelectedImage(null);
        reload();

        setMessage(
          "De foto staat in je account, maar de lokale registratie is niet gelukt.",
        );
      } else {
        setMessage("De foto kon niet worden opgeslagen.");
      }
    } finally {
      setSavingImage(false);
    }
  };

  const visibleDocuments = documents.filter((item) => {
    if (filterCategory === "Alle" || filterCategory === "Recent") {
      return true;
    }
    return item.category === filterCategory;
  });
  const getCategoryColor = (category: string) => {
    if (category === "Factuur") {
      return "#F8EFE5";
    }

    if (category === "Studie") {
      return "#EEE8F8";
    }

    if (category === "Persoonlijk") {
      return "#E3EFE7";
    }

    return "#E5EBF8";
  };

  if (selectedImage) {
    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: colors.background }}
        contentContainerStyle={{ padding: 24, gap: 16 }}
      >
        <Text style={[styles.title, { color: colors.text }]}>
          Foto controleren
        </Text>
        <Image
          source={{ uri: selectedImage.uri }}
          style={styles.preview}
          resizeMode="contain"
        />
        <Text style={{ color: colors.text }}>Categorie: {category}</Text>
        <Pressable
          style={[styles.saveButton, savingImage && styles.disabledButton]}
          onPress={saveImage}
          disabled={savingImage}
        >
          <Text style={styles.saveButtonText}>
            {savingImage ? "Opslaan..." : "Foto opslaan"}
          </Text>
        </Pressable>
        <Pressable
          style={[styles.cancelButton, savingImage && styles.disabledButton]}
          onPress={() => setSelectedImage(null)}
          disabled={savingImage}
        >
          <Text style={styles.cancelButtonText}>Annuleren</Text>
        </Pressable>
        {message !== "" && (
          <Text style={{ color: colors.text }}>{message}</Text>
        )}
      </ScrollView>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>
        Mijn documenten
      </Text>

      <Text style={{ color: colors.text }}>Mijn mappen</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {["Factuur", "Studie", "Persoonlijk", "Overig"].map((option) => (
          <CategoryCard
            key={option}
            title={option === "Factuur" ? "Facturen" : option}
            count={documents.filter((item) => item.category === option).length}
            onPress={() => setFilterCategory(option)}
            color={getCategoryColor(option)}
            selected={filterCategory === option}
          />
        ))}
      </View>
      <Pressable
        style={styles.showAllButton}
        onPress={() =>
          setFilterCategory(filterCategory === "Alle" ? "Recent" : "Alle")
        }
      >
        <Text style={styles.showAllText}>
          {filterCategory === "Alle" ? "Toon minder" : "Toon alles"}
        </Text>
      </Pressable>

      <Text
        style={{
          fontSize: 18,
          fontWeight: "700",
          color: colors.text,
        }}
      >
        {filterCategory === "Recent"
          ? "Recente documenten"
          : filterCategory === "Alle"
            ? "Alle documenten"
            : filterCategory === "Factuur"
              ? "Factuur"
              : filterCategory}
      </Text>
      <FlatList
        style={{ flex: 1 }}
        data={
          filterCategory === "Recent"
            ? visibleDocuments.slice(0, 2)
            : visibleDocuments
        }
        keyExtractor={(item) => item.id.toString()}
        refreshing={loading}
        onRefresh={reload}
        renderItem={({ item }) => (
          <DocumentItem
            name={item.name}
            category={item.category}
            createdAt={item.created_at}
            onPress={() =>
              router.push({
                pathname: "/documents/[id]",
                params: { id: String(item.id) },
              })
            }
          />
        )}
        ListFooterComponent={
          <View style={{ gap: 12, paddingVertical: 16 }}>
            <Text style={{ color: colors.text }}>
              Categorie voor het nieuwe document
            </Text>
            <Pressable
              style={[styles.input, { backgroundColor: colors.card }]}
              onPress={() => setShowCategories(!showCategories)}
            >
              <Text style={{ color: colors.text }}>{category} ▾</Text>
            </Pressable>

            {showCategories && (
              <View>
                {["Studie", "Factuur", "Persoonlijk", "Overig"].map(
                  (option) => (
                    <Pressable
                      key={option}
                      style={[styles.input, { backgroundColor: colors.card }]}
                      onPress={() => {
                        setCategory(option);
                        setShowCategories(false);
                      }}
                    >
                      <Text style={{ color: colors.text }}>{option}</Text>
                    </Pressable>
                  ),
                )}
              </View>
            )}
            <View style={styles.actions}>
              <Pressable
                style={[styles.actionButton, { backgroundColor: "#E3EFE7" }]}
                onPress={takePhoto}
                disabled={savingImage}
              >
                <Text style={styles.actionText}>Foto maken</Text>
              </Pressable>

              <Pressable
                style={[styles.actionButton, { backgroundColor: "#EEE8F8" }]}
                onPress={pickImage}
                disabled={savingImage}
              >
                <Text style={styles.actionText}>Uit galerij</Text>
              </Pressable>

              <Pressable
                style={[styles.actionButton, { backgroundColor: "#E5EBF8" }]}
                onPress={pickDocument}
                disabled={savingImage}
              >
                <Text style={styles.actionText}>Bestand importeren</Text>
              </Pressable>
            </View>

            {document && (
              <View>
                <Text style={{ color: colors.text }}>
                  Geselecteerd bestand:
                </Text>
                <Text style={{ color: colors.text }}>{document.name}</Text>
              </View>
            )}

            {message !== "" && (
              <Text style={{ color: colors.text }}>{message}</Text>
            )}

            {listError && (
              <Text style={{ color: theme === "dark" ? "#E88B8B" : "#B91C1C" }}>
                {listError}
              </Text>
            )}
          </View>
        }
        ListEmptyComponent={
          !loading && !listError ? (
            <Text style={{ color: colors.text }}>
              Je hebt nog geen documenten.
            </Text>
          ) : undefined
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Constants.statusBarHeight,
    padding: 24,
    gap: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
  },
  input: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    padding: 12,
  },
  preview: {
    width: "100%",
    height: 180,
  },

  actions: {
    flexDirection: "row",
    gap: 8,
  },
  actionButton: {
    flex: 1,
    minHeight: 76,
    padding: 10,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  actionText: {
    fontSize: 13,
    fontWeight: "600",
    textAlign: "center",
    color: "#25332D",
  },
  removePhoto: {
    alignSelf: "flex-end",
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#FEE2E2",
    alignItems: "center",
    justifyContent: "center",
  },
  removePhotoText: {
    fontSize: 28,
    color: "#B91C1C",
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
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  cancelButton: {
    minHeight: 50,
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#F1F5F2",
    borderWidth: 1,
    borderColor: "#CBD8CF",
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButtonText: {
    color: "#37654F",
    fontSize: 16,
    fontWeight: "600",
  },
  disabledButton: {
    opacity: 0.5,
  },
  showAllButton: {
    alignSelf: "flex-end",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "#E3EFE7",
  },
  showAllText: {
    color: "#37654F",
    fontSize: 14,
    fontWeight: "600",
  },
});

export default Documents;
