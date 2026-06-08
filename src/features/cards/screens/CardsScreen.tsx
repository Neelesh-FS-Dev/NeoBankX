import React from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../../theme/ThemeProvider';
import { formatINRCompact } from '../../../utils/currency';
import { maskCard } from '../../../utils/format';
import type { Card } from '../../../types/domain';
import { useCards, useSetControls, useToggleFreeze } from '../hooks';

const CARD_BG: Record<Card['type'], string> = {
  DEBIT: '#4451E6',
  CREDIT: '#1B1F66',
  VIRTUAL: '#00897B',
};

function CardItem({ card }: { card: Card }) {
  const { theme } = useTheme();
  const freeze = useToggleFreeze();
  const controls = useSetControls();

  return (
    <View style={[styles.cardWrap, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
      {/* Card art */}
      <View style={[styles.cardArt, { backgroundColor: CARD_BG[card.type], opacity: card.isFrozen ? 0.6 : 1 }]}>
        <View style={styles.cardTop}>
          <Text style={styles.cardBrand}>NeoBank X</Text>
          <Text style={styles.cardType}>{card.type}</Text>
        </View>
        <Text style={styles.cardNumber}>{maskCard(card.last4)}</Text>
        <View style={styles.cardBottom}>
          <View>
            <Text style={styles.cardMetaLabel}>CARD HOLDER</Text>
            <Text style={styles.cardMetaValue}>{card.cardHolder}</Text>
          </View>
          <View>
            <Text style={styles.cardMetaLabel}>EXPIRES</Text>
            <Text style={styles.cardMetaValue}>
              {String(card.expiryMonth).padStart(2, '0')}/{String(card.expiryYear).slice(-2)}
            </Text>
          </View>
          <Text style={styles.cardNetwork}>{card.network}</Text>
        </View>
        {card.isFrozen && <Text style={styles.frozenTag}>❄ FROZEN</Text>}
      </View>

      {card.type === 'CREDIT' && card.creditLimit && (
        <Text style={[styles.credit, { color: theme.colors.textMuted }]}>
          Available credit {formatINRCompact(card.availableCredit ?? '0')} of {formatINRCompact(card.creditLimit)}
        </Text>
      )}

      {/* Controls */}
      <Control label="Freeze card" value={card.isFrozen} disabled={freeze.isPending}
        onChange={() => freeze.mutate({ id: card.id, frozen: card.isFrozen })} />
      <Control label="Online payments" value={card.onlineEnabled} disabled={controls.isPending}
        onChange={(v) => controls.mutate({ id: card.id, controls: { onlineEnabled: v } })} />
      <Control label="International usage" value={card.internationalEnabled} disabled={controls.isPending}
        onChange={(v) => controls.mutate({ id: card.id, controls: { internationalEnabled: v } })} />
      <Control label="ATM withdrawals" value={card.atmEnabled} disabled={controls.isPending}
        onChange={(v) => controls.mutate({ id: card.id, controls: { atmEnabled: v } })} />
    </View>
  );
}

function Control({ label, value, onChange, disabled }: { label: string; value: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  const { theme } = useTheme();
  return (
    <View style={[styles.control, { borderTopColor: theme.colors.border }]}>
      <Text style={[styles.controlLabel, { color: theme.colors.text }]}>{label}</Text>
      <Switch value={value} onValueChange={onChange} disabled={disabled} trackColor={{ true: theme.colors.primary }} />
    </View>
  );
}

export function CardsScreen() {
  const { theme } = useTheme();
  const { data, isLoading, isError, refetch } = useCards();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Your cards</Text>
        {isLoading && <ActivityIndicator color={theme.colors.primary} style={{ marginTop: 20 }} />}
        {isError && <Text style={{ color: theme.colors.danger }}>Couldn’t load cards. Pull to retry.</Text>}
        {data?.length === 0 && <Text style={{ color: theme.colors.textMuted }}>No cards yet.</Text>}
        {data?.map((c) => <CardItem key={c.id} card={c} />)}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: '800', marginBottom: 16 },
  cardWrap: { borderRadius: 20, borderWidth: 1, padding: 12, marginBottom: 20 },
  cardArt: { borderRadius: 16, padding: 18, height: 190, justifyContent: 'space-between' },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between' },
  cardBrand: { color: '#fff', fontWeight: '800', fontSize: 16 },
  cardType: { color: 'rgba(255,255,255,0.8)', fontSize: 12, fontWeight: '700' },
  cardNumber: { color: '#fff', fontSize: 20, letterSpacing: 2, fontWeight: '600' },
  cardBottom: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  cardMetaLabel: { color: 'rgba(255,255,255,0.6)', fontSize: 9, letterSpacing: 1 },
  cardMetaValue: { color: '#fff', fontSize: 13, fontWeight: '600', marginTop: 2 },
  cardNetwork: { color: '#fff', fontSize: 16, fontWeight: '800', fontStyle: 'italic' },
  frozenTag: { position: 'absolute', top: 80, alignSelf: 'center', color: '#fff', fontWeight: '800', fontSize: 16 },
  credit: { fontSize: 13, marginTop: 12, marginHorizontal: 4 },
  control: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12, marginHorizontal: 4, borderTopWidth: StyleSheet.hairlineWidth, marginTop: 4 },
  controlLabel: { fontSize: 15 },
});
