# PROJECT KNOWLEDGE BASE

**Generated:** 2026-12-25
**Commit:** 5a75f87 (plus uncommitted revamp: instrument theme, Ride, shared garage, galleries)
**Branch:** main

## OVERVIEW
Motor Care: Android-first Expo SDK 54 / expo-router app for local motorcycle maintenance, GPS rides and an optional shared garage backed by the separate `../bike-maintenance-api` (NestJS + Prisma). UI is React Native Paper themed as an "instrument cluster"; all core data lives on the device (Zustand + MMKV).

## STRUCTURE
```
bike-maintenance/
├── app/                 # expo-router routes; (tabs) = 4 swipeable tabs + center Ride button
│   ├── ride/            # stack screens (not a tab) so the map never fights the swipe pager
│   └── shared/[id].tsx  # shared motorcycle detail (account data, never in local store)
├── src/
│   ├── auth/            # account session, ky transport, zod contracts (see src/auth/AGENTS.md)
│   ├── components/      # shared UI primitives (see src/components/AGENTS.md)
│   ├── domain/          # pure functions: maintenance calc, ride distance filter, tab swipe
│   ├── services/        # ONLY place that touches native APIs (notifications, calendar, GPS, files)
│   ├── store/app.store.ts  # single persisted Zustand store
│   ├── storage/         # MMKV adapter (+ .web localStorage) and schema migrations
│   ├── theme/           # tokens, Paper theme, accent contrast math
│   └── data/            # static maintenance templates and motorcycle colors
├── assets/branding/     # icon/splash PNGs + mark.svg source (wheel + route)
├── ios/ android/        # prebuilt native projects; splash/icon also live in ios/ xcassets
├── DESIGN.md            # design direction and tokens (source of truth for UI decisions)
└── app.config.js        # injects GOOGLE_MAPS_ANDROID_API_KEY into app.json
```

## WHERE TO LOOK
| Task | Location | Notes |
|------|----------|-------|
| Colors, fonts, radii | `src/theme/theme.ts` | `panelColors(theme)` for the always-dark focal panel |
| Maintenance status | `src/domain/maintenance-calculator.ts` → `src/components/maintenance-card-model.ts` | Status is derived, never persisted |
| Persisted data shape | `src/store/app.store.ts` + `src/storage/migrations.ts` | Bump `CURRENT_SCHEMA_VERSION` and add a migration step |
| GPS ride | `src/services/ride-tracking.ts`, `src/domain/ride.ts`, `app/ride/` | Background task registered by side-effect import in `app/_layout.tsx` |
| Shared garage | `src/auth/useSharedMotorcycles.ts`, `app/shared/[id].tsx` | Remote data stays in component state |
| Reminders | `src/services/reminder-coordinator.ts` | Notification + calendar with rollback |
| Tabs / center button | `app/(tabs)/_layout.tsx`, `src/components/SwipeTabPager.tsx` | |
| Branding assets | `assets/branding/`, `ios/MotorCare/Images.xcassets/` | `tests/branding.test.ts` checks PNG format |

## CODE MAP
| Symbol | Type | Location | Files using | Role |
|--------|------|----------|------|------|
| `useAppStore` | Zustand hook | src/store/app.store.ts | 23 | Whole local state + actions |
| `SPACING` / `RADII` / `CARD_SHADOW` | tokens | src/theme/theme.ts | 26/25/27 | Layout tokens; never hardcode |
| `Screen` | component | src/components/Screen.tsx | 16 | Only page scroll owner |
| `accountApi` / `authSession` | singletons | src/auth/runtime.ts | 11/11 | All API calls |
| `buildMaintenanceCardModel` | fn | src/components/maintenance-card-model.ts | 4 | Rule → status/progress view model |
| `migratePersistedState` | fn | src/storage/migrations.ts | 3 | Versioned persist migration |
| `startRideTracking` | fn | src/services/ride-tracking.ts | 2 | Background or foreground GPS |

## CONVENTIONS
- Path alias `@/` = repo root. Platform splits via `*.web.ts(x)` (storage adapter, RouteMap, refresh token storage).
- UI copy is Indonesian; strings live inline in components.
- UI never calls MMKV, notifications, calendar, location or file system directly; go through `src/services` or the store.
- Select from the store with narrow selectors; derived arrays use `useShallow`.
- Persisted shape changes require a new step in `migrations.ts`, a `tests/migrations.test.ts` case, and the store `partialize` list.
- Local vs shared motorcycles are separate worlds: shared ones (`RemoteMotorcycle`) are never written into `useAppStore`.
- Progress uses `SegmentedBar` (identity motif), large numbers use the Barlow Semi Condensed gauge font via Paper variants `displaySmall`/`headlineSmall`/`titleLarge`.

## ANTI-PATTERNS (THIS PROJECT)
- No em dash in UI copy; no fabricated stats.
- Do not persist derived maintenance status.
- Do not hardcode colors in screens; use `theme.colors.*` or `panelColors`. Amber accent is for actions only; status uses `maintenanceStatusColors`.
- Do not put Ride inside the tab pager.
- Do not add a backend dependency for core local features; account features must fail soft (local garage keeps working).

## UNIQUE STYLES
- Instrument-cluster direction: dark default, amber `#FFA62B` accent, indicator-lamp status colors, flat hairline cards (see DESIGN.md).
- Tests use vitest with Given/When/Then comments in some files.

## COMMANDS
```bash
bun install
npx expo start --web --port 5050   # web preview (Metro must restart after adding native packages)
npx expo run:android               # dev build; MMKV, calendar, location, maps need it
npx tsc --noEmit
npx vitest run
```

## NOTES
- Web preview cannot exercise GPS, notifications, calendar, photos or maps (RouteSketch fallback).
- Android maps need `GOOGLE_MAPS_ANDROID_API_KEY`; without it `RouteMap` falls back to `RouteSketch`.
- `EXPO_PUBLIC_API_BASE_URL` must be HTTPS except localhost/10.0.2.2; it includes the `/api/v1` prefix.
- After changing app.json plugins (location, splash, icon) run `npx expo prebuild` before native builds.
