/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Award, Hash, CheckCircle2, ChevronRight, PlusCircle, Trash, Settings, FileSpreadsheet, Eye } from 'lucide-react';
import { Document, ArchiveCategory } from '../types';
import { INITIAL_ARCHIVE_CATEGORIES } from '../initialData';

interface RoleArchivistProps {
  documents: Document[];
  onUpdateDocument: (docId: string, updatedData: Partial<Document>) => void;
  categories: ArchiveCategory[];
  onAddCategory: (cat: ArchiveCategory) => void;
  onViewDocDetails: (doc: Document) => void;
}

export default function RoleArchivist({ documents, onUpdateDocument, categories, onAddCategory, onViewDocDetails }: RoleArchivistProps) {
  // Let's filter documents that haven't received an Archivist number yet
  const unnumberedDocs = documents.filter(doc => !doc.archivistLetterNumber);
  const numberedDocs = documents.filter(doc => doc.archivistLetterNumber);

  const [selectedDocId, setSelectedDocId] = useState('');
  const [selectedCatId, setSelectedCatId] = useState(categories[0]?.id || '');

  // Add category forms
  const [showAddCat, setShowAddCat] = useState(false);
  const [catName, setCatName] = useState('');
  const [catCode, setCatCode] = useState('');
  const [catFormat, setCatFormat] = useState('{code}/{index}/05/2026');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const activeDoc = documents.find(d => d.id === selectedDocId) || unnumberedDocs[0];

  const handleGenerateNumber = () => {
    if (!activeDoc) {
      alert("Silakan pilih dokumen terlebih dahulu.");
      return;
    }

    const category = categories.find(c => c.id === selectedCatId);
    if (!category) {
      alert("Silakan pilih kategori klasifikasi surat.");
      return;
    }

    // Calculate new index and format
    const nextIndex = category.currentIndex + 1;
    const letterCode = category.format
      .replace('{code}', category.code)
      .replace('{index}', String(nextIndex).padStart(3, '0'));

    // Update document and update category index
    onUpdateDocument(activeDoc.id, {
      archivistCategory: category.name,
      archivistLetterNumber: letterCode,
      thread: [
        ...activeDoc.thread,
        {
          id: `T-ARCH-${Date.now()}`,
          author: 'Arsiparis Utama',
          role: 'Archivist',
          content: `Nomor surat keluar dinas resmi berhasil digenerasikan otomatis: ${letterCode} (${category.name}). Berkas resmi diarsipkan.`,
          timestamp: new Date().toISOString()
        }
      ]
    });

    // Update Category index counter
    category.currentIndex = nextIndex;

    setStatusMsg(`Nomor Official Berhasil Digenerasikan: ${letterCode}`);
    setSelectedDocId('');
    setTimeout(() => setStatusMsg(null), 3500);
  };

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName || !catCode) {
      alert("Lengkapi nama dan kode klasifikasi kategori.");
      return;
    }

    const newCat: ArchiveCategory = {
      id: `CAT-${Date.now()}`,
      name: catName,
      code: catCode,
      format: catFormat,
      currentIndex: 0
    };

    onAddCategory(newCat);
    setSelectedCatId(newCat.id);
    setShowAddCat(false);
    
    // reset form
    setCatName('');
    setCatCode('');
  };

  return (
    <div className="space-y-6">

      {/* Archivist banner */}
      <div className="bg-white border border-slate-205 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">ARCHIVE OFFICIAL REGISTRY</span>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2 mt-1">
            <Hash className="h-5 w-5 text-indigo-500 animate-pulse" />
            Official Letter Numbering (Arsiparis)
          </h2>
          <p className="text-slate-500 text-xs mt-1">
            Automates the issuance of standardized formal codes and handles categorizations for outgoing state documents.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setShowAddCat(!showAddCat)}
            className="px-3.5 py-2 border border-slate-200 hover:border-slate-350 hover:bg-slate-50 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition"
          >
            <PlusCircle className="h-4 w-4 text-indigo-500" />
            Add Classification
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="bg-emerald-50 border border-emerald-250 text-emerald-850 rounded-xl p-4 text-xs font-semibold flex items-center gap-2 animate-pulse">
          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          {statusMsg}
        </div>
      )}

      {/* Category Creation Form Modal-style if toggled */}
      {showAddCat && (
        <form onSubmit={handleCreateCategory} className="bg-slate-900 text-white rounded-2xl p-6 shadow-md grid grid-cols-1 md:grid-cols-4 gap-4 items-end animate-in fade-in zoom-in-95 duration-200">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase">Nama Klasifikasi</label>
            <input
              type="text"
              required
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="E.g. Surat Keputusan Bersama"
              className="w-full text-xs p-2.5 border border-slate-750 bg-slate-800 rounded-xl focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase">Kode Singkatan</label>
            <input
              type="text"
              required
              value={catCode}
              onChange={(e) => setCatCode(e.target.value)}
              placeholder="SKB/SETNEG"
              className="w-full text-xs p-2.5 border border-slate-750 bg-slate-800 rounded-xl focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase">Format Pola Surat</label>
            <input
              type="text"
              required
              value={catFormat}
              onChange={(e) => setCatFormat(e.target.value)}
              placeholder="{code}/{index}/05/2026"
              className="w-full text-xs p-2.5 border border-slate-750 bg-slate-800 rounded-xl focus:outline-none"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="h-10 bg-indigo-650 text-white text-xs font-bold px-4 rounded-xl hover:bg-indigo-700 transition flex-1"
            >
              Simpan
            </button>
            <button
              onClick={() => setShowAddCat(false)}
              type="button"
              className="h-10 border border-slate-700 text-slate-400 hover:text-white text-xs px-4 rounded-xl hover:bg-slate-800 transition"
            >
              Batal
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Categories reference list */}
        <div className="lg:col-span-4 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <h3 className="text-xs font-bold text-slate-705 uppercase">Classification Templates</h3>
            <Settings className="h-4 w-4 text-slate-400" />
          </div>

          <div className="space-y-3 max-h-[420px] overflow-y-auto">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCatId(cat.id)}
                className={`w-full text-left p-3.5 border rounded-xl flex items-center justify-between transition ${
                  selectedCatId === cat.id
                    ? 'bg-slate-50 border-indigo-250 shadow-sm'
                    : 'bg-white border-slate-100 hover:bg-slate-50/50'
                }`}
              >
                <div>
                  <h4 className="text-xs font-bold text-slate-800">{cat.name}</h4>
                  <p className="text-[10px] text-slate-400 font-mono mt-0.5">Format: {cat.format.replace('{code}', cat.code).replace('{index}', 'XXX')}</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                    No: #{cat.currentIndex}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Number Generator Workspace */}
        <div className="lg:col-span-8 bg-white border border-slate-202 rounded-2xl p-6 shadow-sm space-y-6">
          <h3 className="text-xs font-bold text-slate-705 uppercase">Auto Number Issuing Console</h3>

          {unnumberedDocs.length === 0 ? (
            <div className="p-12 text-center text-slate-450 border border-dashed rounded-xl">
              <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto mb-2" />
              <p className="text-xs font-medium">All active inbox letters have been issuing registered codes!</p>
              <p className="text-[10px] text-slate-400 mt-1">Excellent administrative tracking, no outstanding numbe rlogs.</p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Left Select Inbox */}
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase block">1. Select Inbox Letter</label>
                  <select
                    value={selectedDocId}
                    onChange={(e) => setSelectedDocId(e.target.value)}
                    className="w-full text-xs p-3 border border-slate-200 rounded-xl focus:outline-none bg-slate-50"
                  >
                    <option value="">-- Choose Letter --</option>
                    {unnumberedDocs.map(d => (
                      <option key={d.id} value={d.id}>
                        [{d.agendaNumber}] {d.sender} - {d.subject.slice(0, 35)}...
                      </option>
                    ))}
                  </select>
                </div>

                {/* Middle Select Category */}
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase block">2. Select Outbox Category</label>
                  <select
                    value={selectedCatId}
                    onChange={(e) => setSelectedCatId(e.target.value)}
                    className="w-full text-xs p-3 border border-slate-200 rounded-xl focus:outline-none bg-slate-50"
                  >
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.code})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Right Generation action */}
                <div className="flex items-end">
                  <button
                    onClick={handleGenerateNumber}
                    disabled={!activeDoc}
                    className="w-full bg-slate-900 hover:bg-slate-805 disabled:bg-slate-300 transition text-white text-xs font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-1.5 shadow"
                  >
                    <Settings className="h-4 w-4" />
                    Issue Code
                  </button>
                </div>
              </div>

              {activeDoc && (
                <div className="border border-indigo-100 bg-indigo-50/20 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold text-indigo-800 uppercase tracking-wider block">PREVIEW TARGET INFORMATICS</span>
                    <h4 className="text-xs font-bold text-slate-900">{activeDoc.subject}</h4>
                    <p className="text-[11px] text-slate-500">
                      Proposed by: <b className="text-slate-700">{activeDoc.sender}</b> &bull; Agenda ID: <code>{activeDoc.id}</code>
                    </p>
                  </div>

                  <button
                    onClick={() => onViewDocDetails(activeDoc)}
                    className="px-3.5 py-1.5 bg-white border border-slate-200 text-slate-650 hover:text-indigo-650 rounded-xl text-xs font-bold transition flex items-center gap-1 shrink-0 shadow-sm"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View Details
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Numbered Record archives */}
          <div className="space-y-3 pt-4 border-t border-slate-100">
            <h4 className="text-xs font-bold text-slate-705 uppercase">Issued Official Archives</h4>
            
            <div className="overflow-x-auto border border-slate-100 rounded-xl">
              <table className="w-full text-left text-xs whitespace-nowrap">
                <thead className="bg-slate-50 text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
                  <tr>
                    <th className="px-4 py-3">Agenda No</th>
                    <th className="px-4 py-3">Sender / Asal Surat</th>
                    <th className="px-4 py-3">Generated Official Number</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {numberedDocs.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-6 text-center text-slate-400 italic">No coded archives yet.</td>
                    </tr>
                  ) : (
                    numberedDocs.map(d => (
                      <tr key={d.id} className="hover:bg-slate-50/50 transition duration-150">
                        <td className="px-4 py-3 font-bold text-slate-800">No. Agenda {d.agendaNumber}</td>
                        <td className="px-4 py-3 font-semibold text-slate-600">{d.sender}</td>
                        <td className="px-4 py-3 font-mono font-bold text-indigo-700">{d.archivistLetterNumber}</td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => onViewDocDetails(d)}
                            className="text-[11px] font-bold text-slate-550 hover:text-indigo-600 transition"
                          >
                            Inspection
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
