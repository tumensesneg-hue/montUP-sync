/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Document, RoleConfig, CustomWidget, ArchiveCategory } from './types';

export const INITIAL_DOCUMENTS: Document[] = [
  {
    id: 'DOC-1024',
    agendaNumber: '0032',
    letterNumber: 'B-145/SETNEG-D3/HM.01/2026',
    letterDate: '2026-05-20',
    arrivedDate: '2026-05-22',
    sender: 'Sekretariat Kabinet RI',
    subject: 'Undangan Rapat Terbatas Kabinet tentang Reformasi Birokrasi dan Hubungan Kelembagaan',
    urgency: 'Sangat Segera',
    classification: 'Terbatas',
    currentStep: 'Sekretaris',
    sheetTab: 'Surat Masuk 2026',
    handoverHistory: [
      { id: 'H1', step: 'TUP', processedBy: 'Admin X', status: 'DONE', timestamp: '2026-05-22T08:30:00Z' },
      { id: 'H2', step: 'Kassubag', processedBy: 'Admin Y', status: 'DONE', timestamp: '2026-05-22T10:15:00Z' },
      { id: 'H3', step: 'Kabag', processedBy: 'Admin Z', status: 'DONE', timestamp: '2026-05-23T09:00:00Z' },
      { id: 'H4', step: 'Sekretaris', processedBy: 'Sekretaris Utama', status: 'PENDING', timestamp: '2026-05-23T14:40:00Z' }
    ],
    fileName: 'Undangan_Rapat_Kabinet_052026.pdf',
    fileSize: '1.2 MB',
    fileUrl: '#',
    thread: [
      { id: 'T1', author: 'Admin X', role: 'TUP Admin', content: 'Surat masuk diterima fisik dari utusan Seskab. Diinput ke e-Agenda.', timestamp: '2026-05-22T08:31:00Z' },
      { id: 'T2', author: 'Admin Y', role: 'Kassubag', content: 'Telah terverifikasi kesesuaian lampiran agenda rapat terlampir.', timestamp: '2026-05-22T10:16:00Z' },
      { id: 'T3', author: 'Admin Z', role: 'Kabag', content: 'Diteruskan ke Sekretaris untuk diajukan ke Karo TU dan Menteri.', timestamp: '2026-05-23T09:05:00Z' }
    ]
  },
  {
    id: 'DOC-1025',
    agendaNumber: '0033',
    letterNumber: 'B-389/M-KEU/MK.02/2026',
    letterDate: '2026-05-24',
    arrivedDate: '2026-05-25',
    sender: 'Kementerian Keuangan RI',
    subject: 'Penyampaian Rancangan Anggaran Tambahan Belanja Operasional Pemeliharaan Gedung Kantor',
    urgency: 'Penting',
    classification: 'Biasa',
    currentStep: 'Menteri',
    sheetTab: 'Disposisi Menteri',
    handoverHistory: [
      { id: 'H5', step: 'TUP', processedBy: 'Admin X', status: 'DONE', timestamp: '2026-05-25T09:00:00Z' },
      { id: 'H6', step: 'Kassubag', processedBy: 'Admin Y', status: 'DONE', timestamp: '2026-05-25T11:00:00Z' },
      { id: 'H7', step: 'Kabag', processedBy: 'Admin Z', status: 'DONE', timestamp: '2026-05-25T14:30:00Z' },
      { id: 'H8', step: 'Sekretaris', processedBy: 'Sekretaris Utama', status: 'DONE', timestamp: '2026-05-26T10:00:00Z' },
      { id: 'H9', step: 'Karo TU', processedBy: 'Karo Tata Usaha', status: 'DONE', timestamp: '2026-05-26T16:00:00Z' },
      { id: 'H10', step: 'Wakil Menteri', processedBy: 'Wakil Menteri', status: 'DONE', timestamp: '2026-05-27T11:30:00Z' },
      { id: 'H11', step: 'Menteri', processedBy: 'Menteri Utama', status: 'PENDING', timestamp: '2026-05-27T14:00:00Z' }
    ],
    fileName: 'Rancangan_Belanja_Operasional_2026.xlsx',
    fileSize: '4.8 MB',
    fileUrl: '#',
    thread: [
      { id: 'T4', author: 'Admin X', role: 'TUP Admin', content: 'Surat masuk dari Kemenkeu, lampiran lengkap via e-mail.', timestamp: '2026-05-25T09:02:00Z' },
      { id: 'T5', author: 'Karo Tata Usaha', role: 'Karo TU', content: 'Sudah diparaf koordinasi keuangan. Layak diajukan ke Menteri.', timestamp: '2026-05-26T16:05:00Z' },
      { id: 'T6', author: 'Wakil Menteri', role: 'Wakil Menteri', content: 'Rekomendasi setuju untuk ditambah. Mohon keputusan akhir Menteri.', timestamp: '2026-05-27T11:35:00Z' }
    ]
  },
  {
    id: 'DOC-1026',
    agendaNumber: '0034',
    letterNumber: 'UND-889/SETNEG/05/2026',
    letterDate: '2026-05-26',
    arrivedDate: '2026-05-27',
    sender: 'Kementerian BUMN',
    subject: 'Penyampaian Laporan Kinerja BUMN Triwulan I & Rapat Koordinasi Restrukturisasi',
    urgency: 'Biasa',
    classification: 'Biasa',
    currentStep: 'TUP',
    sheetTab: 'Surat Keluar 2026',
    handoverHistory: [
      { id: 'H12', step: 'TUP', processedBy: 'Admin X', status: 'PENDING', timestamp: '2026-05-27T08:00:00Z' }
    ],
    fileName: 'Laporan_Kinerja_TriwulanI_BUMN.pdf',
    fileSize: '8.4 MB',
    fileUrl: '#',
    thread: []
  }
];

export const DEFAULT_ROLES_CONFIG: RoleConfig[] = [
  {
    role: 'Minister',
    name: 'Menteri Utama',
    permissions: {
      canSignMinister: true,
      canCreateDisposition: true,
      canAddNotesMinister: true,
      canInputData: false,
      canEditData: false,
      canProcessHandover: false,
      canReviseThread: false,
      canGenerateReport: false,
      canSignCourier: false,
      canGenerateLetterNumber: false,
      canConfigureRoles: false
    }
  },
  {
    role: 'Administrator',
    name: 'Administrator Center (X/Y/Z)',
    permissions: {
      canSignMinister: false,
      canCreateDisposition: false,
      canAddNotesMinister: false,
      canInputData: true,
      canEditData: true,
      canProcessHandover: true,
      canReviseThread: true,
      canGenerateReport: true,
      canSignCourier: false,
      canGenerateLetterNumber: false,
      canConfigureRoles: false
    }
  },
  {
    role: 'Courier',
    name: 'Courier Delivery Team',
    permissions: {
      canSignMinister: false,
      canCreateDisposition: false,
      canAddNotesMinister: false,
      canInputData: false,
      canEditData: false,
      canProcessHandover: false,
      canReviseThread: false,
      canGenerateReport: false,
      canSignCourier: true,
      canGenerateLetterNumber: false,
      canConfigureRoles: false
    }
  },
  {
    role: 'Archivist',
    name: 'Arsiparis Utama',
    permissions: {
      canSignMinister: false,
      canCreateDisposition: false,
      canAddNotesMinister: false,
      canInputData: false,
      canEditData: false,
      canProcessHandover: false,
      canReviseThread: false,
      canGenerateReport: false,
      canSignCourier: false,
      canGenerateLetterNumber: true,
      canConfigureRoles: false
    }
  },
  {
    role: 'Manager',
    name: 'System Super Administrator',
    permissions: {
      canSignMinister: true,
      canCreateDisposition: true,
      canAddNotesMinister: true,
      canInputData: true,
      canEditData: true,
      canProcessHandover: true,
      canReviseThread: true,
      canGenerateReport: true,
      canSignCourier: true,
      canGenerateLetterNumber: true,
      canConfigureRoles: true
    }
  }
];

export const INITIAL_WIDGETS: CustomWidget[] = [
  { id: 'w-1', title: 'Total Active Letters', type: 'stat-total', size: 'small', visible: true },
  { id: 'w-2', title: 'Pending Minister Signatures', type: 'stat-pending-sig', size: 'small', visible: true },
  { id: 'w-3', title: 'In-Transit Handover Progress', type: 'stat-handover', size: 'small', visible: true },
  { id: 'w-4', title: 'Document Urgency Spreads', type: 'chart-urgency', size: 'medium', visible: true },
  { id: 'w-5', title: 'Handover Funnel Status', type: 'chart-handover-funnel', size: 'medium', visible: true },
  { id: 'w-6', title: 'Minister Dispositions', type: 'recent-dispositions', size: 'large', visible: true }
];

export const INITIAL_ARCHIVE_CATEGORIES: ArchiveCategory[] = [
  { id: 'c-1', name: 'Surat Keputusan Menteri (SK)', code: 'SK/M-SETNEG', format: '{code}/{index}/05/2026', currentIndex: 12 },
  { id: 'c-2', name: 'Surat Tugas (ST)', code: 'ST/SETNEG', format: '{code}/{index}/05/2026', currentIndex: 45 },
  { id: 'c-3', name: 'Nota Dinas Pimpinan (ND)', code: 'ND/TU-SETNEG', format: '{code}/{index}/05/2026', currentIndex: 92 },
  { id: 'c-4', name: 'Surat Undangan Dinas (UND)', code: 'UND/SETNEG', format: '{code}/{index}/05/2026', currentIndex: 201 }
];

export const HANDOVER_FLOW_STEPS = [
  'TUP',
  'Kassubag',
  'Kabag',
  'Sekretaris',
  'Karo TU',
  'Wakil Menteri',
  'Menteri',
  'Back to TUP',
  'Echelon I'
];
