"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/shared/lib/api";
import { shiftsApi, type DepartmentRef, type Shift } from "@/shared/lib/shifts-api";
import type { User } from "@/shared/types/user";

type Employee = Pick<User, "id" | "role">;
const clinicDate = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tashkent" });
const clinicTime = new Intl.DateTimeFormat("uz-UZ", { timeZone: "Asia/Tashkent", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

function monthBoundary(month: string, day: number) {
  const [year, number] = month.split("-").map(Number);
  return new Date(Date.UTC(year, number, day)).toISOString().slice(0, 10);
}

function hasOpening(shift: Shift, role: Employee["role"]) {
  const s = shift.staffing;
  if (role === "DOCTOR") return s.assignedDoctors < s.requiredDoctors;
  if (role === "HAMSHIRA") return s.assignedNurses < s.requiredNurses;
  if (role === "SANITARKA") return (s.assignedSanitars ?? 0) < (s.requiredSanitars ?? 0);
  return shift.staff.length === 0;
}

async function loadMonth(departmentId: string, month: string) {
  const shifts: Shift[] = [];
  for (let page = 1; ; page++) {
    const result = await shiftsApi.list({ departmentId, from: month + "-01", to: monthBoundary(month, 0), status: "SCHEDULED", page, limit: 100 });
    shifts.push(...result.data);
    if (!result.data.length || shifts.length >= result.total) break;
  }
  return shifts.filter(s => clinicDate.format(new Date(s.startAt)).startsWith(month));
}

function MonthlyShifts({ employee, departmentId, month }: { employee: Employee; departmentId: string; month: string }) {
  const client = useQueryClient();
  const [selected, setSelected] = useState<string[]>([]);
  const query = useQuery({
    queryKey: ["shifts", "employee-month", departmentId, month],
    queryFn: () => loadMonth(departmentId, month),
  });
  const shifts = query.data ?? [];
  const assigned = (s: Shift) => s.staff.some(member => member.userId === employee.id);
  const available = shifts.filter(s => !assigned(s) && hasOpening(s, employee.role));
  const ids = available.filter(s => selected.includes(s.id)).map(s => s.id);
  const save = useMutation({
    mutationFn: () => shiftsApi.bulkAssign({ shiftIds: ids, staff: [{ userId: employee.id, role: employee.role }] }),
    onSuccess: async () => {
      setSelected([]);
      await Promise.all(["shifts", "board-shifts", "shift"].map(key => client.invalidateQueries({ queryKey: [key] })));
    },
  });

  if (query.isLoading) return <p>Smenalar yuklanmoqda…</p>;
  if (query.isError) return <button onClick={() => query.refetch()}>Smenalarni yuklab bo‘lmadi. Qayta urinish</button>;
  return <div className="space-y-3 text-sm">
    {!shifts.length && <p>Bu oy uchun smenalar yaratilmagan.</p>}
    <div className="grid gap-2 sm:grid-cols-2">
      {shifts.map(s => {
        const booked = assigned(s);
        const open = !booked && hasOpening(s, employee.role);
        const start = new Date(s.startAt);
        const end = new Date(s.endAt);
        return <label key={s.id} className="flex items-center gap-2 rounded-lg border border-border p-2">
          <input type="checkbox" disabled={!open || save.isPending} checked={booked || (open && selected.includes(s.id))}
            onChange={e => setSelected(e.target.checked ? [...selected, s.id] : selected.filter(id => id !== s.id))} />
          <span>{clinicDate.format(start)} · {clinicTime.format(start)}–{clinicTime.format(end)}{clinicDate.format(start) !== clinicDate.format(end) && " (+1)"}
            {booked ? " · Biriktirilgan" : !open && " · Bo‘sh o‘rin yo‘q"}</span>
        </label>;
      })}
    </div>
    {!!available.length && <button disabled={!ids.length || save.isPending} onClick={() => save.mutate()} className="rounded-lg bg-primary px-3 py-2 text-white disabled:opacity-50">
      {save.isPending ? "Saqlanmoqda…" : `Tanlangan smenalarga biriktirish (${ids.length})`}
    </button>}
    {save.isError && <p role="alert">Biriktirishda xatolik yuz berdi. Qayta urinib ko‘ring.</p>}
    {save.data && <div role="status"><p>Biriktirilgan smenalar soni: {save.data.assigned}</p>
      {save.data.skipped.map(item => {
        const shift = shifts.find(s => s.id === item.shiftId);
        return <p key={item.shiftId}>{shift && clinicDate.format(new Date(shift.startAt))} · {item.reason}</p>;
      })}
    </div>}
  </div>;
}

export function MonthlyShiftPanel({ employee }: { employee: Employee }) {
  const [departmentId, setDepartmentId] = useState("");
  const [month, setMonth] = useState(() => monthBoundary(clinicDate.format(new Date()).slice(0, 7), 1).slice(0, 7));
  const departments = useQuery({
    queryKey: ["departments"],
    queryFn: () => api.get<DepartmentRef[] | { data: DepartmentRef[] }>("/departments").then(r => r.data),
  });
  const options = Array.isArray(departments.data) ? departments.data : departments.data?.data ?? [];
  return <section className="space-y-4 rounded-xl border border-border bg-surface p-5">
    <h2 className="font-semibold">Smenalarga biriktirish</h2>
    <label className="flex flex-col gap-1 text-sm">Bo‘lim
      <select className="rounded-lg border border-border bg-surface p-2" value={departmentId} onChange={e => setDepartmentId(e.target.value)}>
        <option value="">Bo‘limni tanlang</option>
        {options.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
      </select>
    </label>
    {departments.isError && <button onClick={() => departments.refetch()}>Bo‘limlarni qayta yuklash</button>}
    {departmentId && <label className="flex flex-col gap-1 text-sm">Oy
      <input className="rounded-lg border border-border bg-surface p-2" type="month" value={month} onChange={e => setMonth(e.target.value)} />
    </label>}
    {departmentId && month && <MonthlyShifts key={[employee.id, departmentId, month].join("/")} employee={employee} departmentId={departmentId} month={month} />}
  </section>;
}
