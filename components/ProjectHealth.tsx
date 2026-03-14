
import React from 'react';
import { ProjectHealthData, ReadinessStatus, SupplierStatus } from '../lib/types';
import { ChevronRight, ShieldAlert, CheckCircle2, AlertTriangle, PieChart } from 'lucide-react';

interface ProjectHealthProps {
  projects: ProjectHealthData[];
  onSelect: (project: ProjectHealthData) => void;
}

const CircularGraph: React.FC<{
  total: number;
  completed: number;
  label: string;
  color: string;
}> = ({ total, completed, label, color }) => {
  const percentage = total > 0 ? (completed / total) * 100 : 0;
  const strokeDasharray = `${percentage} ${100 - percentage}`;

  return (
    <div className="flex flex-col items-center space-y-6">
      <div className="relative w-48 h-48">
        <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
          <circle
            cx="18"
            cy="18"
            r="15.915"
            fill="transparent"
            stroke="rgba(255,255,255,0.05)"
            strokeWidth="2"
          />
          <circle
            cx="18"
            cy="18"
            r="15.915"
            fill="transparent"
            stroke={color}
            strokeWidth="2"
            strokeDasharray={strokeDasharray}
            strokeDashoffset="0"
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out shadow-lg"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-5xl font-extralight text-white tracking-tighter">{Math.round(percentage)}%</span>
          <span className="text-[10px] uppercase tracking-[0.4em] text-[#c5a368] font-bold mt-1">Ready</span>
        </div>
      </div>
      <div className="text-center space-y-2">
        <h4 className="text-xs font-bold uppercase tracking-[0.3em] text-white/80">{label}</h4>
        <div className="flex items-center justify-center space-x-2">
          <div className="h-px w-8 bg-white/10"></div>
          <p className="text-[10px] text-white/30 uppercase tracking-widest">{completed} of {total} Programmes Validated</p>
          <div className="h-px w-8 bg-white/10"></div>
        </div>
      </div>
    </div>
  );
};

export const ProjectHealth: React.FC<ProjectHealthProps> = ({ projects, onSelect }) => {
  const total = projects.length;
  const readyCount = projects.filter(p => p.readiness === 'Ready').length;

  const getRAGStatus = (readiness: ReadinessStatus, supplier: SupplierStatus) => {
    if (readiness === 'Not Ready' || supplier === 'At Risk') return { color: 'bg-red-500', label: 'Critical' };
    if (readiness === 'Partial' || supplier === 'Pending') return { color: 'bg-amber-500', label: 'At Risk' };
    return { color: 'bg-green-500', label: 'On Track' };
  };

  return (
    <div className="space-y-12">
      {/* Centered Circle Graph Section */}
      <div className="bg-[#111214] border border-white/5 p-16 flex justify-center items-center shadow-inner">
        <CircularGraph
          total={total}
          completed={readyCount}
          label="Overall Programme Completion"
          color="#c5a368"
        />
      </div>

      {/* Project Table */}
      <div className="bg-[#111214] border border-white/5 overflow-hidden shadow-2xl">
        <div className="p-8 border-b border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 bg-[#c5a368]/10 flex items-center justify-center text-[#c5a368]">
              <PieChart size={20} />
            </div>
            <div>
              <h2 className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#c5a368]">Section A: Programme Lifecycle Ledger</h2>
              <p className="text-[9px] text-white/20 uppercase tracking-widest mt-1">Live status of current engineering cycles</p>
            </div>
          </div>
          <div className="flex items-center space-x-8 text-[9px] uppercase tracking-[0.2em] text-white/30">
            <div className="flex items-center space-x-3"><div className="w-2.5 h-2.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.4)]"></div><span>Ready</span></div>
            <div className="flex items-center space-x-3"><div className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.4)]"></div><span>Partial</span></div>
            <div className="flex items-center space-x-3"><div className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.4)]"></div><span>Not Ready</span></div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/5 bg-white/[0.01]">
                <th className="px-10 py-6 text-[9px] uppercase tracking-[0.2em] text-white/40 font-bold">Programme Detail</th>
                <th className="px-10 py-6 text-[9px] uppercase tracking-[0.2em] text-white/40 font-bold">Architecture</th>
                <th className="px-10 py-6 text-[9px] uppercase tracking-[0.2em] text-white/40 font-bold text-center">Status</th>
                <th className="px-10 py-6 text-[9px] uppercase tracking-[0.2em] text-white/40 font-bold">Milestone</th>
                <th className="px-10 py-6"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {projects.map((project) => {
                const rag = getRAGStatus(project.readiness, project.supplierRisk);
                return (
                  <tr
                    key={project.id}
                    className="group hover:bg-white/[0.02] transition-colors cursor-pointer"
                    onClick={() => onSelect(project)}
                  >
                    <td className="px-10 py-8">
                      <div className="flex flex-col">
                        <span className="text-sm font-light text-white tracking-wide group-hover:text-[#c5a368] transition-colors">{project.name}</span>
                        <span className="text-[10px] text-white/20 font-mono mt-2 uppercase tracking-widest">{project.id}</span>
                      </div>
                    </td>
                    <td className="px-10 py-8">
                      <span className="text-[10px] text-white/50 tracking-[0.2em] uppercase font-medium">{project.platform}</span>
                    </td>
                    <td className="px-10 py-8">
                      <div className="flex flex-col items-center">
                        <div className={`w-3 h-3 rounded-full ${rag.color} shadow-lg mb-2`}></div>
                        <span className="text-[8px] uppercase tracking-[0.3em] text-white/20 font-bold">{rag.label}</span>
                      </div>
                    </td>
                    <td className="px-10 py-8">
                      <span className="text-[11px] font-mono text-white/40 tracking-tighter">{project.milestoneDate}</span>
                    </td>
                    <td className="px-10 py-8 text-right">
                      <button className="text-white/10 group-hover:text-[#c5a368] transition-all transform group-hover:translate-x-1 p-2">
                        <ChevronRight size={20} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
