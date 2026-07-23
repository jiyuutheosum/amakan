import { useState } from 'react';
import { useMonthSchedule } from './hooks/useSchedule';
import { MonthCalendar } from './components/MonthCalendar/MonthCalendar';
import { DayDetail } from './components/DayDetail/DayDetail';
import { CapacitySettings } from './components/CapacitySettings/CapacitySettings';
import { useSessionStore } from '@/features/auth/store';

function currentYearMonth() {
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() + 1 };
}

export function SchedulePage() {
  const [{ year, month }, setYearMonth] = useState(currentYearMonth);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const workspace = useSessionStore((s) => s.workspace);
  const { data, isLoading } = useMonthSchedule(year, month);

  function goToPrevMonth() {
    setYearMonth((prev) => (prev.month === 1 ? { year: prev.year - 1, month: 12 } : { year: prev.year, month: prev.month - 1 }));
    setSelectedDate(null);
  }

  function goToNextMonth() {
    setYearMonth((prev) => (prev.month === 12 ? { year: prev.year + 1, month: 1 } : { year: prev.year, month: prev.month + 1 }));
    setSelectedDate(null);
  }

  const monthLabel = new Intl.DateTimeFormat('en-PH', { month: 'long', year: 'numeric' }).format(
    new Date(Date.UTC(year, month - 1, 1)),
  );
  const selectedSummary = data?.days.find((d) => d.date === selectedDate);

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-lg p-lg">
      <div className="flex items-center justify-between">
        <button type="button" onClick={goToPrevMonth} aria-label="Previous month" className="px-sm text-lg text-ink-600">
          ‹
        </button>
        <h1 className="text-xl font-semibold">{monthLabel}</h1>
        <button type="button" onClick={goToNextMonth} aria-label="Next month" className="px-sm text-lg text-ink-600">
          ›
        </button>
      </div>

      {isLoading && <p className="text-ink-600">Loading calendar…</p>}
      {data && (
        <MonthCalendar
          year={year}
          month={month}
          days={data.days}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
        />
      )}

      {selectedSummary && workspace && (
        <DayDetail daySummary={selectedSummary} capacityModel={workspace.capacityModel} />
      )}

      <CapacitySettings />
    </div>
  );
}
