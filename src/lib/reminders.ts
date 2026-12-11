import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { supabase } from "./supabase";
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
  const value = await AsyncStorage.getItem("remindersEnabled");
  if (value == "false") {
    return "Herinneringen staan uit in de instellingen.";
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

export const restoreTaskReminders = async (): Promise<string | null> => {
  const { data, error } = await supabase
    .from("tasks")
    .select("title, due_date, due_time, reminder_minutes")
    .eq("done", false)
    .not("reminder_minutes", "is", null);

  if (error) {
    return error.message;
  }

  if (data === null) {
    return null;
  }

  // منع جدولة نفس التذكير مرتين
  await Notifications.cancelAllScheduledNotificationsAsync();

  for (const task of data) {
    if (
      task.due_date === null ||
      task.due_time === null ||
      task.reminder_minutes === null
    ) {
      continue;
    }

    const taskDate = new Date(
      `${task.due_date}T${task.due_time}`,
    );

    const reminderTime =
      taskDate.getTime() - task.reminder_minutes * 60 * 1000;

    if (reminderTime > Date.now()) {
      const message = await scheduleTaskReminder(
        task.title,
        task.due_date,
        task.due_time,
        task.reminder_minutes,
      );

      if (message !== null) {
        return message;
      }
    }
  }

  return null;
};