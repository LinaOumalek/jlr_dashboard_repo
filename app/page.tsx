"use client";

import { useState } from "react";
import LoginForm from "@/components/LoginForm";

import { EngineerDashboard } from "@/components/EngineerDashboard";
import { ManagerDashboard } from "@/components/ManagerDashboard";
import ExecutiveDashboard from "@/components/ExecutiveDashboard";

import { DashboardHeader } from "@/components/DashboardHeader";

import { PROJECTS } from "@/lib/data";
import { UserRole } from "@/lib/types";

export default function Home() {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);

  const handleLogin = (email: string, selectedRole: string) => {
    setUserEmail(email);
    setRole(selectedRole as UserRole);
  };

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
                Manage Vehicle Progress
              </p>
            </div>

            {/* Login Form */}
            <LoginForm onSuccess={handleLogin} />
          </div>
        </div>
      </div>
    );
  }
const handleLogout = () => {
  setUserEmail(null);
  setRole(null);
};

  // Engineer Dashboard
  if (role === UserRole.ENGINEER) {
    return <EngineerDashboard projects={PROJECTS} userEmail={userEmail} onLogout={handleLogout} />;
  }

  // Manager Dashboard
  if (role === UserRole.MANAGER) {
    return <ManagerDashboard projects={PROJECTS} userEmail={userEmail} onLogout={handleLogout} />;
  }

  // Executive Dashboard
  if (role === UserRole.EXECUTIVE) {
    return <ExecutiveDashboard userEmail={userEmail} onLogout={handleLogout} />;
  }

  return null;
}
