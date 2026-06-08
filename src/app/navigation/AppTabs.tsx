import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';
import { PlaceholderScreen } from '../../components/PlaceholderScreen';
import { CardsScreen } from '../../features/cards/screens/CardsScreen';
import { InvestmentsScreen } from '../../features/investments/screens/InvestmentsScreen';
import { useTheme } from '../../theme/ThemeProvider';
import { HomeStack } from './HomeStack';
import type { AppTabsParamList } from './types';

const Tab = createBottomTabNavigator<AppTabsParamList>();

const InsightsScreen = () => <PlaceholderScreen title="Insights & AI Advisor" glyph="📊" />;
const ProfileScreen = () => <PlaceholderScreen title="Profile" glyph="👤" />;

const TAB_GLYPH: Record<keyof AppTabsParamList, string> = {
  Home: '🏠',
  Cards: '💳',
  Invest: '📈',
  Insights: '📊',
  Profile: '👤',
};

export function AppTabs() {
  const { theme } = useTheme();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarStyle: { backgroundColor: theme.colors.surface, borderTopColor: theme.colors.border },
        tabBarIcon: ({ color }) => (
          <Text style={{ fontSize: 18, color }}>{TAB_GLYPH[route.name]}</Text>
        ),
      })}
    >
      <Tab.Screen name="Home" component={HomeStack} />
      <Tab.Screen name="Cards" component={CardsScreen} />
      <Tab.Screen name="Invest" component={InvestmentsScreen} />
      <Tab.Screen name="Insights" component={InsightsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
