import { Medicine } from '../store/medicineStore';
import { LogStore } from '../store/logStore';
import { formatKey } from './dateUtils';

export type CellStatus = 'taken' | 'missed' | 'not-applicable';

export function getCellStatus(
  medicine: Medicine,
  date: Date,
  slot: 'breakfast' | 'lunch' | 'dinner',
  logs: LogStore,
): CellStatus {
  if (medicine.mealGroup !== slot) return 'not-applicable';
  const key   = `${medicine.id}_${formatKey(date)}`;
  const entry = logs[key];
  return entry?.taken ? 'taken' : 'missed';
}

export interface ComplianceResult {
  taken:     number;
  missed:    number;
  total:     number;
  adherence: number;
}

export function getCompliance(
  medicines: Medicine[],
  dates: Date[],
  logs: LogStore,
): ComplianceResult {
  let taken  = 0;
  let missed = 0;

  for (const date of dates) {
    for (const medicine of medicines) {
      if (!medicine.isActive) continue;
      const key   = `${medicine.id}_${formatKey(date)}`;
      const entry = logs[key];
      if (entry?.taken) {
        taken++;
      } else {
        missed++;
      }
    }
  }

  const total    = taken + missed;
  const adherence = total > 0 ? Math.round((taken / total) * 100) : 0;
  return { taken, missed, total, adherence };
}

export function getDayCompliance(
  medicines: Medicine[],
  date: Date,
  logs: LogStore,
): { taken: number; total: number } {
  let taken = 0;
  const active = medicines.filter((m) => m.isActive);
  for (const medicine of active) {
    const key   = `${medicine.id}_${formatKey(date)}`;
    const entry = logs[key];
    if (entry?.taken) taken++;
  }
  return { taken, total: active.length };
}
