import { supabase } from "./supabase";

export const getSubjects = () => {
  return supabase.from("subjects").select("id, name").order("name");
};

export const addSubject = (name: string) => {
  return supabase
    .from("subjects")
    .insert({ name: name.trim() })
    .select("id, name")
    .single();
};

export const deleteSubject = (subjectId: number) => {
  return supabase
    .from("subjects")
    .delete()
    .eq("id", subjectId)
    .select("id")
    .single();
};
