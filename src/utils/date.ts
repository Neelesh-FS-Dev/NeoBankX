/** Lightweight, dependency-free date helpers for the ledger/statement UI. */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function toDate(value: string | number | Date): Date {
  return value instanceof Date ? value : new Date(value);
}

/** "8 Jun 2026" */
export function formatDate(value: string | number | Date): string {
  const d = toDate(value);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

/** "8 Jun, 2:30 PM" */
export function formatDateTime(value: string | number | Date): string {
  const d = toDate(value);
  let h = d.getHours();
  const m = d.getMinutes().toString().padStart(2, '0');
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${d.getDate()} ${MONTHS[d.getMonth()]}, ${h}:${m} ${ampm}`;
}

/** Relative time: "just now", "5m ago", "3h ago", "2d ago", else date. */
export function timeAgo(value: string | number | Date): string {
  const diff = Date.now() - toDate(value).getTime();
  const s = Math.floor(diff / 1000);
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  return formatDate(value);
}

/** Section label for grouped statements: "Today" / "Yesterday" / "8 Jun 2026". */
export function dayBucket(value: string | number | Date): string {
  const d = toDate(value);
  const now = new Date();
  const startOf = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const days = Math.round((startOf(now) - startOf(d)) / 86_400_000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  return formatDate(value);
}

/** Current month key "YYYY-MM" (used by budgets). */
export function monthKey(value: string | number | Date = new Date()): string {
  const d = toDate(value);
  return `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}`;
}
