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

export const MAX_SPEAK_TEXT_LENGTH = 1500;

function formatMedicineLine(item: ScheduleMedicineItem, slot?: ScheduleSlot): string {
  const { medicine, matchedRule } = item;
  // Read medicine name strictly as typed without altering characters.
  const parts: string[] = [medicine.name.trim() || 'Naam likha nahi hai'];

  if (medicine.strength.trim()) {
    parts.push(medicine.strength.trim());
  }
  if (medicine.dose.trim()) {
    parts.push(medicine.dose.trim());
  }
  if (medicine.food.trim()) {
    parts.push(medicine.food.trim());
  }
  if (medicine.duration_days !== null) {
    parts.push(`${medicine.duration_days} din`);
  }
  if (slot === 'night' && matchedRule?.code === 'HS') {
    parts.push('sone se pehle');
  }

  return parts.join(', ');
}

/**
 * Builds a short Hinglish readback script from a fixed template using only confirmed data.
 * No AI is used, and medicine names are preserved exactly as typed.
 */
export function buildHinglishScript(
  items: ScheduleMedicineItem[],
  followUpDate: string | null
): { text: string; truncated: boolean } {
  const lines: string[] = ['Aapka parcha readback.'];

  const slotLabels: Array<{ key: ScheduleSlot; heading: string }> = [
    { key: 'morning', heading: 'Subah mein:' },
    { key: 'afternoon', heading: 'Dopahar mein:' },
    { key: 'night', heading: 'Raat mein:' },
    { key: 'as_needed', heading: 'Zaroorat padne par:' },
  ];

  let placedAny = false;
  for (const { key, heading } of slotLabels) {
    const slotItems = items.filter((item) => item.selectedSlots.includes(key));
    if (slotItems.length > 0) {
      placedAny = true;
      const entries = slotItems.map((item) => formatMedicineLine(item, key)).join('; ');
      lines.push(`${heading} ${entries}.`);
    }
  }

  const unassigned = items.filter((item) => item.selectedSlots.length === 0);
  if (unassigned.length > 0) {
    const entries = unassigned.map((item) => formatMedicineLine(item)).join('; ');
    lines.push(
      placedAny
        ? `Samay chuna nahi hai: ${entries}.`
        : `Abhi kisi dawai ka samay chuna nahi hai: ${entries}.`
    );
  }

  const cleanFollowUp = followUpDate?.trim() ?? '';
  if (cleanFollowUp.length > 0) {
    lines.push(`Follow-up date: ${cleanFollowUp}.`);
  }

  lines.push('Doctor ya pharmacist se check karein.');

  const fullText = lines.join(' ');
  if (fullText.length <= MAX_SPEAK_TEXT_LENGTH) {
    return { text: fullText, truncated: false };
  }

  const sliced = fullText.slice(0, MAX_SPEAK_TEXT_LENGTH - 3);
  const lastSpace = sliced.lastIndexOf(' ');
  const safeSlice = lastSpace > 100 ? sliced.slice(0, lastSpace) : sliced;
  return { text: `${safeSlice}...`, truncated: true };
}

