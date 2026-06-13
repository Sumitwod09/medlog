import { PatientSettings } from '../store/medicineStore';

export const DEFAULT_PATIENT: PatientSettings = {
  patientName: 'Ramesh Singhvi',
  doctorName:  'Dr. Ameya Joshi',
  clinicName:  'Govind Clinic',
  hospitalId:  '24867',
  diagnosis:   'Type 2 Diabetes Mellitus, Hypertension',
};

export const DEFAULT_MEDICINES_TEMPLATE = [
  {
    name:        'TAB RECLIMET OD 60',
    composition: '60mg',
    mealGroup:   'breakfast' as const,
    instruction: 'Before breakfast',
    footnote:    undefined as string | undefined,
    rowColor:    '#F0F9FF',
  },
  {
    name:        'TAB UDAPA TRIO',
    composition: '10/100/1000',
    mealGroup:   'dinner' as const,
    instruction: 'Before dinner',
    footnote:    undefined as string | undefined,
    rowColor:    '#F8F7FF',
  },
  {
    name:        'TAB TELROSE',
    composition: 'Telmisartan 40 + Rosuvastatin 10mg',
    mealGroup:   'dinner' as const,
    instruction: 'After dinner',
    footnote:    undefined as string | undefined,
    rowColor:    '#F0FDF4',
  },
  {
    name:        'TAB BECOCNX D3',
    composition: 'Vitamin D3 supplement',
    mealGroup:   'dinner' as const,
    instruction: 'After dinner',
    footnote:    undefined as string | undefined,
    rowColor:    '#FFFBEB',
  },
  {
    name:        'TAB IMEGLYN SR 1000',
    composition: 'Metformin SR 1000mg',
    mealGroup:   'dinner' as const,
    instruction: 'After dinner',
    footnote:    'If FBS > 130, start after 15 days',
    rowColor:    '#FFF1F2',
  },
];
