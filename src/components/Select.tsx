"use client";

import { useId } from "react";
import { ChevronDown } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  ariaLabel?: string;
  id?: string;
  name?: string;
  dotColor?: string;
  className?: string;
  selectClassName?: string;
}

export function Select({
  value,
  onChange,
  options,
  ariaLabel,
  id,
  name,
  dotColor,
  className = "",
  selectClassName = "",
}: SelectProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const fieldName = name ?? fieldId;

  return (
    <div className={`relative inline-flex w-fit items-center ${className}`}>
      {dotColor && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: dotColor }}
        />
      )}
      <select
        id={fieldId}
        name={fieldName}
        value={value}
        aria-label={ariaLabel}
        onChange={(e) => onChange(e.target.value)}
        className={`cursor-pointer appearance-none rounded-xl border border-[var(--border)] bg-[var(--surface)] py-2.5 pr-9 text-[15px] font-semibold text-[var(--ink)] shadow-xs transition-colors outline-none hover:border-[var(--jade)]/60 focus:border-[var(--jade)] focus:ring-2 focus:ring-[var(--jade)]/15 ${
          dotColor ? "pl-8" : "pl-4"
        } ${selectClassName}`}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute right-3 h-4 w-4 text-[var(--muted)]"
      />
    </div>
  );
}
