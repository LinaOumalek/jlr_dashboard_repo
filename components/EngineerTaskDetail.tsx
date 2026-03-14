
import React from 'react';
import { ProjectConcern, ProjectHealthData } from '../lib/types';
import { X, Calendar, User, Activity, ShieldCheck, AlertCircle, Info, Hash, Briefcase, FileText } from 'lucide-react';

interface EngineerTaskDetailProps {
  task: ProjectConcern;
  project: ProjectHealthData;
  onClose: () => void;
}

export default function EngineerTaskDetail({ task, project, onClose }: EngineerTaskDetailProps) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/98 backdrop-blur-2xl" onClick={onClose}></div>

      <div className="relative w-full max-w-5xl h-[85vh] bg-[#0d0e10] border border-white/10 shadow-2xl flex flex-col animate-modalEntry overflow-hidden">
        {/* Header */}
        <div className="p-10 border-b border-white/5 flex items-start justify-between bg-white/[0.01]">
          <div className="space-y-4">
            <div className="flex items-center space-x-6">
              <span className="px-3 py-1 bg-[#c5a368]/10 border border-[#c5a368]/30 text-[9px] font-bold uppercase tracking-[0.4em] text-[#c5a368]">
                {task.id}
              </span>
              <div className="h-px w-8 bg-white/10"></div>
              <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/40">Component: <span className="text-white/80">{task.component}</span></span>
              <div className="h-px w-8 bg-white/10"></div>
              <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/40">Phase: <span className="text-white/80">{task.phase}</span></span>
            </div>
            <h2 className="text-4xl font-extralight text-white tracking-wide uppercase">{task.description}</h2>
          </div>
          <button onClick={onClose} className="p-3 text-white/20 hover:text-white hover:bg-white/5 transition-all rounded-full">
            <X size={24} />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          {/* Main Task Info - Left */}
          <div className="flex-1 p-10 overflow-y-auto custom-scrollbar space-y-12">
            <div className="space-y-6">
              <div className="flex items-center space-x-3 text-[#c5a368]">
                <FileText size={16} />
                <h3 className="text-xs font-bold uppercase tracking-[0.3em]">Technical Description & Notes</h3>
              </div>
              <div className="p-8 bg-white/[0.02] border border-white/5 space-y-6">
                <p className="text-sm text-white/70 leading-relaxed font-light">{task.description}</p>
                <div className="pt-6 border-t border-white/5">
                  <span className="text-[9px] uppercase tracking-widest text-white/20 block mb-3">Status Comment</span>
                  <p className="text-[11px] italic text-[#c5a368]/80 leading-relaxed">"{task.comment}"</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8">
              <div className="space-y-4">
                <span className="text-[9px] uppercase tracking-widest text-white/20">Process Ownership</span>
                <div className="p-5 bg-white/5 border border-white/5 flex items-center space-x-4">
                  <div className="w-10 h-10 bg-[#c5a368]/10 flex items-center justify-center text-[#c5a368]">
                    <Briefcase size={18} />
                  </div>
                  <div>
                    <p className="text-[10px] text-white/80 font-bold uppercase tracking-widest">{task.processOwner}</p>
                    <p className="text-[9px] text-white/30 uppercase tracking-tighter">Assigned Domain</p>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <span className="text-[9px] uppercase tracking-widest text-white/20">Severity Level</span>
                <div className="p-5 bg-white/5 border border-white/5 flex items-center space-x-4">
                  <div className={`w-10 h-10 flex items-center justify-center font-bold text-black ${task.score >= 9 ? 'bg-red-500' : 'bg-amber-500'}`}>
                    {task.score}
                  </div>
                  <div>
                    <p className="text-[10px] text-white/80 font-bold uppercase tracking-widest">{task.score >= 9 ? 'Critical' : 'Priority'}</p>
                    <p className="text-[9px] text-white/30 uppercase tracking-tighter">RAG Impact Score</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-8 flex space-x-4">
              <button className="flex-1 py-4 bg-[#c5a368] text-black text-[10px] font-bold uppercase tracking-[0.3em] hover:bg-[#d4b985] transition-all">
                Update Task Progress
              </button>
              <button className="px-8 py-4 border border-white/10 text-[10px] uppercase tracking-[0.3em] text-white/60 hover:text-white transition-all">
                Escalate Issue
              </button>
            </div>
          </div>

          {/* Side Context Panel - Right */}
          <div className="w-full lg:w-80 bg-white/[0.01] border-l border-white/5 p-10 space-y-10 overflow-y-auto">
            <div className="space-y-6">
              <div className="flex items-center space-x-3 text-white/40">
                <Activity size={16} />
                <h3 className="text-[10px] font-bold uppercase tracking-[0.3em]">Project Context</h3>
              </div>

              <div className="space-y-8">
                <div className="space-y-2">
                  <span className="text-[8px] uppercase tracking-widest text-white/20">Target Programme</span>
                  <p className="text-[11px] text-white font-medium uppercase tracking-widest">{project.name}</p>
                </div>

                <div className="space-y-2">
                  <span className="text-[8px] uppercase tracking-widest text-white/20">Status Flag</span>
                  <div className="flex items-center space-x-2">
                    <div className={`w-2 h-2 rounded-full ${project.projectStatus === 'On Track' ? 'bg-green-500' : 'bg-amber-500'}`}></div>
                    <span className="text-[10px] text-white/80 uppercase tracking-widest">{project.projectStatus}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[8px] uppercase tracking-widest text-white/20">PM Owner</span>
                  <div className="flex items-center space-x-2">
                    <User size={12} className="text-[#c5a368]" />
                    <span className="text-[10px] text-white/80">{project.pmOwner}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[8px] uppercase tracking-widest text-white/20">Final Milestone</span>
                  <div className="flex items-center space-x-2">
                    <Calendar size={12} className="text-[#c5a368]" />
                    <span className="text-[10px] text-white/80 font-mono">{project.milestoneDate}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-10 border-t border-white/5 space-y-4">
              <div className="p-4 bg-[#c5a368]/5 border border-[#c5a368]/10 rounded-sm">
                <p className="text-[9px] text-[#c5a368] uppercase tracking-widest leading-relaxed">
                  This task is part of a critical engineering cycle for the {project.platform} architecture.
                </p>
              </div>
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
