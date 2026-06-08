/**
 * NeoBank X — React Native customer app entry.
 * Providers (gestures, safe-area, React Query, theme) wrap the root navigator,
 * which switches between the auth flow and the in-app tabs based on session.
 */
import React from 'react';
import { AppProviders } from './src/app/providers';
import { RootNavigator } from './src/app/navigation/RootNavigator';

function App() {
  return (
    <AppProviders>
      <RootNavigator />
    </AppProviders>
  );
}

export default App;
