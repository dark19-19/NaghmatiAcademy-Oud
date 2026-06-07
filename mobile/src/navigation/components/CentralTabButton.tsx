import { View, TouchableOpacity, StyleSheet } from "react-native";
import type { BottomTabBarButtonProps } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../theme/colors";

export default function CentralTabButton({
  onPress,
  accessibilityState,
}: BottomTabBarButtonProps) {
  const isFocused = accessibilityState?.selected ?? false;

  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.8}
        style={[
          styles.button,
          { backgroundColor: isFocused ? colors.primary : colors.white },
        ]}
      >
        <Ionicons
          name="school"
          size={28}
          color={isFocused ? colors.white : colors.primary}
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    top: -15,
  },
  button: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
});
