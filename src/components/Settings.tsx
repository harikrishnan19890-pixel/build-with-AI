import React, { useState } from 'react';
import { Shield, Key, Eye, Info, Gauge, Mail, Webhook, Smartphone, Verified, Moon, BarChart, Languages, Trash2, Database, EyeOff } from 'lucide-react';
import { toast } from 'sonner';

interface SettingsProps {
  isDarkMode: boolean;
  setIsDarkMode: (val: boolean) => void;
  showGraphs: boolean;
  setShowGraphs: (val: boolean) => void;
}

export const Settings: React.FC<SettingsProps> = ({ isDarkMode, setIsDarkMode, showGraphs, setShowGraphs }) => {
  const [showKey, setShowKey] = useState(false);
  const [sensitivity, setSensitivity] = useState(84);
  const [notifications, setNotifications] = useState({
    email: true,
    webhook: false,
    sms: false
  });

  const handleToggleNotification = (key: keyof typeof notifications) => {
    setNotifications(prev => {
      const newVal = !prev[key];
      const keyStr = key as string;
      toast.success(`${keyStr.charAt(0).toUpperCase() + keyStr.slice(1)} alerts ${newVal ? 'enabled' : 'disabled'}`);
      return { ...prev, [key]: newVal };
    });
  };

  const handleToggleGraphs = () => {
    const newVal = !showGraphs;
    setShowGraphs(newVal);
    toast.info(`Real-time graphs ${newVal ? 'visible' : 'hidden'}`);
  };

  const handleFlushCache = () => {
    toast.promise(new Promise(resolve => setTimeout(resolve, 1500)), {
      loading: 'Flushing detection cache...',
      success: 'Cache cleared successfully',
      error: 'Failed to flush cache'
    });
  };

  const handleDeleteLogs = () => {
    toast.error('Audit logs deletion requires Level 5 authorization');
  };

  return (
    <div className="p-12 min-h-screen">
      <header className="mb-12 flex justify-between items-end">
        <div>
          <h2 className="font-headline text-4xl font-black text-white dark:text-white tracking-tight">Settings</h2>
          <p className="text-slate-400 mt-2 font-sans max-w-md">Configure your PhishGuard AI engine parameters and threat response protocols.</p>
        </div>
        {/* System Status Card */}
        <div className="bg-surface-container-low p-6 rounded-xl border-l-4 border-secondary shadow-lg flex items-center gap-6 min-w-[320px]">
          <div className="relative">
            <div className="w-12 h-12 rounded-full border-2 border-secondary/30 flex items-center justify-center">
              <Shield className="text-secondary animate-pulse fill-secondary/20" />
            </div>
          </div>
          <div>
            <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-slate-500">System Status</div>
            <div className="text-xl font-headline font-bold text-white">OPERATIONAL</div>
            <div className="flex items-center gap-2 mt-1">
              <span className="w-2 h-2 rounded-full bg-secondary"></span>
              <span className="text-xs text-secondary font-mono">Model v4.2.0 Active</span>
            </div>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-12 gap-8">
        {/* Left Column: Primary Config */}
        <div className="col-span-12 lg:col-span-8 space-y-8">
          {/* API Key Management */}
          <section className="glass-panel p-8 rounded-xl border border-outline-variant/10 bg-surface-container-low/20 backdrop-blur-sm">
            <div className="flex items-center gap-3 mb-8">
              <Key className="text-primary w-5 h-5" />
              <h3 className="font-headline text-xl font-bold">API Key Management</h3>
            </div>
            <div className="space-y-6">
              <div className="group">
                <label className="block text-xs font-mono uppercase tracking-widest text-slate-500 mb-2">Production Interface Key</label>
                <div className="flex gap-4">
                  <div className="flex-1 bg-surface-container-lowest flex items-center px-4 py-3 rounded-lg border border-outline-variant/15 group-focus-within:border-primary transition-all">
                    <input 
                      type={showKey ? "text" : "password"} 
                      value="sk_live_phish_4920kLp28XzM911" 
                      readOnly 
                      className="bg-transparent border-none text-on-surface w-full font-mono text-sm focus:ring-0"
                    />
                    <button 
                      onClick={() => setShowKey(!showKey)}
                      className="ml-2 text-slate-500 hover:text-primary transition-colors"
                    >
                      {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <button 
                    onClick={() => toast.info('Key rotation initiated. Check your email for confirmation.')}
                    className="bg-primary/10 text-primary px-6 py-3 rounded-lg font-bold hover:bg-primary/20 transition-all active:scale-95"
                  >
                    Rotate Key
                  </button>
                </div>
              </div>
              <div className="p-4 bg-surface-container-highest/30 rounded-lg flex items-start gap-4">
                <Info className="text-on-tertiary-container w-5 h-5 mt-0.5" />
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  Keys allow third-party systems to query the PhishGuard AI detection engine. Do not share your keys in public repositories or client-side code.
                </p>
              </div>
            </div>
          </section>

          {/* Scanning Sensitivity slider */}
          <section className="glass-panel p-8 rounded-xl border border-outline-variant/10 bg-surface-container-low/20 backdrop-blur-sm">
            <div className="flex justify-between items-center mb-8">
              <div className="flex items-center gap-3">
                <Gauge className="text-primary w-5 h-5" />
                <h3 className="font-headline text-xl font-bold">AI Scanning Sensitivity</h3>
              </div>
              <span className="bg-primary/10 text-primary font-mono px-3 py-1 rounded text-sm">LEVEL: {sensitivity}%</span>
            </div>
            <div className="px-2">
              <input 
                type="range" 
                min="0" 
                max="100" 
                value={sensitivity}
                onChange={(e) => setSensitivity(parseInt(e.target.value))}
                className="w-full h-2 rounded-lg cursor-pointer accent-primary bg-surface-container-lowest appearance-none" 
              />
              <div className="flex justify-between mt-4">
                <div className="text-center">
                  <div className="text-[10px] font-mono text-slate-500 uppercase">Passive</div>
                  <div className="text-xs text-on-surface-variant">Low FP Rate</div>
                </div>
                <div className="text-center">
                  <div className="text-[10px] font-mono text-slate-500 uppercase">Balanced</div>
                  <div className="text-xs text-on-surface-variant">Standard</div>
                </div>
                <div className="text-center">
                  <div className="text-[10px] font-mono text-error uppercase">Aggressive</div>
                  <div className="text-xs text-error/80">Max Protection</div>
                </div>
              </div>
            </div>
            <div className="mt-8 pt-8 border-t border-outline-variant/10 grid grid-cols-2 gap-8">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold">Deep Packet Inspection</div>
                  <div className="text-xs text-slate-500">Heuristic analysis of email headers</div>
                </div>
                <div 
                  onClick={() => toast.info('Deep Packet Inspection toggled')}
                  className="relative inline-flex items-center cursor-pointer"
                >
                  <input type="checkbox" defaultChecked className="sr-only peer" />
                  <div className="w-11 h-6 bg-surface-container-lowest peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-secondary"></div>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold">Link Sandboxing</div>
                  <div className="text-xs text-slate-500">Execute URLs in remote container</div>
                </div>
                <div 
                  onClick={() => toast.info('Link Sandboxing toggled')}
                  className="relative inline-flex items-center cursor-pointer"
                >
                  <input type="checkbox" defaultChecked className="sr-only peer" />
                  <div className="w-11 h-6 bg-surface-container-lowest peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-secondary"></div>
                </div>
              </div>
            </div>
          </section>

          {/* Notification Preferences */}
          <section className="glass-panel p-8 rounded-xl border border-outline-variant/10 bg-surface-container-low/20 backdrop-blur-sm">
            <div className="flex items-center gap-3 mb-8">
              <Webhook className="text-primary w-5 h-5" />
              <h3 className="font-headline text-xl font-bold">Notification Protocols</h3>
            </div>
            <div className="space-y-4">
              {[
                { id: 'email', label: 'Email Alerts', desc: 'Critical threat summaries sent daily', icon: Mail },
                { id: 'webhook', label: 'Webhook Integrations', desc: 'Push events to Slack or Microsoft Teams', icon: Webhook },
                { id: 'sms', label: 'SMS Urgent Override', desc: 'Only for high-risk systemic attacks', icon: Smartphone }
              ].map((item) => (
                <div key={item.id} className="p-4 hover:bg-surface-container-high/40 rounded-lg transition-colors flex items-center justify-between group">
                  <div className="flex items-center gap-4">
                    <item.icon className="text-slate-500 group-hover:text-primary w-5 h-5" />
                    <div>
                      <div className="text-sm font-bold">{item.label}</div>
                      <div className="text-xs text-slate-500">{item.desc}</div>
                    </div>
                  </div>
                  <div 
                    onClick={() => handleToggleNotification(item.id as any)}
                    className="relative inline-flex items-center cursor-pointer"
                  >
                    <input type="checkbox" checked={notifications[item.id as keyof typeof notifications]} readOnly className="sr-only peer" />
                    <div className="w-11 h-6 bg-surface-container-lowest peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-secondary"></div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column: Account & Support */}
        <div className="col-span-12 lg:col-span-4 space-y-8">
          {/* Account Details */}
          <section className="glass-panel p-6 rounded-xl border border-outline-variant/10 bg-surface-container-low/20 backdrop-blur-sm">
            <h3 className="font-headline font-bold text-lg mb-6">Account Details</h3>
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center border-2 border-primary/20 overflow-hidden">
                  <img 
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuCKu_2UE60IFrAcxAHKkTqtFcu4u_lnJVJRSsmaNRrbCdTlRNY5GT_cChz9d3lMFFh7SU8Rs4Xdp1LHMKxz_aPZo6AQMonLtKoCpRUDalxE0JaqBsgRb6xjnhR2tsov1CEQYi7ZvWs6QjA0yiMX_2rsf7kOqlCmoisQke-dm3LnyjH7HvKI62jnXbYOotrkWdpqq5R7ijAipcZ4kRZxLmyYk-LgI6OzZ6FVVjE-5zr_F0ZPDJblF5u4F8dDsUvB34_SkmtDLKo16pE" 
                    alt="Profile" 
                    className="rounded-full"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div>
                  <div className="text-white font-bold">Admin Root Node</div>
                  <div className="text-xs text-slate-400">admin@phishguard.ai</div>
                </div>
              </div>
              <div className="space-y-4">
                <div className="text-xs font-mono uppercase tracking-widest text-slate-500">Subscription Plan</div>
                <div className="bg-surface-container-highest/40 p-4 rounded-lg flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Verified className="text-secondary w-5 h-5" />
                    <span className="text-sm font-bold">Enterprise Pro</span>
                  </div>
                  <button 
                    onClick={() => toast.info('Redirecting to billing portal...')}
                    className="text-[10px] font-bold text-primary underline"
                  >
                    Manage
                  </button>
                </div>
              </div>
              <div className="pt-4 space-y-3">
                <button 
                  onClick={() => toast.info('Password reset link sent to admin@phishguard.ai')}
                  className="w-full py-2.5 bg-surface-container-highest text-on-surface text-sm font-bold rounded hover:bg-surface-bright transition-colors"
                >
                  Change Password
                </button>
                <button 
                  onClick={() => toast.error('Session termination failed. Active analysis in progress.')}
                  className="w-full py-2.5 border border-error/30 text-error text-sm font-bold rounded hover:bg-error/10 transition-colors"
                >
                  Terminate Session
                </button>
              </div>
            </div>
          </section>

          {/* UI Preferences */}
          <section className="glass-panel p-6 rounded-xl border border-outline-variant/10 bg-surface-container-low/20 backdrop-blur-sm">
            <h3 className="font-headline font-bold text-lg mb-6">Interface Options</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Moon className="text-slate-500 w-5 h-5" />
                  <span className="text-sm">Dark Mode</span>
                </div>
                <div 
                  onClick={() => setIsDarkMode(!isDarkMode)}
                  className="relative inline-flex items-center cursor-pointer"
                >
                  <input type="checkbox" checked={isDarkMode} readOnly className="sr-only peer" />
                  <div className="w-11 h-6 bg-surface-container-lowest peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-secondary"></div>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <BarChart className="text-slate-500 w-5 h-5" />
                  <span className="text-sm">Real-time Graphs</span>
                </div>
                <div 
                  onClick={handleToggleGraphs}
                  className="relative inline-flex items-center cursor-pointer"
                >
                  <input type="checkbox" checked={showGraphs} readOnly className="sr-only peer" />
                  <div className="w-11 h-6 bg-surface-container-lowest peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-secondary"></div>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Languages className="text-slate-500 w-5 h-5" />
                  <span className="text-sm">Localization</span>
                </div>
                <select 
                  onChange={(e) => toast.info(`Language set to ${e.target.value}`)}
                  className="bg-surface-container-lowest border-none text-xs rounded font-mono text-primary focus:ring-0"
                >
                  <option>EN-US</option>
                  <option>DE-CH</option>
                  <option>JP-TK</option>
                </select>
              </div>
            </div>
          </section>

          {/* Danger Zone */}
          <section className="p-6 rounded-xl border border-error/20 bg-error/5">
            <h3 className="font-headline font-bold text-lg text-error mb-4">Danger Zone</h3>
            <p className="text-xs text-slate-500 mb-6">Irreversible actions that affect the entire PhishGuard deployment.</p>
            <div className="space-y-3">
              <button 
                onClick={handleFlushCache}
                className="w-full py-2.5 border border-error text-error text-xs font-mono uppercase tracking-widest font-bold rounded hover:bg-error hover:text-white transition-all flex items-center justify-center gap-2"
              >
                <Database className="w-4 h-4" />
                Flush Detection Cache
              </button>
              <button 
                onClick={handleDeleteLogs}
                className="w-full py-2.5 bg-error text-on-error text-xs font-mono uppercase tracking-widest font-bold rounded hover:opacity-90 transition-all flex items-center justify-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Delete All Audit Logs
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
