# PROJECT KNOWLEDGE BASE

**Generated:** 2026-12-26
**Commit:** fb75a44
**Branch:** main

## OVERVIEW
Kilora: Android-first Expo SDK 54 / expo-router app for local motorcycle and car maintenance, GPS rides (manual and auto-detected) and an optional shared garage backed by the separate `../bike-maintenance-api` (NestJS + Prisma). UI is React Native Paper with a liquid-glass instrument-cluster look; all core data lives on the device (Zustand + MMKV).

## STRUCTURE
```
bike-maintenance/
├── app/                 # expo-router routes; (tabs) = 4 swipeable tabs + center Ride button
│   ├── ride/            # stack screens (not a tab) so the map never fights the swipe pager
│   └── shared/[id].tsx  # shared motorcycle detail (account data, never in local store)
├── src/
│   ├── auth/            # account session, ky transport, zod contracts (see src/auth/AGENTS.md)
│   ├── components/      # shared UI primitives (see src/components/AGENTS.md)
│   ├── domain/          # pure logic (see src/domain/AGENTS.md)
│   ├── import/          # local -> account copy runner + upload ledger
│   ├── services/        # native APIs: GPS, auto-trip task, notifications, calendar, files, photo color
│   ├── store/app.store.ts  # single persisted Zustand store
│   ├── storage/         # MMKV adapter (+ .web localStorage) and schema migrations
│   ├── theme/           # tokens, glass/backdrop colors, Paper theme, accent contrast math
│   └── data/            # maintenance templates (motor + car) and the 25-color palette
├── assets/branding/     # icon/splash PNGs + mark.svg source (K Jalan)
├── ios/ android/        # prebuilt native projects; splash/icon also live in ios/ xcassets
├── DESIGN.md            # design direction and tokens (source of truth for UI decisions)
```

## WHERE TO LOOK
| Task | Location | Notes |
|------|----------|-------|
| Colors, fonts, radii | `src/theme/theme.ts` | `panelColors(theme)` for the always-dark focal panel |
| Maintenance status | `src/domain/maintenance-calculator.ts` → `src/components/maintenance-card-model.ts` | Status is derived, never persisted |
| Persisted data shape | `src/store/app.store.ts` + `src/storage/migrations.ts` | Bump `CURRENT_SCHEMA_VERSION` and add a migration step |
| GPS ride | `src/services/ride-tracking.ts`, `src/domain/ride.ts`, `app/ride/` | Background task registered by side-effect import in `app/_layout.tsx` |
| Auto trips | `src/services/auto-trip.ts`, `src/domain/auto-trip.ts`, `app/ride/pending.tsx` | Opt-in in Settings; trips queue as `pendingTrips` until a vehicle is confirmed |
| Vehicle types / car | `src/domain/vehicle.ts`, `src/data/maintenance/templates.ts` | `type: 'car'` gets the car template and icon |
| Photo color | `src/services/photo-color.ts` -> `src/domain/vehicle-color.ts` | Auto-applied on add, suggestion on edit |
| Glass look | `src/theme/theme.ts` (`glassColors`, `backdropColors`), `src/components/Glass.tsx` | |
| Shared garage | `src/auth/useSharedMotorcycles.ts`, `app/shared/[id].tsx` | Remote data stays in component state |
| Reminders | `src/services/reminder-coordinator.ts` | Notification + calendar with rollback |
| Tabs / center button | `app/(tabs)/_layout.tsx`, `src/components/SwipeTabPager.tsx` | Floating glass capsule; lens reads the pager's shared position |
| Branding assets | `assets/branding/`, `ios/MotorCare/Images.xcassets/` | `tests/branding.test.ts` checks PNG format (App Store icon must be RGB, no alpha) |

## CODE MAP
| Symbol | Type | Location | Files using (app/ + src/, excl. tests) | Role |
|--------|------|----------|------|------|
| `useAppStore` | Zustand hook | src/store/app.store.ts | 25 | Whole local state + actions |
| `SPACING` / `RADII` / `CARD_SHADOW` | tokens | src/theme/theme.ts | 29/27/28 | Layout tokens; never hardcode |
| `Screen` | component | src/components/Screen.tsx | 16 | Only page scroll owner |
| `accountApi` / `authSession` | singletons | src/auth/runtime.ts | 12/11 | All API calls |
| `buildMaintenanceCardModel` | fn | src/components/maintenance-card-model.ts | 4 | Rule → status/progress view model |
| `migratePersistedState` | fn | src/storage/migrations.ts | 3 | Versioned persist migration |
| `startRideTracking` | fn | src/services/ride-tracking.ts | 2 | Background or foreground GPS |

## CONVENTIONS
- Path alias `@/` = repo root. Platform splits via `*.web.ts(x)` (storage adapter, RouteMap, refresh token storage).
- UI copy is Indonesian; strings live inline in components.
- UI never calls MMKV, calendar, location or file system directly; go through `src/services` or the store. Exceptions live in `src/components/AGENTS.md` (notification observers, image pickers).
- Persisted schema is v5 (`autoTrack`, `autoTrip`, `pendingTrips`).
- Select from the store with narrow selectors; derived arrays use `useShallow`.
- Persisted shape changes require a new step in `migrations.ts`, a `tests/migrations.test.ts` case, and the store `partialize` list.
- Local vs shared motorcycles are separate worlds: shared ones (`RemoteMotorcycle`) are never written into `useAppStore`.
- Progress uses `SegmentedBar` (identity motif), large numbers use the Barlow Semi Condensed gauge font via Paper variants `displaySmall`/`headlineSmall`/`titleLarge`.

## ANTI-PATTERNS (THIS PROJECT)
- No em dash in UI copy; no fabricated stats.
- Do not persist derived maintenance status.
- Do not hardcode colors in screens; use `theme.colors.*` or `panelColors`. Amber accent is for actions only; status uses `maintenanceStatusColors`.
- Do not put Ride inside the tab pager.
- Do not change existing `MOTORCYCLE_COLORS` values; saved vehicles match the palette by value.
- Do not use real blur on cards; only floating chrome blurs, and never on Android.
- Do not add a backend dependency for core local features; account features must fail soft (local garage keeps working).

## UNIQUE STYLES
- Liquid glass over the instrument cluster: dark default, ambient amber/blue backdrop, translucent cards with inset highlight, amber `#FFA62B` accent, indicator-lamp status colors, "K Jalan" mark (see DESIGN.md).
- Tests use vitest with Given/When/Then comments in some files.

## COMMANDS
```bash
bun install
npx expo start --web --port 5050   # web preview (Metro must restart after adding native packages)
npx expo run:android               # dev build; MMKV, calendar, location, maps need it
npx tsc --noEmit
npx vitest run
CI=1 npx expo prebuild --platform android --no-install   # before every EAS build
bunx eas-cli@latest build --platform android --profile preview --non-interactive --no-wait
```

## NOTES
- Web preview cannot exercise GPS, notifications, calendar, photos or maps (RouteSketch fallback).
- `RouteMap` uses MapLibre with free OpenFreeMap tiles (no API key); web uses `RouteSketch`.
- `EXPO_PUBLIC_API_BASE_URL` must be HTTPS except localhost/10.0.2.2; it includes the `/api/v1` prefix.
- `android/` and `ios/` are committed, so EAS uses them as-is: app.json changes (name, icons, plugins, permissions) only ship after prebuild.
- `npx eas-cli` fails locally on an npm cache permission error; use `bunx eas-cli`.
- EAS env `preview` holds `EXPO_PUBLIC_API_BASE_URL`; app version is remote (`appVersionSource: remote`).
