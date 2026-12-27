import type { PrescriptionExtraction } from './types';

// Made-up sample prescription data for demonstration only.
// Includes one medicine with an unclear field so patients can see how unclear text is flagged.
export const SAMPLE_EXTRACTION: PrescriptionExtraction = {
  is_prescription: true,
  medicines: [
    {
      name: 'Paracetamol (Sample)',
      strength: '500 mg',
      dose: '1 tab',
      frequency_as_written: '1-0-1',
      food: 'After food',
      duration_days: 3,
      unclear_fields: [],
    },
    {
      name: 'Pantoprazole (Sample)',
      strength: '40 mg',
      dose: '1 cap',
      frequency_as_written: 'OD',
      food: 'Before breakfast',
      duration_days: 5,
      unclear_fields: [],
    },
    {
      name: 'Cetirizine (Sample)',
      strength: '',
      dose: '1 tab',
      frequency_as_written: 'HS',
      food: 'After dinner',
      duration_days: 5,
      unclear_fields: ['strength'],
    },
    {
      name: 'ORS Sachet (Sample)',
      strength: '21.8 g',
      dose: '',
      frequency_as_written: 'SOS',
      food: 'Mixed in 1 L clean water',
      duration_days: null,
      unclear_fields: ['dose'],
    },
  ],
  follow_up_date: '05 Jan 2027',
};
