import { describe, expect, it } from 'vitest';
import { migratePersistedState } from '@/src/storage/migrations';

describe('persisted state migrations', () => {
  it('moves an empty v0 state to the current schema', () => expect(migratePersistedState({ motorcycles: [] }, 0)).toMatchObject({ motorcycles: [], rides: [], schemaVersion: 5, preferences: { themeMode: 'system', useMotorcycleAccent: false, oilReminders: {} } }));
  it('preserves existing preferences while adding oil reminder state', () => expect(migratePersistedState({ preferences: { themeMode: 'dark', useMotorcycleAccent: false } }, 1)).toMatchObject({ schemaVersion: 5, preferences: { themeMode: 'dark', useMotorcycleAccent: false, oilReminders: {} } }));
  it('adds an empty ride history to v2 state', () => expect(migratePersistedState({ motorcycles: [{ id: 'a' }] }, 2)).toMatchObject({ schemaVersion: 5, motorcycles: [{ id: 'a' }], rides: [] }));
  it('switches the app accent to the instrument amber once, keeping other preferences', () => expect(migratePersistedState({ preferences: { themeMode: 'light', useMotorcycleAccent: true, oilReminders: { r1: { enabled: true } } } }, 3)).toMatchObject({ schemaVersion: 5, preferences: { themeMode: 'light', useMotorcycleAccent: false, oilReminders: { r1: { enabled: true } } } }));
  it('adds disabled auto-track and empty trip queues to v4 state', () => expect(migratePersistedState({ preferences: { themeMode: 'dark', useMotorcycleAccent: false, oilReminders: {} } }, 4)).toMatchObject({ schemaVersion: 5, preferences: { themeMode: 'dark', autoTrack: false }, autoTrip: { candidate: [] }, pendingTrips: [] }));
});
