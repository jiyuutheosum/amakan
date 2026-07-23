import type { MonthDaySummary } from '../../api';

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface MonthCalendarProps {
  year: number;
  month: number;
  days: MonthDaySummary[];
  selectedDate: string | null;
  onSelectDate: (date: string) => void;
}

export function MonthCalendar({ year, month, days, selectedDate, onSelectDate }: MonthCalendarProps) {
  const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const leadingBlanks = Array.from({ length: firstWeekday }, (_, i) => i);

  return (
    <div className="grid grid-cols-7 gap-xs">
      {WEEKDAY_LABELS.map((label) => (
        <div key={label} className="text-center text-xs font-semibold text-ink-400">
          {label}
        </div>
      ))}
      {leadingBlanks.map((i) => (
        <div key={`blank-${i}`} />
      ))}
      {days.map((day) => {
        const dayNumber = Number(day.date.slice(-2));
        const selected = day.date === selectedDate;
        return (
          <button
            key={day.date}
            type="button"
            onClick={() => onSelectDate(day.date)}
            aria-current={selected ? 'date' : undefined}
            aria-label={`${day.date}${day.isBlocked ? ', blocked' : ''}${day.isOverCapacity ? ', over capacity' : ''}`}
            className={`flex flex-col items-center gap-[0.125rem] rounded-md border p-xs text-sm transition-colors ${
              selected
                ? 'border-terracotta-500 bg-terracotta-50'
                : 'border-cream-300 bg-cream-50 hover:border-terracotta-300'
            }`}
          >
            <span className={`font-semibold ${day.isOverCapacity ? 'text-danger-700' : 'text-ink-800'}`}>
              {dayNumber}
            </span>
            {day.orderCount > 0 && <span className="text-xs text-ink-400">{day.orderCount}</span>}
            {day.isBlocked && <span className="text-xs text-danger-700">✕</span>}
            {day.isOverCapacity && <span className="text-xs text-amber-500">⚠</span>}
          </button>
        );
      })}
    </div>
  );
}
