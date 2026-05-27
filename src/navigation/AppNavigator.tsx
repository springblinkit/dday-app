// ============================================================
// 네비게이션 - 스택 구성
// ============================================================

import React from 'react';
import { NavigationContainer, DarkTheme, DefaultTheme } from '@react-navigation/native';
import {
  NativeStackScreenProps,
  createNativeStackNavigator,
} from '@react-navigation/native-stack';
import { HomeScreen } from '@/screens/HomeScreen';
import { AddEditScreen } from '@/screens/AddEditScreen';
import { DetailScreen } from '@/screens/DetailScreen';
import { SettingsScreen } from '@/screens/SettingsScreen';
import { useApp } from '@/context/AppContext';

export type RootStackParamList = {
  Home: undefined;
  AddEdit: { id?: string };
  Detail: { id: string };
  Settings: undefined;
};

export type ScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

const Stack = createNativeStackNavigator<RootStackParamList>();

export function AppNavigator() {
  const { isDark } = useApp();
  return (
    <NavigationContainer theme={isDark ? DarkTheme : DefaultTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen
          name="AddEdit"
          component={AddEditScreen}
          options={{ presentation: 'modal' }}
        />
        <Stack.Screen name="Detail" component={DetailScreen} />
        <Stack.Screen
          name="Settings"
          component={SettingsScreen}
          options={{ presentation: 'modal' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
