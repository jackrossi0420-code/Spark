import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, Text } from 'react-native';
import { COLORS } from '../constants/colors';

import AdminDashboard from '../screens/admin/AdminDashboard';
import DisputeManagement from '../screens/admin/DisputeManagement';
import UserManagement from '../screens/admin/UserManagement';
import AdminDeals from '../screens/admin/AdminDeals';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function AdminTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: { backgroundColor: COLORS.primary, borderTopColor: '#333', height: 60, paddingBottom: 8 },
        tabBarActiveTintColor: COLORS.accent,
        tabBarInactiveTintColor: '#888',
        tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
      })}
    >
      <Tab.Screen name="Dashboard" component={AdminDashboard} options={{ tabBarLabel: 'Dashboard', tabBarIcon: () => <Text style={{ fontSize: 20 }}>📊</Text> }} />
      <Tab.Screen name="Users" component={UserManagement} options={{ tabBarLabel: 'Users', tabBarIcon: () => <Text style={{ fontSize: 20 }}>👥</Text> }} />
      <Tab.Screen name="Disputes" component={DisputeManagement} options={{ tabBarLabel: 'Disputes', tabBarIcon: () => <Text style={{ fontSize: 20 }}>⚖️</Text> }} />
      <Tab.Screen name="Deals" component={AdminDeals} options={{ tabBarLabel: 'Deals', tabBarIcon: () => <Text style={{ fontSize: 20 }}>🤝</Text> }} />
    </Tab.Navigator>
  );
}

export default function AdminNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AdminTabs" component={AdminTabs} />
    </Stack.Navigator>
  );
}
