import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useEffect, useState, type ReactNode } from "react";

export type Theme = "dark" | "light";

interface IThemeContext {
  theme: Theme;
  toggle: () => void;
}

export const ThemeContext = createContext<IThemeContext>({
  theme: "light",
  toggle: () => {},
});

const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const loadTheme = async () => {
      try {
        const value = await AsyncStorage.getItem("theme");

        if (value === "dark" || value === "light") {
          setTheme(value);
        }
      } catch {
        console.warn("Het thema kon niet worden geladen.");
      }
    };

    loadTheme();
  }, []);

  const toggle = async () => {
    const nextTheme = theme === "dark" ? "light" : "dark";

    try {
      await AsyncStorage.setItem("theme", nextTheme);
      setTheme(nextTheme);
    } catch {
      console.warn("Het thema kon niet worden opgeslagen.");
    }
  };

  return (
    <ThemeContext.Provider value={{ theme: theme, toggle: toggle }}>
      {children}
    </ThemeContext.Provider>
  );
};

export default ThemeProvider;
