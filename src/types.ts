export interface PrescriptionMedicine {
  name: string;
  strength: string;
  dose: string;
  frequency_as_written: string;
  food: string;
  duration_days: number | null;
  unclear_fields: string[];
}

export interface PrescriptionExtraction {
  is_prescription: boolean;
  medicines: PrescriptionMedicine[];
  follow_up_date: string | null;
}

export interface EditableMedicine {
  id: string;
  name: string;
  strength: string;
  dose: string;
  frequency_as_written: string;
  food: string;
  duration_days: string;
  unclear_fields: string[];
  checked: boolean;
}

export type AppScreen = 'home' | 'loading' | 'confirm' | 'schedule' | 'error';

export type FriendlyErrorKind =
  | 'file-type'
  | 'file-size'
  | 'not-prescription'
  | 'network'
  | 'api-key'
  | 'rate-limit'
  | 'server';

export interface AppErrorState {
  kind: FriendlyErrorKind;
  title: string;
  message: string;
  previewUrl?: string | null;
  retryLabel?: string;
}
