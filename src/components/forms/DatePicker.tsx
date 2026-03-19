import React from 'react';
import Flatpickr from 'react-flatpickr';
import { Portuguese } from 'flatpickr/dist/l10n/pt.js';
import 'flatpickr/dist/flatpickr.min.css';
import { cn } from '../../utils/format';
import { Calendar } from 'lucide-react';

type DatePickerProps = {
  value: Date | string | null | undefined;
  onChange: (date: Date | null) => void;
  enableTime?: boolean;
  timeOnly?: boolean;
  className?: string;
  placeholder?: string;
};

const baseControl =
  'w-full rounded-[18px] border border-gray-200/70 bg-gray-50/50 pl-[44px] pr-4 py-3.5 text-[15px] font-medium text-[var(--color-ink)] shadow-sm outline-none transition-all placeholder:text-[var(--color-text-muted)]/70 focus:border-[var(--color-ink)] focus:bg-white focus:ring-4 focus:ring-[var(--color-ink)]/10';

export function DatePicker({ value, onChange, enableTime = false, timeOnly = false, className, placeholder = 'Selecione...' }: DatePickerProps) {
  // Conversão de valor para uso no componente
  // Se for apenas hora (string '14:00'), flatpickr também aceita no parsedValue (ele trata internamente)
  const parsedValue = typeof value === 'string' && value && !timeOnly ? new Date(value) : value;

  return (
    <div className="relative group w-full">
      <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[var(--color-text-muted)] transition-colors group-focus-within:text-[var(--color-ink)] pointer-events-none z-10" />
      <Flatpickr
        value={parsedValue || ''}
        onChange={(dates) => {
          onChange(dates.length ? dates[0] : null);
        }}
        options={{
          locale: Portuguese,
          enableTime: enableTime || timeOnly,
          noCalendar: timeOnly,
          dateFormat: timeOnly ? 'H:i' : (enableTime ? 'd/m/Y H:i' : 'd/m/Y'),
          time_24hr: true,
          disableMobile: true, // Força a interface moderna customizada mesmo em mobile
        }}
        className={cn(baseControl, className)}
        placeholder={placeholder}
      />
    </div>
  );
}