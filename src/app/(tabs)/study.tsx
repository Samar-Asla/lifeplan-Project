import { Link } from "expo-router";
import { useContext, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SubjectsContext } from "../../context/SubjectsContext";
import Constants  from "expo-constants";

export default function Study() {
  const { subjects, loading, error, reload, createSubject } =
    useContext(SubjectsContext);
  const [subjectName, setSubjectName] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const handleAddSubject = async () => {
    const name = subjectName.trim();
    if (!name || saving) return;

    setSaving(true);
    setMessage("");

    const errorMessage = await createSubject(name);
    setSaving(false);

    if (errorMessage) {
      setMessage(errorMessage);
      return;
    }

    setSubjectName("");
    setMessage("Vak toegevoegd!");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Mijn studie</Text>

      <TextInput
        placeholder="Naam van het vak"
        value={subjectName}
        onChangeText={setSubjectName}
        editable={!saving}
        style={styles.input}
      />

      <Pressable
        style={[
          styles.addButton,
          (saving || !subjectName.trim()) && styles.buttonDisabled,
        ]}
        onPress={handleAddSubject}
        disabled={saving || !subjectName.trim()}
      >
        <Text style={styles.addButtonText}>
          {saving ? "Opslaan..." : "+ Vak toevoegen"}
        </Text>
      </Pressable>

      {message !== "" && <Text>{message}</Text>}
      {error && <Text style={styles.error}>{error}</Text>}

      <FlatList
        style={{ flex: 1 }}
        data={subjects}
        keyExtractor={(subject) => String(subject.id)}
        refreshing={loading}
        onRefresh={reload}
        renderItem={({ item }) => (
          <Link
            href={{
              pathname: "/subjects/[id]",
              params: { id: String(item.id) },
            }}
            asChild
          >
            <Pressable style={styles.subjectCard}>
              <Text style={styles.subjectName}>{item.name}</Text>
              <Text style={styles.arrow}>›</Text>
            </Pressable>
          </Link>
        )}
        ListEmptyComponent={
          !loading && !error ? <Text>Nog geen vakken.</Text> : undefined
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Constants.statusBarHeight,
    padding: 16,
    gap: 12,
    backgroundColor: "#F8FAFC",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#25332D",
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CBD8CF",
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: "#25332D",
  },
  addButton: {
    minHeight: 48,
    padding: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#37654F",
    borderRadius: 12,
  },
  addButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  error: { color: "#B91C1C" },
  subjectCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8E4",
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    gap: 12,
  },
  subjectName: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
    color: "#25332D",
  },
  arrow: {
    fontSize: 24,
    color: "#647169",
  },
});
