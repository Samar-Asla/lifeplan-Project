import { darkTheme, lightTheme } from "@/constants/theme";
import { ThemeContext } from "@/context/ThemeContext";
import DateTimePicker from "@react-native-community/datetimepicker";
import { router, useLocalSearchParams } from "expo-router";
import { useContext, useState } from "react";
import {
  Alert,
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

const NewTask = () => {
  const { reload } = useContext(TasksContext);
  const { subjectId } = useLocalSearchParams<{ subjectId?: string }>();
  const { subjects } = useContext(SubjectsContext);
  const { theme } = useContext(ThemeContext);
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
  const colors = theme === "dark" ? darkTheme : lightTheme;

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
      const { error, data } = await addTask(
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

      if (!data) {
        setMessage("De taak is opgeslagen, maar kon niet worden geopend.");
        reload();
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

      if (reminderEnabled) {
        try {
          const reminderError = await scheduleTaskReminder(
            title,
            dueDate,
            dueTime,
            reminderMinutes,
          );

          if (reminderError !== null) {
            Alert.alert("Taak opgeslagen", reminderError);
          }
        } catch {
          Alert.alert(
            "Taak opgeslagen",
            "De herinnering kon niet worden ingepland.",
          );
        }
      }

      router.replace({
        pathname: "/tasks/[id]",
        params: { id: data.id.toString() },
      });
    } catch {
      setMessage("De taak kon niet worden opgeslagen.");
    } finally {
      setSaving(false);
    }
  };
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        {category === "Studie" && (
          <View>
            <Text style={{ color: colors.text }}>Vak</Text>

            <Pressable
              style={[styles.input, { backgroundColor: colors.card }]}
              onPress={() => setShowSubjects(!showSubjects)}
            >
              <Text style={{ color: colors.text }}>
                {subject ? subject.name : "Geen vak"} ▾
              </Text>
            </Pressable>

            {showSubjects && (
              <View>
                <Pressable
                  style={[styles.input, { backgroundColor: colors.card }]}
                  onPress={() => {
                    setSelectedSubject("");
                    setShowSubjects(false);
                  }}
                >
                  <Text style={{ color: colors.text }}>Geen vak</Text>
                </Pressable>

                {subjects.map((item) => (
                  <Pressable
                    key={item.id}
                    style={[styles.input, { backgroundColor: colors.card }]}
                    onPress={() => {
                      setSelectedSubject(String(item.id));
                      setShowSubjects(false);
                    }}
                  >
                    <Text style={{ color: colors.text }}>{item.name}</Text>
                  </Pressable>
                ))}
              </View>
            )}
          </View>
        )}

        <TextInput
          placeholderTextColor={theme === "dark" ? "#A9B5AD" : "#647169"}
          placeholder="Titel van de taak"
          value={title}
          onChangeText={setTitle}
          style={[
            styles.input,
            { backgroundColor: colors.card, color: colors.text },
          ]}
        />
        <TextInput
          placeholderTextColor={theme === "dark" ? "#A9B5AD" : "#647169"}
          placeholder="Beschrijving (optioneel)"
          value={description}
          onChangeText={setDescription}
          multiline
          style={[
            styles.input,
            styles.descriptionInput,
            {
              backgroundColor: colors.card,
              color: colors.text,
            },
          ]}
        />
        <Text style={{ color: colors.text }}>Datum *</Text>

        <Pressable
          style={[styles.input, { backgroundColor: colors.card }]}
          onPress={() => setShowDatePicker(true)}
        >
          <Text style={{ color: colors.text }}>
            {dueDate !== "" ? dueDate : "Kies een datum"}
          </Text>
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

        <Text style={{ color: colors.text }}>Tijd</Text>

        <Pressable
          style={[styles.input, { backgroundColor: colors.card }]}
          onPress={() => setShowTimePicker(true)}
        >
          <Text style={{ color: colors.text }}>
            {dueTime !== "" ? dueTime : "Kies een tijd"}
          </Text>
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

        <Text style={{ color: colors.text }}>Categorie</Text>

        <Pressable
          style={[styles.input, { backgroundColor: colors.card }]}
          onPress={() => setShowCategories(!showCategories)}
        >
          <Text style={{ color: colors.text }}>{category} ▾</Text>
        </Pressable>

        {showCategories && (
          <View>
            {["Studie", "Afspraak", "Factuur", "Persoonlijk"].map((option) => (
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
            ))}
          </View>
        )}
        <Text style={{ color: colors.text }}>Prioriteit</Text>

        <View style={{ flexDirection: "row", gap: 8 }}>
          {["Laag", "Middel", "Hoog"].map((option) => (
            <Pressable
              key={option}
              style={[
                styles.input,
                {
                  flex: 1,
                  backgroundColor:
                    priority === option ? "#E3EFE7" : colors.card,
                },
              ]}
              onPress={() => setPriority(option)}
            >
              <Text
                style={{
                  textAlign: "center",
                  color: priority === option ? "#37654F" : colors.text,
                  fontWeight: priority === option ? "700" : "400",
                }}
              >
                {option}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.reminderRow}>
          <Text style={[styles.reminderLabel, { color: colors.text }]}>
            Herinnering
          </Text>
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
              style={[styles.input, { backgroundColor: colors.card }]}
              onPress={() => setShowReminderOptions(!showReminderOptions)}
            >
              <Text style={{ color: colors.text }}>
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
                    style={[styles.input, { backgroundColor: colors.card }]}
                    onPress={() => {
                      setReminderMinutes(minutes);
                      setShowReminderOptions(false);
                    }}
                  >
                    <Text style={{ color: colors.text }}>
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
        {message !== "" && (
          <Text style={{ color: colors.text }}>{message}</Text>
        )}
      </ScrollView>
    </View>
  );
};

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
  descriptionInput: {
    minHeight: 70,
    textAlignVertical: "top",
  },
});
export default NewTask;
