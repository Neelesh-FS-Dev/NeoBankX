/**
 * Key-value storage backed by MMKV (fast, synchronous, native).
 * Falls back to an in-memory map if the native module isn't linked yet
 * (e.g. during early dev before a rebuild, or in unit tests) so imports
 * never crash at module-eval time.
 */
import { MMKV } from 'react-native-mmkv';

let mmkv: MMKV | null = null;
try {
  mmkv = new MMKV({ id: 'neobankx' });
} catch {
  mmkv = null;
}

const mem = new Map<string, string>();

export const kv = {
  getString(key: string): string | null {
    return mmkv ? mmkv.getString(key) ?? null : mem.get(key) ?? null;
  },
  set(key: string, value: string): void {
    if (mmkv) mmkv.set(key, value);
    else mem.set(key, value);
  },
  delete(key: string): void {
    if (mmkv) mmkv.delete(key);
    else mem.delete(key);
  },
};

/** Adapter matching zustand's StateStorage interface. */
export const zustandStorage = {
  getItem: (name: string): string | null => kv.getString(name),
  setItem: (name: string, value: string): void => kv.set(name, value),
  removeItem: (name: string): void => kv.delete(name),
};
