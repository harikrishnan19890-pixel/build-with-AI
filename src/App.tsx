import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { Dashboard } from './components/Dashboard';
import { Analysis } from './components/Analysis';
import { History } from './components/History';
import { Settings } from './components/Settings';
import { Support } from './components/Support';
import { Toaster, toast } from 'sonner';
import { ScanResult, User, AuthResponse } from './types';
import { LoginPage } from './components/LoginPage';
import { BannedPopup } from './components/BannedPopup';

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [showGraphs, setShowGraphs] = useState(true);
  const [history, setHistory] = useState<ScanResult[]>([]);
  const [selectedScan, setSelectedScan] = useState<ScanResult | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [bannedScan, setBannedScan] = useState<ScanResult | null>(null);
  const [isBannedPopupOpen, setIsBannedPopupOpen] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem('phishguard_user');
    const savedToken = localStorage.getItem('phishguard_token');
    if (savedUser && savedToken) {
      try {
        setUser(JSON.parse(savedUser));
        setToken(savedToken);
      } catch (e) {
        console.error('Failed to parse user', e);
      }
    }
    
    const savedHistory = localStorage.getItem('phishguard_history');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error('Failed to parse history', e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('phishguard_history', JSON.stringify(history));
  }, [history]);

  const addScanToHistory = (scan: ScanResult) => {
    setHistory(prev => [scan, ...prev]);
  };

  const handleLogin = (auth: AuthResponse) => {
    setUser(auth.user);
    setToken(auth.token);
    localStorage.setItem('phishguard_user', JSON.stringify(auth.user));
    localStorage.setItem('phishguard_token', auth.token);
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('phishguard_user');
    localStorage.removeItem('phishguard_token');
    setActivePage('dashboard');
    toast.info('Session terminated. Neural link disconnected.');
  };

  const navigateToAnalysis = (scan: ScanResult) => {
    setSelectedScan(scan);
    setActivePage('analysis');
  };

  const showBannedPopup = (scan: ScanResult) => {
    if (scan.classification === 'DANGEROUS' || scan.classification === 'SUSPICIOUS') {
      setBannedScan(scan);
      setIsBannedPopupOpen(true);
    }
  };

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const [adminTickets, setAdminTickets] = useState<SupportTicket[]>([]);
  const [isLoadingAdminTickets, setIsLoadingAdminTickets] = useState(false);

  const fetchAdminTickets = async () => {
    if (user?.role !== 'ADMIN') return;
    setIsLoadingAdminTickets(true);
    try {
      const response = await fetch(`/api/tickets?role=ADMIN`);
      if (response.ok) {
        const data = await response.json();
        setAdminTickets(data);
      }
    } catch (error) {
      console.error('Failed to fetch admin tickets', error);
    } finally {
      setIsLoadingAdminTickets(false);
    }
  };

  useEffect(() => {
    if (activePage === 'admin') {
      fetchAdminTickets();
    }
  }, [activePage]);

  const handleResolveTicket = async (id: string) => {
    try {
      const response = await fetch(`/api/tickets/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'RESOLVED' })
      });
      if (response.ok) {
        toast.success('Ticket resolved and closed.');
        fetchAdminTickets();
      }
    } catch (error) {
      toast.error('Failed to resolve ticket');
    }
  };

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return (
          <Dashboard 
            showGraphs={showGraphs} 
            addScanToHistory={addScanToHistory} 
            navigateToAnalysis={navigateToAnalysis}
            showBannedPopup={showBannedPopup}
          />
        );
      case 'analysis':
        return <Analysis selectedScan={selectedScan} showBannedPopup={showBannedPopup} />;
      case 'history':
        return (
          <History 
            history={history} 
            navigateToAnalysis={navigateToAnalysis} 
            showBannedPopup={showBannedPopup}
          />
        );
      case 'settings':
        return (
          <Settings 
            isDarkMode={isDarkMode} 
            setIsDarkMode={setIsDarkMode} 
            showGraphs={showGraphs}
            setShowGraphs={setShowGraphs}
          />
        );
      case 'support':
        return <Support user={user!} />;
      case 'documentation':
        return (
          <div className="p-12 max-w-4xl mx-auto">
            <h1 className="text-4xl font-headline font-black text-white mb-8">Documentation</h1>
            <div className="space-y-6">
              <div className="glass-card p-6 rounded-xl border border-outline-variant/15 bg-surface-container-low/30">
                <h2 className="text-xl font-bold text-white mb-2">Neural Scan Engine V4.2</h2>
                <p className="text-sm text-slate-400">Technical specifications and heuristic breakdown for the latest analysis model.</p>
              </div>
              <div className="glass-card p-6 rounded-xl border border-outline-variant/15 bg-surface-container-low/30">
                <h2 className="text-xl font-bold text-white mb-2">API Integration Guide</h2>
                <p className="text-sm text-slate-400">How to integrate PhishGuard AI into your existing security stack via REST API.</p>
              </div>
              <div className="glass-card p-6 rounded-xl border border-outline-variant/15 bg-surface-container-low/30">
                <h2 className="text-xl font-bold text-white mb-2">Threat Classification Schema</h2>
                <p className="text-sm text-slate-400">Understanding the difference between Safe, Suspicious, and Dangerous flags.</p>
              </div>
            </div>
          </div>
        );
      case 'admin':
        if (user?.role !== 'ADMIN') {
          setActivePage('dashboard');
          toast.error('Unauthorized access to Admin Console.');
          return null;
        }
        return (
          <div className="p-12 max-w-6xl mx-auto">
            <div className="flex justify-between items-center mb-12">
              <div>
                <h1 className="text-4xl font-headline font-black text-white mb-2">Admin Console</h1>
                <p className="text-slate-400 font-mono text-xs uppercase tracking-widest">System-wide threat monitoring & node management</p>
              </div>
              <div className="flex gap-4">
                <div className="px-6 py-3 bg-secondary/10 border border-secondary/20 rounded-xl">
                  <p className="text-[10px] text-secondary font-mono uppercase tracking-widest mb-1">Active Nodes</p>
                  <p className="text-2xl font-bold text-white">12 / 12</p>
                </div>
                <div className="px-6 py-3 bg-primary/10 border border-primary/20 rounded-xl">
                  <p className="text-[10px] text-primary font-mono uppercase tracking-widest mb-1">Neural Load</p>
                  <p className="text-2xl font-bold text-white">24.8%</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              <div className="glass-card p-6 rounded-2xl border border-outline-variant/15 bg-surface-container-low/30">
                <h3 className="text-sm font-bold text-white mb-4 uppercase tracking-wider">User Management</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-surface-container-lowest rounded-lg border border-outline-variant/10">
                    <span className="text-xs text-slate-300">Total Active Users</span>
                    <span className="text-xs font-bold text-primary">1,284</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-surface-container-lowest rounded-lg border border-outline-variant/10">
                    <span className="text-xs text-slate-300">New Registrations (24h)</span>
                    <span className="text-xs font-bold text-primary">+42</span>
                  </div>
                </div>
              </div>
              <div className="glass-card p-6 rounded-2xl border border-outline-variant/15 bg-surface-container-low/30">
                <h3 className="text-sm font-bold text-white mb-4 uppercase tracking-wider">System Health</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-surface-container-lowest rounded-lg border border-outline-variant/10">
                    <span className="text-xs text-slate-300">Uptime</span>
                    <span className="text-xs font-bold text-secondary">99.99%</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-surface-container-lowest rounded-lg border border-outline-variant/10">
                    <span className="text-xs text-slate-300">Latency (Avg)</span>
                    <span className="text-xs font-bold text-secondary">18ms</span>
                  </div>
                </div>
              </div>
              <div className="glass-card p-6 rounded-2xl border border-outline-variant/15 bg-surface-container-low/30">
                <h3 className="text-sm font-bold text-white mb-4 uppercase tracking-wider">Threat Intel</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-surface-container-lowest rounded-lg border border-outline-variant/10">
                    <span className="text-xs text-slate-300">Zero-Day Blocks</span>
                    <span className="text-xs font-bold text-error">14</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-surface-container-lowest rounded-lg border border-outline-variant/10">
                    <span className="text-xs text-slate-300">Heuristic Accuracy</span>
                    <span className="text-xs font-bold text-primary">94.2%</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="glass-card p-8 rounded-2xl border border-outline-variant/15 bg-surface-container-low/30 mb-12">
              <h3 className="text-lg font-bold text-white mb-6 uppercase tracking-wider">Global Support Queue</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-outline-variant/10">
                      <th className="pb-4 text-[10px] font-mono text-slate-500 uppercase tracking-widest">Ticket ID</th>
                      <th className="pb-4 text-[10px] font-mono text-slate-500 uppercase tracking-widest">User</th>
                      <th className="pb-4 text-[10px] font-mono text-slate-500 uppercase tracking-widest">Subject</th>
                      <th className="pb-4 text-[10px] font-mono text-slate-500 uppercase tracking-widest">Priority</th>
                      <th className="pb-4 text-[10px] font-mono text-slate-500 uppercase tracking-widest">Status</th>
                      <th className="pb-4 text-[10px] font-mono text-slate-500 uppercase tracking-widest">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/5">
                    {isLoadingAdminTickets ? (
                      <tr>
                        <td colSpan={6} className="py-10 text-center text-slate-500 font-mono text-xs uppercase tracking-widest">Syncing global support queue...</td>
                      </tr>
                    ) : adminTickets.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-10 text-center text-slate-500 font-mono text-xs uppercase tracking-widest">Global support queue is empty.</td>
                      </tr>
                    ) : (
                      adminTickets.map((ticket) => (
                        <tr key={ticket.id} className="hover:bg-surface-container-lowest/50 transition-colors">
                          <td className="py-4 text-xs font-mono text-white">{ticket.id}</td>
                          <td className="py-4 text-xs text-slate-400">{ticket.userEmail}</td>
                          <td className="py-4 text-xs text-slate-400">{ticket.subject}</td>
                          <td className="py-4 text-xs">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              ticket.priority === 'CRITICAL' ? 'bg-error/20 text-error' :
                              ticket.priority === 'HIGH' ? 'bg-orange-500/20 text-orange-500' :
                              'bg-slate-500/20 text-slate-500'
                            }`}>{ticket.priority}</span>
                          </td>
                          <td className="py-4 text-xs">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              ticket.status === 'OPEN' ? 'bg-primary/20 text-primary' :
                              ticket.status === 'IN_PROGRESS' ? 'bg-secondary/20 text-secondary' :
                              'bg-green-500/20 text-green-500'
                            }`}>{ticket.status}</span>
                          </td>
                          <td className="py-4 text-xs">
                            {ticket.status !== 'RESOLVED' && (
                              <button 
                                onClick={() => handleResolveTicket(ticket.id)}
                                className="text-primary hover:underline font-bold"
                              >
                                RESOLVE
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="glass-card p-8 rounded-2xl border border-outline-variant/15 bg-surface-container-low/30">
              <h3 className="text-lg font-bold text-white mb-6 uppercase tracking-wider">Global Node Status</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-outline-variant/10">
                      <th className="pb-4 text-[10px] font-mono text-slate-500 uppercase tracking-widest">Node ID</th>
                      <th className="pb-4 text-[10px] font-mono text-slate-500 uppercase tracking-widest">Location</th>
                      <th className="pb-4 text-[10px] font-mono text-slate-500 uppercase tracking-widest">Status</th>
                      <th className="pb-4 text-[10px] font-mono text-slate-500 uppercase tracking-widest">Load</th>
                      <th className="pb-4 text-[10px] font-mono text-slate-500 uppercase tracking-widest">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/5">
                    {[
                      { id: 'US-EAST-01', loc: 'Virginia, USA', status: 'ONLINE', load: '24%' },
                      { id: 'EU-WEST-03', loc: 'Frankfurt, DE', status: 'ONLINE', load: '41%' },
                      { id: 'AS-SOUTH-01', loc: 'Singapore, SG', status: 'ONLINE', load: '12%' },
                      { id: 'US-WEST-02', loc: 'Oregon, USA', status: 'MAINTENANCE', load: '0%' },
                    ].map((node) => (
                      <tr key={node.id} className="hover:bg-surface-container-lowest/50 transition-colors">
                        <td className="py-4 text-xs font-mono text-white">{node.id}</td>
                        <td className="py-4 text-xs text-slate-400">{node.loc}</td>
                        <td className="py-4 text-xs">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${node.status === 'ONLINE' ? 'bg-primary/20 text-primary' : 'bg-secondary/20 text-secondary'}`}>
                            {node.status}
                          </span>
                        </td>
                        <td className="py-4 text-xs text-slate-400">{node.load}</td>
                        <td className="py-4 text-xs">
                          <button className="text-primary hover:underline font-bold">REBOOT</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      default:
        return (
          <Dashboard 
            showGraphs={showGraphs} 
            addScanToHistory={addScanToHistory} 
            navigateToAnalysis={navigateToAnalysis}
          />
        );
    }
  };

  if (!user) {
    return (
      <>
        <Toaster position="top-right" richColors theme={isDarkMode ? 'dark' : 'light'} />
        <LoginPage onLogin={handleLogin} />
      </>
    );
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDarkMode ? 'bg-[#030712] text-white' : 'bg-slate-50 text-slate-900'}`}>
      <Toaster position="top-right" richColors theme={isDarkMode ? 'dark' : 'light'} />
      <Sidebar activePage={activePage} setActivePage={setActivePage} user={user} onLogout={handleLogout} />
      
      <div className="ml-64 flex flex-col min-h-screen">
        <TopBar user={user} />
        
        <main className="flex-1">
          {renderPage()}
        </main>

        <BannedPopup 
          isOpen={isBannedPopupOpen} 
          onClose={() => setIsBannedPopupOpen(false)} 
          onViewReport={navigateToAnalysis}
          scan={bannedScan} 
        />

        {/* Footer */}
        <footer className={`w-full border-t transition-colors duration-300 ${isDarkMode ? 'border-outline-variant/15 bg-[#060e20]' : 'border-slate-200 bg-slate-100'} flex justify-between items-center px-12 py-4 mt-auto`}>
          <div className="flex items-center gap-8">
            <span className={`font-mono text-[0.6875rem] uppercase tracking-[0.2em] ${isDarkMode ? 'text-secondary' : 'text-primary'}`}>
              API Status: Online
            </span>
            <span className="font-mono text-[0.6875rem] uppercase tracking-[0.2em] text-slate-500">
              Node: US-EAST-01
            </span>
          </div>
          
          <span className="font-mono text-[0.6875rem] uppercase tracking-[0.2em] text-slate-500">
            © 2024 PHISHGUARD AI. ALL SYSTEMS OPERATIONAL.
          </span>
          
          <div className="flex items-center gap-6">
            <button 
              onClick={() => setActivePage('documentation')}
              className="font-mono text-[0.6875rem] uppercase tracking-[0.2em] text-slate-500 hover:text-primary transition-colors"
            >
              Documentation
            </button>
            <button 
              onClick={() => toast.info('Privacy Policy coming soon')}
              className="font-mono text-[0.6875rem] uppercase tracking-[0.2em] text-slate-500 hover:text-primary transition-colors"
            >
              Privacy Policy
            </button>
            <button 
              onClick={() => toast.info('Terms of Service coming soon')}
              className="font-mono text-[0.6875rem] uppercase tracking-[0.2em] text-slate-500 hover:text-primary transition-colors"
            >
              Terms of Service
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
