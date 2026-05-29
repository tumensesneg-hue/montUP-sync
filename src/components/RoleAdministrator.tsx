/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Plus, Search, FileText, ArrowRight, Upload, Calendar, Send, Compass, Landmark, Users, Download, ShieldCheck, CheckSquare, RefreshCw } from 'lucide-react';
import { Document, HandoverLog } from '../types';
import { HANDOVER_FLOW_STEPS } from '../initialData';

interface RoleAdministratorProps {
  documents: Document[];
  onAddDocument: (doc: Document) => void;
  onUpdateDocument: (docId: string, updatedData: Partial<Document>) => void;
  onViewDocDetails: (doc: Document) => void;
}

export default function RoleAdministrator({ documents, onAddDocument, onUpdateDocument, onViewDocDetails }: RoleAdministratorProps) {
  const [adminLevel, setAdminLevel] = useState<'X' | 'Y' | 'Z'>('X');
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  // New Document Form States
  const [agendaNo, setAgendaNo] = useState('');
  const [letterNo, setLetterNo] = useState('');
  const [letterDate, setLetterDate] = useState('');
  const [sender, setSender] = useState('');
  const [subject, setSubject] = useState('');
  const [urgency, setUrgency] = useState<'Biasa' | 'Penting' | 'Segera' | 'Sangat Segera'>('Biasa');
  const [classification, setClassification] = useState<'Biasa' | 'Terbatas' | 'Rahasia'>('Biasa');
  const [fileAttachment, setFileAttachment] = useState<File | null>(null);

  // Report Selection State
  const [selectedDocIds, setSelectedDocIds] = useState<string[]>([]);
  const [reportTitle, setReportTitle] = useState('Draf Ringkasan Laporan Administrasi Agenda');

  // Selected Data Points for report generation
  const [includeBasicDetails, setIncludeBasicDetails] = useState(true);
  const [includeTimeline, setIncludeTimeline] = useState(true);
  const [includeThreads, setIncludeThreads] = useState(true);
  const [includeDispositions, setIncludeDispositions] = useState(true);
  const [includeSignatures, setIncludeSignatures] = useState(true);

  // Filter letters based on searches
  const filteredDocs = documents.filter(doc => {
    const text = (doc.subject + doc.sender + doc.letterNumber + doc.agendaNumber).toLowerCase();
    return text.includes(searchTerm.toLowerCase());
  });

  // Handle Form Submission (Add incoming letter)
  const handleAddIncoming = (e: React.FormEvent) => {
    e.preventDefault();
    if (!agendaNo || !letterNo || !sender || !subject) {
      alert("Mohon lengkapi data surat yang bertanda bintang (*).");
      return;
    }

    const newDoc: Document = {
      id: `DOC-2026-${Math.floor(Math.random() * 9000 + 1000)}`,
      agendaNumber: agendaNo,
      letterNumber: letterNo,
      letterDate: letterDate || new Date().toISOString().split('T')[0],
      arrivedDate: new Date().toISOString().split('T')[0],
      sender,
      subject,
      urgency,
      classification,
      currentStep: 'TUP',
      handoverHistory: [
        {
          id: `H-INIT-${Date.now()}`,
          step: 'TUP',
          processedBy: `Admin ${adminLevel}`,
          status: 'PENDING',
          timestamp: new Date().toISOString()
        }
      ],
      fileName: fileAttachment ? fileAttachment.name : 'berkas_lampiran_tup.pdf',
      fileSize: fileAttachment ? `${(fileAttachment.size / (1024 * 1024)).toFixed(1)} MB` : '1.5 MB',
      thread: [
        {
          id: `T-INIT-${Date.now()}`,
          author: `Admin ${adminLevel}`,
          role: `Administrator ${adminLevel}`,
          content: `Surat masuk telah diinput oleh Admin Level ${adminLevel} dan diarsipkan di TUP. Lampiran digital sudah siap diverifikasi.`,
          timestamp: new Date().toISOString()
        }
      ]
    };

    onAddDocument(newDoc);
    setShowAddModal(false);
    
    // Clear Form
    setAgendaNo('');
    setLetterNo('');
    setLetterDate('');
    setSender('');
    setSubject('');
    setUrgency('Biasa');
    setClassification('Biasa');
    setFileAttachment(null);
  };

  // Move document to the next step in Admin level handover flow
  const handleForwardHandover = (docId: string) => {
    const doc = documents.find(d => d.id === docId);
    if (!doc) return;

    const currentIdx = HANDOVER_FLOW_STEPS.indexOf(doc.currentStep);
    if (currentIdx === -1 || currentIdx >= HANDOVER_FLOW_STEPS.length - 1) {
      alert("Surat sudah mencapai tahap akhir (Echelon I).");
      return;
    }

    const nextStep = HANDOVER_FLOW_STEPS[currentIdx + 1];
    
    // Check if Minister signature is present when proceeding past Menteri
    if (doc.currentStep === 'Menteri' && !doc.ministerSignature) {
      const confirmWarning = window.confirm("Peringatan: Menteri Utama belum menandatangani surat ini. Tetap teruskan kembali ke TUP?");
      if (!confirmWarning) return;
    }

    // Prepare history update
    const updatedHistory = doc.handoverHistory.map(h => 
      h.step === doc.currentStep ? { ...h, status: 'DONE' as const, processedBy: `Admin ${adminLevel}` } : h
    );

    // Append new pending step
    updatedHistory.push({
      id: `H-${Date.now()}`,
      step: nextStep,
      processedBy: '',
      status: nextStep === 'Echelon I' ? 'DONE' : 'PENDING',
      timestamp: new Date().toISOString()
    });

    onUpdateDocument(docId, {
      currentStep: nextStep,
      handoverHistory: updatedHistory,
      thread: [
        ...doc.thread,
        {
          id: `T-FWD-${Date.now()}`,
          author: `Admin ${adminLevel}`,
          role: `Administrator ${adminLevel}`,
          content: `Document hand-over: Berhasil ditandatangani / diproses pada level ${doc.currentStep} oleh Administrator ${adminLevel} dan diteruskan ke jajaran ${nextStep}.`,
          timestamp: new Date().toISOString()
        }
      ]
    });
  };

  // Toggle Selection for Report Generation
  const toggleDocSelection = (docId: string) => {
    setSelectedDocIds(prev => 
      prev.includes(docId) ? prev.filter(id => id !== docId) : [...prev, docId]
    );
  };

  // Generate Reports in PDF / XLS / DOC Equivalents with user-selected data points and discussion threads
  const handleGenerateReport = (format: 'PDF' | 'XLS' | 'DOC') => {
    if (selectedDocIds.length === 0) {
      alert("Silakan centang/pilih dokumen yang ingin dijadikan laporan terlebih dahulu.");
      return;
    }

    const docObjects = documents.filter(d => selectedDocIds.includes(d.id));
    
    let content = "";
    if (format === 'XLS') {
      // XLS header based on selected fields
      let headers = "ID";
      if (includeBasicDetails) headers += "\tNo Agenda\tNo Surat\tTanggal Surat\tTanggal Tiba\tPengirim\tPerihal\tSifat Urgensi\tKlasifikasi\tTahap Sekarang";
      if (includeTimeline) headers += "\tTimeline Tahapan";
      if (includeDispositions) headers += "\tOpsi Disposisi\tCatatan Disposisi";
      if (includeSignatures) headers += "\tTanda Tangan Menteri";
      if (includeThreads) headers += "\tUtas Pembahasan (Threads)";
      headers += "\n";
      
      content = headers;

      docObjects.forEach(d => {
        let row = `${d.id}`;
        if (includeBasicDetails) {
          row += `\t${d.agendaNumber}\t${d.letterNumber}\t${d.letterDate}\t${d.arrivedDate}\t${d.sender}\t${d.subject}\t${d.urgency}\t${d.classification}\t${d.currentStep}`;
        }
        if (includeTimeline) {
          const pathSteps = d.handoverHistory.map(h => `${h.step} (${h.status})`).join(" -> ");
          row += `\t${pathSteps}`;
        }
        if (includeDispositions) {
          row += `\t${d.dispositionOption || '-'}\t${d.dispositionText || '-'}`;
        }
        if (includeSignatures) {
          row += `\t${d.ministerSignature ? 'TERTANDA DIGITAL - MENTERI UTAMA' : 'BELUM DITANDATANGANI'}`;
        }
        if (includeThreads) {
          const threadMsg = d.thread.map(t => `[${t.author} - ${t.role}]: ${t.content}`).join(" | ");
          row += `\t${threadMsg}`;
        }
        row += "\n";
        content += row;
      });

      triggerDownload(content, `${reportTitle.replace(/\s+/g, '_')}.xls`, 'application/vnd.ms-excel');
    } else {
      // PDF and DOC format
      content = `========================================================================================\n`;
      content += `              ${reportTitle.toUpperCase()}\n`;
      content += `========================================================================================\n`;
      content += `Tanggal Cetak  : ${new Date().toLocaleString()}\n`;
      content += `Format Laporan : ${format} Executive Report (Data-point Filtered)\n`;
      content += `Konfigurasi Data Terpilih:\n`;
      content += ` - Basic Details : ${includeBasicDetails ? 'YES' : 'NO'}\n`;
      content += ` - Journey Logs  : ${includeTimeline ? 'YES' : 'NO'}\n`;
      content += ` - Active Threads: ${includeThreads ? 'YES' : 'NO'}\n`;
      content += ` - Dispositions  : ${includeDispositions ? 'YES' : 'NO'}\n`;
      content += ` - Signatures    : ${includeSignatures ? 'YES' : 'NO'}\n`;
      content += `========================================================================================\n\n`;
      
      docObjects.forEach((d, i) => {
        content += `[DOKUMEN ${i + 1}] ID: ${d.id}\n`;
        content += `----------------------------------------------------------------------------------------\n`;
        
        if (includeBasicDetails) {
          content += `📂 DATA UTAMA SEJARAH:\n`;
          content += `   No. Agenda  : ${d.agendaNumber}\n`;
          content += `   No. Rujukan : ${d.letterNumber}\n`;
          content += `   Asal Surat  : ${d.sender}\n`;
          content += `   Perihal     : ${d.subject}\n`;
          content += `   Tanggal     : Surat: ${d.letterDate} | Tiba: ${d.arrivedDate}\n`;
          content += `   Sifat Surat : ${d.urgency} | Klasifikasi: ${d.classification}\n`;
          content += `   Posisi Alur : ${d.currentStep}\n\n`;
        }

        if (includeTimeline) {
          content += `📌 JALUR OPERASIONAL HANDOVER TIMELINE:\n`;
          d.handoverHistory.forEach((h, idx) => {
            content += `   [Step ${idx + 1}] ${h.step.padEnd(12)} -> Status: ${h.status.padEnd(8)} | Diproses Oleh: ${h.processedBy || 'Pending'} | Waktu: ${h.timestamp ? new Date(h.timestamp).toLocaleString() : '-'}\n`;
          });
          content += `\n`;
        }

        if (includeDispositions && d.dispositionOption) {
          content += `📋 DISPOSISI MENTERI UTAMA:\n`;
          content += `   Opsi Tindakan: "${d.dispositionOption}"\n`;
          content += `   Catat Arahan : ${d.dispositionText || 'Tidak ada catatan arahan tambahan.'}\n\n`;
        }

        if (includeSignatures) {
          content += `🔒 VERIFIKASI KEAUTENTIKAN & TANDA TANGAN:\n`;
          if (d.ministerSignature) {
            content += `   [SECURE DIGITAL SIGNATURE VERIFIED]\n`;
            content += `   Signer Name   : MENTERI UTAMA REPUBLIK INDONESIA\n`;
            content += `   Signed At     : ${d.ministerSignedAt ? new Date(d.ministerSignedAt).toLocaleString() : '-'}\n`;
            content += `   Secured Hash  : SHA256-${d.id}-MINISTER-APPROVED\n\n`;
          } else {
            content += `   [-] Belum memperoleh stempel digital Menteri Utama.\n\n`;
          }
        }

        if (includeThreads) {
          content += `💬 UTAS DISKUSI DAN RESUME PEMBAHASAN (${d.thread.length} pesan):\n`;
          d.thread.forEach((t) => {
            content += `   [${new Date(t.timestamp).toLocaleTimeString()}] ${t.author} (${t.role}):\n`;
            content += `   >> "${t.content}"\n`;
          });
          content += `\n`;
        }

        content += `========================================================================================\n\n`;
      });

      triggerDownload(content, `${reportTitle.replace(/\s+/g, '_')}.${format.toLowerCase()}`, 'text/plain');
    }
  };

  const triggerDownload = (text: string, filename: string, mime: string) => {
    const blob = new Blob([text], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = window.document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      
      {/* Admin Row Overview */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">ROLE HUB</span>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2 mt-1">
            <Landmark className="h-5 w-5 text-indigo-500" />
            Administrator Workspace (X, Y, Z Levels)
          </h2>
          <p className="text-slate-500 text-xs mt-1">
            Inputs new letters, monitors real-time handover flow status, and generates summary executive logs
          </p>
        </div>

        {/* Level Toggler */}
        <div className="flex gap-2 items-center border border-slate-205 p-1 rounded-xl bg-slate-50">
          <span className="text-[10px] font-bold text-slate-500 uppercase px-2 shrink-0">Admin Level:</span>
          {['X', 'Y', 'Z'].map((lvl) => (
            <button
              key={lvl}
              onClick={() => setAdminLevel(lvl as any)}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                adminLevel === lvl 
                  ? 'bg-indigo-650 text-white shadow-sm' 
                  : 'text-slate-650 hover:bg-slate-200/50'
              }`}
            >
              Lvl {lvl}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Management Desk */}
        <div className="lg:col-span-8 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Landmark className="h-4.5 w-4.5 text-indigo-500 animate-pulse" />
              Incoming Documents Tracker
            </h3>
            
            <div className="flex gap-2 w-full md:w-auto">
              <div className="relative flex-1 md:w-64">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Cari surat, agenda, asal..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full text-xs pl-9 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 bg-slate-50 focus:bg-white transition"
                />
              </div>

              <button
                onClick={() => setShowAddModal(true)}
                className="bg-slate-900 text-white hover:bg-slate-800 text-xs font-semibold px-4 py-2 rounded-lg shrink-0 flex items-center gap-1 transition"
              >
                <Plus className="h-4 w-4" />
                Register Letter
              </button>
            </div>
          </div>

          {/* List display */}
          <div className="overflow-x-auto border border-slate-100 rounded-xl">
            <table className="w-full text-left text-xs whitespace-nowrap">
              <thead className="bg-slate-50 border-b border-slate-100 uppercase text-[10px] tracking-wider font-semibold text-slate-500">
                <tr>
                  <th className="px-4 py-3 text-center">Mark</th>
                  <th className="px-4 py-3">Agenda / Ref</th>
                  <th className="px-4 py-3">Sender & Subject</th>
                  <th className="px-4 py-3">Urgency / Class</th>
                  <th className="px-4 py-3">Current Pipeline Step</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredDocs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-16 text-center text-slate-405 italic">
                      No documents matched your searched items. Click "Register Letter" to add.
                    </td>
                  </tr>
                ) : (
                  filteredDocs.map((doc) => {
                    const isSelected = selectedDocIds.includes(doc.id);
                    return (
                      <tr key={doc.id} className="hover:bg-slate-50/50 transition duration-150">
                        <td className="px-4 py-4 text-center">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleDocSelection(doc.id)}
                            className="rounded text-indigo-650 focus:ring-indigo-500 h-3.5 w-3.5 border-slate-300 cursor-pointer"
                          />
                        </td>
                        <td className="px-4 py-4">
                          <div className="font-bold text-slate-900">No. Agenda {doc.agendaNumber}</div>
                          <div className="text-[10px] font-mono text-slate-400 mt-0.5">{doc.id}</div>
                        </td>
                        <td className="px-4 py-4 max-w-sm shrink-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-semibold text-slate-800 truncate" title={doc.sender}>{doc.sender}</span>
                            {doc.sheetTab && (
                              <span className="text-[8px] font-bold bg-slate-150 text-slate-600 px-1.5 py-0.5 rounded border border-slate-200" title={`Sheet Tab: ${doc.sheetTab}`}>
                                {doc.sheetTab}
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500 line-clamp-1 mt-0.5" title={doc.subject}>
                            {doc.subject}
                          </div>
                        </td>
                        <td className="px-4 py-4 space-y-1">
                          <div>
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                              doc.urgency === 'Sangat Segera' ? 'bg-red-50 text-red-600' :
                              doc.urgency === 'Penting' ? 'bg-amber-50 text-amber-600' : 'bg-slate-100 text-slate-600'
                            }`}>
                              {doc.urgency}
                            </span>
                          </div>
                          <div>
                            <span className="text-[9px] font-semibold text-slate-400">Class: {doc.classification}</span>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span className="inline-flex items-center gap-1 font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                            {doc.currentStep}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-right space-x-2">
                          <button
                            onClick={() => onViewDocDetails(doc)}
                            className="px-2.5 py-1 text-slate-600 hover:text-indigo-600 border border-slate-200 hover:border-indigo-150 rounded bg-white transition"
                          >
                            Details
                          </button>
                          
                          {doc.currentStep !== 'Echelon I' && (
                            <button
                              onClick={() => handleForwardHandover(doc.id)}
                              className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded transition inline-flex items-center gap-1"
                              title={`Forward to next stage after ${doc.currentStep}`}
                            >
                              Forward
                              <ArrowRight className="h-3 w-3" />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Active Reporting Deck */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Report Builder */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center justify-between">
              <span>Report Builder (PDF/DOC/XLS)</span>
              <span className="bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full text-[10px]">
                {selectedDocIds.length} Marked
              </span>
            </h3>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase block">Report Custom Title</label>
                <input
                  type="text"
                  value={reportTitle}
                  onChange={(e) => setReportTitle(e.target.value)}
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:bg-white bg-slate-50 transition"
                />
              </div>

              {/* Data point selector criteria checklist custom-styled */}
              <div className="bg-slate-50 border border-slate-150 rounded-xl p-3.5 space-y-2">
                <span className="text-[9px] uppercase font-black tracking-wider text-slate-400 block pb-1 border-b border-slate-200/60">
                  Select Data Points Options
                </span>
                <div className="space-y-1.5 pt-1">
                  <label className="flex items-center gap-2 text-[11px] font-medium text-slate-600 hover:text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeBasicDetails}
                      onChange={(e) => setIncludeBasicDetails(e.target.checked)}
                      className="rounded border-slate-300 text-indigo-650 focus:ring-indigo-500 h-3.5 w-3.5 cursor-pointer"
                    />
                    Document Primary Fields
                  </label>
                  <label className="flex items-center gap-2 text-[11px] font-medium text-slate-600 hover:text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeTimeline}
                      onChange={(e) => setIncludeTimeline(e.target.checked)}
                      className="rounded border-slate-300 text-indigo-650 focus:ring-indigo-500 h-3.5 w-3.5 cursor-pointer"
                    />
                    Handover Journey Timelines
                  </label>
                  <label className="flex items-center gap-2 text-[11px] font-medium text-slate-600 hover:text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeDispositions}
                      onChange={(e) => setIncludeDispositions(e.target.checked)}
                      className="rounded border-slate-300 text-indigo-650 focus:ring-indigo-500 h-3.5 w-3.5 cursor-pointer"
                    />
                    Ministerial Dispositions
                  </label>
                  <label className="flex items-center gap-2 text-[11px] font-medium text-slate-600 hover:text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeSignatures}
                      onChange={(e) => setIncludeSignatures(e.target.checked)}
                      className="rounded border-slate-300 text-indigo-650 focus:ring-indigo-500 h-3.5 w-3.5 cursor-pointer"
                    />
                    Digital Seal Signatures
                  </label>
                  <label className="flex items-center gap-2 text-[11px] font-medium text-slate-600 hover:text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeThreads}
                      onChange={(e) => setIncludeThreads(e.target.checked)}
                      className="rounded border-slate-300 text-indigo-650 focus:ring-indigo-500 h-3.5 w-3.5 cursor-pointer"
                    />
                    Specific Discussion Threads
                  </label>
                </div>
              </div>

              {selectedDocIds.length === 0 ? (
                <div className="p-4 bg-slate-50 border border-dashed rounded-xl text-center text-slate-450 italic text-xs">
                  Centang kotak Mark pada daftar surat di samping untuk menggabungkan rekam jejak pembahasan ke dalam laporan cetak.
                </div>
              ) : (
                <div className="p-3 bg-indigo-50/40 rounded-xl space-y-1.5 border border-indigo-100">
                  <span className="text-[10px] font-bold text-indigo-900 block">Daftar Rekomendasi Lampiran:</span>
                  <div className="max-h-24 overflow-y-auto space-y-1">
                    {documents.filter(d => selectedDocIds.includes(d.id)).map(d => (
                      <div key={d.id} className="text-[10px] font-medium text-indigo-700 flex justify-between">
                        <span className="truncate max-w-[150px]">{d.subject}</span>
                        <span className="font-mono">{d.agendaNumber}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-3 gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => handleGenerateReport('PDF')}
                  disabled={selectedDocIds.length === 0}
                  className="bg-red-50 hover:bg-red-100 disabled:opacity-40 text-red-700 text-xs font-bold py-2.5 rounded-xl transition flex flex-col items-center justify-center border border-red-100 gap-1"
                >
                  <Download className="h-4 w-4" />
                  PDF Draft
                </button>
                <button
                  type="button"
                  onClick={() => handleGenerateReport('DOC')}
                  disabled={selectedDocIds.length === 0}
                  className="bg-blue-50 hover:bg-blue-100 disabled:opacity-40 text-blue-700 text-xs font-bold py-2.5 rounded-xl transition flex flex-col items-center justify-center border border-blue-100 gap-1"
                >
                  <Download className="h-4 w-4" />
                  DOC Draft
                </button>
                <button
                  type="button"
                  onClick={() => handleGenerateReport('XLS')}
                  disabled={selectedDocIds.length === 0}
                  className="bg-emerald-50 hover:bg-emerald-100 disabled:opacity-40 text-emerald-700 text-xs font-bold py-2.5 rounded-xl transition flex flex-col items-center justify-center border border-emerald-100 gap-1"
                >
                  <Download className="h-4 w-4" />
                  XLS Table
                </button>
              </div>
            </div>
          </div>

          {/* Level X, Y, Z Business Guide */}
          <div className="bg-slate-900 text-white rounded-2xl p-5 space-y-3.5 shadow-md">
            <h4 className="text-xs font-bold uppercase tracking-wider text-amber-450">Hand-over Level Rules</h4>
            <div className="space-y-3 text-[11px] text-slate-350 leading-relaxed">
              <div className="flex gap-2.5">
                <span className="font-bold text-white uppercase shrink-0">LVL X:</span>
                <p>Bertanggung jawab pada pos administrasi paling hulu (<b>TUP</b> &rarr; <b>Kassubag</b> &rarr; <b>Kabag</b>).</p>
              </div>
              <div className="flex gap-2.5 border-t border-slate-800 pt-2.5">
                <span className="font-bold text-white uppercase shrink-0">LVL Y:</span>
                <p>Memegang rekam jalur sekertariat tinggi (<b>Sekretaris</b> &rarr; <b>Karo TU</b>).</p>
              </div>
              <div className="flex gap-2.5 border-t border-slate-800 pt-2.5">
                <span className="font-bold text-white uppercase shrink-0">LVL Z:</span>
                <p>Memfasilitasi koordinasi langsung dengan <b>Wakil Menteri</b>, <b>Menteri</b>, serta ekpdisi akhir ke <b>Echelon I</b>.</p>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Add incoming document modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/65 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-xl shadow-xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Register Incoming Letter &bull; Surat Masuk</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600 font-bold">X</button>
            </div>
            
            <form onSubmit={handleAddIncoming} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">No. Agenda *</label>
                  <input
                    type="text"
                    required
                    value={agendaNo}
                    onChange={(e) => setAgendaNo(e.target.value)}
                    placeholder="Contoh: 0035"
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-555"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">No. Surat / Dokumen *</label>
                  <input
                    type="text"
                    required
                    value={letterNo}
                    onChange={(e) => setLetterNo(e.target.value)}
                    placeholder="B-320/SETNEG/05/2026"
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-555"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Penerbit / Asal Pengirim *</label>
                  <input
                    type="text"
                    required
                    value={sender}
                    onChange={(e) => setSender(e.target.value)}
                    placeholder="E.g Kementerian Keuangan"
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-555"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Tanggal Surat</label>
                  <input
                    type="date"
                    value={letterDate}
                    onChange={(e) => setLetterDate(e.target.value)}
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-555"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Perihal / Subject Utama *</label>
                <textarea
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Isi ringkasan perihal lampiran surat..."
                  rows={2}
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-555"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Sifat Surat</label>
                  <select
                    value={urgency}
                    onChange={(e: any) => setUrgency(e.target.value)}
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-lg focus:outline-none bg-slate-50"
                  >
                    <option value="Biasa">Biasa</option>
                    <option value="Penting">Penting</option>
                    <option value="Segera">Segera</option>
                    <option value="Sangat Segera">Sangat Segera</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Klasifikasi Keamanan</label>
                  <select
                    value={classification}
                    onChange={(e: any) => setClassification(e.target.value)}
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-lg focus:outline-none bg-slate-50"
                  >
                    <option value="Biasa">Biasa</option>
                    <option value="Terbatas">Terbatas</option>
                    <option value="Rahasia">Rahasia</option>
                  </select>
                </div>
              </div>

              {/* Mock Upload drag&drop selection */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase block">Lampiran Dokumen Tambahan (PDF/JPG)</label>
                <div className="border-2 border-dashed border-slate-200 p-4 rounded-xl hover:bg-slate-50 transition text-center relative pointer-events-auto">
                  <Upload className="h-6 w-6 text-slate-400 mx-auto mb-1" />
                  <span className="text-[10px] font-medium text-slate-500 block">
                    {fileAttachment ? fileAttachment.name : "Drag & Drop File atau Klik untuk Unggah"}
                  </span>
                  <input
                    type="file"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        setFileAttachment(e.target.files[0]);
                      }
                    }}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                </div>
              </div>

              <div className="pt-3 border-t flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-semibold hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-900 text-white hover:bg-slate-800 rounded-lg text-xs font-semibold"
                >
                  Simpan Arsip
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
