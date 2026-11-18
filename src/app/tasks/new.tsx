import { useLocalSearchParams } from "expo-router";
import { useContext, useState } from "react";
import {
  Button,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { SubjectsContext } from "../../context/SubjectsContext";
import { scheduleTaskReminder } from "../../lib/reminders";
import { addTask } from "../../lib/tasks";

export default function NewTask() {
  const { subjectId } = useLocalSearchParams<{ subjectId?: string }>();
  const { subjects, loading } = useContext(SubjectsContext);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [dueTime, setDueTime] = useState("");
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderMinutes, setReminderMinutes] = useState(15);
  const [showReminderOptions, setShowReminderOptions] = useState(false);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const subject = subjects.find((item) => String(item.id) === subjectId);

  const handleSaveTask = async () => {
    if (!title.trim() || saving || (subjectId && !subject)) return;
    if (reminderEnabled && (!dueDate.trim() || !dueTime.trim())) {
      setMessage("Vul een datum en tijd in voor de herinnering.");
      return;
    }
    setSaving(true);
    setMessage("");

    try {
      const { error } = await addTask(
        title,
        subject?.id ?? null,
        description,
        dueDate,
        dueTime,
        reminderEnabled ? reminderMinutes : null,
      );

      if (error) {
        setMessage(error.message);
        return;
      }

      setTitle("");
      setDescription("");
      setDueDate("");
      setDueTime("");
      let message = "Taak opgeslagen!";

      if (reminderEnabled) {
        try {
          const reminderError = await scheduleTaskReminder(
            title,
            dueDate,
            dueTime,
            reminderMinutes,
          );

          if (reminderError !== null) {
            message = `Taak opgeslagen. ${reminderError}`;
          } else {
            message = "Taak opgeslagen en herinnering ingepland!";
          }
        } catch (error) {
          console.error("Herinnering plannen mislukt:", error);
          message =
            "Taak opgeslagen, maar de herinnering kon niet worden ingepland.";
        }
      }

      setMessage(message);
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
      <TextInput
        placeholder="Beschrijving (optioneel)"
        value={description}
        onChangeText={setDescription}
        style={styles.input}
      />
      <TextInput
        placeholder="Datum (JJJJ-MM-DD)"
        value={dueDate}
        onChangeText={setDueDate}
        style={styles.input}
      />
      <TextInput
        placeholder="Tijd (UU:MM)"
        value={dueTime}
        onChangeText={setDueTime}
        style={styles.input}
      />

      <Text>Herinnering</Text>
      <Switch
        value={reminderEnabled}
        onValueChange={(enabled) => {
          setReminderEnabled(enabled);
          setShowReminderOptions(false);
        }}
      />

      {reminderEnabled && (
        <View>
          <Pressable
            style={styles.input}
            onPress={() => setShowReminderOptions(!showReminderOptions)}
          >
            <Text>{reminderMinutes} minuten vooraf ▾</Text>
          </Pressable>

          {showReminderOptions && (
            <View>
              {[5, 15, 30, 60].map((minutes) => (
                <Pressable
                  key={minutes}
                  style={styles.input}
                  onPress={() => {
                    setReminderMinutes(minutes);
                    setShowReminderOptions(false);
                  }}
                >
                  <Text>{minutes} minuten vooraf</Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>
      )}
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
