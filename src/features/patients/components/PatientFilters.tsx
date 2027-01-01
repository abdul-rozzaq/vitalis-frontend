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
import { RotateCcw } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo } from "react";

interface PatientFiltersProps {
  patients: Patient[];
  sources: PatientSource[];
  filters: PatientFilterValues;
  onChange: (filters: PatientFilterValues) => void;
  count: number;
  open: boolean;
}

const formatDay = (day: string) => day.split("-").reverse().join(".");

const LABEL_CLASS = "flex flex-col gap-1 min-w-0 text-xs text-text-muted";
const INPUT_CLASS =
  "w-full px-3 py-2 rounded-md border border-border bg-surface text-sm text-text shadow-sm outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary";

export function PatientFilters({ patients, sources, filters, onChange, count, open }: PatientFiltersProps) {
  const t = useTranslations("patients");
  const tc = useTranslations("common");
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

  const today = clinicDay();
  const yesterday = shiftDay(today, -1);
  const presets = [
    { key: "filterToday", from: today, to: today },
    { key: "filterYesterday", from: yesterday, to: yesterday },
    { key: "filterLast7Days", from: shiftDay(today, -6), to: today },
    { key: "filterThisMonth", from: `${today.slice(0, 8)}01`, to: today },
  ];

  const registered = useMemo(() => {
    const currentDay = clinicDay();
    const currentMonth = currentDay.slice(0, 7);
    let todayCount = 0;
    let monthCount = 0;
    for (const p of patients) {
      if (!p.createdAt) continue;
      const day = clinicDay(new Date(p.createdAt));
      if (day === currentDay) todayCount++;
      if (day.startsWith(currentMonth)) monthCount++;
    }
    return { today: todayCount, month: monthCount };
  }, [patients]);

  const { from, to } = resolveDateRange(filters.dateFrom, filters.dateTo);
  const isFiltered = Object.values(filters).some(Boolean);
  const period = !from && !to
    ? t("countAllTime")
    : from === to
      ? formatDay(from)
      : from
        ? `${formatDay(from)} – ${formatDay(to)}`
        : t("countUntil", { date: formatDay(to) });

  const stats = [
    { key: "today", label: t("statToday"), value: registered.today, color: "text-success" },
    { key: "month", label: t("statThisMonth"), value: registered.month, color: "text-text" },
    {
      key: "selected",
      label: isFiltered ? `${t("statFiltered")} · ${period}` : t("statTotal"),
      value: count,
      color: "text-primary",
    },
  ];

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map((s) => (
          <div
            key={s.key}
            className={`bg-surface border rounded-lg p-4 ${
              s.key === "selected" && isFiltered ? "border-primary" : "border-border"
            }`}
          >
            <p className="text-sm text-text-muted mb-1">{s.label}</p>
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {open && (
        <div className="bg-surface border border-border rounded-lg p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
            <label className={LABEL_CLASS}>
              {t("filterDateFrom")}
              <input
                type="date"
                value={filters.dateFrom}
                max={today}
                onChange={(e) => set({ dateFrom: e.target.value })}
                className={INPUT_CLASS}
              />
            </label>
            <label className={LABEL_CLASS}>
              {t("filterDateTo")}
              <input
                type="date"
                value={filters.dateTo}
                min={filters.dateFrom || undefined}
                max={today}
                onChange={(e) => set({ dateTo: e.target.value })}
                className={INPUT_CLASS}
              />
            </label>
            <div className={LABEL_CLASS}>
              {t("colDistrict")}
              <Combobox
                options={locationOptions}
                value={filters.location}
                onChange={(location) => set({ location })}
                placeholder={t("filterAllDistricts")}
                searchPlaceholder={tc("search")}
              />
            </div>
            <label className={LABEL_CLASS}>
              {t("colGender")}
              <select
                value={filters.gender}
                onChange={(e) => set({ gender: e.target.value })}
                className={INPUT_CLASS}
              >
                <option value="">{tc("all")}</option>
                <option value="male">{t("male")}</option>
                <option value="female">{t("female")}</option>
              </select>
            </label>
            <div className={LABEL_CLASS}>
              {t("colSource")}
              <Combobox
                options={sourceOptions}
                value={filters.sourceId}
                onChange={(sourceId) => set({ sourceId })}
                placeholder={t("filterAllSources")}
                searchPlaceholder={tc("search")}
              />
            </div>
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
            <span aria-live="polite" className="ml-auto text-xs text-text-muted">
              {t("countOf", { count, total: patients.length })}
            </span>
            {isFiltered && (
              <button
                type="button"
                onClick={() => onChange(EMPTY_PATIENT_FILTERS)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-xs font-medium text-text-muted hover:text-text hover:bg-surface-hover transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {tc("reset")}
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}
