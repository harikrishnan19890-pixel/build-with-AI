import React, { useState } from 'react';
import { Shield, Lock, Mail, ArrowRight, Loader2, User as UserIcon, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { User, AuthResponse } from '../types';

interface LoginPageProps {
  onLogin: (auth: AuthResponse) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [role, setRole] = useState<'USER' | 'ADMIN'>('USER');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast.error('Please fill in all fields');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Login failed');
      }

      const data: AuthResponse = await response.json();
      onLogin(data);
      toast.success(`Welcome back, ${data.user.name}`);
    } catch (error: any) {
      toast.error(error.message || 'Authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#030712] relative overflow-hidden font-sans">
      {/* Background Effects */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary/10 blur-[120px] rounded-full"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full opacity-[0.03] pointer-events-none">
          <div className="w-full h-full" style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
        </div>
      </div>

      <div className="w-full max-w-md p-8 relative z-10">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 mb-6 group transition-all hover:scale-110 duration-500">
            <Shield className="w-8 h-8 text-primary group-hover:rotate-12 transition-transform" />
          </div>
          <h1 className="text-3xl font-headline font-black text-white tracking-tight mb-2">PHISHGUARD <span className="text-primary">AI</span></h1>
          <p className="text-slate-400 text-sm uppercase tracking-[0.2em] font-mono">Neural Threat Intelligence</p>
        </div>

        <div className="glass-card p-8 rounded-2xl border border-outline-variant/15 bg-surface-container-low/30 backdrop-blur-xl shadow-2xl">
          <div className="flex p-1 bg-surface-container-lowest rounded-xl mb-8 border border-outline-variant/10">
            <button
              onClick={() => setRole('USER')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-bold transition-all ${
                role === 'USER' ? 'bg-primary text-on-primary shadow-lg' : 'text-slate-400 hover:text-white'
              }`}
            >
              <UserIcon className="w-4 h-4" />
              USER ACCESS
            </button>
            <button
              onClick={() => setRole('ADMIN')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-bold transition-all ${
                role === 'ADMIN' ? 'bg-secondary text-on-secondary shadow-lg' : 'text-slate-400 hover:text-white'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              ADMIN PORTAL
            </button>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-mono text-slate-400 uppercase tracking-widest ml-1">Identity Identifier</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-slate-500 group-focus-within:text-primary transition-colors" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-12 pr-4 py-4 bg-surface-container-lowest border border-outline-variant/10 rounded-xl text-white placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-primary/50 focus:border-primary/50 transition-all font-sans"
                  placeholder="name@organization.com"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center ml-1">
                <label className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">Neural Keyphrase</label>
                <button type="button" className="text-[10px] font-mono text-primary hover:underline uppercase tracking-widest">Reset Key</button>
              </div>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-slate-500 group-focus-within:text-primary transition-colors" />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-12 pr-4 py-4 bg-surface-container-lowest border border-outline-variant/10 rounded-xl text-white placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-primary/50 focus:border-primary/50 transition-all font-sans"
                  placeholder="••••••••••••"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className={`w-full flex items-center justify-center gap-3 py-4 rounded-xl font-bold text-sm tracking-widest uppercase transition-all duration-300 ${
                role === 'ADMIN' 
                  ? 'bg-secondary text-on-secondary hover:bg-secondary/90 shadow-[0_0_20px_rgba(242,125,38,0.2)]' 
                  : 'bg-primary text-on-primary hover:bg-primary/90 shadow-[0_0_20px_rgba(0,255,0,0.2)]'
              } disabled:opacity-50 disabled:cursor-not-allowed group`}
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  Establish Connection
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 pt-8 border-t border-outline-variant/10 text-center">
            <p className="text-slate-500 text-xs font-mono uppercase tracking-widest">
              Secure Auth Node: <span className="text-slate-300">PHISH-GW-04</span>
            </p>
          </div>
        </div>

        <div className="mt-8 text-center">
          <p className="text-slate-500 text-[10px] font-mono uppercase tracking-[0.3em]">
            Authorized Personnel Only • Neural Encryption Active
          </p>
        </div>
      </div>
    </div>
  );
};
