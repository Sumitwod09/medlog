import { create } from 'zustand';
import { storage } from '../storage/mmkvStorage';
import * as Crypto from 'expo-crypto';

export type MealGroup = 'breakfast' | 'lunch' | 'dinner';

export interface Medicine {
  id:          string;
  name:        string;
  composition: string;
  mealGroup:   MealGroup;
  instruction: string;
  footnote?:   string;
  rowColor:    string;
  createdAt:   string;
  isActive:    boolean;
}

export interface PatientSettings {
  patientName: string;
  doctorName:  string;
  clinicName:  string;
  hospitalId:  string;
  diagnosis:   string;
}

interface MedicineState {
  medicines: Medicine[];
  addMedicine:    (data: Omit<Medicine, 'id' | 'createdAt' | 'isActive'>) => void;
  updateMedicine: (id: string, data: Partial<Omit<Medicine, 'id' | 'createdAt'>>) => void;
  deleteMedicine: (id: string) => void;
}

function loadMedicines(): Medicine[] {
  const raw = storage.getString('medlog_medicines');
  return raw ? JSON.parse(raw) : [];
}

function saveMedicines(medicines: Medicine[]): void {
  storage.set('medlog_medicines', JSON.stringify(medicines));
}

export const useMedicineStore = create<MedicineState>((set, get) => ({
  medicines: loadMedicines(),

  addMedicine: (data) => {
    const medicine: Medicine = {
      ...data,
      id:        Crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      isActive:  true,
    };
    const updated = [...get().medicines, medicine];
    set({ medicines: updated });
    saveMedicines(updated);
  },

  updateMedicine: (id, data) => {
    const updated = get().medicines.map((m) =>
      m.id === id ? { ...m, ...data } : m
    );
    set({ medicines: updated });
    saveMedicines(updated);
  },

  deleteMedicine: (id) => {
    const updated = get().medicines.filter((m) => m.id !== id);
    set({ medicines: updated });
    saveMedicines(updated);
  },
}));
