import { darkTheme, lightTheme } from "@/constants/theme";
import { ThemeContext } from "@/context/ThemeContext";
import { deleteSubject } from "@/lib/subjects";
import { Link, router, Stack, useLocalSearchParams } from "expo-router";
import { useContext, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SubjectsContext } from "../../context/SubjectsContext";
import { TasksContext } from "../../context/TasksContext";

interface Task {
  id: number;
  title: string;
  done: boolean;
  description: string | null;
  due_date: string | null;
}

const SubjectDetails = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    subjects,
    loading,
    error,
    reload: reloadSubjects,
  } = useContext(SubjectsContext);
  const {
    tasks: allTasks,
    loading: tasksLoading,
    error: tasksLoadError,
    reload,
    changeTaskDone,
  } = useContext(TasksContext);
  const { theme } = useContext(ThemeContext);
  const colors = theme === "dark" ? darkTheme : lightTheme;

  const [updatingTaskId, setUpdatingTaskId] = useState<number | null>(null);
  const [tasksError, setTasksError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const subject = subjects.find((subject) => subject.id.toString() === id);
  const subjectId = subject?.id;
  const tasks = allTasks.filter((task) => task.subject_id === subjectId);

  const handleTaskDoneChange = async (taskId: number, done: boolean) => {
    if (updatingTaskId !== null || deleting || tasksLoading) {
      return;
    }

    setUpdatingTaskId(taskId);
    setTasksError(null);

    try {
      const message = await changeTaskDone(taskId, done);
      setTasksError(message);
    } finally {
      setUpdatingTaskId(null);
    }
  };
  const handleDeleteSubject = async () => {
    if (!subject || deleting || updatingTaskId !== null) {
      return;
    }

    setDeleting(true);
    setDeleteError(null);

    try {
      const { error } = await deleteSubject(subject.id);

      if (error) {
        setDeleteError("Het vak kon niet worden verwijderd.");
        return;
      }

      reloadSubjects();
      reload();
      router.back();
    } catch {
      setDeleteError("Het vak kon niet worden verwijderd.");
    } finally {
      setDeleting(false);
    }
  };
  if (!subject) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        {loading ? (
          <ActivityIndicator />
        ) : (
          <Text style={{ color: colors.text }}>
            {error ? error : "Vak niet gevonden."}
          </Text>
        )}
      </View>
    );
  }
  const completedTasks = tasks.filter((task) => task.done);
  let progress = 0;

  if (tasks.length > 0) {
    progress = Math.round((completedTasks.length / tasks.length) * 100);
  }
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Stack.Screen options={{ title: subject.name }} />
      <Text style={[styles.title, { color: colors.text }]}>{subject.name}</Text>
      <View style={styles.progressCard}>
        <Text style={styles.progressTitle}>Studievoortgang</Text>

        <Text style={styles.progressText}>
          {completedTasks.length} van {tasks.length} taken voltooid
        </Text>

        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>

        <Text style={styles.progressValue}>{progress}%</Text>
      </View>
      <Pressable
        style={styles.deleteButton}
        onPress={() => setShowDeleteConfirm(true)}
        disabled={deleting}
      >
        <Text style={styles.deleteButtonText}>Vak verwijderen</Text>
      </Pressable>

      {showDeleteConfirm && (
        <View style={[styles.confirmBox, { backgroundColor: colors.card }]}>
          <Text style={{ color: colors.text }}>
            Wil je dit vak verwijderen? De taken blijven bewaard zonder vak.
          </Text>

          <Pressable
            style={styles.cancelButton}
            onPress={() => setShowDeleteConfirm(false)}
            disabled={deleting}
          >
            <Text style={styles.cancelButtonText}>Annuleren</Text>
          </Pressable>

          <Pressable
            style={styles.deleteButton}
            onPress={handleDeleteSubject}
            disabled={deleting}
          >
            <Text style={styles.deleteButtonText}>
              {deleting ? "Verwijderen..." : "Ja, verwijderen"}
            </Text>
          </Pressable>
        </View>
      )}

      {deleteError && <Text style={styles.error}>{deleteError}</Text>}
      <Text style={{ color: colors.text }}>Taken</Text>
      {tasksLoading && (
        <Text style={{ color: colors.text }}>Even laden...</Text>
      )}
      {tasksLoadError && <Text style={styles.error}>{tasksLoadError}</Text>}
      {tasksError && <Text style={styles.error}>{tasksError}</Text>}

      <FlatList
        style={{ flex: 1 }}
        data={tasks}
        keyExtractor={(task) => task.id.toString()}
        renderItem={({ item }) => (
          <View style={[styles.taskRow, { backgroundColor: colors.card }]}>
            <Pressable
              onPress={() => handleTaskDoneChange(item.id, !item.done)}
              disabled={deleting || updatingTaskId !== null || tasksLoading}
              style={styles.checkboxButton}
            >
              <Text
                style={[
                  styles.checkbox,
                  { color: theme === "dark" ? "#A9CDB8" : "#37654F" },
                ]}
              >
                {item.done ? "☑" : "☐"}
              </Text>
            </Pressable>

            <Link
              href={{
                pathname: "/tasks/[id]",
                params: { id: item.id.toString() },
              }}
              asChild
            >
              <Pressable style={styles.taskLink}>
                <View style={styles.taskInfo}>
                  <Text
                    style={[
                      styles.taskTitle,
                      item.done && styles.taskDone,
                      { color: colors.text },
                    ]}
                  >
                    {item.title}
                  </Text>

                  {item.description && (
                    <Text
                      style={[styles.taskDescription, { color: colors.text }]}
                    >
                      {item.description}
                    </Text>
                  )}

                  {item.due_date && (
                    <Text style={[styles.taskDate, { color: colors.text }]}>
                      Datum: {item.due_date}
                    </Text>
                  )}
                </View>

                <Text style={[styles.arrow, { color: colors.text }]}>›</Text>
              </Pressable>
            </Link>
          </View>
        )}
      />
      <SafeAreaView>
        <Link
          href={{
            pathname: "/tasks/new",
            params: { subjectId: subject.id.toString() },
          }}
          asChild
        >
          <Pressable style={styles.addButton}>
            <Text style={styles.addButtonText}>+ Taak toevoegen</Text>
          </Pressable>
        </Link>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 12,
    backgroundColor: "#F8FAFC",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#25332D",
  },
  taskRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    gap: 8,
    marginBottom: 10,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8E4",
    borderRadius: 14,
  },
  checkboxButton: {
    padding: 6,
  },
  checkbox: {
    fontSize: 24,
    color: "#37654F",
  },
  taskLink: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  taskInfo: {
    flex: 1,
    gap: 5,
  },
  taskTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#25332D",
  },
  taskDone: {
    textDecorationLine: "line-through",
    color: "#526159",
  },
  taskDescription: {
    fontSize: 13,
    color: "#526159",
  },
  taskDate: {
    fontSize: 12,
    color: "#647169",
  },
  arrow: {
    fontSize: 24,
    color: "#647169",
  },
  deleteButton: {
    minHeight: 48,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#FDECEC",
    alignItems: "center",
    justifyContent: "center",
  },
  deleteButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#A83232",
  },
  confirmBox: {
    padding: 16,
    gap: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8E4",
    borderRadius: 12,
  },
  cancelButton: {
    minHeight: 48,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#E3EFE7",
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButtonText: {
    fontSize: 15,
    color: "#37654F",
  },
  error: {
    color: "#B91C1C",
  },
  progressCard: {
    padding: 16,
    gap: 10,
    backgroundColor: "#E3EFE7",
    borderRadius: 14,
  },
  progressTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#25332D",
  },
  progressText: {
    fontSize: 13,
    color: "#526159",
  },
  progressTrack: {
    height: 10,
    backgroundColor: "#CBDDD1",
    borderRadius: 5,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#37654F",
    borderRadius: 5,
  },
  progressValue: {
    fontSize: 14,
    fontWeight: "700",
    color: "#37654F",
    alignSelf: "flex-end",
  },
  addButton: {
    minHeight: 48,
    marginTop: 8,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#37654F",
    alignItems: "center",
    justifyContent: "center",
  },
  addButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});
export default SubjectDetails;
