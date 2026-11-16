import { useLocalSearchParams } from "expo-router";
import { useContext, useState } from "react";
import { Button, StyleSheet, Text, TextInput, View } from "react-native";
import { SubjectsContext } from "../../context/SubjectsContext";
import { addTask } from "../../lib/tasks";
export default function NewTask() {
  const { subjectId } = useLocalSearchParams<{ subjectId?: string }>();
  const { subjects, loading } = useContext(SubjectsContext);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const subject = subjects.find((item) => String(item.id) === subjectId);

  const handleSaveTask = async () => {
    if (!title.trim() || saving || (subjectId && !subject)) return;

    setSaving(true);
    setMessage("");

    try {
      const { error } = await addTask(title, subject?.id ?? null);

      if (error) {
        setMessage(error.message);
        return;
      }

      setTitle("");
      setMessage("Taak opgeslagen!");
    } catch {
      setMessage("De taak kon niet worden opgeslagen.");
    } finally {
      setSaving(false);
    }
  };
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Nieuwe taak</Text>

      {subject && <Text>Vak: {subject.name}</Text>}
      {subjectId && !subject && !loading && <Text>Vak niet gevonden.</Text>}

      <TextInput
        placeholder="Titel van de taak"
        value={title}
        onChangeText={setTitle}
        style={styles.input}
      />
      <Button
        title={saving ? "Opslaan..." : "Opslaan"}
        onPress={handleSaveTask}
        disabled={saving || !title.trim() || Boolean(subjectId && !subject)}
      />
      {message !== "" && <Text>{message}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, gap: 12 },
  heading: { fontSize: 28, fontWeight: "700" },
  input: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    padding: 12,
  },
});
