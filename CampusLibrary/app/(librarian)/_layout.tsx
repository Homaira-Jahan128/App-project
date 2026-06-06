import { useState } from 'react';
import { Tabs } from 'expo-router';
import { router } from 'expo-router';
import { Pressable, View, useColorScheme } from 'react-native';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import Colors from '@/constants/Colors';
import NotificationPopup from '@/components/NotificationPopup';

export default function LibrarianLayout() {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const [showNotifs, setShowNotifs] = useState(false);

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
          headerRight: () => (
            <Pressable
              onPress={() => setShowNotifs(true)}
              style={{ marginRight: 16 }}
            >
              <View style={{ position: 'relative' }}>
                <FontAwesome
                  name="bell-o"
                  size={20}
                  color={colors.primary}
                />
                <View
                  style={{
                    position: 'absolute',
                    top: -2,
                    right: -2,
                    width: 8,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: colors.error,
                    borderWidth: 1.5,
                    borderColor: colors.surface,
                  }}
                />
              </View>
            </Pressable>
          ),
        }}


      >
        {/* এই line যোগ করো Tabs এর ভেতরে */}
        <Tabs.Screen
          name="book-detail/[id]"
          options={{
            href: null,
            title: 'Book Details',
            headerShown: true,
            headerLeft: () => (
              <Pressable
                style={{ marginLeft: 16 }}
                onPress={() => router.back()}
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
        <Tabs.Screen
          name="add"
          options={{
            title: 'Books',
            tabBarIcon: ({ color }) => (
              <FontAwesome name="book" size={20} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="requests"
          options={{
            title: 'Requests',
            tabBarIcon: ({ color }) => (
              <FontAwesome name="inbox" size={20} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="borrowed"
          options={{
            title: 'Loans',
            tabBarIcon: ({ color }) => (
              <FontAwesome name="list-alt" size={20} color={color} />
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