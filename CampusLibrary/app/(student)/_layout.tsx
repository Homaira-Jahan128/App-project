import { useState } from 'react';
import { Tabs } from 'expo-router';
import { router } from 'expo-router';
import { Pressable, View, useColorScheme } from 'react-native';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import Colors from '@/constants/Colors';
import NotificationPopup from '@/components/NotificationPopup';


export default function StudentLayout() {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const [showNotifs, setShowNotifs] = useState(false);

  // Bell button — সব screen এ থাকবে
  const BellButton = () => (
    <Pressable
      onPress={() => setShowNotifs(true)}
      style={{ marginRight: 16 }}
    >
      <View style={{ position: 'relative' }}>
        <FontAwesome name="bell-o" size={20} color={colors.primary} />
      </View>
    </Pressable>
  );

  // Back button — Home ছাড়া সব screen এ
  const BackButton = () => (
    <Pressable
      style={{ marginLeft: 16 }}
      onPress={() => { }}
    >
      <FontAwesome name="arrow-left" size={18} color={colors.primary} />
    </Pressable>
  );

  return (
    <>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.tabIconDefault,
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            elevation: 0,
            shadowOpacity: 0,
          },
          headerStyle: {
            backgroundColor: colors.surface,
            elevation: 0,
            shadowOpacity: 0,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
          },
          headerTitleStyle: {
            fontWeight: '800',
            color: colors.text,
            fontSize: 17,
          },
          headerTitleAlign: 'center',
          headerRight: () => <BellButton />,
        }}
      >
        {/* Home — নিজের header আছে */}
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
            headerShown: false,
            tabBarIcon: ({ color }) => (
              <FontAwesome name="home" size={22} color={color} />
            ),
          }}
        />

        {/* Search */}
        <Tabs.Screen
          name="search"
          options={{
            title: 'Search',
            tabBarIcon: ({ color }) => (
              <FontAwesome name="search" size={20} color={color} />
            ),
          }}
        />

        {/* My Books */}
        <Tabs.Screen
          name="loan"
          options={{
            title: 'My Books',
            tabBarIcon: ({ color }) => (
              <FontAwesome name="book" size={20} color={color} />
            ),
          }}
        />

        {/* Profile */}
        <Tabs.Screen
          name="profile"
          options={{
            title: 'Profile',
            tabBarIcon: ({ color }) => (
              <FontAwesome name="user-o" size={20} color={color} />
            ),
          }}
        />

        {/* Detail — tab bar এ দেখাবে না */}
        <Tabs.Screen
          name="detail/[id]"
          options={{
            href: null,
            title: 'Book Details',
            headerShown: true,
            headerRight: () => <BellButton />,
            headerLeft: () => (
              <Pressable
                style={{ marginLeft: 16 }}
                onPress={() => router.back()}  // ← back() দিলে আগের screen এ যাবে
              >
                <FontAwesome
                  name="arrow-left"
                  size={18}
                  color={colors.primary}
                />
              </Pressable>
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