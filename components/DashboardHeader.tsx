
import React from 'react';
import { JLRLogo } from '../lib/constants';
import { LogOut, Bell } from 'lucide-react';
import { UserRole } from '../lib/types';

interface DashboardHeaderProps {
  userEmail: string;
  onLogout: () => void;
  role: UserRole;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({ userEmail, onLogout, role }) => {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#0a0a0a]/80 backdrop-blur-xl border-b border-white/5 h-20 px-6 md:px-12 flex items-center justify-between">
      <div className="flex items-center space-x-8">
        <JLRLogo className="h-6 text-white" />
        <div className="h-6 w-[1px] bg-white/10 hidden md:block"></div>
        <h1 className="text-xs font-light tracking-[0.3em] uppercase text-white hidden md:block">
          {role === UserRole.EXECUTIVE ? 'Executive Briefing Console' : 'Programme Management Dashboard'}
        </h1>
      </div>

      <div className="flex items-center space-x-6">
        <button className="text-white/40 hover:text-white transition-colors relative">
          <Bell size={18} />
          <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>
        <div className="flex items-center space-x-4 bg-white/5 px-4 py-2 border border-white/10">
          <div className="flex flex-col items-end">
            <span className="text-[9px] text-[#c5a368] uppercase tracking-[0.2em] font-bold">{role}</span>
            <span className="text-[11px] text-white/80">{userEmail}</span>
          </div>
          <div className="w-8 h-8 bg-[#c5a368] flex items-center justify-center text-black font-bold text-xs rounded-sm">
            {userEmail.charAt(0).toUpperCase()}
          </div>
        </div>
        <button
          onClick={onLogout}
          className="p-2 text-white/40 hover:text-[#ef4444] transition-colors"
          title="Logout"
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
};
