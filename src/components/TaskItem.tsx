import { darkTheme, lightTheme } from "@/constants/theme";
import type { Task } from "@/context/TasksContext";
import { ThemeContext } from "@/context/ThemeContext";
import { useContext } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

interface TaskItemProps {
  task: Task;
  subjectName?: string;
  showDate: boolean;
  onPress: () => void;
}

const TaskItem = ({ task, subjectName, showDate, onPress }: TaskItemProps) => {
  const { theme } = useContext(ThemeContext);
  const colors = theme === "dark" ? darkTheme : lightTheme;

  return (
    <Pressable
      style={[styles.card,
        {
          backgroundColor: colors.card,
          borderColor: theme === "dark" ? "#405248" : "#E2E8E4",
        },
      ]}
      onPress={onPress}
    >
      <View style={styles.header}>
        <Text style={styles.category}>{task.category}</Text>

        <Text style={[styles.status, { color: colors.text }]}>
          {task.done ? "☑ Voltooid" : "Nog te doen"}
        </Text>
      </View>

      <View style={styles.titleRow}>
        <Text
          style={[
            styles.title,
            task.done && styles.done,
            { color: colors.text },
          ]}
        >
          {task.title}
        </Text>

        <Text style={[styles.arrow, { color: colors.text }]}>›</Text>
      </View>

      {subjectName && (
        <Text style={[styles.info, { color: colors.text }]}>{subjectName}</Text>
      )}

      {showDate && task.due_date && (
        <Text style={[styles.info, { color: colors.text }]}>
          Datum: {task.due_date}
        </Text>
      )}

      {task.due_time && (
        <Text style={[styles.info, { color: colors.text }]}>
          Tijd: {task.due_time.slice(0, 5)}
        </Text>
      )}

      <Text style={[styles.info, { color: colors.text }]}>
        Prioriteit: {task.priority}
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    gap: 6,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  category: {
    fontSize: 12,
    fontWeight: "600",
    color: "#37654F",
    backgroundColor: "#E3EFE7",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  status: {
    fontSize: 12,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
  },
  done: {
    textDecorationLine: "line-through",
  },
  info: {
    fontSize: 13,
  },
  arrow: {
    fontSize: 24,
  },
});

export default TaskItem;
