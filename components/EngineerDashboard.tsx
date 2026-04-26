
import React, { useState, useMemo } from 'react';
import { ProjectHealthData, ProjectConcern, SupplierReadinessDetail } from '../types';
import { Search, Filter, ChevronRight, ClipboardList, AlertCircle, Clock, Hammer, LayoutGrid, Box } from 'lucide-react';
import { EngineerTaskDetail } from './EngineerTaskDetail';
import SupplierRequestDetail from './SupplierRequestDetail';

interface EngineerDashboardProps {
  projects: ProjectHealthData[];
  userEmail: string;
  userName: string;
}

const SummaryCard: React.FC<{ 
  value: number | string; 
  label: string; 
  icon: React.ReactNode; 
  color: string;
  isActive?: boolean;
  onClick?: () => void;
}> = ({ value, label, icon, color, isActive, onClick }) => (
  <button 
    onClick={onClick}
    className={`w-full text-left bg-[#111214] border p-8 flex flex-col justify-between group transition-all duration-300 ${
      isActive ? 'border-[#c5a368] bg-[#c5a368]/5' : 'border-white/5 hover:border-white/20'
    }`}
  >
    <div className="flex items-center justify-between mb-4">
      <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-white/40">{label}</span>
      <div className={`${color} ${isActive ? 'opacity-100' : 'opacity-40 group-hover:opacity-100'} transition-opacity`}>
        {icon}
      </div>
    </div>
    <span className="text-4xl font-extralight text-white leading-none tracking-tighter">{value}</span>
  </button>
);

// Derive a status from supplier entry
function getSupplierEntryStatus(sup: SupplierReadinessDetail): 'Critical' | 'Pending' | 'Approved' {
  if (sup.pswStatus === 'At Risk' || sup.variance > 10) return 'Critical';
  if (sup.pswStatus === 'Pending' || sup.variance > 0) return 'Pending';
  return 'Approved';
}

export const EngineerDashboard: React.FC<EngineerDashboardProps> = ({ projects, userEmail, userName }) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Critical' | 'Pending' | 'Approved'>('All');
  
  const [selectedSupplierRequest, setSelectedSupplierRequest] = useState<{ sup: SupplierReadinessDetail; project: ProjectHealthData } | null>(null);

  // Filter supplier entries to only those where this engineer is the approver
  const mySupplierEntries = useMemo(() => {
    return projects.flatMap(p =>
      p.supplierDetails
        .filter(s => s.approverName === userName)
        .map(s => ({ sup: s, project: p }))
    );
  }, [projects, userName]);

  // Stats derived from the engineer's own supplier entries
  const stats = useMemo(() => {
    const total = mySupplierEntries.length;
    const critical = mySupplierEntries.filter(e => getSupplierEntryStatus(e.sup) === 'Critical').length;
    const pending = mySupplierEntries.filter(e => getSupplierEntryStatus(e.sup) === 'Pending').length;
    const approved = mySupplierEntries.filter(e => getSupplierEntryStatus(e.sup) === 'Approved').length;
    return { total, critical, pending, approved };
  }, [mySupplierEntries]);

  // Filtered list based on search and status filter
  const filteredEntries = useMemo(() => {
    return mySupplierEntries.filter(({ sup, project }) => {
      const matchesSearch =
        sup.partNumber.toLowerCase().includes(search.toLowerCase()) ||
        sup.supplierCode.toLowerCase().includes(search.toLowerCase()) ||
        project.id.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'All' || getSupplierEntryStatus(sup) === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [mySupplierEntries, search, statusFilter]);

  return (
    <div className="space-y-12 pb-20">
      {/* Welcome Intro */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-white/5 pb-12">
        <div className="space-y-4">
          <h2 className="text-5xl font-extralight tracking-tight text-white/95 leading-tight">
            Welcome back, {userEmail.split('@')[0]}
          </h2>
          <div className="flex items-center space-x-4">
            <span className="text-[10px] text-[#c5a368] uppercase tracking-[0.4em] font-bold">JLR Engineering Workspace</span>
            <div className="h-px w-8 bg-white/10"></div>
            <span className="text-[10px] text-white/30 uppercase tracking-[0.2em]">{new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })}</span>
          </div>
        </div>
        <div className="flex items-center space-x-3 bg-white/[0.02] border border-white/5 p-4 backdrop-blur-md">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          <span className="text-[10px] text-white/60 uppercase tracking-widest">Live System Feed Active</span>
        </div>
      </div>
      {/* SECTION A: Aggregated Task Performance */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <SummaryCard value={stats.total} label="Total Assigned Entries" icon={<ClipboardList size={20} />} color="text-[#c5a368]" isActive={statusFilter === 'All'} onClick={() => setStatusFilter('All')} />
        <SummaryCard value={stats.critical} label="Critical (At Risk)" icon={<AlertCircle size={20} />} color="text-red-500" isActive={statusFilter === 'Critical'} onClick={() => setStatusFilter(statusFilter === 'Critical' ? 'All' : 'Critical')} />
        <SummaryCard value={stats.pending} label="Pending Approval" icon={<Clock size={20} />} color="text-amber-500" isActive={statusFilter === 'Pending'} onClick={() => setStatusFilter(statusFilter === 'Pending' ? 'All' : 'Pending')} />
        <SummaryCard value={stats.approved} label="Approved" icon={<Hammer size={20} />} color="text-green-500" isActive={statusFilter === 'Approved'} onClick={() => setStatusFilter(statusFilter === 'Approved' ? 'All' : 'Approved')} />
      </div>

      {/* SECTION B: Supplier Approval Ledger */}
      <div className="bg-[#111214] border border-white/5 shadow-2xl overflow-hidden">
        <div className="p-8 border-b border-white/5 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 bg-white/5 flex items-center justify-center text-[#c5a368]">
              <Box size={20} />
            </div>
            <div>
              <h2 className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#c5a368]">Supplier Approval Ledger</h2>
              <p className="text-[9px] text-white/20 uppercase tracking-widest mt-1">Assigned to {userName} • PSW Maturity & Validation Queue</p>
            </div>
          </div>
          <div className="flex items-center space-x-4 flex-1 max-w-2xl">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" />
              <input type="text" placeholder="Search by programme, part, supplier..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full bg-white/5 border border-white/10 pl-12 pr-6 py-3 text-[11px] text-white focus:outline-none focus:border-[#c5a368]/30 transition-all" />
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/5 bg-white/[0.01]">
                <th className="px-10 py-5 text-[9px] uppercase tracking-[0.2em] text-white/40 font-bold">Programme ID</th>
                <th className="px-10 py-5 text-[9px] uppercase tracking-[0.2em] text-white/40 font-bold">Supplier / Part</th>
                <th className="px-10 py-5 text-[9px] uppercase tracking-[0.2em] text-white/40 font-bold">Phase</th>
                <th className="px-10 py-5 text-[9px] uppercase tracking-[0.2em] text-white/40 font-bold">PSW Status</th>
                <th className="px-10 py-5 text-[9px] uppercase tracking-[0.2em] text-white/40 font-bold">Variance</th>
                <th className="px-10 py-5 text-[9px] uppercase tracking-[0.2em] text-white/40 font-bold">Target Date</th>
                <th className="px-10 py-5"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredEntries.map(({ sup, project }, idx) => {
                const entryStatus = getSupplierEntryStatus(sup);
                return (
                  <tr key={`${project.id}-${sup.partNumber}-${idx}`} onClick={() => setSelectedSupplierRequest({ sup, project })} className="group hover:bg-white/[0.02] transition-colors cursor-pointer">
                    <td className="px-10 py-6 font-mono text-[10px] text-white/80">{project.id}</td>
                    <td className="px-10 py-6">
                      <div className="flex flex-col">
                        <span className="text-[10px] text-white uppercase tracking-widest font-bold">{sup.partNumber}</span>
                        <span className="text-[9px] text-white/30 uppercase mt-1">ID: {sup.supplierCode}</span>
                      </div>
                    </td>
                    <td className="px-10 py-6 text-[10px] text-white/40 uppercase tracking-widest">{sup.phase}</td>
                    <td className="px-10 py-6">
                      <div className="flex items-center space-x-2">
                        <div className={`w-1.5 h-1.5 rounded-full ${
                          entryStatus === 'Approved' ? 'bg-green-500' :
                          entryStatus === 'Critical' ? 'bg-red-500' : 'bg-amber-500'
                        }`}></div>
                        <span className="text-[9px] text-white/70 uppercase tracking-[0.2em]">{sup.pswStatus}</span>
                      </div>
                    </td>
                    <td className="px-10 py-6">
                      <span className={`font-mono text-[10px] ${
                        sup.variance > 10 ? 'text-red-400' :
                        sup.variance > 0 ? 'text-amber-400' : 'text-green-400'
                      }`}>
                        {sup.variance > 0 ? `+${sup.variance}d` : sup.variance === 0 ? 'On Time' : `${sup.variance}d`}
                      </span>
                    </td>
                    <td className="px-10 py-6 font-mono text-[10px] text-white/40">{sup.targetDate}</td>
                    <td className="px-10 py-6 text-right">
                      <ChevronRight size={16} className="text-white/10 group-hover:text-[#c5a368] transform group-hover:translate-x-1" />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      {selectedSupplierRequest && (
        <SupplierRequestDetail sup={selectedSupplierRequest.sup} project={selectedSupplierRequest.project} onClose={() => setSelectedSupplierRequest(null)} />
      )}
    </div>
  );
};
