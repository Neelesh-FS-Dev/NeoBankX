# Mobile app — feature architecture (`src/`)

The React Native customer app. This folder holds the app's foundation; full
screens are built out per [`docs/14-roadmap.md`](../docs/14-roadmap.md) Phase 2.

## What's here today

```
src/
├── theme/            ✅ design tokens, light/dark themes, ThemeProvider + useTheme
├── utils/            ✅ currency (INR lakh/crore), dates, masking/format helpers
├── constants/        ✅ category metadata (colour + glyph)
├── config/           ✅ env (API base URL per platform)
├── types/            ✅ API contract types (mirror backend envelopes)
└── components/       ✅ Button (design-system), TransactionRow
```

These files are dependency-free (React + React Native only) and compile against
the existing root project — no extra install needed to start using them.

## Planned structure (Phase 2)

```
src/
├── app/              App.tsx (providers), navigation/ (RootNavigator, AuthStack, AppTabs)
├── api/              client.ts (fetch + auth interceptor), queryClient.ts, endpoints/
├── store/            Zustand: authStore, themeStore, uiStore  (persisted to MMKV)
├── hooks/            useBiometrics, useOnline, useDebounce
├── components/       primitives/ feedback/ charts/ layout/  (full design system)
└── features/         auth/ dashboard/ accounts/ transactions/ cards/ investments/
                      loans/ rewards/ budgeting/ advisor/ notifications/ support/
                      profile/ kyc/  — each with screens/, hooks/, api.ts, types.ts
```

## Dependencies to add for Phase 2

Native modules need a rebuild (`pod install` on iOS); JS-only libs just install.

```bash
# navigation + gestures
npm i @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs \
      react-native-screens react-native-gesture-handler
# server + client state, storage
npm i @tanstack/react-query zustand react-native-mmkv
# forms + validation
npm i react-hook-form zod @hookform/resolvers
# lists, animation, camera, charts
npm i @shopify/flash-list react-native-reanimated react-native-vision-camera \
      react-native-svg
```

> Pin versions compatible with this RN release; some (MMKV, Reanimated,
> Vision Camera, Gesture Handler) require the New Architecture and a native
> rebuild.

## Conventions

- **Theme:** never import raw `palette` in screens — use `useTheme()`.
- **Money:** always render via `formatINR` / `formatINRCompact` (Decimals arrive
  as strings from the API).
- **Server state** lives in React Query; **client/UI state** in Zustand.
- **Feature-first:** a feature owns its screens, hooks, API calls, and Zod
  schemas; shared UI goes in `src/components`.
- **API base URL:** `src/config/env.ts` (Android emulator uses `10.0.2.2`).

## Wiring it into the app

`App.tsx` (root) will wrap the tree in providers:

```tsx
<SafeAreaProvider>
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <RootNavigator />
    </ThemeProvider>
  </QueryClientProvider>
</SafeAreaProvider>
```
