import type { MaintenanceRule, MaintenanceSource, MaintenanceType, MotorcycleType } from '@/src/domain/types';

interface TemplateRule {
  type: MaintenanceType;
  title: string;
  intervalKm?: number;
  intervalDays?: number;
  sourceType: MaintenanceSource;
  sourceLabel: string;
  description?: string;
}

const scooter: TemplateRule[] = [
  { type: 'engine-oil', title: 'Ganti oli mesin', intervalKm: 2500, intervalDays: 90, sourceType: 'generic', sourceLabel: 'Rekomendasi umum' },
  { type: 'gear-oil', title: 'Ganti oli gardan', intervalKm: 9000, intervalDays: 180, sourceType: 'generic', sourceLabel: 'Rekomendasi umum' },
  { type: 'general-service', title: 'Servis umum', intervalKm: 4000, intervalDays: 120, sourceType: 'generic', sourceLabel: 'Rekomendasi umum' },
  { type: 'tire-pressure', title: 'Cek tekanan ban', intervalDays: 30, sourceType: 'generic', sourceLabel: 'Rekomendasi umum', description: 'Gunakan tekanan yang tertera di motor atau buku manual.' },
  { type: 'brake', title: 'Cek rem', intervalDays: 30, sourceType: 'generic', sourceLabel: 'Rekomendasi umum' },
  { type: 'battery', title: 'Cek aki', intervalDays: 30, sourceType: 'generic', sourceLabel: 'Rekomendasi umum' },
  { type: 'cvt', title: 'Cek CVT', intervalKm: 5000, sourceType: 'generic', sourceLabel: 'Rekomendasi umum' },
];

const manual: TemplateRule[] = [
  { type: 'engine-oil', title: 'Ganti oli mesin', intervalKm: 2500, intervalDays: 90, sourceType: 'generic', sourceLabel: 'Rekomendasi umum' },
  { type: 'general-service', title: 'Servis umum', intervalKm: 4000, intervalDays: 120, sourceType: 'generic', sourceLabel: 'Rekomendasi umum' },
  { type: 'tire-pressure', title: 'Cek tekanan ban', intervalDays: 30, sourceType: 'generic', sourceLabel: 'Rekomendasi umum', description: 'Gunakan tekanan yang tertera di motor atau buku manual.' },
  { type: 'brake', title: 'Cek rem', intervalDays: 30, sourceType: 'generic', sourceLabel: 'Rekomendasi umum' },
  { type: 'battery', title: 'Cek aki', intervalDays: 30, sourceType: 'generic', sourceLabel: 'Rekomendasi umum' },
  { type: 'drive-chain', title: 'Cek rantai', intervalDays: 30, sourceType: 'generic', sourceLabel: 'Rekomendasi umum' },
];

const carNote = 'Interval umum untuk mobil. Ikuti buku manual kendaraan Anda jika berbeda.';
const car: TemplateRule[] = [
  { type: 'engine-oil', title: 'Ganti oli mesin', intervalKm: 10000, intervalDays: 180, sourceType: 'generic', sourceLabel: 'Rekomendasi umum', description: carNote },
  { type: 'air-filter', title: 'Ganti filter udara', intervalKm: 20000, intervalDays: 365, sourceType: 'generic', sourceLabel: 'Rekomendasi umum', description: carNote },
  { type: 'general-service', title: 'Servis berkala', intervalKm: 10000, intervalDays: 180, sourceType: 'generic', sourceLabel: 'Rekomendasi umum', description: carNote },
  { type: 'tire-pressure', title: 'Cek tekanan ban', intervalDays: 30, sourceType: 'generic', sourceLabel: 'Rekomendasi umum', description: 'Gunakan tekanan yang tertera di pilar pintu atau buku manual.' },
  { type: 'tire-condition', title: 'Rotasi dan cek ban', intervalKm: 10000, sourceType: 'generic', sourceLabel: 'Rekomendasi umum', description: carNote },
  { type: 'brake', title: 'Cek rem', intervalKm: 10000, intervalDays: 180, sourceType: 'generic', sourceLabel: 'Rekomendasi umum', description: carNote },
  { type: 'brake-fluid', title: 'Ganti minyak rem', intervalKm: 40000, intervalDays: 730, sourceType: 'generic', sourceLabel: 'Rekomendasi umum', description: carNote },
  { type: 'coolant', title: 'Ganti cairan pendingin', intervalKm: 40000, intervalDays: 730, sourceType: 'generic', sourceLabel: 'Rekomendasi umum', description: carNote },
  { type: 'battery', title: 'Cek aki', intervalDays: 90, sourceType: 'generic', sourceLabel: 'Rekomendasi umum' },
];

const modelTemplates: Record<string, TemplateRule[]> = {
  'yamaha:nmax': scooter,
  'honda:vario 160': scooter,
};

export function getTemplateRules(brand: string, model: string, type: MotorcycleType): TemplateRule[] {
  return modelTemplates[`${brand.toLowerCase()}:${model.toLowerCase()}`] ?? (type === 'car' ? car : type === 'scooter' ? scooter : manual);
}

export function createRulesForMotorcycle(motorcycleId: string, brand: string, model: string, type: MotorcycleType, now = new Date().toISOString()): MaintenanceRule[] {
  return getTemplateRules(brand, model, type).map((template) => ({
    ...template,
    id: `${motorcycleId}-${template.type}`,
    motorcycleId,
    enabled: true,
    createdAt: now,
    updatedAt: now,
  }));
}
