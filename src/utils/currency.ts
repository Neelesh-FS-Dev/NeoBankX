/**
 * INR formatting with Indian digit grouping (lakh/crore).
 * Hermes' Intl can be inconsistent across RN versions, so this is dependency-free.
 */

/** 1234567.5 -> "12,34,567.50" (no symbol). */
export function groupINR(value: number, fractionDigits = 2): string {
  const neg = value < 0;
  const fixed = Math.abs(value).toFixed(fractionDigits);
  const [intPart, decPart] = fixed.split('.');

  // Indian grouping: last 3 digits, then groups of 2.
  let out = intPart;
  if (intPart.length > 3) {
    const last3 = intPart.slice(-3);
    const rest = intPart.slice(0, -3);
    out = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last3;
  }
  const result = decPart ? `${out}.${decPart}` : out;
  return neg ? `-${result}` : result;
}

/** 1234567.5 -> "₹12,34,567.50" */
export function formatINR(value: number | string, fractionDigits = 2): string {
  const n = typeof value === 'string' ? Number(value) : value;
  if (Number.isNaN(n)) return '₹0.00';
  return `₹${groupINR(n, fractionDigits)}`;
}

/** Compact: 1250000 -> "₹12.5L", 23000000 -> "₹2.3Cr", 4500 -> "₹4.5K" */
export function formatINRCompact(value: number | string): string {
  const n = typeof value === 'string' ? Number(value) : value;
  if (Number.isNaN(n)) return '₹0';
  const abs = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  if (abs >= 1_00_00_000) return `${sign}₹${(abs / 1_00_00_000).toFixed(2).replace(/\.00$/, '')}Cr`;
  if (abs >= 1_00_000) return `${sign}₹${(abs / 1_00_000).toFixed(2).replace(/\.00$/, '')}L`;
  if (abs >= 1_000) return `${sign}₹${(abs / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  return `${sign}₹${abs}`;
}

/** Signed amount for ledgers: credit "+₹500.00", debit "-₹500.00". */
export function formatSigned(value: number | string, isCredit: boolean): string {
  const n = typeof value === 'string' ? Number(value) : value;
  return `${isCredit ? '+' : '-'}${formatINR(Math.abs(n))}`;
}
