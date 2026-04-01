import React from 'react';
import { 
  LayoutGrid, 
  BarChart3, 
  History as HistoryIcon, 
  Settings as SettingsIcon, 
  Rocket, 
  HelpCircle, 
  FileText,
  LogOut,
  User as UserIcon,
  ShieldCheck
} from 'lucide-react';
import { toast } from 'sonner';
import { User } from '../types';

interface SidebarProps {
  activePage: string;
  setActivePage: (page: string) => void;
  user: User;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activePage, setActivePage, user, onLogout }) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
    { id: 'analysis', label: 'Analysis', icon: BarChart3 },
    { id: 'history', label: 'History', icon: HistoryIcon },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ];

  const adminItems = [
    { id: 'admin', label: 'Admin Console', icon: ShieldCheck },
  ];

  return (
    <nav className="h-screen w-64 fixed left-0 top-0 border-r border-outline-variant/15 bg-background flex flex-col justify-between py-6 px-4 z-50">
      <div className="space-y-8">
        <div className="px-2">
          <span className="text-xl font-bold tracking-tighter text-primary font-headline">PhishGuard AI</span>
          <p className="font-headline text-[10px] uppercase tracking-[0.2em] text-slate-500 mt-1">Threat Detection Engine</p>
        </div>
        
        <div className="space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActivePage(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-300 group ${
                activePage === item.id 
                  ? 'text-primary bg-primary/10 border-r-2 border-primary font-bold' 
                  : 'text-slate-400 hover:text-slate-100 hover:bg-surface-highest/60 hover:backdrop-blur-md'
              }`}
            >
              <item.icon className={`w-5 h-5 ${activePage === item.id ? 'fill-primary/20' : ''}`} />
              <span className="font-headline text-sm tracking-wide">{item.label}</span>
            </button>
          ))}

          {user.role === 'ADMIN' && (
            <div className="pt-4 mt-4 border-t border-outline-variant/10">
              <p className="px-3 text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-2">Privileged Access</p>
              {adminItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActivePage(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-300 group ${
                    activePage === item.id 
                      ? 'text-secondary bg-secondary/10 border-r-2 border-secondary font-bold' 
                      : 'text-slate-400 hover:text-slate-100 hover:bg-surface-highest/60 hover:backdrop-blur-md'
                  }`}
                >
                  <item.icon className={`w-5 h-5 ${activePage === item.id ? 'fill-secondary/20' : ''}`} />
                  <span className="font-headline text-sm tracking-wide">{item.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <div className="pt-4 border-t border-outline-variant/15 space-y-1">
          <button 
            onClick={() => setActivePage('support')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${activePage === 'support' ? 'text-primary bg-primary/10' : 'text-slate-400 hover:text-slate-100'}`}
          >
            <HelpCircle className="w-4 h-4" />
            <span className="font-headline text-xs uppercase tracking-widest">Support</span>
          </button>
          <button 
            onClick={() => setActivePage('documentation')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${activePage === 'documentation' ? 'text-primary bg-primary/10' : 'text-slate-400 hover:text-slate-100'}`}
          >
            <FileText className="w-4 h-4" />
            <span className="font-headline text-xs uppercase tracking-widest">Documentation</span>
          </button>
        </div>

        <div className="pt-4 border-t border-outline-variant/15">
          <div className="flex items-center gap-3 px-3 py-3 mb-2">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center border ${user.role === 'ADMIN' ? 'bg-secondary/10 border-secondary/30 text-secondary' : 'bg-primary/10 border-primary/30 text-primary'}`}>
              {user.role === 'ADMIN' ? <ShieldCheck className="w-5 h-5" /> : <UserIcon className="w-5 h-5" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-white truncate">{user.name}</p>
              <p className="text-[10px] text-slate-500 font-mono uppercase tracking-tighter truncate">{user.role}</p>
            </div>
          </div>
          <button 
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-400 hover:text-error hover:bg-error/10 transition-all duration-300 group"
          >
            <LogOut className="w-4 h-4 group-hover:rotate-12 transition-transform" />
            <span className="font-headline text-xs uppercase tracking-widest">Terminate Session</span>
          </button>
        </div>
      </div>
    </nav>
  );
};
