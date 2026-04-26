"use client";
import { useState, useEffect } from "react";
import LoginForm from "@/components/LoginForm";
import { DashboardHeader } from "@/components/DashboardHeader";
import { WelcomeIntro } from "@/components/WelcomeIntro";
import { EngineerDashboard } from "@/components/EngineerDashboard";
import { ManagerDashboard } from "@/components/ManagerDashboard";
import ExecutiveDashboard from "@/components/ExecutiveDashboard";
import AdminPanel from "@/components/AdminPanel";
import { UserRole, ProjectHealthData } from "@/lib/types";

export default function Home() {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>('');
  const [role, setRole] = useState<UserRole | null>(null);
  const [allowedProgrammes, setAllowedProgrammes] = useState<string[]>([]);
  const [projects, setProjects] = useState<ProjectHealthData[]>([]);
  const [ready, setReady] = useState(false);

  // Restore session on mount
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem('jlr-session');
      if (saved) {
        const session = JSON.parse(saved);
        setUserEmail(session.email);
        setUserName(session.name);
        setRole(session.role as UserRole);
        setAllowedProgrammes(session.programmes || []);
      }
    } catch {}
    setReady(true);
  }, []);

  const handleLogin = (email: string, userRole: string, name: string, programmes: string[]) => {
    setUserEmail(email);
    setUserName(name);
    setRole(userRole as UserRole);
    setAllowedProgrammes(programmes);
    sessionStorage.setItem('jlr-session', JSON.stringify({ email, name, role: userRole, programmes }));
  };

  const handleLogout = () => {
    setUserEmail(null);
    setUserName('');
    setRole(null);
    setAllowedProgrammes([]);
    setProjects([]);
    sessionStorage.removeItem('jlr-session');
  };

  // Fetch projects from API when logged in
  useEffect(() => {
    if (userEmail && role) {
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
  }, [userEmail, role]);

  // Filter projects for managers based on their programme assignments
  const filteredProjects = role === UserRole.MANAGER && allowedProgrammes.length > 0
    ? projects.filter(p => allowedProgrammes.includes(p.id))
    : projects;

  // Wait for session restore before rendering
  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a0b0d]">
        <div className="text-[10px] uppercase tracking-widest text-white/30 animate-pulse">Loading...</div>
      </div>
    );
  }

  // Login page
  if (!userEmail || !role) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a0b0d] px-6">
        <div className="w-full max-w-md">
          {/* Login Card */}
          <div className="bg-[#111214] border border-white/5 p-10 shadow-[0_30px_80px_rgba(0,0,0,0.6)]">
            {/* Title */}
            <div className="mb-8 text-center">
              <h1 className="text-white text-lg tracking-[0.35em] uppercase font-light">
                Programme Dashboard
              </h1>
              <p className="text-white/40 text-xs mt-3 tracking-[0.2em] uppercase">
                Secure Corporate Access
              </p>
            </div>
            {/* Login Form */}
            <LoginForm onSuccess={handleLogin} />
          </div>
        </div>
      </div>
    );
  }

  // Engineer Dashboard
  if (role === UserRole.ENGINEER) {
    return (
      <div className="min-h-screen bg-[#0a0b0d] pt-24">
        <DashboardHeader userEmail={userEmail} onLogout={handleLogout} role={UserRole.ENGINEER} projects={filteredProjects} />
        <div className="px-6 md:px-12 max-w-[1600px] mx-auto space-y-12 pb-20">
          <EngineerDashboard projects={filteredProjects} userEmail={userEmail} userName={userName} />
        </div>
      </div>
    );
  }

  // Manager Dashboard — only sees their assigned programmes
  if (role === UserRole.MANAGER) {
    return (
      <div className="min-h-screen bg-[#0a0b0d] pt-24">
        <DashboardHeader userEmail={userEmail} onLogout={handleLogout} role={UserRole.MANAGER} projects={filteredProjects} />
        <div className="px-6 md:px-12 max-w-[1600px] mx-auto space-y-12 pb-20">
          <ManagerDashboard projects={filteredProjects} userEmail={userEmail} />
        </div>
      </div>
    );
  }

  // Admin Panel
  if (role === UserRole.ADMIN) {
    return <AdminPanel userEmail={userEmail} onLogout={handleLogout} />;
  }

  // Executive Dashboard — sees everything
  if (role === UserRole.EXECUTIVE) {
    return <ExecutiveDashboard userEmail={userEmail} onLogout={handleLogout} />;
  }

  return null;
}
