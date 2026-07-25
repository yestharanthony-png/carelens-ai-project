import React from 'react';
import { LayoutDashboard, FileUp, ShieldAlert, Sparkles, Database, FileText } from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, drugAlertCount }) {
  const navItems = [
    { id: 'dashboard', label: 'Clinical Dashboard', icon: LayoutDashboard },
    { id: 'upload', label: 'Upload & OCR Parser', icon: FileUp },
    { 
      id: 'risk_drugs', 
      label: 'Risk & Drug Safety', 
      icon: ShieldAlert,
      badge: drugAlertCount > 0 ? drugAlertCount : null
    },
    { id: 'summaries', label: 'GenAI Summaries', icon: Sparkles },
    { id: 'twin', label: 'Health Twin Vault', icon: Database },
  ];

  return (
    <aside className="w-full md:w-64 glass-panel border-r border-slate-800/80 p-4 flex flex-row md:flex-col gap-2 shrink-0 overflow-x-auto">
      <div className="hidden md:block text-[11px] font-bold text-slate-500 uppercase tracking-wider px-3 mb-2">
        Platform Navigation
      </div>

      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
              isActive
                ? 'bg-gradient-to-r from-cyan-500/20 to-teal-500/10 text-cyan-400 border border-cyan-500/30 shadow-sm shadow-cyan-500/10'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent'
            }`}
          >
            <div className="flex items-center gap-3">
              <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
              <span>{item.label}</span>
            </div>
            {item.badge && (
              <span className="ml-2 px-2 py-0.5 text-[10px] font-bold rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30 animate-pulse">
                {item.badge} Alert{item.badge > 1 ? 's' : ''}
              </span>
            )}
          </button>
        );
      })}
    </aside>
  );
}
