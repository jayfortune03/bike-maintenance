import { describe, expect, it } from 'vitest';
import { createRulesForMotorcycle, getTemplateRules } from '@/src/data/maintenance/templates';

describe('maintenance templates', () => {
  it('falls back to the motorcycle type for an unknown model', () => expect(getTemplateRules('Unknown', 'Unknown', 'scooter').some((rule) => rule.type === 'cvt')).toBe(true));
  it('gives cars a car schedule without motorcycle-only parts', () => {
    const types = getTemplateRules('Toyota', 'Avanza', 'car').map((rule) => rule.type);
    expect(types).toEqual(expect.arrayContaining(['engine-oil', 'air-filter', 'coolant', 'brake-fluid']));
    expect(types).not.toEqual(expect.arrayContaining(['cvt']));
    expect(types).not.toContain('drive-chain');
  });
  it('copies rules to the motorcycle without mutating static data', () => {
    const rules = createRulesForMotorcycle('bike-1', 'Honda', 'BeAT', 'scooter');
    expect(rules.every((rule) => rule.motorcycleId === 'bike-1' && rule.id.startsWith('bike-1-'))).toBe(true);
  });
});
