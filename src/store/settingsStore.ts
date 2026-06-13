import { create } from 'zustand';
import { storage } from '../storage/mmkvStorage';
import { PatientSettings } from './medicineStore';
import { DEFAULT_PATIENT } from '../constants/defaults';

interface SettingsState {
  patient:   PatientSettings;
  fontScale: number;
  updatePatient:   (data: Partial<PatientSettings>) => void;
  setFontScale:    (val: number) => void;
}

function loadPatient(): PatientSettings {
  const raw = storage.getString('medlog_patient_settings');
  return raw ? JSON.parse(raw) : DEFAULT_PATIENT;
}

function loadFontScale(): number {
  const raw = storage.getString('medlog_font_scale');
  return raw ? parseFloat(raw) : 1.0;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  patient:   loadPatient(),
  fontScale: loadFontScale(),

  updatePatient: (data) => {
    const updated = { ...get().patient, ...data };
    set({ patient: updated });
    storage.set('medlog_patient_settings', JSON.stringify(updated));
  },

  setFontScale: (val) => {
    set({ fontScale: val });
    storage.set('medlog_font_scale', String(val));
  },
}));
