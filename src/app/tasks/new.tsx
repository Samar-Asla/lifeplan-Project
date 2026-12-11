import DateTimePicker from "@react-native-community/datetimepicker";
import { useLocalSearchParams } from "expo-router";
import { useContext, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { SubjectsContext } from "../../context/SubjectsContext";
import { TasksContext } from "../../context/TasksContext";
import { scheduleTaskReminder } from "../../lib/reminders";
import { addTask } from "../../lib/tasks";

export default function NewTask() {
  const { reload } = useContext(TasksContext);
  const { subjectId } = useLocalSearchParams<{ subjectId?: string }>();
  const { subjects } = useContext(SubjectsContext);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [pickerDate, setPickerDate] = useState(new Date());
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [pickerTime, setPickerTime] = useState(new Date());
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
      reload();
      setTitle("");
      setDescription("");
      setDueDate("");
      setDueTime("");
      setPriority("Middel");
      setReminderEnabled(false);
      setShowReminderOptions(false);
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
        <Text>Datum *</Text>

        <Pressable style={styles.input} onPress={() => setShowDatePicker(true)}>
          <Text>{dueDate !== "" ? dueDate : "Kies een datum"}</Text>
        </Pressable>

        {showDatePicker && (
          <DateTimePicker
            value={pickerDate}
            mode="date"
            display="default"
            onChange={(event, selectedDate) => {
              setShowDatePicker(false);

              if (event.type === "set" && selectedDate) {
                setPickerDate(selectedDate);

                const year = selectedDate.getFullYear();
                const month = String(selectedDate.getMonth() + 1).padStart(
                  2,
                  "0",
                );
                const day = String(selectedDate.getDate()).padStart(2, "0");

                setDueDate(`${year}-${month}-${day}`);
              }
            }}
          />
        )}

        <Text>Tijd</Text>

        <Pressable style={styles.input} onPress={() => setShowTimePicker(true)}>
          <Text>{dueTime !== "" ? dueTime : "Kies een tijd"}</Text>
        </Pressable>

        {showTimePicker && (
          <DateTimePicker
            value={pickerTime}
            mode="time"
            is24Hour={true}
            display="default"
            onChange={(event, selectedTime) => {
              setShowTimePicker(false);

              if (event.type === "set" && selectedTime) {
                setPickerTime(selectedTime);

                const hours = String(selectedTime.getHours()).padStart(2, "0");
                const minutes = String(selectedTime.getMinutes()).padStart(
                  2,
                  "0",
                );

                setDueTime(`${hours}:${minutes}`);
              }
            }}
          />
        )}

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

        <View style={styles.reminderRow}>
          <Text style={styles.reminderLabel}>Herinnering</Text>

          <Switch
            value={reminderEnabled}
            onValueChange={(enabled) => {
              setReminderEnabled(enabled);
              setShowReminderOptions(false);
            }}
            trackColor={{ false: "#CBD5E1", true: "#A9CDB8" }}
            thumbColor={reminderEnabled ? "#37654F" : "#F1F5F9"}
          />
        </View>

        {reminderEnabled && (
          <View>
            <Pressable
              style={styles.input}
              onPress={() => setShowReminderOptions(!showReminderOptions)}
            >
              <Text>
                {reminderMinutes === 1440
                  ? "1 dag vooraf"
                  : `${reminderMinutes} minuten vooraf`}{" "}
                ▾
              </Text>
            </Pressable>

            {showReminderOptions && (
              <View>
                {[5, 15, 30, 60, 1440].map((minutes) => (
                  <Pressable
                    key={minutes}
                    style={styles.input}
                    onPress={() => {
                      setReminderMinutes(minutes);
                      setShowReminderOptions(false);
                    }}
                  >
                    <Text>
                      {minutes === 1440
                        ? "1 dag vooraf"
                        : `${minutes} minuten vooraf`}
                    </Text>
                  </Pressable>
                ))}
              </View>
            )}
          </View>
        )}
        <Pressable
          style={[
            styles.saveButton,
            (saving ||
              !title.trim() ||
              (category === "Studie" && selectedSubject !== "" && !subject)) &&
              styles.buttonDisabled,
          ]}
          onPress={handleSaveTask}
          disabled={
            saving ||
            !title.trim() ||
            (category === "Studie" && selectedSubject !== "" && !subject)
          }
        >
          <Text style={styles.saveButtonText}>
            {saving ? "Opslaan..." : "Taak opslaan"}
          </Text>
        </Pressable>
        {message !== "" && <Text>{message}</Text>}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  input: {
    minHeight: 48,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CBD8CF",
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: "#25332D",
  },
  content: {
    padding: 16,
    paddingBottom: 48,
    gap: 12,
  },
  saveButton: {
    minHeight: 48,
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
  buttonDisabled: {
    opacity: 0.5,
  },
  reminderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  reminderLabel: {
    fontSize: 15,
    color: "#25332D",
  },
});
