import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, Text } from 'react-native';
import { COLORS } from '../constants/colors';

import BrandDashboard from '../screens/brand/BrandDashboard';
import BrowseCreators from '../screens/brand/BrowseCreators';
import AnalyticsDashboard from '../screens/brand/AnalyticsDashboard';
import BrandProfile from '../screens/brand/BrandProfile';
import BrandMessagesListScreen from '../screens/brand/BrandMessagesListScreen';
import ChatScreen from '../screens/shared/ChatScreen';
import DealDetailScreen from '../screens/shared/DealDetailScreen';
import DisputeScreen from '../screens/shared/DisputeScreen';
import RatingScreen from '../screens/shared/RatingScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const TabIcon = ({ name, focused }) => (
  <View style={{ alignItems: 'center' }}>
    <Text style={{ fontSize: 20 }}>
      {name === 'Home' ? '🏠' : name === 'Browse' ? '🔍' : name === 'Messages' ? '💬' : name === 'Analytics' ? '📊' : '🏢'}
    </Text>
    {focused && <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: COLORS.accent, marginTop: 2 }} />}
  </View>
);

function BrandTabs() {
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
      <Tab.Screen name="Home" component={BrandDashboard} options={{ tabBarLabel: 'Home' }} />
      <Tab.Screen name="Browse" component={BrowseCreators} options={{ tabBarLabel: 'Creators' }} />
      <Tab.Screen name="Messages" component={BrandMessagesListScreen} options={{ tabBarLabel: 'Messages' }} />
      <Tab.Screen name="Analytics" component={AnalyticsDashboard} options={{ tabBarLabel: 'Analytics' }} />
      <Tab.Screen name="Profile" component={BrandProfile} options={{ tabBarLabel: 'Profile' }} />
    </Tab.Navigator>
  );
}

export default function BrandNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="BrandTabs" component={BrandTabs} />
      <Stack.Screen name="Chat" component={ChatScreen} />
      <Stack.Screen name="DealDetail" component={DealDetailScreen} />
      <Stack.Screen name="Dispute" component={DisputeScreen} />
      <Stack.Screen name="Rating" component={RatingScreen} />
    </Stack.Navigator>
  );
}
