# src/components

## OVERVIEW
Shared UI primitives and feature panels (38 source files, score 9, imported by 19 files outside this folder). Everything here reads the Paper theme and never touches MMKV; native APIs are limited to the four exceptions under CONVENTIONS.

## WHERE TO LOOK
| Need | Component | Notes |
|------|-----------|-------|
| Page shell + scroll | `Screen` | Renders `AmbientBackdrop`; adds tab-bar clearance to bottom padding inside `(tabs)`; `scroll={false}` when a screen owns its ScrollView |
| Glass material | `Glass.tsx` | `AmbientBackdrop` (screen glows), `GlassFill` (blur + tint for floating chrome), `GlassPanel` |
| Brand | `KiloraWordmark.tsx` | `KiloraMark` must match `assets/branding/mark.svg` geometry |
| Page title | `ScreenHeader` | Barlow title + outlined icon badge |
| Section heading + action | `SectionTitle` | Action must be a real handler |
| Measured progress | `SegmentedBar` | Identity motif; use instead of plain progress bars |
| Gauge readout | `Gauge` | react-native-svg arc with ticks; used for oil remaining on Home |
| Maintenance rule card | `MaintenanceCard` + `maintenance-card-model.ts` | Model is pure and unit tested |
| Local vehicle card / visual | `MotorcycleCard`, `MotorcycleVisual` (needs `type` for car icon), `MotorcycleSelector` | |
| Vehicle picker | `VehicleChoiceList` + `useVehicleChoices` | Local + shared vehicles; used by Ride and pending-trip confirmation |
| Vehicle color | `MotorcycleColorPicker`, `useDetectedVehicleColor` | Swatch grid; photo suggestion via `src/services/photo-color.ts` |
| Shared motorcycle | `SharedMotorcycleCard`, `SharedGaragePanel`, `SharedMotorcycleGallery` | Data from `useSharedMotorcycles` / `accountApi`, never the store |
| Photo galleries | `PhotoGallery` (generic) wrapped by `MotorcycleGallery` (local files) and `SharedMotorcycleGallery` (API) | Max 12 photos |
| Ride map | `RouteMap` (native, MapLibre + OpenFreeMap), `RouteMap.web.tsx` → `RouteSketch` | Uses `androidView="texture"` so rounded cards clip the map |
| Ride numbers | `RideStats` | |
| Bottom sheet / dialogs | `Sheet`, `OdometerDialog`, `MotorcyclePickerModal` | |
| Tab pager | `SwipeTabPager` | Owns the shared `position` the tab lens reads; pages ordered by `tabNames`, not navigator index |
| Side-effect-only | `NotificationObserver`, `RemotePushRegistration` | Mounted once in `app/_layout.tsx` |

## CONVENTIONS
- Style with `SPACING` / `RADII` tokens and `theme.colors.*`; the always-dark panel uses `panelColors(theme)`.
- Interactive elements are `Pressable`/Paper buttons with `accessibilityRole` and a label; min 48dp targets.
- Pressed feedback via opacity only (no layout-shifting transforms).
- Respect `useReducedMotion()` for any entering animation.
- Generic component + thin wrapper instead of copies (see the gallery pair).
- Native API exceptions, keep them here and nowhere else in UI: `NotificationObserver` and `RemotePushRegistration` (`expo-notifications`), `MotorcyclePhotoPicker` and `PhotoGallery` (`expo-image-picker`).
- Cards are translucent `theme.colors.surface` + `CARD_SHADOW`; real blur (`GlassFill`) only on floating chrome. Android gets `frostedFill` instead of blur.

## ANTI-PATTERNS
- Importing `@/src/storage/*`, `expo-location`, or a native module outside the four exceptions.
- `BlurView` inside cards or list rows (Android performance and clipping glitches).
- Mapping navigator `state.index` straight to tab-bar slots: expo-router orders settings before maintenance.
- Hardcoded hex colors other than the documented panel text values.
- Writing `RemoteMotorcycle` data into `useAppStore`.
