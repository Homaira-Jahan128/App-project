import { useState } from 'react';
import { Tabs } from 'expo-router';
import { Pressable, View, useColorScheme } from 'react-native';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { router } from 'expo-router';
import Colors from '@/constants/Colors';
import NotificationPopup from '@/components/NotificationPopup';

export default function AdminLayout() {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const [showNotifs, setShowNotifs] = useState(false);

  const BellButton = () => (
    <Pressable onPress={() => setShowNotifs(true)} style={{ marginRight: 16 }}>
      <FontAwesome name="bell-o" size={20} color={colors.primary} />
    </Pressable>
  );

  return (
    <>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor:   colors.primary,
          tabBarInactiveTintColor: colors.tabIconDefault,
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopColor:  colors.border,
            elevation: 0, shadowOpacity: 0,
          },
          headerStyle: {
            backgroundColor: colors.surface,
            elevation: 0, shadowOpacity: 0,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
          },
          headerTitleStyle: { fontWeight: '800', color: colors.text, fontSize: 17 },
          headerTitleAlign: 'center',
          headerRight: () => <BellButton />,
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title:       'Dashboard',
            headerShown: false,
            tabBarIcon: ({ color }) => (
              <FontAwesome name="dashboard" size={20} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="users"
          options={{
            title: 'Users',
            tabBarIcon: ({ color }) => (
              <FontAwesome name="users" size={20} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="libraries"
          options={{
            title: 'Libraries',
            tabBarIcon: ({ color }) => (
              <FontAwesome name="building-o" size={20} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: 'Profile',
            tabBarIcon: ({ color }) => (
              <FontAwesome name="user-o" size={20} color={color} />
            ),
          }}
        />
      </Tabs>
      <NotificationPopup
        visible={showNotifs}
        onClose={() => setShowNotifs(false)}
      />
    </>
  );
}