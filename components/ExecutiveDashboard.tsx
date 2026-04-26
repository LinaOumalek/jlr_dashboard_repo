"use client";

import { useState, useEffect } from "react";
import { DashboardHeader } from "./DashboardHeader";
import { CustomerGoals } from "./CustomerGoals";
import { ProjectHealth } from "./ProjectHealth";
import { ProjectModal } from "./ProjectModal";
import { UserRole, ProjectHealthData } from "@/lib/types";
import { WelcomeIntro } from './WelcomeIntro';

// Charts
import { WeeklyPerformanceChart } from './WeeklyPerformanceChart';
import { ExecutiveBuildPhaseChart } from './ExecutiveBuildPhaseChart';
import { ExecutiveForecastChart } from './ExecutiveForecastChart';

interface ExecutiveDashboardProps {
  userEmail: string;
  onLogout: () => void;
}

export default function ExecutiveDashboard({ userEmail, onLogout }: ExecutiveDashboardProps) {

  const [selectedProject, setSelectedProject] = useState<string | null>(null);

  const [projects, setProjects] = useState<ProjectHealthData[]>([]);
  const uniqueProjects = Array.from(
    new Map(projects.map(p => [p.id, p])).values()
  );

  useEffect(() => {
    fetch("/api/projects")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setProjects(data);
        } else {
          console.error("API returned non-array:", data);
        }
      })
      .catch((err) => console.error("API error:", err));
  }, []);

  return (
    <div className="min-h-screen bg-[#0a0b0d] text-white relative">

      <DashboardHeader
        userEmail={userEmail}
        onLogout={onLogout}
        role={UserRole.EXECUTIVE}
        projects={uniqueProjects}
      />

      <main className="pt-32 px-6 max-w-7xl mx-auto space-y-20 pb-20">

        <WelcomeIntro userEmail={userEmail} userRole={UserRole.EXECUTIVE} />

        <WeeklyPerformanceChart />
        <ExecutiveForecastChart />
        <ExecutiveBuildPhaseChart />

        <CustomerGoals />

        <ProjectHealth
          projects={uniqueProjects}
          onSelect={(project) => setSelectedProject(project.id)}
        />
      </main>

      {selectedProject && (
        <ProjectModal
          project={projects.find((p) => p.id === selectedProject) || null}
          onClose={() => setSelectedProject(null)}
        />
      )}
    </div>
  );
}
