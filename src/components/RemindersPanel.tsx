import { useMemo, useState } from 'react';
import { AlertTriangle, CalendarPlus, Check } from 'lucide-react';
import {
  generateRemindersIcs,
  getItemsNeedingEndDate,
  getScheduledItems,
  getTodayInKolkata,
  inclusiveDayCount,
  isValidIsoDate,
  isValidTime,
  parseFollowUpDate,
} from '../icsGenerator';
import type { ScheduleMedicineItem } from '../scheduleLogic';

interface RemindersPanelProps {
  items: ScheduleMedicineItem[];
  followUpDate: string | null;
}

export function RemindersPanel({ items, followUpDate }: RemindersPanelProps) {
  const [startDate, setStartDate] = useState<string>(() => getTodayInKolkata());
  const [morningTime, setMorningTime] = useState('08:00');
  const [afternoonTime, setAfternoonTime] = useState('13:00');
  const [nightTime, setNightTime] = useState('21:00');
  const [customEndDates, setCustomEndDates] = useState<Record<string, string>>({});
  const [downloadedMessage, setDownloadedMessage] = useState<string | null>(null);

  const scheduledItems = useMemo(() => getScheduledItems(items), [items]);
  const itemsNeedingEndDate = useMemo(() => getItemsNeedingEndDate(items), [items]);
  const parsedFollowUp = useMemo(() => parseFollowUpDate(followUpDate), [followUpDate]);

  const missingEndDateItems = itemsNeedingEndDate.filter((item) => {
    const endDate = customEndDates[item.id] ?? '';
    return inclusiveDayCount(startDate, endDate) === null;
  });

  const timesValid =
    isValidTime(morningTime) && isValidTime(afternoonTime) && isValidTime(nightTime);
  const startDateValid = isValidIsoDate(startDate);
  const hasAnyCalendarEvent = scheduledItems.length > 0 || parsedFollowUp !== null;

  const canDownload =
    hasAnyCalendarEvent &&
    startDateValid &&
    timesValid &&
    missingEndDateItems.length === 0;

  const handleEndDateChange = (id: string, value: string) => {
    setDownloadedMessage(null);
    setCustomEndDates((prev) => ({ ...prev, [id]: value }));
  };

  const handleDownload = () => {
    if (!canDownload) return;
    setDownloadedMessage(null);

    try {
      const result = generateRemindersIcs(items, followUpDate, {
        startDate,
        times: {
          morning: morningTime,
          afternoon: afternoonTime,
          night: nightTime,
        },
        customEndDates,
      });

      if (result.eventCount === 0) {
        setDownloadedMessage('No reminders to download yet.');
        return;
      }

      const blob = new Blob([result.icsContent], {
        type: 'text/calendar;charset=utf-8',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `parcha-saathi-reminders-${startDate}.ics`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);

      setDownloadedMessage(
        `Downloaded ${result.eventCount} calendar ${result.eventCount === 1 ? 'event' : 'events'} (IST).`
      );
    } catch {
      setDownloadedMessage('Please enter a valid start date and end date first.');
    }
  };

  const unparsedFollowUp =
    followUpDate && followUpDate.trim().length > 0 && !parsedFollowUp
      ? followUpDate.trim()
      : null;

  return (
    <section
      aria-labelledby="reminders-title"
      className="rounded-2xl border border-[#DFE4E1] bg-white p-5 sm:p-6"
    >
      <h2
        id="reminders-title"
        className="font-display text-2xl font-semibold tracking-[-0.015em] text-[#17221E]"
      >
        Calendar reminders
      </h2>

      <p className="mt-2 text-lg leading-relaxed text-[#3E4A45]">
        Download an .ics file in India time (Asia/Kolkata). Daily alarms are created only for Morning, Afternoon, and Night—never for As needed.
      </p>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col sm:col-span-2">
          <label
            htmlFor="reminder-start-date"
            className="text-lg font-medium text-[#17221E]"
          >
            Start date
          </label>
          <input
            id="reminder-start-date"
            type="date"
            value={startDate}
            onChange={(e) => {
              setDownloadedMessage(null);
              setStartDate(e.target.value);
            }}
            className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#BFC9C4] bg-white px-3.5 py-2 text-lg tabular-nums text-[#17221E] focus:border-[#0F5C4D] focus:outline-none focus:ring-2 focus:ring-[#0F5C4D]/20"
          />
          {!startDateValid ? (
            <p className="mt-1.5 text-lg font-medium text-[#7A4100]">
              Please choose a valid start date.
            </p>
          ) : null}
        </div>

        <div className="flex flex-col">
          <label
            htmlFor="reminder-morning-time"
            className="text-lg font-medium text-[#17221E]"
          >
            Morning time
          </label>
          <input
            id="reminder-morning-time"
            type="time"
            value={morningTime}
            onChange={(e) => {
              setDownloadedMessage(null);
              setMorningTime(e.target.value);
            }}
            className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#BFC9C4] bg-white px-3.5 py-2 text-lg tabular-nums text-[#17221E] focus:border-[#0F5C4D] focus:outline-none focus:ring-2 focus:ring-[#0F5C4D]/20"
          />
        </div>

        <div className="flex flex-col">
          <label
            htmlFor="reminder-afternoon-time"
            className="text-lg font-medium text-[#17221E]"
          >
            Afternoon time
          </label>
          <input
            id="reminder-afternoon-time"
            type="time"
            value={afternoonTime}
            onChange={(e) => {
              setDownloadedMessage(null);
              setAfternoonTime(e.target.value);
            }}
            className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#BFC9C4] bg-white px-3.5 py-2 text-lg tabular-nums text-[#17221E] focus:border-[#0F5C4D] focus:outline-none focus:ring-2 focus:ring-[#0F5C4D]/20"
          />
        </div>

        <div className="flex flex-col sm:col-span-2 sm:max-w-[calc(50%-0.5rem)]">
          <label
            htmlFor="reminder-night-time"
            className="text-lg font-medium text-[#17221E]"
          >
            Night time
          </label>
          <input
            id="reminder-night-time"
            type="time"
            value={nightTime}
            onChange={(e) => {
              setDownloadedMessage(null);
              setNightTime(e.target.value);
            }}
            className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#BFC9C4] bg-white px-3.5 py-2 text-lg tabular-nums text-[#17221E] focus:border-[#0F5C4D] focus:outline-none focus:ring-2 focus:ring-[#0F5C4D]/20"
          />
        </div>
      </div>

      {/* Required end dates for scheduled medicines without duration_days */}
      {itemsNeedingEndDate.length > 0 ? (
        <div className="mt-6 rounded-xl border border-[#D89B35] bg-[#FDF5E7] p-4 sm:p-5">
          <p className="flex items-start gap-2 text-lg font-semibold text-[#7A4100]">
            <AlertTriangle className="mt-1 h-5 w-5 shrink-0" aria-hidden="true" />
            <span>End date needed</span>
          </p>
          <p className="mt-1 text-lg text-[#7A4100]">
            Duration was not written for the medicines below. Choose an end date before downloading.
          </p>

          <div className="mt-4 flex flex-col gap-4">
            {itemsNeedingEndDate.map((item) => {
              const nameText = item.medicine.name.trim() || 'Medicine';
              const value = customEndDates[item.id] ?? '';
              const valid = inclusiveDayCount(startDate, value) !== null;
              return (
                <div key={item.id} className="flex flex-col">
                  <label
                    htmlFor={`end-date-${item.id}`}
                    className="text-lg font-medium text-[#17221E]"
                  >
                    End date for {nameText}
                  </label>
                  <input
                    id={`end-date-${item.id}`}
                    type="date"
                    min={startDateValid ? startDate : undefined}
                    value={value}
                    onChange={(e) => handleEndDateChange(item.id, e.target.value)}
                    className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#D89B35] bg-white px-3.5 py-2 text-lg tabular-nums text-[#17221E] focus:border-[#7A4100] focus:outline-none focus:ring-2 focus:ring-[#7A4100]/20"
                  />
                  {value && !valid ? (
                    <p className="mt-1 text-lg font-medium text-[#7A4100]">
                      End date must be on or after the start date.
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {unparsedFollowUp ? (
        <p className="mt-4 text-lg text-[#7A4100]">
          Follow-up date &ldquo;{unparsedFollowUp}&rdquo; could not be read as a calendar date—please add it manually.
        </p>
      ) : null}

      {!hasAnyCalendarEvent ? (
        <p className="mt-4 text-lg text-[#3E4A45]">
          Assign at least one medicine to Morning, Afternoon, or Night to create reminder events.
        </p>
      ) : null}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={handleDownload}
          disabled={!canDownload}
          className="flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-xl bg-[#0F5C4D] px-6 py-3 text-lg font-semibold text-white transition-colors duration-150 hover:bg-[#0B483C] active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-[#DFE4E1] disabled:text-[#3E4A45] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] sm:w-auto cursor-pointer"
        >
          <CalendarPlus className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>Download reminders</span>
        </button>

        {downloadedMessage ? (
          <p
            className="flex items-center gap-2 text-lg font-medium text-[#0F5C4D]"
            aria-live="polite"
          >
            <Check className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>{downloadedMessage}</span>
          </p>
        ) : null}
      </div>
    </section>
  );
}
