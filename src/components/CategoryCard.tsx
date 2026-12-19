import { Pressable, StyleSheet, Text } from "react-native";

interface CategoryCardProps {
  title: string;
  count: number;
  onPress: () => void;
  color?: string;
  selected?: boolean;
}

const CategoryCard = ({
  title,
  count,
  onPress,
  color = "#F1F5F9",
  selected = false,
}: CategoryCardProps) => {
  return (
    <Pressable
      style={[
        styles.card,
        { backgroundColor: color },
        selected && styles.selected,
      ]}
      onPress={onPress}
    >
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.count}>{count} documenten</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    width: "48%",
    padding: 16,
    borderRadius: 10,
    backgroundColor: "#F1F5F9",
    gap: 6,
    borderWidth: 2,
    borderColor: "transparent",
  },
  title: {
    fontWeight: "700",
    color: "#25332D",
  },
  count: {
    color: "#25332D",
  },
  selected: {
    borderColor: "#37654F",
  },
});

export default CategoryCard;
