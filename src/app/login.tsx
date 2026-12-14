import { darkTheme, lightTheme } from "@/constants/theme";
import { ThemeContext } from "@/context/ThemeContext";
import { useContext, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { AuthContext } from "../context/AuthContext";

const Login = () => {
  const { signIn, signUp } = useContext(AuthContext);
  const { theme } = useContext(ThemeContext);
  const [isRegistering, setIsRegistering] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const colors = theme === "dark" ? darkTheme : lightTheme;

  const changeMode = (registering: boolean) => {
    setIsRegistering(registering);
    setError(null);
  };

  const onSignIn = async () => {
    setError(null);

    if (!email.trim() || !password) {
      setError("Vul je e-mailadres en wachtwoord in.");
      return;
    }

    setBusy(true);
    setError(await signIn(email.trim(), password));
    setBusy(false);
  };

  const onSignUp = async () => {
    setError(null);

    if (!name.trim() || !email.trim() || !password) {
      setError("Vul je naam, e-mailadres en wachtwoord in.");
      return;
    }

    setBusy(true);
    setError(await signUp(name.trim(), email.trim(), password));
    setBusy(false);
  };
  return (
    <KeyboardAvoidingView
      style={[styles.screen, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        style={[styles.screen, { backgroundColor: colors.background }]}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.brand}>
          <View style={styles.logo}>
            <Text style={styles.logoText}>LP</Text>
          </View>

          <Text style={[styles.title, { color: colors.text }]}>LifePlan</Text>
          <Text
            style={[
              styles.subtitle,
              { color: theme === "dark" ? "#A9B5AD" : "#7A857F" },
            ]}
          >
            Plan je studie en je dag
          </Text>
        </View>

        {isRegistering && (
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.text }]}>Naam</Text>
            <TextInput
              style={[
                styles.input,
                { backgroundColor: colors.card, color: colors.text },
              ]}
              placeholder="Je naam"
              placeholderTextColor={theme === "dark" ? "#A9B5AD" : "#8A918D"}
              value={name}
              onChangeText={setName}
              editable={!busy}
            />
          </View>
        )}

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.text }]}>
            E-mailadres
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.card,
                color: colors.text,
              },
            ]}
            placeholder="naam@voorbeeld.be"
            placeholderTextColor={theme === "dark" ? "#A9B5AD" : "#8A918D"}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.text }]}>Wachtwoord</Text>

          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.card,
                color: colors.text,
              },
            ]}
            placeholder={
              isRegistering ? "Wachtwoord (minstens 6 tekens)" : "Je wachtwoord"
            }
            placeholderTextColor={theme === "dark" ? "#A9B5AD" : "#8A918D"}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
          />
        </View>

        <Pressable
          style={[styles.submitButton, busy && styles.buttonDisabled]}
          onPress={isRegistering ? onSignUp : onSignIn}
          disabled={busy}
        >
          <Text style={styles.submitButtonText}>
            {busy
              ? "Even wachten..."
              : isRegistering
                ? "Registreren"
                : "Inloggen"}
          </Text>
        </Pressable>

        {error && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <View style={styles.footer}>
          <Text
            style={[
              styles.footerText,
              { color: theme === "dark" ? "#A9B5AD" : "#7A857F" },
            ]}
          >
            {isRegistering ? "Heb je al een account?" : "Nog geen account?"}
          </Text>

          <Pressable
            onPress={() => changeMode(!isRegistering)}
            disabled={busy}
            style={styles.footerButton}
          >
            <Text
              style={[
                styles.footerLink,
                { color: theme === "dark" ? "#A9CDB8" : "#3D684F" },
              ]}
            >
              {isRegistering ? "Inloggen" : "Registreren"}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  container: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 24,
    paddingBottom: 48,
    gap: 18,
  },
  brand: {
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: "#3D684F",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  logoText: {
    fontSize: 26,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#25332D",
  },
  subtitle: {
    fontSize: 13,
    color: "#7A857F",
  },

  field: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#25332D",
  },
  input: {
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: "#D5DCD7",
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    fontSize: 15,
    color: "#25332D",
  },
  submitButton: {
    minHeight: 48,
    marginTop: 12,
    padding: 14,
    borderRadius: 10,
    backgroundColor: "#3D684F",
    alignItems: "center",
    justifyContent: "center",
  },
  submitButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  errorBox: {
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#F6E8E6",
  },
  errorText: {
    fontSize: 13,
    lineHeight: 19,
    color: "#A83232",
    textAlign: "center",
  },
  footer: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "center",
    columnGap: 5,
    marginTop: 4,
  },
  footerText: {
    fontSize: 13,
    color: "#7A857F",
  },
  footerButton: {
    paddingVertical: 10,
  },
  footerLink: {
    fontSize: 13,
    fontWeight: "600",
    color: "#3D684F",
  },
});

export default Login;
