/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useRef, useState, useEffect } from 'react';
import { Award, CheckCircle2, AlertCircle, RefreshCw, PenTool, LayoutTemplate, FileSpreadsheet, Eye } from 'lucide-react';
import { Document } from '../types';

interface RoleMinisterProps {
  documents: Document[];
  onUpdateDocument: (docId: string, updatedData: Partial<Document>) => void;
  onViewDocDetails: (doc: Document) => void;
}

const TEMPLATE_DISPOSITIONS = [
  { option: 'Tindak Lanjuti', text: 'Segera ditindak lanjuti demi kelancaran dan penyelesaian urusan kelembagaan, laporkan perkembangannya.' },
  { option: 'Bahas Bersama', text: 'Bahas bersama jajaran Eselon I terlebih dahulu untuk merumuskan usulan rekomendasi kebijakan formal.' },
  { option: 'Hadiri / Wakili', text: 'Mohon diwakili oleh pejabat terkait yang kompeten sesuai materi agenda rapat tersebut.' },
  { option: 'Selesaikan', text: 'Selesaikan permasalahan administrasi operasional ini sesegera mungkin di bawah koordinasi Biro Umum.' },
  { option: 'Agendakan', text: 'Agendakan pertemuan formal lanjutan guna meninjau draf dokumen serta draf memorandum kesepahaman.' }
];

export default function RoleMinister({ documents, onUpdateDocument, onViewDocDetails }: RoleMinisterProps) {
  // Filter only documents currently at "Menteri" or pending minister signature
  const ministerInbox = documents.filter(doc => doc.currentStep === 'Menteri' || (!doc.ministerSignature && doc.currentStep === 'Menteri'));
  const [selectedDocId, setSelectedDocId] = useState<string>('');
  const [dispositionOption, setDispositionOption] = useState('Tindak Lanjuti');
  const [dispositionText, setDispositionText] = useState(TEMPLATE_DISPOSITIONS[0].text);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  // Load the target selected document
  const activeDoc = documents.find(d => d.id === selectedDocId) || ministerInbox[0];

  useEffect(() => {
    if (activeDoc && !selectedDocId) {
      setSelectedDocId(activeDoc.id);
    }
  }, [activeDoc, selectedDocId]);

  // Set default draft text when instruction template switches
  const handleTemplateSelect = (opt: string, text: string) => {
    setDispositionOption(opt);
    setDispositionText(text);
  };

  // HTML5 Signature Canvas Drawing Handlers
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.strokeStyle = '#020617'; // slate-950
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';

    const rect = canvas.getBoundingClientRect();
    let x, y;
    
    if ('touches' in e) {
      x = e.touches[0].clientX - rect.left;
      y = e.touches[0].clientY - rect.top;
    } else {
      x = e.clientX - rect.left;
      y = e.clientY - rect.top;
    }

    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    let x, y;

    if ('touches' in e) {
      x = e.touches[0].clientX - rect.left;
      y = e.touches[0].clientY - rect.top;
    } else {
      x = e.clientX - rect.left;
      y = e.clientY - rect.top;
    }

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  // Submit Disposition + Digital Signature
  const handlePublishDisposition = () => {
    if (!activeDoc) {
      alert("Please select a document from your inbox first.");
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    
    // Convert signature drawing to base64 DataURL
    let signatureDataUrl = '';
    // Check if user painted anything
    const buffer = document.createElement('canvas');
    buffer.width = canvas.width;
    buffer.height = canvas.height;
    const bCtx = buffer.getContext('2d');
    
    // Minimal comparison drawing
    const pixels = canvas.getContext('2d')?.getImageData(0, 0, canvas.width, canvas.height).data;
    let hasDrawn = false;
    if (pixels) {
      for (let i = 0; i < pixels.length; i += 4) {
        if (pixels[i + 3] > 0) {
          hasDrawn = true;
          break;
        }
      }
    }

    if (!hasDrawn) {
      alert("Silakan bubuhkan Tanda Tangan Digital pada kolom tanda tangan sebelum memproses disposisi.");
      return;
    }

    signatureDataUrl = canvas.toDataURL('image/png');

    // Create a new handover log step
    const nextHistory = [
      ...activeDoc.handoverHistory,
      {
        id: `H-MIN-${Date.now()}`,
        step: 'Menteri',
        processedBy: 'Menteri Utama',
        status: 'DONE' as const,
        timestamp: new Date().toISOString()
      }
    ];

    onUpdateDocument(activeDoc.id, {
      dispositionOption,
      dispositionText,
      ministerSignature: signatureDataUrl,
      ministerSignedAt: new Date().toISOString(),
      currentStep: 'Back to TUP', // Route back to TUP for Dispatch
      handoverHistory: nextHistory,
      thread: [
        ...activeDoc.thread,
        {
          id: `T-MIN-${Date.now()}`,
          author: 'Menteri Utama',
          role: 'Minister',
          content: `Telah menandatangani surat serta merumuskan Lembar Disposisi: "${dispositionOption}". Menginstruksikan agar dokumen fisik dan digital diteruskan kembali ke TUP guna didistribusikan ke pihak terkait.`,
          timestamp: new Date().toISOString()
        }
      ]
    });

    setStatusMessage(`Disposisi Surat Nomor Agenda [${activeDoc.agendaNumber}] Berhasil Dibuat & Ditandatangani!`);
    clearCanvas();
    setTimeout(() => setStatusMessage(null), 3500);
  };

  return (
    <div className="space-y-6">
      
      {/* Minister Workspace Showcase */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 relative overflow-hidden shadow-md">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-8 text-slate-800 opacity-20 pointer-events-none scale-150">
          <Award className="h-44 w-44" />
        </div>
        <div className="relative z-15 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="px-2.5 py-0.5 rounded text-[10px] bg-amber-500 font-bold uppercase tracking-wider text-slate-950">
              Cabinet Office
            </span>
            <h2 className="text-xl font-bold tracking-tight mt-2 flex items-center gap-2">
              <PenTool className="h-5 w-5 text-amber-500" />
              Minister Workspace Suite (Menteri)
            </h2>
            <p className="text-slate-400 text-xs mt-1">
              Affix signature, direct disposition templates, view scan and verify state transitions
            </p>
          </div>
          
          <div className="flex gap-4">
            <div className="bg-slate-805/50 px-4 py-2 border border-slate-750 rounded-xl text-center">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold block">Inbox Letters</span>
              <span className="text-2xl font-black text-amber-400">{ministerInbox.length}</span>
            </div>
          </div>
        </div>
      </div>

      {statusMessage && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl p-4 flex gap-3 text-xs items-center">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
          <span className="font-semibold">{statusMessage}</span>
        </div>
      )}

      {ministerInbox.length === 0 ? (
        <div className="bg-white border border-slate-205 rounded-2xl p-16 text-center text-slate-400">
          <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto mb-3" />
          <h3 className="font-bold text-slate-850">Inbox Kosong</h3>
          <p className="text-xs mt-1 max-w-sm mx-auto text-slate-500">
            Tidak ada dokumen yang menunggu lembar disposisi Menteri saat ini. Administrator akan menyalurkan antrean ke meja Anda.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Minister Incoming List */}
          <div className="lg:col-span-4 bg-white border border-slate-200/85 rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center justify-between">
              <span>Outstanding Letters</span>
              <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full text-[10px]">Pending minister</span>
            </h3>
            
            <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
              {ministerInbox.map((doc) => (
                <button
                  key={doc.id}
                  onClick={() => setSelectedDocId(doc.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all flex flex-col justify-between ${
                    selectedDocId === doc.id || (!selectedDocId && ministerInbox[0].id === doc.id)
                      ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                      : 'bg-slate-50 border-slate-100 text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex justify-between items-start gap-2 w-full">
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded tracking-wide uppercase ${
                      selectedDocId === doc.id || (!selectedDocId && ministerInbox[0].id === doc.id)
                        ? 'bg-slate-800 text-amber-400'
                        : 'bg-slate-200 text-slate-700'
                    }`}>
                      No. Agenda {doc.agendaNumber}
                    </span>
                    <span className="text-[9px] font-mono opacity-80">{doc.id}</span>
                  </div>
                  
                  <h4 className="text-xs font-bold mt-2 leading-snug line-clamp-2">
                    {doc.subject}
                  </h4>

                  <div className="mt-3 flex items-center justify-between text-[10px] pt-2 border-t border-dashed border-slate-300/20">
                    <span className="opacity-80 font-medium truncate max-w-[120px]">{doc.sender}</span>
                    <span className={`px-1.5 py-0.5 rounded text-[8px] font-extrabold uppercase ${
                      doc.urgency === 'Sangat Segera' ? 'bg-red-500 text-white' : 'bg-slate-300 text-slate-900'
                    }`}>
                      {doc.urgency}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Active Disposition Canvas Suite */}
          <div className="lg:col-span-8 bg-white border border-slate-200/85 rounded-2xl p-6 shadow-sm space-y-6">
            {activeDoc && (
              <>
                {/* Active Letter Details */}
                <div className="border-b border-slate-100 pb-5">
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <span className="text-[10px] font-black tracking-widest text-indigo-600 uppercase">ACTIVE DISPOSITION REVIEW</span>
                      <h3 className="text-base font-bold text-slate-900 mt-1">{activeDoc.subject}</h3>
                      <p className="text-xs text-slate-500 mt-1">
                        Surat dari: <b>{activeDoc.sender}</b> &bull; No: <code>{activeDoc.letterNumber}</code>
                      </p>
                    </div>
                    <button
                      onClick={() => onViewDocDetails(activeDoc)}
                      className="p-2 border border-slate-200 text-slate-600 hover:text-indigo-600 bg-white hover:bg-slate-50/50 rounded-xl text-xs flex items-center gap-1 font-semibold transition shrink-0"
                    >
                      <Eye className="h-4 w-4" />
                      Details
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                  {/* Left: Disposition Options */}
                  <div className="md:col-span-7 space-y-4">
                    <div className="flex items-center gap-1 text-xs font-bold text-slate-800">
                      <LayoutTemplate className="h-4 w-4 text-indigo-500" />
                      <h4>Select Instructions Template &bull; Lembar Disposisi</h4>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {TEMPLATE_DISPOSITIONS.map((tpl) => (
                        <button
                          key={tpl.option}
                          onClick={() => handleTemplateSelect(tpl.option, tpl.text)}
                          className={`px-3 py-2.5 rounded-xl text-xs font-semibold border text-left transition ${
                            dispositionOption === tpl.option
                              ? 'bg-indigo-50 border-indigo-250 text-indigo-800'
                              : 'bg-slate-50 border-slate-100 text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          <span className="block font-bold">{tpl.option}</span>
                        </button>
                      ))}
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-600 block">Custom Notes / Catatan Disposisi</label>
                      <textarea
                        value={dispositionText}
                        onChange={(e) => setDispositionText(e.target.value)}
                        rows={4}
                        placeholder="Masukkan catatan disposisi khusus..."
                        className="w-full text-xs p-3.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 bg-slate-50 focus:bg-white transition"
                      />
                    </div>
                  </div>

                  {/* Right: Digital Sign Pad */}
                  <div className="md:col-span-5 flex flex-col space-y-4">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                      <span className="flex items-center gap-1">
                        <PenTool className="h-4 w-4 text-indigo-500" />
                        Tanda Tangan Digital
                      </span>
                      <button 
                        onClick={clearCanvas} 
                        className="text-[10px] text-slate-400 hover:text-slate-600 font-bold uppercase tracking-wider transition"
                      >
                        Reset / Clear
                      </button>
                    </div>

                    <div className="flex-1 min-h-[170px] border-2 border-dashed border-slate-200 bg-slate-50/50 rounded-xl relative overflow-hidden flex flex-col select-none">
                      <canvas
                        ref={canvasRef}
                        onMouseDown={startDrawing}
                        onMouseMove={draw}
                        onMouseUp={stopDrawing}
                        onMouseLeave={stopDrawing}
                        onTouchStart={startDrawing}
                        onTouchMove={draw}
                        onTouchEnd={stopDrawing}
                        width={280}
                        height={170}
                        className="absolute inset-0 w-full h-full cursor-crosshair z-10"
                      />
                      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-slate-400 opacity-20">
                        <PenTool className="h-10 w-10 stroke-1" />
                        <span className="text-[10px] font-bold mt-2">PARAF DISINI</span>
                      </div>
                    </div>

                    <p className="text-[10px] text-slate-450 italic text-center">
                      Dengan melakukan paraph secara digital, Anda menyetujui lembar instruksi resmi di atas
                    </p>

                    <button
                      onClick={handlePublishDisposition}
                      className="w-full bg-slate-900 text-white rounded-xl py-3 text-xs font-bold hover:bg-slate-850 transition flex items-center justify-center gap-2 shadow-sm"
                    >
                      <Award className="h-4 w-4 text-amber-400 animate-pulse" />
                      Sign & Dispatch Back to TUP
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
