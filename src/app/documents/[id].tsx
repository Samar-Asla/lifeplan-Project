import { darkTheme, lightTheme } from "@/constants/theme";
import { AuthContext } from "@/context/AuthContext";
import { TasksContext } from "@/context/TasksContext";
import { ThemeContext } from "@/context/ThemeContext";
import {
  deleteDocument,
  downloadDocumentForOffline,
  getDocuments,
  linkDocumentToTask,
} from "@/lib/documents";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { File } from "expo-file-system";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useContext, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

interface LocalDocument {
  name: string;
  uri: string;
}

interface CachedDocument {
  id: number;
  category: string;
  task_id: number | null;
}

const DocumentDetails = () => {
  const { session } = useContext(AuthContext);
  const { tasks } = useContext(TasksContext);
  const { id } = useLocalSearchParams<{ id: string }>();
  const { theme } = useContext(ThemeContext);
  const [document, setDocument] = useState<LocalDocument | null>(null);
  const [category, setCategory] = useState("");
  const [offlineAvailable, setOfflineAvailable] = useState(false);
  const [loading, setLoading] = useState(true);
  const [opening, setOpening] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);
  const [showTasks, setShowTasks] = useState(false);
  const [savingLink, setSavingLink] = useState(false);
  const [linkMessage, setLinkMessage] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const colors = theme === "dark" ? darkTheme : lightTheme;

  useFocusEffect(
    useCallback(() => {
      setLinkMessage("");
    }, []),
  );

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError(null);
    setDocument(null);
    setCategory("");
    setSelectedTaskId(null);
    setShowTasks(false);
    setLinkMessage("");

    const updateFileInfo = (uri: string) => {
      const file = new File(uri);
      const exists = file.exists;
      setOfflineAvailable(exists);
    };
    const loadDocument = async () => {
      if (session) {
        try {
          const listValue = await AsyncStorage.getItem(
            `documents-list-${session.user.id}`,
          );
          if (cancelled) {
            return;
          }
          if (listValue !== null) {
            const savedDocuments: CachedDocument[] = JSON.parse(listValue);
            const savedDocument = savedDocuments.find(
              (item) => String(item.id) === id,
            );
            if (savedDocument) {
              setCategory(savedDocument.category);
              if (typeof savedDocument.task_id === "number") {
                setSelectedTaskId(savedDocument.task_id);
              } else {
                setSelectedTaskId(null);
              }
            }
          }
        } catch {
          // Het bestand kan nog worden geopend zonder categorie.
        }
      }

      try {
        const value = await AsyncStorage.getItem(`document-local-${id}`);

        if (cancelled) {
          return;
        }

        if (value !== null) {
          const savedDocument: LocalDocument = JSON.parse(value);
          setDocument(savedDocument);
          updateFileInfo(savedDocument.uri);
        } else {
          const downloadedDocument = await downloadDocumentForOffline(id);

          if (!cancelled) {
            setDocument(downloadedDocument);
            updateFileInfo(downloadedDocument.uri);
          }
        }
      } catch {
        if (!cancelled) {
          setError("Het document kon niet worden geladen.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadDocument();

    return () => {
      cancelled = true;
    };
  }, [id, session]);

  const openDocument = async () => {
    if (!document || opening || deleting) {
      return;
    }

    setOpening(true);
    setError(null);

    try {
      const file = new File(document.uri);
      const mimeType = file.type || "application/pdf";

      if (!file.exists) {
        setError("Het bestand staat niet meer op dit toestel.");
        return;
      }

      const canPreview = await file.canPreview({
        mimeType: mimeType,
      });

      if (!canPreview) {
        setError("Er is geen geschikte PDF-lezer beschikbaar.");
        return;
      }

      await file.preview({
        mimeType: mimeType,
        title: document.name,
      });
    } catch {
      setError("Het PDF-bestand kon niet worden geopend.");
    } finally {
      setOpening(false);
    }
  };

  const handleDelete = async () => {
    if (deleting || opening || !session) {
      return;
    }

    setDeleting(true);
    setError(null);

    try {
      await deleteDocument(id);
    } catch {
      setError("Het document kon niet worden verwijderd.");

      setDeleting(false);
      return;
    }

    // Verwijder het document ook uit de opgeslagen lijst.
    try {
      const storageKey = `documents-list-${session.user.id}`;
      const value = await AsyncStorage.getItem(storageKey);

      if (value !== null) {
        const savedDocuments: CachedDocument[] = JSON.parse(value);

        const remainingDocuments = savedDocuments.filter(
          (item) => String(item.id) !== id,
        );

        await AsyncStorage.setItem(
          storageKey,
          JSON.stringify(remainingDocuments),
        );
      }

      // Verwijder de lokale PDF.
      if (document) {
        const file = new File(document.uri);

        if (file.exists) {
          file.delete();
        }
      }

      await AsyncStorage.removeItem(`document-local-${id}`);
    } catch {
      Alert.alert(
        "Document verwijderd",
        "Het document is uit je account verwijderd, maar niet alle lokale gegevens konden worden opgeruimd.",
      );
    }

    setDeleting(false);
    router.back();
  };

  const selectedTask = tasks.find((task) => task.id === selectedTaskId);
  const saveTaskLink = async () => {
    if (savingLink || opening || deleting || !session) {
      return;
    }
    setSavingLink(true);
    setError(null);
    setLinkMessage("");
    try {
      const result = await linkDocumentToTask(id, selectedTaskId);

      if (result.error) {
        setError("De koppeling kon niet worden opgeslagen.");
        return;
      }
      try {
        const documentsResult = await getDocuments();

        if (documentsResult.error || documentsResult.data === null) {
          setLinkMessage(
            "De koppeling is opgeslagen, maar de lokale lijst kon niet worden bijgewerkt.",
          );
          return;
        }

        await AsyncStorage.setItem(
          `documents-list-${session.user.id}`,
          JSON.stringify(documentsResult.data),
        );

        setLinkMessage("Koppeling opgeslagen.");
      } catch {
        setLinkMessage(
          "De koppeling is opgeslagen, maar de lokale lijst kon niet worden bijgewerkt.",
        );
      }
    } catch (error) {
      setError("De koppeling kon niet worden opgeslagen.");
    } finally {
      setSavingLink(false);
    }
  };
  if (loading) {
    return (
      <View
        style={[
          styles.container,
          { flex: 1, backgroundColor: colors.background },
        ]}
      >
        <ActivityIndicator color={colors.text} />
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      {document && (
        <>
          <Text style={[styles.title, { color: colors.text }]}>
            {document.name}
          </Text>

          {category !== "" && (
            <Text style={{ color: colors.text }}>
              Categorie: {category === "Factuur" ? "Facturen" : category}
            </Text>
          )}

          <Text style={{ color: colors.text }}>
            Offline kopie:{" "}
            {offlineAvailable ? "Beschikbaar" : "Niet beschikbaar"}
          </Text>

          <Text style={{ color: colors.text }}>Gekoppelde taak</Text>
          <Pressable
            style={[styles.taskSelector, { backgroundColor: colors.card }]}
            onPress={() => setShowTasks(!showTasks)}
            disabled={opening || deleting || savingLink}
          >
            <Text style={[styles.taskSelectorText, { color: colors.text }]}>
              {selectedTask ? selectedTask.title : "Geen Taak"} ▾
            </Text>

            {showTasks && (
              <View style={{ gap: 12 }}>
                <Pressable
                  onPress={() => {
                    setSelectedTaskId(null);
                    setShowTasks(false);
                  }}
                >
                  <Text style={{ color: colors.text }}>Geen taak</Text>
                </Pressable>
                {tasks.map((task) => (
                  <Pressable
                    key={task.id}
                    onPress={() => {
                      setSelectedTaskId(task.id);
                      setShowTasks(false);
                    }}
                  >
                    <Text style={{ color: colors.text }}>{task.title}</Text>
                  </Pressable>
                ))}
              </View>
            )}
          </Pressable>
          <Pressable
            style={[
              styles.secondaryButton,
              (savingLink || opening || deleting) && styles.disabledButton,
            ]}
            onPress={saveTaskLink}
            disabled={savingLink || opening || deleting}
          >
            <Text style={styles.secondaryButtonText}>
              {savingLink ? "Opslaan..." : "Koppeling opslaan"}
            </Text>
          </Pressable>
          {linkMessage !== "" && (
            <Text style={{ color: colors.text }}>{linkMessage}</Text>
          )}
          {selectedTask && (
            <Pressable
              style={[
                styles.secondaryButton,
                (savingLink || opening || deleting) && styles.disabledButton,
              ]}
              disabled={savingLink || opening || deleting}
              onPress={() =>
                router.push({
                  pathname: "/tasks/[id]",
                  params: { id: String(selectedTask.id) },
                })
              }
            >
              <Text style={styles.secondaryButtonText}>Taak openen</Text>
            </Pressable>
          )}
          <Pressable
            style={[
              styles.primaryButton,
              (opening || deleting || savingLink) && styles.disabledButton,
            ]}
            onPress={openDocument}
            disabled={opening || deleting || savingLink}
          >
            <Text style={styles.primaryButtonText}>
              {opening ? "Openen..." : "Bestand openen"}
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.deleteButton,
              (opening || deleting || savingLink) && styles.disabledButton,
            ]}
            onPress={() => setShowDeleteConfirm(true)}
            disabled={opening || deleting || savingLink}
          >
            <Text style={styles.deleteButtonText}>
              {deleting ? "Verwijderen..." : "Document verwijderen"}
            </Text>
          </Pressable>
        </>
      )}
      {showDeleteConfirm && (
        <View style={[styles.confirmBox, { backgroundColor: colors.card }]}>
          <Text style={{ color: colors.text }}>
            Wil je dit document definitief uit je account en van dit toestel
            verwijderen?
          </Text>

          <Pressable
            style={styles.secondaryButton}
            onPress={() => setShowDeleteConfirm(false)}
            disabled={deleting || opening || savingLink}
          >
            <Text style={styles.secondaryButtonText}>Annuleren</Text>
          </Pressable>

          <Pressable
            style={styles.deleteButton}
            onPress={handleDelete}
            disabled={deleting || opening || savingLink}
          >
            <Text style={styles.deleteButtonText}>
              {deleting ? "Verwijderen..." : "Ja, verwijderen"}
            </Text>
          </Pressable>
        </View>
      )}
      {error && (
        <Text
          style={[
            styles.error,
            { color: theme === "dark" ? "#E88B8B" : "#B91C1C" },
          ]}
        >
          {error}
        </Text>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 24,
    gap: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
  },
  error: {
    color: "red",
  },
  primaryButton: {
    minHeight: 50,
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#37654F",
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  disabledButton: {
    opacity: 0.5,
  },
  secondaryButton: {
    minHeight: 50,
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#E3EFE7",
    borderWidth: 1,
    borderColor: "#CBD8CF",
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryButtonText: {
    color: "#37654F",
    fontSize: 16,
    fontWeight: "600",
  },
  deleteButton: {
    minHeight: 50,
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#FDECEC",
    borderWidth: 1,
    borderColor: "#F3CACA",
    alignItems: "center",
    justifyContent: "center",
  },
  deleteButtonText: {
    color: "#A83232",
    fontSize: 16,
    fontWeight: "600",
  },
  taskSelector: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#CBD8CF",
    backgroundColor: "#FFFFFF",
  },
  taskSelectorText: {
    fontSize: 16,
    color: "#25332D",
  },
  confirmBox: {
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: "#CBD8CF",
    borderRadius: 12,
  },
});

export default DocumentDetails;
