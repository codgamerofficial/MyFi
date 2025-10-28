import { Tabs } from 'expo-router';
import React from 'react';

import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Ionicons } from '@expo/vector-icons';
import { Redirect } from 'expo-router';
import { useSession } from '../_layout';

export default function TabLayout() {
  const { session, loading } = useSession();
  const colorScheme = useColorScheme();

  if (loading) {
    return null; // or a loading spinner
  }

  if (!session) {
    return <Redirect href="/auth" />;
  }

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        headerShown: false,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Generate',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'home' : 'home-outline'} color={color} size={24}/>
          ),
        }}
      />
      <Tabs.Screen
        name="convert"
        options={{
          title: 'Convert',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'repeat' : 'repeat-outline'} color={color} size={24}/>
          ),
        }}
      />
      <Tabs.Screen
        name="utilities"
        options={{
          title: 'Utilities',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'apps' : 'apps-outline'} color={color} size={24}/>
          ),
        }}
      />
    </Tabs>
  );
}
