import type { TransactionCategory } from '../types/api';

/**
 * Per-category presentation metadata: an emoji glyph (swap for an icon set later)
 * and a colour used by the spend donut, chips, and transaction avatars.
 */
export const CATEGORY_META: Record<TransactionCategory, { label: string; glyph: string; color: string }> = {
  INCOME: { label: 'Income', glyph: '💰', color: '#1FB871' },
  FOOD: { label: 'Food & Dining', glyph: '🍔', color: '#FF5C7C' },
  SHOPPING: { label: 'Shopping', glyph: '🛍️', color: '#8B5CF6' },
  TRAVEL: { label: 'Travel', glyph: '✈️', color: '#3B82F6' },
  UTILITIES: { label: 'Utilities', glyph: '💡', color: '#F5A524' },
  ENTERTAINMENT: { label: 'Entertainment', glyph: '🎬', color: '#FF8A3D' },
  INVESTMENTS: { label: 'Investments', glyph: '📈', color: '#00C2A8' },
  HEALTHCARE: { label: 'Healthcare', glyph: '🩺', color: '#EF4444' },
  EDUCATION: { label: 'Education', glyph: '🎓', color: '#5B6CFF' },
  RENT: { label: 'Rent', glyph: '🏠', color: '#6B7280' },
  EMI: { label: 'EMI', glyph: '🏦', color: '#4451E6' },
  TRANSFER: { label: 'Transfer', glyph: '🔁', color: '#9AA2B1' },
  CASH: { label: 'Cash', glyph: '💵', color: '#2BD9A0' },
  OTHERS: { label: 'Others', glyph: '•', color: '#9AA2B1' },
};

export const CREDIT_TYPES = ['CREDIT', 'REFUND'] as const;
