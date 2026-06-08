import React from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { HomeStackParamList } from '../../../app/navigation/types';
import { TransactionRow } from '../../../components/TransactionRow';
import { useAuthStore } from '../../../store/authStore';
import { useTheme } from '../../../theme/ThemeProvider';
import { formatINR, formatINRCompact } from '../../../utils/currency';
import { maskAccount, humanizeEnum } from '../../../utils/format';
import { useLogout } from '../../auth/hooks';
import { useAccounts, useRecentTransactions } from '../hooks';

const QUICK_ACTIONS = [
  { glyph: '💸', label: 'Pay' },
  { glyph: '🔁', label: 'Transfer' },
  { glyph: '📷', label: 'Scan' },
  { glyph: '🧾', label: 'Request' },
];

export function DashboardScreen() {
  const { theme } = useTheme();
  const nav = useNavigation<NativeStackNavigationProp<HomeStackParamList>>();
  const user = useAuthStore((s) => s.user);
  const logout = useLogout();
  const accounts = useAccounts();
  const recent = useRecentTransactions();

  const refreshing = accounts.isRefetching || recent.isRefetching;
  const onRefresh = () => {
    accounts.refetch();
    recent.refetch();
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.colors.primary} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.hi, { color: theme.colors.textMuted }]}>Welcome back</Text>
            <Text style={[styles.name, { color: theme.colors.text }]}>{user?.firstName ?? 'there'} 👋</Text>
          </View>
          <Pressable onPress={() => logout.mutate()} hitSlop={8}>
            <Text style={{ color: theme.colors.primary, fontWeight: '700' }}>Log out</Text>
          </Pressable>
        </View>

        {/* Net worth card */}
        <View style={[styles.netCard, { backgroundColor: theme.colors.primary }]}>
          <Text style={styles.netLabel}>Total balance</Text>
          {accounts.isLoading ? (
            <ActivityIndicator color="#fff" style={{ marginTop: 12 }} />
          ) : accounts.isError ? (
            <Text style={styles.netError}>Couldn’t load balance. Pull to retry.</Text>
          ) : (
            <>
              <Text style={styles.netValue}>{formatINR(accounts.data?.summary.netWorth ?? 0)}</Text>
              <Text style={styles.netSub}>
                Across {accounts.data?.summary.totalAccounts ?? 0} account
                {(accounts.data?.summary.totalAccounts ?? 0) === 1 ? '' : 's'}
              </Text>
            </>
          )}
        </View>

        {/* Quick actions */}
        <View style={styles.actions}>
          {QUICK_ACTIONS.map((a) => (
            <View key={a.label} style={styles.action}>
              <View style={[styles.actionIcon, { backgroundColor: theme.colors.surfaceAlt }]}>
                <Text style={{ fontSize: 22 }}>{a.glyph}</Text>
              </View>
              <Text style={[styles.actionLabel, { color: theme.colors.textMuted }]}>{a.label}</Text>
            </View>
          ))}
        </View>

        {/* Shortcuts */}
        <View style={styles.shortcuts}>
          <Pressable
            onPress={() => nav.navigate('Transactions')}
            style={[styles.shortcut, { backgroundColor: theme.colors.surfaceAlt }]}
          >
            <Text style={[styles.shortcutText, { color: theme.colors.text }]}>📄  All transactions</Text>
          </Pressable>
          <Pressable
            onPress={() => nav.navigate('Loans')}
            style={[styles.shortcut, { backgroundColor: theme.colors.surfaceAlt }]}
          >
            <Text style={[styles.shortcutText, { color: theme.colors.text }]}>🏦  My loans</Text>
          </Pressable>
        </View>

        {/* Accounts */}
        <Text style={[styles.section, { color: theme.colors.text }]}>Your accounts</Text>
        {accounts.data?.accounts.map((acc) => (
          <View key={acc.id} style={[styles.accRow, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
            <View>
              <Text style={[styles.accType, { color: theme.colors.text }]}>{humanizeEnum(acc.type)}</Text>
              <Text style={[styles.accNo, { color: theme.colors.textMuted }]}>{maskAccount(acc.accountNumber)}</Text>
            </View>
            <Text style={[styles.accBal, { color: theme.colors.text }]}>{formatINRCompact(acc.balance)}</Text>
          </View>
        ))}

        {/* Recent transactions */}
        <View style={styles.sectionRow}>
          <Text style={[styles.section, { color: theme.colors.text }]}>Recent activity</Text>
          <Pressable onPress={() => nav.navigate('Transactions')} hitSlop={8}>
            <Text style={{ color: theme.colors.primary, fontWeight: '700' }}>See all</Text>
          </Pressable>
        </View>
        {recent.isLoading ? (
          <ActivityIndicator color={theme.colors.primary} style={{ marginTop: 16 }} />
        ) : recent.data?.items.length ? (
          recent.data.items.map((t) => <TransactionRow key={t.id} txn={t} />)
        ) : (
          <Text style={[styles.empty, { color: theme.colors.textMuted }]}>No transactions yet.</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  hi: { fontSize: 14 },
  name: { fontSize: 22, fontWeight: '800' },
  netCard: { borderRadius: 24, padding: 22, marginBottom: 22 },
  netLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 14 },
  netValue: { color: '#fff', fontSize: 34, fontWeight: '800', marginTop: 6 },
  netSub: { color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 6 },
  netError: { color: '#fff', marginTop: 10 },
  actions: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 26 },
  action: { alignItems: 'center', gap: 8 },
  actionIcon: { width: 58, height: 58, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  actionLabel: { fontSize: 12 },
  section: { fontSize: 17, fontWeight: '700', marginBottom: 10, marginTop: 6 },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 },
  shortcuts: { flexDirection: 'row', gap: 12, marginBottom: 22 },
  shortcut: { flex: 1, borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  shortcutText: { fontSize: 14, fontWeight: '600' },
  accRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderRadius: 16, borderWidth: 1, marginBottom: 10 },
  accType: { fontSize: 15, fontWeight: '600' },
  accNo: { fontSize: 13, marginTop: 2 },
  accBal: { fontSize: 17, fontWeight: '800' },
  empty: { fontSize: 14, marginTop: 12 },
});
