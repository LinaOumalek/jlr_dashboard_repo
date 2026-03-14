import React from 'react';
import { UserRole } from '../lib/types';

interface WelcomeIntroProps {
  userEmail: string;
  userRole: UserRole;
}

export const WelcomeIntro: React.FC<WelcomeIntroProps> = ({ userEmail, userRole }) => {
  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-white/5 pb-12">
      <div className="space-y-4">
        <h2 className="text-5xl font-extralight tracking-tight text-white/95 leading-tight">
          Welcome back, {userEmail.split('@')[0]}
        </h2>
        <div className="flex items-center space-x-4">
          <span className="text-[10px] text-[#c5a368] uppercase tracking-[0.4em] font-bold">
            JLR {userRole === UserRole.EXECUTIVE
              ? 'Performance Briefing'
              : userRole === UserRole.MANAGER
              ? 'Operational Status'
              : 'Engineering Workspace'}
          </span>
          <div className="h-px w-8 bg-white/10"></div>
          <span className="text-[10px] text-white/30 uppercase tracking-[0.2em]">
            {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })}
          </span>
        </div>
      </div>

      <div className="flex items-center space-x-3 bg-white/[0.02] border border-white/5 p-4 backdrop-blur-md">
        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
        <span className="text-[10px] text-white/60 uppercase tracking-widest">Live System Feed Active</span>
      </div>
    </div>
  );
};