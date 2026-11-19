import { Link, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, Button, FlatList, StyleSheet, Text, View } from "react-native";
import { signOut } from "../../lib/auth";
import { getTasksForDate } from "../../lib/tasks";

interface DayTask {
  id: number;
  title: string;
  due_time: string | null;
}

export default function MyDay() {
  const [tasks, setTasks] = useState<DayTask[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;

      const loadTasks = async () => {
        setLoading(true);
        setError(null);

        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const day = String(today.getDate()).padStart(2, "0");
        const date = `${year}-${month}-${day}`;

        try {
          const { data, error } = await getTasksForDate(date);
          if (cancelled) return;

          if (error) {
            setError(error.message);
          } else if (data !== null) {
            setTasks(data);
          }
        } catch {
          if (!cancelled) {
            setError("De taken konden niet worden geladen.");
          }
        } finally {
          if (!cancelled) {
            setLoading(false);
          }
        }
      };

      loadTasks();

      return () => {
        cancelled = true;
      };
    }, []),
  );
  return (
    <View style={styles.container}>
      <Button
        title="Uitloggen"
        onPress={async () => {
          const { error } = await signOut();

          if (error) {
            Alert.alert("Uitloggen mislukt", error.message);
          }
        }}
      />
      <Text style={styles.title}>Mijn dag</Text>
      <Text style={styles.subtitle}>Welkom bij LifePlan!</Text>
      <Link href="/study">Mijn studie</Link>
      <Link href="/planner">Planner</Link>
      <Link href="/tasks/new">+ Taak toevoegen</Link>
      <Text>Taken van vandaag</Text>
      {loading && <Text>Even laden...</Text>}
      {error && <Text>{error}</Text>}

      <FlatList
        data={tasks}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <Text>
            {item.due_time ? `${item.due_time.slice(0, 5)} — ` : ""}
            {item.title}
          </Text>
        )}
        ListEmptyComponent={
          !loading && !error ? <Text>Geen taken voor vandaag.</Text> : undefined
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#F8FAFC",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#0F172A",
  },
  subtitle: {
    marginTop: 8,
    fontSize: 16,
    color: "#475569",
  },
});
