import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Camera,
  Check,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type { EditableMedicine } from '../types';
import { ZoomablePhoto } from './ZoomablePhoto';

interface ConfirmViewProps {
  medicines: EditableMedicine[];
  followUpDate: string | null;
  isSample: boolean;
  previewUrl: string | null;
  onUpdateMedicine: (
    id: string,
    field: keyof Omit<EditableMedicine, 'id' | 'unclear_fields' | 'checked'>,
    value: string
  ) => void;
  onToggleChecked: (id: string) => void;
  onAddMedicine: () => string;
  onDeleteMedicine: (id: string) => void;
  onRetake: () => void;
  onMakeSchedule: () => void;
}

const FIELD_LABELS: Record<string, string> = {
  name: 'name',
  strength: 'strength',
  dose: 'dose',
  frequency_as_written: 'frequency as written',
  food: 'food',
  duration_days: 'duration (days)',
};

export function getMissingUnclearFields(medicine: EditableMedicine): string[] {
  const missing: string[] = [];
  for (const field of medicine.unclear_fields) {
    if (field === 'name' && medicine.name.trim().length === 0) {
      missing.push('name');
    } else if (field === 'strength' && medicine.strength.trim().length === 0) {
      missing.push('strength');
    } else if (field === 'dose' && medicine.dose.trim().length === 0) {
      missing.push('dose');
    } else if (
      field === 'frequency_as_written' &&
      medicine.frequency_as_written.trim().length === 0
    ) {
      missing.push('frequency_as_written');
    } else if (field === 'food' && medicine.food.trim().length === 0) {
      missing.push('food');
    } else if (field === 'duration_days') {
      const trimmed = medicine.duration_days.trim();
      if (trimmed.length === 0 || !/^\d+$/.test(trimmed)) {
        missing.push('duration_days');
      }
    }
  }
  return missing;
}

function formatMissingFields(fields: string[]): string {
  return fields.map((f) => FIELD_LABELS[f] ?? f.replace(/_/g, ' ')).join(', ');
}

interface ConfirmDeleteDialogProps {
  medicine: EditableMedicine | null;
  onCancel: () => void;
  onConfirm: () => void;
}

function ConfirmDeleteDialog({
  medicine,
  onCancel,
  onConfirm,
}: ConfirmDeleteDialogProps) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!medicine) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKey);
    const timer = window.setTimeout(() => cancelRef.current?.focus(), 20);
    return () => {
      window.removeEventListener('keydown', handleKey);
      window.clearTimeout(timer);
    };
  }, [medicine, onCancel]);

  if (!medicine) return null;

  const displayName = medicine.name.trim() || 'this medicine';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-medicine-title"
    >
      <div
        className="absolute inset-0 bg-[#17221E]/45 backdrop-blur-[2px]"
        onClick={onCancel}
        aria-hidden="true"
      />

      <div className="animate-fade-in-up relative z-10 w-full max-w-sm rounded-2xl border border-[#DFE4E1] bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <h2
            id="delete-medicine-title"
            className="font-display text-2xl font-semibold tracking-[-0.015em] text-[#17221E]"
          >
            Delete this medicine?
          </h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close"
            className="flex min-h-[48px] min-w-[48px] -mr-2 -mt-2 shrink-0 items-center justify-center rounded-xl text-[#3E4A45] transition-colors hover:bg-[#F7F8F7] hover:text-[#17221E] focus-visible:outline-2 focus-visible:outline-[#0F5C4D] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-2 text-lg leading-relaxed text-[#3E4A45]">
          Remove <span className="font-semibold text-[#17221E]">{displayName}</span> from this prescription list?
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            className="min-h-[48px] rounded-xl border border-[#BFC9C4] bg-white px-5 py-2.5 text-lg font-medium text-[#17221E] transition-colors hover:bg-[#F7F8F7] focus-visible:outline-2 focus-visible:outline-[#0F5C4D] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="min-h-[48px] rounded-xl bg-[#9B2226] px-5 py-2.5 text-lg font-semibold text-white transition-colors hover:bg-[#7F1B1E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B2226] cursor-pointer"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

interface FieldProps {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  isUnclear: boolean;
  inputMode?: 'text' | 'numeric';
  onChange: (value: string) => void;
  inputRef?: (el: HTMLInputElement | null) => void;
}

function EditableField({
  id,
  label,
  value,
  placeholder,
  isUnclear,
  inputMode = 'text',
  onChange,
  inputRef,
}: FieldProps) {
  return (
    <div className="flex min-w-0 flex-col">
      <label
        htmlFor={id}
        className={`text-lg font-medium ${
          isUnclear ? 'text-[#7A4100]' : 'text-[#17221E]'
        }`}
      >
        {label}
      </label>
      <input
        ref={inputRef}
        id={id}
        type="text"
        inputMode={inputMode}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={isUnclear && value.trim().length === 0 ? true : undefined}
        className={`mt-1.5 min-h-[48px] w-full rounded-xl border px-3.5 py-2.5 text-lg transition-colors duration-150 focus:outline-none ${
          isUnclear
            ? 'border-[#D89B35] bg-[#FDF5E7] text-[#17221E] placeholder:text-[#7A4100]/75 focus:border-[#7A4100] focus:ring-2 focus:ring-[#7A4100]/20'
            : 'border-[#BFC9C4] bg-white text-[#17221E] placeholder:text-[#3E4A45]/70 focus:border-[#0F5C4D] focus:ring-2 focus:ring-[#0F5C4D]/20'
        } ${inputMode === 'numeric' ? 'tabular-nums' : ''}`}
      />
      {isUnclear ? (
        <p className="mt-1.5 flex items-start gap-2 text-lg font-medium leading-snug text-[#7A4100]">
          <AlertTriangle className="mt-1 h-5 w-5 shrink-0" aria-hidden="true" />
          <span>Check the paper or ask a pharmacist</span>
        </p>
      ) : null}
    </div>
  );
}

export function ConfirmView({
  medicines,
  followUpDate,
  isSample,
  previewUrl,
  onUpdateMedicine,
  onToggleChecked,
  onAddMedicine,
  onDeleteMedicine,
  onRetake,
  onMakeSchedule,
}: ConfirmViewProps) {
  const [pendingDelete, setPendingDelete] = useState<EditableMedicine | null>(null);
  const [pendingFocusId, setPendingFocusId] = useState<string | null>(null);
  const nameInputRefs = useRef<Map<string, HTMLInputElement>>(new Map());

  useEffect(() => {
    if (!pendingFocusId) return;
    const target = nameInputRefs.current.get(pendingFocusId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      target.focus();
      setPendingFocusId(null);
    }
  }, [pendingFocusId, medicines]);

  const checkedCount = medicines.filter((m) => m.checked).length;
  const allTicked = medicines.length > 0 && checkedCount === medicines.length;

  const handleAdd = () => {
    const newId = onAddMedicine();
    setPendingFocusId(newId);
  };

  const handleConfirmDelete = () => {
    if (pendingDelete) {
      onDeleteMedicine(pendingDelete.id);
      setPendingDelete(null);
    }
  };

  return (
    <section className="animate-fade-in-up mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="flex flex-col gap-2">
        {isSample ? (
          <p className="text-lg font-medium text-[#7A4100]">
            Sample prescription · Made-up data for preview
          </p>
        ) : null}

        <h1 className="font-display text-balance text-3xl font-semibold tracking-[-0.02em] text-[#17221E] sm:text-4xl">
          Confirm against the paper
        </h1>

        <p className="text-lg leading-relaxed text-[#3E4A45]">
          Check every card against your prescription, fill in anything marked unclear, and tick each box to continue.
        </p>
      </div>

      {/* Zoomable photo shown directly above editable cards */}
      <div className="mt-6">
        {previewUrl ? (
          <ZoomablePhoto
            src={previewUrl}
            alt="Prescription photo you can zoom and pan while checking each medicine"
          />
        ) : isSample ? (
          <div className="flex flex-col gap-2 rounded-2xl border border-[#DFE4E1] bg-white px-5 py-4 text-lg text-[#3E4A45] sm:flex-row sm:items-center sm:justify-between">
            <span>Sample mode — no prescription photo attached.</span>
            <button
              type="button"
              onClick={onRetake}
              className="min-h-[48px] shrink-0 whitespace-nowrap rounded-xl border border-[#BFC9C4] bg-white px-4 py-2 text-lg font-medium text-[#0F5C4D] hover:bg-[#EAF2F0] focus-visible:outline-2 focus-visible:outline-[#0F5C4D] cursor-pointer"
            >
              Scan a real photo
            </button>
          </div>
        ) : null}
      </div>

      {followUpDate ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DFE4E1] bg-white px-5 py-4">
          <div className="flex items-center gap-2.5 text-lg text-[#3E4A45]">
            <Calendar className="h-5 w-5 shrink-0 text-[#0F5C4D]" aria-hidden="true" />
            <span>Follow-up date as written</span>
          </div>
          <span className="tabular-nums text-lg font-semibold text-[#17221E]">
            {followUpDate}
          </span>
        </div>
      ) : null}

      <div className="mt-6 flex flex-col gap-5">
        {medicines.length === 0 ? (
          <div className="rounded-2xl border border-[#DFE4E1] bg-white p-6 text-center sm:p-8">
            <h2 className="font-display text-2xl font-semibold text-[#17221E]">
              No medicines left on this list
            </h2>
            <p className="mt-2 text-lg text-[#3E4A45]">
              Add a medicine manually or retake the prescription photo.
            </p>
            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleAdd}
                className="flex min-h-[52px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#0F5C4D] px-5 py-3 text-lg font-semibold text-white transition-colors hover:bg-[#0B483C] sm:w-auto cursor-pointer"
              >
                <Plus className="h-5 w-5" aria-hidden="true" />
                <span>Add medicine</span>
              </button>
              <button
                type="button"
                onClick={onRetake}
                className="flex min-h-[52px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#BFC9C4] bg-white px-5 py-3 text-lg font-medium text-[#17221E] transition-colors hover:bg-[#F7F8F7] sm:w-auto cursor-pointer"
              >
                <Camera className="h-5 w-5 text-[#3E4A45]" aria-hidden="true" />
                <span>Retake photo</span>
              </button>
            </div>
          </div>
        ) : (
          medicines.map((medicine, index) => {
            const unclearSet = new Set(medicine.unclear_fields);
            const missingUnclear = getMissingUnclearFields(medicine);
            const canTick = missingUnclear.length === 0;
            const checkboxId = `confirm-check-${medicine.id}`;

            return (
              <article
                key={medicine.id}
                className={`overflow-hidden rounded-2xl border bg-white transition-colors duration-150 ${
                  medicine.checked
                    ? 'border-[#0F5C4D]/55'
                    : unclearSet.size > 0
                      ? 'border-[#E0B566]'
                      : 'border-[#DFE4E1]'
                }`}
              >
                <div
                  className={`flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3 sm:px-6 ${
                    medicine.checked
                      ? 'border-[#0F5C4D]/25 bg-[#EAF2F0]/75'
                      : unclearSet.size > 0
                        ? 'border-[#E0B566] bg-[#FDF5E7]'
                        : 'border-[#EDF0EE] bg-white'
                  }`}
                >
                  <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-lg">
                    <span className="shrink-0 tabular-nums font-semibold text-[#17221E]">
                      Medicine {index + 1}
                    </span>
                    {medicine.checked ? (
                      <>
                        <span aria-hidden="true" className="text-[#0F5C4D]/50">
                          ·
                        </span>
                        <span className="inline-flex items-center gap-1 font-medium text-[#0F5C4D]">
                          <Check className="h-5 w-5 shrink-0" aria-hidden="true" />
                          <span>Checked</span>
                        </span>
                      </>
                    ) : missingUnclear.length > 0 ? (
                      <>
                        <span aria-hidden="true" className="text-[#7A4100]/50">
                          ·
                        </span>
                        <span className="font-medium text-[#7A4100]">
                          Needs check
                        </span>
                      </>
                    ) : null}
                  </div>

                  <button
                    type="button"
                    onClick={() => setPendingDelete(medicine)}
                    aria-label={`Delete medicine ${index + 1}${medicine.name ? ` (${medicine.name})` : ''}`}
                    className="flex min-h-[48px] shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-lg font-medium text-[#3E4A45] transition-colors hover:bg-[#FBEFEF] hover:text-[#9B2226] focus-visible:outline-2 focus-visible:outline-[#9B2226] cursor-pointer"
                  >
                    <Trash2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 sm:p-6">
                  <div className="sm:col-span-2">
                    <EditableField
                      id={`med-name-${medicine.id}`}
                      label="Medicine name"
                      value={medicine.name}
                      placeholder="Not written"
                      isUnclear={unclearSet.has('name')}
                      onChange={(val) => onUpdateMedicine(medicine.id, 'name', val)}
                      inputRef={(el) => {
                        if (el) {
                          nameInputRefs.current.set(medicine.id, el);
                        } else {
                          nameInputRefs.current.delete(medicine.id);
                        }
                      }}
                    />
                  </div>

                  <EditableField
                    id={`med-strength-${medicine.id}`}
                    label="Strength"
                    value={medicine.strength}
                    placeholder="e.g. 500 mg"
                    isUnclear={unclearSet.has('strength')}
                    onChange={(val) => onUpdateMedicine(medicine.id, 'strength', val)}
                  />

                  <EditableField
                    id={`med-dose-${medicine.id}`}
                    label="Dose"
                    value={medicine.dose}
                    placeholder="e.g. 1 tab"
                    isUnclear={unclearSet.has('dose')}
                    onChange={(val) => onUpdateMedicine(medicine.id, 'dose', val)}
                  />

                  <EditableField
                    id={`med-frequency-${medicine.id}`}
                    label="Frequency as written"
                    value={medicine.frequency_as_written}
                    placeholder="e.g. 1-0-1 or OD"
                    isUnclear={unclearSet.has('frequency_as_written')}
                    onChange={(val) =>
                      onUpdateMedicine(medicine.id, 'frequency_as_written', val)
                    }
                  />

                  <EditableField
                    id={`med-food-${medicine.id}`}
                    label="Food"
                    value={medicine.food}
                    placeholder="e.g. After food"
                    isUnclear={unclearSet.has('food')}
                    onChange={(val) => onUpdateMedicine(medicine.id, 'food', val)}
                  />

                  <EditableField
                    id={`med-duration-${medicine.id}`}
                    label="Duration (days)"
                    value={medicine.duration_days}
                    placeholder="Number of days"
                    inputMode="numeric"
                    isUnclear={unclearSet.has('duration_days')}
                    onChange={(val) => {
                      const digitsOnly = val.replace(/\D/g, '');
                      onUpdateMedicine(medicine.id, 'duration_days', digitsOnly);
                    }}
                  />
                </div>

                <div className="border-t border-[#EDF0EE] px-5 py-4 sm:px-6">
                  <label
                    htmlFor={checkboxId}
                    className={`flex min-h-[48px] items-center gap-3 select-none ${
                      canTick ? 'cursor-pointer' : 'cursor-not-allowed opacity-75'
                    }`}
                  >
                    <input
                      id={checkboxId}
                      type="checkbox"
                      checked={medicine.checked}
                      disabled={!canTick}
                      onChange={() => onToggleChecked(medicine.id)}
                      className="h-6 w-6 shrink-0 rounded border-[#BFC9C4] accent-[#0F5C4D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] disabled:cursor-not-allowed"
                    />
                    <span className="text-lg font-medium text-[#17221E]">
                      I checked this against the paper
                    </span>
                  </label>

                  {!canTick ? (
                    <p className="mt-1.5 pl-9 text-lg font-medium leading-snug text-[#7A4100]">
                      Fill in {formatMissingFields(missingUnclear)} before ticking this card.
                    </p>
                  ) : null}
                </div>
              </article>
            );
          })
        )}

        {medicines.length > 0 ? (
          <div>
            <button
              type="button"
              onClick={handleAdd}
              className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#8EA199] bg-white px-5 py-3 text-lg font-medium text-[#0F5C4D] transition-colors hover:border-[#0F5C4D] hover:bg-[#EAF2F0]/60 focus-visible:outline-2 focus-visible:outline-[#0F5C4D] cursor-pointer"
            >
              <Plus className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>Add medicine</span>
            </button>
          </div>
        ) : null}
      </div>

      {/* Primary confirmation action */}
      <div className="mt-8 flex flex-col gap-3 border-t border-[#DFE4E1] pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="tabular-nums text-lg text-[#3E4A45]">
          {medicines.length === 0
            ? 'Add at least one medicine to continue.'
            : allTicked
              ? `All ${medicines.length} ${medicines.length === 1 ? 'card' : 'cards'} checked.`
              : `${checkedCount} of ${medicines.length} checked — tick every card to continue.`}
        </p>

        <button
          type="button"
          disabled={!allTicked}
          onClick={onMakeSchedule}
          className="flex min-h-[56px] w-full items-center justify-center whitespace-nowrap rounded-xl bg-[#0F5C4D] px-7 py-3.5 text-lg font-semibold text-white transition-all duration-150 hover:bg-[#0B483C] active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-[#DFE4E1] disabled:text-[#3E4A45] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] sm:w-auto cursor-pointer"
        >
          Make my schedule
        </button>
      </div>

      <ConfirmDeleteDialog
        medicine={pendingDelete}
        onCancel={() => setPendingDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </section>
  );
}
