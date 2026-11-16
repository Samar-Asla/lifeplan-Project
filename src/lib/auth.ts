import { supabase } from "./supabase";

export const signUp = (name: string, email: string, password: string) => {
  return supabase.auth.signUp({
    email,
    password,
    options: { data: { name } },
  });
};

export const signIn = (email: string, password: string) => {
  return supabase.auth.signInWithPassword({ email, password });
};

export const signOut = () => supabase.auth.signOut();