/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { Truck, CheckCircle2, PenTool, RefreshCw, AlertCircle, Award, Landmark, Eye } from 'lucide-react';
import { Document } from '../types';

interface RoleCourierProps {
  documents: Document[];
  onUpdateDocument: (docId: string, updatedData: Partial<Document>) => void;
  onViewDocDetails: (doc: Document) => void;
}

export default function RoleCourier({ documents, onUpdateDocument, onViewDocDetails }: RoleCourierProps) {
  // Let's filter letters that are either dispatched back to TUP or ready to be delivered to Echelon I
  const courierInbox = documents.filter(doc => doc.currentStep === 'Back to TUP' || doc.currentStep === 'Echelon I');
  const [selectedDocId, setSelectedDocId] = useState('');
  const [courierName, setCourierName] = useState('Kurir Utama');
  const [recipientName, setRecipientName] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  // Default selection
  const activeDoc = documents.find(d => d.id === selectedDocId) || courierInbox[0];

  useEffect(() => {
    if (activeDoc && !selectedDocId) {
      setSelectedDocId(activeDoc.id);
    }
  }, [activeDoc, selectedDocId]);

  // Handle drawings
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.strokeStyle = '#1e293b'; // slate-800
    ctx.lineWidth = 2.5;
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

  const handleDeliverySubmit = () => {
    if (!activeDoc) {
      alert("Pilih dokumen pengiriman terlebih dahulu.");
      return;
    }

    if (!recipientName.trim()) {
      alert("Mohon masukkan nama penerimaan fisik terlebih dahulu.");
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    // Check signature pixel content
    let hasSignature = false;
    const pixels = canvas.getContext('2d')?.getImageData(0, 0, canvas.width, canvas.height).data;
    if (pixels) {
      for (let i = 0; i < pixels.length; i += 4) {
        if (pixels[i + 3] > 0) {
          hasSignature = true;
          break;
        }
      }
    }

    if (!hasSignature) {
      alert("Bubuhkan tanda tangan penerima fisik sebagai bukti serah terima berkas.");
      return;
    }

    const signatureUrl = canvas.toDataURL('image/png');

    // Proceed to Echelon I (final completed delivery phase)
    const nextHistory = [
      ...activeDoc.handoverHistory,
      {
        id: `H-COURIER-${Date.now()}`,
        step: 'Echelon I',
        processedBy: courierName,
        status: 'DONE' as const,
        timestamp: new Date().toISOString()
      }
    ];

    onUpdateDocument(activeDoc.id, {
      currentStep: 'Echelon I',
      courierRecipientName: recipientName.trim(),
      courierSignature: signatureUrl,
      courierDeliveredAt: new Date().toLocaleString(),
      handoverHistory: nextHistory,
      thread: [
        ...activeDoc.thread,
        {
          id: `T-COUR-${Date.now()}`,
          author: courierName,
          role: 'Courier',
          content: `Surat fisik serta salinan diserahkan langsung ke tangan Sdr/i ${recipientName.trim()}. Bukti tanda tangan penerima telah diparaf digital di sistem.`,
          timestamp: new Date().toISOString()
        }
      ]
    });

    setStatusMsg(`Berkas [${activeDoc.agendaNumber}] Berhasil Diserahterimakan kepada ${recipientName}!`);
    setRecipientName('');
    clearCanvas();
    setTimeout(() => setStatusMsg(null), 3000);
  };

  return (
    <div className="space-y-6">
      
      {/* Courier Header */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">EXPEDITION & DESPATCH</span>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2 mt-1">
            <Truck className="h-5 w-5 text-indigo-500" />
            Courier Delivery Desk (Kurir)
          </h2>
          <p className="text-slate-500 text-xs mt-1">
            Track and sign physical handover transfers directly to ministerial recipients and Echelon I directors.
          </p>
        </div>

        <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl flex items-center gap-2">
          <Truck className="h-4 w-4 text-slate-400" />
          <div className="text-left">
            <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Courier Identity</label>
            <input
              type="text"
              value={courierName}
              onChange={(e) => setCourierName(e.target.value)}
              className="text-xs font-semibold text-slate-700 bg-transparent border-none p-0 outline-none focus:ring-0 max-w-[120px]"
            />
          </div>
        </div>
      </div>

      {statusMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl p-4 flex gap-3 text-xs items-center">
          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          <span className="font-semibold">{statusMsg}</span>
        </div>
      )}

      {courierInbox.length === 0 ? (
        <div className="bg-white border border-slate-205 rounded-2xl p-16 text-center text-slate-400">
          <CheckCircle2 className="h-12 w-12 text-emerald-550 mx-auto mb-3 opacity-60" />
          <h3 className="font-bold text-slate-800">Antrean Kirim Selesai!</h3>
          <p className="text-xs mt-1 max-w-sm mx-auto text-slate-500">
            Seluruh berkas fisik saat ini telah selesai diserahterimakan atau masih diproses verifikasi administrasi di hulu.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left List of Delivery items */}
          <div className="lg:col-span-5 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-slate-705 uppercase tracking-wider">Despatch Logistics List</h3>
            
            <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
              {courierInbox.map((doc) => (
                <button
                  key={doc.id}
                  onClick={() => setSelectedDocId(doc.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-all flex flex-col justify-between ${
                    selectedDocId === doc.id || (!selectedDocId && courierInbox[0].id === doc.id)
                      ? 'bg-slate-900 border-slate-900 text-white shadow'
                      : 'bg-slate-50 border-slate-100 text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex justify-between items-center w-full">
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                      selectedDocId === doc.id || (!selectedDocId && courierInbox[0].id === doc.id)
                        ? 'bg-slate-800 text-indigo-400'
                        : 'bg-indigo-100 text-indigo-805'
                    }`}>
                      No. Agenda {doc.agendaNumber}
                    </span>
                    <span className="text-[10px] font-mono opacity-60">{doc.id}</span>
                  </div>

                  <h4 className="text-xs font-bold mt-2.5 leading-relaxed line-clamp-2">
                    {doc.subject}
                  </h4>

                  <div className="mt-4 pt-2 border-t border-dashed border-slate-300/20 flex justify-between items-center text-[10px]">
                    <span className="opacity-80 font-semibold">{doc.sender}</span>
                    <span className="italic uppercase tracking-wide font-bold">{doc.currentStep}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Right Signature Intake form */}
          <div className="lg:col-span-7 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-6">
            {activeDoc ? (
              <>
                <div className="border-b border-slate-100 pb-4">
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <span className="text-[9px] font-black tracking-widest text-indigo-650 uppercase">Active Hand-over Delivery Check</span>
                      <h3 className="text-base font-bold text-slate-900 mt-1">{activeDoc.subject}</h3>
                      <p className="text-xs text-slate-400 mt-0.5">Origin: <b>{activeDoc.sender}</b> &bull; No: {activeDoc.letterNumber}</p>
                    </div>
                    <button
                      onClick={() => onViewDocDetails(activeDoc)}
                      className="p-1 px-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 flex items-center gap-1 transition shrink-0"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Details
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Form fields */}
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Courier Dispatcher</label>
                      <input
                        type="text"
                        disabled
                        value={courierName}
                        className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-slate-50 text-slate-500 font-semibold"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Recipient Person Name *</label>
                      <input
                        type="text"
                        required
                        value={recipientName}
                        onChange={(e) => setRecipientName(e.target.value)}
                        placeholder="Nama penerima fisik berkas..."
                        className="w-full text-xs p-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/15 focus:bg-white bg-slate-50 transition"
                      />
                    </div>

                    <div className="bg-amber-50 rounded-xl p-3 border border-amber-100 text-[11px] text-amber-900 leading-relaxed">
                      <b>Information Checklist:</b> Hubungkan fisik kertas dengan map nomor agenda [<b>{activeDoc.agendaNumber}</b>] untuk menghindari salah serah terima tingkat eksekutif.
                    </div>
                  </div>

                  {/* Recipient Digital Draw Pad */}
                  <div className="flex flex-col space-y-3">
                    <div className="flex justify-between items-center text-xs font-bold text-slate-705">
                      <span className="flex items-center gap-1">
                        <PenTool className="h-3.5 w-3.5 text-indigo-500" />
                        Recipient Signature
                      </span>
                      <button 
                        onClick={clearCanvas} 
                        className="text-[10px] text-slate-400 hover:text-slate-600 font-bold uppercase transition"
                      >
                        Clear
                      </button>
                    </div>

                    <div className="h-[150px] border-2 border-dashed border-slate-200 rounded-xl relative overflow-hidden bg-slate-50 flex flex-col items-center justify-center select-none">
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
                        height={150}
                        className="absolute inset-0 w-full h-full cursor-crosshair z-10"
                      />
                      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-slate-350 opacity-20">
                        <PenTool className="h-8 w-8" />
                        <span className="text-[10px] font-semibold mt-1">PARAF RECIPIENT</span>
                      </div>
                    </div>

                    <button
                      onClick={handleDeliverySubmit}
                      className="w-full bg-slate-900 text-white hover:bg-slate-805 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      Verify Physical Delivery
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-16 text-slate-400">
                <Truck className="h-10 w-10 mx-auto mb-2 opacity-30" />
                <p className="text-xs font-medium">No active delivery item selected</p>
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
