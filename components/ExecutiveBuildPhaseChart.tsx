
import React, { useState, useEffect } from 'react';
import {
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';

interface BuildPhaseData {
  point: number;
  phase: string;
  target: number;
  actual: number;
}

const CustomTooltip = ({ active, payload, label, chartData }: any) => {
  if (active && payload && payload.length) {
    const dataPoint = chartData?.find((d: BuildPhaseData) => d.point === label);
    return (
      <div className="bg-[#111214] border border-white/10 p-4 shadow-2xl backdrop-blur-md">
        <p className="text-[10px] uppercase tracking-[0.2em] text-[#c5a368] font-bold mb-1">
          {dataPoint?.phase} - Point {label}
        </p>
        <div className="space-y-1">
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center justify-between space-x-8">
              <span className="text-[9px] uppercase tracking-widest text-white/40">{entry.name}:</span>
              <span className="text-[11px] font-mono text-white font-bold">{entry.value}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

export const ExecutiveBuildPhaseChart: React.FC = () => {
  const [data, setData] = useState<BuildPhaseData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/build-phase')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch');
        return res.json();
      })
      .then((json) => {
        setData(json);
        setLoading(false);
      })
      .catch((err) => {
        console.error('ExecutiveBuildPhaseChart error:', err);
        setError('Failed to load data');
        setLoading(false);
      });
  }, []);

  // Calculate phase divider positions from real data
  const phaseDividers = React.useMemo(() => {
    if (!data.length) return [];
    const dividers: { x: number; label: string }[] = [];
    let currentPhase = data[0]?.phase;
    let phaseNum = 1;

    for (let i = 1; i < data.length; i++) {
      if (data[i].phase !== currentPhase) {
        dividers.push({ x: data[i].point - 0.5, label: `P${phaseNum}` });
        currentPhase = data[i].phase;
        phaseNum++;
      }
    }
    return dividers;
  }, [data]);

  if (loading) {
    return (
      <div className="bg-[#111214] border border-white/5 p-8 h-[500px] flex items-center justify-center">
        <div className="text-[10px] uppercase tracking-widest text-white/30 animate-pulse">Loading Build Phase Data...</div>
      </div>
    );
  }

  if (error || !data.length) {
    return (
      <div className="bg-[#111214] border border-white/5 p-8 h-[500px] flex items-center justify-center">
        <div className="text-[10px] uppercase tracking-widest text-white/30">{error || 'No data available'}</div>
      </div>
    );
  }

  return (
    <div className="bg-[#111214] border border-white/5 p-8 space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="w-10 h-10 bg-white/5 flex items-center justify-center text-[#c5a368]">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
              <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
            </svg>
          </div>
          <div>
            <h2 className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#c5a368]">Build Phase Performance</h2>
            <p className="text-[9px] text-white/20 uppercase tracking-widest mt-1">Programme Maturity Index • Target vs Actual per Phase</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-[#c5a368] border-t-2 border-dashed border-white/20"></div>
            <span className="text-[9px] uppercase tracking-widest text-white/40 font-bold">Target Curve</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-[#c5a368]"></div>
            <span className="text-[9px] uppercase tracking-widest text-white/40 font-bold">Actual Trend</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-[#1e293b]"></div>
            <span className="text-[9px] uppercase tracking-widest text-white/40 font-bold">Actual Bar</span>
          </div>
        </div>
      </div>

      <div className="h-[400px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={data}
            margin={{ top: 20, right: 20, bottom: 20, left: 0 }}
          >
            <CartesianGrid 
              strokeDasharray="3 3" 
              vertical={false} 
              stroke="rgba(255,255,255,0.03)" 
            />
            <XAxis 
              dataKey="point" 
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 9, fontWeight: 600 }}
              interval={2}
              dy={10}
              label={{ value: 'Build Sequence', position: 'insideBottom', offset: -10, fill: 'rgba(255,255,255,0.1)', fontSize: 10, textAnchor: 'middle' }}
            />
            <YAxis 
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 9, fontWeight: 600 }}
              dx={-10}
              domain={[0, 'auto']}
            />
            <Tooltip content={<CustomTooltip chartData={data} />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
            
            <Bar 
              dataKey="actual" 
              name="Actual (Bar)" 
              fill="#1e293b" 
              barSize={12}
              radius={[2, 2, 0, 0]}
            />
            
            <Line 
              type="monotone" 
              dataKey="actual" 
              name="Actual (Trend)" 
              stroke="#c5a368" 
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: '#c5a368', stroke: '#000', strokeWidth: 2 }}
            />

            <Line 
              type="monotone" 
              dataKey="target" 
              name="Target" 
              stroke="#c5a368" 
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={false}
            />

            {/* Dynamic Phase Dividers */}
            {phaseDividers.map((div, i) => (
              <ReferenceLine
                key={i}
                x={div.x}
                stroke="rgba(255,255,255,0.05)"
                strokeDasharray="3 3"
                label={{ position: 'top', value: div.label, fill: 'rgba(255,255,255,0.1)', fontSize: 9 }}
              />
            ))}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
