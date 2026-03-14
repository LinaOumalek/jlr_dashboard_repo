"use client";

import { useState } from "react";
import { DashboardHeader } from "./DashboardHeader";
import { CustomerGoals } from "./CustomerGoals";
import { ProjectHealth } from "./ProjectHealth";
import { ProjectModal } from "./ProjectModal";
import { PROJECTS } from "../lib/data";
import { WaitingListData } from "../lib/types";
import { DynamicShowcase } from "./DynamicShowcase";
import { UserRole } from "../lib/types";
import { WelcomeIntro } from './WelcomeIntro';

const WAITING_LIST_DATA: WaitingListData = {
    year: 2026,
    totalTarget: 50000,
    regions: [
        { region: "North America", total: 12000, data: [1000, 1200, 1100, 1300, 1250, 1200, 1000, 1100, 1050, 1150, 1200, 1300] },
        { region: "Europe", total: 15000, data: [1200, 1300, 1250, 1350, 1400, 1450, 1300, 1250, 1300, 1350, 1400, 1500] },
        { region: "Asia", total: 18000, data: [1500, 1600, 1550, 1650, 1700, 1750, 1600, 1550, 1600, 1650, 1700, 1800] },
    ],
    weeklyStats: [
        { week: 12, customers: 2450, totalWaitingList: 4500 },
        { week: 11, customers: 2200, totalWaitingList: 4200 },
    ],
};

interface ExecutiveDashboardProps {
    userEmail: string;
    onLogout: () => void;
}

export default function ExecutiveDashboard({ userEmail, onLogout }: ExecutiveDashboardProps) {
  const [selectedProject, setSelectedProject] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-[#0a0b0d] text-white relative overflow-hidden">
      <DashboardHeader
        userEmail={userEmail}
        onLogout={onLogout}
        role={UserRole.EXECUTIVE}
      />

      <main className="pt-32 px-6 max-w-7xl mx-auto space-y-20">
        <WelcomeIntro userEmail={userEmail} userRole={UserRole.EXECUTIVE} />

        {/* Customer Goals */}
        <CustomerGoals data={WAITING_LIST_DATA} />

        {/* Project Health */}
        <ProjectHealth
          projects={PROJECTS}
          onSelect={(project) => setSelectedProject(project.id)}
        />

        {selectedProject && (
          <ProjectModal
            project={PROJECTS.find((p) => p.id === selectedProject) || null}
            onClose={() => setSelectedProject(null)}
          />
        )}
      </main>
    </div>
  );
}