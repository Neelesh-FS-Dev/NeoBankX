import React from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../../components/primitives/Button';
import { useTheme } from '../../../theme/ThemeProvider';
import { formatINR, formatINRCompact } from '../../../utils/currency';
import { formatDate } from '../../../utils/date';
import { humanizeEnum } from '../../../utils/format';
import type { Loan } from '../../../types/domain';
import { useLoans, usePayEmi } from '../hooks';

function LoanCard({ loan }: { loan: Loan }) {
  const { theme } = useTheme();
  const pay = usePayEmi();
  const paidPct = Math.min(100, Math.round((Number(loan.totalPaid) / (Number(loan.totalPaid) + Number(loan.outstanding) || 1)) * 100));

  return (
    <View style={[styles.card, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
      <View style={styles.cardHead}>
        <Text style={[styles.loanType, { color: theme.colors.text }]}>{humanizeEnum(loan.type)} Loan</Text>
        <Text style={[styles.loanNo, { color: theme.colors.textMuted }]}>{loan.loanNumber}</Text>
      </View>

      <Text style={[styles.outLabel, { color: theme.colors.textMuted }]}>Outstanding</Text>
      <Text style={[styles.outValue, { color: theme.colors.text }]}>{formatINR(loan.outstanding)}</Text>

      <View style={[styles.progressTrack, { backgroundColor: theme.colors.surfaceAlt }]}>
        <View style={[styles.progressFill, { width: `${paidPct}%`, backgroundColor: theme.colors.success }]} />
      </View>
      <Text style={[styles.progressText, { color: theme.colors.textMuted }]}>{paidPct}% repaid</Text>

      <View style={styles.row}>
        <View>
          <Text style={[styles.metaLabel, { color: theme.colors.textMuted }]}>EMI</Text>
          <Text style={[styles.metaValue, { color: theme.colors.text }]}>{formatINRCompact(loan.emiAmount)}/mo</Text>
        </View>
        <View>
          <Text style={[styles.metaLabel, { color: theme.colors.textMuted }]}>Rate</Text>
          <Text style={[styles.metaValue, { color: theme.colors.text }]}>{loan.interestRate}% p.a.</Text>
        </View>
        <View>
          <Text style={[styles.metaLabel, { color: theme.colors.textMuted }]}>Next due</Text>
          <Text style={[styles.metaValue, { color: theme.colors.text }]}>
            {loan.nextDueDate ? formatDate(loan.nextDueDate) : '—'}
          </Text>
        </View>
      </View>

      {loan.status === 'ACTIVE' && (
        <Button
          label={pay.isPending ? 'Paying…' : `Pay EMI (${formatINRCompact(loan.emiAmount)})`}
          onPress={() => pay.mutate(loan.id)}
          loading={pay.isPending}
          size="sm"
          style={{ marginTop: 14 }}
        />
      )}
      {pay.isError && <Text style={{ color: theme.colors.danger, marginTop: 8, fontSize: 12 }}>{(pay.error as Error).message}</Text>}
    </View>
  );
}

export function LoansScreen() {
  const { theme } = useTheme();
  const { data, isLoading, isError } = useLoans();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Loans</Text>

        {isLoading && <ActivityIndicator color={theme.colors.primary} style={{ marginTop: 20 }} />}
        {isError && <Text style={{ color: theme.colors.danger }}>Couldn’t load loans.</Text>}

        {data && (
          <>
            <View style={[styles.summary, { backgroundColor: theme.colors.primary }]}>
              <View>
                <Text style={styles.sumLabel}>Total outstanding</Text>
                <Text style={styles.sumValue}>{formatINR(data.summary.totalOutstanding)}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.sumLabel}>Monthly EMI</Text>
                <Text style={styles.sumValue}>{formatINRCompact(data.summary.monthlyEmi)}</Text>
              </View>
            </View>
            {data.loans.length === 0 && <Text style={{ color: theme.colors.textMuted }}>No loans.</Text>}
            {data.loans.map((l) => <LoanCard key={l.id} loan={l} />)}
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
  summary: { flexDirection: 'row', justifyContent: 'space-between', borderRadius: 20, padding: 20, marginBottom: 18 },
  sumLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 13 },
  sumValue: { color: '#fff', fontSize: 22, fontWeight: '800', marginTop: 4 },
  card: { borderRadius: 18, borderWidth: 1, padding: 18, marginBottom: 16 },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  loanType: { fontSize: 16, fontWeight: '700' },
  loanNo: { fontSize: 12 },
  outLabel: { fontSize: 12, marginTop: 12 },
  outValue: { fontSize: 24, fontWeight: '800', marginTop: 2 },
  progressTrack: { height: 8, borderRadius: 4, marginTop: 12, overflow: 'hidden' },
  progressFill: { height: 8, borderRadius: 4 },
  progressText: { fontSize: 12, marginTop: 6 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 },
  metaLabel: { fontSize: 11 },
  metaValue: { fontSize: 14, fontWeight: '600', marginTop: 2 },
});
