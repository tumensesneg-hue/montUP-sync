/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Plus, Trash, Settings, FileSpreadsheet, ChevronRight, Award, Truck, ShieldAlert, FileText, CheckCircle2, Sliders, Play, PlusCircle, PenTool, LayoutTemplate } from 'lucide-react';
import { Document, CustomWidget, ArchiveCategory } from '../types';
import { HANDOVER_FLOW_STEPS } from '../initialData';

interface DashboardProps {
  documents: Document[];
  widgets: CustomWidget[];
  onUpdateWidgets: (updatedWidgets: CustomWidget[]) => void;
  categories: ArchiveCategory[];
  onViewDocDetails: (doc: Document) => void;
  onSwitchTab: (tab: string) => void;
  simulatedRole: string;
}

export default function Dashboard({ documents, widgets, onUpdateWidgets, categories, onViewDocDetails, onSwitchTab, simulatedRole }: DashboardProps) {
  const [showConfig, setShowConfig] = useState(false);
  const [newWidgetTitle, setNewWidgetTitle] = useState('');
  const [newWidgetType, setNewWidgetType] = useState<CustomWidget['type']>('widget-custom-text');
  const [newWidgetSize, setNewWidgetSize] = useState<CustomWidget['size']>('small');
  const [newWidgetText, setNewWidgetText] = useState('');

  // Editing state for Revising widgets
  const [editingWidgetId, setEditingWidgetId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [editingType, setEditingType] = useState<CustomWidget['type']>('widget-custom-text');
  const [editingSize, setEditingSize] = useState<CustomWidget['size']>('small');
  const [editingText, setEditingText] = useState('');

  // Core metrics derived from documents state
  const totalLetters = documents.length;
  const pendingMinisterSig = documents.filter(d => d.currentStep === 'Menteri' && !d.ministerSignature).length;
  const completedLifecycles = documents.filter(d => d.currentStep === 'Echelon I').length;
  const inTransitHandovers = totalLetters - completedLifecycles;

  // Urgency aggregation
  const urgencyCount = {
    'Sangat Segera': documents.filter(d => d.urgency === 'Sangat Segera').length,
    'Segera': documents.filter(d => d.urgency === 'Segera').length,
    'Penting': documents.filter(d => d.urgency === 'Penting').length,
    'Biasa': documents.filter(d => d.urgency === 'Biasa').length
  };

  // Handover pipelines count
  const pipelineFreq = HANDOVER_FLOW_STEPS.reduce((acc, step) => {
    acc[step] = documents.filter(d => d.currentStep === step).length;
    return acc;
  }, {} as Record<string, number>);

  // Handle adding custom metrics widgets
  const handleAddWidget = (e: React.FormEvent) => {
    e.preventDefault();
    if (simulatedRole !== 'Manager') {
      alert("Hanya peran Manager (Super Admin) yang dapat menambah widget.");
      return;
    }
    if (!newWidgetTitle.trim()) {
      alert("Masukkan judul widget baru.");
      return;
    }

    const item: CustomWidget = {
      id: `WID-${Date.now()}`,
      title: newWidgetTitle.trim(),
      type: newWidgetType,
      size: newWidgetSize,
      visible: true,
      content: newWidgetText
    };

    onUpdateWidgets([...widgets, item]);
    
    // Clear forms
    setNewWidgetTitle('');
    setNewWidgetText('');
    setShowConfig(false);
  };

  // Start revising a widget
  const handleStartEditWidget = (w: CustomWidget) => {
    setEditingWidgetId(w.id);
    setEditingTitle(w.title);
    setEditingType(w.type);
    setEditingSize(w.size);
    setEditingText(w.content || '');
    setShowConfig(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Save the revised widget
  const handleSaveRevisedWidget = (e: React.FormEvent) => {
    e.preventDefault();
    if (simulatedRole !== 'Manager') {
      alert("Hanya peran Manager (Super Admin) yang dapat mengedit widget.");
      return;
    }
    if (!editingTitle.trim()) {
      alert("Masukkan judul card widget.");
      return;
    }

    const updated = widgets.map(w => {
      if (w.id === editingWidgetId) {
        return {
          ...w,
          title: editingTitle.trim(),
          type: editingType,
          size: editingSize,
          content: editingText
        };
      }
      return w;
    });

    onUpdateWidgets(updated);
    setEditingWidgetId(null);
    setShowConfig(false);
  };

  // Remove widget
  const handleRemoveWidget = (widgetId: string) => {
    if (simulatedRole !== 'Manager') {
      alert("Hanya peran Manager (Super Admin) yang dapat menghapus widget.");
      return;
    }
    const confirmDelete = window.confirm("Hapus widget ini dari tampilan dashboard utama?");
    if (confirmDelete) {
      onUpdateWidgets(widgets.filter(w => w.id !== widgetId));
      if (editingWidgetId === widgetId) {
        setEditingWidgetId(null);
      }
    }
  };

  // Re-order visibility
  const toggleWidgetVisibility = (widgetId: string) => {
    if (simulatedRole !== 'Manager') return;
    onUpdateWidgets(widgets.map(w => w.id === widgetId ? { ...w, visible: !w.visible } : w));
  };

  return (
    <div className="space-y-6">
      
      {/* Top Welcome Title Grid */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Kementerian Super App Dashboard</h1>
          <p className="text-slate-500 text-xs mt-1">Indonesian Ministerial Document Tracking Suite &bull; Executive Command Console</p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setShowConfig(!showConfig)}
            className="px-3.5 py-2 border border-slate-200 hover:border-slate-350 bg-white hover:bg-slate-50 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0"
          >
            <Sliders className="h-4 w-4 text-indigo-500" />
            Control Landing Widgets
          </button>
        </div>
      </div>

      {/* Widget Customizer Hub */}
      {showConfig && (
        <div className="bg-slate-900 border border-slate-800 text-white p-6 rounded-2xl shadow-md space-y-4 animate-in fade-in duration-200">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-500">
                {editingWidgetId ? "✏️ Revise Executive Widget Content" : "🛠️ Workspace Widget Customizer"}
              </h4>
              <p className="text-[10px] text-slate-400 mt-0.5">
                {editingWidgetId ? `Modifying properties for Widget ID: ${editingWidgetId}` : "Add or deactivate visual metrics/data summary widgets on the live landing screen"}
              </p>
            </div>
            {editingWidgetId && (
              <button
                type="button"
                onClick={() => {
                  setEditingWidgetId(null);
                  setNewWidgetTitle('');
                  setNewWidgetText('');
                }}
                className="text-[10px] bg-slate-800 hover:bg-slate-700 px-2 py-1 rounded text-slate-300 font-bold"
              >
                Cancel Revision
              </button>
            )}
          </div>

          {simulatedRole !== 'Manager' ? (
            <div className="bg-amber-950/40 border border-amber-805 rounded-xl p-4 text-xs text-amber-200 leading-relaxed">
              <span className="font-bold block text-amber-400 mb-0.5">🔒 Access Restriction Notice:</span>
              Dashboard layout modifications (adding, revising, or removing layout components) are restricted strictly to the <b>Manager (Super Admin)</b>. Please toggle the <b>"Role"</b> in the right-above panel to Super Admin to unlock edit controls.
            </div>
          ) : (
            <form onSubmit={editingWidgetId ? handleSaveRevisedWidget : handleAddWidget} className="space-y-4 font-sans">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-405 uppercase block">Widget Name / Title</label>
                  <input
                    type="text"
                    required
                    value={editingWidgetId ? editingTitle : newWidgetTitle}
                    onChange={(e) => editingWidgetId ? setEditingTitle(e.target.value) : setNewWidgetTitle(e.target.value)}
                    placeholder="E.g. Agenda Review Note"
                    className="w-full text-xs p-2.5 border border-slate-700 bg-slate-800 rounded-xl focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-405 uppercase block">Widget Type</label>
                  <select
                    value={editingWidgetId ? editingType : newWidgetType}
                    onChange={(e: any) => editingWidgetId ? setEditingType(e.target.value) : setNewWidgetType(e.target.value)}
                    className="w-full text-xs p-2.5 border border-slate-700 bg-slate-800 rounded-xl focus:outline-none cursor-pointer"
                  >
                    <option value="widget-custom-text">Custom Text summary</option>
                    <option value="stat-total">Overall letters count</option>
                    <option value="stat-pending-sig">Pending signature count</option>
                    <option value="stat-handover">In-Transit Handover count</option>
                    <option value="chart-urgency">Urgency spreading ratio</option>
                    <option value="chart-handover-funnel">Handover Funnel pipelines</option>
                    <option value="recent-dispositions">Recent Ministerial Dispositions</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-405 uppercase block">Card Display Size</label>
                  <select
                    value={editingWidgetId ? editingSize : newWidgetSize}
                    onChange={(e: any) => editingWidgetId ? setEditingSize(e.target.value) : setNewWidgetType(e.target.value)}
                    className="w-full text-xs p-2.5 border border-slate-700 bg-slate-800 rounded-xl focus:outline-none cursor-pointer"
                  >
                    <option value="small">Small Card (1 column)</option>
                    <option value="medium">Medium Card (2 columns)</option>
                    <option value="large">Large Card (3 columns / full-width)</option>
                  </select>
                </div>
              </div>

              {(editingWidgetId ? editingType : newWidgetType) === 'widget-custom-text' && (
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-405 uppercase block">Custom Summary Text</label>
                  <textarea
                    value={editingWidgetId ? editingText : newWidgetText}
                    onChange={(e) => editingWidgetId ? setEditingText(e.target.value) : setNewWidgetText(e.target.value)}
                    placeholder="Type custom text, instructions or annotations to display inside card..."
                    rows={2}
                    className="w-full text-xs p-2.5 border border-slate-700 bg-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                  />
                </div>
              )}

              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  className="h-10 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-5 transition flex items-center justify-center gap-1.5 shrink-0 shadow-md cursor-pointer"
                >
                  <PlusCircle className="h-4 w-4" />
                  {editingWidgetId ? "Update Widget Elements" : "Build Dynamic Widget"}
                </button>
              </div>
            </form>
          )}

          {/* Active Widget List */}
          <div className="space-y-2 pt-3 border-t border-slate-800">
            <span className="text-[10px] text-slate-450 uppercase font-black block">Active Dashboard Cards Grid Configuration</span>
            {simulatedRole !== 'Manager' ? (
              <div className="flex flex-wrap gap-2">
                {widgets.map(w => (
                  <div key={w.id} className="bg-slate-800 border border-slate-750/50 p-2 rounded-lg text-xs flex gap-2 text-slate-400">
                    <span className="font-medium text-slate-300">{w.title}</span>
                    <span className="text-[9px] uppercase tracking-wider text-slate-500">({w.size})</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {widgets.map(w => (
                  <div key={w.id} className="bg-slate-800 border border-slate-750 p-2.5 rounded-xl flex items-center gap-3 text-xs">
                    <span className="font-semibold text-slate-200">
                      {w.title} <span className="text-[9px] text-slate-450 uppercase">[{w.size}]</span>
                    </span>
                    <div className="flex items-center gap-2 ml-2 pl-2 border-l border-slate-700">
                      <button
                        type="button"
                        onClick={() => handleStartEditWidget(w)}
                        className="text-indigo-400 hover:text-indigo-300 font-bold text-[10px]"
                        title="Edit widget parameters"
                      >
                        Revise
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveWidget(w.id)}
                        className="text-red-400 hover:text-red-500 font-bold text-[10px]"
                        title="Remove Card"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Customizable Bento Grid Landing Pages */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {widgets.filter(w => w.visible).map((w) => {
          let cardColClass = "md:col-span-1";
          if (w.size === 'medium') cardColClass = "md:col-span-2";
          if (w.size === 'large') cardColClass = "md:col-span-3";

          return (
            <div
              key={w.id}
              className={`bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition duration-200 ${cardColClass}`}
            >
              <div className="flex justify-between items-center mb-3">
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 font-sans block">
                  {w.title}
                </span>
                {simulatedRole === 'Manager' ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleStartEditWidget(w)}
                      className="text-[9px] font-bold text-indigo-650 hover:bg-slate-100 px-1.5 py-0.5 rounded border border-slate-150 transition cursor-pointer"
                      title="Edit / Revise this card's properties"
                    >
                      Revise
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveWidget(w.id)}
                      className="text-[9px] font-bold text-red-500 hover:bg-red-50 px-1.5 py-0.5 rounded border border-red-100 transition cursor-pointer"
                      title="Delete card layout"
                    >
                      Delete
                    </button>
                  </div>
                ) : (
                  <span className="text-[9px] font-semibold text-slate-350 uppercase">Bento Card</span>
                )}
              </div>

              {/* Renders depend on widget types */}
              {w.type === 'stat-total' && (
                <div className="space-y-4">
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-black text-slate-900">{totalLetters}</span>
                    <span className="text-xs font-semibold text-slate-450">Active documents registered</span>
                  </div>
                  <button
                    onClick={() => onSwitchTab('administrator')}
                    className="text-[11px] font-bold text-indigo-650 hover:text-indigo-850 flex items-center gap-0.5 transition"
                  >
                    Manage records
                    <ChevronRight className="h-3 w-3" />
                  </button>
                </div>
              )}

              {w.type === 'stat-pending-sig' && (
                <div className="space-y-4">
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-black text-amber-500">{pendingMinisterSig}</span>
                    <span className="text-xs font-semibold text-slate-450 font-sans">Awaiting minister's stamp</span>
                  </div>
                  <button
                    onClick={() => onSwitchTab('minister')}
                    className="text-[11px] font-bold text-indigo-650 hover:text-indigo-850 flex items-center gap-0.5 transition"
                  >
                    Open Cabinet Desk
                    <ChevronRight className="h-3 w-3" />
                  </button>
                </div>
              )}

              {w.type === 'stat-handover' && (
                <div className="space-y-4">
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-black text-indigo-650">{inTransitHandovers}</span>
                    <span className="text-xs font-semibold text-slate-450 font-sans">Handovers in progress</span>
                  </div>
                  <button
                    onClick={() => onSwitchTab('administrator')}
                    className="text-[11px] font-bold text-indigo-650 hover:text-indigo-850 flex items-center gap-0.5 transition"
                  >
                    Process transitions
                    <ChevronRight className="h-3 w-3" />
                  </button>
                </div>
              )}

              {w.type === 'chart-urgency' && (
                <div className="space-y-3 pb-2 pt-1 flex-1 flex flex-col justify-end">
                  {Object.entries(urgencyCount).map(([key, val]) => {
                    const pct = totalLetters > 0 ? (val / totalLetters) * 100 : 0;
                    return (
                      <div key={key} className="space-y-1">
                        <div className="flex justify-between text-[11px] font-bold text-slate-700">
                          <span className="flex items-center gap-1">
                            <span className={`w-2 h-2 rounded-full ${
                              key === 'Sangat Segera' ? 'bg-red-500' :
                              key === 'Segera' ? 'bg-orange-400' :
                              key === 'Penting' ? 'bg-amber-400' : 'bg-slate-350'
                            }`} />
                            {key}
                          </span>
                          <span>{val} ({pct.toFixed(0)}%)</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              key === 'Sangat Segera' ? 'bg-red-500' :
                              key === 'Segera' ? 'bg-orange-400' :
                              key === 'Penting' ? 'bg-amber-400' : 'bg-slate-350'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {w.type === 'chart-handover-funnel' && (
                <div className="space-y-3 pt-3 flex-1 flex flex-col justify-end">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase pb-1 tracking-wider border-b border-dashed">Active Nodes Queueing</span>
                  <div className="grid grid-cols-4 gap-2 text-center">
                    <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl">
                      <span className="text-[9px] text-slate-400 font-bold block uppercase">TUP</span>
                      <span className="text-lg font-black text-slate-800">{pipelineFreq['TUP'] || 0}</span>
                    </div>
                    <div className="p-3 bg-indigo-50 border border-indigo-100/50 rounded-xl">
                      <span className="text-[9px] text-indigo-500 font-bold block uppercase">Admin hg</span>
                      <span className="text-lg font-black text-indigo-700">
                        {(pipelineFreq['Kassubag'] || 0) + (pipelineFreq['Kabag'] || 0)}
                      </span>
                    </div>
                    <div className="p-3 bg-amber-50 border border-amber-100/50 rounded-xl">
                      <span className="text-[9px] text-amber-500 font-bold block uppercase">Exec</span>
                      <span className="text-lg font-black text-amber-700">
                        {(pipelineFreq['Sekretaris'] || 0) + (pipelineFreq['Karo TU'] || 0) + (pipelineFreq['Wakil Menteri'] || 0)}
                      </span>
                    </div>
                    <div className="p-3 bg-emerald-50 border border-emerald-100/50 rounded-xl">
                      <span className="text-[9px] text-emerald-500 font-bold block uppercase">Menteri</span>
                      <span className="text-lg font-black text-emerald-700">{pipelineFreq['Menteri'] || 0}</span>
                    </div>
                  </div>
                </div>
              )}

              {w.type === 'recent-dispositions' && (
                <div className="space-y-3 pt-2">
                  <div className="border border-slate-100 rounded-xl divide-y">
                    {documents.filter(d => d.dispositionOption).slice(0, 2).map(d => (
                      <div key={d.id} className="p-3 hover:bg-slate-50/50 transition flex justify-between items-center text-xs">
                        <div>
                          <span className="font-bold text-slate-800 tracking-tight block max-w-xs truncate">{d.subject}</span>
                          <span className="px-2 py-0.5 mt-1 rounded bg-emerald-50 text-emerald-700 text-[9px] font-bold border border-emerald-100 uppercase inline-block font-mono">
                            {d.dispositionOption}
                          </span>
                        </div>
                        <button
                          onClick={() => onViewDocDetails(d)}
                          className="text-[11px] text-indigo-650 hover:underline font-bold"
                        >
                          Invoice Details
                        </button>
                      </div>
                    ))}
                    {documents.filter(d => d.dispositionOption).length === 0 && (
                      <div className="p-5 text-center text-slate-400 italic">No formal dispositions recorded yet.</div>
                    )}
                  </div>
                </div>
              )}

              {w.type === 'widget-custom-text' && (
                <div className="space-y-2 mt-2">
                  <p className="text-xs text-slate-600 leading-relaxed font-mono">
                    {w.content || "Custom executive summary instructions can be registered here using the Widget Customizer on the header panel to notes down physical desk orders."}
                  </p>
                </div>
              )}

            </div>
          );
        })}

      </div>

      {/* Lowermost Agenda Table */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-widest">Active Executive Dashboard Inbox</h3>
            <p className="text-slate-500 text-[11px] mt-0.5">Quick overview of tracking coordinates</p>
          </div>
          <button
            onClick={() => onSwitchTab('administrator')}
            className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center transition"
          >
            Manage entire database
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto border border-slate-100 rounded-xl">
          <table className="w-full text-left text-xs whitespace-nowrap">
            <thead className="bg-slate-50/80 border-b border-slate-100 uppercase text-[10px] tracking-wider font-semibold text-slate-400">
              <tr>
                <th className="px-4 py-3">No. Agenda</th>
                <th className="px-4 py-3">Letter Reference</th>
                <th className="px-4 py-3">Asal Pengirim & Perihal</th>
                <th className="px-4 py-3">Urgency</th>
                <th className="px-4 py-3">Position State</th>
                <th className="px-4 py-3 text-right">Verification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {documents.slice(0, 3).map((d) => (
                <tr key={d.id} className="hover:bg-slate-50/50 transition">
                  <td className="px-4 py-3.5 font-bold text-slate-900">Agenda {d.agendaNumber}</td>
                  <td className="px-4 py-3.5 font-mono text-[11px] text-slate-400">{d.letterNumber}</td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-semibold text-slate-800 max-w-xs truncate" title={d.sender}>{d.sender}</span>
                      {d.sheetTab && (
                        <span className="text-[8px] font-bold bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded border border-indigo-100" title={`Sheettab: ${d.sheetTab}`}>
                          {d.sheetTab}
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-slate-500 max-w-sm truncate mt-0.5" title={d.subject}>{d.subject}</div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className={`px-2 py-0.5 text-[9px] font-bold rounded-full ${
                      d.urgency === 'Sangat Segera' ? 'bg-red-55 text-red-650' :
                      d.urgency === 'Penting' ? 'bg-amber-55 text-amber-655' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {d.urgency}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="font-bold text-indigo-650 bg-indigo-50 px-2.5 py-0.5 rounded">
                      {d.currentStep}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      onClick={() => onViewDocDetails(d)}
                      className="px-2.5 py-1 text-slate-600 hover:text-indigo-600 border border-slate-200 hover:border-indigo-150 rounded bg-white font-medium transition"
                    >
                      Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
