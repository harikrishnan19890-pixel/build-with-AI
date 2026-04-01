import React from 'react';
import { Search, Bell, ShieldCheck, LayoutGrid, User as UserIcon } from 'lucide-react';
import { toast } from 'sonner';
import { User } from '../types';

interface TopBarProps {
  user: User;
}

export const TopBar: React.FC<TopBarProps> = ({ user }) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-outline-variant/15 bg-background/60 backdrop-blur-xl flex justify-between items-center h-16 px-8">
      <div className="flex items-center flex-1 max-w-xl">
        <div className="w-full relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-primary transition-colors" />
          <input 
            type="text" 
            placeholder="Search global threat database..."
            onKeyDown={(e) => e.key === 'Enter' && toast.info('Searching global threat database...')}
            className="w-full bg-surface-container-lowest border border-outline-variant/20 rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50 font-sans"
          />
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => toast.info('No new notifications')}
            className="p-2 text-slate-400 hover:bg-surface-bright rounded-md transition-colors relative"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-error rounded-full border-2 border-background"></span>
          </button>
          <button 
            onClick={() => toast.success('System security status: OPTIMAL')}
            className="p-2 text-slate-400 hover:bg-surface-bright rounded-md transition-colors"
          >
            <ShieldCheck className="w-5 h-5" />
          </button>
          <button 
            onClick={() => toast.info('Grid layout synchronized')}
            className="p-2 text-slate-400 hover:bg-surface-bright rounded-md transition-colors"
          >
            <LayoutGrid className="w-5 h-5" />
          </button>
        </div>

        <div className="h-8 w-[1px] bg-outline-variant/20"></div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-xs font-bold text-white leading-none uppercase">{user.name}</p>
            <p className={`text-[10px] font-mono mt-1 ${user.role === 'ADMIN' ? 'text-secondary' : 'text-primary'}`}>
              {user.role === 'ADMIN' ? 'LVL_04_AUTH' : 'LVL_01_AUTH'}
            </p>
          </div>
          <div className={`h-10 w-10 rounded-full border-2 flex items-center justify-center overflow-hidden ${user.role === 'ADMIN' ? 'border-secondary/30 bg-secondary/10 text-secondary' : 'border-primary/30 bg-primary/10 text-primary'}`}>
            {user.role === 'ADMIN' ? (
              <ShieldCheck className="w-6 h-6" />
            ) : (
              <UserIcon className="w-6 h-6" />
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
