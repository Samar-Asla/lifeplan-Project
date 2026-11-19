import { useFocusEffect } from "expo-router";
import { useCallback, useContext, useState } from "react";
import { Button, FlatList, StyleSheet, Text, View } from "react-native";
import { SubjectsContext } from "../../context/SubjectsContext";
import { getTasksForDate, getTasksForWeek } from "../../lib/tasks";

interface PlannerTask {
  id: number;
  title: string;
  due_time: string | null;
  due_date: string | null;
  subject_id: number | null;
  priority: string;
  category: string;
}

const formatDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export default function Planner() {
  const [selectedDay, setSelectedDay] = useState(() => new Date());
  const [tasks, setTasks] = useState<PlannerTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { subjects } = useContext(SubjectsContext);
  const [viewMode, setViewMode] = useState<"day" | "week">("day");

  const year = selectedDay.getFullYear();
  const month = String(selectedDay.getMonth() + 1).padStart(2, "0");
  const day = String(selectedDay.getDate()).padStart(2, "0");
  const date = formatDate(selectedDay);

  const monday = new Date(selectedDay.getTime());
  const daysSinceMonday = (selectedDay.getDay() + 6) % 7;
  monday.setDate(monday.getDate() - daysSinceMonday);

  const sunday = new Date(monday.getTime());
  sunday.setDate(sunday.getDate() + 6);

  const weekStartDate = formatDate(monday);
  const weekEndDate = formatDate(sunday);

  const changeDay = (days: number) => {
    setSelectedDay((previousDay) => {
      const nextDay = new Date(previousDay.getTime());
      nextDay.setDate(nextDay.getDate() + days);
      return nextDay;
    });
  };

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;

      const loadTasks = async () => {
        setTasks([]);
        setLoading(true);
        setError(null);

        try {
          const { data, error } =
            viewMode === "week"
              ? await getTasksForWeek(weekStartDate, weekEndDate)
              : await getTasksForDate(date);
          if (cancelled) return;

          if (error) {
            setError(error.message);
          } else if (data !== null) {
            setTasks(data);
          }
        } catch {
          if (!cancelled) setError("De taken konden niet worden geladen.");
        } finally {
          if (!cancelled) setLoading(false);
        }
      };

      loadTasks();

      return () => {
        cancelled = true;
      };
    }, [date, viewMode, weekStartDate, weekEndDate]),
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Planner</Text>
      <View style={styles.buttons}>
        <Button title="Dag" onPress={() => setViewMode("day")} />
        <Button title="Week" onPress={() => setViewMode("week")} />
      </View>
      <Text>
        {viewMode === "week"
          ? `${weekStartDate} t/m ${weekEndDate}`
          : `${day}/${month}/${year}`}
      </Text>

      <View style={styles.buttons}>
        <Button
          title={viewMode === "week" ? "Vorige week" : "Vorige dag"}
          onPress={() => changeDay(viewMode === "week" ? -7 : -1)}
        />
        <Button title="Vandaag" onPress={() => setSelectedDay(new Date())} />
        <Button
          title={viewMode === "week" ? "Volgende week" : "Volgende dag"}
          onPress={() => changeDay(viewMode === "week" ? 7 : 1)}
        />
      </View>

      {loading && <Text>Even laden...</Text>}
      {error && <Text>{error}</Text>}

      <FlatList
        data={tasks}
        keyExtractor={(task) => String(task.id)}
        renderItem={({ item }) => {
          const subject = subjects.find(
            (subject) => subject.id === item.subject_id,
          );

          return (
            <View style={styles.task}>
              {viewMode === "week" && item.due_date && (
                <Text>{item.due_date}</Text>
              )}
              <Text>
                {item.due_time ? `${item.due_time.slice(0, 5)} · ` : ""}
                {item.title}
              </Text>
              <Text>{item.category}</Text>
              {subject && <Text>{subject.name}</Text>}
              <Text>Prioriteit: {item.priority}</Text>
            </View>
          );
        }}
        ListEmptyComponent={
          !loading && !error ? (
            <Text>
              {viewMode === "week"
                ? "Geen taken in deze week."
                : "Geen taken op deze dag."}
            </Text>
          ) : undefined
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, gap: 12 },
  title: { fontSize: 28, fontWeight: "700" },
  buttons: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  task: { paddingVertical: 8 },
});
