
import React from 'react';
import { SupplierReadinessDetail, ProjectHealthData } from '../lib/types';
import { X, Box, User, Calendar, History, TrendingUp, TrendingDown, ShieldCheck, Activity } from 'lucide-react';

interface SupplierRequestDetailProps {
  sup: SupplierReadinessDetail;
  project: ProjectHealthData;
  onClose: () => void;
}

export default function SupplierRequestDetail({ sup, project, onClose }: SupplierRequestDetailProps) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/98 backdrop-blur-2xl" onClick={onClose}></div>

      <div className="relative w-full max-w-4xl bg-[#0d0e10] border border-white/10 shadow-2xl flex flex-col animate-modalEntry overflow-hidden">
        {/* Header */}
        <div className="p-10 border-b border-white/5 flex items-start justify-between bg-white/[0.01]">
          <div className="space-y-4">
            <div className="flex items-center space-x-6">
              <span className="px-3 py-1 bg-[#c5a368]/10 border border-[#c5a368]/30 text-[9px] font-bold uppercase tracking-[0.4em] text-[#c5a368]">
                PSW APPROVAL REQUEST
              </span>
              <div className="h-px w-8 bg-white/10"></div>
              <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/40">Programme: <span className="text-white/80">{project.id}</span></span>
            </div>
            <h2 className="text-3xl font-extralight text-white tracking-wide uppercase">Part: {sup.partNumber}</h2>
          </div>
          <button onClick={onClose} className="p-3 text-white/20 hover:text-white hover:bg-white/5 transition-all rounded-full">
            <X size={24} />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-10 grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Part Details - Left */}
          <div className="space-y-10">
            <div className="space-y-6">
              <div className="flex items-center space-x-3 text-[#c5a368]">
                <Box size={16} />
                <h3 className="text-xs font-bold uppercase tracking-[0.3em]">Component Metadata</h3>
              </div>
              <div className="p-8 bg-white/[0.02] border border-white/5 space-y-8">
                <div className="grid grid-cols-2 gap-8">
                  <div className="space-y-1">
                    <span className="text-[8px] uppercase tracking-widest text-white/20">Supplier Code</span>
                    <p className="text-[11px] text-white font-mono">{sup.supplierCode}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[8px] uppercase tracking-widest text-white/20">PSW Status</span>
                    <div className="flex items-center space-x-2">
                      <div className={`w-1.5 h-1.5 rounded-full ${sup.pswStatus === 'Approved' ? 'bg-green-500' : 'bg-amber-500'}`}></div>
                      <p className="text-[11px] text-white font-bold uppercase">{sup.pswStatus}</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-1 pt-4 border-t border-white/5">
                  <span className="text-[8px] uppercase tracking-widest text-white/20">Programme Phase</span>
                  <p className="text-[11px] text-white font-medium uppercase tracking-[0.1em]">{sup.phase}</p>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex items-center space-x-3 text-white/40">
                <Calendar size={16} />
                <h3 className="text-xs font-bold uppercase tracking-[0.3em]">Milestone Timeline</h3>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-6 bg-white/5 border border-white/5 space-y-2">
                  <span className="text-[8px] uppercase tracking-widest text-white/20">SW Target Date</span>
                  <p className="text-[11px] text-white font-mono">{sup.targetDate}</p>
                </div>
                <div className="p-6 bg-white/5 border border-white/5 space-y-2">
                  <span className="text-[8px] uppercase tracking-widest text-white/20">SW Actual Date</span>
                  <p className="text-[11px] text-white font-mono">{sup.actualDate || 'TBC'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Approval Context - Right */}
          <div className="space-y-10">
            <div className="space-y-6">
              <div className="flex items-center space-x-3 text-blue-400">
                <ShieldCheck size={16} />
                <h3 className="text-xs font-bold uppercase tracking-[0.3em]">Authorized Approver</h3>
              </div>
              <div className="p-8 bg-white/[0.02] border border-white/5 flex items-center space-x-6">
                <div className="w-14 h-14 bg-blue-500/10 flex items-center justify-center text-blue-400">
                  <User size={24} />
                </div>
                <div className="space-y-1">
                  <h4 className="text-[12px] font-bold text-white uppercase tracking-widest">{sup.approverName}</h4>
                  <p className="text-[10px] text-white/30 uppercase tracking-tighter">{sup.approverRole}</p>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex items-center space-x-3 text-red-400">
                <Activity size={16} />
                <h3 className="text-xs font-bold uppercase tracking-[0.3em]">Maturity Assessment</h3>
              </div>
              <div className="p-8 bg-white/[0.02] border border-white/5 space-y-6">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] uppercase tracking-widest text-white/40">Variance Days</span>
                  <div className={`flex items-center space-x-2 font-mono text-[12px] font-bold ${sup.variance > 0 ? 'text-red-500' : 'text-green-500'}`}>
                    {sup.variance > 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                    <span>{Math.abs(sup.variance)} Days</span>
                  </div>
                </div>
                <div className="pt-6 border-t border-white/5">
                  <p className="text-[10px] text-white/30 uppercase tracking-widest leading-relaxed">
                    Vehicle Architecture: <span className="text-white/60">{project.vehicleCode}</span> / <span className="text-white/60">{project.platform}</span>
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 flex space-x-4">
              <button className="flex-1 py-4 bg-[#c5a368] text-black text-[10px] font-bold uppercase tracking-[0.3em] hover:bg-[#d4b985] transition-all">
                Validate & Sign Off
              </button>
            </div>
          </div>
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
