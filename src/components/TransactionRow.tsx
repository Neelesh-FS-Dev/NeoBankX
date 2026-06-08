import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { CATEGORY_META, CREDIT_TYPES } from '../constants/categories';
import { formatSigned } from '../utils/currency';
import { timeAgo } from '../utils/date';
import type { Transaction } from '../types/api';

/** A single statement row: category avatar, title/time, signed amount. */
export function TransactionRow({ txn }: { txn: Transaction }) {
  const { theme } = useTheme();
  const meta = CATEGORY_META[txn.category] ?? CATEGORY_META.OTHERS;
  const isCredit = (CREDIT_TYPES as readonly string[]).includes(txn.type);
  const failed = txn.status === 'FAILED';

  return (
    <View style={[styles.row, { borderBottomColor: theme.colors.border }]}>
      <View style={[styles.avatar, { backgroundColor: meta.color + '22' }]}>
        <Text style={styles.glyph}>{meta.glyph}</Text>
      </View>

      <View style={styles.middle}>
        <Text numberOfLines={1} style={[styles.title, { color: theme.colors.text }]}>
          {txn.merchantName || txn.counterpartyName || txn.description}
        </Text>
        <Text style={[styles.sub, { color: theme.colors.textMuted }]}>
          {meta.label} · {txn.channel} · {timeAgo(txn.createdAt)}
        </Text>
      </View>

      <Text
        style={[
          styles.amount,
          {
            color: failed
              ? theme.colors.textMuted
              : isCredit
                ? theme.colors.success
                : theme.colors.text,
            textDecorationLine: failed ? 'line-through' : 'none',
          },
        ]}
      >
        {formatSigned(txn.amount, isCredit)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  avatar: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  glyph: { fontSize: 20 },
  middle: { flex: 1, marginHorizontal: 12 },
  title: { fontSize: 15, fontWeight: '600' },
  sub: { fontSize: 12, marginTop: 2 },
  amount: { fontSize: 15, fontWeight: '700' },
});
