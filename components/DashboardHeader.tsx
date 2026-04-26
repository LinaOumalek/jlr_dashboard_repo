
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { JLRLogo } from '../lib/constants';
import { LogOut, Bell, AlertTriangle, TrendingDown, ShieldAlert, X } from 'lucide-react';
import { UserRole, ProjectHealthData } from '../lib/types';

interface DashboardHeaderProps {
  userEmail: string;
  onLogout: () => void;
  role: UserRole;
  projects?: ProjectHealthData[];
}

interface Notification {
  id: string;
  type: 'critical' | 'warning' | 'info';
  title: string;
  message: string;
  programme: string;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({ userEmail, onLogout, role, projects = [] }) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Generate notifications from project data
  const notifications = useMemo<Notification[]>(() => {
    if (!projects.length) return [];

    const notifs: Notification[] = [];

    for (const project of projects) {
      // Programme status alerts
      if (project.projectStatus === 'Delayed') {
        notifs.push({
          id: `delayed-${project.id}`,
          type: 'critical',
          title: 'Programme Delayed',
          message: `${project.id} is behind schedule. Milestone: ${project.milestoneDate}`,
          programme: project.id,
        });
      } else if (project.projectStatus === 'At Risk') {
        notifs.push({
          id: `atrisk-${project.id}`,
          type: 'warning',
          title: 'Programme At Risk',
          message: `${project.id} requires attention. PM: ${project.pmOwner}`,
          programme: project.id,
        });
      }

      // Supplier risk alerts
      if (project.supplierRisk === 'At Risk') {
        const atRiskCount = project.supplierDetails?.filter(s => s.pswStatus === 'At Risk').length || 0;
        if (atRiskCount > 0) {
          notifs.push({
            id: `supplier-${project.id}`,
            type: 'critical',
            title: 'Supplier Risk',
            message: `${atRiskCount} supplier(s) at risk in ${project.id}`,
            programme: project.id,
          });
        }
      }

      // Feature readiness alerts
      if (project.readiness === 'Not Ready') {
        notifs.push({
          id: `feature-${project.id}`,
          type: 'warning',
          title: 'Features Not Ready',
          message: `${project.id} has unresolved feature readiness gaps`,
          programme: project.id,
        });
      }
    }

    return notifs;
  }, [projects]);

  const activeNotifications = notifications.filter(n => !dismissed.has(n.id));
  const criticalCount = activeNotifications.filter(n => n.type === 'critical').length;
  const totalCount = activeNotifications.length;

  const dismissNotification = (id: string) => {
    setDismissed(prev => new Set([...prev, id]));
  };

  const iconForType = (type: string) => {
    if (type === 'critical') return <AlertTriangle size={14} className="text-red-400" />;
    if (type === 'warning') return <ShieldAlert size={14} className="text-amber-400" />;
    return <TrendingDown size={14} className="text-blue-400" />;
  };

  const borderForType = (type: string) => {
    if (type === 'critical') return 'border-l-red-500 bg-red-500/5';
    if (type === 'warning') return 'border-l-amber-500 bg-amber-500/5';
    return 'border-l-blue-500 bg-blue-500/5';
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-[9999] bg-[#0a0a0a] backdrop-blur-xl border-b border-white/5 h-20 px-6 md:px-12 flex items-center justify-between">
      <div className="flex items-center space-x-8">
        <JLRLogo className="h-6 text-white" />
        <div className="h-6 w-[1px] bg-white/10 hidden md:block"></div>
        <h1 className="text-xs font-light tracking-[0.3em] uppercase text-white hidden md:block">
          {role === UserRole.EXECUTIVE ? 'Executive Briefing Console' : role === UserRole.MANAGER ? 'Programme Management Dashboard' : 'Engineering Workspace'}
        </h1>
      </div>

      <div className="flex items-center space-x-6">
        {/* Notification Bell */}
        <div className="relative" ref={dropdownRef}>
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="text-white/40 hover:text-white transition-colors relative p-1"
          >
            <Bell size={18} />
            {totalCount > 0 && (
              <span className={`absolute -top-1 -right-1 min-w-[18px] h-[18px] flex items-center justify-center text-[8px] font-bold rounded-full ${
                criticalCount > 0 ? 'bg-red-500 text-white' : 'bg-amber-500 text-black'
              }`}>
                {totalCount}
              </span>
            )}
          </button>

          {/* Notification Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 top-12 w-[380px] bg-[#111214] border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.8)] z-[10000]">
              {/* Header */}
              <div className="p-4 border-b border-white/5 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Bell size={14} className="text-[#c5a368]" />
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#c5a368]">Notifications</span>
                </div>
                <span className="text-[9px] text-white/30">{totalCount} active</span>
              </div>

              {/* Notification List */}
              <div className="max-h-[400px] overflow-y-auto">
                {activeNotifications.length === 0 ? (
                  <div className="p-8 text-center">
                    <Bell size={24} className="mx-auto text-white/10 mb-3" />
                    <p className="text-[10px] text-white/20 uppercase tracking-widest">No active alerts</p>
                  </div>
                ) : (
                  activeNotifications.map(notif => (
                    <div key={notif.id} className={`p-4 border-l-2 border-b border-b-white/5 ${borderForType(notif.type)} flex items-start space-x-3 group`}>
                      <div className="mt-0.5 flex-shrink-0">
                        {iconForType(notif.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-white">{notif.title}</span>
                          <button 
                            onClick={(e) => { e.stopPropagation(); dismissNotification(notif.id); }}
                            className="opacity-0 group-hover:opacity-100 text-white/20 hover:text-white/60 transition-all p-0.5"
                          >
                            <X size={12} />
                          </button>
                        </div>
                        <p className="text-[9px] text-white/40 mt-1">{notif.message}</p>
                        <span className="text-[8px] text-white/20 font-mono mt-1 block">{notif.programme}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Footer */}
              {activeNotifications.length > 0 && (
                <div className="p-3 border-t border-white/5">
                  <button 
                    onClick={() => { setDismissed(new Set(notifications.map(n => n.id))); }}
                    className="w-full text-center text-[9px] text-white/30 uppercase tracking-widest hover:text-white/60 transition-colors py-1"
                  >
                    Dismiss All
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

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
          className="p-2 text-white/40 hover:text-[#ef4444] transition-colors relative z-[99999]"
          title="Logout"
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
};
