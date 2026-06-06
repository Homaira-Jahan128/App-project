import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Notification আসলে কীভাবে দেখাবে
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,   // alert দেখাবে
    shouldPlaySound: true,   // sound বাজাবে
    shouldSetBadge:  true,   // app icon এ badge
    shouldShowBanner: true,   // ← যোগ করো
    shouldShowList:   true,
  }),
});

// Phone থেকে push token নাও
export async function registerForPushNotifications(): Promise<string | null> {
  // Real device না হলে push notification কাজ করে না
  if (!Device.isDevice) {
    console.log('Push notifications only work on real devices.');
    return null;
  }

  // Permission নাও
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    console.log('Push notification permission denied.');
    return null;
  }

  // Android এ notification channel বানাও
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name:             'default',
      importance:       Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor:       '#2D5BFF',
    });
  }

  // Expo push token নাও
  try {
    const projectId = Constants.expoConfig?.extra?.eas?.projectId
      ?? Constants.easConfig?.projectId;

    const token = await Notifications.getExpoPushTokenAsync({
      projectId,
    });

    return token.data;
  } catch (error) {
    console.error('Failed to get push token:', error);
    return null;
  }
}

// Local notification দেখাও (test এর জন্য)
export async function showLocalNotification(
  title:   string,
  message: string,
) {
  await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body:  message,
      sound: true,
    },
    trigger: null, // এখনই দেখাও
  });
}