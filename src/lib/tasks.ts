import { supabase } from "./supabase";

export const addTask = (title: string, subjectId: number | null) => {
  return supabase.from("tasks").insert({
    title: title.trim(),
    subject_id: subjectId,
  });
};
export const getTasksBySubject = (subjectId: number) => {
  return supabase
    .from("tasks")
    .select("id, title, done")
    .eq("subject_id", subjectId)
    .order("id");
};