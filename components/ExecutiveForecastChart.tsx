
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
} from 'recharts';

interface ForecastData {
  week: string;
  actual: number;
  forecast: number;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#111214] border border-white/10 p-4 shadow-2xl backdrop-blur-md">
        <p className="text-[10px] uppercase tracking-[0.2em] text-[#c5a368] font-bold mb-2">{label}</p>
        <div className="space-y-1">
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center justify-between space-x-8">
              <span className="text-[9px] uppercase tracking-widest text-white/40">{entry.name}:</span>
              <span className="text-[11px] font-mono text-white font-bold">{entry.value}%</span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

export const ExecutiveForecastChart: React.FC = () => {
  const [data, setData] = useState<ForecastData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/weekly-data?year=2024')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch');
        return res.json();
      })
      .then((json) => {
        setData(json);
        setLoading(false);
      })
      .catch((err) => {
        console.error('ExecutiveForecastChart error:', err);
        setError('Failed to load data');
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="bg-[#111214] border border-white/5 p-8 h-[500px] flex items-center justify-center">
        <div className="text-[10px] uppercase tracking-widest text-white/30 animate-pulse">Loading Forecast Data...</div>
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
              <path d="M21 12V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h7" />
              <path d="m3 11 18-5" />
              <path d="m3 16 18-5" />
              <path d="m16 19 2 2 4-4" />
            </svg>
          </div>
          <div>
            <h2 className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#c5a368]">Final Output Forecast</h2>
            <p className="text-[9px] text-white/20 uppercase tracking-widest mt-1">Programme Delivery Confidence • Actual vs Forecast %</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-[#c5a368]"></div>
            <span className="text-[9px] uppercase tracking-widest text-white/40 font-bold">Forecast</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-[#1e293b]"></div>
            <span className="text-[9px] uppercase tracking-widest text-white/40 font-bold">Actual</span>
          </div>
          <div className="ml-4 px-3 py-1 bg-[#c5a368]/10 border border-[#c5a368]/20">
            <span className="text-[9px] text-[#c5a368] font-bold uppercase tracking-widest">Awaiting Promise: 87%</span>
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
              dataKey="week" 
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 9, fontWeight: 600 }}
              interval={3}
              dy={10}
            />
            <YAxis 
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 9, fontWeight: 600 }}
              tickFormatter={(value) => `${value}%`}
              dx={-10}
              domain={[0, 100]}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
            <Bar 
              dataKey="actual" 
              name="Actual" 
              fill="#1e293b" 
              barSize={12}
              radius={[2, 2, 0, 0]}
            />
            <Line 
              type="monotone" 
              dataKey="forecast" 
              name="Forecast" 
              stroke="#c5a368" 
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: '#c5a368', stroke: '#000', strokeWidth: 2 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
