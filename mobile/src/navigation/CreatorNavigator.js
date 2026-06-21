import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, Text } from 'react-native';
import { COLORS } from '../constants/colors';

import CreatorDashboard from '../screens/creator/CreatorDashboard';
import BrowseBrands from '../screens/creator/BrowseBrands';
import EarningsDashboard from '../screens/creator/EarningsDashboard';
import CreatorProfile from '../screens/creator/CreatorProfile';
import MessagesListScreen from '../screens/creator/MessagesListScreen';
import ChatScreen from '../screens/shared/ChatScreen';
import DealDetailScreen from '../screens/shared/DealDetailScreen';
import DisputeScreen from '../screens/shared/DisputeScreen';
import RatingScreen from '../screens/shared/RatingScreen';
import SubscriptionScreen from '../screens/creator/SubscriptionScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const TabIcon = ({ name, focused }) => (
  <View style={{ alignItems: 'center' }}>
    <Text style={{ fontSize: 20 }}>
      {name === 'Home' ? '🏠' : name === 'Browse' ? '🔍' : name === 'Messages' ? '💬' : name === 'Earnings' ? '💰' : '👤'}
    </Text>
    {focused && <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: COLORS.accent, marginTop: 2 }} />}
  </View>
);

function CreatorTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: { backgroundColor: COLORS.primary, borderTopColor: '#222', height: 60, paddingBottom: 8 },
        tabBarActiveTintColor: COLORS.accent,
        tabBarInactiveTintColor: '#888',
        tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
        tabBarIcon: ({ focused }) => <TabIcon name={route.name} focused={focused} />,
      })}
    >
      <Tab.Screen name="Home" component={CreatorDashboard} options={{ tabBarLabel: 'Home' }} />
      <Tab.Screen name="Browse" component={BrowseBrands} options={{ tabBarLabel: 'Browse' }} />
      <Tab.Screen name="Messages" component={MessagesListScreen} options={{ tabBarLabel: 'Messages' }} />
      <Tab.Screen name="Earnings" component={EarningsDashboard} options={{ tabBarLabel: 'Earnings' }} />
      <Tab.Screen name="Profile" component={CreatorProfile} options={{ tabBarLabel: 'Profile' }} />
    </Tab.Navigator>
  );
}

export default function CreatorNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="CreatorTabs" component={CreatorTabs} />
      <Stack.Screen name="Chat" component={ChatScreen} />
      <Stack.Screen name="DealDetail" component={DealDetailScreen} />
      <Stack.Screen name="Dispute" component={DisputeScreen} />
      <Stack.Screen name="Rating" component={RatingScreen} />
      <Stack.Screen name="Subscription" component={SubscriptionScreen} />
    </Stack.Navigator>
  );
}
