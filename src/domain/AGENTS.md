# src/domain

## OVERVIEW
Pure business logic: maintenance status, ride distance, auto-trip detection, tab swipe math, vehicle types and photo color matching. Earned its own file: score 9, most-referenced `src/` folder (42 importing files), distinct rules (pure, tested, one worklet module).

## WHERE TO LOOK
| Need | File | Notes |
|------|------|-------|
| Shared types | `types.ts` | `Motorcycle` (also cars: `type: 'car'`), rules, logs, reminders, `UserPreferences` |
| Maintenance status | `maintenance-calculator.ts` | Distance and time evaluated independently; result is derived, never stored |
| Status copy | `maintenance-summary.ts` | Tested in `tests/ui-presentation.test.ts` |
| Oil reminder plan | `oil-reminder.ts` | Cycle key dedupes scheduled notifications |
| Ride distance | `ride.ts` | `appendRidePoints<T extends RideTrack>` filters jitter; shared by manual rides and auto trips |
| Auto trip detection | `auto-trip.ts` | `AUTO_TRIP` thresholds: start >= 15 km/h for 2 fixes, moving >= 5 km/h, stop after 4 min still, drop trips < 1 km |
| Tab swipe | `tab-swipe.ts` | `'worklet'` functions, run on the UI thread by `SwipeTabPager` |
| Vehicle labels/icons | `vehicle.ts` | `VEHICLE_TYPE_LABELS`, `vehicleIcon` (car-side vs motorbike) |
| Photo color | `vehicle-color.ts` | CIELAB nearest palette vote, center-weighted; chromatic paint wins at >= 12% share |
| Notification routing | `notification-target.ts`, `shared-notification.ts` | Validate payloads against current store/account data |
| Input/date helpers | `integer-input.ts`, `date.ts` | Indonesian thousand separators; `isBeforeToday(value, today?)` |

## CONVENTIONS
- Imports allowed: other domain modules, `dayjs`, `zod`, and types from `@/src/auth/contracts`. Nothing from `react-native`, Expo, `src/services`, `src/store` or `src/components`.
- Time is a parameter (`now`, `today`) so tests stay deterministic; `notification-target.ts` is the one place still calling `new Date()` itself.
- State machines return new state plus outputs (`advanceAutoTrip` -> `{ state, finished }`); the store decides what to persist.
- Every module pairs with `tests/<module>.test.ts`; `vehicle.ts` and `notification-target.ts` currently have none.

## ANTI-PATTERNS
- Importing anything (including theme tokens) into `tab-swipe.ts`: worklets cannot close over non-worklet modules.
- Persisting computed status or remaining km/days.
- Changing `AUTO_TRIP` thresholds without updating `tests/auto-trip.test.ts` and the Settings copy that quotes 15 km/j and 4 menit.
- Faking a baseline (treating missing history as "good").
