import { INVOICE_STATUS_CONFIG } from "./style-colors";

export type InvoiceStatus = "DRAFT" | "ISSUED" | "PARTIALLY_PAID" | "PAID" | "CANCELLED";

export type PaymentMethod = "CASH" | "CARD" | "TRANSFER" | "OTHER";

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  CASH: "Naqd",
  CARD: "Karta",
  TRANSFER: "O'tkazma",
  OTHER: "Boshqa",
};

export interface InvoiceItem {
  detailHref?: string | null;
  id: string;
  description: string;
  quantity: number;
  unitPrice: string;
  totalPrice: string;
  sourceType: string;
  createdAt: string;
  billedAmount?: string;
  remainingAmount?: string;
  isPaid?: boolean;
  paidAmount?: string;
  journalItemId?: string | null;
  canCancel?: boolean;
  createdBy?: { id: string; first_name: string; last_name: string } | null;
}
export interface InvoicePayment {
  id: string;
  invoiceId: string;
  cashAmount: string;
  bonusAmount: string;
  totalAmount: string;
  paymentMethod?: string | null;
  note?: string | null;
  createdById: string;
  createdAt: string;
  invoice?: Invoice;
  createdBy?: { id: string; first_name: string; last_name: string; role: string };
}

export interface Invoice {
  invoiceKind?: "SINGLE" | "JOURNAL";
  appointmentDoctorName?: string | null;
  departmentName?: string | null;
  isJournal?: boolean;
  journalId?: string | null;
  billedAmount?: string;
  unbilledAmount?: string;
  unpaidAmount?: string;
  issuedInvoices?: Invoice[];
  id: string;
  patientId: string;
  status: InvoiceStatus;
  totalAmount: string;
  paidCash: string;
  paidBonus: string;
  sourceType: string;
  sourceId: string;
  dueDate?: string;
  note?: string;
  createdAt: string;
  patient?: { id: string; first_name: string; last_name: string };
  items: InvoiceItem[];
  payments: InvoicePayment[]
}


export const SOURCE_LABELS: Record<string, string> = {
  WARD: "Palata",
  APPOINTMENT: "Qabul",
  LAB_ORDER: "Laboratoriya",
  MANUAL: "Qo'lda",
  CASE: "Umumiy hisob",
};
