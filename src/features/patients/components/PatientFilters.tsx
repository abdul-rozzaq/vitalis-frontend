"use client";

import { Combobox } from "@/components/ui/combobox";
import { Patient, PatientSource } from "@/features/patients/types";
import {
  clinicDay,
  EMPTY_PATIENT_FILTERS,
  PatientFilterValues,
  patientLocationKey,
  resolveDateRange,
  shiftDay,
} from "@/features/patients/utils";
import { Users, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo } from "react";

interface PatientFiltersProps {
  patients: Patient[];
  sources: PatientSource[];
  filters: PatientFilterValues;
  onChange: (filters: PatientFilterValues) => void;
  count: number;
}

const formatDay = (day: string) => day.split("-").reverse().join(".");

const DATE_INPUT_CLASS =
  "px-3 py-2 rounded-md border border-border bg-surface text-sm text-text shadow-sm outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary";

export function PatientFilters({ patients, sources, filters, onChange, count }: PatientFiltersProps) {
  const t = useTranslations("patients");
  const set = (patch: Partial<PatientFilterValues>) => onChange({ ...filters, ...patch });

  const sourceOptions = useMemo(() => sources.map((s) => ({ value: s.id, label: s.name })), [sources]);

  const locationOptions = useMemo(() => {
    const map = new Map<string, { value: string; label: string; sublabel?: string }>();
    for (const p of patients) {
      const value = patientLocationKey(p);
      if (!value || map.has(value)) continue;
      map.set(value, {
        value,
        label: p.district?.name ?? p.country ?? "",
        sublabel: p.district?.region?.name,
      });
    }
    return [...map.values()].sort((a, b) => a.label.localeCompare(b.label));
  }, [patients]);

  const genderOptions = [
    { value: "male", label: t("male") },
    { value: "female", label: t("female") },
  ];

  const today = clinicDay();
  const yesterday = shiftDay(today, -1);
  const presets = [
    { key: "filterToday", from: today, to: today },
    { key: "filterYesterday", from: yesterday, to: yesterday },
    { key: "filterLast7Days", from: shiftDay(today, -6), to: today },
    { key: "filterThisMonth", from: `${today.slice(0, 8)}01`, to: today },
  ];

  const { from, to } = resolveDateRange(filters.dateFrom, filters.dateTo);
  const isFiltered = Object.values(filters).some(Boolean);
  const period = !from && !to
    ? t("countAllTime")
    : from === to
      ? formatDay(from)
      : from
        ? `${formatDay(from)} – ${formatDay(to)}`
        : t("countUntil", { date: formatDay(to) });

  return (
    <div className="mb-4 space-y-3">
      <div className="flex flex-wrap items-end gap-2">
        <label className="flex flex-col gap-1 text-xs text-text-muted">
          {t("filterDateFrom")}
          <input
            type="date"
            value={filters.dateFrom}
            max={today}
            onChange={(e) => set({ dateFrom: e.target.value })}
            className={DATE_INPUT_CLASS}
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-text-muted">
          {t("filterDateTo")}
          <input
            type="date"
            value={filters.dateTo}
            min={filters.dateFrom || undefined}
            max={today}
            onChange={(e) => set({ dateTo: e.target.value })}
            className={DATE_INPUT_CLASS}
          />
        </label>
        <Combobox
          options={locationOptions}
          value={filters.location}
          onChange={(location) => set({ location })}
          placeholder={t("filterAllDistricts")}
          searchPlaceholder={t("colDistrict")}
          className="w-52"
        />
        <Combobox
          options={genderOptions}
          value={filters.gender}
          onChange={(gender) => set({ gender })}
          placeholder={t("colGender")}
          searchPlaceholder={t("colGender")}
          className="w-36"
        />
        <Combobox
          options={sourceOptions}
          value={filters.sourceId}
          onChange={(sourceId) => set({ sourceId })}
          placeholder={t("filterAllSources")}
          searchPlaceholder={t("colSource")}
          className="w-52"
        />
        {isFiltered && (
          <button
            type="button"
            onClick={() => onChange(EMPTY_PATIENT_FILTERS)}
            className="flex items-center gap-1 px-3 py-2 text-sm text-text-muted hover:text-text transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
            {t("filterClear")}
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {presets.map((p) => {
          const active = from === p.from && to === p.to;
          return (
            <button
              key={p.key}
              type="button"
              aria-pressed={active}
              onClick={() => set(active ? { dateFrom: "", dateTo: "" } : { dateFrom: p.from, dateTo: p.to })}
              className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border text-text-muted hover:text-text hover:bg-surface-hover"
              }`}
            >
              {t(p.key)}
            </button>
          );
        })}
      </div>

      <div aria-live="polite" className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-border bg-surface text-sm text-text-muted">
        <Users className="w-4 h-4 text-primary" />
        <span>
          {period} · {t("countRegistered")}:
        </span>
        <span className="font-semibold text-text">{t("countValue", { count })}</span>
      </div>
    </div>
  );
}
