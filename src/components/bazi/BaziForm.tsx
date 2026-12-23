"use client";

import { useMemo, useState } from "react";
import { usePreferences } from "@/components/PreferencesProvider";
import { Select } from "@/components/Select";
import {
  daysInSolarMonth,
  getLeapMonthOfLunarYear,
  getLunarMonthInfo,
} from "@/lib/bazi/astronomy";
import { BRANCHES } from "@/lib/bazi/constants";
import {
  hourToShichenIndex,
  type BaziInput,
  type CalendarType,
  type Gender,
  type TimeMode,
} from "@/lib/bazi/engine";
import { getBaziLabels } from "@/lib/bazi/labels";

interface BaziFormProps {
  initialValue: BaziInput;
  onCalculate: (input: BaziInput) => void;
}

const MIN_YEAR = 1920;
const MAX_YEAR = 2035;

export function BaziForm({ initialValue, onCalculate }: BaziFormProps) {
  const { locale } = usePreferences();
  const L = getBaziLabels(locale);

  const [name, setName] = useState(initialValue.name ?? "");
  const [gender, setGender] = useState<Gender>(initialValue.gender);
  const [calendarType, setCalendarType] = useState<CalendarType>(
    initialValue.calendarType,
  );
  const [year, setYear] = useState(initialValue.year);
  const [month, setMonth] = useState(initialValue.month);
  const [isLeapMonth, setIsLeapMonth] = useState(
    Boolean(initialValue.isLeapMonth),
  );
  const [day, setDay] = useState(initialValue.day);
  const [timeMode, setTimeMode] = useState<TimeMode>(initialValue.timeMode);
  const [hour, setHour] = useState(initialValue.hour ?? 10);
  const [minute, setMinute] = useState(initialValue.minute ?? 30);
  const [shichenIndex, setShichenIndex] = useState(
    initialValue.shichenIndex ?? 5,
  );

  const leapMonthOfYear = useMemo(
    () => (calendarType === "lunar" ? getLeapMonthOfLunarYear(year, 7) : null),
    [calendarType, year],
  );

  // Derive effective leap flag so changing year never leaves a stale invalid leap month.
  const effectiveIsLeap =
    calendarType === "lunar" &&
    isLeapMonth &&
    leapMonthOfYear === month;

  const maxDays = useMemo(() => {
    if (calendarType === "solar") {
      return daysInSolarMonth(year, month);
    }
    const info = getLunarMonthInfo(year, month, effectiveIsLeap, 7);
    return info ? info.days : 30;
  }, [calendarType, year, month, effectiveIsLeap]);

  const effectiveDay = Math.min(day, maxDays);

  const yearOptions = useMemo(() => {
    const opts = [];
    for (let y = MAX_YEAR; y >= MIN_YEAR; y--) {
      opts.push({ value: String(y), label: String(y) });
    }
    return opts;
  }, []);

  const monthOptions = useMemo(() => {
    const opts: { value: string; label: string }[] = [];
    for (let m = 1; m <= 12; m++) {
      opts.push({ value: String(m), label: `${L.monthPrefix} ${m}` });
      if (calendarType === "lunar" && leapMonthOfYear === m) {
        opts.push({
          value: `${m}L`,
          label: `${L.monthPrefix} ${m} ${L.leapSuffix}`,
        });
      }
    }
    return opts;
  }, [calendarType, leapMonthOfYear, L.monthPrefix, L.leapSuffix]);

  const dayOptions = useMemo(() => {
    const opts = [];
    for (let d = 1; d <= maxDays; d++) {
      opts.push({
        value: String(d),
        label: `${L.dayPrefix} ${String(d).padStart(2, "0")}`,
      });
    }
    return opts;
  }, [maxDays, L.dayPrefix]);

  const hourOptions = useMemo(
    () =>
      Array.from({ length: 24 }, (_, h) => ({
        value: String(h),
        label: `${String(h).padStart(2, "0")} ${L.hourUnit}`,
      })),
    [L.hourUnit],
  );

  const minuteOptions = useMemo(
    () =>
      Array.from({ length: 60 }, (_, m) => ({
        value: String(m),
        label: `${String(m).padStart(2, "0")} ${L.minuteUnit}`,
      })),
    [L.minuteUnit],
  );

  const shichenOptions = useMemo(
    () =>
      BRANCHES.map((b) => ({
        value: String(b.index),
        label: `${b.name[locale]} (${b.timeRange})`,
      })),
    [locale],
  );

  const monthSelectValue = effectiveIsLeap ? `${month}L` : String(month);
  const activeShichenBranch = BRANCHES[hourToShichenIndex(hour)];

  const handleMonthChange = (val: string) => {
    if (val.endsWith("L")) {
      setMonth(Number(val.slice(0, -1)));
      setIsLeapMonth(true);
    } else {
      setMonth(Number(val));
      setIsLeapMonth(false);
    }
  };

  const handleCalendarChange = (next: CalendarType) => {
    setCalendarType(next);
    if (next === "solar") {
      setIsLeapMonth(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCalculate({
      name: name.trim(),
      calendarType,
      year,
      month,
      day: effectiveDay,
      isLeapMonth: effectiveIsLeap,
      timeMode,
      hour: timeMode === "exact" ? hour : undefined,
      minute: timeMode === "exact" ? minute : undefined,
      shichenIndex: timeMode === "shichen" ? shichenIndex : undefined,
      gender,
      tzOffsetHours: 7,
    });
  };

  const handleResetSample = () => {
    setName(initialValue.name ?? "");
    setGender(initialValue.gender);
    setCalendarType(initialValue.calendarType);
    setYear(initialValue.year);
    setMonth(initialValue.month);
    setIsLeapMonth(Boolean(initialValue.isLeapMonth));
    setDay(initialValue.day);
    setTimeMode(initialValue.timeMode);
    setHour(initialValue.hour ?? 10);
    setMinute(initialValue.minute ?? 30);
    setShichenIndex(initialValue.shichenIndex ?? 5);
    onCalculate(initialValue);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--panel-body)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface-muted)] px-5 py-3.5 sm:px-6">
        <h2 className="font-serif text-lg font-bold text-[var(--ink)]">
          {L.formTitle}
        </h2>
        <span className="text-[13px] font-medium text-[var(--muted)]">
          {L.timezoneBadge}
        </span>
      </div>

      <div className="space-y-5 p-5 sm:p-6">
        {/* Row 1: Name, Gender, Calendar */}
        <div className="grid gap-4 md:grid-cols-[1fr_auto_auto] md:items-end">
          <div className="space-y-1.5">
            <label
              htmlFor="bazi-name"
              className="block text-[13px] font-semibold text-[var(--muted)]"
            >
              {L.nameLabel}
            </label>
            <input
              id="bazi-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={L.namePlaceholder}
              maxLength={60}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-[15px] font-medium text-[var(--ink)] placeholder:text-[var(--muted)]/70 transition-colors outline-none hover:border-[var(--jade)]/60 focus:border-[var(--jade)] focus:ring-2 focus:ring-[var(--jade)]/15"
            />
          </div>

          <div className="space-y-1.5">
            <span className="block text-[13px] font-semibold text-[var(--muted)]">
              {L.genderLabel}
            </span>
            <div className="inline-flex rounded-xl bg-[var(--surface-muted)] p-1">
              {(["male", "female"] as const).map((g) => {
                const active = gender === g;
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`cursor-pointer rounded-lg px-4 py-2 text-[14px] font-semibold transition-all ${
                      active
                        ? "bg-[var(--panel-body)] text-[var(--ink)] shadow-xs"
                        : "text-[var(--muted)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {g === "male" ? L.male : L.female}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="block text-[13px] font-semibold text-[var(--muted)]">
              {L.calendarLabel}
            </span>
            <div className="inline-flex rounded-xl bg-[var(--surface-muted)] p-1">
              {(["solar", "lunar"] as const).map((c) => {
                const active = calendarType === c;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => handleCalendarChange(c)}
                    className={`cursor-pointer rounded-lg px-4 py-2 text-[14px] font-semibold transition-all ${
                      active
                        ? "bg-[var(--panel-body)] text-[var(--ink)] shadow-xs"
                        : "text-[var(--muted)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {c === "solar" ? L.solar : L.lunar}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Row 2: Birth Date */}
        <div className="space-y-1.5">
          <span className="block text-[13px] font-semibold text-[var(--muted)]">
            {L.dateLabel}
          </span>
          <div className="flex flex-wrap items-center gap-3">
            <Select
              value={String(effectiveDay)}
              onChange={(v) => setDay(Number(v))}
              options={dayOptions}
              ariaLabel={L.dayPrefix}
            />
            <Select
              value={monthSelectValue}
              onChange={handleMonthChange}
              options={monthOptions}
              ariaLabel={L.monthPrefix}
              selectClassName={
                calendarType === "lunar" && effectiveIsLeap
                  ? "w-[172px]"
                  : "w-[126px]"
              }
            />
            <Select
              value={String(year)}
              onChange={(v) => setYear(Number(v))}
              options={yearOptions}
              ariaLabel="Year"
            />
          </div>
        </div>

        {/* Row 3: Birth Time */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[13px] font-semibold text-[var(--muted)]">
              {L.timeLabel}
            </span>
            <div className="inline-flex rounded-xl bg-[var(--surface-muted)] p-1">
              {(
                [
                  ["exact", L.timeExact],
                  ["shichen", L.timeShichen],
                  ["unknown", L.timeUnknown],
                ] as const
              ).map(([mode, label]) => {
                const active = timeMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setTimeMode(mode)}
                    className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-[13px] font-semibold transition-all ${
                      active
                        ? "bg-[var(--panel-body)] text-[var(--ink)] shadow-xs"
                        : "text-[var(--muted)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {timeMode === "exact" && (
            <div className="flex flex-wrap items-center gap-3">
              <Select
                value={String(hour)}
                onChange={(v) => setHour(Number(v))}
                options={hourOptions}
                ariaLabel={L.hourUnit}
              />
              <Select
                value={String(minute)}
                onChange={(v) => setMinute(Number(v))}
                options={minuteOptions}
                ariaLabel={L.minuteUnit}
              />
              <span className="text-[13px] font-medium text-[var(--muted)]">
                {activeShichenBranch.name[locale]} · {activeShichenBranch.timeRange}
              </span>
            </div>
          )}

          {timeMode === "shichen" && (
            <div className="flex flex-wrap items-center gap-3">
              <Select
                value={String(shichenIndex)}
                onChange={(v) => setShichenIndex(Number(v))}
                options={shichenOptions}
                ariaLabel={L.timeShichen}
              />
            </div>
          )}
        </div>

        {/* Submit row */}
        <div className="flex flex-wrap items-center gap-3 border-t border-[var(--border)] pt-4">
          <button
            type="submit"
            className="cursor-pointer rounded-xl bg-[var(--jade)] px-6 py-2.5 text-[15px] font-semibold text-white transition-opacity hover:opacity-90"
          >
            {L.submitBtn}
          </button>
          <button
            type="button"
            onClick={handleResetSample}
            className="cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-[14px] font-semibold text-[var(--muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--ink)]"
          >
            {L.resetSampleBtn}
          </button>
        </div>
      </div>
    </form>
  );
}
