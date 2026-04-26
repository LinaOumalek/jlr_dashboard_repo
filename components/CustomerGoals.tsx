
import React, { useState, useEffect } from 'react';
import { WaitingListData } from '@/lib/types';
import { Users, TrendingUp, Target, Globe, ChevronDown, Calendar, Search, Filter, Hash, BarChart3, ArrowRight } from 'lucide-react';

export const CustomerGoals: React.FC = () => {
  const [selectedYear, setSelectedYear] = useState(2023);
  const [viewMode, setViewMode] = useState<'monthly' | 'weekly'>('monthly');
  const [weekSearch, setWeekSearch] = useState('12');
  const [data, setData] = useState<WaitingListData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetch(`/api/customer-goals?year=${selectedYear}`)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch');
        return res.json();
      })
      .then((json) => {
        setData(json);
        setLoading(false);
      })
      .catch((err) => {
        console.error('CustomerGoals error:', err);
        setError('Failed to load data');
        setLoading(false);
      });
  }, [selectedYear]);

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  if (loading) {
    return (
      <div className="bg-[#111214] border border-white/5 p-8 h-[400px] flex items-center justify-center">
        <div className="text-[10px] uppercase tracking-widest text-white/30 animate-pulse">Loading Customer Goals...</div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-[#111214] border border-white/5 p-8 h-[400px] flex items-center justify-center">
        <div className="text-[10px] uppercase tracking-widest text-white/30">{error || 'No data available'}</div>
      </div>
    );
  }

  const currentTotal = data.regions.reduce((acc, reg) => acc + reg.total, 0);
  const progress = (currentTotal / data.totalTarget) * 100;

  // Find the leading region
  const leadRegion = data.regions.reduce((best, r) => r.total > best.total ? r : best, data.regions[0]);

  // Find data for the searched week and the prior week
  const searchedWeekData = data.weeklyStats.find(item => item.week.toString() === weekSearch);
  const prevWeekData = data.weeklyStats.find(item => item.week === (searchedWeekData?.week || 0) - 1);
  const priorQueue = prevWeekData ? prevWeekData.totalWaitingList : 0;

  return (
    <div className="space-y-8">
      {/* Dashboard Section Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#c5a368]">Section B: Customer Goals & Regional Analytics</h2>
        
        <div className="flex items-center space-x-4">
          {/* Year Filter Dropdown */}
          <div className="relative group">
            <select 
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="appearance-none bg-white/5 border border-white/10 px-6 py-2.5 text-[10px] uppercase tracking-widest text-white/80 hover:text-white hover:border-[#c5a368]/50 focus:outline-none cursor-pointer transition-all pr-10"
            >
              <option value={2023}>Year: 2023</option>
              <option value={2024}>Year: 2024 (Forecast)</option>
              <option value={2025}>Year: 2025 (Pipeline)</option>
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none" />
          </div>

          {/* View Toggle */}
          <div className="flex bg-white/5 border border-white/10 p-1 rounded-sm">
            <button 
              onClick={() => setViewMode('monthly')}
              className={`px-4 py-2 text-[9px] uppercase tracking-widest transition-all ${viewMode === 'monthly' ? 'bg-[#c5a368] text-black font-bold' : 'text-white/40 hover:text-white'}`}
            >
              Monthly Analysis
            </button>
            <button 
              onClick={() => setViewMode('weekly')}
              className={`px-4 py-2 text-[9px] uppercase tracking-widest transition-all ${viewMode === 'weekly' ? 'bg-[#c5a368] text-black font-bold' : 'text-white/40 hover:text-white'}`}
            >
              Weekly Search
            </button>
          </div>
        </div>
      </div>

      {/* KPI Overviews */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-[#111214] border border-white/5 p-8 flex flex-col justify-between group hover:border-[#c5a368]/20 transition-all">
          <div className="flex items-center justify-between mb-6">
            <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-white/40">Total Waiting List ({selectedYear})</span>
            <Users size={18} className="text-[#c5a368]/60 group-hover:text-[#c5a368] transition-colors" />
          </div>
          <div className="flex flex-col">
            <span className="text-4xl font-light text-white leading-none">{currentTotal.toLocaleString()}</span>
            <div className="flex items-center space-x-2 mt-4 text-green-500/80">
              <TrendingUp size={14} />
              <span className="text-[10px] uppercase tracking-widest font-bold">+12.4% Variance</span>
            </div>
          </div>
        </div>

        <div className="bg-[#111214] border border-white/5 p-8 flex flex-col justify-between group hover:border-[#c5a368]/20 transition-all">
          <div className="flex items-center justify-between mb-6">
            <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-white/40">Programme Target (2026)</span>
            <Target size={18} className="text-[#c5a368]/60" />
          </div>
          <div className="flex flex-col">
            <span className="text-4xl font-light text-white leading-none">{data.totalTarget.toLocaleString()}</span>
            <span className="text-[10px] text-white/20 uppercase tracking-widest mt-4">Fixed Milestone</span>
          </div>
        </div>

        <div className="bg-[#111214] border border-white/5 p-8 flex flex-col justify-between group hover:border-[#c5a368]/20 transition-all">
          <div className="flex items-center justify-between mb-6">
            <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-white/40">% Progress to Target</span>
            <TrendingUp size={18} className="text-green-500" />
          </div>
          <div className="flex flex-col">
            <span className="text-4xl font-light text-white leading-none">{progress.toFixed(1)}%</span>
            <div className="w-full h-[1px] bg-white/5 mt-6 overflow-hidden">
              <div 
                className="h-full bg-green-500 transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(34,197,94,0.3)]" 
                style={{ width: `${Math.min(progress, 100)}%` }}
              ></div>
            </div>
          </div>
        </div>

        <div className="bg-[#111214] border border-white/5 p-8 flex flex-col justify-between group hover:border-[#c5a368]/20 transition-all">
          <div className="flex items-center justify-between mb-6">
            <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-white/40">Market Lead</span>
            <Globe size={18} className="text-[#c5a368]/60" />
          </div>
          <div className="flex flex-col">
            <span className="text-4xl font-light text-white">{leadRegion?.region || '—'}</span>
            <span className="text-[10px] text-[#c5a368] uppercase tracking-widest mt-4">{leadRegion?.total.toLocaleString() || '0'} Units Total</span>
          </div>
        </div>
      </div>

      {/* Main Analysis Display */}
      <div className="bg-[#111214] border border-white/5 min-h-[500px]">
        {viewMode === 'monthly' ? (
          <div className="p-10 space-y-12 animate-fadeIn">
            {/* Monthly Chart Visual */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <BarChart3 size={16} className="text-[#c5a368]" />
                  <h3 className="text-xs font-bold uppercase tracking-[0.3em] text-white/80">Stacked Regional Growth</h3>
                </div>
                <div className="flex items-center space-x-4">
                  {data.regions.map((r, idx) => (
                    <div key={r.region} className="flex items-center space-x-2">
                      <div className="w-2 h-2 rounded-sm" style={{ backgroundColor: '#c5a368', opacity: 0.2 + (idx * 0.2) }}></div>
                      <span className="text-[8px] uppercase tracking-widest text-white/40">{r.region}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="h-48 w-full flex items-end justify-between space-x-4 border-b border-white/10 pb-2 px-2">
                {months.map((m, monthIdx) => {
                  return (
                    <div key={m} className="flex-1 flex flex-col items-center group h-full justify-end">
                      <div className="w-full flex flex-col items-center justify-end h-full">
                        {data.regions.map((reg, regIdx) => (
                          <div 
                            key={reg.region} 
                            className="w-full transition-all duration-500 hover:brightness-125"
                            style={{ 
                              height: `${(reg.data[monthIdx] / 6500) * 100}%`,
                              backgroundColor: '#c5a368',
                              opacity: 0.2 + (regIdx * 0.2)
                            }}
                          ></div>
                        ))}
                      </div>
                      <span className="mt-4 text-[9px] uppercase tracking-widest text-white/30 group-hover:text-white transition-colors">{m}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Monthly Summary Table */}
            <div className="space-y-6">
              <div className="flex items-center space-x-3">
                <Filter size={16} className="text-[#c5a368]" />
                <h3 className="text-xs font-bold uppercase tracking-[0.3em] text-white/80">Regional Distribution Matrix ({selectedYear})</h3>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/5 bg-white/[0.01]">
                      <th className="py-4 px-6 text-[9px] uppercase tracking-widest text-white/40 font-bold">Region</th>
                      {months.map(m => (
                        <th key={m} className="py-4 px-3 text-[9px] uppercase tracking-widest text-white/40 font-bold text-right">{m}</th>
                      ))}
                      <th className="py-4 px-6 text-[9px] uppercase tracking-[0.2em] text-[#c5a368] font-bold text-right">Annual Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.03]">
                    {data.regions.map(reg => (
                      <tr key={reg.region} className="group hover:bg-white/[0.02] transition-colors">
                        <td className="py-5 px-6">
                          <span className="text-[11px] font-bold text-white tracking-widest uppercase">{reg.region}</span>
                        </td>
                        {reg.data.map((val, i) => (
                          <td key={i} className="py-5 px-3 text-right">
                            <span className="text-[10px] text-white/60 font-mono">{val.toLocaleString()}</span>
                          </td>
                        ))}
                        <td className="py-5 px-6 text-right">
                          <span className="text-[11px] font-bold text-[#c5a368] font-mono">{reg.total.toLocaleString()}</span>
                        </td>
                      </tr>
                    ))}
                    {/* Summary Row */}
                    <tr className="bg-white/[0.03] border-t-2 border-[#c5a368]/30">
                      <td className="py-6 px-6">
                        <span className="text-[11px] font-bold text-[#c5a368] uppercase tracking-[0.2em]">Monthly Total</span>
                      </td>
                      {months.map((_, i) => (
                        <td key={i} className="py-6 px-3 text-right">
                          <span className="text-[10px] text-[#c5a368] font-mono font-bold">
                            {data.regions.reduce((acc, r) => acc + r.data[i], 0).toLocaleString()}
                          </span>
                        </td>
                      ))}
                      <td className="py-6 px-6 text-right">
                        <div className="inline-block bg-[#c5a368] px-4 py-1 rounded-sm">
                          <span className="text-[11px] font-bold text-black font-mono">
                            {currentTotal.toLocaleString()}
                          </span>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-12 space-y-16 animate-fadeIn max-w-6xl mx-auto">
            {/* Weekly Search Controls */}
            <div className="flex flex-col items-center space-y-8 text-center max-w-2xl mx-auto">
              <div className="space-y-3">
                <div className="flex items-center justify-center space-x-3 text-[#c5a368]">
                  <Search size={24} />
                  <h3 className="text-lg font-light uppercase tracking-[0.4em] text-white">Weekly Pipeline Query</h3>
                </div>
                <p className="text-[10px] text-white/30 uppercase tracking-widest">Select a reporting week to analyze the waiting list intake and pipeline growth</p>
              </div>
              
              <div className="relative group w-full">
                <div className="absolute left-6 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-[#c5a368] transition-colors">
                  <Hash size={20} />
                </div>
                <input 
                  type="number" 
                  min="1" 
                  max="52"
                  placeholder="Enter Week (1-52)"
                  value={weekSearch}
                  onChange={(e) => setWeekSearch(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 pl-16 pr-8 py-6 text-xl font-mono text-white focus:outline-none focus:border-[#c5a368]/50 transition-all placeholder:text-white/10 text-center"
                />
              </div>
            </div>

            {/* Refined Result Display */}
            {searchedWeekData ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center animate-fadeIn">
                {/* INTAKE CARD */}
                <div className="bg-white/[0.02] border border-white/5 p-10 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-4 text-[#c5a368]/5 group-hover:text-[#c5a368]/10 transition-colors">
                    <TrendingUp size={80} />
                  </div>
                  <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#c5a368] block mb-2">Weekly Intake</span>
                  <div className="space-y-1">
                    <span className="text-5xl font-extralight text-white">{searchedWeekData.customers.toLocaleString()}</span>
                    <p className="text-[10px] text-white/40 uppercase tracking-widest">New customers in Week {searchedWeekData.week}</p>
                  </div>
                </div>

                {/* VISUAL DIVIDER FOR FLOW */}
                <div className="hidden md:flex flex-col items-center justify-center space-y-4">
                  <div className="h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
                  <div className="p-3 bg-white/5 rounded-full border border-white/10">
                    <ArrowRight size={20} className="text-[#c5a368]" />
                  </div>
                  <div className="h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
                </div>

                {/* ACCUMULATION CARDS GROUP */}
                <div className="space-y-4 md:col-span-1">
                  <div className="bg-white/[0.02] border border-white/5 p-8">
                    <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-white/40 block mb-2">Prior Waiting List</span>
                    <div className="flex items-baseline space-x-2">
                      <span className="text-3xl font-light text-white/70">{priorQueue.toLocaleString()}</span>
                      <span className="text-[9px] text-white/20 uppercase tracking-tighter">Existing Queue</span>
                    </div>
                  </div>
                  
                  <div className="bg-[#c5a368]/10 border border-[#c5a368]/30 p-8 shadow-[0_20px_50px_-20px_rgba(197,163,104,0.2)]">
                    <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#c5a368] block mb-2">Total Pipeline (Cumulative)</span>
                    <div className="flex items-baseline space-x-2">
                      <span className="text-4xl font-light text-white">{searchedWeekData.totalWaitingList.toLocaleString()}</span>
                      <span className="text-[9px] text-[#c5a368] uppercase tracking-widest font-bold">Total List</span>
                    </div>
                  </div>
                </div>

                {/* SUMMARY STATEMENT */}
                <div className="md:col-span-3 pt-12 text-center">
                  <p className="text-[11px] text-white/40 uppercase tracking-[0.2em] max-w-2xl mx-auto leading-relaxed">
                    By the end of <span className="text-white">Week {searchedWeekData.week}</span>, the JLR programme has secured a cumulative total of <span className="text-[#c5a368] font-bold">{searchedWeekData.totalWaitingList.toLocaleString()}</span> units. 
                    Intake velocity remains <span className="text-green-500 font-bold">Above Baseline</span> by 4.2% relative to quarterly projections.
                  </p>
                  <button className="mt-10 px-10 py-4 bg-white/5 border border-white/10 text-[9px] uppercase tracking-[0.4em] text-white hover:bg-[#c5a368] hover:text-black transition-all">
                    Generate Week {searchedWeekData.week} Executive Briefing
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center p-20 border border-dashed border-white/5 text-center space-y-6">
                <Calendar size={48} className="text-white/5" />
                <p className="text-[11px] uppercase tracking-[0.3em] text-white/20">Please enter a week number (1-52) to visualize growth metrics</p>
              </div>
            )}
          </div>
        )}
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.02);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(197, 163, 104, 0.2);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(197, 163, 104, 0.4);
        }
      `}</style>
    </div>
  );
};
