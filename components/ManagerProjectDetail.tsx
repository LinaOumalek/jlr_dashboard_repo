
import React from 'react';
import { ProjectHealthData } from '../lib/types';
import { X, Calendar, Activity, Cpu, Box, AlertTriangle, ShieldCheck, TrendingDown, TrendingUp, History, User } from 'lucide-react';

interface ManagerProjectDetailProps {
  project: ProjectHealthData;
  onClose: () => void;
}

export const ManagerProjectDetail: React.FC<ManagerProjectDetailProps> = ({ project, onClose }) => {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/98 backdrop-blur-2xl" onClick={onClose}></div>

      <div className="relative w-full max-w-[1400px] h-[90vh] bg-[#0d0e10] border border-white/10 shadow-2xl flex flex-col animate-modalEntry overflow-hidden">
        {/* Modal Header */}
        <div className="p-8 border-b border-white/5 flex items-start justify-between bg-white/[0.01]">
          <div className="space-y-4">
            <div className="flex items-center space-x-6">
              <span className="px-3 py-1 bg-[#c5a368]/10 border border-[#c5a368]/30 text-[9px] font-bold uppercase tracking-[0.4em] text-[#c5a368]">
                {project.platform}
              </span>
              <div className="h-px w-8 bg-white/10"></div>
              <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/40">Vehicle Code: {project.vehicleCode}</span>
              <div className="h-px w-8 bg-white/10"></div>
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${project.projectStatus === 'On Track' ? 'bg-green-500' : 'bg-amber-500'
                  }`}></div>
                <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/70">{project.projectStatus}</span>
              </div>
            </div>
            <h2 className="text-4xl font-extralight text-white tracking-wide">{project.name}</h2>
            <div className="flex items-center space-x-8 text-[10px] text-white/40 uppercase tracking-widest font-bold">
              <div className="flex items-center space-x-2"><User size={14} className="text-[#c5a368]" /> <span>Owner: {project.pmOwner}</span></div>
              <div className="flex items-center space-x-2"><Calendar size={14} className="text-[#c5a368]" /> <span>Target Completion: {project.milestoneDate}</span></div>
            </div>
          </div>
          <button onClick={onClose} className="p-3 text-white/20 hover:text-white hover:bg-white/5 transition-all rounded-full">
            <X size={24} />
          </button>
        </div>

        {/* Modal Content - Scrollable */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar space-y-16">

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Timeline - Left Column */}
            <div className="lg:col-span-4 space-y-8">
              <div className="flex items-center space-x-3 text-[#c5a368]">
                <History size={16} />
                <h3 className="text-xs font-bold uppercase tracking-[0.3em] text-white/90">Programme Lifecycle Baseline</h3>
              </div>
              <div className="relative pl-8 space-y-0">
                <div className="absolute left-3.5 top-0 bottom-0 w-[1px] bg-white/5"></div>
                {project.timeline.map((step, idx) => (
                  <div key={idx} className="relative pb-10 last:pb-0">
                    <div className={`absolute -left-[1.375rem] top-1.5 w-3 h-3 border-2 ${step.status === 'Complete' ? 'bg-green-500 border-green-500 shadow-[0_0_10px_rgba(34,197,94,0.3)]' :
                        step.status === 'Overdue' ? 'bg-red-500 border-red-500' : 'bg-[#0d0e10] border-white/20'
                      } rounded-full`}></div>
                    <div className="space-y-1">
                      <p className={`text-[11px] uppercase tracking-[0.1em] font-bold ${step.status === 'Complete' ? 'text-white/90' : 'text-white/40'
                        }`}>{step.phase}</p>
                      <div className="flex items-center space-x-3">
                        <span className="text-[10px] text-white/20 font-mono">Baseline: {step.baselineDate}</span>
                        {step.status === 'Complete' && <span className="text-[8px] bg-green-500/10 text-green-500 px-2 py-0.5 uppercase font-bold tracking-widest">Achieved</span>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Feature & Supplier - Right Column */}
            <div className="lg:col-span-8 space-y-12">
              {/* Feature Readiness Table */}
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3 text-blue-400">
                    <Cpu size={16} />
                    <h3 className="text-xs font-bold uppercase tracking-[0.3em]">Feature Readiness Assessment</h3>
                  </div>
                </div>
                <div className="bg-white/[0.01] border border-white/5 overflow-hidden">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-white/5 bg-white/[0.02]">
                        <th className="px-6 py-4 text-[9px] uppercase tracking-widest text-white/40 font-bold">Domain</th>
                        <th className="px-6 py-4 text-[9px] uppercase tracking-widest text-white/40 font-bold">Baseline</th>
                        <th className="px-6 py-4 text-[9px] uppercase tracking-widest text-white/40 font-bold">Current Status</th>
                        <th className="px-6 py-4 text-[9px] uppercase tracking-widest text-white/40 font-bold">Target Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {project.featureAssessments.map((feat, i) => (
                        <tr key={i} className="hover:bg-white/[0.01]">
                          <td className="px-6 py-4 text-[10px] text-white/90 uppercase tracking-widest">{feat.domain}</td>
                          <td className="px-6 py-4 text-[10px] text-white/40 uppercase">{feat.baselineStatus}</td>
                          <td className="px-6 py-4">
                            <span className={`text-[9px] uppercase tracking-widest font-bold ${feat.currentStatus === 'Ready' ? 'text-green-500' : 'text-amber-500'
                              }`}>{feat.currentStatus}</span>
                          </td>
                          <td className="px-6 py-4 text-[10px] text-white/40 font-mono">{feat.targetDate}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Supplier Readiness Table */}
              <div className="space-y-6">
                <div className="flex items-center space-x-3 text-green-400">
                  <Box size={16} />
                  <h3 className="text-xs font-bold uppercase tracking-[0.3em]">Supplier PSW Maturity Tracking</h3>
                </div>
                <div className="bg-white/[0.01] border border-white/5 overflow-hidden">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-white/5 bg-white/[0.02]">
                        <th className="px-6 py-4 text-[9px] uppercase tracking-widest text-white/40 font-bold">Part No. / Code</th>
                        <th className="px-6 py-4 text-[9px] uppercase tracking-widest text-white/40 font-bold">PSW Status</th>
                        <th className="px-6 py-4 text-[9px] uppercase tracking-widest text-white/40 font-bold">Variance</th>
                        <th className="px-6 py-4 text-[9px] uppercase tracking-widest text-white/40 font-bold">Programme Phase</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {project.supplierDetails.map((sup, i) => (
                        <tr key={i} className="hover:bg-white/[0.01]">
                          <td className="px-6 py-4">
                            <p className="text-[10px] text-white/90 font-mono">{sup.partNumber}</p>
                            <p className="text-[8px] text-white/20 uppercase tracking-widest mt-1">ID: {sup.supplierCode}</p>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center space-x-2">
                              <div className={`w-1.5 h-1.5 rounded-full ${sup.pswStatus === 'Approved' ? 'bg-green-500' : 'bg-amber-500'}`}></div>
                              <span className="text-[9px] text-white/70 uppercase tracking-widest">{sup.pswStatus}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className={`flex items-center space-x-1 text-[9px] font-bold ${sup.variance > 0 ? 'text-red-400' : 'text-green-400'}`}>
                              {sup.variance > 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                              <span>{Math.abs(sup.variance)} Days</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-[10px] text-white/40 uppercase">{sup.phase}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          {/* Concerns Section */}
          <div className="pt-12 border-t border-white/5 space-y-8">
            <div className="flex items-center space-x-3 text-red-500">
              <AlertTriangle size={18} />
              <h3 className="text-xs font-bold uppercase tracking-[0.3em]">Detailed Risk & Concern Ledger</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {project.detailedConcerns.map((con, i) => (
                <div key={i} className="bg-red-500/[0.02] border border-red-500/10 p-6 space-y-4 hover:border-red-500/30 transition-all">
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <span className="text-[9px] font-bold uppercase tracking-widest text-red-500/60">Component: {con.component}</span>
                      <h4 className="text-[11px] font-bold text-white/90 uppercase tracking-widest">{con.description}</h4>
                    </div>
                    <div className="bg-red-500 text-black px-3 py-1 text-[10px] font-bold">SCORE: {con.score}</div>
                  </div>
                  <p className="text-[11px] text-white/40 italic leading-relaxed">"{con.comment}"</p>
                  <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                    <span className="text-[9px] uppercase tracking-widest text-white/20">Assignee: <span className="text-white/60">{con.assignee}</span></span>
                    <button className="text-[9px] text-[#c5a368] uppercase tracking-widest font-bold hover:underline">Update Status</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-8 border-t border-white/5 bg-black flex items-center justify-end space-x-4">
          <button className="px-8 py-3 border border-white/10 text-[9px] uppercase tracking-[0.3em] text-white/60 hover:text-white hover:bg-white/5 transition-all">
            Print Status Report
          </button>
          <button className="px-8 py-3 bg-[#c5a368] text-black text-[9px] font-bold uppercase tracking-[0.3em] hover:bg-[#d4b985] transition-all">
            Raise Flag to Executive
          </button>
        </div>
      </div>

      <style>{`
        @keyframes modalEntry {
          from { opacity: 0; transform: scale(0.98) translateY(30px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        .animate-modalEntry {
          animation: modalEntry 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
    </div>
  );
};
