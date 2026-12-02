"use client";

import { FormButtons } from "@/components/ui/form-buttons";
import { FormError } from "@/components/ui/form-error";
import usePhoneFormatter from "@/components/ui/use-phone-formatter";
import { zodResolver } from "@hookform/resolvers/zod";
import { Calendar, Clock, Phone, Shield, Upload, User, X } from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";

type EmployeeFormValues = {
  first_name: string;
  last_name: string;
  phone: string;
  password?: string;
  confirm_password?: string;
  role: string;
  birthday: string;
  photo?: string;
  employeeNo?: string | null;
  workType: "SMENA" | "FIXED";
};

export type EmployeeSubmitData = Omit<EmployeeFormValues, "confirm_password"> & { photoFile?: File };

const ROLE_OPTIONS = [
  { value: "ADMIN", label: "Admin" },
  { value: "KASSIR", label: "Kassir" },
  { value: "DOCTOR", label: "Doctor" },
  { value: "HAMSHIRA", label: "Hamshira" },
  { value: "LABARANT", label: "Labarant" },
  { value: "SANITARKA", label: "Sanitarka" },
  { value: "TEXNIK_HODIM", label: "Texnik Hodim" },
  { value: "DIREKTOR", label: "Direktor" },
  { value: "HISOBCHI", label: "Hisobchi" },
];

interface EmployeeFormProps {
  initialData?: Partial<EmployeeFormValues>;
  roles?: never[];
  onSubmit: (data: EmployeeSubmitData) => void;
  onCancel: () => void;
  isPending?: boolean;
}

export function EmployeeForm({ initialData, onSubmit, onCancel, isPending }: EmployeeFormProps) {
  const t = useTranslations();

  const employeeSchema = z
    .object({
      first_name: z.string().min(2, t("forms.firstNameTooShort")),
      last_name: z.string().min(2, t("forms.lastNameTooShort")),
      phone: z
        .string()
        .min(1, t("forms.phoneRequired"))
        .regex(/^\+998[0-9]{9}$/, t("forms.phoneInvalidUzbekistan")),
      password: initialData
        ? z
            .string()
            .optional()
            .refine((v) => !v || v.length >= 6, { message: t("forms.passwordTooShort") })
        : z.string().min(6, t("forms.passwordTooShort")),
      confirm_password: z.string().optional(),
      role: z.string().min(1, t("forms.roleRequired")),
      birthday: z.string().min(1, t("forms.birthdayRequired")),
      photo: z.string().max(500).optional(),
      employeeNo: z.string().max(50).optional(),
      workType: z.enum(["SMENA", "FIXED"]),
    })
    .refine(
      (data) => {
        if (initialData && data.password) {
          return data.confirm_password === data.password;
        }
        return true;
      },
      { message: t("forms.passwordsMismatch"), path: ["confirm_password"] },
    );

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = useForm<EmployeeFormValues>({
    resolver: zodResolver(employeeSchema) as any,
    defaultValues: { workType: "SMENA", ...initialData },
  });

  const isEditing = !!initialData;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(initialData?.photo ?? null);
  const phone = usePhoneFormatter(initialData?.phone || "");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleRemovePhoto = () => {
    setPhotoFile(null);
    setPhotoPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleFormSubmit = (data: EmployeeFormValues) => {
    const { confirm_password, password, employeeNo, ...rest } = data;
    onSubmit({
      ...rest,
      employeeNo: employeeNo || null,
      ...(password ? { password } : {}),
      photoFile: photoFile ?? undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5">
      {/* Photo Upload */}
      <div className="space-y-1.5">
        <label className="text-sm font-medium text-text flex items-center gap-2">
          <Upload className="w-4 h-4 text-primary-500" />
          {t("forms.photo")}
        </label>
        <div className="flex items-center gap-4">
          {photoPreview ? (
            <div className="relative w-16 h-16 rounded-full overflow-hidden border border-border shrink-0">
              <Image src={photoPreview} alt="Preview" fill className="object-cover" unoptimized />
              <button type="button" onClick={handleRemovePhoto} className="absolute top-0 right-0 w-5 h-5 bg-danger-600 rounded-full flex items-center justify-center">
                <X className="w-3 h-3 text-white" />
              </button>
            </div>
          ) : (
            <div className="w-16 h-16 rounded-full bg-primary-50 border border-dashed border-primary-300 flex items-center justify-center shrink-0">
              <User className="w-6 h-6 text-primary-400" />
            </div>
          )}
          <div className="flex-1">
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" id="photo-upload" />
            <label
              htmlFor="photo-upload"
              className="cursor-pointer inline-flex items-center gap-1.5 bg-surface border border-border hover:bg-surface-hover text-secondary px-3 py-1.5 rounded-md text-sm font-medium transition-colors"
            >
              <Upload className="w-3.5 h-3.5" />
              {photoPreview ? t("forms.changePhoto") : t("forms.uploadPhoto")}
            </label>
            <p className="text-xs text-secondary mt-1">{t("forms.photoHint")}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-text flex items-center gap-2">
            <User className="w-4 h-4 text-primary-500" />
            {t("forms.firstName")}
          </label>
          <input
            {...register("first_name")}
            placeholder="John"
            className="w-full bg-surface border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all shadow-sm"
          />
          <FormError message={errors.first_name?.message} />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-text flex items-center gap-2">
            <User className="w-4 h-4 text-primary-500" />
            {t("forms.lastName")}
          </label>
          <input
            {...register("last_name")}
            placeholder="Doe"
            className="w-full bg-surface border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all shadow-sm"
          />
          <FormError message={errors.last_name?.message} />
        </div>
      </div>

      {/* <div className="space-y-1.5">
        <label className="text-sm font-medium text-text flex items-center gap-2">
          <Phone className="w-4 h-4 text-primary-500" />
          {t("forms.phone")}
        </label>
        <input
          {...register("phone")}
          type="tel"
          placeholder="+998901234567"
          className="w-full bg-surface border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all shadow-sm"
        />
        {errors.phone && <p className="text-xs text-danger-600 font-medium">{errors.phone.message}</p>}
      </div> */}

      <Controller
        name="phone"
        control={control}
        render={({ field }) => (
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-text flex items-center gap-2">
              <Phone className="w-4 h-4 text-primary-500" />
              {t("forms.phone")}
            </label>

            <input
              value={phone.value}
              onChange={(e) => {
                phone.onChange(e); // UI format

                const cleaned = e.target.value.replace(/\D/g, "");
                field.onChange("+" + cleaned); // backend value
              }}
              type="tel"
              placeholder="+998 (__) ___-__-__"
              className="w-full bg-surface border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all shadow-sm"
            />

            <FormError message={errors.phone?.message} />
          </div>
        )}
      />

      {!isEditing && (
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-text flex items-center gap-2">
            <Shield className="w-4 h-4 text-primary-500" />
            {t("forms.password")}
          </label>
          <input
            {...register("password")}
            type="password"
            placeholder="••••••••"
            className="w-full bg-surface border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all shadow-sm"
          />
          <FormError message={errors.password?.message} />
        </div>
      )}

      {isEditing && (
        <div className="space-y-3 pt-1 border-t border-border">
          <p className="text-xs text-secondary pt-1">{t("forms.resetPasswordHint")}</p>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-text flex items-center gap-2">
              <Shield className="w-4 h-4 text-primary-500" />
              {t("forms.newPassword")}
            </label>
            <input
              {...register("password")}
              type="password"
              placeholder="••••••••"
              className="w-full bg-surface border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all shadow-sm"
            />
            <FormError message={errors.password?.message} />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-text flex items-center gap-2">
              <Shield className="w-4 h-4 text-primary-500" />
              {t("forms.confirmPassword")}
            </label>
            <input
              {...register("confirm_password")}
              type="password"
              placeholder="••••••••"
              className="w-full bg-surface border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all shadow-sm"
            />
            <FormError message={errors.confirm_password?.message} />
          </div>
        </div>
      )}

      <div className="space-y-1.5">
        <label className="text-sm font-medium text-text flex items-center gap-2">
          <Shield className="w-4 h-4 text-primary-500" />
          {t("forms.role")}
        </label>
        <select
          {...register("role")}
          className="w-full bg-surface border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all shadow-sm cursor-pointer"
        >
          <option value="">{t("forms.selectRole")}</option>
          {ROLE_OPTIONS.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>
        <FormError message={errors.role?.message} />
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium text-text flex items-center gap-2">
          <Clock className="w-4 h-4 text-primary-500" />
          Ish rejimi
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label
            className={`flex items-start gap-2.5 rounded-md border px-3 py-2.5 text-sm cursor-pointer transition-colors ${
              watch("workType") === "SMENA" ? "border-accent bg-accent/5" : "border-border hover:bg-surface-hover"
            }`}
          >
            <input {...register("workType")} type="radio" value="SMENA" className="mt-0.5 accent-primary-600 cursor-pointer" />
            <span>
              <span className="block font-medium text-text">Smenada</span>
              <span className="block text-xs text-secondary">Navbat bo&apos;yicha, smenaga qo&apos;lda biriktiriladi</span>
            </span>
          </label>
          <label
            className={`flex items-start gap-2.5 rounded-md border px-3 py-2.5 text-sm cursor-pointer transition-colors ${
              watch("workType") === "FIXED" ? "border-accent bg-accent/5" : "border-border hover:bg-surface-hover"
            }`}
          >
            <input {...register("workType")} type="radio" value="FIXED" className="mt-0.5 accent-primary-600 cursor-pointer" />
            <span>
              <span className="block font-medium text-text">Aniq ish vaqti</span>
              <span className="block text-xs text-secondary">Har kuni bir xil soatlarda (masalan 09:00–18:00)</span>
            </span>
          </label>
        </div>
        {watch("workType") === "FIXED" && (
          <p className="text-xs text-text-muted">
            Saqlagandan so&apos;ng, xodim sahifasida ish vaqti (bo&apos;lim, soat, kunlar) belgilanadi.
          </p>
        )}
        <FormError message={errors.workType?.message} />
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium text-text flex items-center gap-2">
          <User className="w-4 h-4 text-primary-500" />
          Hikvision Employee No. (ID)
        </label>
        <input
          {...register("employeeNo")}
          placeholder="e.g. 1"
          className="w-full bg-surface border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all shadow-sm"
        />
        <FormError message={errors.employeeNo?.message} />
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium text-text flex items-center gap-2">
          <Calendar className="w-4 h-4 text-primary-500" />
          {t("forms.birthday")}
        </label>
        <input
          {...register("birthday")}
          type="date"
          className="w-full bg-surface border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all shadow-sm"
        />
        <FormError message={errors.birthday?.message} />
      </div>

      <FormButtons onCancel={onCancel} loading={isPending}>
        {isEditing ? t("forms.updateEmployee") : t("forms.addEmployee")}
      </FormButtons>
    </form>
  );
}
