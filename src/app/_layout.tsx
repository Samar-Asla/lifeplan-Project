import { darkTheme, lightTheme } from "@/constants/theme";
import TasksProvider from "@/context/TasksContext";
import ThemeProvider, { ThemeContext } from "@/context/ThemeContext";
import { Stack } from "expo-router";
import { useContext } from "react";
import { ActivityIndicator,View } from "react-native";
import AuthProvider, { AuthContext } from "../context/AuthContext";
import SubjectsProvider from "../context/SubjectsContext";
import {StatusBar} from "expo-status-bar"
function RootNavigator() {
  const { session, loading } = useContext(AuthContext);
  const { theme } = useContext(ThemeContext);
  const colors = theme === "dark" ? darkTheme : lightTheme;

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <>
      <StatusBar style={theme === "dark" ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: colors.card,
          },
          headerTintColor: colors.text,
          contentStyle: {
            backgroundColor: colors.background,
          },
        }}
      >
        <Stack.Protected guard={session === null}>
          <Stack.Screen name="login" options={{ title: "Inloggen" }} />
        </Stack.Protected>

        <Stack.Protected guard={session !== null}>
          <Stack.Screen name="settings" options={{ title: "Instellingen" }} />
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="subjects/[id]"
            options={{ title: "Vakdetails" }}
          />
          <Stack.Screen name="tasks/new" options={{ title: "Nieuwe taak" }} />
          <Stack.Screen name="tasks/[id]" options={{ title: "Taakdetails" }} />
          <Stack.Screen
            name="documents/[id]"
            options={{ title: "Documentdetails" }}
          />
        </Stack.Protected>
      </Stack>
    </>
  );
}

const RootLayout = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <SubjectsProvider>
          <TasksProvider>
            <RootNavigator />
          </TasksProvider>
        </SubjectsProvider>
      </AuthProvider>
    </ThemeProvider>
  );
};
export default RootLayout;
