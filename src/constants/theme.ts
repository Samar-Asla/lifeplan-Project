export interface Theme {
  background: string;
  card: string;
  text: string;
}

export const lightTheme: Theme = {
  background: "#F8FAFC",
  card: "#FFFFFF",
  text: "#25332D",
};

export const darkTheme: Theme = {
  background: "#121A16",
  card: "#1E2A23",
  text: "#F1F5F2",
};