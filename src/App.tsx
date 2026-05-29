/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Landmark, 
  Award, 
  Truck, 
  Hash, 
  ShieldCheck, 
  FileCode, 
  LayoutDashboard, 
  Clock, 
  Database,
  RotateCcw,
  CheckCircle2,
  Lock,
  MessageSquare
} from 'lucide-react';

import { Document, CustomWidget, ArchiveCategory, RoleConfig, ThreadMessage } from './types';
import { 
  INITIAL_DOCUMENTS, 
  INITIAL_WIDGETS, 
  INITIAL_ARCHIVE_CATEGORIES, 
  DEFAULT_ROLES_CONFIG 
} from './initialData';

// Component imports
import Dashboard from './components/Dashboard';
import RoleMinister from './components/RoleMinister';
import RoleAdministrator from './components/RoleAdministrator';
import RoleCourier from './components/RoleCourier';
import RoleArchivist from './components/RoleArchivist';
import RoleManager from './components/RoleManager';
import AppsScriptHub from './components/AppsScriptHub';
import DocDetailsModal from './components/DocDetailsModal';

export default function App() {
  // Page Tabs
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [appsScriptDefaultTab, setAppsScriptDefaultTab] = useState<'guide' | 'codegs' | 'indexhtml' | 'import'>('guide');

  // Persistence States
  const [documents, setDocuments] = useState<Document[]>([]);
  const [widgets, setWidgets] = useState<CustomWidget[]>([]);
  const [categories, setCategories] = useState<ArchiveCategory[]>([]);
  const [rolesConfig, setRolesConfig] = useState<RoleConfig[]>([]);

  // Simulation parameters
  const [simulatedRole, setSimulatedRole] = useState<'Minister' | 'Administrator' | 'Courier' | 'Archivist' | 'Manager'>('Administrator');
  const [currentUtcTime, setCurrentUtcTime] = useState('');
  const [isResetSuccessful, setIsResetSuccessful] = useState(false);

  // Modal target
  const [inspectedDoc, setInspectedDoc] = useState<Document | null>(null);

  // Initialize and load from LocalStorage
  useEffect(() => {
    const loadedDocs = localStorage.getItem('superapp_docs');
    const loadedWidgets = localStorage.getItem('superapp_widgets');
    const loadedCats = localStorage.getItem('superapp_cats');
    const loadedRoles = localStorage.getItem('superapp_roles');

    if (loadedDocs) setDocuments(JSON.parse(loadedDocs));
    else setDocuments(INITIAL_DOCUMENTS);

    if (loadedWidgets) setWidgets(JSON.parse(loadedWidgets));
    else setWidgets(INITIAL_WIDGETS);

    if (loadedCats) setCategories(JSON.parse(loadedCats));
    else setCategories(INITIAL_ARCHIVE_CATEGORIES);

    if (loadedRoles) setRolesConfig(JSON.parse(loadedRoles));
    else setRolesConfig(DEFAULT_ROLES_CONFIG);
  }, []);

  // Save states back to LocalStorage when changed
  useEffect(() => {
    if (documents.length > 0) localStorage.setItem('superapp_docs', JSON.stringify(documents));
  }, [documents]);

  useEffect(() => {
    if (widgets.length > 0) localStorage.setItem('superapp_widgets', JSON.stringify(widgets));
  }, [widgets]);

  useEffect(() => {
    if (categories.length > 0) localStorage.setItem('superapp_cats', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    if (rolesConfig.length > 0) localStorage.setItem('superapp_roles', JSON.stringify(rolesConfig));
  }, [rolesConfig]);

  // Realtime clock ticking
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setCurrentUtcTime(now.toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) + " WIB");
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, []);

  // Reset Sandbox State
  const handleResetSandbox = () => {
    const confirmReset = window.confirm("Reset seluruh data simulasi, lembar disposisi, dan tanda tangan digital ke kondisi awal?");
    if (confirmReset) {
      localStorage.removeItem('superapp_docs');
      localStorage.removeItem('superapp_widgets');
      localStorage.removeItem('superapp_cats');
      localStorage.removeItem('superapp_roles');

      setDocuments(INITIAL_DOCUMENTS);
      setWidgets(INITIAL_WIDGETS);
      setCategories(INITIAL_ARCHIVE_CATEGORIES);
      setRolesConfig(DEFAULT_ROLES_CONFIG);

      setIsResetSuccessful(true);
      setTimeout(() => setIsResetSuccessful(false), 3000);
    }
  };

  // State-wide updates (Documents CRUD helpers)
  const handleAddDocument = (newDoc: Document) => {
    setDocuments(prev => [newDoc, ...prev]);
  };

  const handleUpdateDocument = (docId: string, updatedData: Partial<Document>) => {
    setDocuments(prev => prev.map(d => d.id === docId ? { ...d, ...updatedData } : d));
  };

  const handleAddThreadMessage = (docId: string, messageContent: string) => {
    const targetAuthor = simulatedRole === 'Minister' ? 'Menteri Utama' : 
                         simulatedRole === 'Courier' ? 'Kurir Utama' : 
                         simulatedRole === 'Archivist' ? 'Arsiparis Utama' : `Admin Center`;
    
    const newMsg: ThreadMessage = {
      id: `MSG-${Date.now()}`,
      author: targetAuthor,
      role: simulatedRole,
      content: messageContent,
      timestamp: new Date().toISOString()
    };

    setDocuments(prev => prev.map(doc => {
      if (doc.id === docId) {
        return {
          ...doc,
          thread: [...doc.thread, newMsg]
        };
      }
      return doc;
    }));

    // If inspected document is active, update modal focus state as well
    if (inspectedDoc && inspectedDoc.id === docId) {
      setInspectedDoc(prev => prev ? { ...prev, thread: [...prev.thread, newMsg] } : null);
    }
  };

  const handleAddCategory = (newCat: ArchiveCategory) => {
    setCategories(prev => [...prev, newCat]);
  };

  // Imports records on paste
  const handleImportedData = (importedDocs: Document[]) => {
    setDocuments(importedDocs);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-500/10 Selection:text-indigo-900">
      
      {/* Dynamic Navigation Top-Bar */}
      <nav className="bg-white border-b border-slate-200/80 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-slate-900 text-white rounded-lg shadow-sm">
                <Landmark className="h-5 w-5" />
              </div>
              <div>
                <span className="font-mono text-[9px] font-bold tracking-wider text-slate-400 block uppercase">Republic of Indonesia</span>
                <span className="font-bold text-slate-900 text-sm tracking-tight">Kementerian Super App</span>
              </div>
            </div>

            {/* Simulated Live Metadata Controls */}
            <div className="hidden md:flex items-center gap-6">
              
              {/* Sandbox Reset Button */}
              <button
                onClick={handleResetSandbox}
                className="text-xs font-bold text-slate-450 hover:text-red-500 flex items-center gap-1 transition"
                title="Reset simulation parameters to default template values"
              >
                <RotateCcw className={`h-3.5 w-3.5 ${isResetSuccessful ? 'text-emerald-500 animate-spin' : ''}`} />
                {isResetSuccessful ? 'State Reset Completed' : 'Reset Sandbox'}
              </button>

              {/* Digital Time clock */}
              <div className="text-right">
                <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-widest flex items-center gap-1">
                  <Clock className="h-3 w-3 text-indigo-500" />
                  Jakarta Time
                </span>
                <span className="text-xs font-bold font-mono text-slate-655" id="realtime-clock">
                  {currentUtcTime || "00:00:00 WIB"}
                </span>
              </div>

              {/* Simulation Role Selector */}
              <div className="bg-slate-100/80 p-1 border rounded-xl flex items-center gap-2">
                <span className="text-[10px] font-black uppercase text-slate-450 px-2">Role:</span>
                <select
                  value={simulatedRole}
                  onChange={(e) => {
                    const chosen = e.target.value as any;
                    setSimulatedRole(chosen);
                    if (chosen === 'Minister') {
                      setActiveTab('minister');
                    } else if (chosen === 'Administrator') {
                      setActiveTab('administrator');
                    } else if (chosen === 'Courier') {
                      setActiveTab('courier');
                    } else if (chosen === 'Archivist') {
                      setActiveTab('archivist');
                    } else if (chosen === 'Manager') {
                      setActiveTab('dashboard');
                    }
                  }}
                  className="text-xs font-bold text-slate-800 bg-white border-none py-1 px-3 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-300 outline-none cursor-pointer"
                >
                  <option value="Minister">Minister (Menteri Office)</option>
                  <option value="Administrator">Administrator Desk</option>
                  <option value="Courier">Courier (Kurir Delivery)</option>
                  <option value="Archivist">Archivist (Arsiparis)</option>
                  <option value="Manager">Manager (Super Admin)</option>
                </select>
              </div>

            </div>
          </div>
        </div>
      </nav>

      {/* Main Container Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row gap-8">
        
        {/* Sidebar Controls Panel */}
        <aside className="md:w-64 space-y-6 shrink-0">
          
          {/* Dynamic Role Sub-menu (Context-driven by Chosen Role) */}
          <div className="bg-indigo-50/60 border border-indigo-150 p-5 rounded-2xl shadow-sm space-y-4 font-sans">
            <div>
              <span className="text-[9px] font-black tracking-wider text-indigo-700 uppercase block">Active Sub-Menu</span>
              <h4 className="text-xs font-bold text-slate-800 capitalize mt-0.5">{simulatedRole} Capabilities</h4>
            </div>

            <div className="space-y-2 text-xs">
              {simulatedRole === 'Minister' && (
                <>
                  <button
                    onClick={() => setActiveTab('dashboard')}
                    className={`w-full text-left p-2.5 rounded-xl transition font-semibold flex items-center gap-2 cursor-pointer ${
                      activeTab === 'dashboard'
                        ? 'bg-slate-900 text-white shadow-sm pl-3'
                        : 'hover:bg-white text-slate-600 hover:text-indigo-700'
                    }`}
                  >
                    🏠 View Executive Dashboard
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('minister');
                      setTimeout(() => alert("💡 Panduan Cabinet Desk: Gulir ke bagian daftar surat masuk menteri di sebelah kanan, klik tombol 'Disposisi' untuk membubuhkan tanda tangan elektronik."), 100);
                    }}
                    className={`w-full text-left p-2.5 rounded-xl transition font-semibold flex items-center gap-2 cursor-pointer ${
                      activeTab === 'minister'
                        ? 'bg-slate-900 text-white shadow-sm pl-3'
                        : 'hover:bg-white text-slate-600 hover:text-indigo-700'
                    }`}
                  >
                    ✍️ Sign Official Papers
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('minister');
                      setTimeout(() => alert("💡 Panduan Cabinet Desk: Formulir disposisi menteri terletak di bagian dalam dialog rincian surat atau panel Disposisi menteri."), 100);
                    }}
                    className={`w-full text-left p-2.5 rounded-xl transition font-semibold flex items-center gap-2 cursor-pointer ${
                      activeTab === 'minister'
                        ? 'bg-slate-900 text-white shadow-sm pl-3'
                        : 'hover:bg-white text-slate-600 hover:text-indigo-700'
                    }`}
                  >
                    📂 Issue Digital Dispositions
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('minister');
                    }}
                    className={`w-full text-left p-2.5 rounded-xl transition font-semibold flex items-center gap-2 cursor-pointer ${
                      activeTab === 'minister'
                        ? 'bg-slate-900 text-white shadow-sm pl-3'
                        : 'hover:bg-white text-slate-600 hover:text-indigo-700'
                    }`}
                  >
                    🗣️ Discussion Comments
                  </button>
                </>
              )}

              {simulatedRole === 'Administrator' && (
                <>
                  <button
                    onClick={() => setActiveTab('dashboard')}
                    className={`w-full text-left p-2.5 rounded-xl transition font-semibold flex items-center gap-2 cursor-pointer ${
                      activeTab === 'dashboard'
                        ? 'bg-slate-900 text-white shadow-sm pl-3'
                        : 'hover:bg-white text-slate-600 hover:text-indigo-700'
                    }`}
                  >
                    🏠 View Executive Dashboard
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('administrator');
                      setTimeout(() => alert("💡 Panduan Administrator: Klik tombol biru mendaftar surat '[+ Register Letter]' di bagian kiri atas halaman ini untuk memicu formulir input."), 100);
                    }}
                    className={`w-full text-left p-2.5 rounded-xl transition font-semibold flex items-center gap-2 cursor-pointer ${
                      activeTab === 'administrator'
                        ? 'bg-slate-900 text-white shadow-sm pl-3'
                        : 'hover:bg-white text-slate-600 hover:text-indigo-700'
                    }`}
                  >
                    🗳️ Register Incoming Letters
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('administrator');
                    }}
                    className={`w-full text-left p-2.5 rounded-xl transition font-semibold flex items-center gap-2 cursor-pointer ${
                      activeTab === 'administrator'
                        ? 'bg-slate-900 text-white shadow-sm pl-3'
                        : 'hover:bg-white text-slate-600 hover:text-indigo-700'
                    }`}
                  >
                    📥 Forward Handover Flow
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('administrator');
                      setTimeout(() => alert("💡 Panduan Administrator: Bubuhkan centang 'Mark' pada baris surat di tabel sebelah kiri terlebih dahulu untuk memilih lampiran laporan, lalu gunakan tombol PDF / DOC / XLS di sebelah kanan."), 100);
                    }}
                    className={`w-full text-left p-2.5 rounded-xl transition font-semibold flex items-center gap-2 cursor-pointer ${
                      activeTab === 'administrator'
                        ? 'bg-slate-900 text-white shadow-sm pl-3'
                        : 'hover:bg-white text-slate-600 hover:text-indigo-700'
                    }`}
                  >
                    📊 Generate Reports & Points
                  </button>
                </>
              )}

              {simulatedRole === 'Courier' && (
                <>
                  <button
                    onClick={() => setActiveTab('dashboard')}
                    className={`w-full text-left p-2.5 rounded-xl transition font-semibold flex items-center gap-2 cursor-pointer ${
                      activeTab === 'dashboard'
                        ? 'bg-slate-900 text-white shadow-sm pl-3'
                        : 'hover:bg-white text-slate-600 hover:text-indigo-700'
                    }`}
                  >
                    🏠 View Executive Dashboard
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('courier');
                    }}
                    className={`w-full text-left p-2.5 rounded-xl transition font-semibold flex items-center gap-2 cursor-pointer ${
                      activeTab === 'courier'
                        ? 'bg-slate-900 text-white shadow-sm pl-3'
                        : 'hover:bg-white text-slate-600 hover:text-indigo-700'
                    }`}
                  >
                    🚚 Track delivery status
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('courier');
                      setTimeout(() => alert("💡 Panduan Kurir: Gunakan panel tanda tangan kurir di bagian kanan bawah untuk membubuhkan bukti fisik ekspedisi pengantaran."), 100);
                    }}
                    className={`w-full text-left p-2.5 rounded-xl transition font-semibold flex items-center gap-2 cursor-pointer ${
                      activeTab === 'courier'
                        ? 'bg-slate-900 text-white shadow-sm pl-3'
                        : 'hover:bg-white text-slate-600 hover:text-indigo-700'
                    }`}
                  >
                    ✍️ Log Dispatch Signatures
                  </button>
                </>
              )}

              {simulatedRole === 'Archivist' && (
                <>
                  <button
                    onClick={() => setActiveTab('dashboard')}
                    className={`w-full text-left p-2.5 rounded-xl transition font-semibold flex items-center gap-2 cursor-pointer ${
                      activeTab === 'dashboard'
                        ? 'bg-slate-900 text-white shadow-sm pl-3'
                        : 'hover:bg-white text-slate-600 hover:text-indigo-700'
                    }`}
                  >
                    🏠 View Executive Dashboard
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('archivist');
                      setTimeout(() => alert("💡 Panduan Arsiparis: Pilih surat masuk yang belum berkode dari dropbox, tentukan templates-kode klasifikasi di kolom tengah, lalu klik 'Issue Code'."), 100);
                    }}
                    className={`w-full text-left p-2.5 rounded-xl transition font-semibold flex items-center gap-2 cursor-pointer ${
                      activeTab === 'archivist'
                        ? 'bg-slate-900 text-white shadow-sm pl-3'
                        : 'hover:bg-white text-slate-600 hover:text-indigo-700'
                    }`}
                  >
                    🔢 Generate Auto Official Code
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('archivist');
                      setTimeout(() => alert("💡 Panduan Arsiparis: Klik '[+ Add Classification]' di pojok kanan atas banner Arsiparis untuk menambahkan format klasifikasi surat dinas."), 100);
                    }}
                    className={`w-full text-left p-2.5 rounded-xl transition font-semibold flex items-center gap-2 cursor-pointer ${
                      activeTab === 'archivist'
                        ? 'bg-slate-900 text-white shadow-sm pl-3'
                        : 'hover:bg-white text-slate-600 hover:text-indigo-700'
                    }`}
                  >
                    📂 Create Classifications
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('archivist');
                    }}
                    className={`w-full text-left p-2.5 rounded-xl transition font-semibold flex items-center gap-2 cursor-pointer ${
                      activeTab === 'archivist'
                        ? 'bg-slate-900 text-white shadow-sm pl-3'
                        : 'hover:bg-white text-slate-600 hover:text-indigo-700'
                    }`}
                  >
                    🗄️ Search Coded Archives
                  </button>
                </>
              )}

              {simulatedRole === 'Manager' && (
                <>
                  <button
                    onClick={() => setActiveTab('dashboard')}
                    className={`w-full text-left p-2.5 rounded-xl transition font-semibold flex items-center gap-2 cursor-pointer ${
                      activeTab === 'dashboard'
                        ? 'bg-slate-900 text-white shadow-sm pl-3'
                        : 'hover:bg-white text-slate-600 hover:text-indigo-700'
                    }`}
                  >
                    🏠 View Executive Dashboard
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('dashboard');
                      setTimeout(() => alert("💡 Panduan Manager: Klik tombol '[🛠️ Control Landing Widgets]' di bagian atas halaman dashboard utama untuk membuka widget customizer panel."), 100);
                    }}
                    className={`w-full text-left p-2.5 rounded-xl transition font-semibold flex items-center gap-2 cursor-pointer ${
                      activeTab === 'dashboard'
                        ? 'text-slate-600 hover:text-indigo-700 pl-3'
                        : 'hover:bg-white text-slate-600 hover:text-indigo-700 font-medium'
                    }`}
                  >
                    🛠️ Add Landings visual cards
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('dashboard');
                      setTimeout(() => alert("💡 Panduan Manager: Pada card bento grid berlabel 'Bento Card' di bawah, silakan klik tombol kontras 'Revise' di sebelah kanan judul card untuk langsung mengubah parameter."), 100);
                    }}
                    className="w-full text-left p-2.5 hover:bg-white hover:text-indigo-700 rounded-xl transition font-semibold flex items-center gap-2 cursor-pointer"
                  >
                    ✏️ Revise Custom metrics
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('dashboard');
                    }}
                    className="w-full text-left p-2.5 hover:bg-white hover:text-indigo-700 rounded-xl transition font-semibold flex items-center gap-2 cursor-pointer"
                  >
                    ❌ Remove layouts dynamically
                  </button>
                  <button
                    onClick={() => setActiveTab('manager')}
                    className={`w-full text-left p-2.5 rounded-xl transition font-semibold flex items-center gap-2 cursor-pointer ${
                      activeTab === 'manager'
                        ? 'bg-slate-900 text-white shadow-sm pl-3'
                        : 'hover:bg-white text-slate-600 hover:text-indigo-700'
                    }`}
                  >
                    ⚙️ Role Permissions Matrix
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="space-y-1.5 pt-4 border-t border-slate-200">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block px-1">Integration Code</span>
            
            <div className="flex flex-col gap-1 font-sans">
              <button
                onClick={() => {
                  setAppsScriptDefaultTab('guide');
                  setActiveTab('appsscript');
                }}
                className={`w-full px-4 py-2.5 rounded-xl text-left text-xs font-bold transition flex items-center gap-3 cursor-pointer ${
                  activeTab === 'appsscript' && appsScriptDefaultTab !== 'import'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-indigo-650 hover:bg-slate-200/50 hover:text-slate-900'
                }`}
              >
                <FileCode className="h-4 w-4" />
                Apps Script Setup
              </button>

              <button
                onClick={() => {
                  setAppsScriptDefaultTab('import');
                  setActiveTab('appsscript');
                }}
                className={`w-full px-4 py-2.5 rounded-xl text-left text-xs font-bold transition flex items-center gap-3 cursor-pointer ${
                  activeTab === 'appsscript' && appsScriptDefaultTab === 'import'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-emerald-700 hover:bg-slate-200/50 hover:text-slate-900'
                }`}
              >
                <Database className="h-4 w-4" />
                Sync Existing Sheets
              </button>
            </div>
          </div>

          {/* Quick Context Tip */}
          <div className="bg-white p-4 rounded-2xl border text-[11px] leading-relaxed text-slate-500 shadow-sm space-y-1.5">
            <span className="font-bold text-slate-800 uppercase text-[10px] block">COLLABORATIVE SIMULATOR:</span>
            <p>
              By default, you are authenticated as <b>{simulatedRole}</b>. Toggle the "Role" dropdown in the top-right to quickly jump roles and sign documents digitally via canvas pads! All states save automatically.
            </p>
          </div>

        </aside>

        {/* Content Outlet Frame */}
        <main className="flex-1 min-h-[500px]">
          
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              
              {activeTab === 'dashboard' && (
                <Dashboard 
                  documents={documents}
                  widgets={widgets}
                  onUpdateWidgets={setWidgets}
                  categories={categories}
                  onViewDocDetails={setInspectedDoc}
                  onSwitchTab={setActiveTab}
                  simulatedRole={simulatedRole}
                />
              )}

              {activeTab === 'minister' && (
                <RoleMinister 
                  documents={documents}
                  onUpdateDocument={handleUpdateDocument}
                  onViewDocDetails={setInspectedDoc}
                />
              )}

              {activeTab === 'administrator' && (
                <RoleAdministrator 
                  documents={documents}
                  onAddDocument={handleAddDocument}
                  onUpdateDocument={handleUpdateDocument}
                  onViewDocDetails={setInspectedDoc}
                />
              )}

              {activeTab === 'courier' && (
                <RoleCourier 
                  documents={documents}
                  onUpdateDocument={handleUpdateDocument}
                  onViewDocDetails={setInspectedDoc}
                />
              )}

              {activeTab === 'archivist' && (
                <RoleArchivist 
                  documents={documents}
                  onUpdateDocument={handleUpdateDocument}
                  categories={categories}
                  onAddCategory={handleAddCategory}
                  onViewDocDetails={setInspectedDoc}
                />
              )}

              {activeTab === 'manager' && (
                <RoleManager 
                  rolesConfig={rolesConfig}
                  onUpdateRoleConfig={setRolesConfig}
                />
              )}

              {activeTab === 'appsscript' && (
                <AppsScriptHub 
                  onImportData={handleImportedData}
                  defaultTab={appsScriptDefaultTab}
                />
              )}

            </motion.div>
          </AnimatePresence>

        </main>

      </div>

      {/* Dynamic Pop-up Inspect Modal */}
      {inspectedDoc && (
        <DocDetailsModal 
          document={inspectedDoc}
          onClose={() => setInspectedDoc(null)}
          onAddThreadMessage={handleAddThreadMessage}
          currentRoleName={simulatedRole}
        />
      )}

    </div>
  );
}
