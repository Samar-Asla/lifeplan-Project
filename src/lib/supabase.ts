import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import { AppState } from "react-native";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error("Supabase URL of publishable key ontbreekt in .env.local");
}

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    storage: AsyncStorage,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
});

AppState.addEventListener("change", (state) => {
  if (state === "active") {
    supabase.auth.startAutoRefresh();

    const refreshLogin = async () => {
      try {
        const sessionResult = await supabase.auth.getSession();

        if (sessionResult.error) {
          console.error("Sessie ophalen mislukt:", sessionResult.error.message);
          return;
        }

        if (!sessionResult.data.session) {
          return;
        }

        const { error } = await supabase.auth.refreshSession();

        if (error) {
          console.error("Sessie vernieuwen mislukt:", error.message);
        }
      } catch {
        console.error("Sessie vernieuwen: verbindingsfout.");
      }
    };

    refreshLogin();
  } else {
    supabase.auth.stopAutoRefresh();
  }
});

// AppState.addEventListener("change", (state) => {
//   if (state === "active") {
//     supabase.auth.startAutoRefresh();
//   } else {
//     supabase.auth.stopAutoRefresh();
//   }
// });
