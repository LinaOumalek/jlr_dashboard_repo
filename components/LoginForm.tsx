"use client";

import React, { useState } from 'react';
import { Eye, EyeOff, Lock, Mail, ChevronRight } from 'lucide-react';
import RoleSelector from './RoleSelector';
import { UserRole, LoginFormData, ValidationErrors } from '../lib/types';

interface LoginFormProps {
  onSuccess: (email: string, role: string) => void;
}

export default function LoginForm({ onSuccess }: LoginFormProps) {
  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: '',
    role: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = (): boolean => {
    const newErrors: ValidationErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Please enter a valid corporate email';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    }

    if (!formData.role) {
      newErrors.role = 'Please select your role';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      setIsSubmitting(true);
      // Simulate API call and allow mock authentication
      setTimeout(() => {
        setIsSubmitting(false);
        onSuccess(formData.email, formData.role);
      }, 1200);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <label className="block text-[10px] uppercase tracking-[0.25em] text-white/50 mb-1">Corporate Email</label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-white/20">
            <Mail size={14} />
          </div>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className={`w-full bg-black/30 border px-11 py-4 text-sm text-white focus:outline-none transition-all duration-500 ${errors.email ? 'border-red-500/40 focus:border-red-500' : 'border-white/5 focus:border-[#c5a368]'}`}
            placeholder="name@jaguarlandrover.com"
          />
        </div>
        {errors.email && <p className="text-[10px] text-red-400 mt-1 uppercase tracking-widest">{errors.email}</p>}
      </div>

      <div className="space-y-2">
        <label className="block text-[10px] uppercase tracking-[0.25em] text-white/50 mb-1">Password</label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-white/20">
            <Lock size={14} />
          </div>
          <input
            type={showPassword ? 'text' : 'password'}
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            className={`w-full bg-black/30 border px-11 py-4 text-sm text-white focus:outline-none transition-all duration-500 ${errors.password ? 'border-red-500/40 focus:border-red-500' : 'border-white/5 focus:border-[#c5a368]'}`}
            placeholder="••••••••"
          />
          <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 pr-4 flex items-center text-white/20 hover:text-white transition-colors">
            {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>
        </div>
        {errors.password && <p className="text-[10px] text-red-400 mt-1 uppercase tracking-widest">{errors.password}</p>}
      </div>

      <RoleSelector selectedRole={formData.role} onChange={(role) => setFormData({ ...formData, role })} error={errors.role} />

      <div className="pt-4 flex flex-col space-y-6">
        <button
          type="submit"
          disabled={isSubmitting}
          className="group relative w-full bg-[#c5a368] py-4 text-[10px] font-bold uppercase tracking-[0.4em] text-black overflow-hidden transition-all duration-700 hover:bg-[#d4b985] active:scale-[0.99] shadow-[0_15px_30px_-10px_rgba(197,163,104,0.4)]"
        >
          <span className={`flex items-center justify-center transition-opacity duration-300 ${isSubmitting ? 'opacity-0' : 'opacity-100'}`}>
            Sign In <ChevronRight className="ml-2 group-hover:translate-x-1.5 transition-transform duration-500" size={16} />
          </span>
          {isSubmitting && <div className="absolute inset-0 flex items-center justify-center"><div className="w-5 h-5 border-[1.5px] border-black/20 border-t-black rounded-full animate-spin"></div></div>}
        </button>
      </div>
    </form>
  );
};
