import { supabase } from "./supabase";

export const addTask = (
  title: string,
  subjectId: number | null,
  description: string,
  dueDate:string,
  dueTime:string,
  reminderMinutes: number | null = null,
) => {
  return supabase.from("tasks").insert({
    title: title.trim(),
    subject_id: subjectId,
    description: description.trim(),
    due_date: dueDate.trim() === "" ? null : dueDate.trim(),
    due_time: dueTime.trim() === "" ? null : dueTime.trim(),
    reminder_minutes: reminderMinutes,
  });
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
    .select("id, title, description, done, due_date, due_time")
    .eq("due_date", date)
    .order("due_time");
};