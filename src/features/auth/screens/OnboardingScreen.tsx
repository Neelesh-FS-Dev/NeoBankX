import React from 'react';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../../components/primitives/Button';
import { kv } from '../../../store/storage';
import { useTheme } from '../../../theme/ThemeProvider';
import type { AuthStackParamList } from '../../../app/navigation/types';

const SLIDES = [
  {
    glyph: '💸',
    title: 'All your money, one app',
    body: 'Accounts, cards, UPI, investments and loans in a single premium experience.',
  },
  {
    glyph: '📊',
    title: 'Insights that matter',
    body: 'Smart budgets and an AI advisor that explains where your money really goes.',
  },
  {
    glyph: '🔒',
    title: 'Bank-grade security',
    body: 'Biometric login, device management and real-time fraud protection.',
  },
];

export function OnboardingScreen() {
  const { theme } = useTheme();
  const nav = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();

  const finish = () => {
    kv.set('onboarded', 'true');
    nav.navigate('Login');
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <View style={styles.slides}>
        {SLIDES.map(s => (
          <View key={s.title} style={styles.slide}>
            <Text style={styles.glyph}>{s.glyph}</Text>
            <Text style={[styles.title, { color: theme.colors.text }]}>
              {s.title}
            </Text>
            <Text style={[styles.body, { color: theme.colors.textMuted }]}>
              {s.body}
            </Text>
          </View>
        ))}
      </View>
      <View style={styles.actions}>
        <Button label="Get Started" onPress={finish} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24 },
  slides: { flex: 1, justifyContent: 'center', gap: 28 },
  slide: { gap: 8 },
  glyph: { fontSize: 40 },
  title: { fontSize: 22, fontWeight: '700' },
  body: { fontSize: 15, lineHeight: 22 },
  actions: { paddingBottom: 12 },
});
