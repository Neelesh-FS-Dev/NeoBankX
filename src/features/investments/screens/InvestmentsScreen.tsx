import React from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../../theme/ThemeProvider';
import { formatINR } from '../../../utils/currency';
import { humanizeEnum } from '../../../utils/format';
import { usePortfolio } from '../hooks';

const ALLOC_COLORS = ['#5B6CFF', '#00C2A8', '#FFB020', '#FF5C7C', '#8B5CF6'];

export function InvestmentsScreen() {
  const { theme } = useTheme();
  const { data, isLoading, isError } = usePortfolio();

  const gain = (data?.summary.returnsAbs ?? 0) >= 0;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Investments</Text>

        {isLoading && <ActivityIndicator color={theme.colors.primary} style={{ marginTop: 20 }} />}
        {isError && <Text style={{ color: theme.colors.danger }}>Couldn’t load your portfolio.</Text>}

        {data && (
          <>
            <View style={[styles.hero, { backgroundColor: theme.colors.primary }]}>
              <Text style={styles.heroLabel}>Current value</Text>
              <Text style={styles.heroValue}>{formatINR(data.summary.current)}</Text>
              <Text style={styles.heroSub}>
                Invested {formatINR(data.summary.invested)} ·{' '}
                <Text style={{ color: gain ? '#9CFFD4' : '#FFB4C2', fontWeight: '700' }}>
                  {gain ? '▲' : '▼'} {formatINR(Math.abs(data.summary.returnsAbs))} ({data.summary.returnsPct}%)
                </Text>
              </Text>
            </View>

            {/* Allocation */}
            <Text style={[styles.section, { color: theme.colors.text }]}>Asset allocation</Text>
            <View style={styles.allocBar}>
              {data.allocation.map((a, i) => (
                <View key={a.type} style={{ flex: a.percentage || 0.01, backgroundColor: ALLOC_COLORS[i % ALLOC_COLORS.length] }} />
              ))}
            </View>
            {data.allocation.map((a, i) => (
              <View key={a.type} style={styles.allocRow}>
                <View style={[styles.dot, { backgroundColor: ALLOC_COLORS[i % ALLOC_COLORS.length] }]} />
                <Text style={[styles.allocLabel, { color: theme.colors.text }]}>{humanizeEnum(a.type)}</Text>
                <Text style={[styles.allocPct, { color: theme.colors.textMuted }]}>{a.percentage}%</Text>
                <Text style={[styles.allocVal, { color: theme.colors.text }]}>{formatINR(a.value)}</Text>
              </View>
            ))}

            {/* Holdings */}
            <Text style={[styles.section, { color: theme.colors.text }]}>Holdings</Text>
            {data.investments.map((inv) => {
              const up = Number(inv.returnsAbs) >= 0;
              return (
                <View key={inv.id} style={[styles.holding, { borderBottomColor: theme.colors.border }]}>
                  <View style={{ flex: 1 }}>
                    <Text numberOfLines={1} style={[styles.hName, { color: theme.colors.text }]}>{inv.name}</Text>
                    <Text style={[styles.hType, { color: theme.colors.textMuted }]}>{humanizeEnum(inv.type)}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={[styles.hVal, { color: theme.colors.text }]}>{formatINR(inv.currentValue)}</Text>
                    <Text style={{ color: up ? theme.colors.success : theme.colors.danger, fontSize: 12, fontWeight: '600' }}>
                      {up ? '+' : ''}{inv.returnsPct}%
                    </Text>
                  </View>
                </View>
              );
            })}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: '800', marginBottom: 16 },
  hero: { borderRadius: 22, padding: 22, marginBottom: 20 },
  heroLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 14 },
  heroValue: { color: '#fff', fontSize: 32, fontWeight: '800', marginTop: 4 },
  heroSub: { color: 'rgba(255,255,255,0.85)', fontSize: 13, marginTop: 8 },
  section: { fontSize: 17, fontWeight: '700', marginTop: 18, marginBottom: 10 },
  allocBar: { flexDirection: 'row', height: 12, borderRadius: 6, overflow: 'hidden', marginBottom: 12 },
  allocRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6 },
  dot: { width: 10, height: 10, borderRadius: 5, marginRight: 8 },
  allocLabel: { flex: 1, fontSize: 14 },
  allocPct: { fontSize: 13, width: 50, textAlign: 'right' },
  allocVal: { fontSize: 13, width: 90, textAlign: 'right', fontWeight: '600' },
  holding: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  hName: { fontSize: 15, fontWeight: '600' },
  hType: { fontSize: 12, marginTop: 2 },
  hVal: { fontSize: 15, fontWeight: '700' },
});
