"use client";
import React, { useState, useMemo } from 'react';
import { ProjectHealthData, ProjectConcern, SupplierReadinessDetail, UserRole } from '../lib/types';
import { Search, ChevronRight, ClipboardList, AlertCircle, Clock, Hammer, LayoutGrid, Box } from 'lucide-react';
import EngineerTaskDetail from './EngineerTaskDetail';
import SupplierRequestDetail from './SupplierRequestDetail';
import { DashboardHeader } from './DashboardHeader';
import { WelcomeIntro } from './WelcomeIntro';

interface EngineerDashboardProps {
  projects: ProjectHealthData[];
  userEmail: string;
  userRole?: UserRole;
  onLogout: () => void;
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
    className={`w-full text-left bg-[#111214] border p-8 flex flex-col justify-between group transition-all duration-300 ${isActive ? 'border-[#c5a368] bg-[#c5a368]/5' : 'border-white/5 hover:border-white/20'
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

export const EngineerDashboard: React.FC<EngineerDashboardProps> = ({ projects, userEmail, userRole, onLogout }) => {
  const role = userRole || UserRole.ENGINEER;

  const [search, setSearch] = useState('');
  const [phaseFilter, setPhaseFilter] = useState('All');
  const [scoreFilter, setScoreFilter] = useState<'All' | 'High'>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Critical' | 'Pending' | 'In Progress'>('All');

  const [selectedTask, setSelectedTask] = useState<{ task: ProjectConcern; project: ProjectHealthData } | null>(null);
  const [selectedSupplierRequest, setSelectedSupplierRequest] = useState<{ sup: SupplierReadinessDetail; project: ProjectHealthData } | null>(null);

  // All tasks assigned to engineering
  const allTasks = useMemo(() => projects.flatMap(p =>
    p.detailedConcerns
      .filter(c => c.assignee === 'Engineering Team')
      .map(c => ({ task: c, project: p }))
  ), [projects]);

  // All supplier requests
  const allSupplierRequests = useMemo(() => projects.flatMap(p =>
    p.supplierDetails.map(s => ({ sup: s, project: p }))
  ), [projects]);

  const getTaskStatus = (task: ProjectConcern) => {
    if (task.score >= 8) return 'Critical';
    if (task.score < 5) return 'Pending';
    return 'In Progress';
  };

  const filteredTasks = useMemo(() => allTasks.filter(item => {
    const matchesSearch =
      item.task.component.toLowerCase().includes(search.toLowerCase()) ||
      item.task.description.toLowerCase().includes(search.toLowerCase()) ||
      item.project.id.toLowerCase().includes(search.toLowerCase());
    const matchesPhase = phaseFilter === 'All' || item.task.phase === phaseFilter;
    const matchesScore = scoreFilter === 'All' || item.task.score >= 4;
    const matchesStatus = statusFilter === 'All' || getTaskStatus(item.task) === statusFilter;
    return matchesSearch && matchesPhase && matchesScore && matchesStatus;
  }), [allTasks, search, phaseFilter, scoreFilter, statusFilter]);

  const stats = useMemo(() => ({
    total: allTasks.length,
    highPriority: allTasks.filter(t => t.task.score >= 4).length,
    critical: allTasks.filter(t => getTaskStatus(t.task) === 'Critical').length,
    inProgress: allTasks.filter(t => getTaskStatus(t.task) === 'In Progress').length
  }), [allTasks]);

  return (
    <div className="min-h-screen bg-[#0a0b0d] text-white relative pb-24">
      {/* Header */}
      <DashboardHeader userEmail={userEmail} onLogout={onLogout} role={role} />

      <main className="pt-32 px-6 max-w-[1600px] mx-auto space-y-20">
        {/* Welcome Section */}
        <WelcomeIntro userEmail={userEmail} userRole={role} />

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <SummaryCard value={stats.total} label="Total Assigned Tasks" icon={<ClipboardList size={20} />} color="text-[#c5a368]" isActive={scoreFilter === 'All' && statusFilter === 'All'} onClick={() => { setScoreFilter('All'); setStatusFilter('All'); }} />
          <SummaryCard value={stats.highPriority} label="High Priority (Score ≥ 4)" icon={<AlertCircle size={20} />} color="text-amber-500" isActive={scoreFilter === 'High'} onClick={() => setScoreFilter(scoreFilter === 'High' ? 'All' : 'High')} />
          <SummaryCard value={stats.critical} label="Critical Status" icon={<Clock size={20} />} color="text-red-500" isActive={statusFilter === 'Critical'} onClick={() => setStatusFilter(statusFilter === 'Critical' ? 'All' : 'Critical')} />
          <SummaryCard value={stats.inProgress} label="In Progress" icon={<Hammer size={20} />} color="text-blue-500" isActive={statusFilter === 'In Progress'} onClick={() => setStatusFilter(statusFilter === 'In Progress' ? 'All' : 'In Progress')} />
        </div>

        {/* Engineering Assignment Ledger */}
        <div className="bg-[#111214] border border-white/5 shadow-2xl overflow-hidden">
          <div className="p-8 border-b border-white/5 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-white/5 flex items-center justify-center text-[#c5a368]">
                <LayoutGrid size={20} />
              </div>
              <div>
                <h2 className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#c5a368]">Engineering Assignment Ledger</h2>
                <p className="text-[9px] text-white/20 uppercase tracking-widest mt-1">Personal Technical Workstream</p>
              </div>
            </div>
            <div className="flex items-center space-x-4 flex-1 max-w-2xl">
              <div className="relative flex-1">
                <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" />
                <input type="text" placeholder="Search by ID, component..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full bg-white/5 border border-white/10 pl-12 pr-6 py-3 text-[11px] text-white focus:outline-none focus:border-[#c5a368]/30 transition-all" />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/5 bg-white/[0.01]">
                  <th className="px-10 py-5 text-[9px] uppercase tracking-[0.2em] text-white/40 font-bold">Programme ID</th>
                  <th className="px-10 py-5 text-[9px] uppercase tracking-[0.2em] text-white/40 font-bold">Vehicle / Platform</th>
                  <th className="px-10 py-5 text-[9px] uppercase tracking-[0.2em] text-white/40 font-bold">Phase</th>
                  <th className="px-10 py-5 text-[9px] uppercase tracking-[0.2em] text-white/40 font-bold">Component / Concern</th>
                  <th className="px-10 py-5 text-[9px] uppercase tracking-[0.2em] text-white/40 font-bold text-center">Score</th>
                  <th className="px-10 py-5"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredTasks.map(({ task, project }) => (
                  <tr key={task.id} onClick={() => setSelectedTask({ task, project })} className="group hover:bg-white/[0.02] transition-colors cursor-pointer">
                    <td className="px-10 py-6 font-mono text-[10px] text-white/80">{project.id}</td>
                    <td className="px-10 py-6">
                      <div className="flex flex-col">
                        <span className="text-[10px] text-white uppercase tracking-widest font-medium">{project.vehicleCode}</span>
                        <span className="text-[9px] text-white/20 uppercase mt-1">{project.platform}</span>
                      </div>
                    </td>
                    <td className="px-10 py-6 text-[10px] text-white/40 uppercase tracking-widest">{task.phase}</td>
                    <td className="px-10 py-6">
                      <div className="flex flex-col">
                        <span className="text-[10px] text-white/80 font-bold uppercase tracking-widest">{task.component}</span>
                        <span className="text-[9px] text-white/20 italic mt-1">{task.description}</span>
                      </div>
                    </td>
                    <td className="px-10 py-6 text-center">
                      <div className="inline-flex items-center space-x-2">
                        <div className={`w-1 h-4 ${task.score >= 8 ? 'bg-red-500' : task.score >= 4 ? 'bg-amber-500' : 'bg-green-500'}`}></div>
                        <span className="text-xs font-mono text-white/80">{task.score}</span>
                      </div>
                    </td>
                    <td className="px-10 py-6 text-right">
                      <ChevronRight size={16} className="text-white/10 group-hover:text-[#c5a368] transform group-hover:translate-x-1" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Supplier Approval Ledger */}
        <div className="bg-[#111214] border border-white/5 shadow-2xl overflow-hidden mt-12">
          <div className="p-8 border-b border-white/5 flex items-center space-x-4">
            <div className="w-10 h-10 bg-white/5 flex items-center justify-center text-[#c5a368]">
              <Box size={20} />
            </div>
            <div>
              <h2 className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#c5a368]">Supplier Approval Ledger</h2>
              <p className="text-[9px] text-white/20 uppercase tracking-widest mt-1">PSW Maturity & Validation Queue</p>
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
                  <th className="px-10 py-5 text-[9px] uppercase tracking-[0.2em] text-white/40 font-bold">Target Date</th>
                  <th className="px-10 py-5"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {allSupplierRequests.map(({ sup, project }) => (
                  <tr key={`${project.id}-${sup.partNumber}`} onClick={() => setSelectedSupplierRequest({ sup, project })} className="group hover:bg-white/[0.02] transition-colors cursor-pointer">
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
                        <div className={`w-1.5 h-1.5 rounded-full ${sup.pswStatus === 'Approved' ? 'bg-green-500' : 'bg-amber-500'}`}></div>
                        <span className="text-[9px] text-white/70 uppercase tracking-[0.2em]">{sup.pswStatus}</span>
                      </div>
                    </td>
                    <td className="px-10 py-6 font-mono text-[10px] text-white/40">{sup.targetDate}</td>
                    <td className="px-10 py-6 text-right">
                      <ChevronRight size={16} className="text-white/10 group-hover:text-[#c5a368] transform group-hover:translate-x-1" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modals */}
        {selectedTask && <EngineerTaskDetail task={selectedTask.task} project={selectedTask.project} onClose={() => setSelectedTask(null)} />}
        {selectedSupplierRequest && <SupplierRequestDetail sup={selectedSupplierRequest.sup} project={selectedSupplierRequest.project} onClose={() => setSelectedSupplierRequest(null)} />}
      </main>
    </div>
  );
};