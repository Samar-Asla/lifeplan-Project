import { supabase } from "./supabase";

export const addTask = (
  title: string,
  subjectId: number | null,
  description: string,
  dueDate: string,
  dueTime: string,
  reminderMinutes: number | null = null,
  category: string = "Studie",
  priority: string = "Middel",
) => {
  return supabase
    .from("tasks")
    .insert({
      title: title.trim(),
      subject_id: subjectId,
      description: description.trim(),
      due_date: dueDate.trim() === "" ? null : dueDate.trim(),
      due_time: dueTime.trim() === "" ? null : dueTime.trim(),
      reminder_minutes: reminderMinutes,
      category: category,
      priority: priority,
    })
    .select("id")
    .single();
};

export const getTasks = () => {
  return supabase
    .from("tasks")
    .select(
      "id, title, description, done, due_date, due_time, subject_id, priority, category",
    )
    .order("due_date")
    .order("due_time");
};
export const getTasksBySubject = (subjectId: number) => {
  return supabase
    .from("tasks")
    .select("id, title, done,description,due_date")
    .eq("subject_id", subjectId)
    .order("id");
};

export const updateTaskDone = (taskId: number, done: boolean) => {
  return supabase
    .from("tasks")
    .update({ done })
    .eq("id", taskId)
    .select("id, title, done,description,due_date")
    .single();
};
export const getTasksForDate = (date: string) => {
  return supabase
    .from("tasks")
    .select(
      "id, title, description, done, due_date, due_time,subject_id, priority,category",
    )
    .eq("due_date", date)
    .order("due_time");
};
export const getTasksForWeek = (startDate: string, endDate: string) => {
  return supabase
    .from("tasks")
    .select(
      "id, title, description, done, due_date, due_time, subject_id, priority,category",
    )
    .gte("due_date", startDate)
    .lte("due_date", endDate)
    .order("due_date")
    .order("due_time");
};
export const deleteTask = (taskId: number) => {
  return supabase.from("tasks").delete().eq("id", taskId).select("id").single();
};
