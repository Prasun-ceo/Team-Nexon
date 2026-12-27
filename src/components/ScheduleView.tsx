import { useMemo } from 'react';
import {
  AlertTriangle,
  Calendar,
  Check,
  Clock,
  Moon,
  RotateCcw,
  Sun,
  Sunrise,
} from 'lucide-react';
import {
  buildHinglishScript,
  type ScheduleMedicineItem,
  type ScheduleSlot,
} from '../scheduleLogic';
import { ListenPanel } from './ListenPanel';
import { RemindersPanel } from './RemindersPanel';

interface ScheduleViewProps {
  items: ScheduleMedicineItem[];
  followUpDate: string | null;
  isSample: boolean;
  onToggleSlot: (id: string, slot: ScheduleSlot) => void;
  onToggleConfirmMeaning: (id: string) => void;
  onBackToConfirm: () => void;
  onStartAgain: () => void;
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
  const followUpText =
    followUpDate && followUpDate.trim().length > 0 ? followUpDate.trim() : 'Not written';
  const freqText = displayValue(medicine.frequency_as_written);
  const nameText = displayValue(medicine.name);

  const showBedtimeNote = slot === 'night' && matchedRule?.nightLabel;
  const needsMeaningConfirmation = matchedRule !== null && !meaningConfirmed;

  return (
    <article
      className={`overflow-hidden rounded-2xl border bg-white ${
        needsMeaningConfirmation ? 'border-[#E0B566]' : 'border-[#DFE4E1]'
      }`}
    >
      <div className="flex flex-col gap-1 border-b border-[#EDF0EE] px-5 py-4 sm:px-6">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h4 className="min-w-0 break-words text-xl font-semibold leading-snug text-[#17221E]">
            {nameText}
          </h4>
          {showBedtimeNote ? (
            <span className="text-lg font-medium text-[#0F5C4D]">
              {matchedRule.nightLabel}
            </span>
          ) : null}
        </div>

        {needsMeaningConfirmation ? (
          <p className="mt-1 flex items-start gap-2 text-lg font-medium text-[#7A4100]">
            <AlertTriangle className="mt-1 h-5 w-5 shrink-0" aria-hidden="true" />
            <span>Confirm the meaning of {matchedRule.code} above.</span>
          </p>
        ) : null}
      </div>

      <dl className="grid grid-cols-1 gap-x-6 gap-y-4 px-5 py-4 text-lg sm:grid-cols-2 sm:px-6 lg:grid-cols-3">
        <div className="min-w-0">
          <dt className="text-[#3E4A45]">Strength</dt>
          <dd
            className={`mt-0.5 break-words tabular-nums ${
              strengthText === 'Not written' ? 'text-[#3E4A45]' : 'font-semibold text-[#17221E]'
            }`}
          >
            {strengthText}
          </dd>
        </div>

        <div className="min-w-0">
          <dt className="text-[#3E4A45]">Dose</dt>
          <dd
            className={`mt-0.5 break-words tabular-nums ${
              doseText === 'Not written' ? 'text-[#3E4A45]' : 'font-semibold text-[#17221E]'
            }`}
          >
            {doseText}
          </dd>
        </div>

        <div className="min-w-0">
          <dt className="text-[#3E4A45]">Food</dt>
          <dd
            className={`mt-0.5 break-words ${
              foodText === 'Not written' ? 'text-[#3E4A45]' : 'font-semibold text-[#17221E]'
            }`}
          >
            {foodText}
          </dd>
        </div>

        <div className="min-w-0">
          <dt className="text-[#3E4A45]">Duration</dt>
          <dd
            className={`mt-0.5 tabular-nums ${
              durationText === 'Not written' ? 'text-[#3E4A45]' : 'font-semibold text-[#17221E]'
            }`}
          >
            {durationText}
          </dd>
        </div>

        <div className="min-w-0">
          <dt className="text-[#3E4A45]">Written as</dt>
          <dd
            className={`mt-0.5 break-words tabular-nums ${
              freqText === 'Not written' ? 'text-[#3E4A45]' : 'font-semibold text-[#17221E]'
            }`}
          >
            {freqText}
          </dd>
        </div>

        <div className="min-w-0">
          <dt className="text-[#3E4A45]">Follow-up date</dt>
          <dd
            className={`mt-0.5 break-words tabular-nums ${
              followUpText === 'Not written' ? 'text-[#3E4A45]' : 'font-semibold text-[#17221E]'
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
  onStartAgain,
}: ScheduleViewProps) {
  const followUpText =
    followUpDate && followUpDate.trim().length > 0 ? followUpDate.trim() : 'Not written';

  const { text: hinglishScript, truncated: scriptTruncated } = useMemo(
    () => buildHinglishScript(items, followUpDate),
    [items, followUpDate]
  );

  const unassignedItems = items.filter((item) => item.selectedSlots.length === 0);
  const asNeededItems = items.filter((item) => item.selectedSlots.includes('as_needed'));
  const unconfirmedMatchesCount = items.filter(
    (item) => item.matchedRule !== null && !item.meaningConfirmed
  ).length;

  return (
    <section className="animate-fade-in-up mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="flex flex-col gap-2">
        {isSample ? (
          <p className="text-lg font-medium text-[#7A4100]">
            Sample prescription · Made-up data for preview
          </p>
        ) : (
          <p className="text-lg font-medium text-[#0F5C4D]">
            Built from your confirmed prescription
          </p>
        )}

        <h1 className="font-display text-balance text-3xl font-semibold tracking-[-0.02em] text-[#17221E] sm:text-4xl">
          Your daily schedule
        </h1>

        <p className="text-lg leading-relaxed text-[#3E4A45]">
          Choose Morning, Afternoon, Night, or As needed for each medicine. Exact codes (OD, BD, TDS, HS, SOS) are shown with their meaning for you to confirm.
        </p>
      </div>

      {/* Confirmed follow-up date */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DFE4E1] bg-white px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <Calendar className="h-5 w-5 shrink-0 text-[#0F5C4D]" aria-hidden="true" />
          <span className="text-lg text-[#3E4A45]">Follow-up date</span>
        </div>
        <span
          className={`tabular-nums text-lg ${
            followUpText === 'Not written' ? 'text-[#3E4A45]' : 'font-semibold text-[#17221E]'
          }`}
        >
          {followUpText}
        </span>
      </div>

      {/* Hinglish readback audio panel */}
      <div className="mt-5">
        <ListenPanel script={hinglishScript} truncated={scriptTruncated} />
      </div>

      {/* Medicine slot selection */}
      <div className="mt-9">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-2xl font-semibold tracking-[-0.015em] text-[#17221E]">
            Choose times
          </h2>
          <p className="tabular-nums text-lg text-[#3E4A45]">
            {items.length} {items.length === 1 ? 'medicine' : 'medicines'}
            {unconfirmedMatchesCount > 0
              ? ` · ${unconfirmedMatchesCount} to confirm`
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
                  <h3 className="min-w-0 break-words text-xl font-semibold text-[#17221E]">
                    {nameText}
                  </h3>
                  <span
                    className={`tabular-nums text-lg ${
                      strengthText === 'Not written' ? 'text-[#3E4A45]' : 'font-medium text-[#3E4A45]'
                    }`}
                  >
                    {strengthText}
                  </span>
                </div>

                <p className="mt-1 text-lg text-[#3E4A45]">
                  Frequency as written:{' '}
                  <span className="tabular-nums font-semibold text-[#17221E]">
                    {freqText}
                  </span>
                </p>

                {matchedRule ? (
                  <div
                    className={`mt-4 rounded-xl border px-4 py-3.5 ${
                      meaningConfirmed
                        ? 'border-[#0F5C4D]/35 bg-[#EAF2F0]'
                        : 'border-[#E0B566] bg-[#FDF5E7]'
                    }`}
                  >
                    <p
                      className={`text-lg leading-snug ${
                        meaningConfirmed ? 'text-[#0F5C4D]' : 'text-[#7A4100]'
                      }`}
                    >
                      <span className="font-semibold">{matchedRule.code}:</span>{' '}
                      {matchedRule.meaning}
                    </p>

                    <label
                      htmlFor={confirmCheckboxId}
                      className={`mt-2 flex min-h-[48px] items-center gap-3 select-none ${
                        canConfirmMeaning ? 'cursor-pointer' : 'cursor-not-allowed opacity-75'
                      }`}
                    >
                      <input
                        id={confirmCheckboxId}
                        type="checkbox"
                        checked={meaningConfirmed}
                        disabled={!canConfirmMeaning}
                        onChange={() => onToggleConfirmMeaning(item.id)}
                        className="h-6 w-6 shrink-0 rounded border-[#BFC9C4] accent-[#0F5C4D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] disabled:cursor-not-allowed"
                      />
                      <span className="flex items-center gap-1.5 text-lg font-medium text-[#17221E]">
                        {meaningConfirmed ? (
                          <Check className="h-5 w-5 shrink-0 text-[#0F5C4D]" aria-hidden="true" />
                        ) : null}
                        <span>I confirm this timing</span>
                      </span>
                    </label>

                    {!canConfirmMeaning ? (
                      <p className="pl-9 text-lg font-medium text-[#7A4100]">
                        Pick Morning, Afternoon, or Night below first.
                      </p>
                    ) : null}
                  </div>
                ) : (
                  <p className="mt-3 text-lg text-[#3E4A45]">
                    Nothing pre-selected for this text. Please choose the time(s) below.
                  </p>
                )}

                <div
                  className="mt-4 grid grid-cols-1 gap-2.5 min-[380px]:grid-cols-2 sm:grid-cols-4"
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
                        className={`flex min-h-[48px] items-center justify-center whitespace-nowrap rounded-xl border px-3 py-2.5 text-lg font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] cursor-pointer ${
                          active
                            ? 'border-[#0F5C4D] bg-[#0F5C4D] text-white'
                            : 'border-[#BFC9C4] bg-white text-[#17221E] hover:bg-[#F7F8F7]'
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
        <div className="mt-8 rounded-2xl border border-[#E0B566] bg-[#FDF5E7] px-5 py-4 sm:px-6">
          <p className="flex items-start gap-2 text-lg font-medium leading-snug text-[#7A4100]">
            <AlertTriangle className="mt-1 h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="min-w-0 break-words">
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
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h2
                  id={`schedule-section-${key}`}
                  className="font-display flex items-center gap-3 text-2xl font-semibold tracking-[-0.015em] text-[#17221E] sm:text-3xl"
                >
                  <Icon className="h-6 w-6 shrink-0 text-[#0F5C4D]" aria-hidden="true" />
                  <span>{title}</span>
                </h2>
                <span className="tabular-nums text-lg text-[#3E4A45]">
                  {sectionItems.length} {sectionItems.length === 1 ? 'medicine' : 'medicines'}
                </span>
              </div>

              <div className="mt-4 flex flex-col gap-4">
                {sectionItems.length === 0 ? (
                  <p className="rounded-2xl border border-[#DFE4E1] bg-white px-5 py-5 text-lg text-[#3E4A45]">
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
          className="mt-2 rounded-2xl border border-[#DFE4E1] bg-[#EEF2F0] p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2
              id="schedule-section-as-needed"
              className="font-display flex items-center gap-3 text-2xl font-semibold tracking-[-0.015em] text-[#17221E] sm:text-3xl"
            >
              <Clock className="h-6 w-6 shrink-0 text-[#0F5C4D]" aria-hidden="true" />
              <span>As needed</span>
            </h2>
            <span className="tabular-nums text-lg text-[#3E4A45]">
              {asNeededItems.length} {asNeededItems.length === 1 ? 'medicine' : 'medicines'}
            </span>
          </div>

          <p className="mt-1 text-lg text-[#3E4A45]">
            Only take as directed by your doctor or pharmacist.
          </p>

          <div className="mt-4 flex flex-col gap-4">
            {asNeededItems.length === 0 ? (
              <p className="rounded-2xl border border-[#DFE4E1] bg-white px-5 py-5 text-lg text-[#3E4A45]">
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

      {/* Calendar reminders (.ics download) */}
      <div className="mt-10">
        <RemindersPanel items={items} followUpDate={followUpDate} />
      </div>

      {/* Navigation actions */}
      <div className="mt-10 flex flex-col gap-3 border-t border-[#DFE4E1] pt-6 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={onBackToConfirm}
          className="flex min-h-[54px] w-full items-center justify-center whitespace-nowrap rounded-xl border border-[#BFC9C4] bg-white px-6 py-3.5 text-lg font-medium text-[#17221E] transition-colors duration-150 hover:bg-[#F1F4F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] sm:w-auto cursor-pointer"
        >
          Back to confirm
        </button>

        <button
          type="button"
          onClick={onStartAgain}
          className="flex min-h-[54px] w-full items-center justify-center gap-2.5 whitespace-nowrap rounded-xl bg-[#0F5C4D] px-6 py-3.5 text-lg font-semibold text-white transition-colors duration-150 hover:bg-[#0B483C] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] sm:w-auto cursor-pointer"
        >
          <RotateCcw className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>Start again</span>
        </button>
      </div>
    </section>
  );
}
