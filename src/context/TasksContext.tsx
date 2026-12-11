import { restoreTaskReminders } from "@/lib/reminders";
import { getTasks, updateTaskDone } from "@/lib/tasks";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { AuthContext } from "./AuthContext";

export interface Task {
  id: number;
  title: string;
  description: string | null;
  done: boolean;
  due_date: string | null;
  due_time: string | null;
  subject_id: number | null;
  priority: string;
  category: string;
}

export interface ITasksContext {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  reload: () => void;
  changeTaskDone: (taskId: number, done: boolean) => Promise<string | null>;
}

export const TasksContext = createContext<ITasksContext>({
  tasks: [],
  loading: true,
  error: null,
  reload: () => {},
  changeTaskDone: async () => "Taken zijn nog niet beschikbaar.",
});

const TasksProvider = ({ children }: { children: ReactNode }) => {
  const { session } = useContext(AuthContext);
  const userId = session?.user.id;
  const [tasks, setTask] = useState<Task[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [trigger, setTrigger] = useState<number>(0);

  useEffect(() => {
    setTask([]);
    setError(null);
    if (!userId) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    const loadTasks = async () => {
      setLoading(true);
      setError(null);

      try {
        const { data, error } = await getTasks();
        if (cancelled) {
          return;
        }

        if (error) {
          setError(error.message);
        } else if (data !== null) {
          setTask(data);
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
  }, [userId, trigger]);

  const reload = () => {
    setTrigger((trigger) => trigger + 1);
  };

  const changeTaskDone = async (
    taskId: number,
    done: boolean,
  ): Promise<string | null> => {
    setError(null);

    try {
      const { error } = await updateTaskDone(taskId, done);

      if (error) {
        return "De status kon niet worden bijgewerkt.";
      }
    } catch (error) {
      console.error("Taakstatus bijwerken mislukt:", error);
      return "De status kon niet worden bijgewerkt.";
    }

    setTask((previousTasks) =>
      previousTasks.map((task) => {
        if (task.id === taskId) {
          return { ...task, done: done };
        }

        return task;
      }),
    );

    try {
      const message = await restoreTaskReminders();

      if (message !== null) {
        setError(
          "De status is opgeslagen, maar de herinneringen konden niet volledig worden bijgewerkt.",
        );
      }
    } catch {
      setError(
        "De status is opgeslagen, maar de herinneringen konden niet volledig worden bijgewerkt.",
      );
    }

    return null;
  };
  return (
    <TasksContext.Provider
      value={{ tasks, loading, error, reload, changeTaskDone }}
    >
      {children}
    </TasksContext.Provider>
  );
};

export default TasksProvider;
