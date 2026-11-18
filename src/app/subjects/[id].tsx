import { Link, Stack, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useContext, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SubjectsContext } from "../../context/SubjectsContext";
import { getTasksBySubject, updateTaskDone } from "../../lib/tasks";

interface Task {
  id: number;
  title: string;
  done: boolean;
  description: string | null;
  due_date: string | null;
}

export default function SubjectDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { subjects, loading, error } = useContext(SubjectsContext);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [tasksError, setTasksError] = useState<string | null>(null);

  const subject = subjects.find((subject) => String(subject.id) === id);
  const subjectId = subject?.id;

  useFocusEffect(
    useCallback(() => {
      if (subjectId === undefined) return;

      let cancelled = false;
      setTasksError(null);

      const loadTasks = async () => {
        const { data, error } = await getTasksBySubject(subjectId);
        if (cancelled) return;

        if (error) {
          setTasksError(error.message);
          return;
        }

        if (data !== null) {
          setTasks(data);
        } else {
          setTasks([]);
        }
      };

      void loadTasks();

      return () => {
        cancelled = true;
      };
    }, [subjectId]),
  );
  const handleTaskDoneChange = async (taskId: number, done: boolean) => {
    setTasksError(null);

    const { data, error } = await updateTaskDone(taskId, done);

    if (error) {
      setTasksError(error.message);
      return;
    }

    if (data !== null) {
      setTasks((previousTasks) =>
        previousTasks.map((task) => {
          if (task.id === taskId) {
            return data;
          }

          return task;
        }),
      );
    }
  };
  if (!subject) {
    return (
      <View style={styles.container}>
        {loading ? (
          <ActivityIndicator />
        ) : (
          <Text>{error ? error : "Vak niet gevonden."}</Text>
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
    <View style={styles.container}>
      <Stack.Screen options={{ title: subject.name }} />
      <Text style={styles.title}>{subject.name}</Text>
      <Text>Vak-ID: {subject.id}</Text>
      <Text>Voortgang: {progress}%</Text>
      <Text>Taken</Text>
      {tasksError && <Text>{tasksError}</Text>}

      <FlatList
        data={tasks}
        keyExtractor={(task) => String(task.id)}
        renderItem={({ item }) => (
          <Pressable
            style={styles.taskRow}
            onPress={() => handleTaskDoneChange(item.id, !item.done)}
          >
            <Text style={styles.checkbox}>{item.done ? "☑" : "☐"}</Text>
            <View style={{ flex: 1 }}>
              <Text>{item.title}</Text>
              {item.description && <Text>{item.description}</Text>}
              {item.due_date && <Text>Datum: {item.due_date}</Text>}
            </View>
          </Pressable>
        )}
        ListFooterComponent={
          <Link
            href={{
              pathname: "/tasks/new",
              params: { subjectId: String(subject.id) },
            }}
          >
            + Taak toevoegen
          </Link>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, gap: 12 },
  title: { fontSize: 28, fontWeight: "700" },
  taskRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 8,
  },
  checkbox: {
    fontSize: 22,
  },
});
