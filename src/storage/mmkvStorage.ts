import { createMMKV } from 'react-native-mmkv';
import * as Crypto from 'expo-crypto';
import { DEFAULT_MEDICINES_TEMPLATE } from '../constants/defaults';
import { Medicine } from '../store/medicineStore';

export const storage = createMMKV({ id: 'medlog-storage' });

export function initializeStorage(): void {
  const existing = storage.getString('medlog_medicines');
  if (!existing) {
    const medicines: Medicine[] = DEFAULT_MEDICINES_TEMPLATE.map((template) => ({
      id:          Crypto.randomUUID(),
      name:        template.name,
      composition: template.composition,
      mealGroup:   template.mealGroup,
      instruction: template.instruction,
      footnote:    template.footnote,
      rowColor:    template.rowColor,
      createdAt:   new Date().toISOString(),
      isActive:    true,
    }));
    storage.set('medlog_medicines', JSON.stringify(medicines));
  }
}
