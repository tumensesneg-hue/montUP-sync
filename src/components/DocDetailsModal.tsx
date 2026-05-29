/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { X, FileText, Clock, User, MessageSquare, Send, CheckCircle2, ShieldAlert, Award, AlertCircle } from 'lucide-react';
import { Document, ThreadMessage } from '../types';
import { HANDOVER_FLOW_STEPS } from '../initialData';

interface DocDetailsModalProps {
  document: Document;
  onClose: () => void;
  onAddThreadMessage?: (docId: string, message: string) => void;
  currentRoleName: string;
}

export default function DocDetailsModal({ document: doc, onClose, onAddThreadMessage, currentRoleName }: DocDetailsModalProps) {
  const [newMessage, setNewMessage] = useState('');

  const handleSend = () => {
    if (!newMessage.trim() || !onAddThreadMessage) return;
    onAddThreadMessage(doc.id, newMessage.trim());
    setNewMessage('');
  };

  // Find index of the current active step in our handover pipeline
  const currentStepIndex = HANDOVER_FLOW_STEPS.indexOf(doc.currentStep);

  return (
    <div className="fixed inset-0 bg-slate-900/65 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-xl border border-slate-100 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded text-[10px] font-bold tracking-wider uppercase bg-slate-900 text-white">
                No. Agenda {doc.agendaNumber}
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                doc.urgency === 'Sangat Segera' ? 'bg-red-50 text-red-600 border border-red-100' :
                doc.urgency === 'Penting' ? 'bg-amber-50 text-amber-600 border border-amber-100' :
                'bg-slate-50 border border-slate-150 text-slate-600'
              }`}>
                {doc.urgency}
              </span>
              <span className={`px-2 py-0.5 rounded text-xs font-semibold ${
                doc.classification === 'Rahasia' ? 'bg-red-950 text-red-200' :
                doc.classification === 'Terbatas' ? 'bg-blue-950 text-blue-200' :
                'bg-slate-100 text-slate-700'
              }`}>
                {doc.classification}
              </span>
            </div>
            <h3 className="text-lg font-bold text-slate-900 mt-2 max-w-xl truncate" title={doc.subject}>
              {doc.subject}
            </h3>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition text-slate-400 hover:text-slate-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Column: Metadata & Handover Steps & Outputs */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Meta Table */}
            <div className="bg-slate-50/50 rounded-xl p-4 border border-slate-100 grid grid-cols-2 gap-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Sender / Asal Surat</span>
                <span className="text-xs font-semibold text-slate-800 flex items-center gap-1.5 mt-1">
                  <User className="h-3.5 w-3.5 text-slate-500" />
                  {doc.sender}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Letter Reference No.</span>
                <span className="text-xs font-mono font-medium text-slate-800 block mt-1">
                  {doc.letterNumber}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Date of Letter</span>
                <span className="text-xs font-semibold text-slate-800 flex items-center gap-1.5 mt-1">
                  <Clock className="h-3.5 w-3.5 text-slate-500" />
                  {doc.letterDate}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Arrived Date (TUP)</span>
                <span className="text-xs font-semibold text-slate-800 flex items-center gap-1.5 mt-1">
                  <Clock className="h-3.5 w-3.5 text-slate-500" />
                  {doc.arrivedDate}
                </span>
              </div>
            </div>

            {/* Simulated Attachment Viewer */}
            <div className="border border-slate-150 rounded-xl p-4 bg-white shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-50 text-red-500 rounded-lg">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">{doc.fileName || 'document_scan.pdf'}</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">{doc.fileSize || '1.8 MB'} &bull; Ready for download</p>
                </div>
              </div>
              <button 
                onClick={() => alert(`Simulated downloading: ${doc.fileName || 'document_scan.pdf'}`)} 
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition"
              >
                View Scan
              </button>
            </div>

            {/* Handover Linear Timeline (TUP -> Kassubag -> Kabag -> Sekretaris -> Karo TU -> Wakil Menteri -> Menteri -> Back to TUP -> Echelon I) */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Pipeline Hand-over Progress</h4>
              <div className="border border-slate-100 rounded-xl p-4 bg-slate-50/20 overflow-x-auto">
                <div className="flex items-center space-x-2 min-w-[600px] py-2">
                  {HANDOVER_FLOW_STEPS.map((step, idx) => {
                    const isDone = idx < currentStepIndex;
                    const isActive = idx === currentStepIndex;
                    return (
                      <div key={step} className="flex items-center flex-1 last:flex-initial">
                        <div className="flex flex-col items-center">
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[10px] shadow-sm ${
                            isDone ? 'bg-emerald-500 text-white' :
                            isActive ? 'bg-indigo-600 text-white animate-pulse' :
                            'bg-slate-100 text-slate-400'
                          }`}>
                            {isDone ? '✓' : idx + 1}
                          </div>
                          <span className={`text-[9px] font-bold mt-1.5 ${
                            isActive ? 'text-indigo-600 font-extrabold' : 
                            isDone ? 'text-emerald-600' : 'text-slate-400'
                          }`}>
                            {step}
                          </span>
                        </div>
                        {idx !== HANDOVER_FLOW_STEPS.length - 1 && (
                          <div className={`flex-1 h-0.5 mx-2 ${
                            idx < currentStepIndex ? 'bg-emerald-400' : 'bg-slate-100'
                          }`} />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Official Minister Decision (Disposisi) Output */}
            {doc.dispositionOption && (
              <div className="border border-emerald-100 bg-emerald-50/30 rounded-xl p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between border-b border-emerald-100/60 pb-2">
                  <div className="flex items-center gap-1.5 text-emerald-800 font-bold text-xs">
                    <Award className="h-4 w-4" />
                    DISPOSISI MENTERI UTAMA
                  </div>
                  {doc.ministerSignedAt && (
                    <span className="text-[10px] text-emerald-600 font-medium">
                      Signed: {new Date(doc.ministerSignedAt).toLocaleString()}
                    </span>
                  )}
                </div>
                
                <div className="grid grid-cols-3 gap-4">
                  <div className="col-span-2 space-y-1.5">
                    <span className="text-[10px] text-emerald-700/80 font-semibold uppercase tracking-wider">Instruksi Terpilih</span>
                    <span className="px-2.5 py-1 bg-emerald-500 text-white text-[10px] font-bold rounded-md inline-block uppercase tracking-wide shadow-sm">
                      {doc.dispositionOption}
                    </span>
                    <div className="mt-2 text-xs text-slate-700 font-medium leading-relaxed bg-white/70 p-3 rounded-lg border border-emerald-100/40">
                      {doc.dispositionText || "Tindak lanjuti instruksi sesuai dengan ketentuan tata laksana administrasi instansi."}
                    </div>
                  </div>

                  <div className="flex flex-col items-center justify-center border-l border-emerald-100/80 pl-4">
                    <span className="text-[9px] text-emerald-700/80 font-bold uppercase tracking-wider mb-1 block">Tanda Tangan</span>
                    {doc.ministerSignature ? (
                      <div className="bg-white p-2 rounded-lg border border-emerald-100 shadow-inner flex flex-col items-center">
                        <img 
                          src={doc.ministerSignature} 
                          alt="Menteri Utama" 
                          referrerPolicy="no-referrer"
                          className="max-h-12 w-auto object-contain mix-blend-multiply" 
                        />
                        <span className="text-[8px] text-slate-400 font-mono mt-1 font-bold">STAMP: MENTERI</span>
                      </div>
                    ) : (
                      <div className="text-[10px] text-slate-400 italic">No Signature</div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Archivist output */}
            {doc.archivistLetterNumber && (
              <div className="bg-indigo-50/30 border border-indigo-100/80 rounded-xl p-4 flex items-start gap-3">
                <CheckCircle2 className="h-4 w-4 text-indigo-500 shrink-0 mt-0.5" />
                <div>
                  <h5 className="text-xs font-bold text-indigo-900">Official Auto-Generated Letter Number</h5>
                  <p className="text-[10px] text-slate-500 mt-1">
                    An official numbered template was generated for output records by the Archivist:
                  </p>
                  <p className="font-mono text-xs font-bold text-indigo-700 mt-1.5 bg-white px-2.5 py-1 rounded border border-indigo-50 inline-block">
                    {doc.archivistLetterNumber}
                  </p>
                </div>
              </div>
            )}

            {/* Agent Deliveries Details (Courier Handover) */}
            {doc.courierRecipientName && (
              <div className="bg-slate-50 border border-slate-150 rounded-xl p-4">
                <div className="flex items-center justify-between border-b border-slate-200/50 pb-2 mb-2">
                  <h5 className="text-xs font-bold text-slate-800">Physical Hand-over Evidence (Courier)</h5>
                  <span className="text-[9px] text-slate-400">Delivered on: {doc.courierDeliveredAt}</span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-xs text-slate-600 space-y-1">
                    <p>Recipient: <span className="font-bold text-slate-800">{doc.courierRecipientName}</span></p>
                    <p className="text-[10px] text-slate-400">Successfully matched against physical file ID {doc.id}.</p>
                  </div>
                  {doc.courierSignature && (
                    <div className="flex flex-col items-center">
                      <span className="text-[9px] text-slate-400 uppercase font-mono font-bold mb-1">Receipt Stamp</span>
                      <img 
                        src={doc.courierSignature} 
                        alt="Recipient Signature" 
                        referrerPolicy="no-referrer"
                        className="max-h-10 w-auto object-contain border bg-white p-1 rounded" 
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>

          {/* Right Column: Dynamic Timeline Thread (Notes built from the row) */}
          <div className="lg:col-span-5 flex flex-col h-full min-h-[400px]">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                <MessageSquare className="h-4 w-4 text-slate-400" />
                Thread Discussion Notes
              </span>
              <span className="text-[10px] font-semibold text-slate-400">
                {doc.thread?.length || 0} Comments
              </span>
            </div>

            {/* List inside thread */}
            <div className="flex-1 overflow-y-auto space-y-3 py-3 pr-1 max-h-[350px]">
              {(!doc.thread || doc.thread.length === 0) ? (
                <div className="text-center py-12 text-slate-400">
                  <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-30" />
                  <p className="text-xs">No active comments in this letter's row yet.</p>
                  <p className="text-[10px] text-slate-400 mt-1">Start writing notes below as Administrator to coordinate.</p>
                </div>
              ) : (
                doc.thread.map((msg) => (
                  <div key={msg.id} className="bg-slate-50 hover:bg-slate-100/60 p-3 rounded-lg border border-slate-100 transition-all">
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs font-bold text-slate-800">{msg.author}</span>
                      <span className="text-[8px] font-mono font-semibold uppercase tracking-wider bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded">
                        {msg.role}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{msg.content}</p>
                    <span className="text-[8px] text-slate-400 block mt-2 text-right">
                      {new Date(msg.timestamp).toLocaleString()}
                    </span>
                  </div>
                ))
              )}
            </div>

            {/* New Input */}
            {onAddThreadMessage && (
              <div className="border-t border-slate-100 pt-3 flex gap-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleSend(); }}
                  placeholder={`Comment as ${currentRoleName}...`}
                  className="flex-1 text-xs border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 bg-slate-50 focus:bg-white transition"
                />
                <button
                  onClick={handleSend}
                  disabled={!newMessage.trim()}
                  className="p-2 bg-indigo-600 disabled:bg-indigo-300 text-white hover:bg-indigo-700 transition rounded-lg"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-between items-center text-xs text-slate-400">
          <span>Letter Ref: {doc.id}</span>
          <span className="font-semibold text-slate-600">Simulated Sync State: Connected</span>
        </div>

      </div>
    </div>
  );
}
