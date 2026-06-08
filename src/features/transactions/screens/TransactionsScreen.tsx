import React, { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { TransactionRow } from '../../../components/TransactionRow';
import { CATEGORY_META } from '../../../constants/categories';
import { useTheme } from '../../../theme/ThemeProvider';
import type { TransactionCategory } from '../../../types/api';
import { useInfiniteTransactions } from '../hooks';

const FILTERS: Array<{ label: string; value?: TransactionCategory }> = [
  { label: 'All', value: undefined },
  { label: 'Food', value: 'FOOD' },
  { label: 'Shopping', value: 'SHOPPING' },
  { label: 'Travel', value: 'TRAVEL' },
  { label: 'Bills', value: 'UTILITIES' },
  { label: 'Income', value: 'INCOME' },
  { label: 'Transfers', value: 'TRANSFER' },
];

export function TransactionsScreen() {
  const { theme } = useTheme();
  const [category, setCategory] = useState<TransactionCategory | undefined>(undefined);
  const { data, isLoading, isError, fetchNextPage, hasNextPage, isFetchingNextPage, refetch } =
    useInfiniteTransactions(category);

  const items = data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['top']}>
      <Text style={[styles.title, { color: theme.colors.text }]}>Transactions</Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {FILTERS.map((f) => {
          const active = category === f.value;
          return (
            <Pressable
              key={f.label}
              onPress={() => setCategory(f.value)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? theme.colors.primary : theme.colors.surfaceAlt,
                  borderColor: active ? theme.colors.primary : theme.colors.border,
                },
              ]}
            >
              <Text style={{ color: active ? theme.colors.textInverse : theme.colors.text, fontSize: 13, fontWeight: '600' }}>
                {f.value ? CATEGORY_META[f.value].glyph + ' ' : ''}{f.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={{ flex: 1, paddingHorizontal: 20 }}>
        {isLoading ? (
          <ActivityIndicator color={theme.colors.primary} style={{ marginTop: 24 }} />
        ) : isError ? (
          <Text style={{ color: theme.colors.danger, marginTop: 24 }}>Couldn’t load transactions.</Text>
        ) : (
          <FlashList
            data={items}
            keyExtractor={(t) => t.id}
            renderItem={({ item }) => <TransactionRow txn={item} />}
            estimatedItemSize={72}
            onRefresh={refetch}
            refreshing={false}
            onEndReachedThreshold={0.5}
            onEndReached={() => {
              if (hasNextPage && !isFetchingNextPage) fetchNextPage();
            }}
            ListEmptyComponent={<Text style={{ color: theme.colors.textMuted, marginTop: 24 }}>No transactions found.</Text>}
            ListFooterComponent={isFetchingNextPage ? <ActivityIndicator color={theme.colors.primary} style={{ marginVertical: 16 }} /> : null}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: { fontSize: 24, fontWeight: '800', marginHorizontal: 20, marginBottom: 12 },
  chips: { paddingHorizontal: 20, paddingBottom: 12, gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, marginRight: 8 },
});
