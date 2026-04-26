
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import LoginForm from './LoginForm';
import { DashboardHeader } from './DashboardHeader';
import { ProjectHealth } from './ProjectHealth';
import { CustomerGoals } from './CustomerGoals';
import { ProjectModal } from './ProjectModal';
import { ManagerDashboard } from './ManagerDashboard';
import { EngineerDashboard } from './EngineerDashboard';
import { BACKGROUND_IMAGE } from '@/lib/constants';
import { UserRole, ProjectHealthData } from '@/lib/types';

import { DynamicShowcase } from './DynamicShowcase';

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [userEmail, setUserEmail] = useState('');
  const [selectedProject, setSelectedProject] = useState<ProjectHealthData | null>(null);
  const [projects, setProjects] = useState<ProjectHealthData[]>([]);

  const handleLoginSuccess = (email: string, role: UserRole) => {
    setUserEmail(email);
    setUserRole(role);
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserRole(null);
    setUserEmail('');
    setSelectedProject(null);
  };

  // Fetch projects from Next.js API
  useEffect(() => {
    if (isLoggedIn) {
      fetch('/api/projects')
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data)) {
            setProjects(data);
          } else {
            console.error('API returned non-array:', data);
          }
        })
        .catch((err) => console.error('Failed to fetch projects:', err));
    }
  }, [isLoggedIn]);

  // Render Login View if not authenticated
  if (!isLoggedIn) {
    return (
      <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-[#050505]">
        {/* Background Elements */}
        <div className="absolute inset-0 z-0">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-[#c5a368]/5 via-transparent to-transparent opacity-30"></div>
          <div className="absolute bottom-0 right-0 w-[50%] h-[50%] bg-[#c5a368]/10 blur-[150px] rounded-full opacity-20"></div>
        </div>

        <div className="relative z-10 w-full h-screen flex flex-col md:flex-row">
          {/* Left Side: Hero Section with Half Car */}
          <div className="relative flex-1 flex flex-col justify-center px-12 md:px-24 overflow-hidden">
            <motion.div
              initial={{ opacity: 0, x: -100 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              className="relative z-20"
            >
              <p className="text-[#c5a368] text-[10px] tracking-[0.8em] uppercase font-bold mb-4">
                Meet the New Reality
              </p>
              <h1 className="text-7xl md:text-9xl font-black text-white tracking-tighter leading-none uppercase">
                Modern <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-white/20">Luxury</span>
              </h1>
              <div className="mt-8 flex items-center space-x-6">
                <div className="h-px w-24 bg-[#c5a368]"></div>
                <p className="text-white/40 text-xs tracking-[0.3em] uppercase">Jaguar Land Rover</p>
              </div>
            </motion.div>

            {/* The "Holographic Skeleton" Car Side Profile */}
            <motion.div
              initial={{ x: -100, opacity: 0 }}
              animate={{ x: 0, opacity: 0.6 }}
              transition={{ duration: 2.5, ease: "easeOut" }}
              className="absolute left-0 top-1/2 -translate-y-1/2 w-[150%] h-[80%] pointer-events-none z-10"
            >
              <div className="relative w-full h-full">
                {/* Technical Wireframe Effect */}
                <img
                  src="https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&q=80&w=2000"
                  alt="Technical Car Blueprint"
                  className="w-full h-full object-contain object-left mix-blend-screen filter invert brightness-125 contrast-150 grayscale opacity-40"
                  referrerPolicy="no-referrer"
                />
                {/* Secondary "Glow" Layer */}
                <img
                  src="https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&q=80&w=2000"
                  alt="Technical Car Blueprint Glow"
                  className="absolute inset-0 w-full h-full object-contain object-left mix-blend-screen filter invert brightness-200 blur-[2px] opacity-20"
                  referrerPolicy="no-referrer"
                />

                {/* Scanning Line Animation */}
                <motion.div
                  animate={{
                    top: ["20%", "80%", "20%"],
                    opacity: [0, 0.5, 0]
                  }}
                  transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                  className="absolute left-0 right-0 h-[2px] bg-gradient-to-r from-[#c5a368] to-transparent z-20"
                />
              </div>

              {/* Fade masks */}
              <div className="absolute inset-0 bg-gradient-to-r from-[#050505] via-transparent to-transparent w-1/2"></div>
              <div className="absolute inset-0 bg-gradient-to-b from-[#050505] via-transparent to-[#050505]"></div>
            </motion.div>
          </div>

          {/* Right Side: Login Form */}
          <div className="w-full md:w-[450px] h-full bg-black/40 backdrop-blur-3xl border-l border-white/5 flex flex-col justify-center px-8 md:px-16 relative z-30">
            <div className="mb-12">
              <div className="flex items-center space-x-4 mb-2">
                <div className="h-px w-8 bg-[#c5a368]"></div>
                <span className="text-[9px] tracking-[0.5em] text-[#c5a368] font-bold uppercase">
                  Secure Access
                </span>
              </div>
              <h2 className="text-3xl font-light text-white tracking-tight">
                Programme <br />
                <span className="font-medium">Management</span>
              </h2>
            </div>

            <div className="relative">
              <div className="absolute -inset-[1px] bg-gradient-to-b from-white/10 to-transparent blur-[1px] opacity-30"></div>
              <div className="relative bg-white/[0.02] p-8 border border-white/10 shadow-2xl">
                <LoginForm onSuccess={(email, role) => handleLoginSuccess(email, role as UserRole)} />
              </div>
            </div>

            <div className="mt-12">
              <p className="text-[8px] text-white/20 tracking-[0.4em] uppercase leading-relaxed">
                Internal Use Only • JLR Global Systems <br />
                © 2026 Jaguar Land Rover Limited
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Common Dashboard Layout for both Executive and Manager
  return (
    <div className="min-h-screen bg-[#0a0b0d] text-white selection:bg-[#c5a368] selection:text-black overflow-x-hidden">
      <DynamicShowcase />

      <div className="relative z-10">
        <DashboardHeader
          userEmail={userEmail}
          onLogout={handleLogout}
          role={userRole || UserRole.EXECUTIVE}
        />

        <main className="pt-32 pb-24 px-6 md:px-12 md:pr-64 max-w-[1600px] mx-auto space-y-20">
          {/* Welcome Intro */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-white/5 pb-12">
            <div className="space-y-4">
              <h2 className="text-5xl font-extralight tracking-tight text-white/95 leading-tight">
                Welcome back, {userEmail.split('@')[0]}
              </h2>
              <div className="flex items-center space-x-4">
                <span className="text-[10px] text-[#c5a368] uppercase tracking-[0.4em] font-bold">
                  JLR {userRole === UserRole.EXECUTIVE ? 'Performance Briefing' : userRole === UserRole.MANAGER ? 'Operational Status' : 'Engineering Workspace'}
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

          {userRole === UserRole.EXECUTIVE ? (
            <>
              <section id="customer-goals">
                <CustomerGoals />
              </section>
              <section id="project-health" className="space-y-8">
                <div className="flex items-center space-x-4">
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent to-white/10"></div>
                  <div className="h-2 w-2 bg-[#c5a368] rotate-45"></div>
                  <div className="h-px flex-1 bg-gradient-to-l from-transparent to-white/10"></div>
                </div>
                <ProjectHealth projects={projects} onSelect={setSelectedProject} />
              </section>
              <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
            </>
          ) : userRole === UserRole.MANAGER ? (
            <ManagerDashboard projects={projects} userEmail={userEmail} onLogout={handleLogout} />
          ) : userRole === UserRole.ENGINEER ? (
            <EngineerDashboard projects={projects} userEmail={userEmail} onLogout={handleLogout} />
          ) : (
            <div className="py-32 text-center space-y-6">
              <h2 className="text-2xl font-light tracking-widest uppercase">System Maintenance</h2>
              <p className="text-white/40 text-sm">Dashboard for {userRole} is currently being optimized.</p>
              <button onClick={handleLogout} className="text-[#c5a368] uppercase text-xs tracking-widest border-b border-[#c5a368]/20 pb-1">Return to Login</button>
            </div>
          )}
        </main>

        {/* Floating Actions/Status */}
        <div className="fixed bottom-8 left-8 z-[60] flex flex-col space-y-4">
          <button className="bg-[#c5a368] text-black px-6 py-3 text-[10px] font-bold uppercase tracking-[0.3em] shadow-[0_20px_40px_-10px_rgba(197,163,104,0.5)] hover:scale-105 active:scale-95 transition-all">
            {userRole === UserRole.EXECUTIVE ? 'Export Global Summary' : userRole === UserRole.MANAGER ? 'Generate Technical Report' : 'Sync Task Progress'}
          </button>
        </div>
      </div>
    </div>
  );
};


export default App;
