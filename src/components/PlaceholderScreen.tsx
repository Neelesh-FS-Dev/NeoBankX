import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeProvider';

/** Generic "coming soon" screen for tabs not yet built (see docs roadmap Phase 2). */
export function PlaceholderScreen({
  title,
  glyph,
}: {
  title: string;
  glyph: string;
}) {
  const { theme } = useTheme();
  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <View style={styles.center}>
        <Text style={styles.glyph}>{glyph}</Text>
        <Text style={[styles.title, { color: theme.colors.text }]}>
          {title}
        </Text>
        <Text style={[styles.body, { color: theme.colors.textMuted }]}>
          This screen is specified in docs/06-mobile-screens.md and built in
          Phase 2.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 10,
  },
  glyph: { fontSize: 48 },
  title: { fontSize: 22, fontWeight: '800' },
  body: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
});
