import { useEffect, useRef } from 'react';
import { useFonts }          from 'expo-font';
import { Stack }             from 'expo-router';
import * as SplashScreen     from 'expo-splash-screen';
import * as Notifications    from 'expo-notifications';
import FontAwesome           from '@expo/vector-icons/FontAwesome';
import { AuthProvider }      from '@/contexts/AuthContext';
import { LoanProvider }      from '@/contexts/LoanContext';

SplashScreen.preventAutoHideAsync();

// Notification আসলে কীভাবে দেখাবে
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert:  true,
    shouldPlaySound:  true,
    shouldSetBadge:   true,
    shouldShowBanner: true,
    shouldShowList:   true,
  }),
});

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    ...FontAwesome.font,
  });

  // Notification listeners — useRef এ initial value দিতে হবে
  const notifListener    = useRef<Notifications.EventSubscription | null>(null);
  const responseListener = useRef<Notifications.EventSubscription | null>(null);

  useEffect(() => {
    // Notification এলে (app foreground এ থাকলে)
    notifListener.current =
      Notifications.addNotificationReceivedListener(notification => {
        console.log('Notification received:', notification.request.content.title);
      });

    // Notification এ tap করলে
    responseListener.current =
      Notifications.addNotificationResponseReceivedListener(response => {
        console.log('Notification tapped:', response.notification.request.content.title);
      });

    // Cleanup — component unmount হলে listener সরাও
    return () => {
      notifListener.current?.remove();    // ← remove() use করো
      responseListener.current?.remove(); // ← remove() use করো
    };
  }, []);

  useEffect(() => {
    if (fontError) throw fontError;
  }, [fontError]);

  useEffect(() => {
    if (fontsLoaded) SplashScreen.hideAsync();
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  return (
    <AuthProvider>
      <LoanProvider>
        <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
          <Stack.Screen name="index"       />
          <Stack.Screen name="(auth)"      />
          <Stack.Screen name="(student)"   />
          <Stack.Screen name="(librarian)" />
          <Stack.Screen name="(admin)"     />
        </Stack>
      </LoanProvider>
    </AuthProvider>
  );
}