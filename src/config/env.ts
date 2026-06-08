import { Platform } from 'react-native';

/**
 * Local API base URL. Android emulators reach the host machine via 10.0.2.2;
 * iOS simulators can use localhost. Override with your LAN IP for a real device.
 */
const HOST = Platform.select({
  android: 'http://10.0.2.2:4000',
  ios: 'http://localhost:4000',
  default: 'http://localhost:4000',
});

export const ENV = {
  API_BASE_URL: `${HOST}/api/v1`,
  API_TIMEOUT_MS: 15000,
  APP_NAME: 'NeoBank X',
} as const;
