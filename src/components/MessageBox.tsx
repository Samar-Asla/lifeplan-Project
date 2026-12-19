import { Pressable, StyleSheet, Text, View } from "react-native";

interface MessageBoxProps {
  message: string;
  onClose: () => void;
}

const MessageBox = ({ message, onClose }: MessageBoxProps) => {
  return (
    <View style={styles.box}>
      <Text style={styles.message}>{message}</Text>

      <Pressable
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel="Melding sluiten"
        style={styles.closeButton}
      >
        <Text style={styles.closeText}>×</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  box: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    gap: 8,
    borderRadius: 12,
    backgroundColor: "#FDECEC",
    borderWidth: 1,
    borderColor: "#F3CACA",
  },
  message: {
    flex: 1,
    fontSize: 14,
    color: "#A83232",
  },
  closeButton: {
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  closeText: {
    fontSize: 26,
    color: "#A83232",
  },
});

export default MessageBox;