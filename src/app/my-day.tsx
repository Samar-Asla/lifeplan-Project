import { Alert, Button, StyleSheet, Text, View } from "react-native";
import { Link } from "expo-router";
import { signOut } from "../lib/auth";
export default function MyDay() {
  return (
    <View style={styles.container}>

      <Button
  title="Uitloggen"
  onPress={async () => {
    const { error } = await signOut();

    if (error) {
      Alert.alert("Uitloggen mislukt", error.message);
    }
  }}
/>
      <Text style={styles.title}>Mijn dag</Text>
      <Text style={styles.subtitle}>Welkom bij LifePlan!</Text>
      <Link href="/study">Mijn studie</Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#F8FAFC",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#0F172A",
  },
  subtitle: {
    marginTop: 8,
    fontSize: 16,
    color: "#475569",
  },
});