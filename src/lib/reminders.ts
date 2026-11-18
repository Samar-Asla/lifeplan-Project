import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export const scheduleTaskReminder = async (
  title: string,
  dueDate: string,
  dueTime: string,
  reminderMinutes: number,
): Promise<string | null> => {
  if (Platform.OS === "web") {
    return "Open LifePlan op je smartphone om een herinnering in te plannen.";
  }

  const taskDate = new Date(`${dueDate.trim()}T${dueTime.trim()}`);

  if (Number.isNaN(taskDate.getTime())) {
    return "Controleer de datum en tijd van je taak.";
  }

  const reminderDate = new Date(
    taskDate.getTime() - reminderMinutes * 60 * 1000,
  );

  if (reminderDate.getTime() <= Date.now()) {
    return "Het herinneringstijdstip is al voorbij.";
  }

  let permission = await Notifications.getPermissionsAsync();

  if (!permission.granted && permission.canAskAgain) {
    permission = await Notifications.requestPermissionsAsync();
  }

  if (!permission.granted) {
    return "Zet meldingen voor Expo Go aan in de instellingen van je telefoon.";
  }

  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Taakherinnering",
      body: title.trim(),
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: reminderDate,
    },
  });

  return null;
};
