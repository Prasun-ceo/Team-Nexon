/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { ConfirmView, getMissingUnclearFields } from './components/ConfirmView';
import { ErrorView } from './components/ErrorView';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { LoadingView } from './components/LoadingView';
import { ScheduleView } from './components/ScheduleView';
import { SourceSheet } from './components/SourceSheet';
import { StepIndicator } from './components/StepIndicator';
import { SAMPLE_EXTRACTION } from './sampleData';
import {
  buildInitialScheduleItems,
  toggleSlotSelection,
  type ScheduleMedicineItem,
  type ScheduleSlot,
} from './scheduleLogic';
import type {
  AppErrorState,
  AppScreen,
  EditableMedicine,
  PrescriptionExtraction,
  PrescriptionMedicine,
} from './types';

const MAX_FILE_BYTES = 8 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png']);

let nextMedicineCounter = 1;
function createMedicineId(): string {
  const id = `med-${nextMedicineCounter}`;
  nextMedicineCounter += 1;
  return id;
}

function toEditableMedicines(medicines: PrescriptionMedicine[]): EditableMedicine[] {
  return medicines.map((med) => ({
    id: createMedicineId(),
    name: med.name ?? '',
    strength: med.strength ?? '',
    dose: med.dose ?? '',
    frequency_as_written: med.frequency_as_written ?? '',
    food: med.food ?? '',
    duration_days: med.duration_days === null ? '' : String(med.duration_days),
    unclear_fields: Array.isArray(med.unclear_fields) ? [...med.unclear_fields] : [],
    checked: false,
  }));
}

function toConfirmedMedicines(
  editable: EditableMedicine[]
): Array<{ id: string; medicine: PrescriptionMedicine }> {
  return editable.map((med) => {
    const trimmedDuration = med.duration_days.trim();
    const parsedDuration =
      trimmedDuration.length > 0 && /^\d+$/.test(trimmedDuration)
        ? Number.parseInt(trimmedDuration, 10)
        : null;
    return {
      id: med.id,
      medicine: {
        name: med.name.trim(),
        strength: med.strength.trim(),
        dose: med.dose.trim(),
        frequency_as_written: med.frequency_as_written.trim(),
        food: med.food.trim(),
        duration_days: parsedDuration,
        unclear_fields: [],
      },
    };
  });
}

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIndex = result.indexOf(',');
      if (commaIndex === -1) {
        reject(new Error('READ_FAILED'));
        return;
      }
      resolve(result.slice(commaIndex + 1));
    };
    reader.onerror = () => reject(new Error('READ_FAILED'));
    reader.readAsDataURL(file);
  });
}

function resolveMimeType(file: File): string | null {
  const lowered = file.type.toLowerCase();
  if (ALLOWED_MIME_TYPES.has(lowered)) {
    return lowered;
  }
  const name = file.name.toLowerCase();
  if (name.endsWith('.jpg') || name.endsWith('.jpeg')) {
    return 'image/jpeg';
  }
  if (name.endsWith('.png')) {
    return 'image/png';
  }
  return null;
}

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('home');
  const [editableMedicines, setEditableMedicines] = useState<EditableMedicine[]>([]);
  const [followUpDate, setFollowUpDate] = useState<string | null>(null);
  const [scheduleItems, setScheduleItems] = useState<ScheduleMedicineItem[]>([]);
  const [isSample, setIsSample] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [errorState, setErrorState] = useState<AppErrorState | null>(null);
  const [sourceSheetOpen, setSourceSheetOpen] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const activeObjectUrlRef = useRef<string | null>(null);

  const revokePreviewUrl = useCallback(() => {
    if (activeObjectUrlRef.current) {
      URL.revokeObjectURL(activeObjectUrlRef.current);
      activeObjectUrlRef.current = null;
    }
    setPreviewUrl(null);
  }, []);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (activeObjectUrlRef.current) {
        URL.revokeObjectURL(activeObjectUrlRef.current);
      }
    };
  }, []);

  const handleReset = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    revokePreviewUrl();
    setEditableMedicines([]);
    setFollowUpDate(null);
    setScheduleItems([]);
    setIsSample(false);
    setErrorState(null);
    setSourceSheetOpen(false);
    setScreen('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [revokePreviewUrl]);

  const handleTrySample = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    revokePreviewUrl();
    setErrorState(null);
    setScheduleItems([]);
    setEditableMedicines(toEditableMedicines(SAMPLE_EXTRACTION.medicines));
    setFollowUpDate(SAMPLE_EXTRACTION.follow_up_date);
    setIsSample(true);
    setScreen('confirm');
  }, [revokePreviewUrl]);

  const handleOpenScan = useCallback(() => {
    setSourceSheetOpen(true);
  }, []);

  const handleCancelLoading = useCallback(() => {
    handleReset();
  }, [handleReset]);

  const handleUpdateMedicine = useCallback(
    (
      id: string,
      field: keyof Omit<EditableMedicine, 'id' | 'unclear_fields' | 'checked'>,
      value: string
    ) => {
      setEditableMedicines((prev) =>
        prev.map((med) => {
          if (med.id !== id) return med;
          return {
            ...med,
            [field]: value,
            checked: false, // Editing a ticked card unticks it.
          };
        })
      );
    },
    []
  );

  const handleToggleChecked = useCallback((id: string) => {
    setEditableMedicines((prev) =>
      prev.map((med) => {
        if (med.id !== id) return med;
        if (!med.checked && getMissingUnclearFields(med).length > 0) {
          return med;
        }
        return {
          ...med,
          checked: !med.checked,
        };
      })
    );
  }, []);

  const handleAddMedicine = useCallback(() => {
    const newId = createMedicineId();
    setEditableMedicines((prev) => [
      ...prev,
      {
        id: newId,
        name: '',
        strength: '',
        dose: '',
        frequency_as_written: '',
        food: '',
        duration_days: '',
        unclear_fields: [],
        checked: false,
      },
    ]);
    return newId;
  }, []);

  const handleDeleteMedicine = useCallback((id: string) => {
    setEditableMedicines((prev) => prev.filter((med) => med.id !== id));
  }, []);

  const handleMakeSchedule = useCallback(() => {
    if (
      editableMedicines.length === 0 ||
      !editableMedicines.every((med) => med.checked)
    ) {
      return;
    }
    const confirmed = toConfirmedMedicines(editableMedicines);
    setScheduleItems(buildInitialScheduleItems(confirmed));
    setScreen('schedule');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [editableMedicines]);

  const handleToggleScheduleSlot = useCallback((id: string, slot: ScheduleSlot) => {
    setScheduleItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextSlots = toggleSlotSelection(item.selectedSlots, slot);
        return {
          ...item,
          selectedSlots: nextSlots,
          // Changing time slots unticks meaning confirmation so the user re-confirms intentionally.
          meaningConfirmed: false,
        };
      })
    );
  }, []);

  const handleToggleConfirmMeaning = useCallback((id: string) => {
    setScheduleItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        if (!item.meaningConfirmed && item.selectedSlots.length === 0) {
          return item;
        }
        return {
          ...item,
          meaningConfirmed: !item.meaningConfirmed,
        };
      })
    );
  }, []);

  const handleBackToConfirm = useCallback(() => {
    setScreen('confirm');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleFileSelected = useCallback(
    async (file: File) => {
      abortRef.current?.abort();
      revokePreviewUrl();
      setEditableMedicines([]);
      setFollowUpDate(null);
      setScheduleItems([]);
      setIsSample(false);
      setErrorState(null);

      const mimeType = resolveMimeType(file);
      if (!mimeType) {
        setErrorState({
          kind: 'file-type',
          title: 'Use a JPG or PNG photo',
          message:
            'This file format is not supported. Please take a photo or choose a JPG or PNG image.',
        });
        setScreen('error');
        return;
      }

      if (file.size === 0) {
        setErrorState({
          kind: 'file-type',
          title: 'Photo could not be opened',
          message: 'That file looks empty. Please pick another JPG or PNG image.',
        });
        setScreen('error');
        return;
      }

      if (file.size > MAX_FILE_BYTES) {
        setErrorState({
          kind: 'file-size',
          title: 'Photo is larger than 8 MB',
          message:
            'Please upload a smaller JPG or PNG image (8 MB or less) so we can read it clearly.',
        });
        setScreen('error');
        return;
      }

      const objectUrl = URL.createObjectURL(file);
      activeObjectUrlRef.current = objectUrl;
      setPreviewUrl(objectUrl);
      setScreen('loading');

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const imageBase64 = await readFileAsBase64(file);
        if (controller.signal.aborted) return;

        const response = await fetch('/api/extract', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mimeType, imageBase64 }),
          signal: controller.signal,
        });

        const payload = (await response.json().catch(() => null)) as
          | (PrescriptionExtraction & { error?: string; message?: string })
          | null;

        if (controller.signal.aborted) return;

        if (!response.ok || !payload) {
          const serverMessage =
            typeof payload?.message === 'string' && payload.message.trim().length > 0
              ? payload.message
              : 'We could not read this photo right now. Please try again.';

          const errorCode = payload?.error;
          if (errorCode === 'file_too_large') {
            revokePreviewUrl();
            setErrorState({
              kind: 'file-size',
              title: 'Photo is larger than 8 MB',
              message: serverMessage,
            });
          } else if (errorCode === 'invalid_file_type') {
            revokePreviewUrl();
            setErrorState({
              kind: 'file-type',
              title: 'Use a JPG or PNG photo',
              message: serverMessage,
            });
          } else if (errorCode === 'api_key_missing' || errorCode === 'api_key_error') {
            setErrorState({
              kind: 'api-key',
              title: 'Reading service needs setup',
              message: serverMessage,
            });
          } else if (errorCode === 'rate_limited') {
            setErrorState({
              kind: 'rate-limit',
              title: 'Please wait a moment',
              message: serverMessage,
            });
          } else {
            setErrorState({
              kind: 'server',
              title: 'Could not read this parcha',
              message: serverMessage,
            });
          }
          setScreen('error');
          return;
        }

        const extractedMedicines = Array.isArray(payload.medicines)
          ? payload.medicines
          : [];

        if (!payload.is_prescription || extractedMedicines.length === 0) {
          setErrorState({
            kind: 'not-prescription',
            title: 'No prescription found',
            message:
              'We could not find a readable prescription on this photo. Retake the photo flat in good light.',
            previewUrl: objectUrl,
            retryLabel: 'Retake photo',
          });
          setScreen('error');
          return;
        }

        setEditableMedicines(toEditableMedicines(extractedMedicines));
        setFollowUpDate(
          typeof payload.follow_up_date === 'string' ? payload.follow_up_date : null
        );
        setIsSample(false);
        setScreen('confirm');
      } catch (err: unknown) {
        if (controller.signal.aborted) return;
        const isAbort = err instanceof DOMException && err.name === 'AbortError';
        if (isAbort) return;

        setErrorState({
          kind: 'network',
          title: 'Could not reach the server',
          message:
            'Please check your internet connection and try scanning the photo again.',
        });
        setScreen('error');
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null;
        }
      }
    },
    [revokePreviewUrl]
  );

  const activeStep: 'scan' | 'check' | 'schedule' =
    screen === 'confirm' ? 'check' : screen === 'schedule' ? 'schedule' : 'scan';

  return (
    <div className="flex min-h-dvh flex-col bg-[#F7F8F7] text-[#17221E]">
      <Header showReset={screen !== 'home'} onReset={handleReset} />
      <StepIndicator activeStep={activeStep} />

      <main className="flex flex-1 flex-col">
        {screen === 'home' ? (
          <HomeView onScanClick={handleOpenScan} onTrySample={handleTrySample} />
        ) : null}

        {screen === 'loading' ? (
          <LoadingView previewUrl={previewUrl} onCancel={handleCancelLoading} />
        ) : null}

        {screen === 'confirm' ? (
          <ConfirmView
            medicines={editableMedicines}
            followUpDate={followUpDate}
            isSample={isSample}
            previewUrl={previewUrl}
            onUpdateMedicine={handleUpdateMedicine}
            onToggleChecked={handleToggleChecked}
            onAddMedicine={handleAddMedicine}
            onDeleteMedicine={handleDeleteMedicine}
            onRetake={handleOpenScan}
            onMakeSchedule={handleMakeSchedule}
          />
        ) : null}

        {screen === 'schedule' ? (
          <ScheduleView
            items={scheduleItems}
            followUpDate={followUpDate}
            isSample={isSample}
            onToggleSlot={handleToggleScheduleSlot}
            onToggleConfirmMeaning={handleToggleConfirmMeaning}
            onBackToConfirm={handleBackToConfirm}
            onStartAgain={handleReset}
          />
        ) : null}

        {screen === 'error' && errorState ? (
          <ErrorView
            error={errorState}
            onRetryScan={handleOpenScan}
            onTrySample={handleTrySample}
          />
        ) : null}
      </main>

      <Footer />

      <SourceSheet
        open={sourceSheetOpen}
        onClose={() => setSourceSheetOpen(false)}
        onFileSelected={handleFileSelected}
      />
    </div>
  );
}
