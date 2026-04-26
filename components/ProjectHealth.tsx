"use client";

import React, { useState, useMemo } from "react";
import { ProjectHealthData } from "../lib/types";
import { Search, ChevronRight, ChevronDown } from "lucide-react";

interface ProjectHealthProps {
  projects: ProjectHealthData[];
  onSelect: (project: ProjectHealthData) => void;
}

export const ProjectHealth: React.FC<ProjectHealthProps> = ({
  projects,
  onSelect,
}) => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "All" | "On Track" | "At Risk" | "Delayed"
  >("All");

  // ✅ Filtering logic
  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.id.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || p.projectStatus === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [projects, search, statusFilter]);

  return (
    <div className="bg-[#111214] border border-white/5 shadow-2xl overflow-hidden">

      {/* HEADER */}
      <div className="p-8 border-b border-white/5 flex flex-col lg:flex-row lg:items-center justify-between gap-6">

        {/* Title */}
        <div>
          <h2 className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#c5a368]">
            Programme Lifecycle Ledger
          </h2>
          <p className="text-[9px] text-white/20 uppercase tracking-widest mt-1">
            Executive View: Active Programmes
          </p>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-4 w-full max-w-2xl">

          {/* 🔍 Search */}
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20"
            />
            <input
              type="text"
              placeholder="Search programmes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#111214] border border-white/10 pl-12 pr-4 py-2.5 text-[11px] text-white placeholder:text-white/20 focus:outline-none focus:border-[#c5a368]/30"
            />
          </div>

          {/* 🎯 Status Dropdown */}
          <div className="relative group">
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as any)
              }
              className="appearance-none bg-[#111214] border border-white/10 px-6 py-2.5 text-[10px] uppercase tracking-widest text-white/80 hover:text-white hover:border-[#c5a368]/50 focus:outline-none focus:border-[#c5a368]/30 cursor-pointer transition-all pr-10 rounded-sm"
            >
              <option className="bg-[#111214] text-white/80" value="All">
                All Statuses
              </option>
              <option className="bg-[#111214] text-white/80" value="On Track">
                On Track
              </option>
              <option className="bg-[#111214] text-white/80" value="At Risk">
                At Risk
              </option>
              <option className="bg-[#111214] text-white/80" value="Delayed">
                Delayed
              </option>
            </select>

            <ChevronDown
              size={14}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none"
            />
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="overflow-x-auto">
        <table className="w-full text-left">

          <thead>
            <tr className="border-b border-white/5 bg-white/[0.01]">
              <th className="px-10 py-5 text-[9px] uppercase tracking-[0.2em] text-white/40 font-bold">
                Programme / Vehicle
              </th>
              <th className="px-10 py-5 text-[9px] uppercase tracking-[0.2em] text-white/40 font-bold">
                Platform
              </th>
              <th className="px-10 py-5 text-[9px] uppercase tracking-[0.2em] text-white/40 font-bold">
                Status
              </th>
              <th className="px-10 py-5 text-[9px] uppercase tracking-[0.2em] text-white/40 font-bold">
                Milestone
              </th>
              <th className="px-10 py-5"></th>
            </tr>
          </thead>

          <tbody className="divide-y divide-white/5">
            {filteredProjects.map((p) => (
              <tr
                key={p.id}
                onClick={() => onSelect(p)}
                className="group hover:bg-white/[0.02] transition-colors cursor-pointer"
              >
                <td className="px-10 py-6">
                  <div className="flex flex-col">
                    <span className="text-xs font-medium text-white group-hover:text-[#c5a368] transition-colors">
                      {p.name}
                    </span>
                    <span className="text-[9px] text-white/20 font-mono mt-1">
                      {p.id}
                    </span>
                  </div>
                </td>

                <td className="px-10 py-6">
                  <span className="text-[10px] text-white/50 uppercase tracking-widest">
                    {p.platform}
                  </span>
                </td>

                <td className="px-10 py-6">
                  <div className="flex items-center space-x-3">
                    <div
                      className={`w-2 h-2 rounded-full ${p.projectStatus === "On Track"
                          ? "bg-green-500"
                          : p.projectStatus === "At Risk"
                            ? "bg-amber-500"
                            : "bg-red-500"
                        }`}
                    />
                    <span className="text-[10px] text-white/60 uppercase tracking-widest font-bold">
                      {p.projectStatus}
                    </span>
                  </div>
                </td>

                <td className="px-10 py-6">
                  <span className="text-[10px] text-white/40 font-mono">
                    {p.milestoneDate}
                  </span>
                </td>

                <td className="px-10 py-6 text-right">
                  <ChevronRight
                    size={16}
                    className="text-white/10 group-hover:text-[#c5a368] transition-all transform group-hover:translate-x-1"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Empty State */}
        {filteredProjects.length === 0 && (
          <div className="p-20 text-center">
            <p className="text-[10px] uppercase tracking-[0.3em] text-white/20">
              No matching programmes found
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
