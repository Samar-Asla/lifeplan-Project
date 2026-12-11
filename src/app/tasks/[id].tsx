import { TasksContext } from "@/context/TasksContext";
import { restoreTaskReminders } from "@/lib/reminders";
import { deleteTask } from "@/lib/tasks";
import { router, useLocalSearchParams } from "expo-router";
import { useContext, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";

const TaskDetails = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { tasks, loading, error, reload, changeTaskDone } =
    useContext(TasksContext);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const task = tasks.find((item) => item.id.toString() === id);
  const handleDelete = async () => {
    if (!task || deleting || updating) {
      return;
    }

    setDeleting(true);
    setDeleteError(null);

    try {
      const { error } = await deleteTask(task.id);

      if (error) {
        setDeleteError("De taak kon niet worden verwijderd.");
        return;
      }

      try {
        const message = await restoreTaskReminders();

        if (message !== null) {
          Alert.alert(
            "Taak verwijderd",
            "De herinneringen konden niet volledig worden bijgewerkt.",
          );
        }
      } catch {
        Alert.alert(
          "Taak verwijderd",
          "De herinneringen konden niet volledig worden bijgewerkt.",
        );
      }

      reload();
      router.back();
    } catch {
      setDeleteError("De taak kon niet worden verwijderd.");
    } finally {
      setDeleting(false);
    }
  };
  const handleStatusChange = async () => {
    if (!task || updating || deleting) {
      return;
    }

    setUpdating(true);
    setStatusError(null);

    try {
      const message = await changeTaskDone(task.id, !task.done);
      setStatusError(message);
    } finally {
      setUpdating(false);
    }
  };
  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Even laden...</Text>
      </View>
    );
  }

  if (!task) {
    return (
      <View style={styles.container}>
        <Text>{error ? error : "Taak niet gevonden."}</Text>
      </View>
    );
  }
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{task.title}</Text>

      {task.description && (
        <Text style={styles.description}>{task.description}</Text>
      )}

      <View style={styles.infoCard}>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Categorie</Text>
          <Text style={styles.value}>{task.category}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Prioriteit</Text>
          <Text style={styles.value}>{task.priority}</Text>
        </View>

        {task.due_date && (
          <View style={styles.infoRow}>
            <Text style={styles.label}>Datum</Text>
            <Text style={styles.value}>{task.due_date}</Text>
          </View>
        )}

        {task.due_time && (
          <View style={styles.infoRow}>
            <Text style={styles.label}>Tijd</Text>
            <Text style={styles.value}>{task.due_time.slice(0, 5)}</Text>
          </View>
        )}

        <View style={styles.infoRow}>
          <Text style={styles.label}>Status</Text>
          <Text style={styles.value}>
            {task.done ? "☑ Voltooid" : "Nog te doen"}
          </Text>
        </View>
      </View>
      <Pressable
        style={styles.statusButton}
        onPress={handleStatusChange}
        disabled={updating || deleting}
      >
        <Text style={styles.statusButtonText}>
          {updating
            ? "Opslaan..."
            : task.done
              ? "Markeren als niet voltooid"
              : "Markeren als voltooid"}
        </Text>
      </Pressable>

      {statusError && <Text style={styles.error}>{statusError}</Text>}
      <Pressable
        style={styles.deleteButton}
        onPress={() => setShowDeleteConfirm(true)}
        disabled={deleting}
      >
        <Text style={styles.deleteButtonText}>Taak verwijderen</Text>
      </Pressable>

      {showDeleteConfirm && (
        <View style={styles.confirmBox}>
          <Text>Wil je deze taak definitief verwijderen?</Text>

          <Pressable
            style={styles.cancelButton}
            onPress={() => setShowDeleteConfirm(false)}
            disabled={deleting}
          >
            <Text>Annuleren</Text>
          </Pressable>

          <Pressable
            style={styles.deleteButton}
            onPress={handleDelete}
            disabled={deleting}
          >
            <Text style={styles.deleteButtonText}>
              {deleting ? "Verwijderen..." : "Ja, verwijderen"}
            </Text>
          </Pressable>
        </View>
      )}

      {deleteError && <Text style={styles.error}>{deleteError}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 16,
    backgroundColor: "#F8FAFC",
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#25332D",
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    color: "#526159",
  },
  infoCard: {
    padding: 16,
    gap: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8E4",
    borderRadius: 14,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  label: {
    fontSize: 14,
    color: "#647169",
  },
  value: {
    flex: 1,
    fontSize: 14,
    fontWeight: "600",
    color: "#37654F",
    textAlign: "right",
  },
  deleteButton: {
    minHeight: 48,
    padding: 14,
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
  error: {
    color: "#B91C1C",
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
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E3EFE7",
    borderRadius: 12,
  },
  statusButton: {
    minHeight: 48,
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#E3EFE7",
    alignItems: "center",
    justifyContent: "center",
  },
  statusButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#37654F",
  },
});

export default TaskDetails;
