import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme } from '../../theme/ThemeProvider';
import { DashboardScreen } from '../../features/dashboard/screens/DashboardScreen';
import { TransactionsScreen } from '../../features/transactions/screens/TransactionsScreen';
import { LoansScreen } from '../../features/loans/screens/LoansScreen';
import type { HomeStackParamList } from './types';

const Stack = createNativeStackNavigator<HomeStackParamList>();

export function HomeStack() {
  const { theme } = useTheme();
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.background },
        headerTintColor: theme.colors.text,
        headerShadowVisible: false,
        contentStyle: { backgroundColor: theme.colors.background },
      }}
    >
      <Stack.Screen name="Dashboard" component={DashboardScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Transactions" component={TransactionsScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Loans" component={LoansScreen} options={{ headerShown: false }} />
    </Stack.Navigator>
  );
}
