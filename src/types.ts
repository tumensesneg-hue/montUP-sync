/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface HandoverLog {
  id: string;
  step: string; // TUP, Kassubag, Kabag, Sekretaris, Karo TU, Wakil Menteri, Menteri, Back to TUP, Echelon I
  processedBy: string; // e.g. "Admin X", "Admin Y", "TUP Agent"
  status: 'PENDING' | 'DONE';
  timestamp: string;
}

export interface ThreadMessage {
  id: string;
  author: string;
  role: string;
  content: string;
  timestamp: string;
}

export interface Document {
  id: string;
  agendaNumber: string; // Nomor Agenda
  letterNumber: string; // Nomor Surat
  letterDate: string; // Tanggal Surat
  arrivedDate: string; // Tanggal Masuk
  sender: string; // Pengirim
  subject: string; // Perihal
  urgency: 'Biasa' | 'Penting' | 'Segera' | 'Sangat Segera';
  classification: 'Biasa' | 'Terbatas' | 'Rahasia';
  
  // Handover flow: TUP -> Kassubag -> Kabag -> Sekretaris -> Karo TU -> Wakil Menteri -> Menteri -> Back to TUP -> Echelon I
  currentStep: string;
  handoverHistory: HandoverLog[];

  // Document attachment
  fileName?: string;
  fileSize?: string;
  fileUrl?: string; // Data URL or Simulated Link
  
  // Minister output
  dispositionText?: string;
  dispositionOption?: string; // "Tindak Lanjuti", "Bahas Bersama", "Hadiri/Wakili", "Agendakan", "Selesaikan"
  ministerSignature?: string; // canvas draw base64
  ministerNotes?: string;
  ministerSignedAt?: string;

  // Courier signature output
  courierRecipientName?: string;
  courierSignature?: string; // canvas draw base64
  courierDeliveredAt?: string;

  // Archivist dynamic letter number
  archivistLetterNumber?: string;
  archivistCategory?: string;

  // Threads
  thread: ThreadMessage[];
  sheetTab?: string; // Source tab from Google Sheets
}

export interface CustomWidget {
  id: string;
  title: string;
  type: 'stat-total' | 'stat-pending-sig' | 'stat-handover' | 'stat-courier' | 'chart-urgency' | 'chart-handover-funnel' | 'recent-dispositions' | 'widget-custom-text';
  size: 'small' | 'medium' | 'large';
  visible: boolean;
  content?: string; // For text widget or configuration details
}

export interface RoleConfig {
  role: 'Minister' | 'Administrator' | 'Courier' | 'Archivist' | 'Manager';
  name: string;
  permissions: {
    canSignMinister: boolean;
    canCreateDisposition: boolean;
    canAddNotesMinister: boolean;
    canInputData: boolean;
    canEditData: boolean;
    canProcessHandover: boolean;
    canReviseThread: boolean;
    canGenerateReport: boolean;
    canSignCourier: boolean;
    canGenerateLetterNumber: boolean;
    canConfigureRoles: boolean;
  };
}

export interface ArchiveCategory {
  id: string;
  name: string;
  code: string; // e.g. "B-SETNEG", "KP.01", "HM.02"
  format: string; // e.g. "{code}/{index}/2026"
  currentIndex: number;
}
