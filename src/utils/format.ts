/** Masking + label helpers shared across screens. */

/** Mask an account number to "•••• 4521". */
export function maskAccount(accountNumber: string): string {
  const last4 = accountNumber.slice(-4);
  return `•••• ${last4}`;
}

/** Mask a card number, keeping the last 4. */
export function maskCard(last4: string): string {
  return `•••• •••• •••• ${last4}`;
}

/** Mask a UPI id: "rahul.sharma@oksbi" -> "rah•••@oksbi". */
export function maskUpi(upiId: string): string {
  const [name, handle] = upiId.split('@');
  if (!handle) return upiId;
  const head = name.slice(0, 3);
  return `${head}•••@${handle}`;
}

/** Initials from a full name: "Rahul Sharma" -> "RS". */
export function initials(fullName: string): string {
  return fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

/** Title-case an ENUM_VALUE -> "Enum Value". */
export function humanizeEnum(value: string): string {
  return value
    .toLowerCase()
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}
