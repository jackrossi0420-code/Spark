import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../constants/colors';

import WelcomeScreen from '../screens/auth/WelcomeScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import SignUpScreen from '../screens/auth/SignUpScreen';
import TermsScreen from '../screens/auth/TermsScreen';
import PrivacyScreen from '../screens/auth/PrivacyScreen';
import CreatorOnboarding from '../screens/onboarding/CreatorOnboarding';
import BrandOnboarding from '../screens/onboarding/BrandOnboarding';
import CreatorNavigator from './CreatorNavigator';
import BrandNavigator from './BrandNavigator';
import AdminNavigator from './AdminNavigator';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background }}>
        <ActivityIndicator size="large" color={COLORS.accent} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!user ? (
          <>
            <Stack.Screen name="Welcome" component={WelcomeScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="SignUp" component={SignUpScreen} />
            <Stack.Screen name="Terms" component={TermsScreen} />
            <Stack.Screen name="Privacy" component={PrivacyScreen} />
          </>
        ) : user.userType === 'admin' ? (
          <Stack.Screen name="AdminApp" component={AdminNavigator} />
        ) : !user.onboardingCompleted ? (
          user.userType === 'creator' ? (
            <Stack.Screen name="CreatorOnboarding" component={CreatorOnboarding} />
          ) : (
            <Stack.Screen name="BrandOnboarding" component={BrandOnboarding} />
          )
        ) : user.userType === 'creator' ? (
          <Stack.Screen name="CreatorApp" component={CreatorNavigator} />
        ) : (
          <Stack.Screen name="BrandApp" component={BrandNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
