
import React, { useState, useMemo } from 'react';
import { X, FlaskConical, ArrowRight, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { ProjectHealthData } from '../lib/types';

interface ScenarioSimulatorProps {
  project: ProjectHealthData;
  onClose: () => void;
}

interface MilestoneAdjustment {
  phase: string;
  baselineDate: string;
  adjustedDate: string;
  delayWeeks: number;
}

function parseDate(dateStr: string): Date {
  // Handle DD/MM/YY format
  const parts = dateStr.split('/');
  if (parts.length === 3) {
    const day = parseInt(parts[0]);
    const month = parseInt(parts[1]) - 1;
    let year = parseInt(parts[2]);
    if (year < 100) year += 2000;
    return new Date(year, month, day);
  }
  return new Date(dateStr);
}

function formatDate(date: Date): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = String(date.getFullYear()).slice(2);
  return `${day}/${month}/${year}`;
}

function addWeeks(date: Date, weeks: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + weeks * 7);
  return result;
}

function weeksBetween(d1: Date, d2: Date): number {
  const diff = d2.getTime() - d1.getTime();
  return Math.round(diff / (7 * 24 * 60 * 60 * 1000));
}

export default function ScenarioSimulator({ project, onClose }: ScenarioSimulatorProps) {
  const timeline = project.timeline || [];

  // Initialize adjustments from timeline data
  const [adjustments, setAdjustments] = useState<MilestoneAdjustment[]>(() =>
    timeline.map(m => ({
      phase: m.phase,
      baselineDate: m.baselineDate,
      adjustedDate: m.baselineDate,
      delayWeeks: 0,
    }))
  );

  const handleDelayChange = (index: number, weeks: number) => {
    setAdjustments(prev => {
      const updated = [...prev];
      // Apply delay to this milestone and cascade to all subsequent milestones
      for (let i = index; i < updated.length; i++) {
        const cascadeWeeks = i === index ? weeks : Math.max(weeks, updated[i].delayWeeks);
        const baseDate = parseDate(updated[i].baselineDate);
        updated[i] = {
          ...updated[i],
          delayWeeks: cascadeWeeks,
          adjustedDate: formatDate(addWeeks(baseDate, cascadeWeeks)),
        };
      }
      return updated;
    });
  };

  const resetAll = () => {
    setAdjustments(timeline.map(m => ({
      phase: m.phase,
      baselineDate: m.baselineDate,
      adjustedDate: m.baselineDate,
      delayWeeks: 0,
    })));
  };

  // Impact analysis
  const impact = useMemo(() => {
    const totalDelay = adjustments.length > 0 ? adjustments[adjustments.length - 1].delayWeeks : 0;
    const delayedPhases = adjustments.filter(a => a.delayWeeks > 0).length;
    const completionBaseline = adjustments.length > 0 ? adjustments[adjustments.length - 1].baselineDate : '—';
    const completionAdjusted = adjustments.length > 0 ? adjustments[adjustments.length - 1].adjustedDate : '—';

    let riskLevel: 'Low' | 'Medium' | 'High' | 'Critical' = 'Low';
    if (totalDelay >= 8) riskLevel = 'Critical';
    else if (totalDelay >= 4) riskLevel = 'High';
    else if (totalDelay >= 2) riskLevel = 'Medium';

    return { totalDelay, delayedPhases, completionBaseline, completionAdjusted, riskLevel };
  }, [adjustments]);

  const riskColor = {
    Low: 'text-green-400 bg-green-500/10 border-green-500/20',
    Medium: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    High: 'text-orange-400 bg-orange-500/10 border-orange-500/20',
    Critical: 'text-red-400 bg-red-500/10 border-red-500/20',
  };

  // Calculate gantt bar positions
  const allDates = adjustments.flatMap(a => [parseDate(a.baselineDate), parseDate(a.adjustedDate)]);
  const minDate = allDates.length > 0 ? new Date(Math.min(...allDates.map(d => d.getTime()))) : new Date();
  const maxDate = allDates.length > 0 ? new Date(Math.max(...allDates.map(d => d.getTime()))) : new Date();
  const totalSpan = Math.max(weeksBetween(minDate, maxDate), 1);

  const getBarPosition = (dateStr: string) => {
    const date = parseDate(dateStr);
    const weeks = weeksBetween(minDate, date);
    return (weeks / totalSpan) * 100;
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/95 backdrop-blur-xl" onClick={onClose}></div>

      <div className="relative w-full max-w-[1100px] h-[90vh] bg-[#0d0e10] border border-white/10 shadow-[0_50px_100px_-30px_rgba(0,0,0,1)] flex flex-col overflow-hidden">
        {/* Accent */}
        <div className="h-1 bg-gradient-to-r from-transparent via-[#c5a368] to-transparent opacity-50"></div>

        {/* Header */}
        <div className="p-8 border-b border-white/5 flex items-start justify-between bg-white/[0.01]">
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-[#c5a368]/10 flex items-center justify-center">
                <FlaskConical size={16} className="text-[#c5a368]" />
              </div>
              <div>
                <h2 className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#c5a368]">Scenario Simulator</h2>
                <p className="text-[9px] text-white/20 uppercase tracking-widest mt-0.5">What-If Timeline Analysis</p>
              </div>
            </div>
            <h3 className="text-2xl font-extralight text-white tracking-wide">{project.name}</h3>
            <div className="flex items-center space-x-4">
              <span className="text-[9px] text-white/30 font-mono">{project.id}</span>
              <div className="h-1 w-1 bg-white/10 rounded-full"></div>
              <span className="text-[9px] text-white/30 uppercase tracking-widest">PM: {project.pmOwner}</span>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <button onClick={resetAll} className="px-4 py-2 border border-white/10 text-[9px] text-white/40 uppercase tracking-widest hover:text-white hover:border-white/30 transition-all">
              Reset
            </button>
            <button onClick={onClose} className="p-2 text-white/20 hover:text-white hover:bg-white/5 transition-all">
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Content — Scrollable */}
        <div className="flex-1 overflow-y-auto p-8 space-y-8">

          {/* Impact Summary */}
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-[#111214] border border-white/5 p-5">
              <span className="text-[9px] uppercase tracking-widest text-white/40 block mb-2">Total Delay</span>
              <span className={`text-2xl font-light ${impact.totalDelay > 0 ? 'text-red-400' : 'text-green-400'}`}>
                {impact.totalDelay > 0 ? `+${impact.totalDelay}w` : 'None'}
              </span>
            </div>
            <div className="bg-[#111214] border border-white/5 p-5">
              <span className="text-[9px] uppercase tracking-widest text-white/40 block mb-2">Phases Affected</span>
              <span className="text-2xl font-light text-white">{impact.delayedPhases} / {adjustments.length}</span>
            </div>
            <div className="bg-[#111214] border border-white/5 p-5">
              <span className="text-[9px] uppercase tracking-widest text-white/40 block mb-2">Projected Completion</span>
              <span className={`text-lg font-mono font-light ${impact.totalDelay > 0 ? 'text-amber-400' : 'text-white'}`}>{impact.completionAdjusted}</span>
            </div>
            <div className={`border p-5 ${riskColor[impact.riskLevel]}`}>
              <span className="text-[9px] uppercase tracking-widest block mb-2 opacity-60">Risk Level</span>
              <div className="flex items-center space-x-2">
                {impact.riskLevel === 'Critical' || impact.riskLevel === 'High'
                  ? <AlertTriangle size={18} />
                  : impact.riskLevel === 'Low'
                  ? <CheckCircle size={18} />
                  : <Clock size={18} />
                }
                <span className="text-xl font-light">{impact.riskLevel}</span>
              </div>
            </div>
          </div>

          {/* Gantt Chart */}
          <div className="bg-[#111214] border border-white/5 p-6 space-y-1">
            <div className="flex items-center space-x-2 mb-6">
              <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#c5a368]">Timeline Visualisation</span>
              <div className="flex-1"></div>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-2 bg-white/10 rounded-sm"></div>
                  <span className="text-[8px] text-white/30 uppercase">Baseline</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-2 bg-[#c5a368] rounded-sm"></div>
                  <span className="text-[8px] text-white/30 uppercase">Adjusted</span>
                </div>
              </div>
            </div>

            {adjustments.map((adj, idx) => {
              const basePos = getBarPosition(adj.baselineDate);
              const adjPos = getBarPosition(adj.adjustedDate);
              const isDelayed = adj.delayWeeks > 0;

              return (
                <div key={adj.phase} className="flex items-center space-x-4 py-2">
                  <div className="w-40 flex-shrink-0">
                    <span className={`text-[9px] uppercase tracking-widest ${isDelayed ? 'text-amber-400' : 'text-white/40'}`}>
                      {adj.phase}
                    </span>
                  </div>
                  <div className="flex-1 relative h-6 bg-white/[0.02] rounded-sm">
                    {/* Baseline marker */}
                    <div
                      className="absolute top-1 h-2 bg-white/10 rounded-sm"
                      style={{ left: `${Math.min(basePos, 98)}%`, width: '8px' }}
                    ></div>
                    {/* Adjusted marker */}
                    <div
                      className={`absolute bottom-1 h-2 rounded-sm transition-all duration-300 ${isDelayed ? 'bg-[#c5a368]' : 'bg-[#c5a368]/30'}`}
                      style={{ left: `${Math.min(adjPos, 98)}%`, width: '8px' }}
                    ></div>
                    {/* Delay indicator line */}
                    {isDelayed && (
                      <div
                        className="absolute top-[11px] h-[2px] bg-red-500/40"
                        style={{
                          left: `${Math.min(basePos, 98)}%`,
                          width: `${Math.max(adjPos - basePos, 0)}%`,
                        }}
                      ></div>
                    )}
                  </div>
                  <div className="w-20 flex-shrink-0 text-right">
                    <span className={`text-[9px] font-mono ${isDelayed ? 'text-amber-400' : 'text-white/30'}`}>
                      {adj.adjustedDate}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Milestone Adjusters */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#c5a368]">Adjust Milestones</span>
              <span className="text-[9px] text-white/20">— Slide to add delay (weeks). Changes cascade to subsequent phases.</span>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {adjustments.map((adj, idx) => (
                <div key={adj.phase} className={`bg-[#111214] border p-5 flex items-center space-x-6 ${adj.delayWeeks > 0 ? 'border-amber-500/20' : 'border-white/5'}`}>
                  <div className="w-48 flex-shrink-0">
                    <span className="text-[10px] text-white uppercase tracking-widest font-medium block">{adj.phase}</span>
                    <span className="text-[9px] text-white/20 font-mono">Baseline: {adj.baselineDate}</span>
                  </div>

                  <div className="flex-1 flex items-center space-x-4">
                    <span className="text-[9px] text-white/20 w-6">0w</span>
                    <input
                      type="range"
                      min={0}
                      max={12}
                      value={adj.delayWeeks}
                      onChange={(e) => handleDelayChange(idx, parseInt(e.target.value))}
                      className="flex-1 h-1 appearance-none bg-white/10 rounded-full cursor-pointer accent-[#c5a368]"
                    />
                    <span className="text-[9px] text-white/20 w-8">12w</span>
                  </div>

                  <div className="w-28 flex-shrink-0 text-right">
                    {adj.delayWeeks > 0 ? (
                      <div className="flex flex-col items-end">
                        <span className="text-[10px] text-amber-400 font-bold">+{adj.delayWeeks} weeks</span>
                        <div className="flex items-center space-x-1 mt-0.5">
                          <ArrowRight size={10} className="text-white/20" />
                          <span className="text-[9px] text-white/40 font-mono">{adj.adjustedDate}</span>
                        </div>
                      </div>
                    ) : (
                      <span className="text-[9px] text-green-400/60">On Schedule</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
