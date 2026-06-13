import { create } from 'zustand';
import { storage } from '../storage/mmkvStorage';
import { formatKey, formatTime } from '../utils/dateUtils';

export interface DoseLogEntry {
  taken:   boolean;
  takenAt: string | null;
}

export interface LogStore {
  [compositeKey: string]: DoseLogEntry;
}

interface LogState {
  logs: LogStore;
  toggleDose:   (medicineId: string, date: Date) => void;
  deleteLogs:   (medicineId: string) => void;
  getEntry:     (medicineId: string, date: Date) => DoseLogEntry | undefined;
}

function loadLogs(): LogStore {
  const raw = storage.getString('medlog_logs');
  return raw ? JSON.parse(raw) : {};
}

function saveLogs(logs: LogStore): void {
  storage.set('medlog_logs', JSON.stringify(logs));
}

export const useLogStore = create<LogState>((set, get) => ({
  logs: loadLogs(),

  toggleDose: (medicineId, date) => {
    const key     = `${medicineId}_${formatKey(date)}`;
    const current = get().logs[key];
    const updated = {
      ...get().logs,
      [key]: {
        taken:   !current?.taken,
        takenAt: !current?.taken ? formatTime(new Date()) : null,
      },
    };
    set({ logs: updated });
    saveLogs(updated);
  },

  deleteLogs: (medicineId) => {
    const updated: LogStore = {};
    for (const [key, value] of Object.entries(get().logs)) {
      if (!key.startsWith(`${medicineId}_`)) {
        updated[key] = value;
      }
    }
    set({ logs: updated });
    saveLogs(updated);
  },

  getEntry: (medicineId, date) => {
    const key = `${medicineId}_${formatKey(date)}`;
    return get().logs[key];
  },
}));
