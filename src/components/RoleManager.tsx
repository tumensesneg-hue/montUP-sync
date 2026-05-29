/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { ToggleLeft, ToggleRight, ShieldCheck, CheckCircle2, Award, Landmark, Eye, Info } from 'lucide-react';
import { RoleConfig } from '../types';

interface RoleManagerProps {
  rolesConfig: RoleConfig[];
  onUpdateRoleConfig: (updatedConfigs: RoleConfig[]) => void;
}

export default function RoleManager({ rolesConfig, onUpdateRoleConfig }: RoleManagerProps) {
  const [selectedRoleIndex, setSelectedRoleIndex] = useState(0);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const activeConfig = rolesConfig[selectedRoleIndex];

  const handleTogglePermission = (permissionKey: keyof RoleConfig['permissions']) => {
    if (!activeConfig) return;

    const newConfigs = [...rolesConfig];
    const targetConfig = { ...newConfigs[selectedRoleIndex] };
    targetConfig.permissions = {
      ...targetConfig.permissions,
      [permissionKey]: !targetConfig.permissions[permissionKey]
    };

    newConfigs[selectedRoleIndex] = targetConfig;
    onUpdateRoleConfig(newConfigs);
    
    // Quick notification state
    setStatusMsg(`Izin Akses [${permissionKey}] untuk peran ${activeConfig.role} berhasil diubah!`);
    setTimeout(() => setStatusMsg(null), 2500);
  };

  return (
    <div className="space-y-6">

      {/* Manager header */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-md relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-8 text-slate-800 opacity-25 scale-150 pointer-events-none">
          <ShieldCheck className="h-44 w-44" />
        </div>
        <div className="relative z-10">
          <span className="px-2.5 py-0.5 rounded text-[10px] bg-red-500 text-white font-bold uppercase tracking-wider">
            Super Administrator
          </span>
          <h2 className="text-xl font-bold tracking-tight mt-2 flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-red-500" />
            Manager role & Access Control Center (Super Admin)
          </h2>
          <p className="text-slate-400 text-xs mt-1">
            Reconfigure structural features and permission grids. Turn features on or off on the fly.
          </p>
        </div>
      </div>

      {statusMsg && (
        <div className="bg-emerald-50 border border-emerald-250 text-emerald-800 rounded-xl p-4 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600 animate-pulse" />
          {statusMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-in fade-in duration-300">
        
        {/* Left selector role list */}
        <div className="lg:col-span-4 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
          <h3 className="text-xs font-bold text-slate-705 uppercase">Authorized Role Entities</h3>
          
          <div className="space-y-3">
            {rolesConfig.map((item, idx) => (
              <button
                key={item.role}
                onClick={() => setSelectedRoleIndex(idx)}
                className={`w-full text-left p-4 rounded-xl border flex items-center justify-between transition ${
                  selectedRoleIndex === idx
                    ? 'bg-slate-50 border-indigo-250 shadow-sm'
                    : 'bg-white border-slate-100 hover:bg-slate-50/50'
                }`}
              >
                <div>
                  <h4 className="text-xs font-bold text-slate-800">{item.role}</h4>
                  <p className="text-[10px] text-slate-400 mt-1">User Identifier: <code>{item.name}</code></p>
                </div>
                {item.role === 'Manager' ? (
                  <span className="text-[9px] font-bold text-red-650 bg-red-50 px-2 py-0.5 rounded-full border border-red-100 uppercase tracking-wide">
                    MGR
                  </span>
                ) : (
                  <span className="text-[9px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                    Active
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Right Permission settings dashboard */}
        <div className="lg:col-span-8 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-6">
          {activeConfig && (
            <>
              <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Configure Permission Grid for: <span className="text-indigo-600 font-black">{activeConfig.role}</span></h3>
                  <p className="text-xs text-slate-400 mt-0.5">Edit credentials that map exactly to this structural workflow user</p>
                </div>
                <div className="px-3 py-1.5 bg-slate-50 border border-slate-150 rounded-xl text-xs font-bold text-slate-650 flex items-center gap-1.5">
                  <Landmark className="h-4 w-4 text-slate-400" />
                  Cabinet Desk
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(activeConfig.permissions).map(([key, val]) => (
                  <div
                    key={key}
                    onClick={() => handleTogglePermission(key as any)}
                    className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 flex items-center justify-between cursor-pointer transition select-none"
                  >
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 capitalize">
                        {key.replace(/([A-Z])/g, ' $1').replace(/^can /, 'Enable ')}
                      </h4>
                      <p className="text-[10px] text-slate-400 mt-0.5">Grants users access to activate {key} outputs</p>
                    </div>
                    <div>
                      {val ? (
                        <ToggleRight className="h-6 w-6 text-indigo-600" />
                      ) : (
                        <ToggleLeft className="h-6 w-6 text-slate-350" />
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-4 flex gap-3 text-xs text-indigo-900 leading-relaxed">
                <Info className="h-5 w-5 shrink-0 text-indigo-500 mt-0.5" />
                <div>
                  <span className="font-bold block mb-0.5">Administrative Note on Role Access:</span>
                  Toggling these configurations alters user sandbox views immediately. Disabling certain permissions will dynamically lock buttons and access controls inside the designated role tabs of other users.
                </div>
              </div>
            </>
          )}
        </div>

      </div>

    </div>
  );
}
