import { darkTheme, lightTheme } from "@/constants/theme";
import { ThemeContext } from "@/context/ThemeContext";
import Constants from "expo-constants";
import { Link } from "expo-router";
import { useContext, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { SubjectsContext } from "../../context/SubjectsContext";
import { TasksContext } from "../../context/TasksContext";
const formatDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const Planner = () => {
  const { tasks, loading, error, reload } = useContext(TasksContext);
  const { subjects } = useContext(SubjectsContext);
  const { theme } = useContext(ThemeContext);
  const colors = theme === "dark" ? darkTheme : lightTheme;
  const [selectedDay, setSelectedDay] = useState(() => new Date());
  const [viewMode, setViewMode] = useState<"day" | "week">("day");
  const [activeButton, setActiveButton] = useState<
    "previous" | "today" | "next">("today");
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

  const visibleTasks = tasks.filter((task) => {
    if (task.due_date === null) {
      return false;
    }
    if (viewMode === "week") {
      return task.due_date >= weekStartDate && task.due_date <= weekEndDate;
    }

    return task.due_date === date;
  });
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>Planner</Text>
      <View style={styles.viewSelector}>
        <Pressable
          style={[
            styles.viewOption,
            viewMode === "day" && styles.viewOptionActive,
          ]}
          onPress={() => setViewMode("day")}
        >
          <Text
            style={[
              styles.viewOptionText,
              viewMode === "day" && styles.viewOptionTextActive,
            ]}
          >
            Dag
          </Text>
        </Pressable>

        <Pressable
          style={[
            styles.viewOption,
            viewMode === "week" && styles.viewOptionActive,
          ]}
          onPress={() => setViewMode("week")}
        >
          <Text
            style={[
              styles.viewOptionText,
              viewMode === "week" && styles.viewOptionTextActive,
            ]}
          >
            Week
          </Text>
        </Pressable>
      </View>
      <Text style={[styles.dateLabel, { color: colors.text }]}>
        {viewMode === "week"
          ? `${weekStartDate} t/m ${weekEndDate}`
          : `${day}/${month}/${year}`}
      </Text>
      <View style={styles.navigation}>
        <Pressable
          style={[
            styles.navigationButton,
            activeButton === "previous" && styles.navigationActive,
          ]}
          onPress={() => {
            setActiveButton("previous");
            changeDay(viewMode === "week" ? -7 : -1);
          }}
        >
          <Text style={styles.navigationText}>
            {viewMode === "week" ? "‹ Vorige week" : "‹ Vorige dag"}
          </Text>
        </Pressable>

        <Pressable
          style={[
            styles.navigationButton,
            activeButton === "today" && styles.navigationActive,
          ]}
          onPress={() => {
            setActiveButton("today");
            setSelectedDay(new Date());
          }}
        >
          <Text style={styles.navigationText}>
            {viewMode === "week" ? "Deze week" : "Vandaag"}
          </Text>
        </Pressable>

        <Pressable
          style={[
            styles.navigationButton,
            activeButton === "next" && styles.navigationActive,
          ]}
          onPress={() => {
            setActiveButton("next");
            changeDay(viewMode === "week" ? 7 : 1);
          }}
        >
          <Text style={styles.navigationText}>
            {viewMode === "week" ? "Volgende week ›" : "Volgende dag ›"}
          </Text>
        </Pressable>
      </View>

      {loading && <Text style={{ color: colors.text }}>Even laden...</Text>}

      {error && <Text style={{ color: "#E88B8B" }}>{error}</Text>}
      <Link href="/tasks/new" asChild>
        <Pressable style={styles.addButton}>
          <Text style={styles.addButtonText}>+ Taak toevoegen</Text>
        </Pressable>
      </Link>
      <FlatList
        style={{ flex: 1 }}
        data={visibleTasks}
        keyExtractor={(task) => task.id.toString()}
        refreshing={loading}
        onRefresh={reload}
        renderItem={({ item }) => {
          const subject = subjects.find(
            (subject) => subject.id === item.subject_id,
          );

          return (
            <Link
              href={{
                pathname: "/tasks/[id]",
                params: { id: String(item.id) },
              }}
              asChild
            >
              <Pressable
                style={{
                  backgroundColor: colors.card,
                  borderWidth: 1,
                  borderColor: theme === "dark" ? "#405248" : "#E2E8E4",
                  borderRadius: 14,
                  padding: 14,
                  marginBottom: 10,
                  gap: 6,
                }}
              >
                <View style={styles.taskHeader}>
                  <Text style={styles.taskCategory}>{item.category}</Text>
                  <Text style={[styles.taskStatus, { color: colors.text }]}>
                    {item.done ? "☑ Voltooid" : "Nog te doen"}
                  </Text>
                </View>
                <View style={styles.taskTitleRow}>
                  <Text
                    style={[
                      styles.taskTitle,
                      item.done && styles.taskDone,
                      { color: colors.text },
                    ]}
                  >
                    {item.title}
                  </Text>

                  <Text style={[styles.arrow, { color: colors.text }]}>›</Text>
                </View>

                {subject && (
                  <Text style={[styles.taskInfo, { color: colors.text }]}>
                    {subject.name}
                  </Text>
                )}

                {viewMode === "week" && item.due_date && (
                  <Text style={[styles.taskInfo, { color: colors.text }]}>
                    Datum: {item.due_date}
                  </Text>
                )}

                {item.due_time && (
                  <Text style={[styles.taskInfo, { color: colors.text }]}>
                    Tijd: {item.due_time.slice(0, 5)}
                  </Text>
                )}

                <Text style={[styles.taskInfo, { color: colors.text }]}>
                  Prioriteit: {item.priority}
                </Text>
              </Pressable>
            </Link>
          );
        }}
        ListEmptyComponent={
          !loading && !error ? (
            <Text style={{ color: colors.text }}>
              {viewMode === "week"
                ? "Geen taken in deze week."
                : "Geen taken op deze dag."}
            </Text>
          ) : undefined
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Constants.statusBarHeight,
    padding: 16,
    gap: 12,
    backgroundColor: "#F8FAFC",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#25332D",
  },
  dateLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: "#526159",
    textAlign: "center",
    paddingVertical: 4,
  },
  addButton: {
    minHeight: 48,
    backgroundColor: "#37654F",
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  addButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  buttons: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  task: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8E4",
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    gap: 6,
  },
  taskHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  taskCategory: {
    fontSize: 12,
    fontWeight: "600",
    color: "#37654F",
    backgroundColor: "#E3EFE7",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  taskStatus: {
    fontSize: 12,
    color: "#526159",
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#25332D",
  },
  taskDone: {
    textDecorationLine: "line-through",
    color: "#526159",
  },
  taskInfo: {
    fontSize: 13,
    color: "#647169",
  },
  viewSelector: {
    flexDirection: "row",
    backgroundColor: "#E3EFE7",
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  viewOption: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: 9,
  },
  viewOptionActive: {
    backgroundColor: "#37654F",
  },
  viewOptionText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#37654F",
  },
  viewOptionTextActive: {
    color: "#FFFFFF",
  },
  navigation: {
    flexDirection: "row",
    gap: 6,
  },
  navigationButton: {
    flex: 1,
    minHeight: 48,
    padding: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D5E1D9",
    borderRadius: 10,
  },
  todayButton: {
    flex: 1,
    minHeight: 48,
    padding: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E3EFE7",
    borderWidth: 1,
    borderColor: "#D5E1D9",
    borderRadius: 10,
  },
  navigationText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#37654F",
    textAlign: "center",
  },
  navigationActive: {
    backgroundColor: "#E3EFE7",
  },
  taskTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  arrow: {
    fontSize: 24,
    color: "#647169",
  },
});
export default Planner;
