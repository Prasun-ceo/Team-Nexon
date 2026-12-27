import type { PrescriptionMedicine } from './types';

export type ScheduleSlot = 'morning' | 'afternoon' | 'night' | 'as_needed';

export type ExactFrequencyCode = 'OD' | 'BD' | 'TDS' | 'HS' | 'SOS';

export interface FrequencyRule {
  code: ExactFrequencyCode;
  meaning: string;
  preselectedSlots: ScheduleSlot[];
  requiresUserTimePick: boolean;
  nightLabel?: string;
}

export interface ScheduleMedicineItem {
  id: string;
  medicine: PrescriptionMedicine;
  matchedRule: FrequencyRule | null;
  selectedSlots: ScheduleSlot[];
  meaningConfirmed: boolean;
}

const EXACT_FREQUENCY_RULES: Record<ExactFrequencyCode, FrequencyRule> = {
  OD: {
    code: 'OD',
    meaning: 'Once a day — please pick Morning, Afternoon, or Night.',
    preselectedSlots: [],
    requiresUserTimePick: true,
  },
  BD: {
    code: 'BD',
    meaning: 'Twice a day — Morning and Night.',
    preselectedSlots: ['morning', 'night'],
    requiresUserTimePick: false,
  },
  TDS: {
    code: 'TDS',
    meaning: 'Three times a day — Morning, Afternoon, and Night.',
    preselectedSlots: ['morning', 'afternoon', 'night'],
    requiresUserTimePick: false,
  },
  HS: {
    code: 'HS',
    meaning: 'At bedtime — shown under Night.',
    preselectedSlots: ['night'],
    requiresUserTimePick: false,
    nightLabel: 'Bedtime (HS)',
  },
  SOS: {
    code: 'SOS',
    meaning: 'As needed.',
    preselectedSlots: ['as_needed'],
    requiresUserTimePick: false,
  },
};

/**
 * Pure deterministic lookup for exact frequency abbreviations only.
 * Any text other than exact OD, BD, TDS, HS, or SOS returns null and pre-selects nothing.
 */
export function matchExactFrequency(frequencyAsWritten: string): FrequencyRule | null {
  const exact = frequencyAsWritten.trim();
  if (
    exact === 'OD' ||
    exact === 'BD' ||
    exact === 'TDS' ||
    exact === 'HS' ||
    exact === 'SOS'
  ) {
    return EXACT_FREQUENCY_RULES[exact];
  }
  return null;
}

export function buildInitialScheduleItems(
  confirmed: Array<{ id: string; medicine: PrescriptionMedicine }>
): ScheduleMedicineItem[] {
  return confirmed.map(({ id, medicine }) => {
    const matchedRule = matchExactFrequency(medicine.frequency_as_written);
    return {
      id,
      medicine,
      matchedRule,
      selectedSlots: matchedRule ? [...matchedRule.preselectedSlots] : [],
      meaningConfirmed: false,
    };
  });
}

export function toggleSlotSelection(
  current: ScheduleSlot[],
  slot: ScheduleSlot
): ScheduleSlot[] {
  const exists = current.includes(slot);

  if (slot === 'as_needed') {
    return exists ? [] : ['as_needed'];
  }

  // Selecting a fixed time clears "As needed" so a medicine isn't both scheduled and PRN.
  const withoutAsNeeded = current.filter((s) => s !== 'as_needed');
  if (exists) {
    return withoutAsNeeded.filter((s) => s !== slot);
  }
  const next = [...withoutAsNeeded, slot];
  const order: Array<'morning' | 'afternoon' | 'night'> = ['morning', 'afternoon', 'night'];
  return order.filter((s) => next.includes(s));
}
