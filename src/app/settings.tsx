import { darkTheme, lightTheme } from "@/constants/theme";
import { AuthContext } from "@/context/AuthContext";
import { ThemeContext } from "@/context/ThemeContext";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { File } from "expo-file-system";
import * as Notifications from "expo-notifications";
import { useContext, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { restoreTaskReminders } from "../lib/reminders";

interface CachedDocument {
  id: number;
}

const Settings = () => {
  const { session, signOut } = useContext(AuthContext);
  const { theme, toggle } = useContext(ThemeContext);
  const [remindersEnabled, setRemindersEnabled] = useState(true);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [offlineCount, setOfflineCount] = useState(0);
  const [offlineSize, setOfflineSize] = useState(0);

  const colors = theme === "dark" ? darkTheme : lightTheme;

  useEffect(() => {
    const loadingSettings = async () => {
      try {
        const value = await AsyncStorage.getItem("remindersEnabled");

        if (value !== null) {
          setRemindersEnabled(value === "true");
        }
      } catch {
        setError("De instellingen konden niet worden geladen.");
      } finally {
        setLoading(false);
      }
    };
    loadingSettings();
  }, []);

  useEffect(() => {
    let cancelled = false;
    const loadOfflineStorage = async () => {
      setOfflineCount(0);
      setOfflineSize(0);
      if (!session) {
        return;
      }
      try {
        const value = await AsyncStorage.getItem(
          `documents-list-${session.user.id}`,
        );
        if (value === null) {
          return;
        }

        const documents: CachedDocument[] = JSON.parse(value);
        let count = 0;
        let totalSize = 0;

        for (const document of documents) {
          const localValue = await AsyncStorage.getItem(
            `document-local-${document.id}`,
          );

          if (localValue !== null) {
            const localDocument: { uri: string } = JSON.parse(localValue);
            const file = new File(localDocument.uri);

            if (file.exists) {
              count = count + 1;
              totalSize = totalSize + file.size;
            }
          }
        }

        if (!cancelled) {
          setOfflineCount(count);
          setOfflineSize(totalSize);
        }
      } catch {
        if (!cancelled) {
          setError("De offline opslag kon niet worden gecontroleerd.");
        }
      }
    };
    loadOfflineStorage();

    return () => {
      cancelled = true;
    };
  }, [session]);

  const changeReminders = async (enabled: boolean) => {
    if (saving) {
      return;
    }

    setSaving(true);
    setError(null);
    try {
      if (!enabled) {
        await Notifications.cancelAllScheduledNotificationsAsync();
      }
      await AsyncStorage.setItem("remindersEnabled", enabled.toString());
      setRemindersEnabled(enabled);

      if (enabled) {
        const message = await restoreTaskReminders();
        if (message !== null) {
          setError(
            `De instelling is opgeslagen, maar niet alle herinneringen konden worden ingepland: ${message}`,
          );
        }
      }
    } catch {
      setError(
        "Het aanpassen van de herinneringen is niet volledig gelukt. Probeer opnieuw.",
      );
    } finally {
      setSaving(false);
    }
  };
  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.card, { backgroundColor: colors.card }]}>
        <View style={styles.row}>
          <Text style={[styles.label, { color: colors.text }]}>
            Herinneringen
          </Text>

          <Switch
            value={remindersEnabled}
            onValueChange={changeReminders}
            disabled={saving}
            trackColor={{ false: "#CBD5E1", true: "#A9CDB8" }}
            thumbColor={remindersEnabled ? "#37654F" : "#F1F5F9"}
          />
        </View>
      </View>

      <Text style={[styles.sectionTitle, { color: colors.text }]}>
        Uiterlijk
      </Text>

      <View style={[styles.card, { backgroundColor: colors.card }]}>
        <View style={styles.row}>
          <View style={{ gap: 4 }}>
            <Text style={[styles.label, { color: colors.text }]}>Thema</Text>

            <Text style={{ color: colors.text, fontSize: 13 }}>
              {theme === "dark" ? "Donker" : "Licht"}
            </Text>
          </View>

          <Switch
            value={theme === "dark"}
            onValueChange={() => toggle()}
            trackColor={{ false: "#CBD5E1", true: "#A9CDB8" }}
            thumbColor={theme === "dark" ? "#37654F" : "#F1F5F9"}
          />
        </View>
      </View>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>Opslag</Text>

      <View style={[styles.card, { backgroundColor: colors.card }]}>
        <View style={styles.row}>
          <Text style={[styles.label, { color: colors.text }]}>
            Offline kopieën
          </Text>
          <Text style={[styles.value, { color: colors.text }]}>
            {offlineCount}
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={[styles.label, { color: colors.text }]}>
            Gebruikte ruimte
          </Text>
          <Text style={[styles.value, { color: colors.text }]}>
            {(offlineSize / 1024 / 1024).toFixed(2)} MB
          </Text>
        </View>
      </View>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>Account</Text>

      <View style={[styles.card, { backgroundColor: colors.card }]}>
        <Text style={[styles.label, { color: colors.text }]}>E-mailadres</Text>
        <Text style={styles.email}>{session?.user.email}</Text>

        <Pressable style={styles.logoutButton} onPress={signOut}>
          <Text style={styles.logoutText}>Uitloggen</Text>
        </Pressable>
      </View>
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    gap: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
  },
  error: {
    color: "red",
  },
  card: {
    padding: 16,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8E4",
    gap: 12,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  label: {
    flex: 1,
    fontSize: 16,
    color: "#25332D",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#25332D",
    marginTop: 8,
  },
  value: {
    fontSize: 14,
    fontWeight: "600",
    color: "#37654F",
  },
  email: {
    fontSize: 15,
    color: "#647169",
  },
  logoutButton: {
    minHeight: 48,
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#FDECEC",
    alignItems: "center",
    justifyContent: "center",
  },
  logoutText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#A83232",
  },
});
export default Settings;
