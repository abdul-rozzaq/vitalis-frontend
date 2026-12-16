import { District } from "@/shared/types/localtion";
import { AppointmentFile, Assignment, Prescription } from "../appointments/types";
import { DiagnosticOrder } from "../diagnostics/types";
import { LabOrder } from "../lab/types";

export type DocumentType = "PASSPORT" | "BIRTH_CERTIFICATE" | "FOREIGN_PASSPORT" | "RESIDENCE_PERMIT";

export type BloodType = "O_POSITIVE" | "O_NEGATIVE" | "A_POSITIVE" | "A_NEGATIVE" | "B_POSITIVE" | "B_NEGATIVE" | "AB_POSITIVE" | "AB_NEGATIVE";

export interface PatientSource {
  id: string;
  name: string;
}

export interface Patient {
  id: string;
  first_name: string;
  last_name: string;
  phone_number?: string | null;
  gender: "male" | "female";
  birth_date: string | null;
  address?: string;
  source?: PatientSource | null;
  document_type?: DocumentType | null;
  document_series?: string | null;
  document_number?: string | null;
  pinfl?: string | null;
  blood_type: BloodType | null;
  district?: District | null;
  country?: string | null;
  city?: string | null;
  createdAt?: string;
}

export interface AppointmentTimelineItem {
  id: string;
  assignmentId?: string;
  dateTime: string;
  conclusion?: string | null;
  files?: AppointmentFile[];
  assignment: Assignment;
  caseStep?: { case?: { id: string; status: CaseStatus } | null } | null;
}

export type CaseStatus = "ACTIVE" | "COMPLETED" | "CANCELLED";
export type CaseStepType = "CHECKIN" | "CONSULTATION" | "LAB" | "PROCEDURE" | "REFERRAL" | "DISCHARGE" | "DIAGNOSTIC" | "OPERATION";
export type CaseStepStatus = "PENDING" | "IN_PROGRESS" | "DONE" | "CANCELLED";

export interface CaseStep {
  id: string;
  caseId: string;
  type: CaseStepType;
  paymentStatus?: "PAID" | "UNPAID" | null;
  status: CaseStepStatus;
  note?: string | null;
  createdAt: string;
  completedAt?: string | null;
  assignmentId?: string | null;
  appointmentId?: string | null;
  assignment?: Assignment | null;
  appointment?: AppointmentTimelineItem | null;
  case: { id: string; status: CaseStatus };
  prescription?: Prescription | null;
  labOrders?: LabOrder[] | null;
  diagnosticOrder?: DiagnosticOrder | null;
  procedureOrder?: any | null; // ProcedureOrder
}

export type CaseBillingMode = "PER_SERVICE" | "MASTER";

export interface PatientCase {
  id: string;
  patientId: string;
  status: CaseStatus;
  billingMode: CaseBillingMode;
  chiefComplaint?: string | null;
  openedAt: string;
  closedAt?: string | null;
  steps: CaseStep[];
  createdAt: string;
}

export type SheetMode = "checkin" | "visit" | "edit" | "editAppointment" | null;

export interface AssignmentSource {
  id: string;
  user: { id?: string; first_name: string; last_name: string; role: string };
  department: { name: string; price: number };
  room?: { name: string } | null;
}

export interface AppointmentFormPayload {
  patientId: string;
  assignmentId: string;
  dateTime: string;
  status?: "PENDING" | "CONFIRMED" | "CANCELLED" | "COMPLETED";
}

export type NewPatientPayload = {
  first_name: string;
  last_name: string;
  phone_number?: string | null;
  gender: "male" | "female";
  birth_date: string;
  address?: string;
  sourceId?: string | null;
  document_type?: "PASSPORT" | "BIRTH_CERTIFICATE" | "FOREIGN_PASSPORT" | "RESIDENCE_PERMIT" | null;
  document_series?: string | null;
  document_number?: string | null;
  pinfl?: string | null;
  districtId?: string | null;
  country?: string | null;
  city?: string | null;
};

export interface DailyNote {
  date: string;
  note: string;
}

export interface MedicalCard003Summary {
  id: string;
  admissionDate: string;
  dischargeDate: string | null;
  departmentName: string | null;
  doctorName: string | null;
  diagnosisFinal: string | null;
  diagnosisInitial: string | null;
  createdAt: string;
}

export interface MedicalCard003 extends MedicalCard003Summary {
  wardNumber: string | null;
  nurseName: string | null;
  complaints: string | null;
  anamnesis: string | null;
  lifeAnamnesis: string | null;
  treatment: string | null;
  dailyNotes: DailyNote[];
  patient: {
    id: string;
    first_name: string;
    last_name: string;
    birth_date: string;
    gender: string;
    phone_number: string;
    blood_type: string | null;
    pinfl: string | null;
    address: string | null;
    country?: string | null;
    city?: string | null;
    district: { name: string; region: { name: string } | null } | null;
  };
}
