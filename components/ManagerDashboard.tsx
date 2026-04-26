
import React, { useState, useMemo } from 'react';
import { ProjectHealthData, ProjectStatus, UserRole } from '../lib/types';
import { Search, Filter, ChevronRight, Activity, Cpu, Box, LayoutGrid, FlaskConical } from 'lucide-react';
import { ManagerProjectDetail } from './ManagerProjectDetail';
import ScenarioSimulator from './ScenarioSimulator';

interface ManagerDashboardProps {
  projects: ProjectHealthData[];
  userEmail: string;
}

const RadialChart: React.FC<{ 
  percentage: number; 
  label: string; 
  color: string;
  onClick?: () => void;
}> = ({ percentage, label, color, onClick }) => {
  const strokeDasharray = `${percentage} ${100 - percentage}`;
  return (
    <div 
      className="flex flex-col items-center space-y-4 p-8 bg-[#111214] border border-white/5 hover:border-[#c5a368]/30 transition-all cursor-pointer group"
      onClick={onClick}
    >
      <div className="relative w-28 h-28">
        <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
          <circle cx="18" cy="18" r="16" fill="transparent" stroke="rgba(255,255,255,0.05)" strokeWidth="2" />
          <circle 
            cx="18" cy="18" r="16" fill="transparent" stroke={color} strokeWidth="2" 
            strokeDasharray={strokeDasharray} strokeDashoffset="0" strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-2xl font-light text-white">{Math.round(percentage)}%</span>
        </div>
      </div>
      <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/60 group-hover:text-white transition-colors text-center">{label}</span>
    </div>
  );
};

export const ManagerDashboard: React.FC<ManagerDashboardProps> = ({ projects, userEmail }) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | 'All'>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectHealthData | null>(null);
  const [simulatingProject, setSimulatingProject] = useState<ProjectHealthData | null>(null);

  const stats = useMemo(() => {
    const total = projects.length;
    const completed = projects.filter(p => p.projectStatus === 'On Track').length;
    const featuresReady = projects.reduce((acc, p) => acc + p.featureAssessments.filter(f => f.currentStatus === 'Ready').length, 0);
    const totalFeatures = projects.reduce((acc, p) => acc + p.featureAssessments.length, 0);
    const suppliersApproved = projects.reduce((acc, p) => acc + p.supplierDetails.filter(s => s.pswStatus === 'Approved').length, 0);
    const totalSuppliers = projects.reduce((acc, p) => acc + p.supplierDetails.length, 0);

    return {
      completion: (completed / total) * 100,
      features: (featuresReady / totalFeatures) * 100,
      suppliers: (suppliersApproved / totalSuppliers) * 100
    };
  }, [projects]);

  const filteredProjects = useMemo(() => {
    return projects.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
                          p.id.toLowerCase().includes(search.toLowerCase()) ||
                          p.vehicleCode.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'All' || p.projectStatus === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [projects, search, statusFilter]);

  return (
    <div className="space-y-12">
      {/* Welcome Intro */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-white/5 pb-12">
        <div className="space-y-4">
          <h2 className="text-5xl font-extralight tracking-tight text-white/95 leading-tight">
            Welcome back, {userEmail.split('@')[0]}
          </h2>
          <div className="flex items-center space-x-4">
            <span className="text-[10px] text-[#c5a368] uppercase tracking-[0.4em] font-bold">JLR Operational Status</span>
            <div className="h-px w-8 bg-white/10"></div>
            <span className="text-[10px] text-white/30 uppercase tracking-[0.2em]">{new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })}</span>
          </div>
        </div>
        <div className="flex items-center space-x-3 bg-white/[0.02] border border-white/5 p-4 backdrop-blur-md">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          <span className="text-[10px] text-white/60 uppercase tracking-widest">Live System Feed Active</span>
        </div>
      </div>
      {/* SECTION A: Radial Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <RadialChart percentage={stats.completion} label="Projects Completion" color="#c5a368" />
        <RadialChart percentage={stats.features} label="Feature Readiness" color="#60a5fa" />
        <RadialChart percentage={stats.suppliers} label="Supplier Readiness" color="#22c55e" />
      </div>

      {/* SECTION B: Operational Table */}
      <div className="bg-[#111214] border border-white/5 shadow-2xl overflow-hidden">
        {/* Table Controls */}
        <div className="p-8 border-b border-white/5 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 bg-white/5 flex items-center justify-center text-[#c5a368]">
              <LayoutGrid size={20} />
            </div>
            <div>
              <h2 className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#c5a368]">Operational Programme Ledger</h2>
              <p className="text-[9px] text-white/20 uppercase tracking-widest mt-1">Management View: Active Engineering Cycles</p>
            </div>
          </div>

          <div className="flex items-center space-x-4 flex-1 max-w-2xl">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" />
              <input 
                type="text" 
                placeholder="Search by ID, Name or Vehicle Code..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-white/5 border border-white/10 pl-12 pr-6 py-3 text-[11px] text-white placeholder:text-white/10 focus:outline-none focus:border-[#c5a368]/30 transition-all"
              />
            </div>
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="bg-white/5 border border-white/10 px-6 py-3 text-[11px] uppercase tracking-widest text-white focus:outline-none cursor-pointer"
            >
              <option value="All">All Statuses</option>
              <option value="On Track">On Track</option>
              <option value="At Risk">At Risk</option>
              <option value="Delayed">Delayed</option>
            </select>
          </div>
        </div>

        {/* The Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/5 bg-white/[0.01]">
                <th className="px-10 py-5 text-[9px] uppercase tracking-[0.2em] text-white/40 font-bold">Programme / Vehicle</th>
                <th className="px-10 py-5 text-[9px] uppercase tracking-[0.2em] text-white/40 font-bold">Platform</th>
                <th className="px-10 py-5 text-[9px] uppercase tracking-[0.2em] text-white/40 font-bold">Status</th>
                <th className="px-10 py-5 text-[9px] uppercase tracking-[0.2em] text-white/40 font-bold">Baseline Date</th>
                <th className="px-10 py-5"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredProjects.map(p => (
                <tr 
                  key={p.id} 
                  onClick={() => setSelectedProject(p)}
                  className="group hover:bg-white/[0.02] transition-colors cursor-pointer"
                >
                  <td className="px-10 py-6">
                    <div className="flex flex-col">
                      <span className="text-xs font-medium text-white group-hover:text-[#c5a368] transition-colors">{p.name}</span>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className="text-[9px] text-white/20 font-mono">{p.id}</span>
                        <div className="h-1 w-1 bg-white/10 rounded-full"></div>
                        <span className="text-[9px] text-[#c5a368]/60 uppercase tracking-widest">{p.vehicleCode}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-10 py-6">
                    <span className="text-[10px] text-white/50 uppercase tracking-widest">{p.platform}</span>
                  </td>
                  <td className="px-10 py-6">
                    <div className="flex items-center space-x-3">
                      <div className={`w-2 h-2 rounded-full ${
                        p.projectStatus === 'On Track' ? 'bg-green-500' :
                        p.projectStatus === 'At Risk' ? 'bg-amber-500' : 'bg-red-500'
                      }`}></div>
                      <span className="text-[10px] text-white/60 uppercase tracking-widest font-bold">{p.projectStatus}</span>
                    </div>
                  </td>
                  <td className="px-10 py-6">
                    <span className="text-[10px] text-white/40 font-mono tracking-tight">{p.milestoneDate}</span>
                  </td>
                  <td className="px-10 py-6 text-right">
                    <div className="flex items-center justify-end space-x-3">
                      <button
                        onClick={(e) => { e.stopPropagation(); setSimulatingProject(p); }}
                        className="opacity-0 group-hover:opacity-100 flex items-center space-x-1.5 px-3 py-1.5 border border-[#c5a368]/30 text-[#c5a368] hover:bg-[#c5a368]/10 transition-all"
                        title="What-If Simulation"
                      >
                        <FlaskConical size={12} />
                        <span className="text-[8px] uppercase tracking-widest font-bold">Simulate</span>
                      </button>
                      <ChevronRight size={16} className="text-white/10 group-hover:text-[#c5a368] transition-all transform group-hover:translate-x-1" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredProjects.length === 0 && (
            <div className="p-20 text-center space-y-4">
              <Activity size={40} className="mx-auto text-white/5" />
              <p className="text-[10px] uppercase tracking-[0.3em] text-white/20">No matching programmes found</p>
            </div>
          )}
        </div>
      </div>

      {/* SECTION C: Project Drill-down */}
      {selectedProject && (
        <ManagerProjectDetail 
          project={selectedProject} 
          onClose={() => setSelectedProject(null)} 
        />
      )}

      {/* SECTION D: Scenario Simulator */}
      {simulatingProject && (
        <ScenarioSimulator
          project={simulatingProject}
          onClose={() => setSimulatingProject(null)}
        />
      )}
    </div>
  );
};
