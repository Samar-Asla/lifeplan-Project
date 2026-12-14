import { darkTheme, lightTheme } from "@/constants/theme";
import { ThemeContext } from "@/context/ThemeContext";
import { useContext } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

interface DocumentItemProps {
  name: string;
  category: string;
  onPress: () => void;
  createdAt: string;
}

const DocumentItem = ({
  name,
  category,
  onPress,
  createdAt,
}: DocumentItemProps) => {
  const { theme } = useContext(ThemeContext);
  const colors = theme === "dark" ? darkTheme : lightTheme;

  return (
    <Pressable
      style={[
        styles.row,
        {
          borderBottomColor: theme === "dark" ? "#405248" : "#E5E7EB",
        },
      ]}
      onPress={onPress}
    >
      <View style={styles.details}>
        <Text style={[styles.name, { color: colors.text }]}>{name}</Text>

        <Text
          style={[
            styles.category,
            { color: theme === "dark" ? "#A9B5AD" : "#647169" },
          ]}
        >
          {createdAt.slice(0, 10)}.{" "}
          {category === "Factuur" ? "Facturen" : category}
        </Text>
      </View>

      <Text style={[styles.arrow, { color: colors.text }]}>›</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  details: {
    flex: 1,
    gap: 4,
  },
  name: {
    fontSize: 15,
    fontWeight: "600",
    color: "#25332D",
  },
  category: {
    fontSize: 12,
    color: "#647169",
  },
  arrow: {
    fontSize: 24,
    color: "#647169",
  },
});

export default DocumentItem;
