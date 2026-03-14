"use client";
import React from 'react';
import { UserRole } from '../lib/types';
import { COLORS } from '../lib/constants';

interface RoleSelectorProps {
  selectedRole: string;
  onChange: (role: UserRole) => void;
  error?: string;
}

export default function RoleSelector({ selectedRole, onChange, error }: RoleSelectorProps) {
  const roles = [
    { value: UserRole.EXECUTIVE, label: 'Executive' },
    { value: UserRole.MANAGER, label: 'Manager' },
    { value: UserRole.ENGINEER, label: 'Engineer' }
  ];

  return (
    <div className="space-y-3">
      <label className="block text-[10px] uppercase tracking-[0.2em] text-white/50 mb-1">
        Account Role
      </label>
      <div className="grid grid-cols-3 gap-2">
        {roles.map((role) => (
          <button
            key={role.value}
            type="button"
            onClick={() => onChange(role.value as UserRole)}
            className={`
              py-2.5 px-2 text-[10px] uppercase tracking-widest transition-all duration-300 border
              ${selectedRole === role.value
                ? 'bg-[#c5a368] border-[#c5a368] text-black font-semibold'
                : 'bg-transparent border-white/10 text-white/60 hover:border-white/30 hover:text-white'
              }
            `}
          >
            {role.label}
          </button>
        ))}
      </div>
      {error && <p className="text-[10px] text-red-400 mt-1 uppercase tracking-wider">{error}</p>}
    </div>
  );
};
