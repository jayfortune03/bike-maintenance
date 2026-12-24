# src/components

## OVERVIEW
Shared UI primitives and feature panels (34 files, most-referenced folder; score ~16). Everything here reads the Paper theme; nothing here touches native APIs or MMKV.

## WHERE TO LOOK
| Need | Component | Notes |
|------|-----------|-------|
| Page shell + scroll | `Screen` | The only scroll owner for a page; pass `scroll={false}` when a screen owns its own ScrollView |
| Page title | `ScreenHeader` | Barlow title + outlined icon badge |
| Section heading + action | `SectionTitle` | Action must be a real handler |
| Measured progress | `SegmentedBar` | Identity motif; use instead of plain progress bars |
| Gauge readout | `Gauge` | react-native-svg arc with ticks; used for oil remaining on Home |
| Maintenance rule card | `MaintenanceCard` + `maintenance-card-model.ts` | Model is pure and unit tested |
| Local motorcycle card / visual | `MotorcycleCard`, `MotorcycleVisual`, `MotorcycleSelector` | |
| Shared motorcycle | `SharedMotorcycleCard`, `SharedGaragePanel`, `SharedMotorcycleGallery` | Data from `useSharedMotorcycles` / `accountApi`, never the store |
| Photo galleries | `PhotoGallery` (generic) wrapped by `MotorcycleGallery` (local files) and `SharedMotorcycleGallery` (API) | Max 12 photos |
| Ride map | `RouteMap` (native, MapLibre + OpenFreeMap), `RouteMap.web.tsx` → `RouteSketch` | Uses `androidView="texture"` so rounded cards clip the map |
| Ride numbers | `RideStats` | |
| Bottom sheet / dialogs | `Sheet`, `OdometerDialog`, `MotorcyclePickerModal` | |
| Tab pager | `SwipeTabPager` | Gesture logic lives in `src/domain/tab-swipe.ts` |
| Side-effect-only | `NotificationObserver`, `RemotePushRegistration` | Mounted once in `app/_layout.tsx` |

## CONVENTIONS
- Style with `SPACING` / `RADII` tokens and `theme.colors.*`; the always-dark panel uses `panelColors(theme)`.
- Interactive elements are `Pressable`/Paper buttons with `accessibilityRole` and a label; min 48dp targets.
- Pressed feedback via opacity only (no layout-shifting transforms).
- Respect `useReducedMotion()` for any entering animation.
- Generic component + thin wrapper instead of copies (see the gallery pair).

## ANTI-PATTERNS
- Importing `@/src/storage/*` or `expo-location`/`expo-notifications` here.
- Hardcoded hex colors other than the documented panel text values.
- Writing `RemoteMotorcycle` data into `useAppStore`.
