import { AuthContext } from "@/context/AuthContext";
import { SubjectsContext } from "@/context/SubjectsContext";
import Constants from "expo-constants";
import { Link } from "expo-router";
import { useContext, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { TasksContext } from "../../context/TasksContext";

const MyDay = () => {
  const { tasks, loading, error, reload, changeTaskDone } =
    useContext(TasksContext);
  const { session } = useContext(AuthContext);
  const { subjects } = useContext(SubjectsContext);
  const [updatingTaskId, setUpdatingTaskId] = useState<number | null>(null);
  const [taskError, setTaskError] = useState<string | null>(null);
  const [showAllToday, setShowAllToday] = useState(false);
  const name = session?.user.user_metadata.name;
  const today = new Date();
  const displayDate = today.toLocaleDateString("nl-BE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const hour = today.getHours();
  let greeting = "Goedenavond";

  if (hour < 12) {
    greeting = "Goedemorgen";
  } else if (hour < 18) {
    greeting = "Goedemiddag";
  }
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  const date = `${year}-${month}-${day}`;

  const todayTasks = tasks.filter((task) => task.due_date === date);
  const todayAppointments = todayTasks.filter(
    (task) => task.category === "Afspraak",
  );
  const unpaidBills = tasks.filter(
    (task) => task.category === "Factuur" && !task.done,
  );

  const deadlineStart = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );

  const deadlineEnd = new Date(deadlineStart.getTime());
  deadlineEnd.setDate(deadlineEnd.getDate() + 7);

  const upcomingDeadlines = tasks.filter((task) => {
    if (task.done || task.category !== "Studie" || task.due_date === null) {
      return false;
    }

    const taskDate = new Date(`${task.due_date}T00:00:00`);

    return taskDate >= deadlineStart && taskDate < deadlineEnd;
  });

  const handleTaskDoneChange = async (taskId: number, done: boolean) => {
    if (updatingTaskId !== null || loading) {
      return;
    }

    setUpdatingTaskId(taskId);
    setTaskError(null);

    try {
      const message = await changeTaskDone(taskId, done);
      setTaskError(message);
    } finally {
      setUpdatingTaskId(null);
    }
  };

  const nearestDeadline = [...upcomingDeadlines]
    .sort((first, second) => {
      const firstDate = `${first.due_date} ${first.due_time || "23:59:59"}`;
      const secondDate = `${second.due_date} ${second.due_time || "23:59:59"}`;

      return firstDate.localeCompare(secondDate);
    })
    .slice(0, 1);

  const studyTasks = tasks.filter((task) => task.category === "Studie");

  const completedStudyTasks = studyTasks.filter((task) => task.done);

  let studyProgress = 0;

  if (studyTasks.length > 0) {
    studyProgress = Math.round(
      (completedStudyTasks.length / studyTasks.length) * 100,
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>LifePlan</Text>

        <Link href="/settings" style={styles.settingsLink}>
          ⚙ Instellingen
        </Link>
      </View>

      <Text style={styles.subtitle}>
        {greeting}
        {name ? `, ${name}` : ""}!
      </Text>
      <Text style={styles.dateText}>{displayDate}</Text>

      <View style={styles.summaryGrid}>
        <View style={[styles.summaryCard, { backgroundColor: "#E3EFE7" }]}>
          <Text style={styles.summaryNumber}>{todayTasks.length}</Text>
          <Text style={styles.summaryLabel}>Taken vandaag</Text>
        </View>
        <View style={[styles.summaryCard, { backgroundColor: "#E5EBF8" }]}>
          <Text style={[styles.summaryNumber, { color: "#5C7EC8" }]}>
            {todayAppointments.length}
          </Text>
          <Text style={styles.summaryLabel}>Afspraken vandaag</Text>
        </View>
        <View style={[styles.summaryCard, { backgroundColor: "#F8EFE5" }]}>
          <Text style={[styles.summaryNumber, { color: "#C98A3C" }]}>
            {unpaidBills.length}
          </Text>
          <Text style={styles.summaryLabel}>Facturen te betalen</Text>
        </View>
        <View style={[styles.summaryCard, { backgroundColor: "#EEE8F8" }]}>
          <Text style={[styles.summaryNumber, { color: "#8054C6" }]}>
            {upcomingDeadlines.length}
          </Text>
          <Text style={styles.summaryLabel}>Deadline binnenkort</Text>
        </View>
      </View>

      <View style={styles.todayHeader}>
        <Text style={styles.sectionTitle}>Vandaag</Text>

        {todayTasks.length > 1 && (
          <Pressable onPress={() => setShowAllToday(!showAllToday)}>
            <Text style={styles.showAllText}>
              {showAllToday ? "Toon minder" : "Toon alles"}
            </Text>
          </Pressable>
        )}
      </View>
      {loading && <Text>Even laden...</Text>}
      {error && <Text>{error}</Text>}
      {taskError && <Text style={{ color: "#B91C1C" }}>{taskError}</Text>}

      <FlatList
        style={styles.list}
        data={showAllToday ? todayTasks : todayTasks.slice(0, 1)}
        keyExtractor={(item) => item.id.toString()}
        refreshing={loading}
        onRefresh={reload}
        renderItem={({ item }) => (
          <View style={styles.taskRow}>
            <Pressable
              onPress={() => handleTaskDoneChange(item.id, !item.done)}
              disabled={updatingTaskId !== null || loading}
              style={styles.checkbox}
            >
              <Text style={styles.checkboxText}>{item.done ? "☑" : "☐"}</Text>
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
                    style={[styles.taskTitle, item.done && styles.taskDone]}
                  >
                    {item.title}
                  </Text>
                  {item.category === "Studie" && item.subject_id !== null && (
                    <Text style={styles.taskSubject}>
                      {
                        subjects.find(
                          (subject) => subject.id === item.subject_id,
                        )?.name
                      }
                    </Text>
                  )}
                  {item.due_time && (
                    <Text style={styles.taskTime}>
                      {item.due_time.slice(0, 5)}
                    </Text>
                  )}
                </View>

                <Text style={styles.categoryBadge}>{item.category}</Text>
              </Pressable>
            </Link>
          </View>
        )}
        ListFooterComponent={
          <View style={styles.deadlinesSection}>
            <Text style={styles.sectionTitle}>Aankomende deadline</Text>

            {nearestDeadline.length === 0 ? (
              <Text>Geen deadlines binnenkort.</Text>
            ) : (
              nearestDeadline.map((task) => (
                <Link
                  key={task.id}
                  href={{
                    pathname: "/tasks/[id]",
                    params: { id: task.id.toString() },
                  }}
                  asChild
                >
                  <Pressable style={styles.deadlineCard}>
                    <Text style={styles.taskTitle}>{task.title}</Text>
                    <Text style={styles.taskTime}>{task.due_date}</Text>
                  </Pressable>
                </Link>
              ))
            )}

            <View style={styles.progressSection}>
              <Text style={styles.sectionTitle}>Studievoortgang</Text>
              <Text style={styles.taskTime}>{studyProgress}% voltooid</Text>

              <View style={styles.progressTrack}>
                <View
                  style={[styles.progressFill, { width: `${studyProgress}%` }]}
                />
              </View>
            </View>
          </View>
        }
        ListEmptyComponent={
          !loading && !error ? <Text>Geen taken voor vandaag.</Text> : undefined
        }
      />
      <Link href="/tasks/new" asChild>
        <Pressable style={styles.addButton}>
          <Text style={styles.addButtonText}>+ Taak toevoegen</Text>
        </Pressable>
      </Link>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Constants.statusBarHeight,
    padding: 16,
    gap: 8,
    backgroundColor: "#F8FAFC",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#0F172A",
  },
  subtitle: {
    fontSize: 16,
    color: "#475569",
  },
  list: {
    flex: 1,
  },
  task: {
    paddingVertical: 8,
  },
  dateText: {
    fontSize: 13,
    color: "#647169",
  },
  summaryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 10,
  },
  summaryCard: {
    width: "48%",
    padding: 14,
    borderRadius: 12,
    gap: 6,
  },
  summaryNumber: {
    fontSize: 24,
    fontWeight: "700",
    color: "#37654F",
  },
  summaryLabel: {
    fontSize: 12,
    color: "#25332D",
  },
  addButton: {
    alignSelf: "flex-end",
    minHeight: 48,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 24,
    backgroundColor: "#37654F",
    alignItems: "center",
    justifyContent: "center",
  },
  addButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  taskRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8E4",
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
  taskTime: {
    fontSize: 12,
    color: "#647169",
  },
  categoryBadge: {
    fontSize: 11,
    color: "#37654F",
    backgroundColor: "#E3EFE7",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#25332D",
    marginTop: 8,
  },
  checkbox: {
    padding: 6,
  },
  checkboxText: {
    fontSize: 24,
    color: "#37654F",
  },
  taskLink: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  taskSubject: {
    fontSize: 13,
    color: "#647169",
  },
  taskDone: {
    textDecorationLine: "line-through",
    color: "#526159",
  },
  deadlinesSection: {
    marginTop: 24,
    gap: 10,
  },
  deadlineCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8E4",
    borderRadius: 12,
    padding: 14,
    gap: 4,
  },
  progressSection: {
    marginTop: 2,
    gap: 8,
  },
  progressTrack: {
    height: 10,
    backgroundColor: "#DCE5DF",
    borderRadius: 5,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#37654F",
    borderRadius: 5,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  settingsLink: {
    fontSize: 13,
    color: "#37654F",
  },
  todayHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  showAllText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#37654F",
    paddingVertical: 8,
  },
});

export default MyDay;
