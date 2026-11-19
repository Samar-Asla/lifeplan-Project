import { Link } from "expo-router";
import { useContext, useState } from "react";
import { Button, FlatList, StyleSheet, Text, TextInput, View } from "react-native";
import { SubjectsContext } from "../../context/SubjectsContext";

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

      <Button
        title="Vak toevoegen"
        onPress={handleAddSubject}
        disabled={saving || !subjectName.trim()}
      />

      {message !== "" && <Text>{message}</Text>}
      {error && <Text style={styles.error}>{error}</Text>}

      <FlatList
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
            style={styles.subjectLink}
          >
            {item.name}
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
  container: { flex: 1, padding: 24, gap: 12 },
  title: { fontSize: 28, fontWeight: "700" },
  input: { borderWidth: 1, borderColor: "#CBD5E1", borderRadius: 8, padding: 12 },
  subjectLink: { paddingVertical: 12, fontSize: 16, color: "#2563EB" },
  error: { color: "#B91C1C" },
});