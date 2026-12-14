import { NativeTabs } from "expo-router/native-tabs";
import { useContext } from "react";
import { darkTheme, lightTheme } from "../../constants/theme";
import { ThemeContext } from "../../context/ThemeContext";

const TabLayout = () => {
  const { theme } = useContext(ThemeContext);
  const colors = theme === "dark" ? darkTheme : lightTheme;

  return (
    <NativeTabs
      labelVisibilityMode="labeled"
      backgroundColor={colors.card}
      iconColor={colors.text}
      labelStyle={{ color: colors.text }}
    >
      <NativeTabs.Trigger name="my-day">
        <NativeTabs.Trigger.Label>Mijn dag</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="house.fill" md="home" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="study">
        <NativeTabs.Trigger.Label>Studie</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="book.fill" md="book" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="planner">
        <NativeTabs.Trigger.Label>Planner</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="calendar" md="calendar_month" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="documents">
        <NativeTabs.Trigger.Label>Documenten</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="folder.fill" md="folder" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
};

export default TabLayout;
