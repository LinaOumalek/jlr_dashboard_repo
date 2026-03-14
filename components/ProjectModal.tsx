
import React from 'react';
import { ProjectHealthData } from '../lib/types';
import { X, ExternalLink, ShieldCheck, User, Calendar, AlertCircle, History, Mail, Phone, Briefcase } from 'lucide-react';

interface ProjectModalProps {
  project: ProjectHealthData | null;
  onClose: () => void;
}

const TimelineBar: React.FC<{
  label: string;
  status: string;
  stages: string[];
  currentStageIdx: number;
  color: string;
}> = ({ label, status, stages, currentStageIdx, color }) => {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-end">
        <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/60">{label}</span>
        <span className="text-[9px] text-white/20 uppercase tracking-widest">Phase: {stages[currentStageIdx]}</span>
      </div>
      <div className="flex items-center space-x-1">
        {stages.map((stage, idx) => (
          <div key={stage} className="flex-1 space-y-2">
            <div
              className={`h-1.5 transition-all duration-700 ${idx <= currentStageIdx ? color : 'bg-white/5'
                } ${idx === 0 ? 'rounded-l-sm' : ''} ${idx === stages.length - 1 ? 'rounded-r-sm' : ''}`}
            ></div>
            <span className={`text-[7px] uppercase tracking-tighter block text-center ${idx === currentStageIdx ? 'text-white' : 'text-white/20'
              }`}>
              {stage}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ProjectModal: React.FC<ProjectModalProps> = ({ project, onClose }) => {
  if (!project) return null;

  // Mock stage indices based on status
  const getStageIdx = (status: string) => status === 'Ready' ? 4 : status === 'Partial' ? 2 : 1;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/95 backdrop-blur-xl" onClick={onClose}></div>

      <div className="relative w-full max-w-5xl bg-[#0d0e10] border border-white/10 shadow-[0_50px_100px_-30px_rgba(0,0,0,1)] animate-modalEntry overflow-hidden">
        {/* Accent Bar */}
        <div className="h-1 bg-gradient-to-r from-transparent via-[#c5a368] to-transparent opacity-50"></div>

        {/* Header */}
        <div className="p-10 border-b border-white/5 flex items-start justify-between bg-white/[0.01]">
          <div className="space-y-4">
            <div className="flex items-center space-x-4">
              <span className="px-3 py-1 bg-white/5 border border-white/10 text-[9px] font-bold uppercase tracking-[0.4em] text-[#c5a368]">
                {project.platform}
              </span>
              <div className="h-px w-12 bg-white/10"></div>
              <div className={`w-2 h-2 rounded-full ${project.readiness === 'Ready' ? 'bg-green-500' : 'bg-amber-500'}`}></div>
              <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-white/40">Programme: {project.id}</span>
            </div>
            <h2 className="text-4xl font-extralight text-white tracking-wide">{project.name}</h2>
            <div className="flex items-center space-x-8 pt-2">
              <div className="flex items-center space-x-2">
                <Calendar size={14} className="text-[#c5a368]" />
                <span className="text-[10px] text-white/40 uppercase tracking-[0.2em]">Key Milestone: <span className="text-white/80">{project.milestoneDate}</span></span>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="p-3 text-white/20 hover:text-white hover:bg-white/5 transition-all rounded-full">
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-10 grid grid-cols-1 lg:grid-cols-2 gap-16">
          {/* Left Column: Timelines & Concerns */}
          <div className="space-y-12">
            <div className="space-y-8">
              <div className="flex items-center space-x-3 text-[#c5a368]">
                <History size={16} />
                <h3 className="text-xs font-bold uppercase tracking-[0.3em] text-white/90">Executive Timeline Overview</h3>
              </div>

              <TimelineBar
                label="Feature Readiness"
                status={project.readiness}
                stages={['Concept', 'Prototype', 'Alpha', 'Beta', 'Production']}
                currentStageIdx={getStageIdx(project.readiness)}
                color="bg-[#c5a368]"
              />

              <TimelineBar
                label="Supplier Readiness"
                status={project.supplierRisk}
                stages={['Sourcing', 'RFQ', 'Audit', 'Approved', 'SOP']}
                currentStageIdx={project.supplierRisk === 'Approved' ? 3 : 2}
                color="bg-green-500"
              />
            </div>

            <div className="space-y-6 pt-6 border-t border-white/5">
              <div className="flex items-center space-x-3 text-red-400">
                <AlertCircle size={16} />
                <h3 className="text-xs font-bold uppercase tracking-[0.3em]">Critical Concerns</h3>
              </div>
              <div className="space-y-3">
                {project.concerns.map((concern, idx) => (
                  <div key={idx} className="flex items-start space-x-4 p-4 bg-red-500/5 border border-red-500/10">
                    <span className="text-[10px] text-red-400 font-bold">0{idx + 1}</span>
                    <p className="text-[11px] text-white/60 leading-relaxed italic">"{concern}"</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Leadership & Actions */}
          <div className="space-y-10">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-sm bg-[#c5a368]/10 flex items-center justify-center text-[#c5a368]">
                <Briefcase size={16} />
              </div>
              <h3 className="text-xs font-bold uppercase tracking-[0.3em] text-white/90">Programme Leadership</h3>
            </div>

            <div className="p-8 bg-white/[0.02] border border-white/5 space-y-8">
              <div className="flex items-center space-x-6">
                <div className="w-20 h-20 bg-[#c5a368]/20 border border-[#c5a368]/30 flex items-center justify-center">
                  <User size={40} className="text-[#c5a368]" />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#c5a368]">Project Owner</span>
                  <h4 className="text-2xl font-light text-white tracking-wide">{project.pmOwner}</h4>
                  <p className="text-[10px] text-white/30 uppercase tracking-widest">Senior Programme Manager</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-white/5 border border-white/5 flex items-center space-x-3">
                  <Mail size={14} className="text-white/20" />
                  <span className="text-[10px] text-white/60 font-mono tracking-tight">{project.pmOwner.toLowerCase().replace(' ', '.')}@jlr.com</span>
                </div>
                <div className="p-4 bg-white/5 border border-white/5 flex items-center space-x-3">
                  <Phone size={14} className="text-white/20" />
                  <span className="text-[10px] text-white/60 font-mono">+44 7700 900XXX</span>
                </div>
              </div>
            </div>

            <div className="pt-8 border-t border-white/5 flex flex-col space-y-4">
              <button className="w-full py-4 bg-[#c5a368] text-black text-[10px] font-bold uppercase tracking-[0.4em] flex items-center justify-center space-x-3 hover:bg-[#d4b985] transition-all shadow-[0_15px_30px_-10px_rgba(197,163,104,0.4)]">
                <span>Request Executive Briefing</span>
                <ExternalLink size={14} />
              </button>
              <button className="w-full py-4 border border-white/10 text-white/60 text-[10px] uppercase tracking-[0.4em] flex items-center justify-center space-x-3 hover:text-white hover:bg-white/5 transition-all">
                <span>Access Full Technical Dossier</span>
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
          animation: modalEntry 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
    </div>
  );
};
