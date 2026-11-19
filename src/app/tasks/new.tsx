import { useLocalSearchParams } from "expo-router";
import { useContext, useState } from "react";
import {
  Button,
  Pressable,
  ScrollView,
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
  const [category, setCategory] = useState(
    subjectId ? "Studie" : "Persoonlijk",
  );
  const [showCategories, setShowCategories] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState(
    subjectId ? subjectId : "",
  );
  const [showSubjects, setShowSubjects] = useState(false);
  const [priority, setPriority] = useState("Middel");

  const subject = subjects.find((item) => String(item.id) === selectedSubject);
  const handleSaveTask = async () => {
    if (!title.trim() || saving) return;
    if (category === "Studie" && selectedSubject !== "" && !subject) {
      setMessage("Het gekozen vak is niet beschikbaar.");
      return;
    }
    if (reminderEnabled && (!dueDate.trim() || !dueTime.trim())) {
      setMessage("Vul een datum en tijd in voor de herinnering.");
      return;
    }
    if (dueDate.trim() === "") {
      setMessage("Vul een datum in.");
      return;
    }
    setSaving(true);
    setMessage("");

    try {
      const selectedSubjectId =
        category === "Studie" && subject ? subject.id : null;
      const { error } = await addTask(
        title,
        selectedSubjectId,
        description,
        dueDate,
        dueTime,
        reminderEnabled ? reminderMinutes : null,
        category,
        priority,
      );

      if (error) {
        setMessage(error.message);
        return;
      }

      setTitle("");
      setDescription("");
      setDueDate("");
      setDueTime("");
      setPriority("Middel");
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
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <Text style={styles.heading}>Nieuwe taak</Text>

        {category === "Studie" && (
          <View>
            <Text>Vak</Text>

            <Pressable
              style={styles.input}
              onPress={() => setShowSubjects(!showSubjects)}
            >
              <Text>{subject ? subject.name : "Geen vak"} ▾</Text>
            </Pressable>

            {showSubjects && (
              <View>
                <Pressable
                  style={styles.input}
                  onPress={() => {
                    setSelectedSubject("");
                    setShowSubjects(false);
                  }}
                >
                  <Text>Geen vak</Text>
                </Pressable>

                {subjects.map((item) => (
                  <Pressable
                    key={item.id}
                    style={styles.input}
                    onPress={() => {
                      setSelectedSubject(String(item.id));
                      setShowSubjects(false);
                    }}
                  >
                    <Text>{item.name}</Text>
                  </Pressable>
                ))}
              </View>
            )}
          </View>
        )}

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
          placeholder="Datum * (JJJJ-MM-DD)"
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
        <Text>Categorie</Text>

        <Pressable
          style={styles.input}
          onPress={() => setShowCategories(!showCategories)}
        >
          <Text>{category} ▾</Text>
        </Pressable>

        {showCategories && (
          <View>
            {["Studie", "Afspraak", "Factuur", "Persoonlijk"].map((option) => (
              <Pressable
                key={option}
                style={styles.input}
                onPress={() => {
                  setCategory(option);
                  setShowCategories(false);
                }}
              >
                <Text>{option}</Text>
              </Pressable>
            ))}
          </View>
        )}
        <Text>Prioriteit</Text>

        <View style={{ flexDirection: "row", gap: 8 }}>
          {["Laag", "Middel", "Hoog"].map((option) => (
            <Pressable
              key={option}
              style={[
                styles.input,
                {
                  flex: 1,
                  backgroundColor: priority === option ? "#DBEAFE" : "white",
                },
              ]}
              onPress={() => setPriority(option)}
            >
              <Text style={{ textAlign: "center" }}>{option}</Text>
            </Pressable>
          ))}
        </View>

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
          disabled={
            saving ||
            !title.trim() ||
            Boolean(category === "Studie" && selectedSubject !== "" && !subject)
          }
        />
        {message !== "" && <Text>{message}</Text>}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  heading: { fontSize: 28, fontWeight: "700" },
  input: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    padding: 12,
  },
  content: {
    padding: 24,
    gap: 12,
  },
});
