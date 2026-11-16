import { Stack, useLocalSearchParams, Link, useFocusEffect } from "expo-router";
import { useCallback, useContext, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SubjectsContext } from "../../context/SubjectsContext";
import { getTasksBySubject } from "../../lib/tasks";

interface Task {
  id: number;
  title: string;
  done: boolean;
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

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: subject.name }} />
      <Text style={styles.title}>{subject.name}</Text>
      <Text>Vak-ID: {subject.id}</Text>
      <Text>Taken</Text>
      {tasksError && <Text>{tasksError}</Text>}

      <FlatList
        data={tasks}
        keyExtractor={(task) => String(task.id)}
        renderItem={({ item }) => <Text>{item.title}</Text>}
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
});
