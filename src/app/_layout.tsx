import TasksProvider from "@/context/TasksContext";
import { Stack } from "expo-router";
import { useContext } from "react";
import { ActivityIndicator, View } from "react-native";
import AuthProvider, { AuthContext } from "../context/AuthContext";
import SubjectsProvider from "../context/SubjectsContext";

function RootNavigator() {
  const { session, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <Stack>
      <Stack.Protected guard={session === null}>
        <Stack.Screen name="login" options={{ title: "Inloggen" }} />
      </Stack.Protected>

      <Stack.Protected guard={session !== null}>
        <Stack.Screen name="settings" options={{ title: "Instellingen" }} />
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="subjects/[id]" options={{ title: "Vakdetails" }} />
        <Stack.Screen name="tasks/new" options={{ title: "Nieuwe taak" }} />
        <Stack.Screen name="tasks/[id]" options={{ title: "Taakdetails" }} />
        <Stack.Screen
          name="documents/[id]"
          options={{ title: "Documentdetails" }}
        />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <SubjectsProvider>
        <TasksProvider>
          <RootNavigator />
        </TasksProvider>
      </SubjectsProvider>
    </AuthProvider>
  );
}
