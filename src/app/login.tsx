import { useState } from "react";
import { Button, StyleSheet, Text, TextInput, View } from "react-native";
import { signIn, signUp } from "../lib/auth";
import { router } from "expo-router";

export default function Login() {
  const [isRegistering, setIsRegistering] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const title = isRegistering ? "Registreren" : "Inloggen";

  const changeMode = (registering: boolean) => {
    setIsRegistering(registering);
    setError(null);
    setMessage(null);
  };

  const submit = async () => {
    setError(null);
    setMessage(null);
    setBusy(true);

    try {
      const { data, error } = isRegistering
        ? await signUp(name.trim(), email.trim(), password)
        : await signIn(email.trim(), password);

      if (error) {
        setError(error.message);
        return;
      }

      if (data.session) {
        setMessage("Ingelogd!");
        router.replace("/my-day");
      } else if (isRegistering) {
        setIsRegistering(false);
        setPassword("");
        setMessage("Bevestig je e-mailadres en log daarna in.");
      }
    } catch {
      setError("Er ging iets mis. Probeer opnieuw.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>

      {isRegistering && (
        <TextInput
          style={styles.input}
          placeholder="Naam"
          value={name}
          onChangeText={setName}
        />
      )}

      <TextInput
        style={styles.input}
        placeholder="E-mailadres"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <TextInput
        style={styles.input}
        placeholder="Wachtwoord"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      {error && <Text style={styles.error}>{error}</Text>}
      {message && <Text style={styles.message}>{message}</Text>}

      <Button
        title={busy ? "Even wachten..." : title}
        onPress={submit}
        disabled={
          busy || !email.trim() || !password || (isRegistering && !name.trim())
        }
      />

      <Text style={styles.footer}>
        {isRegistering ? "Heb je al een account? " : "Nog geen account? "}
        <Text
          style={styles.link}
          accessibilityRole="button"
          onPress={busy ? undefined : () => changeMode(!isRegistering)}
        >
          {isRegistering ? "Inloggen" : "Registreren"}
        </Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
    gap: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    padding: 12,
  },
  footer: {
    marginTop: 8,
    textAlign: "center",
  },
  link: {
    color: "#2563EB",
    fontWeight: "700",
  },
  error: {
    color: "#B91C1C",
  },
  message: {
    color: "#166534",
  },
});