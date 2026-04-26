
import React, { useState } from 'react';
import { Eye, EyeOff, Lock, Mail, ChevronRight } from 'lucide-react';

interface LoginFormProps {
  onSuccess: (email: string, role: string, name: string, programmes: string[]) => void;
}

const LoginForm: React.FC<LoginFormProps> = ({ onSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Email and password are required');
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Login failed');
        setIsSubmitting(false);
        return;
      }

      onSuccess(data.email, data.role, data.name, data.programmes || []);
    } catch (err) {
      setError('Connection error — please try again');
      setIsSubmitting(false);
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
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-black/30 border border-white/5 focus:border-[#c5a368] px-11 py-4 text-sm text-white focus:outline-none transition-all duration-500"
            placeholder="name@jlr.com"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="block text-[10px] uppercase tracking-[0.25em] text-white/50 mb-1">Password</label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-white/20">
            <Lock size={14} />
          </div>
          <input
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-black/30 border border-white/5 focus:border-[#c5a368] px-11 py-4 text-sm text-white focus:outline-none transition-all duration-500"
            placeholder="••••••••"
          />
          <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 pr-4 flex items-center text-white/20 hover:text-white transition-colors">
            {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 p-3">
          <p className="text-[10px] text-red-400 uppercase tracking-widest">{error}</p>
        </div>
      )}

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

export default LoginForm;
