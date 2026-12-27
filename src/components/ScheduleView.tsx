import {
  AlertTriangle,
  Calendar,
  Camera,
  Check,
  Clock,
  Moon,
  Sun,
  Sunrise,
} from 'lucide-react';
import type { ScheduleMedicineItem, ScheduleSlot } from '../scheduleLogic';

interface ScheduleViewProps {
  items: ScheduleMedicineItem[];
  followUpDate: string | null;
  isSample: boolean;
  onToggleSlot: (id: string, slot: ScheduleSlot) => void;
  onToggleConfirmMeaning: (id: string) => void;
  onBackToConfirm: () => void;
  onScanAnother: () => void;
}

const SLOT_OPTIONS: Array<{ key: ScheduleSlot; label: string }> = [
  { key: 'morning', label: 'Morning' },
  { key: 'afternoon', label: 'Afternoon' },
  { key: 'night', label: 'Night' },
  { key: 'as_needed', label: 'As needed' },
];

const TIME_SECTIONS: Array<{
  key: ScheduleSlot;
  title: string;
  emptyText: string;
  Icon: typeof Sunrise;
}> = [
  {
    key: 'morning',
    title: 'Morning',
    emptyText: 'No medicines selected for Morning.',
    Icon: Sunrise,
  },
  {
    key: 'afternoon',
    title: 'Afternoon',
    emptyText: 'No medicines selected for Afternoon.',
    Icon: Sun,
  },
  {
    key: 'night',
    title: 'Night',
    emptyText: 'No medicines selected for Night.',
    Icon: Moon,
  },
];

function displayValue(value: string): string {
  return value.trim().length > 0 ? value.trim() : 'Not written';
}

function displayDuration(days: number | null): string {
  if (days === null) return 'Not written';
  return `${days} ${days === 1 ? 'day' : 'days'}`;
}

function ScheduleSectionCard({
  item,
  slot,
  followUpDate,
}: {
  item: ScheduleMedicineItem;
  slot: ScheduleSlot;
  followUpDate: string | null;
}) {
  const { medicine, matchedRule, meaningConfirmed } = item;
  const strengthText = displayValue(medicine.strength);
  const doseText = displayValue(medicine.dose);
  const foodText = displayValue(medicine.food);
  const durationText = displayDuration(medicine.duration_days);
  const followUpText = followUpDate && followUpDate.trim().length > 0 ? followUpDate.trim() : 'Not written';
  const freqText = displayValue(medicine.frequency_as_written);
  const nameText = displayValue(medicine.name);

  const showBedtimeNote = slot === 'night' && matchedRule?.nightLabel;
  const needsMeaningConfirmation = matchedRule !== null && !meaningConfirmed;

  return (
    <article
      className={`overflow-hidden rounded-2xl border bg-white ${
        needsMeaningConfirmation ? 'border-[#ECD4A7]' : 'border-[#DFE4E1]'
      }`}
    >
      <div className="flex flex-col gap-1 border-b border-[#EDF0EE] px-5 py-4 sm:px-6">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h4 className="text-lg font-semibold leading-snug text-[#17221E]">
            {nameText}
          </h4>
          {showBedtimeNote ? (
            <span className="text-xs font-medium text-[#0F5C4D]">
              {matchedRule.nightLabel}
            </span>
          ) : null}
        </div>

        {needsMeaningConfirmation ? (
          <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-[#8C4E00]">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Confirm the meaning of {matchedRule.code} above.</span>
          </p>
        ) : null}
      </div>

      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 px-5 py-4 text-sm sm:grid-cols-3 sm:px-6">
        <div>
          <dt className="text-xs text-[#52605B]">Strength</dt>
          <dd
            className={`mt-1 tabular-nums ${
              strengthText === 'Not written' ? 'text-[#52605B]' : 'font-medium text-[#17221E]'
            }`}
          >
            {strengthText}
          </dd>
        </div>

        <div>
          <dt className="text-xs text-[#52605B]">Dose</dt>
          <dd
            className={`mt-1 tabular-nums ${
              doseText === 'Not written' ? 'text-[#52605B]' : 'font-medium text-[#17221E]'
            }`}
          >
            {doseText}
          </dd>
        </div>

        <div>
          <dt className="text-xs text-[#52605B]">Food</dt>
          <dd
            className={`mt-1 ${
              foodText === 'Not written' ? 'text-[#52605B]' : 'font-medium text-[#17221E]'
            }`}
          >
            {foodText}
          </dd>
        </div>

        <div>
          <dt className="text-xs text-[#52605B]">Duration</dt>
          <dd
            className={`mt-1 tabular-nums ${
              durationText === 'Not written' ? 'text-[#52605B]' : 'font-medium text-[#17221E]'
            }`}
          >
            {durationText}
          </dd>
        </div>

        <div>
          <dt className="text-xs text-[#52605B]">Written as</dt>
          <dd
            className={`mt-1 tabular-nums ${
              freqText === 'Not written' ? 'text-[#52605B]' : 'font-medium text-[#17221E]'
            }`}
          >
            {freqText}
          </dd>
        </div>

        <div>
          <dt className="text-xs text-[#52605B]">Follow-up date</dt>
          <dd
            className={`mt-1 tabular-nums ${
              followUpText === 'Not written' ? 'text-[#52605B]' : 'font-medium text-[#17221E]'
            }`}
          >
            {followUpText}
          </dd>
        </div>
      </dl>
    </article>
  );
}

export function ScheduleView({
  items,
  followUpDate,
  isSample,
  onToggleSlot,
  onToggleConfirmMeaning,
  onBackToConfirm,
  onScanAnother,
}: ScheduleViewProps) {
  const followUpText =
    followUpDate && followUpDate.trim().length > 0 ? followUpDate.trim() : 'Not written';

  const unassignedItems = items.filter((item) => item.selectedSlots.length === 0);
  const asNeededItems = items.filter((item) => item.selectedSlots.includes('as_needed'));
  const unconfirmedMatchesCount = items.filter(
    (item) => item.matchedRule !== null && !item.meaningConfirmed
  ).length;

  return (
    <section className="animate-fade-in-up mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="flex flex-col gap-2">
        {isSample ? (
          <p className="text-xs font-medium text-[#8C4E00]">
            Sample prescription · Made-up data for preview
          </p>
        ) : (
          <p className="text-xs font-medium text-[#0F5C4D]">
            Built from your confirmed prescription
          </p>
        )}

        <h1 className="font-display text-balance text-3xl font-semibold tracking-[-0.02em] text-[#17221E] sm:text-4xl">
          Your daily schedule
        </h1>

        <p className="text-sm leading-relaxed text-[#52605B] sm:text-base">
          Choose Morning, Afternoon, Night, or As needed for each medicine. Exact codes (OD, BD, TDS, HS, SOS) are shown with their meaning for you to confirm.
        </p>
      </div>

      {/* Confirmed follow-up date */}
      <div className="mt-6 flex items-center justify-between gap-4 rounded-2xl border border-[#DFE4E1] bg-white px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <Calendar className="h-5 w-5 shrink-0 text-[#0F5C4D]" aria-hidden="true" />
          <span className="text-sm text-[#52605B]">Follow-up date</span>
        </div>
        <span
          className={`tabular-nums text-sm ${
            followUpText === 'Not written' ? 'text-[#52605B]' : 'font-semibold text-[#17221E]'
          }`}
        >
          {followUpText}
        </span>
      </div>

      {/* Medicine slot selection */}
      <div className="mt-9">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-2xl font-semibold tracking-[-0.015em] text-[#17221E]">
            Choose times
          </h2>
          <p className="tabular-nums text-xs text-[#52605B]">
            {items.length} {items.length === 1 ? 'medicine' : 'medicines'}
            {unconfirmedMatchesCount > 0
              ? ` · ${unconfirmedMatchesCount} meaning${unconfirmedMatchesCount === 1 ? '' : 's'} to confirm`
              : ''}
          </p>
        </div>

        <div className="mt-4 flex flex-col gap-4">
          {items.map((item) => {
            const { medicine, matchedRule, selectedSlots, meaningConfirmed } = item;
            const nameText = displayValue(medicine.name);
            const strengthText = displayValue(medicine.strength);
            const freqText = displayValue(medicine.frequency_as_written);
            const confirmCheckboxId = `confirm-meaning-${item.id}`;
            const canConfirmMeaning = selectedSlots.length > 0;

            return (
              <article
                key={item.id}
                className="overflow-hidden rounded-2xl border border-[#DFE4E1] bg-white p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="text-base font-semibold text-[#17221E] sm:text-lg">
                    {nameText}
                  </h3>
                  <span
                    className={`tabular-nums text-sm ${
                      strengthText === 'Not written' ? 'text-[#52605B]' : 'font-medium text-[#52605B]'
                    }`}
                  >
                    {strengthText}
                  </span>
                </div>

                <p className="mt-1 text-sm text-[#52605B]">
                  Frequency as written:{' '}
                  <span className="tabular-nums font-medium text-[#17221E]">
                    {freqText}
                  </span>
                </p>

                {matchedRule ? (
                  <div
                    className={`mt-4 rounded-xl border px-4 py-3 ${
                      meaningConfirmed
                        ? 'border-[#0F5C4D]/25 bg-[#EAF2F0]/65'
                        : 'border-[#ECD4A7] bg-[#FDF5E7]'
                    }`}
                  >
                    <p
                      className={`text-sm ${
                        meaningConfirmed ? 'text-[#0F5C4D]' : 'text-[#8C4E00]'
                      }`}
                    >
                      <span className="font-semibold">{matchedRule.code}:</span>{' '}
                      {matchedRule.meaning}
                    </p>

                    <label
                      htmlFor={confirmCheckboxId}
                      className={`mt-2 flex min-h-[44px] items-center gap-3 select-none ${
                        canConfirmMeaning ? 'cursor-pointer' : 'cursor-not-allowed opacity-70'
                      }`}
                    >
                      <input
                        id={confirmCheckboxId}
                        type="checkbox"
                        checked={meaningConfirmed}
                        disabled={!canConfirmMeaning}
                        onChange={() => onToggleConfirmMeaning(item.id)}
                        className="h-5 w-5 shrink-0 rounded border-[#DFE4E1] accent-[#0F5C4D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] disabled:cursor-not-allowed"
                      />
                      <span className="flex items-center gap-1.5 text-sm font-medium text-[#17221E]">
                        {meaningConfirmed ? (
                          <Check className="h-4 w-4 shrink-0 text-[#0F5C4D]" aria-hidden="true" />
                        ) : null}
                        <span>I confirm this timing</span>
                      </span>
                    </label>

                    {!canConfirmMeaning ? (
                      <p className="pl-8 text-xs font-medium text-[#8C4E00]">
                        Pick Morning, Afternoon, or Night below first.
                      </p>
                    ) : null}
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-[#52605B]">
                    Nothing pre-selected for this text. Please choose the time(s) below.
                  </p>
                )}

                <div
                  className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4"
                  role="group"
                  aria-label={`Time options for ${nameText}`}
                >
                  {SLOT_OPTIONS.map((option) => {
                    const active = selectedSlots.includes(option.key);
                    return (
                      <button
                        key={option.key}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onToggleSlot(item.id, option.key)}
                        className={`flex min-h-[46px] items-center justify-center whitespace-nowrap rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] cursor-pointer ${
                          active
                            ? 'border-[#0F5C4D] bg-[#0F5C4D] text-white'
                            : 'border-[#DFE4E1] bg-white text-[#17221E] hover:bg-[#F7F8F7]'
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Notice if any medicines have no selected slot yet */}
      {unassignedItems.length > 0 ? (
        <div className="mt-8 rounded-2xl border border-[#ECD4A7] bg-[#FDF5E7] px-5 py-4 sm:px-6">
          <p className="flex items-start gap-2 text-sm font-medium text-[#8C4E00]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Not placed in the schedule yet:{' '}
              {unassignedItems.map((item) => displayValue(item.medicine.name)).join(', ')}. Choose a time above so nothing is missed.
            </span>
          </p>
        </div>
      ) : null}

      {/* Three large time sections */}
      <div className="mt-10 flex flex-col gap-8">
        {TIME_SECTIONS.map(({ key, title, emptyText, Icon }) => {
          const sectionItems = items.filter((item) => item.selectedSlots.includes(key));
          return (
            <section
              key={key}
              aria-labelledby={`schedule-section-${key}`}
              className="border-t border-[#DFE4E1] pt-6"
            >
              <div className="flex items-baseline justify-between gap-4">
                <h2
                  id={`schedule-section-${key}`}
                  className="font-display flex items-center gap-3 text-2xl font-semibold tracking-[-0.015em] text-[#17221E] sm:text-3xl"
                >
                  <Icon className="h-6 w-6 shrink-0 text-[#0F5C4D]" aria-hidden="true" />
                  <span>{title}</span>
                </h2>
                <span className="tabular-nums text-sm text-[#52605B]">
                  {sectionItems.length} {sectionItems.length === 1 ? 'medicine' : 'medicines'}
                </span>
              </div>

              <div className="mt-4 flex flex-col gap-4">
                {sectionItems.length === 0 ? (
                  <p className="rounded-2xl border border-[#DFE4E1] bg-white/70 px-5 py-5 text-sm text-[#52605B]">
                    {emptyText}
                  </p>
                ) : (
                  sectionItems.map((item) => (
                    <ScheduleSectionCard
                      key={`${key}-${item.id}`}
                      item={item}
                      slot={key}
                      followUpDate={followUpDate}
                    />
                  ))
                )}
              </div>
            </section>
          );
        })}

        {/* Separate "As needed" section */}
        <section
          aria-labelledby="schedule-section-as-needed"
          className="mt-2 rounded-2xl border border-[#DFE4E1] bg-[#EEF2F0]/65 p-5 sm:p-6"
        >
          <div className="flex items-baseline justify-between gap-4">
            <h2
              id="schedule-section-as-needed"
              className="font-display flex items-center gap-3 text-2xl font-semibold tracking-[-0.015em] text-[#17221E] sm:text-3xl"
            >
              <Clock className="h-6 w-6 shrink-0 text-[#0F5C4D]" aria-hidden="true" />
              <span>As needed</span>
            </h2>
            <span className="tabular-nums text-sm text-[#52605B]">
              {asNeededItems.length} {asNeededItems.length === 1 ? 'medicine' : 'medicines'}
            </span>
          </div>

          <p className="mt-1 text-sm text-[#52605B]">
            Only take as directed by your doctor or pharmacist.
          </p>

          <div className="mt-4 flex flex-col gap-4">
            {asNeededItems.length === 0 ? (
              <p className="rounded-2xl border border-[#DFE4E1] bg-white px-5 py-5 text-sm text-[#52605B]">
                No medicines selected for As needed.
              </p>
            ) : (
              asNeededItems.map((item) => (
                <ScheduleSectionCard
                  key={`as-needed-${item.id}`}
                  item={item}
                  slot="as_needed"
                  followUpDate={followUpDate}
                />
              ))
            )}
          </div>
        </section>
      </div>

      {/* Navigation actions */}
      <div className="mt-10 flex flex-col gap-3 border-t border-[#DFE4E1] pt-6 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={onBackToConfirm}
          className="flex min-h-[54px] w-full items-center justify-center whitespace-nowrap rounded-xl border border-[#DFE4E1] bg-white px-6 py-3.5 text-base font-medium text-[#17221E] transition-colors duration-150 hover:bg-[#F1F4F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] sm:w-auto cursor-pointer"
        >
          Back to confirm
        </button>

        <button
          type="button"
          onClick={onScanAnother}
          className="flex min-h-[54px] w-full items-center justify-center gap-2.5 whitespace-nowrap rounded-xl bg-[#0F5C4D] px-6 py-3.5 text-base font-semibold text-white transition-colors duration-150 hover:bg-[#0B483C] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] sm:w-auto cursor-pointer"
        >
          <Camera className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>Scan another parcha</span>
        </button>
      </div>
    </section>
  );
}
